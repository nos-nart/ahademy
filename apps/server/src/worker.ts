import {
	assertProductionAuthSecret,
	type AuthConfig,
	AuthPgDatabase,
	type AuthUserActor,
	DEVELOPMENT_FALLBACK_AUTH_SECRET,
	isActorCurrentlyBanned,
	isAuthPathAllowedWhileBanned,
	MailService,
	type MailTransportConfig,
	makeAuth,
	makeAuthPgDatabaseLayer,
	makeMailServiceLayer,
	parseTrustedOrigins,
	resolveAuthSessionFromHeaders,
	resolveSocialProviders,
	resolveWebOrigin,
	type SendMailOptions
} from "@ahademy/auth"
import {
	type AhademyDrizzleDatabase,
	DatabaseClient,
	DrizzleScheduleRepositoryLive,
	makeDatabaseClientLayer
} from "@ahademy/database"
import {
	AhademyRpcs,
	type CommunityAnalogyId,
	type CommunityAnalogyRecord,
	type ExamId,
	type ForumThread,
	type MockExam,
	type ThreadId,
	type UserId
} from "@ahademy/domain"
import {
	normalizeOptionalNonEmptyString,
	parseOptionalEnvBoolean,
	parseOptionalEnvInt,
	ServerEnv,
	ServerEnvLive
} from "@ahademy/env/server"
import { Effect, Exit, Layer, Option, Result, Schema, Scope } from "effect"
import { HttpRouter, HttpServer, HttpServerRequest, HttpServerResponse } from "effect/http"
import { RpcSerialization, RpcServer } from "effect/rpc"
import { AdminRpcHandlersLive } from "./domains/admin/admin-store"
import {
	isValidHttpHeaderName,
	makeRpcSessionAuthLayer,
	RpcSessionAuth,
	toWebHeadersFromRpcHeaders
} from "./domains/admin/current-auth-actor"
import {
	makeDrizzleAndR2CurriculumAdminLayers,
	makeSharedCurriculumAndAdminStoreLayers
} from "./domains/admin/curriculum-admin-layers"
import { CommunityRpcHandlersLive } from "./domains/community/community-store"
import { makeInMemoryCommunityStoreLayer } from "./domains/community/in-memory-community-store"
import { CurriculumRpcHandlersLive } from "./domains/curriculum/curriculum-store"
import { ExamRpcHandlersLive } from "./domains/exam/exam-store"
import {
	makeDrizzleAndR2ExamAndProgressLayer,
	makeInMemoryExamAndProgressLayer
} from "./domains/exam/in-memory-exam-progress-layer"
import {
	LinkPreviewRpcHandlersLive,
	makeLinkPreviewServiceLayer
} from "./domains/link-preview/link-preview-service"
import { ProgressRpcHandlersLive } from "./domains/progress/progress-store"
import { BackedScheduleStoreLive } from "./domains/schedule/backed-schedule-store"
import { makeInMemoryScheduleStoreLayer } from "./domains/schedule/in-memory-schedule-store"
import { ScheduleRpcHandlersLive } from "./domains/schedule/schedule-store"
import {
	type AvatarAuthBridge,
	isAvatarHttpRoutePath,
	makeBetterAuthUpdateUserImage,
	readServerRequestBodyBytesWithLimit,
	readWebRequestBodyBytesWithLimit,
	tryHandleAvatarHttpRoute
} from "./domains/storage/avatar-http-routes"
import { makeR2AvatarStorage } from "./domains/storage/r2-avatar-storage"
import {
	makeInMemoryR2Bucket,
	type R2BucketLike,
	type R2ObjectBodyLike,
	type R2PutOptionsLike,
	type R2PutValueLike,
	toDefinedR2HttpMetadata
} from "./domains/storage/r2-pack-reader"
import { paraglideMiddleware } from "./paraglide/server"

export interface AhademyRpcPersistenceOptions {
	readonly databaseClient?: AhademyDrizzleDatabase | undefined
	readonly r2Bucket?: R2BucketLike | undefined
	readonly linkPreviewFetchImpl?: typeof fetch | undefined
	readonly sharedUsersMap?: Map<UserId, AuthUserActor> | undefined
}

export interface AhademyWorkerOptions extends AhademyRpcPersistenceOptions {
	readonly authConfig?: AuthConfig | undefined
	readonly databaseUrl?: string | undefined
	readonly databaseMaxConnections?: number | undefined
	readonly mailConfig?: MailTransportConfig | undefined
	readonly mailLayer?: Layer.Layer<MailService> | undefined
	readonly resolveSessionActor?:
		| ((headers: Headers) => Effect.Effect<Option.Option<AuthUserActor>>)
		| undefined
	readonly updateSessionUserImage?:
		| ((
				actor: AuthUserActor,
				headers: Headers,
				nextImage: string | null
		  ) => Effect.Effect<Response>)
		| undefined
}

const DEFAULT_WORKER_AUTH_CONFIG: AuthConfig = {
	BETTER_AUTH_URL: "http://localhost:3000",
	BETTER_AUTH_SECRET: DEVELOPMENT_FALLBACK_AUTH_SECRET,
	CORS_ORIGIN: "http://localhost:3001,http://localhost:5173",
	NODE_ENV: "development"
}

const DEFAULT_UNAUTHENTICATED_SESSION_AUTH_LAYER = makeRpcSessionAuthLayer(() =>
	Effect.succeed(Option.none())
)

export const HealthHttpRouteLayer = HttpRouter.add(
	"GET",
	"/health",
	HttpServerResponse.json({
		status: "ok",
		service: "@ahademy/server"
	})
)

const mergeActorWithBanOverlay = (
	actor: AuthUserActor,
	tracked: AuthUserActor | undefined
): AuthUserActor => {
	if (tracked === undefined) {
		return actor
	}
	const upstreamActiveBan = isActorCurrentlyBanned(actor)
	const trackedActiveBan = isActorCurrentlyBanned(tracked)

	if (upstreamActiveBan) {
		if (!trackedActiveBan) {
			return actor
		}
		const upstreamPermanent = actor.banExpires == null
		const trackedPermanent = tracked.banExpires == null
		const { banReason: _actorBanReason, banExpires: _actorBanExpires, ...restActor } = actor
		const nextBanReason = tracked.banReason ?? actor.banReason
		if (upstreamPermanent || trackedPermanent) {
			return {
				...restActor,
				banned: true,
				...(nextBanReason !== undefined ? { banReason: nextBanReason } : {})
			}
		}
		const actorExpiryMs =
			actor.banExpires instanceof Date ? actor.banExpires.getTime() : 0
		const trackedExpiryMs =
			tracked.banExpires instanceof Date ? tracked.banExpires.getTime() : 0
		const nextBanExpires =
			trackedExpiryMs >= actorExpiryMs ? tracked.banExpires : actor.banExpires
		return {
			...restActor,
			banned: true,
			...(nextBanReason !== undefined ? { banReason: nextBanReason } : {}),
			...(nextBanExpires !== undefined ? { banExpires: nextBanExpires } : {})
		}
	}

	if (trackedActiveBan) {
		const { banReason: _actorBanReason, banExpires: _actorBanExpires, ...restActor } = actor
		const nextBanReason = tracked.banReason ?? actor.banReason
		return {
			...restActor,
			banned: true,
			...(nextBanReason !== undefined ? { banReason: nextBanReason } : {}),
			...(tracked.banExpires !== undefined ? { banExpires: tracked.banExpires } : {})
		}
	}

	if (tracked.banned === false) {
		const { banReason: _actorBanReason, banExpires: _actorBanExpires, ...restActor } = actor
		return {
			...restActor,
			banned: false
		}
	}

	return actor
}

const hasSessionCredentialHeaders = (headers: Headers): boolean => {
	const cookieHeader = headers.get("cookie")
	const authHeader = headers.get("authorization")
	return (
		(cookieHeader !== null && cookieHeader.trim().length > 0) ||
		(authHeader !== null && authHeader.trim().length > 0)
	)
}

export const makeDefaultRpcHandlersLayer = (
	sessionAuthLayer: Layer.Layer<RpcSessionAuth> = DEFAULT_UNAUTHENTICATED_SESSION_AUTH_LAYER,
	persistence?: AhademyRpcPersistenceOptions | undefined
) =>
	Layer.unwrap(
		Effect.sync(() => {
			const sharedExamsMap = new Map<ExamId, MockExam>()
			const sharedExamUpdatedAtById = new Map<ExamId, number>()
			const sharedUsersMap = persistence?.sharedUsersMap ?? new Map<UserId, AuthUserActor>()
			const sharedThreadsMap = new Map<ThreadId, ForumThread>()
			const sharedAnalogiesMap = new Map<CommunityAnalogyId, CommunityAnalogyRecord>()
			const useInMemoryBanOverlay = persistence?.databaseClient === undefined
			const databaseClientLayer =
				persistence?.databaseClient !== undefined
					? Layer.succeed(DatabaseClient, persistence.databaseClient)
					: undefined
			const sharedCurriculumAdminStoreLayer =
				databaseClientLayer !== undefined && persistence?.r2Bucket !== undefined
					? makeDrizzleAndR2CurriculumAdminLayers(persistence.r2Bucket, {
							sharedExamsMap,
							sharedExamUpdatedAtById,
							sharedUsersMap,
							sharedThreadsMap,
							sharedAnalogiesMap
						}).pipe(Layer.provide(databaseClientLayer))
					: makeSharedCurriculumAndAdminStoreLayers({
							db: persistence?.databaseClient,
							sharedExamsMap,
							sharedExamUpdatedAtById,
							sharedUsersMap,
							sharedThreadsMap,
							sharedAnalogiesMap
						})
			const effectiveSessionAuthLayer = Layer.effect(
				RpcSessionAuth,
				Effect.gen(function* () {
					const upstream = yield* RpcSessionAuth
					return RpcSessionAuth.of({
						resolveSessionActor: (headers) =>
							upstream.resolveSessionActor(headers).pipe(
								Effect.map(
									Option.map((actor) =>
										useInMemoryBanOverlay
											? mergeActorWithBanOverlay(actor, sharedUsersMap.get(actor.id))
											: actor
									)
								)
							)
					})
				})
			).pipe(Layer.provide(sessionAuthLayer))
			const curriculumDepsLayer = Layer.merge(
				sharedCurriculumAdminStoreLayer,
				effectiveSessionAuthLayer
			)
			const curriculumLayer = CurriculumRpcHandlersLive.pipe(Layer.provide(curriculumDepsLayer))
			const examAndProgressStoreLayer =
				databaseClientLayer !== undefined && persistence?.r2Bucket !== undefined
					? makeDrizzleAndR2ExamAndProgressLayer(persistence.r2Bucket, {
							sharedExamsMap,
							sharedExamUpdatedAtById,
							sharedUsersMap
						}).pipe(Layer.provide(databaseClientLayer))
					: makeInMemoryExamAndProgressLayer({
							sharedExamsMap,
							sharedExamUpdatedAtById,
							sharedUsersMap
						})
			const examAndProgressDepsLayer = Layer.merge(
				examAndProgressStoreLayer,
				effectiveSessionAuthLayer
			)
			const examLayer = ExamRpcHandlersLive.pipe(Layer.provide(examAndProgressDepsLayer))
			const progressLayer = ProgressRpcHandlersLive.pipe(Layer.provide(examAndProgressDepsLayer))
			const communityDepsLayer = Layer.merge(
				makeInMemoryCommunityStoreLayer({
					sharedUsersMap,
					sharedThreadsMap,
					sharedAnalogiesMap
				}),
				effectiveSessionAuthLayer
			)
			const communityLayer = CommunityRpcHandlersLive.pipe(Layer.provide(communityDepsLayer))
			const adminDepsLayer = Layer.merge(sharedCurriculumAdminStoreLayer, effectiveSessionAuthLayer)
			const adminLayer = AdminRpcHandlersLive.pipe(Layer.provide(adminDepsLayer))
			const scheduleStoreLayer =
				databaseClientLayer !== undefined
					? (() => {
							const configuredScheduleRepoLayer = DrizzleScheduleRepositoryLive.pipe(
								Layer.provide(databaseClientLayer)
							)
							return BackedScheduleStoreLive.pipe(Layer.provide(configuredScheduleRepoLayer))
						})()
					: makeInMemoryScheduleStoreLayer()
			const scheduleDepsLayer = Layer.merge(scheduleStoreLayer, effectiveSessionAuthLayer)
			const scheduleLayer = ScheduleRpcHandlersLive.pipe(Layer.provide(scheduleDepsLayer))
			const linkPreviewServiceLayer = makeLinkPreviewServiceLayer(
				persistence?.linkPreviewFetchImpl !== undefined
					? { fetchImpl: persistence.linkPreviewFetchImpl }
					: undefined
			)
			const linkPreviewDepsLayer = Layer.merge(linkPreviewServiceLayer, effectiveSessionAuthLayer)
			const linkPreviewLayer = LinkPreviewRpcHandlersLive.pipe(Layer.provide(linkPreviewDepsLayer))

			return Layer.mergeAll(
				curriculumLayer,
				examLayer,
				progressLayer,
				communityLayer,
				adminLayer,
				scheduleLayer,
				linkPreviewLayer
			)
		})
	)

export const makeAhademyRpcRouterLayer = (handlersLayer = makeDefaultRpcHandlersLayer()) =>
	Layer.mergeAll(
		HealthHttpRouteLayer,
		RpcServer.layerHttp({
			group: AhademyRpcs,
			path: "/rpc",
			protocol: "http"
		}).pipe(Layer.provide([handlersLayer, RpcSerialization.layerNdjson]))
	).pipe(Layer.provide(HttpServer.layerServices))

export interface AhademyWorkerHandler {
	readonly fetch: (request: Request) => Promise<Response>
	readonly dispose: () => Promise<void>
}

const AuthProvidersResponseSchema = Schema.Struct({
	google: Schema.Boolean,
	magicLink: Schema.Boolean,
	devMailPreview: Schema.Boolean
})

const DevMagicLinkPreviewResponseSchema = Schema.Struct({
	messageId: Schema.String,
	previewUrl: Schema.NullOr(Schema.String),
	sentAtIso: Schema.String
})

const AuthRouteErrorResponseSchema = Schema.Struct({
	error: Schema.String
})

const encodeAuthProvidersJson = Schema.encodeSync(
	Schema.fromJsonString(AuthProvidersResponseSchema)
)
const encodeDevMagicLinkPreviewJson = Schema.encodeSync(
	Schema.fromJsonString(DevMagicLinkPreviewResponseSchema)
)
const encodeAuthRouteErrorJson = Schema.encodeSync(
	Schema.fromJsonString(AuthRouteErrorResponseSchema)
)

const RpcNdjsonHeaderPairSchema = Schema.Tuple([Schema.String, Schema.String])
const decodeRpcNdjsonHeaderPairOption = Schema.decodeUnknownOption(
	RpcNdjsonHeaderPairSchema
)
const decodeRpcNdjsonHeadersArrayOption = Schema.decodeUnknownOption(
	Schema.Array(Schema.Unknown)
)

const RpcNdjsonGenericObjectSchema = Schema.Record(
	Schema.String,
	Schema.Unknown
)
const RpcNdjsonLineSchema = Schema.Union([
	RpcNdjsonGenericObjectSchema,
	Schema.Array(RpcNdjsonGenericObjectSchema)
])

const decodeRpcNdjsonLineOption = Schema.decodeUnknownOption(
	Schema.fromJsonString(RpcNdjsonLineSchema)
)
const encodeRpcNdjsonLineSync = Schema.encodeSync(
	Schema.fromJsonString(RpcNdjsonLineSchema)
)

const RPC_PROTECTED_TRANSPORT_HEADERS = new Set([
	"cookie",
	"authorization"
])

const isRpcRequestPathname = (pathname: string): boolean => {
	const withoutMatrix = pathname.split(";")[0] ?? pathname
	const collapsed = withoutMatrix.replace(/\/+/g, "/")
	const normalized =
		collapsed.length > 1 ? collapsed.replace(/\/+$/, "") : collapsed
	return normalized.toLowerCase() === "/rpc"
}

const isAllowedRpcContentType = (rawContentType: string | null): boolean => {
	if (rawContentType === null) {
		return false
	}
	const mediaType = rawContentType.split(";")[0]?.trim().toLowerCase() ?? ""
	return (
		mediaType === "application/x-ndjson" ||
		mediaType === "application/ndjson" ||
		mediaType === "application/json"
	)
}

const validateRpcCsrfBoundary = (
	method: string,
	pathname: string,
	headers: Headers,
	trustedOrigins: ReadonlySet<string>,
	betterAuthOrigin: string
): { readonly status: 403 | 415; readonly error: string } | undefined => {
	if (
		!isRpcRequestPathname(pathname) ||
		method === "GET" ||
		method === "HEAD" ||
		method === "OPTIONS"
	) {
		return undefined
	}
	const rawOrigin = headers.get("origin")?.trim()
	const hasOrigin = rawOrigin !== undefined && rawOrigin.length > 0
	const isTrustedOrigin =
		hasOrigin &&
		(trustedOrigins.has(rawOrigin) || rawOrigin === betterAuthOrigin)
	if (hasOrigin && !isTrustedOrigin) {
		return { status: 403, error: "Untrusted RPC origin" }
	}
	const secFetchSite = headers.get("sec-fetch-site")?.trim().toLowerCase()
	if (secFetchSite === "cross-site" && !isTrustedOrigin) {
		return { status: 403, error: "Cross-site RPC request blocked" }
	}
	if (!isAllowedRpcContentType(headers.get("content-type"))) {
		return { status: 415, error: "Unsupported RPC Content-Type" }
	}
	return undefined
}

interface SanitizedRpcEnvelopeResult {
	readonly envelope: typeof RpcNdjsonGenericObjectSchema.Type
	readonly changed: boolean
}

const sanitizeRpcEnvelopeObject = (
	envelope: typeof RpcNdjsonGenericObjectSchema.Type
): SanitizedRpcEnvelopeResult => {
	if (!Object.hasOwn(envelope, "headers")) {
		return { envelope, changed: false }
	}
	const rawHeadersOpt = decodeRpcNdjsonHeadersArrayOption(envelope.headers)
	if (Option.isNone(rawHeadersOpt)) {
		return {
			envelope: { ...envelope, headers: [] },
			changed: true
		}
	}
	const rawHeaders = rawHeadersOpt.value
	if (rawHeaders.length === 0) {
		return { envelope, changed: false }
	}
	const filtered: Array<readonly [string, string]> = []
	for (const entry of rawHeaders) {
		const pairOpt = decodeRpcNdjsonHeaderPairOption(entry)
		if (Option.isNone(pairOpt)) {
			continue
		}
		const [name, val] = pairOpt.value
		const lower = name.trim().toLowerCase()
		if (
			!RPC_PROTECTED_TRANSPORT_HEADERS.has(lower) &&
			isValidHttpHeaderName(name) &&
			!/[\r\n\0]/.test(val)
		) {
			filtered.push([name, val])
		}
	}
	if (filtered.length === rawHeaders.length) {
		return { envelope, changed: false }
	}
	return {
		envelope: { ...envelope, headers: filtered },
		changed: true
	}
}

const isRpcEnvelopeArray = (
	value:
		| typeof RpcNdjsonGenericObjectSchema.Type
		| ReadonlyArray<typeof RpcNdjsonGenericObjectSchema.Type>
): value is ReadonlyArray<typeof RpcNdjsonGenericObjectSchema.Type> =>
	Array.isArray(value)

const sanitizeRpcNdjsonBody = (rawBody: string): string => {
	if (rawBody.trim().length === 0) {
		return rawBody
	}
	const lines = rawBody.split("\n")
	let changed = false
	const nextLines = lines.map((line) => {
		if (line.trim().length === 0) {
			return line
		}
		const decodedOpt = decodeRpcNdjsonLineOption(line)
		if (Option.isNone(decodedOpt)) {
			return line
		}
		const decoded = decodedOpt.value
		if (isRpcEnvelopeArray(decoded)) {
			let arrChanged = false
			const sanitizedItems = decoded.map((item) => {
				const res = sanitizeRpcEnvelopeObject(item)
				if (res.changed) {
					arrChanged = true
				}
				return res.envelope
			})
			if (!arrChanged) {
				return line
			}
			changed = true
			return encodeRpcNdjsonLineSync(sanitizedItems)
		}
		const res = sanitizeRpcEnvelopeObject(decoded)
		if (!res.changed) {
			return line
		}
		changed = true
		return encodeRpcNdjsonLineSync(res.envelope)
	})
	return changed ? nextLines.join("\n") : rawBody
}

const jsonTextResponse = (jsonBody: string, status = 200): Response =>
	new Response(jsonBody, {
		status,
		headers: {
			"content-type": "application/json; charset=utf-8",
			"cache-control": "no-store"
		}
	})

const isNonEmptyString = (value: string | undefined): value is string =>
	value !== undefined && value.trim().length > 0

const cloneHeadersPreservingSetCookie = (source: Headers): Headers => {
	const nextHeaders = new Headers()
	for (const cookie of source.getSetCookie()) {
		nextHeaders.append("set-cookie", cookie)
	}
	source.forEach((value, key) => {
		if (key.toLowerCase() !== "set-cookie" && isValidHttpHeaderName(key)) {
			nextHeaders.set(key, value)
		}
	})
	return nextHeaders
}

const CORS_ALLOW_METHODS = "GET, POST, PUT, DELETE, OPTIONS"
const CORS_ALLOW_HEADERS = "content-type, authorization"

const mergeVaryOriginHeader = (existingVary: string | null | undefined): string => {
	if (existingVary === null || existingVary === undefined || existingVary.trim().length === 0) {
		return "Origin"
	}
	const hasOriginVary = existingVary
		.split(",")
		.some((token) => token.trim().toLowerCase() === "origin")
	return hasOriginVary ? existingVary : `${existingVary}, Origin`
}

const applyCorsHeaders = (target: Headers, matchedOrigin: string): void => {
	target.set("Access-Control-Allow-Origin", matchedOrigin)
	target.set("Access-Control-Allow-Credentials", "true")
	target.set("Access-Control-Allow-Methods", CORS_ALLOW_METHODS)
	target.set("Access-Control-Allow-Headers", CORS_ALLOW_HEADERS)
	target.set("Vary", mergeVaryOriginHeader(target.get("vary")))
}

const toMailMessage = (mailOptions: SendMailOptions) => {
	const baseMessage = {
		to: mailOptions.to,
		subject: mailOptions.subject,
		html: mailOptions.html,
		...(mailOptions.text !== undefined ? { text: mailOptions.text } : {})
	}
	return mailOptions.from !== undefined ? { ...baseMessage, from: mailOptions.from } : baseMessage
}

const attachCorsHeaders = (response: Response, matchedOrigin: string | undefined): Response => {
	if (matchedOrigin === undefined) {
		return response
	}
	const nextHeaders = cloneHeadersPreservingSetCookie(response.headers)
	applyCorsHeaders(nextHeaders, matchedOrigin)
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers: nextHeaders
	})
}

const isApiAuthPath = (pathname: string): boolean =>
	pathname === "/api/auth" || pathname.startsWith("/api/auth/")

const parseUrlOption = (input: string, base?: string | undefined): Option.Option<URL> =>
	Effect.runSync(
		Effect.try(() => (base !== undefined ? new URL(input, base) : new URL(input))).pipe(
			Effect.option
		)
	)

const hasHostSpoofPrefix = (rawUrl: string): boolean => {
	if (rawUrl.startsWith("//") || rawUrl.startsWith("/\\")) {
		return true
	}
	if (!/^https?:\/\//i.test(rawUrl)) {
		return false
	}
	const parsedOpt = parseUrlOption(rawUrl)
	if (Option.isNone(parsedOpt)) {
		return false
	}
	const rawPathname = parsedOpt.value.pathname
	return rawPathname.startsWith("//") || rawPathname.startsWith("/\\")
}

const parseServerRequestUrl = (rawUrl: string, publicOrigin: string): Option.Option<URL> => {
	const safeBaseOpt = parseUrlOption(publicOrigin)
	if (Option.isNone(safeBaseOpt)) {
		return Option.none()
	}
	const safeUrl = new URL(safeBaseOpt.value.origin)
	if (/^https?:\/\//i.test(rawUrl)) {
		const parsedOpt = parseUrlOption(rawUrl)
		if (Option.isNone(parsedOpt)) {
			return Option.none()
		}
		const parsed = parsedOpt.value
		const collapsedPathname = parsed.pathname.startsWith("//")
			? `/${parsed.pathname.replace(/^\/+/, "")}`
			: parsed.pathname
		safeUrl.pathname = collapsedPathname
		safeUrl.search = parsed.search
		safeUrl.hash = parsed.hash
		return Option.some(safeUrl)
	}
	const normalizedInput = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`
	if (normalizedInput.startsWith("//") || normalizedInput.startsWith("/\\")) {
		const collapsed = `/${normalizedInput.replace(/^[/\\]+/, "")}`
		const parsedOpt = parseUrlOption(collapsed, safeUrl.origin)
		if (Option.isNone(parsedOpt)) {
			return Option.none()
		}
		return Option.some(parsedOpt.value.origin === safeUrl.origin ? parsedOpt.value : safeUrl)
	}
	const parsedOpt = parseUrlOption(normalizedInput, safeUrl.origin)
	if (Option.isNone(parsedOpt)) {
		return Option.none()
	}
	return Option.some(parsedOpt.value.origin === safeUrl.origin ? parsedOpt.value : safeUrl)
}

const buildCorsPreflightResponse = (matchedOrigin: string | undefined): Response => {
	const preflightHeaders = new Headers()
	preflightHeaders.set("Vary", "Origin")
	if (matchedOrigin !== undefined) {
		applyCorsHeaders(preflightHeaders, matchedOrigin)
	}
	return new Response(null, {
		status: 204,
		headers: preflightHeaders
	})
}

const buildAuthProvidersResponse = (
	hasGoogle: boolean,
	devMailPreview: boolean,
	matchedOrigin: string | undefined
): Response =>
	attachCorsHeaders(
		jsonTextResponse(
			encodeAuthProvidersJson({
				google: hasGoogle,
				magicLink: true,
				devMailPreview
			})
		),
		matchedOrigin
	)

const handleDevMagicLinkPreviewRequest = async (
	url: URL,
	matchedOrigin: string | undefined,
	isDevelopment: boolean,
	getLatestDevPreview?: (email: string) => Effect.Effect<
		Option.Option<{
			readonly messageId: string
			readonly previewUrl?: string | undefined
			readonly sentAtIso: string
		}>
	>
): Promise<Response> => {
	if (!isDevelopment || getLatestDevPreview === undefined) {
		return attachCorsHeaders(
			jsonTextResponse(encodeAuthRouteErrorJson({ error: "Not found" }), 404),
			matchedOrigin
		)
	}
	const emailParam = url.searchParams.get("email")?.trim() ?? ""
	if (emailParam.length === 0) {
		return attachCorsHeaders(
			jsonTextResponse(
				encodeAuthRouteErrorJson({
					error: "Missing email query parameter"
				}),
				400
			),
			matchedOrigin
		)
	}
	const previewOpt = await Effect.runPromise(getLatestDevPreview(emailParam))
	if (Option.isNone(previewOpt)) {
		return attachCorsHeaders(
			jsonTextResponse(
				encodeAuthRouteErrorJson({
					error: "No development email preview found for this address"
				}),
				404
			),
			matchedOrigin
		)
	}
	return attachCorsHeaders(
		jsonTextResponse(
			encodeDevMagicLinkPreviewJson({
				messageId: previewOpt.value.messageId,
				previewUrl: previewOpt.value.previewUrl ?? null,
				sentAtIso: previewOpt.value.sentAtIso
			})
		),
		matchedOrigin
	)
}

const isSafeRelativeRedirectLocation = (value: string): boolean => {
	if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
		return false
	}
	for (let index = 0; index < value.length; index += 1) {
		const code = value.charCodeAt(index)
		if (code <= 31 || code === 127) {
			return false
		}
	}
	return true
}

export const rewriteAuthRedirectResponseForOrigins = (
	response: Response,
	betterAuthOrigin: string,
	webOrigin: string
): Response => {
	if (betterAuthOrigin === webOrigin || response.status < 300 || response.status >= 400) {
		return response
	}
	const location = response.headers.get("location")
	if (location === null) {
		return response
	}
	let relativeTarget: string | undefined
	if (isSafeRelativeRedirectLocation(location)) {
		relativeTarget = location
	} else {
		const parsedLocationOpt = Effect.runSync(
			Effect.try(() => new URL(location)).pipe(Effect.option)
		)
		if (Option.isSome(parsedLocationOpt) && parsedLocationOpt.value.origin === betterAuthOrigin) {
			const parsed = parsedLocationOpt.value
			const candidateRelativeTarget = `${parsed.pathname}${parsed.search}${parsed.hash}` || "/"
			if (isSafeRelativeRedirectLocation(candidateRelativeTarget)) {
				relativeTarget = candidateRelativeTarget
			}
		}
	}
	if (
		relativeTarget === undefined ||
		relativeTarget === "/api/auth" ||
		relativeTarget.startsWith("/api/auth/") ||
		relativeTarget.startsWith("/api/auth?")
	) {
		return response
	}
	const nextHeaders = cloneHeadersPreservingSetCookie(response.headers)
	nextHeaders.set("location", `${webOrigin}${relativeTarget}`)
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers: nextHeaders
	})
}

export const makeAhademyWorkerHandler = (
	options: AhademyWorkerOptions = {}
): AhademyWorkerHandler => {
	const baseAuthConfig = options.authConfig ?? DEFAULT_WORKER_AUTH_CONFIG
	assertProductionAuthSecret(baseAuthConfig.NODE_ENV, baseAuthConfig.BETTER_AUTH_SECRET)
	const workerScope = Effect.runSync(Scope.make())

	const setup = Effect.runSync(
		Effect.gen(function* () {
			const effectiveMailLayer =
				options.mailLayer ??
				makeMailServiceLayer(
					options.mailConfig ?? {
						NODE_ENV: baseAuthConfig.NODE_ENV,
						EMAIL_FROM: baseAuthConfig.EMAIL_FROM
					}
				)
			const mailServices = yield* Layer.buildWithScope(effectiveMailLayer, workerScope)
			const mailer = yield* Effect.gen(function* () {
				return yield* MailService
			}).pipe(Effect.provide(mailServices))

			let drizzleDb = baseAuthConfig.drizzleDb
			if (drizzleDb === undefined && isNonEmptyString(options.databaseUrl)) {
				const dbServices = yield* Layer.buildWithScope(
					makeAuthPgDatabaseLayer(
						options.databaseUrl,
						options.databaseMaxConnections !== undefined
							? { max: options.databaseMaxConnections }
							: undefined
					),
					workerScope
				)
				drizzleDb = yield* Effect.gen(function* () {
					return yield* AuthPgDatabase
				}).pipe(Effect.provide(dbServices))
			}

			const sendMail =
				baseAuthConfig.sendMail ??
				(async (mailOptions) => {
					await Effect.runPromise(mailer.sendMail(toMailMessage(mailOptions)))
				})

			const effectiveAuthConfig: AuthConfig = {
				...baseAuthConfig,
				drizzleDb,
				sendMail
			}
			const auth = makeAuth(effectiveAuthConfig)
			const socialProviders = resolveSocialProviders(effectiveAuthConfig)
			const isDevelopment = effectiveAuthConfig.NODE_ENV === "development"
			const betterAuthOrigin = new URL(effectiveAuthConfig.BETTER_AUTH_URL).origin
			const webOrigin = new URL(resolveWebOrigin(effectiveAuthConfig)).origin
			const trustedOrigins = new Set(
				parseTrustedOrigins(effectiveAuthConfig.CORS_ORIGIN, effectiveAuthConfig.WEB_ORIGIN)
			)

			const rewriteAuthRedirectResponse = (response: Response): Response =>
				rewriteAuthRedirectResponseForOrigins(response, betterAuthOrigin, webOrigin)

			const sharedUsersMap = options.sharedUsersMap ?? new Map<UserId, AuthUserActor>()
			const useInMemoryBanOverlay = options.databaseClient === undefined

			const resolveActor =
				options.resolveSessionActor ??
				((headers: Headers) =>
					resolveAuthSessionFromHeaders(auth, headers, effectiveAuthConfig.BETTER_AUTH_URL).pipe(
						Effect.map(Option.map((record) => record.user))
					))

			const resolveEffectiveActor = (
				headers: Headers
			): Effect.Effect<Option.Option<AuthUserActor>> =>
				resolveActor(headers).pipe(
					Effect.map(
						Option.map((actor) =>
							useInMemoryBanOverlay
								? mergeActorWithBanOverlay(actor, sharedUsersMap.get(actor.id))
								: actor
						)
					)
				)

			const effectiveAvatarBucket =
				options.r2Bucket ??
				(effectiveAuthConfig.NODE_ENV !== "production" ? makeInMemoryR2Bucket() : undefined)
			const avatarStorage =
				effectiveAvatarBucket !== undefined
					? makeR2AvatarStorage(effectiveAvatarBucket)
					: undefined
			const defaultUpdateUserImage = makeBetterAuthUpdateUserImage(auth, betterAuthOrigin)
			const customUpdateSessionUserImage = options.updateSessionUserImage
			const avatarAuthBridge: AvatarAuthBridge = {
				resolveSessionActor: resolveEffectiveActor,
				updateUserImage:
					customUpdateSessionUserImage !== undefined
						? (actor, headers, nextImage) =>
								customUpdateSessionUserImage(actor, headers, nextImage)
						: defaultUpdateUserImage
			}

			const rpcWebHandler = HttpRouter.toWebHandler(
				makeAhademyRpcRouterLayer(
					makeDefaultRpcHandlersLayer(makeRpcSessionAuthLayer(resolveActor), {
						databaseClient: options.databaseClient,
						r2Bucket: options.r2Bucket,
						linkPreviewFetchImpl: options.linkPreviewFetchImpl,
						sharedUsersMap
					})
				),
				{
					disableLogger: true
				}
			)

			return {
				auth,
				mailer,
				socialProviders,
				isDevelopment,
				betterAuthOrigin,
				trustedOrigins,
				rewriteAuthRedirectResponse,
				resolveEffectiveActor,
				avatarStorage,
				avatarAuthBridge,
				rpcWebHandler
			}
		}).pipe(Effect.onError(() => Scope.close(workerScope, Exit.void)))
	)

	const {
		auth,
		mailer,
		socialProviders,
		isDevelopment,
		betterAuthOrigin,
		trustedOrigins,
		rewriteAuthRedirectResponse,
		resolveEffectiveActor,
		avatarStorage,
		avatarAuthBridge,
		rpcWebHandler
	} = setup

	return {
		fetch: async (request: Request): Promise<Response> => {
			const rawOrigin = request.headers.get("origin")?.trim()
			const matchedOrigin =
				rawOrigin !== undefined && trustedOrigins.has(rawOrigin) ? rawOrigin : undefined

			if (request.method === "OPTIONS") {
				return buildCorsPreflightResponse(matchedOrigin)
			}

			if (hasHostSpoofPrefix(request.url)) {
				return attachCorsHeaders(
					jsonTextResponse(encodeAuthRouteErrorJson({ error: "Invalid request URL" }), 400),
					matchedOrigin
				)
			}

			const parsedUrlOpt = parseServerRequestUrl(request.url, betterAuthOrigin)
			if (Option.isNone(parsedUrlOpt)) {
				return attachCorsHeaders(
					jsonTextResponse(encodeAuthRouteErrorJson({ error: "Invalid request URL" }), 400),
					matchedOrigin
				)
			}
			const url = parsedUrlOpt.value
			const normalizedRequest =
				url.toString() === request.url ? request : new Request(url.toString(), request)

			if (normalizedRequest.method === "GET" && url.pathname === "/api/auth/providers") {
				return buildAuthProvidersResponse(
					socialProviders?.google !== undefined,
					isDevelopment,
					matchedOrigin
				)
			}

			if (
				normalizedRequest.method === "GET" &&
				url.pathname === "/api/auth/dev/magic-link-preview"
			) {
				return handleDevMagicLinkPreviewRequest(url, matchedOrigin, isDevelopment, (email) =>
					mailer.getLatestDevPreview(email)
				)
			}

			if (isAvatarHttpRoutePath(url.pathname)) {
				const avatarResponseOpt = await Effect.runPromise(
					tryHandleAvatarHttpRoute({
						method: normalizedRequest.method,
						url,
						headers: normalizedRequest.headers,
						readBodyBytes: (maxBytes) =>
							readWebRequestBodyBytesWithLimit(normalizedRequest, maxBytes),
						betterAuthOrigin,
						trustedOrigins,
						matchedOrigin,
						avatarStorage,
						withAuthBridge: (run) => run(avatarAuthBridge)
					})
				)
				if (Option.isSome(avatarResponseOpt)) {
					return avatarResponseOpt.value
				}
			}

			if (isApiAuthPath(url.pathname)) {
				if (
					!isAuthPathAllowedWhileBanned(url.pathname) &&
					hasSessionCredentialHeaders(normalizedRequest.headers)
				) {
					const actorOpt = await Effect.runPromise(
						resolveEffectiveActor(normalizedRequest.headers)
					)
					if (Option.isSome(actorOpt) && isActorCurrentlyBanned(actorOpt.value)) {
						return attachCorsHeaders(
							jsonTextResponse(
								encodeAuthRouteErrorJson({ error: "User account is banned" }),
								403
							),
							matchedOrigin
						)
					}
				}
				const authResponse = await auth.handler(normalizedRequest)
				return attachCorsHeaders(rewriteAuthRedirectResponse(authResponse), matchedOrigin)
			}

			const rpcBoundaryErr = validateRpcCsrfBoundary(
				normalizedRequest.method,
				url.pathname,
				normalizedRequest.headers,
				trustedOrigins,
				betterAuthOrigin
			)
			if (rpcBoundaryErr !== undefined) {
				return attachCorsHeaders(
					jsonTextResponse(
						encodeAuthRouteErrorJson({ error: rpcBoundaryErr.error }),
						rpcBoundaryErr.status
					),
					matchedOrigin
				)
			}

			let rpcRequest = normalizedRequest
			if (
				isRpcRequestPathname(url.pathname) &&
				normalizedRequest.method === "POST"
			) {
				const rawBody = await normalizedRequest.text()
				const sanitizedBody = sanitizeRpcNdjsonBody(rawBody)
				rpcRequest = new Request(normalizedRequest.url, {
					method: normalizedRequest.method,
					headers: normalizedRequest.headers,
					body: sanitizedBody
				})
			}

			const rpcResponse = await rpcWebHandler.handler(rpcRequest)
			return attachCorsHeaders(rpcResponse, matchedOrigin)
		},
		dispose: async () => {
			await Effect.runPromise(
				Effect.promise(() => rpcWebHandler.dispose()).pipe(
					Effect.ensuring(Scope.close(workerScope, Exit.void))
				)
			)
		}
	}
}

export interface AhademyEdgeRuntimeOptions extends AhademyRpcPersistenceOptions {
	readonly getPublicUrl: Effect.Effect<string>
	readonly getDatabaseUrl: Effect.Effect<string>
	readonly getBetterAuthSecret: Effect.Effect<string>
	readonly mailConfig: MailTransportConfig
	readonly extraCorsOrigins?: ReadonlyArray<string> | undefined
	readonly socialCredentials?:
		| Pick<
				AuthConfig,
				| "GOOGLE_CLIENT_ID"
				| "GOOGLE_CLIENT_SECRET"
				| "FACEBOOK_CLIENT_ID"
				| "FACEBOOK_CLIENT_SECRET"
		  >
		| undefined
}

const buildEdgeAuthConfig = (
	publicOrigin: string,
	secret: string,
	options: AhademyEdgeRuntimeOptions
): AuthConfig => {
	assertProductionAuthSecret("production", secret)
	const corsOrigins = [publicOrigin, ...(options.extraCorsOrigins ?? [])]
		.map((origin) => origin.trim())
		.filter((origin) => origin.length > 0)
	return {
		BETTER_AUTH_URL: publicOrigin,
		BETTER_AUTH_SECRET: secret,
		CORS_ORIGIN: corsOrigins.join(","),
		WEB_ORIGIN: publicOrigin,
		NODE_ENV: "production",
		GOOGLE_CLIENT_ID: options.socialCredentials?.GOOGLE_CLIENT_ID,
		GOOGLE_CLIENT_SECRET: options.socialCredentials?.GOOGLE_CLIENT_SECRET,
		FACEBOOK_CLIENT_ID: options.socialCredentials?.FACEBOOK_CLIENT_ID,
		FACEBOOK_CLIENT_SECRET: options.socialCredentials?.FACEBOOK_CLIENT_SECRET,
		EMAIL_FROM: options.mailConfig.EMAIL_FROM
	}
}

const applyCorsToServerResponse = (
	response: HttpServerResponse.HttpServerResponse,
	matchedOrigin: string | undefined
): HttpServerResponse.HttpServerResponse => {
	if (matchedOrigin === undefined) {
		return response
	}
	return HttpServerResponse.setHeaders(response, {
		"access-control-allow-origin": matchedOrigin,
		"access-control-allow-credentials": "true",
		"access-control-allow-methods": CORS_ALLOW_METHODS,
		"access-control-allow-headers": CORS_ALLOW_HEADERS,
		vary: mergeVaryOriginHeader(response.headers["vary"])
	})
}

const toWebHeadersFromServerRequestHeaders = (
	rawHeaders: HttpServerRequest.HttpServerRequest["headers"]
): Headers => toWebHeadersFromRpcHeaders(rawHeaders)

const toWebRequestFromServerRequest = (
	serverRequest: HttpServerRequest.HttpServerRequest,
	targetUrl: string
) =>
	Effect.gen(function* () {
		const headers = toWebHeadersFromServerRequestHeaders(serverRequest.headers)
		if (serverRequest.method === "GET" || serverRequest.method === "HEAD") {
			return new Request(targetUrl, {
				method: serverRequest.method,
				headers
			})
		}
		const body = yield* serverRequest.arrayBuffer
		return new Request(targetUrl, {
			method: serverRequest.method,
			headers,
			...(body.byteLength > 0 ? { body } : {})
		})
	})

const withEdgeRequestAuth = <A, E>(
	databaseUrl: string,
	authConfig: AuthConfig,
	sendMail: NonNullable<AuthConfig["sendMail"]>,
	use: (auth: ReturnType<typeof makeAuth>) => Effect.Effect<A, E>
): Effect.Effect<A, E> =>
	Effect.gen(function* () {
		const drizzleDb = yield* AuthPgDatabase
		const auth = makeAuth({ ...authConfig, drizzleDb, sendMail })
		return yield* use(auth)
	}).pipe(Effect.provide(makeAuthPgDatabaseLayer(databaseUrl, { max: 1 })))

export const createAhademyEdgeFetchEffect = (options: AhademyEdgeRuntimeOptions) => {
	const sendMail: NonNullable<AuthConfig["sendMail"]> = async (mailOptions) => {
		const message = toMailMessage(mailOptions)
		await Effect.runPromise(
			Effect.gen(function* () {
				const mailer = yield* MailService
				return yield* mailer.sendMail(message)
			}).pipe(Effect.provide(makeMailServiceLayer(options.mailConfig)))
		)
	}

	const sharedUsersMap = options.sharedUsersMap ?? new Map<UserId, AuthUserActor>()
	const useInMemoryBanOverlay = options.databaseClient === undefined

	const resolveSessionActor = (headers: Headers): Effect.Effect<Option.Option<AuthUserActor>> =>
		Effect.gen(function* () {
			if (!hasSessionCredentialHeaders(headers)) {
				return Option.none<AuthUserActor>()
			}
			const [publicUrl, databaseUrl, secret] = yield* Effect.all([
				options.getPublicUrl,
				options.getDatabaseUrl,
				options.getBetterAuthSecret
			])
			const publicOrigin = new URL(publicUrl).origin
			const authConfig = buildEdgeAuthConfig(publicOrigin, secret, options)
			return yield* withEdgeRequestAuth(databaseUrl, authConfig, sendMail, (auth) =>
				resolveAuthSessionFromHeaders(auth, headers, authConfig.BETTER_AUTH_URL).pipe(
					Effect.map(Option.map((record) => record.user))
				)
			)
		})

	const edgeAvatarStorage =
		options.r2Bucket !== undefined ? makeR2AvatarStorage(options.r2Bucket) : undefined

	return Effect.gen(function* () {
		// Attach the stateless RPC router to the caller's Scope so worker shutdown
		// releases RpcServer fibers cleanly without detached leaks.
		const rpcRouterHttpEffect = yield* HttpRouter.toHttpEffect(
			makeAhademyRpcRouterLayer(
				makeDefaultRpcHandlersLayer(makeRpcSessionAuthLayer(resolveSessionActor), {
					databaseClient: options.databaseClient,
					r2Bucket: options.r2Bucket,
					linkPreviewFetchImpl: options.linkPreviewFetchImpl,
					sharedUsersMap
				})
			)
		)

		return Effect.gen(function* () {
			const serverRequest = yield* HttpServerRequest.HttpServerRequest
			const publicUrl = yield* options.getPublicUrl
			const publicOrigin = new URL(publicUrl).origin
			const secret = yield* options.getBetterAuthSecret
			const authConfig = buildEdgeAuthConfig(publicOrigin, secret, options)
			const socialProviders = resolveSocialProviders(authConfig)
			const trustedOrigins = new Set(
				parseTrustedOrigins(authConfig.CORS_ORIGIN, authConfig.WEB_ORIGIN)
			)
			const rawOrigin = serverRequest.headers["origin"]?.trim()
			const matchedOrigin =
				rawOrigin !== undefined && trustedOrigins.has(rawOrigin) ? rawOrigin : undefined

			if (serverRequest.method === "OPTIONS") {
				return HttpServerResponse.fromWeb(buildCorsPreflightResponse(matchedOrigin))
			}

			if (hasHostSpoofPrefix(serverRequest.url)) {
				return HttpServerResponse.fromWeb(
					attachCorsHeaders(
						jsonTextResponse(encodeAuthRouteErrorJson({ error: "Not found" }), 404),
						matchedOrigin
					)
				)
			}

			const parsedUrlOpt = parseServerRequestUrl(serverRequest.url, publicOrigin)
			if (Option.isNone(parsedUrlOpt)) {
				return HttpServerResponse.fromWeb(
					attachCorsHeaders(
						jsonTextResponse(encodeAuthRouteErrorJson({ error: "Invalid request URL" }), 400),
						matchedOrigin
					)
				)
			}
			const parsedUrl = parsedUrlOpt.value
			if (serverRequest.method === "GET" && parsedUrl.pathname === "/api/auth/providers") {
				return HttpServerResponse.fromWeb(
					buildAuthProvidersResponse(socialProviders?.google !== undefined, false, matchedOrigin)
				)
			}

			if (
				serverRequest.method === "GET" &&
				parsedUrl.pathname === "/api/auth/dev/magic-link-preview"
			) {
				return HttpServerResponse.fromWeb(
					yield* Effect.promise(() =>
						handleDevMagicLinkPreviewRequest(parsedUrl, matchedOrigin, false)
					)
				)
			}

			if (isAvatarHttpRoutePath(parsedUrl.pathname)) {
				const webHeaders = toWebHeadersFromServerRequestHeaders(serverRequest.headers)
				const avatarResponseOpt = yield* tryHandleAvatarHttpRoute({
					method: serverRequest.method,
					url: parsedUrl,
					headers: webHeaders,
					readBodyBytes: (maxBytes) => readServerRequestBodyBytesWithLimit(serverRequest, maxBytes),
					betterAuthOrigin: publicOrigin,
					trustedOrigins,
					matchedOrigin,
					avatarStorage: edgeAvatarStorage,
					withAuthBridge: (run) =>
						Effect.gen(function* () {
							const databaseUrl = yield* options.getDatabaseUrl
							return yield* withEdgeRequestAuth(databaseUrl, authConfig, sendMail, (auth) =>
								run({
									resolveSessionActor: (headers) =>
										resolveAuthSessionFromHeaders(auth, headers, authConfig.BETTER_AUTH_URL).pipe(
											Effect.map(
												Option.map((record) =>
													useInMemoryBanOverlay
														? mergeActorWithBanOverlay(
																record.user,
																sharedUsersMap.get(record.user.id)
															)
														: record.user
												)
											)
										),
									updateUserImage: makeBetterAuthUpdateUserImage(auth, publicOrigin)
								})
							)
						})
				})
				if (Option.isSome(avatarResponseOpt)) {
					return HttpServerResponse.fromWeb(avatarResponseOpt.value)
				}
			}

			if (isApiAuthPath(parsedUrl.pathname)) {
				const webRequest = yield* toWebRequestFromServerRequest(serverRequest, parsedUrl.toString())
				const databaseUrl = yield* options.getDatabaseUrl
				const checkBannedAndHandle = (
					auth: ReturnType<typeof makeAuth>
				): Effect.Effect<Response> =>
					Effect.gen(function* () {
						if (
							!isAuthPathAllowedWhileBanned(parsedUrl.pathname) &&
							hasSessionCredentialHeaders(webRequest.headers)
						) {
							const sessionOpt = yield* resolveAuthSessionFromHeaders(
								auth,
								webRequest.headers,
								authConfig.BETTER_AUTH_URL
							)
							if (Option.isSome(sessionOpt)) {
								const effectiveActor = useInMemoryBanOverlay
									? mergeActorWithBanOverlay(
											sessionOpt.value.user,
											sharedUsersMap.get(sessionOpt.value.user.id)
										)
									: sessionOpt.value.user
								if (isActorCurrentlyBanned(effectiveActor)) {
									return jsonTextResponse(
										encodeAuthRouteErrorJson({ error: "User account is banned" }),
										403
									)
								}
							}
						}
						return yield* Effect.promise(() => auth.handler(webRequest))
					})
				const authResponse = yield* withEdgeRequestAuth(
					databaseUrl,
					authConfig,
					sendMail,
					checkBannedAndHandle
				)

				const webOrigin = new URL(resolveWebOrigin(authConfig)).origin
				return HttpServerResponse.fromWeb(
					attachCorsHeaders(
						rewriteAuthRedirectResponseForOrigins(authResponse, publicOrigin, webOrigin),
						matchedOrigin
					)
				)
			}

			const edgeRpcHeaders = toWebHeadersFromRpcHeaders(serverRequest.headers)
			const edgeRpcBoundaryErr = validateRpcCsrfBoundary(
				serverRequest.method,
				parsedUrl.pathname,
				edgeRpcHeaders,
				trustedOrigins,
				publicOrigin
			)
			if (edgeRpcBoundaryErr !== undefined) {
				return HttpServerResponse.fromWeb(
					attachCorsHeaders(
						jsonTextResponse(
							encodeAuthRouteErrorJson({ error: edgeRpcBoundaryErr.error }),
							edgeRpcBoundaryErr.status
						),
						matchedOrigin
					)
				)
			}

			if (
				isRpcRequestPathname(parsedUrl.pathname) &&
				serverRequest.method === "POST"
			) {
				const rawTextOpt = yield* serverRequest.text.pipe(Effect.option)
				if (Option.isSome(rawTextOpt)) {
					const sanitizedBody = sanitizeRpcNdjsonBody(rawTextOpt.value)
					if (sanitizedBody !== rawTextOpt.value) {
						const sanitizedWebRequest = new Request(parsedUrl.toString(), {
							method: serverRequest.method,
							headers: edgeRpcHeaders,
							body: sanitizedBody
						})
						const sanitizedServerReq = HttpServerRequest.fromWeb(sanitizedWebRequest)
						const rpcResponse = yield* rpcRouterHttpEffect.pipe(
							Effect.provideService(HttpServerRequest.HttpServerRequest, sanitizedServerReq),
							Effect.catchIf(
								(error) => error.reason._tag === "RouteNotFound",
								() =>
									Effect.succeed(
										HttpServerResponse.fromWeb(
											jsonTextResponse(encodeAuthRouteErrorJson({ error: "Not found" }), 404)
										)
									)
							)
						)
						return applyCorsToServerResponse(rpcResponse, matchedOrigin)
					}
				}
			}

			const rpcResponse = yield* rpcRouterHttpEffect.pipe(
				Effect.catchIf(
					(error) => error.reason._tag === "RouteNotFound",
					() =>
						Effect.succeed(
							HttpServerResponse.fromWeb(
								jsonTextResponse(encodeAuthRouteErrorJson({ error: "Not found" }), 404)
							)
						)
				)
			)
			return applyCorsToServerResponse(rpcResponse, matchedOrigin)
		})
	})
}

export interface HyperdriveBindingLike {
	readonly connectionString: string
}

export interface WorkerR2ObjectSummary {
	readonly key: string
}

export interface WorkerR2BucketBinding {
	get(key: string): Promise<R2ObjectBodyLike | null>
	put?(
		key: string,
		value: R2PutValueLike,
		options?: R2PutOptionsLike | undefined
	): Promise<WorkerR2ObjectSummary | null | void>
	delete?(key: string): Promise<void>
}

export interface AhademyWorkerEnv {
	readonly DATABASE_URL?: string | undefined
	readonly HYPERDRIVE?: HyperdriveBindingLike | undefined
	readonly R2_BUCKET?: WorkerR2BucketBinding | undefined
	readonly BETTER_AUTH_URL?: string | undefined
	readonly BETTER_AUTH_SECRET?: string | undefined
	readonly CORS_ORIGIN?: string | undefined
	readonly WEB_ORIGIN?: string | undefined
	readonly GOOGLE_CLIENT_ID?: string | undefined
	readonly GOOGLE_CLIENT_SECRET?: string | undefined
	readonly FACEBOOK_CLIENT_ID?: string | undefined
	readonly FACEBOOK_CLIENT_SECRET?: string | undefined
	readonly EMAIL_FROM?: string | undefined
	readonly SMTP_HOST?: string | undefined
	readonly SMTP_PORT?: number | string | undefined
	readonly SMTP_USER?: string | undefined
	readonly SMTP_PASS?: string | undefined
	readonly SMTP_SECURE?: boolean | string | undefined
	readonly NODE_ENV?: "development" | "production" | "test" | undefined
}

interface ResolvedWorkerOptions {
	readonly authConfig: AuthConfig
	readonly mailConfig: MailTransportConfig
	readonly databaseUrl?: string | undefined
}

const readLocalVarlockServerEnv = () =>
	Effect.runSync(
		Effect.gen(function* () {
			return yield* ServerEnv
		}).pipe(Effect.provide(ServerEnvLive), Effect.result)
	)

export const resolveWorkerOptionsFromEnv = (
	env?: AhademyWorkerEnv | undefined
): ResolvedWorkerOptions => {
	let varlockEnv: AhademyWorkerEnv | undefined
	if (env === undefined) {
		const varlockResult = readLocalVarlockServerEnv()
		if (Result.isFailure(varlockResult)) {
			const runtimeProcess = globalThis.process?.env
			const isProductionProcess =
				runtimeProcess?.["NODE_ENV"] === "production" ||
				runtimeProcess?.["APP_ENV"] === "production"
			if (isProductionProcess) {
				throw varlockResult.failure
			}
		} else {
			varlockEnv = varlockResult.success
		}
	}
	const source = env ?? varlockEnv

	const nodeEnv =
		env !== undefined
			? (source?.NODE_ENV ?? "production")
			: (source?.NODE_ENV ?? DEFAULT_WORKER_AUTH_CONFIG.NODE_ENV)
	assertProductionAuthSecret(nodeEnv, source?.BETTER_AUTH_SECRET)

	const normalizedEmailFrom = normalizeOptionalNonEmptyString(source?.EMAIL_FROM)
	const authConfig: AuthConfig = {
		BETTER_AUTH_URL: isNonEmptyString(source?.BETTER_AUTH_URL)
			? source.BETTER_AUTH_URL
			: DEFAULT_WORKER_AUTH_CONFIG.BETTER_AUTH_URL,
		BETTER_AUTH_SECRET:
			source?.BETTER_AUTH_SECRET !== undefined && source.BETTER_AUTH_SECRET.trim().length >= 32
				? source.BETTER_AUTH_SECRET
				: DEFAULT_WORKER_AUTH_CONFIG.BETTER_AUTH_SECRET,
		CORS_ORIGIN: isNonEmptyString(source?.CORS_ORIGIN)
			? source.CORS_ORIGIN
			: DEFAULT_WORKER_AUTH_CONFIG.CORS_ORIGIN,
		NODE_ENV: nodeEnv,
		WEB_ORIGIN: normalizeOptionalNonEmptyString(source?.WEB_ORIGIN),
		GOOGLE_CLIENT_ID: normalizeOptionalNonEmptyString(source?.GOOGLE_CLIENT_ID),
		GOOGLE_CLIENT_SECRET: normalizeOptionalNonEmptyString(source?.GOOGLE_CLIENT_SECRET),
		FACEBOOK_CLIENT_ID: normalizeOptionalNonEmptyString(source?.FACEBOOK_CLIENT_ID),
		FACEBOOK_CLIENT_SECRET: normalizeOptionalNonEmptyString(source?.FACEBOOK_CLIENT_SECRET),
		EMAIL_FROM: normalizedEmailFrom
	}

	const mailConfig: MailTransportConfig = {
		NODE_ENV: nodeEnv,
		EMAIL_FROM: normalizedEmailFrom,
		SMTP_HOST: normalizeOptionalNonEmptyString(source?.SMTP_HOST),
		SMTP_PORT: parseOptionalEnvInt(source?.SMTP_PORT, { min: 1, max: 65535 }),
		SMTP_USER: normalizeOptionalNonEmptyString(source?.SMTP_USER),
		SMTP_PASS: normalizeOptionalNonEmptyString(source?.SMTP_PASS),
		SMTP_SECURE: parseOptionalEnvBoolean(source?.SMTP_SECURE)
	}

	const rawDatabaseUrl = source?.DATABASE_URL
	const databaseUrl =
		nodeEnv !== "test" && isNonEmptyString(rawDatabaseUrl) ? rawDatabaseUrl : undefined

	return {
		authConfig,
		mailConfig,
		databaseUrl
	}
}

const buildDefinedR2PutOptions = (
	options: R2PutOptionsLike | undefined
): R2PutOptionsLike | undefined => {
	const rawMeta = options?.httpMetadata
	if (rawMeta === undefined) {
		return undefined
	}
	return { httpMetadata: toDefinedR2HttpMetadata(rawMeta) }
}

const adaptWorkerR2Bucket = (bucket: WorkerR2BucketBinding): R2BucketLike => ({
	get: (key) => bucket.get(key),
	...(bucket.put !== undefined
		? {
				put: async (key, value, options) => {
					const normalizedOptions = buildDefinedR2PutOptions(options)
					if (normalizedOptions !== undefined) {
						await bucket.put?.(key, value, normalizedOptions)
						return
					}
					await bucket.put?.(key, value)
				}
			}
		: {}),
	...(bucket.delete !== undefined
		? {
				delete: async (key) => {
					await bucket.delete?.(key)
				}
			}
		: {})
})

interface ActiveDefaultWorkerState {
	readonly configKey: string
	readonly r2BucketBinding: WorkerR2BucketBinding | undefined
	readonly handler: AhademyWorkerHandler
	readonly inFlight: Set<Promise<Response>>
}

let activeDefaultWorker: ActiveDefaultWorkerState | undefined
let defaultWorkerTransition: Promise<ActiveDefaultWorkerState> | undefined

const createDefaultWorkerState = async (
	configKey: string,
	resolved: ResolvedWorkerOptions,
	hyperdriveUrl: string | undefined,
	r2BucketBinding: WorkerR2BucketBinding | undefined
): Promise<ActiveDefaultWorkerState> => {
	const persistenceScope = hyperdriveUrl !== undefined ? Effect.runSync(Scope.make()) : undefined
	const buildStateEffect = Effect.gen(function* () {
		const databaseClient =
			hyperdriveUrl !== undefined && persistenceScope !== undefined
				? yield* Effect.gen(function* () {
						const dbServices = yield* Layer.buildWithScope(
							makeDatabaseClientLayer(hyperdriveUrl, { prepare: false }),
							persistenceScope
						)
						return yield* Effect.gen(function* () {
							return yield* DatabaseClient
						}).pipe(Effect.provide(dbServices))
					})
				: undefined
		const r2Bucket =
			r2BucketBinding !== undefined ? adaptWorkerR2Bucket(r2BucketBinding) : undefined
		const innerHandler = yield* Effect.sync(() =>
			makeAhademyWorkerHandler({
				authConfig: resolved.authConfig,
				mailConfig: resolved.mailConfig,
				databaseUrl: hyperdriveUrl ?? resolved.databaseUrl,
				...(hyperdriveUrl !== undefined ? { databaseMaxConnections: 1 } : {}),
				...(databaseClient !== undefined ? { databaseClient } : {}),
				...(r2Bucket !== undefined ? { r2Bucket } : {})
			})
		)
		const handler: AhademyWorkerHandler = {
			fetch: innerHandler.fetch,
			dispose: async () => {
				await Effect.runPromise(
					Effect.promise(() => innerHandler.dispose()).pipe(
						Effect.ensuring(
							persistenceScope !== undefined
								? Scope.close(persistenceScope, Exit.void)
								: Effect.void
						)
					)
				)
			}
		}
		return {
			configKey,
			r2BucketBinding,
			handler,
			inFlight: new Set<Promise<Response>>()
		}
	}).pipe(
		Effect.onError(() =>
			persistenceScope !== undefined ? Scope.close(persistenceScope, Exit.void) : Effect.void
		)
	)
	return Effect.runPromise(buildStateEffect)
}

const resolveActiveDefaultWorkerState = (
	configKey: string,
	resolved: ResolvedWorkerOptions,
	hyperdriveUrl: string | undefined,
	r2BucketBinding: WorkerR2BucketBinding | undefined
): Promise<ActiveDefaultWorkerState> => {
	if (
		defaultWorkerTransition === undefined &&
		activeDefaultWorker !== undefined &&
		activeDefaultWorker.configKey === configKey &&
		activeDefaultWorker.r2BucketBinding === r2BucketBinding
	) {
		return Promise.resolve(activeDefaultWorker)
	}

	const previousTransition =
		defaultWorkerTransition !== undefined
			? defaultWorkerTransition.then(
					() => undefined,
					() => undefined
				)
			: Promise.resolve()

	const nextTransition = previousTransition.then(async () => {
		if (
			activeDefaultWorker !== undefined &&
			activeDefaultWorker.configKey === configKey &&
			activeDefaultWorker.r2BucketBinding === r2BucketBinding
		) {
			return activeDefaultWorker
		}
		const previousState = activeDefaultWorker
		activeDefaultWorker = undefined
		if (previousState !== undefined) {
			await Promise.allSettled([...previousState.inFlight])
			await previousState.handler.dispose()
		}
		const nextState = await createDefaultWorkerState(
			configKey,
			resolved,
			hyperdriveUrl,
			r2BucketBinding
		)
		activeDefaultWorker = nextState
		return nextState
	})

	defaultWorkerTransition = nextTransition
	void nextTransition.then(
		() => {
			if (defaultWorkerTransition === nextTransition) {
				defaultWorkerTransition = undefined
			}
		},
		() => {
			if (defaultWorkerTransition === nextTransition) {
				defaultWorkerTransition = undefined
			}
		}
	)
	return nextTransition
}

export default {
	async fetch(req: Request, env?: AhademyWorkerEnv): Promise<Response> {
		const resolved = resolveWorkerOptionsFromEnv(env)
		if (hasHostSpoofPrefix(req.url)) {
			const trustedOrigins = new Set(
				parseTrustedOrigins(resolved.authConfig.CORS_ORIGIN, resolved.authConfig.WEB_ORIGIN)
			)
			const rawOrigin = req.headers.get("origin")?.trim()
			const matchedOrigin =
				rawOrigin !== undefined && trustedOrigins.has(rawOrigin) ? rawOrigin : undefined
			return attachCorsHeaders(
				jsonTextResponse(encodeAuthRouteErrorJson({ error: "Invalid request URL" }), 400),
				matchedOrigin
			)
		}
		const hyperdriveUrl = normalizeOptionalNonEmptyString(env?.HYPERDRIVE?.connectionString)
		const r2BucketBinding = env?.R2_BUCKET
		const configKey = [
			resolved.authConfig.BETTER_AUTH_URL,
			resolved.authConfig.CORS_ORIGIN,
			resolved.authConfig.WEB_ORIGIN ?? "",
			resolved.authConfig.NODE_ENV,
			resolved.authConfig.BETTER_AUTH_SECRET,
			resolved.authConfig.GOOGLE_CLIENT_ID ?? "",
			resolved.authConfig.GOOGLE_CLIENT_SECRET ?? "",
			resolved.authConfig.FACEBOOK_CLIENT_ID ?? "",
			resolved.authConfig.FACEBOOK_CLIENT_SECRET ?? "",
			resolved.mailConfig.EMAIL_FROM ?? "",
			resolved.mailConfig.SMTP_HOST ?? "",
			resolved.mailConfig.SMTP_PORT !== undefined ? String(resolved.mailConfig.SMTP_PORT) : "",
			resolved.mailConfig.SMTP_USER ?? "",
			resolved.mailConfig.SMTP_PASS ?? "",
			resolved.mailConfig.SMTP_SECURE !== undefined ? String(resolved.mailConfig.SMTP_SECURE) : "",
			hyperdriveUrl !== undefined ? "hd" : "db",
			hyperdriveUrl ?? resolved.databaseUrl ?? ""
		].join("|")

		const activeState = await resolveActiveDefaultWorkerState(
			configKey,
			resolved,
			hyperdriveUrl,
			r2BucketBinding
		)
		// Pass a body-less Request into paraglideMiddleware so it reads URL/headers/cookies
		// without calling req.clone() and teeing streaming request bodies.
		const localeRequest = new Request(req.url, {
			method: req.method,
			headers: req.headers
		})
		const responsePromise = paraglideMiddleware(localeRequest, () =>
			activeState.handler.fetch(req)
		)
		activeState.inFlight.add(responsePromise)
		return responsePromise.finally(() => {
			activeState.inFlight.delete(responsePromise)
		})
	}
}
