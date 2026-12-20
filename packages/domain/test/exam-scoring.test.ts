import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	ConceptId,
	ExamId,
	type MockExam,
	normalizeShortResponseNumber,
	QuestionId,
	resolveShortResponseMaxPoints,
	scoreExamQuestion,
	scoreMockExam,
	scoreTrueFalseCluster,
	syncPlaceholderAnswerExplanation,
	validateThptPart3GridInput
} from "../src/index"

describe("THPT Quoc Gia three-part exam scoring engine", () => {
	it("scores True/False 4-statement clusters according to 0.1, 0.25, 0.5, 1.0 rule", () => {
		const expected = [true, false, true, false] as const
		expect(scoreTrueFalseCluster(expected, [false, true, false, true])).toBe(0)
		expect(scoreTrueFalseCluster(expected, [true, true, false, true])).toBe(0.1)
		expect(scoreTrueFalseCluster(expected, [true, false, false, true])).toBe(0.25)
		expect(scoreTrueFalseCluster(expected, [true, false, true, true])).toBe(0.5)
		expect(scoreTrueFalseCluster(expected, [true, false, true, false])).toBe(1.0)
	})

	it("normalizes Vietnamese comma and period decimal inputs for ShortResponseQuestion", () => {
		expect(normalizeShortResponseNumber("  12,5 ")).toBe(12.5)
		expect(normalizeShortResponseNumber("-0.75")).toBe(-0.75)
		expect(normalizeShortResponseNumber("\u22122,5")).toBe(-2.5)
		expect(normalizeShortResponseNumber("\u20130,5")).toBe(-0.5)
		expect(normalizeShortResponseNumber("30,2 V")).toBe(30.2)
		expect(normalizeShortResponseNumber("242 m³")).toBe(242)
		expect(normalizeShortResponseNumber("0,44 µT")).toBe(0.44)
		expect(normalizeShortResponseNumber("9,15 năm")).toBe(9.15)
		expect(normalizeShortResponseNumber("0x10")).toBeNull()
		expect(normalizeShortResponseNumber("0xff")).toBeNull()
		expect(normalizeShortResponseNumber("1e3")).toBeNull()
		expect(normalizeShortResponseNumber("abc")).toBeNull()
		expect(normalizeShortResponseNumber("5/2")).toBeNull()
		expect(normalizeShortResponseNumber("5^2")).toBeNull()
		expect(normalizeShortResponseNumber("9,8 m/s^2")).toBe(9.8)
	})

	it.effect("scores a full three-part MockExam and collects missed ConceptIds", () =>
		Effect.sync(() => {
			const exam: MockExam = {
				examId: ExamId.makeUnsafe("exam-phys-12"),
				title: "De thi thu Vat ly 12",
				stage: "high_school",
				gradeOrTrack: "12",
				subject: "physics",
				durationSeconds: 3000,
				version: 1,
				questions: [
					{
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.makeUnsafe("q-mc-1"),
						promptMarkdown: "Chu ky dao dong con lac don la:",
						options: [
							"$T = 2\\pi\\sqrt{l/g}$",
							"$T = 2\\pi\\sqrt{g/l}$",
							"$T = \\sqrt{l/g}$",
							"$T = 2\\pi l/g$"
						],
						correctOptionIndex: 0,
						explanationMarkdown: "Cong thuc chu ky con lac don.",
						conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
					},
					{
						_tag: "TrueFalseClusterQuestion",
						questionId: QuestionId.makeUnsafe("q-tf-1"),
						promptMarkdown: "Xet song co lan truyen:",
						statements: [
							{ textMarkdown: "Song doc truyen trong chat ran", isTrue: true },
							{ textMarkdown: "Song ngang truyen trong chat khi", isTrue: false },
							{ textMarkdown: "Buoc song la quang duong trong 1 chu ky", isTrue: true },
							{ textMarkdown: "Tan so thay doi khi qua moi truong khac", isTrue: false }
						],
						explanationMarkdown: "Tinh chat song co.",
						conceptId: ConceptId.makeUnsafe("phys-12-wave")
					},
					{
						_tag: "ShortResponseQuestion",
						questionId: QuestionId.makeUnsafe("q-sr-1"),
						promptMarkdown: "Tinh gia toc roi tu do g theo m/s^2:",
						expectedNumericAnswer: 9.8,
						tolerance: 0.05,
						explanationMarkdown: "g = 9.8 m/s^2",
						conceptId: ConceptId.makeUnsafe("phys-10-free-fall")
					}
				]
			}

			const summary = scoreMockExam(exam, [
				{
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-mc-1"),
					selectedOptionIndex: 0
				},
				{
					_tag: "TrueFalseClusterAnswer",
					questionId: QuestionId.makeUnsafe("q-tf-1"),
					choices: [true, false, true, true]
				},
				{
					_tag: "ShortResponseAnswer",
					questionId: QuestionId.makeUnsafe("q-sr-1"),
					rawText: "9,82"
				}
			])

			expect(summary.totalScore).toBeCloseTo(0.25 + 0.5 + 0.25, 5)
			expect(summary.maxScore).toBeCloseTo(0.25 + 1.0 + 0.25, 5)
			expect(summary.correctQuestionCount).toBe(2)
			expect(summary.missedQuestionIds).toEqual([QuestionId.makeUnsafe("q-tf-1")])
			expect(summary.missedConceptIds).toEqual([ConceptId.makeUnsafe("phys-12-wave")])
		})
	)

	it.effect("computes exact 10.0 maxScore for THPT 2025 Math (12+4+6 = 22) and Physics/Chemistry/Biology (18+4+6 = 28)", () =>
		Effect.sync(() => {
			expect(resolveShortResponseMaxPoints("math")).toBe(0.5)
			expect(resolveShortResponseMaxPoints("physics")).toBe(0.25)
			expect(resolveShortResponseMaxPoints("chemistry")).toBe(0.25)
			expect(resolveShortResponseMaxPoints("biology")).toBe(0.25)

			const makeQuestions = (
				mcCount: number,
				tfCount: number,
				srCount: number
			): MockExam["questions"] => [
				...Array.from({ length: mcCount }, (_, i) => ({
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.makeUnsafe(`mc-${i}`),
					promptMarkdown: `MC ${i}`,
					options: ["A", "B", "C", "D"] as [string, string, string, string],
					correctOptionIndex: 0 as const,
					explanationMarkdown: "Exp"
				})),
				...Array.from({ length: tfCount }, (_, i) => ({
					_tag: "TrueFalseClusterQuestion" as const,
					questionId: QuestionId.makeUnsafe(`tf-${i}`),
					promptMarkdown: `TF ${i}`,
					statements: [
						{ textMarkdown: "a", isTrue: true },
						{ textMarkdown: "b", isTrue: false },
						{ textMarkdown: "c", isTrue: true },
						{ textMarkdown: "d", isTrue: false }
					] as [
						{ textMarkdown: string; isTrue: boolean },
						{ textMarkdown: string; isTrue: boolean },
						{ textMarkdown: string; isTrue: boolean },
						{ textMarkdown: string; isTrue: boolean }
					],
					explanationMarkdown: "Exp"
				})),
				...Array.from({ length: srCount }, (_, i) => ({
					_tag: "ShortResponseQuestion" as const,
					questionId: QuestionId.makeUnsafe(`sr-${i}`),
					promptMarkdown: `SR ${i}`,
					expectedNumericAnswer: 12,
					tolerance: 0.01,
					explanationMarkdown: "Exp"
				}))
			]

			const mathExam: MockExam = {
				examId: ExamId.makeUnsafe("exam-math-2025"),
				title: "Toán 2025",
				stage: "high_school",
				gradeOrTrack: "12",
				subject: "math",
				durationSeconds: 5400,
				version: 1,
				questions: makeQuestions(12, 4, 6)
			}
			const mathSummary = scoreMockExam(mathExam, [])
			expect(mathSummary.maxScore).toBeCloseTo(10.0, 5)

			for (const subject of ["physics", "chemistry", "biology"] as const) {
				const scienceExam: MockExam = {
					examId: ExamId.makeUnsafe(`exam-${subject}-2025`),
					title: `${subject} 2025`,
					stage: "high_school",
					gradeOrTrack: "12",
					subject,
					durationSeconds: 3000,
					version: 1,
					questions: makeQuestions(18, 4, 6)
				}
				const sciSummary = scoreMockExam(scienceExam, [])
				expect(sciSummary.maxScore).toBeCloseTo(10.0, 5)
			}

			expect(validateThptPart3GridInput("-1,5").isValid).toBe(true)
			expect(validateThptPart3GridInput("9,15").isValid).toBe(true)
			expect(validateThptPart3GridInput("1234").isValid).toBe(true)
			expect(validateThptPart3GridInput("-1234").reason).toBe("exceeds_4_chars")
			expect(validateThptPart3GridInput("").reason).toBe("empty")
			expect(validateThptPart3GridInput("1..2").reason).toBe("invalid_format")

			const boundaryExam: MockExam = {
				examId: ExamId.makeUnsafe("exam-float-boundary"),
				title: "Float Boundary",
				stage: "high_school",
				gradeOrTrack: "12",
				subject: "physics",
				durationSeconds: 600,
				version: 1,
				questions: [
					{
						_tag: "ShortResponseQuestion",
						questionId: QuestionId.makeUnsafe("q-boundary"),
						promptMarkdown: "Calculate value",
						expectedNumericAnswer: 9.8,
						tolerance: 0.05,
						explanationMarkdown: "9.8 ± 0.05 includes 9.75."
					}
				]
			}
			const boundarySummary = scoreMockExam(boundaryExam, [
				{
					_tag: "ShortResponseAnswer",
					questionId: QuestionId.makeUnsafe("q-boundary"),
					rawText: "9,75"
				}
			])
			expect(boundarySummary.correctQuestionCount).toBe(1)
			expect(boundarySummary.totalScore).toBeCloseTo(0.25, 5)
		})
	)

	it("updates exact placeholder explanations without clobbering real multi-sentence explanations", () => {
		const updatedPlaceholder = syncPlaceholderAnswerExplanation({
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("q-sr-placeholder"),
			promptMarkdown: "Tính giá trị biểu thức:",
			expectedNumericAnswer: 42,
			tolerance: 0.05,
			explanationMarkdown: "Đáp án: 0."
		})
		expect(updatedPlaceholder.explanationMarkdown).toBe("Đáp án đúng: 42.")

		const preservedReal = syncPlaceholderAnswerExplanation({
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-mc-real"),
			promptMarkdown: "Chọn phát biểu đúng:",
			options: ["A", "B", "C", "D"],
			correctOptionIndex: 1,
			explanationMarkdown: "Đáp án đúng: Vì f'(x) > 0 trên R nên hàm đồng biến."
		})
		expect(preservedReal.explanationMarkdown).toBe(
			"Đáp án đúng: Vì f'(x) > 0 trên R nên hàm đồng biến."
		)
	})

	it("ignores answers with mismatched questionId and clamps negative or NaN ShortResponse tolerance", () => {
		const mcqScore = scoreExamQuestion(
			{
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.makeUnsafe("q-target"),
				promptMarkdown: "1 + 1 = ?",
				options: ["1", "2", "3", "4"],
				correctOptionIndex: 1,
				explanationMarkdown: "2"
			},
			{
				_tag: "MultipleChoiceAnswer",
				questionId: QuestionId.makeUnsafe("q-other"),
				selectedOptionIndex: 1
			},
			{ subject: "math" }
		)
		expect(mcqScore.isFullyCorrect).toBe(false)
		expect(mcqScore.pointsEarned).toBe(0)

		const negativeTolScore = scoreExamQuestion(
			{
				_tag: "ShortResponseQuestion",
				questionId: QuestionId.makeUnsafe("q-sr-neg-tol"),
				promptMarkdown: "2 + 3 = ?",
				expectedNumericAnswer: 5,
				tolerance: -0.5,
				explanationMarkdown: "5"
			},
			{
				_tag: "ShortResponseAnswer",
				questionId: QuestionId.makeUnsafe("q-sr-neg-tol"),
				rawText: "5"
			},
			{ subject: "math" }
		)
		expect(negativeTolScore.isFullyCorrect).toBe(true)
		expect(negativeTolScore.pointsEarned).toBe(0.5)
	})
})
