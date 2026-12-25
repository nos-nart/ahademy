import { authTables } from "@ahademy/database"
import {
	ForbiddenAdminError,
	isActorCurrentlyBanned,
	UserBannedError,
	UserId
} from "@ahademy/domain"
import { ServerEnv } from "@ahademy/env/server"
import {
	betterAuth,
	type BetterAuthOptions,
	type BetterAuthPlugin
} from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api"
import { admin } from "better-auth/plugins/admin"
import { magicLink } from "better-auth/plugins/magic-link"
import { emailHarmony } from "better-auth-harmony"
import { Context, Effect, Layer, Option, Schema } from "effect"
import { AuthPgDatabase, type AuthNodePgDatabase } from "./auth-db"
import { MailService } from "./mail-service"

export interface SendMailOptions {
	readonly to: string
	readonly subject: string
	readonly html: string
	readonly text?: string | undefined
	readonly from?: string | undefined
}

export interface SendMailFn {
	(options: SendMailOptions): Promise<void>
}

export type AuthDrizzleDatabaseInput =
	| AuthNodePgDatabase
	| Parameters<typeof drizzleAdapter>[0]

export interface AuthConfig {
	readonly BETTER_AUTH_URL: string
	readonly BETTER_AUTH_SECRET: string
	readonly CORS_ORIGIN: string
	readonly NODE_ENV: "development" | "production" | "test"
	readonly WEB_ORIGIN?: string | undefined
	readonly GOOGLE_CLIENT_ID?: string | undefined
	readonly GOOGLE_CLIENT_SECRET?: string | undefined
	readonly FACEBOOK_CLIENT_ID?: string | undefined
	readonly FACEBOOK_CLIENT_SECRET?: string | undefined
	readonly EMAIL_FROM?: string | undefined
	readonly drizzleDb?: AuthDrizzleDatabaseInput | undefined
	readonly sendMail?: SendMailFn | undefined
}

export interface AuthUserActor {
	readonly id: UserId
	readonly email: string
	readonly name?: string | null | undefined
	readonly image?: string | null | undefined
	readonly role?: "admin" | "user" | null | undefined
	readonly gradeOrTrack?: string | null | undefined
	readonly schoolName?: string | null | undefined
	readonly targetSchoolName?: string | null | undefined
	readonly onboardingCompleted?: boolean | null | undefined
	readonly focusSubjectsJson?: ReadonlyArray<string> | null | undefined
	readonly teacherVerificationStatus?: string | null | undefined
	readonly banned?: boolean | null | undefined
	readonly banReason?: string | null | undefined
	readonly banExpires?: Date | null | undefined
}

export interface AuthSessionRecord {
	readonly session: {
		readonly id: string
		readonly userId: string
		readonly expiresAt: Date
	}
	readonly user: AuthUserActor
}

export interface Auth {
	readonly handler: (request: Request) => Promise<Response>
	readonly options: BetterAuthOptions
}

export const AHADEMY_USER_ADDITIONAL_FIELDS = {
	gradeOrTrack: {
		type: "string",
		required: true,
		defaultValue: "grade_12",
		input: true
	},
	schoolName: {
		type: "string",
		required: false,
		defaultValue: "",
		input: true
	},
	targetSchoolName: {
		type: "string",
		required: false,
		defaultValue: "",
		input: true
	},
	onboardingCompleted: {
		type: "boolean",
		required: false,
		defaultValue: false,
		input: true
	},
	focusSubjectsJson: {
		type: "json",
		required: false,
		defaultValue: (): Array<string> => [],
		input: true
	},
	teacherVerificationStatus: {
		type: "string",
		required: false,
		defaultValue: "none",
		input: false
	},
	verificationCredentialNote: {
		type: "string",
		required: false,
		input: false
	},
	verifiedByAdminId: {
		type: "string",
		required: false,
		input: false
	},
	verifiedAt: {
		type: "date",
		required: false,
		input: false
	}
} as const

const escapeHtml = (raw: string): string =>
	raw
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;")

export const normalizeOrigin = (raw: string | undefined): string | undefined => {
	if (raw === undefined) {
		return undefined
	}
	const trimmed = raw.trim()
	if (trimmed.length === 0) {
		return undefined
	}
	const parsed = URL.parse(trimmed)
	if (
		parsed !== null &&
		(parsed.protocol === "http:" || parsed.protocol === "https:") &&
		parsed.origin !== "null"
	) {
		return parsed.origin
	}
	return undefined
}

const splitOrigins = (rawOrigins: string): ReadonlyArray<string> =>
	rawOrigins
		.split(",")
		.map((origin) => normalizeOrigin(origin))
		.filter((origin): origin is string => origin !== undefined)

export const resolveWebOrigin = (
	config: Pick<AuthConfig, "BETTER_AUTH_URL" | "CORS_ORIGIN" | "WEB_ORIGIN">
): string => {
	const explicitWebOrigin = normalizeOrigin(config.WEB_ORIGIN)
	if (explicitWebOrigin !== undefined) {
		return explicitWebOrigin
	}
	const firstCorsOrigin = splitOrigins(config.CORS_ORIGIN)[0]
	return (
		firstCorsOrigin ??
		normalizeOrigin(config.BETTER_AUTH_URL) ??
		config.BETTER_AUTH_URL
	)
}

export const parseTrustedOrigins = (
	corsOrigin: string,
	webOrigin?: string | undefined
): ReadonlyArray<string> => {
	const rawList: Array<string> = []
	if (webOrigin !== undefined) {
		rawList.push(...splitOrigins(webOrigin))
	}
	rawList.push(...splitOrigins(corsOrigin))
	const deduplicated = new Set<string>()
	for (const origin of rawList) {
		deduplicated.add(origin)
		const parsed = URL.parse(origin)
		if (parsed !== null && parsed.hostname === "localhost") {
			parsed.hostname = "127.0.0.1"
			deduplicated.add(parsed.origin)
		}
	}
	return [...deduplicated]
}

const isNonEmptyCredential = (value: string | undefined): value is string =>
	value !== undefined && value.trim().length > 0

export const resolveSocialProviders = (
	config: Pick<
		AuthConfig,
		| "GOOGLE_CLIENT_ID"
		| "GOOGLE_CLIENT_SECRET"
		| "FACEBOOK_CLIENT_ID"
		| "FACEBOOK_CLIENT_SECRET"
	>
): NonNullable<BetterAuthOptions["socialProviders"]> | undefined => {
	const hasGoogle =
		isNonEmptyCredential(config.GOOGLE_CLIENT_ID) &&
		isNonEmptyCredential(config.GOOGLE_CLIENT_SECRET)
	const hasFacebook =
		isNonEmptyCredential(config.FACEBOOK_CLIENT_ID) &&
		isNonEmptyCredential(config.FACEBOOK_CLIENT_SECRET)

	if (!hasGoogle && !hasFacebook) {
		return undefined
	}

	const providers: NonNullable<BetterAuthOptions["socialProviders"]> = {}
	if (hasGoogle) {
		providers.google = {
			clientId: config.GOOGLE_CLIENT_ID,
			clientSecret: config.GOOGLE_CLIENT_SECRET
		}
	}
	if (hasFacebook) {
		providers.facebook = {
			clientId: config.FACEBOOK_CLIENT_ID,
			clientSecret: config.FACEBOOK_CLIENT_SECRET
		}
	}
	return providers
}

export const DEVELOPMENT_FALLBACK_AUTH_SECRET =
	"ahademy-development-secret-at-least-32-characters"

export const assertProductionAuthSecret = (
	nodeEnv: AuthConfig["NODE_ENV"],
	secret: string | undefined
): void => {
	if (nodeEnv !== "production") {
		return
	}
	const trimmed = secret?.trim() ?? ""
	if (
		trimmed.length < 32 ||
		trimmed === DEVELOPMENT_FALLBACK_AUTH_SECRET
	) {
		throw new Error(
			"BETTER_AUTH_SECRET must be explicitly configured with at least 32 characters in production and must not use the development fallback secret."
		)
	}
}

const parseUrlOption = (input: string): Option.Option<URL> =>
	Effect.runSync(Effect.try(() => new URL(input)).pipe(Effect.option))

const hasAsciiControlChars = (value: string): boolean => {
	for (let idx = 0; idx < value.length; idx += 1) {
		const code = value.charCodeAt(idx)
		if (code <= 31 || code === 127) {
			return true
		}
	}
	return false
}

const decodePathSafe = (pathname: string): string =>
	Effect.runSync(
		Effect.try(() => decodeURIComponent(pathname)).pipe(
			Effect.catch(() => Effect.succeed(pathname))
		)
	)

const normalizeAuthCheckPathname = (pathname: string): string => {
	const collapsed = decodePathSafe(pathname)
		.replace(/\/{2,}/g, "/")
		.toLowerCase()
	return collapsed.length > 1 ? collapsed.replace(/\/+$/, "") : collapsed
}

const isApiAuthPathOrQuery = (path: string): boolean => {
	const parsed = URL.parse(path, "https://ahademy.invalid")
	if (parsed === null || parsed.origin !== "https://ahademy.invalid") {
		return true
	}
	const normalized = normalizeAuthCheckPathname(parsed.pathname)
	return normalized === "/api/auth" || normalized.startsWith("/api/auth/")
}

const canonicalizeRelativeCallbackPath = (
	rawPath: string,
	targetWebOrigin: string
): string | null => {
	const resolved = URL.parse(rawPath, targetWebOrigin)
	if (resolved === null || resolved.origin !== targetWebOrigin) {
		return null
	}
	const collapsedPathname = resolved.pathname.replace(/\/{2,}/g, "/")
	if (collapsedPathname.startsWith("//")) {
		return null
	}
	return `${collapsedPathname}${resolved.search}${resolved.hash}`
}

const rewriteAuthCallbackParam = (
	parsedRaw: URL,
	paramName: "callbackURL" | "newUserCallbackURL" | "errorCallbackURL",
	baseOrigin: string,
	targetWebOrigin: string,
	defaultCallbackPath: string,
	fillWhenEmpty: boolean
): void => {
	const existingCallback = parsedRaw.searchParams.get(paramName)
	if (existingCallback === null || existingCallback.trim().length === 0) {
		if (fillWhenEmpty) {
			parsedRaw.searchParams.set(
				paramName,
				`${targetWebOrigin}${defaultCallbackPath}`
			)
		}
		return
	}
	const trimmedCallback = existingCallback.trim()
	if (
		trimmedCallback.startsWith("//") ||
		trimmedCallback.startsWith("/\\") ||
		trimmedCallback.includes("\\") ||
		hasAsciiControlChars(trimmedCallback)
	) {
		parsedRaw.searchParams.set(
			paramName,
			`${targetWebOrigin}${defaultCallbackPath}`
		)
		return
	}
	if (trimmedCallback.startsWith("/")) {
		const canonicalPath = canonicalizeRelativeCallbackPath(
			trimmedCallback,
			targetWebOrigin
		)
		const nextPath =
			canonicalPath === null || isApiAuthPathOrQuery(canonicalPath)
				? defaultCallbackPath
				: canonicalPath
		parsedRaw.searchParams.set(paramName, `${targetWebOrigin}${nextPath}`)
		return
	}
	const parsedCallbackOpt = parseUrlOption(trimmedCallback)
	if (Option.isNone(parsedCallbackOpt)) {
		parsedRaw.searchParams.set(
			paramName,
			`${targetWebOrigin}${defaultCallbackPath}`
		)
		return
	}
	const cb = parsedCallbackOpt.value
	if (
		(cb.protocol !== "http:" && cb.protocol !== "https:") ||
		cb.origin === "null"
	) {
		parsedRaw.searchParams.set(
			paramName,
			`${targetWebOrigin}${defaultCallbackPath}`
		)
		return
	}
	if (cb.origin === baseOrigin) {
		const suffix = `${cb.pathname}${cb.search}${cb.hash}`
		const normalizedSuffix =
			suffix.length > 0 && suffix !== "/" ? suffix : defaultCallbackPath
		const nextSuffix = isApiAuthPathOrQuery(normalizedSuffix)
			? defaultCallbackPath
			: normalizedSuffix
		parsedRaw.searchParams.set(paramName, `${targetWebOrigin}${nextSuffix}`)
		return
	}
	if (cb.origin !== targetWebOrigin) {
		parsedRaw.searchParams.set(
			paramName,
			`${targetWebOrigin}${defaultCallbackPath}`
		)
		return
	}
	if (isApiAuthPathOrQuery(`${cb.pathname}${cb.search}${cb.hash}`)) {
		parsedRaw.searchParams.set(
			paramName,
			`${targetWebOrigin}${defaultCallbackPath}`
		)
	}
}

export const resolveAuthActionUrl = (
	rawUrl: string,
	baseUrl: string,
	webOrigin: string,
	defaultCallbackPath = "/"
): string => {
	const parsedRawOpt = parseUrlOption(rawUrl)
	const parsedBaseOpt = parseUrlOption(baseUrl)
	const parsedWebOpt = parseUrlOption(webOrigin)
	if (
		Option.isNone(parsedRawOpt) ||
		Option.isNone(parsedBaseOpt) ||
		Option.isNone(parsedWebOpt)
	) {
		return rawUrl
	}
	const parsedRaw = parsedRawOpt.value
	const baseOrigin = parsedBaseOpt.value.origin
	const targetWebOrigin = parsedWebOpt.value.origin

	if (parsedRaw.origin !== baseOrigin) {
		return rawUrl
	}

	const isApiAuthEndpoint =
		parsedRaw.pathname === "/api/auth" ||
		parsedRaw.pathname.startsWith("/api/auth/")

	if (isApiAuthEndpoint) {
		rewriteAuthCallbackParam(
			parsedRaw,
			"callbackURL",
			baseOrigin,
			targetWebOrigin,
			defaultCallbackPath,
			true
		)
		rewriteAuthCallbackParam(
			parsedRaw,
			"newUserCallbackURL",
			baseOrigin,
			targetWebOrigin,
			defaultCallbackPath,
			false
		)
		rewriteAuthCallbackParam(
			parsedRaw,
			"errorCallbackURL",
			baseOrigin,
			targetWebOrigin,
			defaultCallbackPath,
			false
		)
		return parsedRaw.toString()
	}

	if (baseOrigin === targetWebOrigin) {
		return rawUrl
	}

	const basePath = parsedBaseOpt.value.pathname.replace(/\/+$/, "")
	if (
		basePath.length === 0 ||
		parsedRaw.pathname === basePath ||
		parsedRaw.pathname.startsWith(`${basePath}/`)
	) {
		const strippedPath =
			basePath.length > 0
				? parsedRaw.pathname.slice(basePath.length) || "/"
				: parsedRaw.pathname
		return `${targetWebOrigin}${strippedPath}${parsedRaw.search}${parsedRaw.hash}`
	}
	return rawUrl
}

const dispatchConfiguredEmail = async (
	sendMail: SendMailFn,
	emailFrom: string | undefined,
	to: string,
	subject: string,
	html: string,
	text?: string | undefined
): Promise<void> => {
	const baseMail: SendMailOptions = {
		to,
		subject,
		html,
		...(text !== undefined ? { text } : {})
	}
	const trimmedFrom = emailFrom?.trim()
	const mailPayload: SendMailOptions =
		trimmedFrom !== undefined && trimmedFrom.length > 0
			? { ...baseMail, from: trimmedFrom }
			: baseMail
	await sendMail(mailPayload)
}

export const createAhademyAuthPlugins = (
	config?: Partial<
		Pick<
			AuthConfig,
			| "BETTER_AUTH_URL"
			| "CORS_ORIGIN"
			| "WEB_ORIGIN"
			| "EMAIL_FROM"
			| "sendMail"
		>
	>
): Array<BetterAuthPlugin> => {
	const baseUrl = config?.BETTER_AUTH_URL ?? "http://localhost:3000"
	const webOrigin = resolveWebOrigin({
		BETTER_AUTH_URL: baseUrl,
		CORS_ORIGIN: config?.CORS_ORIGIN ?? baseUrl,
		WEB_ORIGIN: config?.WEB_ORIGIN
	})

	return [
		admin(),
		emailHarmony({
			allowNormalizedSignin: true
		}),
		magicLink({
			sendMagicLink: async ({ email, url }) => {
				const magicLinkUrl = resolveAuthActionUrl(url, baseUrl, webOrigin, "/")
				const safeMagicLinkUrl = escapeHtml(magicLinkUrl)
				if (config?.sendMail !== undefined) {
					await dispatchConfiguredEmail(
						config.sendMail,
						config.EMAIL_FROM,
						email,
						"Sign in to Ahademy",
						`<p>Click the link to sign in: <a href="${safeMagicLinkUrl}">${safeMagicLinkUrl}</a></p>`,
						`Click the link to sign in: ${magicLinkUrl}`
					)
				}
			}
		})
	]
}

export { isActorCurrentlyBanned }

const BANNED_USER_ALLOWED_EXACT_PATHS = new Set([
	"/sign-out",
	"/get-session",
	"/providers",
	"/ok",
	"/error",
	"/request-password-reset",
	"/forget-password"
])

const BANNED_USER_ALLOWED_PREFIXES = [
	"/sign-in/",
	"/sign-up/",
	"/callback/",
	"/magic-link/",
	"/verify-email",
	"/reset-password",
	"/dev/"
] as const

export const isAuthPathAllowedWhileBanned = (rawPath: string): boolean => {
	const withoutPrefix = rawPath.startsWith("/api/auth")
		? rawPath.slice("/api/auth".length) || "/"
		: rawPath
	if (BANNED_USER_ALLOWED_EXACT_PATHS.has(withoutPrefix)) {
		return true
	}
	return BANNED_USER_ALLOWED_PREFIXES.some((prefix) =>
		withoutPrefix.startsWith(prefix)
	)
}

export const requireAdminActor = (
	actor: AuthUserActor | undefined
): Effect.Effect<AuthUserActor, ForbiddenAdminError | UserBannedError> =>
	Effect.gen(function*() {
		if (!actor) {
			return yield* new ForbiddenAdminError({
				message: "Authentication required for admin operation"
			})
		}
		if (isActorCurrentlyBanned(actor)) {
			return yield* new UserBannedError({
				userId: actor.id,
				banReason: actor.banReason ?? "Account is banned"
			})
		}
		if (actor.role !== "admin") {
			return yield* new ForbiddenAdminError({
				userId: actor.id,
				message: "Admin role required"
			})
		}
		return actor
	})

const FocusSubjectsWriteSchema = Schema.Array(Schema.String)
const decodeFocusSubjectsWriteOption = Schema.decodeUnknownOption(
	FocusSubjectsWriteSchema
)

const GradeOrTrackWriteSchema = Schema.String
const decodeGradeOrTrackWriteOption = Schema.decodeUnknownOption(
	GradeOrTrackWriteSchema
)

const OptionalNullableStringSchema = Schema.NullOr(Schema.String)
const decodeOptionalNullableStringOption = Schema.decodeUnknownOption(
	OptionalNullableStringSchema
)

const OnboardingCompletedWriteSchema = Schema.Boolean
const decodeOnboardingCompletedWriteOption = Schema.decodeUnknownOption(
	OnboardingCompletedWriteSchema
)

const UserAdditionalFieldsCandidateSchema = Schema.Struct({
	focusSubjectsJson: Schema.optional(Schema.Unknown),
	gradeOrTrack: Schema.optional(Schema.Unknown),
	schoolName: Schema.optional(Schema.Unknown),
	targetSchoolName: Schema.optional(Schema.Unknown),
	onboardingCompleted: Schema.optional(Schema.Unknown)
})
type UserAdditionalFieldsCandidate = typeof UserAdditionalFieldsCandidateSchema.Type
const decodeUserAdditionalFieldsCandidateOption = Schema.decodeUnknownOption(
	UserAdditionalFieldsCandidateSchema
)

const validateUserAdditionalFieldsForWrite = (
	user: UserAdditionalFieldsCandidate
): void => {
	if (user.focusSubjectsJson !== undefined) {
		if (Option.isNone(decodeFocusSubjectsWriteOption(user.focusSubjectsJson))) {
			throw APIError.fromStatus("BAD_REQUEST", {
				message: "focusSubjectsJson must be an array of strings.",
				code: "INVALID_FOCUS_SUBJECTS"
			})
		}
	}
	if (user.gradeOrTrack !== undefined) {
		if (Option.isNone(decodeGradeOrTrackWriteOption(user.gradeOrTrack))) {
			throw APIError.fromStatus("BAD_REQUEST", {
				message: "gradeOrTrack must be a string.",
				code: "INVALID_GRADE_OR_TRACK"
			})
		}
	}
	if (user.schoolName !== undefined) {
		if (Option.isNone(decodeOptionalNullableStringOption(user.schoolName))) {
			throw APIError.fromStatus("BAD_REQUEST", {
				message: "schoolName must be a string or null.",
				code: "INVALID_SCHOOL_NAME"
			})
		}
	}
	if (user.targetSchoolName !== undefined) {
		if (Option.isNone(decodeOptionalNullableStringOption(user.targetSchoolName))) {
			throw APIError.fromStatus("BAD_REQUEST", {
				message: "targetSchoolName must be a string or null.",
				code: "INVALID_TARGET_SCHOOL_NAME"
			})
		}
	}
	if (user.onboardingCompleted !== undefined) {
		if (Option.isNone(decodeOnboardingCompletedWriteOption(user.onboardingCompleted))) {
			throw APIError.fromStatus("BAD_REQUEST", {
				message: "onboardingCompleted must be a boolean.",
				code: "INVALID_ONBOARDING_COMPLETED"
			})
		}
	}
}

export const makeAuthOptions = (config: AuthConfig): BetterAuthOptions => {
	assertProductionAuthSecret(config.NODE_ENV, config.BETTER_AUTH_SECRET)
	const isProduction = config.NODE_ENV === "production"
	const webOrigin = resolveWebOrigin(config)
	const socialProviders = resolveSocialProviders(config)
	const emailAndPasswordBase = {
		enabled: true,
		minPasswordLength: 8,
		revokeSessionsOnPasswordReset: true
	}

	const options: BetterAuthOptions = {
		appName: "Ahademy",
		baseURL: config.BETTER_AUTH_URL,
		secret: config.BETTER_AUTH_SECRET,
		trustedOrigins: [
			...parseTrustedOrigins(config.CORS_ORIGIN, config.WEB_ORIGIN)
		],
		emailAndPassword: emailAndPasswordBase,
		plugins: createAhademyAuthPlugins(config),
		session: {
			expiresIn: 60 * 60 * 24 * 30,
			updateAge: 60 * 60 * 24,
			cookieCache: {
				enabled: false
			}
		},
		account: {
			accountLinking: {
				enabled: true
			}
		},
		rateLimit: {
			enabled: isProduction,
			storage: "memory",
			window: 60,
			max: 100
		},
		advanced: {
			useSecureCookies: isProduction,
			defaultCookieAttributes: {
				sameSite: "lax",
				secure: isProduction,
				httpOnly: true
			}
		},
		onAPIError: {
			errorURL: `${webOrigin}/login`
		},
		user: {
			deleteUser: {
				enabled: true
			},
			changeEmail: {
				enabled: true
			},
			additionalFields: {
				...AHADEMY_USER_ADDITIONAL_FIELDS
			}
		},
		databaseHooks: {
			user: {
				create: {
					before: async (user) => {
						const parsed = decodeUserAdditionalFieldsCandidateOption(user)
						if (Option.isSome(parsed)) {
							validateUserAdditionalFieldsForWrite(parsed.value)
						}
						return { data: user }
					}
				},
				update: {
					before: async (user) => {
						const parsed = decodeUserAdditionalFieldsCandidateOption(user)
						if (Option.isSome(parsed)) {
							validateUserAdditionalFieldsForWrite(parsed.value)
						}
						return { data: user }
					}
				}
			}
		},
		hooks: {
			before: createAuthMiddleware(async (ctx) => {
				if (isAuthPathAllowedWhileBanned(ctx.path)) {
					return
				}
				const session = await getSessionFromCtx<{
					readonly banned?: boolean | null | undefined
					readonly banExpires?: string | Date | null | undefined
				}>(ctx)
				if (session?.user !== undefined && isActorCurrentlyBanned(session.user)) {
					throw APIError.fromStatus("FORBIDDEN", {
						message: "User account is banned",
						code: "USER_BANNED"
					})
				}
			})
		}
	}

	if (config.drizzleDb !== undefined) {
		options.database = drizzleAdapter(config.drizzleDb, {
			provider: "pg",
			usePlural: true,
			schema: authTables
		})
	}
	if (socialProviders !== undefined) {
		options.socialProviders = socialProviders
	}
	if (config.sendMail !== undefined) {
		const sendMail = config.sendMail
		options.emailAndPassword = {
			...emailAndPasswordBase,
			sendResetPassword: async ({ user, url }) => {
				const resetUrl = resolveAuthActionUrl(
					url,
					config.BETTER_AUTH_URL,
					webOrigin,
					"/login"
				)
				const safeResetUrl = escapeHtml(resetUrl)
				await dispatchConfiguredEmail(
					sendMail,
					config.EMAIL_FROM,
					user.email,
					"Reset your Ahademy password",
					`<p>Click the link to reset your password: <a href="${safeResetUrl}">${safeResetUrl}</a></p>`,
					`Click the link to reset your password: ${resetUrl}`
				)
			}
		}
		options.emailVerification = {
			sendVerificationEmail: async ({ user, url }) => {
				const verifyUrl = resolveAuthActionUrl(
					url,
					config.BETTER_AUTH_URL,
					webOrigin,
					"/"
				)
				const safeVerifyUrl = escapeHtml(verifyUrl)
				await dispatchConfiguredEmail(
					sendMail,
					config.EMAIL_FROM,
					user.email,
					"Verify your Ahademy email",
					`<p>Click the link to verify your email address: <a href="${safeVerifyUrl}">${safeVerifyUrl}</a></p>`,
					`Click the link to verify your email address: ${verifyUrl}`
				)
			}
		}
	}

	return options
}

export const makeAuth = (config: AuthConfig): Auth =>
	betterAuth(makeAuthOptions(config))

const RawAuthSessionResponseSchema = Schema.Struct({
	session: Schema.Struct({
		id: Schema.String,
		userId: Schema.String,
		expiresAt: Schema.Union([Schema.String, Schema.Date])
	}),
	user: Schema.Struct({
		id: Schema.String,
		email: Schema.String,
		name: Schema.optional(Schema.NullOr(Schema.String)),
		image: Schema.optional(Schema.NullOr(Schema.String)),
		role: Schema.optional(Schema.NullOr(Schema.String)),
		gradeOrTrack: Schema.optional(Schema.NullOr(Schema.String)),
		schoolName: Schema.optional(Schema.NullOr(Schema.String)),
		targetSchoolName: Schema.optional(Schema.NullOr(Schema.String)),
		onboardingCompleted: Schema.optional(Schema.NullOr(Schema.Boolean)),
		focusSubjectsJson: Schema.optional(Schema.Unknown),
		teacherVerificationStatus: Schema.optional(Schema.NullOr(Schema.String)),
		banned: Schema.optional(Schema.NullOr(Schema.Boolean)),
		banReason: Schema.optional(Schema.NullOr(Schema.String)),
		banExpires: Schema.optional(
			Schema.NullOr(Schema.Union([Schema.String, Schema.Date]))
		)
	})
})

const parseSessionDate = (value: string | Date): Date =>
	value instanceof Date ? value : new Date(value)

const normalizeAuthRole = (
	value: string | null | undefined
): "admin" | "user" | null | undefined => {
	if (value === "admin" || value === "user") {
		return value
	}
	return value === null ? null : undefined
}

export const resolveAuthSessionFromHeaders = (
	auth: Auth,
	headers: Headers,
	baseUrl: string
): Effect.Effect<Option.Option<AuthSessionRecord>> =>
	Effect.gen(function*() {
		const cookieHeader = headers.get("cookie")
		const authHeader = headers.get("authorization")
		if (
			(cookieHeader === null || cookieHeader.trim().length === 0) &&
			(authHeader === null || authHeader.trim().length === 0)
		) {
			return Option.none()
		}

		const forwardHeaders = new Headers()
		if (cookieHeader !== null && cookieHeader.trim().length > 0) {
			forwardHeaders.set("cookie", cookieHeader)
		}
		if (authHeader !== null && authHeader.trim().length > 0) {
			forwardHeaders.set("authorization", authHeader)
		}

		const sessionUrl = URL.parse(
			"/api/auth/get-session?disableCookieCache=true",
			baseUrl
		)?.toString()
		if (sessionUrl === undefined) {
			return Option.none()
		}
		const response = yield* Effect.tryPromise(() =>
			auth.handler(
				new Request(sessionUrl, {
					method: "GET",
					headers: forwardHeaders
				})
			)
		).pipe(Effect.option)

		if (Option.isNone(response) || !response.value.ok) {
			return Option.none()
		}

		const rawBody = yield* Effect.tryPromise(() =>
			response.value.json()
		).pipe(Effect.option)

		if (Option.isNone(rawBody) || rawBody.value === null) {
			return Option.none()
		}

		const decoded = yield* Schema.decodeUnknownEffect(
			RawAuthSessionResponseSchema
		)(rawBody.value).pipe(Effect.option)

		if (Option.isNone(decoded)) {
			return Option.none()
		}

		const { session, user } = decoded.value
		const actor: AuthUserActor = {
			id: UserId.make(user.id),
			email: user.email,
			name: user.name,
			image: user.image,
			role: normalizeAuthRole(user.role),
			gradeOrTrack: user.gradeOrTrack,
			schoolName: user.schoolName,
			targetSchoolName: user.targetSchoolName,
			onboardingCompleted: user.onboardingCompleted,
			focusSubjectsJson:
				user.focusSubjectsJson === undefined
					? undefined
					: Option.getOrElse(
							decodeFocusSubjectsWriteOption(user.focusSubjectsJson),
							(): ReadonlyArray<string> => []
						),
			teacherVerificationStatus: user.teacherVerificationStatus,
			banned: user.banned,
			banReason: user.banReason,
			banExpires:
				user.banExpires === undefined
					? undefined
					: user.banExpires === null
						? null
						: parseSessionDate(user.banExpires)
		}

		const record: AuthSessionRecord = {
			session: {
				id: session.id,
				userId: session.userId,
				expiresAt: parseSessionDate(session.expiresAt)
			},
			user: actor
		}

		return Option.some(record)
	})

export class AuthService extends Context.Service<AuthService, Auth>()(
	"@ahademy/auth/AuthService"
) {}

export const AuthServiceLive: Layer.Layer<AuthService, never, ServerEnv> =
	Layer.effect(
		AuthService,
		Effect.gen(function*() {
			const env = yield* ServerEnv
			return makeAuth({
				BETTER_AUTH_URL: env.BETTER_AUTH_URL,
				BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
				CORS_ORIGIN: env.CORS_ORIGIN,
				NODE_ENV: env.NODE_ENV,
				WEB_ORIGIN: env.WEB_ORIGIN,
				GOOGLE_CLIENT_ID: env.GOOGLE_CLIENT_ID,
				GOOGLE_CLIENT_SECRET: env.GOOGLE_CLIENT_SECRET,
				FACEBOOK_CLIENT_ID: env.FACEBOOK_CLIENT_ID,
				FACEBOOK_CLIENT_SECRET: env.FACEBOOK_CLIENT_SECRET,
				EMAIL_FROM: env.EMAIL_FROM
			})
		})
	)

export const AuthServiceManagedLive: Layer.Layer<
	AuthService,
	never,
	ServerEnv | MailService | AuthPgDatabase
> = Layer.effect(
	AuthService,
	Effect.gen(function*() {
		const env = yield* ServerEnv
		const mailer = yield* MailService
		const drizzleDb = yield* AuthPgDatabase

		return makeAuth({
			BETTER_AUTH_URL: env.BETTER_AUTH_URL,
			BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
			CORS_ORIGIN: env.CORS_ORIGIN,
			NODE_ENV: env.NODE_ENV,
			drizzleDb,
			sendMail: async (options) => {
				const baseMail = {
					to: options.to,
					subject: options.subject,
					html: options.html,
					...(options.text !== undefined ? { text: options.text } : {})
				}
				const message =
					options.from !== undefined
						? { ...baseMail, from: options.from }
						: baseMail
				await Effect.runPromise(mailer.sendMail(message))
			},
			WEB_ORIGIN: env.WEB_ORIGIN,
			GOOGLE_CLIENT_ID: env.GOOGLE_CLIENT_ID,
			GOOGLE_CLIENT_SECRET: env.GOOGLE_CLIENT_SECRET,
			FACEBOOK_CLIENT_ID: env.FACEBOOK_CLIENT_ID,
			FACEBOOK_CLIENT_SECRET: env.FACEBOOK_CLIENT_SECRET,
			EMAIL_FROM: env.EMAIL_FROM
		})
	})
)
