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
import {
	requireVerifiedRpcUserActor,
	RpcSessionAuth
} from "../admin/current-auth-actor"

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
		const sessionAuth = yield* RpcSessionAuth
		return {
			GetStudentProgressSummary: (_payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.getStudentProgressSummary(actor.id)
				}),
			ListConceptMastery: (_payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.listConceptMastery(actor.id)
				}),
			GetLeaderboard: ({ examId }) => store.getLeaderboard(examId),
			ListStudioCustomFlashcards: ({ conceptId }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.listStudioCustomFlashcards(actor.id, conceptId)
				}),
			UpsertStudioCustomFlashcard: (card, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.upsertStudioCustomFlashcard({
						...card,
						userId: actor.id
					})
				}),
			DeleteStudioCustomFlashcard: ({ cardId }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.deleteStudioCustomFlashcard(actor.id, cardId)
				}),
			RecordStudioQuizAttempt: (record, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.recordStudioQuizAttempt({
						...record,
						userId: actor.id
					})
				}),
			ListStudioQuizAttempts: ({ conceptId }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.listStudioQuizAttempts(actor.id, conceptId)
				})
		}
	})
)

export const ProgressRpcLive = ProgressRpcHandlersLive
