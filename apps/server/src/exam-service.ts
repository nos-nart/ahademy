import {
	type ConceptId,
	type ConceptMasteryRecord,
	type EducationStage,
	ExamAttemptId,
	ExamAttemptNotFoundError,
	type ExamAttemptRecord,
	type ExamAttemptReview,
	type ExamId,
	ExamNotFoundError,
	type ExamQuestionAnswer,
	ExamRpcs,
	ExamTimeExpiredError,
	type LeaderboardEntry,
	type MockExam,
	type MockExamSummary,
	ProgressRpcs,
	scoreExamQuestion,
	scoreMockExam,
	type StudentProgressSummary,
	type Subject,
	type UserId
} from "@ahademy/domain"
import { Context, Effect, Layer } from "effect"

const NETWORK_GRACE_SECONDS = 30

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

export class ProgressStore extends Context.Service<
	ProgressStore,
	{
		readonly getStudentProgressSummary: (
			userId: UserId
		) => Effect.Effect<StudentProgressSummary>
		readonly listConceptMastery: (
			userId: UserId
		) => Effect.Effect<ReadonlyArray<ConceptMasteryRecord>>
		readonly getLeaderboard: (
			examId: ExamId
		) => Effect.Effect<ReadonlyArray<LeaderboardEntry>>
	}
>()("@ahademy/server/ProgressStore") {}

export interface ExamSeedState {
	readonly exams?: ReadonlyArray<MockExam> | undefined
}

const toExamSummary = (exam: MockExam): MockExamSummary => ({
	examId: exam.examId,
	title: exam.title,
	stage: exam.stage,
	gradeOrTrack: exam.gradeOrTrack,
	subject: exam.subject,
	durationSeconds: exam.durationSeconds,
	questionCount: exam.questions.length,
	version: exam.version
})

export const makeInMemoryExamAndProgressLayer = (
	seed: ExamSeedState = {}
): Layer.Layer<ExamStore | ProgressStore> => {
	const examsById = new Map<ExamId, MockExam>(
		(seed.exams ?? []).map((exam) => [exam.examId, exam])
	)
	const attemptsById = new Map<ExamAttemptId, ExamAttemptRecord>()
	const masteryByKey = new Map<string, ConceptMasteryRecord>()
	let attemptCounter = 0

	const examStoreService = ExamStore.of({
		listMockExams: (filter) =>
			Effect.sync(() =>
				Array.from(examsById.values())
					.filter((exam) => {
						if (filter.stage !== undefined && exam.stage !== filter.stage) {
							return false
						}
						if (
							filter.gradeOrTrack !== undefined &&
							exam.gradeOrTrack !== filter.gradeOrTrack
						) {
							return false
						}
						if (filter.subject !== undefined && exam.subject !== filter.subject) {
							return false
						}
						return true
					})
					.map(toExamSummary)
			),
		startExamAttempt: ({ examId, startedAtEpochMs, userId }) =>
			Effect.gen(function*() {
				const exam = examsById.get(examId)
				if (!exam) {
					return yield* new ExamNotFoundError({ examId })
				}
				attemptCounter += 1
				const attemptId = ExamAttemptId.makeUnsafe(
					`attempt-${examId}-${attemptCounter}`
				)
				const attempt: ExamAttemptRecord = {
					attemptId,
					userId,
					examId,
					startedAtEpochMs,
					submittedAtEpochMs: undefined,
					answers: [],
					scoreSummary: undefined
				}
				attemptsById.set(attemptId, attempt)
				return { attempt, exam }
			}),
		saveExamCheckpoint: ({ answers, attemptId }) =>
			Effect.gen(function*() {
				const existing = attemptsById.get(attemptId)
				if (!existing) {
					return yield* new ExamAttemptNotFoundError({ attemptId })
				}
				const updated: ExamAttemptRecord = {
					...existing,
					answers: [...answers]
				}
				attemptsById.set(attemptId, updated)
				return updated
			}),
		submitExamAttempt: ({ answers, attemptId, submittedAtEpochMs }) =>
			Effect.gen(function*() {
				const existing = attemptsById.get(attemptId)
				if (!existing) {
					return yield* new ExamAttemptNotFoundError({ attemptId })
				}
				const exam = examsById.get(existing.examId)
				if (!exam) {
					return yield* new ExamNotFoundError({ examId: existing.examId })
				}

				const elapsedSeconds = Math.max(
					0,
					(submittedAtEpochMs - existing.startedAtEpochMs) / 1000
				)
				const allowedSecondsWithGrace =
					exam.durationSeconds + NETWORK_GRACE_SECONDS
				if (elapsedSeconds > allowedSecondsWithGrace) {
					return yield* new ExamTimeExpiredError({
						attemptId,
						allowedSecondsWithGrace,
						elapsedSeconds
					})
				}

				const scoreSummary = scoreMockExam(exam, answers)
				const updatedAttempt: ExamAttemptRecord = {
					...existing,
					submittedAtEpochMs,
					answers: [...answers],
					scoreSummary
				}
				attemptsById.set(attemptId, updatedAttempt)

				const answersById = new Map(answers.map((a) => [a.questionId, a]))
				for (const question of exam.questions) {
					if (question.conceptId === undefined) {
						continue
					}
					const detail = scoreExamQuestion(
						question,
						answersById.get(question.questionId)
					)
					const key = `${existing.userId}:${question.conceptId}`
					const prev = masteryByKey.get(key)
					const failedNodeId = !detail.isFullyCorrect
						? question.backwardTree?.goalNodeId
						: prev?.lastFailedNodeId
					masteryByKey.set(key, {
						userId: existing.userId,
						conceptId: question.conceptId,
						attemptsCount: (prev?.attemptsCount ?? 0) + 1,
						correctCount:
							(prev?.correctCount ?? 0) + (detail.isFullyCorrect ? 1 : 0),
						lastFailedNodeId: failedNodeId,
						updatedAtEpochMs: submittedAtEpochMs
					})
				}

				return {
					attempt: updatedAttempt,
					exam,
					scoreSummary
				}
			}),
		getExamAttemptReview: (attemptId) =>
			Effect.gen(function*() {
				const attempt = attemptsById.get(attemptId)
				if (!attempt) {
					return yield* new ExamAttemptNotFoundError({ attemptId })
				}
				const exam = examsById.get(attempt.examId)
				if (!exam) {
					return yield* new ExamNotFoundError({ examId: attempt.examId })
				}
				const scoreSummary =
					attempt.scoreSummary ?? scoreMockExam(exam, attempt.answers)
				return {
					attempt,
					exam,
					scoreSummary
				}
			})
	})

	const progressStoreService = ProgressStore.of({
		listConceptMastery: (userId) =>
			Effect.sync(() =>
				Array.from(masteryByKey.values()).filter(
					(record) => record.userId === userId
				)
			),
		getStudentProgressSummary: (userId) =>
			Effect.sync(() => {
				const userAttempts = Array.from(attemptsById.values()).filter(
					(attempt) =>
						attempt.userId === userId && attempt.scoreSummary !== undefined
				)
				const completedExamCount = userAttempts.length
				const totalScoreSum = userAttempts.reduce(
					(acc, item) => acc + (item.scoreSummary?.totalScore ?? 0),
					0
				)
				const averageScore =
					completedExamCount > 0
						? Number((totalScoreSum / completedExamCount).toFixed(2))
						: 0

				const masteryRecords = Array.from(masteryByKey.values()).filter(
					(record) => record.userId === userId
				)
				let masteredConceptCount = 0
				const needsReviewConceptIds: Array<ConceptId> = []

				for (const record of masteryRecords) {
					if (record.correctCount > 0 && record.correctCount === record.attemptsCount) {
						masteredConceptCount += 1
					} else {
						needsReviewConceptIds.push(record.conceptId)
					}
				}

				return {
					userId,
					completedExamCount,
					averageScore,
					masteredConceptCount,
					needsReviewConceptIds
				}
			}),
		getLeaderboard: (examId) =>
			Effect.sync(() => {
				const bestByUser = new Map<
					UserId,
					{ readonly bestScore: number; readonly durationSecondsUsed: number }
				>()

				for (const attempt of attemptsById.values()) {
					if (
						attempt.examId !== examId ||
						attempt.submittedAtEpochMs === undefined ||
						attempt.scoreSummary === undefined
					) {
						continue
					}
					const durationSecondsUsed = Math.max(
						0,
						Math.round(
							(attempt.submittedAtEpochMs - attempt.startedAtEpochMs) / 1000
						)
					)
					const score = attempt.scoreSummary.totalScore
					const existing = bestByUser.get(attempt.userId)
					if (
						!existing ||
						score > existing.bestScore ||
						(score === existing.bestScore &&
							durationSecondsUsed < existing.durationSecondsUsed)
					) {
						bestByUser.set(attempt.userId, {
							bestScore: score,
							durationSecondsUsed
						})
					}
				}

				return Array.from(bestByUser.entries())
					.sort(([, a], [, b]) =>
						b.bestScore !== a.bestScore
							? b.bestScore - a.bestScore
							: a.durationSecondsUsed - b.durationSecondsUsed
					)
					.map(([userId, stats], idx) => ({
						rank: idx + 1,
						userId,
						examId,
						bestScore: stats.bestScore,
						durationSecondsUsed: stats.durationSecondsUsed
					}))
			})
	})

	return Layer.mergeAll(
		Layer.succeed(ExamStore, examStoreService),
		Layer.succeed(ProgressStore, progressStoreService)
	)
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

export const ProgressRpcHandlersLive = ProgressRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* ProgressStore
		return {
			GetStudentProgressSummary: ({ userId }) =>
				store.getStudentProgressSummary(userId),
			ListConceptMastery: ({ userId }) => store.listConceptMastery(userId),
			GetLeaderboard: ({ examId }) => store.getLeaderboard(examId)
		}
	})
)
export const ProgressRpcLive = ProgressRpcHandlersLive
