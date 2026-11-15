import {
	type ConceptId,
	type ConceptMasteryRecord,
	type ExamId,
	type LeaderboardEntry,
	ProgressRpcs,
	type StudentProgressSummary,
	type StudioCustomFlashcard,
	type StudioQuizAttemptRecord,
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
		readonly listStudioCustomFlashcards: (
			userId: UserId,
			conceptId?: ConceptId | undefined
		) => Effect.Effect<ReadonlyArray<StudioCustomFlashcard>>
		readonly upsertStudioCustomFlashcard: (
			card: StudioCustomFlashcard
		) => Effect.Effect<StudioCustomFlashcard>
		readonly deleteStudioCustomFlashcard: (
			userId: UserId,
			cardId: string
		) => Effect.Effect<{ readonly deleted: boolean }>
		readonly recordStudioQuizAttempt: (
			record: StudioQuizAttemptRecord
		) => Effect.Effect<StudioQuizAttemptRecord>
		readonly listStudioQuizAttempts: (
			userId: UserId,
			conceptId?: ConceptId | undefined
		) => Effect.Effect<ReadonlyArray<StudioQuizAttemptRecord>>
	}
>()("@ahademy/server/ProgressStore") {}

export const ProgressRpcHandlersLive = ProgressRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* ProgressStore
		return {
			GetStudentProgressSummary: ({ userId }) =>
				store.getStudentProgressSummary(userId),
			ListConceptMastery: ({ userId }) => store.listConceptMastery(userId),
			GetLeaderboard: ({ examId }) => store.getLeaderboard(examId),
			ListStudioCustomFlashcards: ({ userId, conceptId }) =>
				store.listStudioCustomFlashcards(userId, conceptId),
			UpsertStudioCustomFlashcard: (card) =>
				store.upsertStudioCustomFlashcard(card),
			DeleteStudioCustomFlashcard: ({ userId, cardId }) =>
				store.deleteStudioCustomFlashcard(userId, cardId),
			RecordStudioQuizAttempt: (record) =>
				store.recordStudioQuizAttempt(record),
			ListStudioQuizAttempts: ({ userId, conceptId }) =>
				store.listStudioQuizAttempts(userId, conceptId)
		}
	})
)

export const ProgressRpcLive = ProgressRpcHandlersLive
