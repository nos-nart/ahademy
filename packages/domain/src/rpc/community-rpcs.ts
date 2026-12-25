import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	CommunityAnalogyNotFoundError,
	DuplicateVoteError,
	InvalidStemBlockError,
	ReplyNotFoundError,
	ThreadNotFoundError,
	UnauthorizedError,
	UserBannedError
} from "../errors"
import {
	CommunityAnalogyId,
	ConceptId,
	LessonFeedbackId,
	QuestionId,
	ReplyId,
	ThreadId,
	UserId
} from "../ids"

export const ThreadCategory = Schema.Literals([
	"concept_question",
	"exam_question",
	"general"
])
export type ThreadCategory = typeof ThreadCategory.Type

export const ForumThread = Schema.Struct({
	threadId: ThreadId,
	authorId: UserId,
	category: ThreadCategory,
	conceptId: Schema.optional(ConceptId),
	questionId: Schema.optional(QuestionId),
	title: Schema.NonEmptyString,
	bodyMarkdown: Schema.NonEmptyString,
	replyCount: Schema.Int,
	isHidden: Schema.Boolean,
	createdAtEpochMs: Schema.Int
})
export type ForumThread = typeof ForumThread.Type

export const ThreadReply = Schema.Struct({
	replyId: ReplyId,
	threadId: ThreadId,
	authorId: UserId,
	analogyMarkdown: Schema.NonEmptyString,
	backwardHintMarkdown: Schema.NonEmptyString,
	helpfulCount: Schema.Int,
	createdAtEpochMs: Schema.Int
})
export type ThreadReply = typeof ThreadReply.Type

export const ThreadWithReplies = Schema.Struct({
	thread: ForumThread,
	replies: Schema.Array(ThreadReply)
})
export type ThreadWithReplies = typeof ThreadWithReplies.Type

export const CommunityAnalogyStatus = Schema.Literals([
	"pending",
	"approved",
	"hidden"
])
export type CommunityAnalogyStatus = typeof CommunityAnalogyStatus.Type

export const CommunityAnalogyRecord = Schema.Struct({
	analogyId: CommunityAnalogyId,
	conceptId: ConceptId,
	authorId: UserId,
	title: Schema.NonEmptyString,
	bodyMarkdown: Schema.NonEmptyString,
	helpfulCount: Schema.Int,
	status: CommunityAnalogyStatus,
	createdAtEpochMs: Schema.Int
})
export type CommunityAnalogyRecord = typeof CommunityAnalogyRecord.Type

export const HelpfulVoteTargetType = Schema.Literals([
	"thread_reply",
	"community_analogy",
	"concept_lesson"
])
export type HelpfulVoteTargetType = typeof HelpfulVoteTargetType.Type

export const LessonFeedbackReason = Schema.Literals([
	"unclear_explanation",
	"formula_or_typo",
	"missing_example",
	"hard_difficulty_jump",
	"other"
])
export type LessonFeedbackReason = typeof LessonFeedbackReason.Type

export const LessonFeedbackRecord = Schema.Struct({
	feedbackId: LessonFeedbackId,
	conceptId: ConceptId,
	userId: UserId,
	isHelpful: Schema.Boolean,
	reason: Schema.optional(LessonFeedbackReason),
	commentMarkdown: Schema.optional(Schema.String),
	createdAtEpochMs: Schema.Int
})
export type LessonFeedbackRecord = typeof LessonFeedbackRecord.Type

export const LessonFeedbackSummary = Schema.Struct({
	conceptId: ConceptId,
	helpfulCount: Schema.Int,
	unhelpfulCount: Schema.Int,
	recentComments: Schema.Array(LessonFeedbackRecord)
})
export type LessonFeedbackSummary = typeof LessonFeedbackSummary.Type

export const HelpfulVoteResult = Schema.Struct({
	voterId: UserId,
	targetType: HelpfulVoteTargetType,
	targetId: Schema.NonEmptyString,
	updatedHelpfulCount: Schema.Int
})
export type HelpfulVoteResult = typeof HelpfulVoteResult.Type

export const TopExplainerEntry = Schema.Struct({
	rank: Schema.Int,
	userId: UserId,
	totalHelpfulVotes: Schema.Int,
	approvedAnalogyCount: Schema.Int,
	replyCount: Schema.Int
})
export type TopExplainerEntry = typeof TopExplainerEntry.Type

export const ListThreadsRpc = Rpc.make("ListThreads", {
	payload: {
		category: Schema.optional(ThreadCategory),
		conceptId: Schema.optional(ConceptId),
		questionId: Schema.optional(QuestionId)
	},
	success: Schema.Array(ThreadWithReplies)
})

export const CreateThreadRpc = Rpc.make("CreateThread", {
	payload: {
		authorId: UserId,
		category: ThreadCategory,
		conceptId: Schema.optional(ConceptId),
		questionId: Schema.optional(QuestionId),
		title: Schema.NonEmptyString,
		bodyMarkdown: Schema.NonEmptyString,
		createdAtEpochMs: Schema.Int
	},
	success: ForumThread,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		InvalidStemBlockError
	])
})

export const ReplyToThreadRpc = Rpc.make("ReplyToThread", {
	payload: {
		threadId: ThreadId,
		authorId: UserId,
		analogyMarkdown: Schema.NonEmptyString,
		backwardHintMarkdown: Schema.NonEmptyString,
		createdAtEpochMs: Schema.Int
	},
	success: ThreadReply,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		ThreadNotFoundError,
		InvalidStemBlockError
	])
})

export const ListCommunityAnalogiesRpc = Rpc.make("ListCommunityAnalogies", {
	payload: {
		conceptId: ConceptId
	},
	success: Schema.Array(CommunityAnalogyRecord)
})

export const SubmitCommunityAnalogyRpc = Rpc.make("SubmitCommunityAnalogy", {
	payload: {
		conceptId: ConceptId,
		authorId: UserId,
		title: Schema.NonEmptyString,
		bodyMarkdown: Schema.NonEmptyString,
		createdAtEpochMs: Schema.Int
	},
	success: CommunityAnalogyRecord,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		InvalidStemBlockError
	])
})

export const CastHelpfulVoteRpc = Rpc.make("CastHelpfulVote", {
	payload: {
		voterId: UserId,
		targetType: HelpfulVoteTargetType,
		targetId: Schema.NonEmptyString
	},
	success: HelpfulVoteResult,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		DuplicateVoteError,
		ThreadNotFoundError,
		ReplyNotFoundError,
		CommunityAnalogyNotFoundError
	])
})

export const GetTopExplainersLeaderboardRpc = Rpc.make(
	"GetTopExplainersLeaderboard",
	{
		payload: {
			limit: Schema.optional(Schema.Int)
		},
		success: Schema.Array(TopExplainerEntry)
	}
)

export const SubmitLessonFeedbackRpc = Rpc.make("SubmitLessonFeedback", {
	payload: {
		conceptId: ConceptId,
		isHelpful: Schema.Boolean,
		reason: Schema.optional(LessonFeedbackReason),
		commentMarkdown: Schema.optional(Schema.String)
	},
	success: LessonFeedbackSummary,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		InvalidStemBlockError
	])
})

export const GetLessonFeedbackSummaryRpc = Rpc.make(
	"GetLessonFeedbackSummary",
	{
		payload: {
			conceptId: ConceptId
		},
		success: LessonFeedbackSummary
	}
)

export const CommunityRpcs = RpcGroup.make(
	ListThreadsRpc,
	CreateThreadRpc,
	ReplyToThreadRpc,
	ListCommunityAnalogiesRpc,
	SubmitCommunityAnalogyRpc,
	CastHelpfulVoteRpc,
	GetTopExplainersLeaderboardRpc,
	SubmitLessonFeedbackRpc,
	GetLessonFeedbackSummaryRpc
)
export type CommunityRpcs = typeof CommunityRpcs
