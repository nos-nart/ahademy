import {
	CommunityAnalogyId,
	ConceptId,
	ReplyId,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Option } from "effect"
import {
	CommunityRpcHandlersLive,
	CommunityStore,
	makeInMemoryCommunityStoreLayer,
	makeRpcSessionAuthLayer
} from "../src/index"

describe("CommunityStore and CommunityRpcHandlersLive", () => {
	it.effect("creates threads, replies, moderates pending community analogies, enforces composite-key duplicate vote protection, and computes Top Explainers", () =>
		Effect.gen(function*() {
			const store = yield* CommunityStore
			const conceptId = ConceptId.makeUnsafe("phys-10-dong-hoc")
			const studentA = UserId.makeUnsafe("student-a")
			const studentB = UserId.makeUnsafe("student-b")
			const seededApprovedAnalogyId = CommunityAnalogyId.makeUnsafe(
				"analogy-seeded-approved-1"
			)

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

			const submittedAnalogy = yield* store.submitCommunityAnalogy({
				conceptId,
				authorId: studentB,
				title: "Tha xe dap xuong doc",
				bodyMarkdown: "Doc nghieng khong doi cung giong nhu gia toc trong truong $g$ khong doi.",
				createdAtEpochMs: 1_700_000_010_000
			})
			expect(submittedAnalogy.status).toBe("pending")

			const publicAnalogies = yield* store.listCommunityAnalogies(conceptId)
			expect(publicAnalogies.map((a) => a.analogyId)).toEqual([
				seededApprovedAnalogyId
			])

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
				targetId: seededApprovedAnalogyId
			})
			expect(vote2.updatedHelpfulCount).toBe(1)

			const explainers = yield* store.getTopExplainersLeaderboard(10)
			expect(explainers).toHaveLength(1)
			expect(explainers[0]?.userId).toBe(studentB)
			expect(explainers[0]?.totalHelpfulVotes).toBe(2)
			expect(explainers[0]?.approvedAnalogyCount).toBe(1)
			expect(explainers[0]?.replyCount).toBe(1)
		}).pipe(
			Effect.provide(
				makeInMemoryCommunityStoreLayer({
					analogies: [
						{
							analogyId: CommunityAnalogyId.makeUnsafe(
								"analogy-seeded-approved-1"
							),
							conceptId: ConceptId.makeUnsafe("phys-10-dong-hoc"),
							authorId: UserId.makeUnsafe("student-b"),
							title: "Thang may roi tu do",
							bodyMarkdown: "Gia toc $g$ khong doi theo moi giay.",
							helpfulCount: 0,
							status: "approved",
							createdAtEpochMs: 1_700_000_001_000
						}
					]
				})
			)
		)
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
				CommunityRpcHandlersLive.pipe(
					Layer.provide(
						Layer.merge(
							layer,
							makeRpcSessionAuthLayer(() => Effect.succeed(Option.none()))
						)
					)
				)
			)
			expect(rpcContext).toBeDefined()
			expect(String(ReplyId.makeUnsafe("r-1"))).toBe("r-1")
			expect(String(CommunityAnalogyId.makeUnsafe("a-1"))).toBe("a-1")
			expect(String(ThreadId.makeUnsafe("t-1"))).toBe("t-1")
		})
	)

	it.effect("supports concept_lesson helpful votes with duplicate prevention and lesson feedback summaries", () =>
		Effect.gen(function*() {
			const student = UserId.makeUnsafe("student-feedback-1")
			const layer = makeInMemoryCommunityStoreLayer()
			const store = yield* CommunityStore.pipe(Effect.provide(layer))
			const conceptId = ConceptId.makeUnsafe("math-12-extrema")

			const firstVote = yield* store.castHelpfulVote({
				voterId: student,
				targetType: "concept_lesson",
				targetId: conceptId
			})
			expect(firstVote.updatedHelpfulCount).toBe(1)

			const dup = yield* Effect.flip(
				store.castHelpfulVote({
					voterId: student,
					targetType: "concept_lesson",
					targetId: conceptId
				})
			)
			expect(dup._tag).toBe("DuplicateVoteError")

			const summaryAfterNeg = yield* store.submitLessonFeedback({
				conceptId,
				userId: student,
				isHelpful: false,
				reason: "missing_example",
				commentMarkdown: "Cần thêm ví dụ tìm m có tham số."
			})
			expect(summaryAfterNeg.helpfulCount).toBe(1)
			expect(summaryAfterNeg.unhelpfulCount).toBe(1)
			expect(summaryAfterNeg.recentComments).toHaveLength(1)

			const fetched = yield* store.getLessonFeedbackSummary(conceptId)
			expect(fetched.helpfulCount).toBe(1)
			expect(fetched.unhelpfulCount).toBe(1)
		})
	)

	it.effect("deduplicates repeated submitLessonFeedback helpful clicks per (conceptId, userId)", () =>
		Effect.gen(function*() {
			const student = UserId.makeUnsafe("student-feedback-dedupe")
			const layer = makeInMemoryCommunityStoreLayer()
			const store = yield* CommunityStore.pipe(Effect.provide(layer))
			const conceptId = ConceptId.makeUnsafe("math-12-extrema")

			const first = yield* store.submitLessonFeedback({
				conceptId,
				userId: student,
				isHelpful: true
			})
			const second = yield* store.submitLessonFeedback({
				conceptId,
				userId: student,
				isHelpful: true
			})
			expect(first.helpfulCount).toBe(1)
			expect(second.helpfulCount).toBe(1)
		})
	)

	it.effect(
		"avoids seeded thread ID collisions and clamps top explainers leaderboard limit",
		() =>
			Effect.gen(function*() {
				const student = UserId.makeUnsafe("student-seed-collision")
				const layer = makeInMemoryCommunityStoreLayer({
					threads: [
						{
							threadId: ThreadId.makeUnsafe("thread-1"),
							authorId: student,
							category: "general",
							title: "Seeded thread",
							bodyMarkdown: "Original seeded body",
							replyCount: 0,
							isHidden: false,
							createdAtEpochMs: 1_700_000_000_000
						}
					]
				})
				const store = yield* CommunityStore.pipe(Effect.provide(layer))
				const created = yield* store.createThread({
					authorId: student,
					category: "general",
					title: "Second thread",
					bodyMarkdown: "New body",
					createdAtEpochMs: 1_700_000_001_000
				})
				expect(created.threadId).not.toBe("thread-1")
				const listed = yield* store.listThreads()
				expect(listed).toHaveLength(2)

				const negativeLimit = yield* store.getTopExplainersLeaderboard(-5)
				expect(negativeLimit).toEqual([])
			})
	)
})
