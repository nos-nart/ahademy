// @vitest-environment jsdom

import {
	createDefaultUserAcademicProfile,
	decodeStudentScheduleSnapshotJson,
	encodeStudentScheduleSnapshotJson,
	isGuestAcademicProfile,
	ScheduleEntryId,
	StorageService,
	STUDENT_SCHEDULE_STORAGE_KEY,
	StudentScheduleEvents,
	type StudentScheduleSnapshot,
	UserId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { Effect, Layer } from "effect"
import { AsyncResult, Atom, AtomRegistry } from "effect/reactivity"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import {
	signOutUserInAtoms,
	updateUserBirthDateInAtoms
} from "../src/domains/identity/atoms"
import { UserSettingsScreen } from "../src/domains/identity/UserSettingsScreen"
import { studentProgressAtom } from "../src/domains/progress/atoms"
import {
	createSchedulePersistenceServiceLive,
	StudentScheduleWorkspace
} from "../src/domains/schedule"
import { resolveCalendarYearRangeBounds } from "../src/shared/calendar-locale"
import { AhademyI18nProvider } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"
import {
	appAtomRuntime,
	AppLayer,
	createStudentScheduleMachineAtom,
	ProviderConfigMachineAtom,
	StudentScheduleMachineAtom
} from "../src/shared/atom-runtime"

if (typeof globalThis.ResizeObserver === "undefined") {
	class StubResizeObserver {
		observe(): void {}
		unobserve(): void {}
		disconnect(): void {}
	}
	Object.defineProperty(globalThis, "ResizeObserver", {
		configurable: true,
		writable: true,
		value: StubResizeObserver
	})
}

if (typeof window.requestAnimationFrame !== "function") {
	Object.defineProperty(window, "requestAnimationFrame", {
		configurable: true,
		writable: true,
		value: (cb: FrameRequestCallback) =>
			window.setTimeout(() => cb(Date.now()), 0)
	})
	Object.defineProperty(window, "cancelAnimationFrame", {
		configurable: true,
		writable: true,
		value: (id: number) => window.clearTimeout(id)
	})
}

function createMemoryStorageLayer(initialRaw?: string | null) {
	const store = new Map<string, string>()
	if (initialRaw !== undefined && initialRaw !== null) {
		store.set(STUDENT_SCHEDULE_STORAGE_KEY, initialRaw)
	}
	const layer = Layer.succeed(StorageService, {
		getItem: (key) => Effect.sync(() => store.get(key) ?? null),
		setItem: (key, value) =>
			Effect.sync(() => {
				store.set(key, value)
			}),
		removeItem: (key) =>
			Effect.sync(() => {
				store.delete(key)
			})
	})
	return {
		layer,
		getRaw: () => store.get(STUDENT_SCHEDULE_STORAGE_KEY) ?? null,
		getSnapshot: () =>
			decodeStudentScheduleSnapshotJson(
				store.get(STUDENT_SCHEDULE_STORAGE_KEY) ?? null
			)
	}
}

function makeNdjsonSuccessResponse(value: unknown): Response {
	const line = `${JSON.stringify({
		_tag: "Exit",
		requestId: "1",
		exit: {
			_tag: "Success",
			value
		}
	})}\n`
	return new Response(line, {
		status: 200,
		headers: { "content-type": "application/ndjson" }
	})
}

describe("StudentScheduleWorkspace", () => {
	beforeEach(() => {
		vi.restoreAllMocks()
	})

	afterEach(() => {
		cleanup()
	})

	it("creates one-off and recurring blocks, filters categories, switches week span and view mode, and supports undo/redo with guest persistence", { timeout: 15_000 }, async () => {
		const storage = createMemoryStorageLayer()
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()
		const onBackToLearn = vi.fn()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="en">
					<StudentScheduleWorkspace
						signedInUserId={null}
						onBackToLearn={onBackToLearn}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-day-track"]')
			).toHaveLength(6)
		})
		expect(
			view.container
				.querySelector('[data-slot="schedule-sync-status"]')
				?.getAttribute("data-sync-status")
		).toBe("guest_local")

		const homeBtn = view.container.querySelector(
			'[data-slot="schedule-back-home-button"]'
		)
		expect(homeBtn).not.toBeNull()
		fireEvent.click(homeBtn!)
		expect(onBackToLearn).toHaveBeenCalledTimes(1)

		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-span-7-btn"]')!
		)
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-day-track"]')
			).toHaveLength(7)
		})
		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-view-day-btn"]')!
		)
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-day-track"]')
			).toHaveLength(1)
		})
		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-view-week-btn"]')!
		)
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-day-track"]')
			).toHaveLength(7)
		})

		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-new-block-btn"]')!
		)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-entry-dialog"]')
			).not.toBeNull()
		})

		const titleInput = document.body.querySelector(
			'[data-slot="schedule-form-title-input"]'
		) as HTMLInputElement
		fireEvent.change(titleInput, { target: { value: "Calculus review" } })
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-form-save-btn"]')!
		)

		await waitFor(() => {
			const spans = view.container.querySelectorAll(
				'[data-slot="schedule-span"]'
			)
			expect(spans).toHaveLength(1)
			expect(spans[0]?.textContent).toContain("Calculus review")
		})

		expect(
			view.container.querySelector(
				'[data-slot="schedule-category-hours-study_block"]'
			)?.textContent
		).toBe("1h")
		expect(
			view.container.querySelectorAll('[data-slot="schedule-next-up-item"]')
		).toHaveLength(1)

		await waitFor(() => {
			expect(storage.getSnapshot().entries).toHaveLength(1)
			expect(storage.getSnapshot().entries[0]?.title).toBe("Calculus review")
		})

		const studyCheckbox = view.container.querySelector(
			'[data-slot="schedule-category-checkbox-study_block"]'
		)!
		fireEvent.click(studyCheckbox)
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-span"]')
			).toHaveLength(0)
		})
		expect(storage.getSnapshot().entries).toHaveLength(1)
		fireEvent.click(studyCheckbox)
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-span"]')
			).toHaveLength(1)
		})

		fireEvent.keyDown(window, { key: "z", ctrlKey: true })
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-span"]')
			).toHaveLength(0)
		})
		expect(
			view.container.querySelectorAll('[data-slot="schedule-day-track"]')
		).toHaveLength(7)

		fireEvent.keyDown(window, { key: "z", ctrlKey: true, shiftKey: true })
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-span"]')
			).toHaveLength(1)
		})
	})

	it("opens RecurringScopeDialog for recurring edits and supports Only this date vs Every week", { timeout: 15_000 }, async () => {
		const seedSnapshot: StudentScheduleSnapshot = {
			entries: [
				{
					_tag: "RecurringWeeklyEntry",
					entryId: ScheduleEntryId.makeUnsafe("rec-math-12"),
					title: "Grade 12 Math",
					category: "school_class",
					subject: "math",
					daysOfWeek: [1, 3],
					startMinute: 480,
					endMinute: 570,
					updatedAtEpochMs: 100
				}
			],
			overrides: []
		}
		const storage = createMemoryStorageLayer(
			encodeStudentScheduleSnapshotJson(seedSnapshot)
		)
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="en">
					<StudentScheduleWorkspace
						signedInUserId={null}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-span"]')
			).toHaveLength(2)
		})

		const mondaySpan = view.container.querySelector(
			'[data-occurrence-key="recurring:rec-math-12:2026-11-23"]'
		)!
		fireEvent.click(mondaySpan)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-entry-dialog"]')
			).not.toBeNull()
		})

		const titleInput = document.body.querySelector(
			'[data-slot="schedule-form-title-input"]'
		) as HTMLInputElement
		fireEvent.change(titleInput, { target: { value: "Math Quiz Prep" } })
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-form-save-btn"]')!
		)

		await waitFor(() => {
			expect(
				document.body.querySelector(
					'[data-slot="schedule-recurring-scope-dialog"]'
				)
			).not.toBeNull()
		})

		fireEvent.click(
			document.body.querySelector(
				'[data-slot="schedule-scope-only-this-date"]'
			)!
		)

		await waitFor(() => {
			const spans = Array.from(
				view.container.querySelectorAll('[data-slot="schedule-span"]')
			)
			expect(spans).toHaveLength(2)
			expect(spans.some((el) => el.textContent?.includes("Math Quiz Prep"))).toBe(
				true
			)
			expect(spans.some((el) => el.textContent?.includes("Grade 12 Math"))).toBe(
				true
			)
		})
		expect(storage.getSnapshot().overrides).toHaveLength(1)

		const wednesdaySpan = view.container.querySelector(
			'[data-occurrence-key="recurring:rec-math-12:2026-11-25"]'
		)!
		fireEvent.click(wednesdaySpan)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-form-delete-btn"]')
			).not.toBeNull()
		})
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-form-delete-btn"]')!
		)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-scope-every-week"]')
			).not.toBeNull()
		})
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-scope-every-week"]')!
		)

		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-span"]')
			).toHaveLength(0)
		})
		expect(storage.getSnapshot().entries).toHaveLength(0)
	})

	it("hydrates signed-in users via SyncGuestSchedule RPC, surfaces sync_error with Retry, and clears on sign-out", { timeout: 15_000 }, async () => {
		const guestEntrySnapshot: StudentScheduleSnapshot = {
			entries: [
				{
					_tag: "OneOffEntry",
					entryId: ScheduleEntryId.makeUnsafe("guest-local-1"),
					title: "Guest Physics Lab",
					category: "study_block",
					date: "2026-11-23",
					startMinute: 540,
					endMinute: 600,
					updatedAtEpochMs: 10
				}
			],
			overrides: []
		}
		const cloudEntrySnapshot: StudentScheduleSnapshot = {
			entries: [
				...guestEntrySnapshot.entries,
				{
					_tag: "OneOffEntry",
					entryId: ScheduleEntryId.makeUnsafe("cloud-entry-1"),
					title: "Cloud Chemistry Class",
					category: "school_class",
					date: "2026-11-24",
					startMinute: 600,
					endMinute: 690,
					updatedAtEpochMs: 20
				}
			],
			overrides: []
		}

		let failNextRpc = true
		const calledTags: Array<string> = []
		const fetchImpl: typeof fetch = async (_input, init) => {
			const bodyText = typeof init?.body === "string" ? init.body : ""
			const parsed = JSON.parse(bodyText.trim()) as {
				readonly tag?: string
				readonly payload?: {
					readonly entries?: StudentScheduleSnapshot["entries"]
					readonly overrides?: StudentScheduleSnapshot["overrides"]
				}
			}
			calledTags.push(parsed.tag ?? "unknown")
			if (failNextRpc) {
				failNextRpc = false
				return new Response("Server unavailable", { status: 503 })
			}
			if (parsed.tag === "SyncGuestSchedule") {
				return makeNdjsonSuccessResponse(cloudEntrySnapshot)
			}
			return makeNdjsonSuccessResponse({
				entries: parsed.payload?.entries ?? [],
				overrides: parsed.payload?.overrides ?? []
			})
		}

		const storage = createMemoryStorageLayer(
			encodeStudentScheduleSnapshotJson(guestEntrySnapshot)
		)
		const persistenceLayer = createSchedulePersistenceServiceLive({
			fetchImpl
		}).pipe(Layer.provide(storage.layer))
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()
		const signedInUser = UserId.makeUnsafe("student-minh")

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="en">
					<StudentScheduleWorkspace
						signedInUserId={signedInUser}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		await waitFor(() => {
			expect(
				view.container
					.querySelector('[data-slot="schedule-sync-status"]')
					?.getAttribute("data-sync-status")
			).toBe("sync_error")
		})
		expect(
			view.container.querySelector('[data-slot="schedule-retry-sync-btn"]')
		).not.toBeNull()
		expect(view.container.textContent).toContain("Guest Physics Lab")

		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-retry-sync-btn"]')!
		)
		await waitFor(() => {
			expect(
				view.container
					.querySelector('[data-slot="schedule-sync-status"]')
					?.getAttribute("data-sync-status")
			).toBe("synced")
		})
		expect(calledTags).toContain("SyncGuestSchedule")
		expect(view.container.textContent).toContain("Guest Physics Lab")
		expect(view.container.textContent).toContain("Cloud Chemistry Class")

		view.rerender(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="en">
					<StudentScheduleWorkspace
						signedInUserId={null}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		await waitFor(() => {
			expect(
				view.container
					.querySelector('[data-slot="schedule-sync-status"]')
					?.getAttribute("data-sync-status")
			).toBe("guest_local")
			expect(
				view.container.querySelectorAll('[data-slot="schedule-span"]')
			).toHaveLength(0)
		})
		expect(storage.getRaw()).toBeNull()
	})

	it("localizes mini-calendar headers in Vietnamese and records real epoch timestamps on created entries", { timeout: 15_000 }, async () => {
		const storage = createMemoryStorageLayer()
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="vi">
					<StudentScheduleWorkspace
						signedInUserId={null}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		const miniCalendar = view.container.querySelector(
			'[data-slot="schedule-mini-calendar"]'
		) as HTMLElement
		expect(miniCalendar.textContent).toMatch(/tháng 11/i)
		expect(miniCalendar.textContent).not.toContain("November")

		const beforeCreate = Date.now()
		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-new-block-btn"]')!
		)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-entry-dialog"]')
			).not.toBeNull()
		})
		const titleInput = document.body.querySelector(
			'[data-slot="schedule-form-title-input"]'
		) as HTMLInputElement
		fireEvent.change(titleInput, { target: { value: "Ôn tập Chương 1" } })
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-form-save-btn"]')!
		)

		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-span"]')
			).toHaveLength(1)
		})
		const saved = storage.getSnapshot()
		expect(saved.entries[0]?.updatedAtEpochMs).toBeGreaterThanOrEqual(
			beforeCreate
		)
	})

	it("detaches a live signed-in StudentScheduleMachineAtom in memory when signOutUserInAtoms runs", async () => {
		const fetchSpy = vi
			.spyOn(globalThis, "fetch")
			.mockImplementation(async () =>
				makeNdjsonSuccessResponse({
					entries: [
						{
							_tag: "OneOffEntry",
							entryId: ScheduleEntryId.makeUnsafe("signed-in-cloud-1"),
							title: "Private Signed-In Class",
							category: "school_class",
							date: "2026-11-23",
							startMinute: 480,
							endMinute: 540,
							updatedAtEpochMs: Date.now()
						}
					],
					overrides: []
				})
			)
		const registry = AtomRegistry.make()
		const unmountResult = registry.mount(StudentScheduleMachineAtom.result)
		try {
			await waitFor(() => {
				expect(
					AsyncResult.isSuccess(registry.get(StudentScheduleMachineAtom.result))
				).toBe(true)
			})
			registry.set(
				StudentScheduleMachineAtom.send,
				StudentScheduleEvents.AttachSignedInUser({
					userId: UserId.makeUnsafe("student-signout-test")
				})
			)
			await waitFor(() => {
				const stateResult = registry.get(StudentScheduleMachineAtom.result)
				expect(AsyncResult.isSuccess(stateResult)).toBe(true)
				if (AsyncResult.isSuccess(stateResult)) {
					expect(stateResult.value.value.activeUserId).toBe(
						"student-signout-test"
					)
					expect(stateResult.value.value.entries).toHaveLength(1)
				}
			})

			signOutUserInAtoms(registry)

			await waitFor(() => {
				const stateResult = registry.get(StudentScheduleMachineAtom.result)
				expect(AsyncResult.isSuccess(stateResult)).toBe(true)
				if (AsyncResult.isSuccess(stateResult)) {
					expect(stateResult.value.value.entries).toHaveLength(0)
					expect(stateResult.value.value.activeUserId).toBeNull()
				}
			})
		} finally {
			unmountResult()
			fetchSpy.mockRestore()
		}
	})

	it("queues DetachSignedInUser when signOutUserInAtoms runs while StudentScheduleMachineAtom.ref is still Initial", async () => {
		const staleSnapshot: StudentScheduleSnapshot = {
			entries: [
				{
					_tag: "OneOffEntry",
					entryId: ScheduleEntryId.makeUnsafe("stale-local-initial-1"),
					title: "Stale Local Class",
					category: "study_block",
					date: "2026-11-23",
					startMinute: 420,
					endMinute: 480,
					updatedAtEpochMs: 100
				}
			],
			overrides: []
		}
		window.localStorage.setItem(
			STUDENT_SCHEDULE_STORAGE_KEY,
			encodeStudentScheduleSnapshotJson(staleSnapshot)
		)

		const removeItemSpy = vi.spyOn(Storage.prototype, "removeItem")
		const fetchSpy = vi
			.spyOn(globalThis, "fetch")
			.mockImplementation(async () =>
				makeNdjsonSuccessResponse({
					entries: [
						{
							_tag: "OneOffEntry",
							entryId: ScheduleEntryId.makeUnsafe("initial-race-cloud-1"),
							title: "Private Cloud Initial Race Class",
							category: "school_class",
							date: "2026-11-23",
							startMinute: 480,
							endMinute: 540,
							updatedAtEpochMs: Date.now()
						}
					],
					overrides: []
				})
			)
		let resolveStartupGate!: () => void
		const startupGate = new Promise<void>((resolve) => {
			resolveStartupGate = resolve
		})
		const delayedAppLayer = Layer.merge(
			AppLayer,
			Layer.effectDiscard(Effect.promise(() => startupGate))
		)
		const registry = AtomRegistry.make({
			initialValues: [Atom.initialValue(appAtomRuntime.layer, delayedAppLayer)]
		})
		const unmountRef = registry.mount(StudentScheduleMachineAtom.ref)
		const unmountResult = registry.mount(StudentScheduleMachineAtom.result)
		try {
			expect(
				AsyncResult.isInitial(registry.get(StudentScheduleMachineAtom.ref))
			).toBe(true)

			registry.set(
				StudentScheduleMachineAtom.send,
				StudentScheduleEvents.AttachSignedInUser({
					userId: UserId.makeUnsafe("student-initial-signout-race")
				})
			)
			expect(
				AsyncResult.isInitial(registry.get(StudentScheduleMachineAtom.ref))
			).toBe(true)

			signOutUserInAtoms(registry)
			expect(
				AsyncResult.isInitial(registry.get(StudentScheduleMachineAtom.ref))
			).toBe(true)
			const removeCallsBeforeSettle = removeItemSpy.mock.calls.filter(
				([key]) => key === STUDENT_SCHEDULE_STORAGE_KEY
			).length

			resolveStartupGate()

			await waitFor(() => {
				expect(
					AsyncResult.isSuccess(registry.get(StudentScheduleMachineAtom.ref))
				).toBe(true)
				const sendResult = registry.get(StudentScheduleMachineAtom.send)
				expect(
					AsyncResult.isSuccess(sendResult) && !AsyncResult.isWaiting(sendResult)
				).toBe(true)
				const stateResult = registry.get(StudentScheduleMachineAtom.result)
				expect(AsyncResult.isSuccess(stateResult)).toBe(true)
				if (AsyncResult.isSuccess(stateResult)) {
					expect(stateResult.value.state.path).toBe("Ready")
					expect(stateResult.value.value.activeUserId).toBeNull()
					expect(stateResult.value.value.syncStatus).toBe("guest_local")
					expect(stateResult.value.value.entries).toHaveLength(0)
					expect(stateResult.value.value.overrides).toHaveLength(0)
				}
				const removeCallsAfterSettle = removeItemSpy.mock.calls.filter(
					([key]) => key === STUDENT_SCHEDULE_STORAGE_KEY
				).length
				expect(removeCallsAfterSettle).toBeGreaterThan(removeCallsBeforeSettle)
				const providerSend = registry.get(ProviderConfigMachineAtom.send)
				expect(
					AsyncResult.isSuccess(providerSend) &&
						!AsyncResult.isWaiting(providerSend)
				).toBe(true)
			})

			expect(
				window.localStorage.getItem(STUDENT_SCHEDULE_STORAGE_KEY)
			).toBeNull()
		} finally {
			resolveStartupGate()
			unmountResult()
			unmountRef()
			registry.dispose()
			window.localStorage.clear()
			removeItemSpy.mockRestore()
			fetchSpy.mockRestore()
		}
	})

	it("renders a borderless full-width 6-row mini-calendar and uses localized DatePicker in ScheduleEntryDialog", { timeout: 15_000 }, async () => {
		const storage = createMemoryStorageLayer()
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="vi">
					<StudentScheduleWorkspace
						signedInUserId={null}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		const miniCalendar = view.container.querySelector(
			'[data-slot="schedule-mini-calendar"]'
		) as HTMLElement
		expect(miniCalendar).not.toBeNull()
		expect(miniCalendar.className).toContain("w-full")
		expect(miniCalendar.className.split(/\s+/)).not.toContain("border")
		expect(miniCalendar.querySelectorAll("tbody tr")).toHaveLength(6)

		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-new-block-btn"]')!
		)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-entry-dialog"]')
			).not.toBeNull()
		})

		const dateTrigger = document.body.querySelector(
			'[data-slot="schedule-form-date-input"]'
		) as HTMLElement
		expect(dateTrigger).not.toBeNull()
		expect(dateTrigger.tagName).toBe("BUTTON")
		expect(
			document.body.querySelector(
				'[data-slot="schedule-entry-dialog"] input[type="date"]'
			)
		).toBeNull()

		fireEvent.click(dateTrigger)
		await waitFor(() => {
			const popovers = document.body.querySelectorAll(
				'[data-slot="popover-popup"] [data-slot="calendar"]'
			)
			expect(popovers.length).toBeGreaterThan(0)
		})

		const popoverCalendar = document.body.querySelector(
			'[data-slot="popover-popup"] [data-slot="calendar"]'
		) as HTMLElement
		expect(popoverCalendar.textContent).toContain("T2")
		expect(popoverCalendar.textContent).toContain("CN")
		expect(popoverCalendar.querySelectorAll("tbody tr")).toHaveLength(6)

		const day25Button = Array.from(
			popoverCalendar.querySelectorAll("button")
		).find((button) => button.textContent?.trim() === "25")
		expect(day25Button).toBeDefined()
		fireEvent.click(day25Button!)

		const titleInput = document.body.querySelector(
			'[data-slot="schedule-form-title-input"]'
		) as HTMLInputElement
		fireEvent.change(titleInput, { target: { value: "Ôn Vật lý 12" } })
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-form-save-btn"]')!
		)

		await waitFor(() => {
			const saved = storage.getSnapshot()
			expect(saved.entries).toHaveLength(1)
			const entry = saved.entries[0]
			expect(entry?._tag).toBe("OneOffEntry")
			if (entry?._tag === "OneOffEntry") {
				expect(entry.date).toBe("2026-11-25")
			}
		})
	})

	it("renders Month view with 42 cells, Vietnam holidays and birthdays, supports toggling without undo pollution, steps months, and opens Day view on day click", { timeout: 15_000 }, async () => {
		const storage = createMemoryStorageLayer()
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="vi">
					<StudentScheduleWorkspace
						signedInUserId={null}
						userBirthDate="2009-11-25"
						userDisplayName="Minh An"
						onUpdateBirthDate={() => {}}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		await waitFor(() => {
			expect(
				view.container.querySelector('[data-slot="schedule-all-day-row"]')
			).not.toBeNull()
		})
		expect(
			view.container.querySelector('[data-slot="schedule-all-day-row"]')
				?.textContent
		).toContain("Sinh nhật của Minh An")

		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-view-month-btn"]')!
		)
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-month-cell"]')
			).toHaveLength(42)
		})
		expect(
			view.container.querySelector('[data-slot="schedule-span-6-btn"]')
		).toBeNull()

		const nov20Cell = view.container.querySelector(
			'[data-slot="schedule-month-cell"][data-date="2026-11-20"]'
		) as HTMLElement
		expect(nov20Cell.textContent).toContain("Ngày Nhà giáo Việt Nam (20/11)")

		const nov25Cell = view.container.querySelector(
			'[data-slot="schedule-month-cell"][data-date="2026-11-25"]'
		) as HTMLElement
		expect(nov25Cell.textContent).toContain("Sinh nhật của Minh An")

		const holidaysCheckbox = view.container.querySelector(
			'[data-slot="schedule-toggle-holidays-checkbox"]'
		)!
		const birthdaysCheckbox = view.container.querySelector(
			'[data-slot="schedule-toggle-birthdays-checkbox"]'
		)!
		const undoBtn = view.container.querySelector(
			'[data-slot="schedule-undo-btn"]'
		) as HTMLButtonElement
		expect(undoBtn.disabled).toBe(true)

		fireEvent.click(holidaysCheckbox)
		await waitFor(() => {
			expect(nov20Cell.textContent).not.toContain(
				"Ngày Nhà giáo Việt Nam (20/11)"
			)
		})
		expect(nov25Cell.textContent).toContain("Sinh nhật của Minh An")
		expect(undoBtn.disabled).toBe(true)

		fireEvent.click(birthdaysCheckbox)
		await waitFor(() => {
			expect(nov25Cell.textContent).not.toContain("Sinh nhật của Minh An")
		})
		expect(undoBtn.disabled).toBe(true)

		fireEvent.click(holidaysCheckbox)
		fireEvent.click(birthdaysCheckbox)
		await waitFor(() => {
			expect(nov20Cell.textContent).toContain("Ngày Nhà giáo Việt Nam (20/11)")
			expect(nov25Cell.textContent).toContain("Sinh nhật của Minh An")
		})

		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-next-btn"]')!
		)
		await waitFor(() => {
			const dec25Cell = view.container.querySelector(
				'[data-slot="schedule-month-cell"][data-date="2026-12-25"]'
			)
			expect(dec25Cell).not.toBeNull()
			expect(dec25Cell?.textContent).toContain("Lễ Giáng sinh (25/12)")
		})

		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-prev-btn"]')!
		)
		await waitFor(() => {
			expect(
				view.container.querySelector(
					'[data-slot="schedule-month-cell"][data-date="2026-11-20"]'
				)
			).not.toBeNull()
		})

		const nov25DayBtn = view.container.querySelector(
			'[data-slot="schedule-month-cell"][data-date="2026-11-25"] [data-slot="schedule-month-day-btn"]'
		)!
		fireEvent.click(nov25DayBtn)
		await waitFor(() => {
			const tracks = view.container.querySelectorAll(
				'[data-slot="schedule-day-track"]'
			)
			expect(tracks).toHaveLength(1)
			expect(tracks[0]?.getAttribute("data-date")).toBe("2026-11-25")
		})
	})

	it("updates and clears UserAcademicProfile.birthDate without elevating guests and wires birthday pickers in /schedule and /settings", { timeout: 15_000 }, async () => {
		const registry = AtomRegistry.make()
		const afterSet = updateUserBirthDateInAtoms(registry, "2008-05-19")
		expect(afterSet.profile?.birthDate).toBe("2008-05-19")
		expect(isGuestAcademicProfile(afterSet.profile)).toBe(true)

		const afterClear = updateUserBirthDateInAtoms(registry, undefined)
		expect(afterClear.profile?.birthDate).toBeUndefined()
		expect(isGuestAcademicProfile(afterClear.profile)).toBe(true)

		const currentLoop = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => undefined
		)
		expect(currentLoop?.profile?.birthDate).toBeUndefined()

		const onUpdateScheduleBirthDate = vi.fn()
		const scheduleStorage = createMemoryStorageLayer()
		const schedulePersistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(scheduleStorage.layer)
		)
		const scheduleMachineAtom = createStudentScheduleMachineAtom(
			schedulePersistenceLayer
		)
		const scheduleView = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="vi">
					<StudentScheduleWorkspace
						signedInUserId={null}
						userBirthDate="2009-11-25"
						onUpdateBirthDate={onUpdateScheduleBirthDate}
						onBackToLearn={() => {}}
						machineAtom={scheduleMachineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		const sidebarBirthdayPicker = scheduleView.container.querySelector(
			'[data-slot="schedule-sidebar-birthday-picker"]'
		) as HTMLElement
		expect(sidebarBirthdayPicker).not.toBeNull()
		expect(sidebarBirthdayPicker.textContent).toContain("25/11/2009")

		expect(
			scheduleView.container.querySelectorAll(
				'[data-slot="schedule-mini-calendar"] select'
			)
		).toHaveLength(0)
		const miniMonthDropdown = scheduleView.container.querySelector<HTMLElement>(
			'[data-slot="schedule-mini-calendar"] [role="combobox"][aria-label="Chọn tháng"]'
		)
		const miniYearDropdown = scheduleView.container.querySelector<HTMLElement>(
			'[data-slot="schedule-mini-calendar"] [role="combobox"][aria-label="Chọn năm"]'
		)
		expect(miniMonthDropdown).not.toBeNull()
		expect(miniYearDropdown).not.toBeNull()

		fireEvent.click(sidebarBirthdayPicker)
		await waitFor(() => {
			expect(
				document.body.querySelector(
					'[data-slot="popover-popup"] [role="combobox"][aria-label="Chọn năm"]'
				)
			).not.toBeNull()
		})
		expect(
			document.body.querySelectorAll('[data-slot="popover-popup"] select')
		).toHaveLength(0)
		const birthdayYearCombobox = document.body.querySelector<HTMLElement>(
			'[data-slot="popover-popup"] [role="combobox"][aria-label="Chọn năm"]'
		)
		const birthdayMonthCombobox = document.body.querySelector<HTMLElement>(
			'[data-slot="popover-popup"] [role="combobox"][aria-label="Chọn tháng"]'
		)
		expect(birthdayYearCombobox).not.toBeNull()
		expect(birthdayMonthCombobox).not.toBeNull()

		fireEvent.click(birthdayYearCombobox!)
		await waitFor(() => {
			expect(
				document.body.querySelector(
					'[data-slot="calendar-dropdown-popup"][data-open]'
				)
			).not.toBeNull()
		})
		const birthdayYearOptions = Array.from(
			document.body.querySelectorAll<HTMLElement>(
				'[data-slot="calendar-dropdown-popup"][data-open] [role="option"]'
			)
		)
		expect(
			birthdayYearOptions.some((opt) => opt.textContent?.trim() === "2008")
		).toBe(true)
		fireEvent.click(birthdayYearCombobox!)
		await waitFor(() => {
			expect(
				document.body.querySelector(
					'[data-slot="calendar-dropdown-popup"][data-open]'
				)
			).toBeNull()
		})
		fireEvent.click(sidebarBirthdayPicker)

		const sidebarClearBtn = scheduleView.container.querySelector(
			'[data-slot="schedule-other-calendars"] button[aria-label="Xóa ngày sinh"]'
		) as HTMLButtonElement
		expect(sidebarClearBtn).not.toBeNull()
		fireEvent.click(sidebarClearBtn)
		expect(onUpdateScheduleBirthDate).toHaveBeenCalledWith(undefined)
		scheduleView.unmount()

		const onSaveBirthDate = vi.fn()
		const profile = {
			...createDefaultUserAcademicProfile(UserId.makeUnsafe("guest")),
			birthDate: "2008-11-15"
		}
		const settingsView = render(
			<AhademyI18nProvider initialLocale="vi">
				<UserSettingsScreen
					locale="vi"
					theme="light"
					profile={profile}
					onSaveAcademicProfile={vi.fn()}
					onSaveBirthDate={onSaveBirthDate}
					onSubmitTeacherVerification={vi.fn()}
					onSelectLocale={vi.fn()}
					onSelectTheme={vi.fn()}
					onOpenByokDrawer={vi.fn()}
				/>
			</AhademyI18nProvider>
		)

		const settingsPicker = settingsView.container.querySelector(
			'[data-slot="settings-birth-date-picker"]'
		) as HTMLElement
		expect(settingsPicker).not.toBeNull()
		expect(settingsPicker.textContent).toContain("15/11/2008")

		const clearBtn = settingsView.container.querySelector(
			'button[aria-label="Xóa ngày sinh"]'
		) as HTMLButtonElement
		expect(clearBtn).not.toBeNull()
		fireEvent.click(clearBtn)
		expect(onSaveBirthDate).toHaveBeenCalledWith(undefined)
	})

	it("uses TimePicker in ScheduleEntryDialog with auto-shifted end time, filtered end presets, and duration hints", { timeout: 15_000 }, async () => {
		Element.prototype.scrollIntoView = () => {}

		const storage = createMemoryStorageLayer()
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="en">
					<StudentScheduleWorkspace
						signedInUserId={null}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		await waitFor(() => {
			expect(
				view.container.querySelector('[data-slot="schedule-new-block-btn"]')
			).not.toBeNull()
		})

		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-new-block-btn"]')!
		)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-entry-dialog"]')
			).not.toBeNull()
		})

		const startGroup = document.body.querySelector<HTMLElement>(
			'[data-slot="schedule-form-start-select"]'
		)!
		const endGroup = document.body.querySelector<HTMLElement>(
			'[data-slot="schedule-form-end-select"]'
		)!
		expect(startGroup.getAttribute("role")).toBe("group")
		expect(endGroup.getAttribute("role")).toBe("group")

		const startTrigger = document.body.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-form-start-select-trigger"]'
		)!
		fireEvent.click(startTrigger)

		await waitFor(() => {
			expect(
				document.body.querySelector(
					'[data-slot="schedule-form-start-select-option"][data-value="14:00"]'
				)
			).not.toBeNull()
		})
		fireEvent.click(
			document.body.querySelector(
				'[data-slot="schedule-form-start-select-option"][data-value="14:00"]'
			)!
		)

		const endInputs = endGroup.querySelectorAll<HTMLInputElement>(
			'input[role="spinbutton"]'
		)
		await waitFor(() => {
			expect(endInputs[0]?.value).toBe("15")
			expect(endInputs[1]?.value).toBe("00")
		})
		expect(
			document.body.querySelector('[data-slot="schedule-form-error"]')
		).toBeNull()

		const endTrigger = document.body.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-form-end-select-trigger"]'
		)!
		fireEvent.click(endTrigger)

		await waitFor(() => {
			expect(
				document.body.querySelectorAll(
					'[data-slot="schedule-form-end-select-option"]'
				).length
			).toBeGreaterThan(0)
		})

		const endOptions = Array.from(
			document.body.querySelectorAll<HTMLButtonElement>(
				'[data-slot="schedule-form-end-select-option"]'
			)
		)
		expect(endOptions[0]?.dataset.value).toBe("14:15")
		expect(endOptions[0]?.textContent).toContain("15m")

		const endOption1530 = endOptions.find(
			(item) => item.dataset.value === "15:30"
		)
		expect(endOption1530).toBeDefined()
		expect(endOption1530?.textContent).toContain("1h 30m")
		fireEvent.click(endOption1530!)

		const titleInput = document.body.querySelector<HTMLInputElement>(
			'[data-slot="schedule-form-title-input"]'
		)!
		fireEvent.change(titleInput, { target: { value: "Physics lab" } })
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-form-save-btn"]')!
		)

		await waitFor(() => {
			expect(storage.getSnapshot().entries).toHaveLength(1)
			expect(storage.getSnapshot().entries[0]?.startMinute).toBe(840)
			expect(storage.getSnapshot().entries[0]?.endMinute).toBe(930)
		})
	})

	it("expands weekSpan on Today click when today is Sunday and defers weekSpan expansion during RecurringScopeDialog", { timeout: 15_000 }, async () => {
		const storage = createMemoryStorageLayer(
			encodeStudentScheduleSnapshotJson({
				entries: [
					{
						_tag: "RecurringWeeklyEntry",
						entryId: ScheduleEntryId.makeUnsafe("rec-mon"),
						title: "Toán Thứ 2",
						category: "study_block",
						daysOfWeek: [1],
						startMinute: 480,
						endMinute: 540,
						updatedAtEpochMs: 100
					}
				],
				overrides: []
			})
		)
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="en">
					<StudentScheduleWorkspace
						signedInUserId={null}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-29"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-day-header"]').length
			).toBe(6)
		})

		// 1. Open edit on the Monday recurring entry, add Sunday (weekday 7), save -> RecurringScopeDialog opens while weekSpan stays 6
		const blockEl = view.container.querySelector<HTMLElement>(
			'[data-slot="schedule-span"]'
		)!
		fireEvent.click(blockEl)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-entry-dialog"]')
			).not.toBeNull()
		})
		const sundayChip = document.body.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-weekday-chip-7"]'
		)!
		fireEvent.click(sundayChip)
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-form-save-btn"]')!
		)

		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-recurring-scope-dialog"]')
			).not.toBeNull()
		})
		expect(
			view.container.querySelectorAll('[data-slot="schedule-day-header"]').length
		).toBe(6)

		// Cancelling keeps weekSpan at 6
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-scope-cancel"]')!
		)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-recurring-scope-dialog"]')
			).toBeNull()
		})
		expect(
			view.container.querySelectorAll('[data-slot="schedule-day-header"]').length
		).toBe(6)

		// Open again, add Sunday, and confirm "every_week" -> now weekSpan expands to 7
		fireEvent.click(
			view.container.querySelector<HTMLElement>('[data-slot="schedule-span"]')!
		)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-weekday-chip-7"]')
			).not.toBeNull()
		})
		fireEvent.click(
			document.body.querySelector<HTMLButtonElement>(
				'[data-slot="schedule-weekday-chip-7"]'
			)!
		)
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-form-save-btn"]')!
		)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-scope-every-week"]')
			).not.toBeNull()
		})
		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-scope-every-week"]')!
		)
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-day-header"]').length
			).toBe(7)
		})

		// 2. Switch back to 6-day view, click Today (2026-11-29 Sunday) -> expands back to 7
		fireEvent.click(
			view.container.querySelector<HTMLButtonElement>(
				'[data-slot="schedule-span-6-btn"]'
			)!
		)
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-day-header"]').length
			).toBe(6)
		})
		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-today-btn"]')!
		)
		await waitFor(() => {
			expect(
				view.container.querySelectorAll('[data-slot="schedule-day-header"]').length
			).toBe(7)
		})
	})

	it("keeps guest persistence isolated and ignores guest userId for cloud sync", async () => {
		const fetchSpy = vi.spyOn(globalThis, "fetch")
		const storage = createMemoryStorageLayer()
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()

		try {
			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="en">
						<StudentScheduleWorkspace
							signedInUserId={UserId.makeUnsafe("guest")}
							onBackToLearn={() => {}}
							machineAtom={machineAtom}
							todayIsoDate="2026-11-23"
							currentMinute={420}
							initialAnchorDate="2026-11-23"
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			await waitFor(() => {
				expect(
					view.container
						.querySelector('[data-slot="schedule-sync-status"]')
						?.getAttribute("data-sync-status")
				).toBe("guest_local")
			})
			expect(fetchSpy).not.toHaveBeenCalled()
		} finally {
			fetchSpy.mockRestore()
		}
	})

	it("keeps anchorDate unchanged while browsing ScheduleMiniCalendar months until a day is selected", { timeout: 15_000 }, async () => {
		const storage = createMemoryStorageLayer()
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="en">
					<StudentScheduleWorkspace
						signedInUserId={null}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		await waitFor(() => {
			expect(
				view.container
					.querySelector('[data-slot="schedule-day-track"]')
					?.getAttribute("data-date")
			).toBe("2026-11-23")
		})

		const miniCalendar = view.container.querySelector(
			'[data-slot="schedule-mini-calendar"]'
		)!
		const nextMonthBtn = miniCalendar.querySelector<HTMLButtonElement>(
			'button[aria-label="Next month"]'
		)!
		expect(nextMonthBtn).not.toBeNull()

		fireEvent.click(nextMonthBtn)

		await waitFor(() => {
			const monthDropdown = miniCalendar.querySelector<HTMLElement>(
				'[role="combobox"][aria-label="Choose month"]'
			)
			expect(monthDropdown?.textContent?.trim()).toBe("Dec")
		})

		// Main grid anchorDate must NOT shift to 2026-12-01 while browsing months
		expect(
			view.container
				.querySelector('[data-slot="schedule-day-track"]')
				?.getAttribute("data-date")
		).toBe("2026-11-23")

		// Selecting December 15 intentionally updates anchorDate
		const dec15Btn = Array.from(
			miniCalendar.querySelectorAll<HTMLButtonElement>("button[data-day]")
		).find((btn) => btn.textContent?.trim() === "15")
		expect(dec15Btn).toBeDefined()
		fireEvent.click(dec15Btn!)

		await waitFor(() => {
			const trackDates = Array.from(
				view.container.querySelectorAll('[data-slot="schedule-day-track"]')
			).map((el) => el.getAttribute("data-date"))
			expect(trackDates).toContain("2026-12-15")
		})
	})

	it("ticks current-time hairline and Next Up card via a 60s interval and clears interval on unmount", { timeout: 15_000 }, async () => {
		vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] })
		vi.setSystemTime(new Date(2026, 10, 23, 7, 55, 0))
		const clearIntervalSpy = vi.spyOn(globalThis, "clearInterval")

		try {
			const seedSnapshot: StudentScheduleSnapshot = {
				entries: [
					{
						_tag: "OneOffEntry",
						entryId: ScheduleEntryId.makeUnsafe("live-clock-early"),
						title: "Morning Warmup",
						category: "study_block",
						date: "2026-11-23",
						startMinute: 480,
						endMinute: 540,
						updatedAtEpochMs: 100
					},
					{
						_tag: "OneOffEntry",
						entryId: ScheduleEntryId.makeUnsafe("live-clock-later"),
						title: "Afternoon Physics",
						category: "study_block",
						date: "2026-11-23",
						startMinute: 600,
						endMinute: 660,
						updatedAtEpochMs: 101
					}
				],
				overrides: []
			}
			const storage = createMemoryStorageLayer(
				encodeStudentScheduleSnapshotJson(seedSnapshot)
			)
			const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
				Layer.provide(storage.layer)
			)
			const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
			const registry = AtomRegistry.make()

			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="en">
						<StudentScheduleWorkspace
							signedInUserId={null}
							onBackToLearn={() => {}}
							machineAtom={machineAtom}
							initialAnchorDate="2026-11-23"
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			await waitFor(() => {
				expect(
					view.container.querySelector(
						'[data-slot="schedule-current-time-line"]'
					)
				).not.toBeNull()
			})

			const initialTop = view.container
				.querySelector<HTMLElement>('[data-slot="schedule-current-time-line"]')
				?.style.top
			const initialNextUp = Array.from(
				view.container.querySelectorAll('[data-slot="schedule-next-up-item"]')
			).map((el) => el.textContent)
			expect(initialNextUp[0]).toContain("Morning Warmup")

			// Advance past 09:00 so Morning Warmup has ended and hairline + Next Up advance
			vi.setSystemTime(new Date(2026, 10, 23, 9, 5, 0))
			vi.advanceTimersByTime(60_000)

			await waitFor(() => {
				const updatedTop = view.container
					.querySelector<HTMLElement>(
						'[data-slot="schedule-current-time-line"]'
					)
					?.style.top
				expect(updatedTop).not.toBe(initialTop)
				const updatedNextUp = Array.from(
					view.container.querySelectorAll('[data-slot="schedule-next-up-item"]')
				).map((el) => el.textContent)
				expect(updatedNextUp).toHaveLength(1)
				expect(updatedNextUp[0]).toContain("Afternoon Physics")
			})

			const callsBeforeUnmount = clearIntervalSpy.mock.calls.length
			view.unmount()
			await new Promise((resolve) => globalThis.setTimeout(resolve, 20))
			expect(clearIntervalSpy.mock.calls.length).toBeGreaterThan(
				callsBeforeUnmount
			)
		} finally {
			clearIntervalSpy.mockRestore()
			vi.useRealTimers()
		}
	})

	it("renders empty-title validation error directly under the Title input and caches planning bounds", { timeout: 15_000 }, async () => {
		const boundsA = resolveCalendarYearRangeBounds("planning")
		const boundsB = resolveCalendarYearRangeBounds("planning")
		expect(boundsA).toBe(boundsB)
		expect(boundsA.startMonth).toBe(boundsB.startMonth)
		expect(boundsA.endMonth).toBe(boundsB.endMonth)

		const storage = createMemoryStorageLayer()
		const persistenceLayer = createSchedulePersistenceServiceLive().pipe(
			Layer.provide(storage.layer)
		)
		const machineAtom = createStudentScheduleMachineAtom(persistenceLayer)
		const registry = AtomRegistry.make()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="en">
					<StudentScheduleWorkspace
						signedInUserId={null}
						onBackToLearn={() => {}}
						machineAtom={machineAtom}
						todayIsoDate="2026-11-23"
						currentMinute={420}
						initialAnchorDate="2026-11-23"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		await waitFor(() => {
			expect(
				view.container.querySelector('[data-slot="schedule-new-block-btn"]')
			).not.toBeNull()
		})

		fireEvent.click(
			view.container.querySelector('[data-slot="schedule-new-block-btn"]')!
		)
		await waitFor(() => {
			expect(
				document.body.querySelector('[data-slot="schedule-entry-dialog"]')
			).not.toBeNull()
		})

		fireEvent.click(
			document.body.querySelector('[data-slot="schedule-form-save-btn"]')!
		)

		await waitFor(() => {
			const titleError = document.body.querySelector(
				'[data-slot="schedule-form-title-error"]'
			)
			expect(titleError).not.toBeNull()
			expect(titleError?.textContent).toContain("Please enter a title.")
			const titleInput = document.body.querySelector(
				'[data-slot="schedule-form-title-input"]'
			)
			expect(titleError?.parentElement).toBe(titleInput?.parentElement)
		})

		// Must NOT display the empty-title error under the time pickers
		expect(
			document.body.querySelector('[data-slot="schedule-form-error"]')
		).toBeNull()
		expect(storage.getSnapshot().entries).toHaveLength(0)
	})
})
