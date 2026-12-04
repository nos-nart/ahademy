// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it } from "vite-plus/test"
import {
	createDataTableColumnHelper,
	DataTable,
	type DataTableColumnDef,
	type DataTableColumnMeta,
	type DataTableCopy,
	type DataTableFeatures,
	type DataTableProps,
	dataTableFeatures,
	Empty,
	Input,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	type TableProps,
	TableRow,
	Textarea
} from "../src/index"

interface LessonRow {
	readonly id: string
	readonly title: string
	readonly subject: string
	readonly exercises: number
}

const columnHelper = createDataTableColumnHelper<LessonRow>()

const TITLE_META: DataTableColumnMeta = {
	minWidthClass: "min-w-[220px]",
	headerClassName: "tracking-normal",
	cellClassName: "font-medium"
}

const COUNT_META: DataTableColumnMeta = {
	align: "right",
	minWidthClass: "min-w-[120px]"
}

const LESSON_COLUMNS: ReadonlyArray<DataTableColumnDef<LessonRow>> =
	columnHelper.columns([
		columnHelper.accessor("title", {
			header: "Lesson Title",
			meta: TITLE_META
		}),
		columnHelper.accessor("subject", {
			header: "Subject"
		}),
		columnHelper.accessor("exercises", {
			header: "Exercises",
			meta: COUNT_META
		}),
		columnHelper.display({
			id: "actions",
			header: "Actions",
			meta: { align: "right" },
			cell: ({ row }) => (
				<span data-slot="lesson-action">{`Edit ${row.original.id}`}</span>
			)
		})
	])

const SAMPLE_LESSONS: ReadonlyArray<LessonRow> = [
	{ id: "l-01", title: "Vectors in 2D", subject: "Math", exercises: 12 },
	{ id: "l-02", title: "Acids and Bases", subject: "Chemistry", exercises: 8 },
	{ id: "l-03", title: "Newtonian Mechanics", subject: "Physics", exercises: 15 },
	{ id: "l-04", title: "Derivatives", subject: "Math", exercises: 20 },
	{ id: "l-05", title: "Cell Mitosis", subject: "Biology", exercises: 6 },
	{ id: "l-06", title: "Chemical Equilibrium", subject: "Chemistry", exercises: 11 },
	{ id: "l-07", title: "Electrostatics", subject: "Physics", exercises: 9 }
]

afterEach(() => {
	cleanup()
})

describe("Table and Empty surface variants", () => {
	it("supports framed and flush Table variants with horizontal scroll and nowrap headers", () => {
		const framedProps: TableProps = { variant: "framed" }
		const framedHtml = renderToStaticMarkup(
			<Table {...framedProps}>
				<TableHeader>
					<TableRow>
						<TableHead>Concept Title</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>Kinematics</TableCell>
					</TableRow>
				</TableBody>
			</Table>
		)

		expect(framedHtml).toContain('data-slot="table-container"')
		expect(framedHtml).toContain('data-variant="framed"')
		expect(framedHtml).toContain("overflow-x-auto overscroll-x-contain")
		expect(framedHtml).toContain("rounded border border-border/80 bg-card")
		expect(framedHtml).toContain("whitespace-nowrap")

		const flushHtml = renderToStaticMarkup(
			<Table variant="flush">
				<TableBody>
					<TableRow>
						<TableCell>Flush row</TableCell>
					</TableRow>
				</TableBody>
			</Table>
		)

		expect(flushHtml).toContain('data-variant="flush"')
		expect(flushHtml).toContain("overflow-x-auto overscroll-x-contain")
		expect(flushHtml).not.toContain("border-border/80")
		expect(flushHtml).not.toContain("bg-card")
	})

	it("renders Empty plain variant without border-2 or elevate while preserving card default", () => {
		const plainHtml = renderToStaticMarkup(
			<Empty
				variant="plain"
				title="Nothing matches"
				description="Try a different keyword."
			/>
		)

		expect(plainHtml).toContain('data-slot="empty"')
		expect(plainHtml).toContain('data-variant="plain"')
		expect(plainHtml).not.toContain("border-2")
		expect(plainHtml).not.toContain("elevate")

		const cardHtml = renderToStaticMarkup(
			<Empty title="Standalone empty" description="Default framed card." />
		)

		expect(cardHtml).toContain('data-variant="card"')
		expect(cardHtml).toContain("border-2 border-border")
		expect(cardHtml).toContain("elevate")
	})

	it("defaults Input and Textarea to default variant with elevate and switches cleanly to outline without elevate", () => {
		const { container } = render(
			<>
				<Input aria-label="Default input" />
				<Input variant="outline" aria-label="Outline input" />
				<Textarea aria-label="Default textarea" />
				<Textarea variant="outline" aria-label="Outline textarea" />
			</>
		)

		const defaultInput = container.querySelector<HTMLInputElement>(
			'input[aria-label="Default input"]'
		)
		const outlineInput = container.querySelector<HTMLInputElement>(
			'input[aria-label="Outline input"]'
		)
		const defaultTextarea = container.querySelector<HTMLTextAreaElement>(
			'textarea[aria-label="Default textarea"]'
		)
		const outlineTextarea = container.querySelector<HTMLTextAreaElement>(
			'textarea[aria-label="Outline textarea"]'
		)

		expect(defaultInput?.getAttribute("data-variant")).toBe("default")
		expect(defaultInput?.classList.contains("elevate")).toBe(true)

		expect(outlineInput?.getAttribute("data-variant")).toBe("outline")
		expect(outlineInput?.classList.contains("elevate")).toBe(false)
		expect(outlineInput?.className).not.toContain("elevate")

		expect(defaultTextarea?.getAttribute("data-variant")).toBe("default")
		expect(defaultTextarea?.classList.contains("elevate")).toBe(true)

		expect(outlineTextarea?.getAttribute("data-variant")).toBe("outline")
		expect(outlineTextarea?.classList.contains("elevate")).toBe(false)
		expect(outlineTextarea?.className).not.toContain("elevate")
	})
})

describe("DataTable powered by TanStack Table v9", () => {
	it("renders SSR static markup with single-border shell, flush scrollable table, and v9 features", () => {
		const featuresRef: DataTableFeatures = dataTableFeatures
		expect(featuresRef.rowSortingFeature).toBeDefined()
		expect(featuresRef.globalFilteringFeature).toBeDefined()
		expect(featuresRef.rowPaginationFeature).toBeDefined()

		const props: DataTableProps<LessonRow> = {
			data: SAMPLE_LESSONS.slice(0, 3),
			columns: LESSON_COLUMNS,
			title: "Lessons",
			searchable: true,
			getRowId: (row) => row.id,
			rowDataSlot: "lesson-row",
			getRowClassName: (row) =>
				row.subject === "Math" ? "bg-muted/15" : undefined
		}

		const html = renderToStaticMarkup(<DataTable {...props} />)

		expect(html).toContain('data-slot="data-table"')
		expect(html).toContain("rounded border border-border/80 bg-card")
		expect(html).toContain('data-slot="table-container" data-variant="flush"')
		expect(html).toContain("overflow-x-auto overscroll-x-contain")
		expect(html).toContain("min-w-[760px]")
		expect(html).toContain('data-slot="lesson-row"')
		expect(html).toContain("Vectors in 2D")
		expect(html).toContain("Edit l-01")
	})

	it("keeps table-container borderless inside the single-border data-table shell in jsdom", () => {
		const { container } = render(
			<DataTable
				data={SAMPLE_LESSONS.slice(0, 3)}
				columns={LESSON_COLUMNS}
				getRowId={(row) => row.id}
				enablePagination={false}
			/>
		)

		const shell = container.querySelector('[data-slot="data-table"]')
		const tableContainer = container.querySelector(
			'[data-slot="table-container"]'
		)
		expect(shell?.className).toContain("border-border/80")
		expect(tableContainer?.className).toContain("overflow-x-auto")
		expect(tableContainer?.className).not.toContain("border-border")
		expect(tableContainer?.className).not.toContain("bg-card")
		expect(container.querySelector('[data-slot="data-table-footer"]')).toBeNull()
	})

	it("cycles sorting ascending -> descending -> none and updates aria-sort and row order", () => {
		const { container } = render(
			<DataTable
				data={SAMPLE_LESSONS.slice(0, 3)}
				columns={LESSON_COLUMNS}
				getRowId={(row) => row.id}
				rowDataSlot="lesson-row"
				enablePagination={false}
			/>
		)

		const readTitles = () =>
			Array.from(container.querySelectorAll('[data-slot="lesson-row"]')).map(
				(rowEl) => rowEl.querySelector("td")?.textContent ?? ""
			)

		const titleHeader = screen.getByRole("columnheader", {
			name: "Lesson Title"
		})
		const sortButton = within(titleHeader).getByRole("button", {
			name: "Lesson Title"
		})
		const actionsHeader = screen.getByRole("columnheader", { name: "Actions" })

		expect(actionsHeader.getAttribute("aria-sort")).toBeNull()
		expect(titleHeader.getAttribute("aria-sort")).toBe("none")
		expect(readTitles()).toEqual([
			"Vectors in 2D",
			"Acids and Bases",
			"Newtonian Mechanics"
		])

		fireEvent.click(sortButton)
		expect(titleHeader.getAttribute("aria-sort")).toBe("ascending")
		expect(readTitles()).toEqual([
			"Acids and Bases",
			"Newtonian Mechanics",
			"Vectors in 2D"
		])

		fireEvent.click(sortButton)
		expect(titleHeader.getAttribute("aria-sort")).toBe("descending")
		expect(readTitles()).toEqual([
			"Vectors in 2D",
			"Newtonian Mechanics",
			"Acids and Bases"
		])

		fireEvent.click(sortButton)
		expect(titleHeader.getAttribute("aria-sort")).toBe("none")
		expect(readTitles()).toEqual([
			"Vectors in 2D",
			"Acids and Bases",
			"Newtonian Mechanics"
		])
	})

	it("filters rows via global search, shows plain empty state on zero matches, and clears cleanly", () => {
		const customCopy: DataTableCopy = {
			searchPlaceholder: "Find a lesson...",
			clearSearchLabel: "Reset search",
			noResultsTitle: "No matching lessons",
			noResultsDescription: "Adjust your search term."
		}

		const { container } = render(
			<DataTable
				data={SAMPLE_LESSONS}
				columns={LESSON_COLUMNS}
				searchable
				copy={customCopy}
				emptyState={<Empty variant="plain" title="No lessons created yet" />}
				getRowId={(row) => row.id}
				rowDataSlot="lesson-row"
				enablePagination={false}
			/>
		)

		const searchInput = container.querySelector<HTMLInputElement>(
			'[data-slot="data-table-search"]'
		)
		expect(searchInput).toBe(screen.getByPlaceholderText("Find a lesson..."))
		expect(searchInput?.getAttribute("data-variant")).toBe("outline")
		expect(searchInput?.classList.contains("elevate")).toBe(false)
		expect(searchInput?.className).not.toContain("elevate")
		expect(container.querySelectorAll('[data-slot="lesson-row"]')).toHaveLength(
			7
		)

		fireEvent.change(searchInput!, { target: { value: "Chemistry" } })
		const matchedRows = Array.from(
			container.querySelectorAll('[data-slot="lesson-row"]')
		).map((rowEl) => rowEl.querySelector("td")?.textContent ?? "")
		expect(matchedRows).toEqual(["Acids and Bases", "Chemical Equilibrium"])

		fireEvent.change(searchInput!, { target: { value: "Quantum Topology" } })
		expect(container.querySelectorAll('[data-slot="lesson-row"]')).toHaveLength(
			0
		)
		expect(screen.getByText("No matching lessons")).toBeTruthy()
		const emptyEl = container.querySelector('[data-slot="empty"]')
		expect(emptyEl?.getAttribute("data-variant")).toBe("plain")
		expect(emptyEl?.className).not.toContain("border-2")
		expect(emptyEl?.className).not.toContain("elevate")

		const clearButton = screen.getByRole("button", { name: "Reset search" })
		fireEvent.click(clearButton)
		expect(container.querySelectorAll('[data-slot="lesson-row"]')).toHaveLength(
			7
		)
	})

	it("slices pages, navigates next and previous, and changes page size via Select", async () => {
		const user = userEvent.setup()
		const { container } = render(
			<DataTable
				data={SAMPLE_LESSONS}
				columns={LESSON_COLUMNS}
				getRowId={(row) => row.id}
				rowDataSlot="lesson-row"
				defaultPageSize={3}
				pageSizeOptions={[3, 5, 10]}
				initialSorting={[{ id: "title", desc: false }]}
			/>
		)

		const readTitles = () =>
			Array.from(container.querySelectorAll('[data-slot="lesson-row"]')).map(
				(rowEl) => rowEl.querySelector("td")?.textContent ?? ""
			)

		expect(readTitles()).toEqual([
			"Acids and Bases",
			"Cell Mitosis",
			"Chemical Equilibrium"
		])
		expect(screen.getByText("Showing 1–3 of 7")).toBeTruthy()
		expect(screen.getByText("Page 1 of 3")).toBeTruthy()

		const prevButton = screen.getByRole("button", { name: "Previous" })
		const nextButton = screen.getByRole("button", { name: "Next" })
		expect(prevButton.hasAttribute("disabled")).toBe(true)
		expect(nextButton.hasAttribute("disabled")).toBe(false)

		fireEvent.click(nextButton)
		expect(readTitles()).toEqual([
			"Derivatives",
			"Electrostatics",
			"Newtonian Mechanics"
		])
		expect(screen.getByText("Showing 4–6 of 7")).toBeTruthy()
		expect(screen.getByText("Page 2 of 3")).toBeTruthy()
		expect(prevButton.hasAttribute("disabled")).toBe(false)

		fireEvent.click(nextButton)
		expect(readTitles()).toEqual(["Vectors in 2D"])
		expect(screen.getByText("Showing 7–7 of 7")).toBeTruthy()
		expect(screen.getByText("Page 3 of 3")).toBeTruthy()
		expect(nextButton.hasAttribute("disabled")).toBe(true)

		fireEvent.click(prevButton)
		expect(screen.getByText("Page 2 of 3")).toBeTruthy()

		const pageSizeTrigger = container.querySelector(
			'[data-slot="data-table-page-size"]'
		)
		expect(pageSizeTrigger).toBeTruthy()
		if (pageSizeTrigger !== null) {
			await user.click(pageSizeTrigger)
		}
		const optionFive = await screen.findByRole("option", { name: "5" })
		await user.click(optionFive)

		expect(readTitles()).toHaveLength(5)
		expect(screen.getByText("Showing 1–5 of 7")).toBeTruthy()
		expect(screen.getByText("Page 1 of 2")).toBeTruthy()
	})

	it("renders skeleton rows with loadingDataSlot inside the single-border shell when loading", () => {
		const { container } = render(
			<DataTable
				data={[]}
				columns={LESSON_COLUMNS}
				isLoading
				loadingRowCount={4}
				loadingDataSlot="admin-lessons-loading"
				toolbarFilters={<span data-slot="custom-filter">All subjects</span>}
				toolbarActions={<span data-slot="custom-action">New</span>}
			/>
		)

		const loadingBody = container.querySelector(
			'[data-slot="admin-lessons-loading"]'
		)
		expect(loadingBody).toBeTruthy()
		expect(loadingBody?.getAttribute("aria-busy")).toBe("true")
		expect(loadingBody?.querySelectorAll("tr")).toHaveLength(4)
		expect(
			loadingBody?.querySelectorAll('[data-slot="skeleton"]').length
		).toBe(4 * LESSON_COLUMNS.length)
		expect(container.querySelector('[data-slot="custom-filter"]')).toBeTruthy()
		expect(container.querySelector('[data-slot="custom-action"]')).toBeTruthy()
		expect(container.querySelector('[data-slot="data-table-footer"]')).toBeNull()
	})
})
