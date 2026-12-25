import type { AuthUserActor } from "@ahademy/auth"
import type { CurriculumIndexRepositoryService } from "@ahademy/database"
import {
	type EducationStage,
	type ExamAlreadySubmittedError,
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
import { Clock, Context, Effect } from "effect"
import {
	requireVerifiedRpcUserActor,
	RpcSessionAuth
} from "../admin/current-auth-actor"
import type { R2ContentPackReader } from "../storage/r2-pack-reader"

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
		readonly listMockExamPacks: (
			filter: ExamFilter
		) => Effect.Effect<ReadonlyArray<MockExam>>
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
			readonly savedAtEpochMs?: number | undefined
			readonly userId?: UserId | undefined
		}) => Effect.Effect<
			ExamAttemptRecord,
			| ExamAttemptNotFoundError
			| ExamAlreadySubmittedError
			| ExamTimeExpiredError
		>
		readonly submitExamAttempt: (input: {
			readonly attemptId: ExamAttemptId
			readonly submittedAtEpochMs: number
			readonly answers: ReadonlyArray<ExamQuestionAnswer>
			readonly userId?: UserId | undefined
		}) => Effect.Effect<
			ExamAttemptReview,
			| ExamAttemptNotFoundError
			| ExamAlreadySubmittedError
			| ExamNotFoundError
			| ExamTimeExpiredError
		>
		readonly getExamAttemptReview: (
			attemptId: ExamAttemptId,
			userId?: UserId | undefined
		) => Effect.Effect<
			ExamAttemptReview,
			ExamAttemptNotFoundError | ExamNotFoundError
		>
	}
>()("@ahademy/server/ExamStore") {}

export interface ExamSeedState {
	readonly exams?: ReadonlyArray<MockExam> | undefined
	readonly sharedExamsMap?: Map<ExamId, MockExam> | undefined
	readonly sharedExamUpdatedAtById?: Map<ExamId, number> | undefined
	readonly sharedUsersMap?: Map<UserId, AuthUserActor> | undefined
	readonly indexRepo?: CurriculumIndexRepositoryService | undefined
	readonly r2Reader?: R2ContentPackReader | undefined
}

export const ExamRpcHandlersLive = ExamRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* ExamStore
		const sessionAuth = yield* RpcSessionAuth
		return {
			ListMockExams: (filter) => store.listMockExams(filter),
			ListMockExamPacks: (filter) => store.listMockExamPacks(filter),
			StartExamAttempt: ({ examId }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					const nowMs = yield* Clock.currentTimeMillis
					return yield* store.startExamAttempt({
						userId: actor.id,
						examId,
						startedAtEpochMs: nowMs
					})
				}),
			SaveExamCheckpoint: (payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					const nowMs = yield* Clock.currentTimeMillis
					return yield* store.saveExamCheckpoint({
						...payload,
						savedAtEpochMs: nowMs,
						userId: actor.id
					})
				}),
			SubmitExamAttempt: (payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					const nowMs = yield* Clock.currentTimeMillis
					return yield* store.submitExamAttempt({
						...payload,
						submittedAtEpochMs: nowMs,
						userId: actor.id
					})
				}),
			GetExamAttemptReview: ({ attemptId }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.getExamAttemptReview(attemptId, actor.id)
				})
		}
	})
)
