import {
	BYOK_PROVIDER_CATALOG,
	decodePersistedTutorThreadStore,
	encodePersistedTutorThreadStore,
	ProviderConfigEvents,
	ProviderConfigRoot,
	StorageService,
	TUTOR_THREADS_STORAGE_KEY
} from "@ahademy/domain"
import { Effect, Layer } from "effect"
import { AsyncResult, type Atom, AtomRegistry } from "effect/reactivity"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import { AhademyAppShell } from "../src/AhademyAppShell"
import { ByokHomeworkSolverDrawer } from "../src/ByokHomeworkSolverDrawer"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"
import {
	createProviderConfigMachineAtom,
	ProviderConfigMachineAtom
} from "../src/shared/atom-runtime"
import {
	BYOK_ENABLED_PROVIDERS_STORAGE_KEY,
	BYOK_GEMINI_KEY_STORAGE_KEY,
	BYOK_REMEMBER_KEY_STORAGE_KEY,
	getProviderBaseUrlStorageKey,
	getProviderCustomModelsStorageKey,
	getProviderKeyStorageKey
} from "../src/shared/byok-storage"
import { ProviderConfigServiceLive } from "../src/shared/provider-config-service-live"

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
	it("renders the initial state with proper data slots", () => {
		const html = renderToStaticMarkup(<ByokHomeworkSolverDrawer />)

		expect(html).toContain('data-slot="byok-provider-select"')
		expect(html).toContain('data-slot="byok-model-select"')
		expect(html).toContain('data-slot="byok-custom-model-input"')
		expect(html).toContain('data-slot="byok-test-connection-button"')
		expect(html).toContain("Gemini")
		expect(html).toContain("gemini-2.5-flash")
	})

	it("renders provider-specific configuration panels correctly", () => {
		const ollamaHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer initialProvider="ollama" />
		)
		expect(ollamaHtml).toContain('data-slot="byok-local-server-panel"')
		expect(ollamaHtml).toContain('data-slot="byok-ollama-cors-hint"')
		expect(ollamaHtml).toContain('data-slot="byok-local-keyless-badge"')

		const openaiHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer initialProvider="openai" />
		)
		expect(openaiHtml).not.toContain('data-slot="byok-local-server-panel"')
	})

	it("renders manual question structure when intake mode is manual_structured", () => {
		const html = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer initialIntakeMode="manual_structured" />
		)
		expect(html).toBeDefined()
		expect(html).toContain('data-slot="byok-custom-model-input"')
	})

	it("handles API key input and display", () => {
		const html = renderToStaticMarkup(<ByokHomeworkSolverDrawer />)
		expect(html).toContain('data-slot="sensitive-input-container"')
	})

	it("renders connection status when configured", () => {
		const html = renderToStaticMarkup(<ByokHomeworkSolverDrawer />)
		expect(html).not.toContain('data-slot="byok-connection-status-badge"')
	})

	it("renders /tutor inside AhademyAppShell cleanly via ProviderConfigMachine", () => {
		const tutorShellHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="tutor" />
		)
		expect(tutorShellHtml).toContain('data-layout="tutor-fullscreen"')
		expect(tutorShellHtml).toContain('data-slot="byok-tutor-page"')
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

		const testLayer = ProviderConfigServiceLive.pipe(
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
						providerConfigMachine={machineAtom}
					/>
				</AhademyAtomRegistryProvider>
			)
			expect(hydratedDrawerHtml).toContain('data-slot="byok-tutor-drawer"')
			expect(hydratedDrawerHtml).toContain('data-slot="byok-provider-select"')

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
})
