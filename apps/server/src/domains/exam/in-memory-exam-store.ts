import {
	ExamAlreadySubmittedError,
	ExamAttemptId,
	ExamAttemptNotFoundError,
	type ExamAttemptRecord,
	type ExamId,
	ExamNotFoundError,
	ExamTimeExpiredError,
	type MockExam,
	type MockExamSummary,
	scoreMockExam
} from "@ahademy/domain"
import { Effect, Option, Random } from "effect"
import {
	conceptMasteryKey,
	type ExamProgressMemoryState
} from "./exam-attempt-state"
import { type ExamFilter, ExamStore } from "./exam-store"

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

const matchesExamFilter = (
	exam: Pick<MockExamSummary, "stage" | "gradeOrTrack" | "subject">,
	filter: ExamFilter
): boolean => {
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
}

export const makeExamStoreService = (state: ExamProgressMemoryState) => {
	const cachedMetaById = new Map<
		ExamId,
		{ readonly examRef: MockExam; readonly updatedAtMs: number }
	>()

	const storeExamInCacheIfFresher = (
		exam: MockExam,
		updatedAtMs: number
	): MockExam => {
		const currentCached = state.examsById.get(exam.examId)
		if (currentCached !== undefined) {
			if (currentCached.version > exam.version) {
				return currentCached
			}
			if (currentCached.version === exam.version) {
				const currentMeta = cachedMetaById.get(exam.examId)
				if (
					currentMeta !== undefined &&
					currentMeta.examRef === currentCached &&
					currentMeta.updatedAtMs > updatedAtMs
				) {
					return currentCached
				}
			}
		}
		state.examsById.set(exam.examId, exam)
		cachedMetaById.set(exam.examId, {
			examRef: exam,
			updatedAtMs
		})
		return exam
	}

	const resolveExamById = (
		examId: ExamId
	): Effect.Effect<MockExam, ExamNotFoundError> =>
		Effect.gen(function*() {
			const cached = state.examsById.get(examId)
			if (state.indexRepo !== undefined && state.r2Reader !== undefined) {
				const row = yield* state.indexRepo.getExamIndexRow(examId)
				if (row !== undefined) {
					const rowUpdatedAtMs = row.updatedAt.getTime()
					const cachedMeta = cachedMetaById.get(examId)
					const isCacheFresh =
						cached !== undefined &&
						(cached.version > row.version ||
							(cached.version === row.version &&
								cachedMeta !== undefined &&
								cachedMeta.examRef === cached &&
								cachedMeta.updatedAtMs >= rowUpdatedAtMs))
					if (isCacheFresh) {
						return cached
					}
					const loadedOpt = yield* state.r2Reader
						.readExamPack(row.examId, row.version)
						.pipe(Effect.option)
					if (Option.isSome(loadedOpt)) {
						return storeExamInCacheIfFresher(loadedOpt.value, rowUpdatedAtMs)
					}
				}
			}
			if (cached !== undefined) {
				return cached
			}
			return yield* new ExamNotFoundError({ examId })
		})

	const hydrateMatchingExamRows = (filter: ExamFilter) =>
		Effect.gen(function*() {
			const fallbackSummariesById = new Map<ExamId, MockExamSummary>()
			if (state.indexRepo !== undefined) {
				const rows = yield* state.indexRepo.listExamIndexRows(filter)
				const rowsToHydrate = rows.filter((row) => {
					if (!matchesExamFilter(row, filter)) {
						return false
					}
					const cached = state.examsById.get(row.examId)
					if (cached === undefined || row.version > cached.version) {
						return true
					}
					if (row.version < cached.version) {
						return false
					}
					const cachedMeta = cachedMetaById.get(row.examId)
					return (
						cachedMeta === undefined ||
						cachedMeta.examRef !== cached ||
						row.updatedAt.getTime() > cachedMeta.updatedAtMs
					)
				})
				if (state.r2Reader !== undefined) {
					const r2Reader = state.r2Reader
					const results = yield* Effect.forEach(
						rowsToHydrate,
						(row) =>
							r2Reader.readExamPack(row.examId, row.version).pipe(
								Effect.map((exam) => {
									const storedExam = storeExamInCacheIfFresher(
										exam,
										row.updatedAt.getTime()
									)
									return { _tag: "Loaded" as const, exam: storedExam }
								}),
								Effect.orElseSucceed(() => ({
									_tag: "Fallback" as const,
									summary: {
										examId: row.examId,
										title: row.title,
										stage: row.stage,
										gradeOrTrack: row.gradeOrTrack,
										subject: row.subject,
										durationSeconds: row.durationSeconds,
										questionCount: 0,
										version: row.version
									} satisfies MockExamSummary
								}))
							),
						{ concurrency: 8 }
					)
					for (const item of results) {
						if (item._tag === "Fallback") {
							fallbackSummariesById.set(item.summary.examId, item.summary)
						}
					}
				} else {
					for (const row of rowsToHydrate) {
						fallbackSummariesById.set(row.examId, {
							examId: row.examId,
							title: row.title,
							stage: row.stage,
							gradeOrTrack: row.gradeOrTrack,
							subject: row.subject,
							durationSeconds: row.durationSeconds,
							questionCount: 0,
							version: row.version
						})
					}
				}
			}
			const exams: Array<MockExam> = []
			for (const exam of state.examsById.values()) {
				if (matchesExamFilter(exam, filter)) {
					exams.push(exam)
				}
			}
			return { exams, fallbackSummariesById }
		})

	return ExamStore.of({
		listMockExams: Effect.fn("ExamStore.listMockExams")(function*(filter) {
			const { exams, fallbackSummariesById } =
				yield* hydrateMatchingExamRows(filter)
			const summariesById = new Map<ExamId, MockExamSummary>()
			for (const exam of exams) {
				summariesById.set(exam.examId, toExamSummary(exam))
			}
			for (const [examId, summary] of fallbackSummariesById.entries()) {
				const existing = summariesById.get(examId)
				if (existing === undefined || summary.version > existing.version) {
					summariesById.set(examId, summary)
				}
			}
			return Array.from(summariesById.values())
		}),
		listMockExamPacks: Effect.fn("ExamStore.listMockExamPacks")(function*(
			filter
		) {
			const { exams } = yield* hydrateMatchingExamRows(filter)
			return exams
		}),
		startExamAttempt: Effect.fn("ExamStore.startExamAttempt")(function*({
			examId,
			startedAtEpochMs,
			userId
		}) {
			const exam = yield* resolveExamById(examId)
			const attemptNumber = state.nextAttemptNumber()
			const randomSuffix = yield* Random.nextIntBetween(0x10000000, 0xffffffff)
			const attemptId = ExamAttemptId.makeUnsafe(
				`attempt-${examId}-${attemptNumber}-${randomSuffix.toString(16)}`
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
			attemptId,
			userId
		}) {
			const existing = state.attemptsById.get(attemptId)
			if (!existing || (userId !== undefined && existing.userId !== userId)) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			if (existing.submittedAtEpochMs !== undefined) {
				return yield* new ExamAlreadySubmittedError({ attemptId })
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
			submittedAtEpochMs,
			userId
		}) {
			const existing = state.attemptsById.get(attemptId)
			if (!existing || (userId !== undefined && existing.userId !== userId)) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			if (existing.submittedAtEpochMs !== undefined) {
				return yield* new ExamAlreadySubmittedError({ attemptId })
			}
			const exam = yield* resolveExamById(existing.examId)
			// Re-verify attempt state after async exam resolution so concurrent submissions cannot double-score or double-count mastery.
			const latest = state.attemptsById.get(attemptId)
			if (!latest || (userId !== undefined && latest.userId !== userId)) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			if (latest.submittedAtEpochMs !== undefined) {
				return yield* new ExamAlreadySubmittedError({ attemptId })
			}

			const rawElapsedSeconds =
				(submittedAtEpochMs - latest.startedAtEpochMs) / 1000
			const allowedSecondsWithGrace =
				exam.durationSeconds + NETWORK_GRACE_SECONDS
			if (
				!Number.isFinite(rawElapsedSeconds) ||
				submittedAtEpochMs < latest.startedAtEpochMs ||
				rawElapsedSeconds > allowedSecondsWithGrace
			) {
				return yield* new ExamTimeExpiredError({
					attemptId,
					allowedSecondsWithGrace,
					elapsedSeconds: rawElapsedSeconds
				})
			}

			const scoreSummary = scoreMockExam(exam, answers)
			const updatedAttempt: ExamAttemptRecord = {
				...latest,
				submittedAtEpochMs,
				answers: [...answers],
				scoreSummary
			}
			state.attemptsById.set(attemptId, updatedAttempt)

			if (exam.hasOfficialAnswerKey !== false) {
				const questionsById = new Map(
					exam.questions.map((question) => [question.questionId, question])
				)
				for (const detail of scoreSummary.details) {
					const question = questionsById.get(detail.questionId)
					if (question?.conceptId === undefined) {
						continue
					}
					const key = conceptMasteryKey(latest.userId, question.conceptId)
					const prev = state.masteryByKey.get(key)
					const failedNodeId = !detail.isFullyCorrect
						? question.backwardTree?.goalNodeId
						: prev?.lastFailedNodeId
					state.masteryByKey.set(key, {
						userId: latest.userId,
						conceptId: question.conceptId,
						attemptsCount: (prev?.attemptsCount ?? 0) + 1,
						correctCount:
							(prev?.correctCount ?? 0) + (detail.isFullyCorrect ? 1 : 0),
						lastFailedNodeId: failedNodeId,
						updatedAtEpochMs: submittedAtEpochMs
					})
				}
			}

			return {
				attempt: updatedAttempt,
				exam,
				scoreSummary
			}
		}),
		getExamAttemptReview: Effect.fn("ExamStore.getExamAttemptReview")(function*(
			attemptId,
			userId
		) {
			const initialAttempt = state.attemptsById.get(attemptId)
			if (
				!initialAttempt ||
				(userId !== undefined && initialAttempt.userId !== userId)
			) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			const exam = yield* resolveExamById(initialAttempt.examId)
			const latestAttempt = state.attemptsById.get(attemptId)
			if (
				!latestAttempt ||
				(userId !== undefined && latestAttempt.userId !== userId)
			) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			const scoreSummary =
				latestAttempt.scoreSummary ?? scoreMockExam(exam, latestAttempt.answers)
			return {
				attempt: latestAttempt,
				exam,
				scoreSummary
			}
		})
	})
}
