import { describe, expect, it } from "@effect/vitest"
import { vi } from "vite-plus/test"
import { UserId } from "@ahademy/domain"
import { Effect, Layer, Option } from "effect"
import { HttpServerRequest, HttpServerResponse } from "effect/http"
import { CommunityStore } from "../src/domains/community/community-store"
import { makeInMemoryCommunityStoreLayer } from "../src/domains/community/in-memory-community-store"
import { makeInMemoryR2Bucket } from "../src/domains/storage/r2-pack-reader"
import workerDefault, {
	createAhademyEdgeFetchEffect,
	makeAhademyWorkerHandler,
	resolveWorkerOptionsFromEnv,
	rewriteAuthRedirectResponseForOrigins
} from "../src/worker"
import serverViteConfig from "../vite.config"

describe("Cloudflare Worker HTTP entrypoint", () => {
	it.effect("responds to GET /health with service status", () =>
		Effect.gen(function* () {
			const worker = makeAhademyWorkerHandler()
			const response = yield* Effect.promise(() =>
				worker.fetch(new Request("http://localhost:3000/health"))
			)
			expect(response.status).toBe(200)
			const body = (yield* Effect.promise(() => response.json())) as {
				readonly status: string
				readonly service: string
			}
			expect(body).toEqual({
				status: "ok",
				service: "@ahademy/server"
			})
			yield* Effect.promise(() => worker.dispose())
		})
	)

	it.effect("routes /api/auth/ok to Better Auth handler", () =>
		Effect.gen(function* () {
			const worker = makeAhademyWorkerHandler()
			const response = yield* Effect.promise(() =>
				worker.fetch(new Request("http://localhost:3000/api/auth/ok"))
			)
			expect(response.status).toBe(200)
			yield* Effect.promise(() => worker.dispose())
		})
	)

	it.effect("serves POST /rpc for AhademyRpcs over NDJSON HTTP protocol", () =>
		Effect.gen(function* () {
			const worker = makeAhademyWorkerHandler()
			const rpcPayload = `${JSON.stringify({
				_tag: "Request",
				id: "1",
				tag: "SearchConcepts",
				payload: { query: "" },
				headers: []
			})}\n`
			const response = yield* Effect.promise(() =>
				worker.fetch(
					new Request("http://localhost:3000/rpc", {
						method: "POST",
						headers: {
							"content-type": "application/ndjson"
						},
						body: rpcPayload
					})
				)
			)
			expect(response.status).toBe(200)
			const text = yield* Effect.promise(() => response.text())
			expect(text).toContain("chem-10-mol-mass")
			expect(text).toContain("chem-11-chemical-equilibrium")

			const listPacksPayload = `${JSON.stringify({
				_tag: "Request",
				id: "2",
				tag: "ListConceptPacks",
				payload: {
					stage: undefined,
					gradeOrTrack: undefined,
					subject: "chemistry"
				},
				headers: []
			})}\n`
			const listPacksResp = yield* Effect.promise(() =>
				worker.fetch(
					new Request("http://localhost:3000/rpc", {
						method: "POST",
						headers: {
							"content-type": "application/ndjson"
						},
						body: listPacksPayload
					})
				)
			)
			expect(listPacksResp.status).toBe(200)
			const listPacksText = yield* Effect.promise(() => listPacksResp.text())
			expect(listPacksText).toContain("chem-11-chemical-equilibrium")
			expect(listPacksText).toContain("eli5Block")

			const schedulePayload = `${JSON.stringify({
				_tag: "Request",
				id: "3",
				tag: "GetStudentSchedule",
				payload: {
					userId: "worker-smoke-user"
				},
				headers: []
			})}\n`
			const unauthScheduleResp = yield* Effect.promise(() =>
				worker.fetch(
					new Request("http://localhost:3000/rpc", {
						method: "POST",
						headers: {
							"content-type": "application/ndjson"
						},
						body: schedulePayload
					})
				)
			)
			expect(unauthScheduleResp.status).toBe(200)
			const unauthScheduleText = yield* Effect.promise(() => unauthScheduleResp.text())
			expect(unauthScheduleText).toContain("UnauthorizedError")
			yield* Effect.promise(() => worker.dispose())

			const authedWorker = makeAhademyWorkerHandler({
				resolveSessionActor: () =>
					Effect.succeed(
						Option.some({
							id: UserId.makeUnsafe("worker-smoke-user"),
							email: "smoke@ahademy.vn",
							role: "user",
							banned: false
						})
					)
			})
			const scheduleResp = yield* Effect.promise(() =>
				authedWorker.fetch(
					new Request("http://localhost:3000/rpc", {
						method: "POST",
						headers: {
							"content-type": "application/ndjson"
						},
						body: schedulePayload
					})
				)
			)
			expect(scheduleResp.status).toBe(200)
			const scheduleText = yield* Effect.promise(() => scheduleResp.text())
			expect(scheduleText).toContain('"entries":[]')
			expect(scheduleText).toContain('"overrides":[]')
			yield* Effect.promise(() => authedWorker.dispose())
		})
	)

	it.effect("runs default worker fetch through paraglideMiddleware", () =>
		Effect.gen(function* () {
			const response = yield* Effect.promise(() =>
				workerDefault.fetch(new Request("http://localhost:3000/health"))
			)
			expect(response.status).toBe(200)
		})
	)

	it.effect("configures Better Auth from Cloudflare Worker env bindings", () =>
		Effect.gen(function* () {
			const response = yield* Effect.promise(() =>
				workerDefault.fetch(new Request("https://api.ahademy.edu.vn/api/auth/ok"), {
					BETTER_AUTH_URL: "https://api.ahademy.edu.vn",
					BETTER_AUTH_SECRET: "production-worker-secret-with-at-least-32-chars",
					CORS_ORIGIN: "https://ahademy.edu.vn",
					NODE_ENV: "production"
				})
			)
			expect(response.status).toBe(200)
		})
	)

	it.effect("allocates fresh state per layer acquisition with Layer.fresh", () =>
		Effect.gen(function* () {
			const sharedLayerDef = makeInMemoryCommunityStoreLayer()

			yield* Effect.gen(function* () {
				const store = yield* CommunityStore
				yield* store.createThread({
					authorId: UserId.makeUnsafe("user-1"),
					category: "concept_question",
					title: "First run thread",
					bodyMarkdown: "Is this isolated?",
					createdAtEpochMs: 1000
				})
				const threads = yield* store.listThreads()
				expect(threads).toHaveLength(1)
			}).pipe(Effect.provide(Layer.fresh(sharedLayerDef)))

			yield* Effect.gen(function* () {
				const store = yield* CommunityStore
				const threads = yield* store.listThreads()
				expect(threads).toHaveLength(0)
			}).pipe(Effect.provide(Layer.fresh(sharedLayerDef)))
		})
	)

	it.effect(
		"handles CORS OPTIONS preflight and attaches trusted CORS headers across /health, /rpc, and /api/auth/*",
		() =>
			Effect.gen(function* () {
				const worker = makeAhademyWorkerHandler()
				yield* Effect.gen(function* () {
					const preflight = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/rpc", {
								method: "OPTIONS",
								headers: {
									Origin: "http://localhost:3001"
								}
							})
						)
					)
					expect(preflight.status).toBe(204)
					expect(preflight.headers.get("access-control-allow-origin")).toBe("http://localhost:3001")
					expect(preflight.headers.get("access-control-allow-credentials")).toBe("true")
					expect(preflight.headers.get("access-control-allow-methods")).toBe(
						"GET, POST, PUT, DELETE, OPTIONS"
					)
					expect(preflight.headers.get("access-control-allow-headers")).toBe(
						"content-type, authorization"
					)
					expect(preflight.headers.get("vary")).toContain("Origin")

					const authUpdateUserPreflight = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/api/auth/update-user", {
								method: "OPTIONS",
								headers: {
									Origin: "http://localhost:3001"
								}
							})
						)
					)
					expect(authUpdateUserPreflight.status).toBe(204)
					expect(authUpdateUserPreflight.headers.get("access-control-allow-origin")).toBe(
						"http://localhost:3001"
					)
					expect(authUpdateUserPreflight.headers.get("access-control-allow-credentials")).toBe(
						"true"
					)

					const untrustedPreflight = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/rpc", {
								method: "OPTIONS",
								headers: {
									Origin: "https://evil.example"
								}
							})
						)
					)
					expect(untrustedPreflight.status).toBe(204)
					expect(untrustedPreflight.headers.get("access-control-allow-origin")).toBeNull()

					const healthWithOrigin = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/health", {
								headers: {
									Origin: "http://127.0.0.1:3001"
								}
							})
						)
					)
					expect(healthWithOrigin.status).toBe(200)
					expect(healthWithOrigin.headers.get("access-control-allow-origin")).toBe(
						"http://127.0.0.1:3001"
					)

					const authWithOrigin = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/api/auth/providers", {
								headers: {
									Origin: "http://localhost:5173"
								}
							})
						)
					)
					expect(authWithOrigin.status).toBe(200)
					expect(authWithOrigin.headers.get("access-control-allow-origin")).toBe(
						"http://localhost:5173"
					)
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it("disables Vite built-in dev server CORS middleware and defaults dev server host to loopback 127.0.0.1", () => {
		expect(serverViteConfig.server?.cors).toBe(false)
		expect(serverViteConfig.server?.host).toBe("127.0.0.1")
	})

	it("defaults Cloudflare Worker runtime env to production and fails closed on missing or development BETTER_AUTH_SECRET", () => {
		expect(() => resolveWorkerOptionsFromEnv({})).toThrow(/BETTER_AUTH_SECRET/)
		expect(() =>
			resolveWorkerOptionsFromEnv({
				BETTER_AUTH_SECRET: "ahademy-development-secret-at-least-32-characters"
			})
		).toThrow(/BETTER_AUTH_SECRET/)
		expect(() =>
			resolveWorkerOptionsFromEnv({
				NODE_ENV: "production",
				BETTER_AUTH_SECRET: "too-short"
			})
		).toThrow(/BETTER_AUTH_SECRET/)

		const validProd = resolveWorkerOptionsFromEnv({
			BETTER_AUTH_URL: "https://api.ahademy.vn",
			BETTER_AUTH_SECRET: "real-production-secret-at-least-32-characters",
			CORS_ORIGIN: "https://ahademy.vn",
			EMAIL_FROM: "   ",
			SMTP_PORT: "587",
			SMTP_SECURE: "true"
		})
		expect(validProd.authConfig.NODE_ENV).toBe("production")
		expect(validProd.authConfig.EMAIL_FROM).toBeUndefined()
		expect(validProd.mailConfig.EMAIL_FROM).toBeUndefined()
		expect(validProd.mailConfig.SMTP_PORT).toBe(587)
		expect(validProd.mailConfig.SMTP_SECURE).toBe(true)
	})

	it.effect(
		"serves /health, OPTIONS preflight, POST /rpc, /api/auth/providers, and fails closed on weak secrets via createAhademyEdgeFetchEffect",
		() =>
			Effect.scoped(
				Effect.gen(function* () {
					const fetchEffect = yield* createAhademyEdgeFetchEffect({
						getPublicUrl: Effect.succeed("https://ahademy.example.workers.dev"),
						getDatabaseUrl: Effect.succeed("postgres://user:pass@localhost:5432/ahademy"),
						getBetterAuthSecret: Effect.succeed("edge-production-secret-with-at-least-32-chars"),
						mailConfig: {
							NODE_ENV: "production"
						},
						socialCredentials: {
							GOOGLE_CLIENT_ID: "google-id",
							GOOGLE_CLIENT_SECRET: "google-secret"
						}
					})

					const runRequest = (request: Request) =>
						fetchEffect.pipe(
							Effect.provideService(
								HttpServerRequest.HttpServerRequest,
								HttpServerRequest.fromWeb(request)
							),
							Effect.map((response) => HttpServerResponse.toWeb(response))
						)

					const preflightRes = yield* runRequest(
						new Request("https://ahademy.example.workers.dev/rpc", {
							method: "OPTIONS",
							headers: {
								Origin: "https://ahademy.example.workers.dev"
							}
						})
					)
					expect(preflightRes.status).toBe(204)
					expect(preflightRes.headers.get("access-control-allow-origin")).toBe(
						"https://ahademy.example.workers.dev"
					)

					const healthRes = yield* runRequest(
						new Request("https://ahademy.example.workers.dev/health")
					)
					expect(healthRes.status).toBe(200)
					expect(yield* Effect.promise(() => healthRes.json())).toEqual({
						status: "ok",
						service: "@ahademy/server"
					})

					const rpcPayload = `${JSON.stringify({
						_tag: "Request",
						id: "1",
						tag: "SearchConcepts",
						payload: { query: "" },
						headers: []
					})}\n`
					const rpcRes = yield* runRequest(
						new Request("https://ahademy.example.workers.dev/rpc", {
							method: "POST",
							headers: {
								"content-type": "application/ndjson",
								Origin: "https://ahademy.example.workers.dev"
							},
							body: rpcPayload
						})
					)
					expect(rpcRes.status).toBe(200)
					expect(rpcRes.headers.get("access-control-allow-origin")).toBe(
						"https://ahademy.example.workers.dev"
					)
					expect(yield* Effect.promise(() => rpcRes.text())).toContain("chem-10-mol-mass")

					const providersRes = yield* runRequest(
						new Request("https://ahademy.example.workers.dev/api/auth/providers", {
							headers: {
								Origin: "https://ahademy.example.workers.dev"
							}
						})
					)
					expect(providersRes.status).toBe(200)
					expect(providersRes.headers.get("access-control-allow-origin")).toBe(
						"https://ahademy.example.workers.dev"
					)
					expect(yield* Effect.promise(() => providersRes.json())).toEqual({
						google: true,
						magicLink: true,
						devMailPreview: false
					})

					const devPreviewRes = yield* runRequest(
						new Request(
							"https://ahademy.example.workers.dev/api/auth/dev/magic-link-preview?email=test@ahademy.vn"
						)
					)
					expect(devPreviewRes.status).toBe(404)

					const weakSecretFetch = yield* createAhademyEdgeFetchEffect({
						getPublicUrl: Effect.succeed("https://ahademy.example.workers.dev"),
						getDatabaseUrl: Effect.succeed("postgres://user:pass@localhost:5432/ahademy"),
						getBetterAuthSecret: Effect.succeed("too-short"),
						mailConfig: {
							NODE_ENV: "production"
						}
					})
					const weakExit = yield* Effect.exit(
						weakSecretFetch.pipe(
							Effect.provideService(
								HttpServerRequest.HttpServerRequest,
								HttpServerRequest.fromWeb(new Request("https://ahademy.example.workers.dev/health"))
							)
						)
					)
					expect(weakExit._tag).toBe("Failure")

					const protocolRelativeAuthRes = yield* runRequest(
						new Request("https://ahademy.example.workers.dev//evil.com/api/auth/providers")
					)
					expect(protocolRelativeAuthRes.status).toBe(404)

					const backslashAuthRes = yield* runRequest(
						new Request("https://ahademy.example.workers.dev/\\evil.com/api/auth/providers")
					)
					expect(backslashAuthRes.status).toBe(404)

					const unknownRouteRes = yield* runRequest(
						new Request("https://ahademy.example.workers.dev/api/unknown", {
							headers: {
								Origin: "https://ahademy.example.workers.dev"
							}
						})
					)
					expect(unknownRouteRes.status).toBe(404)
					expect(unknownRouteRes.headers.get("access-control-allow-origin")).toBe(
						"https://ahademy.example.workers.dev"
					)

					const malformedEdgeRes = yield* fetchEffect.pipe(
						Effect.provideService(
							HttpServerRequest.HttpServerRequest,
							HttpServerRequest.fromWeb(
								new Request("https://ahademy.example.workers.dev/health")
							).modify({ url: "https://[invalid" })
						),
						Effect.map((response) => HttpServerResponse.toWeb(response))
					)
					expect(malformedEdgeRes.status).toBe(400)
				})
			)
	)

	it.effect(
		"returns 400 on host-spoofed and malformed URLs in makeAhademyWorkerHandler.fetch",
		() =>
			Effect.gen(function* () {
				const worker = makeAhademyWorkerHandler()
				yield* Effect.gen(function* () {
					const spoofedDoubleSlash = yield* Effect.promise(() =>
						worker.fetch(new Request("http://localhost:3000//evil.com/api/auth/providers"))
					)
					expect(spoofedDoubleSlash.status).toBe(400)

					const spoofedBackslash = yield* Effect.promise(() =>
						worker.fetch(new Request("http://localhost:3000/\\evil.com/health"))
					)
					expect(spoofedBackslash.status).toBe(400)

					const malformedUrlRequest = new Request("http://localhost:3000/health")
					vi.spyOn(malformedUrlRequest, "url", "get").mockReturnValue("https://[invalid")
					const malformedRes = yield* Effect.promise(() =>
						worker.fetch(malformedUrlRequest)
					)
					expect(malformedRes.status).toBe(400)
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it.effect(
		"sequences default worker handler disposal on config changes and accepts HYPERDRIVE and R2_BUCKET bindings",
		() =>
			Effect.gen(function* () {
				const bucketA = makeInMemoryR2Bucket()
				const bucketB = makeInMemoryR2Bucket()

				const [resA, resB] = yield* Effect.promise(() =>
					Promise.all([
						workerDefault.fetch(new Request("https://api.ahademy.edu.vn/health"), {
							BETTER_AUTH_URL: "https://api.ahademy.edu.vn",
							BETTER_AUTH_SECRET: "production-worker-secret-with-at-least-32-chars",
							CORS_ORIGIN: "https://ahademy.edu.vn",
							NODE_ENV: "production",
							HYPERDRIVE: {
								connectionString: "postgresql://postgres:postgres@localhost:5432/ahademy"
							},
							R2_BUCKET: bucketA
						}),
						workerDefault.fetch(new Request("https://api.ahademy.edu.vn/api/auth/providers"), {
							BETTER_AUTH_URL: "https://api.ahademy.edu.vn",
							BETTER_AUTH_SECRET: "production-worker-secret-with-at-least-32-chars-v2",
							CORS_ORIGIN: "https://ahademy.edu.vn",
							NODE_ENV: "production",
							R2_BUCKET: bucketB
						})
					])
				)
				expect(resA.status).toBe(200)
				expect(resB.status).toBe(200)
			})
	)

	it("does not rewrite backslash, protocol-relative, or control-character auth redirect paths onto webOrigin", () => {
		const betterAuthOrigin = "https://api.ahademy.vn"
		const webOrigin = "https://app.ahademy.vn"

		for (const unsafeLocation of [
			"/\\evil.example",
			"/dashboard\\evil",
			"/dashboard\tfoo",
			"/dashboard\x1ffoo",
			"/dashboard\x7ffoo",
			"https://api.ahademy.vn//evil.example"
		]) {
			const response = new Response(null, {
				status: 302,
				headers: { location: unsafeLocation }
			})
			const rewritten = rewriteAuthRedirectResponseForOrigins(
				response,
				betterAuthOrigin,
				webOrigin
			)
			expect(rewritten).toBe(response)
			expect(rewritten.headers.get("location")).toBe(unsafeLocation)
		}

		for (const headerRejectedControlLocation of ["/dashboard\x00", "/dashboard\r\nfoo"]) {
			const response = new Response(null, { status: 302 })
			vi.spyOn(response.headers, "get").mockImplementation((name) =>
				name.toLowerCase() === "location" ? headerRejectedControlLocation : null
			)
			const rewritten = rewriteAuthRedirectResponseForOrigins(
				response,
				betterAuthOrigin,
				webOrigin
			)
			expect(rewritten).toBe(response)
			expect(rewritten.headers.get("location")).toBe(headerRejectedControlLocation)
		}

		const safeRelative = new Response(null, {
			status: 302,
			headers: { location: "/dashboard?tab=stats#top" }
		})
		const rewrittenRelative = rewriteAuthRedirectResponseForOrigins(
			safeRelative,
			betterAuthOrigin,
			webOrigin
		)
		expect(rewrittenRelative.headers.get("location")).toBe(
			"https://app.ahademy.vn/dashboard?tab=stats#top"
		)

		const safeAbsolute = new Response(null, {
			status: 302,
			headers: { location: "https://api.ahademy.vn/dashboard?tab=stats#top" }
		})
		const rewrittenAbsolute = rewriteAuthRedirectResponseForOrigins(
			safeAbsolute,
			betterAuthOrigin,
			webOrigin
		)
		expect(rewrittenAbsolute.headers.get("location")).toBe(
			"https://app.ahademy.vn/dashboard?tab=stats#top"
		)
	})

	it.effect("rejects host-spoofed URLs on default worker.fetch before paraglideMiddleware", () =>
		Effect.gen(function* () {
			const res = yield* Effect.promise(() =>
				workerDefault.fetch(
					new Request("http://localhost:3000//evil.example/rpc", {
						headers: { Origin: "http://localhost:3001" }
					})
				)
			)
			expect(res.status).toBe(400)
			expect(res.headers.get("access-control-allow-origin")).toBe("http://localhost:3001")
			expect(yield* Effect.promise(() => res.text())).toContain("Invalid request URL")
		})
	)

	it.effect("blocks cross-origin /rpc CSRF, rejects simple text/plain Content-Type, and strips malformed NDJSON headers", () =>
		Effect.gen(function* () {
			const worker = makeAhademyWorkerHandler()
			yield* Effect.gen(function* () {
				const ndjson = `${JSON.stringify({
					_tag: "Request",
					id: "1",
					tag: "GetConceptPack",
					payload: { conceptId: "toan-10-menh-de" },
					headers: [["bad name", "1"]]
				})}\n`

				const untrustedOriginRes = yield* Effect.promise(() =>
					worker.fetch(
						new Request("http://localhost:3000/rpc", {
							method: "POST",
							headers: {
								"content-type": "text/plain",
								origin: "https://evil.example",
								"sec-fetch-site": "cross-site"
							},
							body: ndjson
						})
					)
				)
				expect(untrustedOriginRes.status).toBe(403)

				const simpleContentTypeRes = yield* Effect.promise(() =>
					worker.fetch(
						new Request("http://localhost:3000/rpc", {
							method: "POST",
							headers: {
								"content-type": "text/plain"
							},
							body: ndjson
						})
					)
				)
				expect(simpleContentTypeRes.status).toBe(415)

				const sanitizedHeaderRes = yield* Effect.promise(() =>
					worker.fetch(
						new Request("http://localhost:3000/rpc", {
							method: "POST",
							headers: {
								"content-type": "application/ndjson"
							},
							body: ndjson
						})
					)
				)
				expect(sanitizedHeaderRes.status).toBe(200)
				const bodyText = yield* Effect.promise(() => sanitizedHeaderRes.text())
				expect(bodyText).not.toContain('"Defect"')
				expect(bodyText).not.toContain("Invalid header")

				// Canonical application/x-ndjson content-type is accepted
				const xNdjsonRes = yield* Effect.promise(() =>
					worker.fetch(
						new Request("http://localhost:3000/rpc", {
							method: "POST",
							headers: {
								"content-type": "application/x-ndjson"
							},
							body: ndjson
						})
					)
				)
				expect(xNdjsonRes.status).toBe(200)

				// Path variants normalized by Effect router must still enforce CSRF Origin check
				for (const pathVariant of ["/rpc/", "/RPC", "/rpc;csrf=1", "/rpc//"]) {
					const variantRes = yield* Effect.promise(() =>
						worker.fetch(
							new Request(`http://localhost:3000${pathVariant}`, {
								method: "POST",
								headers: {
									"content-type": "application/x-ndjson",
									origin: "https://evil.example",
									"sec-fetch-site": "cross-site"
								},
								body: ndjson
							})
						)
					)
					expect(variantRes.status).toBe(403)
				}
			}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
		})
	)

	it.effect("strips spoofed NDJSON cookie headers across Unicode-escaped keys, numeric ids, traceId null, and batch arrays", () =>
		Effect.gen(function* () {
			const seenCookies: Array<string | null> = []
			const worker = makeAhademyWorkerHandler({
				resolveSessionActor: (headers) => {
					seenCookies.push(headers.get("cookie"))
					return Effect.succeed(Option.none())
				}
			})
			yield* Effect.gen(function* () {
				const variants = [
					'{"_tag":"Request","id":"1","tag":"GetStudentProgressSummary","payload":{},"he\\u0061ders":[["cookie","session=spoof-unicode"]],"traceId":"t1","spanId":"s1","sampled":false}\n',
					'{"_tag":"Request","id":1,"tag":"GetStudentProgressSummary","payload":{},"headers":[["cookie","session=spoof-num"]],"traceId":"t1","spanId":"s1","sampled":false}\n',
					'{"_tag":"Request","id":"1","tag":"GetStudentProgressSummary","payload":{},"headers":[["cookie","session=spoof-null"]],"traceId":null,"spanId":null,"sampled":false}\n',
					'[{"_tag":"Request","id":"1","tag":"GetStudentProgressSummary","payload":{},"headers":[["cookie","session=spoof-batch"]],"traceId":"t1","spanId":"s1","sampled":false}]\n'
				]
				for (const body of variants) {
					const res = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/rpc", {
								method: "POST",
								headers: { "content-type": "application/x-ndjson" },
								body
							})
						)
					)
					expect(res.status).toBe(200)
				}
				expect(seenCookies.every((cookie) => cookie === null)).toBe(true)
			}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
		})
	)
})
