import type { CircuitDipoleSpec, CircuitNodeSpec } from "@ahademy/comark-tikz"
import { Effect } from "effect"
import { describe, expect, expectTypeOf, it } from "vite-plus/test"
import {
	decodeStemBlockFence,
	isCircuitikzCode,
	parseCircuitikzToPhysicsDiagram,
	type PhysicsDiagramBlockSpec
} from "../src/index"

describe("CircuiTikZ parser", () => {
	it("parses RLC European & American circuits, labels, currents, voltages, poles, ground, and foreach", () => {
		const rcCircuit = [
			"\\begin{circuitikz}[european]",
			"  \\coordinate (A) at (0,0);",
			"  \\draw (A) node[ground] {}",
			"    to[V, l=$U$, v=$U_{AB}$] (0,2)",
			"    to[R, l=$R_1$, i=$I_1$, *-*] (2,2)",
			"    to[C, l=$C_1$] (4,2)",
			"    to[L, l=$L_1$] (4,0)",
			"    to[ammeter, o-o] (2,0)",
			"    -- (A);",
			"\\end{tikzpicture}"
		]
			.join("\n")
			.replace("\\end{tikzpicture}", "\\end{circuitikz}")

		expect(isCircuitikzCode(rcCircuit)).toBe(true)
		const parsed = parseCircuitikzToPhysicsDiagram(rcCircuit)
		expect(parsed.ok).toBe(true)
		if (parsed.ok) {
			expect(parsed.spec.diagramKind).toBe("circuit")
			expect(parsed.spec.circuitStyle).toBe("european")
			const kinds = (parsed.spec.circuitDipoles ?? []).map((d) => d.kind)
			expect(kinds).toEqual([
				"voltage_source",
				"resistor",
				"capacitor",
				"inductor",
				"ammeter",
				"wire"
			])
			const r1 = parsed.spec.circuitDipoles?.find((d) => d.kind === "resistor")
			expect(r1?.label).toBe("R₁")
			expect(r1?.currentLabel).toBe("I₁")
			expect(r1?.startPole).toBe("solid")
			expect(r1?.endPole).toBe("solid")
			const v1 = parsed.spec.circuitDipoles?.find((d) => d.kind === "voltage_source")
			expect(v1?.voltageLabel).toBe("U_AB")
			const ammeter = parsed.spec.circuitDipoles?.find((d) => d.kind === "ammeter")
			expect(ammeter?.startPole).toBe("open")
			expect(ammeter?.endPole).toBe("open")
			expect(parsed.spec.circuitNodes?.some((n) => n.kind === "ground")).toBe(true)
		}

		const americanFence = [
			"\\usepackage[american]{circuitikz}",
			"\\begin{circuitikz}",
			"  \\draw (0,0) to[battery, l=$E$] (0,2) -| (3,0);",
			"  \\foreach \\x in {1, 2} \\node[circ] at (\\x, 2) {};",
			"\\end{circuitikz}"
		].join("\n")

		const decoded = Effect.runSync(decodeStemBlockFence("physics-diagram", americanFence))
		expect(decoded._tag).toBe("physics-diagram")
		if (decoded._tag === "physics-diagram") {
			expect(decoded.circuitStyle).toBe("american")
			expect(decoded.circuitDipoles?.map((d) => d.kind)).toEqual(["battery", "wire", "wire"])
			expect(decoded.circuitNodes?.filter((n) => n.kind === "junction")).toHaveLength(2)
		}
	})

	it("handles shorthand R=/battery1=/sV=/D=/cspst= options, open dipoles, inline named nodes, orthogonal coords, multi-subpath cycle, and node-only circuits", () => {
		const tex = [
			"% \\ctikzset{american}",
			"\\begin{circuitikz}[european]",
			"  \\draw (0,0) node[ground, label=below:GND] (gnd) {}",
			"    to[american voltage source=$U_s$, v<=$U$] (0,2)",
			"    to[R=$R_1$, l_=$R_a$, i<=$I_1$] (2,2)",
			"    to[battery1=$E$] (2,4)",
			"    to[sV=$v(t)$] (4,4)",
			"    to[D=$D_1$] (6,4)",
			"    to[cspst=$K$] (6,2)",
			"    to[open, v=$V_o$, o-o] (6,0)",
			"    -- (gnd);",
			"  \\coordinate (P) at (1,1);",
			"  \\coordinate (Q) at (3,3);",
			"  \\draw (P) -- (P |- Q) -- (Q) [auto] (4,0) -- (5,0) -- (5,1) -- cycle;",
			"\\end{circuitikz}"
		].join("\n")

		const parsed = parseCircuitikzToPhysicsDiagram(tex)
		expect(parsed.ok).toBe(true)
		if (parsed.ok) {
			expect(parsed.spec.circuitStyle).toBe("european")
			const dipoles = parsed.spec.circuitDipoles ?? []
			expect(dipoles.slice(0, 8).map((d) => d.kind)).toEqual([
				"voltage_source",
				"resistor",
				"battery",
				"ac_source",
				"diode",
				"switch_open",
				"open",
				"wire"
			])
			expect(dipoles[0]?.style).toBe("american")
			expect(dipoles[0]?.voltageLabel).toBe("U")
			expect(dipoles[1]?.label).toBe("Rₐ")
			expect(dipoles[1]?.labelSide).toBe("below")
			expect(dipoles[1]?.currentDir).toBe("backward")
			expect(dipoles[2]?.label).toBe("E")
			expect(dipoles[3]?.label).toBe("v(t)")
			expect(dipoles[4]?.label).toBe("D₁")
			expect(dipoles[5]?.label).toBe("K")
			expect(dipoles[6]?.voltageLabel).toBe("Vₒ")

			const gndNode = parsed.spec.circuitNodes?.find((n) => n.kind === "ground")
			expect(gndNode?.label).toBe("GND")
			expect(gndNode?.labelPos).toBe("bottom")

			// Multi-subpath cycle closes back to (4,0) rather than (P), and [auto] does not add a phantom wire
			const lastCycleWire = dipoles[dipoles.length - 1]!
			const firstSecondSubpathWire = dipoles[dipoles.length - 3]!
			expect(lastCycleWire.toX).toBe(firstSecondSubpathWire.fromX)
			expect(lastCycleWire.toY).toBe(firstSecondSubpathWire.fromY)
		}

		const nodeOnly = parseCircuitikzToPhysicsDiagram(
			"\\begin{circuitikz}\\node[ground] (G) at (0,0) {G}; \\node[ocirc, label=above:$A$] at (0,1) {};\\end{circuitikz}"
		)
		expect(nodeOnly.ok).toBe(true)
		if (nodeOnly.ok) {
			expect(nodeOnly.spec.circuitDipoles).toHaveLength(0)
			expect(nodeOnly.spec.circuitNodes).toHaveLength(2)
			expect(nodeOnly.spec.circuitNodes?.[1]?.label).toBe("A")
			expect(nodeOnly.spec.circuitNodes?.[1]?.labelPos).toBe("top")
		}
	})

	it("defaults plain \\begin{circuitikz} without style option to standard (zigzag R + European V)", () => {
		const dividerTex = [
			"\\begin{circuitikz}",
			"  \\draw (0,0) to[V, v=$V_{in}$] (0,3)",
			"        to[R, l=$R_1$] (3,3)",
			"        to[short, -o] (4.2,3) node[right] {$V_{out}$};",
			"  \\draw (3,3) to[R, l=$R_2$] (3,0);",
			"  \\draw (0,0) -- (3,0) to[short, -o] (4.2,0) node[right] {GND};",
			"\\end{circuitikz}"
		].join("\n")

		const parsed = parseCircuitikzToPhysicsDiagram(dividerTex)
		expect(parsed.ok).toBe(true)
		if (parsed.ok) {
			expect(parsed.spec.circuitStyle).toBe("standard")
			const v = parsed.spec.circuitDipoles?.find((d) => d.kind === "voltage_source")
			expect(v?.voltageLabel).toBe("Vᵢₙ")
			const resistors = parsed.spec.circuitDipoles?.filter((d) => d.kind === "resistor") ?? []
			expect(resistors).toHaveLength(2)
			expect(resistors[0]?.label).toBe("R₁")
			expect(resistors[1]?.label).toBe("R₂")
			const gndLabel = parsed.spec.circuitNodes?.find((n) => n.label === "GND")
			expect(gndLabel?.labelPos).toBe("right")
		}
	})

	it("keeps PhysicsDiagramBlockSpec circuitDipoles and circuitNodes schemas in compile-time parity with @ahademy/comark-tikz", () => {
		type DomainCircuitDipole = NonNullable<PhysicsDiagramBlockSpec["circuitDipoles"]>[number]
		type DomainCircuitNode = NonNullable<PhysicsDiagramBlockSpec["circuitNodes"]>[number]

		expectTypeOf<keyof DomainCircuitDipole>().toEqualTypeOf<keyof CircuitDipoleSpec>()
		expectTypeOf<DomainCircuitDipole>().toExtend<CircuitDipoleSpec>()
		expectTypeOf<CircuitDipoleSpec>().toExtend<DomainCircuitDipole>()

		expectTypeOf<keyof DomainCircuitNode>().toEqualTypeOf<keyof CircuitNodeSpec>()
		expectTypeOf<DomainCircuitNode>().toExtend<CircuitNodeSpec>()
		expectTypeOf<CircuitNodeSpec>().toExtend<DomainCircuitNode>()
	})
})
