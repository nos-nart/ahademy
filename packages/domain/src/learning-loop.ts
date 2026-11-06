import { Schema } from "effect"
import {
	type BackwardTree,
	type ConceptPack,
	type CounterfactualTwist,
	type FormulaOrRuleNode,
	type GoalNode,
	type PracticeExercise,
	type ProblemType,
	Subject
} from "./curriculum"
import {
	type ExamQuestionAnswer,
	scoreExamQuestion,
	scoreMockExam
} from "./exam-scoring"
import { BackwardNodeId, ConceptId, UserId } from "./ids"
import type { MockExam } from "./rpc/admin-rpcs"
import {
	ConceptMasteryRecord,
	LeaderboardEntry,
	StudentProgressSummary
} from "./rpc/progress-rpcs"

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

export const StudentMistakeSource = Schema.Literals([
	"practice_exercise",
	"checkpoint_step",
	"misconception_trap",
	"backward_stepper",
	"mock_exam"
])
export type StudentMistakeSource = typeof StudentMistakeSource.Type

export const StudentMistakeStatus = Schema.Literals([
	"needs_repair",
	"repaired"
])
export type StudentMistakeStatus = typeof StudentMistakeStatus.Type

export const StudentMistakeItem = Schema.Struct({
	mistakeId: Schema.String,
	conceptId: ConceptId,
	conceptTitle: Schema.String,
	subject: Subject,
	problemTypeId: Schema.optional(Schema.String),
	problemTypeTitle: Schema.optional(Schema.String),
	exerciseId: Schema.optional(Schema.String),
	failedNodeId: Schema.optional(BackwardNodeId),
	source: StudentMistakeSource,
	promptSummary: Schema.String,
	repairHintMarkdown: Schema.String,
	failureCount: Schema.Int,
	status: StudentMistakeStatus,
	lastFailedAtEpochMs: Schema.Int,
	repairedAtEpochMs: Schema.optional(Schema.Int)
})
export type StudentMistakeItem = typeof StudentMistakeItem.Type

export const StudentLearningLoopState = Schema.Struct({
	summary: StudentProgressSummary,
	mastery: Schema.Array(ConceptMasteryRecord),
	leaderboard: Schema.Array(LeaderboardEntry),
	mistakeQueue: Schema.Array(StudentMistakeItem)
})
export type StudentLearningLoopState = typeof StudentLearningLoopState.Type

export interface LearningAttemptEvent {
	readonly conceptId: ConceptId
	readonly conceptTitle: string
	readonly subject: Subject
	readonly problemTypeId?: string | undefined
	readonly problemTypeTitle?: string | undefined
	readonly exerciseId?: string | undefined
	readonly failedNodeId?: BackwardNodeId | undefined
	readonly source: StudentMistakeSource
	readonly isCorrect: boolean
	readonly promptSummary: string
	readonly repairHintMarkdown: string
	readonly timestampEpochMs?: number | undefined
}

export interface WeaknessRepairNextAction {
	readonly mistakeId: string
	readonly conceptId: ConceptId
	readonly conceptTitle: string
	readonly subject: Subject
	readonly problemTypeId?: string | undefined
	readonly problemTypeTitle?: string | undefined
	readonly exerciseId?: string | undefined
	readonly reasonMarkdown: string
}

export interface WeaknessRepairBrief {
	readonly pendingRepairCount: number
	readonly repairedCount: number
	readonly priorityMistakes: ReadonlyArray<StudentMistakeItem>
	readonly recommendedNextAction?: WeaknessRepairNextAction | undefined
}

export function createEmptyLearningLoopState(
	userId: UserId = UserId.makeUnsafe("guest")
): StudentLearningLoopState {
	return {
		summary: {
			userId,
			completedExamCount: 0,
			averageScore: 0,
			masteredConceptCount: 0,
			needsReviewConceptIds: []
		},
		mastery: [],
		leaderboard: [],
		mistakeQueue: []
	}
}

function buildMistakeId(event: {
	readonly conceptId: ConceptId
	readonly source: StudentMistakeSource
	readonly exerciseId?: string | undefined
	readonly failedNodeId?: BackwardNodeId | undefined
	readonly problemTypeId?: string | undefined
}): string {
	const targetKey =
		event.exerciseId ??
		event.failedNodeId ??
		event.problemTypeId ??
		"concept-root"
	return `mistake:${event.conceptId}:${event.source}:${targetKey}`
}

function recomputeSummary(
	prevSummary: StudentProgressSummary,
	mastery: ReadonlyArray<ConceptMasteryRecord>,
	mistakeQueue: ReadonlyArray<StudentMistakeItem>
): StudentProgressSummary {
	const pendingConceptIds = new Set<ConceptId>(
		mistakeQueue
			.filter((m) => m.status === "needs_repair")
			.map((m) => m.conceptId)
	)

	let masteredConceptCount = 0
	for (const record of mastery) {
		const hasPendingMistake = pendingConceptIds.has(record.conceptId)
		if (!hasPendingMistake && record.correctCount > 0) {
			masteredConceptCount += 1
		} else if (record.attemptsCount > record.correctCount) {
			pendingConceptIds.add(record.conceptId)
		}
	}

	return {
		...prevSummary,
		masteredConceptCount,
		needsReviewConceptIds: Array.from(pendingConceptIds)
	}
}

export function recordConceptAttemptOutcome(
	state: StudentLearningLoopState,
	event: LearningAttemptEvent
): StudentLearningLoopState {
	const now = event.timestampEpochMs ?? Date.now()
	const isFullAssessmentAttempt =
		event.source === "practice_exercise" || event.source === "mock_exam"
	const existingMastery = state.mastery.find(
		(m) => m.conceptId === event.conceptId
	)
	const shouldUpdateMastery = isFullAssessmentAttempt || !event.isCorrect
	const updatedMasteryRecord: ConceptMasteryRecord | undefined =
		shouldUpdateMastery
			? {
					userId: state.summary.userId,
					conceptId: event.conceptId,
					attemptsCount: (existingMastery?.attemptsCount ?? 0) + 1,
					correctCount:
						(existingMastery?.correctCount ?? 0) +
						(isFullAssessmentAttempt && event.isCorrect ? 1 : 0),
					lastFailedNodeId: event.isCorrect
						? undefined
						: (event.failedNodeId ?? existingMastery?.lastFailedNodeId),
					updatedAtEpochMs: now
				}
			: existingMastery

	const nextMastery =
		updatedMasteryRecord === undefined
			? state.mastery
			: existingMastery !== undefined
				? state.mastery.map((m) =>
						m.conceptId === event.conceptId ? updatedMasteryRecord : m
					)
				: [...state.mastery, updatedMasteryRecord]

	const mistakeId = buildMistakeId(event)
	let nextMistakeQueue: ReadonlyArray<StudentMistakeItem>

	if (!event.isCorrect) {
		const existingMistake = state.mistakeQueue.find(
			(item) => item.mistakeId === mistakeId
		)
		const upserted: StudentMistakeItem = {
			mistakeId,
			conceptId: event.conceptId,
			conceptTitle: event.conceptTitle,
			subject: event.subject,
			...(event.problemTypeId !== undefined
				? { problemTypeId: event.problemTypeId }
				: {}),
			...(event.problemTypeTitle !== undefined
				? { problemTypeTitle: event.problemTypeTitle }
				: {}),
			...(event.exerciseId !== undefined
				? { exerciseId: event.exerciseId }
				: {}),
			...(event.failedNodeId !== undefined
				? { failedNodeId: event.failedNodeId }
				: {}),
			source: event.source,
			promptSummary: event.promptSummary,
			repairHintMarkdown: event.repairHintMarkdown,
			failureCount: (existingMistake?.failureCount ?? 0) + 1,
			status: "needs_repair",
			lastFailedAtEpochMs: now
		}

		nextMistakeQueue =
			existingMistake !== undefined
				? state.mistakeQueue.map((item) =>
						item.mistakeId === mistakeId ? upserted : item
					)
				: [upserted, ...state.mistakeQueue]
	} else {
		nextMistakeQueue = state.mistakeQueue.map((item) => {
			const matchesExactId = item.mistakeId === mistakeId
			const matchesExercise =
				event.exerciseId !== undefined &&
				item.conceptId === event.conceptId &&
				item.exerciseId === event.exerciseId
			if ((matchesExactId || matchesExercise) && item.status === "needs_repair") {
				return {
					...item,
					status: "repaired" as const,
					repairedAtEpochMs: now
				}
			}
			return item
		})
	}

	return {
		...state,
		summary: recomputeSummary(state.summary, nextMastery, nextMistakeQueue),
		mastery: nextMastery,
		mistakeQueue: nextMistakeQueue
	}
}

export function recordMockExamAttemptOutcome(
	state: StudentLearningLoopState,
	exam: MockExam,
	answers: ReadonlyArray<ExamQuestionAnswer>,
	catalog: ReadonlyArray<ConceptPack> = [],
	submittedAtEpochMs = Date.now()
): StudentLearningLoopState {
	const scoreSummary = scoreMockExam(exam, answers)
	const prevExamCount = state.summary.completedExamCount
	const nextExamCount = prevExamCount + 1
	const totalScorePoints =
		state.summary.averageScore * prevExamCount + scoreSummary.totalScore
	const nextAverageScore = Number(
		(totalScorePoints / nextExamCount).toFixed(2)
	)

	let nextState: StudentLearningLoopState = {
		...state,
		summary: {
			...state.summary,
			completedExamCount: nextExamCount,
			averageScore: nextAverageScore
		}
	}

	const catalogById = new Map(catalog.map((pack) => [pack.conceptId, pack]))
	const answersById = new Map(answers.map((a) => [a.questionId, a]))

	for (const question of exam.questions) {
		const conceptId = question.conceptId
		if (conceptId === undefined) {
			continue
		}
		const pack = catalogById.get(conceptId)
		const detail = scoreExamQuestion(
			question,
			answersById.get(question.questionId)
		)
		nextState = recordConceptAttemptOutcome(nextState, {
			conceptId,
			conceptTitle: pack?.title ?? String(conceptId),
			subject: pack?.subject ?? exam.subject,
			exerciseId: question.questionId,
			...(question.backwardTree !== undefined
				? { failedNodeId: question.backwardTree.goalNodeId }
				: {}),
			source: "mock_exam",
			isCorrect: detail.isFullyCorrect,
			promptSummary: `${exam.title} • ${question.questionId}`,
			repairHintMarkdown: question.explanationMarkdown,
			timestampEpochMs: submittedAtEpochMs
		})
	}

	return nextState
}

export function markMistakeRepaired(
	state: StudentLearningLoopState,
	mistakeId: string,
	repairedAtEpochMs = Date.now()
): StudentLearningLoopState {
	const target = state.mistakeQueue.find((m) => m.mistakeId === mistakeId)
	const nextMistakeQueue = state.mistakeQueue.map((item) =>
		item.mistakeId === mistakeId
			? {
					...item,
					status: "repaired" as const,
					repairedAtEpochMs
				}
			: item
	)

	const nextMastery =
		target !== undefined
			? state.mastery.map((m) =>
					m.conceptId === target.conceptId
						? {
								...m,
								correctCount: Math.max(m.correctCount + 1, m.attemptsCount),
								lastFailedNodeId: undefined,
								updatedAtEpochMs: repairedAtEpochMs
							}
						: m
				)
			: state.mastery

	return {
		...state,
		summary: recomputeSummary(state.summary, nextMastery, nextMistakeQueue),
		mastery: nextMastery,
		mistakeQueue: nextMistakeQueue
	}
}

export function buildWeaknessRepairBrief(
	state: StudentLearningLoopState
): WeaknessRepairBrief {
	const pending = state.mistakeQueue
		.filter((item) => item.status === "needs_repair")
		.sort((a, b) =>
			b.failureCount !== a.failureCount
				? b.failureCount - a.failureCount
				: b.lastFailedAtEpochMs - a.lastFailedAtEpochMs
		)
	const repairedCount = state.mistakeQueue.filter(
		(item) => item.status === "repaired"
	).length
	const top = pending[0]

	return {
		pendingRepairCount: pending.length,
		repairedCount,
		priorityMistakes: pending,
		...(top !== undefined
			? {
					recommendedNextAction: {
						mistakeId: top.mistakeId,
						conceptId: top.conceptId,
						conceptTitle: top.conceptTitle,
						subject: top.subject,
						...(top.problemTypeId !== undefined
							? { problemTypeId: top.problemTypeId }
							: {}),
						...(top.problemTypeTitle !== undefined
							? { problemTypeTitle: top.problemTypeTitle }
							: {}),
						...(top.exerciseId !== undefined
							? { exerciseId: top.exerciseId }
							: {}),
						reasonMarkdown: top.repairHintMarkdown
					}
				}
			: {})
	}
}
