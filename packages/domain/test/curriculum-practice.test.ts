import { describe, expect, it } from "@effect/vitest"
import { Schema } from "effect"
import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	MultipleChoiceAnswer,
	QuestionId,
	ShortResponseAnswer,
	scoreExamQuestion
} from "../src/index"

describe("ConceptPack ELI5 and PracticeExercise schemas", () => {
	it("decodes a ConceptPack with eli5Block and 3-tier practiceExercises and grades answers via scoreExamQuestion", () => {
		const rawPack = {
			conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium"),
			version: 1,
			stage: "high_school" as const,
			gradeOrTrack: "grade_11",
			subject: "chemistry" as const,
			topicSlug: "can-bang-hoa-hoc",
			title: "Cân bằng hóa học và Nguyên lý chuyển dịch Le Chatelier",
			eli5Block: {
				summaryQuestion: "Cân bằng hóa học hiểu đơn giản như cho trẻ lên 5 là gì?",
				bodyMarkdown:
					"Hãy tưởng tượng hai đội học sinh ném bóng qua lại giữa hai sân với tốc độ bằng hệt nhau."
			},
			realWorldHook: {
				phenomenonQuestion: "Vì sao nhà máy phân đạm phải nén áp suất cao?",
				explanationMarkdown: "Tăng áp suất giúp cân bằng chuyển dịch theo chiều giảm số mol khí."
			},
			analogyBlock: {
				title: "Đi bộ ngược chiều trên thang cuốn",
				bodyMarkdown: "Bạn bước lên với vận tốc bằng đúng vận tốc thang cuốn trôi xuống."
			},
			backwardTree: {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-kc"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-kc"),
						targetSymbol: "K_c",
						promptQuestion: "Công thức tính hằng số cân bằng Kc là gì?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-kc"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-kc"),
						formulaLatex: "K_c = \\frac{[HI]^2}{[H_2][I_2]}",
						explanation: "Tích nồng độ sản phẩm chia tích nồng độ chất tham gia.",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("given-conc")]
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("given-conc"),
						factLabel: "[H2] = [I2] = 0.1 M, [HI] = 0.8 M",
						valueText: "Kc = 64"
					}
				]
			},
			forwardExecution: {
				steps: [
					{
						stepNumber: 1,
						description: "Thay nồng độ cân bằng vào biểu thức Kc.",
						latexExpression: "K_c = \\frac{0.8^2}{0.1 \\times 0.1} = 64"
					}
				],
				finalAnswerText: "64"
			},
			problemTypes: [
				{
					typeId: "chem-eq-type-kc",
					title: "Dạng 1: Tính hằng số cân bằng Kc",
					recognitionSignals: "Đề bài cho nồng độ hoặc số mol lúc cân bằng.",
					problemStatementMarkdown: "Tính $K_c$ khi biết nồng độ cân bằng.",
					methods: [],
					practiceExercises: [
						{
							exerciseId: "ex-kc-basic-1",
							difficulty: "basic" as const,
							title: "Bài 1 (Cơ bản): Tính Kc trực tiếp từ nồng độ cân bằng",
							question: {
								_tag: "ShortResponseQuestion" as const,
								questionId: QuestionId.makeUnsafe("q-kc-basic-1"),
								promptMarkdown:
									"Ở $430^\\circ\\text{C}$, cân bằng $\\text{H}_2(g) + \\text{I}_2(g) \\rightleftharpoons 2\\text{HI}(g)$ có $[\\text{H}_2] = [\\text{I}_2] = 0.1\\text{ M}$ và $[\\text{HI}] = 0.8\\text{ M}$. Tính $K_c$.",
								expectedNumericAnswer: 64,
								tolerance: 0.01,
								explanationMarkdown: "$K_c = \\frac{0.8^2}{0.1 \\times 0.1} = 64$."
							},
							checkpointSteps: [
								{
									stepId: "step-1-expr",
									promptMarkdown: "Biểu thức tính hằng số cân bằng $K_c$ của phản ứng trên là gì?",
									options: [
										"$K_c = \\frac{[\\text{HI}]^2}{[\\text{H}_2][\\text{I}_2]}$",
										"$K_c = \\frac{[\\text{HI}]}{[\\text{H}_2][\\text{I}_2]}$",
										"$K_c = \\frac{[\\text{H}_2][\\text{I}_2]}{[\\text{HI}]^2}$",
										"$K_c = 2[\\text{HI}] - [\\text{H}_2]$"
									] as const,
									correctOptionIndex: 0 as const,
									explanationMarkdown: "Hệ số cân bằng của HI là 2 nên nồng độ HI được lũy thừa bậc 2."
								}
							],
							solutionMethods: [
								{
									methodId: "m1-direct-kc",
									label: "Cách 1: Thay trực tiếp vào biểu thức định nghĩa Kc",
									whenToUse: "Khi đề bài đã cho sẵn nồng độ mol/L ở trạng thái cân bằng.",
									comparisonNote: "Nhanh nhất, chỉ 1 phép tính.",
									steps: [
										{
											stepNumber: 1,
											description: "Áp dụng công thức Kc tại trạng thái cân bằng.",
											latexExpression: "K_c = \\frac{0.8^2}{0.1 \\times 0.1} = 64"
										}
									]
								}
							]
						}
					]
				}
			]
		}

		const decoded = Schema.decodeUnknownSync(ConceptPack)(rawPack)
		expect(decoded.eli5Block?.summaryQuestion).toContain("trẻ lên 5")
		const exercise = decoded.problemTypes?.[0]?.practiceExercises?.[0]
		expect(exercise?.difficulty).toBe("basic")
		expect(exercise?.checkpointSteps).toHaveLength(1)
		expect(exercise?.solutionMethods).toHaveLength(1)

		if (exercise === undefined) {
			throw new Error("Expected exercise to be defined")
		}

		const correctScore = scoreExamQuestion(
			exercise.question,
			ShortResponseAnswer.makeUnsafe({
				_tag: "ShortResponseAnswer",
				questionId: QuestionId.makeUnsafe("q-kc-basic-1"),
				rawText: "64,0"
			}),
			{ subject: decoded.subject }
		)
		expect(correctScore.isFullyCorrect).toBe(true)

		const wrongScore = scoreExamQuestion(
			exercise.question,
			MultipleChoiceAnswer.makeUnsafe({
				_tag: "MultipleChoiceAnswer",
				questionId: QuestionId.makeUnsafe("q-kc-basic-1"),
				selectedOptionIndex: 0
			}),
			{ subject: decoded.subject }
		)
		expect(wrongScore.isFullyCorrect).toBe(false)
	})
})
