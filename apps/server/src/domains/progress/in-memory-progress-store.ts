import { isActorCurrentlyBanned } from "@ahademy/auth"
import type { ConceptId, UserId } from "@ahademy/domain"
import { Effect } from "effect"
import {
	conceptMasteryKey,
	type ExamProgressMemoryState
} from "../exam/exam-attempt-state"
import { ProgressStore } from "./progress-store"

export const makeProgressStoreService = (state: ExamProgressMemoryState) =>
	ProgressStore.of({
		listConceptMastery: Effect.fn("ProgressStore.listConceptMastery")(function*(
			userId
		) {
			return yield* Effect.sync(() =>
				Array.from(state.masteryByKey.values()).filter(
					(record) => record.userId === userId
				)
			)
		}),
		getStudentProgressSummary: Effect.fn(
			"ProgressStore.getStudentProgressSummary"
		)(function*(userId) {
			return yield* Effect.sync(() => {
				const userAttempts = Array.from(state.attemptsById.values()).filter(
					(attempt) => {
						if (attempt.userId !== userId || attempt.scoreSummary === undefined) {
							return false
						}
						const exam =
							state.attemptExamsById.get(attempt.attemptId) ??
							state.examsById.get(attempt.examId)
						return exam?.hasOfficialAnswerKey !== false
					}
				)
				const completedExamCount = userAttempts.length
				const totalScoreSum = userAttempts.reduce((acc, item) => {
					const summary = item.scoreSummary
					if (summary === undefined) {
						return acc
					}
					const rawScoreOutOf10 =
						Number.isFinite(summary.maxScore) && summary.maxScore > 0
							? Number.isFinite(summary.totalScore)
								? (summary.totalScore / summary.maxScore) * 10
								: 0
							: Number.isFinite(summary.totalScore)
								? summary.totalScore
								: 0
					const clampedScoreOutOf10 = Math.min(10, Math.max(0, rawScoreOutOf10))
					return acc + Number(clampedScoreOutOf10.toFixed(2))
				}, 0)
				const rawAverageScore =
					completedExamCount > 0 && Number.isFinite(totalScoreSum)
						? totalScoreSum / completedExamCount
						: 0
				const averageScore = Number(
					Math.min(10, Math.max(0, rawAverageScore)).toFixed(2)
				)

				const masteryRecords = Array.from(state.masteryByKey.values()).filter(
					(record) => record.userId === userId
				)
				let masteredConceptCount = 0
				const needsReviewConceptIds: Array<ConceptId> = []

				for (const record of masteryRecords) {
					if (record.attemptsCount <= 0) {
						continue
					}
					const accuracy = record.correctCount / record.attemptsCount
					if (record.correctCount > 0 && accuracy >= 0.7) {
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
			})
		}),
		getLeaderboard: Effect.fn("ProgressStore.getLeaderboard")(function*(
			examId
		) {
			return yield* Effect.sync(() => {
				const exam = state.examsById.get(examId)
				if (exam?.hasOfficialAnswerKey === false) {
					return []
				}
				const bestByUser = new Map<
					UserId,
					{ readonly bestScore: number; readonly durationSecondsUsed: number }
				>()

				for (const attempt of state.attemptsById.values()) {
					if (
						attempt.examId !== examId ||
						attempt.submittedAtEpochMs === undefined ||
						attempt.scoreSummary === undefined
					) {
						continue
					}
					const attemptExam =
						state.attemptExamsById.get(attempt.attemptId) ?? exam
					if (attemptExam?.hasOfficialAnswerKey === false) {
						continue
					}
					const trackedUser = state.sharedUsersMap?.get(attempt.userId)
					if (trackedUser !== undefined && isActorCurrentlyBanned(trackedUser)) {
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
		}),
		listStudioCustomFlashcards: Effect.fn(
			"ProgressStore.listStudioCustomFlashcards"
		)(function*(userId, conceptId) {
			return yield* Effect.sync(() =>
				Array.from(state.studioFlashcardsByKey.values()).filter(
					(card) =>
						card.userId === userId &&
						(conceptId === undefined || card.conceptId === conceptId)
				)
			)
		}),
		upsertStudioCustomFlashcard: Effect.fn(
			"ProgressStore.upsertStudioCustomFlashcard"
		)(function*(card) {
			return yield* Effect.sync(() => {
				const key = `${card.userId}::${card.cardId}`
				state.studioFlashcardsByKey.set(key, card)
				return card
			})
		}),
		deleteStudioCustomFlashcard: Effect.fn(
			"ProgressStore.deleteStudioCustomFlashcard"
		)(function*(userId, cardId) {
			return yield* Effect.sync(() => {
				const key = `${userId}::${cardId}`
				const deleted = state.studioFlashcardsByKey.delete(key)
				return { deleted }
			})
		}),
		recordStudioQuizAttempt: Effect.fn(
			"ProgressStore.recordStudioQuizAttempt"
		)(function*(record) {
			return yield* Effect.sync(() => {
				const attemptKey = `${record.userId}::${record.attemptId}`
				const existingAttempt = state.studioQuizAttemptsById.get(attemptKey)
				if (existingAttempt !== undefined) {
					return existingAttempt
				}
				state.studioQuizAttemptsById.set(attemptKey, record)
				const masteryKey = conceptMasteryKey(record.userId, record.conceptId)
				const existingMastery = state.masteryByKey.get(masteryKey)
				const hasValidQuestions =
					Number.isFinite(record.totalQuestions) && record.totalQuestions > 0
				const isPassingScore =
					hasValidQuestions &&
					Number.isFinite(record.score) &&
					record.score > 0 &&
					record.score / record.totalQuestions >= 0.7
				state.masteryByKey.set(masteryKey, {
					userId: record.userId,
					conceptId: record.conceptId,
					attemptsCount:
						(existingMastery?.attemptsCount ?? 0) + (hasValidQuestions ? 1 : 0),
					correctCount:
						(existingMastery?.correctCount ?? 0) + (isPassingScore ? 1 : 0),
					lastFailedNodeId: existingMastery?.lastFailedNodeId,
					updatedAtEpochMs: record.completedAtEpochMs
				})
				return record
			})
		}),
		listStudioQuizAttempts: Effect.fn(
			"ProgressStore.listStudioQuizAttempts"
		)(function*(userId, conceptId) {
			return yield* Effect.sync(() =>
				Array.from(state.studioQuizAttemptsById.values())
					.filter(
						(item) =>
							item.userId === userId &&
							(conceptId === undefined || item.conceptId === conceptId)
					)
					.sort((a, b) => b.completedAtEpochMs - a.completedAtEpochMs)
			)
		})
	})
