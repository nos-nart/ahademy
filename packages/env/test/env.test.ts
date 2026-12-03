import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { ENV } from "varlock/env"
import {
	decodeServerEnv,
	decodeWebEnv,
	normalizeOptionalNonEmptyString,
	parseOptionalEnvBoolean,
	parseOptionalEnvInt,
	readOptionalVarlockKey,
	readRawServerEnvFromVarlockProxy,
	ServerEnv,
	ServerEnvLive,
	WebEnv,
	WebEnvLive
} from "../src/index"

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

	it.effect("normalizes optional OAuth and mail environment variables at the boundary", () =>
		Effect.gen(function*() {
			const decoded = yield* decodeServerEnv({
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
				WEB_ORIGIN: " https://ahademy.vn ",
				GOOGLE_CLIENT_ID: "google-client-id",
				GOOGLE_CLIENT_SECRET: "google-client-secret",
				FACEBOOK_CLIENT_ID: "   ",
				EMAIL_FROM: "noreply@ahademy.vn",
				SMTP_HOST: " smtp.ethereal.email ",
				SMTP_PORT: "587",
				SMTP_USER: "ethereal-user",
				SMTP_PASS: "ethereal-pass",
				SMTP_SECURE: "false"
			})
			expect(decoded.WEB_ORIGIN).toBe("https://ahademy.vn")
			expect(decoded.GOOGLE_CLIENT_ID).toBe("google-client-id")
			expect(decoded.FACEBOOK_CLIENT_ID).toBeUndefined()
			expect(decoded.EMAIL_FROM).toBe("noreply@ahademy.vn")
			expect(decoded.SMTP_HOST).toBe("smtp.ethereal.email")
			expect(decoded.SMTP_PORT).toBe(587)
			expect(decoded.SMTP_USER).toBe("ethereal-user")
			expect(decoded.SMTP_PASS).toBe("ethereal-pass")
			expect(decoded.SMTP_SECURE).toBe(false)
		})
	)

	it.effect(
		"preserves optional OAuth and SMTP keys from a Varlock-style Proxy over {} with no has trap",
		() =>
			Effect.gen(function*() {
				const backingValues: Record<string, unknown> = {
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
					GOOGLE_CLIENT_ID: "google-proxy-client-id",
					GOOGLE_CLIENT_SECRET: "google-proxy-client-secret",
					SMTP_HOST: "smtp.ahademy.vn",
					SMTP_PORT: 465,
					SMTP_USER: "mailer@ahademy.vn",
					SMTP_PASS: "smtp-secret-password",
					SMTP_SECURE: true
				}

				const varlockLikeProxy = new Proxy<Record<string, unknown>>(
					{},
					{
						get(_target, prop) {
							if (typeof prop !== "string") {
								return undefined
							}
							if (prop === "UNDECLARED_THROWING_KEY") {
								throw new Error("Undeclared Varlock key")
							}
							return backingValues[prop]
						}
					}
				)

				expect("GOOGLE_CLIENT_ID" in varlockLikeProxy).toBe(false)
				expect("SMTP_HOST" in varlockLikeProxy).toBe(false)
				expect(
					readOptionalVarlockKey(varlockLikeProxy, "UNDECLARED_THROWING_KEY")
				).toBeUndefined()

				const rawExtracted = readRawServerEnvFromVarlockProxy(varlockLikeProxy)
				const decoded = yield* decodeServerEnv(rawExtracted)

				expect(decoded.GOOGLE_CLIENT_ID).toBe("google-proxy-client-id")
				expect(decoded.GOOGLE_CLIENT_SECRET).toBe("google-proxy-client-secret")
				expect(decoded.SMTP_HOST).toBe("smtp.ahademy.vn")
				expect(decoded.SMTP_PORT).toBe(465)
				expect(decoded.SMTP_USER).toBe("mailer@ahademy.vn")
				expect(decoded.SMTP_PASS).toBe("smtp-secret-password")
				expect(decoded.SMTP_SECURE).toBe(true)
			})
	)

	it.effect(
		"fails closed in production on whitespace-only or dev-fallback BETTER_AUTH_SECRET, invalid port ranges, and blank required strings",
		() =>
			Effect.gen(function*() {
				const validProdBase = {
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
				}

				const whitespaceSecretErr = yield* Effect.flip(
					decodeServerEnv({
						...validProdBase,
						BETTER_AUTH_SECRET: " ".repeat(40)
					})
				)
				expect(whitespaceSecretErr._tag).toBe("InvalidEnvConfigError")

				const prodDevSecretErr = yield* Effect.flip(
					decodeServerEnv({
						...validProdBase,
						BETTER_AUTH_SECRET:
							"ahademy-development-secret-at-least-32-characters"
					})
				)
				expect(prodDevSecretErr._tag).toBe("InvalidEnvConfigError")

				const appProdDevSecretErr = yield* Effect.flip(
					decodeServerEnv({
						...validProdBase,
						NODE_ENV: "development",
						APP_ENV: "production",
						BETTER_AUTH_SECRET:
							"ahademy-development-secret-at-least-32-characters"
					})
				)
				expect(appProdDevSecretErr._tag).toBe("InvalidEnvConfigError")

				const badPortErr = yield* Effect.flip(
					decodeServerEnv({
						...validProdBase,
						PORT: "3000.5"
					})
				)
				expect(badPortErr._tag).toBe("InvalidEnvConfigError")

				const badSmtpPortErr = yield* Effect.flip(
					decodeServerEnv({
						...validProdBase,
						SMTP_PORT: "0"
					})
				)
				expect(badSmtpPortErr._tag).toBe("InvalidEnvConfigError")

				const blankHostErr = yield* Effect.flip(
					decodeServerEnv({
						...validProdBase,
						HOST: "   "
					})
				)
				expect(blankHostErr._tag).toBe("InvalidEnvConfigError")

				const blankWebUrlErr = yield* Effect.flip(
					decodeWebEnv({
						APP_ENV: "production",
						NODE_ENV: "production",
						VITE_SERVER_URL: "   ",
						VITE_WEB_URL: "https://ahademy.vn"
					})
				)
				expect(blankWebUrlErr._tag).toBe("InvalidEnvConfigError")
			})
	)

	it("normalizes optional env strings, bounded integers, and booleans", () => {
		expect(normalizeOptionalNonEmptyString(undefined)).toBeUndefined()
		expect(normalizeOptionalNonEmptyString(null)).toBeUndefined()
		expect(normalizeOptionalNonEmptyString("   ")).toBeUndefined()
		expect(normalizeOptionalNonEmptyString("  hello  ")).toBe("hello")

		expect(parseOptionalEnvInt(undefined, { min: 1, max: 65535 })).toBeUndefined()
		expect(parseOptionalEnvInt("   ", { min: 1, max: 65535 })).toBeUndefined()
		expect(parseOptionalEnvInt("0", { min: 1, max: 65535 })).toBeUndefined()
		expect(parseOptionalEnvInt("65536", { min: 1, max: 65535 })).toBeUndefined()
		expect(parseOptionalEnvInt("587.5", { min: 1, max: 65535 })).toBeUndefined()
		expect(parseOptionalEnvInt(" 587 ", { min: 1, max: 65535 })).toBe(587)
		expect(parseOptionalEnvInt(465, { min: 1, max: 65535 })).toBe(465)

		expect(parseOptionalEnvBoolean(undefined)).toBeUndefined()
		expect(parseOptionalEnvBoolean("   ")).toBeUndefined()
		expect(parseOptionalEnvBoolean("maybe")).toBeUndefined()
		expect(parseOptionalEnvBoolean(" TRUE ")).toBe(true)
		expect(parseOptionalEnvBoolean("1")).toBe(true)
		expect(parseOptionalEnvBoolean("false")).toBe(false)
		expect(parseOptionalEnvBoolean("0")).toBe(false)
		expect(parseOptionalEnvBoolean(true)).toBe(true)
	})
})
