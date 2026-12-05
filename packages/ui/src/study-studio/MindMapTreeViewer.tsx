import {
	applyMindMapNodeMoves,
	clearAllMindMapPositions,
	collectAllMindMapBranchIds,
	compileMindMapOps,
	encodeMindMapExportPayload,
	hasAnyManualMindMapPosition,
	layoutMindMapTree,
	type LinkPreviewMetadata,
	type MindMapCrossLink,
	type MindMapInspectorViewMode,
	type MindMapNode,
	type MindMapNodeCategory,
	MindMapViewerEvents,
	MindMapViewerMachine,
	resolveMindMapNodePath,
	type StudyStudioSurface,
	validateMindMapCrossLink
} from "@ahademy/domain"
import { RegistryContext, useAtomSet } from "@effect/atom-react"
import type { Machine } from "@typeonce/effect-machine"
import { createMachineContext, useMachineResult } from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { Effect } from "effect"
import { AsyncResult } from "effect/reactivity"
import {
	CornerDownRight,
	Download,
	Maximize2,
	Minimize2,
	Pencil,
	Plus,
	Redo2,
	Trash2,
	Undo2,
	Upload
} from "lucide-react"
import {
	type ChangeEvent,
	type KeyboardEvent,
	type ReactNode,
	type RefObject,
	useContext,
	useLayoutEffect,
	useMemo,
	useRef
} from "react"
import { Button } from "../components/button"
import { ButtonGroup } from "../components/button-group"
import { NodeFlowCanvas, type NodeFlowCanvasCopy } from "../components/node-flow-canvas"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../components/resizable"
import type { StemEditorBlockCopy } from "../stem/StemEditorBlockLayer"
import { useMediaQuery } from "../lib/use-media-query"
import { MIND_MAP_COPY, type MindMapCopy, MindMapInspector } from "./MindMapInspector"

export function formatReadableMathLabel(raw: string): string {
	let text = raw.replace(/\$/g, "")
	text = text.replace(/\\text\{([^}]*)\}/g, "$1")
	for (let pass = 0; pass < 3; pass += 1) {
		text = text.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)")
		text = text.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)")
	}
	text = text
		.replace(/\\rightleftharpoons/g, "⇌")
		.replace(/\\leftrightarrow/g, "↔")
		.replace(/\\Rightarrow/g, "⇒")
		.replace(/\\rightarrow|\\to\b/g, "→")
		.replace(/\\times/g, "×")
		.replace(/\\cdot/g, "·")
		.replace(/\\pm/g, "±")
		.replace(/\\neq/g, "≠")
		.replace(/\\leq|\\le\b/g, "≤")
		.replace(/\\geq|\\ge\b/g, "≥")
		.replace(/\\approx/g, "≈")
		.replace(/\\omega/g, "ω")
		.replace(/\\Omega/g, "Ω")
		.replace(/\\alpha/g, "α")
		.replace(/\\beta/g, "β")
		.replace(/\\gamma/g, "γ")
		.replace(/\\Delta/g, "Δ")
		.replace(/\\delta/g, "δ")
		.replace(/\\pi/g, "π")
		.replace(/\\lambda/g, "λ")
		.replace(/\\mu/g, "μ")
		.replace(/\\varphi|\\phi/g, "φ")
		.replace(/\\theta/g, "θ")
		.replace(/\^\{2\}|\^2\b/g, "²")
		.replace(/\^\{3\}|\^3\b/g, "³")
		.replace(/_\{([^{}]+)\}/g, "_$1")
	return text.replace(/\s+/g, " ").trim()
}

export type MindMapViewerMachineAtom = AtomMachine.MachineAtom<
	Machine.Machine.Snapshot<Machine.Machine.States<typeof MindMapViewerMachine>>,
	Machine.Machine.EventInput<Machine.Machine.InputEvent<typeof MindMapViewerMachine>>,
	| Machine.ActionError<never>
	| Machine.InfiniteTransitionError
	| Machine.MachineSchemaDecodeError
	| Machine.StoppedError,
	never,
	| Machine.ActionError<never>
	| Machine.InfiniteTransitionError
	| Machine.MachineSchemaDecodeError
	| Machine.StartupError
	| Machine.StoppedError,
	never
>

const createMindMapViewerMachineAtom = (input: MindMapNode): MindMapViewerMachineAtom =>
	AtomMachine.make(MindMapViewerMachine, input)

export interface MindMapTreeViewerProps {
	readonly resetKey: string
	readonly root: MindMapNode
	readonly machineAtom?: MindMapViewerMachineAtom | undefined
	readonly locale?: "vi" | "en" | undefined
	readonly surface?: StudyStudioSurface | undefined
	readonly canvasHeaderSlot?: ReactNode | undefined
	readonly inspectorFooter?: ReactNode | undefined
	readonly editorBlockCopy?: Partial<StemEditorBlockCopy> | undefined
	readonly onUnfurlLinkPreview?: ((url: string) => Promise<LinkPreviewMetadata | null>) | undefined
	readonly onSelectNodeForAi?:
		| ((payload: { readonly node: MindMapNode; readonly breadcrumb: string }) => void)
		| undefined
	readonly onExportJson?: (() => void) | undefined
	readonly onImportJsonText?: ((rawJson: string) => void) | undefined
	readonly onRootChange?: ((nextRoot: MindMapNode) => void) | undefined
}

const MindMapMachineContext = createMachineContext(({ input }: { readonly input: MindMapNode }) =>
	createMindMapViewerMachineAtom(input)
)

const DEFAULT_EXPANDED_IDS: ReadonlyArray<string> = ["0", "0.0", "0.1"]

const MIND_MAP_VIEWER_ARIA_LABEL = {
	vi: "Trình xem sơ đồ tư duy",
	en: "Mind map tree viewer"
} as const

interface MindMapTreeViewerInnerProps {
	readonly docScopeKey: string
	readonly root: MindMapNode
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly canvasHeaderSlot?: ReactNode | undefined
	readonly inspectorFooter?: ReactNode | undefined
	readonly editorBlockCopy?: Partial<StemEditorBlockCopy> | undefined
	readonly onUnfurlLinkPreview?: ((url: string) => Promise<LinkPreviewMetadata | null>) | undefined
	readonly onSelectNodeForAi?:
		| ((payload: { readonly node: MindMapNode; readonly breadcrumb: string }) => void)
		| undefined
	readonly onExportJson?: (() => void) | undefined
	readonly onImportJsonText?: ((rawJson: string) => void) | undefined
	readonly onRootChange?: ((nextRoot: MindMapNode) => void) | undefined
}

interface PendingNodePatch {
	readonly nodeId: string
	readonly label?: string | undefined
	readonly detailMarkdown?: string | undefined
	readonly category?: MindMapNodeCategory | undefined
}

export interface MindMapShortcutTargetLike {
	readonly tagName?: string
	readonly isContentEditable?: boolean
	readonly dataset?: Readonly<Record<string, string | undefined>>
	readonly closest?: (selector: string) => {
		readonly dataset?: Readonly<Record<string, string | undefined>>
	} | null
}

const CROSS_LINK_ALLOWED_SHORTCUT_KEYS = new Set(["delete", "backspace", "z", "y"])

export function shouldSkipMindMapShortcut(
	target: EventTarget | MindMapShortcutTargetLike | null,
	key?: string
): boolean {
	if (target === null || typeof target !== "object") {
		return false
	}
	const element = target as MindMapShortcutTargetLike
	const tag = (element.tagName ?? "").toUpperCase()
	if (
		tag === "INPUT" ||
		tag === "TEXTAREA" ||
		tag === "SELECT" ||
		element.isContentEditable === true
	) {
		return true
	}
	const interactive =
		typeof element.closest === "function"
			? element.closest(
					'button, a, [role="button"], [role="tab"], [role="menuitem"], input, textarea, select, [contenteditable="true"]'
				)
			: null
	if (interactive !== null) {
		if (interactive.dataset?.["mindMapNodeCard"] === "true") {
			return false
		}
		const slot = interactive.dataset?.["slot"]
		if (slot === "mind-map-cross-link-hit" || slot === "mind-map-cross-link-label") {
			if (key !== undefined) {
				return !CROSS_LINK_ALLOWED_SHORTCUT_KEYS.has(key.toLowerCase())
			}
			return slot === "mind-map-cross-link-label"
		}
		return true
	}
	return false
}

interface PendingCrossLinkPatch {
	readonly linkId: string
	readonly label: string
}

function MindMapControlsBar({
	copy,
	surface,
	hasHeaderSlot,
	allOpen,
	canDeleteSelected,
	canUndo,
	canRedo,
	hasImportHandler,
	onAddChild,
	onAddSibling,
	onEditSelected,
	onDeleteSelected,
	onUndo,
	onRedo,
	onToggleExpandAll,
	onExportJson,
	onRequestImport
}: {
	readonly copy: MindMapCopy
	readonly surface: StudyStudioSurface
	readonly hasHeaderSlot: boolean
	readonly allOpen: boolean
	readonly canDeleteSelected: boolean
	readonly canUndo: boolean
	readonly canRedo: boolean
	readonly hasImportHandler: boolean
	readonly onAddChild: () => void
	readonly onAddSibling: () => void
	readonly onEditSelected: () => void
	readonly onDeleteSelected: () => void
	readonly onUndo: () => void
	readonly onRedo: () => void
	readonly onToggleExpandAll: () => void
	readonly onExportJson: () => void
	readonly onRequestImport: () => void
}) {
	if (surface === "canvas") {
		return (
			<div
				data-flow-interactive="true"
				data-slot="mind-map-canvas-controls"
				onPointerDown={(event) => event.stopPropagation()}
				className={
					hasHeaderSlot
						? "pointer-events-none flex justify-center px-2 sm:px-4"
						: "pointer-events-none flex justify-center px-2 pt-3 sm:px-4"
				}
			>
				<ButtonGroup className="pointer-events-auto max-w-full flex-wrap">
					<Button
						type="button"
						variant="default"
						size="xs"
						className="h-8 px-2 sm:px-2.5"
						data-slot="mind-map-add-child-btn"
						title={copy.addChildShortcut}
						onClick={onAddChild}
					>
						<Plus className="mr-1 size-3.5" aria-hidden="true" />
						{copy.addChildShort}
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8 px-2 sm:px-2.5"
						data-slot="mind-map-add-sibling-btn"
						aria-label={copy.addSibling}
						title={copy.addSibling}
						onClick={onAddSibling}
					>
						<CornerDownRight className="size-3.5" aria-hidden="true" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8 px-2 sm:px-2.5"
						data-slot="mind-map-edit-node-btn"
						aria-label={copy.editNode}
						title={copy.editNode}
						onClick={onEditSelected}
					>
						<Pencil className="size-3.5" aria-hidden="true" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8 px-2 sm:px-2.5"
						data-slot="mind-map-delete-node-btn"
						aria-label={copy.deleteNode}
						title={copy.deleteNode}
						disabled={!canDeleteSelected}
						onClick={onDeleteSelected}
					>
						<Trash2 className="size-3.5" aria-hidden="true" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8 px-2 sm:px-2.5"
						data-slot="mind-map-undo-btn"
						aria-label={copy.undo}
						title={copy.undo}
						disabled={!canUndo}
						onClick={onUndo}
					>
						<Undo2 className="size-3.5" aria-hidden="true" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8 px-2 sm:px-2.5"
						data-slot="mind-map-redo-btn"
						aria-label={copy.redo}
						title={copy.redo}
						disabled={!canRedo}
						onClick={onRedo}
					>
						<Redo2 className="size-3.5" aria-hidden="true" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8 px-2 sm:px-2.5"
						data-slot="mind-map-expand-all"
						aria-label={allOpen ? copy.collapseAll : copy.expandAll}
						title={allOpen ? copy.collapseAll : copy.expandAll}
						onClick={onToggleExpandAll}
					>
						{allOpen ? (
							<Minimize2 className="size-3.5" aria-hidden="true" />
						) : (
							<Maximize2 className="size-3.5" aria-hidden="true" />
						)}
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8 px-2 sm:px-2.5"
						data-slot="mindmap-export-json-btn"
						aria-label={copy.exportJson}
						title={copy.exportJson}
						onClick={onExportJson}
					>
						<Download className="size-3.5" aria-hidden="true" />
					</Button>
					{hasImportHandler ? (
						<Button
							type="button"
							variant="secondary"
							size="xs"
							className="h-8 px-2 sm:px-2.5"
							data-slot="mindmap-import-json-btn"
							aria-label={copy.importJson}
							title={copy.importJson}
							onClick={onRequestImport}
						>
							<Upload className="size-3.5" aria-hidden="true" />
						</Button>
					) : null}
				</ButtonGroup>
			</div>
		)
	}

	return (
		<div className="flex flex-wrap items-center justify-between gap-2">
			<p className="text-xs text-muted-foreground">{copy.hint}</p>
			<div className="flex flex-wrap items-center gap-1.5">
				<Button
					type="button"
					variant="default"
					size="xs"
					data-slot="mind-map-add-child-btn"
					title={copy.addChildShortcut}
					onClick={onAddChild}
				>
					<Plus className="mr-1 size-3.5" aria-hidden="true" />
					{copy.addChildShort}
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					data-slot="mind-map-add-sibling-btn"
					aria-label={copy.addSibling}
					title={copy.addSibling}
					onClick={onAddSibling}
				>
					<CornerDownRight className="size-3.5" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					data-slot="mind-map-edit-node-btn"
					aria-label={copy.editNode}
					title={copy.editNode}
					onClick={onEditSelected}
				>
					<Pencil className="size-3.5" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					data-slot="mind-map-delete-node-btn"
					aria-label={copy.deleteNode}
					title={copy.deleteNode}
					disabled={!canDeleteSelected}
					onClick={onDeleteSelected}
				>
					<Trash2 className="size-3.5" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					data-slot="mind-map-undo-btn"
					aria-label={copy.undo}
					title={copy.undo}
					disabled={!canUndo}
					onClick={onUndo}
				>
					<Undo2 className="size-3.5" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					data-slot="mind-map-redo-btn"
					aria-label={copy.redo}
					title={copy.redo}
					disabled={!canRedo}
					onClick={onRedo}
				>
					<Redo2 className="size-3.5" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					data-slot="mind-map-expand-all"
					onClick={onToggleExpandAll}
				>
					{allOpen ? (
						<>
							<Minimize2 className="mr-1 size-3.5" aria-hidden="true" />
							{copy.collapseAll}
						</>
					) : (
						<>
							<Maximize2 className="mr-1 size-3.5" aria-hidden="true" />
							{copy.expandAll}
						</>
					)}
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					data-slot="mindmap-export-json-btn"
					onClick={onExportJson}
				>
					<Download className="mr-1 size-3.5" aria-hidden="true" />
					{copy.exportJson}
				</Button>
				{hasImportHandler ? (
					<Button
						type="button"
						variant="secondary"
						size="xs"
						data-slot="mindmap-import-json-btn"
						onClick={onRequestImport}
					>
						<Upload className="mr-1 size-3.5" aria-hidden="true" />
						{copy.importJson}
					</Button>
				) : null}
			</div>
		</div>
	)
}

interface MindMapEditingDraftInput {
	readonly nodeId: string
	readonly label: string
	readonly detailMarkdown: string
	readonly category: MindMapNodeCategory
}

type MindMapMachineSend = (
	event: Machine.Machine.EventInput<Machine.Machine.InputEvent<typeof MindMapViewerMachine>>
) => void

function collectFormattedNodeLabels(rootNode: MindMapNode): ReadonlyMap<string, string> {
	const map = new Map<string, string>()
	const visit = (node: MindMapNode): void => {
		map.set(node.id, formatReadableMathLabel(node.label))
		for (const child of node.children) {
			visit(child)
		}
	}
	visit(rootNode)
	return map
}

function buildMindMapCanvasCopy(copy: MindMapCopy): NodeFlowCanvasCopy {
	return {
		zoomIn: copy.zoomIn,
		zoomOut: copy.zoomOut,
		resetView: copy.resetView,
		fitToScreen: copy.fitToScreen,
		tidyLayout: copy.tidyLayout,
		shortcutHint: copy.shortcutHint,
		nodeRoleDescription: copy.nodeRoleDescription,
		nodeAriaLabel: copy.nodeAriaLabel,
		portInAria: copy.portInAria,
		portOutAria: copy.portOutAria,
		crossLinkAria: copy.crossLinkAria,
		connectMessage: copy.connectMessage,
		expandBranch: copy.expandAll,
		collapseBranch: copy.collapseAll,
		addChild: copy.addChild,
		addChildShortcut: copy.addChildShortcut,
		editNode: copy.editNode,
		deleteNode: copy.deleteNode,
		labelPlaceholder: copy.labelPlaceholder
	}
}

function buildUpdatedNodePatch(
	currentRoot: MindMapNode,
	patch: PendingNodePatch
): {
	readonly nextRoot: MindMapNode
	readonly changed: boolean
	readonly payload: {
		readonly nodeId: string
		readonly label: string
		readonly detailMarkdown: string
		readonly category: MindMapNodeCategory
	}
} | null {
	const trail = resolveMindMapNodePath(currentRoot, patch.nodeId)
	const existing = trail[trail.length - 1]
	if (existing === undefined || existing.id !== patch.nodeId) {
		return null
	}
	const nextLabel = patch.label !== undefined ? patch.label.trim() : existing.label
	if (nextLabel.length === 0) {
		return null
	}
	const nextDetail =
		patch.detailMarkdown !== undefined
			? patch.detailMarkdown.trim()
			: (existing.detailMarkdown ?? "")
	const nextCategory =
		existing.id === currentRoot.id || existing.category === "root"
			? "root"
			: (patch.category ?? existing.category)
	if (
		existing.label === nextLabel &&
		(existing.detailMarkdown ?? "") === nextDetail &&
		existing.category === nextCategory
	) {
		return null
	}
	const preview = compileMindMapOps(currentRoot, [
		{
			op: "update_node",
			nodeId: patch.nodeId,
			label: nextLabel,
			detailMarkdown: nextDetail,
			category: nextCategory
		}
	])
	return {
		nextRoot: preview.nextRoot,
		changed: preview.changed,
		payload: {
			nodeId: patch.nodeId,
			label: nextLabel,
			detailMarkdown: nextDetail,
			category: nextCategory
		}
	}
}

function buildUpdatedCrossLinkPatch(
	currentRoot: MindMapNode,
	patch: PendingCrossLinkPatch
): MindMapNode | null {
	const existingLinks = currentRoot.crossLinks ?? []
	const currentLink = existingLinks.find((link) => link.id === patch.linkId)
	if (currentLink === undefined) {
		return null
	}
	const trimmed = patch.label.trim()
	if ((currentLink.label ?? "") === trimmed) {
		return null
	}
	const nextLinks = existingLinks.map((link) =>
		link.id === patch.linkId
			? {
					id: link.id,
					fromNodeId: link.fromNodeId,
					toNodeId: link.toNodeId,
					...(trimmed.length > 0 ? { label: trimmed } : {})
				}
			: link
	)
	return {
		...currentRoot,
		crossLinks: nextLinks
	}
}

function syncMindMapInspectorInputs(
	tree: MindMapNode,
	selectedNodeId: string,
	selectedCrossLinkId: string | null,
	inspectorTitleInputRef: RefObject<HTMLInputElement | null>,
	crossLinkLabelInputRef: RefObject<HTMLInputElement | null>
): void {
	if (inspectorTitleInputRef.current !== null) {
		const restoredTrail = resolveMindMapNodePath(tree, selectedNodeId)
		const restoredNode = restoredTrail[restoredTrail.length - 1] ?? tree
		inspectorTitleInputRef.current.value = restoredNode.label
	}
	if (crossLinkLabelInputRef.current !== null && selectedCrossLinkId !== null) {
		const restoredLink = (tree.crossLinks ?? []).find((link) => link.id === selectedCrossLinkId)
		if (restoredLink !== undefined) {
			crossLinkLabelInputRef.current.value = restoredLink.label ?? ""
		}
	}
}

const MAX_MIND_MAP_IMPORT_BYTES = 2 * 1024 * 1024

function exportMindMapJsonFile(liveRoot: MindMapNode, onExportJson?: () => void): void {
	if (onExportJson !== undefined) {
		onExportJson()
		return
	}
	if (typeof document === "undefined" || typeof URL === "undefined") {
		return
	}
	const payload = encodeMindMapExportPayload({
		root: liveRoot,
		title: liveRoot.label
	})
	const blob = new Blob([payload], { type: "application/json" })
	const url = URL.createObjectURL(blob)
	const anchor = document.createElement("a")
	anchor.href = url
	anchor.download = "mindmap.ahademy.json"
	anchor.click()
	setTimeout(() => {
		URL.revokeObjectURL(url)
	}, 1000)
}

function handleMindMapImportChange(
	event: ChangeEvent<HTMLInputElement>,
	importAbortRef: RefObject<AbortController | null>,
	onImportJsonText: ((rawJson: string) => void) | undefined,
	onBeforeImport: () => void
): void {
	const file = event.target.files?.[0]
	event.target.value = ""
	if (file === undefined || onImportJsonText === undefined) {
		return
	}
	importAbortRef.current?.abort()
	if (file.size > MAX_MIND_MAP_IMPORT_BYTES) {
		importAbortRef.current = null
		return
	}
	const controller = new AbortController()
	importAbortRef.current = controller
	void Effect.runPromiseExit(
		Effect.tryPromise(() => file.text()).pipe(
			Effect.flatMap((rawJson) => {
				if (controller.signal.aborted) {
					return Effect.void
				}
				if (new TextEncoder().encode(rawJson).byteLength > MAX_MIND_MAP_IMPORT_BYTES) {
					return Effect.fail(new Error("Mind map import file exceeds 2MB size limit"))
				}
				return Effect.try({
					try: () => {
						onBeforeImport()
						onImportJsonText(rawJson)
					},
					catch: (cause) => cause
				})
			})
		),
		{ signal: controller.signal }
	).then(
		() => undefined,
		() => undefined
	)
}

function handleMindMapShortcutKeyDown(
	event: KeyboardEvent<HTMLDivElement>,
	actions: {
		readonly selectedCrossLink: MindMapCrossLink | null
		readonly canDeleteSelected: boolean
		readonly onUndo: () => void
		readonly onRedo: () => void
		readonly onAddChild: () => void
		readonly onAddSibling: () => void
		readonly onStartEdit: () => void
		readonly onDeleteCrossLink: (linkId: string) => void
		readonly onDeleteBlock: () => void
	}
): void {
	if (shouldSkipMindMapShortcut(event.target, event.key)) {
		return
	}
	const lowerKey = event.key.toLowerCase()
	if ((event.metaKey || event.ctrlKey) && lowerKey === "z") {
		event.preventDefault()
		if (event.shiftKey) {
			actions.onRedo()
		} else {
			actions.onUndo()
		}
		return
	}
	if ((event.metaKey || event.ctrlKey) && lowerKey === "y") {
		event.preventDefault()
		actions.onRedo()
		return
	}
	if (event.key === "Tab") {
		event.preventDefault()
		actions.onAddChild()
		return
	}
	if (event.key === "Enter") {
		event.preventDefault()
		actions.onAddSibling()
		return
	}
	if (event.key === "F2") {
		event.preventDefault()
		actions.onStartEdit()
		return
	}
	if (event.key === "Delete" || event.key === "Backspace") {
		if (actions.selectedCrossLink !== null) {
			event.preventDefault()
			actions.onDeleteCrossLink(actions.selectedCrossLink.id)
			return
		}
		if (actions.canDeleteSelected) {
			event.preventDefault()
			actions.onDeleteBlock()
		}
	}
}

function useMindMapPendingPatches({
	liveRootRef,
	onRootChangeRef,
	inspectorTitleInputRef,
	send
}: {
	readonly liveRootRef: RefObject<MindMapNode>
	readonly onRootChangeRef: RefObject<((nextRoot: MindMapNode) => void) | undefined>
	readonly inspectorTitleInputRef: RefObject<HTMLInputElement | null>
	readonly send: MindMapMachineSend
}) {
	const pendingPatchRef = useRef<PendingNodePatch | null>(null)
	const pendingCrossLinkPatchRef = useRef<PendingCrossLinkPatch | null>(null)
	const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	const cancelAutosaveTimer = () => {
		if (autosaveTimerRef.current !== null) {
			clearTimeout(autosaveTimerRef.current)
			autosaveTimerRef.current = null
		}
	}

	const clearAllPendingPatches = () => {
		cancelAutosaveTimer()
		pendingPatchRef.current = null
		pendingCrossLinkPatchRef.current = null
	}

	const applyNodePatch = (patch: PendingNodePatch): boolean => {
		const update = buildUpdatedNodePatch(liveRootRef.current, patch)
		if (update === null) {
			if (
				patch.label !== undefined &&
				inspectorTitleInputRef.current !== null &&
				(globalThis.document === undefined ||
					globalThis.document.activeElement !== inspectorTitleInputRef.current)
			) {
				const trail = resolveMindMapNodePath(liveRootRef.current, patch.nodeId)
				const existing = trail[trail.length - 1]
				if (existing !== undefined && existing.id === patch.nodeId) {
					inspectorTitleInputRef.current.value = existing.label
				}
			}
			return false
		}
		send(MindMapViewerEvents.PatchNodeContent(update.payload))
		if (update.changed) {
			liveRootRef.current = update.nextRoot
			onRootChangeRef.current?.(update.nextRoot)
		}
		return update.changed
	}

	const applyCrossLinkPatch = (patch: PendingCrossLinkPatch): boolean => {
		const nextRoot = buildUpdatedCrossLinkPatch(liveRootRef.current, patch)
		if (nextRoot === null) {
			return false
		}
		send(
			MindMapViewerEvents.UpdateCrossLinkLabel({
				linkId: patch.linkId,
				label: patch.label
			})
		)
		liveRootRef.current = nextRoot
		onRootChangeRef.current?.(nextRoot)
		return true
	}

	const flushPendingPatch = (): boolean => {
		cancelAutosaveTimer()
		const pendingNode = pendingPatchRef.current
		pendingPatchRef.current = null
		const pendingCrossLink = pendingCrossLinkPatchRef.current
		pendingCrossLinkPatchRef.current = null
		let didChange = false
		if (pendingNode !== null) {
			didChange = applyNodePatch(pendingNode) || didChange
		}
		if (pendingCrossLink !== null) {
			didChange = applyCrossLinkPatch(pendingCrossLink) || didChange
		}
		return didChange
	}

	const scheduleNodePatch = (patch: PendingNodePatch) => {
		if (pendingCrossLinkPatchRef.current !== null) {
			flushPendingPatch()
		}
		const current = pendingPatchRef.current
		if (current !== null && current.nodeId !== patch.nodeId) {
			flushPendingPatch()
		}
		const base = pendingPatchRef.current
		pendingPatchRef.current = {
			nodeId: patch.nodeId,
			label: patch.label ?? base?.label,
			detailMarkdown: patch.detailMarkdown ?? base?.detailMarkdown,
			category: patch.category ?? base?.category
		}
		cancelAutosaveTimer()
		autosaveTimerRef.current = setTimeout(() => {
			autosaveTimerRef.current = null
			flushPendingPatch()
		}, 350)
	}

	const scheduleCrossLinkLabelPatch = (linkId: string, label: string) => {
		if (
			pendingPatchRef.current !== null ||
			(pendingCrossLinkPatchRef.current !== null &&
				pendingCrossLinkPatchRef.current.linkId !== linkId)
		) {
			flushPendingPatch()
		}
		pendingCrossLinkPatchRef.current = { linkId, label }
		cancelAutosaveTimer()
		autosaveTimerRef.current = setTimeout(() => {
			autosaveTimerRef.current = null
			flushPendingPatch()
		}, 350)
	}

	return {
		applyNodePatch,
		flushPendingPatch,
		scheduleNodePatch,
		scheduleCrossLinkLabelPatch,
		clearAllPendingPatches
	}
}

function useMindMapTreeMutations({
	liveRootRef,
	onRootChangeRef,
	send,
	activeNodeId,
	defaultBlockLabel,
	editingDraft,
	inspectorTitleInputRef,
	flushPendingPatch,
	applyNodePatch
}: {
	readonly liveRootRef: RefObject<MindMapNode>
	readonly onRootChangeRef: RefObject<((nextRoot: MindMapNode) => void) | undefined>
	readonly send: MindMapMachineSend
	readonly activeNodeId: string
	readonly defaultBlockLabel: string
	readonly editingDraft: MindMapEditingDraftInput | null
	readonly inspectorTitleInputRef: RefObject<HTMLInputElement | null>
	readonly flushPendingPatch: () => boolean
	readonly applyNodePatch: (patch: PendingNodePatch) => boolean
}) {
	const commitPreview = (changed: boolean, nextRoot: MindMapNode) => {
		if (changed) {
			liveRootRef.current = nextRoot
			onRootChangeRef.current?.(nextRoot)
		}
	}

	const handleSelectCategory = (nodeId: string, category: MindMapNodeCategory) => {
		flushPendingPatch()
		applyNodePatch({ nodeId, category })
	}

	const handleSetViewMode = (mode: MindMapInspectorViewMode) => {
		flushPendingPatch()
		send(MindMapViewerEvents.SetInspectorViewMode({ mode }))
	}

	const handleAddChildBlock = (parentId = activeNodeId) => {
		flushPendingPatch()
		const category: MindMapNodeCategory = "step"
		const preview = compileMindMapOps(liveRootRef.current, [
			{ op: "add_branch", parentId, label: defaultBlockLabel, category }
		])
		send(
			MindMapViewerEvents.AddChildBlock({
				parentId,
				defaultLabel: defaultBlockLabel,
				category,
				startEditing: true
			})
		)
		commitPreview(preview.changed, preview.nextRoot)
	}

	const handleAddSiblingBlock = (nodeId = activeNodeId) => {
		flushPendingPatch()
		const currentRoot = liveRootRef.current
		const trail = resolveMindMapNodePath(currentRoot, nodeId)
		const parentNode = trail.length >= 2 ? trail[trail.length - 2] : currentRoot
		const targetParentId = parentNode?.id ?? currentRoot.id
		const currentNode = trail[trail.length - 1]
		const inferredCategory: MindMapNodeCategory =
			currentNode !== undefined && currentNode.category !== "root" ? currentNode.category : "step"
		const preview = compileMindMapOps(currentRoot, [
			{
				op: "add_branch",
				parentId: targetParentId,
				label: defaultBlockLabel,
				category: inferredCategory
			}
		])
		send(
			MindMapViewerEvents.AddSiblingBlock({
				nodeId,
				defaultLabel: defaultBlockLabel,
				category: inferredCategory,
				startEditing: true
			})
		)
		commitPreview(preview.changed, preview.nextRoot)
	}

	const handleStartEditNode = (nodeId = activeNodeId) => {
		flushPendingPatch()
		send(MindMapViewerEvents.StartEditingNode({ nodeId }))
	}

	const handleCommitEditingDraft = () => {
		if (editingDraft === null) {
			return
		}
		const trimmedLabel = editingDraft.label.trim()
		if (trimmedLabel.length === 0) {
			send(MindMapViewerEvents.CancelEditingDraft())
			return
		}
		const preview = compileMindMapOps(liveRootRef.current, [
			{
				op: "update_node",
				nodeId: editingDraft.nodeId,
				label: trimmedLabel,
				detailMarkdown: editingDraft.detailMarkdown.trim(),
				category: editingDraft.category
			}
		])
		send(MindMapViewerEvents.CommitEditingDraft())
		if (editingDraft.nodeId === activeNodeId && inspectorTitleInputRef.current !== null) {
			inspectorTitleInputRef.current.value = trimmedLabel
		}
		commitPreview(preview.changed, preview.nextRoot)
	}

	const handleCommitAndAddChild = (parentId: string) => {
		if (editingDraft === null) {
			handleAddChildBlock(parentId)
			return
		}
		const trimmedLabel = editingDraft.label.trim()
		const addOp = {
			op: "add_branch" as const,
			parentId,
			label: defaultBlockLabel,
			category: "step" as const
		}
		const ops =
			trimmedLabel.length > 0
				? ([
						{
							op: "update_node" as const,
							nodeId: editingDraft.nodeId,
							label: trimmedLabel,
							detailMarkdown: editingDraft.detailMarkdown.trim(),
							category: editingDraft.category
						},
						addOp
					] as const)
				: ([addOp] as const)
		const preview = compileMindMapOps(liveRootRef.current, ops)
		send(
			trimmedLabel.length > 0
				? MindMapViewerEvents.CommitEditingDraft()
				: MindMapViewerEvents.CancelEditingDraft()
		)
		send(
			MindMapViewerEvents.AddChildBlock({
				parentId,
				defaultLabel: defaultBlockLabel,
				category: "step",
				startEditing: true
			})
		)
		commitPreview(preview.changed, preview.nextRoot)
	}

	const handleDeleteBlock = (nodeId = activeNodeId) => {
		flushPendingPatch()
		if (nodeId === liveRootRef.current.id) {
			return
		}
		const preview = compileMindMapOps(liveRootRef.current, [{ op: "delete_node", nodeId }])
		send(MindMapViewerEvents.DeleteSelectedBlock({ nodeId }))
		commitPreview(preview.changed, preview.nextRoot)
	}

	const handleMoveNodes = (
		moves: ReadonlyArray<{
			readonly nodeId: string
			readonly x: number
			readonly y: number
		}>
	) => {
		flushPendingPatch()
		if (moves.length === 0) {
			return
		}
		const { nextRoot, changed } = applyMindMapNodeMoves(liveRootRef.current, moves)
		send(MindMapViewerEvents.MoveNodes({ moves: [...moves] }))
		commitPreview(changed, nextRoot)
	}

	const handleTidyLayout = () => {
		flushPendingPatch()
		const tidied = clearAllMindMapPositions(liveRootRef.current)
		send(MindMapViewerEvents.TidyLayout())
		commitPreview(tidied !== liveRootRef.current, tidied)
	}

	const handleAddCrossLink = (fromNodeId: string, toNodeId: string) => {
		flushPendingPatch()
		const validation = validateMindMapCrossLink(liveRootRef.current, fromNodeId, toNodeId)
		if (!validation.valid) {
			return
		}
		const nextRoot: MindMapNode = {
			...liveRootRef.current,
			crossLinks: [
				...(liveRootRef.current.crossLinks ?? []),
				{ id: validation.linkId, fromNodeId, toNodeId }
			]
		}
		send(MindMapViewerEvents.AddCrossLink({ fromNodeId, toNodeId }))
		commitPreview(true, nextRoot)
	}

	const handleDeleteCrossLink = (linkId: string) => {
		flushPendingPatch()
		const existingLinks = liveRootRef.current.crossLinks ?? []
		const nextLinks = existingLinks.filter((link) => link.id !== linkId)
		if (nextLinks.length === existingLinks.length) {
			return
		}
		const { crossLinks: _prev, ...rest } = liveRootRef.current
		const nextRoot: MindMapNode = {
			...rest,
			...(nextLinks.length > 0 ? { crossLinks: nextLinks } : {})
		}
		send(MindMapViewerEvents.DeleteCrossLink({ linkId }))
		commitPreview(true, nextRoot)
	}

	return {
		handleSelectCategory,
		handleSetViewMode,
		handleAddChildBlock,
		handleAddSiblingBlock,
		handleStartEditNode,
		handleCommitEditingDraft,
		handleCommitAndAddChild,
		handleDeleteBlock,
		handleMoveNodes,
		handleTidyLayout,
		handleAddCrossLink,
		handleDeleteCrossLink
	}
}

function MindMapViewerLayout({
	isCanvas,
	isNarrowViewport,
	controlsBar,
	flowCanvas,
	inspector
}: {
	readonly isCanvas: boolean
	readonly isNarrowViewport: boolean
	readonly controlsBar: ReactNode
	readonly flowCanvas: ReactNode
	readonly inspector: ReactNode
}) {
	if (!isCanvas) {
		return (
			<>
				{controlsBar}
				{flowCanvas}
				{inspector}
			</>
		)
	}

	return (
		<ResizablePanelGroup
			orientation={isNarrowViewport ? "vertical" : "horizontal"}
			data-slot="mind-map-resizable-layout"
			className="h-full w-full flex-1 overflow-hidden"
		>
			<ResizablePanel defaultSize="68%" minSize="45%" className="h-full min-h-0 min-w-0">
				<div data-slot="mind-map-canvas-pane" className="relative h-full w-full overflow-hidden">
					{flowCanvas}
				</div>
			</ResizablePanel>

			<ResizableHandle withHandle />

			<ResizablePanel
				defaultSize="32%"
				minSize="24%"
				maxSize="55%"
				className="h-full min-h-0 min-w-0"
			>
				{inspector}
			</ResizablePanel>
		</ResizablePanelGroup>
	)
}

function resolveDefaultExpandedIds(liveRoot: MindMapNode): ReadonlyArray<string> {
	return liveRoot.id === "0"
		? DEFAULT_EXPANDED_IDS
		: [liveRoot.id, ...liveRoot.children.slice(0, 2).map((c) => c.id)]
}

function findSelectedCrossLink(
	crossLinks: ReadonlyArray<MindMapCrossLink> | undefined,
	selectedCrossLinkId: string | null
): MindMapCrossLink | null {
	if (selectedCrossLinkId === null) {
		return null
	}
	return (crossLinks ?? []).find((link) => link.id === selectedCrossLinkId) ?? null
}

function formatMindMapBreadcrumb(
	selectedTrail: ReadonlyArray<MindMapNode>,
	formattedNodeLabels: ReadonlyMap<string, string>
): string {
	return selectedTrail
		.map((n) => formattedNodeLabels.get(n.id) ?? formatReadableMathLabel(n.label))
		.join(" › ")
}

function useMindMapTreeHistory({
	machine,
	send,
	liveRootRef,
	onRootChangeRef,
	past,
	future,
	selectedNodeId,
	selectedCrossLinkId,
	inspectorTitleInputRef,
	crossLinkLabelInputRef,
	flushPendingPatch
}: {
	readonly machine: MindMapViewerMachineAtom
	readonly send: MindMapMachineSend
	readonly liveRootRef: RefObject<MindMapNode>
	readonly onRootChangeRef: RefObject<((nextRoot: MindMapNode) => void) | undefined>
	readonly past: ReadonlyArray<MindMapNode>
	readonly future: ReadonlyArray<MindMapNode>
	readonly selectedNodeId: string
	readonly selectedCrossLinkId: string | null
	readonly inspectorTitleInputRef: RefObject<HTMLInputElement | null>
	readonly crossLinkLabelInputRef: RefObject<HTMLInputElement | null>
	readonly flushPendingPatch: () => boolean
}) {
	const registry = useContext(RegistryContext)

	const applyRestoredRoot = (fallback: MindMapNode) => {
		const postResult = registry.get(machine.result)
		const nextRoot = AsyncResult.isSuccess(postResult) ? postResult.value.value.rootNode : fallback
		liveRootRef.current = nextRoot
		syncMindMapInspectorInputs(
			nextRoot,
			selectedNodeId,
			selectedCrossLinkId,
			inspectorTitleInputRef,
			crossLinkLabelInputRef
		)
		onRootChangeRef.current?.(nextRoot)
	}

	const handleUndo = () => {
		const preFlushRoot = liveRootRef.current
		const didFlush = flushPendingPatch()
		const currentSnapshot = registry.get(machine.result)
		const currentPast = AsyncResult.isSuccess(currentSnapshot)
			? currentSnapshot.value.value.past
			: past
		const previous = didFlush ? preFlushRoot : currentPast[currentPast.length - 1]
		if (previous === undefined) {
			return
		}
		send(MindMapViewerEvents.UndoTree())
		applyRestoredRoot(previous)
	}

	const handleRedo = () => {
		if (flushPendingPatch()) {
			return
		}
		const currentSnapshot = registry.get(machine.result)
		const currentFuture = AsyncResult.isSuccess(currentSnapshot)
			? currentSnapshot.value.value.future
			: future
		const next = currentFuture[0]
		if (next === undefined) {
			return
		}
		send(MindMapViewerEvents.RedoTree())
		applyRestoredRoot(next)
	}

	return { handleUndo, handleRedo }
}

function MindMapViewerWorkspace({
	docScopeKey,
	locale,
	surface,
	isCanvas,
	isNarrowViewport,
	copy,
	canvasCopy,
	canvasHeaderSlot,
	inspectorFooter,
	editorBlockCopy,
	onUnfurlLinkPreview,
	liveRoot,
	layout,
	allBranchIds,
	expandedIds,
	allOpen,
	selectedNodeId,
	selectedCrossLinkId,
	selectedCrossLink,
	activeNode,
	canDeleteSelected,
	canUndo,
	canRedo,
	editingDraft,
	inspectorViewMode,
	hasManualPositions,
	formattedNodeLabels,
	breadcrumb,
	hasImportHandler,
	inspectorTitleInputRef,
	crossLinkLabelInputRef,
	importInputRef,
	liveRootRef,
	onExportJson,
	onSelectNodeForAi,
	send,
	patches,
	mutations,
	history
}: {
	readonly docScopeKey: string
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly isCanvas: boolean
	readonly isNarrowViewport: boolean
	readonly copy: MindMapCopy
	readonly canvasCopy: NodeFlowCanvasCopy
	readonly canvasHeaderSlot?: ReactNode | undefined
	readonly inspectorFooter?: ReactNode | undefined
	readonly editorBlockCopy?: Partial<StemEditorBlockCopy> | undefined
	readonly onUnfurlLinkPreview?: ((url: string) => Promise<LinkPreviewMetadata | null>) | undefined
	readonly liveRoot: MindMapNode
	readonly layout: ReturnType<typeof layoutMindMapTree>
	readonly allBranchIds: ReadonlyArray<string>
	readonly expandedIds: ReadonlySet<string>
	readonly allOpen: boolean
	readonly selectedNodeId: string
	readonly selectedCrossLinkId: string | null
	readonly selectedCrossLink: MindMapCrossLink | null
	readonly activeNode: MindMapNode
	readonly canDeleteSelected: boolean
	readonly canUndo: boolean
	readonly canRedo: boolean
	readonly editingDraft: MindMapEditingDraftInput | null
	readonly inspectorViewMode: MindMapInspectorViewMode
	readonly hasManualPositions: boolean
	readonly formattedNodeLabels: ReadonlyMap<string, string>
	readonly breadcrumb: string
	readonly hasImportHandler: boolean
	readonly inspectorTitleInputRef: RefObject<HTMLInputElement | null>
	readonly crossLinkLabelInputRef: RefObject<HTMLInputElement | null>
	readonly importInputRef: RefObject<HTMLInputElement | null>
	readonly liveRootRef: RefObject<MindMapNode>
	readonly onExportJson?: (() => void) | undefined
	readonly onSelectNodeForAi?:
		| ((payload: { readonly node: MindMapNode; readonly breadcrumb: string }) => void)
		| undefined
	readonly send: MindMapMachineSend
	readonly patches: ReturnType<typeof useMindMapPendingPatches>
	readonly mutations: ReturnType<typeof useMindMapTreeMutations>
	readonly history: ReturnType<typeof useMindMapTreeHistory>
}) {
	const controlsBar = (
		<MindMapControlsBar
			copy={copy}
			surface={surface}
			hasHeaderSlot={canvasHeaderSlot !== undefined}
			allOpen={allOpen}
			canDeleteSelected={canDeleteSelected}
			canUndo={canUndo}
			canRedo={canRedo}
			hasImportHandler={hasImportHandler}
			onAddChild={() => mutations.handleAddChildBlock()}
			onAddSibling={() => mutations.handleAddSiblingBlock()}
			onEditSelected={() => mutations.handleStartEditNode()}
			onDeleteSelected={() =>
				selectedCrossLink !== null
					? mutations.handleDeleteCrossLink(selectedCrossLink.id)
					: mutations.handleDeleteBlock()
			}
			onUndo={history.handleUndo}
			onRedo={history.handleRedo}
			onToggleExpandAll={() =>
				send(
					allOpen
						? MindMapViewerEvents.CollapseAll()
						: MindMapViewerEvents.ExpandAll({
								allBranchIds: [...allBranchIds]
							})
				)
			}
			onExportJson={() => {
				patches.flushPendingPatch()
				exportMindMapJsonFile(liveRootRef.current, onExportJson)
			}}
			onRequestImport={() => importInputRef.current?.click()}
		/>
	)

	const flowCanvas = (
		<NodeFlowCanvas
			root={liveRoot}
			layout={layout}
			expandedIds={expandedIds}
			selectedNodeId={selectedNodeId}
			selectedCrossLinkId={selectedCrossLinkId}
			editingDraft={editingDraft}
			surface={surface}
			hasManualPositions={hasManualPositions}
			formattedLabels={formattedNodeLabels}
			copy={canvasCopy}
			topOverlay={
				isCanvas ? (
					<div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-1.5">
						{canvasHeaderSlot !== undefined ? (
							<div className="pointer-events-none w-full">{canvasHeaderSlot}</div>
						) : null}
						{controlsBar}
					</div>
				) : undefined
			}
			onSelectNode={(nodeId) => {
				patches.flushPendingPatch()
				send(MindMapViewerEvents.SelectNode({ nodeId }))
			}}
			onSelectCrossLink={(linkId) => {
				patches.flushPendingPatch()
				send(MindMapViewerEvents.SelectCrossLink({ linkId }))
			}}
			onToggleBranch={(nodeId) => send(MindMapViewerEvents.ToggleBranch({ nodeId }))}
			onMoveNodes={mutations.handleMoveNodes}
			onTidyLayout={mutations.handleTidyLayout}
			onAddCrossLink={mutations.handleAddCrossLink}
			onStartEditNode={mutations.handleStartEditNode}
			onUpdateEditingDraftLabel={(label) => send(MindMapViewerEvents.UpdateEditingDraft({ label }))}
			onCommitEditingDraft={mutations.handleCommitEditingDraft}
			onCancelEditingDraft={() => send(MindMapViewerEvents.CancelEditingDraft())}
			onCommitAndAddChild={mutations.handleCommitAndAddChild}
			onAddChildBlock={mutations.handleAddChildBlock}
			onDeleteNode={mutations.handleDeleteBlock}
		/>
	)

	const inspector = (
		<MindMapInspector
			copy={copy}
			locale={locale}
			surface={surface}
			docScopeKey={docScopeKey}
			activeNode={activeNode}
			rootNodeId={liveRoot.id}
			selectedCrossLink={selectedCrossLink}
			formattedLabels={formattedNodeLabels}
			breadcrumb={breadcrumb}
			inspectorViewMode={inspectorViewMode}
			titleInputRef={inspectorTitleInputRef}
			crossLinkLabelInputRef={crossLinkLabelInputRef}
			inspectorFooter={inspectorFooter}
			editorBlockCopy={editorBlockCopy}
			onUnfurlLinkPreview={onUnfurlLinkPreview}
			onPatchTitle={(nodeId, label) => patches.scheduleNodePatch({ nodeId, label })}
			onPatchDetail={(nodeId, detailMarkdown) =>
				patches.scheduleNodePatch({ nodeId, detailMarkdown })
			}
			onSelectCategory={mutations.handleSelectCategory}
			onFlushEdits={patches.flushPendingPatch}
			onSetViewMode={mutations.handleSetViewMode}
			onUpdateCrossLinkLabel={patches.scheduleCrossLinkLabelPatch}
			onDeleteCrossLink={mutations.handleDeleteCrossLink}
			onClearSelectedCrossLink={() => {
				patches.flushPendingPatch()
				send(MindMapViewerEvents.SelectCrossLink({ linkId: null }))
			}}
			onSelectNodeForAi={onSelectNodeForAi}
		/>
	)

	return (
		<MindMapViewerLayout
			isCanvas={isCanvas}
			isNarrowViewport={isNarrowViewport}
			controlsBar={controlsBar}
			flowCanvas={flowCanvas}
			inspector={inspector}
		/>
	)
}

function MindMapTreeViewerBody({
	machine,
	docScopeKey,
	root,
	locale,
	surface,
	canvasHeaderSlot,
	inspectorFooter,
	editorBlockCopy,
	onUnfurlLinkPreview,
	onSelectNodeForAi,
	onExportJson,
	onImportJsonText,
	onRootChange
}: MindMapTreeViewerInnerProps & {
	readonly machine: MindMapViewerMachineAtom
}) {
	const copy = MIND_MAP_COPY[locale]
	const isCanvas = surface === "canvas"
	const isNarrowViewport = useMediaQuery("(max-width: 767px)")
	const importInputRef = useRef<HTMLInputElement | null>(null)
	const importAbortRef = useRef<AbortController | null>(null)
	const inspectorTitleInputRef = useRef<HTMLInputElement | null>(null)
	const crossLinkLabelInputRef = useRef<HTMLInputElement | null>(null)
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult) ? machineResult.value.value : undefined

	const liveRoot = rootSnapshot?.rootNode ?? root
	const allBranchIds = useMemo(() => collectAllMindMapBranchIds(liveRoot), [liveRoot])
	const defaultExpandedIds = useMemo(() => resolveDefaultExpandedIds(liveRoot), [liveRoot])
	const expandedIdsList = rootSnapshot?.expandedIds ?? defaultExpandedIds
	const expandedIds = useMemo(() => new Set(expandedIdsList), [expandedIdsList])
	const selectedNodeId = rootSnapshot?.selectedNodeId ?? liveRoot.id
	const selectedCrossLinkId = rootSnapshot?.selectedCrossLinkId ?? null
	const past = rootSnapshot?.past ?? []
	const future = rootSnapshot?.future ?? []
	const editingDraft = rootSnapshot?.editingDraft ?? null
	const inspectorViewMode: MindMapInspectorViewMode = rootSnapshot?.inspectorViewMode ?? "write"

	const liveRootRef = useRef(liveRoot)
	const onRootChangeRef = useRef(onRootChange)
	useLayoutEffect(() => {
		liveRootRef.current = liveRoot
		onRootChangeRef.current = onRootChange
	}, [liveRoot, onRootChange])

	const layout = useMemo(() => layoutMindMapTree(liveRoot, expandedIds), [liveRoot, expandedIds])
	const hasManualPositions = useMemo(() => hasAnyManualMindMapPosition(liveRoot), [liveRoot])
	const formattedNodeLabels = useMemo(() => collectFormattedNodeLabels(liveRoot), [liveRoot])
	const selectedCrossLink = useMemo(
		() => findSelectedCrossLink(liveRoot.crossLinks, selectedCrossLinkId),
		[liveRoot.crossLinks, selectedCrossLinkId]
	)

	const allOpen = allBranchIds.length > 0 && allBranchIds.every((id) => expandedIds.has(id))
	const selectedTrail = useMemo(
		() => resolveMindMapNodePath(liveRoot, selectedNodeId),
		[liveRoot, selectedNodeId]
	)
	const activeNode = selectedTrail[selectedTrail.length - 1] ?? liveRoot
	const canDeleteSelected = selectedCrossLink !== null || activeNode.id !== liveRoot.id
	const breadcrumb = useMemo(
		() => formatMindMapBreadcrumb(selectedTrail, formattedNodeLabels),
		[selectedTrail, formattedNodeLabels]
	)

	const patches = useMindMapPendingPatches({
		liveRootRef,
		onRootChangeRef,
		inspectorTitleInputRef,
		send
	})
	const mutations = useMindMapTreeMutations({
		liveRootRef,
		onRootChangeRef,
		send,
		activeNodeId: activeNode.id,
		defaultBlockLabel: copy.newBlockDefault,
		editingDraft,
		inspectorTitleInputRef,
		flushPendingPatch: patches.flushPendingPatch,
		applyNodePatch: patches.applyNodePatch
	})
	const history = useMindMapTreeHistory({
		machine,
		send,
		liveRootRef,
		onRootChangeRef,
		past,
		future,
		selectedNodeId,
		selectedCrossLinkId,
		inspectorTitleInputRef,
		crossLinkLabelInputRef,
		flushPendingPatch: patches.flushPendingPatch
	})

	const canvasCopy = useMemo(() => buildMindMapCanvasCopy(copy), [copy])
	const flushAndClearRef = useRef({
		flushPendingPatch: patches.flushPendingPatch,
		clearAllPendingPatches: patches.clearAllPendingPatches
	})
	useLayoutEffect(() => {
		flushAndClearRef.current = {
			flushPendingPatch: patches.flushPendingPatch,
			clearAllPendingPatches: patches.clearAllPendingPatches
		}
	})

	const rootRefCallback = useMemo(
		() => (el: HTMLDivElement | null) => {
			if (el === null) {
				flushAndClearRef.current.flushPendingPatch()
				importAbortRef.current?.abort()
				importAbortRef.current = null
				flushAndClearRef.current.clearAllPendingPatches()
			}
		},
		[]
	)

	return (
		<div
			ref={rootRefCallback}
			role="region"
			aria-label={MIND_MAP_VIEWER_ARIA_LABEL[locale]}
			data-slot="mind-map-tree-viewer"
			data-surface={surface}
			tabIndex={0}
			onKeyDown={(event) =>
				handleMindMapShortcutKeyDown(event, {
					selectedCrossLink,
					canDeleteSelected,
					onUndo: history.handleUndo,
					onRedo: history.handleRedo,
					onAddChild: () => mutations.handleAddChildBlock(),
					onAddSibling: () => mutations.handleAddSiblingBlock(),
					onStartEdit: () => mutations.handleStartEditNode(),
					onDeleteCrossLink: mutations.handleDeleteCrossLink,
					onDeleteBlock: () => mutations.handleDeleteBlock()
				})
			}
			className={
				isCanvas
					? "relative flex h-full w-full flex-col overflow-hidden outline-none lg:flex-row"
					: "flex flex-col gap-3 rounded border-2 border-border bg-card p-4 outline-none"
			}
		>
			<input
				ref={importInputRef}
				type="file"
				accept=".json,application/json"
				data-slot="mindmap-import-file-input"
				className="hidden"
				onChange={(event) =>
					handleMindMapImportChange(
						event,
						importAbortRef,
						onImportJsonText,
						patches.clearAllPendingPatches
					)
				}
			/>

			<MindMapViewerWorkspace
				docScopeKey={docScopeKey}
				locale={locale}
				surface={surface}
				isCanvas={isCanvas}
				isNarrowViewport={isNarrowViewport}
				copy={copy}
				canvasCopy={canvasCopy}
				canvasHeaderSlot={canvasHeaderSlot}
				inspectorFooter={inspectorFooter}
				editorBlockCopy={editorBlockCopy}
				onUnfurlLinkPreview={onUnfurlLinkPreview}
				liveRoot={liveRoot}
				layout={layout}
				allBranchIds={allBranchIds}
				expandedIds={expandedIds}
				allOpen={allOpen}
				selectedNodeId={selectedNodeId}
				selectedCrossLinkId={selectedCrossLinkId}
				selectedCrossLink={selectedCrossLink}
				activeNode={activeNode}
				canDeleteSelected={canDeleteSelected}
				canUndo={past.length > 0}
				canRedo={future.length > 0}
				editingDraft={editingDraft}
				inspectorViewMode={inspectorViewMode}
				hasManualPositions={hasManualPositions}
				formattedNodeLabels={formattedNodeLabels}
				breadcrumb={breadcrumb}
				hasImportHandler={onImportJsonText !== undefined}
				inspectorTitleInputRef={inspectorTitleInputRef}
				crossLinkLabelInputRef={crossLinkLabelInputRef}
				importInputRef={importInputRef}
				liveRootRef={liveRootRef}
				onExportJson={onExportJson}
				onSelectNodeForAi={onSelectNodeForAi}
				send={send}
				patches={patches}
				mutations={mutations}
				history={history}
			/>
		</div>
	)
}

function MindMapTreeViewerContextBridge(props: MindMapTreeViewerInnerProps) {
	const machine = MindMapMachineContext.useMachine()
	return <MindMapTreeViewerBody {...props} machine={machine} />
}

export function MindMapTreeViewer({
	resetKey,
	root,
	machineAtom,
	locale = "vi",
	surface = "embedded",
	canvasHeaderSlot,
	inspectorFooter,
	editorBlockCopy,
	onUnfurlLinkPreview,
	onSelectNodeForAi,
	onExportJson,
	onImportJsonText,
	onRootChange
}: MindMapTreeViewerProps) {
	if (machineAtom !== undefined) {
		return (
			<MindMapTreeViewerBody
				key={resetKey}
				machine={machineAtom}
				docScopeKey={resetKey}
				root={root}
				locale={locale}
				surface={surface}
				canvasHeaderSlot={canvasHeaderSlot}
				inspectorFooter={inspectorFooter}
				editorBlockCopy={editorBlockCopy}
				onUnfurlLinkPreview={onUnfurlLinkPreview}
				onSelectNodeForAi={onSelectNodeForAi}
				onExportJson={onExportJson}
				onImportJsonText={onImportJsonText}
				onRootChange={onRootChange}
			/>
		)
	}
	return (
		<MindMapMachineContext.Provider key={resetKey} input={root}>
			<MindMapTreeViewerContextBridge
				docScopeKey={resetKey}
				root={root}
				locale={locale}
				surface={surface}
				canvasHeaderSlot={canvasHeaderSlot}
				inspectorFooter={inspectorFooter}
				editorBlockCopy={editorBlockCopy}
				onUnfurlLinkPreview={onUnfurlLinkPreview}
				onSelectNodeForAi={onSelectNodeForAi}
				onExportJson={onExportJson}
				onImportJsonText={onImportJsonText}
				onRootChange={onRootChange}
			/>
		</MindMapMachineContext.Provider>
	)
}
