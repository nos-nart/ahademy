import { Effect } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	decodeStemBlockFence,
	isCircuitikzCode,
	parseCircuitikzToPhysicsDiagram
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
})
