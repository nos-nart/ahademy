import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	ConceptPack,
	ConceptSummary,
	EducationStage,
	ExamQuestion,
	MultipleChoiceQuestion,
	ShortResponseQuestion,
	Subject,
	TrueFalseClusterQuestion
} from "../curriculum"
import {
	ForbiddenAdminError,
	InvalidBackwardGraphError,
	InvalidStemBlockError,
	UnauthorizedError,
	UserBannedError
} from "../errors"
import { ConceptId, ExamId, ThreadId, UserId } from "../ids"

export {
	ExamQuestion,
	MultipleChoiceQuestion,
	ShortResponseQuestion,
	TrueFalseClusterQuestion
}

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

export const DeleteConceptPackResult = Schema.Struct({
	conceptId: ConceptId,
	deleted: Schema.Boolean
})
export type DeleteConceptPackResult = typeof DeleteConceptPackResult.Type

export const TeacherVerificationStatus = Schema.Literals([
	"none",
	"pending",
	"verified",
	"rejected"
])
export type TeacherVerificationStatus = typeof TeacherVerificationStatus.Type

export const TeacherVerificationDecision = Schema.Literals([
	"verified",
	"rejected"
])
export type TeacherVerificationDecision =
	typeof TeacherVerificationDecision.Type

export const TeacherVerificationRequestRecord = Schema.Struct({
	userId: UserId,
	displayName: Schema.NonEmptyString,
	email: Schema.NonEmptyString,
	schoolName: Schema.NonEmptyString,
	focusSubjects: Schema.Array(Subject),
	credentialNote: Schema.NonEmptyString,
	status: TeacherVerificationStatus,
	submittedAtEpochMs: Schema.Int,
	reviewedByAdminId: Schema.optional(UserId),
	reviewedAtEpochMs: Schema.optional(Schema.Int),
	reviewNote: Schema.optional(Schema.String)
})
export type TeacherVerificationRequestRecord =
	typeof TeacherVerificationRequestRecord.Type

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

export const DeleteConceptPackRpc = Rpc.make("DeleteConceptPack", {
	payload: {
		actorUserId: UserId,
		conceptId: ConceptId
	},
	success: DeleteConceptPackResult,
	error: AdminAuthError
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
		hideUserContributions: Schema.Boolean,
		banExpiresInSeconds: Schema.optional(
			Schema.Finite.check(Schema.isGreaterThan(0))
		)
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

export const RequestTeacherVerificationRpc = Rpc.make(
	"RequestTeacherVerification",
	{
		payload: {
			userId: UserId,
			displayName: Schema.NonEmptyString,
			email: Schema.NonEmptyString,
			schoolName: Schema.NonEmptyString,
			focusSubjects: Schema.Array(Subject),
			credentialNote: Schema.NonEmptyString,
			submittedAtEpochMs: Schema.Int
		},
		success: TeacherVerificationRequestRecord,
		error: Schema.Union([UnauthorizedError, UserBannedError])
	}
)

export const ReviewTeacherVerificationRpc = Rpc.make(
	"ReviewTeacherVerification",
	{
		payload: {
			actorUserId: UserId,
			targetUserId: UserId,
			decision: TeacherVerificationDecision,
			reviewNote: Schema.optional(Schema.String),
			reviewedAtEpochMs: Schema.Int
		},
		success: TeacherVerificationRequestRecord,
		error: AdminAuthError
	}
)

export const ListTeacherVerificationRequestsRpc = Rpc.make(
	"ListTeacherVerificationRequests",
	{
		payload: {
			actorUserId: UserId
		},
		success: Schema.Array(TeacherVerificationRequestRecord),
		error: AdminAuthError
	}
)

export const AdminRpcs = RpcGroup.make(
	UpsertConceptPackRpc,
	DeleteConceptPackRpc,
	UpsertMockExamRpc,
	UpdateCommunityPostRpc,
	BanUserAccountRpc,
	UnbanUserAccountRpc,
	RequestTeacherVerificationRpc,
	ReviewTeacherVerificationRpc,
	ListTeacherVerificationRequestsRpc
)
export type AdminRpcs = typeof AdminRpcs
