import type {
	BackwardTree,
	ConceptPack,
	CounterfactualTwist,
	FormulaOrRuleNode,
	GoalNode,
	PracticeExercise,
	ProblemType
} from "../../curriculum"
import type { BackwardNodeId } from "../../ids"

export interface MethodRecognitionOption {
	readonly methodId: string
	readonly label: string
	readonly whenToUse: string
	readonly comparisonNote: string
}

export interface MethodRecognitionCheck {
	readonly problemTypeId: string
	readonly scenarioSignal: string
	readonly options: ReadonlyArray<MethodRecognitionOption>
	readonly correctMethodId: string
}

export interface MisconceptionTrapRuleSummary {
	readonly nodeId: BackwardNodeId
	readonly formulaLatex: string
	readonly explanation: string
	readonly distractorHint?: string | undefined
}

export interface MisconceptionTrapCheck {
	readonly goalNodeId: BackwardNodeId
	readonly targetSymbol: string
	readonly promptQuestion: string
	readonly correctRule: MisconceptionTrapRuleSummary
	readonly trapRule: MisconceptionTrapRuleSummary & {
		readonly distractorHint: string
	}
}

export interface ActiveIntuitionCheckBundle {
	readonly methodRecognition?: MethodRecognitionCheck | undefined
	readonly misconceptionTrap?: MisconceptionTrapCheck | undefined
}

function extractTrapFromTree(
	tree: BackwardTree
): MisconceptionTrapCheck | undefined {
	const goal = tree.nodes.find(
		(node): node is GoalNode =>
			node._tag === "GoalNode" && node.nodeId === tree.goalNodeId
	)
	if (goal === undefined) {
		return undefined
	}

	const ruleNodes = tree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)
	const correctRule = ruleNodes.find(
		(node) => node.nodeId === goal.correctRuleNodeId
	)
	const firstDistractorId = goal.distractorRuleNodeIds[0]
	const trapRule =
		firstDistractorId !== undefined
			? ruleNodes.find((node) => node.nodeId === firstDistractorId)
			: ruleNodes.find((node) => node.nodeId !== goal.correctRuleNodeId)

	if (correctRule === undefined || trapRule === undefined) {
		return undefined
	}

	return {
		goalNodeId: goal.nodeId,
		targetSymbol: goal.targetSymbol,
		promptQuestion: goal.promptQuestion,
		correctRule: {
			nodeId: correctRule.nodeId,
			formulaLatex: correctRule.formulaLatex,
			explanation: correctRule.explanation
		},
		trapRule: {
			nodeId: trapRule.nodeId,
			formulaLatex: trapRule.formulaLatex,
			explanation: trapRule.explanation,
			distractorHint:
				trapRule.distractorHint ??
				"Công thức nhiễu không thỏa mãn điều kiện bảo toàn hoặc trạng thái cân bằng của bài toán."
		}
	}
}

export function deriveMethodRecognitionAndTrapCheck(
	pack: ConceptPack,
	problemType?: ProblemType | undefined,
	methodIndex = 0
): ActiveIntuitionCheckBundle {
	const activeProblemType = problemType ?? pack.problemTypes?.[0]
	const methods = activeProblemType?.methods ?? []
	const targetMethod = methods[methodIndex] ?? methods[0]

	const methodRecognition: MethodRecognitionCheck | undefined =
		activeProblemType !== undefined &&
		methods.length >= 2 &&
		targetMethod !== undefined
			? {
					problemTypeId: activeProblemType.typeId,
					scenarioSignal: targetMethod.whenToUse,
					options: methods.map((m) => ({
						methodId: m.methodId,
						label: m.label,
						whenToUse: m.whenToUse,
						comparisonNote: m.comparisonNote
					})),
					correctMethodId: targetMethod.methodId
				}
			: undefined

	const activeTree = targetMethod?.backwardTree ?? pack.backwardTree
	const misconceptionTrap =
		extractTrapFromTree(activeTree) ?? extractTrapFromTree(pack.backwardTree)

	return {
		...(methodRecognition !== undefined ? { methodRecognition } : {}),
		...(misconceptionTrap !== undefined ? { misconceptionTrap } : {})
	}
}

export function resolveExerciseCounterfactualTwist(
	exercise: PracticeExercise,
	problemType: ProblemType | undefined,
	locale: "vi" | "en" = "vi"
): CounterfactualTwist {
	if (exercise.whatIfTwist !== undefined) {
		return exercise.whatIfTwist
	}

	const primaryMethod = exercise.solutionMethods[0]
	const alternativeMethod =
		exercise.solutionMethods[1] ?? problemType?.methods[1]

	if (alternativeMethod !== undefined && primaryMethod !== undefined) {
		if (locale === "en") {
			return {
				promptMarkdown: `**What-If Twist:** Suppose the problem setup shifts so that: *"${alternativeMethod.whenToUse}"* — how should you adapt your strategy?`,
				options: [
					`Switch to ${alternativeMethod.label} (${alternativeMethod.comparisonNote})`,
					`Keep forcing ${primaryMethod.label} even when its assumptions no longer hold`,
					"Skip setting up the conservation/equilibrium relation and guess from the units"
				],
				correctOptionIndex: 0,
				explanationMarkdown: `When the signal matches *"${alternativeMethod.whenToUse}"*, switching to **${alternativeMethod.label}** works best because: ${alternativeMethod.comparisonNote}`
			}
		}

		return {
			promptMarkdown: `**Thử thách Đổi giả thiết (What-If):** Nếu đề bài đổi dữ kiện sang tình huống: *"${alternativeMethod.whenToUse}"* thì hướng xử lý tối ưu nhất là gì?`,
			options: [
				`Chuyển sang ${alternativeMethod.label} (${alternativeMethod.comparisonNote})`,
				`Giữ nguyên máy móc ${primaryMethod.label} dù dữ kiện đã thay đổi`,
				"Thay trực tiếp số liệu ban đầu vào biểu thức cuối mà không xét bản chất"
			],
			correctOptionIndex: 0,
			explanationMarkdown: `Khi xuất hiện dấu hiệu *"${alternativeMethod.whenToUse}"*, áp dụng **${alternativeMethod.label}** là tối ưu nhất vì: ${alternativeMethod.comparisonNote}`
		}
	}

	if (locale === "en") {
		return {
			promptMarkdown:
				"**What-If Twist:** Why must we verify the core condition of this problem type before substituting numbers?",
			options: [
				`Because the formula only holds under the recognition signal: "${problemType?.recognitionSignals ?? "equilibrium / conservation condition"}"`,
				"Because any initial number can be plugged directly into the final formula",
				"Because units do not affect the numerical result"
			],
			correctOptionIndex: 0,
			explanationMarkdown: exercise.question.explanationMarkdown
		}
	}

	return {
		promptMarkdown:
			"**Thử thách Đổi giả thiết (What-If):** Vì sao cần kiểm tra điều kiện bản chất trước khi thay số vào công thức cuối?",
		options: [
			`Vì công thức chỉ đúng khi thỏa mãn dấu hiệu: "${problemType?.recognitionSignals ?? "điều kiện cân bằng / bảo toàn"}"`,
			"Vì có thể lấy bất kỳ số liệu ban đầu nào thay thẳng vào công thức cuối",
			"Vì hệ số tỉ lượng không ảnh hưởng đến đáp số"
		],
		correctOptionIndex: 0,
		explanationMarkdown: exercise.question.explanationMarkdown
	}
}
