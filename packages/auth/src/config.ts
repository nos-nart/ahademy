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
import { emailHarmony } from "better-auth-harmony"
import { Context, Effect, Layer } from "effect"

export interface AuthConfig {
	readonly BETTER_AUTH_URL: string
	readonly BETTER_AUTH_SECRET: string
	readonly CORS_ORIGIN: string
	readonly NODE_ENV: "development" | "production" | "test"
	readonly drizzleDb?: Record<string, unknown> | undefined
}

export interface AuthUserActor {
	readonly id: UserId
	readonly email: string
	readonly name?: string | null | undefined
	readonly image?: string | null | undefined
	readonly role?: "admin" | "user" | null | undefined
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

export const createAhademyAuthPlugins = (): Array<BetterAuthPlugin> => [
	admin(),
	emailHarmony({
		allowNormalizedSignin: true
	})
]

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

export const parseTrustedOrigins = (corsOrigin: string): ReadonlyArray<string> =>
	corsOrigin
		.split(",")
		.map((origin) => origin.trim())
		.filter((origin) => origin.length > 0)

export const makeAuthOptions = (config: AuthConfig): BetterAuthOptions => ({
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
	trustedOrigins: [...parseTrustedOrigins(config.CORS_ORIGIN)],
	advanced: {
		useSecureCookies: config.NODE_ENV === "production"
	},
	plugins: createAhademyAuthPlugins()
})

export const makeAuth = (config: AuthConfig): Auth =>
	betterAuth(makeAuthOptions(config)) as unknown as Auth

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
				NODE_ENV: env.NODE_ENV
			})
		})
	)
