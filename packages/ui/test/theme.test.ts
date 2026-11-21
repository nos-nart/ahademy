import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vite-plus/test"

describe("@ahademy/tailwind nos-ui theme and typography", () => {
	it("defines Space Grotesk, Playfair Display, base border-color reset, bg-grid-pattern, and nos-ui elevate utilities", () => {
		const themePath = resolve(
			import.meta.dirname,
			"../../tailwind/src/theme.css"
		)
		const css = readFileSync(themePath, "utf8")

		expect(css).not.toContain("shadcn")
		expect(css).not.toContain("tw-animate-css")
		expect(css).toContain("Space Grotesk")
		expect(css).toContain("Playfair Display")
		expect(css).toContain("border-color: var(--color-border);")
		expect(css).toContain("@utility bg-grid-pattern")
		expect(css).toContain("background-size: 50px 50px, 50px 50px, 10px 10px, 10px 10px;")
		expect(css).toContain("@utility elevate")
		for (const variant of ["elevate-primary", "elevate-destructive", "elevate-muted"]) {
			const blockMatch = css.match(
				new RegExp(`@utility ${variant}\\s*\\{([^}]*)\\}`)
			)
			expect(blockMatch?.[1]).toContain(
				"box-shadow: 2px 2px 0 0 var(--elevate-color);"
			)
		}
		expect(css).toContain("@custom-variant not-disabled")
		expect(css).toContain("@keyframes ahademy-route-fade-in")
		expect(css).toContain("::view-transition-new(root)")
	})
})
