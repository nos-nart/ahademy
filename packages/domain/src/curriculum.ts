import { Effect, Schema } from "effect"
import { InvalidBackwardGraphError } from "./errors"
import { BackwardNodeId, ConceptId, QuestionId } from "./ids"
import { InteractiveLabBlock, NodeRepresentationMode } from "./interactive-lab"

export const EducationStage = Schema.Literals([
	"primary",
	"middle",
	"high_school",
	"university"
])
export type EducationStage = typeof EducationStage.Type

export const STAGE_VI_LABELS: Readonly<Record<EducationStage, string>> = {
	primary: "Tiểu học",
	middle: "THCS",
	high_school: "THPT",
	university: "Đại học"
}

export const STAGE_EN_LABELS: Readonly<Record<EducationStage, string>> = {
	primary: "Primary School",
	middle: "Secondary School",
	high_school: "High School",
	university: "University"
}

export const STAGE_PEDAGOGY_LABELS_VI: Readonly<
	Record<EducationStage, string>
> = {
	primary: "Trực quan • Sơ đồ đoạn thẳng • Nhiệm vụ 15 phút (Ôn CLC Lớp 6)",
	middle: "Cầu nối Thực nghiệm KHTN -> Đại số & Hình học (Ôn thi vào Lớp 10)",
	high_school: "Đa phương pháp & Định luật bảo toàn (Kỳ thi Tốt nghiệp THPT)",
	university: "Mô hình hóa định lượng & Tư duy hệ thống"
}

export const STAGE_PEDAGOGY_LABELS_EN: Readonly<
	Record<EducationStage, string>
> = {
	primary: "Concrete -> Pictorial Bar Models • 15-Min Discovery Quest (Grade 6 CLC Prep)",
	middle: "Experimental KHTN -> Symbolic Bridge (Grade 10 Entrance Prep)",
	high_school: "Multi-Method & Conservation Laws (National High School Exam)",
	university: "Quantitative Modeling & Systems Thinking"
}

export const Subject = Schema.Literals([
	"math",
	"physics",
	"chemistry",
	"biology",
	"natural_science",
	"informatics",
	"technology"
])
export type Subject = typeof Subject.Type

export const SUBJECT_VI_LABELS: Readonly<Record<Subject, string>> = {
	math: "Toán",
	physics: "Vật lí",
	chemistry: "Hóa học",
	biology: "Sinh học",
	natural_science: "Khoa học tự nhiên",
	informatics: "Tin học",
	technology: "Công nghệ"
}

export const SUBJECT_METHODOLOGY_LABELS: Readonly<Record<Subject, string>> = {
	math: "Phân dạng bài toán & Đa hướng giải (Đại số, Bảng biến thiên, Ghép trục / Đổi biến)",
	physics:
		"Phân tích hiện tượng, Chọn hệ quy chiếu & Đa phương pháp (Động lực học vs Bảo toàn năng lượng)",
	chemistry:
		"Nhận diện bản chất phản ứng & Giải nhanh bằng Định luật bảo toàn (Bảo toàn mol, nguyên tố, electron)",
	biology: "Cơ chế sinh học & Quy luật xác suất bài toán di truyền / phả hệ",
	natural_science: "Quan sát hiện tượng tự nhiên & Suy luận định lượng từ thực nghiệm",
	informatics:
		"Thiết kế ý tưởng thuật toán (Vét cạn, Tham lam, Quy hoạch động, Đồ thị) & Đánh giá độ phức tạp",
	technology: "Nguyên lý kỹ thuật & Thiết kế hệ thống thực tiễn"
}

export const SUBJECT_METHODOLOGY_LABELS_EN: Readonly<Record<Subject, string>> = {
	math: "Problem Archetypes & Multi-Method Solving (Algebraic, Variation Table, Substitution)",
	physics:
		"Phenomenon Analysis, Reference Frame & Dual Methods (Kinematics vs Conservation of Energy)",
	chemistry:
		"Reaction Mechanism & Rapid Conservation Laws (Mole, Element, Electron Conservation)",
	biology: "Biological Mechanism & Genetic Probability / Pedigree Reasoning",
	natural_science: "Natural Phenomenon Observation & Quantitative Experimental Deduction",
	informatics:
		"Algorithm Design (Brute Force, Greedy, Dynamic Programming, Graphs) & Complexity Analysis",
	technology: "Engineering Principles & Practical System Design"
}

export function formatSubjectPaperHeader(subject: Subject): string {
	return `MÔN: ${SUBJECT_VI_LABELS[subject].toUpperCase()}`
}

export const RealWorldHook = Schema.Struct({
	phenomenonQuestion: Schema.String,
	explanationMarkdown: Schema.String,
	articleMarkdown: Schema.optional(Schema.String)
})
export type RealWorldHook = typeof RealWorldHook.Type

export const AnalogyBlock = Schema.Struct({
	title: Schema.String,
	bodyMarkdown: Schema.String
})
export type AnalogyBlock = typeof AnalogyBlock.Type

export const Eli5Block = Schema.Struct({
	summaryQuestion: Schema.String,
	bodyMarkdown: Schema.String
})
export type Eli5Block = typeof Eli5Block.Type

export const GoalNode = Schema.Struct({
	_tag: Schema.Literal("GoalNode"),
	nodeId: BackwardNodeId,
	targetSymbol: Schema.String,
	promptQuestion: Schema.String,
	correctRuleNodeId: BackwardNodeId,
	distractorRuleNodeIds: Schema.Array(BackwardNodeId)
})
export type GoalNode = typeof GoalNode.Type

export const FormulaOrRuleNode = Schema.Struct({
	_tag: Schema.Literal("FormulaOrRuleNode"),
	nodeId: BackwardNodeId,
	formulaLatex: Schema.String,
	explanation: Schema.String,
	representationMode: Schema.optional(NodeRepresentationMode),
	visualCueText: Schema.optional(Schema.String),
	requiredNodeIds: Schema.Array(BackwardNodeId),
	distractorHint: Schema.optional(Schema.String)
})
export type FormulaOrRuleNode = typeof FormulaOrRuleNode.Type

export const GivenFactNode = Schema.Struct({
	_tag: Schema.Literal("GivenFactNode"),
	nodeId: BackwardNodeId,
	factLabel: Schema.String,
	valueText: Schema.optional(Schema.String),
	valueOrExpression: Schema.optional(Schema.String)
})
export type GivenFactNode = typeof GivenFactNode.Type

export const BackwardNode = Schema.Union([
	GoalNode,
	FormulaOrRuleNode,
	GivenFactNode
])
export type BackwardNode = typeof BackwardNode.Type

export const BackwardTree = Schema.Struct({
	goalNodeId: BackwardNodeId,
	nodes: Schema.Array(BackwardNode)
})
export type BackwardTree = typeof BackwardTree.Type

export const ForwardStep = Schema.Struct({
	stepNumber: Schema.Number,
	description: Schema.String,
	latexExpression: Schema.String
})
export type ForwardStep = typeof ForwardStep.Type

export const ForwardExecution = Schema.Struct({
	steps: Schema.Array(ForwardStep),
	finalAnswerText: Schema.String
})
export type ForwardExecution = typeof ForwardExecution.Type

export const SolutionMethod = Schema.Struct({
	methodId: Schema.String,
	label: Schema.String,
	whenToUse: Schema.String,
	comparisonNote: Schema.String,
	backwardTree: BackwardTree,
	forwardExecution: ForwardExecution
})
export type SolutionMethod = typeof SolutionMethod.Type

export const MultipleChoiceQuestion = Schema.Struct({
	_tag: Schema.Literal("MultipleChoiceQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	options: Schema.Tuple([
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString
	]),
	correctOptionIndex: Schema.Literals([0, 1, 2, 3]),
	explanationMarkdown: Schema.NonEmptyString,
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree)
})
export type MultipleChoiceQuestion = typeof MultipleChoiceQuestion.Type

export const TrueFalseClusterQuestion = Schema.Struct({
	_tag: Schema.Literal("TrueFalseClusterQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	statements: Schema.Tuple([
		Schema.Struct({
			textMarkdown: Schema.NonEmptyString,
			isTrue: Schema.Boolean
		}),
		Schema.Struct({
			textMarkdown: Schema.NonEmptyString,
			isTrue: Schema.Boolean
		}),
		Schema.Struct({
			textMarkdown: Schema.NonEmptyString,
			isTrue: Schema.Boolean
		}),
		Schema.Struct({
			textMarkdown: Schema.NonEmptyString,
			isTrue: Schema.Boolean
		})
	]),
	explanationMarkdown: Schema.NonEmptyString,
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree)
})
export type TrueFalseClusterQuestion = typeof TrueFalseClusterQuestion.Type

export const ShortResponseQuestion = Schema.Struct({
	_tag: Schema.Literal("ShortResponseQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	expectedNumericAnswer: Schema.Number,
	tolerance: Schema.Number,
	explanationMarkdown: Schema.NonEmptyString,
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree)
})
export type ShortResponseQuestion = typeof ShortResponseQuestion.Type

export const ExamQuestion = Schema.Union([
	MultipleChoiceQuestion,
	TrueFalseClusterQuestion,
	ShortResponseQuestion
])
export type ExamQuestion = typeof ExamQuestion.Type

export const PracticeDifficulty = Schema.Literals([
	"basic",
	"intermediate",
	"advanced"
])
export type PracticeDifficulty = typeof PracticeDifficulty.Type

export const PracticeCheckpointStep = Schema.Struct({
	stepId: Schema.String,
	promptMarkdown: Schema.String,
	options: Schema.Tuple([
		Schema.String,
		Schema.String,
		Schema.String,
		Schema.String
	]),
	correctOptionIndex: Schema.Literals([0, 1, 2, 3]),
	explanationMarkdown: Schema.String
})
export type PracticeCheckpointStep = typeof PracticeCheckpointStep.Type

export const PracticeSolutionMethod = Schema.Struct({
	methodId: Schema.String,
	label: Schema.String,
	whenToUse: Schema.String,
	comparisonNote: Schema.String,
	steps: Schema.Array(ForwardStep)
})
export type PracticeSolutionMethod = typeof PracticeSolutionMethod.Type

export const CounterfactualTwist = Schema.Struct({
	promptMarkdown: Schema.String,
	options: Schema.Tuple([Schema.String, Schema.String, Schema.String]),
	correctOptionIndex: Schema.Literals([0, 1, 2]),
	explanationMarkdown: Schema.String
})
export type CounterfactualTwist = typeof CounterfactualTwist.Type

export const PracticeExercise = Schema.Struct({
	exerciseId: Schema.String,
	difficulty: PracticeDifficulty,
	title: Schema.String,
	question: ExamQuestion,
	checkpointSteps: Schema.optional(Schema.Array(PracticeCheckpointStep)),
	solutionMethods: Schema.Array(PracticeSolutionMethod),
	whatIfTwist: Schema.optional(CounterfactualTwist)
})
export type PracticeExercise = typeof PracticeExercise.Type

export const ProblemType = Schema.Struct({
	typeId: Schema.String,
	title: Schema.String,
	recognitionSignals: Schema.String,
	problemStatementMarkdown: Schema.String,
	methods: Schema.Array(SolutionMethod),
	practiceExercises: Schema.optional(Schema.Array(PracticeExercise))
})
export type ProblemType = typeof ProblemType.Type

export const ConceptSummary = Schema.Struct({
	conceptId: ConceptId,
	stage: EducationStage,
	gradeOrTrack: Schema.String,
	subject: Subject,
	topicSlug: Schema.String,
	title: Schema.String,
	version: Schema.Number
})
export type ConceptSummary = typeof ConceptSummary.Type

export const ConceptPack = Schema.Struct({
	conceptId: ConceptId,
	version: Schema.Number,
	stage: EducationStage,
	gradeOrTrack: Schema.String,
	subject: Subject,
	topicSlug: Schema.String,
	title: Schema.String,
	eli5Block: Schema.optional(Eli5Block),
	realWorldHook: RealWorldHook,
	analogyBlock: AnalogyBlock,
	interactiveLab: Schema.optional(InteractiveLabBlock),
	backwardTree: BackwardTree,
	forwardExecution: ForwardExecution,
	problemTypes: Schema.optional(Schema.Array(ProblemType))
})
export type ConceptPack = typeof ConceptPack.Type

export function resolveRealWorldArticleMarkdown(
	pack: ConceptPack,
	locale: "vi" | "en" = "vi"
): string {
	const customArticle = pack.realWorldHook.articleMarkdown?.trim()
	if (customArticle !== undefined && customArticle.length > 0) {
		return customArticle
	}

	const ruleNodes = pack.backwardTree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)
	const factNodes = pack.backwardTree.nodes.filter(
		(node): node is GivenFactNode => node._tag === "GivenFactNode"
	)
	const primaryRule = ruleNodes[0]
	const steps = pack.forwardExecution.steps.slice(0, 3)

	if (locale === "en") {
		const ruleBullet =
			primaryRule !== undefined
				? `- **Core Mathematical / Physical Law**: $${primaryRule.formulaLatex}$ — ${primaryRule.explanation}`
				: `- **Core Principle**: ${pack.realWorldHook.phenomenonQuestion}`
		const factBullets = factNodes
			.map((fact) => {
				const val = fact.valueOrExpression ?? fact.valueText
				return val !== undefined
					? `- **Measured Parameter (${fact.factLabel})**: $${val}$`
					: `- **Observed Parameter**: ${fact.factLabel}`
			})
			.join("\n")
		const stepBullets = steps
			.map(
				(step, idx) =>
					`${idx + 1}. **${step.description.replace(/\.+$/, "")}**: $${step.latexExpression}$`
			)
			.join("\n")
		const takeaway =
			pack.eli5Block !== undefined
				? pack.eli5Block.bodyMarkdown
				: pack.analogyBlock.bodyMarkdown

		return [
			"### 1. Engineering & Scientific Mechanism",
			ruleBullet,
			factBullets,
			"",
			"### 2. Quantitative Breakdown in Practice",
			stepBullets,
			`- **Verified Result**: **${pack.forwardExecution.finalAnswerText}**`,
			"",
			"> [!TIP]",
			`> **Practical Takeaway**: ${takeaway}`
		]
			.filter((section) => section.length > 0)
			.join("\n")
	}

	const ruleBullet =
		primaryRule !== undefined
			? `- **Quy luật / Công thức cốt lõi**: $${primaryRule.formulaLatex}$ — ${primaryRule.explanation}`
			: `- **Bản chất hiện tượng**: ${pack.realWorldHook.phenomenonQuestion}`
	const factBullets = factNodes
		.map((fact) => {
			const val = fact.valueOrExpression ?? fact.valueText
			return val !== undefined
				? `- **Thông số đầu vào (${fact.factLabel})**: $${val}$`
				: `- **Dữ kiện thực tế**: ${fact.factLabel}`
		})
		.join("\n")
	const stepBullets = steps
		.map(
			(step, idx) =>
				`${idx + 1}. **${step.description.replace(/\.+$/, "")}**: $${step.latexExpression}$`
		)
		.join("\n")
	const takeaway =
		pack.eli5Block !== undefined
			? pack.eli5Block.bodyMarkdown
			: pack.analogyBlock.bodyMarkdown

	return [
		"### 1. Cơ chế Khoa học & Nguyên lý Kỹ thuật",
		ruleBullet,
		factBullets,
		"",
		"### 2. Phân tích Định lượng & Quy trình Tính toán",
		stepBullets,
		`- **Kết quả kiểm chứng**: **${pack.forwardExecution.finalAnswerText}**`,
		"",
		"> [!TIP]",
		`> **Điểm cốt lõi cần nhớ**: ${takeaway}`
	]
		.filter((section) => section.length > 0)
		.join("\n")
}

export const validateBackwardTree = (
	tree: BackwardTree
): Effect.Effect<BackwardTree, InvalidBackwardGraphError> =>
	Effect.gen(function*() {
		const byId = new Map<BackwardNodeId, BackwardNode>()
		for (const node of tree.nodes) {
			if (byId.has(node.nodeId)) {
				return yield* new InvalidBackwardGraphError({
					reason: `Duplicate nodeId ${node.nodeId}`
				})
			}
			byId.set(node.nodeId, node)
		}

		const goal = byId.get(tree.goalNodeId)
		if (!goal || goal._tag !== "GoalNode") {
			return yield* new InvalidBackwardGraphError({
				reason: `Missing GoalNode for goalNodeId ${tree.goalNodeId}`
			})
		}

		const visiting = new Set<BackwardNodeId>()
		const visited = new Set<BackwardNodeId>()

		const walkActiveChain = (
			nodeId: BackwardNodeId
		): Effect.Effect<void, InvalidBackwardGraphError> =>
			Effect.gen(function*() {
				if (visiting.has(nodeId)) {
					return yield* new InvalidBackwardGraphError({
						reason: `Cycle detected at ${nodeId}`
					})
				}
				if (visited.has(nodeId)) {
					return
				}
				const node = byId.get(nodeId)
				if (!node) {
					return yield* new InvalidBackwardGraphError({
						reason: `Referenced node ${nodeId} does not exist`
					})
				}

				visiting.add(nodeId)
				if (node._tag === "GoalNode") {
					const correctRule = byId.get(node.correctRuleNodeId)
					if (!correctRule || correctRule._tag !== "FormulaOrRuleNode") {
						return yield* new InvalidBackwardGraphError({
							reason: `GoalNode ${node.nodeId} correctRuleNodeId ${node.correctRuleNodeId} must reference a FormulaOrRuleNode`
						})
					}
					for (const distractorId of node.distractorRuleNodeIds) {
						const distractor = byId.get(distractorId)
						if (!distractor || distractor._tag !== "FormulaOrRuleNode") {
							return yield* new InvalidBackwardGraphError({
								reason: `Invalid distractor node ${distractorId}`
							})
						}
					}
					yield* walkActiveChain(node.correctRuleNodeId)
				} else if (node._tag === "FormulaOrRuleNode") {
					if (node.requiredNodeIds.length === 0) {
						return yield* new InvalidBackwardGraphError({
							reason: `Active FormulaOrRuleNode ${node.nodeId} must require at least one child node`
						})
					}
					for (const childId of node.requiredNodeIds) {
						const childNode = byId.get(childId)
						if (
							!childNode ||
							(childNode._tag !== "GoalNode" &&
								childNode._tag !== "GivenFactNode")
						) {
							return yield* new InvalidBackwardGraphError({
								reason: `FormulaOrRuleNode ${node.nodeId} requiredNodeId ${childId} must reference a GoalNode or GivenFactNode`
							})
						}
						yield* walkActiveChain(childId)
					}
				}
				visiting.delete(nodeId)
				visited.add(nodeId)
			})

		yield* walkActiveChain(tree.goalNodeId)
		return tree
	})
