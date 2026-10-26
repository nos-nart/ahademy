import type { AuthUserActor } from "@ahademy/auth"
import {
	CommunityAnalogyId,
	CommunityAnalogyNotFoundError,
	type CommunityAnalogyRecord,
	CommunityRpcs,
	type ConceptId,
	DuplicateVoteError,
	type ForumThread,
	type HelpfulVoteResult,
	type HelpfulVoteTargetType,
	type InvalidStemBlockError,
	type QuestionId,
	ReplyId,
	type ThreadCategory,
	ThreadId,
	ThreadNotFoundError,
	type ThreadReply,
	type ThreadWithReplies,
	type TopExplainerEntry,
	UserBannedError,
	type UserId,
	validateMarkdownStemBlocks
} from "@ahademy/domain"
import { Context, Effect, Layer } from "effect"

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

export const makeInMemoryCommunityStoreLayer = (
	seed: CommunitySeedState = {}
): Layer.Layer<CommunityStore> => {
	const usersById = new Map<UserId, AuthUserActor>(
		(seed.users ?? []).map((u) => [u.id, u])
	)
	const threadsById = new Map<ThreadId, ForumThread>(
		(seed.threads ?? []).map((t) => [t.threadId, t])
	)
	const repliesById = new Map<ReplyId, ThreadReply>(
		(seed.replies ?? []).map((r) => [r.replyId, r])
	)
	const analogiesById = new Map<CommunityAnalogyId, CommunityAnalogyRecord>(
		(seed.analogies ?? []).map((a) => [a.analogyId, a])
	)
	const voteCompositeKeys = new Set<string>()
	let nextSeq = 1

	const ensureNotBanned = (userId: UserId): Effect.Effect<void, UserBannedError> => {
		const user = usersById.get(userId)
		if (user?.banned) {
			return Effect.fail(
				new UserBannedError({
					userId,
					banReason: user.banReason ?? "Tai khoan da bi khoa"
				})
			)
		}
		return Effect.void
	}

	return Layer.succeed(CommunityStore, {
		listThreads: (filter) =>
			Effect.sync(() => {
				const visibleThreads = Array.from(threadsById.values()).filter((t) => {
					if (t.isHidden) return false
					if (filter?.category !== undefined && t.category !== filter.category) {
						return false
					}
					if (filter?.conceptId !== undefined && t.conceptId !== filter.conceptId) {
						return false
					}
					if (
						filter?.questionId !== undefined &&
						t.questionId !== filter.questionId
					) {
						return false
					}
					return true
				})

				const allReplies = Array.from(repliesById.values())
				return visibleThreads.map((thread) => ({
					thread,
					replies: allReplies.filter((r) => r.threadId === thread.threadId)
				}))
			}),
		createThread: (input) =>
			Effect.gen(function*() {
				yield* ensureNotBanned(input.authorId)
				yield* validateMarkdownStemBlocks(input.bodyMarkdown)
				const threadId = ThreadId.makeUnsafe(`thread-${nextSeq++}`)
				const created: ForumThread = {
					threadId,
					authorId: input.authorId,
					category: input.category,
					...(input.conceptId !== undefined ? { conceptId: input.conceptId } : {}),
					...(input.questionId !== undefined ? { questionId: input.questionId } : {}),
					title: input.title,
					bodyMarkdown: input.bodyMarkdown,
					replyCount: 0,
					isHidden: false,
					createdAtEpochMs: input.createdAtEpochMs
				}
				threadsById.set(threadId, created)
				return created
			}),
		replyToThread: (input) =>
			Effect.gen(function*() {
				yield* ensureNotBanned(input.authorId)
				const existingThread = threadsById.get(input.threadId)
				if (!existingThread || existingThread.isHidden) {
					return yield* new ThreadNotFoundError({ threadId: input.threadId })
				}
				yield* validateMarkdownStemBlocks(input.analogyMarkdown)
				yield* validateMarkdownStemBlocks(input.backwardHintMarkdown)
				const replyId = ReplyId.makeUnsafe(`reply-${nextSeq++}`)
				const reply: ThreadReply = {
					replyId,
					threadId: input.threadId,
					authorId: input.authorId,
					analogyMarkdown: input.analogyMarkdown,
					backwardHintMarkdown: input.backwardHintMarkdown,
					helpfulCount: 0,
					createdAtEpochMs: input.createdAtEpochMs
				}
				repliesById.set(replyId, reply)
				threadsById.set(input.threadId, {
					...existingThread,
					replyCount: existingThread.replyCount + 1
				})
				return reply
			}),
		listCommunityAnalogies: (conceptId) =>
			Effect.sync(() =>
				Array.from(analogiesById.values()).filter(
					(a) => a.conceptId === conceptId && a.status === "approved"
				)
			),
		submitCommunityAnalogy: (input) =>
			Effect.gen(function*() {
				yield* ensureNotBanned(input.authorId)
				yield* validateMarkdownStemBlocks(input.bodyMarkdown)
				const analogyId = CommunityAnalogyId.makeUnsafe(`analogy-${nextSeq++}`)
				const record: CommunityAnalogyRecord = {
					analogyId,
					conceptId: input.conceptId,
					authorId: input.authorId,
					title: input.title,
					bodyMarkdown: input.bodyMarkdown,
					helpfulCount: 0,
					status: "approved",
					createdAtEpochMs: input.createdAtEpochMs
				}
				analogiesById.set(analogyId, record)
				return record
			}),
		castHelpfulVote: (input) =>
			Effect.gen(function*() {
				yield* ensureNotBanned(input.voterId)
				const compositeKey = `${input.voterId}:${input.targetType}:${input.targetId}`
				if (voteCompositeKeys.has(compositeKey)) {
					return yield* new DuplicateVoteError({
						voterId: input.voterId,
						targetType: input.targetType,
						targetId: input.targetId
					})
				}

				if (input.targetType === "thread_reply") {
					const replyId = ReplyId.makeUnsafe(input.targetId)
					const existingReply = repliesById.get(replyId)
					if (!existingReply) {
						return yield* new ThreadNotFoundError({
							threadId: ThreadId.makeUnsafe(input.targetId)
						})
					}
					const updatedCount = existingReply.helpfulCount + 1
					repliesById.set(replyId, {
						...existingReply,
						helpfulCount: updatedCount
					})
					voteCompositeKeys.add(compositeKey)
					return {
						voterId: input.voterId,
						targetType: input.targetType,
						targetId: input.targetId,
						updatedHelpfulCount: updatedCount
					}
				}

				const analogyId = CommunityAnalogyId.makeUnsafe(input.targetId)
				const existingAnalogy = analogiesById.get(analogyId)
				if (!existingAnalogy) {
					return yield* new CommunityAnalogyNotFoundError({ analogyId })
				}
				const updatedCount = existingAnalogy.helpfulCount + 1
				analogiesById.set(analogyId, {
					...existingAnalogy,
					helpfulCount: updatedCount
				})
				voteCompositeKeys.add(compositeKey)
				return {
					voterId: input.voterId,
					targetType: input.targetType,
					targetId: input.targetId,
					updatedHelpfulCount: updatedCount
				}
			}),
		getTopExplainersLeaderboard: (limit = 20) =>
			Effect.sync(() => {
				const statsByUser = new Map<
					UserId,
					{
						totalHelpfulVotes: number
						approvedAnalogyCount: number
						replyCount: number
					}
				>()

				const ensureStats = (userId: UserId) => {
					const existing = statsByUser.get(userId)
					if (existing !== undefined) {
						return existing
					}
					const fresh = {
						totalHelpfulVotes: 0,
						approvedAnalogyCount: 0,
						replyCount: 0
					}
					statsByUser.set(userId, fresh)
					return fresh
				}

				for (const reply of repliesById.values()) {
					const stats = ensureStats(reply.authorId)
					stats.replyCount += 1
					stats.totalHelpfulVotes += reply.helpfulCount
				}

				for (const analogy of analogiesById.values()) {
					if (analogy.status === "approved") {
						const stats = ensureStats(analogy.authorId)
						stats.approvedAnalogyCount += 1
						stats.totalHelpfulVotes += analogy.helpfulCount
					}
				}

				const sorted = Array.from(statsByUser.entries()).sort((a, b) => {
					if (b[1].totalHelpfulVotes !== a[1].totalHelpfulVotes) {
						return b[1].totalHelpfulVotes - a[1].totalHelpfulVotes
					}
					return (
						b[1].approvedAnalogyCount +
						b[1].replyCount -
						(a[1].approvedAnalogyCount + a[1].replyCount)
					)
				})

				return sorted.slice(0, limit).map(([userId, stats], idx) => ({
					rank: idx + 1,
					userId,
					totalHelpfulVotes: stats.totalHelpfulVotes,
					approvedAnalogyCount: stats.approvedAnalogyCount,
					replyCount: stats.replyCount
				}))
			})
	})
}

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
