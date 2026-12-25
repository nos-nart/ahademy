import { Effect } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	decodeStemBlockFence,
	exportGeometrySpecToTikz,
	extractGeometrySpecFromAiResponse,
	formatGeometrySpecToDsl,
	GEOMETRY_AI_SYSTEM_PROMPT,
	generateLocalGeometryFromPrompt,
	makeMath3DPreset,
	makeMathGeometryPreset,
	parseGeometryDsl,
	projectMathGeometry2DToSvg,
	STUDENT_TUTOR_BASE_SYSTEM_PROMPT
} from "../src"

describe("geometry DSL, TikZ interop, and deterministic local generator", () => {
	it("round-trips all 5 2D presets and all 10 3D presets through formatGeometrySpecToDsl and parseGeometryDsl", () => {
		const presets2D = [
			"right_triangle",
			"isosceles_triangle",
			"circle_inscribed",
			"parallelogram",
			"trapezoid"
		] as const

		for (const preset of presets2D) {
			const original = makeMathGeometryPreset(preset)
			const dsl = formatGeometrySpecToDsl(original)
			const parsed = parseGeometryDsl(dsl, "math-geometry")
			expect(parsed.ok).toBe(true)
			if (parsed.ok && parsed.spec._tag === "math-geometry") {
				expect(parsed.spec.points.length).toBe(original.points.length)
				expect(parsed.spec.segments.length).toBe(original.segments.length)
				expect(parsed.spec.circles?.length ?? 0).toBe(original.circles?.length ?? 0)
				expect(parsed.spec.angles?.length ?? 0).toBe(original.angles?.length ?? 0)
			}
		}

		const presets3D = [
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

		for (const preset of presets3D) {
			const original = makeMath3DPreset(preset)
			const dsl = formatGeometrySpecToDsl(original)
			const parsed = parseGeometryDsl(dsl, "math-3d")
			expect(parsed.ok).toBe(true)
			if (parsed.ok && parsed.spec._tag === "math-3d") {
				expect(parsed.spec.vertices.length).toBe(original.vertices.length)
				expect(parsed.spec.edges.length).toBe(original.edges.length)
				expect(parsed.spec.curvedSolids?.length ?? 0).toBe(original.curvedSolids?.length ?? 0)
				expect(parsed.spec.heights?.length ?? 0).toBe(original.heights?.length ?? 0)
			}
		}
	})

	it("parses all concise 2D and 3D DSL directives and constraints", () => {
		const dsl2D = [
			"grid on",
			"point A 80 220 pos=bottom-left",
			"point B 300 220 pos=bottom-right",
			"point C 140 80 pos=top",
			"point M = midpoint(B, C)",
			"point H = foot(C, A, B)",
			"point P = ratio(A, C, 0.5)",
			"point O = circumcenter(A, B, C)",
			"circle c_o O through=A",
			"point K = on_circle(c_o, -45)",
			"point D = parallel(A, B, C)",
			"point I = intersection(A, M, B, P)",
			"seg A B tick=1 parallel=1",
			"seg C H dashed label=h",
			"poly A B C fill=primary",
			"right H C B",
			'angle A C B arc label="60^\\circ"'
		].join("\n")

		const parsed2D = parseGeometryDsl(dsl2D, "math-geometry")
		expect(parsed2D.ok).toBe(true)
		if (parsed2D.ok && parsed2D.spec._tag === "math-geometry") {
			expect(parsed2D.spec.showGrid).toBe(true)
			expect(parsed2D.spec.points).toHaveLength(10)
			expect(parsed2D.spec.points.find((p) => p.id === "M")?.constraint?._tag).toBe("midpoint")
			expect(parsed2D.spec.points.find((p) => p.id === "H")?.constraint?._tag).toBe(
				"perpendicular_foot"
			)
			expect(parsed2D.spec.points.find((p) => p.id === "P")?.constraint?._tag).toBe("ratio")
			expect(parsed2D.spec.points.find((p) => p.id === "O")?.constraint?._tag).toBe("circumcenter")
			expect(parsed2D.spec.points.find((p) => p.id === "K")?.constraint?._tag).toBe("on_circle")
			expect(parsed2D.spec.points.find((p) => p.id === "D")?.constraint?._tag).toBe(
				"parallel_offset"
			)
			expect(parsed2D.spec.points.find((p) => p.id === "I")?.constraint?._tag).toBe(
				"intersection_ll"
			)
			expect(parsed2D.spec.angles).toHaveLength(2)
		}

		const dsl3D = [
			"3d azimuth=40 elevation=25",
			"vertex S 0 0 3",
			"vertex A -1 -1 0",
			"vertex B 1 -1 0",
			"vertex C 0 1.4 0",
			"vertex M = midpoint(S, C)",
			"vertex G = centroid(A, B, C)",
			"edge S A dashed",
			"edge S B solid",
			"edge S C solid",
			"height S G label=h",
			"plane A B M",
			"solid cone center=0,0,0 r=1.2 h=2.5"
		].join("\n")

		const parsed3D = parseGeometryDsl(dsl3D, "math-3d")
		expect(parsed3D.ok).toBe(true)
		if (parsed3D.ok && parsed3D.spec._tag === "math-3d") {
			expect(parsed3D.spec.cameraAzimuthDeg).toBe(40)
			expect(parsed3D.spec.vertices.find((v) => v.id === "M")?.constraint?._tag).toBe("midpoint")
			expect(parsed3D.spec.vertices.find((v) => v.id === "G")?.constraint?._tag).toBe("centroid")
			expect(parsed3D.spec.crossSection).toEqual(["A", "B", "M"])
			expect(parsed3D.spec.heights).toHaveLength(1)
			expect(parsed3D.spec.curvedSolids).toHaveLength(1)
		}
	})

	it("parses TikZ and tkz-euclide commands and auto-fits into the 400x280 canvas", () => {
		const tikz = [
			"\\begin{tikzpicture}",
			"\\coordinate (A) at (0,0);",
			"\\tkzDefPoint(4,0){B}",
			"\\tkzDefPoint(0,3){C}",
			"\\coordinate (O) at (2,1.5);",
			"\\tkzDefMidPoint(B,C)\\tkzGetPoint{M}",
			"\\draw[dashed] (A) -- (B) -- (C) -- cycle;",
			"\\draw (O) circle (2.5);",
			"\\tkzDrawSegment(A,M)",
			"\\tkzDrawCircle[dashed](O,A)",
			"\\tkzMarkRightAngle(B,A,C)",
			"\\end{tikzpicture}"
		].join("\n")

		const parsed = parseGeometryDsl(tikz, "math-geometry")
		expect(parsed.ok).toBe(true)
		if (parsed.ok && parsed.spec._tag === "math-geometry") {
			expect(parsed.spec.points.map((p) => p.id)).toEqual(["A", "B", "C", "O", "M"])
			expect(parsed.spec.points.find((p) => p.id === "M")?.constraint).toEqual({
				_tag: "midpoint",
				aId: "B",
				bId: "C"
			})
			expect(parsed.spec.circles).toHaveLength(2)
			expect(parsed.spec.angles?.[0]).toEqual({
				id: "ang_1",
				vertexId: "A",
				fromId: "B",
				toId: "C",
				kind: "right"
			})
			for (const pt of parsed.spec.points) {
				expect(pt.x).toBeGreaterThanOrEqual(0)
				expect(pt.x).toBeLessThanOrEqual(400)
				expect(pt.y).toBeGreaterThanOrEqual(0)
				expect(pt.y).toBeLessThanOrEqual(280)
			}
			// Y-up (C at y=3) must flip above A (at y=0) on SVG canvas (smaller y)
			const ptA = parsed.spec.points.find((p) => p.id === "A")!
			const ptC = parsed.spec.points.find((p) => p.id === "C")!
			expect(ptC.y).toBeLessThan(ptA.y)
		}
	})

	it("exports 2D and 3D specs to standard TikZ and decodes non-JSON fences via decodeStemBlockFence", () => {
		const tikz2D = exportGeometrySpecToTikz(makeMathGeometryPreset("isosceles_triangle"))
		expect(tikz2D).toContain("\\begin{tikzpicture}[thick]")
		expect(tikz2D).toContain("($(")
		expect(tikz2D).toContain("!0.5!(")
		expect(tikz2D).toContain("\\pic[draw, angle radius=4mm")
		expect(tikz2D).toContain("{right angle=")
		const reparsed = parseGeometryDsl(tikz2D, "math-geometry")
		expect(reparsed.ok).toBe(true)

		for (const preset of [
			"right_triangle",
			"isosceles_triangle",
			"circle_inscribed",
			"parallelogram"
		] as const) {
			const original = makeMathGeometryPreset(preset)
			const exported = exportGeometrySpecToTikz(original)
			const parsedBack = parseGeometryDsl(exported, "math-geometry")
			expect(parsedBack.ok).toBe(true)
			if (parsedBack.ok && parsedBack.spec._tag === "math-geometry") {
				expect(parsedBack.spec.points.length).toBeGreaterThanOrEqual(original.points.length)
				expect(parsedBack.spec.segments.length).toBe(original.segments.length)
				expect((parsedBack.spec.angles ?? []).length).toBe((original.angles ?? []).length)
			}
		}

		const tikz3D = exportGeometrySpecToTikz(makeMath3DPreset("pyramid_sabcd"))
		expect(tikz3D).toContain("\\begin{tikzpicture}[thick]")
		expect(tikz3D).toContain("\\coordinate[label=above:{$S$}] (S)")
		expect(tikz3D).toContain("\\draw[dashed]")

		const decoded2D = Effect.runSync(
			decodeStemBlockFence("math-geometry", "point A 80 200\npoint B 300 200\nseg A B")
		)
		expect(decoded2D._tag).toBe("math-geometry")

		const decoded3D = Effect.runSync(
			decodeStemBlockFence("math-3d", "3d\nvertex S 0 0 3\nvertex A 1 0 0\nedge S A solid")
		)
		expect(decoded3D._tag).toBe("math-3d")

		const invalidError = Effect.runSync(
			Effect.flip(decodeStemBlockFence("math-geometry", "not_a_valid_directive foo bar"))
		)
		expect(invalidError._tag).toBe("InvalidStemBlockError")

		const mismatchedError = Effect.runSync(
			Effect.flip(decodeStemBlockFence("math-geometry", "3d\nvertex S 0 0 3"))
		)
		expect(mismatchedError._tag).toBe("InvalidStemBlockError")
	})

	it("parses standard TikZ triangles with \\coordinate[label=...], \\pic angle arcs, and inline edge nodes", () => {
		const tikz = [
			"\\begin{tikzpicture}[thick]",
			"  \\coordinate[label=below left:$A$] (A) at (0,0);",
			"  \\coordinate[label=below right:$B$] (B) at (5,0);",
			"  \\coordinate[label=above:$C$] (C) at (1.6,3);",
			'  \\pic[draw, angle radius=7mm, angle eccentricity=1.5, "$\\alpha$"] {angle=B--A--C};',
			'  \\pic[draw, angle radius=7mm, angle eccentricity=1.5, "$\\beta$"] {angle=C--B--A};',
			'  \\pic[draw, angle radius=6mm, angle eccentricity=1.6, "$\\gamma$"] {angle=A--C--B};',
			"  \\draw (A) -- node[below] {$c$} (B) -- node[above right] {$a$} (C) -- node[above left] {$b$} cycle;",
			"\\end{tikzpicture}"
		].join("\n")

		const parsed = parseGeometryDsl(tikz, "math-geometry")
		expect(parsed.ok).toBe(true)
		if (parsed.ok && parsed.spec._tag === "math-geometry") {
			const ptA = parsed.spec.points.find((p) => p.id === "A")
			const ptB = parsed.spec.points.find((p) => p.id === "B")
			const ptC = parsed.spec.points.find((p) => p.id === "C")
			expect(ptA?.labelPos).toBe("bottom-left")
			expect(ptB?.labelPos).toBe("bottom-right")
			expect(ptC?.labelPos).toBe("top")
			expect(parsed.spec.angles?.map((a) => ({ kind: a.kind, label: a.label }))).toEqual([
				{ kind: "arc", label: "\\alpha" },
				{ kind: "arc", label: "\\beta" },
				{ kind: "arc", label: "\\gamma" }
			])
			expect(
				parsed.spec.segments.map((s) => ({ from: s.from, to: s.to, label: s.label }))
			).toEqual([
				{ from: "A", to: "B", label: "c" },
				{ from: "B", to: "C", label: "a" },
				{ from: "C", to: "A", label: "b" }
			])
			expect(parsed.spec.polygons?.[0]?.vertexIds).toEqual(["A", "B", "C"])
		}
	})

	it("parses texer.org TikZ idioms (preamble, macros, polar/calc coords, multiline draw, fill dots/polygons, arcs)", () => {
		const texerTikz = [
			"\\documentclass[tikz,border=4pt]{standalone}",
			"\\usetikzlibrary{calc,angles,quotes}",
			"\\begin{tikzpicture}",
			"  \\pgfmathsetmacro{\\r}{3}",
			"  \\coordinate[label=below left:$A$] (A) at (0,0);",
			"  \\coordinate[label=below right:$B$] (B) at (4,0);",
			"  \\coordinate[label=above:$C$] (C) at (60:\\r);",
			"  \\coordinate[label=below:$H$] (H) at ($(A)!(C)!(B)$);",
			"  \\filldraw[fill=blue!15, draw=black]",
			"    (A) -- (B) -- (C) -- cycle;",
			"  \\draw[dashed] (C) -- node[right] {$h$} (H);",
			"  \\pic[draw, angle radius=4mm] {right angle=A--H--C};",
			"  \\draw (2,0) arc (0:60:2);",
			"  \\fill[black] (H) circle (1.5pt);",
			"\\end{tikzpicture}"
		].join("\n")

		const parsed = parseGeometryDsl(texerTikz, "math-geometry")
		expect(parsed.ok).toBe(true)
		if (parsed.ok && parsed.spec._tag === "math-geometry") {
			expect(parsed.spec.points.find((p) => p.id === "H")?.constraint).toEqual({
				_tag: "perpendicular_foot",
				pointId: "C",
				lineAId: "A",
				lineBId: "B"
			})
			expect(parsed.spec.polygons?.[0]?.fill).toBe("primary")
			expect(parsed.spec.segments.find((s) => s.label === "h")?.style).toBe("dashed")
			expect(parsed.spec.angles?.[0]?.kind).toBe("right")
			expect(parsed.spec.circles).toHaveLength(1)
			expect(parsed.spec.circles?.[0]?.startAngleDeg).toBe(0)
			expect(parsed.spec.circles?.[0]?.endAngleDeg).toBe(60)
		}
	})

	it("extracts geometry specs from AI responses and documents DSL in tutor prompt", () => {
		expect(GEOMETRY_AI_SYSTEM_PROMPT).toContain("math-geometry")
		expect(GEOMETRY_AI_SYSTEM_PROMPT).toContain("math-3d")
		expect(STUDENT_TUTOR_BASE_SYSTEM_PROMPT).toContain("midpoint")
		expect(STUDENT_TUTOR_BASE_SYSTEM_PROMPT).toContain("vertex")

		const aiText = [
			"<think>Build a right triangle</think>",
			"```math-geometry",
			"point A 90 220",
			"point B 90 70",
			"point C 310 220",
			"seg A B",
			"seg A C",
			"seg B C",
			"right A B C",
			"```"
		].join("\n")

		const extracted = extractGeometrySpecFromAiResponse(aiText, "math-geometry")
		expect(extracted?._tag).toBe("math-geometry")
		if (extracted?._tag === "math-geometry") {
			expect(extracted.points).toHaveLength(3)
			expect(extracted.angles?.[0]?.kind).toBe("right")
		}

		expect(extractGeometrySpecFromAiResponse("no geometry here", "math-geometry")).toBeNull()
	})

	it("generates Vietnamese and English 2D and 3D geometry deterministically", () => {
		const pyramid = generateLocalGeometryFromPrompt(
			"Hình chóp S.ABCD, SA vuông góc đáy, M trung điểm SC, thiết diện (ABM)"
		)
		expect(pyramid?._tag).toBe("math-3d")
		if (pyramid?._tag === "math-3d") {
			expect(pyramid.vertices.some((v) => v.id === "M")).toBe(true)
			expect(pyramid.vertices.find((v) => v.id === "M")?.constraint).toEqual({
				_tag: "midpoint",
				aId: "S",
				bId: "C"
			})
			expect(pyramid.heights).toContainEqual({ apexId: "S", footId: "A", label: "h" })
			expect(pyramid.crossSection).toEqual(["A", "B", "M"])
		}

		const cases: ReadonlyArray<{
			readonly prompt: string
			readonly expectedTag: "math-geometry" | "math-3d"
		}> = [
			{ prompt: "Tam giac vuong ABC voi duong cao AH", expectedTag: "math-geometry" },
			{ prompt: "Draw an inscribed angle on a circle", expectedTag: "math-geometry" },
			{ prompt: "Hinh binh hanh ABCD", expectedTag: "math-geometry" },
			{ prompt: "Hinh thang vuong ABCD", expectedTag: "math-geometry" },
			{ prompt: "Tu dien S.ABC co M trung diem BC", expectedTag: "math-3d" },
			{ prompt: "Lang tru tam giac ABC.A'B'C'", expectedTag: "math-3d" },
			{ prompt: "Hinh lap phuong ABCD.A'B'C'D'", expectedTag: "math-3d" },
			{ prompt: "Hinh non co duong cao SO", expectedTag: "math-3d" },
			{ prompt: "Cylinder with height h", expectedTag: "math-3d" },
			{ prompt: "Mat cau tam O", expectedTag: "math-3d" },
			{ prompt: "Hinh non cut", expectedTag: "math-3d" }
		]

		for (const item of cases) {
			const result = generateLocalGeometryFromPrompt(item.prompt)
			expect(result?._tag).toBe(item.expectedTag)
		}

		const baseTri = makeMathGeometryPreset("isosceles_triangle")
		const withCircumcenter = generateLocalGeometryFromPrompt("tam ngoai tiep O", baseTri)
		expect(withCircumcenter?._tag).toBe("math-geometry")
		if (withCircumcenter?._tag === "math-geometry") {
			expect(withCircumcenter.points.some((p) => p.id === "O")).toBe(true)
			expect(withCircumcenter.circles?.length).toBeGreaterThan(0)
		}
	})

	it("splits single-line semicolon-separated TikZ statements", () => {
		const singleLineTikz =
			"\\begin{tikzpicture}[thick] \\coordinate (A) at (0,0); \\coordinate (B) at (4,0); \\coordinate (C) at (2,3); \\draw (A) -- (B) -- (C) -- cycle; \\end{tikzpicture}"
		const parsed = parseGeometryDsl(singleLineTikz, "math-geometry")
		expect(parsed.ok).toBe(true)
		if (parsed.ok && parsed.spec._tag === "math-geometry") {
			expect(parsed.spec.points.map((p) => p.id)).toEqual(["A", "B", "C"])
			expect(parsed.spec.segments).toHaveLength(3)
		}
	})

	it("handles TikZ #1 macros, multiline boilerplate, coord aliasing, units, showDot, arcs, errors, and topological export", () => {
		const tikzOnly = [
			"\\begin{tikzpicture}[",
			"  thick,",
			"  pt/.style={label=#1}",
			"]",
			"\\tikzset{mybox/.style={label={above:#1}}}",
			"\\pgfmathsetmacro{\\len}{\\sqrt{9} cm}",
			"\\coordinate[label=below left:{$A,1$}] (A) at (0,0);",
			"\\coordinate (B) at (\\len, 0);",
			"\\coordinate (AliasA) at (A);",
			"\\coordinate[label=below right:{$C$}] (C) at (2, \\sin{30} cm + 1);",
			"\\draw (A) -- (B) node[near end] {$c$};",
			"\\draw (2,0) arc [start angle=0, delta angle=90, radius=2];",
			"\\end{tikzpicture}"
		].join("\n")

		const parsed = parseGeometryDsl(tikzOnly, "math-geometry")
		expect(parsed.ok).toBe(true)
		if (parsed.ok && parsed.spec._tag === "math-geometry") {
			// Aliasing (AliasA) at (A) preserves A and creates AliasA
			expect(parsed.spec.points.some((p) => p.id === "A")).toBe(true)
			expect(parsed.spec.points.some((p) => p.id === "AliasA")).toBe(true)
			expect(parsed.spec.points.find((p) => p.id === "A")?.label).toBe("A,1")
			// Segment node[near end] attaches to segment AB instead of vertex B
			expect(parsed.spec.segments.find((s) => s.from === "A" && s.to === "B")?.label).toBe("c")
			expect(parsed.spec.points.find((p) => p.id === "B")?.label).not.toBe("c")
			// Arc with delta angle creates 1 hidden center and zero orphan P# start point
			expect(parsed.spec.points.some((p) => /^P\d+$/.test(p.id))).toBe(false)
			expect(parsed.spec.circles).toHaveLength(1)
			expect(parsed.spec.circles?.[0]?.startAngleDeg).toBe(0)
			expect(parsed.spec.circles?.[0]?.endAngleDeg).toBe(90)
			// Re-export strips outer $ and braces labels containing commas
			const exported = exportGeometrySpecToTikz(parsed.spec)
			expect(exported).not.toContain("$$")
			expect(exported).toContain("[label=below left:{$A,1$}]")
		}

		// Preserve O.showDot === false on \draw (O) circle (r)
		const circleDotParsed = parseGeometryDsl(
			["point O 100 100 dot=false", "\\draw (O) circle (1);"].join("\n"),
			"math-geometry"
		)
		expect(circleDotParsed.ok).toBe(true)
		if (circleDotParsed.ok && circleDotParsed.spec._tag === "math-geometry") {
			expect(circleDotParsed.spec.points.find((p) => p.id === "O")?.showDot).toBe(false)
		}

		// Malformed macro & node report explicit errors instead of silent no-op
		const badMacro = parseGeometryDsl("\\pgfmathsetmacro{\\x}{unknown_fn(1)}", "math-geometry")
		expect(badMacro.ok).toBe(false)
		const badNode = parseGeometryDsl("\\node (X) {hello};", "math-geometry")
		expect(badNode.ok).toBe(false)

		// Export sorts constrained points topologically after their dependencies
		const outOfOrderSpec = makeMathGeometryPreset("right_triangle")
		const reversedSpec = {
			...outOfOrderSpec,
			points: [...outOfOrderSpec.points].reverse()
		}
		const topoTikz = exportGeometrySpecToTikz(reversedSpec)
		const idxA = topoTikz.indexOf("\\coordinate")
		const idxH = topoTikz.indexOf("(H) at ($(")
		if (idxH >= 0) {
			expect(idxA).toBeLessThan(idxH)
			expect(topoTikz.indexOf("(B)")).toBeLessThan(idxH)
			expect(topoTikz.indexOf("(C)")).toBeLessThan(idxH)
		}
	})

	it("parses TikZ triangles with incenter, \\foreach dot loops, and node directional offsets", () => {
		const incenterTikz = [
			"\\begin{tikzpicture}[thick]",
			"  % I = (aA + bB + cC) / (a + b + c) = (1.8959, 1.2051) and r = area / s = 1.2051; D, E, F are the feet of the perpendiculars from I",
			"  \\coordinate[label=below left:$A$] (A) at (0,0);",
			"  \\coordinate[label=below right:$B$] (B) at (5,0);",
			"  \\coordinate[label=above:$C$] (C) at (1.5,3.2);",
			"  \\coordinate (I) at (1.8959,1.2051);",
			"  \\coordinate[label=above right:$D$] (D) at (2.7091,2.0946);",
			"  \\coordinate[label=above left:$E$] (E) at (0.8047,1.7166);",
			"  \\coordinate[label=below:$F$] (F) at (1.8959,0);",
			"  \\draw[orange!85!black, thin] (A) -- (I) (B) -- (I) (C) -- (I);",
			"  \\draw[blue!70!black] (I) circle (1.2051);",
			"  \\draw (A) -- (B) -- (C) -- cycle;",
			"  \\draw[gray, thin] (I) -- (D) (I) -- (E) (I) -- node[right, pos=0.55, black] {$r$} (F);",
			"  \\pic[draw, thin, angle radius=1.8mm] {right angle=I--F--B};",
			"  \\pic[draw, thin, angle radius=1.8mm] {right angle=I--D--C};",
			"  \\pic[draw, thin, angle radius=1.8mm] {right angle=I--E--A};",
			"  \\fill (I) circle (1.8pt) node[left=3pt, yshift=3pt] {$I$};",
			"  \\foreach \\p in {A, B, C, D, E, F} \\fill (\\p) circle (1.5pt);",
			"\\end{tikzpicture}"
		].join("\n")

		const parsed = parseGeometryDsl(incenterTikz, "math-geometry")
		expect(parsed.ok).toBe(true)
		if (parsed.ok && parsed.spec._tag === "math-geometry") {
			expect(parsed.spec.points.map((p) => p.id)).toEqual(["A", "B", "C", "I", "D", "E", "F"])
			const ptI = parsed.spec.points.find((p) => p.id === "I")
			expect(ptI?.label).toBe("I")
			expect(ptI?.labelPos).toBe("left")
			expect(ptI?.showDot).toBe(true)
			for (const id of ["A", "B", "C", "D", "E", "F"]) {
				expect(parsed.spec.points.find((p) => p.id === id)?.showDot).toBe(true)
			}
			expect(parsed.spec.circles).toHaveLength(1)
			expect(parsed.spec.angles).toHaveLength(3)
			expect(parsed.spec.angles?.every((a) => a.kind === "right")).toBe(true)
			expect(parsed.spec.segments.find((s) => s.from === "I" && s.to === "F")?.label).toBe("r")
		}

		// Tuple variables, numeric step range, block body, and \node[label=...] {}
		const foreachVariants = [
			"\\begin{tikzpicture}",
			"  \\foreach \\x/\\y/\\name in {0/0/A, 4/0/B, 2/3/C} {",
			"    \\coordinate[label=below:$\\name$] (\\name) at (\\x,\\y);",
			"  }",
			"  \\foreach \\k in {0, 120, ..., 240} \\coordinate (V\\k) at (\\k:1);",
			"  \\node[circle, fill, label=below:$P$] (P) at (1,1) {};",
			"  \\draw (A) -- (B) -- (C) -- cycle;",
			"\\end{tikzpicture}"
		].join("\n")

		const variantsParsed = parseGeometryDsl(foreachVariants, "math-geometry")
		expect(variantsParsed.ok).toBe(true)
		if (variantsParsed.ok && variantsParsed.spec._tag === "math-geometry") {
			for (const id of ["A", "B", "C", "V0", "V120", "V240", "P"]) {
				expect(variantsParsed.spec.points.some((p) => p.id === id)).toBe(true)
			}
			const ptP = variantsParsed.spec.points.find((p) => p.id === "P")
			expect(ptP?.label).toBe("P")
			expect(ptP?.labelPos).toBe("bottom")
		}
	})

	it("parses coordinate grid, Stealth arrows, xcolor fills/strokes, curved arc labels, and keeps helper points invisible", () => {
		const rotationTikz = [
			"\\begin{tikzpicture}[thick]",
			"  \\draw[help lines] (-5,-1) grid (6,6);",
			"  \\draw[->, >=Stealth] (-5,0) -- (6.5,0) node[right] {$x$};",
			"  \\draw[->, >=Stealth] (0,-1) -- (0,6.5) node[above] {$y$};",
			"  \\coordinate[label=below left:$O$] (O) at (0,0);",
			"  \\coordinate[label=left:$A$] (A) at (1,1.5);",
			"  \\coordinate[label=below right:$B$] (B) at (4,0.8);",
			"  \\coordinate[label=above right:$C$] (C) at (4,2.5);",
			"  \\coordinate[label=below:$A'$] (Ap) at (-1.5,1);",
			"  \\coordinate[label=right:$B'$] (Bp) at (-0.8,4);",
			"  \\coordinate[label=left:$C'$] (Cp) at (-2.5,4);",
			"  \\fill[blue!15] (A) -- (B) -- (C) -- cycle;",
			"  \\draw[thick, blue!70!black] (A) -- (B) -- (C) -- cycle;",
			"  \\fill[orange!20] (Ap) -- (Bp) -- (Cp) -- cycle;",
			"  \\draw[thick, orange!80!black] (Ap) -- (Bp) -- (Cp) -- cycle;",
			"  \\draw[dashed, gray] (O) -- (C) (O) -- (Cp);",
			"  \\pic[draw, angle radius=4mm] {right angle=C--O--Cp};",
			"  \\draw[->, >=Stealth, gray!70!black] (4,2.5) arc (32:122:4.72) node[midway, above] {$90^\\circ$};",
			"  \\fill (O) circle (1.8pt);",
			"\\end{tikzpicture}"
		].join("\n")

		const parsed = parseGeometryDsl(rotationTikz, "math-geometry")
		expect(parsed.ok).toBe(true)
		if (parsed.ok && parsed.spec._tag === "math-geometry") {
			// Zero phantom P# or C# labels
			expect(parsed.spec.points.every((p) => !/^(?:P|C)\d+$/.test(p.label ?? ""))).toBe(true)
			expect(parsed.spec.points.find((p) => p.id === "O")?.showDot).toBe(true)
			expect(parsed.spec.points.find((p) => p.id === "A")?.showDot).toBe(false)
			expect(parsed.spec.coordinateGrid).toBeDefined()

			// Arrows & colors preserved on axes, triangles, dashed rays, and curved arc
			const arrowSegs = parsed.spec.segments.filter((s) => s.arrow === "end")
			expect(arrowSegs).toHaveLength(2)
			expect(parsed.spec.polygons?.[0]?.fillColor).toBe("#1d4ed8")
			expect(parsed.spec.polygons?.[1]?.fillColor).toBe("#ea580c")
			const blueEdge = parsed.spec.segments.find((s) => s.from === "A" && s.to === "B")
			expect(blueEdge?.strokeColor).toBe("#193da4")
			const orangeEdge = parsed.spec.segments.find((s) => s.from === "Ap" && s.to === "Bp")
			expect(orangeEdge?.strokeColor).toBe("#be4b12")
			const arc = parsed.spec.circles?.[0]
			expect(arc?.arrow).toBe("end")
			expect(arc?.label).toBe("90^\\circ")
			expect(arc?.startAngleDeg).toBe(32)
			expect(arc?.endAngleDeg).toBe(122)

			const projected = projectMathGeometry2DToSvg(parsed.spec)
			expect(projected.points.every((p) => !/^(?:P|C)\d+$/.test(p.label))).toBe(true)
			// Arc upper bounds stay well above the bottom axis
			expect(projected.bounds.height).toBeLessThan(360)
		}
	})

	it("preserves circle id and centerId on circle_inscribed round-trip, enforces StemBlockSpec decode, and bounds input length", async () => {
		const preset = makeMathGeometryPreset("circle_inscribed")
		const dsl = formatGeometrySpecToDsl(preset)
		const parsed = parseGeometryDsl(dsl)
		expect(parsed.ok).toBe(true)
		if (parsed.ok && parsed.spec._tag === "math-geometry") {
			expect(parsed.spec.circles?.[0]).toMatchObject({
				id: "c_o",
				centerId: "O",
				radius: 95
			})
			expect(projectMathGeometry2DToSvg(parsed.spec).circles).toHaveLength(1)
		}

		const badLabelRes = await Effect.runPromise(
			Effect.result(decodeStemBlockFence("math-3d", 'vertex A 0 0 0 label=""'))
		)
		expect(badLabelRes._tag).toBe("Failure")

		const oversizedRes = parseGeometryDsl("point A 0 0\n".repeat(7000))
		expect(oversizedRes.ok).toBe(false)
	})
})
