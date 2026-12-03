// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	BackwardNodeId,
	type BackwardTree,
	type QuestionAiCoachingRequest
} from "@ahademy/domain"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
	BackwardStepperDrill,
	type BackwardRuleSelectionOutcome
} from "../src/BackwardStepperDrill"
import { ConceptReader } from "../src/ConceptReader"
import { InteractiveLabDrill } from "../src/InteractiveLabDrill"

afterEach(() => {
	cleanup()
})

describe("Wave 2 Deep Understanding Loop interactions", () => {
	it("renders visual branching BackwardTree, preserves context on wrong rule hints, and supports Replay", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const onAskAi = vi.fn()
		const view = render(
			<BackwardStepperDrill
				resetKey={pack.conceptId}
				tree={pack.backwardTree}
				forwardExecution={pack.forwardExecution}
				onAskAiAboutStep={onAskAi}
			/>
		)

		expect(
			view.container.querySelector('[data-slot="backward-visual-tree"]')
		).toBeTruthy()
		expect(
			view.container.querySelector('[data-slot="backward-tree-goal-node"]')
		).toBeTruthy()

		fireEvent.click(
			screen.getByRole("button", { name: "Bắt đầu suy luận ngược" })
		)

		const rootGoal = pack.backwardTree.nodes.find(
			(node) => node.nodeId === pack.backwardTree.goalNodeId
		)
		expect(rootGoal?._tag).toBe("GoalNode")
		if (rootGoal?._tag !== "GoalNode") {
			return
		}

		const ruleButtons = view.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="backward-candidate-rule-btn"]'
		)
		const rules = pack.backwardTree.nodes.filter(
			(node) => node._tag === "FormulaOrRuleNode"
		)
		const rootCandidateRules = rules.filter(
			(rule) =>
				rule.nodeId === rootGoal.correctRuleNodeId ||
				rootGoal.distractorRuleNodeIds.includes(rule.nodeId)
		)
		expect(ruleButtons.length).toBe(rootCandidateRules.length)
		const wrongIdx = rootCandidateRules.findIndex(
			(rule) => rule.nodeId !== rootGoal.correctRuleNodeId
		)
		if (wrongIdx >= 0 && ruleButtons[wrongIdx] !== undefined) {
			fireEvent.click(ruleButtons[wrongIdx])
			expect(
				view.container.querySelector('[data-slot="backward-hint-panel"]')
			).toBeTruthy()
			expect(
				view.container.querySelector('[data-slot="backward-visual-tree"]')
			).toBeTruthy()
			const askAiBtn = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="backward-hint-ask-ai-btn"]'
			)
			expect(askAiBtn).toBeTruthy()
			if (askAiBtn !== null) {
				fireEvent.click(askAiBtn)
				expect(onAskAi).toHaveBeenCalledTimes(1)
			}
			fireEvent.click(
				screen.getByRole("button", { name: "Thử chọn lại công thức khác" })
			)
		}

		let safety = 0
		while (
			view.container.querySelector('[data-slot="backward-replay-btn"]') ===
				null &&
			safety < 10
		) {
			safety += 1
			const activeGoalNode = view.container.querySelector(
				'[data-slot="backward-tree-goal-node"][data-status="active"]'
			)
			expect(activeGoalNode).toBeTruthy()
			const buttons = view.container.querySelectorAll<HTMLButtonElement>(
				'[data-slot="backward-candidate-rule-btn"]'
			)
			const candidateGoal = pack.backwardTree.nodes.find(
				(n) =>
					n._tag === "GoalNode" &&
					activeGoalNode?.textContent?.includes(n.promptQuestion)
			)
			if (candidateGoal?._tag !== "GoalNode") {
				break
			}
			const hopCandidateRules = rules.filter(
				(r) =>
					r.nodeId === candidateGoal.correctRuleNodeId ||
					candidateGoal.distractorRuleNodeIds.includes(r.nodeId)
			)
			expect(buttons.length).toBe(hopCandidateRules.length)
			const correctIdx = hopCandidateRules.findIndex(
				(r) => r.nodeId === candidateGoal.correctRuleNodeId
			)
			if (correctIdx >= 0 && buttons[correctIdx] !== undefined) {
				fireEvent.click(buttons[correctIdx])
			} else {
				break
			}
		}

		expect(
			view.container.querySelector('[data-slot="backward-tree-formula-node"]')
		).toBeTruthy()
		expect(
			view.container.querySelector('[data-slot="backward-tree-given-node"]')
		).toBeTruthy()
		const replayBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="backward-replay-btn"]'
		)
		expect(replayBtn).toBeTruthy()
		if (replayBtn !== null) {
			fireEvent.click(replayBtn)
		}
		expect(
			screen.getByRole("button", { name: "Bắt đầu suy luận ngược" })
		).toBeTruthy()
	})

	it("renders tilting Balance Scale SVG and non-spoiling directional hints in InteractiveLabDrill", () => {
		const balancePack = HIGH_SCHOOL_SEED_PACKS.find(
			(pack) => pack.interactiveLab?._tag === "BalanceScaleManipulative"
		)
		expect(balancePack?.interactiveLab?._tag).toBe("BalanceScaleManipulative")
		if (balancePack?.interactiveLab?._tag !== "BalanceScaleManipulative") {
			return
		}
		const lab = balancePack.interactiveLab
		const view = render(
			<InteractiveLabDrill resetKey={balancePack.conceptId} lab={lab} />
		)

		const predictButtons = view.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="interactive-lab-predict-option"]'
		)
		expect(predictButtons.length).toBeGreaterThan(0)
		fireEvent.click(predictButtons[0]!)
		fireEvent.click(
			view.container.querySelector<HTMLButtonElement>(
				'[data-slot="interactive-lab-start-manipulation-btn"]'
			)!
		)

		expect(
			view.container.querySelector('[data-slot="balance-scale-svg"]')
		).toBeTruthy()

		fireEvent.click(
			view.container.querySelector<HTMLButtonElement>(
				'[data-slot="interactive-lab-check-goal-btn"]'
			)!
		)
		const feedback = view.container.querySelector(
			'[data-slot="interactive-lab-feedback"]'
		)
		expect(feedback).toBeTruthy()
		expect(feedback?.textContent ?? "").not.toContain(
			String(lab.targetRightWeight)
		)
	})

	it("guards blank practice checks, hides wrong-answer solutions behind opt-in details, and forwards studentAttemptMarkdown to AI", () => {
		const chemPack = HIGH_SCHOOL_SEED_PACKS.find(
			(pack) => pack.conceptId === "chem-11-chemical-equilibrium"
		)!
		const aiCalls: Array<QuestionAiCoachingRequest> = []
		const view = render(
			<ConceptReader
				resetKey={chemPack.conceptId}
				pack={chemPack}
				onAskAiAboutExercise={(req) => aiCalls.push(req)}
			/>
		)

		const firstExerciseCard = view.container.querySelector(
			'[data-slot="practice-exercise-card"]'
		)!
		const checkBtn = firstExerciseCard.querySelector<HTMLButtonElement>(
			'[data-slot="check-practice-answer-btn"]'
		)!
		fireEvent.click(checkBtn)

		const emptyFeedback = firstExerciseCard.querySelector(
			'[data-slot="practice-verification-feedback"]'
		)
		expect(emptyFeedback?.getAttribute("data-outcome")).toBe("empty")
		expect(
			view.container.querySelector('[data-slot="topic-mistake-repair-banner"]')
		).toBeNull()

		const firstExercise = chemPack.problemTypes?.[0]?.practiceExercises?.[0]
		if (firstExercise?.question._tag === "MultipleChoiceQuestion") {
			const wrongOptionIdx =
				firstExercise.question.correctOptionIndex === 0 ? 1 : 0
			const optionButtons =
				firstExerciseCard.querySelectorAll<HTMLButtonElement>(
					'[data-slot="practice-mcq-option-btn"]'
				)
			fireEvent.click(optionButtons[wrongOptionIdx]!)
			fireEvent.click(checkBtn)

			const wrongFeedback = firstExerciseCard.querySelector(
				'[data-slot="practice-verification-feedback"]'
			)
			expect(wrongFeedback?.getAttribute("data-outcome")).toBe("incorrect")
			const spoilerDetails = firstExerciseCard.querySelector(
				'[data-slot="practice-spoiler-explanation"]'
			)
			expect(spoilerDetails).toBeTruthy()
			expect(spoilerDetails?.hasAttribute("open")).toBe(false)

			const askAiBtn = firstExerciseCard.querySelector<HTMLButtonElement>(
				'[data-slot="practice-ask-ai-btn"]'
			)!
			fireEvent.click(askAiBtn)
			expect(aiCalls).toHaveLength(1)
			expect(aiCalls[0]?.studentAttemptMarkdown?.length ?? 0).toBeGreaterThan(0)
		}
	})

	it("renders balanced beam and target value cleanly on fractional BalanceScale stepWeight and only marks isTreeComplete on the final hop", () => {
		const balanceView = render(
			<InteractiveLabDrill
				resetKey="fractional-balance-test"
				lab={{
					_tag: "BalanceScaleManipulative",
					title: "Fractional Balance",
					instructionMarkdown: "Add 0.1 kg weights to reach 0.3 kg.",
					leftPanLabel: "Known",
					rightPanLabel: "Test",
					unitLabel: "kg",
					initialRightWeight: 0,
					targetRightWeight: 0.3,
					stepWeight: 0.1,
					deductionTakeawayMarkdown: "0.3 kg balances both pans.",
					prediction: {
						questionMarkdown: "How much?",
						options: ["0.2", "0.3", "0.4"],
						correctOptionIndex: 1,
						explanationMarkdown: "0.3 kg balances"
					}
				}}
			/>
		)
		const predictBtns = balanceView.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="interactive-lab-predict-option"]'
		)
		fireEvent.click(predictBtns[1]!)
		fireEvent.click(
			balanceView.container.querySelector<HTMLButtonElement>(
				'[data-slot="interactive-lab-start-manipulation-btn"]'
			)!
		)
		const incBtn = balanceView.container.querySelector<HTMLButtonElement>(
			'[data-slot="balance-weight-inc"]'
		)!
		fireEvent.click(incBtn)
		fireEvent.click(incBtn)
		fireEvent.click(incBtn)
		const beam = balanceView.container.querySelector(
			'[data-slot="balance-scale-beam"]'
		) as SVGGElement
		expect(beam.getAttribute("style")).toContain("rotate(0deg)")
		expect(
			balanceView.container.querySelector('[data-slot="balance-scale-status"]')
				?.className
		).toContain("text-success")
		balanceView.unmount()

		const multiHopTree: BackwardTree = {
			goalNodeId: BackwardNodeId.makeUnsafe("g-top"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("g-top"),
					targetSymbol: "E",
					promptQuestion: "Find E",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("r-top"),
					distractorRuleNodeIds: []
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("r-top"),
					formulaLatex: "E = mc^2",
					explanation: "Relativity",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("g-sub")]
				},
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("g-sub"),
					targetSymbol: "m",
					promptQuestion: "Find m",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("r-sub"),
					distractorRuleNodeIds: []
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("r-sub"),
					formulaLatex: "m = \\rho V",
					explanation: "Density",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("f-rho")]
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("f-rho"),
					factLabel: "rho = 1",
					valueText: "1"
				}
			]
		}
		const outcomes: Array<BackwardRuleSelectionOutcome> = []
		const stepperView = render(
			<BackwardStepperDrill
				resetKey="multi-hop-credit"
				tree={multiHopTree}
				onSelectRuleOutcome={(o) => outcomes.push(o)}
			/>
		)
		fireEvent.click(
			screen.getByRole("button", { name: "Bắt đầu suy luận ngược" })
		)
		const hop1Btns = stepperView.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="backward-candidate-rule-btn"]'
		)
		expect(hop1Btns).toHaveLength(1)
		fireEvent.click(hop1Btns[0]!)
		expect(outcomes.map((o) => [o.ruleNodeId, o.isCorrect, o.isTreeComplete])).toEqual([
			["r-top", true, false]
		])

		const hop2Btns = stepperView.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="backward-candidate-rule-btn"]'
		)
		expect(hop2Btns).toHaveLength(1)
		fireEvent.click(hop2Btns[0]!)
		expect(outcomes.map((o) => [o.ruleNodeId, o.isCorrect, o.isTreeComplete])).toEqual([
			["r-top", true, false],
			["r-sub", true, true]
		])
	})
})
