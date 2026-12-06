// @vitest-environment jsdom
import { render } from "@testing-library/react"
import { describe, expect, it } from "vite-plus/test"
import {
	layoutChem2D,
	StemMarkdownRenderer
} from "../src/index"

describe("chemfig and circuitikz rendering", () => {
	it("parses chemfig chains, branches, stereo wedges, aromatic rings, ring closures, and reaction schemes", () => {
		const benzene = layoutChem2D("\\chemfig{**6(------)}")
		expect(benzene.resolved.inputKind).toBe("chemfig")
		expect(benzene.ringCircles).toHaveLength(1)
		expect(benzene.bonds).toHaveLength(6)
		expect(benzene.isSkeletal).toBe(true)

		const phenol = layoutChem2D("\\chemname{\\chemfig{*6(-=(-OH)-=-=)}}{Phenol}")
		expect(phenol.resolved.inferredName).toBe("Phenol")
		expect(phenol.bonds.some((b) => b.order === 2 && b.doubleSide === "left")).toBe(true)
		expect(phenol.atoms.some((a) => a.displayLabel === "OH")).toBe(true)

		const wedgeMol = layoutChem2D("\\chemfig{C(-[:150]H)(-[:210]H)(<[2]F)(>:[6]Cl)}")
		expect(wedgeMol.bonds.some((b) => b.bondKind === "wedge_out")).toBe(true)
		expect(wedgeMol.bonds.some((b) => b.bondKind === "dash_in")).toBe(true)

		const ringClosure = layoutChem2D("\\chemfig{A?[a]-B-C-D?[a,=]}")
		const atomA = ringClosure.atoms.find((a) => a.displayLabel === "A")
		const atomD = ringClosure.atoms.find((a) => a.displayLabel === "D")
		expect(atomA).toBeDefined()
		expect(atomD).toBeDefined()
		expect(
			ringClosure.bonds.some(
				(b) =>
					b.order === 2 &&
					((Math.abs(b.x1 - atomA!.x) < 1e-6 &&
						Math.abs(b.y1 - atomA!.y) < 1e-6 &&
						Math.abs(b.x2 - atomD!.x) < 1e-6 &&
						Math.abs(b.y2 - atomD!.y) < 1e-6) ||
						(Math.abs(b.x2 - atomA!.x) < 1e-6 &&
							Math.abs(b.y2 - atomA!.y) < 1e-6 &&
							Math.abs(b.x1 - atomD!.x) < 1e-6 &&
							Math.abs(b.y1 - atomD!.y) < 1e-6))
			)
		).toBe(true)

		const scheme = layoutChem2D(
			"\\schemestart \\chemfig{CH_3-COOH} \\+ \\chemfig{C_2H_5-OH} \\arrow{<=>[H_2SO_4][t^o]} \\chemfig{CH_3-COOC_2H_5} \\+ \\chemfig{H_2O} \\schemestop"
		)
		expect(scheme.schemePlusSigns).toHaveLength(2)
		expect(scheme.schemeArrows).toHaveLength(1)
		expect(scheme.schemeArrows?.[0]?.kind).toBe("equilibrium")
		expect(scheme.schemeArrows?.[0]?.above).toBe("H₂SO₄")
		expect(scheme.schemeArrows?.[0]?.below).toBe("t°")
	})

	it("renders standalone \\chemfig and \\begin{circuitikz} directly in Markdown without explicit fence wrappers", () => {
		const markdown = [
			"Consider esterification:",
			"",
			"\\chemfig{*6(-=(-OH)-=-=)}",
			"",
			"And an RLC circuit:",
			"",
			"\\begin{circuitikz}[european]",
			"  \\draw (0,0) node[ground] {} to[V, l=$U$] (0,2) to[R, l=$R_1$] (2,2) to[C, l=$C_1$] (4,2) -- (4,0) -- (0,0);",
			"\\end{circuitikz}"
		].join("\n")

		const view = render(<StemMarkdownRenderer markdown={markdown} locale="vi" />)
		expect(view.container.querySelector('[data-stem-block="chem-2d"]')).toBeTruthy()
		expect(view.container.querySelector('[data-chem-bond="2"]')).toBeTruthy()
		expect(view.container.querySelector('[data-stem-block="physics-diagram"]')).toBeTruthy()
		expect(view.container.querySelector('[data-slot="circuitikz-svg"]')).toBeTruthy()
		expect(view.container.querySelector('[data-circuit-dipole="resistor"]')).toBeTruthy()
		expect(view.container.querySelector('[data-circuit-dipole="capacitor"]')).toBeTruthy()
		expect(view.container.querySelector('[data-circuit-node="ground"]')).toBeTruthy()
	})
})
