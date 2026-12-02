import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { ConceptId, ExamId, QuestionId, type MockExam } from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { renderToString } from "react-dom/server"
import {
	callAhademyRpc,
	castCommunityHelpfulVoteInAtoms,
	communityStateAtom,
	ConceptReader,
	conceptCatalogAtom,
	deleteConceptPackFromAtoms,
	EMPTY_COMMUNITY_VIEW_DATA,
	getLessonHelpfulCountFromCommunity,
	hydrateConceptCatalogFromRpc,
	RealWorldApplicationsView,
	submitLessonFeedbackInAtoms,
	upsertConceptPackInAtoms
} from "../src/index"

describe("ConceptReader SSR and multi-method problem-solving rendering", () => {
	it("renders problem-solving workspace with multiple problem types, solution methods, BackwardStepperDrill, and contribution modal", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const html = renderToString(
			<ConceptReader
				resetKey={pack.conceptId}
				pack={pack}
				defaultContributeModalOpen
			/>
		)

		expect(html).toContain(pack.title)
		expect(html).toContain('data-slot="student-lesson-flow-bar"')
		expect(html).toContain('data-slot="practice-progress-badge"')
		expect(html).toContain('data-slot="subject-methodology-banner"')
		expect(html).toContain('data-slot="problem-solving-workspace"')
		expect(html).toContain('data-slot="problem-type-selector"')
		expect(html).toContain('data-slot="solution-method-tabs"')
		expect(html).toContain('data-slot="open-contribute-lesson-modal"')
		expect(html).toContain('data-slot="contribute-lesson-dialog"')
		expect(html).toContain(pack.realWorldHook.phenomenonQuestion)
		expect(html).toContain(pack.analogyBlock.title)
		expect(html).toContain("Bắt đầu suy luận ngược")
		expect(html).toContain('data-slot="card"')
		expect(html).toContain('data-slot="button"')
	})

	it("renders top-first ELI5 intuition, 3-tier practice exercises, step-by-step checkpoints, and multi-method solutions for Cân bằng hóa học", () => {
		const chemEqPack = HIGH_SCHOOL_SEED_PACKS.find(
			(p) => p.conceptId === "chem-11-chemical-equilibrium"
		)
		expect(chemEqPack).toBeDefined()
		if (chemEqPack === undefined) {
			return
		}

		const html = renderToString(
			<ConceptReader
				resetKey={chemEqPack.conceptId}
				pack={chemEqPack}
				defaultOpenCheckpoints
				defaultRevealedSolutions
				onAskAiAboutExercise={() => undefined}
			/>
		)

		expect(html).toContain('data-slot="concept-intuition-section"')
		expect(html).toContain('data-slot="concept-eli5-card"')
		expect(html).toContain('data-slot="concept-analogy-card"')
		expect(html).toContain('data-slot="concept-real-world-card"')
		expect(html.indexOf('data-slot="concept-eli5-card"')).toBeLessThan(
			html.indexOf('data-slot="concept-analogy-card"')
		)
		expect(html.indexOf('data-slot="concept-analogy-card"')).toBeLessThan(
			html.indexOf('data-slot="concept-real-world-card"')
		)
		expect(html).toContain("cân bằng động")
		expect(html).toContain('data-slot="practice-ladder-section"')
		expect(html).toContain('data-slot="practice-difficulty-tabs"')
		expect(html).toContain("Cơ bản")
		expect(html).toContain("Vận dụng")
		expect(html).toContain("Nâng cao")
		expect(html).toContain('data-slot="practice-exercise-card"')
		expect(html).toContain('data-slot="toggle-checkpoint-steps-btn"')
		expect(html).toContain('data-slot="practice-checkpoint-panel"')
		expect(html).toContain('data-slot="check-practice-answer-btn"')
		expect(html).toContain('data-slot="reveal-practice-methods-btn"')
		expect(html).toContain('data-slot="practice-solution-methods-panel"')
		expect(html).toContain("Cách 1: Quy tắc Tăng thu — Giảm tỏa")
		expect(html).toContain(
			"Cách 2: Coi Nhiệt lượng (Q) như một sản phẩm ở vế phải"
		)
		expect(html).toContain('data-slot="practice-ask-ai-btn"')
		expect(html).not.toContain('data-slot="button" data-variant="outline"')
	})

	it("manages conceptCatalogAtom with upsertConceptPackInAtoms and deleteConceptPackFromAtoms", () => {
		const registry = AtomRegistry.make()
		const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
		const customPack = {
			...basePack,
			conceptId: ConceptId.makeUnsafe("chem-12-ester-lipit"),
			topicSlug: "ester-lipit",
			title: "Ester - Lipit và Phản ứng xà phòng hóa"
		}

		upsertConceptPackInAtoms(registry, customPack)
		const afterUpsert = AsyncResult.getOrElse(
			registry.get(conceptCatalogAtom),
			() => []
		)
		expect(
			afterUpsert.some((p) => p.conceptId === "chem-12-ester-lipit")
		).toBe(true)

		deleteConceptPackFromAtoms(registry, "chem-12-ester-lipit")
		const afterDelete = AsyncResult.getOrElse(
			registry.get(conceptCatalogAtom),
			() => []
		)
		expect(
			afterDelete.some((p) => p.conceptId === "chem-12-ester-lipit")
		).toBe(false)
	})

	it("hydrates conceptCatalogAtom and dispatches UpsertConceptPack / DeleteConceptPack over NDJSON /rpc protocol", async () => {
		const registry = AtomRegistry.make()
		const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
		const remoteCustomPack = {
			...basePack,
			conceptId: ConceptId.makeUnsafe("chem-12-polime"),
			topicSlug: "polime",
			title: "Polime và Vật liệu Polime"
		}
		const recordedRequests: Array<{
			readonly tag: string
			readonly contentType: string | null
		}> = []

		const mockFetch: typeof fetch = async (_input, init) => {
			const headers = new Headers(init?.headers)
			const bodyText = String(init?.body ?? "").trim()
			const parsedReq = JSON.parse(bodyText) as {
				readonly id: string
				readonly tag: string
			}
			recordedRequests.push({
				tag: parsedReq.tag,
				contentType: headers.get("content-type")
			})

			const value =
				parsedReq.tag === "ListConceptPacks"
					? [...HIGH_SCHOOL_SEED_PACKS, remoteCustomPack]
					: { conceptId: remoteCustomPack.conceptId, deleted: true }

			const ndjsonExit = `${JSON.stringify({
				_tag: "Exit",
				requestId: parsedReq.id,
				exit: {
					_tag: "Success",
					value
				}
			})}\n`
			return new Response(ndjsonExit, {
				status: 200,
				headers: { "content-type": "application/ndjson" }
			})
		}

		const hydrated = await hydrateConceptCatalogFromRpc(registry, {
			endpoint: "http://localhost:3000/rpc",
			fetchImpl: mockFetch
		})
		expect(hydrated.some((p) => p.conceptId === "chem-12-polime")).toBe(true)

		const deleteResult = await callAhademyRpc<{
			readonly conceptId: string
			readonly deleted: boolean
		}>(
			"DeleteConceptPack",
			{
				actorUserId: "user-admin-1",
				conceptId: "chem-12-polime"
			},
			{
				endpoint: "http://localhost:3000/rpc",
				fetchImpl: mockFetch
			}
		)
		expect(deleteResult?.deleted).toBe(true)
		expect(recordedRequests).toEqual([
			{ tag: "ListConceptPacks", contentType: "application/ndjson" },
			{ tag: "DeleteConceptPack", contentType: "application/ndjson" }
		])
	})

	it("renders active method-recognition drill, misconception-trap spotter, and counterfactual What-If Twist checks", () => {
		const chemEqPack = HIGH_SCHOOL_SEED_PACKS.find(
			(p) => p.conceptId === "chem-11-chemical-equilibrium"
		)!
		const html = renderToString(
			<ConceptReader
				resetKey={chemEqPack.conceptId}
				pack={chemEqPack}
				defaultRevealedSolutions
			/>
		)

		expect(html).toContain('data-slot="active-intuition-check-card"')
		expect(html).toContain('data-slot="method-recognition-drill"')
		expect(html).toContain('data-slot="misconception-trap-drill"')
		expect(html).toContain('data-slot="practice-what-if-twist-card"')
		expect(html).toContain("Thử thách Đổi giả thiết (What-If)")
	})

	it("renders Brilliant-style Predict -> Manipulate -> Deduce interactive labs for Primary and Secondary concept packs", () => {
		const primaryMathPack = HIGH_SCHOOL_SEED_PACKS.find(
			(p) => p.conceptId === "math-5-sum-ratio-bar-model"
		)!
		const primaryHtml = renderToString(
			<ConceptReader resetKey={primaryMathPack.conceptId} pack={primaryMathPack} />
		)
		expect(primaryHtml).toContain('data-slot="interactive-lab-drill"')
		expect(primaryHtml).toContain('data-slot="interactive-lab-predicting"')
		expect(primaryHtml).toContain('data-slot="primary-quest-banner"')
		expect(primaryHtml).toContain(
			"Thao tác Sơ đồ đoạn thẳng: Chia 50 viên bi theo tỉ số 2:3"
		)

		const middleMathPack = HIGH_SCHOOL_SEED_PACKS.find(
			(p) => p.conceptId === "math-9-vieta-entrance10"
		)!
		const middleHtml = renderToString(
			<ConceptReader resetKey={middleMathPack.conceptId} pack={middleMathPack} />
		)
		expect(middleHtml).toContain('data-slot="interactive-lab-drill"')
		expect(middleHtml).toContain(
			"Cân thăng bằng Đại số Lớp 9: Khớp biểu thức x₁² + x₂² = S² - 2P"
		)
	})

	it("renders end-of-lesson helpful/feedback footer, 4 contribution actions, related university exam questions, and tracks concept_lesson feedback atoms", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const registry = AtomRegistry.make()
		castCommunityHelpfulVoteInAtoms(registry, "concept_lesson", pack.conceptId)
		const helpfulSnapshot = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		expect(
			getLessonHelpfulCountFromCommunity(helpfulSnapshot, pack.conceptId)
		).toBe(1)

		submitLessonFeedbackInAtoms(registry, {
			conceptId: pack.conceptId,
			isHelpful: false,
			reason: "missing_example",
			commentMarkdown: "Cần thêm ví dụ vận dụng cao"
		})
		const communitySnapshot = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		expect(
			getLessonHelpfulCountFromCommunity(communitySnapshot, pack.conceptId)
		).toBe(0)

		const relatedExam: MockExam = {
			examId: ExamId.makeUnsafe("exam-thpt-2025-ref"),
			title: "Đề Minh họa THPT 2025",
			stage: "high_school",
			gradeOrTrack: "grade_12",
			subject: pack.subject,
			durationSeconds: 3000,
			version: 1,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-ref-1"),
					promptMarkdown: "Câu hỏi trích từ đề thi THPT 2025 gắn chuyên đề.",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 1,
					explanationMarkdown: "Giải thích chuẩn.",
					conceptId: pack.conceptId,
					examSource: "Đề Minh họa Bộ GDĐT",
					examYear: 2025
				}
			]
		}

		const html = renderToString(
			<ConceptReader
				resetKey={pack.conceptId}
				pack={pack}
				relatedExams={[relatedExam]}
				onOpenExamForQuestion={() => undefined}
				onOpenCommunityForConcept={() => undefined}
			/>
		)
		expect(html).toContain('data-slot="lesson-feedback-footer"')
		expect(html).toContain('data-slot="lesson-helpful-yes-btn"')
		expect(html).toContain('data-slot="lesson-helpful-no-btn"')
		expect(html).toContain('data-slot="lesson-contrib-quick-actions"')
		expect(html).toContain('data-slot="contrib-alt-method-btn"')
		expect(html).toContain('data-slot="contrib-similar-exercise-btn"')
		expect(html).toContain('data-slot="contrib-report-error-btn"')
		expect(html).toContain('data-slot="contrib-real-world-btn"')
		expect(html).toContain('data-slot="lesson-related-exams"')
		expect(html).toContain("Đề Minh họa Bộ GDĐT")
		expect(html).toContain('data-slot="lesson-open-exam-question-btn"')
		expect(html).toContain('data-slot="lesson-open-qa-btn"')
		expect(html).not.toContain('data-slot="button" data-variant="outline"')
	})

	it("gates unpublished draft and archived packs in RealWorldApplicationsView for non-admin users", () => {
		const publishedPack = HIGH_SCHOOL_SEED_PACKS[0]!
		const draftPack = {
			...publishedPack,
			conceptId: ConceptId.makeUnsafe("draft-secret-app-pack"),
			topicSlug: "draft-secret-app-pack",
			title: "SECRET_DRAFT_APPLICATION_TITLE",
			status: "draft" as const
		}
		const archivedPack = {
			...publishedPack,
			conceptId: ConceptId.makeUnsafe("archived-secret-app-pack"),
			topicSlug: "archived-secret-app-pack",
			title: "SECRET_ARCHIVED_APPLICATION_TITLE",
			status: "archived" as const
		}

		const studentHtml = renderToString(
			<RealWorldApplicationsView
				packs={[publishedPack, draftPack, archivedPack]}
				locale="vi"
				initialSelectedConceptId={draftPack.conceptId}
				isAdmin={false}
				onOpenConceptLesson={() => undefined}
			/>
		)
		expect(studentHtml).not.toContain("SECRET_DRAFT_APPLICATION_TITLE")
		expect(studentHtml).not.toContain("SECRET_ARCHIVED_APPLICATION_TITLE")
		expect(studentHtml).not.toContain('data-slot="application-full-page-article"')

		const adminHtml = renderToString(
			<RealWorldApplicationsView
				packs={[publishedPack, draftPack, archivedPack]}
				locale="vi"
				initialSelectedConceptId={draftPack.conceptId}
				isAdmin={true}
				onOpenConceptLesson={() => undefined}
			/>
		)
		expect(adminHtml).toContain("SECRET_DRAFT_APPLICATION_TITLE")
		expect(adminHtml).toContain('data-slot="application-full-page-article"')
	})
})
