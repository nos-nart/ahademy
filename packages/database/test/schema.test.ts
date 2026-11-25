import { describe, expect, it } from "@effect/vitest"
import { ConceptId, ExamId } from "@ahademy/domain"
import { getTableName } from "drizzle-orm"
import { Effect, Schema } from "effect"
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
	makeInMemoryCurriculumIndexRepository,
	r2KeyForAsset,
	r2KeyForConceptPack,
	r2KeyForExamPack,
	scheduleEntries,
	ScheduleEntrySelectSchema,
	scheduleOverrides,
	ScheduleOverrideSelectSchema,
	sessions,
	studioFlashcardReviews,
	studioFlashcards,
	studioQuizAttempts,
	threadReplies,
	threads,
	users,
	verifications
} from "../src/index"

describe("@ahademy/database schema and R2 key builders", () => {
	it("defines all seventeen PostgreSQL tables for PlanetScale / Hyperdrive", () => {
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
		expect(getTableName(studioFlashcards)).toBe("studio_flashcards")
		expect(getTableName(studioFlashcardReviews)).toBe(
			"studio_flashcard_reviews"
		)
		expect(getTableName(studioQuizAttempts)).toBe("studio_quiz_attempts")
		expect(getTableName(scheduleEntries)).toBe("schedule_entries")
		expect(getTableName(scheduleOverrides)).toBe("schedule_overrides")
		expect(Object.keys(authTables)).toEqual([
			"users",
			"sessions",
			"accounts",
			"verifications"
		])
		expect(Object.keys(ahademySchema).length).toBe(17)
		expect(users.targetSchoolName.name).toBe("target_school_name")
		expect(users.targetSchoolName.default).toBe("")
		expect(users.targetSchoolName.notNull).toBe(true)
	})

	it("validates table rows using drizzle-orm/effect-schema", () => {
		const decoded = Schema.decodeUnknownSync(ConceptIndexSelectSchema)({
			conceptId: "chem-10-mol-mass",
			stage: "high_school",
			gradeOrTrack: "grade_10",
			subject: "chemistry",
			topicSlug: "luong-chat",
			title: "Tinh khoi luong chat",
			phenomenonQuestion: "Vì sao túi khí NaN3 cần đúng số gam?",
			realWorldMarkdown: "Phân hủy tạo N2 trong 0.03s.",
			analogyTitle: "Thùng nước ngọt 24 lon",
			analogyMarkdown: "1 mol luôn chứa 6.022e23 hạt.",
			articleMarkdown: "### 1. Cơ chế Khoa học\n- Bảo toàn nguyên tố.",
			r2Key: "concepts/chem-10-mol-mass/v1.json",
			version: 1,
			updatedAt: new Date("2026-10-26T00:00:00.000Z")
		})
		expect(decoded.conceptId).toBe("chem-10-mol-mass")
		expect(decoded.version).toBe(1)
		expect(decoded.articleMarkdown).toContain("### 1. Cơ chế Khoa học")

		const decodedEntry = Schema.decodeUnknownSync(ScheduleEntrySelectSchema)({
			entryId: "entry-math-mon",
			userId: "user-1",
			recurrenceKind: "recurring_weekly",
			title: "Toán Đại số 12",
			category: "school_class",
			subject: "math",
			teacherOrHost: "Cô Minh",
			locationOrLink: "Phòng 302",
			notes: null,
			daysOfWeekJson: [1, 3, 5],
			oneOffDate: null,
			effectiveFrom: "2026-09-05",
			effectiveUntil: null,
			startMinute: 450,
			endMinute: 540,
			linkedConceptId: null,
			linkedExamId: null,
			createdAt: new Date("2026-11-22T01:00:00.000Z"),
			updatedAt: new Date("2026-11-22T01:00:00.000Z")
		})
		expect(decodedEntry.entryId).toBe("entry-math-mon")
		expect(decodedEntry.daysOfWeekJson).toEqual([1, 3, 5])

		const decodedOverride = Schema.decodeUnknownSync(
			ScheduleOverrideSelectSchema
		)({
			overrideId: "ovr-math-1",
			userId: "user-1",
			entryId: "entry-math-mon",
			occurrenceDate: "2026-11-23",
			overrideKind: "rescheduled",
			replacementDate: "2026-11-24",
			replacementStartMinute: 540,
			replacementEndMinute: 630,
			patchedTitle: "Toán Ôn thi",
			patchedLocationOrLink: null,
			patchedNotes: "Chuyển phòng",
			updatedAt: new Date("2026-11-22T01:15:00.000Z")
		})
		expect(decodedOverride.overrideId).toBe("ovr-math-1")
		expect(decodedOverride.replacementDate).toBe("2026-11-24")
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

	it.effect("upserts, filters, and deletes concept and exam index rows via CurriculumIndexRepository", () =>
		Effect.gen(function*() {
			const repo = makeInMemoryCurriculumIndexRepository()
			const conceptId = ConceptId.makeUnsafe("chem-11-chemical-equilibrium")
			yield* repo.upsertConceptIndexRow({
				conceptId,
				stage: "high_school",
				gradeOrTrack: "grade_11",
				subject: "chemistry",
				topicSlug: "can-bang-hoa-hoc",
				title: "Cân bằng hóa học và Nguyên lý chuyển dịch Le Chatelier",
				r2Key: r2KeyForConceptPack(conceptId, 1),
				version: 1
			})

			const chemRows = yield* repo.listConceptIndexRows({
				subject: "chemistry"
			})
			expect(chemRows.length).toBe(1)
			expect(chemRows[0]?.conceptId).toBe(conceptId)

			const deleted = yield* repo.deleteConceptIndexRow(conceptId)
			expect(deleted).toBe(true)
			const afterDelete = yield* repo.listConceptIndexRows()
			expect(afterDelete.length).toBe(0)
		})
	)
})
