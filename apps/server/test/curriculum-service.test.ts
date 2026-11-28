import { describe, expect, it } from "@effect/vitest"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { ConceptId } from "@ahademy/domain"
import { Effect, Exit } from "effect"
import {
	CurriculumStore,
	makeInMemoryCurriculumStoreLayer,
	makeSeedCurriculumStoreLayer
} from "../src/index"

describe("CurriculumStore service and RPC backing store", () => {
	it.effect("lists concepts by subject, fetches a ConceptPack, and returns ConceptNotFoundError for unknown IDs", () =>
		Effect.gen(function*() {
			const store = yield* CurriculumStore
			const chemistryList = yield* store.listConcepts({
				stage: "high_school",
				gradeOrTrack: "grade_10",
				subject: "chemistry"
			})
			expect(chemistryList.length).toBe(1)
			expect(chemistryList[0]?.conceptId).toBe(ConceptId.makeUnsafe("chem-10-mol-mass"))

			const pack = yield* store.getConceptPack(ConceptId.makeUnsafe("chem-10-mol-mass"))
			expect(pack.analogyBlock.title).toContain("Số mol")

			const missingExit = yield* Effect.exit(
				store.getConceptPack(ConceptId.makeUnsafe("unknown-id"))
			)
			expect(Exit.isFailure(missingExit)).toBe(true)
			if (Exit.isFailure(missingExit)) {
				const err = missingExit.cause
				expect(String(err)).toContain("ConceptNotFoundError")
			}

			const chatelierPacks = yield* store.listConceptPacks({
				query: "le chatelier"
			})
			expect(chatelierPacks.length).toBeGreaterThanOrEqual(1)
			expect(
				chatelierPacks.some(
					(item) => item.topicSlug === "can-bang-hoa-hoc"
				)
			).toBe(true)

			const noMatchSummaries = yield* store.listConcepts({
				query: "khong-ton-tai-chuyen-de-nay-999"
			})
			expect(noMatchSummaries).toHaveLength(0)
		}).pipe(Effect.provide(makeSeedCurriculumStoreLayer()))
	)

	it.effect("excludes draft and archived concepts from student browse and search unless includeUnpublished is true", () =>
		Effect.gen(function*() {
			const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
			const draftId = ConceptId.makeUnsafe("draft-concept-hidden")
			const archivedId = ConceptId.makeUnsafe("archived-concept-hidden")
			const layer = makeInMemoryCurriculumStoreLayer([
				basePack,
				{
					...basePack,
					conceptId: draftId,
					title: "Draft Hidden Lesson",
					status: "draft"
				},
				{
					...basePack,
					conceptId: archivedId,
					title: "Archived Hidden Lesson",
					status: "archived"
				}
			])
			const store = yield* CurriculumStore.pipe(Effect.provide(layer))

			const studentList = yield* store.listConcepts({})
			expect(studentList.map((c) => c.conceptId)).toEqual([basePack.conceptId])

			const studentPacks = yield* store.listConceptPacks({})
			expect(studentPacks.map((p) => p.conceptId)).toEqual([basePack.conceptId])

			const searchHidden = yield* store.searchConcepts("Hidden Lesson")
			expect(searchHidden).toHaveLength(0)

			const adminList = yield* store.listConcepts({ includeUnpublished: true })
			expect(adminList).toHaveLength(3)

			const hiddenDraftExit = yield* Effect.exit(store.getConceptPack(draftId))
			expect(Exit.isFailure(hiddenDraftExit)).toBe(true)

			const adminDraft = yield* store.getConceptPack(draftId, {
				includeUnpublished: true
			})
			expect(adminDraft.conceptId).toBe(draftId)
		})
	)
})
