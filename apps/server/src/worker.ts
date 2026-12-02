import {
	assertProductionAuthSecret,
	type AuthConfig,
	AuthPgDatabase,
	type AuthUserActor,
	DEVELOPMENT_FALLBACK_AUTH_SECRET,
	MailService,
	type MailTransportConfig,
	makeAuth,
	makeAuthPgDatabaseLayer,
	makeMailServiceLayer,
	parseTrustedOrigins,
	resolveAuthSessionFromHeaders,
	resolveSocialProviders,
	resolveWebOrigin
} from "@ahademy/auth"
import {
	type AhademyDrizzleDatabase,
	DatabaseClient,
	DrizzleScheduleRepositoryLive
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
import { ServerEnv, ServerEnvLive } from "@ahademy/env/server"
import { Effect, Exit, Layer, Option, Result, Schema, Scope } from "effect"
import { HttpRouter, HttpServer, HttpServerRequest, HttpServerResponse } from "effect/http"
import { RpcSerialization, RpcServer } from "effect/rpc"
import { AdminRpcHandlersLive } from "./domains/admin/admin-store"
import { makeRpcSessionAuthLayer, RpcSessionAuth } from "./domains/admin/current-auth-actor"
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
import { ProgressRpcHandlersLive } from "./domains/progress/progress-store"
import { BackedScheduleStoreLive } from "./domains/schedule/backed-schedule-store"
import { makeInMemoryScheduleStoreLayer } from "./domains/schedule/in-memory-schedule-store"
import { ScheduleRpcHandlersLive } from "./domains/schedule/schedule-store"
import type { R2BucketLike } from "./domains/storage/r2-pack-reader"
import { paraglideMiddleware } from "./paraglide/server"

export interface AhademyRpcPersistenceOptions {
	readonly databaseClient?: AhademyDrizzleDatabase | undefined
	readonly r2Bucket?: R2BucketLike | undefined
}

export interface AhademyWorkerOptions extends AhademyRpcPersistenceOptions {
	readonly authConfig?: AuthConfig | undefined
	readonly databaseUrl?: string | undefined
	readonly mailConfig?: MailTransportConfig | undefined
	readonly mailLayer?: Layer.Layer<MailService> | undefined
	readonly resolveSessionActor?:
		| ((headers: Headers) => Effect.Effect<Option.Option<AuthUserActor>>)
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

export const makeDefaultRpcHandlersLayer = (
	sessionAuthLayer: Layer.Layer<RpcSessionAuth> = DEFAULT_UNAUTHENTICATED_SESSION_AUTH_LAYER,
	persistence?: AhademyRpcPersistenceOptions | undefined
) =>
	Layer.unwrap(
		Effect.sync(() => {
			const sharedExamsMap = new Map<ExamId, MockExam>()
			const sharedUsersMap = new Map<UserId, AuthUserActor>()
			const sharedThreadsMap = new Map<ThreadId, ForumThread>()
			const sharedAnalogiesMap = new Map<
				CommunityAnalogyId,
				CommunityAnalogyRecord
			>()
			const databaseClientLayer =
				persistence?.databaseClient !== undefined
					? Layer.succeed(DatabaseClient, persistence.databaseClient)
					: undefined
			const sharedCurriculumAdminStoreLayer =
				databaseClientLayer !== undefined && persistence?.r2Bucket !== undefined
					? makeDrizzleAndR2CurriculumAdminLayers(persistence.r2Bucket, {
							sharedExamsMap,
							sharedUsersMap,
							sharedThreadsMap,
							sharedAnalogiesMap
						}).pipe(Layer.provide(databaseClientLayer))
					: makeSharedCurriculumAndAdminStoreLayers({
							sharedExamsMap,
							sharedUsersMap,
							sharedThreadsMap,
							sharedAnalogiesMap
						})
			const effectiveSessionAuthLayer = Layer.effect(
				RpcSessionAuth,
				Effect.gen(function*() {
					const upstream = yield* RpcSessionAuth
					return RpcSessionAuth.of({
						resolveSessionActor: (headers) =>
							upstream.resolveSessionActor(headers).pipe(
								Effect.map(
									Option.map((actor) => {
										const tracked = sharedUsersMap.get(actor.id)
										if (tracked === undefined) {
											return actor
										}
										if (tracked.banned === true) {
											const {
												banReason: _actorBanReason,
												banExpires: _actorBanExpires,
												...restActor
											} = actor
											const nextBanReason = tracked.banReason ?? actor.banReason
											return {
												...restActor,
												banned: true,
												...(nextBanReason !== undefined
													? { banReason: nextBanReason }
													: {}),
												...(tracked.banExpires !== undefined
													? { banExpires: tracked.banExpires }
													: {})
											}
										}
										if (tracked.banned === false) {
											const {
												banReason: _actorBanReason,
												banExpires: _actorBanExpires,
												...restActor
											} = actor
											return {
												...restActor,
												banned: false
											}
										}
										return actor
									})
								)
							)
					})
				})
			).pipe(Layer.provide(sessionAuthLayer))
			const curriculumDepsLayer = Layer.merge(
				sharedCurriculumAdminStoreLayer,
				effectiveSessionAuthLayer
			)
			const curriculumLayer = CurriculumRpcHandlersLive.pipe(
				Layer.provide(curriculumDepsLayer)
			)
			const examAndProgressStoreLayer =
				databaseClientLayer !== undefined && persistence?.r2Bucket !== undefined
					? makeDrizzleAndR2ExamAndProgressLayer(persistence.r2Bucket, {
							sharedExamsMap
						}).pipe(Layer.provide(databaseClientLayer))
					: makeInMemoryExamAndProgressLayer({
							sharedExamsMap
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
			const adminDepsLayer = Layer.merge(
				sharedCurriculumAdminStoreLayer,
				effectiveSessionAuthLayer
			)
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
			const scheduleDepsLayer = Layer.merge(
				scheduleStoreLayer,
				effectiveSessionAuthLayer
			)
			const scheduleLayer = ScheduleRpcHandlersLive.pipe(Layer.provide(scheduleDepsLayer))

			return Layer.mergeAll(
				curriculumLayer,
				examLayer,
				progressLayer,
				communityLayer,
				adminLayer,
				scheduleLayer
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
		if (key.toLowerCase() !== "set-cookie") {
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

const toMailMessage = (mailOptions: {
	readonly to: string
	readonly subject: string
	readonly html: string
	readonly from?: string | undefined
}) => {
	const baseMessage = {
		to: mailOptions.to,
		subject: mailOptions.subject,
		html: mailOptions.html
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

const parseServerRequestUrl = (rawUrl: string, publicOrigin: string): URL => {
	const safeUrl = new URL(publicOrigin)
	if (/^https?:\/\//i.test(rawUrl)) {
		const parsed = new URL(rawUrl)
		const collapsedPathname = parsed.pathname.startsWith("//")
			? `/${parsed.pathname.replace(/^\/+/, "")}`
			: parsed.pathname
		safeUrl.pathname = collapsedPathname
		safeUrl.search = parsed.search
		safeUrl.hash = parsed.hash
		return safeUrl
	}
	const normalizedInput = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`
	if (normalizedInput.startsWith("//") || normalizedInput.startsWith("/\\")) {
		const collapsed = `/${normalizedInput.replace(/^[/\\]+/, "")}`
		const parsed = new URL(collapsed, publicOrigin)
		if (parsed.origin !== safeUrl.origin) {
			return safeUrl
		}
		return parsed
	}
	const parsed = new URL(normalizedInput, publicOrigin)
	if (parsed.origin !== safeUrl.origin) {
		return safeUrl
	}
	return parsed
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
	getLatestDevPreview?: (
		email: string
	) => Effect.Effect<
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
		if (
			Option.isSome(parsedLocationOpt) &&
			parsedLocationOpt.value.origin === betterAuthOrigin
		) {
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

	const effectiveMailLayer =
		options.mailLayer ??
		makeMailServiceLayer(
			options.mailConfig ?? {
				NODE_ENV: baseAuthConfig.NODE_ENV,
				EMAIL_FROM: baseAuthConfig.EMAIL_FROM
			}
		)
	const mailServices = Effect.runSync(Layer.buildWithScope(effectiveMailLayer, workerScope))
	const mailer = Effect.runSync(
		Effect.gen(function* () {
			return yield* MailService
		}).pipe(Effect.provide(mailServices))
	)

	let drizzleDb = baseAuthConfig.drizzleDb
	if (drizzleDb === undefined && isNonEmptyString(options.databaseUrl)) {
		const dbServices = Effect.runSync(
			Layer.buildWithScope(makeAuthPgDatabaseLayer(options.databaseUrl), workerScope)
		)
		drizzleDb = Effect.runSync(
			Effect.gen(function* () {
				return yield* AuthPgDatabase
			}).pipe(Effect.provide(dbServices))
		)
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

	const resolveActor =
		options.resolveSessionActor ??
		((headers: Headers) =>
			resolveAuthSessionFromHeaders(auth, headers, effectiveAuthConfig.BETTER_AUTH_URL).pipe(
				Effect.map(Option.map((record) => record.user))
			))

	const rpcWebHandler = HttpRouter.toWebHandler(
		makeAhademyRpcRouterLayer(
			makeDefaultRpcHandlersLayer(makeRpcSessionAuthLayer(resolveActor), {
				databaseClient: options.databaseClient,
				r2Bucket: options.r2Bucket
			})
		),
		{
			disableLogger: true
		}
	)

	return {
		fetch: async (request: Request): Promise<Response> => {
			const rawOrigin = request.headers.get("origin")?.trim()
			const matchedOrigin =
				rawOrigin !== undefined && trustedOrigins.has(rawOrigin) ? rawOrigin : undefined

			if (request.method === "OPTIONS") {
				return buildCorsPreflightResponse(matchedOrigin)
			}

			const url = new URL(request.url)

			if (request.method === "GET" && url.pathname === "/api/auth/providers") {
				return buildAuthProvidersResponse(
					socialProviders?.google !== undefined,
					isDevelopment,
					matchedOrigin
				)
			}

			if (request.method === "GET" && url.pathname === "/api/auth/dev/magic-link-preview") {
				return handleDevMagicLinkPreviewRequest(
					url,
					matchedOrigin,
					isDevelopment,
					(email) => mailer.getLatestDevPreview(email)
				)
			}

			if (isApiAuthPath(url.pathname)) {
				const authResponse = await auth.handler(request)
				return attachCorsHeaders(rewriteAuthRedirectResponse(authResponse), matchedOrigin)
			}

			const rpcResponse = await rpcWebHandler.handler(request)
			return attachCorsHeaders(rpcResponse, matchedOrigin)
		},
		dispose: async () => {
			await rpcWebHandler.dispose()
			await Effect.runPromise(Scope.close(workerScope, Exit.void))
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

const toWebRequestFromServerRequest = (
	serverRequest: HttpServerRequest.HttpServerRequest,
	publicOrigin: string
) =>
	Effect.gen(function* () {
		const targetUrl = parseServerRequestUrl(serverRequest.url, publicOrigin).toString()
		const headers = new Headers()
		for (const [key, value] of Object.entries(serverRequest.headers)) {
			if (value !== undefined) {
				headers.set(key, value)
			}
		}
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

	const resolveSessionActor = (headers: Headers): Effect.Effect<Option.Option<AuthUserActor>> =>
		Effect.gen(function* () {
			const cookieHeader = headers.get("cookie")
			const authHeader = headers.get("authorization")
			if (
				(cookieHeader === null || cookieHeader.trim().length === 0) &&
				(authHeader === null || authHeader.trim().length === 0)
			) {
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

	return Effect.gen(function* () {
		// Build the stateless RPC router once per isolate; each request still
		// supplies its own per-request Scope so Drizzle.Postgres acquires and
		// closes Hyperdrive pools per request.
		const routerScope = yield* Scope.make()
		const rpcRouterHttpEffect = yield* HttpRouter.toHttpEffect(
			makeAhademyRpcRouterLayer(
				makeDefaultRpcHandlersLayer(makeRpcSessionAuthLayer(resolveSessionActor), {
					databaseClient: options.databaseClient,
					r2Bucket: options.r2Bucket
				})
			)
		).pipe(Effect.provideService(Scope.Scope, routerScope))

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

			const hasHostSpoofPrefix =
				serverRequest.url.startsWith("//") ||
				serverRequest.url.startsWith("/\\") ||
				(/^https?:\/\//i.test(serverRequest.url) &&
					(() => {
						const rawPathname = new URL(serverRequest.url).pathname
						return rawPathname.startsWith("//") || rawPathname.startsWith("/\\")
					})())
			if (hasHostSpoofPrefix) {
				return HttpServerResponse.fromWeb(
					attachCorsHeaders(
						jsonTextResponse(encodeAuthRouteErrorJson({ error: "Not found" }), 404),
						matchedOrigin
					)
				)
			}

			const parsedUrl = parseServerRequestUrl(serverRequest.url, publicOrigin)
			if (serverRequest.method === "GET" && parsedUrl.pathname === "/api/auth/providers") {
				return HttpServerResponse.fromWeb(
					buildAuthProvidersResponse(
						socialProviders?.google !== undefined,
						false,
						matchedOrigin
					)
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

			if (isApiAuthPath(parsedUrl.pathname)) {
				const webRequest = yield* toWebRequestFromServerRequest(serverRequest, publicOrigin)
				const databaseUrl = yield* options.getDatabaseUrl
				const authResponse = yield* withEdgeRequestAuth(databaseUrl, authConfig, sendMail, (auth) =>
					Effect.promise(() => auth.handler(webRequest))
				)

				const webOrigin = new URL(resolveWebOrigin(authConfig)).origin
				return HttpServerResponse.fromWeb(
					attachCorsHeaders(
						rewriteAuthRedirectResponseForOrigins(authResponse, publicOrigin, webOrigin),
						matchedOrigin
					)
				)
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

export interface AhademyWorkerEnv {
	readonly DATABASE_URL?: string | undefined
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
const parseOptionalWorkerPort = (raw: number | string | undefined): number | undefined => {
	if (raw === undefined || String(raw).trim().length === 0) {
		return undefined
	}
	const parsed = Number(raw)
	return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined
}

const parseOptionalWorkerBoolean = (raw: boolean | string | undefined): boolean | undefined => {
	if (raw === undefined) {
		return undefined
	}
	const normalized = String(raw).trim().toLowerCase()
	if (normalized === "true" || normalized === "1") {
		return true
	}
	if (normalized === "false" || normalized === "0") {
		return false
	}
	return undefined
}

const normalizeOptionalNonEmpty = (raw: string | undefined): string | undefined => {
	if (raw === undefined) {
		return undefined
	}
	const trimmed = raw.trim()
	return trimmed.length > 0 ? trimmed : undefined
}

	const normalizedEmailFrom = normalizeOptionalNonEmpty(source?.EMAIL_FROM)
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
		WEB_ORIGIN: normalizeOptionalNonEmpty(source?.WEB_ORIGIN),
		GOOGLE_CLIENT_ID: normalizeOptionalNonEmpty(source?.GOOGLE_CLIENT_ID),
		GOOGLE_CLIENT_SECRET: normalizeOptionalNonEmpty(source?.GOOGLE_CLIENT_SECRET),
		FACEBOOK_CLIENT_ID: normalizeOptionalNonEmpty(source?.FACEBOOK_CLIENT_ID),
		FACEBOOK_CLIENT_SECRET: normalizeOptionalNonEmpty(source?.FACEBOOK_CLIENT_SECRET),
		EMAIL_FROM: normalizedEmailFrom
	}

	const mailConfig: MailTransportConfig = {
		NODE_ENV: nodeEnv,
		EMAIL_FROM: normalizedEmailFrom,
		SMTP_HOST: normalizeOptionalNonEmpty(source?.SMTP_HOST),
		SMTP_PORT: parseOptionalWorkerPort(source?.SMTP_PORT),
		SMTP_USER: normalizeOptionalNonEmpty(source?.SMTP_USER),
		SMTP_PASS: normalizeOptionalNonEmpty(source?.SMTP_PASS),
		SMTP_SECURE: parseOptionalWorkerBoolean(source?.SMTP_SECURE)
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

let defaultWorkerHandler: AhademyWorkerHandler | undefined
let defaultWorkerConfigKey: string | undefined

export default {
	fetch(req: Request, env?: AhademyWorkerEnv): Promise<Response> {
		const resolved = resolveWorkerOptionsFromEnv(env)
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
			resolved.databaseUrl ?? ""
		].join("|")
		if (defaultWorkerHandler === undefined || defaultWorkerConfigKey !== configKey) {
			if (defaultWorkerHandler !== undefined) {
				void defaultWorkerHandler.dispose()
			}
			defaultWorkerHandler = makeAhademyWorkerHandler({
				authConfig: resolved.authConfig,
				mailConfig: resolved.mailConfig,
				databaseUrl: resolved.databaseUrl
			})
			defaultWorkerConfigKey = configKey
		}
		const activeHandler = defaultWorkerHandler
		return paraglideMiddleware(req, () => activeHandler.fetch(req))
	}
}
