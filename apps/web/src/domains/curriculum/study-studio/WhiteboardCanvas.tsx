import {
	createWhiteboardElementsMap,
	getWhiteboardElementBounds,
	type StudyStudioSurface,
	type WhiteboardBackground,
	type WhiteboardElement,
	type WhiteboardScene
} from "@ahademy/domain"
import { hasRenderableMath, StemMarkdownRenderer, toSvgSafeId } from "@ahademy/ui"
import { memo, type ReactNode, useId } from "react"
import {
	COLOR_LABEL_CSS,
	COLOR_STROKE_CSS,
	describeWhiteboardElementPaths,
	resolveFiniteStrokeWidth,
	resolveFiniteWhiteboardView,
	type WhiteboardShapeDescription
} from "./whiteboard-paths"

// Committed unbound WhiteboardElement instances are immutable across renders,
// while bound arrows depend on target positions and active drafts allocate on each move.
const elementPathsCache = new WeakMap<
	WhiteboardElement,
	WhiteboardShapeDescription
>()

function getCachedWhiteboardElementPaths(
	element: WhiteboardElement,
	elementsById: ReadonlyMap<string, WhiteboardElement>,
	isDraft: boolean
): WhiteboardShapeDescription {
	const isBoundArrow =
		element.type === "arrow" &&
		(element.startBinding != null || element.endBinding != null)
	if (isDraft || isBoundArrow) {
		return describeWhiteboardElementPaths(element, elementsById, isDraft)
	}
	const cached = elementPathsCache.get(element)
	if (cached !== undefined) {
		return cached
	}
	const described = describeWhiteboardElementPaths(element, elementsById, false)
	elementPathsCache.set(element, described)
	return described
}

const WhiteboardMathLabel = memo(function WhiteboardMathLabel({
	elementId,
	text,
	x,
	y,
	width,
	height,
	angle,
	fontSize,
	stroke,
	opacity
}: {
	readonly elementId: string
	readonly text: string
	readonly x: number
	readonly y: number
	readonly width: number
	readonly height: number
	readonly angle: number
	readonly fontSize: number
	readonly stroke: string
	readonly opacity: number
}) {
	const transform =
		angle !== 0
			? `translate(${x}px, ${y}px) translate(${width / 2}px, ${height / 2}px) rotate(${angle}deg) translate(${-width / 2}px, ${-height / 2}px)`
			: `translate(${x}px, ${y}px)`
	return (
		<div
			data-slot="whiteboard-math-label"
			data-whiteboard-element={elementId}
			style={{
				position: "absolute",
				left: 0,
				top: 0,
				transformOrigin: "0 0",
				transform,
				opacity,
				color: stroke,
				fontSize: `${fontSize}px`,
				lineHeight: 1.25
			}}
			className="pointer-events-none inline-block select-none whitespace-nowrap font-semibold"
		>
			<StemMarkdownRenderer markdown={text} />
		</div>
	)
})

const DOT_GRID_TIERS = [
	{ multiplier: 1, radius: 1.05, maxOpacity: 0.22 },
	{ multiplier: 5, radius: 1.35, maxOpacity: 0.3 },
	{ multiplier: 25, radius: 1.75, maxOpacity: 0.34 }
] as const

const SQUARE_GRID_TIERS = [
	{ multiplier: 1, maxOpacity: 0.13 },
	{ multiplier: 5, maxOpacity: 0.22 }
] as const

const DOT_BASE_STEP = 20
const GRID_BASE_STEP = 24

function positiveModulo(value: number, modulus: number): number {
	if (modulus <= 0 || !Number.isFinite(modulus)) {
		return 0
	}
	return ((value % modulus) + modulus) % modulus
}

function renderEmbeddedShapeLabel(
	label: string,
	centerX: number,
	centerY: number,
	fontSize: number,
	fill: string,
	withHalo: boolean
) {
	const trimmed = label.trim()
	if (trimmed.length === 0) {
		return null
	}
	const lines = trimmed.split("\n")
	const lineHeight = fontSize * 1.25
	const startY = centerY - ((lines.length - 1) * lineHeight) / 2
	return (
		<text
			textAnchor="middle"
			fill={fill}
			fontSize={fontSize}
			paintOrder={withHalo ? "stroke" : undefined}
			stroke={withHalo ? "var(--color-background)" : undefined}
			strokeWidth={withHalo ? 3.5 : undefined}
			strokeLinejoin={withHalo ? "round" : undefined}
			strokeOpacity={withHalo ? 0.92 : undefined}
			className="pointer-events-none select-none font-sans font-semibold"
		>
			{lines.map((line, idx) => (
				<tspan
					key={`${idx}-${line}`}
					x={centerX}
					y={startY + idx * lineHeight}
					dominantBaseline="central"
				>
					{line}
				</tspan>
			))}
		</text>
	)
}

function renderArrowLabelPill(
	label: string,
	centerX: number,
	centerY: number,
	fontSize: number,
	textFill: string,
	borderStroke: string
) {
	const trimmed = label.trim()
	if (trimmed.length === 0) {
		return null
	}
	const lines = trimmed.split("\n")
	const lineHeight = fontSize * 1.25
	const maxChars = Math.max(1, ...lines.map((line) => Array.from(line).length))
	const pillW = maxChars * fontSize * 0.62 + 14
	const pillH = lines.length * lineHeight + 6
	const startY = centerY - ((lines.length - 1) * lineHeight) / 2
	return (
		<g className="pointer-events-none select-none">
			<rect
				x={centerX - pillW / 2}
				y={centerY - pillH / 2}
				width={pillW}
				height={pillH}
				rx={4}
				fill="var(--color-background)"
				fillOpacity={0.94}
				stroke={borderStroke}
				strokeOpacity={0.3}
				strokeWidth={1}
			/>
			<text
				textAnchor="middle"
				fill={textFill}
				fontSize={fontSize}
				className="font-sans font-medium"
			>
				{lines.map((line, idx) => (
					<tspan
						key={`${idx}-${line}`}
						x={centerX}
						y={startY + idx * lineHeight}
						dominantBaseline="central"
					>
						{line}
					</tspan>
				))}
			</text>
		</g>
	)
}

export interface WhiteboardCanvasProps {
	readonly background: WhiteboardBackground
	readonly elements: ReadonlyArray<WhiteboardElement>
	readonly view?: WhiteboardScene["view"] | undefined
	readonly surface?: StudyStudioSurface | undefined
	readonly draftElementId?: string | null | undefined
	readonly selectedIds?: ReadonlyArray<string> | undefined
	readonly eraserTrailPathRef?:
		| React.RefObject<SVGPathElement | null>
		| undefined
	readonly viewportGroupRef?: React.RefObject<SVGGElement | null> | undefined
	readonly mathOverlayLayerRef?:
		| React.RefObject<HTMLDivElement | null>
		| undefined
	readonly containerRef?:
		| React.RefCallback<HTMLDivElement>
		| React.RefObject<HTMLDivElement | null>
		| undefined
	readonly textComposerOverlay?: ReactNode | undefined
	readonly onPointerDown: (event: React.PointerEvent<SVGSVGElement>) => void
	readonly onPointerMove: (event: React.PointerEvent<SVGSVGElement>) => void
	readonly onPointerUp: (event: React.PointerEvent<SVGSVGElement>) => void
	readonly onPointerCancel?:
		| ((event: React.PointerEvent<SVGSVGElement>) => void)
		| undefined
}

function computeGridPatternMetrics(
	baseStep: number,
	multiplier: number,
	viewZoom: number,
	maxOpacity: number,
	viewX: number,
	viewY: number,
	pad: number
) {
	const step = baseStep * multiplier * viewZoom
	const fade = Math.max(0, Math.min(1, (step - 8) / 14))
	return {
		step,
		opacity: Math.round(maxOpacity * fade * 1000) / 1000,
		offsetX: positiveModulo(viewX - pad, step),
		offsetY: positiveModulo(viewY - pad, step)
	}
}

function WhiteboardDotsGrid({
	patternPrefix,
	viewX,
	viewY,
	viewZoom
}: {
	readonly patternPrefix: string
	readonly viewX: number
	readonly viewY: number
	readonly viewZoom: number
}) {
	return (
		<g data-slot="whiteboard-grid-layer" className="pointer-events-none">
			<defs>
				{DOT_GRID_TIERS.map((tier, idx) => {
					const m = computeGridPatternMetrics(
						DOT_BASE_STEP,
						tier.multiplier,
						viewZoom,
						tier.maxOpacity,
						viewX,
						viewY,
						tier.radius
					)
					return (
						<pattern
							key={tier.multiplier}
							id={`${patternPrefix}-dot-${idx}`}
							data-whiteboard-grid-step={m.step}
							data-whiteboard-grid-pad={tier.radius}
							x={m.offsetX}
							y={m.offsetY}
							width={m.step}
							height={m.step}
							patternUnits="userSpaceOnUse"
						>
							<circle
								cx={tier.radius}
								cy={tier.radius}
								r={tier.radius}
								fill="currentColor"
								fillOpacity={m.opacity}
							/>
						</pattern>
					)
				})}
			</defs>
			{DOT_GRID_TIERS.map((tier, idx) => {
				const step = DOT_BASE_STEP * tier.multiplier * viewZoom
				if (step <= 8) {
					return null
				}
				return (
					<rect
						key={tier.multiplier}
						width="100%"
						height="100%"
						fill={`url(#${patternPrefix}-dot-${idx})`}
					/>
				)
			})}
		</g>
	)
}

function WhiteboardSquareGrid({
	patternPrefix,
	viewX,
	viewY,
	viewZoom
}: {
	readonly patternPrefix: string
	readonly viewX: number
	readonly viewY: number
	readonly viewZoom: number
}) {
	return (
		<g data-slot="whiteboard-grid-layer" className="pointer-events-none">
			<defs>
				{SQUARE_GRID_TIERS.map((tier, idx) => {
					const m = computeGridPatternMetrics(
						GRID_BASE_STEP,
						tier.multiplier,
						viewZoom,
						tier.maxOpacity,
						viewX,
						viewY,
						0
					)
					return (
						<pattern
							key={tier.multiplier}
							id={`${patternPrefix}-grid-${idx}`}
							data-whiteboard-grid-step={m.step}
							data-whiteboard-grid-pad={0}
							x={m.offsetX}
							y={m.offsetY}
							width={m.step}
							height={m.step}
							patternUnits="userSpaceOnUse"
						>
							<path
								d={`M ${m.step} 0 L 0 0 0 ${m.step}`}
								fill="none"
								stroke="currentColor"
								strokeWidth={1}
								strokeOpacity={m.opacity}
							/>
						</pattern>
					)
				})}
			</defs>
			{SQUARE_GRID_TIERS.map((tier, idx) => {
				const step = GRID_BASE_STEP * tier.multiplier * viewZoom
				if (step <= 8) {
					return null
				}
				return (
					<rect
						key={tier.multiplier}
						width="100%"
						height="100%"
						fill={`url(#${patternPrefix}-grid-${idx})`}
					/>
				)
			})}
		</g>
	)
}

function WhiteboardGridLayer({
	background,
	patternPrefix,
	viewX,
	viewY,
	viewZoom
}: {
	readonly background: WhiteboardBackground
	readonly patternPrefix: string
	readonly viewX: number
	readonly viewY: number
	readonly viewZoom: number
}) {
	if (background === "dots") {
		return (
			<WhiteboardDotsGrid
				patternPrefix={patternPrefix}
				viewX={viewX}
				viewY={viewY}
				viewZoom={viewZoom}
			/>
		)
	}
	if (background === "grid") {
		return (
			<WhiteboardSquareGrid
				patternPrefix={patternPrefix}
				viewX={viewX}
				viewY={viewY}
				viewZoom={viewZoom}
			/>
		)
	}
	return null
}

function resolveShapeGroupTransform(
	element: Exclude<WhiteboardElement, { readonly type: "text" }>,
	desc: WhiteboardShapeDescription,
	elementsById: ReadonlyMap<string, WhiteboardElement>
): string | undefined {
	if (desc.usePageSpace) {
		return undefined
	}
	if (element.angle === 0) {
		return `translate(${element.x} ${element.y})`
	}
	const bounds =
		element.type === "rectangle" ||
		element.type === "diamond" ||
		element.type === "ellipse"
			? {
					x: element.x,
					y: element.y,
					width: Math.max(1, element.width),
					height: Math.max(1, element.height)
				}
			: getWhiteboardElementBounds(element, elementsById)
	const cx = bounds.x + bounds.width / 2
	const cy = bounds.y + bounds.height / 2
	return `rotate(${element.angle} ${cx} ${cy}) translate(${element.x} ${element.y})`
}

function WhiteboardTextElement({
	element,
	isDraftText,
	stroke,
	opacity
}: {
	readonly element: Extract<WhiteboardElement, { readonly type: "text" }>
	readonly isDraftText: boolean
	readonly stroke: string
	readonly opacity: number
}) {
	const w = Math.max(1, element.width)
	const h = Math.max(1, element.height)
	const cx = element.x + w / 2
	const cy = element.y + h / 2
	const textTransform =
		element.angle !== 0
			? `rotate(${element.angle} ${cx} ${cy}) translate(${element.x} ${element.y})`
			: `translate(${element.x} ${element.y})`
	const lines = element.text.split("\n")
	const showMathLabel = !isDraftText && hasRenderableMath(element.text)

	return (
		<g
			data-whiteboard-element={element.id}
			transform={textTransform}
			opacity={opacity}
		>
			{showMathLabel ? null : (
				<text
					x={0}
					y={element.fontSize}
					fontSize={element.fontSize}
					fill={stroke}
					className="font-mono font-semibold"
				>
					{lines.length === 1
						? element.text
						: lines.map((line, idx) => (
								<tspan
									key={`${idx}-${line}`}
									x={0}
									y={element.fontSize + idx * element.fontSize * 1.25}
								>
									{line}
								</tspan>
							))}
				</text>
			)}
		</g>
	)
}

function WhiteboardShapeElement({
	element,
	elementsById,
	isDraft,
	stroke,
	fill,
	opacity
}: {
	readonly element: Exclude<WhiteboardElement, { readonly type: "text" }>
	readonly elementsById: ReadonlyMap<string, WhiteboardElement>
	readonly isDraft: boolean
	readonly stroke: string
	readonly fill: string
	readonly opacity: number
}) {
	const desc = getCachedWhiteboardElementPaths(element, elementsById, isDraft)
	const groupTransform = resolveShapeGroupTransform(element, desc, elementsById)
	const labelColor = COLOR_LABEL_CSS[element.stroke]
	const shapeW = Math.max(1, element.width)
	const shapeH = Math.max(1, element.height)
	const hasHatchedFill =
		element.fill !== "none" && element.fillStyle !== "solid"
	const isLabeledShape =
		element.type === "rectangle" ||
		element.type === "diamond" ||
		element.type === "ellipse"
	const shapeLabel =
		isLabeledShape &&
		element.label !== undefined &&
		element.label.trim().length > 0
			? renderEmbeddedShapeLabel(
					element.label,
					shapeW / 2,
					shapeH / 2,
					element.fontSize ?? 14,
					labelColor,
					hasHatchedFill
				)
			: null
	const arrowLabel =
		element.type === "arrow" &&
		element.label !== undefined &&
		element.label.trim().length > 0 &&
		desc.labelPoint !== undefined
			? renderArrowLabelPill(
					element.label,
					desc.labelPoint.x,
					desc.labelPoint.y,
					element.fontSize ?? 13,
					labelColor,
					stroke
				)
			: null

	return (
		<g
			data-whiteboard-element={element.id}
			transform={groupTransform}
			opacity={opacity}
		>
			{desc.paths.map((p, idx) => {
				const pathFill =
					p.role === "fill" ? fill : p.role === "ink" ? stroke : "none"
				const pathStroke =
					p.role === "fill" || p.role === "ink"
						? "none"
						: p.role === "hachure"
							? fill
							: stroke
				return (
					<path
						key={`${p.role}-${idx}`}
						d={p.d}
						strokeLinecap="round"
						strokeLinejoin="round"
						fill={pathFill}
						fillOpacity={p.role === "fill" ? 0.14 : undefined}
						stroke={pathStroke}
						strokeOpacity={p.role === "hachure" ? 0.24 : undefined}
						strokeWidth={
							p.width ?? resolveFiniteStrokeWidth(element.strokeWidth)
						}
						strokeDasharray={p.ignoreDash ? undefined : desc.dash}
					/>
				)
			})}
			{shapeLabel}
			{arrowLabel}
		</g>
	)
}

function WhiteboardSelectionBoxes({
	elements,
	elementsById,
	selectedIdSet,
	viewZoom
}: {
	readonly elements: ReadonlyArray<WhiteboardElement>
	readonly elementsById: ReadonlyMap<string, WhiteboardElement>
	readonly selectedIdSet: ReadonlySet<string> | null
	readonly viewZoom: number
}) {
	if (selectedIdSet === null) {
		return null
	}
	const zoom = viewZoom || 1
	const pad = 6 / zoom
	return (
		<>
			{elements.map((el) => {
				if (!selectedIdSet.has(el.id)) {
					return null
				}
				const bounds = getWhiteboardElementBounds(el, elementsById)
				return (
					<rect
						key={`selection-${el.id}`}
						data-slot="whiteboard-selection-box"
						data-selected-element={el.id}
						x={bounds.x - pad}
						y={bounds.y - pad}
						width={bounds.width + pad * 2}
						height={bounds.height + pad * 2}
						rx={2 / zoom}
						fill="none"
						stroke="var(--color-primary-border)"
						strokeWidth={1.5 / zoom}
						strokeDasharray={`${5 / zoom} ${3 / zoom}`}
						className="pointer-events-none"
					/>
				)
			})}
		</>
	)
}

function WhiteboardMathOverlayLayer({
	elements,
	draftElementId,
	viewX,
	viewY,
	viewZoom,
	mathOverlayLayerRef
}: {
	readonly elements: ReadonlyArray<WhiteboardElement>
	readonly draftElementId?: string | null | undefined
	readonly viewX: number
	readonly viewY: number
	readonly viewZoom: number
	readonly mathOverlayLayerRef?:
		| React.RefObject<HTMLDivElement | null>
		| undefined
}) {
	return (
		<div
			ref={mathOverlayLayerRef}
			data-slot="whiteboard-math-overlay-layer"
			style={{
				transform: `translate(${viewX}px, ${viewY}px) scale(${viewZoom})`,
				transformOrigin: "0 0"
			}}
			className="pointer-events-none absolute inset-0 overflow-visible"
		>
			{elements.map((element) => {
				if (element.type !== "text") {
					return null
				}
				const isDraftText =
					draftElementId !== undefined &&
					draftElementId !== null &&
					element.id === draftElementId
				if (isDraftText || !hasRenderableMath(element.text)) {
					return null
				}
				return (
					<WhiteboardMathLabel
						key={element.id}
						elementId={element.id}
						text={element.text}
						x={element.x}
						y={element.y}
						width={Math.max(1, element.width)}
						height={Math.max(1, element.height)}
						angle={element.angle}
						fontSize={element.fontSize}
						stroke={COLOR_STROKE_CSS[element.stroke]}
						opacity={element.opacity / 100}
					/>
				)
			})}
		</div>
	)
}

export function WhiteboardCanvas({
	background,
	elements,
	view,
	surface = "embedded",
	draftElementId,
	selectedIds,
	eraserTrailPathRef,
	viewportGroupRef,
	mathOverlayLayerRef,
	containerRef,
	textComposerOverlay,
	onPointerDown,
	onPointerMove,
	onPointerUp,
	onPointerCancel
}: WhiteboardCanvasProps) {
	const patternPrefix = toSvgSafeId("wb", useId())
	const isCanvas = surface === "canvas"
	const safeView = resolveFiniteWhiteboardView(view)
	const viewX = safeView.x
	const viewY = safeView.y
	const viewZoom = safeView.zoom
	const elementsById = createWhiteboardElementsMap(elements)
	const selectedIdSet =
		selectedIds !== undefined && selectedIds.length > 0
			? new Set(selectedIds)
			: null

	return (
		<div
			ref={containerRef}
			data-slot="whiteboard-canvas-container"
			data-surface={surface}
			className={
				isCanvas
					? "relative h-full w-full overflow-hidden bg-background data-[space-pan=true]:cursor-grab"
					: "relative h-80 w-full overflow-hidden rounded border-2 border-border bg-background data-[space-pan=true]:cursor-grab"
			}
		>
			<svg
				data-slot="whiteboard-svg-canvas"
				className="h-full w-full touch-none select-none"
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerCancel={onPointerCancel}
			>
				<WhiteboardGridLayer
					background={background}
					patternPrefix={patternPrefix}
					viewX={viewX}
					viewY={viewY}
					viewZoom={viewZoom}
				/>

				<g
					ref={viewportGroupRef}
					data-slot="whiteboard-viewport-layer"
					transform={`translate(${viewX} ${viewY}) scale(${viewZoom})`}
				>
					{elements.map((element) => {
						const stroke = COLOR_STROKE_CSS[element.stroke]
						const fill =
							element.fill === "none" ? "none" : COLOR_STROKE_CSS[element.fill]
						const opacity = element.opacity / 100
						const isDraft =
							draftElementId !== undefined &&
							draftElementId !== null &&
							element.id === draftElementId

						if (element.type === "text") {
							return (
								<WhiteboardTextElement
									key={element.id}
									element={element}
									isDraftText={isDraft}
									stroke={stroke}
									opacity={opacity}
								/>
							)
						}

						return (
							<WhiteboardShapeElement
								key={element.id}
								element={element}
								elementsById={elementsById}
								isDraft={isDraft}
								stroke={stroke}
								fill={fill}
								opacity={opacity}
							/>
						)
					})}

					<WhiteboardSelectionBoxes
						elements={elements}
						elementsById={elementsById}
						selectedIdSet={selectedIdSet}
						viewZoom={viewZoom}
					/>

					<path
						ref={eraserTrailPathRef}
						data-slot="whiteboard-eraser-trail"
						d=""
						fill="none"
						stroke="var(--color-muted-foreground)"
						strokeOpacity={0.4}
						strokeWidth={Math.max(4, 10 / (viewZoom || 1))}
						strokeLinecap="round"
						strokeLinejoin="round"
						className="pointer-events-none"
					/>
				</g>
			</svg>
			<WhiteboardMathOverlayLayer
				elements={elements}
				draftElementId={draftElementId}
				viewX={viewX}
				viewY={viewY}
				viewZoom={viewZoom}
				mathOverlayLayerRef={mathOverlayLayerRef}
			/>
			{textComposerOverlay}
		</div>
	)
}
