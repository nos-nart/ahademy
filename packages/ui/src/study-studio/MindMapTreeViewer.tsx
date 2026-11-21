import {
	collectAllMindMapBranchIds,
	compileMindMapOps,
	encodeMindMapExportPayload,
	layoutMindMapTree,
	MIND_MAP_NODE_HEIGHT,
	MIND_MAP_TOGGLE_SIZE,
	type MindMapInspectorViewMode,
	type MindMapNode,
	type MindMapNodeCategory,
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
	ChevronLeft,
	ChevronRight,
	CornerDownRight,
	Download,
	Eye,
	FilePenLine,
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
	ZoomIn,
	ZoomOut
} from "lucide-react"
import { type ReactNode, type RefObject, useMemo, useRef } from "react"
import { Button } from "../components/button"
import { ButtonGroup } from "../components/button-group"
import { Input } from "../components/input"
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup
} from "../components/resizable"
import { cn } from "../lib/utils"
import { StemMarkdownEditor } from "../stem/StemMarkdownEditor"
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
	readonly canvasHeaderSlot?: ReactNode | undefined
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
		detailPlaceholder:
			"Viết ghi chú Markdown, công thức $n = \\frac{m}{M}$ hoặc bấm nút chèn nhanh bên trên...",
		inspectorAriaLabel: "Ghi chú và thuộc tính khối sơ đồ tư duy",
		notesHeading: "Ghi chú & công thức",
		writeMode: "Soạn thảo",
		previewMode: "Xem trước",
		autosaveHint: "Tự động lưu",
		emptyDetailHint:
			"Chưa có ghi chú. Chuyển sang Soạn thảo để thêm Markdown và công thức toán học.",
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
		detailPlaceholder:
			"Write Markdown notes, formulas like $n = \\frac{m}{M}$, or use quick-insert above...",
		inspectorAriaLabel: "Mind map block notes and properties",
		notesHeading: "Notes & formulas",
		writeMode: "Write",
		previewMode: "Preview",
		autosaveHint: "Autosaved",
		emptyDetailHint:
			"No notes yet. Switch to Write to add Markdown and STEM formulas.",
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
				className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4"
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
	locale,
	surface,
	docScopeKey,
	activeNode,
	breadcrumb,
	inspectorViewMode,
	titleInputRef,
	inspectorFooter,
	onPatchTitle,
	onPatchDetail,
	onSelectCategory,
	onFlushEdits,
	onSetViewMode,
	onSelectNodeForAi
}: {
	readonly copy: MindMapCopy
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly docScopeKey: string
	readonly activeNode: MindMapNode
	readonly breadcrumb: string
	readonly inspectorViewMode: MindMapInspectorViewMode
	readonly titleInputRef: RefObject<HTMLInputElement | null>
	readonly inspectorFooter?: ReactNode | undefined
	readonly onPatchTitle: (nodeId: string, label: string) => void
	readonly onPatchDetail: (nodeId: string, detailMarkdown: string) => void
	readonly onSelectCategory: (
		nodeId: string,
		category: MindMapNodeCategory
	) => void
	readonly onFlushEdits: () => void
	readonly onSetViewMode: (mode: MindMapInspectorViewMode) => void
	readonly onSelectNodeForAi?:
		| ((payload: {
				readonly node: MindMapNode
				readonly breadcrumb: string
		  }) => void)
		| undefined
}) {
	const isRootNode = activeNode.id === "0"
	const titleInputRefCallback = useMemo(
		() => (input: HTMLInputElement | null) => {
			titleInputRef.current = input
			if (input === null) {
				return
			}
			if (typeof document !== "undefined" && document.activeElement === input) {
				return
			}
			if (input.value !== activeNode.label) {
				input.value = activeNode.label
			}
		},
		[titleInputRef, activeNode.label]
	)

	const headerContent = (
		<div className="shrink-0 space-y-3 bg-background px-5 pt-4 pb-3.5">
			<div className="flex items-center justify-between gap-3">
				<p
					data-slot="mind-map-inspector-breadcrumb"
					title={breadcrumb}
					className="min-w-0 truncate text-xs font-medium text-muted-foreground"
				>
					{breadcrumb}
				</p>
				<span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
					<span
						aria-hidden="true"
						className="size-1.5 shrink-0 rounded-full bg-emerald-500/80"
					/>
					{copy.autosaveHint}
				</span>
			</div>

			<input
				key={activeNode.id}
				ref={titleInputRefCallback}
				type="text"
				data-slot="mind-map-edit-label-input"
				defaultValue={activeNode.label}
				placeholder={copy.labelPlaceholder}
				aria-label={copy.labelPlaceholder}
				className="-mx-1.5 w-[calc(100%+0.75rem)] rounded border border-transparent bg-transparent px-1.5 py-0.5 font-serif text-lg leading-snug font-bold tracking-tight text-foreground transition-[background-color,border-color] duration-150 ease-out placeholder:text-muted-foreground/60 hover:bg-muted/45 focus:border-primary-border/70 focus:bg-background focus:outline-none"
				onChange={(event) => onPatchTitle(activeNode.id, event.target.value)}
				onBlur={onFlushEdits}
				onKeyDown={(event) => {
					if (event.key === "Enter") {
						event.preventDefault()
						onFlushEdits()
						event.currentTarget.blur()
					}
				}}
			/>

			{!isRootNode ? (
				<div className="overflow-x-auto pb-0.5">
					<ButtonGroup
						role="group"
						aria-label={copy.labelPlaceholder}
						data-slot="mind-map-category-group"
						className="shrink-0"
					>
						{EDITABLE_NODE_CATEGORIES.map((category) => {
							const isSelectedCategory = activeNode.category === category
							return (
								<Button
									key={category}
									type="button"
									size="xs"
									variant="outline"
									aria-pressed={isSelectedCategory}
									className={cn(
										"h-6 shrink-0 px-2 text-[11px] active:not-disabled:translate-y-0",
										isSelectedCategory
											? "z-10 border-primary-border/80 bg-primary/12 font-semibold text-foreground hover:not-disabled:bg-primary/15 hover:not-disabled:text-foreground"
											: "font-medium text-muted-foreground hover:not-disabled:text-foreground"
									)}
									data-slot={`mind-map-edit-category-${category}`}
									onClick={() => onSelectCategory(activeNode.id, category)}
								>
									{copy.categories[category]}
								</Button>
							)
						})}
					</ButtonGroup>
				</div>
			) : null}
		</div>
	)

	const editorBody = (
		<div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
			<div className="flex shrink-0 items-center justify-between gap-2 border-t border-border/80 bg-background px-5 pt-3 pb-2">
				<span className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
					{copy.notesHeading}
				</span>
				<ButtonGroup
					role="group"
					aria-label={copy.notesHeading}
					data-slot="mind-map-inspector-mode-toggle"
				>
					<Button
						type="button"
						size="xs"
						aria-pressed={inspectorViewMode === "write"}
						variant="outline"
						className={cn(
							"h-7 gap-1.5 px-2.5 text-[11px] active:not-disabled:translate-y-0",
							inspectorViewMode === "write"
								? "z-10 border-primary-border/80 bg-primary/12 font-semibold text-foreground hover:not-disabled:bg-primary/15 hover:not-disabled:text-foreground"
								: "font-medium text-muted-foreground hover:not-disabled:text-foreground"
						)}
						data-slot="mind-map-mode-write"
						onClick={() => onSetViewMode("write")}
					>
						<FilePenLine
							className={cn(
								"size-3",
								inspectorViewMode === "write"
									? "text-primary-border"
									: "text-muted-foreground"
							)}
						/>
						{copy.writeMode}
					</Button>
					<Button
						type="button"
						size="xs"
						aria-pressed={inspectorViewMode === "preview"}
						variant="outline"
						className={cn(
							"h-7 gap-1.5 px-2.5 text-[11px] active:not-disabled:translate-y-0",
							inspectorViewMode === "preview"
								? "z-10 border-primary-border/80 bg-primary/12 font-semibold text-foreground hover:not-disabled:bg-primary/15 hover:not-disabled:text-foreground"
								: "font-medium text-muted-foreground hover:not-disabled:text-foreground"
						)}
						data-slot="mind-map-mode-preview"
						onClick={() => onSetViewMode("preview")}
					>
						<Eye
							className={cn(
								"size-3",
								inspectorViewMode === "preview"
									? "text-primary-border"
									: "text-muted-foreground"
							)}
						/>
						{copy.previewMode}
					</Button>
				</ButtonGroup>
			</div>

			{inspectorViewMode === "write" ? (
				<StemMarkdownEditor
					docId={`${docScopeKey}:${activeNode.id}`}
					value={activeNode.detailMarkdown ?? ""}
					locale={locale}
					placeholder={copy.detailPlaceholder}
					onChange={(nextMarkdown) => onPatchDetail(activeNode.id, nextMarkdown)}
					onBlur={onFlushEdits}
					className={surface === "canvas" ? "min-h-0 flex-1" : "h-56"}
				/>
			) : (
				<div
					data-slot="mind-map-inspector-preview"
					className={
						surface === "canvas"
							? "min-h-0 flex-1 overflow-y-auto border-t border-border/80 bg-background px-5 py-4 text-sm leading-relaxed text-foreground"
							: "max-h-64 overflow-y-auto border-t border-border/80 bg-background px-5 py-4 text-sm leading-relaxed text-foreground"
					}
				>
					{activeNode.detailMarkdown !== undefined &&
					activeNode.detailMarkdown.trim().length > 0 ? (
						<StemMarkdownRenderer markdown={activeNode.detailMarkdown} />
					) : (
						<p className="text-xs leading-relaxed text-muted-foreground">
							{copy.emptyDetailHint}
						</p>
					)}
				</div>
			)}
		</div>
	)

	const hasFooterSection =
		onSelectNodeForAi !== undefined || inspectorFooter !== undefined

	const footerContent = hasFooterSection ? (
		<div className="shrink-0 space-y-3 border-t-2 border-border bg-muted/15 px-5 py-3.5">
			{onSelectNodeForAi !== undefined ? (
				<Button
					type="button"
					variant="default"
					size="sm"
					className="h-9 w-full justify-center font-semibold"
					data-slot="mind-map-ask-ai"
					onClick={() => {
						onFlushEdits()
						onSelectNodeForAi({
							node: activeNode,
							breadcrumb
						})
					}}
				>
					<Sparkles className="size-3.5" />
					{copy.askAi}
				</Button>
			) : null}

			{inspectorFooter !== undefined ? (
				<div
					data-slot="mind-map-inspector-footer"
					className={
						onSelectNodeForAi !== undefined
							? "border-t border-border/80 pt-3"
							: undefined
					}
				>
					{inspectorFooter}
				</div>
			) : null}
		</div>
	) : null

	if (surface === "canvas") {
		return (
			<aside
				data-slot="mind-map-selected-inspector"
				aria-label={copy.inspectorAriaLabel}
				className="flex h-full w-full flex-col overflow-hidden bg-background"
			>
				{headerContent}
				{editorBody}
				{footerContent}
			</aside>
		)
	}

	return (
		<div
			data-slot="mind-map-selected-inspector"
			className="flex flex-col overflow-hidden rounded border border-border bg-card"
		>
			{headerContent}
			{editorBody}
			{footerContent}
		</div>
	)
}

interface MindMapTreeViewerInnerProps {
	readonly docScopeKey: string
	readonly root: MindMapNode
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly canvasHeaderSlot?: ReactNode | undefined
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

export function shouldSkipMindMapShortcut(
	target: EventTarget | MindMapShortcutTargetLike | null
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
		const slot = interactive.dataset?.["slot"]
		if (typeof slot === "string" && slot.startsWith("mind-map-node-")) {
			return false
		}
		return true
	}
	return false
}

function MindMapTreeViewerBody({
	machine,
	docScopeKey,
	root,
	locale,
	surface,
	canvasHeaderSlot,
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
	const inspectorTitleInputRef = useRef<HTMLInputElement | null>(null)
	const pendingPatchRef = useRef<PendingNodePatch | null>(null)
	const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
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
	const inspectorViewMode: MindMapInspectorViewMode =
		rootSnapshot?.inspectorViewMode ?? "write"

	const liveRootRef = useRef(liveRoot)
	liveRootRef.current = liveRoot
	const onRootChangeRef = useRef(onRootChange)
	onRootChangeRef.current = onRootChange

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

	const cancelAutosaveTimer = () => {
		if (autosaveTimerRef.current !== null) {
			clearTimeout(autosaveTimerRef.current)
			autosaveTimerRef.current = null
		}
	}

	const applyNodePatch = (patch: PendingNodePatch): boolean => {
		const currentRoot = liveRootRef.current
		const trail = resolveMindMapNodePath(currentRoot, patch.nodeId)
		const existing = trail[trail.length - 1]
		if (existing === undefined || existing.id !== patch.nodeId) {
			return false
		}
		const nextLabel =
			patch.label !== undefined ? patch.label.trim() : existing.label
		if (nextLabel.length === 0) {
			return false
		}
		const nextDetail =
			patch.detailMarkdown !== undefined
				? patch.detailMarkdown.trim()
				: (existing.detailMarkdown ?? "")
		const nextCategory =
			existing.category === "root"
				? "root"
				: (patch.category ?? existing.category)
		if (
			existing.label === nextLabel &&
			(existing.detailMarkdown ?? "") === nextDetail &&
			existing.category === nextCategory
		) {
			return false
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
		send(
			MindMapViewerEvents.PatchNodeContent({
				nodeId: patch.nodeId,
				label: nextLabel,
				detailMarkdown: nextDetail,
				category: nextCategory
			})
		)
		if (preview.changed) {
			liveRootRef.current = preview.nextRoot
			onRootChangeRef.current?.(preview.nextRoot)
		}
		return preview.changed
	}

	const flushPendingPatch = (): boolean => {
		cancelAutosaveTimer()
		const pending = pendingPatchRef.current
		pendingPatchRef.current = null
		if (pending !== null) {
			return applyNodePatch(pending)
		}
		return false
	}

	const scheduleNodePatch = (patch: PendingNodePatch) => {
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

	const handleSelectCategory = (
		nodeId: string,
		category: MindMapNodeCategory
	) => {
		flushPendingPatch()
		applyNodePatch({ nodeId, category })
	}

	const handleSetViewMode = (mode: MindMapInspectorViewMode) => {
		flushPendingPatch()
		send(MindMapViewerEvents.SetInspectorViewMode({ mode }))
	}

	const handleAddChildBlock = (parentId = activeNode.id) => {
		flushPendingPatch()
		const currentRoot = liveRootRef.current
		const category: MindMapNodeCategory = "step"
		const preview = compileMindMapOps(currentRoot, [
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
			liveRootRef.current = preview.nextRoot
			onRootChangeRef.current?.(preview.nextRoot)
		}
	}

	const handleAddSiblingBlock = (nodeId = activeNode.id) => {
		flushPendingPatch()
		const currentRoot = liveRootRef.current
		const trail = resolveMindMapNodePath(currentRoot, nodeId)
		const parentNode =
			trail.length >= 2 ? trail[trail.length - 2] : currentRoot
		const targetParentId = parentNode?.id ?? currentRoot.id
		const currentNode = trail[trail.length - 1]
		const inferredCategory: MindMapNodeCategory =
			currentNode !== undefined && currentNode.category !== "root"
				? currentNode.category
				: "step"
		const preview = compileMindMapOps(currentRoot, [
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
			liveRootRef.current = preview.nextRoot
			onRootChangeRef.current?.(preview.nextRoot)
		}
	}

	const handleStartEditNode = (nodeId = activeNode.id) => {
		flushPendingPatch()
		send(MindMapViewerEvents.StartEditingNode({ nodeId }))
	}

	const handleCommitEditingDraft = () => {
		if (editingDraft === null) {
			return
		}
		const trimmedLabel = editingDraft.label.trim()
		if (trimmedLabel.length > 0) {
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
			if (
				editingDraft.nodeId === activeNode.id &&
				inspectorTitleInputRef.current !== null
			) {
				inspectorTitleInputRef.current.value = trimmedLabel
			}
			if (preview.changed) {
				liveRootRef.current = preview.nextRoot
				onRootChangeRef.current?.(preview.nextRoot)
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
		const preview = compileMindMapOps(liveRootRef.current, ops)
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
			liveRootRef.current = preview.nextRoot
			onRootChangeRef.current?.(preview.nextRoot)
		}
	}

	const handleDeleteBlock = (nodeId = activeNode.id) => {
		flushPendingPatch()
		if (nodeId === "0") {
			return
		}
		const preview = compileMindMapOps(liveRootRef.current, [
			{ op: "delete_node", nodeId }
		])
		send(MindMapViewerEvents.DeleteSelectedBlock({ nodeId }))
		if (preview.changed) {
			liveRootRef.current = preview.nextRoot
			onRootChangeRef.current?.(preview.nextRoot)
		}
	}

	const syncInspectorTitleForTree = (tree: MindMapNode) => {
		if (inspectorTitleInputRef.current === null) {
			return
		}
		const restoredTrail = resolveMindMapNodePath(tree, selectedNodeId)
		const restoredNode = restoredTrail[restoredTrail.length - 1] ?? tree
		inspectorTitleInputRef.current.value = restoredNode.label
	}

	const handleUndo = () => {
		const preFlushRoot = liveRootRef.current
		const didFlush = flushPendingPatch()
		const previous = didFlush ? preFlushRoot : past[past.length - 1]
		if (previous === undefined) {
			return
		}
		send(MindMapViewerEvents.UndoTree())
		liveRootRef.current = previous
		syncInspectorTitleForTree(previous)
		onRootChangeRef.current?.(previous)
	}

	const handleRedo = () => {
		const didFlush = flushPendingPatch()
		if (didFlush) {
			return
		}
		const next = future[0]
		if (next === undefined) {
			return
		}
		send(MindMapViewerEvents.RedoTree())
		liveRootRef.current = next
		syncInspectorTitleForTree(next)
		onRootChangeRef.current?.(next)
	}

	const handleDefaultExport = () => {
		flushPendingPatch()
		if (onExportJson !== undefined) {
			onExportJson()
			return
		}
		if (typeof document === "undefined" || typeof URL === "undefined") {
			return
		}
		const payload = encodeMindMapExportPayload({
			root: liveRootRef.current,
			title: liveRootRef.current.label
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
							"absolute top-0 left-0 flex items-center gap-1.5 transition-transform duration-200 ease-out",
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
								aria-pressed={isSelected}
								data-slot={`mind-map-node-${placed.node.id}`}
								onClick={() => {
									flushPendingPatch()
									send(
										MindMapViewerEvents.SelectNode({
											nodeId: placed.node.id
										})
									)
								}}
								onDoubleClick={() => handleStartEditNode(placed.node.id)}
								style={{
									width: placed.width,
									height: MIND_MAP_NODE_HEIGHT
								}}
								className={cn(
									"cursor-pointer truncate rounded border-2 px-3.5 text-left text-xs transition-[background-color,border-color,color,box-shadow] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
	const rootRefCallback = useMemo(
		() => (el: HTMLDivElement | null) => {
			if (el === null && autosaveTimerRef.current !== null) {
				clearTimeout(autosaveTimerRef.current)
				autosaveTimerRef.current = null
			}
		},
		[]
	)

	return (
		<div
			ref={rootRefCallback}
			data-slot="mind-map-tree-viewer"
			data-surface={surface}
			tabIndex={0}
			onKeyDown={(event) => {
				if (shouldSkipMindMapShortcut(event.target)) {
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

			{isCanvas ? (
				<ResizablePanelGroup
					orientation="horizontal"
					data-slot="mind-map-resizable-layout"
					className="h-full w-full flex-1 overflow-hidden"
				>
					<ResizablePanel
						defaultSize="60%"
						minSize="42%"
						className="h-full min-w-0"
					>
						<div
							data-slot="mind-map-canvas-pane"
							className="relative h-full w-full overflow-hidden"
						>
							{canvasHeaderSlot !== undefined ? (
								<div className="pointer-events-none absolute inset-x-0 top-0 z-20">
									{canvasHeaderSlot}
								</div>
							) : null}
							<div
								data-slot="mind-map-canvas-viewport"
								className="relative h-full w-full cursor-grab overflow-hidden bg-background active:cursor-grabbing"
								style={{
									backgroundImage:
										"radial-gradient(circle, color-mix(in oklab, var(--color-foreground) 14%, transparent) 1px, transparent 1px)",
									backgroundSize: `${dotStep}px ${dotStep}px`,
									backgroundPosition: `${panX}px ${panY}px`
								}}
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
										panOriginRef.current = {
											x: event.clientX,
											y: event.clientY
										}
										send(MindMapViewerEvents.PanBy({ dx, dy }))
									}
								}}
								onPointerUp={() => {
									panOriginRef.current = null
								}}
								onPointerLeave={() => {
									panOriginRef.current = null
								}}
								onWheel={(event) => {
									if (event.ctrlKey || event.metaKey) {
										event.preventDefault()
										send(
											MindMapViewerEvents.AdjustZoom({
												delta: event.deltaY < 0 ? 0.15 : -0.15
											})
										)
									}
								}}
							>
								<div className="relative h-full w-full pt-20 pb-24 pl-6">
									{canvasTreeContent}
								</div>
							</div>
							{controlsBar}
						</div>
					</ResizablePanel>

					<ResizableHandle withHandle />

					<ResizablePanel
						defaultSize="40%"
						minSize="24%"
						maxSize="58%"
						className="h-full min-w-0"
					>
						<MindMapSelectedInspector
							copy={copy}
							locale={locale}
							surface={surface}
							docScopeKey={docScopeKey}
							activeNode={activeNode}
							breadcrumb={breadcrumb}
							inspectorViewMode={inspectorViewMode}
							titleInputRef={inspectorTitleInputRef}
							inspectorFooter={inspectorFooter}
							onPatchTitle={(nodeId, label) =>
								scheduleNodePatch({ nodeId, label })
							}
							onPatchDetail={(nodeId, detailMarkdown) =>
								scheduleNodePatch({ nodeId, detailMarkdown })
							}
							onSelectCategory={handleSelectCategory}
							onFlushEdits={flushPendingPatch}
							onSetViewMode={handleSetViewMode}
							onSelectNodeForAi={onSelectNodeForAi}
						/>
					</ResizablePanel>
				</ResizablePanelGroup>
			) : (
				<>
					<div
						data-slot="mind-map-canvas-viewport"
						className="relative min-h-[22rem] w-full cursor-grab overflow-auto rounded border border-border bg-muted/20 active:cursor-grabbing"
						style={{
							backgroundImage:
								"radial-gradient(circle, currentColor 0.75px, transparent 0.75px)",
							backgroundSize: "18px 18px"
						}}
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
					>
						{canvasTreeContent}
					</div>

					<MindMapSelectedInspector
						copy={copy}
						locale={locale}
						surface={surface}
						docScopeKey={docScopeKey}
						activeNode={activeNode}
						breadcrumb={breadcrumb}
						inspectorViewMode={inspectorViewMode}
						titleInputRef={inspectorTitleInputRef}
						inspectorFooter={inspectorFooter}
						onPatchTitle={(nodeId, label) =>
							scheduleNodePatch({ nodeId, label })
						}
						onPatchDetail={(nodeId, detailMarkdown) =>
							scheduleNodePatch({ nodeId, detailMarkdown })
						}
						onSelectCategory={handleSelectCategory}
						onFlushEdits={flushPendingPatch}
						onSetViewMode={handleSetViewMode}
						onSelectNodeForAi={onSelectNodeForAi}
					/>
				</>
			)}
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
	onSelectNodeForAi,
	onExportJson,
	onImportJsonText,
	onRootChange
}: MindMapTreeViewerProps) {
	if (machineAtom !== undefined) {
		return (
			<MindMapTreeViewerBody
				machine={machineAtom}
				docScopeKey={resetKey}
				root={root}
				locale={locale}
				surface={surface}
				canvasHeaderSlot={canvasHeaderSlot}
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
				docScopeKey={resetKey}
				root={root}
				locale={locale}
				surface={surface}
				canvasHeaderSlot={canvasHeaderSlot}
				inspectorFooter={inspectorFooter}
				onSelectNodeForAi={onSelectNodeForAi}
				onExportJson={onExportJson}
				onImportJsonText={onImportJsonText}
				onRootChange={onRootChange}
			/>
		</MindMapMachineContext.Provider>
	)
}
