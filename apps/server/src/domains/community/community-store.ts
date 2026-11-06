import type { AuthUserActor } from "@ahademy/auth"
import {
	type CommunityAnalogyNotFoundError,
	type CommunityAnalogyRecord,
	CommunityRpcs,
	type ConceptId,
	type DuplicateVoteError,
	type ForumThread,
	type HelpfulVoteResult,
	type HelpfulVoteTargetType,
	type InvalidStemBlockError,
	type QuestionId,
	type ThreadCategory,
	type ThreadId,
	type ThreadNotFoundError,
	type ThreadReply,
	type ThreadWithReplies,
	type TopExplainerEntry,
	type UserBannedError,
	type UserId
} from "@ahademy/domain"
import { Context, Effect } from "effect"

export interface CommunitySeedState {
	readonly users?: ReadonlyArray<AuthUserActor> | undefined
	readonly threads?: ReadonlyArray<ForumThread> | undefined
	readonly replies?: ReadonlyArray<ThreadReply> | undefined
	readonly analogies?: ReadonlyArray<CommunityAnalogyRecord> | undefined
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
			| CommunityAnalogyNotFoundError
		>
		readonly getTopExplainersLeaderboard: (
			limit?: number | undefined
		) => Effect.Effect<ReadonlyArray<TopExplainerEntry>>
	}
>()("@ahademy/server/CommunityStore") {}

export const CommunityRpcHandlersLive = CommunityRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* CommunityStore
		return {
			ListThreads: (filter) => store.listThreads(filter),
			CreateThread: (payload) => store.createThread(payload),
			ReplyToThread: (payload) => store.replyToThread(payload),
			ListCommunityAnalogies: ({ conceptId }) =>
				store.listCommunityAnalogies(conceptId),
			SubmitCommunityAnalogy: (payload) => store.submitCommunityAnalogy(payload),
			CastHelpfulVote: (payload) => store.castHelpfulVote(payload),
			GetTopExplainersLeaderboard: ({ limit }) =>
				store.getTopExplainersLeaderboard(limit)
		}
	})
)

export const CommunityRpcLive = CommunityRpcHandlersLive
