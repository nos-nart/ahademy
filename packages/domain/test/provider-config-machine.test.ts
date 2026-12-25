import { Machine } from "@typeonce/effect-machine"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { Deferred, Effect, Layer } from "effect"
import { AsyncResult, Atom, AtomRegistry } from "effect/reactivity"
import { describe, expect, it } from "vite-plus/test"
import {
	applyProviderConfigWriteOp,
	applyProviderConfigWriteOps,
	BYOK_PROVIDER_CATALOG,
	type ByokProviderKind,
	DEFAULT_PROVIDER_CONFIG_SNAPSHOT,
	decodePersistedTutorThreadStore,
	encodePersistedTutorThreadStore,
	type PersistedTutorThreadStoreState,
	ProviderConfigEvents,
	ProviderConfigMachine,
	ProviderConfigService,
	type ProviderConfigWriteOp
} from "../src/index"

interface MockProviderConfigStoreState {
	apiKeys: Record<ByokProviderKind, string>
	rememberKeyOnDevice: boolean
	customModels: Record<ByokProviderKind, Array<string>>
	baseUrls: Record<ByokProviderKind, string>
	enabledProviders: Record<ByokProviderKind, boolean>
	tutorThreadStore: PersistedTutorThreadStoreState | null
}

interface MockProviderConfigOptions {
	readonly initial?: Partial<{
		readonly apiKeys: Partial<Record<ByokProviderKind, string>>
		readonly rememberKeyOnDevice: boolean
		readonly customModels: Partial<
			Record<ByokProviderKind, ReadonlyArray<string>>
		>
		readonly baseUrls: Partial<Record<ByokProviderKind, string>>
		readonly enabledProviders: Partial<Record<ByokProviderKind, boolean>>
		readonly tutorThreadStore: PersistedTutorThreadStoreState | null
	}>
	readonly onLoadStart?: (loadAttempt: number) => Effect.Effect<void>
	readonly onPersistStart?: (
		op: ProviderConfigWriteOp,
		writeIndex: number
	) => Effect.Effect<void>
}

const createSampleTutorStore = (
	activeQueueItemId: string,
	stickyActiveProvider: ByokProviderKind = "gemini"
): PersistedTutorThreadStoreState => ({
	threads: [],
	activeQueueItemId,
	stickyModelSelectionByProvider: {},
	stickyActiveProvider
})

const createMockProviderConfigHarness = (
	options?: MockProviderConfigOptions
) => {
	const backing: MockProviderConfigStoreState = {
		apiKeys: {
			gemini: options?.initial?.apiKeys?.gemini ?? "",
			openai: options?.initial?.apiKeys?.openai ?? "",
			anthropic: options?.initial?.apiKeys?.anthropic ?? "",
			openrouter: options?.initial?.apiKeys?.openrouter ?? "",
			ollama: options?.initial?.apiKeys?.ollama ?? "",
			lmstudio: options?.initial?.apiKeys?.lmstudio ?? ""
		},
		rememberKeyOnDevice: options?.initial?.rememberKeyOnDevice ?? false,
		customModels: {
			gemini: [...(options?.initial?.customModels?.gemini ?? [])],
			openai: [...(options?.initial?.customModels?.openai ?? [])],
			anthropic: [...(options?.initial?.customModels?.anthropic ?? [])],
			openrouter: [...(options?.initial?.customModels?.openrouter ?? [])],
			ollama: [...(options?.initial?.customModels?.ollama ?? [])],
			lmstudio: [...(options?.initial?.customModels?.lmstudio ?? [])]
		},
		baseUrls: {
			gemini: options?.initial?.baseUrls?.gemini ?? "",
			openai: options?.initial?.baseUrls?.openai ?? "",
			anthropic: options?.initial?.baseUrls?.anthropic ?? "",
			openrouter: options?.initial?.baseUrls?.openrouter ?? "",
			ollama: options?.initial?.baseUrls?.ollama ?? "",
			lmstudio: options?.initial?.baseUrls?.lmstudio ?? ""
		},
		enabledProviders: {
			gemini: options?.initial?.enabledProviders?.gemini ?? true,
			openai: options?.initial?.enabledProviders?.openai ?? true,
			anthropic: options?.initial?.enabledProviders?.anthropic ?? true,
			openrouter: options?.initial?.enabledProviders?.openrouter ?? true,
			ollama: options?.initial?.enabledProviders?.ollama ?? true,
			lmstudio: options?.initial?.enabledProviders?.lmstudio ?? true
		},
		tutorThreadStore: options?.initial?.tutorThreadStore ?? null
	}

	const recordedOps: Array<ProviderConfigWriteOp> = []
	let loadAttempts = 0
	let inFlightWrites = 0
	let maxConcurrentWrites = 0

	const runWrite = (
		op: ProviderConfigWriteOp,
		apply: () => void
	): Effect.Effect<void> =>
		Effect.gen(function*() {
			const writeIndex = recordedOps.length
			inFlightWrites += 1
			if (inFlightWrites > maxConcurrentWrites) {
				maxConcurrentWrites = inFlightWrites
			}
			if (options?.onPersistStart !== undefined) {
				yield* options.onPersistStart(op, writeIndex)
			}
			apply()
			recordedOps.push(op)
		}).pipe(
			Effect.ensuring(
				Effect.sync(() => {
					inFlightWrites -= 1
				})
			)
		)

	const service: ProviderConfigService = {
		getApiKey: (provider) =>
			Effect.gen(function*() {
				if (provider === "gemini") {
					loadAttempts += 1
					if (options?.onLoadStart !== undefined) {
						yield* options.onLoadStart(loadAttempts)
					}
				}
				return backing.apiKeys[provider]
			}),
		setApiKey: (provider, key, remember) =>
			runWrite({ _tag: "SetApiKey", provider, key, remember }, () => {
				backing.apiKeys[provider] = key
				backing.rememberKeyOnDevice = remember
			}),
		clearApiKey: (provider) =>
			runWrite({ _tag: "ClearApiKey", provider }, () => {
				backing.apiKeys[provider] = ""
			}),
		getRememberKeyOnDevice: () => Effect.sync(() => backing.rememberKeyOnDevice),
		setRememberKeyOnDevice: (remember) =>
			runWrite({ _tag: "SetRememberKeyOnDevice", remember }, () => {
				backing.rememberKeyOnDevice = remember
			}),
		getCustomModels: (provider) =>
			Effect.sync(() => [...backing.customModels[provider]]),
		setCustomModels: (provider, models) =>
			runWrite(
				{ _tag: "SetCustomModels", provider, models: [...models] },
				() => {
					backing.customModels[provider] = [...models]
				}
			),
		getBaseUrl: (provider) => Effect.sync(() => backing.baseUrls[provider]),
		setBaseUrl: (provider, url) =>
			runWrite({ _tag: "SetBaseUrl", provider, url }, () => {
				backing.baseUrls[provider] = url
			}),
		getTutorThreadStore: () => Effect.sync(() => backing.tutorThreadStore),
		setTutorThreadStore: (encoded) =>
			runWrite({ _tag: "SetTutorThreadStore", encoded }, () => {
				backing.tutorThreadStore = decodePersistedTutorThreadStore(encoded)
			}),
		getEnabledProviders: () => Effect.sync(() => ({ ...backing.enabledProviders })),
		setEnabledProviders: (enabled) =>
			runWrite({ _tag: "SetEnabledProviders", enabled }, () => {
				backing.enabledProviders = { ...enabled }
			}),
		clearAllSecrets: () =>
			runWrite({ _tag: "ClearAllSecrets" }, () => {
				backing.apiKeys = {
					gemini: "",
					openai: "",
					anthropic: "",
					openrouter: "",
					ollama: "",
					lmstudio: ""
				}
				backing.rememberKeyOnDevice = false
				backing.tutorThreadStore = null
			})
	}

	return {
		backing,
		recordedOps,
		getLoadAttempts: () => loadAttempts,
		getMaxConcurrentWrites: () => maxConcurrentWrites,
		service,
		layer: Layer.succeed(ProviderConfigService, service)
	}
}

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

describe("ProviderConfigMachine", () => {
	it("applies write ops purely with base URL normalization and ordered reduction", () => {
		const encodedStore = encodePersistedTutorThreadStore(
			createSampleTutorStore("q-pure")
		)
		const afterSingle = applyProviderConfigWriteOp(
			DEFAULT_PROVIDER_CONFIG_SNAPSHOT,
			{
				_tag: "SetBaseUrl",
				provider: "ollama",
				url: "   "
			}
		)
		expect(afterSingle.baseUrls.ollama).toBe(
			BYOK_PROVIDER_CATALOG.ollama.defaultBaseUrl
		)

		const withCustomOllama = applyProviderConfigWriteOp(
			DEFAULT_PROVIDER_CONFIG_SNAPSHOT,
			{
				_tag: "SetBaseUrl",
				provider: "ollama",
				url: "http://127.0.0.1:11435/v1"
			}
		)
		expect(withCustomOllama.baseUrls.ollama).toBe("http://127.0.0.1:11435/v1")
		const afterInvalidOllama = applyProviderConfigWriteOp(withCustomOllama, {
			_tag: "SetBaseUrl",
			provider: "ollama",
			url: "http://169.254.169.254/latest"
		})
		expect(afterInvalidOllama.baseUrls.ollama).toBe("http://127.0.0.1:11435/v1")

		const reduced = applyProviderConfigWriteOps(
			DEFAULT_PROVIDER_CONFIG_SNAPSHOT,
			[
				{
					_tag: "SetApiKey",
					provider: "gemini",
					key: "AIza-pure",
					remember: true
				},
				{
					_tag: "SetCustomModels",
					provider: "openai",
					models: ["gpt-5-custom"]
				},
				{
					_tag: "SetBaseUrl",
					provider: "lmstudio",
					url: "  http://127.0.0.1:1234/v1  "
				},
				{
					_tag: "SetTutorThreadStore",
					encoded: encodedStore
				},
				{
					_tag: "ClearApiKey",
					provider: "gemini"
				},
				{
					_tag: "SetRememberKeyOnDevice",
					remember: false
				}
			]
		)

		expect(reduced.apiKeys.gemini).toBe("")
		expect(reduced.rememberKeyOnDevice).toBe(false)
		expect(reduced.customModels.openai).toEqual(["gpt-5-custom"])
		expect(reduced.baseUrls.lmstudio).toBe("http://127.0.0.1:1234/v1")
		expect(reduced.tutorThreadStoreEncoded).toBe(encodedStore)
	})

	it("hydrates snapshot from ProviderConfigService on startup Loading -> Ready and normalizes blank baseUrls", async () => {
		const sampleStore = createSampleTutorStore("q-startup-1", "openai")
		const harness = createMockProviderConfigHarness({
			initial: {
				apiKeys: {
					gemini: "AIza-hydrated",
					openai: "sk-hydrated"
				},
				rememberKeyOnDevice: true,
				customModels: {
					openai: ["gpt-5-custom", "o4-mini-stem"],
					ollama: ["qwen2.5-math:7b"]
				},
				baseUrls: {
					gemini: "",
					openai: "   ",
					ollama: "http://127.0.0.1:11434/v1"
				},
				tutorThreadStore: sampleStore
			}
		})

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(ProviderConfigMachine)
					const ready = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" && snap.state.state.path === "Ready"
					)
					return ready.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(finalState.state.path).toBe("Ready")
		expect(finalState.value.apiKeys).toEqual({
			gemini: "AIza-hydrated",
			openai: "sk-hydrated",
			anthropic: "",
			openrouter: "",
			ollama: "",
			lmstudio: ""
		})
		expect(finalState.value.rememberKeyOnDevice).toBe(true)
		expect(finalState.value.customModels.openai).toEqual([
			"gpt-5-custom",
			"o4-mini-stem"
		])
		expect(finalState.value.customModels.ollama).toEqual(["qwen2.5-math:7b"])
		expect(finalState.value.baseUrls).toEqual({
			gemini: BYOK_PROVIDER_CATALOG.gemini.defaultBaseUrl,
			openai: BYOK_PROVIDER_CATALOG.openai.defaultBaseUrl,
			anthropic: BYOK_PROVIDER_CATALOG.anthropic.defaultBaseUrl,
			openrouter: BYOK_PROVIDER_CATALOG.openrouter.defaultBaseUrl,
			ollama: "http://127.0.0.1:11434/v1",
			lmstudio: BYOK_PROVIDER_CATALOG.lmstudio.defaultBaseUrl
		})
		expect(finalState.value.tutorThreadStoreEncoded).toBe(
			encodePersistedTutorThreadStore(sampleStore)
		)
		expect(finalState.value.pendingOps).toEqual([])
	})

	it("optimistically updates root and persists rapid consecutive writes in exact FIFO order without dropping or interrupting", async () => {
		const firstPersistStarted = Deferred.makeUnsafe<void>()
		const releaseFirstPersist = Deferred.makeUnsafe<void>()
		const encodedStore = encodePersistedTutorThreadStore(
			createSampleTutorStore("q-fifo-1", "gemini")
		)

		const harness = createMockProviderConfigHarness({
			onPersistStart: (_op, writeIndex) =>
				writeIndex === 0
					? Effect.gen(function*() {
							yield* Deferred.succeed(firstPersistStarted, undefined)
							yield* Deferred.await(releaseFirstPersist)
						})
					: Effect.void
		})

		const result = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(ProviderConfigMachine)
					yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" && snap.state.state.path === "Ready"
					)

					yield* ref.send(
						ProviderConfigEvents.SetRememberKeyOnDevice({ remember: true })
					)
					yield* Deferred.await(firstPersistStarted)

					yield* ref.send(
						ProviderConfigEvents.SetApiKey({
							provider: "gemini",
							key: "AIza-rapid-key",
							remember: true
						})
					)
					yield* ref.send(
						ProviderConfigEvents.SetCustomModels({
							provider: "openai",
							models: ["gpt-5-math", "o4-mini-custom"]
						})
					)
					yield* ref.send(
						ProviderConfigEvents.SetBaseUrl({
							provider: "ollama",
							url: "http://127.0.0.1:11434/v1"
						})
					)
					yield* ref.send(
						ProviderConfigEvents.SetTutorThreadStore({
							encoded: encodedStore
						})
					)
					yield* ref.send(
						ProviderConfigEvents.ClearApiKey({ provider: "gemini" })
					)

					const midSnapshot = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.pendingOps.length === 5
					)
					const midState = midSnapshot.state
					const recordedBeforeRelease = [...harness.recordedOps]
					yield* Deferred.succeed(releaseFirstPersist, undefined)

					const ready = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" && snap.state.state.path === "Ready"
					)

					return { midState, recordedBeforeRelease, finalState: ready.state }
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(result.recordedBeforeRelease).toEqual([])
		expect(result.midState.state.path).toBe("Persisting")
		if (result.midState.state.path === "Persisting") {
			expect(result.midState.state.value.currentOp).toEqual({
				_tag: "SetRememberKeyOnDevice",
				remember: true
			})
		}
		expect(result.midState.value.rememberKeyOnDevice).toBe(true)
		expect(result.midState.value.apiKeys.gemini).toBe("")
		expect(result.midState.value.customModels.openai).toEqual([
			"gpt-5-math",
			"o4-mini-custom"
		])
		expect(result.midState.value.baseUrls.ollama).toBe(
			"http://127.0.0.1:11434/v1"
		)
		expect(result.midState.value.tutorThreadStoreEncoded).toBe(encodedStore)
		expect(result.midState.value.pendingOps.map((op) => op._tag)).toEqual([
			"SetApiKey",
			"SetCustomModels",
			"SetBaseUrl",
			"SetTutorThreadStore",
			"ClearApiKey"
		])

		expect(result.finalState.state.path).toBe("Ready")
		expect(result.finalState.value.pendingOps).toEqual([])
		expect(harness.getMaxConcurrentWrites()).toBe(1)
		expect(harness.recordedOps).toEqual([
			{ _tag: "SetRememberKeyOnDevice", remember: true },
			{
				_tag: "SetApiKey",
				provider: "gemini",
				key: "AIza-rapid-key",
				remember: true
			},
			{
				_tag: "SetCustomModels",
				provider: "openai",
				models: ["gpt-5-math", "o4-mini-custom"]
			},
			{
				_tag: "SetBaseUrl",
				provider: "ollama",
				url: "http://127.0.0.1:11434/v1"
			},
			{
				_tag: "SetTutorThreadStore",
				encoded: encodedStore
			},
			{ _tag: "ClearApiKey", provider: "gemini" }
		])
		expect(harness.backing.apiKeys.gemini).toBe("")
		expect(harness.backing.rememberKeyOnDevice).toBe(true)
		expect(harness.backing.customModels.openai).toEqual([
			"gpt-5-math",
			"o4-mini-custom"
		])
		expect(harness.backing.baseUrls.ollama).toBe("http://127.0.0.1:11434/v1")
		expect(harness.backing.tutorThreadStore?.activeQueueItemId).toBe("q-fifo-1")
	})

	it("queues writes received during Loading, replays them on top of loaded state, and persists them immediately", async () => {
		const loadStarted = Deferred.makeUnsafe<void>()
		const releaseLoad = Deferred.makeUnsafe<void>()

		const harness = createMockProviderConfigHarness({
			initial: {
				apiKeys: {
					gemini: "AIza-stale-disk",
					openai: "sk-disk-preserved"
				},
				rememberKeyOnDevice: false
			},
			onLoadStart: () =>
				Effect.gen(function*() {
					yield* Deferred.succeed(loadStarted, undefined)
					yield* Deferred.await(releaseLoad)
				})
		})

		const result = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(ProviderConfigMachine)
					yield* Deferred.await(loadStarted)

					yield* ref.send(
						ProviderConfigEvents.SetApiKey({
							provider: "gemini",
							key: "AIza-written-during-load",
							remember: true
						})
					)
					yield* ref.send(
						ProviderConfigEvents.SetBaseUrl({
							provider: "ollama",
							url: "http://127.0.0.1:22434/v1"
						})
					)

					const duringLoadSnapshot = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.value.pendingOps.length === 2
					)
					const duringLoadState = duringLoadSnapshot.state
					const recordedBeforeRelease = [...harness.recordedOps]

					yield* Deferred.succeed(releaseLoad, undefined)

					const ready = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" && snap.state.state.path === "Ready"
					)

					return {
						duringLoadState,
						recordedBeforeRelease,
						finalState: ready.state
					}
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(result.duringLoadState.state.path).toBe("Loading")
		expect(result.duringLoadState.value.apiKeys.gemini).toBe(
			"AIza-written-during-load"
		)
		expect(result.duringLoadState.value.rememberKeyOnDevice).toBe(true)
		expect(result.duringLoadState.value.baseUrls.ollama).toBe(
			"http://127.0.0.1:22434/v1"
		)
		expect(result.duringLoadState.value.pendingOps).toHaveLength(2)
		expect(result.recordedBeforeRelease).toEqual([])

		expect(result.finalState.state.path).toBe("Ready")
		expect(result.finalState.value.apiKeys.openai).toBe("sk-disk-preserved")
		expect(result.finalState.value.apiKeys.gemini).toBe(
			"AIza-written-during-load"
		)
		expect(result.finalState.value.rememberKeyOnDevice).toBe(true)
		expect(result.finalState.value.baseUrls.ollama).toBe(
			"http://127.0.0.1:22434/v1"
		)
		expect(result.finalState.value.pendingOps).toEqual([])
		expect(harness.recordedOps).toEqual([
			{
				_tag: "SetApiKey",
				provider: "gemini",
				key: "AIza-written-during-load",
				remember: true
			},
			{
				_tag: "SetBaseUrl",
				provider: "ollama",
				url: "http://127.0.0.1:22434/v1"
			}
		])
	})

	it("reloads fresh values from ProviderConfigService on RefreshConfig after external storage wipe", async () => {
		const initialStore = createSampleTutorStore("q-before-signout")
		const harness = createMockProviderConfigHarness({
			initial: {
				apiKeys: {
					gemini: "AIza-before-signout",
					anthropic: "sk-ant-before-signout"
				},
				rememberKeyOnDevice: true,
				customModels: {
					gemini: ["gemini-custom-v1"]
				},
				tutorThreadStore: initialStore
			}
		})

		const result = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(ProviderConfigMachine)
					const beforeRefresh = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" && snap.state.state.path === "Ready"
					)

					harness.backing.apiKeys.gemini = ""
					harness.backing.apiKeys.anthropic = ""
					harness.backing.rememberKeyOnDevice = false
					harness.backing.customModels.gemini = []
					harness.backing.tutorThreadStore = null

					yield* ref.send(ProviderConfigEvents.RefreshConfig())

					const afterRefresh = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" &&
							snap.state.state.path === "Ready" &&
							harness.getLoadAttempts() >= 2
					)

					return {
						before: beforeRefresh.state,
						after: afterRefresh.state
					}
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(result.before.value.apiKeys.gemini).toBe("AIza-before-signout")
		expect(result.before.value.rememberKeyOnDevice).toBe(true)
		expect(result.before.value.tutorThreadStoreEncoded).toBe(
			encodePersistedTutorThreadStore(initialStore)
		)

		expect(harness.getLoadAttempts()).toBe(2)
		expect(result.after.state.path).toBe("Ready")
		expect(result.after.value.apiKeys.gemini).toBe("")
		expect(result.after.value.apiKeys.anthropic).toBe("")
		expect(result.after.value.rememberKeyOnDevice).toBe(false)
		expect(result.after.value.customModels.gemini).toEqual([])
		expect(result.after.value.tutorThreadStoreEncoded).toBeNull()
		expect(result.after.value.pendingOps).toEqual([])
	})

	it("re-enters Loading on RefreshConfig while an earlier load is still in-flight", async () => {
		const firstLoadStarted = Deferred.makeUnsafe<void>()
		const firstLoadBlocked = Deferred.makeUnsafe<void>()

		const harness = createMockProviderConfigHarness({
			initial: {
				apiKeys: {
					gemini: "AIza-first"
				}
			},
			onLoadStart: (attempt) =>
				attempt === 1
					? Effect.gen(function*() {
							yield* Deferred.succeed(firstLoadStarted, undefined)
							yield* Deferred.await(firstLoadBlocked)
						})
					: Effect.void
		})

		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const ref = yield* Machine.start(ProviderConfigMachine)
					yield* Deferred.await(firstLoadStarted)

					harness.backing.apiKeys.gemini = "AIza-reentered"
					yield* ref.send(ProviderConfigEvents.RefreshConfig())

					const ready = yield* Machine.waitFor(
						ref,
						(snap) =>
							snap.status === "active" && snap.state.state.path === "Ready"
					)
					return ready.state
				})
			).pipe(Effect.provide(harness.layer))
		)

		expect(harness.getLoadAttempts()).toBe(2)
		expect(finalState.state.path).toBe("Ready")
		expect(finalState.value.apiKeys.gemini).toBe("AIza-reentered")
		expect(finalState.value.pendingOps).toEqual([])
	})

	it("binds cleanly via AtomMachine.bind(Atom.runtime(layer)).make(ProviderConfigMachine) in AtomRegistry", async () => {
		const harness = createMockProviderConfigHarness({
			initial: {
				apiKeys: {
					gemini: "AIza-atom-initial"
				},
				rememberKeyOnDevice: true,
				baseUrls: {
					lmstudio: "http://127.0.0.1:1234/v1"
				}
			}
		})

		const runtime = Atom.runtime(harness.layer)
		const machineAtom = AtomMachine.bind(runtime).make(ProviderConfigMachine)
		const isReadyAtom = AtomMachine.matches(machineAtom, "Ready")
		const registry = AtomRegistry.make()
		const unmountResult = registry.mount(machineAtom.result)
		const unmountReady = registry.mount(isReadyAtom)

		try {
			const initialReady = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) && res.value.state.path === "Ready"
			)

			expect(AsyncResult.isSuccess(initialReady)).toBe(true)
			if (AsyncResult.isSuccess(initialReady)) {
				expect(initialReady.value.value.apiKeys.gemini).toBe(
					"AIza-atom-initial"
				)
				expect(initialReady.value.value.rememberKeyOnDevice).toBe(true)
				expect(initialReady.value.value.baseUrls.lmstudio).toBe(
					"http://127.0.0.1:1234/v1"
				)
				expect(initialReady.value.value.baseUrls.gemini).toBe(
					BYOK_PROVIDER_CATALOG.gemini.defaultBaseUrl
				)
			}

			const readyFlag = registry.get(isReadyAtom)
			expect(AsyncResult.isSuccess(readyFlag) && readyFlag.value).toBe(true)

			registry.set(
				machineAtom.send,
				ProviderConfigEvents.SetApiKey({
					provider: "anthropic",
					key: "sk-ant-via-atom",
					remember: true
				})
			)

			const updatedReady = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					res.value.state.path === "Ready" &&
					res.value.value.apiKeys.anthropic === "sk-ant-via-atom"
			)

			expect(AsyncResult.isSuccess(updatedReady)).toBe(true)
			if (AsyncResult.isSuccess(updatedReady)) {
				expect(updatedReady.value.value.apiKeys.anthropic).toBe(
					"sk-ant-via-atom"
				)
				expect(updatedReady.value.value.apiKeys.gemini).toBe(
					"AIza-atom-initial"
				)
				expect(updatedReady.value.value.pendingOps).toEqual([])
			}
			expect(harness.recordedOps).toEqual([
				{
					_tag: "SetApiKey",
					provider: "anthropic",
					key: "sk-ant-via-atom",
					remember: true
				}
			])
			expect(harness.backing.apiKeys.anthropic).toBe("sk-ant-via-atom")
		} finally {
			unmountReady()
			unmountResult()
			registry.dispose()
		}
	})

	it("persists SetEnabledProviders through ProviderConfigService and guards against disabling every provider", async () => {
		const harness = createMockProviderConfigHarness({
			initial: {
				enabledProviders: {
					gemini: true,
					openai: true,
					anthropic: false,
					openrouter: true,
					ollama: true,
					lmstudio: true
				}
			}
		})
		const allDisabled = applyProviderConfigWriteOp(
			DEFAULT_PROVIDER_CONFIG_SNAPSHOT,
			{
				_tag: "SetEnabledProviders",
				enabled: {
					gemini: false,
					openai: false,
					anthropic: false,
					openrouter: false,
					ollama: false,
					lmstudio: false
				}
			}
		)
		expect(allDisabled.enabledProviders).toEqual(
			DEFAULT_PROVIDER_CONFIG_SNAPSHOT.enabledProviders
		)

		const runtime = Atom.runtime(harness.layer)
		const machineAtom = AtomMachine.bind(runtime).make(ProviderConfigMachine)
		const registry = AtomRegistry.make()
		const unmount = registry.mount(machineAtom.result)

		try {
			const hydrated = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) && res.value.state.path === "Ready"
			)
			expect(AsyncResult.isSuccess(hydrated)).toBe(true)
			if (AsyncResult.isSuccess(hydrated)) {
				expect(hydrated.value.value.enabledProviders.anthropic).toBe(false)
				expect(hydrated.value.value.enabledProviders.openrouter).toBe(true)
			}

			registry.set(
				machineAtom.send,
				ProviderConfigEvents.SetEnabledProviders({
					enabled: {
						gemini: true,
						openai: false,
						anthropic: false,
						openrouter: true,
						ollama: true,
						lmstudio: false
					}
				})
			)

			const afterUpdate = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					res.value.state.path === "Ready" &&
					res.value.value.enabledProviders.openai === false &&
					res.value.value.enabledProviders.lmstudio === false
			)
			expect(AsyncResult.isSuccess(afterUpdate)).toBe(true)
			expect(harness.backing.enabledProviders.openai).toBe(false)
			expect(harness.backing.enabledProviders.lmstudio).toBe(false)
			expect(harness.backing.enabledProviders.openrouter).toBe(true)
		} finally {
			unmount()
			registry.dispose()
		}
	})

	it("persists ClearAllSecrets through ProviderConfigService and clears in-memory keys and threads", async () => {
		const harness = createMockProviderConfigHarness({
			initial: {
				apiKeys: {
					gemini: "gem-secret",
					openai: "oa-secret"
				},
				rememberKeyOnDevice: true,
				tutorThreadStore: createSampleTutorStore("item-1")
			}
		})
		const registry = AtomRegistry.make()
		const machineAtom = AtomMachine.bind(Atom.runtime(harness.layer)).make(
			ProviderConfigMachine
		)
		const unmount = registry.mount(machineAtom.result)
		try {
			await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) && res.value.state.path === "Ready"
			)

			registry.set(machineAtom.send, ProviderConfigEvents.ClearAllSecrets())

			const afterClear = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					res.value.state.path === "Ready" &&
					res.value.value.apiKeys.gemini === "" &&
					res.value.value.apiKeys.openai === ""
			)
			expect(AsyncResult.isSuccess(afterClear)).toBe(true)
			if (AsyncResult.isSuccess(afterClear)) {
				expect(afterClear.value.value.rememberKeyOnDevice).toBe(false)
				expect(afterClear.value.value.tutorThreadStoreEncoded).toBeNull()
			}
			expect(harness.backing.apiKeys.gemini).toBe("")
			expect(harness.backing.apiKeys.openai).toBe("")
			expect(harness.backing.tutorThreadStore).toBeNull()
		} finally {
			unmount()
			registry.dispose()
		}
	})

	it("persists normalized enabledProviders when all providers are toggled off so storage stays consistent with memory", async () => {
		const harness = createMockProviderConfigHarness({
			initial: {
				enabledProviders: {
					gemini: true,
					openai: false,
					anthropic: false,
					openrouter: false,
					ollama: false,
					lmstudio: false
				}
			}
		})
		const registry = AtomRegistry.make()
		const machineAtom = AtomMachine.bind(Atom.runtime(harness.layer)).make(
			ProviderConfigMachine
		)
		const unmount = registry.mount(machineAtom.result)
		try {
			await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) && res.value.state.path === "Ready"
			)

			registry.set(
				machineAtom.send,
				ProviderConfigEvents.SetEnabledProviders({
					enabled: {
						gemini: false,
						openai: false,
						anthropic: false,
						openrouter: false,
						ollama: false,
						lmstudio: false
					}
				})
			)

			const settled = await waitForAtomValue(
				registry,
				machineAtom.result,
				(res) =>
					AsyncResult.isSuccess(res) &&
					res.value.state.path === "Ready" &&
					harness.recordedOps.some((w) => w._tag === "SetEnabledProviders")
			)
			expect(AsyncResult.isSuccess(settled)).toBe(true)
			expect(harness.backing.enabledProviders.gemini).toBe(true)
			expect(harness.backing.enabledProviders.openai).toBe(false)
		} finally {
			unmount()
			registry.dispose()
		}
	})

	it("does not clobber persisted custom baseUrl when an invalid URL is submitted during Loading", async () => {
		const loadGate = Deferred.makeUnsafe<void>()
		const harness = createMockProviderConfigHarness({
			initial: {
				baseUrls: {
					ollama: "http://127.0.0.1:11435/v1"
				}
			},
			onLoadStart: () => Deferred.await(loadGate)
		})
		const finalState = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function* () {
					const ref = yield* Machine.start(ProviderConfigMachine)
					yield* ref.send(
						ProviderConfigEvents.SetBaseUrl({
							provider: "ollama",
							url: "http://169.254.169.254"
						})
					)
					yield* Deferred.succeed(loadGate, undefined)
					const ready = yield* Machine.waitFor(
						ref,
						(snap) => snap.status === "active" && snap.state.state.path === "Ready"
					)
					return ready.state
				})
			).pipe(Effect.provide(harness.layer))
		)
		expect(finalState.value.baseUrls.ollama).toBe("http://127.0.0.1:11435/v1")
		expect(harness.backing.baseUrls.ollama).toBe("http://127.0.0.1:11435/v1")
	})
})
