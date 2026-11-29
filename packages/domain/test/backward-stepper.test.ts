import { describe, expect, it } from "@effect/vitest"
import { MachineTest } from "@typeonce/effect-machine/testing"
import { Effect } from "effect"
import {
	BackwardNodeId,
	BackwardStepperMachine,
	type BackwardTree
} from "../src/index"

const sampleTree: BackwardTree = {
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
			explanation: "Cong thuc the tich khi.",
			requiredNodeIds: [],
			distractorHint: "De bai khong cho the tich khi V."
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
			factLabel: "M = 160 g/mol",
			valueText: "160 g/mol"
		}
	]
}

describe("BackwardStepperMachine", () => {
	it.effect("transitions through wrong hint, correct rule selection, backward completion, and forward calculation", () =>
		Effect.gen(function*() {
			const trace = yield* MachineTest.run(BackwardStepperMachine, {
				input: sampleTree,
				events: [
					{ _tag: "StartStepping" },
					{
						_tag: "SelectCandidateRule",
						ruleNodeId: BackwardNodeId.makeUnsafe("rule-wrong-volume")
					},
					{ _tag: "DismissHint" },
					{
						_tag: "SelectCandidateRule",
						ruleNodeId: BackwardNodeId.makeUnsafe("rule-mass-from-mol")
					},
					{ _tag: "FlipToForward" }
				]
			})

			yield* MachineTest.verify(BackwardStepperMachine, trace)
			const finalStep = trace.steps[trace.steps.length - 1]
			expect(finalStep?.afterConfiguration).toContain("ForwardCalculation")
			expect(finalStep?.after.value.resolvedNodeIds).toEqual([
				BackwardNodeId.makeUnsafe("goal-mass"),
				BackwardNodeId.makeUnsafe("rule-mass-from-mol"),
				BackwardNodeId.makeUnsafe("given-mol"),
				BackwardNodeId.makeUnsafe("given-molar-mass")
			])
		})
	)

	it.effect("steps through a multi-hop BackwardTree with shared prerequisite deduplication and supports ResetTree", () =>
		Effect.gen(function*() {
			const multiHopTree: BackwardTree = {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-root"),
				nodes: [
					{
						_tag: "GoalNode",
						nodeId: BackwardNodeId.makeUnsafe("goal-root"),
						targetSymbol: "F",
						promptQuestion: "Tinh luc F?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-root"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode",
						nodeId: BackwardNodeId.makeUnsafe("rule-root"),
						formulaLatex: "F = m \\times a",
						explanation: "Dinh luat II Newton.",
						requiredNodeIds: [
							BackwardNodeId.makeUnsafe("goal-sub-a"),
							BackwardNodeId.makeUnsafe("goal-sub-shared")
						],
						distractorHint: undefined
					},
					{
						_tag: "GoalNode",
						nodeId: BackwardNodeId.makeUnsafe("goal-sub-a"),
						targetSymbol: "a",
						promptQuestion: "Tinh gia toc a?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-sub-a"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode",
						nodeId: BackwardNodeId.makeUnsafe("rule-sub-a"),
						formulaLatex: "a = \\frac{\\Delta v}{t}",
						explanation: "Cong thuc gia toc.",
						requiredNodeIds: [
							BackwardNodeId.makeUnsafe("goal-sub-shared"),
							BackwardNodeId.makeUnsafe("given-dv")
						],
						distractorHint: undefined
					},
					{
						_tag: "GoalNode",
						nodeId: BackwardNodeId.makeUnsafe("goal-sub-shared"),
						targetSymbol: "t",
						promptQuestion: "Tinh thoi gian t?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-sub-shared"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode",
						nodeId: BackwardNodeId.makeUnsafe("rule-sub-shared"),
						formulaLatex: "t = \\frac{s}{v}",
						explanation: "Thoi gian chuyen dong.",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("given-sv")],
						distractorHint: undefined
					},
					{
						_tag: "GivenFactNode",
						nodeId: BackwardNodeId.makeUnsafe("given-dv"),
						factLabel: "dv = 10 m/s",
						valueText: "10 m/s"
					},
					{
						_tag: "GivenFactNode",
						nodeId: BackwardNodeId.makeUnsafe("given-sv"),
						factLabel: "s/v = 2 s",
						valueText: "2 s"
					}
				]
			}

			const trace = yield* MachineTest.run(BackwardStepperMachine, {
				input: multiHopTree,
				events: [
					{ _tag: "StartStepping" },
					{
						_tag: "SelectCandidateRule",
						ruleNodeId: BackwardNodeId.makeUnsafe("rule-root")
					},
					{
						_tag: "SelectCandidateRule",
						ruleNodeId: BackwardNodeId.makeUnsafe("rule-sub-a")
					},
					{
						_tag: "SelectCandidateRule",
						ruleNodeId: BackwardNodeId.makeUnsafe("rule-sub-shared")
					},
					{ _tag: "ResetTree" }
				]
			})

			yield* MachineTest.verify(BackwardStepperMachine, trace)
			const completeStep = trace.steps[3]
			expect(completeStep?.afterConfiguration).toContain("BackwardComplete")
			expect(completeStep?.after.value.pendingTargetIds).toEqual([])

			const resetStep = trace.steps[4]
			expect(resetStep?.afterConfiguration).toContain("ViewingGoal")
			expect(resetStep?.after.value.resolvedNodeIds).toEqual([])
			expect(resetStep?.after.value.pendingTargetIds).toEqual([
				BackwardNodeId.makeUnsafe("goal-root")
			])

			const enHintTrace = yield* MachineTest.run(BackwardStepperMachine, {
				input: multiHopTree,
				events: [
					{ _tag: "StartStepping" },
					{
						_tag: "SelectCandidateRule",
						ruleNodeId: BackwardNodeId.makeUnsafe("rule-sub-a"),
						locale: "en"
					}
				]
			})
			expect(enHintTrace.steps[1]?.after.value).toBeDefined()
			const hintStepState = enHintTrace.steps[1]?.after.state
			expect(hintStepState?.path).toBe("RevealingHint")
			if (hintStepState?.path === "RevealingHint") {
				expect(hintStepState.value.hintMessage).toContain("does not directly solve")
			}
		})
	)
})
