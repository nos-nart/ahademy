import {
	ExamAttemptId,
	ExamAttemptNotFoundError,
	type ExamAttemptRecord,
	ExamNotFoundError,
	ExamTimeExpiredError,
	type MockExam,
	type MockExamSummary,
	scoreExamQuestion,
	scoreMockExam
} from "@ahademy/domain"
import { Effect } from "effect"
import type { ExamProgressMemoryState } from "./exam-attempt-state"
import { ExamStore } from "./exam-store"

const NETWORK_GRACE_SECONDS = 30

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

export const makeExamStoreService = (state: ExamProgressMemoryState) =>
	ExamStore.of({
		listMockExams: Effect.fn("ExamStore.listMockExams")(function*(filter) {
			return yield* Effect.sync(() =>
				Array.from(state.examsById.values())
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
						if (
							filter.subject !== undefined &&
							exam.subject !== filter.subject
						) {
							return false
						}
						return true
					})
					.map(toExamSummary)
			)
		}),
		startExamAttempt: Effect.fn("ExamStore.startExamAttempt")(function*({
			examId,
			startedAtEpochMs,
			userId
		}) {
			const exam = state.examsById.get(examId)
			if (!exam) {
				return yield* new ExamNotFoundError({ examId })
			}
			const attemptNumber = state.nextAttemptNumber()
			const attemptId = ExamAttemptId.makeUnsafe(
				`attempt-${examId}-${attemptNumber}`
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
			state.attemptsById.set(attemptId, attempt)
			return { attempt, exam }
		}),
		saveExamCheckpoint: Effect.fn("ExamStore.saveExamCheckpoint")(function*({
			answers,
			attemptId
		}) {
			const existing = state.attemptsById.get(attemptId)
			if (!existing) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			const updated: ExamAttemptRecord = {
				...existing,
				answers: [...answers]
			}
			state.attemptsById.set(attemptId, updated)
			return updated
		}),
		submitExamAttempt: Effect.fn("ExamStore.submitExamAttempt")(function*({
			answers,
			attemptId,
			submittedAtEpochMs
		}) {
			const existing = state.attemptsById.get(attemptId)
			if (!existing) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			const exam = state.examsById.get(existing.examId)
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
			state.attemptsById.set(attemptId, updatedAttempt)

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
				const prev = state.masteryByKey.get(key)
				const failedNodeId = !detail.isFullyCorrect
					? question.backwardTree?.goalNodeId
					: prev?.lastFailedNodeId
				state.masteryByKey.set(key, {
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
		getExamAttemptReview: Effect.fn("ExamStore.getExamAttemptReview")(function*(
			attemptId
		) {
			const attempt = state.attemptsById.get(attemptId)
			if (!attempt) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			const exam = state.examsById.get(attempt.examId)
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
