import {
	buildStudentCanvasAgentPrompt,
	ConceptId,
	createStudioCanvasServerTools,
	emptyWhiteboardScene,
	makeByokTanStackAdapter,
	makeFetchHttpClient,
	mindmapApplyOpsToolDef,
	type MindMapNode,
	MindMapViewerEvents,
	StemWhiteboardEvents,
	type StudioCanvasAgentController,
	streamByokFollowUpWithTanStackAi,
	toCompactMindMapOutline,
	toFocusedWhiteboardShapes
} from "@ahademy/domain"
import { MindMapTreeViewer } from "@ahademy/ui"
import { EventType } from "@tanstack/ai"
import { Effect, Stream } from "effect"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import {
	applyConceptMindMapOps,
	applyConceptWhiteboardOps,
	getConceptMindMapMachineAtom,
	getConceptWhiteboardMachineAtom,
	readConceptMindMapRoot,
	readConceptWhiteboardScene,
	resetConceptStudioMachineCache,
	StemWhiteboard
} from "../src/domains/curriculum/study-studio"
import {
	clearStoredMindMapForConcept,
	loadStoredMindMapForConcept,
	loadStoredWhiteboardForConcept,
	saveStoredWhiteboardForConcept
} from "../src/domains/progress/atoms"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"

const TEST_CONCEPT_ID = ConceptId.makeUnsafe("phys-12-agent-canvas-test")

const INITIAL_MINDMAP: MindMapNode = {
	id: "0",
	label: "Định luật Ôm toàn mạch",
	detailMarkdown: "$I = \\frac{\\mathcal{E}}{R_N + r}$",
	category: "root",
	children: [
		{
			id: "0.0",
			label: "Suất điện động",
			category: "formula",
			children: []
		},
		{
			id: "0.1",
			label: "Hiệu điện thế mạch ngoài",
			category: "method",
			children: []
		}
	]
}

function createMemoryStorage(): Storage {
	const store = new Map<string, string>()
	return {
		get length() {
			return store.size
		},
		clear() {
			store.clear()
		},
		getItem(key: string) {
			return store.get(key) ?? null
		},
		key(index: number) {
			return [...store.keys()][index] ?? null
		},
		removeItem(key: string) {
			store.delete(key)
		},
		setItem(key: string, value: string) {
			store.set(key, value)
		}
	}
}

describe("Shared concept studio machine atoms & agent ops", () => {
	beforeEach(() => {
		vi.stubGlobal("window", { localStorage: createMemoryStorage() })
		resetConceptStudioMachineCache()
		clearStoredMindMapForConcept(TEST_CONCEPT_ID)
		saveStoredWhiteboardForConcept(TEST_CONCEPT_ID, emptyWhiteboardScene())
	})

	afterEach(() => {
		resetConceptStudioMachineCache()
		vi.unstubAllGlobals()
	})

	it("applyConceptWhiteboardOps mutates the shared AtomRegistry whiteboard machine, persists storage, returns focused shapes/lints, and supports atomic undo", () => {
		const registry = AtomRegistry.make()
		const sharedMachine = getConceptWhiteboardMachineAtom(
			TEST_CONCEPT_ID,
			emptyWhiteboardScene()
		)
		const observedElementCounts: Array<number> = []
		const unsubscribe = registry.subscribe(
			sharedMachine.result,
			(res) => {
				if (AsyncResult.isSuccess(res)) {
					observedElementCounts.push(res.value.value.present.elements.length)
				}
			},
			{ immediate: true }
		)

		const result = applyConceptWhiteboardOps(
			registry,
			TEST_CONCEPT_ID,
			[
				{
					op: "add",
					id: "src",
					kind: "rectangle",
					text: "Nguồn điện (E, r)",
					color: "blue",
					fill: "blue"
				},
				{
					op: "add",
					id: "res",
					kind: "rectangle",
					text: "Điện trở ngoài R",
					target: "src",
					relation: "right_of",
					gap: 64,
					color: "green"
				},
				{
					op: "connect",
					id: "flow",
					fromId: "src",
					toId: "res",
					kind: "straight",
					text: "I"
				},
				{
					op: "fit_view",
					viewportWidth: 960,
					viewportHeight: 600
				}
			],
			{ fallbackScene: emptyWhiteboardScene() }
		)

		expect(result.ok).toBe(true)
		expect(result.appliedCount).toBe(4)
		expect(result.didFitView).toBe(true)
		expect(result.lints).toEqual([])
		expect(result.shapes).toHaveLength(3)
		expect(result.shapes.map((s) => s.id)).toEqual(["src", "res", "flow"])

		const liveScene = readConceptWhiteboardScene(registry, TEST_CONCEPT_ID)
		expect(liveScene.elements).toHaveLength(3)
		expect(liveScene.view).not.toBeNull()

		const stored = loadStoredWhiteboardForConcept(TEST_CONCEPT_ID)
		expect(stored.elements).toHaveLength(3)

		registry.set(sharedMachine.send, StemWhiteboardEvents.UndoScene())
		const afterUndo = readConceptWhiteboardScene(registry, TEST_CONCEPT_ID)
		expect(afterUndo.elements).toHaveLength(0)
		expect(observedElementCounts).toEqual([0, 3, 0])

		unsubscribe()

		resetConceptStudioMachineCache()
		const reloadedMachine = getConceptWhiteboardMachineAtom(
			TEST_CONCEPT_ID,
			stored
		)
		const html = renderToStaticMarkup(
			<AhademyAtomRegistryProvider registry={registry}>
				<StemWhiteboard
					resetKey="agent-wb"
					initialScene={stored}
					machineAtom={reloadedMachine}
					surface="canvas"
				/>
			</AhademyAtomRegistryProvider>
		)
		expect(html).toContain('data-slot="stem-whiteboard"')
		expect(html).toContain('data-whiteboard-element="src"')
		expect(html).toContain('data-whiteboard-element="res"')
		expect(html).toContain('data-whiteboard-element="flow"')

		registry.dispose()
	})

	it("applyConceptMindMapOps mutates the shared AtomRegistry mindmap machine, returns compact outline, persists storage, and supports undo/redo", () => {
		const registry = AtomRegistry.make()
		const sharedMachine = getConceptMindMapMachineAtom(
			TEST_CONCEPT_ID,
			INITIAL_MINDMAP
		)
		const observedBranch0Counts: Array<number> = []
		const unsubscribe = registry.subscribe(
			sharedMachine.result,
			(res) => {
				if (AsyncResult.isSuccess(res)) {
					observedBranch0Counts.push(
						res.value.value.rootNode.children[0]?.children.length ?? 0
					)
				}
			},
			{ immediate: true }
		)

		const result = applyConceptMindMapOps(
			registry,
			TEST_CONCEPT_ID,
			[
				{
					op: "add_branch",
					parentId: "0.0",
					label: "Đoản mạch ($R_N = 0$)",
					detailMarkdown: "$I_{\\max} = \\frac{\\mathcal{E}}{r}$",
					category: "formula"
				},
				{
					op: "update_node",
					nodeId: "0.1",
					label: "Hiệu điện thế $U_N = \\mathcal{E} - Ir$"
				}
			],
			INITIAL_MINDMAP
		)

		expect(result.ok).toBe(true)
		expect(result.changed).toBe(true)
		expect(result.focusNodeId).toBe("0.1")
		expect(result.outline).toContain("- [0] Định luật Ôm toàn mạch")
		expect(result.outline).toContain("- [0.0.0] Đoản mạch ($R_N = 0$)")
		expect(result.outline).toContain(
			"- [0.1] Hiệu điện thế $U_N = \\mathcal{E} - Ir$"
		)

		const liveRoot = readConceptMindMapRoot(
			registry,
			TEST_CONCEPT_ID,
			INITIAL_MINDMAP
		)
		expect(liveRoot.children[0]?.children).toHaveLength(1)
		expect(liveRoot.children[1]?.label).toContain("U_N")

		const storedRoot = loadStoredMindMapForConcept(TEST_CONCEPT_ID)
		expect(storedRoot).not.toBeNull()
		expect(storedRoot?.children[0]?.children).toHaveLength(1)

		registry.set(sharedMachine.send, MindMapViewerEvents.UndoTree())
		const undoneRoot = readConceptMindMapRoot(
			registry,
			TEST_CONCEPT_ID,
			INITIAL_MINDMAP
		)
		expect(undoneRoot.children[0]?.children).toHaveLength(0)
		expect(undoneRoot.children[1]?.label).toBe("Hiệu điện thế mạch ngoài")

		registry.set(sharedMachine.send, MindMapViewerEvents.RedoTree())
		const redoneRoot = readConceptMindMapRoot(
			registry,
			TEST_CONCEPT_ID,
			INITIAL_MINDMAP
		)
		expect(redoneRoot.children[0]?.children).toHaveLength(1)
		expect(observedBranch0Counts).toEqual([0, 1, 0, 1])

		unsubscribe()

		resetConceptStudioMachineCache()
		const reloadedMachine = getConceptMindMapMachineAtom(
			TEST_CONCEPT_ID,
			storedRoot ?? INITIAL_MINDMAP
		)
		const html = renderToStaticMarkup(
			<AhademyAtomRegistryProvider registry={registry}>
				<MindMapTreeViewer
					resetKey="agent-mm"
					root={storedRoot ?? INITIAL_MINDMAP}
					machineAtom={reloadedMachine}
					surface="canvas"
				/>
			</AhademyAtomRegistryProvider>
		)
		expect(html).toContain('data-slot="mind-map-tree-viewer"')
		expect(html).toContain("Định luật Ôm toàn mạch")
		expect(html).toContain("Đoản mạch")

		registry.dispose()
	})

	it("wires createStudioCanvasServerTools to AtomRegistry studio machines through streamByokFollowUpWithTanStackAi and supports 1-click Undo", async () => {
		const registry = AtomRegistry.make()
		const focusedTools: Array<"whiteboard" | "mindmap"> = []
		let activeTool: "flashcards" | "quiz" | "mindmap" | "whiteboard" =
			"flashcards"

		const controller: StudioCanvasAgentController = {
			readCanvas: () => {
				const scene = readConceptWhiteboardScene(
					registry,
					TEST_CONCEPT_ID,
					emptyWhiteboardScene()
				)
				const root = readConceptMindMapRoot(
					registry,
					TEST_CONCEPT_ID,
					INITIAL_MINDMAP
				)
				const shapes = toFocusedWhiteboardShapes(scene)
				return {
					activeTool,
					viewport: scene.view ?? { x: 0, y: 0, zoom: 1 },
					shapeCount: shapes.length,
					shapes,
					mindmapOutline: toCompactMindMapOutline(root),
					selectedNodeId: root.id
				}
			},
			applyWhiteboardOps: ({ ops }) => {
				const res = applyConceptWhiteboardOps(registry, TEST_CONCEPT_ID, ops, {
					fallbackScene: emptyWhiteboardScene()
				})
				return {
					ok: res.ok,
					appliedCount: res.appliedCount,
					createdIds: res.createdIds,
					removedIds: res.removedIds,
					shapes: res.shapes,
					adjusted: res.adjusted,
					lints: res.lints,
					didFitView: res.didFitView
				}
			},
			applyMindMapOps: ({ ops }) => {
				const res = applyConceptMindMapOps(
					registry,
					TEST_CONCEPT_ID,
					ops,
					INITIAL_MINDMAP
				)
				return {
					ok: res.ok,
					changed: res.changed,
					focusNodeId: res.focusNodeId,
					outline: res.outline
				}
			},
			focusTool: (tool) => {
				activeTool = tool
				focusedTools.push(tool)
				return { ok: true, activeTool: tool }
			}
		}

		const createSse = (frames: ReadonlyArray<string>): Response => {
			const encoder = new TextEncoder()
			const stream = new ReadableStream<Uint8Array>({
				start(ctrl) {
					ctrl.enqueue(
						encoder.encode(frames.map((f) => `data: ${f}\n\n`).join(""))
					)
					ctrl.close()
				}
			})
			return new Response(stream, {
				status: 200,
				headers: { "Content-Type": "text/event-stream" }
			})
		}

		let callCount = 0
		const mockFetch: typeof globalThis.fetch = async () => {
			callCount += 1
			if (callCount === 1) {
				return createSse([
					JSON.stringify({
						choices: [
							{
								delta: {
									tool_calls: [
										{
											index: 0,
											id: "call_wb",
											type: "function",
											function: {
												name: "whiteboard_apply_ops",
												arguments: JSON.stringify({
													ops: [
														{
															op: "add",
															id: "battery",
															kind: "rectangle",
															text: "Nguồn E, r",
															color: "blue"
														},
														{
															op: "add",
															id: "load",
															kind: "rectangle",
															text: "Tải R_N",
															target: "battery",
															relation: "right_of",
															gap: 64,
															color: "green"
														},
														{
															op: "connect",
															id: "curr",
															fromId: "battery",
															toId: "load",
															kind: "elbow",
															text: "I"
														},
														{ op: "fit_view" }
													]
												})
											}
										},
										{
											index: 1,
											id: "call_mm",
											type: "function",
											function: {
												name: "mindmap_apply_ops",
												arguments: JSON.stringify({
													ops: [
														{
															op: "add_branch",
															parentId: "0.0",
															label: "Công suất nguồn $P = \\mathcal{E} I$",
															category: "formula"
														}
													]
												})
											}
										},
										{
											index: 2,
											id: "call_focus",
											type: "function",
											function: {
												name: "studio_focus_tool",
												arguments: JSON.stringify({ tool: "whiteboard" })
											}
										}
									]
								},
								finish_reason: "tool_calls"
							}
						]
					}),
					"[DONE]"
				])
			}

			return createSse([
				JSON.stringify({
					choices: [
						{
							delta: {
								content:
									"Đã vẽ sơ đồ mạch và bổ sung nhánh công suất lên Study Studio!"
							},
							finish_reason: "stop"
						}
					]
				}),
				"[DONE]"
			])
		}

		const adapter = makeByokTanStackAdapter({
			provider: "openai",
			apiKey: "sk-test-studio-integration",
			model: "gpt-4.1-mini",
			httpClient: makeFetchHttpClient(mockFetch)
		})

		const chunks = await Effect.runPromise(
			Stream.runCollect(
				streamByokFollowUpWithTanStackAi({
					adapter,
					studentQuestion: "Vẽ sơ đồ mạch toàn phần và cập nhật sơ đồ tư duy",
					tools: createStudioCanvasServerTools(controller),
					extraSystemPrompts: [buildStudentCanvasAgentPrompt("vi")]
				})
			)
		)

		const replyText = [...chunks]
			.filter((c) => c.type === EventType.TEXT_MESSAGE_CONTENT)
			.map((c) => c.delta)
			.join("")
		expect(replyText).toContain("Study Studio")
		expect(focusedTools).toEqual(["whiteboard"])

		expect(readConceptWhiteboardScene(registry, TEST_CONCEPT_ID).elements).toHaveLength(3)
		expect(
			readConceptMindMapRoot(registry, TEST_CONCEPT_ID, INITIAL_MINDMAP)
				.children[0]?.children
		).toHaveLength(1)

		const wbMachine = getConceptWhiteboardMachineAtom(
			TEST_CONCEPT_ID,
			emptyWhiteboardScene()
		)
		registry.set(wbMachine.send, StemWhiteboardEvents.UndoScene())
		expect(readConceptWhiteboardScene(registry, TEST_CONCEPT_ID).elements).toHaveLength(0)

		const mmMachine = getConceptMindMapMachineAtom(
			TEST_CONCEPT_ID,
			INITIAL_MINDMAP
		)
		registry.set(mmMachine.send, MindMapViewerEvents.UndoTree())
		expect(
			readConceptMindMapRoot(registry, TEST_CONCEPT_ID, INITIAL_MINDMAP)
				.children[0]?.children
		).toHaveLength(0)

		registry.dispose()
	})

	it("hydrates persisted whiteboard storage even when callers pass an empty fallback scene", () => {
		saveStoredWhiteboardForConcept(TEST_CONCEPT_ID, {
			version: 1,
			background: "dots",
			view: { x: 40, y: 20, zoom: 1.25 },
			elements: [
				{
					id: "persisted-box",
					type: "rectangle",
					x: 100,
					y: 120,
					width: 180,
					height: 80,
					angle: 0,
					stroke: "blue",
					fill: "none",
					fillStyle: "hachure",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: 1,
					label: "Đã lưu trước đó"
				}
			]
		})
		resetConceptStudioMachineCache()

		const registry = AtomRegistry.make()
		const hydrated = readConceptWhiteboardScene(
			registry,
			TEST_CONCEPT_ID,
			emptyWhiteboardScene()
		)
		expect(hydrated.elements).toHaveLength(1)
		expect(hydrated.elements[0]?.id).toBe("persisted-box")
		expect(hydrated.view).toEqual({ x: 40, y: 20, zoom: 1.25 })

		registry.dispose()
	})

	it("applies AI Tutor spatial MindMap ops (move_node, connect_nodes, tidy_layout) through createStudioCanvasServerTools and preserves dragged layout + cross-links across concept reload", async () => {
		const registry = AtomRegistry.make()
		expect(mindmapApplyOpsToolDef.description).toContain("connect_nodes")
		expect(mindmapApplyOpsToolDef.description).toContain("move_node")
		expect(mindmapApplyOpsToolDef.description).toContain("tidy_layout")

		const controller: StudioCanvasAgentController = {
			readCanvas: () => {
				const scene = readConceptWhiteboardScene(
					registry,
					TEST_CONCEPT_ID,
					emptyWhiteboardScene()
				)
				const root = readConceptMindMapRoot(
					registry,
					TEST_CONCEPT_ID,
					INITIAL_MINDMAP
				)
				const shapes = toFocusedWhiteboardShapes(scene)
				return {
					activeTool: "mindmap",
					viewport: scene.view ?? { x: 0, y: 0, zoom: 1 },
					shapeCount: shapes.length,
					shapes,
					mindmapOutline: toCompactMindMapOutline(root),
					selectedNodeId: root.id
				}
			},
			applyWhiteboardOps: ({ ops }) => {
				const res = applyConceptWhiteboardOps(registry, TEST_CONCEPT_ID, ops, {
					fallbackScene: emptyWhiteboardScene()
				})
				return {
					ok: res.ok,
					appliedCount: res.appliedCount,
					createdIds: res.createdIds,
					removedIds: res.removedIds,
					shapes: res.shapes,
					adjusted: res.adjusted,
					lints: res.lints,
					didFitView: res.didFitView
				}
			},
			applyMindMapOps: ({ ops }) => {
				const res = applyConceptMindMapOps(
					registry,
					TEST_CONCEPT_ID,
					ops,
					INITIAL_MINDMAP
				)
				return {
					ok: res.ok,
					changed: res.changed,
					focusNodeId: res.focusNodeId,
					outline: res.outline
				}
			},
			focusTool: () => ({ ok: true, activeTool: "mindmap" })
		}

		const createSse = (frames: ReadonlyArray<string>): Response => {
			const encoder = new TextEncoder()
			const stream = new ReadableStream<Uint8Array>({
				start(ctrl) {
					ctrl.enqueue(
						encoder.encode(frames.map((f) => `data: ${f}\n\n`).join(""))
					)
					ctrl.close()
				}
			})
			return new Response(stream, {
				status: 200,
				headers: { "Content-Type": "text/event-stream" }
			})
		}

		let callCount = 0
		const mockFetch: typeof globalThis.fetch = async () => {
			callCount += 1
			if (callCount === 1) {
				return createSse([
					JSON.stringify({
						choices: [
							{
								delta: {
									tool_calls: [
										{
											index: 0,
											id: "call_mm_spatial",
											type: "function",
											function: {
												name: "mindmap_apply_ops",
												arguments: JSON.stringify({
													ops: [
														{ op: "move_node", nodeId: "0.0", x: 185, y: 92 },
														{
															op: "connect_nodes",
															fromNodeId: "0.0",
															toNodeId: "0.1",
															label: "Ảnh hưởng mạch ngoài"
														}
													]
												})
											}
										}
									]
								},
								finish_reason: "tool_calls"
							}
						]
					}),
					"[DONE]"
				])
			}
			return createSse([
				JSON.stringify({
					choices: [
						{
							delta: {
								content: "Đã di chuyển nhánh và nối liên kết chéo trên sơ đồ tư duy!"
							},
							finish_reason: "stop"
						}
					]
				}),
				"[DONE]"
			])
		}

		const adapter = makeByokTanStackAdapter({
			provider: "openai",
			apiKey: "sk-test-mindmap-spatial",
			model: "gpt-4.1-mini",
			httpClient: makeFetchHttpClient(mockFetch)
		})

		const chunks = await Effect.runPromise(
			Stream.runCollect(
				streamByokFollowUpWithTanStackAi({
					adapter,
					studentQuestion: "Di chuyển nhánh 0.0 và nối chéo tới 0.1",
					tools: createStudioCanvasServerTools(controller),
					extraSystemPrompts: [buildStudentCanvasAgentPrompt("vi")]
				})
			)
		)
		const replyText = [...chunks]
			.filter((c) => c.type === EventType.TEXT_MESSAGE_CONTENT)
			.map((c) => c.delta)
			.join("")
		expect(replyText).toContain("liên kết chéo")

		const liveSpatialRoot = readConceptMindMapRoot(
			registry,
			TEST_CONCEPT_ID,
			INITIAL_MINDMAP
		)
		expect(liveSpatialRoot.children[0]?.position).toEqual({
			x: 184,
			y: 96
		})
		expect(liveSpatialRoot.crossLinks).toHaveLength(1)
		expect(liveSpatialRoot.crossLinks?.[0]?.label).toBe(
			"Ảnh hưởng mạch ngoài"
		)

		// Verify persistence in storage and hydration after machine cache reset (simulating concept reload)
		const stored = loadStoredMindMapForConcept(TEST_CONCEPT_ID)
		expect(stored?.children[0]?.position).toEqual({ x: 184, y: 96 })
		expect(stored?.crossLinks).toHaveLength(1)

		resetConceptStudioMachineCache()
		const reloadedRegistry = AtomRegistry.make()
		const reloadedRoot = readConceptMindMapRoot(
			reloadedRegistry,
			TEST_CONCEPT_ID,
			INITIAL_MINDMAP
		)
		expect(reloadedRoot.children[0]?.position).toEqual({ x: 184, y: 96 })
		expect(reloadedRoot.crossLinks?.[0]?.id).toBe("cross-link:0.0->0.1")

		// Tidy layout clears manual positions while preserving cross-links
		const tidied = applyConceptMindMapOps(
			reloadedRegistry,
			TEST_CONCEPT_ID,
			[{ op: "tidy_layout" }],
			INITIAL_MINDMAP
		)
		expect(tidied.changed).toBe(true)
		const tidiedRoot = readConceptMindMapRoot(
			reloadedRegistry,
			TEST_CONCEPT_ID,
			INITIAL_MINDMAP
		)
		expect(tidiedRoot.children[0]?.position).toBeUndefined()
		expect(tidiedRoot.crossLinks).toHaveLength(1)

		registry.dispose()
		reloadedRegistry.dispose()
	})
})
