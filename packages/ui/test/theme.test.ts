import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

describe("@ahademy/tailwind nos-ui theme and typography", () => {
	it("defines Space Grotesk, Playfair Display, and nos-ui elevate utilities without shadcn", () => {
		const themePath = resolve(
			import.meta.dirname,
			"../../tailwind/src/theme.css"
		)
		const css = readFileSync(themePath, "utf8")

		expect(css).not.toContain("shadcn")
		expect(css).not.toContain("tw-animate-css")
		expect(css).toContain("Space Grotesk")
		expect(css).toContain("Playfair Display")
		expect(css).toContain("@utility elevate")
		expect(css).toContain("@custom-variant not-disabled")
	})
})
