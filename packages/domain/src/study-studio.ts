import { Schema } from "effect"
import {
	type ConceptPack,
	ExamQuestion,
	type FormulaOrRuleNode,
	type GivenFactNode,
	type GoalNode
} from "./curriculum"
import {
	deriveMethodRecognitionAndTrapCheck,
	permuteFourOptions
} from "./domains/curriculum/active-intuition"
import { ConceptId, QuestionId, UserId } from "./ids"
import { computeSvgBoundsBoxTransform, projectMathGeometry2DToSvg } from "@ahademy/comark-tikz/core"
import { projectMath3DToSvg } from "./geometry-3d-projector"
import { GeometryBlockSpec } from "./stem-blocks"
import {
	buildWhiteboardArrowheadPath,
	computeWhiteboardContentBounds,
	createWhiteboardElementsMap,
	getWhiteboardElementBounds,
	isWhiteboardArrowheadFilled,
	resolveWhiteboardArrowGeometry,
	WHITEBOARD_ZOOM_MAX,
	WHITEBOARD_ZOOM_MIN
} from "./whiteboard-geometry"

export const FlashcardCategory = Schema.Literals(["concept", "formula", "method", "trap"])
export type FlashcardCategory = typeof FlashcardCategory.Type

export const StudyFlashcard = Schema.Struct({
	id: Schema.NonEmptyString,
	category: FlashcardCategory,
	frontMarkdown: Schema.NonEmptyString,
	backMarkdown: Schema.NonEmptyString,
	hintText: Schema.optional(Schema.String)
})
export type StudyFlashcard = typeof StudyFlashcard.Type

export const FlashcardDeck = Schema.Struct({
	conceptId: ConceptId,
	title: Schema.NonEmptyString,
	cards: Schema.Array(StudyFlashcard)
})
export type FlashcardDeck = typeof FlashcardDeck.Type

export function deriveFlashcardDeckFromConceptPack(
	pack: ConceptPack,
	locale: "vi" | "en" = "vi"
): FlashcardDeck {
	const cards: Array<StudyFlashcard> = []

	if (pack.eli5Block !== undefined) {
		cards.push({
			id: `${pack.conceptId}:card:eli5`,
			category: "concept",
			frontMarkdown: pack.eli5Block.summaryQuestion,
			backMarkdown: pack.eli5Block.bodyMarkdown,
			hintText: pack.analogyBlock.title
		})
	}

	cards.push({
		id: `${pack.conceptId}:card:hook`,
		category: "concept",
		frontMarkdown: pack.realWorldHook.phenomenonQuestion,
		backMarkdown: `${pack.realWorldHook.explanationMarkdown}\n\n**${locale === "en" ? "Analogy" : "Ví dụ tương tự"}:** ${pack.analogyBlock.title} (${pack.analogyBlock.bodyMarkdown})`
	})

	const goalNodes = pack.backwardTree.nodes.filter(
		(node): node is GoalNode => node._tag === "GoalNode"
	)
	const ruleNodes = pack.backwardTree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)
	const primaryGoal = goalNodes[0]
	const allCorrectRuleIds = new Set(goalNodes.map((g) => g.correctRuleNodeId))
	const allDistractorRuleIds = new Set(goalNodes.flatMap((g) => g.distractorRuleNodeIds))

	for (const rule of ruleNodes) {
		const isTrap =
			!allCorrectRuleIds.has(rule.nodeId) &&
			(rule.distractorHint !== undefined ||
				allDistractorRuleIds.has(rule.nodeId) ||
				allCorrectRuleIds.size > 0)

		if (isTrap) {
			cards.push({
				id: `${pack.conceptId}:card:trap:${rule.nodeId}`,
				category: "trap",
				frontMarkdown:
					locale === "en"
						? `Why is the formula $${rule.formulaLatex}$ a common trap in "${pack.title}"?`
						: `Vì sao công thức $${rule.formulaLatex}$ là bẫy sai lầm phổ biến trong bài "${pack.title}"?`,
				backMarkdown: rule.distractorHint ?? rule.explanation,
				hintText: rule.explanation
			})
		} else {
			const matchingGoal = goalNodes.find((g) => g.correctRuleNodeId === rule.nodeId) ?? primaryGoal
			cards.push({
				id: `${pack.conceptId}:card:formula:${rule.nodeId}`,
				category: "formula",
				frontMarkdown:
					matchingGoal !== undefined
						? `${matchingGoal.promptQuestion} ($${matchingGoal.targetSymbol}$)`
						: locale === "en"
							? `Core law / formula for "${pack.title}"`
							: `Công thức / quy tắc cốt lõi của "${pack.title}"`,
				backMarkdown: `$$${rule.formulaLatex}$$\n\n${rule.explanation}`
			})
		}
	}

	for (const problemType of pack.problemTypes ?? []) {
		for (const method of problemType.methods) {
			const stepSummary = method.forwardExecution.steps
				.map((s) => `${s.stepNumber}. ${s.description}: $${s.latexExpression}$`)
				.join("\n")
			cards.push({
				id: `${pack.conceptId}:card:method:${problemType.typeId}:${method.methodId}`,
				category: "method",
				frontMarkdown:
					locale === "en"
						? `When solving "${problemType.title}", when should you use method "${method.label}"?`
						: `Trong dạng bài "${problemType.title}", khi nào nên dùng phương pháp "${method.label}"?`,
				backMarkdown: `**${locale === "en" ? "When to use" : "Dấu hiệu áp dụng"}:** ${method.whenToUse}\n\n**${locale === "en" ? "Comparison" : "So sánh"}:** ${method.comparisonNote}${stepSummary.length > 0 ? `\n\n${stepSummary}` : ""}`,
				hintText: problemType.recognitionSignals
			})
		}
	}

	const activeIntuition = deriveMethodRecognitionAndTrapCheck(pack)
	if (
		!cards.some((c) => c.category === "trap") &&
		activeIntuition.misconceptionTrap !== undefined
	) {
		const trap = activeIntuition.misconceptionTrap
		cards.push({
			id: `${pack.conceptId}:card:trap:derived`,
			category: "trap",
			frontMarkdown: trap.promptQuestion,
			backMarkdown: `$$${trap.trapRule.formulaLatex}$$\n\n${trap.trapRule.distractorHint}`
		})
	}

	if (
		!cards.some((c) => c.category === "method") &&
		activeIntuition.methodRecognition !== undefined
	) {
		const rec = activeIntuition.methodRecognition
		const bestMethod = rec.options[0]
		if (bestMethod !== undefined) {
			cards.push({
				id: `${pack.conceptId}:card:method:derived`,
				category: "method",
				frontMarkdown: rec.scenarioSignal,
				backMarkdown: `**${bestMethod.label}**\n\n${bestMethod.whenToUse}`
			})
		}
	}

	return {
		conceptId: pack.conceptId,
		title: pack.title,
		cards
	}
}

export const RapidQuizItem = Schema.Struct({
	id: Schema.NonEmptyString,
	promptMarkdown: Schema.NonEmptyString,
	options: Schema.Tuple([
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString
	]),
	correctIndex: Schema.Literals([0, 1, 2, 3]),
	hintMarkdown: Schema.NonEmptyString,
	explanationMarkdown: Schema.NonEmptyString,
	sourceQuestion: Schema.optional(ExamQuestion)
})
export type RapidQuizItem = typeof RapidQuizItem.Type

export const RapidQuizDeck = Schema.Struct({
	conceptId: ConceptId,
	title: Schema.NonEmptyString,
	questions: Schema.Array(RapidQuizItem)
})
export type RapidQuizDeck = typeof RapidQuizDeck.Type

function buildFormulaDistractors(
	formulaLatex: string,
	trapRules: ReadonlyArray<FormulaOrRuleNode>
): readonly [string, string, string] {
	const cleaned = formulaLatex.replace(/^\$|\$$/g, "").trim()
	const eqIdx = cleaned.indexOf("=")
	const lhs = eqIdx > 0 ? cleaned.slice(0, eqIdx).trim() : ""
	const rhs = eqIdx > 0 ? cleaned.slice(eqIdx + 1).trim() : cleaned

	const fallbacks = [
		lhs.length > 0 ? `${lhs} = 2 \\cdot (${rhs})` : `2 \\cdot (${rhs})`,
		lhs.length > 0 ? `${lhs} = \\frac{1}{2} \\cdot (${rhs})` : `\\frac{1}{${rhs}}`,
		lhs.length > 0 ? `${lhs} = (${rhs})^2` : `(${rhs})^2`,
		lhs.length > 0 ? `${lhs} = -(${rhs})` : `-(${rhs})`,
		lhs.length > 0 ? `${lhs} = 3 \\cdot (${rhs})` : `3 \\cdot (${rhs})`
	]
	const chosen: Array<string> = []
	const seen = new Set<string>([cleaned])
	for (const candidate of [
		...trapRules.map((r) => r.formulaLatex.replace(/^\$|\$$/g, "").trim()),
		...fallbacks
	]) {
		if (chosen.length >= 3) {
			break
		}
		if (candidate.length > 0 && !seen.has(candidate)) {
			seen.add(candidate)
			chosen.push(candidate)
		}
	}
	return [chosen[0] ?? fallbacks[0]!, chosen[1] ?? fallbacks[1]!, chosen[2] ?? fallbacks[2]!]
}

function buildDistinctNumericQuizOptions(ans: number): readonly [string, string, string, string] {
	if (!Number.isFinite(ans)) {
		return ["0", "1", "2", "3"]
	}
	const isHuge = Math.abs(ans) >= 1e12
	const formatCandidate = (val: number): number =>
		isHuge ? Number(val.toPrecision(4)) : Number(val.toFixed(2))
	const normalizeKey = (val: number): string => {
		const clean = Object.is(val, -0) ? 0 : val
		return isHuge ? clean.toPrecision(6) : String(Number(clean.toFixed(4)))
	}
	const chosen: Array<string> = [String(ans)]
	const seenStrings = new Set<string>(chosen)
	const seenNumeric = new Set<string>([normalizeKey(ans)])

	const unitScale = Math.max(1, Math.abs(ans) * 0.1)
	const candidates: ReadonlyArray<number> = isHuge
		? [
				formatCandidate(ans * 2),
				formatCandidate(ans * 0.5),
				formatCandidate(ans * 1.25),
				formatCandidate(ans * 0.75),
				formatCandidate(ans * 10),
				formatCandidate(ans * 0.1),
				formatCandidate(ans + unitScale),
				formatCandidate(ans - unitScale)
			]
		: [
				Number((ans * 2 + 1).toFixed(2)),
				Number((ans / 2 - 0.5).toFixed(2)),
				Number((ans + 5).toFixed(2)),
				Number((ans - 2).toFixed(2)),
				Number((ans + 2).toFixed(2)),
				Number((ans - 4).toFixed(2)),
				Number((ans + 7).toFixed(2)),
				Number((ans + 10).toFixed(2))
			]
	for (const candidate of candidates) {
		if (chosen.length >= 4) {
			break
		}
		if (!Number.isFinite(candidate)) {
			continue
		}
		const text = String(candidate)
		const numKey = normalizeKey(candidate)
		if (!seenStrings.has(text) && !seenNumeric.has(numKey)) {
			seenStrings.add(text)
			seenNumeric.add(numKey)
			chosen.push(text)
		}
	}
	let step = 1
	const baseStep = Math.max(3, unitScale)
	while (chosen.length < 4 && step <= 64) {
		const rawFallback = ans + step * baseStep
		const fallback = Number.isFinite(rawFallback) ? formatCandidate(rawFallback) : step
		const text = String(fallback)
		const numKey = normalizeKey(fallback)
		if (!seenStrings.has(text) && !seenNumeric.has(numKey)) {
			seenStrings.add(text)
			seenNumeric.add(numKey)
			chosen.push(text)
		}
		step += 1
	}
	return [
		chosen[0] ?? String(ans),
		chosen[1] ?? `${String(ans)} (alt 1)`,
		chosen[2] ?? `${String(ans)} (alt 2)`,
		chosen[3] ?? `${String(ans)} (alt 3)`
	]
}

export function deriveRapidQuizFromConceptPack(
	pack: ConceptPack,
	locale: "vi" | "en" = "vi"
): RapidQuizDeck {
	const items: Array<RapidQuizItem> = []
	const ruleNodes = pack.backwardTree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)
	const goalNodes = pack.backwardTree.nodes.filter(
		(node): node is GoalNode => node._tag === "GoalNode"
	)
	const allCorrectRuleIds = new Set(goalNodes.map((g) => g.correctRuleNodeId))
	const allDistractorRuleIds = new Set(goalNodes.flatMap((g) => g.distractorRuleNodeIds))
	const primaryGoal = goalNodes[0]
	const correctRule =
		ruleNodes.find((r) => r.nodeId === primaryGoal?.correctRuleNodeId) ?? ruleNodes[0]
	const defaultHint =
		correctRule !== undefined
			? locale === "en"
				? `Apply $${correctRule.formulaLatex}$ (${correctRule.explanation}).`
				: `Áp dụng công thức $${correctRule.formulaLatex}$ (${correctRule.explanation}).`
			: pack.realWorldHook.explanationMarkdown

	for (const problemType of pack.problemTypes ?? []) {
		const methodHint =
			problemType.methods[0] !== undefined
				? `${problemType.methods[0].label}: ${problemType.methods[0].whenToUse}`
				: defaultHint

		for (const exercise of problemType.practiceExercises ?? []) {
			ExamQuestion.match(exercise.question, {
				MultipleChoiceQuestion: (mc) => {
					items.push({
						id: `${pack.conceptId}:quiz:ex:${exercise.exerciseId}`,
						promptMarkdown: mc.promptMarkdown,
						options: mc.options,
						correctIndex: mc.correctOptionIndex,
						hintMarkdown: methodHint,
						explanationMarkdown: mc.explanationMarkdown,
						sourceQuestion: mc
					})
				},
				ShortResponseQuestion: (sr) => {
					const ans = sr.expectedNumericAnswer
					const permuted = permuteFourOptions(
						buildDistinctNumericQuizOptions(ans),
						0,
						`${pack.conceptId}:quiz:ex:${exercise.exerciseId}`
					)
					items.push({
						id: `${pack.conceptId}:quiz:ex:${exercise.exerciseId}`,
						promptMarkdown: sr.promptMarkdown,
						options: permuted.options,
						correctIndex: permuted.correctOptionIndex,
						hintMarkdown: methodHint,
						explanationMarkdown: sr.explanationMarkdown,
						sourceQuestion: sr
					})
				},
				TrueFalseClusterQuestion: (tf) => {
					const trueLabel = locale === "en" ? "T" : "Đ"
					const falseLabel = locale === "en" ? "F" : "S"
					const formatPattern = (pattern: readonly [boolean, boolean, boolean, boolean]) =>
						pattern
							.map(
								(val, idx) => `${["a", "b", "c", "d"][idx] ?? "a"})${val ? trueLabel : falseLabel}`
							)
							.join(" • ")
					const correctPattern: readonly [boolean, boolean, boolean, boolean] = [
						tf.statements[0].isTrue,
						tf.statements[1].isTrue,
						tf.statements[2].isTrue,
						tf.statements[3].isTrue
					]
					const candidatePatterns: ReadonlyArray<readonly [boolean, boolean, boolean, boolean]> = [
						correctPattern,
						[!correctPattern[0], correctPattern[1], correctPattern[2], correctPattern[3]],
						[correctPattern[0], !correctPattern[1], !correctPattern[2], correctPattern[3]],
						[!correctPattern[0], !correctPattern[1], !correctPattern[2], !correctPattern[3]]
					]
					const formattedOptions = candidatePatterns.map(formatPattern)
					const permuted = permuteFourOptions(
						[
							formattedOptions[0] ?? "a)T",
							formattedOptions[1] ?? "a)F",
							formattedOptions[2] ?? "b)F",
							formattedOptions[3] ?? "all"
						],
						0,
						`${pack.conceptId}:quiz:ex:${exercise.exerciseId}`
					)
					const statementsBlock = tf.statements
						.map((stmt, idx) => `${["a", "b", "c", "d"][idx] ?? "a"}. ${stmt.textMarkdown}`)
						.join("\n")
					items.push({
						id: `${pack.conceptId}:quiz:ex:${exercise.exerciseId}`,
						promptMarkdown: `${tf.promptMarkdown}\n\n${statementsBlock}`,
						options: permuted.options,
						correctIndex: permuted.correctOptionIndex,
						hintMarkdown: methodHint,
						explanationMarkdown: tf.explanationMarkdown,
						sourceQuestion: tf
					})
				}
			})

			for (const step of exercise.checkpointSteps ?? []) {
				items.push({
					id: `${pack.conceptId}:quiz:cp:${exercise.exerciseId}:${step.stepId}`,
					promptMarkdown: step.promptMarkdown,
					options: [
						step.options[0] || "A",
						step.options[1] || "B",
						step.options[2] || "C",
						step.options[3] || "D"
					],
					correctIndex: step.correctOptionIndex,
					hintMarkdown: methodHint,
					explanationMarkdown: step.explanationMarkdown
				})
			}
		}
	}

	if (correctRule !== undefined) {
		const trapRules = ruleNodes.filter(
			(r) =>
				!allCorrectRuleIds.has(r.nodeId) &&
				r.nodeId !== correctRule.nodeId &&
				(allDistractorRuleIds.has(r.nodeId) ||
					r.distractorHint !== undefined ||
					allDistractorRuleIds.size === 0)
		)
		const [trap1, trap2, trap3] = buildFormulaDistractors(correctRule.formulaLatex, trapRules)

		const syntheticQuestionId = QuestionId.makeUnsafe(`quiz-rule-${pack.conceptId}`)
		const promptMarkdown =
			primaryGoal !== undefined
				? `${primaryGoal.promptQuestion} ($${primaryGoal.targetSymbol}$)`
				: locale === "en"
					? `Which formula governs "${pack.title}"?`
					: `Công thức đúng cần chọn cho bài "${pack.title}" là gì?`
		const permuted = permuteFourOptions(
			[`$${correctRule.formulaLatex}$`, `$${trap1}$`, `$${trap2}$`, `$${trap3}$`],
			0,
			`${pack.conceptId}:quiz:rule`
		)
		items.push({
			id: `${pack.conceptId}:quiz:rule`,
			promptMarkdown,
			options: permuted.options,
			correctIndex: permuted.correctOptionIndex,
			hintMarkdown: correctRule.explanation,
			explanationMarkdown: `${correctRule.explanation}${trapRules[0]?.distractorHint !== undefined ? ` (${trapRules[0].distractorHint})` : ""}`,
			sourceQuestion: {
				_tag: "MultipleChoiceQuestion",
				questionId: syntheticQuestionId,
				promptMarkdown,
				options: permuted.options,
				correctOptionIndex: permuted.correctOptionIndex,
				explanationMarkdown: correctRule.explanation,
				conceptId: pack.conceptId
			}
		})
	}

	if (pack.forwardExecution.steps.length > 0) {
		const finalAns = pack.forwardExecution.finalAnswerText
		const firstStep = pack.forwardExecution.steps[0]
		const promptMarkdown =
			locale === "en"
				? `In the worked example for "${pack.title}", what is the final result after applying $${firstStep?.latexExpression ?? ""}$?`
				: `Trong ví dụ mẫu của bài "${pack.title}", kết quả cuối cùng sau khi biến đổi $${firstStep?.latexExpression ?? ""}$ là bao nhiêu?`
		const permuted = permuteFourOptions(
			[
				finalAns,
				locale === "en" ? "0 (equilibrium cancels)" : "0 (triệt tiêu hoàn toàn)",
				locale === "en" ? "Twice the initial value" : "Gấp đôi giá trị ban đầu",
				locale === "en" ? "Undefined / diverges" : "Không xác định"
			],
			0,
			`${pack.conceptId}:quiz:forward`
		)
		items.push({
			id: `${pack.conceptId}:quiz:forward`,
			promptMarkdown,
			options: permuted.options,
			correctIndex: permuted.correctOptionIndex,
			hintMarkdown: firstStep?.description ?? defaultHint,
			explanationMarkdown: pack.forwardExecution.steps
				.map((s) => `${s.stepNumber}. ${s.description}: $${s.latexExpression}$`)
				.join("\n")
		})
	}

	if (items.length < 3) {
		const eli5Question = pack.eli5Block?.summaryQuestion ?? pack.realWorldHook.phenomenonQuestion
		const eli5Answer = pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown
		const permuted = permuteFourOptions(
			[
				eli5Answer,
				locale === "en"
					? "The system remains completely static with zero interaction."
					: "Hệ đứng yên tuyệt đối và không có bất kỳ tương tác nào.",
				locale === "en"
					? "Energy increases without bound in an isolated loop."
					: "Năng lượng tự sinh ra vô hạn không phụ thuộc điều kiện biên.",
				locale === "en"
					? "Only initial conditions matter; parameters have no effect."
					: "Chỉ phụ thuộc trạng thái đầu, không phụ thuộc tham số hệ."
			],
			0,
			`${pack.conceptId}:quiz:eli5`
		)
		items.push({
			id: `${pack.conceptId}:quiz:eli5`,
			promptMarkdown: eli5Question,
			options: permuted.options,
			correctIndex: permuted.correctOptionIndex,
			hintMarkdown: pack.analogyBlock.title,
			explanationMarkdown: eli5Answer
		})
	}

	return {
		conceptId: pack.conceptId,
		title: pack.title,
		questions: items
	}
}

export const MindMapNodeCategory = Schema.Literals([
	"root",
	"eli5",
	"formula",
	"problem_type",
	"method",
	"step"
])
export type MindMapNodeCategory = typeof MindMapNodeCategory.Type

export const MIND_MAP_GRID_STEP = 8

export const MindMapNodePositionSchema = Schema.Struct({
	x: Schema.Finite,
	y: Schema.Finite
})
export type MindMapNodePosition = typeof MindMapNodePositionSchema.Type

export function snapMindMapPosition(x: number, y: number): MindMapNodePosition {
	const snapAxis = (value: number): number => {
		if (!Number.isFinite(value)) {
			return 0
		}
		const snapped = Math.round(value / MIND_MAP_GRID_STEP) * MIND_MAP_GRID_STEP
		return Object.is(snapped, -0) ? 0 : snapped
	}
	return {
		x: snapAxis(x),
		y: snapAxis(y)
	}
}

export const MindMapCrossLinkSchema = Schema.Struct({
	id: Schema.NonEmptyString,
	fromNodeId: Schema.NonEmptyString,
	toNodeId: Schema.NonEmptyString,
	label: Schema.optional(Schema.String)
})
export type MindMapCrossLink = typeof MindMapCrossLinkSchema.Type

export function makeMindMapCrossLinkId(fromNodeId: string, toNodeId: string): string {
	return `cross-link:${fromNodeId}->${toNodeId}`
}

export interface MindMapNode {
	readonly id: string
	readonly label: string
	readonly detailMarkdown?: string | undefined
	readonly category: MindMapNodeCategory
	readonly position?: MindMapNodePosition | undefined
	readonly crossLinks?: ReadonlyArray<MindMapCrossLink> | undefined
	readonly children: ReadonlyArray<MindMapNode>
}

export const MindMapNodeSchema: Schema.Codec<MindMapNode, MindMapNode, never, never> =
	Schema.suspend(() =>
		Schema.Struct({
			id: Schema.NonEmptyString,
			label: Schema.NonEmptyString,
			detailMarkdown: Schema.optional(Schema.String),
			category: MindMapNodeCategory,
			position: Schema.optional(MindMapNodePositionSchema),
			crossLinks: Schema.optional(Schema.Array(MindMapCrossLinkSchema)),
			children: Schema.Array(MindMapNodeSchema)
		})
	)

export interface PlacedMindMapNode {
	readonly node: MindMapNode
	readonly depth: number
	readonly x: number
	readonly y: number
	readonly width: number
	readonly height: number
	readonly expanded: boolean
}

export interface MindMapEdge {
	readonly id: string
	readonly fromId: string
	readonly toId: string
	readonly kind: "tree" | "cross_link"
	readonly linkId?: string | undefined
	readonly label?: string | undefined
	readonly d: string
	readonly midX?: number | undefined
	readonly midY?: number | undefined
}

export interface MindMapLayout {
	readonly nodes: ReadonlyArray<PlacedMindMapNode>
	readonly edges: ReadonlyArray<MindMapEdge>
	readonly minX: number
	readonly minY: number
	readonly width: number
	readonly height: number
}

export const MIND_MAP_NODE_HEIGHT = 40
export const MIND_MAP_TOGGLE_SIZE = 24
export const MIND_MAP_H_GAP = 68
const MIND_MAP_V_GAP = 16
const MIND_MAP_PAD = 28

export type MindMapCrossLinkValidationResult =
	| {
			readonly valid: true
			readonly linkId: string
	  }
	| {
			readonly valid: false
			readonly reason:
				| "self_link"
				| "missing_source"
				| "missing_target"
				| "duplicate_link"
				| "direct_tree_edge"
	  }

function collectMindMapNodeIndex(root: MindMapNode): {
	readonly byId: ReadonlyMap<string, MindMapNode>
	readonly directTreeEdges: ReadonlySet<string>
} {
	const byId = new Map<string, MindMapNode>()
	const directTreeEdges = new Set<string>()
	const visit = (node: MindMapNode): void => {
		byId.set(node.id, node)
		for (const child of node.children) {
			directTreeEdges.add(`${node.id}->${child.id}`)
			visit(child)
		}
	}
	visit(root)
	return { byId, directTreeEdges }
}

export function validateMindMapCrossLink(
	root: MindMapNode,
	fromNodeId: string,
	toNodeId: string
): MindMapCrossLinkValidationResult {
	if (fromNodeId === toNodeId) {
		return { valid: false, reason: "self_link" }
	}
	const { byId, directTreeEdges } = collectMindMapNodeIndex(root)
	if (!byId.has(fromNodeId)) {
		return { valid: false, reason: "missing_source" }
	}
	if (!byId.has(toNodeId)) {
		return { valid: false, reason: "missing_target" }
	}
	if (directTreeEdges.has(`${fromNodeId}->${toNodeId}`)) {
		return { valid: false, reason: "direct_tree_edge" }
	}
	const existingLinks = root.crossLinks ?? []
	if (existingLinks.some((link) => link.fromNodeId === fromNodeId && link.toNodeId === toNodeId)) {
		return { valid: false, reason: "duplicate_link" }
	}
	return {
		valid: true,
		linkId: makeMindMapCrossLinkId(fromNodeId, toNodeId)
	}
}

export function pruneOrphanMindMapCrossLinks(root: MindMapNode): MindMapNode {
	const { byId, directTreeEdges } = collectMindMapNodeIndex(root)

	let childrenChanged = false
	const stripNonRootCrossLinks = (node: MindMapNode): MindMapNode => {
		const mappedChildren = node.children.map(stripNonRootCrossLinks)
		const hasChildDiff = mappedChildren.some((child, index) => child !== node.children[index])
		if (node.crossLinks !== undefined) {
			childrenChanged = true
			const { crossLinks: _ignored, ...rest } = node
			return {
				...rest,
				children: hasChildDiff ? mappedChildren : node.children
			}
		}
		if (hasChildDiff) {
			childrenChanged = true
			return {
				...node,
				children: mappedChildren
			}
		}
		return node
	}

	const sanitizedChildren = root.children.map(stripNonRootCrossLinks)
	const existingLinks = root.crossLinks ?? []
	const seenPairs = new Set<string>()
	const validLinks: Array<MindMapCrossLink> = []
	let linksChanged = false

	for (const link of existingLinks) {
		const pairKey = `${link.fromNodeId}->${link.toNodeId}`
		if (
			link.fromNodeId === link.toNodeId ||
			!byId.has(link.fromNodeId) ||
			!byId.has(link.toNodeId) ||
			directTreeEdges.has(pairKey) ||
			seenPairs.has(pairKey)
		) {
			linksChanged = true
			continue
		}
		seenPairs.add(pairKey)
		const canonicalId = makeMindMapCrossLinkId(link.fromNodeId, link.toNodeId)
		const trimmedLabel = link.label?.trim()
		if (
			link.id !== canonicalId ||
			(link.label !== undefined &&
				(trimmedLabel === undefined || trimmedLabel.length === 0 || trimmedLabel !== link.label))
		) {
			linksChanged = true
		}
		validLinks.push({
			id: canonicalId,
			fromNodeId: link.fromNodeId,
			toNodeId: link.toNodeId,
			...(trimmedLabel !== undefined && trimmedLabel.length > 0 ? { label: trimmedLabel } : {})
		})
	}

	if (!childrenChanged && !linksChanged) {
		return root
	}

	const { crossLinks: _prevCrossLinks, ...rootRest } = root
	return {
		...rootRest,
		...(validLinks.length > 0 ? { crossLinks: validLinks } : {}),
		children: childrenChanged ? sanitizedChildren : root.children
	}
}

export function hasAnyManualMindMapPosition(root: MindMapNode): boolean {
	if (root.position !== undefined) {
		return true
	}
	for (const child of root.children) {
		if (hasAnyManualMindMapPosition(child)) {
			return true
		}
	}
	return false
}

export function clearAllMindMapPositions(root: MindMapNode): MindMapNode {
	const strip = (node: MindMapNode): MindMapNode => {
		const nextChildren = node.children.map(strip)
		const childrenChanged = nextChildren.some((child, idx) => child !== node.children[idx])
		if (node.position === undefined && !childrenChanged) {
			return node
		}
		const { position: _removed, ...rest } = node
		return {
			...rest,
			children: childrenChanged ? nextChildren : node.children
		}
	}
	return strip(root)
}

export function collectShiftDragSubtreeNodeIds(
	root: MindMapNode,
	targetNodeId: string,
	expandedIds: ReadonlySet<string>
): ReadonlyArray<string> {
	const findNode = (current: MindMapNode): MindMapNode | null => {
		if (current.id === targetNodeId) {
			return current
		}
		for (const child of current.children) {
			const found = findNode(child)
			if (found !== null) {
				return found
			}
		}
		return null
	}

	const target = findNode(root)
	if (target === null) {
		return []
	}

	const collected: Array<string> = [target.id]
	const visitDescendants = (parent: MindMapNode, ancestorsExpanded: boolean): void => {
		const childrenVisible = ancestorsExpanded && expandedIds.has(parent.id)
		for (const child of parent.children) {
			if (childrenVisible || child.position !== undefined) {
				collected.push(child.id)
			}
			visitDescendants(child, childrenVisible)
		}
	}
	visitDescendants(target, true)
	return collected
}

export function buildMindMapBezierPath(
	startX: number,
	startY: number,
	endX: number,
	endY: number
): {
	readonly d: string
	readonly midX: number
	readonly midY: number
} {
	const dx = endX - startX
	const dy = endY - startY
	const dist = Math.hypot(dx, dy)
	const cpOffset = dx >= 0 ? Math.max(36, dx * 0.5) : Math.max(64, Math.min(220, dist * 0.45))

	const c1x = startX + cpOffset
	const c1y = startY
	const c2x = endX - cpOffset
	const c2y = endY

	const midX = 0.125 * startX + 0.375 * c1x + 0.375 * c2x + 0.125 * endX
	const midY = 0.125 * startY + 0.375 * c1y + 0.375 * c2y + 0.125 * endY

	return {
		d: `M ${startX} ${startY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${endX} ${endY}`,
		midX,
		midY
	}
}

export function deriveMindMapFromConceptPack(
	pack: ConceptPack,
	locale: "vi" | "en" = "vi"
): MindMapNode {
	const children: Array<MindMapNode> = []

	const intuitionChildren: Array<MindMapNode> = [
		{
			id: "0.0.0",
			label: pack.realWorldHook.phenomenonQuestion,
			detailMarkdown: pack.realWorldHook.explanationMarkdown,
			category: "eli5",
			children: []
		},
		{
			id: "0.0.1",
			label: `${locale === "en" ? "Analogy" : "Hình ảnh trực quan"}: ${pack.analogyBlock.title}`,
			detailMarkdown: pack.analogyBlock.bodyMarkdown,
			category: "eli5",
			children: []
		}
	]
	if (pack.eli5Block !== undefined) {
		intuitionChildren.unshift({
			id: "0.0.eli5",
			label: pack.eli5Block.summaryQuestion,
			detailMarkdown: pack.eli5Block.bodyMarkdown,
			category: "eli5",
			children: []
		})
	}

	children.push({
		id: "0.0",
		label: locale === "en" ? "Core Intuition & Real World" : "Trực giác & Thực tiễn",
		detailMarkdown: pack.realWorldHook.explanationMarkdown,
		category: "eli5",
		children: intuitionChildren
	})

	const ruleNodes = pack.backwardTree.nodes.filter(
		(n): n is FormulaOrRuleNode => n._tag === "FormulaOrRuleNode"
	)
	const factNodes = pack.backwardTree.nodes.filter(
		(n): n is GivenFactNode => n._tag === "GivenFactNode"
	)

	const formulaChildren: Array<MindMapNode> = ruleNodes.map((rule, idx) => ({
		id: `0.1.${idx}`,
		label:
			rule.distractorHint !== undefined
				? `${locale === "en" ? "Trap" : "Bẫy"}: ${rule.formulaLatex}`
				: `${locale === "en" ? "Rule" : "Công thức"}: ${rule.formulaLatex}`,
		detailMarkdown: rule.distractorHint ?? rule.explanation,
		category: "formula",
		children: factNodes.map((fact, fIdx) => ({
			id: `0.1.${idx}.${fIdx}`,
			label: `${fact.factLabel}${fact.valueText !== undefined ? ` (${fact.valueText})` : ""}`,
			detailMarkdown: fact.valueOrExpression ?? fact.valueText ?? fact.factLabel,
			category: "step",
			children: []
		}))
	}))

	children.push({
		id: "0.1",
		label: locale === "en" ? "Backward Rules & Trap Checks" : "Hệ thống Công thức & Bẫy",
		detailMarkdown:
			locale === "en"
				? "Key equations and common misconceptions."
				: "Các công thức cốt lõi và sai lầm cần tránh.",
		category: "formula",
		children: formulaChildren
	})

	const problemTypes = pack.problemTypes ?? []
	if (problemTypes.length > 0) {
		problemTypes.forEach((pt, ptIdx) => {
			const branchId = `0.${ptIdx + 2}`
			children.push({
				id: branchId,
				label: pt.title,
				detailMarkdown: `${pt.recognitionSignals}\n\n${pt.problemStatementMarkdown}`,
				category: "problem_type",
				children: pt.methods.map((m, mIdx) => {
					const methodNodeId = `${branchId}.${mIdx}`
					return {
						id: methodNodeId,
						label: m.label,
						detailMarkdown: `${m.whenToUse}\n\n${m.comparisonNote}`,
						category: "method",
						children: m.forwardExecution.steps.map((s, sIdx) => ({
							id: `${methodNodeId}.${sIdx}`,
							label: `${locale === "en" ? "Step" : "Bước"} ${s.stepNumber}: ${s.description}`,
							detailMarkdown: `$$${s.latexExpression}$$`,
							category: "step",
							children: []
						}))
					}
				})
			})
		})
	} else {
		children.push({
			id: "0.2",
			label: locale === "en" ? "Solution Steps" : "Các bước giải mẫu",
			detailMarkdown: pack.forwardExecution.finalAnswerText,
			category: "method",
			children: pack.forwardExecution.steps.map((s, sIdx) => ({
				id: `0.2.${sIdx}`,
				label: `${locale === "en" ? "Step" : "Bước"} ${s.stepNumber}: ${s.description}`,
				detailMarkdown: `$$${s.latexExpression}$$`,
				category: "step",
				children: []
			}))
		})
	}

	return {
		id: "0",
		label: pack.title,
		detailMarkdown: pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown,
		category: "root",
		children
	}
}

export function collectAllMindMapBranchIds(root: MindMapNode): ReadonlyArray<string> {
	const ids: Array<string> = []
	const visit = (node: MindMapNode): void => {
		if (node.children.length > 0) {
			ids.push(node.id)
			for (const child of node.children) {
				visit(child)
			}
		}
	}
	visit(root)
	return ids
}

export function resolveMindMapNodePath(
	root: MindMapNode,
	targetId: string
): ReadonlyArray<MindMapNode> {
	const search = (
		current: MindMapNode,
		trail: ReadonlyArray<MindMapNode>
	): ReadonlyArray<MindMapNode> | null => {
		const nextTrail = [...trail, current]
		if (current.id === targetId) {
			return nextTrail
		}
		for (const child of current.children) {
			const found = search(child, nextTrail)
			if (found !== null) {
				return found
			}
		}
		return null
	}
	return search(root, []) ?? [root]
}

function estimateMindMapLabelWidth(label: string): number {
	const clampedChars = Math.min(44, Math.max(8, Array.from(label).length))
	return Math.min(320, Math.max(120, clampedChars * 7.4 + 32))
}

export function layoutMindMapTree(
	root: MindMapNode,
	expandedIds: ReadonlySet<string>
): MindMapLayout {
	interface SubtreeItem {
		readonly node: MindMapNode
		readonly depth: number
		readonly width: number
		readonly expanded: boolean
		readonly children: ReadonlyArray<SubtreeItem>
		readonly subtreeHeight: number
	}

	const buildSubtree = (node: MindMapNode, depth: number): SubtreeItem => {
		const expanded = expandedIds.has(node.id)
		const width = estimateMindMapLabelWidth(node.label)
		const visibleChildren =
			expanded && node.children.length > 0
				? node.children.map((c) => buildSubtree(c, depth + 1))
				: []
		const childrenHeight =
			visibleChildren.length > 0
				? visibleChildren.reduce((acc, c) => acc + c.subtreeHeight, 0) +
					MIND_MAP_V_GAP * (visibleChildren.length - 1)
				: 0
		const subtreeHeight = Math.max(MIND_MAP_NODE_HEIGHT, childrenHeight)
		return {
			node,
			depth,
			width,
			expanded,
			children: visibleChildren,
			subtreeHeight
		}
	}

	const tree = buildSubtree(root, 0)
	const depthWidths = new Map<number, number>()

	const recordWidths = (item: SubtreeItem): void => {
		const prev = depthWidths.get(item.depth) ?? 0
		if (item.width > prev) {
			depthWidths.set(item.depth, item.width)
		}
		for (const child of item.children) {
			recordWidths(child)
		}
	}
	recordWidths(tree)

	const depthX = new Map<number, number>()
	let cursorX = MIND_MAP_PAD
	const maxDepth = Math.max(0, ...depthWidths.keys())
	for (let d = 0; d <= maxDepth; d++) {
		depthX.set(d, cursorX)
		cursorX += (depthWidths.get(d) ?? 180) + MIND_MAP_TOGGLE_SIZE + MIND_MAP_H_GAP
	}

	const placedNodes: Array<PlacedMindMapNode> = []
	const placedById = new Map<string, PlacedMindMapNode>()
	const edges: Array<MindMapEdge> = []

	const getRightPortX = (placed: PlacedMindMapNode): number =>
		placed.x + placed.width + (placed.node.children.length > 0 ? MIND_MAP_TOGGLE_SIZE + 8 : 0)

	const place = (
		item: SubtreeItem,
		autoTopY: number,
		anchoredPos?: { readonly x: number; readonly y: number } | undefined
	): PlacedMindMapNode => {
		const autoX = depthX.get(item.depth) ?? MIND_MAP_PAD
		const autoY = autoTopY + (item.subtreeHeight - MIND_MAP_NODE_HEIGHT) / 2
		const hasManualPosition = item.node.position !== undefined
		const x = hasManualPosition ? item.node.position.x : (anchoredPos?.x ?? autoX)
		const y = hasManualPosition ? item.node.position.y : (anchoredPos?.y ?? autoY)
		const currentPlaced: PlacedMindMapNode = {
			node: item.node,
			depth: item.depth,
			x,
			y,
			width: item.width,
			height: MIND_MAP_NODE_HEIGHT,
			expanded: item.expanded
		}
		placedNodes.push(currentPlaced)
		placedById.set(currentPlaced.node.id, currentPlaced)

		const shouldAnchorChildren = hasManualPosition || anchoredPos !== undefined
		const unpositionedChildren = shouldAnchorChildren
			? item.children.filter((child) => child.node.position === undefined)
			: []
		const anchoredChildBandHeight =
			unpositionedChildren.length > 0
				? unpositionedChildren.reduce((acc, c) => acc + c.subtreeHeight, 0) +
					Math.max(0, unpositionedChildren.length - 1) * MIND_MAP_V_GAP
				: 0
		const parentCenterY = currentPlaced.y + MIND_MAP_NODE_HEIGHT / 2
		let anchoredChildTop = parentCenterY - anchoredChildBandHeight / 2
		const anchoredChildX =
			currentPlaced.x + currentPlaced.width + MIND_MAP_TOGGLE_SIZE + MIND_MAP_H_GAP

		let childTop =
			autoTopY +
			(item.subtreeHeight -
				(item.children.reduce((acc, c) => acc + c.subtreeHeight, 0) +
					Math.max(0, item.children.length - 1) * MIND_MAP_V_GAP)) /
				2

		for (const child of item.children) {
			let childAnchor: { readonly x: number; readonly y: number } | undefined
			if (shouldAnchorChildren && child.node.position === undefined) {
				childAnchor = {
					x: anchoredChildX,
					y: anchoredChildTop + (child.subtreeHeight - MIND_MAP_NODE_HEIGHT) / 2
				}
				anchoredChildTop += child.subtreeHeight + MIND_MAP_V_GAP
			}
			const placedChild = place(child, childTop, childAnchor)
			childTop += child.subtreeHeight + MIND_MAP_V_GAP

			const startX = getRightPortX(currentPlaced)
			const startY = currentPlaced.y + MIND_MAP_NODE_HEIGHT / 2
			const endX = placedChild.x
			const endY = placedChild.y + MIND_MAP_NODE_HEIGHT / 2
			const bezier = buildMindMapBezierPath(startX, startY, endX, endY)

			edges.push({
				id: `${currentPlaced.node.id}->${placedChild.node.id}`,
				fromId: currentPlaced.node.id,
				toId: placedChild.node.id,
				kind: "tree",
				d: bezier.d,
				midX: bezier.midX,
				midY: bezier.midY
			})
		}

		return currentPlaced
	}

	place(tree, MIND_MAP_PAD)

	for (const link of root.crossLinks ?? []) {
		const fromPlaced = placedById.get(link.fromNodeId)
		const toPlaced = placedById.get(link.toNodeId)
		if (fromPlaced === undefined || toPlaced === undefined) {
			continue
		}
		const startX = getRightPortX(fromPlaced)
		const startY = fromPlaced.y + MIND_MAP_NODE_HEIGHT / 2
		const endX = toPlaced.x
		const endY = toPlaced.y + MIND_MAP_NODE_HEIGHT / 2
		const bezier = buildMindMapBezierPath(startX, startY, endX, endY)
		const trimmedLabel = link.label?.trim()
		edges.push({
			id: link.id,
			fromId: link.fromNodeId,
			toId: link.toNodeId,
			kind: "cross_link",
			linkId: link.id,
			...(trimmedLabel !== undefined && trimmedLabel.length > 0 ? { label: trimmedLabel } : {}),
			d: bezier.d,
			midX: bezier.midX,
			midY: bezier.midY
		})
	}

	const rawMinX = Math.min(...placedNodes.map((n) => n.x))
	const rawMinY = Math.min(...placedNodes.map((n) => n.y))
	const rawMaxX = Math.max(
		...placedNodes.map((n) => n.x + n.width + MIND_MAP_TOGGLE_SIZE + MIND_MAP_PAD)
	)
	const rawMaxY = Math.max(...placedNodes.map((n) => n.y + n.height + MIND_MAP_PAD))
	const minX = rawMinX - MIND_MAP_PAD
	const minY = rawMinY - MIND_MAP_PAD
	const totalWidth = Math.max(360, rawMaxX - minX)
	const totalHeight = Math.max(200, rawMaxY - minY)

	return {
		nodes: placedNodes,
		edges,
		minX,
		minY,
		width: totalWidth,
		height: totalHeight
	}
}

export const WHITEBOARD_COLORS = ["ink", "grey", "red", "green", "blue", "amber", "violet"] as const
export const WhiteboardColor = Schema.Literals(WHITEBOARD_COLORS)
export type WhiteboardColor = typeof WhiteboardColor.Type

export const WHITEBOARD_FILL_STYLES = ["hachure", "cross-hatch", "solid"] as const
export const WhiteboardFillStyle = Schema.Literals(WHITEBOARD_FILL_STYLES)
export type WhiteboardFillStyle = typeof WhiteboardFillStyle.Type

export const WHITEBOARD_STROKE_STYLES = ["solid", "dashed", "dotted"] as const
export const WhiteboardStrokeStyle = Schema.Literals(WHITEBOARD_STROKE_STYLES)
export type WhiteboardStrokeStyle = typeof WhiteboardStrokeStyle.Type

export const WHITEBOARD_EDGE_KINDS = ["sharp", "round"] as const
export const WhiteboardEdgeKind = Schema.Literals(WHITEBOARD_EDGE_KINDS)
export type WhiteboardEdgeKind = typeof WhiteboardEdgeKind.Type

export const WHITEBOARD_ARROWHEADS = ["arrow", "triangle", "bar", "dot"] as const
export const WhiteboardArrowhead = Schema.Literals(WHITEBOARD_ARROWHEADS)
export type WhiteboardArrowhead = typeof WhiteboardArrowhead.Type

export const WHITEBOARD_BACKGROUNDS = ["dots", "grid", "none"] as const
export const WhiteboardBackground = Schema.Literals(WHITEBOARD_BACKGROUNDS)
export type WhiteboardBackground = typeof WhiteboardBackground.Type

export const WHITEBOARD_ARROW_KINDS = ["straight", "arc", "elbow"] as const
export const WhiteboardArrowKindSchema = Schema.Literals(WHITEBOARD_ARROW_KINDS)
export type WhiteboardArrowKind = typeof WhiteboardArrowKindSchema.Type

export const WhiteboardArrowBindingSchema = Schema.Struct({
	targetId: Schema.NonEmptyString,
	normalizedAnchor: Schema.Struct({
		x: Schema.Finite,
		y: Schema.Finite
	}),
	isPrecise: Schema.optional(Schema.Boolean),
	isExact: Schema.optional(Schema.Boolean)
})
export type WhiteboardArrowBinding = typeof WhiteboardArrowBindingSchema.Type

const PositiveFinite = Schema.Finite.check(Schema.isGreaterThan(0))
const NonNegativeFinite = Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0))

const WhiteboardElementBase = {
	id: Schema.NonEmptyString,
	x: Schema.Finite,
	y: Schema.Finite,
	width: NonNegativeFinite,
	height: NonNegativeFinite,
	angle: Schema.Finite,
	stroke: WhiteboardColor,
	fill: Schema.Union([WhiteboardColor, Schema.Literal("none")]),
	fillStyle: WhiteboardFillStyle,
	strokeWidth: PositiveFinite,
	strokeStyle: WhiteboardStrokeStyle,
	roughness: Schema.Finite,
	edges: WhiteboardEdgeKind,
	opacity: Schema.Finite,
	seed: Schema.Finite,
	note: Schema.optional(Schema.String)
}

export const WhiteboardPoint2D = Schema.Tuple([Schema.Finite, Schema.Finite])
export type WhiteboardPoint2D = typeof WhiteboardPoint2D.Type

export const WhiteboardPressurePoint = Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite])
export type WhiteboardPressurePoint = typeof WhiteboardPressurePoint.Type

export const WhiteboardRectangleElement = Schema.Struct({
	type: Schema.Literal("rectangle"),
	...WhiteboardElementBase,
	label: Schema.optional(Schema.String),
	fontSize: Schema.optional(PositiveFinite)
})

export const WhiteboardDiamondElement = Schema.Struct({
	type: Schema.Literal("diamond"),
	...WhiteboardElementBase,
	label: Schema.optional(Schema.String),
	fontSize: Schema.optional(PositiveFinite)
})

export const WhiteboardEllipseElement = Schema.Struct({
	type: Schema.Literal("ellipse"),
	...WhiteboardElementBase,
	label: Schema.optional(Schema.String),
	fontSize: Schema.optional(PositiveFinite)
})

export const WhiteboardLineElement = Schema.Struct({
	type: Schema.Literal("line"),
	...WhiteboardElementBase,
	points: Schema.Array(WhiteboardPoint2D),
	startArrowhead: Schema.NullOr(WhiteboardArrowhead),
	endArrowhead: Schema.NullOr(WhiteboardArrowhead)
})

export const WhiteboardArrowElement = Schema.Struct({
	type: Schema.Literal("arrow"),
	...WhiteboardElementBase,
	points: Schema.Array(WhiteboardPoint2D),
	startArrowhead: Schema.NullOr(WhiteboardArrowhead),
	endArrowhead: Schema.NullOr(WhiteboardArrowhead),
	startBinding: Schema.optional(Schema.NullOr(WhiteboardArrowBindingSchema)),
	endBinding: Schema.optional(Schema.NullOr(WhiteboardArrowBindingSchema)),
	kind: Schema.optional(WhiteboardArrowKindSchema),
	bend: Schema.optional(Schema.Finite),
	label: Schema.optional(Schema.String),
	fontSize: Schema.optional(PositiveFinite)
})

export const WhiteboardFreedrawElement = Schema.Struct({
	type: Schema.Literal("freedraw"),
	...WhiteboardElementBase,
	points: Schema.Array(WhiteboardPressurePoint),
	simulatePressure: Schema.Boolean
})

export const WhiteboardTextElement = Schema.Struct({
	type: Schema.Literal("text"),
	...WhiteboardElementBase,
	text: Schema.String,
	fontSize: PositiveFinite
})

export const WhiteboardGeometryElement = Schema.Struct({
	type: Schema.Literal("geometry"),
	...WhiteboardElementBase,
	spec: GeometryBlockSpec
})
export type WhiteboardGeometryElement = typeof WhiteboardGeometryElement.Type

export const WhiteboardElement = Schema.Union([
	WhiteboardRectangleElement,
	WhiteboardDiamondElement,
	WhiteboardEllipseElement,
	WhiteboardLineElement,
	WhiteboardArrowElement,
	WhiteboardFreedrawElement,
	WhiteboardTextElement,
	WhiteboardGeometryElement
])
export type WhiteboardElement = typeof WhiteboardElement.Type
export type WhiteboardElementType = WhiteboardElement["type"]

export const WhiteboardView = Schema.Struct({
	x: Schema.Finite,
	y: Schema.Finite,
	zoom: Schema.Finite
})
export type WhiteboardView = typeof WhiteboardView.Type

export const WhiteboardScene = Schema.Struct({
	version: Schema.Literal(1),
	elements: Schema.Array(WhiteboardElement),
	background: WhiteboardBackground,
	view: Schema.NullOr(WhiteboardView)
})
export type WhiteboardScene = typeof WhiteboardScene.Type

export interface WhiteboardDrawStyle {
	readonly stroke: WhiteboardColor
	readonly fill: WhiteboardColor | "none"
	readonly fillStyle: WhiteboardFillStyle
	readonly strokeWidth: number
	readonly strokeStyle: WhiteboardStrokeStyle
	readonly roughness: number
	readonly edges: WhiteboardEdgeKind
	readonly opacity: number
	readonly fontSize: number
}

export const DEFAULT_WHITEBOARD_STYLE: WhiteboardDrawStyle = {
	stroke: "ink",
	fill: "none",
	fillStyle: "hachure",
	strokeWidth: 2,
	strokeStyle: "solid",
	roughness: 1,
	edges: "round",
	opacity: 100,
	fontSize: 20
}

export const StudyStudioSurfaceSchema = Schema.Literals(["embedded", "canvas"])
export type StudyStudioSurface = typeof StudyStudioSurfaceSchema.Type

export const StudyStudioStorageModeSchema = Schema.Literals(["db", "hybrid", "offline"])
export type StudyStudioStorageMode = typeof StudyStudioStorageModeSchema.Type

export { WHITEBOARD_ZOOM_MAX, WHITEBOARD_ZOOM_MIN }
export const WHITEBOARD_ZOOM_STEP = 0.15

const WHITEBOARD_TEXT_OVERLAY_PADDING = 12
const WHITEBOARD_TEXT_OVERLAY_WIDTH = 260
const WHITEBOARD_TEXT_OVERLAY_HEIGHT = 52

const roundToTwoDecimals = (value: number): number => {
	const rounded = Math.round(value * 100) / 100
	return Object.is(rounded, -0) ? 0 : rounded
}

const roundToFourDecimals = (value: number): number => {
	const rounded = Math.round(value * 10000) / 10000
	return Object.is(rounded, -0) ? 0 : rounded
}

const roundCoord = (value: number): number => {
	const rounded = Math.round(value)
	return Object.is(rounded, -0) ? 0 : rounded
}

const resolveActiveWhiteboardView = (view: WhiteboardView | null): WhiteboardView => {
	if (view === null) {
		return { x: 0, y: 0, zoom: 1 }
	}
	const safeZoom =
		Number.isFinite(view.zoom) && view.zoom > 0
			? Math.max(WHITEBOARD_ZOOM_MIN, Math.min(WHITEBOARD_ZOOM_MAX, view.zoom))
			: 1
	return {
		x: Number.isFinite(view.x) ? view.x : 0,
		y: Number.isFinite(view.y) ? view.y : 0,
		zoom: safeZoom
	}
}

export function applyWhiteboardZoom(
	scene: WhiteboardScene,
	input: {
		readonly delta: number
		readonly factor?: number | undefined
		readonly anchorX?: number | undefined
		readonly anchorY?: number | undefined
	}
): WhiteboardScene {
	const current = resolveActiveWhiteboardView(scene.view)
	const rawNextZoom =
		input.factor !== undefined && Number.isFinite(input.factor) && input.factor > 0
			? current.zoom * input.factor
			: current.zoom + (Number.isFinite(input.delta) ? input.delta : 0)
	const clampedZoom = Math.min(WHITEBOARD_ZOOM_MAX, Math.max(WHITEBOARD_ZOOM_MIN, rawNextZoom))
	const nextZoom = roundToFourDecimals(clampedZoom)
	const rawNextX =
		input.anchorX !== undefined && Number.isFinite(input.anchorX)
			? roundToTwoDecimals(input.anchorX - ((input.anchorX - current.x) / current.zoom) * nextZoom)
			: current.x
	const rawNextY =
		input.anchorY !== undefined && Number.isFinite(input.anchorY)
			? roundToTwoDecimals(input.anchorY - ((input.anchorY - current.y) / current.zoom) * nextZoom)
			: current.y
	const nextX = Number.isFinite(rawNextX) ? rawNextX : current.x
	const nextY = Number.isFinite(rawNextY) ? rawNextY : current.y

	if (
		scene.view !== null &&
		scene.view.x === nextX &&
		scene.view.y === nextY &&
		scene.view.zoom === nextZoom
	) {
		return scene
	}

	return {
		...scene,
		view: {
			x: nextX,
			y: nextY,
			zoom: nextZoom
		}
	}
}

export function resetWhiteboardView(scene: WhiteboardScene): WhiteboardScene {
	if (scene.view !== null && scene.view.x === 0 && scene.view.y === 0 && scene.view.zoom === 1) {
		return scene
	}
	return {
		...scene,
		view: { x: 0, y: 0, zoom: 1 }
	}
}

export function panWhiteboardView(scene: WhiteboardScene, x: number, y: number): WhiteboardScene {
	const current = resolveActiveWhiteboardView(scene.view)
	const nextX = Number.isFinite(x) ? roundCoord(x) : current.x
	const nextY = Number.isFinite(y) ? roundCoord(y) : current.y
	if (
		scene.view !== null &&
		scene.view.x === nextX &&
		scene.view.y === nextY &&
		scene.view.zoom === current.zoom
	) {
		return scene
	}
	return {
		...scene,
		view: {
			x: nextX,
			y: nextY,
			zoom: current.zoom
		}
	}
}

export function setWhiteboardBackground(
	scene: WhiteboardScene,
	background: WhiteboardBackground
): WhiteboardScene {
	if (scene.background === background) {
		return scene
	}
	return {
		...scene,
		background
	}
}

export function cycleWhiteboardBackground(current: WhiteboardBackground): WhiteboardBackground {
	switch (current) {
		case "dots":
			return "grid"
		case "grid":
			return "none"
		case "none":
			return "dots"
	}
}

export interface WhiteboardStrokeStyleApplyResult {
	readonly scene: WhiteboardScene
	readonly changed: boolean
}

export function applyWhiteboardStrokeStyleToElements(
	scene: WhiteboardScene,
	selectedIds: ReadonlyArray<string>,
	strokeStyle: WhiteboardStrokeStyle
): WhiteboardStrokeStyleApplyResult {
	if (selectedIds.length === 0 || scene.elements.length === 0) {
		return { scene, changed: false }
	}
	const selectedSet = new Set(selectedIds)
	let changed = false
	const nextElements = scene.elements.map((element): WhiteboardElement => {
		if (
			!selectedSet.has(element.id) ||
			element.type === "text" ||
			element.strokeStyle === strokeStyle
		) {
			return element
		}
		changed = true
		return {
			...element,
			strokeStyle
		}
	})
	if (!changed) {
		return { scene, changed: false }
	}
	return {
		scene: {
			...scene,
			elements: nextElements
		},
		changed: true
	}
}

export function resolveWhiteboardTextOverlayPosition(
	draft: Pick<WhiteboardElement, "x" | "y">,
	view: WhiteboardView | null,
	bounds: { readonly width: number; readonly height: number }
): { readonly left: number; readonly top: number } {
	const activeView = resolveActiveWhiteboardView(view)
	const safeDraftX = Number.isFinite(draft.x) ? draft.x : 0
	const safeDraftY = Number.isFinite(draft.y) ? draft.y : 0
	const rawLeft = activeView.x + safeDraftX * activeView.zoom
	const rawTop = activeView.y + safeDraftY * activeView.zoom

	const safeWidth = Number.isFinite(bounds.width) && bounds.width > 0 ? bounds.width : 0
	const safeHeight = Number.isFinite(bounds.height) && bounds.height > 0 ? bounds.height : 0

	const left =
		safeWidth <= WHITEBOARD_TEXT_OVERLAY_PADDING
			? 0
			: roundCoord(
					Math.min(
						Math.max(
							WHITEBOARD_TEXT_OVERLAY_PADDING,
							safeWidth - WHITEBOARD_TEXT_OVERLAY_WIDTH - WHITEBOARD_TEXT_OVERLAY_PADDING
						),
						Math.max(WHITEBOARD_TEXT_OVERLAY_PADDING, rawLeft)
					)
				)

	const top =
		safeHeight <= WHITEBOARD_TEXT_OVERLAY_PADDING
			? 0
			: roundCoord(
					Math.min(
						Math.max(
							WHITEBOARD_TEXT_OVERLAY_PADDING,
							safeHeight - WHITEBOARD_TEXT_OVERLAY_HEIGHT - WHITEBOARD_TEXT_OVERLAY_PADDING
						),
						Math.max(WHITEBOARD_TEXT_OVERLAY_PADDING, rawTop)
					)
				)

	return { left, top }
}

export function emptyWhiteboardScene(): WhiteboardScene {
	return {
		version: 1,
		elements: [],
		background: "dots",
		view: null
	}
}

const decodeSingleElement = Schema.decodeUnknownOption(WhiteboardElement)
const decodeViewOption = Schema.decodeUnknownOption(WhiteboardView)
const decodeBackgroundOption = Schema.decodeUnknownOption(WhiteboardBackground)
const decodeConceptIdOption = Schema.decodeUnknownOption(ConceptId)

const sanitizeWhiteboardView = (raw: unknown): WhiteboardView | null => {
	const viewOpt = decodeViewOption(raw)
	if (viewOpt._tag !== "Some") {
		return null
	}
	const { x, y, zoom } = viewOpt.value
	if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(zoom) || zoom <= 0) {
		return null
	}
	return {
		x,
		y,
		zoom: Math.max(WHITEBOARD_ZOOM_MIN, Math.min(WHITEBOARD_ZOOM_MAX, zoom))
	}
}

export function decodeWhiteboardScene(rawJson: string | null | undefined): WhiteboardScene {
	if (typeof rawJson !== "string" || rawJson.trim().length === 0) {
		return emptyWhiteboardScene()
	}
	try {
		const parsed: unknown = JSON.parse(rawJson)
		if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
			return emptyWhiteboardScene()
		}
		const record = parsed as Record<string, unknown>
		const rawElements = Array.isArray(record["elements"]) ? record["elements"] : []
		const validElements: Array<WhiteboardElement> = []
		const seenIds = new Set<string>()
		for (const candidate of rawElements) {
			const decoded = decodeSingleElement(candidate)
			if (decoded._tag === "Some" && !seenIds.has(decoded.value.id)) {
				seenIds.add(decoded.value.id)
				validElements.push(decoded.value)
			}
		}
		const bgOpt = decodeBackgroundOption(record["background"])
		return {
			version: 1,
			elements: validElements,
			background: bgOpt._tag === "Some" ? bgOpt.value : "dots",
			view: sanitizeWhiteboardView(record["view"])
		}
	} catch {
		return emptyWhiteboardScene()
	}
}

export function encodeWhiteboardScene(scene: WhiteboardScene): string {
	return JSON.stringify(scene)
}

export interface WhiteboardHistoryState {
	readonly past: ReadonlyArray<WhiteboardScene>
	readonly present: WhiteboardScene
	readonly future: ReadonlyArray<WhiteboardScene>
}

const MAX_WHITEBOARD_HISTORY = 60

export function createWhiteboardHistoryState(
	initial: WhiteboardScene = emptyWhiteboardScene()
): WhiteboardHistoryState {
	return {
		past: [],
		present: initial,
		future: []
	}
}

export function pushWhiteboardHistory(
	state: WhiteboardHistoryState,
	nextScene: WhiteboardScene
): WhiteboardHistoryState {
	const nextPast = [...state.past, state.present].slice(-MAX_WHITEBOARD_HISTORY)
	return {
		past: nextPast,
		present: nextScene,
		future: []
	}
}

export function undoWhiteboardHistory(state: WhiteboardHistoryState): WhiteboardHistoryState {
	if (state.past.length === 0) {
		return state
	}
	const previous = state.past[state.past.length - 1]
	if (previous === undefined) {
		return state
	}
	return {
		past: state.past.slice(0, -1),
		present: {
			...previous,
			view: state.present.view
		},
		future: [state.present, ...state.future]
	}
}

export function redoWhiteboardHistory(state: WhiteboardHistoryState): WhiteboardHistoryState {
	if (state.future.length === 0) {
		return state
	}
	const next = state.future[0]
	if (next === undefined) {
		return state
	}
	return {
		past: [...state.past, state.present],
		present: {
			...next,
			view: state.present.view
		},
		future: state.future.slice(1)
	}
}

export interface StudyStudioBundle {
	readonly flashcards: FlashcardDeck
	readonly quiz: RapidQuizDeck
	readonly mindMap: MindMapNode
}

export function deriveStudyStudioFromConceptPack(
	pack: ConceptPack,
	locale: "vi" | "en" = "vi"
): StudyStudioBundle {
	return {
		flashcards: deriveFlashcardDeckFromConceptPack(pack, locale),
		quiz: deriveRapidQuizFromConceptPack(pack, locale),
		mindMap: deriveMindMapFromConceptPack(pack, locale)
	}
}

export const StudioCustomFlashcard = Schema.Struct({
	cardId: Schema.NonEmptyString,
	userId: UserId,
	conceptId: ConceptId,
	category: FlashcardCategory,
	frontMarkdown: Schema.NonEmptyString,
	backMarkdown: Schema.NonEmptyString,
	hintText: Schema.optional(Schema.String),
	createdAtEpochMs: Schema.Int
})
export type StudioCustomFlashcard = typeof StudioCustomFlashcard.Type

export function mergeFlashcardDeckWithCustomCards(
	baseDeck: FlashcardDeck,
	customCards: ReadonlyArray<StudioCustomFlashcard>
): FlashcardDeck {
	const matchingCustom = customCards
		.filter((card) => card.conceptId === baseDeck.conceptId)
		.map((card): StudyFlashcard => ({
			id: card.cardId,
			category: card.category,
			frontMarkdown: card.frontMarkdown,
			backMarkdown: card.backMarkdown,
			...(card.hintText !== undefined && card.hintText.trim().length > 0
				? { hintText: card.hintText }
				: {})
		}))
	if (matchingCustom.length === 0) {
		return baseDeck
	}
	const seenIds = new Set(matchingCustom.map((c) => c.id))
	const remainingBase = baseDeck.cards.filter((c) => !seenIds.has(c.id))
	return {
		...baseDeck,
		cards: [...matchingCustom, ...remainingBase]
	}
}

export const StudioQuizAttemptRecord = Schema.Struct({
	attemptId: Schema.NonEmptyString,
	userId: UserId,
	conceptId: ConceptId,
	score: Schema.Int,
	totalQuestions: Schema.Int,
	completedAtEpochMs: Schema.Int
})
export type StudioQuizAttemptRecord = typeof StudioQuizAttemptRecord.Type

export const WhiteboardExportDocument = Schema.Struct({
	format: Schema.Literal("ahademy.whiteboard.v1"),
	conceptId: Schema.optional(ConceptId),
	title: Schema.optional(Schema.String),
	scene: WhiteboardScene
})
export type WhiteboardExportDocument = typeof WhiteboardExportDocument.Type

export function encodeWhiteboardExportPayload(input: {
	readonly scene: WhiteboardScene
	readonly conceptId?: ConceptId | undefined
	readonly title?: string | undefined
}): string {
	return JSON.stringify(
		{
			format: "ahademy.whiteboard.v1" as const,
			...(input.conceptId !== undefined ? { conceptId: input.conceptId } : {}),
			...(input.title !== undefined ? { title: input.title } : {}),
			scene: input.scene
		},
		null,
		2
	)
}

export type WhiteboardImportResult =
	| {
			readonly ok: true
			readonly scene: WhiteboardScene
			readonly conceptId?: ConceptId | undefined
			readonly title?: string | undefined
	  }
	| {
			readonly ok: false
			readonly reason: "empty_payload" | "invalid_json" | "invalid_scene"
	  }

export function decodeWhiteboardImportPayload(
	rawJson: string | null | undefined
): WhiteboardImportResult {
	if (typeof rawJson !== "string" || rawJson.trim().length === 0) {
		return { ok: false, reason: "empty_payload" }
	}
	try {
		const parsed: unknown = JSON.parse(rawJson)
		if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
			return { ok: false, reason: "invalid_scene" }
		}
		const record = parsed as Record<string, unknown>
		const candidateSceneRecord =
			record["format"] === "ahademy.whiteboard.v1" &&
			typeof record["scene"] === "object" &&
			record["scene"] !== null &&
			!Array.isArray(record["scene"])
				? (record["scene"] as Record<string, unknown>)
				: record

		if (!Array.isArray(candidateSceneRecord["elements"])) {
			return { ok: false, reason: "invalid_scene" }
		}

		const validElements: Array<WhiteboardElement> = []
		const seenIds = new Set<string>()
		for (const candidate of candidateSceneRecord["elements"]) {
			const decoded = decodeSingleElement(candidate)
			if (decoded._tag === "Some") {
				if (seenIds.has(decoded.value.id)) {
					return { ok: false, reason: "invalid_scene" }
				}
				seenIds.add(decoded.value.id)
				validElements.push(decoded.value)
			}
		}
		if (candidateSceneRecord["elements"].length > 0 && validElements.length === 0) {
			return { ok: false, reason: "invalid_scene" }
		}
		const bgOpt = decodeBackgroundOption(candidateSceneRecord["background"])
		const decodedConceptId =
			typeof record["conceptId"] === "string"
				? decodeConceptIdOption(record["conceptId"].trim())
				: { _tag: "None" as const }
		const conceptIdOpt = decodedConceptId._tag === "Some" ? decodedConceptId.value : undefined
		const titleOpt =
			typeof record["title"] === "string" && record["title"].trim().length > 0
				? record["title"].trim()
				: undefined

		return {
			ok: true,
			scene: {
				version: 1,
				elements: validElements,
				background: bgOpt._tag === "Some" ? bgOpt.value : "dots",
				view: sanitizeWhiteboardView(candidateSceneRecord["view"])
			},
			...(conceptIdOpt !== undefined ? { conceptId: conceptIdOpt } : {}),
			...(titleOpt !== undefined ? { title: titleOpt } : {})
		}
	} catch {
		return { ok: false, reason: "invalid_json" }
	}
}

const WHITEBOARD_SVG_COLOR_HEX: Record<WhiteboardColor, string> = {
	ink: "#1c1917",
	grey: "#78716c",
	red: "#dc2626",
	green: "#16a34a",
	blue: "#0284c7",
	amber: "#d97706",
	violet: "#7c3aed"
}

const WHITEBOARD_SVG_LABEL_HEX: Record<WhiteboardColor, string> = {
	ink: "#1c1917",
	grey: "#334155",
	red: "#b91c1c",
	green: "#047857",
	blue: "#1d4ed8",
	amber: "#b45309",
	violet: "#6d28d9"
}

const escapeXmlText = (raw: string): string =>
	raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

function renderSvgMultilineLabel(
	label: string,
	cx: number,
	cy: number,
	fontSize: number,
	fillHex: string,
	withPillBackground = false
): string {
	const trimmed = label.trim()
	if (trimmed.length === 0) {
		return ""
	}
	const safeFontSize = Number.isFinite(fontSize) && fontSize > 0 ? fontSize : 14
	const lines = trimmed.split("\n")
	const lineHeight = safeFontSize * 1.25
	const startY = cy - ((lines.length - 1) * lineHeight) / 2
	const tspans = lines
		.map(
			(line, idx) =>
				`<tspan x="${roundToTwoDecimals(cx)}" y="${roundToTwoDecimals(startY + idx * lineHeight)}" dominant-baseline="central">${escapeXmlText(line)}</tspan>`
		)
		.join("")
	const textMarkup = `<text text-anchor="middle" fill="${fillHex}" font-size="${safeFontSize}" font-family="sans-serif" font-weight="500">${tspans}</text>`
	if (!withPillBackground) {
		return textMarkup
	}
	const maxChars = Math.max(1, ...lines.map((line) => Array.from(line).length))
	const pillW = roundToTwoDecimals(maxChars * safeFontSize * 0.62 + 14)
	const pillH = roundToTwoDecimals(lines.length * lineHeight + 6)
	const pillX = roundToTwoDecimals(cx - pillW / 2)
	const pillY = roundToTwoDecimals(cy - pillH / 2)
	return `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="4" fill="#fafaf9" fill-opacity="0.92" stroke="${fillHex}" stroke-opacity="0.25" stroke-width="1" />${textMarkup}`
}

function resolveSvgDashAttribute(el: WhiteboardElement, safeStrokeWidth: number): string {
	if (el.strokeStyle === "dashed") {
		return ` stroke-dasharray="${safeStrokeWidth * 4} ${safeStrokeWidth * 3 + 4}"`
	}
	if (el.strokeStyle === "dotted") {
		return ` stroke-dasharray="${safeStrokeWidth * 0.5} ${safeStrokeWidth * 2.5 + 3}"`
	}
	return ""
}

export function renderWhiteboardSceneToSvgMarkup(
	scene: WhiteboardScene,
	options?: { readonly width?: number; readonly height?: number }
): string {
	const elementsById = createWhiteboardElementsMap(scene.elements)
	const contentBounds = computeWhiteboardContentBounds(scene.elements)
	const pad = 32
	const vbX = contentBounds !== null ? Math.floor(contentBounds.x - pad) : 0
	const vbY = contentBounds !== null ? Math.floor(contentBounds.y - pad) : 0
	const vbW = contentBounds !== null ? Math.max(120, Math.ceil(contentBounds.width + pad * 2)) : 960
	const vbH =
		contentBounds !== null ? Math.max(120, Math.ceil(contentBounds.height + pad * 2)) : 540
	const width =
		options?.width !== undefined && Number.isFinite(options.width) && options.width > 0
			? options.width
			: vbW
	const height =
		options?.height !== undefined && Number.isFinite(options.height) && options.height > 0
			? options.height
			: vbH

	const wrapGroup = (el: WhiteboardElement, cx: number, cy: number, inner: string): string => {
		const attrs: Array<string> = []
		if (el.angle !== 0) {
			attrs.push(
				`transform="rotate(${roundToTwoDecimals(el.angle)} ${roundToTwoDecimals(cx)} ${roundToTwoDecimals(cy)})"`
			)
		}
		if (el.opacity < 100) {
			attrs.push(`opacity="${roundToTwoDecimals(el.opacity / 100)}"`)
		}
		return attrs.length > 0 ? `<g ${attrs.join(" ")}>${inner}</g>` : inner
	}

	const shapes = scene.elements.map((el) => {
		const strokeHex = WHITEBOARD_SVG_COLOR_HEX[el.stroke] ?? "#1c1917"
		const labelHex = WHITEBOARD_SVG_LABEL_HEX[el.stroke] ?? "#1c1917"
		const fillHex = el.fill === "none" ? "none" : (WHITEBOARD_SVG_COLOR_HEX[el.fill] ?? "none")
		const fillOpacityAttr = fillHex === "none" ? "" : ` fill-opacity="0.14"`
		const safeStrokeWidth =
			Number.isFinite(el.strokeWidth) && el.strokeWidth > 0 ? el.strokeWidth : 1
		const safeOpacity = Number.isFinite(el.opacity) ? Math.max(0, Math.min(100, el.opacity)) : 100
		const safeShapeWidth = (raw: number): number =>
			Math.max(1, Number.isFinite(raw) && raw >= 0 ? raw : 1)
		const safeElementFontSize = (raw: number | undefined, fallback: number): number =>
			raw !== undefined && Number.isFinite(raw) && raw > 0 ? raw : fallback
		const dashAttr = resolveSvgDashAttribute(el, safeStrokeWidth)

		switch (el.type) {
			case "rectangle": {
				const w = safeShapeWidth(el.width)
				const h = safeShapeWidth(el.height)
				const cx = el.x + w / 2
				const cy = el.y + h / 2
				const rectMarkup = `<rect x="${el.x}" y="${el.y}" width="${w}" height="${h}" rx="${el.edges === "round" ? 6 : 0}" stroke="${strokeHex}" stroke-width="${safeStrokeWidth}"${dashAttr} fill="${fillHex}"${fillOpacityAttr} />`
				const labelMarkup =
					el.label !== undefined
						? renderSvgMultilineLabel(
								el.label,
								cx,
								cy,
								safeElementFontSize(el.fontSize, 14),
								labelHex
							)
						: ""
				return wrapGroup(el, cx, cy, `${rectMarkup}${labelMarkup}`)
			}
			case "diamond": {
				const w = safeShapeWidth(el.width)
				const h = safeShapeWidth(el.height)
				const cx = el.x + w / 2
				const cy = el.y + h / 2
				const pts = `${cx},${el.y} ${el.x + w},${cy} ${cx},${el.y + h} ${el.x},${cy}`
				const polyMarkup = `<polygon points="${pts}" stroke="${strokeHex}" stroke-width="${safeStrokeWidth}"${dashAttr} fill="${fillHex}"${fillOpacityAttr} />`
				const labelMarkup =
					el.label !== undefined
						? renderSvgMultilineLabel(
								el.label,
								cx,
								cy,
								safeElementFontSize(el.fontSize, 14),
								labelHex
							)
						: ""
				return wrapGroup(el, cx, cy, `${polyMarkup}${labelMarkup}`)
			}
			case "ellipse": {
				const w = safeShapeWidth(el.width)
				const h = safeShapeWidth(el.height)
				const cx = el.x + w / 2
				const cy = el.y + h / 2
				const ellipseMarkup = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" stroke="${strokeHex}" stroke-width="${safeStrokeWidth}"${dashAttr} fill="${fillHex}"${fillOpacityAttr} />`
				const labelMarkup =
					el.label !== undefined
						? renderSvgMultilineLabel(
								el.label,
								cx,
								cy,
								safeElementFontSize(el.fontSize, 14),
								labelHex
							)
						: ""
				return wrapGroup(el, cx, cy, `${ellipseMarkup}${labelMarkup}`)
			}
			case "line": {
				if (el.points.length === 0) return ""
				const d = el.points
					.map(
						(pt, idx) =>
							`${idx === 0 ? "M" : "L"} ${roundToTwoDecimals(el.x + pt[0])} ${roundToTwoDecimals(el.y + pt[1])}`
					)
					.join(" ")
				const bounds = getWhiteboardElementBounds(el, elementsById)
				const lineMarkup = `<path d="${d}" fill="none" stroke="${strokeHex}" stroke-width="${safeStrokeWidth}"${dashAttr} stroke-linecap="round" stroke-linejoin="round" />`
				return wrapGroup(el, bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, lineMarkup)
			}
			case "arrow": {
				const geo = resolveWhiteboardArrowGeometry(el, elementsById)
				const parts: Array<string> = [
					`<path d="${geo.pathD}" fill="none" stroke="${strokeHex}" stroke-width="${safeStrokeWidth}"${dashAttr} stroke-linecap="round" stroke-linejoin="round" />`
				]
				if (el.startArrowhead !== null) {
					const headD = buildWhiteboardArrowheadPath(
						geo.startPoint.x,
						geo.startPoint.y,
						geo.startAngle,
						el.startArrowhead,
						safeStrokeWidth
					)
					const filled = isWhiteboardArrowheadFilled(el.startArrowhead)
					parts.push(
						filled
							? `<path d="${headD}" fill="${strokeHex}" stroke="none" />`
							: `<path d="${headD}" fill="none" stroke="${strokeHex}" stroke-width="${safeStrokeWidth}" stroke-linecap="round" stroke-linejoin="round" />`
					)
				}
				if (el.endArrowhead !== null) {
					const headD = buildWhiteboardArrowheadPath(
						geo.endPoint.x,
						geo.endPoint.y,
						geo.endAngle,
						el.endArrowhead,
						safeStrokeWidth
					)
					const filled = isWhiteboardArrowheadFilled(el.endArrowhead)
					parts.push(
						filled
							? `<path d="${headD}" fill="${strokeHex}" stroke="none" />`
							: `<path d="${headD}" fill="none" stroke="${strokeHex}" stroke-width="${safeStrokeWidth}" stroke-linecap="round" stroke-linejoin="round" />`
					)
				}
				if (el.label !== undefined && el.label.trim().length > 0) {
					parts.push(
						renderSvgMultilineLabel(
							el.label,
							geo.labelPoint.x,
							geo.labelPoint.y,
							safeElementFontSize(el.fontSize, 13),
							labelHex,
							true
						)
					)
				}
				const arrowInner = parts.join("")
				return safeOpacity < 100
					? `<g opacity="${roundToTwoDecimals(safeOpacity / 100)}">${arrowInner}</g>`
					: arrowInner
			}
			case "freedraw": {
				if (el.points.length === 0) return ""
				const bounds = getWhiteboardElementBounds(el, elementsById)
				const cx = bounds.x + bounds.width / 2
				const cy = bounds.y + bounds.height / 2
				if (el.points.length === 1) {
					const pt = el.points[0]
					if (pt === undefined) return ""
					const r = Math.max(1.5, roundToTwoDecimals(safeStrokeWidth * 1.4))
					return wrapGroup(
						el,
						cx,
						cy,
						`<circle cx="${roundToTwoDecimals(el.x + pt[0])}" cy="${roundToTwoDecimals(el.y + pt[1])}" r="${r}" fill="${strokeHex}" />`
					)
				}
				const d = el.points
					.map(
						(pt, idx) =>
							`${idx === 0 ? "M" : "L"} ${roundToTwoDecimals(el.x + pt[0])} ${roundToTwoDecimals(el.y + pt[1])}`
					)
					.join(" ")
				return wrapGroup(
					el,
					cx,
					cy,
					`<path d="${d}" fill="none" stroke="${strokeHex}" stroke-width="${safeStrokeWidth}"${dashAttr} stroke-linecap="round" stroke-linejoin="round" />`
				)
			}
			case "text": {
				const w = safeShapeWidth(el.width)
				const h = safeShapeWidth(el.height)
				const cx = el.x + w / 2
				const cy = el.y + h / 2
				const safeTextFontSize = safeElementFontSize(el.fontSize, 14)
				const lines = el.text.split("\n")
				const textMarkup =
					lines.length === 1
						? `<text x="${el.x}" y="${el.y + safeTextFontSize}" fill="${strokeHex}" font-size="${safeTextFontSize}" font-family="sans-serif">${escapeXmlText(el.text)}</text>`
						: `<text x="${el.x}" y="${el.y + safeTextFontSize}" fill="${strokeHex}" font-size="${safeTextFontSize}" font-family="sans-serif">${lines
								.map(
									(line, idx) =>
										`<tspan x="${el.x}" y="${roundToTwoDecimals(el.y + safeTextFontSize + idx * safeTextFontSize * 1.25)}">${escapeXmlText(line)}</tspan>`
								)
								.join("")}</text>`
				return wrapGroup(el, cx, cy, textMarkup)
			}
			case "geometry": {
				const w = safeShapeWidth(el.width)
				const h = safeShapeWidth(el.height)
				const cx = el.x + w / 2
				const cy = el.y + h / 2
				const sw = roundToTwoDecimals(Math.max(1.2, safeStrokeWidth * 0.9))
				const inner = GeometryBlockSpec.match(el.spec, {
					"math-geometry": (geomSpec) => {
						const proj = projectMathGeometry2DToSvg(geomSpec)
						const fit = computeSvgBoundsBoxTransform(proj.bounds, {
							x: el.x,
							y: el.y,
							width: w,
							height: h
						})
						const svgParts: Array<string> = []
						for (const poly of proj.polygons) {
							if (poly.fill !== "none") {
								svgParts.push(
									`<polygon points="${poly.pointsStr}" fill="${strokeHex}" fill-opacity="0.09" stroke="none" />`
								)
							}
						}
						for (const circle of proj.circles) {
							const dash =
								circle.strokeDasharray !== undefined
									? ` stroke-dasharray="${circle.strokeDasharray}"`
									: ""
							if (circle.arcPathD !== undefined) {
								svgParts.push(
									`<path d="${circle.arcPathD}" fill="none" stroke="${strokeHex}" stroke-width="${sw}"${dash} />`
								)
							} else {
								svgParts.push(
									`<circle cx="${circle.cx}" cy="${circle.cy}" r="${circle.r}" fill="none" stroke="${strokeHex}" stroke-width="${sw}"${dash} />`
								)
							}
						}
						for (const seg of proj.segments) {
							const dash =
								seg.strokeDasharray !== undefined
									? ` stroke-dasharray="${seg.strokeDasharray}"`
									: ""
							svgParts.push(
								`<line x1="${seg.x1}" y1="${seg.y1}" x2="${seg.x2}" y2="${seg.y2}" stroke="${strokeHex}" stroke-width="${sw}"${dash} stroke-linecap="round" />`
							)
							for (const tick of seg.tickLines) {
								svgParts.push(
									`<line x1="${tick.x1}" y1="${tick.y1}" x2="${tick.x2}" y2="${tick.y2}" stroke="${strokeHex}" stroke-width="1.4" />`
								)
							}
							for (const pPath of seg.parallelPaths) {
								svgParts.push(
									`<path d="${pPath}" fill="none" stroke="${strokeHex}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />`
								)
							}
							if (seg.label !== undefined && seg.label.length > 0) {
								svgParts.push(
									`<text x="${seg.labelX}" y="${seg.labelY}" text-anchor="middle" fill="${labelHex}" font-size="11" font-style="italic" font-family="sans-serif">${escapeXmlText(seg.label)}</text>`
								)
							}
						}
						for (const ang of proj.angles) {
							svgParts.push(
								`<path d="${ang.pathD}" fill="none" stroke="${strokeHex}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />`
							)
							if (ang.label !== undefined && ang.label.length > 0) {
								svgParts.push(
									`<text x="${ang.labelX}" y="${ang.labelY}" text-anchor="middle" fill="${labelHex}" font-size="11" font-family="sans-serif">${escapeXmlText(ang.label)}</text>`
								)
							}
						}
						for (const pt of proj.points) {
							if (pt.showDot) {
								svgParts.push(`<circle cx="${pt.x}" cy="${pt.y}" r="3" fill="${strokeHex}" />`)
							}
							if (pt.label.length > 0) {
								svgParts.push(
									`<text x="${pt.labelX}" y="${pt.labelY}" text-anchor="middle" fill="${labelHex}" font-size="12" font-weight="600" font-style="italic" font-family="sans-serif">${escapeXmlText(pt.label)}</text>`
								)
							}
						}
						return `<g transform="${fit.transform}">${svgParts.join("")}</g>`
					},
					"math-3d": (solidSpec) => {
						const proj = projectMath3DToSvg(solidSpec)
						const fit = computeSvgBoundsBoxTransform(
							{ minX: 0, minY: 0, width: 320, height: 240 },
							{ x: el.x, y: el.y, width: w, height: h }
						)
						const svgParts: Array<string> = []
						for (const curved of proj.curvedSolids2D) {
							if (curved.sphereOutline !== undefined) {
								svgParts.push(
									`<circle cx="${curved.sphereOutline.cx}" cy="${curved.sphereOutline.cy}" r="${curved.sphereOutline.r}" fill="none" stroke="${strokeHex}" stroke-width="${sw}" />`
								)
							}
							for (const backD of curved.backDashedPaths) {
								svgParts.push(
									`<path d="${backD}" fill="none" stroke="${strokeHex}" stroke-width="${sw}" stroke-dasharray="5,5" />`
								)
							}
							for (const frontD of curved.frontPaths) {
								svgParts.push(
									`<path d="${frontD}" fill="none" stroke="${strokeHex}" stroke-width="${sw}" />`
								)
							}
							for (const sil of curved.silhouetteLines) {
								svgParts.push(
									`<line x1="${sil.x1}" y1="${sil.y1}" x2="${sil.x2}" y2="${sil.y2}" stroke="${strokeHex}" stroke-width="${sw}" stroke-linecap="round" />`
								)
							}
						}
						for (const edge of proj.edges2D) {
							const dash =
								edge.strokeDasharray !== undefined
									? ` stroke-dasharray="${edge.strokeDasharray}"`
									: ""
							svgParts.push(
								`<line x1="${edge.x1}" y1="${edge.y1}" x2="${edge.x2}" y2="${edge.y2}" stroke="${strokeHex}" stroke-width="${sw}"${dash} stroke-linecap="round" />`
							)
						}
						for (const footPath of proj.heightFootMarks2D) {
							svgParts.push(
								`<path d="${footPath}" fill="none" stroke="${strokeHex}" stroke-width="1.2" />`
							)
						}
						for (const v of proj.vertices2D) {
							svgParts.push(
								`<circle cx="${v.x}" cy="${v.y}" r="2.8" fill="${strokeHex}" />`,
								`<text x="${v.x + 6}" y="${v.y - 5}" fill="${labelHex}" font-size="11" font-weight="600" font-style="italic" font-family="sans-serif">${escapeXmlText(v.labelLatex)}</text>`
							)
						}
						return `<g transform="${fit.transform}">${svgParts.join("")}</g>`
					}
				})
				return wrapGroup(el, cx, cy, inner)
			}
		}
	})
	return [
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbX} ${vbY} ${vbW} ${vbH}" width="${width}" height="${height}">`,
		`<rect x="${vbX}" y="${vbY}" width="${vbW}" height="${vbH}" fill="#fafaf9" />`,
		...shapes.filter((s) => s.length > 0),
		`</svg>`
	].join("\n")
}

export function addCustomChildToMindMap(
	root: MindMapNode,
	parentId: string,
	child: {
		readonly id: string
		readonly label: string
		readonly detailMarkdown?: string | undefined
		readonly category?: MindMapNodeCategory | undefined
	}
): MindMapNode {
	const trimmedId = child.id.trim()
	const trimmedLabel = child.label.trim()
	if (trimmedId.length === 0 || trimmedLabel.length === 0) {
		return root
	}
	const newNode: MindMapNode = {
		id: trimmedId,
		label: trimmedLabel,
		...(child.detailMarkdown !== undefined && child.detailMarkdown.trim().length > 0
			? { detailMarkdown: child.detailMarkdown.trim() }
			: {}),
		category: child.category ?? "step",
		children: []
	}

	let inserted = false
	const updateNode = (current: MindMapNode): MindMapNode => {
		if (current.id === parentId) {
			inserted = true
			return {
				...current,
				children: [...current.children.filter((c) => c.id !== newNode.id), newNode]
			}
		}
		if (current.children.length === 0) {
			return current
		}
		return {
			...current,
			children: current.children.map(updateNode)
		}
	}

	const nextRoot = updateNode(root)
	if (inserted) {
		return nextRoot
	}
	return {
		...root,
		children: [...root.children.filter((c) => c.id !== newNode.id), newNode]
	}
}

export const MindMapExportDocument = Schema.Struct({
	format: Schema.Literal("ahademy.mindmap.v1"),
	conceptId: Schema.optional(ConceptId),
	title: Schema.optional(Schema.String),
	root: MindMapNodeSchema
})
export type MindMapExportDocument = typeof MindMapExportDocument.Type

const decodeMindMapNodeOption = Schema.decodeUnknownOption(MindMapNodeSchema)

export function encodeMindMapExportPayload(input: {
	readonly root: MindMapNode
	readonly conceptId?: ConceptId | undefined
	readonly title?: string | undefined
}): string {
	return JSON.stringify(
		{
			format: "ahademy.mindmap.v1" as const,
			...(input.conceptId !== undefined ? { conceptId: input.conceptId } : {}),
			...(input.title !== undefined ? { title: input.title } : {}),
			root: input.root
		},
		null,
		2
	)
}

export type MindMapImportResult =
	| {
			readonly ok: true
			readonly root: MindMapNode
			readonly conceptId?: ConceptId | undefined
			readonly title?: string | undefined
	  }
	| {
			readonly ok: false
			readonly reason: "empty_payload" | "invalid_json" | "invalid_mindmap"
	  }

export function decodeMindMapImportPayload(
	rawJson: string | null | undefined
): MindMapImportResult {
	if (typeof rawJson !== "string" || rawJson.trim().length === 0) {
		return { ok: false, reason: "empty_payload" }
	}
	try {
		const parsed: unknown = JSON.parse(rawJson)
		if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
			return { ok: false, reason: "invalid_mindmap" }
		}
		const record = parsed as Record<string, unknown>
		const candidateRoot =
			record["format"] === "ahademy.mindmap.v1" && record["root"] !== undefined
				? record["root"]
				: record

		const decodedRoot = decodeMindMapNodeOption(candidateRoot)
		if (decodedRoot._tag === "None") {
			return { ok: false, reason: "invalid_mindmap" }
		}
		const seenNodeIds = new Set<string>()
		const hasDuplicateNodeId = (node: MindMapNode): boolean => {
			if (seenNodeIds.has(node.id)) {
				return true
			}
			seenNodeIds.add(node.id)
			return node.children.some(hasDuplicateNodeId)
		}
		if (hasDuplicateNodeId(decodedRoot.value)) {
			return { ok: false, reason: "invalid_mindmap" }
		}
		const decodedConceptId =
			typeof record["conceptId"] === "string"
				? decodeConceptIdOption(record["conceptId"].trim())
				: { _tag: "None" as const }
		const conceptIdOpt = decodedConceptId._tag === "Some" ? decodedConceptId.value : undefined
		const titleOpt =
			typeof record["title"] === "string" && record["title"].trim().length > 0
				? record["title"].trim()
				: undefined
		return {
			ok: true,
			root: pruneOrphanMindMapCrossLinks(decodedRoot.value),
			...(conceptIdOpt !== undefined ? { conceptId: conceptIdOpt } : {}),
			...(titleOpt !== undefined ? { title: titleOpt } : {})
		}
	} catch {
		return { ok: false, reason: "invalid_json" }
	}
}

const decodeRapidQuizDeckOption = Schema.decodeUnknownOption(RapidQuizDeck)

export function encodeQuizExportPayload(deck: RapidQuizDeck): string {
	return JSON.stringify(
		{
			format: "ahademy.quiz.v1" as const,
			deck
		},
		null,
		2
	)
}

export type QuizImportResult =
	| { readonly ok: true; readonly deck: RapidQuizDeck }
	| {
			readonly ok: false
			readonly reason: "empty_payload" | "invalid_json" | "invalid_quiz"
	  }

export function decodeQuizImportPayload(rawJson: string | null | undefined): QuizImportResult {
	if (typeof rawJson !== "string" || rawJson.trim().length === 0) {
		return { ok: false, reason: "empty_payload" }
	}
	try {
		const parsed: unknown = JSON.parse(rawJson)
		if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
			return { ok: false, reason: "invalid_quiz" }
		}
		const record = parsed as Record<string, unknown>
		const candidateDeck =
			record["format"] === "ahademy.quiz.v1" && record["deck"] !== undefined
				? record["deck"]
				: record
		const decoded = decodeRapidQuizDeckOption(candidateDeck)
		if (decoded._tag === "None") {
			return { ok: false, reason: "invalid_quiz" }
		}
		return { ok: true, deck: decoded.value }
	} catch {
		return { ok: false, reason: "invalid_json" }
	}
}
