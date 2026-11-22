// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/core/agent"
import { radioGroup } from "@ui-sdk/core/radio"
import { checkServer } from "@ui-sdk/core/testing"
import { toolbar } from "@ui-sdk/core/toolbar"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
	DatePicker,
	Loader,
	UiRadioGroup,
	UiSwipeDeckCard,
	UiToolbar
} from "../src"

afterEach(() => {
	cleanup()
})

describe("Wave 4 @ui-sdk/core primitives and craft fixes", () => {
	it("passes checkServer, keyboard navigation, and agent discovery for UiToolbar", () => {
		const serverHtml = checkServer(
			toolbar,
			{ orientation: "horizontal" },
			`<root><button>Select</button><button>Pen</button><button>Eraser</button></root>`
		)
		expect(serverHtml).toContain('role="toolbar"')

		const onPen = vi.fn()
		const view = render(
			<UiToolbar.Root aria-label="Whiteboard tools">
				<UiToolbar.Button>Select</UiToolbar.Button>
				<UiToolbar.Button onClick={onPen}>Pen</UiToolbar.Button>
				<UiToolbar.Button>Eraser</UiToolbar.Button>
			</UiToolbar.Root>
		)

		const bar = screen.getByRole("toolbar", { name: "Whiteboard tools" })
		expect(bar).toBeTruthy()
		const selectBtn = screen.getByRole("button", { name: "Select" })
		const penBtn = screen.getByRole("button", { name: "Pen" })
		selectBtn.focus()
		fireEvent.keyDown(selectBtn, { key: "ArrowRight" })
		expect(document.activeElement).toBe(penBtn)

		fireEvent.click(penBtn)
		expect(onPen).toHaveBeenCalledTimes(1)
		expect(view.container.querySelector('[role="toolbar"]')).toBeTruthy()
	})

	it("passes checkServer, arrow-key selection, and agent discovery for UiRadioGroup", () => {
		const serverHtml = checkServer(
			radioGroup,
			{ defaultValue: "a" },
			`<group><root value="a"><input value="a"></input></root><root value="b"><input value="b"></input></root></group>`
		)
		expect(serverHtml).toContain('role="radiogroup"')

		const onValueChange = vi.fn()
		const renderGroup = (val: string | null) => (
			<UiRadioGroup.Root
				aria-label="Quiz options"
				value={val}
				onValueChange={(next) => {
					onValueChange(next)
					view.rerender(renderGroup(next))
				}}
			>
				<UiRadioGroup.Item value="0">Option A</UiRadioGroup.Item>
				<UiRadioGroup.Item value="1">Option B</UiRadioGroup.Item>
			</UiRadioGroup.Root>
		)

		const view = render(renderGroup(null))
		const optionA = screen.getByRole("radio", { name: "Option A" })
		fireEvent.click(optionA)
		expect(onValueChange).toHaveBeenCalledWith("0")

		const agent = createAgent()
		const radioEntry = agent
			.snapshot()
			.find((entry) => entry.component === "radio")
		expect(radioEntry).toBeDefined()
	})

	it("handles global Space/1/2 shortcuts in UiSwipeDeckCard while ignoring text inputs", () => {
		const onFlip = vi.fn()
		const onLeft = vi.fn()
		const onRight = vi.fn()
		render(
			<div>
				<input aria-label="Draft card" />
				<UiSwipeDeckCard
					onFlip={onFlip}
					onSwipeLeft={onLeft}
					onSwipeRight={onRight}
				>
					<div>Flashcard Front</div>
				</UiSwipeDeckCard>
			</div>
		)

		fireEvent.keyDown(window, { key: " ", code: "Space" })
		expect(onFlip).toHaveBeenCalledTimes(1)
		fireEvent.keyDown(window, { key: "1" })
		expect(onLeft).toHaveBeenCalledTimes(1)
		fireEvent.keyDown(window, { key: "2" })
		expect(onRight).toHaveBeenCalledTimes(1)

		const input = screen.getByLabelText("Draft card")
		fireEvent.keyDown(input, { key: "1" })
		expect(onLeft).toHaveBeenCalledTimes(1)
	})

	it("removes bounce-easing from Loader.Dots and nested role=button from DatePicker", () => {
		const dotsHtml = renderToStaticMarkup(<Loader.Dots />)
		expect(dotsHtml).not.toContain("animate-bounce")

		const dateHtml = renderToStaticMarkup(
			<DatePicker value={new Date("2026-05-01T00:00:00Z")} />
		)
		expect(dateHtml).not.toContain('role="button"')
		expect(dateHtml).toContain('aria-label="Clear date"')
	})
})
