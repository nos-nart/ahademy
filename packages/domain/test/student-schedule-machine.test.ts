import { Machine } from "@typeonce/effect-machine"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { Deferred, Effect, Layer } from "effect"
import { AsyncResult, Atom, AtomRegistry } from "effect/reactivity"
import { describe, expect, it } from "vite-plus/test"
import {
	decodeStudentScheduleSnapshotJson,
	DEFAULT_SCHEDULE_ANCHOR_DATE,
	encodeStudentScheduleSnapshotJson,
	MAX_SCHEDULE_UNDO_HISTORY,
	projectScheduleRange,
	ScheduleEntryId,
	ScheduleOverrideId,
	SchedulePersistenceService,
	ScheduleSyncError,
	StudentScheduleEvents,
	StudentScheduleMachine,
	UserId,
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
	})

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
})
