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
	const lastEvictedRefById = new Map<ExamId, MockExam>()

	const wasEvictedByFallback = (
		examId: ExamId,
		preReadCached: MockExam,
		preReadUpdatedAt: number | undefined
	): boolean => {
		if (lastEvictedRefById.get(examId) !== preReadCached) {
			return false
		}
		// If an admin subsequently deleted the exam, AdminStore clears sharedExamUpdatedAtById.
		if (
			preReadUpdatedAt !== undefined &&
			state.sharedExamUpdatedAtById !== undefined &&
			!state.sharedExamUpdatedAtById.has(examId)
		) {
			return false
		}
		return true
	}

	const getEffectiveCachedUpdatedAtMs = (
		examId: ExamId,
		cachedExam: MockExam
	): number | undefined => {
		const localMeta = cachedMetaById.get(examId)
		const localMs =
			localMeta !== undefined && localMeta.examRef === cachedExam
				? localMeta.updatedAtMs
				: undefined
		const sharedMs = state.sharedExamUpdatedAtById?.get(examId)
		if (localMs !== undefined && sharedMs !== undefined) {
			return Math.max(localMs, sharedMs)
		}
		return localMs ?? sharedMs
	}

	const storeExamInCacheIfCurrent = (
		exam: MockExam,
		updatedAtMs: number,
		snapshotRefAtStart: MockExam | undefined,
		snapshotUpdatedAtAtStart: number | undefined
	): MockExam => {
		const currentCached = state.examsById.get(exam.examId)
		const currentUpdatedAtMs =
			currentCached !== undefined
				? getEffectiveCachedUpdatedAtMs(exam.examId, currentCached)
				: undefined
		// Do not let an in-flight read overwrite a fresher local mutation or resurrect a deleted exam.
		if (
			currentCached !== snapshotRefAtStart ||
			currentUpdatedAtMs !== snapshotUpdatedAtAtStart
		) {
			if (currentCached === undefined) {
				if (
					snapshotRefAtStart !== undefined &&
					wasEvictedByFallback(
						exam.examId,
						snapshotRefAtStart,
						snapshotUpdatedAtAtStart
					)
				) {
					// Transient cache eviction is not deletion: store the freshly read exam.
				} else {
					return exam
				}
			} else if (
				currentCached.version > exam.version ||
				(currentCached.version === exam.version &&
					(currentUpdatedAtMs === undefined ||
						currentUpdatedAtMs >= updatedAtMs))
			) {
				return currentCached
			}
		}
		lastEvictedRefById.delete(exam.examId)
		state.examsById.set(exam.examId, exam)
		cachedMetaById.set(exam.examId, {
			examRef: exam,
			updatedAtMs
		})
		state.sharedExamUpdatedAtById?.set(exam.examId, updatedAtMs)
		return exam
	}

	const resolveExamById = (
		examId: ExamId
	): Effect.Effect<MockExam, ExamNotFoundError> =>
		Effect.gen(function*() {
			if (state.indexRepo !== undefined && state.r2Reader !== undefined) {
				const cachedAtStart = state.examsById.get(examId)
				const cachedUpdatedAtStart =
					cachedAtStart !== undefined
						? getEffectiveCachedUpdatedAtMs(examId, cachedAtStart)
						: undefined
				const row = yield* state.indexRepo.getExamIndexRow(examId)
				const latestCached = state.examsById.get(examId)
				const latestUpdatedAt =
					latestCached !== undefined
						? getEffectiveCachedUpdatedAtMs(examId, latestCached)
						: undefined
				if (row !== undefined) {
					const rowUpdatedAtMs = row.updatedAt.getTime()
					const isCacheFresh =
						latestCached !== undefined &&
						latestCached.version === row.version &&
						latestUpdatedAt !== undefined &&
						latestUpdatedAt >= rowUpdatedAtMs
					if (isCacheFresh) {
						return latestCached
					}
					const preReadCached = latestCached
					const preReadUpdatedAt = latestUpdatedAt
					const loadedOpt = yield* state.r2Reader
						.readExamPack(row.examId, row.version)
						.pipe(Effect.option)
					if (Option.isSome(loadedOpt)) {
						// Verify the exam was not deleted while R2 was in flight.
						const postReadCached = state.examsById.get(examId)
						const postReadUpdatedAt =
							postReadCached !== undefined
								? getEffectiveCachedUpdatedAtMs(examId, postReadCached)
								: undefined
						if (
							preReadCached !== undefined &&
							postReadCached === undefined &&
							!wasEvictedByFallback(examId, preReadCached, preReadUpdatedAt)
						) {
							return yield* new ExamNotFoundError({ examId })
						}
						if (
							postReadCached !== preReadCached ||
							postReadUpdatedAt !== preReadUpdatedAt
						) {
							if (
								postReadCached !== undefined &&
								(postReadCached.version > row.version ||
									(postReadCached.version === row.version &&
										postReadUpdatedAt !== undefined &&
										postReadUpdatedAt >= rowUpdatedAtMs))
							) {
								return postReadCached
							}
						}
						return storeExamInCacheIfCurrent(
							loadedOpt.value,
							rowUpdatedAtMs,
							preReadCached,
							preReadUpdatedAt
						)
					}
					const postReadCached = state.examsById.get(examId)
					if (
						postReadCached !== undefined &&
						postReadCached.version === row.version
					) {
						return postReadCached
					}
					return yield* new ExamNotFoundError({ examId })
				}
				// Only evict cache if no fresher upsert wrote to cache while the DB lookup was in flight.
				if (
					latestCached !== undefined &&
					latestCached === cachedAtStart &&
					latestUpdatedAt === cachedUpdatedAtStart
				) {
					state.examsById.delete(examId)
					cachedMetaById.delete(examId)
					state.sharedExamUpdatedAtById?.delete(examId)
				} else if (latestCached !== undefined) {
					return latestCached
				}
				return yield* new ExamNotFoundError({ examId })
			}
			const cached = state.examsById.get(examId)
			if (cached !== undefined) {
				return cached
			}
			return yield* new ExamNotFoundError({ examId })
		})

	const hydrateMatchingExamRows = (filter: ExamFilter) =>
		Effect.gen(function*() {
			const fallbackSummariesById = new Map<ExamId, MockExamSummary>()
			let authoritativeIds: Set<ExamId> | undefined
			if (state.indexRepo !== undefined) {
				const cachedSnapshotAtStart = new Map(state.examsById.entries())
				const cachedUpdatedAtStart = new Map<ExamId, number | undefined>(
					Array.from(cachedSnapshotAtStart.entries()).map(([id, ex]) => [
						id,
						getEffectiveCachedUpdatedAtMs(id, ex)
					])
				)
				const rows = yield* state.indexRepo.listExamIndexRows(filter)
				const matchingRows = rows.filter((row) => matchesExamFilter(row, filter))
				authoritativeIds = new Set(matchingRows.map((row) => row.examId))
				for (const [cachedId, cachedExam] of state.examsById.entries()) {
					if (
						matchesExamFilter(cachedExam, filter) &&
						!authoritativeIds.has(cachedId) &&
						cachedSnapshotAtStart.get(cachedId) === cachedExam
					) {
						state.examsById.delete(cachedId)
						cachedMetaById.delete(cachedId)
						state.sharedExamUpdatedAtById?.delete(cachedId)
					}
				}
				const rowsToHydrate = matchingRows.filter((row) => {
					const cached = state.examsById.get(row.examId)
					if (cached === undefined || row.version !== cached.version) {
						return true
					}
					const cachedUpdatedAtMs = getEffectiveCachedUpdatedAtMs(
						row.examId,
						cached
					)
					return (
						cachedUpdatedAtMs === undefined ||
						row.updatedAt.getTime() > cachedUpdatedAtMs
					)
				})
				if (state.r2Reader !== undefined) {
					const r2Reader = state.r2Reader
					const results = yield* Effect.forEach(
						rowsToHydrate,
						(row) => {
							const preCached = state.examsById.get(row.examId)
							const preUpdatedAt =
								preCached !== undefined
									? getEffectiveCachedUpdatedAtMs(row.examId, preCached)
									: undefined
							return r2Reader.readExamPack(row.examId, row.version).pipe(
								Effect.map((exam) => {
									const postCached = state.examsById.get(row.examId)
									if (
										preCached !== undefined &&
										postCached === undefined &&
										!wasEvictedByFallback(row.examId, preCached, preUpdatedAt)
									) {
										return { _tag: "Deleted" as const }
									}
									const storedExam = storeExamInCacheIfCurrent(
										exam,
										row.updatedAt.getTime(),
										preCached,
										preUpdatedAt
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
							)
						},
						{ concurrency: 8 }
					)
					for (const item of results) {
						if (item._tag === "Fallback") {
							fallbackSummariesById.set(item.summary.examId, item.summary)
							const staleCached = state.examsById.get(item.summary.examId)
							if (
								staleCached !== undefined &&
								staleCached.version !== item.summary.version &&
								cachedUpdatedAtStart.get(item.summary.examId) ===
									getEffectiveCachedUpdatedAtMs(item.summary.examId, staleCached)
							) {
								lastEvictedRefById.set(item.summary.examId, staleCached)
								state.examsById.delete(item.summary.examId)
								cachedMetaById.delete(item.summary.examId)
							}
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
				if (
					matchesExamFilter(exam, filter) &&
					(authoritativeIds === undefined || authoritativeIds.has(exam.examId))
				) {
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
			state.attemptExamsById.set(attemptId, exam)
			return { attempt, exam }
		}),
		saveExamCheckpoint: Effect.fn("ExamStore.saveExamCheckpoint")(function*({
			answers,
			attemptId,
			savedAtEpochMs,
			userId
		}) {
			const existing = state.attemptsById.get(attemptId)
			if (!existing || (userId !== undefined && existing.userId !== userId)) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			if (existing.submittedAtEpochMs !== undefined) {
				return yield* new ExamAlreadySubmittedError({ attemptId })
			}
			if (savedAtEpochMs !== undefined) {
				const pinnedExam =
					state.attemptExamsById.get(attemptId) ??
					state.examsById.get(existing.examId)
				if (pinnedExam !== undefined) {
					const rawElapsedSeconds =
						(savedAtEpochMs - existing.startedAtEpochMs) / 1000
					const allowedSecondsWithGrace =
						pinnedExam.durationSeconds + NETWORK_GRACE_SECONDS
					if (
						!Number.isFinite(rawElapsedSeconds) ||
						savedAtEpochMs < existing.startedAtEpochMs ||
						rawElapsedSeconds > allowedSecondsWithGrace
					) {
						return yield* new ExamTimeExpiredError({
							attemptId,
							allowedSecondsWithGrace,
							elapsedSeconds: rawElapsedSeconds
						})
					}
				}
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
			const pinnedExam = state.attemptExamsById.get(attemptId)
			const exam =
				pinnedExam !== undefined
					? pinnedExam
					: yield* resolveExamById(existing.examId)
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
			state.attemptExamsById.set(attemptId, exam)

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
				(userId !== undefined && initialAttempt.userId !== userId) ||
				initialAttempt.submittedAtEpochMs === undefined
			) {
				return yield* new ExamAttemptNotFoundError({ attemptId })
			}
			const pinnedExam = state.attemptExamsById.get(attemptId)
			const exam =
				pinnedExam !== undefined
					? pinnedExam
					: yield* resolveExamById(initialAttempt.examId)
			const latestAttempt = state.attemptsById.get(attemptId)
			if (
				!latestAttempt ||
				(userId !== undefined && latestAttempt.userId !== userId) ||
				latestAttempt.submittedAtEpochMs === undefined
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
