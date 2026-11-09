import {
	type ConceptId,
	type ConceptNotFoundError,
	type ConceptPack,
	type ConceptSummary,
	CurriculumRpcs,
	type EducationStage,
	matchesConceptPackQuery,
	type Subject
} from "@ahademy/domain"
import { Context, Effect } from "effect"

export interface CurriculumFilter {
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
	readonly query?: string | undefined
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

export const toConceptSummary = (pack: ConceptSummary): ConceptSummary => ({
	conceptId: pack.conceptId,
	stage: pack.stage,
	gradeOrTrack: pack.gradeOrTrack,
	subject: pack.subject,
	topicSlug: pack.topicSlug,
	title: pack.title,
	version: pack.version
})

export const filterConceptPacks = (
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
		if (
			filter.query !== undefined &&
			!matchesConceptPackQuery(pack, filter.query)
		) {
			return false
		}
		return true
	})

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
