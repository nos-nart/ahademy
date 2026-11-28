import {
	type StudyStudioSurface,
	WHITEBOARD_COLORS,
	WHITEBOARD_STROKE_STYLES,
	type WhiteboardBackground,
	type WhiteboardColor,
	type WhiteboardStrokeStyle
} from "@ahademy/domain"
import {
	Button,
	ButtonGroup,
	buttonVariants,
	UiAlertDialog,
	UiSegmentedControl,
	UiToolbar
} from "@ahademy/ui"
import {
	ArrowUpRight,
	Circle,
	Diamond,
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
	{ id: "select", icon: <MousePointer className="size-3.5" aria-hidden="true" /> },
	{ id: "hand", icon: <Hand className="size-3.5" aria-hidden="true" /> },
	{ id: "freedraw", icon: <Pencil className="size-3.5" aria-hidden="true" /> },
	{ id: "line", icon: <Minus className="size-3.5" aria-hidden="true" /> },
	{ id: "arrow", icon: <ArrowUpRight className="size-3.5" aria-hidden="true" /> },
	{ id: "rectangle", icon: <Square className="size-3.5" aria-hidden="true" /> },
	{ id: "diamond", icon: <Diamond className="size-3.5" aria-hidden="true" /> },
	{ id: "ellipse", icon: <Circle className="size-3.5" aria-hidden="true" /> },
	{ id: "text", icon: <Type className="size-3.5" aria-hidden="true" /> },
	{ id: "eraser", icon: <Eraser className="size-3.5" aria-hidden="true" /> }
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

function WhiteboardClearAction({
	copy,
	variant,
	iconOnly,
	onClear
}: {
	readonly copy: WhiteboardCopy
	readonly variant: "secondary" | "outline"
	readonly iconOnly: boolean
	readonly onClear: () => void
}) {
	return (
		<UiAlertDialog.Root>
			<UiAlertDialog.Trigger
				data-slot="whiteboard-clear"
				aria-label={copy.clear}
				title={copy.clear}
				className={buttonVariants({
					variant,
					size: "xs",
					className: iconOnly ? "h-8 px-2" : undefined
				})}
			>
				{iconOnly ? (
					<Trash2 className="size-3.5" aria-hidden="true" />
				) : (
					<>
						<RotateCcw className="mr-1 size-3.5" aria-hidden="true" />
						{copy.clear}
					</>
				)}
			</UiAlertDialog.Trigger>
			<UiAlertDialog.Content>
				<UiAlertDialog.Title>{copy.clearConfirmTitle}</UiAlertDialog.Title>
				<UiAlertDialog.Description>
					{copy.clearConfirmDescription}
				</UiAlertDialog.Description>
				<UiAlertDialog.Footer>
					<UiAlertDialog.Close value="cancel" variant="secondary">
						{copy.clearCancelAction}
					</UiAlertDialog.Close>
					<UiAlertDialog.Close
						value="confirm"
						variant="destructive"
						agentConfirm="Clears all shapes from the whiteboard"
						action={onClear}
					>
						{copy.clearConfirmAction}
					</UiAlertDialog.Close>
				</UiAlertDialog.Footer>
			</UiAlertDialog.Content>
		</UiAlertDialog.Root>
	)
}

function parseWhiteboardStrokeStyle(
	value: string | null
): WhiteboardStrokeStyle | undefined {
	if (value === "solid" || value === "dashed" || value === "dotted") {
		return value
	}
	return undefined
}

function StrokeStyleControl({
	copy,
	surface,
	strokeStyle,
	onSelectStrokeStyle
}: {
	readonly copy: WhiteboardCopy
	readonly surface: StudyStudioSurface
	readonly strokeStyle: WhiteboardStrokeStyle
	readonly onSelectStrokeStyle: (strokeStyle: WhiteboardStrokeStyle) => void
}) {
	return (
		<UiSegmentedControl.Root
			aria-label={copy.strokeStyleGroupAria}
			dataControlId="whiteboard-stroke-style"
			value={strokeStyle}
			onValueChange={(nextValue) => {
				const parsed = parseWhiteboardStrokeStyle(nextValue)
				if (parsed !== undefined) {
					onSelectStrokeStyle(parsed)
				}
			}}
			className={surface === "canvas" ? "h-8" : "h-7"}
		>
			{WHITEBOARD_STROKE_STYLES.map((style) => (
				<UiSegmentedControl.Item
					key={style}
					value={style}
					dataItemId={`whiteboard-stroke-style-${style}`}
					title={
						style === "dashed"
							? `${copy.strokeStyles[style]} (D)`
							: copy.strokeStyles[style]
					}
					className="h-full px-2"
				>
					<svg
						viewBox="0 0 18 14"
						className="h-3.5 w-4.5"
						aria-hidden="true"
					>
						<line
							x1="1.5"
							y1="7"
							x2="16.5"
							y2="7"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeDasharray={
								style === "dashed"
									? "4 3.5"
									: style === "dotted"
										? "1 3.5"
										: undefined
							}
						/>
					</svg>
					<span className="sr-only">{copy.strokeStyles[style]}</span>
				</UiSegmentedControl.Item>
			))}
		</UiSegmentedControl.Root>
	)
}

export interface WhiteboardToolbarProps {
	readonly copy: WhiteboardCopy
	readonly surface?: StudyStudioSurface | undefined
	readonly activeTool: WhiteboardToolKind
	readonly strokeColor: WhiteboardColor
	readonly strokeWidth: number
	readonly strokeStyle: WhiteboardStrokeStyle
	readonly background: WhiteboardBackground
	readonly zoom: number
	readonly canUndo: boolean
	readonly canRedo: boolean
	readonly onSelectTool: (tool: WhiteboardToolKind) => void
	readonly onInsertMath?: (() => void) | undefined
	readonly onSelectColor: (color: WhiteboardColor) => void
	readonly onSelectStrokeWidth: (width: number) => void
	readonly onSelectStrokeStyle: (strokeStyle: WhiteboardStrokeStyle) => void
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
	strokeStyle,
	background,
	zoom,
	canUndo,
	canRedo,
	onSelectTool,
	onInsertMath,
	onSelectColor,
	onSelectStrokeWidth,
	onSelectStrokeStyle,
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
			<div
				data-slot="whiteboard-bottom-dock"
				className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-3"
			>
				<div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2">
					<UiToolbar.Root
						aria-label={copy.toolbarAria}
						className="max-w-full justify-center gap-2"
					>
						<div
							data-slot="whiteboard-toolbar"
							className="flex max-w-full flex-wrap items-center justify-center gap-2"
						>
							<ButtonGroup>
								{TOOL_BUTTONS.map((tool) => (
									<UiToolbar.Button
										key={tool.id}
										dataSlot={`whiteboard-tool-${tool.id}`}
										title={copy.tools[tool.id]}
										aria-label={copy.tools[tool.id]}
										aria-pressed={activeTool === tool.id}
										onClick={() => onSelectTool(tool.id)}
										className={buttonVariants({
											variant: activeTool === tool.id ? "default" : "secondary",
											size: "xs",
											className: "h-8 px-2"
										})}
									>
										{tool.icon}
									</UiToolbar.Button>
								))}
								{onInsertMath !== undefined ? (
									<UiToolbar.Button
										dataSlot="whiteboard-tool-math"
										title={copy.insertMath}
										aria-label={copy.insertMath}
										onClick={onInsertMath}
										className={buttonVariants({
											variant: "secondary",
											size: "xs",
											className: "h-8 px-2 font-serif text-xs font-semibold italic"
										})}
									>
										fx
									</UiToolbar.Button>
								) : null}
							</ButtonGroup>

							<div className="flex h-8 items-center gap-1.5 rounded border-2 border-border bg-secondary px-2.5 elevate">
								{WHITEBOARD_COLORS.map((color) => {
									const isActiveColor = strokeColor === color
									return (
										<button
											key={color}
											type="button"
											data-slot={`whiteboard-color-${color}`}
											aria-label={copy.colors[color]}
											title={copy.colors[color]}
											aria-pressed={isActiveColor}
											onClick={() => onSelectColor(color)}
											className={`size-4 cursor-pointer rounded-full border transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${COLOR_SWATCH_CLASSES[color]} ${
												isActiveColor
													? "scale-110 ring-2 ring-primary-border ring-offset-1"
													: "opacity-75 hover:opacity-100"
											}`}
										/>
									)
								})}
							</div>

							<ButtonGroup>
								{STROKE_WIDTH_OPTIONS.map((w) => (
									<Button
										key={w}
										type="button"
										size="xs"
										variant={strokeWidth === w ? "default" : "secondary"}
										className="h-8 px-2.5"
										onClick={() => onSelectStrokeWidth(w)}
									>
										{w}px
									</Button>
								))}
							</ButtonGroup>
						</div>
					</UiToolbar.Root>

					<StrokeStyleControl
						copy={copy}
						surface={surface}
						strokeStyle={strokeStyle}
						onSelectStrokeStyle={onSelectStrokeStyle}
					/>

					<div data-slot="whiteboard-viewport-controls" className="max-w-full">
						<ButtonGroup className="max-w-full flex-wrap">
							<Button
								type="button"
								size="xs"
								variant="secondary"
								className="h-8 px-2"
								data-slot="whiteboard-zoom-out"
								aria-label={copy.zoomOut}
								title={copy.zoomOut}
								onClick={onZoomOut}
							>
								<ZoomOut className="size-3.5" aria-hidden="true" />
							</Button>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="whiteboard-zoom-reset"
								aria-label={copy.resetView}
								title={copy.resetView}
								onClick={onResetView}
								className="h-8 min-w-[3.1rem] px-2 font-mono text-[11px] tabular-nums"
							>
								{zoomPercent}%
							</Button>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								className="h-8 px-2"
								data-slot="whiteboard-zoom-in"
								aria-label={copy.zoomIn}
								title={copy.zoomIn}
								onClick={onZoomIn}
							>
								<ZoomIn className="size-3.5" aria-hidden="true" />
							</Button>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								className="h-8 px-2"
								data-slot="whiteboard-background-cycle"
								aria-label={`${copy.cycleBackground}: ${bgLabel}`}
								title={`${copy.cycleBackground}: ${bgLabel}`}
								onClick={onCycleBackground}
							>
								<Grid3x3 className="size-3.5" aria-hidden="true" />
							</Button>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								className="h-8 px-2"
								data-slot="whiteboard-undo"
								disabled={!canUndo}
								aria-label={copy.undo}
								title={copy.undo}
								onClick={onUndo}
							>
								<Undo2 className="size-3.5" aria-hidden="true" />
							</Button>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								className="h-8 px-2"
								data-slot="whiteboard-redo"
								disabled={!canRedo}
								aria-label={copy.redo}
								title={copy.redo}
								onClick={onRedo}
							>
								<Redo2 className="size-3.5" aria-hidden="true" />
							</Button>
							<WhiteboardClearAction
								copy={copy}
								variant="secondary"
								iconOnly={true}
								onClear={onClear}
							/>
							{onExportJson !== undefined ? (
								<Button
									type="button"
									size="xs"
									variant="secondary"
									className="h-8 px-2"
									data-slot="whiteboard-export-json-btn"
									aria-label={copy.exportJson}
									title={copy.exportJson}
									onClick={onExportJson}
								>
									<FileJson className="size-3.5" aria-hidden="true" />
								</Button>
							) : null}
							{onExportSvg !== undefined ? (
								<Button
									type="button"
									size="xs"
									variant="secondary"
									className="h-8 px-2"
									data-slot="whiteboard-export-svg-btn"
									aria-label={copy.exportSvg}
									title={copy.exportSvg}
									onClick={onExportSvg}
								>
									<FileCode className="size-3.5" aria-hidden="true" />
								</Button>
							) : null}
							{onTriggerImport !== undefined ? (
								<Button
									type="button"
									size="xs"
									variant="secondary"
									className="h-8 px-2"
									data-slot="whiteboard-import-json-btn"
									aria-label={copy.importJson}
									title={copy.importJson}
									onClick={onTriggerImport}
								>
									<Upload className="size-3.5" aria-hidden="true" />
								</Button>
							) : null}
						</ButtonGroup>
					</div>
				</div>
			</div>
		)
	}

	return (
		<div
			data-slot="whiteboard-toolbar"
			className="flex flex-wrap items-center justify-between gap-2 rounded border-2 border-border bg-muted/40 p-1.5"
		>
			<UiToolbar.Root aria-label={copy.toolbarAria} className="gap-1">
				{TOOL_BUTTONS.map((tool) => (
					<UiToolbar.Button
						key={tool.id}
						dataSlot={`whiteboard-tool-${tool.id}`}
						title={copy.tools[tool.id]}
						aria-label={copy.tools[tool.id]}
						aria-pressed={activeTool === tool.id}
						onClick={() => onSelectTool(tool.id)}
						className={buttonVariants({
							variant: activeTool === tool.id ? "default" : "ghost",
							size: "xs"
						})}
					>
						{tool.icon}
					</UiToolbar.Button>
				))}
				{onInsertMath !== undefined ? (
					<UiToolbar.Button
						dataSlot="whiteboard-tool-math"
						title={copy.insertMath}
						aria-label={copy.insertMath}
						onClick={onInsertMath}
						className={buttonVariants({
							variant: "ghost",
							size: "xs",
							className: "font-serif text-xs font-semibold italic"
						})}
					>
						fx
					</UiToolbar.Button>
				) : null}
			</UiToolbar.Root>

			<div className="flex flex-wrap items-center gap-1.5">
				{WHITEBOARD_COLORS.map((color) => {
					const isActiveColor = strokeColor === color
					return (
						<button
							key={color}
							type="button"
							data-slot={`whiteboard-color-${color}`}
							aria-label={copy.colors[color]}
							title={copy.colors[color]}
							aria-pressed={isActiveColor}
							onClick={() => onSelectColor(color)}
							className={`size-5 cursor-pointer rounded-full border transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${COLOR_SWATCH_CLASSES[color]} ${
								isActiveColor
									? "scale-110 ring-2 ring-primary-border ring-offset-1"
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

				<StrokeStyleControl
					copy={copy}
					surface={surface}
					strokeStyle={strokeStyle}
					onSelectStrokeStyle={onSelectStrokeStyle}
				/>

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
					<Grid3x3 className="size-3.5" aria-hidden="true" />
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
					<ZoomOut className="size-3.5" aria-hidden="true" />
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
					<ZoomIn className="size-3.5" aria-hidden="true" />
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
					<Undo2 className="size-3.5" aria-hidden="true" />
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
					<Redo2 className="size-3.5" aria-hidden="true" />
				</Button>
				<WhiteboardClearAction
					copy={copy}
					variant="outline"
					iconOnly={false}
					onClear={onClear}
				/>
				{onExportJson !== undefined ? (
					<Button
						type="button"
						size="xs"
						variant="outline"
						data-slot="whiteboard-export-json-btn"
						onClick={onExportJson}
					>
						<FileJson className="mr-1 size-3.5" aria-hidden="true" />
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
						<FileCode className="mr-1 size-3.5" aria-hidden="true" />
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
						<Upload className="mr-1 size-3.5" aria-hidden="true" />
						{copy.importJson}
					</Button>
				) : null}
			</div>
		</div>
	)
}
