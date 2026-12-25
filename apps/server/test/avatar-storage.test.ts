import type { AuthUserActor } from "@ahademy/auth"
import { UserId } from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Option, Random, Result } from "effect"
import { HttpServerRequest, HttpServerResponse } from "effect/http"
import {
	AVATAR_IMMUTABLE_CACHE_CONTROL,
	AVATAR_MAX_BYTES,
	AvatarNotFoundError,
	AvatarStorageError,
	generateAvatarVersionToken,
	makeR2AvatarStorage,
	parseAvatarLocationParts,
	parseAvatarPublicPath,
	SAFE_AVATAR_FILE_NAME_PATTERN,
	SAFE_AVATAR_USER_ID_PATTERN,
	sniffAllowedAvatarImage
} from "../src/domains/storage/r2-avatar-storage"
import {
	makeInMemoryR2Bucket,
	type R2BucketLike
} from "../src/domains/storage/r2-pack-reader"
import {
	createAhademyEdgeFetchEffect,
	makeAhademyWorkerHandler
} from "../src/worker"

const makeValidPngBytes = (width = 64, height = 64): Uint8Array<ArrayBuffer> => {
	const bytes = new Uint8Array(32)
	bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0)
	// IHDR chunk length = 13
	bytes.set([0x00, 0x00, 0x00, 0x0d], 8)
	// IHDR chunk type
	bytes.set([0x49, 0x48, 0x44, 0x52], 12)
	const view = new DataView(bytes.buffer)
	view.setUint32(16, width, false)
	view.setUint32(20, height, false)
	bytes.set([8, 6, 0, 0, 0], 24)
	return bytes
}

const makeValidJpegBytes = (marker = 0xe0): Uint8Array<ArrayBuffer> => {
	const bytes = new Uint8Array(16)
	bytes.set([0xff, 0xd8, 0xff, marker, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01], 0)
	return bytes
}

const makeValidWebpBytes = (
	fourCc: "VP8 " | "VP8L" | "VP8X" = "VP8 "
): Uint8Array<ArrayBuffer> => {
	const bytes = new Uint8Array(24)
	const encoder = new TextEncoder()
	bytes.set(encoder.encode("RIFF"), 0)
	bytes.set([0x10, 0x00, 0x00, 0x00], 4)
	bytes.set(encoder.encode("WEBP"), 8)
	bytes.set(encoder.encode(fourCc), 12)
	return bytes
}

const makeTestActor = (
	overrides: Partial<AuthUserActor> = {}
): AuthUserActor => ({
	id: UserId.makeUnsafe("user-avatar-1"),
	email: "student@ahademy.vn",
	name: "Nguyen An",
	role: "user",
	banned: false,
	...overrides
})

const makeSetCookieOkResponse = (cookies: ReadonlyArray<string>): Response => {
	const headers = new Headers({ "content-type": "application/json" })
	for (const cookie of cookies) {
		headers.append("set-cookie", cookie)
	}
	return new Response(JSON.stringify({ status: true }), {
		status: 200,
		headers
	})
}

const textBytes = (value: string): Uint8Array => new TextEncoder().encode(value)

describe("Avatar magic-byte sniffing and path safety", () => {
	it("accepts valid PNG, JPEG, and WebP headers", () => {
		const png = sniffAllowedAvatarImage(makeValidPngBytes(128, 128))
		expect(Result.isSuccess(png)).toBe(true)
		if (Result.isSuccess(png)) {
			expect(png.success.contentType).toBe("image/png")
			expect(png.success.extension).toBe("png")
		}

		const jpeg = sniffAllowedAvatarImage(makeValidJpegBytes(0xe1))
		expect(Result.isSuccess(jpeg)).toBe(true)
		if (Result.isSuccess(jpeg)) {
			expect(jpeg.success.contentType).toBe("image/jpeg")
			expect(jpeg.success.extension).toBe("jpg")
		}

		for (const fourCc of ["VP8 ", "VP8L", "VP8X"] as const) {
			const webp = sniffAllowedAvatarImage(makeValidWebpBytes(fourCc))
			expect(Result.isSuccess(webp)).toBe(true)
			if (Result.isSuccess(webp)) {
				expect(webp.success.contentType).toBe("image/webp")
				expect(webp.success.extension).toBe("webp")
			}
		}
	})

	it("rejects empty, oversized, corrupt, and unsupported media payloads", () => {
		const empty = sniffAllowedAvatarImage(new Uint8Array(0))
		expect(Result.isFailure(empty) && empty.failure.code).toBe("EMPTY_PAYLOAD")

		const oversized = new Uint8Array(AVATAR_MAX_BYTES + 1)
		oversized.set(makeValidPngBytes(32, 32), 0)
		const tooLarge = sniffAllowedAvatarImage(oversized)
		expect(Result.isFailure(tooLarge) && tooLarge.failure.code).toBe(
			"PAYLOAD_TOO_LARGE"
		)

		const zeroWidthPng = sniffAllowedAvatarImage(makeValidPngBytes(0, 64))
		expect(Result.isFailure(zeroWidthPng) && zeroWidthPng.failure.code).toBe(
			"CORRUPT_IMAGE_HEADER"
		)

		const hugeWidthPng = sniffAllowedAvatarImage(makeValidPngBytes(8193, 64))
		expect(Result.isFailure(hugeWidthPng) && hugeWidthPng.failure.code).toBe(
			"CORRUPT_IMAGE_HEADER"
		)

		const truncatedPng = sniffAllowedAvatarImage(makeValidPngBytes(32, 32).slice(0, 16))
		expect(Result.isFailure(truncatedPng) && truncatedPng.failure.code).toBe(
			"CORRUPT_IMAGE_HEADER"
		)

		const badJpegMarker = sniffAllowedAvatarImage(makeValidJpegBytes(0x00))
		expect(Result.isFailure(badJpegMarker) && badJpegMarker.failure.code).toBe(
			"CORRUPT_IMAGE_HEADER"
		)

		const truncatedJpeg = sniffAllowedAvatarImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]))
		expect(Result.isFailure(truncatedJpeg) && truncatedJpeg.failure.code).toBe(
			"CORRUPT_IMAGE_HEADER"
		)

		const badWebpFourCc = makeValidWebpBytes("VP8 ")
		badWebpFourCc.set(textBytes("VP9 "), 12)
		const corruptWebp = sniffAllowedAvatarImage(badWebpFourCc)
		expect(Result.isFailure(corruptWebp) && corruptWebp.failure.code).toBe(
			"CORRUPT_IMAGE_HEADER"
		)

		for (const payload of [
			textBytes('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
			textBytes("<!DOCTYPE html><html><body>evil</body></html>"),
			textBytes("GIF89a\x01\x00\x01\x00\x00\x00\x00;"),
			new Uint8Array([0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x10, 0x10, 0, 0, 1, 0, 32, 0]),
			textBytes("BM\x36\x00\x00\x00\x00\x00\x00\x00\x36\x00\x00\x00")
		]) {
			const result = sniffAllowedAvatarImage(payload)
			expect(Result.isFailure(result) && result.failure.code).toBe(
				"UNSUPPORTED_MEDIA_TYPE"
			)
		}
	})

	it("validates safe avatar locations and rejects traversal or invalid paths", () => {
		expect(SAFE_AVATAR_USER_ID_PATTERN.test("user_123-ABC")).toBe(true)
		expect(SAFE_AVATAR_FILE_NAME_PATTERN.test("v12345678-abcdef01.png")).toBe(true)

		const valid = parseAvatarPublicPath("/api/avatars/user-1/v12345678-abcdef01.webp")
		expect(Option.isSome(valid)).toBe(true)
		if (Option.isSome(valid)) {
			expect(valid.value.r2Key).toBe("avatars/user-1/v12345678-abcdef01.webp")
			expect(valid.value.publicPath).toBe(
				"/api/avatars/user-1/v12345678-abcdef01.webp"
			)
		}

		for (const badPath of [
			null,
			undefined,
			"",
			"https://lh3.googleusercontent.com/a/avatar-1",
			"/api/avatars/../other/v12345678.png",
			"/api/avatars/user-1/..%2fsecret.png",
			"/api/avatars/user-1/v12345678.svg",
			"/api/avatars/user-1/v12345678.gif",
			"/api/avatars/user-1/v12345678.png?cache=1",
			"/api/avatars/user-1/v12345678.png#top",
			"/api/avatars/user-1/v12345678.png/extra",
			"/api/avatars/user-1\\v12345678.png",
			"/api/avatars/user-1/v12345678.png\0",
			"/api/avatars/user-1/UPPERCASE123.png",
			"/api/avatars/user-1/short.png"
		]) {
			expect(Option.isNone(parseAvatarPublicPath(badPath))).toBe(true)
		}

		expect(
			Option.isNone(parseAvatarLocationParts("../admin", "v12345678.png"))
		).toBe(true)
	})

	it.effect(
		"re-verifies content type on readAvatar so tampered R2 metadata or SVG bytes are never served unsafely",
		() =>
			Effect.gen(function* () {
				const token = yield* generateAvatarVersionToken.pipe(
					Random.withSeed("avatar-seed")
				)
				expect(SAFE_AVATAR_FILE_NAME_PATTERN.test(`${token}.png`)).toBe(true)

				const bucket = makeInMemoryR2Bucket()
				const storage = makeR2AvatarStorage(bucket)

				const pngBytes = makeValidPngBytes(48, 48)
				yield* Effect.promise(() =>
					bucket.put?.("avatars/user-1/tampered1234.png", pngBytes, {
						httpMetadata: {
							contentType: "text/html"
						}
					}) ?? Promise.resolve()
				)
				const verified = yield* storage.readAvatar("user-1", "tampered1234.png")
				expect(verified.contentType).toBe("image/png")
				expect(verified.byteLength).toBe(pngBytes.byteLength)

				yield* Effect.promise(() =>
					bucket.put?.(
						"avatars/user-1/svgpoison123.png",
						textBytes('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
						{
							httpMetadata: {
								contentType: "image/png"
							}
						}
					) ?? Promise.resolve()
				)
				const poisonedErr = yield* Effect.flip(
					storage.readAvatar("user-1", "svgpoison123.png")
				)
				expect(poisonedErr).toBeInstanceOf(AvatarStorageError)

				const missingErr = yield* Effect.flip(
					storage.readAvatar("user-1", "missing12345.png")
				)
				expect(missingErr).toBeInstanceOf(AvatarNotFoundError)
			})
	)
})

describe("Avatar HTTP routes in Ahademy Worker", () => {
	it.effect(
		"enforces auth 401, banned 403, CSRF/Origin 403, content-type 415, and size limit 413",
		() =>
			Effect.gen(function* () {
				const unauthWorker = makeAhademyWorkerHandler({
					r2Bucket: makeInMemoryR2Bucket()
				})
				yield* Effect.gen(function* () {
					const unauthPost = yield* Effect.promise(() =>
						unauthWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/png"
								},
								body: makeValidPngBytes()
							})
						)
					)
					expect(unauthPost.status).toBe(401)

					const unauthDelete = yield* Effect.promise(() =>
						unauthWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "DELETE"
							})
						)
					)
					expect(unauthDelete.status).toBe(401)
				}).pipe(Effect.ensuring(Effect.promise(() => unauthWorker.dispose())))

				const bannedWorker = makeAhademyWorkerHandler({
					r2Bucket: makeInMemoryR2Bucket(),
					resolveSessionActor: () =>
						Effect.succeed(
							Option.some(
								makeTestActor({
									banned: true,
									banReason: "Violation of community rules"
								})
							)
						)
				})
				yield* Effect.gen(function* () {
					const bannedPost = yield* Effect.promise(() =>
						bannedWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/png",
									origin: "http://localhost:3001"
								},
								body: makeValidPngBytes()
							})
						)
					)
					expect(bannedPost.status).toBe(403)

					const bannedDelete = yield* Effect.promise(() =>
						bannedWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "DELETE",
								headers: {
									origin: "http://localhost:3001"
								}
							})
						)
					)
					expect(bannedDelete.status).toBe(403)
				}).pipe(Effect.ensuring(Effect.promise(() => bannedWorker.dispose())))

				const authedWorker = makeAhademyWorkerHandler({
					r2Bucket: makeInMemoryR2Bucket(),
					resolveSessionActor: () => Effect.succeed(Option.some(makeTestActor())),
					updateSessionUserImage: () =>
						Effect.succeed(
							makeSetCookieOkResponse(["better-auth.session_data=fresh; Path=/; HttpOnly"])
						)
				})
				yield* Effect.gen(function* () {
					const evilOrigin = yield* Effect.promise(() =>
						authedWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/png",
									origin: "https://evil.example",
									cookie: "better-auth.session_token=tok"
								},
								body: makeValidPngBytes()
							})
						)
					)
					expect(evilOrigin.status).toBe(403)

					const crossSiteWithoutOrigin = yield* Effect.promise(() =>
						authedWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/png",
									"sec-fetch-site": "cross-site",
									cookie: "better-auth.session_token=tok"
								},
								body: makeValidPngBytes()
							})
						)
					)
					expect(crossSiteWithoutOrigin.status).toBe(403)

					const cookieWithoutOriginOrReferer = yield* Effect.promise(() =>
						authedWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "DELETE",
								headers: {
									cookie: "better-auth.session_token=tok"
								}
							})
						)
					)
					expect(cookieWithoutOriginOrReferer.status).toBe(403)

					const cookieWithTrustedReferer = yield* Effect.promise(() =>
						authedWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "DELETE",
								headers: {
									cookie: "better-auth.session_token=tok",
									referer: "http://localhost:3001/settings"
								}
							})
						)
					)
					expect(cookieWithTrustedReferer.status).toBe(200)

					const crossSiteWithTrustedOrigin = yield* Effect.promise(() =>
						authedWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/png",
									"sec-fetch-site": "cross-site",
									origin: "http://localhost:3001",
									cookie: "better-auth.session_token=tok"
								},
								body: makeValidPngBytes()
							})
						)
					)
					expect(crossSiteWithTrustedOrigin.status).toBe(200)

					const svgContentType = yield* Effect.promise(() =>
						authedWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/svg+xml",
									origin: "http://localhost:3001"
								},
								body: "<svg></svg>"
							})
						)
					)
					expect(svgContentType.status).toBe(415)

					const oversizedPayload = new Uint8Array(AVATAR_MAX_BYTES + 16)
					oversizedPayload.set(makeValidPngBytes(), 0)
					const tooBigRes = yield* Effect.promise(() =>
						authedWorker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/png",
									origin: "http://localhost:3001"
								},
								body: oversizedPayload
							})
						)
					)
					expect(tooBigRes.status).toBe(413)
				}).pipe(Effect.ensuring(Effect.promise(() => authedWorker.dispose())))
			})
	)

	it.effect(
		"uploads via raw and multipart, propagates Set-Cookie, serves immutable secure GET/HEAD with 304 If-None-Match, cleans up prior Ahademy avatars, and preserves external OAuth images",
		() =>
			Effect.gen(function* () {
				const bucket = makeInMemoryR2Bucket()
				const deletedKeys: Array<string> = []
				const trackedBucket: R2BucketLike = {
					get: (key) => bucket.get(key),
					put: (key, value, options) =>
						bucket.put?.(key, value, options) ?? Promise.resolve(),
					delete: async (key) => {
						deletedKeys.push(key)
						await bucket.delete?.(key)
					}
				}

				let currentImage: string | null =
					"https://lh3.googleusercontent.com/a/external-google-avatar"
				const recordedUpdates: Array<string | null> = []

				const worker = makeAhademyWorkerHandler({
					r2Bucket: trackedBucket,
					resolveSessionActor: () =>
						Effect.succeed(
							Option.some(makeTestActor({ image: currentImage }))
						),
					updateSessionUserImage: (_actor, _headers, nextImage) => {
						recordedUpdates.push(nextImage)
						currentImage = nextImage
						return Effect.succeed(
							makeSetCookieOkResponse([
								"better-auth.session_token=updated-token; Path=/; HttpOnly",
								"better-auth.session_data=updated-jwe; Path=/; HttpOnly"
							])
						)
					}
				})

				yield* Effect.gen(function* () {
					// 1. First upload replaces external Google OAuth image (must NOT delete external URL)
					const pngBytes = makeValidPngBytes(96, 96)
					const uploadRes1 = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/png",
									origin: "http://localhost:3001",
									cookie: "better-auth.session_token=initial"
								},
								body: pngBytes
							})
						)
					)
					expect(uploadRes1.status).toBe(200)
					expect(uploadRes1.headers.get("cache-control")).toBe("no-store")
					expect(uploadRes1.headers.get("access-control-allow-origin")).toBe(
						"http://localhost:3001"
					)
					expect(uploadRes1.headers.getSetCookie()).toEqual([
						"better-auth.session_token=updated-token; Path=/; HttpOnly",
						"better-auth.session_data=updated-jwe; Path=/; HttpOnly"
					])
					const uploadBody1 = (yield* Effect.promise(() =>
						uploadRes1.json()
					)) as {
						readonly avatarUrl: string
						readonly contentType: string
						readonly byteLength: number
					}
					expect(uploadBody1.avatarUrl).toMatch(
						/^\/api\/avatars\/user-avatar-1\/v[a-z0-9]+-[a-f0-9]{32}\.png$/
					)
					expect(uploadBody1.contentType).toBe("image/png")
					expect(uploadBody1.byteLength).toBe(pngBytes.byteLength)
					expect(deletedKeys).toEqual([])

					// 2. GET serves exact bytes + immutable/security headers + CORS
					const getRes = yield* Effect.promise(() =>
						worker.fetch(
							new Request(`http://localhost:3000${uploadBody1.avatarUrl}`, {
								headers: {
									origin: "http://localhost:3001"
								}
							})
						)
					)
					expect(getRes.status).toBe(200)
					expect(getRes.headers.get("content-type")).toBe("image/png")
					expect(getRes.headers.get("content-length")).toBe(
						String(pngBytes.byteLength)
					)
					expect(getRes.headers.get("cache-control")).toBe(
						AVATAR_IMMUTABLE_CACHE_CONTROL
					)
					expect(getRes.headers.get("x-content-type-options")).toBe("nosniff")
					expect(getRes.headers.get("content-security-policy")).toBe(
						"default-src 'none'; sandbox"
					)
					expect(getRes.headers.get("cross-origin-resource-policy")).toBe(
						"cross-origin"
					)
					expect(getRes.headers.get("content-disposition")).toBe("inline")
					expect(getRes.headers.get("access-control-allow-origin")).toBe(
						"http://localhost:3001"
					)
					const etag = getRes.headers.get("etag")
					expect(etag).toBeTruthy()
					const servedBytes = new Uint8Array(
						yield* Effect.promise(() => getRes.arrayBuffer())
					)
					expect(servedBytes).toEqual(pngBytes)

					// 3. HEAD returns headers without body
					const headRes = yield* Effect.promise(() =>
						worker.fetch(
							new Request(`http://localhost:3000${uploadBody1.avatarUrl}`, {
								method: "HEAD"
							})
						)
					)
					expect(headRes.status).toBe(200)
					expect(headRes.headers.get("content-length")).toBe(
						String(pngBytes.byteLength)
					)
					expect(yield* Effect.promise(() => headRes.text())).toBe("")

					// 4. Conditional If-None-Match returns 304 Not Modified
					const notModifiedRes = yield* Effect.promise(() =>
						worker.fetch(
							new Request(`http://localhost:3000${uploadBody1.avatarUrl}`, {
								headers: {
									"if-none-match": etag ?? ""
								}
							})
						)
					)
					expect(notModifiedRes.status).toBe(304)

					const weakNotModifiedRes = yield* Effect.promise(() =>
						worker.fetch(
							new Request(`http://localhost:3000${uploadBody1.avatarUrl}`, {
								headers: {
									"if-none-match": `W/${etag ?? ""}`
								}
							})
						)
					)
					expect(weakNotModifiedRes.status).toBe(304)

					// 5. Replacement upload via multipart/form-data deletes previous Ahademy R2 object
					const webpBytes = makeValidWebpBytes("VP8L")
					const formData = new FormData()
					formData.set(
						"avatar",
						new File([webpBytes], "avatar.webp", { type: "image/webp" })
					)
					const uploadRes2 = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									origin: "http://localhost:3001",
									cookie: "better-auth.session_token=updated-token"
								},
								body: formData
							})
						)
					)
					expect(uploadRes2.status).toBe(200)
					const uploadBody2 = (yield* Effect.promise(() =>
						uploadRes2.json()
					)) as {
						readonly avatarUrl: string
						readonly contentType: string
						readonly byteLength: number
					}
					expect(uploadBody2.contentType).toBe("image/webp")
					expect(uploadBody2.avatarUrl).not.toBe(uploadBody1.avatarUrl)

					const oldLoc = parseAvatarPublicPath(uploadBody1.avatarUrl)
					expect(Option.isSome(oldLoc)).toBe(true)
					if (Option.isSome(oldLoc)) {
						expect(deletedKeys).toContain(oldLoc.value.r2Key)
					}

					const oldGetRes = yield* Effect.promise(() =>
						worker.fetch(new Request(`http://localhost:3000${uploadBody1.avatarUrl}`))
					)
					expect(oldGetRes.status).toBe(404)
					expect(oldGetRes.headers.get("cache-control")).toBe("no-store")

					// 6. DELETE /api/profile/avatar clears image: null, propagates Set-Cookie, and deletes R2 object
					const deleteRes = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "DELETE",
								headers: {
									origin: "http://localhost:3001",
									cookie: "better-auth.session_token=updated-token"
								}
							})
						)
					)
					expect(deleteRes.status).toBe(200)
					expect(deleteRes.headers.get("cache-control")).toBe("no-store")
					expect(deleteRes.headers.getSetCookie()).toEqual([
						"better-auth.session_token=updated-token; Path=/; HttpOnly",
						"better-auth.session_data=updated-jwe; Path=/; HttpOnly"
					])
					expect(yield* Effect.promise(() => deleteRes.json())).toEqual({
						avatarUrl: null
					})
					expect(recordedUpdates).toEqual([
						uploadBody1.avatarUrl,
						uploadBody2.avatarUrl,
						null
					])

					const removedGetRes = yield* Effect.promise(() =>
						worker.fetch(new Request(`http://localhost:3000${uploadBody2.avatarUrl}`))
					)
					expect(removedGetRes.status).toBe(404)
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it.effect(
		"compensates by deleting newly uploaded R2 object immediately when Better Auth update-user fails",
		() =>
			Effect.gen(function* () {
				const writtenKeys: Array<string> = []
				const deletedKeys: Array<string> = []
				const innerBucket = makeInMemoryR2Bucket()
				const spyBucket: R2BucketLike = {
					get: (key) => innerBucket.get(key),
					put: async (key, value, options) => {
						writtenKeys.push(key)
						await innerBucket.put?.(key, value, options)
					},
					delete: async (key) => {
						deletedKeys.push(key)
						await innerBucket.delete?.(key)
					}
				}

				const worker = makeAhademyWorkerHandler({
					r2Bucket: spyBucket,
					resolveSessionActor: () => Effect.succeed(Option.some(makeTestActor())),
					updateSessionUserImage: () =>
						Effect.succeed(
							new Response(JSON.stringify({ message: "Database unavailable" }), {
								status: 500,
								headers: { "content-type": "application/json" }
							})
						)
				})

				yield* Effect.gen(function* () {
					const res = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/jpeg",
									origin: "http://localhost:3001",
									cookie: "better-auth.session_token=tok"
								},
								body: makeValidJpegBytes()
							})
						)
					)
					expect(res.status).toBe(500)
					expect(writtenKeys).toHaveLength(1)
					expect(deletedKeys).toEqual(writtenKeys)

					const storedAfterRollback = yield* Effect.promise(() =>
						innerBucket.get(writtenKeys[0]!)
					)
					expect(storedAfterRollback).toBeNull()
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it.effect(
		"fails closed with 503 when R2 is missing in production for both worker handler and edge fetch effect",
		() =>
			Effect.scoped(
				Effect.gen(function* () {
					const prodWorker = makeAhademyWorkerHandler({
						authConfig: {
							BETTER_AUTH_URL: "https://api.ahademy.edu.vn",
							BETTER_AUTH_SECRET:
								"production-avatar-secret-with-at-least-32-chars",
							CORS_ORIGIN: "https://ahademy.edu.vn",
							NODE_ENV: "production"
						},
						resolveSessionActor: () => Effect.succeed(Option.some(makeTestActor()))
					})

					yield* Effect.gen(function* () {
						const getRes = yield* Effect.promise(() =>
							prodWorker.fetch(
								new Request(
									"https://api.ahademy.edu.vn/api/avatars/user-1/v12345678-abcdef01.png"
								)
							)
						)
						expect(getRes.status).toBe(503)

						const postRes = yield* Effect.promise(() =>
							prodWorker.fetch(
								new Request("https://api.ahademy.edu.vn/api/profile/avatar", {
									method: "POST",
									headers: {
										"content-type": "image/png",
										origin: "https://ahademy.edu.vn"
									},
									body: makeValidPngBytes()
								})
							)
						)
						expect(postRes.status).toBe(503)
					}).pipe(Effect.ensuring(Effect.promise(() => prodWorker.dispose())))

					let databaseUrlReads = 0
					const edgeNoR2Fetch = yield* createAhademyEdgeFetchEffect({
						getPublicUrl: Effect.succeed("https://ahademy.example.workers.dev"),
						getDatabaseUrl: Effect.sync(() => {
							databaseUrlReads += 1
							return "postgres://user:pass@localhost:5432/ahademy"
						}),
						getBetterAuthSecret: Effect.succeed(
							"edge-production-avatar-secret-at-least-32-chars"
						),
						mailConfig: {
							NODE_ENV: "production"
						}
					})

					const runEdgeNoR2 = (request: Request) =>
						edgeNoR2Fetch.pipe(
							Effect.provideService(
								HttpServerRequest.HttpServerRequest,
								HttpServerRequest.fromWeb(request)
							),
							Effect.map((response) => HttpServerResponse.toWeb(response))
						)

					const edgeMissingR2Get = yield* runEdgeNoR2(
						new Request(
							"https://ahademy.example.workers.dev/api/avatars/user-1/v12345678-abcdef01.png"
						)
					)
					expect(edgeMissingR2Get.status).toBe(503)
					expect(databaseUrlReads).toBe(0)

					const edgeCsrfRejected = yield* runEdgeNoR2(
						new Request("https://ahademy.example.workers.dev/api/profile/avatar", {
							method: "POST",
							headers: {
								"content-type": "image/png",
								origin: "https://evil.example",
								cookie: "better-auth.session_token=abc"
							},
							body: makeValidPngBytes()
						})
					)
					expect(edgeCsrfRejected.status).toBe(403)
					expect(databaseUrlReads).toBe(0)

					// Edge with R2 serves GET /api/avatars/* directly without opening any DB pool
					const pngBytes = makeValidPngBytes(40, 40)
					const edgeR2Bucket = makeInMemoryR2Bucket({
						"avatars/user-edge/v12345678-abcdef01.png": pngBytes
					})
					const edgeWithR2Fetch = yield* createAhademyEdgeFetchEffect({
						r2Bucket: edgeR2Bucket,
						getPublicUrl: Effect.succeed("https://ahademy.example.workers.dev"),
						getDatabaseUrl: Effect.sync(() => {
							databaseUrlReads += 1
							return "postgres://user:pass@localhost:5432/ahademy"
						}),
						getBetterAuthSecret: Effect.succeed(
							"edge-production-avatar-secret-at-least-32-chars"
						),
						mailConfig: {
							NODE_ENV: "production"
						}
					})

					const runEdgeWithR2 = (request: Request) =>
						edgeWithR2Fetch.pipe(
							Effect.provideService(
								HttpServerRequest.HttpServerRequest,
								HttpServerRequest.fromWeb(request)
							),
							Effect.map((response) => HttpServerResponse.toWeb(response))
						)

					const edgeGetRes = yield* runEdgeWithR2(
						new Request(
							"https://ahademy.example.workers.dev/api/avatars/user-edge/v12345678-abcdef01.png"
						)
					)
					expect(edgeGetRes.status).toBe(200)
					expect(edgeGetRes.headers.get("content-type")).toBe("image/png")
					expect(edgeGetRes.headers.get("cache-control")).toBe(
						AVATAR_IMMUTABLE_CACHE_CONTROL
					)
					expect(
						new Uint8Array(yield* Effect.promise(() => edgeGetRes.arrayBuffer()))
					).toEqual(pngBytes)
					expect(databaseUrlReads).toBe(0)

					const edgeEtag = edgeGetRes.headers.get("etag") ?? ""
					const edge304Res = yield* runEdgeWithR2(
						new Request(
							"https://ahademy.example.workers.dev/api/avatars/user-edge/v12345678-abcdef01.png",
							{
								headers: {
									"if-none-match": edgeEtag
								}
							}
						)
					)
					expect(edge304Res.status).toBe(304)
					expect(databaseUrlReads).toBe(0)
				})
			)
	)

	it.effect(
		"serializes concurrent avatar uploads per user and preserves the live R2 blob when a 502 response still committed DB",
		() =>
			Effect.gen(function* () {
				const bucket = makeInMemoryR2Bucket()
				let committedImage: string | null = null
				const worker = makeAhademyWorkerHandler({
					r2Bucket: bucket,
					resolveSessionActor: () =>
						Effect.succeed(
							Option.some(makeTestActor({ image: committedImage }))
						),
					updateSessionUserImage: (_actor, _headers, nextImage) =>
						Effect.gen(function* () {
							yield* Effect.yieldNow
							committedImage = nextImage
							return makeSetCookieOkResponse([])
						})
				})

				yield* Effect.gen(function* () {
					const [res1, res2] = yield* Effect.promise(() =>
						Promise.all([
							worker.fetch(
								new Request("http://localhost:3000/api/profile/avatar", {
									method: "POST",
									headers: {
										"content-type": "image/png",
										origin: "http://localhost:3001",
										cookie: "better-auth.session_token=tok"
									},
									body: makeValidPngBytes(48, 48)
								})
							),
							worker.fetch(
								new Request("http://localhost:3000/api/profile/avatar", {
									method: "POST",
									headers: {
										"content-type": "image/jpeg",
										origin: "http://localhost:3001",
										cookie: "better-auth.session_token=tok"
									},
									body: makeValidJpegBytes()
								})
							)
						])
					)
					expect(res1.status).toBe(200)
					expect(res2.status).toBe(200)
					expect(committedImage).toBeTruthy()

					// The final committed image must still exist in R2 (no dangling live pointer)
					const liveGet = yield* Effect.promise(() =>
						worker.fetch(new Request(`http://localhost:3000${committedImage}`))
					)
					expect(liveGet.status).toBe(200)
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))

				// Ambiguous 502 after DB commit must NOT roll back / delete the committed R2 blob
				const bucket2 = makeInMemoryR2Bucket()
				let dbCommittedOn502: string | null = null
				const worker502 = makeAhademyWorkerHandler({
					r2Bucket: bucket2,
					resolveSessionActor: () =>
						Effect.succeed(
							Option.some(makeTestActor({ image: dbCommittedOn502 }))
						),
					updateSessionUserImage: (_actor, _headers, nextImage) => {
						dbCommittedOn502 = nextImage
						return Effect.succeed(
							new Response(JSON.stringify({ message: "Gateway timeout" }), {
								status: 502,
								headers: { "content-type": "application/json" }
							})
						)
					}
				})
				yield* Effect.gen(function* () {
					const uploadRes = yield* Effect.promise(() =>
						worker502.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "POST",
								headers: {
									"content-type": "image/png",
									origin: "http://localhost:3001",
									cookie: "better-auth.session_token=tok"
								},
								body: makeValidPngBytes(64, 64)
							})
						)
					)
					expect(uploadRes.status).toBe(200)
					expect(dbCommittedOn502).toBeTruthy()
					const liveAfter502 = yield* Effect.promise(() =>
						worker502.fetch(
							new Request(`http://localhost:3000${dbCommittedOn502}`)
						)
					)
					expect(liveAfter502.status).toBe(200)
					expect(liveAfter502.headers.get("vary")).toContain("Origin")
				}).pipe(Effect.ensuring(Effect.promise(() => worker502.dispose())))
			})
	)

	it("accepts JPEG headers with spec-valid 0xFF fill bytes before marker", () => {
		const validJpegWithFill = new Uint8Array([
			0xff, 0xd8, 0xff, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00
		])
		const sniffed = sniffAllowedAvatarImage(validJpegWithFill)
		expect(Result.isSuccess(sniffed)).toBe(true)
		if (Result.isSuccess(sniffed)) {
			expect(sniffed.success.contentType).toBe("image/jpeg")
		}
	})
})
