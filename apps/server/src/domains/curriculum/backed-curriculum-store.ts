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
	matchesConceptPackQuery,
	normalizeConceptSearchToken
} from "@ahademy/domain"
import { Effect, Layer, Option } from "effect"
import {
	type R2ContentPackReader,
	R2PackStorage
} from "../storage/r2-pack-reader"
import {
	CurriculumStore,
	isConceptPublished,
	matchesConceptPackSearch,
	matchesConceptSearchFields,
	toConceptSummary
} from "./curriculum-store"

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
		...(row.status !== undefined ? { status: row.status } : {}),
		...(row.locale !== undefined ? { locale: row.locale } : {}),
		...(row.chapterSlug !== undefined && row.chapterSlug.length > 0
			? { chapterSlug: row.chapterSlug }
			: {}),
		...(row.chapterOrder !== undefined && row.chapterOrder > 0
			? { chapterOrder: row.chapterOrder }
			: {}),
		...(row.lessonOrder !== undefined && row.lessonOrder > 0
			? { lessonOrder: row.lessonOrder }
			: {}),
		...(row.curriculumStream !== undefined
			? { curriculumStream: row.curriculumStream }
			: {}),
		...(row.track !== undefined ? { track: row.track } : {}),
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
			return rows
				.filter(
					(row) =>
						filter.includeUnpublished === true ||
						isConceptPublished(row.status)
				)
				.map(toConceptSummary)
		}),
		listConceptPacks: Effect.fn("CurriculumStore.listConceptPacks")(function*(
			filter
		) {
			const structuralFilter = {
				...(filter.stage !== undefined ? { stage: filter.stage } : {}),
				...(filter.gradeOrTrack !== undefined
					? { gradeOrTrack: filter.gradeOrTrack }
					: {}),
				...(filter.subject !== undefined ? { subject: filter.subject } : {}),
				...(filter.includeUnpublished !== undefined
					? { includeUnpublished: filter.includeUnpublished }
					: {})
			}
			const rows = (
				yield* options.indexRepo.listConceptIndexRows(structuralFilter)
			).filter(
				(row) =>
					filter.includeUnpublished === true || isConceptPublished(row.status)
			)
			const loadedOptions = yield* Effect.forEach(
				rows,
				(row) => readPackWithFallback(row).pipe(Effect.option),
				{ concurrency: 8 }
			)
			const packs: Array<ConceptPack> = []
			for (const loaded of loadedOptions) {
				if (
					Option.isSome(loaded) &&
					(filter.includeUnpublished === true ||
						isConceptPublished(loaded.value.status)) &&
					(filter.query === undefined ||
						matchesConceptPackQuery(loaded.value, filter.query))
				) {
					packs.push(loaded.value)
				}
			}
			return packs
		}),
		getConceptPack: Effect.fn("CurriculumStore.getConceptPack")(function*(
			conceptId,
			getOptions
		) {
			const allowUnpublished = getOptions?.includeUnpublished === true
			const row = yield* options.indexRepo.getConceptIndexRow(conceptId)
			if (row !== undefined) {
				if (!allowUnpublished && !isConceptPublished(row.status)) {
					return yield* new ConceptNotFoundError({ conceptId })
				}
				const loaded = yield* readPackWithFallback(row)
				if (!allowUnpublished && !isConceptPublished(loaded.status)) {
					return yield* new ConceptNotFoundError({ conceptId })
				}
				return loaded
			}
			const fallback = options.fallbackPacksById?.get(conceptId)
			if (
				fallback !== undefined &&
				(allowUnpublished || isConceptPublished(fallback.status))
			) {
				return fallback
			}
			return yield* new ConceptNotFoundError({ conceptId })
		}),
		searchConcepts: Effect.fn("CurriculumStore.searchConcepts")(function*(
			query
		) {
			const rows = (yield* options.indexRepo.listConceptIndexRows()).filter(
				(row) => isConceptPublished(row.status)
			)
			const normalized = normalizeConceptSearchToken(query)
			if (normalized.length === 0) {
				return rows.map(toConceptSummary)
			}
			const matchedOptions = yield* Effect.forEach(
				rows,
				(row) =>
					Effect.gen(function*() {
						if (
							matchesConceptSearchFields(
								{
									conceptId: row.conceptId,
									title: row.title,
									topicSlug: row.topicSlug,
									subject: row.subject,
									gradeOrTrack: row.gradeOrTrack,
									phenomenonQuestion: row.phenomenonQuestion,
									realWorldMarkdown: row.realWorldMarkdown,
									analogyTitle: row.analogyTitle,
									analogyMarkdown: row.analogyMarkdown,
									articleMarkdown: row.articleMarkdown
								},
								normalized
							)
						) {
							return Option.some(toConceptSummary(row))
						}
						if (
							row.phenomenonQuestion !== undefined &&
							row.phenomenonQuestion.trim().length > 0
						) {
							return Option.none()
						}
						const packOpt = yield* readPackWithFallback(row).pipe(Effect.option)
						if (
							Option.isSome(packOpt) &&
							isConceptPublished(packOpt.value.status) &&
							matchesConceptPackSearch(packOpt.value, query, normalized)
						) {
							return Option.some(toConceptSummary(packOpt.value))
						}
						return Option.none()
					}),
				{ concurrency: 8 }
			)
			const matched: Array<ConceptSummary> = []
			for (const item of matchedOptions) {
				if (Option.isSome(item)) {
					matched.push(item.value)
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
