import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	ConceptId,
	ExamId,
	type MockExam,
	normalizeShortResponseNumber,
	QuestionId,
	scoreMockExam,
	scoreTrueFalseCluster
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
		expect(normalizeShortResponseNumber("abc")).toBeNull()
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

			expect(summary.totalScore).toBeCloseTo(0.25 + 0.5 + 0.5, 5)
			expect(summary.maxScore).toBeCloseTo(0.25 + 1.0 + 0.5, 5)
			expect(summary.correctQuestionCount).toBe(2)
			expect(summary.missedQuestionIds).toEqual([QuestionId.makeUnsafe("q-tf-1")])
			expect(summary.missedConceptIds).toEqual([ConceptId.makeUnsafe("phys-12-wave")])
		})
	)
})
