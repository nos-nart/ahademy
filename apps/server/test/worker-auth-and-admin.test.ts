import {
	type AuthUserActor,
	MailService,
	makeTestMailServiceLayer
} from "@ahademy/auth"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { ExamId, QuestionId, UserId } from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import {
	makeAhademyWorkerHandler,
	rewriteAuthRedirectResponseForOrigins
} from "../src/worker"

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

			const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
			const badNestedPack = {
				...basePack,
				problemTypes: (basePack.problemTypes ?? []).map((pt, idx) =>
					idx === 0
						? {
								...pt,
								problemStatementMarkdown:
									'```math-2d\n{"xDomain":[5,-5],"yDomain":[-5,5],"functions":[{"id":"f1","expression":"x"}],"vectors":[]}\n```'
							}
						: pt
				)
			}
			const badNestedResponse = yield* Effect.promise(() =>
				worker.fetch(
					makeRpcRequest(
						"admin-bad-nested-1",
						"UpsertConceptPack",
						{ actorUserId: "user-admin-1", pack: badNestedPack },
						"session=admin"
					)
				)
			)
			const badNestedText = yield* Effect.promise(() =>
				badNestedResponse.text()
			)
			expect(badNestedText).toContain("InvalidStemBlockError")

			yield* Effect.promise(() => worker.dispose())
		})
	)

	it.effect(
		"enforces verified session actors across TeacherVerification, Community, Exam, and Progress RPCs and syncs Admin UpsertMockExam into ExamStore",
		() =>
			Effect.gen(function*() {
				const studentA: AuthUserActor = {
					id: UserId.make("student-real-a"),
					email: "a@ahademy.vn",
					role: "user",
					banned: false
				}
				const studentB: AuthUserActor = {
					id: UserId.make("student-real-b"),
					email: "b@ahademy.vn",
					role: "user",
					banned: false
				}
				const adminActor: AuthUserActor = {
					id: UserId.make("admin-real-1"),
					email: "admin@ahademy.vn",
					role: "admin",
					banned: false
				}

				const worker = makeAhademyWorkerHandler({
					resolveSessionActor: (headers) => {
						const cookie = headers.get("cookie") ?? ""
						if (cookie.includes("session=admin")) {
							return Effect.succeed(Option.some(adminActor))
						}
						if (cookie.includes("session=studentA")) {
							return Effect.succeed(Option.some(studentA))
						}
						if (cookie.includes("session=studentB")) {
							return Effect.succeed(Option.some(studentB))
						}
						return Effect.succeed(Option.none())
					}
				})

				yield* Effect.gen(function*() {
					const unauthTeacherVerify = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("tv-unauth", "RequestTeacherVerification", {
								userId: "spoofed-teacher",
								displayName: "Spoof",
								email: "spoof@edu.vn",
								schoolName: "THPT Spoof",
								focusSubjects: ["math"],
								credentialNote: "GV-999",
								submittedAtEpochMs: 1_700_000_000_000
							})
						)
					)
					expect(
						yield* Effect.promise(() => unauthTeacherVerify.text())
					).toContain("UnauthorizedError")

					const authedTeacherVerify = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"tv-auth",
								"RequestTeacherVerification",
								{
									userId: "spoofed-teacher",
									displayName: "Thầy Minh",
									email: "minh@edu.vn",
									schoolName: "THPT Chuyên",
									focusSubjects: ["math"],
									credentialNote: "GV-101",
									submittedAtEpochMs: 1_700_000_000_000
								},
								"session=studentA"
							)
						)
					)
					const tvText = yield* Effect.promise(() =>
						authedTeacherVerify.text()
					)
					expect(tvText).toContain("student-real-a")
					expect(tvText).not.toContain("spoofed-teacher")

					const unauthThread = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("ct-unauth", "CreateThread", {
								authorId: "spoofed-author",
								category: "general",
								title: "Guest post",
								bodyMarkdown: "Should be blocked",
								createdAtEpochMs: 1_700_000_000_000
							})
						)
					)
					expect(yield* Effect.promise(() => unauthThread.text())).toContain(
						"UnauthorizedError"
					)

					const authedThread = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"ct-auth",
								"CreateThread",
								{
									authorId: "spoofed-author",
									category: "general",
									title: "Authenticated post",
									bodyMarkdown: "Overrides authorId",
									createdAtEpochMs: 1_700_000_000_000
								},
								"session=studentA"
							)
						)
					)
					const ctText = yield* Effect.promise(() => authedThread.text())
					expect(ctText).toContain("student-real-a")
					expect(ctText).not.toContain("spoofed-author")

					const examId = ExamId.makeUnsafe("shared-admin-exam-1")
					const upsertExamRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"admin-exam-1",
								"UpsertMockExam",
								{
									actorUserId: "ignored-admin-id",
									exam: {
										examId,
										title: "Đề thi chung Admin -> ExamStore",
										stage: "high_school",
										gradeOrTrack: "12",
										subject: "math",
										durationSeconds: 900,
										version: 1,
										questions: [
											{
												_tag: "MultipleChoiceQuestion",
												questionId: QuestionId.makeUnsafe("q-shared-1"),
												promptMarkdown: "Đạo hàm của $x^2$ là:",
												options: ["$2x$", "$x$", "$x^3$", "$1$"],
												correctOptionIndex: 0,
												explanationMarkdown: "$(x^2)' = 2x$."
											}
										]
									}
								},
								"session=admin"
							)
						)
					)
					expect(yield* Effect.promise(() => upsertExamRes.text())).toContain(
						"shared-admin-exam-1"
					)

					const publicListExams = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("exam-list-public", "ListMockExams", {
								stage: "high_school",
								gradeOrTrack: "12",
								subject: "math"
							})
						)
					)
					expect(
						yield* Effect.promise(() => publicListExams.text())
					).toContain("shared-admin-exam-1")

					const unauthStartExam = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("exam-start-unauth", "StartExamAttempt", {
								userId: "student-real-a",
								examId,
								startedAtEpochMs: 1_700_000_000_000
							})
						)
					)
					expect(
						yield* Effect.promise(() => unauthStartExam.text())
					).toContain("UnauthorizedError")

					const startExamA = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"exam-start-a",
								"StartExamAttempt",
								{
									userId: "spoofed-user",
									examId,
									startedAtEpochMs: 1_700_000_000_000
								},
								"session=studentA"
							)
						)
					)
					const startExamAText = yield* Effect.promise(() =>
						startExamA.text()
					)
					expect(startExamAText).toContain("student-real-a")
					const attemptMatch =
						/"attemptId":"(attempt-shared-admin-exam-1-\d+-[0-9a-f]{8})"/.exec(
							startExamAText
						)
					expect(attemptMatch?.[1]).toBeDefined()
					const attemptId = attemptMatch?.[1] ?? ""

					const crossUserReview = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"exam-review-b",
								"GetExamAttemptReview",
								{ attemptId },
								"session=studentB"
							)
						)
					)
					expect(
						yield* Effect.promise(() => crossUserReview.text())
					).toContain("ExamAttemptNotFoundError")

					const unauthProgress = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("prog-unauth", "GetStudentProgressSummary", {
								userId: "student-real-a"
							})
						)
					)
					expect(yield* Effect.promise(() => unauthProgress.text())).toContain(
						"UnauthorizedError"
					)

					const publicLeaderboard = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("prog-lb", "GetLeaderboard", {
								examId
							})
						)
					)
					expect(
						yield* Effect.promise(() => publicLeaderboard.text())
					).toContain('"exit":{"_tag":"Success"')
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))

				expect(() =>
					makeAhademyWorkerHandler({
						authConfig: {
							BETTER_AUTH_URL: "https://api.ahademy.vn",
							BETTER_AUTH_SECRET:
								"ahademy-development-secret-at-least-32-characters",
							CORS_ORIGIN: "https://ahademy.vn",
							NODE_ENV: "production"
						}
					})
				).toThrow(/BETTER_AUTH_SECRET/)

				const apiAuthRedirect = new Response(null, {
					status: 302,
					headers: {
						location: "https://api.ahademy.vn/api/auth/error?error=expired"
					}
				})
				const preservedApiRedirect = rewriteAuthRedirectResponseForOrigins(
					apiAuthRedirect,
					"https://api.ahademy.vn",
					"https://app.ahademy.vn"
				)
				expect(preservedApiRedirect.headers.get("location")).toBe(
					"https://api.ahademy.vn/api/auth/error?error=expired"
				)

				const appPageHeaders = new Headers({
					location: "https://api.ahademy.vn/onboarding"
				})
				appPageHeaders.append("set-cookie", "s1=a; Path=/; HttpOnly")
				appPageHeaders.append("set-cookie", "s2=b; Path=/; HttpOnly")
				const appPageRedirect = new Response(null, {
					status: 302,
					headers: appPageHeaders
				})
				const rewrittenAppRedirect = rewriteAuthRedirectResponseForOrigins(
					appPageRedirect,
					"https://api.ahademy.vn",
					"https://app.ahademy.vn"
				)
				expect(rewrittenAppRedirect.headers.get("location")).toBe(
					"https://app.ahademy.vn/onboarding"
				)
				expect(rewrittenAppRedirect.headers.getSetCookie()).toEqual([
					"s1=a; Path=/; HttpOnly",
					"s2=b; Path=/; HttpOnly"
				])
			})
	)
})
