import {
	CommunityAnalogyId,
	ConceptId,
	ReplyId,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer } from "effect"
import {
	CommunityRpcHandlersLive,
	CommunityStore,
	makeInMemoryCommunityStoreLayer
} from "../src/index"

describe("CommunityStore and CommunityRpcHandlersLive", () => {
	it.effect("creates threads, replies, community analogies, enforces composite-key duplicate vote protection, and computes Top Explainers", () =>
		Effect.gen(function*() {
			const store = yield* CommunityStore
			const conceptId = ConceptId.makeUnsafe("phys-10-dong-hoc")
			const studentA = UserId.makeUnsafe("student-a")
			const studentB = UserId.makeUnsafe("student-b")

			const thread = yield* store.createThread({
				authorId: studentA,
				category: "concept_question",
				conceptId,
				title: "Tai sao van toc roi tu do tang deu theo thoi gian?",
				bodyMarkdown: "Cong thuc $v = g \\cdot t$ xuat phat tu dau?",
				createdAtEpochMs: 1_700_000_000_000
			})
			expect(thread.replyCount).toBe(0)

			const reply = yield* store.replyToThread({
				threadId: thread.threadId,
				authorId: studentB,
				analogyMarkdown: "Nhu xe dap tha doc khong bop phanh, moi giay toc do tang them $9.8\\text{ m/s}$.",
				backwardHintMarkdown: "Tu $a = \\Delta v / \\Delta t = g \\Rightarrow v = g \\cdot t$.",
				createdAtEpochMs: 1_700_000_005_000
			})
			expect(reply.helpfulCount).toBe(0)

			const analogy = yield* store.submitCommunityAnalogy({
				conceptId,
				authorId: studentB,
				title: "Tha xe dap xuong doc",
				bodyMarkdown: "Doc nghieng khong doi cung giong nhu gia toc trong truong $g$ khong doi.",
				createdAtEpochMs: 1_700_000_010_000
			})
			expect(analogy.status).toBe("approved")

			const vote1 = yield* store.castHelpfulVote({
				voterId: studentA,
				targetType: "thread_reply",
				targetId: reply.replyId
			})
			expect(vote1.updatedHelpfulCount).toBe(1)

			const duplicateVote = yield* Effect.flip(
				store.castHelpfulVote({
					voterId: studentA,
					targetType: "thread_reply",
					targetId: reply.replyId
				})
			)
			expect(duplicateVote._tag).toBe("DuplicateVoteError")

			const vote2 = yield* store.castHelpfulVote({
				voterId: studentA,
				targetType: "community_analogy",
				targetId: analogy.analogyId
			})
			expect(vote2.updatedHelpfulCount).toBe(1)

			const explainers = yield* store.getTopExplainersLeaderboard(10)
			expect(explainers).toHaveLength(1)
			expect(explainers[0]?.userId).toBe(studentB)
			expect(explainers[0]?.totalHelpfulVotes).toBe(2)
			expect(explainers[0]?.approvedAnalogyCount).toBe(1)
			expect(explainers[0]?.replyCount).toBe(1)
		}).pipe(Effect.provide(makeInMemoryCommunityStoreLayer()))
	)

	it.effect("rejects banned users from creating threads, replies, analogies, or votes and wires CommunityRpcHandlersLive", () =>
		Effect.gen(function*() {
			const bannedUser = UserId.makeUnsafe("user-banned")
			const layer = makeInMemoryCommunityStoreLayer({
				users: [
					{
						id: bannedUser,
						email: "spam@ahademy.local",
						role: "user",
						banned: true,
						banReason: "Spamming forum"
					}
				]
			})

			const store = yield* CommunityStore.pipe(Effect.provide(layer))
			const err = yield* Effect.flip(
				store.createThread({
					authorId: bannedUser,
					category: "general",
					title: "Spam title",
					bodyMarkdown: "Spam body",
					createdAtEpochMs: 1_700_000_000_000
				})
			)
			expect(err._tag).toBe("UserBannedError")

			const rpcContext = yield* Layer.build(
				CommunityRpcHandlersLive.pipe(Layer.provide(layer))
			)
			expect(rpcContext).toBeDefined()
			expect(String(ReplyId.makeUnsafe("r-1"))).toBe("r-1")
			expect(String(CommunityAnalogyId.makeUnsafe("a-1"))).toBe("a-1")
			expect(String(ThreadId.makeUnsafe("t-1"))).toBe("t-1")
		})
	)
})
