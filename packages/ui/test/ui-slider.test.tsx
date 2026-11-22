// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/core/agent"
import { slider } from "@ui-sdk/core/slider"
import { checkServer } from "@ui-sdk/core/testing"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { UiSlider } from "../src"

afterEach(() => {
	cleanup()
})

describe("UiSlider on @ui-sdk/core/slider", () => {
	it("passes checkServer and renders static markup safely", () => {
		const serverHtml = checkServer(
			slider,
			{ min: 0, max: 10, step: 1, defaultValue: 4 },
			`<root><control><track><indicator></indicator></track><thumb index="0"><thumb-input index="0"></thumb-input></thumb></control></root>`
		)
		expect(serverHtml).toContain('value="4"')
		expect(serverHtml).toContain('aria-valuetext="4"')

		const html = renderToStaticMarkup(
			<UiSlider
				min={0}
				max={10}
				step={1}
				value={4}
				aria-label="Mass parameter"
				dataSlot="sandbox-slider"
			/>
		)
		expect(html).toContain('data-slot="sandbox-slider"')
		expect(html).toContain('aria-label="Mass parameter"')
		expect(html).toContain("40%")
	})

	it("supports keyboard stepping, controlled updates, and agent discovery", () => {
		const onValueChange = vi.fn()
		const renderSlider = (currentValue: number) => (
			<UiSlider
				min={0}
				max={10}
				step={2}
				value={currentValue}
				aria-label="Concentration"
				dataSlot="sandbox-slider"
				onValueChange={(next) => {
					onValueChange(next)
					view.rerender(renderSlider(next))
				}}
			/>
		)

		const view = render(renderSlider(4))
		const input = screen.getByRole("slider", {
			name: "Concentration"
		}) as HTMLInputElement
		expect(input.value).toBe("4")
		expect(input.getAttribute("aria-valuetext")).toBe("4")

		fireEvent.keyDown(input, { key: "ArrowRight" })
		expect(onValueChange).toHaveBeenCalledWith(6)
		expect(input.value).toBe("6")

		fireEvent.keyDown(input, { key: "ArrowLeft" })
		expect(onValueChange).toHaveBeenCalledWith(4)

		fireEvent.keyDown(input, { key: "End" })
		expect(onValueChange).toHaveBeenCalledWith(10)

		fireEvent.keyDown(input, { key: "Home" })
		expect(onValueChange).toHaveBeenCalledWith(0)

		const agent = createAgent()
		const sliderEntry = agent
			.snapshot()
			.find((entry) => entry.component === "slider")
		expect(sliderEntry).toBeDefined()
		expect(sliderEntry?.actions).toContain("setValue")
	})
})
