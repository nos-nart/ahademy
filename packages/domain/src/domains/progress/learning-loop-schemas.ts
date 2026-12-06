import { Schema } from "effect"
import { type PracticeDifficulty, Subject } from "../../curriculum"
import { BackwardNodeId, ConceptId, UserId } from "../../ids"
import {
	ConceptMasteryRecord,
	LeaderboardEntry,
	StudentProgressSummary
} from "../../rpc/progress-rpcs"
import {
	type AvatarAccessoryId,
	type AvatarFrameId,
	createDefaultUserAcademicProfile,
	UserAcademicProfile
} from "../identity/academic-profile"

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

export const NonNegativeInt = Schema.Int.check(
	Schema.isGreaterThanOrEqualTo(0)
)
export type NonNegativeInt = typeof NonNegativeInt.Type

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
	failureCount: NonNegativeInt,
	status: StudentMistakeStatus,
	lastFailedAtEpochMs: Schema.Int,
	repairedAtEpochMs: Schema.optional(Schema.Int)
})
export type StudentMistakeItem = typeof StudentMistakeItem.Type

export const MockExamXpScoreRecord = Schema.Struct({
	examId: Schema.String,
	scoreOutOf10: Schema.Finite.check(
		Schema.isBetween({ minimum: 0, maximum: 10 })
	)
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
	examProposalPeerVotes: NonNegativeInt,
	askedQuestionConceptIds: Schema.Array(Schema.String),
	repliedThreadIds: Schema.Array(Schema.String),
	backwardHintReplyCount: NonNegativeInt,
	helpfulVotesReceived: NonNegativeInt,
	teacherEndorsementsReceived: NonNegativeInt,
	submittedAnalogyCount: NonNegativeInt,
	analogyUpvotesReceived: NonNegativeInt,
	approvedAnalogyCount: NonNegativeInt,
	approvedContentContributionCount: NonNegativeInt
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

export type AchievementBadgeCategory =
	| "reasoning"
	| "exam"
	| "community"
	| "educator"

export type AchievementBadgeTier = "bronze" | "silver" | "gold" | "diamond"

export interface AchievementBadgeProgress {
	readonly badgeId: AchievementBadgeId
	readonly title: string
	readonly description: string
	readonly unlocked: boolean
	readonly progressLabel: string
	readonly category: AchievementBadgeCategory
	readonly tier: AchievementBadgeTier
	readonly currentValue: number
	readonly targetValue: number
	readonly progressPercent: number
}

export type AvatarFrameRankTier =
	| "I"
	| "II"
	| "III"
	| "IV"
	| "V"
	| "VI"
	| "VII"
	| "educator"

export interface AvatarFrameOption {
	readonly frameId: AvatarFrameId
	readonly title: string
	readonly unlockRequirementLabel: string
	readonly unlocked: boolean
	readonly rankTier?: AvatarFrameRankTier | undefined
}

export interface AvatarAccessoryOption {
	readonly accessoryId: AvatarAccessoryId
	readonly title: string
	readonly unlockRequirementLabel: string
	readonly unlocked: boolean
}

export interface StudentGamificationState {
	readonly totalXp: number
	readonly selfStudyXp: number
	readonly examXp: number
	readonly communityXp: number
	readonly level: 1 | 2 | 3 | 4 | 5 | 6 | 7
	readonly levelTitle: string
	readonly currentLevelFloorXp: number
	readonly nextLevelThresholdXp: number | null
	readonly xpProgressPercent: number
	readonly badges: ReadonlyArray<AchievementBadgeProgress>
	readonly unlockedBadgeCount: number
	readonly avatarFrames: ReadonlyArray<AvatarFrameOption>
	readonly avatarAccessories: ReadonlyArray<AvatarAccessoryOption>
	readonly activeFrameId: AvatarFrameId
	readonly activeAccessoryId: AvatarAccessoryId
	readonly activePinnedBadgeId?: AchievementBadgeId | undefined
}

export const SpacedReviewCardState = Schema.Struct({
	cardId: Schema.NonEmptyString,
	conceptId: ConceptId,
	conceptTitle: Schema.String,
	subject: Subject,
	intervalDays: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
	easeFactor: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(1.3)),
	repetitions: NonNegativeInt,
	lapses: NonNegativeInt,
	lastReviewedAtEpochMs: Schema.Int,
	dueAtEpochMs: Schema.Int
})
export type SpacedReviewCardState = typeof SpacedReviewCardState.Type

export const StudentExamAttemptSummary = Schema.Struct({
	examId: Schema.String,
	attemptCount: NonNegativeInt,
	lastScoreOutOf10: Schema.Finite.check(
		Schema.isBetween({ minimum: 0, maximum: 10 })
	),
	lastRawScore: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
	lastMaxScore: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
	lastCorrectCount: NonNegativeInt,
	lastTotalQuestions: NonNegativeInt,
	bestScoreOutOf10: Schema.Finite.check(
		Schema.isBetween({ minimum: 0, maximum: 10 })
	),
	previousScoreOutOf10: Schema.optional(
		Schema.Finite.check(Schema.isBetween({ minimum: 0, maximum: 10 }))
	),
	previousBestScoreOutOf10: Schema.optional(
		Schema.Finite.check(Schema.isBetween({ minimum: 0, maximum: 10 }))
	),
	lastAttemptedAtEpochMs: Schema.Int
})
export type StudentExamAttemptSummary = typeof StudentExamAttemptSummary.Type

export const StudentLearningLoopState = Schema.Struct({
	summary: StudentProgressSummary,
	mastery: Schema.Array(ConceptMasteryRecord),
	leaderboard: Schema.Array(LeaderboardEntry),
	mistakeQueue: Schema.Array(StudentMistakeItem),
	profile: Schema.optional(UserAcademicProfile),
	xpCounters: Schema.optional(XpActivityCounterState),
	spacedReviews: Schema.optional(Schema.Array(SpacedReviewCardState)),
	examAttemptSummaries: Schema.optional(Schema.Array(StudentExamAttemptSummary))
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
	readonly isTreeComplete?: boolean | undefined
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
		xpCounters: createEmptyXpActivityCounterState(),
		spacedReviews: [],
		examAttemptSummaries: []
	}
}

export function ensureXpCounters(
	state: StudentLearningLoopState
): XpActivityCounterState {
	return state.xpCounters ?? createEmptyXpActivityCounterState()
}
