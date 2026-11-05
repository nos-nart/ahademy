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
			expect(validatedVi.length).toBe(6)
			expect(validatedVi[0]?.title).toContain("Tính khối lượng chất")
			expect(validatedVi[0]?.problemTypes?.length).toBe(2)
			expect(validatedVi[0]?.problemTypes?.[0]?.methods.length).toBe(2)

			const chemEqVi = validatedVi.find(
				(p) => p.conceptId === "chem-11-chemical-equilibrium"
			)
			expect(chemEqVi?.subject).toBe("chemistry")
			expect(chemEqVi?.title).toContain("Cân bằng hóa học")
			expect(chemEqVi?.eli5Block?.summaryQuestion.length).toBeGreaterThan(10)
			expect(chemEqVi?.problemTypes?.length).toBe(2)
			expect(chemEqVi?.problemTypes?.[0]?.methods.length).toBe(2)
			expect(
				chemEqVi?.problemTypes?.[0]?.practiceExercises?.map((e) => e.difficulty)
			).toEqual(["basic", "intermediate", "advanced"])
			expect(
				chemEqVi?.problemTypes?.[1]?.practiceExercises?.map((e) => e.difficulty)
			).toEqual(["basic", "intermediate", "advanced"])

			const validatedEn = yield* validateAllConceptPacks(
				HIGH_SCHOOL_SEED_PACKS_EN
			)
			expect(validatedEn.length).toBe(6)
			expect(validatedEn[0]?.title).toContain("Calculating Substance Mass")
			const chemEqEn = validatedEn.find(
				(p) => p.conceptId === "chem-11-chemical-equilibrium"
			)
			expect(chemEqEn?.title).toContain("Chemical Equilibrium")
			expect(chemEqEn?.eli5Block?.summaryQuestion.length).toBeGreaterThan(10)
		})
	)
})
