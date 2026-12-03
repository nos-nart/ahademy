import type { AuthUserActor } from "@ahademy/auth"
import {
	type CommunityAnalogyId,
	type CommunityAnalogyNotFoundError,
	type CommunityAnalogyRecord,
	CommunityRpcs,
	type ConceptId,
	type DuplicateVoteError,
	type ForumThread,
	type HelpfulVoteResult,
	type HelpfulVoteTargetType,
	type InvalidStemBlockError,
	type LessonFeedbackReason,
	type LessonFeedbackSummary,
	type QuestionId,
	ReplyId,
	type ThreadCategory,
	type ThreadId,
	type ThreadNotFoundError,
	type ThreadReply,
	type ThreadWithReplies,
	type TopExplainerEntry,
	type UserBannedError,
	type UserId
} from "@ahademy/domain"
import { Context, Effect, Schema } from "effect"
import {
	requireVerifiedRpcUserActor,
	RpcSessionAuth
} from "../admin/current-auth-actor"

export class ReplyNotFoundError extends Schema.TaggedError<ReplyNotFoundError>()(
	"ReplyNotFoundError",
	{
		replyId: ReplyId,
		message: Schema.String
	}
) {}

export interface CommunitySeedState {
	readonly users?: ReadonlyArray<AuthUserActor> | undefined
	readonly sharedUsersMap?: Map<UserId, AuthUserActor> | undefined
	readonly threads?: ReadonlyArray<ForumThread> | undefined
	readonly sharedThreadsMap?: Map<ThreadId, ForumThread> | undefined
	readonly replies?: ReadonlyArray<ThreadReply> | undefined
	readonly analogies?: ReadonlyArray<CommunityAnalogyRecord> | undefined
	readonly sharedAnalogiesMap?:
		| Map<CommunityAnalogyId, CommunityAnalogyRecord>
		| undefined
}

export class CommunityStore extends Context.Service<
	CommunityStore,
	{
		readonly listThreads: (filter?: {
			readonly category?: ThreadCategory | undefined
			readonly conceptId?: ConceptId | undefined
			readonly questionId?: QuestionId | undefined
		}) => Effect.Effect<ReadonlyArray<ThreadWithReplies>>
		readonly createThread: (input: {
			readonly authorId: UserId
			readonly category: ThreadCategory
			readonly conceptId?: ConceptId | undefined
			readonly questionId?: QuestionId | undefined
			readonly title: string
			readonly bodyMarkdown: string
			readonly createdAtEpochMs: number
		}) => Effect.Effect<ForumThread, UserBannedError | InvalidStemBlockError>
		readonly replyToThread: (input: {
			readonly threadId: ThreadId
			readonly authorId: UserId
			readonly analogyMarkdown: string
			readonly backwardHintMarkdown: string
			readonly createdAtEpochMs: number
		}) => Effect.Effect<
			ThreadReply,
			UserBannedError | ThreadNotFoundError | InvalidStemBlockError
		>
		readonly listCommunityAnalogies: (
			conceptId: ConceptId
		) => Effect.Effect<ReadonlyArray<CommunityAnalogyRecord>>
		readonly submitCommunityAnalogy: (input: {
			readonly conceptId: ConceptId
			readonly authorId: UserId
			readonly title: string
			readonly bodyMarkdown: string
			readonly createdAtEpochMs: number
		}) => Effect.Effect<
			CommunityAnalogyRecord,
			UserBannedError | InvalidStemBlockError
		>
		readonly castHelpfulVote: (input: {
			readonly voterId: UserId
			readonly targetType: HelpfulVoteTargetType
			readonly targetId: string
		}) => Effect.Effect<
			HelpfulVoteResult,
			| UserBannedError
			| DuplicateVoteError
			| ThreadNotFoundError
			| ReplyNotFoundError
			| CommunityAnalogyNotFoundError
		>
		readonly getTopExplainersLeaderboard: (
			limit?: number | undefined
		) => Effect.Effect<ReadonlyArray<TopExplainerEntry>>
		readonly submitLessonFeedback: (input: {
			readonly conceptId: ConceptId
			readonly userId: UserId
			readonly isHelpful: boolean
			readonly reason?: LessonFeedbackReason | undefined
			readonly commentMarkdown?: string | undefined
		}) => Effect.Effect<
			LessonFeedbackSummary,
			UserBannedError | InvalidStemBlockError
		>
		readonly getLessonFeedbackSummary: (
			conceptId: ConceptId
		) => Effect.Effect<LessonFeedbackSummary>
	}
>()("@ahademy/server/CommunityStore") {}

export const CommunityRpcHandlersLive = CommunityRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* CommunityStore
		const sessionAuth = yield* RpcSessionAuth
		return {
			ListThreads: (filter) => store.listThreads(filter),
			CreateThread: (payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.createThread({
						...payload,
						authorId: actor.id
					})
				}),
			ReplyToThread: (payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.replyToThread({
						...payload,
						authorId: actor.id
					})
				}),
			ListCommunityAnalogies: ({ conceptId }) =>
				store.listCommunityAnalogies(conceptId),
			SubmitCommunityAnalogy: (payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.submitCommunityAnalogy({
						...payload,
						authorId: actor.id
					})
				}),
			CastHelpfulVote: (payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store
						.castHelpfulVote({
							...payload,
							voterId: actor.id
						})
						.pipe(
							Effect.catchTag("ReplyNotFoundError", (err) => Effect.die(err))
						)
				}),
			GetTopExplainersLeaderboard: ({ limit }) =>
				store.getTopExplainersLeaderboard(limit),
			SubmitLessonFeedback: (payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.submitLessonFeedback({
						...payload,
						userId: actor.id
					})
				}),
			GetLessonFeedbackSummary: ({ conceptId }) =>
				store.getLessonFeedbackSummary(conceptId)
		}
	})
)
