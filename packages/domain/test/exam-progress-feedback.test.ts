import { describe, expect, it } from "@effect/vitest"
import {
	computeExamLibraryProgress,
	createEmptyLearningLoopState,
	evaluateExamSubmissionFeedback,
	evaluateExamSubmissionFeedbackFromSummary,
	ExamId,
	filterAndSortPublishedExams,
	type MockExam,
	QuestionId,
	recordMockExamAttemptOutcome,
	UserId
} from "../src/index"

const makeFourQuestionExam = (
	id: string,
	subject: MockExam["subject"],
	gradeOrTrack: string,
	title: string
): MockExam => ({
	examId: ExamId.makeUnsafe(id),
	title,
	stage: "high_school",
	gradeOrTrack,
	subject,
	durationSeconds: 1800,
	version: 1,
	hasOfficialAnswerKey: true,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe(`${id}-q1`),
			promptMarkdown: "Q1",
			options: ["A", "B", "C", "D"],
			correctOptionIndex: 0,
			explanationMarkdown: ""
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe(`${id}-q2`),
			promptMarkdown: "Q2",
			options: ["A", "B", "C", "D"],
			correctOptionIndex: 0,
			explanationMarkdown: ""
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe(`${id}-q3`),
			promptMarkdown: "Q3",
			options: ["A", "B", "C", "D"],
			correctOptionIndex: 0,
			explanationMarkdown: ""
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe(`${id}-q4`),
			promptMarkdown: "Q4",
			options: ["A", "B", "C", "D"],
			correctOptionIndex: 0,
			explanationMarkdown: ""
		}
	]
})

describe("exam attempt summaries, post-submit feedback, and library filtering", () => {
	it("records last score on every try (including low/partial attempts) and preserves best score", () => {
		const exam = makeFourQuestionExam(
			"exam-track-1",
			"math",
			"grade_12",
			"Đề Toán 12"
		)
		let state = createEmptyLearningLoopState(UserId.makeUnsafe("u-student"))

		// Try 1: only 1/4 answered (25% < 50% XP threshold, 2.5/10) — still tracked in examAttemptSummaries!
		state = recordMockExamAttemptOutcome(
			state,
			exam,
			[
				{
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("exam-track-1-q1"),
					selectedOptionIndex: 0
				}
			],
			[],
			1_700_000_001_000
		)

		const try1 = state.examAttemptSummaries?.find(
			(item) => item.examId === exam.examId
		)
		expect(try1).toBeDefined()
		expect(try1?.attemptCount).toBe(1)
		expect(try1?.lastScoreOutOf10).toBe(2.5)
		expect(try1?.bestScoreOutOf10).toBe(2.5)
		expect(try1?.previousScoreOutOf10).toBeUndefined()
		expect(evaluateExamSubmissionFeedbackFromSummary(try1!).kind).toBe(
			"low_score_encourage"
		)

		// Try 2: 3/4 correct (7.5/10) — score improved and new personal best
		state = recordMockExamAttemptOutcome(
			state,
			exam,
			[
				{
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("exam-track-1-q1"),
					selectedOptionIndex: 0
				},
				{
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("exam-track-1-q2"),
					selectedOptionIndex: 0
				},
				{
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("exam-track-1-q3"),
					selectedOptionIndex: 0
				}
			],
			[],
			1_700_000_002_000
		)

		const try2 = state.examAttemptSummaries?.find(
			(item) => item.examId === exam.examId
		)
		expect(try2?.attemptCount).toBe(2)
		expect(try2?.lastScoreOutOf10).toBe(7.5)
		expect(try2?.previousScoreOutOf10).toBe(2.5)
		expect(try2?.bestScoreOutOf10).toBe(7.5)
		expect(try2?.previousBestScoreOutOf10).toBe(2.5)
		const fb2 = evaluateExamSubmissionFeedbackFromSummary(try2!)
		expect(fb2.kind).toBe("improved_new_best")
		expect(fb2.scoreDelta).toBe(5)

		// Try 3: 2/4 correct (5.0/10) — score dipped, best stays 7.5
		state = recordMockExamAttemptOutcome(
			state,
			exam,
			[
				{
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("exam-track-1-q1"),
					selectedOptionIndex: 0
				},
				{
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("exam-track-1-q2"),
					selectedOptionIndex: 0
				}
			],
			[],
			1_700_000_003_000
		)

		const try3 = state.examAttemptSummaries?.find(
			(item) => item.examId === exam.examId
		)
		expect(try3?.attemptCount).toBe(3)
		expect(try3?.lastScoreOutOf10).toBe(5)
		expect(try3?.previousScoreOutOf10).toBe(7.5)
		expect(try3?.bestScoreOutOf10).toBe(7.5)
		const fb3 = evaluateExamSubmissionFeedbackFromSummary(try3!)
		expect(fb3.kind).toBe("dropped_encourage")
		expect(fb3.scoreDelta).toBe(-2.5)
	})

	it("classifies all 7 submission feedback outcomes accurately", () => {
		expect(
			evaluateExamSubmissionFeedback({ currentScoreOutOf10: 3.2 }).kind
		).toBe("low_score_encourage")
		expect(
			evaluateExamSubmissionFeedback({ currentScoreOutOf10: 5.5 }).kind
		).toBe("building_momentum")
		expect(
			evaluateExamSubmissionFeedback({ currentScoreOutOf10: 7.5 }).kind
		).toBe("steady_good")
		expect(
			evaluateExamSubmissionFeedback({ currentScoreOutOf10: 9.0 }).kind
		).toBe("excellent")

		const priorSummary = {
			examId: "ex-1",
			attemptCount: 2,
			lastScoreOutOf10: 6.0,
			lastRawScore: 6,
			lastMaxScore: 10,
			lastCorrectCount: 6,
			lastTotalQuestions: 10,
			bestScoreOutOf10: 8.0,
			lastAttemptedAtEpochMs: 1_700_000_000_000
		}
		expect(
			evaluateExamSubmissionFeedback({
				currentScoreOutOf10: 7.25,
				previousSummary: priorSummary
			}).kind
		).toBe("improved")
		expect(
			evaluateExamSubmissionFeedback({
				currentScoreOutOf10: 8.5,
				previousSummary: priorSummary
			}).kind
		).toBe("improved_new_best")
		expect(
			evaluateExamSubmissionFeedback({
				currentScoreOutOf10: 5.2,
				previousSummary: priorSummary
			}).kind
		).toBe("dropped_encourage")
	})

	it("filters published exams by Vietnamese query, subject, normalized grade, and attempt status and computes library progress", () => {
		const mathExam = makeFourQuestionExam(
			"exam-math-12",
			"math",
			"12",
			"Sở Bắc Ninh — Khảo sát Toán 12"
		)
		const physExam = makeFourQuestionExam(
			"exam-phys-12",
			"physics",
			"grade_12",
			"Đề Vật lí 12 — Dao động cơ"
		)
		const chemExam = makeFourQuestionExam(
			"exam-chem-11",
			"chemistry",
			"grade_11",
			"Đề Hóa học 11 — Cân bằng"
		)
		const exams = [mathExam, physExam, chemExam]

		const summaries = [
			{
				examId: mathExam.examId,
				attemptCount: 2,
				lastScoreOutOf10: 8.5,
				lastRawScore: 8.5,
				lastMaxScore: 10,
				lastCorrectCount: 3,
				lastTotalQuestions: 4,
				bestScoreOutOf10: 8.5,
				lastAttemptedAtEpochMs: 1_700_000_001_000
			},
			{
				examId: physExam.examId,
				attemptCount: 1,
				lastScoreOutOf10: 4.5,
				lastRawScore: 4.5,
				lastMaxScore: 10,
				lastCorrectCount: 2,
				lastTotalQuestions: 4,
				bestScoreOutOf10: 4.5,
				lastAttemptedAtEpochMs: 1_700_000_002_000
			}
		]
		const summaryMap = new Map(summaries.map((item) => [item.examId, item]))

		// Diacritic-insensitive search
		expect(
			filterAndSortPublishedExams(exams, summaryMap, {
				query: "bac ninh",
				subject: "all",
				gradeOrTrack: "all",
				attemptStatus: "all",
				sortBy: "default"
			}).map((e) => e.examId)
		).toEqual([mathExam.examId])

		// Normalized grade filter ("12" matches both "12" and "grade_12")
		expect(
			filterAndSortPublishedExams(exams, summaryMap, {
				query: "",
				subject: "all",
				gradeOrTrack: "grade_12",
				attemptStatus: "all",
				sortBy: "default"
			}).map((e) => e.examId)
		).toEqual([mathExam.examId, physExam.examId])

		// Needs improvement filter (< 7/10)
		expect(
			filterAndSortPublishedExams(exams, summaryMap, {
				query: "",
				subject: "all",
				gradeOrTrack: "all",
				attemptStatus: "needs_improvement",
				sortBy: "default"
			}).map((e) => e.examId)
		).toEqual([physExam.examId])

		// Not attempted filter
		expect(
			filterAndSortPublishedExams(exams, summaryMap, {
				query: "",
				subject: "all",
				gradeOrTrack: "all",
				attemptStatus: "not_attempted",
				sortBy: "default"
			}).map((e) => e.examId)
		).toEqual([chemExam.examId])

		// Lowest score sort puts lowest attempted score first
		expect(
			filterAndSortPublishedExams(exams, summaryMap, {
				query: "",
				subject: "all",
				gradeOrTrack: "all",
				attemptStatus: "all",
				sortBy: "lowest_score"
			}).map((e) => e.examId)
		).toEqual([physExam.examId, mathExam.examId, chemExam.examId])

		const progress = computeExamLibraryProgress(exams, summaries)
		expect(progress.totalExams).toBe(3)
		expect(progress.attemptedExamsCount).toBe(2)
		expect(progress.totalAttemptsCount).toBe(3)
		expect(progress.averageLastScoreOutOf10).toBe(6.5)
		expect(progress.completionPercent).toBe(67)

		const duplicatedProgress = computeExamLibraryProgress(exams, [
			...summaries,
			...summaries
		])
		expect(duplicatedProgress.attemptedExamsCount).toBe(2)
		expect(duplicatedProgress.completionPercent).toBe(67)
	})
})
