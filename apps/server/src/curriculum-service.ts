import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import type { CurriculumIndexRepositoryService } from "@ahademy/database"
import {
	type ConceptId,
	ConceptNotFoundError,
	type ConceptPack,
	type ConceptSummary,
	CurriculumRpcs,
	type EducationStage,
	type Subject
} from "@ahademy/domain"
import { Context, Effect, Layer } from "effect"
import type { R2ContentPackReader } from "./r2-pack-reader"

export interface CurriculumFilter {
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
}

export class CurriculumStore extends Context.Service<
	CurriculumStore,
	{
		readonly listConcepts: (
			filter: CurriculumFilter
		) => Effect.Effect<ReadonlyArray<ConceptSummary>>
		readonly listConceptPacks: (
			filter: CurriculumFilter
		) => Effect.Effect<ReadonlyArray<ConceptPack>>
		readonly getConceptPack: (
			conceptId: ConceptId
		) => Effect.Effect<ConceptPack, ConceptNotFoundError>
		readonly searchConcepts: (
			query: string
		) => Effect.Effect<ReadonlyArray<ConceptSummary>>
	}
>()("@ahademy/server/CurriculumStore") {}

const toSummary = (pack: ConceptPack): ConceptSummary => ({
	conceptId: pack.conceptId,
	stage: pack.stage,
	gradeOrTrack: pack.gradeOrTrack,
	subject: pack.subject,
	topicSlug: pack.topicSlug,
	title: pack.title,
	version: pack.version
})

const filterPacks = (
	packs: Iterable<ConceptPack>,
	filter: CurriculumFilter
): ReadonlyArray<ConceptPack> =>
	Array.from(packs).filter((pack) => {
		if (filter.stage !== undefined && pack.stage !== filter.stage) {
			return false
		}
		if (
			filter.gradeOrTrack !== undefined &&
			pack.gradeOrTrack !== filter.gradeOrTrack
		) {
			return false
		}
		if (filter.subject !== undefined && pack.subject !== filter.subject) {
			return false
		}
		return true
	})

export const makeCurriculumStoreFromMapLayer = (
	byId: Map<ConceptId, ConceptPack>
): Layer.Layer<CurriculumStore> =>
	Layer.succeed(CurriculumStore, {
		listConcepts: (filter) =>
			Effect.sync(() => filterPacks(byId.values(), filter).map(toSummary)),
		listConceptPacks: (filter) =>
			Effect.sync(() => filterPacks(byId.values(), filter)),
		getConceptPack: (conceptId) =>
			Effect.gen(function*() {
				const found = byId.get(conceptId)
				if (!found) {
					return yield* new ConceptNotFoundError({ conceptId })
				}
				return found
			}),
		searchConcepts: (query) =>
			Effect.sync(() => {
				const allPacks = Array.from(byId.values())
				const normalized = query.trim().toLowerCase()
				if (normalized.length === 0) {
					return allPacks.map(toSummary)
				}
				return allPacks
					.filter(
						(pack) =>
							pack.title.toLowerCase().includes(normalized) ||
							pack.realWorldHook.phenomenonQuestion
								.toLowerCase()
								.includes(normalized)
					)
					.map(toSummary)
			})
	})

export const makeBackedCurriculumStoreLayer = (options: {
	readonly indexRepo: CurriculumIndexRepositoryService
	readonly r2Reader: R2ContentPackReader
	readonly fallbackPacksById?: Map<ConceptId, ConceptPack> | undefined
}): Layer.Layer<CurriculumStore> =>
	Layer.succeed(CurriculumStore, {
		listConcepts: (filter) =>
			options.indexRepo.listConceptIndexRows(filter).pipe(
				Effect.map((rows) =>
					rows.map((row) => ({
						conceptId: row.conceptId,
						stage: row.stage,
						gradeOrTrack: row.gradeOrTrack,
						subject: row.subject,
						topicSlug: row.topicSlug,
						title: row.title,
						version: row.version
					}))
				)
			),
		listConceptPacks: (filter) =>
			Effect.gen(function*() {
				const rows = yield* options.indexRepo.listConceptIndexRows(filter)
				const packs: Array<ConceptPack> = []
				for (const row of rows) {
					const loaded = yield* options.r2Reader
						.readConceptPack(row.conceptId, row.version)
						.pipe(
							Effect.catchTag("ConceptNotFoundError", () => {
								const fallback = options.fallbackPacksById?.get(row.conceptId)
								return fallback !== undefined
									? Effect.succeed(fallback)
									: Effect.fail(
											new ConceptNotFoundError({ conceptId: row.conceptId })
										)
							}),
							Effect.option
						)
					if (loaded._tag === "Some") {
						packs.push(loaded.value)
					}
				}
				return packs
			}),
		getConceptPack: (conceptId) =>
			Effect.gen(function*() {
				const row = yield* options.indexRepo.getConceptIndexRow(conceptId)
				if (row !== undefined) {
					return yield* options.r2Reader
						.readConceptPack(row.conceptId, row.version)
						.pipe(
							Effect.catchTag("ConceptNotFoundError", () => {
								const fallback = options.fallbackPacksById?.get(conceptId)
								return fallback !== undefined
									? Effect.succeed(fallback)
									: Effect.fail(new ConceptNotFoundError({ conceptId }))
							})
						)
				}
				const fallback = options.fallbackPacksById?.get(conceptId)
				if (fallback !== undefined) {
					return fallback
				}
				return yield* new ConceptNotFoundError({ conceptId })
			}),
		searchConcepts: (query) =>
			Effect.gen(function*() {
				const rows = yield* options.indexRepo.listConceptIndexRows()
				const normalized = query.trim().toLowerCase()
				if (normalized.length === 0) {
					return rows.map((row) => ({
						conceptId: row.conceptId,
						stage: row.stage,
						gradeOrTrack: row.gradeOrTrack,
						subject: row.subject,
						topicSlug: row.topicSlug,
						title: row.title,
						version: row.version
					}))
				}
				const matched: Array<ConceptSummary> = []
				for (const row of rows) {
					const titleMatch = row.title.toLowerCase().includes(normalized)
					if (titleMatch) {
						matched.push({
							conceptId: row.conceptId,
							stage: row.stage,
							gradeOrTrack: row.gradeOrTrack,
							subject: row.subject,
							topicSlug: row.topicSlug,
							title: row.title,
							version: row.version
						})
						continue
					}
					const packOpt = yield* options.r2Reader
						.readConceptPack(row.conceptId, row.version)
						.pipe(Effect.option)
					if (
						packOpt._tag === "Some" &&
						packOpt.value.realWorldHook.phenomenonQuestion
							.toLowerCase()
							.includes(normalized)
					) {
						matched.push(toSummary(packOpt.value))
					}
				}
				return matched
			})
	})

export const makeInMemoryCurriculumStoreLayer = (
	packs: ReadonlyArray<ConceptPack>
): Layer.Layer<CurriculumStore> => {
	const byId = new Map<ConceptId, ConceptPack>(
		packs.map((pack) => [pack.conceptId, pack])
	)
	return makeCurriculumStoreFromMapLayer(byId)
}

export const makeSeedCurriculumStoreLayer = (): Layer.Layer<CurriculumStore> =>
	makeInMemoryCurriculumStoreLayer(HIGH_SCHOOL_SEED_PACKS)

export const CurriculumRpcHandlersLive = CurriculumRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* CurriculumStore
		return {
			ListConcepts: (payload) => store.listConcepts(payload),
			ListConceptPacks: (payload) => store.listConceptPacks(payload),
			GetConceptPack: ({ conceptId }) => store.getConceptPack(conceptId),
			SearchConcepts: ({ query }) => store.searchConcepts(query)
		}
	})
)
