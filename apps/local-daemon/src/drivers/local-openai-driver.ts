import {
	createSseDataLineParser,
	type DaemonChatChunk,
	type DaemonChatStreamRequest,
	isLoopbackHttpUrl,
	type RuntimeModelDescriptor,
	type RuntimeProviderSnapshot
} from "@ahademy/domain/desktop"
import { ProviderRuntimeError } from "@ahademy/domain/errors"
import { Duration, Effect, Schema, Stream } from "effect"
import { HttpBody, HttpClient, HttpClientRequest } from "effect/http"
import type { LocalProviderDriver } from "./types"

const OpenAiModelsResponseSchema = Schema.Struct({
	data: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString
		})
	)
})

const OllamaTagsResponseSchema = Schema.Struct({
	models: Schema.Array(
		Schema.Struct({
			name: Schema.NonEmptyString
		})
	)
})

const OpenAiStreamChunkSchema = Schema.Struct({
	choices: Schema.Array(
		Schema.Struct({
			delta: Schema.optional(
				Schema.Struct({
					content: Schema.optional(Schema.NullOr(Schema.String))
				})
			),
			finish_reason: Schema.optional(Schema.NullOr(Schema.String))
		})
	)
})

const decodeOpenAiModels = Schema.decodeUnknownEffect(
	Schema.fromJsonString(OpenAiModelsResponseSchema)
)
const decodeOllamaTags = Schema.decodeUnknownEffect(
	Schema.fromJsonString(OllamaTagsResponseSchema)
)
const decodeStreamChunk = Schema.decodeUnknownEffect(
	Schema.fromJsonString(OpenAiStreamChunkSchema)
)

const trimTrailingSlashes = (url: string): string => url.replace(/\/+$/, "")

const fetchModelsAt = (
	httpClient: HttpClient.HttpClient,
	url: string,
	provider: "ollama" | "lmstudio"
): Effect.Effect<ReadonlyArray<RuntimeModelDescriptor>, Error> =>
	Effect.gen(function* () {
		const res = yield* httpClient.execute(HttpClientRequest.get(url))
		if (res.status < 200 || res.status >= 300) {
			return yield* Effect.fail(new Error(`HTTP ${res.status}`))
		}
		const text = yield* res.text
		const openAiParsed = yield* Effect.result(decodeOpenAiModels(text))
		if (openAiParsed._tag === "Success") {
			return openAiParsed.success.data.map(
				(entry): RuntimeModelDescriptor => ({
					slug: entry.id,
					label: entry.id,
					supportsVision: false
				})
			)
		}
		if (provider === "ollama") {
			const ollamaParsed = yield* Effect.result(decodeOllamaTags(text))
			if (ollamaParsed._tag === "Success") {
				return ollamaParsed.success.models.map(
					(entry): RuntimeModelDescriptor => ({
						slug: entry.name,
						label: entry.name,
						supportsVision: false
					})
				)
			}
		}
		return yield* Effect.fail(new Error("Invalid models payload"))
	}).pipe(
		Effect.timeout(Duration.seconds(3)),
		Effect.mapError((cause) =>
			cause instanceof Error ? cause : new Error(String(cause))
		)
	)

export const makeLocalOpenAiDriver = (input: {
	readonly id: "ollama" | "lmstudio"
	readonly label: string
	readonly defaultBaseUrl: string
	readonly httpClient: HttpClient.HttpClient
}): LocalProviderDriver => {
	const stripTrailingV1 = (rawUrl: string): string => {
		const trimmed = trimTrailingSlashes(rawUrl)
		return /\/v1$/i.test(trimmed) ? trimmed.slice(0, -3) : trimmed
	}
	const base = stripTrailingV1(input.defaultBaseUrl)

	const probe = Effect.fn(`LocalOpenAiDriver.${input.id}.probe`)(
		function* (): Effect.fn.Return<RuntimeProviderSnapshot> {
			const v1Url = `${base}/v1/models`
			const primary = yield* Effect.result(
				fetchModelsAt(input.httpClient, v1Url, input.id)
			)
			if (primary._tag === "Success") {
				return {
					id: input.id,
					label: input.label,
					transport: "local_http",
					status: "ready",
					detail: base,
					requiresApiKey: false,
					models: primary.success
				} satisfies RuntimeProviderSnapshot
			}

			if (input.id === "ollama") {
				const tagsUrl = `${base}/api/tags`
				const fallback = yield* Effect.result(
					fetchModelsAt(input.httpClient, tagsUrl, "ollama")
				)
				if (fallback._tag === "Success") {
					return {
						id: input.id,
						label: input.label,
						transport: "local_http",
						status: "ready",
						detail: base,
						requiresApiKey: false,
						models: fallback.success
					} satisfies RuntimeProviderSnapshot
				}
			}

			return {
				id: input.id,
				label: input.label,
				transport: "local_http",
				status: "unreachable",
				detail: primary.failure.message,
				requiresApiKey: false,
				models: []
			} satisfies RuntimeProviderSnapshot
		}
	)

	const streamChat = (
		request: DaemonChatStreamRequest
	): Stream.Stream<DaemonChatChunk, ProviderRuntimeError> =>
		Stream.unwrap(
			Effect.gen(function* () {
				const targetBase =
					request.baseUrl !== undefined && request.baseUrl.trim().length > 0
						? stripTrailingV1(request.baseUrl.trim())
						: base
				if (!isLoopbackHttpUrl(targetBase)) {
					return yield* new ProviderRuntimeError({
						provider: input.id,
						reason: "invalid_base_url",
						message:
							"Local daemon only forwards local_http providers to loopback URLs."
					})
				}
				const payload = yield* Schema.encodeEffect(
					Schema.fromJsonString(
						Schema.Struct({
							model: Schema.String,
							stream: Schema.Boolean,
							messages: Schema.Array(
								Schema.Struct({
									role: Schema.String,
									content: Schema.String
								})
							)
						})
					)
				)({
					model: request.model,
					stream: true,
					messages: request.messages.map((msg) => ({
						role: msg.role,
						content: msg.content
					}))
				}).pipe(
					Effect.mapError(
						(err) =>
							new ProviderRuntimeError({
								provider: input.id,
								reason: "encode_error",
								message: String(err)
							})
					)
				)

				const httpRequest = HttpClientRequest.post(
					`${targetBase}/v1/chat/completions`,
					{
						headers: {
							"content-type": "application/json",
							accept: "text/event-stream"
						},
						body: HttpBody.raw(payload, { contentType: "application/json" })
					}
				)
				const response = yield* input.httpClient.execute(httpRequest).pipe(
					Effect.mapError(
						(err) =>
							new ProviderRuntimeError({
								provider: input.id,
								reason: "connection_failed",
								message: String(err)
							})
					)
				)
				if (response.status < 200 || response.status >= 300) {
					const errText = yield* response.text.pipe(
						Effect.timeout(Duration.seconds(5)),
						Effect.catch(() => Effect.succeed(""))
					)
					return yield* new ProviderRuntimeError({
						provider: input.id,
						reason: "http_error",
						message: `Local provider returned HTTP ${response.status}: ${errText.slice(0, 200)}`
					})
				}

				const decoder = new TextDecoder()
				const sseParser = createSseDataLineParser()
				let emittedDone = false

				const parsePayloads = (
					dataLines: ReadonlyArray<string>
				): Effect.Effect<ReadonlyArray<DaemonChatChunk>> =>
					Effect.gen(function* () {
						const chunks: Array<DaemonChatChunk> = []
						for (const data of dataLines) {
							if (data === "[DONE]") {
								if (!emittedDone) {
									emittedDone = true
									chunks.push({ _tag: "Done", finishReason: "stop" })
								}
								continue
							}
							const parsed = yield* Effect.result(decodeStreamChunk(data))
							if (parsed._tag === "Failure") {
								continue
							}
							const firstChoice = parsed.success.choices[0]
							const deltaText = firstChoice?.delta?.content
							if (
								!emittedDone &&
								deltaText !== undefined &&
								deltaText !== null &&
								deltaText.length > 0
							) {
								chunks.push({ _tag: "TextDelta", delta: deltaText })
							}
							const finishReason = firstChoice?.finish_reason
							if (
								finishReason !== undefined &&
								finishReason !== null &&
								finishReason.length > 0 &&
								!emittedDone
							) {
								emittedDone = true
								chunks.push({ _tag: "Done", finishReason })
							}
						}
						return chunks
					})

				const sseStream = response.stream.pipe(
					Stream.mapEffect((bytes) =>
						parsePayloads(sseParser.push(decoder.decode(bytes, { stream: true })))
					),
					Stream.flatMap((chunks) => Stream.fromIterable(chunks)),
					Stream.takeUntil((chunk) => chunk._tag === "Done"),
					Stream.mapError(
						(err) =>
							new ProviderRuntimeError({
								provider: input.id,
								reason: "stream_error",
								message: String(err)
							})
					)
				)

				return Stream.concat(
					sseStream,
					Stream.unwrap(
						Effect.gen(function* () {
							const trailing = yield* parsePayloads(
								sseParser.push(decoder.decode()).concat(sseParser.flush())
							)
							const tail = emittedDone
								? trailing
								: [...trailing, { _tag: "Done", finishReason: "stop" } satisfies DaemonChatChunk]
							return Stream.fromIterable(tail)
						})
					)
				)
			})
		)

	return {
		id: input.id,
		probe,
		streamChat
	}
}
