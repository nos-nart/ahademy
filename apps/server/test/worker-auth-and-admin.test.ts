import { type AuthUserActor, MailService, makeTestMailServiceLayer } from "@ahademy/auth"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { type AhademyRpcTag, ExamId, QuestionId, UserId } from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import { makeAhademyWorkerHandler, rewriteAuthRedirectResponseForOrigins } from "../src/worker"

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
		Effect.gen(function* () {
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
				prodWorker.fetch(new Request("https://api.ahademy.vn/api/auth/providers"))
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
		Effect.gen(function* () {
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

			yield* Effect.gen(function* () {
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

	it.effect(
		"rejects unauthenticated and non-admin POST /rpc admin calls even with spoofed actorUserId, and allows verified admin sessions",
		() =>
			Effect.gen(function* () {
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
				const badNestedText = yield* Effect.promise(() => badNestedResponse.text())
				expect(badNestedText).toContain("InvalidStemBlockError")

				yield* Effect.promise(() => worker.dispose())
			})
	)

	it.effect(
		"enforces verified session actors across TeacherVerification, Community, Exam, and Progress RPCs and syncs Admin UpsertMockExam into ExamStore",
		() =>
			Effect.gen(function* () {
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

				yield* Effect.gen(function* () {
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
					expect(yield* Effect.promise(() => unauthTeacherVerify.text())).toContain(
						"UnauthorizedError"
					)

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
					const tvText = yield* Effect.promise(() => authedTeacherVerify.text())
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
					expect(yield* Effect.promise(() => unauthThread.text())).toContain("UnauthorizedError")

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
					expect(yield* Effect.promise(() => upsertExamRes.text())).toContain("shared-admin-exam-1")

					const publicListExams = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("exam-list-public", "ListMockExams", {
								stage: "high_school",
								gradeOrTrack: "12",
								subject: "math"
							})
						)
					)
					expect(yield* Effect.promise(() => publicListExams.text())).toContain(
						"shared-admin-exam-1"
					)

					const publicListExamPacks = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("exam-list-packs-public", "ListMockExamPacks", {
								stage: "high_school",
								gradeOrTrack: "12",
								subject: "math"
							})
						)
					)
					const publicListExamPacksText = yield* Effect.promise(() =>
						publicListExamPacks.text()
					)
					expect(publicListExamPacksText).toContain("shared-admin-exam-1")
					expect(publicListExamPacksText).toContain("q-shared-1")

					const unauthStartExam = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("exam-start-unauth", "StartExamAttempt", {
								userId: "student-real-a",
								examId,
								startedAtEpochMs: 1_700_000_000_000
							})
						)
					)
					expect(yield* Effect.promise(() => unauthStartExam.text())).toContain("UnauthorizedError")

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
					const startExamAText = yield* Effect.promise(() => startExamA.text())
					expect(startExamAText).toContain("student-real-a")
					const attemptMatch = /"attemptId":"(attempt-shared-admin-exam-1-\d+-[0-9a-f]{8})"/.exec(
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
					expect(yield* Effect.promise(() => crossUserReview.text())).toContain(
						"ExamAttemptNotFoundError"
					)

					const unauthProgress = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("prog-unauth", "GetStudentProgressSummary", {
								userId: "student-real-a"
							})
						)
					)
					expect(yield* Effect.promise(() => unauthProgress.text())).toContain("UnauthorizedError")

					const publicLeaderboard = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("prog-lb", "GetLeaderboard", {
								examId
							})
						)
					)
					expect(yield* Effect.promise(() => publicLeaderboard.text())).toContain(
						'"exit":{"_tag":"Success"'
					)
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))

				expect(() =>
					makeAhademyWorkerHandler({
						authConfig: {
							BETTER_AUTH_URL: "https://api.ahademy.vn",
							BETTER_AUTH_SECRET: "ahademy-development-secret-at-least-32-characters",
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

	it.effect(
		"enforces exhaustive auth policy across all 44 RPCs and shares ban/hide moderation between AdminStore and CommunityStore",
		() =>
			Effect.gen(function* () {
				const samplePack = HIGH_SCHOOL_SEED_PACKS[0]!
				const sampleExamId = ExamId.makeUnsafe("policy-exam-1")
				const sampleExam = {
					examId: sampleExamId,
					title: "Đề kiểm tra 42 RPC",
					stage: "high_school" as const,
					gradeOrTrack: "12",
					subject: "math" as const,
					durationSeconds: 900,
					version: 1,
					questions: [
						{
							_tag: "MultipleChoiceQuestion" as const,
							questionId: QuestionId.makeUnsafe("q-policy-1"),
							promptMarkdown: "Câu 1: $1+1=$ ?",
							options: ["$2$", "$3$", "$4$", "$5$"],
							correctOptionIndex: 0,
							explanationMarkdown: "$1+1=2$."
						}
					]
				}
				const sampleUserId = "student-matrix-1"
				const sampleAdminId = "admin-matrix-1"
				const sampleScheduleEntry = {
					_tag: "OneOffEntry" as const,
					entryId: "entry-policy-1",
					title: "Tự học Toán",
					category: "study_block" as const,
					startMinute: 480,
					endMinute: 540,
					date: "2026-11-23",
					updatedAtEpochMs: 1_700_000_000_000
				}
				const sampleScheduleOverride = {
					_tag: "CancelledOccurrence" as const,
					overrideId: "ovr-policy-1",
					entryId: "entry-policy-1",
					occurrenceDate: "2026-11-23",
					updatedAtEpochMs: 1_700_000_000_000
				}

				const RPC_AUTH_POLICY: Record<
					AhademyRpcTag,
					{
						readonly access: "public" | "user" | "admin"
						readonly payload: Record<string, unknown>
					}
				> = {
					ListConcepts: { access: "public", payload: {} },
					ListConceptPacks: { access: "public", payload: {} },
					GetConceptPack: {
						access: "public",
						payload: { conceptId: samplePack.conceptId }
					},
					SearchConcepts: { access: "public", payload: { query: "toan" } },
					ListMockExams: { access: "public", payload: {} },
					ListMockExamPacks: { access: "public", payload: {} },
					StartExamAttempt: {
						access: "user",
						payload: {
							userId: sampleUserId,
							examId: sampleExamId,
							startedAtEpochMs: 1_700_000_000_000
						}
					},
					SaveExamCheckpoint: {
						access: "user",
						payload: { attemptId: "att-1", answers: [] }
					},
					SubmitExamAttempt: {
						access: "user",
						payload: {
							attemptId: "att-1",
							submittedAtEpochMs: 1_700_000_000_000,
							answers: []
						}
					},
					GetExamAttemptReview: {
						access: "user",
						payload: { attemptId: "att-1" }
					},
					GetStudentProgressSummary: {
						access: "user",
						payload: { userId: sampleUserId }
					},
					ListConceptMastery: {
						access: "user",
						payload: { userId: sampleUserId }
					},
					GetLeaderboard: {
						access: "public",
						payload: { examId: sampleExamId }
					},
					ListStudioCustomFlashcards: {
						access: "user",
						payload: { userId: sampleUserId }
					},
					UpsertStudioCustomFlashcard: {
						access: "user",
						payload: {
							cardId: "card-1",
							userId: sampleUserId,
							conceptId: samplePack.conceptId,
							category: "concept",
							frontMarkdown: "Mặt trước",
							backMarkdown: "Mặt sau",
							createdAtEpochMs: 1_700_000_000_000
						}
					},
					DeleteStudioCustomFlashcard: {
						access: "user",
						payload: { userId: sampleUserId, cardId: "card-1" }
					},
					RecordStudioQuizAttempt: {
						access: "user",
						payload: {
							attemptId: "quiz-att-1",
							userId: sampleUserId,
							conceptId: samplePack.conceptId,
							score: 1,
							totalQuestions: 1,
							completedAtEpochMs: 1_700_000_000_000
						}
					},
					ListStudioQuizAttempts: {
						access: "user",
						payload: { userId: sampleUserId }
					},
					ListThreads: { access: "public", payload: {} },
					CreateThread: {
						access: "user",
						payload: {
							authorId: sampleUserId,
							category: "general",
							title: "Tiêu đề kiểm tra",
							bodyMarkdown: "Nội dung kiểm tra.",
							createdAtEpochMs: 1_700_000_000_000
						}
					},
					ReplyToThread: {
						access: "user",
						payload: {
							threadId: "thread-missing",
							authorId: sampleUserId,
							analogyMarkdown: "Ví dụ",
							backwardHintMarkdown: "Gợi ý",
							createdAtEpochMs: 1_700_000_000_000
						}
					},
					ListCommunityAnalogies: {
						access: "public",
						payload: { conceptId: samplePack.conceptId }
					},
					SubmitCommunityAnalogy: {
						access: "user",
						payload: {
							conceptId: samplePack.conceptId,
							authorId: sampleUserId,
							title: "Ví dụ",
							bodyMarkdown: "Giải thích",
							createdAtEpochMs: 1_700_000_000_000
						}
					},
					CastHelpfulVote: {
						access: "user",
						payload: {
							voterId: sampleUserId,
							targetType: "thread_reply",
							targetId: "reply-missing"
						}
					},
					GetTopExplainersLeaderboard: { access: "public", payload: {} },
					SubmitLessonFeedback: {
						access: "user",
						payload: { conceptId: samplePack.conceptId, isHelpful: true }
					},
					GetLessonFeedbackSummary: {
						access: "public",
						payload: { conceptId: samplePack.conceptId }
					},
					UpsertConceptPack: {
						access: "admin",
						payload: { actorUserId: sampleAdminId, pack: samplePack }
					},
					DeleteConceptPack: {
						access: "admin",
						payload: {
							actorUserId: sampleAdminId,
							conceptId: samplePack.conceptId
						}
					},
					UpsertMockExam: {
						access: "admin",
						payload: { actorUserId: sampleAdminId, exam: sampleExam }
					},
					UpdateCommunityPost: {
						access: "admin",
						payload: {
							actorUserId: sampleAdminId,
							threadId: "thread-1",
							title: "T",
							bodyMarkdown: "B",
							isHidden: false
						}
					},
					BanUserAccount: {
						access: "admin",
						payload: {
							actorUserId: sampleAdminId,
							targetUserId: sampleUserId,
							banReason: "Vi phạm",
							hideUserContributions: false
						}
					},
					UnbanUserAccount: {
						access: "admin",
						payload: { actorUserId: sampleAdminId, targetUserId: sampleUserId }
					},
					RequestTeacherVerification: {
						access: "user",
						payload: {
							userId: sampleUserId,
							displayName: "Thầy A",
							email: "a@edu.vn",
							schoolName: "THPT A",
							focusSubjects: ["math"],
							credentialNote: "GV-1",
							submittedAtEpochMs: 1_700_000_000_000
						}
					},
					ReviewTeacherVerification: {
						access: "admin",
						payload: {
							actorUserId: sampleAdminId,
							targetUserId: sampleUserId,
							decision: "verified",
							reviewedAtEpochMs: 1_700_000_000_000
						}
					},
					ListTeacherVerificationRequests: {
						access: "admin",
						payload: { actorUserId: sampleAdminId }
					},
					GetStudentSchedule: {
						access: "user",
						payload: { userId: sampleUserId }
					},
					UpsertScheduleEntry: {
						access: "user",
						payload: { userId: sampleUserId, entry: sampleScheduleEntry }
					},
					DeleteScheduleEntry: {
						access: "user",
						payload: { userId: sampleUserId, entryId: "entry-policy-1" }
					},
					UpsertScheduleOverride: {
						access: "user",
						payload: { userId: sampleUserId, override: sampleScheduleOverride }
					},
					DeleteScheduleOverride: {
						access: "user",
						payload: { userId: sampleUserId, overrideId: "ovr-policy-1" }
					},
					SyncGuestSchedule: {
						access: "user",
						payload: { userId: sampleUserId, entries: [], overrides: [] }
					},
					ReplaceStudentSchedule: {
						access: "user",
						payload: { userId: sampleUserId, entries: [], overrides: [] }
					},
					UnfurlLinkPreview: {
						access: "user",
						payload: { url: "http://127.0.0.1/blocked" }
					}
				}

				const policyEntries = Object.entries(RPC_AUTH_POLICY) as ReadonlyArray<
					readonly [
						AhademyRpcTag,
						{
							readonly access: "public" | "user" | "admin"
							readonly payload: Record<string, unknown>
						}
					]
				>
				expect(policyEntries).toHaveLength(44)

				const studentActor: AuthUserActor = {
					id: UserId.make(sampleUserId),
					email: "student@ahademy.vn",
					role: "user",
					banned: false
				}
				const peerActor: AuthUserActor = {
					id: UserId.make("student-peer-1"),
					email: "peer@ahademy.vn",
					role: "user",
					banned: false
				}
				const bannedActor: AuthUserActor = {
					id: UserId.make("banned-user-1"),
					email: "banned@ahademy.vn",
					role: "user",
					banned: true,
					banReason: "Tài khoản vi phạm quy định"
				}
				const adminActor: AuthUserActor = {
					id: UserId.make(sampleAdminId),
					email: "admin@ahademy.vn",
					role: "admin",
					banned: false
				}
				const bannedAdminActor: AuthUserActor = {
					id: UserId.make("banned-admin-1"),
					email: "banned-admin@ahademy.vn",
					role: "admin",
					banned: true,
					banReason: "Quản trị viên tạm khóa"
				}

				const worker = makeAhademyWorkerHandler({
					resolveSessionActor: (headers) => {
						const cookie = headers.get("cookie") ?? ""
						if (cookie.includes("session=banned-admin")) {
							return Effect.succeed(Option.some(bannedAdminActor))
						}
						if (cookie.includes("session=admin")) {
							return Effect.succeed(Option.some(adminActor))
						}
						if (cookie.includes("session=student")) {
							return Effect.succeed(Option.some(studentActor))
						}
						if (cookie.includes("session=peer")) {
							return Effect.succeed(Option.some(peerActor))
						}
						if (cookie.includes("session=banned")) {
							return Effect.succeed(Option.some(bannedActor))
						}
						return Effect.succeed(Option.none())
					}
				})

				yield* Effect.gen(function* () {
					for (const [tag, entry] of policyEntries) {
						const guestRes = yield* Effect.promise(() =>
							worker.fetch(makeRpcRequest(`guest-${tag}`, tag, entry.payload))
						)
						const guestText = yield* Effect.promise(() => guestRes.text())
						if (entry.access === "admin") {
							expect(guestText).toContain("ForbiddenAdminError")
							const studentRes = yield* Effect.promise(() =>
								worker.fetch(
									makeRpcRequest(`student-${tag}`, tag, entry.payload, "session=student")
								)
							)
							expect(yield* Effect.promise(() => studentRes.text())).toContain(
								"ForbiddenAdminError"
							)
							const bannedAdminRes = yield* Effect.promise(() =>
								worker.fetch(
									makeRpcRequest(`banned-admin-${tag}`, tag, entry.payload, "session=banned-admin")
								)
							)
							expect(yield* Effect.promise(() => bannedAdminRes.text())).toContain(
								"UserBannedError"
							)
						} else if (entry.access === "user") {
							expect(guestText).toContain("UnauthorizedError")
							const bannedRes = yield* Effect.promise(() =>
								worker.fetch(makeRpcRequest(`banned-${tag}`, tag, entry.payload, "session=banned"))
							)
							expect(yield* Effect.promise(() => bannedRes.text())).toContain("UserBannedError")
						} else {
							expect(guestText).not.toContain("UnauthorizedError")
							expect(guestText).not.toContain("ForbiddenAdminError")
							expect(guestText).not.toContain("UserBannedError")
						}
					}

					// Shared AdminStore <-> CommunityStore ban & hide propagation
					const createStudentThread = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"ban-thread-1",
								"CreateThread",
								{
									authorId: sampleUserId,
									category: "general",
									title: "Bài viết trước khi bị khóa",
									bodyMarkdown: "Nội dung bình thường.",
									createdAtEpochMs: 1_700_000_000_000
								},
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => createStudentThread.text())).toContain(
						"Bài viết trước khi bị khóa"
					)

					const peerThreadRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"peer-thread-1",
								"CreateThread",
								{
									authorId: "student-peer-1",
									category: "general",
									title: "Chủ đề của bạn cùng lớp",
									bodyMarkdown: "Câu hỏi chung.",
									createdAtEpochMs: 1_700_000_000_100
								},
								"session=peer"
							)
						)
					)
					const peerThreadMatch = /"threadId":"([^"]+)"/.exec(
						yield* Effect.promise(() => peerThreadRes.text())
					)
					const peerThreadId = peerThreadMatch?.[1] ?? ""
					expect(peerThreadId.length).toBeGreaterThan(0)

					const replyByTarget = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"ban-reply-1",
								"ReplyToThread",
								{
									threadId: peerThreadId,
									authorId: sampleUserId,
									analogyMarkdown: "Phản hồi của người sắp bị khóa.",
									backwardHintMarkdown: "Gợi ý bước 1.",
									createdAtEpochMs: 1_700_000_000_200
								},
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => replyByTarget.text())).toContain(
						"Phản hồi của người sắp bị khóa."
					)

					const banRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"admin-ban-target",
								"BanUserAccount",
								{
									actorUserId: sampleAdminId,
									targetUserId: sampleUserId,
									banReason: "Đăng spam nhiều lần",
									hideUserContributions: true
								},
								"session=admin"
							)
						)
					)
					const banText = yield* Effect.promise(() => banRes.text())
					expect(banText).toContain('"banned":true')
					expect(banText).toContain('"hiddenPostCount":1')

					const postBanCreate = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"post-ban-thread",
								"CreateThread",
								{
									authorId: sampleUserId,
									category: "general",
									title: "Thử đăng sau khi bị khóa",
									bodyMarkdown: "Phải bị chặn.",
									createdAtEpochMs: 1_700_000_000_300
								},
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => postBanCreate.text())).toContain("UserBannedError")

					const threadsAfterBan = yield* Effect.promise(() =>
						worker.fetch(makeRpcRequest("threads-after-ban", "ListThreads", {}))
					)
					const listText = yield* Effect.promise(() => threadsAfterBan.text())
					expect(listText).not.toContain("Bài viết trước khi bị khóa")
					expect(listText).toContain("Chủ đề của bạn cùng lớp")
					expect(listText).not.toContain("Phản hồi của người sắp bị khóa.")

					// Effective session ban propagation across non-Community RPCs immediately after BanUserAccount
					const postBanExamRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"post-ban-exam",
								"StartExamAttempt",
								{
									userId: sampleUserId,
									examId: sampleExamId,
									startedAtEpochMs: 1_700_000_000_400
								},
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => postBanExamRes.text())).toContain("UserBannedError")
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it.effect(
		"prevents expired upstream banExpires from bypassing permanent BanUserAccount overlay and clears ban fields on unban",
		() =>
			Effect.gen(function* () {
				const studentId = UserId.make("student-expired-ban-1")
				const adminId = UserId.make("admin-ban-overlay-1")
				const expiredActor: AuthUserActor = {
					id: studentId,
					email: "expired@ahademy.vn",
					role: "user",
					banned: true,
					banReason: "Lần khóa cũ đã hết hạn",
					banExpires: new Date("2020-01-01T00:00:00.000Z")
				}
				const adminActor: AuthUserActor = {
					id: adminId,
					email: "admin-overlay@ahademy.vn",
					role: "admin",
					banned: false
				}
				const worker = makeAhademyWorkerHandler({
					resolveSessionActor: (headers) => {
						const cookie = headers.get("cookie") ?? ""
						if (cookie.includes("session=admin")) {
							return Effect.succeed(Option.some(adminActor))
						}
						if (cookie.includes("session=student")) {
							return Effect.succeed(Option.some(expiredActor))
						}
						return Effect.succeed(Option.none())
					}
				})

				yield* Effect.gen(function* () {
					const beforeBan = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"expired-before-ban",
								"CreateThread",
								{
									authorId: studentId,
									category: "general",
									title: "Bài trước khi bị khóa vĩnh viễn",
									bodyMarkdown: "Nội dung hợp lệ.",
									createdAtEpochMs: 1_700_000_000_000
								},
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => beforeBan.text())).toContain('"_tag":"Success"')

					const banRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"ban-permanent",
								"BanUserAccount",
								{
									actorUserId: adminId,
									targetUserId: studentId,
									banReason: "Khóa vĩnh viễn mới",
									hideUserContributions: true
								},
								"session=admin"
							)
						)
					)
					expect(yield* Effect.promise(() => banRes.text())).toContain('"banned":true')

					const afterPermanentBan = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"expired-after-ban",
								"CreateThread",
								{
									authorId: studentId,
									category: "general",
									title: "Cố đăng bài sau khi bị khóa",
									bodyMarkdown: "Phải bị chặn.",
									createdAtEpochMs: 1_700_000_000_100
								},
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => afterPermanentBan.text())).toContain("UserBannedError")

					const afterPermanentBanSchedule = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"expired-after-ban-schedule",
								"GetStudentSchedule",
								{ userId: studentId },
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => afterPermanentBanSchedule.text())).toContain(
						"UserBannedError"
					)

					const unbanRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"unban-user",
								"UnbanUserAccount",
								{
									actorUserId: adminId,
									targetUserId: studentId
								},
								"session=admin"
							)
						)
					)
					expect(yield* Effect.promise(() => unbanRes.text())).toContain('"banned":false')

					const afterUnban = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"expired-after-unban",
								"CreateThread",
								{
									authorId: studentId,
									category: "general",
									title: "Đăng lại sau khi mở khóa",
									bodyMarkdown: "Đã được mở khóa.",
									createdAtEpochMs: 1_700_000_000_200
								},
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => afterUnban.text())).toContain('"_tag":"Success"')

					const afterUnbanSchedule = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"expired-after-unban-schedule",
								"GetStudentSchedule",
								{ userId: studentId },
								"session=student"
							)
						)
					)
					expect(yield* Effect.promise(() => afterUnbanSchedule.text())).toContain(
						'"_tag":"Success"'
					)
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)

	it.effect(
		"enforces active upstream bans across UnbanUserAccount, /api/profile/avatar, mutating /api/auth/* routes, and leaderboards while still allowing /api/auth/sign-out",
		() =>
			Effect.gen(function* () {
				const studentId = UserId.make("student-upstream-banned-1")
				const rpcBannedId = UserId.make("student-rpc-banned-2")
				const cleanStudentId = UserId.make("student-clean-3")
				const adminId = UserId.make("admin-strict-overlay-1")
				const upstreamBannedActor: AuthUserActor = {
					id: studentId,
					email: "upstream-banned@ahademy.vn",
					role: "user",
					banned: true,
					banReason: "Khóa từ PostgreSQL"
				}
				const rpcBannedActor: AuthUserActor = {
					id: rpcBannedId,
					email: "rpc-banned@ahademy.vn",
					role: "user",
					banned: false
				}
				const cleanActor: AuthUserActor = {
					id: cleanStudentId,
					email: "clean@ahademy.vn",
					role: "user",
					banned: false
				}
				const adminActor: AuthUserActor = {
					id: adminId,
					email: "admin-strict@ahademy.vn",
					role: "admin",
					banned: false
				}

				const worker = makeAhademyWorkerHandler({
					resolveSessionActor: (headers) => {
						const cookie = headers.get("cookie") ?? ""
						if (cookie.includes("session=admin")) {
							return Effect.succeed(Option.some(adminActor))
						}
						if (cookie.includes("session=upstream-banned")) {
							return Effect.succeed(Option.some(upstreamBannedActor))
						}
						if (cookie.includes("session=rpc-banned")) {
							return Effect.succeed(Option.some(rpcBannedActor))
						}
						if (cookie.includes("session=clean")) {
							return Effect.succeed(Option.some(cleanActor))
						}
						return Effect.succeed(Option.none())
					}
				})

				yield* Effect.gen(function* () {
					// 1. Even if an isolate-local UnbanUserAccount runs, active upstream ban stays enforced
					yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"unban-upstream-attempt",
								"UnbanUserAccount",
								{
									actorUserId: adminId,
									targetUserId: studentId
								},
								"session=admin"
							)
						)
					)
					const stillBannedRpc = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"upstream-still-banned",
								"GetStudentSchedule",
								{ userId: studentId },
								"session=upstream-banned"
							)
						)
					)
					expect(yield* Effect.promise(() => stillBannedRpc.text())).toContain(
						"UserBannedError"
					)

					// 2. Clean user & to-be-banned user submit an official exam
					const examId = ExamId.make("strict-lb-exam-1")
					const upsertRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"upsert-exam-lb",
								"UpsertMockExam",
								{
									actorUserId: adminId,
									exam: {
										examId,
										title: "Đề kiểm tra lọc bảng xếp hạng",
										stage: "high_school",
										gradeOrTrack: "12",
										subject: "math",
										durationSeconds: 900,
										hasOfficialAnswerKey: true,
										version: 1,
										questions: [
											{
												_tag: "MultipleChoiceQuestion",
												questionId: QuestionId.make("q-lb-1"),
												promptMarkdown: "$1+1=?$",
												options: ["1", "2", "3", "4"],
												correctOptionIndex: 1,
												explanationMarkdown: "2"
											}
										]
									}
								},
								"session=admin"
							)
						)
					)
					expect(yield* Effect.promise(() => upsertRes.text())).toContain(examId)

					for (const [tagPrefix, sessionCookie, uid] of [
						["clean", "session=clean", cleanStudentId],
						["banned", "session=rpc-banned", rpcBannedId]
					] as const) {
						const startRes = yield* Effect.promise(() =>
							worker.fetch(
								makeRpcRequest(
									`${tagPrefix}-start`,
									"StartExamAttempt",
									{
										userId: uid,
										examId,
										startedAtEpochMs: 1_700_000_000_000
									},
									sessionCookie
								)
							)
						)
						const startText = yield* Effect.promise(() => startRes.text())
						const match = /"attemptId":"([^"]+)"/.exec(startText)
						expect(match?.[1]).toBeDefined()
						const attemptId = match?.[1] ?? ""
						const submitRes = yield* Effect.promise(() =>
							worker.fetch(
								makeRpcRequest(
									`${tagPrefix}-submit`,
									"SubmitExamAttempt",
									{
										attemptId,
										submittedAtEpochMs: Date.now(),
										answers: [
											{
												_tag: "MultipleChoiceAnswer",
												questionId: QuestionId.make("q-lb-1"),
												selectedOptionIndex: 1
											}
										]
									},
									sessionCookie
								)
							)
						)
						expect(yield* Effect.promise(() => submitRes.text())).toContain(
							'"_tag":"Success"'
						)
					}

					// Ban rpcBannedId via RPC
					const banRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest(
								"ban-rpc-user",
								"BanUserAccount",
								{
									actorUserId: adminId,
									targetUserId: rpcBannedId,
									banReason: "Gian lận",
									hideUserContributions: true
								},
								"session=admin"
							)
						)
					)
					expect(yield* Effect.promise(() => banRes.text())).toContain('"banned":true')

					// Leaderboard should exclude rpcBannedId and keep cleanStudentId
					const lbRes = yield* Effect.promise(() =>
						worker.fetch(
							makeRpcRequest("get-lb-after-ban", "GetLeaderboard", { examId })
						)
					)
					const lbText = yield* Effect.promise(() => lbRes.text())
					expect(lbText).toContain(cleanStudentId)
					expect(lbText).not.toContain(rpcBannedId)

					// 3. RPC-banned user cannot hit /api/profile/avatar (403)
					const avatarRes = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/api/profile/avatar", {
								method: "DELETE",
								headers: {
									origin: "http://localhost:3001",
									cookie: "session=rpc-banned"
								}
							})
						)
					)
					expect(avatarRes.status).toBe(403)

					// 4. RPC-banned user cannot mutate account via /api/auth/update-user (403)
					const authUpdateRes = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/api/auth/update-user", {
								method: "POST",
								headers: {
									"content-type": "application/json",
									origin: "http://localhost:3001",
									cookie: "session=rpc-banned"
								},
								body: JSON.stringify({ name: "Hacker" })
							})
						)
					)
					expect(authUpdateRes.status).toBe(403)

					// 5. Banned user CAN still call /api/auth/sign-out (not blocked with 403 by ban guard)
					const signOutRes = yield* Effect.promise(() =>
						worker.fetch(
							new Request("http://localhost:3000/api/auth/sign-out", {
								method: "POST",
								headers: {
									"content-type": "application/json",
									origin: "http://localhost:3001",
									cookie: "session=rpc-banned"
								},
								body: "{}"
							})
						)
					)
					expect(signOutRes.status).not.toBe(403)
				}).pipe(Effect.ensuring(Effect.promise(() => worker.dispose())))
			})
	)
})
