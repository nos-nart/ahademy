import { describe, expect, it } from "@effect/vitest"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	CurriculumIndexRepository,
	makeInMemoryCurriculumIndexRepository,
	r2KeyForConceptPack
} from "@ahademy/database"
import { ConceptId, ConceptNotFoundError, ExamNotFoundError } from "@ahademy/domain"
import { Effect, Exit, Layer } from "effect"
import {
	CurriculumStore,
	makeBackedCurriculumStoreLiveLayer,
	makeInMemoryCurriculumStoreLayer,
	makeSeedCurriculumStoreLayer,
	type R2ContentPackReader,
	R2PackStorage
} from "../src/index"

describe("CurriculumStore service and RPC backing store", () => {
	it.effect("lists concepts by subject, fetches a ConceptPack, and returns ConceptNotFoundError for unknown IDs", () =>
		Effect.gen(function*() {
			const store = yield* CurriculumStore
			const chemistryList = yield* store.listConcepts({
				stage: "high_school",
				gradeOrTrack: "grade_10",
				subject: "chemistry"
			})
			expect(chemistryList.length).toBe(1)
			expect(chemistryList[0]?.conceptId).toBe(ConceptId.makeUnsafe("chem-10-mol-mass"))

			const pack = yield* store.getConceptPack(ConceptId.makeUnsafe("chem-10-mol-mass"))
			expect(pack.analogyBlock.title).toContain("Số mol")

			const missingExit = yield* Effect.exit(
				store.getConceptPack(ConceptId.makeUnsafe("unknown-id"))
			)
			expect(Exit.isFailure(missingExit)).toBe(true)
			if (Exit.isFailure(missingExit)) {
				const err = missingExit.cause
				expect(String(err)).toContain("ConceptNotFoundError")
			}

			const chatelierPacks = yield* store.listConceptPacks({
				query: "le chatelier"
			})
			expect(chatelierPacks.length).toBeGreaterThanOrEqual(1)
			expect(
				chatelierPacks.some(
					(item) => item.topicSlug === "can-bang-hoa-hoc"
				)
			).toBe(true)

			const noMatchSummaries = yield* store.listConcepts({
				query: "khong-ton-tai-chuyen-de-nay-999"
			})
			expect(noMatchSummaries).toHaveLength(0)
		}).pipe(Effect.provide(makeSeedCurriculumStoreLayer()))
	)

	it.effect("excludes draft and archived concepts from student browse and search unless includeUnpublished is true", () =>
		Effect.gen(function*() {
			const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
			const draftId = ConceptId.makeUnsafe("draft-concept-hidden")
			const archivedId = ConceptId.makeUnsafe("archived-concept-hidden")
			const layer = makeInMemoryCurriculumStoreLayer([
				basePack,
				{
					...basePack,
					conceptId: draftId,
					title: "Draft Hidden Lesson",
					status: "draft"
				},
				{
					...basePack,
					conceptId: archivedId,
					title: "Archived Hidden Lesson",
					status: "archived"
				}
			])
			const store = yield* CurriculumStore.pipe(Effect.provide(layer))

			const studentList = yield* store.listConcepts({})
			expect(studentList.map((c) => c.conceptId)).toEqual([basePack.conceptId])

			const studentPacks = yield* store.listConceptPacks({})
			expect(studentPacks.map((p) => p.conceptId)).toEqual([basePack.conceptId])

			const searchHidden = yield* store.searchConcepts("Hidden Lesson")
			expect(searchHidden).toHaveLength(0)

			const adminList = yield* store.listConcepts({ includeUnpublished: true })
			expect(adminList).toHaveLength(3)

			const hiddenDraftExit = yield* Effect.exit(store.getConceptPack(draftId))
			expect(Exit.isFailure(hiddenDraftExit)).toBe(true)

			const adminDraft = yield* store.getConceptPack(draftId, {
				includeUnpublished: true
			})
			expect(adminDraft.conceptId).toBe(draftId)
		})
	)

	it.effect("searches indexed metadata columns without triggering N+1 R2 reads on non-matching concepts", () =>
		Effect.gen(function*() {
			const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
			const indexRepo = makeInMemoryCurriculumIndexRepository()
			yield* indexRepo.upsertConceptIndexRow({
				conceptId: basePack.conceptId,
				stage: basePack.stage,
				gradeOrTrack: basePack.gradeOrTrack,
				subject: basePack.subject,
				topicSlug: "can-bang-nhiet",
				title: "Bài học thử",
				phenomenonQuestion: "Câu hỏi thực tế đã lập chỉ mục",
				analogyTitle: "Hình ảnh ẩn dụ độc đáo",
				status: "published",
				r2Key: r2KeyForConceptPack(basePack.conceptId, basePack.version),
				version: basePack.version
			})
			let r2ReadCalls = 0
			const r2Reader: R2ContentPackReader = {
				readConceptPack: () => {
					r2ReadCalls += 1
					return Effect.fail(new ConceptNotFoundError({ conceptId: basePack.conceptId }))
				},
				writeConceptPack: () => Effect.succeed(""),
				deleteConceptPack: () => Effect.void,
				readExamPack: (examId) => Effect.fail(new ExamNotFoundError({ examId })),
				writeExamPack: () => Effect.succeed(""),
				deleteExamPack: () => Effect.void
			}
			const backedLayer = makeBackedCurriculumStoreLiveLayer().pipe(
				Layer.provide(
					Layer.merge(
						Layer.succeed(CurriculumIndexRepository, indexRepo),
						Layer.succeed(R2PackStorage, r2Reader)
					)
				)
			)
			const backed = yield* CurriculumStore.pipe(Effect.provide(backedLayer))

			const analogyMatches = yield* backed.searchConcepts("ẩn dụ độc đáo")
			expect(analogyMatches).toHaveLength(1)
			const noMatches = yield* backed.searchConcepts("truy vấn không khớp gì")
			expect(noMatches).toHaveLength(0)
			expect(r2ReadCalls).toBe(0)
		})
	)

	it.effect("gates draft and archived concepts in BackedCurriculumStore unless includeUnpublished is true", () =>
		Effect.gen(function*() {
			const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
			const draftId = ConceptId.makeUnsafe("backed-draft-hidden")
			const indexRepo = makeInMemoryCurriculumIndexRepository()
			yield* indexRepo.upsertConceptIndexRow({
				conceptId: basePack.conceptId,
				stage: basePack.stage,
				gradeOrTrack: basePack.gradeOrTrack,
				subject: basePack.subject,
				topicSlug: basePack.topicSlug,
				title: basePack.title,
				status: "published",
				r2Key: r2KeyForConceptPack(basePack.conceptId, basePack.version),
				version: basePack.version
			})
			yield* indexRepo.upsertConceptIndexRow({
				conceptId: draftId,
				stage: basePack.stage,
				gradeOrTrack: basePack.gradeOrTrack,
				subject: basePack.subject,
				topicSlug: "backed-draft-hidden",
				title: "Backed Draft Secret",
				status: "draft",
				r2Key: r2KeyForConceptPack(draftId, 1),
				version: 1
			})

			let draftR2Reads = 0
			const r2Reader: R2ContentPackReader = {
				readConceptPack: (conceptId) => {
					if (conceptId === draftId) {
						draftR2Reads += 1
						return Effect.succeed({
							...basePack,
							conceptId: draftId,
							title: "Backed Draft Secret",
							status: "draft"
						})
					}
					return Effect.succeed(basePack)
				},
				writeConceptPack: () => Effect.succeed(""),
				deleteConceptPack: () => Effect.void,
				readExamPack: (examId) => Effect.fail(new ExamNotFoundError({ examId })),
				writeExamPack: () => Effect.succeed(""),
				deleteExamPack: () => Effect.void
			}

			const backedLayer = makeBackedCurriculumStoreLiveLayer().pipe(
				Layer.provide(
					Layer.merge(
						Layer.succeed(CurriculumIndexRepository, indexRepo),
						Layer.succeed(R2PackStorage, r2Reader)
					)
				)
			)
			const backed = yield* CurriculumStore.pipe(Effect.provide(backedLayer))

			const studentGetExit = yield* Effect.exit(backed.getConceptPack(draftId))
			expect(Exit.isFailure(studentGetExit)).toBe(true)
			expect(draftR2Reads).toBe(0)

			const studentSearch = yield* backed.searchConcepts("Backed Draft Secret")
			expect(studentSearch).toHaveLength(0)

			const adminGet = yield* backed.getConceptPack(draftId, {
				includeUnpublished: true
			})
			expect(adminGet.conceptId).toBe(draftId)
			expect(draftR2Reads).toBe(1)
		})
	)

	it.effect(
		"aligns searchConcepts haystack across InMemoryCurriculumStore and BackedCurriculumStore R2 fallback with DB markdown merge",
		() =>
			Effect.gen(function*() {
				const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
				const inMemoryLayer = makeInMemoryCurriculumStoreLayer([basePack])
				const inMemory = yield* CurriculumStore.pipe(
					Effect.provide(inMemoryLayer)
				)

				const analogyToken = basePack.analogyBlock.title
					.split(/\s+/)
					.slice(0, 3)
					.join(" ")
				const byAnalogyInMemory = yield* inMemory.searchConcepts(analogyToken)
				expect(
					byAnalogyInMemory.some((c) => c.conceptId === basePack.conceptId)
				).toBe(true)

				const byTopicSlugInMemory = yield* inMemory.searchConcepts(
					basePack.topicSlug
				)
				expect(
					byTopicSlugInMemory.some((c) => c.conceptId === basePack.conceptId)
				).toBe(true)

				const fallbackConceptId = ConceptId.makeUnsafe("r2-merge-search-test")
				const fallbackPack = {
					...basePack,
					conceptId: fallbackConceptId,
					title: "Original R2 Title",
					analogyBlock: {
						title: "Original Analogy",
						bodyMarkdown: "Noi dung R2 goc ve luc hap dan"
					},
					realWorldHook: {
						phenomenonQuestion: "Cau hoi R2",
						explanationMarkdown: "Giai thich R2 ve dinh luat Bao toan"
					}
				}
				const indexRepo = makeInMemoryCurriculumIndexRepository()
				yield* indexRepo.upsertConceptIndexRow({
					conceptId: fallbackConceptId,
					stage: basePack.stage,
					gradeOrTrack: basePack.gradeOrTrack,
					subject: basePack.subject,
					topicSlug: "r2-merge-topic",
					title: "DB Merged Lesson Title",
					phenomenonQuestion: "",
					analogyMarkdown: "An du DB dac biet ve con lac",
					status: "published",
					r2Key: r2KeyForConceptPack(fallbackConceptId, basePack.version),
					version: basePack.version
				})
				const r2Reader: R2ContentPackReader = {
					readConceptPack: () => Effect.succeed(fallbackPack),
					writeConceptPack: () => Effect.succeed(""),
					deleteConceptPack: () => Effect.void,
					readExamPack: (examId) => Effect.fail(new ExamNotFoundError({ examId })),
					writeExamPack: () => Effect.succeed(""),
					deleteExamPack: () => Effect.void
				}
				const backedLayer = makeBackedCurriculumStoreLiveLayer().pipe(
					Layer.provide(
						Layer.merge(
							Layer.succeed(CurriculumIndexRepository, indexRepo),
							Layer.succeed(R2PackStorage, r2Reader)
						)
					)
				)
				const backed = yield* CurriculumStore.pipe(Effect.provide(backedLayer))

				const byR2Explanation = yield* backed.searchConcepts("Bao toan")
				expect(
					byR2Explanation.some((c) => c.conceptId === fallbackConceptId)
				).toBe(true)
				const byDbMergedAnalogy = yield* backed.searchConcepts("con lac")
				expect(
					byDbMergedAnalogy.some((c) => c.conceptId === fallbackConceptId)
				).toBe(true)
				expect(byDbMergedAnalogy[0]?.title).toBe("DB Merged Lesson Title")
			})
	)
})
