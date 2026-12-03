import { Effect, Schema } from "effect"
import { InvalidBackwardGraphError, InvalidStemBlockError } from "./errors"
import { BackwardNodeId, ConceptId, QuestionId } from "./ids"
import { InteractiveLabBlock, NodeRepresentationMode } from "./interactive-lab"
import { validateMarkdownStemBlocks } from "./stem-blocks"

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

export const ALL_STEM_SUBJECTS = [
	"math",
	"physics",
	"chemistry",
	"biology",
	"natural_science",
	"informatics",
	"technology"
] as const

export const SELECTABLE_STEM_SUBJECTS = [
	"math",
	"physics",
	"chemistry",
	"biology",
	"informatics"
] as const

export type SelectableStemSubject = (typeof SELECTABLE_STEM_SUBJECTS)[number]

export const Subject = Schema.Literals(ALL_STEM_SUBJECTS)
export type Subject = typeof Subject.Type

const SELECTABLE_STEM_SUBJECT_SET: ReadonlySet<Subject> = new Set(
	SELECTABLE_STEM_SUBJECTS
)

export function isSelectableStemSubject(
	subject: Subject
): subject is SelectableStemSubject {
	return SELECTABLE_STEM_SUBJECT_SET.has(subject)
}

export const SUBJECT_VI_LABELS: Readonly<Record<Subject, string>> = {
	math: "Toán",
	physics: "Vật lí",
	chemistry: "Hóa học",
	biology: "Sinh học",
	natural_science: "Khoa học tự nhiên",
	informatics: "Tin học",
	technology: "Công nghệ"
}

export const SUBJECT_EN_LABELS: Readonly<Record<Subject, string>> = {
	math: "Mathematics",
	physics: "Physics",
	chemistry: "Chemistry",
	biology: "Biology",
	natural_science: "Natural Science",
	informatics: "Informatics",
	technology: "Technology"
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

export function formatStageLabel(
	stage: EducationStage,
	locale: "vi" | "en" = "vi"
): string {
	return locale === "en" ? STAGE_EN_LABELS[stage] : STAGE_VI_LABELS[stage]
}

export function formatSubjectLabel(
	subject: Subject,
	locale: "vi" | "en" = "vi"
): string {
	return locale === "en" ? SUBJECT_EN_LABELS[subject] : SUBJECT_VI_LABELS[subject]
}

export const ALL_STUDENT_GRADE_TRACKS = [
	"grade_4",
	"grade_5",
	"grade_6_clc_prep",
	"grade_8",
	"grade_9",
	"grade_10_entrance_prep",
	"grade_10",
	"grade_11",
	"grade_12",
	"university_prep"
] as const

export const StudentGradeTrack = Schema.Literals(ALL_STUDENT_GRADE_TRACKS)
export type StudentGradeTrack = typeof StudentGradeTrack.Type

export const GRADE_TRACK_VI_LABELS: Readonly<Record<StudentGradeTrack, string>> =
	{
		grade_4: "Tiểu học • Lớp 4",
		grade_5: "Tiểu học • Lớp 5",
		grade_6_clc_prep: "Tiểu học • Ôn thi vào Lớp 6 CLC",
		grade_8: "THCS • Lớp 8",
		grade_9: "THCS • Lớp 9",
		grade_10_entrance_prep: "THCS • Ôn thi vào Lớp 10",
		grade_10: "Lớp 10",
		grade_11: "Lớp 11",
		grade_12: "Lớp 12",
		university_prep: "Ôn thi ĐH"
	}

export const GRADE_TRACK_EN_LABELS: Readonly<Record<StudentGradeTrack, string>> =
	{
		grade_4: "Primary • Grade 4",
		grade_5: "Primary • Grade 5",
		grade_6_clc_prep: "Primary • Grade 6 Magnet Prep",
		grade_8: "Secondary • Grade 8",
		grade_9: "Secondary • Grade 9",
		grade_10_entrance_prep: "Secondary • Grade 10 Entrance Prep",
		grade_10: "Grade 10",
		grade_11: "Grade 11",
		grade_12: "Grade 12",
		university_prep: "University Prep"
	}

export function resolveEducationStageForGradeTrack(
	gradeOrTrack: StudentGradeTrack
): EducationStage {
	switch (gradeOrTrack) {
		case "grade_4":
		case "grade_5":
		case "grade_6_clc_prep":
			return "primary"
		case "grade_8":
		case "grade_9":
		case "grade_10_entrance_prep":
			return "middle"
		case "grade_10":
		case "grade_11":
		case "grade_12":
		case "university_prep":
			return "high_school"
	}
}

export function formatGradeOrTrackLabel(
	gradeOrTrack: string,
	locale: "vi" | "en" = "vi"
): string {
	const trimmed = gradeOrTrack.trim()
	if (trimmed in GRADE_TRACK_VI_LABELS) {
		const typedKey = trimmed as StudentGradeTrack
		return locale === "en"
			? GRADE_TRACK_EN_LABELS[typedKey]
			: GRADE_TRACK_VI_LABELS[typedKey]
	}
	if (trimmed === "grade_10_chuyen_prep") {
		return locale === "en"
			? "Grade 10 Specialized Prep"
			: "Ôn thi vào Lớp 10 Chuyên"
	}
	const gradeMatch = /^grade_(\d{1,2})$/.exec(trimmed)
	if (gradeMatch !== null && gradeMatch[1] !== undefined) {
		return locale === "en"
			? `Grade ${gradeMatch[1]}`
			: `Lớp ${gradeMatch[1]}`
	}
	return trimmed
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
]).pipe(Schema.toTaggedUnion("_tag"))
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

export const QuestionDifficultyTier = Schema.Literals([
	"nb",
	"th",
	"vd",
	"vdc"
])
export type QuestionDifficultyTier = typeof QuestionDifficultyTier.Type

export const TrueFalseStatement = Schema.Struct({
	textMarkdown: Schema.NonEmptyString,
	isTrue: Schema.Boolean,
	explanationMarkdown: Schema.optional(Schema.NonEmptyString)
})
export type TrueFalseStatement = typeof TrueFalseStatement.Type

const QuestionProvenanceFields = {
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree),
	examSource: Schema.optional(Schema.String),
	examYear: Schema.optional(Schema.Int),
	difficultyTier: Schema.optional(QuestionDifficultyTier),
	relatedConceptIds: Schema.optional(Schema.Array(ConceptId))
} as const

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
	explanationMarkdown: Schema.String,
	...QuestionProvenanceFields
})
export type MultipleChoiceQuestion = typeof MultipleChoiceQuestion.Type

export const TrueFalseClusterQuestion = Schema.Struct({
	_tag: Schema.Literal("TrueFalseClusterQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	statements: Schema.Tuple([
		TrueFalseStatement,
		TrueFalseStatement,
		TrueFalseStatement,
		TrueFalseStatement
	]),
	explanationMarkdown: Schema.String,
	...QuestionProvenanceFields
})
export type TrueFalseClusterQuestion = typeof TrueFalseClusterQuestion.Type

export const ShortResponseQuestion = Schema.Struct({
	_tag: Schema.Literal("ShortResponseQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	expectedNumericAnswer: Schema.Number,
	tolerance: Schema.Number,
	unitLabel: Schema.optional(Schema.String),
	maxPoints: Schema.optional(Schema.Number),
	explanationMarkdown: Schema.String,
	...QuestionProvenanceFields
})
export type ShortResponseQuestion = typeof ShortResponseQuestion.Type

export const ExamQuestion = Schema.Union([
	MultipleChoiceQuestion,
	TrueFalseClusterQuestion,
	ShortResponseQuestion
]).pipe(Schema.toTaggedUnion("_tag"))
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

export const ConceptPublicationStatus = Schema.Literals([
	"draft",
	"published",
	"archived"
])
export type ConceptPublicationStatus = typeof ConceptPublicationStatus.Type

export const ConceptLocale = Schema.Literals(["vi", "en"])
export type ConceptLocale = typeof ConceptLocale.Type

export const CurriculumStream = Schema.Literals([
	"core",
	"chuyen_de",
	"advanced",
	"extracurricular"
])
export type CurriculumStream = typeof CurriculumStream.Type

export const InformaticsTrack = Schema.Literals(["common", "cs", "ict"])
export type InformaticsTrack = typeof InformaticsTrack.Type

const ConceptCurriculumMetadataFields = {
	status: Schema.optional(ConceptPublicationStatus),
	locale: Schema.optional(ConceptLocale),
	chapterSlug: Schema.optional(Schema.String),
	chapterOrder: Schema.optional(Schema.Int),
	lessonOrder: Schema.optional(Schema.Int),
	curriculumStream: Schema.optional(CurriculumStream),
	track: Schema.optional(InformaticsTrack),
	prerequisiteConceptIds: Schema.optional(Schema.Array(ConceptId)),
	publishedAtMs: Schema.optional(Schema.Number),
	updatedAtMs: Schema.optional(Schema.Number)
} as const

export const ProblemType = Schema.Struct({
	typeId: Schema.String,
	title: Schema.String,
	recognitionSignals: Schema.String,
	problemStatementMarkdown: Schema.String,
	examFrequency: Schema.optional(Schema.String),
	commonTraps: Schema.optional(Schema.Array(Schema.String)),
	casioGuideMarkdown: Schema.optional(Schema.String),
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
	version: Schema.Number,
	...ConceptCurriculumMetadataFields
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
	...ConceptCurriculumMetadataFields,
	eli5Block: Schema.optional(Eli5Block),
	realWorldHook: RealWorldHook,
	analogyBlock: AnalogyBlock,
	interactiveLab: Schema.optional(InteractiveLabBlock),
	backwardTree: BackwardTree,
	forwardExecution: ForwardExecution,
	problemTypes: Schema.optional(Schema.Array(ProblemType))
})
export type ConceptPack = typeof ConceptPack.Type

function formatGivenFactArticleBullet(fact: GivenFactNode): string {
	const rawLabel = fact.factLabel.trim()
	const rawVal = (fact.valueOrExpression ?? fact.valueText)?.trim()
	const assignmentMatch = rawLabel.match(/^(.+?)\s+([A-Za-z][A-Za-z0-9_]*\s*=\s*.+)$/)
	if (assignmentMatch !== null) {
		const desc = (assignmentMatch[1] ?? "").replace(/[:\s]+$/, "")
		const expr = (assignmentMatch[2] ?? "").trim()
		if (desc.length > 0 && expr.length > 0) {
			return `- **${desc}**: $${expr}$`
		}
	}
	if (rawVal !== undefined && rawVal.length > 0) {
		const normalizedLabel = rawLabel.replace(/\s+/g, " ")
		if (normalizedLabel.toLowerCase().includes(rawVal.toLowerCase())) {
			const cleaned = normalizedLabel.replace(/(\w)\^(\d+)/g, "$$$1^$2$$")
			return `- ${cleaned}`
		}
		return `- **${rawLabel}**: $${rawVal}$`
	}
	return `- ${rawLabel}`
}

export function resolveRealWorldArticleMarkdown(
	pack: ConceptPack,
	locale: "vi" | "en" = "vi"
): string {
	const customArticle = pack.realWorldHook.articleMarkdown?.trim()
	if (customArticle !== undefined && customArticle.length > 0) {
		return customArticle
	}

	const goalNode = pack.backwardTree.nodes.find(
		(node): node is GoalNode =>
			node._tag === "GoalNode" && node.nodeId === pack.backwardTree.goalNodeId
	)
	const ruleNodes = pack.backwardTree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)
	const factNodes = pack.backwardTree.nodes.filter(
		(node): node is GivenFactNode => node._tag === "GivenFactNode"
	)
	const primaryRule =
		(goalNode !== undefined
			? ruleNodes.find((rule) => rule.nodeId === goalNode.correctRuleNodeId)
			: undefined) ?? ruleNodes[0]
	const steps = pack.forwardExecution.steps.slice(0, 3)

	const copy =
		locale === "en"
			? {
					mechanismHeading: "## Scientific Mechanism",
					parametersIntro: "Typical measurements observed in practice:",
					breakdownHeading: "## Quantitative Breakdown",
					resultSummary: `Putting these values together gives a verified result of **${pack.forwardExecution.finalAnswerText}**.`
				}
			: {
					mechanismHeading: "## Cơ chế khoa học",
					parametersIntro: "Các đại lượng đo được trong tình huống thực tế:",
					breakdownHeading: "## Phân tích định lượng trong thực tế",
					resultSummary: `Từ mô hình trên, kết quả kiểm chứng thu được là **${pack.forwardExecution.finalAnswerText}**.`
				}

	const mechanismParagraph =
		primaryRule !== undefined
			? `${primaryRule.explanation}\n\n$$\n${primaryRule.formulaLatex}\n$$`
			: pack.realWorldHook.phenomenonQuestion
	const factBullets = factNodes
		.map((fact) => formatGivenFactArticleBullet(fact))
		.join("\n")
	const parametersBlock =
		factBullets.length > 0 ? `${copy.parametersIntro}\n\n${factBullets}` : ""
	const stepBullets = steps
		.map(
			(step, idx) =>
				`${idx + 1}. **${step.description.replace(/\.+$/, "")}** — $${step.latexExpression}$`
		)
		.join("\n")
	const takeaway =
		pack.eli5Block !== undefined
			? pack.eli5Block.bodyMarkdown
			: pack.analogyBlock.bodyMarkdown
	const quotedTakeaway = takeaway
		.split(/\r?\n/)
		.map((line) => (line.length > 0 ? `> ${line}` : ">"))
		.join("\n")

	return [
		copy.mechanismHeading,
		mechanismParagraph,
		parametersBlock,
		copy.breakdownHeading,
		stepBullets,
		copy.resultSummary,
		`> [!TIP]\n${quotedTakeaway}`
	]
		.filter((section) => section.length > 0)
		.join("\n\n")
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
			if (
				node._tag === "GoalNode" &&
				node.distractorRuleNodeIds.includes(node.correctRuleNodeId)
			) {
				return yield* new InvalidBackwardGraphError({
					reason: `GoalNode ${node.nodeId} distractorRuleNodeIds must not contain correctRuleNodeId ${node.correctRuleNodeId}`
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
		const referencedDistractorIds = new Set<BackwardNodeId>()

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
						referencedDistractorIds.add(distractorId)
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
		for (const node of tree.nodes) {
			if (!visited.has(node.nodeId) && !referencedDistractorIds.has(node.nodeId)) {
				return yield* new InvalidBackwardGraphError({
					reason: `Unreachable or orphan node ${node.nodeId} in BackwardTree`
				})
			}
		}
		return tree
	})

export function collectConceptPackMarkdownFields(
	pack: ConceptPack
): ReadonlyArray<string> {
	const fields: Array<string> = [
		pack.realWorldHook.explanationMarkdown,
		pack.analogyBlock.bodyMarkdown
	]
	if (pack.eli5Block !== undefined) {
		fields.push(pack.eli5Block.bodyMarkdown)
	}
	if (pack.realWorldHook.articleMarkdown !== undefined) {
		fields.push(pack.realWorldHook.articleMarkdown)
	}
	if (pack.interactiveLab !== undefined) {
		fields.push(
			pack.interactiveLab.instructionMarkdown,
			pack.interactiveLab.deductionTakeawayMarkdown,
			pack.interactiveLab.prediction.questionMarkdown,
			pack.interactiveLab.prediction.explanationMarkdown
		)
	}
	for (const pt of pack.problemTypes ?? []) {
		fields.push(pt.problemStatementMarkdown)
		if (pt.recognitionSignals.length > 0) {
			fields.push(pt.recognitionSignals)
		}
		if (pt.casioGuideMarkdown !== undefined) {
			fields.push(pt.casioGuideMarkdown)
		}
		for (const trap of pt.commonTraps ?? []) {
			fields.push(trap)
		}
		for (const ex of pt.practiceExercises ?? []) {
			fields.push(
				ex.question.promptMarkdown,
				ex.question.explanationMarkdown
			)
			ExamQuestion.match(ex.question, {
				MultipleChoiceQuestion: (mc) => {
					fields.push(...mc.options)
				},
				TrueFalseClusterQuestion: (tf) => {
					for (const stmt of tf.statements) {
						fields.push(stmt.textMarkdown)
						if (stmt.explanationMarkdown !== undefined) {
							fields.push(stmt.explanationMarkdown)
						}
					}
				},
				ShortResponseQuestion: () => {}
			})
			for (const cp of ex.checkpointSteps ?? []) {
				fields.push(cp.promptMarkdown, cp.explanationMarkdown, ...cp.options)
			}
			if (ex.whatIfTwist !== undefined) {
				fields.push(
					ex.whatIfTwist.promptMarkdown,
					ex.whatIfTwist.explanationMarkdown,
					...ex.whatIfTwist.options
				)
			}
		}
	}
	return fields
}

const validateInteractiveLab = (
	lab: InteractiveLabBlock
): Effect.Effect<void, InvalidBackwardGraphError> =>
	InteractiveLabBlock.match(lab, {
		BarModelManipulative: (bar) => {
			if (bar.segments.length === 0) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason: "BarModelManipulative must define at least one segment"
					})
				)
			}
			if (!Number.isFinite(bar.totalValue) || bar.totalValue <= 0) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason: "BarModelManipulative totalValue must be greater than 0"
					})
				)
			}
			const seenSegmentIds = new Set<string>()
			for (const seg of bar.segments) {
				if (
					seg.segmentId.trim().length === 0 ||
					seenSegmentIds.has(seg.segmentId)
				) {
					return Effect.fail(
						new InvalidBackwardGraphError({
							reason: `BarModelManipulative has invalid or duplicate segmentId ${seg.segmentId}`
						})
					)
				}
				seenSegmentIds.add(seg.segmentId)
				if (
					!Number.isSafeInteger(seg.targetPartsCount) ||
					seg.targetPartsCount < 1 ||
					!Number.isSafeInteger(seg.initialPartsCount) ||
					seg.initialPartsCount < 0
				) {
					return Effect.fail(
						new InvalidBackwardGraphError({
							reason: `BarModelSegment ${seg.segmentId} must have integer targetPartsCount >= 1 and initialPartsCount >= 0`
						})
					)
				}
			}
			return Effect.void
		},
		BalanceScaleManipulative: (scale) => {
			if (!Number.isFinite(scale.stepWeight) || scale.stepWeight <= 0) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason: "BalanceScaleManipulative stepWeight must be positive"
					})
				)
			}
			if (
				!Number.isFinite(scale.initialRightWeight) ||
				scale.initialRightWeight < 0
			) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason:
							"BalanceScaleManipulative initialRightWeight must be non-negative"
					})
				)
			}
			if (!Number.isFinite(scale.targetRightWeight) || scale.targetRightWeight < 0) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason: "BalanceScaleManipulative targetRightWeight must be non-negative"
					})
				)
			}
			const deltaSteps =
				Math.abs(scale.targetRightWeight - scale.initialRightWeight) /
				scale.stepWeight
			if (
				!Number.isFinite(deltaSteps) ||
				Math.abs(deltaSteps - Math.round(deltaSteps)) > 1e-6
			) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason:
							"BalanceScaleManipulative targetRightWeight must be reachable from initialRightWeight in integer multiples of stepWeight"
					})
				)
			}
			return Effect.void
		},
		ParameterSandboxManipulative: (sandbox) => {
			if (!Number.isFinite(sandbox.stepValue) || sandbox.stepValue <= 0) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason: "ParameterSandboxManipulative stepValue must be positive"
					})
				)
			}
			if (
				!Number.isFinite(sandbox.minValue) ||
				!Number.isFinite(sandbox.maxValue) ||
				!Number.isFinite(sandbox.initialValue) ||
				!Number.isFinite(sandbox.targetValue) ||
				!Number.isFinite(sandbox.multiplier)
			) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason:
							"ParameterSandboxManipulative numeric bounds and multiplier must be finite"
					})
				)
			}
			if (sandbox.minValue >= sandbox.maxValue) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason: "ParameterSandboxManipulative minValue must be less than maxValue"
					})
				)
			}
			if (
				sandbox.targetValue < sandbox.minValue ||
				sandbox.targetValue > sandbox.maxValue ||
				sandbox.initialValue < sandbox.minValue ||
				sandbox.initialValue > sandbox.maxValue
			) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason: "ParameterSandboxManipulative targetValue and initialValue must fall within [minValue, maxValue]"
					})
				)
			}
			return Effect.void
		},
		LogicTileSorterManipulative: (sorter) => {
			if (sorter.buckets.length === 0 || sorter.tiles.length === 0) {
				return Effect.fail(
					new InvalidBackwardGraphError({
						reason: "LogicTileSorterManipulative must define non-empty buckets and tiles"
					})
				)
			}
			const bucketIds = new Set<string>()
			for (const bucket of sorter.buckets) {
				if (
					bucket.bucketId.trim().length === 0 ||
					bucketIds.has(bucket.bucketId)
				) {
					return Effect.fail(
						new InvalidBackwardGraphError({
							reason: `LogicTileBucket has invalid or duplicate bucketId ${bucket.bucketId}`
						})
					)
				}
				bucketIds.add(bucket.bucketId)
			}
			const tileIds = new Set<string>()
			for (const tile of sorter.tiles) {
				if (tile.tileId.trim().length === 0 || tileIds.has(tile.tileId)) {
					return Effect.fail(
						new InvalidBackwardGraphError({
							reason: `LogicTileItem has invalid or duplicate tileId ${tile.tileId}`
						})
					)
				}
				tileIds.add(tile.tileId)
				if (!bucketIds.has(tile.correctBucketId)) {
					return Effect.fail(
						new InvalidBackwardGraphError({
							reason: `LogicTileItem ${tile.tileId} references unknown correctBucketId ${tile.correctBucketId}`
						})
					)
				}
			}
			return Effect.void
		}
	})

export const validateConceptPackDeep = (
	pack: ConceptPack
): Effect.Effect<ConceptPack, InvalidBackwardGraphError | InvalidStemBlockError> =>
	Effect.gen(function*() {
		if (!Number.isSafeInteger(pack.version) || pack.version < 1) {
			return yield* new InvalidBackwardGraphError({
				reason: `ConceptPack ${pack.conceptId} version must be a positive integer`
			})
		}
		yield* validateBackwardTree(pack.backwardTree)
		if (pack.interactiveLab !== undefined) {
			yield* validateInteractiveLab(pack.interactiveLab)
		}
		const seenTypeIds = new Set<string>()
		const seenMethodIds = new Set<string>()
		const seenExerciseIds = new Set<string>()
		const seenStepIds = new Set<string>()
		for (const pt of pack.problemTypes ?? []) {
			if (pt.typeId.trim().length === 0 || seenTypeIds.has(pt.typeId)) {
				return yield* new InvalidBackwardGraphError({
					reason: `ProblemType has invalid or duplicate typeId ${pt.typeId}`
				})
			}
			seenTypeIds.add(pt.typeId)
			for (const method of pt.methods) {
				if (
					method.methodId.trim().length === 0 ||
					seenMethodIds.has(method.methodId)
				) {
					return yield* new InvalidBackwardGraphError({
						reason: `SolutionMethod has invalid or duplicate methodId ${method.methodId}`
					})
				}
				seenMethodIds.add(method.methodId)
				yield* validateBackwardTree(method.backwardTree)
			}
			for (const exercise of pt.practiceExercises ?? []) {
				if (
					exercise.exerciseId.trim().length === 0 ||
					seenExerciseIds.has(exercise.exerciseId)
				) {
					return yield* new InvalidBackwardGraphError({
						reason: `PracticeExercise has invalid or duplicate exerciseId ${exercise.exerciseId}`
					})
				}
				seenExerciseIds.add(exercise.exerciseId)
				const seenExerciseMethodIds = new Set<string>()
				for (const solMethod of exercise.solutionMethods) {
					if (
						solMethod.methodId.trim().length === 0 ||
						seenExerciseMethodIds.has(solMethod.methodId)
					) {
						return yield* new InvalidBackwardGraphError({
							reason: `PracticeSolutionMethod has invalid or duplicate methodId ${solMethod.methodId} in exercise ${exercise.exerciseId}`
						})
					}
					seenExerciseMethodIds.add(solMethod.methodId)
				}
				for (const step of exercise.checkpointSteps ?? []) {
					if (step.stepId.trim().length === 0 || seenStepIds.has(step.stepId)) {
						return yield* new InvalidBackwardGraphError({
							reason: `PracticeCheckpointStep has invalid or duplicate stepId ${step.stepId}`
						})
					}
					seenStepIds.add(step.stepId)
				}
				if (exercise.question.backwardTree !== undefined) {
					yield* validateBackwardTree(exercise.question.backwardTree)
				}
			}
		}
		for (const markdown of collectConceptPackMarkdownFields(pack)) {
			yield* validateMarkdownStemBlocks(markdown)
		}
		return pack
	})

export const ConceptSearchDifficultyFilter = Schema.Literals([
	"all",
	...PracticeDifficulty.literals
])
export type ConceptSearchDifficultyFilter =
	typeof ConceptSearchDifficultyFilter.Type

export interface ConceptSearchCriteria {
	readonly query: string
	readonly stage: "all" | EducationStage
	readonly gradeOrTrack: "all" | StudentGradeTrack
	readonly subjects: ReadonlyArray<Subject>
	readonly focusedTopicSlugs: ReadonlyArray<string>
	readonly difficulty: ConceptSearchDifficultyFilter
	readonly hasInteractiveLabOnly: boolean
}

export type ConceptSearchMatchTier =
	| "exact"
	| "stage_fallback"
	| "catalog_fallback"

export interface ConceptSearchResult {
	readonly packs: ReadonlyArray<ConceptPack>
	readonly matchTier: ConceptSearchMatchTier
	readonly exactMatchCount: number
	readonly activeFilterCount: number
}

export const DEFAULT_CONCEPT_SEARCH_CRITERIA: ConceptSearchCriteria = {
	query: "",
	stage: "all",
	gradeOrTrack: "all",
	subjects: [],
	focusedTopicSlugs: [],
	difficulty: "all",
	hasInteractiveLabOnly: false
}

export function normalizeConceptSearchToken(input: string): string {
	return input
		.trim()
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/đ/g, "d")
}

const normalizeSearchToken = normalizeConceptSearchToken

function normalizeGradeComparisonKey(gradeOrTrack: string): string {
	const cleaned = normalizeSearchToken(gradeOrTrack)
	const lopMatch = /(?:lop|grade)[_\s-]*(\d{1,2})\b/.exec(cleaned)
	if (
		lopMatch !== null &&
		lopMatch[1] !== undefined &&
		!cleaned.includes("clc") &&
		!cleaned.includes("entrance") &&
		!cleaned.includes("chuyen")
	) {
		return `grade_${lopMatch[1]}`
	}
	return cleaned
}

function resolveFallbackStageFromGradeKey(
	gradeOrTrack: string
): EducationStage | undefined {
	const key = normalizeGradeComparisonKey(gradeOrTrack)
	if (
		key === "grade_4" ||
		key === "grade_5" ||
		key === "grade_6_clc_prep" ||
		key.includes("tieu hoc")
	) {
		return "primary"
	}
	if (
		key === "grade_6" ||
		key === "grade_7" ||
		key === "grade_8" ||
		key === "grade_9" ||
		key.includes("grade_10_entrance") ||
		key.includes("grade_10_chuyen") ||
		key.includes("thcs")
	) {
		return "middle"
	}
	if (
		key === "grade_10" ||
		key === "grade_11" ||
		key === "grade_12" ||
		key.includes("university") ||
		key.includes("thpt")
	) {
		return "high_school"
	}
	return undefined
}

export function inferEducationStageFromGradeLabel(
	gradeOrTrack: string,
	defaultStage: EducationStage = "high_school"
): EducationStage {
	return resolveFallbackStageFromGradeKey(gradeOrTrack) ?? defaultStage
}

export function countActiveConceptSearchFilters(
	criteria: ConceptSearchCriteria
): number {
	let count = 0
	if (criteria.query.trim().length > 0) {
		count += 1
	}
	if (criteria.stage !== "all") {
		count += 1
	}
	if (criteria.gradeOrTrack !== "all" && criteria.gradeOrTrack.trim().length > 0) {
		count += 1
	}
	if (criteria.subjects.length > 0) {
		count += 1
	}
	if (criteria.focusedTopicSlugs.length > 0) {
		count += 1
	}
	if (criteria.difficulty !== "all") {
		count += 1
	}
	if (criteria.hasInteractiveLabOnly) {
		count += 1
	}
	return count
}

function buildConceptSearchHaystack(pack: ConceptPack): string {
	const problemTypeText =
		pack.problemTypes
			?.map(
				(pt) =>
					`${pt.title} ${pt.recognitionSignals} ${pt.problemStatementMarkdown}`
			)
			.join(" ") ?? ""
	const eli5Text =
		pack.eli5Block !== undefined
			? `${pack.eli5Block.summaryQuestion} ${pack.eli5Block.bodyMarkdown}`
			: ""
	return normalizeSearchToken(
		[
			pack.conceptId,
			pack.topicSlug,
			pack.title,
			pack.gradeOrTrack,
			pack.subject,
			SUBJECT_VI_LABELS[pack.subject],
			SUBJECT_EN_LABELS[pack.subject],
			pack.realWorldHook.phenomenonQuestion,
			pack.realWorldHook.explanationMarkdown,
			pack.analogyBlock.title,
			eli5Text,
			problemTypeText
		].join(" ")
	)
}

function matchesConceptDifficulty(
	pack: ConceptPack,
	difficulty: ConceptSearchDifficultyFilter
): boolean {
	if (difficulty === "all") {
		return true
	}
	const problemTypes = pack.problemTypes ?? []
	for (const pt of problemTypes) {
		const exercises = pt.practiceExercises ?? []
		if (exercises.some((ex) => ex.difficulty === difficulty)) {
			return true
		}
	}
	return false
}

function matchesConceptTopicFilter(
	pack: ConceptPack,
	focusedTopicSlugs: ReadonlyArray<string>
): boolean {
	if (focusedTopicSlugs.length === 0) {
		return true
	}
	const packSlug = normalizeSearchToken(pack.topicSlug)
	const packId = normalizeSearchToken(pack.conceptId)
	return focusedTopicSlugs.some((slug) => {
		const normalized = normalizeSearchToken(slug)
		return normalized === packSlug || normalized === packId
	})
}

function matchesConceptGradeFilter(
	pack: ConceptPack,
	gradeOrTrack: string
): boolean {
	if (gradeOrTrack === "all" || gradeOrTrack.trim().length === 0) {
		return true
	}
	return (
		normalizeGradeComparisonKey(pack.gradeOrTrack) ===
		normalizeGradeComparisonKey(gradeOrTrack)
	)
}

function computeConceptSearchScore(
	pack: ConceptPack,
	criteria: ConceptSearchCriteria,
	normalizedQuery: string
): number {
	let score = 0
	if (
		criteria.focusedTopicSlugs.length > 0 &&
		matchesConceptTopicFilter(pack, criteria.focusedTopicSlugs)
	) {
		score += 40
	}
	if (
		criteria.gradeOrTrack !== "all" &&
		matchesConceptGradeFilter(pack, criteria.gradeOrTrack)
	) {
		score += 30
	}
	if (
		criteria.subjects.length > 0 &&
		criteria.subjects.includes(pack.subject)
	) {
		score += 20
	}
	const targetStage =
		criteria.stage !== "all"
			? criteria.stage
			: criteria.gradeOrTrack !== "all"
				? resolveFallbackStageFromGradeKey(criteria.gradeOrTrack)
				: undefined
	if (targetStage !== undefined && pack.stage === targetStage) {
		score += 15
	}
	if (criteria.hasInteractiveLabOnly && pack.interactiveLab !== undefined) {
		score += 10
	}
	if (normalizedQuery.length > 0) {
		const normalizedTitle = normalizeSearchToken(pack.title)
		const normalizedSlug = normalizeSearchToken(pack.topicSlug)
		if (normalizedTitle.startsWith(normalizedQuery)) {
			score += 25
		} else if (
			normalizedTitle.includes(normalizedQuery) ||
			normalizedSlug.includes(normalizedQuery)
		) {
			score += 15
		}
	}
	return score
}

export function matchesConceptPackQuery(
	pack: ConceptPack,
	query: string
): boolean {
	const normalizedQuery = normalizeSearchToken(query)
	if (normalizedQuery.length === 0) {
		return true
	}
	return buildConceptSearchHaystack(pack).includes(normalizedQuery)
}

export function filterAndRankConceptPacks(
	packs: ReadonlyArray<ConceptPack>,
	criteria: ConceptSearchCriteria
): ConceptSearchResult {
	const normalizedQuery = normalizeSearchToken(criteria.query)
	const activeFilterCount = countActiveConceptSearchFilters(criteria)

	const rankList = (
		items: ReadonlyArray<ConceptPack>
	): ReadonlyArray<ConceptPack> => {
		if (activeFilterCount === 0) {
			return items
		}
		return items
			.map((pack, index) => ({
				pack,
				index,
				score: computeConceptSearchScore(pack, criteria, normalizedQuery)
			}))
			.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.index - b.index))
			.map((entry) => entry.pack)
	}

	const queryAndHardFiltered = packs.filter((pack) => {
		if (
			normalizedQuery.length > 0 &&
			!buildConceptSearchHaystack(pack).includes(normalizedQuery)
		) {
			return false
		}
		if (criteria.hasInteractiveLabOnly && pack.interactiveLab === undefined) {
			return false
		}
		if (!matchesConceptDifficulty(pack, criteria.difficulty)) {
			return false
		}
		return true
	})

	const exactMatches = queryAndHardFiltered.filter((pack) => {
		if (criteria.stage !== "all" && pack.stage !== criteria.stage) {
			return false
		}
		if (!matchesConceptGradeFilter(pack, criteria.gradeOrTrack)) {
			return false
		}
		if (
			criteria.subjects.length > 0 &&
			!criteria.subjects.includes(pack.subject)
		) {
			return false
		}
		if (!matchesConceptTopicFilter(pack, criteria.focusedTopicSlugs)) {
			return false
		}
		return true
	})

	const hasExplicitSubjectOrTopic =
		criteria.subjects.length > 0 || criteria.focusedTopicSlugs.length > 0

	if (
		exactMatches.length > 0 ||
		normalizedQuery.length > 0 ||
		criteria.hasInteractiveLabOnly
	) {
		return {
			packs: rankList(exactMatches),
			matchTier: "exact",
			exactMatchCount: exactMatches.length,
			activeFilterCount
		}
	}

	const targetStage =
		criteria.stage !== "all"
			? criteria.stage
			: criteria.gradeOrTrack !== "all"
				? resolveFallbackStageFromGradeKey(criteria.gradeOrTrack)
				: undefined

	if (targetStage !== undefined) {
		const stageAndExplicitMatches = queryAndHardFiltered.filter(
			(pack) =>
				pack.stage === targetStage &&
				(criteria.subjects.length === 0 ||
					criteria.subjects.includes(pack.subject)) &&
				matchesConceptTopicFilter(pack, criteria.focusedTopicSlugs)
		)
		if (stageAndExplicitMatches.length > 0) {
			return {
				packs: rankList(stageAndExplicitMatches),
				matchTier: "stage_fallback",
				exactMatchCount: 0,
				activeFilterCount
			}
		}

		if (!hasExplicitSubjectOrTopic) {
			const stageOnlyMatches = queryAndHardFiltered.filter(
				(pack) => pack.stage === targetStage
			)
			if (stageOnlyMatches.length > 0) {
				return {
					packs: rankList(stageOnlyMatches),
					matchTier: "stage_fallback",
					exactMatchCount: 0,
					activeFilterCount
				}
			}
		}
	}

	if (hasExplicitSubjectOrTopic) {
		return {
			packs: [],
			matchTier: "exact",
			exactMatchCount: 0,
			activeFilterCount
		}
	}

	return {
		packs: rankList(queryAndHardFiltered),
		matchTier: "catalog_fallback",
		exactMatchCount: 0,
		activeFilterCount
	}
}
