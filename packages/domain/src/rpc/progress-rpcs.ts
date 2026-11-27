import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import { UnauthorizedError, UserBannedError } from "../errors"
import { BackwardNodeId, ConceptId, ExamId, UserId } from "../ids"
import { StudioCustomFlashcard, StudioQuizAttemptRecord } from "../study-studio"

export const ProgressAuthError = Schema.Union([
	UnauthorizedError,
	UserBannedError
])

export const ConceptMasteryRecord = Schema.Struct({
	userId: UserId,
	conceptId: ConceptId,
	attemptsCount: Schema.Int,
	correctCount: Schema.Int,
	lastFailedNodeId: Schema.UndefinedOr(BackwardNodeId),
	updatedAtEpochMs: Schema.Int
})
export type ConceptMasteryRecord = typeof ConceptMasteryRecord.Type

export const StudentProgressSummary = Schema.Struct({
	userId: UserId,
	completedExamCount: Schema.Int,
	averageScore: Schema.Number,
	masteredConceptCount: Schema.Int,
	needsReviewConceptIds: Schema.Array(ConceptId)
})
export type StudentProgressSummary = typeof StudentProgressSummary.Type

export const LeaderboardEntry = Schema.Struct({
	rank: Schema.Int,
	userId: UserId,
	examId: ExamId,
	bestScore: Schema.Number,
	durationSecondsUsed: Schema.Int
})
export type LeaderboardEntry = typeof LeaderboardEntry.Type

export const GetStudentProgressSummaryRpc = Rpc.make(
	"GetStudentProgressSummary",
	{
		payload: {
			userId: UserId
		},
		success: StudentProgressSummary,
		error: ProgressAuthError
	}
)

export const ListConceptMasteryRpc = Rpc.make("ListConceptMastery", {
	payload: {
		userId: UserId
	},
	success: Schema.Array(ConceptMasteryRecord),
	error: ProgressAuthError
})

export const GetLeaderboardRpc = Rpc.make("GetLeaderboard", {
	payload: {
		examId: ExamId
	},
	success: Schema.Array(LeaderboardEntry)
})

export const ListStudioCustomFlashcardsRpc = Rpc.make(
	"ListStudioCustomFlashcards",
	{
		payload: {
			userId: UserId,
			conceptId: Schema.optional(ConceptId)
		},
		success: Schema.Array(StudioCustomFlashcard),
		error: ProgressAuthError
	}
)

export const UpsertStudioCustomFlashcardRpc = Rpc.make(
	"UpsertStudioCustomFlashcard",
	{
		payload: StudioCustomFlashcard,
		success: StudioCustomFlashcard,
		error: ProgressAuthError
	}
)

export const DeleteStudioCustomFlashcardRpc = Rpc.make(
	"DeleteStudioCustomFlashcard",
	{
		payload: {
			userId: UserId,
			cardId: Schema.NonEmptyString
		},
		success: Schema.Struct({
			deleted: Schema.Boolean
		}),
		error: ProgressAuthError
	}
)

export const RecordStudioQuizAttemptRpc = Rpc.make(
	"RecordStudioQuizAttempt",
	{
		payload: StudioQuizAttemptRecord,
		success: StudioQuizAttemptRecord,
		error: ProgressAuthError
	}
)

export const ListStudioQuizAttemptsRpc = Rpc.make(
	"ListStudioQuizAttempts",
	{
		payload: {
			userId: UserId,
			conceptId: Schema.optional(ConceptId)
		},
		success: Schema.Array(StudioQuizAttemptRecord),
		error: ProgressAuthError
	}
)

export const ProgressRpcs = RpcGroup.make(
	GetStudentProgressSummaryRpc,
	ListConceptMasteryRpc,
	GetLeaderboardRpc,
	ListStudioCustomFlashcardsRpc,
	UpsertStudioCustomFlashcardRpc,
	DeleteStudioCustomFlashcardRpc,
	RecordStudioQuizAttemptRpc,
	ListStudioQuizAttemptsRpc
)
export type ProgressRpcs = typeof ProgressRpcs
