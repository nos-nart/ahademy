import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	type ConceptId,
	ConceptNotFoundError,
	type ConceptPack,
	normalizeConceptSearchToken
} from "@ahademy/domain"
import { Effect, Layer } from "effect"
import {
	CurriculumStore,
	filterConceptPacks,
	isConceptPublished,
	toConceptSummary
} from "./curriculum-store"

export const makeCurriculumStoreFromMapLayer = (
	byId: Map<ConceptId, ConceptPack>
): Layer.Layer<CurriculumStore> =>
	Layer.sync(CurriculumStore, () =>
		CurriculumStore.of({
			listConcepts: Effect.fn("CurriculumStore.listConcepts")(function*(
				filter
			) {
				return yield* Effect.sync(() =>
					filterConceptPacks(byId.values(), filter).map(toConceptSummary)
				)
			}),
			listConceptPacks: Effect.fn("CurriculumStore.listConceptPacks")(
				function*(filter) {
					return yield* Effect.sync(() =>
						filterConceptPacks(byId.values(), filter)
					)
				}
			),
			getConceptPack: Effect.fn("CurriculumStore.getConceptPack")(function*(
				conceptId,
				options
			) {
				const found = byId.get(conceptId)
				if (
					!found ||
					(options?.includeUnpublished !== true &&
						!isConceptPublished(found.status))
				) {
					return yield* new ConceptNotFoundError({ conceptId })
				}
				return found
			}),
			searchConcepts: Effect.fn("CurriculumStore.searchConcepts")(function*(
				query
			) {
				return yield* Effect.sync(() => {
					const allPacks = Array.from(byId.values()).filter((pack) =>
						isConceptPublished(pack.status)
					)
					const normalized = normalizeConceptSearchToken(query)
					if (normalized.length === 0) {
						return allPacks.map(toConceptSummary)
					}
					return allPacks
						.filter(
							(pack) =>
								normalizeConceptSearchToken(pack.title).includes(normalized) ||
								normalizeConceptSearchToken(
									pack.realWorldHook.phenomenonQuestion
								).includes(normalized)
						)
						.map(toConceptSummary)
				})
			})
		})
	)

export const makeInMemoryCurriculumStoreLayer = (
	packs: ReadonlyArray<ConceptPack>
): Layer.Layer<CurriculumStore> =>
	Layer.unwrap(
		Effect.sync(() => {
			const byId = new Map<ConceptId, ConceptPack>(
				packs.map((pack) => [pack.conceptId, pack])
			)
			return makeCurriculumStoreFromMapLayer(byId)
		})
	)

export const makeSeedCurriculumStoreLayer = (): Layer.Layer<CurriculumStore> =>
	makeInMemoryCurriculumStoreLayer(HIGH_SCHOOL_SEED_PACKS)
