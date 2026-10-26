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
})
