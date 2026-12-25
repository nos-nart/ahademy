import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	ConceptId,
	ConceptNotFoundError,
	ExamId,
	ExamNotFoundError,
	type MockExam,
	QuestionId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	makeInMemoryR2Bucket,
	makeR2ContentPackReader
} from "../src/domains/storage/r2-pack-reader"

const sampleExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-chem-10"),
	title: "De kiem tra Hoa 10",
	stage: "high_school",
	gradeOrTrack: "10",
	subject: "chemistry",
	durationSeconds: 600,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Khoi luong mol cua Fe2O3 la:",
			options: ["160 g/mol", "100 g/mol", "56 g/mol", "80 g/mol"],
			correctOptionIndex: 0,
			explanationMarkdown: "2*56 + 3*16 = 160",
			conceptId: ConceptId.makeUnsafe("chem-10-mol-mass")
		}
	]
}

describe("R2ContentPackReader", () => {
	it.effect("reads and validates a ConceptPack from R2 bucket storage", () =>
		Effect.gen(function*() {
			const pack = HIGH_SCHOOL_SEED_PACKS[0]!
			const bucket = makeInMemoryR2Bucket({
				"concepts/chem-10-mol-mass/v1.json": JSON.stringify(
					Schema.encodeSync(
						Schema.fromJsonString(Schema.Unknown)
					)
						? pack
						: pack
				)
			})
			const reader = makeR2ContentPackReader(bucket)

			const loaded = yield* reader.readConceptPack(
				ConceptId.makeUnsafe("chem-10-mol-mass"),
				1
			)
			expect(loaded.conceptId).toBe(pack.conceptId)
			expect(loaded.title).toBe(pack.title)
		})
	)

	it.effect("returns ConceptNotFoundError when R2 object is missing", () =>
		Effect.gen(function*() {
			const bucket = makeInMemoryR2Bucket({})
			const reader = makeR2ContentPackReader(bucket)

			const error = yield* Effect.flip(
				reader.readConceptPack(ConceptId.makeUnsafe("missing-pack"), 1)
			)
			expect(error).toBeInstanceOf(ConceptNotFoundError)
		})
	)

	it.effect("reads and validates a MockExam from R2 bucket storage", () =>
		Effect.gen(function*() {
			const bucket = makeInMemoryR2Bucket({
				"exams/exam-chem-10/v1.json": JSON.stringify(sampleExam)
			})
			const reader = makeR2ContentPackReader(bucket)

			const loaded = yield* reader.readExamPack(
				ExamId.makeUnsafe("exam-chem-10"),
				1
			)
			expect(loaded.examId).toBe(sampleExam.examId)
			expect(loaded.title).toBe(sampleExam.title)
		})
	)

	it.effect("returns ExamNotFoundError when exam R2 object is missing", () =>
		Effect.gen(function*() {
			const bucket = makeInMemoryR2Bucket({})
			const reader = makeR2ContentPackReader(bucket)

			const error = yield* Effect.flip(
				reader.readExamPack(ExamId.makeUnsafe("missing-exam"), 1)
			)
			expect(error).toBeInstanceOf(ExamNotFoundError)
		})
	)

	it.effect(
		"preserves receiver binding when calling put and delete on class-based R2Bucket instances",
		() =>
			Effect.gen(function*() {
				class BoundR2Bucket {
					private readonly store = new Map<string, string>()

					async get(key: string) {
						const raw = this.store.get(key)
						return raw === undefined ? null : { text: async () => raw }
					}

					async put(key: string, value: string) {
						this.store.set(key, value)
					}

					async delete(key: string) {
						this.store.delete(key)
					}
				}

				const bucket = new BoundR2Bucket()
				const reader = makeR2ContentPackReader(bucket)
				const pack = HIGH_SCHOOL_SEED_PACKS[0]!

				const conceptKey = yield* reader.writeConceptPack(pack)
				expect(conceptKey).toContain(pack.conceptId)
				const roundTrip = yield* reader.readConceptPack(
					pack.conceptId,
					pack.version
				)
				expect(roundTrip.conceptId).toBe(pack.conceptId)

				yield* reader.deleteConceptPack(pack.conceptId, pack.version)
				const deletedErr = yield* Effect.flip(
					reader.readConceptPack(pack.conceptId, pack.version)
				)
				expect(deletedErr).toBeInstanceOf(ConceptNotFoundError)

				const examKey = yield* reader.writeExamPack(sampleExam)
				expect(examKey).toContain(sampleExam.examId)
				const roundTripExam = yield* reader.readExamPack(
					sampleExam.examId,
					sampleExam.version
				)
				expect(roundTripExam.examId).toBe(sampleExam.examId)
			})
	)

	it.effect(
		"dies explicitly if writeConceptPack or deleteConceptPack is called on a read-only bucket",
		() =>
			Effect.gen(function*() {
				const readOnlyBucket = {
					get: async () => null
				}
				const reader = makeR2ContentPackReader(readOnlyBucket)
				const pack = HIGH_SCHOOL_SEED_PACKS[0]!
				const writeExit = yield* Effect.exit(reader.writeConceptPack(pack))
				expect(writeExit._tag).toBe("Failure")
				const delExit = yield* Effect.exit(
					reader.deleteConceptPack(pack.conceptId, pack.version)
				)
				expect(delExit._tag).toBe("Failure")
			})
	)

	it.effect(
		"rejects path traversal IDs and invalid versions without touching R2 bucket methods",
		() =>
			Effect.gen(function*() {
				const touchedKeys: Array<string> = []
				const spyBucket = {
					get: async (key: string) => {
						touchedKeys.push(`get:${key}`)
						return null
					},
					put: async (key: string) => {
						touchedKeys.push(`put:${key}`)
					},
					delete: async (key: string) => {
						touchedKeys.push(`delete:${key}`)
					}
				}
				const reader = makeR2ContentPackReader(spyBucket)
				const traversalConceptId = "../secrets/admin" as ConceptId
				const traversalExamId = "exam\\..\\secret" as ExamId

				const readConceptExit = yield* Effect.exit(
					reader.readConceptPack(traversalConceptId, 1)
				)
				expect(readConceptExit._tag).toBe("Failure")

				const readInvalidVersionErr = yield* Effect.flip(
					reader.readConceptPack(
						ConceptId.makeUnsafe("chem-10-mol-mass"),
						0
					)
				)
				expect(readInvalidVersionErr).toBeInstanceOf(ConceptNotFoundError)

				const readExamExit = yield* Effect.exit(
					reader.readExamPack(traversalExamId, 1)
				)
				expect(readExamExit._tag).toBe("Failure")

				const pack = HIGH_SCHOOL_SEED_PACKS[0]!
				const writeBadVersionExit = yield* Effect.exit(
					reader.writeConceptPack({
						...pack,
						version: 1.5
					})
				)
				expect(writeBadVersionExit._tag).toBe("Failure")

				const deleteBadIdExit = yield* Effect.exit(
					reader.deleteExamPack(traversalExamId, 1)
				)
				expect(deleteBadIdExit._tag).toBe("Failure")

				expect(touchedKeys).toEqual([])
			})
	)

	it.effect(
		"propagates R2 I/O outages as defects instead of disguising them as ConceptNotFoundError",
		() =>
			Effect.gen(function* () {
				const failingBucket = {
					get: async () => {
						throw new Error("R2 transient 503 outage")
					}
				}
				const reader = makeR2ContentPackReader(failingBucket)
				const exit = yield* Effect.exit(
					reader.readConceptPack(ConceptId.makeUnsafe("chem-10-mol-mass"), 1)
				)
				expect(exit._tag).toBe("Failure")
				if (exit._tag === "Failure") {
					expect(String(exit.cause)).toContain("R2 transient 503 outage")
					expect(String(exit.cause)).not.toContain("ConceptNotFoundError")
				}
			})
	)
})
