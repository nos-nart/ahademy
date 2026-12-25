import { describe, expect, it } from "vite-plus/test"
import {
	evaluateTikzScalarExpr,
	isTikz3DPlotCode,
	layoutChemfig,
	parseCircuitikzToPhysicsDiagram,
	parseTikz2D,
	parseTikz3DPlot,
	promoteStandaloneTexBlocks,
	splitGeometryInputStatements
} from "../src/core"

describe("@ahademy/comark-tikz DoS & parser bounds hardening", () => {
	it("handles 20,000 semicolons and deep expressions in evaluateTikzScalarExpr & lexer without stack overflow", () => {
		const startMs = Date.now()
		const statements = splitGeometryInputStatements([";".repeat(20_000)])
		expect(statements.length).toBeLessThanOrEqual(2048)

		expect(evaluateTikzScalarExpr("(".repeat(20_000))).toBeNull()
		expect(evaluateTikzScalarExpr("-".repeat(20_000) + "1")).toBe(1)
		expect(Date.now() - startMs).toBeLessThan(1000)
	})

	it("avoids quadratic rescanning on unclosed delimiters across 2D, CircuiTikZ, 3DPlot, and ChemFig", () => {
		const startMs = Date.now()

		const tikz2d = parseTikz2D(`\\draw ${"(".repeat(20_000)}`)
		expect(tikz2d.ok).toBe(false)

		const circuit = parseCircuitikzToPhysicsDiagram(
			`\\begin{circuitikz}\\draw ${"[".repeat(20_000)}\\end{circuitikz}`
		)
		expect(circuit.ok).toBe(false)

		const plot3d = parseTikz3DPlot(
			`\\tdplotsetmaincoords{70}{110}\n\\draw ${"(".repeat(20_000)}`
		)
		expect(plot3d.ok).toBe(false)

		const chem = layoutChemfig(`\\chemfig{${"(".repeat(20_000)}}`)
		expect(chem.atoms).toBeDefined()

		expect(Date.now() - startMs).toBeLessThan(1000)
	})

	it("clamps muxdemux pin counts and enforces cumulative \\foreach expansion & input char limits", () => {
		const startMs = Date.now()

		const clampedMux = parseCircuitikzToPhysicsDiagram(
			"\\begin{circuitikz}\\node[muxdemux, muxdemux def={Lh=999, NL=100000000, NR=999999, NT=500, NB=500, w=500}] (M) at (0,0) {};\\end{circuitikz}"
		)
		expect(clampedMux.ok).toBe(true)
		if (clampedMux.ok) {
			const ic = clampedMux.spec.circuitNodes?.find((n) => n.kind === "muxdemux")
			expect(ic?.muxdemux?.pins.length ?? 0).toBeLessThanOrEqual(128)
		}

		const nestedForeach = [
			"\\foreach \\a in {1,...,10}{",
			"  \\foreach \\b in {1,...,10}{",
			"    \\foreach \\c in {1,...,10}{",
			"      \\draw (\\a,\\b) -- (\\c,\\a);",
			"    }",
			"  }",
			"}"
		].join("\n")
		const foreachRes = parseTikz2D(nestedForeach)
		expect(foreachRes.ok).toBe(false)

		const oversized = "\\draw (0,0) -- (1,1);\n".repeat(4000)
		expect(oversized.length).toBeGreaterThan(65_536)
		expect(parseTikz2D(oversized).ok).toBe(false)
		expect(parseCircuitikzToPhysicsDiagram(oversized).ok).toBe(false)
		expect(parseTikz3DPlot(oversized).ok).toBe(false)
		expect(layoutChemfig(oversized).atoms).toEqual([])

		expect(Date.now() - startMs).toBeLessThan(1000)
	})

	it("terminates on unclosed chemfig braces, bounds power and circuit calc recursion, and blocks exponential foreach blowup", () => {
		const startMs = Date.now()

		expect(layoutChemfig("\\chemfig{").atoms).toBeDefined()
		expect(layoutChemfig("{").atoms).toBeDefined()
		expect(layoutChemfig("@{").atoms).toBeDefined()
		expect(layoutChemfig("*6({)").atoms).toBeDefined()

		expect(evaluateTikzScalarExpr(`${"1^".repeat(15_000)}1`)).toBeNull()

		const nestedCalc = `\\draw (${"$(".repeat(5000)}0,0${")$".repeat(5000)}) to[R] (1,0);`
		const circuitRes = parseCircuitikzToPhysicsDiagram(nestedCalc)
		expect(circuitRes.ok).toBe(false)

		const exponentialForeach =
			"\\foreach \\a in {0123456789}{\\foreach \\b in {\\a\\a\\a\\a\\a\\a\\a\\a\\a\\a}{\\foreach \\c in {\\b\\b\\b\\b\\b\\b\\b\\b\\b\\b}{\\foreach \\d in {\\c\\c\\c\\c\\c\\c\\c\\c\\c\\c}{\\foreach \\e in {\\d\\d\\d\\d\\d\\d\\d\\d\\d\\d}{\\node at (0,0) {\\e};}}}}}"
		const foreachRes = parseTikz2D(exponentialForeach)
		expect(foreachRes.ok).toBe(false)

		expect(Date.now() - startMs).toBeLessThan(1000)
	})

	it("handles 3D TikZ arc[/plot[ linearly, honors fill=none, parses nested cos() coords, ignores 2D node labels, and keeps standalone-tex linear", () => {
		const startMs = Date.now()
		parseTikz3DPlot(`\\draw ${"arc[".repeat(16_000)}`)
		parseTikz3DPlot(`\\draw ${"plot[".repeat(16_000)}`)
		promoteStandaloneTexBlocks("\\begin{tikzpicture}\n".repeat(4000))
		expect(Date.now() - startMs).toBeLessThan(1000)

		const fillNone = parseTikz3DPlot(
			"\\draw[->, fill=none] (0,0,0) -- (1,0,0) -- (1,1,0);"
		)
		expect(fillNone.ok).toBe(true)
		if (fillNone.ok) {
			expect(fillNone.spec.polygons).toHaveLength(0)
		}

		const cosCoord = parseTikz3DPlot(
			"\\coordinate (P) at (cos(60), sin(60), 0);\n\\draw (0,0,0) -- (P);"
		)
		expect(cosCoord.ok).toBe(true)

		expect(
			isTikz3DPlotCode(
				"\\begin{tikzpicture}\n\\draw (0,0) -- (2,0);\n\\node at (1,1) {$(1, 2, 3)$};\n\\end{tikzpicture}"
			)
		).toBe(false)

		const promoted = promoteStandaloneTexBlocks(
			"```math-2d```\n\n\\begin{tikzpicture}\n\\draw (0,0) -- (1,0);\n\\end{tikzpicture}"
		)
		expect(promoted).toContain("```tikz")
	})

	it("bounds chemfig submol expansion, preserves standalone-tex fence polarity, preserves foreach across scope, and keeps inline-renamed circles and through-point circles valid", () => {
		const submolBomb = [
			`\\definesubmol{b}{${"!a".repeat(200)}}`,
			`\\definesubmol{a}{${"C".repeat(2000)}}`,
			`\\chemfig{${"!b".repeat(10)}}`
		].join("\n")
		const chem = layoutChemfig(submolBomb)
		expect(chem.atoms[0]?.displayLabel.length ?? 0).toBeLessThanOrEqual(8192)

		const fenceDoc = [
			"\\begin{tikzpicture}",
			"prose",
			"```tex",
			"\\end{tikzpicture}",
			"```",
			"\\begin{tikzpicture}",
			"\\draw (0,0) -- (1,1);",
			"\\end{tikzpicture}"
		].join("\n")
		const promoted = promoteStandaloneTexBlocks(fenceDoc, { tikz: "tikz" })
		expect(promoted).toContain("```tikz\n\\begin{tikzpicture}\n\\draw (0,0) -- (1,1);")

		const stmts = splitGeometryInputStatements([
			"\\foreach \\x in {1,2} {",
			"\\begin{scope}",
			"\\draw (\\x,0) -- (\\x,1);",
			"\\end{scope}",
			"}"
		])
		expect(stmts.some((s) => s.cleaned.includes("\\foreach"))).toBe(true)

		const renamed = parseTikz2D(
			"\\begin{tikzpicture}\n\\draw (0,0) circle (2) coordinate (O);\n\\end{tikzpicture}"
		)
		expect(renamed.ok).toBe(true)
		if (renamed.ok) {
			expect(renamed.spec.points.map((p) => p.id)).toContain("O")
			expect(renamed.spec.circles?.[0]?.centerId).toBe("O")
		}

		const throughCircle = parseTikz2D(
			"\\tkzDefPoint(0,0){O}\n\\tkzDefPoint(1,0){A}\n\\tkzDrawCircle(O,A)"
		)
		expect(throughCircle.ok).toBe(true)
		if (throughCircle.ok) {
			const O = throughCircle.spec.points.find((p) => p.id === "O")
			const A = throughCircle.spec.points.find((p) => p.id === "A")
			const diameter = O && A ? Math.hypot(A.x - O.x, A.y - O.y) * 2 : 0
			expect(diameter).toBeLessThanOrEqual(280)
		}
	})

	it("keeps extreme 1e308 coordinates finite, preserves single-plus +(dx,dy) path origins, trims \\tkzDrawSegment spaces, and promotes \\chemfig options with nested braces", () => {
		const chemMult = layoutChemfig("\\chemfig{A-[,1e308]B}")
		expect(
			chemMult.atoms.every((a) => Number.isFinite(a.x) && Number.isFinite(a.y))
		).toBe(true)
		const chemAngle = layoutChemfig("\\chemfig{A-[:1e308]B}")
		expect(
			chemAngle.atoms.every((a) => Number.isFinite(a.x) && Number.isFinite(a.y))
		).toBe(true)

		const extreme2d = parseTikz2D("\\draw (1e308,0) -- (-1e308,0);")
		if (extreme2d.ok) {
			expect(
				extreme2d.spec.points.every(
					(p) => Number.isFinite(p.x) && Number.isFinite(p.y)
				)
			).toBe(true)
		}

		const extreme3d = parseTikz3DPlot(
			"\\tdplotsetmaincoords{70}{110}\n\\draw (1e308,0,0) -- (-1e308,0,0);"
		)
		if (extreme3d.ok) {
			expect(
				extreme3d.spec.segments.every(
					(s) =>
						Number.isFinite(s.x1) &&
						Number.isFinite(s.y1) &&
						Number.isFinite(s.x2) &&
						Number.isFinite(s.y2)
				)
			).toBe(true)
		}

		const extremeCirc = parseCircuitikzToPhysicsDiagram(
			"\\begin{circuitikz}\\draw (1e308,0) to[R] (-1e308,0);\\end{circuitikz}"
		)
		if (extremeCirc.ok) {
			expect(
				(extremeCirc.spec.circuitDipoles ?? []).every(
					(d) =>
						Number.isFinite(d.fromX) &&
						Number.isFinite(d.fromY) &&
						Number.isFinite(d.toX) &&
						Number.isFinite(d.toY)
				)
			).toBe(true)
		}

		// Single-plus +(dx, dy) keeps base position for subsequent chained segments
		const circSinglePlus = parseCircuitikzToPhysicsDiagram(
			"\\begin{circuitikz}\\draw (0,0) to[R] +(2,0) to[C] +(0,2);\\end{circuitikz}"
		)
		expect(circSinglePlus.ok).toBe(true)
		if (circSinglePlus.ok) {
			const dipoles = circSinglePlus.spec.circuitDipoles ?? []
			const res = dipoles.find((d) => d.kind === "resistor")
			const cap = dipoles.find((d) => d.kind === "capacitor")
			expect(res).toBeDefined()
			expect(cap).toBeDefined()
			expect(cap?.fromX).toBe(res?.toX)
		}

		const spacedSegment = parseTikz2D(
			"\\tkzDefPoint(0,0){A}\n\\tkzDefPoint(3,0){B}\n\\tkzDrawSegment(A, B)"
		)
		expect(spacedSegment.ok).toBe(true)
		if (spacedSegment.ok) {
			expect(spacedSegment.spec.segments.length).toBeGreaterThanOrEqual(1)
		}

		const promotedChem = promoteStandaloneTexBlocks(
			"\\chemfig[atom style={scale=0.8}]{H-O-H}",
			{ chemfig: "chemfig" }
		)
		expect(promotedChem).toContain("```chemfig\n\\chemfig[atom style={scale=0.8}]{H-O-H}\n```")
	})
})
