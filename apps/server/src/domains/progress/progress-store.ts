import {
	type ConceptMasteryRecord,
	type ExamId,
	type LeaderboardEntry,
	ProgressRpcs,
	type StudentProgressSummary,
	type UserId
} from "@ahademy/domain"
import { Context, Effect } from "effect"

export class ProgressStore extends Context.Service<
	ProgressStore,
	{
		readonly getStudentProgressSummary: (
			userId: UserId
		) => Effect.Effect<StudentProgressSummary>
		readonly listConceptMastery: (
			userId: UserId
		) => Effect.Effect<ReadonlyArray<ConceptMasteryRecord>>
		readonly getLeaderboard: (
			examId: ExamId
		) => Effect.Effect<ReadonlyArray<LeaderboardEntry>>
	}
>()("@ahademy/server/ProgressStore") {}

export const ProgressRpcHandlersLive = ProgressRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* ProgressStore
		return {
			GetStudentProgressSummary: ({ userId }) =>
				store.getStudentProgressSummary(userId),
			ListConceptMastery: ({ userId }) => store.listConceptMastery(userId),
			GetLeaderboard: ({ examId }) => store.getLeaderboard(examId)
		}
	})
)

export const ProgressRpcLive = ProgressRpcHandlersLive
