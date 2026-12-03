import { describe, expect, it } from "@effect/vitest"
import {
	ConceptId,
	ExamId,
	r2KeyForAsset,
	r2KeyForConceptPack,
	r2KeyForExamPack
} from "../src/index"

describe("R2 storage key builders", () => {
	it("builds keys for valid positive safe integer versions", () => {
		const conceptId = ConceptId.makeUnsafe("chem-10-mol-mass")
		const examId = ExamId.makeUnsafe("exam-thpt-math-2026-01")
		expect(r2KeyForConceptPack(conceptId, 1)).toBe(
			"concepts/chem-10-mol-mass/v1.json"
		)
		expect(r2KeyForExamPack(examId, 42)).toBe(
			"exams/exam-thpt-math-2026-01/v42.json"
		)
		expect(r2KeyForAsset("abc_123-xyz", ".png")).toBe("assets/abc_123-xyz.png")
	})

	it("throws RangeError when pack version is not a positive safe integer", () => {
		const conceptId = ConceptId.makeUnsafe("chem-10-mol-mass")
		const examId = ExamId.makeUnsafe("exam-thpt-math-2026-01")
		for (const badVersion of [
			0,
			-1,
			1.5,
			Number.NaN,
			Number.POSITIVE_INFINITY,
			Number.MAX_SAFE_INTEGER + 1
		]) {
			expect(() => r2KeyForConceptPack(conceptId, badVersion)).toThrow(
				RangeError
			)
			expect(() => r2KeyForExamPack(examId, badVersion)).toThrow(RangeError)
		}
	})
})
