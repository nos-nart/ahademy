import {
	ConceptId,
	ExamId,
	type MockExam,
	QuestionId,
	UserId
} from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ExamSimulator, StudentProgressDashboard } from "../src/index"

const sampleExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-thpt-2026"),
	title: "De thi thu THPT Quoc Gia Mon Vat Ly",
	stage: "high_school",
	gradeOrTrack: "12",
	subject: "physics",
	durationSeconds: 3000,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Cong thuc tinh chu ky con lac don:",
			options: [
				"$T = 2\\pi\\sqrt{l/g}$",
				"$T = 2\\pi\\sqrt{g/l}$",
				"$T = \\sqrt{l/g}$",
				"$T = 2\\pi l/g$"
			],
			correctOptionIndex: 0,
			explanationMarkdown: "Chu ky con lac don phu thuoc chieu dai l va gia toc g.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		}
	]
}

const multiQuestionExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-thpt-multi"),
	title: "De thi thu THPT Quoc Gia Tong Hop",
	stage: "high_school",
	gradeOrTrack: "12",
	subject: "physics",
	durationSeconds: 3000,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Cau 1: Cong thuc chu ky con lac don:",
			options: [
				"$T = 2\\pi\\sqrt{l/g}$",
				"$T = 2\\pi\\sqrt{g/l}$",
				"$T = \\sqrt{l/g}$",
				"$T = 2\\pi l/g$"
			],
			correctOptionIndex: 0,
			explanationMarkdown: "Loi giai cau 1.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		},
		{
			_tag: "TrueFalseClusterQuestion",
			questionId: QuestionId.makeUnsafe("q-2"),
			promptMarkdown: "Cau 2: Xet con lac lo xo dao dong dieu hoa:",
			statements: [
				{
					textMarkdown: "Dong nang bien thien tuan hoan voi chu ky $T/2$.",
					isTrue: true
				},
				{
					textMarkdown: "The nang bien thien voi chu ky $2T$.",
					isTrue: false
				},
				{
					textMarkdown: "Co nang duoc bao toan.",
					isTrue: true
				},
				{
					textMarkdown: "Van toc cuc dai tai vi tri can bang.",
					isTrue: true
				}
			],
			explanationMarkdown: "Loi giai cau 2.",
			conceptId: ConceptId.makeUnsafe("phys-12-spring")
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("q-3"),
			promptMarkdown: "Cau 3: Tinh chu ky con lac khi $l = 1m$, lay $g = \\pi^2$.",
			expectedNumericAnswer: 2,
			tolerance: 0.01,
			explanationMarkdown: "Loi giai cau 3.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		}
	]
}

describe("ExamSimulator and StudentProgressDashboard SSR", () => {
	it("renders ExamSimulator Lobby state with nos-ui Card, Badge, and Button slots", () => {
		const html = renderToStaticMarkup(<ExamSimulator exam={sampleExam} />)

		expect(html).toContain(sampleExam.title)
		expect(html).toContain("Bat dau lam bai")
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

		// Palette contains all question navigation buttons
		expect(html).toContain("Bang cau hoi")
		expect(html).toContain("Cau 1")
		expect(html).toContain("Cau 2")
		expect(html).toContain("Cau 3")

		// Active question is q-2 (TrueFalseClusterQuestion)
		expect(html).toContain("Cau hoi q-2")
		expect(html).toContain("Cau 2: Xet con lac lo xo dao dong dieu hoa:")
		expect(html).toContain("Dong nang bien thien tuan hoan voi chu ky")
		expect(html).toContain("The nang bien thien voi chu ky")
		expect(html).toContain("Co nang duoc bao toan.")
		expect(html).toContain("Van toc cuc dai tai vi tri can bang.")
		expect(html).toContain('data-slot="stem-markdown"')
		expect(html).toContain('data-math-inline="T/2"')

		// Toggle buttons for True / False
		expect(html).toContain("Dung")
		expect(html).toContain("Sai")

		// Action buttons
		expect(html).toContain("Danh dau xem lai")
		expect(html).toContain("Nop bai")
	})
})
