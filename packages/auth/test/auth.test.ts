import { authTables } from "@ahademy/database"
import { UserId } from "@ahademy/domain"
import { makeServerEnvLayer } from "@ahademy/env/server"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	AuthService,
	AuthServiceLive,
	createAhademyAuthPlugins,
	makeAuthOptions,
	parseTrustedOrigins,
	requireAdminActor
} from "../src/index"

describe("@ahademy/auth", () => {
	it("registers better-auth-harmony plugin and parses trusted origins", () => {
		const plugins = createAhademyAuthPlugins()
		expect(plugins).toHaveLength(2)
		expect(plugins[0]?.id).toBe("admin")
		expect(plugins[1]?.id).toBe("harmony-email")

		const origins = parseTrustedOrigins(
			"http://localhost:3001, https://ahademy.vn "
		)
		expect(origins).toEqual(["http://localhost:3001", "https://ahademy.vn"])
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

	it.effect("constructs AuthService from ServerEnv layer", () =>
		Effect.gen(function*() {
			const auth = yield* AuthService
			expect(typeof auth.handler).toBe("function")
			const options = makeAuthOptions({
				BETTER_AUTH_URL: "https://api.ahademy.vn",
				BETTER_AUTH_SECRET: "production-secret-at-least-32-characters-long",
				CORS_ORIGIN: "https://ahademy.vn",
				NODE_ENV: "production"
			})
			expect(options.appName).toBe("Ahademy")
			expect(options.advanced?.useSecureCookies).toBe(true)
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
					R2_PUBLIC_URL: "https://packs.ahademy.vn"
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
		if (typeof options.database === "function") {
			const adapter = (options.database as (ctx: { options: unknown }) => {
				id: string
				options: { schema: unknown; provider: string; usePlural: boolean }
			})({ options: {} })
			expect(adapter.id).toBe("drizzle")
			expect(adapter.options.schema).toBe(authTables)
			expect(adapter.options.provider).toBe("pg")
			expect(adapter.options.usePlural).toBe(true)
		}
	})
})
