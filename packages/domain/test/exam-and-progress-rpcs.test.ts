import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	BackwardNodeId,
	ConceptId,
	ConceptMasteryRecord,
	EducationStage,
	ExamAttemptId,
	ExamAttemptRecord,
	ExamAttemptReview,
	ExamId,
	ExamRpcs,
	LeaderboardEntry,
	ProgressRpcs,
	QuestionId,
	StudentProgressSummary,
	Subject,
	UserId
} from "../src/index"

describe("ExamRpcs and ProgressRpcs contracts", () => {
	it.effect("registers all Phase 2 exam and progress RPC procedures", () =>
		Effect.sync(() => {
			expect(ExamRpcs.requests.has("ListMockExams")).toBe(true)
			expect(ExamRpcs.requests.has("ListMockExamPacks")).toBe(true)
			expect(ExamRpcs.requests.has("StartExamAttempt")).toBe(true)
			expect(ExamRpcs.requests.has("SaveExamCheckpoint")).toBe(true)
			expect(ExamRpcs.requests.has("SubmitExamAttempt")).toBe(true)
			expect(ExamRpcs.requests.has("GetExamAttemptReview")).toBe(true)

			expect(ProgressRpcs.requests.has("GetStudentProgressSummary")).toBe(true)
			expect(ProgressRpcs.requests.has("ListConceptMastery")).toBe(true)
			expect(ProgressRpcs.requests.has("GetLeaderboard")).toBe(true)
		})
	)

	it.effect("validates ExamAttemptRecord, ExamAttemptReview, and progress models", () =>
		Effect.gen(function*() {
			const attempt = yield* Schema.decodeUnknownEffect(ExamAttemptRecord)({
				attemptId: ExamAttemptId.make("att-1"),
				userId: UserId.make("u-1"),
				examId: ExamId.make("exam-1"),
				startedAtEpochMs: 1_700_000_000,
				submittedAtEpochMs: 1_700_003_600,
				answers: [
					{
						_tag: "MultipleChoiceAnswer",
						questionId: QuestionId.make("q-1"),
						selectedOptionIndex: 2
					}
				],
				scoreSummary: {
					totalScore: 0.25,
					maxScore: 0.25,
					correctQuestionCount: 1,
					details: [
						{
							questionId: QuestionId.make("q-1"),
							pointsEarned: 0.25,
							maxPoints: 0.25,
							isFullyCorrect: true
						}
					],
					missedQuestionIds: [],
					missedConceptIds: []
				}
			})
			expect(attempt.attemptId).toBe(ExamAttemptId.makeUnsafe("att-1"))

			const review = yield* Schema.decodeUnknownEffect(ExamAttemptReview)({
				attempt,
				exam: {
					examId: ExamId.make("exam-1"),
					title: "De thi Toan",
					stage: EducationStage.makeUnsafe("high_school"),
					gradeOrTrack: "12",
					subject: Subject.makeUnsafe("math"),
					durationSeconds: 3600,
					questions: [
						{
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.make("q-1"),
							promptMarkdown: "1+1=?",
							options: ["1", "2", "3", "4"],
							correctOptionIndex: 1,
							explanationMarkdown: "1+1=2"
						}
					],
					version: 1
				},
				scoreSummary: attempt.scoreSummary!
			})
			expect(review.exam.title).toBe("De thi Toan")

			const mastery = yield* Schema.decodeUnknownEffect(ConceptMasteryRecord)({
				userId: UserId.make("u-1"),
				conceptId: ConceptId.make("c-chem"),
				attemptsCount: 5,
				correctCount: 4,
				lastFailedNodeId: BackwardNodeId.make("bn-1"),
				updatedAtEpochMs: 1_700_000_100
			})
			expect(mastery.attemptsCount).toBe(5)

			const progress = yield* Schema.decodeUnknownEffect(StudentProgressSummary)({
				userId: UserId.make("u-1"),
				completedExamCount: 3,
				averageScore: 8.5,
				masteredConceptCount: 12,
				needsReviewConceptIds: [ConceptId.make("c-chem")]
			})
			expect(progress.averageScore).toBe(8.5)

			const leaderboard = yield* Schema.decodeUnknownEffect(LeaderboardEntry)({
				rank: 1,
				userId: UserId.make("u-1"),
				examId: ExamId.make("exam-1"),
				bestScore: 10,
				durationSecondsUsed: 1200
			})
			expect(leaderboard.rank).toBe(1)
		})
	)
})
