import type { AuthUserActor } from "@ahademy/auth"
import { UserId } from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Option, Result } from "effect"
import {
	LinkPreviewService,
	makeLinkPreviewServiceLayer
} from "../src/domains/link-preview/link-preview-service"
import { makeAhademyWorkerHandler } from "../src/worker"

const toUrlString = (input: RequestInfo | URL): string => {
	if (typeof input === "string") {
		return input
	}
	if (input instanceof URL) {
		return input.href
	}
	return input.url
}

const makeRpcRequest = (
	id: string,
	tag: string,
	payload: Record<string, unknown>,
	cookie?: string
): Request => {
	const headers = new Headers({
		"content-type": "application/ndjson"
	})
	if (cookie !== undefined) {
		headers.set("cookie", cookie)
	}
	return new Request("http://localhost:3000/rpc", {
		method: "POST",
		headers,
		body: `${JSON.stringify({
			_tag: "Request",
			id,
			tag,
			payload,
			headers: []
		})}\n`
	})
}

describe("LinkPreviewService", () => {
	it.effect(
		"unfurls public HTTPS HTML with manual redirects, custom headers, and caches within 15m TTL",
		() =>
			Effect.gen(function* () {
				let now = 1_700_000_000_000
				const calls: Array<{
					readonly url: string
					readonly redirect: RequestRedirect | undefined
					readonly accept: string | null
					readonly userAgent: string | null
				}> = []

				const fetchImpl: typeof fetch = async (input, init) => {
					const headers = new Headers(init?.headers)
					calls.push({
						url: toUrlString(input),
						redirect: init?.redirect,
						accept: headers.get("accept"),
						userAgent: headers.get("user-agent")
					})
					return new Response(
						`<!doctype html><html><head>
							<meta property="og:title" content="Integral Calculus" />
							<meta property="og:description" content="Area under curves and antiderivatives." />
							<meta property="og:site_name" content="Ahademy STEM" />
							<meta property="og:image" content="/og/integral.png" />
							<link rel="icon" href="/favicon.svg" />
						</head><body><p>Body</p></body></html>`,
						{
							status: 200,
							headers: {
								"content-type": "text/html; charset=utf-8"
							}
						}
					)
				}

				const layer = makeLinkPreviewServiceLayer({
					fetchImpl,
					nowMs: () => now
				})

				const { first, second, third } = yield* Effect.gen(function* () {
					const service = yield* LinkPreviewService
					const firstResult = yield* service.unfurl("https://docs.example.edu/math/integrals")
					now += 5 * 60 * 1000
					const secondResult = yield* service.unfurl("https://docs.example.edu/math/integrals")
					now += 11 * 60 * 1000
					const thirdResult = yield* service.unfurl("https://docs.example.edu/math/integrals")
					return {
						first: firstResult,
						second: secondResult,
						third: thirdResult
					}
				}).pipe(Effect.provide(layer))

				expect(first).toEqual({
					url: "https://docs.example.edu/math/integrals",
					title: "Integral Calculus",
					description: "Area under curves and antiderivatives.",
					siteName: "Ahademy STEM",
					imageUrl: "https://docs.example.edu/og/integral.png",
					faviconUrl: "https://docs.example.edu/favicon.svg"
				})
				expect(second).toEqual(first)
				expect(third).toEqual(first)

				expect(calls).toHaveLength(2)
				expect(calls[0]?.redirect).toBe("manual")
				expect(calls[0]?.accept).toContain("text/html")
				expect(calls[0]?.userAgent).toBe("AhademyLinkPreview/1.0")
			})
	)

	it.effect("blocks SSRF URLs before making any fetch call", () =>
		Effect.gen(function* () {
			let fetchCalls = 0
			const fetchImpl: typeof fetch = async () => {
				fetchCalls += 1
				return new Response("should not happen", { status: 200 })
			}
			const layer = makeLinkPreviewServiceLayer({ fetchImpl })

			const targets = [
				"http://example.com/not-https",
				"https://127.0.0.1/secret",
				"https://169.254.169.254/latest/meta-data/",
				"https://10.0.0.5/internal",
				"https://[::1]/loopback",
				"https://intranet/admin",
				"https://service.local/health"
			]

			for (const target of targets) {
				const result = yield* Effect.gen(function* () {
					const service = yield* LinkPreviewService
					return yield* service.unfurl(target)
				}).pipe(Effect.provide(layer), Effect.result)

				expect(Result.isFailure(result), target).toBe(true)
				if (Result.isFailure(result)) {
					expect(result.failure._tag).toBe("InvalidLinkPreviewUrlError")
				}
			}

			expect(fetchCalls).toBe(0)
		})
	)

	it.effect("follows up to 3 validated HTTPS redirects and blocks SSRF redirects immediately", () =>
		Effect.gen(function* () {
			const visited: Array<string> = []
			const fetchImpl: typeof fetch = async (input) => {
				const url = toUrlString(input)
				visited.push(url)
				if (url === "https://short.example.org/a") {
					return new Response(null, {
						status: 302,
						headers: { location: "https://mid.example.org/b" }
					})
				}
				if (url === "https://mid.example.org/b") {
					return new Response(null, {
						status: 301,
						headers: { location: "/c" }
					})
				}
				if (url === "https://mid.example.org/c") {
					return new Response(null, {
						status: 307,
						headers: { location: "https://final.example.org/lesson" }
					})
				}
				if (url === "https://final.example.org/lesson") {
					return new Response(
						'<html><head><meta property="og:title" content="Final Lesson" /><meta property="og:image" content="/cover.png" /></head></html>',
						{
							status: 200,
							headers: { "content-type": "text/html" }
						}
					)
				}
				if (url === "https://evil.example.org/ssrf") {
					return new Response(null, {
						status: 302,
						headers: { location: "https://169.254.169.254/latest/meta-data/" }
					})
				}
				if (url === "https://loop.example.org/1") {
					return new Response(null, {
						status: 302,
						headers: { location: "https://loop.example.org/2" }
					})
				}
				if (url === "https://loop.example.org/2") {
					return new Response(null, {
						status: 302,
						headers: { location: "https://loop.example.org/3" }
					})
				}
				if (url === "https://loop.example.org/3") {
					return new Response(null, {
						status: 302,
						headers: { location: "https://loop.example.org/4" }
					})
				}
				if (url === "https://loop.example.org/4") {
					return new Response(null, {
						status: 302,
						headers: { location: "https://loop.example.org/5" }
					})
				}
				return new Response("not found", { status: 404 })
			}

			const layer = makeLinkPreviewServiceLayer({ fetchImpl })

			const okMeta = yield* Effect.gen(function* () {
				const service = yield* LinkPreviewService
				return yield* service.unfurl("https://short.example.org/a")
			}).pipe(Effect.provide(layer))

			expect(okMeta).toEqual({
				url: "https://final.example.org/lesson",
				title: "Final Lesson",
				siteName: "final.example.org",
				imageUrl: "https://final.example.org/cover.png",
				faviconUrl: "https://final.example.org/favicon.ico"
			})

			const ssrfRedirectResult = yield* Effect.gen(function* () {
				const service = yield* LinkPreviewService
				return yield* service.unfurl("https://evil.example.org/ssrf")
			}).pipe(Effect.provide(layer), Effect.result)

			expect(Result.isFailure(ssrfRedirectResult)).toBe(true)
			if (Result.isFailure(ssrfRedirectResult)) {
				expect(ssrfRedirectResult.failure._tag).toBe("InvalidLinkPreviewUrlError")
			}
			expect(visited).not.toContain("https://169.254.169.254/latest/meta-data/")

			const tooManyResult = yield* Effect.gen(function* () {
				const service = yield* LinkPreviewService
				return yield* service.unfurl("https://loop.example.org/1")
			}).pipe(Effect.provide(layer), Effect.result)

			expect(Result.isFailure(tooManyResult)).toBe(true)
			if (Result.isFailure(tooManyResult)) {
				expect(tooManyResult.failure._tag).toBe("LinkPreviewFetchError")
				expect(tooManyResult.failure.reason).toBe("too_many_redirects")
			}
			expect(visited).not.toContain("https://loop.example.org/5")
		})
	)

	it.effect(
		"returns fallback metadata for non-HTML 2xx responses and fails with LinkPreviewFetchError on 4xx/5xx or network error",
		() =>
			Effect.gen(function* () {
				const fetchImpl: typeof fetch = async (input) => {
					const url = toUrlString(input)
					if (url.endsWith("/syllabus.pdf")) {
						return new Response(new Uint8Array([0x25, 0x50, 0x44, 0x46]), {
							status: 200,
							headers: { "content-type": "application/pdf" }
						})
					}
					if (url.endsWith("/missing")) {
						return new Response("Not Found", { status: 404 })
					}
					throw new Error("ECONNREFUSED")
				}

				const layer = makeLinkPreviewServiceLayer({ fetchImpl })

				const pdfMeta = yield* Effect.gen(function* () {
					const service = yield* LinkPreviewService
					return yield* service.unfurl("https://www.math.example.edu/syllabus.pdf")
				}).pipe(Effect.provide(layer))

				expect(pdfMeta).toEqual({
					url: "https://www.math.example.edu/syllabus.pdf",
					title: "syllabus.pdf",
					siteName: "math.example.edu",
					faviconUrl: "https://www.math.example.edu/favicon.ico"
				})

				const notFoundResult = yield* Effect.gen(function* () {
					const service = yield* LinkPreviewService
					return yield* service.unfurl("https://www.math.example.edu/missing")
				}).pipe(Effect.provide(layer), Effect.result)

				expect(Result.isFailure(notFoundResult)).toBe(true)
				if (Result.isFailure(notFoundResult)) {
					expect(notFoundResult.failure._tag).toBe("LinkPreviewFetchError")
					expect(notFoundResult.failure.reason).toBe("http_status")
				}

				const netErrResult = yield* Effect.gen(function* () {
					const service = yield* LinkPreviewService
					return yield* service.unfurl("https://www.math.example.edu/down")
				}).pipe(Effect.provide(layer), Effect.result)

				expect(Result.isFailure(netErrResult)).toBe(true)
				if (Result.isFailure(netErrResult)) {
					expect(netErrResult.failure._tag).toBe("LinkPreviewFetchError")
					expect(netErrResult.failure.reason).toBe("network_error")
				}
			})
	)

	it.effect("caps streamed HTML body reading at 128 KB and cancels the reader cleanly", () =>
		Effect.gen(function* () {
			const encoder = new TextEncoder()
			let chunksPulled = 0
			let wasCancelled = false

			const fetchImpl: typeof fetch = async () => {
				const headChunk = encoder.encode(
					'<html><head><meta property="og:title" content="Large Document Preview" /></head><body>'
				)
				const fillerChunk = new Uint8Array(16_384).fill(0x61)

				const stream = new ReadableStream<Uint8Array>({
					pull(controller) {
						chunksPulled += 1
						if (chunksPulled === 1) {
							controller.enqueue(headChunk)
							return
						}
						if (chunksPulled > 50) {
							controller.close()
							return
						}
						controller.enqueue(fillerChunk)
					},
					cancel() {
						wasCancelled = true
					}
				})

				return new Response(stream, {
					status: 200,
					headers: { "content-type": "text/html; charset=utf-8" }
				})
			}

			const layer = makeLinkPreviewServiceLayer({ fetchImpl })

			const meta = yield* Effect.gen(function* () {
				const service = yield* LinkPreviewService
				return yield* service.unfurl("https://docs.example.org/huge-page")
			}).pipe(Effect.provide(layer))

			expect(meta.title).toBe("Large Document Preview")
			expect(wasCancelled).toBe(true)
			expect(chunksPulled).toBeLessThan(20)
		})
	)

	it.live("aborts timed-out requests cleanly and fails with LinkPreviewFetchError(timeout)", () =>
		Effect.gen(function* () {
			let signalAborted = false
			const fetchImpl: typeof fetch = (_input, init) =>
				new Promise((_resolve, reject) => {
					init?.signal?.addEventListener("abort", () => {
						signalAborted = true
						reject(new Error("Aborted"))
					})
				})

			const layer = makeLinkPreviewServiceLayer({
				fetchImpl,
				requestTimeoutMs: 50
			})

			const result = yield* Effect.gen(function* () {
				const service = yield* LinkPreviewService
				return yield* service.unfurl("https://slow.example.org/hang")
			}).pipe(Effect.provide(layer), Effect.result)

			expect(Result.isFailure(result)).toBe(true)
			if (Result.isFailure(result)) {
				expect(result.failure._tag).toBe("LinkPreviewFetchError")
				expect(result.failure.reason).toBe("timeout")
			}
			expect(signalAborted).toBe(true)
		})
	)

	it.effect("evicts oldest entries once bounded cache exceeds 128 URLs", () =>
		Effect.gen(function* () {
			let fetchCount = 0
			const fetchImpl: typeof fetch = async (input) => {
				fetchCount += 1
				const url = toUrlString(input)
				return new Response(`<html><head><title>Page ${url}</title></head></html>`, {
					status: 200,
					headers: { "content-type": "text/html" }
				})
			}

			const layer = makeLinkPreviewServiceLayer({
				fetchImpl,
				nowMs: () => 1_700_000_000_000
			})

			yield* Effect.gen(function* () {
				const service = yield* LinkPreviewService
				for (let index = 0; index < 130; index += 1) {
					yield* service.unfurl(`https://cache.example.org/p/${index}`)
				}
				expect(fetchCount).toBe(130)

				// Recent entry is still cached
				yield* service.unfurl("https://cache.example.org/p/129")
				expect(fetchCount).toBe(130)

				// Oldest entry (p/0) was evicted and triggers a fresh fetch
				yield* service.unfurl("https://cache.example.org/p/0")
				expect(fetchCount).toBe(131)
			}).pipe(Effect.provide(layer))
		})
	)

	it.effect(
		"enforces session auth and unfurls via POST /rpc UnfurlLinkPreview on worker handler",
		() =>
			Effect.gen(function* () {
				const studentActor: AuthUserActor = {
					id: UserId.make("student-preview-1"),
					email: "student@ahademy.vn",
					role: "user",
					banned: false
				}
				const bannedActor: AuthUserActor = {
					id: UserId.make("banned-preview-1"),
					email: "banned@ahademy.vn",
					role: "user",
					banned: true,
					banReason: "Suspended"
				}

				const worker = makeAhademyWorkerHandler({
					linkPreviewFetchImpl: async () =>
						new Response(
							'<html><head><meta property="og:title" content="Worker Preview Title" /><meta property="og:description" content="Loaded through RPC" /></head></html>',
							{
								status: 200,
								headers: { "content-type": "text/html; charset=utf-8" }
							}
						),
					resolveSessionActor: (headers) => {
						const cookie = headers.get("cookie") ?? ""
						if (cookie.includes("session=student")) {
							return Effect.succeed(Option.some(studentActor))
						}
						if (cookie.includes("session=banned")) {
							return Effect.succeed(Option.some(bannedActor))
						}
						return Effect.succeed(Option.none())
					}
				})

				yield* Effect.gen(function* () {
					const guestRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("lp-guest", "UnfurlLinkPreview", {
								url: "https://example.org/lesson"
							})
						)
					)
					expect(yield* Effect.promise(() => guestRes.text())).toContain("UnauthorizedError")

					const bannedRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"lp-banned",
								"UnfurlLinkPreview",
								{ url: "https://example.org/lesson" },
								"session=banned"
							)
						)
					)
					expect(yield* Effect.promise(() => bannedRes.text())).toContain("UserBannedError")

					const authedRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"lp-ok",
								"UnfurlLinkPreview",
								{ url: "https://example.org/lesson" },
								"session=student"
							)
						)
					)
					const authedText = yield* Effect.promise(() => authedRes.text())
					expect(authedText).toContain('"title":"Worker Preview Title"')
					expect(authedText).toContain('"description":"Loaded through RPC"')

					const blockedRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"lp-ssrf",
								"UnfurlLinkPreview",
								{ url: "https://127.0.0.1/private" },
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => blockedRes.text())).toContain(
						"InvalidLinkPreviewUrlError"
					)
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it.effect("enforces a single overall timeout deadline across multiple redirect hops", () =>
		Effect.gen(function* () {
			let now = 1_700_000_000_000
			const visited: Array<string> = []
			const fetchImpl: typeof fetch = async (input) => {
				const url = toUrlString(input)
				visited.push(url)
				// Simulate 150ms elapsed per hop; overall budget is 250ms
				now += 150
				return new Response(null, {
					status: 302,
					headers: { location: "https://slow-redirect.example.org/hop-2" }
				})
			}

			const layer = makeLinkPreviewServiceLayer({
				fetchImpl,
				nowMs: () => now,
				requestTimeoutMs: 250
			})

			const result = yield* Effect.gen(function* () {
				const service = yield* LinkPreviewService
				return yield* service.unfurl("https://slow-redirect.example.org/hop-1")
			}).pipe(Effect.provide(layer), Effect.result)

			expect(Result.isFailure(result)).toBe(true)
			if (Result.isFailure(result)) {
				expect(result.failure._tag).toBe("LinkPreviewFetchError")
				expect(result.failure.reason).toBe("timeout")
			}
			expect(visited).toHaveLength(2)
		})
	)
})
