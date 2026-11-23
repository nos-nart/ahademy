import {
	type AuthUserActor,
	MailService,
	makeTestMailServiceLayer
} from "@ahademy/auth"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { UserId } from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import { makeAhademyWorkerHandler } from "../src/worker"

const makeUpsertConceptPackRpcRequest = (cookie?: string): Request => {
	const pack = HIGH_SCHOOL_SEED_PACKS[0]
	const headers = new Headers({
		"content-type": "application/ndjson"
	})
	if (cookie !== undefined) {
		headers.set("cookie", cookie)
	}
	const payload = `${JSON.stringify({
		_tag: "Request",
		id: "admin-check-1",
		tag: "UpsertConceptPack",
		payload: {
			actorUserId: "user-admin-1",
			pack
		},
		headers: []
	})}\n`
	return new Request("http://localhost:3000/rpc", {
		method: "POST",
		headers,
		body: payload
	})
}

describe("Worker auth capability routes, dev mail preview, and fail-closed RPC admin guard", () => {
	it.effect("reports real auth provider capabilities on GET /api/auth/providers", () =>
		Effect.gen(function*() {
			const devWorker = makeAhademyWorkerHandler({
				authConfig: {
					BETTER_AUTH_URL: "http://localhost:3000",
					BETTER_AUTH_SECRET: "ahademy-development-secret-at-least-32-characters",
					CORS_ORIGIN: "http://localhost:3001",
					NODE_ENV: "development"
				}
			})
			const devRes = yield* Effect.promise(() =>
				devWorker.fetch(new Request("http://localhost:3000/api/auth/providers"))
			)
			expect(devRes.status).toBe(200)
			const devJson = yield* Effect.promise(() => devRes.json())
			expect(devJson).toEqual({
				google: false,
				magicLink: true,
				devMailPreview: true
			})
			yield* Effect.promise(() => devWorker.dispose())

			const prodWorker = makeAhademyWorkerHandler({
				authConfig: {
					BETTER_AUTH_URL: "https://api.ahademy.vn",
					BETTER_AUTH_SECRET: "ahademy-production-secret-at-least-32-characters",
					CORS_ORIGIN: "https://ahademy.vn",
					NODE_ENV: "production",
					GOOGLE_CLIENT_ID: "google-client-id",
					GOOGLE_CLIENT_SECRET: "google-client-secret"
				}
			})
			const prodRes = yield* Effect.promise(() =>
				prodWorker.fetch(
					new Request("https://api.ahademy.vn/api/auth/providers")
				)
			)
			expect(prodRes.status).toBe(200)
			const prodJson = yield* Effect.promise(() => prodRes.json())
			expect(prodJson).toEqual({
				google: true,
				magicLink: true,
				devMailPreview: false
			})
			yield* Effect.promise(() => prodWorker.dispose())
		})
	)

	it.effect("serves GET /api/auth/dev/magic-link-preview only in development", () =>
		Effect.gen(function*() {
			const testMail = makeTestMailServiceLayer()
			const devWorker = makeAhademyWorkerHandler({
				authConfig: {
					BETTER_AUTH_URL: "http://localhost:3000",
					BETTER_AUTH_SECRET: "ahademy-development-secret-at-least-32-characters",
					CORS_ORIGIN: "http://localhost:3001",
					NODE_ENV: "development"
				},
				mailLayer: testMail.layer
			})

			yield* Effect.gen(function*() {
				const mailer = yield* MailService
				yield* mailer.sendMail({
					to: "student@ahademy.vn",
					subject: "Sign in to Ahademy",
					html: "<p>Click link</p>"
				})
			}).pipe(Effect.provide(testMail.layer))

			const previewRes = yield* Effect.promise(() =>
				devWorker.fetch(
					new Request(
						"http://localhost:3000/api/auth/dev/magic-link-preview?email=STUDENT@ahademy.vn"
					)
				)
			)
			expect(previewRes.status).toBe(200)
			const previewBody = yield* Effect.promise(() => previewRes.json())
			expect(previewBody).toMatchObject({
				messageId: "test-msg-1",
				previewUrl: "https://ethereal.email/message/test-1"
			})
			yield* Effect.promise(() => devWorker.dispose())

			const prodWorker = makeAhademyWorkerHandler({
				authConfig: {
					BETTER_AUTH_URL: "https://api.ahademy.vn",
					BETTER_AUTH_SECRET: "ahademy-production-secret-at-least-32-characters",
					CORS_ORIGIN: "https://ahademy.vn",
					NODE_ENV: "production"
				},
				mailLayer: testMail.layer
			})
			const prodRes = yield* Effect.promise(() =>
				prodWorker.fetch(
					new Request(
						"https://api.ahademy.vn/api/auth/dev/magic-link-preview?email=student@ahademy.vn"
					)
				)
			)
			expect(prodRes.status).toBe(404)
			yield* Effect.promise(() => prodWorker.dispose())
		})
	)

	it.effect("rejects unauthenticated and non-admin POST /rpc admin calls even with spoofed actorUserId, and allows verified admin sessions", () =>
		Effect.gen(function*() {
			const studentActor: AuthUserActor = {
				id: UserId.make("student-session-1"),
				email: "student@ahademy.vn",
				role: "user",
				banned: false
			}
			const verifiedAdminActor: AuthUserActor = {
				id: UserId.make("pg-real-admin-99"),
				email: "boss@ahademy.vn",
				role: "admin",
				banned: false
			}

			const worker = makeAhademyWorkerHandler({
				resolveSessionActor: (headers) => {
					const cookie = headers.get("cookie") ?? ""
					if (cookie.includes("session=admin")) {
						return Effect.succeed(Option.some(verifiedAdminActor))
					}
					if (cookie.includes("session=student")) {
						return Effect.succeed(Option.some(studentActor))
					}
					return Effect.succeed(Option.none())
				}
			})

			const guestResponse = yield* Effect.promise(() =>
				worker.fetch(makeUpsertConceptPackRpcRequest())
			)
			expect(guestResponse.status).toBe(200)
			const guestText = yield* Effect.promise(() => guestResponse.text())
			expect(guestText).toContain("ForbiddenAdminError")

			const studentResponse = yield* Effect.promise(() =>
				worker.fetch(makeUpsertConceptPackRpcRequest("session=student"))
			)
			expect(studentResponse.status).toBe(200)
			const studentText = yield* Effect.promise(() => studentResponse.text())
			expect(studentText).toContain("ForbiddenAdminError")

			const adminResponse = yield* Effect.promise(() =>
				worker.fetch(makeUpsertConceptPackRpcRequest("session=admin"))
			)
			expect(adminResponse.status).toBe(200)
			const adminText = yield* Effect.promise(() => adminResponse.text())
			expect(adminText).not.toContain("ForbiddenAdminError")
			expect(adminText).toContain(HIGH_SCHOOL_SEED_PACKS[0]?.conceptId ?? "")

			yield* Effect.promise(() => worker.dispose())
		})
	)
})
