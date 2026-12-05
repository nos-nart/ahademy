// @vitest-environment jsdom
import { describe, expect, it } from "vite-plus/test"
import { clientDeltaToSvgDelta, clientToSvgPoint, getSvgMeetScale } from "../src/lib/svg-coords"

function makeFakeSvg(options: {
	readonly rect: {
		readonly left: number
		readonly top: number
		readonly width: number
		readonly height: number
	}
	readonly ctm?:
		| {
				readonly a: number
				readonly b: number
				readonly c: number
				readonly d: number
				readonly e: number
				readonly f: number
		  }
		| null
		| undefined
}): SVGSVGElement {
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
	Object.defineProperty(svg, "getBoundingClientRect", {
		configurable: true,
		value: () => ({
			...options.rect,
			right: options.rect.left + options.rect.width,
			bottom: options.rect.top + options.rect.height,
			x: options.rect.left,
			y: options.rect.top,
			toJSON: () => ({})
		})
	})
	Object.defineProperty(svg, "getScreenCTM", {
		configurable: true,
		value: options.ctm === undefined ? undefined : () => options.ctm
	})
	return svg
}

describe("svg-coords preserveAspectRatio=xMidYMid meet helpers", () => {
	it("inverts wide letterboxed containers accurately", () => {
		const svg = makeFakeSvg({
			rect: { left: 100, top: 50, width: 800, height: 280 }
		})
		expect(getSvgMeetScale(svg, 400, 280)).toBeCloseTo(1, 5)
		expect(clientToSvgPoint(svg, 300, 50, 400, 280)).toEqual({ x: 0, y: 0 })
		expect(clientToSvgPoint(svg, 500, 190, 400, 280)).toEqual({ x: 200, y: 140 })
		expect(clientToSvgPoint(svg, 300, 50, 400, 280, -50, -25)).toEqual({ x: -50, y: -25 })
		const delta = clientDeltaToSvgDelta(svg, 120, -40, 400, 280)
		expect(delta.dx).toBeCloseTo(120, 5)
		expect(delta.dy).toBeCloseTo(-40, 5)
	})

	it("inverts tall letterboxed containers accurately", () => {
		const svg = makeFakeSvg({
			rect: { left: 0, top: 20, width: 400, height: 560 }
		})
		expect(getSvgMeetScale(svg, 400, 280)).toBeCloseTo(1, 5)
		expect(clientToSvgPoint(svg, 0, 160, 400, 280)).toEqual({ x: 0, y: 0 })
		expect(clientToSvgPoint(svg, 200, 300, 400, 280)).toEqual({ x: 200, y: 140 })
		const delta = clientDeltaToSvgDelta(svg, 60, 80, 400, 280)
		expect(delta.dx).toBeCloseTo(60, 5)
		expect(delta.dy).toBeCloseTo(80, 5)
	})

	it("prefers invertible getScreenCTM affine matrix over rect fallback", () => {
		const svg = makeFakeSvg({
			rect: { left: 0, top: 0, width: 999, height: 999 },
			ctm: { a: 2, b: 0, c: 0, d: 2, e: 120, f: 40 }
		})
		expect(getSvgMeetScale(svg, 400, 280)).toBeCloseTo(2, 5)
		expect(clientToSvgPoint(svg, 520, 320, 400, 280)).toEqual({ x: 200, y: 140 })
		const delta = clientDeltaToSvgDelta(svg, 100, -50, 400, 280)
		expect(delta.dx).toBeCloseTo(50, 5)
		expect(delta.dy).toBeCloseTo(-25, 5)
	})

	it("falls back safely on degenerate zero-sized SVG rects", () => {
		const svg = makeFakeSvg({
			rect: { left: 0, top: 0, width: 0, height: 0 },
			ctm: null
		})
		expect(getSvgMeetScale(svg, 400, 280)).toBe(1)
		expect(clientToSvgPoint(svg, 12.34, 56.78, 400, 280)).toEqual({ x: 12.3, y: 56.8 })
		expect(clientDeltaToSvgDelta(svg, 100, 50, 400, 280)).toEqual({ dx: 0, dy: 0 })
	})
})
