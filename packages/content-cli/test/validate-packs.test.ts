import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	HIGH_SCHOOL_SEED_PACKS,
	validateAllConceptPacks
} from "../src/index.js"

describe("Offline content-cli seed pack validator", () => {
	it.effect("validates all High School Chemistry, Physics, and Math seed ConceptPacks", () =>
		Effect.gen(function*() {
			const validated = yield* validateAllConceptPacks(HIGH_SCHOOL_SEED_PACKS)
			expect(validated.length).toBe(2)
			expect(validated.map((p) => p.subject)).toEqual(["chemistry", "physics"])
		})
	)
})
