import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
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

export const makeCurriculumStoreFromMapLayer = (
	byId: Map<ConceptId, ConceptPack>
): Layer.Layer<CurriculumStore> =>
	Layer.succeed(CurriculumStore, {
		listConcepts: (filter) =>
			Effect.sync(() =>
				Array.from(byId.values())
					.filter((pack) => {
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
					.map(toSummary)
			),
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
							pack.realWorldHook.phenomenonQuestion.toLowerCase().includes(normalized)
					)
					.map(toSummary)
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
			GetConceptPack: ({ conceptId }) => store.getConceptPack(conceptId),
			SearchConcepts: ({ query }) => store.searchConcepts(query)
		}
	})
)
