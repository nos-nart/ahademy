import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "@effect/vitest"
import { MockExam, scoreMockExam } from "@ahademy/domain"
import { Effect, Schema } from "effect"
import {
	HIGH_SCHOOL_SEED_PACKS,
	HIGH_SCHOOL_SEED_PACKS_EN,
	SEED_THPT_MOCK_EXAMS,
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
			for (const pack of validatedEn) {
				expect(pack.locale).toBe("en")
			}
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

	it.effect("enforces multi-hop BackwardTrees, non-Option-A MCQ diversity, and valid 2025 THPT starter MockExams", () =>
		Effect.gen(function*() {
			const chemMol = HIGH_SCHOOL_SEED_PACKS.find(
				(p) => p.conceptId === "chem-10-mol-mass"
			)
			const chemGoalCount =
				chemMol?.backwardTree.nodes.filter((n) => n._tag === "GoalNode")
					.length ?? 0
			expect(chemGoalCount).toBeGreaterThanOrEqual(2)

			const mcqCorrectIndices = new Set<number>()
			for (const pack of HIGH_SCHOOL_SEED_PACKS) {
				for (const pt of pack.problemTypes ?? []) {
					for (const ex of pt.practiceExercises ?? []) {
						if (ex.question._tag === "MultipleChoiceQuestion") {
							mcqCorrectIndices.add(ex.question.correctOptionIndex)
						}
					}
				}
			}
			expect(mcqCorrectIndices.size).toBeGreaterThanOrEqual(3)

			expect(SEED_THPT_MOCK_EXAMS.length).toBe(3)
			const decodeExam = Schema.decodeUnknownEffect(MockExam)
			for (const exam of SEED_THPT_MOCK_EXAMS) {
				const decoded = yield* decodeExam(exam)
				expect(decoded.questions.length).toBe(4)
				const blankScore = scoreMockExam(decoded, [])
				expect(blankScore.maxScore).toBeGreaterThan(0)
			}
		})
	)

	it.effect("rejects duplicate conceptIds, invalid exercise backwardTree, invalid markdown STEM fences, and VI/EN methods or practiceExercises parity mismatches", () =>
		Effect.gen(function*() {
			const duplicateVi = [
				HIGH_SCHOOL_SEED_PACKS[0]!,
				HIGH_SCHOOL_SEED_PACKS[0]!,
				...HIGH_SCHOOL_SEED_PACKS.slice(2)
			]
			const duplicateReason = yield* validateBilingualSeedPacks(
				duplicateVi,
				HIGH_SCHOOL_SEED_PACKS_EN
			).pipe(
				Effect.map(() => "ok"),
				Effect.catchTag("InvalidBackwardGraphError", (err) =>
					Effect.succeed(err.reason)
				)
			)
			expect(duplicateReason).toContain("Duplicate conceptId")

			const badStemVi = HIGH_SCHOOL_SEED_PACKS.map((pack, idx) =>
				idx === 0
					? {
							...pack,
							eli5Block: {
								summaryQuestion: pack.eli5Block!.summaryQuestion,
								bodyMarkdown:
									'```math-2d\n{"_tag":"math-2d","xDomain":[10,-10],"yDomain":[-5,5],"functions":[{"id":"f1","expression":"x"}],"vectors":[]}\n```'
							}
						}
					: pack
			)
			const badStemReason = yield* validateBilingualSeedPacks(
				badStemVi,
				HIGH_SCHOOL_SEED_PACKS_EN
			).pipe(
				Effect.map(() => "ok"),
				Effect.catchTag("InvalidBackwardGraphError", (err) =>
					Effect.succeed(err.reason)
				)
			)
			expect(badStemReason).toContain("Invalid STEM block in")

			const mismatchedMethodsEn = HIGH_SCHOOL_SEED_PACKS_EN.map((pack, idx) =>
				idx === 0
					? {
							...pack,
							problemTypes: pack.problemTypes?.map((pt, ptIdx) =>
								ptIdx === 0 ? { ...pt, methods: pt.methods.slice(0, 1) } : pt
							)
						}
					: pack
			)
			const methodParityReason = yield* validateBilingualSeedPacks(
				HIGH_SCHOOL_SEED_PACKS,
				mismatchedMethodsEn
			).pipe(
				Effect.map(() => "ok"),
				Effect.catchTag("InvalidBackwardGraphError", (err) =>
					Effect.succeed(err.reason)
				)
			)
			expect(methodParityReason).toContain("methods.length mismatch")

			const mismatchedExercisesEn = HIGH_SCHOOL_SEED_PACKS_EN.map((pack, idx) =>
				idx === 0
					? {
							...pack,
							problemTypes: pack.problemTypes?.map((pt, ptIdx) =>
								ptIdx === 0
									? {
											...pt,
											practiceExercises: pt.practiceExercises?.map(
												(ex, exIdx) =>
													exIdx === 0
														? { ...ex, exerciseId: "ex-mismatched-id" }
														: ex
											)
										}
									: pt
							)
						}
					: pack
			)
			const exerciseParityReason = yield* validateBilingualSeedPacks(
				HIGH_SCHOOL_SEED_PACKS,
				mismatchedExercisesEn
			).pipe(
				Effect.map(() => "ok"),
				Effect.catchTag("InvalidBackwardGraphError", (err) =>
					Effect.succeed(err.reason)
				)
			)
			expect(exerciseParityReason).toContain("practiceExercises[0] parity mismatch")

			const badExerciseTreeVi = HIGH_SCHOOL_SEED_PACKS.map((pack, idx) =>
				idx === 0
					? {
							...pack,
							problemTypes: pack.problemTypes?.map((pt, ptIdx) =>
								ptIdx === 0
									? {
											...pt,
											practiceExercises: pt.practiceExercises?.map(
												(ex, exIdx) =>
													exIdx === 0
														? {
																...ex,
																question: {
																	...ex.question,
																	backwardTree: {
																		goalNodeId: pack.backwardTree.goalNodeId,
																		nodes: []
																	}
																}
															}
														: ex
											)
										}
									: pt
							)
						}
					: pack
			)
			const badExTreeReason = yield* validateBilingualSeedPacks(
				badExerciseTreeVi,
				HIGH_SCHOOL_SEED_PACKS_EN
			).pipe(
				Effect.map(() => "ok"),
				Effect.catchTag("InvalidBackwardGraphError", (err) =>
					Effect.succeed(err.reason)
				)
			)
			expect(badExTreeReason).toContain("GoalNode")
		})
	)

	it("keeps messages/vi.json and messages/en.json key sets and Paraglide {param} placeholders in exact 1:1 parity without raw LaTeX braces", () => {
		const repoRoot = resolve(import.meta.dirname, "../../..")
		const viMessages = JSON.parse(
			readFileSync(resolve(repoRoot, "messages/vi.json"), "utf8")
		) as Record<string, unknown>
		const enMessages = JSON.parse(
			readFileSync(resolve(repoRoot, "messages/en.json"), "utf8")
		) as Record<string, unknown>
		const viKeys = Object.keys(viMessages).sort()
		const enKeys = Object.keys(enMessages).sort()
		expect(viKeys).toEqual(enKeys)

		const extractPlaceholders = (raw: string): ReadonlyArray<string> => {
			const matches = raw.match(/\{[A-Za-z0-9_]+\}/g) ?? []
			return Array.from(new Set(matches)).sort()
		}

		const latexBracePattern = /(\\[A-Za-z]+|[\^_])\{[^}]*\}/
		for (const key of viKeys) {
			if (key === "$schema") {
				continue
			}
			const viVal = viMessages[key]
			const enVal = enMessages[key]
			if (typeof viVal !== "string" || typeof enVal !== "string") {
				continue
			}
			expect(
				latexBracePattern.test(viVal),
				`messages/vi.json["${key}"] contains unescaped LaTeX braces that Paraglide parses as interpolation params`
			).toBe(false)
			expect(
				latexBracePattern.test(enVal),
				`messages/en.json["${key}"] contains unescaped LaTeX braces that Paraglide parses as interpolation params`
			).toBe(false)
			expect(
				extractPlaceholders(viVal),
				`Paraglide placeholder mismatch for key "${key}"`
			).toEqual(extractPlaceholders(enVal))
		}
	})
})
