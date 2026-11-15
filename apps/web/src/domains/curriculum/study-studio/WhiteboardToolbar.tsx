import { WHITEBOARD_COLORS, type WhiteboardColor } from "@ahademy/domain"
import { Button } from "@ahademy/ui"
import {
	ArrowUpRight,
	Circle,
	Diamond,
	Download,
	Eraser,
	Hand,
	Minus,
	MousePointer,
	Pencil,
	Redo2,
	RotateCcw,
	Square,
	Type,
	Undo2,
	Upload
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

export interface WhiteboardToolbarProps {
	readonly copy: WhiteboardCopy
	readonly activeTool: WhiteboardToolKind
	readonly strokeColor: WhiteboardColor
	readonly strokeWidth: number
	readonly canUndo: boolean
	readonly canRedo: boolean
	readonly onSelectTool: (tool: WhiteboardToolKind) => void
	readonly onSelectColor: (color: WhiteboardColor) => void
	readonly onSelectStrokeWidth: (width: number) => void
	readonly onUndo: () => void
	readonly onRedo: () => void
	readonly onClear: () => void
	readonly onExportJson?: (() => void) | undefined
	readonly onExportSvg?: (() => void) | undefined
	readonly onTriggerImport?: (() => void) | undefined
}

export function WhiteboardToolbar({
	copy,
	activeTool,
	strokeColor,
	strokeWidth,
	canUndo,
	canRedo,
	onSelectTool,
	onSelectColor,
	onSelectStrokeWidth,
	onUndo,
	onRedo,
	onClear,
	onExportJson,
	onExportSvg,
	onTriggerImport
}: WhiteboardToolbarProps) {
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
