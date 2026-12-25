import {
	type IsoDateString,
	ScheduleEntry,
	ScheduleEntryId,
	ScheduleEntryNotFoundError,
	ScheduleOverride,
	ScheduleOverrideId,
	type StudentScheduleSnapshot,
	type UserId
} from "@ahademy/domain"
import { and, asc, eq, inArray, lte, sql } from "drizzle-orm"
import type * as PgDrizzle from "drizzle-orm/effect-postgres"
import { Cause, Context, Effect, Layer, Option, Predicate, Schema } from "effect"
import { SqlError } from "effect/sql"
import { type AhademyDrizzleDatabase, DatabaseClient } from "./client"
import { scheduleEntries, scheduleOverrides } from "./schema"

export interface SchedulePayload {
	readonly entries: ReadonlyArray<ScheduleEntry>
	readonly overrides: ReadonlyArray<ScheduleOverride>
}

export interface ScheduleRepositoryService {
	readonly getStudentSchedule: (
		userId: UserId
	) => Effect.Effect<StudentScheduleSnapshot>
	readonly upsertScheduleEntry: (
		userId: UserId,
		entry: ScheduleEntry
	) => Effect.Effect<ScheduleEntry>
	readonly deleteScheduleEntry: (
		userId: UserId,
		entryId: ScheduleEntryId
	) => Effect.Effect<boolean>
	readonly upsertScheduleOverride: (
		userId: UserId,
		override: ScheduleOverride
	) => Effect.Effect<ScheduleOverride, ScheduleEntryNotFoundError>
	readonly deleteScheduleOverride: (
		userId: UserId,
		overrideId: ScheduleOverrideId
	) => Effect.Effect<boolean>
	readonly syncGuestSchedule: (
		userId: UserId,
		payload: SchedulePayload
	) => Effect.Effect<StudentScheduleSnapshot>
	readonly replaceStudentSchedule: (
		userId: UserId,
		payload: SchedulePayload
	) => Effect.Effect<StudentScheduleSnapshot>
}

export class ScheduleRepository extends Context.Service<
	ScheduleRepository,
	ScheduleRepositoryService
>()("@ahademy/database/ScheduleRepository") {}

type ScheduleEntryDbRow = typeof scheduleEntries.$inferSelect
type ScheduleEntryDbInsert = typeof scheduleEntries.$inferInsert
type ScheduleOverrideDbRow = typeof scheduleOverrides.$inferSelect
type ScheduleOverrideDbInsert = typeof scheduleOverrides.$inferInsert

const decodeScheduleEntry = Schema.decodeUnknownEffect(ScheduleEntry)
const decodeScheduleOverride = Schema.decodeUnknownEffect(ScheduleOverride)

const overrideCompositeKey = (
	entryId: ScheduleEntryId,
	occurrenceDate: IsoDateString
): string => `${entryId}\u0000${occurrenceDate}`

const compareScheduleEntries = (a: ScheduleEntry, b: ScheduleEntry): number =>
	a.startMinute !== b.startMinute
		? a.startMinute - b.startMinute
		: a.entryId < b.entryId
			? -1
			: a.entryId > b.entryId
				? 1
				: 0

const compareScheduleOverrides = (
	a: ScheduleOverride,
	b: ScheduleOverride
): number =>
	a.occurrenceDate !== b.occurrenceDate
		? a.occurrenceDate < b.occurrenceDate
			? -1
			: 1
		: a.entryId !== b.entryId
			? a.entryId < b.entryId
				? -1
				: 1
			: a.overrideId < b.overrideId
				? -1
				: a.overrideId > b.overrideId
					? 1
					: 0

const dedupeEntriesById = (
	entries: ReadonlyArray<ScheduleEntry>
): ReadonlyArray<ScheduleEntry> => {
	const byId = new Map<ScheduleEntryId, ScheduleEntry>()
	for (const entry of entries) {
		const existing = byId.get(entry.entryId)
		if (
			existing === undefined ||
			entry.updatedAtEpochMs >= existing.updatedAtEpochMs
		) {
			byId.set(entry.entryId, entry)
		}
	}
	return Array.from(byId.values())
}

const dedupeOverrides = (
	overrides: ReadonlyArray<ScheduleOverride>
): ReadonlyArray<ScheduleOverride> => {
	const byId = new Map<ScheduleOverrideId, ScheduleOverride>()
	for (const override of overrides) {
		const existing = byId.get(override.overrideId)
		if (
			existing === undefined ||
			override.updatedAtEpochMs >= existing.updatedAtEpochMs
		) {
			byId.set(override.overrideId, override)
		}
	}
	const byComposite = new Map<string, ScheduleOverride>()
	for (const override of byId.values()) {
		const key = overrideCompositeKey(override.entryId, override.occurrenceDate)
		const existing = byComposite.get(key)
		if (
			existing === undefined ||
			override.updatedAtEpochMs > existing.updatedAtEpochMs ||
			(override.updatedAtEpochMs === existing.updatedAtEpochMs &&
				override.overrideId >= existing.overrideId)
		) {
			byComposite.set(key, override)
		}
	}
	return Array.from(byComposite.values())
}

// Order-independent LWW merge: resolve each overrideId against its immutable server watermark
// first, then resolve composite (entryId, occurrenceDate) slot winners globally.
interface MergedScheduleOverridesResult {
	readonly mergedOverrides: ReadonlyArray<ScheduleOverride>
	readonly eliminatingWinnerByExistingId: ReadonlyMap<
		ScheduleOverrideId,
		{ readonly source: "server" | "incoming"; readonly slotKey: string }
	>
}

const computeMergedScheduleOverridesDetailed = (
	existingOwned: ReadonlyArray<ScheduleOverride>,
	incomingEligible: ReadonlyArray<ScheduleOverride>
): MergedScheduleOverridesResult => {
	const winnersById = new Map<
		ScheduleOverrideId,
		{ readonly override: ScheduleOverride; readonly source: "server" | "incoming" }
	>()
	for (const override of existingOwned) {
		winnersById.set(override.overrideId, { override, source: "server" })
	}
	for (const override of dedupeOverrides(incomingEligible)) {
		const existing = winnersById.get(override.overrideId)
		if (
			existing === undefined ||
			override.updatedAtEpochMs >= existing.override.updatedAtEpochMs
		) {
			winnersById.set(override.overrideId, { override, source: "incoming" })
		}
	}
	const winnersBySlot = new Map<
		string,
		{ readonly override: ScheduleOverride; readonly source: "server" | "incoming" }
	>()
	for (const candidate of winnersById.values()) {
		const key = overrideCompositeKey(
			candidate.override.entryId,
			candidate.override.occurrenceDate
		)
		const existing = winnersBySlot.get(key)
		if (
			existing === undefined ||
			candidate.override.updatedAtEpochMs > existing.override.updatedAtEpochMs ||
			(candidate.override.updatedAtEpochMs === existing.override.updatedAtEpochMs &&
				((candidate.source === "incoming" && existing.source === "server") ||
					(candidate.source === existing.source &&
						candidate.override.overrideId > existing.override.overrideId)))
		) {
			winnersBySlot.set(key, candidate)
		}
	}
	const mergedOverrides = Array.from(winnersBySlot.values()).map(
		(entry) => entry.override
	)
	const mergedIds = new Set(mergedOverrides.map((o) => o.overrideId))
	const eliminatingWinnerByExistingId = new Map<
		ScheduleOverrideId,
		{ readonly source: "server" | "incoming"; readonly slotKey: string }
	>()
	for (const existing of existingOwned) {
		if (mergedIds.has(existing.overrideId)) {
			continue
		}
		const candidateForId = winnersById.get(existing.overrideId)
		const targetSlotKey =
			candidateForId !== undefined
				? overrideCompositeKey(
						candidateForId.override.entryId,
						candidateForId.override.occurrenceDate
					)
				: overrideCompositeKey(existing.entryId, existing.occurrenceDate)
		const slotWinner = winnersBySlot.get(targetSlotKey)
		if (slotWinner !== undefined) {
			eliminatingWinnerByExistingId.set(existing.overrideId, {
				source: slotWinner.source,
				slotKey: targetSlotKey
			})
		}
	}
	return { mergedOverrides, eliminatingWinnerByExistingId }
}

const computeMergedScheduleOverrides = (
	existingOwned: ReadonlyArray<ScheduleOverride>,
	incomingEligible: ReadonlyArray<ScheduleOverride>
): ReadonlyArray<ScheduleOverride> =>
	computeMergedScheduleOverridesDetailed(existingOwned, incomingEligible)
		.mergedOverrides

const rowToScheduleEntry = (
	row: ScheduleEntryDbRow
): Effect.Effect<ScheduleEntry> => {
	const shared = {
		entryId: row.entryId,
		title: row.title,
		category: row.category,
		...(row.subject !== null ? { subject: row.subject } : {}),
		...(row.teacherOrHost !== null
			? { teacherOrHost: row.teacherOrHost }
			: {}),
		...(row.locationOrLink !== null
			? { locationOrLink: row.locationOrLink }
			: {}),
		...(row.notes !== null ? { notes: row.notes } : {}),
		startMinute: row.startMinute,
		endMinute: row.endMinute,
		...(row.linkedConceptId !== null
			? { linkedConceptId: row.linkedConceptId }
			: {}),
		...(row.linkedExamId !== null
			? { linkedExamId: row.linkedExamId }
			: {}),
		updatedAtEpochMs: row.updatedAt.getTime()
	}

	const candidate =
		row.recurrenceKind === "recurring_weekly"
			? {
					_tag: "RecurringWeeklyEntry",
					...shared,
					daysOfWeek: row.daysOfWeekJson,
					...(row.effectiveFrom !== null
						? { effectiveFrom: row.effectiveFrom }
						: {}),
					...(row.effectiveUntil !== null
						? { effectiveUntil: row.effectiveUntil }
						: {})
				}
			: row.recurrenceKind === "one_off"
				? {
						_tag: "OneOffEntry",
						...shared,
						date: row.oneOffDate
					}
				: { _tag: row.recurrenceKind, ...shared }

	return decodeScheduleEntry(candidate).pipe(
		Effect.mapError(
			(err) =>
				new Error(`Corrupted schedule entry row ${row.entryId}: ${String(err)}`)
		),
		Effect.orDie
	)
}

const entryToInsertValues = (
	userId: UserId,
	entry: ScheduleEntry
): ScheduleEntryDbInsert => {
	const timestamp = new Date(entry.updatedAtEpochMs)
	const base = {
		entryId: entry.entryId,
		userId,
		title: entry.title,
		category: entry.category,
		subject: entry.subject ?? null,
		teacherOrHost: entry.teacherOrHost ?? null,
		locationOrLink: entry.locationOrLink ?? null,
		notes: entry.notes ?? null,
		startMinute: entry.startMinute,
		endMinute: entry.endMinute,
		linkedConceptId: entry.linkedConceptId ?? null,
		linkedExamId: entry.linkedExamId ?? null,
		createdAt: timestamp,
		updatedAt: timestamp
	}

	if (entry._tag === "RecurringWeeklyEntry") {
		return {
			...base,
			recurrenceKind: "recurring_weekly",
			daysOfWeekJson: entry.daysOfWeek,
			oneOffDate: null,
			effectiveFrom: entry.effectiveFrom ?? null,
			effectiveUntil: entry.effectiveUntil ?? null
		}
	}

	return {
		...base,
		recurrenceKind: "one_off",
		daysOfWeekJson: null,
		oneOffDate: entry.date,
		effectiveFrom: null,
		effectiveUntil: null
	}
}

const rowToScheduleOverride = (
	row: ScheduleOverrideDbRow
): Effect.Effect<ScheduleOverride> => {
	const candidate =
		row.overrideKind === "cancelled"
			? {
					_tag: "CancelledOccurrence",
					overrideId: row.overrideId,
					entryId: row.entryId,
					occurrenceDate: row.occurrenceDate,
					updatedAtEpochMs: row.updatedAt.getTime()
				}
			: row.overrideKind === "rescheduled"
				? {
						_tag: "RescheduledOccurrence",
						overrideId: row.overrideId,
						entryId: row.entryId,
						occurrenceDate: row.occurrenceDate,
						replacementDate: row.replacementDate,
						replacementStartMinute: row.replacementStartMinute,
						replacementEndMinute: row.replacementEndMinute,
						...(row.patchedTitle !== null
							? { patchedTitle: row.patchedTitle }
							: {}),
						...(row.patchedLocationOrLink !== null
							? { patchedLocationOrLink: row.patchedLocationOrLink }
							: {}),
						...(row.patchedNotes !== null
							? { patchedNotes: row.patchedNotes }
							: {}),
						updatedAtEpochMs: row.updatedAt.getTime()
					}
				: {
						_tag: row.overrideKind,
						overrideId: row.overrideId,
						entryId: row.entryId
					}

	return decodeScheduleOverride(candidate).pipe(
		Effect.mapError(
			(err) =>
				new Error(
					`Corrupted schedule override row ${row.overrideId}: ${String(err)}`
				)
		),
		Effect.orDie
	)
}

const overrideToInsertValues = (
	userId: UserId,
	override: ScheduleOverride
): ScheduleOverrideDbInsert => ({
	overrideId: override.overrideId,
	userId,
	entryId: override.entryId,
	occurrenceDate: override.occurrenceDate,
	overrideKind:
		override._tag === "CancelledOccurrence" ? "cancelled" : "rescheduled",
	replacementDate:
		override._tag === "RescheduledOccurrence"
			? override.replacementDate
			: null,
	replacementStartMinute:
		override._tag === "RescheduledOccurrence"
			? override.replacementStartMinute
			: null,
	replacementEndMinute:
		override._tag === "RescheduledOccurrence"
			? override.replacementEndMinute
			: null,
	patchedTitle:
		override._tag === "RescheduledOccurrence"
			? (override.patchedTitle ?? null)
			: null,
	patchedLocationOrLink:
		override._tag === "RescheduledOccurrence"
			? (override.patchedLocationOrLink ?? null)
			: null,
	patchedNotes:
		override._tag === "RescheduledOccurrence"
			? (override.patchedNotes ?? null)
			: null,
	updatedAt: new Date(override.updatedAtEpochMs)
})

const readStudentScheduleInDb = (
	db: PgDrizzle.EffectPgDatabase,
	userId: UserId
) =>
	Effect.gen(function*() {
		const entryRows = yield* db
			.select()
			.from(scheduleEntries)
			.where(eq(scheduleEntries.userId, userId))
			.orderBy(asc(scheduleEntries.startMinute), asc(scheduleEntries.entryId))
		const overrideRows = yield* db
			.select()
			.from(scheduleOverrides)
			.where(eq(scheduleOverrides.userId, userId))
			.orderBy(
				asc(scheduleOverrides.occurrenceDate),
				asc(scheduleOverrides.entryId),
				asc(scheduleOverrides.overrideId)
			)

		const entries = yield* Effect.forEach(entryRows, rowToScheduleEntry)
		const overrides = yield* Effect.forEach(
			overrideRows,
			rowToScheduleOverride
		)

		return {
			entries,
			overrides
		} satisfies StudentScheduleSnapshot
	})

const SCHEDULE_OVERRIDE_PK_CONSTRAINT = "schedule_overrides_pkey"
const SCHEDULE_OVERRIDE_ENTRY_FK_CONSTRAINT =
	"schedule_overrides_entry_id_schedule_entries_entry_id_fkey"

const acquireUserScheduleAdvisoryLock = (
	tx: PgDrizzle.EffectPgDatabase,
	userId: UserId
) =>
	tx.execute(
		sql`select pg_advisory_xact_lock(hashtextextended(${userId}, 0))`
	)

const acquireUserScheduleAdvisoryReadLock = (
	tx: PgDrizzle.EffectPgDatabase,
	userId: UserId
) =>
	tx.execute(
		sql`select pg_advisory_xact_lock_shared(hashtextextended(${userId}, 0))`
	)

const isDrizzlePgError = (
	err: { readonly cause: unknown },
	expectedCode: string,
	expectedConstraint?: string
): boolean => {
	if (!Cause.isCause(err.cause)) {
		return false
	}
	const sqlErrOption = Cause.findErrorOption(err.cause)
	if (Option.isNone(sqlErrOption)) {
		return false
	}
	const sqlErr = sqlErrOption.value
	if (!SqlError.isSqlError(sqlErr)) {
		return false
	}
	const reason = sqlErr.reason
	const rawCause = reason.cause
	const code =
		Predicate.hasProperty(rawCause, "code") && typeof rawCause.code === "string"
			? rawCause.code
			: undefined
	if (code !== expectedCode) {
		return false
	}
	if (expectedConstraint === undefined) {
		return true
	}
	const constraint =
		reason._tag === "UniqueViolation"
			? reason.constraint
			: Predicate.hasProperty(rawCause, "constraint") &&
				  typeof rawCause.constraint === "string"
				? rawCause.constraint
				: undefined
	return constraint === expectedConstraint
}

const upsertOverrideInTx = (
	tx: PgDrizzle.EffectPgDatabase,
	userId: UserId,
	override: ScheduleOverride,
	options?: {
		readonly enforceLww?: boolean
		readonly onForeignOverrideId?: "die" | "skip"
	}
) =>
	Effect.gen(function*() {
		const enforceLww = options?.enforceLww ?? false
		const onForeignOverrideId = options?.onForeignOverrideId ?? "die"
		const overrideUpdatedAt = new Date(override.updatedAtEpochMs)
		const values = overrideToInsertValues(userId, override)

		const parentRows = yield* tx
			.select({
				entryId: scheduleEntries.entryId,
				recurrenceKind: scheduleEntries.recurrenceKind
			})
			.from(scheduleEntries)
			.where(
				and(
					eq(scheduleEntries.entryId, override.entryId),
					eq(scheduleEntries.userId, userId)
				)
			)
			.for("share")
		const parentRow = parentRows[0]
		if (
			parentRow === undefined ||
			parentRow.recurrenceKind !== "recurring_weekly"
		) {
			if (onForeignOverrideId === "skip") {
				return undefined
			}
			return yield* new ScheduleEntryNotFoundError({
				entryId: override.entryId
			})
		}

		const existingByIdRows = yield* tx
			.select({
				userId: scheduleOverrides.userId,
				entryId: scheduleOverrides.entryId,
				occurrenceDate: scheduleOverrides.occurrenceDate,
				updatedAt: scheduleOverrides.updatedAt
			})
			.from(scheduleOverrides)
			.where(eq(scheduleOverrides.overrideId, override.overrideId))
			.for("update")

		const priorById = existingByIdRows[0]
		if (priorById !== undefined && priorById.userId !== userId) {
			if (onForeignOverrideId === "skip") {
				return undefined
			}
			return yield* Effect.die(
				new Error(
					"Schedule override ID conflict."
				)
			)
		}
		if (
			enforceLww &&
			priorById !== undefined &&
			priorById.updatedAt.getTime() > override.updatedAtEpochMs
		) {
			return undefined
		}

		if (enforceLww) {
			const existingByCompositeRows = yield* tx
				.select({
					overrideId: scheduleOverrides.overrideId,
					updatedAt: scheduleOverrides.updatedAt
				})
				.from(scheduleOverrides)
				.where(
					and(
						eq(scheduleOverrides.userId, userId),
						eq(scheduleOverrides.entryId, override.entryId),
						eq(scheduleOverrides.occurrenceDate, override.occurrenceDate)
					)
				)
				.for("update")
			const priorByComposite = existingByCompositeRows[0]
			if (
				priorByComposite !== undefined &&
				priorByComposite.updatedAt.getTime() > override.updatedAtEpochMs
			) {
				return undefined
			}
		}

		if (
			priorById !== undefined &&
			(priorById.entryId !== override.entryId ||
				priorById.occurrenceDate !== override.occurrenceDate)
		) {
			yield* tx
				.delete(scheduleOverrides)
				.where(
					and(
						eq(scheduleOverrides.overrideId, override.overrideId),
						eq(scheduleOverrides.userId, userId)
					)
				)
		}

		const overrideLwwWhere =
			and(
				eq(scheduleOverrides.userId, userId),
				lte(scheduleOverrides.updatedAt, overrideUpdatedAt)
			) ?? eq(scheduleOverrides.userId, userId)

		const rows = yield* tx
			.insert(scheduleOverrides)
			.values(values)
			.onConflictDoUpdate({
				target: [
					scheduleOverrides.userId,
					scheduleOverrides.entryId,
					scheduleOverrides.occurrenceDate
				],
				set: {
					overrideId: values.overrideId,
					overrideKind: values.overrideKind,
					replacementDate: values.replacementDate,
					replacementStartMinute: values.replacementStartMinute,
					replacementEndMinute: values.replacementEndMinute,
					patchedTitle: values.patchedTitle,
					patchedLocationOrLink: values.patchedLocationOrLink,
					patchedNotes: values.patchedNotes,
					updatedAt: values.updatedAt
				},
				...(enforceLww ? { setWhere: overrideLwwWhere } : {})
			})
			.returning()

		const row = rows[0]
		if (row === undefined) {
			if (enforceLww) {
				return undefined
			}
			return yield* Effect.die(
				new Error(`Failed to upsert schedule override ${override.overrideId}.`)
			)
		}
		return yield* rowToScheduleOverride(row)
	})

export const makeDrizzleScheduleRepository = (
	db: AhademyDrizzleDatabase
): ScheduleRepositoryService =>
	ScheduleRepository.of({
		getStudentSchedule: Effect.fn("ScheduleRepository.getStudentSchedule")(
			function*(userId) {
				return yield* db
					.transaction((tx) =>
						Effect.gen(function*() {
							yield* acquireUserScheduleAdvisoryReadLock(tx, userId)
							return yield* readStudentScheduleInDb(tx, userId)
						})
					)
					.pipe(Effect.orDie)
			}
		),
		upsertScheduleEntry: Effect.fn("ScheduleRepository.upsertScheduleEntry")(
			function*(userId, entry) {
				const values = entryToInsertValues(userId, entry)
				const {
					createdAt: _ignoredCreatedAt,
					entryId: _ignoredEntryId,
					userId: _ignoredUserId,
					...updateSet
				} = values
				return yield* db
					.transaction((tx) =>
						Effect.gen(function*() {
							yield* acquireUserScheduleAdvisoryLock(tx, userId)
							const existingRows = yield* tx
								.select({ userId: scheduleEntries.userId })
								.from(scheduleEntries)
								.where(eq(scheduleEntries.entryId, entry.entryId))
								.for("share")
							const existing = existingRows[0]
							if (existing !== undefined && existing.userId !== userId) {
								return yield* Effect.die(
									new Error(
										"Schedule entry ID conflict."
									)
								)
							}
							if (entry._tag === "OneOffEntry") {
								yield* tx
									.delete(scheduleOverrides)
									.where(
										and(
											eq(scheduleOverrides.userId, userId),
											eq(scheduleOverrides.entryId, entry.entryId)
										)
									)
							}
							const rows = yield* tx
								.insert(scheduleEntries)
								.values(values)
								.onConflictDoUpdate({
									target: scheduleEntries.entryId,
									set: updateSet,
									setWhere: eq(scheduleEntries.userId, userId)
								})
								.returning()
							const saved = rows[0]
							if (saved === undefined) {
								return yield* Effect.die(
									new Error(
										"Schedule entry ID conflict."
									)
								)
							}
							return yield* rowToScheduleEntry(saved)
						})
					)
					.pipe(Effect.orDie)
			}
		),
		deleteScheduleEntry: Effect.fn("ScheduleRepository.deleteScheduleEntry")(
			function*(userId, entryId) {
				return yield* db
					.transaction((tx) =>
						Effect.gen(function*() {
							yield* acquireUserScheduleAdvisoryLock(tx, userId)
							const deleted = yield* tx
								.delete(scheduleEntries)
								.where(
									and(
										eq(scheduleEntries.entryId, entryId),
										eq(scheduleEntries.userId, userId)
									)
								)
								.returning({ entryId: scheduleEntries.entryId })
							return deleted.length > 0
						})
					)
					.pipe(Effect.orDie)
			}
		),
		upsertScheduleOverride: Effect.fn(
			"ScheduleRepository.upsertScheduleOverride"
		)(function*(userId, override) {
			return yield* db
				.transaction((tx) =>
					Effect.gen(function*() {
						yield* acquireUserScheduleAdvisoryLock(tx, userId)
						const parentRows = yield* tx
							.select({
								entryId: scheduleEntries.entryId,
								recurrenceKind: scheduleEntries.recurrenceKind
							})
							.from(scheduleEntries)
							.where(
								and(
									eq(scheduleEntries.entryId, override.entryId),
									eq(scheduleEntries.userId, userId)
								)
							)
							.for("share")
						const parentRow = parentRows[0]
						if (
							parentRow === undefined ||
							parentRow.recurrenceKind !== "recurring_weekly"
						) {
							return yield* new ScheduleEntryNotFoundError({
								entryId: override.entryId
							})
						}
						const saved = yield* upsertOverrideInTx(tx, userId, override)
						if (saved === undefined) {
							return yield* Effect.die(
								new Error(
									`Failed to upsert schedule override ${override.overrideId}.`
								)
							)
						}
						return saved
					})
				)
				.pipe(
					Effect.catchTag("EffectDrizzleQueryError", (err) => {
						if (
							isDrizzlePgError(
								err,
								"23503",
								SCHEDULE_OVERRIDE_ENTRY_FK_CONSTRAINT
							)
						) {
							return Effect.fail(
								new ScheduleEntryNotFoundError({ entryId: override.entryId })
							)
						}
						if (
							isDrizzlePgError(
								err,
								"23505",
								SCHEDULE_OVERRIDE_PK_CONSTRAINT
							)
						) {
							return Effect.die(
								new Error(
									"Schedule override ID conflict."
								)
							)
						}
						return Effect.die(err)
					}),
					Effect.catchTag("SqlError", (err) => Effect.die(err))
				)
		}),
		deleteScheduleOverride: Effect.fn(
			"ScheduleRepository.deleteScheduleOverride"
		)(function*(userId, overrideId) {
			return yield* db
				.transaction((tx) =>
					Effect.gen(function*() {
						yield* acquireUserScheduleAdvisoryLock(tx, userId)
						const deleted = yield* tx
							.delete(scheduleOverrides)
							.where(
								and(
									eq(scheduleOverrides.overrideId, overrideId),
									eq(scheduleOverrides.userId, userId)
								)
							)
							.returning({ overrideId: scheduleOverrides.overrideId })
						return deleted.length > 0
					})
				)
				.pipe(Effect.orDie)
		}),
		syncGuestSchedule: Effect.fn("ScheduleRepository.syncGuestSchedule")(
			function*(userId, payload) {
				return yield* db
					.transaction((tx) =>
						Effect.gen(function*() {
							yield* acquireUserScheduleAdvisoryLock(tx, userId)

							const existingEntryRows = yield* tx
								.select()
								.from(scheduleEntries)
								.where(eq(scheduleEntries.userId, userId))
								.orderBy(asc(scheduleEntries.entryId))
								.for("update")
							const existingEntries = yield* Effect.forEach(
								existingEntryRows,
								rowToScheduleEntry
							)
							const ownedEntriesById = new Map<
								ScheduleEntryId,
								ScheduleEntry
							>(existingEntries.map((entry) => [entry.entryId, entry]))

							const dedupedEntries = [...dedupeEntriesById(payload.entries)].sort((a, b) =>
								a.entryId < b.entryId ? -1 : a.entryId > b.entryId ? 1 : 0
							)
							for (const entry of dedupedEntries) {
								const existing = ownedEntriesById.get(entry.entryId)
								if (
									existing !== undefined &&
									existing.updatedAtEpochMs > entry.updatedAtEpochMs
								) {
									continue
								}
								const entryUpdatedAt = new Date(entry.updatedAtEpochMs)
								const values = entryToInsertValues(userId, entry)
								const {
									createdAt: _ignoredCreatedAt,
									entryId: _ignoredEntryId,
									userId: _ignoredUserId,
									...updateSet
								} = values
								const entryLwwWhere =
									and(
										eq(scheduleEntries.userId, userId),
										lte(scheduleEntries.updatedAt, entryUpdatedAt)
									) ?? eq(scheduleEntries.userId, userId)
								const upserted = yield* tx
									.insert(scheduleEntries)
									.values(values)
									.onConflictDoUpdate({
										target: scheduleEntries.entryId,
										set: updateSet,
										setWhere: entryLwwWhere
									})
									.returning()
								const savedRow = upserted[0]
								if (savedRow !== undefined) {
									const savedEntry = yield* rowToScheduleEntry(savedRow)
									ownedEntriesById.set(savedEntry.entryId, savedEntry)
									if (savedEntry._tag === "OneOffEntry") {
										yield* tx
											.delete(scheduleOverrides)
											.where(
												and(
													eq(scheduleOverrides.userId, userId),
													eq(scheduleOverrides.entryId, savedEntry.entryId)
												)
											)
									}
								} else if (!ownedEntriesById.has(entry.entryId)) {
									const concurrentOwnerRows = yield* tx
										.select()
										.from(scheduleEntries)
										.where(
											and(
												eq(scheduleEntries.entryId, entry.entryId),
												eq(scheduleEntries.userId, userId)
											)
										)
										.for("share")
									const concurrentRow = concurrentOwnerRows[0]
									if (concurrentRow !== undefined) {
										const concurrentEntry = yield* rowToScheduleEntry(
											concurrentRow
										)
										ownedEntriesById.set(
											concurrentEntry.entryId,
											concurrentEntry
										)
									}
								}
							}

							const existingOverrideRows = yield* tx
								.select()
								.from(scheduleOverrides)
								.where(eq(scheduleOverrides.userId, userId))
								.orderBy(asc(scheduleOverrides.overrideId))
								.for("update")
							const existingOverrides = yield* Effect.forEach(
								existingOverrideRows,
								rowToScheduleOverride
							)
							const existingOverridesById = new Map<
								ScheduleOverrideId,
								ScheduleOverride
							>()
							for (const override of existingOverrides) {
								existingOverridesById.set(override.overrideId, override)
							}

							const dedupedOverrides = dedupeOverrides(payload.overrides)
							const candidateOverrideIds = dedupedOverrides.map(
								(override) => override.overrideId
							)
							const foreignOverrideIds = new Set<ScheduleOverrideId>()
							if (candidateOverrideIds.length > 0) {
								const matchingOverrideOwners = yield* tx
									.select({
										overrideId: scheduleOverrides.overrideId,
										userId: scheduleOverrides.userId
									})
									.from(scheduleOverrides)
									.where(
										inArray(
											scheduleOverrides.overrideId,
											candidateOverrideIds
										)
									)
								for (const row of matchingOverrideOwners) {
									if (row.userId !== userId) {
										foreignOverrideIds.add(
											ScheduleOverrideId.makeUnsafe(row.overrideId)
										)
									}
								}
							}

							const eligibleIncomingOverrides = dedupedOverrides.filter(
								(override) => {
									const parentEntry = ownedEntriesById.get(override.entryId)
									return (
										parentEntry !== undefined &&
										parentEntry._tag === "RecurringWeeklyEntry" &&
										!foreignOverrideIds.has(override.overrideId)
									)
								}
							)

							const { mergedOverrides, eliminatingWinnerByExistingId } =
								computeMergedScheduleOverridesDetailed(
									existingOverrides,
									eligibleIncomingOverrides
								)
							const mergedOverridesById = new Map<
								ScheduleOverrideId,
								ScheduleOverride
							>(
								mergedOverrides.map((override) => [override.overrideId, override])
							)

							const supersededSlotIds = new Set<ScheduleOverrideId>()
							for (const existing of existingOverrides) {
								const next = mergedOverridesById.get(existing.overrideId)
								if (
									next !== undefined &&
									(next.entryId !== existing.entryId ||
										next.occurrenceDate !== existing.occurrenceDate)
								) {
									supersededSlotIds.add(existing.overrideId)
								}
							}

							const slotKeyOf = (override: {
								readonly entryId: ScheduleEntryId
								readonly occurrenceDate: IsoDateString
							}): string => `${override.entryId}::${override.occurrenceDate}`

							const liveSlotOccupant = new Map<string, ScheduleOverrideId>()
							const liveSlotOfId = new Map<ScheduleOverrideId, string>()
							for (const existing of existingOverrides) {
								const existingSlotKey = slotKeyOf(existing)
								liveSlotOccupant.set(existingSlotKey, existing.overrideId)
								liveSlotOfId.set(existing.overrideId, existingSlotKey)
							}

							const committedIncomingSlots = new Set<string>()
							for (const override of mergedOverrides) {
								const existing = existingOverridesById.get(override.overrideId)
								if (existing === override) {
									continue
								}
								yield* tx.execute(sql`savepoint sp_sync_override`)
								const slotKey = slotKeyOf(override)
								const slotOccupantId = liveSlotOccupant.get(slotKey)
								// Only clear an occupant that was observed in existingOverrides and still sits on this slot;
								// never blindly delete an unobserved concurrent row before upsertOverrideInTx checks LWW.
								const clearedOccupantId =
									slotOccupantId !== undefined &&
									slotOccupantId !== override.overrideId
										? slotOccupantId
										: undefined
								if (clearedOccupantId !== undefined) {
									yield* tx
										.delete(scheduleOverrides)
										.where(
											and(
												eq(scheduleOverrides.userId, userId),
												eq(scheduleOverrides.overrideId, clearedOccupantId)
											)
										)
								}
								if (supersededSlotIds.has(override.overrideId)) {
									yield* tx
										.delete(scheduleOverrides)
										.where(
											and(
												eq(scheduleOverrides.userId, userId),
												eq(scheduleOverrides.overrideId, override.overrideId)
											)
										)
								}
								const upserted = yield* upsertOverrideInTx(tx, userId, override, {
									enforceLww: true,
									onForeignOverrideId: "skip"
								}).pipe(
									Effect.catchTag("ScheduleEntryNotFoundError", () =>
										Effect.succeed(undefined)
									),
									Effect.catchTag("EffectDrizzleQueryError", (err) => {
										if (
											isDrizzlePgError(
												err,
												"23505",
												SCHEDULE_OVERRIDE_PK_CONSTRAINT
											)
										) {
											return Effect.succeed(undefined)
										}
										return Effect.die(err)
									})
								)
								if (upserted === undefined) {
									yield* tx.execute(sql`rollback to savepoint sp_sync_override`)
								} else {
									committedIncomingSlots.add(slotKey)
									if (clearedOccupantId !== undefined) {
										liveSlotOccupant.delete(slotKey)
										liveSlotOfId.delete(clearedOccupantId)
									}
									const previousOwnSlot = liveSlotOfId.get(override.overrideId)
									if (
										previousOwnSlot !== undefined &&
										previousOwnSlot !== slotKey &&
										liveSlotOccupant.get(previousOwnSlot) === override.overrideId
									) {
										liveSlotOccupant.delete(previousOwnSlot)
									}
									liveSlotOccupant.set(slotKey, override.overrideId)
									liveSlotOfId.set(override.overrideId, slotKey)
								}
								yield* tx.execute(sql`release savepoint sp_sync_override`)
							}

							const orphanedOverrideIdsToDelete: Array<ScheduleOverrideId> = []
							for (const existing of existingOverrides) {
								const parentEntry = ownedEntriesById.get(existing.entryId)
								if (
									parentEntry === undefined ||
									parentEntry._tag !== "RecurringWeeklyEntry"
								) {
									orphanedOverrideIdsToDelete.push(existing.overrideId)
									continue
								}
								const eliminatingWinner = eliminatingWinnerByExistingId.get(
									existing.overrideId
								)
								if (
									eliminatingWinner !== undefined &&
									(eliminatingWinner.source === "server" ||
										committedIncomingSlots.has(eliminatingWinner.slotKey))
								) {
									orphanedOverrideIdsToDelete.push(existing.overrideId)
								}
							}
							if (orphanedOverrideIdsToDelete.length > 0) {
								yield* tx
									.delete(scheduleOverrides)
									.where(
										and(
											eq(scheduleOverrides.userId, userId),
											inArray(
												scheduleOverrides.overrideId,
												orphanedOverrideIdsToDelete
											)
										)
									)
							}

							return yield* readStudentScheduleInDb(tx, userId)
						})
					)
					.pipe(Effect.orDie)
			}
		),
		replaceStudentSchedule: Effect.fn(
			"ScheduleRepository.replaceStudentSchedule"
		)(function*(userId, payload) {
			return yield* db
				.transaction((tx) =>
					Effect.gen(function*() {
						yield* acquireUserScheduleAdvisoryLock(tx, userId)
						const dedupedEntries = dedupeEntriesById(payload.entries)
						const validEntryIds = new Set(
							dedupedEntries
								.filter((entry) => entry._tag === "RecurringWeeklyEntry")
								.map((entry) => entry.entryId)
						)
						const validOverrides = dedupeOverrides(payload.overrides).filter(
							(override) => validEntryIds.has(override.entryId)
						)

						if (dedupedEntries.length > 0) {
							const candidateEntryIds = dedupedEntries.map(
								(entry) => entry.entryId
							)
							const existingEntryOwners = yield* tx
								.select({
									entryId: scheduleEntries.entryId,
									userId: scheduleEntries.userId
								})
								.from(scheduleEntries)
								.where(inArray(scheduleEntries.entryId, candidateEntryIds))
								.for("share")
							const conflictEntry = existingEntryOwners.find(
								(row) => row.userId !== userId
							)
							if (conflictEntry !== undefined) {
								return yield* Effect.die(
									new Error(
										"Schedule entry ID conflict."
									)
								)
							}
						}

						if (validOverrides.length > 0) {
							const candidateOverrideIds = validOverrides.map(
								(override) => override.overrideId
							)
							const existingOverrideOwners = yield* tx
								.select({
									overrideId: scheduleOverrides.overrideId,
									userId: scheduleOverrides.userId
								})
								.from(scheduleOverrides)
								.where(
									inArray(scheduleOverrides.overrideId, candidateOverrideIds)
								)
								.for("share")
							const conflictOverride = existingOverrideOwners.find(
								(row) => row.userId !== userId
							)
							if (conflictOverride !== undefined) {
								return yield* Effect.die(
									new Error(
										"Schedule override ID conflict."
									)
								)
							}
						}

						yield* tx
							.delete(scheduleOverrides)
							.where(eq(scheduleOverrides.userId, userId))
						yield* tx
							.delete(scheduleEntries)
							.where(eq(scheduleEntries.userId, userId))

						if (dedupedEntries.length > 0) {
							yield* tx
								.insert(scheduleEntries)
								.values(
									dedupedEntries.map((entry) =>
										entryToInsertValues(userId, entry)
									)
								)
						}

						if (validOverrides.length > 0) {
							yield* tx
								.insert(scheduleOverrides)
								.values(
									validOverrides.map((override) =>
										overrideToInsertValues(userId, override)
									)
								)
						}

						return yield* readStudentScheduleInDb(tx, userId)
					})
				)
				.pipe(Effect.orDie)
		})
	})

export const DrizzleScheduleRepositoryLive: Layer.Layer<
	ScheduleRepository,
	never,
	DatabaseClient
> = Layer.effect(
	ScheduleRepository,
	Effect.gen(function*() {
		const db = yield* DatabaseClient
		return makeDrizzleScheduleRepository(db)
	})
)

interface StoredEntryRecord {
	readonly userId: UserId
	readonly entry: ScheduleEntry
}

interface StoredOverrideRecord {
	readonly userId: UserId
	readonly override: ScheduleOverride
}

export const makeInMemoryScheduleRepository = (seed?: {
	readonly entries?: ReadonlyArray<{
		readonly userId: UserId
		readonly entry: ScheduleEntry
	}>
	readonly overrides?: ReadonlyArray<{
		readonly userId: UserId
		readonly override: ScheduleOverride
	}>
}): ScheduleRepositoryService => {
	const entriesById = new Map<ScheduleEntryId, StoredEntryRecord>()
	const overridesById = new Map<ScheduleOverrideId, StoredOverrideRecord>()

	for (const item of seed?.entries ?? []) {
		entriesById.set(item.entry.entryId, item)
	}
	for (const item of seed?.overrides ?? []) {
		overridesById.set(item.override.overrideId, item)
	}

	const snapshotForUser = (userId: UserId): StudentScheduleSnapshot => ({
		entries: Array.from(entriesById.values())
			.filter((record) => record.userId === userId)
			.map((record) => record.entry)
			.sort(compareScheduleEntries),
		overrides: Array.from(overridesById.values())
			.filter((record) => record.userId === userId)
			.map((record) => record.override)
			.sort(compareScheduleOverrides)
	})

	const deleteOverridesForEntryInMemory = (
		userId: UserId,
		entryId: ScheduleEntryId
	): void => {
		for (const [overrideId, record] of overridesById.entries()) {
			if (record.userId === userId && record.override.entryId === entryId) {
				overridesById.delete(overrideId)
			}
		}
	}

	const upsertEntryInMemory = (
		userId: UserId,
		entry: ScheduleEntry
	): Effect.Effect<ScheduleEntry> =>
		Effect.gen(function*() {
			const existing = entriesById.get(entry.entryId)
			if (existing !== undefined && existing.userId !== userId) {
				return yield* Effect.die(
					new Error("Schedule entry ID conflict.")
				)
			}
			if (entry._tag === "OneOffEntry") {
				deleteOverridesForEntryInMemory(userId, entry.entryId)
			}
			entriesById.set(entry.entryId, { userId, entry })
			return entry
		})

	const upsertOverrideInMemory = (
		userId: UserId,
		override: ScheduleOverride
	): Effect.Effect<ScheduleOverride> =>
		Effect.gen(function*() {
			const existingById = overridesById.get(override.overrideId)
			if (existingById !== undefined && existingById.userId !== userId) {
				return yield* Effect.die(
					new Error(
						"Schedule override ID conflict."
					)
				)
			}

			for (const [id, record] of overridesById.entries()) {
				if (
					record.userId === userId &&
					record.override.entryId === override.entryId &&
					record.override.occurrenceDate === override.occurrenceDate
				) {
					overridesById.delete(id)
				}
			}

			overridesById.set(override.overrideId, { userId, override })
			return override
		})

	return ScheduleRepository.of({
		getStudentSchedule: Effect.fn("ScheduleRepository.getStudentSchedule")(
			function*(userId) {
				return yield* Effect.sync(() => snapshotForUser(userId))
			}
		),
		upsertScheduleEntry: Effect.fn("ScheduleRepository.upsertScheduleEntry")(
			function*(userId, entry) {
				return yield* upsertEntryInMemory(userId, entry)
			}
		),
		deleteScheduleEntry: Effect.fn("ScheduleRepository.deleteScheduleEntry")(
			function*(userId, entryId) {
				return yield* Effect.sync(() => {
					const existing = entriesById.get(entryId)
					if (existing === undefined || existing.userId !== userId) {
						return false
					}
					entriesById.delete(entryId)
					for (const [overrideId, record] of overridesById.entries()) {
						if (
							record.userId === userId &&
							record.override.entryId === entryId
						) {
							overridesById.delete(overrideId)
						}
					}
					return true
				})
			}
		),
		upsertScheduleOverride: Effect.fn(
			"ScheduleRepository.upsertScheduleOverride"
		)(function*(userId, override) {
			const parent = entriesById.get(override.entryId)
			if (
				parent === undefined ||
				parent.userId !== userId ||
				parent.entry._tag !== "RecurringWeeklyEntry"
			) {
				return yield* new ScheduleEntryNotFoundError({
					entryId: override.entryId
				})
			}
			return yield* upsertOverrideInMemory(userId, override)
		}),
		deleteScheduleOverride: Effect.fn(
			"ScheduleRepository.deleteScheduleOverride"
		)(function*(userId, overrideId) {
			return yield* Effect.sync(() => {
				const existing = overridesById.get(overrideId)
				if (existing === undefined || existing.userId !== userId) {
					return false
				}
				overridesById.delete(overrideId)
				return true
			})
		}),
		syncGuestSchedule: Effect.fn("ScheduleRepository.syncGuestSchedule")(
			function*(userId, payload) {
				const ownedEntriesById = new Map<ScheduleEntryId, ScheduleEntry>()
				for (const record of entriesById.values()) {
					if (record.userId === userId) {
						ownedEntriesById.set(record.entry.entryId, record.entry)
					}
				}

				for (const entry of dedupeEntriesById(payload.entries)) {
					const existing = entriesById.get(entry.entryId)
					if (existing !== undefined && existing.userId !== userId) {
						continue
					}
					if (
						existing !== undefined &&
						existing.entry.updatedAtEpochMs > entry.updatedAtEpochMs
					) {
						ownedEntriesById.set(existing.entry.entryId, existing.entry)
						continue
					}
					if (entry._tag === "OneOffEntry") {
						deleteOverridesForEntryInMemory(userId, entry.entryId)
					}
					entriesById.set(entry.entryId, { userId, entry })
					ownedEntriesById.set(entry.entryId, entry)
				}

				const existingOwnedOverrides: Array<ScheduleOverride> = []
				for (const record of overridesById.values()) {
					if (record.userId === userId) {
						existingOwnedOverrides.push(record.override)
					}
				}

				const eligibleIncomingOverrides = dedupeOverrides(
					payload.overrides
				).filter((override) => {
					const parentEntry = ownedEntriesById.get(override.entryId)
					if (
						parentEntry === undefined ||
						parentEntry._tag !== "RecurringWeeklyEntry"
					) {
						return false
					}
					const maybeForeign = overridesById.get(override.overrideId)
					return maybeForeign === undefined || maybeForeign.userId === userId
				})

				const mergedOverrides = computeMergedScheduleOverrides(
					existingOwnedOverrides,
					eligibleIncomingOverrides
				)
				for (const existing of existingOwnedOverrides) {
					overridesById.delete(existing.overrideId)
				}
				for (const override of mergedOverrides) {
					overridesById.set(override.overrideId, { userId, override })
				}

				return yield* Effect.sync(() => snapshotForUser(userId))
			}
		),
		replaceStudentSchedule: Effect.fn(
			"ScheduleRepository.replaceStudentSchedule"
		)(function*(userId, payload) {
			const dedupedEntries = dedupeEntriesById(payload.entries)
			const validEntryIds = new Set(
				dedupedEntries
					.filter((entry) => entry._tag === "RecurringWeeklyEntry")
					.map((entry) => entry.entryId)
			)
			const validOverrides = dedupeOverrides(payload.overrides).filter(
				(override) => validEntryIds.has(override.entryId)
			)

			for (const entry of dedupedEntries) {
				const conflict = entriesById.get(entry.entryId)
				if (conflict !== undefined && conflict.userId !== userId) {
					return yield* Effect.die(
						new Error(
							"Schedule entry ID conflict."
						)
					)
				}
			}
			for (const override of validOverrides) {
				const conflict = overridesById.get(override.overrideId)
				if (conflict !== undefined && conflict.userId !== userId) {
					return yield* Effect.die(
						new Error(
							"Schedule override ID conflict."
						)
					)
				}
			}

			for (const [overrideId, record] of overridesById.entries()) {
				if (record.userId === userId) {
					overridesById.delete(overrideId)
				}
			}
			for (const [entryId, record] of entriesById.entries()) {
				if (record.userId === userId) {
					entriesById.delete(entryId)
				}
			}

			for (const entry of dedupedEntries) {
				entriesById.set(entry.entryId, { userId, entry })
			}
			for (const override of validOverrides) {
				overridesById.set(override.overrideId, { userId, override })
			}

			return snapshotForUser(userId)
		})
	})
}

export const makeInMemoryScheduleRepositoryLayer = (seed?: {
	readonly entries?: ReadonlyArray<{
		readonly userId: UserId
		readonly entry: ScheduleEntry
	}>
	readonly overrides?: ReadonlyArray<{
		readonly userId: UserId
		readonly override: ScheduleOverride
	}>
}): Layer.Layer<ScheduleRepository> =>
	Layer.sync(ScheduleRepository, () => makeInMemoryScheduleRepository(seed))
