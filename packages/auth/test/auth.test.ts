import { makeServerEnvLayer } from "@ahademy/env/server"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	AuthService,
	AuthServiceLive,
	createAhademyAuthPlugins,
	makeAuthOptions,
	parseTrustedOrigins
} from "../src/index.js"

describe("@ahademy/auth", () => {
	it("registers better-auth-harmony plugin and parses trusted origins", () => {
		const plugins = createAhademyAuthPlugins()
		expect(plugins).toHaveLength(1)
		expect(plugins[0]?.id).toBe("harmony-email")

		const origins = parseTrustedOrigins(
			"http://localhost:3001, https://ahademy.vn "
		)
		expect(origins).toEqual(["http://localhost:3001", "https://ahademy.vn"])
	})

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
})
