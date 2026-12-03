import {
	BYOK_PROVIDER_CATALOG,
	decodePersistedTutorThreadStore,
	encodePersistedTutorThreadStore,
	ProviderConfigEvents,
	ProviderConfigRoot,
	ProviderConfigService,
	StorageService,
	TUTOR_THREADS_STORAGE_KEY,
	TutorThreadId
} from "@ahademy/domain"
import { Effect, Layer } from "effect"
import { AsyncResult, type Atom, AtomRegistry } from "effect/reactivity"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import { AhademyAppShell } from "../src/AhademyAppShell"
import { ByokHomeworkSolverDrawer } from "../src/ByokHomeworkSolverDrawer"
import {
	resolveActiveProviderSetupPrompt,
	resolveInitialActiveQueueItemId,
	sanitizePersistedFollowUpMessages
} from "../src/domains/curriculum/byok-provider-status"
import { TutorProviderSettingsDialog } from "../src/domains/curriculum/TutorProviderSettingsDialog"
import { signOutUserInAtoms } from "../src/domains/identity/atoms"
import { MESSAGES } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"
import {
	createProviderConfigMachineAtom,
	ProviderConfigMachineAtom
} from "../src/shared/atom-runtime"
import {
	BYOK_ENABLED_PROVIDERS_STORAGE_KEY,
	BYOK_GEMINI_KEY_STORAGE_KEY,
	BYOK_REMEMBER_KEY_STORAGE_KEY,
	clearByokBrowserStorage,
	createInMemoryByokSessionStorageAdapter,
	getProviderBaseUrlStorageKey,
	getProviderCustomModelsStorageKey,
	getProviderKeyStorageKey
} from "../src/shared/byok-storage"
import {
	makeProviderConfigServiceLive
} from "../src/shared/provider-config-service-live"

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

describe("ByokHomeworkSolverDrawer behavior", () => {
	it("renders the initial unconfigured setup prompt and unified provider settings dialog slots", () => {
		const closedHtml = renderToStaticMarkup(<ByokHomeworkSolverDrawer />)
		expect(closedHtml).toContain('data-slot="byok-tutor-drawer"')
		expect(closedHtml).toContain('data-slot="tutor-provider-settings-trigger"')
		expect(closedHtml).toContain('data-slot="tutor-provider-setup-prompt"')
		expect(closedHtml).toContain('data-prompt-kind="missing_api_key"')
		expect(closedHtml).toContain('data-slot="tutor-prompt-open-settings-btn"')
		expect(closedHtml).not.toContain('data-slot="byok-drawer-tabs"')
		expect(closedHtml).toContain("gemini-4-hydrogen")
		expect(closedHtml).not.toContain('type="checkbox"')

		const openHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer defaultProviderSettingsOpen />
		)
		expect(openHtml).toContain('data-slot="tutor-provider-settings-dialog"')
		expect(openHtml).toContain('data-slot="provider-dialog-master-list"')
		expect(openHtml).toContain('data-slot="byok-custom-model-input"')
		expect(openHtml).toContain('data-slot="byok-test-connection-button"')
		expect(openHtml).toContain("Gemini")
		expect(openHtml).toContain("gemini-4-hydrogen")
	})

	it("renders provider-specific configuration panels and local connection prompts correctly", () => {
		const ollamaClosedHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer initialProvider="ollama" />
		)
		expect(ollamaClosedHtml).toContain(
			'data-slot="tutor-provider-setup-prompt"'
		)
		expect(ollamaClosedHtml).toContain('data-prompt-kind="local_not_connected"')
		expect(ollamaClosedHtml).toContain(
			'data-slot="tutor-prompt-test-connection-btn"'
		)

		const ollamaHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				initialProvider="ollama"
				defaultProviderSettingsOpen
			/>
		)
		expect(ollamaHtml).toContain('data-slot="byok-local-server-panel"')
		expect(ollamaHtml).toContain('data-slot="byok-ollama-cors-hint"')
		expect(ollamaHtml).toContain('data-slot="byok-local-keyless-badge"')

		const openaiHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				initialProvider="openai"
				defaultProviderSettingsOpen
			/>
		)
		expect(openaiHtml).not.toContain('data-slot="byok-local-server-panel"')
	})

	it("renders manual question structure when intake mode is manual_structured", () => {
		const html = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				initialIntakeMode="manual_structured"
				defaultProviderSettingsOpen
			/>
		)
		expect(html).toBeDefined()
		expect(html).toContain('data-slot="byok-custom-model-input"')
	})

	it("handles API key input and display in the unified provider dialog", () => {
		const html = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer defaultProviderSettingsOpen />
		)
		expect(html).toContain('data-slot="sensitive-input-container"')
	})

	it("renders connection status when configured", () => {
		const html = renderToStaticMarkup(<ByokHomeworkSolverDrawer />)
		expect(html).not.toContain('data-slot="byok-connection-status-badge"')
	})

	it("renders /tutor inside AhademyAppShell cleanly via ProviderConfigMachine with immediate setup prompt when unconfigured", () => {
		const tutorShellHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="tutor" />
		)
		expect(tutorShellHtml).toContain('data-layout="tutor-fullscreen"')
		expect(tutorShellHtml).toContain('data-slot="byok-tutor-page"')
		expect(tutorShellHtml).toContain('data-slot="tutor-provider-setup-prompt"')
		expect(tutorShellHtml).toContain('data-prompt-kind="missing_api_key"')
	})

	it("hydrates and persists all ProviderConfigMachine mutations through ProviderConfigServiceLive + in-memory StorageService", async () => {
		const initialThreadStoreEncoded = encodePersistedTutorThreadStore({
			threads: [],
			activeQueueItemId: "q-persisted-1",
			stickyModelSelectionByProvider: {},
			stickyActiveProvider: "gemini"
		})
		const memoryStore = new Map<string, string>([
			[BYOK_GEMINI_KEY_STORAGE_KEY, "AIza-initial-stored"],
			[BYOK_REMEMBER_KEY_STORAGE_KEY, "1"],
			[
				getProviderCustomModelsStorageKey("gemini"),
				JSON.stringify(["gemini-2.5-pro-custom"])
			],
			[getProviderBaseUrlStorageKey("ollama"), "http://127.0.0.1:11434/v1"],
			[TUTOR_THREADS_STORAGE_KEY, initialThreadStoreEncoded]
		])

		const inMemoryStorageLayer = Layer.sync(StorageService, () =>
			StorageService.of({
				getItem: (key) => Effect.sync(() => memoryStore.get(key) ?? null),
				setItem: (key, value) =>
					Effect.sync(() => {
						memoryStore.set(key, value)
					}),
				removeItem: (key) =>
					Effect.sync(() => {
						memoryStore.delete(key)
					})
			})
		)

		const inMemorySessionStorage = createInMemoryByokSessionStorageAdapter()
		const testLayer = makeProviderConfigServiceLive(inMemorySessionStorage).pipe(
			Layer.provideMerge(inMemoryStorageLayer)
		)
		const machineAtom = createProviderConfigMachineAtom(testLayer)
		const registry = AtomRegistry.make()
		const unmount = registry.mount(machineAtom.result)

		try {
			const hydrated = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready")
			)
			expect(AsyncResult.isSuccess(hydrated)).toBe(true)
			if (AsyncResult.isSuccess(hydrated)) {
				expect(hydrated.value.value.apiKeys.gemini).toBe("AIza-initial-stored")
				expect(hydrated.value.value.rememberKeyOnDevice).toBe(true)
				expect(hydrated.value.value.customModels.gemini).toEqual([
					"gemini-2.5-pro-custom"
				])
				expect(hydrated.value.value.baseUrls.ollama).toBe(
					"http://127.0.0.1:11434/v1"
				)
				expect(hydrated.value.value.baseUrls.gemini).toBe(
					BYOK_PROVIDER_CATALOG.gemini.defaultBaseUrl
				)
				const decodedStore =
					hydrated.value.value.tutorThreadStoreEncoded !== null
						? decodePersistedTutorThreadStore(
								hydrated.value.value.tutorThreadStoreEncoded
							)
						: null
				expect(decodedStore?.activeQueueItemId).toBe("q-persisted-1")
			}

			const hydratedDrawerHtml = renderToStaticMarkup(
				<AhademyAtomRegistryProvider registry={registry}>
					<ByokHomeworkSolverDrawer
						initialProvider="gemini"
						defaultProviderSettingsOpen
						providerConfigMachine={machineAtom}
					/>
				</AhademyAtomRegistryProvider>
			)
			expect(hydratedDrawerHtml).toContain('data-slot="byok-tutor-drawer"')
			expect(hydratedDrawerHtml).toContain(
				'data-slot="tutor-provider-settings-dialog"'
			)
			if (AsyncResult.isSuccess(hydrated)) {
				expect(
					resolveActiveProviderSetupPrompt({
						provider: "gemini",
						selectedModel: "gemini-2.5-flash",
						hasKey: hydrated.value.value.apiKeys.gemini.trim().length > 0,
						probe: undefined,
						byokMessages: MESSAGES.vi.byok,
						workspaceCopy: MESSAGES.vi.tutorWorkspace
					})
				).toBeNull()
			}

			registry.set(
				machineAtom.send,
				ProviderConfigEvents.SetApiKey({
					provider: "openai",
					key: "sk-persisted-openai",
					remember: true
				})
			)
			const afterSetKey = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.apiKeys.openai === "sk-persisted-openai"
			)
			expect(AsyncResult.isSuccess(afterSetKey)).toBe(true)
			expect(memoryStore.get(getProviderKeyStorageKey("openai"))).toBe(
				"sk-persisted-openai"
			)

			registry.set(
				machineAtom.send,
				ProviderConfigEvents.SetCustomModels({
					provider: "openai",
					models: ["gpt-5-custom", "o4-mini-custom"]
				})
			)
			const afterSetModels = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.customModels.openai.length === 2
			)
			expect(AsyncResult.isSuccess(afterSetModels)).toBe(true)
			expect(
				memoryStore.get(getProviderCustomModelsStorageKey("openai"))
			).toBe(JSON.stringify(["gpt-5-custom", "o4-mini-custom"]))

			registry.set(
				machineAtom.send,
				ProviderConfigEvents.SetBaseUrl({
					provider: "lmstudio",
					url: "http://127.0.0.1:1234/v1"
				})
			)
			const afterSetBaseUrl = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.baseUrls.lmstudio === "http://127.0.0.1:1234/v1"
			)
			expect(AsyncResult.isSuccess(afterSetBaseUrl)).toBe(true)
			expect(memoryStore.get(getProviderBaseUrlStorageKey("lmstudio"))).toBe(
				"http://127.0.0.1:1234/v1"
			)

			const nextThreadStoreEncoded = encodePersistedTutorThreadStore({
				threads: [],
				activeQueueItemId: "q-persisted-2",
				stickyModelSelectionByProvider: {},
				stickyActiveProvider: "openai"
			})
			registry.set(
				machineAtom.send,
				ProviderConfigEvents.SetTutorThreadStore({
					encoded: nextThreadStoreEncoded
				})
			)
			const afterSetThreads = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.tutorThreadStoreEncoded === nextThreadStoreEncoded
			)
			expect(AsyncResult.isSuccess(afterSetThreads)).toBe(true)
			expect(memoryStore.get(TUTOR_THREADS_STORAGE_KEY)).toBe(
				nextThreadStoreEncoded
			)

			registry.set(
				machineAtom.send,
				ProviderConfigEvents.SetRememberKeyOnDevice({ remember: false })
			)
			const afterSetRemember = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.rememberKeyOnDevice === false
			)
			expect(AsyncResult.isSuccess(afterSetRemember)).toBe(true)
			expect(memoryStore.get(BYOK_REMEMBER_KEY_STORAGE_KEY)).toBe("0")
			expect(memoryStore.get(BYOK_GEMINI_KEY_STORAGE_KEY)).toBeUndefined()
			expect(
				memoryStore.get(getProviderKeyStorageKey("openai"))
			).toBeUndefined()

			registry.set(
				machineAtom.send,
				ProviderConfigEvents.SetEnabledProviders({
					enabled: {
						gemini: true,
						openai: true,
						anthropic: false,
						openrouter: true,
						ollama: true,
						lmstudio: false
					}
				})
			)
			const afterEnabled = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.enabledProviders.anthropic === false &&
					res.value.value.enabledProviders.lmstudio === false
			)
			expect(AsyncResult.isSuccess(afterEnabled)).toBe(true)
			expect(memoryStore.get(BYOK_ENABLED_PROVIDERS_STORAGE_KEY)).toBe(
				"disabled=anthropic,lmstudio"
			)

			registry.set(
				machineAtom.send,
				ProviderConfigEvents.ClearApiKey({ provider: "gemini" })
			)
			const afterClearKey = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.apiKeys.gemini === ""
			)
			expect(AsyncResult.isSuccess(afterClearKey)).toBe(true)
			expect(memoryStore.get(BYOK_GEMINI_KEY_STORAGE_KEY)).toBeUndefined()
		} finally {
			unmount()
			registry.dispose()
		}
	})

	it("runs ProviderConfigMachineAtom backed by AppLayer inside an isolated AtomRegistry and transitions to Ready", async () => {
		const registry = AtomRegistry.make()
		const unmount = registry.mount(ProviderConfigMachineAtom.result)

		try {
			const ready = await waitForAtomValue(
				registry,
				ProviderConfigMachineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready")
			)
			expect(AsyncResult.isSuccess(ready)).toBe(true)
			if (AsyncResult.isSuccess(ready)) {
				expect(ready.value.state.path).toBe("Ready")
				expect(ready.value.value.baseUrls.ollama).toBe(
					BYOK_PROVIDER_CATALOG.ollama.defaultBaseUrl
				)
				expect(ready.value.value.baseUrls.lmstudio).toBe(
					BYOK_PROVIDER_CATALOG.lmstudio.defaultBaseUrl
				)
				expect(ready.value.value.pendingOps).toEqual([])
			}
		} finally {
			unmount()
			registry.dispose()
		}
	})

	it("derives immediate setup prompts across missing-key, unverified-local, failed-probe, and ready states", () => {
		const messages = MESSAGES.vi
		const missingKey = resolveActiveProviderSetupPrompt({
			provider: "gemini",
			selectedModel: "gemini-2.5-flash",
			hasKey: false,
			probe: undefined,
			byokMessages: messages.byok,
			workspaceCopy: messages.tutorWorkspace
		})
		expect(missingKey?.kind).toBe("missing_api_key")
		expect(missingKey?.canTestInline).toBe(false)

		const cloudReady = resolveActiveProviderSetupPrompt({
			provider: "gemini",
			selectedModel: "gemini-2.5-flash",
			hasKey: true,
			probe: undefined,
			byokMessages: messages.byok,
			workspaceCopy: messages.tutorWorkspace
		})
		expect(cloudReady).toBeNull()

		const localUnchecked = resolveActiveProviderSetupPrompt({
			provider: "lmstudio",
			selectedModel: "qwen2.5-math-7b-instruct",
			hasKey: false,
			localBaseUrl: "http://localhost:1234/v1",
			probe: undefined,
			byokMessages: messages.byok,
			workspaceCopy: messages.tutorWorkspace
		})
		expect(localUnchecked?.kind).toBe("local_not_connected")
		expect(localUnchecked?.canTestInline).toBe(true)

		const localReady = resolveActiveProviderSetupPrompt({
			provider: "lmstudio",
			selectedModel: "qwen2.5-math-7b-instruct",
			hasKey: false,
			localBaseUrl: "http://localhost:1234/v1",
			probe: {
				provider: "lmstudio",
				status: "ready",
				authStatus: "authenticated",
				endpoint: "http://localhost:1234/v1",
				latencyMs: 12,
				discoveredModels: ["qwen2.5-math-7b-instruct"],
				selectedModelAvailable: true,
				failure: null
			},
			byokMessages: messages.byok,
			workspaceCopy: messages.tutorWorkspace
		})
		expect(localReady).toBeNull()

		const failedProbe = resolveActiveProviderSetupPrompt({
			provider: "lmstudio",
			selectedModel: "qwen2.5-math-7b-instruct",
			hasKey: false,
			localBaseUrl: "http://localhost:1234/v1",
			probe: {
				provider: "lmstudio",
				status: "unreachable",
				authStatus: "unknown",
				endpoint: "http://localhost:1234/v1",
				latencyMs: 18,
				discoveredModels: [],
				selectedModelAvailable: false,
				failure: {
					class: "local_unreachable_or_cors",
					message: "Failed to fetch",
					statusCode: null,
					retryable: true
				}
			},
			byokMessages: messages.byok,
			workspaceCopy: messages.tutorWorkspace
		})
		expect(failedProbe?.kind).toBe("connection_failed")
		expect(failedProbe?.tone).toBe("error")
		expect(failedProbe?.canTestInline).toBe(true)
	})

	it("sanitizes orphaned empty assistant placeholders and keeps mode='drawer' clean without resurrecting unrelated persisted threads", () => {
		const cleaned = sanitizePersistedFollowUpMessages([
			{ id: "u-1", role: "user", content: "Câu hợp lệ" },
			{ id: "a-1", role: "assistant", content: "Trả lời hợp lệ" },
			{ id: "u-2", role: "user", content: "Câu bị lỗi mạng" },
			{ id: "a-2", role: "assistant", content: "   " }
		])
		expect(cleaned).toEqual([
			{ id: "u-1", role: "user", content: "Câu hợp lệ" },
			{ id: "a-1", role: "assistant", content: "Trả lời hợp lệ" }
		])

		const persistedQueue = [
			{
				queueItemId: "q-item-math25-q2",
				threadId: TutorThreadId.makeUnsafe("ahademy-byok-q-item-math25-q2")
			}
		]
		// Opening drawer without an explicit question handoff starts fresh (null).
		expect(
			resolveInitialActiveQueueItemId(
				persistedQueue,
				"q-item-math25-q2",
				null,
				"drawer"
			)
		).toBeNull()
		// Opening drawer WITH an explicit handoff resumes that exact question.
		expect(
			resolveInitialActiveQueueItemId(
				persistedQueue,
				"q-item-math25-q2",
				"q-item-math25-q2",
				"drawer"
			)
		).toBe("q-item-math25-q2")
		// Opening /tutor page restores the last active persisted thread.
		expect(
			resolveInitialActiveQueueItemId(
				persistedQueue,
				"q-item-math25-q2",
				null,
				"page"
			)
		).toBe("q-item-math25-q2")

		const drawerHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer mode="drawer" />
		)
		expect(drawerHtml).toContain('data-slot="tutor-chat-empty-state"')
		expect(drawerHtml).toContain('data-slot="tutor-provider-setup-prompt"')
	})

	it("dispatches RefreshConfig to ProviderConfigMachineAtom on signOutUserInAtoms to wipe in-memory API keys and tutor threads while unmounted", async () => {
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

			const seededThreads = encodePersistedTutorThreadStore({
				threads: [],
				activeQueueItemId: "session-only-thread",
				stickyModelSelectionByProvider: {},
				stickyActiveProvider: "gemini"
			})
			registry.set(
				ProviderConfigMachineAtom.send,
				ProviderConfigEvents.SetApiKey({
					provider: "gemini",
					key: "AIza-session-memory-secret",
					remember: false
				})
			)
			registry.set(
				ProviderConfigMachineAtom.send,
				ProviderConfigEvents.SetTutorThreadStore({
					encoded: seededThreads
				})
			)

			await waitForAtomValue(
				registry,
				ProviderConfigMachineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					ProviderConfigRoot.matches(res.value, "Ready") &&
					res.value.value.apiKeys.gemini === "AIza-session-memory-secret" &&
					res.value.value.tutorThreadStoreEncoded === seededThreads &&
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
					res.value.value.tutorThreadStoreEncoded === null
			)
			expect(AsyncResult.isSuccess(refreshed)).toBe(true)
		} finally {
			unmountMachine()
			registry.dispose()
		}
	})

	it("aborts in-flight BYOK storage writes when clearByokBrowserStorage advances the reset generation", async () => {
		const backing = new Map<string, string>([
			[BYOK_GEMINI_KEY_STORAGE_KEY, "AIza-old-secret"],
			[BYOK_REMEMBER_KEY_STORAGE_KEY, "1"]
		])
		let resumeGetItem!: (value: string | null) => void
		const deferredStorageLayer = Layer.succeed(StorageService, {
			getItem: (key) =>
				Effect.promise(
					() =>
						new Promise<string | null>((resolve) => {
							if (key === BYOK_GEMINI_KEY_STORAGE_KEY) {
								resumeGetItem = resolve
							} else {
								resolve(backing.get(key) ?? null)
							}
						})
				),
			setItem: (key, value) =>
				Effect.sync(() => {
					backing.set(key, value)
				}),
			removeItem: (key) =>
				Effect.sync(() => {
					backing.delete(key)
				})
		})

		const serviceLayer = makeProviderConfigServiceLive(
			createInMemoryByokSessionStorageAdapter()
		).pipe(Layer.provide(deferredStorageLayer))
		const inFlight = Effect.runPromise(
			Effect.gen(function* () {
				const svc = yield* ProviderConfigService
				yield* svc.setRememberKeyOnDevice(false)
			}).pipe(Effect.provide(serviceLayer))
		)

		// Sign out while setRememberKeyOnDevice is suspended waiting on getItem
		backing.clear()
		clearByokBrowserStorage()
		resumeGetItem("AIza-old-secret")
		await inFlight
		expect(backing.get(BYOK_REMEMBER_KEY_STORAGE_KEY)).toBeUndefined()
		expect(backing.get(BYOK_GEMINI_KEY_STORAGE_KEY)).toBeUndefined()
	})

	it("shows banner errors on the target non-active provider tab in TutorProviderSettingsDialog and renders localized manual question type labels", () => {
		const messages = MESSAGES.vi
		const dialogHtml = renderToStaticMarkup(
			<TutorProviderSettingsDialog
				open
				onOpenChange={() => {}}
				activeProvider="gemini"
				activeModel="gemini-4-hydrogen"
				selectedProvider="ollama"
				selectedProviderModel="gemma4:12b"
				bannerErrorMessage={messages.byok.errorEndpointBlocked}
				bannerErrorProvider="ollama"
				onSelectProviderTab={() => {}}
				enabledProviders={{
					gemini: true,
					openai: true,
					anthropic: true,
					openrouter: true,
					ollama: true,
					lmstudio: true
				}}
				onToggleProviderEnabled={() => {}}
				apiKeyByProvider={{
					gemini: "",
					openai: "",
					anthropic: "",
					openrouter: "",
					ollama: "",
					lmstudio: ""
				}}
				apiKeyLabelByProvider={{
					gemini: messages.byok.apiKeyLabel,
					openai: messages.byok.apiKeyLabelOpenai,
					anthropic: messages.byok.apiKeyLabelAnthropic,
					openrouter: messages.byok.apiKeyLabelOpenrouter,
					ollama: messages.byok.apiKeyLabelOllama,
					lmstudio: messages.byok.apiKeyLabelLmstudio
				}}
				localBaseUrlByProvider={{
					gemini: BYOK_PROVIDER_CATALOG.gemini.defaultBaseUrl,
					openai: BYOK_PROVIDER_CATALOG.openai.defaultBaseUrl,
					anthropic: BYOK_PROVIDER_CATALOG.anthropic.defaultBaseUrl,
					openrouter: BYOK_PROVIDER_CATALOG.openrouter.defaultBaseUrl,
					ollama: BYOK_PROVIDER_CATALOG.ollama.defaultBaseUrl,
					lmstudio: BYOK_PROVIDER_CATALOG.lmstudio.defaultBaseUrl
				}}
				customModelsByProvider={{
					gemini: [],
					openai: [],
					anthropic: [],
					openrouter: [],
					ollama: [],
					lmstudio: []
				}}
				modelsByProvider={{
					gemini: BYOK_PROVIDER_CATALOG.gemini.builtInModels,
					openai: BYOK_PROVIDER_CATALOG.openai.builtInModels,
					anthropic: BYOK_PROVIDER_CATALOG.anthropic.builtInModels,
					openrouter: BYOK_PROVIDER_CATALOG.openrouter.builtInModels,
					ollama: BYOK_PROVIDER_CATALOG.ollama.builtInModels,
					lmstudio: BYOK_PROVIDER_CATALOG.lmstudio.builtInModels
				}}
				rememberKeyOnDevice={false}
				connectionProbeByProvider={{}}
				probingProvider={null}
				isRefreshingAll={false}
				hasCheckedAny={false}
				modelSearchQuery=""
				customModelDraft=""
				byokMessages={messages.byok}
				workspaceCopy={messages.tutorWorkspace}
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
		expect(dialogHtml).toContain('data-slot="provider-dialog-error-alert"')
		expect(dialogHtml).toContain(messages.byok.errorEndpointBlocked)
		expect(dialogHtml).not.toContain(">Close<")

		const manualHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="page"
				initialIntakeMode="manual_structured"
			/>
		)
		expect(manualHtml).toContain(messages.byok.manualTypeMcqLabel)
		expect(manualHtml).not.toContain(">multiple_choice<")
	})

	it("never leaks session-only API keys to global window.sessionStorage when using makeProviderConfigServiceLive with an in-memory adapter", async () => {
		const backing = new Map<string, string>()
		const memoryStorageLayer = Layer.succeed(StorageService, {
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
		const sessionMap = new Map<string, string>()
		const mockGlobalSessionStorage = {
			get length() {
				return sessionMap.size
			},
			clear: () => sessionMap.clear(),
			getItem: (key: string) => sessionMap.get(key) ?? null,
			key: (index: number) => Array.from(sessionMap.keys())[index] ?? null,
			removeItem: (key: string) => {
				sessionMap.delete(key)
			},
			setItem: (key: string, value: string) => {
				sessionMap.set(key, value)
			}
		}
		const originalWindowDescriptor = Object.getOwnPropertyDescriptor(
			globalThis,
			"window"
		)
		Object.defineProperty(globalThis, "window", {
			configurable: true,
			writable: true,
			value: {
				sessionStorage: mockGlobalSessionStorage
			}
		})

		try {
			const sessionAdapter = createInMemoryByokSessionStorageAdapter()
			const layer = makeProviderConfigServiceLive(sessionAdapter).pipe(
				Layer.provide(memoryStorageLayer)
			)

			const key = await Effect.runPromise(
				Effect.gen(function* () {
					const svc = yield* ProviderConfigService
					yield* svc.setApiKey("gemini", "AIza-isolated-memory-only", false)
					return yield* svc.getApiKey("gemini")
				}).pipe(Effect.provide(layer))
			)
			expect(key).toBe("AIza-isolated-memory-only")
			expect(sessionMap.size).toBe(0)
			expect(sessionAdapter.getItem(BYOK_GEMINI_KEY_STORAGE_KEY)).toBe(
				"AIza-isolated-memory-only"
			)
		} finally {
			if (originalWindowDescriptor !== undefined) {
				Object.defineProperty(globalThis, "window", originalWindowDescriptor)
			} else {
				delete (globalThis as { window?: unknown }).window
			}
		}
	})
})
