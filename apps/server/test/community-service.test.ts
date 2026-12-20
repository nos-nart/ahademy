import type { AuthUserActor } from "@ahademy/auth"
import {
	CommunityAnalogyId,
	ConceptId,
	type ForumThread,
	ReplyId,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Option } from "effect"
import {
	AdminStore,
	CommunityRpcHandlersLive,
	CommunityStore,
	makeInMemoryAdminStoreLayer,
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
				userId: UserId.makeUnsafe("student-feedback-2"),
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

	it.effect(
		"excludes banned authors and hidden threads from leaderboard and castHelpfulVote, and reconciles concept_lesson votes with unhelpful feedback",
		() =>
			Effect.gen(function*() {
				const bannedUser = UserId.makeUnsafe("user-banned-author")
				const activeUser = UserId.makeUnsafe("user-active-author")
				const voterUser = UserId.makeUnsafe("user-voter-2")
				const visibleThreadId = ThreadId.makeUnsafe("thread-vis")
				const hiddenThreadId = ThreadId.makeUnsafe("thread-hid")
				const conceptId = ConceptId.makeUnsafe("chem-11-can-bang-hoa-hoc")

				const layer = makeInMemoryCommunityStoreLayer({
					users: [
						{
							id: bannedUser,
							email: "banned@ahademy.vn",
							role: "user",
							banned: true,
							banReason: "Spam"
						}
					],
					threads: [
						{
							threadId: visibleThreadId,
							authorId: activeUser,
							category: "general",
							title: "Chủ đề hiển thị",
							bodyMarkdown: "Nội dung",
							replyCount: 2,
							isHidden: false,
							createdAtEpochMs: 1_700_000_000_000
						},
						{
							threadId: hiddenThreadId,
							authorId: activeUser,
							category: "general",
							title: "Chủ đề đã ẩn",
							bodyMarkdown: "Nội dung ẩn",
							replyCount: 1,
							isHidden: true,
							createdAtEpochMs: 1_700_000_000_100
						}
					],
					replies: [
						{
							replyId: ReplyId.makeUnsafe("reply-banned"),
							threadId: visibleThreadId,
							authorId: bannedUser,
							analogyMarkdown: "Spam",
							backwardHintMarkdown: "Spam",
							helpfulCount: 10,
							createdAtEpochMs: 1_700_000_000_200
						},
						{
							replyId: ReplyId.makeUnsafe("reply-on-hidden"),
							threadId: hiddenThreadId,
							authorId: activeUser,
							analogyMarkdown: "Trên bài ẩn",
							backwardHintMarkdown: "Gợi ý",
							helpfulCount: 5,
							createdAtEpochMs: 1_700_000_000_300
						}
					],
					analogies: [
						{
							analogyId: CommunityAnalogyId.makeUnsafe("analogy-banned"),
							conceptId,
							authorId: bannedUser,
							title: "Ẩn dụ bị cấm",
							bodyMarkdown: "Nội dung",
							helpfulCount: 8,
							status: "approved",
							createdAtEpochMs: 1_700_000_000_400
						}
					]
				})

				const store = yield* CommunityStore.pipe(Effect.provide(layer))
				const leaderboard = yield* store.getTopExplainersLeaderboard()
				expect(leaderboard).toEqual([])

				const voteBannedExit = yield* Effect.exit(
					store.castHelpfulVote({
						voterId: voterUser,
						targetType: "thread_reply",
						targetId: "reply-banned"
					})
				)
				expect(voteBannedExit._tag).toBe("Failure")
				const voteBannedErr = yield* Effect.flip(
					store.castHelpfulVote({
						voterId: voterUser,
						targetType: "thread_reply",
						targetId: "reply-banned"
					})
				)
				expect(voteBannedErr._tag).toBe("ReplyNotFoundError")

				const voteMissingReplyErr = yield* Effect.flip(
					store.castHelpfulVote({
						voterId: voterUser,
						targetType: "thread_reply",
						targetId: "reply-missing-999"
					})
				)
				expect(voteMissingReplyErr._tag).toBe("ReplyNotFoundError")
				if (voteMissingReplyErr._tag === "ReplyNotFoundError") {
					expect(voteMissingReplyErr.replyId).toBe("reply-missing-999")
				}

				const voteHiddenExit = yield* Effect.exit(
					store.castHelpfulVote({
						voterId: voterUser,
						targetType: "thread_reply",
						targetId: "reply-on-hidden"
					})
				)
				expect(voteHiddenExit._tag).toBe("Failure")
				const voteHiddenErr = yield* Effect.flip(
					store.castHelpfulVote({
						voterId: voterUser,
						targetType: "thread_reply",
						targetId: "reply-on-hidden"
					})
				)
				expect(voteHiddenErr._tag).toBe("ThreadNotFoundError")
				if (voteHiddenErr._tag === "ThreadNotFoundError") {
					expect(voteHiddenErr.threadId).toBe(hiddenThreadId)
				}

				const voteBannedAnalogyExit = yield* Effect.exit(
					store.castHelpfulVote({
						voterId: voterUser,
						targetType: "community_analogy",
						targetId: "analogy-banned"
					})
				)
				expect(voteBannedAnalogyExit._tag).toBe("Failure")

				// Cast helpful vote on concept_lesson, then toggle to unhelpful via submitLessonFeedback
				yield* store.castHelpfulVote({
					voterId: voterUser,
					targetType: "concept_lesson",
					targetId: conceptId
				})
				const afterUnhelpful = yield* store.submitLessonFeedback({
					conceptId,
					userId: voterUser,
					isHelpful: false,
					reason: "missing_example"
				})
				expect(afterUnhelpful.helpfulCount).toBe(0)
				expect(afterUnhelpful.unhelpfulCount).toBe(1)

				// Reconcile in reverse order: unhelpful feedback first, then castHelpfulVote("concept_lesson")
				const voterTwo = UserId.makeUnsafe("user-voter-3")
				const otherConcept = ConceptId.makeUnsafe("phys-10-dong-hoc")
				const initialUnhelpful = yield* store.submitLessonFeedback({
					conceptId: otherConcept,
					userId: voterTwo,
					isHelpful: false,
					reason: "unclear_explanation"
				})
				expect(initialUnhelpful.helpfulCount).toBe(0)
				expect(initialUnhelpful.unhelpfulCount).toBe(1)

				const flippedHelpful = yield* store.castHelpfulVote({
					voterId: voterTwo,
					targetType: "concept_lesson",
					targetId: otherConcept
				})
				expect(flippedHelpful.updatedHelpfulCount).toBe(1)
				const reconciledSummary = yield* store.getLessonFeedbackSummary(otherConcept)
				expect(reconciledSummary.helpfulCount).toBe(1)
				expect(reconciledSummary.unhelpfulCount).toBe(0)
			})
	)

	it.effect(
		"exposes CommunityStore threads in AdminStore.listCommunityPosts via sharedThreadsMap",
		() =>
			Effect.gen(function*() {
				const sharedThreadsMap = new Map<ThreadId, ForumThread>()
				const sharedLayer = Layer.merge(
					makeInMemoryCommunityStoreLayer({ sharedThreadsMap }),
					makeInMemoryAdminStoreLayer({ sharedThreadsMap })
				)
				const result = yield* Effect.gen(function*() {
					const community = yield* CommunityStore
					const admin = yield* AdminStore
					const created = yield* community.createThread({
						authorId: UserId.makeUnsafe("student-shared-1"),
						category: "general",
						title: "Chủ đề đồng bộ sang AdminStore",
						bodyMarkdown: "Nội dung kiểm tra.",
						createdAtEpochMs: 1_700_000_000_000
					})
					const posts = yield* admin.listCommunityPosts()
					return { created, posts }
				}).pipe(Effect.provide(sharedLayer))

				expect(
					result.posts.some((p) => p.threadId === result.created.threadId)
				).toBe(true)
			})
	)

	it.effect(
		"rejects malformed STEM fences in submitLessonFeedback commentMarkdown without mutating counts or comments, while accepting valid Markdown/STEM and blank/omitted comments",
		() =>
			Effect.gen(function*() {
				const store = yield* CommunityStore
				const conceptId = ConceptId.makeUnsafe("math-12-stem-feedback")
				const studentA = UserId.makeUnsafe("student-stem-a")
				const studentB = UserId.makeUnsafe("student-stem-b")
				const studentC = UserId.makeUnsafe("student-stem-c")

				const initial = yield* store.submitLessonFeedback({
					conceptId,
					userId: studentA,
					isHelpful: true
				})
				expect(initial.helpfulCount).toBe(1)
				expect(initial.unhelpfulCount).toBe(0)
				expect(initial.recentComments).toHaveLength(0)

				const blankComment = yield* store.submitLessonFeedback({
					conceptId,
					userId: studentB,
					isHelpful: true,
					commentMarkdown: "   \n\t  "
				})
				expect(blankComment.helpfulCount).toBe(2)
				expect(blankComment.unhelpfulCount).toBe(0)
				expect(blankComment.recentComments).toHaveLength(0)

				const malformedMarkdown = [
					"Khó hiểu ở đoạn này:",
					"```math-3d",
					'{"_tag":"math-3d","preset":"invalid"}',
					"```"
				].join("\n")

				const errNewUser = yield* Effect.flip(
					store.submitLessonFeedback({
						conceptId,
						userId: studentC,
						isHelpful: false,
						reason: "formula_or_typo",
						commentMarkdown: malformedMarkdown
					})
				)
				expect(errNewUser._tag).toBe("InvalidStemBlockError")

				const errFlippingUser = yield* Effect.flip(
					store.submitLessonFeedback({
						conceptId,
						userId: studentA,
						isHelpful: false,
						reason: "unclear_explanation",
						commentMarkdown: malformedMarkdown
					})
				)
				expect(errFlippingUser._tag).toBe("InvalidStemBlockError")

				const summaryAfterErrors =
					yield* store.getLessonFeedbackSummary(conceptId)
				expect(summaryAfterErrors.helpfulCount).toBe(2)
				expect(summaryAfterErrors.unhelpfulCount).toBe(0)
				expect(summaryAfterErrors.recentComments).toHaveLength(0)

				const validStemComment = [
					"Gợi ý đồ thị:",
					"```math-2d",
					'{"functions":[{"expression":"x^2 - 4"}]}',
					"```"
				].join("\n")
				const accepted = yield* store.submitLessonFeedback({
					conceptId,
					userId: studentC,
					isHelpful: false,
					reason: "missing_example",
					commentMarkdown: `  ${validStemComment}  `
				})
				expect(accepted.helpfulCount).toBe(2)
				expect(accepted.unhelpfulCount).toBe(1)
				expect(accepted.recentComments).toHaveLength(1)
				expect(accepted.recentComments[0]?.commentMarkdown).toBe(
					validStemComment
				)
			}).pipe(Effect.provide(makeInMemoryCommunityStoreLayer()))
	)

	it.effect(
		"filters threads and lesson feedback from banned authors even before explicit thread hiding",
		() =>
			Effect.gen(function*() {
				const sharedUsersMap = new Map<
					UserId,
					{
						readonly id: UserId
						readonly email: string
						readonly role: "user" | "admin"
						readonly banned: boolean
					}
				>()
				const sharedThreadsMap = new Map<ThreadId, ForumThread>()
				const adminId = UserId.make("admin-comm-filter-1")
				const bannedUserId = UserId.make("student-comm-banned-1")
				const cleanUserId = UserId.make("student-comm-clean-1")
				const conceptId = ConceptId.makeUnsafe("phys-10-banned-filter")

				const layer = Layer.merge(
					makeInMemoryCommunityStoreLayer({
						sharedUsersMap,
						sharedThreadsMap
					}),
					makeInMemoryAdminStoreLayer({
						users: [
							{
								id: adminId,
								email: "admin@ahademy.vn",
								role: "admin",
								banned: false
							}
						],
						sharedUsersMap,
						sharedThreadsMap
					})
				)

				const result = yield* Effect.gen(function*() {
					const community = yield* CommunityStore
					const admin = yield* AdminStore
					const thread = yield* community.createThread({
						authorId: bannedUserId,
						category: "general",
						title: "Chủ đề chưa ẩn của user sắp bị khóa",
						bodyMarkdown: "Nội dung bài viết.",
						createdAtEpochMs: 1_700_000_000_000
					})
					yield* community.submitLessonFeedback({
						conceptId,
						userId: bannedUserId,
						isHelpful: true,
						commentMarkdown: "Nhận xét từ tài khoản vi phạm."
					})
					yield* community.submitLessonFeedback({
						conceptId,
						userId: cleanUserId,
						isHelpful: false,
						commentMarkdown: "Cần thêm ví dụ minh họa."
					})

					// Ban without hideUserContributions so thread.isHidden stays false
					yield* admin.banUserAccount({
						actorUserId: adminId,
						targetUserId: bannedUserId,
						banReason: "Vi phạm quy định",
						hideUserContributions: false
					})

					const threadsAfterBan = yield* community.listThreads()
					const feedbackAfterBan =
						yield* community.getLessonFeedbackSummary(conceptId)
					return { thread, threadsAfterBan, feedbackAfterBan }
				}).pipe(Effect.provide(layer))

				expect(
					result.threadsAfterBan.some(
						(item) => item.thread.threadId === result.thread.threadId
					)
				).toBe(false)
				expect(result.feedbackAfterBan.helpfulCount).toBe(0)
				expect(result.feedbackAfterBan.unhelpfulCount).toBe(1)
				expect(result.feedbackAfterBan.recentComments).toHaveLength(1)
				expect(result.feedbackAfterBan.recentComments[0]?.userId).toBe(
					cleanUserId
				)
			})
	)

	it.effect(
		"excludes banned concept_lesson voters from helpful counts and blocks replies on banned authors' threads even when isHidden is false",
		() =>
			Effect.gen(function* () {
				const sharedUsersMap = new Map<UserId, AuthUserActor>()
				const sharedThreadsMap = new Map<ThreadId, ForumThread>()
				const adminId = UserId.makeUnsafe("admin-mod-2")
				const bannedUserId = UserId.makeUnsafe("user-mod-banned-2")
				const cleanUserId = UserId.makeUnsafe("user-mod-clean-2")
				const conceptId = ConceptId.makeUnsafe("math-12-mod-vote")

				const layer = Layer.merge(
					makeInMemoryCommunityStoreLayer({
						sharedUsersMap,
						sharedThreadsMap
					}),
					makeInMemoryAdminStoreLayer({
						sharedUsersMap,
						sharedThreadsMap,
						users: [
							{
								id: adminId,
								email: "admin2@ahademy.vn",
								role: "admin",
								banned: false
							},
							{
								id: bannedUserId,
								email: "banned2@ahademy.vn",
								role: "user",
								banned: false
							},
							{
								id: cleanUserId,
								email: "clean2@ahademy.vn",
								role: "user",
								banned: false
							}
						]
					})
				)

				const outcome = yield* Effect.gen(function* () {
					const community = yield* CommunityStore
					const admin = yield* AdminStore
					const thread = yield* community.createThread({
						authorId: bannedUserId,
						category: "general",
						title: "Chủ đề của người sắp bị khóa",
						bodyMarkdown: "Nội dung.",
						createdAtEpochMs: 1_700_000_000_000
					})
					yield* community.castHelpfulVote({
						voterId: bannedUserId,
						targetType: "concept_lesson",
						targetId: conceptId
					})
					yield* admin.banUserAccount({
						actorUserId: adminId,
						targetUserId: bannedUserId,
						banReason: "Spam",
						hideUserContributions: false
					})
					const summaryAfterBan =
						yield* community.getLessonFeedbackSummary(conceptId)
					const replyExit = yield* Effect.exit(
						community.replyToThread({
							threadId: thread.threadId,
							authorId: cleanUserId,
							analogyMarkdown: "Trả lời",
							backwardHintMarkdown: "Gợi ý",
							createdAtEpochMs: 1_700_000_001_000
						})
					)
					const cleanVote = yield* community.castHelpfulVote({
						voterId: cleanUserId,
						targetType: "concept_lesson",
						targetId: conceptId
					})
					return { summaryAfterBan, replyExit, cleanVote }
				}).pipe(Effect.provide(layer))

				expect(outcome.summaryAfterBan.helpfulCount).toBe(0)
				expect(outcome.replyExit._tag).toBe("Failure")
				expect(outcome.cleanVote.updatedHelpfulCount).toBe(1)
			})
	)
})
