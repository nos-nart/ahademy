import {
	CurriculumIndexRepository,
	type CurriculumIndexRepositoryService
} from "@ahademy/database"
import {
	type ConceptId,
	ConceptNotFoundError,
	type ConceptPack,
	type ConceptSummary
} from "@ahademy/domain"
import { Effect, Layer } from "effect"
import {
	type R2ContentPackReader,
	R2PackStorage
} from "../storage/r2-pack-reader"
import { CurriculumStore, toConceptSummary } from "./curriculum-store"

const makeBackedCurriculumStoreService = (options: {
	readonly indexRepo: CurriculumIndexRepositoryService
	readonly r2Reader: R2ContentPackReader
	readonly fallbackPacksById?: Map<ConceptId, ConceptPack> | undefined
}): CurriculumStore["Service"] => {
	const readPackWithFallback = (conceptId: ConceptId, version: number) =>
		options.r2Reader.readConceptPack(conceptId, version).pipe(
			Effect.catchTag("ConceptNotFoundError", () => {
				const fallback = options.fallbackPacksById?.get(conceptId)
				return fallback !== undefined
					? Effect.succeed(fallback)
					: Effect.fail(new ConceptNotFoundError({ conceptId }))
			})
		)

	return CurriculumStore.of({
		listConcepts: Effect.fn("CurriculumStore.listConcepts")(function*(filter) {
			const rows = yield* options.indexRepo.listConceptIndexRows(filter)
			return rows.map(toConceptSummary)
		}),
		listConceptPacks: Effect.fn("CurriculumStore.listConceptPacks")(function*(
			filter
		) {
			const rows = yield* options.indexRepo.listConceptIndexRows(filter)
			const packs: Array<ConceptPack> = []
			for (const row of rows) {
				const loaded = yield* readPackWithFallback(
					row.conceptId,
					row.version
				).pipe(Effect.option)
				if (loaded._tag === "Some") {
					packs.push(loaded.value)
				}
			}
			return packs
		}),
		getConceptPack: Effect.fn("CurriculumStore.getConceptPack")(function*(
			conceptId
		) {
			const row = yield* options.indexRepo.getConceptIndexRow(conceptId)
			if (row !== undefined) {
				return yield* readPackWithFallback(row.conceptId, row.version)
			}
			const fallback = options.fallbackPacksById?.get(conceptId)
			if (fallback !== undefined) {
				return fallback
			}
			return yield* new ConceptNotFoundError({ conceptId })
		}),
		searchConcepts: Effect.fn("CurriculumStore.searchConcepts")(function*(
			query
		) {
			const rows = yield* options.indexRepo.listConceptIndexRows()
			const normalized = query.trim().toLowerCase()
			if (normalized.length === 0) {
				return rows.map(toConceptSummary)
			}
			const matched: Array<ConceptSummary> = []
			for (const row of rows) {
				const titleMatch = row.title.toLowerCase().includes(normalized)
				if (titleMatch) {
					matched.push(toConceptSummary(row))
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
					matched.push(toConceptSummary(packOpt.value))
				}
			}
			return matched
		})
	})
}

export const makeBackedCurriculumStoreLiveLayer = (
	fallbackPacksById?: Map<ConceptId, ConceptPack>
): Layer.Layer<
	CurriculumStore,
	never,
	CurriculumIndexRepository | R2PackStorage
> =>
	Layer.effect(
		CurriculumStore,
		Effect.gen(function*() {
			const indexRepo = yield* CurriculumIndexRepository
			const r2Reader = yield* R2PackStorage
			return makeBackedCurriculumStoreService({
				indexRepo,
				r2Reader,
				fallbackPacksById
			})
		})
	)

export const BackedCurriculumStoreLive: Layer.Layer<
	CurriculumStore,
	never,
	CurriculumIndexRepository | R2PackStorage
> = makeBackedCurriculumStoreLiveLayer()

export const makeBackedCurriculumStoreLayer = (options: {
	readonly indexRepo: CurriculumIndexRepositoryService
	readonly r2Reader: R2ContentPackReader
	readonly fallbackPacksById?: Map<ConceptId, ConceptPack> | undefined
}): Layer.Layer<CurriculumStore> =>
	Layer.sync(CurriculumStore, () => makeBackedCurriculumStoreService(options))
