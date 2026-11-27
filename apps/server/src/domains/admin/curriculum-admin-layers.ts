import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	CurriculumIndexRepository,
	type DatabaseClient,
	DrizzleCurriculumIndexRepositoryLive,
	makeInMemoryCurriculumIndexRepository,
	r2KeyForConceptPack
} from "@ahademy/database"
import { type ConceptId, ConceptPack } from "@ahademy/domain"
import { Effect, Layer, Schema } from "effect"
import { makeBackedCurriculumStoreLayer } from "../curriculum/backed-curriculum-store"
import type { CurriculumStore } from "../curriculum/curriculum-store"
import {
	makeInMemoryR2Bucket,
	makeR2ContentPackReader,
	makeR2PackStorageLayer,
	type R2BucketLike,
	R2PackStorage
} from "../storage/r2-pack-reader"
import { type AdminSeedState, type AdminStore, DEFAULT_SERVER_ADMIN_ACTOR } from "./admin-store"
import { makeInMemoryAdminStoreLayer } from "./in-memory-admin-store"

const encodeSeedConceptPack = Schema.encodeSync(Schema.fromJsonString(ConceptPack))

export const makeSharedCurriculumAndAdminStoreLayers = (
	seed: AdminSeedState = {}
): Layer.Layer<AdminStore | CurriculumStore> =>
	Layer.unwrap(
		Effect.sync(() => {
			const initialPacks = seed.packs ?? HIGH_SCHOOL_SEED_PACKS
			const sharedPacksMap =
				seed.sharedPacksMap ??
				new Map<ConceptId, ConceptPack>(initialPacks.map((pack) => [pack.conceptId, pack]))
			const r2Reader =
				seed.r2Reader ??
				(() => {
					const initialR2Objects: Record<string, string> = {}
					for (const pack of initialPacks) {
						initialR2Objects[r2KeyForConceptPack(pack.conceptId, pack.version)] =
							encodeSeedConceptPack(pack)
					}
					return makeR2ContentPackReader(makeInMemoryR2Bucket(initialR2Objects))
				})()
			const indexRepo =
				seed.indexRepo ??
				makeInMemoryCurriculumIndexRepository({
					concepts: initialPacks.map((pack) => ({
						conceptId: pack.conceptId,
						stage: pack.stage,
						gradeOrTrack: pack.gradeOrTrack,
						subject: pack.subject,
						topicSlug: pack.topicSlug,
						title: pack.title,
						phenomenonQuestion: pack.realWorldHook.phenomenonQuestion,
						realWorldMarkdown: pack.realWorldHook.explanationMarkdown,
						analogyTitle: pack.analogyBlock.title,
						analogyMarkdown: pack.analogyBlock.bodyMarkdown,
						articleMarkdown: pack.realWorldHook.articleMarkdown ?? "",
						r2Key: r2KeyForConceptPack(pack.conceptId, pack.version),
						version: pack.version,
						updatedAt: new Date("2026-11-05T00:00:00.000Z")
					}))
				})
			const seededUsers = seed.users ?? [DEFAULT_SERVER_ADMIN_ACTOR]

			return Layer.merge(
				makeInMemoryAdminStoreLayer({
					...seed,
					users: seededUsers,
					packs: initialPacks,
					sharedPacksMap,
					indexRepo,
					r2Reader
				}),
				makeBackedCurriculumStoreLayer({
					indexRepo,
					r2Reader,
					fallbackPacksById: sharedPacksMap
				})
			)
		})
	)

export const makeDrizzleAndR2CurriculumAdminLayers = (
	r2Bucket: R2BucketLike,
	seed: AdminSeedState = {}
): Layer.Layer<AdminStore | CurriculumStore, never, DatabaseClient> =>
	Layer.unwrap(
		Effect.gen(function* () {
			const indexRepo = yield* CurriculumIndexRepository
			const r2Reader = yield* R2PackStorage
			return makeSharedCurriculumAndAdminStoreLayers({
				...seed,
				indexRepo,
				r2Reader
			})
		})
	).pipe(
		Layer.provide(
			Layer.merge(DrizzleCurriculumIndexRepositoryLive, makeR2PackStorageLayer(r2Bucket))
		)
	)
