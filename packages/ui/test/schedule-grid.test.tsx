// @vitest-environment jsdom
import {
	groupSpecialDaysByDate,
	type IsoDateString,
	type ProjectedScheduleOccurrence,
	resolveSpecialDaysInRange,
	ScheduleEntryId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/core/agent"
import { checkDirection, checkServer, mount } from "@ui-sdk/core/testing"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
	computeScheduleGridWindow,
	ScheduleGrid,
	type ScheduleGridCopy,
	type ScheduleGridDayColumn,
	scheduleGridPrimitive
} from "../src/components/schedule-grid"

afterEach(() => {
	cleanup()
})

const DAYS: ReadonlyArray<ScheduleGridDayColumn> = [
	{
		date: "2026-11-23",
		weekdayShort: "T2",
		dayNumber: "23",
		accessibleLabel: "Monday 23 Nov",
		isToday: true
	},
	{
		date: "2026-11-24",
		weekdayShort: "T3",
		dayNumber: "24",
		accessibleLabel: "Tuesday 24 Nov"
	},
	{
		date: "2026-11-25",
		weekdayShort: "T4",
		dayNumber: "25",
		accessibleLabel: "Wednesday 25 Nov"
	}
]

const COPY: ScheduleGridCopy = {
	gridAriaLabel: "Student weekly timetable",
	eventRoleDescription: "schedule block",
	resizeStartLabel: "Resize start time",
	resizeEndLabel: "Resize end time",
	draftBlockLabel: "New block",
	recurringBadge: "Weekly",
	overrideBadge: "Adjusted"
}

const makeOccurrence = (
	overrides: Partial<ProjectedScheduleOccurrence> & {
		readonly occurrenceKey: string
		readonly title: string
		readonly date: IsoDateString
		readonly startMinute: number
		readonly endMinute: number
	}
): ProjectedScheduleOccurrence => ({
	sourceEntryId: ScheduleEntryId.makeUnsafe(overrides.occurrenceKey),
	isRecurring: false,
	isOverride: false,
	occurrenceDate: overrides.date,
	dayOfWeek: 1,
	category: "school_class",
	...overrides
})

function mockTrackGeometry(
	element: HTMLElement,
	left: number,
	width = 200,
	top = 0,
	height = 960
): void {
	Object.defineProperty(element, "getBoundingClientRect", {
		configurable: true,
		value: () => ({
			left,
			top,
			right: left + width,
			bottom: top + height,
			width,
			height,
			x: left,
			y: top,
			toJSON: () => ({})
		})
	})
}

function dispatchPointer(
	target: Element | Document | Window,
	type: "pointerdown" | "pointermove" | "pointerup",
	init: {
		readonly clientX: number
		readonly clientY: number
		readonly pointerId?: number
		readonly button?: number
	}
): void {
	const Ctor =
		typeof window.PointerEvent === "function"
			? window.PointerEvent
			: window.MouseEvent
	const event = new Ctor(type, {
		bubbles: true,
		cancelable: true,
		clientX: init.clientX,
		clientY: init.clientY,
		button: init.button ?? 0,
		buttons: type === "pointerup" ? 0 : 1,
		pointerId: init.pointerId ?? 1,
		isPrimary: true,
		pointerType: "mouse"
	})
	fireEvent(target, event)
}

describe("ScheduleGrid", () => {
	it("computes default 06:00-22:00 window and expands for earlier or later blocks", () => {
		const defaults = computeScheduleGridWindow([])
		expect(defaults.minMinute).toBe(360)
		expect(defaults.maxMinute).toBe(1320)
		expect(defaults.hours[0]).toBe(360)
		expect(defaults.hours[defaults.hours.length - 1]).toBe(1320)

		const expanded = computeScheduleGridWindow([
			{ startMinute: 315, endMinute: 420 },
			{ startMinute: 1290, endMinute: 1365 }
		])
		expect(expanded.minMinute).toBe(300)
		expect(expanded.maxMinute).toBe(1380)
	})

	it("splits overlapping spans side by side via stackSpans and collapses short blocks", () => {
		const occA = makeOccurrence({
			occurrenceKey: "occ-a",
			title: "Toán nâng cao",
			date: "2026-11-23",
			startMinute: 480,
			endMinute: 570,
			category: "school_class",
			teacherOrHost: "Thầy Minh",
			locationOrLink: "Phòng 302"
		})
		const occB = makeOccurrence({
			occurrenceKey: "occ-b",
			title: "Họp CLB Robotics",
			date: "2026-11-23",
			startMinute: 510,
			endMinute: 600,
			category: "meeting"
		})
		const occShort = makeOccurrence({
			occurrenceKey: "occ-short",
			title: "Kiểm tra 15 phút",
			date: "2026-11-24",
			startMinute: 600,
			endMinute: 645,
			category: "exam_deadline"
		})
		const occFull = makeOccurrence({
			occurrenceKey: "occ-full",
			title: "Học thêm Vật lí",
			date: "2026-11-24",
			startMinute: 1080,
			endMinute: 1170,
			category: "extra_class",
			teacherOrHost: "Cô Lan",
			locationOrLink: "Trung tâm A"
		})

		render(
			<ScheduleGrid
				days={DAYS}
				occurrences={[occA, occB, occShort, occFull]}
				viewMode="week"
				currentDate="2026-11-23"
				currentMinute={540}
				copy={COPY}
				onCreateRange={vi.fn()}
				onMoveOccurrence={vi.fn()}
				onResizeOccurrence={vi.fn()}
				onSelectOccurrence={vi.fn()}
			/>
		)

		const spanA = screen.getByRole("button", {
			name: "Toán nâng cao, Monday 23 Nov 08:00–09:30"
		})
		const spanB = screen.getByRole("button", {
			name: "Họp CLB Robotics, Monday 23 Nov 08:30–10:00"
		})
		const spanShort = screen.getByRole("button", {
			name: "Kiểm tra 15 phút, Tuesday 24 Nov 10:00–10:45"
		})
		const spanFull = screen.getByRole("button", {
			name: "Học thêm Vật lí, Tuesday 24 Nov 18:00–19:30"
		})

		expect(spanA.getAttribute("data-lanes")).toBe("2")
		expect(spanB.getAttribute("data-lanes")).toBe("2")
		expect(spanA.getAttribute("data-lane")).not.toBe(
			spanB.getAttribute("data-lane")
		)
		expect(spanA.style.width).toBe("50%")
		expect(spanB.style.width).toBe("50%")
		expect(spanA.hasAttribute("data-short")).toBe(true)
		expect(spanShort.hasAttribute("data-short")).toBe(true)
		expect(spanFull.hasAttribute("data-short")).toBe(false)
		expect(spanFull.textContent).toContain("Cô Lan · Trung tâm A")
		expect(
			document.querySelector('[data-slot="schedule-current-time-line"]')
		).not.toBeNull()
	})

	it("supports keyboard move, cross-day move, Shift resize, Delete, and Enter selection", () => {
		const onMove = vi.fn()
		const onResize = vi.fn()
		const onDelete = vi.fn()
		const onSelect = vi.fn()

		const occ = makeOccurrence({
			occurrenceKey: "occ-kb",
			title: "Hóa học",
			date: "2026-11-23",
			startMinute: 480,
			endMinute: 540,
			category: "school_class"
		})

		render(
			<ScheduleGrid
				days={DAYS}
				occurrences={[occ]}
				viewMode="week"
				copy={COPY}
				onCreateRange={vi.fn()}
				onMoveOccurrence={onMove}
				onResizeOccurrence={onResize}
				onDeleteOccurrence={onDelete}
				onSelectOccurrence={onSelect}
			/>
		)

		const span = screen.getByRole("button", {
			name: "Hóa học, Monday 23 Nov 08:00–09:00"
		})

		fireEvent.keyDown(span, { key: "ArrowDown" })
		expect(onMove).toHaveBeenCalledWith({
			occurrence: occ,
			targetDate: "2026-11-23",
			targetStartMinute: 495,
			targetEndMinute: 555
		})

		fireEvent.keyDown(span, { key: "ArrowRight" })
		expect(onMove).toHaveBeenCalledWith({
			occurrence: occ,
			targetDate: "2026-11-24",
			targetStartMinute: 480,
			targetEndMinute: 540
		})

		fireEvent.keyDown(span, { key: "ArrowDown", shiftKey: true })
		expect(onResize).toHaveBeenCalledWith({
			occurrence: occ,
			targetStartMinute: 480,
			targetEndMinute: 555
		})

		fireEvent.keyDown(span, { key: "Delete" })
		expect(onDelete).toHaveBeenCalledWith(occ)

		fireEvent.keyDown(span, { key: "Enter" })
		expect(onSelect).toHaveBeenCalledWith(occ)

		fireEvent.keyDown(span, { key: " " })
		expect(onSelect).toHaveBeenCalledTimes(2)
	})

	it("supports pointer drag-to-create on empty track, drag-to-move, and edge resize", async () => {
		const onCreate = vi.fn()
		const onMoveReact = vi.fn()
		const onResizeReact = vi.fn()
		const onSelect = vi.fn()

		const occ = makeOccurrence({
			occurrenceKey: "occ-ptr",
			title: "Tự học Giải tích",
			date: "2026-11-23",
			startMinute: 480,
			endMinute: 540,
			category: "study_block"
		})

		render(
			<ScheduleGrid
				days={DAYS}
				occurrences={[occ]}
				viewMode="week"
				copy={COPY}
				onCreateRange={onCreate}
				onMoveOccurrence={onMoveReact}
				onResizeOccurrence={onResizeReact}
				onSelectOccurrence={onSelect}
			/>
		)

		const trackMon = document.querySelector<HTMLElement>(
			'[data-slot="schedule-day-track"][data-date="2026-11-23"]'
		)
		const trackTue = document.querySelector<HTMLElement>(
			'[data-slot="schedule-day-track"][data-date="2026-11-24"]'
		)
		expect(trackMon).not.toBeNull()
		expect(trackTue).not.toBeNull()
		if (trackMon === null || trackTue === null) {
			return
		}
		const span = screen.getByRole("button", {
			name: "Tự học Giải tích, Monday 23 Nov 08:00–09:00"
		})
		const endEdge = span.querySelector<HTMLElement>('[data-span-edge="end"]')
		expect(endEdge).not.toBeNull()
		if (endEdge === null) {
			return
		}
		mockTrackGeometry(trackMon, 0, 200, 0, 960)
		mockTrackGeometry(trackTue, 200, 200, 0, 960)
		mockTrackGeometry(span, 0, 200, 120, 60)
		mockTrackGeometry(endEdge, 0, 200, 174, 6)

		const hitCandidates = [endEdge, span, trackTue, trackMon]
		const hitTest = (x: number, y: number): Element[] =>
			hitCandidates.filter((el) => {
				const rect = el.getBoundingClientRect()
				return (
					x >= rect.left &&
					x <= rect.right &&
					y >= rect.top &&
					y <= rect.bottom
				)
			})
		const prevElementFromPoint = document.elementFromPoint
		const prevElementsFromPoint = document.elementsFromPoint
		document.elementFromPoint = (x, y) => hitTest(x, y)[0] ?? null
		document.elementsFromPoint = (x, y) => hitTest(x, y)

		try {
			fireEvent.click(span)
			expect(onSelect).toHaveBeenCalledTimes(1)
			expect(onSelect).toHaveBeenLastCalledWith(occ)

			dispatchPointer(trackTue, "pointerdown", { clientX: 250, clientY: 240 })
			dispatchPointer(document, "pointermove", { clientX: 250, clientY: 260 })
			dispatchPointer(document, "pointermove", { clientX: 250, clientY: 330 })
			dispatchPointer(document, "pointerup", { clientX: 250, clientY: 330 })
			expect(onCreate).toHaveBeenCalledWith({
				date: "2026-11-24",
				startMinute: 600,
				endMinute: 690
			})

			dispatchPointer(span, "pointerdown", { clientX: 80, clientY: 140 })
			dispatchPointer(document, "pointermove", { clientX: 120, clientY: 160 })
			dispatchPointer(document, "pointermove", { clientX: 250, clientY: 200 })
			dispatchPointer(document, "pointerup", { clientX: 250, clientY: 200 })
			expect(onMoveReact).toHaveBeenCalledWith({
				occurrence: occ,
				targetDate: "2026-11-24",
				targetStartMinute: 540,
				targetEndMinute: 600
			})

			dispatchPointer(endEdge, "pointerdown", { clientX: 80, clientY: 177 })
			dispatchPointer(document, "pointermove", { clientX: 80, clientY: 192 })
			dispatchPointer(document, "pointermove", { clientX: 80, clientY: 207 })
			dispatchPointer(document, "pointerup", { clientX: 80, clientY: 207 })
			expect(onResizeReact).toHaveBeenCalledWith({
				occurrence: occ,
				targetStartMinute: 480,
				targetEndMinute: 570
			})

			fireEvent.click(span)
			expect(onSelect).toHaveBeenCalledTimes(1)
		} finally {
			document.elementFromPoint = prevElementFromPoint
			document.elementsFromPoint = prevElementsFromPoint
		}
	})

	it("passes @ui-sdk/core mount, checkServer, checkDirection, draft accessibility, Delete announcements, and React SSR cleanly", async () => {
		const options = {
			defaultSpans: [
				{
					id: "oneoff:ssr-1",
					track: "2026-11-24",
					start: 480,
					end: 540
				}
			],
			tracks: ["2026-11-23", "2026-11-24", "2026-11-25"],
			minMinute: 360,
			maxMinute: 1320,
			labelForSpan: (span: { readonly id: string; readonly track: string }) =>
				`Toán ${span.track}`,
			eventRoleDescription: "scheduled block",
			onDrawCommit: () => {},
			onMoveCommit: () => {},
			onResizeCommit: () => {},
			onDeleteCommit: () => {}
		}
		const markup = `<root><track value="2026-11-23"></track><track value="2026-11-24"><span value="oneoff:ssr-1">Toán</span></track><track value="2026-11-25"></track></root>`

		checkServer(scheduleGridPrimitive, options, markup)
		await checkDirection(scheduleGridPrimitive, options, markup)

		const view = mount(scheduleGridPrimitive, options, markup)
		try {
			await view.keys("Tab", "ArrowRight")
			expect(view.state.spans[0]?.track).toBe("2026-11-25")
			await view.keys("Delete")
			expect(view.state.spans).toHaveLength(0)
			expect(view.announced.some((msg) => msg.includes("Toán"))).toBe(true)
		} finally {
			view.unmount()
		}

		const draftView = mount(
			scheduleGridPrimitive,
			{
				...options,
				defaultSpans: [
					{
						id: "__schedule_draft__:1",
						track: "2026-11-23",
						start: 540,
						end: 600,
						isDraftCreate: true
					}
				]
			},
			`<root><track value="2026-11-23"><span value="__schedule_draft__:1">New</span></track></root>`
		)
		try {
			const draftEl = draftView.part("span", "__schedule_draft__:1")
			expect(draftEl?.getAttribute("role")).toBeNull()
			expect(draftEl?.getAttribute("tabindex")).toBeNull()
			expect(draftEl?.getAttribute("aria-hidden")).toBe("true")
		} finally {
			draftView.unmount()
		}

		const ssrHtml = renderToStaticMarkup(
			<ScheduleGrid
				days={DAYS}
				occurrences={[
					makeOccurrence({
						occurrenceKey: "oneoff:ssr-1",
						title: "Toán 12",
						date: "2026-11-23",
						startMinute: 480,
						endMinute: 540
					})
				]}
				viewMode="week"
				copy={COPY}
				onCreateRange={() => {}}
				onDeleteOccurrence={() => {}}
				onMoveOccurrence={() => {}}
				onResizeOccurrence={() => {}}
				onSelectOccurrence={() => {}}
			/>
		)
		expect(ssrHtml).toContain('data-slot="schedule-grid"')
		expect(ssrHtml).toContain("Toán 12")
		expect(ssrHtml).toContain('aria-roledescription="schedule block"')
	})

	it("avoids premature deletion announcements for recurring spans and exposes selectSpan via @ui-sdk/core/agent", async () => {
		const recurringDelete = vi.fn()
		const recurringView = mount(
			scheduleGridPrimitive,
			{
				spans: [
					{
						id: "recurring:rec-1:2026-11-23",
						track: "2026-11-23",
						start: 480,
						end: 540,
						isRecurring: true
					}
				],
				tracks: ["2026-11-23", "2026-11-24"],
				minMinute: 360,
				maxMinute: 1320,
				labelForSpan: () => "Vật lí tuần",
				eventRoleDescription: "schedule block",
				onDrawCommit: () => {},
				onMoveCommit: () => {},
				onResizeCommit: () => {},
				onDeleteCommit: recurringDelete
			},
			`<root><track value="2026-11-23"><span value="recurring:rec-1:2026-11-23">Vật lí tuần</span></track><track value="2026-11-24"></track></root>`
		)
		try {
			await recurringView.keys("Tab", "Delete")
			expect(recurringDelete).toHaveBeenCalledWith("recurring:rec-1:2026-11-23")
			expect(recurringView.announced).toHaveLength(0)
		} finally {
			recurringView.unmount()
		}

		const agent = createAgent()
		const onSelect = vi.fn()
		const occ = makeOccurrence({
			occurrenceKey: "oneoff:agent-1",
			title: "Giải tích 12",
			date: "2026-11-23",
			startMinute: 480,
			endMinute: 540
		})
		render(
			<ScheduleGrid
				days={DAYS}
				occurrences={[occ]}
				viewMode="week"
				copy={COPY}
				onCreateRange={vi.fn()}
				onMoveOccurrence={vi.fn()}
				onResizeOccurrence={vi.fn()}
				onSelectOccurrence={onSelect}
			/>
		)
		const gridEntry = agent
			.snapshot()
			.find((entry) => entry.component === "schedule-grid" && !entry.offPage)
		expect(gridEntry).toBeDefined()
		expect(gridEntry?.label).toBe("Student weekly timetable")
		expect(gridEntry?.actions).toContain("selectSpan")

		const actResult = await agent.act({
			steps: [
				{
					ref: "Student weekly timetable",
					action: "selectSpan",
					args: ["oneoff:agent-1"]
				}
			]
		})
		expect(actResult.ok).toBe(true)
		expect(onSelect).toHaveBeenCalledWith(occ)
	})

	it("stretches hour gutter and day tracks with max(100%, totalHeightPx) and renders all-day special-days row only when visible days match", () => {
		const view = render(
			<ScheduleGrid
				days={DAYS}
				occurrences={[]}
				viewMode="week"
				copy={COPY}
				onCreateRange={vi.fn()}
				onMoveOccurrence={vi.fn()}
				onResizeOccurrence={vi.fn()}
				onSelectOccurrence={vi.fn()}
			/>
		)

		const gutter = document.querySelector<HTMLElement>(
			'[data-slot="schedule-hour-gutter"]'
		)
		const tracks = document.querySelectorAll<HTMLElement>(
			'[data-slot="schedule-day-track"]'
		)
		expect(gutter?.style.height).toBe("max(100%, 832px)")
		expect(tracks).toHaveLength(DAYS.length)
		for (const track of tracks) {
			expect(track.style.height).toBe("max(100%, 832px)")
		}
		expect(
			document.querySelector('[data-slot="schedule-all-day-row"]')
		).toBeNull()

		const nonVisibleSpecials = groupSpecialDaysByDate(
			resolveSpecialDaysInRange({
				startDate: "2026-11-20",
				dayCount: 1,
				showVietnamHolidays: true,
				showBirthdays: false
			})
		)
		view.rerender(
			<ScheduleGrid
				days={DAYS}
				occurrences={[]}
				specialDaysByDate={nonVisibleSpecials}
				locale="vi"
				viewMode="week"
				copy={COPY}
				onCreateRange={vi.fn()}
				onMoveOccurrence={vi.fn()}
				onResizeOccurrence={vi.fn()}
				onSelectOccurrence={vi.fn()}
			/>
		)
		expect(
			document.querySelector('[data-slot="schedule-all-day-row"]')
		).toBeNull()

		const holidayWeekDays: ReadonlyArray<ScheduleGridDayColumn> = [
			{
				date: "2026-11-20",
				weekdayShort: "T6",
				dayNumber: "20",
				accessibleLabel: "Friday 20 Nov"
			},
			{
				date: "2026-11-21",
				weekdayShort: "T7",
				dayNumber: "21",
				accessibleLabel: "Saturday 21 Nov"
			}
		]
		const visibleSpecials = groupSpecialDaysByDate(
			resolveSpecialDaysInRange({
				startDate: "2026-11-20",
				dayCount: 2,
				showVietnamHolidays: true,
				showBirthdays: true,
				userBirthDate: "2009-11-21",
				userDisplayName: "An"
			})
		)

		view.rerender(
			<ScheduleGrid
				days={holidayWeekDays}
				occurrences={[]}
				specialDaysByDate={visibleSpecials}
				locale="vi"
				viewMode="week"
				copy={COPY}
				onCreateRange={vi.fn()}
				onMoveOccurrence={vi.fn()}
				onResizeOccurrence={vi.fn()}
				onSelectOccurrence={vi.fn()}
			/>
		)

		const allDayRow = document.querySelector(
			'[data-slot="schedule-all-day-row"]'
		)
		expect(allDayRow).not.toBeNull()

		const pills = document.querySelectorAll<HTMLElement>(
			'[data-slot="schedule-special-day-pill"]'
		)
		expect(pills).toHaveLength(2)

		const teachersDayPill = document.querySelector<HTMLElement>(
			'[data-slot="schedule-special-day-pill"][data-special-day-kind="student_milestone"]'
		)
		expect(teachersDayPill?.textContent).toContain("20/11")
		expect(teachersDayPill?.className).toContain("bg-success")
		expect(teachersDayPill?.className).toContain("text-success-foreground")

		const birthdayPill = document.querySelector<HTMLElement>(
			'[data-slot="schedule-special-day-pill"][data-special-day-kind="birthday"]'
		)
		expect(birthdayPill?.textContent).toContain("Sinh nhật của An")
		expect(birthdayPill?.className).toContain("bg-warning")
		expect(birthdayPill?.className).toContain("text-warning-foreground")

		view.rerender(
			<ScheduleGrid
				days={holidayWeekDays}
				occurrences={[]}
				specialDaysByDate={visibleSpecials}
				locale="en"
				viewMode="week"
				copy={COPY}
				onCreateRange={vi.fn()}
				onMoveOccurrence={vi.fn()}
				onResizeOccurrence={vi.fn()}
				onSelectOccurrence={vi.fn()}
			/>
		)
		const englishTeachersPill = document.querySelector<HTMLElement>(
			'[data-slot="schedule-special-day-pill"][data-special-day-kind="student_milestone"]'
		)
		expect(englishTeachersPill?.textContent).toBe("Vietnamese Teachers' Day")
	})

	it("does not mutate createSpans state or emit delete announcements on Delete/Backspace when onDeleteOccurrence is undefined", async () => {
		const occ = makeOccurrence({
			occurrenceKey: "oneoff:no-delete",
			title: "Văn học",
			date: "2026-11-23",
			startMinute: 480,
			endMinute: 540
		})

		render(
			<ScheduleGrid
				days={DAYS}
				occurrences={[occ]}
				viewMode="week"
				copy={COPY}
				onCreateRange={vi.fn()}
				onMoveOccurrence={vi.fn()}
				onResizeOccurrence={vi.fn()}
				onSelectOccurrence={vi.fn()}
			/>
		)

		const span = screen.getByRole("button", {
			name: "Văn học, Monday 23 Nov 08:00–09:00"
		})
		fireEvent.keyDown(span, { key: "Delete" })
		fireEvent.keyDown(span, { key: "Backspace" })
		expect(
			screen.getByRole("button", {
				name: "Văn học, Monday 23 Nov 08:00–09:00"
			})
		).toBeTruthy()

		const primView = mount(
			scheduleGridPrimitive,
			{
				defaultSpans: [
					{
						id: "oneoff:no-delete",
						track: "2026-11-23",
						start: 480,
						end: 540
					}
				],
				tracks: ["2026-11-23"],
				minMinute: 360,
				maxMinute: 1320,
				labelForSpan: () => "Văn học",
				eventRoleDescription: "schedule block",
				onDrawCommit: () => {},
				onMoveCommit: () => {},
				onResizeCommit: () => {}
			},
			`<root><track value="2026-11-23"><span value="oneoff:no-delete">Văn học</span></track></root>`
		)
		try {
			await primView.keys("Tab", "Delete", "Backspace")
			expect(primView.state.spans).toHaveLength(1)
			expect(primView.announced).toHaveLength(0)
		} finally {
			primView.unmount()
		}
	})
})
