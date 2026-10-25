import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { ENV } from "varlock/env"
import {
	decodeServerEnv,
	decodeWebEnv,
	ServerEnv,
	ServerEnvLive,
	WebEnv,
	WebEnvLive
} from "../src/index.js"

describe("@ahademy/env with Varlock", () => {
	it.effect("hydrates ServerEnvLive and WebEnvLive from varlock/env defaults", () =>
		Effect.gen(function*() {
			const serverEnv = yield* ServerEnv
			const webEnv = yield* WebEnv

			expect(ENV).toBeDefined()
			expect(serverEnv.PORT).toBe(3000)
			expect(serverEnv.BETTER_AUTH_SECRET.length).toBeGreaterThanOrEqual(32)
			expect(serverEnv.R2_BUCKET_NAME).toBe("ahademy-packs-dev")
			expect(webEnv.VITE_SERVER_URL).toBe("http://localhost:3000")
			expect(webEnv.VITE_WEB_URL).toBe("http://localhost:3001")
		}).pipe(Effect.provide(ServerEnvLive), Effect.provide(WebEnvLive))
	)

	it.effect("rejects short BETTER_AUTH_SECRET values at the boundary", () =>
		Effect.gen(function*() {
			const error = yield* Effect.flip(
				decodeServerEnv({
					APP_ENV: "development",
					NODE_ENV: "development",
					PORT: "3000",
					HOST: "0.0.0.0",
					DATABASE_URL: "postgresql://localhost:5432/ahademy",
					BETTER_AUTH_SECRET: "too-short",
					BETTER_AUTH_URL: "http://localhost:3000",
					CORS_ORIGIN: "http://localhost:3001",
					R2_BUCKET_NAME: "ahademy-packs",
					R2_PUBLIC_URL: "https://packs.ahademy.local"
				})
			)
			expect(error._tag).toBe("InvalidEnvConfigError")
		})
	)

	it.effect("validates web environment variables at the boundary", () =>
		Effect.gen(function*() {
			const decoded = yield* decodeWebEnv({
				APP_ENV: "production",
				NODE_ENV: "production",
				VITE_SERVER_URL: "https://api.ahademy.vn",
				VITE_WEB_URL: "https://ahademy.vn"
			})
			expect(decoded.APP_ENV).toBe("production")
			expect(decoded.VITE_WEB_URL).toBe("https://ahademy.vn")
		})
	)
})
