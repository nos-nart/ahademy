// @vitest-environment jsdom
import { isRedactRuntimeActive } from "@ahademy/config/redact"
import { Button } from "@ahademy/ui"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vite-plus/test"

describe("apps/web jsdom + @tanstack/redact smoke test", () => {
	it("renders @ahademy/ui controls in jsdom with @tanstack/redact active and handles userEvent clicks", async () => {
		expect(isRedactRuntimeActive(React)).toBe(true)
		expect(globalThis.__UI_SDK_STRICT__).toBe(true)

		const user = userEvent.setup()
		const onClick = vi.fn()
		render(
			<Button type="button" onClick={onClick}>
				Bắt đầu học
			</Button>
		)

		const button = screen.getByRole("button", { name: "Bắt đầu học" })
		await user.click(button)
		expect(onClick).toHaveBeenCalledTimes(1)
	})
})
