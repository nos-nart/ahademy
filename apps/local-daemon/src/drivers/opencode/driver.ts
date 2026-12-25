import {
	createSseDataLineParser,
	type DaemonChatChunk,
	type DaemonChatStreamRequest,
	type RuntimeModelDescriptor,
	type RuntimeProviderSnapshot
} from "@ahademy/domain/desktop"
import { ProviderRuntimeError } from "@ahademy/domain/errors"
import { executeHttpTextWithTotalTimeout } from "@ahademy/domain/http-client"
import { Duration, Effect, Ref, Schema, Semaphore, Stream } from "effect"
import { HttpBody, HttpClient, HttpClientRequest } from "effect/http"
import type { LocalProviderDriver } from "../types"
import {
	makeOpenCodeServerOwner,
	type OpenCodeServerOwner
} from "./server-owner"
import {
	type OpenCodeGeneration,
	probeOpenCodeBinaryVersion
} from "./version-probe"

const SILENT_STREAM_TIMEOUT_MS = 45_000

const OpenCodeModelCostSchema = Schema.Struct({
	input: Schema.optional(Schema.Number),
	output: Schema.optional(Schema.Number)
})

const OpenCodeProviderModelSchema = Schema.Struct({
	id: Schema.NonEmptyString,
	name: Schema.optional(Schema.String),
	cost: Schema.optional(OpenCodeModelCostSchema),
	modalities: Schema.optional(
		Schema.Struct({
			input: Schema.optional(Schema.Array(Schema.String))
		})
	)
})

const OpenCodeProviderEntrySchema = Schema.Struct({
	id: Schema.NonEmptyString,
	name: Schema.optional(Schema.String),
	models: Schema.optional(
		Schema.Record(Schema.String, OpenCodeProviderModelSchema)
	)
})

const OpenCodeProvidersPayloadSchema = Schema.Union([
	Schema.Array(OpenCodeProviderEntrySchema),
	Schema.Struct({
		all: Schema.optional(Schema.Array(OpenCodeProviderEntrySchema)),
		connected: Schema.optional(Schema.Array(Schema.String))
	})
])

const OpenCodeSessionSchema = Schema.Struct({
	id: Schema.NonEmptyString
})

const OpenCodeSseEventSchema = Schema.Struct({
	type: Schema.String,
	properties: Schema.optional(
		Schema.Struct({
			sessionID: Schema.optional(Schema.String),
			delta: Schema.optional(Schema.String),
			part: Schema.optional(
				Schema.Struct({
					id: Schema.optional(Schema.String),
					type: Schema.optional(Schema.String),
					text: Schema.optional(Schema.String),
					sessionID: Schema.optional(Schema.String)
				})
			),
			error: Schema.optional(
				Schema.Struct({
					message: Schema.optional(Schema.String)
				})
			)
		})
	)
})

const decodeProvidersPayload = Schema.decodeUnknownEffect(
	Schema.fromJsonString(OpenCodeProvidersPayloadSchema)
)
const decodeSession = Schema.decodeUnknownEffect(
	Schema.fromJsonString(OpenCodeSessionSchema)
)
const decodeSseEvent = Schema.decodeUnknownEffect(
	Schema.fromJsonString(OpenCodeSseEventSchema)
)

type OpenCodeProvidersPayload = typeof OpenCodeProvidersPayloadSchema.Type
type OpenCodeProviderEntry = typeof OpenCodeProviderEntrySchema.Type

const isProviderEntryArray = (
	value: OpenCodeProvidersPayload
): value is ReadonlyArray<OpenCodeProviderEntry> => Array.isArray(value)

const extractModelsFromProvidersPayload = (
	rawJson: string
): Effect.Effect<ReadonlyArray<RuntimeModelDescriptor>> =>
	Effect.gen(function* () {
		const decoded = yield* Effect.result(decodeProvidersPayload(rawJson))
		if (decoded._tag === "Failure") {
			return []
		}
		const payload = decoded.success
		const providers = isProviderEntryArray(payload)
			? payload
			: (payload.all ?? [])
		const connectedSet =
			!isProviderEntryArray(payload) && payload.connected !== undefined
				? new Set(payload.connected)
				: null

		const descriptors: Array<RuntimeModelDescriptor> = []
		const seenSlugs = new Set<string>()
		for (const provider of providers) {
			if (connectedSet !== null && !connectedSet.has(provider.id)) {
				continue
			}
			const modelsRecord = provider.models ?? {}
			for (const model of Object.values(modelsRecord)) {
				const slug = `${provider.id}/${model.id}`
				if (seenSlugs.has(slug)) {
					continue
				}
				seenSlugs.add(slug)
				const isFree =
					model.cost?.input === 0 && model.cost?.output === 0
				const supportsVision =
					model.modalities?.input?.includes("image") ?? false
				descriptors.push({
					slug,
					label: model.name ?? slug,
					supportsVision,
					isFree
				})
			}
		}
		return descriptors
	})

const buildPromptText = (request: DaemonChatStreamRequest): string =>
	request.messages
		.map((msg) => `[${msg.role}]\n${msg.content}`)
		.join("\n\n")

interface OpenCodeModelRef {
	readonly providerID: string
	readonly modelID: string
}

const splitModelIdentifier = (modelSlug: string): OpenCodeModelRef => {
	const slashIndex = modelSlug.indexOf("/")
	if (slashIndex <= 0) {
		return { providerID: "opencode", modelID: modelSlug }
	}
	return {
		providerID: modelSlug.slice(0, slashIndex),
		modelID: modelSlug.slice(slashIndex + 1)
	}
}

export const makeOpenCodeDriver = (input: {
	readonly binaryPath?: string | undefined
	readonly stateDir: string
	readonly httpClient: HttpClient.HttpClient
	readonly env?: Readonly<Record<string, string | undefined>> | undefined
}) =>
	Effect.gen(function* () {
		const ownerMutex = yield* Semaphore.make(1)
		const ownerRef = yield* Ref.make<{
			generation: OpenCodeGeneration
			owner: OpenCodeServerOwner
		} | null>(null)

		const getOrCreateOwner = (
			generation: OpenCodeGeneration
		): Effect.Effect<OpenCodeServerOwner> =>
			ownerMutex.withPermit(
				Effect.gen(function* () {
					const existing = yield* Ref.get(ownerRef)
					if (existing !== null && existing.generation === generation) {
						return existing.owner
					}
					if (existing !== null) {
						yield* existing.owner.shutdown
					}
					const created = yield* makeOpenCodeServerOwner({
						...(input.binaryPath !== undefined
							? { binaryPath: input.binaryPath }
							: {}),
						generation,
						stateDir: input.stateDir,
						httpClient: input.httpClient,
						...(input.env !== undefined ? { env: input.env } : {})
					})
					yield* Ref.set(ownerRef, { generation, owner: created })
					return created
				})
			)

		const probe = Effect.fn("OpenCodeDriver.probe")(
			function* (): Effect.fn.Return<RuntimeProviderSnapshot> {
				const binaryVersion = yield* probeOpenCodeBinaryVersion({
					binaryPath: input.binaryPath,
					env: input.env
				})
				if (binaryVersion === null) {
					return {
						id: "opencode",
						label: "OpenCode CLI",
						transport: "local_cli",
						status: "not_installed",
						detail: "Install OpenCode CLI to use local CLI and Zen free models.",
						requiresApiKey: false,
						models: []
					} satisfies RuntimeProviderSnapshot
				}

				const owner = yield* getOrCreateOwner(binaryVersion.generation)
				const modelsResult = yield* Effect.result(
					owner.withServer((server) =>
						Effect.gen(function* () {
							const catalogPaths =
								server.generation === "v2"
									? ["/api/provider", "/api/model", "/provider"]
									: ["/provider", "/api/provider"]
							for (const path of catalogPaths) {
								const baseReq = HttpClientRequest.get(`${server.url}${path}`)
								const req =
									server.authorization !== undefined
										? HttpClientRequest.setHeader(
												baseReq,
												"authorization",
												server.authorization
											)
										: baseReq
								const response = yield* Effect.result(
									executeHttpTextWithTotalTimeout(
										input.httpClient,
										req,
										Duration.seconds(6)
									)
								)
								if (
									response._tag === "Success" &&
									response.success.status >= 200 &&
									response.success.status < 300
								) {
									const models = yield* extractModelsFromProvidersPayload(
										response.success.body
									)
									if (models.length > 0) {
										return models
									}
								}
							}
							const emptyModels: ReadonlyArray<RuntimeModelDescriptor> = []
							return emptyModels
						})
					)
				)

				if (modelsResult._tag === "Failure") {
					return {
						id: "opencode",
						label: "OpenCode CLI",
						transport: "local_cli",
						status: "error",
						version: binaryVersion.version,
						detail: modelsResult.failure.message,
						requiresApiKey: false,
						models: []
					} satisfies RuntimeProviderSnapshot
				}

				const models = modelsResult.success
				return {
					id: "opencode",
					label: "OpenCode CLI",
					transport: "local_cli",
					status: models.length > 0 ? "ready" : "unauthenticated",
					version: binaryVersion.version,
					detail:
						models.length > 0
							? `OpenCode ${binaryVersion.generation}`
							: "Run `opencode auth login` or enable OpenCode Zen free models.",
					requiresApiKey: false,
					models
				} satisfies RuntimeProviderSnapshot
			}
		)

		const streamChat = (
			request: DaemonChatStreamRequest
		): Stream.Stream<DaemonChatChunk, ProviderRuntimeError> =>
			Stream.unwrap(
				Effect.gen(function* () {
					const binaryVersion = yield* probeOpenCodeBinaryVersion({
						binaryPath: input.binaryPath,
						env: input.env
					})
					if (binaryVersion === null) {
						return yield* new ProviderRuntimeError({
							provider: "opencode",
							reason: "not_installed",
							message: "OpenCode CLI is not installed on this computer."
						})
					}
					const owner = yield* getOrCreateOwner(binaryVersion.generation)
					const server = yield* owner.acquireServer

					const withAuth = (req: HttpClientRequest.HttpClientRequest) =>
						server.authorization !== undefined
							? HttpClientRequest.setHeader(
									req,
									"authorization",
									server.authorization
								)
							: req

					const sessionPath =
						server.generation === "v2" ? "/api/session" : "/session"
					const createSessionRes = yield* input.httpClient
						.execute(
							withAuth(
								HttpClientRequest.post(`${server.url}${sessionPath}`, {
									headers: { "content-type": "application/json" },
									body: HttpBody.raw("{}", {
										contentType: "application/json"
									})
								})
							)
						)
						.pipe(
							Effect.mapError(
								(err) =>
									new ProviderRuntimeError({
										provider: "opencode",
										reason: "session_create_failed",
										message: String(err)
									})
							)
						)
					if (createSessionRes.status < 200 || createSessionRes.status >= 300) {
						return yield* new ProviderRuntimeError({
							provider: "opencode",
							reason: "session_create_failed",
							message: `OpenCode session creation returned HTTP ${createSessionRes.status}`
						})
					}
					const sessionBody = yield* createSessionRes.text.pipe(
						Effect.mapError(
							(err) =>
								new ProviderRuntimeError({
									provider: "opencode",
									reason: "session_read_failed",
									message: String(err)
								})
						)
					)
					const session = yield* decodeSession(sessionBody).pipe(
						Effect.mapError(
							(err) =>
								new ProviderRuntimeError({
									provider: "opencode",
									reason: "session_decode_failed",
									message: String(err)
								})
						)
					)

					const { providerID, modelID } = splitModelIdentifier(request.model)
					const promptPayload = yield* Schema.encodeEffect(
						Schema.fromJsonString(
							Schema.Struct({
								model: Schema.Struct({
									providerID: Schema.String,
									modelID: Schema.String
								}),
								parts: Schema.Array(
									Schema.Struct({
										type: Schema.Literal("text"),
										text: Schema.String
									})
								)
							})
						)
					)({
						model: { providerID, modelID },
						parts: [{ type: "text", text: buildPromptText(request) }]
					}).pipe(
						Effect.mapError(
							(err) =>
								new ProviderRuntimeError({
									provider: "opencode",
									reason: "encode_failed",
									message: String(err)
								})
						)
					)

					// Open event stream BEFORE dispatching the message so fast deltas are never missed.
					const eventPath =
						server.generation === "v2" ? "/api/event" : "/event"
					const eventRes = yield* input.httpClient
						.execute(
							withAuth(
								HttpClientRequest.get(`${server.url}${eventPath}`, {
									headers: { accept: "text/event-stream" }
								})
							)
						)
						.pipe(
							Effect.mapError(
								(err) =>
									new ProviderRuntimeError({
										provider: "opencode",
										reason: "event_stream_failed",
										message: String(err)
									})
							)
						)
					if (eventRes.status < 200 || eventRes.status >= 300) {
						return yield* new ProviderRuntimeError({
							provider: "opencode",
							reason: "event_stream_failed",
							message: `OpenCode event stream returned HTTP ${eventRes.status}`
						})
					}

					const cancelEventStream = Stream.runDrain(
						Stream.take(eventRes.stream, 0)
					).pipe(
						Effect.catch((cause) =>
							Effect.logDebug(
								`Failed to cancel unused OpenCode SSE stream: ${String(cause)}`
							)
						)
					)

					const messagePath =
						server.generation === "v2"
							? `/api/session/${session.id}/message`
							: `/session/${session.id}/message`
					const messageRes = yield* input.httpClient
						.execute(
							withAuth(
								HttpClientRequest.post(`${server.url}${messagePath}`, {
									headers: { "content-type": "application/json" },
									body: HttpBody.raw(promptPayload, {
										contentType: "application/json"
									})
								})
							)
						)
						.pipe(
							Effect.tapError(() => cancelEventStream),
							Effect.mapError(
								(err) =>
									new ProviderRuntimeError({
										provider: "opencode",
										reason: "message_dispatch_failed",
										message: String(err)
									})
							)
						)
					if (messageRes.status < 200 || messageRes.status >= 300) {
						yield* cancelEventStream
						return yield* new ProviderRuntimeError({
							provider: "opencode",
							reason: "message_dispatch_failed",
							message: `OpenCode message dispatch returned HTTP ${messageRes.status}`
						})
					}

					const decoder = new TextDecoder()
					const sseParser = createSseDataLineParser()
					const lastTextByPartId = new Map<string, string>()

					const decodePayloads = (
						rawEvents: ReadonlyArray<string>
					): Effect.Effect<ReadonlyArray<DaemonChatChunk>> =>
						Effect.gen(function* () {
							const out: Array<DaemonChatChunk> = []
							for (const rawData of rawEvents) {
								const parsed = yield* Effect.result(decodeSseEvent(rawData))
								if (parsed._tag === "Failure") {
									continue
								}
								const ev = parsed.success
								const evSession =
									ev.properties?.sessionID ?? ev.properties?.part?.sessionID
								if (evSession !== session.id) {
									continue
								}
								const partKey = ev.properties?.part?.id ?? "__default__"
								const prevPartText = lastTextByPartId.get(partKey) ?? ""
								const deltaValue = ev.properties?.delta
								const partTextValue = ev.properties?.part?.text
								if (deltaValue !== undefined) {
									lastTextByPartId.set(partKey, prevPartText + deltaValue)
									out.push({ _tag: "TextDelta", delta: deltaValue })
								} else if (partTextValue !== undefined) {
									if (partTextValue.startsWith(prevPartText)) {
										const delta = partTextValue.slice(prevPartText.length)
										lastTextByPartId.set(partKey, partTextValue)
										if (delta.length > 0) {
											out.push({ _tag: "TextDelta", delta })
										}
									} else if (partTextValue.length > 0 && prevPartText.length === 0) {
										lastTextByPartId.set(partKey, partTextValue)
										out.push({ _tag: "TextDelta", delta: partTextValue })
									}
								}
								if (ev.type === "session.error") {
									out.push({
										_tag: "Error",
										message:
											ev.properties?.error?.message ??
											"OpenCode session failed."
									})
								}
								if (ev.type === "session.idle") {
									out.push({ _tag: "Done", finishReason: "stop" })
								}
							}
							return out
						})

					const timedEventChunks = eventRes.stream.pipe(
						Stream.timeoutOrElse({
							duration: Duration.millis(SILENT_STREAM_TIMEOUT_MS),
							orElse: () =>
								Stream.fail(
									new ProviderRuntimeError({
										provider: "opencode",
										reason: "stream_timeout",
										message: `OpenCode stream timed out after ${SILENT_STREAM_TIMEOUT_MS}ms without events.`
									})
								)
						}),
						Stream.mapEffect((bytes) =>
							decodePayloads(
								sseParser.push(decoder.decode(bytes, { stream: true }))
							)
						),
						Stream.flatMap((chunks) => Stream.fromIterable(chunks))
					)

					const trailingChunks = Stream.unwrap(
						decodePayloads(
							sseParser.push(decoder.decode()).concat(sseParser.flush())
						).pipe(Effect.map((chunks) => Stream.fromIterable(chunks)))
					)

					return Stream.concat(timedEventChunks, trailingChunks).pipe(
						Stream.takeUntil(
							(chunk) => chunk._tag === "Done" || chunk._tag === "Error"
						),
						Stream.mapError((err) =>
							err instanceof ProviderRuntimeError
								? err
								: new ProviderRuntimeError({
										provider: "opencode",
										reason: "stream_error",
										message: String(err)
									})
						)
					)
				})
			)

		const driver: LocalProviderDriver = {
			id: "opencode",
			probe,
			streamChat
		}

		return {
			driver,
			shutdown: () =>
				ownerMutex.withPermit(
					Effect.gen(function* () {
						const existing = yield* Ref.getAndSet(ownerRef, null)
						if (existing !== null) {
							yield* existing.owner.shutdown
						}
					})
				)
		}
	})
