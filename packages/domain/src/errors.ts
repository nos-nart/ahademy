import { Schema } from "effect"
import { ConceptId, ExamAttemptId, ExamId, UserId } from "./ids"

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

