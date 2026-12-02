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
						const exam = state.examsById.get(attempt.examId)
						return exam?.hasOfficialAnswerKey !== false
					}
				)
				const completedExamCount = userAttempts.length
				const totalScoreSum = userAttempts.reduce((acc, item) => {
					const summary = item.scoreSummary
					if (summary === undefined) {
						return acc
					}
					const scoreOutOf10 =
						summary.maxScore > 0
							? Number(((summary.totalScore / summary.maxScore) * 10).toFixed(2))
							: summary.totalScore
					return acc + scoreOutOf10
				}, 0)
				const averageScore =
					completedExamCount > 0
						? Number((totalScoreSum / completedExamCount).toFixed(2))
						: 0

				const masteryRecords = Array.from(state.masteryByKey.values()).filter(
					(record) => record.userId === userId
				)
				let masteredConceptCount = 0
				const needsReviewConceptIds: Array<ConceptId> = []

				for (const record of masteryRecords) {
					const accuracy =
						record.attemptsCount > 0
							? record.correctCount / record.attemptsCount
							: 0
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
				const isFullScore =
					record.totalQuestions > 0 && record.score === record.totalQuestions
				state.masteryByKey.set(masteryKey, {
					userId: record.userId,
					conceptId: record.conceptId,
					attemptsCount: (existingMastery?.attemptsCount ?? 0) + 1,
					correctCount:
						(existingMastery?.correctCount ?? 0) + (isFullScore ? 1 : 0),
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
