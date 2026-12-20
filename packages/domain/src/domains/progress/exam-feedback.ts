import { normalizeConceptSearchToken, type Subject } from "../../curriculum"
import type { MockExam } from "../../rpc/admin-rpcs"
import type { StudentExamAttemptSummary } from "./learning-loop-schemas"

export type ExamSubmissionFeedbackKind =
	| "improved_new_best"
	| "improved"
	| "low_score_encourage"
	| "dropped_encourage"
	| "building_momentum"
	| "steady_good"
	| "excellent"

export type ExamSubmissionFeedbackTone = "positive" | "encourage" | "neutral"

export interface ExamSubmissionFeedback {
	readonly kind: ExamSubmissionFeedbackKind
	readonly tone: ExamSubmissionFeedbackTone
	readonly currentScoreOutOf10: number
	readonly previousScoreOutOf10?: number | undefined
	readonly bestScoreOutOf10: number
	readonly scoreDelta?: number | undefined
	readonly attemptNumber: number
	readonly isNewPersonalBest: boolean
}

export type ExamAttemptStatusFilter =
	| "all"
	| "not_attempted"
	| "attempted"
	| "needs_improvement"

export type ExamLibrarySortOrder =
	| "default"
	| "lowest_score"
	| "highest_score"
	| "title"

export interface ExamLibraryFilterCriteria {
	readonly query: string
	readonly subject: "all" | Subject
	readonly gradeOrTrack: "all" | string
	readonly attemptStatus: ExamAttemptStatusFilter
	readonly sortBy: ExamLibrarySortOrder
}

export interface ExamLibraryProgressSummary {
	readonly totalExams: number
	readonly attemptedExamsCount: number
	readonly averageLastScoreOutOf10: number | null
	readonly totalAttemptsCount: number
	readonly completionPercent: number
}

export function normalizeExamScoreOutOf10(
	totalScore: number,
	maxScore: number
): number {
	const rawScoreOutOf10 =
		maxScore > 0
			? Number(((totalScore / maxScore) * 10).toFixed(2))
			: totalScore
	return Number.isFinite(rawScoreOutOf10)
		? Math.min(10, Math.max(0, rawScoreOutOf10))
		: 0
}

function classifyExamFeedback(input: {
	readonly currentScoreOutOf10: number
	readonly previousScoreOutOf10: number | undefined
	readonly prevBest: number | undefined
	readonly attemptNumber: number
}): ExamSubmissionFeedback {
	const clampedCurrent = Number.isFinite(input.currentScoreOutOf10)
		? Math.min(10, Math.max(0, Number(input.currentScoreOutOf10.toFixed(2))))
		: 0
	const previousScoreOutOf10 = input.previousScoreOutOf10
	const scoreDelta =
		previousScoreOutOf10 !== undefined
			? Number((clampedCurrent - previousScoreOutOf10).toFixed(2))
			: undefined
	const prevBest = input.prevBest
	const bestScoreOutOf10 =
		prevBest !== undefined
			? Math.max(prevBest, clampedCurrent)
			: clampedCurrent
	const isNewPersonalBest =
		prevBest !== undefined &&
		clampedCurrent >= Number((prevBest + 0.01).toFixed(2))

	let kind: ExamSubmissionFeedbackKind
	let tone: ExamSubmissionFeedbackTone

	if (scoreDelta !== undefined && scoreDelta >= 0.05) {
		kind = isNewPersonalBest ? "improved_new_best" : "improved"
		tone = "positive"
	} else if (clampedCurrent < 5) {
		kind = "low_score_encourage"
		tone = "encourage"
	} else if (scoreDelta !== undefined && scoreDelta <= -0.05) {
		kind = "dropped_encourage"
		tone = "encourage"
	} else if (clampedCurrent >= 8.5) {
		kind = "excellent"
		tone = "positive"
	} else if (clampedCurrent >= 6.5) {
		kind = "steady_good"
		tone = "neutral"
	} else {
		kind = "building_momentum"
		tone = "encourage"
	}

	return {
		kind,
		tone,
		currentScoreOutOf10: clampedCurrent,
		...(previousScoreOutOf10 !== undefined ? { previousScoreOutOf10 } : {}),
		bestScoreOutOf10,
		...(scoreDelta !== undefined ? { scoreDelta } : {}),
		attemptNumber: Math.max(1, input.attemptNumber),
		isNewPersonalBest
	}
}

export function evaluateExamSubmissionFeedback(input: {
	readonly currentScoreOutOf10: number
	readonly previousSummary?: StudentExamAttemptSummary | undefined
}): ExamSubmissionFeedback {
	return classifyExamFeedback({
		currentScoreOutOf10: input.currentScoreOutOf10,
		previousScoreOutOf10: input.previousSummary?.lastScoreOutOf10,
		prevBest: input.previousSummary?.bestScoreOutOf10,
		attemptNumber: (input.previousSummary?.attemptCount ?? 0) + 1
	})
}

export function evaluateExamSubmissionFeedbackFromSummary(
	summary: StudentExamAttemptSummary
): ExamSubmissionFeedback {
	return classifyExamFeedback({
		currentScoreOutOf10: summary.lastScoreOutOf10,
		previousScoreOutOf10: summary.previousScoreOutOf10,
		prevBest: summary.previousBestScoreOutOf10,
		attemptNumber: summary.attemptCount
	})
}

export function normalizeExamGradeKey(gradeOrTrack: string): string {
	const cleaned = normalizeConceptSearchToken(gradeOrTrack)
	if (/^\d{1,2}$/.test(cleaned)) {
		return `grade_${cleaned}`
	}
	const match = /^(?:lop|grade)[_\s-]*(\d{1,2})\b/.exec(cleaned)
	if (match !== null && match[1] !== undefined) {
		return `grade_${match[1]}`
	}
	return cleaned
}

export function filterAndSortPublishedExams(
	exams: ReadonlyArray<MockExam>,
	summariesByExamId: ReadonlyMap<string, StudentExamAttemptSummary>,
	criteria: ExamLibraryFilterCriteria
): ReadonlyArray<MockExam> {
	const normalizedQuery = normalizeConceptSearchToken(criteria.query)
	const normalizedGradeFilter =
		criteria.gradeOrTrack === "all"
			? "all"
			: normalizeExamGradeKey(criteria.gradeOrTrack)

	const filtered = exams.filter((exam) => {
		if (criteria.subject !== "all" && exam.subject !== criteria.subject) {
			return false
		}
		if (
			normalizedGradeFilter !== "all" &&
			normalizeExamGradeKey(exam.gradeOrTrack) !== normalizedGradeFilter
		) {
			return false
		}
		const summary = summariesByExamId.get(exam.examId)
		if (criteria.attemptStatus === "not_attempted" && summary !== undefined) {
			return false
		}
		if (criteria.attemptStatus === "attempted" && summary === undefined) {
			return false
		}
		if (
			criteria.attemptStatus === "needs_improvement" &&
			(summary === undefined || summary.lastScoreOutOf10 >= 7)
		) {
			return false
		}
		if (normalizedQuery.length > 0) {
			const haystack = normalizeConceptSearchToken(
				`${exam.title} ${exam.examId} ${exam.gradeOrTrack}`
			)
			if (!haystack.includes(normalizedQuery)) {
				return false
			}
		}
		return true
	})

	const sortBy = criteria.sortBy
	if (sortBy === "default") {
		return filtered
	}

	const sorted = [...filtered]
	sorted.sort((a, b) => {
		const summaryA = summariesByExamId.get(a.examId)
		const summaryB = summariesByExamId.get(b.examId)
		switch (sortBy) {
			case "lowest_score": {
				const scoreA = summaryA?.lastScoreOutOf10 ?? Number.POSITIVE_INFINITY
				const scoreB = summaryB?.lastScoreOutOf10 ?? Number.POSITIVE_INFINITY
				if (scoreA !== scoreB) {
					return scoreA - scoreB
				}
				return a.title.localeCompare(b.title)
			}
			case "highest_score": {
				const scoreA = summaryA?.lastScoreOutOf10 ?? -1
				const scoreB = summaryB?.lastScoreOutOf10 ?? -1
				if (scoreA !== scoreB) {
					return scoreB - scoreA
				}
				return a.title.localeCompare(b.title)
			}
			case "title":
				return a.title.localeCompare(b.title)
		}
	})
	return sorted
}

export function computeExamLibraryProgress(
	exams: ReadonlyArray<MockExam>,
	summaries: ReadonlyArray<StudentExamAttemptSummary>
): ExamLibraryProgressSummary {
	const totalExams = exams.length
	if (totalExams === 0) {
		return {
			totalExams: 0,
			attemptedExamsCount: 0,
			averageLastScoreOutOf10: null,
			totalAttemptsCount: 0,
			completionPercent: 0
		}
	}
	const visibleExamIds = new Set<string>(
		exams.map((exam) => String(exam.examId))
	)
	const visibleSummaryByExamId = new Map<string, StudentExamAttemptSummary>()
	for (const item of summaries) {
		if (!visibleExamIds.has(item.examId)) {
			continue
		}
		const prev = visibleSummaryByExamId.get(item.examId)
		if (prev === undefined || item.lastAttemptedAtEpochMs >= prev.lastAttemptedAtEpochMs) {
			visibleSummaryByExamId.set(item.examId, item)
		}
	}
	const visibleSummaries = Array.from(visibleSummaryByExamId.values())
	const attemptedExamsCount = visibleSummaries.length
	const totalAttemptsCount = visibleSummaries.reduce(
		(sum, item) => sum + item.attemptCount,
		0
	)
	const averageLastScoreOutOf10 =
		attemptedExamsCount > 0
			? Number(
					(
						visibleSummaries.reduce(
							(sum, item) => sum + item.lastScoreOutOf10,
							0
						) / attemptedExamsCount
					).toFixed(2)
				)
			: null
	const completionPercent = Math.round(
		(attemptedExamsCount / totalExams) * 100
	)
	return {
		totalExams,
		attemptedExamsCount,
		averageLastScoreOutOf10,
		totalAttemptsCount,
		completionPercent
	}
}
