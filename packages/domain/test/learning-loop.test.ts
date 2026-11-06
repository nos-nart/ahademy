import { describe, expect, it } from "vitest"
import {
	BackwardNodeId,
	buildWeaknessRepairBrief,
	ConceptId,
	type ConceptPack,
	createEmptyLearningLoopState,
	deriveMethodRecognitionAndTrapCheck,
	ExamId,
	markMistakeRepaired,
	type MockExam,
	MultipleChoiceAnswer,
	QuestionId,
	recordConceptAttemptOutcome,
	recordMockExamAttemptOutcome,
	resolveExerciseCounterfactualTwist,
	UserId
} from "../src/index"

const SAMPLE_PACK: ConceptPack = {
	conceptId: ConceptId.makeUnsafe("chem-11-can-bang-hoa-hoc"),
	version: 1,
	stage: "high_school",
	gradeOrTrack: "Lớp 11",
	subject: "chemistry",
	topicSlug: "can-bang-hoa-hoc",
	title: "Cân bằng hóa học & Nguyên lý Le Chatelier",
	eli5Block: {
		summaryQuestion: "Cân bằng hóa học là gì?",
		bodyMarkdown: "Là khi tốc độ phản ứng thuận bằng tốc độ phản ứng nghịch."
	},
	realWorldHook: {
		phenomenonQuestion: "Tại sao tổng hợp NH3 cần áp suất cao?",
		explanationMarkdown: "Để dịch chuyển cân bằng theo chiều giảm số mol khí."
	},
	analogyBlock: {
		title: "Cầu thang cuốn ngược chiều",
		bodyMarkdown: "Đi bộ lên với tốc độ bằng thang cuốn đi xuống."
	},
	backwardTree: {
		goalNodeId: BackwardNodeId.makeUnsafe("goal-kc"),
		nodes: [
			{
				_tag: "GoalNode",
				nodeId: BackwardNodeId.makeUnsafe("goal-kc"),
				targetSymbol: "K_c",
				promptQuestion: "Tính hằng số cân bằng K_c của hệ khí",
				correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
				distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-kc-trap")]
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
				formulaLatex: "K_c = \\frac{[C]^c}{[A]^a[B]^b}",
				explanation: "Biểu thức hằng số cân bằng chỉ tính chất khí và chất tan",
				requiredNodeIds: [BackwardNodeId.makeUnsafe("fact-eq-conc")]
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
				formulaLatex: "K_c = \\frac{[C]^c}{[A]_{ban\\ dau}^a}",
				explanation: "Thay nhầm nồng độ ban đầu hoặc đưa chất rắn vào K_c",
				requiredNodeIds: [],
				distractorHint:
					"Sai lầm phổ biến: Không được thay nồng độ ban đầu hoặc chất rắn nguyên chất vào biểu thức K_c."
			},
			{
				_tag: "GivenFactNode",
				nodeId: BackwardNodeId.makeUnsafe("fact-eq-conc"),
				factLabel: "Nồng độ cân bằng của các chất khí",
				valueText: "[A], [B], [C] tại trạng thái cân bằng"
			}
		]
	},
	forwardExecution: {
		steps: [
			{
				stepNumber: 1,
				description: "Lập bảng ICE (Ban đầu - Phản ứng - Cân bằng)",
				latexExpression: "[A]_{cb} = [A]_0 - x"
			}
		],
		finalAnswerText: "K_c = 4,0"
	},
	problemTypes: [
		{
			typeId: "type-kc-ice",
			title: "Dạng 1: Tính K_c và hiệu suất phản ứng thuận nghịch",
			recognitionSignals:
				"Đề cho nồng độ hoặc số mol ban đầu và một dữ kiện ở trạng thái cân bằng.",
			problemStatementMarkdown:
				"Cho 1 mol $N_2$ và 3 mol $H_2$ vào bình 1 L. Khi cân bằng thu được 0,4 mol $NH_3$. Tính $K_c$.",
			methods: [
				{
					methodId: "method-ice-table",
					label: "Cách 1: Bảng 3 dòng (Ban đầu - Phản ứng - Cân bằng)",
					whenToUse:
						"Dùng khi đề bài cho nồng độ ban đầu và yêu cầu tìm nồng độ cân bằng của từng chất.",
					comparisonNote: "Trực quan, tránh nhầm hệ số tỉ lượng.",
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("goal-kc"),
						nodes: [
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("goal-kc"),
								targetSymbol: "K_c",
								promptQuestion: "Tính hằng số cân bằng K_c của hệ khí",
								correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
								distractorRuleNodeIds: [
									BackwardNodeId.makeUnsafe("rule-kc-trap")
								]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
								formulaLatex: "K_c = \\frac{[C]^c}{[A]^a[B]^b}",
								explanation:
									"Biểu thức hằng số cân bằng chỉ tính chất khí và chất tan",
								requiredNodeIds: [BackwardNodeId.makeUnsafe("fact-eq-conc")]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
								formulaLatex: "K_c = \\frac{[C]^c}{[A]_{ban\\ dau}^a}",
								explanation:
									"Thay nhầm nồng độ ban đầu hoặc đưa chất rắn vào K_c",
								requiredNodeIds: [],
								distractorHint:
									"Sai lầm phổ biến: Không được thay nồng độ ban đầu hoặc chất rắn nguyên chất vào biểu thức K_c."
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("fact-eq-conc"),
								factLabel: "Nồng độ cân bằng của các chất khí",
								valueText: "[A], [B], [C] tại trạng thái cân bằng"
							}
						]
					},
					forwardExecution: {
						steps: [
							{
								stepNumber: 1,
								description: "Lập bảng ICE",
								latexExpression: "[NH_3] = 0,4M"
							}
						],
						finalAnswerText: "K_c = 0,296"
					}
				},
				{
					methodId: "method-pressure-mole",
					label: "Cách 2: Bảo toàn nguyên tố / Tỉ lệ áp suất trước - sau",
					whenToUse:
						"Dùng khi đề bài cho tỉ khối hỗn hợp khí hoặc tỉ lệ áp suất $P_1/P_2$ mà không cho số mol từng chất.",
					comparisonNote: "Giải nhanh trắc nghiệm trong 20 giây.",
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("goal-kc"),
						nodes: [
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("goal-kc"),
								targetSymbol: "K_c",
								promptQuestion: "Tính hằng số cân bằng K_c của hệ khí",
								correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
								distractorRuleNodeIds: [
									BackwardNodeId.makeUnsafe("rule-kc-trap")
								]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
								formulaLatex: "K_c = \\frac{[C]^c}{[A]^a[B]^b}",
								explanation:
									"Biểu thức hằng số cân bằng chỉ tính chất khí và chất tan",
								requiredNodeIds: [BackwardNodeId.makeUnsafe("fact-eq-conc")]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
								formulaLatex: "K_c = \\frac{[C]^c}{[A]_{ban\\ dau}^a}",
								explanation: "Thay nhầm nồng độ ban đầu",
								requiredNodeIds: [],
								distractorHint: "Phải dùng nồng độ lúc cân bằng."
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("fact-eq-conc"),
								factLabel: "Nồng độ cân bằng",
								valueText: "[A], [B], [C]"
							}
						]
					},
					forwardExecution: {
						steps: [
							{
								stepNumber: 1,
								description: "Áp dụng độ giảm số mol khí",
								latexExpression: "\\Delta n = n_{dau} - n_{sau}"
							}
						],
						finalAnswerText: "K_c = 0,296"
					}
				}
			],
			practiceExercises: [
				{
					exerciseId: "ex-chem-1",
					difficulty: "basic",
					title: "Bài 1: Nhận diện chất trong biểu thức K_c",
					question: {
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.makeUnsafe("q-chem-1"),
						promptMarkdown:
							"Cho cân bằng $C(s) + CO_2(g) \\rightleftharpoons 2CO(g)$. Biểu thức $K_c$ là:",
						options: [
							"$K_c = \\frac{[CO]^2}{[CO_2]}$",
							"$K_c = \\frac{[CO]^2}{[C][CO_2]}$",
							"$K_c = \\frac{[CO]}{[CO_2]}$",
							"$K_c = \\frac{[CO_2]}{[CO]^2}$"
						],
						correctOptionIndex: 0,
						explanationMarkdown:
							"Chất rắn $C(s)$ không xuất hiện trong biểu thức $K_c$."
					},
					solutionMethods: [
						{
							methodId: "sol-1",
							label: "Cách 1: Loại trừ pha rắn nguyên chất",
							whenToUse: "Khi phản ứng dị thể có chất rắn (s) hoặc lỏng nguyên chất (l).",
							comparisonNote: "Nhìn nhanh trong 5 giây.",
							steps: [
								{
									stepNumber: 1,
									description: "Bỏ C(s) khỏi biểu thức",
									latexExpression: "K_c = \\frac{[CO]^2}{[CO_2]}"
								}
							]
						},
						{
							methodId: "sol-2",
							label: "Cách 2: Kiểm tra thứ nguyên nồng độ",
							whenToUse: "Khi cần kiểm tra bậc số mũ cân bằng.",
							comparisonNote: "Chặt chẽ về mặt bản chất nhiệt động.",
							steps: [
								{
									stepNumber: 1,
									description: "Thay hoạt độ chất rắn bằng 1",
									latexExpression: "a_{C(s)} = 1"
								}
							]
						}
					]
				}
			]
		}
	]
}

describe("Learning Loop Domain Model", () => {
	it("derives active method-recognition and misconception-trap checks from a ConceptPack", () => {
		const check = deriveMethodRecognitionAndTrapCheck(
			SAMPLE_PACK,
			SAMPLE_PACK.problemTypes?.[0],
			0
		)

		expect(check.methodRecognition).toBeDefined()
		expect(check.methodRecognition?.options).toHaveLength(2)
		expect(check.methodRecognition?.correctMethodId).toBe("method-ice-table")
		expect(check.methodRecognition?.scenarioSignal).toContain(
			"nồng độ ban đầu"
		)

		expect(check.misconceptionTrap).toBeDefined()
		expect(check.misconceptionTrap?.correctRule.nodeId).toBe("rule-kc-correct")
		expect(check.misconceptionTrap?.trapRule.nodeId).toBe("rule-kc-trap")
		expect(check.misconceptionTrap?.trapRule.distractorHint).toContain(
			"Sai lầm phổ biến"
		)
	})

	it("resolves a counterfactual What-If Twist for any PracticeExercise", () => {
		const exercise = SAMPLE_PACK.problemTypes![0]!.practiceExercises![0]!
		const twistVi = resolveExerciseCounterfactualTwist(
			exercise,
			SAMPLE_PACK.problemTypes?.[0],
			"vi"
		)

		expect(twistVi.promptMarkdown.length).toBeGreaterThan(10)
		expect(twistVi.options).toHaveLength(3)
		expect(twistVi.correctOptionIndex).toBeGreaterThanOrEqual(0)
		expect(twistVi.correctOptionIndex).toBeLessThanOrEqual(2)
		expect(twistVi.explanationMarkdown).toContain("Cách 2")
	})

	it("records failed attempts into mistakeQueue, updates mastery, and marks repaired when solved", () => {
		let state = createEmptyLearningLoopState(UserId.makeUnsafe("student-1"))

		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			problemTypeId: "type-kc-ice",
			problemTypeTitle: "Dạng 1: Tính K_c",
			exerciseId: "ex-chem-1",
			failedNodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Bài 1: Nhận diện chất trong biểu thức K_c",
			repairHintMarkdown: "Chất rắn C(s) không có mặt trong biểu thức K_c.",
			timestampEpochMs: 1_700_000_000_000
		})

		expect(state.summary.needsReviewConceptIds).toContain(SAMPLE_PACK.conceptId)
		expect(state.summary.masteredConceptCount).toBe(0)
		expect(state.mistakeQueue).toHaveLength(1)
		expect(state.mistakeQueue[0]?.status).toBe("needs_repair")
		expect(state.mistakeQueue[0]?.failureCount).toBe(1)

		const briefBefore = buildWeaknessRepairBrief(state)
		expect(briefBefore.pendingRepairCount).toBe(1)
		expect(briefBefore.recommendedNextAction?.conceptId).toBe(
			SAMPLE_PACK.conceptId
		)

		// Now the student solves the exercise correctly
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			problemTypeId: "type-kc-ice",
			problemTypeTitle: "Dạng 1: Tính K_c",
			exerciseId: "ex-chem-1",
			source: "practice_exercise",
			isCorrect: true,
			promptSummary: "Bài 1: Nhận diện chất trong biểu thức K_c",
			repairHintMarkdown: "Chất rắn C(s) không có mặt trong biểu thức K_c.",
			timestampEpochMs: 1_700_000_060_000
		})

		expect(state.mistakeQueue[0]?.status).toBe("repaired")
		expect(state.summary.needsReviewConceptIds).toHaveLength(0)
		expect(state.summary.masteredConceptCount).toBe(1)

		const briefAfter = buildWeaknessRepairBrief(state)
		expect(briefAfter.pendingRepairCount).toBe(0)
		expect(briefAfter.repairedCount).toBe(1)
	})

	it("records mock exam wrong answers into mistakeQueue and allows explicit repair", () => {
		const exam: MockExam = {
			examId: ExamId.makeUnsafe("exam-chem-1"),
			version: 1,
			title: "Đề thi thử Hóa 11",
			stage: "high_school",
			gradeOrTrack: "Lớp 11",
			subject: "chemistry",
			durationSeconds: 900,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-exam-1"),
					promptMarkdown: "Câu hỏi cân bằng hóa học",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 0,
					explanationMarkdown: "Giải thích chi tiết cân bằng hóa học.",
					conceptId: SAMPLE_PACK.conceptId
				}
			]
		}

		let state = createEmptyLearningLoopState(UserId.makeUnsafe("student-1"))
		state = recordMockExamAttemptOutcome(
			state,
			exam,
			[
				MultipleChoiceAnswer.makeUnsafe({
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-exam-1"),
					selectedOptionIndex: 2
				})
			],
			[SAMPLE_PACK],
			1_700_000_100_000
		)

		expect(state.summary.completedExamCount).toBe(1)
		expect(state.mistakeQueue).toHaveLength(1)
		expect(state.mistakeQueue[0]?.source).toBe("mock_exam")
		expect(state.mistakeQueue[0]?.conceptTitle).toBe(SAMPLE_PACK.title)

		const mistakeId = state.mistakeQueue[0]!.mistakeId
		state = markMistakeRepaired(state, mistakeId, 1_700_000_200_000)
		expect(state.mistakeQueue[0]?.status).toBe("repaired")
		expect(state.summary.needsReviewConceptIds).toHaveLength(0)
	})
})
