import { Schema } from "effect"
import { ConceptId } from "./ids.js"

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
