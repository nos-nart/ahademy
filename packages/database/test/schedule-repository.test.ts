import {
	ConceptId,
	ExamId,
	IsoDateString,
	type OneOffEntry,
	type RecurringWeeklyEntry,
	type ScheduleEntry,
	ScheduleEntryId,
	ScheduleMinute,
	type ScheduleOverride,
	ScheduleOverrideId,
	UserId
} from "@ahademy/domain"
import * as PgClient from "@effect/sql-pg/PgClient"
import { describe, expect, it } from "@effect/vitest"
import { eq } from "drizzle-orm"
import * as PgDrizzle from "drizzle-orm/effect-postgres"
import { Cause, Effect, Exit, Stream } from "effect"
import { Reactivity } from "effect/reactivity"
import { SqlClient } from "effect/sql"
import {
	DatabaseClient,
	makeDatabaseClientLayer,
	makeDrizzleScheduleRepository,
	makeInMemoryScheduleRepository,
	makeInMemoryScheduleRepositoryLayer,
	ScheduleRepository,
	users
} from "../src/index"

const userA = UserId.makeUnsafe("user-schedule-a")
const userB = UserId.makeUnsafe("user-schedule-b")

const makeRecurring = (
	id: string,
	startMinute: number,
	endMinute: number,
	updatedAtEpochMs = 1_700_000_000_000
): RecurringWeeklyEntry => ({
	_tag: "RecurringWeeklyEntry",
	entryId: ScheduleEntryId.makeUnsafe(id),
	title: `Lớp ${id}`,
	category: "school_class",
	subject: "math",
	teacherOrHost: "Thầy An",
	locationOrLink: "Phòng 101",
	notes: "Mang theo sách bài tập",
	startMinute,
	endMinute,
	daysOfWeek: [1, 3, 5],
	effectiveFrom: "2026-09-05",
	linkedConceptId: ConceptId.makeUnsafe("math-12-derivative"),
	updatedAtEpochMs
})

const makeOneOff = (
	id: string,
	date: string,
	startMinute: number,
	endMinute: number,
	updatedAtEpochMs = 1_700_000_000_000
): OneOffEntry => ({
	_tag: "OneOffEntry",
	entryId: ScheduleEntryId.makeUnsafe(id),
	title: `Thi thử ${id}`,
	category: "exam_deadline",
	subject: "physics",
	date,
	startMinute,
	endMinute,
	linkedExamId: ExamId.makeUnsafe("exam-phys-12-01"),
	updatedAtEpochMs
})

describe("ScheduleRepository", () => {
	it.effect(
		"performs entry and override CRUD with deterministic ordering",
		() =>
			Effect.gen(function*() {
				const repo = makeInMemoryScheduleRepository()

				const lateEntry = makeRecurring("entry-z", 840, 930)
				const earlyEntryB = makeOneOff("entry-b", "2026-11-24", 450, 540)
				const earlyEntryA = makeRecurring("entry-a", 450, 540)

				yield* repo.upsertScheduleEntry(userA, lateEntry)
				yield* repo.upsertScheduleEntry(userA, earlyEntryB)
				yield* repo.upsertScheduleEntry(userA, earlyEntryA)

				// Update entry-a clearing optional fields
				const updatedEntryA: RecurringWeeklyEntry = {
					_tag: "RecurringWeeklyEntry",
					entryId: earlyEntryA.entryId,
					title: "Toán nâng cao",
					category: "extra_class",
					startMinute: 450,
					endMinute: 540,
					daysOfWeek: [2, 4],
					updatedAtEpochMs: 1_700_000_001_000
				}
				yield* repo.upsertScheduleEntry(userA, updatedEntryA)

				const overrideLater: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-2"),
					entryId: earlyEntryA.entryId,
					occurrenceDate: "2026-11-26",
					updatedAtEpochMs: 1_700_000_002_000
				}
				const overrideEarlier: ScheduleOverride = {
					_tag: "RescheduledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-1"),
					entryId: earlyEntryA.entryId,
					occurrenceDate: "2026-11-24",
					replacementDate: "2026-11-25",
					replacementStartMinute: 600,
					replacementEndMinute: 690,
					patchedTitle: "Toán bù",
					updatedAtEpochMs: 1_700_000_002_000
				}
				yield* repo.upsertScheduleOverride(userA, overrideLater)
				yield* repo.upsertScheduleOverride(userA, overrideEarlier)

				const snapshot = yield* repo.getStudentSchedule(userA)
				expect(snapshot.entries.map((entry) => entry.entryId)).toEqual([
					"entry-a",
					"entry-b",
					"entry-z"
				])
				expect(snapshot.entries[0]?.title).toBe("Toán nâng cao")
				expect(snapshot.entries[0]?.teacherOrHost).toBeUndefined()
				expect(snapshot.overrides.map((ovr) => ovr.overrideId)).toEqual([
					"ovr-1",
					"ovr-2"
				])

				const deletedOvr = yield* repo.deleteScheduleOverride(
					userA,
					overrideEarlier.overrideId
				)
				expect(deletedOvr).toBe(true)
				expect(
					yield* repo.deleteScheduleOverride(userA, overrideEarlier.overrideId)
				).toBe(false)

				const afterDelete = yield* repo.getStudentSchedule(userA)
				expect(afterDelete.overrides.map((ovr) => ovr.overrideId)).toEqual([
					"ovr-2"
				])
			})
	)

	it.effect(
		"fails with ScheduleEntryNotFoundError when parent entry is missing or owned by another user",
		() =>
			Effect.gen(function*() {
				const repo = makeInMemoryScheduleRepository()
				const foreignEntry = makeRecurring("entry-foreign", 480, 570)
				yield* repo.upsertScheduleEntry(userB, foreignEntry)

				const missingExit = yield* Effect.exit(
					repo.upsertScheduleOverride(userA, {
						_tag: "CancelledOccurrence",
						overrideId: ScheduleOverrideId.makeUnsafe("ovr-missing"),
						entryId: ScheduleEntryId.makeUnsafe("entry-does-not-exist"),
						occurrenceDate: "2026-11-23",
						updatedAtEpochMs: 1_700_000_000_000
					})
				)
				expect(Exit.isFailure(missingExit)).toBe(true)
				if (Exit.isFailure(missingExit)) {
					const failure = yield* Effect.flip(
						repo.upsertScheduleOverride(userA, {
							_tag: "CancelledOccurrence",
							overrideId: ScheduleOverrideId.makeUnsafe("ovr-missing"),
							entryId: ScheduleEntryId.makeUnsafe("entry-does-not-exist"),
							occurrenceDate: "2026-11-23",
							updatedAtEpochMs: 1_700_000_000_000
						})
					)
					expect(failure._tag).toBe("ScheduleEntryNotFoundError")
					expect(failure.entryId).toBe("entry-does-not-exist")
				}

				const foreignFailure = yield* Effect.flip(
					repo.upsertScheduleOverride(userA, {
						_tag: "CancelledOccurrence",
						overrideId: ScheduleOverrideId.makeUnsafe("ovr-foreign"),
						entryId: foreignEntry.entryId,
						occurrenceDate: "2026-11-23",
						updatedAtEpochMs: 1_700_000_000_000
					})
				)
				expect(foreignFailure._tag).toBe("ScheduleEntryNotFoundError")
				expect(foreignFailure.entryId).toBe(foreignEntry.entryId)
			})
	)

	it.effect(
		"replaces overrides idempotently on composite (userId, entryId, occurrenceDate) key",
		() =>
			Effect.gen(function*() {
				const repo = makeInMemoryScheduleRepository()
				const entry = makeRecurring("entry-comp", 450, 540)
				yield* repo.upsertScheduleEntry(userA, entry)

				const rescheduled: ScheduleOverride = {
					_tag: "RescheduledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-resched"),
					entryId: entry.entryId,
					occurrenceDate: "2026-11-23",
					replacementDate: "2026-11-24",
					replacementStartMinute: 600,
					replacementEndMinute: 690,
					updatedAtEpochMs: 1_700_000_001_000
				}
				yield* repo.upsertScheduleOverride(userA, rescheduled)

				const cancelled: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-cancel-new-id"),
					entryId: entry.entryId,
					occurrenceDate: "2026-11-23",
					updatedAtEpochMs: 1_700_000_002_000
				}
				yield* repo.upsertScheduleOverride(userA, cancelled)

				const snapshot = yield* repo.getStudentSchedule(userA)
				expect(snapshot.overrides).toHaveLength(1)
				expect(snapshot.overrides[0]?._tag).toBe("CancelledOccurrence")
				expect(snapshot.overrides[0]?.overrideId).toBe("ovr-cancel-new-id")
			})
	)

	it.effect(
		"cascades override deletions on deleteScheduleEntry while isolating other users",
		() =>
			Effect.gen(function*() {
				const repo = makeInMemoryScheduleRepository()
				const entryA = makeRecurring("entry-a", 450, 540)
				const entryB = makeRecurring("entry-b", 540, 630)
				yield* repo.upsertScheduleEntry(userA, entryA)
				yield* repo.upsertScheduleEntry(userB, entryB)

				yield* repo.upsertScheduleOverride(userA, {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-a-1"),
					entryId: entryA.entryId,
					occurrenceDate: "2026-11-23",
					updatedAtEpochMs: 1_700_000_001_000
				})
				yield* repo.upsertScheduleOverride(userB, {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-b-1"),
					entryId: entryB.entryId,
					occurrenceDate: "2026-11-23",
					updatedAtEpochMs: 1_700_000_001_000
				})

				// User A cannot delete User B's entry
				expect(yield* repo.deleteScheduleEntry(userA, entryB.entryId)).toBe(
					false
				)
				expect(yield* repo.deleteScheduleEntry(userA, entryA.entryId)).toBe(
					true
				)

				const snapshotA = yield* repo.getStudentSchedule(userA)
				expect(snapshotA.entries).toHaveLength(0)
				expect(snapshotA.overrides).toHaveLength(0)

				const snapshotB = yield* repo.getStudentSchedule(userB)
				expect(snapshotB.entries).toHaveLength(1)
				expect(snapshotB.overrides).toHaveLength(1)
			})
	)

	it.effect(
		"syncGuestSchedule merges non-destructively via LWW, skips orphan overrides, and converges idempotently",
		() =>
			Effect.gen(function*() {
				const repo = makeInMemoryScheduleRepository()

				const cloudOnly = makeOneOff("cloud-only", "2026-11-27", 900, 990, 500)
				const cloudNewer = makeRecurring("shared-entry", 450, 540, 900)
				yield* repo.upsertScheduleEntry(userA, cloudOnly)
				yield* repo.upsertScheduleEntry(userA, cloudNewer)

				const guestSharedStale: RecurringWeeklyEntry = {
					...makeRecurring("shared-entry", 480, 570, 400),
					title: "Bản cũ từ guest"
				}
				const guestNew = makeRecurring("guest-new", 600, 690, 700)
				const guestOverrideValid: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-guest-valid"),
					entryId: guestNew.entryId,
					occurrenceDate: "2026-11-25",
					updatedAtEpochMs: 750
				}
				const guestOverrideOrphan: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-guest-orphan"),
					entryId: ScheduleEntryId.makeUnsafe("deleted-parent"),
					occurrenceDate: "2026-11-25",
					updatedAtEpochMs: 750
				}

				const payload = {
					entries: [guestSharedStale, guestNew],
					overrides: [guestOverrideValid, guestOverrideOrphan]
				}

				const firstMerge = yield* repo.syncGuestSchedule(userA, payload)
				const secondMerge = yield* repo.syncGuestSchedule(userA, payload)

				expect(secondMerge).toEqual(firstMerge)
				expect(firstMerge.entries.map((entry) => entry.entryId)).toEqual([
					"shared-entry",
					"guest-new",
					"cloud-only"
				])
				expect(firstMerge.entries[0]?.title).toBe("Lớp shared-entry")
				expect(firstMerge.entries[0]?.startMinute).toBe(450)
				expect(firstMerge.overrides.map((ovr) => ovr.overrideId)).toEqual([
					"ovr-guest-valid"
				])
			})
	)

	it.effect(
		"replaceStudentSchedule atomically replaces user snapshot including deletions while isolating other users",
		() =>
			Effect.gen(function*() {
				const layer = makeInMemoryScheduleRepositoryLayer({
					entries: [
						{ userId: userA, entry: makeRecurring("old-a", 450, 540) },
						{ userId: userB, entry: makeRecurring("keep-b", 450, 540) }
					],
					overrides: [
						{
							userId: userA,
							override: {
								_tag: "CancelledOccurrence",
								overrideId: ScheduleOverrideId.makeUnsafe("old-ovr-a"),
								entryId: ScheduleEntryId.makeUnsafe("old-a"),
								occurrenceDate: "2026-11-23",
								updatedAtEpochMs: 1_700_000_000_000
							}
						}
					]
				})

				const result = yield* Effect.gen(function*() {
					const repo = yield* ScheduleRepository
					const replacementEntry = makeOneOff(
						"new-a",
						"2026-11-28",
						720,
						810
					)
					const replaced = yield* repo.replaceStudentSchedule(userA, {
						entries: [replacementEntry],
						overrides: []
					})
					const bSnapshot = yield* repo.getStudentSchedule(userB)
					return { replaced, bSnapshot }
				}).pipe(Effect.provide(layer))

				expect(result.replaced.entries.map((entry) => entry.entryId)).toEqual([
					"new-a"
				])
				expect(result.replaced.overrides).toHaveLength(0)
				expect(result.bSnapshot.entries.map((entry) => entry.entryId)).toEqual([
					"keep-b"
				])
			})
	)

	it.effect(
		"syncGuestSchedule preserves newer override on stale overrideId reuse across dates and moves overrideId when newer",
		() =>
			Effect.gen(function*() {
				const repo = makeInMemoryScheduleRepository()
				const parent = makeRecurring("entry-ovr-id-lww", 450, 540, 100)
				yield* repo.upsertScheduleEntry(userA, parent)

				const reusableOverrideId = ScheduleOverrideId.makeUnsafe("ovr-reused")
				const fresherOnNov25: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: reusableOverrideId,
					entryId: parent.entryId,
					occurrenceDate: "2026-11-25",
					updatedAtEpochMs: 9_000
				}
				yield* repo.upsertScheduleOverride(userA, fresherOnNov25)

				const staleOnNov23: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: reusableOverrideId,
					entryId: parent.entryId,
					occurrenceDate: "2026-11-23",
					updatedAtEpochMs: 100
				}
				const afterStale = yield* repo.syncGuestSchedule(userA, {
					entries: [parent],
					overrides: [staleOnNov23]
				})
				expect(afterStale.overrides).toEqual([fresherOnNov25])

				const newerOnNov24: ScheduleOverride = {
					_tag: "RescheduledOccurrence",
					overrideId: reusableOverrideId,
					entryId: parent.entryId,
					occurrenceDate: "2026-11-24",
					replacementDate: "2026-11-28",
					replacementStartMinute: 600,
					replacementEndMinute: 690,
					updatedAtEpochMs: 10_000
				}
				const afterNewer = yield* repo.syncGuestSchedule(userA, {
					entries: [parent],
					overrides: [newerOnNov24]
				})
				expect(afterNewer.overrides).toEqual([newerOnNov24])
			})
	)

	it.effect(
		"syncGuestSchedule sorts overrides deterministically by overrideId to match Drizzle parity regardless of payload order",
		() =>
			Effect.gen(function* () {
				const repoForward = makeInMemoryScheduleRepository()
				const repoReversed = makeInMemoryScheduleRepository()
				const parent = makeRecurring("entry-parity-1", 450, 540, 100)
				const seedOverrides: ReadonlyArray<ScheduleOverride> = [
					{
						_tag: "CancelledOccurrence",
						overrideId: ScheduleOverrideId.makeUnsafe("ov-1"),
						entryId: parent.entryId,
						occurrenceDate: "2026-11-23",
						updatedAtEpochMs: 100
					},
					{
						_tag: "CancelledOccurrence",
						overrideId: ScheduleOverrideId.makeUnsafe("ov-2"),
						entryId: parent.entryId,
						occurrenceDate: "2026-11-24",
						updatedAtEpochMs: 300
					}
				]
				for (const repo of [repoForward, repoReversed]) {
					yield* repo.upsertScheduleEntry(userA, parent)
					for (const ov of seedOverrides) {
						yield* repo.upsertScheduleOverride(userA, ov)
					}
				}
				const incomingA: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ov-1"),
					entryId: parent.entryId,
					occurrenceDate: "2026-11-24",
					updatedAtEpochMs: 200
				}
				const incomingB: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ov-2"),
					entryId: parent.entryId,
					occurrenceDate: "2026-11-25",
					updatedAtEpochMs: 350
				}
				const mergedForward = yield* repoForward.syncGuestSchedule(userA, {
					entries: [parent],
					overrides: [incomingA, incomingB]
				})
				const mergedReversed = yield* repoReversed.syncGuestSchedule(userA, {
					entries: [parent],
					overrides: [incomingB, incomingA]
				})
				expect(mergedReversed.overrides).toEqual(mergedForward.overrides)
			})
	)

	it.effect(
		"syncGuestSchedule skips foreign-owned overrideId cleanly and upsertScheduleOverride dies on cross-user overrideId collision",
		() =>
			Effect.gen(function*() {
				const repo = makeInMemoryScheduleRepository()
				const entryA = makeRecurring("entry-own-a", 450, 540, 100)
				const entryB = makeRecurring("entry-own-b", 450, 540, 100)
				yield* repo.upsertScheduleEntry(userA, entryA)
				yield* repo.upsertScheduleEntry(userB, entryB)

				const foreignOverrideId = ScheduleOverrideId.makeUnsafe("ovr-owned-by-b")
				const overrideB: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: foreignOverrideId,
					entryId: entryB.entryId,
					occurrenceDate: "2026-11-23",
					updatedAtEpochMs: 200
				}
				yield* repo.upsertScheduleOverride(userB, overrideB)

				const validOverrideA: ScheduleOverride = {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-valid-a"),
					entryId: entryA.entryId,
					occurrenceDate: "2026-11-25",
					updatedAtEpochMs: 300
				}

				const mergedA = yield* repo.syncGuestSchedule(userA, {
					entries: [entryA],
					overrides: [
						{
							_tag: "CancelledOccurrence",
							overrideId: foreignOverrideId,
							entryId: entryA.entryId,
							occurrenceDate: "2026-11-23",
							updatedAtEpochMs: 999
						},
						validOverrideA
					]
				})
				expect(mergedA.overrides).toEqual([validOverrideA])
				expect((yield* repo.getStudentSchedule(userB)).overrides).toEqual([
					overrideB
				])

				const directCollisionExit = yield* Effect.exit(
					repo.upsertScheduleOverride(userA, {
						_tag: "CancelledOccurrence",
						overrideId: foreignOverrideId,
						entryId: entryA.entryId,
						occurrenceDate: "2026-11-23",
						updatedAtEpochMs: 999
					})
				)
				expect(Exit.isFailure(directCollisionExit)).toBe(true)
				if (Exit.isFailure(directCollisionExit)) {
					expect(Cause.hasDies(directCollisionExit.cause)).toBe(true)
				}
			})
	)

	it.effect(
		"rejects attaching overrides to OneOffEntry parents, cleans up overrides on RecurringWeeklyEntry -> OneOffEntry conversion, and preserves rows on cross-user conflicts",
		() =>
			Effect.gen(function*() {
				const repo = makeInMemoryScheduleRepository()
				const oneOff = makeOneOff("oneoff-parent", "2026-11-24", 450, 540, 100)
				const recurring = makeRecurring("rec-parent", 600, 690, 100)
				const foreignEntry = makeRecurring("foreign-entry-id", 450, 540, 100)
				yield* repo.upsertScheduleEntry(userA, oneOff)
				yield* repo.upsertScheduleEntry(userA, recurring)
				yield* repo.upsertScheduleEntry(userB, foreignEntry)

				const err = yield* Effect.flip(
					repo.upsertScheduleOverride(userA, {
						_tag: "CancelledOccurrence",
						overrideId: ScheduleOverrideId.makeUnsafe("ovr-on-oneoff"),
						entryId: oneOff.entryId,
						occurrenceDate: "2026-11-24",
						updatedAtEpochMs: 200
					})
				)
				expect(err._tag).toBe("ScheduleEntryNotFoundError")

				yield* repo.upsertScheduleOverride(userA, {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-on-rec"),
					entryId: recurring.entryId,
					occurrenceDate: "2026-11-23",
					updatedAtEpochMs: 200
				})
				expect((yield* repo.getStudentSchedule(userA)).overrides).toHaveLength(1)

				// Converting recurring -> one-off cleans up stale overrides
				yield* repo.upsertScheduleEntry(
					userA,
					makeOneOff(recurring.entryId, "2026-11-23", 600, 690, 300)
				)
				expect((yield* repo.getStudentSchedule(userA)).overrides).toHaveLength(0)

				// Cross-user entryId collision in replaceStudentSchedule & upsertScheduleEntry preserves userA rows
				const replaceConflictExit = yield* Effect.exit(
					repo.replaceStudentSchedule(userA, {
						entries: [makeRecurring(foreignEntry.entryId, 450, 540, 400)],
						overrides: []
					})
				)
				expect(Exit.isFailure(replaceConflictExit)).toBe(true)
				if (Exit.isFailure(replaceConflictExit)) {
					const conflictText = Cause.pretty(replaceConflictExit.cause)
					expect(conflictText).toContain("Schedule entry ID conflict.")
					expect(conflictText).not.toContain("another user")
				}
				expect(
					(yield* repo.getStudentSchedule(userA)).entries.map((e) => e.entryId)
				).toEqual([oneOff.entryId, recurring.entryId])

				const upsertConflictExit = yield* Effect.exit(
					repo.upsertScheduleEntry(
						userA,
						makeOneOff(foreignEntry.entryId, "2026-11-24", 450, 540, 400)
					)
				)
				expect(Exit.isFailure(upsertConflictExit)).toBe(true)
				if (Exit.isFailure(upsertConflictExit)) {
					const conflictText = Cause.pretty(upsertConflictExit.cause)
					expect(conflictText).toContain("Schedule entry ID conflict.")
					expect(conflictText).not.toContain("another user")
				}
				expect(
					(yield* repo.getStudentSchedule(userB)).entries[0]?.title
				).toBe(foreignEntry.title)
			})
	)

	it.effect(
		"makeDrizzleScheduleRepository decodes safely with Schema.decodeUnknownEffect, checks LWW before deleting priorById, rejects OneOffEntry overrides, and checks cross-user conflicts before deleting",
		() =>
			Effect.gen(function*() {
				type RecordedQuery = {
					readonly sql: string
					readonly params: ReadonlyArray<unknown>
				}
				const makeMockDrizzle = (
					handler: (
						sqlText: string,
						params: ReadonlyArray<unknown>
					) => ReadonlyArray<Record<string, unknown>>
				) =>
					Effect.gen(function*() {
						const executed: Array<RecordedQuery> = []
						const toColumnValues = (
							sqlText: string,
							rows: ReadonlyArray<Record<string, unknown>>
						): ReadonlyArray<ReadonlyArray<unknown>> => {
							const returningMatch = /\breturning\s+(.+)$/i.exec(sqlText)
							const selectMatch = /^select\s+(.+?)\s+from\s+/i.exec(sqlText)
							const rawCols = returningMatch?.[1] ?? selectMatch?.[1]
							if (rawCols === undefined) {
								return []
							}
							const cols = rawCols
								.split(",")
								.map((part) => part.trim().replace(/^"|"$/g, ""))
							return rows.map((row) => cols.map((col) => row[col]))
						}
						const connection = {
							execute: (
								sqlText: string,
								params: ReadonlyArray<unknown>
							) =>
								Effect.sync(() => {
									executed.push({ sql: sqlText, params })
									return handler(sqlText, params)
								}),
							executeRaw: (sqlText: string, params: ReadonlyArray<unknown>) =>
								Effect.sync(() => {
									executed.push({ sql: sqlText, params })
									return handler(sqlText, params)
								}),
							executeStream: () => Stream.empty,
							executeValues: (
								sqlText: string,
								params: ReadonlyArray<unknown>
							) =>
								Effect.sync(() => {
									executed.push({ sql: sqlText, params })
									return toColumnValues(sqlText, handler(sqlText, params))
								}),
							executeValuesUnprepared: (
								sqlText: string,
								params: ReadonlyArray<unknown>
							) =>
								Effect.sync(() => {
									executed.push({ sql: sqlText, params })
									return toColumnValues(sqlText, handler(sqlText, params))
								}),
							executeUnprepared: (
								sqlText: string,
								params: ReadonlyArray<unknown>
							) =>
								Effect.sync(() => {
									executed.push({ sql: sqlText, params })
									return handler(sqlText, params)
								})
						}
						const sqlClient = yield* SqlClient.make({
							acquirer: Effect.succeed(connection),
							compiler: PgClient.makeCompiler(),
							driver: "mock-pg",
							spanAttributes: [],
							beginTransaction: "BEGIN",
							commit: "COMMIT",
							rollback: "ROLLBACK",
							savepoint: (name) => `SAVEPOINT ${name}`,
							releaseSavepoint: (name) => `RELEASE SAVEPOINT ${name}`,
							rollbackSavepoint: (name) => `ROLLBACK TO SAVEPOINT ${name}`
						}).pipe(Effect.provide(Reactivity.layer))
						let pgClientRef!: PgClient.PgClient
						const pgClient: PgClient.PgClient = Object.assign(
							<A extends object = Record<string, unknown>>(
								strings: TemplateStringsArray,
								...args: ReadonlyArray<unknown>
							) => sqlClient<A>(strings, ...args),
							sqlClient,
							{
								[PgClient.TypeId]: PgClient.TypeId,
								config: {},
								json: (value: unknown) => sqlClient`${String(value)}`,
								listen: () =>
									Effect.die(new Error("listen not implemented in mock")),
								notify: () => Effect.void,
								poolStats: Effect.succeed({
									idle: 0,
									used: 1,
									acquiring: 0,
									pending: 0,
									min: 1,
									max: 1
								}),
								queryTextValues: () =>
									Effect.die(new Error("queryTextValues not implemented in mock")),
								get safe(): PgClient.PgClient {
									return pgClientRef
								},
								withoutTransforms(): PgClient.PgClient {
									return pgClientRef
								}
							}
						)
						pgClientRef = pgClient
						Object.defineProperty(pgClient, "safe", {
							get: () => pgClientRef,
							configurable: true
						})
						const db = yield* PgDrizzle.makeWithDefaults().pipe(
							Effect.provideService(PgClient.PgClient, pgClient)
						)
						return {
							repo: makeDrizzleScheduleRepository(db),
							executed
						}
					})

				// 1. Corrupted DB row fails via Schema.decodeUnknownEffect as an Effect defect (no raw throw outside Effect)
				const corruptedDb = yield* makeMockDrizzle((sqlText) => {
					if (sqlText.includes('from "schedule_entries"')) {
						return [
							{
								entry_id: "bad-row-1",
								user_id: userA,
								recurrence_kind: "one_off",
								title: "   ",
								category: "study_block",
								subject: null,
								teacher_or_host: null,
								location_or_link: null,
								notes: null,
								days_of_week_json: null,
								one_off_date: "2026-11-24",
								effective_from: null,
								effective_until: null,
								start_minute: 600,
								end_minute: 500,
								linked_concept_id: null,
								linked_exam_id: null,
								created_at: new Date(1_700_000_000_000),
								updated_at: new Date(1_700_000_000_000)
							}
						]
					}
					return []
				})
				const corruptedExit = yield* Effect.exit(
					corruptedDb.repo.getStudentSchedule(userA)
				)
				expect(Exit.isFailure(corruptedExit)).toBe(true)
				if (Exit.isFailure(corruptedExit)) {
					expect(Cause.hasDies(corruptedExit.cause)).toBe(true)
				}

				// 2. upsertOverrideInTx (via syncGuestSchedule) checks priorByComposite LWW BEFORE deleting priorById
				const parentRow = {
					entry_id: "rec-1",
					user_id: userA,
					recurrence_kind: "recurring_weekly",
					title: "Toan",
					category: "school_class",
					subject: "math",
					teacher_or_host: null,
					location_or_link: null,
					notes: null,
					days_of_week_json: [1, 3],
					one_off_date: null,
					effective_from: null,
					effective_until: null,
					start_minute: 450,
					end_minute: 540,
					linked_concept_id: null,
					linked_exam_id: null,
					created_at: new Date(100),
					updated_at: new Date(100)
				}
				const lwwMock = yield* makeMockDrizzle((sqlText) => {
					if (
						sqlText.includes('from "schedule_entries"') &&
						sqlText.includes('where "schedule_entries"."user_id"')
					) {
						return [parentRow]
					}
					if (
						sqlText.includes('from "schedule_entries"') &&
						sqlText.includes('"schedule_entries"."entry_id"')
					) {
						return [{ entry_id: "rec-1", recurrence_kind: "recurring_weekly" }]
					}
					if (
						sqlText.includes('from "schedule_overrides"') &&
						sqlText.includes('"schedule_overrides"."override_id" = $1')
					) {
						// priorById exists on a different occurrenceDate with older updatedAt (100 < 200)
						return [
							{
								user_id: userA,
								entry_id: "rec-1",
								occurrence_date: "2026-11-23",
								updated_at: new Date(100)
							}
						]
					}
					if (
						sqlText.includes('from "schedule_overrides"') &&
						sqlText.includes('"schedule_overrides"."occurrence_date" = $3')
					) {
						// priorByComposite exists on target date with NEWER updatedAt (500 > 200)
						return [{ override_id: "ovr-existing-winner", updated_at: new Date(500) }]
					}
					return []
				})
				yield* lwwMock.repo.syncGuestSchedule(userA, {
					entries: [],
					overrides: [
						{
							_tag: "CancelledOccurrence",
							overrideId: ScheduleOverrideId.makeUnsafe("ovr-reused"),
							entryId: ScheduleEntryId.makeUnsafe("rec-1"),
							occurrenceDate: "2026-11-25",
							updatedAtEpochMs: 200
						}
					]
				})
				expect(
					lwwMock.executed.some((q) =>
						q.sql.includes('delete from "schedule_overrides"')
					)
				).toBe(false)

				// 3. upsertScheduleOverride rejects OneOffEntry parent cleanly
				const oneOffMock = yield* makeMockDrizzle((sqlText) => {
					if (sqlText.includes('from "schedule_entries"')) {
						return [{ entry_id: "oneoff-1", recurrence_kind: "one_off" }]
					}
					return []
				})
				const oneOffErr = yield* Effect.flip(
					oneOffMock.repo.upsertScheduleOverride(userA, {
						_tag: "CancelledOccurrence",
						overrideId: ScheduleOverrideId.makeUnsafe("ovr-oneoff"),
						entryId: ScheduleEntryId.makeUnsafe("oneoff-1"),
						occurrenceDate: "2026-11-24",
						updatedAtEpochMs: 200
					})
				)
				expect(oneOffErr._tag).toBe("ScheduleEntryNotFoundError")

				// 4. replaceStudentSchedule checks cross-user entryId conflict BEFORE issuing DELETE
				const replaceMock = yield* makeMockDrizzle((sqlText) => {
					if (
						sqlText.includes('from "schedule_entries"') &&
						sqlText.includes("in ($1)")
					) {
						return [{ entry_id: "foreign-entry", user_id: userB }]
					}
					return []
				})
				const replaceExit = yield* Effect.exit(
					replaceMock.repo.replaceStudentSchedule(userA, {
						entries: [makeRecurring("foreign-entry", 450, 540, 200)],
						overrides: []
					})
				)
				expect(Exit.isFailure(replaceExit)).toBe(true)
				expect(
					replaceMock.executed.some((q) => q.sql.includes("delete from"))
				).toBe(false)

				// 5. syncGuestSchedule Drizzle path uses live slot-conflict delete (preserving chain moves) and deletes server-eliminated zombie overrides
				const runMockStatefulSync = (
					seed: ReadonlyArray<{
						readonly override_id: string
						readonly occurrence_date: string
						readonly updated_at: Date
					}>,
					incoming: ReadonlyArray<ScheduleOverride>
				) =>
					Effect.gen(function* () {
						const entryStore = [parentRow]
						let ovStore: Array<Record<string, unknown>> = seed.map((row) => ({
							override_id: row.override_id,
							user_id: userA,
							entry_id: parentRow.entry_id,
							occurrence_date: row.occurrence_date,
							override_kind: "cancelled",
							replacement_date: null,
							replacement_start_minute: null,
							replacement_end_minute: null,
							patched_title: null,
							patched_location_or_link: null,
							patched_notes: null,
							updated_at: row.updated_at
						}))
						const stateful = yield* makeMockDrizzle((sqlText, params) => {
							const lower = sqlText.toLowerCase()
							if (lower.startsWith('select') && lower.includes('from "schedule_entries"')) {
								return entryStore
							}
							if (lower.startsWith('select') && lower.includes('from "schedule_overrides"')) {
								if (lower.includes("in (")) {
									const ids = new Set(params.map(String))
									return ovStore.filter((r) => ids.has(String(r.override_id)))
								}
								if (lower.includes('override_id" =')) {
									const id = String(params[0])
									return ovStore.filter((r) => String(r.override_id) === id)
								}
								if (lower.includes('occurrence_date" =')) {
									const [uid, eid, occDate] = params.map(String)
									return ovStore.filter(
										(r) =>
											String(r.user_id) === uid &&
											String(r.entry_id) === eid &&
											String(r.occurrence_date) === occDate
									)
								}
								return ovStore
							}
							if (lower.startsWith('delete from "schedule_overrides"')) {
								if (lower.includes("in (")) {
									const userParam = String(params[0])
									const ids = new Set(params.slice(1).map(String))
									ovStore = ovStore.filter(
										(r) => !(String(r.user_id) === userParam && ids.has(String(r.override_id)))
									)
									return []
								}
								if (lower.includes('override_id" =')) {
									const [first, second] = params.map(String)
									const isUserFirst = lower.indexOf("user_id") < lower.indexOf("override_id")
									const uid = isUserFirst ? first : second
									const oid = isUserFirst ? second : first
									ovStore = ovStore.filter(
										(r) => !(String(r.user_id) === uid && String(r.override_id) === oid)
									)
									return []
								}
								return []
							}
							if (lower.startsWith('insert into "schedule_overrides"')) {
								const colMatch = /\(([^)]+)\)\s+values\s+\(([^)]+)\)/i.exec(sqlText)
								const nextRow: Record<string, unknown> = {
									replacement_date: null,
									replacement_start_minute: null,
									replacement_end_minute: null,
									patched_title: null,
									patched_location_or_link: null,
									patched_notes: null
								}
								if (colMatch !== null) {
									const cols = colMatch[1]!.split(",").map((c) => c.trim().replace(/^"|"$/g, ""))
									const vals = colMatch[2]!.split(",").map((v) => v.trim())
									for (let i = 0; i < cols.length; i += 1) {
										const col = cols[i]!
										const rawVal = vals[i]!
										if (rawVal.startsWith("$")) {
											const idx = Number.parseInt(rawVal.slice(1), 10) - 1
											const v = params[idx]
											nextRow[col] =
												col === "updated_at" && !(v instanceof Date)
													? new Date(String(v))
													: (v ?? null)
										} else {
											nextRow[col] = null
										}
									}
								}
								const oid = String(nextRow.override_id)
								const idx = ovStore.findIndex((r) => String(r.override_id) === oid)
								if (idx >= 0) {
									ovStore[idx] = nextRow
								} else {
									ovStore.push(nextRow)
								}
								return [nextRow]
							}
							return []
						})
						return yield* stateful.repo.syncGuestSchedule(userA, {
							entries: [],
							overrides: incoming
						})
					})

				// Chain move: ov-b (2026-05-01@100 -> 2026-05-02@150) & ov-z (2026-05-02@200 -> 2026-05-03@250)
				const chainOut = yield* runMockStatefulSync(
					[
						{ override_id: "ov-b", occurrence_date: "2026-05-01", updated_at: new Date(100) },
						{ override_id: "ov-z", occurrence_date: "2026-05-02", updated_at: new Date(200) }
					],
					[
						{
							_tag: "CancelledOccurrence",
							overrideId: ScheduleOverrideId.makeUnsafe("ov-b"),
							entryId: ScheduleEntryId.makeUnsafe(parentRow.entry_id),
							occurrenceDate: IsoDateString.makeUnsafe("2026-05-02"),
							updatedAtEpochMs: 150
						},
						{
							_tag: "CancelledOccurrence",
							overrideId: ScheduleOverrideId.makeUnsafe("ov-z"),
							entryId: ScheduleEntryId.makeUnsafe(parentRow.entry_id),
							occurrenceDate: IsoDateString.makeUnsafe("2026-05-03"),
							updatedAtEpochMs: 250
						}
					]
				)
				expect(
					chainOut.overrides.map((o) => `${o.overrideId}@${o.occurrenceDate}`).sort()
				).toEqual(["ov-b@2026-05-02", "ov-z@2026-05-03"])

				// Lost move zombie cleanup: ov-a moves from 2026-05-01@100 -> 2026-05-02@150 but loses to server ov-b@200
				const zombieOut = yield* runMockStatefulSync(
					[
						{ override_id: "ov-a", occurrence_date: "2026-05-01", updated_at: new Date(100) },
						{ override_id: "ov-b", occurrence_date: "2026-05-02", updated_at: new Date(200) }
					],
					[
						{
							_tag: "CancelledOccurrence",
							overrideId: ScheduleOverrideId.makeUnsafe("ov-a"),
							entryId: ScheduleEntryId.makeUnsafe(parentRow.entry_id),
							occurrenceDate: IsoDateString.makeUnsafe("2026-05-02"),
							updatedAtEpochMs: 150
						}
					]
				)
				expect(
					zombieOut.overrides.map((o) => `${o.overrideId}@${o.occurrenceDate}`)
				).toEqual(["ov-b@2026-05-02"])
			})
	)

	if (process.env.AHADEMY_PG_TEST === "1") {
		const dbUrl =
			process.env.DATABASE_URL ??
			"postgresql://postgres:postgres@localhost:5432/ahademy"

		const withPgUsers = <A, E>(
			userIds: ReadonlyArray<UserId>,
			fn: (
				repo: ReturnType<typeof makeDrizzleScheduleRepository>
			) => Effect.Effect<A, E>
		) =>
			Effect.gen(function*() {
				const db = yield* DatabaseClient
				const repo = makeDrizzleScheduleRepository(db)

				yield* db
					.insert(users)
					.values(
						userIds.map((id, index) => ({
							id,
							name: `PG Test ${index} (${id})`,
							email: `${id}@ahademy.test`
						}))
					)
					.onConflictDoNothing()
					.pipe(Effect.orDie)

				return yield* Effect.gen(function*() {
					for (const uid of userIds) {
						yield* repo.replaceStudentSchedule(uid, {
							entries: [],
							overrides: []
						})
					}
					return yield* fn(repo)
				}).pipe(
					Effect.ensuring(
						Effect.all(
							userIds.map((uid) =>
								db.delete(users).where(eq(users.id, uid)).pipe(Effect.orDie)
							),
							{ concurrency: 1 }
						)
					)
				)
			}).pipe(Effect.provide(makeDatabaseClientLayer(dbUrl)))

		it.live(
			"executes DrizzleScheduleRepository CRUD, composite override replacement, LWW syncGuestSchedule, and cascade in Postgres",
			() =>
				withPgUsers(
					[
						UserId.makeUnsafe("pg-crud-user-a"),
						UserId.makeUnsafe("pg-crud-user-b")
					],
					(repo) =>
						Effect.gen(function*() {
							const pgUserA = UserId.makeUnsafe("pg-crud-user-a")
							const pgUserB = UserId.makeUnsafe("pg-crud-user-b")

							const entry1 = makeRecurring(
								"pg-crud-e1",
								450,
								540,
								1_700_000_000_000
							)
							yield* repo.upsertScheduleEntry(pgUserA, entry1)
							yield* repo.upsertScheduleEntry(
								pgUserB,
								makeOneOff("pg-crud-eb", "2026-11-28", 540, 630)
							)

							const ovrMissing = yield* Effect.flip(
								repo.upsertScheduleOverride(pgUserA, {
									_tag: "CancelledOccurrence",
									overrideId: ScheduleOverrideId.makeUnsafe("pg-crud-ovr-missing"),
									entryId: ScheduleEntryId.makeUnsafe("pg-crud-eb"),
									occurrenceDate: "2026-11-28",
									updatedAtEpochMs: 1_700_000_000_500
								})
							)
							expect(ovrMissing._tag).toBe("ScheduleEntryNotFoundError")

							yield* repo.upsertScheduleOverride(pgUserA, {
								_tag: "RescheduledOccurrence",
								overrideId: ScheduleOverrideId.makeUnsafe("pg-crud-ovr-1"),
								entryId: entry1.entryId,
								occurrenceDate: "2026-11-23",
								replacementDate: "2026-11-24",
								replacementStartMinute: 600,
								replacementEndMinute: 690,
								updatedAtEpochMs: 1_700_000_001_000
							})
							yield* repo.upsertScheduleOverride(pgUserA, {
								_tag: "CancelledOccurrence",
								overrideId: ScheduleOverrideId.makeUnsafe("pg-crud-ovr-2"),
								entryId: entry1.entryId,
								occurrenceDate: "2026-11-23",
								updatedAtEpochMs: 1_700_000_002_000
							})

							const snap1 = yield* repo.getStudentSchedule(pgUserA)
							expect(snap1.entries).toHaveLength(1)
							expect(snap1.overrides).toHaveLength(1)
							expect(snap1.overrides[0]?.overrideId).toBe("pg-crud-ovr-2")

							const guestSync = yield* repo.syncGuestSchedule(pgUserA, {
								entries: [
									{ ...entry1, title: "Stale title", updatedAtEpochMs: 100 },
									makeOneOff(
										"pg-crud-e2",
										"2026-11-29",
										720,
										810,
										1_700_000_003_000
									)
								],
								overrides: [
									{
										_tag: "CancelledOccurrence",
										overrideId: ScheduleOverrideId.makeUnsafe(
											"pg-crud-ovr-orphan"
										),
										entryId: ScheduleEntryId.makeUnsafe("non-existent"),
										occurrenceDate: "2026-11-25",
										updatedAtEpochMs: 1_700_000_003_000
									}
								]
							})
							expect(guestSync.entries).toHaveLength(2)
							expect(guestSync.entries[0]?.title).toBe("Lớp pg-crud-e1")
							expect(guestSync.overrides).toHaveLength(1)

							expect(
								yield* repo.deleteScheduleEntry(pgUserA, entry1.entryId)
							).toBe(true)
							const afterCascade = yield* repo.getStudentSchedule(pgUserA)
							expect(afterCascade.entries.map((e) => e.entryId)).toEqual([
								"pg-crud-e2"
							])
							expect(afterCascade.overrides).toHaveLength(0)

							const snapB = yield* repo.getStudentSchedule(pgUserB)
							expect(snapB.entries).toHaveLength(1)
						})
				),
			20_000
		)

		it.live(
			"converges concurrent syncGuestSchedule calls via LWW in Postgres",
			() =>
				withPgUsers([UserId.makeUnsafe("pg-lww-user-a")], (repo) =>
					Effect.gen(function*() {
						const pgUserA = UserId.makeUnsafe("pg-lww-user-a")
						let staleWonCount = 0
						for (let round = 0; round < 10; round += 1) {
							const lwwEntryId = ScheduleEntryId.makeUnsafe(
								`pg-conc-e-${round}`
							)
							const sharedOvrId = ScheduleOverrideId.makeUnsafe(
								`pg-conc-ovr-same-${round}`
							)
							const freshEntry = makeRecurring(lwwEntryId, 450, 540, 20_000)
							const staleEntry = {
								...makeRecurring(lwwEntryId, 600, 690, 5_000),
								title: `Stale ${round}`
							}
							const freshSameOvr: ScheduleOverride = {
								_tag: "CancelledOccurrence",
								overrideId: sharedOvrId,
								entryId: lwwEntryId,
								occurrenceDate: "2026-11-23",
								updatedAtEpochMs: 20_000
							}
							const staleSameOvr: ScheduleOverride = {
								_tag: "RescheduledOccurrence",
								overrideId: sharedOvrId,
								entryId: lwwEntryId,
								occurrenceDate: "2026-11-23",
								replacementDate: "2026-11-24",
								replacementStartMinute: 720,
								replacementEndMinute: 810,
								updatedAtEpochMs: 5_000
							}
							const freshDiffOvr: ScheduleOverride = {
								_tag: "CancelledOccurrence",
								overrideId: ScheduleOverrideId.makeUnsafe(
									`pg-conc-ovr-fresh-${round}`
								),
								entryId: lwwEntryId,
								occurrenceDate: "2026-11-25",
								updatedAtEpochMs: 20_000
							}
							const staleDiffOvr: ScheduleOverride = {
								_tag: "RescheduledOccurrence",
								overrideId: ScheduleOverrideId.makeUnsafe(
									`pg-conc-ovr-stale-${round}`
								),
								entryId: lwwEntryId,
								occurrenceDate: "2026-11-25",
								replacementDate: "2026-11-26",
								replacementStartMinute: 840,
								replacementEndMinute: 930,
								updatedAtEpochMs: 5_000
							}

							const freshPayload = {
								entries: [freshEntry],
								overrides: [freshSameOvr, freshDiffOvr]
							}
							const stalePayload = {
								entries: [staleEntry],
								overrides: [staleSameOvr, staleDiffOvr]
							}
							yield* Effect.all(
								round % 2 === 0
									? [
											repo.syncGuestSchedule(pgUserA, freshPayload),
											repo.syncGuestSchedule(pgUserA, stalePayload)
										]
									: [
											repo.syncGuestSchedule(pgUserA, stalePayload),
											repo.syncGuestSchedule(pgUserA, freshPayload)
										],
								{ concurrency: "unbounded" }
							)
							const settled = yield* repo.getStudentSchedule(pgUserA)
							const settledEntry = settled.entries.find(
								(e) => e.entryId === lwwEntryId
							)
							const settledSame = settled.overrides.find(
								(o) =>
									o.entryId === lwwEntryId &&
									o.occurrenceDate === "2026-11-23"
							)
							const settledDiff = settled.overrides.find(
								(o) =>
									o.entryId === lwwEntryId &&
									o.occurrenceDate === "2026-11-25"
							)
							if (
								settledEntry?.title !== freshEntry.title ||
								settledSame?._tag !== "CancelledOccurrence" ||
								settledDiff?._tag !== "CancelledOccurrence"
							) {
								staleWonCount += 1
							}
						}
						expect(staleWonCount).toBe(0)
					})
				),
			20_000
		)

		it.live(
			"handles concurrent deleteScheduleEntry and upsertScheduleOverride FK race cleanly in Postgres",
			() =>
				withPgUsers([UserId.makeUnsafe("pg-fk-user-a")], (repo) =>
					Effect.gen(function*() {
						const pgUserA = UserId.makeUnsafe("pg-fk-user-a")
						let fkDieCount = 0
						for (let round = 0; round < 10; round += 1) {
							const raceEntryId = ScheduleEntryId.makeUnsafe(
								`pg-fk-race-${round}`
							)
							yield* repo.upsertScheduleEntry(
								pgUserA,
								makeRecurring(raceEntryId, 450, 540, 1_000)
							)
							const raceOvr: ScheduleOverride = {
								_tag: "CancelledOccurrence",
								overrideId: ScheduleOverrideId.makeUnsafe(`pg-fk-ovr-${round}`),
								entryId: raceEntryId,
								occurrenceDate: "2026-11-23",
								updatedAtEpochMs: 2_000
							}
							const [deleteExit, upsertExit] = yield* Effect.all(
								[
									Effect.exit(repo.deleteScheduleEntry(pgUserA, raceEntryId)),
									Effect.exit(repo.upsertScheduleOverride(pgUserA, raceOvr))
								],
								{ concurrency: "unbounded" }
							)
							expect(Exit.isSuccess(deleteExit)).toBe(true)
							if (Exit.isFailure(upsertExit)) {
								if (Cause.hasDies(upsertExit.cause)) {
									fkDieCount += 1
								} else {
									const failure = yield* Effect.flip(
										Effect.failCause(upsertExit.cause)
									)
									expect(failure._tag).toBe("ScheduleEntryNotFoundError")
								}
							}
						}
						expect(fkDieCount).toBe(0)
						const afterFkRaces = yield* repo.getStudentSchedule(pgUserA)
						const remainingEntryIds = new Set(
							afterFkRaces.entries.map((e) => e.entryId)
						)
						expect(
							afterFkRaces.overrides.filter(
								(o) => !remainingEntryIds.has(o.entryId)
							)
						).toEqual([])
					})
				),
			20_000
		)

		it.live(
			"handles concurrent same-overrideId upserts, stale overrideId reuse, and foreign overrideId isolation in Postgres",
			() =>
				withPgUsers(
					[
						UserId.makeUnsafe("pg-ovr-user-a"),
						UserId.makeUnsafe("pg-ovr-user-b")
					],
					(repo) =>
						Effect.gen(function*() {
							const pgUserA = UserId.makeUnsafe("pg-ovr-user-a")
							const pgUserB = UserId.makeUnsafe("pg-ovr-user-b")

							const sameOvrParent = makeRecurring(
								"pg-same-ovr-parent",
								450,
								540
							)
							yield* repo.upsertScheduleEntry(pgUserA, sameOvrParent)
							yield* repo.upsertScheduleEntry(
								pgUserB,
								makeOneOff("pg-ovr-eb", "2026-11-28", 540, 630)
							)

							const sharedSameUserOvrId = ScheduleOverrideId.makeUnsafe(
								"pg-shared-same-user-ovr"
							)
							const [sameOvrExit1, sameOvrExit2] = yield* Effect.all(
								[
									Effect.exit(
										repo.upsertScheduleOverride(pgUserA, {
											_tag: "CancelledOccurrence",
											overrideId: sharedSameUserOvrId,
											entryId: sameOvrParent.entryId,
											occurrenceDate: "2026-11-23",
											updatedAtEpochMs: 30_000
										})
									),
									Effect.exit(
										repo.upsertScheduleOverride(pgUserA, {
											_tag: "CancelledOccurrence",
											overrideId: sharedSameUserOvrId,
											entryId: sameOvrParent.entryId,
											occurrenceDate: "2026-11-25",
											updatedAtEpochMs: 30_001
										})
									)
								],
								{ concurrency: "unbounded" }
							)
							expect(Exit.isSuccess(sameOvrExit1)).toBe(true)
							expect(Exit.isSuccess(sameOvrExit2)).toBe(true)
							const afterSameOvrId = yield* repo.getStudentSchedule(pgUserA)
							expect(
								afterSameOvrId.overrides.filter(
									(o) => o.overrideId === sharedSameUserOvrId
								)
							).toHaveLength(1)

							const reuseParent = makeRecurring(
								"pg-reuse-parent",
								450,
								540,
								100
							)
							yield* repo.upsertScheduleEntry(pgUserA, reuseParent)
							const reusablePgOvrId =
								ScheduleOverrideId.makeUnsafe("pg-reused-ovr")
							const fresherPgOvr: ScheduleOverride = {
								_tag: "CancelledOccurrence",
								overrideId: reusablePgOvrId,
								entryId: reuseParent.entryId,
								occurrenceDate: "2026-11-25",
								updatedAtEpochMs: 9_000
							}
							yield* repo.upsertScheduleOverride(pgUserA, fresherPgOvr)

							const foreignPgOvrId =
								ScheduleOverrideId.makeUnsafe("pg-foreign-ovr")
							const foreignPgOvr: ScheduleOverride = {
								_tag: "CancelledOccurrence",
								overrideId: foreignPgOvrId,
								entryId: ScheduleEntryId.makeUnsafe("pg-ovr-eb"),
								occurrenceDate: "2026-11-28",
								updatedAtEpochMs: 500
							}
							yield* repo.upsertScheduleOverride(pgUserB, foreignPgOvr)

							const validPgOvr: ScheduleOverride = {
								_tag: "CancelledOccurrence",
								overrideId: ScheduleOverrideId.makeUnsafe("pg-valid-extra"),
								entryId: reuseParent.entryId,
								occurrenceDate: "2026-11-27",
								updatedAtEpochMs: 500
							}
							const syncedReuse = yield* repo.syncGuestSchedule(pgUserA, {
								entries: [reuseParent],
								overrides: [
									{
										_tag: "CancelledOccurrence",
										overrideId: reusablePgOvrId,
										entryId: reuseParent.entryId,
										occurrenceDate: "2026-11-23",
										updatedAtEpochMs: 100
									},
									{
										_tag: "CancelledOccurrence",
										overrideId: foreignPgOvrId,
										entryId: reuseParent.entryId,
										occurrenceDate: "2026-11-24",
										updatedAtEpochMs: 999_999
									},
									validPgOvr
								]
							})
							expect(
								syncedReuse.overrides.find(
									(o) => o.overrideId === reusablePgOvrId
								)
							).toEqual(fresherPgOvr)
							expect(
								syncedReuse.overrides.find(
									(o) => o.overrideId === foreignPgOvrId
								)
							).toBeUndefined()
							expect(
								syncedReuse.overrides.find(
									(o) => o.overrideId === validPgOvr.overrideId
								)
							).toEqual(validPgOvr)
							expect((yield* repo.getStudentSchedule(pgUserB)).overrides).toEqual(
								[foreignPgOvr]
							)

							const directCrossUserExit = yield* Effect.exit(
								repo.upsertScheduleOverride(pgUserA, {
									_tag: "CancelledOccurrence",
									overrideId: foreignPgOvrId,
									entryId: reuseParent.entryId,
									occurrenceDate: "2026-11-24",
									updatedAtEpochMs: 999_999
								})
							)
							expect(Exit.isFailure(directCrossUserExit)).toBe(true)
							if (Exit.isFailure(directCrossUserExit)) {
								expect(Cause.hasDies(directCrossUserExit.cause)).toBe(true)
							}
						})
				),
			20_000
		)

		it.live(
			"skips concurrent cross-user syncGuestSchedule same-overrideId PK collision cleanly via savepoint in Postgres",
			() =>
				withPgUsers(
					[
						UserId.makeUnsafe("pg-cross-user-a"),
						UserId.makeUnsafe("pg-cross-user-b")
					],
					(repo) =>
						Effect.gen(function*() {
							const pgUserA = UserId.makeUnsafe("pg-cross-user-a")
							const pgUserB = UserId.makeUnsafe("pg-cross-user-b")
							let crashCount = 0
							let ownerCountValid = 0

							for (let round = 0; round < 5; round += 1) {
								const entryA = makeRecurring(
									`pg-cross-ea-${round}`,
									450,
									540,
									100
								)
								const entryB = makeRecurring(
									`pg-cross-eb-${round}`,
									600,
									690,
									100
								)
								const sharedOvrId = ScheduleOverrideId.makeUnsafe(
									`pg-cross-ovr-${round}`
								)
								const extraOvrA: ScheduleOverride = {
									_tag: "CancelledOccurrence",
									overrideId: ScheduleOverrideId.makeUnsafe(
										`pg-cross-extra-a-${round}`
									),
									entryId: entryA.entryId,
									occurrenceDate: "2026-11-25",
									updatedAtEpochMs: 200
								}
								const extraOvrB: ScheduleOverride = {
									_tag: "CancelledOccurrence",
									overrideId: ScheduleOverrideId.makeUnsafe(
										`pg-cross-extra-b-${round}`
									),
									entryId: entryB.entryId,
									occurrenceDate: "2026-11-25",
									updatedAtEpochMs: 200
								}

								const [exitA, exitB] = yield* Effect.all(
									[
										Effect.exit(
											repo.syncGuestSchedule(pgUserA, {
												entries: [entryA],
												overrides: [
													{
														_tag: "CancelledOccurrence",
														overrideId: sharedOvrId,
														entryId: entryA.entryId,
														occurrenceDate: "2026-11-23",
														updatedAtEpochMs: 200
													},
													extraOvrA
												]
											})
										),
										Effect.exit(
											repo.syncGuestSchedule(pgUserB, {
												entries: [entryB],
												overrides: [
													{
														_tag: "CancelledOccurrence",
														overrideId: sharedOvrId,
														entryId: entryB.entryId,
														occurrenceDate: "2026-11-23",
														updatedAtEpochMs: 200
													},
													extraOvrB
												]
											})
										)
									],
									{ concurrency: "unbounded" }
								)

								if (Exit.isFailure(exitA) || Exit.isFailure(exitB)) {
									crashCount += 1
									continue
								}
								const hasSharedA = exitA.value.overrides.some(
									(o) => o.overrideId === sharedOvrId
								)
								const hasSharedB = exitB.value.overrides.some(
									(o) => o.overrideId === sharedOvrId
								)
								if (
									hasSharedA !== hasSharedB &&
									exitA.value.overrides.some(
										(o) => o.overrideId === extraOvrA.overrideId
									) &&
									exitB.value.overrides.some(
										(o) => o.overrideId === extraOvrB.overrideId
									)
								) {
									ownerCountValid += 1
								}
							}

							expect(crashCount).toBe(0)
							expect(ownerCountValid).toBe(5)
						})
				),
			20_000
		)
	}

	it.effect(
		"syncGuestSchedule merges overrides order-independently without resurrecting stale overrides or dropping valid slot moves",
		() =>
			Effect.gen(function* () {
				const userId = UserId.makeUnsafe("user-lww-confluence")
				const entryId = ScheduleEntryId.makeUnsafe("rec-lww-1")
				const recEntry: ScheduleEntry = {
					_tag: "RecurringWeeklyEntry",
					entryId,
					title: "Toán 12",
					category: "school_class",
					daysOfWeek: [1, 2, 3, 4, 5],
					startMinute: ScheduleMinute.makeUnsafe(480),
					endMinute: ScheduleMinute.makeUnsafe(540),
					updatedAtEpochMs: 50
				}

				const runSwap = (firstId: string, secondId: string) =>
					Effect.gen(function* () {
						const repo = makeInMemoryScheduleRepository()
						yield* repo.upsertScheduleEntry(userId, recEntry)
						yield* repo.upsertScheduleOverride(userId, {
							_tag: "CancelledOccurrence",
							overrideId: ScheduleOverrideId.makeUnsafe(firstId),
							entryId,
							occurrenceDate: IsoDateString.makeUnsafe("2026-05-01"),
							updatedAtEpochMs: 100
						})
						yield* repo.upsertScheduleOverride(userId, {
							_tag: "CancelledOccurrence",
							overrideId: ScheduleOverrideId.makeUnsafe(secondId),
							entryId,
							occurrenceDate: IsoDateString.makeUnsafe("2026-05-02"),
							updatedAtEpochMs: 200
						})
						return yield* repo.syncGuestSchedule(userId, {
							entries: [recEntry],
							overrides: [
								{
									_tag: "CancelledOccurrence",
									overrideId: ScheduleOverrideId.makeUnsafe(firstId),
									entryId,
									occurrenceDate: IsoDateString.makeUnsafe("2026-05-02"),
									updatedAtEpochMs: 250
								},
								{
									_tag: "CancelledOccurrence",
									overrideId: ScheduleOverrideId.makeUnsafe(secondId),
									entryId,
									occurrenceDate: IsoDateString.makeUnsafe("2026-05-01"),
									updatedAtEpochMs: 150
								}
							]
						})
					})

				const orderAB = yield* runSwap("ov-a", "ov-b")
				const orderZB = yield* runSwap("ov-z", "ov-b")
				expect(orderAB.overrides).toHaveLength(1)
				expect(orderZB.overrides).toHaveLength(1)
				expect(orderAB.overrides[0]?.occurrenceDate).toBe("2026-05-02")
				expect(orderZB.overrides[0]?.occurrenceDate).toBe("2026-05-02")

				const moveRepo = makeInMemoryScheduleRepository()
				yield* moveRepo.upsertScheduleEntry(userId, recEntry)
				yield* moveRepo.upsertScheduleOverride(userId, {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ov-b"),
					entryId,
					occurrenceDate: IsoDateString.makeUnsafe("2026-05-01"),
					updatedAtEpochMs: 100
				})
				yield* moveRepo.upsertScheduleOverride(userId, {
					_tag: "CancelledOccurrence",
					overrideId: ScheduleOverrideId.makeUnsafe("ov-z"),
					entryId,
					occurrenceDate: IsoDateString.makeUnsafe("2026-05-02"),
					updatedAtEpochMs: 200
				})
				const afterMove = yield* moveRepo.syncGuestSchedule(userId, {
					entries: [recEntry],
					overrides: [
						{
							_tag: "CancelledOccurrence",
							overrideId: ScheduleOverrideId.makeUnsafe("ov-b"),
							entryId,
							occurrenceDate: IsoDateString.makeUnsafe("2026-05-02"),
							updatedAtEpochMs: 150
						},
						{
							_tag: "CancelledOccurrence",
							overrideId: ScheduleOverrideId.makeUnsafe("ov-z"),
							entryId,
							occurrenceDate: IsoDateString.makeUnsafe("2026-05-03"),
							updatedAtEpochMs: 250
						}
					]
				})
				expect(afterMove.overrides).toHaveLength(2)
				expect(afterMove.overrides.map((o) => o.occurrenceDate).sort()).toEqual([
					"2026-05-02",
					"2026-05-03"
				])
			})
	)
})
