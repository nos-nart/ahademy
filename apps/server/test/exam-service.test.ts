import {
	ConceptId,
	ExamAttemptId,
	ExamId,
	type MockExam,
	QuestionId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Option } from "effect"
import {
	ExamRpcHandlersLive,
	ExamRpcLive,
	ExamStore,
	makeInMemoryExamAndProgressLayer,
	makeRpcSessionAuthLayer,
	ProgressRpcHandlersLive,
	ProgressRpcLive,
	ProgressStore
} from "../src/index"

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

	it.effect("provides ExamRpcLive and ProgressRpcLive layer definitions", () =>
		Effect.sync(() => {
			expect(ExamRpcLive).toBe(ExamRpcHandlersLive)
			expect(ProgressRpcLive).toBe(ProgressRpcHandlersLive)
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
})
