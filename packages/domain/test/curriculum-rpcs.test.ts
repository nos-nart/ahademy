import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	ConceptId,
	ConceptNotFoundError,
	CurriculumRpcs,
	GetConceptPackRpc
} from "../src/index.js"

describe("CurriculumRpcs group definition", () => {
	it.effect("registers ListConcepts, GetConceptPack, and SearchConcepts procedures with typed schemas", () =>
		Effect.gen(function*() {
			expect(CurriculumRpcs.requests.has("ListConcepts")).toBe(true)
			expect(CurriculumRpcs.requests.has("GetConceptPack")).toBe(true)
			expect(CurriculumRpcs.requests.has("SearchConcepts")).toBe(true)

			const payload = yield* Schema.decodeUnknownEffect(GetConceptPackRpc.payloadSchema)({
				conceptId: "chem-10-mol-mass"
			})
			expect(payload.conceptId).toBe(ConceptId.makeUnsafe("chem-10-mol-mass"))

			const notFound = new ConceptNotFoundError({
				conceptId: ConceptId.makeUnsafe("missing-id")
			})
			expect(notFound._tag).toBe("ConceptNotFoundError")
		})
	)
})

