import { authTables } from "@ahademy/database"
import { UserId } from "@ahademy/domain"
import { makeServerEnvLayer } from "@ahademy/env/server"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	AHADEMY_USER_ADDITIONAL_FIELDS,
	AuthService,
	AuthServiceLive,
	createAhademyAuthPlugins,
	makeAuthOptions,
	parseTrustedOrigins,
	requireAdminActor,
	resolveSocialProviders,
	resolveWebOrigin,
	type SendMailOptions
} from "../src/index"

describe("@ahademy/auth", () => {
	it("registers admin, better-auth-harmony, and magic-link plugins and mirrors localhost trusted origins", () => {
		const plugins = createAhademyAuthPlugins()
		expect(plugins).toHaveLength(3)
		expect(plugins[0]?.id).toBe("admin")
		expect(plugins[1]?.id).toBe("harmony-email")
		expect(plugins[2]?.id).toBe("magic-link")

		const origins = parseTrustedOrigins(
			"http://localhost:3001, https://ahademy.vn ",
			"http://localhost:5173"
		)
		expect(origins).toEqual([
			"http://localhost:5173",
			"http://127.0.0.1:5173",
			"http://localhost:3001",
			"http://127.0.0.1:3001",
			"https://ahademy.vn"
		])
	})

	it("rewrites magic-link verification URLs to WEB_ORIGIN and dispatches sendMail", async () => {
		const sentEmails: Array<SendMailOptions> = []
		const plugins = createAhademyAuthPlugins({
			BETTER_AUTH_URL: "https://api.ahademy.vn",
			CORS_ORIGIN: "https://ahademy.vn",
			WEB_ORIGIN: "https://app.ahademy.vn",
			EMAIL_FROM: "noreply@ahademy.vn",
			sendMail: async (mail) => {
				sentEmails.push(mail)
			}
		})
		// SAFETY: Better Auth magicLink plugin stores sendMagicLink on its options object.
		const magicLinkPlugin = plugins.find((p) => p.id === "magic-link") as
			| {
					readonly options: {
						readonly sendMagicLink: (data: {
							readonly email: string
							readonly url: string
							readonly token: string
						}) => Promise<void>
					}
			  }
			| undefined

		expect(magicLinkPlugin).toBeDefined()
		await magicLinkPlugin?.options.sendMagicLink({
			email: "student@ahademy.vn",
			url: "https://api.ahademy.vn/api/auth/magic-link/verify?token=tok_123",
			token: "tok_123"
		})

		expect(sentEmails).toEqual([
			{
				to: "student@ahademy.vn",
				subject: "Sign in to Ahademy",
				html: '<p>Click the link to sign in: <a href="https://app.ahademy.vn/api/auth/magic-link/verify?token=tok_123">https://app.ahademy.vn/api/auth/magic-link/verify?token=tok_123</a></p>',
				from: "noreply@ahademy.vn"
			}
		])
	})

	it("resolves Google and Facebook socialProviders only when both clientId and clientSecret are present", () => {
		expect(resolveSocialProviders({})).toBeUndefined()
		expect(
			resolveSocialProviders({
				GOOGLE_CLIENT_ID: "google-id-only"
			})
		).toBeUndefined()

		const googleOnly = resolveSocialProviders({
			GOOGLE_CLIENT_ID: "google-id",
			GOOGLE_CLIENT_SECRET: "google-secret",
			FACEBOOK_CLIENT_ID: "   "
		})
		expect(googleOnly).toEqual({
			google: {
				clientId: "google-id",
				clientSecret: "google-secret"
			}
		})

		const both = resolveSocialProviders({
			GOOGLE_CLIENT_ID: "google-id",
			GOOGLE_CLIENT_SECRET: "google-secret",
			FACEBOOK_CLIENT_ID: "fb-id",
			FACEBOOK_CLIENT_SECRET: "fb-secret"
		})
		expect(both).toEqual({
			google: {
				clientId: "google-id",
				clientSecret: "google-secret"
			},
			facebook: {
				clientId: "fb-id",
				clientSecret: "fb-secret"
			}
		})
	})

	it.effect("enforces admin role and rejects banned actors in requireAdminActor", () =>
		Effect.gen(function*() {
			const forbidden = yield* Effect.flip(
				requireAdminActor({
					id: UserId.make("u-student"),
					email: "student@ahademy.vn",
					role: "user",
					banned: false
				})
			)
			expect(forbidden._tag).toBe("ForbiddenAdminError")

			const banned = yield* Effect.flip(
				requireAdminActor({
					id: UserId.make("u-banned-admin"),
					email: "banned@ahademy.vn",
					role: "admin",
					banned: true,
					banReason: "Account compromised"
				})
			)
			expect(banned._tag).toBe("UserBannedError")
		})
	)

	it.effect("constructs AuthService from ServerEnv layer with production session, cookie, rateLimit, and user policies", () =>
		Effect.gen(function*() {
			const auth = yield* AuthService
			expect(auth.handler).toBeInstanceOf(Function)
			const options = makeAuthOptions({
				BETTER_AUTH_URL: "https://api.ahademy.vn",
				BETTER_AUTH_SECRET: "production-secret-at-least-32-characters-long",
				CORS_ORIGIN: "https://ahademy.vn",
				NODE_ENV: "production",
				GOOGLE_CLIENT_ID: "google-id",
				GOOGLE_CLIENT_SECRET: "google-secret"
			})
			expect(options.appName).toBe("Ahademy")
			expect(options.emailAndPassword).toEqual({
				enabled: true,
				minPasswordLength: 8
			})
			expect(options.session).toEqual({
				expiresIn: 60 * 60 * 24 * 30,
				updateAge: 60 * 60 * 24,
				cookieCache: {
					enabled: true,
					maxAge: 300,
					strategy: "jwe"
				}
			})
			expect(options.account).toEqual({
				accountLinking: {
					enabled: true,
					trustedProviders: ["google", "facebook"]
				}
			})
			expect(options.rateLimit).toEqual({
				enabled: true,
				storage: "memory",
				window: 60,
				max: 100
			})
			expect(options.advanced?.useSecureCookies).toBe(true)
			expect(options.advanced?.defaultCookieAttributes).toEqual({
				sameSite: "lax",
				secure: true,
				httpOnly: true
			})
			expect(options.onAPIError?.errorURL).toBe("https://ahademy.vn/login")
			expect(options.user?.deleteUser?.enabled).toBe(true)
			expect(options.user?.changeEmail?.enabled).toBe(true)
			expect(options.user?.additionalFields).toEqual(
				AHADEMY_USER_ADDITIONAL_FIELDS
			)
			expect(AHADEMY_USER_ADDITIONAL_FIELDS.targetSchoolName).toEqual({
				type: "string",
				required: false,
				defaultValue: "",
				input: true
			})
			expect(AHADEMY_USER_ADDITIONAL_FIELDS.onboardingCompleted).toEqual({
				type: "boolean",
				required: false,
				defaultValue: false,
				input: true
			})
			expect(
				resolveWebOrigin({
					BETTER_AUTH_URL: "https://api.ahademy.vn",
					CORS_ORIGIN: "https://ahademy.vn"
				})
			).toBe("https://ahademy.vn")
		}).pipe(
			Effect.provide(AuthServiceLive),
			Effect.provide(
				makeServerEnvLayer({
					APP_ENV: "production",
					NODE_ENV: "production",
					PORT: 3000,
					HOST: "0.0.0.0",
					DATABASE_URL: "postgresql://localhost:5432/ahademy",
					BETTER_AUTH_SECRET: "production-secret-at-least-32-characters-long",
					BETTER_AUTH_URL: "https://api.ahademy.vn",
					CORS_ORIGIN: "https://ahademy.vn",
					R2_BUCKET_NAME: "ahademy-packs",
					R2_PUBLIC_URL: "https://packs.ahademy.vn",
					GOOGLE_CLIENT_ID: "google-id",
					GOOGLE_CLIENT_SECRET: "google-secret"
				})
			)
		)
	)

	it("wires drizzleAdapter with authTables when drizzleDb is provided", () => {
		const fakeDb = { dummy: true }
		const options = makeAuthOptions({
			BETTER_AUTH_URL: "https://api.ahademy.vn",
			BETTER_AUTH_SECRET: "production-secret-at-least-32-characters-long",
			CORS_ORIGIN: "https://ahademy.vn",
			NODE_ENV: "production",
			drizzleDb: fakeDb
		})
		expect(options.database).toBeDefined()
		if (options.database instanceof Function) {
			// SAFETY: Better Auth drizzleAdapter returns an adapter factory taking a context options object.
			const adapterFactory = options.database as (ctx: {
				options: Record<string, never>
			}) => {
				id: string
				options: { schema: object; provider: string; usePlural: boolean }
			}
			const adapter = adapterFactory({ options: {} })
			expect(adapter.id).toBe("drizzle")
			expect(adapter.options.schema).toBe(authTables)
			expect(adapter.options.provider).toBe("pg")
			expect(adapter.options.usePlural).toBe(true)
		}
	})
})
