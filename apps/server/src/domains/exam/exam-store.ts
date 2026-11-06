import {
	type EducationStage,
	type ExamAttemptId,
	type ExamAttemptNotFoundError,
	type ExamAttemptRecord,
	type ExamAttemptReview,
	type ExamId,
	type ExamNotFoundError,
	type ExamQuestionAnswer,
	ExamRpcs,
	type ExamTimeExpiredError,
	type MockExam,
	type MockExamSummary,
	type Subject,
	type UserId
} from "@ahademy/domain"
import { Context, Effect } from "effect"

export interface ExamFilter {
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
}

export class ExamStore extends Context.Service<
	ExamStore,
	{
		readonly listMockExams: (
			filter: ExamFilter
		) => Effect.Effect<ReadonlyArray<MockExamSummary>>
		readonly startExamAttempt: (input: {
			readonly userId: UserId
			readonly examId: ExamId
			readonly startedAtEpochMs: number
		}) => Effect.Effect<
			{ readonly attempt: ExamAttemptRecord; readonly exam: MockExam },
			ExamNotFoundError
		>
		readonly saveExamCheckpoint: (input: {
			readonly attemptId: ExamAttemptId
			readonly answers: ReadonlyArray<ExamQuestionAnswer>
		}) => Effect.Effect<ExamAttemptRecord, ExamAttemptNotFoundError>
		readonly submitExamAttempt: (input: {
			readonly attemptId: ExamAttemptId
			readonly submittedAtEpochMs: number
			readonly answers: ReadonlyArray<ExamQuestionAnswer>
		}) => Effect.Effect<
			ExamAttemptReview,
			ExamAttemptNotFoundError | ExamNotFoundError | ExamTimeExpiredError
		>
		readonly getExamAttemptReview: (
			attemptId: ExamAttemptId
		) => Effect.Effect<
			ExamAttemptReview,
			ExamAttemptNotFoundError | ExamNotFoundError
		>
	}
>()("@ahademy/server/ExamStore") {}

export interface ExamSeedState {
	readonly exams?: ReadonlyArray<MockExam> | undefined
}

export const ExamRpcHandlersLive = ExamRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* ExamStore
		return {
			ListMockExams: (filter) => store.listMockExams(filter),
			StartExamAttempt: (payload) => store.startExamAttempt(payload),
			SaveExamCheckpoint: (payload) => store.saveExamCheckpoint(payload),
			SubmitExamAttempt: (payload) => store.submitExamAttempt(payload),
			GetExamAttemptReview: ({ attemptId }) =>
				store.getExamAttemptReview(attemptId)
		}
	})
)

export const ExamRpcLive = ExamRpcHandlersLive
