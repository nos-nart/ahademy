import { describe, expect, it } from "@effect/vitest"
import {
	makeInMemoryScheduleRepository,
	makeInMemoryScheduleRepositoryLayer
} from "@ahademy/database"
import {
	ConceptId,
	ExamId,
	type OneOffEntry,
	type RecurringWeeklyEntry,
	type RescheduledOccurrence,
	type CancelledOccurrence,
	SCHEDULE_MAX_UPDATED_AT_EPOCH_MS,
	SCHEDULE_MIN_UPDATED_AT_EPOCH_MS,
	type ScheduleEntry,
	ScheduleEntryId,
	type ScheduleOverride,
	ScheduleOverrideId,
	StudentScheduleSnapshot,
	UserId
} from "@ahademy/domain"
import { Cause, Effect, Exit, Layer, Option, Schema } from "effect"
import {
	BackedScheduleStoreLive,
	makeBackedScheduleStoreLayer,
	makeInMemoryScheduleStoreLayer,
	makeRpcSessionAuthLayer,
	ScheduleRpcHandlersLive,
	ScheduleStore
} from "../src/index"
import { makeAhademyWorkerHandler } from "../src/worker"

const userA = UserId.makeUnsafe("user-schedule-a")
const userB = UserId.makeUnsafe("user-schedule-b")

const makeAuthenticatedScheduleWorker = (activeUserId: UserId = userA) =>
	makeAhademyWorkerHandler({
		resolveSessionActor: () =>
			Effect.succeed(
				Option.some({
					id: activeUserId,
					email: `${activeUserId}@ahademy.vn`,
					role: "user",
					banned: false
				})
			)
	})

const makeRecurringEntry = (
	overrides: Partial<RecurringWeeklyEntry> & {
		readonly entryId: ScheduleEntryId
	}
): RecurringWeeklyEntry => ({
	_tag: "RecurringWeeklyEntry",
	title: "Toán nâng cao",
	category: "school_class",
	daysOfWeek: [1, 3],
	startMinute: 450,
	endMinute: 540,
	updatedAtEpochMs: 100,
	...overrides
})

const makeOneOffEntry = (
	overrides: Partial<OneOffEntry> & { readonly entryId: ScheduleEntryId }
): OneOffEntry => ({
	_tag: "OneOffEntry",
	title: "Thi thử THPT",
	category: "exam_deadline",
	date: "2026-11-24",
	startMinute: 480,
	endMinute: 570,
	updatedAtEpochMs: 100,
	...overrides
})

const makeCancelledOverride = (
	overrides: Partial<CancelledOccurrence> & {
		readonly overrideId: ScheduleOverrideId
		readonly entryId: ScheduleEntryId
	}
): CancelledOccurrence => ({
	_tag: "CancelledOccurrence",
	occurrenceDate: "2026-11-23",
	updatedAtEpochMs: 200,
	...overrides
})

const makeRescheduledOverride = (
	overrides: Partial<RescheduledOccurrence> & {
		readonly overrideId: ScheduleOverrideId
		readonly entryId: ScheduleEntryId
	}
): RescheduledOccurrence => ({
	_tag: "RescheduledOccurrence",
	occurrenceDate: "2026-11-25",
	replacementDate: "2026-11-26",
	replacementStartMinute: 600,
	replacementEndMinute: 690,
	updatedAtEpochMs: 200,
	...overrides
})

interface RpcNdjsonExitEnvelope<T = Record<string, unknown>> {
	readonly _tag?: string
	readonly requestId?: string | number
	readonly exit?:
		| {
				readonly _tag: "Success"
				readonly value: T
		  }
		| {
				readonly _tag: "Failure"
				readonly cause: ReadonlyArray<{
					readonly _tag: string
					readonly error?: {
						readonly _tag?: string
						readonly [k: string]: unknown
					}
				}>
		  }
}

const postScheduleRpc = (
	worker: ReturnType<typeof makeAhademyWorkerHandler>,
	id: string,
	tag: string,
	payload: Record<string, unknown>
) =>
	Effect.gen(function*() {
		const body = `${JSON.stringify({
			_tag: "Request",
			id,
			tag,
			payload,
			headers: []
		})}\n`
		const response = yield* Effect.promise(() =>
			worker.fetch(
				new Request("http://localhost:3000/rpc", {
					method: "POST",
					headers: { "content-type": "application/ndjson" },
					body
				})
			)
		)
		expect(response.status).toBe(200)
		const text = yield* Effect.promise(() => response.text())
		const lines = text
			.split("\n")
			.map((line) => line.trim())
			.filter((line) => line.length > 0)
		const envelopes = lines.map(
			(line) => JSON.parse(line) as RpcNdjsonExitEnvelope
		)
		const exitMsg = envelopes.find((msg) => msg._tag === "Exit")
		expect(exitMsg).toBeDefined()
		if (exitMsg === undefined) {
			return yield* Effect.die(new Error("Missing Exit envelope from /rpc"))
		}
		return exitMsg
	})

describe("ScheduleStore and ScheduleRpcs", () => {
	it.effect(
		"1. returns empty initial schedule, supports entry CRUD, sorts deterministically, and clears optional fields on update",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const initial = yield* store.getStudentSchedule(userA)
				expect(initial).toEqual({ entries: [], overrides: [] })

				const entryLate = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("entry-c"),
					title: "Lí nâng cao",
					startMinute: 840,
					endMinute: 930
				})
				const entryOneOff = makeOneOffEntry({
					entryId: ScheduleEntryId.makeUnsafe("entry-b"),
					startMinute: 450,
					endMinute: 540
				})
				const entryFull = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("entry-a"),
					title: "Hóa học 11",
					category: "extra_class",
					subject: "chemistry",
					teacherOrHost: "Thầy Minh",
					locationOrLink: "Phòng 302",
					notes: "Mang bảng tuần hoàn",
					daysOfWeek: [2, 4, 6],
					effectiveFrom: "2026-11-01",
					effectiveUntil: "2027-05-30",
					startMinute: 450,
					endMinute: 540,
					linkedConceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium"),
					linkedExamId: ExamId.makeUnsafe("exam-chem-1")
				})

				yield* store.upsertScheduleEntry({ userId: userA, entry: entryLate })
				yield* store.upsertScheduleEntry({ userId: userA, entry: entryOneOff })
				yield* store.upsertScheduleEntry({ userId: userA, entry: entryFull })

				const afterInserts = yield* store.getStudentSchedule(userA)
				expect(afterInserts.entries.map((e) => e.entryId)).toEqual([
					"entry-a",
					"entry-b",
					"entry-c"
				])
				expect(afterInserts.entries[0]).toMatchObject({
					subject: "chemistry",
					teacherOrHost: "Thầy Minh",
					locationOrLink: "Phòng 302",
					notes: "Mang bảng tuần hoàn",
					effectiveFrom: "2026-11-01",
					effectiveUntil: "2027-05-30",
					linkedConceptId: "chem-11-chemical-equilibrium",
					linkedExamId: "exam-chem-1"
				})

				const clearedEntryA = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("entry-a"),
					title: "Hóa học tổng hợp",
					category: "study_block",
					daysOfWeek: [5],
					startMinute: 450,
					endMinute: 540,
					updatedAtEpochMs: 250
				})
				yield* store.upsertScheduleEntry({
					userId: userA,
					entry: clearedEntryA
				})

				const afterUpdate = yield* store.getStudentSchedule(userA)
				const updatedA = afterUpdate.entries.find(
					(e) => e.entryId === "entry-a"
				)
				expect(updatedA).toBeDefined()
				expect(updatedA?.title).toBe("Hóa học tổng hợp")
				expect(updatedA?.category).toBe("study_block")
				expect(updatedA?.subject).toBeUndefined()
				expect(updatedA?.teacherOrHost).toBeUndefined()
				expect(updatedA?.locationOrLink).toBeUndefined()
				expect(updatedA?.notes).toBeUndefined()
				expect(updatedA?.linkedConceptId).toBeUndefined()
				expect(updatedA?.linkedExamId).toBeUndefined()
				if (updatedA?._tag === "RecurringWeeklyEntry") {
					expect(updatedA.daysOfWeek).toEqual([5])
					expect(updatedA.effectiveFrom).toBeUndefined()
					expect(updatedA.effectiveUntil).toBeUndefined()
				}
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"2. supports override CRUD, composite (userId, entryId, occurrenceDate) replacement, and idempotent missing delete",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const entryId = ScheduleEntryId.makeUnsafe("entry-rec-1")
				yield* store.upsertScheduleEntry({
					userId: userA,
					entry: makeRecurringEntry({ entryId })
				})

				const ovrReschedule = makeRescheduledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-resched"),
					entryId,
					occurrenceDate: "2026-11-25",
					replacementDate: "2026-11-26",
					replacementStartMinute: 600,
					replacementEndMinute: 690,
					patchedTitle: "Toán bù thứ 5",
					patchedLocationOrLink: "Phòng 405",
					patchedNotes: "Ôn đề",
					updatedAtEpochMs: 200
				})
				const ovrCancel = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-cancel"),
					entryId,
					occurrenceDate: "2026-11-23",
					updatedAtEpochMs: 210
				})

				yield* store.upsertScheduleOverride({
					userId: userA,
					override: ovrReschedule
				})
				yield* store.upsertScheduleOverride({
					userId: userA,
					override: ovrCancel
				})

				const beforeCompositeReplace = yield* store.getStudentSchedule(userA)
				expect(
					beforeCompositeReplace.overrides.map((o) => o.occurrenceDate)
				).toEqual(["2026-11-23", "2026-11-25"])

				// Replace (entryId, 2026-11-25) with a new overrideId + CancelledOccurrence
				const replacementCancel = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-cancel-replace"),
					entryId,
					occurrenceDate: "2026-11-25",
					updatedAtEpochMs: 300
				})
				yield* store.upsertScheduleOverride({
					userId: userA,
					override: replacementCancel
				})

				const afterCompositeReplace = yield* store.getStudentSchedule(userA)
				expect(afterCompositeReplace.overrides).toHaveLength(2)
				const replaced = afterCompositeReplace.overrides.find(
					(o) => o.occurrenceDate === "2026-11-25"
				)
				expect(replaced).toMatchObject({
					_tag: "CancelledOccurrence",
					overrideId: "ovr-cancel-replace"
				})

				const delFirst = yield* store.deleteScheduleOverride({
					userId: userA,
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-cancel-replace")
				})
				expect(delFirst).toEqual({ deleted: true })

				const delSecond = yield* store.deleteScheduleOverride({
					userId: userA,
					overrideId: ScheduleOverrideId.makeUnsafe("ovr-cancel-replace")
				})
				expect(delSecond).toEqual({ deleted: false })

				const delMissingEntry = yield* store.deleteScheduleEntry({
					userId: userA,
					entryId: ScheduleEntryId.makeUnsafe("does-not-exist")
				})
				expect(delMissingEntry).toEqual({ deleted: false })
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"3. enforces InvalidScheduleTimeRangeError across all 5 branches on UpsertScheduleEntry and accepts 0..15 / 1425..1440 boundaries",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const invalidRanges: ReadonlyArray<readonly [number, number]> = [
					[600, 600], // start === end
					[720, 600], // start > end
					[605, 660], // non-15m start
					[600, 620], // non-15m end
					[-15, 60], // < 0
					[1380, 1455], // > 1440
					[600.5, 660] // non-integer
				]

				for (const [idx, [startMinute, endMinute]] of invalidRanges.entries()) {
					const err = yield* Effect.flip(
						store.upsertScheduleEntry({
							userId: userA,
							entry: makeOneOffEntry({
								entryId: ScheduleEntryId.makeUnsafe(`bad-${idx}`),
								startMinute,
								endMinute
							})
						})
					)
					expect(err._tag).toBe("InvalidScheduleTimeRangeError")
					expect(err.reason.length).toBeGreaterThan(0)
					if (Number.isInteger(startMinute) && Number.isInteger(endMinute)) {
						expect(err.startMinute).toBe(startMinute)
						expect(err.endMinute).toBe(endMinute)
					}
				}

				expect((yield* store.getStudentSchedule(userA)).entries).toHaveLength(0)

				// Valid boundary endpoints 0..15 and 1425..1440 succeed
				const early = yield* store.upsertScheduleEntry({
					userId: userA,
					entry: makeOneOffEntry({
						entryId: ScheduleEntryId.makeUnsafe("edge-early"),
						startMinute: 0,
						endMinute: 15
					})
				})
				const late = yield* store.upsertScheduleEntry({
					userId: userA,
					entry: makeOneOffEntry({
						entryId: ScheduleEntryId.makeUnsafe("edge-late"),
						startMinute: 1425,
						endMinute: 1440
					})
				})
				expect(early.startMinute).toBe(0)
				expect(early.endMinute).toBe(15)
				expect(late.startMinute).toBe(1425)
				expect(late.endMinute).toBe(1440)
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"4. enforces InvalidScheduleTimeRangeError on UpsertScheduleOverride (RescheduledOccurrence) before parent entry lookup",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const parentId = ScheduleEntryId.makeUnsafe("parent-rec")
				yield* store.upsertScheduleEntry({
					userId: userA,
					entry: makeRecurringEntry({ entryId: parentId })
				})

				const invalidOverrideRanges: ReadonlyArray<readonly [number, number]> =
					[
						[600, 600],
						[720, 600],
						[605, 660],
						[1440, 1455]
					]

				for (const [
					idx,
					[replacementStartMinute, replacementEndMinute]
				] of invalidOverrideRanges.entries()) {
					const err = yield* Effect.flip(
						store.upsertScheduleOverride({
							userId: userA,
							override: makeRescheduledOverride({
								overrideId: ScheduleOverrideId.makeUnsafe(`bad-ovr-${idx}`),
								entryId: parentId,
								replacementStartMinute,
								replacementEndMinute
							})
						})
					)
					expect(err._tag).toBe("InvalidScheduleTimeRangeError")
				}

				// Boundary validation runs before parent lookup even if parent is missing
				const missingParentInvalidRange = yield* Effect.flip(
					store.upsertScheduleOverride({
						userId: userA,
						override: makeRescheduledOverride({
							overrideId: ScheduleOverrideId.makeUnsafe("bad-ovr-missing"),
							entryId: ScheduleEntryId.makeUnsafe("missing-parent"),
							replacementStartMinute: 720,
							replacementEndMinute: 600
						})
					})
				)
				expect(missingParentInvalidRange._tag).toBe(
					"InvalidScheduleTimeRangeError"
				)
				expect((yield* store.getStudentSchedule(userA)).overrides).toHaveLength(
					0
				)
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"5. enforces all-or-nothing InvalidScheduleTimeRangeError atomicity on SyncGuestSchedule and ReplaceStudentSchedule",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const existingEntry = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("existing-1"),
					updatedAtEpochMs: 100
				})
				const existingOverride = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("existing-ovr-1"),
					entryId: existingEntry.entryId,
					updatedAtEpochMs: 100
				})
				yield* store.upsertScheduleEntry({
					userId: userA,
					entry: existingEntry
				})
				yield* store.upsertScheduleOverride({
					userId: userA,
					override: existingOverride
				})

				const validNewEntry = makeOneOffEntry({
					entryId: ScheduleEntryId.makeUnsafe("valid-new"),
					updatedAtEpochMs: 200
				})
				const invalidEntry = makeOneOffEntry({
					entryId: ScheduleEntryId.makeUnsafe("invalid-new"),
					startMinute: 720,
					endMinute: 660,
					updatedAtEpochMs: 200
				})
				const invalidReschedule = makeRescheduledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("invalid-ovr"),
					entryId: existingEntry.entryId,
					replacementStartMinute: 605,
					replacementEndMinute: 660,
					updatedAtEpochMs: 200
				})

				const syncBadEntryErr = yield* Effect.flip(
					store.syncGuestSchedule({
						userId: userA,
						entries: [validNewEntry, invalidEntry],
						overrides: []
					})
				)
				expect(syncBadEntryErr._tag).toBe("InvalidScheduleTimeRangeError")

				const syncBadOverrideErr = yield* Effect.flip(
					store.syncGuestSchedule({
						userId: userA,
						entries: [validNewEntry],
						overrides: [invalidReschedule]
					})
				)
				expect(syncBadOverrideErr._tag).toBe("InvalidScheduleTimeRangeError")

				const replaceBadEntryErr = yield* Effect.flip(
					store.replaceStudentSchedule({
						userId: userA,
						entries: [validNewEntry, invalidEntry],
						overrides: []
					})
				)
				expect(replaceBadEntryErr._tag).toBe("InvalidScheduleTimeRangeError")

				const replaceBadOverrideErr = yield* Effect.flip(
					store.replaceStudentSchedule({
						userId: userA,
						entries: [validNewEntry],
						overrides: [invalidReschedule]
					})
				)
				expect(replaceBadOverrideErr._tag).toBe(
					"InvalidScheduleTimeRangeError"
				)

				const snapshot = yield* store.getStudentSchedule(userA)
				expect(snapshot.entries).toEqual([existingEntry])
				expect(snapshot.overrides).toEqual([existingOverride])
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"6. fails with ScheduleEntryNotFoundError when UpsertScheduleOverride targets missing or foreign parent entry",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const foreignEntryId = ScheduleEntryId.makeUnsafe("foreign-entry-b")
				yield* store.upsertScheduleEntry({
					userId: userB,
					entry: makeRecurringEntry({ entryId: foreignEntryId })
				})

				const missingEntryId = ScheduleEntryId.makeUnsafe("missing-entry")
				const errMissing = yield* Effect.flip(
					store.upsertScheduleOverride({
						userId: userA,
						override: makeCancelledOverride({
							overrideId: ScheduleOverrideId.makeUnsafe("ovr-missing"),
							entryId: missingEntryId
						})
					})
				)
				expect(errMissing._tag).toBe("ScheduleEntryNotFoundError")
				if (errMissing._tag === "ScheduleEntryNotFoundError") {
					expect(errMissing.entryId).toBe(missingEntryId)
				}

				const errForeignCancel = yield* Effect.flip(
					store.upsertScheduleOverride({
						userId: userA,
						override: makeCancelledOverride({
							overrideId: ScheduleOverrideId.makeUnsafe("ovr-foreign-cancel"),
							entryId: foreignEntryId
						})
					})
				)
				expect(errForeignCancel._tag).toBe("ScheduleEntryNotFoundError")
				if (errForeignCancel._tag === "ScheduleEntryNotFoundError") {
					expect(errForeignCancel.entryId).toBe(foreignEntryId)
				}

				const errForeignResched = yield* Effect.flip(
					store.upsertScheduleOverride({
						userId: userA,
						override: makeRescheduledOverride({
							overrideId: ScheduleOverrideId.makeUnsafe("ovr-foreign-resched"),
							entryId: foreignEntryId,
							replacementStartMinute: 600,
							replacementEndMinute: 690
						})
					})
				)
				expect(errForeignResched._tag).toBe("ScheduleEntryNotFoundError")
				if (errForeignResched._tag === "ScheduleEntryNotFoundError") {
					expect(errForeignResched.entryId).toBe(foreignEntryId)
				}

				const oneOffOwn = makeOneOffEntry({
					entryId: ScheduleEntryId.makeUnsafe("own-oneoff-parent")
				})
				yield* store.upsertScheduleEntry({ userId: userA, entry: oneOffOwn })
				const errOneOffParent = yield* Effect.flip(
					store.upsertScheduleOverride({
						userId: userA,
						override: makeCancelledOverride({
							overrideId: ScheduleOverrideId.makeUnsafe("ovr-own-oneoff"),
							entryId: oneOffOwn.entryId
						})
					})
				)
				expect(errOneOffParent._tag).toBe("ScheduleEntryNotFoundError")
				yield* store.deleteScheduleEntry({
					userId: userA,
					entryId: oneOffOwn.entryId
				})

				expect((yield* store.getStudentSchedule(userA)).overrides).toEqual([])
				expect((yield* store.getStudentSchedule(userB)).overrides).toEqual([])
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"7. cascades override deletion on DeleteScheduleEntry without affecting sibling entries or other users",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const entryA1 = ScheduleEntryId.makeUnsafe("a1")
				const entryA2 = ScheduleEntryId.makeUnsafe("a2")
				const entryB1 = ScheduleEntryId.makeUnsafe("b1")

				yield* store.upsertScheduleEntry({
					userId: userA,
					entry: makeRecurringEntry({ entryId: entryA1 })
				})
				yield* store.upsertScheduleEntry({
					userId: userA,
					entry: makeRecurringEntry({ entryId: entryA2, startMinute: 600, endMinute: 690 })
				})
				yield* store.upsertScheduleEntry({
					userId: userB,
					entry: makeRecurringEntry({ entryId: entryB1 })
				})

				yield* store.upsertScheduleOverride({
					userId: userA,
					override: makeCancelledOverride({
						overrideId: ScheduleOverrideId.makeUnsafe("a1-cancel"),
						entryId: entryA1
					})
				})
				yield* store.upsertScheduleOverride({
					userId: userA,
					override: makeRescheduledOverride({
						overrideId: ScheduleOverrideId.makeUnsafe("a1-resched"),
						entryId: entryA1
					})
				})
				const keepA2Ovr = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("a2-cancel"),
					entryId: entryA2
				})
				yield* store.upsertScheduleOverride({
					userId: userA,
					override: keepA2Ovr
				})
				const keepB1Ovr = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("b1-cancel"),
					entryId: entryB1
				})
				yield* store.upsertScheduleOverride({
					userId: userB,
					override: keepB1Ovr
				})

				const deleted = yield* store.deleteScheduleEntry({
					userId: userA,
					entryId: entryA1
				})
				expect(deleted).toEqual({ deleted: true })

				const snapA = yield* store.getStudentSchedule(userA)
				expect(snapA.entries.map((e) => e.entryId)).toEqual([entryA2])
				expect(snapA.overrides).toEqual([keepA2Ovr])

				const snapB = yield* store.getStudentSchedule(userB)
				expect(snapB.entries.map((e) => e.entryId)).toEqual([entryB1])
				expect(snapB.overrides).toEqual([keepB1Ovr])
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"8. isolates users across reads, deletes, and rejects cross-user entryId collision as defect",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const entryA = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("iso-a")
				})
				const entryB = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("iso-b"),
					title: "Lịch riêng của B"
				})
				const ovrA = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("iso-ovr-a"),
					entryId: entryA.entryId
				})
				const ovrB = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("iso-ovr-b"),
					entryId: entryB.entryId
				})

				yield* store.upsertScheduleEntry({ userId: userA, entry: entryA })
				yield* store.upsertScheduleOverride({ userId: userA, override: ovrA })
				yield* store.upsertScheduleEntry({ userId: userB, entry: entryB })
				yield* store.upsertScheduleOverride({ userId: userB, override: ovrB })

				const snapA = yield* store.getStudentSchedule(userA)
				expect(snapA.entries).toEqual([entryA])
				expect(snapA.overrides).toEqual([ovrA])

				expect(
					yield* store.deleteScheduleEntry({
						userId: userA,
						entryId: entryB.entryId
					})
				).toEqual({ deleted: false })
				expect(
					yield* store.deleteScheduleOverride({
						userId: userA,
						overrideId: ovrB.overrideId
					})
				).toEqual({ deleted: false })

				const hijackExit = yield* Effect.exit(
					store.upsertScheduleEntry({
						userId: userA,
						entry: { ...entryB, title: "Hijacked" }
					})
				)
				expect(Exit.isFailure(hijackExit)).toBe(true)
				if (Exit.isFailure(hijackExit)) {
					expect(Cause.hasDies(hijackExit.cause)).toBe(true)
				}

				const snapB = yield* store.getStudentSchedule(userB)
				expect(snapB.entries).toEqual([entryB])
				expect(snapB.overrides).toEqual([ovrB])
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"9. converges idempotently across repeated SyncGuestSchedule calls via LWW and drops foreign/orphan records",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const cloudOnly = makeOneOffEntry({
					entryId: ScheduleEntryId.makeUnsafe("cloud-only"),
					updatedAtEpochMs: 500
				})
				const sharedEntryId = ScheduleEntryId.makeUnsafe("shared-entry")
				const cloudShared = makeRecurringEntry({
					entryId: sharedEntryId,
					title: "Cloud Winner",
					updatedAtEpochMs: 900
				})
				const cloudOvrNew = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("cloud-ovr-new"),
					entryId: sharedEntryId,
					occurrenceDate: "2026-11-23",
					updatedAtEpochMs: 900
				})
				const cloudOvrOld = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("cloud-ovr-old"),
					entryId: sharedEntryId,
					occurrenceDate: "2026-11-25",
					updatedAtEpochMs: 400
				})
				const foreignEntry = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("foreign-sync-b"),
					title: "User B Owned",
					updatedAtEpochMs: 200
				})

				yield* store.upsertScheduleEntry({ userId: userA, entry: cloudOnly })
				yield* store.upsertScheduleEntry({ userId: userA, entry: cloudShared })
				yield* store.upsertScheduleOverride({
					userId: userA,
					override: cloudOvrNew
				})
				yield* store.upsertScheduleOverride({
					userId: userA,
					override: cloudOvrOld
				})
				yield* store.upsertScheduleEntry({ userId: userB, entry: foreignEntry })

				const guestNew = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("guest-new"),
					title: "Guest Fresh",
					startMinute: 480,
					endMinute: 570,
					updatedAtEpochMs: 700
				})
				const ovrGuestWins = makeRescheduledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("guest-ovr-wins"),
					entryId: sharedEntryId,
					occurrenceDate: "2026-11-25",
					updatedAtEpochMs: 800
				})
				const ovrForGuestNew = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("guest-ovr-for-new"),
					entryId: guestNew.entryId,
					occurrenceDate: "2026-11-24",
					updatedAtEpochMs: 750
				})
				const ovrForOneOff = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("guest-ovr-oneoff"),
					entryId: cloudOnly.entryId,
					occurrenceDate: "2026-11-24",
					updatedAtEpochMs: 750
				})
				const payload = {
					entries: [
						{ ...cloudShared, title: "Stale Guest", updatedAtEpochMs: 400 },
						guestNew,
						{ ...foreignEntry, title: "Foreign Overwrite", updatedAtEpochMs: 2000 }
					] satisfies ReadonlyArray<ScheduleEntry>,
					overrides: [
						makeRescheduledOverride({
							overrideId: ScheduleOverrideId.makeUnsafe("guest-ovr-stale"),
							entryId: sharedEntryId,
							occurrenceDate: "2026-11-23",
							updatedAtEpochMs: 500
						}),
						ovrGuestWins,
						ovrForGuestNew,
						ovrForOneOff,
						makeCancelledOverride({
							overrideId: ScheduleOverrideId.makeUnsafe("ovr-orphan"),
							entryId: ScheduleEntryId.makeUnsafe("non-existent-parent"),
							occurrenceDate: "2026-11-27",
							updatedAtEpochMs: 999
						})
					] satisfies ReadonlyArray<ScheduleOverride>
				}

				const firstMerge = yield* store.syncGuestSchedule({
					userId: userA,
					...payload
				})
				const secondMerge = yield* store.syncGuestSchedule({
					userId: userA,
					...payload
				})

				expect(secondMerge).toEqual(firstMerge)
				expect(firstMerge.entries.map((e) => e.entryId)).toEqual([
					"shared-entry",
					"cloud-only",
					"guest-new"
				])
				expect(
					firstMerge.entries.find((e) => e.entryId === sharedEntryId)?.title
				).toBe("Cloud Winner")
				expect(firstMerge.overrides).toEqual([
					cloudOvrNew,
					ovrForGuestNew,
					ovrGuestWins
				])

				const snapB = yield* store.getStudentSchedule(userB)
				expect(snapB.entries).toEqual([foreignEntry])
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"10. performs atomic ReplaceStudentSchedule with deletions, orphan filtering, payload dedupe, and clear-to-empty",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const old1 = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("old-1")
				})
				const old2 = makeOneOffEntry({
					entryId: ScheduleEntryId.makeUnsafe("old-2")
				})
				const oldOvr = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("old-ovr"),
					entryId: old1.entryId
				})
				const keepB = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("keep-b")
				})
				const keepOvrB = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("keep-ovr-b"),
					entryId: keepB.entryId
				})

				yield* store.upsertScheduleEntry({ userId: userA, entry: old1 })
				yield* store.upsertScheduleEntry({ userId: userA, entry: old2 })
				yield* store.upsertScheduleOverride({
					userId: userA,
					override: oldOvr
				})
				yield* store.upsertScheduleEntry({ userId: userB, entry: keepB })
				yield* store.upsertScheduleOverride({
					userId: userB,
					override: keepOvrB
				})

				const newId = ScheduleEntryId.makeUnsafe("new-1")
				const newStale = makeRecurringEntry({
					entryId: newId,
					title: "Stale Dup",
					updatedAtEpochMs: 100
				})
				const newFresh = makeRecurringEntry({
					entryId: newId,
					title: "Fresh Dup",
					updatedAtEpochMs: 200
				})
				const keepEntry2 = makeOneOffEntry({
					entryId: ScheduleEntryId.makeUnsafe("new-2"),
					startMinute: 600,
					endMinute: 690
				})
				const validOvr = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("new-ovr-valid"),
					entryId: newId
				})
				const orphanOvr = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("new-ovr-orphan"),
					entryId: old1.entryId
				})

				const replaced = yield* store.replaceStudentSchedule({
					userId: userA,
					entries: [newStale, newFresh, keepEntry2],
					overrides: [validOvr, orphanOvr]
				})
				expect(replaced.entries).toEqual([newFresh, keepEntry2])
				expect(replaced.overrides).toEqual([validOvr])

				const snapB = yield* store.getStudentSchedule(userB)
				expect(snapB.entries).toEqual([keepB])
				expect(snapB.overrides).toEqual([keepOvrB])

				const cleared = yield* store.replaceStudentSchedule({
					userId: userA,
					entries: [],
					overrides: []
				})
				expect(cleared).toEqual({ entries: [], overrides: [] })
				expect(yield* store.getStudentSchedule(userB)).toEqual({
					entries: [keepB],
					overrides: [keepOvrB]
				})
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"11. isolates state per Layer.fresh(makeInMemoryScheduleStoreLayer()) acquisition and honors seed data",
		() =>
			Effect.gen(function*() {
				const sharedLayer = makeInMemoryScheduleStoreLayer()
				const entry = makeOneOffEntry({
					entryId: ScheduleEntryId.makeUnsafe("fresh-only")
				})

				yield* Effect.gen(function*() {
					const store = yield* ScheduleStore
					yield* store.upsertScheduleEntry({ userId: userA, entry })
					expect((yield* store.getStudentSchedule(userA)).entries).toHaveLength(
						1
					)
				}).pipe(Effect.provide(Layer.fresh(sharedLayer)))

				yield* Effect.gen(function*() {
					const store = yield* ScheduleStore
					expect((yield* store.getStudentSchedule(userA)).entries).toHaveLength(
						0
					)
				}).pipe(Effect.provide(Layer.fresh(sharedLayer)))

				const seededEntry = makeRecurringEntry({
					entryId: ScheduleEntryId.makeUnsafe("seeded-1")
				})
				const seededOverride = makeCancelledOverride({
					overrideId: ScheduleOverrideId.makeUnsafe("seeded-ovr-1"),
					entryId: seededEntry.entryId
				})
				yield* Effect.gen(function*() {
					const store = yield* ScheduleStore
					const snap = yield* store.getStudentSchedule(userA)
					expect(snap.entries).toEqual([seededEntry])
					expect(snap.overrides).toEqual([seededOverride])
				}).pipe(
					Effect.provide(
						makeInMemoryScheduleStoreLayer({
							entries: [{ userId: userA, entry: seededEntry }],
							overrides: [{ userId: userA, override: seededOverride }]
						})
					)
				)
			})
	)

	it.effect(
		"12. maintains full parity across BackedScheduleStoreLive, makeBackedScheduleStoreLayer, and ScheduleRpcHandlersLive build",
		() =>
			Effect.gen(function*() {
				const repoLayer = makeInMemoryScheduleRepositoryLayer()
				const backedLiveLayer = BackedScheduleStoreLive.pipe(
					Layer.provide(repoLayer)
				)

				const runParityCheck = Effect.gen(function*() {
					const store = yield* ScheduleStore
					const recId = ScheduleEntryId.makeUnsafe("parity-rec")
					const recEntry = makeRecurringEntry({ entryId: recId })
					yield* store.upsertScheduleEntry({ userId: userA, entry: recEntry })

					const invalidRangeErr = yield* Effect.flip(
						store.upsertScheduleEntry({
							userId: userA,
							entry: makeOneOffEntry({
								entryId: ScheduleEntryId.makeUnsafe("parity-bad"),
								startMinute: 720,
								endMinute: 660
							})
						})
					)
					expect(invalidRangeErr._tag).toBe("InvalidScheduleTimeRangeError")

					const notFoundErr = yield* Effect.flip(
						store.upsertScheduleOverride({
							userId: userA,
							override: makeCancelledOverride({
								overrideId: ScheduleOverrideId.makeUnsafe("parity-ovr-missing"),
								entryId: ScheduleEntryId.makeUnsafe("missing")
							})
						})
					)
					expect(notFoundErr._tag).toBe("ScheduleEntryNotFoundError")

					const ovr = makeRescheduledOverride({
						overrideId: ScheduleOverrideId.makeUnsafe("parity-ovr"),
						entryId: recId
					})
					yield* store.upsertScheduleOverride({ userId: userA, override: ovr })

					const synced = yield* store.syncGuestSchedule({
						userId: userA,
						entries: [recEntry],
						overrides: [ovr]
					})
					expect(synced.entries).toEqual([recEntry])
					expect(synced.overrides).toEqual([ovr])

					const replaced = yield* store.replaceStudentSchedule({
						userId: userA,
						entries: [],
						overrides: []
					})
					expect(replaced).toEqual({ entries: [], overrides: [] })
				})

				yield* runParityCheck.pipe(Effect.provide(backedLiveLayer))
				yield* runParityCheck.pipe(
					Effect.provide(
						makeBackedScheduleStoreLayer(makeInMemoryScheduleRepository())
					)
				)

				const handlersLayer = ScheduleRpcHandlersLive.pipe(
					Layer.provide(
						Layer.merge(
							makeInMemoryScheduleStoreLayer(),
							makeRpcSessionAuthLayer(() => Effect.succeed(Option.none()))
						)
					)
				)
				yield* Effect.scoped(Layer.build(handlersLayer))
			})
	)

	it.effect(
		"13. executes all 7 ScheduleRpcs happy paths end-to-end over POST /rpc NDJSON via makeAhademyWorkerHandler()",
		() =>
			Effect.gen(function*() {
				const worker = makeAuthenticatedScheduleWorker(userA)
				yield* Effect.gen(function*() {
					const emptyRes = yield* postScheduleRpc(
						worker,
						"s-1",
						"GetStudentSchedule",
						{ userId: userA }
					)
					expect(emptyRes.exit?._tag).toBe("Success")
					if (emptyRes.exit?._tag === "Success") {
						expect(emptyRes.exit.value).toEqual({
							entries: [],
							overrides: []
						})
					}

					const recId = ScheduleEntryId.makeUnsafe("rpc-rec-1")
					const recEntry = makeRecurringEntry({ entryId: recId })
					const upsertEntryRes = yield* postScheduleRpc(
						worker,
						"s-2",
						"UpsertScheduleEntry",
						{ userId: userA, entry: recEntry }
					)
					expect(upsertEntryRes.exit?._tag).toBe("Success")

					const ovrId = ScheduleOverrideId.makeUnsafe("rpc-ovr-1")
					const reschedOvr = makeRescheduledOverride({
						overrideId: ovrId,
						entryId: recId
					})
					const upsertOvrRes = yield* postScheduleRpc(
						worker,
						"s-3",
						"UpsertScheduleOverride",
						{ userId: userA, override: reschedOvr }
					)
					expect(upsertOvrRes.exit?._tag).toBe("Success")

					const getAfterUpsert = yield* postScheduleRpc(
						worker,
						"s-4",
						"GetStudentSchedule",
						{ userId: userA }
					)
					expect(getAfterUpsert.exit?._tag).toBe("Success")
					if (getAfterUpsert.exit?._tag === "Success") {
						const snap = Schema.decodeUnknownSync(StudentScheduleSnapshot)(
							getAfterUpsert.exit.value
						)
						expect(snap.entries).toHaveLength(1)
						expect(snap.overrides).toHaveLength(1)
					}

					const guestOneOff = makeOneOffEntry({
						entryId: ScheduleEntryId.makeUnsafe("rpc-oneoff-2"),
						startMinute: 600,
						endMinute: 690
					})
					const syncRes = yield* postScheduleRpc(
						worker,
						"s-5",
						"SyncGuestSchedule",
						{
							userId: userA,
							entries: [guestOneOff],
							overrides: []
						}
					)
					expect(syncRes.exit?._tag).toBe("Success")
					if (syncRes.exit?._tag === "Success") {
						const snap = Schema.decodeUnknownSync(StudentScheduleSnapshot)(
							syncRes.exit.value
						)
						expect(snap.entries).toHaveLength(2)
						expect(snap.overrides).toHaveLength(1)
					}

					const replaceRes = yield* postScheduleRpc(
						worker,
						"s-6",
						"ReplaceStudentSchedule",
						{
							userId: userA,
							entries: [recEntry],
							overrides: [reschedOvr]
						}
					)
					expect(replaceRes.exit?._tag).toBe("Success")
					if (replaceRes.exit?._tag === "Success") {
						const snap = Schema.decodeUnknownSync(StudentScheduleSnapshot)(
							replaceRes.exit.value
						)
						expect(snap.entries).toHaveLength(1)
						expect(snap.overrides).toHaveLength(1)
					}

					const delOvrRes = yield* postScheduleRpc(
						worker,
						"s-7",
						"DeleteScheduleOverride",
						{ userId: userA, overrideId: ovrId }
					)
					expect(delOvrRes.exit?._tag).toBe("Success")
					if (delOvrRes.exit?._tag === "Success") {
						expect(delOvrRes.exit.value).toEqual({ deleted: true })
					}

					const delEntryRes = yield* postScheduleRpc(
						worker,
						"s-8",
						"DeleteScheduleEntry",
						{ userId: userA, entryId: recId }
					)
					expect(delEntryRes.exit?._tag).toBe("Success")
					if (delEntryRes.exit?._tag === "Success") {
						expect(delEntryRes.exit.value).toEqual({ deleted: true })
					}

					const finalRes = yield* postScheduleRpc(
						worker,
						"s-9",
						"GetStudentSchedule",
						{ userId: userA }
					)
					expect(finalRes.exit?._tag).toBe("Success")
					if (finalRes.exit?._tag === "Success") {
						expect(finalRes.exit.value).toEqual({
							entries: [],
							overrides: []
						})
					}
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it.effect(
		"14. rejects inverted time ranges at /rpc schema decode and encodes ScheduleEntryNotFoundError over POST /rpc NDJSON",
		() =>
			Effect.gen(function*() {
				const worker = makeAuthenticatedScheduleWorker(userA)
				yield* Effect.gen(function*() {
					const badRangeEntry = yield* postScheduleRpc(
						worker,
						"e-1",
						"UpsertScheduleEntry",
						{
							userId: userA,
							entry: makeOneOffEntry({
								entryId: ScheduleEntryId.makeUnsafe("rpc-bad-range"),
								startMinute: 600,
								endMinute: 540
							})
						}
					)
					expect(badRangeEntry.exit?._tag).toBe("Failure")
					if (badRangeEntry.exit?._tag === "Failure") {
						expect(badRangeEntry.exit.cause[0]?._tag).toBe("Die")
					}

					const missingParentOvr = yield* postScheduleRpc(
						worker,
						"e-2",
						"UpsertScheduleOverride",
						{
							userId: userA,
							override: makeCancelledOverride({
								overrideId: ScheduleOverrideId.makeUnsafe("rpc-missing-parent"),
								entryId: ScheduleEntryId.makeUnsafe("missing-parent-entry")
							})
						}
					)
					expect(missingParentOvr.exit?._tag).toBe("Failure")
					if (missingParentOvr.exit?._tag === "Failure") {
						expect(missingParentOvr.exit.cause[0]?._tag).toBe("Fail")
						expect(missingParentOvr.exit.cause[0]?.error?._tag).toBe(
							"ScheduleEntryNotFoundError"
						)
					}

					const badRangeSync = yield* postScheduleRpc(
						worker,
						"e-3",
						"SyncGuestSchedule",
						{
							userId: userA,
							entries: [],
							overrides: [
								makeRescheduledOverride({
									overrideId: ScheduleOverrideId.makeUnsafe("rpc-bad-sync-ovr"),
									entryId: ScheduleEntryId.makeUnsafe("any-entry"),
									replacementStartMinute: 900,
									replacementEndMinute: 900
								})
							]
						}
					)
					expect(badRangeSync.exit?._tag).toBe("Failure")
					if (badRangeSync.exit?._tag === "Failure") {
						expect(badRangeSync.exit.cause[0]?._tag).toBe("Die")
					}
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it.effect(
		"15. rejects out-of-range updatedAtEpochMs, whitespace titles/IDs, and inverted effectiveFrom/effectiveUntil at /rpc decode while accepting 0 and 253_402_300_799_999",
		() =>
			Effect.gen(function*() {
				const worker = makeAuthenticatedScheduleWorker(userA)
				yield* Effect.gen(function*() {
					const minRes = yield* postScheduleRpc(
						worker,
						"b-ok-min",
						"UpsertScheduleEntry",
						{
							userId: userA,
							entry: {
								_tag: "RecurringWeeklyEntry",
								entryId: "rpc-bound-min",
								title: "Min Epoch Same Day",
								category: "school_class",
								daysOfWeek: [1],
								effectiveFrom: "2026-11-23",
								effectiveUntil: "2026-11-23",
								startMinute: 450,
								endMinute: 540,
								updatedAtEpochMs: SCHEDULE_MIN_UPDATED_AT_EPOCH_MS
							}
						}
					)
					expect(minRes.exit?._tag).toBe("Success")

					const maxRes = yield* postScheduleRpc(
						worker,
						"b-ok-max",
						"UpsertScheduleEntry",
						{
							userId: userA,
							entry: {
								_tag: "OneOffEntry",
								entryId: "rpc-bound-max",
								title: "Max Epoch",
								category: "study_block",
								date: "2026-11-24",
								startMinute: 480,
								endMinute: 540,
								updatedAtEpochMs: SCHEDULE_MAX_UPDATED_AT_EPOCH_MS
							}
						}
					)
					expect(maxRes.exit?._tag).toBe("Success")

					const invalidPayloads: ReadonlyArray<{
						readonly id: string
						readonly tag: string
						readonly payload: Record<string, unknown>
					}> = [
						{
							id: "b-bad-epoch-neg",
							tag: "UpsertScheduleEntry",
							payload: {
								userId: userA,
								entry: {
									_tag: "OneOffEntry",
									entryId: "rpc-bad-neg",
									title: "Neg Epoch",
									category: "study_block",
									date: "2026-11-24",
									startMinute: 480,
									endMinute: 540,
									updatedAtEpochMs: -1
								}
							}
						},
						{
							id: "b-bad-epoch-js-max",
							tag: "UpsertScheduleEntry",
							payload: {
								userId: userA,
								entry: {
									_tag: "OneOffEntry",
									entryId: "rpc-bad-js-max",
									title: "JS Max Epoch",
									category: "study_block",
									date: "2026-11-24",
									startMinute: 480,
									endMinute: 540,
									updatedAtEpochMs: 8_640_000_000_000_000
								}
							}
						},
						{
							id: "b-bad-epoch-over",
							tag: "UpsertScheduleEntry",
							payload: {
								userId: userA,
								entry: {
									_tag: "OneOffEntry",
									entryId: "rpc-bad-over",
									title: "Over Max Epoch",
									category: "study_block",
									date: "2026-11-24",
									startMinute: 480,
									endMinute: 540,
									updatedAtEpochMs: 9_000_000_000_000_000
								}
							}
						},
						{
							id: "b-bad-ws-title",
							tag: "UpsertScheduleEntry",
							payload: {
								userId: userA,
								entry: {
									_tag: "OneOffEntry",
									entryId: "rpc-bad-ws-title",
									title: "   ",
									category: "study_block",
									date: "2026-11-24",
									startMinute: 480,
									endMinute: 540,
									updatedAtEpochMs: 100
								}
							}
						},
						{
							id: "b-bad-ws-patched-title",
							tag: "UpsertScheduleOverride",
							payload: {
								userId: userA,
								override: {
									_tag: "RescheduledOccurrence",
									overrideId: "rpc-bad-ovr-title",
									entryId: "rpc-bound-min",
									occurrenceDate: "2026-11-23",
									replacementDate: "2026-11-24",
									replacementStartMinute: 480,
									replacementEndMinute: 540,
									patchedTitle: "   ",
									updatedAtEpochMs: 100
								}
							}
						},
						{
							id: "b-bad-empty-userid",
							tag: "GetStudentSchedule",
							payload: { userId: "   " }
						},
						{
							id: "b-bad-empty-entryid",
							tag: "DeleteScheduleEntry",
							payload: { userId: userA, entryId: "" }
						},
						{
							id: "b-bad-empty-overrideid",
							tag: "DeleteScheduleOverride",
							payload: { userId: userA, overrideId: "   " }
						},
						{
							id: "b-bad-date-order",
							tag: "UpsertScheduleEntry",
							payload: {
								userId: userA,
								entry: {
									_tag: "RecurringWeeklyEntry",
									entryId: "rpc-bad-dates",
									title: "Inverted Dates",
									category: "school_class",
									daysOfWeek: [1],
									effectiveFrom: "2026-12-31",
									effectiveUntil: "2026-01-01",
									startMinute: 450,
									endMinute: 540,
									updatedAtEpochMs: 100
								}
							}
						}
					]

					for (const testCase of invalidPayloads) {
						const res = yield* postScheduleRpc(
							worker,
							testCase.id,
							testCase.tag,
							testCase.payload
						)
						expect(res.exit?._tag).toBe("Failure")
						if (res.exit?._tag === "Failure") {
							expect(res.exit.cause[0]?._tag).toBe("Die")
						}
					}

					const finalSnap = yield* postScheduleRpc(
						worker,
						"b-final",
						"GetStudentSchedule",
						{ userId: userA }
					)
					expect(finalSnap.exit?._tag).toBe("Success")
					if (finalSnap.exit?._tag === "Success") {
						const snap = Schema.decodeUnknownSync(StudentScheduleSnapshot)(
							finalSnap.exit.value
						)
						expect(snap.entries.map((e) => e.entryId)).toEqual([
							"rpc-bound-min",
							"rpc-bound-max"
						])
					}
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it.effect(
		"16. enforces updatedAtEpochMs bounds on direct TS ScheduleStore callers for InMemory vs Postgres parity",
		() =>
			Effect.gen(function*() {
				const store = yield* ScheduleStore
				const badExit = yield* Effect.exit(
					store.upsertScheduleEntry({
						userId: userA,
						entry: makeOneOffEntry({
							entryId: ScheduleEntryId.makeUnsafe("direct-bad-epoch"),
							updatedAtEpochMs: 9_000_000_000_000_000
						})
					})
				)
				expect(Exit.isFailure(badExit)).toBe(true)
				if (Exit.isFailure(badExit)) {
					expect(Cause.hasDies(badExit.cause)).toBe(true)
				}

				const badNegativeExit = yield* Effect.exit(
					store.syncGuestSchedule({
						userId: userA,
						entries: [
							makeOneOffEntry({
								entryId: ScheduleEntryId.makeUnsafe("direct-neg-epoch"),
								updatedAtEpochMs: -1
							})
						],
						overrides: []
					})
				)
				expect(Exit.isFailure(badNegativeExit)).toBe(true)
				if (Exit.isFailure(badNegativeExit)) {
					expect(Cause.hasDies(badNegativeExit.cause)).toBe(true)
				}
			}).pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
	)

	it.effect(
		"17. enforces direct-TS boundary parity for whitespace titles/IDs and inverted effectiveFrom/effectiveUntil across InMemory and BackedScheduleStoreLive",
		() =>
			Effect.gen(function*() {
				const runChecks = Effect.gen(function*() {
					const store = yield* ScheduleStore
					const validParent = makeRecurringEntry({
						entryId: ScheduleEntryId.makeUnsafe("direct-valid-parent")
					})
					yield* store.upsertScheduleEntry({ userId: userA, entry: validParent })

					const badCalls: ReadonlyArray<Effect.Effect<unknown, unknown>> = [
						store.getStudentSchedule(UserId.makeUnsafe("   ")),
						store.upsertScheduleEntry({
							userId: userA,
							entry: makeOneOffEntry({
								entryId: ScheduleEntryId.makeUnsafe("direct-ws-title"),
								title: "   "
							})
						}),
						store.upsertScheduleEntry({
							userId: userA,
							entry: makeOneOffEntry({
								entryId: ScheduleEntryId.makeUnsafe("   ")
							})
						}),
						store.upsertScheduleEntry({
							userId: userA,
							entry: makeRecurringEntry({
								entryId: ScheduleEntryId.makeUnsafe("direct-bad-dates"),
								effectiveFrom: "2026-12-31",
								effectiveUntil: "2026-01-01"
							})
						}),
						store.deleteScheduleEntry({
							userId: userA,
							entryId: ScheduleEntryId.makeUnsafe("   ")
						}),
						store.upsertScheduleOverride({
							userId: userA,
							override: makeRescheduledOverride({
								overrideId: ScheduleOverrideId.makeUnsafe("direct-ws-patched"),
								entryId: validParent.entryId,
								patchedTitle: "   "
							})
						}),
						store.upsertScheduleOverride({
							userId: userA,
							override: makeCancelledOverride({
								overrideId: ScheduleOverrideId.makeUnsafe("   "),
								entryId: validParent.entryId
							})
						}),
						store.deleteScheduleOverride({
							userId: userA,
							overrideId: ScheduleOverrideId.makeUnsafe("   ")
						}),
						store.syncGuestSchedule({
							userId: userA,
							entries: [
								makeOneOffEntry({
									entryId: ScheduleEntryId.makeUnsafe("direct-sync-ws"),
									title: "\t\n "
								})
							],
							overrides: []
						}),
						store.replaceStudentSchedule({
							userId: userA,
							entries: [
								makeRecurringEntry({
									entryId: ScheduleEntryId.makeUnsafe("direct-replace-dates"),
									effectiveFrom: "2026-12-31",
									effectiveUntil: "2026-01-01"
								})
							],
							overrides: []
						})
					]

					for (const eff of badCalls) {
						const exit = yield* Effect.exit(eff)
						expect(Exit.isFailure(exit)).toBe(true)
						if (Exit.isFailure(exit)) {
							expect(Cause.hasDies(exit.cause)).toBe(true)
						}
					}

					const snap = yield* store.getStudentSchedule(userA)
					expect(snap.entries).toEqual([validParent])
					expect(snap.overrides).toEqual([])
				})

				yield* runChecks.pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
				yield* runChecks.pipe(
					Effect.provide(
						BackedScheduleStoreLive.pipe(
							Layer.provide(makeInMemoryScheduleRepositoryLayer())
						)
					)
				)
			})
	)

	it.effect(
		"19. enforces direct-TS boundary validation for invalid ISO dates and empty/invalid daysOfWeek",
		() =>
			Effect.gen(function*() {
				const runDateChecks = Effect.gen(function*() {
					const store = yield* ScheduleStore
					const parent = makeRecurringEntry({
						entryId: ScheduleEntryId.makeUnsafe("direct-date-parent")
					})
					yield* store.upsertScheduleEntry({ userId: userA, entry: parent })

					const emptyDaysSource: object = { daysOfWeek: [] }
					const invalidWeekdaySource: object = { daysOfWeek: [9] }
					const badCalls: ReadonlyArray<Effect.Effect<unknown, unknown>> = [
						store.upsertScheduleEntry({
							userId: userA,
							entry: makeOneOffEntry({
								entryId: ScheduleEntryId.makeUnsafe("bad-oneoff-date"),
								date: "2026-02-30"
							})
						}),
						store.upsertScheduleEntry({
							userId: userA,
							entry: makeRecurringEntry({
								entryId: ScheduleEntryId.makeUnsafe("bad-rec-from"),
								effectiveFrom: "2026-13-01"
							})
						}),
						store.upsertScheduleEntry({
							userId: userA,
							entry: Object.assign(
								makeRecurringEntry({
									entryId: ScheduleEntryId.makeUnsafe("bad-rec-empty-days")
								}),
								emptyDaysSource
							)
						}),
						store.upsertScheduleEntry({
							userId: userA,
							entry: Object.assign(
								makeRecurringEntry({
									entryId: ScheduleEntryId.makeUnsafe("bad-rec-invalid-weekday")
								}),
								invalidWeekdaySource
							)
						}),
						store.upsertScheduleOverride({
							userId: userA,
							override: makeCancelledOverride({
								overrideId: ScheduleOverrideId.makeUnsafe("bad-ovr-occ-date"),
								entryId: parent.entryId,
								occurrenceDate: "2026-02-29"
							})
						}),
						store.upsertScheduleOverride({
							userId: userA,
							override: makeRescheduledOverride({
								overrideId: ScheduleOverrideId.makeUnsafe("bad-ovr-rep-date"),
								entryId: parent.entryId,
								replacementDate: "not-a-date"
							})
						})
					]

					for (const eff of badCalls) {
						const exit = yield* Effect.exit(eff)
						expect(exit._tag).toBe("Failure")
					}
				})

				yield* runDateChecks.pipe(Effect.provide(makeInMemoryScheduleStoreLayer()))
				yield* runDateChecks.pipe(
					Effect.provide(
						BackedScheduleStoreLive.pipe(
							Layer.provide(makeInMemoryScheduleRepositoryLayer())
						)
					)
				)
			})
	)

	it.effect(
		"18. rejects unauthenticated ScheduleRpcs with UnauthorizedError and overrides spoofed payload.userId with verified actor.id",
		() =>
			Effect.gen(function*() {
				const unauthenticatedWorker = makeAhademyWorkerHandler()
				yield* Effect.gen(function*() {
					const unauthGet = yield* postScheduleRpc(
						unauthenticatedWorker,
						"unauth-1",
						"GetStudentSchedule",
						{ userId: userA }
					)
					expect(unauthGet.exit?._tag).toBe("Failure")
					if (unauthGet.exit?._tag === "Failure") {
						expect(unauthGet.exit.cause[0]?._tag).toBe("Fail")
						expect(unauthGet.exit.cause[0]?.error?._tag).toBe(
							"UnauthorizedError"
						)
					}
				}).pipe(
					Effect.ensuring(
						Effect.promise(() => unauthenticatedWorker.dispose())
					)
				)

				let activeSessionUser: UserId = userA
				const multiUserWorker = makeAhademyWorkerHandler({
					resolveSessionActor: () =>
						Effect.succeed(
							Option.some({
								id: activeSessionUser,
								email: `${activeSessionUser}@ahademy.vn`,
								role: "user",
								banned: false
							})
						)
				})

				yield* Effect.gen(function*() {
					const spoofedEntry = makeOneOffEntry({
						entryId: ScheduleEntryId.makeUnsafe("spoofed-target-entry")
					})
					const writeAsAWithSpoofedB = yield* postScheduleRpc(
						multiUserWorker,
						"spoof-1",
						"UpsertScheduleEntry",
						{ userId: userB, entry: spoofedEntry }
					)
					expect(writeAsAWithSpoofedB.exit?._tag).toBe("Success")

					const readAsA = yield* postScheduleRpc(
						multiUserWorker,
						"spoof-2",
						"GetStudentSchedule",
						{ userId: userB }
					)
					expect(readAsA.exit?._tag).toBe("Success")
					if (readAsA.exit?._tag === "Success") {
						const snapA = Schema.decodeUnknownSync(StudentScheduleSnapshot)(
							readAsA.exit.value
						)
						expect(snapA.entries.map((e) => e.entryId)).toEqual([
							"spoofed-target-entry"
						])
					}

					activeSessionUser = userB
					const readAsB = yield* postScheduleRpc(
						multiUserWorker,
						"spoof-3",
						"GetStudentSchedule",
						{ userId: userB }
					)
					expect(readAsB.exit?._tag).toBe("Success")
					if (readAsB.exit?._tag === "Success") {
						const snapB = Schema.decodeUnknownSync(StudentScheduleSnapshot)(
							readAsB.exit.value
						)
						expect(snapB.entries).toEqual([])
					}
				}).pipe(
					Effect.ensuring(Effect.promise(() => multiUserWorker.dispose()))
				)
			})
	)
})
