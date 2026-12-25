import * as Duration from "effect/Duration"
import * as Effect from "effect/Effect"
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http"
import * as Layer from "effect/Layer"

// Sentinel origin lets Effect's Url.make validate same-origin relative paths
// ("/api/auth/*", "/rpc", "/health") even when globalThis.location is absent
// (Node tests or opaque-origin documents), then unwraps back to the exact path
// before calling fetch so browsers use native same-origin resolution.
const RELATIVE_URL_SENTINEL_ORIGIN = "https://ahademy.relative.local"

const unwrapRelativeSentinelInput = (
	input: Parameters<typeof globalThis.fetch>[0]
): Parameters<typeof globalThis.fetch>[0] => {
	if (input instanceof URL && input.origin === RELATIVE_URL_SENTINEL_ORIGIN) {
		return `${input.pathname}${input.search}${input.hash}`
	}
	return input
}

const normalizeRelativeUrlRequest = (
	request: HttpClientRequest.HttpClientRequest
): HttpClientRequest.HttpClientRequest =>
	request.url.startsWith("/") && !request.url.startsWith("//")
		? HttpClientRequest.prependUrl(request, RELATIVE_URL_SENTINEL_ORIGIN)
		: request

// Invoke globalThis.fetch as a property access so strict browser ESM never detaches
// Window.prototype.fetch (which throws "Failed to execute 'fetch' on 'Window': Illegal invocation").
const invokeBrowserFetch: typeof globalThis.fetch = (input, init) =>
	globalThis.fetch(unwrapRelativeSentinelInput(input), init)

const makeBoundFetch = (
	customFetch?: typeof globalThis.fetch | undefined
): typeof globalThis.fetch => {
	if (customFetch === undefined || customFetch === globalThis.fetch) {
		return invokeBrowserFetch
	}
	return (input, init) => customFetch(unwrapRelativeSentinelInput(input), init)
}

export const isBrowserFetchAvailable = (): boolean =>
	globalThis.fetch !== undefined

// Disable Effect's default b3/traceparent propagation so browser CORS preflights to
// third-party AI APIs (OpenRouter, Gemini, OpenAI, Anthropic, local Ollama) succeed.
const makeBrowserHttpTransportLayer = (
	customFetch?: typeof globalThis.fetch | undefined
): Layer.Layer<HttpClient.HttpClient> => {
	const fetchConfigLayer = Layer.mergeAll(
		Layer.succeed(FetchHttpClient.Fetch, makeBoundFetch(customFetch)),
		Layer.succeed(HttpClient.TracerPropagationEnabled, false)
	)
	const rawFetchClientLayer = FetchHttpClient.layer.pipe(
		Layer.provide(fetchConfigLayer)
	)
	return Layer.effect(
		HttpClient.HttpClient,
		Effect.map(
			HttpClient.HttpClient,
			HttpClient.mapRequest(normalizeRelativeUrlRequest)
		)
	).pipe(Layer.provide(rawFetchClientLayer))
}

export const BrowserHttpClientLive: Layer.Layer<HttpClient.HttpClient> =
	makeBrowserHttpTransportLayer()

export const makeFetchHttpClientLayer = (
	customFetch: typeof globalThis.fetch
): Layer.Layer<HttpClient.HttpClient> =>
	makeBrowserHttpTransportLayer(customFetch)

export const executeHttpTextWithTotalTimeout = (
	client: HttpClient.HttpClient,
	request: HttpClientRequest.HttpClientRequest,
	timeout: Duration.Input
) =>
	client.execute(request).pipe(
		Effect.flatMap((response) =>
			Effect.map(response.text, (body) => ({
				status: response.status,
				headers: response.headers,
				body
			}))
		),
		Effect.timeout(timeout)
	)

export const makeFetchHttpClient = (
	customFetch?: typeof globalThis.fetch | undefined
): HttpClient.HttpClient =>
	Effect.runSync(
		Effect.gen(function* () {
			return yield* HttpClient.HttpClient
		}).pipe(
			Effect.provide(
				customFetch !== undefined
					? makeFetchHttpClientLayer(customFetch)
					: BrowserHttpClientLive
			)
		)
	)
