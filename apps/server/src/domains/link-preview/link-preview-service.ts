import {
	BrowserHttpClientLive,
	buildFallbackLinkPreviewMetadata,
	InvalidLinkPreviewUrlError,
	LinkPreviewFetchError,
	type LinkPreviewMetadata,
	LinkPreviewRpcs,
	makeFetchHttpClientLayer,
	MAX_LINK_PREVIEW_HTML_BYTES,
	parseOpenGraphHtml,
	validatePublicLinkPreviewUrl
} from "@ahademy/domain"
import { Clock, Context, Duration, Effect, Layer, Option, Stream } from "effect"
import { FetchHttpClient, HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http"
import { requireVerifiedRpcUserActor, RpcSessionAuth } from "../admin/current-auth-actor"

const MAX_CACHE_ENTRIES = 128
const CACHE_TTL_MS = 15 * 60 * 1000
const MAX_REDIRECTS = 3
const DEFAULT_REQUEST_TIMEOUT_MS = 4_000
const LINK_PREVIEW_ACCEPT_HEADER = "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1"
const LINK_PREVIEW_USER_AGENT = "AhademyLinkPreview/1.0"

interface CachedLinkPreviewEntry {
	readonly value: LinkPreviewMetadata
	readonly expiresAtMs: number
}

export interface LinkPreviewServiceOptions {
	readonly fetchImpl?: typeof fetch | undefined
	readonly nowMs?: (() => number) | undefined
	readonly requestTimeoutMs?: number | undefined
}

export class LinkPreviewService extends Context.Service<
	LinkPreviewService,
	{
		readonly unfurl: (
			url: string
		) => Effect.Effect<LinkPreviewMetadata, InvalidLinkPreviewUrlError | LinkPreviewFetchError>
	}
>()("@ahademy/server/LinkPreviewService") {}

const concatUint8Arrays = (chunks: ReadonlyArray<Uint8Array>, totalBytes: number): Uint8Array => {
	const combined = new Uint8Array(totalBytes)
	let offset = 0
	for (const chunk of chunks) {
		combined.set(chunk, offset)
		offset += chunk.byteLength
	}
	return combined
}

const isHtmlContentType = (rawContentType: string | undefined): boolean => {
	if (rawContentType === undefined) {
		return false
	}
	const mediaType = rawContentType.split(";")[0]?.trim().toLowerCase() ?? ""
	return mediaType === "text/html" || mediaType === "application/xhtml+xml"
}

const resolveRedirectLocationUrl = (
	rawLocation: string,
	currentUrl: string
): Option.Option<string> => {
	const trimmed = rawLocation.trim()
	if (trimmed.length === 0 || !URL.canParse(trimmed, currentUrl)) {
		return Option.none()
	}
	return Option.some(new URL(trimmed, currentUrl).href)
}

const cancelHttpClientResponseBody = (
	response: HttpClientResponse.HttpClientResponse
): Effect.Effect<void> => {
	const webResponseOpt = HttpClientResponse.toWeb(response)
	if (Option.isNone(webResponseOpt)) {
		return Effect.void
	}
	const body = webResponseOpt.value.body
	if (body === null) {
		return Effect.void
	}
	return Effect.tryPromise({
		try: () => body.cancel(),
		catch: (cause) => cause
	}).pipe(
		Effect.catch((cancelError) =>
			Effect.logDebug(`Failed to cancel link preview response body: ${String(cancelError)}`)
		)
	)
}

const readWebResponseBytesUpToLimit = (
	webResponse: Response,
	maxBytes: number,
	url: string
): Effect.Effect<Uint8Array, LinkPreviewFetchError> =>
	Effect.gen(function* () {
		const bodyStream = webResponse.body
		if (bodyStream === null) {
			return new Uint8Array(0)
		}
		const reader = bodyStream.getReader()
		const chunks: Array<Uint8Array> = []
		let totalBytes = 0
		let streamFinished = false
		let readerCancelled = false

		return yield* Effect.gen(function* () {
			while (totalBytes < maxBytes) {
				const nextChunk = yield* Effect.tryPromise({
					try: () => reader.read(),
					catch: (cause) =>
						new LinkPreviewFetchError({
							url,
							reason: "body_read_error",
							message: `Failed to read link preview response body: ${String(cause)}`
						})
				})
				if (nextChunk.done) {
					streamFinished = true
					break
				}
				const chunk = nextChunk.value
				const remaining = maxBytes - totalBytes
				if (chunk.byteLength >= remaining) {
					chunks.push(chunk.subarray(0, remaining))
					totalBytes += remaining
					readerCancelled = true
					yield* Effect.tryPromise({
						try: () => reader.cancel(),
						catch: (cause) => cause
					}).pipe(
						Effect.catch((cancelError) =>
							Effect.logDebug(`Failed to cancel capped link preview stream: ${String(cancelError)}`)
						)
					)
					break
				}
				chunks.push(chunk)
				totalBytes += chunk.byteLength
			}
			return concatUint8Arrays(chunks, totalBytes)
		}).pipe(
			Effect.ensuring(
				Effect.gen(function* () {
					if (!streamFinished && !readerCancelled) {
						yield* Effect.tryPromise({
							try: () => reader.cancel(),
							catch: (cause) => cause
						}).pipe(
							Effect.catch((cancelError) =>
								Effect.logDebug(
									`Failed to cancel interrupted link preview stream: ${String(cancelError)}`
								)
							)
						)
					}
					yield* Effect.try(() => {
						reader.releaseLock()
					}).pipe(
						Effect.catch((releaseError) =>
							Effect.logDebug(`Failed to release link preview stream lock: ${String(releaseError)}`)
						)
					)
				})
			)
		)
	})

const readEffectStreamBytesUpToLimit = (
	response: HttpClientResponse.HttpClientResponse,
	maxBytes: number,
	url: string
): Effect.Effect<Uint8Array, LinkPreviewFetchError> =>
	Effect.gen(function* () {
		const chunks: Array<Uint8Array> = []
		let totalBytes = 0
		yield* Stream.runDrain(
			response.stream.pipe(
				Stream.takeUntil((chunk) => {
					const remaining = maxBytes - totalBytes
					if (remaining <= 0) {
						return true
					}
					if (chunk.byteLength >= remaining) {
						chunks.push(chunk.subarray(0, remaining))
						totalBytes += remaining
						return true
					}
					chunks.push(chunk)
					totalBytes += chunk.byteLength
					return false
				})
			)
		).pipe(
			Effect.mapError(
				(cause) =>
					new LinkPreviewFetchError({
						url,
						reason: "body_read_error",
						message: `Failed to read link preview response stream: ${cause.message}`
					})
			)
		)
		return concatUint8Arrays(chunks, totalBytes)
	})

const readHtmlUpToLimit = (
	response: HttpClientResponse.HttpClientResponse,
	maxBytes: number,
	url: string
): Effect.Effect<string, LinkPreviewFetchError> =>
	Effect.gen(function* () {
		const webResponseOpt = HttpClientResponse.toWeb(response)
		const bytes = Option.isSome(webResponseOpt)
			? yield* readWebResponseBytesUpToLimit(webResponseOpt.value, maxBytes, url)
			: yield* readEffectStreamBytesUpToLimit(response, maxBytes, url)
		return new TextDecoder("utf-8", { fatal: false }).decode(bytes)
	})

const pruneAndStoreCacheEntry = (
	cache: Map<string, CachedLinkPreviewEntry>,
	key: string,
	value: LinkPreviewMetadata,
	nowMs: number
): void => {
	for (const [existingKey, existingEntry] of cache) {
		if (existingEntry.expiresAtMs <= nowMs) {
			cache.delete(existingKey)
		}
	}
	if (cache.has(key)) {
		cache.delete(key)
	}
	while (cache.size >= MAX_CACHE_ENTRIES) {
		const oldestKey = cache.keys().next().value
		if (oldestKey === undefined) {
			break
		}
		cache.delete(oldestKey)
	}
	cache.set(key, {
		value,
		expiresAtMs: nowMs + CACHE_TTL_MS
	})
}

export const makeLinkPreviewServiceLayer = (
	options?: LinkPreviewServiceOptions | undefined
): Layer.Layer<LinkPreviewService> => {
	const httpClientLayer =
		options?.fetchImpl !== undefined
			? makeFetchHttpClientLayer(options.fetchImpl)
			: BrowserHttpClientLive
	const requestTimeoutMs = options?.requestTimeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS
	const readNowMs = (): Effect.Effect<number> =>
		options?.nowMs !== undefined ? Effect.sync(options.nowMs) : Clock.currentTimeMillis

	const serviceLayer = Layer.effect(
		LinkPreviewService,
		Effect.gen(function* () {
			const httpClient = yield* HttpClient.HttpClient
			const cache = new Map<string, CachedLinkPreviewEntry>()

			const unfurl = Effect.fn("LinkPreviewService.unfurl")(function* (rawUrl: string) {
				const initialValidation = validatePublicLinkPreviewUrl(rawUrl)
				if (!initialValidation.ok) {
					return yield* new InvalidLinkPreviewUrlError({
						url: rawUrl,
						reason: initialValidation.reason,
						message: `Blocked or invalid link preview URL (${initialValidation.reason})`
					})
				}

				const initialUrl = initialValidation.url
				const nowMs = yield* readNowMs()
				const cached = cache.get(initialUrl)
				if (cached !== undefined) {
					if (cached.expiresAtMs > nowMs) {
						return cached.value
					}
					cache.delete(initialUrl)
				}

				let currentUrl = initialUrl
				const deadlineMs = nowMs + requestTimeoutMs
				const computeRemainingMs = (): Effect.Effect<number> =>
					readNowMs().pipe(Effect.map((currentMs) => Math.max(0, deadlineMs - currentMs)))

				for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount += 1) {
					const fetchRemainingMs = yield* computeRemainingMs()
					if (fetchRemainingMs <= 0) {
						return yield* new LinkPreviewFetchError({
							url: currentUrl,
							reason: "timeout",
							message: `Timed out fetching link preview after ${requestTimeoutMs}ms`
						})
					}

					const request = HttpClientRequest.get(currentUrl).pipe(
						HttpClientRequest.setHeader("accept", LINK_PREVIEW_ACCEPT_HEADER),
						HttpClientRequest.setHeader("user-agent", LINK_PREVIEW_USER_AGENT)
					)

					const maybeResponse = yield* httpClient.execute(request).pipe(
						Effect.provideService(FetchHttpClient.RequestInit, {
							redirect: "manual"
						}),
						Effect.mapError(
							(cause) =>
								new LinkPreviewFetchError({
									url: currentUrl,
									reason: "network_error",
									message: `Failed to fetch link preview: ${cause.message}`
								})
						),
						Effect.timeoutOption(Duration.millis(fetchRemainingMs))
					)

					if (Option.isNone(maybeResponse)) {
						return yield* new LinkPreviewFetchError({
							url: currentUrl,
							reason: "timeout",
							message: `Timed out fetching link preview after ${requestTimeoutMs}ms`
						})
					}

					const response = maybeResponse.value

					if (response.status >= 300 && response.status < 400) {
						yield* cancelHttpClientResponseBody(response)
						const rawLocation = response.headers["location"]
						if (rawLocation === undefined || rawLocation.trim().length === 0) {
							return yield* new LinkPreviewFetchError({
								url: currentUrl,
								reason: "invalid_redirect",
								message: `Redirect response (${response.status}) missing Location header`
							})
						}
						if (redirectCount >= MAX_REDIRECTS) {
							return yield* new LinkPreviewFetchError({
								url: currentUrl,
								reason: "too_many_redirects",
								message: `Exceeded maximum redirect limit (${MAX_REDIRECTS})`
							})
						}
						const resolvedLocationOpt = resolveRedirectLocationUrl(rawLocation, currentUrl)
						if (Option.isNone(resolvedLocationOpt)) {
							return yield* new InvalidLinkPreviewUrlError({
								url: rawLocation,
								reason: "invalid_redirect_url",
								message: "Redirect Location header could not be resolved"
							})
						}
						const nextValidation = validatePublicLinkPreviewUrl(resolvedLocationOpt.value)
						if (!nextValidation.ok) {
							return yield* new InvalidLinkPreviewUrlError({
								url: resolvedLocationOpt.value,
								reason: nextValidation.reason,
								message: `Blocked redirect target URL (${nextValidation.reason})`
							})
						}
						currentUrl = nextValidation.url
						continue
					}

					if (response.status < 200 || response.status >= 300) {
						yield* cancelHttpClientResponseBody(response)
						return yield* new LinkPreviewFetchError({
							url: currentUrl,
							reason: "http_status",
							message: `Upstream responded with HTTP ${response.status}`
						})
					}

					const contentType = response.headers["content-type"]
					if (!isHtmlContentType(contentType)) {
						yield* cancelHttpClientResponseBody(response)
						const fallback = buildFallbackLinkPreviewMetadata(currentUrl)
						if (fallback === null) {
							return yield* new InvalidLinkPreviewUrlError({
								url: currentUrl,
								reason: "invalid_url",
								message: "Unable to build fallback metadata for URL"
							})
						}
						const completedNowMs = yield* readNowMs()
						pruneAndStoreCacheEntry(cache, initialUrl, fallback, completedNowMs)
						return fallback
					}

					const bodyRemainingMs = yield* computeRemainingMs()
					if (bodyRemainingMs <= 0) {
						yield* cancelHttpClientResponseBody(response)
						return yield* new LinkPreviewFetchError({
							url: currentUrl,
							reason: "timeout",
							message: `Timed out reading link preview body after ${requestTimeoutMs}ms`
						})
					}

					const maybeHtml = yield* readHtmlUpToLimit(
						response,
						MAX_LINK_PREVIEW_HTML_BYTES,
						currentUrl
					).pipe(Effect.timeoutOption(Duration.millis(bodyRemainingMs)))

					if (Option.isNone(maybeHtml)) {
						return yield* new LinkPreviewFetchError({
							url: currentUrl,
							reason: "timeout",
							message: `Timed out reading link preview body after ${requestTimeoutMs}ms`
						})
					}

					const metadata = parseOpenGraphHtml(maybeHtml.value, currentUrl)
					const completedNowMs = yield* readNowMs()
					pruneAndStoreCacheEntry(cache, initialUrl, metadata, completedNowMs)
					return metadata
				}

				return yield* new LinkPreviewFetchError({
					url: currentUrl,
					reason: "too_many_redirects",
					message: `Exceeded maximum redirect limit (${MAX_REDIRECTS})`
				})
			})

			return LinkPreviewService.of({
				unfurl
			})
		})
	)

	return serviceLayer.pipe(Layer.provide(httpClientLayer))
}

export const LinkPreviewRpcHandlersLive = LinkPreviewRpcs.toLayer(
	Effect.gen(function* () {
		const linkPreviewService = yield* LinkPreviewService
		const sessionAuth = yield* RpcSessionAuth
		return {
			UnfurlLinkPreview: ({ url }, { headers }) =>
				Effect.gen(function* () {
					yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* linkPreviewService.unfurl(url)
				})
		}
	})
)
