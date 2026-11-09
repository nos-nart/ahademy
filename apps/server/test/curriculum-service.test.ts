import { describe, expect, it } from "@effect/vitest"
import { ConceptId } from "@ahademy/domain"
import { Effect, Exit } from "effect"
import {
	CurriculumStore,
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
})
