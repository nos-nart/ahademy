import { describe, expect, it } from "@effect/vitest"
import { ConceptId, ExamId, QuestionId } from "@ahademy/domain"
import { getTableName } from "drizzle-orm"
import { getTableConfig, PgDialect } from "drizzle-orm/pg-core"
import { Effect, Schema } from "effect"
import {
	accounts,
	ahademySchema,
	authTables,
	buildConceptIndexWhereClause,
	buildExamIndexWhereClause,
	communityAnalogies,
	conceptMastery,
	conceptRevisions,
	conceptsIndex,
	ConceptIndexSelectSchema,
	DatabaseClient,
	examAttempts,
	examQuestionsIndex,
	examsIndex,
	helpfulVotes,
	lessonFeedback,
	makeDatabaseClientLayer,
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
	it("defines all twenty PostgreSQL tables for PlanetScale / Hyperdrive", () => {
		expect(getTableName(users)).toBe("users")
		expect(getTableName(sessions)).toBe("sessions")
		expect(getTableName(accounts)).toBe("accounts")
		expect(getTableName(verifications)).toBe("verifications")
		expect(getTableName(conceptsIndex)).toBe("concepts_index")
		expect(getTableName(conceptRevisions)).toBe("concept_revisions")
		expect(getTableName(examsIndex)).toBe("exams_index")
		expect(getTableName(examQuestionsIndex)).toBe("exam_questions_index")
		expect(getTableName(examAttempts)).toBe("exam_attempts")
		expect(getTableName(conceptMastery)).toBe("concept_mastery")
		expect(getTableName(threads)).toBe("threads")
		expect(getTableName(threadReplies)).toBe("thread_replies")
		expect(getTableName(communityAnalogies)).toBe("community_analogies")
		expect(getTableName(helpfulVotes)).toBe("helpful_votes")
		expect(getTableName(lessonFeedback)).toBe("lesson_feedback")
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
		expect(Object.keys(ahademySchema).length).toBe(20)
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
			status: "published",
			locale: "vi",
			chapterSlug: "chuong-1",
			chapterOrder: 1,
			lessonOrder: 1,
			curriculumStream: "core",
			track: "common",
			helpfulCount: 0,
			publishedAt: null,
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
		expect(r2KeyForAsset("asset_hash-01", ".svg")).toBe(
			"assets/asset_hash-01.svg"
		)
	})

	it("rejects invalid or path-traversal hash and extension inputs in r2KeyForAsset", () => {
		expect(() => r2KeyForAsset("../secret", "svg")).toThrow(RangeError)
		expect(() => r2KeyForAsset("a/b", "svg")).toThrow(RangeError)
		expect(() => r2KeyForAsset("a\\b", "svg")).toThrow(RangeError)
		expect(() => r2KeyForAsset("", "svg")).toThrow(RangeError)
		expect(() => r2KeyForAsset("hash with space", "svg")).toThrow(RangeError)
		expect(() => r2KeyForAsset("hash\nline", "svg")).toThrow(RangeError)
		expect(() => r2KeyForAsset("a".repeat(129), "svg")).toThrow(RangeError)
		expect(() => r2KeyForAsset("9f86d081884c", "..svg")).toThrow(RangeError)
		expect(() => r2KeyForAsset("9f86d081884c", "../svg")).toThrow(RangeError)
		expect(() => r2KeyForAsset("9f86d081884c", "sv/g")).toThrow(RangeError)
		expect(() => r2KeyForAsset("9f86d081884c", "sv\\g")).toThrow(RangeError)
		expect(() => r2KeyForAsset("9f86d081884c", "")).toThrow(RangeError)
		expect(() => r2KeyForAsset("9f86d081884c", ".")).toThrow(RangeError)
		expect(() => r2KeyForAsset("9f86d081884c", "svg\t")).toThrow(RangeError)
		expect(() => r2KeyForAsset("9f86d081884c", "a".repeat(17))).toThrow(
			RangeError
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

	it("defines accounts_provider_account_uidx and verifications_identifier_idx and pushes curriculum structural filters into SQL WHERE clauses", () => {
		const accountsConfig = getTableConfig(accounts)
		const providerAccountIdx = accountsConfig.indexes.find(
			(idx) => idx.config.name === "accounts_provider_account_uidx"
		)
		expect(providerAccountIdx).toBeDefined()
		expect(providerAccountIdx?.config.unique).toBe(true)

		const verificationsConfig = getTableConfig(verifications)
		const identifierIdx = verificationsConfig.indexes.find(
			(idx) => idx.config.name === "verifications_identifier_idx"
		)
		expect(identifierIdx).toBeDefined()

		const dialect = new PgDialect()
		const conceptWhere = buildConceptIndexWhereClause({
			stage: "high_school",
			gradeOrTrack: "grade_11",
			subject: "chemistry"
		})
		expect(conceptWhere).toBeDefined()
		if (conceptWhere !== undefined) {
			const compiledConcept = dialect.sqlToQuery(conceptWhere)
			expect(compiledConcept.sql).toContain('"concepts_index"."status" = $1')
			expect(compiledConcept.sql).toContain('"concepts_index"."stage" = $2')
			expect(compiledConcept.sql).toContain(
				'"concepts_index"."grade_or_track" = $3'
			)
			expect(compiledConcept.sql).toContain('"concepts_index"."subject" = $4')
			expect(compiledConcept.params).toEqual([
				"published",
				"high_school",
				"grade_11",
				"chemistry"
			])
		}

		const examWhere = buildExamIndexWhereClause({
			stage: "high_school",
			subject: "math"
		})
		expect(examWhere).toBeDefined()
		if (examWhere !== undefined) {
			const compiledExam = dialect.sqlToQuery(examWhere)
			expect(compiledExam.sql).toContain('"exams_index"."stage" = $1')
			expect(compiledExam.sql).toContain('"exams_index"."subject" = $2')
			expect(compiledExam.params).toEqual(["high_school", "math"])
		}

		const defaultQueryWhere = buildConceptIndexWhereClause({ query: "mol" })
		expect(defaultQueryWhere).toBeDefined()
		if (defaultQueryWhere !== undefined) {
			const compiledDefault = dialect.sqlToQuery(defaultQueryWhere)
			expect(compiledDefault.params).toEqual(["published"])
		}
		expect(
			buildConceptIndexWhereClause({ includeUnpublished: true, query: "mol" })
		).toBeUndefined()

		const examQuestionsConfig = getTableConfig(examQuestionsIndex)
		expect(
			examQuestionsConfig.primaryKeys[0]?.columns.map((col) => col.name)
		).toEqual(["exam_id", "question_id"])
	})

	it.effect("syncs and queries exam_questions_index by conceptId across multiple exams with colliding question IDs", () =>
		Effect.gen(function*() {
			const repo = makeInMemoryCurriculumIndexRepository()
			yield* repo.syncExamQuestionsForExam(ExamId.makeUnsafe("exam-1"), [
				{
					questionId: QuestionId.makeUnsafe("p1-cau-1"),
					examId: ExamId.makeUnsafe("exam-1"),
					conceptId: ConceptId.makeUnsafe("math-12-extrema"),
					partKind: "mcq",
					examSource: "Đề Minh họa Bộ GDĐT",
					examYear: 2025,
					difficultyTier: "vd",
					promptPreview: "Cho hàm số y = x^3 - 3x"
				}
			])
			yield* repo.syncExamQuestionsForExam(ExamId.makeUnsafe("exam-2"), [
				{
					questionId: QuestionId.makeUnsafe("p1-cau-1"),
					examId: ExamId.makeUnsafe("exam-2"),
					conceptId: ConceptId.makeUnsafe("math-12-extrema"),
					partKind: "mcq",
					examSource: "Đề Sở Hà Nội",
					examYear: 2026,
					difficultyTier: "vdc",
					promptPreview: "Tìm cực trị hàm bậc 4"
				}
			])
			const matches =
				yield* repo.listExamQuestionsByConcept(
					ConceptId.makeUnsafe("math-12-extrema")
				)
			expect(matches).toHaveLength(2)
			expect(matches.map((m) => m.examId)).toEqual([
				ExamId.makeUnsafe("exam-1"),
				ExamId.makeUnsafe("exam-2")
			])
		})
	)

	it.effect("defaults DatabaseClient PgClient to Hyperdrive-safe prepare: false and honors maxConnections", () =>
		Effect.gen(function*() {
			const defaultDb = yield* Effect.gen(function*() {
				return yield* DatabaseClient
			}).pipe(
				Effect.provide(
					makeDatabaseClientLayer(
						"postgresql://postgres:postgres@localhost:5432/ahademy"
					)
				)
			)
			expect(defaultDb.$client.config.prepare).toBe(false)

			const boundedDb = yield* Effect.gen(function*() {
				return yield* DatabaseClient
			}).pipe(
				Effect.provide(
					makeDatabaseClientLayer(
						"postgresql://postgres:postgres@localhost:5432/ahademy",
						{ maxConnections: 1 }
					)
				)
			)
			expect(boundedDb.$client.config.prepare).toBe(false)
			const poolStats = yield* boundedDb.$client.poolStats
			expect(poolStats.max).toBe(1)
		})
	)

	it.effect("filters unpublished concepts out of listConceptIndexRows by default and matches analogy metadata on query", () =>
		Effect.gen(function*() {
			const draftId = ConceptId.makeUnsafe("draft-hidden-1")
			const publishedId = ConceptId.makeUnsafe("pub-analogy-1")
			const repo = makeInMemoryCurriculumIndexRepository({
				concepts: [
					{
						conceptId: draftId,
						stage: "high_school",
						gradeOrTrack: "grade_10",
						subject: "chemistry",
						topicSlug: "draft-topic",
						title: "Draft Analogy Topic",
						analogyTitle: "UniqueHiddenToken",
						status: "draft",
						r2Key: r2KeyForConceptPack(draftId, 1),
						version: 1,
						updatedAt: new Date("2026-11-01T00:00:00.000Z")
					},
					{
						conceptId: publishedId,
						stage: "high_school",
						gradeOrTrack: "grade_10",
						subject: "chemistry",
						topicSlug: "pub-topic",
						title: "Published Topic",
						analogyTitle: "Thùng nước ngọt 24 lon",
						analogyMarkdown: "Mô hình so sánh hạt Avogadro",
						status: "published",
						r2Key: r2KeyForConceptPack(publishedId, 1),
						version: 1,
						updatedAt: new Date("2026-11-01T00:00:00.000Z")
					}
				]
			})

			const studentMatches = yield* repo.listConceptIndexRows({
				query: "UniqueHiddenToken"
			})
			expect(studentMatches).toHaveLength(0)

			const adminMatches = yield* repo.listConceptIndexRows({
				query: "UniqueHiddenToken",
				includeUnpublished: true
			})
			expect(adminMatches.map((r) => r.conceptId)).toEqual([draftId])

			const analogyMatches = yield* repo.listConceptIndexRows({
				query: "avogadro"
			})
			expect(analogyMatches.map((r) => r.conceptId)).toEqual([publishedId])
		})
	)
})
