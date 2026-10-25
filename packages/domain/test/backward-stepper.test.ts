import { describe, expect, it } from "@effect/vitest"
import { MachineTest } from "@typeonce/effect-machine/testing"
import { Effect } from "effect"
import {
	BackwardNodeId,
	BackwardStepperMachine,
	type BackwardTree
} from "../src/index.js"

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
})
