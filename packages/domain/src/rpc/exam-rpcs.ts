import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import { EducationStage, Subject } from "../curriculum"
import {
	ExamAlreadySubmittedError,
	ExamAttemptNotFoundError,
	ExamNotFoundError,
	ExamTimeExpiredError,
	UnauthorizedError,
	UserBannedError
} from "../errors"
import { ExamQuestionAnswer, ExamScoreSummary } from "../exam-scoring"
import { ExamAttemptId, ExamId, QuestionId, UserId } from "../ids"
import { MockExam, MockExamSummary } from "./admin-rpcs"

export const ExamQuestionAnswerProposal = Schema.Struct({
	proposalId: Schema.NonEmptyString,
	examId: ExamId,
	questionId: QuestionId,
	authorDisplayName: Schema.NonEmptyString,
	answerLabel: Schema.NonEmptyString,
	explanationMarkdown: Schema.String,
	voteCount: Schema.Int,
	hasVoted: Schema.Boolean,
	createdAtEpochMs: Schema.Int
})
export type ExamQuestionAnswerProposal = typeof ExamQuestionAnswerProposal.Type

export const ExamAttemptRecord = Schema.Struct({
	attemptId: ExamAttemptId,
	userId: UserId,
	examId: ExamId,
	startedAtEpochMs: Schema.Int,
	submittedAtEpochMs: Schema.UndefinedOr(Schema.Int),
	answers: Schema.Array(ExamQuestionAnswer),
	scoreSummary: Schema.UndefinedOr(ExamScoreSummary)
})
export type ExamAttemptRecord = typeof ExamAttemptRecord.Type

export const ExamAttemptReview = Schema.Struct({
	attempt: ExamAttemptRecord,
	exam: MockExam,
	scoreSummary: ExamScoreSummary
})
export type ExamAttemptReview = typeof ExamAttemptReview.Type

export const ListMockExamsRpc = Rpc.make("ListMockExams", {
	payload: {
		stage: Schema.UndefinedOr(EducationStage),
		gradeOrTrack: Schema.UndefinedOr(Schema.String),
		subject: Schema.UndefinedOr(Subject)
	},
	success: Schema.Array(MockExamSummary)
})

export const ListMockExamPacksRpc = Rpc.make("ListMockExamPacks", {
	payload: {
		stage: Schema.UndefinedOr(EducationStage),
		gradeOrTrack: Schema.UndefinedOr(Schema.String),
		subject: Schema.UndefinedOr(Subject)
	},
	success: Schema.Array(MockExam)
})

export const StartExamAttemptRpc = Rpc.make("StartExamAttempt", {
	payload: {
		userId: UserId,
		examId: ExamId,
		startedAtEpochMs: Schema.Int
	},
	success: Schema.Struct({
		attempt: ExamAttemptRecord,
		exam: MockExam
	}),
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		ExamNotFoundError
	])
})

export const SaveExamCheckpointRpc = Rpc.make("SaveExamCheckpoint", {
	payload: {
		attemptId: ExamAttemptId,
		answers: Schema.Array(ExamQuestionAnswer)
	},
	success: ExamAttemptRecord,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		ExamAttemptNotFoundError,
		ExamAlreadySubmittedError,
		ExamTimeExpiredError
	])
})

export const SubmitExamAttemptRpc = Rpc.make("SubmitExamAttempt", {
	payload: {
		attemptId: ExamAttemptId,
		submittedAtEpochMs: Schema.Int,
		answers: Schema.Array(ExamQuestionAnswer)
	},
	success: ExamAttemptReview,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		ExamAttemptNotFoundError,
		ExamAlreadySubmittedError,
		ExamNotFoundError,
		ExamTimeExpiredError
	])
})

export const GetExamAttemptReviewRpc = Rpc.make("GetExamAttemptReview", {
	payload: {
		attemptId: ExamAttemptId
	},
	success: ExamAttemptReview,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		ExamAttemptNotFoundError,
		ExamNotFoundError
	])
})

export const ExamRpcs = RpcGroup.make(
	ListMockExamsRpc,
	ListMockExamPacksRpc,
	StartExamAttemptRpc,
	SaveExamCheckpointRpc,
	SubmitExamAttemptRpc,
	GetExamAttemptReviewRpc
)
export type ExamRpcs = typeof ExamRpcs
