import { describe, expect, it } from "vite-plus/test"
import {
	evaluateTikzScalarExpr,
	layoutChemfig,
	parseCircuitikzToPhysicsDiagram,
	parseTikz2D,
	parseTikz3DPlot,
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
})
