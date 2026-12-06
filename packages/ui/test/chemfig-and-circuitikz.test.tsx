// @vitest-environment jsdom
import { isChemfigCode } from "@ahademy/comark-tikz/core"
import { render } from "@testing-library/react"
import { describe, expect, it } from "vite-plus/test"
import {
	ComarkMarkdownRenderer,
	layoutChem2D,
	StemMarkdownRenderer
} from "../src/index"
import { promoteStandaloneTexStemBlocks } from "../src/stem/stem-math-tokens"

describe("chemfig and circuitikz rendering", () => {
	it("parses chemfig chains, branches, stereo wedges, aromatic rings, ring closures, and reaction schemes", () => {
		const benzene = layoutChem2D("\\chemfig{**6(------)}")
		expect(benzene.resolved.inputKind).toBe("chemfig")
		expect(benzene.ringCircles).toHaveLength(1)
		expect(benzene.bonds).toHaveLength(6)
		expect(benzene.isSkeletal).toBe(true)

		const phenol = layoutChem2D("\\chemname{\\chemfig{*6(-=(-OH)-=-=)}}{Phenol}")
		expect(phenol.resolved.inferredName).toBe("Phenol")
		const phenolDouble = phenol.bonds.find((b) => b.order === 2)
		expect(phenolDouble?.doubleSide).toBe("right")
		expect(phenol.atoms.some((a) => a.displayLabel === "OH")).toBe(true)

		// Ring double bonds must sit strictly INSIDE the hexagon centroid
		const hex = layoutChem2D("\\chemfig{*6(-=-=-=)}")
		const cx = hex.atoms.reduce((sum, a) => sum + a.x, 0) / hex.atoms.length
		const cy = hex.atoms.reduce((sum, a) => sum + a.y, 0) / hex.atoms.length
		for (const bond of hex.bonds.filter((b) => b.order === 2)) {
			const sign = bond.doubleSide === "left" ? 1 : -1
			const mx = (bond.x1 + bond.x2) / 2
			const my = (bond.y1 + bond.y2) / 2
			const ix = mx + bond.nx * 4.4 * sign
			const iy = my + bond.ny * 4.4 * sign
			expect(Math.hypot(ix - cx, iy - cy)).toBeLessThan(Math.hypot(mx - cx, my - cy))
		}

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

	it("handles fused rings, ring limits, safe definesubmol, positional slots, anion/charge/lewis, scheme arrows, and fence security", () => {
		expect(isChemfigCode("\\definesubmol{me}{CH_3}")).toBe(true)

		// P0: bounded ring size (does not hang), safe regex/$$ in definesubmol + !name/!{name} expansion
		const bounded = layoutChem2D("\\chemfig{*999999999(-)}")
		expect(bounded.atoms.length).toBeLessThanOrEqual(24)

		expect(() => layoutChem2D("\\definesubmol{[a}{C}\\chemfig{![a-H}")).not.toThrow()
		const submolExpanded = layoutChem2D(
			"\\definesubmol{me}{CH_3}\\definesubmol{d}{$$}\\chemfig{!me-!{me}}"
		)
		expect(submolExpanded.atoms.map((a) => a.displayLabel)).toEqual(["CH₃", "CH₃"])
		const dollarBody = layoutChem2D("\\definesubmol{x}{A$$B}\\chemfig{!x-H}")
		expect(dollarBody.atoms[0]?.displayLabel).toBe("AB")

		// P1: fused rings (naphthalene = 10 atoms, indole = 9 atoms)
		const naphthalene = layoutChem2D("\\chemfig{*6(=-*6(-=-=-=)-=-=)}")
		expect(naphthalene.atoms).toHaveLength(10)
		const indole = layoutChem2D("\\chemfig{*6(=-*5(-NH-=-=-)-=-=)}")
		expect(indole.atoms).toHaveLength(9)

		// P1/P2: empty positional bond slots [,2] and default hook ?[,=], ring hooks, ring bond options
		const dblLen = layoutChem2D("\\chemfig{A-[,2]B}")
		expect(dblLen.bonds[0]?.x2! - dblLen.bonds[0]?.x1!).toBeGreaterThan(70)
		expect(dblLen.bonds[0]?.y2!).toBe(dblLen.bonds[0]?.y1!)

		const defaultHook = layoutChem2D("\\chemfig{A?-B-C-D?[,=]}")
		expect(defaultHook.bonds).toHaveLength(4)
		expect(defaultHook.bonds.filter((b) => b.order === 2)).toHaveLength(1)

		const ringHook = layoutChem2D("\\chemfig{*6(-?[a]--?[a,=]---)}")
		expect(ringHook.bonds.some((b) => b.order === 2)).toBe(true)

		const ringOpts = layoutChem2D("\\chemfig{*6(-=[,,,,red]-=-=)}")
		expect(ringOpts.atoms.some((a) => a.showLabel)).toBe(false)

		// P1/P2: anion COO^-, \charge, \lewis, spaces in titles/arrows, trailing arrow opts, multi-opt \chemfig, branch bare angle
		const anion = layoutChem2D("\\chemfig{CH_3-COO^-}")
		expect(anion.atoms.map((a) => a.displayLabel)).toEqual(["CH₃", "COO⁻"])
		expect(anion.bonds).toHaveLength(1)

		const chargeEq = layoutChem2D("\\chemfig{\\charge{45=+}{O}}")
		expect(chargeEq.annotations?.some((ann) => ann.text === "+")).toBe(true)
		const chargeOpt = layoutChem2D("\\chemfig{\\charge[extra sep=2pt]{90=+}{N}}")
		expect(chargeOpt.atoms[0]?.displayLabel).toBe("N")
		expect(chargeOpt.annotations?.some((ann) => ann.text === "+")).toBe(true)

		const lewis = layoutChem2D("\\chemfig{\\lewis{2:6:,O}=C=O}")
		expect(lewis.atoms.map((a) => a.displayLabel)).toEqual(["O", "C", "O"])
		expect(lewis.annotations).toHaveLength(2)

		const named = layoutChem2D("\\chemname{\\chemfig{CH_3-COOH}}{Acetic acid}")
		expect(named.resolved.inferredName).toBe("Acetic acid")

		const trailScheme = layoutChem2D(
			"\\schemestart \\chemfig{A} \\arrow{<->[conc. H_2SO_4][\\Delta]}[0,1.5] \\chemfig{B} \\schemestop"
		)
		expect(trailScheme.atoms.map((a) => a.displayLabel)).toEqual(["A", "B"])
		expect(trailScheme.schemeArrows?.[0]?.above).toBe("conc. H₂SO₄")
		expect(trailScheme.schemeArrows?.[0]?.below).toBe("Δ")

		const multiOpt = layoutChem2D("\\chemfig[scale=0.8][red]{A-B}")
		expect(multiOpt.atoms.map((a) => a.displayLabel)).toEqual(["A", "B"])

		const bareReset = layoutChem2D("\\chemfig{H_2N-CH(-[6]CH_2-COOH)-COOH}")
		expect(bareReset.bonds[3]?.y2).toBe(bareReset.bonds[3]?.y1)

		// P0/P2: promoteStandaloneTexStemBlocks security + edge cases
		expect(promoteStandaloneTexStemBlocks("\\chemfig{A\n```\n**INJECTED**\n```\n-B}")).not.toContain(
			"```chem-2d"
		)
		expect(promoteStandaloneTexStemBlocks("````tex\n\\chemfig{H-O-H}\n````")).toBe(
			"````tex\n\\chemfig{H-O-H}\n````"
		)
		expect(promoteStandaloneTexStemBlocks("\\chemfig{H-O-H} is water.")).toBe(
			"\\chemfig{H-O-H} is water."
		)
		const mlChemname = promoteStandaloneTexStemBlocks("\\chemname{\n  \\chemfig{*6(-=-=-=)}\n}\n{Benzene}")
		expect(mlChemname).toBe("```chem-2d\n\\chemname{\n  \\chemfig{*6(-=-=-=)}\n}\n{Benzene}\n```")
		const withPreamble = promoteStandaloneTexStemBlocks("\\definesubmol{m}{CH_3}\n\\chemfig{!m-OH}")
		expect(withPreamble).toBe("```chem-2d\n\\definesubmol{m}{CH_3}\n\\chemfig{!m-OH}\n```")

		// P1/P2 SVG rendering checks: <--> marker orient, node-only circuit, open dipole, asymmetric battery, upright voltage +/-
		const rendered = render(
			<StemMarkdownRenderer
				markdown={[
					"\\schemestart \\chemfig{A} \\arrow{<->} \\chemfig{B} \\schemestop",
					"",
					"\\begin{circuitikz}\\node[ground] at (0,0) {GND};\\end{circuitikz}",
					"",
					"\\begin{circuitikz}[american]\\draw (0,0) to[V, l=$U$] (2,0) to[battery, l=$E$] (4,0) to[open, o-o] (4,2);\\end{circuitikz}",
					"",
					"\\begin{circuitikz}",
					"  \\draw (0,0) to[V, v=$V_{in}$] (0,3) to[R, l=$R_1$] (3,3) to[short, -o] (4.2,3) node[right] {$V_{out}$};",
					"  \\draw (3,3) to[R, l=$R_2$] (3,0);",
					"  \\draw (0,0) -- (3,0) to[short, -o] (4.2,0) node[right] {GND};",
					"\\end{circuitikz}"
				].join("\n")}
				locale="en"
			/>
		)
		expect(rendered.container.querySelector('marker[orient="auto-start-reverse"]')).toBeTruthy()
		const circuits = rendered.container.querySelectorAll('[data-slot="circuitikz-svg"]')
		expect(circuits).toHaveLength(3)
		expect(rendered.container.querySelectorAll('[data-circuit-dipole="open"] line')).toHaveLength(0)
		expect(rendered.container.querySelectorAll('[data-circuit-dipole="battery"] line')).toHaveLength(4)
		expect(rendered.container.querySelector('[data-circuit-polarity="true"]')).toBeTruthy()

		const stdSvg = circuits[2]!
		expect(stdSvg.querySelector('[data-circuit-dipole="resistor"] polyline')).toBeTruthy()
		expect(stdSvg.querySelector('[data-circuit-dipole="voltage_source"][data-circuit-style="standard"]')).toBeTruthy()
		expect(stdSvg.querySelector('[data-circuit-polarity="true"]')).toBeNull()
		expect(stdSvg.querySelector('[data-circuit-voltage-arrow="true"] line[marker-end]')).toBeTruthy()
		const subTexts = [...stdSvg.querySelectorAll('tspan[baseline-shift="sub"], tspan')].map(
			(el) => el.textContent
		)
		expect(subTexts).toContain("in")
		expect(subTexts).toContain("out")
		expect(subTexts).toContain("1")
		expect(subTexts).toContain("2")
		expect(stdSvg.textContent).toContain("GND")
	})

	it("renders tikz and tikz-3dplot fences directly through ComarkMarkdownRenderer via @ahademy/comark-tikz", () => {
		const md = [
			"```tikz",
			"\\begin{tikzpicture}",
			"  \\coordinate[label=below left:$A$] (A) at (0,0);",
			"  \\coordinate[label=below right:$B$] (B) at (3,0);",
			"  \\coordinate[label=above:$C$] (C) at (1.5,2.2);",
			"  \\draw (A) -- (B) -- (C) -- cycle;",
			"\\end{tikzpicture}",
			"```",
			"",
			"```tikz-3dplot",
			"\\tdplotsetmaincoords{70}{110}",
			"\\begin{tikzpicture}[tdplot_main_coords]",
			"  \\draw[->] (0,0,0) -- (1,0,0) node[anchor=north east]{$x$};",
			"  \\draw[->] (0,0,0) -- (0,1,0) node[anchor=north west]{$y$};",
			"  \\draw[->] (0,0,0) -- (0,0,1) node[anchor=south]{$z$};",
			"  \\tdplotsetcoord{P}{0.8}{55}{60}",
			"  \\draw[dashed] (0,0,0) -- (Pxy);",
			"  \\tdplotdrawarc{(0,0,0)}{0.25}{0}{60}{anchor=north}{$\\phi$}",
			"\\end{tikzpicture}",
			"```"
		].join("\n")

		const view = render(<ComarkMarkdownRenderer markdown={md} locale="en" />)
		expect(
			view.container.querySelector('[data-comark-tikz="tikz"] [data-slot="tikz-2d-svg"]')
		).toBeTruthy()
		expect(
			view.container.querySelector('[data-comark-tikz="tikz-3dplot"] [data-slot="tikz-3dplot-svg"]')
		).toBeTruthy()
		expect(view.container.textContent).toContain("φ")
	})
})
