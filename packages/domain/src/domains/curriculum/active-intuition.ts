import {
	type BackwardTree,
	type ConceptPack,
	type CounterfactualTwist,
	ExamQuestion,
	type FormulaOrRuleNode,
	type GoalNode,
	type PracticeExercise,
	type ProblemType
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
	readonly orderedRules: readonly [
		MisconceptionTrapRuleSummary,
		MisconceptionTrapRuleSummary
	]
}

export interface ActiveIntuitionCheckBundle {
	readonly methodRecognition?: MethodRecognitionCheck | undefined
	readonly misconceptionTrap?: MisconceptionTrapCheck | undefined
}

export function hashStringDeterministic(seed: string): number {
	let hash = 0x811c9dc5
	for (let i = 0; i < seed.length; i++) {
		hash ^= seed.charCodeAt(i)
		hash = Math.imul(hash, 0x01000193)
	}
	return hash >>> 0
}

export function permuteThreeOptions(
	options: readonly [string, string, string],
	correctIndex: 0 | 1 | 2,
	seed: string
): {
	readonly options: readonly [string, string, string]
	readonly correctOptionIndex: 0 | 1 | 2
} {
	const shift = (hashStringDeterministic(seed) % 3) as 0 | 1 | 2
	if (shift === 0) {
		return { options, correctOptionIndex: correctIndex }
	}
	const tagged = [
		{ text: options[0], isCorrect: correctIndex === 0 },
		{ text: options[1], isCorrect: correctIndex === 1 },
		{ text: options[2], isCorrect: correctIndex === 2 }
	] as const
	const rotated = [
		tagged[shift]!,
		tagged[(shift + 1) % 3]!,
		tagged[(shift + 2) % 3]!
	] as const
	const nextCorrect = rotated.findIndex((item) => item.isCorrect) as 0 | 1 | 2
	return {
		options: [rotated[0].text, rotated[1].text, rotated[2].text],
		correctOptionIndex: nextCorrect
	}
}

export function permuteFourOptions(
	options: readonly [string, string, string, string],
	correctIndex: 0 | 1 | 2 | 3,
	seed: string
): {
	readonly options: readonly [string, string, string, string]
	readonly correctOptionIndex: 0 | 1 | 2 | 3
} {
	const shift = (hashStringDeterministic(seed) % 4) as 0 | 1 | 2 | 3
	if (shift === 0) {
		return { options, correctOptionIndex: correctIndex }
	}
	const tagged = [
		{ text: options[0], isCorrect: correctIndex === 0 },
		{ text: options[1], isCorrect: correctIndex === 1 },
		{ text: options[2], isCorrect: correctIndex === 2 },
		{ text: options[3], isCorrect: correctIndex === 3 }
	] as const
	const rotated = [
		tagged[shift]!,
		tagged[(shift + 1) % 4]!,
		tagged[(shift + 2) % 4]!,
		tagged[(shift + 3) % 4]!
	] as const
	const nextCorrect = rotated.findIndex((item) => item.isCorrect) as
		| 0
		| 1
		| 2
		| 3
	return {
		options: [
			rotated[0].text,
			rotated[1].text,
			rotated[2].text,
			rotated[3].text
		],
		correctOptionIndex: nextCorrect
	}
}

function extractTrapFromTree(
	tree: BackwardTree,
	locale: "vi" | "en" = "vi"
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

	const correctSummary: MisconceptionTrapRuleSummary = {
		nodeId: correctRule.nodeId,
		formulaLatex: correctRule.formulaLatex,
		explanation: correctRule.explanation
	}
	const trapSummary: MisconceptionTrapRuleSummary & {
		readonly distractorHint: string
	} = {
		nodeId: trapRule.nodeId,
		formulaLatex: trapRule.formulaLatex,
		explanation: trapRule.explanation,
		distractorHint:
			trapRule.distractorHint ??
			(locale === "en"
				? "This distractor formula violates the conservation or equilibrium condition for the problem."
				: "Công thức nhiễu không thỏa mãn điều kiện bảo toàn hoặc trạng thái cân bằng của bài toán.")
	}
	const swapTrapFirst =
		hashStringDeterministic(
			`${goal.nodeId}:${correctRule.nodeId}:${trapRule.nodeId}`
		) %
			2 ===
		1

	return {
		goalNodeId: goal.nodeId,
		targetSymbol: goal.targetSymbol,
		promptQuestion: goal.promptQuestion,
		correctRule: correctSummary,
		trapRule: trapSummary,
		orderedRules: swapTrapFirst
			? [trapSummary, correctSummary]
			: [correctSummary, trapSummary]
	}
}

export function deriveMethodRecognitionAndTrapCheck(
	pack: ConceptPack,
	problemType?: ProblemType | undefined,
	methodIndex = 0,
	locale: "vi" | "en" = "vi"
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
		extractTrapFromTree(activeTree, locale) ??
		extractTrapFromTree(pack.backwardTree, locale)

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
			const permuted = permuteThreeOptions(
				[
					`Switch to ${alternativeMethod.label} (${alternativeMethod.comparisonNote})`,
					`Keep forcing ${primaryMethod.label} even when its assumptions no longer hold`,
					"Skip setting up the conservation/equilibrium relation and guess from the units"
				],
				0,
				`twist:${exercise.exerciseId}`
			)
			return {
				promptMarkdown: `**What-If Twist:** Suppose the problem setup shifts so that: *"${alternativeMethod.whenToUse}"* — how should you adapt your strategy?`,
				options: permuted.options,
				correctOptionIndex: permuted.correctOptionIndex,
				explanationMarkdown: `When the signal matches *"${alternativeMethod.whenToUse}"*, switching to **${alternativeMethod.label}** works best because: ${alternativeMethod.comparisonNote}`
			}
		}

		const permuted = permuteThreeOptions(
			[
				`Chuyển sang ${alternativeMethod.label} (${alternativeMethod.comparisonNote})`,
				`Giữ nguyên máy móc ${primaryMethod.label} dù dữ kiện đã thay đổi`,
				"Thay trực tiếp số liệu ban đầu vào biểu thức cuối mà không xét bản chất"
			],
			0,
			`twist:${exercise.exerciseId}`
		)
		return {
			promptMarkdown: `**Thử thách Đổi giả thiết (What-If):** Nếu đề bài đổi dữ kiện sang tình huống: *"${alternativeMethod.whenToUse}"* thì hướng xử lý tối ưu nhất là gì?`,
			options: permuted.options,
			correctOptionIndex: permuted.correctOptionIndex,
			explanationMarkdown: `Khi xuất hiện dấu hiệu *"${alternativeMethod.whenToUse}"*, áp dụng **${alternativeMethod.label}** là tối ưu nhất vì: ${alternativeMethod.comparisonNote}`
		}
	}

	if (locale === "en") {
		const permuted = permuteThreeOptions(
			[
				`Because the formula only holds under the recognition signal: "${problemType?.recognitionSignals ?? "equilibrium / conservation condition"}"`,
				"Because any initial number can be plugged directly into the final formula",
				"Because units do not affect the numerical result"
			],
			0,
			`twist-fallback:${exercise.exerciseId}`
		)
		return {
			promptMarkdown:
				"**What-If Twist:** Why must we verify the core condition of this problem type before substituting numbers?",
			options: permuted.options,
			correctOptionIndex: permuted.correctOptionIndex,
			explanationMarkdown: exercise.question.explanationMarkdown
		}
	}

	const permuted = permuteThreeOptions(
		[
			`Vì công thức chỉ đúng khi thỏa mãn dấu hiệu: "${problemType?.recognitionSignals ?? "điều kiện cân bằng / bảo toàn"}"`,
			"Vì có thể lấy bất kỳ số liệu ban đầu nào thay thẳng vào công thức cuối",
			"Vì hệ số tỉ lượng không ảnh hưởng đến đáp số"
		],
		0,
		`twist-fallback:${exercise.exerciseId}`
	)
	return {
		promptMarkdown:
			"**Thử thách Đổi giả thiết (What-If):** Vì sao cần kiểm tra điều kiện bản chất trước khi thay số vào công thức cuối?",
		options: permuted.options,
		correctOptionIndex: permuted.correctOptionIndex,
		explanationMarkdown: exercise.question.explanationMarkdown
	}
}

export function diversifyConceptPackOptions(pack: ConceptPack): ConceptPack {
	const diversifiedLab =
		pack.interactiveLab !== undefined
			? (() => {
					const perm = permuteThreeOptions(
						pack.interactiveLab.prediction.options,
						pack.interactiveLab.prediction.correctOptionIndex,
						`lab:${pack.conceptId}`
					)
					return {
						...pack.interactiveLab,
						prediction: {
							...pack.interactiveLab.prediction,
							options: perm.options,
							correctOptionIndex: perm.correctOptionIndex
						}
					}
				})()
			: undefined

	const diversifiedProblemTypes = pack.problemTypes?.map((pt) => ({
		...pt,
		...(pt.practiceExercises !== undefined
			? {
					practiceExercises: pt.practiceExercises.map((ex) => {
						const nextQuestion: ExamQuestion = ExamQuestion.match(ex.question, {
							MultipleChoiceQuestion: (mc): ExamQuestion => {
								const perm = permuteFourOptions(
									mc.options,
									mc.correctOptionIndex,
									`mcq:${pack.conceptId}:${pt.typeId}:${ex.exerciseId}`
								)
								return {
									...mc,
									options: perm.options,
									correctOptionIndex: perm.correctOptionIndex
								}
							},
							TrueFalseClusterQuestion: (tf): ExamQuestion => tf,
							ShortResponseQuestion: (sr): ExamQuestion => sr
						})

						const nextCheckpoints = ex.checkpointSteps?.map((step) => {
							const perm = permuteFourOptions(
								step.options,
								step.correctOptionIndex,
								`cp:${pack.conceptId}:${ex.exerciseId}:${step.stepId}`
							)
							return {
								...step,
								options: perm.options,
								correctOptionIndex: perm.correctOptionIndex
							}
						})

						const nextTwist =
							ex.whatIfTwist !== undefined
								? (() => {
										const perm = permuteThreeOptions(
											ex.whatIfTwist.options,
											ex.whatIfTwist.correctOptionIndex,
											`twist:${pack.conceptId}:${ex.exerciseId}`
										)
										return {
											...ex.whatIfTwist,
											options: perm.options,
											correctOptionIndex: perm.correctOptionIndex
										}
									})()
								: undefined

						return {
							...ex,
							question: nextQuestion,
							...(nextCheckpoints !== undefined
								? { checkpointSteps: nextCheckpoints }
								: {}),
							...(nextTwist !== undefined ? { whatIfTwist: nextTwist } : {})
						}
					})
				}
			: {})
	}))

	return {
		...pack,
		...(diversifiedLab !== undefined ? { interactiveLab: diversifiedLab } : {}),
		...(diversifiedProblemTypes !== undefined
			? { problemTypes: diversifiedProblemTypes }
			: {})
	}
}
