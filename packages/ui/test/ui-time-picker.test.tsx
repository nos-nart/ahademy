// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/core/agent"
import { checkServer } from "@ui-sdk/core/testing"
import { timeInput } from "@ui-sdk/core/time-input"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeAll, describe, expect, it, vi } from "vite-plus/test"
import {
	formatMinutesToTimeString,
	generateTimePickerOptions,
	parseTimeStringToMinutes,
	snapTimeStringToStep,
	stepTimeByMinutes,
	TimePicker
} from "../src"

declare global {
	var __UI_SDK_STRICT__: boolean | undefined
}

beforeAll(() => {
	globalThis.__UI_SDK_STRICT__ = true
	Element.prototype.scrollIntoView = () => {}
	Element.prototype.getAnimations = () => []
	HTMLElement.prototype.showPopover = () => {}
	HTMLElement.prototype.hidePopover = () => {}
	if (globalThis.ResizeObserver === undefined) {
		class StubResizeObserver {
			observe(): void {}
			unobserve(): void {}
			disconnect(): void {}
		}
		Object.defineProperty(globalThis, "ResizeObserver", {
			configurable: true,
			writable: true,
			value: StubResizeObserver
		})
	}
})

afterEach(() => {
	cleanup()
})

describe("TimePicker pure helpers", () => {
	it("parses, formats, snaps, and generates filtered time options", () => {
		expect(parseTimeStringToMinutes("00:00")).toBe(0)
		expect(parseTimeStringToMinutes("07:30")).toBe(450)
		expect(parseTimeStringToMinutes("23:59")).toBe(1439)
		expect(parseTimeStringToMinutes("24:00")).toBeNull()
		expect(parseTimeStringToMinutes("bad")).toBeNull()
		expect(parseTimeStringToMinutes(null)).toBeNull()

		expect(formatMinutesToTimeString(0)).toBe("00:00")
		expect(formatMinutesToTimeString(450)).toBe("07:30")
		expect(formatMinutesToTimeString(9999)).toBe("23:59")

		expect(snapTimeStringToStep("07:20", 15)).toBe("07:15")
		expect(snapTimeStringToStep("07:23", 15)).toBe("07:30")
		expect(snapTimeStringToStep("07:55", 15)).toBe("08:00")
		expect(snapTimeStringToStep("23:55", 15)).toBe("23:45")

		const endOptions = generateTimePickerOptions({
			step: 15,
			min: "07:15",
			max: "08:00"
		})
		expect(endOptions).toEqual(["07:15", "07:30", "07:45", "08:00"])

		const withOffStepInside = generateTimePickerOptions({
			step: 15,
			min: "07:15",
			max: "08:00",
			includeValue: "07:20"
		})
		expect(withOffStepInside).toEqual([
			"07:15",
			"07:20",
			"07:30",
			"07:45",
			"08:00"
		])

		const withOutOfRangeValue = generateTimePickerOptions({
			step: 15,
			min: "07:15",
			max: "08:00",
			includeValue: "01:00"
		})
		expect(withOutOfRangeValue).toEqual(["07:15", "07:30", "07:45", "08:00"])
	})
})

describe("TimePicker (@ui-sdk/core/time-input)", () => {
	const agent = createAgent()

	it("renders cleanly on the server and passes @ui-sdk/core SSR check", () => {
		const coreMarkup = checkServer(
			timeInput,
			{ defaultValue: "07:30", hourCycle: 24 },
			`<root></root>`
		)
		expect(coreMarkup).toContain('role="group"')

		const ssrHtml = renderToStaticMarkup(
			<TimePicker
				ariaLabel="Start time"
				defaultValue="07:30"
				name="startTime"
				locale="en-US"
			/>
		)
		expect(ssrHtml).toContain('role="group"')
		expect(ssrHtml).toContain('aria-label="Start time"')
		expect(ssrHtml).toContain('role="spinbutton"')
		expect(ssrHtml).toContain('value="07"')
		expect(ssrHtml).toContain('value="30"')
		expect(ssrHtml).toContain('name="startTime"')
		expect(ssrHtml).toContain('value="07:30"')
	})

	it("supports keyboard digit entry, segment navigation, and arrow stepping", async () => {
		const user = userEvent.setup()
		const onValueChange = vi.fn()

		render(
			<TimePicker
				ariaLabel="Start time"
				defaultValue="07:00"
				locale="en-US"
				onValueChange={onValueChange}
			/>
		)

		const group = screen.getByRole("group", { name: "Start time" })
		expect(group).toBeTruthy()

		const hourInput = screen.getByRole<HTMLInputElement>("spinbutton", {
			name: /hour/i
		})
		const minuteInput = screen.getByRole<HTMLInputElement>("spinbutton", {
			name: /minute/i
		})

		expect(hourInput.value).toBe("07")
		expect(minuteInput.value).toBe("00")
		expect(hourInput.getAttribute("aria-valuenow")).toBe("7")
		expect(minuteInput.getAttribute("aria-valuenow")).toBe("0")

		hourInput.focus()
		fireEvent.keyDown(hourInput, { key: "ArrowRight" })
		expect(document.activeElement).toBe(minuteInput)

		fireEvent.keyDown(minuteInput, { key: "ArrowLeft" })
		expect(document.activeElement).toBe(hourInput)

		await user.keyboard("1430")
		expect(hourInput.value).toBe("14")
		expect(minuteInput.value).toBe("30")
		expect(onValueChange).toHaveBeenLastCalledWith("14:30")

		fireEvent.keyDown(minuteInput, { key: "ArrowUp" })
		expect(minuteInput.value).toBe("31")
		expect(onValueChange).toHaveBeenLastCalledWith("14:31")
	})

	it("snaps minute arrows and off-step typed values when snapToStep is enabled", async () => {
		const user = userEvent.setup()
		const onValueChange = vi.fn()

		const renderSnapped = (value: string | null) => (
			<TimePicker
				ariaLabel="Class start"
				locale="en-US"
				step={15}
				snapToStep
				value={value}
				onValueChange={(next) => {
					onValueChange(next)
					view.rerender(renderSnapped(next))
				}}
			/>
		)

		const view = render(renderSnapped("07:00"))

		const minuteInput = screen.getByRole<HTMLInputElement>("spinbutton", {
			name: /minute/i
		})

		minuteInput.focus()
		fireEvent.keyDown(minuteInput, { key: "ArrowUp" })
		expect(minuteInput.value).toBe("15")
		expect(onValueChange).toHaveBeenLastCalledWith("07:15")

		fireEvent.keyDown(minuteInput, { key: "ArrowDown" })
		expect(minuteInput.value).toBe("00")
		expect(onValueChange).toHaveBeenLastCalledWith("07:00")

		await user.keyboard("20")
		await waitFor(() => {
			expect(minuteInput.value).toBe("15")
		})
		expect(onValueChange).toHaveBeenLastCalledWith("07:15")
	})

	it("opens quick-pick popover filtered by min/max with metadata and supports keyboard + click selection", async () => {
		const onValueChange = vi.fn()

		const renderEndPicker = (value: string | null) => (
			<TimePicker
				ariaLabel="End time"
				quickPickLabel="Choose End time presets"
				locale="en-US"
				step={15}
				min="07:15"
				max="09:00"
				value={value}
				formatOptionMeta={(time) =>
					time === "08:30" ? "1h 30m" : undefined
				}
				onValueChange={(next) => {
					onValueChange(next)
					view.rerender(renderEndPicker(next))
				}}
			/>
		)

		const view = render(renderEndPicker("08:00"))

		const trigger = screen.getByRole("button", {
			name: "Choose End time presets"
		})
		fireEvent.click(trigger)

		const listbox = await screen.findByRole("listbox", {
			name: "Choose End time presets"
		})
		const options = Array.from(
			listbox.querySelectorAll<HTMLButtonElement>('[role="option"]')
		)
		expect(options.map((item) => item.dataset.value)).toEqual([
			"07:15",
			"07:30",
			"07:45",
			"08:00",
			"08:15",
			"08:30",
			"08:45",
			"09:00"
		])
		expect(options[0]?.dataset.value).toBe("07:15")

		const option0830 = options.find((item) => item.dataset.value === "08:30")!
		expect(option0830.textContent).toContain("1h 30m")

		options[0]!.focus()
		fireEvent.keyDown(options[0]!, { key: "ArrowDown" })
		expect(document.activeElement).toBe(options[1])

		fireEvent.click(option0830)
		expect(onValueChange).toHaveBeenCalledWith("08:30")
		expect(
			screen.getByRole<HTMLInputElement>("spinbutton", { name: /minute/i })
				.value
		).toBe("30")
	})

	it("reverses ArrowLeft/ArrowRight segment traversal under dir=rtl and exposes invalid state", () => {
		const { container } = render(
			<div dir="rtl">
				<TimePicker
					ariaLabel="RTL end time"
					locale="en-US"
					defaultValue="06:00"
					min="07:15"
					hasError
					dataSlot="rtl-time"
				/>
			</div>
		)

		const group = screen.getByRole("group", { name: "RTL end time" })
		expect(group.getAttribute("aria-invalid")).toBe("true")
		expect(
			container
				.querySelector('[data-slot="rtl-time-container"]')
				?.hasAttribute("data-invalid")
		).toBe(true)

		const hourInput = screen.getByRole("spinbutton", { name: /hour/i })
		const minuteInput = screen.getByRole("spinbutton", { name: /minute/i })
		hourInput.focus()
		fireEvent.keyDown(hourInput, { key: "ArrowLeft" })
		expect(document.activeElement).toBe(minuteInput)
		fireEvent.keyDown(minuteInput, { key: "ArrowRight" })
		expect(document.activeElement).toBe(hourInput)
	})

	it("discovers TimePicker through createAgent and updates value via agent.act", async () => {
		const onStartChange = vi.fn()
		const onEndChange = vi.fn()

		render(
			<div>
				<TimePicker
					ariaLabel="Agent start time"
					defaultValue="07:00"
					locale="en-US"
					onValueChange={onStartChange}
				/>
				<TimePicker
					ariaLabel="Agent end time"
					defaultValue="08:00"
					locale="en-US"
					onValueChange={onEndChange}
				/>
			</div>
		)

		const visibleComponents = agent
			.snapshot()
			.filter((entry) => !entry.offPage && entry.component !== "more")

		for (const entry of visibleComponents) {
			expect(
				entry.label,
				`${entry.component} ${entry.ref} has no label`
			).toBeTruthy()
		}

		const labels = visibleComponents.map((entry) => entry.label)
		expect(labels).toContain("Agent start time")
		expect(labels).toContain("Agent end time")

		const result = await agent.act({
			steps: [
				{ ref: "Agent start time", action: "setValue", args: ["09:30"] },
				{ ref: "Agent end time", action: "setValue", args: ["11:00"] }
			]
		})
		expect(result.ok, result.error?.message).toBe(true)
		expect(onStartChange).toHaveBeenCalledWith("09:30")
		expect(onEndChange).toHaveBeenCalledWith("11:00")

		const startGroup = screen.getByRole("group", { name: "Agent start time" })
		const startInputs = startGroup.querySelectorAll<HTMLInputElement>(
			'input[role="spinbutton"]'
		)
		expect(startInputs[0]?.value).toBe("09")
		expect(startInputs[1]?.value).toBe("30")
	})

	it("carries minute stepping across hours in total day minutes (0..1439) and clamps stepped/snapped values to [min, max]", async () => {
		expect(stepTimeByMinutes("07:45", 1, 15)).toBe("08:00")
		expect(stepTimeByMinutes("08:00", -1, 15)).toBe("07:45")
		expect(stepTimeByMinutes("07:00", 1, 45)).toBe("07:30")
		expect(stepTimeByMinutes("07:30", 1, 45)).toBe("08:15")
		expect(stepTimeByMinutes("23:45", 1, 15)).toBe("23:45")
		expect(stepTimeByMinutes("00:00", -1, 15)).toBe("00:00")
		expect(
			stepTimeByMinutes("09:30", 1, 15, { min: "08:00", max: "09:30" })
		).toBe("09:30")
		expect(
			stepTimeByMinutes("08:00", -1, 15, { min: "08:00", max: "09:30" })
		).toBe("08:00")
		expect(
			snapTimeStringToStep("06:10", 15, { min: "08:00", max: "09:30" })
		).toBe("08:00")
		expect(
			snapTimeStringToStep("11:20", 15, { min: "08:00", max: "09:30" })
		).toBe("09:30")

		const user = userEvent.setup()
		const onValueChange = vi.fn()
		const renderBounded = (val: string | null) => (
			<TimePicker
				ariaLabel="Bounded class slot"
				locale="en-US"
				step={15}
				snapToStep
				min="07:30"
				max="08:15"
				value={val}
				onValueChange={(next) => {
					onValueChange(next)
					view.rerender(renderBounded(next))
				}}
			/>
		)
		const view = render(renderBounded("07:45"))
		const hourInput = screen.getByRole<HTMLInputElement>("spinbutton", {
			name: /hour/i
		})
		const minuteInput = screen.getByRole<HTMLInputElement>("spinbutton", {
			name: /minute/i
		})

		minuteInput.focus()
		fireEvent.keyDown(minuteInput, { key: "ArrowUp" })
		expect(hourInput.value).toBe("08")
		expect(minuteInput.value).toBe("00")
		expect(onValueChange).toHaveBeenLastCalledWith("08:00")

		fireEvent.keyDown(minuteInput, { key: "ArrowDown" })
		expect(hourInput.value).toBe("07")
		expect(minuteInput.value).toBe("45")
		expect(onValueChange).toHaveBeenLastCalledWith("07:45")

		fireEvent.keyDown(minuteInput, { key: "ArrowUp" })
		fireEvent.keyDown(minuteInput, { key: "ArrowUp" })
		fireEvent.keyDown(minuteInput, { key: "ArrowUp" })
		expect(hourInput.value).toBe("08")
		expect(minuteInput.value).toBe("15")
		expect(onValueChange).toHaveBeenLastCalledWith("08:15")

		hourInput.focus()
		await user.keyboard("0600")
		await waitFor(() => {
			expect(hourInput.value).toBe("07")
			expect(minuteInput.value).toBe("30")
		})
		expect(onValueChange).toHaveBeenLastCalledWith("07:30")
	})

	it("threads includeMax through snapTimeStringToStep, stepTimeByMinutes, keyboard stepping, and quick-pick selection", () => {
		expect(
			snapTimeStringToStep("17:40", 15, {
				min: "07:00",
				max: "17:40",
				includeMax: true
			})
		).toBe("17:40")
		expect(
			stepTimeByMinutes("17:30", 1, 15, {
				min: "07:00",
				max: "17:40",
				includeMax: true
			})
		).toBe("17:40")
		expect(
			stepTimeByMinutes("23:45", 1, 15, {
				min: "00:00",
				max: "23:59",
				includeMax: true
			})
		).toBe("23:59")

		const onValueChange = vi.fn()
		const renderIncludeMax = (val: string | null) => (
			<TimePicker
				ariaLabel="Late cutoff"
				quickPickLabel="Choose cutoff presets"
				locale="en-US"
				step={15}
				snapToStep
				min="17:00"
				max="17:40"
				includeMax
				value={val}
				onValueChange={(next) => {
					onValueChange(next)
					view.rerender(renderIncludeMax(next))
				}}
			/>
		)
		const view = render(renderIncludeMax("17:30"))
		const minuteInput = screen.getByRole<HTMLInputElement>("spinbutton", {
			name: /minute/i
		})
		minuteInput.focus()
		fireEvent.keyDown(minuteInput, { key: "ArrowUp" })
		expect(minuteInput.value).toBe("40")
		expect(onValueChange).toHaveBeenLastCalledWith("17:40")

		fireEvent.keyDown(minuteInput, { key: "ArrowDown" })
		expect(minuteInput.value).toBe("30")
		expect(onValueChange).toHaveBeenLastCalledWith("17:30")

		fireEvent.click(
			screen.getByRole("button", { name: "Choose cutoff presets" })
		)
		const option1740 = document.body.querySelector<HTMLButtonElement>(
			'[role="option"][data-value="17:40"]'
		)
		expect(option1740).not.toBeNull()
		if (option1740 !== null) {
			fireEvent.click(option1740)
		}
		expect(onValueChange).toHaveBeenLastCalledWith("17:40")
	})
})
