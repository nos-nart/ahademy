import {
	createSseDataLineParser,
	DaemonChatChunkSchema,
	type DaemonChatMessage,
	DaemonChatStreamRequestSchema,
	type DesktopBridge,
	type RuntimeProviderId
} from "@ahademy/domain"
import { EventType, type StreamChunk, type TextOptions } from "@tanstack/ai"
import {
	BaseTextAdapter,
	type StructuredOutputOptions,
	type StructuredOutputResult
} from "@tanstack/ai/adapters"
import { Effect, Schema, Stream } from "effect"
import { HttpBody, type HttpClient, HttpClientRequest } from "effect/http"

const ChatChunkJsonSchema = Schema.fromJsonString(DaemonChatChunkSchema)
const StreamRequestJsonSchema = Schema.fromJsonString(DaemonChatStreamRequestSchema)

const extractMessageText = (content: unknown): string => {
	if (typeof content === "string") {
		return content
	}
	if (!Array.isArray(content)) {
		return ""
	}
	const parts: Array<string> = []
	for (const part of content) {
		if (
			part !== null &&
			typeof part === "object" &&
			"type" in part &&
			part.type === "text" &&
			"content" in part &&
			typeof part.content === "string"
		) {
			parts.push(part.content)
		}
	}
	return parts.join("\n")
}

const stripMarkdownFence = (raw: string): string => {
	const trimmed = raw.trim()
	const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
	return fenced?.[1]?.trim() ?? trimmed
}

export class DesktopLocalTextAdapter<
	TModel extends string = string
> extends BaseTextAdapter<
	TModel,
	Record<string, unknown>,
	readonly ["text", "image"],
	{
		text: unknown
		image: unknown
		audio: unknown
		video: unknown
		document: unknown
	}
> {
	readonly name: RuntimeProviderId
	override readonly provider: RuntimeProviderId
	override readonly inputModalities = ["text", "image"] as const
	private readonly bridge: DesktopBridge
	private readonly httpClient: HttpClient.HttpClient
	private readonly localBaseUrl: string | undefined

	constructor(options: {
		readonly provider: RuntimeProviderId
		readonly model: TModel
		readonly bridge: DesktopBridge
		readonly httpClient: HttpClient.HttpClient
		readonly baseUrl?: string | undefined
	}) {
		super({}, options.model)
		this.name = options.provider
		this.provider = options.provider
		this.bridge = options.bridge
		this.httpClient = options.httpClient
		this.localBaseUrl = options.baseUrl
	}

	async *chatStream(
		options: TextOptions<Record<string, unknown>>
	): AsyncIterable<StreamChunk> {
		const runId = options.runId ?? this.generateId()
		const threadId = options.threadId ?? runId
		const messageId = `${runId}-msg`
		yield {
			type: EventType.RUN_STARTED,
			runId,
			threadId,
			timestamp: Date.now()
		}

		let startedMessage = false
		let finished = false
		const handlePayloads = (
			payloads: ReadonlyArray<string>
		): { readonly emitted: Array<StreamChunk>; readonly error: Error | null } => {
			const emitted: Array<StreamChunk> = []
			for (const raw of payloads) {
				if (finished) {
					break
				}
				const parsed = Schema.decodeUnknownOption(ChatChunkJsonSchema)(raw)
				if (parsed._tag === "None") {
					continue
				}
				const chunk = parsed.value
				if (chunk._tag === "TextDelta") {
					if (!startedMessage) {
						startedMessage = true
						emitted.push({
							type: EventType.TEXT_MESSAGE_START,
							messageId,
							role: "assistant",
							timestamp: Date.now()
						})
					}
					emitted.push({
						type: EventType.TEXT_MESSAGE_CONTENT,
						messageId,
						delta: chunk.delta,
						timestamp: Date.now()
					})
				} else if (chunk._tag === "Error") {
					return { emitted, error: new Error(chunk.message) }
				} else if (chunk._tag === "Done") {
					if (startedMessage) {
						emitted.push({
							type: EventType.TEXT_MESSAGE_END,
							messageId,
							timestamp: Date.now()
						})
						startedMessage = false
					}
					finished = true
					emitted.push({
						type: EventType.RUN_FINISHED,
						runId,
						threadId,
						timestamp: Date.now(),
						finishReason:
							chunk.finishReason === "length" ||
							chunk.finishReason === "tool_calls" ||
							chunk.finishReason === "content_filter"
								? chunk.finishReason
								: "stop"
					})
					break
				}
			}
			return { emitted, error: null }
		}

		const abortSignal = options.request?.signal ?? undefined
		if (abortSignal?.aborted) {
			finished = true
			yield {
				type: EventType.RUN_ERROR,
				timestamp: Date.now(),
				message: "Request aborted",
				code: "ABORTED",
				error: { message: "Request aborted", code: "ABORTED" }
			}
			return
		}

		try {
			const bootstrap = await this.bridge.getDaemonBootstrap()
			if (abortSignal?.aborted) {
				finished = true
				yield {
					type: EventType.RUN_ERROR,
					timestamp: Date.now(),
					message: "Request aborted",
					code: "ABORTED",
					error: { message: "Request aborted", code: "ABORTED" }
				}
				return
			}
			const messages: Array<DaemonChatMessage> = []
			if (options.systemPrompts !== undefined) {
				for (const sys of options.systemPrompts) {
					const sysText = typeof sys === "string" ? sys : sys.content
					if (sysText.trim().length > 0) {
						messages.push({ role: "system", content: sysText })
					}
				}
			}
			for (const msg of options.messages) {
				const role = msg.role === "assistant" ? "assistant" : "user"
				const content = extractMessageText(msg.content)
				if (content.length > 0) {
					messages.push({ role, content })
				}
			}

			const payloadBody = Schema.encodeSync(StreamRequestJsonSchema)({
				provider: this.provider,
				model: this.model,
				messages,
				...(this.localBaseUrl !== undefined && this.localBaseUrl.trim().length > 0
					? { baseUrl: this.localBaseUrl.trim() }
					: {})
			})

			const req = HttpClientRequest.post(
				`${bootstrap.httpBaseUrl}/v1/chat/stream`,
				{
					headers: {
						"content-type": "application/json",
						accept: "text/event-stream",
						authorization: `Bearer ${bootstrap.token}`
					},
					body: HttpBody.raw(payloadBody, { contentType: "application/json" })
				}
			)

			const runSignalOption =
				abortSignal !== undefined ? { signal: abortSignal } : undefined
			const response = await Effect.runPromise(
				this.httpClient.execute(req),
				runSignalOption
			)

			if (response.status < 200 || response.status >= 300) {
				const errBody = await Effect.runPromise(
					response.text.pipe(
						Effect.match({
							onFailure: () => "",
							onSuccess: (text) => text
						})
					),
					runSignalOption
				)
				throw new Error(
					`Local daemon returned HTTP ${response.status}: ${errBody.slice(0, 200)}`
				)
			}

			const sseParser = createSseDataLineParser()
			const decoder = new TextDecoder()
			const streamIterator = Stream.toAsyncIterable(response.stream)[
				Symbol.asyncIterator
			]()
			let resolveAbortWait: (() => void) | undefined
			const abortPromise =
				abortSignal !== undefined
					? new Promise<{ readonly aborted: true }>((resolve) => {
							if (abortSignal.aborted) {
								resolve({ aborted: true })
								return
							}
							resolveAbortWait = () => {
								void streamIterator.return?.().catch(() => undefined)
								resolve({ aborted: true })
							}
							abortSignal.addEventListener("abort", resolveAbortWait, {
								once: true
							})
						})
					: undefined

			try {
				while (!finished) {
					if (abortSignal?.aborted) {
						break
					}
					const nextStepPromise = streamIterator
						.next()
						.then((item) => ({ aborted: false as const, item }))
					if (abortPromise !== undefined) {
						nextStepPromise.catch(() => undefined)
					}
					const stepResult =
						abortPromise !== undefined
							? await Promise.race([nextStepPromise, abortPromise])
							: await nextStepPromise
					if (stepResult.aborted || abortSignal?.aborted) {
						break
					}
					if (stepResult.item.done) {
						break
					}
					const decodedText = decoder.decode(stepResult.item.value, {
						stream: true
					})
					const batch = handlePayloads(sseParser.push(decodedText))
					for (const out of batch.emitted) {
						yield out
					}
					if (batch.error !== null) {
						throw batch.error
					}
				}
			} finally {
				if (abortSignal !== undefined && resolveAbortWait !== undefined) {
					abortSignal.removeEventListener("abort", resolveAbortWait)
				}
				void streamIterator.return?.().catch(() => undefined)
			}

			if (abortSignal?.aborted) {
				if (!finished) {
					if (startedMessage) {
						yield {
							type: EventType.TEXT_MESSAGE_END,
							messageId,
							timestamp: Date.now()
						}
						startedMessage = false
					}
					finished = true
					yield {
						type: EventType.RUN_ERROR,
						timestamp: Date.now(),
						message: "Request aborted",
						code: "ABORTED",
						error: { message: "Request aborted", code: "ABORTED" }
					}
				}
				return
			}

			if (!finished) {
				const trailingPayloads = sseParser.push(decoder.decode())
				const trailingBatch = handlePayloads([
					...trailingPayloads,
					...sseParser.flush()
				])
				for (const out of trailingBatch.emitted) {
					yield out
				}
				if (trailingBatch.error !== null) {
					throw trailingBatch.error
				}
			}

			if (!finished) {
				if (startedMessage) {
					yield {
						type: EventType.TEXT_MESSAGE_END,
						messageId,
						timestamp: Date.now()
					}
					startedMessage = false
				}
				finished = true
				yield {
					type: EventType.RUN_FINISHED,
					runId,
					threadId,
					timestamp: Date.now(),
					finishReason: "stop"
				}
			}
		} catch (cause) {
			if (finished) {
				return
			}
			if (startedMessage) {
				yield {
					type: EventType.TEXT_MESSAGE_END,
					messageId,
					timestamp: Date.now()
				}
				startedMessage = false
			}
			finished = true
			const isAborted = abortSignal?.aborted === true
			const message = isAborted
				? "Request aborted"
				: cause instanceof Error
					? cause.message
					: String(cause)
			const code = isAborted ? "ABORTED" : "LOCAL_DAEMON_ERROR"
			yield {
				type: EventType.RUN_ERROR,
				timestamp: Date.now(),
				message,
				code,
				error: { message, code }
			}
		}
	}

	async structuredOutput(
		options: StructuredOutputOptions<Record<string, unknown>>
	): Promise<StructuredOutputResult<unknown>> {
		let accumulated = ""
		for await (const chunk of this.chatStream(options.chatOptions)) {
			if (chunk.type === EventType.TEXT_MESSAGE_CONTENT) {
				accumulated += chunk.delta
			} else if (chunk.type === EventType.RUN_ERROR) {
				throw new Error(chunk.message)
			}
		}
		if (options.chatOptions.request?.signal?.aborted) {
			throw new Error("Request aborted")
		}
		const cleaned = stripMarkdownFence(accumulated)
		const parsed: unknown = JSON.parse(cleaned)
		return {
			data: parsed,
			rawText: cleaned
		}
	}
}
