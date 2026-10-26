import { ExamId, QuestionId } from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { AdminExamBuilder } from "../src/index"

describe("AdminExamBuilder single-active-editor performance boundary", () => {
	it("mounts only one active question editor while rendering all other questions as read-only preview cards", () => {
		const exam = {
			examId: ExamId.make("exam-uni-2026"),
			title: "De thi thu THPT Quoc Gia 2026",
			stage: "high_school" as const,
			gradeOrTrack: "12",
			subject: "math" as const,
			durationSeconds: 5400,
			questions: [
				{
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.make("q-1"),
					promptMarkdown: "Cau 1: Tinh the tich khoi chop $S.ABCD$.",
					options: ["$a^3$", "$2a^3$", "$3a^3$", "$4a^3$"] as const,
					correctOptionIndex: 0 as const,
					explanationMarkdown: "Loi giai cau 1."
				},
				{
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.make("q-2"),
					promptMarkdown: "Cau 2: Tim cuc tri ham so.",
					options: ["1", "2", "3", "4"] as const,
					correctOptionIndex: 1 as const,
					explanationMarkdown: "Loi giai cau 2."
				},
				{
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.make("q-3"),
					promptMarkdown: "Cau 3: Tich phan xac dinh.",
					options: ["0", "1", "2", "3"] as const,
					correctOptionIndex: 2 as const,
					explanationMarkdown: "Loi giai cau 3."
				}
			],
			version: 1
		}

		const html = renderToStaticMarkup(
			<AdminExamBuilder exam={exam} initialActiveQuestionId={QuestionId.make("q-2")} />
		)

		const activeEditors = html.match(/data-slot="active-question-editor"/g) ?? []
		const readOnlyCards = html.match(/data-slot="readonly-question-card"/g) ?? []

		expect(activeEditors).toHaveLength(1)
		expect(readOnlyCards).toHaveLength(2)
		expect(html).toContain("Chen khoi chop S.ABCD")
		expect(html).toContain("Chen so do pha he Sinh hoc")
		expect(html).toContain('data-slot="textarea"')
	})
})
