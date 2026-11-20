import {
	collectAllMindMapBranchIds,
	compileMindMapOps,
	encodeMindMapExportPayload,
	layoutMindMapTree,
	MIND_MAP_NODE_HEIGHT,
	MIND_MAP_TOGGLE_SIZE,
	type MindMapNode,
	type MindMapNodeCategory,
	type MindMapNodeEditDraft,
	MindMapViewerEvents,
	MindMapViewerMachine,
	resolveMindMapNodePath,
	type StudyStudioSurface
} from "@ahademy/domain"
import { useAtomSet } from "@effect/atom-react"
import type { Machine } from "@typeonce/effect-machine"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import {
	Check,
	ChevronLeft,
	ChevronRight,
	CornerDownRight,
	Download,
	Maximize2,
	Minimize2,
	Pencil,
	Plus,
	Redo2,
	RotateCcw,
	Sparkles,
	Trash2,
	Undo2,
	Upload,
	X,
	ZoomIn,
	ZoomOut
} from "lucide-react"
import { type ReactNode, useMemo, useRef } from "react"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { ButtonGroup } from "../components/button-group"
import { Input } from "../components/input"
import { Textarea } from "../components/textarea"
import { cn } from "../lib/utils"
import { StemMarkdownRenderer } from "../stem/StemMarkdownRenderer"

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
	Machine.Machine.EventInput<
		Machine.Machine.InputEvent<typeof MindMapViewerMachine>
	>,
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

const createMindMapViewerMachineAtom = (
	input: MindMapNode
): MindMapViewerMachineAtom => AtomMachine.make(MindMapViewerMachine, input)

export interface MindMapTreeViewerProps {
	readonly resetKey: string
	readonly root: MindMapNode
	readonly machineAtom?: MindMapViewerMachineAtom | undefined
	readonly locale?: "vi" | "en" | undefined
	readonly surface?: StudyStudioSurface | undefined
	readonly inspectorFooter?: ReactNode | undefined
	readonly onSelectNodeForAi?:
		| ((payload: {
				readonly node: MindMapNode
				readonly breadcrumb: string
		  }) => void)
		| undefined
	readonly onExportJson?: (() => void) | undefined
	readonly onImportJsonText?: ((rawJson: string) => void) | undefined
	readonly onRootChange?: ((nextRoot: MindMapNode) => void) | undefined
}

const MindMapMachineContext = createMachineContext(
	({ input }: { readonly input: MindMapNode }) =>
		createMindMapViewerMachineAtom(input)
)

const DEPTH_BADGE_CLASSES = [
	"border-primary bg-primary/15 text-foreground font-bold",
	"border-sky-500/50 bg-sky-500/10 text-foreground font-semibold",
	"border-emerald-500/50 bg-emerald-500/10 text-foreground",
	"border-amber-500/50 bg-amber-500/10 text-foreground"
] as const

const DEFAULT_EXPANDED_IDS: ReadonlyArray<string> = ["0", "0.0", "0.1"]

const EDITABLE_NODE_CATEGORIES: ReadonlyArray<
	Exclude<MindMapNodeCategory, "root">
> = ["eli5", "formula", "problem_type", "method", "step"]

const COPY = {
	vi: {
		expandAll: "Mở toàn bộ nhánh",
		collapseAll: "Thu gọn nhánh",
		zoomIn: "Phóng to",
		zoomOut: "Thu nhỏ",
		resetView: "Căn giữa sơ đồ",
		exportJson: "Xuất (.json)",
		importJson: "Nhập",
		askAi: "Hỏi AI về nhánh này",
		addChild: "Thêm khối con",
		addChildShort: "Khối con",
		addChildShortcut: "Thêm khối con (Tab)",
		addSibling: "Thêm khối ngang (Enter)",
		editNode: "Sửa khối (F2)",
		deleteNode: "Xóa khối (Delete)",
		undo: "Hoàn tác (Ctrl/Cmd+Z)",
		redo: "Làm lại (Ctrl/Cmd+Shift+Z)",
		newBlockDefault: "Khối mới",
		labelPlaceholder: "Tên khối / ý chính...",
		detailPlaceholder: "Ghi chú hoặc công thức LaTeX (tùy chọn)...",
		saveEdit: "Lưu",
		cancelEdit: "Hủy",
		emptyDetailHint: "Nhấn đúp vào khối để sửa nhanh hoặc nhấn + để thêm khối con.",
		categories: {
			eli5: "Trực giác",
			formula: "Công thức",
			problem_type: "Dạng bài",
			method: "Phương pháp",
			step: "Bước giải"
		} satisfies Readonly<Record<Exclude<MindMapNodeCategory, "root">, string>>,
		hint: "Nhấn chọn khối để thêm (+ / Tab), sửa (nhấn đúp / F2), xóa (Delete) hoặc hỏi Gia sư AI."
	},
	en: {
		expandAll: "Expand all",
		collapseAll: "Collapse all",
		zoomIn: "Zoom in",
		zoomOut: "Zoom out",
		resetView: "Reset view",
		exportJson: "Export (.json)",
		importJson: "Import",
		askAi: "Ask AI about this branch",
		addChild: "Add child block",
		addChildShort: "Add block",
		addChildShortcut: "Add child block (Tab)",
		addSibling: "Add sibling block (Enter)",
		editNode: "Edit block (F2)",
		deleteNode: "Remove block (Delete)",
		undo: "Undo (Ctrl/Cmd+Z)",
		redo: "Redo (Ctrl/Cmd+Shift+Z)",
		newBlockDefault: "New block",
		labelPlaceholder: "Block title...",
		detailPlaceholder: "Notes or LaTeX formula (optional)...",
		saveEdit: "Save",
		cancelEdit: "Cancel",
		emptyDetailHint: "Double-click any block to rename or press + to add a child block.",
		categories: {
			eli5: "Intuition",
			formula: "Formula",
			problem_type: "Problem type",
			method: "Method",
			step: "Step"
		} satisfies Readonly<Record<Exclude<MindMapNodeCategory, "root">, string>>,
		hint: "Select a block to add (+ / Tab), edit (double-click / F2), remove (Delete), or ask the AI Tutor."
	}
} as const

type MindMapCopy = (typeof COPY)[keyof typeof COPY]

function MindMapControlsBar({
	copy,
	surface,
	allOpen,
	zoom,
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
	onZoomOut,
	onZoomIn,
	onResetView,
	onExportJson,
	onRequestImport
}: {
	readonly copy: MindMapCopy
	readonly surface: StudyStudioSurface
	readonly allOpen: boolean
	readonly zoom: number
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
	readonly onZoomOut: () => void
	readonly onZoomIn: () => void
	readonly onResetView: () => void
	readonly onExportJson: () => void
	readonly onRequestImport: () => void
}) {
	if (surface === "canvas") {
		return (
			<div
				data-slot="mind-map-canvas-controls"
				className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4 xl:pr-[22.5rem]"
			>
				<ButtonGroup className="pointer-events-auto max-w-full flex-wrap">
					<Button
						type="button"
						variant="default"
						size="xs"
						className="h-8"
						data-slot="mind-map-add-child-btn"
						title={copy.addChildShortcut}
						onClick={onAddChild}
					>
						<Plus className="mr-1 size-3.5" />
						{copy.addChildShort}
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8"
						data-slot="mind-map-add-sibling-btn"
						aria-label={copy.addSibling}
						title={copy.addSibling}
						onClick={onAddSibling}
					>
						<CornerDownRight className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8"
						data-slot="mind-map-edit-node-btn"
						aria-label={copy.editNode}
						title={copy.editNode}
						onClick={onEditSelected}
					>
						<Pencil className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8"
						data-slot="mind-map-delete-node-btn"
						aria-label={copy.deleteNode}
						title={copy.deleteNode}
						disabled={!canDeleteSelected}
						onClick={onDeleteSelected}
					>
						<Trash2 className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8"
						data-slot="mind-map-undo-btn"
						aria-label={copy.undo}
						title={copy.undo}
						disabled={!canUndo}
						onClick={onUndo}
					>
						<Undo2 className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8"
						data-slot="mind-map-redo-btn"
						aria-label={copy.redo}
						title={copy.redo}
						disabled={!canRedo}
						onClick={onRedo}
					>
						<Redo2 className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8"
						data-slot="mind-map-expand-all"
						aria-label={allOpen ? copy.collapseAll : copy.expandAll}
						title={allOpen ? copy.collapseAll : copy.expandAll}
						onClick={onToggleExpandAll}
					>
						{allOpen ? (
							<Minimize2 className="size-3.5" />
						) : (
							<Maximize2 className="size-3.5" />
						)}
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8"
						aria-label={copy.zoomOut}
						title={copy.zoomOut}
						onClick={onZoomOut}
					>
						<ZoomOut className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						data-slot="mind-map-zoom-percent"
						aria-label={copy.resetView}
						title={copy.resetView}
						onClick={onResetView}
						className="h-8 min-w-[3.25rem] font-mono tabular-nums"
					>
						{Math.round(zoom * 100)}%
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8"
						aria-label={copy.zoomIn}
						title={copy.zoomIn}
						onClick={onZoomIn}
					>
						<ZoomIn className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-8"
						data-slot="mindmap-export-json-btn"
						aria-label={copy.exportJson}
						title={copy.exportJson}
						onClick={onExportJson}
					>
						<Download className="size-3.5" />
					</Button>
					{hasImportHandler ? (
						<Button
							type="button"
							variant="secondary"
							size="xs"
							className="h-8"
							data-slot="mindmap-import-json-btn"
							aria-label={copy.importJson}
							title={copy.importJson}
							onClick={onRequestImport}
						>
							<Upload className="size-3.5" />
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
					<Plus className="mr-1 size-3.5" />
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
					<CornerDownRight className="size-3.5" />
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
					<Pencil className="size-3.5" />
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
					<Trash2 className="size-3.5" />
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
					<Undo2 className="size-3.5" />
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
					<Redo2 className="size-3.5" />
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
							<Minimize2 className="mr-1 size-3.5" />
							{copy.collapseAll}
						</>
					) : (
						<>
							<Maximize2 className="mr-1 size-3.5" />
							{copy.expandAll}
						</>
					)}
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					aria-label={copy.zoomIn}
					onClick={onZoomIn}
				>
					<ZoomIn className="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					aria-label={copy.zoomOut}
					onClick={onZoomOut}
				>
					<ZoomOut className="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="xs"
					aria-label={copy.resetView}
					onClick={onResetView}
				>
					<RotateCcw className="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="xs"
					data-slot="mindmap-export-json-btn"
					onClick={onExportJson}
				>
					<Download className="mr-1 size-3.5" />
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
						<Upload className="mr-1 size-3.5" />
						{copy.importJson}
					</Button>
				) : null}
			</div>
		</div>
	)
}

function MindMapSelectedInspector({
	copy,
	surface,
	activeNode,
	breadcrumb,
	editingDraft,
	inspectorFooter,
	onAddChild,
	onStartEdit,
	onUpdateDraft,
	onCommitEdit,
	onCancelEdit,
	onDeleteNode,
	onSelectNodeForAi
}: {
	readonly copy: MindMapCopy
	readonly surface: StudyStudioSurface
	readonly activeNode: MindMapNode
	readonly breadcrumb: string
	readonly editingDraft: MindMapNodeEditDraft | null
	readonly inspectorFooter?: ReactNode | undefined
	readonly onAddChild: () => void
	readonly onStartEdit: () => void
	readonly onUpdateDraft: (patch: {
		readonly label?: string | undefined
		readonly detailMarkdown?: string | undefined
		readonly category?: MindMapNodeCategory | undefined
	}) => void
	readonly onCommitEdit: () => void
	readonly onCancelEdit: () => void
	readonly onDeleteNode: () => void
	readonly onSelectNodeForAi?:
		| ((payload: {
				readonly node: MindMapNode
				readonly breadcrumb: string
		  }) => void)
		| undefined
}) {
	const isRootNode = activeNode.id === "0"
	const isEditingActive =
		editingDraft !== null && editingDraft.nodeId === activeNode.id

	const editForm = isEditingActive ? (
		<div
			data-slot="mind-map-inspector-edit-form"
			className="space-y-2 rounded border border-border bg-muted/30 p-2.5"
		>
			<Input
				data-slot="mind-map-edit-label-input"
				value={editingDraft.label}
				placeholder={copy.labelPlaceholder}
				className="h-8 text-xs"
				onChange={(event) => onUpdateDraft({ label: event.target.value })}
				onKeyDown={(event) => {
					if (event.key === "Enter") {
						event.preventDefault()
						onCommitEdit()
					} else if (event.key === "Escape") {
						event.preventDefault()
						onCancelEdit()
					}
				}}
			/>
			{!isRootNode ? (
				<div className="flex flex-wrap gap-1">
					{EDITABLE_NODE_CATEGORIES.map((category) => (
						<Button
							key={category}
							type="button"
							size="xs"
							variant={
								editingDraft.category === category ? "default" : "outline"
							}
							className="h-6 px-2 text-[11px]"
							data-slot={`mind-map-edit-category-${category}`}
							onClick={() => onUpdateDraft({ category })}
						>
							{copy.categories[category]}
						</Button>
					))}
				</div>
			) : null}
			<Textarea
				data-slot="mind-map-edit-detail-input"
				value={editingDraft.detailMarkdown}
				placeholder={copy.detailPlaceholder}
				rows={2}
				className="min-h-14 text-xs"
				onChange={(event) =>
					onUpdateDraft({ detailMarkdown: event.target.value })
				}
				onKeyDown={(event) => {
					if (event.key === "Escape") {
						event.preventDefault()
						onCancelEdit()
					} else if (
						event.key === "Enter" &&
						(event.metaKey || event.ctrlKey)
					) {
						event.preventDefault()
						onCommitEdit()
					}
				}}
			/>
			<div className="flex items-center justify-end gap-1.5">
				<Button
					type="button"
					variant="ghost"
					size="xs"
					data-slot="mind-map-edit-cancel-btn"
					onClick={onCancelEdit}
				>
					<X className="mr-1 size-3" />
					{copy.cancelEdit}
				</Button>
				<Button
					type="button"
					variant="default"
					size="xs"
					data-slot="mind-map-edit-save-btn"
					disabled={editingDraft.label.trim().length === 0}
					onClick={onCommitEdit}
				>
					<Check className="mr-1 size-3" />
					{copy.saveEdit}
				</Button>
			</div>
		</div>
	) : null

	const blockActionBar = (
		<div className="flex flex-wrap items-center justify-between gap-1.5">
			<div className="flex flex-wrap items-center gap-1">
				<Button
					type="button"
					variant="outline"
					size="xs"
					data-slot="mind-map-inspector-add-child"
					onClick={onAddChild}
				>
					<Plus className="mr-1 size-3" />
					{copy.addChildShort}
				</Button>
				{!isEditingActive ? (
					<Button
						type="button"
						variant="outline"
						size="xs"
						data-slot="mind-map-inspector-edit-node"
						aria-label={copy.editNode}
						title={copy.editNode}
						onClick={onStartEdit}
					>
						<Pencil className="size-3" />
					</Button>
				) : null}
				{!isRootNode ? (
					<Button
						type="button"
						variant="outline"
						size="xs"
						data-slot="mind-map-inspector-delete-node"
						aria-label={copy.deleteNode}
						title={copy.deleteNode}
						onClick={onDeleteNode}
					>
						<Trash2 className="size-3" />
					</Button>
				) : null}
			</div>

			{onSelectNodeForAi !== undefined ? (
				<Button
					type="button"
					variant="default"
					size="xs"
					data-slot="mind-map-ask-ai"
					onClick={() =>
						onSelectNodeForAi({
							node: activeNode,
							breadcrumb
						})
					}
				>
					<Sparkles className="mr-1.5 size-3.5" />
					{copy.askAi}
				</Button>
			) : null}
		</div>
	)

	if (surface === "canvas") {
		return (
			<div
				data-slot="mind-map-selected-inspector"
				className="absolute right-3 bottom-20 z-20 flex max-h-[min(28rem,calc(100dvh-10rem))] w-[21rem] max-w-[calc(100%-1.5rem)] flex-col gap-2.5 overflow-y-auto rounded border-2 border-border bg-background p-3.5 elevate elevate-muted xl:bottom-4"
			>
				<div className="min-w-0 space-y-1.5">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="outline" className="max-w-full truncate">
							{breadcrumb}
						</Badge>
					</div>
					{editForm !== null ? (
						editForm
					) : activeNode.detailMarkdown !== undefined ? (
						<div className="text-xs leading-relaxed text-foreground sm:text-sm">
							<StemMarkdownRenderer markdown={activeNode.detailMarkdown} />
						</div>
					) : (
						<p className="text-xs text-muted-foreground">
							{copy.emptyDetailHint}
						</p>
					)}
				</div>

				{blockActionBar}

				{inspectorFooter !== undefined ? (
					<div
						data-slot="mind-map-inspector-footer"
						className="border-t-2 border-border pt-2.5"
					>
						{inspectorFooter}
					</div>
				) : null}
			</div>
		)
	}

	const mainRow = (
		<div className="flex w-full flex-col gap-2.5">
			<div className="min-w-0 space-y-1.5">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="outline">{breadcrumb}</Badge>
				</div>
				{editForm !== null ? (
					editForm
				) : activeNode.detailMarkdown !== undefined ? (
					<div className="text-sm text-foreground">
						<StemMarkdownRenderer markdown={activeNode.detailMarkdown} />
					</div>
				) : (
					<p className="text-xs text-muted-foreground">
						{copy.emptyDetailHint}
					</p>
				)}
			</div>
			{blockActionBar}
		</div>
	)

	if (inspectorFooter === undefined) {
		return (
			<div
				data-slot="mind-map-selected-inspector"
				className="flex flex-col justify-between gap-3 rounded border border-border bg-muted/40 p-3.5"
			>
				{mainRow}
			</div>
		)
	}

	return (
		<div
			data-slot="mind-map-selected-inspector"
			className="flex flex-col gap-3 rounded border border-border bg-muted/40 p-3.5"
		>
			{mainRow}
			<div
				data-slot="mind-map-inspector-footer"
				className="border-t border-border pt-2.5"
			>
				{inspectorFooter}
			</div>
		</div>
	)
}

interface MindMapTreeViewerInnerProps {
	readonly root: MindMapNode
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly inspectorFooter?: ReactNode | undefined
	readonly onSelectNodeForAi?:
		| ((payload: {
				readonly node: MindMapNode
				readonly breadcrumb: string
		  }) => void)
		| undefined
	readonly onExportJson?: (() => void) | undefined
	readonly onImportJsonText?: ((rawJson: string) => void) | undefined
	readonly onRootChange?: ((nextRoot: MindMapNode) => void) | undefined
}

function isEditableTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) {
		return false
	}
	const tag = target.tagName
	return (
		tag === "INPUT" ||
		tag === "TEXTAREA" ||
		tag === "SELECT" ||
		target.isContentEditable
	)
}

function MindMapTreeViewerBody({
	machine,
	root,
	locale,
	surface,
	inspectorFooter,
	onSelectNodeForAi,
	onExportJson,
	onImportJsonText,
	onRootChange
}: MindMapTreeViewerInnerProps & {
	readonly machine: MindMapViewerMachineAtom
}) {
	const copy = COPY[locale]
	const isCanvas = surface === "canvas"
	const importInputRef = useRef<HTMLInputElement | null>(null)
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined

	const liveRoot = rootSnapshot?.rootNode ?? root
	const allBranchIds = useMemo(
		() => collectAllMindMapBranchIds(liveRoot),
		[liveRoot]
	)
	const expandedIdsList = rootSnapshot?.expandedIds ?? DEFAULT_EXPANDED_IDS
	const expandedIds = useMemo(
		() => new Set(expandedIdsList),
		[expandedIdsList]
	)
	const selectedNodeId = rootSnapshot?.selectedNodeId ?? "0"
	const zoom = rootSnapshot?.zoom ?? 1
	const panX = rootSnapshot?.panX ?? 0
	const panY = rootSnapshot?.panY ?? 0
	const past = rootSnapshot?.past ?? []
	const future = rootSnapshot?.future ?? []
	const editingDraft = rootSnapshot?.editingDraft ?? null

	const layout = useMemo(
		() => layoutMindMapTree(liveRoot, expandedIds),
		[liveRoot, expandedIds]
	)
	const formattedNodeLabels = useMemo(() => {
		const map = new Map<string, string>()
		for (const placed of layout.nodes) {
			map.set(placed.node.id, formatReadableMathLabel(placed.node.label))
		}
		return map
	}, [layout.nodes])
	const allOpen = expandedIds.size >= allBranchIds.length
	const selectedTrail = useMemo(
		() => resolveMindMapNodePath(liveRoot, selectedNodeId),
		[liveRoot, selectedNodeId]
	)
	const activeNode = selectedTrail[selectedTrail.length - 1] ?? liveRoot
	const canDeleteSelected = activeNode.id !== "0"
	const canUndo = past.length > 0
	const canRedo = future.length > 0
	const breadcrumb = useMemo(
		() =>
			selectedTrail
				.map(
					(n) =>
						formattedNodeLabels.get(n.id) ?? formatReadableMathLabel(n.label)
				)
				.join(" › "),
		[selectedTrail, formattedNodeLabels]
	)
	const panOriginRef = useRef<{ readonly x: number; readonly y: number } | null>(
		null
	)

	const handleAddChildBlock = (parentId = activeNode.id) => {
		const category: MindMapNodeCategory = "step"
		const preview = compileMindMapOps(liveRoot, [
			{
				op: "add_branch",
				parentId,
				label: copy.newBlockDefault,
				category
			}
		])
		send(
			MindMapViewerEvents.AddChildBlock({
				parentId,
				defaultLabel: copy.newBlockDefault,
				category,
				startEditing: true
			})
		)
		if (preview.changed) {
			onRootChange?.(preview.nextRoot)
		}
	}

	const handleAddSiblingBlock = (nodeId = activeNode.id) => {
		const trail = resolveMindMapNodePath(liveRoot, nodeId)
		const parentNode = trail.length >= 2 ? trail[trail.length - 2] : liveRoot
		const targetParentId = parentNode?.id ?? liveRoot.id
		const currentNode = trail[trail.length - 1]
		const inferredCategory: MindMapNodeCategory =
			currentNode !== undefined && currentNode.category !== "root"
				? currentNode.category
				: "step"
		const preview = compileMindMapOps(liveRoot, [
			{
				op: "add_branch",
				parentId: targetParentId,
				label: copy.newBlockDefault,
				category: inferredCategory
			}
		])
		send(
			MindMapViewerEvents.AddSiblingBlock({
				nodeId,
				defaultLabel: copy.newBlockDefault,
				category: inferredCategory,
				startEditing: true
			})
		)
		if (preview.changed) {
			onRootChange?.(preview.nextRoot)
		}
	}

	const handleStartEditNode = (nodeId = activeNode.id) => {
		send(MindMapViewerEvents.StartEditingNode({ nodeId }))
	}

	const handleCommitEditingDraft = () => {
		if (editingDraft === null) {
			return
		}
		const trimmedLabel = editingDraft.label.trim()
		if (trimmedLabel.length > 0) {
			const preview = compileMindMapOps(liveRoot, [
				{
					op: "update_node",
					nodeId: editingDraft.nodeId,
					label: trimmedLabel,
					detailMarkdown: editingDraft.detailMarkdown.trim(),
					category: editingDraft.category
				}
			])
			send(MindMapViewerEvents.CommitEditingDraft())
			if (preview.changed) {
				onRootChange?.(preview.nextRoot)
			}
			return
		}
		send(MindMapViewerEvents.CancelEditingDraft())
	}

	const handleCommitAndAddChild = (parentId: string) => {
		if (editingDraft === null) {
			handleAddChildBlock(parentId)
			return
		}
		const trimmedLabel = editingDraft.label.trim()
		const category: MindMapNodeCategory = "step"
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
						{
							op: "add_branch" as const,
							parentId,
							label: copy.newBlockDefault,
							category
						}
					] as const)
				: ([
						{
							op: "add_branch" as const,
							parentId,
							label: copy.newBlockDefault,
							category
						}
					] as const)
		const preview = compileMindMapOps(liveRoot, ops)
		if (trimmedLabel.length > 0) {
			send(MindMapViewerEvents.CommitEditingDraft())
		} else {
			send(MindMapViewerEvents.CancelEditingDraft())
		}
		send(
			MindMapViewerEvents.AddChildBlock({
				parentId,
				defaultLabel: copy.newBlockDefault,
				category,
				startEditing: true
			})
		)
		if (preview.changed) {
			onRootChange?.(preview.nextRoot)
		}
	}

	const handleDeleteBlock = (nodeId = activeNode.id) => {
		if (nodeId === "0") {
			return
		}
		const preview = compileMindMapOps(liveRoot, [{ op: "delete_node", nodeId }])
		send(MindMapViewerEvents.DeleteSelectedBlock({ nodeId }))
		if (preview.changed) {
			onRootChange?.(preview.nextRoot)
		}
	}

	const handleUndo = () => {
		const previous = past[past.length - 1]
		if (previous === undefined) {
			return
		}
		send(MindMapViewerEvents.UndoTree())
		onRootChange?.(previous)
	}

	const handleRedo = () => {
		const next = future[0]
		if (next === undefined) {
			return
		}
		send(MindMapViewerEvents.RedoTree())
		onRootChange?.(next)
	}

	const handleDefaultExport = () => {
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
		URL.revokeObjectURL(url)
	}

	const canvasTreeContent = (
		<div
			className="relative origin-top-left"
			style={{
				width: layout.width,
				height: layout.height,
				transform: `translate(${panX + 12}px, ${panY + 12}px) scale(${zoom})`
			}}
		>
			<svg
				aria-hidden="true"
				width={layout.width}
				height={layout.height}
				className="pointer-events-none absolute top-0 left-0 overflow-visible"
			>
				{layout.edges.map((edge) => (
					<path
						key={edge.id}
						d={edge.d}
						fill="none"
						stroke="currentColor"
						strokeOpacity={0.38}
						strokeWidth={1.8}
					/>
				))}
			</svg>

			{layout.nodes.map((placed) => {
				const hasChildren = placed.node.children.length > 0
				const isSelected = placed.node.id === selectedNodeId
				const isEditingThis =
					editingDraft !== null && editingDraft.nodeId === placed.node.id
				const isRootNode = placed.node.id === "0"
				const depthStyle =
					DEPTH_BADGE_CLASSES[placed.depth % DEPTH_BADGE_CLASSES.length] ??
					DEPTH_BADGE_CLASSES[0]
				const readableLabel =
					formattedNodeLabels.get(placed.node.id) ??
					formatReadableMathLabel(placed.node.label)
				return (
					<div
						key={placed.node.id}
						className={cn(
							"absolute top-0 left-0 flex items-center gap-1.5 transition-transform duration-200",
							(isSelected || isEditingThis) && "z-10"
						)}
						style={{
							transform: `translate(${placed.x}px, ${placed.y}px)`
						}}
					>
						{isEditingThis ? (
							<div
								style={{
									width: Math.max(placed.width, 190),
									height: MIND_MAP_NODE_HEIGHT
								}}
								className="flex items-center"
								onPointerDown={(event) => event.stopPropagation()}
							>
								<Input
									autoFocus
									data-slot="mind-map-inline-edit-input"
									value={editingDraft.label}
									placeholder={copy.labelPlaceholder}
									className="h-10 border-2 border-primary-border bg-background text-xs font-medium elevate elevate-primary"
									onFocus={(event) => event.currentTarget.select()}
									onChange={(event) =>
										send(
											MindMapViewerEvents.UpdateEditingDraft({
												label: event.target.value
											})
										)
									}
									onKeyDown={(event) => {
										event.stopPropagation()
										if (event.key === "Enter") {
											event.preventDefault()
											handleCommitEditingDraft()
										} else if (event.key === "Escape") {
											event.preventDefault()
											send(MindMapViewerEvents.CancelEditingDraft())
										} else if (event.key === "Tab") {
											event.preventDefault()
											handleCommitAndAddChild(placed.node.id)
										}
									}}
								/>
							</div>
						) : (
							<button
								type="button"
								data-slot={`mind-map-node-${placed.node.id}`}
								onClick={() =>
									send(
										MindMapViewerEvents.SelectNode({
											nodeId: placed.node.id
										})
									)
								}
								onDoubleClick={() => handleStartEditNode(placed.node.id)}
								style={{
									width: placed.width,
									height: MIND_MAP_NODE_HEIGHT
								}}
								className={cn(
									"cursor-pointer truncate rounded border-2 px-3.5 text-left text-xs transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
									depthStyle,
									isSelected &&
										"border-primary-border elevate elevate-primary"
								)}
								title={readableLabel}
							>
								{readableLabel}
							</button>
						)}

						{hasChildren ? (
							<button
								type="button"
								aria-expanded={placed.expanded}
								aria-label={`${placed.expanded ? copy.collapseAll : copy.expandAll}: ${readableLabel}`}
								data-slot={`mind-map-toggle-${placed.node.id}`}
								onClick={() =>
									send(
										MindMapViewerEvents.ToggleBranch({
											nodeId: placed.node.id
										})
									)
								}
								style={{
									width: MIND_MAP_TOGGLE_SIZE,
									height: MIND_MAP_TOGGLE_SIZE
								}}
								className="flex shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-border bg-background text-foreground hover:border-primary-border hover:bg-accent"
							>
								{placed.expanded ? (
									<ChevronLeft className="size-3.5" />
								) : (
									<ChevronRight className="size-3.5" />
								)}
							</button>
						) : null}

						{isSelected && !isEditingThis ? (
							<div
								data-slot="mind-map-node-actions"
								className="absolute -top-8 left-0 z-20 flex shrink-0 items-center"
								onPointerDown={(event) => event.stopPropagation()}
							>
								<ButtonGroup>
									<Button
										type="button"
										variant="default"
										size="xs"
										className="h-6 px-1.5"
										data-slot="mind-map-node-add-child"
										aria-label={copy.addChild}
										title={copy.addChildShortcut}
										onClick={() => handleAddChildBlock(placed.node.id)}
									>
										<Plus className="size-3" />
									</Button>
									<Button
										type="button"
										variant="secondary"
										size="xs"
										className="h-6 px-1.5"
										data-slot="mind-map-node-edit"
										aria-label={copy.editNode}
										title={copy.editNode}
										onClick={() => handleStartEditNode(placed.node.id)}
									>
										<Pencil className="size-3" />
									</Button>
									{!isRootNode ? (
										<Button
											type="button"
											variant="secondary"
											size="xs"
											className="h-6 px-1.5"
											data-slot="mind-map-node-delete"
											aria-label={copy.deleteNode}
											title={copy.deleteNode}
											onClick={() => handleDeleteBlock(placed.node.id)}
										>
											<Trash2 className="size-3" />
										</Button>
									) : null}
								</ButtonGroup>
							</div>
						) : null}
					</div>
				)
			})}
		</div>
	)

	const controlsBar = (
		<MindMapControlsBar
			copy={copy}
			surface={surface}
			allOpen={allOpen}
			zoom={zoom}
			canDeleteSelected={canDeleteSelected}
			canUndo={canUndo}
			canRedo={canRedo}
			hasImportHandler={onImportJsonText !== undefined}
			onAddChild={() => handleAddChildBlock()}
			onAddSibling={() => handleAddSiblingBlock()}
			onEditSelected={() => handleStartEditNode()}
			onDeleteSelected={() => handleDeleteBlock()}
			onUndo={handleUndo}
			onRedo={handleRedo}
			onToggleExpandAll={() =>
				send(
					allOpen
						? MindMapViewerEvents.CollapseAll()
						: MindMapViewerEvents.ExpandAll({
								allBranchIds: [...allBranchIds]
							})
				)
			}
			onZoomOut={() => send(MindMapViewerEvents.AdjustZoom({ delta: -0.15 }))}
			onZoomIn={() => send(MindMapViewerEvents.AdjustZoom({ delta: 0.15 }))}
			onResetView={() => send(MindMapViewerEvents.ResetView())}
			onExportJson={handleDefaultExport}
			onRequestImport={() => importInputRef.current?.click()}
		/>
	)

	const dotStep = Math.max(12, Math.round(20 * zoom))

	return (
		<div
			data-slot="mind-map-tree-viewer"
			data-surface={surface}
			tabIndex={0}
			onKeyDown={(event) => {
				if (isEditableTarget(event.target)) {
					return
				}
				const lowerKey = event.key.toLowerCase()
				if ((event.metaKey || event.ctrlKey) && lowerKey === "z") {
					event.preventDefault()
					if (event.shiftKey) {
						handleRedo()
					} else {
						handleUndo()
					}
					return
				}
				if ((event.metaKey || event.ctrlKey) && lowerKey === "y") {
					event.preventDefault()
					handleRedo()
					return
				}
				if (event.key === "Tab") {
					event.preventDefault()
					handleAddChildBlock()
					return
				}
				if (event.key === "Enter") {
					event.preventDefault()
					handleAddSiblingBlock()
					return
				}
				if (event.key === "F2") {
					event.preventDefault()
					handleStartEditNode()
					return
				}
				if (
					(event.key === "Delete" || event.key === "Backspace") &&
					canDeleteSelected
				) {
					event.preventDefault()
					handleDeleteBlock()
				}
			}}
			className={
				isCanvas
					? "relative h-full w-full overflow-hidden outline-none"
					: "flex flex-col gap-3 rounded border-2 border-border bg-card p-4 outline-none"
			}
		>
			<input
				ref={importInputRef}
				type="file"
				accept=".json,application/json"
				data-slot="mindmap-import-file-input"
				className="hidden"
				onChange={(event) => {
					const file = event.target.files?.[0]
					event.target.value = ""
					if (file === undefined || onImportJsonText === undefined) {
						return
					}
					void file.text().then((rawText) => {
						onImportJsonText(rawText)
					})
				}}
			/>

			{!isCanvas ? controlsBar : null}

			<div
				data-slot="mind-map-canvas-viewport"
				className={
					isCanvas
						? "relative h-full w-full cursor-grab overflow-hidden bg-background active:cursor-grabbing"
						: "relative min-h-[22rem] w-full cursor-grab overflow-auto rounded border border-border bg-muted/20 active:cursor-grabbing"
				}
				style={
					isCanvas
						? {
								backgroundImage:
									"radial-gradient(circle, color-mix(in oklab, var(--color-foreground) 14%, transparent) 1px, transparent 1px)",
								backgroundSize: `${dotStep}px ${dotStep}px`,
								backgroundPosition: `${panX}px ${panY}px`
							}
						: {
								backgroundImage:
									"radial-gradient(circle, currentColor 0.75px, transparent 0.75px)",
								backgroundSize: "18px 18px"
							}
				}
				onPointerDown={(event) => {
					if (
						event.target instanceof Element &&
						event.target.closest("button, input, textarea") !== null
					) {
						return
					}
					panOriginRef.current = { x: event.clientX, y: event.clientY }
				}}
				onPointerMove={(event) => {
					const origin = panOriginRef.current
					if (origin === null) {
						return
					}
					const dx = Math.round(event.clientX - origin.x)
					const dy = Math.round(event.clientY - origin.y)
					if (dx !== 0 || dy !== 0) {
						panOriginRef.current = { x: event.clientX, y: event.clientY }
						send(MindMapViewerEvents.PanBy({ dx, dy }))
					}
				}}
				onPointerUp={() => {
					panOriginRef.current = null
				}}
				onPointerLeave={() => {
					panOriginRef.current = null
				}}
				{...(isCanvas
					? {
							onWheel: (event) => {
								if (event.ctrlKey || event.metaKey) {
									event.preventDefault()
									send(
										MindMapViewerEvents.AdjustZoom({
											delta: event.deltaY < 0 ? 0.15 : -0.15
										})
									)
								}
							}
						}
					: {})}
			>
				{isCanvas ? (
					<div className="relative h-full w-full pt-20 pb-24 pl-6">
						{canvasTreeContent}
					</div>
				) : (
					canvasTreeContent
				)}
			</div>

			{isCanvas ? controlsBar : null}

			<MindMapSelectedInspector
				copy={copy}
				surface={surface}
				activeNode={activeNode}
				breadcrumb={breadcrumb}
				editingDraft={editingDraft}
				inspectorFooter={inspectorFooter}
				onAddChild={() => handleAddChildBlock()}
				onStartEdit={() => handleStartEditNode()}
				onUpdateDraft={(patch) =>
					send(MindMapViewerEvents.UpdateEditingDraft(patch))
				}
				onCommitEdit={handleCommitEditingDraft}
				onCancelEdit={() => send(MindMapViewerEvents.CancelEditingDraft())}
				onDeleteNode={() => handleDeleteBlock()}
				onSelectNodeForAi={onSelectNodeForAi}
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
	inspectorFooter,
	onSelectNodeForAi,
	onExportJson,
	onImportJsonText,
	onRootChange
}: MindMapTreeViewerProps) {
	if (machineAtom !== undefined) {
		return (
			<MindMapTreeViewerBody
				machine={machineAtom}
				root={root}
				locale={locale}
				surface={surface}
				inspectorFooter={inspectorFooter}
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
				root={root}
				locale={locale}
				surface={surface}
				inspectorFooter={inspectorFooter}
				onSelectNodeForAi={onSelectNodeForAi}
				onExportJson={onExportJson}
				onImportJsonText={onImportJsonText}
				onRootChange={onRootChange}
			/>
		</MindMapMachineContext.Provider>
	)
}
