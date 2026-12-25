import {
	makeInMemoryCurriculumIndexRepository,
	r2KeyForExamPack
} from "@ahademy/database"
import {
	ConceptId,
	ExamAttemptId,
	ExamId,
	ExamNotFoundError,
	MockExam as MockExamSchema,
	type MockExam,
	QuestionId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Deferred, Effect, Fiber, Layer, Option, Schema } from "effect"
import {
	ExamRpcHandlersLive,
	ExamStore,
	makeInMemoryExamAndProgressLayer,
	makeInMemoryR2Bucket,
	makeR2ContentPackReader,
	makeRpcSessionAuthLayer,
	ProgressRpcHandlersLive,
	ProgressStore
} from "../src/index"
import { createExamProgressMemoryState } from "../src/domains/exam/exam-attempt-state"
import { makeExamStoreService } from "../src/domains/exam/in-memory-exam-store"
import { makeProgressStoreService } from "../src/domains/progress/in-memory-progress-store"

const seedExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-chem-10"),
	title: "De kiem tra Hoa 10",
	stage: "high_school",
	gradeOrTrack: "10",
	subject: "chemistry",
	durationSeconds: 600,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Khoi luong mol cua Fe2O3 la:",
			options: ["160 g/mol", "100 g/mol", "56 g/mol", "80 g/mol"],
			correctOptionIndex: 0,
			explanationMarkdown: "2*56 + 3*16 = 160",
			conceptId: ConceptId.makeUnsafe("chem-10-mol-mass")
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("q-2"),
			promptMarkdown: "So mol cua 32g Fe2O3 la:",
			expectedNumericAnswer: 0.2,
			tolerance: 0.01,
			explanationMarkdown: "n = 32 / 160 = 0.2",
			conceptId: ConceptId.makeUnsafe("chem-10-stoichiometry")
		}
	]
}

describe("ExamStore and ProgressStore", () => {
	const studentId = UserId.makeUnsafe("student-1")

	it.effect(
		"scores valid exam submissions within grace window, records ConceptMastery, and computes leaderboard",
		() =>
			Effect.gen(function*() {
				const examStore = yield* ExamStore
				const progressStore = yield* ProgressStore

				const started = yield* examStore.startExamAttempt({
					userId: studentId,
					examId: seedExam.examId,
					startedAtEpochMs: 1_000_000
				})

				const review = yield* examStore.submitExamAttempt({
					attemptId: started.attempt.attemptId,
					submittedAtEpochMs: 1_000_000 + 620 * 1000,
					answers: [
						{
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						},
						{
							_tag: "ShortResponseAnswer",
							questionId: QuestionId.makeUnsafe("q-2"),
							rawText: "0,5"
						}
					]
				})

				expect(review.scoreSummary.totalScore).toBe(0.25)
				expect(review.scoreSummary.missedConceptIds).toEqual([
					ConceptId.makeUnsafe("chem-10-stoichiometry")
				])

				const mastery = yield* progressStore.listConceptMastery(studentId)
				expect(mastery).toHaveLength(2)

				const summary = yield* progressStore.getStudentProgressSummary(studentId)
				expect(summary.completedExamCount).toBe(1)
				expect(summary.masteredConceptCount).toBe(1)
				expect(summary.needsReviewConceptIds).toEqual([
					ConceptId.makeUnsafe("chem-10-stoichiometry")
				])

				const leaderboard = yield* progressStore.getLeaderboard(seedExam.examId)
				expect(leaderboard).toHaveLength(1)
				expect(leaderboard[0]?.bestScore).toBe(0.25)
			}).pipe(
				Effect.provide(makeInMemoryExamAndProgressLayer({ exams: [seedExam] }))
			)
	)

	it.effect(
		"rejects submissions past durationSeconds + 30s grace window with ExamTimeExpiredError",
		() =>
			Effect.gen(function*() {
				const examStore = yield* ExamStore
				const started = yield* examStore.startExamAttempt({
					userId: studentId,
					examId: seedExam.examId,
					startedAtEpochMs: 1_000_000
				})

				const error = yield* Effect.flip(
					examStore.submitExamAttempt({
						attemptId: started.attempt.attemptId,
						submittedAtEpochMs: 1_000_000 + 631 * 1000,
						answers: []
					})
				)

				expect(error._tag).toBe("ExamTimeExpiredError")
			}).pipe(
				Effect.provide(makeInMemoryExamAndProgressLayer({ exams: [seedExam] }))
			)
	)

	it.effect(
		"supports listMockExams filtering, saveExamCheckpoint, and getExamAttemptReview",
		() =>
			Effect.gen(function*() {
				const examStore = yield* ExamStore

				const allSummaries = yield* examStore.listMockExams({})
				expect(allSummaries).toHaveLength(1)
				expect(allSummaries[0]?.examId).toBe(seedExam.examId)

				const matched = yield* examStore.listMockExams({
					stage: "high_school",
					subject: "chemistry",
					gradeOrTrack: "10"
				})
				expect(matched).toHaveLength(1)

				const unmatched = yield* examStore.listMockExams({
					subject: "math"
				})
				expect(unmatched).toHaveLength(0)

				const started = yield* examStore.startExamAttempt({
					userId: studentId,
					examId: seedExam.examId,
					startedAtEpochMs: 1_000_000
				})

				const checkpoint = yield* examStore.saveExamCheckpoint({
					attemptId: started.attempt.attemptId,
					answers: [
						{
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						}
					]
				})
				expect(checkpoint.answers).toHaveLength(1)

				const preSubmitReviewErr = yield* Effect.flip(
					examStore.getExamAttemptReview(started.attempt.attemptId)
				)
				expect(preSubmitReviewErr._tag).toBe("ExamAttemptNotFoundError")

				yield* examStore.submitExamAttempt({
					attemptId: started.attempt.attemptId,
					submittedAtEpochMs: 1_060_000,
					answers: checkpoint.answers
				})

				const review = yield* examStore.getExamAttemptReview(
					started.attempt.attemptId
				)
				expect(review.attempt.answers).toHaveLength(1)
				expect(review.scoreSummary.totalScore).toBe(0.25)
			}).pipe(
				Effect.provide(makeInMemoryExamAndProgressLayer({ exams: [seedExam] }))
			)
	)

	it.effect(
		"returns ExamNotFoundError and ExamAttemptNotFoundError for missing entities",
		() =>
			Effect.gen(function*() {
				const examStore = yield* ExamStore
				const missingExamId = ExamId.makeUnsafe("unknown-exam")
				const missingAttemptId = ExamAttemptId.makeUnsafe("unknown-attempt")

				const startErr = yield* Effect.flip(
					examStore.startExamAttempt({
						userId: studentId,
						examId: missingExamId,
						startedAtEpochMs: 1_000_000
					})
				)
				expect(startErr._tag).toBe("ExamNotFoundError")

				const checkpointErr = yield* Effect.flip(
					examStore.saveExamCheckpoint({
						attemptId: missingAttemptId,
						answers: []
					})
				)
				expect(checkpointErr._tag).toBe("ExamAttemptNotFoundError")

				const submitErr = yield* Effect.flip(
					examStore.submitExamAttempt({
						attemptId: missingAttemptId,
						submittedAtEpochMs: 1_000_000,
						answers: []
					})
				)
				expect(submitErr._tag).toBe("ExamAttemptNotFoundError")

				const reviewErr = yield* Effect.flip(
					examStore.getExamAttemptReview(missingAttemptId)
				)
				expect(reviewErr._tag).toBe("ExamAttemptNotFoundError")
			}).pipe(
				Effect.provide(makeInMemoryExamAndProgressLayer({ exams: [seedExam] }))
			)
	)

	it.effect("provides ExamRpcHandlersLive and ProgressRpcHandlersLive layer definitions", () =>
		Effect.sync(() => {
			expect(ExamRpcHandlersLive).toBeDefined()
			expect(ProgressRpcHandlersLive).toBeDefined()
		}).pipe(
			Effect.provide(
				Layer.mergeAll(ExamRpcHandlersLive, ProgressRpcHandlersLive).pipe(
					Layer.provide(
						Layer.merge(
							makeInMemoryExamAndProgressLayer({ exams: [seedExam] }),
							makeRpcSessionAuthLayer(() => Effect.succeed(Option.none()))
						)
					)
				)
			)
		)
	)

	it.effect(
		"persists and deletes Studio custom flashcards and records Studio quiz attempts in ProgressStore",
		() =>
			Effect.gen(function* () {
				const progressStore = yield* ProgressStore
				const conceptId = ConceptId.makeUnsafe("chem-10-mol-mass")

				const savedCard = yield* progressStore.upsertStudioCustomFlashcard({
					cardId: "custom-card-1",
					userId: studentId,
					conceptId,
					category: "formula",
					frontMarkdown: "Công thức số mol $n$ từ khối lượng $m$?",
					backMarkdown: "$n = \\frac{m}{M}$",
					createdAtEpochMs: 1_710_000_000_000
				})
				expect(savedCard.cardId).toBe("custom-card-1")

				const listedCards = yield* progressStore.listStudioCustomFlashcards(
					studentId,
					conceptId
				)
				expect(listedCards).toHaveLength(1)
				expect(listedCards[0]?.frontMarkdown).toContain("Công thức số mol")

				const deleteResult = yield* progressStore.deleteStudioCustomFlashcard(
					studentId,
					"custom-card-1"
				)
				expect(deleteResult.deleted).toBe(true)

				const afterDelete = yield* progressStore.listStudioCustomFlashcards(
					studentId,
					conceptId
				)
				expect(afterDelete).toHaveLength(0)

				const attempt = yield* progressStore.recordStudioQuizAttempt({
					attemptId: "quiz-attempt-1",
					userId: studentId,
					conceptId,
					score: 8,
					totalQuestions: 10,
					completedAtEpochMs: 1_710_000_005_000
				})
				expect(attempt.score).toBe(8)

				const listedAttempts = yield* progressStore.listStudioQuizAttempts(
					studentId,
					conceptId
				)
				expect(listedAttempts).toHaveLength(1)
				expect(listedAttempts[0]?.totalQuestions).toBe(10)
			}).pipe(
				Effect.provide(makeInMemoryExamAndProgressLayer({ exams: [seedExam] }))
			)
	)

	it.effect(
		"rejects duplicate submissions with ExamAlreadySubmittedError, rejects negative elapsed time, isolates cross-user attempts, and shares ConceptMastery keys with ProgressStore",
		() =>
			Effect.gen(function*() {
				const examStore = yield* ExamStore
				const progressStore = yield* ProgressStore
				const otherStudentId = UserId.makeUnsafe("student-2")
				const sharedConceptId = ConceptId.makeUnsafe("chem-10-mol-mass")

				const started = yield* examStore.startExamAttempt({
					userId: studentId,
					examId: seedExam.examId,
					startedAtEpochMs: 2_000_000
				})
				expect(started.attempt.attemptId).toMatch(
					/^attempt-exam-chem-10-1-[0-9a-f]{8}$/
				)

				const crossUserCheckpoint = yield* Effect.flip(
					examStore.saveExamCheckpoint({
						attemptId: started.attempt.attemptId,
						answers: [],
						userId: otherStudentId
					})
				)
				expect(crossUserCheckpoint._tag).toBe("ExamAttemptNotFoundError")

				const negativeElapsed = yield* Effect.flip(
					examStore.submitExamAttempt({
						attemptId: started.attempt.attemptId,
						submittedAtEpochMs: 1_999_000,
						answers: [],
						userId: studentId
					})
				)
				expect(negativeElapsed._tag).toBe("ExamTimeExpiredError")

				yield* examStore.submitExamAttempt({
					attemptId: started.attempt.attemptId,
					submittedAtEpochMs: 2_000_000 + 120 * 1000,
					answers: [
						{
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						}
					],
					userId: studentId
				})

				const duplicateSubmit = yield* Effect.flip(
					examStore.submitExamAttempt({
						attemptId: started.attempt.attemptId,
						submittedAtEpochMs: 2_000_000 + 130 * 1000,
						answers: [],
						userId: studentId
					})
				)
				expect(duplicateSubmit._tag).toBe("ExamAlreadySubmittedError")

				const postSubmitCheckpoint = yield* Effect.flip(
					examStore.saveExamCheckpoint({
						attemptId: started.attempt.attemptId,
						answers: [],
						userId: studentId
					})
				)
				expect(postSubmitCheckpoint._tag).toBe("ExamAlreadySubmittedError")

				const crossUserReview = yield* Effect.flip(
					examStore.getExamAttemptReview(
						started.attempt.attemptId,
						otherStudentId
					)
				)
				expect(crossUserReview._tag).toBe("ExamAttemptNotFoundError")

				yield* progressStore.recordStudioQuizAttempt({
					attemptId: "quiz-shared-key-1",
					userId: studentId,
					conceptId: sharedConceptId,
					score: 5,
					totalQuestions: 5,
					completedAtEpochMs: 2_500_000
				})

				const mastery = yield* progressStore.listConceptMastery(studentId)
				const molMassRecords = mastery.filter(
					(item) => item.conceptId === sharedConceptId
				)
				expect(molMassRecords).toHaveLength(1)
				expect(molMassRecords[0]?.attemptsCount).toBe(2)
				expect(molMassRecords[0]?.correctCount).toBe(2)
			}).pipe(
				Effect.provide(makeInMemoryExamAndProgressLayer({ exams: [seedExam] }))
			)
	)

	it.effect(
		"hydrates cold-start ExamStore reads, attempts, submissions, and reviews from DB index + R2 pack storage",
		() => {
			const encodedExam = Schema.encodeSync(Schema.fromJsonString(MockExamSchema))(
				seedExam
			)
			const r2Reader = makeR2ContentPackReader(
				makeInMemoryR2Bucket({
					[r2KeyForExamPack(seedExam.examId, seedExam.version)]: encodedExam
				})
			)
			const indexRepo = makeInMemoryCurriculumIndexRepository({
				exams: [
					{
						examId: seedExam.examId,
						stage: seedExam.stage,
						gradeOrTrack: seedExam.gradeOrTrack,
						subject: seedExam.subject,
						examCategory: "mock_exam",
						title: seedExam.title,
						durationSeconds: seedExam.durationSeconds,
						r2Key: r2KeyForExamPack(seedExam.examId, seedExam.version),
						version: seedExam.version,
						updatedAt: new Date("2026-11-29T00:00:00.000Z")
					}
				]
			})
			return Effect.gen(function*() {
				const examStore = yield* ExamStore
				const listed = yield* examStore.listMockExams({ subject: "chemistry" })
				expect(listed).toHaveLength(1)
				expect(listed[0]?.questionCount).toBe(seedExam.questions.length)

				const listedPacks = yield* examStore.listMockExamPacks({ subject: "chemistry" })
				expect(listedPacks).toHaveLength(1)
				expect(listedPacks[0]?.examId).toBe(seedExam.examId)
				expect(listedPacks[0]?.questions).toHaveLength(seedExam.questions.length)

				const started = yield* examStore.startExamAttempt({
					userId: studentId,
					examId: seedExam.examId,
					startedAtEpochMs: 5_000_000
				})
				expect(started.exam.title).toBe(seedExam.title)

				const submitted = yield* examStore.submitExamAttempt({
					attemptId: started.attempt.attemptId,
					submittedAtEpochMs: 5_060_000,
					answers: [
						{
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						}
					],
					userId: studentId
				})
				expect(submitted.scoreSummary.correctQuestionCount).toBe(1)

				const review = yield* examStore.getExamAttemptReview(
					started.attempt.attemptId,
					studentId
				)
				expect(review.exam.examId).toBe(seedExam.examId)
			}).pipe(
				Effect.provide(
					makeInMemoryExamAndProgressLayer({
						indexRepo,
						r2Reader
					})
				)
			)
		}
	)

	it.effect(
		"normalizes getStudentProgressSummary averageScore out of 10 and excludes unkeyed exam attempts",
		() => {
			const unkeyedExam: MockExam = {
				...seedExam,
				examId: ExamId.makeUnsafe("exam-chem-unkeyed"),
				hasOfficialAnswerKey: false
			}
			const normStudentId = UserId.makeUnsafe("student-normalized")
			return Effect.gen(function*() {
				const examStore = yield* ExamStore
				const progressStore = yield* ProgressStore

				const keyedStart = yield* examStore.startExamAttempt({
					userId: normStudentId,
					examId: seedExam.examId,
					startedAtEpochMs: 1_000_000
				})
				const keyedSubmit = yield* examStore.submitExamAttempt({
					attemptId: keyedStart.attempt.attemptId,
					submittedAtEpochMs: 1_060_000,
					userId: normStudentId,
					answers: [
						{
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						}
					]
				})

				const unkeyedStart = yield* examStore.startExamAttempt({
					userId: normStudentId,
					examId: unkeyedExam.examId,
					startedAtEpochMs: 1_100_000
				})
				yield* examStore.submitExamAttempt({
					attemptId: unkeyedStart.attempt.attemptId,
					submittedAtEpochMs: 1_160_000,
					userId: normStudentId,
					answers: []
				})

				const summary = yield* progressStore.getStudentProgressSummary(normStudentId)
				const expectedOutOf10 = Number(
					(
						(keyedSubmit.scoreSummary.totalScore /
							keyedSubmit.scoreSummary.maxScore) *
						10
					).toFixed(2)
				)
				expect(summary.completedExamCount).toBe(1)
				expect(summary.averageScore).toBe(expectedOutOf10)
			}).pipe(
				Effect.provide(
					makeInMemoryExamAndProgressLayer({ exams: [seedExam, unkeyedExam] })
				)
			)
		}
	)

	it.effect(
		"enforces atomic submitExamAttempt scoring under concurrent submissions and refreshes cached exams when DB/R2 bumps version",
		() =>
			Effect.gen(function* () {
				const v1Exam: MockExam = seedExam
				const v2Exam: MockExam = {
					...seedExam,
					version: 2,
					title: "De kiem tra Hoa 10 (Phien ban v2)"
				}
				const r2Bucket = makeInMemoryR2Bucket({
					[r2KeyForExamPack(v1Exam.examId, 1)]: Schema.encodeSync(
						Schema.fromJsonString(MockExamSchema)
					)(v1Exam)
				})
				const baseR2Reader = makeR2ContentPackReader(r2Bucket)
				const r2Reader = {
					...baseR2Reader,
					readExamPack: (examId: ExamId, version: number) =>
						Effect.yieldNow.pipe(
							Effect.andThen(baseR2Reader.readExamPack(examId, version))
						)
				}
				const indexRepo = makeInMemoryCurriculumIndexRepository({
					exams: [
						{
							examId: v1Exam.examId,
							stage: v1Exam.stage,
							gradeOrTrack: v1Exam.gradeOrTrack,
							subject: v1Exam.subject,
							examCategory: "mock_exam",
							title: v1Exam.title,
							durationSeconds: v1Exam.durationSeconds,
							r2Key: r2KeyForExamPack(v1Exam.examId, 1),
							version: 1,
							updatedAt: new Date("2026-11-29T00:00:00.000Z")
						}
					]
				})

				const layer = makeInMemoryExamAndProgressLayer({
					indexRepo,
					r2Reader
				})

				yield* Effect.gen(function* () {
					const examStore = yield* ExamStore
					const progressStore = yield* ProgressStore

					// Start attempt (caches v1Exam in ExamStore memory)
					const started = yield* examStore.startExamAttempt({
						userId: studentId,
						examId: v1Exam.examId,
						startedAtEpochMs: 1_000_000
					})
					expect(started.exam.version).toBe(1)

					// Bump DB + R2 to v2 (simulating AdminStore publish without shared Map)
					yield* r2Reader.writeExamPack(v2Exam)
					yield* indexRepo.upsertExamIndexRow({
						examId: v2Exam.examId,
						stage: v2Exam.stage,
						gradeOrTrack: v2Exam.gradeOrTrack,
						subject: v2Exam.subject,
						examCategory: "mock_exam",
						title: v2Exam.title,
						durationSeconds: v2Exam.durationSeconds,
						r2Key: r2KeyForExamPack(v2Exam.examId, 2),
						version: 2,
						updatedAt: new Date("2026-11-30T00:00:00.000Z")
					})

					// Concurrent submitExamAttempt on the same attemptId (resolveExamById yields on R2 read)
					const submitPayload = {
						attemptId: started.attempt.attemptId,
						submittedAtEpochMs: 1_060_000,
						userId: studentId,
						answers: [
							{
								_tag: "MultipleChoiceAnswer" as const,
								questionId: QuestionId.makeUnsafe("q-1"),
								selectedOptionIndex: 0 as const
							}
						]
					}
					const results = yield* Effect.all(
						[
							Effect.result(examStore.submitExamAttempt(submitPayload)),
							Effect.result(examStore.submitExamAttempt(submitPayload))
						],
						{ concurrency: "unbounded" }
					)
					const successes = results.filter((r) => r._tag === "Success")
					const failures = results.filter((r) => r._tag === "Failure")
					expect(successes).toHaveLength(1)
					expect(failures).toHaveLength(1)
					if (failures[0]?._tag === "Failure") {
						expect(failures[0].failure._tag).toBe("ExamAlreadySubmittedError")
					}

					const mastery = yield* progressStore.listConceptMastery(studentId)
					expect(mastery).toHaveLength(2)
					expect(mastery.every((m) => m.attemptsCount === 1)).toBe(true)

					const listed = yield* examStore.listMockExams({})
					expect(listed[0]?.version).toBe(2)
					expect(listed[0]?.title).toBe(v2Exam.title)

					const nextAttempt = yield* examStore.startExamAttempt({
						userId: studentId,
						examId: v2Exam.examId,
						startedAtEpochMs: 2_000_000
					})
					expect(nextAttempt.exam.version).toBe(2)
					expect(nextAttempt.exam.title).toBe(v2Exam.title)
				}).pipe(Effect.provide(layer))
			})
	)

	it.effect(
		"returns empty leaderboard for exams with hasOfficialAnswerKey: false while ranking hasOfficialAnswerKey: true exams",
		() => {
			const keyedExam: MockExam = {
				...seedExam,
				examId: ExamId.makeUnsafe("exam-chem-keyed-leaderboard"),
				hasOfficialAnswerKey: true
			}
			const unkeyedExam: MockExam = {
				...seedExam,
				examId: ExamId.makeUnsafe("exam-chem-unkeyed-leaderboard"),
				hasOfficialAnswerKey: false
			}
			const secondStudentId = UserId.makeUnsafe("student-2")
			return Effect.gen(function* () {
				const examStore = yield* ExamStore
				const progressStore = yield* ProgressStore

				const keyedStart1 = yield* examStore.startExamAttempt({
					userId: studentId,
					examId: keyedExam.examId,
					startedAtEpochMs: 1_000_000
				})
				yield* examStore.submitExamAttempt({
					attemptId: keyedStart1.attempt.attemptId,
					submittedAtEpochMs: 1_060_000,
					userId: studentId,
					answers: [
						{
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						}
					]
				})

				const keyedStart2 = yield* examStore.startExamAttempt({
					userId: secondStudentId,
					examId: keyedExam.examId,
					startedAtEpochMs: 1_000_000
				})
				yield* examStore.submitExamAttempt({
					attemptId: keyedStart2.attempt.attemptId,
					submittedAtEpochMs: 1_030_000,
					userId: secondStudentId,
					answers: [
						{
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						},
						{
							_tag: "ShortResponseAnswer",
							questionId: QuestionId.makeUnsafe("q-2"),
							rawText: "0.2"
						}
					]
				})

				const unkeyedStart1 = yield* examStore.startExamAttempt({
					userId: studentId,
					examId: unkeyedExam.examId,
					startedAtEpochMs: 2_000_000
				})
				yield* examStore.submitExamAttempt({
					attemptId: unkeyedStart1.attempt.attemptId,
					submittedAtEpochMs: 2_030_000,
					userId: studentId,
					answers: [
						{
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						}
					]
				})

				const unkeyedLeaderboard = yield* progressStore.getLeaderboard(unkeyedExam.examId)
				expect(unkeyedLeaderboard).toEqual([])

				const keyedLeaderboard = yield* progressStore.getLeaderboard(keyedExam.examId)
				expect(keyedLeaderboard).toHaveLength(2)
				expect(keyedLeaderboard[0]?.userId).toBe(secondStudentId)
				expect(keyedLeaderboard[0]?.rank).toBe(1)
				expect(keyedLeaderboard[1]?.userId).toBe(studentId)
				expect(keyedLeaderboard[1]?.rank).toBe(2)
			}).pipe(
				Effect.provide(
					makeInMemoryExamAndProgressLayer({ exams: [keyedExam, unkeyedExam] })
				)
			)
		}
	)

	it.effect(
		"refreshes cached MockExam on same-version re-publish with newer updatedAt in resolveExamById and listMockExams",
		() =>
			Effect.gen(function*() {
				const v1Initial: MockExam = {
					...seedExam,
					version: 1,
					title: "De thi v1 ban dau"
				}
				const v1Republished: MockExam = {
					...seedExam,
					version: 1,
					title: "De thi v1 da cap nhat"
				}
				const r2Bucket = makeInMemoryR2Bucket({
					[r2KeyForExamPack(v1Initial.examId, 1)]: Schema.encodeSync(
						Schema.fromJsonString(MockExamSchema)
					)(v1Initial)
				})
				const r2Reader = makeR2ContentPackReader(r2Bucket)
				const indexRepo = makeInMemoryCurriculumIndexRepository({
					exams: [
						{
							examId: v1Initial.examId,
							stage: v1Initial.stage,
							gradeOrTrack: v1Initial.gradeOrTrack,
							subject: v1Initial.subject,
							examCategory: "mock_exam",
							title: v1Initial.title,
							durationSeconds: v1Initial.durationSeconds,
							r2Key: r2KeyForExamPack(v1Initial.examId, 1),
							version: 1,
							updatedAt: new Date("2026-11-29T00:00:00.000Z")
						}
					]
				})

				const layer = makeInMemoryExamAndProgressLayer({
					indexRepo,
					r2Reader
				})

				yield* Effect.gen(function*() {
					const examStore = yield* ExamStore
					const firstAttempt = yield* examStore.startExamAttempt({
						userId: studentId,
						examId: v1Initial.examId,
						startedAtEpochMs: 1_000_000
					})
					expect(firstAttempt.exam.title).toBe("De thi v1 ban dau")

					yield* r2Reader.writeExamPack(v1Republished)
					yield* indexRepo.upsertExamIndexRow({
						examId: v1Republished.examId,
						stage: v1Republished.stage,
						gradeOrTrack: v1Republished.gradeOrTrack,
						subject: v1Republished.subject,
						examCategory: "mock_exam",
						title: v1Republished.title,
						durationSeconds: v1Republished.durationSeconds,
						r2Key: r2KeyForExamPack(v1Republished.examId, 1),
						version: 1,
						updatedAt: new Date("2026-11-30T00:00:00.000Z")
					})

					const listed = yield* examStore.listMockExams({})
					expect(listed[0]?.title).toBe("De thi v1 da cap nhat")

					const secondAttempt = yield* examStore.startExamAttempt({
						userId: studentId,
						examId: v1Initial.examId,
						startedAtEpochMs: 2_000_000
					})
					expect(secondAttempt.exam.title).toBe("De thi v1 da cap nhat")
				}).pipe(Effect.provide(layer))
			})
	)

	it.effect(
		"clamps scores to [0, 10], ignores non-finite values, skips 0-attempt mastery in needsReviewConceptIds, and counts passing partial Studio quiz scores",
		() =>
			Effect.gen(function*() {
				const state = createExamProgressMemoryState({ exams: [seedExam] })
				const progressStore = makeProgressStoreService(state)
				const examStore = makeExamStoreService(state)
				const unattemptedConcept = ConceptId.makeUnsafe("concept-zero-attempts")
				const partialPassConcept = ConceptId.makeUnsafe("concept-partial-pass")
				const partialFailConcept = ConceptId.makeUnsafe("concept-partial-fail")

				state.masteryByKey.set(`${studentId}::${unattemptedConcept}`, {
					userId: studentId,
					conceptId: unattemptedConcept,
					attemptsCount: 0,
					correctCount: 0,
					lastFailedNodeId: undefined,
					updatedAtEpochMs: 1_000_000
				})

				state.attemptsById.set(ExamAttemptId.makeUnsafe("att-overflow"), {
					attemptId: ExamAttemptId.makeUnsafe("att-overflow"),
					userId: studentId,
					examId: seedExam.examId,
					startedAtEpochMs: 1_000_000,
					submittedAtEpochMs: 1_010_000,
					answers: [],
					scoreSummary: {
						totalScore: 25,
						maxScore: 10,
						correctQuestionCount: 2,
						details: [],
						missedQuestionIds: [],
						missedConceptIds: []
					}
				})
				state.attemptsById.set(ExamAttemptId.makeUnsafe("att-nan"), {
					attemptId: ExamAttemptId.makeUnsafe("att-nan"),
					userId: studentId,
					examId: seedExam.examId,
					startedAtEpochMs: 1_000_000,
					submittedAtEpochMs: 1_010_000,
					answers: [],
					scoreSummary: {
						totalScore: Number.NaN,
						maxScore: 10,
						correctQuestionCount: 0,
						details: [],
						missedQuestionIds: [],
						missedConceptIds: []
					}
				})

				yield* progressStore.recordStudioQuizAttempt({
					attemptId: "quiz-partial-pass",
					userId: studentId,
					conceptId: partialPassConcept,
					score: 8,
					totalQuestions: 10,
					completedAtEpochMs: 2_000_000
				})
				yield* progressStore.recordStudioQuizAttempt({
					attemptId: "quiz-partial-fail",
					userId: studentId,
					conceptId: partialFailConcept,
					score: 3,
					totalQuestions: 10,
					completedAtEpochMs: 2_001_000
				})

				const summary = yield* progressStore.getStudentProgressSummary(studentId)
				expect(summary.completedExamCount).toBe(2)
				expect(summary.averageScore).toBe(5)
				expect(summary.masteredConceptCount).toBe(1)
				expect(summary.needsReviewConceptIds).toEqual([partialFailConcept])
				expect(summary.needsReviewConceptIds).not.toContain(unattemptedConcept)
				expect(examStore).toBeDefined()
			})
	)

	it.effect(
		"replaces a stale cached v1 exam summary with a newer v2 index fallback summary when R2 read fails",
		() =>
			Effect.gen(function* () {
				const indexRepo = makeInMemoryCurriculumIndexRepository()
				const r2Bucket = makeInMemoryR2Bucket()
				const r2Reader = makeR2ContentPackReader(r2Bucket)
				const state = createExamProgressMemoryState({
					exams: [seedExam],
					indexRepo,
					r2Reader
				})
				yield* indexRepo.upsertExamIndexRow({
					examId: seedExam.examId,
					title: "De kiem tra Hoa 10 (v2)",
					stage: seedExam.stage,
					gradeOrTrack: seedExam.gradeOrTrack,
					subject: seedExam.subject,
					examCategory: "mock_exam",
					durationSeconds: seedExam.durationSeconds,
					version: 2,
					r2Key: r2KeyForExamPack(seedExam.examId, 2),
					updatedAt: new Date(1_710_000_000_000)
				})

				const examStore = makeExamStoreService(state)
				const listed = yield* examStore.listMockExams({})
				const match = listed.find((item) => item.examId === seedExam.examId)
				expect(match?.version).toBe(2)
				expect(match?.title).toBe("De kiem tra Hoa 10 (v2)")
			})
	)

	it.effect(
		"prevents a slower v1 R2 exam fetch from rolling back a newer v2 exam already written into state.examsById",
		() =>
			Effect.gen(function* () {
				const indexRepo = makeInMemoryCurriculumIndexRepository()
				const r2Bucket = makeInMemoryR2Bucket()
				const baseReader = makeR2ContentPackReader(r2Bucket)
				const v1Exam: MockExam = { ...seedExam, version: 1, title: "Exam v1" }
				const v2Exam: MockExam = { ...seedExam, version: 2, title: "Exam v2" }
				yield* baseReader.writeExamPack(v1Exam)
				yield* indexRepo.upsertExamIndexRow({
					examId: seedExam.examId,
					title: v1Exam.title,
					stage: v1Exam.stage,
					gradeOrTrack: v1Exam.gradeOrTrack,
					subject: v1Exam.subject,
					examCategory: "mock_exam",
					durationSeconds: v1Exam.durationSeconds,
					version: 1,
					r2Key: r2KeyForExamPack(seedExam.examId, 1),
					updatedAt: new Date(1_710_000_000_000)
				})
				const state = createExamProgressMemoryState({
					exams: [],
					indexRepo,
					r2Reader: {
						...baseReader,
						readExamPack: (examId, version) =>
							baseReader.readExamPack(examId, version).pipe(
								Effect.tap(() =>
									Effect.sync(() => {
										state.examsById.set(seedExam.examId, v2Exam)
									})
								)
							)
					}
				})
				const examStore = makeExamStoreService(state)
				const started = yield* examStore.startExamAttempt({
					userId: studentId,
					examId: seedExam.examId,
					startedAtEpochMs: 1_000_000
				})
				expect(started.exam.version).toBe(2)
				expect(state.examsById.get(seedExam.examId)?.version).toBe(2)
			})
	)

	it.effect(
		"rejects expired saveExamCheckpoint, pins attempt exam version across mid-exam v2 edits, and evicts deleted exams from cache",
		() =>
			Effect.gen(function* () {
				const v1Exam: MockExam = { ...seedExam, version: 1, title: "Exam v1" }
				const v2Exam: MockExam = { ...seedExam, version: 2, title: "Exam v2" }
				const indexRepo = makeInMemoryCurriculumIndexRepository()
				const r2Bucket = makeInMemoryR2Bucket()
				const r2Reader = makeR2ContentPackReader(r2Bucket)
				yield* r2Reader.writeExamPack(v1Exam)
				yield* indexRepo.upsertExamWithQuestions(
					{
						examId: v1Exam.examId,
						title: v1Exam.title,
						stage: v1Exam.stage,
						gradeOrTrack: v1Exam.gradeOrTrack,
						subject: v1Exam.subject,
						examCategory: "mock_exam",
						durationSeconds: v1Exam.durationSeconds,
						version: 1,
						r2Key: r2KeyForExamPack(v1Exam.examId, 1),
						updatedAt: new Date(1_710_000_000_000)
					},
					[]
				)
				const state = createExamProgressMemoryState({
					exams: [],
					indexRepo,
					r2Reader
				})
				const examStore = makeExamStoreService(state)

				const started = yield* examStore.startExamAttempt({
					userId: studentId,
					examId: v1Exam.examId,
					startedAtEpochMs: 1_000_000
				})

				// Post-expiry checkpoint fails with ExamTimeExpiredError
				const expiredCheckpointErr = yield* Effect.flip(
					examStore.saveExamCheckpoint({
						attemptId: started.attempt.attemptId,
						answers: [],
						savedAtEpochMs: 1_000_000 + (v1Exam.durationSeconds + 31) * 1000,
						userId: studentId
					})
				)
				expect(expiredCheckpointErr._tag).toBe("ExamTimeExpiredError")

				// Admin publishes v2 while attempt is in progress
				yield* r2Reader.writeExamPack(v2Exam)
				yield* indexRepo.upsertExamWithQuestions(
					{
						examId: v2Exam.examId,
						title: v2Exam.title,
						stage: v2Exam.stage,
						gradeOrTrack: v2Exam.gradeOrTrack,
						subject: v2Exam.subject,
						examCategory: "mock_exam",
						durationSeconds: v2Exam.durationSeconds,
						version: 2,
						r2Key: r2KeyForExamPack(v2Exam.examId, 2),
						updatedAt: new Date(1_710_000_060_000)
					},
					[]
				)

				// Submit and review keep the pinned v1 exam snapshot
				const submitted = yield* examStore.submitExamAttempt({
					attemptId: started.attempt.attemptId,
					submittedAtEpochMs: 1_060_000,
					answers: [
						{
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						}
					],
					userId: studentId
				})
				expect(submitted.exam.version).toBe(1)

				const review = yield* examStore.getExamAttemptReview(
					started.attempt.attemptId,
					studentId
				)
				expect(review.exam.version).toBe(1)

				// Deleting exam from DB evicts it from listMockExams cache
				yield* indexRepo.deleteExamIndexRow(v1Exam.examId)
				const listedAfterDelete = yield* examStore.listMockExams({})
				expect(listedAfterDelete).toEqual([])
				expect(state.examsById.has(v1Exam.examId)).toBe(false)
			})
	)

	it.effect(
		"ProgressStore never leaks unkeyed (hasOfficialAnswerKey: false) attempts into leaderboard or summary after exam upgrade",
		() =>
			Effect.gen(function* () {
				const examId = ExamId.makeUnsafe("exam-unkeyed-leak-guard")
				const qId = QuestionId.makeUnsafe("q-unkeyed-1")
				const studentId = UserId.makeUnsafe("student-unkeyed")
				const unkeyedExam: MockExam = {
					examId,
					title: "Unkeyed v1",
					stage: "high_school",
					gradeOrTrack: "12",
					subject: "math",
					durationSeconds: 600,
					version: 1,
					hasOfficialAnswerKey: false,
					questions: [
						{
							_tag: "MultipleChoiceQuestion",
							questionId: qId,
							promptMarkdown: "1+1?",
							options: ["2", "3", "4", "5"],
							correctOptionIndex: 0,
							explanationMarkdown: ""
						}
					]
				}
				const sharedExamsMap = new Map([[examId, unkeyedExam]])
				const layer = makeInMemoryExamAndProgressLayer({ sharedExamsMap })

				const out = yield* Effect.gen(function* () {
					const examStore = yield* ExamStore
					const progressStore = yield* ProgressStore
					const started = yield* examStore.startExamAttempt({
						userId: studentId,
						examId,
						startedAtEpochMs: 1_000_000
					})
					yield* examStore.submitExamAttempt({
						attemptId: started.attempt.attemptId,
						userId: studentId,
						submittedAtEpochMs: 1_060_000,
						answers: [
							{
								_tag: "MultipleChoiceAnswer",
								questionId: qId,
								selectedOptionIndex: 0
							}
						]
					})
					sharedExamsMap.set(examId, {
						...unkeyedExam,
						version: 2,
						hasOfficialAnswerKey: true
					})
					const lb = yield* progressStore.getLeaderboard(examId)
					const summary = yield* progressStore.getStudentProgressSummary(studentId)
					return { lbLen: lb.length, completed: summary.completedExamCount }
				}).pipe(Effect.provide(layer))

				expect(out).toEqual({ lbLen: 0, completed: 0 })
			})
	)

	it.effect(
		"distinguishes fallback eviction from admin deletion, prefers higher version on same-millisecond updates, and protects valid same-version cache from degraded fallback",
		() =>
			Effect.gen(function* () {
				// 1. Transient Fallback eviction in listMockExams must not cause concurrent startExamAttempt to fail ExamNotFoundError
				const evictExamId = ExamId.makeUnsafe("exam-evict-not-delete")
				const v1: MockExam = { ...seedExam, examId: evictExamId, version: 1, title: "Evict V1" }
				const v2: MockExam = { ...seedExam, examId: evictExamId, version: 2, title: "Evict V2" }
				const r2Started = Deferred.makeUnsafe<void>()
				const r2Gate = Deferred.makeUnsafe<void>()
				const evictIndex = makeInMemoryCurriculumIndexRepository()
				yield* evictIndex.upsertExamIndexRow({
					examId: evictExamId,
					title: v2.title,
					stage: v2.stage,
					gradeOrTrack: v2.gradeOrTrack,
					subject: v2.subject,
					examCategory: "mock_exam",
					durationSeconds: v2.durationSeconds,
					version: 2,
					r2Key: r2KeyForExamPack(evictExamId, 2),
					updatedAt: new Date(200)
				})
				let readCalls = 0
				const evictState = createExamProgressMemoryState({
					exams: [v1],
					indexRepo: evictIndex,
					r2Reader: {
						...makeR2ContentPackReader(makeInMemoryR2Bucket()),
						readExamPack: () => {
							readCalls += 1
							if (readCalls === 1) {
								return Deferred.succeed(r2Started, undefined).pipe(
									Effect.andThen(Deferred.await(r2Gate)),
									Effect.as(v2)
								)
							}
							return Effect.fail(new ExamNotFoundError({ examId: evictExamId }))
						}
					}
				})
				evictState.sharedExamUpdatedAtById?.set(evictExamId, 100)
				const evictStore = makeExamStoreService(evictState)
				const attemptFiber = yield* Effect.forkChild(
					evictStore.startExamAttempt({
						examId: evictExamId,
						userId: studentId,
						startedAtEpochMs: 1_000_000
					})
				)
				yield* Deferred.await(r2Started)
				yield* evictStore.listMockExams({})
				yield* Deferred.succeed(r2Gate, undefined)
				const startedAttempt = yield* Fiber.join(attemptFiber)
				expect(startedAttempt.exam.version).toBe(2)

				// 2. Same-millisecond version 2 dominates version 1 in resolveExamById
				const sameMsId = ExamId.makeUnsafe("exam-same-ms-ver")
				const sameMsV1: MockExam = { ...seedExam, examId: sameMsId, version: 1, title: "SameMs V1" }
				const sameMsV2: MockExam = { ...seedExam, examId: sameMsId, version: 2, title: "SameMs V2" }
				const v1Start = Deferred.makeUnsafe<void>()
				const v2Start = Deferred.makeUnsafe<void>()
				const v1Gate = Deferred.makeUnsafe<void>()
				const v2Gate = Deferred.makeUnsafe<void>()
				const sameMsIndex = makeInMemoryCurriculumIndexRepository()
				yield* sameMsIndex.upsertExamIndexRow({
					examId: sameMsId,
					title: sameMsV1.title,
					stage: sameMsV1.stage,
					gradeOrTrack: sameMsV1.gradeOrTrack,
					subject: sameMsV1.subject,
					examCategory: "mock_exam",
					durationSeconds: sameMsV1.durationSeconds,
					version: 1,
					r2Key: r2KeyForExamPack(sameMsId, 1),
					updatedAt: new Date(1000)
				})
				const sameMsState = createExamProgressMemoryState({
					exams: [],
					indexRepo: sameMsIndex,
					r2Reader: {
						...makeR2ContentPackReader(makeInMemoryR2Bucket()),
						readExamPack: (_id, ver) =>
							ver === 1
								? Deferred.succeed(v1Start, undefined).pipe(
										Effect.andThen(Deferred.await(v1Gate)),
										Effect.as(sameMsV1)
									)
								: Deferred.succeed(v2Start, undefined).pipe(
										Effect.andThen(Deferred.await(v2Gate)),
										Effect.as(sameMsV2)
									)
					}
				})
				const sameMsStore = makeExamStoreService(sameMsState)
				const f1 = yield* Effect.forkChild(
					sameMsStore.startExamAttempt({
						examId: sameMsId,
						userId: studentId,
						startedAtEpochMs: 1_000_000
					})
				)
				yield* Deferred.await(v1Start)
				yield* sameMsIndex.upsertExamIndexRow({
					examId: sameMsId,
					title: sameMsV2.title,
					stage: sameMsV2.stage,
					gradeOrTrack: sameMsV2.gradeOrTrack,
					subject: sameMsV2.subject,
					examCategory: "mock_exam",
					durationSeconds: sameMsV2.durationSeconds,
					version: 2,
					r2Key: r2KeyForExamPack(sameMsId, 2),
					updatedAt: new Date(1000)
				})
				const f2 = yield* Effect.forkChild(
					sameMsStore.startExamAttempt({
						examId: sameMsId,
						userId: UserId.makeUnsafe("student-same-ms-2"),
						startedAtEpochMs: 1_000_000
					})
				)
				yield* Deferred.await(v2Start)
				yield* Deferred.succeed(v1Gate, undefined)
				yield* Fiber.join(f1)
				yield* Deferred.succeed(v2Gate, undefined)
				const r2 = yield* Fiber.join(f2)
				expect(r2.exam.version).toBe(2)
				expect(sameMsState.examsById.get(sameMsId)?.version).toBe(2)

				// 3. listMockExams degraded fallback must not overwrite a valid cached same-version exam with questionCount: 0
				const fallbackId = ExamId.makeUnsafe("exam-fallback-q0-guard")
				const validV1: MockExam = { ...seedExam, examId: fallbackId, version: 1, title: "Fresh V1" }
				const fbIndex = makeInMemoryCurriculumIndexRepository()
				yield* fbIndex.upsertExamIndexRow({
					examId: fallbackId,
					title: "Old V1",
					stage: validV1.stage,
					gradeOrTrack: validV1.gradeOrTrack,
					subject: validV1.subject,
					examCategory: "mock_exam",
					durationSeconds: validV1.durationSeconds,
					version: 1,
					r2Key: r2KeyForExamPack(fallbackId, 1),
					updatedAt: new Date(100)
				})
				const fbState = createExamProgressMemoryState({
					exams: [],
					indexRepo: fbIndex,
					r2Reader: {
						...makeR2ContentPackReader(makeInMemoryR2Bucket()),
						readExamPack: () => {
							fbState.examsById.set(fallbackId, validV1)
							fbState.sharedExamUpdatedAtById?.set(fallbackId, 200)
							return Effect.fail(new ExamNotFoundError({ examId: fallbackId }))
						}
					}
				})
				const fbStore = makeExamStoreService(fbState)
				const summaries = yield* fbStore.listMockExams({})
				const summary = summaries.find((s) => s.examId === fallbackId)
				expect(summary?.title).toBe("Fresh V1")
				expect(summary?.questionCount).toBe(validV1.questions.length)
			})
	)
})
