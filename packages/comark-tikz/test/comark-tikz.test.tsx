// @vitest-environment jsdom
import {
	comarkTikz,
	isChemfigCode,
	isCircuitikzCode,
	isTikz3DPlotCode,
	layoutChemfig,
	parseCircuitikzToPhysicsDiagram,
	parseTikz2D,
	parseTikz3DPlot
} from "@ahademy/comark-tikz"
import { ChemfigSvgCanvas, CircuitSvgCanvas, Tikz3DPlotSvg, TikzDiagram } from "@ahademy/comark-tikz/react"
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

	it("parses and renders multi-terminal npn/op amp nodes with terminal anchors (Q.B, Q.C, Q.E) and vertical l_= sides", () => {
		const bjtAmp = [
			"\\begin{circuitikz}",
			"  \\draw (3,0) node[npn] (Q) {};",
			"  \\draw (1,3.2) -- (3,3.2) node[right] {$V_{CC}$};",
			"  \\draw (1,3.2) to[R, l_=$R_1$, -*] (1,0) to[R, l_=$R_2$] (1,-3);",
			"  \\draw (1,0) -- (Q.B);",
			"  \\draw (Q.C) to[short, -*] (3,1.2) to[R, l=$R_C$] (3,3.2);",
			"  \\draw (Q.E) to[short, -*] (3,-1.2) to[R, l_=$R_E$] (3,-3);",
			"  \\draw (3,-1.2) -- (4.4,-1.2) to[C, l=$C_E$] (4.4,-3);",
			"  \\draw (1,-3) -- (4.4,-3);",
			"  \\draw (2.2,-3) node[ground] {};",
			"  \\draw (-1.2,0) node[left] {$v_{in}$} to[C, l=$C_{in}$, o-] (1,0);",
			"  \\draw (3,1.2) to[C, l=$C_{out}$, -o] (5.6,1.2) node[right] {$v_{out}$};",
			"\\end{circuitikz}"
		].join("\n")

		const parsed = parseCircuitikzToPhysicsDiagram(bjtAmp)
		expect(parsed.ok).toBe(true)
		if (parsed.ok) {
			const npnNode = parsed.spec.circuitNodes?.find((n) => n.kind === "npn")
			expect(npnNode).toBeDefined()
			expect(npnNode?.scale).toBeGreaterThan(0)
			const baseWire = parsed.spec.circuitDipoles?.find(
				(d) => d.kind === "wire" && d.fromY === d.toY && Math.abs(d.toY - npnNode!.y) < 1e-6 && d.fromX < d.toX
			)
			expect(baseWire).toBeDefined()
			expect(baseWire!.toX).toBeCloseTo(npnNode!.x - 0.84 * (npnNode!.scale ?? 56), 0)

			const view = render(<CircuitSvgCanvas spec={parsed.spec} ariaLabel="BJT amp" />)
			const npnG = view.container.querySelector('[data-circuit-node="npn"]')
			expect(npnG).toBeTruthy()
			expect(npnG?.querySelector("polygon")).toBeTruthy()
			const texts = [...view.container.querySelectorAll("text")]
			const r1El = texts.find((t) => t.textContent === "R1")!
			const cEEl = texts.find((t) => t.textContent === "CE")!
			const r1Dipole = parsed.spec.circuitDipoles?.find((d) => d.label === "R₁")!
			const cEDipole = parsed.spec.circuitDipoles?.find((d) => d.label === "C_E")!
			expect(Number(r1El.getAttribute("x"))).toBeLessThan(r1Dipole.fromX)
			expect(Number(cEEl.getAttribute("x"))).toBeGreaterThan(cEDipole.fromX)
		}

		const opAmpParsed = parseCircuitikzToPhysicsDiagram(
			"\\begin{circuitikz}\\draw (0,0) node[op amp] (OA) {}; \\draw (OA.-) -- (-2,0.35) (OA.+) -- (-2,-0.35) (OA.out) -- (2,0);\\end{circuitikz}"
		)
		expect(opAmpParsed.ok).toBe(true)
		if (opAmpParsed.ok) {
			expect(opAmpParsed.spec.circuitNodes?.some((n) => n.kind === "op_amp")).toBe(true)
		}
	})

	it("renders center-tap full-wave rectifier with S.midtap, mirrored inductor, filled D*, and voltage arrow", () => {
		const rectifier = [
			"\\begin{circuitikz}[american voltages]",
			"  \\draw (0,1.2) to[sV, l_=$v_{in}$] (0,-1.2);",
			"  \\draw (0,1.2) -- (1,1.2) to[L, mirror] (1,-1.2) -- (0,-1.2);",
			"  \\draw[thick] (1.35,1.3) -- (1.35,-1.3) (1.5,1.3) -- (1.5,-1.3);",
			"  \\draw (1.85,1.2) to[L, name=S] (1.85,-1.2);",
			"  \\draw (1.85,1.2) -- (1.85,2.2) to[D*, l=$D_1$] (3.6,2.2) -- (7.6,2.2);",
			"  \\draw (1.85,-1.2) to[D*, l_=$D_2$] (7.6,-1.2) -- (7.6,2.2);",
			"  % The center tap is the inductor's midtap anchor.",
			"  \\draw (S.midtap) to[short, *-] (6.2,0 |- S.midtap);",
			"  \\draw (4.8,2.2) to[C, l_=$C$, *-*] (4.8,0 |- S.midtap);",
			"  \\draw (6.2,2.2) to[R, l_=$R_L$, v^=$v_{out}$, *-] (6.2,0 |- S.midtap);",
			"\\end{circuitikz}"
		].join("\n")

		const parsed = parseCircuitikzToPhysicsDiagram(rectifier)
		expect(parsed.ok).toBe(true)
		if (parsed.ok) {
			const inductors = parsed.spec.circuitDipoles?.filter((d) => d.kind === "inductor") ?? []
			expect(inductors).toHaveLength(2)
			expect(inductors[0]?.invert).toBe(true)
			const secondaryMidY = (inductors[1]!.fromY + inductors[1]!.toY) / 2
			const midtapWire = parsed.spec.circuitDipoles?.find(
				(d) =>
					d.kind === "wire" &&
					Math.abs(d.fromX - inductors[1]!.fromX) < 1e-6 &&
					Math.abs(d.fromY - secondaryMidY) < 1e-6
			)
			expect(midtapWire).toBeDefined()
			const diodes = parsed.spec.circuitDipoles?.filter((d) => d.kind === "diode") ?? []
			expect(diodes).toHaveLength(2)
			expect(diodes.every((d) => d.filled === true)).toBe(true)
			const loadR = parsed.spec.circuitDipoles?.find((d) => d.kind === "resistor")
			expect(loadR?.voltageLabel).toBe("vₒᵤₜ")
			expect(loadR?.voltageSide).toBe("above")

			const view = render(<CircuitSvgCanvas spec={parsed.spec} ariaLabel="Full-wave rectifier" />)
			expect(view.container.querySelectorAll('[data-circuit-dipole="inductor"]')).toHaveLength(2)
			expect(view.container.querySelectorAll('[data-circuit-dipole="diode"]')).toHaveLength(2)
			expect(view.container.querySelector('[data-circuit-voltage-arrow="true"]')).toBeTruthy()
		}
	})

	it("renders 555 timer astable oscillator with muxdemux pins, calc coordinates, and fill tint", () => {
		const timer555 = [
			"\\begin{circuitikz}",
			"  \\node[muxdemux, muxdemux def={Lh=8, NL=4, Rh=8, NR=1, NB=2, NT=2, w=5},",
			"    muxdemux label={L1=DIS, L3=THR, L4=TRIG, T1=VCC, T2=RST, B1=CV, B2=GND, R1=OUT,",
			"      LU1=7, LU3=6, LU4=2, TL1=8, TL2=4, BL1=5, BL2=1, RU1=3},",
			"      draw only left pins={1,3,4}, external pins width=0.4, circuitikz/muxdemuxes/fill=blue!8] (A) at (0,0) {};",
			"      \\node[font=\\bfseries] at (-0.3,0.4) {555};",
			"      \\coordinate (top) at ($(A.tpin 1)+(0,1.6)$);",
			"      \\coordinate (gnd) at ($(A.bpin 1)+(0,-2)$);",
			"      \\coordinate (x) at ($(A.lpin 1)+(-1.4,0)$);",
			"      \\draw (A.tpin 1) to[short, -*] (A.tpin 1 |- top) -- ++(0,0.4) node[vcc] {$V_{CC}$};",
			"      \\draw (A.tpin 2) |- (top) -- (x |- top) to[R, l_=$R_1$, -*] (x |- A.lpin 1) -- (A.lpin 1);",
			"      \\draw (x |- A.lpin 1) to[R, l_=$R_2$, -*] (x |- A.lpin 3) -- (A.lpin 3);",
			"      \\draw (x |- A.lpin 3) to[short, -*] (x |- A.lpin 4) -- (A.lpin 4);",
			"      \\draw (x |- A.lpin 4) to[C, l_=$C$] (x |- gnd);",
			"      \\draw (A.bpin 1) to[C, l_=10 nF] (A.bpin 1 |- gnd);",
			"      \\draw (x |- gnd) -- (A.bpin 2 |- gnd) node[ground] {} -- (A.bpin 2);",
			"      \\draw (A.rpin 1) to[short, -o] ++(1,0) node[right] {$v_{out}$};",
			"\\end{circuitikz}"
		].join("\n")

		const parsed = parseCircuitikzToPhysicsDiagram(timer555)
		expect(parsed.ok).toBe(true)
		if (parsed.ok) {
			const ic = parsed.spec.circuitNodes?.find((n) => n.kind === "muxdemux")
			expect(ic?.muxdemux).toBeDefined()
			expect(ic?.muxdemux?.fillColor).toBeTruthy()
			expect(ic?.muxdemux?.pins).toHaveLength(8)
			const titleNode = parsed.spec.circuitNodes?.find((n) => n.label === "555")
			expect(titleNode?.bold).toBe(true)

			const view = render(<CircuitSvgCanvas spec={parsed.spec} ariaLabel="555 timer" />)
			const icGroup = view.container.querySelector('[data-circuit-node="muxdemux"]')
			expect(icGroup).toBeTruthy()
			for (const text of ["DIS", "THR", "TRIG", "VCC", "RST", "CV", "GND", "OUT", "7", "6", "2", "8", "4", "5", "1", "3"]) {
				expect(icGroup?.textContent).toContain(text)
			}
			expect(view.container.textContent).toContain("555")
		}
	})

	it("renders 3-phase Y-source with anchor=west multiline equations and op-amp integrator without raw LaTeX commands", () => {
		const threePhase = [
			"\\begin{circuitikz}[circuitikz/label/align=straight]",
			"  \\draw (0,0) to[sV, l=$v_a$, *-o] (90:2.8) node[above] {$a$};",
			"  \\draw (0,0) to[sV, l_=$v_b$, -o] (330:2.8) node[right] {$b$};",
			"  \\draw (0,0) to[sV, l=$v_c$, -o] (210:2.8) node[left] {$c$};",
			"  \\draw (0,0) -- (0,-0.9) node[ground] {};",
			"  \\node[above left=1pt] at (0,0) {$N$};",
			"  \\node[anchor=west, align=left] at (2.4,1.6) {$v_a = V_m\\cos\\omega t$\\\\[2pt] $v_b = V_m\\cos(\\omega t - 120^\\circ)$\\\\[2pt] $v_c = V_m\\cos(\\omega t + 120^\\circ)$};",
			"\\end{circuitikz}"
		].join("\n")

		const tpParsed = parseCircuitikzToPhysicsDiagram(threePhase)
		expect(tpParsed.ok).toBe(true)
		if (tpParsed.ok) {
			const eqNode = tpParsed.spec.circuitNodes?.find((n) => n.label?.includes("cos"))
			expect(eqNode).toBeDefined()
			expect(eqNode?.labelPos).toBe("right")
			expect(eqNode?.label?.split("\n")).toHaveLength(3)
			expect(eqNode?.label).not.toContain("\\cos")
			expect(eqNode?.label).not.toContain("\\[2pt]")
			expect(tpParsed.spec.circuitViewBox!.width).toBeGreaterThan(eqNode!.x + 120)

			const view = render(<CircuitSvgCanvas spec={tpParsed.spec} ariaLabel="3-phase Y-source" />)
			expect(view.container.querySelectorAll("text tspan").length).toBeGreaterThanOrEqual(6)
		}

		const integrator = [
			"\\begin{circuitikz}",
			"  \\draw (0,0) node[op amp] (oa) {};",
			"  \\draw (oa.-) to[short, -*] ++(-0.6,0) coordinate (inv)",
			"  to[R, l=$R$, -o] ++(-2.4,0) node[left] {$v_{in}$};",
			"  \\draw (inv) -- ++(0,1.6) coordinate (top)",
			"  to[C, l=$C$] (top -| oa.out) to[short, -*] (oa.out);",
			"  \\draw (oa.+) -- ++(-0.6,0) node[ground] {};",
			"  \\draw (oa.out) to[short, -o] ++(1,0) node[right] {$v_{out}$};",
			"  \\node at (0,-1.9) {$v_{out}(t) = -\\dfrac{1}{RC}\\displaystyle\\int_0^t v_{in}\\,dt'$};",
			"\\end{circuitikz}"
		].join("\n")

		const intParsed = parseCircuitikzToPhysicsDiagram(integrator)
		expect(intParsed.ok).toBe(true)
		if (intParsed.ok) {
			const eqNode = intParsed.spec.circuitNodes?.find((n) => n.label?.includes("∫"))
			expect(eqNode).toBeDefined()
			expect(eqNode?.label).toContain("1/RC")
			expect(eqNode?.label).not.toContain("\\dfrac")
			expect(eqNode?.label).not.toContain("\\displaystyle")
			expect(eqNode?.label).not.toContain("\\int")
			expect(eqNode?.label).not.toContain("\\,")

			const view = render(<CircuitSvgCanvas spec={intParsed.spec} ariaLabel="Op-amp integrator" />)
			expect(view.container.querySelector('[data-circuit-node="op_amp"]')).toBeTruthy()
			expect(view.container.textContent).toContain("∫")
		}
	})

	it("renders Wheatstone bridge with rmeterwa G galvanometer arrow, larger labels, and italic single-letter V", () => {
		const wheatstone = [
			"\\begin{circuitikz}",
			"  \\draw (0,0) to[R, l=$R_1$, *-*] (2,2) to[R, l=$R_2$, -*] (4,0);",
			"  \\draw (0,0) to[R, l_=$R_3$, -*] (2,-2) to[R, l_=$R_x$] (4,0);",
			"  \\draw (2,2) to[rmeterwa, t=G] (2,-2);",
			"  \\draw (0,0) -- (-1,0) -- (-1,-3.5) to[battery1, l_=$V$] (5,-3.5) -- (5,0) -- (4,0);",
			"\\end{circuitikz}"
		].join("\n")

		const parsed = parseCircuitikzToPhysicsDiagram(wheatstone)
		expect(parsed.ok).toBe(true)
		if (parsed.ok) {
			const meter = parsed.spec.circuitDipoles?.find((d) => d.kind === "ammeter")
			expect(meter?.meterText).toBe("G")
			expect(meter?.meterArrow).toBe(true)

			const view = render(<CircuitSvgCanvas spec={parsed.spec} ariaLabel="Wheatstone bridge" />)
			expect(view.container.querySelector('[data-circuit-meter-arrow="true"]')).toBeTruthy()
			expect(view.container.textContent).toContain("G")
			expect(view.container.textContent).not.toContain("A")
			const vTspan = [...view.container.querySelectorAll("text tspan")].find(
				(el) => el.textContent === "V"
			)
			expect(vTspan?.getAttribute("font-style")).toBe("italic")
			expect(vTspan?.closest("text")?.getAttribute("font-size")).toBe("15.5")
		}
	})

	it("renders current arrows (i=$i(t)$) as bold filled black polygons with italic math variables and upright parens", () => {
		const parsed = parseCircuitikzToPhysicsDiagram(
			"\\begin{circuitikz}\\draw (0,0) to[R, l=$R$, i=$i(t)$] (3,0);\\end{circuitikz}"
		)
		expect(parsed.ok).toBe(true)
		if (parsed.ok) {
			const view = render(<CircuitSvgCanvas spec={parsed.spec} ariaLabel="Current resistor" />)
			const arrow = view.container.querySelector('polygon[data-circuit-current-arrow="true"]')
			expect(arrow).toBeTruthy()
			expect(arrow?.getAttribute("fill")).toBe("currentColor")
			const texts = [...view.container.querySelectorAll("text")]
			const currText = texts.find((el) => el.textContent === "i(t)")
			expect(currText).toBeTruthy()
			expect(currText?.getAttribute("font-size")).toBe("15.5")
			const tspans = [...(currText?.querySelectorAll("tspan") ?? [])]
			expect(tspans.find((t) => t.textContent === "i")?.getAttribute("font-style")).toBe("italic")
			expect(tspans.find((t) => t.textContent === "(")?.getAttribute("font-style")).toBe("normal")
			expect(tspans.find((t) => t.textContent === "t")?.getAttribute("font-style")).toBe("italic")
		}
	})

	it("renders LED current-limiting resistor schematic with leD*, currentSide above, American polarity, SI units, and stacked fraction", () => {
		const ledCircuit = [
			"\\begin{circuitikz}[american voltages]",
			"  % R = (V_s - V_F) / I = (9 - 2) / 0.02 = 350 ohms.",
			"  \\draw (0,0) to[battery1, l={$V_s = 9\\,\\mathrm{V}$}] (0,3) -- (0.6,3)",
			"  to[R, l_={$R = 350\\,\\Omega$}, i>^={$I = 20\\,\\mathrm{mA}$}] (5,3)",
			"  to[leD*, l_=LED, v^={$V_F = 2\\,\\mathrm{V}$}] (5,0) -- (0,0);",
			"  \\node at (2.3,1.5) {$R = \\dfrac{V_s - V_F}{I}$};",
			"\\end{circuitikz}"
		].join("\n")

		const parsed = parseCircuitikzToPhysicsDiagram(ledCircuit)
		expect(parsed.ok).toBe(true)
		if (parsed.ok) {
			const led = parsed.spec.circuitDipoles?.find((d) => d.kind === "led")
			expect(led).toBeDefined()
			expect(led?.filled).toBe(true)
			const resistor = parsed.spec.circuitDipoles?.find((d) => d.kind === "resistor")
			expect(resistor?.currentSide).toBe("above")
			expect(resistor?.labelSide).toBe("below")
			expect(resistor?.currentLabel).toBe("I = 20 mA")
			expect(resistor?.label).toBe("R = 350 Ω")
			const fracNode = parsed.spec.circuitNodes?.find((n) => n.kind === "label")
			expect(fracNode?.label).not.toContain("\\dfrac")

			const view = render(<CircuitSvgCanvas spec={parsed.spec} ariaLabel="LED resistor circuit" />)
			expect(view.container.querySelector('[data-circuit-dipole="led"]')).toBeTruthy()
			expect(view.container.querySelector('[data-circuit-current-arrow="true"]')).toBeTruthy()
			expect(view.container.querySelector('[data-circuit-voltage-arrow="true"]')).toBeTruthy()
			expect(view.container.querySelector('[data-circuit-fraction="true"]')).toBeTruthy()

			const texts = [...view.container.querySelectorAll("text")]
			const currentText = texts.find((t) => t.textContent === "I = 20 mA")!
			const resistorText = texts.find((t) => t.textContent === "R = 350 Ω")!
			expect(Number(currentText.getAttribute("y"))).toBeLessThan(resistor!.fromY)
			expect(Number(resistorText.getAttribute("y"))).toBeGreaterThan(resistor!.fromY)
		}
	})

	it("lays out and renders caffeine fused 6-5 rings without atom overlap or valence violations", () => {
		const caffeine = "\\chemfig{*6((=O)-N(-CH_3)-(=O)-N(-CH_3)-*5(-N=-N(-CH_3)-)=-)}"
		expect(isChemfigCode(caffeine)).toBe(true)
		const layout = layoutChemfig(caffeine)
		expect(layout).not.toBeNull()
		expect(layout!.atoms).toHaveLength(14)
		expect(layout!.bonds).toHaveLength(15)

		for (let i = 0; i < layout!.atoms.length; i += 1) {
			const a = layout!.atoms[i]!
			for (let j = i + 1; j < layout!.atoms.length; j += 1) {
				const b = layout!.atoms[j]!
				expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(20)
			}
			if (a.symbol === "N") {
				const degree = layout!.bonds.filter(
					(b) => Math.hypot(b.x1 - a.x, b.y1 - a.y) < 1e-2 || Math.hypot(b.x2 - a.x, b.y2 - a.y) < 1e-2
				).length
				expect(degree).toBeLessThanOrEqual(3)
			}
		}

		const view = render(<ChemfigSvgCanvas layout={layout!} ariaLabel="Caffeine" />)
		const svg = view.container.querySelector('[data-slot="chem-2d-svg"]')
		expect(svg).toBeTruthy()
		expect(svg?.textContent).toContain("O")
		expect(svg?.textContent).toContain("N")
		expect(svg?.textContent).toContain("CH₃")
	})

	it("lays out and renders tabular multi-row ChemFig reaction scheme with vertical arrow, inline plus, and highlighted bond", async () => {
		const tabularScheme = [
			"\\begin{tabular}{c}",
			"  \\chemfig{H_2N-CH_2-C(=[1]O)-[7]OH} \\quad $+$ \\quad \\chemfig{H_2N-CH_2-C(=[1]O)-[7]OH} \\\\[2pt]",
			"  \\tikz\\draw[->, thick] (0,0) -- (0,-0.8); \\\\[2pt]",
			"  \\chemfig{H_2N-CH_2-C(=[1]O)-[7,,,,draw=orange!85!black, line width=1.4pt]N(-[6]H)-CH_2-C(=[1]O)-[7]OH} \\quad $+$ \\quad \\chemfig{H_2O}",
			"\\end{tabular}"
		].join("\n")

		expect(isChemfigCode(tabularScheme)).toBe(true)
		const layout = layoutChemfig(tabularScheme)
		expect(layout.schemePlusSigns).toHaveLength(2)
		expect(layout.schemeArrows).toHaveLength(1)
		const arrow = layout.schemeArrows![0]!
		expect(arrow.x1).toBe(arrow.x2)
		expect(arrow.y2).toBeGreaterThan(arrow.y)
		const peptideBond = layout.bonds.find((b) => b.strokeColor !== undefined)
		expect(peptideBond).toBeDefined()
		expect(peptideBond?.strokeWidth).toBeGreaterThan(1.8)
		const atomLabels = layout.atoms.filter((a) => a.showLabel).map((a) => a.displayLabel)
		expect(atomLabels).toEqual(expect.arrayContaining(["H₂N", "OH", "H₂O", "N"]))

		const view = render(<ChemfigSvgCanvas layout={layout} ariaLabel="Gly-Gly peptide condensation" />)
		const svg = view.container.querySelector('[data-slot="chem-2d-svg"]')
		expect(svg?.querySelector(`[stroke="${peptideBond!.strokeColor}"]`)).toBeTruthy()
		const arrowLine = svg?.querySelector('[data-chem-scheme-arrow="forward"] line')
		expect(arrowLine?.getAttribute("x1")).toBe(arrowLine?.getAttribute("x2"))
		expect(Number(arrowLine?.getAttribute("y2"))).toBeGreaterThan(
			Number(arrowLine?.getAttribute("y1"))
		)

		const doc = await parseMarkdown(tabularScheme, { plugins: [comarkTikz()] })
		const tikzNodes = doc.nodes.filter(
			(node): node is ElementNode => Array.isArray(node) && node[0] === "tikz-diagram"
		)
		expect(tikzNodes).toHaveLength(1)
		expect(tikzNodes[0]?.[1].kind).toBe("chemfig")
	})

	it("lays out and renders benzene resonance scheme with invisible {0} spacer arrow and inline \\text{or}", () => {
		const resonance = [
			"\\schemestart",
			"\\chemfig{*6(=-=-=-)}",
			"\\arrow{<->}",
			"\\chemfig{*6(-=-=-=)}",
			"\\arrow(@c2--){0}[,0.4]\\quad\\text{or}\\quad",
			"\\chemfig{**6(------)}",
			"\\schemestop"
		].join("\n")

		const layout = layoutChemfig(resonance)
		expect(layout.schemeArrows).toHaveLength(1)
		expect(layout.schemeArrows?.[0]?.kind).toBe("double")
		expect(layout.ringCircles).toHaveLength(1)
		expect(layout.atoms).toHaveLength(18)
		expect(layout.atoms.some((a) => a.symbol === "O")).toBe(false)
		expect(layout.annotations).toEqual(
			expect.arrayContaining([expect.objectContaining({ text: "or", tone: "default" })])
		)

		const view = render(<ChemfigSvgCanvas layout={layout} ariaLabel="Benzene resonance" />)
		const svg = view.container.querySelector('[data-slot="chem-2d-svg"]')
		expect(svg?.querySelectorAll('[data-chem-scheme-arrow]')).toHaveLength(1)
		const doubleArrowLine = svg?.querySelector('[data-chem-scheme-arrow="double"] line')
		expect(doubleArrowLine).toBeTruthy()
		expect(doubleArrowLine?.getAttribute("marker-end")).toMatch(/^url\(#chem-scheme-arrow-/)
		expect(doubleArrowLine?.getAttribute("marker-start")).toMatch(/^url\(#chem-scheme-arrow-/)
		expect(svg?.querySelector('[data-chem-ring-circle="true"]')).toBeTruthy()
		expect(svg?.querySelector('[data-chem-atom="O"]')).toBeNull()
		expect(svg?.textContent).toContain("or")
	})

	it("renders all 13 TeXeR chemfig library examples including leading [6] Fischer glucose and 3-column Lewis tabular", () => {
		const glucoseOpt =
			"\\chemfig{[6]CHO-C(-[4]H)(-[0]OH)-C(-[4]HO)(-[0]H)-C(-[4]H)(-[0]OH)-C(-[4]H)(-[0]OH)-CH_2OH}"
		const glucoseLayout = layoutChemfig(glucoseOpt)
		expect(glucoseLayout.atoms).toHaveLength(14)
		expect(glucoseLayout.bonds).toHaveLength(13)
		const [, , gW, gH] = glucoseLayout.viewBox.split(" ").map(Number)
		expect(gH!).toBeGreaterThan(gW!)
		const backbone = glucoseLayout.atoms.filter(
			(a) => a.displayLabel === "CHO" || a.displayLabel === "C" || a.displayLabel === "CH₂OH"
		)
		expect(backbone).toHaveLength(6)
		for (let i = 1; i < backbone.length; i += 1) {
			expect(backbone[i]!.x).toBeCloseTo(backbone[0]!.x, 1)
			expect(backbone[i]!.y).toBeGreaterThan(backbone[i - 1]!.y)
		}
		expect(glucoseLayout.atoms.find((a) => a.displayLabel === "HO")?.symbol).toBe("O")
		expect(
			glucoseLayout.atoms.filter((a) => a.displayLabel === "H").every((a) => a.symbol === "H")
		).toBe(true)

		const lewisTable = [
			"\\begin{tabular}{c@{\\qquad}c@{\\qquad}c}",
			"  \\chemfig{H-[:-37.75]\\charge{225=\\:,315=\\:}{O}-[:37.75]H} &",
			"  \\chemfig{\\charge{90=\\:}{N}(-[:-90]H)(-[:-150]H)-[:-30]H} &",
			"  \\chemfig{\\charge{90=\\:,270=\\:}{O}=C=\\charge{90=\\:,270=\\:}{O}} \\\\[4pt]",
			"  water & ammonia & carbon dioxide",
			"\\end{tabular}"
		].join("\n")
		const lewisLayout = layoutChemfig(lewisTable)
		expect(lewisLayout.atoms.some((a) => a.displayLabel.includes("tabular"))).toBe(false)
		const lonePairs = lewisLayout.annotations?.filter((a) => a.text === "∶") ?? []
		expect(lonePairs).toHaveLength(7)
		expect(lonePairs.every((a) => a.rotateDeg !== undefined)).toBe(true)
		expect(lewisLayout.annotations?.map((a) => a.text)).toEqual(
			expect.arrayContaining(["water", "ammonia", "carbon dioxide"])
		)

		const lewisView = render(<ChemfigSvgCanvas layout={lewisLayout} ariaLabel="Lewis structures" />)
		expect(lewisView.container.querySelectorAll('[data-slot="chem-2d-svg"] text[transform*="rotate("]')).toHaveLength(7)

		const allTexerExamples = [
			"\\chemfig{*6(-=-=-=)}",
			"\\chemfig{H_3C-CH_2-OH}",
			"\\chemfig{CH_3-C(=[:90]O)-[:330]OH}",
			"\\chemfig{H_2N-C(-[2]H)(-[6]CH_3)-C(=[1]O)-[7]OH}",
			glucoseOpt,
			"\\chemfig{*6(=-=(-COOH)-(-O-[::-60]C(=[::-60]O)-[::60]CH_3)=-)}",
			"\\chemfig{*6((=O)-N(-CH_3)-(=O)-N(-CH_3)-*5(-N=-N(-CH_3)-)=-)}",
			"\\schemestart\n\\chemfig{A} \\+ \\chemfig{B}\n\\arrow{->[catalyst][heat]}\n\\chemfig{C}\n\\schemestop",
			"\\schemestart\n\\chemfig{CH_3-C(=[1]O)-[7]OH}\n\\+ \\chemfig{C_2H_5OH}\n\\arrow{<=>[H$^+$]}[,0.7]\n\\chemfig{CH_3-C(=[1]O)-[7]OC_2H_5}\n\\+ \\chemfig{H_2O}\n\\schemestop",
			lewisTable,
			"\\schemestart\n\\chemfig{*6(=-=-=-)}\n\\arrow{<->}\n\\chemfig{*6(-=-=-=)}\n\\arrow(@c2--){0}[,0.4]\\quad\\text{or}\\quad\n\\chemfig{**6(------)}\n\\schemestop",
			"\\chemfig{CHO-[6](-[4]H)(-[0]OH)-[6](-[4]HO)(-[0]H)-[6](-[4]H)(-[0]OH)-[6](-[4]H)(-[0]OH)-[6]CH_2OH}",
			[
				"\\begin{tabular}{c}",
				"  \\chemfig{H_2N-CH_2-C(=[1]O)-[7]OH} \\quad $+$ \\quad \\chemfig{H_2N-CH_2-C(=[1]O)-[7]OH} \\\\[2pt]",
				"  \\tikz\\draw[->, thick] (0,0) -- (0,-0.8); \\\\[2pt]",
				"  \\chemfig{H_2N-CH_2-C(=[1]O)-[7,,,,draw=orange!85!black, line width=1.4pt]N(-[6]H)-CH_2-C(=[1]O)-[7]OH} \\quad $+$ \\quad \\chemfig{H_2O}",
				"\\end{tabular}"
			].join("\n")
		]
		for (const src of allTexerExamples) {
			expect(isChemfigCode(src)).toBe(true)
			const layout = layoutChemfig(src)
			expect(layout.atoms.length).toBeGreaterThan(0)
			for (let i = 0; i < layout.atoms.length; i += 1) {
				for (let j = i + 1; j < layout.atoms.length; j += 1) {
					const dist = Math.hypot(layout.atoms[i]!.x - layout.atoms[j]!.x, layout.atoms[i]!.y - layout.atoms[j]!.y)
					expect(dist).toBeGreaterThanOrEqual(20)
				}
			}
		}
	})

	it("renders equilibrium scheme arrows as unclipped symmetric half-harpoons with explicit marker viewBox", () => {
		const esterification = [
			"\\schemestart",
			"\\chemfig{CH_3-C(=[1]O)-[7]OH}",
			"\\+ \\chemfig{C_2H_5OH}",
			"\\arrow{<=>[$H^+$]}",
			"\\chemfig{CH_3-C(=[1]O)-[7]OC_2H_5}",
			"\\+ \\chemfig{H_2O}",
			"\\schemestop"
		].join("\n")

		const layout = layoutChemfig(esterification)
		const arr = layout.schemeArrows?.[0]
		expect(arr).toBeDefined()
		expect(arr?.kind).toBe("equilibrium")

		const view = render(<ChemfigSvgCanvas layout={layout} ariaLabel="Esterification equilibrium" />)
		const svg = view.container.querySelector('[data-slot="chem-2d-svg"]')
		const marker = svg?.querySelector("defs marker")
		expect(marker?.getAttribute("viewBox")).toBe("0 0 10 10")
		expect(marker?.getAttribute("markerUnits")).toBe("userSpaceOnUse")
		expect(marker?.getAttribute("markerWidth")).toBe("9")
		expect(marker?.getAttribute("markerHeight")).toBe("9")
		expect(marker?.getAttribute("marker-width")).toBeNull()
		expect(marker?.getAttribute("marker-units")).toBeNull()

		const eqGroup = svg?.querySelector('[data-chem-scheme-arrow="equilibrium"]')
		expect(eqGroup).toBeTruthy()
		const lines = eqGroup?.querySelectorAll("line") ?? []
		const polygons = eqGroup?.querySelectorAll("polygon") ?? []
		expect(lines).toHaveLength(2)
		expect(polygons).toHaveLength(2)
		for (const line of lines) {
			expect(line.getAttribute("marker-end")).toBeNull()
			expect(line.getAttribute("marker-start")).toBeNull()
		}
		const topTipX = Number(polygons[0]?.getAttribute("points")?.split(" ")[0]?.split(",")[0])
		const bottomTipX = Number(polygons[1]?.getAttribute("points")?.split(" ")[0]?.split(",")[0])
		expect(topTipX).toBe(Math.max(arr!.x1, arr!.x2))
		expect(bottomTipX).toBe(Math.min(arr!.x1, arr!.x2))
		expect(eqGroup?.textContent).toContain("H⁺")
	})

	it("renders 3D plane with ++ relative coords, upright normal vector, midpoint sloped label, painter order, and bold math", () => {
		const plane3d = [
			"\\tdplotsetmaincoords{65}{120}",
			"\\begin{tikzpicture}[tdplot_main_coords, scale=1.5, >={Stealth}, every node/.style={font=\\small}]",
			"  \\coordinate (P0) at (0,0,1);",
			"  \\fill[blue!12, draw=blue!50!black] (-1.2,1.2,1) -- ++(1.8,1.8,-1.8) -- ++(2.4,-2.4,0) -- ++(-1.8,-1.8,1.8) -- cycle;",
			"  \\draw[->] (0,0,0) -- (2.4,0,0) node[anchor=north east] {$x$};",
			"  \\draw[->] (0,0,0) -- (0,2.4,0) node[anchor=north west] {$y$};",
			"  \\draw[->] (0,0,0) -- (0,0,2.6) node[anchor=south] {$z$};",
			"  \\draw[->, thick, orange!85!black] (P0) -- node[below, sloped, font=\\footnotesize] {$\\mathbf{r} - \\mathbf{r}_0$} (1.2,0,0.4) node[below] {$P$};",
			"  \\draw[->, very thick, red!70!black] (P0) -- ++(0.5,0.5,1) node[above] {$\\mathbf{n}$};",
			"  \\fill (P0) circle (1.3pt) node[left] {$P_0$};",
			"  \\node[anchor=west] at (0,2.2,2.2) {$\\mathbf{n} \\cdot (\\mathbf{r} - \\mathbf{r}_0) = 0$};",
			"\\end{tikzpicture}"
		].join("\n")

		expect(isTikz3DPlotCode(plane3d)).toBe(true)
		const parsed = parseTikz3DPlot(plane3d)
		expect(parsed.ok).toBe(true)
		if (!parsed.ok) return

		const { spec } = parsed
		expect(spec.polygons).toHaveLength(1)
		expect(spec.segments).toHaveLength(5)

		const polyPts = spec.polygons[0]!.pointsStr.split(" ").map((pair) => {
			const [x, y] = pair.split(",").map(Number)
			return { x: x!, y: y! }
		})
		expect(polyPts).toHaveLength(4)
		expect(polyPts[1]!.x - polyPts[0]!.x).toBeCloseTo(polyPts[2]!.x - polyPts[3]!.x, 0)
		expect(polyPts[1]!.y - polyPts[0]!.y).toBeCloseTo(polyPts[2]!.y - polyPts[3]!.y, 0)

		const orangeSeg = spec.segments.find((s) => s.strokeWidth === 1.65)
		const redSeg = spec.segments.find((s) => s.strokeWidth === 2)
		expect(orangeSeg).toBeDefined()
		expect(redSeg).toBeDefined()
		expect(redSeg!.y2).toBeLessThan(redSeg!.y1)

		const rVecLbl = spec.labels.find((l) => l.text.includes("r - r₀"))
		const pLbl = spec.labels.find((l) => l.text === "P")
		const nLbl = spec.labels.find((l) => l.text === "n")
		const eqLbl = spec.labels.find((l) => l.text.includes("= 0"))
		expect(rVecLbl).toBeDefined()
		expect(pLbl).toBeDefined()
		expect(nLbl).toBeDefined()
		expect(eqLbl).toBeDefined()
		expect(Math.hypot(rVecLbl!.x - pLbl!.x, rVecLbl!.y - pLbl!.y)).toBeGreaterThan(15)
		expect(rVecLbl!.rotateDeg).toBeDefined()
		expect(rVecLbl!.color).toBe(orangeSeg!.strokeColor)
		expect(rVecLbl!.fontSize).toBe(10.5)
		expect(nLbl!.color).toBe(redSeg!.strokeColor)
		expect(nLbl!.y).toBeLessThan(redSeg!.y2)

		const [vbX, , vbW] = spec.viewBox.split(" ").map(Number)
		expect(vbX! + vbW!).toBeGreaterThan(eqLbl!.x + 40)

		const view = render(<Tikz3DPlotSvg spec={spec} ariaLabel="Plane equation 3D" />)
		const svg = view.container.querySelector('[data-slot="tikz-3dplot-svg"]')
		expect(svg).toBeTruthy()
		const shapes = Array.from(svg?.querySelectorAll("polygon, line") ?? [])
		expect(shapes[0]?.tagName.toLowerCase()).toBe("polygon")
		expect(svg?.querySelectorAll('tspan[font-weight="700"]').length).toBeGreaterThanOrEqual(4)
		expect(svg?.querySelector('text[transform*="rotate("]')).toBeTruthy()
	})

	it("renders 3D parametric helix with 3D guide arcs, brace-less \\foreach pitch ticks, and stacked multiline \\dfrac label", () => {
		const helix3d = [
			"\\tdplotsetmaincoords{70}{110}",
			"\\begin{tikzpicture}[tdplot_main_coords, scale=1.5, >={Stealth}, every node/.style={font=\\small}]",
			"  \\draw[gray!50] (1,0,0) arc[start angle=0, end angle=360, radius=1];",
			"  \\draw[gray!50] (0,0,2.4) ++(1,0,0) arc[start angle=0, end angle=360, radius=1];",
			"  \\draw[->] (0,0,0) -- (0,0,3) node[anchor=south] {$z$};",
			"  \\draw[very thick, blue!70!black, domain=0:1080, samples=240, smooth, variable=\\t] plot ({cos(\\t)}, {sin(\\t)}, {0.8*\\t/360});",
			"  \\foreach \\z in {1, 1.8} \\draw[thin, orange!70!black] (0,1,\\z) -- (0,1.45,\\z);",
			"  \\draw[<->, orange!85!black, thick] (0,1.35,1) -- node[right] {$h$} (0,1.35,1.8);",
			"  \\node[anchor=west, align=left] at (0,2.1,1.4) {$x = \\cos t$\\\\$y = \\sin t$\\\\$z = \\dfrac{h t}{2\\pi}$};",
			"\\end{tikzpicture}"
		].join("\n")

		expect(isTikz3DPlotCode(helix3d)).toBe(true)
		const parsed = parseTikz3DPlot(helix3d)
		expect(parsed.ok).toBe(true)
		if (!parsed.ok) return

		const { spec } = parsed
		expect(spec.arcs).toHaveLength(3)
		const helixArc = spec.arcs.find((a) => a.strokeWidth === 2)
		expect(helixArc).toBeDefined()
		expect(helixArc!.pathD.split(" L ")).toHaveLength(240)

		const zAxis = spec.segments.find((s) => s.arrow === "end")
		expect(zAxis).toBeDefined()
		expect(helixArc!.drawOrder).toBeGreaterThan(zAxis!.drawOrder ?? -1)

		expect(spec.segments).toHaveLength(4)
		const pitchDim = spec.segments.find((s) => s.arrow === "both")
		expect(pitchDim).toBeDefined()

		const hLbl = spec.labels.find((l) => l.text === "h")
		expect(hLbl).toBeDefined()
		expect(hLbl!.color).toBe(pitchDim!.strokeColor)

		const eqLbl = spec.labels.find((l) => l.text.includes("\n"))
		expect(eqLbl).toBeDefined()
		expect(eqLbl!.text.split("\n")).toHaveLength(3)
		const [vbX, , vbW] = spec.viewBox.split(" ").map(Number)
		expect(vbX! + vbW!).toBeGreaterThan(eqLbl!.x + 40)

		const view = render(<Tikz3DPlotSvg spec={spec} ariaLabel="3D Helix" />)
		const svg = view.container.querySelector('[data-slot="tikz-3dplot-svg"]')
		expect(svg?.querySelectorAll('[data-tikz3d-arc="true"]')).toHaveLength(3)
		expect(svg?.querySelector('[data-tikz3d-fraction="true"]')).toBeTruthy()
		expect(svg?.textContent).toContain("cos")
		expect(svg?.textContent).toContain("sin")
		expect(svg?.textContent).toContain("2π")
		expect(svg?.textContent).toContain("h")
		expect(svg?.textContent).toContain("z")
	})

	it("renders full diode/led filled, pnp emitter at top, reversed v<= polarity, upright 5V, and off-center R = V/I", () => {
		const circuit = [
			"\\begin{circuitikz}[american voltages]",
			"  \\draw (0,0) to[full diode, l=$U_0 = 5V$] (2,0);",
			"  \\draw (2,0) to[full led] (4,0);",
			"  \\draw (4,0) to[R, v<=$U_1$] (6,0);",
			"  \\draw (6,0) to[R, v>=$U_2$] (8,0);",
			"  \\draw (2,3) node[pnp] (Q) {};",
			"  \\draw (Q.E) -- ++(0,0.8) (Q.C) -- ++(0,-0.8);",
			"  \\node[anchor=west] at (0,-2) {$R = \\dfrac{V}{I}$};",
			"\\end{circuitikz}"
		].join("\n")

		const parsed = parseCircuitikzToPhysicsDiagram(circuit)
		expect(parsed.ok).toBe(true)
		if (!parsed.ok) return

		const diode = parsed.spec.circuitDipoles?.find((d) => d.kind === "diode")
		const led = parsed.spec.circuitDipoles?.find((d) => d.kind === "led")
		expect(diode?.filled).toBe(true)
		expect(led?.filled).toBe(true)

		const resistors = parsed.spec.circuitDipoles?.filter((d) => d.kind === "resistor") ?? []
		expect(resistors[0]?.voltageDir).toBe("backward")
		expect(resistors[1]?.voltageDir).toBe("forward")

		const pnpNode = parsed.spec.circuitNodes?.find((n) => n.kind === "pnp")
		expect(pnpNode).toBeDefined()
		const eWire = parsed.spec.circuitDipoles?.find(
			(d) => d.kind === "wire" && d.fromY > d.toY
		)
		const cWire = parsed.spec.circuitDipoles?.find(
			(d) => d.kind === "wire" && d.fromY < d.toY
		)
		expect(eWire).toBeDefined()
		expect(cWire).toBeDefined()
		expect(eWire!.fromY).toBeLessThan(cWire!.fromY)

		const view = render(<CircuitSvgCanvas spec={parsed.spec} ariaLabel="Circuit fixes" />)
		const diodePolys = view.container.querySelectorAll('[data-circuit-dipole="diode"] polygon, [data-circuit-dipole="led"] polygon')
		expect(diodePolys).toHaveLength(2)
		for (const poly of diodePolys) {
			expect(poly.getAttribute("fill")).toBe("currentColor")
		}

		const pnpArrowPts = view.container
			.querySelector('[data-circuit-node="pnp"] polygon')
			?.getAttribute("points")
		expect(pnpArrowPts).toBeTruthy()
		const arrowYCoords = (pnpArrowPts ?? "")
			.split(" ")
			.map((pair) => Number(pair.split(",")[1]))
		expect(arrowYCoords.every((y) => y < 0)).toBe(true)

		const polGroups = view.container.querySelectorAll("[data-circuit-polarity], [data-circuit-voltage-arrow]")
		expect(polGroups).toHaveLength(2)
		const backwardPlusX = Number(
			[...polGroups[0]!.querySelectorAll("text")].find((t) => t.textContent === "+")?.getAttribute("x")
		)
		const backwardMinusX = Number(
			[...polGroups[0]!.querySelectorAll("text")].find((t) => t.textContent === "−")?.getAttribute("x")
		)
		const forwardPlusX = Number(
			[...polGroups[1]!.querySelectorAll("text")].find((t) => t.textContent === "+")?.getAttribute("x")
		)
		const forwardMinusX = Number(
			[...polGroups[1]!.querySelectorAll("text")].find((t) => t.textContent === "−")?.getAttribute("x")
		)
		expect(backwardPlusX).toBeGreaterThan(backwardMinusX)
		expect(forwardPlusX).toBeLessThan(forwardMinusX)

		const unitTspan = [
			...view.container.querySelectorAll('[data-circuit-dipole="diode"] tspan')
		].find((t) => t.textContent === "V")
		expect(unitTspan?.getAttribute("font-style")).toBe("normal")

		const stackedEqGroup = view.container.querySelector('[data-circuit-node="label"] line')
		expect(stackedEqGroup).toBeTruthy()
		const stackedTexts = [...view.container.querySelectorAll('[data-circuit-node="label"] text')].map(
			(t) => t.textContent
		)
		expect(stackedTexts).toContain("R =")
		expect(stackedTexts).toContain("V")
		expect(stackedTexts).toContain("I")
	})

	it("preserves H^+ ions, resolves ChemFig [::60] after leading [6], and parses tabular \\tikz\\draw[<->]", () => {
		const schemeLayout = layoutChemfig("\\schemestart A + H^+ \\arrow{->} B \\schemestop")
		expect(schemeLayout.schemePlusSigns).toHaveLength(1)
		expect(schemeLayout.atoms.some((a) => a.displayLabel === "H⁺")).toBe(true)
		expect(schemeLayout.atoms.some((a) => a.displayLabel.endsWith("^"))).toBe(false)

		const relLayout = layoutChemfig("\\chemfig{[6]A-[0]B-[::60]C}")
		const atomA = relLayout.atoms.find((a) => a.displayLabel === "A")!
		const atomB = relLayout.atoms.find((a) => a.displayLabel === "B")!
		const atomC = relLayout.atoms.find((a) => a.displayLabel === "C")!
		expect(atomB.y).toBeCloseTo(atomA.y, 1)
		expect(atomB.x).toBeGreaterThan(atomA.x)
		expect(atomC.y).toBeLessThan(atomB.y)
		const bcAngleDeg = (Math.atan2(-(atomC.y - atomB.y), atomC.x - atomB.x) * 180) / Math.PI
		expect(bcAngleDeg).toBeCloseTo(60, 0)

		const tabLayout = layoutChemfig(
			"\\begin{tabular}{c}\n\\chemfig{A} \\\\[2pt]\n\\tikz\\draw[<->, thick] (0,0) -- (0,-0.8); \\\\[2pt]\n\\chemfig{B}\n\\end{tabular}"
		)
		expect(tabLayout.schemeArrows?.[0]?.kind).toBe("double")
	})

	it("supports 3D delta angle arcs, braced domain/variable plots, rotated sloped fractions, unary minus, and multiple inline fractions", () => {
		const tex = [
			"\\tdplotsetmaincoords{65}{120}",
			"\\begin{tikzpicture}[tdplot_main_coords, scale=1.5]",
			"  \\draw (1,0,0) arc[start angle=0, delta angle=90, radius=1];",
			"  \\draw[domain={-1:1}, samples=12, variable={\\t}] plot ({\\t}, {0}, {\\t*\\t});",
			"  \\draw (0,0,0) -- node[sloped] {$\\dfrac{a}{b}$} (2,0,0);",
			"  \\node at (-1,0,0) {$(-1, 0)$};",
			"  \\node at (0,2,0) {$\\dfrac{1}{2} + \\dfrac{3}{4}$};",
			"\\end{tikzpicture}"
		].join("\n")

		const parsed = parseTikz3DPlot(tex)
		expect(parsed.ok).toBe(true)
		if (!parsed.ok) return

		expect(parsed.spec.arcs).toHaveLength(2)
		const deltaArc = parsed.spec.arcs.find((a) => a.drawOrder === 0)!
		expect(deltaArc.pathD.split(" L ")).toHaveLength(25)

		const plotArc = parsed.spec.arcs.find((a) => a.drawOrder === 1)!
		expect(plotArc.pathD.split(" L ")).toHaveLength(12)

		const view = render(<Tikz3DPlotSvg spec={parsed.spec} ariaLabel="3D fixes" />)
		const rotatedMultiline = view.container.querySelector(
			'[data-tikz3d-multiline-label="true"][transform*="rotate("]'
		)
		expect(rotatedMultiline).toBeTruthy()
		expect(view.container.textContent).toContain("(−1, 0)")
		expect(view.container.textContent).not.toContain("( − 1, 0)")

		const fracLines = view.container.querySelectorAll('[data-tikz3d-fraction="true"] line')
		expect(fracLines).toHaveLength(3)
		const horizontalMultiline = [...view.container.querySelectorAll('[data-tikz3d-multiline-label="true"]')].find(
			(el) => !el.hasAttribute("transform")
		)
		expect(horizontalMultiline?.querySelectorAll('[data-tikz3d-fraction="true"] line')).toHaveLength(2)
	})
})
