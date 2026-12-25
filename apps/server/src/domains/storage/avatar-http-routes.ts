import {
	type Auth,
	type AuthUserActor,
	isActorCurrentlyBanned,
	normalizeOrigin
} from "@ahademy/auth"
import { Effect, Option, Result, Schema, Semaphore, Stream } from "effect"
import type { HttpServerRequest } from "effect/http"
import { isValidHttpHeaderName } from "../admin/current-auth-actor"
import {
	AVATAR_IMMUTABLE_CACHE_CONTROL,
	AVATAR_MAX_BYTES,
	type AvatarValidationError,
	parseAvatarPublicPath,
	type R2AvatarStorageApi
} from "./r2-avatar-storage"

const AVATAR_READ_PREFIX = "/api/avatars/"
const AVATAR_READ_ROOT = "/api/avatars"
const AVATAR_PROFILE_PATH = "/api/profile/avatar"
const MULTIPART_OVERHEAD_BYTES = 64 * 1024
const AVATAR_CSP_HEADER = "default-src 'none'; sandbox"
const CORS_ALLOW_METHODS = "GET, POST, PUT, DELETE, OPTIONS"
const CORS_ALLOW_HEADERS = "content-type, authorization"

const RAW_UPLOAD_MEDIA_TYPES = new Set([
	"image/png",
	"image/jpeg",
	"image/webp",
	"application/octet-stream"
])

const AvatarErrorResponseSchema = Schema.Struct({
	error: Schema.String
})

const AvatarUploadResponseSchema = Schema.Struct({
	avatarUrl: Schema.String,
	contentType: Schema.String,
	byteLength: Schema.Number
})

const AvatarDeleteResponseSchema = Schema.Struct({
	avatarUrl: Schema.Null
})

const UpdateUserImagePayloadSchema = Schema.Struct({
	image: Schema.NullOr(Schema.String)
})

const BetterAuthErrorBodySchema = Schema.Struct({
	message: Schema.optional(Schema.String),
	error: Schema.optional(Schema.String)
})

const encodeAvatarErrorJson = Schema.encodeSync(
	Schema.fromJsonString(AvatarErrorResponseSchema)
)
const encodeAvatarUploadJson = Schema.encodeSync(
	Schema.fromJsonString(AvatarUploadResponseSchema)
)
const encodeAvatarDeleteJson = Schema.encodeSync(
	Schema.fromJsonString(AvatarDeleteResponseSchema)
)
const encodeUpdateUserImageJson = Schema.encodeSync(
	Schema.fromJsonString(UpdateUserImagePayloadSchema)
)
const decodeBetterAuthErrorBody = Schema.decodeUnknownEffect(
	Schema.fromJsonString(BetterAuthErrorBodySchema)
)

export class AvatarBodyReadError extends Schema.TaggedError<AvatarBodyReadError>()(
	"AvatarBodyReadError",
	{
		code: Schema.Literals(["PAYLOAD_TOO_LARGE", "BODY_READ_FAILED"]),
		message: Schema.String
	}
) {}

export interface AvatarAuthBridge {
	readonly resolveSessionActor: (
		headers: Headers
	) => Effect.Effect<Option.Option<AuthUserActor>>
	readonly updateUserImage: (
		actor: AuthUserActor,
		headers: Headers,
		nextImage: string | null,
		validatedOrigin: string
	) => Effect.Effect<Response>
}

export interface AvatarHttpRouteContext {
	readonly method: string
	readonly url: URL
	readonly headers: Headers
	readonly readBodyBytes: (
		maxBytes: number
	) => Effect.Effect<Uint8Array, AvatarBodyReadError>
	readonly betterAuthOrigin: string
	readonly trustedOrigins: ReadonlySet<string>
	readonly matchedOrigin: string | undefined
	readonly avatarStorage: R2AvatarStorageApi | undefined
	readonly withAuthBridge: <A, E>(
		run: (bridge: AvatarAuthBridge) => Effect.Effect<A, E>
	) => Effect.Effect<A, E>
}

export const isAvatarHttpRoutePath = (pathname: string): boolean =>
	pathname === AVATAR_PROFILE_PATH ||
	pathname === AVATAR_READ_ROOT ||
	pathname.startsWith(AVATAR_READ_PREFIX)

const mergeVaryOriginHeader = (
	existingVary: string | null | undefined
): string => {
	if (
		existingVary === null ||
		existingVary === undefined ||
		existingVary.trim().length === 0
	) {
		return "Origin"
	}
	const hasOriginVary = existingVary
		.split(",")
		.some((token) => token.trim().toLowerCase() === "origin")
	return hasOriginVary ? existingVary : `${existingVary}, Origin`
}

const applyCorsHeaders = (
	target: Headers,
	matchedOrigin: string | undefined
): void => {
	if (matchedOrigin === undefined) {
		return
	}
	target.set("Access-Control-Allow-Origin", matchedOrigin)
	target.set("Access-Control-Allow-Credentials", "true")
	target.set("Access-Control-Allow-Methods", CORS_ALLOW_METHODS)
	target.set("Access-Control-Allow-Headers", CORS_ALLOW_HEADERS)
	target.set("Vary", mergeVaryOriginHeader(target.get("vary")))
}

const copySetCookieHeaders = (source: Headers, target: Headers): void => {
	for (const cookie of source.getSetCookie()) {
		target.append("set-cookie", cookie)
	}
}

const buildJsonResponse = (
	jsonBody: string,
	status: number,
	matchedOrigin: string | undefined,
	extraHeaders?: Readonly<Record<string, string>> | undefined,
	setCookieSource?: Headers | undefined
): Response => {
	const headers = new Headers()
	headers.set("content-type", "application/json; charset=utf-8")
	headers.set("cache-control", "no-store")
	if (extraHeaders !== undefined) {
		for (const [key, value] of Object.entries(extraHeaders)) {
			if (isValidHttpHeaderName(key)) {
				headers.set(key, value)
			}
		}
	}
	if (setCookieSource !== undefined) {
		copySetCookieHeaders(setCookieSource, headers)
	}
	applyCorsHeaders(headers, matchedOrigin)
	return new Response(jsonBody, {
		status,
		headers
	})
}

const buildErrorResponse = (
	message: string,
	status: number,
	matchedOrigin: string | undefined,
	extraHeaders?: Readonly<Record<string, string>> | undefined,
	setCookieSource?: Headers | undefined
): Response =>
	buildJsonResponse(
		encodeAvatarErrorJson({ error: message }),
		status,
		matchedOrigin,
		extraHeaders,
		setCookieSource
	)

const toFreshArrayBuffer = (bytes: Uint8Array): ArrayBuffer => {
	const copy = new Uint8Array(bytes.byteLength)
	copy.set(bytes)
	return copy.buffer
}

const concatUint8Arrays = (
	chunks: ReadonlyArray<Uint8Array>,
	totalLength: number
): Uint8Array => {
	const merged = new Uint8Array(totalLength)
	let offset = 0
	for (const chunk of chunks) {
		merged.set(chunk, offset)
		offset += chunk.byteLength
	}
	return merged
}

export const readWebRequestBodyBytesWithLimit = (
	request: Request,
	maxBytes: number
): Effect.Effect<Uint8Array, AvatarBodyReadError> =>
	Effect.gen(function* () {
		const bodyStream = request.body
		if (bodyStream === null) {
			return new Uint8Array(0)
		}
		const reader = bodyStream.getReader()
		const chunks: Array<Uint8Array> = []
		let totalBytes = 0
		return yield* Effect.gen(function* () {
			while (true) {
				const nextChunk = yield* Effect.tryPromise({
					try: () => reader.read(),
					catch: (cause) =>
						new AvatarBodyReadError({
							code: "BODY_READ_FAILED",
							message: `Failed to read avatar request body: ${String(cause)}`
						})
				})
				if (nextChunk.done) {
					break
				}
				const chunk = nextChunk.value
				totalBytes += chunk.byteLength
				if (totalBytes > maxBytes) {
					yield* Effect.tryPromise({
						try: () => reader.cancel(),
						catch: (cause) => cause
					}).pipe(
						Effect.catch((cancelError) =>
							Effect.logWarning(
								`Failed to cancel oversized avatar stream: ${String(cancelError)}`
							)
						)
					)
					return yield* new AvatarBodyReadError({
						code: "PAYLOAD_TOO_LARGE",
						message: "Avatar upload payload exceeds maximum allowed size."
					})
				}
				chunks.push(chunk)
			}
			return concatUint8Arrays(chunks, totalBytes)
		}).pipe(
			Effect.ensuring(
				Effect.try(() => {
					reader.releaseLock()
				}).pipe(
					Effect.catch((releaseError) =>
						Effect.logDebug(
							`Avatar reader.releaseLock failed: ${String(releaseError)}`
						)
					)
				)
			)
		)
	})

export const readServerRequestBodyBytesWithLimit = (
	serverRequest: HttpServerRequest.HttpServerRequest,
	maxBytes: number
): Effect.Effect<Uint8Array, AvatarBodyReadError> => {
	if (serverRequest.source instanceof Request) {
		return readWebRequestBodyBytesWithLimit(serverRequest.source, maxBytes)
	}
	return Effect.gen(function* () {
		const chunks: Array<Uint8Array> = []
		let totalBytes = 0
		yield* Stream.runForEach(serverRequest.stream, (chunk) => {
			totalBytes += chunk.byteLength
			if (totalBytes > maxBytes) {
				return Effect.fail(
					new AvatarBodyReadError({
						code: "PAYLOAD_TOO_LARGE",
						message: "Avatar upload payload exceeds maximum allowed size."
					})
				)
			}
			chunks.push(chunk)
			return Effect.void
		}).pipe(
			Effect.catch((error) => {
				if (error instanceof AvatarBodyReadError) {
					return Effect.fail(error)
				}
				return Effect.fail(
					new AvatarBodyReadError({
						code: "BODY_READ_FAILED",
						message: `Failed to read avatar request body: ${String(error)}`
					})
				)
			})
		)
		return concatUint8Arrays(chunks, totalBytes)
	})
}

const parseOpaqueEtagTag = (rawToken: string): string | null => {
	const trimmed = rawToken.trim()
	const body = trimmed.startsWith('W/"') ? trimmed.slice(2) : trimmed
	if (body.length < 2 || !body.startsWith('"') || !body.endsWith('"')) {
		return null
	}
	return body
}

const splitIfNoneMatchList = (header: string): ReadonlyArray<string> => {
	const tokens: Array<string> = []
	let start = 0
	let inQuotes = false
	for (let i = 0; i < header.length; i += 1) {
		const ch = header[i]
		if (ch === '"') {
			inQuotes = !inQuotes
		} else if (ch === "," && !inQuotes) {
			tokens.push(header.slice(start, i))
			start = i + 1
		}
	}
	tokens.push(header.slice(start))
	return tokens
}

const matchesIfNoneMatch = (
	ifNoneMatchHeader: string | null,
	currentEtag: string
): boolean => {
	if (ifNoneMatchHeader === null || ifNoneMatchHeader.trim().length === 0) {
		return false
	}
	const normalizedCurrent = parseOpaqueEtagTag(currentEtag)
	for (const candidate of splitIfNoneMatchList(ifNoneMatchHeader)) {
		const trimmed = candidate.trim()
		if (trimmed === "*") {
			return true
		}
		const parsedCandidate = parseOpaqueEtagTag(trimmed)
		if (
			normalizedCurrent !== null &&
			parsedCandidate !== null &&
			parsedCandidate === normalizedCurrent
		) {
			return true
		}
	}
	return false
}

const validateMutationOriginGuard = (
	headers: Headers,
	trustedOrigins: ReadonlySet<string>,
	betterAuthOrigin: string
): Result.Result<string, string> => {
	const allowedOrigins = new Set<string>([...trustedOrigins, betterAuthOrigin])
	const rawOriginHeader = headers.get("origin")?.trim()
	const hasExplicitOrigin =
		rawOriginHeader !== undefined && rawOriginHeader.length > 0
	const normalizedOrigin = normalizeOrigin(rawOriginHeader)
	const isTrustedOrigin =
		normalizedOrigin !== undefined && allowedOrigins.has(normalizedOrigin)

	if (hasExplicitOrigin && !isTrustedOrigin) {
		return Result.fail("Untrusted request origin.")
	}

	const secFetchSite = headers.get("sec-fetch-site")?.trim().toLowerCase()
	if (secFetchSite === "cross-site" && !isTrustedOrigin) {
		return Result.fail("Cross-site avatar mutations are not allowed.")
	}

	const cookieHeader = headers.get("cookie")
	const hasCookie = cookieHeader !== null && cookieHeader.trim().length > 0
	if (hasCookie) {
		if (isTrustedOrigin) {
			return Result.succeed(normalizedOrigin)
		}
		const refererOrigin = normalizeOrigin(headers.get("referer") ?? undefined)
		if (refererOrigin !== undefined && allowedOrigins.has(refererOrigin)) {
			return Result.succeed(refererOrigin)
		}
		return Result.fail(
			"Missing or untrusted origin for cookie-authenticated request."
		)
	}

	return Result.succeed(
		isTrustedOrigin ? normalizedOrigin : betterAuthOrigin
	)
}

const statusForAvatarValidationError = (
	error: AvatarValidationError
): number => {
	if (error.code === "PAYLOAD_TOO_LARGE") {
		return 413
	}
	if (error.code === "UNSUPPORTED_MEDIA_TYPE") {
		return 415
	}
	return 400
}

const readBetterAuthErrorMessage = (response: Response): Effect.Effect<string> =>
	Effect.gen(function* () {
		const rawTextOpt = yield* Effect.tryPromise(() => response.text()).pipe(
			Effect.option
		)
		if (Option.isNone(rawTextOpt) || rawTextOpt.value.trim().length === 0) {
			return "Failed to update profile avatar."
		}
		const decodedOpt = yield* decodeBetterAuthErrorBody(rawTextOpt.value).pipe(
			Effect.option
		)
		if (Option.isSome(decodedOpt)) {
			const parsedMessage = decodedOpt.value.message ?? decodedOpt.value.error
			if (parsedMessage !== undefined && parsedMessage.trim().length > 0) {
				return parsedMessage
			}
		}
		return "Failed to update profile avatar."
	})

const readUploadedAvatarBytes = (
	headers: Headers,
	readBodyBytes: AvatarHttpRouteContext["readBodyBytes"],
	matchedOrigin: string | undefined
): Effect.Effect<Result.Result<Uint8Array, Response>> =>
	Effect.gen(function* () {
		const rawContentType = headers.get("content-type") ?? ""
		const mediaType = rawContentType.split(";")[0]?.trim().toLowerCase() ?? ""
		const isRawUpload = RAW_UPLOAD_MEDIA_TYPES.has(mediaType)
		const isMultipartUpload = mediaType === "multipart/form-data"

		if (!isRawUpload && !isMultipartUpload) {
			return Result.fail(
				buildErrorResponse(
					"Unsupported Content-Type. Upload PNG, JPEG, WebP, or multipart/form-data.",
					415,
					matchedOrigin
				)
			)
		}

		const maxBodyBytes = isMultipartUpload
			? AVATAR_MAX_BYTES + MULTIPART_OVERHEAD_BYTES
			: AVATAR_MAX_BYTES

		const rawContentLength = headers.get("content-length")?.trim()
		if (rawContentLength !== undefined && /^\d+$/.test(rawContentLength)) {
			const declaredBytes = Number(rawContentLength)
			if (Number.isFinite(declaredBytes) && declaredBytes > maxBodyBytes) {
				return Result.fail(
					buildErrorResponse(
						"Avatar upload payload exceeds the 2 MiB limit.",
						413,
						matchedOrigin
					)
				)
			}
		}

		const bodyResult = yield* readBodyBytes(maxBodyBytes).pipe(Effect.result)
		if (Result.isFailure(bodyResult)) {
			const readError = bodyResult.failure
			return Result.fail(
				buildErrorResponse(
					readError.message,
					readError.code === "PAYLOAD_TOO_LARGE" ? 413 : 400,
					matchedOrigin
				)
			)
		}

		if (isRawUpload) {
			return Result.succeed(bodyResult.success)
		}

		const multipartResponse = new Response(
			toFreshArrayBuffer(bodyResult.success),
			{
				headers: {
					"content-type": rawContentType
				}
			}
		)
		const formDataOpt = yield* Effect.tryPromise(() =>
			multipartResponse.formData()
		).pipe(Effect.option)
		if (Option.isNone(formDataOpt)) {
			return Result.fail(
				buildErrorResponse(
					"Invalid multipart form-data payload.",
					400,
					matchedOrigin
				)
			)
		}

		const fileField =
			formDataOpt.value.get("file") ?? formDataOpt.value.get("avatar")
		if (fileField === null || !(fileField instanceof Blob)) {
			return Result.fail(
				buildErrorResponse(
					"Missing avatar file field ('file' or 'avatar').",
					400,
					matchedOrigin
				)
			)
		}
		if (fileField.size > AVATAR_MAX_BYTES) {
			return Result.fail(
				buildErrorResponse(
					"Avatar upload payload exceeds the 2 MiB limit.",
					413,
					matchedOrigin
				)
			)
		}

		const fileBufferOpt = yield* Effect.tryPromise(() =>
			fileField.arrayBuffer()
		).pipe(Effect.option)
		if (Option.isNone(fileBufferOpt)) {
			return Result.fail(
				buildErrorResponse(
					"Failed to read uploaded multipart avatar file.",
					400,
					matchedOrigin
				)
			)
		}

		return Result.succeed(new Uint8Array(fileBufferOpt.value))
	})

const handleAvatarReadRoute = (
	context: AvatarHttpRouteContext
): Effect.Effect<Response> =>
	Effect.gen(function* () {
		if (context.method !== "GET" && context.method !== "HEAD") {
			return buildErrorResponse(
				"Method not allowed",
				405,
				context.matchedOrigin,
				{ Allow: "GET, HEAD, OPTIONS" }
			)
		}

		const locationOpt = parseAvatarPublicPath(context.url.pathname)
		if (Option.isNone(locationOpt)) {
			return buildErrorResponse(
				"Avatar not found",
				404,
				context.matchedOrigin
			)
		}

		if (context.avatarStorage === undefined) {
			return buildErrorResponse(
				"Avatar storage is unavailable",
				503,
				context.matchedOrigin
			)
		}

		const readResult = yield* context.avatarStorage
			.readAvatar(locationOpt.value.userId, locationOpt.value.fileName)
			.pipe(Effect.result)

		if (Result.isFailure(readResult)) {
			if (readResult.failure._tag === "AvatarNotFoundError") {
				return buildErrorResponse(
					"Avatar not found",
					404,
					context.matchedOrigin
				)
			}
			yield* Effect.logWarning(
				`Avatar read failed for ${locationOpt.value.r2Key}: ${readResult.failure.message}`
			)
			return buildErrorResponse(
				"Avatar storage is unavailable",
				503,
				context.matchedOrigin
			)
		}

		const stored = readResult.success
		const headers = new Headers()
		headers.set("ETag", stored.etag)
		headers.set("Cache-Control", AVATAR_IMMUTABLE_CACHE_CONTROL)
		headers.set("X-Content-Type-Options", "nosniff")
		headers.set("Content-Security-Policy", AVATAR_CSP_HEADER)
		headers.set("Cross-Origin-Resource-Policy", "cross-origin")
		headers.set("Content-Disposition", "inline")
		headers.set("Vary", mergeVaryOriginHeader(headers.get("vary")))
		applyCorsHeaders(headers, context.matchedOrigin)

		if (matchesIfNoneMatch(context.headers.get("if-none-match"), stored.etag)) {
			return new Response(null, {
				status: 304,
				headers
			})
		}

		headers.set("Content-Type", stored.contentType)
		headers.set("Content-Length", String(stored.byteLength))

		return new Response(
			context.method === "HEAD" ? null : toFreshArrayBuffer(stored.bytes),
			{
				status: 200,
				headers
			}
		)
	})

const userAvatarMutationLocks = new Map<
	string,
	{ readonly semaphore: Semaphore.Semaphore; activeCount: number }
>()

const withUserAvatarMutationLock = <A, E, R>(
	userId: string,
	effect: Effect.Effect<A, E, R>
): Effect.Effect<A, E, R> =>
	Effect.suspend(() => {
		let entry = userAvatarMutationLocks.get(userId)
		if (entry === undefined) {
			entry = { semaphore: Semaphore.makeUnsafe(1), activeCount: 0 }
			userAvatarMutationLocks.set(userId, entry)
		}
		entry.activeCount += 1
		const lockEntry = entry
		return lockEntry.semaphore.withPermits(1)(effect).pipe(
			Effect.ensuring(
				Effect.sync(() => {
					lockEntry.activeCount -= 1
					if (
						lockEntry.activeCount <= 0 &&
						userAvatarMutationLocks.get(userId) === lockEntry
					) {
						userAvatarMutationLocks.delete(userId)
					}
				})
			)
		)
	})

const handleAvatarUploadRoute = (
	context: AvatarHttpRouteContext
): Effect.Effect<Response> =>
	Effect.gen(function* () {
		const originGuardResult = validateMutationOriginGuard(
			context.headers,
			context.trustedOrigins,
			context.betterAuthOrigin
		)
		if (Result.isFailure(originGuardResult)) {
			return buildErrorResponse(
				originGuardResult.failure,
				403,
				context.matchedOrigin
			)
		}
		const validatedOrigin = originGuardResult.success

		return yield* context.withAuthBridge((bridge) =>
			Effect.gen(function* () {
				const initialActorOpt = yield* bridge.resolveSessionActor(context.headers)
				if (Option.isNone(initialActorOpt)) {
					return buildErrorResponse(
						"Authentication required",
						401,
						context.matchedOrigin
					)
				}
				const initialActor = initialActorOpt.value
				if (isActorCurrentlyBanned(initialActor)) {
					return buildErrorResponse(
						initialActor.banReason ?? "Account is banned",
						403,
						context.matchedOrigin
					)
				}

				const payloadResult = yield* readUploadedAvatarBytes(
					context.headers,
					context.readBodyBytes,
					context.matchedOrigin
				)
				if (Result.isFailure(payloadResult)) {
					return payloadResult.failure
				}
				const rawBytes = payloadResult.success

				const avatarStorage = context.avatarStorage
				if (avatarStorage === undefined) {
					return buildErrorResponse(
						"Avatar storage is unavailable",
						503,
						context.matchedOrigin
					)
				}

				return yield* withUserAvatarMutationLock(
					initialActor.id,
					Effect.gen(function* () {
						const actorOpt = yield* bridge.resolveSessionActor(context.headers)
						if (Option.isNone(actorOpt)) {
							return buildErrorResponse(
								"Authentication required",
								401,
								context.matchedOrigin
							)
						}
						const actor = actorOpt.value
						if (isActorCurrentlyBanned(actor)) {
							return buildErrorResponse(
								actor.banReason ?? "Account is banned",
								403,
								context.matchedOrigin
							)
						}

						const uploadResult = yield* avatarStorage
							.uploadAvatar(actor.id, rawBytes)
							.pipe(Effect.result)
						if (Result.isFailure(uploadResult)) {
							const uploadError = uploadResult.failure
							if (uploadError._tag === "AvatarValidationError") {
								return buildErrorResponse(
									uploadError.message,
									statusForAvatarValidationError(uploadError),
									context.matchedOrigin
								)
							}
							yield* Effect.logWarning(
								`Avatar upload storage error for user ${actor.id}: ${uploadError.message}`
							)
							return buildErrorResponse(
								"Avatar storage is unavailable",
								503,
								context.matchedOrigin
							)
						}
						const uploaded = uploadResult.success

						const updateResponse = yield* bridge.updateUserImage(
							actor,
							context.headers,
							uploaded.publicPath,
							validatedOrigin
						)
						if (!updateResponse.ok) {
							let committedDespiteError = false
							let safeToRollbackR2 = updateResponse.status < 500
							if (updateResponse.status >= 500) {
								const verifiedActorOpt = yield* bridge.resolveSessionActor(
									context.headers
								)
								if (Option.isSome(verifiedActorOpt)) {
									if (verifiedActorOpt.value.image === uploaded.publicPath) {
										committedDespiteError = true
									} else {
										safeToRollbackR2 = true
									}
								}
							}
							if (!committedDespiteError) {
								if (safeToRollbackR2) {
									yield* avatarStorage
										.deleteAvatar(actor.id, uploaded.fileName)
										.pipe(
											Effect.catch((rollbackError) =>
												Effect.logWarning(
													`Failed to roll back avatar ${uploaded.r2Key} after update-user failure: ${String(rollbackError)}`
												)
											)
										)
								}
								const errorMessage =
									yield* readBetterAuthErrorMessage(updateResponse)
								const status =
									updateResponse.status >= 400 ? updateResponse.status : 502
								return buildErrorResponse(
									errorMessage,
									status,
									context.matchedOrigin,
									undefined,
									updateResponse.headers
								)
							}
						}

						const previousAvatarOpt = parseAvatarPublicPath(actor.image)
						if (
							Option.isSome(previousAvatarOpt) &&
							previousAvatarOpt.value.userId === actor.id &&
							previousAvatarOpt.value.fileName !== uploaded.fileName
						) {
							yield* avatarStorage
								.deleteAvatar(
									previousAvatarOpt.value.userId,
									previousAvatarOpt.value.fileName
								)
								.pipe(
									Effect.catch((cleanupError) =>
										Effect.logWarning(
											`Best-effort delete of previous avatar ${previousAvatarOpt.value.r2Key} failed: ${String(cleanupError)}`
										)
									)
								)
						}

						return buildJsonResponse(
							encodeAvatarUploadJson({
								avatarUrl: uploaded.publicPath,
								contentType: uploaded.contentType,
								byteLength: uploaded.byteLength
							}),
							200,
							context.matchedOrigin,
							undefined,
							updateResponse.headers
						)
					})
				)
			})
		)
	})

const handleAvatarDeleteRoute = (
	context: AvatarHttpRouteContext
): Effect.Effect<Response> =>
	Effect.gen(function* () {
		const originGuardResult = validateMutationOriginGuard(
			context.headers,
			context.trustedOrigins,
			context.betterAuthOrigin
		)
		if (Result.isFailure(originGuardResult)) {
			return buildErrorResponse(
				originGuardResult.failure,
				403,
				context.matchedOrigin
			)
		}
		const validatedOrigin = originGuardResult.success

		return yield* context.withAuthBridge((bridge) =>
			Effect.gen(function* () {
				const initialActorOpt = yield* bridge.resolveSessionActor(context.headers)
				if (Option.isNone(initialActorOpt)) {
					return buildErrorResponse(
						"Authentication required",
						401,
						context.matchedOrigin
					)
				}
				const initialActor = initialActorOpt.value
				if (isActorCurrentlyBanned(initialActor)) {
					return buildErrorResponse(
						initialActor.banReason ?? "Account is banned",
						403,
						context.matchedOrigin
					)
				}

				return yield* withUserAvatarMutationLock(
					initialActor.id,
					Effect.gen(function* () {
						const actorOpt = yield* bridge.resolveSessionActor(context.headers)
						if (Option.isNone(actorOpt)) {
							return buildErrorResponse(
								"Authentication required",
								401,
								context.matchedOrigin
							)
						}
						const actor = actorOpt.value
						if (isActorCurrentlyBanned(actor)) {
							return buildErrorResponse(
								actor.banReason ?? "Account is banned",
								403,
								context.matchedOrigin
							)
						}

						const updateResponse = yield* bridge.updateUserImage(
							actor,
							context.headers,
							null,
							validatedOrigin
						)
						if (!updateResponse.ok) {
							const errorMessage =
								yield* readBetterAuthErrorMessage(updateResponse)
							const status =
								updateResponse.status >= 400 ? updateResponse.status : 502
							return buildErrorResponse(
								errorMessage,
								status,
								context.matchedOrigin,
								undefined,
								updateResponse.headers
							)
						}

						const previousAvatarOpt = parseAvatarPublicPath(actor.image)
						if (
							Option.isSome(previousAvatarOpt) &&
							previousAvatarOpt.value.userId === actor.id
						) {
							if (context.avatarStorage !== undefined) {
								yield* context.avatarStorage
									.deleteAvatar(
										previousAvatarOpt.value.userId,
										previousAvatarOpt.value.fileName
									)
									.pipe(
										Effect.catch((cleanupError) =>
											Effect.logWarning(
												`Best-effort delete of removed avatar ${previousAvatarOpt.value.r2Key} failed: ${String(cleanupError)}`
											)
										)
									)
							} else {
								yield* Effect.logWarning(
									`Skipped deleting removed avatar ${previousAvatarOpt.value.r2Key}: avatar storage is unavailable.`
								)
							}
						}

						return buildJsonResponse(
							encodeAvatarDeleteJson({
								avatarUrl: null
							}),
							200,
							context.matchedOrigin,
							undefined,
							updateResponse.headers
						)
					})
				)
			})
		)
	})

export const makeBetterAuthUpdateUserImage =
	(auth: Auth, betterAuthOrigin: string) =>
	(
		_actor: AuthUserActor,
		incomingHeaders: Headers,
		nextImage: string | null,
		validatedOrigin: string
	): Effect.Effect<Response> =>
		Effect.gen(function* () {
			const forwardHeaders = new Headers()
			forwardHeaders.set("content-type", "application/json")
			const cookie = incomingHeaders.get("cookie")
			if (cookie !== null && cookie.trim().length > 0) {
				forwardHeaders.set("cookie", cookie)
			}
			const authorization = incomingHeaders.get("authorization")
			if (authorization !== null && authorization.trim().length > 0) {
				forwardHeaders.set("authorization", authorization)
			}
			const effectiveOrigin =
				validatedOrigin.trim().length > 0 ? validatedOrigin : betterAuthOrigin
			forwardHeaders.set("origin", effectiveOrigin)

			const updateUrl = `${betterAuthOrigin}/api/auth/update-user`
			const body = encodeUpdateUserImageJson({ image: nextImage })

			return yield* Effect.tryPromise({
				try: () =>
					auth.handler(
						new Request(updateUrl, {
							method: "POST",
							headers: forwardHeaders,
							body
						})
					),
				catch: (cause) => cause
			}).pipe(
				Effect.catch((cause) =>
					Effect.logWarning(
						`Better Auth update-user request failed: ${String(cause)}`
					).pipe(
						Effect.map(() =>
							buildErrorResponse(
								"Failed to update profile avatar.",
								502,
								undefined
							)
						)
					)
				)
			)
		})

export const tryHandleAvatarHttpRoute = (
	context: AvatarHttpRouteContext
): Effect.Effect<Option.Option<Response>> => {
	const pathname = context.url.pathname
	if (
		pathname === AVATAR_READ_ROOT ||
		pathname.startsWith(AVATAR_READ_PREFIX)
	) {
		return handleAvatarReadRoute(context).pipe(Effect.map(Option.some))
	}

	if (pathname === AVATAR_PROFILE_PATH) {
		if (context.method === "POST") {
			return handleAvatarUploadRoute(context).pipe(Effect.map(Option.some))
		}
		if (context.method === "DELETE") {
			return handleAvatarDeleteRoute(context).pipe(Effect.map(Option.some))
		}
		return Effect.succeed(
			Option.some(
				buildErrorResponse(
					"Method not allowed",
					405,
					context.matchedOrigin,
					{ Allow: "POST, DELETE, OPTIONS" }
				)
			)
		)
	}

	return Effect.succeed(Option.none())
}
