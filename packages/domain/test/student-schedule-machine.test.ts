import { Machine } from "@typeonce/effect-machine"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { Cause, Deferred, Effect, Exit, Layer, Schema } from "effect"
import { AsyncResult, Atom, AtomRegistry } from "effect/reactivity"
import { describe, expect, it } from "vite-plus/test"
import {
	ConceptId,
	decodeStudentScheduleSnapshotJson,
	DEFAULT_SCHEDULE_ANCHOR_DATE,
	encodeStudentScheduleSnapshotJson,
	ExamId,
	MAX_SCHEDULE_UNDO_HISTORY,
	PendingRecurringScopeAction,
	projectScheduleRange,
	ScheduleEntryId,
	ScheduleOverrideId,
	SchedulePersistenceService,
	ScheduleSyncError,
	StudentScheduleEvents,
	StudentScheduleMachine,
	UserId,
	type CancelledOccurrence,
	type ScheduleEntry,
	type ScheduleOverride,
	type StudentScheduleSnapshot
} from "../src/index"

type RecordedRemoteOp =
	| {
			readonly _tag: "syncGuestSchedule"
			readonly userId: UserId
			readonly snapshot: StudentScheduleSnapshot
	  }
	| {
			readonly _tag: "upsertEntry"
			readonly userId: UserId
			readonly entry: ScheduleEntry
	  }
	| {
			readonly _tag: "deleteEntry"
			readonly userId: UserId
			readonly entryId: ScheduleEntryId
	  }
	| {
			readonly _tag: "upsertOverride"
			readonly userId: UserId
			readonly override: ScheduleOverride
	  }
	| {
			readonly _tag: "deleteOverride"
			readonly userId: UserId
			readonly overrideId: ScheduleOverrideId
	  }
	| {
			readonly _tag: "replaceSchedule"
			readonly userId: UserId
			readonly snapshot: StudentScheduleSnapshot
	  }

interface MockPersistenceOptions {
	readonly initialLocalRaw?: string | null
	readonly initialCloudByUser?: Readonly<Record<string, StudentScheduleSnapshot>>
	readonly onLoadStart?: () => Effect.Effect<void>
	readonly onRemoteStart?: (
		op: RecordedRemoteOp,
		callIndex: number
	) => Effect.Effect<void, ScheduleSyncError>
	readonly failNextRemoteError?: string | null
}

const createMockSchedulePersistenceHarness = (
	options?: MockPersistenceOptions
) => {
	let localRaw: string | null = options?.initialLocalRaw ?? null
	const cloudByUser = new Map<string, StudentScheduleSnapshot>()
	if (options?.initialCloudByUser !== undefined) {
		for (const [uid, snap] of Object.entries(options.initialCloudByUser)) {
			cloudByUser.set(uid, snap)
		}
	}

	const recordedRemoteOps: Array<RecordedRemoteOp> = []
	let saveLocalCalls = 0
	let clearLocalCalls = 0
	let failOnceMessage: string | null = options?.failNextRemoteError ?? null
	let alwaysFail = false

	const mergeIntoCloud = (
		userId: UserId,
		guest: StudentScheduleSnapshot
	): StudentScheduleSnapshot => {
		const existing = cloudByUser.get(userId) ?? { entries: [], overrides: [] }
		const entryMap = new Map<ScheduleEntryId, ScheduleEntry>()
		for (const entry of existing.entries) {
			entryMap.set(entry.entryId, entry)
		}
		for (const entry of guest.entries) {
			const prev = entryMap.get(entry.entryId)
			if (prev === undefined || prev.updatedAtEpochMs <= entry.updatedAtEpochMs) {
				entryMap.set(entry.entryId, entry)
			}
		}

		const overrideMap = new Map<string, ScheduleOverride>()
		for (const ov of existing.overrides) {
			overrideMap.set(`${ov.entryId}::${ov.occurrenceDate}`, ov)
		}
		for (const ov of guest.overrides) {
			if (!entryMap.has(ov.entryId)) {
				continue
			}
			const key = `${ov.entryId}::${ov.occurrenceDate}`
			const prev = overrideMap.get(key)
			if (prev === undefined || prev.updatedAtEpochMs <= ov.updatedAtEpochMs) {
				overrideMap.set(key, ov)
			}
		}

		const merged: StudentScheduleSnapshot = {
			entries: [...entryMap.values()],
			overrides: [...overrideMap.values()]
		}
		cloudByUser.set(userId, merged)
		return merged
	}

	const runRemote = <A>(
		op: RecordedRemoteOp,
		apply: () => A
	): Effect.Effect<A, ScheduleSyncError> =>
		Effect.gen(function*() {
			const idx = recordedRemoteOps.length
			if (options?.onRemoteStart !== undefined) {
				yield* options.onRemoteStart(op, idx)
			}
			if (alwaysFail) {
				return yield* new ScheduleSyncError({
					operation: op._tag,
					message: "Offline mode active"
				})
			}
			if (failOnceMessage !== null) {
				const msg = failOnceMessage
				failOnceMessage = null
				return yield* new ScheduleSyncError({
					operation: op._tag,
					message: msg
				})
			}
			recordedRemoteOps.push(op)
			return apply()
		})

	const service: SchedulePersistenceService = {
		loadLocalSnapshot: () =>
			Effect.gen(function*() {
				if (options?.onLoadStart !== undefined) {
					yield* options.onLoadStart()
				}
				return decodeStudentScheduleSnapshotJson(localRaw)
			}),
		saveLocalSnapshot: (snapshot) =>
			Effect.sync(() => {
				saveLocalCalls += 1
				localRaw = encodeStudentScheduleSnapshotJson(snapshot)
			}),
		clearLocalSnapshot: () =>
			Effect.sync(() => {
				clearLocalCalls += 1
				localRaw = null
			}),
		syncGuestSchedule: (userId, snapshot) =>
			runRemote({ _tag: "syncGuestSchedule", userId, snapshot }, () =>
				mergeIntoCloud(userId, snapshot)
			),
		upsertEntry: (userId, entry) =>
			runRemote({ _tag: "upsertEntry", userId, entry }, () => {
				const cur = cloudByUser.get(userId) ?? { entries: [], overrides: [] }
				const entries = [
					...cur.entries.filter((e) => e.entryId !== entry.entryId),
					entry
				]
				cloudByUser.set(userId, { entries, overrides: cur.overrides })
				return entry
			}),
		deleteEntry: (userId, entryId) =>
			runRemote({ _tag: "deleteEntry", userId, entryId }, () => {
				const cur = cloudByUser.get(userId) ?? { entries: [], overrides: [] }
				cloudByUser.set(userId, {
					entries: cur.entries.filter((e) => e.entryId !== entryId),
					overrides: cur.overrides.filter((o) => o.entryId !== entryId)
				})
			}),
		upsertOverride: (userId, override) =>
			runRemote({ _tag: "upsertOverride", userId, override }, () => {
				const cur = cloudByUser.get(userId) ?? { entries: [], overrides: [] }
				const overrides = [
					...cur.overrides.filter(
						(o) =>
							!(
								o.entryId === override.entryId &&
								o.occurrenceDate === override.occurrenceDate
							) && o.overrideId !== override.overrideId
					),
					override
				]
				cloudByUser.set(userId, { entries: cur.entries, overrides })
				return override
			}),
		deleteOverride: (userId, overrideId) =>
			runRemote({ _tag: "deleteOverride", userId, overrideId }, () => {
				const cur = cloudByUser.get(userId) ?? { entries: [], overrides: [] }
				cloudByUser.set(userId, {
					entries: cur.entries,
					overrides: cur.overrides.filter((o) => o.overrideId !== overrideId)
				})
			}),
		replaceSchedule: (userId, snapshot) =>
			runRemote({ _tag: "replaceSchedule", userId, snapshot }, () => {
				cloudByUser.set(userId, snapshot)
				return snapshot
			})
	}

	return {
		service,
		layer: Layer.succeed(SchedulePersistenceService, service),
		getLocalRaw: () => localRaw,
		getLocalSnapshot: () => decodeStudentScheduleSnapshotJson(localRaw),
		getCloudSnapshot: (userId: UserId) =>
			cloudByUser.get(userId) ?? { entries: [], overrides: [] },
		recordedRemoteOps,
		getSaveLocalCalls: () => saveLocalCalls,
		getClearLocalCalls: () => clearLocalCalls,
		setAlwaysFail: (value: boolean) => {
			alwaysFail = value
		},
		setFailNextError: (message: string | null) => {
			failOnceMessage = message
		}
	}
}

const waitForReady = <State, Event, Error, Output>(
	ref: Machine.MachineRef<State, Event, Error, Output>
) =>
	Machine.waitFor(
		ref,
		(snap) =>
			snap.status === "active" &&
			typeof snap.state === "object" &&
			snap.state !== null &&
			"state" in snap.state &&
			typeof snap.state.state === "object" &&
			snap.state.state !== null &&
			"path" in snap.state.state &&
			snap.state.state.path === "Ready"
	)

const waitForAtomValue = <A>(
	registry: AtomRegistry.AtomRegistry,
	atom: Atom.Atom<A>,
	predicate: (value: A) => boolean
): Promise<A> =>
	new Promise((resolve) => {
		let settled = false
		let unsubscribe: (() => void) | undefined
		const check = (value: A) => {
			if (!settled && predicate(value)) {
				settled = true
				unsubscribe?.()
				resolve(value)
			}
		}
		unsubscribe = registry.subscribe(atom, check, { immediate: true })
		if (settled) {
			unsubscribe()
		}
	})

describe("StudentScheduleMachine", () => {
	it("hydrates from local storage and recovers corrupt local JSON safely", async () => {
		const validSnapshot: StudentScheduleSnapshot = {
			entries: [
				{
					_tag: "OneOffEntry",
					entryId: ScheduleEntryId.makeUnsafe("e-hydrated"),
					title: "Hóa hữu cơ",
					category: "study_block",
					subject: "chemistry",
					date: "2026-11-24",
					startMinute: 480,
					endMinute: 570,
					updatedAtEpochMs: 10
				}
			],
			overrides: []
		}

		const validHarness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson(validSnapshot)
		})
		const hydratedState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					const ready = yield* waitForReady(ref)
					return ready.state
				})
			).pipe(Effect.provide(validHarness.layer))
		)

		expect(hydratedState.value.syncStatus).toBe("guest_local")
		expect(hydratedState.value.entries).toEqual(validSnapshot.entries)
		expect(hydratedState.value.anchorDate).toBe(DEFAULT_SCHEDULE_ANCHOR_DATE)

		const corruptHarness = createMockSchedulePersistenceHarness({
			initialLocalRaw: "{not-valid-json"
		})
		const recoveredState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					const ready = yield* waitForReady(ref)
					return ready.state
				})
			).pipe(Effect.provide(corruptHarness.layer))
		)

		expect(recoveredState.value.syncStatus).toBe("guest_local")
		expect(recoveredState.value.entries).toEqual([])
		expect(recoveredState.value.overrides).toEqual([])
	})

	it("supports guest OneOffEntry create, move, resize, and delete with zero RPCs", async () => {
		const harness = createMockSchedulePersistenceHarness()

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.OpenCreateDialog({
							date: "2026-11-24",
							startMinute: 480,
							endMinute: 540,
							defaultCategory: "study_block"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							recurrenceKind: "OneOffEntry",
							title: "Tự học Hình học",
							category: "study_block",
							subject: "math",
							date: "2026-11-24",
							startMinute: 480,
							endMinute: 540
						})
					)
					const afterCreate = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)
					expect(afterCreate.state.value.entries).toHaveLength(1)
					const createdId = afterCreate.state.value.entries[0]!.entryId

					yield* ref.send(
						StudentScheduleEvents.MoveOccurrence({
							sourceEntryId: createdId,
							occurrenceDate: "2026-11-24",
							targetDate: "2026-11-25",
							targetStartMinute: 600,
							targetEndMinute: 660
						})
					)
					const afterMove = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries[0]?.startMinute === 600
					)
					expect(afterMove.state.value.pendingRecurringScope).toBeNull()
					expect(afterMove.state.value.entries[0]).toMatchObject({
						_tag: "OneOffEntry",
						date: "2026-11-25",
						startMinute: 600,
						endMinute: 660
					})

					yield* ref.send(
						StudentScheduleEvents.ResizeOccurrence({
							sourceEntryId: createdId,
							occurrenceDate: "2026-11-25",
							targetStartMinute: 600,
							targetEndMinute: 720
						})
					)
					const afterResize = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries[0]?.endMinute === 720
					)
					expect(afterResize.state.value.entries[0]).toMatchObject({
						startMinute: 600,
						endMinute: 720
					})

					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: createdId,
							occurrenceDate: "2026-11-25"
						})
					)
					const afterDelete = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 0
					)
					expect(afterDelete.state.value.entries).toEqual([])
					return afterDelete.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(finalState.value.syncStatus).toBe("guest_local")
		expect(harness.recordedRemoteOps).toEqual([])
		expect(harness.getLocalSnapshot().entries).toEqual([])
	})

	it("handles recurring scope prompts, in-place override updates/cancellations, every_week cleanup, and cancel", async () => {
		const harness = createMockSchedulePersistenceHarness()

		const result = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("rec-phys"),
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Vật lí 12",
							category: "school_class",
							subject: "physics",
							locationOrLink: "Phòng 101",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 450,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)

					const entryId = ScheduleEntryId.makeUnsafe("rec-phys")

					// 1. Cancel prompt leaves state untouched
					yield* ref.send(
						StudentScheduleEvents.MoveOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23",
							targetDate: "2026-11-24",
							targetStartMinute: 600,
							targetEndMinute: 690
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.pendingRecurringScope !== null
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({ choice: "cancel" })
					)
					const afterCancel = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.pendingRecurringScope === null
					)
					expect(afterCancel.state.value.pendingRecurringScope).toBeNull()
					expect(afterCancel.state.value.overrides).toEqual([])
					expect(afterCancel.state.value.undoStack).toHaveLength(1)

					// 2. Move Monday 2026-11-23 -> Tuesday 2026-11-24 (Only this date)
					yield* ref.send(
						StudentScheduleEvents.MoveOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23",
							targetDate: "2026-11-24",
							targetStartMinute: 600,
							targetEndMinute: 690
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					const afterFirstOverride = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.overrides.length === 1
					)
					expect(afterFirstOverride.state.value.overrides).toHaveLength(1)
					const firstOverrideId =
						afterFirstOverride.state.value.overrides[0]!.overrideId

					// 3. Resize that already-rescheduled block in place (keeps replacementDate = 2026-11-24 & overrideId)
					yield* ref.send(
						StudentScheduleEvents.ResizeOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23",
							sourceOverrideId: firstOverrideId,
							targetStartMinute: 600,
							targetEndMinute: 750
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					const afterInPlaceResize = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.overrides[0]?._tag === "RescheduledOccurrence" &&
							snap.state.value.overrides[0].replacementEndMinute === 750
					)
					expect(afterInPlaceResize.state.value.overrides).toHaveLength(1)
					expect(afterInPlaceResize.state.value.overrides[0]).toMatchObject({
						_tag: "RescheduledOccurrence",
						overrideId: firstOverrideId,
						occurrenceDate: "2026-11-23",
						replacementDate: "2026-11-24",
						replacementStartMinute: 600,
						replacementEndMinute: 750
					})

					// 4. Delete that already-rescheduled block with Only this date -> converts to CancelledOccurrence
					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23",
							sourceOverrideId: firstOverrideId
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					const afterInPlaceCancel = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.overrides[0]?._tag === "CancelledOccurrence"
					)
					expect(afterInPlaceCancel.state.value.overrides).toHaveLength(1)
					expect(afterInPlaceCancel.state.value.overrides[0]).toMatchObject({
						_tag: "CancelledOccurrence",
						overrideId: firstOverrideId,
						occurrenceDate: "2026-11-23"
					})

					// 5. Reschedule Wednesday 2026-11-25 -> Thursday 2026-11-26, then edit Every week -> cleans stale override at 2026-11-25
					yield* ref.send(
						StudentScheduleEvents.MoveOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-25",
							targetDate: "2026-11-26",
							targetStartMinute: 780,
							targetEndMinute: 870
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.overrides.length === 2
					)

					yield* ref.send(
						StudentScheduleEvents.ResizeOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-25",
							targetStartMinute: 480,
							targetEndMinute: 600
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "every_week"
						})
					)
					const afterEveryWeek = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries[0]?.endMinute === 600
					)
					expect(afterEveryWeek.state.value.entries[0]).toMatchObject({
						startMinute: 480,
						endMinute: 600
					})
					expect(
						afterEveryWeek.state.value.overrides.map((o) => o.occurrenceDate)
					).toEqual(["2026-11-23"])

					// 6. Delete Every week cascades remaining overrides for that entry
					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-25"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "every_week"
						})
					)
					const afterDeleteSeries = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 0
					)
					return afterDeleteSeries.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(result.value.entries).toEqual([])
		expect(result.value.overrides).toEqual([])
	})

	it("caps undo history at 50 steps and preserves viewMode, weekSpan, anchorDate, and visibleCategories across Undo/Redo", async () => {
		const harness = createMockSchedulePersistenceHarness()

		const result = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					for (let i = 0; i < 55; i += 1) {
						yield* ref.send(
							StudentScheduleEvents.SubmitEditorDialog({
								mode: "create",
								recurrenceKind: "OneOffEntry",
								title: `Block ${i + 1}`,
								category: "study_block",
								date: "2026-11-24",
								startMinute: 480,
								endMinute: 540
							})
						)
					}

					const after55 = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 55
					)
					expect(after55.state.value.entries).toHaveLength(55)
					expect(after55.state.value.undoStack).toHaveLength(
						MAX_SCHEDULE_UNDO_HISTORY
					)

					yield* ref.send(StudentScheduleEvents.SetViewMode({ viewMode: "day" }))
					yield* ref.send(StudentScheduleEvents.SetWeekSpan({ weekSpan: 7 }))
					yield* ref.send(
						StudentScheduleEvents.SetAnchorDate({ anchorDate: "2026-12-01" })
					)
					yield* ref.send(
						StudentScheduleEvents.ToggleCategoryVisibility({
							category: "meeting"
						})
					)
					yield* ref.send(StudentScheduleEvents.Undo())

					const afterUndo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 54
					)
					expect(afterUndo.state.value.entries).toHaveLength(54)
					expect(afterUndo.state.value.redoStack).toHaveLength(1)
					expect(afterUndo.state.value.viewMode).toBe("day")
					expect(afterUndo.state.value.weekSpan).toBe(7)
					expect(afterUndo.state.value.anchorDate).toBe("2026-12-01")
					expect(afterUndo.state.value.visibleCategories).not.toContain(
						"meeting"
					)

					yield* ref.send(StudentScheduleEvents.Redo())
					const afterRedo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 55
					)
					expect(afterRedo.state.value.entries).toHaveLength(55)
					expect(afterRedo.state.value.viewMode).toBe("day")
					expect(afterRedo.state.value.weekSpan).toBe(7)
					expect(afterRedo.state.value.anchorDate).toBe("2026-12-01")
					expect(afterRedo.state.value.visibleCategories).not.toContain(
						"meeting"
					)

					return afterRedo.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(result.value.undoStack).toHaveLength(MAX_SCHEDULE_UNDO_HISTORY)
	}, 15_000)

	it("merges guest schedule idempotently on AttachSignedInUser, retains optimistic state on sync_error, retries via ReplaceSchedule, and wipes on DetachSignedInUser", async () => {
		const userId = UserId.makeUnsafe("user-student-1")
		const cloudEntry: ScheduleEntry = {
			_tag: "RecurringWeeklyEntry",
			entryId: ScheduleEntryId.makeUnsafe("cloud-chem"),
			title: "Hóa học trên mây",
			category: "extra_class",
			subject: "chemistry",
			daysOfWeek: [2, 4],
			startMinute: 1080,
			endMinute: 1170,
			updatedAtEpochMs: 500
		}
		const guestEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("guest-bio"),
			title: "Sinh học địa phương",
			category: "study_block",
			subject: "biology",
			date: "2026-11-25",
			startMinute: 540,
			endMinute: 630,
			updatedAtEpochMs: 600
		}

		const harness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson({
				entries: [guestEntry],
				overrides: []
			}),
			initialCloudByUser: {
				[userId]: {
					entries: [cloudEntry],
					overrides: []
				}
			}
		})

		const outcome = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					// Sign in: merges guest + cloud idempotently
					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					const afterSignIn = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					expect(afterSignIn.state.value.syncStatus).toBe("synced")
					expect(
						afterSignIn.state.value.entries.map((e) => e.entryId).sort()
					).toEqual(["cloud-chem", "guest-bio"])

					// Duplicate AttachSignedInUser for already-synced user does not re-sync
					const opsAfterFirstAttach = harness.recordedRemoteOps.length
					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					yield* ref.send(
						StudentScheduleEvents.SetViewMode({ viewMode: "day" })
					)
					const afterRepeatAttach = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.viewMode === "day"
					)
					expect(harness.recordedRemoteOps).toHaveLength(opsAfterFirstAttach)
					expect(afterRepeatAttach.state.value.syncStatus).toBe("synced")

					// Offline RPC failure retains optimistic state locally and enters sync_error
					harness.setAlwaysFail(true)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("offline-cs"),
							recurrenceKind: "OneOffEntry",
							title: "Tin học offline",
							category: "study_block",
							subject: "informatics",
							date: "2026-11-26",
							startMinute: 900,
							endMinute: 990
						})
					)
					const afterOfflineFail = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error"
					)
					expect(afterOfflineFail.state.value.syncStatus).toBe("sync_error")
					expect(afterOfflineFail.state.value.lastSyncError).toBe(
						"Offline mode active"
					)
					expect(
						afterOfflineFail.state.value.entries.some(
							(e) => e.entryId === "offline-cs"
						)
					).toBe(true)
					expect(
						harness
							.getLocalSnapshot()
							.entries.some((e) => e.entryId === "offline-cs")
					).toBe(true)

					// Reconnect & RetrySync dispatches ReplaceSchedule and converges
					harness.setAlwaysFail(false)
					yield* ref.send(StudentScheduleEvents.RetrySync())
					const afterRetry = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					expect(afterRetry.state.value.syncStatus).toBe("synced")
					expect(afterRetry.state.value.lastSyncError).toBeNull()
					expect(
						harness.recordedRemoteOps[harness.recordedRemoteOps.length - 1]
					).toMatchObject({
						_tag: "replaceSchedule",
						userId
					})
					expect(
						harness
							.getCloudSnapshot(userId)
							.entries.some((e) => e.entryId === "offline-cs")
					).toBe(true)

					// Undo while signed in dispatches ReplaceSchedule atomically
					yield* ref.send(StudentScheduleEvents.Undo())
					const afterSignedUndo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							!snap.state.value.entries.some((e) => e.entryId === "offline-cs")
					)
					expect(
						afterSignedUndo.state.value.entries.some(
							(e) => e.entryId === "offline-cs"
						)
					).toBe(false)
					expect(
						harness
							.getCloudSnapshot(userId)
							.entries.some((e) => e.entryId === "offline-cs")
					).toBe(false)

					// Sign out clears machine memory and local storage
					yield* ref.send(StudentScheduleEvents.DetachSignedInUser())
					const afterSignOut = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.activeUserId === null
					)
					return afterSignOut.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(outcome.value.activeUserId).toBeNull()
		expect(outcome.value.syncStatus).toBe("guest_local")
		expect(outcome.value.entries).toEqual([])
		expect(outcome.value.overrides).toEqual([])
		expect(harness.getLocalRaw()).toBeNull()
		expect(harness.getClearLocalCalls()).toBeGreaterThanOrEqual(1)
	})

	it("flushes queued optimistic writes in FIFO order while Syncing and supports AtomMachine reactivity", async () => {
		const userId = UserId.makeUnsafe("user-fifo")
		const firstStarted = Deferred.makeUnsafe<void>()
		const releaseFirst = Deferred.makeUnsafe<void>()

		const harness = createMockSchedulePersistenceHarness({
			onRemoteStart: (_op, callIndex) =>
				callIndex === 0
					? Effect.gen(function*() {
							yield* Deferred.succeed(firstStarted, undefined)
							yield* Deferred.await(releaseFirst)
						})
					: Effect.void
		})

		const atomRuntime = Atom.runtime(harness.layer)
		const ScheduleAtom = AtomMachine.bind(atomRuntime).make(
			StudentScheduleMachine
		)
		const registry = AtomRegistry.make()
		const unmount = registry.mount(ScheduleAtom.result)

		try {
			const initialAsync = await waitForAtomValue(
				registry,
				ScheduleAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) && res.value.state.path === "Ready"
			)
			expect(AsyncResult.isSuccess(initialAsync)).toBe(true)

			registry.set(
				ScheduleAtom.send,
				StudentScheduleEvents.AttachSignedInUser({ userId })
			)
			await Effect.runPromise(Deferred.await(firstStarted))

			// Rapidly queue two creates while SyncGuestSchedule is still in flight
			registry.set(
				ScheduleAtom.send,
				StudentScheduleEvents.SubmitEditorDialog({
					mode: "create",
					entryId: ScheduleEntryId.makeUnsafe("fifo-1"),
					recurrenceKind: "OneOffEntry",
					title: "FIFO 1",
					category: "meeting",
					date: "2026-11-23",
					startMinute: 480,
					endMinute: 540
				})
			)
			registry.set(
				ScheduleAtom.send,
				StudentScheduleEvents.SubmitEditorDialog({
					mode: "create",
					entryId: ScheduleEntryId.makeUnsafe("fifo-2"),
					recurrenceKind: "OneOffEntry",
					title: "FIFO 2",
					category: "exam_deadline",
					date: "2026-11-24",
					startMinute: 600,
					endMinute: 660
				})
			)

			const midAsync = await waitForAtomValue(
				registry,
				ScheduleAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					res.value.value.pendingWriteOps.length === 2
			)
			if (AsyncResult.isSuccess(midAsync)) {
				expect(midAsync.value.state.path).toBe("Syncing")
				expect(
					projectScheduleRange(
						midAsync.value.value.entries,
						midAsync.value.value.overrides,
						"2026-11-23",
						6
					).map((o) => o.title)
				).toEqual(["FIFO 1", "FIFO 2"])
			}

			await Effect.runPromise(Deferred.succeed(releaseFirst, undefined))

			const settled = await waitForAtomValue(
				registry,
				ScheduleAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					res.value.state.path === "Ready" &&
					res.value.value.syncStatus === "synced"
			)
			expect(AsyncResult.isSuccess(settled)).toBe(true)
			expect(harness.recordedRemoteOps.map((o) => o._tag)).toEqual([
				"syncGuestSchedule",
				"upsertEntry",
				"upsertEntry"
			])
		} finally {
			unmount()
			registry.dispose()
		}
	})

	it("handles AttachSignedInUser during Hydrating, DetachSignedInUser mid-sync isolation, queued-failure local flush, StepAnchorDate, and EditOccurrence recurring scope", async () => {
		const userId = UserId.makeUnsafe("user-race")
		const loadStarted = Deferred.makeUnsafe<void>()
		const releaseLoad = Deferred.makeUnsafe<void>()
		const syncStarted = Deferred.makeUnsafe<void>()
		const releaseSync = Deferred.makeUnsafe<void>()

		const localGuestEntry: ScheduleEntry = {
			_tag: "RecurringWeeklyEntry",
			entryId: ScheduleEntryId.makeUnsafe("guest-rec"),
			title: "Toán gốc",
			category: "school_class",
			subject: "math",
			daysOfWeek: [1],
			startMinute: 450,
			endMinute: 540,
			updatedAtEpochMs: 50
		}
		const cloudEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("cloud-secret"),
			title: "Cloud Secret",
			category: "meeting",
			date: "2026-11-24",
			startMinute: 600,
			endMinute: 660,
			updatedAtEpochMs: 100
		}

		const raceHarness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson({
				entries: [localGuestEntry],
				overrides: []
			}),
			initialCloudByUser: {
				[userId]: {
					entries: [cloudEntry],
					overrides: []
				}
			},
			onLoadStart: () =>
				Effect.gen(function*() {
					yield* Deferred.succeed(loadStarted, undefined)
					yield* Deferred.await(releaseLoad)
				}),
			onRemoteStart: (op) =>
				op._tag === "syncGuestSchedule"
					? Effect.gen(function*() {
							yield* Deferred.succeed(syncStarted, undefined)
							yield* Deferred.await(releaseSync)
						})
					: Effect.void
		})

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* Deferred.await(loadStarted)

					// Sign in while still Hydrating
					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					yield* Deferred.succeed(releaseLoad, undefined)

					// Wait for SyncGuestSchedule to start, then sign out mid-flight
					yield* Deferred.await(syncStarted)
					yield* ref.send(StudentScheduleEvents.DetachSignedInUser())
					yield* Deferred.succeed(releaseSync, undefined)

					const settledAfterRace = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.activeUserId === null &&
							raceHarness.getClearLocalCalls() >= 1
					)
					// Old user's cloud data must NEVER leak into guest memory after DetachSignedInUser
					expect(settledAfterRace.state.value.activeUserId).toBeNull()
					expect(settledAfterRace.state.value.syncStatus).toBe("guest_local")
					expect(settledAfterRace.state.value.entries).toEqual([])
					expect(raceHarness.getLocalRaw()).toBeNull()

					// StepAnchorDate steps 7 days in week mode and 1 day in day mode
					yield* ref.send(StudentScheduleEvents.StepAnchorDate({ direction: 1 }))
					expect(
						(
							yield* Machine.waitFor(
								ref,
								(snap) =>
									snap.status === "active" &&
									snap.state.value.anchorDate === "2026-11-30"
							)
						).state.value.anchorDate
					).toBe("2026-11-30")
					yield* ref.send(StudentScheduleEvents.SetViewMode({ viewMode: "day" }))
					yield* ref.send(StudentScheduleEvents.StepAnchorDate({ direction: -1 }))
					expect(
						(
							yield* Machine.waitFor(
								ref,
								(snap) =>
									snap.status === "active" &&
									snap.state.value.anchorDate === "2026-11-29"
							)
						).state.value.anchorDate
					).toBe("2026-11-29")

					// Create recurring entry, open edit dialog, submit edit, resolve only_this_date
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("edit-rec"),
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lí thuyết",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 450,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)

					yield* ref.send(
						StudentScheduleEvents.OpenEditOccurrenceDialog({
							sourceEntryId: ScheduleEntryId.makeUnsafe("edit-rec"),
							occurrenceDate: "2026-11-23"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId: ScheduleEntryId.makeUnsafe("edit-rec"),
							occurrenceDate: "2026-11-23",
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lí thuyết (Ôn tập)",
							category: "school_class",
							locationOrLink: "Phòng 404",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 480,
							endMinute: 570
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					const afterEditOne = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.overrides.length === 1
					)
					expect(afterEditOne.state.value.overrides).toHaveLength(1)
					expect(afterEditOne.state.value.overrides[0]).toMatchObject({
						_tag: "RescheduledOccurrence",
						occurrenceDate: "2026-11-23",
						patchedTitle: "Lí thuyết (Ôn tập)",
						patchedLocationOrLink: "Phòng 404",
						replacementStartMinute: 480,
						replacementEndMinute: 570
					})
				})
			).pipe(Effect.provide(raceHarness.layer))
		)
	})

	it("deletes all server overrides when converting signed-in RecurringWeeklyEntry to OneOffEntry via every_week and preserves Undo/Redo symmetry", async () => {
		const userId = UserId.makeUnsafe("user-recurring-to-oneoff")
		const entryId = ScheduleEntryId.makeUnsafe("rec-to-oneoff")
		const harness = createMockSchedulePersistenceHarness()

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)

					// 1. Create a signed-in RecurringWeeklyEntry on Mon & Wed
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId,
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Vật lí tuần",
							category: "school_class",
							subject: "physics",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 450,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 1
					)

					// 2. Add CancelledOccurrence on 2026-11-23 via only_this_date
					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.overrides.length === 1
					)

					// 3. Add RescheduledOccurrence on 2026-11-25 via only_this_date
					yield* ref.send(
						StudentScheduleEvents.MoveOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-25",
							targetDate: "2026-11-26",
							targetStartMinute: 600,
							targetEndMinute: 690
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					const withBothOverrides = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.overrides.length === 2
					)
					expect(
						withBothOverrides.state.value.overrides.map((o) => o._tag)
					).toEqual(["CancelledOccurrence", "RescheduledOccurrence"])
					expect(harness.getCloudSnapshot(userId).overrides).toHaveLength(2)

					// 4. Convert RecurringWeeklyEntry -> OneOffEntry via "every_week"
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId,
							occurrenceDate: "2026-11-25",
							recurrenceKind: "OneOffEntry",
							title: "Vật lí chuyên đề",
							category: "study_block",
							subject: "physics",
							date: "2026-11-25",
							startMinute: 480,
							endMinute: 570
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "every_week"
						})
					)
					const afterConvert = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries[0]?._tag === "OneOffEntry"
					)

					expect(afterConvert.state.value.entries).toHaveLength(1)
					expect(afterConvert.state.value.entries[0]).toMatchObject({
						_tag: "OneOffEntry",
						entryId,
						title: "Vật lí chuyên đề",
						date: "2026-11-25",
						startMinute: 480,
						endMinute: 570
					})
					expect(afterConvert.state.value.overrides).toEqual([])
					expect(harness.getCloudSnapshot(userId).entries).toHaveLength(1)
					expect(harness.getCloudSnapshot(userId).entries[0]?._tag).toBe(
						"OneOffEntry"
					)
					expect(harness.getCloudSnapshot(userId).overrides).toEqual([])
					expect(harness.recordedRemoteOps.slice(-3).map((op) => op._tag)).toEqual(
						["deleteOverride", "deleteOverride", "upsertEntry"]
					)

					// 5. Undo restores RecurringWeeklyEntry + both overrides on local & cloud via replaceSchedule
					yield* ref.send(StudentScheduleEvents.Undo())
					const afterUndo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries[0]?._tag === "RecurringWeeklyEntry"
					)
					expect(afterUndo.state.value.overrides).toHaveLength(2)
					expect(harness.getCloudSnapshot(userId).entries[0]?._tag).toBe(
						"RecurringWeeklyEntry"
					)
					expect(harness.getCloudSnapshot(userId).overrides).toHaveLength(2)
					expect(harness.recordedRemoteOps[harness.recordedRemoteOps.length - 1]?._tag).toBe(
						"replaceSchedule"
					)

					// 6. Redo restores OneOffEntry + overrides: [] on local & cloud via replaceSchedule
					yield* ref.send(StudentScheduleEvents.Redo())
					const afterRedo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries[0]?._tag === "OneOffEntry"
					)
					expect(afterRedo.state.value.overrides).toEqual([])
					expect(harness.getCloudSnapshot(userId).entries[0]?._tag).toBe(
						"OneOffEntry"
					)
					expect(harness.getCloudSnapshot(userId).overrides).toEqual([])
					expect(harness.recordedRemoteOps[harness.recordedRemoteOps.length - 1]?._tag).toBe(
						"replaceSchedule"
					)
				})
			).pipe(Effect.provide(harness.layer))
		)
	})

	it("retains cloud entries and overrides when AttachSignedInUser occurs mid-burst of local writes", async () => {
		const userId = UserId.makeUnsafe("user-mid-burst")
		const cloudEntry: ScheduleEntry = {
			_tag: "RecurringWeeklyEntry",
			entryId: ScheduleEntryId.makeUnsafe("cloud-preexisting"),
			title: "Lớp trên mây",
			category: "school_class",
			subject: "math",
			daysOfWeek: [1, 3],
			startMinute: 450,
			endMinute: 540,
			updatedAtEpochMs: 1_000
		}
		const cloudOverride: CancelledOccurrence = {
			_tag: "CancelledOccurrence",
			overrideId: ScheduleOverrideId.makeUnsafe("cloud-preexisting-ovr"),
			entryId: cloudEntry.entryId,
			occurrenceDate: "2026-11-23",
			updatedAtEpochMs: 1_000
		}
		const baseHarness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[userId]: {
					entries: [cloudEntry],
					overrides: [cloudOverride]
				}
			}
		})

		const firstSaveStarted = Deferred.makeUnsafe<void>()
		const releaseFirstSave = Deferred.makeUnsafe<void>()
		let saveCount = 0
		const wrappedLayer = Layer.succeed(SchedulePersistenceService, {
			...baseHarness.service,
			saveLocalSnapshot: (snapshot) =>
				Effect.gen(function*() {
					saveCount += 1
					if (saveCount === 1) {
						yield* Deferred.succeed(firstSaveStarted, undefined)
						yield* Deferred.await(releaseFirstSave)
					}
					yield* baseHarness.service.saveLocalSnapshot(snapshot)
				})
		})

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					for (let i = 1; i <= 30; i += 1) {
						yield* ref.send(
							StudentScheduleEvents.SubmitEditorDialog({
								mode: "create",
								entryId: ScheduleEntryId.makeUnsafe(`g-${i}`),
								recurrenceKind: "OneOffEntry",
								title: `Guest ${i}`,
								category: "study_block",
								date: "2026-11-24",
								startMinute: 480,
								endMinute: 540
							})
						)
					}
					yield* Deferred.await(firstSaveStarted)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					for (let i = 31; i <= 60; i += 1) {
						yield* ref.send(
							StudentScheduleEvents.SubmitEditorDialog({
								mode: "create",
								entryId: ScheduleEntryId.makeUnsafe(`g-${i}`),
								recurrenceKind: "OneOffEntry",
								title: `Guest ${i}`,
								category: "study_block",
								date: "2026-11-25",
								startMinute: 600,
								endMinute: 660
							})
						)
					}
					yield* Deferred.succeed(releaseFirstSave, undefined)

					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					return settled.state
				})
			).pipe(Effect.provide(wrappedLayer))
		)

		expect(finalState.value.entries).toHaveLength(61)
		expect(
			finalState.value.entries.some((e) => e.entryId === "cloud-preexisting")
		).toBe(true)
		expect(finalState.value.overrides).toEqual([cloudOverride])
		expect(baseHarness.getLocalSnapshot().entries).toHaveLength(61)
		expect(
			baseHarness
				.getLocalSnapshot()
				.entries.some((e) => e.entryId === "cloud-preexisting")
		).toBe(true)
		expect(baseHarness.getLocalSnapshot().overrides).toEqual([cloudOverride])
		expect(baseHarness.getCloudSnapshot(userId).entries).toHaveLength(61)
		expect(
			baseHarness
				.getCloudSnapshot(userId)
				.entries.some((e) => e.entryId === "cloud-preexisting")
		).toBe(true)
		expect(baseHarness.getCloudSnapshot(userId).overrides).toEqual([
			cloudOverride
		])
	}, 15_000)

	it("preserves cloud entries and does not resurrect in-flight deletions when edits and deletes arrive while SyncGuestSchedule is running", async () => {
		const userId = UserId.makeUnsafe("user-inflight-reconcile")
		const syncStarted = Deferred.makeUnsafe<void>()
		const releaseSync = Deferred.makeUnsafe<void>()

		const cloudKeep: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("cloud-keep-me"),
			title: "Cloud Keep",
			category: "meeting",
			date: "2026-11-26",
			startMinute: 720,
			endMinute: 780,
			updatedAtEpochMs: 500
		}
		const guestKeep: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("guest-keep-me"),
			title: "Guest Keep",
			category: "study_block",
			date: "2026-11-24",
			startMinute: 480,
			endMinute: 540,
			updatedAtEpochMs: 10
		}
		const guestDelete: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("guest-delete-me"),
			title: "Guest Delete",
			category: "study_block",
			date: "2026-11-25",
			startMinute: 540,
			endMinute: 600,
			updatedAtEpochMs: 11
		}

		const harness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson({
				entries: [guestKeep, guestDelete],
				overrides: []
			}),
			initialCloudByUser: {
				[userId]: { entries: [cloudKeep], overrides: [] }
			},
			onRemoteStart: (op) =>
				op._tag === "syncGuestSchedule"
					? Effect.gen(function*() {
							yield* Deferred.succeed(syncStarted, undefined)
							yield* Deferred.await(releaseSync)
						})
					: Effect.void
		})

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					yield* Deferred.await(syncStarted)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("edit-during-sync"),
							recurrenceKind: "OneOffEntry",
							title: "Edit During Sync",
							category: "extra_class",
							date: "2026-11-27",
							startMinute: 600,
							endMinute: 660
						})
					)
					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: guestDelete.entryId,
							occurrenceDate: "2026-11-25"
						})
					)

					yield* Deferred.succeed(releaseSync, undefined)

					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					return settled.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		const expectedIds = ["cloud-keep-me", "edit-during-sync", "guest-keep-me"]
		expect(finalState.value.entries.map((e) => e.entryId).sort()).toEqual(
			expectedIds
		)
		expect(
			harness
				.getLocalSnapshot()
				.entries.map((e) => e.entryId)
				.sort()
		).toEqual(expectedIds)
		expect(
			harness
				.getCloudSnapshot(userId)
				.entries.map((e) => e.entryId)
				.sort()
		).toEqual(expectedIds)
	})

	it("isolates cross-user state when DetachSignedInUser and AttachSignedInUser(user2) fire while user1 SyncGuestSchedule is in-flight", async () => {
		const user1 = UserId.makeUnsafe("user-one-secret")
		const user2 = UserId.makeUnsafe("user-two-clean")
		const user1SyncStarted = Deferred.makeUnsafe<void>()
		const releaseUser1Sync = Deferred.makeUnsafe<void>()

		const user1Entry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("user1-secret"),
			title: "Secret 1",
			category: "meeting",
			date: "2026-11-24",
			startMinute: 480,
			endMinute: 540,
			updatedAtEpochMs: 500
		}
		const user2Entry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("user2-only"),
			title: "User 2 Only",
			category: "study_block",
			date: "2026-11-25",
			startMinute: 600,
			endMinute: 660,
			updatedAtEpochMs: 500
		}

		const harness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[user1]: { entries: [user1Entry], overrides: [] },
				[user2]: { entries: [user2Entry], overrides: [] }
			},
			onRemoteStart: (op) =>
				op._tag === "syncGuestSchedule" && op.userId === user1
					? Effect.gen(function*() {
							yield* Deferred.succeed(user1SyncStarted, undefined)
							yield* Deferred.await(releaseUser1Sync)
						})
					: Effect.void
		})

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user1 })
					)
					yield* Deferred.await(user1SyncStarted)

					yield* ref.send(StudentScheduleEvents.DetachSignedInUser())
					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user2 })
					)
					yield* Deferred.succeed(releaseUser1Sync, undefined)

					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.activeUserId === user2
					)
					return settled.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(finalState.value.entries.map((e) => e.entryId)).toEqual(["user2-only"])
		expect(harness.getLocalSnapshot().entries.map((e) => e.entryId)).toEqual([
			"user2-only"
		])
		expect(harness.getCloudSnapshot(user2).entries.map((e) => e.entryId)).toEqual([
			"user2-only"
		])
	})

	it("escalates subsequent signed-in edits made while sync_error to ReplaceSchedule so cloud converges before marking synced", async () => {
		const userId = UserId.makeUnsafe("user-sync-error-escalation")
		const entryId = ScheduleEntryId.makeUnsafe("rec-err")
		let failUpsertOnce = true

		const harness = createMockSchedulePersistenceHarness({
			onRemoteStart: (op) => {
				if (op._tag === "upsertEntry" && op.entry._tag === "OneOffEntry" && failUpsertOnce) {
					failUpsertOnce = false
					return Effect.fail(
						new ScheduleSyncError({
							operation: "upsertEntry",
							message: "Simulated mid-queue failure"
						})
					)
				}
				return Effect.void
			}
		})

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId,
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lớp gốc",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 450,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 1
					)

					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.overrides.length === 1
					)

					// Convert RecurringWeeklyEntry -> OneOffEntry via every_week:
					// DeleteOverride succeeds on cloud, UpsertEntry fails -> sync_error
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId,
							occurrenceDate: "2026-11-25",
							recurrenceKind: "OneOffEntry",
							title: "Đã chuyển OneOff",
							category: "study_block",
							date: "2026-11-25",
							startMinute: 480,
							endMinute: 570
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "every_week"
						})
					)
					const afterMidFailure = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error"
					)
					expect(afterMidFailure.state.value.entries[0]?._tag).toBe("OneOffEntry")
					expect(harness.getCloudSnapshot(userId).entries[0]?._tag).toBe(
						"RecurringWeeklyEntry"
					)
					expect(harness.getCloudSnapshot(userId).overrides).toEqual([])

					// Unrelated edit while still offline must fail back to sync_error
					const remoteCountBeforeOfflineEdit = harness.recordedRemoteOps.length
					harness.setAlwaysFail(true)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("unrelated-offline"),
							recurrenceKind: "OneOffEntry",
							title: "Offline Edit",
							category: "meeting",
							date: "2026-11-26",
							startMinute: 600,
							endMinute: 660
						})
					)
					const afterOfflineEdit = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error" &&
							snap.state.value.entries.some(
								(e) => e.entryId === "unrelated-offline"
							)
					)
					expect(afterOfflineEdit.state.value.syncStatus).toBe("sync_error")
					expect(harness.recordedRemoteOps).toHaveLength(
						remoteCountBeforeOfflineEdit
					)

					// Reconnect and make another edit -> escalates to ReplaceSchedule and converges
					harness.setAlwaysFail(false)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("unrelated-online"),
							recurrenceKind: "OneOffEntry",
							title: "Online Edit",
							category: "study_block",
							date: "2026-11-27",
							startMinute: 720,
							endMinute: 780
						})
					)
					const converged = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					return converged.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(finalState.value.lastSyncError).toBeNull()
		expect(
			harness.recordedRemoteOps[harness.recordedRemoteOps.length - 1]?._tag
		).toBe("replaceSchedule")
		const cloudSnap = harness.getCloudSnapshot(userId)
		expect(cloudSnap.overrides).toEqual([])
		expect(cloudSnap.entries.find((e) => e.entryId === entryId)?._tag).toBe(
			"OneOffEntry"
		)
		expect(
			cloudSnap.entries.map((e) => e.entryId).sort()
		).toEqual(["rec-err", "unrelated-offline", "unrelated-online"])
	})

	it("splits RecurringWeeklyEntry edited to OneOffEntry with only_this_date into CancelledOccurrence + new OneOffEntry with Undo/Redo symmetry", async () => {
		const userId = UserId.makeUnsafe("user-split-oneoff")
		const entryId = ScheduleEntryId.makeUnsafe("rec-split")
		const harness = createMockSchedulePersistenceHarness()

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId,
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Vật lí tuần",
							category: "school_class",
							subject: "physics",
							daysOfWeek: [1, 3],
							date: "2026-11-23",
							startMinute: 450,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 1
					)

					yield* ref.send(
						StudentScheduleEvents.OpenEditOccurrenceDialog({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId,
							occurrenceDate: "2026-11-23",
							recurrenceKind: "OneOffEntry",
							title: "Single Math Session",
							category: "study_block",
							subject: "math",
							teacherOrHost: "Thầy An",
							locationOrLink: "Phòng 202",
							date: "2026-11-24",
							startMinute: 600,
							endMinute: 690
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)

					const afterSplit = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 2
					)
					expect(afterSplit.state.value.entries).toHaveLength(2)
					const parent = afterSplit.state.value.entries.find(
						(e) => e.entryId === entryId
					)
					const splitEntry = afterSplit.state.value.entries.find(
						(e) => e.entryId !== entryId
					)
					expect(parent).toMatchObject({
						_tag: "RecurringWeeklyEntry",
						category: "school_class",
						subject: "physics"
					})
					expect(splitEntry).toMatchObject({
						_tag: "OneOffEntry",
						title: "Single Math Session",
						category: "study_block",
						subject: "math",
						teacherOrHost: "Thầy An",
						locationOrLink: "Phòng 202",
						date: "2026-11-24",
						startMinute: 600,
						endMinute: 690
					})
					expect(afterSplit.state.value.overrides).toHaveLength(1)
					expect(afterSplit.state.value.overrides[0]).toMatchObject({
						_tag: "CancelledOccurrence",
						entryId,
						occurrenceDate: "2026-11-23"
					})

					const projected = projectScheduleRange(
						afterSplit.state.value.entries,
						afterSplit.state.value.overrides,
						"2026-11-23",
						6
					)
					expect(projected.map((o) => [o.date, o.title])).toEqual([
						["2026-11-24", "Single Math Session"],
						["2026-11-25", "Vật lí tuần"]
					])
					expect(harness.getCloudSnapshot(userId).entries).toHaveLength(2)
					expect(harness.getCloudSnapshot(userId).overrides).toHaveLength(1)

					// Undo restores single RecurringWeeklyEntry and zero overrides locally and on cloud
					yield* ref.send(StudentScheduleEvents.Undo())
					const afterUndo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 1
					)
					expect(afterUndo.state.value.overrides).toEqual([])
					expect(harness.getCloudSnapshot(userId).entries).toHaveLength(1)
					expect(harness.getCloudSnapshot(userId).overrides).toEqual([])

					// Redo restores split state locally and on cloud
					yield* ref.send(StudentScheduleEvents.Redo())
					const afterRedo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 2
					)
					expect(afterRedo.state.value.overrides).toHaveLength(1)
					expect(harness.getCloudSnapshot(userId).entries).toHaveLength(2)
					expect(harness.getCloudSnapshot(userId).overrides).toHaveLength(1)
				})
			).pipe(Effect.provide(harness.layer))
		)
	})

	it("drains ClearLocal and user2 SyncGuestSchedule cleanly when user1 in-flight RPC fails after DetachSignedInUser + AttachSignedInUser(user2)", async () => {
		const user1 = UserId.makeUnsafe("user-one-failing")
		const user2 = UserId.makeUnsafe("user-two-preserved")
		const user1SyncStarted = Deferred.makeUnsafe<void>()
		const releaseUser1Sync = Deferred.makeUnsafe<void>()

		const user2CloudEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("u2-important-cloud-class"),
			title: "Lớp quan trọng của User 2",
			category: "school_class",
			date: "2026-11-25",
			startMinute: 600,
			endMinute: 690,
			updatedAtEpochMs: 500
		}

		const harness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[user2]: { entries: [user2CloudEntry], overrides: [] }
			},
			onRemoteStart: (op) =>
				op._tag === "syncGuestSchedule" && op.userId === user1
					? Effect.gen(function*() {
							yield* Deferred.succeed(user1SyncStarted, undefined)
							yield* Deferred.await(releaseUser1Sync)
							return yield* new ScheduleSyncError({
								operation: "syncGuestSchedule",
								message: "User1 network failed"
							})
						})
					: Effect.void
		})

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user1 })
					)
					yield* Deferred.await(user1SyncStarted)

					yield* ref.send(StudentScheduleEvents.DetachSignedInUser())
					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user2 })
					)
					yield* Deferred.succeed(releaseUser1Sync, undefined)

					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.activeUserId === user2 &&
							snap.state.value.syncStatus === "synced"
					)
					return settled.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(finalState.value.activeUserId).toBe(user2)
		expect(finalState.value.syncStatus).toBe("synced")
		expect(finalState.value.lastSyncError).toBeNull()
		expect(finalState.value.entries.map((e) => e.entryId)).toEqual([
			"u2-important-cloud-class"
		])
		expect(harness.getClearLocalCalls()).toBeGreaterThanOrEqual(1)
		expect(harness.getLocalSnapshot().entries.map((e) => e.entryId)).toEqual([
			"u2-important-cloud-class"
		])
		expect(
			harness.getCloudSnapshot(user2).entries.map((e) => e.entryId)
		).toEqual(["u2-important-cloud-class"])
	})

	it("rejects inverted effectiveFrom/effectiveUntil and whitespace IDs/titles at guard and event boundaries without StudentScheduleRoot state decode errors", async () => {
		const harness = createMockSchedulePersistenceHarness()

		expect(() =>
			Schema.decodeUnknownSync(PendingRecurringScopeAction)({
				_tag: "EditOccurrence",
				entryId: "rec-1",
				occurrenceDate: "2026-11-23",
				recurrenceKind: "RecurringWeeklyEntry",
				title: "Hợp lệ",
				category: "school_class",
				date: "2026-11-23",
				daysOfWeek: [1],
				effectiveFrom: "2026-12-31",
				effectiveUntil: "2026-01-01",
				startMinute: 450,
				endMinute: 540
			})
		).toThrow()

		expect(() =>
			Schema.decodeUnknownSync(PendingRecurringScopeAction)({
				_tag: "DeleteOccurrence",
				entryId: "   ",
				occurrenceDate: "2026-11-23"
			})
		).toThrow()

		// 1. Live machine guard rejects inverted effectiveFrom > effectiveUntil cleanly without crashing the fiber
		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("bad-dates"),
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lịch sai ngày",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1],
							effectiveFrom: "2026-12-31",
							effectiveUntil: "2026-01-01",
							startMinute: 450,
							endMinute: 540
						})
					)
					const afterInvertedCreate = yield* ref.snapshot
					expect(afterInvertedCreate.status).toBe("active")
					if (afterInvertedCreate.status === "active") {
						expect(afterInvertedCreate.state.value.entries).toEqual([])
					}

					// Machine fiber remains alive and accepts valid recurring entry
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("valid-after-bad"),
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lịch hợp lệ",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1],
							effectiveFrom: "2026-09-01",
							effectiveUntil: "2026-12-31",
							startMinute: 450,
							endMinute: 540
						})
					)

					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)
					expect(settled.state.value.entries[0]?.entryId).toBe(
						"valid-after-bad"
					)

					// Edit with inverted effectiveFrom > effectiveUntil is also rejected cleanly by guard
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId: ScheduleEntryId.makeUnsafe("valid-after-bad"),
							occurrenceDate: "2026-11-23",
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lịch sửa sai ngày",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1],
							effectiveFrom: "2026-12-31",
							effectiveUntil: "2026-01-01",
							startMinute: 450,
							endMinute: 540
						})
					)
					const afterInvertedEdit = yield* ref.snapshot
					expect(afterInvertedEdit.status).toBe("active")
					if (afterInvertedEdit.status === "active") {
						expect(afterInvertedEdit.state.value.pendingRecurringScope).toBeNull()
					}
				})
			).pipe(Effect.provide(harness.layer))
		)

		// 2. Event boundary rejects whitespace IDs/titles at boundary="event" (never boundary="state")
		const invalidEvents = [
			StudentScheduleEvents.SubmitEditorDialog({
				mode: "create",
				entryId: ScheduleEntryId.makeUnsafe("   "),
				recurrenceKind: "OneOffEntry",
				title: "Hợp lệ",
				category: "study_block",
				date: "2026-11-24",
				startMinute: 480,
				endMinute: 540
			}),
			StudentScheduleEvents.AttachSignedInUser({
				userId: UserId.makeUnsafe("   ")
			}),
			StudentScheduleEvents.SubmitEditorDialog({
				mode: "create",
				recurrenceKind: "OneOffEntry",
				title: "   ",
				category: "study_block",
				date: "2026-11-24",
				startMinute: 480,
				endMinute: 540
			}),
			StudentScheduleEvents.ResolveRecurringScope({
				choice: "only_this_date",
				overrideId: ScheduleOverrideId.makeUnsafe("   ")
			})
		] as const

		for (const badEvent of invalidEvents) {
			const joinExit = await Effect.runPromise(
				Effect.scoped(
					Effect.gen(function*() {
						const ref = yield* Machine.start(StudentScheduleMachine)
						yield* waitForReady(ref)
						yield* ref.send(badEvent)
						return yield* Effect.exit(ref.join)
					})
				).pipe(Effect.provide(harness.layer))
			)
			expect(Exit.isFailure(joinExit)).toBe(true)
			if (Exit.isFailure(joinExit)) {
				const err = Cause.squash(joinExit.cause) as {
					readonly _tag?: string
					readonly boundary?: string
				}
				expect(err._tag).toBe("MachineSchemaDecodeError")
				expect(err.boundary).toBe("event")
			}
		}
	})

	it("never dispatches ReplaceSchedule via RetrySync, finalizeSignedInOps, Undo, or Redo before initial cloud sync completes, preserving pre-existing cloud entries", async () => {
		const user2 = UserId.makeUnsafe("user-two-initial-fail")
		const u2CloudEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("u2-important-cloud-class"),
			title: "Lớp quan trọng trên mây",
			category: "school_class",
			date: "2026-11-25",
			startMinute: 600,
			endMinute: 690,
			updatedAtEpochMs: 500
		}

		// 1. Direct Attach(user2) fails -> offline edit -> Undo/Redo while sync_error -> RetrySync
		const attemptedDirectOps: Array<RecordedRemoteOp> = []
		let failDirectSync = true
		const directHarness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[user2]: { entries: [u2CloudEntry], overrides: [] }
			},
			onRemoteStart: (op) => {
				attemptedDirectOps.push(op)
				if (failDirectSync) {
					return Effect.fail(
						new ScheduleSyncError({
							operation: op._tag,
							message: "Initial network failure"
						})
					)
				}
				return Effect.void
			}
		})

		const directResult = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user2 })
					)
					const afterInitialFail = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error"
					)
					expect(afterInitialFail.state.value.hasCompletedInitialCloudSync).toBe(
						false
					)
					expect(afterInitialFail.state.value.entries).toEqual([])

					// Offline edit while sync_error (before initial sync)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("u2-offline-1"),
							recurrenceKind: "OneOffEntry",
							title: "Offline Block 1",
							category: "study_block",
							date: "2026-11-26",
							startMinute: 720,
							endMinute: 780
						})
					)
					const afterOfflineCreate = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error" &&
							snap.state.value.entries.length === 1
					)
					expect(
						afterOfflineCreate.state.value.hasCompletedInitialCloudSync
					).toBe(false)

					// Undo & Redo before initial sync completes must emit SyncGuestSchedule, NEVER ReplaceSchedule
					yield* ref.send(StudentScheduleEvents.Undo())
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error" &&
							snap.state.value.entries.length === 0
					)
					yield* ref.send(StudentScheduleEvents.Redo())
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error" &&
							snap.state.value.entries.length === 1
					)
					expect(attemptedDirectOps.map((o) => o._tag)).toEqual([
						"syncGuestSchedule",
						"syncGuestSchedule",
						"syncGuestSchedule",
						"syncGuestSchedule"
					])

					// RetrySync before initial sync completes must dispatch SyncGuestSchedule and preserve cloud entries
					failDirectSync = false
					yield* ref.send(StudentScheduleEvents.RetrySync())
					const afterRetry = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					expect(afterRetry.state.value.hasCompletedInitialCloudSync).toBe(true)
					expect(
						afterRetry.state.value.entries.map((e) => e.entryId).sort()
					).toEqual(["u2-important-cloud-class", "u2-offline-1"])

					// Create entry AFTER initial sync completes, then Undo (fails) + RetrySync uses ReplaceSchedule
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("u2-post-sync"),
							recurrenceKind: "OneOffEntry",
							title: "Post Sync Block",
							category: "study_block",
							date: "2026-11-27",
							startMinute: 840,
							endMinute: 900
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 3
					)

					failDirectSync = true
					yield* ref.send(StudentScheduleEvents.Undo())
					const afterPostSyncUndoFail = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error"
					)
					expect(
						afterPostSyncUndoFail.state.value.hasCompletedInitialCloudSync
					).toBe(true)

					failDirectSync = false
					yield* ref.send(StudentScheduleEvents.RetrySync())
					const afterPostSyncRetry = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					return afterPostSyncRetry.state
				})
			).pipe(Effect.provide(directHarness.layer))
		)

		expect(attemptedDirectOps.slice(0, 5).map((o) => o._tag)).toEqual([
			"syncGuestSchedule",
			"syncGuestSchedule",
			"syncGuestSchedule",
			"syncGuestSchedule",
			"syncGuestSchedule"
		])
		expect(attemptedDirectOps.slice(5).map((o) => o._tag)).toEqual([
			"upsertEntry",
			"replaceSchedule",
			"replaceSchedule"
		])
		expect(directResult.value.entries.map((e) => e.entryId).sort()).toEqual([
			"u2-important-cloud-class",
			"u2-offline-1"
		])
		expect(
			directHarness
				.getCloudSnapshot(user2)
				.entries.map((e) => e.entryId)
				.sort()
		).toEqual(["u2-important-cloud-class", "u2-offline-1"])

		// 2. Cross-user Attach(u1) -> Detach + Attach(u2) -> u1 fails -> ClearLocal -> SyncGuestSchedule(u2) fails -> offline edit + online edit escalation (finalizeSignedInOps)
		const user1 = UserId.makeUnsafe("user-one-fail-switch")
		const u1Started = Deferred.makeUnsafe<void>()
		const releaseU1 = Deferred.makeUnsafe<void>()
		const attemptedCrossOps: Array<RecordedRemoteOp> = []
		let failU2SyncCount = 2

		const crossHarness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[user2]: { entries: [u2CloudEntry], overrides: [] }
			},
			onRemoteStart: (op) => {
				attemptedCrossOps.push(op)
				if (op._tag === "syncGuestSchedule" && op.userId === user1) {
					return Effect.gen(function*() {
						yield* Deferred.succeed(u1Started, undefined)
						yield* Deferred.await(releaseU1)
						return yield* new ScheduleSyncError({
							operation: "syncGuestSchedule",
							message: "User1 failed"
						})
					})
				}
				if (op.userId === user2 && failU2SyncCount > 0) {
					failU2SyncCount -= 1
					return Effect.fail(
						new ScheduleSyncError({
							operation: op._tag,
							message: "User2 initial sync failed"
						})
					)
				}
				return Effect.void
			}
		})

		const crossFinal = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user1 })
					)
					yield* Deferred.await(u1Started)
					yield* ref.send(StudentScheduleEvents.DetachSignedInUser())
					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user2 })
					)
					yield* Deferred.succeed(releaseU1, undefined)

					const afterU2InitialFail = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.activeUserId === user2 &&
							snap.state.value.syncStatus === "sync_error"
					)
					expect(
						afterU2InitialFail.state.value.hasCompletedInitialCloudSync
					).toBe(false)

					// Offline edit while sync_error
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("u2-offline-new"),
							recurrenceKind: "OneOffEntry",
							title: "U2 Offline New",
							category: "study_block",
							date: "2026-11-26",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error" &&
							snap.state.value.entries.length === 1
					)

					// Online edit triggers finalizeSignedInOps -> must use SyncGuestSchedule (not ReplaceSchedule)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("u2-online-new"),
							recurrenceKind: "OneOffEntry",
							title: "U2 Online New",
							category: "meeting",
							date: "2026-11-27",
							startMinute: 600,
							endMinute: 660
						})
					)
					const converged = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					expect(converged.state.value.hasCompletedInitialCloudSync).toBe(true)
					return converged.state
				})
			).pipe(Effect.provide(crossHarness.layer))
		)

		expect(attemptedCrossOps.some((o) => o._tag === "replaceSchedule")).toBe(
			false
		)
		expect(crossFinal.value.entries.map((e) => e.entryId).sort()).toEqual([
			"u2-important-cloud-class",
			"u2-offline-new",
			"u2-online-new"
		])
		expect(
			crossHarness
				.getCloudSnapshot(user2)
				.entries.map((e) => e.entryId)
				.sort()
		).toEqual(["u2-important-cloud-class", "u2-offline-new", "u2-online-new"])

		// 3. Undo while network is UP after initial sync failed preserves cloud entries via SyncGuestSchedule
		let failOnceForUndoTest = true
		const undoRecoveryHarness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[user2]: { entries: [u2CloudEntry], overrides: [] }
			},
			onRemoteStart: () => {
				if (failOnceForUndoTest) {
					failOnceForUndoTest = false
					return Effect.fail(
						new ScheduleSyncError({
							operation: "syncGuestSchedule",
							message: "Initial fail"
						})
					)
				}
				return Effect.void
			}
		})

		const undoRecovered = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user2 })
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error"
					)

					undoRecoveryHarness.setAlwaysFail(true)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("u2-temp-offline"),
							recurrenceKind: "OneOffEntry",
							title: "Temp",
							category: "study_block",
							date: "2026-11-26",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error" &&
							snap.state.value.entries.length === 1
					)

					undoRecoveryHarness.setAlwaysFail(false)
					yield* ref.send(StudentScheduleEvents.Undo())
					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					return settled.state
				})
			).pipe(Effect.provide(undoRecoveryHarness.layer))
		)

		expect(undoRecoveryHarness.recordedRemoteOps.map((o) => o._tag)).toEqual([
			"syncGuestSchedule"
		])
		expect(undoRecovered.value.hasCompletedInitialCloudSync).toBe(true)
		expect(undoRecovered.value.entries.map((e) => e.entryId)).toEqual([
			"u2-important-cloud-class"
		])
		expect(
			undoRecoveryHarness.getCloudSnapshot(user2).entries.map((e) => e.entryId)
		).toEqual(["u2-important-cloud-class"])
	})

	it("defensively isolates cross-user state on direct AttachSignedInUser(user2) while activeUserId === user1 without DetachSignedInUser in Ready and mid-Syncing", async () => {
		const user1 = UserId.makeUnsafe("user-one-direct-switch")
		const user2 = UserId.makeUnsafe("user-two-direct-switch")

		const u1SecretEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("u1-secret"),
			title: "User 1 Secret",
			category: "meeting",
			date: "2026-11-24",
			startMinute: 480,
			endMinute: 540,
			updatedAtEpochMs: 500
		}
		const u2CloudEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("u2-cloud-only"),
			title: "User 2 Cloud Only",
			category: "study_block",
			date: "2026-11-25",
			startMinute: 600,
			endMinute: 690,
			updatedAtEpochMs: 500
		}

		// 1. Direct switch in Ready state (without DetachSignedInUser)
		const readyHarness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[user1]: { entries: [u1SecretEntry], overrides: [] },
				[user2]: { entries: [u2CloudEntry], overrides: [] }
			}
		})

		const readySwitched = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user1 })
					)
					const afterU1 = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.activeUserId === user1
					)
					expect(afterU1.state.value.entries.map((e) => e.entryId)).toEqual([
						"u1-secret"
					])
					expect(afterU1.state.value.hasCompletedInitialCloudSync).toBe(true)

					// Open a dialog and create an entry so undoStack is non-empty before cross-user attach
					yield* ref.send(
						StudentScheduleEvents.OpenCreateDialog({
							date: "2026-11-24",
							startMinute: 600,
							endMinute: 660
						})
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("u1-local-extra"),
							recurrenceKind: "OneOffEntry",
							title: "U1 Extra",
							category: "study_block",
							date: "2026-11-24",
							startMinute: 600,
							endMinute: 660
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 2
					)

					// Directly attach user2 without DetachSignedInUser
					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user2 })
					)
					const afterU2 = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.activeUserId === user2
					)
					return afterU2.state
				})
			).pipe(Effect.provide(readyHarness.layer))
		)

		expect(readySwitched.value.activeUserId).toBe(user2)
		expect(readySwitched.value.hasCompletedInitialCloudSync).toBe(true)
		expect(readySwitched.value.undoStack).toEqual([])
		expect(readySwitched.value.redoStack).toEqual([])
		expect(readySwitched.value.editorDialog).toEqual({ _tag: "Closed" })
		expect(readySwitched.value.pendingRecurringScope).toBeNull()
		expect(readySwitched.value.entries.map((e) => e.entryId)).toEqual([
			"u2-cloud-only"
		])
		expect(readyHarness.getClearLocalCalls()).toBeGreaterThanOrEqual(1)
		expect(readyHarness.getLocalSnapshot().entries.map((e) => e.entryId)).toEqual(
			["u2-cloud-only"]
		)
		expect(
			readyHarness.getCloudSnapshot(user2).entries.map((e) => e.entryId)
		).toEqual(["u2-cloud-only"])

		// 2. Direct switch mid-Syncing (in-flight user1 succeeds AND in-flight user1 fails)
		for (const shouldUser1Fail of [false, true] as const) {
			const u1SyncStarted = Deferred.makeUnsafe<void>()
			const releaseU1Sync = Deferred.makeUnsafe<void>()

			const midSyncHarness = createMockSchedulePersistenceHarness({
				initialCloudByUser: {
					[user1]: { entries: [u1SecretEntry], overrides: [] },
					[user2]: { entries: [u2CloudEntry], overrides: [] }
				},
				onRemoteStart: (op) =>
					op._tag === "syncGuestSchedule" && op.userId === user1
						? Effect.gen(function*() {
								yield* Deferred.succeed(u1SyncStarted, undefined)
								yield* Deferred.await(releaseU1Sync)
								if (shouldUser1Fail) {
									return yield* new ScheduleSyncError({
										operation: "syncGuestSchedule",
										message: "User1 mid-sync error"
									})
								}
							})
						: Effect.void
			})

			const midSwitched = await Effect.runPromise(
				Effect.scoped(
					Effect.gen(function*() {
						const ref = yield* Machine.start(StudentScheduleMachine)
						yield* waitForReady(ref)

						yield* ref.send(
							StudentScheduleEvents.AttachSignedInUser({ userId: user1 })
						)
						yield* Deferred.await(u1SyncStarted)

						// Direct Attach(user2) while user1 SyncGuestSchedule is still in-flight
						yield* ref.send(
							StudentScheduleEvents.AttachSignedInUser({ userId: user2 })
						)
						yield* Deferred.succeed(releaseU1Sync, undefined)

						const settled = yield* Machine.waitFor(
							ref,
							(snap) =>
								snap.status === "active" &&
								snap.state.state.path === "Ready" &&
								snap.state.value.activeUserId === user2 &&
								snap.state.value.syncStatus === "synced"
						)
						return settled.state
					})
				).pipe(Effect.provide(midSyncHarness.layer))
			)

			expect(midSwitched.value.hasCompletedInitialCloudSync).toBe(true)
			expect(midSwitched.value.lastSyncError).toBeNull()
			expect(midSwitched.value.entries.map((e) => e.entryId)).toEqual([
				"u2-cloud-only"
			])
			expect(midSyncHarness.getClearLocalCalls()).toBeGreaterThanOrEqual(1)
			expect(
				midSyncHarness.getLocalSnapshot().entries.map((e) => e.entryId)
			).toEqual(["u2-cloud-only"])
			expect(
				midSyncHarness.getCloudSnapshot(user2).entries.map((e) => e.entryId)
			).toEqual(["u2-cloud-only"])
		}
	})

	it("clears pre-initial-sync undoStack and redoStack when hasCompletedInitialCloudSync transitions false -> true so Undo/Redo never wipes cloud schedules (Probes E1/E2/E3)", async () => {
		const userId = UserId.makeUnsafe("user-e-probes")
		const cloudEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("u2-important-cloud-class"),
			title: "Lớp quan trọng trên mây",
			category: "school_class",
			date: "2026-11-25",
			startMinute: 600,
			endMinute: 690,
			updatedAtEpochMs: 500
		}

		// E1: Guest edit -> sign in -> SyncGuestSchedule -> Undo() (must not wipe cloud) + post-sync Undo works
		const e1Harness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[userId]: { entries: [cloudEntry], overrides: [] }
			}
		})
		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("guest-1"),
							recurrenceKind: "OneOffEntry",
							title: "Guest Block",
							category: "study_block",
							date: "2026-11-24",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.undoStack.length === 1
					)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					const afterSync = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					expect(afterSync.state.value.hasCompletedInitialCloudSync).toBe(true)
					expect(afterSync.state.value.undoStack).toEqual([])
					expect(afterSync.state.value.redoStack).toEqual([])

					// Pre-sync Undo() is now a no-op and never emits ReplaceSchedule
					yield* ref.send(StudentScheduleEvents.Undo())
					yield* ref.send(
						StudentScheduleEvents.SetViewMode({ viewMode: "day" })
					)
					const afterNoopUndo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.viewMode === "day"
					)
					expect(
						afterNoopUndo.state.value.entries.map((e) => e.entryId).sort()
					).toEqual(["guest-1", "u2-important-cloud-class"])
					expect(
						e1Harness.getCloudSnapshot(userId).entries.map((e) => e.entryId).sort()
					).toEqual(["guest-1", "u2-important-cloud-class"])
					expect(
						e1Harness.recordedRemoteOps.some((o) => o._tag === "replaceSchedule")
					).toBe(false)

					// Post-sync edit + Undo() still works normally and keeps cloudEntry
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("post-sync-1"),
							recurrenceKind: "OneOffEntry",
							title: "Post Sync",
							category: "meeting",
							date: "2026-11-26",
							startMinute: 720,
							endMinute: 780
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 3
					)
					yield* ref.send(StudentScheduleEvents.Undo())
					const afterPostUndo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 2
					)
					expect(
						afterPostUndo.state.value.entries.map((e) => e.entryId).sort()
					).toEqual(["guest-1", "u2-important-cloud-class"])
					expect(
						e1Harness.getCloudSnapshot(userId).entries.map((e) => e.entryId).sort()
					).toEqual(["guest-1", "u2-important-cloud-class"])
				})
			).pipe(Effect.provide(e1Harness.layer))
		)

		// E2: Initial sync fail -> offline edit -> RetrySync() -> Undo()
		const e2Harness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[userId]: { entries: [cloudEntry], overrides: [] }
			},
			failNextRemoteError: "Initial outage"
		})
		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error"
					)

					e2Harness.setAlwaysFail(true)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("u2-offline-1"),
							recurrenceKind: "OneOffEntry",
							title: "Offline 1",
							category: "study_block",
							date: "2026-11-26",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error" &&
							snap.state.value.undoStack.length === 1
					)

					e2Harness.setAlwaysFail(false)
					yield* ref.send(StudentScheduleEvents.RetrySync())
					const afterRetry = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					expect(afterRetry.state.value.undoStack).toEqual([])
					expect(afterRetry.state.value.redoStack).toEqual([])

					yield* ref.send(StudentScheduleEvents.Undo())
					yield* ref.send(
						StudentScheduleEvents.SetViewMode({ viewMode: "day" })
					)
					const afterUndo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.viewMode === "day"
					)
					expect(
						afterUndo.state.value.entries.map((e) => e.entryId).sort()
					).toEqual(["u2-important-cloud-class", "u2-offline-1"])
					expect(
						e2Harness.getCloudSnapshot(userId).entries.map((e) => e.entryId).sort()
					).toEqual(["u2-important-cloud-class", "u2-offline-1"])
				})
			).pipe(Effect.provide(e2Harness.layer))
		)

		// E3: Initial sync fail -> offline edit -> offline Undo() -> RetrySync() -> Redo()
		// plus initial sync fail -> offline edit -> online Undo() -> Redo()
		for (const onlineUndoBeforeRetry of [false, true] as const) {
			const e3Harness = createMockSchedulePersistenceHarness({
				initialCloudByUser: {
					[userId]: { entries: [cloudEntry], overrides: [] }
				},
				failNextRemoteError: "Initial outage"
			})
			await Effect.runPromise(
				Effect.scoped(
					Effect.gen(function*() {
						const ref = yield* Machine.start(StudentScheduleMachine)
						yield* waitForReady(ref)

						yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
						yield* Machine.waitFor(
							ref,
							(snap) =>
								snap.status === "active" &&
								snap.state.state.path === "Ready" &&
								snap.state.value.syncStatus === "sync_error"
						)

						e3Harness.setAlwaysFail(true)
						yield* ref.send(
							StudentScheduleEvents.SubmitEditorDialog({
								mode: "create",
								entryId: ScheduleEntryId.makeUnsafe("u2-offline-1"),
								recurrenceKind: "OneOffEntry",
								title: "Offline 1",
								category: "study_block",
								date: "2026-11-26",
								startMinute: 480,
								endMinute: 540
							})
						)
						yield* Machine.waitFor(
							ref,
							(snap) =>
								snap.status === "active" &&
								snap.state.state.path === "Ready" &&
								snap.state.value.syncStatus === "sync_error" &&
								snap.state.value.entries.length === 1
						)

						if (onlineUndoBeforeRetry) {
							e3Harness.setAlwaysFail(false)
						}
						yield* ref.send(StudentScheduleEvents.Undo())
						const afterUndo = yield* Machine.waitFor(
							ref,
							(snap) =>
								snap.status === "active" &&
								snap.state.state.path === "Ready" &&
								(onlineUndoBeforeRetry
									? snap.state.value.syncStatus === "synced"
									: snap.state.value.syncStatus === "sync_error" &&
										snap.state.value.entries.length === 0)
						)
						if (!onlineUndoBeforeRetry) {
							expect(afterUndo.state.value.redoStack).toHaveLength(1)
							e3Harness.setAlwaysFail(false)
							yield* ref.send(StudentScheduleEvents.RetrySync())
						}
						const afterSynced = yield* Machine.waitFor(
							ref,
							(snap) =>
								snap.status === "active" &&
								snap.state.state.path === "Ready" &&
								snap.state.value.syncStatus === "synced"
						)
						expect(afterSynced.state.value.undoStack).toEqual([])
						expect(afterSynced.state.value.redoStack).toEqual([])

						yield* ref.send(StudentScheduleEvents.Redo())
						yield* ref.send(
							StudentScheduleEvents.SetViewMode({ viewMode: "day" })
						)
						const afterRedo = yield* Machine.waitFor(
							ref,
							(snap) =>
								snap.status === "active" &&
								snap.state.state.path === "Ready" &&
								snap.state.value.viewMode === "day"
						)
						expect(
							afterRedo.state.value.entries.map((e) => e.entryId)
						).toEqual(["u2-important-cloud-class"])
						expect(
							e3Harness.getCloudSnapshot(userId).entries.map((e) => e.entryId)
						).toEqual(["u2-important-cloud-class"])
					})
				).pipe(Effect.provide(e3Harness.layer))
			)
		}
	})

	it("strips stale queued incremental ops on pre-sync Undo/Redo during ClearLocal and in-flight SyncGuestSchedule so undone entries are never written or resurrected (Probe C-Undo-During-Clear)", async () => {
		const user1 = UserId.makeUnsafe("user-1-clear-undo")
		const user2 = UserId.makeUnsafe("user-2-clear-undo")
		const u2CloudEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("u2-cloud-vital"),
			title: "Cloud Vital",
			category: "school_class",
			date: "2026-11-25",
			startMinute: 600,
			endMinute: 690,
			updatedAtEpochMs: 500
		}

		// 1. Create + immediate Undo() while ClearLocal is executing on cross-user switch
		const clearStarted = Deferred.makeUnsafe<void>()
		const releaseClear = Deferred.makeUnsafe<void>()
		const baseClearHarness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[user2]: { entries: [u2CloudEntry], overrides: [] }
			}
		})
		const clearLayer = Layer.succeed(SchedulePersistenceService, {
			...baseClearHarness.service,
			clearLocalSnapshot: () =>
				Effect.gen(function*() {
					yield* Deferred.succeed(clearStarted, undefined)
					yield* Deferred.await(releaseClear)
					yield* baseClearHarness.service.clearLocalSnapshot()
				})
		})

		const clearOutcome = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user1 })
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.activeUserId === user1
					)

					// Direct cross-user switch starts ClearLocal
					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user2 })
					)
					yield* Deferred.await(clearStarted)

					// Create entry and immediately Undo while ClearLocal is in flight
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("u2-during-clear-undone"),
							recurrenceKind: "OneOffEntry",
							title: "Undone During Clear",
							category: "study_block",
							date: "2026-11-26",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* ref.send(StudentScheduleEvents.Undo())
					yield* Deferred.succeed(releaseClear, undefined)

					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.activeUserId === user2 &&
							snap.state.value.syncStatus === "synced"
					)
					return settled.state
				})
			).pipe(Effect.provide(clearLayer))
		)

		expect(clearOutcome.value.entries.map((e) => e.entryId)).toEqual([
			"u2-cloud-vital"
		])
		expect(
			baseClearHarness.getCloudSnapshot(user2).entries.map((e) => e.entryId)
		).toEqual(["u2-cloud-vital"])
		expect(
			baseClearHarness.recordedRemoteOps.some((o) => o._tag === "upsertEntry")
		).toBe(false)

		// 2. Create + immediate Undo() while SyncGuestSchedule(user2) is already currentOp
		const u2SyncStarted = Deferred.makeUnsafe<void>()
		const releaseU2Sync = Deferred.makeUnsafe<void>()
		let blockedFirstSync = false
		const inFlightHarness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[user2]: { entries: [u2CloudEntry], overrides: [] }
			},
			onRemoteStart: (op) => {
				if (
					!blockedFirstSync &&
					op._tag === "syncGuestSchedule" &&
					op.userId === user2
				) {
					blockedFirstSync = true
					return Effect.gen(function*() {
						yield* Deferred.succeed(u2SyncStarted, undefined)
						yield* Deferred.await(releaseU2Sync)
					})
				}
				return Effect.void
			}
		})

		const inFlightOutcome = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: user2 })
					)
					yield* Deferred.await(u2SyncStarted)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: ScheduleEntryId.makeUnsafe("u2-during-sync-undone"),
							recurrenceKind: "OneOffEntry",
							title: "Undone During Sync",
							category: "study_block",
							date: "2026-11-26",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* ref.send(StudentScheduleEvents.Undo())
					yield* Deferred.succeed(releaseU2Sync, undefined)

					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					return settled.state
				})
			).pipe(Effect.provide(inFlightHarness.layer))
		)

		expect(inFlightOutcome.value.entries.map((e) => e.entryId)).toEqual([
			"u2-cloud-vital"
		])
		expect(
			inFlightHarness.getCloudSnapshot(user2).entries.map((e) => e.entryId)
		).toEqual(["u2-cloud-vital"])
		expect(
			inFlightHarness.recordedRemoteOps.some((o) => o._tag === "upsertEntry")
		).toBe(false)
	})

	it("dispatches ReplaceSchedule on same-user AttachSignedInUser during sync_error after initial cloud sync completes so locally deleted entries are not resurrected (PROBE_C_REATTACH_POST_SYNC_ERROR)", async () => {
		const userId = UserId.makeUnsafe("user-reattach-post-sync-error")
		const entryId = ScheduleEntryId.makeUnsafe("uc-keep-deleted")
		const cloudEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId,
			title: "Tạm xóa khi mất mạng",
			category: "study_block",
			date: "2026-11-25",
			startMinute: 600,
			endMinute: 690,
			updatedAtEpochMs: 500
		}

		const harness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[userId]: { entries: [cloudEntry], overrides: [] }
			}
		})

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					const afterSync = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					expect(afterSync.state.value.hasCompletedInitialCloudSync).toBe(true)
					expect(afterSync.state.value.entries).toHaveLength(1)

					// Delete fails due to network outage -> syncStatus === "sync_error"
					harness.setAlwaysFail(true)
					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-25"
						})
					)
					const afterDeleteFail = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "sync_error"
					)
					expect(afterDeleteFail.state.value.entries).toEqual([])
					expect(
						afterDeleteFail.state.value.hasCompletedInitialCloudSync
					).toBe(true)

					// Network returns and auth listener re-emits AttachSignedInUser(same userId)
					harness.setAlwaysFail(false)
					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					const afterReattach = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					return afterReattach.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(harness.recordedRemoteOps.map((o) => o._tag)).toEqual([
			"syncGuestSchedule",
			"replaceSchedule"
		])
		expect(finalState.value.entries).toEqual([])
		expect(harness.getCloudSnapshot(userId).entries).toEqual([])
	})

	it("allocates collision-free entry and override IDs across independent machine instances sharing global primary keys (PROBE_B_COLLISION)", async () => {
		const userA = UserId.makeUnsafe("user-pk-a")
		const userB = UserId.makeUnsafe("user-pk-b")

		// Shared Postgres-like PK store: rejects/ignores cross-user PK conflicts
		const globalEntries = new Map<
			ScheduleEntryId,
			{ readonly userId: UserId; readonly entry: ScheduleEntry }
		>()
		const globalOverrides = new Map<
			ScheduleOverrideId,
			{ readonly userId: UserId; readonly override: ScheduleOverride }
		>()

		const makeSharedLayer = () => {
			let localRaw: string | null = null
			const readUserSnapshot = (userId: UserId): StudentScheduleSnapshot => ({
				entries: [...globalEntries.values()]
					.filter((r) => r.userId === userId)
					.map((r) => r.entry),
				overrides: [...globalOverrides.values()]
					.filter((r) => r.userId === userId)
					.map((r) => r.override)
			})
			const svc: SchedulePersistenceService = {
				loadLocalSnapshot: () =>
					Effect.sync(() => decodeStudentScheduleSnapshotJson(localRaw)),
				saveLocalSnapshot: (snapshot) =>
					Effect.sync(() => {
						localRaw = encodeStudentScheduleSnapshotJson(snapshot)
					}),
				clearLocalSnapshot: () =>
					Effect.sync(() => {
						localRaw = null
					}),
				syncGuestSchedule: (userId, snapshot) =>
					Effect.sync(() => {
						for (const entry of snapshot.entries) {
							const existing = globalEntries.get(entry.entryId)
							if (existing !== undefined && existing.userId !== userId) {
								// Mirrors Postgres ON CONFLICT (entry_id) DO UPDATE WHERE user_id = userId (0 rows updated -> dropped)
								continue
							}
							if (
								existing === undefined ||
								existing.entry.updatedAtEpochMs <= entry.updatedAtEpochMs
							) {
								globalEntries.set(entry.entryId, { userId, entry })
							}
						}
						for (const override of snapshot.overrides) {
							const parent = globalEntries.get(override.entryId)
							if (parent === undefined || parent.userId !== userId) {
								continue
							}
							const existingOv = globalOverrides.get(override.overrideId)
							if (existingOv !== undefined && existingOv.userId !== userId) {
								continue
							}
							if (
								existingOv === undefined ||
								existingOv.override.updatedAtEpochMs <=
									override.updatedAtEpochMs
							) {
								globalOverrides.set(override.overrideId, { userId, override })
							}
						}
						return readUserSnapshot(userId)
					}),
				upsertEntry: (userId, entry) =>
					Effect.sync(() => {
						globalEntries.set(entry.entryId, { userId, entry })
						return entry
					}),
				deleteEntry: (_userId, entryId) =>
					Effect.sync(() => {
						globalEntries.delete(entryId)
					}),
				upsertOverride: (userId, override) =>
					Effect.sync(() => {
						globalOverrides.set(override.overrideId, { userId, override })
						return override
					}),
				deleteOverride: (_userId, overrideId) =>
					Effect.sync(() => {
						globalOverrides.delete(overrideId)
					}),
				replaceSchedule: (userId, snapshot) =>
					Effect.sync(() => {
						for (const [id, row] of globalEntries) {
							if (row.userId === userId) {
								globalEntries.delete(id)
							}
						}
						for (const [id, row] of globalOverrides) {
							if (row.userId === userId) {
								globalOverrides.delete(id)
							}
						}
						for (const entry of snapshot.entries) {
							globalEntries.set(entry.entryId, { userId, entry })
						}
						for (const override of snapshot.overrides) {
							globalOverrides.set(override.overrideId, { userId, override })
						}
						return readUserSnapshot(userId)
					})
			}
			return Layer.succeed(SchedulePersistenceService, svc)
		}

		const runGuestCreateSplitAndSync = (userId: UserId, label: string) =>
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					// Create a guest OneOffEntry without explicit entryId
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							recurrenceKind: "OneOffEntry",
							title: `${label} OneOff`,
							category: "study_block",
							date: "2026-11-24",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)

					// Create a guest RecurringWeeklyEntry without explicit entryId
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							recurrenceKind: "RecurringWeeklyEntry",
							title: `${label} Weekly`,
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 600,
							endMinute: 690
						})
					)
					const withRec = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 2
					)
					const recId = withRec.state.value.entries.find(
						(e) => e._tag === "RecurringWeeklyEntry"
					)!.entryId

					// Split one occurrence to OneOffEntry (allocates both overrideId and entryId)
					yield* ref.send(
						StudentScheduleEvents.OpenEditOccurrenceDialog({
							sourceEntryId: recId,
							occurrenceDate: "2026-11-23"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId: recId,
							occurrenceDate: "2026-11-23",
							recurrenceKind: "OneOffEntry",
							title: `${label} Split`,
							category: "extra_class",
							date: "2026-11-23",
							startMinute: 630,
							endMinute: 720
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 3 &&
							snap.state.value.overrides.length === 1
					)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					const synced = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					return {
						entries: synced.state.value.entries,
						overrides: synced.state.value.overrides
					}
				})
			).pipe(Effect.provide(makeSharedLayer()))

		const resA = await Effect.runPromise(runGuestCreateSplitAndSync(userA, "A"))
		const resB = await Effect.runPromise(runGuestCreateSplitAndSync(userB, "B"))

		expect(resA.entries).toHaveLength(3)
		expect(resA.overrides).toHaveLength(1)
		expect(resB.entries).toHaveLength(3)
		expect(resB.overrides).toHaveLength(1)

		const aEntryIds = new Set(resA.entries.map((e) => e.entryId))
		for (const entry of resB.entries) {
			expect(aEntryIds.has(entry.entryId)).toBe(false)
		}
		expect(resA.overrides[0]!.overrideId).not.toBe(
			resB.overrides[0]!.overrideId
		)
		expect(globalEntries.size).toBe(6)
		expect(globalOverrides.size).toBe(2)
	})

	it("ignores mutation events during Hydrating so clientInstanceId=pending IDs and silent entry loss never occur, while Ready mutations work normally (Hydrating Mutation Probe H1/H2)", async () => {
		// H1: Guest mutations during deferred Hydrating are ignored without polluting state or emitting SaveLocalOnly
		const h1LoadStarted = Deferred.makeUnsafe<void>()
		const h1ReleaseLoad = Deferred.makeUnsafe<void>()
		const existingGuestEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("existing-guest-1"),
			title: "Existing Local Block",
			category: "study_block",
			date: "2026-11-24",
			startMinute: 480,
			endMinute: 540,
			updatedAtEpochMs: 10
		}
		const h1Harness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson({
				entries: [existingGuestEntry],
				overrides: []
			}),
			onLoadStart: () =>
				Effect.gen(function*() {
					yield* Deferred.succeed(h1LoadStarted, undefined)
					yield* Deferred.await(h1ReleaseLoad)
				})
		})

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* Deferred.await(h1LoadStarted)

					// Dispatch mutations while still Hydrating (clientInstanceId === "pending")
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							recurrenceKind: "OneOffEntry",
							title: "Early Hydrating Create",
							category: "study_block",
							date: "2026-11-25",
							startMinute: 600,
							endMinute: 660
						})
					)
					yield* ref.send(
						StudentScheduleEvents.MoveOccurrence({
							sourceEntryId: existingGuestEntry.entryId,
							occurrenceDate: "2026-11-24",
							targetDate: "2026-11-25",
							targetStartMinute: 540,
							targetEndMinute: 600
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResizeOccurrence({
							sourceEntryId: existingGuestEntry.entryId,
							occurrenceDate: "2026-11-24",
							targetStartMinute: 480,
							targetEndMinute: 600
						})
					)
					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: existingGuestEntry.entryId,
							occurrenceDate: "2026-11-24"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					yield* ref.send(StudentScheduleEvents.Undo())
					yield* ref.send(StudentScheduleEvents.Redo())

					yield* Deferred.succeed(h1ReleaseLoad, undefined)
					const afterReady = yield* waitForReady(ref)

					expect(afterReady.state.value.clientInstanceId).not.toBe("pending")
					expect(afterReady.state.value.entries).toEqual([existingGuestEntry])
					expect(afterReady.state.value.undoStack).toEqual([])
					expect(h1Harness.getSaveLocalCalls()).toBe(0)

					// Subsequent mutation in Ready works normally with minted clientInstanceId
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							recurrenceKind: "OneOffEntry",
							title: "Ready Create",
							category: "meeting",
							date: "2026-11-26",
							startMinute: 720,
							endMinute: 780
						})
					)
					const afterCreate = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 2
					)
					const created = afterCreate.state.value.entries.find(
						(e) => e.entryId !== existingGuestEntry.entryId
					)
					expect(created).toBeDefined()
					expect(created!.entryId).toBe(
						`sched-entry-${afterReady.state.value.clientInstanceId}-1`
					)
					expect(created!.entryId.startsWith("sched-entry-pending-")).toBe(
						false
					)
					expect(h1Harness.getLocalSnapshot().entries).toHaveLength(2)
				})
			).pipe(Effect.provide(h1Harness.layer))
		)

		// H2: AttachSignedInUser + SubmitEditorDialog during Hydrating never writes sched-entry-pending-* to server
		const h2LoadStarted = Deferred.makeUnsafe<void>()
		const h2ReleaseLoad = Deferred.makeUnsafe<void>()
		const h2UserId = UserId.makeUnsafe("user-hydrating-h2")
		const h2Harness = createMockSchedulePersistenceHarness({
			onLoadStart: () =>
				Effect.gen(function*() {
					yield* Deferred.succeed(h2LoadStarted, undefined)
					yield* Deferred.await(h2ReleaseLoad)
				})
		})

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* Deferred.await(h2LoadStarted)

					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId: h2UserId })
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							recurrenceKind: "OneOffEntry",
							title: "Too Early SignedIn",
							category: "study_block",
							date: "2026-11-25",
							startMinute: 600,
							endMinute: 660
						})
					)

					yield* Deferred.succeed(h2ReleaseLoad, undefined)
					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					expect(settled.state.value.clientInstanceId).not.toBe("pending")
					expect(settled.state.value.entries).toEqual([])
					expect(h2Harness.getCloudSnapshot(h2UserId).entries).toEqual([])
					expect(h2Harness.recordedRemoteOps.map((o) => o._tag)).toEqual([
						"syncGuestSchedule"
					])

					// Now Ready: creating an entry allocates clientInstanceId-scoped ID and persists to server
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							recurrenceKind: "OneOffEntry",
							title: "Post Hydrating SignedIn",
							category: "study_block",
							date: "2026-11-25",
							startMinute: 600,
							endMinute: 660
						})
					)
					const afterSignedCreate = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 1
					)
					const syncedEntry = afterSignedCreate.state.value.entries[0]!
					expect(syncedEntry.entryId).toBe(
						`sched-entry-${settled.state.value.clientInstanceId}-1`
					)
					expect(syncedEntry.entryId.startsWith("sched-entry-pending-")).toBe(
						false
					)
					expect(
						h2Harness.getCloudSnapshot(h2UserId).entries.map((e) => e.entryId)
					).toEqual([syncedEntry.entryId])
				})
			).pipe(Effect.provide(h2Harness.layer))
		)
	})

	it("upgrades queued SyncGuestSchedule(activeUserId) to ReplaceSchedule when initial SyncGuestSchedule completes so in-flight Undo/Redo never resurrects undone guest entries (PROBE_D_UNDO_DURING_INFLIGHT_GUEST_SYNC)", async () => {
		const userId = UserId.makeUnsafe("user-probe-d")
		const cloudEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("probe-d-cloud"),
			title: "Cloud Entry D",
			category: "school_class",
			date: "2026-11-25",
			startMinute: 600,
			endMinute: 690,
			updatedAtEpochMs: 500
		}

		for (const dispatchExtraRedoUndo of [false, true] as const) {
			const syncStarted = Deferred.makeUnsafe<void>()
			const releaseSync = Deferred.makeUnsafe<void>()
			let blockedFirstSync = false
			const harness = createMockSchedulePersistenceHarness({
				initialCloudByUser: {
					[userId]: { entries: [cloudEntry], overrides: [] }
				},
				onRemoteStart: (op) => {
					if (
						!blockedFirstSync &&
						op._tag === "syncGuestSchedule" &&
						op.userId === userId
					) {
						blockedFirstSync = true
						return Effect.gen(function*() {
							yield* Deferred.succeed(syncStarted, undefined)
							yield* Deferred.await(releaseSync)
						})
					}
					return Effect.void
				}
			})

			const settledState = await Effect.runPromise(
				Effect.scoped(
					Effect.gen(function*() {
						const ref = yield* Machine.start(StudentScheduleMachine)
						yield* waitForReady(ref)

						// Guest creates g1 before signing in
						yield* ref.send(
							StudentScheduleEvents.SubmitEditorDialog({
								mode: "create",
								entryId: ScheduleEntryId.makeUnsafe("probe-d-guest-g1"),
								recurrenceKind: "OneOffEntry",
								title: "Guest G1",
								category: "study_block",
								date: "2026-11-24",
								startMinute: 480,
								endMinute: 540
							})
						)
						yield* Machine.waitFor(
							ref,
							(snap) =>
								snap.status === "active" &&
								snap.state.state.path === "Ready" &&
								snap.state.value.entries.length === 1 &&
								snap.state.value.undoStack.length === 1
						)

						// Sign in -> SyncGuestSchedule #1 begins carrying [g1]
						yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
						yield* Deferred.await(syncStarted)

						// Undo() (and optional Redo/Undo) while SyncGuestSchedule #1 is in-flight
						yield* ref.send(StudentScheduleEvents.Undo())
						if (dispatchExtraRedoUndo) {
							yield* ref.send(StudentScheduleEvents.Redo())
							yield* ref.send(StudentScheduleEvents.Undo())
						}

						yield* Deferred.succeed(releaseSync, undefined)
						const settled = yield* Machine.waitFor(
							ref,
							(snap) =>
								snap.status === "active" &&
								snap.state.state.path === "Ready" &&
								snap.state.value.syncStatus === "synced"
						)
						return settled.state
					})
				).pipe(Effect.provide(harness.layer))
			)

			expect(harness.recordedRemoteOps.map((o) => o._tag)).toEqual([
				"syncGuestSchedule",
				"replaceSchedule"
			])
			expect(settledState.value.entries).toEqual([cloudEntry])
			expect(settledState.value.undoStack).toEqual([])
			expect(settledState.value.redoStack).toEqual([])
			expect(harness.getCloudSnapshot(userId).entries).toEqual([cloudEntry])
			expect(harness.getLocalSnapshot().entries).toEqual([cloudEntry])
		}
	})

	it("preserves linkedConceptId, linkedExamId, effectiveFrom, effectiveUntil on dialog edits and clears locationOrLink/notes on OnlyThisDate overrides", async () => {
		const seededEntry: ScheduleEntry = {
			_tag: "RecurringWeeklyEntry",
			entryId: ScheduleEntryId.make("rec-meta-1"),
			title: "Ôn thi Vật lí",
			category: "study_block",
			daysOfWeek: [1, 3],
			effectiveFrom: "2026-11-01",
			effectiveUntil: "2026-12-31",
			startMinute: 480,
			endMinute: 570,
			locationOrLink: "Phòng A201",
			notes: "Mang máy tính bỏ túi",
			linkedConceptId: ConceptId.make("phys-osc-01"),
			linkedExamId: ExamId.make("exam-phys-01"),
			updatedAtEpochMs: 1_000
		}
		const harness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson({
				entries: [seededEntry],
				overrides: []
			})
		})

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function* () {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)

					// Edit recurring series without re-supplying linkedConceptId/linkedExamId/effectiveFrom/effectiveUntil
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId: seededEntry.entryId,
							occurrenceDate: "2026-11-23",
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Ôn thi Vật lí nâng cao",
							category: "study_block",
							locationOrLink: "Phòng A201",
							notes: "Mang máy tính bỏ túi",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 480,
							endMinute: 570
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "every_week"
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries[0]?.title === "Ôn thi Vật lí nâng cao"
					)

					// Clear locationOrLink and notes for ONLY 2026-11-23
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId: seededEntry.entryId,
							occurrenceDate: "2026-11-23",
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Ôn thi Vật lí nâng cao",
							category: "study_block",
							locationOrLink: "",
							notes: "",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 480,
							endMinute: 570
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					const settled = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.overrides.length === 1
					)
					return settled.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		const updated = finalState.value.entries[0]
		expect(updated?._tag).toBe("RecurringWeeklyEntry")
		if (updated?._tag === "RecurringWeeklyEntry") {
			expect(updated.effectiveFrom).toBe("2026-11-01")
			expect(updated.effectiveUntil).toBe("2026-12-31")
			expect(updated.linkedConceptId).toBe("phys-osc-01")
			expect(updated.linkedExamId).toBe("exam-phys-01")
		}

		const projected = projectScheduleRange(
			finalState.value.entries,
			finalState.value.overrides,
			"2026-11-23",
			3
		)
		const mon = projected.find((occ) => occ.date === "2026-11-23")
		const wed = projected.find((occ) => occ.date === "2026-11-25")
		expect(mon).toBeDefined()
		expect(wed).toBeDefined()
		expect(mon?.locationOrLink).toBeUndefined()
		expect(mon?.notes).toBeUndefined()
		expect(wed?.locationOrLink).toBe("Phòng A201")
		expect(wed?.notes).toBe("Mang máy tính bỏ túi")
	})

	it("advances fallback updatedAtEpochMs strictly above hydrated timestamps so post-reload edits win LWW cloud sync", async () => {
		const originalEpochMs = 1_795_300_000_000
		const seededEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.make("oneoff-lww-reload"),
			title: "Original Study Block",
			category: "study_block",
			date: "2026-11-23",
			startMinute: 480,
			endMinute: 540,
			updatedAtEpochMs: originalEpochMs
		}
		const userId = UserId.makeUnsafe("user-lww-reload")
		const harness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson({
				entries: [seededEntry],
				overrides: []
			}),
			initialCloudByUser: {
				[userId]: {
					entries: [seededEntry],
					overrides: []
				}
			}
		})

		const settled = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function* () {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId: seededEntry.entryId,
							occurrenceDate: "2026-11-23",
							recurrenceKind: "OneOffEntry",
							title: "Edited After Reload",
							category: "study_block",
							date: "2026-11-23",
							startMinute: 480,
							endMinute: 600
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries[0]?.title === "Edited After Reload"
					)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					return yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
				})
			).pipe(Effect.provide(harness.layer))
		)

		const merged = settled.state.value.entries[0]
		expect(merged?.title).toBe("Edited After Reload")
		expect(merged?.updatedAtEpochMs).toBeGreaterThan(originalEpochMs)
		expect(harness.getCloudSnapshot(userId).entries[0]?.title).toBe(
			"Edited After Reload"
		)
	})

	it("clamps clock-skewed explicit updatedAtEpochMs strictly above hydrated timestamps and replaces original weekday on every_week move of a rescheduled occurrence", async () => {
		const futureCloudEpochMs = 1_900_000_000_000
		const skewedClientEpochMs = 1_700_000_000_000
		const recEntryId = ScheduleEntryId.make("rec-mon-wed")
		const reschedOverrideId = ScheduleOverrideId.make("ov-mon-to-tue")
		const seededEntry: ScheduleEntry = {
			_tag: "RecurringWeeklyEntry",
			entryId: recEntryId,
			title: "Physics Seminar",
			category: "school_class",
			daysOfWeek: [1, 3],
			startMinute: 480,
			endMinute: 540,
			updatedAtEpochMs: futureCloudEpochMs
		}
		const seededOverride: ScheduleOverride = {
			_tag: "RescheduledOccurrence",
			overrideId: reschedOverrideId,
			entryId: recEntryId,
			occurrenceDate: "2026-11-23",
			replacementDate: "2026-11-24",
			replacementStartMinute: 600,
			replacementEndMinute: 660,
			updatedAtEpochMs: futureCloudEpochMs
		}
		const userId = UserId.makeUnsafe("user-skew-and-every-week")
		const harness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson({
				entries: [seededEntry],
				overrides: [seededOverride]
			}),
			initialCloudByUser: {
				[userId]: {
					entries: [seededEntry],
					overrides: [seededOverride]
				}
			}
		})

		const settled = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function* () {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)

					yield* ref.send(
						StudentScheduleEvents.MoveOccurrence({
							sourceEntryId: recEntryId,
							occurrenceDate: "2026-11-23",
							sourceOverrideId: reschedOverrideId,
							targetDate: "2026-11-26",
							targetStartMinute: 660,
							targetEndMinute: 720,
							updatedAtEpochMs: skewedClientEpochMs
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.pendingRecurringScope !== null
					)

					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "every_week",
							updatedAtEpochMs: skewedClientEpochMs
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.pendingRecurringScope === null
					)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					return yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
				})
			).pipe(Effect.provide(harness.layer))
		)

		const entry = settled.state.value.entries[0]
		expect(entry?._tag).toBe("RecurringWeeklyEntry")
		if (entry?._tag === "RecurringWeeklyEntry") {
			expect(entry.daysOfWeek).toEqual([3, 4])
			expect(entry.startMinute).toBe(660)
			expect(entry.endMinute).toBe(720)
			expect(entry.updatedAtEpochMs).toBeGreaterThan(futureCloudEpochMs)
		}
		const cloudEntry = harness.getCloudSnapshot(userId).entries[0]
		expect(cloudEntry?._tag).toBe("RecurringWeeklyEntry")
		if (cloudEntry?._tag === "RecurringWeeklyEntry") {
			expect(cloudEntry.daysOfWeek).toEqual([3, 4])
		}
	})

	it("steps anchorDate by 1 month in month view and toggles special-day layers without touching undo history or persistence", async () => {
		const userId = UserId.makeUnsafe("user-month-layer-toggles")
		const harness = createMockSchedulePersistenceHarness()

		const outcome = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function* () {
					const ref = yield* Machine.start(StudentScheduleMachine)
					const ready = yield* waitForReady(ref)
					expect(ready.state.value.showVietnamHolidays).toBe(true)
					expect(ready.state.value.showBirthdays).toBe(true)

					// Attach signed-in user and create an entry so undoStack is non-empty and cloud ops are tracked
					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							recurrenceKind: "OneOffEntry",
							title: "Ôn thi giữa kì",
							category: "study_block",
							date: "2026-01-31",
							startMinute: 480,
							endMinute: 540
						})
					)
					const afterCreate = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)
					const undoLenBefore = afterCreate.state.value.undoStack.length
					const remoteOpsBefore = harness.recordedRemoteOps.length
					const saveCallsBefore = harness.getSaveLocalCalls()

					// Month mode: StepAnchorDate shifts cleanly by 1 month with month-end clamping
					yield* ref.send(
						StudentScheduleEvents.SetViewMode({ viewMode: "month" })
					)
					yield* ref.send(
						StudentScheduleEvents.SetAnchorDate({ anchorDate: "2026-01-31" })
					)
					yield* ref.send(StudentScheduleEvents.StepAnchorDate({ direction: 1 }))
					const febClamped = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.viewMode === "month" &&
							snap.state.value.anchorDate === "2026-02-28"
					)
					expect(febClamped.state.value.anchorDate).toBe("2026-02-28")

					yield* ref.send(
						StudentScheduleEvents.StepAnchorDate({ direction: -1 })
					)
					const backJan = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.anchorDate === "2026-01-28"
					)
					expect(backJan.state.value.anchorDate).toBe("2026-01-28")

					// Year rollover forward and backward in month mode
					yield* ref.send(
						StudentScheduleEvents.SetAnchorDate({ anchorDate: "2026-12-15" })
					)
					yield* ref.send(StudentScheduleEvents.StepAnchorDate({ direction: 1 }))
					const nextYearJan = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.anchorDate === "2027-01-15"
					)
					expect(nextYearJan.state.value.anchorDate).toBe("2027-01-15")

					// Toggle special-day layers off without modifying undoStack, redoStack, or firing persistence ops
					yield* ref.send(StudentScheduleEvents.ToggleVietnamHolidays())
					const afterHolidaysOff = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.showVietnamHolidays === false
					)
					expect(afterHolidaysOff.state.value.showVietnamHolidays).toBe(false)
					expect(afterHolidaysOff.state.value.showBirthdays).toBe(true)

					yield* ref.send(StudentScheduleEvents.ToggleBirthdays())
					const afterBirthdaysOff = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.showBirthdays === false
					)
					expect(afterBirthdaysOff.state.value.showVietnamHolidays).toBe(false)
					expect(afterBirthdaysOff.state.value.showBirthdays).toBe(false)
					expect(afterBirthdaysOff.state.state.path).toBe("Ready")
					expect(afterBirthdaysOff.state.value.undoStack).toHaveLength(
						undoLenBefore
					)
					expect(afterBirthdaysOff.state.value.redoStack).toHaveLength(0)
					expect(afterBirthdaysOff.state.value.pendingWriteOps).toEqual([])
					expect(harness.recordedRemoteOps).toHaveLength(remoteOpsBefore)
					expect(harness.getSaveLocalCalls()).toBe(saveCallsBefore)

					// Preserved across Undo/Redo
					yield* ref.send(StudentScheduleEvents.Undo())
					const afterUndo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 0
					)
					expect(afterUndo.state.value.viewMode).toBe("month")
					expect(afterUndo.state.value.showVietnamHolidays).toBe(false)
					expect(afterUndo.state.value.showBirthdays).toBe(false)

					// Toggle back on cleanly
					yield* ref.send(StudentScheduleEvents.ToggleVietnamHolidays())
					yield* ref.send(StudentScheduleEvents.ToggleBirthdays())
					return yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.showVietnamHolidays === true &&
							snap.state.value.showBirthdays === true
					)
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(outcome.state.value.viewMode).toBe("month")
		expect(outcome.state.value.showVietnamHolidays).toBe(true)
		expect(outcome.state.value.showBirthdays).toBe(true)
	})

	it("wipes locally hydrated entries on DetachSignedInUser even when activeUserId is still null", async () => {
		const cachedEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("user-a-cached-entry"),
			title: "User A Private Entry",
			category: "study_block",
			date: "2026-11-24",
			startMinute: 540,
			endMinute: 600,
			updatedAtEpochMs: 100
		}
		const harness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson({
				entries: [cachedEntry],
				overrides: []
			})
		})

		const afterDetach = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					const hydrated = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)
					expect(hydrated.state.value.activeUserId).toBeNull()

					yield* ref.send(StudentScheduleEvents.DetachSignedInUser())
					return yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 0 &&
							harness.getClearLocalCalls() >= 1
					)
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(afterDetach.state.value.entries).toEqual([])
		expect(harness.getLocalRaw()).toBeNull()
	})

	it("clears local storage even when DetachSignedInUser arrives mid-Hydrating before local snapshot loads", async () => {
		const loadStarted = Deferred.makeUnsafe<void>()
		const releaseLoad = Deferred.makeUnsafe<void>()
		const cachedEntry: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.makeUnsafe("hydrating-private-entry"),
			title: "Hydrating Private Entry",
			category: "study_block",
			date: "2026-11-24",
			startMinute: 540,
			endMinute: 600,
			updatedAtEpochMs: 100
		}
		const harness = createMockSchedulePersistenceHarness({
			initialLocalRaw: encodeStudentScheduleSnapshotJson({
				entries: [cachedEntry],
				overrides: []
			}),
			onLoadStart: () =>
				Effect.gen(function*() {
					yield* Deferred.succeed(loadStarted, undefined)
					yield* Deferred.await(releaseLoad)
				})
		})

		const settled = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* Deferred.await(loadStarted)
					yield* ref.send(StudentScheduleEvents.DetachSignedInUser())
					yield* Deferred.succeed(releaseLoad, undefined)
					return yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							harness.getClearLocalCalls() >= 1
					)
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(settled.state.value.entries).toEqual([])
		expect(harness.getLocalRaw()).toBeNull()
	})

	it("detaches RecurringWeeklyEntry when only_this_date edits category/subject/teacherOrHost and purges orphaned overrides on every_week", async () => {
		const userId = UserId.makeUnsafe("user-r5-sched")
		const entryId = ScheduleEntryId.makeUnsafe("rec-r5-detach")
		const harness = createMockSchedulePersistenceHarness()

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(StudentScheduleEvents.AttachSignedInUser({ userId }))
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId,
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lịch Lý Thứ 2 & Thứ 4",
							category: "school_class",
							subject: "physics",
							teacherOrHost: "Cô Mai",
							daysOfWeek: [1, 3],
							date: "2026-11-23",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 1
					)

					// 1. Add a CancelledOccurrence override on Wednesday 2026-11-25
					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-25"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.overrides.length === 1
					)

					// 2. only_this_date edit changing category/subject/teacherOrHost while recurrenceKind remains RecurringWeeklyEntry -> must detach as OneOffEntry
					yield* ref.send(
						StudentScheduleEvents.OpenEditOccurrenceDialog({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId,
							occurrenceDate: "2026-11-23",
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Buổi ôn Hóa riêng",
							category: "study_block",
							subject: "chemistry",
							teacherOrHost: "Thầy Nam",
							daysOfWeek: [1, 3],
							date: "2026-11-23",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)
					const afterDetach = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 2
					)
					const detachedOneOff = afterDetach.state.value.entries.find(
						(e) => e.entryId !== entryId
					)
					expect(detachedOneOff?._tag).toBe("OneOffEntry")
					expect(detachedOneOff?.category).toBe("study_block")
					expect(detachedOneOff?.subject).toBe("chemistry")
					expect(detachedOneOff?.teacherOrHost).toBe("Thầy Nam")

					// Undo + Redo preserves detached split & overrides
					yield* ref.send(StudentScheduleEvents.Undo())
					const afterUndo = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.entries.length === 1
					)
					expect(afterUndo.state.value.entries).toHaveLength(1)

					// 3. every_week edit removing Wednesday [1] -> Wednesday override on 2026-11-25 is orphaned and purged
					yield* ref.send(
						StudentScheduleEvents.OpenEditOccurrenceDialog({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-30"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId,
							occurrenceDate: "2026-11-30",
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lịch Lý chỉ Thứ 2",
							category: "school_class",
							subject: "physics",
							teacherOrHost: "Cô Mai",
							daysOfWeek: [1],
							date: "2026-11-30",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "every_week"
						})
					)
					const afterPurge = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced" &&
							snap.state.value.overrides.length === 0
					)
					expect(afterPurge.state.value.overrides).toEqual([])
				})
			).pipe(Effect.provide(harness.layer))
		)
	})

	it("rejects recurring SubmitEditorDialog edits when omitted effectiveFrom conflicts with new effectiveUntil without crashing", async () => {
		const harness = createMockSchedulePersistenceHarness()
		const entryId = ScheduleEntryId.makeUnsafe("bounded-rec-entry")

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId,
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lịch có hạn",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							effectiveFrom: "2026-11-10",
							effectiveUntil: "2026-12-20",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)

					// Omit effectiveFrom (preserving 2026-11-10) while passing effectiveUntil earlier (2026-11-01)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId,
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Lịch sai hạn",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							effectiveUntil: "2026-11-01",
							startMinute: 480,
							endMinute: 540
						})
					)
					// Machine must remain active & Ready with no pendingRecurringScope
					yield* ref.send(
						StudentScheduleEvents.SetViewMode({ viewMode: "day" })
					)
					const afterInvalidEdit = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.viewMode === "day"
					)
					expect(afterInvalidEdit.state.value.pendingRecurringScope).toBeNull()
				})
			).pipe(Effect.provide(harness.layer))
		)
	})

	it("applies edited daysOfWeek on EditOccurrence -> only_this_date instead of silently dropping weekday changes", async () => {
		const harness = createMockSchedulePersistenceHarness()
		const entryId = ScheduleEntryId.makeUnsafe("rec-edit-days-single")

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId,
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Toán nâng cao",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)

					// Edit Monday 2026-11-23 occurrence: move from weekday 1 to weekday 2 & add weekday 4 while keeping date === occurrenceDate
					yield* ref.send(
						StudentScheduleEvents.OpenEditOccurrenceDialog({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "edit",
							entryId,
							occurrenceDate: "2026-11-23",
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Toán bù thứ 3 & thứ 5",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [2, 3, 4],
							startMinute: 510,
							endMinute: 600
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date"
						})
					)

					const afterEdit = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.overrides.length === 1
					)
					expect(afterEdit.state.value.overrides[0]).toMatchObject({
						_tag: "RescheduledOccurrence",
						occurrenceDate: "2026-11-23",
						replacementDate: "2026-11-24",
						replacementStartMinute: 510,
						replacementEndMinute: 600,
						patchedTitle: "Toán bù thứ 3 & thứ 5"
					})
					const extraOneOff = afterEdit.state.value.entries.find(
						(e) => e.entryId !== entryId
					)
					expect(extraOneOff).toMatchObject({
						_tag: "OneOffEntry",
						date: "2026-11-26",
						startMinute: 510,
						endMinute: 600,
						title: "Toán bù thứ 3 & thứ 5"
					})
				})
			).pipe(Effect.provide(harness.layer))
		)
	})

	it("rejects SubmitEditorDialog(mode: 'create') when entryId already exists in root.entries", async () => {
		const harness = createMockSchedulePersistenceHarness()
		const duplicateId = ScheduleEntryId.makeUnsafe("entry-dup-check")
		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function* () {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: duplicateId,
							recurrenceKind: "OneOffEntry",
							title: "Buổi 1",
							category: "study_block",
							date: "2026-11-23",
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId: duplicateId,
							recurrenceKind: "OneOffEntry",
							title: "Buổi trùng ID",
							category: "study_block",
							date: "2026-11-24",
							startMinute: 540,
							endMinute: 600
						})
					)
					const afterDup = yield* waitForReady(ref)
					expect(afterDup.state.value.entries).toHaveLength(1)
					expect(afterDup.state.value.entries[0]?.title).toBe("Buổi 1")
				})
			).pipe(Effect.provide(harness.layer))
		)
	})

	it("clears stale pendingRecurringScope on cloud sync reconciliation and rejects duplicate explicit overrideId", async () => {
		const userId = UserId.makeUnsafe("user-scope-sync")
		const entryId = ScheduleEntryId.makeUnsafe("rec-sync-target")
		const existingOverrideId = ScheduleOverrideId.makeUnsafe("ovr-fixed-1")
		const harness = createMockSchedulePersistenceHarness({
			initialCloudByUser: {
				[userId]: {
					entries: [],
					overrides: []
				}
			}
		})

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function* () {
					const ref = yield* Machine.start(StudentScheduleMachine)
					yield* waitForReady(ref)

					// Create a recurring entry and one explicit override, then verify duplicate overrideId is rejected
					yield* ref.send(
						StudentScheduleEvents.SubmitEditorDialog({
							mode: "create",
							entryId,
							recurrenceKind: "RecurringWeeklyEntry",
							title: "Hóa học 12",
							category: "school_class",
							date: "2026-11-23",
							daysOfWeek: [1, 3],
							startMinute: 480,
							endMinute: 540
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.entries.length === 1
					)

					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-23"
						})
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date",
							overrideId: existingOverrideId
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.overrides.length === 1
					)

					// Attempt to create a second override with the same explicit overrideId
					yield* ref.send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId: entryId,
							occurrenceDate: "2026-11-25"
						})
					)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.pendingRecurringScope !== null
					)
					yield* ref.send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice: "only_this_date",
							overrideId: existingOverrideId
						})
					)
					const afterDupOverride = yield* waitForReady(ref)
					expect(afterDupOverride.state.value.overrides).toHaveLength(1)
					expect(afterDupOverride.state.value.pendingRecurringScope).not.toBeNull()

					// Attach signed-in user whose cloud snapshot replaces/reconciles schedule -> stale prompt must be cleared
					yield* ref.send(
						StudentScheduleEvents.AttachSignedInUser({ userId })
					)
					const afterSync = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							snap.state.value.syncStatus === "synced"
					)
					expect(afterSync.state.value.pendingRecurringScope).toBeNull()
				})
			).pipe(Effect.provide(harness.layer))
		)
	})
})
