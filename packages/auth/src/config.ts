import { authTables } from "@ahademy/database"
import {
	ForbiddenAdminError,
	UserBannedError,
	type UserId
} from "@ahademy/domain"
import { ServerEnv } from "@ahademy/env/server"
import {
	betterAuth,
	type BetterAuthOptions,
	type BetterAuthPlugin
} from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { admin } from "better-auth/plugins/admin"
import { magicLink } from "better-auth/plugins/magic-link"
import { emailHarmony } from "better-auth-harmony"
import { Context, Effect, Layer } from "effect"

export interface SendMailOptions {
	readonly to: string
	readonly subject: string
	readonly html: string
	readonly from?: string | undefined
}

export interface SendMailFn {
	(options: SendMailOptions): Promise<void>
}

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
	readonly drizzleDb?: Record<string, unknown> | undefined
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

const splitOrigins = (rawOrigins: string): ReadonlyArray<string> =>
	rawOrigins
		.split(",")
		.map((origin) => origin.trim())
		.filter((origin) => origin.length > 0)

export const resolveWebOrigin = (
	config: Pick<AuthConfig, "BETTER_AUTH_URL" | "CORS_ORIGIN" | "WEB_ORIGIN">
): string => {
	const explicitWebOrigin = config.WEB_ORIGIN?.trim()
	if (explicitWebOrigin && explicitWebOrigin.length > 0) {
		return explicitWebOrigin
	}
	const firstCorsOrigin = splitOrigins(config.CORS_ORIGIN)[0]
	return firstCorsOrigin ?? config.BETTER_AUTH_URL
}

export const parseTrustedOrigins = (
	corsOrigin: string,
	webOrigin?: string | undefined
): ReadonlyArray<string> => {
	const rawList = [
		...(webOrigin !== undefined ? splitOrigins(webOrigin) : []),
		...splitOrigins(corsOrigin)
	]
	const deduplicated = new Set<string>()
	for (const origin of rawList) {
		deduplicated.add(origin)
		if (origin.includes("localhost")) {
			deduplicated.add(origin.replace("localhost", "127.0.0.1"))
		}
	}
	return [...deduplicated]
}

const isNonEmptyCredential = (value: string | undefined): value is string =>
	typeof value === "string" && value.trim().length > 0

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

	return {
		...(hasGoogle
			? {
					google: {
						clientId: config.GOOGLE_CLIENT_ID,
						clientSecret: config.GOOGLE_CLIENT_SECRET
					}
			  }
			: {}),
		...(hasFacebook
			? {
					facebook: {
						clientId: config.FACEBOOK_CLIENT_ID,
						clientSecret: config.FACEBOOK_CLIENT_SECRET
					}
			  }
			: {})
	}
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
		...(config?.WEB_ORIGIN !== undefined
			? { WEB_ORIGIN: config.WEB_ORIGIN }
			: {})
	})

	return [
		admin(),
		emailHarmony({
			allowNormalizedSignin: true
		}),
		magicLink({
			sendMagicLink: async ({ email, url }) => {
				const magicLinkUrl = url.replace(baseUrl, webOrigin)
				if (config?.sendMail !== undefined) {
					await config.sendMail({
						to: email,
						subject: "Sign in to Ahademy",
						html: `<p>Click the link to sign in: <a href="${magicLinkUrl}">${magicLinkUrl}</a></p>`,
						...(config.EMAIL_FROM !== undefined
							? { from: config.EMAIL_FROM }
							: {})
					})
				}
			}
		})
	]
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
		if (actor.banned === true) {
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

export const makeAuthOptions = (config: AuthConfig): BetterAuthOptions => {
	const isProduction = config.NODE_ENV === "production"
	const webOrigin = resolveWebOrigin(config)
	const socialProviders = resolveSocialProviders(config)

	return {
		appName: "Ahademy",
		baseURL: config.BETTER_AUTH_URL,
		secret: config.BETTER_AUTH_SECRET,
		...(config.drizzleDb !== undefined
			? {
					database: drizzleAdapter(config.drizzleDb, {
						provider: "pg",
						usePlural: true,
						schema: authTables
					})
			  }
			: {}),
		trustedOrigins: [
			...parseTrustedOrigins(config.CORS_ORIGIN, config.WEB_ORIGIN)
		],
		emailAndPassword: {
			enabled: true,
			minPasswordLength: 8
		},
		...(socialProviders !== undefined ? { socialProviders } : {}),
		plugins: createAhademyAuthPlugins(config),
		session: {
			expiresIn: 60 * 60 * 24 * 30,
			updateAge: 60 * 60 * 24,
			cookieCache: {
				enabled: isProduction,
				maxAge: 300,
				strategy: "jwe"
			}
		},
		account: {
			accountLinking: {
				enabled: true,
				trustedProviders: ["google", "facebook"]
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
		databaseHooks: {}
	}
}

export const makeAuth = (config: AuthConfig): Auth =>
	betterAuth(makeAuthOptions(config)) as unknown as Auth

export const createAuth = makeAuth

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
				...(env.WEB_ORIGIN !== undefined ? { WEB_ORIGIN: env.WEB_ORIGIN } : {}),
				...(env.GOOGLE_CLIENT_ID !== undefined
					? { GOOGLE_CLIENT_ID: env.GOOGLE_CLIENT_ID }
					: {}),
				...(env.GOOGLE_CLIENT_SECRET !== undefined
					? { GOOGLE_CLIENT_SECRET: env.GOOGLE_CLIENT_SECRET }
					: {}),
				...(env.FACEBOOK_CLIENT_ID !== undefined
					? { FACEBOOK_CLIENT_ID: env.FACEBOOK_CLIENT_ID }
					: {}),
				...(env.FACEBOOK_CLIENT_SECRET !== undefined
					? { FACEBOOK_CLIENT_SECRET: env.FACEBOOK_CLIENT_SECRET }
					: {}),
				...(env.EMAIL_FROM !== undefined ? { EMAIL_FROM: env.EMAIL_FROM } : {})
			})
		})
	)
