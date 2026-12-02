import {
	ExamId,
	parsePdfExamArchive,
	QuestionId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { renderToStaticMarkup } from "react-dom/server"
import {
	AdminExamBuilder,
	MESSAGES,
	normalizePublishedExamTitle,
	resolvePdfCropPlaceholdersInExam
} from "../src/index"

describe("AdminExamBuilder .docx ingestion, publish action, and seamless paper sheet", () => {
	it("renders .docx exam dropzone, publish button, seamless paper sheet with all questions, and omits teacher explanations and manual editors", () => {
		const exam = {
			examId: ExamId.make("exam-uni-2026"),
			title: "Đề thi thử THPT Quốc gia 2026",
			stage: "high_school" as const,
			gradeOrTrack: "12",
			subject: "math" as const,
			durationSeconds: 5400,
			questions: [
				{
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.make("q-1"),
					promptMarkdown: "Tính thể tích khối chóp $S.ABCD$.",
					options: ["$a^3$", "$2a^3$", "$3a^3$", "$4a^3$"] as const,
					correctOptionIndex: 0 as const,
					explanationMarkdown: "Lời giải câu 1 chỉ dành cho AI."
				},
				{
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.make("q-2"),
					promptMarkdown: "Tìm cực trị hàm số $f(x)=2x^{3}-18x^{2}+48x+3$.",
					options: ["1", "2", "3", "4"] as const,
					correctOptionIndex: 1 as const,
					explanationMarkdown: "Lời giải câu 2 chỉ dành cho AI."
				},
				{
					_tag: "ShortResponseQuestion" as const,
					questionId: QuestionId.make("q-3"),
					promptMarkdown: "Tích phân xác định.",
					expectedNumericAnswer: 42,
					tolerance: 0.05,
					explanationMarkdown: "Lời giải câu 3 chỉ dành cho AI."
				}
			],
			version: 1
		}

		const html = renderToStaticMarkup(<AdminExamBuilder exam={exam} />)

		const paperSheets = html.match(/data-slot="exam-paper-sheet"/g) ?? []
		const paperQuestions = html.match(/data-slot="paper-question-item"/g) ?? []

		expect(paperSheets).toHaveLength(1)
		expect(paperQuestions).toHaveLength(3)
		expect(html).toContain('data-slot="docx-exam-dropzone"')
		expect(html).toContain('data-slot="file-upload-dropzone"')
		expect(html).toContain('data-slot="exam-subject-select"')
		expect(html).toContain('data-slot="publish-exam-button"')
		expect(html).toContain("Xuất bản đề thi")
		expect(html).toContain("PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn")
		expect(html).toContain("PHẦN III. Câu trắc nghiệm trả lời ngắn")
		expect(html).not.toContain('data-slot="active-question-editor"')
		expect(html).not.toContain("Xem lời giải tham khảo của giáo viên")
		expect(html).not.toContain("Lời giải câu 1 chỉ dành cho AI.")
		expect(html).not.toContain("mdxeditor")
	})

	it("renders published badge and open public exam button when isPublished is true", () => {
		const exam = {
			examId: ExamId.make("exam-published-2026"),
			title: "Đề Vật lí Bắc Ninh",
			stage: "high_school" as const,
			gradeOrTrack: "12",
			subject: "physics" as const,
			durationSeconds: 3000,
			questions: [
				{
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.make("q-1"),
					promptMarkdown: "Câu hỏi 1",
					options: ["A", "B", "C", "D"] as const,
					correctOptionIndex: 0 as const,
					explanationMarkdown: "Giải thích 1"
				}
			],
			version: 1
		}

		const html = renderToStaticMarkup(
			<AdminExamBuilder
				exam={exam}
				isPublished
				onOpenPublicExam={() => {}}
			/>
		)

		expect(html).toContain('data-slot="published-status-badge"')
		expect(html).toContain("Đã xuất bản công khai")
		expect(html).toContain('data-slot="open-public-exam-button"')
		expect(html).toContain("Xem trên màn hình học sinh")
	})

	it("renders Empty state when no exam is loaded and Skeleton state when isLoading is true", () => {
		const emptyHtml = renderToStaticMarkup(<AdminExamBuilder exam={null} />)
		expect(emptyHtml).toContain('data-slot="docx-exam-dropzone"')
		expect(emptyHtml).toContain('data-slot="admin-exam-empty"')
		expect(emptyHtml).toContain("Chưa có đề thi nào được nạp")
		expect(emptyHtml).not.toContain('data-slot="exam-paper-sheet"')
		expect(emptyHtml).not.toContain("Đề thi thử Hóa học 10 THPT Quốc gia")

		const loadingHtml = renderToStaticMarkup(
			<AdminExamBuilder exam={null} isLoading />
		)
		expect(loadingHtml).toContain('data-slot="admin-exam-loading-skeleton"')
		expect(loadingHtml).toContain('data-slot="skeleton"')
	})

	it.effect(
		"renders PDF-imported exams with dynamic section counts, official answer key toggle, and cropped inline figures",
		() =>
			Effect.gen(function* () {
				const rawPdfExam = yield* parsePdfExamArchive(
					new TextEncoder().encode("%PDF-1.7\n%%EOF"),
					{
						title: "Đề khảo sát Toán 12 Bắc Ninh",
						subject: "math",
						sectionCounts: { part1Count: 12, part2Count: 4, part3Count: 6 }
					}
				)
				const firstQuestion = rawPdfExam.questions[0]!
				const resolved = yield* resolvePdfCropPlaceholdersInExam({
					...rawPdfExam,
					questions: [
						{
							...firstQuestion,
							promptMarkdown: `${firstQuestion.promptMarkdown}\n\n{{PDF_CROP:0:0.1:0.2:0.8:0.3}}`
						},
						...rawPdfExam.questions.slice(1)
					],
					pageImages: ["data:image/jpeg;base64,/9j/4AAQSkZJRg=="]
				})
				expect(resolved.croppedFigureCount).toBe(1)

				const html = renderToStaticMarkup(
					<AdminExamBuilder exam={resolved.exam} defaultAnswerKeyDialogOpen />
				)
				expect(html).toContain('data-slot="toggle-official-answer-key-btn"')
				expect(html).toContain('data-slot="admin-section-counts"')
				expect(html).toContain('data-slot="open-answer-key-dialog"')
				expect(html).toContain('data-slot="answer-key-dialog"')
				expect(html).toContain('data-slot="answer-key-mcq-row"')
				expect(html).toContain('data-slot="answer-key-tf-row"')
				expect(html).toContain('data-slot="answer-key-short-row"')
				expect(html).toContain('data-slot="save-answer-key-dialog-button"')
				expect(html).not.toContain('data-slot="answer-key-textarea"')
				expect(html).toContain('data-slot="toggle-pdf-pages-preview"')
				expect(html).toContain("<img")
				expect(html).toContain('src="data:image/jpeg;base64,/9j/4AAQSkZJRg=="')
				expect(html).not.toContain("data:image/svg+xml")
				expect(html).not.toContain("stem-markdown-blocked-image")
				expect(
					html.match(/data-slot="paper-question-item"/g) ?? []
				).toHaveLength(22)
			})
	)

	it.effect(
		"renders a localized exam-import-error alert and preserves the empty state when a random or invalid PDF file is rejected",
		() =>
			Effect.gen(function* () {
				const error = yield* Effect.flip(
					parsePdfExamArchive(
						new TextEncoder().encode("random invalid pdf content")
					)
				)
				expect(error._tag).toBe("ExamParseError")
				expect(error.format).toBe("pdf")
				expect(error.reason).toBe("INVALID_ARCHIVE")

				const localizedVi = MESSAGES.vi.examParse.formatError(error)
				const localizedEn = MESSAGES.en.examParse.formatError(error)
				expect(localizedVi).toContain("không phải định dạng PDF hợp lệ")
				expect(localizedEn).toContain("not a valid PDF document")

				const html = renderToStaticMarkup(
					<AdminExamBuilder exam={null} initialImportError={localizedVi} />
				)
				expect(html).toContain('data-slot="exam-import-error"')
				expect(html).toContain('role="alert"')
				expect(html).toContain("không phải định dạng PDF hợp lệ")
				expect(html).toContain('data-slot="admin-exam-empty"')
				expect(html).not.toContain('data-slot="docx-import-summary"')
				expect(html).not.toContain('data-slot="exam-paper-sheet"')
			})
	)

	it("normalizes blank or whitespace-only exam titles before publishing", () => {
		expect(normalizePublishedExamTitle("")).toBe("THPT Mock Exam")
		expect(normalizePublishedExamTitle("   \t  ")).toBe("THPT Mock Exam")
		expect(normalizePublishedExamTitle("  Đề thi thử Toán  ")).toBe(
			"Đề thi thử Toán"
		)
	})
})
