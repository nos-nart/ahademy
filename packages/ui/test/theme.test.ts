import { existsSync, readFileSync, statSync } from "node:fs"
import { dirname, resolve } from "node:path"
import {
	ALL_SCHEDULE_BLOCK_CATEGORIES,
	SCHEDULE_CATEGORY_STYLE_TABLE
} from "@ahademy/domain"
import { describe, expect, it } from "vite-plus/test"

const TAILWIND_BUILTIN_PALETTE_PREFIXES = new Set([
	"slate",
	"gray",
	"zinc",
	"neutral",
	"stone",
	"red",
	"orange",
	"amber",
	"yellow",
	"lime",
	"green",
	"emerald",
	"teal",
	"cyan",
	"sky",
	"blue",
	"indigo",
	"violet",
	"purple",
	"fuchsia",
	"pink",
	"rose",
	"black",
	"white",
	"transparent",
	"current"
])

const oklchToRelativeLuminance = (value: string): number => {
	const match = value.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/)
	if (!match) {
		throw new Error(`Invalid oklch token: ${value}`)
	}
	const lVal = Number(match[1])
	const chroma = Number(match[2])
	const hueRad = (Number(match[3]) * Math.PI) / 180
	const a = chroma * Math.cos(hueRad)
	const b = chroma * Math.sin(hueRad)
	const lPrime = lVal + 0.3963377774 * a + 0.2158037573 * b
	const mPrime = lVal - 0.1055613458 * a - 0.0638541728 * b
	const sPrime = lVal - 0.0894841775 * a - 1.291485548 * b
	const lCube = lPrime * lPrime * lPrime
	const mCube = mPrime * mPrime * mPrime
	const sCube = sPrime * sPrime * sPrime
	const clamp01 = (channel: number): number => Math.min(1, Math.max(0, channel))
	const r = clamp01(4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube)
	const g = clamp01(-1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube)
	const bl = clamp01(-0.0041960863 * lCube - 0.7034186147 * mCube + 1.707614701 * sCube)
	return 0.2126 * r + 0.7152 * g + 0.0722 * bl
}

const wcagContrastRatio = (first: string, second: string): number => {
	const l1 = oklchToRelativeLuminance(first)
	const l2 = oklchToRelativeLuminance(second)
	const lighter = Math.max(l1, l2)
	const darker = Math.min(l1, l2)
	return (lighter + 0.05) / (darker + 0.05)
}

const readThemeTokenPair = (css: string, token: string): readonly [string, string] => {
	const values = [
		...css.matchAll(new RegExp(`${token}:\\s*([^;]+);`, "g"))
	].map((match) => match[1]?.trim() ?? "")
	expect(values).toHaveLength(2)
	return [values[0] ?? "", values[1] ?? ""] as const
}

describe("@ahademy/tailwind nos-ui theme and typography", () => {
	it("defines Work Sans, Playfair Display, base border-color reset, bg-grid-pattern, and nos-ui elevate utilities", () => {
		const themePath = resolve(
			import.meta.dirname,
			"../../tailwind/src/theme.css"
		)
		const css = readFileSync(themePath, "utf8")

		expect(css).not.toContain("shadcn")
		expect(css).not.toContain("tw-animate-css")
		expect(css.indexOf("@layer ui-sdk;")).toBeGreaterThanOrEqual(0)
		expect(css.indexOf("@layer ui-sdk;")).toBeLessThan(
			css.indexOf('@import "tailwindcss";')
		)
		expect(css).toContain("Work Sans")
		expect(css).toContain("Playfair Display")
		expect(css).toContain("border-color: var(--color-border);")
		expect(css).toContain("@utility bg-grid-pattern")
		expect(css).toContain("background-size: 50px 50px, 50px 50px, 10px 10px, 10px 10px;")
		expect(css).toContain("--color-elevate:")
		expect(css).toContain("--color-primary-elevate:")
		expect(css).toContain("--color-destructive-elevate:")
		expect(css).toContain("--color-accent-ink:")
		expect(css).toContain("--color-paper-warm:")
		expect(css.match(/--color-elevate:/g)).toHaveLength(2)
		expect(css.match(/--color-primary-elevate:/g)).toHaveLength(2)
		expect(css.match(/--color-accent-ink:/g)).toHaveLength(2)
		expect(css.match(/--color-paper-warm:/g)).toHaveLength(2)
		expect(css.match(/--color-math-command:/g)).toHaveLength(2)
		expect(css.match(/--color-math-fn:/g)).toHaveLength(2)
		expect(css.match(/--color-math-var:/g)).toHaveLength(2)
		expect(css.match(/--color-math-num:/g)).toHaveLength(2)
		expect(css.match(/--color-math-op:/g)).toHaveLength(2)
		expect(css.match(/--color-math-delim:/g)).toHaveLength(2)

		const elevateDeclarations = [
			...css.matchAll(/--color-elevate:\s*([^;]+);/g)
		].map((match) => match[1]?.trim() ?? "")
		expect(elevateDeclarations).toHaveLength(2)
		const [lightElevate, darkElevate] = elevateDeclarations
		expect(lightElevate).toContain("/ ")
		expect(lightElevate).toMatch(/^oklch\(0\.[1-3]/)
		expect(darkElevate).not.toContain("oklch(0.1")
		expect(darkElevate).toContain("/ ")
		const darkElevateLightness = Number(
			darkElevate?.match(/^oklch\(([\d.]+)/)?.[1]
		)
		expect(darkElevateLightness).toBeGreaterThan(0.5)
		expect(css).toContain("--color-border: oklch(0.38 0.01 248);")
		expect(css).toContain("@utility elevate")
		const elevateUtilities = [
			{
				name: "elevate",
				token: "--color-elevate",
				disallowedToken: "--color-border"
			},
			{
				name: "elevate-primary",
				token: "--color-primary-elevate",
				disallowedToken: "--color-primary-border"
			},
			{
				name: "elevate-destructive",
				token: "--color-destructive-elevate",
				disallowedToken: "--color-destructive-border"
			},
			{
				name: "elevate-muted",
				token: "--color-muted",
				disallowedToken: "--color-border"
			}
		] as const
		for (const utility of elevateUtilities) {
			const blockMatch = css.match(
				new RegExp(`@utility ${utility.name}\\s*\\{([^}]*)\\}`)
			)
			expect(blockMatch?.[1]).toContain(
				`--elevate-color: var(${utility.token});`
			)
			expect(blockMatch?.[1]).not.toContain(
				`--elevate-color: var(${utility.disallowedToken});`
			)
			expect(blockMatch?.[1]).toContain(
				"box-shadow: 2px 2px 0 0 var(--elevate-color);"
			)
		}
		expect(css).toContain("@custom-variant not-disabled")
		expect(css).toContain("@keyframes ahademy-route-fade-in")
		expect(css).toContain("::view-transition-new(root)")
		expect(css).toContain("--color-ring:")
		expect(css).toContain("color-scheme: light;")
		expect(css).toContain("color-scheme: dark;")
		expect(css).toContain("--color-card: oklch(0.19 0.005 250);")
		expect(css).toContain("--color-popover: oklch(0.22 0.006 250);")
		expect(css).not.toContain("transition-duration: 0.01ms !important;")
	})

	it("resolves every @source directory on disk and scans SCHEDULE_CATEGORY_STYLE_TABLE with valid @theme color tokens", () => {
		const themePath = resolve(
			import.meta.dirname,
			"../../tailwind/src/theme.css"
		)
		const themeDir = dirname(themePath)
		const css = readFileSync(themePath, "utf8")

		const sourceMatches = [...css.matchAll(/@source\s+"([^"]+)";/g)]
		expect(sourceMatches.length).toBeGreaterThanOrEqual(3)
		for (const match of sourceMatches) {
			const relPath = match[1]
			expect(relPath).toBeDefined()
			if (relPath !== undefined) {
				const absDir = resolve(themeDir, relPath)
				expect(existsSync(absDir)).toBe(true)
				expect(statSync(absDir).isDirectory()).toBe(true)
			}
		}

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
					const colorMatch = token.match(
						/^(?:bg|text|border-l|border)-([a-z-]+?)(?:\/\d+)?$/
					)
					const colorToken = colorMatch?.[1]
					if (colorToken !== undefined) {
						const paletteHead = colorToken.split("-")[0] ?? ""
						if (!TAILWIND_BUILTIN_PALETTE_PREFIXES.has(paletteHead)) {
							expect(css).toContain(`--color-${colorToken}:`)
						}
					}
				}
			}
		}
	})

	it("maintains WCAG AA contrast with light foreground text on primary fills and readable accent ink in light and dark modes", () => {
		const themePath = resolve(
			import.meta.dirname,
			"../../tailwind/src/theme.css"
		)
		const css = readFileSync(themePath, "utf8")

		const [lightPrimary, darkPrimary] = readThemeTokenPair(css, "--color-primary")
		const [lightPrimaryFg, darkPrimaryFg] = readThemeTokenPair(
			css,
			"--color-primary-foreground"
		)
		const [lightPrimaryHover, darkPrimaryHover] = readThemeTokenPair(
			css,
			"--color-primary-hover"
		)
		const [lightAccentInk, darkAccentInk] = readThemeTokenPair(
			css,
			"--color-accent-ink"
		)
		const [lightCard, darkCard] = readThemeTokenPair(css, "--color-card")

		expect(oklchToRelativeLuminance(lightPrimaryFg)).toBeGreaterThan(0.9)
		expect(oklchToRelativeLuminance(darkPrimaryFg)).toBeGreaterThan(0.9)

		expect(wcagContrastRatio(lightPrimaryFg, lightPrimary)).toBeGreaterThanOrEqual(4.5)
		expect(wcagContrastRatio(lightPrimaryFg, lightPrimaryHover)).toBeGreaterThanOrEqual(4.5)
		expect(wcagContrastRatio(darkPrimaryFg, darkPrimary)).toBeGreaterThanOrEqual(4.5)
		expect(wcagContrastRatio(darkPrimaryFg, darkPrimaryHover)).toBeGreaterThanOrEqual(4.5)

		expect(wcagContrastRatio(lightAccentInk, lightCard)).toBeGreaterThanOrEqual(4.5)
		expect(wcagContrastRatio(darkAccentInk, darkCard)).toBeGreaterThanOrEqual(4.5)
	})
})
