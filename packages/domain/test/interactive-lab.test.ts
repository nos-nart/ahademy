import { describe, expect, it } from "@effect/vitest"
import { MachineTest } from "@typeonce/effect-machine/testing"
import { Effect, Schema } from "effect"
import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	type InteractiveLabBlock,
	InteractiveLabMachine,
	matchInteractiveLab,
	STAGE_EN_LABELS,
	STAGE_VI_LABELS
} from "../src/index"

const sampleBarModelLab: InteractiveLabBlock = {
	_tag: "BarModelManipulative",
	title: "Mô hình Sơ đồ đoạn thẳng Tổng - Tỉ",
	instructionMarkdown:
		"Điều chỉnh số phần bằng nhau của Nam và Minh sao cho tỉ số là 2:3 và tổng là 50 viên bi.",
	prediction: {
		questionMarkdown:
			"Nếu Nam có 2 phần bằng nhau và Minh có 3 phần bằng nhau thì tổng cộng có bao nhiêu phần bằng nhau?",
		options: ["5 phần bằng nhau", "6 phần bằng nhau", "1 phần bằng nhau"],
		correctOptionIndex: 0,
		explanationMarkdown:
			"Ta lấy số phần của Nam cộng số phần của Minh: 2 + 3 = 5 phần bằng nhau."
	},
	totalLabel: "Tổng số bi của hai bạn",
	totalValue: 50,
	unitNoun: "viên bi",
	segments: [
		{
			segmentId: "nam",
			label: "Số bi của Nam",
			initialPartsCount: 1,
			targetPartsCount: 2
		},
		{
			segmentId: "minh",
			label: "Số bi của Minh",
			initialPartsCount: 1,
			targetPartsCount: 3
		}
	],
	deductionTakeawayMarkdown:
		"Khi tổng 5 phần ứng với 50 viên bi, giá trị 1 phần là 50 : 5 = 10 viên bi."
}

describe("InteractiveLabMachine and K-12 Stage Schema", () => {
	it.effect(
		"transitions through Predicting, PredictionReviewed, Manipulating, and Synthesizing and supports ResetLab",
		() =>
			Effect.gen(function*() {
				const trace = yield* MachineTest.run(InteractiveLabMachine, {
					input: sampleBarModelLab,
					events: [
						{ _tag: "SubmitPrediction", optionIndex: 0 },
						{ _tag: "StartManipulation" },
						{
							_tag: "EvaluateManipulation",
							isGoalReached: false,
							feedbackMessage: "Chưa đủ 5 phần bằng nhau theo tỉ số 2:3."
						},
						{
							_tag: "EvaluateManipulation",
							isGoalReached: true,
							feedbackMessage: undefined
						},
						{ _tag: "ResetLab" }
					]
				})

				yield* MachineTest.verify(InteractiveLabMachine, trace)
				expect(trace.steps[0]?.afterConfiguration).toContain(
					"PredictionReviewed"
				)
				expect(trace.steps[0]?.after.value.predictionCorrect).toBe(true)
				expect(trace.steps[1]?.afterConfiguration).toContain("Manipulating")
				expect(trace.steps[2]?.afterConfiguration).toContain("Manipulating")
				expect(trace.steps[2]?.after.value.manipulationAttempts).toBe(1)
				expect(trace.steps[3]?.afterConfiguration).toContain("Synthesizing")
				expect(trace.steps[3]?.after.value.manipulationAttempts).toBe(2)
				expect(trace.steps[4]?.afterConfiguration).toContain("Predicting")
				expect(trace.steps[4]?.after.value.manipulationAttempts).toBe(0)
			})
	)

	it("dispatches all 4 InteractiveLabBlock variants through matchInteractiveLab and validates CPA ConceptPack fields", () => {
		const tagLabel = matchInteractiveLab(sampleBarModelLab, {
			BarModelManipulative: (lab) => `bar:${lab.segments.length}`,
			BalanceScaleManipulative: (lab) => `scale:${lab.targetRightWeight}`,
			ParameterSandboxManipulative: (lab) => `sandbox:${lab.targetValue}`,
			LogicTileSorterManipulative: (lab) => `sorter:${lab.tiles.length}`
		})
		expect(tagLabel).toBe("bar:2")
		expect(STAGE_VI_LABELS.primary).toBe("Tiểu học")
		expect(STAGE_VI_LABELS.middle).toBe("THCS")
		expect(STAGE_EN_LABELS.primary).toBe("Primary School")
		expect(STAGE_EN_LABELS.middle).toBe("Secondary School")

		const decoded = Schema.decodeUnknownSync(ConceptPack)({
			conceptId: ConceptId.makeUnsafe("math-5-sum-ratio-bar-model"),
			version: 1,
			stage: "primary",
			gradeOrTrack: "grade_5",
			subject: "math",
			topicSlug: "tong-ti-so-do",
			title: "Bài toán Tổng - Tỉ bằng Sơ đồ đoạn thẳng",
			realWorldHook: {
				phenomenonQuestion: "Làm sao chia 50 viên bi theo tỉ số 2:3 không cần đặt ẩn x?",
				explanationMarkdown: "Vẽ sơ đồ đoạn thẳng giúp nhìn thấy ngay tổng số phần bằng nhau."
			},
			analogyBlock: {
				title: "Chia bánh thành các phần bằng nhau",
				bodyMarkdown: "Mỗi phần như một hộp quà có số viên bi giống hệt nhau."
			},
			interactiveLab: sampleBarModelLab,
			backwardTree: {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-nam"),
				nodes: [
					{
						_tag: "GoalNode",
						nodeId: BackwardNodeId.makeUnsafe("goal-nam"),
						targetSymbol: "Số bi của Nam",
						promptQuestion: "Muốn tìm số bi của Nam (2 phần), ta cần biết gì trước?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-unit-part"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode",
						nodeId: BackwardNodeId.makeUnsafe("rule-unit-part"),
						formulaLatex: "\\text{Giá trị 1 phần} = 50 : (2 + 3)",
						explanation: "Lấy tổng chia cho tổng số phần bằng nhau.",
						representationMode: "pictorial_bar",
						visualCueText: "[ Phần 1 ][ Phần 2 ] + [ Phần 1 ][ Phần 2 ][ Phần 3 ] = 50",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("given-sum")]
					},
					{
						_tag: "GivenFactNode",
						nodeId: BackwardNodeId.makeUnsafe("given-sum"),
						factLabel: "Tổng = 50 viên bi, tỉ số 2:3"
					}
				]
			},
			forwardExecution: {
				steps: [
					{
						stepNumber: 1,
						description: "Tổng số phần bằng nhau là 2 + 3 = 5 (phần).",
						latexExpression: "2 + 3 = 5\\text{ (phần)}"
					}
				],
				finalAnswerText: "20 viên bi và 30 viên bi"
			}
		})

		expect(decoded.stage).toBe("primary")
		expect(decoded.interactiveLab?._tag).toBe("BarModelManipulative")
	})
})
