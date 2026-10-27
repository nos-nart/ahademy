import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	HIGH_SCHOOL_SEED_PACKS,
	HIGH_SCHOOL_SEED_PACKS_EN,
	validateAllConceptPacks
} from "../src/index"

describe("Offline content-cli seed pack validator", () => {
	it.effect("validates all High School Chemistry, Physics, Math, Biology, and Informatics seed ConceptPacks in Vietnamese and English", () =>
		Effect.gen(function*() {
			const validatedVi = yield* validateAllConceptPacks(HIGH_SCHOOL_SEED_PACKS)
			expect(validatedVi.length).toBe(5)
			expect(validatedVi.map((p) => p.subject)).toEqual([
				"chemistry",
				"physics",
				"math",
				"biology",
				"informatics"
			])
			expect(validatedVi[0]?.title).toContain("Tính khối lượng chất")
			expect(validatedVi[0]?.problemTypes?.length).toBe(2)
			expect(validatedVi[0]?.problemTypes?.[0]?.methods.length).toBe(2)

			const validatedEn = yield* validateAllConceptPacks(
				HIGH_SCHOOL_SEED_PACKS_EN
			)
			expect(validatedEn.length).toBe(5)
			expect(validatedEn[0]?.title).toContain("Calculating Substance Mass")
		})
	)
})
