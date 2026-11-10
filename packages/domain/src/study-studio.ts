import { Schema } from "effect"
import {
	type ConceptPack,
	ExamQuestion,
	type FormulaOrRuleNode,
	type GivenFactNode,
	type GoalNode
} from "./curriculum"
import { deriveMethodRecognitionAndTrapCheck } from "./domains/curriculum/active-intuition"
import { ConceptId, QuestionId } from "./ids"

export const FlashcardCategory = Schema.Literals([
	"concept",
	"formula",
	"method",
	"trap"
])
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
	const correctRuleId = primaryGoal?.correctRuleNodeId

	for (const rule of ruleNodes) {
		const isTrap =
			rule.distractorHint !== undefined ||
			(correctRuleId !== undefined && rule.nodeId !== correctRuleId)

		if (isTrap) {
			cards.push({
				id: `${pack.conceptId}:card:trap:${rule.nodeId}`,
				category: "trap",
				frontMarkdown:
					locale === "en"
						? `Why is the formula $${rule.formulaLatex}$ a common trap in "${pack.title}"?`
						: `Vì sao công thức $${rule.formulaLatex}$ là bẫy sai lầm phổ biến trong bài "${pack.title}"?`,
				backMarkdown:
					rule.distractorHint ??
					rule.explanation,
				hintText: rule.explanation
			})
		} else {
			cards.push({
				id: `${pack.conceptId}:card:formula:${rule.nodeId}`,
				category: "formula",
				frontMarkdown:
					primaryGoal !== undefined
						? `${primaryGoal.promptQuestion} ($${primaryGoal.targetSymbol}$)`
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
	const primaryGoal = goalNodes[0]
	const correctRule =
		ruleNodes.find((r) => r.nodeId === primaryGoal?.correctRuleNodeId) ??
		ruleNodes[0]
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
			if (exercise.question._tag === "MultipleChoiceQuestion") {
				items.push({
					id: `${pack.conceptId}:quiz:ex:${exercise.exerciseId}`,
					promptMarkdown: exercise.question.promptMarkdown,
					options: exercise.question.options,
					correctIndex: exercise.question.correctOptionIndex,
					hintMarkdown: methodHint,
					explanationMarkdown: exercise.question.explanationMarkdown,
					sourceQuestion: exercise.question
				})
			} else if (exercise.question._tag === "ShortResponseQuestion") {
				const ans = exercise.question.expectedNumericAnswer
				const options: readonly [string, string, string, string] = [
					String(ans),
					String(Number((ans * 2 + 1).toFixed(2))),
					String(Number((ans / 2 - 0.5).toFixed(2))),
					String(Number((ans + 5).toFixed(2)))
				]
				items.push({
					id: `${pack.conceptId}:quiz:ex:${exercise.exerciseId}`,
					promptMarkdown: exercise.question.promptMarkdown,
					options,
					correctIndex: 0,
					hintMarkdown: methodHint,
					explanationMarkdown: exercise.question.explanationMarkdown,
					sourceQuestion: exercise.question
				})
			}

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
		const trapRules = ruleNodes.filter((r) => r.nodeId !== correctRule.nodeId)
		const trap1 = trapRules[0]?.formulaLatex ?? `${correctRule.formulaLatex} + 1`
		const trap2 =
			trapRules[1]?.formulaLatex ??
			`\\frac{1}{${correctRule.formulaLatex.replace(/^\$/, "")}}`
		const trap3 = `2 \\cdot (${correctRule.formulaLatex})`

		const syntheticQuestionId = QuestionId.makeUnsafe(
			`quiz-rule-${pack.conceptId}`
		)
		const promptMarkdown =
			primaryGoal !== undefined
				? `${primaryGoal.promptQuestion} ($${primaryGoal.targetSymbol}$)`
				: locale === "en"
					? `Which formula governs "${pack.title}"?`
					: `Công thức đúng cần chọn cho bài "${pack.title}" là gì?`
		const options: readonly [string, string, string, string] = [
			`$${correctRule.formulaLatex}$`,
			`$${trap1}$`,
			`$${trap2}$`,
			`$${trap3}$`
		]
		items.push({
			id: `${pack.conceptId}:quiz:rule`,
			promptMarkdown,
			options,
			correctIndex: 0,
			hintMarkdown: correctRule.explanation,
			explanationMarkdown: `${correctRule.explanation}${trapRules[0]?.distractorHint !== undefined ? ` (${trapRules[0].distractorHint})` : ""}`,
			sourceQuestion: {
				_tag: "MultipleChoiceQuestion",
				questionId: syntheticQuestionId,
				promptMarkdown,
				options,
				correctOptionIndex: 0,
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
		const options: readonly [string, string, string, string] = [
			finalAns,
			locale === "en" ? "0 (equilibrium cancels)" : "0 (triệt tiêu hoàn toàn)",
			locale === "en" ? "Twice the initial value" : "Gấp đôi giá trị ban đầu",
			locale === "en" ? "Undefined / diverges" : "Không xác định"
		]
		items.push({
			id: `${pack.conceptId}:quiz:forward`,
			promptMarkdown,
			options,
			correctIndex: 0,
			hintMarkdown: firstStep?.description ?? defaultHint,
			explanationMarkdown: pack.forwardExecution.steps
				.map((s) => `${s.stepNumber}. ${s.description}: $${s.latexExpression}$`)
				.join("\n")
		})
	}

	if (items.length < 3) {
		const eli5Question =
			pack.eli5Block?.summaryQuestion ?? pack.realWorldHook.phenomenonQuestion
		const eli5Answer =
			pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown
		items.push({
			id: `${pack.conceptId}:quiz:eli5`,
			promptMarkdown: eli5Question,
			options: [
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
			correctIndex: 0,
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

export interface MindMapNode {
	readonly id: string
	readonly label: string
	readonly detailMarkdown?: string | undefined
	readonly category: MindMapNodeCategory
	readonly children: ReadonlyArray<MindMapNode>
}

export const MindMapNodeSchema: Schema.Schema<MindMapNode> = Schema.suspend(
	() =>
		Schema.Struct({
			id: Schema.NonEmptyString,
			label: Schema.NonEmptyString,
			detailMarkdown: Schema.optional(Schema.String),
			category: MindMapNodeCategory,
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
	readonly d: string
}

export interface MindMapLayout {
	readonly nodes: ReadonlyArray<PlacedMindMapNode>
	readonly edges: ReadonlyArray<MindMapEdge>
	readonly width: number
	readonly height: number
}

export const MIND_MAP_NODE_HEIGHT = 40
export const MIND_MAP_TOGGLE_SIZE = 24
const MIND_MAP_H_GAP = 68
const MIND_MAP_V_GAP = 16
const MIND_MAP_PAD = 28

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
	const edges: Array<MindMapEdge> = []

	const place = (item: SubtreeItem, topY: number): PlacedMindMapNode => {
		const x = depthX.get(item.depth) ?? MIND_MAP_PAD
		const y = topY + (item.subtreeHeight - MIND_MAP_NODE_HEIGHT) / 2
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

		let childTop =
			topY +
			(item.subtreeHeight -
				(item.children.reduce((acc, c) => acc + c.subtreeHeight, 0) +
					Math.max(0, item.children.length - 1) * MIND_MAP_V_GAP)) /
				2

		for (const child of item.children) {
			const placedChild = place(child, childTop)
			childTop += child.subtreeHeight + MIND_MAP_V_GAP

			const startX =
				currentPlaced.x +
				currentPlaced.width +
				(currentPlaced.node.children.length > 0 ? MIND_MAP_TOGGLE_SIZE + 8 : 0)
			const startY = currentPlaced.y + MIND_MAP_NODE_HEIGHT / 2
			const endX = placedChild.x
			const endY = placedChild.y + MIND_MAP_NODE_HEIGHT / 2
			const midX = (startX + endX) / 2

			edges.push({
				id: `${currentPlaced.node.id}->${placedChild.node.id}`,
				fromId: currentPlaced.node.id,
				toId: placedChild.node.id,
				d: `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`
			})
		}

		return currentPlaced
	}

	place(tree, MIND_MAP_PAD)

	const totalWidth = Math.max(
		360,
		...placedNodes.map((n) => n.x + n.width + MIND_MAP_TOGGLE_SIZE + MIND_MAP_PAD)
	)
	const totalHeight = Math.max(200, tree.subtreeHeight + MIND_MAP_PAD * 2)

	return {
		nodes: placedNodes,
		edges,
		width: totalWidth,
		height: totalHeight
	}
}

export const AnatomyPoint = Schema.Struct({
	x: Schema.Number,
	y: Schema.Number,
	z: Schema.Number
})
export type AnatomyPoint = typeof AnatomyPoint.Type

export const AnatomyPartRole = Schema.Literals([
	"base",
	"structure",
	"mechanism",
	"control",
	"subject"
])
export type AnatomyPartRole = typeof AnatomyPartRole.Type

export const AnatomyPartDetail = Schema.Literals([
	"groove",
	"screws",
	"ruler",
	"knurl",
	"label",
	"vents",
	"seam",
	"grid"
])
export type AnatomyPartDetail = typeof AnatomyPartDetail.Type

export const AnatomyBoxGeometry = Schema.Struct({
	kind: Schema.Literal("box"),
	x: Schema.Number,
	y: Schema.Number,
	z: Schema.Number,
	w: Schema.Number,
	d: Schema.Number,
	h: Schema.Number,
	corner: Schema.Number,
	details: Schema.Array(AnatomyPartDetail)
})

export const AnatomyCylinderGeometry = Schema.Struct({
	kind: Schema.Literal("cylinder"),
	x: Schema.Number,
	y: Schema.Number,
	z: Schema.Number,
	radius: Schema.Number,
	h: Schema.Number,
	details: Schema.Array(AnatomyPartDetail)
})

export const AnatomyRodGeometry = Schema.Struct({
	kind: Schema.Literal("rod"),
	axis: Schema.Literals(["x", "y"]),
	x: Schema.Number,
	y: Schema.Number,
	z: Schema.Number,
	length: Schema.Number,
	radius: Schema.Number,
	details: Schema.Array(AnatomyPartDetail)
})

export const AnatomySpringGeometry = Schema.Struct({
	kind: Schema.Literal("spring"),
	axis: Schema.Literals(["x", "y", "z"]),
	x: Schema.Number,
	y: Schema.Number,
	z: Schema.Number,
	length: Schema.Number,
	radius: Schema.Number,
	turns: Schema.Number
})

export const AnatomyBallGeometry = Schema.Struct({
	kind: Schema.Literal("ball"),
	x: Schema.Number,
	y: Schema.Number,
	z: Schema.Number,
	radius: Schema.Number
})

export const AnatomyNeedleGeometry = Schema.Struct({
	kind: Schema.Literal("needle"),
	x: Schema.Number,
	y: Schema.Number,
	z: Schema.Number,
	length: Schema.Number,
	angle: Schema.Number
})

export const AnatomyCableGeometry = Schema.Struct({
	kind: Schema.Literal("cable"),
	points: Schema.Array(AnatomyPoint)
})

export const AnatomyGeometry = Schema.Union([
	AnatomyBoxGeometry,
	AnatomyCylinderGeometry,
	AnatomyRodGeometry,
	AnatomySpringGeometry,
	AnatomyBallGeometry,
	AnatomyNeedleGeometry,
	AnatomyCableGeometry
])
export type AnatomyGeometry = typeof AnatomyGeometry.Type

export const AnatomyPart = Schema.Struct({
	id: Schema.NonEmptyString,
	name: Schema.NonEmptyString,
	role: AnatomyPartRole,
	assembly: Schema.NonEmptyString,
	explanation: Schema.String,
	geometry: AnatomyGeometry
})
export type AnatomyPart = typeof AnatomyPart.Type

export const AnatomyAssembly = Schema.Struct({
	id: Schema.NonEmptyString,
	name: Schema.NonEmptyString,
	explode: AnatomyPoint
})
export type AnatomyAssembly = typeof AnatomyAssembly.Type

export const AnatomyMove = Schema.Struct({
	target: Schema.NonEmptyString,
	offset: AnatomyPoint,
	turn: Schema.Number,
	stretch: Schema.Number
})
export type AnatomyMove = typeof AnatomyMove.Type

export const AnatomyStep = Schema.Struct({
	title: Schema.NonEmptyString,
	explanation: Schema.String,
	readout: Schema.String,
	focus: Schema.Array(Schema.String),
	moves: Schema.Array(AnatomyMove)
})
export type AnatomyStep = typeof AnatomyStep.Type

export const AnatomyCamera = Schema.Struct({
	azimuth: Schema.Number,
	elevation: Schema.Number
})
export type AnatomyCamera = typeof AnatomyCamera.Type

export const AnatomyScene = Schema.Struct({
	title: Schema.NonEmptyString,
	object: Schema.String,
	caption: Schema.String,
	camera: AnatomyCamera,
	assemblies: Schema.Array(AnatomyAssembly),
	parts: Schema.Array(AnatomyPart),
	steps: Schema.Array(AnatomyStep)
})
export type AnatomyScene = typeof AnatomyScene.Type

export function validateAnatomyScene(scene: AnatomyScene): AnatomyScene {
	const azimuth = Math.max(-180, Math.min(180, Number.isFinite(scene.camera.azimuth) ? scene.camera.azimuth : 42))
	const elevation = Math.max(12, Math.min(75, Number.isFinite(scene.camera.elevation) ? scene.camera.elevation : 28))

	const validParts = scene.parts.map((part): AnatomyPart => {
		const g = part.geometry
		switch (g.kind) {
			case "box":
				return {
					...part,
					geometry: {
						...g,
						w: Math.max(8, g.w),
						d: Math.max(8, g.d),
						h: Math.max(4, g.h),
						corner: Math.max(0, Math.min(g.corner, Math.min(g.w, g.d) / 2))
					}
				}
			case "cylinder":
				return {
					...part,
					geometry: {
						...g,
						radius: Math.max(4, g.radius),
						h: Math.max(4, g.h)
					}
				}
			case "rod":
				return {
					...part,
					geometry: {
						...g,
						length: Math.max(8, g.length),
						radius: Math.max(2, g.radius)
					}
				}
			case "spring":
				return {
					...part,
					geometry: {
						...g,
						length: Math.max(12, g.length),
						radius: Math.max(4, g.radius),
						turns: Math.max(3, Math.min(16, Math.round(g.turns)))
					}
				}
			case "ball":
				return {
					...part,
					geometry: {
						...g,
						radius: Math.max(4, g.radius)
					}
				}
			case "needle":
				return {
					...part,
					geometry: {
						...g,
						length: Math.max(8, g.length)
					}
				}
			case "cable":
				return {
					...part,
					geometry: {
						...g,
						points:
							g.points.length >= 2
								? g.points
								: [
										{ x: 0, y: 0, z: 0 },
										{ x: 40, y: 0, z: 20 }
									]
					}
				}
		}
	})

	return {
		...scene,
		camera: { azimuth, elevation },
		parts: validParts
	}
}

export function deriveAnatomySceneFromConceptPack(
	pack: ConceptPack,
	locale: "vi" | "en" = "vi"
): AnatomyScene {
	const ruleNodes = pack.backwardTree.nodes.filter(
		(n): n is FormulaOrRuleNode => n._tag === "FormulaOrRuleNode"
	)
	const factNodes = pack.backwardTree.nodes.filter(
		(n): n is GivenFactNode => n._tag === "GivenFactNode"
	)
	const primaryFormula = ruleNodes[0]?.formulaLatex ?? "F = -kx"
	const primaryExplanation =
		ruleNodes[0]?.explanation ?? pack.realWorldHook.explanationMarkdown
	const primaryFact =
		factNodes[0] !== undefined
			? `${factNodes[0].factLabel}${factNodes[0].valueText !== undefined ? `: ${factNodes[0].valueText}` : ""}`
			: pack.title

	const assemblies: ReadonlyArray<AnatomyAssembly> = [
		{
			id: "frame-assembly",
			name: locale === "en" ? "Reference Base & Scale" : "Đế chuẩn & Thước đo hệ quy chiếu",
			explode: { x: 0, y: 0, z: -28 }
		},
		{
			id: "core-mechanism",
			name: locale === "en" ? "Elastic / Coupler Mechanism" : "Cơ cấu truyền lực & Đàn hồi",
			explode: { x: 0, y: -24, z: 18 }
		},
		{
			id: "active-payload",
			name: locale === "en" ? "Active State & Gauge" : "Khối trạng thái & Đồng hồ chỉ thị",
			explode: { x: 24, y: 20, z: 36 }
		}
	]

	const parts: ReadonlyArray<AnatomyPart> = [
		{
			id: "base-plate",
			name: locale === "en" ? "Calibration Platform" : "Bàn chuẩn hệ quy chiếu",
			role: "base",
			assembly: "frame-assembly",
			explanation: primaryFact,
			geometry: {
				kind: "box",
				x: -90,
				y: -55,
				z: 0,
				w: 180,
				d: 110,
				h: 14,
				corner: 6,
				details: ["grid", "ruler", "screws"]
			}
		},
		{
			id: "support-pillar",
			name: locale === "en" ? "Anchor Stator Column" : "Trụ neo cố định",
			role: "structure",
			assembly: "frame-assembly",
			explanation: pack.realWorldHook.phenomenonQuestion,
			geometry: {
				kind: "box",
				x: -82,
				y: -26,
				z: 14,
				w: 22,
				d: 52,
				h: 58,
				corner: 4,
				details: ["screws", "seam"]
			}
		},
		{
			id: "guide-rod",
			name: locale === "en" ? "Frictionless Guide Rail" : "Thanh dẫn hướng chuẩn",
			role: "structure",
			assembly: "core-mechanism",
			explanation: pack.analogyBlock.bodyMarkdown,
			geometry: {
				kind: "rod",
				axis: "x",
				x: -60,
				y: 0,
				z: 28,
				length: 136,
				radius: 4,
				details: ["groove"]
			}
		},
		{
			id: "main-spring",
			name: locale === "en" ? "Coupling Spring / Field Coil" : "Lò xo / Cuộn ghép tương tác",
			role: "mechanism",
			assembly: "core-mechanism",
			explanation: `$$${primaryFormula}$$\n\n${primaryExplanation}`,
			geometry: {
				kind: "spring",
				axis: "x",
				x: -58,
				y: 0,
				z: 48,
				length: 68,
				radius: 12,
				turns: 7
			}
		},
		{
			id: "subject-mass",
			name: locale === "en" ? "Active Test Body" : "Khối vật khảo sát chính",
			role: "subject",
			assembly: "active-payload",
			explanation:
				pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown,
			geometry: {
				kind: "box",
				x: 10,
				y: -22,
				z: 20,
				w: 44,
				d: 44,
				h: 42,
				corner: 6,
				details: ["label", "vents"]
			}
		},
		{
			id: "sensor-cylinder",
			name: locale === "en" ? "Phase / Rate Dial" : "Cảm biến & Mặt đồng hồ đo",
			role: "control",
			assembly: "active-payload",
			explanation: pack.forwardExecution.finalAnswerText,
			geometry: {
				kind: "cylinder",
				x: 62,
				y: -32,
				z: 14,
				radius: 18,
				h: 22,
				details: ["knurl", "seam"]
			}
		},
		{
			id: "gauge-needle",
			name: locale === "en" ? "State Vector Pointer" : "Kim chỉ thị trạng thái",
			role: "control",
			assembly: "active-payload",
			explanation:
				pack.forwardExecution.steps[0]?.description ??
				pack.forwardExecution.finalAnswerText,
			geometry: {
				kind: "needle",
				x: 62,
				y: -32,
				z: 37,
				length: 15,
				angle: -35
			}
		},
		{
			id: "sensor-cable",
			name: locale === "en" ? "Feedback Telemetry Line" : "Dây truyền tín hiệu đo",
			role: "mechanism",
			assembly: "core-mechanism",
			explanation: primaryFact,
			geometry: {
				kind: "cable",
				points: [
					{ x: -60, y: 24, z: 32 },
					{ x: 0, y: 36, z: 18 },
					{ x: 52, y: -18, z: 24 }
				]
			}
		}
	]

	const forwardSteps = pack.forwardExecution.steps
	const steps: ReadonlyArray<AnatomyStep> = [
		{
			title:
				locale === "en"
					? "1. Equilibrium & Initial Parameters"
					: "1. Trạng thái cân bằng & Thông số đầu vào",
			explanation: primaryFact,
			readout: `x = 0 | ${primaryFormula}`,
			focus: ["base-plate", "support-pillar", "subject-mass"],
			moves: []
		},
		{
			title:
				forwardSteps[0] !== undefined
					? `2. ${forwardSteps[0].description}`
					: locale === "en"
						? "2. Forward Displacement & Energy Storage"
						: "2. Kích thích dịch chuyển & Tích lũy tương tác",
			explanation:
				forwardSteps[0] !== undefined
					? `$$${forwardSteps[0].latexExpression}$$`
					: primaryExplanation,
			readout:
				forwardSteps[0]?.latexExpression ??
				pack.forwardExecution.finalAnswerText,
			focus: ["main-spring", "subject-mass", "gauge-needle"],
			moves: [
				{
					target: "main-spring",
					offset: { x: 0, y: 0, z: 0 },
					turn: 0,
					stretch: 24
				},
				{
					target: "subject-mass",
					offset: { x: 24, y: 0, z: 0 },
					turn: 0,
					stretch: 0
				},
				{
					target: "gauge-needle",
					offset: { x: 0, y: 0, z: 0 },
					turn: 75,
					stretch: 0
				}
			]
		},
		{
			title:
				forwardSteps[1] !== undefined
					? `3. ${forwardSteps[1].description}`
					: locale === "en"
						? "3. Restoring Response & Final Readout"
						: "3. Phản hồi phục hồi & Kết quả chuẩn",
			explanation: `${primaryExplanation}\n\n**${locale === "en" ? "Result" : "Kết quả"}:** ${pack.forwardExecution.finalAnswerText}`,
			readout: pack.forwardExecution.finalAnswerText,
			focus: ["main-spring", "subject-mass", "sensor-cylinder", "gauge-needle"],
			moves: [
				{
					target: "main-spring",
					offset: { x: 0, y: 0, z: 0 },
					turn: 0,
					stretch: -16
				},
				{
					target: "subject-mass",
					offset: { x: -16, y: 0, z: 0 },
					turn: 0,
					stretch: 0
				},
				{
					target: "gauge-needle",
					offset: { x: 0, y: 0, z: 0 },
					turn: -45,
					stretch: 0
				}
			]
		}
	]

	return validateAnatomyScene({
		title: pack.title,
		object: pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown,
		caption: `${pack.analogyBlock.title}: ${pack.analogyBlock.bodyMarkdown}`,
		camera: {
			azimuth: 42,
			elevation: 28
		},
		assemblies,
		parts,
		steps
	})
}

export const WHITEBOARD_COLORS = [
	"ink",
	"grey",
	"red",
	"green",
	"blue",
	"amber",
	"violet"
] as const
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

const WhiteboardElementBase = {
	id: Schema.NonEmptyString,
	x: Schema.Number,
	y: Schema.Number,
	width: Schema.Number,
	height: Schema.Number,
	angle: Schema.Number,
	stroke: WhiteboardColor,
	fill: Schema.Union([WhiteboardColor, Schema.Literal("none")]),
	fillStyle: WhiteboardFillStyle,
	strokeWidth: Schema.Number,
	strokeStyle: WhiteboardStrokeStyle,
	roughness: Schema.Number,
	edges: WhiteboardEdgeKind,
	opacity: Schema.Number,
	seed: Schema.Number
}

export const WhiteboardPoint2D = Schema.Tuple([Schema.Number, Schema.Number])
export type WhiteboardPoint2D = typeof WhiteboardPoint2D.Type

export const WhiteboardPressurePoint = Schema.Tuple([
	Schema.Number,
	Schema.Number,
	Schema.Number
])
export type WhiteboardPressurePoint = typeof WhiteboardPressurePoint.Type

export const WhiteboardRectangleElement = Schema.Struct({
	type: Schema.Literal("rectangle"),
	...WhiteboardElementBase
})

export const WhiteboardDiamondElement = Schema.Struct({
	type: Schema.Literal("diamond"),
	...WhiteboardElementBase
})

export const WhiteboardEllipseElement = Schema.Struct({
	type: Schema.Literal("ellipse"),
	...WhiteboardElementBase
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
	endArrowhead: Schema.NullOr(WhiteboardArrowhead)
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
	fontSize: Schema.Number
})

export const WhiteboardElement = Schema.Union([
	WhiteboardRectangleElement,
	WhiteboardDiamondElement,
	WhiteboardEllipseElement,
	WhiteboardLineElement,
	WhiteboardArrowElement,
	WhiteboardFreedrawElement,
	WhiteboardTextElement
])
export type WhiteboardElement = typeof WhiteboardElement.Type
export type WhiteboardElementType = WhiteboardElement["type"]

export const WhiteboardView = Schema.Struct({
	x: Schema.Number,
	y: Schema.Number,
	zoom: Schema.Number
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
		for (const candidate of rawElements) {
			const decoded = decodeSingleElement(candidate)
			if (decoded._tag === "Some") {
				validElements.push(decoded.value)
			}
		}
		const bgOpt = decodeBackgroundOption(record["background"])
		const viewOpt = decodeViewOption(record["view"])
		return {
			version: 1,
			elements: validElements,
			background: bgOpt._tag === "Some" ? bgOpt.value : "dots",
			view: viewOpt._tag === "Some" ? viewOpt.value : null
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

export function undoWhiteboardHistory(
	state: WhiteboardHistoryState
): WhiteboardHistoryState {
	if (state.past.length === 0) {
		return state
	}
	const previous = state.past[state.past.length - 1]
	if (previous === undefined) {
		return state
	}
	return {
		past: state.past.slice(0, -1),
		present: previous,
		future: [state.present, ...state.future]
	}
}

export function redoWhiteboardHistory(
	state: WhiteboardHistoryState
): WhiteboardHistoryState {
	if (state.future.length === 0) {
		return state
	}
	const next = state.future[0]
	if (next === undefined) {
		return state
	}
	return {
		past: [...state.past, state.present],
		present: next,
		future: state.future.slice(1)
	}
}

export interface StudyStudioBundle {
	readonly flashcards: FlashcardDeck
	readonly quiz: RapidQuizDeck
	readonly mindMap: MindMapNode
	readonly anatomy: AnatomyScene
}

export function deriveStudyStudioFromConceptPack(
	pack: ConceptPack,
	locale: "vi" | "en" = "vi"
): StudyStudioBundle {
	return {
		flashcards: deriveFlashcardDeckFromConceptPack(pack, locale),
		quiz: deriveRapidQuizFromConceptPack(pack, locale),
		mindMap: deriveMindMapFromConceptPack(pack, locale),
		anatomy: deriveAnatomySceneFromConceptPack(pack, locale)
	}
}
