import {
	ConceptId,
	ExamId,
	type MockExam,
	QuestionId,
	UserId
} from "@ahademy/domain"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import {
	AhademyAtomRegistryProvider,
	examAnswerProposalsAtom,
	ExamSimulator,
	StudentProgressDashboard,
	submitCommunityAnswerProposalInAtoms,
	upvoteCommunityAnswerProposalInAtoms
} from "../src/index"

const sampleExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-thpt-2026"),
	title: "Đề thi thử THPT Quốc gia Môn Vật Lý",
	stage: "high_school",
	gradeOrTrack: "12",
	subject: "physics",
	durationSeconds: 3000,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Công thức tính chu kỳ con lắc đơn:",
			options: [
				"$T = 2\\pi\\sqrt{l/g}$",
				"$T = 2\\pi\\sqrt{g/l}$",
				"$T = \\sqrt{l/g}$",
				"$T = 2\\pi l/g$"
			],
			correctOptionIndex: 0,
			explanationMarkdown: "Chu kỳ con lắc đơn phụ thuộc chiều dài l và gia tốc g.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		}
	]
}

const multiQuestionExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-thpt-multi"),
	title: "Đề thi thử THPT Quốc gia Tổng Hợp",
	stage: "high_school",
	gradeOrTrack: "12",
	subject: "physics",
	durationSeconds: 3000,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Câu 1: Công thức chu kỳ con lắc đơn:",
			options: [
				"$T = 2\\pi\\sqrt{l/g}$",
				"$T = 2\\pi\\sqrt{g/l}$",
				"$T = \\sqrt{l/g}$",
				"$T = 2\\pi l/g$"
			],
			correctOptionIndex: 0,
			explanationMarkdown: "Lời giải câu 1.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		},
		{
			_tag: "TrueFalseClusterQuestion",
			questionId: QuestionId.makeUnsafe("q-2"),
			promptMarkdown: "Câu 2: Xét con lắc lò xo dao động điều hòa:",
			statements: [
				{
					textMarkdown: "Động năng biến thiên tuần hoàn với chu kỳ $T/2$.",
					isTrue: true
				},
				{
					textMarkdown: "Thế năng biến thiên với chu kỳ $2T$.",
					isTrue: false
				},
				{
					textMarkdown: "Cơ năng được bảo toàn.",
					isTrue: true
				},
				{
					textMarkdown: "Vận tốc cực đại tại vị trí cân bằng.",
					isTrue: true
				}
			],
			explanationMarkdown: "Lời giải câu 2.",
			conceptId: ConceptId.makeUnsafe("phys-12-spring")
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("q-3"),
			promptMarkdown: "Câu 3: Tính chu kỳ con lắc khi $l = 1m$, lấy $g = \\pi^2$.",
			expectedNumericAnswer: 2,
			tolerance: 0.01,
			explanationMarkdown: "Lời giải câu 3.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		}
	]
}

describe("ExamSimulator and StudentProgressDashboard SSR", () => {
	it("renders ExamSimulator Lobby state with nos-ui Card, Badge, and Button slots", () => {
		const html = renderToStaticMarkup(<ExamSimulator exam={sampleExam} />)

		expect(html).toContain(sampleExam.title)
		expect(html).toContain("Bắt đầu làm bài")
		expect(html).toContain('data-slot="card"')
		expect(html).toContain('data-slot="button"')
	})

	it("renders StudentProgressDashboard summary, concept mastery, and leaderboard table", () => {
		const html = renderToStaticMarkup(
			<StudentProgressDashboard
				summary={{
					userId: UserId.makeUnsafe("u-1"),
					completedExamCount: 3,
					averageScore: 8.5,
					masteredConceptCount: 5,
					needsReviewConceptIds: [ConceptId.makeUnsafe("phys-12-wave")]
				}}
				mastery={[
					{
						userId: UserId.makeUnsafe("u-1"),
						conceptId: ConceptId.makeUnsafe("phys-12-wave"),
						attemptsCount: 2,
						correctCount: 1,
						lastFailedNodeId: undefined,
						updatedAtEpochMs: 1_700_000_000_000
					}
				]}
				leaderboard={[
					{
						rank: 1,
						userId: UserId.makeUnsafe("u-1"),
						examId: sampleExam.examId,
						bestScore: 9.25,
						durationSecondsUsed: 2400
					}
				]}
			/>
		)

		expect(html).toContain("8.5")
		expect(html).toContain("phys-12-wave")
		expect(html).toContain("9.25")
		expect(html).toContain('data-slot="table"')
	})

	it("renders ExamSimulator InProgress state with question palette and TrueFalseClusterQuestion statements", () => {
		const html = renderToStaticMarkup(
			<ExamSimulator
				exam={multiQuestionExam}
				initialState="InProgress"
				initialActiveQuestionId={QuestionId.makeUnsafe("q-2")}
			/>
		)

		expect(html).toContain("Bảng câu hỏi")
		expect(html).toContain("Câu 1")
		expect(html).toContain("Câu 2")
		expect(html).toContain("Câu 3")

		expect(html).toContain('data-slot="exam-paper-sheet"')
		expect(html.match(/data-slot="paper-question-item"/g) ?? []).toHaveLength(3)
		expect(html).toContain("Câu q-2")
		expect(html).toContain("Câu 2: Xét con lắc lò xo dao động điều hòa:")
		expect(html).toContain("Động năng biến thiên tuần hoàn với chu kỳ")
		expect(html).toContain("Thế năng biến thiên với chu kỳ")
		expect(html).toContain("Cơ năng được bảo toàn.")
		expect(html).toContain("Vận tốc cực đại tại vị trí cân bằng.")
		expect(html).toContain('data-slot="stem-markdown"')
		expect(html).toContain('data-math-inline="T/2"')

		expect(html).toContain("Đúng")
		expect(html).toContain("Sai")

		expect(html).toContain("Đánh dấu xem lại")
		expect(html).toContain("Nộp bài")
	})

	it("shows clickable per-question AI coaching actions (ELI5, step-by-step hint, formula deep dive) in practice mode and hides them in challenge mode", () => {
		const practiceHtml = renderToStaticMarkup(
			<ExamSimulator
				exam={multiQuestionExam}
				initialState="InProgress"
				initialMode="practice"
				initialActiveQuestionId={QuestionId.makeUnsafe("q-1")}
			/>
		)

		expect(practiceHtml).toContain('data-slot="exam-mode-switcher"')
		expect(practiceHtml).toContain('data-slot="question-ai-actions"')
		expect(practiceHtml).toContain('data-slot="ask-ai-eli5"')
		expect(practiceHtml).toContain('data-slot="ask-ai-step-hint"')
		expect(practiceHtml).toContain('data-slot="ask-ai-formula"')
		expect(practiceHtml).toContain("Giải thích dễ hiểu (ELI5)")
		expect(practiceHtml).toContain("Gợi ý từng bước (không lộ đáp án)")
		expect(practiceHtml).toContain("Giải thích chi tiết công thức")

		const challengeHtml = renderToStaticMarkup(
			<ExamSimulator
				exam={multiQuestionExam}
				initialState="InProgress"
				initialMode="challenge"
				initialActiveQuestionId={QuestionId.makeUnsafe("q-1")}
			/>
		)

		expect(challengeHtml).toContain('data-slot="exam-mode-switcher"')
		expect(challengeHtml).toContain('data-slot="challenge-mode-notice"')
		expect(challengeHtml).not.toContain('data-slot="question-ai-actions"')
		expect(challengeHtml).not.toContain('data-slot="ask-ai-eli5"')
		expect(challengeHtml).not.toContain("Giải thích dễ hiểu (ELI5)")
	})

	it("renders student community answer proposals and voting when an exam has no official answer key (hasOfficialAnswerKey: false)", () => {
		const registry = AtomRegistry.make()
		const noKeyExam: MockExam = {
			...multiQuestionExam,
			hasOfficialAnswerKey: false
		}

		submitCommunityAnswerProposalInAtoms(registry, {
			examId: noKeyExam.examId,
			questionId: QuestionId.makeUnsafe("q-1"),
			answerLabel: "A",
			explanationMarkdown: "Áp dụng công thức T = 2π√(l/g)",
			authorDisplayName: "Nguyễn Minh Khôi"
		})
		const proposalsBefore = AsyncResult.getOrElse(
			registry.get(examAnswerProposalsAtom),
			() => []
		)
		const firstId = proposalsBefore[0]?.proposalId ?? ""
		upvoteCommunityAnswerProposalInAtoms(registry, firstId)
		upvoteCommunityAnswerProposalInAtoms(registry, firstId)

		const html = renderToStaticMarkup(
			<AhademyAtomRegistryProvider registry={registry}>
				<ExamSimulator
					exam={noKeyExam}
					initialState="InProgress"
					initialActiveQuestionId={QuestionId.makeUnsafe("q-1")}
				/>
			</AhademyAtomRegistryProvider>
		)

		expect(html).toContain('data-slot="no-official-answer-key-badge"')
		expect(html).toContain('data-slot="toggle-community-voting-mode-btn"')
		expect(html).toContain('data-slot="question-community-votes"')
		expect(html).toContain('data-slot="community-leading-answer"')
		expect(html).toContain("Dẫn đầu: A (100%)")
		expect(html).toContain('data-slot="answer-proposal-row"')
		expect(html).toContain("Áp dụng công thức T = 2π√(l/g)")
		expect(html).toContain('data-slot="vote-answer-proposal-btn"')
		expect(html).toContain('data-slot="submit-answer-proposal-form"')
		expect(html).toContain('data-slot="submit-answer-proposal-btn"')
	})
})
