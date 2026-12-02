import { describe, expect, it } from "@effect/vitest"
import { MachineTest } from "@typeonce/effect-machine/testing"
import { Effect } from "effect"
import {
	applyWhiteboardZoom,
	buildWhiteboardArrowheadPath,
	computeWhiteboardContentBounds,
	computeWhiteboardFitView,
	createWhiteboardElementsMap,
	createWhiteboardHistoryState,
	decodeWhiteboardScene,
	emptyWhiteboardScene,
	encodeWhiteboardScene,
	getWhiteboardElementBounds,
	hitTestWhiteboardElement,
	intersectRayWithShapeOutline,
	pushWhiteboardHistory,
	redoWhiteboardHistory,
	renderWhiteboardSceneToSvgMarkup,
	resolveWhiteboardArrowGeometry,
	segmentIntersectsWhiteboardElement,
	StemWhiteboardMachine,
	undoWhiteboardHistory,
	WHITEBOARD_ZOOM_MIN,
	type WhiteboardElement,
	type WhiteboardScene
} from "../src/index"

const baseProps = (id: string, seed = 1) => ({
	id,
	angle: 0,
	stroke: "blue" as const,
	fill: "none" as const,
	fillStyle: "solid" as const,
	strokeWidth: 2,
	strokeStyle: "solid" as const,
	roughness: 0,
	edges: "round" as const,
	opacity: 100,
	seed
})

function makeRect(
	id: string,
	x: number,
	y: number,
	width: number,
	height: number,
	extra?: Partial<Extract<WhiteboardElement, { readonly type: "rectangle" }>>
): Extract<WhiteboardElement, { readonly type: "rectangle" }> {
	return {
		...baseProps(id),
		type: "rectangle",
		x,
		y,
		width,
		height,
		...extra
	}
}

function makeEllipse(
	id: string,
	x: number,
	y: number,
	width: number,
	height: number
): Extract<WhiteboardElement, { readonly type: "ellipse" }> {
	return {
		...baseProps(id, 2),
		type: "ellipse",
		x,
		y,
		width,
		height
	}
}

function makeDiamond(
	id: string,
	x: number,
	y: number,
	width: number,
	height: number
): Extract<WhiteboardElement, { readonly type: "diamond" }> {
	return {
		...baseProps(id, 3),
		type: "diamond",
		x,
		y,
		width,
		height
	}
}

describe("Whiteboard geometry, bound arrows, hit-testing, camera decoupling, and SVG export", () => {
	it("computes true bounds and hit tests accurately for reverse-direction freedraw, line, and arrow elements", () => {
		const reverseFreedraw: WhiteboardElement = {
			...baseProps("fd-rev"),
			type: "freedraw",
			x: 300,
			y: 250,
			width: 120,
			height: 90,
			points: [
				[0, 0, 0.5],
				[-60, -45, 0.6],
				[-120, -90, 0.5]
			],
			simulatePressure: true
		}

		const fdBounds = getWhiteboardElementBounds(reverseFreedraw)
		expect(fdBounds).toEqual({ x: 180, y: 160, width: 120, height: 90 })
		expect(hitTestWhiteboardElement(reverseFreedraw, 240, 205, 6)).toBe(true)
		expect(hitTestWhiteboardElement(reverseFreedraw, 360, 295, 6)).toBe(false)

		const reverseLine: WhiteboardElement = {
			...baseProps("ln-rev"),
			type: "line",
			x: 220,
			y: 180,
			width: 100,
			height: 80,
			points: [
				[0, 0],
				[-100, -80]
			],
			startArrowhead: null,
			endArrowhead: null
		}
		const lineBounds = getWhiteboardElementBounds(reverseLine)
		expect(lineBounds).toEqual({ x: 120, y: 100, width: 100, height: 80 })
		expect(hitTestWhiteboardElement(reverseLine, 170, 140, 4)).toBe(true)
		expect(hitTestWhiteboardElement(reverseLine, 270, 220, 4)).toBe(false)

		const reverseArrow: WhiteboardElement = {
			...baseProps("ar-rev"),
			type: "arrow",
			x: 400,
			y: 300,
			width: 150,
			height: 100,
			points: [
				[0, 0],
				[-150, -100]
			],
			startArrowhead: null,
			endArrowhead: "arrow"
		}
		const arrowBounds = getWhiteboardElementBounds(reverseArrow)
		expect(arrowBounds).toEqual({ x: 250, y: 200, width: 150, height: 100 })
		expect(hitTestWhiteboardElement(reverseArrow, 325, 250, 5)).toBe(true)
		expect(hitTestWhiteboardElement(reverseArrow, 475, 350, 5)).toBe(false)

		const ellipse = makeEllipse("el-1", 0, 0, 100, 60)
		expect(hitTestWhiteboardElement(ellipse, 50, 30, 0)).toBe(true)
		expect(hitTestWhiteboardElement(ellipse, 4, 4, 0)).toBe(false)

		const diamond = makeDiamond("dm-1", 0, 0, 100, 100)
		expect(hitTestWhiteboardElement(diamond, 50, 50, 0)).toBe(true)
		expect(hitTestWhiteboardElement(diamond, 10, 10, 0)).toBe(false)
	})

	it("detects fast drag-to-erase segment crossings over thin diagonal lines, curved arrows, and shapes", () => {
		const thinDiagLine: WhiteboardElement = {
			...baseProps("diag-1"),
			type: "line",
			strokeWidth: 1,
			x: 0,
			y: 0,
			width: 200,
			height: 200,
			points: [
				[0, 0],
				[200, 200]
			],
			startArrowhead: null,
			endArrowhead: null
		}
		// Fast swipe crossing perpendicular across (100, 100) with both endpoints far from line
		expect(
			segmentIntersectsWhiteboardElement(thinDiagLine, 0, 200, 200, 0, 4)
		).toBe(true)
		expect(
			segmentIntersectsWhiteboardElement(thinDiagLine, 0, 50, 50, 100, 4)
		).toBe(false)

		const curvedArrow: WhiteboardElement = {
			...baseProps("arc-erase"),
			type: "arrow",
			x: 100,
			y: 200,
			width: 200,
			height: 1,
			points: [
				[0, 0],
				[200, 0]
			],
			kind: "arc",
			bend: 60,
			startArrowhead: null,
			endArrowhead: "arrow"
		}
		// Apex of +60 bend going right from (100,200) to (300,200) is at (200, 140)
		expect(
			segmentIntersectsWhiteboardElement(curvedArrow, 200, 100, 200, 170, 4)
		).toBe(true)
		// Straight chord at y=200 should NOT be hit by a short vertical swipe across y=200
		expect(
			segmentIntersectsWhiteboardElement(curvedArrow, 200, 195, 200, 240, 4)
		).toBe(false)

		const diamond = makeDiamond("dm-erase", 100, 100, 100, 100)
		expect(
			segmentIntersectsWhiteboardElement(diamond, 50, 150, 250, 150, 2)
		).toBe(true)
		expect(
			segmentIntersectsWhiteboardElement(diamond, 100, 100, 120, 100, 2)
		).toBe(false)
	})

	it("auto-updates bound straight arrows when target moves and clips cleanly to rectangle, ellipse, and diamond outlines", () => {
		const rectA = makeRect("box-a", 0, 0, 100, 60)
		const rectB = makeRect("box-b", 200, 0, 100, 60)
		const arrow: Extract<WhiteboardElement, { readonly type: "arrow" }> = {
			...baseProps("ar-bound"),
			type: "arrow",
			x: 50,
			y: 30,
			width: 10,
			height: 10,
			points: [
				[0, 0],
				[10, 0]
			],
			strokeWidth: 2,
			startArrowhead: null,
			endArrowhead: "arrow",
			startBinding: {
				targetId: "box-a",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			},
			endBinding: {
				targetId: "box-b",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			}
		}

		const gap = 6 + arrow.strokeWidth / 2
		const geo1 = resolveWhiteboardArrowGeometry(
			arrow,
			createWhiteboardElementsMap([rectA, rectB, arrow])
		)
		expect(geo1.kind).toBe("straight")
		expect(geo1.startPoint.x).toBeCloseTo(100 + gap, 2)
		expect(geo1.startPoint.y).toBeCloseTo(30, 2)
		expect(geo1.endPoint.x).toBeCloseTo(200 - gap, 2)
		expect(geo1.endPoint.y).toBeCloseTo(30, 2)

		// Move target box-b without touching arrow coordinates -> arrow follows immediately
		const movedRectB = makeRect("box-b", 300, 100, 100, 60)
		const geo2 = resolveWhiteboardArrowGeometry(
			arrow,
			createWhiteboardElementsMap([rectA, movedRectB, arrow])
		)
		expect(geo2.endPoint.x).toBeGreaterThan(250)
		expect(geo2.endPoint.y).toBeGreaterThan(80)

		// Ellipse outline clipping: circle radius 50 centered at (50, 50)
		const circleA = makeEllipse("circ-a", 0, 0, 100, 100)
		const diamondB = makeDiamond("diam-b", 200, 0, 100, 100)
		const shapeArrow: Extract<WhiteboardElement, { readonly type: "arrow" }> = {
			...arrow,
			id: "ar-circ-diam",
			startBinding: {
				targetId: "circ-a",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			},
			endBinding: {
				targetId: "diam-b",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			}
		}
		const geo3 = resolveWhiteboardArrowGeometry(
			shapeArrow,
			createWhiteboardElementsMap([circleA, diamondB, shapeArrow])
		)
		expect(geo3.startPoint.x).toBeCloseTo(100 + gap, 2)
		expect(geo3.startPoint.y).toBeCloseTo(50, 2)
		expect(geo3.endPoint.x).toBeCloseTo(200 - gap, 2)
		expect(geo3.endPoint.y).toBeCloseTo(50, 2)

		// Diagonal ray clipping on diamond: verify clipped point lies outside diamond L1 boundary
		const diagDiamond = makeDiamond("diam-diag", 200, 200, 100, 100)
		const diagArrow: Extract<WhiteboardElement, { readonly type: "arrow" }> = {
			...arrow,
			id: "ar-diag",
			startBinding: {
				targetId: "circ-a",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			},
			endBinding: {
				targetId: "diam-diag",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			}
		}
		const geo4 = resolveWhiteboardArrowGeometry(
			diagArrow,
			createWhiteboardElementsMap([circleA, diagDiamond, diagArrow])
		)
		// Circle radius 50 at 45 deg -> outline at 50 + 50/sqrt(2) ≈ 85.355; plus gap/sqrt(2)
		const expectedCircleStart = 50 + (50 + gap) / Math.SQRT2
		expect(geo4.startPoint.x).toBeCloseTo(expectedCircleStart, 1)
		expect(geo4.startPoint.y).toBeCloseTo(expectedCircleStart, 1)
		// Diamond half-width 50 at 45 deg -> outline at 250 - 25 = 225; pulled back by gap/sqrt(2)
		const expectedDiamondEnd = 250 - 25 - gap / Math.SQRT2
		expect(geo4.endPoint.x).toBeCloseTo(expectedDiamondEnd, 1)
		expect(geo4.endPoint.y).toBeCloseTo(expectedDiamondEnd, 1)
	})

	it("curves bound arc arrows with positive bend toward (dy, -dx) and negative bend toward (-dy, dx)", () => {
		const boxA = makeRect("arc-a", 0, 100, 80, 60)
		const boxB = makeRect("arc-b", 240, 100, 80, 60)
		const positiveArc: Extract<WhiteboardElement, { readonly type: "arrow" }> = {
			...baseProps("ar-pos"),
			type: "arrow",
			x: 0,
			y: 0,
			width: 10,
			height: 10,
			points: [
				[0, 0],
				[10, 0]
			],
			kind: "arc",
			bend: 50,
			startArrowhead: "dot",
			endArrowhead: "triangle",
			startBinding: {
				targetId: "arc-a",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			},
			endBinding: {
				targetId: "arc-b",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			}
		}
		const negativeArc: Extract<WhiteboardElement, { readonly type: "arrow" }> = {
			...positiveArc,
			id: "ar-neg",
			bend: -50
		}

		const byId = createWhiteboardElementsMap([
			boxA,
			boxB,
			positiveArc,
			negativeArc
		])
		const geoPos = resolveWhiteboardArrowGeometry(positiveArc, byId)
		const geoNeg = resolveWhiteboardArrowGeometry(negativeArc, byId)

		expect(geoPos.kind).toBe("arc")
		expect(geoNeg.kind).toBe("arc")
		expect(geoPos.pathD).toContain("Q")
		expect(geoNeg.pathD).toContain("Q")

		// Traveling right (+x, 0): (dy, -dx) points UP (-y), (-dy, dx) points DOWN (+y)
		expect(geoPos.labelPoint.y).toBeLessThan(130)
		expect(geoNeg.labelPoint.y).toBeGreaterThan(130)
		expect(Math.abs(130 - geoPos.labelPoint.y)).toBeCloseTo(
			Math.abs(geoNeg.labelPoint.y - 130),
			1
		)
		// End tangent of upward-arching curve slopes downward (+y -> positive angle)
		expect(geoPos.endAngle).toBeGreaterThan(0)
		// End tangent of downward-arching curve slopes upward (-y -> negative angle)
		expect(geoNeg.endAngle).toBeLessThan(0)
	})

	it("routes bound elbow arrows strictly orthogonally with zero diagonal steps and clean outline contact", () => {
		const boxA = makeRect("el-a", 0, 0, 100, 60)
		const boxB = makeRect("el-b", 260, 140, 100, 60)
		const elbowArrow: Extract<WhiteboardElement, { readonly type: "arrow" }> = {
			...baseProps("ar-elbow"),
			type: "arrow",
			x: 0,
			y: 0,
			width: 10,
			height: 10,
			points: [
				[0, 0],
				[10, 0]
			],
			kind: "elbow",
			startArrowhead: null,
			endArrowhead: "arrow",
			startBinding: {
				targetId: "el-a",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			},
			endBinding: {
				targetId: "el-b",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			}
		}

		const byId = createWhiteboardElementsMap([boxA, boxB, elbowArrow])
		const geo = resolveWhiteboardArrowGeometry(elbowArrow, byId)
		expect(geo.kind).toBe("elbow")
		expect(geo.points.length).toBeGreaterThanOrEqual(3)

		// Every segment must be strictly horizontal or vertical
		for (let i = 1; i < geo.points.length; i++) {
			const prev = geo.points[i - 1]
			const curr = geo.points[i]
			expect(prev).toBeDefined()
			expect(curr).toBeDefined()
			if (prev !== undefined && curr !== undefined) {
				const isHoriz = Math.abs(curr.y - prev.y) < 1e-3
				const isVert = Math.abs(curr.x - prev.x) < 1e-3
				expect(isHoriz || isVert).toBe(true)
			}
		}

		const gap = 6 + elbowArrow.strokeWidth / 2
		expect(geo.startPoint.x).toBeCloseTo(100 + gap, 2)
		expect(geo.endPoint.x).toBeCloseTo(260 - gap, 2)

		// Same-side precise U-route (right -> right) must also remain 100% orthogonal
		const sameSideElbow: Extract<WhiteboardElement, { readonly type: "arrow" }> =
			{
				...elbowArrow,
				id: "ar-elbow-u",
				startBinding: {
					targetId: "el-a",
					normalizedAnchor: { x: 1, y: 0.5 },
					isPrecise: true
				},
				endBinding: {
					targetId: "el-b",
					normalizedAnchor: { x: 1, y: 0.5 },
					isPrecise: true
				}
			}
		const geoU = resolveWhiteboardArrowGeometry(sameSideElbow, byId)
		expect(geoU.points.length).toBe(4)
		for (let i = 1; i < geoU.points.length; i++) {
			const prev = geoU.points[i - 1]
			const curr = geoU.points[i]
			expect(prev).toBeDefined()
			expect(curr).toBeDefined()
			if (prev !== undefined && curr !== undefined) {
				expect(
					Math.abs(curr.y - prev.y) < 1e-3 || Math.abs(curr.x - prev.x) < 1e-3
				).toBe(true)
			}
		}
	})

	it("preserves current camera view across undoWhiteboardHistory and redoWhiteboardHistory", () => {
		const rect1 = makeRect("u-1", 10, 10, 80, 50)
		const rect2 = makeRect("u-2", 140, 10, 80, 50)
		let history = createWhiteboardHistoryState({
			...emptyWhiteboardScene(),
			view: { x: 0, y: 0, zoom: 1 }
		})
		history = pushWhiteboardHistory(history, {
			...history.present,
			elements: [rect1]
		})
		history = pushWhiteboardHistory(history, {
			...history.present,
			elements: [rect1, rect2]
		})
		// User pans and zooms after drawing
		const movedView = { x: -320, y: 185, zoom: 1.75 }
		history = {
			...history,
			present: {
				...history.present,
				view: movedView
			}
		}

		const afterUndo = undoWhiteboardHistory(history)
		expect(afterUndo.present.elements).toHaveLength(1)
		expect(afterUndo.present.view).toEqual(movedView)

		const afterSecondZoom = {
			...afterUndo,
			present: {
				...afterUndo.present,
				view: { x: 90, y: -40, zoom: 0.85 }
			}
		}
		const afterRedo = redoWhiteboardHistory(afterSecondZoom)
		expect(afterRedo.present.elements).toHaveLength(2)
		expect(afterRedo.present.view).toEqual({ x: 90, y: -40, zoom: 0.85 })
	})

	it.effect(
		"StemWhiteboardMachine supports multiplicative zoom factor and preserves camera across UndoScene/RedoScene",
		() =>
			Effect.gen(function*() {
				const rect1 = makeRect("m-1", 20, 20, 100, 60)
				const scene1: WhiteboardScene = {
					...emptyWhiteboardScene(),
					elements: [rect1]
				}
				const trace = yield* MachineTest.run(StemWhiteboardMachine, {
					input: emptyWhiteboardScene(),
					events: [
						{ _tag: "PushScene", scene: scene1 },
						{
							_tag: "AdjustZoom",
							delta: 0,
							factor: 1.5,
							anchorX: 400,
							anchorY: 300
						},
						{ _tag: "PanViewport", x: 110, y: -75 },
						{ _tag: "UndoScene" },
						{ _tag: "RedoScene" }
					]
				})
				yield* MachineTest.verify(StemWhiteboardMachine, trace)

				const afterFactorZoom = trace.steps[1]?.after.value
				expect(afterFactorZoom?.present.view?.zoom).toBe(1.5)
				expect(afterFactorZoom?.present.view?.x).toBe(-200)
				expect(afterFactorZoom?.present.view?.y).toBe(-150)

				const afterUndo = trace.steps[3]?.after.value
				expect(afterUndo?.present.elements).toHaveLength(0)
				expect(afterUndo?.present.view).toEqual({ x: 110, y: -75, zoom: 1.5 })

				const afterRedo = trace.steps[4]?.after.value
				expect(afterRedo?.present.elements).toHaveLength(1)
				expect(afterRedo?.present.view).toEqual({ x: 110, y: -75, zoom: 1.5 })
			})
	)

	it("computes fit-view centering an off-origin diagram inside a 1200x800 viewport and multiplicative zoom", () => {
		expect(computeWhiteboardFitView([], 1200, 800)).toEqual({
			x: 0,
			y: 0,
			zoom: 1
		})

		const offOriginElements: ReadonlyArray<WhiteboardElement> = [
			makeRect("off-1", 1000, 600, 200, 120),
			makeRect("off-2", 1400, 800, 200, 120)
		]
		const contentBounds = computeWhiteboardContentBounds(offOriginElements)
		expect(contentBounds).toEqual({ x: 1000, y: 600, width: 600, height: 320 })

		const fit = computeWhiteboardFitView(offOriginElements, 1200, 800, 72)
		expect(fit.zoom).toBe(1)
		const centerScreenX = fit.x + (1000 + 300) * fit.zoom
		const centerScreenY = fit.y + (600 + 160) * fit.zoom
		expect(centerScreenX).toBe(600)
		expect(centerScreenY).toBe(400)

		const hugeElements: ReadonlyArray<WhiteboardElement> = [
			makeRect("huge-1", 0, 0, 8000, 5000)
		]
		const hugeFit = computeWhiteboardFitView(hugeElements, 1200, 800, 72)
		expect(hugeFit.zoom).toBe(WHITEBOARD_ZOOM_MIN)

		const zoomed = applyWhiteboardZoom(emptyWhiteboardScene(), {
			delta: 0,
			factor: 1.25,
			anchorX: 600,
			anchorY: 400
		})
		expect(zoomed.view).toEqual({ x: -150, y: -100, zoom: 1.25 })
	})

	it("renders SVG markup with all 4 arrowheads, arc/elbow paths, rotation, embedded labels, and schema round-trip", () => {
		const boxA = makeRect("svg-a", 100, 100, 120, 70, {
			angle: 15,
			label: "Khối lượng m\n(kg)",
			fontSize: 15,
			note: "Vật nặng dao động"
		})
		const boxB = makeRect("svg-b", 380, 180, 120, 70, {
			label: "Lò xo k"
		})
		const arcArrow: Extract<WhiteboardElement, { readonly type: "arrow" }> = {
			...baseProps("svg-arc"),
			type: "arrow",
			x: 0,
			y: 0,
			width: 10,
			height: 10,
			points: [
				[0, 0],
				[10, 0]
			],
			kind: "arc",
			bend: 45,
			startArrowhead: "dot",
			endArrowhead: "triangle",
			label: "F_đh",
			startBinding: {
				targetId: "svg-a",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			},
			endBinding: {
				targetId: "svg-b",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			}
		}
		const elbowArrow: Extract<WhiteboardElement, { readonly type: "arrow" }> = {
			...baseProps("svg-elbow"),
			type: "arrow",
			x: 0,
			y: 0,
			width: 10,
			height: 10,
			points: [
				[0, 0],
				[10, 0]
			],
			kind: "elbow",
			startArrowhead: "bar",
			endArrowhead: "arrow",
			label: "Phản lực N",
			startBinding: {
				targetId: "svg-a",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			},
			endBinding: {
				targetId: "svg-b",
				normalizedAnchor: { x: 0.5, y: 0.5 }
			}
		}

		const scene: WhiteboardScene = {
			...emptyWhiteboardScene(),
			elements: [boxA, boxB, arcArrow, elbowArrow]
		}

		const decoded = decodeWhiteboardScene(encodeWhiteboardScene(scene))
		expect(decoded.elements).toHaveLength(4)
		expect(decoded.elements[0]?.note).toBe("Vật nặng dao động")
		if (decoded.elements[2]?.type === "arrow") {
			expect(decoded.elements[2].kind).toBe("arc")
			expect(decoded.elements[2].bend).toBe(45)
			expect(decoded.elements[2].startBinding?.targetId).toBe("svg-a")
			expect(decoded.elements[2].label).toBe("F_đh")
		}

		const svg = renderWhiteboardSceneToSvgMarkup(scene)
		expect(svg).toContain('transform="rotate(15 160 135)"')
		expect(svg).toContain("Khối lượng m")
		expect(svg).toContain("(kg)")
		expect(svg).toContain("Lò xo k")
		expect(svg).toContain("F_đh")
		expect(svg).toContain("Phản lực N")
		expect(svg).toContain(" Q ")

		// Verify all 4 arrowhead builders generate distinct valid SVG path commands
		expect(buildWhiteboardArrowheadPath(100, 50, 0, "arrow", 2)).toContain("L")
		expect(buildWhiteboardArrowheadPath(100, 50, 0, "triangle", 2)).toContain(
			"Z"
		)
		expect(buildWhiteboardArrowheadPath(100, 50, 0, "bar", 2)).toContain("M")
		expect(buildWhiteboardArrowheadPath(100, 50, 0, "dot", 2)).toContain("a ")
	})

	it.effect(
		"computes rotated AABB bounds accurately and keeps ClearScene on empty boards out of undo history",
		() =>
			Effect.gen(function* () {
				const rect90 = makeRect("rot-90", 0, 0, 100, 40, { angle: 90 })
				const b90 = getWhiteboardElementBounds(rect90)
				expect(b90.x).toBeCloseTo(30, 5)
				expect(b90.y).toBeCloseTo(-30, 5)
				expect(b90.width).toBeCloseTo(40, 5)
				expect(b90.height).toBeCloseTo(100, 5)

				const rect45 = makeRect("rot-45", 0, 0, 100, 100, { angle: 45 })
				const b45 = getWhiteboardElementBounds(rect45)
				const expectedSpan = Math.SQRT2 * 100
				expect(b45.width).toBeCloseTo(expectedSpan, 5)
				expect(b45.height).toBeCloseTo(expectedSpan, 5)

				const clearTrace = yield* MachineTest.run(StemWhiteboardMachine, {
					input: emptyWhiteboardScene(),
					events: [{ _tag: "ClearScene" }]
				})
				const finalSnapshot = clearTrace.steps[0]!.after.value
				expect(finalSnapshot.past).toHaveLength(0)
				expect(finalSnapshot.present.elements).toHaveLength(0)
			})
	)

	it("stays finite and safe when geometry helpers receive NaN, Infinity, or non-finite element fields", () => {
		const validRect = makeRect("finite-1", 40, 60, 120, 80)
		expect(
			computeWhiteboardFitView([validRect], 1000, 600, Number.NaN)
		).toEqual({
			x: 400,
			y: 200,
			zoom: 1
		})
		const infPadFit = computeWhiteboardFitView(
			[validRect],
			1000,
			600,
			Number.POSITIVE_INFINITY
		)
		expect(Number.isFinite(infPadFit.x)).toBe(true)
		expect(Number.isFinite(infPadFit.y)).toBe(true)
		expect(Number.isFinite(infPadFit.zoom)).toBe(true)

		const nanAngleRect = makeRect("nan-angle", 10, 20, 100, 50, {
			angle: Number.NaN
		})
		const infWidthRect = makeRect("inf-width", 10, 20, Number.POSITIVE_INFINITY, 50)
		const boundsWithPoison = computeWhiteboardContentBounds([
			validRect,
			nanAngleRect,
			infWidthRect
		])
		// Non-finite angle degrades safely to unrotated (0 deg) while Infinity width is skipped.
		expect(boundsWithPoison).toEqual({ x: 10, y: 20, width: 150, height: 120 })
		expect(computeWhiteboardContentBounds([infWidthRect])).toBeNull()

		expect(
			intersectRayWithShapeOutline(
				validRect,
				{ x: Number.NaN, y: 100 },
				{ x: 200, y: 100 }
			)
		).toBeNull()
		expect(
			intersectRayWithShapeOutline(
				validRect,
				{ x: 100, y: 100 },
				{ x: Number.POSITIVE_INFINITY, y: 100 }
			)
		).toBeNull()

		expect(
			hitTestWhiteboardElement(validRect, 100, 100, Number.NaN)
		).toBe(true)
		expect(
			hitTestWhiteboardElement(validRect, Number.NaN, 100, 4)
		).toBe(false)
		expect(
			buildWhiteboardArrowheadPath(Number.NaN, 10, 0, "arrow", 2)
		).toBe("")
		const finiteHead = buildWhiteboardArrowheadPath(100, 50, 0, "arrow", Number.NaN)
		expect(finiteHead).not.toContain("NaN")

		const infArrow: Extract<WhiteboardElement, { readonly type: "arrow" }> = {
			...baseProps("inf-arrow"),
			type: "arrow",
			x: 0,
			y: 0,
			width: 100,
			height: 10,
			strokeWidth: Number.NaN,
			points: [
				[0, 0],
				[Number.POSITIVE_INFINITY, 0]
			],
			startArrowhead: null,
			endArrowhead: "arrow"
		}
		const infGeo = resolveWhiteboardArrowGeometry(infArrow)
		expect(infGeo.pathD).not.toContain("NaN")
		expect(Number.isFinite(infGeo.startAngle)).toBe(true)
		expect(Number.isFinite(infGeo.endAngle)).toBe(true)
	})
})
