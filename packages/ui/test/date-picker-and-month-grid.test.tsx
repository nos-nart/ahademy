// @vitest-environment jsdom
import {
	getMonthGridRange,
	groupSpecialDaysByDate,
	type IsoDateString,
	type ProjectedScheduleOccurrence,
	resolveSpecialDaysInRange,
	ScheduleEntryId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
	Calendar,
	DatePicker,
	DateRangePicker,
	Dialog,
	Field,
	PortalProvider,
	ScheduleMonthGrid,
	type ScheduleMonthGridCopy
} from "../src"

afterEach(() => {
	cleanup()
})

const MONTH_COPY: ScheduleMonthGridCopy = {
	gridAriaLabel: "Monthly study timetable",
	moreEventsFormat: (count) => `+${count} more`,
	createOnDateAria: (dateLabel) => `Add schedule block on ${dateLabel}`,
	openDayAria: (dateLabel) => `Open day view for ${dateLabel}`
}

const WEEKDAY_HEADERS_VI = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]

function makeOccurrence(
	overrides: Partial<ProjectedScheduleOccurrence> & {
		readonly occurrenceKey: string
		readonly title: string
		readonly date: IsoDateString
		readonly startMinute: number
		readonly endMinute: number
	}
): ProjectedScheduleOccurrence {
	return {
		sourceEntryId: ScheduleEntryId.makeUnsafe(overrides.occurrenceKey),
		isRecurring: false,
		isOverride: false,
		occurrenceDate: overrides.date,
		dayOfWeek: 1,
		category: "school_class",
		...overrides
	}
}

describe("DatePicker & Calendar upgrades", () => {
	it("renders localized display date, forwards fixedWeeks & weekStartsOn, puts dataSlot on trigger, uses z-[60] positioner, and keeps Clear outside trigger", () => {
		const onChange = vi.fn()
		render(
			<DatePicker
				value={new Date(2026, 10, 20)}
				onChange={onChange}
				locale="vi-VN"
				formatDisplayDate={(date) =>
					`${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`
				}
				weekStartsOn={1}
				fixedWeeks
				ariaLabel="Ngày học"
				clearLabel="Xóa ngày"
				dataSlot="schedule-entry-date-picker"
			/>
		)

		const trigger = document.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-entry-date-picker"]'
		)
		expect(trigger).not.toBeNull()
		expect(trigger?.tagName).toBe("BUTTON")
		expect(trigger?.getAttribute("aria-label")).toBe("Ngày học")
		expect(trigger?.textContent).toContain("20/11/2026")

		const clearButton = screen.getByRole("button", { name: "Xóa ngày" })
		expect(trigger?.contains(clearButton)).toBe(false)

		fireEvent.click(clearButton)
		expect(onChange).toHaveBeenCalledWith(undefined)

		if (trigger !== null) {
			fireEvent.click(trigger)
		}

		const positioner = document.querySelector<HTMLElement>(
			'[data-slot="popover-positioner"]'
		)
		expect(positioner).not.toBeNull()
		expect(positioner?.className).toContain("z-[60]")

		const popup = document.querySelector<HTMLElement>(
			'[data-slot="popover-popup"]'
		)
		expect(popup?.className).toContain("bg-popover")
		expect(popup?.className).toContain("elevate")
		expect(popup?.className).not.toContain("elevate-muted")

		const weekRows = document.querySelectorAll(
			'[data-slot="calendar"] tbody tr'
		)
		expect(weekRows).toHaveLength(6)

		const firstWeekday = document.querySelector(
			'[data-slot="calendar"] thead th'
		)
		expect(firstWeekday?.getAttribute("aria-label")?.toLowerCase()).toContain(
			"mon"
		)
	})

	it("supports w-full overrides on Calendar via className and classNames while preserving default w-fit", () => {
		const defaultView = render(
			<Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} />
		)
		const defaultRoot = defaultView.container.querySelector<HTMLElement>(
			'[data-slot="calendar"]'
		)
		expect(defaultRoot?.className).toContain("w-fit")
		expect(defaultRoot?.className).not.toContain("w-full")

		defaultView.unmount()

		const fullWidthView = render(
			<Calendar
				mode="single"
				defaultMonth={new Date(2026, 10, 1)}
				fixedWeeks
				className="w-full"
			/>
		)
		const fullRoot = fullWidthView.container.querySelector<HTMLElement>(
			'[data-slot="calendar"]'
		)
		expect(fullRoot?.className).toContain("w-full")
		expect(fullRoot?.className).not.toContain("w-fit")

		const table = fullWidthView.container.querySelector("table")
		expect(table?.className).toContain("w-full")
		expect(
			fullWidthView.container.querySelectorAll('[data-slot="calendar"] tbody tr')
		).toHaveLength(6)

		fullWidthView.unmount()

		const classNamesView = render(
			<Calendar
				mode="single"
				defaultMonth={new Date(2026, 10, 1)}
				classNames={{ root: "w-full", week: "mt-1" }}
			/>
		)
		const overrideRoot = classNamesView.container.querySelector<HTMLElement>(
			'[data-slot="calendar"]'
		)
		expect(overrideRoot?.className).toContain("w-full")
		expect(overrideRoot?.className).not.toContain("w-fit")
		const firstWeekRow = classNamesView.container.querySelector("tbody tr")
		expect(firstWeekRow?.className).toContain("flex")
		expect(firstWeekRow?.className).toContain("mt-1")
	})

	it("renders month and year Select comboboxes by default in DatePicker and jumps directly to any birth year", () => {
		const onChange = vi.fn()
		render(
			<DatePicker
				onChange={onChange}
				defaultMonth={new Date(2026, 10, 1)}
				startMonth={new Date(1950, 0)}
				endMonth={new Date(2026, 11)}
				reverseYears
				ariaLabel="Ngày sinh"
				dataSlot="birthday-dropdown-picker"
				labels={{
					labelMonthDropdown: () => "Chọn tháng",
					labelYearDropdown: () => "Chọn năm"
				}}
			/>
		)

		const trigger = document.querySelector<HTMLButtonElement>(
			'[data-slot="birthday-dropdown-picker"]'
		)
		expect(trigger).not.toBeNull()
		if (trigger !== null) {
			fireEvent.click(trigger)
		}

		expect(document.querySelectorAll("select")).toHaveLength(0)

		const monthCombobox = screen.getByRole("combobox", { name: "Chọn tháng" })
		const yearCombobox = screen.getByRole("combobox", { name: "Chọn năm" })

		fireEvent.click(yearCombobox)
		const yearPopup = document.querySelector<HTMLElement>(
			'[data-slot="calendar-dropdown-popup"]'
		)
		expect(yearPopup).not.toBeNull()
		const yearOptions = Array.from(
			yearPopup?.querySelectorAll<HTMLElement>('[role="option"]') ?? []
		)
		expect(yearOptions[0]?.textContent?.trim()).toBe("2026")
		expect(yearOptions[yearOptions.length - 1]?.textContent?.trim()).toBe("1950")

		const option2009 = yearOptions.find(
			(option) => option.textContent?.trim() === "2009"
		)
		expect(option2009).toBeDefined()
		if (option2009 !== undefined) {
			fireEvent.pointerDown(option2009)
			fireEvent.click(option2009)
		}

		expect(document.querySelector('[data-slot="popover-popup"]')).not.toBeNull()
		expect(yearCombobox.textContent?.trim()).toBe("2009")

		fireEvent.click(monthCombobox)
		const monthPopup = document.querySelector<HTMLElement>(
			'[data-slot="calendar-dropdown-popup"][data-open]'
		)
		expect(monthPopup).not.toBeNull()
		const monthOptions = Array.from(
			monthPopup?.querySelectorAll<HTMLElement>('[role="option"]') ?? []
		)
		const expectedMayLabel = new Date(2009, 4, 1).toLocaleString("default", {
			month: "short"
		})
		const mayOption = monthOptions[4]
		expect(mayOption?.textContent?.trim()).toBe(expectedMayLabel)
		if (mayOption !== undefined) {
			fireEvent.pointerDown(mayOption)
			fireEvent.click(mayOption)
		}

		expect(document.querySelector('[data-slot="popover-popup"]')).not.toBeNull()
		expect(monthCombobox.textContent?.trim()).toBe(expectedMayLabel)

		const day15Button = Array.from(
			document.querySelectorAll<HTMLButtonElement>(
				'[data-slot="calendar"] tbody button[data-day]'
			)
		).find(
			(btn) =>
				btn.textContent?.trim() === "15" &&
				btn.getAttribute("data-outside") !== "true"
		)
		expect(day15Button).toBeDefined()
		if (day15Button !== undefined) {
			fireEvent.click(day15Button)
		}

		expect(onChange).toHaveBeenCalledTimes(1)
		const pickedDate = onChange.mock.calls[0]?.[0] as Date | undefined
		expect(pickedDate?.getFullYear()).toBe(2009)
		expect(pickedDate?.getMonth()).toBe(4)
		expect(pickedDate?.getDate()).toBe(15)
	})

	it("layers Escape across Select -> DatePicker -> Dialog and isolates dropdown labels from enclosing Field.Root", async () => {
		const user = userEvent.setup()
		render(
			<Dialog defaultOpen>
				<Dialog.Content>
					<Dialog.Title>Lịch thi</Dialog.Title>
					<Field.Root>
						<Field.Label>Ngày thi dự kiến</Field.Label>
						<DatePicker
							defaultMonth={new Date(2026, 10, 1)}
							startMonth={new Date(2020, 0)}
							endMonth={new Date(2030, 11)}
							ariaLabel="Ngày thi"
							dataSlot="dialog-field-date-picker"
							labels={{
								labelMonthDropdown: () => "Chọn tháng",
								labelYearDropdown: () => "Chọn năm"
							}}
						/>
					</Field.Root>
				</Dialog.Content>
			</Dialog>
		)

		expect(screen.getByRole("dialog", { name: "Lịch thi" })).not.toBeNull()

		const pickerTrigger = document.querySelector<HTMLButtonElement>(
			'[data-slot="dialog-field-date-picker"]'
		)
		expect(pickerTrigger).not.toBeNull()
		if (pickerTrigger !== null) {
			await user.click(pickerTrigger)
		}

		expect(document.querySelector('[data-slot="popover-popup"]')).not.toBeNull()
		expect(screen.getByRole("combobox", { name: "Chọn tháng" })).not.toBeNull()
		const yearCombobox = screen.getByRole("combobox", { name: "Chọn năm" })

		await user.click(yearCombobox)
		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="calendar-dropdown-popup"][data-open]')
			).not.toBeNull()
		})

		// Dispatch a standard KeyboardEvent; userEvent.keyboard defines non-enumerable own `key`, which @tanstack/redact omits.
		fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" })
		expect(
			document.querySelector('[data-slot="calendar-dropdown-popup"][data-open]')
		).toBeNull()
		expect(
			document.querySelector('[data-slot="popover-popup"][data-open]')
		).not.toBeNull()
		expect(
			screen.getByRole("dialog", { name: "Lịch thi" }).hasAttribute("data-open")
		).toBe(true)

		await waitFor(() => {
			expect(
				document
					.querySelector('[data-slot="popover-popup"][data-open]')
					?.contains(document.activeElement)
			).toBe(true)
		})

		fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" })
		expect(
			document.querySelector('[data-slot="popover-popup"][data-open]')
		).toBeNull()
		await waitFor(() => {
			expect(document.querySelector('[data-slot="popover-popup"]')).toBeNull()
		})
		expect(
			screen.getByRole("dialog", { name: "Lịch thi" }).hasAttribute("data-open")
		).toBe(true)
	})

	it("marks out-of-range month options as disabled and ignores clicks on them", () => {
		const onMonthChange = vi.fn<(month: Date) => void>()
		render(
			<Calendar
				mode="single"
				captionLayout="dropdown"
				defaultMonth={new Date(2026, 5, 1)}
				startMonth={new Date(2026, 3, 1)}
				endMonth={new Date(2026, 7, 31)}
				onMonthChange={onMonthChange}
				labels={{
					labelMonthDropdown: () => "Chọn tháng",
					labelYearDropdown: () => "Chọn năm"
				}}
			/>
		)

		const monthCombobox = screen.getByRole("combobox", { name: "Chọn tháng" })
		const initialLabel = monthCombobox.textContent?.trim()

		fireEvent.click(monthCombobox)
		const popup = document.querySelector<HTMLElement>(
			'[data-slot="calendar-dropdown-popup"]'
		)
		expect(popup).not.toBeNull()

		const options = Array.from(
			popup?.querySelectorAll<HTMLElement>('[role="option"]') ?? []
		)
		const disabledJanOption = options[0]
		expect(disabledJanOption).toBeDefined()
		expect(disabledJanOption?.getAttribute("aria-disabled")).toBe("true")
		expect(disabledJanOption?.hasAttribute("data-disabled")).toBe(true)

		if (disabledJanOption !== undefined) {
			fireEvent.pointerDown(disabledJanOption)
			fireEvent.click(disabledJanOption)
		}

		expect(onMonthChange).not.toHaveBeenCalled()
		expect(monthCombobox.textContent?.trim()).toBe(initialLabel)

		const enabledJulOption = options[6]
		expect(enabledJulOption).toBeDefined()
		expect(enabledJulOption?.getAttribute("aria-disabled")).not.toBe("true")
		if (enabledJulOption !== undefined) {
			fireEvent.pointerDown(enabledJulOption)
			fireEvent.click(enabledJulOption)
		}

		expect(onMonthChange).toHaveBeenCalledTimes(1)
		const navigatedMonth = onMonthChange.mock.calls[0]?.[0]
		expect(navigatedMonth?.getFullYear()).toBe(2026)
		expect(navigatedMonth?.getMonth()).toBe(6)
	})

	it("updates the targeted month panel in DateRangePicker with numberOfMonths={2}", () => {
		render(
			<DateRangePicker
				numberOfMonths={2}
				startMonth={new Date(2024, 0)}
				endMonth={new Date(2028, 11)}
				placeholder="Chọn khoảng ngày"
				value={{
					from: new Date(2026, 10, 10),
					to: new Date(2026, 10, 15)
				}}
			/>
		)

		const trigger = screen.getByRole("button", { name: /Nov 10, 2026/i })
		fireEvent.click(trigger)

		const popup = document.querySelector<HTMLElement>(
			'[data-slot="popover-popup"]'
		)
		expect(popup).not.toBeNull()
		expect(popup?.querySelector("select")).toBeNull()

		const comboboxes = Array.from(
			popup?.querySelectorAll<HTMLElement>('[role="combobox"]') ?? []
		)
		expect(comboboxes).toHaveLength(4)

		const secondPanelYearCombobox = comboboxes[3]
		expect(secondPanelYearCombobox).toBeDefined()
		if (secondPanelYearCombobox !== undefined) {
			fireEvent.click(secondPanelYearCombobox)
		}

		const yearPopup = document.querySelector<HTMLElement>(
			'[data-slot="calendar-dropdown-popup"]'
		)
		expect(yearPopup).not.toBeNull()
		const option2025 = Array.from(
			yearPopup?.querySelectorAll<HTMLElement>('[role="option"]') ?? []
		).find((option) => option.textContent?.trim() === "2025")
		expect(option2025).toBeDefined()
		if (option2025 !== undefined) {
			fireEvent.pointerDown(option2025)
			fireEvent.click(option2025)
		}

		const updatedComboboxes = Array.from(
			popup?.querySelectorAll<HTMLElement>('[role="combobox"]') ?? []
		)
		expect(updatedComboboxes[1]?.textContent?.trim()).toBe("2025")
		expect(updatedComboboxes[3]?.textContent?.trim()).toBe("2025")
	})

	it.each([
		{ label: "default body portal", useCustomPortal: false },
		{ label: "PortalProvider container", useCustomPortal: true }
	])(
		"keeps DatePicker open after macrotask when selecting year and month via Select in $label, then closes on day click or outside press",
		async ({ useCustomPortal }) => {
			const onChange = vi.fn<(date: Date | undefined) => void>()
			const customRoot = useCustomPortal ? document.createElement("div") : null
			if (customRoot !== null) {
				document.body.append(customRoot)
			}

			try {
				const picker = (
					<DatePicker
						onChange={onChange}
						defaultMonth={new Date(2026, 10, 1)}
						startMonth={new Date(1950, 0)}
						endMonth={new Date(2026, 11)}
						reverseYears
						ariaLabel="Ngày sinh"
						dataSlot="real-timing-date-picker"
						labels={{
							labelMonthDropdown: () => "Chọn tháng",
							labelYearDropdown: () => "Chọn năm"
						}}
					/>
				)

				render(
					<div>
						<button type="button">Outside target</button>
						{customRoot !== null ? (
							<PortalProvider container={customRoot}>{picker}</PortalProvider>
						) : (
							picker
						)}
					</div>
				)

				const trigger = document.querySelector<HTMLButtonElement>(
					'[data-slot="real-timing-date-picker"]'
				)
				expect(trigger).not.toBeNull()
				if (trigger !== null) {
					fireEvent.click(trigger)
				}

				const openPopover = document.querySelector<HTMLElement>(
					'[data-slot="popover-popup"][data-open]'
				)
				expect(openPopover).not.toBeNull()
				if (customRoot !== null) {
					expect(customRoot.contains(openPopover)).toBe(true)
				}

				const monthCombobox = screen.getByRole("combobox", { name: "Chọn tháng" })
				const yearCombobox = screen.getByRole("combobox", { name: "Chọn năm" })

				fireEvent.click(yearCombobox)
				await new Promise((resolve) => setTimeout(resolve, 10))

				const yearPopup = document.querySelector<HTMLElement>(
					'[data-slot="calendar-dropdown-popup"][data-open]'
				)
				expect(yearPopup).not.toBeNull()
				if (customRoot !== null) {
					expect(customRoot.contains(yearPopup)).toBe(true)
				}
				const option2009 = Array.from(
					yearPopup?.querySelectorAll<HTMLElement>('[role="option"]') ?? []
				).find((option) => option.textContent?.trim() === "2009")
				const option2009Text = option2009?.firstElementChild ?? null
				expect(option2009Text).not.toBeNull()
				if (option2009Text !== null) {
					fireEvent.pointerDown(option2009Text, { button: 0 })
					fireEvent.click(option2009Text)
				}

				expect(
					document.querySelector('[data-slot="popover-popup"][data-open]')
				).not.toBeNull()
				expect(yearCombobox.textContent?.trim()).toBe("2009")

				fireEvent.click(monthCombobox)
				await new Promise((resolve) => setTimeout(resolve, 10))

				const monthPopup = document.querySelector<HTMLElement>(
					'[data-slot="calendar-dropdown-popup"][data-open]'
				)
				expect(monthPopup).not.toBeNull()
				const expectedMayLabel = new Date(2009, 4, 1).toLocaleString("default", {
					month: "short"
				})
				const mayOption = Array.from(
					monthPopup?.querySelectorAll<HTMLElement>('[role="option"]') ?? []
				)[4]
				expect(mayOption?.textContent?.trim()).toBe(expectedMayLabel)
				const mayOptionText = mayOption?.firstElementChild ?? null
				expect(mayOptionText).not.toBeNull()
				if (mayOptionText !== null) {
					fireEvent.pointerDown(mayOptionText, { button: 0 })
					fireEvent.click(mayOptionText)
				}

				expect(
					document.querySelector('[data-slot="popover-popup"][data-open]')
				).not.toBeNull()
				expect(monthCombobox.textContent?.trim()).toBe(expectedMayLabel)

				const day15Button = Array.from(
					document.querySelectorAll<HTMLButtonElement>(
						'[data-slot="calendar"] tbody button[data-day]'
					)
				).find(
					(btn) =>
						btn.textContent?.trim() === "15" &&
						btn.getAttribute("data-outside") !== "true"
				)
				expect(day15Button).toBeDefined()
				if (day15Button !== undefined) {
					fireEvent.click(day15Button)
				}

				expect(onChange).toHaveBeenCalledTimes(1)
				const pickedDate = onChange.mock.calls[0]?.[0]
				expect(pickedDate).toBeInstanceOf(Date)
				expect(pickedDate?.getFullYear()).toBe(2009)
				expect(pickedDate?.getMonth()).toBe(4)
				expect(pickedDate?.getDate()).toBe(15)
				await waitFor(() => {
					expect(
						document.querySelector('[data-slot="popover-popup"]')
					).toBeNull()
				})

				if (trigger !== null) {
					fireEvent.click(trigger)
				}
				expect(
					document.querySelector('[data-slot="popover-popup"][data-open]')
				).not.toBeNull()

				await new Promise((resolve) => setTimeout(resolve, 10))
				const outsideButton = screen.getByRole("button", {
					name: "Outside target"
				})
				fireEvent.pointerDown(outsideButton, { button: 0 })
				fireEvent.click(outsideButton)

				await waitFor(() => {
					expect(
						document.querySelector('[data-slot="popover-popup"]')
					).toBeNull()
				})
			} finally {
				cleanup()
				customRoot?.remove()
			}
		}
	)
})

describe("ScheduleMonthGrid", () => {
	it("renders 42 cells across 6 rows, Vietnamese holiday and birthday pills, event limits, +N overflow, and isolated click handlers", () => {
		const monthRange = getMonthGridRange("2026-11-20", true)
		expect(monthRange.dates).toHaveLength(42)

		const specialDaysByDate = groupSpecialDaysByDate(
			resolveSpecialDaysInRange({
				startDate: monthRange.startDate,
				dayCount: monthRange.dayCount,
				showVietnamHolidays: true,
				showBirthdays: true,
				userBirthDate: "2008-11-25",
				userDisplayName: "Minh"
			})
		)

		const occOnSpecialDay = [
			makeOccurrence({
				occurrenceKey: "nov20-1",
				title: "Lễ tri ân thầy cô",
				date: "2026-11-20",
				startMinute: 450,
				endMinute: 540,
				category: "meeting"
			}),
			makeOccurrence({
				occurrenceKey: "nov20-2",
				title: "Toán 12",
				date: "2026-11-20",
				startMinute: 600,
				endMinute: 690,
				category: "school_class"
			}),
			makeOccurrence({
				occurrenceKey: "nov20-3",
				title: "Ôn đề Vật lí",
				date: "2026-11-20",
				startMinute: 900,
				endMinute: 990,
				category: "study_block"
			})
		]

		const occOnRegularDay = [
			makeOccurrence({
				occurrenceKey: "nov18-1",
				title: "Hóa học",
				date: "2026-11-18",
				startMinute: 480,
				endMinute: 540,
				category: "school_class"
			}),
			makeOccurrence({
				occurrenceKey: "nov18-2",
				title: "Học thêm Toán",
				date: "2026-11-18",
				startMinute: 600,
				endMinute: 690,
				category: "extra_class"
			}),
			makeOccurrence({
				occurrenceKey: "nov18-3",
				title: "Kiểm tra giữa kỳ",
				date: "2026-11-18",
				startMinute: 840,
				endMinute: 930,
				category: "exam_deadline"
			}),
			makeOccurrence({
				occurrenceKey: "nov18-4",
				title: "CLB Tin học",
				date: "2026-11-18",
				startMinute: 1020,
				endMinute: 1110,
				category: "meeting"
			})
		]

		const onSelectDate = vi.fn()
		const onCreateOnDate = vi.fn()
		const onSelectOccurrence = vi.fn()

		render(
			<ScheduleMonthGrid
				monthYear={monthRange.monthYear}
				monthIndex={monthRange.monthIndex}
				dates={monthRange.dates}
				weekdayHeaders={WEEKDAY_HEADERS_VI}
				occurrences={[...occOnSpecialDay, ...occOnRegularDay]}
				specialDaysByDate={specialDaysByDate}
				todayIsoDate="2026-11-20"
				selectedDate="2026-11-18"
				locale="vi"
				copy={MONTH_COPY}
				onSelectDate={onSelectDate}
				onCreateOnDate={onCreateOnDate}
				onSelectOccurrence={onSelectOccurrence}
			/>
		)

		const cells = document.querySelectorAll<HTMLElement>(
			'[data-slot="schedule-month-cell"]'
		)
		expect(cells).toHaveLength(42)

		const body = document.querySelector<HTMLElement>(
			'[data-slot="schedule-month-body"]'
		)
		expect(body?.className).toContain("grid-rows-6")

		const dec1Cell = document.querySelector<HTMLElement>(
			'[data-slot="schedule-month-cell"][data-date="2026-12-01"]'
		)
		expect(dec1Cell?.getAttribute("data-outside-month")).toBe("true")
		const dec1DayBtn = dec1Cell?.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-month-day-btn"]'
		)
		expect(dec1DayBtn?.querySelector(".sm\\:hidden")?.textContent).toBe("1/12")
		expect(dec1DayBtn?.querySelector(".hidden.sm\\:inline")?.textContent).toBe(
			"1 thg 12"
		)

		const nov20Cell = document.querySelector<HTMLElement>(
			'[data-slot="schedule-month-cell"][data-date="2026-11-20"]'
		)
		expect(nov20Cell?.getAttribute("data-today")).toBe("true")
		const nov20DayBtn = nov20Cell?.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-month-day-btn"]'
		)
		expect(nov20DayBtn?.className).toContain("bg-primary")
		expect(nov20DayBtn?.className).toContain("text-primary-foreground")

		const nov20HolidayPill = nov20Cell?.querySelector<HTMLElement>(
			'[data-slot="schedule-special-day-pill"][data-special-day-kind="student_milestone"]'
		)
		expect(nov20HolidayPill?.textContent).toContain("20/11")
		expect(nov20HolidayPill?.className).toContain("bg-success")
		expect(nov20HolidayPill?.className).toContain("text-success-foreground")

		const nov20VisibleEvents = nov20Cell?.querySelectorAll(
			'[data-slot="schedule-month-event-btn"]'
		)
		expect(nov20VisibleEvents).toHaveLength(2)
		const nov20MoreBtn = nov20Cell?.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-month-more-btn"]'
		)
		expect(nov20MoreBtn?.textContent).toBe("+1 more")

		const nov25Cell = document.querySelector<HTMLElement>(
			'[data-slot="schedule-month-cell"][data-date="2026-11-25"]'
		)
		const birthdayPill = nov25Cell?.querySelector<HTMLElement>(
			'[data-slot="schedule-special-day-pill"][data-special-day-kind="birthday"]'
		)
		expect(birthdayPill?.textContent).toContain("Sinh nhật của Minh")
		expect(birthdayPill?.className).toContain("bg-warning")
		expect(birthdayPill?.className).toContain("text-warning-foreground")

		const nov18Cell = document.querySelector<HTMLElement>(
			'[data-slot="schedule-month-cell"][data-date="2026-11-18"]'
		)
		expect(nov18Cell?.getAttribute("data-selected")).toBe("true")
		const nov18VisibleEvents = nov18Cell?.querySelectorAll<HTMLButtonElement>(
			'[data-slot="schedule-month-event-btn"]'
		)
		expect(nov18VisibleEvents).toHaveLength(3)
		const nov18MoreBtn = nov18Cell?.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-month-more-btn"]'
		)
		expect(nov18MoreBtn?.textContent).toBe("+1 more")

		if (nov18Cell !== null) {
			fireEvent.click(nov18Cell)
		}
		expect(onCreateOnDate).toHaveBeenCalledTimes(1)
		expect(onCreateOnDate).toHaveBeenLastCalledWith("2026-11-18")

		const firstEventBtn = nov18VisibleEvents?.[0]
		expect(firstEventBtn).toBeDefined()
		if (firstEventBtn !== undefined) {
			fireEvent.click(firstEventBtn)
		}
		expect(onSelectOccurrence).toHaveBeenCalledTimes(1)
		expect(onSelectOccurrence).toHaveBeenLastCalledWith(occOnRegularDay[0])
		expect(onCreateOnDate).toHaveBeenCalledTimes(1)

		if (nov20DayBtn !== null && nov20DayBtn !== undefined) {
			fireEvent.click(nov20DayBtn)
		}
		expect(onSelectDate).toHaveBeenCalledTimes(1)
		expect(onSelectDate).toHaveBeenLastCalledWith("2026-11-20")
		expect(onCreateOnDate).toHaveBeenCalledTimes(1)

		if (nov18MoreBtn !== null && nov18MoreBtn !== undefined) {
			fireEvent.click(nov18MoreBtn)
		}
		expect(onSelectDate).toHaveBeenCalledTimes(2)
		expect(onSelectDate).toHaveBeenLastCalledWith("2026-11-18")
		expect(onCreateOnDate).toHaveBeenCalledTimes(1)

		const nov25CreateBtn = nov25Cell?.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-month-create-btn"]'
		)
		expect(nov25CreateBtn).not.toBeNull()
		if (nov25CreateBtn !== null && nov25CreateBtn !== undefined) {
			fireEvent.click(nov25CreateBtn)
		}
		expect(onCreateOnDate).toHaveBeenCalledTimes(2)
		expect(onCreateOnDate).toHaveBeenLastCalledWith("2026-11-25")
	})

	it("formats English first-of-month labels and uses grid-rows-5 for 35-day months", () => {
		const monthRange = getMonthGridRange("2026-12-15", false)
		expect(monthRange.dates).toHaveLength(35)

		render(
			<ScheduleMonthGrid
				monthYear={monthRange.monthYear}
				monthIndex={monthRange.monthIndex}
				dates={monthRange.dates}
				weekdayHeaders={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
				occurrences={[]}
				todayIsoDate="2026-12-15"
				selectedDate="2026-12-15"
				locale="en"
				copy={MONTH_COPY}
				onSelectDate={vi.fn()}
				onCreateOnDate={vi.fn()}
				onSelectOccurrence={vi.fn()}
			/>
		)

		const body = document.querySelector<HTMLElement>(
			'[data-slot="schedule-month-body"]'
		)
		expect(body?.className).toContain("grid-rows-5")

		const dec1DayBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="schedule-month-cell"][data-date="2026-12-01"] [data-slot="schedule-month-day-btn"]'
		)
		expect(dec1DayBtn?.querySelector(".sm\\:hidden")?.textContent).toBe("1/12")
		expect(dec1DayBtn?.querySelector(".hidden.sm\\:inline")?.textContent).toBe(
			"Dec 1"
		)
	})

	it("matches DatePicker captionLayout label bounds inside DateRangePicker without injecting 1950 dropdowns", () => {
		render(
			<DateRangePicker
				captionLayout="label"
				placeholder="Chọn khoảng ngày"
				value={{
					from: new Date(2026, 10, 10),
					to: new Date(2026, 10, 15)
				}}
			/>
		)
		const trigger = screen.getByRole("button", { name: /Nov 10, 2026/i })
		fireEvent.click(trigger)
		const popup = document.querySelector<HTMLElement>('[data-slot="popover-popup"]')
		expect(popup).not.toBeNull()
		expect(popup?.querySelector("select")).toBeNull()
		expect(popup?.querySelector('[role="combobox"]')).toBeNull()
	})

	it("supports arrow-key, Home, and End roving tabIndex navigation across ScheduleMonthGrid gridcells", () => {
		const monthRange = getMonthGridRange("2026-11-18", true)
		const onSelectDate = vi.fn()
		const onCreateOnDate = vi.fn()

		render(
			<ScheduleMonthGrid
				monthYear={monthRange.monthYear}
				monthIndex={monthRange.monthIndex}
				dates={monthRange.dates}
				weekdayHeaders={WEEKDAY_HEADERS_VI}
				occurrences={[]}
				todayIsoDate="2026-11-20"
				selectedDate="2026-11-18"
				locale="vi"
				copy={MONTH_COPY}
				onSelectDate={onSelectDate}
				onCreateOnDate={onCreateOnDate}
				onSelectOccurrence={vi.fn()}
			/>
		)

		const cell = (date: string) =>
			document.querySelector<HTMLElement>(
				`[data-slot="schedule-month-cell"][data-date="${date}"]`
			)!

		const nov18 = cell("2026-11-18")
		expect(nov18.getAttribute("tabindex")).toBe("0")
		nov18.focus()

		fireEvent.keyDown(nov18, { key: "ArrowRight" })
		const nov19 = cell("2026-11-19")
		expect(document.activeElement).toBe(nov19)
		expect(nov19.getAttribute("tabindex")).toBe("0")
		expect(nov18.getAttribute("tabindex")).toBe("-1")

		fireEvent.keyDown(nov19, { key: "ArrowDown" })
		const nov26 = cell("2026-11-26")
		expect(document.activeElement).toBe(nov26)
		expect(nov26.getAttribute("tabindex")).toBe("0")

		fireEvent.keyDown(nov26, { key: "ArrowLeft" })
		const nov25 = cell("2026-11-25")
		expect(document.activeElement).toBe(nov25)
		expect(nov25.getAttribute("tabindex")).toBe("0")

		fireEvent.keyDown(nov25, { key: "ArrowUp" })
		expect(document.activeElement).toBe(nov18)
		expect(nov18.getAttribute("tabindex")).toBe("0")

		fireEvent.keyDown(nov18, { key: "Home" })
		const nov16 = cell("2026-11-16")
		expect(document.activeElement).toBe(nov16)

		fireEvent.keyDown(nov16, { key: "End" })
		const nov22 = cell("2026-11-22")
		expect(document.activeElement).toBe(nov22)

		expect(onSelectDate).not.toHaveBeenCalled()
		expect(onCreateOnDate).not.toHaveBeenCalled()

		fireEvent.keyDown(nov22, { key: "Enter" })
		expect(onCreateOnDate).toHaveBeenCalledWith("2026-11-22")
	})
})
