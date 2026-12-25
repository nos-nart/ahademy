import { type AuthUserActor, isActorCurrentlyBanned } from "@ahademy/auth"
import {
	CommunityAnalogyId,
	CommunityAnalogyNotFoundError,
	type CommunityAnalogyRecord,
	ConceptId,
	DuplicateVoteError,
	type ForumThread,
	LessonFeedbackId,
	type LessonFeedbackRecord,
	type LessonFeedbackSummary,
	ReplyId,
	ReplyNotFoundError,
	ThreadId,
	ThreadNotFoundError,
	type ThreadReply,
	UserBannedError,
	type UserId,
	validateMarkdownStemBlocks
} from "@ahademy/domain"
import { Clock, Effect, Layer } from "effect"
import {
	type CommunitySeedState,
	CommunityStore
} from "./community-store"

export const makeInMemoryCommunityStoreLayer = (
	seed: CommunitySeedState = {}
): Layer.Layer<CommunityStore> =>
	Layer.sync(CommunityStore, () => {
		const usersById = seed.sharedUsersMap ?? new Map<UserId, AuthUserActor>()
		for (const user of seed.users ?? []) {
			usersById.set(user.id, user)
		}
		const threadsById = seed.sharedThreadsMap ?? new Map<ThreadId, ForumThread>()
		for (const thread of seed.threads ?? []) {
			threadsById.set(thread.threadId, thread)
		}
		const repliesById = new Map<ReplyId, ThreadReply>(
			(seed.replies ?? []).map((r) => [r.replyId, r])
		)
		const analogiesById =
			seed.sharedAnalogiesMap ??
			new Map<CommunityAnalogyId, CommunityAnalogyRecord>()
		for (const analogy of seed.analogies ?? []) {
			analogiesById.set(analogy.analogyId, analogy)
		}
		const voteCompositeKeys = new Set<string>()
		const lessonHelpfulVotersByConcept = new Map<string, Set<UserId>>()
		const lessonFeedbackByConcept = new Map<ConceptId, Array<LessonFeedbackRecord>>()
		let maxSeededSeq = 0
		for (const rawId of [
			...threadsById.keys(),
			...repliesById.keys(),
			...analogiesById.keys()
		]) {
			const match = /^(?:thread|reply|analogy|lf)-(\d+)$/.exec(rawId)
			if (match !== null) {
				const parsed = Number.parseInt(match[1] ?? "0", 10)
				if (Number.isFinite(parsed) && parsed > maxSeededSeq) {
					maxSeededSeq = parsed
				}
			}
		}
		let nextSeq = maxSeededSeq + 1

		const isAuthorBanned = (userId: UserId): boolean => {
			const user = usersById.get(userId)
			return user !== undefined && isActorCurrentlyBanned(user)
		}

		const ensureNotBanned = Effect.fnUntraced(function*(userId: UserId) {
			const user = usersById.get(userId)
			if (user !== undefined && isActorCurrentlyBanned(user)) {
				return yield* new UserBannedError({
					userId,
					banReason: user.banReason ?? "Tài khoản đã bị khóa"
				})
			}
		})

		const countVisibleLessonHelpfulVotes = (conceptId: string): number => {
			const voters = lessonHelpfulVotersByConcept.get(conceptId)
			if (voters === undefined) {
				return 0
			}
			let visible = 0
			for (const voterId of voters) {
				if (!isAuthorBanned(voterId)) {
					visible += 1
				}
			}
			return visible
		}

		const buildVisibleLessonFeedbackSummary = (
			conceptId: ConceptId,
			items: ReadonlyArray<LessonFeedbackRecord>
		): LessonFeedbackSummary => {
			const visibleItems = items.filter((r) => !isAuthorBanned(r.userId))
			const helpfulCount = Math.max(
				countVisibleLessonHelpfulVotes(conceptId),
				visibleItems.filter((r) => r.isHelpful).length
			)
			const unhelpfulCount = visibleItems.filter((r) => !r.isHelpful).length
			return {
				conceptId,
				helpfulCount,
				unhelpfulCount,
				recentComments: visibleItems
					.filter((r) => r.commentMarkdown !== undefined)
					.slice(0, 10)
			}
		}

		return CommunityStore.of({
			listThreads: Effect.fn("CommunityStore.listThreads")(function*(filter) {
				return yield* Effect.sync(() => {
					const visibleThreads = Array.from(threadsById.values()).filter(
						(t) => {
							if (t.isHidden) return false
							if (isAuthorBanned(t.authorId)) return false
							if (
								filter?.category !== undefined &&
								t.category !== filter.category
							) {
								return false
							}
							if (
								filter?.conceptId !== undefined &&
								t.conceptId !== filter.conceptId
							) {
								return false
							}
							if (
								filter?.questionId !== undefined &&
								t.questionId !== filter.questionId
							) {
								return false
							}
							return true
						}
					)

					const allReplies = Array.from(repliesById.values())
					return visibleThreads.map((thread) => {
						const visibleReplies = allReplies.filter(
							(r) => r.threadId === thread.threadId && !isAuthorBanned(r.authorId)
						)
						return {
							thread:
								visibleReplies.length === thread.replyCount
									? thread
									: { ...thread, replyCount: visibleReplies.length },
							replies: visibleReplies
						}
					})
				})
			}),
			createThread: Effect.fn("CommunityStore.createThread")(function*(input) {
				yield* ensureNotBanned(input.authorId)
				yield* validateMarkdownStemBlocks(input.bodyMarkdown)
				yield* ensureNotBanned(input.authorId)
				const threadId = ThreadId.makeUnsafe(`thread-${nextSeq++}`)
				const created: ForumThread = {
					threadId,
					authorId: input.authorId,
					category: input.category,
					...(input.conceptId !== undefined
						? { conceptId: input.conceptId }
						: {}),
					...(input.questionId !== undefined
						? { questionId: input.questionId }
						: {}),
					title: input.title,
					bodyMarkdown: input.bodyMarkdown,
					replyCount: 0,
					isHidden: false,
					createdAtEpochMs: input.createdAtEpochMs
				}
				threadsById.set(threadId, created)
				return created
			}),
			replyToThread: Effect.fn("CommunityStore.replyToThread")(function*(
				input
			) {
				yield* ensureNotBanned(input.authorId)
				const existingThread = threadsById.get(input.threadId)
				if (
					!existingThread ||
					existingThread.isHidden ||
					isAuthorBanned(existingThread.authorId)
				) {
					return yield* new ThreadNotFoundError({ threadId: input.threadId })
				}
				yield* validateMarkdownStemBlocks(input.analogyMarkdown)
				yield* validateMarkdownStemBlocks(input.backwardHintMarkdown)
				yield* ensureNotBanned(input.authorId)
				const latestThread = threadsById.get(input.threadId)
				if (
					!latestThread ||
					latestThread.isHidden ||
					isAuthorBanned(latestThread.authorId)
				) {
					return yield* new ThreadNotFoundError({ threadId: input.threadId })
				}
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
					...latestThread,
					replyCount: latestThread.replyCount + 1
				})
				return reply
			}),
			listCommunityAnalogies: Effect.fn(
				"CommunityStore.listCommunityAnalogies"
			)(function*(conceptId) {
				return yield* Effect.sync(() =>
					Array.from(analogiesById.values()).filter(
						(a) =>
							a.conceptId === conceptId &&
							a.status === "approved" &&
							!isAuthorBanned(a.authorId)
					)
				)
			}),
			submitCommunityAnalogy: Effect.fn(
				"CommunityStore.submitCommunityAnalogy"
			)(function*(input) {
				yield* ensureNotBanned(input.authorId)
				yield* validateMarkdownStemBlocks(input.bodyMarkdown)
				yield* ensureNotBanned(input.authorId)
				const analogyId = CommunityAnalogyId.makeUnsafe(`analogy-${nextSeq++}`)
				const record: CommunityAnalogyRecord = {
					analogyId,
					conceptId: input.conceptId,
					authorId: input.authorId,
					title: input.title,
					bodyMarkdown: input.bodyMarkdown,
					helpfulCount: 0,
					status: "pending",
					createdAtEpochMs: input.createdAtEpochMs
				}
				analogiesById.set(analogyId, record)
				return record
			}),
			castHelpfulVote: Effect.fn("CommunityStore.castHelpfulVote")(function*(
				input
			) {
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
					if (!existingReply || isAuthorBanned(existingReply.authorId)) {
						return yield* new ReplyNotFoundError({
							replyId,
							message: `Thread reply ${replyId} was not found.`
						})
					}
					const parentThread = threadsById.get(existingReply.threadId)
					if (
						parentThread === undefined ||
						parentThread.isHidden ||
						isAuthorBanned(parentThread.authorId)
					) {
						return yield* new ThreadNotFoundError({
							threadId: existingReply.threadId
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

				if (input.targetType === "concept_lesson") {
					const conceptId = ConceptId.makeUnsafe(input.targetId)
					const voters =
						lessonHelpfulVotersByConcept.get(input.targetId) ?? new Set<UserId>()
					voters.add(input.voterId)
					lessonHelpfulVotersByConcept.set(input.targetId, voters)
					voteCompositeKeys.add(compositeKey)
					const existingFeedback = lessonFeedbackByConcept.get(conceptId) ?? []
					const priorForUser = existingFeedback.find(
						(r) => r.userId === input.voterId
					)
					if (priorForUser !== undefined && !priorForUser.isHelpful) {
						const { reason: _omittedReason, ...restPrior } = priorForUser
						lessonFeedbackByConcept.set(
							conceptId,
							existingFeedback.map((r) =>
								r.userId === input.voterId
									? { ...restPrior, isHelpful: true }
									: r
							)
						)
					}
					const updatedCount = countVisibleLessonHelpfulVotes(input.targetId)
					return {
						voterId: input.voterId,
						targetType: input.targetType,
						targetId: input.targetId,
						updatedHelpfulCount: updatedCount
					}
				}

				const analogyId = CommunityAnalogyId.makeUnsafe(input.targetId)
				const existingAnalogy = analogiesById.get(analogyId)
				if (
					!existingAnalogy ||
					existingAnalogy.status !== "approved" ||
					isAuthorBanned(existingAnalogy.authorId)
				) {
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
			getTopExplainersLeaderboard: Effect.fn(
				"CommunityStore.getTopExplainersLeaderboard"
			)(function*(limit = 20) {
				return yield* Effect.sync(() => {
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
						if (isAuthorBanned(reply.authorId)) {
							continue
						}
						const parentThread = threadsById.get(reply.threadId)
						if (
							parentThread === undefined ||
							parentThread.isHidden ||
							isAuthorBanned(parentThread.authorId)
						) {
							continue
						}
						const stats = ensureStats(reply.authorId)
						stats.replyCount += 1
						stats.totalHelpfulVotes += reply.helpfulCount
					}

					for (const analogy of analogiesById.values()) {
						if (
							analogy.status === "approved" &&
							!isAuthorBanned(analogy.authorId)
						) {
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

					const safeLimit = Number.isFinite(limit)
						? Math.max(0, Math.min(100, Math.trunc(limit)))
						: 20

					return sorted.slice(0, safeLimit).map(([userId, stats], idx) => ({
						rank: idx + 1,
						userId,
						totalHelpfulVotes: stats.totalHelpfulVotes,
						approvedAnalogyCount: stats.approvedAnalogyCount,
						replyCount: stats.replyCount
					}))
				})
			}),
			submitLessonFeedback: Effect.fn("CommunityStore.submitLessonFeedback")(
				function*(input) {
					yield* ensureNotBanned(input.userId)
					const trimmedComment = input.commentMarkdown?.trim()
					if (trimmedComment !== undefined && trimmedComment.length > 0) {
						yield* validateMarkdownStemBlocks(trimmedComment)
					}
					yield* ensureNotBanned(input.userId)
					const nowMs = yield* Clock.currentTimeMillis
					const record: LessonFeedbackRecord = {
						feedbackId: LessonFeedbackId.makeUnsafe(`lf-${nextSeq++}`),
						conceptId: input.conceptId,
						userId: input.userId,
						isHelpful: input.isHelpful,
						...(input.reason !== undefined ? { reason: input.reason } : {}),
						...(trimmedComment !== undefined && trimmedComment.length > 0
							? { commentMarkdown: trimmedComment }
							: {}),
						createdAtEpochMs: Number(nowMs)
					}
					const existing = lessonFeedbackByConcept.get(input.conceptId) ?? []
					const priorForUser = existing.find((r) => r.userId === input.userId)
					const withoutPrior = existing.filter((r) => r.userId !== input.userId)
					const updated = [record, ...withoutPrior]
					lessonFeedbackByConcept.set(input.conceptId, updated)
					const lessonVoteKey = `${input.userId}:concept_lesson:${input.conceptId}`
					if (input.isHelpful && !voteCompositeKeys.has(lessonVoteKey)) {
						const voters =
							lessonHelpfulVotersByConcept.get(input.conceptId) ??
							new Set<UserId>()
						voters.add(input.userId)
						lessonHelpfulVotersByConcept.set(input.conceptId, voters)
						voteCompositeKeys.add(lessonVoteKey)
					} else if (
						!input.isHelpful &&
						(priorForUser?.isHelpful === true ||
							voteCompositeKeys.has(lessonVoteKey))
					) {
						lessonHelpfulVotersByConcept.get(input.conceptId)?.delete(input.userId)
						voteCompositeKeys.delete(lessonVoteKey)
					}
					return buildVisibleLessonFeedbackSummary(input.conceptId, updated)
				}
			),
			getLessonFeedbackSummary: Effect.fn(
				"CommunityStore.getLessonFeedbackSummary"
			)(function*(conceptId) {
				return yield* Effect.sync(() => {
					const items = lessonFeedbackByConcept.get(conceptId) ?? []
					return buildVisibleLessonFeedbackSummary(conceptId, items)
				})
			})
		})
	})
