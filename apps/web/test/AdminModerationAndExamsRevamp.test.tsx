// @vitest-environment jsdom
import {
	ExamId,
	type MockExam,
	QuestionId,
	type TeacherVerificationRequestRecord,
	ThreadId,
	type ThreadWithReplies,
	UserId
} from "@ahademy/domain"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { AdminExamsWorkspaceView } from "../src/domains/admin/AdminExamsWorkspaceView"
import { AdminModerationView } from "../src/domains/admin/AdminModerationView"
import type { ModerationUserAccountEntry } from "../src/domains/community/atoms"
import type { StoredExamCatalogEntry } from "../src/domains/exam/atoms"
import { AhademyI18nProvider, MESSAGES } from "../src/i18n"

afterEach(() => {
	cleanup()
})

function makeExam(
	examId: string,
	title: string,
	subject: MockExam["subject"],
	questionCount: number
): MockExam {
	return {
		examId: ExamId.makeUnsafe(examId),
		title,
		stage: "high_school",
		gradeOrTrack: "12",
		subject,
		durationSeconds: 5400,
		version: 1,
		questions: Array.from({ length: questionCount }, (_, idx) => ({
			_tag: "MultipleChoiceQuestion" as const,
			questionId: QuestionId.makeUnsafe(`${examId}-q-${idx + 1}`),
			promptMarkdown: `Câu hỏi ${idx + 1} cho ${title}`,
			options: ["A", "B", "C", "D"] as const,
			correctOptionIndex: 0 as const,
			explanationMarkdown: ""
		}))
	}
}

const MATH_EXAM = makeExam("exam-math-2026", "Đề thi thử Toán THPT 2026", "math", 12)
const PHYSICS_EXAM = makeExam("exam-phys-2026", "Đề khảo sát Vật lí 12", "physics", 8)

const SAMPLE_CATALOG: ReadonlyArray<StoredExamCatalogEntry> = [
	{
		exam: MATH_EXAM,
		r2Key: "exams/exam-math-2026/v1.json",
		compressedImageBytes: 24_000,
		publishedAtIso: "2026-03-15T10:00:00.000Z"
	},
	{
		exam: PHYSICS_EXAM,
		r2Key: "exams/exam-phys-2026/v1.json",
		compressedImageBytes: 18_500,
		publishedAtIso: "2026-03-16T10:00:00.000Z"
	}
]

const SAMPLE_THREADS: ReadonlyArray<ThreadWithReplies> = [
	{
		thread: {
			threadId: ThreadId.makeUnsafe("th-revamp-1"),
			authorId: UserId.makeUnsafe("student-an"),
			category: "general",
			title: "Cực trị hàm bậc ba",
			bodyMarkdown: "Tìm cực trị của $f(x) = x^3 - 3x$.",
			replyCount: 1,
			isHidden: true,
			createdAtEpochMs: 1_710_000_000_000
		},
		replies: []
	},
	{
		thread: {
			threadId: ThreadId.makeUnsafe("th-revamp-2"),
			authorId: UserId.makeUnsafe("student-binh"),
			category: "general",
			title: "Dao động điều hòa",
			bodyMarkdown: "Chu kỳ con lắc lò xo $T = 2\\pi\\sqrt{\\frac{m}{k}}$.",
			replyCount: 2,
			isHidden: false,
			createdAtEpochMs: 1_710_050_000_000
		},
		replies: []
	}
]

const SAMPLE_USERS: ReadonlyArray<ModerationUserAccountEntry> = [
	{
		userId: "student-spam-1",
		displayName: "Nguyễn Spam",
		email: "spam@example.com",
		isBanned: true,
		banReason: "Quảng cáo ngoài nội dung học tập"
	},
	{
		userId: "student-active-2",
		displayName: "Trần Học Sinh",
		email: "active@example.com",
		isBanned: false
	}
]

const SAMPLE_TEACHERS: ReadonlyArray<TeacherVerificationRequestRecord> = [
	{
		userId: UserId.makeUnsafe("teacher-1"),
		displayName: "Cô Minh Châu",
		email: "chau@thpt.edu.vn",
		schoolName: "THPT Chu Văn An",
		focusSubjects: ["math", "physics"],
		credentialNote: "Giáo viên tổ Toán - Lý",
		status: "pending",
		submittedAtEpochMs: 1_710_000_000_000
	}
]

describe("AdminExamsWorkspaceView revamp", () => {
	it("renders Library DataTable with flush horizontal scroll, zero R2/RustFS jargon, search/subject filtering, and action callbacks", async () => {
		const user = userEvent.setup()
		const onChangeView = vi.fn()
		const onActivateExam = vi.fn()
		const onEditExamInBuilder = vi.fn()
		const onDeleteExam = vi.fn()

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminExamsWorkspaceView
					activeView="library"
					onChangeView={onChangeView}
					catalogEntries={SAMPLE_CATALOG}
					activeExamId={MATH_EXAM.examId}
					exam={MATH_EXAM}
					onImportDocxExam={() => {}}
					onPublishExam={() => {}}
					onOpenPublicExam={() => {}}
					onActivateExam={onActivateExam}
					onEditExamInBuilder={onEditExamInBuilder}
					onDeleteExam={onDeleteExam}
				/>
			</AhademyI18nProvider>
		)

		const libraryRegion = container.querySelector('[data-slot="admin-storage-view"]')
		expect(libraryRegion).not.toBeNull()

		const tableContainer = container.querySelector(
			'[data-slot="table-container"][data-variant="flush"]'
		)
		expect(tableContainer).not.toBeNull()
		expect(tableContainer?.className).toContain("overflow-x-auto")

		const fullText = container.textContent ?? ""
		expect(fullText).not.toContain("R2")
		expect(fullText).not.toContain("RustFS")
		expect(fullText).not.toContain("v1.json")
		expect(fullText).not.toContain("exams_index")

		expect(container.querySelectorAll('[data-slot="storage-catalog-row"]')).toHaveLength(2)

		const searchInput = container.querySelector<HTMLInputElement>('[data-slot="data-table-search"]')
		expect(searchInput).not.toBeNull()
		fireEvent.change(searchInput!, { target: { value: "Vật lí" } })
		expect(container.querySelectorAll('[data-slot="storage-catalog-row"]')).toHaveLength(1)
		expect(container.textContent).toContain("Đề khảo sát Vật lí 12")

		const clearBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="data-table-search-clear"]'
		)
		fireEvent.click(clearBtn!)
		expect(container.querySelectorAll('[data-slot="storage-catalog-row"]')).toHaveLength(2)

		const subjectTrigger = container.querySelector<HTMLButtonElement>(
			'[data-slot="exams-subject-filter"]'
		)
		expect(subjectTrigger).not.toBeNull()
		await user.click(subjectTrigger!)
		const physicsOption = await screen.findByRole("option", { name: "Vật lí" })
		await user.click(physicsOption)
		await waitFor(() => {
			expect(container.querySelectorAll('[data-slot="storage-catalog-row"]')).toHaveLength(1)
		})

		fireEvent.click(container.querySelector('[data-slot="storage-activate-exam"]')!)
		expect(onActivateExam).toHaveBeenCalledWith(PHYSICS_EXAM)

		fireEvent.click(container.querySelector('[data-slot="storage-edit-exam"]')!)
		expect(onEditExamInBuilder).toHaveBeenCalledWith(PHYSICS_EXAM)

		fireEvent.click(container.querySelector('[data-slot="storage-delete-exam"]')!)
		expect(onDeleteExam).toHaveBeenCalledWith(PHYSICS_EXAM.examId)

		fireEvent.click(container.querySelector('[data-slot="admin-exams-tab-editor"]')!)
		expect(onChangeView).toHaveBeenCalledWith("editor")

		fireEvent.click(container.querySelector('[data-slot="exams-new-button"]')!)
		expect(onChangeView).toHaveBeenLastCalledWith("editor")
	})

	it("renders empty state CTA on library view and switches cleanly to embedded editor tab without duplicate h1", () => {
		const onChangeView = vi.fn()
		const { container, rerender } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminExamsWorkspaceView
					activeView="library"
					onChangeView={onChangeView}
					catalogEntries={[]}
					activeExamId={null}
					exam={null}
					onImportDocxExam={() => {}}
					onPublishExam={() => {}}
					onOpenPublicExam={() => {}}
					onActivateExam={() => {}}
					onEditExamInBuilder={() => {}}
					onDeleteExam={() => {}}
				/>
			</AhademyI18nProvider>
		)

		const emptyBox = container.querySelector('[data-slot="admin-storage-empty"]')
		expect(emptyBox).not.toBeNull()
		const ctaButton = within(emptyBox as HTMLElement).getByRole("button", {
			name: MESSAGES.vi.admin.examsEmptyCta
		})
		fireEvent.click(ctaButton)
		expect(onChangeView).toHaveBeenCalledWith("editor")

		rerender(
			<AhademyI18nProvider initialLocale="vi">
				<AdminExamsWorkspaceView
					activeView="editor"
					onChangeView={onChangeView}
					catalogEntries={SAMPLE_CATALOG}
					activeExamId={MATH_EXAM.examId}
					exam={MATH_EXAM}
					isPublished
					onImportDocxExam={() => {}}
					onPublishExam={() => {}}
					onOpenPublicExam={() => {}}
					onActivateExam={() => {}}
					onEditExamInBuilder={() => {}}
					onDeleteExam={() => {}}
				/>
			</AhademyI18nProvider>
		)

		expect(container.querySelectorAll("h1")).toHaveLength(1)
		expect(container.querySelector('[data-slot="admin-answer-key-panel"]')).not.toBeNull()
		expect(container.querySelector('[data-slot="deterministic-exam-id"]')?.textContent).toContain(
			MATH_EXAM.examId
		)
		expect(container.textContent).not.toContain("R2 / RustFS")
	})
})

describe("AdminModerationView revamp", () => {
	it("renders clean header without RPC jargon, 3 DataTable tabs with horizontal scroll, and a single accessible checkbox", () => {
		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminModerationView
					threads={SAMPLE_THREADS}
					users={SAMPLE_USERS}
					teacherVerificationRequests={SAMPLE_TEACHERS}
					onToggleThreadHidden={() => Promise.resolve(true)}
					onBanUser={() => Promise.resolve(true)}
					onUnbanUser={() => Promise.resolve(true)}
					onReviewTeacherVerification={() => Promise.resolve(true)}
				/>
			</AhademyI18nProvider>
		)

		const text = container.textContent ?? ""
		expect(text).not.toContain("RPC:")
		expect(text).not.toContain("BanUserAccountRpc")
		expect(text).not.toContain("UpdateCommunityPostRpc")
		expect(text).not.toContain("ReviewTeacherVerificationRpc")
		expect(text).not.toContain("/rpc")

		const threadTab = screen.getByRole("tab", { name: /Thảo luận/ })
		const usersTab = screen.getByRole("tab", { name: /Tài khoản bị khóa/ })
		const teachersTab = screen.getByRole("tab", { name: /Xác thực giáo viên/ })
		expect(threadTab.getAttribute("aria-selected")).toBe("true")
		expect(usersTab.getAttribute("aria-selected")).toBe("false")
		expect(teachersTab.getAttribute("aria-selected")).toBe("false")

		const scrollContainers = container.querySelectorAll(
			'[data-slot="table-container"][data-variant="flush"]'
		)
		expect(scrollContainers).toHaveLength(3)
		for (const el of scrollContainers) {
			expect(el.className).toContain("overflow-x-auto")
		}

		fireEvent.click(usersTab)
		expect(usersTab.getAttribute("aria-selected")).toBe("true")
		const visibleCheckboxes = screen.getAllByRole("checkbox")
		expect(visibleCheckboxes).toHaveLength(1)
		expect(visibleCheckboxes[0]?.getAttribute("data-slot")).toBe("checkbox")
		expect(visibleCheckboxes[0]?.getAttribute("aria-checked")).toBe("true")

		const checkboxLabel = screen.getByText(MESSAGES.vi.admin.moderationBanHidePostsLabel)
		fireEvent.click(checkboxLabel)
		expect(visibleCheckboxes[0]?.getAttribute("aria-checked")).toBe("false")

		fireEvent.click(teachersTab)
		expect(teachersTab.getAttribute("aria-selected")).toBe("true")
		expect(container.querySelectorAll('[data-slot="teacher-verification-row"]')).toHaveLength(1)
		expect(container.textContent).toContain("Cô Minh Châu")
	})

	it("shows alert status banner and preserves ban input when moderation callbacks return false", async () => {
		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminModerationView
					defaultTab="users"
					threads={SAMPLE_THREADS}
					users={SAMPLE_USERS}
					teacherVerificationRequests={SAMPLE_TEACHERS}
					onToggleThreadHidden={() => Promise.resolve(false)}
					onBanUser={() => Promise.resolve(false)}
					onUnbanUser={() => Promise.resolve(false)}
					onReviewTeacherVerification={() => Promise.resolve(false)}
				/>
			</AhademyI18nProvider>
		)

		const banIdInput = container.querySelector<HTMLInputElement>('[data-slot="ban-user-id-input"]')!
		fireEvent.change(banIdInput, { target: { value: "student-rollback-1" } })

		const submitBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="ban-user-submit-button"]'
		)!
		await act(async () => {
			fireEvent.click(submitBtn)
		})

		await waitFor(() => {
			const banner = container.querySelector('[data-slot="moderation-rpc-status"]')
			expect(banner).not.toBeNull()
			expect(banner?.getAttribute("role")).toBe("alert")
			expect(banner?.textContent).toContain(MESSAGES.vi.admin.moderationStatusFailed)
			expect(banIdInput.value).toBe("student-rollback-1")
		})
	})

	it("disables teacher verification approve and reject buttons when onReviewTeacherVerification is omitted", () => {
		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminModerationView
					defaultTab="teachers"
					threads={SAMPLE_THREADS}
					users={SAMPLE_USERS}
					teacherVerificationRequests={SAMPLE_TEACHERS}
					onToggleThreadHidden={() => Promise.resolve(true)}
					onBanUser={() => Promise.resolve(true)}
					onUnbanUser={() => Promise.resolve(true)}
				/>
			</AhademyI18nProvider>
		)

		const approveBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="approve-teacher-verification-btn"]'
		)
		const rejectBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="reject-teacher-verification-btn"]'
		)
		expect(approveBtn).not.toBeNull()
		expect(rejectBtn).not.toBeNull()
		expect(approveBtn?.disabled).toBe(true)
		expect(rejectBtn?.disabled).toBe(true)

		fireEvent.click(approveBtn!)
		fireEvent.click(rejectBtn!)
		expect(container.querySelector('[data-slot="moderation-rpc-status"]')).toBeNull()
	})
})
