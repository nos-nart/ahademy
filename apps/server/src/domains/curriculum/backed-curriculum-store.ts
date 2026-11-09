import {
	type ConceptIndexRow,
	CurriculumIndexRepository,
	type CurriculumIndexRepositoryService
} from "@ahademy/database"
import {
	type ConceptId,
	ConceptNotFoundError,
	type ConceptPack,
	type ConceptSummary,
	matchesConceptPackQuery
} from "@ahademy/domain"
import { Effect, Layer } from "effect"
import {
	type R2ContentPackReader,
	R2PackStorage
} from "../storage/r2-pack-reader"
import { CurriculumStore, toConceptSummary } from "./curriculum-store"

const mergeDbMarkdownIntoPack = (
	pack: ConceptPack,
	row: ConceptIndexRow
): ConceptPack => {
	const phenomenonQuestion =
		row.phenomenonQuestion !== undefined && row.phenomenonQuestion.length > 0
			? row.phenomenonQuestion
			: pack.realWorldHook.phenomenonQuestion
	const explanationMarkdown =
		row.realWorldMarkdown !== undefined && row.realWorldMarkdown.length > 0
			? row.realWorldMarkdown
			: pack.realWorldHook.explanationMarkdown
	const articleMarkdown =
		row.articleMarkdown !== undefined && row.articleMarkdown.length > 0
			? row.articleMarkdown
			: pack.realWorldHook.articleMarkdown
	const analogyTitle =
		row.analogyTitle !== undefined && row.analogyTitle.length > 0
			? row.analogyTitle
			: pack.analogyBlock.title
	const analogyMarkdown =
		row.analogyMarkdown !== undefined && row.analogyMarkdown.length > 0
			? row.analogyMarkdown
			: pack.analogyBlock.bodyMarkdown

	return {
		...pack,
		title: row.title,
		gradeOrTrack: row.gradeOrTrack,
		subject: row.subject,
		stage: row.stage,
		topicSlug: row.topicSlug,
		version: row.version,
		realWorldHook: {
			phenomenonQuestion,
			explanationMarkdown,
			...(articleMarkdown !== undefined ? { articleMarkdown } : {})
		},
		analogyBlock: {
			title: analogyTitle,
			bodyMarkdown: analogyMarkdown
		}
	}
}

const makeBackedCurriculumStoreService = (options: {
	readonly indexRepo: CurriculumIndexRepositoryService
	readonly r2Reader: R2ContentPackReader
	readonly fallbackPacksById?: Map<ConceptId, ConceptPack> | undefined
}): CurriculumStore["Service"] => {
	const readPackWithFallback = (row: ConceptIndexRow) =>
		options.r2Reader.readConceptPack(row.conceptId, row.version).pipe(
			Effect.catchTag("ConceptNotFoundError", () => {
				const fallback = options.fallbackPacksById?.get(row.conceptId)
				return fallback !== undefined
					? Effect.succeed(fallback)
					: Effect.fail(new ConceptNotFoundError({ conceptId: row.conceptId }))
			}),
			Effect.map((pack) => mergeDbMarkdownIntoPack(pack, row))
		)

	return CurriculumStore.of({
		listConcepts: Effect.fn("CurriculumStore.listConcepts")(function*(filter) {
			const rows = yield* options.indexRepo.listConceptIndexRows(filter)
			return rows.map(toConceptSummary)
		}),
		listConceptPacks: Effect.fn("CurriculumStore.listConceptPacks")(function*(
			filter
		) {
			const structuralFilter = {
				...(filter.stage !== undefined ? { stage: filter.stage } : {}),
				...(filter.gradeOrTrack !== undefined
					? { gradeOrTrack: filter.gradeOrTrack }
					: {}),
				...(filter.subject !== undefined ? { subject: filter.subject } : {})
			}
			const rows = yield* options.indexRepo.listConceptIndexRows(structuralFilter)
			const packs: Array<ConceptPack> = []
			for (const row of rows) {
				const loaded = yield* readPackWithFallback(row).pipe(Effect.option)
				if (
					loaded._tag === "Some" &&
					(filter.query === undefined ||
						matchesConceptPackQuery(loaded.value, filter.query))
				) {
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
				return yield* readPackWithFallback(row)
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
				const dbPhenomenonMatch =
					row.phenomenonQuestion?.toLowerCase().includes(normalized) ?? false
				const dbArticleMatch =
					row.articleMarkdown?.toLowerCase().includes(normalized) ?? false
				if (titleMatch || dbPhenomenonMatch || dbArticleMatch) {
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
