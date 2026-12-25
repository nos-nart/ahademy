import { describe, expect, it } from "@effect/vitest"
import { toolSchema } from "@tanstack/ai-effect"
import { MachineTest } from "@typeonce/effect-machine/testing"
import { Effect, Schema } from "effect"
import {
	compileMindMapOps,
	compileWhiteboardOps,
	emptyWhiteboardScene,
	estimateWhiteboardTextDimensions,
	lintWhiteboardScene,
	MAX_WHITEBOARD_OPS_PER_BATCH,
	MindMapApplyOpsInputSchema,
	type MindMapNode,
	MindMapViewerMachine,
	normalizeColor,
	removeWhiteboardElementsWithBindingBake,
	StemWhiteboardMachine,
	StudioFocusedShapeSchema,
	toCompactMindMapOutline,
	toFocusedWhiteboardShapes,
	WhiteboardApplyOpsInputSchema,
	type WhiteboardElement,
	type WhiteboardScene
} from "../src/index"

const SAMPLE_MINDMAP_ROOT: MindMapNode = {
	id: "0",
	label: "Dao động điều hòa",
	detailMarkdown: "Tổng quan dao động điều hòa cơ bản.",
	category: "root",
	children: [
		{
			id: "0.0",
			label: "Phương trình li độ",
			detailMarkdown: "$x = A\\cos(\\omega t + \\varphi)$",
			category: "formula",
			children: [
				{
					id: "0.0.0",
					label: "Biên độ A",
					category: "step",
					children: []
				}
			]
		},
		{
			id: "0.1",
			label: "Năng lượng",
			category: "method",
			children: []
		}
	]
}

describe("Studio Canvas Ops compiler, focused serializer, linter, and upgraded machines", () => {
	it("auto-sizes rectangle, ellipse (1.35x), diamond (1.45x), and text using deterministic text metrics", () => {
		const sample = "Định luật bảo toàn cơ năng"
		const rectDim = estimateWhiteboardTextDimensions(sample, 14, "rectangle")
		const ellipseDim = estimateWhiteboardTextDimensions(sample, 14, "ellipse")
		const diamondDim = estimateWhiteboardTextDimensions(sample, 14, "diamond")
		const textDim = estimateWhiteboardTextDimensions(sample, 18, "text")

		expect(ellipseDim.width).toBeGreaterThan(rectDim.width)
		expect(ellipseDim.height).toBeGreaterThan(rectDim.height)
		expect(diamondDim.width).toBeGreaterThan(ellipseDim.width)
		expect(diamondDim.height).toBeGreaterThan(ellipseDim.height)
		expect(textDim.width).toBeGreaterThanOrEqual(60)
		expect(textDim.height).toBeGreaterThanOrEqual(18 * 1.35)

		const compiled = compileWhiteboardOps(emptyWhiteboardScene(), [
			{ op: "add", id: "r1", kind: "rectangle", text: sample, x: 40, y: 40 },
			{ op: "add", id: "e1", kind: "ellipse", text: sample, x: 40, y: 200 },
			{ op: "add", id: "d1", kind: "diamond", text: sample, x: 40, y: 400 }
		])
		expect(compiled.elementsChanged).toBe(true)
		expect(compiled.lints).toEqual([])
		const r1 = compiled.nextScene.elements.find((e) => e.id === "r1")
		const e1 = compiled.nextScene.elements.find((e) => e.id === "e1")
		const d1 = compiled.nextScene.elements.find((e) => e.id === "d1")
		expect(r1?.width).toBe(rectDim.width)
		expect(e1?.width).toBe(ellipseDim.width)
		expect(d1?.width).toBe(diamondDim.width)

		expect(normalizeColor("blue")).toBe("blue")
		expect(normalizeColor("black")).toBe("ink")
		expect(normalizeColor("unknown-color")).toBe("ink")
	})

	it("solves relative placement (right_of, below, above, left_of, inside) with collision avoidance and auto-placement", () => {
		const compiled = compileWhiteboardOps(emptyWhiteboardScene(), [
			{ op: "add", id: "n1", kind: "rectangle", text: "Input" },
			{
				op: "add",
				id: "n2",
				kind: "rectangle",
				text: "Process",
				target: "n1",
				relation: "right_of",
				gap: 40
			},
			// Placing n3 also right_of n1 should detect collision with n2 and nudge it cleanly
			{
				op: "add",
				id: "n3",
				kind: "rectangle",
				text: "Branch B",
				target: "n1",
				relation: "right_of",
				gap: 40
			},
			{
				op: "add",
				id: "n4",
				kind: "ellipse",
				text: "Below",
				target: "n1",
				relation: "below",
				gap: 40
			},
			{
				op: "add",
				id: "n5",
				kind: "rectangle",
				text: "Above",
				target: "n1",
				relation: "above",
				gap: 40
			},
			{
				op: "add",
				id: "n6",
				kind: "rectangle",
				text: "Left",
				target: "n1",
				relation: "left_of",
				gap: 40
			},
			{
				op: "add",
				id: "box",
				kind: "rectangle",
				x: 600,
				y: 80,
				w: 280,
				h: 180
			},
			{
				op: "add",
				id: "inner",
				kind: "rectangle",
				text: "Inside",
				target: "box",
				relation: "inside"
			}
		])

		expect(compiled.results.every((r) => r.ok)).toBe(true)
		expect(compiled.createdIds).toHaveLength(8)
		expect(compiled.adjusted.length).toBeGreaterThanOrEqual(1)
		expect(compiled.adjusted.some((msg) => msg.startsWith("n3:"))).toBe(true)

		const n1 = compiled.nextScene.elements.find((e) => e.id === "n1")
		const n2 = compiled.nextScene.elements.find((e) => e.id === "n2")
		const n3 = compiled.nextScene.elements.find((e) => e.id === "n3")
		const n4 = compiled.nextScene.elements.find((e) => e.id === "n4")
		const n5 = compiled.nextScene.elements.find((e) => e.id === "n5")
		const n6 = compiled.nextScene.elements.find((e) => e.id === "n6")
		const box = compiled.nextScene.elements.find((e) => e.id === "box")
		const inner = compiled.nextScene.elements.find((e) => e.id === "inner")

		expect(n1?.x).toBe(80)
		expect(n1?.y).toBe(80)
		expect(n2!.x).toBeGreaterThan(n1!.x + n1!.width)
		expect(n3!.y).not.toBe(n2!.y)
		expect(n4!.y).toBeGreaterThan(n1!.y + n1!.height)
		expect(n5!.y + n5!.height).toBeLessThan(n1!.y)
		expect(n6!.x + n6!.width).toBeLessThan(n1!.x)
		expect(inner!.x).toBeGreaterThan(box!.x)
		expect(inner!.y).toBeGreaterThan(box!.y)
		expect(inner!.x + inner!.width).toBeLessThan(box!.x + box!.width)
		expect(inner!.y + inner!.height).toBeLessThan(box!.y + box!.height)
		expect(
			compiled.lints.filter((l) => l.code === "overlapping-shapes")
		).toEqual([])
	})

	it("connects bound arrows (straight, arc, elbow), creates group_box behind children, aligns, distributes, untangles, removes with arrow baking, and fits view", () => {
		const built = compileWhiteboardOps(emptyWhiteboardScene(), [
			{ op: "add", id: "a", kind: "rectangle", text: "A", x: 60, y: 100 },
			{ op: "add", id: "b", kind: "rectangle", text: "B", x: 300, y: 140 },
			{ op: "add", id: "c", kind: "rectangle", text: "C", x: 560, y: 80 },
			{
				op: "connect",
				id: "arr-straight",
				fromId: "a",
				toId: "b",
				kind: "straight",
				text: "f"
			},
			{
				op: "connect",
				id: "arr-arc",
				fromId: "b",
				toId: "c",
				kind: "arc",
				bend: 28,
				text: "g"
			},
			{
				op: "connect",
				id: "arr-elbow",
				fromId: "a",
				toId: "c",
				kind: "elbow"
			},
			{
				op: "group_box",
				id: "grp-1",
				ids: ["a", "b"],
				color: "blue",
				padding: 20
			}
		])

		expect(built.results.every((r) => r.ok)).toBe(true)
		const ids = built.nextScene.elements.map((e) => e.id)
		expect(ids.indexOf("grp-1")).toBeLessThan(ids.indexOf("a"))
		expect(ids.indexOf("grp-1")).toBeLessThan(ids.indexOf("b"))
		expect(
			built.lints.filter((l) => l.code === "overlapping-shapes")
		).toEqual([])

		const alignedAndDistributed = compileWhiteboardOps(built.nextScene, [
			{ op: "align", ids: ["a", "b", "c"], alignment: "top" },
			{ op: "distribute", ids: ["a", "b", "c"], axis: "horizontal", gap: 60 }
		])
		const a2 = alignedAndDistributed.nextScene.elements.find((e) => e.id === "a")!
		const b2 = alignedAndDistributed.nextScene.elements.find((e) => e.id === "b")!
		const c2 = alignedAndDistributed.nextScene.elements.find((e) => e.id === "c")!
		expect(a2.y).toBe(b2.y)
		expect(b2.y).toBe(c2.y)
		expect(b2.x - (a2.x + a2.width)).toBeCloseTo(60, 1)
		expect(c2.x - (b2.x + b2.width)).toBeCloseTo(60, 1)

		// Remove shape "b": arr-straight (a->b) and arr-arc (b->c) should bake resolved endpoints & clear dangling bindings
		const afterRemove = compileWhiteboardOps(alignedAndDistributed.nextScene, [
			{ op: "remove", ids: ["b"] }
		])
		expect(afterRemove.removedIds).toContain("b")
		const straightAfter = afterRemove.nextScene.elements.find(
			(e) => e.id === "arr-straight"
		)
		const arcAfter = afterRemove.nextScene.elements.find(
			(e) => e.id === "arr-arc"
		)
		expect(straightAfter?.type).toBe("arrow")
		expect(arcAfter?.type).toBe("arrow")
		if (straightAfter?.type === "arrow" && arcAfter?.type === "arrow") {
			expect(straightAfter.startBinding?.targetId).toBe("a")
			expect(straightAfter.endBinding).toBeUndefined()
			expect(straightAfter.points).toHaveLength(2)
			expect(arcAfter.startBinding).toBeUndefined()
			expect(arcAfter.endBinding?.targetId).toBe("c")
		}

		// Untangle overlapping shapes
		const stacked = compileWhiteboardOps(emptyWhiteboardScene(), [
			{ op: "add", id: "u1", kind: "rectangle", text: "One", x: 100, y: 100 },
			{ op: "add", id: "u2", kind: "rectangle", text: "Two", x: 110, y: 110 },
			{ op: "add", id: "u3", kind: "rectangle", text: "Three", x: 115, y: 115 }
		])
		expect(
			stacked.lints.some((l) => l.code === "overlapping-shapes")
		).toBe(true)

		const untangled = compileWhiteboardOps(stacked.nextScene, [
			{ op: "untangle" }
		])
		expect(untangled.adjusted.length).toBeGreaterThanOrEqual(2)
		expect(
			untangled.lints.filter((l) => l.code === "overlapping-shapes")
		).toEqual([])

		// fit_view alone should NOT mark elementsChanged
		const fitOnly = compileWhiteboardOps(untangled.nextScene, [
			{ op: "fit_view", viewportWidth: 1000, viewportHeight: 700, padding: 60 }
		])
		expect(fitOnly.elementsChanged).toBe(false)
		expect(fitOnly.didFitView).toBe(true)
		expect(fitOnly.nextScene.view).not.toBeNull()
	})

	it("lintWhiteboardScene detects overlapping-shapes, text-overflow, friendless-arrow, and short-labeled-arrow", () => {
		const sceneWithAllLints: WhiteboardScene = {
			...emptyWhiteboardScene(),
			elements: [
				{
					id: "ov-1",
					type: "rectangle",
					x: 100,
					y: 100,
					width: 120,
					height: 60,
					angle: 0,
					stroke: "ink",
					fill: "none",
					fillStyle: "hachure",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: 1
				},
				{
					id: "ov-2",
					type: "rectangle",
					x: 180,
					y: 110,
					width: 70,
					height: 50,
					angle: 0,
					stroke: "blue",
					fill: "none",
					fillStyle: "hachure",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: 2,
					label: "SupercalifragilisticOverflowLabel",
					fontSize: 16
				},
				{
					id: "dangling-arrow",
					type: "arrow",
					x: 320,
					y: 100,
					width: 100,
					height: 2,
					angle: 0,
					stroke: "red",
					fill: "none",
					fillStyle: "solid",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: 3,
					points: [
						[0, 0],
						[100, 0]
					],
					startArrowhead: null,
					endArrowhead: "arrow",
					startBinding: {
						targetId: "missing-node",
						normalizedAnchor: { x: 0.5, y: 0.5 }
					}
				},
				{
					id: "unbound-short-arrow",
					type: "arrow",
					x: 450,
					y: 100,
					width: 30,
					height: 2,
					angle: 0,
					stroke: "green",
					fill: "none",
					fillStyle: "solid",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: 4,
					points: [
						[0, 0],
						[30, 0]
					],
					startArrowhead: null,
					endArrowhead: "arrow",
					label: "VeryLongArrowLabel",
					fontSize: 14
				}
			]
		}

		const lints = lintWhiteboardScene(sceneWithAllLints)
		const codes = new Set(lints.map((l) => l.code))
		expect(codes.has("overlapping-shapes")).toBe(true)
		expect(codes.has("text-overflow")).toBe(true)
		expect(codes.has("friendless-arrow")).toBe(true)
		expect(codes.has("short-labeled-arrow")).toBe(true)

		const overflowLint = lints.find((l) => l.code === "text-overflow")
		expect(overflowLint?.elementIds).toEqual(["ov-2"])
		expect(overflowLint?.message).toContain("increase w")
	})

	it("serializes focused whiteboard shapes (stripping freedraw points) and compact mind map outline", () => {
		const freedraw: WhiteboardElement = {
			id: "fd-1",
			type: "freedraw",
			x: 10,
			y: 20,
			width: 40,
			height: 30,
			angle: 0,
			stroke: "violet",
			fill: "none",
			fillStyle: "solid",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 1,
			edges: "round",
			opacity: 100,
			seed: 9,
			points: [
				[0, 0, 0.5],
				[20, 10, 0.7],
				[40, 30, 0.6]
			],
			simulatePressure: true
		}

		const compiled = compileWhiteboardOps(
			{ ...emptyWhiteboardScene(), elements: [freedraw] },
			[
				{
					op: "add",
					id: "r1",
					kind: "rectangle",
					text: "Force F",
					x: 100,
					y: 100,
					note: "primary"
				},
				{
					op: "add",
					id: "r2",
					kind: "ellipse",
					text: "Mass m",
					target: "r1",
					relation: "right_of",
					gap: 60
				},
				{
					op: "connect",
					id: "arr-1",
					fromId: "r1",
					toId: "r2",
					kind: "arc",
					bend: 18,
					text: "a = F/m"
				},
				{
					op: "add",
					id: "ln-1",
					kind: "line",
					x: 100,
					y: 250,
					x2: 260,
					y2: 250
				},
				{
					op: "add",
					id: "tx-1",
					kind: "text",
					text: "Newton II",
					x: 100,
					y: 280,
					fontSize: 20
				}
			]
		)

		const focused = toFocusedWhiteboardShapes(compiled.nextScene)
		expect(focused).toHaveLength(6)
		for (const shape of focused) {
			expect(
				Schema.decodeUnknownOption(StudioFocusedShapeSchema)(shape)._tag
			).toBe("Some")
		}

		const fdFocused = focused.find((s) => s.id === "fd-1")
		expect(fdFocused?.type).toBe("freedraw")
		if (fdFocused?.type === "freedraw") {
			expect(fdFocused.pointCount).toBe(3)
			expect("points" in fdFocused).toBe(false)
		}

		const arrowFocused = focused.find((s) => s.id === "arr-1")
		expect(arrowFocused?.type).toBe("arrow")
		if (arrowFocused?.type === "arrow") {
			expect(arrowFocused.fromId).toBe("r1")
			expect(arrowFocused.toId).toBe("r2")
			expect(arrowFocused.kind).toBe("arc")
			expect(arrowFocused.bend).toBe(18)
			expect(arrowFocused.x1).not.toBe(arrowFocused.x2)
		}

		const outline = toCompactMindMapOutline(SAMPLE_MINDMAP_ROOT)
		expect(outline).toBe(
			[
				"- [0] Dao động điều hòa",
				"  - [0.0] Phương trình li độ",
				"    - [0.0.0] Biên độ A",
				"  - [0.1] Năng lượng"
			].join("\n")
		)

		// Verify schemas compile cleanly through @tanstack/ai-effect's toolSchema()
		const wbTool = toolSchema(WhiteboardApplyOpsInputSchema)
		const mmTool = toolSchema(MindMapApplyOpsInputSchema)
		expect(wbTool["~standard"].vendor).toBe("effect")
		expect(mmTool["~standard"].vendor).toBe("effect")
		const mmJsonSchema = mmTool["~standard"].jsonSchema.input({
			target: "draft-2020-12"
		})
		expect(JSON.stringify(mmJsonSchema)).not.toContain("$ref")
	})

	it.effect(
		"StemWhiteboardMachine commits multi-shape ApplyCanvasOps in ONE atomic undo step while preserving view, and FitView does not pollute history",
		() =>
			Effect.gen(function*() {
				const trace = yield* MachineTest.run(StemWhiteboardMachine, {
					input: emptyWhiteboardScene(),
					events: [
						{ _tag: "PanViewport", x: 120, y: 45 },
						{
							_tag: "ApplyCanvasOps",
							ops: [
								{
									op: "add",
									id: "node-1",
									kind: "rectangle",
									text: "Start",
									x: 80,
									y: 80
								},
								{
									op: "add",
									id: "node-2",
									kind: "ellipse",
									text: "End",
									target: "node-1",
									relation: "right_of",
									gap: 60
								},
								{
									op: "connect",
									id: "edge-1",
									fromId: "node-1",
									toId: "node-2"
								}
							]
						},
						{ _tag: "SelectElements", ids: ["node-1", "missing-id"] },
						{ _tag: "FitView", viewportWidth: 1000, viewportHeight: 600 },
						{
							_tag: "ApplyCanvasOps",
							ops: [{ op: "fit_view", viewportWidth: 800, viewportHeight: 500 }]
						},
						{ _tag: "UndoScene" },
						{ _tag: "RedoScene" }
					]
				})

				yield* MachineTest.verify(StemWhiteboardMachine, trace)

				const afterApply = trace.steps[1]?.after.value
				expect(afterApply?.present.elements).toHaveLength(3)
				expect(afterApply?.past).toHaveLength(1)
				expect(afterApply?.present.view).toEqual({ x: 120, y: 45, zoom: 1 })

				const afterSelect = trace.steps[2]?.after.value
				expect(afterSelect?.selectedIds).toEqual(["node-1"])

				const afterFitView = trace.steps[3]?.after.value
				expect(afterFitView?.past).toHaveLength(1)
				expect(afterFitView?.present.view).not.toEqual({ x: 120, y: 45, zoom: 1 })

				const afterFitOpOnly = trace.steps[4]?.after.value
				expect(afterFitOpOnly?.past).toHaveLength(1)
				const viewBeforeUndo = afterFitOpOnly?.present.view

				const afterUndo = trace.steps[5]?.after.value
				expect(afterUndo?.present.elements).toHaveLength(0)
				expect(afterUndo?.past).toHaveLength(0)
				expect(afterUndo?.future).toHaveLength(1)
				expect(afterUndo?.present.view).toEqual(viewBeforeUndo)
				expect(afterUndo?.selectedIds).toEqual([])

				const afterRedo = trace.steps[6]?.after.value
				expect(afterRedo?.present.elements).toHaveLength(3)
				expect(afterRedo?.past).toHaveLength(1)
				expect(afterRedo?.future).toHaveLength(0)
			})
	)

	it.effect(
		"compileMindMapOps refuses root deletion and MindMapViewerMachine supports ApplyTreeOps, ReplaceRootNode, UndoTree, and RedoTree",
		() =>
			Effect.gen(function*() {
				const refusedRootDelete = compileMindMapOps(SAMPLE_MINDMAP_ROOT, [
					{ op: "delete_node", nodeId: "0" }
				])
				expect(refusedRootDelete.changed).toBe(false)
				expect(refusedRootDelete.results[0]?.ok).toBe(false)
				expect(refusedRootDelete.nextRoot.id).toBe("0")

				const replaced = compileMindMapOps(SAMPLE_MINDMAP_ROOT, [
					{
						op: "replace_tree",
						title: "Định luật Newton",
						branches: [
							{
								label: "Định luật I",
								category: "formula",
								children: [
									{
										label: "Quán tính",
										category: "eli5",
										children: [{ label: "v = const", category: "step" }]
									}
								]
							}
						]
					}
				])
				expect(replaced.changed).toBe(true)
				expect(replaced.nextRoot.id).toBe("0")
				expect(replaced.nextRoot.children[0]?.id).toBe("0.0")
				expect(replaced.nextRoot.children[0]?.children[0]?.id).toBe("0.0.0")
				expect(
					replaced.nextRoot.children[0]?.children[0]?.children[0]?.id
				).toBe("0.0.0.0")

				const trace = yield* MachineTest.run(MindMapViewerMachine, {
					input: SAMPLE_MINDMAP_ROOT,
					events: [
						{
							_tag: "ApplyTreeOps",
							ops: [
								{
									op: "add_branch",
									parentId: "0.1",
									label: "Động năng $W_đ$",
									detailMarkdown: "$W_đ = \\frac{1}{2}mv^2$",
									category: "formula"
								},
								{
									op: "update_node",
									nodeId: "0.1",
									label: "Cơ năng toàn phần"
								}
							]
						},
						{
							_tag: "ApplyTreeOps",
							ops: [{ op: "delete_node", nodeId: "0.1.0" }]
						},
						{ _tag: "UndoTree" },
						{ _tag: "UndoTree" },
						{ _tag: "RedoTree" },
						{
							_tag: "ReplaceRootNode",
							rootNode: replaced.nextRoot
						}
					]
				})

				yield* MachineTest.verify(MindMapViewerMachine, trace)

				const step0 = trace.steps[0]?.after.value
				expect(step0?.past).toHaveLength(1)
				expect(step0?.rootNode.children[1]?.label).toBe("Cơ năng toàn phần")
				expect(step0?.rootNode.children[1]?.children).toHaveLength(1)
				expect(step0?.expandedIds).toContain("0.1")
				expect(step0?.selectedNodeId).toBe("0.1")

				const step1 = trace.steps[1]?.after.value
				expect(step1?.past).toHaveLength(2)
				expect(step1?.rootNode.children[1]?.children).toHaveLength(0)

				const step2 = trace.steps[2]?.after.value
				expect(step2?.past).toHaveLength(1)
				expect(step2?.future).toHaveLength(1)
				expect(step2?.rootNode.children[1]?.children).toHaveLength(1)

				const step3 = trace.steps[3]?.after.value
				expect(step3?.past).toHaveLength(0)
				expect(step3?.future).toHaveLength(2)
				expect(step3?.rootNode.children[1]?.label).toBe("Năng lượng")

				const step4 = trace.steps[4]?.after.value
				expect(step4?.past).toHaveLength(1)
				expect(step4?.rootNode.children[1]?.label).toBe("Cơ năng toàn phần")

				const step5 = trace.steps[5]?.after.value
				expect(step5?.rootNode.label).toBe("Định luật Newton")
				expect(step5?.selectedNodeId).toBe("0")
				expect(step5?.future).toHaveLength(0)
			})
	)

	it("accepts forgiving color aliases at schema boundary, enforces 80-op cap, defaults group_box padding to 40px, and bakes bound arrows on removal", () => {
		const aliasedOps = Schema.decodeUnknownSync(WhiteboardApplyOpsInputSchema)({
			ops: [
				{
					op: "add",
					id: "a",
					kind: "rectangle",
					text: "Nguồn",
					color: "purple",
					fill: "transparent",
					x: 100,
					y: 100
				},
				{
					op: "add",
					id: "b",
					kind: "rectangle",
					text: "Đích",
					color: "black",
					target: "a",
					relation: "right_of"
				},
				{
					op: "connect",
					id: "arr-1",
					fromId: "a",
					toId: "b",
					color: "gray"
				},
				{
					op: "group_box",
					id: "grp-1",
					ids: ["a", "b"],
					text: "Cụm"
				}
			]
		})
		const compiled = compileWhiteboardOps(emptyWhiteboardScene(), aliasedOps.ops)
		const elA = compiled.nextScene.elements.find((e) => e.id === "a")
		const elB = compiled.nextScene.elements.find((e) => e.id === "b")
		const grp = compiled.nextScene.elements.find((e) => e.id === "grp-1")
		expect(elA?.stroke).toBe("violet")
		expect(elA?.fill).toBe("none")
		expect(elB?.stroke).toBe("ink")
		expect(grp !== undefined && elA !== undefined ? elA.x - grp.x : 0).toBe(40)

		const baked = removeWhiteboardElementsWithBindingBake(
			compiled.nextScene.elements,
			new Set(["b"])
		)
		const survivingArrow = baked.elements.find((e) => e.id === "arr-1")
		expect(survivingArrow?.type).toBe("arrow")
		if (survivingArrow?.type === "arrow") {
			expect(survivingArrow.startBinding?.targetId).toBe("a")
			expect(survivingArrow.endBinding).toBeUndefined()
		}

		const oversizedOps = Array.from(
			{ length: MAX_WHITEBOARD_OPS_PER_BATCH + 2 },
			(_, idx) => ({
				op: "add" as const,
				id: `n-${idx}`,
				kind: "rectangle" as const,
				text: `N${idx}`
			})
		)
		const capped = compileWhiteboardOps(emptyWhiteboardScene(), oversizedOps)
		expect(capped.createdIds).toHaveLength(MAX_WHITEBOARD_OPS_PER_BATCH)
		expect(capped.results[MAX_WHITEBOARD_OPS_PER_BATCH]?.ok).toBe(false)
		expect(capped.results[MAX_WHITEBOARD_OPS_PER_BATCH + 1]?.ok).toBe(false)
	})

	it.effect(
		"supports interactive MindMapViewerMachine block add, sibling add, inline edit, delete with parent focus, and root deletion guard",
		() =>
			Effect.gen(function*() {
				const trace = yield* MachineTest.run(MindMapViewerMachine, {
					input: SAMPLE_MINDMAP_ROOT,
					events: [
						{
							_tag: "AddChildBlock",
							parentId: "0.0",
							defaultLabel: "Ý mới"
						},
						{
							_tag: "UpdateEditingDraft",
							label: "Pha ban đầu φ",
							detailMarkdown: "Xác định vị trí tại $t = 0$.",
							category: "formula"
						},
						{ _tag: "CommitEditingDraft" },
						{
							_tag: "AddSiblingBlock",
							nodeId: "0.0.1",
							defaultLabel: "Biên độ A"
						},
						{ _tag: "CancelEditingDraft" },
						{ _tag: "DeleteSelectedBlock" },
						{ _tag: "DeleteSelectedBlock", nodeId: "0" },
						{ _tag: "UndoTree" }
					]
				})

				yield* MachineTest.verify(MindMapViewerMachine, trace)

				const afterAddChild = trace.steps[0]?.after.value
				expect(afterAddChild?.selectedNodeId).toBe("0.0.1")
				expect(afterAddChild?.editingDraft?.nodeId).toBe("0.0.1")
				expect(afterAddChild?.expandedIds).toContain("0.0")

				const afterCommit = trace.steps[2]?.after.value
				expect(afterCommit?.editingDraft).toBeNull()
				expect(afterCommit?.rootNode.children[0]?.children[1]?.label).toBe(
					"Pha ban đầu φ"
				)
				expect(
					afterCommit?.rootNode.children[0]?.children[1]?.detailMarkdown
				).toBe("Xác định vị trí tại $t = 0$.")
				expect(afterCommit?.rootNode.children[0]?.children[1]?.category).toBe(
					"formula"
				)

				const afterAddSibling = trace.steps[3]?.after.value
				expect(afterAddSibling?.selectedNodeId).toBe("0.0.2")
				expect(afterAddSibling?.rootNode.children[0]?.children).toHaveLength(3)

				const afterDeleteSibling = trace.steps[5]?.after.value
				expect(afterDeleteSibling?.rootNode.children[0]?.children).toHaveLength(
					2
				)
				expect(afterDeleteSibling?.selectedNodeId).toBe("0.0")

				const afterRootDeleteAttempt = trace.steps[6]?.after.value
				expect(afterRootDeleteAttempt?.rootNode.id).toBe("0")
				expect(afterRootDeleteAttempt?.rootNode.children).toHaveLength(2)

				const afterUndo = trace.steps[7]?.after.value
				expect(afterUndo?.rootNode.children[0]?.children).toHaveLength(3)
			})
	)

	it.effect(
		"supports MindMapViewerMachine PatchNodeContent (with no-op history guard, root category lock, and undo/redo) and SetInspectorViewMode",
		() =>
			Effect.gen(function*() {
				const trace = yield* MachineTest.run(MindMapViewerMachine, {
					input: SAMPLE_MINDMAP_ROOT,
					events: [
						{ _tag: "SetInspectorViewMode", mode: "preview" },
						{
							_tag: "PatchNodeContent",
							nodeId: "0.0",
							label: "Phương trình dao động",
							detailMarkdown: "$x = A\\cos(\\omega t + \\varphi)$\n\nGhi chú mới.",
							category: "formula"
						},
						{
							_tag: "PatchNodeContent",
							nodeId: "0.0",
							label: "Phương trình dao động",
							detailMarkdown: "$x = A\\cos(\\omega t + \\varphi)$\n\nGhi chú mới.",
							category: "formula"
						},
						{
							_tag: "PatchNodeContent",
							nodeId: "0",
							label: "Dao động cơ",
							category: "step"
						},
						{ _tag: "UndoTree" },
						{ _tag: "SetInspectorViewMode", mode: "write" }
					]
				})

				yield* MachineTest.verify(MindMapViewerMachine, trace)

				const afterPreview = trace.steps[0]?.after.value
				expect(afterPreview?.inspectorViewMode).toBe("preview")
				expect(afterPreview?.past).toHaveLength(0)

				const afterPatch = trace.steps[1]?.after.value
				expect(afterPatch?.rootNode.children[0]?.label).toBe(
					"Phương trình dao động"
				)
				expect(afterPatch?.rootNode.children[0]?.detailMarkdown).toBe(
					"$x = A\\cos(\\omega t + \\varphi)$\n\nGhi chú mới."
				)
				expect(afterPatch?.past).toHaveLength(1)

				const afterNoopPatch = trace.steps[2]?.after.value
				expect(afterNoopPatch?.past).toHaveLength(1)

				const afterRootPatch = trace.steps[3]?.after.value
				expect(afterRootPatch?.rootNode.label).toBe("Dao động cơ")
				expect(afterRootPatch?.rootNode.category).toBe("root")
				expect(afterRootPatch?.past).toHaveLength(2)

				const afterUndo = trace.steps[4]?.after.value
				expect(afterUndo?.rootNode.label).toBe("Dao động điều hòa")
				expect(afterUndo?.past).toHaveLength(1)
				expect(afterUndo?.future).toHaveLength(1)

				const afterWriteMode = trace.steps[5]?.after.value
				expect(afterWriteMode?.inspectorViewMode).toBe("write")
			})
	)

	it("compiles connect_nodes, disconnect_nodes, move_node, tidy_layout, and delete_node orphan pruning via compileMindMapOps", () => {
		const initial: MindMapNode = {
			id: "0",
			label: "Định luật Ôm",
			category: "root",
			children: [
				{ id: "0.0", label: "Suất điện động", category: "formula", children: [] },
				{ id: "0.1", label: "Điện trở ngoài", category: "method", children: [] }
			]
		}

		const compiled = compileMindMapOps(initial, [
			{ op: "move_node", nodeId: "0.0", x: 123, y: 77 },
			{
				op: "connect_nodes",
				fromNodeId: "0.0",
				toNodeId: "0.1",
				label: "Quyết định cường độ I"
			},
			{ op: "connect_nodes", fromNodeId: "0.0", toNodeId: "0.0" },
			{ op: "connect_nodes", fromNodeId: "0", toNodeId: "0.0" }
		])

		expect(compiled.changed).toBe(true)
		expect(compiled.results[0]?.ok).toBe(true)
		expect(compiled.results[1]?.ok).toBe(true)
		expect(compiled.results[2]?.ok).toBe(false)
		expect(compiled.results[3]?.ok).toBe(false)
		expect(compiled.nextRoot.children[0]?.position).toEqual({ x: 120, y: 80 })
		expect(compiled.nextRoot.crossLinks).toEqual([
			{
				id: "cross-link:0.0->0.1",
				fromNodeId: "0.0",
				toNodeId: "0.1",
				label: "Quyết định cường độ I"
			}
		])
		expect(compiled.outline).toContain("Cross-links:")
		expect(compiled.outline).toContain("[0.0] -> [0.1] (Quyết định cường độ I)")

		const tidied = compileMindMapOps(compiled.nextRoot, [{ op: "tidy_layout" }])
		expect(tidied.changed).toBe(true)
		expect(tidied.nextRoot.children[0]?.position).toBeUndefined()
		expect(tidied.nextRoot.crossLinks).toHaveLength(1)

		const disconnected = compileMindMapOps(tidied.nextRoot, [
			{ op: "disconnect_nodes", fromNodeId: "0.0", toNodeId: "0.1" }
		])
		expect(disconnected.changed).toBe(true)
		expect(disconnected.nextRoot.crossLinks).toBeUndefined()

		const reconnected = compileMindMapOps(disconnected.nextRoot, [
			{ op: "connect_nodes", fromNodeId: "0.0", toNodeId: "0.1" },
			{ op: "delete_node", nodeId: "0.1" }
		])
		expect(reconnected.nextRoot.crossLinks).toBeUndefined()
	})

	it.effect(
		"preserves root category on update_node and CommitEditingDraft, and collapses custom non-dot-prefixed descendants on ToggleBranch",
		() =>
			Effect.gen(function*() {
				const rootUpdated = compileMindMapOps(SAMPLE_MINDMAP_ROOT, [
					{
						op: "update_node",
						nodeId: "0",
						label: "Chủ đề gốc mới",
						category: "formula"
					}
				])
				expect(rootUpdated.nextRoot.label).toBe("Chủ đề gốc mới")
				expect(rootUpdated.nextRoot.category).toBe("root")

				const customIdTree: MindMapNode = {
					id: "root-custom",
					label: "Root Custom",
					category: "root",
					children: [
						{
							id: "branch-alpha",
							label: "Alpha",
							category: "method",
							children: [
								{
									id: "leaf-beta",
									label: "Beta",
									category: "step",
									children: []
								}
							]
						}
					]
				}

				const trace = yield* MachineTest.run(MindMapViewerMachine, {
					input: customIdTree,
					events: [
						{ _tag: "StartEditingNode", nodeId: "root-custom" },
						{
							_tag: "UpdateEditingDraft",
							label: "Edited Root",
							category: "formula"
						},
						{ _tag: "CommitEditingDraft" },
						{
							_tag: "ExpandAll",
							allBranchIds: ["root-custom", "branch-alpha", "leaf-beta"]
						},
						{ _tag: "ToggleBranch", nodeId: "branch-alpha" }
					]
				})

				yield* MachineTest.verify(MindMapViewerMachine, trace)

				const afterRootEdit = trace.steps[2]?.after.value
				expect(afterRootEdit?.rootNode.label).toBe("Edited Root")
				expect(afterRootEdit?.rootNode.category).toBe("root")

				const afterExpandAll = trace.steps[3]?.after.value
				expect(afterExpandAll?.expandedIds).toContain("branch-alpha")
				expect(afterExpandAll?.expandedIds).toContain("leaf-beta")

				const afterCollapseBranch = trace.steps[4]?.after.value
				expect(afterCollapseBranch?.expandedIds).not.toContain("branch-alpha")
				expect(afterCollapseBranch?.expandedIds).not.toContain("leaf-beta")
				expect(afterCollapseBranch?.expandedIds).toContain("root-custom")

				const noopCompiled = compileMindMapOps(customIdTree, [
					{
						op: "update_node",
						nodeId: "branch-alpha",
						label: "Branch Alpha",
						category: "eli5"
					},
					{
						op: "move_node",
						nodeId: "branch-alpha",
						x: 16,
						y: 16
					}
				])
				expect(noopCompiled.changed).toBe(true)
				const repeatedNoop = compileMindMapOps(noopCompiled.nextRoot, [
					{
						op: "update_node",
						nodeId: "branch-alpha",
						label: "Branch Alpha",
						category: "eli5"
					},
					{
						op: "move_node",
						nodeId: "branch-alpha",
						x: 16,
						y: 16
					}
				])
				expect(repeatedNoop.changed).toBe(false)

				const prunedTrace = yield* MachineTest.run(MindMapViewerMachine, {
					input: customIdTree,
					events: [
						{
							_tag: "ExpandAll",
							allBranchIds: ["root-custom", "branch-alpha", "deleted-ghost-id"]
						},
						{
							_tag: "ApplyTreeOps",
							ops: [{ op: "delete_node", nodeId: "branch-alpha" }]
						},
						{ _tag: "UndoTree" }
					]
				})
				expect(prunedTrace.steps[0]?.after.value.expandedIds).not.toContain(
					"deleted-ghost-id"
				)
				expect(prunedTrace.steps[1]?.after.value.expandedIds).not.toContain(
					"branch-alpha"
				)
			})
	)

	it("rejects non-finite coordinates/dimensions and clamps extreme finite bounds in compileWhiteboardOps", () => {
		const initial = compileWhiteboardOps(emptyWhiteboardScene(), [
			{ op: "add", id: "b1", kind: "rectangle", text: "One", x: 100, y: 100 },
			{ op: "add", id: "b2", kind: "rectangle", text: "Two", x: 110, y: 110 }
		])
		expect(initial.results.every((r) => r.ok)).toBe(true)

		const guarded = compileWhiteboardOps(initial.nextScene, [
			{ op: "add", id: "nan-box", kind: "rectangle", x: Number.NaN, y: 50 },
			{
				op: "add",
				id: "inf-box",
				kind: "rectangle",
				x: 20,
				y: 20,
				w: Number.POSITIVE_INFINITY
			},
			{
				op: "connect",
				id: "nan-conn",
				fromId: "b1",
				toId: "b2",
				bend: Number.NaN
			},
			{
				op: "connect",
				id: "nan-coord-conn",
				x1: Number.NaN,
				y1: 0,
				x2: 100,
				y2: 0
			},
			{ op: "place", id: "b1", x: Number.POSITIVE_INFINITY },
			{ op: "update", id: "b1", w: Number.NaN },
			{ op: "distribute", ids: ["b1", "b2"], axis: "horizontal", gap: Number.NaN },
			{ op: "untangle", maxDistance: Number.NaN },
			{
				op: "group_box",
				id: "grp-nan",
				ids: ["b1", "b2"],
				padding: Number.NaN
			},
			{ op: "fit_view", padding: Number.NaN },
			{
				op: "add",
				id: "huge-coord",
				kind: "rectangle",
				x: 1e20,
				y: -1e20,
				strokeWidth: 0
			}
		])

		expect(guarded.results[0]?.ok).toBe(false)
		expect(guarded.results[1]?.ok).toBe(false)
		expect(guarded.nextScene.elements.some((e) => e.id === "nan-box")).toBe(
			false
		)
		expect(guarded.nextScene.elements.some((e) => e.id === "inf-box")).toBe(
			false
		)

		expect(guarded.results[2]?.ok).toBe(true)
		const nanBendConn = guarded.nextScene.elements.find(
			(e) => e.id === "nan-conn"
		)
		if (nanBendConn?.type === "arrow") {
			expect(nanBendConn.bend).toBeUndefined()
		}

		expect(guarded.results[3]?.ok).toBe(false)
		expect(guarded.results[4]?.ok).toBe(false)
		expect(guarded.results[5]?.ok).toBe(false)
		expect(guarded.results[6]?.ok).toBe(false)

		const grpNan = guarded.nextScene.elements.find((e) => e.id === "grp-nan")
		expect(grpNan).toBeDefined()
		if (grpNan !== undefined) {
			expect(Number.isFinite(grpNan.x)).toBe(true)
			expect(Number.isFinite(grpNan.width)).toBe(true)
		}

		// Untangle with NaN maxDistance should fall back to default 320 and separate b1 & b2
		expect(
			guarded.lints.filter((l) => l.code === "overlapping-shapes")
		).toEqual([])
		expect(Number.isFinite(guarded.nextScene.view?.zoom)).toBe(true)
		expect(Number.isFinite(guarded.nextScene.view?.x)).toBe(true)
		expect(Number.isFinite(guarded.nextScene.view?.y)).toBe(true)

		const hugeCoord = guarded.nextScene.elements.find(
			(e) => e.id === "huge-coord"
		)
		expect(hugeCoord).toBeDefined()
		if (hugeCoord !== undefined) {
			expect(Math.abs(hugeCoord.x)).toBeLessThanOrEqual(100_000)
			expect(Math.abs(hugeCoord.y)).toBeLessThanOrEqual(100_000)
			expect(hugeCoord.strokeWidth).toBeGreaterThanOrEqual(0.5)
		}
	})

	it("detaches bound arrows on place/align/distribute and clamps huge bend, angle, and gap values", () => {
		const placed = compileWhiteboardOps(emptyWhiteboardScene(), [
			{ op: "add", id: "a", kind: "rectangle", x: 0, y: 0, w: 100, h: 60 },
			{ op: "add", id: "b", kind: "rectangle", x: 300, y: 0, w: 100, h: 60 },
			{ op: "connect", id: "arr", fromId: "a", toId: "b" },
			{ op: "place", id: "arr", x: 500, y: 500 },
			{ op: "connect", id: "curved", fromId: "a", toId: "b", bend: 1e307 },
			{ op: "add", id: "rot", kind: "rectangle", x: 0, y: 200, w: 80, h: 40, angle: 1e307 },
			{ op: "distribute", ids: ["a", "b"], axis: "horizontal", gap: 1e307 }
		])
		const arr = placed.nextScene.elements.find((e) => e.id === "arr")
		expect(arr?.type).toBe("arrow")
		if (arr?.type === "arrow") {
			expect(arr.startBinding).toBeNull()
			expect(arr.endBinding).toBeNull()
			expect(arr.x).toBe(500)
			expect(arr.y).toBe(500)
		}
		const curved = placed.nextScene.elements.find((e) => e.id === "curved")
		expect(curved?.type).toBe("arrow")
		if (curved?.type === "arrow") {
			expect(Number.isFinite(curved.bend)).toBe(true)
			expect(Math.abs(curved.bend ?? 0)).toBeLessThanOrEqual(20_000)
		}
		const rot = placed.nextScene.elements.find((e) => e.id === "rot")
		expect(Number.isFinite(rot?.angle)).toBe(true)
		const b = placed.nextScene.elements.find((e) => e.id === "b")
		expect(Number.isFinite(b?.x)).toBe(true)
		expect(Math.abs(b?.x ?? 0)).toBeLessThanOrEqual(100_000)
	})
})
