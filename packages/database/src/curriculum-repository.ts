import {
	ConceptId,
	type ConceptLocale,
	type ConceptPublicationStatus,
	type CurriculumStream,
	type EducationStage,
	ExamId,
	type InformaticsTrack,
	normalizeConceptSearchToken,
	QuestionId,
	type QuestionDifficultyTier,
	type Subject
} from "@ahademy/domain"
import { and, eq, type SQL } from "drizzle-orm"
import { Context, Effect, Layer } from "effect"
import { type AhademyDrizzleDatabase, DatabaseClient } from "./client"
import { conceptsIndex, examQuestionsIndex, examsIndex } from "./schema"

export interface ConceptIndexRow {
	readonly conceptId: ConceptId
	readonly stage: EducationStage
	readonly gradeOrTrack: string
	readonly subject: Subject
	readonly topicSlug: string
	readonly title: string
	readonly r2Key: string
	readonly version: number
	readonly updatedAt: Date
	readonly phenomenonQuestion?: string | undefined
	readonly realWorldMarkdown?: string | undefined
	readonly analogyTitle?: string | undefined
	readonly analogyMarkdown?: string | undefined
	readonly articleMarkdown?: string | undefined
	readonly status?: ConceptPublicationStatus | undefined
	readonly locale?: ConceptLocale | undefined
	readonly chapterSlug?: string | undefined
	readonly chapterOrder?: number | undefined
	readonly lessonOrder?: number | undefined
	readonly curriculumStream?: CurriculumStream | undefined
	readonly track?: InformaticsTrack | undefined
	readonly helpfulCount?: number | undefined
	readonly publishedAt?: Date | null | undefined
}

export interface ExamIndexRow {
	readonly examId: ExamId
	readonly stage: EducationStage
	readonly gradeOrTrack: string
	readonly subject: Subject
	readonly examCategory: string
	readonly title: string
	readonly durationSeconds: number
	readonly r2Key: string
	readonly version: number
	readonly updatedAt: Date
}

export interface ExamQuestionIndexRow {
	readonly questionId: QuestionId
	readonly examId: ExamId
	readonly conceptId?: ConceptId | undefined
	readonly partKind: "mcq" | "tf" | "short"
	readonly examSource?: string | undefined
	readonly examYear?: number | undefined
	readonly difficultyTier?: QuestionDifficultyTier | undefined
	readonly promptPreview: string
	readonly createdAt: Date
}

export interface CurriculumIndexFilter {
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
	readonly query?: string | undefined
	readonly includeUnpublished?: boolean | undefined
}

export interface CurriculumIndexRepositoryService {
	readonly listConceptIndexRows: (
		filter?: CurriculumIndexFilter | undefined
	) => Effect.Effect<ReadonlyArray<ConceptIndexRow>>
	readonly getConceptIndexRow: (
		conceptId: ConceptId
	) => Effect.Effect<ConceptIndexRow | undefined>
	readonly upsertConceptIndexRow: (
		row: Omit<ConceptIndexRow, "updatedAt"> & {
			readonly updatedAt?: Date | undefined
		}
	) => Effect.Effect<ConceptIndexRow>
	readonly deleteConceptIndexRow: (
		conceptId: ConceptId
	) => Effect.Effect<boolean>
	readonly listExamIndexRows: (
		filter?: CurriculumIndexFilter | undefined
	) => Effect.Effect<ReadonlyArray<ExamIndexRow>>
	readonly getExamIndexRow: (
		examId: ExamId
	) => Effect.Effect<ExamIndexRow | undefined>
	readonly upsertExamIndexRow: (
		row: Omit<ExamIndexRow, "updatedAt"> & {
			readonly updatedAt?: Date | undefined
		}
	) => Effect.Effect<ExamIndexRow>
	readonly upsertExamWithQuestions: (
		row: Omit<ExamIndexRow, "updatedAt"> & {
			readonly updatedAt?: Date | undefined
		},
		questions: ReadonlyArray<Omit<ExamQuestionIndexRow, "createdAt">>
	) => Effect.Effect<ExamIndexRow>
	readonly deleteExamIndexRow: (
		examId: ExamId
	) => Effect.Effect<boolean>
	readonly syncExamQuestionsForExam: (
		examId: ExamId,
		questions: ReadonlyArray<Omit<ExamQuestionIndexRow, "createdAt">>
	) => Effect.Effect<void>
	readonly listExamQuestionsByConcept: (
		conceptId: ConceptId
	) => Effect.Effect<ReadonlyArray<ExamQuestionIndexRow>>
}

export class CurriculumIndexRepository extends Context.Service<
	CurriculumIndexRepository,
	CurriculumIndexRepositoryService
>()("@ahademy/database/CurriculumIndexRepository") {}

const matchesFilter = (
	row: {
		readonly stage: EducationStage
		readonly gradeOrTrack: string
		readonly subject: Subject
		readonly title: string
		readonly topicSlug?: string | undefined
		readonly status?: ConceptPublicationStatus | undefined
		readonly phenomenonQuestion?: string | undefined
		readonly realWorldMarkdown?: string | undefined
		readonly analogyTitle?: string | undefined
		readonly analogyMarkdown?: string | undefined
		readonly articleMarkdown?: string | undefined
	},
	filter?: CurriculumIndexFilter & {
		readonly includeUnpublished?: boolean | undefined
	} | undefined
): boolean => {
	if (
		filter?.includeUnpublished !== true &&
		row.status !== undefined &&
		row.status !== "published"
	) {
		return false
	}
	if (filter?.stage !== undefined && row.stage !== filter.stage) {
		return false
	}
	if (
		filter?.gradeOrTrack !== undefined &&
		row.gradeOrTrack !== filter.gradeOrTrack
	) {
		return false
	}
	if (filter?.subject !== undefined && row.subject !== filter.subject) {
		return false
	}
	if (filter?.query !== undefined) {
		const normalizedQuery = normalizeConceptSearchToken(filter.query)
		if (normalizedQuery.length > 0) {
			const haystack = normalizeConceptSearchToken(
				[
					row.title,
					row.gradeOrTrack,
					row.subject,
					row.topicSlug ?? "",
					row.phenomenonQuestion ?? "",
					row.realWorldMarkdown ?? "",
					row.analogyTitle ?? "",
					row.analogyMarkdown ?? "",
					row.articleMarkdown ?? ""
				].join(" ")
			)
			if (!haystack.includes(normalizedQuery)) {
				return false
			}
		}
	}
	return true
}

export const buildConceptIndexWhereClause = (
	filter?: CurriculumIndexFilter | undefined
): SQL | undefined => {
	const conditions: Array<SQL> = []
	if (filter?.includeUnpublished !== true) {
		conditions.push(eq(conceptsIndex.status, "published"))
	}
	if (filter?.stage !== undefined) {
		conditions.push(eq(conceptsIndex.stage, filter.stage))
	}
	if (filter?.gradeOrTrack !== undefined) {
		conditions.push(eq(conceptsIndex.gradeOrTrack, filter.gradeOrTrack))
	}
	if (filter?.subject !== undefined) {
		conditions.push(eq(conceptsIndex.subject, filter.subject))
	}
	return conditions.length > 0 ? and(...conditions) : undefined
}

export const buildExamIndexWhereClause = (
	filter?: CurriculumIndexFilter | undefined
): SQL | undefined => {
	const conditions: Array<SQL> = []
	if (filter?.stage !== undefined) {
		conditions.push(eq(examsIndex.stage, filter.stage))
	}
	if (filter?.gradeOrTrack !== undefined) {
		conditions.push(eq(examsIndex.gradeOrTrack, filter.gradeOrTrack))
	}
	if (filter?.subject !== undefined) {
		conditions.push(eq(examsIndex.subject, filter.subject))
	}
	return conditions.length > 0 ? and(...conditions) : undefined
}

const mapConceptIndexRow = (
	r: typeof conceptsIndex.$inferSelect
): ConceptIndexRow => ({
	conceptId: ConceptId.makeUnsafe(r.conceptId),
	stage: r.stage as EducationStage,
	gradeOrTrack: r.gradeOrTrack,
	subject: r.subject as Subject,
	topicSlug: r.topicSlug,
	title: r.title,
	r2Key: r.r2Key,
	version: r.version,
	updatedAt: r.updatedAt,
	phenomenonQuestion: r.phenomenonQuestion,
	realWorldMarkdown: r.realWorldMarkdown,
	analogyTitle: r.analogyTitle,
	analogyMarkdown: r.analogyMarkdown,
	articleMarkdown: r.articleMarkdown,
	status: r.status as ConceptPublicationStatus,
	locale: r.locale as ConceptLocale,
	chapterSlug: r.chapterSlug,
	chapterOrder: r.chapterOrder,
	lessonOrder: r.lessonOrder,
	curriculumStream: r.curriculumStream as CurriculumStream,
	track: r.track as InformaticsTrack,
	helpfulCount: r.helpfulCount,
	publishedAt: r.publishedAt
})

export const makeDrizzleCurriculumIndexRepository = (
	db: AhademyDrizzleDatabase
): CurriculumIndexRepositoryService =>
	CurriculumIndexRepository.of({
		listConceptIndexRows: Effect.fn(
			"CurriculumIndexRepository.listConceptIndexRows"
		)(function*(filter) {
			const whereClause = buildConceptIndexWhereClause(filter)
			const baseQuery = db.select().from(conceptsIndex)
			const rows = yield* (
				whereClause !== undefined ? baseQuery.where(whereClause) : baseQuery
			).pipe(Effect.orDie)
			return rows.map(mapConceptIndexRow).filter((row) => matchesFilter(row, filter))
		}),
		getConceptIndexRow: Effect.fn(
			"CurriculumIndexRepository.getConceptIndexRow"
		)(function*(conceptId) {
			const rows = yield* db
				.select()
				.from(conceptsIndex)
				.where(eq(conceptsIndex.conceptId, conceptId))
				.pipe(Effect.orDie)
			const r = rows[0]
			return r !== undefined ? mapConceptIndexRow(r) : undefined
		}),
		upsertConceptIndexRow: Effect.fn(
			"CurriculumIndexRepository.upsertConceptIndexRow"
		)(function*(row) {
			const updatedAt = row.updatedAt ?? new Date()
			const phenomenonQuestion = row.phenomenonQuestion ?? ""
			const realWorldMarkdown = row.realWorldMarkdown ?? ""
			const analogyTitle = row.analogyTitle ?? ""
			const analogyMarkdown = row.analogyMarkdown ?? ""
			const articleMarkdown = row.articleMarkdown ?? ""
			const status = row.status ?? "published"
			const locale = row.locale ?? "vi"
			const chapterSlug = row.chapterSlug ?? ""
			const chapterOrder = row.chapterOrder ?? 0
			const lessonOrder = row.lessonOrder ?? 0
			const curriculumStream = row.curriculumStream ?? "core"
			const track = row.track ?? "common"
			const helpfulCount = row.helpfulCount ?? 0
			const publishedAt = row.publishedAt ?? null
			const updateSet: Partial<typeof conceptsIndex.$inferInsert> = {
				stage: row.stage,
				gradeOrTrack: row.gradeOrTrack,
				subject: row.subject,
				topicSlug: row.topicSlug,
				title: row.title,
				phenomenonQuestion,
				realWorldMarkdown,
				analogyTitle,
				analogyMarkdown,
				articleMarkdown,
				status,
				locale,
				chapterSlug,
				chapterOrder,
				lessonOrder,
				curriculumStream,
				track,
				r2Key: row.r2Key,
				version: row.version,
				updatedAt
			}
			if (row.helpfulCount !== undefined) {
				updateSet.helpfulCount = row.helpfulCount
			}
			if (row.publishedAt !== undefined) {
				updateSet.publishedAt = row.publishedAt
			}
			const savedRows = yield* db
				.insert(conceptsIndex)
				.values({
					conceptId: row.conceptId,
					stage: row.stage,
					gradeOrTrack: row.gradeOrTrack,
					subject: row.subject,
					topicSlug: row.topicSlug,
					title: row.title,
					phenomenonQuestion,
					realWorldMarkdown,
					analogyTitle,
					analogyMarkdown,
					articleMarkdown,
					status,
					locale,
					chapterSlug,
					chapterOrder,
					lessonOrder,
					curriculumStream,
					track,
					helpfulCount,
					publishedAt,
					r2Key: row.r2Key,
					version: row.version,
					updatedAt
				})
				.onConflictDoUpdate({
					target: conceptsIndex.conceptId,
					set: updateSet
				})
				.returning()
				.pipe(Effect.orDie)
			const saved = savedRows[0]
			return {
				...row,
				phenomenonQuestion: saved?.phenomenonQuestion ?? phenomenonQuestion,
				realWorldMarkdown: saved?.realWorldMarkdown ?? realWorldMarkdown,
				analogyTitle: saved?.analogyTitle ?? analogyTitle,
				analogyMarkdown: saved?.analogyMarkdown ?? analogyMarkdown,
				articleMarkdown: saved?.articleMarkdown ?? articleMarkdown,
				status: (saved?.status as ConceptPublicationStatus | undefined) ?? status,
				locale: (saved?.locale as ConceptLocale | undefined) ?? locale,
				chapterSlug: saved?.chapterSlug ?? chapterSlug,
				chapterOrder: saved?.chapterOrder ?? chapterOrder,
				lessonOrder: saved?.lessonOrder ?? lessonOrder,
				curriculumStream:
					(saved?.curriculumStream as CurriculumStream | undefined) ??
					curriculumStream,
				track: (saved?.track as InformaticsTrack | undefined) ?? track,
				helpfulCount: saved?.helpfulCount ?? helpfulCount,
				publishedAt: saved !== undefined ? saved.publishedAt : publishedAt,
				updatedAt: saved?.updatedAt ?? updatedAt
			}
		}),
		deleteConceptIndexRow: Effect.fn(
			"CurriculumIndexRepository.deleteConceptIndexRow"
		)(function*(conceptId) {
			const deleted = yield* db
				.delete(conceptsIndex)
				.where(eq(conceptsIndex.conceptId, conceptId))
				.returning({ conceptId: conceptsIndex.conceptId })
				.pipe(Effect.orDie)
			return deleted.length > 0
		}),
		listExamIndexRows: Effect.fn(
			"CurriculumIndexRepository.listExamIndexRows"
		)(function*(filter) {
			const whereClause = buildExamIndexWhereClause(filter)
			const baseQuery = db.select().from(examsIndex)
			const rows = yield* (
				whereClause !== undefined ? baseQuery.where(whereClause) : baseQuery
			).pipe(Effect.orDie)
			return rows
				.map(
					(r): ExamIndexRow => ({
						examId: ExamId.makeUnsafe(r.examId),
						stage: r.stage as EducationStage,
						gradeOrTrack: r.gradeOrTrack,
						subject: r.subject as Subject,
						examCategory: r.examCategory,
						title: r.title,
						durationSeconds: r.durationSeconds,
						r2Key: r.r2Key,
						version: r.version,
						updatedAt: r.updatedAt
					})
				)
				.filter((row) => matchesFilter(row, filter))
		}),
		getExamIndexRow: Effect.fn("CurriculumIndexRepository.getExamIndexRow")(
			function*(examId) {
				const rows = yield* db
					.select()
					.from(examsIndex)
					.where(eq(examsIndex.examId, examId))
					.pipe(Effect.orDie)
				const r = rows[0]
				if (r === undefined) {
					return undefined
				}
				return {
					examId: ExamId.makeUnsafe(r.examId),
					stage: r.stage as EducationStage,
					gradeOrTrack: r.gradeOrTrack,
					subject: r.subject as Subject,
					examCategory: r.examCategory,
					title: r.title,
					durationSeconds: r.durationSeconds,
					r2Key: r.r2Key,
					version: r.version,
					updatedAt: r.updatedAt
				} satisfies ExamIndexRow
			}
		),
		upsertExamIndexRow: Effect.fn(
			"CurriculumIndexRepository.upsertExamIndexRow"
		)(function*(row) {
			const updatedAt = row.updatedAt ?? new Date()
			yield* db
				.insert(examsIndex)
				.values({
					examId: row.examId,
					stage: row.stage,
					gradeOrTrack: row.gradeOrTrack,
					subject: row.subject,
					examCategory: row.examCategory,
					title: row.title,
					durationSeconds: row.durationSeconds,
					r2Key: row.r2Key,
					version: row.version,
					updatedAt
				})
				.onConflictDoUpdate({
					target: examsIndex.examId,
					set: {
						stage: row.stage,
						gradeOrTrack: row.gradeOrTrack,
						subject: row.subject,
						examCategory: row.examCategory,
						title: row.title,
						durationSeconds: row.durationSeconds,
						r2Key: row.r2Key,
						version: row.version,
						updatedAt
					}
				})
				.pipe(Effect.orDie)
			return {
				...row,
				updatedAt
			}
		}),
		upsertExamWithQuestions: Effect.fn(
			"CurriculumIndexRepository.upsertExamWithQuestions"
		)(function*(row, questions) {
			const updatedAt = row.updatedAt ?? new Date()
			yield* db
				.transaction((tx) =>
					Effect.gen(function*() {
						yield* tx
							.insert(examsIndex)
							.values({
								examId: row.examId,
								stage: row.stage,
								gradeOrTrack: row.gradeOrTrack,
								subject: row.subject,
								examCategory: row.examCategory,
								title: row.title,
								durationSeconds: row.durationSeconds,
								r2Key: row.r2Key,
								version: row.version,
								updatedAt
							})
							.onConflictDoUpdate({
								target: examsIndex.examId,
								set: {
									stage: row.stage,
									gradeOrTrack: row.gradeOrTrack,
									subject: row.subject,
									examCategory: row.examCategory,
									title: row.title,
									durationSeconds: row.durationSeconds,
									r2Key: row.r2Key,
									version: row.version,
									updatedAt
								}
							})
						yield* tx
							.delete(examQuestionsIndex)
							.where(eq(examQuestionsIndex.examId, row.examId))
						if (questions.length === 0) {
							return
						}
						yield* tx.insert(examQuestionsIndex).values(
							questions.map((q) => ({
								questionId: q.questionId,
								examId: q.examId,
								conceptId: q.conceptId ?? null,
								partKind: q.partKind,
								examSource: q.examSource ?? "",
								examYear: q.examYear ?? null,
								difficultyTier: q.difficultyTier ?? null,
								promptPreview: q.promptPreview
							}))
						)
					})
				)
				.pipe(Effect.orDie)
			return {
				...row,
				updatedAt
			}
		}),
		deleteExamIndexRow: Effect.fn(
			"CurriculumIndexRepository.deleteExamIndexRow"
		)(function*(examId) {
			const deleted = yield* db
				.delete(examsIndex)
				.where(eq(examsIndex.examId, examId))
				.returning({ examId: examsIndex.examId })
				.pipe(Effect.orDie)
			return deleted.length > 0
		}),
		syncExamQuestionsForExam: Effect.fn(
			"CurriculumIndexRepository.syncExamQuestionsForExam"
		)(function*(examId, questions) {
			yield* db
				.transaction((tx) =>
					Effect.gen(function*() {
						yield* tx
							.delete(examQuestionsIndex)
							.where(eq(examQuestionsIndex.examId, examId))
						if (questions.length === 0) {
							return
						}
						yield* tx.insert(examQuestionsIndex).values(
							questions.map((q) => ({
								questionId: q.questionId,
								examId: q.examId,
								conceptId: q.conceptId ?? null,
								partKind: q.partKind,
								examSource: q.examSource ?? "",
								examYear: q.examYear ?? null,
								difficultyTier: q.difficultyTier ?? null,
								promptPreview: q.promptPreview
							}))
						)
					})
				)
				.pipe(Effect.orDie)
		}),
		listExamQuestionsByConcept: Effect.fn(
			"CurriculumIndexRepository.listExamQuestionsByConcept"
		)(function*(conceptId) {
			const rows = yield* db
				.select()
				.from(examQuestionsIndex)
				.where(eq(examQuestionsIndex.conceptId, conceptId))
				.pipe(Effect.orDie)
			return rows.map((r) => ({
				questionId: QuestionId.makeUnsafe(r.questionId),
				examId: ExamId.makeUnsafe(r.examId),
				...(r.conceptId !== null
					? { conceptId: ConceptId.makeUnsafe(r.conceptId) }
					: {}),
				partKind: r.partKind as "mcq" | "tf" | "short",
				examSource: r.examSource,
				...(r.examYear !== null ? { examYear: r.examYear } : {}),
				...(r.difficultyTier !== null
					? { difficultyTier: r.difficultyTier as QuestionDifficultyTier }
					: {}),
				promptPreview: r.promptPreview,
				createdAt: r.createdAt
			}))
		})
	})

export const DrizzleCurriculumIndexRepositoryLive: Layer.Layer<
	CurriculumIndexRepository,
	never,
	DatabaseClient
> = Layer.effect(
	CurriculumIndexRepository,
	Effect.gen(function*() {
		const db = yield* DatabaseClient
		return makeDrizzleCurriculumIndexRepository(db)
	})
)

export const makeInMemoryCurriculumIndexRepository = (seed?: {
	readonly concepts?: ReadonlyArray<ConceptIndexRow> | undefined
	readonly exams?: ReadonlyArray<ExamIndexRow> | undefined
}): CurriculumIndexRepositoryService => {
	const conceptsById = new Map<ConceptId, ConceptIndexRow>(
		(seed?.concepts ?? []).map((row) => [row.conceptId, row])
	)
	const examsById = new Map<ExamId, ExamIndexRow>(
		(seed?.exams ?? []).map((row) => [row.examId, row])
	)
	const examQuestionsById = new Map<string, ExamQuestionIndexRow>()

	return CurriculumIndexRepository.of({
		listConceptIndexRows: Effect.fn(
			"CurriculumIndexRepository.listConceptIndexRows"
		)(function*(filter) {
			return yield* Effect.sync(() =>
				Array.from(conceptsById.values()).filter((row) =>
					matchesFilter(row, filter)
				)
			)
		}),
		getConceptIndexRow: Effect.fn(
			"CurriculumIndexRepository.getConceptIndexRow"
		)(function*(conceptId) {
			return yield* Effect.sync(() => conceptsById.get(conceptId))
		}),
		upsertConceptIndexRow: Effect.fn(
			"CurriculumIndexRepository.upsertConceptIndexRow"
		)(function*(row) {
			return yield* Effect.sync(() => {
				const existing = conceptsById.get(row.conceptId)
				const helpfulCount =
					row.helpfulCount !== undefined
						? row.helpfulCount
						: existing?.helpfulCount
				const publishedAt =
					row.publishedAt !== undefined
						? row.publishedAt
						: existing?.publishedAt
				const record: ConceptIndexRow = {
					...row,
					...(helpfulCount !== undefined ? { helpfulCount } : {}),
					...(publishedAt !== undefined ? { publishedAt } : {}),
					updatedAt: row.updatedAt ?? new Date()
				}
				conceptsById.set(row.conceptId, record)
				return record
			})
		}),
		deleteConceptIndexRow: Effect.fn(
			"CurriculumIndexRepository.deleteConceptIndexRow"
		)(function*(conceptId) {
			return yield* Effect.sync(() => conceptsById.delete(conceptId))
		}),
		listExamIndexRows: Effect.fn(
			"CurriculumIndexRepository.listExamIndexRows"
		)(function*(filter) {
			return yield* Effect.sync(() =>
				Array.from(examsById.values()).filter((row) =>
					matchesFilter(row, filter)
				)
			)
		}),
		getExamIndexRow: Effect.fn("CurriculumIndexRepository.getExamIndexRow")(
			function*(examId) {
				return yield* Effect.sync(() => examsById.get(examId))
			}
		),
		upsertExamIndexRow: Effect.fn(
			"CurriculumIndexRepository.upsertExamIndexRow"
		)(function*(row) {
			return yield* Effect.sync(() => {
				const record: ExamIndexRow = {
					...row,
					updatedAt: row.updatedAt ?? new Date()
				}
				examsById.set(row.examId, record)
				return record
			})
		}),
		upsertExamWithQuestions: Effect.fn(
			"CurriculumIndexRepository.upsertExamWithQuestions"
		)(function*(row, questions) {
			return yield* Effect.sync(() => {
				const updatedAt = row.updatedAt ?? new Date()
				const record: ExamIndexRow = {
					...row,
					updatedAt
				}
				examsById.set(row.examId, record)
				for (const [qid, existing] of examQuestionsById.entries()) {
					if (existing.examId === row.examId) {
						examQuestionsById.delete(qid)
					}
				}
				for (const q of questions) {
					examQuestionsById.set(`${q.examId}::${q.questionId}`, {
						...q,
						createdAt: updatedAt
					})
				}
				return record
			})
		}),
		deleteExamIndexRow: Effect.fn(
			"CurriculumIndexRepository.deleteExamIndexRow"
		)(function*(examId) {
			return yield* Effect.sync(() => {
				for (const [qid, existing] of examQuestionsById.entries()) {
					if (existing.examId === examId) {
						examQuestionsById.delete(qid)
					}
				}
				return examsById.delete(examId)
			})
		}),
		syncExamQuestionsForExam: Effect.fn(
			"CurriculumIndexRepository.syncExamQuestionsForExam"
		)(function*(examId, questions) {
			yield* Effect.sync(() => {
				for (const [qid, existing] of examQuestionsById.entries()) {
					if (existing.examId === examId) {
						examQuestionsById.delete(qid)
					}
				}
				const now = new Date()
				for (const q of questions) {
					examQuestionsById.set(`${q.examId}::${q.questionId}`, {
						...q,
						createdAt: now
					})
				}
			})
		}),
		listExamQuestionsByConcept: Effect.fn(
			"CurriculumIndexRepository.listExamQuestionsByConcept"
		)(function*(conceptId) {
			return yield* Effect.sync(() =>
				Array.from(examQuestionsById.values()).filter(
					(q) => q.conceptId === conceptId
				)
			)
		})
	})
}

export const makeInMemoryCurriculumIndexRepositoryLayer = (seed?: {
	readonly concepts?: ReadonlyArray<ConceptIndexRow> | undefined
	readonly exams?: ReadonlyArray<ExamIndexRow> | undefined
}): Layer.Layer<CurriculumIndexRepository> =>
	Layer.sync(CurriculumIndexRepository, () =>
		makeInMemoryCurriculumIndexRepository(seed)
	)
