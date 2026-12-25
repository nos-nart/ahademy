// @vitest-environment jsdom
import {
	BYOK_PROVIDER_CATALOG,
	ByokProviderService,
	type DesktopBridge,
	type DesktopUpdateStatus,
	ProviderConfigService,
	ProviderRuntimeService,
	StorageService
} from "@ahademy/domain"
import { chat, EventType } from "@tanstack/ai"
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import { Effect, Layer } from "effect"
import { HttpClient, HttpClientResponse } from "effect/http"
import { AtomRegistry } from "effect/reactivity"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { TutorProviderSettingsDialog } from "../src/domains/curriculum/TutorProviderSettingsDialog"
import { AhademyI18nProvider, MESSAGES } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"
import {
	desktopUpdateStatusAtom,
	desktopUpdateSyncAtom
} from "../src/shared/desktop-atoms"
import {
	makeDesktopByokProviderServiceLive,
	makeDesktopProviderRuntimeLive
} from "../src/shared/desktop-provider-runtime-live"
import { DesktopUpdateBanner } from "../src/shared/DesktopUpdateBanner"
import {
	makeDesktopPersistedSecretStore,
	makeProviderConfigServiceLive
} from "../src/shared/provider-config-service-live"
import { getDefaultRpcServerBaseUrl } from "../src/shared/rpc-client"

afterEach(() => {
	cleanup()
	Reflect.deleteProperty(window, "ahademyDesktop")
})

function makeMockStorageLayer() {
	const store = new Map<string, string>()
	return {
		store,
		layer: Layer.sync(StorageService, () =>
			StorageService.of({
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
		)
	}
}

function makeMockDesktopBridge(): {
	readonly bridge: DesktopBridge
	readonly secrets: Map<string, string>
	readonly emitUpdateStatus: (status: DesktopUpdateStatus) => void
	readonly downloadAndInstallSpy: ReturnType<typeof vi.fn>
} {
	const secrets = new Map<string, string>()
	const updateListeners = new Set<(status: DesktopUpdateStatus) => void>()
	const downloadAndInstallSpy = vi.fn(() => Promise.resolve())
	let currentUpdateStatus: DesktopUpdateStatus = { _tag: "Idle" }

	const bridge: DesktopBridge = {
		appVersion: "0.1.0",
		platform: "darwin",
		getDaemonBootstrap: async () => ({
			httpBaseUrl: "http://127.0.0.1:17410",
			token: "v1.100.abcdef",
			daemonVersion: "0.1.0",
			platform: "darwin"
		}),
		getDaemonAuthToken: async () => "v1.100.abcdef",
		secrets: {
			get: async (key) => secrets.get(key) ?? null,
			set: async (key, value) => {
				secrets.set(key, value)
			},
			delete: async (key) => {
				secrets.delete(key)
			},
			clearAll: async () => {
				secrets.clear()
			}
		},
		shell: {
			openExternal: async () => undefined
		},
		updates: {
			getStatus: async () => currentUpdateStatus,
			checkForUpdates: async () => currentUpdateStatus,
			downloadAndInstall: downloadAndInstallSpy,
			onStatusChange: (handler) => {
				updateListeners.add(handler)
				return () => {
					updateListeners.delete(handler)
				}
			}
		},
		onDeepLink: () => () => undefined
	}

	return {
		bridge,
		secrets,
		downloadAndInstallSpy,
		emitUpdateStatus: (status) => {
			currentUpdateStatus = status
			for (const listener of updateListeners) {
				listener(status)
			}
		}
	}
}

describe("desktop runtime web integration", () => {
	it("routes secrets through bridge.secrets only when remember=true and wipes all keys on clearAllSecrets", async () => {
		const { bridge, secrets } = makeMockDesktopBridge()
		const { layer: storageLayer } = makeMockStorageLayer()
		const sessionMap = new Map<string, string>()
		const sessionStore = {
			getItem: (key: string) => sessionMap.get(key) ?? "",
			setItem: (key: string, value: string) => {
				sessionMap.set(key, value)
				return true
			},
			removeItem: (key: string) => {
				sessionMap.delete(key)
			}
		}
		const configLayer = makeProviderConfigServiceLive(
			sessionStore,
			makeDesktopPersistedSecretStore(bridge)
		).pipe(Layer.provide(storageLayer))

		await Effect.runPromise(
			Effect.gen(function* () {
				const config = yield* ProviderConfigService
				yield* config.setApiKey("openai", "sk-session-only", false)
				expect(yield* config.getApiKey("openai")).toBe("sk-session-only")
				expect(secrets.size).toBe(0)

				yield* config.setApiKey("gemini", "sk-desktop-gem", true)
				expect(yield* config.getApiKey("gemini")).toBe("sk-desktop-gem")
				expect(yield* config.getRememberKeyOnDevice("gemini")).toBe(true)
				expect(secrets.size).toBe(1)

				yield* config.clearAllSecrets()
				expect(yield* config.getApiKey("gemini")).toBe("")
				expect(secrets.size).toBe(0)
			}).pipe(Effect.provide(configLayer))
		)
	})

	it("streams opencode chat chunks over HttpClient without raw fetch", async () => {
		const { bridge } = makeMockDesktopBridge()
		const mockHttpLayer = Layer.succeed(
			HttpClient.HttpClient,
			HttpClient.make((request) => {
				if (request.url.endsWith("/v1/providers")) {
					return Effect.succeed(
						HttpClientResponse.fromWeb(
							request,
							new Response(
								JSON.stringify({
									providers: [
										{
											id: "opencode",
											label: "OpenCode CLI",
											transport: "local_cli",
											status: "ready",
											version: "2.0.0",
											requiresApiKey: false,
											models: [
												{
													slug: "opencode/zen-free",
													label: "Zen Free",
													supportsVision: false,
													isFree: true
												}
											]
										}
									]
								}),
								{
									status: 200,
									headers: { "content-type": "application/json" }
								}
							)
						)
					)
				}
				return Effect.succeed(
					HttpClientResponse.fromWeb(
						request,
						new Response(
							new ReadableStream<Uint8Array>({
								start(controller) {
									const encoder = new TextEncoder()
									controller.enqueue(
										encoder.encode(
											'data: {"_tag":"TextDelta","delta":"Hello "}\n\n'
										)
									)
									controller.enqueue(
										encoder.encode(
											'data: {"_tag":"TextDelta","delta":"student"}\n\n'
										)
									)
									controller.enqueue(
										encoder.encode(
											'data: {"_tag":"Done","finishReason":"stop"}\n\n'
										)
									)
									controller.close()
								}
							}),
							{
								status: 200,
								headers: { "content-type": "text/event-stream" }
							}
						)
					)
				)
			})
		)

		const desktopByokLayer = makeDesktopByokProviderServiceLive(bridge).pipe(
			Layer.provide(mockHttpLayer)
		)
		const runtimeLayer = makeDesktopProviderRuntimeLive(bridge).pipe(
			Layer.provide(Layer.mergeAll(mockHttpLayer, desktopByokLayer))
		)

		const { snapshots, adapter } = await Effect.runPromise(
			Effect.gen(function* () {
				const runtime = yield* ProviderRuntimeService
				const snapshots = yield* runtime.listSnapshots()
				const adapter = yield* runtime.createTextAdapter({
					provider: "opencode",
					model: "opencode/zen-free"
				})
				return { snapshots, adapter }
			}).pipe(Effect.provide(runtimeLayer))
		)

		const deliveredDeltas: Array<string> = []
		for await (const chunk of chat({
			adapter,
			messages: [{ role: "user", content: "hi" }],
			threadId: "test-thread"
		})) {
			if (chunk.type === EventType.TEXT_MESSAGE_CONTENT) {
				deliveredDeltas.push(chunk.delta)
			}
		}

		expect(snapshots).toHaveLength(1)
		expect(snapshots[0]?.id).toBe("opencode")
		expect(deliveredDeltas).toEqual(["Hello ", "student"])
	})

	it("preserves loopback VITE_SERVER_URL under ahademy-dev:// and ahademy:// protocols", () => {
		expect(
			getDefaultRpcServerBaseUrl("http://127.0.0.1:3000", "app", "ahademy-dev:")
		).toBe("http://127.0.0.1:3000")
		expect(
			getDefaultRpcServerBaseUrl(
				"https://api.ahademy.edu.vn",
				"app",
				"ahademy:"
			)
		).toBe("https://api.ahademy.edu.vn")
		expect(
			getDefaultRpcServerBaseUrl(
				"http://127.0.0.1:3000",
				"ahademy.edu.vn",
				"https:"
			)
		).toBe("")
	})

	it("hides Ollama CORS command hint and renders CLI snapshot row on desktop", () => {
		const { container } = render(
			<AhademyI18nProvider initialLocale="en">
				<TutorProviderSettingsDialog
					open={true}
					onOpenChange={() => undefined}
					activeProvider="ollama"
					activeModel={BYOK_PROVIDER_CATALOG.ollama.defaultModel}
					selectedProvider="ollama"
					onSelectProviderTab={() => undefined}
					isDesktopRuntime={true}
					desktopSnapshots={[
						{
							id: "opencode",
							label: "OpenCode CLI",
							transport: "local_cli",
							status: "ready",
							version: "2.1.0",
							requiresApiKey: false,
							models: [
								{
									slug: "opencode/zen-free",
									label: "Zen Free",
									supportsVision: false,
									isFree: true
								}
							]
						}
					]}
					enabledProviders={{
						gemini: true,
						openai: true,
						anthropic: true,
						openrouter: true,
						ollama: true,
						lmstudio: true
					}}
					onToggleProviderEnabled={() => undefined}
					apiKeyByProvider={{
						gemini: "",
						openai: "",
						anthropic: "",
						openrouter: "",
						ollama: "",
						lmstudio: ""
					}}
					apiKeyLabelByProvider={{
						gemini: "Key",
						openai: "Key",
						anthropic: "Key",
						openrouter: "Key",
						ollama: "Key",
						lmstudio: "Key"
					}}
					localBaseUrlByProvider={{
						gemini: "",
						openai: "",
						anthropic: "",
						openrouter: "",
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
						gemini: [],
						openai: [],
						anthropic: [],
						openrouter: [],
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
					byokMessages={MESSAGES.en.byok}
					workspaceCopy={MESSAGES.en.tutorWorkspace}
					onModelSearchChange={() => undefined}
					onCustomModelDraftChange={() => undefined}
					onAddCustomModel={() => undefined}
					onRemoveCustomModel={() => undefined}
					onApiKeyChange={() => undefined}
					onClearApiKey={() => undefined}
					onLocalBaseUrlChange={() => undefined}
					onToggleRememberKeyOnDevice={() => undefined}
					onSelectActiveModel={() => undefined}
					onTestConnection={() => undefined}
					onRefreshAll={() => undefined}
				/>
			</AhademyI18nProvider>
		)

		expect(
			document.querySelector('[data-slot="byok-ollama-cors-hint"]')
		).toBeNull()
		expect(
			document.querySelector('[data-slot="byok-desktop-local-no-cors-note"]')
		).not.toBeNull()
		const cliRow = document.querySelector('[data-slot="provider-dialog-cli-row"]')
		expect(cliRow).not.toBeNull()
		expect(cliRow?.textContent).toContain("OpenCode CLI")
		expect(cliRow?.textContent).toContain("Ready · v2.1.0")
		const cliButton = cliRow?.querySelector("button")
		expect(cliButton).not.toBeNull()
		if (cliButton) {
			fireEvent.click(cliButton)
		}
		const cliDetail = document.querySelector(
			'[data-slot="provider-dialog-cli-detail"]'
		)
		expect(cliDetail?.textContent).toContain("Zen Free")
		expect(container).toBeTruthy()
		cleanup()

		render(
			<AhademyI18nProvider initialLocale="en">
				<TutorProviderSettingsDialog
					open={true}
					onOpenChange={() => undefined}
					activeProvider="ollama"
					activeModel={BYOK_PROVIDER_CATALOG.ollama.defaultModel}
					selectedProvider="ollama"
					onSelectProviderTab={() => undefined}
					isDesktopRuntime={true}
					desktopSnapshots={[
						{
							id: "opencode",
							label: "OpenCode CLI",
							transport: "local_cli",
							status: "not_installed",
							requiresApiKey: false,
							models: []
						}
					]}
					enabledProviders={{
						gemini: true,
						openai: true,
						anthropic: true,
						openrouter: true,
						ollama: true,
						lmstudio: true
					}}
					onToggleProviderEnabled={() => undefined}
					apiKeyByProvider={{
						gemini: "",
						openai: "",
						anthropic: "",
						openrouter: "",
						ollama: "",
						lmstudio: ""
					}}
					apiKeyLabelByProvider={{
						gemini: "Key",
						openai: "Key",
						anthropic: "Key",
						openrouter: "Key",
						ollama: "Key",
						lmstudio: "Key"
					}}
					localBaseUrlByProvider={{
						gemini: "",
						openai: "",
						anthropic: "",
						openrouter: "",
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
						gemini: [],
						openai: [],
						anthropic: [],
						openrouter: [],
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
					byokMessages={MESSAGES.en.byok}
					workspaceCopy={MESSAGES.en.tutorWorkspace}
					onModelSearchChange={() => undefined}
					onCustomModelDraftChange={() => undefined}
					onAddCustomModel={() => undefined}
					onRemoveCustomModel={() => undefined}
					onApiKeyChange={() => undefined}
					onClearApiKey={() => undefined}
					onLocalBaseUrlChange={() => undefined}
					onToggleRememberKeyOnDevice={() => undefined}
					onSelectActiveModel={() => undefined}
					onTestConnection={() => undefined}
					onRefreshAll={() => undefined}
				/>
			</AhademyI18nProvider>
		)
		const unreadyCliRow = document.querySelector(
			'[data-slot="provider-dialog-cli-row"]'
		)
		expect(unreadyCliRow?.textContent).toContain("Not installed")
		const unreadyButton = unreadyCliRow?.querySelector("button")
		if (unreadyButton) {
			fireEvent.click(unreadyButton)
		}
		expect(
			document.querySelector('[data-slot="provider-dialog-cli-detail"]')?.textContent
		).toContain("Install OpenCode CLI")
	})

	it("renders DesktopUpdateBanner for available, downloading, and error updates", () => {
		const { bridge, downloadAndInstallSpy } = makeMockDesktopBridge()
		const checkForUpdatesSpy = vi.spyOn(bridge.updates, "checkForUpdates")
		Object.defineProperty(window, "ahademyDesktop", {
			value: bridge,
			configurable: true
		})
		const registry = AtomRegistry.make()
		registry.set(desktopUpdateStatusAtom, {
			_tag: "Available",
			version: "0.2.0"
		})

		const { getByRole } = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="en">
					<DesktopUpdateBanner />
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		const banner = document.querySelector('[data-slot="desktop-update-banner"]')
		expect(banner?.getAttribute("role")).toBe("status")
		expect(banner?.textContent).toContain("0.2.0")
		fireEvent.click(getByRole("button", { name: "Download update" }))
		expect(downloadAndInstallSpy).toHaveBeenCalledTimes(1)

		act(() => {
			registry.set(desktopUpdateStatusAtom, {
				_tag: "Downloading",
				version: "0.2.0",
				percent: 42
			})
		})
		expect(getByRole("progressbar").getAttribute("aria-valuenow")).toBe("42")

		act(() => {
			registry.set(desktopUpdateStatusAtom, {
				_tag: "Error",
				message: "Network timeout"
			})
		})
		expect(
			document.querySelector('[data-slot="desktop-update-banner"]')?.textContent
		).toContain("Network timeout")
		fireEvent.click(getByRole("button", { name: "Retry" }))
		expect(checkForUpdatesSpy).toHaveBeenCalledTimes(1)
		fireEvent.click(getByRole("button", { name: "Dismiss" }))
		expect(
			document.querySelector('[data-slot="desktop-update-banner"]')
		).toBeNull()
	})

	it("returns model_missing when local daemon has empty/missing model, validates custom baseUrl, ignores stale getStatus after live update, and stops emitting after Done or abort", async () => {
		// 1. Stale getStatus() must NOT overwrite a live onStatusChange event
		let resolveInitialStatus: ((s: DesktopUpdateStatus) => void) | undefined
		const { bridge, emitUpdateStatus } = makeMockDesktopBridge()
		const bridgeWithSlowStatus: DesktopBridge = {
			...bridge,
			updates: {
				...bridge.updates,
				getStatus: () =>
					new Promise<DesktopUpdateStatus>((resolve) => {
						resolveInitialStatus = resolve
					})
			}
		}
		Object.defineProperty(window, "ahademyDesktop", {
			value: bridgeWithSlowStatus,
			configurable: true
		})
		const syncRegistry = AtomRegistry.make()
		const unmountSync = syncRegistry.mount(desktopUpdateSyncAtom)
		emitUpdateStatus({ _tag: "Downloading", version: "0.3.0", percent: 75 })
		resolveInitialStatus?.({ _tag: "Available", version: "0.2.0" })
		await Promise.resolve()
		await Promise.resolve()
		expect(syncRegistry.get(desktopUpdateStatusAtom)).toEqual({
			_tag: "Downloading",
			version: "0.3.0",
			percent: 75
		})
		unmountSync()
		syncRegistry.dispose()

		// 2. Local daemon ready with empty models -> model_missing; invalid custom baseUrl -> invalid_endpoint
		const emptyModelsHttp = Layer.succeed(
			HttpClient.HttpClient,
			HttpClient.make((request) =>
				Effect.succeed(
					HttpClientResponse.fromWeb(
						request,
						new Response(
							JSON.stringify({
								providers: [
									{
										id: "ollama",
										label: "Ollama",
										transport: "local_http",
										status: "ready",
										requiresApiKey: false,
										models: []
									}
								]
							}),
							{ status: 200, headers: { "content-type": "application/json" } }
						)
					)
				)
			)
		)
		const byokLayer = makeDesktopByokProviderServiceLive(bridge).pipe(
			Layer.provide(emptyModelsHttp)
		)
		const [missingModelProbe, invalidEndpointProbe] = await Effect.runPromise(
			Effect.gen(function* () {
				const svc = yield* ByokProviderService
				const p1 = yield* svc.probeProvider({
					provider: "ollama",
					model: "qwen2.5:7b"
				})
				const p2 = yield* svc.probeProvider({
					provider: "ollama",
					model: "qwen2.5:7b",
					baseUrl: "http://169.254.169.254/latest/meta-data"
				})
				return [p1, p2] as const
			}).pipe(Effect.provide(byokLayer))
		)
		expect(missingModelProbe.status).toBe("model_missing")
		expect(missingModelProbe.selectedModelAvailable).toBe(false)
		expect(invalidEndpointProbe.status).toBe("invalid_endpoint")

		// 3. DesktopLocalTextAdapter stops cleanly at Done (no trailing TextDelta/Error) and aborts without RUN_FINISHED(stop)
		const postDoneHttp = Layer.succeed(
			HttpClient.HttpClient,
			HttpClient.make((request) =>
				Effect.succeed(
					HttpClientResponse.fromWeb(
						request,
						new Response(
							new ReadableStream<Uint8Array>({
								start(controller) {
									const enc = new TextEncoder()
									controller.enqueue(
										enc.encode('data: {"_tag":"TextDelta","delta":"ok"}\n\n')
									)
									controller.enqueue(
										enc.encode('data: {"_tag":"Done","finishReason":"stop"}\n\n')
									)
									controller.enqueue(
										enc.encode('data: {"_tag":"TextDelta","delta":"AFTER_DONE"}\n\n')
									)
									controller.enqueue(
										enc.encode('data: {"_tag":"Error","message":"LATE_ERR"}\n\n')
									)
									controller.close()
								}
							}),
							{ status: 200, headers: { "content-type": "text/event-stream" } }
						)
					)
				)
			)
		)
		const runtimeLayer = makeDesktopProviderRuntimeLive(bridge).pipe(
			Layer.provide(
				Layer.mergeAll(
					postDoneHttp,
					makeDesktopByokProviderServiceLive(bridge).pipe(
						Layer.provide(postDoneHttp)
					)
				)
			)
		)
		const adapter = await Effect.runPromise(
			Effect.gen(function* () {
				const runtime = yield* ProviderRuntimeService
				return yield* runtime.createTextAdapter({
					provider: "opencode",
					model: "opencode/zen-free"
				})
			}).pipe(Effect.provide(runtimeLayer))
		)
		const eventTypes: Array<string> = []
		const deltas: Array<string> = []
		for await (const chunk of chat({
			adapter,
			messages: [{ role: "user", content: "hi" }],
			threadId: "test-post-done"
		})) {
			eventTypes.push(chunk.type)
			if (chunk.type === EventType.TEXT_MESSAGE_CONTENT) {
				deltas.push(chunk.delta)
			}
		}
		expect(deltas).toEqual(["ok"])
		expect(eventTypes[eventTypes.length - 1]).toBe(EventType.RUN_FINISHED)
		expect(eventTypes).not.toContain(EventType.RUN_ERROR)

		// Mid-stream abort must terminate without emitting RUN_FINISHED(stop)
		let streamController: ReadableStreamDefaultController<Uint8Array> | undefined
		const stalledHttp = Layer.succeed(
			HttpClient.HttpClient,
			HttpClient.make((request) =>
				Effect.succeed(
					HttpClientResponse.fromWeb(
						request,
						new Response(
							new ReadableStream<Uint8Array>({
								start(controller) {
									streamController = controller
									const enc = new TextEncoder()
									controller.enqueue(
										enc.encode('data: {"_tag":"TextDelta","delta":"partial"}\n\n')
									)
								}
							}),
							{ status: 200, headers: { "content-type": "text/event-stream" } }
						)
					)
				)
			)
		)
		const stalledRuntimeLayer = makeDesktopProviderRuntimeLive(bridge).pipe(
			Layer.provide(
				Layer.mergeAll(
					stalledHttp,
					makeDesktopByokProviderServiceLive(bridge).pipe(
						Layer.provide(stalledHttp)
					)
				)
			)
		)
		const stalledAdapter = await Effect.runPromise(
			Effect.gen(function* () {
				const runtime = yield* ProviderRuntimeService
				return yield* runtime.createTextAdapter({
					provider: "opencode",
					model: "opencode/zen-free"
				})
			}).pipe(Effect.provide(stalledRuntimeLayer))
		)
		const abortController = new AbortController()
		const abortedTypes: Array<string> = []
		for await (const chunk of chat({
			adapter: stalledAdapter,
			messages: [{ role: "user", content: "hi" }],
			threadId: "test-abort",
			abortController
		})) {
			abortedTypes.push(chunk.type)
			if (chunk.type === EventType.TEXT_MESSAGE_CONTENT) {
				abortController.abort()
			}
		}
		void streamController
		expect(abortedTypes).not.toContain(EventType.RUN_FINISHED)
	})
})
