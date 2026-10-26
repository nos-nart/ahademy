import { describe, expect, it } from "@effect/vitest"
import { ConceptId, ExamId } from "@ahademy/domain"
import { getTableName } from "drizzle-orm"
import { Schema } from "effect"
import {
	accounts,
	ahademySchema,
	authTables,
	communityAnalogies,
	conceptMastery,
	conceptsIndex,
	ConceptIndexSelectSchema,
	examAttempts,
	examsIndex,
	helpfulVotes,
	r2KeyForAsset,
	r2KeyForConceptPack,
	r2KeyForExamPack,
	sessions,
	threadReplies,
	threads,
	users,
	verifications
} from "../src/index"

describe("@ahademy/database schema and R2 key builders", () => {
	it("defines all twelve PostgreSQL tables for PlanetScale / Hyperdrive", () => {
		expect(getTableName(users)).toBe("users")
		expect(getTableName(sessions)).toBe("sessions")
		expect(getTableName(accounts)).toBe("accounts")
		expect(getTableName(verifications)).toBe("verifications")
		expect(getTableName(conceptsIndex)).toBe("concepts_index")
		expect(getTableName(examsIndex)).toBe("exams_index")
		expect(getTableName(examAttempts)).toBe("exam_attempts")
		expect(getTableName(conceptMastery)).toBe("concept_mastery")
		expect(getTableName(threads)).toBe("threads")
		expect(getTableName(threadReplies)).toBe("thread_replies")
		expect(getTableName(communityAnalogies)).toBe("community_analogies")
		expect(getTableName(helpfulVotes)).toBe("helpful_votes")
		expect(Object.keys(authTables)).toEqual([
			"users",
			"sessions",
			"accounts",
			"verifications"
		])
		expect(Object.keys(ahademySchema).length).toBe(12)
	})

	it("validates table rows using drizzle-orm/effect-schema", () => {
		const decoded = Schema.decodeUnknownSync(ConceptIndexSelectSchema)({
			conceptId: "chem-10-mol-mass",
			stage: "high_school",
			gradeOrTrack: "grade_10",
			subject: "chemistry",
			topicSlug: "luong-chat",
			title: "Tinh khoi luong chat",
			r2Key: "concepts/chem-10-mol-mass/v1.json",
			version: 1,
			updatedAt: new Date("2026-10-26T00:00:00.000Z")
		})
		expect(decoded.conceptId).toBe("chem-10-mol-mass")
		expect(decoded.version).toBe(1)
	})

	it("builds deterministic R2 object keys for concepts, exams, and assets", () => {
		expect(
			r2KeyForConceptPack(ConceptId.makeUnsafe("chem-10-mol-mass"), 2)
		).toBe("concepts/chem-10-mol-mass/v2.json")
		expect(
			r2KeyForExamPack(ExamId.makeUnsafe("exam-chem-10-midterm"), 1)
		).toBe("exams/exam-chem-10-midterm/v1.json")
		expect(r2KeyForAsset("9f86d081884c", "svg")).toBe(
			"assets/9f86d081884c.svg"
		)
	})
})
