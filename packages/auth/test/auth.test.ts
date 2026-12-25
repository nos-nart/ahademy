import { authTables } from "@ahademy/database"
import { UserId } from "@ahademy/domain"
import { makeServerEnvLayer } from "@ahademy/env/server"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import {
	AHADEMY_USER_ADDITIONAL_FIELDS,
	AuthService,
	AuthServiceLive,
	createAhademyAuthPlugins,
	isAuthPathAllowedWhileBanned,
	makeAuth,
	makeAuthOptions,
	normalizeOrigin,
	parseTrustedOrigins,
	requireAdminActor,
	resolveAuthActionUrl,
	resolveAuthSessionFromHeaders,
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

	it("keeps magic-link verification endpoint on BETTER_AUTH_URL while resolving callbackURL to WEB_ORIGIN and dispatching sendMail", async () => {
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
		await magicLinkPlugin?.options.sendMagicLink({
			email: "student@ahademy.vn",
			url: "https://api.ahademy.vn/api/auth/magic-link/verify?token=tok_456&callbackURL=%2Fonboarding",
			token: "tok_456"
		})

		const expectedDefaultRawUrl =
			"https://api.ahademy.vn/api/auth/magic-link/verify?token=tok_123&callbackURL=https%3A%2F%2Fapp.ahademy.vn%2F"
		const expectedRelativeRawUrl =
			"https://api.ahademy.vn/api/auth/magic-link/verify?token=tok_456&callbackURL=https%3A%2F%2Fapp.ahademy.vn%2Fonboarding"
		const expectedDefaultUrl =
			"https://api.ahademy.vn/api/auth/magic-link/verify?token=tok_123&amp;callbackURL=https%3A%2F%2Fapp.ahademy.vn%2F"
		const expectedRelativeUrl =
			"https://api.ahademy.vn/api/auth/magic-link/verify?token=tok_456&amp;callbackURL=https%3A%2F%2Fapp.ahademy.vn%2Fonboarding"

		expect(sentEmails).toEqual([
			{
				to: "student@ahademy.vn",
				subject: "Sign in to Ahademy",
				html: `<p>Click the link to sign in: <a href="${expectedDefaultUrl}">${expectedDefaultUrl}</a></p>`,
				text: `Click the link to sign in: ${expectedDefaultRawUrl}`,
				from: "noreply@ahademy.vn"
			},
			{
				to: "student@ahademy.vn",
				subject: "Sign in to Ahademy",
				html: `<p>Click the link to sign in: <a href="${expectedRelativeUrl}">${expectedRelativeUrl}</a></p>`,
				text: `Click the link to sign in: ${expectedRelativeRawUrl}`,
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

			const futureBan = yield* Effect.flip(
				requireAdminActor({
					id: UserId.make("u-future-banned-admin"),
					email: "tempbanned@ahademy.vn",
					role: "admin",
					banned: true,
					banReason: "Temporary lockout",
					banExpires: new Date(Date.now() + 60_000)
				})
			)
			expect(futureBan._tag).toBe("UserBannedError")

			const expiredBanAdmin = yield* requireAdminActor({
				id: UserId.make("u-expired-ban-admin"),
				email: "restored@ahademy.vn",
				role: "admin",
				banned: true,
				banReason: "Expired cooldown",
				banExpires: new Date(Date.now() - 60_000)
			})
			expect(expiredBanAdmin.id).toBe(UserId.make("u-expired-ban-admin"))
		})
	)

	it("fails closed in production when BETTER_AUTH_SECRET is short or uses the dev fallback, and wires emailVerification + sendResetPassword when sendMail is provided", async () => {
		expect(() =>
			makeAuthOptions({
				BETTER_AUTH_URL: "https://api.ahademy.vn",
				BETTER_AUTH_SECRET: "ahademy-development-secret-at-least-32-characters",
				CORS_ORIGIN: "https://ahademy.vn",
				NODE_ENV: "production"
			})
		).toThrow(/BETTER_AUTH_SECRET/)

		expect(() =>
			makeAuthOptions({
				BETTER_AUTH_URL: "https://api.ahademy.vn",
				BETTER_AUTH_SECRET: "short-secret",
				CORS_ORIGIN: "https://ahademy.vn",
				NODE_ENV: "production"
			})
		).toThrow(/BETTER_AUTH_SECRET/)

		const sentEmails: Array<SendMailOptions> = []
		const options = makeAuthOptions({
			BETTER_AUTH_URL: "https://api.ahademy.vn",
			BETTER_AUTH_SECRET: "production-secret-at-least-32-characters-long",
			CORS_ORIGIN: "https://ahademy.vn",
			WEB_ORIGIN: "https://app.ahademy.vn",
			EMAIL_FROM: "noreply@ahademy.vn",
			NODE_ENV: "production",
			sendMail: async (mail) => {
				sentEmails.push(mail)
			}
		})

		expect(options.emailVerification?.sendVerificationEmail).toBeInstanceOf(
			Function
		)
		expect(options.emailAndPassword?.sendResetPassword).toBeInstanceOf(Function)

		await options.emailVerification?.sendVerificationEmail?.(
			{
				user: {
					id: "u-1",
					email: "learner@ahademy.vn",
					name: "Learner",
					emailVerified: false,
					createdAt: new Date(),
					updatedAt: new Date()
				},
				url: "https://api.ahademy.vn/api/auth/verify-email?token=ver_1&callbackURL=%2Fsettings",
				token: "ver_1"
			},
			undefined
		)
		await options.emailAndPassword?.sendResetPassword?.(
			{
				user: {
					id: "u-1",
					email: "learner@ahademy.vn",
					name: "Learner",
					emailVerified: true,
					createdAt: new Date(),
					updatedAt: new Date()
				},
				url: "https://api.ahademy.vn/api/auth/reset-password/rst_1?callbackURL=",
				token: "rst_1"
			},
			undefined
		)

		expect(sentEmails).toHaveLength(2)
		expect(sentEmails[0]?.html).toContain(
			"https://api.ahademy.vn/api/auth/verify-email?token=ver_1&amp;callbackURL=https%3A%2F%2Fapp.ahademy.vn%2Fsettings"
		)
		expect(sentEmails[1]?.html).toContain(
			"https://api.ahademy.vn/api/auth/reset-password/rst_1?callbackURL=https%3A%2F%2Fapp.ahademy.vn%2Flogin"
		)
	})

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
				minPasswordLength: 8,
				revokeSessionsOnPasswordReset: true
			})
			expect(options.session).toEqual({
				expiresIn: 60 * 60 * 24 * 30,
				updateAge: 60 * 60 * 24,
				cookieCache: {
					enabled: false
				}
			})
			expect(options.account).toEqual({
				accountLinking: {
					enabled: true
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
			expect(AHADEMY_USER_ADDITIONAL_FIELDS.focusSubjectsJson).toMatchObject({
				type: "json",
				required: false,
				input: true
			})
			expect(AHADEMY_USER_ADDITIONAL_FIELDS.focusSubjectsJson.defaultValue()).toEqual([])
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

	it("rejects origin-prefix spoofing in resolveAuthActionUrl", () => {
		const spoofedCallback =
			"https://api.ahademy.vn/api/auth/magic-link/verify?token=t1&callbackURL=https%3A%2F%2Fapi.ahademy.vn.evil.com%2Fpwn&newUserCallbackURL=https%3A%2F%2Fevil.example%2Fsteal&errorCallbackURL=https%3A%2F%2Fapp.ahademy.vn.evil.com%2Ferr"
		const rewrittenCallback = resolveAuthActionUrl(
			spoofedCallback,
			"https://api.ahademy.vn",
			"https://app.ahademy.vn"
		)
		const parsedSpoofed = new URL(rewrittenCallback)
		expect(parsedSpoofed.searchParams.get("callbackURL")).toBe(
			"https://app.ahademy.vn/"
		)
		expect(parsedSpoofed.searchParams.get("newUserCallbackURL")).toBe(
			"https://app.ahademy.vn/"
		)
		expect(parsedSpoofed.searchParams.get("errorCallbackURL")).toBe(
			"https://app.ahademy.vn/"
		)

		const allowedTargetCallback =
			"https://api.ahademy.vn/api/auth/magic-link/verify?token=t1&callbackURL=https%3A%2F%2Fapp.ahademy.vn%2Fonboarding"
		const rewrittenAllowed = new URL(
			resolveAuthActionUrl(
				allowedTargetCallback,
				"https://api.ahademy.vn",
				"https://app.ahademy.vn"
			)
		)
		expect(rewrittenAllowed.searchParams.get("callbackURL")).toBe(
			"https://app.ahademy.vn/onboarding"
		)

		const spoofedDirect = "https://api.ahademy.vn.evil.com/pwn"
		const rewrittenDirect = resolveAuthActionUrl(
			spoofedDirect,
			"https://api.ahademy.vn",
			"https://app.ahademy.vn"
		)
		expect(rewrittenDirect).toBe(spoofedDirect)

		const foreignOriginApiAuth =
			"https://evil.com/api/auth/magic-link/verify?token=t1&callbackURL=%2Fsettings"
		expect(
			resolveAuthActionUrl(
				foreignOriginApiAuth,
				"https://api.ahademy.vn",
				"https://app.ahademy.vn"
			)
		).toBe(foreignOriginApiAuth)

		const backslashCallback =
			"https://api.ahademy.vn/api/auth/magic-link/verify?token=t1&callbackURL=%2F%5Cevil.com&newUserCallbackURL=%2Fonboarding&errorCallbackURL=%2F%2Fevil.com"
		const rewrittenAllCallbacks = resolveAuthActionUrl(
			backslashCallback,
			"https://api.ahademy.vn",
			"https://app.ahademy.vn"
		)
		const parsedRewrittenAll = new URL(rewrittenAllCallbacks)
		expect(parsedRewrittenAll.searchParams.get("callbackURL")).toBe(
			"https://app.ahademy.vn/"
		)
		expect(parsedRewrittenAll.searchParams.get("newUserCallbackURL")).toBe(
			"https://app.ahademy.vn/onboarding"
		)
		expect(parsedRewrittenAll.searchParams.get("errorCallbackURL")).toBe(
			"https://app.ahademy.vn/"
		)

		const sameOriginUnsafeCallback =
			"https://ahademy.vn/api/auth/magic-link/verify?token=t1&callbackURL=%2F%2Fevil.com&newUserCallbackURL=%2Fapi%2Fauth%2Fsign-out&errorCallbackURL=https%3A%2F%2Fevil.example%2Fboom"
		const parsedSameOrigin = new URL(
			resolveAuthActionUrl(
				sameOriginUnsafeCallback,
				"https://ahademy.vn",
				"https://ahademy.vn"
			)
		)
		expect(parsedSameOrigin.searchParams.get("callbackURL")).toBe(
			"https://ahademy.vn/"
		)
		expect(parsedSameOrigin.searchParams.get("newUserCallbackURL")).toBe(
			"https://ahademy.vn/"
		)
		expect(parsedSameOrigin.searchParams.get("errorCallbackURL")).toBe(
			"https://ahademy.vn/"
		)
	})

	it("canonicalizes trailing-slash origins, HTML-escapes email action links, and disables cookieCache on RPC session verification", async () => {
		expect(
			resolveWebOrigin({
				BETTER_AUTH_URL: "https://api.ahademy.vn/",
				CORS_ORIGIN: "https://ahademy.vn/",
				WEB_ORIGIN: "https://app.ahademy.vn///"
			})
		).toBe("https://app.ahademy.vn")
		expect(
			parseTrustedOrigins("https://ahademy.vn/,", "http://localhost:5173/")
		).toEqual([
			"http://localhost:5173",
			"http://127.0.0.1:5173",
			"https://ahademy.vn"
		])

		const sentEmails: Array<SendMailOptions> = []
		const plugins = createAhademyAuthPlugins({
			BETTER_AUTH_URL: "https://api.ahademy.vn/",
			CORS_ORIGIN: "https://ahademy.vn/",
			sendMail: async (mail) => {
				sentEmails.push(mail)
			}
		})
		const magicPlugin = plugins.find((plugin) => plugin.id === "magic-link")
		if (magicPlugin?.id === "magic-link" && magicPlugin.options !== undefined) {
			await magicPlugin.options.sendMagicLink({
				email: "student@ahademy.vn",
				url: 'https://api.ahademy.vn/api/auth/magic-link/verify?token=t1&a="<b>',
				token: "t1"
			})
		}
		expect(sentEmails).toHaveLength(1)
		expect(sentEmails[0]?.html).toContain("&amp;a=%22%3Cb%3E&amp;callbackURL=")
		expect(sentEmails[0]?.html).not.toContain("<b>")

		const requestedUrls: Array<string> = []
		const fakeAuth = {
			handler: async (request: Request) => {
				requestedUrls.push(request.url)
				return new Response(
					JSON.stringify({
						session: {
							id: "sess-1",
							userId: "user-1",
							expiresAt: "2030-01-01T00:00:00.000Z"
						},
						user: {
							id: "user-1",
							email: "student@ahademy.vn",
							role: "user",
							focusSubjectsJson: ["math", "physics"]
						}
					}),
					{
						status: 200,
						headers: { "content-type": "application/json" }
					}
				)
			},
			options: makeAuthOptions({
				BETTER_AUTH_URL: "https://api.ahademy.vn",
				BETTER_AUTH_SECRET: "production-secret-at-least-32-characters-long",
				CORS_ORIGIN: "https://ahademy.vn",
				NODE_ENV: "production"
			})
		}
		const headers = new Headers({ cookie: "better-auth.session_token=abc" })
		const resolvedSession = await Effect.runPromise(
			resolveAuthSessionFromHeaders(fakeAuth, headers, "https://api.ahademy.vn")
		)
		expect(requestedUrls[0]).toBe(
			"https://api.ahademy.vn/api/auth/get-session?disableCookieCache=true"
		)
		expect(Option.isSome(resolvedSession)).toBe(true)
		if (Option.isSome(resolvedSession)) {
			expect(resolvedSession.value.user.focusSubjectsJson).toEqual([
				"math",
				"physics"
			])
		}
	})

	it("rejects non-HTTP(S) origins, lookalike localhost hosts, unsafe callback schemes/control chars, blank EMAIL_FROM, and invalid session baseUrl", async () => {
		expect(normalizeOrigin("javascript:alert(1)")).toBeUndefined()
		expect(normalizeOrigin("file:///etc/passwd")).toBeUndefined()
		expect(normalizeOrigin("not-a-valid-origin")).toBeUndefined()
		expect(normalizeOrigin("https://ahademy.vn/path")).toBe(
			"https://ahademy.vn"
		)

		expect(
			parseTrustedOrigins(
				"https://localhost.evil.com, http://localhost:3001, javascript:alert(1)"
			)
		).toEqual([
			"https://localhost.evil.com",
			"http://localhost:3001",
			"http://127.0.0.1:3001"
		])

		const unsafeCallbacksUrl =
			"https://api.ahademy.vn/api/auth/magic-link/verify?token=t1&callbackURL=javascript%3Aalert(1)&newUserCallbackURL=%2F%09%2Fevil.com&errorCallbackURL=%2Fapi%2Fauth%2Fsign-out"
		const sanitizedUrl = new URL(
			resolveAuthActionUrl(
				unsafeCallbacksUrl,
				"https://api.ahademy.vn",
				"https://app.ahademy.vn"
			)
		)
		expect(sanitizedUrl.searchParams.get("callbackURL")).toBe(
			"https://app.ahademy.vn/"
		)
		expect(sanitizedUrl.searchParams.get("newUserCallbackURL")).toBe(
			"https://app.ahademy.vn/"
		)
		expect(sanitizedUrl.searchParams.get("errorCallbackURL")).toBe(
			"https://app.ahademy.vn/"
		)

		const sentEmails: Array<SendMailOptions> = []
		const plugins = createAhademyAuthPlugins({
			BETTER_AUTH_URL: "https://api.ahademy.vn",
			CORS_ORIGIN: "https://ahademy.vn",
			EMAIL_FROM: "   ",
			sendMail: async (mail) => {
				sentEmails.push(mail)
			}
		})
		const magicPlugin = plugins.find((plugin) => plugin.id === "magic-link")
		if (magicPlugin?.id === "magic-link" && magicPlugin.options !== undefined) {
			await magicPlugin.options.sendMagicLink({
				email: "student@ahademy.vn",
				url: "https://api.ahademy.vn/api/auth/magic-link/verify?token=t1",
				token: "t1"
			})
		}
		expect(sentEmails).toHaveLength(1)
		expect("from" in (sentEmails[0] ?? {})).toBe(false)

		const fakeAuth = {
			handler: async () => new Response("null", { status: 200 }),
			options: makeAuthOptions({
				BETTER_AUTH_URL: "https://api.ahademy.vn",
				BETTER_AUTH_SECRET: "production-secret-at-least-32-characters-long",
				CORS_ORIGIN: "https://ahademy.vn",
				NODE_ENV: "production"
			})
		}
		const invalidBaseSession = await Effect.runPromise(
			resolveAuthSessionFromHeaders(
				fakeAuth,
				new Headers({ cookie: "better-auth.session_token=abc" }),
				"not-a-valid-base-url"
			)
		)
		expect(Option.isNone(invalidBaseSession)).toBe(true)
	})

	it("preserves revokeSessionsOnPasswordReset with sendMail, excludes banned paths properly, and defines before hook", async () => {
		const optionsWithMail = makeAuthOptions({
			BETTER_AUTH_URL: "https://api.ahademy.vn",
			BETTER_AUTH_SECRET: "production-secret-at-least-32-characters-long",
			CORS_ORIGIN: "https://ahademy.vn",
			NODE_ENV: "production",
			sendMail: async () => {}
		})
		expect(optionsWithMail.emailAndPassword).toMatchObject({
			enabled: true,
			minPasswordLength: 8,
			revokeSessionsOnPasswordReset: true
		})
		expect(optionsWithMail.session?.cookieCache).toEqual({
			enabled: false
		})
		expect(optionsWithMail.account?.accountLinking).toEqual({
			enabled: true
		})
		expect(optionsWithMail.hooks?.before).toBeInstanceOf(Function)

		expect(isAuthPathAllowedWhileBanned("/sign-out")).toBe(true)
		expect(isAuthPathAllowedWhileBanned("/api/auth/sign-out")).toBe(true)
		expect(isAuthPathAllowedWhileBanned("/get-session")).toBe(true)
		expect(isAuthPathAllowedWhileBanned("/sign-in/email")).toBe(true)
		expect(isAuthPathAllowedWhileBanned("/reset-password")).toBe(true)
		expect(isAuthPathAllowedWhileBanned("/update-user")).toBe(false)
		expect(isAuthPathAllowedWhileBanned("/api/auth/update-user")).toBe(false)
		expect(isAuthPathAllowedWhileBanned("/change-email")).toBe(false)
		expect(isAuthPathAllowedWhileBanned("/delete-user")).toBe(false)
		expect(isAuthPathAllowedWhileBanned("/link-social")).toBe(false)

		const statelessAuth = makeAuth({
			BETTER_AUTH_URL: "http://localhost:3000",
			BETTER_AUTH_SECRET: "dev-secret-at-least-32-characters-long-123",
			CORS_ORIGIN: "http://localhost:5173",
			NODE_ENV: "test"
		})
		expect(statelessAuth.options.hooks?.before).toBeInstanceOf(Function)
	})

	it("rejects malformed schoolName and null focusSubjectsJson on POST /api/auth/update-user so sessions stay decodable", async () => {
		const auth = makeAuth({
			BETTER_AUTH_URL: "http://127.0.0.1:3001",
			BETTER_AUTH_SECRET: "dev-secret-at-least-32-characters-long-123",
			CORS_ORIGIN: "http://localhost:3000",
			NODE_ENV: "test"
		})
		const signUpRes = await auth.handler(
			new Request("http://127.0.0.1:3001/api/auth/sign-up/email", {
				method: "POST",
				headers: {
					"content-type": "application/json",
					origin: "http://localhost:3000"
				},
				body: JSON.stringify({
					email: "update-guard@example.com",
					password: "Password123!",
					name: "Update Guard"
				})
			})
		)
		expect(signUpRes.status).toBe(200)
		const cookie = (signUpRes.headers.getSetCookie?.() ?? [signUpRes.headers.get("set-cookie") ?? ""])
			.map((c) => c.split(";")[0]?.trim() ?? "")
			.filter((c) => c.length > 0)
			.join("; ")

		const badSchoolRes = await auth.handler(
			new Request("http://127.0.0.1:3001/api/auth/update-user", {
				method: "POST",
				headers: {
					"content-type": "application/json",
					origin: "http://localhost:3000",
					cookie
				},
				body: JSON.stringify({ schoolName: 123 })
			})
		)
		expect(badSchoolRes.status).toBe(400)

		const nullFocusRes = await auth.handler(
			new Request("http://127.0.0.1:3001/api/auth/update-user", {
				method: "POST",
				headers: {
					"content-type": "application/json",
					origin: "http://localhost:3000",
					cookie
				},
				body: JSON.stringify({ focusSubjectsJson: null })
			})
		)
		expect(nullFocusRes.status).toBe(400)

		const sessionAfter = await Effect.runPromise(
			resolveAuthSessionFromHeaders(
				auth,
				new Headers({ cookie }),
				"http://127.0.0.1:3001"
			)
		)
		expect(Option.isSome(sessionAfter)).toBe(true)
	})
})
