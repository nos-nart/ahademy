import { Effect, Option } from "effect"
import { describe, expect, it, vi } from "vite-plus/test"
import { AuthApiClient } from "../src/shared/auth-client"
import {
	callAhademyRpc,
	callAhademyRpcExit,
	getDefaultRpcServerBaseUrl,
	resolveAhademyServerPath
} from "../src/shared/rpc-client"

const jsonResp = (jsonText: string, status = 200): Response =>
	new Response(jsonText, {
		status,
		headers: { "content-type": "application/json" }
	})

describe("AuthApiClient", () => {
	it("decodes active sessions and returns Option.none on unauthenticated null responses", async () => {
		const loggedOutFetch: typeof fetch = async () => jsonResp("null")
		const noneSession = await Effect.runPromise(
			AuthApiClient.getSession({ fetchImpl: loggedOutFetch })
		)
		expect(Option.isNone(noneSession)).toBe(true)

		let capturedCredentials: RequestCredentials | undefined
		const activeFetch: typeof fetch = async (_input, init) => {
			capturedCredentials = init?.credentials
			return jsonResp(
				JSON.stringify({
					session: {
						id: "sess-1",
						userId: "user-123",
						expiresAt: "2026-12-23T00:00:00.000Z"
					},
					user: {
						id: "user-123",
						email: "minh@ahademy.vn",
						name: "Nguyễn Minh",
						role: "user",
						gradeOrTrack: "grade_12",
						schoolName: "THPT Chu Văn An",
						targetSchoolName: "Đại học Bách khoa Hà Nội",
						onboardingCompleted: true,
						teacherVerificationStatus: "none",
						banned: false
					}
				})
			)
		}

		const someSession = await Effect.runPromise(
			AuthApiClient.getSession({ fetchImpl: activeFetch })
		)
		expect(capturedCredentials).toBe("include")
		expect(Option.isSome(someSession)).toBe(true)
		if (Option.isSome(someSession)) {
			expect(someSession.value.user.email).toBe("minh@ahademy.vn")
			expect(someSession.value.user.targetSchoolName).toBe("Đại học Bách khoa Hà Nội")
			expect(someSession.value.user.onboardingCompleted).toBe(true)
		}
	})

	it("sends targetSchoolName when updating user profile via /api/auth/update-user", async () => {
		const capturedBodies: Array<string> = []
		const updateFetch: typeof fetch = async (input, init) => {
			expect(String(input)).toBe("/api/auth/update-user")
			expect(init?.method).toBe("POST")
			expect(init?.credentials).toBe("include")
			capturedBodies.push(String(init?.body ?? ""))
			return jsonResp(JSON.stringify({ status: true }))
		}

		const setResult = await Effect.runPromise(
			AuthApiClient.updateUserProfile(
				{
					name: "Nguyễn Minh",
					gradeOrTrack: "grade_9",
					schoolName: "THCS Cầu Giấy",
					targetSchoolName: "THPT Chuyên Hà Nội - Amsterdam",
					onboardingCompleted: true
				},
				{ fetchImpl: updateFetch }
			)
		)
		expect(setResult.status).toBe(true)
		expect(JSON.parse(capturedBodies[0] ?? "{}")).toMatchObject({
			name: "Nguyễn Minh",
			gradeOrTrack: "grade_9",
			schoolName: "THCS Cầu Giấy",
			targetSchoolName: "THPT Chuyên Hà Nội - Amsterdam",
			onboardingCompleted: true
		})

		await Effect.runPromise(
			AuthApiClient.updateUserProfile(
				{
					targetSchoolName: ""
				},
				{ fetchImpl: updateFetch }
			)
		)
		expect(JSON.parse(capturedBodies[1] ?? "{}")).toMatchObject({
			targetSchoolName: ""
		})
	})

	it("surfaces structured AuthApiError codes including disposable email blocks from better-auth-harmony", async () => {
		const harmonyBlockedFetch: typeof fetch = async () =>
			jsonResp(
				JSON.stringify({
					code: "INVALID_EMAIL",
					message: "Disposable email addresses are not allowed."
				}),
				400
			)

		const error = await Effect.runPromise(
			Effect.flip(
				AuthApiClient.signUpWithEmail(
					{
						name: "Tester",
						email: "spam@mailinator.com",
						password: "password123"
					},
					{ fetchImpl: harmonyBlockedFetch }
				)
			)
		)

		expect(error._tag).toBe("AuthApiError")
		expect(error.status).toBe(400)
		expect(error.code).toBe("INVALID_EMAIL")
		expect(error.message).toContain("Disposable email")
	})

	it("dispatches magic link requests and fetches dev Ethereal previews with 404 handled as Option.none", async () => {
		const calls: Array<string> = []
		const fakeFetch: typeof fetch = async (input) => {
			const url = String(input)
			calls.push(url)
			if (url.includes("/api/auth/sign-in/magic-link")) {
				return jsonResp(JSON.stringify({ status: true }))
			}
			if (decodeURIComponent(url).includes("missing@ahademy.vn")) {
				return jsonResp(JSON.stringify({ error: "Not found" }), 404)
			}
			return jsonResp(
				JSON.stringify({
					messageId: "msg-eth-9",
					previewUrl: "https://ethereal.email/message/msg-eth-9",
					sentAtIso: "2026-11-23T12:00:00.000Z"
				})
			)
		}

		const dispatched = await Effect.runPromise(
			AuthApiClient.requestMagicLink(
				{
					email: "student@ahademy.vn",
					callbackURL: "/",
					newUserCallbackURL: "/onboarding"
				},
				{ fetchImpl: fakeFetch }
			)
		)
		expect(dispatched.status).toBe(true)

		const foundPreview = await Effect.runPromise(
			AuthApiClient.getDevMagicLinkPreview("student@ahademy.vn", {
				fetchImpl: fakeFetch
			})
		)
		expect(Option.isSome(foundPreview)).toBe(true)
		if (Option.isSome(foundPreview)) {
			expect(foundPreview.value.previewUrl).toBe("https://ethereal.email/message/msg-eth-9")
		}

		const missingPreview = await Effect.runPromise(
			AuthApiClient.getDevMagicLinkPreview("missing@ahademy.vn", {
				fetchImpl: fakeFetch
			})
		)
		expect(Option.isNone(missingPreview)).toBe(true)
		expect(calls).toHaveLength(3)
	})

	it("fetches provider capabilities and signs out with credentials included", async () => {
		let signOutCredentials: RequestCredentials | undefined
		const fakeFetch: typeof fetch = async (input, init) => {
			const url = String(input)
			if (url.endsWith("/api/auth/providers")) {
				return jsonResp(
					JSON.stringify({
						google: false,
						magicLink: true,
						devMailPreview: true
					})
				)
			}
			signOutCredentials = init?.credentials
			return jsonResp(JSON.stringify({ success: true }))
		}

		const caps = await Effect.runPromise(
			AuthApiClient.getAuthCapabilities({ fetchImpl: fakeFetch })
		)
		expect(caps).toEqual({
			google: false,
			magicLink: true,
			devMailPreview: true
		})

		const out = await Effect.runPromise(AuthApiClient.signOut({ fetchImpl: fakeFetch }))
		expect(out.success).toBe(true)
		expect(signOutCredentials).toBe("include")
	})

	it("prefixes AuthApiClient and RPC requests with trimmed VITE_SERVER_URL when configured and defaults to relative paths when unset", async () => {
		const envKey = ["VITE", "SERVER", "URL"].join("_")
		const seenUrls: Array<string> = []
		const fakeFetch: typeof fetch = async (input) => {
			const url = String(input)
			seenUrls.push(url)
			if (url.endsWith("/api/auth/providers")) {
				return jsonResp(
					JSON.stringify({
						google: true,
						magicLink: true,
						devMailPreview: false
					})
				)
			}
			return jsonResp(
				JSON.stringify([
					{
						_tag: "Exit",
						requestId: "1",
						exit: { _tag: "Success", value: [] }
					}
				])
			)
		}

		try {
			vi.stubEnv(envKey, "  https://api.ahademy.vn///  ")
			expect(resolveAhademyServerPath("/rpc")).toBe("https://api.ahademy.vn/rpc")

			await Effect.runPromise(AuthApiClient.getAuthCapabilities({ fetchImpl: fakeFetch }))
			await callAhademyRpc("ListConcepts", {}, { fetchImpl: fakeFetch })

			expect(seenUrls).toEqual([
				"https://api.ahademy.vn/api/auth/providers",
				"https://api.ahademy.vn/rpc"
			])
		} finally {
			vi.stubEnv(envKey, "")
		}

		expect(resolveAhademyServerPath("/rpc")).toBe("/rpc")
	})

	it("falls back to same-origin paths on deployed hosts when VITE_SERVER_URL still holds a localhost dev default", () => {
		expect(getDefaultRpcServerBaseUrl("http://localhost:3000", "ahademy.example.workers.dev")).toBe(
			""
		)
		expect(getDefaultRpcServerBaseUrl("http://127.0.0.1:3000/", "ahademy.vn")).toBe("")
		expect(getDefaultRpcServerBaseUrl("http://localhost:3000", "localhost")).toBe(
			"http://localhost:3000"
		)
		expect(getDefaultRpcServerBaseUrl("https://api.ahademy.vn/", "ahademy.vn")).toBe(
			"https://api.ahademy.vn"
		)
	})

	it("wires focusSubjectsJson on updateUserProfile and distinguishes RpcRejection, HttpError, and TransportError via callAhademyRpcExit", async () => {
		const capturedBodies: Array<string> = []
		const updateFetch: typeof fetch = async (_input, init) => {
			capturedBodies.push(String(init?.body ?? ""))
			return jsonResp(JSON.stringify({ status: true }))
		}

		await Effect.runPromise(
			AuthApiClient.updateUserProfile(
				{
					gradeOrTrack: "grade_11",
					focusSubjectsJson: ["math", "physics"]
				},
				{ fetchImpl: updateFetch }
			)
		)
		expect(JSON.parse(capturedBodies[0] ?? "{}")).toMatchObject({
			gradeOrTrack: "grade_11",
			focusSubjectsJson: ["math", "physics"]
		})

		const rejectionExit = await callAhademyRpcExit("CreateThread", {}, {
			fetchImpl: async () =>
				new Response(
					`${JSON.stringify({
						_tag: "Exit",
						requestId: "1",
						exit: {
							_tag: "Failure",
							cause: [
								{
									_tag: "Fail",
									error: {
										_tag: "UnauthorizedError",
										message: "Sign in required"
									}
								}
							]
						}
					})}\n`,
					{ status: 200, headers: { "content-type": "application/ndjson" } }
				)
		})
		expect(rejectionExit).toMatchObject({
			_tag: "RpcRejection",
			errorTag: "UnauthorizedError",
			message: "Sign in required"
		})
		expect(
			await callAhademyRpc("CreateThread", {}, {
				fetchImpl: async () =>
					new Response(
						`${JSON.stringify({
							_tag: "Exit",
							requestId: "1",
							exit: {
								_tag: "Failure",
								cause: [
									{
										_tag: "Fail",
										error: { _tag: "UnauthorizedError", message: "Sign in required" }
									}
								]
							}
						})}\n`,
						{ status: 200, headers: { "content-type": "application/ndjson" } }
					)
			})
		).toBeNull()

		const httpExit = await callAhademyRpcExit("ListConcepts", {}, {
			fetchImpl: async () => new Response("Forbidden", { status: 403 })
		})
		expect(httpExit).toEqual({
			_tag: "HttpError",
			status: 403,
			message: "Forbidden"
		})

		const networkExit = await callAhademyRpcExit("ListConcepts", {}, {
			fetchImpl: async () => {
				throw new TypeError("Offline")
			}
		})
		expect(networkExit).toMatchObject({
			_tag: "TransportError",
			reason: "network"
		})

		const successExit = await callAhademyRpcExit<ReadonlyArray<string>>(
			"ListConcepts",
			{},
			{
				fetchImpl: async () =>
					new Response(
						`${JSON.stringify({
							_tag: "Exit",
							requestId: "1",
							exit: { _tag: "Success", value: ["math-10"] }
						})}\n`,
						{ status: 200, headers: { "content-type": "application/ndjson" } }
					)
			}
		)
		expect(successExit).toEqual({
			_tag: "Success",
			value: ["math-10"]
		})
	})
})
