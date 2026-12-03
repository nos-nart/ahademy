import { Schema, type SchemaAST } from "effect"

declare module "effect/Schema" {
	interface BottomWithoutNew<
		out T,
		out E,
		out RD,
		out RE,
		out Ast extends SchemaAST.AST,
		out Rebuild extends Top,
		out TypeMakeIn = T,
		out Iso = T,
		in out TypeParameters extends ReadonlyArray<Constraint> = readonly [],
		out TypeMake = TypeMakeIn,
		out TypeMutability extends Mutability = "readonly",
		out TypeOptionality extends Optionality = "required",
		out TypeConstructorDefault extends ConstructorDefault = "no-default",
		out EncodedMutability extends Mutability = "readonly",
		out EncodedOptionality extends Optionality = "required"
	> {
		makeUnsafe(input: this["~type.make.in"], options?: MakeOptions): this["Type"]
	}
}

const schemaProto = Object.getPrototypeOf(Schema.String) as {
	readonly make: unknown
	makeUnsafe?: unknown
}
if (!("makeUnsafe" in schemaProto)) {
	Object.defineProperty(schemaProto, "makeUnsafe", {
		get(this: { readonly make: unknown }) {
			return this.make
		},
		configurable: true
	})
}

const SafeSlugId = Schema.String.check(
	Schema.isPattern(/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/)
)

export const ConceptId = SafeSlugId.pipe(Schema.brand("ConceptId"))
export type ConceptId = typeof ConceptId.Type

export const QuestionId = Schema.NonEmptyString.pipe(Schema.brand("QuestionId"))
export type QuestionId = typeof QuestionId.Type

export const ExamId = SafeSlugId.pipe(Schema.brand("ExamId"))
export type ExamId = typeof ExamId.Type

export const ExamAttemptId = Schema.NonEmptyString.pipe(
	Schema.brand("ExamAttemptId")
)
export type ExamAttemptId = typeof ExamAttemptId.Type

export const ThreadId = Schema.NonEmptyString.pipe(Schema.brand("ThreadId"))
export type ThreadId = typeof ThreadId.Type

export const UserId = Schema.NonEmptyString.pipe(Schema.brand("UserId"))
export type UserId = typeof UserId.Type

export const BackwardNodeId = Schema.NonEmptyString.pipe(
	Schema.brand("BackwardNodeId")
)
export type BackwardNodeId = typeof BackwardNodeId.Type

export const ReplyId = Schema.NonEmptyString.pipe(Schema.brand("ReplyId"))
export type ReplyId = typeof ReplyId.Type

export const CommunityAnalogyId = Schema.NonEmptyString.pipe(
	Schema.brand("CommunityAnalogyId")
)
export type CommunityAnalogyId = typeof CommunityAnalogyId.Type

export const ScheduleEntryId = Schema.NonEmptyString.pipe(
	Schema.brand("ScheduleEntryId")
)
export type ScheduleEntryId = typeof ScheduleEntryId.Type

export const ScheduleOverrideId = Schema.NonEmptyString.pipe(
	Schema.brand("ScheduleOverrideId")
)
export type ScheduleOverrideId = typeof ScheduleOverrideId.Type

export const LessonFeedbackId = Schema.NonEmptyString.pipe(
	Schema.brand("LessonFeedbackId")
)
export type LessonFeedbackId = typeof LessonFeedbackId.Type
