// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/core/agent"
import { progress } from "@ui-sdk/core/progress"
import { checkServer } from "@ui-sdk/core/testing"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it } from "vite-plus/test"
import { UiChatScrollArea, UiProgress } from "../src"

afterEach(() => {
	cleanup()
})

describe("UiProgress on @ui-sdk/core/progress", () => {
	it("passes checkServer, uses composite scaleX, and exposes role=progressbar", () => {
		const serverHtml = checkServer(
			progress,
			{ value: 65, min: 0, max: 100 },
			`<root><track><indicator></indicator></track></root>`
		)
		expect(serverHtml).toContain('role="progressbar"')
		expect(serverHtml).toContain('aria-valuenow="65"')

		const html = renderToStaticMarkup(
			<UiProgress
				value={65}
				aria-label="XP progress"
				dataSlot="student-xp-progress-bar"
			/>
		)
		expect(html).toContain('role="progressbar"')
		expect(html).toContain('data-slot="student-xp-progress-bar"')
		expect(html).toContain("scaleX(0.65)")
		expect(html).not.toContain("transition-all")
	})

	it("renders live ARIA state and registers with @ui-sdk/core/agent", () => {
		const view = render(<UiProgress value={40} label="Level 2 progress" />)
		const bar = screen.getByRole("progressbar")
		expect(bar.getAttribute("aria-valuenow")).toBe("40")

		view.rerender(<UiProgress value={100} label="Level 2 progress" />)
		expect(bar.getAttribute("aria-valuenow")).toBe("100")

		const agent = createAgent()
		const progressEntry = agent
			.snapshot()
			.find((entry) => entry.component === "progress")
		expect(progressEntry).toBeDefined()
	})
})

describe("UiChatScrollArea on @ui-sdk/core createStickToBottom", () => {
	it("renders SSR safely and mounts without errors in jsdom", () => {
		const html = renderToStaticMarkup(
			<UiChatScrollArea jumpToLatestLabel="Xuống tin mới nhất">
				<p>Hello student</p>
			</UiChatScrollArea>
		)
		expect(html).toContain('data-slot="chat-scroll-area"')
		expect(html).toContain("Hello student")

		const view = render(
			<UiChatScrollArea jumpToLatestLabel="Xuống tin mới nhất">
				<p>Streaming message</p>
			</UiChatScrollArea>
		)
		expect(
			view.container.querySelector('[data-slot="chat-scroll-area"]')
		).toBeTruthy()
	})
})
