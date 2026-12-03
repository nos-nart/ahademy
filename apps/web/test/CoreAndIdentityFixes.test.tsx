// @vitest-environment jsdom
import { createDefaultUserAcademicProfile, UserId } from "@ahademy/domain"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { AtomRegistry } from "effect/reactivity"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { AhademyAppShell } from "../src/AhademyAppShell"
import {
	hydrateAuthenticatedSessionInAtoms,
	syncOnboardingProfileToAuthServer,
	wipeUserScopedSessionState
} from "../src/domains/identity/atoms"
import { UserSettingsScreen } from "../src/domains/identity/UserSettingsScreen"
import { AhademyI18nProvider, useI18n } from "../src/i18n"
import * as paraglideRuntime from "../src/paraglide/runtime"
import { InlineMathQuickPicker } from "../src/shared/InlineMathQuickPicker"
import { LazyStemMarkdownEditor } from "../src/shared/LazyStemMarkdownEditor"

const jsonResp = (jsonText: string, status = 200): Response =>
	new Response(jsonText, {
		status,
		headers: { "content-type": "application/json" }
	})

afterEach(() => {
	cleanup()
	window.localStorage.clear()
	vi.restoreAllMocks()
})

function LocaleProbe() {
	const { locale, setLocale } = useI18n()
	return (
		<div>
			<span data-slot="probe-locale">{locale}</span>
			<button
				type="button"
				data-slot="probe-switch-en"
				onClick={() => setLocale("en")}
			>
				EN
			</button>
			<button
				type="button"
				data-slot="probe-switch-vi"
				onClick={() => setLocale("vi")}
			>
				VI
			</button>
		</div>
	)
}

describe("Web core & identity regressions", () => {
	it("syncs AhademyI18nProvider with paraglideSetLocale on mount and initialLocale updates without render-phase setState", async () => {
		const setLocaleSpy = vi.spyOn(paraglideRuntime, "setLocale")
		const view = render(
			<AhademyI18nProvider initialLocale="en">
				<LocaleProbe />
			</AhademyI18nProvider>
		)

		expect(
			view.container.querySelector('[data-slot="probe-locale"]')?.textContent
		).toBe("en")
		await waitFor(() => {
			expect(setLocaleSpy).toHaveBeenCalledWith("en", { reload: false })
		})
		expect(document.cookie).toContain("PARAGLIDE_LOCALE=en")

		view.rerender(
			<AhademyI18nProvider initialLocale="vi">
				<LocaleProbe />
			</AhademyI18nProvider>
		)
		expect(
			view.container.querySelector('[data-slot="probe-locale"]')?.textContent
		).toBe("vi")
		await waitFor(() => {
			expect(setLocaleSpy).toHaveBeenCalledWith("vi", { reload: false })
		})
		expect(document.cookie).toContain("PARAGLIDE_LOCALE=vi")

		fireEvent.click(
			view.container.querySelector('[data-slot="probe-switch-en"]')!
		)
		expect(
			view.container.querySelector('[data-slot="probe-locale"]')?.textContent
		).toBe("en")
		expect(setLocaleSpy).toHaveBeenLastCalledWith("en", { reload: false })

		view.rerender(
			<AhademyI18nProvider initialLocale="vi">
				<LocaleProbe />
			</AhademyI18nProvider>
		)
		fireEvent.click(
			view.container.querySelector('[data-slot="probe-switch-vi"]')!
		)
		expect(setLocaleSpy).toHaveBeenLastCalledWith("vi", { reload: false })
	})

	it("isolates InlineMathQuickPicker and LazyStemMarkdownEditor local state without unbounded Atom.family leaks", () => {
		const firstPicker = render(
			<AhademyI18nProvider initialLocale="vi">
				<InlineMathQuickPicker onInsertLatex={() => {}} />
			</AhademyI18nProvider>
		)
		fireEvent.click(
			firstPicker.container.querySelector(
				'[data-slot="inline-math-quick-picker-trigger"]'
			)!
		)
		expect(
			firstPicker.container
				.querySelector('[data-slot="inline-math-quick-picker-trigger"]')
				?.getAttribute("aria-expanded")
		).toBe("true")
		firstPicker.unmount()

		const secondPicker = render(
			<AhademyI18nProvider initialLocale="vi">
				<InlineMathQuickPicker onInsertLatex={() => {}} />
			</AhademyI18nProvider>
		)
		expect(
			secondPicker.container
				.querySelector('[data-slot="inline-math-quick-picker-trigger"]')
				?.getAttribute("aria-expanded")
		).toBe("false")
		secondPicker.unmount()

		const firstEditor = render(
			<AhademyI18nProvider initialLocale="vi">
				<LazyStemMarkdownEditor
					docId="inline-math-1"
					value="x^2"
					onChange={() => {}}
					variant="inline"
					ariaLabel="Inline math"
				/>
			</AhademyI18nProvider>
		)
		const fallbackInput = firstEditor.container.querySelector("input")
		expect(fallbackInput).not.toBeNull()
		fireEvent.focus(fallbackInput!)
		firstEditor.unmount()

		const secondEditor = render(
			<AhademyI18nProvider initialLocale="vi">
				<LazyStemMarkdownEditor
					docId="inline-math-2"
					value="y^2"
					onChange={() => {}}
					variant="inline"
					ariaLabel="Inline math 2"
				/>
			</AhademyI18nProvider>
		)
		expect(secondEditor.container.querySelector("input")?.value).toBe("y^2")
		secondEditor.unmount()
	})

	it("wipes all user-scoped localStorage keys, prefixes, and ahademy-preferences-db unconditionally even when lazy routes have not mounted", () => {
		const registry = AtomRegistry.make()
		const deleteDatabaseSpy = vi.fn()
		const originalIndexedDb = globalThis.indexedDB
		Object.defineProperty(globalThis, "indexedDB", {
			configurable: true,
			value: {
				deleteDatabase: deleteDatabaseSpy
			}
		})

		try {
			window.localStorage.setItem("ahademy:applications-view-mode:v1", "stack")
			window.localStorage.setItem(
				"ahademy:preferences:applications-view-mode:v1",
				"stack"
			)
			window.localStorage.setItem("ahademy:student-progress:v1", "{}")
			window.localStorage.setItem(
				"ahademy:awarded-proposal-vote-xp-ids:v1",
				'["p1"]'
			)
			window.localStorage.setItem("ahademy:published-exam:v1", "{}")
			window.localStorage.setItem("ahademy:published-exam-catalog:v1", "[]")
			window.localStorage.setItem("ahademy:whiteboard:exam:e1:q1", "{}")
			window.localStorage.setItem("ahademy:ui-theme:v1", "dark")

			wipeUserScopedSessionState(registry)

			expect(
				window.localStorage.getItem("ahademy:applications-view-mode:v1")
			).toBeNull()
			expect(
				window.localStorage.getItem(
					"ahademy:preferences:applications-view-mode:v1"
				)
			).toBeNull()
			expect(
				window.localStorage.getItem("ahademy:student-progress:v1")
			).toBeNull()
			expect(
				window.localStorage.getItem("ahademy:awarded-proposal-vote-xp-ids:v1")
			).toBeNull()
			expect(
				window.localStorage.getItem("ahademy:published-exam:v1")
			).toBeNull()
			expect(
				window.localStorage.getItem("ahademy:published-exam-catalog:v1")
			).toBeNull()
			expect(
				window.localStorage.getItem("ahademy:whiteboard:exam:e1:q1")
			).toBeNull()
			expect(window.localStorage.getItem("ahademy:ui-theme:v1")).toBe("dark")
			expect(deleteDatabaseSpy).toHaveBeenCalledWith("ahademy-preferences-db")
		} finally {
			Object.defineProperty(globalThis, "indexedDB", {
				configurable: true,
				value: originalIndexedDb
			})
			registry.dispose()
		}
	})

	it(
		"hydrates focusSubjectsJson, syncs UserSettingsScreen preferences when same-user profile updates, and surfaces sync errors instead of claiming Saved",
		{ timeout: 20_000 },
		async () => {
		const registry = AtomRegistry.make()
		try {
			const hydrated = hydrateAuthenticatedSessionInAtoms(registry, {
				id: "user-sync-1",
				email: "sync@ahademy.vn",
				name: "Minh Sync",
				role: "user",
				gradeOrTrack: "grade_11",
				schoolName: "THPT Chu Văn An",
				focusSubjectsJson: ["physics", "chemistry"],
				onboardingCompleted: true
			})
			expect(hydrated.profile?.focusSubjects).toEqual(["physics", "chemistry"])

			const failedSync = await syncOnboardingProfileToAuthServer(
				{ name: "Minh Sync" },
				{
					fetchImpl: async () =>
						jsonResp(JSON.stringify({ message: "Database unavailable" }), 503)
				}
			)
			expect(failedSync.ok).toBe(false)
			if (!failedSync.ok) {
				expect(failedSync.error.message).toBe("Database unavailable")
			}

			const initialProfile = {
				...createDefaultUserAcademicProfile(UserId.makeUnsafe("user-same-1")),
				displayName: "Minh",
				email: "minh@ahademy.vn",
				gradeOrTrack: "grade_10" as const,
				focusSubjects: ["math" as const],
				authStatus: "authenticated" as const,
				onboardingCompleted: true
			}
			const onSavePrefs = vi.fn()
			const settingsView = render(
				<AhademyI18nProvider initialLocale="en">
					<UserSettingsScreen
						locale="en"
						theme="light"
						profile={initialProfile}
						onSaveAcademicProfile={vi.fn()}
						onSaveLearningPreferences={onSavePrefs}
						onSubmitTeacherVerification={vi.fn()}
						onSelectLocale={vi.fn()}
						onSelectTheme={vi.fn()}
						onOpenByokDrawer={vi.fn()}
					/>
				</AhademyI18nProvider>
			)
			expect(
				settingsView.container.querySelector(
					'[data-slot="preferences-grade-select"]'
				)?.textContent
			).toContain("10")

			settingsView.rerender(
				<AhademyI18nProvider initialLocale="en">
					<UserSettingsScreen
						locale="en"
						theme="light"
						profile={{
							...initialProfile,
							gradeOrTrack: "grade_12",
							focusSubjects: ["physics"]
						}}
						onSaveAcademicProfile={vi.fn()}
						onSaveLearningPreferences={onSavePrefs}
						onSubmitTeacherVerification={vi.fn()}
						onSelectLocale={vi.fn()}
						onSelectTheme={vi.fn()}
						onOpenByokDrawer={vi.fn()}
					/>
				</AhademyI18nProvider>
			)
			expect(
				settingsView.container.querySelector(
					'[data-slot="preferences-grade-select"]'
				)?.textContent
			).toContain("12")
			settingsView.unmount()

			const updatePayloads: Array<Record<string, unknown>> = []
			let shouldFailUpdate = true
			vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
				const url = String(input)
				if (url.includes("/api/auth/get-session")) {
					return jsonResp(
						JSON.stringify({
							session: {
								id: "sess-settings-1",
								userId: "user-settings-1",
								expiresAt: "2027-01-01T00:00:00.000Z"
							},
							user: {
								id: "user-settings-1",
								email: "settings@ahademy.vn",
								name: "Lan Settings",
								role: "user",
								gradeOrTrack: "grade_12",
								schoolName: "THPT Chu Văn An",
								onboardingCompleted: true,
								focusSubjectsJson: ["math"],
								teacherVerificationStatus: "none",
								banned: false
							}
						})
					)
				}
				if (url.endsWith("/api/auth/update-user")) {
					updatePayloads.push(
						JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>
					)
					if (shouldFailUpdate) {
						return jsonResp(
							JSON.stringify({ message: "Sync rejected by server" }),
							500
						)
					}
					return jsonResp(JSON.stringify({ status: true }))
				}
				return jsonResp("null")
			})

			const shellRegistry = AtomRegistry.make()
			hydrateAuthenticatedSessionInAtoms(shellRegistry, {
				id: "user-settings-1",
				email: "settings@ahademy.vn",
				name: "Lan Settings",
				role: "user",
				gradeOrTrack: "grade_12",
				schoolName: "THPT Chu Văn An",
				onboardingCompleted: true,
				focusSubjectsJson: ["math"],
				teacherVerificationStatus: "none",
				banned: false
			})
			const shellView = render(
				<AhademyAppShell
					initialTab="settings"
					initialLocale="en"
					atomRegistry={shellRegistry}
				/>
			)

			const saveProfileBtn = await waitFor(
				() => {
					const btn = shellView.container.querySelector<HTMLButtonElement>(
						'[data-slot="save-academic-profile-button"]'
					)
					expect(btn).not.toBeNull()
					return btn!
				},
				{ timeout: 10_000 }
			)
			fireEvent.click(saveProfileBtn)
			await waitFor(() => {
				const errBanner = shellView.container.querySelector(
					'[data-slot="academic-profile-error-banner"]'
				)
				expect(errBanner).not.toBeNull()
				expect(errBanner?.textContent).toBe("Sync rejected by server")
			})
			expect(
				shellView.container.querySelector(
					'[data-slot="academic-profile-saved-banner"]'
				)
			).toBeNull()

			shouldFailUpdate = false
			const subjectButtons = shellView.container.querySelectorAll<HTMLButtonElement>(
				'[data-slot="preferences-subject-toggle"]'
			)
			const physicsBtn = Array.from(subjectButtons).find((btn) =>
				btn.textContent?.includes("Physics")
			)
			expect(physicsBtn).toBeDefined()
			fireEvent.click(physicsBtn!)
			fireEvent.click(
				shellView.container.querySelector(
					'[data-slot="save-learning-preferences-button"]'
				)!
			)
			await waitFor(() => {
				expect(
					shellView.container.querySelector(
						'[data-slot="academic-profile-saved-banner"]'
					)
				).not.toBeNull()
			})
			const lastUpdatePayload = updatePayloads[updatePayloads.length - 1]
			expect(lastUpdatePayload?.["focusSubjectsJson"]).toContain("physics")
			shellRegistry.dispose()
		} finally {
			registry.dispose()
		}
		}
	)
})
