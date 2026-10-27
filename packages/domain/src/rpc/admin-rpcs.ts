import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	BackwardTree,
	ConceptPack,
	ConceptSummary,
	EducationStage,
	Subject
} from "../curriculum"
import {
	ForbiddenAdminError,
	InvalidBackwardGraphError,
	InvalidStemBlockError,
	UserBannedError
} from "../errors"
import { ConceptId, ExamId, QuestionId, ThreadId, UserId } from "../ids"

export const MultipleChoiceQuestion = Schema.Struct({
	_tag: Schema.Literal("MultipleChoiceQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	options: Schema.Tuple([
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString
	]),
	correctOptionIndex: Schema.Literals([0, 1, 2, 3]),
	explanationMarkdown: Schema.NonEmptyString,
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree)
})
export type MultipleChoiceQuestion = typeof MultipleChoiceQuestion.Type

export const TrueFalseClusterQuestion = Schema.Struct({
	_tag: Schema.Literal("TrueFalseClusterQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	statements: Schema.Tuple([
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean }),
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean }),
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean }),
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean })
	]),
	explanationMarkdown: Schema.NonEmptyString,
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree)
})
export type TrueFalseClusterQuestion = typeof TrueFalseClusterQuestion.Type

export const ShortResponseQuestion = Schema.Struct({
	_tag: Schema.Literal("ShortResponseQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	expectedNumericAnswer: Schema.Number,
	tolerance: Schema.Number,
	explanationMarkdown: Schema.NonEmptyString,
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree)
})
export type ShortResponseQuestion = typeof ShortResponseQuestion.Type

export const ExamQuestion = Schema.Union([
	MultipleChoiceQuestion,
	TrueFalseClusterQuestion,
	ShortResponseQuestion
])
export type ExamQuestion = typeof ExamQuestion.Type

export const MockExam = Schema.Struct({
	examId: ExamId,
	title: Schema.NonEmptyString,
	stage: EducationStage,
	gradeOrTrack: Schema.NonEmptyString,
	subject: Subject,
	durationSeconds: Schema.Int,
	questions: Schema.Array(ExamQuestion),
	version: Schema.Int,
	hasOfficialAnswerKey: Schema.optional(Schema.Boolean),
	pageImages: Schema.optional(Schema.Array(Schema.String))
})
export type MockExam = typeof MockExam.Type

export const MockExamSummary = Schema.Struct({
	examId: ExamId,
	title: Schema.NonEmptyString,
	stage: EducationStage,
	gradeOrTrack: Schema.NonEmptyString,
	subject: Subject,
	durationSeconds: Schema.Int,
	questionCount: Schema.Int,
	version: Schema.Int
})
export type MockExamSummary = typeof MockExamSummary.Type

export const CommunityPostRecord = Schema.Struct({
	threadId: ThreadId,
	authorId: UserId,
	title: Schema.NonEmptyString,
	bodyMarkdown: Schema.NonEmptyString,
	isHidden: Schema.Boolean
})
export type CommunityPostRecord = typeof CommunityPostRecord.Type

export const BanUserResult = Schema.Struct({
	userId: UserId,
	banned: Schema.Boolean,
	banReason: Schema.String,
	hiddenPostCount: Schema.Int
})
export type BanUserResult = typeof BanUserResult.Type

export const AdminAuthError = Schema.Union([
	ForbiddenAdminError,
	UserBannedError
])

export const UpsertConceptPackRpc = Rpc.make("UpsertConceptPack", {
	payload: {
		actorUserId: UserId,
		pack: ConceptPack
	},
	success: ConceptSummary,
	error: Schema.Union([
		ForbiddenAdminError,
		UserBannedError,
		InvalidBackwardGraphError,
		InvalidStemBlockError
	])
})

export const UpsertMockExamRpc = Rpc.make("UpsertMockExam", {
	payload: {
		actorUserId: UserId,
		exam: MockExam
	},
	success: MockExamSummary,
	error: Schema.Union([
		ForbiddenAdminError,
		UserBannedError,
		InvalidStemBlockError
	])
})

export const UpdateCommunityPostRpc = Rpc.make("UpdateCommunityPost", {
	payload: {
		actorUserId: UserId,
		threadId: ThreadId,
		title: Schema.NonEmptyString,
		bodyMarkdown: Schema.NonEmptyString,
		isHidden: Schema.Boolean
	},
	success: CommunityPostRecord,
	error: Schema.Union([
		ForbiddenAdminError,
		UserBannedError,
		InvalidStemBlockError
	])
})

export const BanUserAccountRpc = Rpc.make("BanUserAccount", {
	payload: {
		actorUserId: UserId,
		targetUserId: UserId,
		banReason: Schema.NonEmptyString,
		hideUserContributions: Schema.Boolean
	},
	success: BanUserResult,
	error: AdminAuthError
})

export const UnbanUserAccountRpc = Rpc.make("UnbanUserAccount", {
	payload: {
		actorUserId: UserId,
		targetUserId: UserId
	},
	success: BanUserResult,
	error: AdminAuthError
})

export const AdminRpcs = RpcGroup.make(
	UpsertConceptPackRpc,
	UpsertMockExamRpc,
	UpdateCommunityPostRpc,
	BanUserAccountRpc,
	UnbanUserAccountRpc
)
export type AdminRpcs = typeof AdminRpcs
