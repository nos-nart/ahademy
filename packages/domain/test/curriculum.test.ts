import { describe, expect, it } from "@effect/vitest"
import { Effect, Exit } from "effect"
import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	inferEducationStageFromGradeLabel,
	QuestionId,
	resolveExerciseCounterfactualTwist,
	validateBackwardTree
} from "../src/index"

describe("Curriculum domain schemas and BackwardTree validation", () => {
	it.effect("accepts a valid BackwardTree where all leaves are GivenFactNodes", () =>
		Effect.gen(function*() {
			const pack = ConceptPack.makeUnsafe({
				conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
				version: 1,
				stage: "high_school",
				gradeOrTrack: "grade_10",
				subject: "chemistry",
				topicSlug: "luong-chat",
				title: "Tinh khoi luong chat tu so mol",
				realWorldHook: {
					phenomenonQuestion: "Lam sao nha may duoc pham pha dung lieu luong thuoc trong moi vien nen?",
					explanationMarkdown: "Nha hoa hoc dem phan tu theo bo goi la mol de can chinh xac khoi luong."
				},
				analogyBlock: {
					title: "Mol giong nhu mot ta trung ngoai cho",
					bodyMarkdown: "Thay vi dem tung qua trung, ta dem theo chuc hoac ta. Moi loai trung nang khac nhau."
				},
				backwardTree: {
					goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
					nodes: [
						{
							_tag: "GoalNode",
							nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
							targetSymbol: "m",
							promptQuestion: "De tinh khoi luong m cua Fe2O3, ta can cong thuc nao?",
							correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass-from-mol"),
							distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-wrong-volume")]
						},
						{
							_tag: "FormulaOrRuleNode",
							nodeId: BackwardNodeId.makeUnsafe("rule-mass-from-mol"),
							formulaLatex: "m = n \\times M",
							explanation: "Khoi luong bang so mol nhan voi khoi luong mol.",
							requiredNodeIds: [
								BackwardNodeId.makeUnsafe("given-mol"),
								BackwardNodeId.makeUnsafe("given-molar-mass")
							],
							distractorHint: undefined
						},
						{
							_tag: "FormulaOrRuleNode",
							nodeId: BackwardNodeId.makeUnsafe("rule-wrong-volume"),
							formulaLatex: "n = \\frac{V}{24.79}",
							explanation: "Cong thuc the tich khi o dkc.",
							requiredNodeIds: [],
							distractorHint: "De bai khong cho chat khi hay the tich V. Ta dang can tinh khoi luong m."
						},
						{
							_tag: "GivenFactNode",
							nodeId: BackwardNodeId.makeUnsafe("given-mol"),
							factLabel: "n = 0.2 mol",
							valueText: "0.2 mol"
						},
						{
							_tag: "GivenFactNode",
							nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
							factLabel: "M(Fe2O3) = 160 g/mol",
							valueText: "160 g/mol"
						}
					]
				},
				forwardExecution: {
					steps: [
						{
							stepNumber: 1,
							description: "Lay so mol n = 0.2 mol va M = 160 g/mol tu de bai.",
							latexExpression: "n = 0.2, \\quad M = 160"
						},
						{
							stepNumber: 2,
							description: "Ap dung cong thuc tinh khoi luong.",
							latexExpression: "m = 0.2 \\times 160 = 32\\text{ (g)}"
						}
					],
					finalAnswerText: "32 g"
				}
			})

			const validated = yield* validateBackwardTree(pack.backwardTree)
			expect(validated.goalNodeId).toBe(BackwardNodeId.makeUnsafe("goal-mass"))
		})
	)

	it.effect("rejects a BackwardTree when a FormulaOrRuleNode has no required inputs", () =>
		Effect.gen(function*() {
			const brokenTree = {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-1"),
						targetSymbol: "x",
						promptQuestion: "Find x",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-empty"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-empty"),
						formulaLatex: "x = y",
						explanation: "Missing leaf nodes",
						requiredNodeIds: [],
						distractorHint: undefined
					}
				]
			}

			const exit = yield* Effect.exit(validateBackwardTree(brokenTree))
			expect(Exit.isFailure(exit)).toBe(true)
		})
	)

	it.effect("rejects a BackwardTree when a FormulaOrRuleNode points directly to another FormulaOrRuleNode", () =>
		Effect.gen(function*() {
			const brokenTree = {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-1"),
						targetSymbol: "x",
						promptQuestion: "Find x",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-1"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-1"),
						formulaLatex: "x = y",
						explanation: "Direct rule-to-rule edge",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("rule-2")],
						distractorHint: undefined
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-2"),
						formulaLatex: "y = z",
						explanation: "Nested rule",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("given-z")],
						distractorHint: undefined
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("given-z"),
						factLabel: "z = 1",
						valueText: "1"
					}
				]
			}

			const exit = yield* Effect.exit(validateBackwardTree(brokenTree))
			expect(Exit.isFailure(exit)).toBe(true)
		})
	)

	it.effect("rejects a BackwardTree when GoalNode.correctRuleNodeId points to a GivenFactNode", () =>
		Effect.gen(function*() {
			const brokenTree = {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-1"),
						targetSymbol: "x",
						promptQuestion: "Find x",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("given-x"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("given-x"),
						factLabel: "x = 5",
						valueText: "5"
					}
				]
			}

			const exit = yield* Effect.exit(validateBackwardTree(brokenTree))
			expect(Exit.isFailure(exit)).toBe(true)
		})
	)

	it.effect("rejects a BackwardTree when GoalNode.distractorRuleNodeIds contains correctRuleNodeId", () =>
		Effect.gen(function*() {
			const brokenTree = {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-1"),
						targetSymbol: "x",
						promptQuestion: "Find x",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-1"),
						distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-1")]
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-1"),
						formulaLatex: "x = 2y",
						explanation: "Valid formula",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("given-y")],
						distractorHint: undefined
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("given-y"),
						factLabel: "y = 3",
						valueText: "3"
					}
				]
			}

			const exit = yield* Effect.exit(validateBackwardTree(brokenTree))
			expect(Exit.isFailure(exit)).toBe(true)
		})
	)

	it("infers education stage accurately from grade_6, grade_6_clc_prep, and Lop 8 labels, and keeps twist permutation locale-invariant", () => {
		expect(inferEducationStageFromGradeLabel("grade_6")).toBe("middle")
		expect(inferEducationStageFromGradeLabel("grade_6_clc_prep")).toBe("primary")
		expect(inferEducationStageFromGradeLabel("Lớp 8")).toBe("middle")
		expect(inferEducationStageFromGradeLabel("Grade 8")).toBe("middle")
		expect(inferEducationStageFromGradeLabel("grade_11")).toBe("high_school")

		const ex = {
			exerciseId: "ex-twist-parity",
			title: "Balance force",
			difficulty: "basic" as const,
			question: {
				_tag: "MultipleChoiceQuestion" as const,
				questionId: QuestionId.makeUnsafe("q-twist-parity"),
				promptMarkdown: "Test question",
				options: ["A", "B", "C", "D"] as const,
				correctOptionIndex: 0 as const,
				explanationMarkdown: "Explanation"
			},
			solutionMethods: [
				{
					methodId: "m1",
					label: "Method 1",
					whenToUse: "Direct",
					comparisonNote: "Fast",
					steps: []
				},
				{
					methodId: "m2",
					label: "Method 2",
					whenToUse: "Shifted",
					comparisonNote: "Alternative",
					steps: []
				}
			]
		}
		const twistVi = resolveExerciseCounterfactualTwist(ex, undefined, "vi")
		const twistEn = resolveExerciseCounterfactualTwist(ex, undefined, "en")
		expect(twistVi.correctOptionIndex).toBe(twistEn.correctOptionIndex)
	})
})
