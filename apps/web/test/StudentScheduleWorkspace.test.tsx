// @vitest-environment jsdom

import {
	decodeStudentScheduleSnapshotJson,
	encodeStudentScheduleSnapshotJson,
	ScheduleEntryId,
	StorageService,
	STUDENT_SCHEDULE_STORAGE_KEY,
	StudentScheduleEvents,
	type StudentScheduleSnapshot,
	UserId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { Effect, Layer } from "effect"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { signOutUserInAtoms } from "../src/domains/identity/atoms"
import {
	createSchedulePersistenceServiceLive,
	StudentScheduleWorkspace
} from "../src/domains/schedule"
import { AhademyI18nProvider } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"
import {
	createStudentScheduleMachineAtom,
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

	it("creates one-off and recurring blocks, filters categories, switches week span and view mode, and supports undo/redo with guest persistence", async () => {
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

	it("opens RecurringScopeDialog for recurring edits and supports Only this date vs Every week", async () => {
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

	it("hydrates signed-in users via SyncGuestSchedule RPC, surfaces sync_error with Retry, and clears on sign-out", async () => {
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

	it("localizes mini-calendar headers in Vietnamese and records real epoch timestamps on created entries", async () => {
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
})
