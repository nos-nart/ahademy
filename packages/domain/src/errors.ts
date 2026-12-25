import { Schema } from "effect"
import {
	CommunityAnalogyId,
	ConceptId,
	ExamAttemptId,
	ExamId,
	ReplyId,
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

export class UserBannedError extends Schema.TaggedError<UserBannedError>()("UserBannedError", {
	userId: UserId,
	banReason: Schema.String
}) {}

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
		targetType: Schema.Literals(["thread_reply", "community_analogy", "concept_lesson"]),
		targetId: Schema.String
	}
) {}

export class ThreadNotFoundError extends Schema.TaggedError<ThreadNotFoundError>()(
	"ThreadNotFoundError",
	{
		threadId: ThreadId
	}
) {}

export class ReplyNotFoundError extends Schema.TaggedError<ReplyNotFoundError>()(
	"ReplyNotFoundError",
	{
		replyId: ReplyId,
		message: Schema.String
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

export class ExamParseError extends Schema.TaggedError<ExamParseError>()("ExamParseError", {
	format: ExamArchiveFormat,
	reason: ExamParseErrorReason,
	message: Schema.String
}) {}

export const LinkPreviewUrlErrorReason = Schema.Literals([
	"empty_url",
	"url_too_long",
	"invalid_url",
	"https_required",
	"credentials_disallowed",
	"non_default_port_disallowed",
	"private_or_metadata_host",
	"invalid_public_hostname",
	"invalid_redirect_url"
])
export type LinkPreviewUrlErrorReason = typeof LinkPreviewUrlErrorReason.Type

export const LinkPreviewFetchErrorReason = Schema.Literals([
	"network_error",
	"timeout",
	"invalid_redirect",
	"too_many_redirects",
	"http_status",
	"body_read_error"
])
export type LinkPreviewFetchErrorReason = typeof LinkPreviewFetchErrorReason.Type

export class InvalidLinkPreviewUrlError extends Schema.TaggedError<InvalidLinkPreviewUrlError>()(
	"InvalidLinkPreviewUrlError",
	{
		url: Schema.String,
		reason: LinkPreviewUrlErrorReason,
		message: Schema.String
	}
) {}

export class LinkPreviewFetchError extends Schema.TaggedError<LinkPreviewFetchError>()(
	"LinkPreviewFetchError",
	{
		url: Schema.String,
		reason: LinkPreviewFetchErrorReason,
		message: Schema.String
	}
) {}

export class ProviderRuntimeError extends Schema.TaggedError<ProviderRuntimeError>()(
	"ProviderRuntimeError",
	{
		provider: Schema.String,
		reason: Schema.String,
		message: Schema.String
	}
) {}
