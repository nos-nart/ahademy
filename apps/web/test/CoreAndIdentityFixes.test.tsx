// @vitest-environment jsdom
import {
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	IsoDateString,
	ProviderConfigService,
	StorageService,
	StudentLearningLoopState,
	UserId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { Deferred, Effect, Fiber, Layer, Result, Schema } from "effect"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { AhademyAppShell } from "../src/AhademyAppShell"
import {
	hydrateAuthenticatedSessionInAtoms,
	hydrateAuthenticatedSessionOnceFromServer,
	pendingAvatarPreviewAtom,
	removeUserAvatarOptimistically,
	saveAcademicProfileOptimistically,
	saveLearningPreferencesOptimistically,
	signOutSessionWithServer,
	signOutUserInAtoms,
	syncOnboardingProfileToAuthServer,
	updateUserBirthDateInAtoms,
	uploadUserAvatarOptimistically,
	wipeUserScopedSessionState
} from "../src/domains/identity/atoms"
import { UserSettingsScreen } from "../src/domains/identity/UserSettingsScreen"
import { DressedAvatar } from "../src/domains/progress/AvatarDressingAndBadges"
import {
	clearBootScrubbedSignedInUserId,
	EMPTY_PROGRESS_VIEW_DATA,
	loadStudentProgressFromStorage,
	STUDENT_PROGRESS_STORAGE_KEY,
	studentProgressAtom
} from "../src/domains/progress/atoms"
import { AhademyI18nProvider, useI18n } from "../src/i18n"
import * as paraglideRuntime from "../src/paraglide/runtime"
import { AuthApiError } from "../src/shared/auth-client"
import { prepareAvatarUploadEffect } from "../src/shared/file-import"
import { InlineMathQuickPicker } from "../src/shared/InlineMathQuickPicker"
import { LazyStemMarkdownEditor } from "../src/shared/LazyStemMarkdownEditor"
import {
	BYOK_ENABLED_PROVIDERS_STORAGE_KEY,
	clearByokBrowserStorage,
	getProviderBaseUrlStorageKey,
	getProviderCustomModelsStorageKey,
	getProviderKeyStorageKey
} from "../src/shared/byok-storage"
import {
	sanitizeInternalRedirectPath,
	sanitizePostAuthRedirectPath
} from "../src/domains/identity/redirect"
import { makeProviderConfigServiceLive } from "../src/shared/provider-config-service-live"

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

	it("rolls back failed optimistic academic & preferences saves slice-safely and honors session generation fences on sign-out", async () => {
		const registry = AtomRegistry.make()
		try {
			hydrateAuthenticatedSessionInAtoms(registry, {
				id: "user-rollback-1",
				email: "rollback@ahademy.vn",
				name: "Minh Original",
				image: "/api/avatars/user-rollback-1/orig1234.webp",
				role: "user",
				gradeOrTrack: "grade_11",
				schoolName: "THPT Chu Văn An",
				targetSchoolName: "Đại học Bách khoa Hà Nội",
				focusSubjectsJson: ["math"],
				onboardingCompleted: true
			})
			updateUserBirthDateInAtoms(registry, IsoDateString.makeUnsafe("2009-05-12"))

			let resolveFailedSave: ((res: Response) => void) | undefined
			const deferredFailFetch: typeof fetch = () =>
				new Promise<Response>((resolve) => {
					resolveFailedSave = resolve
				})

			const academicPromise = saveAcademicProfileOptimistically(
				registry,
				{
					displayName: "Minh Optimistic",
					gradeOrTrack: "grade_11",
					schoolName: "THPT Mới",
					targetSchoolName: "Đại học Ngoại thương",
					focusSubjects: ["math"]
				},
				{ fetchImpl: deferredFailFetch }
			)

			const midState = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			)
			expect(midState.profile?.displayName).toBe("Minh Optimistic")
			expect(midState.profile?.schoolName).toBe("THPT Mới")

			// Mutate an unrelated slice while the academic save is still in flight
			updateUserBirthDateInAtoms(registry, IsoDateString.makeUnsafe("2009-08-20"))

			resolveFailedSave?.(
				jsonResp(JSON.stringify({ message: "Database rejected update" }), 500)
			)
			const academicResult = await academicPromise
			expect(academicResult.ok).toBe(false)

			const afterAcademicRollback = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			)
			expect(afterAcademicRollback.profile?.displayName).toBe("Minh Original")
			expect(afterAcademicRollback.profile?.schoolName).toBe("THPT Chu Văn An")
			expect(afterAcademicRollback.profile?.targetSchoolName).toBe(
				"Đại học Bách khoa Hà Nội"
			)
			expect(afterAcademicRollback.profile?.birthDate).toBe("2009-08-20")
			expect(afterAcademicRollback.profile?.avatarUrl).toBe(
				"/api/avatars/user-rollback-1/orig1234.webp"
			)

			// Preferences slice rollback preserves displayName and birthDate
			const failedPrefs = await saveLearningPreferencesOptimistically(
				registry,
				{
					gradeOrTrack: "grade_12",
					focusSubjects: ["physics", "chemistry"],
					focusedTopicSlugs: ["oscillations"],
					preferredDifficulty: "advanced",
					preferProfileFilterOnHome: true
				},
				{
					fetchImpl: async () =>
						jsonResp(JSON.stringify({ message: "Preferences failed" }), 500)
				}
			)
			expect(failedPrefs.ok).toBe(false)
			const afterPrefsRollback = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			)
			expect(afterPrefsRollback.profile?.gradeOrTrack).toBe("grade_11")
			expect(afterPrefsRollback.profile?.focusSubjects).toEqual(["math"])
			expect(afterPrefsRollback.profile?.displayName).toBe("Minh Original")
			expect(afterPrefsRollback.profile?.birthDate).toBe("2009-08-20")

			// Session generation fence: a failure arriving after sign-out must NOT resurrect the signed-out user
			let resolvePostSignOutFail: ((res: Response) => void) | undefined
			const postSignOutPromise = saveAcademicProfileOptimistically(
				registry,
				{
					displayName: "Before SignOut",
					gradeOrTrack: "grade_11",
					schoolName: "THPT Chu Văn An",
					focusSubjects: ["math"]
				},
				{
					fetchImpl: () =>
						new Promise<Response>((resolve) => {
							resolvePostSignOutFail = resolve
						})
				}
			)
			await signOutSessionWithServer(registry, {
				fetchImpl: async () => jsonResp(JSON.stringify({ success: true }))
			})
			resolvePostSignOutFail?.(
				jsonResp(JSON.stringify({ message: "Unauthorized" }), 401)
			)
			await postSignOutPromise
			const postSignOutState = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			)
			expect(String(postSignOutState.profile?.userId)).toBe("guest")
			expect(postSignOutState.profile?.authStatus).toBe("guest")
		} finally {
			registry.dispose()
		}
	})

	it("hydrates and clears user.image, manages transient blob preview without persisting to localStorage, and rolls back failed avatar upload/remove", async () => {
		const registry = AtomRegistry.make()
		const revokedUrls: Array<string> = []
		const originalRevoke = globalThis.URL.revokeObjectURL
		Object.defineProperty(globalThis.URL, "revokeObjectURL", {
			configurable: true,
			value: (url: string) => {
				revokedUrls.push(url)
			}
		})

		try {
			const hydratedWithImage = hydrateAuthenticatedSessionInAtoms(registry, {
				id: "user-avatar-1",
				email: "avatar@ahademy.vn",
				name: "Lan Avatar",
				image: "https://lh3.googleusercontent.com/a/avatar-1",
				role: "user",
				onboardingCompleted: true
			})
			expect(hydratedWithImage.profile?.avatarUrl).toBe(
				"https://lh3.googleusercontent.com/a/avatar-1"
			)

			const hydratedPreserved = hydrateAuthenticatedSessionInAtoms(registry, {
				id: "user-avatar-1",
				email: "avatar@ahademy.vn",
				name: "Lan Avatar",
				role: "user",
				onboardingCompleted: true
			})
			expect(hydratedPreserved.profile?.avatarUrl).toBe(
				"https://lh3.googleusercontent.com/a/avatar-1"
			)

			const hydratedCleared = hydrateAuthenticatedSessionInAtoms(registry, {
				id: "user-avatar-1",
				email: "avatar@ahademy.vn",
				name: "Lan Avatar",
				image: null,
				role: "user",
				onboardingCompleted: true
			})
			expect(hydratedCleared.profile?.avatarUrl).toBeUndefined()

			const samplePngBytes = new Uint8Array([
				0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d
			])
			let resolveUpload: ((res: Response) => void) | undefined
			const uploadPromise = uploadUserAvatarOptimistically(
				registry,
				{
					bytes: samplePngBytes,
					contentType: "image/png",
					byteLength: samplePngBytes.byteLength,
					previewObjectUrl: "blob:https://ahademy.vn/preview-1"
				},
				{
					fetchImpl: () =>
						new Promise<Response>((resolve) => {
							resolveUpload = resolve
						})
				}
			)

			expect(registry.get(pendingAvatarPreviewAtom)).toEqual({
				userId: UserId.makeUnsafe("user-avatar-1"),
				previewUrl: "blob:https://ahademy.vn/preview-1"
			})
			expect(
				window.localStorage.getItem(STUDENT_PROGRESS_STORAGE_KEY) ?? ""
			).not.toContain("blob:")

			resolveUpload?.(
				jsonResp(
					JSON.stringify({
						avatarUrl: "/api/avatars/user-avatar-1/abc12345.png",
						contentType: "image/png",
						byteLength: samplePngBytes.byteLength
					})
				)
			)
			const uploadOk = await uploadPromise
			expect(uploadOk).toEqual({
				ok: true,
				avatarUrl: "/api/avatars/user-avatar-1/abc12345.png"
			})
			expect(registry.get(pendingAvatarPreviewAtom)).toBeNull()
			expect(revokedUrls).toContain("blob:https://ahademy.vn/preview-1")
			expect(
				AsyncResult.getOrElse(
					registry.get(studentProgressAtom),
					() => EMPTY_PROGRESS_VIEW_DATA
				).profile?.avatarUrl
			).toBe("/api/avatars/user-avatar-1/abc12345.png")

			// Failed upload reverts preview and keeps prior persisted avatarUrl
			const failedUpload = await uploadUserAvatarOptimistically(
				registry,
				{
					bytes: samplePngBytes,
					contentType: "image/png",
					byteLength: samplePngBytes.byteLength,
					previewObjectUrl: "blob:https://ahademy.vn/preview-fail"
				},
				{
					fetchImpl: async () =>
						jsonResp(JSON.stringify({ message: "R2 upload failed" }), 503)
				}
			)
			expect(failedUpload.ok).toBe(false)
			expect(registry.get(pendingAvatarPreviewAtom)).toBeNull()
			expect(revokedUrls).toContain("blob:https://ahademy.vn/preview-fail")
			expect(
				AsyncResult.getOrElse(
					registry.get(studentProgressAtom),
					() => EMPTY_PROGRESS_VIEW_DATA
				).profile?.avatarUrl
			).toBe("/api/avatars/user-avatar-1/abc12345.png")

			// Failed remove rolls back prior avatarUrl
			const failedRemove = await removeUserAvatarOptimistically(registry, {
				fetchImpl: async () =>
					jsonResp(JSON.stringify({ message: "Delete failed" }), 500)
			})
			expect(failedRemove.ok).toBe(false)
			expect(
				AsyncResult.getOrElse(
					registry.get(studentProgressAtom),
					() => EMPTY_PROGRESS_VIEW_DATA
				).profile?.avatarUrl
			).toBe("/api/avatars/user-avatar-1/abc12345.png")

			// Successful remove clears avatarUrl
			const okRemove = await removeUserAvatarOptimistically(registry, {
				fetchImpl: async () => jsonResp(JSON.stringify({ avatarUrl: null }))
			})
			expect(okRemove).toEqual({ ok: true, avatarUrl: undefined })
			expect(
				AsyncResult.getOrElse(
					registry.get(studentProgressAtom),
					() => EMPTY_PROGRESS_VIEW_DATA
				).profile?.avatarUrl
			).toBeUndefined()
		} finally {
			Object.defineProperty(globalThis.URL, "revokeObjectURL", {
				configurable: true,
				value: originalRevoke
			})
			registry.dispose()
		}
	})

	it("validates avatar files in prepareAvatarUploadEffect, renders DressedAvatar image with error fallback, and wires UserSettingsScreen avatar upload/remove UI", async () => {
		const svgFile = new File(["<svg></svg>"], "bad.svg", {
			type: "image/svg+xml"
		})
		const svgRes = await Effect.runPromise(
			Effect.result(prepareAvatarUploadEffect(svgFile))
		)
		expect(Result.isFailure(svgRes)).toBe(true)
		if (Result.isFailure(svgRes)) {
			expect(svgRes.failure.code).toBe("UNSUPPORTED_TYPE")
		}

		const emptyFile = new File([], "empty.png", { type: "image/png" })
		const emptyRes = await Effect.runPromise(
			Effect.result(prepareAvatarUploadEffect(emptyFile))
		)
		expect(Result.isFailure(emptyRes)).toBe(true)
		if (Result.isFailure(emptyRes)) {
			expect(emptyRes.failure.code).toBe("EMPTY_FILE")
		}

		const pngBytes = new Uint8Array([
			0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d
		])
		const validPng = new File([pngBytes], "avatar.png", { type: "image/png" })
		const pngRes = await Effect.runPromise(
			Effect.result(prepareAvatarUploadEffect(validPng))
		)
		expect(Result.isSuccess(pngRes)).toBe(true)
		if (Result.isSuccess(pngRes)) {
			expect(pngRes.success.contentType).toBe("image/png")
			expect(pngRes.success.byteLength).toBe(pngBytes.byteLength)
		}

		// DressedAvatar renders image inside circular clip (outer div NOT overflow-hidden), falls back on error, recovers on new avatarUrl
		const avatarView = render(
			<DressedAvatar
				displayName="Nguyễn Minh Anh"
				avatarUrl="/api/avatars/user-1/abc12345.webp"
				frameId="rank-gold"
				accessoryId="victory-crown"
				size="lg"
			/>
		)
		const outerAvatar = avatarView.container.querySelector(
			'[data-slot="dressed-avatar"]'
		)
		expect(outerAvatar?.className).not.toContain("overflow-hidden")
		const imgEl = avatarView.container.querySelector<HTMLImageElement>(
			'[data-slot="dressed-avatar-image"]'
		)
		expect(imgEl).not.toBeNull()
		expect(imgEl?.getAttribute("src")).toBe("/api/avatars/user-1/abc12345.webp")

		fireEvent.error(imgEl!)
		expect(
			avatarView.container.querySelector('[data-slot="dressed-avatar-image"]')
		).toBeNull()
		expect(
			avatarView.container.querySelector('[data-slot="dressed-avatar-initials"]')
				?.textContent
		).toBe("NM")

		avatarView.rerender(
			<DressedAvatar
				displayName="Nguyễn Minh Anh"
				avatarUrl="/api/avatars/user-1/def67890.webp"
				frameId="rank-gold"
				accessoryId="victory-crown"
				size="lg"
			/>
		)
		expect(
			avatarView.container
				.querySelector('[data-slot="dressed-avatar-image"]')
				?.getAttribute("src")
		).toBe("/api/avatars/user-1/def67890.webp")
		avatarView.unmount()

		// UserSettingsScreen avatar controls
		const profileWithoutAvatar = {
			...createDefaultUserAcademicProfile(UserId.makeUnsafe("user-ui-avatar-1")),
			displayName: "Minh Anh",
			email: "minhanh@ahademy.vn",
			authStatus: "authenticated" as const,
			onboardingCompleted: true
		}
		const onUploadAvatar = vi.fn(async () => ({
			ok: true as const,
			avatarUrl: "/api/avatars/user-ui-avatar-1/abc12345.png"
		}))
		const onRemoveAvatar = vi.fn(async () => ({
			ok: false as const,
			error: new AuthApiError({
				status: 503,
				code: "AVATAR_STORAGE_UNAVAILABLE",
				message: "Storage offline"
			})
		}))

		const settingsView = render(
			<AhademyI18nProvider initialLocale="en">
				<UserSettingsScreen
					locale="en"
					theme="light"
					profile={profileWithoutAvatar}
					onSaveAcademicProfile={vi.fn()}
					onUploadAvatar={onUploadAvatar}
					onRemoveAvatar={onRemoveAvatar}
					onSubmitTeacherVerification={vi.fn()}
					onSelectLocale={vi.fn()}
					onSelectTheme={vi.fn()}
					onOpenByokDrawer={vi.fn()}
				/>
			</AhademyI18nProvider>
		)
		expect(
			settingsView.container.querySelector(
				'[data-slot="settings-avatar-upload-button"]'
			)
		).not.toBeNull()
		expect(
			settingsView.container.querySelector(
				'[data-slot="settings-avatar-remove-button"]'
			)
		).toBeNull()

		const fileInput = settingsView.container.querySelector<HTMLInputElement>(
			'[data-slot="profile-avatar-file-input"]'
		)!
		fireEvent.change(fileInput, { target: { files: [svgFile] } })
		await waitFor(() => {
			const errBanner = settingsView.container.querySelector(
				'[data-slot="academic-profile-error-banner"]'
			)
			expect(errBanner?.textContent).toContain("PNG, JPEG, and WebP")
		})
		expect(onUploadAvatar).not.toHaveBeenCalled()

		fireEvent.change(fileInput, { target: { files: [validPng] } })
		await waitFor(() => {
			expect(onUploadAvatar).toHaveBeenCalledTimes(1)
			const okBanner = settingsView.container.querySelector(
				'[data-slot="academic-profile-saved-banner"]'
			)
			expect(okBanner?.textContent).toContain("Updated your profile photo")
		})

		settingsView.rerender(
			<AhademyI18nProvider initialLocale="en">
				<UserSettingsScreen
					locale="en"
					theme="light"
					profile={{
						...profileWithoutAvatar,
						avatarUrl: "/api/avatars/user-ui-avatar-1/abc12345.png"
					}}
					onSaveAcademicProfile={vi.fn()}
					onUploadAvatar={onUploadAvatar}
					onRemoveAvatar={onRemoveAvatar}
					onSubmitTeacherVerification={vi.fn()}
					onSelectLocale={vi.fn()}
					onSelectTheme={vi.fn()}
					onOpenByokDrawer={vi.fn()}
				/>
			</AhademyI18nProvider>
		)
		const removeBtn = settingsView.container.querySelector<HTMLButtonElement>(
			'[data-slot="settings-avatar-remove-button"]'
		)
		expect(removeBtn).not.toBeNull()
		fireEvent.click(removeBtn!)
		await waitFor(() => {
			expect(onRemoveAvatar).toHaveBeenCalledTimes(1)
			const errBanner = settingsView.container.querySelector(
				'[data-slot="academic-profile-error-banner"]'
			)
			expect(errBanner?.textContent).toContain(
				"Could not save your profile photo right now"
			)
		})
		settingsView.unmount()
	})

	it("tracks boot-scrubbed signed-in userId to wipe BYOK storage on expired session or cross-user switch while preserving it on same-user reload", async () => {
		const encodeLoopState = Schema.encodeSync(
			Schema.fromJsonString(StudentLearningLoopState)
		)
		const openAiKey = getProviderKeyStorageKey("openai")
		const userA = UserId.makeUnsafe("user-boot-scrub-a")
		const seedBootScrubbedUserA = () => {
			clearBootScrubbedSignedInUserId()
			window.localStorage.setItem(
				STUDENT_PROGRESS_STORAGE_KEY,
				encodeLoopState(createEmptyLearningLoopState(userA))
			)
			window.sessionStorage.setItem(openAiKey, "sk-secret-user-a")
			window.localStorage.setItem(openAiKey, "sk-secret-user-a-remembered")
			const bootLoaded = loadStudentProgressFromStorage()
			expect(String(bootLoaded.summary.userId)).toBe("guest")
			expect(
				window.localStorage.getItem(STUDENT_PROGRESS_STORAGE_KEY)
			).toBeNull()
		}

		// 1. Expired session -> Option.none() from server wipes User A BYOK keys
		seedBootScrubbedUserA()
		vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResp("null"))
		const expiredRegistry = AtomRegistry.make()
		await hydrateAuthenticatedSessionOnceFromServer(expiredRegistry)
		expect(window.sessionStorage.getItem(openAiKey)).toBeNull()
		expect(window.localStorage.getItem(openAiKey)).toBeNull()

		// 2. Same-tab switch to User B -> wipes User A BYOK keys
		seedBootScrubbedUserA()
		const switchRegistry = AtomRegistry.make()
		hydrateAuthenticatedSessionInAtoms(switchRegistry, {
			id: "user-boot-scrub-b",
			email: "userb@ahademy.vn",
			name: "Student B",
			role: "user",
			banned: false
		})
		expect(window.sessionStorage.getItem(openAiKey)).toBeNull()
		expect(window.localStorage.getItem(openAiKey)).toBeNull()

		// 3. Same-user reload (User A) -> preserves User A BYOK keys
		seedBootScrubbedUserA()
		const reloadRegistry = AtomRegistry.make()
		hydrateAuthenticatedSessionInAtoms(reloadRegistry, {
			id: "user-boot-scrub-a",
			email: "usera@ahademy.vn",
			name: "Student A",
			role: "user",
			banned: false
		})
		expect(window.sessionStorage.getItem(openAiKey)).toBe("sk-secret-user-a")
		expect(window.localStorage.getItem(openAiKey)).toBe(
			"sk-secret-user-a-remembered"
		)
	})

	it("prevents signOutUserInAtoms session resurrection, handles synchronous FETCH_UNAVAILABLE without TDZ lock, and guards preferences rollback against committed academic saves", async () => {
		const registry = AtomRegistry.make()
		hydrateAuthenticatedSessionInAtoms(registry, {
			id: "user-tla-5",
			email: "tla5@ahademy.vn",
			name: "TLA User",
			role: "user",
			banned: false,
			gradeOrTrack: "grade_10",
			schoolName: "THPT A",
			focusSubjectsJson: ["math"],
			onboardingCompleted: true
		})

		let resolveGetSession: ((res: Response) => void) | undefined
		const inFlightHydration = hydrateAuthenticatedSessionOnceFromServer(
			registry,
			{
				fetchImpl: () =>
					new Promise<Response>((resolve) => {
						resolveGetSession = resolve
					})
			}
		)
		signOutUserInAtoms(registry)
		resolveGetSession?.(
			jsonResp(
				JSON.stringify({
					session: {
						id: "sess-tla-5",
						userId: "user-tla-5",
						expiresAt: "2030-01-01T00:00:00.000Z"
					},
					user: {
						id: "user-tla-5",
						email: "tla5@ahademy.vn",
						name: "TLA User",
						role: "user",
						banned: false
					}
				})
			)
		)
		await inFlightHydration
		const afterSignOut = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(String(afterSignOut.profile?.userId)).toBe("guest")
		expect(afterSignOut.profile?.authStatus).toBe("guest")

		const overlapRegistry = AtomRegistry.make()
		hydrateAuthenticatedSessionInAtoms(overlapRegistry, {
			id: "user-tla-overlap",
			email: "overlap@ahademy.vn",
			name: "Overlap User",
			role: "user",
			banned: false,
			gradeOrTrack: "grade_10",
			schoolName: "THPT A",
			focusSubjectsJson: ["math"],
			onboardingCompleted: true
		})
		let resolvePrefsFail: ((res: Response) => void) | undefined
		const prefsPromise = saveLearningPreferencesOptimistically(
			overlapRegistry,
			{
				gradeOrTrack: "grade_11",
				focusSubjects: ["physics"]
			},
			{
				fetchImpl: () =>
					new Promise<Response>((resolve) => {
						resolvePrefsFail = resolve
					})
			}
		)
		const academicResult = await saveAcademicProfileOptimistically(
			overlapRegistry,
			{
				displayName: "Overlap User",
				gradeOrTrack: "grade_12",
				schoolName: "THPT B",
				focusSubjects: ["chemistry"]
			},
			{
				fetchImpl: async () => jsonResp(JSON.stringify({ ok: true }), 200)
			}
		)
		expect(academicResult.ok).toBe(true)
		resolvePrefsFail?.(jsonResp(JSON.stringify({ message: "boom" }), 500))
		const prefsResult = await prefsPromise
		expect(prefsResult.ok).toBe(false)
		const afterOverlap = AsyncResult.getOrElse(
			overlapRegistry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(afterOverlap.profile?.gradeOrTrack).toBe("grade_12")
		expect(afterOverlap.profile?.focusSubjects).toEqual(["chemistry"])

		let resolveAcadSuccess: ((res: Response) => void) | undefined
		let resolvePrefsFail2: ((res: Response) => void) | undefined
		const acad2Promise = saveAcademicProfileOptimistically(
			overlapRegistry,
			{
				displayName: "Overlap User",
				gradeOrTrack: "grade_11",
				schoolName: "THPT C",
				focusSubjects: ["biology"]
			},
			{
				fetchImpl: () =>
					new Promise<Response>((resolve) => {
						resolveAcadSuccess = resolve
					})
			}
		)
		const prefs2Promise = saveLearningPreferencesOptimistically(
			overlapRegistry,
			{
				gradeOrTrack: "grade_10",
				focusSubjects: ["math"]
			},
			{
				fetchImpl: () =>
					new Promise<Response>((resolve) => {
						resolvePrefsFail2 = resolve
					})
			}
		)
		resolvePrefsFail2?.(jsonResp(JSON.stringify({ message: "fail" }), 500))
		await prefs2Promise
		resolveAcadSuccess?.(jsonResp(JSON.stringify({ ok: true }), 200))
		await acad2Promise
		const afterBurstSettle = AsyncResult.getOrElse(
			overlapRegistry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(afterBurstSettle.profile?.gradeOrTrack).toBe("grade_11")
		expect(afterBurstSettle.profile?.focusSubjects).toEqual(["biology"])

		const syncFailRegistry = AtomRegistry.make()
		try {
			vi.stubGlobal("fetch", undefined)
			await expect(
				hydrateAuthenticatedSessionOnceFromServer(syncFailRegistry)
			).resolves.toBeUndefined()
		} finally {
			vi.unstubAllGlobals()
		}
		await hydrateAuthenticatedSessionOnceFromServer(syncFailRegistry, {
			fetchImpl: async () =>
				jsonResp(
					JSON.stringify({
						session: {
							id: "sess-after-sync-fail",
							userId: "user-after-sync-fail",
							expiresAt: "2030-01-01T00:00:00.000Z"
						},
						user: {
							id: "user-after-sync-fail",
							email: "ok@ahademy.vn",
							name: "Recovered",
							role: "user",
							banned: false
						}
					})
				)
		})
		const recovered = AsyncResult.getOrElse(
			syncFailRegistry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(String(recovered.profile?.userId)).toBe("user-after-sync-fail")
	})

	it("persists storage owner across double-reload so residual keys still wipe when server session resolves as guest", async () => {
		const userA = UserId.makeUnsafe("user-double-reload-a")
		const signedInState = createEmptyLearningLoopState(userA)
		window.localStorage.setItem(
			STUDENT_PROGRESS_STORAGE_KEY,
			Schema.encodeSync(Schema.fromJsonString(StudentLearningLoopState))(
				signedInState
			)
		)
		window.localStorage.setItem(
			"ahademy:studio-flashcards:v1",
			'[{"cardId":"secret-a"}]'
		)
		window.localStorage.setItem(
			"ahademy:mindmap:concept:c1",
			'{"root":{"id":"secret"}}'
		)

		// First reload scrubs STUDENT_PROGRESS_STORAGE_KEY and records durable storage owner
		loadStudentProgressFromStorage()
		expect(window.localStorage.getItem(STUDENT_PROGRESS_STORAGE_KEY)).toBeNull()
		expect(
			window.localStorage.getItem("ahademy:storage-owner-user-id:v1")
		).toBe("user-double-reload-a")

		// Simulate second reload before server hydration finished (RAM flag cleared by fresh page, only localStorage survives)
		const secondTabRegistry = AtomRegistry.make()
		try {
			await hydrateAuthenticatedSessionOnceFromServer(secondTabRegistry, {
				fetchImpl: async () => jsonResp("null", 200)
			})
			expect(
				window.localStorage.getItem("ahademy:studio-flashcards:v1")
			).toBeNull()
			expect(
				window.localStorage.getItem("ahademy:mindmap:concept:c1")
			).toBeNull()
			expect(
				window.localStorage.getItem("ahademy:storage-owner-user-id:v1")
			).toBeNull()
		} finally {
			secondTabRegistry.dispose()
		}
	})

	it("canonicalizes redirect paths against dot-segments and locale double-slashes, wipes all injected storage keys, and rolls back interrupted desktop keychain writes", async () => {
		expect(sanitizePostAuthRedirectPath("/x/../api/auth/sign-out")).toBe("/")
		expect(sanitizePostAuthRedirectPath("/en//login")).toBe("/")
		expect(sanitizePostAuthRedirectPath("/%6c%6f%67%69%6e")).toBe("/")
		expect(sanitizeInternalRedirectPath("/x/..//evil.com")).toBe("/")

		const backingMap = new Map<string, string>()
		const keychainMap = new Map<string, string>()
		const sessionMap = new Map<string, string>()
		let settleKeychainWrite: (() => void) | null = null
		const storageLayer = Layer.succeed(StorageService, {
			getItem: (key) => Effect.sync(() => backingMap.get(key) ?? null),
			setItem: (key, value) => Effect.sync(() => { backingMap.set(key, value) }),
			removeItem: (key) => Effect.sync(() => { backingMap.delete(key) })
		})
		const sessionAdapter = {
			getItem: (key: string) => sessionMap.get(key) ?? "",
			setItem: (key: string, value: string) => {
				sessionMap.set(key, value)
				return true
			},
			removeItem: (key: string) => {
				sessionMap.delete(key)
			}
		}
		const desktopSecrets = {
			getItem: (key: string) => Effect.sync(() => keychainMap.get(key) ?? null),
			setItem: (key: string, value: string) =>
				Effect.promise(
					() =>
						new Promise<void>((resolve) => {
							settleKeychainWrite = () => {
								keychainMap.set(key, value)
								resolve()
							}
						})
				),
			removeItem: (key: string) => Effect.sync(() => { keychainMap.delete(key) }),
			clearAll: () => Effect.sync(() => { keychainMap.clear() })
		}
		const layer = makeProviderConfigServiceLive(
			sessionAdapter,
			desktopSecrets
		).pipe(Layer.provide(storageLayer))

		await Effect.runPromise(
			Effect.gen(function* () {
				const svc = yield* ProviderConfigService
				backingMap.set(BYOK_ENABLED_PROVIDERS_STORAGE_KEY, '{"openai":true}')
				backingMap.set(getProviderBaseUrlStorageKey("openai"), "https://custom.local/v1")
				backingMap.set(getProviderCustomModelsStorageKey("openai"), '["m1"]')
				yield* svc.clearAllSecrets()
				expect(backingMap.has(BYOK_ENABLED_PROVIDERS_STORAGE_KEY)).toBe(false)
				expect(backingMap.has(getProviderBaseUrlStorageKey("openai"))).toBe(false)
				expect(backingMap.has(getProviderCustomModelsStorageKey("openai"))).toBe(false)

				const writeFiber = yield* Effect.forkDetach(
					svc.setApiKey("openai", "sk-user-a-secret", true)
				)
				yield* Effect.yieldNow
				clearByokBrowserStorage()
				yield* svc.clearAllSecrets()
				yield* Fiber.interrupt(writeFiber)
				settleKeychainWrite?.()
				yield* Effect.yieldNow
				expect(keychainMap.get(getProviderKeyStorageKey("openai"))).toBeUndefined()

				// Cross-user serialized persist: User A's slow write must not clobber User B's subsequent key
				const userAGate = Deferred.makeUnsafe<void>()
				let firstSecretWrite = true
				const serializedVault = new Map<string, string>()
				const serializedSession = new Map<string, string>()
				const serializedLayer = makeProviderConfigServiceLive(
					{
						getItem: (key) => serializedSession.get(key) ?? "",
						setItem: (key, value) => {
							serializedSession.set(key, value)
							return true
						},
						removeItem: (key) => {
							serializedSession.delete(key)
						}
					},
					{
						getItem: (key) => Effect.sync(() => serializedVault.get(key) ?? null),
						setItem: (key, value) =>
							firstSecretWrite
								? (() => {
										firstSecretWrite = false
										return Deferred.await(userAGate).pipe(
											Effect.andThen(
												Effect.sync(() => {
													serializedVault.set(key, value)
												})
											)
										)
									})()
								: Effect.sync(() => {
										serializedVault.set(key, value)
									}),
						removeItem: (key) =>
							Effect.sync(() => {
								serializedVault.delete(key)
							}),
						clearAll: () =>
							Effect.sync(() => {
								serializedVault.clear()
							})
					}
				).pipe(Layer.provide(storageLayer))

				const crossUserOut = yield* Effect.gen(function* () {
					const crossSvc = yield* ProviderConfigService
					const fiberA = yield* Effect.forkChild(
						crossSvc.setApiKey("gemini", "sk-user-a-stale", true)
					)
					yield* Effect.yieldNow
					clearByokBrowserStorage()
					serializedSession.clear()
					serializedVault.clear()
					const fiberB = yield* Effect.forkChild(
						crossSvc.setApiKey("gemini", "sk-user-b-fresh", true)
					)
					yield* Effect.yieldNow
					yield* Deferred.succeed(userAGate, undefined)
					yield* Fiber.await(fiberA)
					yield* Fiber.await(fiberB)
					return {
						sessionVal: serializedSession.get(getProviderKeyStorageKey("gemini")),
						vaultVal: serializedVault.get(getProviderKeyStorageKey("gemini"))
					}
				}).pipe(Effect.provide(serializedLayer))
				expect(crossUserOut).toEqual({
					sessionVal: "sk-user-b-fresh",
					vaultVal: "sk-user-b-fresh"
				})
			}).pipe(Effect.provide(layer))
		)

		// Overlapping disjoint profile + preferences updates commit cleanly without cross-field clobbering
		const prefRegistry = AtomRegistry.make()
		try {
			hydrateAuthenticatedSessionInAtoms(prefRegistry, {
				id: "user-disjoint-fields",
				email: "disjoint@ahademy.vn",
				name: "An",
				role: "user",
				gradeOrTrack: "grade_10",
				focusSubjectsJson: ["math"],
				onboardingCompleted: true
			})
			let resolveProfile: (() => void) | undefined
			let resolvePrefs: (() => void) | undefined
			const fetchImpl: typeof globalThis.fetch = async (_input, init) => {
				const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>
				if ("preferredDifficulty" in body) {
					await new Promise<void>((resolve) => {
						resolvePrefs = resolve
					})
				} else {
					await new Promise<void>((resolve) => {
						resolveProfile = resolve
					})
				}
				return jsonResp(JSON.stringify({ status: true }), 200)
			}
			const profilePromise = saveAcademicProfileOptimistically(
				prefRegistry,
				{
					displayName: "An",
					schoolName: "THPT Le Hong Phong",
					gradeOrTrack: "grade_12",
					focusSubjects: ["physics", "chemistry"]
				},
				{ fetchImpl }
			)
			const prefsPromise = saveLearningPreferencesOptimistically(
				prefRegistry,
				{
					preferredDifficulty: "advanced"
				},
				{ fetchImpl }
			)
			resolvePrefs?.()
			await prefsPromise
			resolveProfile?.()
			await profilePromise
			const finalProfile = AsyncResult.getOrElse(
				prefRegistry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			).profile
			expect(finalProfile?.gradeOrTrack).toBe("grade_12")
			expect(finalProfile?.focusSubjects).toEqual(["physics", "chemistry"])
			expect(finalProfile?.preferredDifficulty).toBe("advanced")
		} finally {
			prefRegistry.dispose()
		}
	})
})
