import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	CommunityAnalogyId,
	CommunityAnalogyRecord,
	CommunityRpcs,
	ConceptId,
	DuplicateVoteError,
	ForumThread,
	HelpfulVoteResult,
	InvalidStemBlockError,
	MissingByokApiKeyError,
	QuestionId,
	ReplyId,
	SubmitLessonFeedbackRpc,
	ThreadId,
	ThreadReply,
	TopExplainerEntry,
	UnauthorizedError,
	UserBannedError,
	UserId
} from "../src/index"

describe("CommunityRpcs and Phase 3 domain schemas", () => {
	it("registers all 9 community RPC procedures in CommunityRpcs", () => {
		expect(CommunityRpcs.requests.has("ListThreads")).toBe(true)
		expect(CommunityRpcs.requests.has("CreateThread")).toBe(true)
		expect(CommunityRpcs.requests.has("ReplyToThread")).toBe(true)
		expect(CommunityRpcs.requests.has("ListCommunityAnalogies")).toBe(true)
		expect(CommunityRpcs.requests.has("SubmitCommunityAnalogy")).toBe(true)
		expect(CommunityRpcs.requests.has("CastHelpfulVote")).toBe(true)
		expect(CommunityRpcs.requests.has("GetTopExplainersLeaderboard")).toBe(true)
		expect(CommunityRpcs.requests.has("SubmitLessonFeedback")).toBe(true)
		expect(CommunityRpcs.requests.has("GetLessonFeedbackSummary")).toBe(true)
	})

	it.effect("decodes ForumThread, ThreadReply, CommunityAnalogyRecord, HelpfulVoteResult, and TopExplainerEntry", () =>
		Effect.gen(function*() {
			const thread = yield* Schema.decodeUnknownEffect(ForumThread)({
				threadId: ThreadId.makeUnsafe("th-1"),
				authorId: UserId.makeUnsafe("u-1"),
				category: "concept_question",
				conceptId: ConceptId.makeUnsafe("phys-10-dong-hoc"),
				title: "Tai sao gia toc roi tu do khong phu thuoc khoi luong?",
				bodyMarkdown: "Em thay vat nang roi nhanh hon to giay.",
				replyCount: 1,
				isHidden: false,
				createdAtEpochMs: 1_700_000_000_000
			})
			expect(thread.category).toBe("concept_question")

			const reply = yield* Schema.decodeUnknownEffect(ThreadReply)({
				replyId: ReplyId.makeUnsafe("rep-1"),
				threadId: ThreadId.makeUnsafe("th-1"),
				authorId: UserId.makeUnsafe("u-2"),
				analogyMarkdown: "Nhu hai vien bi cung tha trong ong hut chan khong.",
				backwardHintMarkdown: "Xet $F_{hd} = m \\cdot g \\Rightarrow a = F_{hd} / m = g$.",
				helpfulCount: 3,
				createdAtEpochMs: 1_700_000_010_000
			})
			expect(reply.helpfulCount).toBe(3)

			const analogy = yield* Schema.decodeUnknownEffect(CommunityAnalogyRecord)({
				analogyId: CommunityAnalogyId.makeUnsafe("ana-1"),
				conceptId: ConceptId.makeUnsafe("phys-10-dong-hoc"),
				authorId: UserId.makeUnsafe("u-2"),
				title: "Ong chan khong Newton",
				bodyMarkdown: "Khi hut het khong khi, long vu va vien bi cham day cung luc.",
				helpfulCount: 5,
				status: "approved",
				createdAtEpochMs: 1_700_000_020_000
			})
			expect(analogy.status).toBe("approved")

			const vote = yield* Schema.decodeUnknownEffect(HelpfulVoteResult)({
				voterId: UserId.makeUnsafe("u-1"),
				targetType: "thread_reply",
				targetId: "rep-1",
				updatedHelpfulCount: 4
			})
			expect(vote.updatedHelpfulCount).toBe(4)

			const explainer = yield* Schema.decodeUnknownEffect(TopExplainerEntry)({
				rank: 1,
				userId: UserId.makeUnsafe("u-2"),
				totalHelpfulVotes: 8,
				approvedAnalogyCount: 1,
				replyCount: 1
			})
			expect(explainer.rank).toBe(1)

			const dupErr = new DuplicateVoteError({
				voterId: UserId.makeUnsafe("u-1"),
				targetType: "thread_reply",
				targetId: "rep-1"
			})
			expect(dupErr._tag).toBe("DuplicateVoteError")

			const keyErr = new MissingByokApiKeyError({
				message: "Vui long nhap Gemini API key"
			})
			expect(keyErr._tag).toBe("MissingByokApiKeyError")

			const qId = QuestionId.makeUnsafe("q-1")
			expect(String(qId)).toBe("q-1")
		})
	)

	it.effect("includes InvalidStemBlockError alongside UnauthorizedError and UserBannedError in SubmitLessonFeedbackRpc error schema", () =>
		Effect.gen(function*() {
			const decodeError = Schema.decodeUnknownEffect(
				SubmitLessonFeedbackRpc.errorSchema
			)

			const stemErr = yield* decodeError(
				new InvalidStemBlockError({
					language: "math-3d",
					reason: "Invalid math-3d preset"
				})
			)
			expect(stemErr._tag).toBe("InvalidStemBlockError")

			const unauthErr = yield* decodeError(
				new UnauthorizedError({
					message: "Login required"
				})
			)
			expect(unauthErr._tag).toBe("UnauthorizedError")

			const bannedErr = yield* decodeError(
				new UserBannedError({
					userId: UserId.makeUnsafe("u-banned"),
					banReason: "Spam"
				})
			)
			expect(bannedErr._tag).toBe("UserBannedError")
		})
	)
})
