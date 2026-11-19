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

function buildFormulaDistractors(
	formulaLatex: string,
	trapRules: ReadonlyArray<FormulaOrRuleNode>
): readonly [string, string, string] {
	const cleaned = formulaLatex.replace(/^\$|\$$/g, "").trim()
	const eqIdx = cleaned.indexOf("=")
	const lhs = eqIdx > 0 ? cleaned.slice(0, eqIdx).trim() : ""
	const rhs = eqIdx > 0 ? cleaned.slice(eqIdx + 1).trim() : cleaned

	const fallback1 =
		lhs.length > 0 ? `${lhs} = 2 \\cdot (${rhs})` : `2 \\cdot (${rhs})`
	const fallback2 =
		lhs.length > 0
			? `${lhs} = \\frac{1}{2} \\cdot (${rhs})`
			: `\\frac{1}{${rhs}}`
	const fallback3 = lhs.length > 0 ? `${lhs} = (${rhs})^2` : `(${rhs})^2`

	return [
		trapRules[0]?.formulaLatex ?? fallback1,
		trapRules[1]?.formulaLatex ?? fallback2,
		trapRules[2]?.formulaLatex ?? fallback3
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
				const permuted = permuteFourOptions(
					[
						String(ans),
						String(Number((ans * 2 + 1).toFixed(2))),
						String(Number((ans / 2 - 0.5).toFixed(2))),
						String(Number((ans + 5).toFixed(2)))
					],
					0,
					`${pack.conceptId}:quiz:ex:${exercise.exerciseId}`
				)
				items.push({
					id: `${pack.conceptId}:quiz:ex:${exercise.exerciseId}`,
					promptMarkdown: exercise.question.promptMarkdown,
					options: permuted.options,
					correctIndex: permuted.correctOptionIndex,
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
		const [trap1, trap2, trap3] = buildFormulaDistractors(
			correctRule.formulaLatex,
			trapRules
		)

		const syntheticQuestionId = QuestionId.makeUnsafe(
			`quiz-rule-${pack.conceptId}`
		)
		const promptMarkdown =
			primaryGoal !== undefined
				? `${primaryGoal.promptQuestion} ($${primaryGoal.targetSymbol}$)`
				: locale === "en"
					? `Which formula governs "${pack.title}"?`
					: `Công thức đúng cần chọn cho bài "${pack.title}" là gì?`
		const permuted = permuteFourOptions(
			[
				`$${correctRule.formulaLatex}$`,
				`$${trap1}$`,
				`$${trap2}$`,
				`$${trap3}$`
			],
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
		const eli5Question =
			pack.eli5Block?.summaryQuestion ?? pack.realWorldHook.phenomenonQuestion
		const eli5Answer =
			pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown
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

export interface MindMapNode {
	readonly id: string
	readonly label: string
	readonly detailMarkdown?: string | undefined
	readonly category: MindMapNodeCategory
	readonly children: ReadonlyArray<MindMapNode>
}

export const MindMapNodeSchema: Schema.Codec<
	MindMapNode,
	MindMapNode,
	never,
	never
> = Schema.suspend(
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
	const forwardSteps = pack.forwardExecution.steps
	const step1Latex = forwardSteps[0]?.latexExpression ?? primaryFormula
	const step1Desc = forwardSteps[0]?.description
	const step2Desc = forwardSteps[1]?.description

	if (pack.subject === "chemistry") {
		return validateAnatomyScene({
			title: pack.title,
			object:
				pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown,
			caption: `${pack.analogyBlock.title}: ${pack.analogyBlock.bodyMarkdown}`,
			camera: { azimuth: 38, elevation: 26 },
			assemblies: [
				{
					id: "chem-bench",
					name:
						locale === "en"
							? "Reaction Bench & Scale"
							: "Bàn thí nghiệm & Cân tỉ lượng",
					explode: { x: 0, y: 0, z: -26 }
				},
				{
					id: "reaction-vessels",
					name:
						locale === "en"
							? "Reactant & Product Vessels"
							: "Hệ bình chất tham gia & Sản phẩm",
					explode: { x: -16, y: -20, z: 22 }
				},
				{
					id: "equilibrium-readout",
					name:
						locale === "en"
							? "Molecular Bridge & Manometer"
							: "Cầu cân bằng & Áp kế chỉ thị",
					explode: { x: 24, y: 18, z: 34 }
				}
			],
			parts: [
				{
					id: "chem-tray",
					name:
						locale === "en"
							? "Stoichiometric Balance Tray"
							: "Khay chuẩn tỉ lượng hóa học",
					role: "base",
					assembly: "chem-bench",
					explanation: primaryFact,
					geometry: {
						kind: "box",
						x: -92,
						y: -54,
						z: 0,
						w: 184,
						d: 108,
						h: 12,
						corner: 6,
						details: ["grid", "ruler"]
					}
				},
				{
					id: "reactant-vessel",
					name:
						locale === "en"
							? "Reactant Chamber (Forward)"
							: "Bình chất tham gia (Chiều thuận)",
					role: "structure",
					assembly: "reaction-vessels",
					explanation: pack.realWorldHook.phenomenonQuestion,
					geometry: {
						kind: "cylinder",
						x: -48,
						y: 0,
						z: 12,
						radius: 24,
						h: 52,
						details: ["seam", "label"]
					}
				},
				{
					id: "product-vessel",
					name:
						locale === "en"
							? "Product Chamber (Reverse)"
							: "Bình sản phẩm (Chiều nghịch)",
					role: "subject",
					assembly: "reaction-vessels",
					explanation: `$$${primaryFormula}$$\n\n${primaryExplanation}`,
					geometry: {
						kind: "cylinder",
						x: 36,
						y: 0,
						z: 12,
						radius: 24,
						h: 52,
						details: ["seam", "label"]
					}
				},
				{
					id: "equilibrium-bridge",
					name:
						locale === "en"
							? "Reversible Transfer Conduit"
							: "Ống dẫn chuyển hóa thuận nghịch",
					role: "mechanism",
					assembly: "equilibrium-readout",
					explanation: pack.analogyBlock.bodyMarkdown,
					geometry: {
						kind: "rod",
						axis: "x",
						x: -26,
						y: 0,
						z: 48,
						length: 42,
						radius: 5,
						details: ["groove"]
					}
				},
				{
					id: "reactant-molecule",
					name:
						locale === "en"
							? "Active Mole Cluster"
							: "Cụm hạt vi mô chuyển hóa",
					role: "mechanism",
					assembly: "equilibrium-readout",
					explanation:
						pack.eli5Block?.bodyMarkdown ??
						pack.realWorldHook.explanationMarkdown,
					geometry: {
						kind: "ball",
						x: -14,
						y: 0,
						z: 60,
						radius: 9
					}
				},
				{
					id: "manometer-dial",
					name:
						locale === "en"
							? "Concentration / Mole Gauge"
							: "Đồng hồ đo số mol & hằng số K",
					role: "control",
					assembly: "equilibrium-readout",
					explanation: pack.forwardExecution.finalAnswerText,
					geometry: {
						kind: "cylinder",
						x: 68,
						y: -34,
						z: 12,
						radius: 16,
						h: 20,
						details: ["knurl"]
					}
				},
				{
					id: "manometer-needle",
					name:
						locale === "en"
							? "Equilibrium Quotient Pointer"
							: "Kim chỉ thị trạng thái cân bằng",
					role: "control",
					assembly: "equilibrium-readout",
					explanation: step1Desc ?? pack.forwardExecution.finalAnswerText,
					geometry: {
						kind: "needle",
						x: 68,
						y: -34,
						z: 33,
						length: 14,
						angle: -30
					}
				}
			],
			steps: [
				{
					title:
						locale === "en"
							? "1. Initial Moles & Stoichiometric Feed"
							: "1. Lượng chất ban đầu & Tỉ lệ mol",
					explanation: primaryFact,
					readout: primaryFormula,
					focus: ["chem-tray", "reactant-vessel"],
					moves: []
				},
				{
					title:
						step1Desc !== undefined
							? `2. ${step1Desc}`
							: locale === "en"
								? "2. Molecular Conversion Across Bridge"
								: "2. Chuyển hóa lượng chất qua cầu phản ứng",
					explanation: `$$${step1Latex}$$`,
					readout: step1Latex,
					focus: ["equilibrium-bridge", "reactant-molecule", "product-vessel"],
					moves: [
						{
							target: "reactant-molecule",
							offset: { x: 32, y: 0, z: 0 },
							turn: 0,
							stretch: 0
						},
						{
							target: "manometer-needle",
							offset: { x: 0, y: 0, z: 0 },
							turn: 60,
							stretch: 0
						}
					]
				},
				{
					title:
						step2Desc !== undefined
							? `3. ${step2Desc}`
							: locale === "en"
								? "3. Stoichiometric / Equilibrium Balance"
								: "3. Trạng thái cân bằng & Kết quả định lượng",
					explanation: `${primaryExplanation}\n\n**${locale === "en" ? "Result" : "Kết quả"}:** ${pack.forwardExecution.finalAnswerText}`,
					readout: pack.forwardExecution.finalAnswerText,
					focus: ["product-vessel", "manometer-dial", "manometer-needle"],
					moves: [
						{
							target: "reactant-molecule",
							offset: { x: 14, y: 0, z: -4 },
							turn: 0,
							stretch: 0
						},
						{
							target: "manometer-needle",
							offset: { x: 0, y: 0, z: 0 },
							turn: 35,
							stretch: 0
						}
					]
				}
			]
		})
	}

	if (pack.subject === "math") {
		return validateAnatomyScene({
			title: pack.title,
			object:
				pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown,
			caption: `${pack.analogyBlock.title}: ${pack.analogyBlock.bodyMarkdown}`,
			camera: { azimuth: 36, elevation: 30 },
			assemblies: [
				{
					id: "coord-frame",
					name:
						locale === "en"
							? "Coordinate Plane & Axes"
							: "Mặt phẳng tọa độ & Trục chuẩn",
					explode: { x: 0, y: 0, z: -26 }
				},
				{
					id: "quantity-bars",
					name:
						locale === "en"
							? "Proportional / Function Blocks"
							: "Khối đại lượng & Biến thiên hàm số",
					explode: { x: -12, y: -20, z: 20 }
				},
				{
					id: "critical-locus",
					name:
						locale === "en"
							? "Tangent Slope & Critical Point"
							: "Tiếp tuyến đạo hàm & Điểm cực trị",
					explode: { x: 20, y: 18, z: 36 }
				}
			],
			parts: [
				{
					id: "coord-plane",
					name:
						locale === "en"
							? "Cartesian Grid Base"
							: "Mặt phẳng lưới tọa độ Oxy",
					role: "base",
					assembly: "coord-frame",
					explanation: primaryFact,
					geometry: {
						kind: "box",
						x: -90,
						y: -55,
						z: 0,
						w: 180,
						d: 110,
						h: 12,
						corner: 4,
						details: ["grid", "ruler"]
					}
				},
				{
					id: "x-axis-rod",
					name:
						locale === "en"
							? "Domain Axis Ox"
							: "Trục tập xác định Ox",
					role: "structure",
					assembly: "coord-frame",
					explanation: pack.realWorldHook.phenomenonQuestion,
					geometry: {
						kind: "rod",
						axis: "x",
						x: -80,
						y: -38,
						z: 14,
						length: 160,
						radius: 3,
						details: ["groove"]
					}
				},
				{
					id: "primary-bar",
					name:
						locale === "en"
							? "Primary Quantity / Value Block"
							: "Khối giá trị đại lượng thứ nhất",
					role: "subject",
					assembly: "quantity-bars",
					explanation: `$$${primaryFormula}$$\n\n${primaryExplanation}`,
					geometry: {
						kind: "box",
						x: -52,
						y: -14,
						z: 12,
						w: 38,
						d: 32,
						h: 48,
						corner: 4,
						details: ["label", "ruler"]
					}
				},
				{
					id: "comparison-bar",
					name:
						locale === "en"
							? "Paired Quantity / Variation Block"
							: "Khối đại lượng đối ứng / Biến thiên",
					role: "mechanism",
					assembly: "quantity-bars",
					explanation: pack.analogyBlock.bodyMarkdown,
					geometry: {
						kind: "box",
						x: 6,
						y: -14,
						z: 12,
						w: 54,
						d: 32,
						h: 34,
						corner: 4,
						details: ["label", "ruler"]
					}
				},
				{
					id: "optimum-marker",
					name:
						locale === "en"
							? "Extrema / Solution Vertex"
							: "Đỉnh cực trị / Nghiệm mục tiêu",
					role: "control",
					assembly: "critical-locus",
					explanation: pack.forwardExecution.finalAnswerText,
					geometry: {
						kind: "ball",
						x: -33,
						y: 2,
						z: 68,
						radius: 8
					}
				},
				{
					id: "tangent-needle",
					name:
						locale === "en"
							? "Slope / Rate Indicator"
							: "Kim hệ số góc đạo hàm f'(x)",
					role: "control",
					assembly: "critical-locus",
					explanation: step1Desc ?? primaryExplanation,
					geometry: {
						kind: "needle",
						x: -33,
						y: 2,
						z: 76,
						length: 22,
						angle: 28
					}
				},
				{
					id: "locus-curve",
					name:
						locale === "en"
							? "Function Trajectory Curve"
							: "Đường cong quỹ tích hàm số",
					role: "mechanism",
					assembly: "critical-locus",
					explanation: primaryExplanation,
					geometry: {
						kind: "cable",
						points: [
							{ x: -72, y: 2, z: 26 },
							{ x: -33, y: 2, z: 68 },
							{ x: 32, y: 2, z: 38 },
							{ x: 70, y: 2, z: 58 }
						]
					}
				}
			],
			steps: [
				{
					title:
						locale === "en"
							? "1. Domain & Given Relationships"
							: "1. Tập xác định & Tương quan dữ kiện",
					explanation: primaryFact,
					readout: primaryFormula,
					focus: ["coord-plane", "x-axis-rod", "primary-bar", "comparison-bar"],
					moves: []
				},
				{
					title:
						step1Desc !== undefined
							? `2. ${step1Desc}`
							: locale === "en"
								? "2. Rate of Change & Algebraic Partition"
								: "2. Xét dấu biến thiên / Chia phần bằng nhau",
					explanation: `$$${step1Latex}$$`,
					readout: step1Latex,
					focus: ["primary-bar", "tangent-needle", "locus-curve"],
					moves: [
						{
							target: "tangent-needle",
							offset: { x: 0, y: 0, z: 0 },
							turn: -28,
							stretch: 0
						},
						{
							target: "optimum-marker",
							offset: { x: 0, y: 0, z: 8 },
							turn: 0,
							stretch: 0
						}
					]
				},
				{
					title:
						step2Desc !== undefined
							? `3. ${step2Desc}`
							: locale === "en"
								? "3. Exact Target Value"
								: "3. Chốt giá trị nghiệm chuẩn xác",
					explanation: `${primaryExplanation}\n\n**${locale === "en" ? "Result" : "Kết quả"}:** ${pack.forwardExecution.finalAnswerText}`,
					readout: pack.forwardExecution.finalAnswerText,
					focus: ["optimum-marker", "primary-bar", "comparison-bar"],
					moves: [
						{
							target: "comparison-bar",
							offset: { x: 8, y: 0, z: 0 },
							turn: 0,
							stretch: 0
						}
					]
				}
			]
		})
	}

	if (pack.subject === "biology") {
		return validateAnatomyScene({
			title: pack.title,
			object:
				pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown,
			caption: `${pack.analogyBlock.title}: ${pack.analogyBlock.bodyMarkdown}`,
			camera: { azimuth: 40, elevation: 32 },
			assemblies: [
				{
					id: "cell-stage",
					name:
						locale === "en"
							? "Equatorial Cell Plate & Spindle Poles"
							: "Mặt phẳng xích đạo tế bào & Trung thể",
					explode: { x: 0, y: 0, z: -24 }
				},
				{
					id: "homologous-pair",
					name:
						locale === "en"
							? "Homologous Chromosome Pair"
							: "Cặp nhiễm sắc thể tương đồng",
					explode: { x: 0, y: -22, z: 20 }
				},
				{
					id: "allele-loci",
					name:
						locale === "en"
							? "Dominant & Recessive Allele Loci"
							: "Locus cặp alen trội / lặn (A, a)",
					explode: { x: 18, y: 20, z: 36 }
				}
			],
			parts: [
				{
					id: "cell-plate",
					name:
						locale === "en"
							? "Dividing Cell Membrane Stage"
							: "Nền tế bào giảm phân tạo giao tử",
					role: "base",
					assembly: "cell-stage",
					explanation: primaryFact,
					geometry: {
						kind: "box",
						x: -88,
						y: -52,
						z: 0,
						w: 176,
						d: 104,
						h: 12,
						corner: 10,
						details: ["grid"]
					}
				},
				{
					id: "spindle-pole-left",
					name:
						locale === "en" ? "Gamete Pole I" : "Cực phân li giao tử thứ nhất",
					role: "structure",
					assembly: "cell-stage",
					explanation: pack.realWorldHook.phenomenonQuestion,
					geometry: {
						kind: "cylinder",
						x: -70,
						y: 0,
						z: 12,
						radius: 10,
						h: 26,
						details: ["knurl"]
					}
				},
				{
					id: "spindle-pole-right",
					name:
						locale === "en" ? "Gamete Pole II" : "Cực phân li giao tử thứ hai",
					role: "structure",
					assembly: "cell-stage",
					explanation: pack.analogyBlock.bodyMarkdown,
					geometry: {
						kind: "cylinder",
						x: 70,
						y: 0,
						z: 12,
						radius: 10,
						h: 26,
						details: ["knurl"]
					}
				},
				{
					id: "chromatid-maternal",
					name:
						locale === "en"
							? "Homolog Carrying Dominant Allele"
							: "NST mang alen trội A",
					role: "subject",
					assembly: "homologous-pair",
					explanation: `$$${primaryFormula}$$\n\n${primaryExplanation}`,
					geometry: {
						kind: "rod",
						axis: "y",
						x: -14,
						y: -30,
						z: 28,
						length: 60,
						radius: 6,
						details: ["seam"]
					}
				},
				{
					id: "chromatid-paternal",
					name:
						locale === "en"
							? "Homolog Carrying Recessive Allele"
							: "NST tương đồng mang alen lặn a",
					role: "mechanism",
					assembly: "homologous-pair",
					explanation:
						pack.eli5Block?.bodyMarkdown ??
						pack.realWorldHook.explanationMarkdown,
					geometry: {
						kind: "rod",
						axis: "y",
						x: 14,
						y: -30,
						z: 28,
						length: 60,
						radius: 6,
						details: ["seam"]
					}
				},
				{
					id: "allele-dominant",
					name: locale === "en" ? "Dominant Locus (A)" : "Vị trí gen trội (A)",
					role: "control",
					assembly: "allele-loci",
					explanation: primaryExplanation,
					geometry: {
						kind: "ball",
						x: -14,
						y: 0,
						z: 38,
						radius: 8
					}
				},
				{
					id: "allele-recessive",
					name: locale === "en" ? "Recessive Locus (a)" : "Vị trí gen lặn (a)",
					role: "control",
					assembly: "allele-loci",
					explanation: pack.forwardExecution.finalAnswerText,
					geometry: {
						kind: "ball",
						x: 14,
						y: 0,
						z: 38,
						radius: 8
					}
				},
				{
					id: "spindle-fiber",
					name:
						locale === "en"
							? "Meiotic Spindle Microtubule"
							: "Thoi phân bào kéo NST phân li",
					role: "mechanism",
					assembly: "cell-stage",
					explanation: primaryFact,
					geometry: {
						kind: "cable",
						points: [
							{ x: -70, y: 0, z: 28 },
							{ x: 0, y: 0, z: 34 },
							{ x: 70, y: 0, z: 28 }
						]
					}
				}
			],
			steps: [
				{
					title:
						locale === "en"
							? "1. Parental Genotype & Homologous Pairing"
							: "1. Kiểu gen P & Cặp NST tương đồng xếp hàng",
					explanation: primaryFact,
					readout: primaryFormula,
					focus: [
						"chromatid-maternal",
						"chromatid-paternal",
						"allele-dominant",
						"allele-recessive"
					],
					moves: []
				},
				{
					title:
						step1Desc !== undefined
							? `2. ${step1Desc}`
							: locale === "en"
								? "2. Equal Segregation Into Gametes"
								: "2. Phân li đồng đều về 2 cực tạo giao tử",
					explanation: `$$${step1Latex}$$`,
					readout: step1Latex,
					focus: [
						"spindle-pole-left",
						"spindle-pole-right",
						"allele-dominant",
						"allele-recessive"
					],
					moves: [
						{
							target: "chromatid-maternal",
							offset: { x: -28, y: 0, z: 0 },
							turn: 0,
							stretch: 0
						},
						{
							target: "allele-dominant",
							offset: { x: -28, y: 0, z: 0 },
							turn: 0,
							stretch: 0
						},
						{
							target: "chromatid-paternal",
							offset: { x: 28, y: 0, z: 0 },
							turn: 0,
							stretch: 0
						},
						{
							target: "allele-recessive",
							offset: { x: 28, y: 0, z: 0 },
							turn: 0,
							stretch: 0
						}
					]
				},
				{
					title:
						step2Desc !== undefined
							? `3. ${step2Desc}`
							: locale === "en"
								? "3. Offspring Fertilization & Phenotype Ratio"
								: "3. Tổ hợp thụ tinh & Tỉ lệ kiểu hình đời con",
					explanation: `${primaryExplanation}\n\n**${locale === "en" ? "Result" : "Kết quả"}:** ${pack.forwardExecution.finalAnswerText}`,
					readout: pack.forwardExecution.finalAnswerText,
					focus: ["allele-dominant", "allele-recessive", "cell-plate"],
					moves: []
				}
			]
		})
	}

	if (pack.subject === "informatics") {
		return validateAnatomyScene({
			title: pack.title,
			object:
				pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown,
			caption: `${pack.analogyBlock.title}: ${pack.analogyBlock.bodyMarkdown}`,
			camera: { azimuth: 34, elevation: 28 },
			assemblies: [
				{
					id: "memory-bus",
					name:
						locale === "en"
							? "Contiguous Memory Array Bus"
							: "Thanh ghi bộ nhớ mảng trạng thái DP",
					explode: { x: 0, y: 0, z: -24 }
				},
				{
					id: "dp-cells",
					name:
						locale === "en"
							? "Subproblem State Cells dp[i]"
							: "Các ô bài toán con dp[i - 2], dp[i - 1], dp[i]",
					explode: { x: 0, y: -20, z: 22 }
				},
				{
					id: "transition-unit",
					name:
						locale === "en"
							? "Recurrence Transition & Optimal Register"
							: "Cung chuyển trạng thái & Thanh ghi tối ưu",
					explode: { x: 22, y: 18, z: 36 }
				}
			],
			parts: [
				{
					id: "memory-bus-board",
					name:
						locale === "en"
							? "Indexed Array Substrate"
							: "Bảng mạch mảng chỉ số 1..n",
					role: "base",
					assembly: "memory-bus",
					explanation: primaryFact,
					geometry: {
						kind: "box",
						x: -92,
						y: -50,
						z: 0,
						w: 184,
						d: 100,
						h: 12,
						corner: 4,
						details: ["grid", "screws"]
					}
				},
				{
					id: "dp-cell-prev",
					name:
						locale === "en"
							? "Solved Subproblem dp[i - 2]"
							: "Ô trạng thái đã giải dp[i - 2]",
					role: "structure",
					assembly: "dp-cells",
					explanation: pack.realWorldHook.phenomenonQuestion,
					geometry: {
						kind: "box",
						x: -74,
						y: -18,
						z: 12,
						w: 38,
						d: 36,
						h: 28,
						corner: 4,
						details: ["label"]
					}
				},
				{
					id: "dp-cell-mid",
					name:
						locale === "en"
							? "Adjacent Subproblem dp[i - 1]"
							: "Ô trạng thái liền kề dp[i - 1]",
					role: "mechanism",
					assembly: "dp-cells",
					explanation: pack.analogyBlock.bodyMarkdown,
					geometry: {
						kind: "box",
						x: -22,
						y: -18,
						z: 12,
						w: 38,
						d: 36,
						h: 36,
						corner: 4,
						details: ["label"]
					}
				},
				{
					id: "dp-cell-curr",
					name:
						locale === "en"
							? "Target State dp[i]"
							: "Ô trạng thái đích dp[i]",
					role: "subject",
					assembly: "dp-cells",
					explanation: `$$${primaryFormula}$$\n\n${primaryExplanation}`,
					geometry: {
						kind: "box",
						x: 30,
						y: -18,
						z: 12,
						w: 42,
						d: 36,
						h: 46,
						corner: 4,
						details: ["label", "vents"]
					}
				},
				{
					id: "index-pointer",
					name:
						locale === "en"
							? "Iteration Cursor i"
							: "Con trỏ duyệt trạng thái i",
					role: "control",
					assembly: "transition-unit",
					explanation: step1Desc ?? primaryExplanation,
					geometry: {
						kind: "needle",
						x: -55,
						y: 0,
						z: 48,
						length: 16,
						angle: 0
					}
				},
				{
					id: "transition-cable",
					name:
						locale === "en"
							? "Optimal Substructure Dependency"
							: "Cung phụ thuộc bài toán con tối ưu",
					role: "mechanism",
					assembly: "transition-unit",
					explanation: pack.forwardExecution.finalAnswerText,
					geometry: {
						kind: "cable",
						points: [
							{ x: -55, y: 0, z: 40 },
							{ x: -3, y: 0, z: 58 },
							{ x: 51, y: 0, z: 58 }
						]
					}
				}
			],
			steps: [
				{
					title:
						locale === "en"
							? "1. Base Cases Initialization"
							: "1. Khởi tạo bài toán cơ sở (Base Case)",
					explanation: primaryFact,
					readout: primaryFormula,
					focus: ["memory-bus-board", "dp-cell-prev", "dp-cell-mid"],
					moves: []
				},
				{
					title:
						step1Desc !== undefined
							? `2. ${step1Desc}`
							: locale === "en"
								? "2. Recurrence State Transition"
								: "2. Chuyển trạng thái theo công thức truy hồi",
					explanation: `$$${step1Latex}$$`,
					readout: step1Latex,
					focus: ["dp-cell-prev", "dp-cell-mid", "dp-cell-curr", "transition-cable"],
					moves: [
						{
							target: "index-pointer",
							offset: { x: 104, y: 0, z: 12 },
							turn: 45,
							stretch: 0
						}
					]
				},
				{
					title:
						step2Desc !== undefined
							? `3. ${step2Desc}`
							: locale === "en"
								? "3. Optimal Value Readout dp[n]"
								: "3. Trích xuất nghiệm tối ưu tại dp[n]",
					explanation: `${primaryExplanation}\n\n**${locale === "en" ? "Result" : "Kết quả"}:** ${pack.forwardExecution.finalAnswerText}`,
					readout: pack.forwardExecution.finalAnswerText,
					focus: ["dp-cell-curr", "index-pointer"],
					moves: [
						{
							target: "dp-cell-curr",
							offset: { x: 0, y: 0, z: 8 },
							turn: 0,
							stretch: 0
						}
					]
				}
			]
		})
	}

	if (pack.subject === "natural_science" || pack.subject === "technology") {
		return validateAnatomyScene({
			title: pack.title,
			object:
				pack.eli5Block?.bodyMarkdown ?? pack.realWorldHook.explanationMarkdown,
			caption: `${pack.analogyBlock.title}: ${pack.analogyBlock.bodyMarkdown}`,
			camera: { azimuth: 40, elevation: 28 },
			assemblies: [
				{
					id: "tank-frame",
					name:
						locale === "en"
							? "Experiment Basin & Stand"
							: "Bể thí nghiệm & Giá đỡ chuẩn",
					explode: { x: 0, y: 0, z: -26 }
				},
				{
					id: "immersed-system",
					name:
						locale === "en"
							? "Test Object & Force Dynamometer"
							: "Vật khảo sát & Lực kế lò xo",
					explode: { x: 0, y: -20, z: 22 }
				},
				{
					id: "telemetry-head",
					name:
						locale === "en"
							? "Readout Scale & Sensor Lead"
							: "Kim lực kế & Dây cảm biến",
					explode: { x: 20, y: 18, z: 34 }
				}
			],
			parts: [
				{
					id: "fluid-tank-base",
					name:
						locale === "en"
							? "Graduated Lab Base"
							: "Đế bể đo thể tích phần chiếm chỗ",
					role: "base",
					assembly: "tank-frame",
					explanation: primaryFact,
					geometry: {
						kind: "box",
						x: -86,
						y: -52,
						z: 0,
						w: 172,
						d: 104,
						h: 12,
						corner: 6,
						details: ["grid", "ruler"]
					}
				},
				{
					id: "fluid-column",
					name:
						locale === "en"
							? "Fluid / Medium Cylinder"
							: "Cột môi trường chất lỏng khảo sát",
					role: "structure",
					assembly: "tank-frame",
					explanation: pack.realWorldHook.phenomenonQuestion,
					geometry: {
						kind: "cylinder",
						x: -10,
						y: 0,
						z: 12,
						radius: 34,
						h: 46,
						details: ["seam", "ruler"]
					}
				},
				{
					id: "immersed-block",
					name:
						locale === "en"
							? "Submerged Test Body"
							: "Vật nhúng chịu lực đẩy / tải tiêu thụ",
					role: "subject",
					assembly: "immersed-system",
					explanation: `$$${primaryFormula}$$\n\n${primaryExplanation}`,
					geometry: {
						kind: "box",
						x: -26,
						y: -16,
						z: 24,
						w: 32,
						d: 32,
						h: 28,
						corner: 4,
						details: ["label"]
					}
				},
				{
					id: "force-spring-scale",
					name:
						locale === "en"
							? "Vertical Dynamometer Spring"
							: "Lò xo lực kế treo vật",
					role: "mechanism",
					assembly: "immersed-system",
					explanation: pack.analogyBlock.bodyMarkdown,
					geometry: {
						kind: "spring",
						axis: "z",
						x: -10,
						y: 0,
						z: 52,
						length: 30,
						radius: 8,
						turns: 6
					}
				},
				{
					id: "buoyancy-pointer",
					name:
						locale === "en"
							? "Net Force / Meter Needle"
							: "Kim chỉ thị độ lớn lực / công suất",
					role: "control",
					assembly: "telemetry-head",
					explanation: pack.forwardExecution.finalAnswerText,
					geometry: {
						kind: "needle",
						x: 56,
						y: -24,
						z: 28,
						length: 16,
						angle: -25
					}
				},
				{
					id: "sensor-lead",
					name:
						locale === "en"
							? "Measurement Lead"
							: "Dây dẫn tín hiệu đo",
					role: "mechanism",
					assembly: "telemetry-head",
					explanation: primaryFact,
					geometry: {
						kind: "cable",
						points: [
							{ x: -10, y: 0, z: 80 },
							{ x: 28, y: -12, z: 52 },
							{ x: 56, y: -24, z: 26 }
						]
					}
				}
			],
			steps: [
				{
					title:
						locale === "en"
							? "1. Initial Medium & Object Parameters"
							: "1. Thông số môi trường & Vật khảo sát ban đầu",
					explanation: primaryFact,
					readout: primaryFormula,
					focus: ["fluid-tank-base", "fluid-column", "immersed-block"],
					moves: []
				},
				{
					title:
						step1Desc !== undefined
							? `2. ${step1Desc}`
							: locale === "en"
								? "2. Immersion & Upward Reaction"
								: "2. Nhúng vật & Xuất hiện tương tác đẩy ngược",
					explanation: `$$${step1Latex}$$`,
					readout: step1Latex,
					focus: ["immersed-block", "force-spring-scale", "buoyancy-pointer"],
					moves: [
						{
							target: "immersed-block",
							offset: { x: 0, y: 0, z: -8 },
							turn: 0,
							stretch: 0
						},
						{
							target: "force-spring-scale",
							offset: { x: 0, y: 0, z: 0 },
							turn: 0,
							stretch: -8
						},
						{
							target: "buoyancy-pointer",
							offset: { x: 0, y: 0, z: 0 },
							turn: 55,
							stretch: 0
						}
					]
				},
				{
					title:
						step2Desc !== undefined
							? `3. ${step2Desc}`
							: locale === "en"
								? "3. Equilibrium Meter Readout"
								: "3. Chốt số chỉ cân bằng cuối cùng",
					explanation: `${primaryExplanation}\n\n**${locale === "en" ? "Result" : "Kết quả"}:** ${pack.forwardExecution.finalAnswerText}`,
					readout: pack.forwardExecution.finalAnswerText,
					focus: ["immersed-block", "buoyancy-pointer"],
					moves: []
				}
			]
		})
	}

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
			explanation: step1Desc ?? pack.forwardExecution.finalAnswerText,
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
				step1Desc !== undefined
					? `2. ${step1Desc}`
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
				step2Desc !== undefined
					? `3. ${step2Desc}`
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

export const StudyStudioSurfaceSchema = Schema.Literals(["embedded", "canvas"])
export type StudyStudioSurface = typeof StudyStudioSurfaceSchema.Type

export const StudyStudioStorageModeSchema = Schema.Literals([
	"db",
	"hybrid",
	"offline",
	"interactive"
])
export type StudyStudioStorageMode = typeof StudyStudioStorageModeSchema.Type

export const WHITEBOARD_ZOOM_MIN = 0.25
export const WHITEBOARD_ZOOM_MAX = 4
export const WHITEBOARD_ZOOM_STEP = 0.15

const WHITEBOARD_TEXT_OVERLAY_PADDING = 12
const WHITEBOARD_TEXT_OVERLAY_WIDTH = 260
const WHITEBOARD_TEXT_OVERLAY_HEIGHT = 52

const roundToTwoDecimals = (value: number): number => {
	const rounded = Math.round(value * 100) / 100
	return Object.is(rounded, -0) ? 0 : rounded
}

const roundCoord = (value: number): number => {
	const rounded = Math.round(value)
	return Object.is(rounded, -0) ? 0 : rounded
}

const resolveActiveWhiteboardView = (
	view: WhiteboardView | null
): WhiteboardView => {
	if (view === null) {
		return { x: 0, y: 0, zoom: 1 }
	}
	const safeZoom =
		Number.isFinite(view.zoom) && view.zoom > 0 ? view.zoom : 1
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
		readonly anchorX?: number | undefined
		readonly anchorY?: number | undefined
	}
): WhiteboardScene {
	const current = resolveActiveWhiteboardView(scene.view)
	const safeDelta = Number.isFinite(input.delta) ? input.delta : 0
	const clampedZoom = Math.min(
		WHITEBOARD_ZOOM_MAX,
		Math.max(WHITEBOARD_ZOOM_MIN, current.zoom + safeDelta)
	)
	const nextZoom = roundToTwoDecimals(clampedZoom)
	// Preserve the scene point directly under the pointer anchor across zoom changes.
	const nextX =
		input.anchorX !== undefined && Number.isFinite(input.anchorX)
			? roundToTwoDecimals(
					input.anchorX -
						((input.anchorX - current.x) / current.zoom) * nextZoom
				)
			: current.x
	const nextY =
		input.anchorY !== undefined && Number.isFinite(input.anchorY)
			? roundToTwoDecimals(
					input.anchorY -
						((input.anchorY - current.y) / current.zoom) * nextZoom
				)
			: current.y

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
	if (
		scene.view !== null &&
		scene.view.x === 0 &&
		scene.view.y === 0 &&
		scene.view.zoom === 1
	) {
		return scene
	}
	return {
		...scene,
		view: { x: 0, y: 0, zoom: 1 }
	}
}

export function panWhiteboardView(
	scene: WhiteboardScene,
	x: number,
	y: number
): WhiteboardScene {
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

export function cycleWhiteboardBackground(
	current: WhiteboardBackground
): WhiteboardBackground {
	switch (current) {
		case "dots":
			return "grid"
		case "grid":
			return "none"
		case "none":
			return "dots"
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

	const safeWidth =
		Number.isFinite(bounds.width) && bounds.width > 0 ? bounds.width : 0
	const safeHeight =
		Number.isFinite(bounds.height) && bounds.height > 0 ? bounds.height : 0

	const left =
		safeWidth <= WHITEBOARD_TEXT_OVERLAY_PADDING
			? 0
			: roundCoord(
					Math.min(
						Math.max(
							WHITEBOARD_TEXT_OVERLAY_PADDING,
							safeWidth -
								WHITEBOARD_TEXT_OVERLAY_WIDTH -
								WHITEBOARD_TEXT_OVERLAY_PADDING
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
							safeHeight -
								WHITEBOARD_TEXT_OVERLAY_HEIGHT -
								WHITEBOARD_TEXT_OVERLAY_PADDING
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
		.map(
			(card): StudyFlashcard => ({
				id: card.cardId,
				category: card.category,
				frontMarkdown: card.frontMarkdown,
				backMarkdown: card.backMarkdown,
				...(card.hintText !== undefined && card.hintText.trim().length > 0
					? { hintText: card.hintText }
					: {})
			})
		)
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
		if (
			typeof parsed !== "object" ||
			parsed === null ||
			Array.isArray(parsed)
		) {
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
		for (const candidate of candidateSceneRecord["elements"]) {
			const decoded = decodeSingleElement(candidate)
			if (decoded._tag === "Some") {
				validElements.push(decoded.value)
			}
		}
		if (
			candidateSceneRecord["elements"].length > 0 &&
			validElements.length === 0
		) {
			return { ok: false, reason: "invalid_scene" }
		}
		const bgOpt = decodeBackgroundOption(candidateSceneRecord["background"])
		const viewOpt = decodeViewOption(candidateSceneRecord["view"])
		const conceptIdOpt =
			typeof record["conceptId"] === "string" &&
			record["conceptId"].trim().length > 0
				? ConceptId.makeUnsafe(record["conceptId"].trim())
				: undefined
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
				view: viewOpt._tag === "Some" ? viewOpt.value : null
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

const escapeXmlText = (raw: string): string =>
	raw
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")

export function renderWhiteboardSceneToSvgMarkup(
	scene: WhiteboardScene,
	options?: { readonly width?: number; readonly height?: number }
): string {
	const width = options?.width ?? 960
	const height = options?.height ?? 540
	const shapes = scene.elements.map((el) => {
		const strokeHex = WHITEBOARD_SVG_COLOR_HEX[el.stroke] ?? "#1c1917"
		const fillHex =
			el.fill === "none"
				? "none"
				: (WHITEBOARD_SVG_COLOR_HEX[el.fill] ?? "none")
		switch (el.type) {
			case "rectangle":
				return `<rect x="${el.x}" y="${el.y}" width="${Math.max(1, el.width)}" height="${Math.max(1, el.height)}" rx="${el.edges === "round" ? 6 : 0}" stroke="${strokeHex}" stroke-width="${el.strokeWidth}" fill="${fillHex}" />`
			case "diamond": {
				const cx = el.x + el.width / 2
				const cy = el.y + el.height / 2
				const pts = `${cx},${el.y} ${el.x + el.width},${cy} ${cx},${el.y + el.height} ${el.x},${cy}`
				return `<polygon points="${pts}" stroke="${strokeHex}" stroke-width="${el.strokeWidth}" fill="${fillHex}" />`
			}
			case "ellipse": {
				const cx = el.x + el.width / 2
				const cy = el.y + el.height / 2
				return `<ellipse cx="${cx}" cy="${cy}" rx="${Math.max(1, el.width / 2)}" ry="${Math.max(1, el.height / 2)}" stroke="${strokeHex}" stroke-width="${el.strokeWidth}" fill="${fillHex}" />`
			}
			case "line":
			case "arrow": {
				const p0 = el.points[0] ?? [0, 0]
				const pLast = el.points[el.points.length - 1] ?? [el.width, el.height]
				const x1 = el.x + p0[0]
				const y1 = el.y + p0[1]
				const x2 = el.x + pLast[0]
				const y2 = el.y + pLast[1]
				return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${strokeHex}" stroke-width="${el.strokeWidth}" stroke-linecap="round" />`
			}
			case "freedraw": {
				if (el.points.length === 0) return ""
				const d = el.points
					.map(
						(pt, idx) =>
							`${idx === 0 ? "M" : "L"} ${Math.round(el.x + pt[0])} ${Math.round(el.y + pt[1])}`
					)
					.join(" ")
				return `<path d="${d}" fill="none" stroke="${strokeHex}" stroke-width="${el.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />`
			}
			case "text":
				return `<text x="${el.x}" y="${el.y + el.fontSize}" fill="${strokeHex}" font-size="${el.fontSize}" font-family="sans-serif">${escapeXmlText(el.text)}</text>`
		}
	})
	return [
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
		`<rect width="${width}" height="${height}" fill="#fafaf9" />`,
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
	const newNode: MindMapNode = {
		id: child.id,
		label: child.label.trim(),
		...(child.detailMarkdown !== undefined &&
		child.detailMarkdown.trim().length > 0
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
				children: [
					...current.children.filter((c) => c.id !== newNode.id),
					newNode
				]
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
		if (
			typeof parsed !== "object" ||
			parsed === null ||
			Array.isArray(parsed)
		) {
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
		const conceptIdOpt =
			typeof record["conceptId"] === "string" &&
			record["conceptId"].trim().length > 0
				? ConceptId.makeUnsafe(record["conceptId"].trim())
				: undefined
		const titleOpt =
			typeof record["title"] === "string" && record["title"].trim().length > 0
				? record["title"].trim()
				: undefined
		return {
			ok: true,
			root: decodedRoot.value,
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

export function decodeQuizImportPayload(
	rawJson: string | null | undefined
): QuizImportResult {
	if (typeof rawJson !== "string" || rawJson.trim().length === 0) {
		return { ok: false, reason: "empty_payload" }
	}
	try {
		const parsed: unknown = JSON.parse(rawJson)
		if (
			typeof parsed !== "object" ||
			parsed === null ||
			Array.isArray(parsed)
		) {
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
