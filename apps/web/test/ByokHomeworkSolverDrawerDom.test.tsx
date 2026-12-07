// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	BackwardNodeId,
	decodePersistedTutorThreadStore,
	encodePersistedTutorThreadStore,
	makeFetchHttpClient,
	ProviderConfigEvents,
	ProviderConfigRoot,
	StorageService,
	TUTOR_THREADS_STORAGE_KEY,
	TutorThreadId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { Effect, Layer } from "effect"
import { AsyncResult, type Atom, AtomRegistry } from "effect/reactivity"
import { afterEach, describe, expect, it } from "vite-plus/test"
import { ByokHomeworkSolverDrawer } from "../src/ByokHomeworkSolverDrawer"
import { signOutUserInAtoms } from "../src/domains/identity/atoms"
import { AhademyI18nProvider, MESSAGES } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"
import {
	createProviderConfigMachineAtom,
	ProviderConfigMachineAtom
} from "../src/shared/atom-runtime"
import {
	BYOK_ENABLED_PROVIDERS_STORAGE_KEY,
	BYOK_GEMINI_KEY_STORAGE_KEY,
	BYOK_REMEMBER_KEY_STORAGE_KEY,
	createInMemoryByokSessionStorageAdapter
} from "../src/shared/byok-storage"
import { makeProviderConfigServiceLive } from "../src/shared/provider-config-service-live"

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

describe("ByokHomeworkSolverDrawer DOM regressions", () => {
	it("preserves subject, conceptId, referenceSolutionMarkdown, initialBreakdown, and initialFollowUpMessages across external handoffs", async () => {
		const physPack = HIGH_SCHOOL_SEED_PACKS.find(
			(pack) => pack.subject === "physics"
		)!
		const chemPack = HIGH_SCHOOL_SEED_PACKS.find(
			(pack) => pack.subject === "chemistry"
		)!
		const registry = AtomRegistry.make()
		const breakdownPayload = {
			title: "Cân bằng phản ứng oxi hóa khử",
			realWorldHook: {
				phenomenonQuestion: "Vì sao sắt bị gỉ?",
				explanationMarkdown: "Do quá trình oxi hóa - khử."
			},
			analogyBlock: {
				title: "Trao đổi electron",
				bodyMarkdown: "Chất khử nhường e, chất oxi hóa nhận e."
			},
			backwardTree: {
				goalNodeId: BackwardNodeId.makeUnsafe("n-goal-chem"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("n-goal-chem"),
						targetSymbol: "e",
						promptQuestion: "Số electron trao đổi là bao nhiêu?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("n-rule-chem"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("n-rule-chem"),
						formulaLatex: "n_{e\\text{ nhường}} = n_{e\\text{ nhận}}",
						explanation: "Bảo toàn electron",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("n-given-chem")]
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("n-given-chem"),
						factLabel: "Sắt và Clo",
						valueOrExpression: "Fe \\to Fe^{3+} + 3e"
					}
				]
			},
			forwardExecution: {
				steps: [
					{
						stepNumber: 1,
						description: "Xác định số oxi hóa",
						latexExpression: "2Fe + 3Cl_2 \\to 2FeCl_3"
					}
				],
				finalAnswerText: "2Fe + 3Cl_2 -> 2FeCl_3"
			}
		}

		try {
			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<ByokHomeworkSolverDrawer
							mode="page"
							conceptPack={physPack}
							conceptId={physPack.conceptId}
							availableConceptPacks={HIGH_SCHOOL_SEED_PACKS}
							initialQuestion="Tính gia tốc trọng trường?"
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			expect(
				view.container.querySelector('[data-slot="tutor-attach-lesson-trigger"]')
					?.textContent
			).toContain(physPack.title)

			view.rerender(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<ByokHomeworkSolverDrawer
							mode="page"
							conceptPack={chemPack}
							conceptId={chemPack.conceptId}
							availableConceptPacks={HIGH_SCHOOL_SEED_PACKS}
							initialQuestion="Tính gia tốc trọng trường?"
							referenceSolutionMarkdown="Lời giải tham khảo hóa học"
							initialBreakdown={breakdownPayload}
							initialFollowUpMessages={[
								{
									id: "handoff-u-1",
									role: "user",
									content: "Giải thích bước 1?"
								},
								{
									id: "handoff-a-1",
									role: "assistant",
									content: "Xác định số oxi hóa của Fe và Cl."
								}
							]}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			await waitFor(() => {
				expect(view.container.textContent).toContain(
					"Cân bằng phản ứng oxi hóa khử"
				)
				expect(view.container.textContent).toContain(
					"Xác định số oxi hóa của Fe và Cl."
				)
				expect(
					view.container.querySelector(
						'[data-slot="tutor-attach-lesson-trigger"]'
					)?.textContent
				).toContain(chemPack.title)
				expect(
					view.container
						.querySelector('[data-slot="tree-item"][data-subject="chemistry"]')
						?.getAttribute("aria-expanded")
				).toBe("true")
			})
			view.unmount()
		} finally {
			cleanup()
			registry.dispose()
		}
	})

	it("cleans up orphaned empty follow-up stubs when triggering breakdown aborts an in-flight stream", async () => {
		const backing = new Map<string, string>([
			[BYOK_GEMINI_KEY_STORAGE_KEY, "AIza-test-abort-key"],
			[BYOK_REMEMBER_KEY_STORAGE_KEY, "1"]
		])
		const storageLayer = Layer.succeed(StorageService, {
			getItem: (key) => Effect.sync(() => backing.get(key) ?? null),
			setItem: (key, value) =>
				Effect.sync(() => {
					backing.set(key, value)
				}),
			removeItem: (key) =>
				Effect.sync(() => {
					backing.delete(key)
				})
		})
		const configLayer = makeProviderConfigServiceLive(
			createInMemoryByokSessionStorageAdapter()
		).pipe(Layer.provideMerge(storageLayer))
		const machineAtom = createProviderConfigMachineAtom(configLayer)
		const registry = AtomRegistry.make()
		const unmountMachine = registry.mount(machineAtom.result)

		const breakdownJson = JSON.stringify({
			title: "Giải phương trình bậc nhất",
			realWorldHook: {
				phenomenonQuestion: "Tìm ẩn x",
				explanationMarkdown: "Chuyển vế đổi dấu."
			},
			analogyBlock: {
				title: "Cân thăng bằng",
				bodyMarkdown: "Giữ hai vế cân bằng."
			},
			backwardTree: {
				goalNodeId: "n-goal",
				nodes: [
					{
						_tag: "GoalNode",
						nodeId: "n-goal",
						targetSymbol: "x",
						promptQuestion: "Tìm x?",
						correctRuleNodeId: "n-rule",
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode",
						nodeId: "n-rule",
						formulaLatex: "x = 2 - 1",
						explanation: "Chuyển vế đổi dấu",
						requiredNodeIds: ["n-given"]
					},
					{
						_tag: "GivenFactNode",
						nodeId: "n-given",
						factLabel: "Phương trình",
						valueOrExpression: "x + 1 = 2"
					}
				]
			},
			forwardExecution: {
				steps: [
					{
						stepNumber: 1,
						description: "Chuyển vế",
						latexExpression: "x = 1"
					}
				],
				finalAnswerText: "x = 1"
			},
			socraticHints: [],
			suggestedFollowUpQuestions: []
		})

		let streamAborted = false
		const fakeFetch: typeof fetch = (input, init) => {
			const url = typeof input === "string" ? input : String(input)
			if (url.includes("streamGenerateContent")) {
				return new Promise<Response>((_resolve, reject) => {
					init?.signal?.addEventListener("abort", () => {
						streamAborted = true
						reject(new DOMException("Aborted", "AbortError"))
					})
				})
			}
			return Promise.resolve(
				new Response(
					JSON.stringify({
						candidates: [
							{
								content: {
									role: "model",
									parts: [{ text: breakdownJson }]
								},
								finishReason: "STOP"
							}
						]
					}),
					{
						status: 200,
						headers: { "content-type": "application/json" }
					}
				)
			)
		}
		const mockHttpClient = makeFetchHttpClient(fakeFetch)

		try {
			await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready")
			)

			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<ByokHomeworkSolverDrawer
							mode="page"
							initialProvider="gemini"
							initialQuestion="Giải x + 1 = 2"
							httpClient={mockHttpClient}
							providerConfigMachine={machineAtom}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			const input = view.container.querySelector<HTMLTextAreaElement>(
				'[data-slot="byok-followup-input"]'
			)!
			fireEvent.change(input, { target: { value: "Gợi ý bước đầu?" } })
			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>(
					'[data-slot="byok-followup-send-button"]'
				)!
			)

			await waitFor(() => {
				expect(
					view.container.querySelectorAll("[data-followup-turn-id]").length
				).toBe(1)
				expect(
					view.container.querySelector('[data-slot="byok-streaming-indicator"]')
				).not.toBeNull()
			})

			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>(
					'[data-slot="composer-attach-trigger"]'
				)!
			)
			const breakdownBtn = await waitFor(() => {
				const btn = document.querySelector<HTMLButtonElement>(
					'[data-slot="composer-attach-breakdown-btn"]'
				)
				expect(btn).not.toBeNull()
				return btn!
			})
			fireEvent.click(breakdownBtn)

			await waitFor(() => {
				expect(view.container.textContent).toContain(
					"Giải phương trình bậc nhất"
				)
			})

			expect(streamAborted).toBe(true)
			expect(
				view.container.querySelectorAll("[data-followup-turn-id]").length
			).toBe(0)
			expect(
				view.container.querySelector('[data-slot="byok-streaming-indicator"]')
			).toBeNull()
			view.unmount()
		} finally {
			cleanup()
			unmountMachine()
			registry.dispose()
		}
	})

	it("does not re-persist cleared threads back to localStorage across sign-out RefreshConfig", async () => {
		const seededStore = encodePersistedTutorThreadStore({
			threads: [
				{
					queueItemId: "q-persisted-signout",
					threadId: TutorThreadId.makeUnsafe("ahademy-byok-q-persisted-signout"),
					subject: "physics",
					label: "Bài tập rơi tự do",
					sectionLabel: "Vật lí",
					studentQuestion: "Tính thời gian rơi tự do h = 20m?",
					studentAttemptMarkdown: "",
					followUpDraft: "",
					attachments: [],
					breakdown: null,
					unlockedHintCount: 0,
					isSolutionRevealed: false,
					followUpMessages: [
						{ id: "u-signout-1", role: "user", content: "Nhắc công thức?" },
						{
							id: "a-signout-1",
							role: "assistant",
							content: "$h = \\frac{1}{2}gt^2$"
						}
					],
					modelSelectionByProvider: {},
					activeProvider: "gemini"
				}
			],
			activeQueueItemId: "q-persisted-signout",
			stickyModelSelectionByProvider: {},
			stickyActiveProvider: "gemini"
		})
		window.localStorage.setItem(TUTOR_THREADS_STORAGE_KEY, seededStore)

		const registry = AtomRegistry.make()
		const unmountMachine = registry.mount(ProviderConfigMachineAtom.result)

		try {
			registry.set(
				ProviderConfigMachineAtom.send,
				ProviderConfigEvents.RefreshConfig()
			)
			await waitForAtomValue(
				registry,
				ProviderConfigMachineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.tutorThreadStoreEncoded === seededStore
			)

			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<ByokHomeworkSolverDrawer mode="page" />
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			await waitFor(() => {
				expect(view.container.textContent).toContain("Nhắc công thức?")
			})

			signOutUserInAtoms(registry)

			await waitForAtomValue(
				registry,
				ProviderConfigMachineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.tutorThreadStoreEncoded === null
			)

			await new Promise((resolve) => setTimeout(resolve, 380))
			expect(window.localStorage.getItem(TUTOR_THREADS_STORAGE_KEY)).toBeNull()
			view.unmount()
		} finally {
			cleanup()
			unmountMachine()
			registry.dispose()
		}
	})

	it("skips disabled providers during bootstrap and async hydration", async () => {
		const backing = new Map<string, string>([
			[BYOK_ENABLED_PROVIDERS_STORAGE_KEY, "disabled=gemini"],
			[
				TUTOR_THREADS_STORAGE_KEY,
				encodePersistedTutorThreadStore({
					threads: [],
					activeQueueItemId: "",
					stickyModelSelectionByProvider: {},
					stickyActiveProvider: "gemini"
				})
			]
		])
		const asyncStorageLayer = Layer.succeed(StorageService, {
			getItem: (key) =>
				Effect.promise(async () => {
					await Promise.resolve()
					return backing.get(key) ?? null
				}),
			setItem: (key, value) =>
				Effect.sync(() => {
					backing.set(key, value)
				}),
			removeItem: (key) =>
				Effect.sync(() => {
					backing.delete(key)
				})
		})
		const configLayer = makeProviderConfigServiceLive(
			createInMemoryByokSessionStorageAdapter()
		).pipe(Layer.provideMerge(asyncStorageLayer))
		const machineAtom = createProviderConfigMachineAtom(configLayer)
		const registry = AtomRegistry.make()
		const unmountMachine = registry.mount(machineAtom.result)

		try {
			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<ByokHomeworkSolverDrawer
							mode="page"
							initialProvider="gemini"
							providerConfigMachine={machineAtom}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			await waitFor(() => {
				const pickerLabel =
					view.container
						.querySelector('[data-slot="composer-model-picker-trigger"]')
						?.getAttribute("aria-label") ?? ""
				expect(pickerLabel).toContain("OpenAI")
				expect(pickerLabel).not.toContain("Gemini")
			})
			view.unmount()
		} finally {
			cleanup()
			unmountMachine()
			registry.dispose()
		}
	})

	it("supports mid-draft @skill autocomplete via selectionStart, numeric 0 tolerance, expanded active subject, and StatusDot", async () => {
		const backing = new Map<string, string>([
			[BYOK_GEMINI_KEY_STORAGE_KEY, "AIza-manual-test-key"],
			[BYOK_REMEMBER_KEY_STORAGE_KEY, "1"]
		])
		const storageLayer = Layer.succeed(StorageService, {
			getItem: (key) => Effect.sync(() => backing.get(key) ?? null),
			setItem: (key, value) =>
				Effect.sync(() => {
					backing.set(key, value)
				}),
			removeItem: (key) =>
				Effect.sync(() => {
					backing.delete(key)
				})
		})
		const configLayer = makeProviderConfigServiceLive(
			createInMemoryByokSessionStorageAdapter()
		).pipe(Layer.provideMerge(storageLayer))
		const machineAtom = createProviderConfigMachineAtom(configLayer)
		const registry = AtomRegistry.make()
		const unmountMachine = registry.mount(machineAtom.result)
		const mockHttpClient = makeFetchHttpClient(() =>
			Promise.resolve(
				new Response(
					`data: ${JSON.stringify({
						candidates: [
							{
								content: { role: "model", parts: [{ text: "OK" }] },
								finishReason: "STOP"
							}
						]
					})}\n\n`,
					{
						status: 200,
						headers: { "content-type": "text/event-stream" }
					}
				)
			)
		)
		try {
			await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready")
			)
			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<ByokHomeworkSolverDrawer
							mode="page"
							initialIntakeMode="manual_structured"
							httpClient={mockHttpClient}
							providerConfigMachine={machineAtom}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			// Active subject ("general") starts expanded on initial render
			const generalBranch = view.container.querySelector(
				'[data-slot="tree-item"][data-subject="general"]'
			)
			expect(generalBranch?.getAttribute("aria-expanded")).toBe("true")

			// Adding a blank question to an empty subject ("physics") expands it immediately
			const newPhysicsBtn = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="tutor-subject-new-chat-btn"][data-subject="physics"]'
			)!
			fireEvent.click(newPhysicsBtn)
			await waitFor(() => {
				const physicsBranch = view.container.querySelector(
					'[data-slot="tree-item"][data-subject="physics"]'
				)
				expect(physicsBranch?.getAttribute("aria-expanded")).toBe("true")
			})

			// StatusDot renders inside composer model picker trigger
			const pickerTrigger = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="composer-model-picker-trigger"]'
			)!
			expect(
				pickerTrigger.querySelector("span.inline-flex.shrink-0.size-2")
			).not.toBeNull()

			// Mid-draft @skill autocomplete uses textarea selectionStart
			const textarea = view.container.querySelector<HTMLTextAreaElement>(
				'[data-slot="byok-followup-input"]'
			)!
			fireEvent.change(textarea, {
				target: { value: "Please @socr check this", selectionStart: 12 }
			})
			const skillOption = await waitFor(() => {
				const opt = view.container.querySelector<HTMLButtonElement>(
					'[data-slot="composer-skill-option"][data-skill-id="socratic-tutor"]'
				)
				expect(opt).not.toBeNull()
				return opt!
			})
			fireEvent.click(skillOption)
			expect(textarea.value).toBe("Please @socratic-tutor check this")

			// Manual structured short_response preserves numeric 0 tolerance
			const qtypeTrigger = view.container.querySelector<HTMLButtonElement>(
				"#byok-manual-qtype"
			)!
			fireEvent.click(qtypeTrigger)
			const shortOption = await waitFor(() => {
				const opts = Array.from(document.querySelectorAll('[role="option"]'))
				const found = opts.find((el) =>
					(el.textContent ?? "").includes(
						MESSAGES.vi.byok.manualTypeShortLabel
					)
				)
				expect(found).toBeDefined()
				return found as HTMLElement
			})
			fireEvent.pointerDown(shortOption)
			fireEvent.click(shortOption)

			const expectedInput = await waitFor(() => {
				const el = view.container.querySelector<HTMLInputElement>(
					`input[placeholder="${MESSAGES.vi.byok.manualExpectedNumericPlaceholder}"]`
				)
				expect(el).not.toBeNull()
				return el!
			})
			const toleranceInput = view.container.querySelector<HTMLInputElement>(
				`input[placeholder="${MESSAGES.vi.byok.manualTolerancePlaceholder}"]`
			)!
			fireEvent.change(expectedInput, { target: { value: "42" } })
			fireEvent.change(toleranceInput, { target: { value: "0" } })

			const promptFallback = view.container.querySelector<HTMLTextAreaElement>(
				`textarea[placeholder="${MESSAGES.vi.byok.manualPromptPlaceholder}"]`
			)
			if (promptFallback !== null) {
				fireEvent.change(promptFallback, { target: { value: "Tính đáp án?" } })
			}

			const addManualBtn = Array.from(
				view.container.querySelectorAll<HTMLButtonElement>("button")
			).find((btn) =>
				(btn.textContent ?? "").includes(MESSAGES.vi.byok.manualLoadButton)
			)!
			fireEvent.click(addManualBtn)

			await waitFor(() => {
				expect(view.container.textContent).toContain("Tính đáp án?")
			})

			// Send a follow-up turn so the manual thread is persisted with its examQuestion
			const activeTextarea =
				view.container.querySelector<HTMLTextAreaElement>(
					'[data-slot="byok-followup-input"]'
				)!
			fireEvent.change(activeTextarea, { target: { value: "Check" } })
			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>(
					'[data-slot="byok-followup-send-button"]'
				)!
			)

			await waitFor(
				() => {
					const persistedRaw = backing.get(TUTOR_THREADS_STORAGE_KEY)
					expect(persistedRaw).toBeDefined()
					const decoded = decodePersistedTutorThreadStore(persistedRaw!)
					const addedThread = decoded?.threads.find(
						(t) => t.examQuestion?._tag === "ShortResponseQuestion"
					)
					expect(
						addedThread?.examQuestion?._tag === "ShortResponseQuestion"
							? addedThread.examQuestion.tolerance
							: undefined
					).toBe(0)
				},
				{ timeout: 4000 }
			)

			// StatusDot renders inside provider rail tabs when picker opens
			const activePickerTrigger =
				view.container.querySelector<HTMLButtonElement>(
					'[data-slot="composer-model-picker-trigger"]'
				)!
			fireEvent.click(activePickerTrigger)
			const railTab = await waitFor(() => {
				const tab = document.querySelector(
					'[data-slot="composer-model-picker-provider-tab"][data-provider="gemini"]'
				)
				expect(tab).not.toBeNull()
				return tab!
			})
			expect(railTab.querySelector("span.inline-flex")).not.toBeNull()
			view.unmount()
		} finally {
			cleanup()
			unmountMachine()
			registry.dispose()
		}
	})

	it("keeps Enter for newlines inside geometry fences, submits with Ctrl+Enter, and embeds the LaTeX editor without double border or block gutter", async () => {
		const backing = new Map<string, string>([
			[BYOK_GEMINI_KEY_STORAGE_KEY, "AIza-manual-test-key"],
			[BYOK_REMEMBER_KEY_STORAGE_KEY, "1"]
		])
		const storageLayer = Layer.succeed(StorageService, {
			getItem: (key) => Effect.sync(() => backing.get(key) ?? null),
			setItem: (key, value) =>
				Effect.sync(() => {
					backing.set(key, value)
				}),
			removeItem: (key) =>
				Effect.sync(() => {
					backing.delete(key)
				})
		})
		const configLayer = makeProviderConfigServiceLive(
			createInMemoryByokSessionStorageAdapter()
		).pipe(Layer.provideMerge(storageLayer))
		const machineAtom = createProviderConfigMachineAtom(configLayer)
		const registry = AtomRegistry.make()
		const unmountMachine = registry.mount(machineAtom.result)
		let fetchCalls = 0
		const mockHttpClient = makeFetchHttpClient(() => {
			fetchCalls += 1
			return Promise.resolve(
				new Response(
					`data: ${JSON.stringify({
						candidates: [
							{
								content: { role: "model", parts: [{ text: "OK" }] },
								finishReason: "STOP"
							}
						]
					})}\n\n`,
					{
						status: 200,
						headers: { "content-type": "text/event-stream" }
					}
				)
			)
		})
		try {
			await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready")
			)
			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<ByokHomeworkSolverDrawer
							mode="page"
							httpClient={mockHttpClient}
							providerConfigMachine={machineAtom}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			const textarea = view.container.querySelector<HTMLTextAreaElement>(
				'[data-slot="byok-followup-input"]'
			)!
			const fencedGeom = "```math-geometry\npoint A 90 220"
			fireEvent.change(textarea, {
				target: { value: fencedGeom, selectionStart: fencedGeom.length }
			})
			fireEvent.keyDown(textarea, { key: "Enter" })
			expect(fetchCalls).toBe(0)
			expect(textarea.value).toBe(fencedGeom)

			// Ctrl+Enter sends even when cursor is inside the geometry fence
			fireEvent.keyDown(textarea, { key: "Enter", ctrlKey: true })
			await waitFor(() => {
				expect(fetchCalls).toBe(1)
			})

			// Toggle LaTeX rich editor -> seamless embedded surface, no block gutter, updated hint
			const latexToggle = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="composer-rich-stem-toggle"]'
			)!
			fireEvent.click(latexToggle)

			const embeddedRoot = await waitFor(
				() => {
					const el = view.container.querySelector<HTMLElement>(
						'[data-slot="stem-markdown-editor"][data-embedded="true"]'
					)
					expect(el).not.toBeNull()
					expect(el?.querySelector(".cm-content")).not.toBeNull()
					return el!
				},
				{ timeout: 4000 }
			)
			expect(embeddedRoot.className).not.toContain("border-border")
			expect(embeddedRoot.querySelector('[data-slot="stem-block-add-btn"]')).toBeNull()
			expect(
				view.container.querySelector('[data-slot="byok-followup-history-hint"]')?.textContent
			).toContain(MESSAGES.vi.byok.followupRichEditorHint)

			// Pressing Enter in rich LaTeX mode inserts a newline instead of submitting
			const cmContent = embeddedRoot.querySelector<HTMLElement>(".cm-content")!
			const closedThenPrompt = "```math-geometry\npoint A 90 220\n```\nGiải giúp em"
			fireEvent.input(cmContent, { target: { textContent: closedThenPrompt } })
			const countBeforeEnter = fetchCalls
			fireEvent.keyDown(cmContent, { key: "Enter" })
			expect(fetchCalls).toBe(countBeforeEnter)

			view.unmount()
		} finally {
			cleanup()
			unmountMachine()
			registry.dispose()
		}
	})
})
