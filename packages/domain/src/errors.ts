import { Schema } from "effect"
import {
	CommunityAnalogyId,
	ConceptId,
	ExamAttemptId,
	ExamId,
	ScheduleEntryId,
	ThreadId,
	UserId
} from "./ids"

export class ConceptNotFoundError extends Schema.TaggedError<ConceptNotFoundError>()(
	"ConceptNotFoundError",
	{
		conceptId: ConceptId
	}
) {}

export class InvalidBackwardGraphError extends Schema.TaggedError<InvalidBackwardGraphError>()(
	"InvalidBackwardGraphError",
	{
		reason: Schema.String
	}
) {}

export class UnauthorizedError extends Schema.TaggedError<UnauthorizedError>()(
	"UnauthorizedError",
	{
		message: Schema.String
	}
) {}

export class ForbiddenAdminError extends Schema.TaggedError<ForbiddenAdminError>()(
	"ForbiddenAdminError",
	{
		userId: Schema.optional(UserId),
		message: Schema.String
	}
) {}

export class UserBannedError extends Schema.TaggedError<UserBannedError>()(
	"UserBannedError",
	{
		userId: UserId,
		banReason: Schema.String
	}
) {}

export class InvalidStemBlockError extends Schema.TaggedError<InvalidStemBlockError>()(
	"InvalidStemBlockError",
	{
		language: Schema.String,
		reason: Schema.String
	}
) {}

export class ExamNotFoundError extends Schema.TaggedError<ExamNotFoundError>()(
	"ExamNotFoundError",
	{
		examId: ExamId
	}
) {}

export class ExamAttemptNotFoundError extends Schema.TaggedError<ExamAttemptNotFoundError>()(
	"ExamAttemptNotFoundError",
	{
		attemptId: ExamAttemptId
	}
) {}

export class ExamTimeExpiredError extends Schema.TaggedError<ExamTimeExpiredError>()(
	"ExamTimeExpiredError",
	{
		attemptId: ExamAttemptId,
		allowedSecondsWithGrace: Schema.Number,
		elapsedSeconds: Schema.Number
	}
) {}

export class ExamAlreadySubmittedError extends Schema.TaggedError<ExamAlreadySubmittedError>()(
	"ExamAlreadySubmittedError",
	{
		attemptId: ExamAttemptId
	}
) {}

export class DuplicateVoteError extends Schema.TaggedError<DuplicateVoteError>()(
	"DuplicateVoteError",
	{
		voterId: UserId,
		targetType: Schema.Literals([
			"thread_reply",
			"community_analogy",
			"concept_lesson"
		]),
		targetId: Schema.String
	}
) {}

export class ThreadNotFoundError extends Schema.TaggedError<ThreadNotFoundError>()(
	"ThreadNotFoundError",
	{
		threadId: ThreadId
	}
) {}

export class CommunityAnalogyNotFoundError extends Schema.TaggedError<CommunityAnalogyNotFoundError>()(
	"CommunityAnalogyNotFoundError",
	{
		analogyId: CommunityAnalogyId
	}
) {}

export class MissingByokApiKeyError extends Schema.TaggedError<MissingByokApiKeyError>()(
	"MissingByokApiKeyError",
	{
		message: Schema.String
	}
) {}

export class InvalidByokEndpointError extends Schema.TaggedError<InvalidByokEndpointError>()(
	"InvalidByokEndpointError",
	{
		provider: Schema.String,
		reason: Schema.String,
		message: Schema.String
	}
) {}

export class ScheduleEntryNotFoundError extends Schema.TaggedError<ScheduleEntryNotFoundError>()(
	"ScheduleEntryNotFoundError",
	{
		entryId: ScheduleEntryId
	}
) {}

export class InvalidScheduleTimeRangeError extends Schema.TaggedError<InvalidScheduleTimeRangeError>()(
	"InvalidScheduleTimeRangeError",
	{
		startMinute: Schema.Int,
		endMinute: Schema.Int,
		reason: Schema.String
	}
) {}

export class ScheduleSyncError extends Schema.TaggedError<ScheduleSyncError>()(
	"ScheduleSyncError",
	{
		operation: Schema.String,
		message: Schema.String
	}
) {}

export const ExamArchiveFormat = Schema.Literals(["pdf", "docx"])
export type ExamArchiveFormat = typeof ExamArchiveFormat.Type

export const ExamParseErrorReason = Schema.Literals([
	"INVALID_ARCHIVE",
	"MISSING_DOCUMENT_XML",
	"DECOMPRESSION_FAILED",
	"NO_QUESTIONS_FOUND"
])
export type ExamParseErrorReason = typeof ExamParseErrorReason.Type

export class ExamParseError extends Schema.TaggedError<ExamParseError>()(
	"ExamParseError",
	{
		format: ExamArchiveFormat,
		reason: ExamParseErrorReason,
		message: Schema.String
	}
) {}

