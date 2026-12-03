import { isActorCurrentlyBanned } from "@ahademy/auth"
import {
	type ConceptId,
	type ConceptNotFoundError,
	type ConceptPack,
	type ConceptSummary,
	CurriculumRpcs,
	type EducationStage,
	matchesConceptPackQuery,
	normalizeConceptSearchToken,
	SUBJECT_EN_LABELS,
	SUBJECT_VI_LABELS,
	type Subject
} from "@ahademy/domain"
import { Context, Effect, Option } from "effect"
import {
	RpcSessionAuth,
	type RpcSessionAuthenticator,
	toWebHeadersFromRpcHeaders
} from "../admin/current-auth-actor"

export interface CurriculumFilter {
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
	readonly query?: string | undefined
	readonly includeUnpublished?: boolean | undefined
}

export interface GetConceptPackOptions {
	readonly includeUnpublished?: boolean | undefined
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
			conceptId: ConceptId,
			options?: GetConceptPackOptions | undefined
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
	version: pack.version,
	...(pack.status !== undefined ? { status: pack.status } : {}),
	...(pack.locale !== undefined ? { locale: pack.locale } : {}),
	...(pack.chapterSlug !== undefined ? { chapterSlug: pack.chapterSlug } : {}),
	...(pack.chapterOrder !== undefined
		? { chapterOrder: pack.chapterOrder }
		: {}),
	...(pack.lessonOrder !== undefined ? { lessonOrder: pack.lessonOrder } : {}),
	...(pack.curriculumStream !== undefined
		? { curriculumStream: pack.curriculumStream }
		: {}),
	...(pack.track !== undefined ? { track: pack.track } : {}),
	...(pack.prerequisiteConceptIds !== undefined
		? { prerequisiteConceptIds: pack.prerequisiteConceptIds }
		: {})
})

export const isConceptPublished = (
	status?: ConceptPack["status"] | undefined
): boolean => status === undefined || status === "published"

export const matchesConceptSearchFields = (
	fields: {
		readonly conceptId: string
		readonly title: string
		readonly topicSlug: string
		readonly subject: Subject
		readonly gradeOrTrack: string
		readonly phenomenonQuestion?: string | undefined
		readonly realWorldMarkdown?: string | undefined
		readonly analogyTitle?: string | undefined
		readonly analogyMarkdown?: string | undefined
		readonly articleMarkdown?: string | undefined
	},
	normalizedQuery: string
): boolean => {
	const haystack = normalizeConceptSearchToken(
		[
			fields.conceptId,
			fields.title,
			fields.topicSlug,
			fields.subject,
			SUBJECT_VI_LABELS[fields.subject],
			SUBJECT_EN_LABELS[fields.subject],
			fields.gradeOrTrack,
			fields.phenomenonQuestion ?? "",
			fields.realWorldMarkdown ?? "",
			fields.analogyTitle ?? "",
			fields.analogyMarkdown ?? "",
			fields.articleMarkdown ?? ""
		].join(" ")
	)
	return haystack.includes(normalizedQuery)
}

export const matchesConceptPackSearch = (
	pack: ConceptPack,
	query: string,
	normalizedQuery: string
): boolean =>
	matchesConceptPackQuery(pack, query) ||
	matchesConceptSearchFields(
		{
			conceptId: pack.conceptId,
			title: pack.title,
			topicSlug: pack.topicSlug,
			subject: pack.subject,
			gradeOrTrack: pack.gradeOrTrack,
			phenomenonQuestion: pack.realWorldHook.phenomenonQuestion,
			realWorldMarkdown: pack.realWorldHook.explanationMarkdown,
			analogyTitle: pack.analogyBlock.title,
			analogyMarkdown: pack.analogyBlock.bodyMarkdown,
			articleMarkdown: pack.realWorldHook.articleMarkdown
		},
		normalizedQuery
	)

export const filterConceptPacks = (
	packs: Iterable<ConceptPack>,
	filter: CurriculumFilter
): ReadonlyArray<ConceptPack> =>
	Array.from(packs).filter((pack) => {
		if (filter.includeUnpublished !== true && !isConceptPublished(pack.status)) {
			return false
		}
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

const isVerifiedAdminRequest = (
	sessionAuth: RpcSessionAuthenticator,
	rpcHeaders: Readonly<Record<string, string>>
): Effect.Effect<boolean> =>
	sessionAuth
		.resolveSessionActor(toWebHeadersFromRpcHeaders(rpcHeaders))
		.pipe(
			Effect.map(
				(actorOpt) =>
					Option.isSome(actorOpt) &&
					actorOpt.value.role === "admin" &&
					!isActorCurrentlyBanned(actorOpt.value)
			)
		)

export const CurriculumRpcHandlersLive = CurriculumRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* CurriculumStore
		const sessionAuth = yield* RpcSessionAuth
		return {
			ListConcepts: (payload, { headers }) =>
				Effect.gen(function*() {
					const includeUnpublished =
						payload.includeUnpublished === true
							? yield* isVerifiedAdminRequest(sessionAuth, headers)
							: false
					return yield* store.listConcepts({
						...payload,
						includeUnpublished
					})
				}),
			ListConceptPacks: (payload, { headers }) =>
				Effect.gen(function*() {
					const includeUnpublished =
						payload.includeUnpublished === true
							? yield* isVerifiedAdminRequest(sessionAuth, headers)
							: false
					return yield* store.listConceptPacks({
						...payload,
						includeUnpublished
					})
				}),
			GetConceptPack: ({ conceptId }, { headers }) =>
				Effect.gen(function*() {
					const includeUnpublished = yield* isVerifiedAdminRequest(
						sessionAuth,
						headers
					)
					return yield* store.getConceptPack(conceptId, {
						includeUnpublished
					})
				}),
			SearchConcepts: ({ query }) => store.searchConcepts(query)
		}
	})
)
