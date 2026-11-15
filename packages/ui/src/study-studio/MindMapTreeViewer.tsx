import {
	collectAllMindMapBranchIds,
	encodeMindMapExportPayload,
	layoutMindMapTree,
	MIND_MAP_NODE_HEIGHT,
	MIND_MAP_TOGGLE_SIZE,
	type MindMapNode,
	MindMapViewerEvents,
	MindMapViewerMachine,
	resolveMindMapNodePath
} from "@ahademy/domain"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import {
	ChevronLeft,
	ChevronRight,
	Download,
	Maximize2,
	Minimize2,
	RotateCcw,
	Sparkles,
	Upload,
	ZoomIn,
	ZoomOut
} from "lucide-react"
import { useMemo, useRef } from "react"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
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

export interface MindMapTreeViewerProps {
	readonly resetKey: string
	readonly root: MindMapNode
	readonly locale?: "vi" | "en" | undefined
	readonly onSelectNodeForAi?:
		| ((payload: {
				readonly node: MindMapNode
				readonly breadcrumb: string
		  }) => void)
		| undefined
	readonly onExportJson?: (() => void) | undefined
	readonly onImportJsonText?: ((rawJson: string) => void) | undefined
}

const MindMapMachineContext = createMachineContext(
	({ input }: { readonly input: MindMapNode }) =>
		AtomMachine.make(MindMapViewerMachine, input)
)

const DEPTH_BADGE_CLASSES = [
	"border-primary bg-primary/15 text-foreground font-bold",
	"border-sky-500/50 bg-sky-500/10 text-foreground font-semibold",
	"border-emerald-500/50 bg-emerald-500/10 text-foreground",
	"border-amber-500/50 bg-amber-500/10 text-foreground"
] as const

const DEFAULT_EXPANDED_IDS: ReadonlyArray<string> = ["0", "0.0", "0.1"]

const COPY = {
	vi: {
		expandAll: "Mở toàn bộ nhánh",
		collapseAll: "Thu gọn nhánh",
		zoomIn: "Phóng to",
		zoomOut: "Thu nhỏ",
		resetView: "Căn giữa sơ đồ",
		exportJson: "Xuất sơ đồ (.json)",
		importJson: "Nhập sơ đồ",
		askAi: "Hỏi AI về nhánh này",
		hint: "Nhấn vào từng nút để xem chi tiết công thức hoặc hỏi Gia sư AI; nhấn nút tròn (+/-) để đóng/mở nhánh con."
	},
	en: {
		expandAll: "Expand all",
		collapseAll: "Collapse all",
		zoomIn: "Zoom in",
		zoomOut: "Zoom out",
		resetView: "Reset view",
		exportJson: "Export (.json)",
		importJson: "Import mind map",
		askAi: "Ask AI about this branch",
		hint: "Click any node to inspect details or ask the AI Tutor; click the round toggle to expand or collapse branches."
	}
} as const

function MindMapTreeViewerBody({
	root,
	locale,
	onSelectNodeForAi,
	onExportJson,
	onImportJsonText
}: {
	readonly root: MindMapNode
	readonly locale: "vi" | "en"
	readonly onSelectNodeForAi?:
		| ((payload: {
				readonly node: MindMapNode
				readonly breadcrumb: string
		  }) => void)
		| undefined
	readonly onExportJson?: (() => void) | undefined
	readonly onImportJsonText?: ((rawJson: string) => void) | undefined
}) {
	const copy = COPY[locale]
	const importInputRef = useRef<HTMLInputElement | null>(null)
	const allBranchIds = useMemo(() => collectAllMindMapBranchIds(root), [root])
	const machine = MindMapMachineContext.useMachine()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined

	const expandedIdsList = rootSnapshot?.expandedIds ?? DEFAULT_EXPANDED_IDS
	const expandedIds = useMemo(
		() => new Set(expandedIdsList),
		[expandedIdsList]
	)
	const selectedNodeId = rootSnapshot?.selectedNodeId ?? "0"
	const zoom = rootSnapshot?.zoom ?? 1
	const panX = rootSnapshot?.panX ?? 0
	const panY = rootSnapshot?.panY ?? 0

	const layout = useMemo(
		() => layoutMindMapTree(root, expandedIds),
		[root, expandedIds]
	)
	const allOpen = expandedIds.size >= allBranchIds.length
	const selectedTrail = useMemo(
		() => resolveMindMapNodePath(root, selectedNodeId),
		[root, selectedNodeId]
	)
	const activeNode = selectedTrail[selectedTrail.length - 1] ?? root
	const breadcrumb = selectedTrail
		.map((n) => formatReadableMathLabel(n.label))
		.join(" › ")
	const panOriginRef = useRef<{ readonly x: number; readonly y: number } | null>(
		null
	)

	const handleDefaultExport = () => {
		if (onExportJson !== undefined) {
			onExportJson()
			return
		}
		if (typeof document === "undefined" || typeof URL === "undefined") {
			return
		}
		const payload = encodeMindMapExportPayload({ root, title: root.label })
		const blob = new Blob([payload], { type: "application/json" })
		const url = URL.createObjectURL(blob)
		const anchor = document.createElement("a")
		anchor.href = url
		anchor.download = "mindmap.ahademy.json"
		anchor.click()
		URL.revokeObjectURL(url)
	}

	return (
		<div
			data-slot="mind-map-tree-viewer"
			className="flex flex-col gap-3 rounded border-2 border-border bg-card p-4"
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
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-xs text-muted-foreground">{copy.hint}</p>
				<div className="flex flex-wrap items-center gap-1.5">
					<Button
						type="button"
						variant="outline"
						size="xs"
						data-slot="mind-map-expand-all"
						onClick={() =>
							send(
								allOpen
									? MindMapViewerEvents.CollapseAll()
									: MindMapViewerEvents.ExpandAll({
											allBranchIds: [...allBranchIds]
										})
							)
						}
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
						onClick={() =>
							send(MindMapViewerEvents.AdjustZoom({ delta: 0.15 }))
						}
					>
						<ZoomIn className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="outline"
						size="xs"
						aria-label={copy.zoomOut}
						onClick={() =>
							send(MindMapViewerEvents.AdjustZoom({ delta: -0.15 }))
						}
					>
						<ZoomOut className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="xs"
						aria-label={copy.resetView}
						onClick={() => send(MindMapViewerEvents.ResetView())}
					>
						<RotateCcw className="size-3.5" />
					</Button>
					<Button
						type="button"
						variant="outline"
						size="xs"
						data-slot="mindmap-export-json-btn"
						onClick={handleDefaultExport}
					>
						<Download className="mr-1 size-3.5" />
						{copy.exportJson}
					</Button>
					{onImportJsonText !== undefined ? (
						<Button
							type="button"
							variant="secondary"
							size="xs"
							data-slot="mindmap-import-json-btn"
							onClick={() => importInputRef.current?.click()}
						>
							<Upload className="mr-1 size-3.5" />
							{copy.importJson}
						</Button>
					) : null}
				</div>
			</div>

			<div
				data-slot="mind-map-canvas-viewport"
				className="relative min-h-[22rem] w-full cursor-grab overflow-auto rounded border border-border bg-muted/20 active:cursor-grabbing"
				style={{
					backgroundImage:
						"radial-gradient(circle, currentColor 0.75px, transparent 0.75px)",
					backgroundSize: "18px 18px"
				}}
				onPointerDown={(event) => {
					const targetEl = event.target as HTMLElement | null
					if (targetEl?.closest("button") !== null) {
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
				<div
					className="relative origin-top-left transition-transform duration-200"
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
						const depthStyle =
							DEPTH_BADGE_CLASSES[placed.depth % DEPTH_BADGE_CLASSES.length] ??
							DEPTH_BADGE_CLASSES[0]
						const readableLabel = formatReadableMathLabel(placed.node.label)
						return (
							<div
								key={placed.node.id}
								className="absolute top-0 left-0 flex items-center gap-1.5 transition-transform duration-200"
								style={{
									transform: `translate(${placed.x}px, ${placed.y}px)`
								}}
							>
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
									style={{
										width: placed.width,
										height: MIND_MAP_NODE_HEIGHT
									}}
									className={cn(
										"cursor-pointer truncate rounded border-2 px-3.5 text-left text-xs transition-all outline-none",
										depthStyle,
										isSelected && "ring-2 ring-primary ring-offset-1"
									)}
									title={readableLabel}
								>
									{readableLabel}
								</button>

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
										className="flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs hover:bg-muted"
									>
										{placed.expanded ? (
											<ChevronLeft className="size-3.5" />
										) : (
											<ChevronRight className="size-3.5" />
										)}
									</button>
								) : null}
							</div>
						)
					})}
				</div>
			</div>

			<div
				data-slot="mind-map-selected-inspector"
				className="flex flex-col justify-between gap-3 rounded border border-border bg-muted/40 p-3.5 sm:flex-row sm:items-center"
			>
				<div className="min-w-0 flex-1 space-y-1">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="outline">{breadcrumb}</Badge>
					</div>
					{activeNode.detailMarkdown !== undefined && (
						<div className="text-sm text-foreground">
							<StemMarkdownRenderer markdown={activeNode.detailMarkdown} />
						</div>
					)}
				</div>

				{onSelectNodeForAi !== undefined && (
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
				)}
			</div>
		</div>
	)
}

export function MindMapTreeViewer({
	resetKey,
	root,
	locale = "vi",
	onSelectNodeForAi,
	onExportJson,
	onImportJsonText
}: MindMapTreeViewerProps) {
	return (
		<MindMapMachineContext.Provider key={resetKey} input={root}>
			<MindMapTreeViewerBody
				root={root}
				locale={locale}
				onSelectNodeForAi={onSelectNodeForAi}
				onExportJson={onExportJson}
				onImportJsonText={onImportJsonText}
			/>
		</MindMapMachineContext.Provider>
	)
}
