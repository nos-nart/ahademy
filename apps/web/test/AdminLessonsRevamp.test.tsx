// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { ConceptId, type ConceptPack } from "@ahademy/domain"
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within
} from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { AdminLessonEditorView } from "../src/domains/admin/AdminLessonEditorView"
import { AdminLessonsCatalogView } from "../src/domains/admin/AdminLessonsCatalogView"
import { AhademyI18nProvider } from "../src/i18n"
import * as rpcClient from "../src/shared/rpc-client"

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

function buildSamplePacks(): ReadonlyArray<ConceptPack> {
	const base = HIGH_SCHOOL_SEED_PACKS[0]!
	return [
		{
			...base,
			conceptId: ConceptId.makeUnsafe("chem-11-zeta-equilibrium"),
			subject: "chemistry",
			gradeOrTrack: "grade_11",
			topicSlug: "can-bang-hoa-hoc",
			title: "Cân bằng hóa học",
			status: "published",
			version: 3
		},
		{
			...base,
			conceptId: ConceptId.makeUnsafe("phys-10-alpha-kinematics"),
			subject: "physics",
			gradeOrTrack: "grade_10",
			topicSlug: "dong-hoc-chat-diem",
			title: "Động học chất điểm",
			status: "draft",
			version: 1
		},
		{
			...base,
			conceptId: ConceptId.makeUnsafe("math-12-beta-integrals"),
			subject: "math",
			gradeOrTrack: "grade_12",
			topicSlug: "nguyen-ham-tich-phan",
			title: "Bài toán nguyên hàm và tích phân",
			status: "archived",
			version: 5
		}
	]
}

describe("Admin Lessons Revamp", () => {
	it("keeps AdminLessonsCatalogView free of editor/CodeMirror imports", () => {
		const source = readFileSync(
			resolve(
				process.cwd(),
				"src/domains/admin/AdminLessonsCatalogView.tsx"
			),
			"utf8"
		)
		expect(source).not.toContain("AdminLessonBuilder")
		expect(source).not.toContain("LazyStemMarkdownEditor")
		expect(source).not.toContain("@codemirror")
	})

	it("renders AdminLessonsCatalogView inside flush scrollable DataTable with zero Card borders, sorting, search, filters, and row actions", async () => {
		const user = userEvent.setup()
		const samplePacks = buildSamplePacks()
		const onOpenCreateLesson = vi.fn()
		const onOpenEditLesson = vi.fn()
		const onOpenStudentLesson = vi.fn()
		const onDeleteConceptPack = vi.fn()

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonsCatalogView
					packs={samplePacks}
					onOpenCreateLesson={onOpenCreateLesson}
					onOpenEditLesson={onOpenEditLesson}
					onOpenStudentLesson={onOpenStudentLesson}
					onDeleteConceptPack={onDeleteConceptPack}
				/>
			</AhademyI18nProvider>
		)

		expect(container.querySelectorAll('[data-slot="card"]')).toHaveLength(0)
		expect(container.textContent).not.toContain("RPC: UpsertConceptPack")
		const tableContainer = container.querySelector(
			'[data-slot="table-container"]'
		)
		expect(tableContainer?.getAttribute("data-variant")).toBe("flush")
		expect(tableContainer?.className).toContain("overflow-x-auto")
		expect(tableContainer?.className).not.toContain("border-border")

		const readRowTitles = () =>
			Array.from(
				container.querySelectorAll('[data-slot="admin-lesson-catalog-row"]')
			).map((rowEl) => rowEl.querySelector("td")?.textContent ?? "")

		expect(readRowTitles()).toHaveLength(3)

		const lessonHeader = screen.getByRole("columnheader", { name: "Chuyên đề" })
		const lessonSortBtn = within(lessonHeader).getByRole("button", {
			name: "Chuyên đề"
		})
		fireEvent.click(lessonSortBtn)
		expect(lessonHeader.getAttribute("aria-sort")).toBe("ascending")
		expect(readRowTitles()[0]).toContain("Bài toán nguyên hàm và tích phân")

		const versionHeader = screen.getByRole("columnheader", {
			name: "Phiên bản"
		})
		const versionSortBtn = within(versionHeader).getByRole("button", {
			name: "Phiên bản"
		})
		fireEvent.click(versionSortBtn)
		expect(versionHeader.getAttribute("aria-sort")).toBe("ascending")
		expect(readRowTitles()[0]).toContain("Động học chất điểm")
		fireEvent.click(versionSortBtn)
		expect(versionHeader.getAttribute("aria-sort")).toBe("descending")
		expect(readRowTitles()[0]).toContain("Bài toán nguyên hàm và tích phân")

		const searchInput = container.querySelector<HTMLInputElement>(
			'[data-slot="data-table-search"]'
		)!
		fireEvent.change(searchInput, { target: { value: "phys-10-alpha" } })
		expect(readRowTitles()).toHaveLength(1)
		expect(readRowTitles()[0]).toContain("Động học chất điểm")
		fireEvent.change(searchInput, { target: { value: "" } })
		expect(readRowTitles()).toHaveLength(3)

		const subjectTrigger = container.querySelector(
			'[data-slot="admin-lessons-subject-filter"]'
		)!
		await user.click(subjectTrigger)
		const physicsOption = await screen.findByRole("option", { name: "Vật lí" })
		await user.click(physicsOption)
		expect(readRowTitles()).toHaveLength(1)
		expect(readRowTitles()[0]).toContain("Động học chất điểm")

		fireEvent.click(
			container.querySelector('[data-slot="admin-create-lesson-btn"]')!
		)
		expect(onOpenCreateLesson).toHaveBeenCalledWith("physics")

		fireEvent.click(
			container.querySelector('[data-slot="admin-edit-lesson-btn"]')!
		)
		expect(onOpenEditLesson).toHaveBeenCalledWith("phys-10-alpha-kinematics")

		fireEvent.click(
			container.querySelector('[data-slot="admin-preview-lesson-btn"]')!
		)
		expect(onOpenStudentLesson).toHaveBeenCalledWith("phys-10-alpha-kinematics")

		fireEvent.click(
			container.querySelector('[data-slot="admin-delete-lesson-btn"]')!
		)
		expect(onDeleteConceptPack).toHaveBeenCalledWith("phys-10-alpha-kinematics")

		const statusTrigger = container.querySelector(
			'[data-slot="admin-lessons-status-filter"]'
		)!
		await user.click(statusTrigger)
		const archivedOption = await screen.findByRole("option", {
			name: "Lưu trữ"
		})
		await user.click(archivedOption)
		expect(readRowTitles()).toHaveLength(0)
	})

	it("renders plain Empty state when catalog has zero lessons and triggers onOpenCreateLesson", () => {
		const onOpenCreateLesson = vi.fn()
		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonsCatalogView
					packs={[]}
					onOpenCreateLesson={onOpenCreateLesson}
					onOpenEditLesson={() => {}}
					onOpenStudentLesson={() => {}}
					onDeleteConceptPack={() => {}}
				/>
			</AhademyI18nProvider>
		)

		const emptyEl = container.querySelector('[data-slot="empty"]')
		expect(emptyEl?.getAttribute("data-variant")).toBe("plain")
		expect(screen.getByText("Chưa có bài học nào")).toBeTruthy()
		fireEvent.click(
			container.querySelector('[data-slot="admin-create-lesson-btn"]')!
		)
		expect(onOpenCreateLesson).toHaveBeenCalledWith(undefined)
	})

	it("renders AdminLessonEditorView in create mode with breadcrumb and invokes onSaveConceptPack + onCreatedConceptPack", async () => {
		const onSaveConceptPack = vi.fn().mockResolvedValue(true)
		const onCreatedConceptPack = vi.fn()
		const onBackToCatalog = vi.fn()

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonEditorView
					mode="create"
					defaultSubject="physics"
					packs={buildSamplePacks()}
					onSaveConceptPack={onSaveConceptPack}
					onCreatedConceptPack={onCreatedConceptPack}
					onBackToCatalog={onBackToCatalog}
					onOpenStudentLesson={() => {}}
				/>
			</AhademyI18nProvider>
		)

		expect(container.querySelectorAll('[data-slot="card"]')).toHaveLength(0)
		expect(screen.getByText("Tạo bài học mới")).toBeTruthy()
		expect(
			container.querySelector('[data-slot="admin-lesson-breadcrumb-root"]')
				?.textContent
		).toBe("Bài học")

		const titleInput = container.querySelector<HTMLInputElement>(
			"#admin-lesson-title"
		)!
		fireEvent.change(titleInput, {
			target: { value: "Định luật bảo toàn động lượng" }
		})

		fireEvent.click(
			container.querySelector('[data-slot="admin-save-lesson-btn"]')!
		)

		expect(onSaveConceptPack).toHaveBeenCalledTimes(1)
		const savedPack = onSaveConceptPack.mock.calls[0]?.[0] as ConceptPack
		expect(savedPack.subject).toBe("physics")
		expect(savedPack.title).toBe("Định luật bảo toàn động lượng")

		await waitFor(() => {
			expect(onCreatedConceptPack).toHaveBeenCalledWith(savedPack.conceptId)
		})

		fireEvent.click(
			container.querySelector('[data-slot="admin-lesson-back-btn"]')!
		)
		expect(onBackToCatalog).toHaveBeenCalledTimes(1)
	})

	it("renders AdminLessonEditorView in edit mode for a known conceptId and saves bumped version", () => {
		const samplePacks = buildSamplePacks()
		const target = samplePacks[0]!
		const onSaveConceptPack = vi.fn()
		const onOpenStudentLesson = vi.fn()

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonEditorView
					mode="edit"
					conceptId={target.conceptId}
					packs={samplePacks}
					onSaveConceptPack={onSaveConceptPack}
					onBackToCatalog={() => {}}
					onOpenStudentLesson={onOpenStudentLesson}
				/>
			</AhademyI18nProvider>
		)

		expect(
			container.querySelector<HTMLInputElement>("#admin-lesson-title")?.value
		).toBe(target.title)
		expect(
			container.querySelector('[data-slot="admin-lesson-editor-nav"]')
				?.textContent
		).toContain(target.title)

		fireEvent.click(
			container.querySelector('[data-slot="admin-open-lesson-student-btn"]')!
		)
		expect(onOpenStudentLesson).toHaveBeenCalledWith(target.conceptId)

		fireEvent.click(
			container.querySelector('[data-slot="admin-save-lesson-btn"]')!
		)
		expect(onSaveConceptPack).toHaveBeenCalledTimes(1)
		const savedPack = onSaveConceptPack.mock.calls[0]?.[0] as ConceptPack
		expect(savedPack.conceptId).toBe(target.conceptId)
		expect(savedPack.version).toBe(target.version + 1)
	})

	it("renders admin-lesson-not-found for an unknown conceptId after deep-link lookup returns empty", async () => {
		const callSpy = vi
			.spyOn(rpcClient, "callAhademyRpc")
			.mockResolvedValue(null)
		const onBackToCatalog = vi.fn()

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonEditorView
					mode="edit"
					conceptId="missing-concept-404"
					packs={buildSamplePacks()}
					onSaveConceptPack={() => {}}
					onBackToCatalog={onBackToCatalog}
					onOpenStudentLesson={() => {}}
				/>
			</AhademyI18nProvider>
		)

		await waitFor(() => {
			expect(
				container.querySelector('[data-slot="admin-lesson-not-found"]')
			).not.toBeNull()
		})
		expect(callSpy).toHaveBeenCalledWith(
			"GetConceptPack",
			{ conceptId: "missing-concept-404" },
			undefined
		)
		expect(container.textContent).toContain("Không tìm thấy bài học")
		expect(container.textContent).toContain("missing-concept-404")

		fireEvent.click(
			container.querySelector('[data-slot="admin-lesson-back-btn"]')!
		)
		expect(onBackToCatalog).toHaveBeenCalledTimes(1)
	})

	it("hydrates deep-linked concept pack from GetConceptPack RPC when not yet in local packs", async () => {
		const deepLinkedPack = buildSamplePacks()[1]!
		const callSpy = vi
			.spyOn(rpcClient, "callAhademyRpc")
			.mockResolvedValue(deepLinkedPack)

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonEditorView
					mode="edit"
					conceptId={deepLinkedPack.conceptId}
					packs={[]}
					onSaveConceptPack={() => {}}
					onBackToCatalog={() => {}}
					onOpenStudentLesson={() => {}}
				/>
			</AhademyI18nProvider>
		)

		await waitFor(() => {
			expect(
				container.querySelector<HTMLInputElement>("#admin-lesson-title")?.value
			).toBe(deepLinkedPack.title)
		})
		expect(callSpy).toHaveBeenCalledWith(
			"GetConceptPack",
			{ conceptId: deepLinkedPack.conceptId },
			undefined
		)
	})
})
