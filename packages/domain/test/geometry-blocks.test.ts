import { Effect } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	decodeStemBlockFence,
	decodeWhiteboardScene,
	encodeWhiteboardScene,
	formatSvgLatexLabel,
	getWhiteboardElementBounds,
	hitTestWhiteboardElement,
	makeMath3DPreset,
	makeMathGeometryPreset,
	type Math3DBlockSpec,
	type MathGeometryBlockSpec,
	projectMath3DToSvg,
	projectMathGeometry2DToSvg,
	renderWhiteboardSceneToSvgMarkup,
	resolveGeometry2DPointDrag,
	segmentIntersectsWhiteboardElement,
	snapGeometry2DCandidate,
	solveMath3DVertices,
	solveMathGeometry2DPoints,
	type WhiteboardElement,
	type WhiteboardScene
} from "../src"

describe("geometry blocks and whiteboard integration", () => {
	it("decodes and projects all 2D Euclidean presets with right-angle, tick, parallel, circle, and outward labels", () => {
		const presets = [
			"right_triangle",
			"isosceles_triangle",
			"circle_inscribed",
			"parallelogram",
			"trapezoid"
		] as const

		for (const preset of presets) {
			const spec = makeMathGeometryPreset(preset)
			const rawJson = JSON.stringify({ _tag: "math-geometry", preset })
			const decoded = Effect.runSync(decodeStemBlockFence("math-geometry", rawJson))
			expect(decoded._tag).toBe("math-geometry")
			const proj = projectMathGeometry2DToSvg(spec)
			expect(proj.viewBox).toBe("0 0 400 280")
			expect(proj.points.length).toBeGreaterThanOrEqual(4)
			expect(proj.segments.length).toBeGreaterThanOrEqual(4)
		}

		const rt = projectMathGeometry2DToSvg(makeMathGeometryPreset("right_triangle"))
		expect(rt.angles).toHaveLength(2)
		expect(rt.angles[0]?.pathD).toMatch(/^M .+ L .+ L .+$/)
		const pointA = rt.points.find((p) => p.id === "A")
		expect(pointA).toBeDefined()
		// A sits at bottom-left of hypotenuse/sides so auto outward label pushes left/bottom from vertex
		expect(pointA!.labelX).toBeLessThan(pointA!.x)
		expect(pointA!.labelY).toBeGreaterThan(pointA!.y)

		const iso = projectMathGeometry2DToSvg(makeMathGeometryPreset("isosceles_triangle"))
		expect(iso.segments.find((s) => s.id === "s_ab")?.tickLines).toHaveLength(1)
		expect(iso.segments.find((s) => s.id === "s_bm")?.tickLines).toHaveLength(2)

		const circ = projectMathGeometry2DToSvg(makeMathGeometryPreset("circle_inscribed"))
		expect(circ.circles).toHaveLength(1)
		expect(circ.circles[0]?.r).toBeCloseTo(95, 1)

		const para = projectMathGeometry2DToSvg(makeMathGeometryPreset("parallelogram"))
		expect(para.segments.find((s) => s.id === "s_ab")?.parallelPaths).toHaveLength(1)
		expect(para.segments.find((s) => s.id === "s_ad")?.parallelPaths).toHaveLength(2)
	})

	it("decodes all 10 3D presets and projects curved solids with front/back paths, silhouettes, and height foot marks", () => {
		const presets = [
			"pyramid_sabcd",
			"tetrahedron_sabc",
			"prism_abca1b1c1",
			"cube_abcd_a1b1c1d1",
			"rectangular_box",
			"cone",
			"cylinder",
			"sphere",
			"frustum_cone",
			"axes_oxyz"
		] as const

		for (const preset of presets) {
			const spec = makeMath3DPreset(preset)
			const decoded = Effect.runSync(
				decodeStemBlockFence("math-3d", JSON.stringify({ _tag: "math-3d", preset }))
			)
			expect(decoded._tag).toBe("math-3d")
			if (decoded._tag === "math-3d") {
				expect(decoded.preset).toBe(preset)
			}
			const proj = projectMath3DToSvg(spec)
			expect(proj.viewBox).toBe("0 0 320 240")
		}

		const coneProj = projectMath3DToSvg(makeMath3DPreset("cone"))
		expect(coneProj.curvedSolids2D).toHaveLength(1)
		expect(coneProj.curvedSolids2D[0]!.frontPaths.length).toBeGreaterThan(0)
		expect(coneProj.curvedSolids2D[0]!.backDashedPaths.length).toBeGreaterThan(0)
		expect(coneProj.curvedSolids2D[0]!.silhouetteLines).toHaveLength(2)
		expect(coneProj.heightFootMarks2D).toHaveLength(1)

		const cylProj = projectMath3DToSvg(makeMath3DPreset("cylinder"))
		expect(cylProj.curvedSolids2D[0]!.frontPaths.length).toBeGreaterThanOrEqual(2)
		expect(cylProj.curvedSolids2D[0]!.backDashedPaths.length).toBeGreaterThan(0)
		expect(cylProj.curvedSolids2D[0]!.silhouetteLines).toHaveLength(2)

		const sphereProj = projectMath3DToSvg(makeMath3DPreset("sphere"))
		expect(sphereProj.curvedSolids2D[0]!.sphereOutline?.r).toBeGreaterThan(40)
		expect(sphereProj.curvedSolids2D[0]!.backDashedPaths.length).toBeGreaterThan(0)

		const rotatedCone = projectMath3DToSvg({
			...makeMath3DPreset("cone"),
			cameraAzimuthDeg: 110
		})
		expect(rotatedCone.vertices2D.find((v) => v.id === "M")?.x).not.toBe(
			coneProj.vertices2D.find((v) => v.id === "M")?.x
		)
	})

	it("supports WhiteboardGeometryElement persistence, bounds, hit-testing, intersection, and SVG export", () => {
		const geomEl: WhiteboardElement = {
			id: "geom-1",
			type: "geometry",
			x: 100,
			y: 80,
			width: 340,
			height: 240,
			angle: 0,
			stroke: "ink",
			fill: "none",
			fillStyle: "hachure",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 1,
			edges: "sharp",
			opacity: 100,
			seed: 1,
			spec: makeMath3DPreset("cone")
		}

		const scene: WhiteboardScene = {
			version: 1,
			elements: [geomEl],
			background: "dots",
			view: null
		}

		const decoded = decodeWhiteboardScene(encodeWhiteboardScene(scene))
		expect(decoded.elements).toHaveLength(1)
		expect(decoded.elements[0]?.type).toBe("geometry")

		const bounds = getWhiteboardElementBounds(geomEl)
		expect(bounds).toEqual({ x: 100, y: 80, width: 340, height: 240 })
		expect(hitTestWhiteboardElement(geomEl, 250, 180, 0)).toBe(true)
		expect(hitTestWhiteboardElement(geomEl, 20, 20, 0)).toBe(false)
		expect(segmentIntersectsWhiteboardElement(geomEl, 90, 200, 120, 200, 2)).toBe(true)

		const svg = renderWhiteboardSceneToSvgMarkup(decoded)
		expect(svg).toContain("<svg")
		expect(svg).toContain('stroke-dasharray="5,5"')
	})

	it("encodes preset constraints and exposes constraintTag in 2D SVG projection", () => {
		const rightTri = makeMathGeometryPreset("right_triangle")
		expect(rightTri.points.find((p) => p.id === "H")?.constraint).toEqual({
			_tag: "perpendicular_foot",
			pointId: "A",
			lineAId: "B",
			lineBId: "C"
		})
		const rtProj = projectMathGeometry2DToSvg(rightTri)
		expect(rtProj.points.find((p) => p.id === "H")?.constraintTag).toBe("perpendicular_foot")
		expect(rtProj.points.find((p) => p.id === "A")?.constraintTag).toBeUndefined()

		const iso = makeMathGeometryPreset("isosceles_triangle")
		expect(iso.points.find((p) => p.id === "M")?.constraint).toEqual({
			_tag: "midpoint",
			aId: "B",
			bId: "C"
		})

		const circ = makeMathGeometryPreset("circle_inscribed")
		expect(circ.circles?.[0]).toEqual({ id: "c_o", centerId: "O", radius: 95, style: "solid" })
		expect(circ.points.find((p) => p.id === "A")?.constraint).toEqual({
			_tag: "on_circle",
			circleId: "c_o",
			angleDeg: 180
		})
		expect(circ.points.find((p) => p.id === "B")?.constraint).toEqual({
			_tag: "on_circle",
			circleId: "c_o",
			angleDeg: 0
		})
		expect(circ.points.find((p) => p.id === "C")?.constraint).toEqual({
			_tag: "on_circle",
			circleId: "c_o",
			angleDeg: -120
		})

		const para = makeMathGeometryPreset("parallelogram")
		expect(para.points.find((p) => p.id === "D")?.constraint).toEqual({
			_tag: "parallel_offset",
			baseId: "A",
			vecFromId: "B",
			vecToId: "C"
		})
	})

	it("formats SVG LaTeX labels cleanly for roots, degrees, Greek symbols, and subscripts", () => {
		expect(formatSvgLatexLabel("$a\\sqrt{2}$")).toBe("a√2")
		expect(formatSvgLatexLabel("\\sqrt{a+b}")).toBe("√(a+b)")
		expect(formatSvgLatexLabel("60^\\circ")).toBe("60°")
		expect(formatSvgLatexLabel("45^o")).toBe("45°")
		expect(formatSvgLatexLabel("\\alpha + \\beta + \\pi + \\omega")).toBe("α + β + π + ω")
		expect(formatSvgLatexLabel("$A_1$")).toBe("A₁")
		expect(formatSvgLatexLabel("x_{12}")).toBe("x₁₂")
	})

	it("solves all 7 2D point constraints including multi-pass chained dependencies", () => {
		const spec: MathGeometryBlockSpec = {
			_tag: "math-geometry",
			preset: "custom",
			points: [
				{ id: "A", x: 100, y: 200 },
				{ id: "B", x: 300, y: 200 },
				{ id: "C", x: 100, y: 80 },
				{
					id: "M",
					x: 0,
					y: 0,
					constraint: { _tag: "midpoint", aId: "A", bId: "B" }
				},
				{
					id: "R",
					x: 0,
					y: 0,
					constraint: { _tag: "ratio", aId: "A", bId: "B", t: 0.25 }
				},
				{
					id: "H",
					x: 0,
					y: 0,
					constraint: { _tag: "perpendicular_foot", pointId: "A", lineAId: "B", lineBId: "C" }
				},
				{
					id: "D",
					x: 0,
					y: 0,
					constraint: { _tag: "parallel_offset", baseId: "C", vecFromId: "A", vecToId: "B" }
				},
				{
					id: "I",
					x: 0,
					y: 0,
					constraint: {
						_tag: "intersection_ll",
						a1Id: "A",
						a2Id: "D",
						b1Id: "B",
						b2Id: "C"
					}
				},
				{
					id: "O",
					x: 0,
					y: 0,
					constraint: { _tag: "circumcenter", aId: "A", bId: "B", cId: "C" }
				},
				{
					id: "K",
					x: 0,
					y: 0,
					constraint: { _tag: "on_circle", circleId: "c1", angleDeg: -90 }
				},
				{
					id: "N",
					x: 0,
					y: 0,
					constraint: { _tag: "midpoint", aId: "M", bId: "H" }
				}
			],
			segments: [{ id: "s_ab", from: "A", to: "B", style: "solid" }],
			circles: [{ id: "c1", centerId: "O", radius: 50, style: "solid" }]
		}

		const solved = solveMathGeometry2DPoints(spec)
		expect(solved.get("M")).toEqual({ x: 200, y: 200 })
		expect(solved.get("R")).toEqual({ x: 150, y: 200 })
		expect(solved.get("D")).toEqual({ x: 300, y: 80 })
		expect(solved.get("I")).toEqual({ x: 200, y: 140 })
		expect(solved.get("O")).toEqual({ x: 200, y: 140 })
		expect(solved.get("K")?.x).toBeCloseTo(200, 4)
		expect(solved.get("K")?.y).toBeCloseTo(90, 4)

		const h = solved.get("H")!
		const a = solved.get("A")!
		const b = solved.get("B")!
		const c = solved.get("C")!
		const dot = (h.x - a.x) * (c.x - b.x) + (h.y - a.y) * (c.y - b.y)
		expect(dot).toBeCloseTo(0, 4)

		const n = solved.get("N")!
		expect(n.x).toBeCloseTo((200 + h.x) / 2, 4)
		expect(n.y).toBeCloseTo((200 + h.y) / 2, 4)
	})

	it("handles 2D snapping priority and constraint-preserving drag cascades", () => {
		const rt = makeMathGeometryPreset("right_triangle")
		expect(snapGeometry2DCandidate(rt, 93, 218).kind).toBe("point")
		const midSnap = snapGeometry2DCandidate(rt, 90, 145)
		expect(midSnap).toEqual({
			kind: "midpoint",
			segmentId: "s_ab",
			aId: "A",
			bId: "B",
			x: 90,
			y: 145
		})

		const circ = makeMathGeometryPreset("circle_inscribed")
		const rimSnap = snapGeometry2DCandidate(circ, 200, 50)
		expect(rimSnap.kind).toBe("on_circle")
		expect(snapGeometry2DCandidate(circ, 20, 20).kind).toBe("free")

		const movedRt = resolveGeometry2DPointDrag(rt, "A", 120, 240, 5)
		const movedA = movedRt.points.find((p) => p.id === "A")!
		const movedH = movedRt.points.find((p) => p.id === "H")!
		expect(movedA.x).toBe(120)
		expect(movedA.y).toBe(240)
		expect(movedH.x).not.toBe(159.8)

		const rotatedCirc = resolveGeometry2DPointDrag(circ, "C", 200, 50, 5)
		const movedC = rotatedCirc.points.find((p) => p.id === "C")!
		expect(movedC.constraint).toEqual({ _tag: "on_circle", circleId: "c_o", angleDeg: -90 })
		expect(movedC.x).toBe(200)
		expect(movedC.y).toBe(50)

		const ratioSpec: MathGeometryBlockSpec = {
			_tag: "math-geometry",
			preset: "custom",
			points: [
				{ id: "A", x: 100, y: 100 },
				{ id: "B", x: 300, y: 100 },
				{ id: "P", x: 200, y: 100, constraint: { _tag: "ratio", aId: "A", bId: "B", t: 0.5 } }
			],
			segments: [{ id: "s_ab", from: "A", to: "B", style: "solid" }]
		}
		const draggedRatio = resolveGeometry2DPointDrag(ratioSpec, "P", 150, 140)
		const draggedP = draggedRatio.points.find((p) => p.id === "P")!
		expect(draggedP.constraint).toEqual({ _tag: "ratio", aId: "A", bId: "B", t: 0.25 })
		expect(draggedP.x).toBe(150)
		expect(draggedP.y).toBe(100)
	})

	it("solves 3D vertex constraints and formats 3D LaTeX labels", () => {
		const spec3d: Math3DBlockSpec = {
			_tag: "math-3d",
			preset: "custom",
			vertices: [
				{ id: "A", position: [0, 0, 0], labelLatex: "$A_1$" },
				{ id: "B", position: [3, 0, 0], labelLatex: "B" },
				{ id: "C", position: [0, 3, 0], labelLatex: "C" },
				{
					id: "M",
					position: [0, 0, 0],
					labelLatex: "M",
					constraint: { _tag: "midpoint", aId: "A", bId: "B" }
				},
				{
					id: "P",
					position: [0, 0, 0],
					labelLatex: "P",
					constraint: { _tag: "ratio", aId: "A", bId: "C", t: 0.5 }
				},
				{
					id: "G",
					position: [0, 0, 0],
					labelLatex: "G",
					constraint: { _tag: "centroid", vertexIds: ["A", "B", "C"] }
				}
			],
			edges: [{ from: "A", to: "B", style: "solid" }],
			angles: [{ vertexId: "A", fromId: "B", toId: "C", label: "\\alpha" }],
			cameraAzimuthDeg: 35,
			cameraElevationDeg: 24
		}

		const solved = solveMath3DVertices(spec3d)
		expect(solved.find((v) => v.id === "M")?.position).toEqual([1.5, 0, 0])
		expect(solved.find((v) => v.id === "P")?.position).toEqual([0, 1.5, 0])
		expect(solved.find((v) => v.id === "G")?.position).toEqual([1, 1, 0])

		const proj = projectMath3DToSvg(spec3d)
		expect(proj.vertices2D.find((v) => v.id === "A")?.labelLatex).toBe("A₁")
		expect(proj.angles2D[0]?.label).toBe("α")
	})

	it("auto-expands 2D viewBox and bounds when circles extend outside the default 400x280 canvas", () => {
		const baseRt = makeMathGeometryPreset("right_triangle")
		const baseProj = projectMathGeometry2DToSvg(baseRt)
		expect(baseProj.viewBox).toBe("0 0 400 280")
		expect(baseProj.bounds).toEqual({ minX: 0, minY: 0, width: 400, height: 280 })

		const expandedSpec = {
			...baseRt,
			circles: [
				{ id: "c_b", centerId: "B", throughPointId: "H", style: "solid" as const },
				{ id: "c_c", centerId: "C", throughPointId: "H", style: "solid" as const }
			]
		}
		const expandedProj = projectMathGeometry2DToSvg(expandedSpec)
		expect(expandedProj.bounds.minY).toBeLessThan(0)
		expect(expandedProj.bounds.minX + expandedProj.bounds.width).toBeGreaterThan(400)
		expect(expandedProj.bounds.minY + expandedProj.bounds.height).toBeGreaterThan(280)
		expect(expandedProj.viewBox).toBe(
			`${expandedProj.bounds.minX} ${expandedProj.bounds.minY} ${expandedProj.bounds.width} ${expandedProj.bounds.height}`
		)
	})

	it("fits expanded 2D geometry bounds including negative minX/minY inside Whiteboard SVG export", () => {
		const baseRt = makeMathGeometryPreset("right_triangle")
		const overflowingSpec: MathGeometryBlockSpec = {
			...baseRt,
			circles: [{ id: "c_ac", centerId: "A", throughPointId: "C", style: "solid" }]
		}
		const proj = projectMathGeometry2DToSvg(overflowingSpec)
		expect(proj.bounds.minX).toBeLessThan(0)
		expect(proj.bounds.minY).toBeLessThan(0)
		expect(proj.bounds.width).toBeGreaterThan(400)
		expect(proj.bounds.height).toBeGreaterThan(280)

		const el: WhiteboardElement = {
			id: "wb-overflow-geom",
			type: "geometry",
			x: 40,
			y: 30,
			width: 300,
			height: 210,
			angle: 0,
			stroke: "blue",
			fill: "none",
			fillStyle: "solid",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 0,
			edges: "sharp",
			opacity: 100,
			seed: 1,
			spec: overflowingSpec
		}
		const scene: WhiteboardScene = {
			version: 1,
			elements: [el],
			background: "none",
			view: null
		}
		const svgMarkup = renderWhiteboardSceneToSvgMarkup(scene)
		const expectedScaleX = Math.round((300 / proj.bounds.width) * 10000) / 10000
		const expectedScaleY = Math.round((210 / proj.bounds.height) * 10000) / 10000
		expect(svgMarkup).toContain(
			`transform="translate(40 30) scale(${expectedScaleX} ${expectedScaleY}) translate(${-proj.bounds.minX} ${-proj.bounds.minY})"`
		)
	})

	it("normalizes extreme arc sweep angles in O(1) without hanging", () => {
		const spec: MathGeometryBlockSpec = {
			_tag: "math-geometry",
			preset: "custom",
			points: [{ id: "O", x: 200, y: 140 }],
			segments: [],
			circles: [
				{
					id: "c_huge",
					centerId: "O",
					radius: 60,
					style: "solid",
					startAngleDeg: 0,
					endAngleDeg: 1e12
				}
			]
		}
		const proj = projectMathGeometry2DToSvg(spec)
		expect(proj.circles).toHaveLength(1)
		expect(proj.circles[0]?.arcPathD).toMatch(/^M .+ A 60 60 0 /)
	})
})
