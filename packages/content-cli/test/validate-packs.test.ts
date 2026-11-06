import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	HIGH_SCHOOL_SEED_PACKS,
	HIGH_SCHOOL_SEED_PACKS_EN,
	validateBilingualSeedPacks
} from "../src/index"

describe("Offline content-cli seed pack validator", () => {
	it.effect("validates all High School Chemistry, Physics, Math, Biology, and Informatics seed ConceptPacks in Vietnamese and English with full structural parity", () =>
		Effect.gen(function*() {
			const { vi: validatedVi, en: validatedEn } =
				yield* validateBilingualSeedPacks(
					HIGH_SCHOOL_SEED_PACKS,
					HIGH_SCHOOL_SEED_PACKS_EN
				)
			expect(validatedVi.length).toBe(10)
			expect(validatedVi[0]?.title).toContain("Tính khối lượng chất")
			expect(validatedVi[0]?.interactiveLab?._tag).toBe(
				"BalanceScaleManipulative"
			)
			expect(validatedVi[0]?.problemTypes?.length).toBe(2)
			expect(validatedVi[0]?.problemTypes?.[0]?.methods.length).toBe(2)

			const primaryMathVi = validatedVi.find(
				(p) => p.conceptId === "math-5-sum-ratio-bar-model"
			)
			expect(primaryMathVi?.stage).toBe("primary")
			expect(primaryMathVi?.interactiveLab?._tag).toBe("BarModelManipulative")

			const middleKhtnVi = validatedVi.find(
				(p) => p.conceptId === "khtn-8-archimedes-buoyancy"
			)
			expect(middleKhtnVi?.stage).toBe("middle")
			expect(middleKhtnVi?.subject).toBe("natural_science")
			expect(middleKhtnVi?.interactiveLab?._tag).toBe(
				"ParameterSandboxManipulative"
			)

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

			expect(validatedEn.length).toBe(10)
			expect(validatedEn[0]?.title).toContain("Calculating Substance Mass")
			const chemEqEn = validatedEn.find(
				(p) => p.conceptId === "chem-11-chemical-equilibrium"
			)
			expect(chemEqEn?.title).toContain("Chemical Equilibrium")
			expect(chemEqEn?.eli5Block?.summaryQuestion.length).toBeGreaterThan(10)
		})
	)

	it.effect("rejects asymmetric VI/EN seed packs missing eli5Block or 3-tier practiceExercises", () =>
		Effect.gen(function*() {
			const incompleteEn = HIGH_SCHOOL_SEED_PACKS_EN.map((pack, idx) =>
				idx === 0 ? { ...pack, eli5Block: undefined } : pack
			)
			const reason = yield* validateBilingualSeedPacks(
				HIGH_SCHOOL_SEED_PACKS,
				incompleteEn
			).pipe(
				Effect.map(() => "ok"),
				Effect.catchTag("InvalidBackwardGraphError", (err) =>
					Effect.succeed(err.reason)
				)
			)
			expect(reason).toContain("missing required eli5Block")
		})
	)
})
