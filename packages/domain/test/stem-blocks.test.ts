import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	decodeStemBlockFence,
	makeMath3DPreset,
	Subject,
	validateMarkdownStemBlocks
} from "../src/index"

describe("Multi-subject taxonomy and STEM block schemas", () => {
	it.effect("accepts all seven Vietnamese STEM and IT subjects", () =>
		Effect.gen(function*() {
			const subjects = [
				"math",
				"physics",
				"chemistry",
				"biology",
				"natural_science",
				"informatics",
				"technology"
			] as const
			for (const candidate of subjects) {
				const decoded = yield* Schema.decodeUnknownEffect(Subject)(candidate)
				expect(decoded).toBe(candidate)
			}
		})
	)

	it.effect("decodes all five STEM fenced block variants and presets", () =>
		Effect.gen(function*() {
			// All 4 math-3d presets
			const presets = [
				"pyramid_sabcd",
				"tetrahedron_sabc",
				"prism_abca1b1c1",
				"axes_oxyz"
			] as const
			for (const preset of presets) {
				const spec = makeMath3DPreset(preset)
				const decoded = yield* decodeStemBlockFence(
					"math-3d",
					JSON.stringify(spec)
				)
				expect(decoded._tag).toBe("math-3d")
				if (decoded._tag === "math-3d") {
					expect(decoded.preset).toBe(preset)
				}
			}

			// math-2d variant
			const math2dJson = JSON.stringify({
				_tag: "math-2d",
				xDomain: [-5, 5],
				yDomain: [-5, 5],
				functions: [
					{ id: "f1", expression: "x^2", labelLatex: "y=x^2" }
				],
				vectors: [
					{ id: "v1", tail: [0, 0], tip: [1, 2], labelLatex: "\\vec{u}" }
				]
			})
			const decodedMath2D = yield* decodeStemBlockFence("math-2d", math2dJson)
			expect(decodedMath2D._tag).toBe("math-2d")

			// chem-2d variant
			const chem2dJson = JSON.stringify({
				_tag: "chem-2d",
				smiles: "CCO",
				caption: "Ethanol molecule"
			})
			const decodedChem = yield* decodeStemBlockFence("chem-2d", chem2dJson)
			expect(decodedChem._tag).toBe("chem-2d")

			// bio-diagram variant
			const bioJson = JSON.stringify({
				_tag: "bio-diagram",
				diagramKind: "pedigree",
				nodes: [
					{
						id: "I-1",
						generation: 1,
						sex: "male",
						phenotype: "affected",
						label: "I.1"
					}
				]
			})
			const decodedBio = yield* decodeStemBlockFence("bio-diagram", bioJson)
			expect(decodedBio._tag).toBe("bio-diagram")

			// cs-graph variant
			const csGraphJson = JSON.stringify({
				_tag: "cs-graph",
				directed: true,
				nodes: [
					{ id: "n1", label: "A", x: 10, y: 20 },
					{ id: "n2", label: "B", x: 50, y: 60 }
				],
				edges: [
					{ from: "n1", to: "n2", weight: 3.5 }
				]
			})
			const decodedCsGraph = yield* decodeStemBlockFence("cs-graph", csGraphJson)
			expect(decodedCsGraph._tag).toBe("cs-graph")
		})
	)

	it.effect("fails with InvalidStemBlockError when a markdown STEM fence has invalid JSON", () =>
		Effect.gen(function*() {
			const badMarkdown = [
				"# Bai thi THPT Quoc Gia",
				"```math-3d",
				'{"_tag":"math-3d","preset":"invalid"}',
				"```"
			].join("\n")

			const error = yield* Effect.flip(validateMarkdownStemBlocks(badMarkdown))
			expect(error._tag).toBe("InvalidStemBlockError")
		})
	)

	it.effect("normalizes LLM shorthand STEM fenced blocks without explicit _tag or preset vertices while rejecting mismatched _tag", () =>
		Effect.gen(function*() {
			const shorthandMath2D = yield* decodeStemBlockFence(
				"math-2d",
				JSON.stringify({
					functions: [{ expression: "x^2 - 4" }]
				})
			)
			expect(shorthandMath2D._tag).toBe("math-2d")
			if (shorthandMath2D._tag === "math-2d") {
				expect(shorthandMath2D.xDomain).toEqual([-5, 5])
				expect(shorthandMath2D.functions[0]?.id).toBe("f1")
				expect(shorthandMath2D.vectors).toEqual([])
			}

			const shorthandMath3D = yield* decodeStemBlockFence(
				"math-3d",
				JSON.stringify({ preset: "pyramid_sabcd" })
			)
			expect(shorthandMath3D._tag).toBe("math-3d")
			if (shorthandMath3D._tag === "math-3d") {
				expect(shorthandMath3D.vertices).toHaveLength(5)
				expect(shorthandMath3D.edges).toHaveLength(8)
			}

			const shorthandCsGraph = yield* decodeStemBlockFence(
				"cs-graph",
				JSON.stringify({
					directed: true,
					nodes: [{ id: "A" }, { id: "B" }],
					edges: [{ from: "A", to: "B", weight: 5 }]
				})
			)
			expect(shorthandCsGraph._tag).toBe("cs-graph")
			if (shorthandCsGraph._tag === "cs-graph") {
				expect(shorthandCsGraph.nodes[0]?.label).toBe("A")
				expect(typeof shorthandCsGraph.nodes[0]?.x).toBe("number")
			}

			const mismatched = yield* Effect.flip(
				decodeStemBlockFence(
					"math-2d",
					JSON.stringify({ _tag: "chem-2d", smiles: "CCO" })
				)
			)
			expect(mismatched._tag).toBe("InvalidStemBlockError")

			const fnVariationMath2D = yield* decodeStemBlockFence(
				"math-2d",
				JSON.stringify({
					functions: [{ fn: "x^2" }],
					vectors: [{ from: [0, 0], to: [1, 2] }]
				})
			)
			expect(fnVariationMath2D._tag).toBe("math-2d")
			if (fnVariationMath2D._tag === "math-2d") {
				expect(fnVariationMath2D.functions[0]?.expression).toBe("x^2")
				expect(fnVariationMath2D.vectors[0]?.tail).toEqual([0, 0])
				expect(fnVariationMath2D.vectors[0]?.tip).toEqual([1, 2])
			}

			const tupleEdgesCsGraph = yield* decodeStemBlockFence(
				"cs-graph",
				JSON.stringify({
					directed: true,
					edges: [
						["A", "B", 7],
						["B", "C"]
					]
				})
			)
			expect(tupleEdgesCsGraph._tag).toBe("cs-graph")
			if (tupleEdgesCsGraph._tag === "cs-graph") {
				expect(tupleEdgesCsGraph.nodes.map((n) => n.id)).toEqual([
					"A",
					"B",
					"C"
				])
				expect(tupleEdgesCsGraph.edges[0]?.weight).toBe(7)
			}

			const pathwayBio = yield* decodeStemBlockFence(
				"bio-diagram",
				JSON.stringify({
					title: "Dòng thông tin di truyền",
					steps: ["ADN", "mARN", "Protein"]
				})
			)
			expect(pathwayBio._tag).toBe("bio-diagram")
			if (pathwayBio._tag === "bio-diagram") {
				expect(pathwayBio.diagramKind).toBe("pathway")
				expect(pathwayBio.nodes.map((n) => n.label)).toEqual([
					"ADN",
					"mARN",
					"Protein"
				])
			}

			const surfaceMath3D = yield* decodeStemBlockFence(
				"math-3d",
				JSON.stringify({
					title: "Mặt yên ngựa",
					surfaceExpression: "x^2 - y^2"
				})
			)
			expect(surfaceMath3D._tag).toBe("math-3d")
			if (surfaceMath3D._tag === "math-3d") {
				expect(surfaceMath3D.preset).toBe("custom")
				expect(surfaceMath3D.surfaceExpression).toBe("x^2 - y^2")
				expect(surfaceMath3D.vertices.length).toBeGreaterThanOrEqual(4)
			}

			const rangedMath2D = yield* decodeStemBlockFence(
				"math-2d",
				JSON.stringify({
					range: 30,
					functions: [{ expression: "2*x - 20" }]
				})
			)
			expect(rangedMath2D._tag).toBe("math-2d")
			if (rangedMath2D._tag === "math-2d") {
				expect(rangedMath2D.xDomain).toEqual([-30, 30])
				expect(rangedMath2D.yDomain).toEqual([-30, 30])
			}

			const labeledChem = yield* decodeStemBlockFence(
				"chem-2d",
				JSON.stringify({
					_tag: "chem-2d",
					smiles: "C_2H_5OH",
					label: "Ethanol"
				})
			)
			expect(labeledChem._tag).toBe("chem-2d")
			if (labeledChem._tag === "chem-2d") {
				expect(labeledChem.smiles).toBe("C_2H_5OH")
				expect(labeledChem.caption).toBe("Ethanol")
			}

			const formulaAliasChem = yield* decodeStemBlockFence(
				"chem-2d",
				JSON.stringify({
					formula: "H_2SO_4",
					name: "Axit sunfuric"
				})
			)
			expect(formulaAliasChem._tag).toBe("chem-2d")
			if (formulaAliasChem._tag === "chem-2d") {
				expect(formulaAliasChem.smiles).toBe("H_2SO_4")
				expect(formulaAliasChem.caption).toBe("Axit sunfuric")
			}
		})
	)

	it.effect("rejects math-2d blocks with inverted/equal/non-finite domains or empty function expressions", () =>
		Effect.gen(function*() {
			const invertedX = yield* Effect.flip(
				decodeStemBlockFence(
					"math-2d",
					JSON.stringify({
						_tag: "math-2d",
						xDomain: [5, -5],
						yDomain: [-5, 5],
						functions: [{ id: "f1", expression: "x^2" }],
						vectors: []
					})
				)
			)
			expect(invertedX._tag).toBe("InvalidStemBlockError")

			const equalY = yield* Effect.flip(
				decodeStemBlockFence(
					"math-2d",
					JSON.stringify({
						_tag: "math-2d",
						xDomain: [-5, 5],
						yDomain: [2, 2],
						functions: [{ id: "f1", expression: "x^2" }],
						vectors: []
					})
				)
			)
			expect(equalY._tag).toBe("InvalidStemBlockError")

			const blankFn = yield* Effect.flip(
				decodeStemBlockFence(
					"math-2d",
					JSON.stringify({
						_tag: "math-2d",
						xDomain: [-5, 5],
						yDomain: [-5, 5],
						functions: [{ id: "f1", expression: "   " }],
						vectors: []
					})
				)
			)
			expect(blankFn._tag).toBe("InvalidStemBlockError")
		})
	)

	it.effect("decodes all 5 new P0 STEM fences and v2 optional fields with normalization", () =>
		Effect.gen(function*() {
			const markdown = [
				"```variation-table",
				JSON.stringify({
					x: ["-\\infty", "0", "+\\infty"],
					derivative: ["-", "0", "+"],
					y: [
						{ text: "+\\infty", trend: "down" },
						{ text: "-1", trend: "up" },
						{ text: "+\\infty", trend: "none" }
					]
				}),
				"```",
				"```logic-tree",
				JSON.stringify({
					branches: ["A", { id: "B", label: "B|A", weight: "0.5" }]
				}),
				"```",
				"```data-chart",
				JSON.stringify({
					categories: ["[0;10)", "[10;20)"],
					series: [{ name: "Tần số", values: [5, 12] }]
				}),
				"```",
				"```physics-diagram",
				JSON.stringify({
					diagramKind: "circuit",
					elements: [{ id: "R1", kind: "resistor", label: "10 Ω", x: 100, y: 80 }]
				}),
				"```",
				"```chem-diagram",
				JSON.stringify({
					diagramKind: "galvanic_cell",
					species: [
						{ id: "Zn", label: "Zn|Zn2+", role: "anode" },
						{ id: "Cu", label: "Cu2+|Cu", role: "cathode" }
					]
				}),
				"```"
			].join("\n")

			const blocks = yield* validateMarkdownStemBlocks(markdown)
			expect(blocks).toHaveLength(5)
			expect(blocks.map((b) => b._tag)).toEqual([
				"variation-table",
				"logic-tree",
				"data-chart",
				"physics-diagram",
				"chem-diagram"
			])

			const v2Math2D = yield* decodeStemBlockFence(
				"math-2d",
				JSON.stringify({
					xDomain: [-4, 4],
					yDomain: [-4, 4],
					functions: [{ id: "f1", expression: "(x+1)/(x-1)" }],
					vectors: [],
					asymptotes: [{ axis: "x", value: 1, label: "x=1" }],
					shadedRegions: [{ upperFnId: "f1", fromX: 2, toX: 3 }],
					points: [{ x: 0, y: -1, kind: "closed", label: "(0;-1)" }]
				})
			)
			expect(v2Math2D._tag).toBe("math-2d")
		})
	)
})
