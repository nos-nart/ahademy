// @vitest-environment jsdom
import fs from "node:fs"
import path from "node:path"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { SEED_THPT_MOCK_EXAMS } from "@ahademy/content-cli/exams"
import {
	BYOK_PROVIDER_CATALOG,
	BYOK_PROVIDER_IDS,
	ConceptId,
	encodePersistedTutorThreadStore,
	ExamId,
	makeFetchHttpClient,
	ProviderConfigEvents,
	ProviderConfigRoot,
	QuestionId,
	STUDENT_SCHEDULE_STORAGE_KEY,
	TUTOR_THREADS_STORAGE_KEY
} from "@ahademy/domain"
import { RouterProvider } from "@tanstack/react-router"
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { AsyncResult, type Atom, AtomRegistry } from "effect/reactivity"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { AdminExamBuilder } from "../src/AdminExamBuilder"
import { AhademyAppShell } from "../src/AhademyAppShell"
import { ByokHomeworkSolverDrawer } from "../src/ByokHomeworkSolverDrawer"
import { TutorProviderSettingsDialog } from "../src/domains/curriculum/TutorProviderSettingsDialog"
import {
	COMMUNITY_STATE_STORAGE_KEY,
	communityStateAtom,
	EMPTY_COMMUNITY_VIEW_DATA,
	getLessonHelpfulCountFromCommunity,
	submitLessonFeedbackInAtoms
} from "../src/domains/community/atoms"
import {
	APPLICATION_REACTIONS_STORAGE_KEY,
	RealWorldApplicationsView
} from "../src/domains/curriculum/RealWorldApplicationsView"
import {
	draftAdminExamAtom,
	EXAM_ANSWER_PROPOSALS_STORAGE_KEY,
	publishedExamAtom,
	removeExamFromAtoms,
	selectActiveExamInAtoms
} from "../src/domains/exam/atoms"
import {
	hydrateAuthenticatedSessionInAtoms,
	hydrateAuthenticatedSessionOnceFromServer,
	signInUserInAtoms,
	signOutSessionWithServer,
	signOutUserInAtoms
} from "../src/domains/identity/atoms"
import {
	EMPTY_PROGRESS_VIEW_DATA,
	recordLearningAttemptInAtoms,
	STUDIO_CUSTOM_FLASHCARDS_STORAGE_KEY,
	STUDIO_QUIZ_ATTEMPTS_STORAGE_KEY,
	studentProgressAtom
} from "../src/domains/progress/atoms"
import { AhademyI18nProvider, MESSAGES } from "../src/i18n"
import { createAhademyMemoryRouter } from "../src/router"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"
import { ProviderConfigMachineAtom } from "../src/shared/atom-runtime"
import {
	BYOK_GEMINI_KEY_STORAGE_KEY,
	clearByokBrowserStorage,
	getProviderBaseUrlStorageKey,
	getProviderCustomModelsStorageKey
} from "../src/shared/byok-storage"
import { isBrowserIndexedDbAvailable } from "../src/shared/storage-service-live"

function waitForAtomValue<A>(
	registry: AtomRegistry.AtomRegistry,
	atom: Atom.Atom<A>,
	predicate: (value: A) => boolean
): Promise<A> {
	return new Promise((resolve) => {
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
}

afterEach(() => {
	cleanup()
	window.localStorage.clear()
	window.sessionStorage.clear()
})

describe("Web security, BYOK sign-out isolation, banned-admin UI, and studio navigation regressions", () => {
	it("clears BYOK custom models, base URLs, API keys, user-scoped storage keys, and unmounted ProviderConfigMachineAtom memory on signOutUserInAtoms", async () => {
		expect(typeof isBrowserIndexedDbAvailable()).toBe("boolean")

		for (const providerId of BYOK_PROVIDER_IDS) {
			window.localStorage.setItem(
				getProviderCustomModelsStorageKey(providerId),
				JSON.stringify([`${providerId}-private-model`])
			)
			window.localStorage.setItem(
				getProviderBaseUrlStorageKey(providerId),
				`http://127.0.0.1:11434/${providerId}`
			)
		}
		clearByokBrowserStorage()
		for (const providerId of BYOK_PROVIDER_IDS) {
			expect(
				window.localStorage.getItem(
					getProviderCustomModelsStorageKey(providerId)
				)
			).toBeNull()
			expect(
				window.localStorage.getItem(getProviderBaseUrlStorageKey(providerId))
			).toBeNull()
		}

		const registry = AtomRegistry.make()
		const unmountMachine = registry.mount(ProviderConfigMachineAtom.result)

		try {
			await waitForAtomValue(
				registry,
				ProviderConfigMachineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready")
			)

			const userScopedKeys = [
				STUDENT_SCHEDULE_STORAGE_KEY,
				STUDIO_CUSTOM_FLASHCARDS_STORAGE_KEY,
				STUDIO_QUIZ_ATTEMPTS_STORAGE_KEY,
				COMMUNITY_STATE_STORAGE_KEY,
				EXAM_ANSWER_PROPOSALS_STORAGE_KEY,
				APPLICATION_REACTIONS_STORAGE_KEY,
				"ahademy:mindmap:concept:chem-10-mole-mass-calculation",
				"ahademy:whiteboard:concept:phys-10-free-fall"
			]
			for (const key of userScopedKeys) {
				window.localStorage.setItem(key, JSON.stringify({ user: "user-a" }))
			}
			window.localStorage.setItem("ahademy:unrelated:keep", "preserved")

			const seededThreads = encodePersistedTutorThreadStore({
				threads: [],
				activeQueueItemId: "user-a-thread",
				stickyModelSelectionByProvider: {},
				stickyActiveProvider: "gemini"
			})
			registry.set(
				ProviderConfigMachineAtom.send,
				ProviderConfigEvents.SetApiKey({
					provider: "gemini",
					key: "AIza-user-a-secret",
					remember: true
				})
			)
			registry.set(
				ProviderConfigMachineAtom.send,
				ProviderConfigEvents.SetTutorThreadStore({
					encoded: seededThreads
				})
			)
			registry.set(
				ProviderConfigMachineAtom.send,
				ProviderConfigEvents.SetCustomModels({
					provider: "gemini",
					models: ["gemini-user-a-model"]
				})
			)
			registry.set(
				ProviderConfigMachineAtom.send,
				ProviderConfigEvents.SetBaseUrl({
					provider: "ollama",
					url: "http://127.0.0.1:11435/v1"
				})
			)

			await waitForAtomValue(
				registry,
				ProviderConfigMachineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.apiKeys.gemini === "AIza-user-a-secret" &&
					res.value.value.tutorThreadStoreEncoded === seededThreads &&
					res.value.value.customModels.gemini.includes("gemini-user-a-model") &&
					res.value.value.baseUrls.ollama === "http://127.0.0.1:11435/v1" &&
					res.value.value.pendingOps.length === 0
			)

			signOutUserInAtoms(registry)

			const refreshed = await waitForAtomValue(
				registry,
				ProviderConfigMachineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.apiKeys.gemini === "" &&
					res.value.value.tutorThreadStoreEncoded === null &&
					res.value.value.customModels.gemini.length === 0 &&
					res.value.value.baseUrls.ollama ===
						BYOK_PROVIDER_CATALOG.ollama.defaultBaseUrl
			)
			expect(AsyncResult.isSuccess(refreshed)).toBe(true)
			expect(window.localStorage.getItem(BYOK_GEMINI_KEY_STORAGE_KEY)).toBeNull()
			expect(window.localStorage.getItem(TUTOR_THREADS_STORAGE_KEY)).toBeNull()

			for (const key of userScopedKeys) {
				expect(window.localStorage.getItem(key), key).toBeNull()
			}
			expect(window.localStorage.getItem("ahademy:unrelated:keep")).toBe(
				"preserved"
			)
		} finally {
			unmountMachine()
			registry.dispose()
		}
	})

	it("isolates learning progress across non-guest account switches and clears expired local auth when server getSession returns null", async () => {
		const registry = AtomRegistry.make()
		try {
			signInUserInAtoms(registry, {
				email: "alice@ahademy.vn",
				displayName: "Alice"
			})
			recordLearningAttemptInAtoms(registry, {
				conceptId: ConceptId.make("chem-10-mole-mass-calculation"),
				conceptTitle: "Tính khối lượng chất",
				subject: "chemistry",
				source: "backward_stepper",
				promptSummary: "Câu sai của Alice",
				repairHintMarkdown: "Ôn lại n = m/M",
				isCorrect: false
			})
			const aliceState = AsyncResult.getOrThrow(
				registry.get(studentProgressAtom)
			)
			expect(aliceState.mastery.length).toBeGreaterThan(0)
			expect(aliceState.mistakeQueue?.length ?? 0).toBeGreaterThan(0)

			const bobSignInState = signInUserInAtoms(registry, {
				email: "bob@ahademy.vn",
				displayName: "Bob"
			})
			expect(String(bobSignInState.profile?.userId)).not.toBe(
				String(aliceState.profile?.userId)
			)
			expect(bobSignInState.mastery).toEqual([])
			expect(bobSignInState.mistakeQueue).toEqual([])
			expect(bobSignInState.summary.completedExamCount).toBe(0)

			recordLearningAttemptInAtoms(registry, {
				conceptId: ConceptId.make("phys-10-free-fall"),
				conceptTitle: "Sự rơi tự do",
				subject: "physics",
				source: "practice_exercise",
				promptSummary: "Câu sai của Bob",
				repairHintMarkdown: "Ôn lại g*t",
				isCorrect: false
			})
			const carolHydrated = hydrateAuthenticatedSessionInAtoms(registry, {
				id: "server-user-carol",
				email: "carol@ahademy.vn",
				name: "Carol",
				role: "user",
				gradeOrTrack: "grade_12",
				schoolName: "THPT Chu Văn An",
				targetSchoolName: null,
				onboardingCompleted: true,
				teacherVerificationStatus: "none",
				banned: false
			})
			expect(String(carolHydrated.profile?.userId)).toBe("server-user-carol")
			expect(carolHydrated.mastery).toEqual([])
			expect(carolHydrated.mistakeQueue).toEqual([])

			const networkFailRegistry = AtomRegistry.make()
			signInUserInAtoms(networkFailRegistry, {
				email: "offline@ahademy.vn",
				displayName: "Offline Learner"
			})
			await hydrateAuthenticatedSessionOnceFromServer(networkFailRegistry, {
				fetchImpl: async () => {
					throw new TypeError("Failed to fetch")
				}
			})
			const afterNetworkFail = AsyncResult.getOrThrow(
				networkFailRegistry.get(studentProgressAtom)
			)
			expect(afterNetworkFail.profile?.authStatus).toBe("authenticated")
			networkFailRegistry.dispose()

			const expiredCookieRegistry = AtomRegistry.make()
			signInUserInAtoms(expiredCookieRegistry, {
				email: "expired@ahademy.vn",
				displayName: "Expired Session"
			})
			window.localStorage.setItem(
				STUDIO_CUSTOM_FLASHCARDS_STORAGE_KEY,
				JSON.stringify([{ id: "stale-card" }])
			)
			await hydrateAuthenticatedSessionOnceFromServer(expiredCookieRegistry, {
				fetchImpl: async () =>
					new Response("null", {
						status: 200,
						headers: { "content-type": "application/json" }
					})
			})
			const afterExpiredSession = AsyncResult.getOrThrow(
				expiredCookieRegistry.get(studentProgressAtom)
			)
			expect(afterExpiredSession.profile?.authStatus).toBe("guest")
			expect(String(afterExpiredSession.profile?.userId)).toBe("guest")
			expect(
				window.localStorage.getItem(STUDIO_CUSTOM_FLASHCARDS_STORAGE_KEY)
			).toBeNull()
			expiredCookieRegistry.dispose()
		} finally {
			registry.dispose()
		}
	})

	it("computes isAdminActor strictly from adminGuardActor when defined while keeping standalone fallback when undefined", () => {
		const registry = AtomRegistry.make()
		try {
			signInUserInAtoms(registry, {
				email: "admin@ahademy.vn",
				displayName: "Admin Account",
				accountRole: "admin"
			})

			const bannedAdminHtml = renderToStaticMarkup(
				<AhademyAppShell
					initialTab="learn"
					atomRegistry={registry}
					adminGuardActor={{ role: "admin", banned: true }}
				/>
			)
			expect(bannedAdminHtml).not.toContain("Quản trị")
			expect(bannedAdminHtml).not.toContain('href="/admin"')

			const demotedRoleHtml = renderToStaticMarkup(
				<AhademyAppShell
					initialTab="learn"
					atomRegistry={registry}
					adminGuardActor={{ role: "student", banned: false }}
				/>
			)
			expect(demotedRoleHtml).not.toContain("Quản trị")
			expect(demotedRoleHtml).not.toContain('href="/admin"')

			const verifiedAdminHtml = renderToStaticMarkup(
				<AhademyAppShell
					initialTab="learn"
					atomRegistry={registry}
					adminGuardActor={{ role: "admin", banned: false }}
				/>
			)
			expect(verifiedAdminHtml).toContain("Quản trị")

			const standaloneFallbackHtml = renderToStaticMarkup(
				<AhademyAppShell initialTab="learn" atomRegistry={registry} />
			)
			expect(standaloneFallbackHtml).toContain("Quản trị")
		} finally {
			registry.dispose()
		}
	})

	it("omits canvasTools on standalone /tutor and exposes canvasTools bound to conceptPack when onFocusStudioTool is provided", async () => {
		const seedPack = HIGH_SCHOOL_SEED_PACKS[0]!
		const capturedRequestBodies: Array<Record<string, unknown>> = []
		const fakeFetch: typeof fetch = async (_input, init) => {
			capturedRequestBodies.push(
				JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>
			)
			const sseStream = [
				`data: ${JSON.stringify({
					id: "chatcmpl-test",
					object: "chat.completion.chunk",
					created: 1_700_000_000,
					model: "qwen2.5-math-7b-instruct",
					choices: [
						{
							index: 0,
							delta: { role: "assistant", content: "Đã phân tích xong." },
							finish_reason: null
						}
					]
				})}\n\n`,
				`data: ${JSON.stringify({
					id: "chatcmpl-test",
					object: "chat.completion.chunk",
					created: 1_700_000_000,
					model: "qwen2.5-math-7b-instruct",
					choices: [{ index: 0, delta: {}, finish_reason: "stop" }]
				})}\n\n`,
				"data: [DONE]\n\n"
			].join("")
			return new Response(sseStream, {
				status: 200,
				headers: { "content-type": "text/event-stream" }
			})
		}
		const mockHttpClient = makeFetchHttpClient(fakeFetch)
		const standaloneRegistry = AtomRegistry.make()
		const studioRegistry = AtomRegistry.make()

		try {
			const standaloneView = render(
				<AhademyAtomRegistryProvider registry={standaloneRegistry}>
					<ByokHomeworkSolverDrawer
						mode="page"
						initialProvider="lmstudio"
						conceptPack={seedPack}
						httpClient={mockHttpClient}
					/>
				</AhademyAtomRegistryProvider>
			)

			const standaloneInput =
				standaloneView.container.querySelector<HTMLTextAreaElement>(
					'[data-slot="byok-followup-input"]'
				)
			const standaloneSend =
				standaloneView.container.querySelector<HTMLButtonElement>(
					'[data-slot="byok-followup-send-button"]'
				)
			fireEvent.change(standaloneInput!, {
				target: { value: "Giải thích định luật bảo toàn khối lượng" }
			})
			fireEvent.click(standaloneSend!)

			await waitFor(() => {
				expect(capturedRequestBodies).toHaveLength(1)
			})
			expect(capturedRequestBodies[0]?.["tools"]).toBeUndefined()
			await act(async () => {
				standaloneView.unmount()
			})

			window.localStorage.clear()
			const onFocusStudioTool = vi.fn()
			const studioView = render(
				<AhademyAtomRegistryProvider registry={studioRegistry}>
					<ByokHomeworkSolverDrawer
						mode="page"
						initialProvider="lmstudio"
						conceptPack={seedPack}
						onFocusStudioTool={onFocusStudioTool}
						httpClient={mockHttpClient}
					/>
				</AhademyAtomRegistryProvider>
			)

			const studioInput =
				studioView.container.querySelector<HTMLTextAreaElement>(
					'[data-slot="byok-followup-input"]'
				)
			const studioSend = studioView.container.querySelector<HTMLButtonElement>(
				'[data-slot="byok-followup-send-button"]'
			)
			fireEvent.change(studioInput!, {
				target: { value: "Vẽ sơ đồ tư duy cho bài học này" }
			})
			fireEvent.click(studioSend!)

			await waitFor(() => {
				expect(capturedRequestBodies).toHaveLength(2)
			})
			const studioTools = capturedRequestBodies[1]?.["tools"] as
				| ReadonlyArray<{
						readonly function?: { readonly name?: string }
						readonly name?: string
				  }>
				| undefined
			expect(Array.isArray(studioTools)).toBe(true)
			const toolNames = (studioTools ?? []).map(
				(tool) => tool.function?.name ?? tool.name ?? ""
			)
			expect(toolNames).toContain("read_studio_canvas")
			expect(toolNames).toContain("whiteboard_apply_ops")
			expect(toolNames).toContain("mindmap_apply_ops")
			expect(toolNames).toContain("studio_focus_tool")
			await act(async () => {
				studioView.unmount()
			})
		} finally {
			cleanup()
			standaloneRegistry.dispose()
			studioRegistry.dispose()
		}
	})

	it("routes onFocusStudioTool directly through onNavigateStudioTool without double-navigating via onNavigateTab, and avoids re-fetching GetConceptPack when packs prop updates", async () => {
		const onNavigateTab = vi.fn()
		const onNavigateStudioTool = vi.fn()
		const registry = AtomRegistry.make()
		const basePack = HIGH_SCHOOL_SEED_PACKS[0]!

		let getConceptPackRpcCalls = 0
		const fetchSpy = vi
			.spyOn(globalThis, "fetch")
			.mockImplementation(async (_input, init) => {
				const bodyStr = String(init?.body ?? "")
				if (bodyStr.includes('"GetConceptPack"')) {
					getConceptPackRpcCalls += 1
				}
				return new Response(
					JSON.stringify([
						{
							_tag: "Exit",
							requestId: "1",
							exit: { _tag: "Success", value: null }
						}
					]),
					{
						status: 200,
						headers: { "content-type": "application/json" }
					}
				)
			})

		try {
			const shellView = render(
				<AhademyAppShell
					initialTab="learn"
					initialSelectedConceptId={basePack.conceptId}
					atomRegistry={registry}
					onNavigateTab={onNavigateTab}
					onNavigateStudioTool={onNavigateStudioTool}
				/>
			)

			await act(async () => {
				await Promise.resolve()
			})

			const askAiBtn = await waitFor(() => {
				const btn = shellView.container.querySelector<HTMLButtonElement>(
					'[data-slot="practice-ask-ai-btn"]'
				)
				expect(btn).not.toBeNull()
				return btn!
			})
			fireEvent.click(askAiBtn)

			const drawerInput = await waitFor(() => {
				const el = document.querySelector<HTMLTextAreaElement>(
					'[data-slot="byok-followup-input"]'
				)
				expect(el).not.toBeNull()
				return el!
			})
			const drawerSend = document.querySelector<HTMLButtonElement>(
				'[data-slot="byok-followup-send-button"]'
			)
			expect(drawerSend).not.toBeNull()

			fireEvent.change(drawerInput, {
				target: { value: "@mindmap tóm tắt bài học" }
			})
			fireEvent.click(drawerSend!)

			expect(onNavigateStudioTool).toHaveBeenCalledTimes(1)
			expect(onNavigateStudioTool).toHaveBeenCalledWith("mindmap")
			expect(onNavigateTab).not.toHaveBeenCalledWith("studio")
			await act(async () => {
				shellView.unmount()
				await new Promise((resolve) => setTimeout(resolve, 0))
			})

			getConceptPackRpcCalls = 0
			const articleView = render(
				<AhademyI18nProvider initialLocale="vi">
					<RealWorldApplicationsView
						packs={HIGH_SCHOOL_SEED_PACKS}
						locale="vi"
						initialSelectedConceptId={basePack.conceptId}
						onOpenConceptLesson={() => {}}
					/>
				</AhademyI18nProvider>
			)

			await waitFor(() => {
				expect(getConceptPackRpcCalls).toBe(1)
			})

			const editedPacks = [
				{
					...basePack,
					version: basePack.version + 1,
					realWorldHook: {
						...basePack.realWorldHook,
						articleMarkdown: "### Bản chỉnh sửa mới không bị ghi đè bởi server cũ"
					}
				},
				...HIGH_SCHOOL_SEED_PACKS.slice(1)
			]
			articleView.rerender(
				<AhademyI18nProvider initialLocale="vi">
					<RealWorldApplicationsView
						packs={editedPacks}
						locale="vi"
						initialSelectedConceptId={basePack.conceptId}
						onOpenConceptLesson={() => {}}
					/>
				</AhademyI18nProvider>
			)

			await act(async () => {
				await Promise.resolve()
			})
			expect(getConceptPackRpcCalls).toBe(1)
			expect(articleView.container.textContent).toContain(
				"Bản chỉnh sửa mới không bị ghi đè bởi server cũ"
			)
			await act(async () => {
				articleView.unmount()
			})
		} finally {
			fetchSpy.mockRestore()
			cleanup()
			registry.dispose()
		}
	})

	it("wipes user-scoped state when switching between non-guest accounts and keeps concept_lesson helpful clicks idempotent", () => {
		const registry = AtomRegistry.make()
		try {
			signInUserInAtoms(registry, {
				email: "alice@ahademy.vn",
				displayName: "Alice"
			})
			window.localStorage.setItem(BYOK_GEMINI_KEY_STORAGE_KEY, "secret-alice")
			window.localStorage.setItem(
				APPLICATION_REACTIONS_STORAGE_KEY,
				'{"concept-a":{"helpful":true}}'
			)

			const conceptId = ConceptId.makeUnsafe("math-12-extrema")
			submitLessonFeedbackInAtoms(registry, {
				conceptId,
				isHelpful: true
			})
			submitLessonFeedbackInAtoms(registry, {
				conceptId,
				isHelpful: true
			})
			const afterVotes = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(
				getLessonHelpfulCountFromCommunity(afterVotes, conceptId)
			).toBe(1)

			signInUserInAtoms(registry, {
				email: "bob@ahademy.vn",
				displayName: "Bob"
			})
			expect(window.localStorage.getItem(BYOK_GEMINI_KEY_STORAGE_KEY)).toBeNull()
			expect(
				window.localStorage.getItem(APPLICATION_REACTIONS_STORAGE_KEY)
			).toBeNull()
			const bobCommunity = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => ({
					...EMPTY_COMMUNITY_VIEW_DATA,
					votedHelpfulKeys: ["stale"]
				})
			)
			expect(bobCommunity.votedHelpfulKeys).toEqual([])
		} finally {
			registry.dispose()
		}
	})

	it("AdminExamBuilder preserves rapid TF answer-key toggles, normalizes Vietnamese short answers with units, and ignores no-op section blur", () => {
		const onImportDocxExam = vi.fn()
		const tfAndShortExam = {
			examId: ExamId.make("exam-tf-short-builder-2026"),
			title: "Đề kiểm tra TF & Short",
			stage: "high_school" as const,
			gradeOrTrack: "12",
			subject: "physics" as const,
			durationSeconds: 3000,
			version: 1,
			questions: [
				{
					_tag: "TrueFalseClusterQuestion" as const,
					questionId: QuestionId.make("q-tf-1"),
					promptMarkdown: "Chọn Đ/S cho từng ý:",
					statements: [
						{ textMarkdown: "Ý a", isTrue: false },
						{ textMarkdown: "Ý b", isTrue: false },
						{ textMarkdown: "Ý c", isTrue: false },
						{ textMarkdown: "Ý d", isTrue: false }
					] as const,
					explanationMarkdown: "Đáp án: a) S, b) S, c) S, d) S."
				},
				{
					_tag: "ShortResponseQuestion" as const,
					questionId: QuestionId.make("q-sr-1"),
					promptMarkdown: "Tính hiệu điện thế:",
					expectedNumericAnswer: 0,
					tolerance: 0.05,
					explanationMarkdown: "Đáp án: 0."
				}
			]
		}

		const view = render(
			<AdminExamBuilder
				exam={tfAndShortExam}
				isPublished
				defaultAnswerKeyDialogOpen
				onImportDocxExam={onImportDocxExam}
			/>
		)

		const aGroup = document.querySelector('[aria-label="Phần II Câu 1 ý a"]')
		const bGroup = document.querySelector('[aria-label="Phần II Câu 1 ý b"]')
		const aTrueBtn = aGroup?.querySelectorAll("button")[0]
		const bTrueBtn = bGroup?.querySelectorAll("button")[0]
		expect(aTrueBtn).toBeDefined()
		expect(bTrueBtn).toBeDefined()

		fireEvent.click(aTrueBtn!)
		fireEvent.click(bTrueBtn!)

		const shortInput = document.querySelector<HTMLInputElement>(
			'input[data-slot="answer-key-short-input"]'
		)
		expect(shortInput).not.toBeNull()
		fireEvent.change(shortInput!, { target: { value: "30,2 V" } })

		const saveBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="save-answer-key-dialog-button"]'
		)
		expect(saveBtn).not.toBeNull()
		fireEvent.click(saveBtn!)

		expect(onImportDocxExam).toHaveBeenCalled()
		const updatedExam = onImportDocxExam.mock.calls.at(-1)?.[0]
		const updatedTf = updatedExam?.questions[0]
		const updatedSr = updatedExam?.questions[1]
		expect(
			updatedTf?._tag === "TrueFalseClusterQuestion"
				? updatedTf.statements.map((s: { readonly isTrue: boolean }) => s.isTrue)
				: []
		).toEqual([true, true, false, false])
		expect(
			updatedSr?._tag === "ShortResponseQuestion"
				? updatedSr.expectedNumericAnswer
				: -1
		).toBe(30.2)

		onImportDocxExam.mockClear()
		const sectionContainer = view.container.querySelector(
			'[data-slot="admin-section-counts"]'
		)
		const p1Input = sectionContainer?.querySelector("input")
		expect(p1Input).not.toBeNull()
		fireEvent.blur(p1Input!)
		expect(onImportDocxExam).not.toHaveBeenCalled()

		view.unmount()
	})

	it("scopes TutorProviderSettingsDialog bannerErrorMessage to activeProvider and single-mounts ByokHomeworkSolverDrawer sidebar via matchMedia", () => {
		const emptyProviderStrings = {
			gemini: "",
			openai: "",
			anthropic: "",
			openrouter: "",
			ollama: "",
			lmstudio: ""
		}
		const emptyProviderModels = {
			gemini: [],
			openai: [],
			anthropic: [],
			openrouter: [],
			ollama: [],
			lmstudio: []
		}
		const enabledAll = {
			gemini: true,
			openai: true,
			anthropic: true,
			openrouter: true,
			ollama: true,
			lmstudio: true
		}

		const otherTabView = render(
			<TutorProviderSettingsDialog
				open
				onOpenChange={() => {}}
				activeProvider="gemini"
				activeModel="gemini-2.5-flash"
				selectedProvider="openai"
				selectedProviderModel="gpt-5-mini"
				bannerErrorMessage="Gemini key missing error"
				onSelectProviderTab={() => {}}
				enabledProviders={enabledAll}
				onToggleProviderEnabled={() => {}}
				apiKeyByProvider={emptyProviderStrings}
				apiKeyLabelByProvider={emptyProviderStrings}
				localBaseUrlByProvider={emptyProviderStrings}
				customModelsByProvider={emptyProviderModels}
				modelsByProvider={emptyProviderModels}
				rememberKeyOnDevice={false}
				connectionProbeByProvider={{}}
				probingProvider={null}
				isRefreshingAll={false}
				hasCheckedAny={false}
				modelSearchQuery=""
				customModelDraft=""
				byokMessages={MESSAGES.vi.byok}
				workspaceCopy={MESSAGES.vi.tutorWorkspace}
				onModelSearchChange={() => {}}
				onCustomModelDraftChange={() => {}}
				onAddCustomModel={() => {}}
				onRemoveCustomModel={() => {}}
				onApiKeyChange={() => {}}
				onClearApiKey={() => {}}
				onLocalBaseUrlChange={() => {}}
				onToggleRememberKeyOnDevice={() => {}}
				onSelectActiveModel={() => {}}
				onTestConnection={() => {}}
				onRefreshAll={() => {}}
			/>
		)
		expect(
			document.querySelector('[data-slot="provider-dialog-error-alert"]')
		).toBeNull()
		otherTabView.unmount()

		const origMatchMedia = window.matchMedia
		const registry = AtomRegistry.make()
		try {
			const mockMatchMedia: typeof window.matchMedia = vi.fn((query: string) => ({
				matches: false,
				media: query,
				onchange: null,
				addEventListener: () => {},
				removeEventListener: () => {},
				addListener: () => {},
				removeListener: () => {},
				dispatchEvent: () => false
			}))
			Object.defineProperty(window, "matchMedia", {
				configurable: true,
				writable: true,
				value: mockMatchMedia
			})

			const mobileView = render(
				<AhademyI18nProvider>
					<AhademyAtomRegistryProvider registry={registry}>
						<ByokHomeworkSolverDrawer mode="page" />
					</AhademyAtomRegistryProvider>
				</AhademyI18nProvider>
			)
			expect(
				mobileView.container.querySelectorAll(
					'[data-slot="tutor-mobile-sidebar-trigger"]'
				)
			).toHaveLength(1)
			expect(
				mobileView.container.querySelectorAll('[data-slot="tutor-sidebar"]')
			).toHaveLength(0)
			mobileView.unmount()
		} finally {
			window.matchMedia = origMatchMedia
			registry.dispose()
		}
	})

	it("clears every user-scoped *_STORAGE_KEY declared in apps/web/src and packages/domain/src when signing out", () => {
		const NON_USER_DEVICE_OR_CATALOG_KEYS = new Set([
			"AHADEMY_THEME_STORAGE_KEY",
			"APPLICATIONS_VIEW_MODE_LOCAL_STORAGE_KEY"
		])
		const scanRoots = [
			path.resolve(import.meta.dirname, "../src"),
			path.resolve(import.meta.dirname, "../../../packages/domain/src")
		]
		const walkTsFiles = (dir: string, acc: Array<string> = []): Array<string> => {
			for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
				const full = path.join(dir, entry.name)
				if (entry.isDirectory()) {
					walkTsFiles(full, acc)
				} else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
					acc.push(full)
				}
			}
			return acc
		}
		const declaredStorageKeys = new Map<string, string>()
		const storageKeyRegex =
			/(?:export\s+)?const\s+([A-Z0-9_]+_STORAGE_KEY)\s*=\s*["']([^"']+)["']/g
		for (const scanRoot of scanRoots) {
			for (const file of walkTsFiles(scanRoot)) {
				const content = fs.readFileSync(file, "utf8")
				for (const match of content.matchAll(storageKeyRegex)) {
					const name = match[1]
					const value = match[2]
					if (name !== undefined && value !== undefined) {
						declaredStorageKeys.set(name, value)
					}
				}
			}
		}
		expect(declaredStorageKeys.size).toBeGreaterThan(5)

		const userScopedKeys = [
			...Array.from(declaredStorageKeys.entries())
				.filter(([name]) => !NON_USER_DEVICE_OR_CATALOG_KEYS.has(name))
				.map(([, value]) => value),
			STUDENT_SCHEDULE_STORAGE_KEY,
			TUTOR_THREADS_STORAGE_KEY,
			"ahademy:mindmap:concept:chem-11-can-bang-hoa-hoc",
			"ahademy:whiteboard:concept:chem-11-can-bang-hoa-hoc",
			"ahademy:whiteboard:exam:exam-1"
		]

		window.localStorage.clear()
		for (const storageKey of userScopedKeys) {
			window.localStorage.setItem(storageKey, `stale-user-data:${storageKey}`)
		}
		window.localStorage.setItem("ahademy:ui-theme:v1", "dark")

		const registry = AtomRegistry.make()
		try {
			signOutUserInAtoms(registry)
			for (const storageKey of userScopedKeys) {
				const remaining = window.localStorage.getItem(storageKey)
				expect(remaining ?? "").not.toContain("stale-user-data:")
			}
			expect(window.localStorage.getItem("ahademy:ui-theme:v1")).toBe("dark")
		} finally {
			window.localStorage.clear()
			registry.dispose()
		}
	})

	it("revokes admin UI for banned hydrated admins without static actor, deduplicates concurrent /onboarding hydration, and latches failed sign-out", async () => {
		const registry = AtomRegistry.make()
		try {
			hydrateAuthenticatedSessionInAtoms(registry, {
				id: "banned-admin-1",
				email: "banned-admin@ahademy.vn",
				name: "Banned Admin",
				role: "admin",
				banned: true,
				banReason: "Suspended",
				onboardingCompleted: true
			})

			const shellView = render(
				<AhademyAppShell atomRegistry={registry} initialLocale="en" />
			)
			await waitFor(() => {
				expect(
					shellView.container.querySelector('[data-slot="nav-tab-admin"]')
				).toBeNull()
			})
			shellView.unmount()

			signOutUserInAtoms(registry)
		} finally {
			registry.dispose()
		}

		const concurrentRegistry = AtomRegistry.make()
		let resolveSessionFetch!: (res: Response) => void
		let sessionCallCount = 0
		const fetchImpl: typeof fetch = () => {
			sessionCallCount += 1
			if (sessionCallCount === 1) {
				return new Promise<Response>((resolve) => {
					resolveSessionFetch = resolve
				})
			}
			return Promise.resolve(
				new Response(JSON.stringify({ ok: false }), { status: 500 })
			)
		}
		try {
			const firstCall = hydrateAuthenticatedSessionOnceFromServer(
				concurrentRegistry,
				{ fetchImpl }
			)
			const secondCall = hydrateAuthenticatedSessionOnceFromServer(
				concurrentRegistry,
				{ fetchImpl }
			)
			expect(secondCall).toBe(firstCall)
			resolveSessionFetch(
				new Response(
					JSON.stringify({
						session: {
							id: "s-onboard",
							userId: "student-onboard-1",
							expiresAt: "2030-01-01T00:00:00.000Z"
						},
						user: {
							id: "student-onboard-1",
							email: "onboard@ahademy.vn",
							role: "user",
							onboardingCompleted: false
						}
					}),
					{ status: 200, headers: { "content-type": "application/json" } }
				)
			)
			await Promise.all([firstCall, secondCall])
			expect(
				AsyncResult.getOrElse(
					concurrentRegistry.get(studentProgressAtom),
					() => EMPTY_PROGRESS_VIEW_DATA
				).profile?.authStatus
			).toBe("authenticated")

			await signOutSessionWithServer(concurrentRegistry, { fetchImpl })
			await hydrateAuthenticatedSessionOnceFromServer(concurrentRegistry, {
				fetchImpl
			})
			expect(sessionCallCount).toBe(2)
		} finally {
			concurrentRegistry.dispose()
		}
	})

	it("validates short-response edits inline in AdminExamBuilder and isolates selectActiveExamInAtoms / removeExamFromAtoms", async () => {
		const exam: typeof SEED_THPT_MOCK_EXAMS[number] = {
			...SEED_THPT_MOCK_EXAMS[0]!,
			examId: ExamId.makeUnsafe("exam-r5-3c-validation"),
			questions: [
				{
					_tag: "ShortResponseQuestion",
					questionId: QuestionId.makeUnsafe("sr-val-1"),
					promptMarkdown: "Tính giá trị:",
					expectedNumericAnswer: 12,
					tolerance: 0.05,
					explanationMarkdown: ""
				}
			]
		}
		const view = render(
			<AdminExamBuilder exam={exam} defaultAnswerKeyDialogOpen />
		)
		const dialogInput = document.querySelector(
			'[data-slot="answer-key-short-input"]'
		) as HTMLInputElement | null
		expect(dialogInput).not.toBeNull()
		if (dialogInput !== null) {
			fireEvent.change(dialogInput, { target: { value: "not-a-number" } })
		}
		const saveDialogBtn = document.querySelector(
			'[data-slot="save-answer-key-dialog-button"]'
		) as HTMLButtonElement | null
		if (saveDialogBtn !== null) {
			fireEvent.click(saveDialogBtn)
		}
		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="answer-key-dialog-error"]')
			).not.toBeNull()
		})

		const editBtn = view.container.querySelector(
			'[data-slot="exam-edit-question-btn"]'
		) as HTMLButtonElement | null
		if (editBtn !== null) {
			fireEvent.click(editBtn)
		}
		const inlineExpected = view.container.querySelector(
			'[data-slot="exam-inline-short-expected"]'
		) as HTMLInputElement | null
		expect(inlineExpected).not.toBeNull()
		if (inlineExpected !== null) {
			fireEvent.change(inlineExpected, { target: { value: "abc" } })
		}
		const saveInlineBtn = view.container.querySelector(
			'[data-slot="exam-save-question-btn"]'
		) as HTMLButtonElement | null
		if (saveInlineBtn !== null) {
			fireEvent.click(saveInlineBtn)
		}
		await waitFor(() => {
			expect(
				view.container.querySelector('[data-slot="exam-inline-short-error"]')
			).not.toBeNull()
		})
		view.unmount()

		const registry = AtomRegistry.make()
		try {
			const otherExam = SEED_THPT_MOCK_EXAMS[0]!
			registry.set(draftAdminExamAtom, AsyncResult.success(exam))
			selectActiveExamInAtoms(registry, otherExam)
			expect(
				AsyncResult.getOrElse(registry.get(draftAdminExamAtom), () => null)
					?.examId
			).toBe(exam.examId)
			expect(
				AsyncResult.getOrElse(registry.get(publishedExamAtom), () => null)
					?.examId
			).toBe(otherExam.examId)
			removeExamFromAtoms(registry, exam.examId)
			expect(
				AsyncResult.getOrElse(registry.get(draftAdminExamAtom), () => null)
			).toBeNull()
		} finally {
			registry.dispose()
		}
	})

	it("surfaces live discovered models from probeByokProviderConnection inside the composer model picker", async () => {
		const mockClient = makeFetchHttpClient(async (input) => {
			const url =
				typeof input === "string"
					? input
					: input instanceof URL
						? input.toString()
						: input.url
			if (url.endsWith("/models")) {
				return new Response(
					JSON.stringify({
						data: [{ id: "gemma4:12b" }, { id: "qwen3.5:27b-custom-probe" }]
					}),
					{ status: 200, headers: { "Content-Type": "application/json" } }
				)
			}
			return new Response(JSON.stringify({}), { status: 200 })
		})
		const registry = AtomRegistry.make()
		try {
			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<ByokHomeworkSolverDrawer
						mode="page"
						initialProvider="ollama"
						httpClient={mockClient}
					/>
				</AhademyAtomRegistryProvider>
			)
			const probeBtn = view.container.querySelector(
				'[data-slot="tutor-prompt-test-connection-btn"]'
			) as HTMLButtonElement | null
			expect(probeBtn).not.toBeNull()
			if (probeBtn !== null) {
				fireEvent.click(probeBtn)
			}
			await waitFor(() => {
				expect(
					view.container.querySelector(
						'[data-slot="tutor-provider-setup-prompt"]'
					)
				).toBeNull()
			})
			const pickerTrigger = view.container.querySelector(
				'[data-slot="composer-model-picker-trigger"]'
			) as HTMLButtonElement | null
			expect(pickerTrigger).not.toBeNull()
			if (pickerTrigger !== null) {
				fireEvent.click(pickerTrigger)
			}
			await waitFor(() => {
				expect(document.body.textContent ?? "").toContain(
					"qwen3.5:27b-custom-probe"
				)
			})
			view.unmount()
		} finally {
			registry.dispose()
		}
	})

	it("switches subject tabs on /applications without router navigation, ViewTransition flicker, or scroll-to-top while preserving article and invalid-URL navigation", async () => {
		const router = createAhademyMemoryRouter("/applications", "vi")
		await router.load()
		const navigateSpy = vi.spyOn(router, "navigate")
		const scrollToSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
		let viewTransitionCalls = 0
		const originalDescriptor = Object.getOwnPropertyDescriptor(
			document,
			"startViewTransition"
		)
		Object.defineProperty(document, "startViewTransition", {
			configurable: true,
			writable: true,
			value(this: Document, callback: () => Promise<void> | void) {
				viewTransitionCalls += 1
				const done = Promise.resolve().then(() => callback())
				return {
					updateCallbackDone: done,
					ready: done,
					finished: done,
					skipTransition: () => {}
				}
			}
		})
		const registry = AtomRegistry.make()
		try {
			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<RouterProvider router={router} />
				</AhademyAtomRegistryProvider>
			)

			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="applications-subject-filter"]')
				).not.toBeNull()
			})

			navigateSpy.mockClear()
			scrollToSpy.mockClear()
			viewTransitionCalls = 0

			const mathTab = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="applications-subject-tab"][data-subject="math"]'
			)
			const physicsTab = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="applications-subject-tab"][data-subject="physics"]'
			)
			const allTab = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="applications-subject-tab"]:not([data-subject])'
			)
			expect(mathTab).not.toBeNull()
			expect(physicsTab).not.toBeNull()
			expect(allTab).not.toBeNull()

			fireEvent.click(mathTab!)
			await act(async () => {
				await new Promise((resolve) => setTimeout(resolve, 20))
			})
			expect(mathTab?.getAttribute("data-active")).toBe("true")
			expect(navigateSpy).not.toHaveBeenCalled()
			expect(viewTransitionCalls).toBe(0)
			expect(scrollToSpy).not.toHaveBeenCalled()

			fireEvent.click(physicsTab!)
			await act(async () => {
				await new Promise((resolve) => setTimeout(resolve, 20))
			})
			expect(physicsTab?.getAttribute("data-active")).toBe("true")
			expect(navigateSpy).not.toHaveBeenCalled()
			expect(viewTransitionCalls).toBe(0)
			expect(scrollToSpy).not.toHaveBeenCalled()

			fireEvent.click(allTab!)
			await act(async () => {
				await new Promise((resolve) => setTimeout(resolve, 20))
			})
			expect(allTab?.getAttribute("data-active")).toBe("true")
			expect(navigateSpy).not.toHaveBeenCalled()
			expect(viewTransitionCalls).toBe(0)
			expect(scrollToSpy).not.toHaveBeenCalled()

			const activeNavApplicationsLink =
				view.container.querySelector<HTMLAnchorElement>(
					'[data-slot="navigation-menu-link"][aria-current="page"]'
				)
			expect(activeNavApplicationsLink).not.toBeNull()
			fireEvent.click(activeNavApplicationsLink!)
			await act(async () => {
				await new Promise((resolve) => setTimeout(resolve, 20))
			})
			expect(navigateSpy).not.toHaveBeenCalled()
			expect(viewTransitionCalls).toBe(0)

			const firstArticleBtn = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="open-application-article-btn"], [data-slot="application-card-title-btn"]'
			)
			expect(firstArticleBtn).not.toBeNull()
			fireEvent.click(firstArticleBtn!)
			await waitFor(() => {
				expect(router.state.location.pathname).toMatch(/^\/applications\/.+/)
			})
			expect(navigateSpy).toHaveBeenCalledTimes(1)

			view.unmount()

			const invalidRouter = createAhademyMemoryRouter(
				"/applications/nonexistent-article-id",
				"vi"
			)
			await invalidRouter.load()
			const invalidView = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<RouterProvider router={invalidRouter} />
				</AhademyAtomRegistryProvider>
			)
			await waitFor(() => {
				expect(
					invalidView.container.querySelector(
						'[data-slot="applications-subject-tab"][data-subject="math"]'
					)
				).not.toBeNull()
			})
			fireEvent.click(
				invalidView.container.querySelector<HTMLButtonElement>(
					'[data-slot="applications-subject-tab"][data-subject="math"]'
				)!
			)
			await waitFor(() => {
				expect(invalidRouter.state.location.pathname).toBe("/applications")
			})
			invalidView.unmount()

			const enRouter = createAhademyMemoryRouter("/en/applications", "en")
			await enRouter.load()
			const enNavigateSpy = vi.spyOn(enRouter, "navigate")
			viewTransitionCalls = 0
			const enView = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<RouterProvider router={enRouter} />
				</AhademyAtomRegistryProvider>
			)
			await waitFor(() => {
				expect(
					enView.container.querySelector(
						'[data-slot="applications-subject-tab"][data-subject="chemistry"]'
					)
				).not.toBeNull()
			})
			enNavigateSpy.mockClear()
			fireEvent.click(
				enView.container.querySelector<HTMLButtonElement>(
					'[data-slot="applications-subject-tab"][data-subject="chemistry"]'
				)!
			)
			await act(async () => {
				await new Promise((resolve) => setTimeout(resolve, 20))
			})
			expect(enRouter.state.location.publicHref).toBe("/en/applications")
			expect(enNavigateSpy).not.toHaveBeenCalled()
			expect(viewTransitionCalls).toBe(0)
			enView.unmount()
		} finally {
			if (originalDescriptor !== undefined) {
				Object.defineProperty(
					document,
					"startViewTransition",
					originalDescriptor
				)
			} else {
				Reflect.deleteProperty(document, "startViewTransition")
			}
			navigateSpy.mockRestore()
			scrollToSpy.mockRestore()
			registry.dispose()
		}
	})

	it("skips document.startViewTransition on direct same-location router.navigate and preserves standalone RealWorldApplicationsView navigation", async () => {
		const router = createAhademyMemoryRouter("/applications", "vi")
		await router.load()
		let viewTransitionCalls = 0
		const originalDescriptor = Object.getOwnPropertyDescriptor(
			document,
			"startViewTransition"
		)
		Object.defineProperty(document, "startViewTransition", {
			configurable: true,
			writable: true,
			value(this: Document, callback: () => Promise<void> | void) {
				viewTransitionCalls += 1
				const done = Promise.resolve().then(() => callback())
				return {
					updateCallbackDone: done,
					ready: done,
					finished: done,
					skipTransition: () => {}
				}
			}
		})
		const registry = AtomRegistry.make()
		try {
			await router.navigate({ to: "/applications", viewTransition: true })
			expect(viewTransitionCalls).toBe(0)
			expect(router.state.location.pathname).toBe("/applications")

			await router.navigate({ to: "/exam", viewTransition: true })
			expect(viewTransitionCalls).toBe(1)
			expect(router.state.location.pathname).toBe("/exam")

			const standaloneView = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<RealWorldApplicationsView
							packs={HIGH_SCHOOL_SEED_PACKS}
							locale="vi"
							onOpenConceptLesson={() => {}}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			const mathTab = standaloneView.container.querySelector<HTMLButtonElement>(
				'[data-slot="applications-subject-tab"][data-subject="math"]'
			)
			const allTab = standaloneView.container.querySelector<HTMLButtonElement>(
				'[data-slot="applications-subject-tab"]:not([data-subject])'
			)
			expect(mathTab).not.toBeNull()
			expect(allTab).not.toBeNull()

			fireEvent.click(mathTab!)
			expect(mathTab?.getAttribute("data-active")).toBe("true")
			fireEvent.click(allTab!)
			expect(allTab?.getAttribute("data-active")).toBe("true")

			const openArticleBtn =
				standaloneView.container.querySelector<HTMLButtonElement>(
					'[data-slot="open-application-article-btn"], [data-slot="application-card-title-btn"]'
				)
			expect(openArticleBtn).not.toBeNull()
			fireEvent.click(openArticleBtn!)
			expect(
				standaloneView.container.querySelector(
					'[data-slot="application-full-page-article"]'
				)
			).not.toBeNull()

			const backToListBtn =
				standaloneView.container.querySelector<HTMLButtonElement>(
					'[data-slot="back-to-applications-list-btn"]'
				)
			expect(backToListBtn).not.toBeNull()
			fireEvent.click(backToListBtn!)
			expect(
				standaloneView.container.querySelector(
					'[data-slot="application-full-page-article"]'
				)
			).toBeNull()
			expect(
				standaloneView.container.querySelector(
					'[data-slot="applications-subject-filter"]'
				)
			).not.toBeNull()
			standaloneView.unmount()

			const deferredPack = HIGH_SCHOOL_SEED_PACKS[0]!
			const initialPacksWithoutDeferred = HIGH_SCHOOL_SEED_PACKS.slice(1)
			const invalidStandaloneView = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<RealWorldApplicationsView
							packs={initialPacksWithoutDeferred}
							locale="vi"
							initialSelectedConceptId={deferredPack.conceptId}
							onOpenConceptLesson={() => {}}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)
			const invalidMathTab =
				invalidStandaloneView.container.querySelector<HTMLButtonElement>(
					'[data-slot="applications-subject-tab"][data-subject="math"]'
				)
			expect(invalidMathTab).not.toBeNull()
			fireEvent.click(invalidMathTab!)
			expect(invalidMathTab?.getAttribute("data-active")).toBe("true")

			invalidStandaloneView.rerender(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<RealWorldApplicationsView
							packs={HIGH_SCHOOL_SEED_PACKS}
							locale="vi"
							initialSelectedConceptId={deferredPack.conceptId}
							onOpenConceptLesson={() => {}}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)
			expect(
				invalidStandaloneView.container.querySelector(
					'[data-slot="application-full-page-article"]'
				)
			).toBeNull()
			expect(
				invalidStandaloneView.container
					.querySelector<HTMLButtonElement>(
						'[data-slot="applications-subject-tab"][data-subject="math"]'
					)
					?.getAttribute("data-active")
			).toBe("true")
			invalidStandaloneView.unmount()
		} finally {
			if (originalDescriptor !== undefined) {
				Object.defineProperty(
					document,
					"startViewTransition",
					originalDescriptor
				)
			} else {
				Reflect.deleteProperty(document, "startViewTransition")
			}
			registry.dispose()
		}
	})
})
