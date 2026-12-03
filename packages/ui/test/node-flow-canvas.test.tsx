// @vitest-environment jsdom
import {
	layoutMindMapTree,
	makeMindMapCrossLinkId,
	type MindMapNode,
	type MindMapNodeEditDraft
} from "@ahademy/domain"
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { createAgent } from "@ui-sdk/core/agent"
import { checkServer, mount } from "@ui-sdk/core/testing"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { NodeFlowCanvas, nodeFlowCanvasPrimitive } from "../src/components/node-flow-canvas"
import { MIND_MAP_COPY } from "../src/study-studio/MindMapInspector"
import { MindMapTreeViewer } from "../src/study-studio/MindMapTreeViewer"

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

if (typeof globalThis.ResizeObserver === "undefined") {
	class StubResizeObserver {
		observe(): void {}
		unobserve(): void {}
		disconnect(): void {}
	}
	Object.defineProperty(globalThis, "ResizeObserver", {
		configurable: true,
		writable: true,
		value: StubResizeObserver
	})
}

function makePointerEvent(
	type: string,
	init: {
		readonly clientX: number
		readonly clientY: number
		readonly pointerId?: number
		readonly button?: number
		readonly buttons?: number
		readonly shiftKey?: boolean
	}
): PointerEvent {
	const EventCtor = typeof window.PointerEvent === "function" ? window.PointerEvent : MouseEvent
	const event = new EventCtor(type, {
		bubbles: true,
		cancelable: true,
		clientX: init.clientX,
		clientY: init.clientY,
		button: init.button ?? 0,
		buttons: init.buttons ?? (type === "pointerup" ? 0 : 1),
		shiftKey: init.shiftKey ?? false
	}) as PointerEvent
	Object.defineProperty(event, "pointerId", {
		configurable: true,
		value: init.pointerId ?? 1
	})
	Object.defineProperty(event, "pointerType", {
		configurable: true,
		value: "mouse"
	})
	Object.defineProperty(event, "isPrimary", {
		configurable: true,
		value: true
	})
	return event
}

function makeRect(x: number, y: number, width: number, height: number): DOMRect {
	return {
		x,
		y,
		left: x,
		top: y,
		width,
		height,
		right: x + width,
		bottom: y + height,
		toJSON: () => ({ x, y, width, height })
	} as DOMRect
}

const SAMPLE_ROOT: MindMapNode = {
	id: "0",
	label: "Harmonic Oscillator",
	category: "root",
	children: [
		{
			id: "0.0",
			label: "Intuition",
			category: "eli5",
			position: { x: 240, y: 80 },
			children: [
				{
					id: "0.0.0",
					label: "Car Shock Absorber",
					category: "eli5",
					position: { x: 480, y: 40 },
					children: []
				},
				{
					id: "0.0.1",
					label: "Park Swing",
					category: "eli5",
					position: { x: 480, y: 120 },
					children: []
				}
			]
		},
		{
			id: "0.1",
			label: "Angular Frequency",
			category: "formula",
			position: { x: 240, y: 240 },
			children: []
		}
	]
}

describe("NodeFlowCanvas spatial interactions on @ui-sdk/core", () => {
	it("snaps single-node drags to the 8px grid and shifts visible + collapsed positioned descendants on Shift+drag", () => {
		const expandedIds = new Set(["0"])
		const layout = layoutMindMapTree(SAMPLE_ROOT, expandedIds)
		const formattedLabels = new Map<string, string>([
			["0", "Harmonic Oscillator"],
			["0.0", "Intuition"],
			["0.0.0", "Car Shock Absorber"],
			["0.0.1", "Park Swing"],
			["0.1", "Angular Frequency"]
		])
		const onMoveNodes = vi.fn()

		const { container } = render(
			<NodeFlowCanvas
				root={SAMPLE_ROOT}
				layout={layout}
				expandedIds={expandedIds}
				selectedNodeId="0.0"
				selectedCrossLinkId={null}
				editingDraft={null}
				surface="canvas"
				hasManualPositions
				formattedLabels={formattedLabels}
				copy={{
					...MIND_MAP_COPY.en,
					expandBranch: MIND_MAP_COPY.en.expandAll,
					collapseBranch: MIND_MAP_COPY.en.collapseAll
				}}
				onSelectNode={() => {}}
				onSelectCrossLink={() => {}}
				onToggleBranch={() => {}}
				onMoveNodes={onMoveNodes}
				onTidyLayout={() => {}}
				onAddCrossLink={() => {}}
				onStartEditNode={() => {}}
				onUpdateEditingDraftLabel={() => {}}
				onCommitEditingDraft={() => {}}
				onCancelEditingDraft={() => {}}
				onCommitAndAddChild={() => {}}
				onAddChildBlock={() => {}}
				onDeleteNode={() => {}}
			/>
		)

		const node01 = container.querySelector('[data-slot="mind-map-node-0.1"]') as HTMLElement
		expect(node01).not.toBeNull()

		act(() => {
			node01.dispatchEvent(makePointerEvent("pointerdown", { clientX: 250, clientY: 250 }))
			document.dispatchEvent(makePointerEvent("pointermove", { clientX: 279, clientY: 269 }))
			document.dispatchEvent(
				makePointerEvent("pointerup", { clientX: 279, clientY: 269, buttons: 0 })
			)
		})

		expect(onMoveNodes).toHaveBeenCalledTimes(1)
		expect(onMoveNodes).toHaveBeenLastCalledWith([{ nodeId: "0.1", x: 272, y: 256 }])

		fireEvent.keyDown(node01, { key: "ArrowRight", altKey: true })
		expect(onMoveNodes).toHaveBeenCalledTimes(2)
		expect(onMoveNodes).toHaveBeenLastCalledWith([{ nodeId: "0.1", x: 248, y: 240 }])

		const node00 = container.querySelector('[data-slot="mind-map-node-0.0"]') as HTMLElement
		act(() => {
			node00.dispatchEvent(
				makePointerEvent("pointerdown", {
					clientX: 250,
					clientY: 100,
					shiftKey: true
				})
			)
			document.dispatchEvent(
				makePointerEvent("pointermove", {
					clientX: 290,
					clientY: 124,
					shiftKey: true
				})
			)
			document.dispatchEvent(
				makePointerEvent("pointerup", {
					clientX: 290,
					clientY: 124,
					buttons: 0,
					shiftKey: true
				})
			)
		})

		expect(onMoveNodes).toHaveBeenCalledTimes(3)
		expect(onMoveNodes).toHaveBeenLastCalledWith([
			{ nodeId: "0.0", x: 280, y: 104 },
			{ nodeId: "0.0.0", x: 520, y: 64 },
			{ nodeId: "0.0.1", x: 520, y: 144 }
		])
	})

	it("wires cross-links via pointer port dragging with live draft wire and via C keyboard connect mode with live announcements", async () => {
		const expandedIds = new Set(["0"])
		const layout = layoutMindMapTree(SAMPLE_ROOT, expandedIds)
		const formattedLabels = new Map<string, string>([
			["0", "Harmonic Oscillator"],
			["0.0", "Intuition"],
			["0.1", "Angular Frequency"]
		])
		const onAddCrossLink = vi.fn()

		const { container } = render(
			<NodeFlowCanvas
				root={SAMPLE_ROOT}
				layout={layout}
				expandedIds={expandedIds}
				selectedNodeId="0.0"
				selectedCrossLinkId={null}
				editingDraft={null}
				surface="canvas"
				hasManualPositions
				formattedLabels={formattedLabels}
				copy={{
					...MIND_MAP_COPY.en,
					expandBranch: MIND_MAP_COPY.en.expandAll,
					collapseBranch: MIND_MAP_COPY.en.collapseAll
				}}
				onSelectNode={() => {}}
				onSelectCrossLink={() => {}}
				onToggleBranch={() => {}}
				onMoveNodes={() => {}}
				onTidyLayout={() => {}}
				onAddCrossLink={onAddCrossLink}
				onStartEditNode={() => {}}
				onUpdateEditingDraftLabel={() => {}}
				onCommitEditingDraft={() => {}}
				onCancelEditingDraft={() => {}}
				onCommitAndAddChild={() => {}}
				onAddChildBlock={() => {}}
				onDeleteNode={() => {}}
			/>
		)

		const surface = container.querySelector('[data-slot="mind-map-canvas-viewport"]') as HTMLElement
		const outPort00 = container.querySelector('[data-slot="mind-map-port-out-0.0"]') as HTMLElement
		const inPort01 = container.querySelector('[data-slot="mind-map-port-in-0.1"]') as HTMLElement
		const inPort00 = container.querySelector('[data-slot="mind-map-port-in-0.0"]') as HTMLElement
		const inPortRoot = container.querySelector('[data-slot="mind-map-port-in-0"]') as HTMLElement

		vi.spyOn(surface, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 900, 600))
		vi.spyOn(outPort00, "getBoundingClientRect").mockReturnValue(makeRect(360, 100, 12, 12))
		vi.spyOn(inPort00, "getBoundingClientRect").mockReturnValue(makeRect(240, 100, 12, 12))
		vi.spyOn(inPort01, "getBoundingClientRect").mockReturnValue(makeRect(240, 260, 12, 12))
		vi.spyOn(inPortRoot, "getBoundingClientRect").mockReturnValue(makeRect(28, 180, 12, 12))

		act(() => {
			outPort00.dispatchEvent(makePointerEvent("pointerdown", { clientX: 366, clientY: 106 }))
			document.dispatchEvent(makePointerEvent("pointermove", { clientX: 246, clientY: 266 }))
		})

		expect(container.querySelector('[data-slot="mind-map-draft-wire"]')).not.toBeNull()
		await waitFor(() => {
			expect(inPort01.getAttribute("data-connect-role")).toBe("target")
		})

		act(() => {
			document.dispatchEvent(
				makePointerEvent("pointerup", { clientX: 246, clientY: 266, buttons: 0 })
			)
		})

		expect(onAddCrossLink).toHaveBeenCalledTimes(1)
		expect(onAddCrossLink).toHaveBeenLastCalledWith("0.0", "0.1")

		const node00 = container.querySelector('[data-slot="mind-map-node-0.0"]') as HTMLElement
		const liveRegion = container.querySelector('[data-slot="mind-map-live-region"]') as HTMLElement

		fireEvent.keyDown(node00, { key: "c" })
		expect(liveRegion.textContent).toContain("Connecting from Intuition")
		expect(inPort01.getAttribute("data-connect-role")).toBe("candidate")

		fireEvent.keyDown(node00, { key: "Escape" })
		expect(liveRegion.textContent).toContain("Canceled")
		expect(inPort01.getAttribute("data-connect-role")).toBeNull()

		fireEvent.keyDown(node00, { key: "c" })
		fireEvent.keyDown(node00, { key: "ArrowDown" })
		expect(inPort01.getAttribute("data-connect-role")).toBe("target")
		fireEvent.keyDown(node00, { key: "Enter" })

		expect(onAddCrossLink).toHaveBeenCalledTimes(2)
		expect(onAddCrossLink).toHaveBeenLastCalledWith("0.0", "0.1")
	})

	it("selects cross-links in MindMapInspector, edits labels, deletes cross-link on Delete key, and tidies layout while keeping cross-links", async () => {
		const rootWithLink: MindMapNode = {
			...SAMPLE_ROOT,
			crossLinks: [
				{
					id: makeMindMapCrossLinkId("0.0", "0.1"),
					fromNodeId: "0.0",
					toNodeId: "0.1",
					label: "Physical model"
				}
			]
		}
		const onRootChange = vi.fn()

		const { container } = render(
			<MindMapTreeViewer
				resetKey="spatial-mindmap-test"
				root={rootWithLink}
				locale="en"
				surface="canvas"
				onRootChange={onRootChange}
			/>
		)

		const tidyBtn = container.querySelector(
			'[data-slot="mind-map-tidy-layout-btn"]'
		) as HTMLButtonElement
		expect(tidyBtn).not.toBeNull()
		expect(tidyBtn.disabled).toBe(false)
		fireEvent.click(tidyBtn)

		await waitFor(() => {
			expect(tidyBtn.disabled).toBe(true)
		})
		expect(container.querySelector('[data-edge-kind="cross_link"]')).not.toBeNull()

		const edgesSvg = container.querySelector('[data-slot="mind-map-edges-svg"]') as SVGSVGElement
		expect(edgesSvg.getAttribute("aria-hidden")).toBeNull()

		const linkHit = container.querySelector('[data-slot="mind-map-cross-link-hit"]') as Element
		fireEvent.click(linkHit)

		await waitFor(() => {
			expect(container.querySelector('[data-slot="mind-map-cross-link-inspector"]')).not.toBeNull()
		})

		const labelInput = container.querySelector(
			'[data-slot="mind-map-cross-link-label-input"]'
		) as HTMLInputElement
		fireEvent.change(labelInput, { target: { value: "Restoring force" } })

		await waitFor(() => {
			const pill = container.querySelector('[data-slot="mind-map-cross-link-label"]')
			expect(pill?.textContent).toBe("Restoring force")
		})

		const undoBtn = container.querySelector('[data-slot="mind-map-undo-btn"]') as HTMLButtonElement
		const redoBtn = container.querySelector('[data-slot="mind-map-redo-btn"]') as HTMLButtonElement
		fireEvent.click(undoBtn)
		await waitFor(() => {
			expect(labelInput.value).toBe("Physical model")
		})
		fireEvent.click(redoBtn)
		await waitFor(() => {
			expect(labelInput.value).toBe("Restoring force")
		})

		const viewer = container.querySelector('[data-slot="mind-map-tree-viewer"]') as HTMLElement
		fireEvent.keyDown(viewer, { key: "Delete" })

		await waitFor(() => {
			expect(container.querySelector('[data-edge-kind="cross_link"]')).toBeNull()
		})
		expect(container.querySelector('[data-slot="mind-map-node-0.0"]')).not.toBeNull()
		expect(container.querySelector('[data-slot="mind-map-node-0.1"]')).not.toBeNull()
	})

	it("preserves small negative Shift-drags from unaligned auto-layout coordinates, selects on Space, and passes checkServer/LTR-RTL mount/SSR", async () => {
		const unalignedRoot: MindMapNode = {
			id: "0",
			label: "Root",
			category: "root",
			children: [
				{
					id: "0.0",
					label: "Branch",
					category: "eli5",
					children: [
						{
							id: "0.0.0",
							label: "Leaf",
							category: "step",
							children: []
						}
					]
				}
			]
		}
		const expandedIds = new Set(["0", "0.0"])
		const layout = layoutMindMapTree(unalignedRoot, expandedIds)
		const formattedLabels = new Map<string, string>([
			["0", "Root"],
			["0.0", "Branch"],
			["0.0.0", "Leaf"]
		])
		const onMoveNodes = vi.fn()
		const onSelectNode = vi.fn()

		const { container, unmount } = render(
			<NodeFlowCanvas
				root={unalignedRoot}
				layout={layout}
				expandedIds={expandedIds}
				selectedNodeId="0"
				selectedCrossLinkId={null}
				editingDraft={null}
				surface="canvas"
				hasManualPositions={false}
				formattedLabels={formattedLabels}
				copy={{
					...MIND_MAP_COPY.en,
					expandBranch: MIND_MAP_COPY.en.expandAll,
					collapseBranch: MIND_MAP_COPY.en.collapseAll
				}}
				onSelectNode={onSelectNode}
				onSelectCrossLink={() => {}}
				onToggleBranch={() => {}}
				onMoveNodes={onMoveNodes}
				onTidyLayout={() => {}}
				onAddCrossLink={() => {}}
				onStartEditNode={() => {}}
				onUpdateEditingDraftLabel={() => {}}
				onCommitEditingDraft={() => {}}
				onCancelEditingDraft={() => {}}
				onCommitAndAddChild={() => {}}
				onAddChildBlock={() => {}}
				onDeleteNode={() => {}}
			/>
		)

		const rootCard = container.querySelector('[data-slot="mind-map-node-0"]') as HTMLElement
		expect(rootCard.getAttribute("data-mind-map-node-card")).toBe("true")
		fireEvent.keyDown(rootCard, { key: " " })
		expect(onSelectNode).toHaveBeenCalledWith("0")

		act(() => {
			rootCard.dispatchEvent(
				makePointerEvent("pointerdown", {
					clientX: 40,
					clientY: 40,
					shiftKey: true
				})
			)
			document.dispatchEvent(
				makePointerEvent("pointermove", {
					clientX: 35,
					clientY: 40,
					shiftKey: true
				})
			)
			document.dispatchEvent(
				makePointerEvent("pointerup", {
					clientX: 35,
					clientY: 40,
					buttons: 0,
					shiftKey: true
				})
			)
		})
		expect(onMoveNodes).toHaveBeenCalledTimes(1)
		const movedRoot = onMoveNodes.mock.calls[0]?.[0]?.find(
			(m: { readonly nodeId: string }) => m.nodeId === "0"
		)
		expect(movedRoot?.x).toBe(24)
		expect(movedRoot?.y).toBe(32)
		unmount()

		const primOptions = {
			defaultPositions: { "0": { x: 24, y: 24 }, "0.0": { x: 240, y: 24 } },
			canConnectPort: () => true,
			getSubtreeIds: (id: string) => [id],
			labelForNode: (id: string) => id,
			labelForPort: (portKey: string) => portKey,
			formatConnectAnnouncement: () => "",
			onMoveNodes: () => {},
			onAddCrossLink: () => {},
			onSelectNode: () => {},
			isEditingNode: () => false
		}
		const markup = `<surface><world><node value="0">Root<port value="out:0"></port></node><node value="0.0">Branch<port value="in:0.0"></port></node></world></surface>`
		checkServer(nodeFlowCanvasPrimitive, primOptions, markup)

		const mountedLtr = mount(nodeFlowCanvasPrimitive, primOptions, markup)
		try {
			await mountedLtr.keys("Tab", "Alt+ArrowRight")
			expect(mountedLtr.state.positions["0"]?.x).toBe(32)
			expect(mountedLtr.part("node", "0")?.getAttribute("role")).toBe("button")
		} finally {
			mountedLtr.unmount()
		}

		const mountedRtl = mount(
			nodeFlowCanvasPrimitive,
			primOptions,
			`<surface dir="rtl"><world><node value="0">Root<port value="out:0"></port></node><node value="0.0">Branch<port value="in:0.0"></port></node></world></surface>`
		)
		try {
			await mountedRtl.keys("Tab", "Alt+ArrowRight")
			expect(mountedRtl.state.positions["0"]?.x).toBe(32)
		} finally {
			mountedRtl.unmount()
		}

		const ssrHtml = renderToStaticMarkup(
			<NodeFlowCanvas
				root={unalignedRoot}
				layout={layout}
				expandedIds={expandedIds}
				selectedNodeId="0"
				selectedCrossLinkId={null}
				editingDraft={null}
				surface="canvas"
				hasManualPositions={false}
				formattedLabels={formattedLabels}
				copy={{
					...MIND_MAP_COPY.en,
					expandBranch: MIND_MAP_COPY.en.expandAll,
					collapseBranch: MIND_MAP_COPY.en.collapseAll
				}}
				onSelectNode={() => {}}
				onSelectCrossLink={() => {}}
				onToggleBranch={() => {}}
				onMoveNodes={() => {}}
				onTidyLayout={() => {}}
				onAddCrossLink={() => {}}
				onStartEditNode={() => {}}
				onUpdateEditingDraftLabel={() => {}}
				onCommitEditingDraft={() => {}}
				onCancelEditingDraft={() => {}}
				onCommitAndAddChild={() => {}}
				onAddChildBlock={() => {}}
				onDeleteNode={() => {}}
			/>
		)
		expect(ssrHtml).toContain('data-slot="mind-map-canvas-viewport"')
		expect(ssrHtml).toContain('data-mind-map-node-card="true"')
	})

	it("keeps off-grid children fixed on sub-grid parent Shift-drags, supports Delete from focused cross-link pill without Tab node side effects, and exposes @ui-sdk/core/agent actions", async () => {
		const mixedRoot: MindMapNode = {
			id: "0",
			label: "Root",
			category: "root",
			position: { x: 240, y: 80 },
			crossLinks: [
				{
					id: makeMindMapCrossLinkId("0.0", "0.1"),
					fromNodeId: "0.0",
					toNodeId: "0.1",
					label: "Coupled link"
				}
			],
			children: [
				{
					id: "0.0",
					label: "Branch",
					category: "eli5",
					children: []
				},
				{
					id: "0.1",
					label: "Formula",
					category: "formula",
					position: { x: 480, y: 200 },
					children: []
				}
			]
		}
		const expandedIds = new Set(["0"])
		const layout = layoutMindMapTree(mixedRoot, expandedIds)
		const formattedLabels = new Map<string, string>([
			["0", "Root"],
			["0.0", "Branch"],
			["0.1", "Formula"]
		])
		const onMoveNodes = vi.fn()
		const onSelectNode = vi.fn()
		const onAddCrossLink = vi.fn()
		const agent = createAgent()

		const { container, unmount } = render(
			<NodeFlowCanvas
				root={mixedRoot}
				layout={layout}
				expandedIds={expandedIds}
				selectedNodeId="0"
				selectedCrossLinkId={null}
				editingDraft={null}
				surface="canvas"
				hasManualPositions
				formattedLabels={formattedLabels}
				copy={{
					...MIND_MAP_COPY.en,
					expandBranch: MIND_MAP_COPY.en.expandAll,
					collapseBranch: MIND_MAP_COPY.en.collapseAll
				}}
				onSelectNode={onSelectNode}
				onSelectCrossLink={() => {}}
				onToggleBranch={() => {}}
				onMoveNodes={onMoveNodes}
				onTidyLayout={() => {}}
				onAddCrossLink={onAddCrossLink}
				onStartEditNode={() => {}}
				onUpdateEditingDraftLabel={() => {}}
				onCommitEditingDraft={() => {}}
				onCancelEditingDraft={() => {}}
				onCommitAndAddChild={() => {}}
				onAddChildBlock={() => {}}
				onDeleteNode={() => {}}
			/>
		)

		const rootCard = container.querySelector('[data-slot="mind-map-node-0"]') as HTMLElement
		act(() => {
			rootCard.dispatchEvent(
				makePointerEvent("pointerdown", {
					clientX: 250,
					clientY: 90,
					shiftKey: true
				})
			)
			document.dispatchEvent(
				makePointerEvent("pointermove", {
					clientX: 253.5,
					clientY: 90,
					shiftKey: true
				})
			)
			document.dispatchEvent(
				makePointerEvent("pointerup", {
					clientX: 253.5,
					clientY: 90,
					buttons: 0,
					shiftKey: true
				})
			)
		})
		expect(onMoveNodes).not.toHaveBeenCalled()

		const canvasEntry = agent
			.snapshot()
			.find((entry) => entry.component === "node-flow-canvas" && !entry.offPage)
		expect(canvasEntry).toBeDefined()
		expect(canvasEntry?.label).toBe("Root")
		expect(canvasEntry?.actions).toEqual(
			expect.arrayContaining(["selectNode", "moveNode", "connectNodes"])
		)

		const actResult = await agent.act({
			steps: [
				{ ref: "Root", action: "selectNode", args: ["0.1"] },
				{ ref: "Root", action: "moveNode", args: ["0.1", 491, 205] },
				{ ref: "Root", action: "connectNodes", args: ["0.1", "0.0"] }
			]
		})
		expect(actResult.ok).toBe(true)
		expect(onSelectNode).toHaveBeenCalledWith("0.1")
		expect(onMoveNodes).toHaveBeenCalledWith([{ nodeId: "0.1", x: 488, y: 208 }])
		expect(onAddCrossLink).toHaveBeenCalledWith("0.1", "0.0")
		unmount()

		const viewerRender = render(
			<MindMapTreeViewer
				resetKey="pill-delete-and-tab-guard"
				root={mixedRoot}
				locale="en"
				surface="canvas"
			/>
		)
		const pill = viewerRender.container.querySelector(
			'[data-slot="mind-map-cross-link-label"]'
		) as HTMLButtonElement
		const hit = viewerRender.container.querySelector(
			'[data-slot="mind-map-cross-link-hit"]'
		) as Element
		fireEvent.click(pill)
		const countBeforeTab = viewerRender.container.querySelectorAll(
			'[data-mind-map-node-card="true"]'
		).length
		fireEvent.keyDown(hit, { key: "Tab" })
		expect(viewerRender.container.querySelectorAll('[data-mind-map-node-card="true"]').length).toBe(
			countBeforeTab
		)
		fireEvent.keyDown(pill, { key: "Delete" })
		await waitFor(() => {
			expect(viewerRender.container.querySelector('[data-edge-kind="cross_link"]')).toBeNull()
		})
	})

	it("writes tabindex='0' on all node cards across initial mount and inline-edit unmount/remount without firing [ui-sdk] focus warnings", async () => {
		const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {})
		const expandedIds = new Set(["0", "0.0"])
		const layout = layoutMindMapTree(SAMPLE_ROOT, expandedIds)
		const formattedLabels = new Map<string, string>([
			["0", "Harmonic Oscillator"],
			["0.0", "Intuition"],
			["0.0.0", "Car Shock Absorber"],
			["0.0.1", "Park Swing"],
			["0.1", "Angular Frequency"]
		])
		const draft: MindMapNodeEditDraft = {
			nodeId: "0.0",
			label: "Intuition",
			detailMarkdown: "",
			category: "eli5"
		}

		const renderCanvas = (editingDraft: MindMapNodeEditDraft | null) => (
			<NodeFlowCanvas
				root={SAMPLE_ROOT}
				layout={layout}
				expandedIds={expandedIds}
				selectedNodeId="0.0"
				selectedCrossLinkId={null}
				editingDraft={editingDraft}
				surface="canvas"
				hasManualPositions
				formattedLabels={formattedLabels}
				copy={{
					...MIND_MAP_COPY.en,
					expandBranch: MIND_MAP_COPY.en.expandAll,
					collapseBranch: MIND_MAP_COPY.en.collapseAll
				}}
				onSelectNode={() => {}}
				onSelectCrossLink={() => {}}
				onToggleBranch={() => {}}
				onMoveNodes={() => {}}
				onTidyLayout={() => {}}
				onAddCrossLink={() => {}}
				onStartEditNode={() => {}}
				onUpdateEditingDraftLabel={() => {}}
				onCommitEditingDraft={() => {}}
				onCancelEditingDraft={() => {}}
				onCommitAndAddChild={() => {}}
				onAddChildBlock={() => {}}
				onDeleteNode={() => {}}
			/>
		)

		const canvasRender = render(renderCanvas(null))
		const initialCards = Array.from(
			canvasRender.container.querySelectorAll('[data-mind-map-node-card="true"]')
		)
		expect(initialCards.length).toBe(5)
		for (const card of initialCards) {
			expect(card.getAttribute("tabindex")).toBe("0")
		}
		const initialPorts = Array.from(canvasRender.container.querySelectorAll("[data-port]"))
		expect(initialPorts.length).toBe(10)
		for (const port of initialPorts) {
			expect(port.tagName).toBe("BUTTON")
		}

		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 25))
		})

		canvasRender.rerender(renderCanvas(draft))
		expect(
			canvasRender.container.querySelector('[data-slot="mind-map-inline-edit-input"]')
		).not.toBeNull()
		expect(canvasRender.container.querySelector('[data-slot="mind-map-node-0.0"]')).toBeNull()

		canvasRender.rerender(renderCanvas(null))
		const remountedCards = Array.from(
			canvasRender.container.querySelectorAll('[data-mind-map-node-card="true"]')
		)
		expect(remountedCards.length).toBe(5)
		for (const card of remountedCards) {
			expect(card.getAttribute("tabindex")).toBe("0")
		}

		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 25))
		})
		canvasRender.unmount()

		const viewerRender = render(
			<MindMapTreeViewer
				resetKey="tab-stop-focus-regression"
				root={SAMPLE_ROOT}
				locale="en"
				surface="canvas"
			/>
		)

		const viewerInitialCards = Array.from(
			viewerRender.container.querySelectorAll('[data-mind-map-node-card="true"]')
		)
		expect(viewerInitialCards.length).toBeGreaterThan(0)
		for (const card of viewerInitialCards) {
			expect(card.getAttribute("tabindex")).toBe("0")
		}

		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 25))
		})

		const targetCard = viewerRender.container.querySelector(
			'[data-slot="mind-map-node-0.0"]'
		) as HTMLElement
		expect(targetCard).not.toBeNull()

		// Double-click to enter inline edit (unmounts node card) then Escape to cancel (remounts node card)
		fireEvent.doubleClick(targetCard)
		const editInputAfterDblClick = await waitFor(() => {
			const input = viewerRender.container.querySelector('[data-slot="mind-map-inline-edit-input"]')
			expect(input).not.toBeNull()
			return input as HTMLInputElement
		})
		expect(viewerRender.container.querySelector('[data-slot="mind-map-node-0.0"]')).toBeNull()

		fireEvent.keyDown(editInputAfterDblClick, { key: "Escape" })
		await waitFor(() => {
			const remounted = viewerRender.container.querySelector('[data-slot="mind-map-node-0.0"]')
			expect(remounted).not.toBeNull()
			expect(remounted?.getAttribute("tabindex")).toBe("0")
		})

		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 25))
		})

		// Double-click again, change value, and Enter to commit (unmounts and remounts node card)
		const cardBeforeCommit = viewerRender.container.querySelector(
			'[data-slot="mind-map-node-0.0"]'
		) as HTMLElement
		fireEvent.doubleClick(cardBeforeCommit)
		const editInputForCommit = await waitFor(() => {
			const input = viewerRender.container.querySelector('[data-slot="mind-map-inline-edit-input"]')
			expect(input).not.toBeNull()
			return input as HTMLInputElement
		})
		fireEvent.change(editInputForCommit, { target: { value: "Updated Intuition" } })
		fireEvent.keyDown(editInputForCommit, { key: "Enter" })

		await waitFor(() => {
			const committedCard = viewerRender.container.querySelector('[data-slot="mind-map-node-0.0"]')
			expect(committedCard).not.toBeNull()
			expect(committedCard?.getAttribute("tabindex")).toBe("0")
			expect(committedCard?.textContent).toContain("Updated Intuition")
		})

		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 25))
		})

		const viewerFinalCards = Array.from(
			viewerRender.container.querySelectorAll('[data-mind-map-node-card="true"]')
		)
		for (const card of viewerFinalCards) {
			expect(card.getAttribute("tabindex")).toBe("0")
		}

		const uiSdkWarnings = warnSpy.mock.calls.filter((call) =>
			call.some((arg) => String(arg).includes("[ui-sdk]"))
		)
		expect(uiSdkWarnings).toEqual([])
		expect(warnSpy).not.toHaveBeenCalled()
	})

	it("clears shiftGroupActive/activeDraggedNodeId on sub-threshold pointerup and pointercancel, calls change('positions') before onMoveNodes, uses ResizeObserver fallback for 0x0 mount, sets role='region' and complete aria-keyshortcuts", async () => {
		const expandedIds = new Set(["0", "0.0"])
		const layout = layoutMindMapTree(SAMPLE_ROOT, expandedIds)
		const formattedLabels = new Map<string, string>([
			["0", "Harmonic Oscillator"],
			["0.0", "Intuition"],
			["0.0.0", "Car Shock Absorber"],
			["0.0.1", "Park Swing"],
			["0.1", "Angular Frequency"]
		])
		const onMoveNodes = vi.fn()

		// 1. ResizeObserver fallback when mounted at 0x0
		let roCallback: ResizeObserverCallback | null = null
		const roDisconnect = vi.fn()
		const originalRo = globalThis.ResizeObserver
		class MockResizeObserver {
			constructor(cb: ResizeObserverCallback) {
				roCallback = cb
			}
			observe(): void {}
			unobserve(): void {}
			disconnect(): void {
				roDisconnect()
			}
		}
		Object.defineProperty(globalThis, "ResizeObserver", {
			configurable: true,
			writable: true,
			value: MockResizeObserver
		})

		try {
			const { container, unmount } = render(
				<NodeFlowCanvas
					root={SAMPLE_ROOT}
					layout={layout}
					expandedIds={expandedIds}
					selectedNodeId="0.0"
					selectedCrossLinkId={null}
					editingDraft={null}
					surface="canvas"
					hasManualPositions
					formattedLabels={formattedLabels}
					copy={{
						...MIND_MAP_COPY.en,
						expandBranch: MIND_MAP_COPY.en.expandAll,
						collapseBranch: MIND_MAP_COPY.en.collapseAll
					}}
					onSelectNode={() => {}}
					onSelectCrossLink={() => {}}
					onToggleBranch={() => {}}
					onMoveNodes={onMoveNodes}
					onTidyLayout={() => {}}
					onAddCrossLink={() => {}}
					onStartEditNode={() => {}}
					onUpdateEditingDraftLabel={() => {}}
					onCommitEditingDraft={() => {}}
					onCancelEditingDraft={() => {}}
					onCommitAndAddChild={() => {}}
					onAddChildBlock={() => {}}
					onDeleteNode={() => {}}
				/>
			)

			const surface = container.querySelector(
				'[data-slot="mind-map-canvas-viewport"]'
			) as HTMLElement
			expect(surface.getAttribute("role")).toBe("region")
			expect(surface.getAttribute("aria-label")).toBe("Harmonic Oscillator")

			const node00 = container.querySelector(
				'[data-slot="mind-map-node-0.0"]'
			) as HTMLElement
			const shortcuts = node00.getAttribute("aria-keyshortcuts") ?? ""
			expect(shortcuts).toContain("Delete")
			expect(shortcuts).toContain("Backspace")
			expect(shortcuts).toContain("Tab")
			expect(shortcuts).toContain("Enter")

			const zoomPercentBefore = container.querySelector(
				'[data-slot="mind-map-zoom-percent"]'
			)?.textContent
			expect(zoomPercentBefore).toBe("100%")

			Object.defineProperty(surface, "clientWidth", {
				configurable: true,
				value: 400
			})
			Object.defineProperty(surface, "clientHeight", {
				configurable: true,
				value: 300
			})
			vi.spyOn(surface, "getBoundingClientRect").mockReturnValue(
				makeRect(0, 0, 400, 300)
			)
			expect(roCallback).not.toBeNull()
			act(() => {
				roCallback?.([], {} as ResizeObserver)
			})
			expect(roDisconnect).toHaveBeenCalledTimes(1)

			// 2. Sub-threshold Shift+click followed by Alt+ArrowRight must NOT move subtree
			act(() => {
				node00.dispatchEvent(
					makePointerEvent("pointerdown", {
						clientX: 250,
						clientY: 100,
						shiftKey: true
					})
				)
				document.dispatchEvent(
					makePointerEvent("pointerup", {
						clientX: 250,
						clientY: 100,
						buttons: 0,
						shiftKey: true
					})
				)
			})
			fireEvent.keyDown(node00, { key: "ArrowRight", altKey: true })
			expect(onMoveNodes).toHaveBeenCalledTimes(1)
			expect(onMoveNodes).toHaveBeenLastCalledWith([
				{ nodeId: "0.0", x: 248, y: 80 }
			])

			// 3. pointercancel during Shift+drag also clears shiftGroupActive/activeDraggedNodeId
			const node01 = container.querySelector(
				'[data-slot="mind-map-node-0.1"]'
			) as HTMLElement
			act(() => {
				node00.dispatchEvent(
					makePointerEvent("pointerdown", {
						clientX: 250,
						clientY: 100,
						shiftKey: true
					})
				)
				document.dispatchEvent(
					makePointerEvent("pointermove", {
						clientX: 280,
						clientY: 120,
						shiftKey: true
					})
				)
				document.dispatchEvent(
					makePointerEvent("pointercancel", {
						clientX: 280,
						clientY: 120,
						buttons: 0,
						shiftKey: true
					})
				)
			})
			fireEvent.keyDown(node01, { key: "ArrowRight", altKey: true })
			expect(onMoveNodes).toHaveBeenCalledTimes(2)
			expect(onMoveNodes).toHaveBeenLastCalledWith([
				{ nodeId: "0.1", x: 248, y: 240 }
			])
			unmount()
		} finally {
			Object.defineProperty(globalThis, "ResizeObserver", {
				configurable: true,
				writable: true,
				value: originalRo
			})
		}

		// 4. change("positions") executes before onMoveNodes
		const callOrder: Array<string> = []
		const primView = mount(
			nodeFlowCanvasPrimitive,
			{
				positions: { "0": { x: 24, y: 24 } },
				onPositionsChange: () => {
					callOrder.push("change:positions")
				},
				canConnectPort: () => true,
				getSubtreeIds: (id: string) => [id],
				labelForNode: (id: string) => id,
				labelForPort: (portKey: string) => portKey,
				formatConnectAnnouncement: () => "",
				onMoveNodes: () => {
					callOrder.push("onMoveNodes")
				},
				onAddCrossLink: () => {},
				onSelectNode: () => {},
				isEditingNode: () => false
			},
			`<surface><world><node value="0">Root</node></world></surface>`
		)
		try {
			await primView.keys("Tab", "Alt+ArrowRight")
			expect(callOrder).toEqual(["change:positions", "onMoveNodes"])
		} finally {
			primView.unmount()
		}
	})

	it("defers URL.revokeObjectURL on MindMap export, restores blank title input on blur, bounds JSON import to <=2MB with safe error handling, and uses category aria-label", async () => {
		const revokeSpy = vi.fn()
		const createUrlSpy = vi.fn(() => "blob:mindmap-export-url")
		const origCreateObjectURL = URL.createObjectURL
		const origRevokeObjectURL = URL.revokeObjectURL
		URL.createObjectURL = createUrlSpy
		URL.revokeObjectURL = revokeSpy
		const anchorClickSpy = vi
			.spyOn(HTMLAnchorElement.prototype, "click")
			.mockImplementation(() => {})

		const onImportJsonText = vi.fn()

		try {
			vi.useFakeTimers()
			const { container, unmount } = render(
				<MindMapTreeViewer
					resetKey="mindmap-fixes-regression"
					root={SAMPLE_ROOT}
					locale="en"
					surface="canvas"
					onImportJsonText={onImportJsonText}
				/>
			)

			// Select non-root node so category ButtonGroup is rendered
			const childCard = container.querySelector(
				'[data-slot="mind-map-node-0.0"]'
			) as HTMLElement
			fireEvent.click(childCard)

			// Category ButtonGroup aria-label should be category label, not labelPlaceholder
			const categoryGroup = container.querySelector(
				'[data-slot="mind-map-category-group"]'
			) as HTMLElement
			expect(categoryGroup).not.toBeNull()
			expect(categoryGroup.getAttribute("aria-label")).toBe(
				MIND_MAP_COPY.en.categoryGroupAriaLabel
			)
			expect(categoryGroup.getAttribute("aria-label")).not.toBe(
				MIND_MAP_COPY.en.labelPlaceholder
			)

			// Export defers URL.revokeObjectURL by 1000ms
			const exportBtn = container.querySelector(
				'[data-slot="mindmap-export-json-btn"]'
			) as HTMLButtonElement
			fireEvent.click(exportBtn)
			expect(anchorClickSpy).toHaveBeenCalledTimes(1)
			expect(createUrlSpy).toHaveBeenCalledTimes(1)
			expect(revokeSpy).not.toHaveBeenCalled()
			vi.advanceTimersByTime(999)
			expect(revokeSpy).not.toHaveBeenCalled()
			vi.advanceTimersByTime(1)
			expect(revokeSpy).toHaveBeenCalledWith("blob:mindmap-export-url")

			// Empty mind-map-edit-label-input restores activeNode.label on blur
			const labelInput = container.querySelector(
				'[data-slot="mind-map-edit-label-input"]'
			) as HTMLInputElement
			expect(labelInput.value).toBe("Intuition")
			fireEvent.change(labelInput, { target: { value: "   " } })
			expect(labelInput.value).toBe("   ")
			fireEvent.blur(labelInput)
			expect(labelInput.value).toBe("Intuition")

			vi.useRealTimers()

			// Import > 2MB file is rejected without calling onImportJsonText
			const fileInput = container.querySelector(
				'[data-slot="mindmap-import-file-input"]'
			) as HTMLInputElement
			const oversizedFile = new File(["{}"], "too-big.json", {
				type: "application/json"
			})
			Object.defineProperty(oversizedFile, "size", {
				configurable: true,
				value: 2 * 1024 * 1024 + 1
			})
			const oversizedTextSpy = vi.fn(() => Promise.resolve("{}"))
			Object.defineProperty(oversizedFile, "text", {
				configurable: true,
				value: oversizedTextSpy
			})
			fireEvent.change(fileInput, { target: { files: [oversizedFile] } })
			await Promise.resolve()
			expect(oversizedTextSpy).not.toHaveBeenCalled()
			expect(onImportJsonText).not.toHaveBeenCalled()

			// Import throwing inside onImportJsonText or rejecting file.text() is handled safely
			const failingReadFile = new File(["{}"], "bad-read.json", {
				type: "application/json"
			})
			Object.defineProperty(failingReadFile, "text", {
				configurable: true,
				value: () => Promise.reject(new Error("read failed"))
			})
			fireEvent.change(fileInput, { target: { files: [failingReadFile] } })
			await Promise.resolve()
			await Promise.resolve()
			expect(onImportJsonText).not.toHaveBeenCalled()

			onImportJsonText.mockImplementationOnce(() => {
				throw new Error("invalid schema")
			})
			const validSizedFile = new File(['{"id":"0"}'], "valid.json", {
				type: "application/json"
			})
			Object.defineProperty(validSizedFile, "text", {
				configurable: true,
				value: () => Promise.resolve('{"id":"0"}')
			})
			fireEvent.change(fileInput, { target: { files: [validSizedFile] } })
			await waitFor(() => {
				expect(onImportJsonText).toHaveBeenCalledWith('{"id":"0"}')
			})

			unmount()
		} finally {
			vi.useRealTimers()
			URL.createObjectURL = origCreateObjectURL
			URL.revokeObjectURL = origRevokeObjectURL
		}
	})
})
