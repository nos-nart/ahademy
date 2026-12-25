import * as NodeHttp from "node:http"
import {
	DaemonChatChunkSchema,
	DaemonChatStreamRequestSchema,
	DaemonHealthResponseSchema,
	type RuntimeProviderId,
	RuntimeProviderIdSchema,
	type RuntimeProviderSnapshot,
	RuntimeProvidersResponseSchema
} from "@ahademy/domain/desktop"
import { verifyDaemonBootstrapToken } from "@ahademy/local-runtime/bootstrap-token"
import { isAddressInfo } from "@ahademy/local-runtime/net"
import { Clock, Effect, Fiber, Schema, type Scope, Stream } from "effect"
import type { ProviderRegistryService } from "./registry"

export interface DaemonHttpServerConfig {
	readonly port: number
	readonly secretHex: string
	readonly allowedOrigins: ReadonlyArray<string>
	readonly daemonVersion: string
	readonly registry: typeof ProviderRegistryService.Service
}

const HealthJsonSchema = Schema.fromJsonString(DaemonHealthResponseSchema)
const ProvidersJsonSchema = Schema.fromJsonString(RuntimeProvidersResponseSchema)
const StreamRequestJsonSchema = Schema.fromJsonString(DaemonChatStreamRequestSchema)
const ChatChunkJsonSchema = Schema.fromJsonString(DaemonChatChunkSchema)

const ErrorPayloadJsonSchema = Schema.fromJsonString(
	Schema.Struct({
		error: Schema.String
	})
)

const encodeJsonError = (message: string): string =>
	Schema.encodeSync(ErrorPayloadJsonSchema)({ error: message })

const readBodyString = (
	req: NodeHttp.IncomingMessage,
	maxBytes = 1024 * 1024
): Effect.Effect<string, Error> =>
	Effect.callback<string, Error>((resume) => {
		const chunks: Array<Buffer> = []
		let totalBytes = 0
		let settled = false
		const cleanup = () => {
			req.off("data", onData)
			req.off("end", onEnd)
			req.off("error", onError)
			req.off("aborted", onAborted)
		}
		const onData = (chunk: Buffer) => {
			if (settled) {
				return
			}
			totalBytes += chunk.byteLength
			if (totalBytes > maxBytes) {
				settled = true
				cleanup()
				req.pause()
				resume(Effect.fail(new Error("Request body too large")))
				return
			}
			chunks.push(chunk)
		}
		const onEnd = () => {
			if (!settled) {
				settled = true
				cleanup()
				resume(Effect.succeed(Buffer.concat(chunks).toString("utf8")))
			}
		}
		const onError = (err: Error) => {
			if (!settled) {
				settled = true
				cleanup()
				resume(Effect.fail(err))
			}
		}
		const onAborted = () => {
			if (!settled) {
				settled = true
				cleanup()
				resume(Effect.fail(new Error("Request aborted")))
			}
		}
		req.on("data", onData)
		req.once("end", onEnd)
		req.once("error", onError)
		req.once("aborted", onAborted)
		return Effect.sync(cleanup)
	})

const writeJsonResponse = (
	res: NodeHttp.ServerResponse,
	status: number,
	body: string,
	corsOrigin: string | null
): void => {
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store",
		...(corsOrigin !== null
			? { "access-control-allow-origin": corsOrigin, vary: "Origin" }
			: {})
	})
	res.end(body)
}

const isOriginAllowed = (
	origin: string | undefined,
	allowedSet: ReadonlySet<string>
): boolean => {
	if (origin === undefined || origin.trim().length === 0) {
		return true
	}
	return allowedSet.has(origin.trim())
}

const extractBearerToken = (
	authHeader: string | undefined
): string | null => {
	if (authHeader === undefined) {
		return null
	}
	const trimmed = authHeader.trim()
	if (!trimmed.toLowerCase().startsWith("bearer ")) {
		return null
	}
	const token = trimmed.slice(7).trim()
	return token.length > 0 ? token : null
}

const parseProviderFilterQuery = (
	rawUrl: string | undefined
): RuntimeProviderId | undefined => {
	const parsed = URL.parse(rawUrl ?? "/", "http://127.0.0.1")
	const rawProvider = parsed?.searchParams.get("provider")
	if (rawProvider === null || rawProvider === undefined) {
		return undefined
	}
	const decoded = Schema.decodeUnknownOption(RuntimeProviderIdSchema)(rawProvider)
	return decoded._tag === "Some" ? decoded.value : undefined
}

export const startDaemonHttpServer = (
	config: DaemonHttpServerConfig
): Effect.Effect<{ readonly port: number }, Error, Scope.Scope> =>
	Effect.acquireRelease(
		Effect.callback<
			{
				readonly server: NodeHttp.Server
				readonly port: number
				readonly activeStreamFibers: Set<Fiber.Fiber<void, never>>
			},
			Error
		>((resume) => {
			const allowedSet = new Set(config.allowedOrigins)
			const activeStreamFibers = new Set<Fiber.Fiber<void, never>>()

				const handleRequest = async (
					req: NodeHttp.IncomingMessage,
					res: NodeHttp.ServerResponse
				): Promise<void> => {
					const rawOrigin = req.headers.origin
					const originHeader =
						rawOrigin !== undefined ? rawOrigin.trim() : undefined
					const corsOrigin =
						originHeader !== undefined && allowedSet.has(originHeader)
							? originHeader
							: null
					const urlPath = (req.url ?? "/").split("?")[0] ?? "/"

					if (req.method === "GET" && urlPath === "/health") {
						const body = Schema.encodeSync(HealthJsonSchema)({
							status: "ready",
							version: config.daemonVersion
						})
						writeJsonResponse(res, 200, body, corsOrigin)
						return
					}

					if (!isOriginAllowed(originHeader, allowedSet)) {
						writeJsonResponse(
							res,
							403,
							encodeJsonError("Origin not allowed"),
							null
						)
						return
					}

					if (req.method === "OPTIONS") {
						res.writeHead(204, {
							...(corsOrigin !== null
								? { "access-control-allow-origin": corsOrigin, vary: "Origin" }
								: {}),
							"access-control-allow-methods": "GET, POST, OPTIONS",
							"access-control-allow-headers": "Authorization, Content-Type",
							"access-control-max-age": "3600"
						})
						res.end()
						return
					}

					const bearerToken = extractBearerToken(req.headers.authorization)
					const nowMs = await Effect.runPromise(Clock.currentTimeMillis)
					if (
						bearerToken === null ||
						!verifyDaemonBootstrapToken(config.secretHex, bearerToken, nowMs)
					) {
						writeJsonResponse(
							res,
							401,
							encodeJsonError("Unauthorized"),
							corsOrigin
						)
						return
					}

					if (req.method === "GET" && urlPath === "/v1/providers") {
						const providerFilter = parseProviderFilterQuery(req.url)
						const providers: ReadonlyArray<RuntimeProviderSnapshot> =
							await Effect.runPromise(config.registry.getSnapshots(providerFilter))
						const body = Schema.encodeSync(ProvidersJsonSchema)({ providers })
						writeJsonResponse(res, 200, body, corsOrigin)
						return
					}

					if (req.method === "POST" && urlPath === "/v1/providers/refresh") {
						const providerFilter = parseProviderFilterQuery(req.url)
						const providers: ReadonlyArray<RuntimeProviderSnapshot> =
							await Effect.runPromise(
								config.registry.refreshSnapshots(providerFilter)
							)
						const body = Schema.encodeSync(ProvidersJsonSchema)({ providers })
						writeJsonResponse(res, 200, body, corsOrigin)
						return
					}

					if (req.method === "POST" && urlPath === "/v1/chat/stream") {
						const bodyOutcome = await Effect.runPromise(
							Effect.result(readBodyString(req))
						)
						if (bodyOutcome._tag === "Failure") {
							res.setHeader("connection", "close")
							writeJsonResponse(
								res,
								400,
								encodeJsonError(bodyOutcome.failure.message),
								corsOrigin
							)
							req.resume()
							return
						}
						const decoded = await Effect.runPromise(
							Effect.result(
								Schema.decodeUnknownEffect(StreamRequestJsonSchema)(
									bodyOutcome.success
								)
							)
						)
						if (decoded._tag === "Failure") {
							writeJsonResponse(
								res,
								400,
								encodeJsonError("Invalid chat stream request payload"),
								corsOrigin
							)
							return
						}

						if (res.closed || res.destroyed) {
							return
						}

						res.writeHead(200, {
							"content-type": "text/event-stream; charset=utf-8",
							"cache-control": "no-cache, no-transform",
							connection: "keep-alive",
							...(corsOrigin !== null
								? { "access-control-allow-origin": corsOrigin, vary: "Origin" }
								: {})
						})

						let streamCompleted = false
						let streamFiber: Fiber.Fiber<void, never> | null = null
						streamFiber = Effect.runFork(
							config.registry.streamChat(decoded.success).pipe(
								Stream.runForEach((chunk) =>
									Effect.sync(() => {
										if (!res.writableEnded) {
											const encoded = Schema.encodeSync(ChatChunkJsonSchema)(
												chunk
											)
											res.write(`data: ${encoded}\n\n`)
										}
									})
								),
								Effect.catch((err) =>
									Effect.sync(() => {
										if (!res.writableEnded) {
											const encoded = Schema.encodeSync(ChatChunkJsonSchema)({
												_tag: "Error",
												message: err.message
											})
											res.write(`data: ${encoded}\n\n`)
										}
									})
								),
								Effect.ensuring(
									Effect.sync(() => {
										streamCompleted = true
										if (streamFiber !== null) {
											activeStreamFibers.delete(streamFiber)
										}
										if (!res.writableEnded) {
											res.end()
										}
									})
								)
							)
						)
						const currentFiber = streamFiber
						if (!streamCompleted) {
							activeStreamFibers.add(currentFiber)
						}

						const interruptIfIncomplete = () => {
							if (!res.writableEnded) {
								Effect.runFork(Fiber.interrupt(currentFiber))
							}
						}
						// Interrupt on response close before completion; req.close fires as soon as request body finishes.
						res.once("close", interruptIfIncomplete)
						if (res.closed || res.destroyed) {
							interruptIfIncomplete()
						}
						return
					}

					writeJsonResponse(
						res,
						404,
						encodeJsonError("Not found"),
						corsOrigin
					)
				}

				const server = NodeHttp.createServer((req, res) => {
					void handleRequest(req, res).catch(() => {
						if (!res.headersSent && !res.writableEnded) {
							writeJsonResponse(
								res,
								500,
								encodeJsonError("Internal daemon error"),
								null
							)
						} else if (!res.writableEnded) {
							res.end()
						}
					})
				})
				server.once("error", (err) => {
					resume(Effect.fail(err))
				})
				server.listen(config.port, "127.0.0.1", () => {
					const address = server.address()
					const boundPort = isAddressInfo(address) ? address.port : config.port
					resume(Effect.succeed({ server, port: boundPort, activeStreamFibers }))
				})

				return Effect.sync(() => {
					server.close()
					server.closeAllConnections()
				})
			}
		),
		({ server, activeStreamFibers }) =>
			Effect.gen(function* () {
				const closeDone = new Promise<void>((resolve) => {
					server.close(() => {
						resolve()
					})
				})
				const fibers = Array.from(activeStreamFibers)
				activeStreamFibers.clear()
				yield* Effect.forEach(fibers, (f) => Fiber.interrupt(f), {
					concurrency: "unbounded",
					discard: true
				})
				server.closeAllConnections()
				yield* Effect.promise(() => closeDone)
			})
	).pipe(Effect.map(({ port }) => ({ port })))
