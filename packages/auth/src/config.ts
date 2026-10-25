import { ServerEnv } from "@ahademy/env/server"
import { betterAuth, type BetterAuthOptions } from "better-auth"
import { emailHarmony } from "better-auth-harmony"
import { Context, Effect, Layer } from "effect"

export interface AuthConfig {
	readonly BETTER_AUTH_URL: string
	readonly BETTER_AUTH_SECRET: string
	readonly CORS_ORIGIN: string
	readonly NODE_ENV: "development" | "production" | "test"
}

export interface AuthSessionRecord {
	readonly session: {
		readonly id: string
		readonly userId: string
		readonly expiresAt: Date
	}
	readonly user: {
		readonly id: string
		readonly email: string
		readonly name?: string | null | undefined
		readonly image?: string | null | undefined
	}
}

export interface Auth {
	readonly handler: (request: Request) => Promise<Response>
	readonly options: BetterAuthOptions
}

export const createAhademyAuthPlugins = () => [
	emailHarmony({
		allowNormalizedSignin: true
	})
]

export const parseTrustedOrigins = (corsOrigin: string): ReadonlyArray<string> =>
	corsOrigin
		.split(",")
		.map((origin) => origin.trim())
		.filter((origin) => origin.length > 0)

export const makeAuthOptions = (config: AuthConfig): BetterAuthOptions => ({
	appName: "Ahademy",
	baseURL: config.BETTER_AUTH_URL,
	secret: config.BETTER_AUTH_SECRET,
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
