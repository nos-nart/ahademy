// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import {
	emptyWhiteboardScene,
	ExamId,
	type MockExam,
	QuestionId,
	ThreadId,
	type ThreadWithReplies,
	UserId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { AdminExamBuilder } from "../src/AdminExamBuilder"
import { AdminModerationView } from "../src/domains/admin/AdminModerationView"
import { StemWhiteboard } from "../src/domains/curriculum/study-studio/StemWhiteboard"
import { AhademyI18nProvider } from "../src/i18n"
import { LazyStemMarkdownEditor } from "../src/shared/LazyStemMarkdownEditor"

afterEach(() => {
	cleanup()
})

const SAMPLE_EXAM: MockExam = {
	examId: ExamId.makeUnsafe("exam-editor-rollout-1"),
	subject: "math",
	stage: "high_school",
	gradeOrTrack: "grade_12",
	title: "Đề kiểm tra thử nghiệm biên tập",
	durationSeconds: 3000,
	version: 1,
	hasOfficialAnswerKey: true,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-mcq-1"),
			promptMarkdown: "Tính tích phân $\\int_0^1 2x\\,dx$.",
			options: ["$1$", "$2$", "$3$", "$4$"],
			correctOptionIndex: 0,
			explanationMarkdown: "Ta có $\\int_0^1 2x\\,dx = 1$."
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("q-sr-1"),
			promptMarkdown: "Nghiệm dương của $x^2 = 16$ là bao nhiêu?",
			expectedNumericAnswer: 4,
			tolerance: 0.05,
			explanationMarkdown: "$x = 4$."
		}
	]
}

const SAMPLE_THREADS: ReadonlyArray<ThreadWithReplies> = [
	{
		thread: {
			threadId: ThreadId.makeUnsafe("th-math-1"),
			authorId: UserId.makeUnsafe("u-student-1"),
			category: "concept_question",
			title: "Hỏi về công thức phân số",
			bodyMarkdown: "Tại sao $\\frac{a}{b} + \\frac{c}{b} = \\frac{a+c}{b}$?",
			replyCount: 0,
			createdAtEpochMs: 1_710_000_000_000,
			isHidden: false
		},
		replies: []
	}
]

describe("Unified STEM editor rollout across admin & student surfaces", () => {
	it("supports inline click-to-edit per exam question in AdminExamBuilder and saves updates", () => {
		const onImportDocxExam = vi.fn()
		render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminExamBuilder
					exam={SAMPLE_EXAM}
					onImportDocxExam={onImportDocxExam}
				/>
			</AhademyI18nProvider>
		)

		const editButtons = screen.getAllByRole("button", { name: "Sửa câu hỏi" })
		expect(editButtons).toHaveLength(2)

		fireEvent.click(editButtons[1]!)
		expect(
			document.querySelector('[data-slot="exam-inline-question-editor"]')
		).not.toBeNull()

		const expectedInput = document.querySelector<HTMLInputElement>(
			'[data-slot="exam-inline-short-expected"]'
		)
		expect(expectedInput).not.toBeNull()
		expect(expectedInput?.inputMode).toBe("decimal")
		fireEvent.change(expectedInput!, { target: { value: "5" } })

		const saveBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="exam-save-question-btn"]'
		)
		expect(saveBtn).not.toBeNull()
		fireEvent.click(saveBtn!)

		expect(onImportDocxExam).toHaveBeenCalledTimes(1)
		const updatedExam = onImportDocxExam.mock.calls[0]?.[0] as MockExam
		const updatedShort = updatedExam.questions[1]
		expect(updatedShort?._tag).toBe("ShortResponseQuestion")
		if (updatedShort?._tag === "ShortResponseQuestion") {
			expect(updatedShort.expectedNumericAnswer).toBe(5)
		}
	})

	it("renders community thread math with StemMarkdownRenderer inside AdminModerationView", () => {
		render(
			<AdminModerationView
				threads={SAMPLE_THREADS}
				users={[]}
				onToggleThreadHidden={() => {}}
				onBanUser={() => {}}
				onUnbanUser={() => {}}
			/>
		)

		const preview = document.querySelector(
			'[data-slot="moderation-thread-body-preview"]'
		)
		expect(preview).not.toBeNull()
		expect(preview?.querySelector("[data-math-inline]")).not.toBeNull()
		expect(preview?.textContent).not.toContain("\\frac")
	})

	it("supports math formula preview and foreignObject rendering in StemWhiteboard text labels", () => {
		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<StemWhiteboard
					resetKey="math-label-test"
					initialScene={emptyWhiteboardScene()}
					surface="canvas"
				/>
			</AhademyI18nProvider>
		)

		const textTool = container.querySelector<HTMLButtonElement>(
			'[data-slot="whiteboard-tool-text"]'
		)
		expect(textTool).not.toBeNull()
		fireEvent.click(textTool!)

		const svg = container.querySelector<SVGSVGElement>(
			'svg[data-slot="whiteboard-svg-canvas"]'
		)
		expect(svg).not.toBeNull()
		fireEvent.pointerDown(svg!, {
			pointerId: 1,
			clientX: 120,
			clientY: 100,
			button: 0
		})

		const textInput = container.querySelector<HTMLInputElement>(
			'[data-slot="whiteboard-text-input"]'
		)
		expect(textInput).not.toBeNull()
		expect(
			container.querySelector('[data-slot="whiteboard-text-math-picker"]')
		).not.toBeNull()

		fireEvent.change(textInput!, {
			target: { value: "Vận tốc $v = \\frac{s}{t}$" }
		})
		expect(
			container.querySelector('[data-slot="whiteboard-text-math-preview"]')
		).not.toBeNull()

		const commitBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="whiteboard-text-commit"]'
		)
		expect(commitBtn).not.toBeNull()
		fireEvent.click(commitBtn!)

		const mathLabel = container.querySelector(
			'[data-slot="whiteboard-math-label"]'
		)
		expect(mathLabel).not.toBeNull()
		expect(mathLabel?.querySelector("[data-math-inline]")).not.toBeNull()
		expect(mathLabel?.textContent).not.toContain("\\frac")
	})

	it("keeps CodeMirror and StemMarkdownEditor off static root @ahademy/ui exports and renders SSR-safe LazyStemMarkdownEditor wrapper", () => {
		const uiIndexSource = readFileSync(
			resolve(process.cwd(), "../../packages/ui/src/index.ts"),
			"utf8"
		)
		const mindMapInspectorSource = readFileSync(
			resolve(
				process.cwd(),
				"../../packages/ui/src/study-studio/MindMapInspector.tsx"
			),
			"utf8"
		)
		expect(uiIndexSource).not.toMatch(
			/export\s*\{[^}]*\bStemMarkdownEditor\b[^}]*\}\s*from/
		)
		expect(mindMapInspectorSource).not.toMatch(
			/import\s*\{[^}]*\bStemMarkdownEditor\b[^}]*\}\s*from/
		)

		const ssrHtml = renderToStaticMarkup(
			<LazyStemMarkdownEditor
				docId="ssr-hydration-check"
				dataSlot="ssr-editor-slot"
				variant="inline"
				value="$x^2$"
				onChange={() => {}}
			/>
		)
		expect(ssrHtml.startsWith("<div ")).toBe(true)
		expect(ssrHtml.match(/data-slot="ssr-editor-slot"/g)).toHaveLength(1)
	})
})
