import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import {
	ALL_SCHEDULE_BLOCK_CATEGORIES,
	SCHEDULE_CATEGORY_STYLE_TABLE
} from "@ahademy/domain"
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

	it("scans packages/domain/src/domains/schedule via @source so every SCHEDULE_CATEGORY_STYLE_TABLE utility compiles", () => {
		const themePath = resolve(
			import.meta.dirname,
			"../../tailwind/src/theme.css"
		)
		const css = readFileSync(themePath, "utf8")
		expect(css).toContain('@source "../../domain/src/domains/schedule";')

		const scheduleSchemaPath = resolve(
			import.meta.dirname,
			"../../domain/src/domains/schedule/schema.ts"
		)
		const scheduleSchemaSource = readFileSync(scheduleSchemaPath, "utf8")

		for (const category of ALL_SCHEDULE_BLOCK_CATEGORIES) {
			const spec = SCHEDULE_CATEGORY_STYLE_TABLE[category]
			for (const classList of [
				spec.accentBorderClass,
				spec.tintSurfaceClass,
				spec.dotClass,
				spec.badgeClass,
				spec.inkClass
			]) {
				for (const token of classList.split(/\s+/).filter(Boolean)) {
					expect(scheduleSchemaSource).toContain(token)
				}
			}
		}
	})
})
