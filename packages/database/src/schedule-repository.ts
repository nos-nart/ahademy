import {
	ConceptId,
	ExamId,
	IsoDateString,
	IsoWeekday,
	ScheduleBlockCategory,
	type ScheduleEntry,
	ScheduleEntryId,
	ScheduleEntryNotFoundError,
	ScheduleMinute,
	type ScheduleOverride,
	ScheduleOverrideId,
	type StudentScheduleSnapshot,
	Subject,
	type UserId
} from "@ahademy/domain"
import { and, asc, eq, ne, or } from "drizzle-orm"
import type * as PgDrizzle from "drizzle-orm/effect-postgres"
import { Context, Effect, Layer, Schema } from "effect"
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

const decodeTitle = Schema.decodeUnknownSync(Schema.NonEmptyString)
const decodeCategory = Schema.decodeUnknownSync(ScheduleBlockCategory)
const decodeSubject = Schema.decodeUnknownSync(Subject)
const decodeIsoDate = Schema.decodeUnknownSync(IsoDateString)
const decodeDaysOfWeek = Schema.decodeUnknownSync(
	Schema.NonEmptyArray(IsoWeekday)
)
const decodeMinute = Schema.decodeUnknownSync(ScheduleMinute)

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
			override.updatedAtEpochMs >= existing.updatedAtEpochMs
		) {
			byComposite.set(key, override)
		}
	}
	return Array.from(byComposite.values())
}

const rowToScheduleEntry = (row: ScheduleEntryDbRow): ScheduleEntry => {
	const shared = {
		entryId: ScheduleEntryId.makeUnsafe(row.entryId),
		title: decodeTitle(row.title),
		category: decodeCategory(row.category),
		...(row.subject !== null ? { subject: decodeSubject(row.subject) } : {}),
		...(row.teacherOrHost !== null
			? { teacherOrHost: row.teacherOrHost }
			: {}),
		...(row.locationOrLink !== null
			? { locationOrLink: row.locationOrLink }
			: {}),
		...(row.notes !== null ? { notes: row.notes } : {}),
		startMinute: decodeMinute(row.startMinute),
		endMinute: decodeMinute(row.endMinute),
		...(row.linkedConceptId !== null
			? { linkedConceptId: ConceptId.makeUnsafe(row.linkedConceptId) }
			: {}),
		...(row.linkedExamId !== null
			? { linkedExamId: ExamId.makeUnsafe(row.linkedExamId) }
			: {}),
		updatedAtEpochMs: row.updatedAt.getTime()
	}

	if (row.recurrenceKind === "recurring_weekly") {
		return {
			_tag: "RecurringWeeklyEntry",
			...shared,
			daysOfWeek: decodeDaysOfWeek(row.daysOfWeekJson),
			...(row.effectiveFrom !== null
				? { effectiveFrom: decodeIsoDate(row.effectiveFrom) }
				: {}),
			...(row.effectiveUntil !== null
				? { effectiveUntil: decodeIsoDate(row.effectiveUntil) }
				: {})
		}
	}

	return {
		_tag: "OneOffEntry",
		...shared,
		date: decodeIsoDate(row.oneOffDate)
	}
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

const rowToScheduleOverride = (row: ScheduleOverrideDbRow): ScheduleOverride => {
	if (row.overrideKind === "cancelled") {
		return {
			_tag: "CancelledOccurrence",
			overrideId: ScheduleOverrideId.makeUnsafe(row.overrideId),
			entryId: ScheduleEntryId.makeUnsafe(row.entryId),
			occurrenceDate: decodeIsoDate(row.occurrenceDate),
			updatedAtEpochMs: row.updatedAt.getTime()
		}
	}

	return {
		_tag: "RescheduledOccurrence",
		overrideId: ScheduleOverrideId.makeUnsafe(row.overrideId),
		entryId: ScheduleEntryId.makeUnsafe(row.entryId),
		occurrenceDate: decodeIsoDate(row.occurrenceDate),
		replacementDate: decodeIsoDate(row.replacementDate),
		replacementStartMinute: decodeMinute(row.replacementStartMinute),
		replacementEndMinute: decodeMinute(row.replacementEndMinute),
		...(row.patchedTitle !== null
			? { patchedTitle: decodeTitle(row.patchedTitle) }
			: {}),
		...(row.patchedLocationOrLink !== null
			? { patchedLocationOrLink: row.patchedLocationOrLink }
			: {}),
		...(row.patchedNotes !== null ? { patchedNotes: row.patchedNotes } : {}),
		updatedAtEpochMs: row.updatedAt.getTime()
	}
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

		return {
			entries: entryRows.map(rowToScheduleEntry),
			overrides: overrideRows.map(rowToScheduleOverride)
		} satisfies StudentScheduleSnapshot
	})

const upsertOverrideInTx = (
	tx: PgDrizzle.EffectPgDatabase,
	userId: UserId,
	override: ScheduleOverride
) =>
	Effect.gen(function*() {
		yield* tx
			.delete(scheduleOverrides)
			.where(
				and(
					eq(scheduleOverrides.overrideId, override.overrideId),
					eq(scheduleOverrides.userId, userId),
					or(
						ne(scheduleOverrides.entryId, override.entryId),
						ne(scheduleOverrides.occurrenceDate, override.occurrenceDate)
					)
				)
			)

		const values = overrideToInsertValues(userId, override)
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
				}
			})
			.returning()

		const row = rows[0]
		if (row === undefined) {
			return yield* Effect.die(
				new Error(`Failed to upsert schedule override ${override.overrideId}.`)
			)
		}
		return rowToScheduleOverride(row)
	})

export const makeDrizzleScheduleRepository = (
	db: AhademyDrizzleDatabase
): ScheduleRepositoryService =>
	ScheduleRepository.of({
		getStudentSchedule: Effect.fn("ScheduleRepository.getStudentSchedule")(
			function*(userId) {
				return yield* readStudentScheduleInDb(db, userId).pipe(Effect.orDie)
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
				const rows = yield* db
					.insert(scheduleEntries)
					.values(values)
					.onConflictDoUpdate({
						target: scheduleEntries.entryId,
						set: updateSet,
						setWhere: eq(scheduleEntries.userId, userId)
					})
					.returning()
					.pipe(Effect.orDie)
				const saved = rows[0]
				if (saved === undefined) {
					return yield* Effect.die(
						new Error(`Schedule entry ${entry.entryId} belongs to another user.`)
					)
				}
				return rowToScheduleEntry(saved)
			}
		),
		deleteScheduleEntry: Effect.fn("ScheduleRepository.deleteScheduleEntry")(
			function*(userId, entryId) {
				const deleted = yield* db
					.delete(scheduleEntries)
					.where(
						and(
							eq(scheduleEntries.entryId, entryId),
							eq(scheduleEntries.userId, userId)
						)
					)
					.returning({ entryId: scheduleEntries.entryId })
					.pipe(Effect.orDie)
				return deleted.length > 0
			}
		),
		upsertScheduleOverride: Effect.fn(
			"ScheduleRepository.upsertScheduleOverride"
		)(function*(userId, override) {
			return yield* db
				.transaction((tx) =>
					Effect.gen(function*() {
						const parentRows = yield* tx
							.select({ entryId: scheduleEntries.entryId })
							.from(scheduleEntries)
							.where(
								and(
									eq(scheduleEntries.entryId, override.entryId),
									eq(scheduleEntries.userId, userId)
								)
							)
							.pipe(Effect.orDie)
						if (parentRows.length === 0) {
							return yield* new ScheduleEntryNotFoundError({
								entryId: override.entryId
							})
						}
						return yield* upsertOverrideInTx(tx, userId, override).pipe(
							Effect.orDie
						)
					})
				)
				.pipe(Effect.catchTag("SqlError", (err) => Effect.die(err)))
		}),
		deleteScheduleOverride: Effect.fn(
			"ScheduleRepository.deleteScheduleOverride"
		)(function*(userId, overrideId) {
			const deleted = yield* db
				.delete(scheduleOverrides)
				.where(
					and(
						eq(scheduleOverrides.overrideId, overrideId),
						eq(scheduleOverrides.userId, userId)
					)
				)
				.returning({ overrideId: scheduleOverrides.overrideId })
				.pipe(Effect.orDie)
			return deleted.length > 0
		}),
		syncGuestSchedule: Effect.fn("ScheduleRepository.syncGuestSchedule")(
			function*(userId, payload) {
				return yield* db
					.transaction((tx) =>
						Effect.gen(function*() {
							const existingEntryRows = yield* tx
								.select()
								.from(scheduleEntries)
								.where(eq(scheduleEntries.userId, userId))
								.pipe(Effect.orDie)
							const ownedEntriesById = new Map<
								ScheduleEntryId,
								ScheduleEntry
							>(
								existingEntryRows.map((row) => {
									const entry = rowToScheduleEntry(row)
									return [entry.entryId, entry]
								})
							)

							const dedupedEntries = dedupeEntriesById(payload.entries)
							for (const entry of dedupedEntries) {
								const existing = ownedEntriesById.get(entry.entryId)
								if (
									existing !== undefined &&
									existing.updatedAtEpochMs > entry.updatedAtEpochMs
								) {
									continue
								}
								const values = entryToInsertValues(userId, entry)
								const {
									createdAt: _ignoredCreatedAt,
									entryId: _ignoredEntryId,
									userId: _ignoredUserId,
									...updateSet
								} = values
								const upserted = yield* tx
									.insert(scheduleEntries)
									.values(values)
									.onConflictDoUpdate({
										target: scheduleEntries.entryId,
										set: updateSet,
										setWhere: eq(scheduleEntries.userId, userId)
									})
									.returning()
									.pipe(Effect.orDie)
								const savedRow = upserted[0]
								if (savedRow !== undefined) {
									const savedEntry = rowToScheduleEntry(savedRow)
									ownedEntriesById.set(savedEntry.entryId, savedEntry)
								}
							}

							const existingOverrideRows = yield* tx
								.select()
								.from(scheduleOverrides)
								.where(eq(scheduleOverrides.userId, userId))
								.pipe(Effect.orDie)
							const existingOverridesByKey = new Map<
								string,
								ScheduleOverride
							>(
								existingOverrideRows.map((row) => {
									const override = rowToScheduleOverride(row)
									return [
										overrideCompositeKey(
											override.entryId,
											override.occurrenceDate
										),
										override
									]
								})
							)

							const dedupedOverrides = dedupeOverrides(payload.overrides)
							for (const override of dedupedOverrides) {
								if (!ownedEntriesById.has(override.entryId)) {
									continue
								}
								const key = overrideCompositeKey(
									override.entryId,
									override.occurrenceDate
								)
								const existing = existingOverridesByKey.get(key)
								if (
									existing !== undefined &&
									existing.updatedAtEpochMs > override.updatedAtEpochMs
								) {
									continue
								}
								yield* upsertOverrideInTx(tx, userId, override).pipe(
									Effect.orDie
								)
							}

							return yield* readStudentScheduleInDb(tx, userId).pipe(
								Effect.orDie
							)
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
						yield* tx
							.delete(scheduleOverrides)
							.where(eq(scheduleOverrides.userId, userId))
							.pipe(Effect.orDie)
						yield* tx
							.delete(scheduleEntries)
							.where(eq(scheduleEntries.userId, userId))
							.pipe(Effect.orDie)

						const dedupedEntries = dedupeEntriesById(payload.entries)
						if (dedupedEntries.length > 0) {
							yield* tx
								.insert(scheduleEntries)
								.values(
									dedupedEntries.map((entry) =>
										entryToInsertValues(userId, entry)
									)
								)
								.pipe(Effect.orDie)
						}

						const validEntryIds = new Set(
							dedupedEntries.map((entry) => entry.entryId)
						)
						const validOverrides = dedupeOverrides(payload.overrides).filter(
							(override) => validEntryIds.has(override.entryId)
						)
						if (validOverrides.length > 0) {
							yield* tx
								.insert(scheduleOverrides)
								.values(
									validOverrides.map((override) =>
										overrideToInsertValues(userId, override)
									)
								)
								.pipe(Effect.orDie)
						}

						return yield* readStudentScheduleInDb(tx, userId).pipe(
							Effect.orDie
						)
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

	const upsertEntryInMemory = (
		userId: UserId,
		entry: ScheduleEntry
	): Effect.Effect<ScheduleEntry> =>
		Effect.gen(function*() {
			const existing = entriesById.get(entry.entryId)
			if (existing !== undefined && existing.userId !== userId) {
				return yield* Effect.die(
					new Error(`Schedule entry ${entry.entryId} belongs to another user.`)
				)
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
						`Schedule override ${override.overrideId} belongs to another user.`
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
			if (parent === undefined || parent.userId !== userId) {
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
				const ownedEntryIds = new Set<ScheduleEntryId>()
				for (const record of entriesById.values()) {
					if (record.userId === userId) {
						ownedEntryIds.add(record.entry.entryId)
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
						ownedEntryIds.add(existing.entry.entryId)
						continue
					}
					entriesById.set(entry.entryId, { userId, entry })
					ownedEntryIds.add(entry.entryId)
				}

				const existingOverridesByKey = new Map<string, ScheduleOverride>()
				for (const record of overridesById.values()) {
					if (record.userId === userId) {
						existingOverridesByKey.set(
							overrideCompositeKey(
								record.override.entryId,
								record.override.occurrenceDate
							),
							record.override
						)
					}
				}

				for (const override of dedupeOverrides(payload.overrides)) {
					if (!ownedEntryIds.has(override.entryId)) {
						continue
					}
					const key = overrideCompositeKey(
						override.entryId,
						override.occurrenceDate
					)
					const existing = existingOverridesByKey.get(key)
					if (
						existing !== undefined &&
						existing.updatedAtEpochMs > override.updatedAtEpochMs
					) {
						continue
					}
					yield* upsertOverrideInMemory(userId, override)
				}

				return snapshotForUser(userId)
			}
		),
		replaceStudentSchedule: Effect.fn(
			"ScheduleRepository.replaceStudentSchedule"
		)(function*(userId, payload) {
			const dedupedEntries = dedupeEntriesById(payload.entries)
			const validEntryIds = new Set(
				dedupedEntries.map((entry) => entry.entryId)
			)
			const validOverrides = dedupeOverrides(payload.overrides).filter(
				(override) => validEntryIds.has(override.entryId)
			)

			for (const entry of dedupedEntries) {
				const conflict = entriesById.get(entry.entryId)
				if (conflict !== undefined && conflict.userId !== userId) {
					return yield* Effect.die(
						new Error(
							`Schedule entry ${entry.entryId} belongs to another user.`
						)
					)
				}
			}
			for (const override of validOverrides) {
				const conflict = overridesById.get(override.overrideId)
				if (conflict !== undefined && conflict.userId !== userId) {
					return yield* Effect.die(
						new Error(
							`Schedule override ${override.overrideId} belongs to another user.`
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
