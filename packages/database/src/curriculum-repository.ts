import {
	ConceptId,
	type EducationStage,
	ExamId,
	normalizeConceptSearchToken,
	type Subject
} from "@ahademy/domain"
import { eq } from "drizzle-orm"
import { Context, Effect, Layer } from "effect"
import { type AhademyDrizzleDatabase, DatabaseClient } from "./client"
import { conceptsIndex, examsIndex } from "./schema"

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

export interface CurriculumIndexFilter {
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
	readonly query?: string | undefined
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
	readonly upsertExamIndexRow: (
		row: Omit<ExamIndexRow, "updatedAt"> & {
			readonly updatedAt?: Date | undefined
		}
	) => Effect.Effect<ExamIndexRow>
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
		readonly phenomenonQuestion?: string | undefined
		readonly realWorldMarkdown?: string | undefined
		readonly articleMarkdown?: string | undefined
	},
	filter?: CurriculumIndexFilter | undefined
): boolean => {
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

export const makeDrizzleCurriculumIndexRepository = (
	db: AhademyDrizzleDatabase
): CurriculumIndexRepositoryService =>
	CurriculumIndexRepository.of({
		listConceptIndexRows: Effect.fn(
			"CurriculumIndexRepository.listConceptIndexRows"
		)(function*(filter) {
			const rows = yield* db.select().from(conceptsIndex).pipe(Effect.orDie)
			return rows
				.map(
					(r): ConceptIndexRow => ({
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
						articleMarkdown: r.articleMarkdown
					})
				)
				.filter((row) => matchesFilter(row, filter))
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
			if (r === undefined) {
				return undefined
			}
			return {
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
				articleMarkdown: r.articleMarkdown
			} satisfies ConceptIndexRow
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
			yield* db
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
					r2Key: row.r2Key,
					version: row.version,
					updatedAt
				})
				.onConflictDoUpdate({
					target: conceptsIndex.conceptId,
					set: {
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
						r2Key: row.r2Key,
						version: row.version,
						updatedAt
					}
				})
				.pipe(Effect.orDie)
			return {
				...row,
				phenomenonQuestion,
				realWorldMarkdown,
				analogyTitle,
				analogyMarkdown,
				articleMarkdown,
				updatedAt
			}
		}),
		deleteConceptIndexRow: Effect.fn(
			"CurriculumIndexRepository.deleteConceptIndexRow"
		)(function*(conceptId) {
			const existing = yield* db
				.select()
				.from(conceptsIndex)
				.where(eq(conceptsIndex.conceptId, conceptId))
				.pipe(Effect.orDie)
			if (existing.length === 0) {
				return false
			}
			yield* db
				.delete(conceptsIndex)
				.where(eq(conceptsIndex.conceptId, conceptId))
				.pipe(Effect.orDie)
			return true
		}),
		listExamIndexRows: Effect.fn(
			"CurriculumIndexRepository.listExamIndexRows"
		)(function*(filter) {
			const rows = yield* db.select().from(examsIndex).pipe(Effect.orDie)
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
				const record: ConceptIndexRow = {
					...row,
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
