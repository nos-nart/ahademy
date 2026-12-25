import {
	BYOK_PROVIDER_CATALOG,
	type ByokProviderKind,
	type ByokProviderProbeResult,
	ByokProviderService,
	type DesktopBridge,
	isByokLocalProvider,
	isByokRuntimeProvider,
	makeByokProviderServiceLive,
	matchesDiscoveredModel,
	ProviderRuntimeError,
	ProviderRuntimeService,
	type RuntimeProviderId,
	type RuntimeProviderSnapshot,
	RuntimeProvidersResponseSchema,
	validateByokProviderBaseUrl
} from "@ahademy/domain"
import { Effect, Layer, Schema } from "effect"
import { HttpClient, HttpClientRequest } from "effect/http"
import { DesktopLocalTextAdapter } from "./desktop-local-adapter"

const ProvidersResponseJsonSchema = Schema.fromJsonString(
	RuntimeProvidersResponseSchema
)

const fetchDaemonSnapshots = (
	bridge: DesktopBridge,
	httpClient: HttpClient.HttpClient,
	method: "GET" | "POST",
	providerFilter?: RuntimeProviderId
): Effect.Effect<ReadonlyArray<RuntimeProviderSnapshot>> =>
	Effect.gen(function* () {
		const bootstrap = yield* Effect.tryPromise(() =>
			bridge.getDaemonBootstrap()
		)
		const basePath =
			method === "POST" ? "/v1/providers/refresh" : "/v1/providers"
		const query =
			providerFilter !== undefined
				? `?provider=${encodeURIComponent(providerFilter)}`
				: ""
		const baseReq =
			method === "POST"
				? HttpClientRequest.post(`${bootstrap.httpBaseUrl}${basePath}${query}`)
				: HttpClientRequest.get(`${bootstrap.httpBaseUrl}${basePath}${query}`)
		const req = HttpClientRequest.setHeader(
			baseReq,
			"authorization",
			`Bearer ${bootstrap.token}`
		)
		const res = yield* httpClient.execute(req)
		if (res.status < 200 || res.status >= 300) {
			return []
		}
		const text = yield* res.text
		const decoded = yield* Schema.decodeUnknownEffect(
			ProvidersResponseJsonSchema
		)(text)
		return decoded.providers
	}).pipe(
		Effect.match({
			onFailure: () => [],
			onSuccess: (snapshots) => snapshots
		})
	)

const snapshotToProbeResult = (
	provider: ByokProviderKind,
	snapshot: RuntimeProviderSnapshot | undefined,
	selectedModel: string,
	customEndpoint?: string | undefined
): ByokProviderProbeResult => {
	const endpoint =
		customEndpoint ??
		snapshot?.detail ??
		BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl
	if (snapshot === undefined) {
		return {
			provider,
			status: "unreachable",
			authStatus: "unknown",
			endpoint,
			discoveredModels: [],
			selectedModelAvailable: null,
			latencyMs: 0,
			failure: {
				class: "local_unreachable_or_cors",
				statusCode: null,
				retryable: true,
				message: "The desktop app could not reach this AI provider."
			}
		}
	}
	const discoveredModels = snapshot.models.map((m) => m.slug)
	if (snapshot.status !== "ready") {
		return {
			provider,
			status: "unreachable",
			authStatus: "unknown",
			endpoint,
			discoveredModels,
			selectedModelAvailable:
				discoveredModels.length > 0
					? matchesDiscoveredModel(provider, selectedModel, discoveredModels)
					: null,
			latencyMs: 0,
			failure: {
				class: "local_unreachable_or_cors",
				statusCode: null,
				retryable: true,
				message:
					snapshot.detail ??
					"This local AI provider is not responding. Make sure it is running and try again."
			}
		}
	}
	const selectedModelAvailable =
		discoveredModels.length > 0 &&
		matchesDiscoveredModel(provider, selectedModel, discoveredModels)
	if (!selectedModelAvailable) {
		return {
			provider,
			status: "model_missing",
			authStatus: "authenticated",
			endpoint,
			discoveredModels,
			selectedModelAvailable: false,
			latencyMs: 0,
			failure: {
				class: "model_not_found",
				statusCode: null,
				retryable: false,
				message:
					discoveredModels.length === 0
						? `No models are loaded in ${BYOK_PROVIDER_CATALOG[provider].label}. Load "${selectedModel}" first.`
						: `Model "${selectedModel}" was not found in ${BYOK_PROVIDER_CATALOG[provider].label}.`
			}
		}
	}
	return {
		provider,
		status: "ready",
		authStatus: "authenticated",
		endpoint,
		discoveredModels,
		selectedModelAvailable: true,
		latencyMs: 0,
		failure: null
	}
}

export const makeDesktopByokProviderServiceLive = (
	bridge: DesktopBridge
): Layer.Layer<ByokProviderService, never, HttpClient.HttpClient> =>
	Layer.unwrap(
		Effect.gen(function* () {
			const httpClient = yield* HttpClient.HttpClient
			return makeByokProviderServiceLive({
				probeProvider: (input, fallback) =>
					Effect.gen(function* () {
						if (isByokLocalProvider(input.provider)) {
							const trimmedBaseUrl = input.baseUrl?.trim()
							if (trimmedBaseUrl !== undefined && trimmedBaseUrl.length > 0) {
								const validated = validateByokProviderBaseUrl(
									input.provider,
									trimmedBaseUrl
								)
								if (!validated.ok) {
									return {
										provider: input.provider,
										status: "invalid_endpoint",
										authStatus: "unknown",
										endpoint: trimmedBaseUrl,
										discoveredModels: [],
										selectedModelAvailable: null,
										latencyMs: 0,
										failure: {
											class: "endpoint_blocked",
											statusCode: null,
											retryable: false,
											message: validated.reason
										}
									} satisfies ByokProviderProbeResult
								}
								const defaultUrl =
									BYOK_PROVIDER_CATALOG[input.provider].defaultBaseUrl.replace(
										/\/+$/,
										""
									)
								if (validated.baseUrl.replace(/\/+$/, "") !== defaultUrl) {
									return yield* fallback(input)
								}
							}
							const snapshots = yield* fetchDaemonSnapshots(
								bridge,
								httpClient,
								"POST",
								input.provider
							)
							const matched = snapshots.find((s) => s.id === input.provider)
							if (matched !== undefined) {
								return snapshotToProbeResult(
									input.provider,
									matched,
									input.model ??
										BYOK_PROVIDER_CATALOG[input.provider].defaultModel,
									input.baseUrl
								)
							}
						}
						return yield* fallback(input)
					}),
				createAdapter: (options, fallback) => {
					if (isByokLocalProvider(options.provider)) {
						return new DesktopLocalTextAdapter({
							provider: options.provider,
							model:
								options.model ??
								BYOK_PROVIDER_CATALOG[options.provider].defaultModel,
							bridge,
							httpClient,
							baseUrl: options.baseUrl
						})
					}
					return fallback(options)
				}
			})
		})
	)

export const makeDesktopProviderRuntimeLive = (
	bridge: DesktopBridge
): Layer.Layer<
	ProviderRuntimeService,
	never,
	HttpClient.HttpClient | ByokProviderService
> =>
	Layer.effect(
		ProviderRuntimeService,
		Effect.gen(function* () {
			const httpClient = yield* HttpClient.HttpClient
			const byokService = yield* ByokProviderService

			return ProviderRuntimeService.of({
				isDesktopRuntime: true,
				listSnapshots: () =>
					fetchDaemonSnapshots(bridge, httpClient, "GET"),
				refreshAllSnapshots: () =>
					fetchDaemonSnapshots(bridge, httpClient, "POST"),
				probeProvider: (input) => byokService.probeProvider(input),
				createTextAdapter: (input) => {
					if (
						input.provider === "opencode" ||
						(isByokRuntimeProvider(input.provider) &&
							isByokLocalProvider(input.provider))
					) {
						return Effect.succeed(
							new DesktopLocalTextAdapter({
								provider: input.provider,
								model: input.model,
								bridge,
								httpClient,
								baseUrl: input.baseUrl
							})
						)
					}
					if (!isByokRuntimeProvider(input.provider)) {
						return Effect.fail(
							new ProviderRuntimeError({
								provider: input.provider,
								reason: "unsupported_provider",
								message: `The AI provider "${input.provider}" is not supported on desktop.`
							})
						)
					}
					return Effect.succeed(
						byokService.createAdapter({
							provider: input.provider,
							model: input.model,
							...(input.apiKey !== undefined ? { apiKey: input.apiKey } : {}),
							...(input.baseUrl !== undefined
								? { baseUrl: input.baseUrl }
								: {})
						})
					)
				}
			})
		})
	)
