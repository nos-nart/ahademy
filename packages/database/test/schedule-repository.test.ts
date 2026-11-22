import {
	ConceptId,
	ExamId,
	type OneOffEntry,
	type RecurringWeeklyEntry,
	ScheduleEntryId,
	type ScheduleOverride,
	ScheduleOverrideId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { eq } from "drizzle-orm"
import { Effect, Exit } from "effect"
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

	if (process.env.AHADEMY_PG_TEST === "1") {
		it.effect(
			"executes DrizzleScheduleRepository against Postgres with cascade, LWW, and composite unique constraints",
			() =>
				Effect.gen(function*() {
					const dbUrl =
						process.env.DATABASE_URL ??
						"postgresql://postgres:postgres@localhost:5432/ahademy"
					const dbLayer = makeDatabaseClientLayer(dbUrl)
					const pgUserA = UserId.makeUnsafe("pg-test-schedule-user-a")
					const pgUserB = UserId.makeUnsafe("pg-test-schedule-user-b")

					yield* Effect.gen(function*() {
						const db = yield* DatabaseClient
						const repo = makeDrizzleScheduleRepository(db)

						yield* db
							.insert(users)
							.values([
								{
									id: pgUserA,
									name: "PG Test A",
									email: "pg-test-schedule-a@ahademy.test"
								},
								{
									id: pgUserB,
									name: "PG Test B",
									email: "pg-test-schedule-b@ahademy.test"
								}
							])
							.onConflictDoNothing()
							.pipe(Effect.orDie)

						yield* Effect.gen(function*() {
							yield* repo.replaceStudentSchedule(pgUserA, {
								entries: [],
								overrides: []
							})
							yield* repo.replaceStudentSchedule(pgUserB, {
								entries: [],
								overrides: []
							})

							const entry1 = makeRecurring("pg-e1", 450, 540, 1_700_000_000_000)
							yield* repo.upsertScheduleEntry(pgUserA, entry1)
							yield* repo.upsertScheduleEntry(
								pgUserB,
								makeOneOff("pg-eb", "2026-11-28", 540, 630)
							)

							const ovrMissing = yield* Effect.flip(
								repo.upsertScheduleOverride(pgUserA, {
									_tag: "CancelledOccurrence",
									overrideId: ScheduleOverrideId.makeUnsafe("pg-ovr-missing"),
									entryId: ScheduleEntryId.makeUnsafe("pg-eb"),
									occurrenceDate: "2026-11-28",
									updatedAtEpochMs: 1_700_000_000_500
								})
							)
							expect(ovrMissing._tag).toBe("ScheduleEntryNotFoundError")

							yield* repo.upsertScheduleOverride(pgUserA, {
								_tag: "RescheduledOccurrence",
								overrideId: ScheduleOverrideId.makeUnsafe("pg-ovr-1"),
								entryId: entry1.entryId,
								occurrenceDate: "2026-11-23",
								replacementDate: "2026-11-24",
								replacementStartMinute: 600,
								replacementEndMinute: 690,
								updatedAtEpochMs: 1_700_000_001_000
							})
							yield* repo.upsertScheduleOverride(pgUserA, {
								_tag: "CancelledOccurrence",
								overrideId: ScheduleOverrideId.makeUnsafe("pg-ovr-2"),
								entryId: entry1.entryId,
								occurrenceDate: "2026-11-23",
								updatedAtEpochMs: 1_700_000_002_000
							})

							const snap1 = yield* repo.getStudentSchedule(pgUserA)
							expect(snap1.entries).toHaveLength(1)
							expect(snap1.overrides).toHaveLength(1)
							expect(snap1.overrides[0]?.overrideId).toBe("pg-ovr-2")

							const guestSync = yield* repo.syncGuestSchedule(pgUserA, {
								entries: [
									{ ...entry1, title: "Stale title", updatedAtEpochMs: 100 },
									makeOneOff(
										"pg-e2",
										"2026-11-29",
										720,
										810,
										1_700_000_003_000
									)
								],
								overrides: [
									{
										_tag: "CancelledOccurrence",
										overrideId: ScheduleOverrideId.makeUnsafe("pg-ovr-orphan"),
										entryId: ScheduleEntryId.makeUnsafe("non-existent"),
										occurrenceDate: "2026-11-25",
										updatedAtEpochMs: 1_700_000_003_000
									}
								]
							})
							expect(guestSync.entries).toHaveLength(2)
							expect(guestSync.entries[0]?.title).toBe("Lớp pg-e1")
							expect(guestSync.overrides).toHaveLength(1)

							expect(
								yield* repo.deleteScheduleEntry(pgUserA, entry1.entryId)
							).toBe(true)
							const afterCascade = yield* repo.getStudentSchedule(pgUserA)
							expect(afterCascade.entries.map((e) => e.entryId)).toEqual([
								"pg-e2"
							])
							expect(afterCascade.overrides).toHaveLength(0)

							const snapB = yield* repo.getStudentSchedule(pgUserB)
							expect(snapB.entries).toHaveLength(1)
						}).pipe(
							Effect.ensuring(
								Effect.all([
									db
										.delete(users)
										.where(eq(users.id, pgUserA))
										.pipe(Effect.orDie),
									db
										.delete(users)
										.where(eq(users.id, pgUserB))
										.pipe(Effect.orDie)
								])
							)
						)
					}).pipe(Effect.provide(dbLayer))
				})
		)
	}
})
