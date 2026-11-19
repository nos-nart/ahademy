import {
	ConceptId,
	emptyWhiteboardScene,
	type MindMapNode,
	MindMapViewerEvents,
	StemWhiteboardEvents
} from "@ahademy/domain"
import { MindMapTreeViewer } from "@ahademy/ui"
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

		// Single atomic Undo reverts the entire multi-shape batch on the shared machine
		registry.set(sharedMachine.send, StemWhiteboardEvents.UndoScene())
		const afterUndo = readConceptWhiteboardScene(registry, TEST_CONCEPT_ID)
		expect(afterUndo.elements).toHaveLength(0)
		expect(observedElementCounts).toEqual([0, 3, 0])

		unsubscribe()

		// Fresh SSR mount from persisted storage renders the saved agent shapes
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
})
