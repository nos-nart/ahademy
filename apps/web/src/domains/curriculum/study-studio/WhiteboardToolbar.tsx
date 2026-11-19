import {
	type StudyStudioSurface,
	WHITEBOARD_COLORS,
	type WhiteboardBackground,
	type WhiteboardColor
} from "@ahademy/domain"
import { Button } from "@ahademy/ui"
import {
	ArrowUpRight,
	Circle,
	Diamond,
	Download,
	Eraser,
	FileCode,
	FileJson,
	Grid3x3,
	Hand,
	Minus,
	MousePointer,
	Pencil,
	Redo2,
	RotateCcw,
	Square,
	Trash2,
	Type,
	Undo2,
	Upload,
	ZoomIn,
	ZoomOut
} from "lucide-react"
import {
	COLOR_SWATCH_CLASSES,
	type WhiteboardCopy,
	type WhiteboardToolKind
} from "./whiteboard-paths"

const TOOL_BUTTONS: ReadonlyArray<{
	readonly id: WhiteboardToolKind
	readonly icon: React.ReactNode
}> = [
	{ id: "select", icon: <MousePointer className="size-3.5" /> },
	{ id: "hand", icon: <Hand className="size-3.5" /> },
	{ id: "freedraw", icon: <Pencil className="size-3.5" /> },
	{ id: "line", icon: <Minus className="size-3.5" /> },
	{ id: "arrow", icon: <ArrowUpRight className="size-3.5" /> },
	{ id: "rectangle", icon: <Square className="size-3.5" /> },
	{ id: "diamond", icon: <Diamond className="size-3.5" /> },
	{ id: "ellipse", icon: <Circle className="size-3.5" /> },
	{ id: "text", icon: <Type className="size-3.5" /> },
	{ id: "eraser", icon: <Eraser className="size-3.5" /> }
]

const STROKE_WIDTH_OPTIONS = [1, 2, 4] as const

function resolveBackgroundLabel(
	background: WhiteboardBackground,
	copy: WhiteboardCopy
): string {
	switch (background) {
		case "dots":
			return copy.backgroundDots
		case "grid":
			return copy.backgroundGrid
		case "none":
			return copy.backgroundNone
	}
}

export interface WhiteboardToolbarProps {
	readonly copy: WhiteboardCopy
	readonly surface?: StudyStudioSurface | undefined
	readonly activeTool: WhiteboardToolKind
	readonly strokeColor: WhiteboardColor
	readonly strokeWidth: number
	readonly background: WhiteboardBackground
	readonly zoom: number
	readonly canUndo: boolean
	readonly canRedo: boolean
	readonly onSelectTool: (tool: WhiteboardToolKind) => void
	readonly onSelectColor: (color: WhiteboardColor) => void
	readonly onSelectStrokeWidth: (width: number) => void
	readonly onCycleBackground: () => void
	readonly onZoomIn: () => void
	readonly onZoomOut: () => void
	readonly onResetView: () => void
	readonly onUndo: () => void
	readonly onRedo: () => void
	readonly onClear: () => void
	readonly onExportJson?: (() => void) | undefined
	readonly onExportSvg?: (() => void) | undefined
	readonly onTriggerImport?: (() => void) | undefined
}

export function WhiteboardToolbar({
	copy,
	surface = "embedded",
	activeTool,
	strokeColor,
	strokeWidth,
	background,
	zoom,
	canUndo,
	canRedo,
	onSelectTool,
	onSelectColor,
	onSelectStrokeWidth,
	onCycleBackground,
	onZoomIn,
	onZoomOut,
	onResetView,
	onUndo,
	onRedo,
	onClear,
	onExportJson,
	onExportSvg,
	onTriggerImport
}: WhiteboardToolbarProps) {
	const zoomPercent = Math.round(zoom * 100)
	const bgLabel = resolveBackgroundLabel(background, copy)

	if (surface === "canvas") {
		return (
			<>
				<div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-3 lg:pl-[calc(0.75rem+var(--studio-safe-left,0px))]">
					<div
						data-slot="whiteboard-toolbar"
						className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border border-border/90 bg-card/95 px-2 py-1.5 shadow-xl backdrop-blur-md"
					>
						<div className="flex items-center gap-0.5">
							{TOOL_BUTTONS.map((tool) => (
								<Button
									key={tool.id}
									type="button"
									size="xs"
									variant={activeTool === tool.id ? "default" : "ghost"}
									data-slot={`whiteboard-tool-${tool.id}`}
									title={copy.tools[tool.id]}
									aria-label={copy.tools[tool.id]}
									onClick={() => onSelectTool(tool.id)}
								>
									{tool.icon}
								</Button>
							))}
						</div>

						<div className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

						<div className="flex items-center gap-1">
							{WHITEBOARD_COLORS.map((color) => {
								const isActiveColor = strokeColor === color
								return (
									<button
										key={color}
										type="button"
										data-slot={`whiteboard-color-${color}`}
										aria-label={color}
										onClick={() => onSelectColor(color)}
										className={`size-4 cursor-pointer rounded-full border transition-transform ${COLOR_SWATCH_CLASSES[color]} ${
											isActiveColor
												? "scale-110 ring-2 ring-primary ring-offset-1"
												: "opacity-75 hover:opacity-100"
										}`}
									/>
								)
							})}
						</div>

						<div className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

						<div className="flex items-center gap-0.5">
							{STROKE_WIDTH_OPTIONS.map((w) => (
								<Button
									key={w}
									type="button"
									size="xs"
									variant={strokeWidth === w ? "secondary" : "ghost"}
									onClick={() => onSelectStrokeWidth(w)}
								>
									{w}px
								</Button>
							))}
						</div>
					</div>
				</div>

				{/* Stack above the centered tool dock below 2xl so islands never collide at 1280px-1440px. */}
				<div
					data-slot="whiteboard-viewport-controls"
					className="absolute right-3 bottom-[4.5rem] z-20 flex max-w-[calc(100vw-1.5rem)] flex-wrap items-center gap-0.5 rounded-2xl border border-border/90 bg-card/95 p-1 shadow-xl backdrop-blur-md 2xl:bottom-4"
				>
					<Button
						type="button"
						size="xs"
						variant="ghost"
						data-slot="whiteboard-zoom-out"
						aria-label={copy.zoomOut}
						title={copy.zoomOut}
						onClick={onZoomOut}
					>
						<ZoomOut className="size-3.5" />
					</Button>
					<Button
						type="button"
						size="xs"
						variant="ghost"
						data-slot="whiteboard-zoom-reset"
						aria-label={copy.resetView}
						title={copy.resetView}
						onClick={onResetView}
						className="min-w-[2.9rem] font-mono text-[11px] tabular-nums"
					>
						{zoomPercent}%
					</Button>
					<Button
						type="button"
						size="xs"
						variant="ghost"
						data-slot="whiteboard-zoom-in"
						aria-label={copy.zoomIn}
						title={copy.zoomIn}
						onClick={onZoomIn}
					>
						<ZoomIn className="size-3.5" />
					</Button>
					<Button
						type="button"
						size="xs"
						variant="ghost"
						data-slot="whiteboard-background-cycle"
						aria-label={`${copy.cycleBackground}: ${bgLabel}`}
						title={`${copy.cycleBackground}: ${bgLabel}`}
						onClick={onCycleBackground}
					>
						<Grid3x3 className="size-3.5" />
					</Button>

					<div className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />

					<Button
						type="button"
						size="xs"
						variant="ghost"
						data-slot="whiteboard-undo"
						disabled={!canUndo}
						aria-label={copy.undo}
						title={copy.undo}
						onClick={onUndo}
					>
						<Undo2 className="size-3.5" />
					</Button>
					<Button
						type="button"
						size="xs"
						variant="ghost"
						data-slot="whiteboard-redo"
						disabled={!canRedo}
						aria-label={copy.redo}
						title={copy.redo}
						onClick={onRedo}
					>
						<Redo2 className="size-3.5" />
					</Button>
					<Button
						type="button"
						size="xs"
						variant="ghost"
						data-slot="whiteboard-clear"
						aria-label={copy.clear}
						title={copy.clear}
						onClick={onClear}
					>
						<Trash2 className="size-3.5" />
					</Button>

					{onExportJson !== undefined ||
					onExportSvg !== undefined ||
					onTriggerImport !== undefined ? (
						<div className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
					) : null}

					{onExportJson !== undefined ? (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							data-slot="whiteboard-export-json-btn"
							aria-label={copy.exportJson}
							title={copy.exportJson}
							onClick={onExportJson}
						>
							<FileJson className="size-3.5" />
						</Button>
					) : null}
					{onExportSvg !== undefined ? (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							data-slot="whiteboard-export-svg-btn"
							aria-label={copy.exportSvg}
							title={copy.exportSvg}
							onClick={onExportSvg}
						>
							<FileCode className="size-3.5" />
						</Button>
					) : null}
					{onTriggerImport !== undefined ? (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							data-slot="whiteboard-import-json-btn"
							aria-label={copy.importJson}
							title={copy.importJson}
							onClick={onTriggerImport}
						>
							<Upload className="size-3.5" />
						</Button>
					) : null}
				</div>
			</>
		)
	}

	return (
		<div
			data-slot="whiteboard-toolbar"
			className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 p-1.5"
		>
			<div className="flex flex-wrap items-center gap-1">
				{TOOL_BUTTONS.map((tool) => (
					<Button
						key={tool.id}
						type="button"
						size="xs"
						variant={activeTool === tool.id ? "default" : "ghost"}
						data-slot={`whiteboard-tool-${tool.id}`}
						title={copy.tools[tool.id]}
						aria-label={copy.tools[tool.id]}
						onClick={() => onSelectTool(tool.id)}
					>
						{tool.icon}
					</Button>
				))}
			</div>

			<div className="flex flex-wrap items-center gap-1.5">
				{WHITEBOARD_COLORS.map((color) => {
					const isActiveColor = strokeColor === color
					return (
						<button
							key={color}
							type="button"
							data-slot={`whiteboard-color-${color}`}
							aria-label={color}
							onClick={() => onSelectColor(color)}
							className={`size-5 cursor-pointer rounded-full border transition-transform ${COLOR_SWATCH_CLASSES[color]} ${
								isActiveColor
									? "scale-110 ring-2 ring-primary ring-offset-1"
									: "opacity-75 hover:opacity-100"
							}`}
						/>
					)
				})}

				<div className="mx-1 h-4 w-px bg-border" />

				{STROKE_WIDTH_OPTIONS.map((w) => (
					<Button
						key={w}
						type="button"
						size="xs"
						variant={strokeWidth === w ? "secondary" : "ghost"}
						onClick={() => onSelectStrokeWidth(w)}
					>
						{w}px
					</Button>
				))}

				<div className="mx-1 h-4 w-px bg-border" />

				<Button
					type="button"
					size="xs"
					variant="ghost"
					data-slot="whiteboard-background-cycle"
					aria-label={`${copy.cycleBackground}: ${bgLabel}`}
					title={`${copy.cycleBackground}: ${bgLabel}`}
					onClick={onCycleBackground}
				>
					<Grid3x3 className="size-3.5" />
				</Button>
				<Button
					type="button"
					size="xs"
					variant="ghost"
					data-slot="whiteboard-zoom-out"
					aria-label={copy.zoomOut}
					title={copy.zoomOut}
					onClick={onZoomOut}
				>
					<ZoomOut className="size-3.5" />
				</Button>
				<Button
					type="button"
					size="xs"
					variant="ghost"
					data-slot="whiteboard-zoom-reset"
					aria-label={copy.resetView}
					title={copy.resetView}
					onClick={onResetView}
					className="font-mono text-[11px] tabular-nums"
				>
					{zoomPercent}%
				</Button>
				<Button
					type="button"
					size="xs"
					variant="ghost"
					data-slot="whiteboard-zoom-in"
					aria-label={copy.zoomIn}
					title={copy.zoomIn}
					onClick={onZoomIn}
				>
					<ZoomIn className="size-3.5" />
				</Button>

				<div className="mx-1 h-4 w-px bg-border" />

				<Button
					type="button"
					size="xs"
					variant="ghost"
					data-slot="whiteboard-undo"
					disabled={!canUndo}
					aria-label={copy.undo}
					onClick={onUndo}
				>
					<Undo2 className="size-3.5" />
				</Button>
				<Button
					type="button"
					size="xs"
					variant="ghost"
					data-slot="whiteboard-redo"
					disabled={!canRedo}
					aria-label={copy.redo}
					onClick={onRedo}
				>
					<Redo2 className="size-3.5" />
				</Button>
				<Button
					type="button"
					size="xs"
					variant="outline"
					data-slot="whiteboard-clear"
					onClick={onClear}
				>
					<RotateCcw className="mr-1 size-3.5" />
					{copy.clear}
				</Button>
				{onExportJson !== undefined ? (
					<Button
						type="button"
						size="xs"
						variant="outline"
						data-slot="whiteboard-export-json-btn"
						onClick={onExportJson}
					>
						<Download className="mr-1 size-3.5" />
						{copy.exportJson}
					</Button>
				) : null}
				{onExportSvg !== undefined ? (
					<Button
						type="button"
						size="xs"
						variant="ghost"
						data-slot="whiteboard-export-svg-btn"
						onClick={onExportSvg}
					>
						<Download className="mr-1 size-3.5" />
						{copy.exportSvg}
					</Button>
				) : null}
				{onTriggerImport !== undefined ? (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="whiteboard-import-json-btn"
						onClick={onTriggerImport}
					>
						<Upload className="mr-1 size-3.5" />
						{copy.importJson}
					</Button>
				) : null}
			</div>
		</div>
	)
}
