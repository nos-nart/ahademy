// @vitest-environment jsdom
import {
	comarkTikz,
	isCircuitikzCode,
	isTikz3DPlotCode,
	parseCircuitikzToPhysicsDiagram,
	parseTikz2D,
	parseTikz3DPlot
} from "@ahademy/comark-tikz"
import { Tikz3DPlotSvg, TikzDiagram } from "@ahademy/comark-tikz/react"
import { MarkdownDocument } from "@comark/react"
import { render } from "@testing-library/react"
import { type ElementNode, parseMarkdown } from "comark"
import { describe, expect, it } from "vite-plus/test"

const SPHERICAL_3DPLOT = [
	"\\tdplotsetmaincoords{70}{110}",
	"\\begin{tikzpicture}[scale=3,tdplot_main_coords]",
	"  \\draw[thick,->] (0,0,0) -- (1,0,0) node[anchor=north east]{$x$};",
	"  \\draw[thick,->] (0,0,0) -- (0,1,0) node[anchor=north west]{$y$};",
	"  \\draw[thick,->] (0,0,0) -- (0,0,1) node[anchor=south]{$z$};",
	"  \\tdplotsetcoord{P}{0.8}{55}{60}",
	"  \\draw[-stealth,color=red] (0,0,0) -- (P);",
	"  \\draw[dashed, color=red] (0,0,0) -- (Pxy);",
	"  \\draw[dashed, color=red] (P) -- (Pxy);",
	"  \\tdplotdrawarc{(0,0,0)}{0.2}{0}{60}{anchor=north}{$\\phi$}",
	"  \\tdplotsetthetaplanecoords{60}",
	"  \\tdplotdrawarc[tdplot_rotated_coords]{(0,0,0)}{0.4}{0}{55}{anchor=south west}{$\\theta$}",
	"\\end{tikzpicture}"
].join("\n")

const CUBE_3DPLOT = [
	"\\tdplotsetmaincoords{65}{120}",
	"\\begin{tikzpicture}[tdplot_main_coords]",
	"  \\draw[dashed] (0,0,0) -- (1,0,0) (0,0,0) -- (0,1,0) (0,0,0) -- (0,0,1);",
	"  \\draw (1,0,0) -- (1,1,0) -- (0,1,0) -- (0,1,1) -- (0,0,1) -- (1,0,1) -- cycle;",
	"  \\draw (1,1,0) -- (1,1,1) -- (0,1,1) (1,0,1) -- (1,1,1);",
	"  \\fill (1,1,1) circle (2.4pt) node[anchor=south west]{$M$};",
	"\\end{tikzpicture}"
].join("\n")

describe("@ahademy/comark-tikz standalone package", () => {
	it("parses and renders tikz-3dplot spherical coordinates, rotated arcs, and hidden cube edges", () => {
		expect(isTikz3DPlotCode(SPHERICAL_3DPLOT)).toBe(true)
		expect(isTikz3DPlotCode("\\begin{circuitikz}\\draw (0,0) to[R] (2,0);\\end{circuitikz}")).toBe(
			false
		)

		const spherical = parseTikz3DPlot(SPHERICAL_3DPLOT)
		expect(spherical.ok).toBe(true)
		if (spherical.ok) {
			expect(spherical.spec.thetaDeg).toBe(70)
			expect(spherical.spec.phiDeg).toBe(110)
			expect(spherical.spec.segments.filter((s) => s.dashed)).toHaveLength(2)
			expect(spherical.spec.arcs).toHaveLength(2)
			expect(spherical.spec.labels.map((l) => l.text)).toEqual(
				expect.arrayContaining(["x", "y", "z"])
			)
			const view = render(<Tikz3DPlotSvg spec={spherical.spec} />)
			const svg = view.container.querySelector('[data-slot="tikz-3dplot-svg"]')
			expect(svg).toBeTruthy()
			expect(svg?.querySelectorAll('[data-tikz3d-arc="true"]')).toHaveLength(2)
			expect(svg?.textContent).toContain("φ")
			expect(svg?.textContent).toContain("θ")
		}

		const cube = parseTikz3DPlot(CUBE_3DPLOT)
		expect(cube.ok).toBe(true)
		if (cube.ok) {
			expect(cube.spec.segments.filter((s) => s.dashed)).toHaveLength(3)
			expect(cube.spec.dots).toHaveLength(1)
			expect(cube.spec.labels.map((l) => l.text)).toContain("M")
		}
	})

	it("works as a standalone Comark plugin and @comark/react component without Ahademy internals", async () => {
		const markdown = [
			"2D triangle:",
			"",
			"```tikz",
			"\\begin{tikzpicture}",
			"  \\coordinate[label=below left:$A$] (A) at (0,0);",
			"  \\coordinate[label=below right:$B$] (B) at (3,0);",
			"  \\coordinate[label=above:$C$] (C) at (1.5,2.4);",
			"  \\draw (A) -- (B) -- (C) -- cycle;",
			"\\end{tikzpicture}",
			"```",
			"",
			"3D sphere point:",
			"",
			SPHERICAL_3DPLOT,
			"",
			"Circuit divider:",
			"",
			"\\begin{circuitikz}",
			"  \\draw (0,0) to[V, v=$V_{in}$] (0,3) to[R, l=$R_1$] (3,3);",
			"\\end{circuitikz}",
			"",
			"Phenol:",
			"",
			"\\chemfig{*6(-=(-OH)-=-=)}"
		].join("\n")

		const doc = await parseMarkdown(markdown, {
			plugins: [comarkTikz()]
		})
		const tikzNodes = doc.nodes.filter(
			(node): node is ElementNode => Array.isArray(node) && node[0] === "tikz-diagram"
		)
		expect(tikzNodes.map((node) => node[1].kind)).toEqual([
			"tikz",
			"tikz-3dplot",
			"circuitikz",
			"chemfig"
		])

		const rendered = render(
			<MarkdownDocument value={doc} components={{ "tikz-diagram": TikzDiagram }} />
		)
		expect(rendered.container.querySelector('[data-comark-tikz="tikz"] [data-slot="tikz-2d-svg"]')).toBeTruthy()
		expect(
			rendered.container.querySelector('[data-comark-tikz="tikz-3dplot"] [data-slot="tikz-3dplot-svg"]')
		).toBeTruthy()
		expect(
			rendered.container.querySelector('[data-comark-tikz="circuitikz"] [data-slot="circuitikz-svg"]')
		).toBeTruthy()
		expect(
			rendered.container.querySelector('[data-comark-tikz="chemfig"] [data-slot="chem-2d-svg"]')
		).toBeTruthy()

		expect(parseTikz2D("\\draw (0,0) -- (2,0) -- (1,2) -- cycle;").ok).toBe(true)
		expect(isCircuitikzCode("\\draw (0,0) to[R] (2,0);")).toBe(true)
		expect(parseCircuitikzToPhysicsDiagram("\\begin{circuitikz}\\draw (0,0) to[R] (2,0);\\end{circuitikz}").ok).toBe(true)
	})
})
