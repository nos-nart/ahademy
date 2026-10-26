import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import { BackwardNodeId, ConceptId, ExamId, UserId } from "../ids"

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
		success: StudentProgressSummary
	}
)

export const ListConceptMasteryRpc = Rpc.make("ListConceptMastery", {
	payload: {
		userId: UserId
	},
	success: Schema.Array(ConceptMasteryRecord)
})

export const GetLeaderboardRpc = Rpc.make("GetLeaderboard", {
	payload: {
		examId: ExamId
	},
	success: Schema.Array(LeaderboardEntry)
})

export const ProgressRpcs = RpcGroup.make(
	GetStudentProgressSummaryRpc,
	ListConceptMasteryRpc,
	GetLeaderboardRpc
)
export type ProgressRpcs = typeof ProgressRpcs
