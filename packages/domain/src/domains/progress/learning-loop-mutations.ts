import type { ConceptPack } from "../../curriculum"
import {
	ExamQuestionAnswer,
	scoreExamQuestion,
	scoreMockExam
} from "../../exam-scoring"
import { normalizeExamScoreOutOf10 } from "./exam-feedback"
import type { BackwardNodeId, ConceptId } from "../../ids"
import type { MockExam } from "../../rpc/admin-rpcs"
import type {
	ConceptMasteryRecord,
	StudentProgressSummary
} from "../../rpc/progress-rpcs"
import {
	ensureXpCounters,
	type LearningAttemptEvent,
	type StudentExamAttemptSummary,
	type StudentLearningLoopState,
	type StudentMistakeItem,
	type StudentMistakeSource,
	type XpActivityCounterState
} from "./learning-loop-schemas"

export const MIN_PRACTICE_REPAIR_XP_COOLDOWN_MS = 15_000

function sanitizeEpochMs(
	timestampEpochMs: number | undefined,
	fallbackMs: number = Date.now()
): number {
	const candidate = timestampEpochMs ?? fallbackMs
	return Number.isFinite(candidate) ? Math.trunc(candidate) : Math.trunc(fallbackMs)
}

function sanitizeNonNegativeIntCount(count: number | undefined): number {
	if (count === undefined) {
		return 1
	}
	if (!Number.isFinite(count)) {
		return 0
	}
	return Math.max(0, Math.trunc(count))
}

function addUniqueString(
	list: ReadonlyArray<string>,
	value: string
): ReadonlyArray<string> {
	return list.includes(value) ? list : [...list, value]
}

function buildMistakeId(event: {
	readonly conceptId: ConceptId
	readonly source: StudentMistakeSource
	readonly exerciseId?: string | undefined
	readonly failedNodeId?: BackwardNodeId | undefined
	readonly problemTypeId?: string | undefined
}): string {
	const targetKey =
		event.exerciseId ??
		event.failedNodeId ??
		event.problemTypeId ??
		"concept-root"
	return `mistake:${event.conceptId}:${event.source}:${targetKey}`
}

function recomputeSummary(
	prevSummary: StudentProgressSummary,
	mastery: ReadonlyArray<ConceptMasteryRecord>,
	mistakeQueue: ReadonlyArray<StudentMistakeItem>
): StudentProgressSummary {
	const pendingConceptIds = new Set<ConceptId>(
		mistakeQueue
			.filter((m) => m.status === "needs_repair")
			.map((m) => m.conceptId)
	)

	let masteredConceptCount = 0
	for (const record of mastery) {
		const hasPendingMistake = pendingConceptIds.has(record.conceptId)
		const accuracy =
			record.attemptsCount > 0 ? record.correctCount / record.attemptsCount : 0
		if (!hasPendingMistake && record.correctCount > 0 && accuracy >= 0.7) {
			masteredConceptCount += 1
		} else if (
			hasPendingMistake ||
			(record.correctCount === 0 && record.attemptsCount > 0)
		) {
			pendingConceptIds.add(record.conceptId)
		}
	}

	return {
		...prevSummary,
		masteredConceptCount,
		needsReviewConceptIds: Array.from(pendingConceptIds)
	}
}

export function recordConceptAttemptOutcome(
	state: StudentLearningLoopState,
	event: LearningAttemptEvent
): StudentLearningLoopState {
	const now = sanitizeEpochMs(event.timestampEpochMs)
	const isFullAssessmentAttempt =
		event.source === "practice_exercise" || event.source === "mock_exam"
	const existingMastery = state.mastery.find(
		(m) => m.conceptId === event.conceptId
	)
	const isCountedAttempt = isFullAssessmentAttempt || !event.isCorrect
	const shouldClearFailedNode =
		!isCountedAttempt && existingMastery?.lastFailedNodeId !== undefined
	const shouldUpdateMastery = isCountedAttempt || shouldClearFailedNode
	const updatedMasteryRecord: ConceptMasteryRecord | undefined =
		shouldUpdateMastery
			? {
					userId: state.summary.userId,
					conceptId: event.conceptId,
					attemptsCount:
						(existingMastery?.attemptsCount ?? 0) + (isCountedAttempt ? 1 : 0),
					correctCount:
						(existingMastery?.correctCount ?? 0) +
						(isFullAssessmentAttempt && event.isCorrect ? 1 : 0),
					lastFailedNodeId: event.isCorrect
						? undefined
						: (event.failedNodeId ?? existingMastery?.lastFailedNodeId),
					updatedAtEpochMs: now
				}
			: existingMastery

	const nextMastery =
		updatedMasteryRecord === undefined
			? state.mastery
			: existingMastery !== undefined
				? state.mastery.map((m) =>
						m.conceptId === event.conceptId ? updatedMasteryRecord : m
					)
				: [...state.mastery, updatedMasteryRecord]

	const mistakeId = buildMistakeId(event)
	const hadPriorMistakeForTarget = state.mistakeQueue.some(
		(item) =>
			item.mistakeId === mistakeId ||
			(event.exerciseId !== undefined &&
				item.conceptId === event.conceptId &&
				item.exerciseId === event.exerciseId)
	)
	let nextMistakeQueue: ReadonlyArray<StudentMistakeItem>
	let newlyRepairedIds: ReadonlyArray<string> = []

	if (!event.isCorrect) {
		const existingMistake = state.mistakeQueue.find(
			(item) => item.mistakeId === mistakeId
		)
		const upserted: StudentMistakeItem = {
			mistakeId,
			conceptId: event.conceptId,
			conceptTitle: event.conceptTitle,
			subject: event.subject,
			...(event.problemTypeId !== undefined
				? { problemTypeId: event.problemTypeId }
				: {}),
			...(event.problemTypeTitle !== undefined
				? { problemTypeTitle: event.problemTypeTitle }
				: {}),
			...(event.exerciseId !== undefined
				? { exerciseId: event.exerciseId }
				: {}),
			...(event.failedNodeId !== undefined
				? { failedNodeId: event.failedNodeId }
				: {}),
			source: event.source,
			promptSummary: event.promptSummary,
			repairHintMarkdown: event.repairHintMarkdown,
			failureCount: (existingMistake?.failureCount ?? 0) + 1,
			status: "needs_repair",
			lastFailedAtEpochMs: now
		}

		nextMistakeQueue =
			existingMistake !== undefined
				? state.mistakeQueue.map((item) =>
						item.mistakeId === mistakeId ? upserted : item
					)
				: [upserted, ...state.mistakeQueue]
	} else {
		nextMistakeQueue = state.mistakeQueue.map((item) => {
			const matchesExactId = item.mistakeId === mistakeId
			const matchesExercise =
				event.exerciseId !== undefined &&
				item.conceptId === event.conceptId &&
				item.source === event.source &&
				item.exerciseId === event.exerciseId
			if (
				(matchesExactId || matchesExercise) &&
				item.status === "needs_repair"
			) {
				const eligibleForRepairXp =
					event.source !== "practice_exercise" ||
					now - item.lastFailedAtEpochMs >= MIN_PRACTICE_REPAIR_XP_COOLDOWN_MS
				if (eligibleForRepairXp) {
					newlyRepairedIds = addUniqueString(newlyRepairedIds, item.mistakeId)
				}
				return {
					...item,
					status: "repaired" as const,
					repairedAtEpochMs: now
				}
			}
			return item
		})
	}

	const prevCounters = ensureXpCounters(state)
	let nextCounters: XpActivityCounterState = {
		...prevCounters,
		repairedMistakeIds: newlyRepairedIds.reduce(
			(acc, id) => addUniqueString(acc, id),
			prevCounters.repairedMistakeIds
		)
	}

	if (event.isCorrect) {
		if (event.source === "backward_stepper" && event.isTreeComplete !== false) {
			nextCounters = {
				...nextCounters,
				completedBackwardTreeConceptIds: addUniqueString(
					nextCounters.completedBackwardTreeConceptIds,
					event.conceptId
				)
			}
		}
		if (event.isMethodRecognitionPass === true && !hadPriorMistakeForTarget) {
			nextCounters = {
				...nextCounters,
				passedMethodRecognitionConceptIds: addUniqueString(
					nextCounters.passedMethodRecognitionConceptIds,
					`${event.conceptId}:${event.problemTypeId ?? "default"}`
				)
			}
		}
		if (
			event.source === "practice_exercise" &&
			event.exerciseId !== undefined
		) {
			const tier = event.exerciseDifficulty ?? "basic"
			if (tier === "basic") {
				nextCounters = {
					...nextCounters,
					solvedBasicExerciseIds: addUniqueString(
						nextCounters.solvedBasicExerciseIds,
						event.exerciseId
					)
				}
			} else if (tier === "intermediate") {
				nextCounters = {
					...nextCounters,
					solvedIntermediateExerciseIds: addUniqueString(
						nextCounters.solvedIntermediateExerciseIds,
						event.exerciseId
					)
				}
			} else {
				nextCounters = {
					...nextCounters,
					solvedAdvancedExerciseIds: addUniqueString(
						nextCounters.solvedAdvancedExerciseIds,
						event.exerciseId
					)
				}
			}
		}
	}

	return {
		...state,
		summary: recomputeSummary(state.summary, nextMastery, nextMistakeQueue),
		mastery: nextMastery,
		mistakeQueue: nextMistakeQueue,
		xpCounters: nextCounters
	}
}

export function recordMockExamAttemptOutcome(
	state: StudentLearningLoopState,
	exam: MockExam,
	answers: ReadonlyArray<ExamQuestionAnswer>,
	catalog: ReadonlyArray<ConceptPack> = [],
	submittedAtEpochMs = Date.now()
): StudentLearningLoopState {
	if (exam.hasOfficialAnswerKey === false) {
		return state
	}
	const safeSubmittedAtMs = sanitizeEpochMs(submittedAtEpochMs)
	const scoreSummary = scoreMockExam(exam, answers)
	const normalizedScoreOutOf10 = normalizeExamScoreOutOf10(
		scoreSummary.totalScore,
		scoreSummary.maxScore
	)
	const prevExamCount = Math.max(0, state.summary.completedExamCount)
	const prevAverageScore = Number.isFinite(state.summary.averageScore)
		? Math.max(0, state.summary.averageScore)
		: 0

	const answersById = new Map(answers.map((a) => [a.questionId, a]))
	const answeredCount = exam.questions.filter((question) => {
		const ans = answersById.get(question.questionId)
		if (ans === undefined) {
			return false
		}
		return ExamQuestionAnswer.match(ans, {
			MultipleChoiceAnswer: () => true,
			ShortResponseAnswer: (sr) => sr.rawText.trim().length > 0,
			TrueFalseClusterAnswer: (tf) =>
				tf.choices.some((choice) => choice !== null)
		})
	}).length
	const totalQuestions = Math.max(1, exam.questions.length)
	const answeredRatio = answeredCount / totalQuestions

	const prevCounters = ensureXpCounters(state)
	const existingExamScore = prevCounters.completedMockExamScores.find(
		(entry) => entry.examId === exam.examId
	)
	const alreadyScoredExam = existingExamScore !== undefined
	const isQualifyingAttempt = answeredRatio >= 0.5
	const nextMockExamScores = isQualifyingAttempt
		? alreadyScoredExam
			? prevCounters.completedMockExamScores.map((entry) =>
					entry.examId === exam.examId
						? {
								...entry,
								scoreOutOf10: Math.max(
									entry.scoreOutOf10,
									normalizedScoreOutOf10
								)
							}
						: entry
				)
			: [
					...prevCounters.completedMockExamScores,
					{
						examId: exam.examId,
						scoreOutOf10: normalizedScoreOutOf10
					}
				]
		: prevCounters.completedMockExamScores

	const nextExamCount = isQualifyingAttempt
		? alreadyScoredExam
			? Math.max(prevExamCount, nextMockExamScores.length)
			: prevExamCount + 1
		: prevExamCount

	let nextAverageScore = prevAverageScore
	if (isQualifyingAttempt) {
		if (nextExamCount > 0 && nextMockExamScores.length === nextExamCount) {
			const exactSum = nextMockExamScores.reduce(
				(acc, entry) => acc + entry.scoreOutOf10,
				0
			)
			nextAverageScore = Number(
				Math.min(10, Math.max(0, exactSum / nextExamCount)).toFixed(2)
			)
		} else if (alreadyScoredExam) {
			const updatedScore = Math.max(
				existingExamScore.scoreOutOf10,
				normalizedScoreOutOf10
			)
			const totalScorePoints = Math.max(
				0,
				prevAverageScore * prevExamCount -
					existingExamScore.scoreOutOf10 +
					updatedScore
			)
			nextAverageScore =
				nextExamCount > 0
					? Number(
							Math.min(10, Math.max(0, totalScorePoints / nextExamCount)).toFixed(2)
						)
					: 0
		} else {
			const totalScorePoints =
				prevAverageScore * prevExamCount + normalizedScoreOutOf10
			nextAverageScore =
				nextExamCount > 0
					? Number(
							Math.min(10, Math.max(0, totalScorePoints / nextExamCount)).toFixed(2)
						)
					: 0
		}
	}

	const prevAttemptSummaries = state.examAttemptSummaries ?? []
	const prevAttemptSummary = prevAttemptSummaries.find(
		(entry) => entry.examId === exam.examId
	)
	const nextAttemptSummary: StudentExamAttemptSummary = {
		examId: exam.examId,
		attemptCount: (prevAttemptSummary?.attemptCount ?? 0) + 1,
		lastScoreOutOf10: normalizedScoreOutOf10,
		lastRawScore: scoreSummary.totalScore,
		lastMaxScore: scoreSummary.maxScore,
		lastCorrectCount: scoreSummary.correctQuestionCount,
		lastTotalQuestions: exam.questions.length,
		bestScoreOutOf10:
			prevAttemptSummary !== undefined
				? Math.max(prevAttemptSummary.bestScoreOutOf10, normalizedScoreOutOf10)
				: normalizedScoreOutOf10,
		...(prevAttemptSummary !== undefined
			? {
					previousScoreOutOf10: prevAttemptSummary.lastScoreOutOf10,
					previousBestScoreOutOf10: prevAttemptSummary.bestScoreOutOf10
				}
			: {}),
		lastAttemptedAtEpochMs: safeSubmittedAtMs
	}
	const nextAttemptSummaries = [
		nextAttemptSummary,
		...prevAttemptSummaries.filter((entry) => entry.examId !== exam.examId)
	]

	let nextState: StudentLearningLoopState = {
		...state,
		summary: {
			...state.summary,
			completedExamCount: nextExamCount,
			averageScore: nextAverageScore
		},
		xpCounters: {
			...prevCounters,
			completedMockExamScores: nextMockExamScores
		},
		examAttemptSummaries: nextAttemptSummaries
	}

	const catalogById = new Map(catalog.map((pack) => [pack.conceptId, pack]))

	for (const question of exam.questions) {
		const conceptId = question.conceptId
		if (conceptId === undefined) {
			continue
		}
		const pack = catalogById.get(conceptId)
		const detail = scoreExamQuestion(
			question,
			answersById.get(question.questionId),
			{ subject: pack?.subject ?? exam.subject }
		)
		nextState = recordConceptAttemptOutcome(nextState, {
			conceptId,
			conceptTitle: pack?.title ?? String(conceptId),
			subject: pack?.subject ?? exam.subject,
			exerciseId: question.questionId,
			...(question.backwardTree !== undefined
				? { failedNodeId: question.backwardTree.goalNodeId }
				: {}),
			source: "mock_exam",
			isCorrect: detail.isFullyCorrect,
			promptSummary: `${exam.title} • ${question.questionId}`,
			repairHintMarkdown: question.explanationMarkdown,
			timestampEpochMs: safeSubmittedAtMs
		})
	}

	return nextState
}

export function markMistakeRepaired(
	state: StudentLearningLoopState,
	mistakeId: string,
	repairedAtEpochMs = Date.now()
): StudentLearningLoopState {
	const safeRepairedAtMs = sanitizeEpochMs(repairedAtEpochMs)
	const target = state.mistakeQueue.find((m) => m.mistakeId === mistakeId)
	if (target === undefined || target.status !== "needs_repair") {
		return state
	}
	const nextMistakeQueue = state.mistakeQueue.map((item) =>
		item.mistakeId === mistakeId
			? {
					...item,
					status: "repaired" as const,
					repairedAtEpochMs: safeRepairedAtMs
				}
			: item
	)

	const shouldAdjustMasteryCounts =
		target.source === "practice_exercise" || target.source === "mock_exam"
	const nextMastery = state.mastery.map((m) =>
		m.conceptId === target.conceptId
			? {
					...m,
					attemptsCount: shouldAdjustMasteryCounts
						? m.attemptsCount + 1
						: m.attemptsCount,
					correctCount: shouldAdjustMasteryCounts
						? m.correctCount + 1
						: m.correctCount,
					lastFailedNodeId: undefined,
					updatedAtEpochMs: safeRepairedAtMs
				}
			: m
	)

	const prevCounters = ensureXpCounters(state)
	const eligibleForRepairXp =
		target.source !== "practice_exercise" ||
		safeRepairedAtMs - target.lastFailedAtEpochMs >=
			MIN_PRACTICE_REPAIR_XP_COOLDOWN_MS
	const nextCounters = {
		...prevCounters,
		repairedMistakeIds: eligibleForRepairXp
			? addUniqueString(prevCounters.repairedMistakeIds, mistakeId)
			: prevCounters.repairedMistakeIds
	}

	return {
		...state,
		summary: recomputeSummary(state.summary, nextMastery, nextMistakeQueue),
		mastery: nextMastery,
		mistakeQueue: nextMistakeQueue,
		xpCounters: nextCounters
	}
}

export function reopenRepairedMistake(
	state: StudentLearningLoopState,
	mistakeId: string
): StudentLearningLoopState {
	const target = state.mistakeQueue.find((m) => m.mistakeId === mistakeId)
	if (target === undefined || target.status !== "repaired") {
		return state
	}
	const nextMistakeQueue = state.mistakeQueue.map((item) => {
		if (item.mistakeId !== mistakeId) {
			return item
		}
		const { repairedAtEpochMs: _removed, ...rest } = item
		return {
			...rest,
			status: "needs_repair" as const
		}
	})
	const shouldAdjustMasteryCounts =
		target.source === "practice_exercise" || target.source === "mock_exam"
	const nextMastery = state.mastery.map((m) =>
		m.conceptId === target.conceptId
			? {
					...m,
					attemptsCount: shouldAdjustMasteryCounts
						? Math.max(0, m.attemptsCount - 1)
						: m.attemptsCount,
					correctCount: shouldAdjustMasteryCounts
						? Math.max(0, m.correctCount - 1)
						: m.correctCount,
					lastFailedNodeId: target.failedNodeId ?? m.lastFailedNodeId
				}
			: m
	)
	const prevCounters = ensureXpCounters(state)
	const nextCounters: XpActivityCounterState = {
		...prevCounters,
		repairedMistakeIds: prevCounters.repairedMistakeIds.filter(
			(id) => id !== mistakeId
		)
	}
	return {
		...state,
		summary: recomputeSummary(state.summary, nextMastery, nextMistakeQueue),
		mastery: nextMastery,
		mistakeQueue: nextMistakeQueue,
		xpCounters: nextCounters
	}
}

export function recordWhatIfTwistOutcome(
	state: StudentLearningLoopState,
	exerciseId: string,
	isCorrect: boolean
): StudentLearningLoopState {
	if (!isCorrect) {
		return state
	}
	const prevCounters = ensureXpCounters(state)
	return {
		...state,
		xpCounters: {
			...prevCounters,
			passedWhatIfTwistIds: addUniqueString(
				prevCounters.passedWhatIfTwistIds,
				exerciseId
			)
		}
	}
}

export type CommunityXpActivityEvent =
	| {
			readonly kind: "question_posted"
			readonly conceptIdOrTopicKey: string
	  }
	| {
			readonly kind: "reply_posted"
			readonly threadId: string
			readonly isBackwardChainHint: boolean
	  }
	| {
			readonly kind: "helpful_vote_received"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "teacher_endorsement_received"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "analogy_submitted"
	  }
	| {
			readonly kind: "analogy_upvote_received"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "analogy_approved"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "content_contribution_approved"
			readonly count?: number | undefined
	  }
	| {
			readonly kind: "exam_proposal_submitted"
			readonly proposalKey: string
			readonly hasExplanation: boolean
	  }
	| {
			readonly kind: "exam_proposal_peer_vote"
			readonly count?: number | undefined
	  }

export function recordCommunityXpActivity(
	state: StudentLearningLoopState,
	event: CommunityXpActivityEvent
): StudentLearningLoopState {
	const prev = ensureXpCounters(state)
	switch (event.kind) {
		case "question_posted":
			return {
				...state,
				xpCounters: {
					...prev,
					askedQuestionConceptIds: addUniqueString(
						prev.askedQuestionConceptIds,
						event.conceptIdOrTopicKey
					)
				}
			}
		case "reply_posted":
			return {
				...state,
				xpCounters: {
					...prev,
					repliedThreadIds: addUniqueString(
						prev.repliedThreadIds,
						event.threadId
					),
					backwardHintReplyCount:
						prev.backwardHintReplyCount + (event.isBackwardChainHint ? 1 : 0)
				}
			}
		case "helpful_vote_received":
			return {
				...state,
				xpCounters: {
					...prev,
					helpfulVotesReceived:
						prev.helpfulVotesReceived + sanitizeNonNegativeIntCount(event.count)
				}
			}
		case "teacher_endorsement_received":
			return {
				...state,
				xpCounters: {
					...prev,
					teacherEndorsementsReceived:
						prev.teacherEndorsementsReceived +
						sanitizeNonNegativeIntCount(event.count)
				}
			}
		case "analogy_submitted":
			return {
				...state,
				xpCounters: {
					...prev,
					submittedAnalogyCount: prev.submittedAnalogyCount + 1
				}
			}
		case "analogy_upvote_received":
			return {
				...state,
				xpCounters: {
					...prev,
					analogyUpvotesReceived:
						prev.analogyUpvotesReceived +
						sanitizeNonNegativeIntCount(event.count)
				}
			}
		case "analogy_approved":
			return {
				...state,
				xpCounters: {
					...prev,
					approvedAnalogyCount:
						prev.approvedAnalogyCount + sanitizeNonNegativeIntCount(event.count)
				}
			}
		case "content_contribution_approved":
			return {
				...state,
				xpCounters: {
					...prev,
					approvedContentContributionCount:
						prev.approvedContentContributionCount +
						sanitizeNonNegativeIntCount(event.count)
				}
			}
		case "exam_proposal_submitted":
			if (!event.hasExplanation) {
				return state
			}
			return {
				...state,
				xpCounters: {
					...prev,
					submittedExamProposalIds: addUniqueString(
						prev.submittedExamProposalIds,
						event.proposalKey
					)
				}
			}
		case "exam_proposal_peer_vote":
			return {
				...state,
				xpCounters: {
					...prev,
					examProposalPeerVotes:
						prev.examProposalPeerVotes +
						sanitizeNonNegativeIntCount(event.count)
				}
			}
	}
}
