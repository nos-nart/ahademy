// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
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
import { AdminLessonBuilder } from "../src/AdminLessonBuilder"
import { AdminModerationView } from "../src/domains/admin/AdminModerationView"
import { StemWhiteboard } from "../src/domains/curriculum/study-studio/StemWhiteboard"
import { AhademyI18nProvider } from "../src/i18n"
import { ChunkErrorBoundary } from "../src/shared/ChunkErrorBoundary"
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
		expect(
			document.querySelector('[data-slot="checkbox"][role="checkbox"]')
		).not.toBeNull()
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

	it("sanitizes AdminLessonBuilder topicSlug on blur, bumps version on save, and validates short_response numeric answers", () => {
		const seedPack = HIGH_SCHOOL_SEED_PACKS[0]!
		const onSaveConceptPack = vi.fn()
		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonBuilder
					packs={[seedPack]}
					onSaveConceptPack={onSaveConceptPack}
					onDeleteConceptPack={() => {}}
				/>
			</AhademyI18nProvider>
		)

		const slugInput = container.querySelector<HTMLInputElement>("#admin-lesson-slug")!
		fireEvent.change(slugInput, { target: { value: "Cân Bằng Hóa Học 11!!" } })
		fireEvent.blur(slugInput)
		expect(slugInput.value).toBe("can-bang-hoa-hoc-11")

		const practiceTab = container.querySelector<HTMLButtonElement>(
			'[data-slot="admin-lesson-tab-practice"]'
		)!
		fireEvent.click(practiceTab)

		const addExerciseBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="admin-add-exercise-btn"]'
		)
		const exerciseTitleInput = container.querySelector<HTMLInputElement>(
			'[aria-label="Tiêu đề bài tập mới"]'
		)
		const numericAnswerInput = container.querySelector<HTMLInputElement>(
			'[aria-label="Đáp số chuẩn (số)"]'
		)
		expect(exerciseTitleInput).not.toBeNull()
		expect(addExerciseBtn).not.toBeNull()
		expect(numericAnswerInput).not.toBeNull()
		fireEvent.change(exerciseTitleInput!, { target: { value: "Bài kiểm tra số" } })
		fireEvent.change(numericAnswerInput!, { target: { value: "abc" } })
		fireEvent.click(addExerciseBtn!)
		expect(
			container.querySelector('[data-slot="admin-lesson-status-banner"]')?.textContent ??
				container.textContent
		).toContain("số")

		fireEvent.click(
			container.querySelector<HTMLButtonElement>('[data-slot="admin-save-lesson-btn"]')!
		)
		expect(onSaveConceptPack).toHaveBeenCalledTimes(1)
		const savedPack = onSaveConceptPack.mock.calls[0]?.[0]
		expect(savedPack?.topicSlug).toBe("can-bang-hoa-hoc-11")
		expect(savedPack?.version).toBe(seedPack.version + 1)
	})

	it("does not steal focus when an inline LazyStemMarkdownEditor with deferUntilVisible scrolls into view", async () => {
		const observerCallbacks: Array<IntersectionObserverCallback> = []
		class FakeIntersectionObserver implements IntersectionObserver {
			readonly root: Element | Document | null = null
			readonly rootMargin = ""
			readonly thresholds: ReadonlyArray<number> = []
			constructor(cb: IntersectionObserverCallback) {
				observerCallbacks.push(cb)
			}
			observe(): void {}
			unobserve(): void {}
			disconnect(): void {}
			takeRecords(): Array<IntersectionObserverEntry> {
				return []
			}
		}

		const originalObserver = globalThis.IntersectionObserver
		vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver)
		try {
			const { container } = render(
				<AhademyI18nProvider initialLocale="en">
					<div>
						<input data-testid="other-focus-holder" />
						<LazyStemMarkdownEditor
							docId="inline-scroll-no-steal"
							dataSlot="inline-scroll-slot"
							variant="inline"
							deferUntilVisible
							value="$x + 1$"
							onChange={() => {}}
						/>
					</div>
				</AhademyI18nProvider>
			)

			const otherInput = container.querySelector<HTMLInputElement>(
				'[data-testid="other-focus-holder"]'
			)!
			otherInput.focus()
			expect(document.activeElement).toBe(otherInput)
			expect(observerCallbacks.length).toBeGreaterThan(0)

			const entry = { isIntersecting: true } as IntersectionObserverEntry
			observerCallbacks[0]?.([entry], new FakeIntersectionObserver(() => {}))

			await new Promise<void>((resolve) => {
				globalThis.setTimeout(resolve, 40)
			})
			expect(document.activeElement).toBe(otherInput)
		} finally {
			vi.stubGlobal("IntersectionObserver", originalObserver)
		}
	})

	it("renders localized ChunkErrorBoundary fallback on child failure and resets on retry", () => {
		const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined)
		let fail = true

		function FailingLazyRoute() {
			if (fail) {
				throw new Error("Failed to fetch dynamically imported module")
			}
			return <div data-slot="route-recovered">loaded</div>
		}

		try {
			const { container } = render(
				<AhademyI18nProvider initialLocale="en">
					<ChunkErrorBoundary resetKey="exam">
						<FailingLazyRoute />
					</ChunkErrorBoundary>
				</AhademyI18nProvider>
			)

			expect(container.querySelector('[data-slot="chunk-error-fallback"]')).not.toBeNull()
			const retryBtn = container.querySelector<HTMLButtonElement>(
				'[data-slot="chunk-error-retry-btn"]'
			)
			expect(retryBtn).not.toBeNull()

			fail = false
			fireEvent.click(retryBtn!)
			expect(container.querySelector('[data-slot="route-recovered"]')).not.toBeNull()
		} finally {
			consoleErrorSpy.mockRestore()
		}
	})
})
