import { Schema } from "effect"
import {
	type BackwardTree,
	type ConceptPack,
	type CounterfactualTwist,
	type FormulaOrRuleNode,
	type GoalNode,
	type PracticeDifficulty,
	type PracticeExercise,
	type ProblemType,
	Subject,
	SUBJECT_VI_LABELS
} from "./curriculum"
import {
	type ExamQuestionAnswer,
	scoreExamQuestion,
	scoreMockExam
} from "./exam-scoring"
import { BackwardNodeId, ConceptId, UserId } from "./ids"
import {
	type MockExam,
	TeacherVerificationStatus
} from "./rpc/admin-rpcs"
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

export const AccountRole = Schema.Literals(["student", "teacher", "admin"])
export type AccountRole = typeof AccountRole.Type

export const StudentGradeTrack = Schema.Literals([
	"grade_10",
	"grade_11",
	"grade_12",
	"university_prep"
])
export type StudentGradeTrack = typeof StudentGradeTrack.Type

export const GRADE_TRACK_VI_LABELS: Readonly<Record<StudentGradeTrack, string>> =
	{
		grade_10: "Lớp 10",
		grade_11: "Lớp 11",
		grade_12: "Lớp 12",
		university_prep: "Ôn thi ĐH"
	}

export const GRADE_TRACK_EN_LABELS: Readonly<Record<StudentGradeTrack, string>> =
	{
		grade_10: "Grade 10",
		grade_11: "Grade 11",
		grade_12: "Grade 12",
		university_prep: "University Prep"
	}

export const UserAcademicProfile = Schema.Struct({
	userId: UserId,
	displayName: Schema.String,
	email: Schema.String,
	accountRole: AccountRole,
	gradeOrTrack: StudentGradeTrack,
	schoolName: Schema.String,
	focusSubjects: Schema.Array(Subject),
	teacherVerificationStatus: TeacherVerificationStatus,
	verificationCredentialNote: Schema.optional(Schema.String),
	verifiedByAdminId: Schema.optional(UserId),
	verifiedAtEpochMs: Schema.optional(Schema.Int),
	rejectionReason: Schema.optional(Schema.String)
})
export type UserAcademicProfile = typeof UserAcademicProfile.Type

export const MockExamXpScoreRecord = Schema.Struct({
	examId: Schema.String,
	scoreOutOf10: Schema.Number
})
export type MockExamXpScoreRecord = typeof MockExamXpScoreRecord.Type

export const XpActivityCounterState = Schema.Struct({
	completedBackwardTreeConceptIds: Schema.Array(Schema.String),
	passedMethodRecognitionConceptIds: Schema.Array(Schema.String),
	solvedBasicExerciseIds: Schema.Array(Schema.String),
	solvedIntermediateExerciseIds: Schema.Array(Schema.String),
	solvedAdvancedExerciseIds: Schema.Array(Schema.String),
	passedWhatIfTwistIds: Schema.Array(Schema.String),
	repairedMistakeIds: Schema.Array(Schema.String),
	completedMockExamScores: Schema.Array(MockExamXpScoreRecord),
	submittedExamProposalIds: Schema.Array(Schema.String),
	examProposalPeerVotes: Schema.Int,
	askedQuestionConceptIds: Schema.Array(Schema.String),
	repliedThreadIds: Schema.Array(Schema.String),
	backwardHintReplyCount: Schema.Int,
	helpfulVotesReceived: Schema.Int,
	teacherEndorsementsReceived: Schema.Int,
	submittedAnalogyCount: Schema.Int,
	analogyUpvotesReceived: Schema.Int,
	approvedAnalogyCount: Schema.Int,
	approvedContentContributionCount: Schema.Int
})
export type XpActivityCounterState = typeof XpActivityCounterState.Type

export const AchievementBadgeId = Schema.Literals([
	"backward-chain-initiate",
	"counterfactual-thinker",
	"mistake-repair-champion",
	"mock-exam-finisher",
	"backward-hint-mentor",
	"approved-analogy-author",
	"verified-teacher"
])
export type AchievementBadgeId = typeof AchievementBadgeId.Type

export interface AchievementBadgeProgress {
	readonly badgeId: AchievementBadgeId
	readonly title: string
	readonly description: string
	readonly unlocked: boolean
	readonly progressLabel: string
}

export interface StudentGamificationState {
	readonly totalXp: number
	readonly selfStudyXp: number
	readonly examXp: number
	readonly communityXp: number
	readonly level: 1 | 2 | 3 | 4 | 5
	readonly levelTitle: string
	readonly currentLevelFloorXp: number
	readonly nextLevelThresholdXp: number | null
	readonly xpProgressPercent: number
	readonly badges: ReadonlyArray<AchievementBadgeProgress>
	readonly unlockedBadgeCount: number
}

export const StudentLearningLoopState = Schema.Struct({
	summary: StudentProgressSummary,
	mastery: Schema.Array(ConceptMasteryRecord),
	leaderboard: Schema.Array(LeaderboardEntry),
	mistakeQueue: Schema.Array(StudentMistakeItem),
	profile: Schema.optional(UserAcademicProfile),
	xpCounters: Schema.optional(XpActivityCounterState)
})
export type StudentLearningLoopState = typeof StudentLearningLoopState.Type

export interface LearningAttemptEvent {
	readonly conceptId: ConceptId
	readonly conceptTitle: string
	readonly subject: Subject
	readonly problemTypeId?: string | undefined
	readonly problemTypeTitle?: string | undefined
	readonly exerciseId?: string | undefined
	readonly exerciseDifficulty?: PracticeDifficulty | undefined
	readonly isMethodRecognitionPass?: boolean | undefined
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

export function createDefaultUserAcademicProfile(
	userId: UserId = UserId.makeUnsafe("guest")
): UserAcademicProfile {
	return {
		userId,
		displayName: "Học sinh (Chế độ Khách)",
		email: `${userId}@student.ahademy.vn`,
		accountRole: "student",
		gradeOrTrack: "grade_12",
		schoolName: "THPT Chuyên Hà Nội - Amsterdam",
		focusSubjects: ["math", "physics", "chemistry"],
		teacherVerificationStatus: "none"
	}
}

export function createEmptyXpActivityCounterState(): XpActivityCounterState {
	return {
		completedBackwardTreeConceptIds: [],
		passedMethodRecognitionConceptIds: [],
		solvedBasicExerciseIds: [],
		solvedIntermediateExerciseIds: [],
		solvedAdvancedExerciseIds: [],
		passedWhatIfTwistIds: [],
		repairedMistakeIds: [],
		completedMockExamScores: [],
		submittedExamProposalIds: [],
		examProposalPeerVotes: 0,
		askedQuestionConceptIds: [],
		repliedThreadIds: [],
		backwardHintReplyCount: 0,
		helpfulVotesReceived: 0,
		teacherEndorsementsReceived: 0,
		submittedAnalogyCount: 0,
		analogyUpvotesReceived: 0,
		approvedAnalogyCount: 0,
		approvedContentContributionCount: 0
	}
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
		mistakeQueue: [],
		profile: createDefaultUserAcademicProfile(userId),
		xpCounters: createEmptyXpActivityCounterState()
	}
}

function addUniqueString(
	list: ReadonlyArray<string>,
	value: string
): ReadonlyArray<string> {
	return list.includes(value) ? list : [...list, value]
}

function ensureXpCounters(
	state: StudentLearningLoopState
): XpActivityCounterState {
	return state.xpCounters ?? createEmptyXpActivityCounterState()
}

export function formatAcademicIdentityBadge(
	profile: UserAcademicProfile,
	level: number,
	locale: "vi" | "en" = "vi"
): string {
	const schoolSuffix =
		profile.schoolName.trim().length > 0 ? ` • ${profile.schoolName.trim()}` : ""
	const primarySubject = profile.focusSubjects[0]
	const subjectLabel =
		primarySubject !== undefined
			? locale === "en"
				? primarySubject
				: SUBJECT_VI_LABELS[primarySubject]
			: locale === "en"
				? "STEM"
				: "STEM"

	if (profile.accountRole === "admin") {
		return locale === "en"
			? `Admin Moderator${schoolSuffix}`
			: `Quản trị viên Hệ thống${schoolSuffix}`
	}

	if (profile.accountRole === "teacher") {
		if (profile.teacherVerificationStatus === "verified") {
			return locale === "en"
				? `✓ Verified Teacher (${subjectLabel})${schoolSuffix} • Lv.${level}`
				: `✓ Giáo viên ${subjectLabel} Xác thực${schoolSuffix} • Lv.${level}`
		}
		if (profile.teacherVerificationStatus === "pending") {
			return locale === "en"
				? `Teacher (${subjectLabel} • Pending Verification)${schoolSuffix} • Lv.${level}`
				: `Giáo viên ${subjectLabel} (Chờ xác thực)${schoolSuffix} • Lv.${level}`
		}
		return locale === "en"
			? `Teacher Applicant (${subjectLabel})${schoolSuffix} • Lv.${level}`
			: `Giáo viên ${subjectLabel} (Chưa xác thực)${schoolSuffix} • Lv.${level}`
	}

	const gradeLabel =
		locale === "en"
			? GRADE_TRACK_EN_LABELS[profile.gradeOrTrack]
			: GRADE_TRACK_VI_LABELS[profile.gradeOrTrack]
	return `${gradeLabel}${schoolSuffix} • Lv.${level}`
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
	let newlyRepairedIds: ReadonlyArray<string> = []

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
				newlyRepairedIds = addUniqueString(newlyRepairedIds, item.mistakeId)
				return {
					...item,
					status: "repaired" as const,
					repairedAtEpochMs: now
				}
			}
			return item
		})
	}

	const prevCounters = ensureXpCounters(state)
	let nextCounters: XpActivityCounterState = {
		...prevCounters,
		repairedMistakeIds: newlyRepairedIds.reduce(
			(acc, id) => addUniqueString(acc, id),
			prevCounters.repairedMistakeIds
		)
	}

	if (event.isCorrect) {
		if (event.source === "backward_stepper") {
			nextCounters = {
				...nextCounters,
				completedBackwardTreeConceptIds: addUniqueString(
					nextCounters.completedBackwardTreeConceptIds,
					event.conceptId
				)
			}
		}
		if (event.isMethodRecognitionPass === true) {
			nextCounters = {
				...nextCounters,
				passedMethodRecognitionConceptIds: addUniqueString(
					nextCounters.passedMethodRecognitionConceptIds,
					`${event.conceptId}:${event.problemTypeId ?? "default"}`
				)
			}
		}
		if (event.source === "practice_exercise" && event.exerciseId !== undefined) {
			const tier = event.exerciseDifficulty ?? "basic"
			if (tier === "basic") {
				nextCounters = {
					...nextCounters,
					solvedBasicExerciseIds: addUniqueString(
						nextCounters.solvedBasicExerciseIds,
						event.exerciseId
					)
				}
			} else if (tier === "intermediate") {
				nextCounters = {
					...nextCounters,
					solvedIntermediateExerciseIds: addUniqueString(
						nextCounters.solvedIntermediateExerciseIds,
						event.exerciseId
					)
				}
			} else {
				nextCounters = {
					...nextCounters,
					solvedAdvancedExerciseIds: addUniqueString(
						nextCounters.solvedAdvancedExerciseIds,
						event.exerciseId
					)
				}
			}
		}
	}

	return {
		...state,
		summary: recomputeSummary(state.summary, nextMastery, nextMistakeQueue),
		mastery: nextMastery,
		mistakeQueue: nextMistakeQueue,
		xpCounters: nextCounters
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

	const answeredCount = answers.filter((ans) => {
		if (ans._tag === "ShortResponseAnswer") {
			return ans.rawText.trim().length > 0
		}
		if (ans._tag === "TrueFalseClusterAnswer") {
			return ans.choices.some((choice) => choice !== null)
		}
		return true
	}).length
	const totalQuestions = Math.max(1, exam.questions.length)
	const answeredRatio = answeredCount / totalQuestions

	const prevCounters = ensureXpCounters(state)
	const alreadyScoredExam = prevCounters.completedMockExamScores.some(
		(entry) => entry.examId === exam.examId
	)
	const normalizedScoreOutOf10 =
		scoreSummary.maxScore > 0
			? Number(((scoreSummary.totalScore / scoreSummary.maxScore) * 10).toFixed(2))
			: scoreSummary.totalScore
	const nextMockExamScores =
		answeredRatio >= 0.5 && !alreadyScoredExam
			? [
					...prevCounters.completedMockExamScores,
					{
						examId: exam.examId,
						scoreOutOf10: normalizedScoreOutOf10
					}
				]
			: prevCounters.completedMockExamScores

	let nextState: StudentLearningLoopState = {
		...state,
		summary: {
			...state.summary,
			completedExamCount: nextExamCount,
			averageScore: nextAverageScore
		},
		xpCounters: {
			...prevCounters,
			completedMockExamScores: nextMockExamScores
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
	const wasPending = target?.status === "needs_repair"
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

	const prevCounters = ensureXpCounters(state)
	const nextCounters = wasPending
		? {
				...prevCounters,
				repairedMistakeIds: addUniqueString(
					prevCounters.repairedMistakeIds,
					mistakeId
				)
			}
		: prevCounters

	return {
		...state,
		summary: recomputeSummary(state.summary, nextMastery, nextMistakeQueue),
		mastery: nextMastery,
		mistakeQueue: nextMistakeQueue,
		xpCounters: nextCounters
	}
}

export function recordWhatIfTwistOutcome(
	state: StudentLearningLoopState,
	exerciseId: string,
	isCorrect: boolean
): StudentLearningLoopState {
	if (!isCorrect) {
		return state
	}
	const prevCounters = ensureXpCounters(state)
	return {
		...state,
		xpCounters: {
			...prevCounters,
			passedWhatIfTwistIds: addUniqueString(
				prevCounters.passedWhatIfTwistIds,
				exerciseId
			)
		}
	}
}

export type CommunityXpActivityEvent =
	| {
			readonly kind: "question_posted"
			readonly conceptIdOrTopicKey: string
	  }
	| {
			readonly kind: "reply_posted"
			readonly threadId: string
			readonly isBackwardChainHint: boolean
	  }
	| {
			readonly kind: "helpful_vote_received"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "teacher_endorsement_received"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "analogy_submitted"
	  }
	| {
			readonly kind: "analogy_upvote_received"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "analogy_approved"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "content_contribution_approved"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "exam_proposal_submitted"
			readonly proposalKey: string
			readonly hasExplanation: boolean
	  }
	| {
			readonly kind: "exam_proposal_peer_vote"
			readonly count?: number | undefined
	  }

export function recordCommunityXpActivity(
	state: StudentLearningLoopState,
	event: CommunityXpActivityEvent
): StudentLearningLoopState {
	const prev = ensureXpCounters(state)
	switch (event.kind) {
		case "question_posted":
			return {
				...state,
				xpCounters: {
					...prev,
					askedQuestionConceptIds: addUniqueString(
						prev.askedQuestionConceptIds,
						event.conceptIdOrTopicKey
					)
				}
			}
		case "reply_posted":
			return {
				...state,
				xpCounters: {
					...prev,
					repliedThreadIds: addUniqueString(
						prev.repliedThreadIds,
						event.threadId
					),
					backwardHintReplyCount:
						prev.backwardHintReplyCount + (event.isBackwardChainHint ? 1 : 0)
				}
			}
		case "helpful_vote_received":
			return {
				...state,
				xpCounters: {
					...prev,
					helpfulVotesReceived: prev.helpfulVotesReceived + (event.count ?? 1)
				}
			}
		case "teacher_endorsement_received":
			return {
				...state,
				xpCounters: {
					...prev,
					teacherEndorsementsReceived:
						prev.teacherEndorsementsReceived + (event.count ?? 1)
				}
			}
		case "analogy_submitted":
			return {
				...state,
				xpCounters: {
					...prev,
					submittedAnalogyCount: prev.submittedAnalogyCount + 1
				}
			}
		case "analogy_upvote_received":
			return {
				...state,
				xpCounters: {
					...prev,
					analogyUpvotesReceived:
						prev.analogyUpvotesReceived + (event.count ?? 1)
				}
			}
		case "analogy_approved":
			return {
				...state,
				xpCounters: {
					...prev,
					approvedAnalogyCount: prev.approvedAnalogyCount + (event.count ?? 1)
				}
			}
		case "content_contribution_approved":
			return {
				...state,
				xpCounters: {
					...prev,
					approvedContentContributionCount:
						prev.approvedContentContributionCount + (event.count ?? 1)
				}
			}
		case "exam_proposal_submitted":
			if (!event.hasExplanation) {
				return state
			}
			return {
				...state,
				xpCounters: {
					...prev,
					submittedExamProposalIds: addUniqueString(
						prev.submittedExamProposalIds,
						event.proposalKey
					)
				}
			}
		case "exam_proposal_peer_vote":
			return {
				...state,
				xpCounters: {
					...prev,
					examProposalPeerVotes: prev.examProposalPeerVotes + (event.count ?? 1)
				}
			}
	}
}

const LEVEL_THRESHOLDS = [
	{
		level: 1 as const,
		minXp: 0,
		nextXp: 100,
		viTitle: "Lv.1 • Tân binh STEM",
		enTitle: "Lv.1 • STEM Rookie"
	},
	{
		level: 2 as const,
		minXp: 100,
		nextXp: 250,
		viTitle: "Lv.2 • Thợ săn Công thức",
		enTitle: "Lv.2 • Formula Hunter"
	},
	{
		level: 3 as const,
		minXp: 250,
		nextXp: 500,
		viTitle: "Lv.3 • Bậc thầy Suy luận ngược",
		enTitle: "Lv.3 • Backward-Chaining Adept"
	},
	{
		level: 4 as const,
		minXp: 500,
		nextXp: 1000,
		viTitle: "Lv.4 • Chuyên gia Đa phương pháp",
		enTitle: "Lv.4 • Multi-Method Specialist"
	},
	{
		level: 5 as const,
		minXp: 1000,
		nextXp: null,
		viTitle: "Lv.5 • Học giả Mở đường",
		enTitle: "Lv.5 • Pathfinding Scholar"
	}
] as const

export function computeStudentGamificationState(
	state: StudentLearningLoopState,
	locale: "vi" | "en" = "vi"
): StudentGamificationState {
	const counters = ensureXpCounters(state)
	const profile =
		state.profile ?? createDefaultUserAcademicProfile(state.summary.userId)

	const selfStudyXp =
		counters.completedBackwardTreeConceptIds.length * 15 +
		counters.passedMethodRecognitionConceptIds.length * 10 +
		counters.solvedBasicExerciseIds.length * 15 +
		counters.solvedIntermediateExerciseIds.length * 25 +
		counters.solvedAdvancedExerciseIds.length * 40 +
		counters.passedWhatIfTwistIds.length * 20 +
		counters.repairedMistakeIds.length * 30

	const examCompletionXp = counters.completedMockExamScores.reduce(
		(sum, entry) =>
			sum +
			40 +
			Math.min(60, Math.max(0, Math.round(entry.scoreOutOf10 * 6))),
		0
	)
	const examXp =
		examCompletionXp +
		counters.submittedExamProposalIds.length * 15 +
		counters.examProposalPeerVotes * 10

	const communityXp =
		counters.askedQuestionConceptIds.length * 5 +
		counters.repliedThreadIds.length * 5 +
		counters.backwardHintReplyCount * 15 +
		counters.helpfulVotesReceived * 20 +
		counters.teacherEndorsementsReceived * 50 +
		counters.submittedAnalogyCount * 15 +
		counters.analogyUpvotesReceived * 15 +
		counters.approvedAnalogyCount * 75 +
		counters.approvedContentContributionCount * 100

	const totalXp = selfStudyXp + examXp + communityXp

	const activeLevel =
		[...LEVEL_THRESHOLDS].reverse().find((tier) => totalXp >= tier.minXp) ??
		LEVEL_THRESHOLDS[0]

	const xpProgressPercent =
		activeLevel.nextXp === null
			? 100
			: Math.min(
					100,
					Math.round(
						((totalXp - activeLevel.minXp) /
							(activeLevel.nextXp - activeLevel.minXp)) *
							100
					)
				)

	const totalSolvedExercises =
		counters.solvedBasicExerciseIds.length +
		counters.solvedIntermediateExerciseIds.length +
		counters.solvedAdvancedExerciseIds.length
	const bestMockExamScore = counters.completedMockExamScores.reduce(
		(best, item) => Math.max(best, item.scoreOutOf10),
		0
	)
	const isVerifiedTeacher =
		profile.accountRole === "teacher" &&
		profile.teacherVerificationStatus === "verified"

	const badges: ReadonlyArray<AchievementBadgeProgress> = [
		{
			badgeId: "backward-chain-initiate",
			title:
				locale === "en"
					? "Backward-Chain Initiate"
					: "Thông suốt Suy luận ngược",
			description:
				locale === "en"
					? "Complete a backward-chaining goal tree and solve at least 1 practice exercise."
					: "Hoàn thành ít nhất 1 cây suy luận ngược và giải đúng 1 bài tập thực hành.",
			unlocked:
				counters.completedBackwardTreeConceptIds.length >= 1 &&
				totalSolvedExercises >= 1,
			progressLabel: `${Math.min(1, counters.completedBackwardTreeConceptIds.length) + Math.min(1, totalSolvedExercises)}/2`
		},
		{
			badgeId: "counterfactual-thinker",
			title:
				locale === "en"
					? "Counterfactual What-If Thinker"
					: "Tư duy Phản biện What-If",
			description:
				locale === "en"
					? "Pass 3 counterfactual What-If Twists after solving exercises."
					: "Vượt qua 3 thử thách Đổi giả thiết (What-If) sau khi giải bài tập.",
			unlocked: counters.passedWhatIfTwistIds.length >= 3,
			progressLabel: `${Math.min(3, counters.passedWhatIfTwistIds.length)}/3`
		},
		{
			badgeId: "mistake-repair-champion",
			title:
				locale === "en"
					? "Mistake Repair Champion"
					: "Thợ săn Lỗ hổng Kiến thức",
			description:
				locale === "en"
					? "Repair at least 1 active knowledge gap in your Mistake Repair Queue."
					: "Khắc phục thành công ít nhất 1 lỗi sai trong Hàng đợi Sửa lỗi.",
			unlocked: counters.repairedMistakeIds.length >= 1,
			progressLabel: `${Math.min(1, counters.repairedMistakeIds.length)}/1`
		},
		{
			badgeId: "mock-exam-finisher",
			title:
				locale === "en" ? "Mock Exam Finisher" : "Chiến binh Phòng thi THPT",
			description:
				locale === "en"
					? "Complete a full timed mock exam with a score of 7.0 / 10 or higher."
					: "Hoàn thành đề thi thử THPT với điểm số từ 7,0 / 10 trở lên.",
			unlocked: bestMockExamScore >= 7,
			progressLabel: `${bestMockExamScore.toFixed(1)}/7.0`
		},
		{
			badgeId: "backward-hint-mentor",
			title:
				locale === "en"
					? "Backward-Hint Mentor"
					: "Người dẫn đường Suy luận",
			description:
				locale === "en"
					? "Post a Backward-Chaining Hint in the community that earns Helpful votes."
					: "Đăng gợi ý suy luận ngược trên Cộng đồng và nhận bình chọn Hữu ích.",
			unlocked:
				counters.backwardHintReplyCount >= 1 &&
				counters.helpfulVotesReceived >= 1,
			progressLabel: `${Math.min(1, counters.backwardHintReplyCount) + Math.min(1, counters.helpfulVotesReceived)}/2`
		},
		{
			badgeId: "approved-analogy-author",
			title:
				locale === "en"
					? "Approved Analogy Author"
					: "Kiến trúc sư Trực giác",
			description:
				locale === "en"
					? "Author an approved ELI5 analogy or receive a Verified Teacher endorsement."
					: "Có ẩn dụ ELI5 được duyệt vào bài học hoặc được Giáo viên Xác thực vinh danh.",
			unlocked:
				counters.approvedAnalogyCount >= 1 ||
				counters.teacherEndorsementsReceived >= 1,
			progressLabel: `${Math.min(1, counters.approvedAnalogyCount + counters.teacherEndorsementsReceived)}/1`
		},
		{
			badgeId: "verified-teacher",
			title:
				locale === "en" ? "Verified Educator ✓" : "Giáo viên Xác thực ✓",
			description:
				locale === "en"
					? "Official STEM Educator verified by Ahademy Admin review."
					: "Huy hiệu Giáo viên bộ môn chính thức đã được Quản trị viên xác thực hồ sơ.",
			unlocked: isVerifiedTeacher,
			progressLabel: isVerifiedTeacher
				? locale === "en"
					? "Verified ✓"
					: "Đã xác thực ✓"
				: profile.teacherVerificationStatus === "pending"
					? locale === "en"
						? "Pending Admin"
						: "Chờ Admin duyệt"
					: locale === "en"
						? "Educator Only"
						: "Dành cho Giáo viên"
		}
	]

	return {
		totalXp,
		selfStudyXp,
		examXp,
		communityXp,
		level: activeLevel.level,
		levelTitle: locale === "en" ? activeLevel.enTitle : activeLevel.viTitle,
		currentLevelFloorXp: activeLevel.minXp,
		nextLevelThresholdXp: activeLevel.nextXp,
		xpProgressPercent,
		badges,
		unlockedBadgeCount: badges.filter((b) => b.unlocked).length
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
