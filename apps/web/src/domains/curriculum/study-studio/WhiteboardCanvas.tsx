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

function buildTrailPathD(
	points: ReadonlyArray<readonly [number, number]> | undefined
): string {
	if (points === undefined || points.length < 2) {
		return ""
	}
	return points
		.map(
			(pt, idx) =>
				`${idx === 0 ? "M" : "L"} ${Math.round(pt[0] * 100) / 100} ${Math.round(pt[1] * 100) / 100}`
		)
		.join(" ")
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
	readonly erasingIds?: ReadonlySet<string> | undefined
	readonly eraserTrailPoints?:
		| ReadonlyArray<readonly [number, number]>
		| undefined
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
	readonly canvasContainerRef?:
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
	readonly onWheel?:
		| ((event: React.WheelEvent<HTMLDivElement>) => void)
		| undefined
}

export function WhiteboardCanvas({
	background,
	elements,
	view,
	surface = "embedded",
	draftElementId,
	selectedIds,
	erasingIds,
	eraserTrailPoints,
	eraserTrailPathRef,
	viewportGroupRef,
	mathOverlayLayerRef,
	containerRef,
	canvasContainerRef,
	textComposerOverlay,
	onPointerDown,
	onPointerMove,
	onPointerUp,
	onPointerCancel,
	onWheel
}: WhiteboardCanvasProps) {
	const patternPrefix = toSvgSafeId("wb", useId())
	const isCanvas = surface === "canvas"
	const viewX = view?.x ?? 0
	const viewY = view?.y ?? 0
	const viewZoom = view?.zoom ?? 1
	const elementsById = createWhiteboardElementsMap(elements)
	const selectedIdSet =
		selectedIds !== undefined && selectedIds.length > 0
			? new Set(selectedIds)
			: null
	const resolvedContainerRef = containerRef ?? canvasContainerRef
	const trailD = buildTrailPathD(eraserTrailPoints)

	return (
		<div
			ref={resolvedContainerRef}
			data-slot="whiteboard-canvas-container"
			data-surface={surface}
			className={
				isCanvas
					? "relative h-full w-full overflow-hidden bg-background data-[space-pan=true]:cursor-grab"
					: "relative h-80 w-full overflow-hidden rounded border-2 border-border bg-background data-[space-pan=true]:cursor-grab"
			}
			onWheel={onWheel}
		>
			<svg
				data-slot="whiteboard-svg-canvas"
				className="h-full w-full touch-none select-none"
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerCancel={onPointerCancel}
			>
				{background === "dots" ? (
					<g data-slot="whiteboard-grid-layer" className="pointer-events-none">
						<defs>
							{DOT_GRID_TIERS.map((tier, idx) => {
								const step = DOT_BASE_STEP * tier.multiplier * viewZoom
								const fade = Math.max(0, Math.min(1, (step - 8) / 14))
								const opacity =
									Math.round(tier.maxOpacity * fade * 1000) / 1000
								const offsetX = positiveModulo(viewX - tier.radius, step)
								const offsetY = positiveModulo(viewY - tier.radius, step)
								return (
									<pattern
										key={tier.multiplier}
										id={`${patternPrefix}-dot-${idx}`}
										data-whiteboard-grid-step={step}
										data-whiteboard-grid-pad={tier.radius}
										x={offsetX}
										y={offsetY}
										width={step}
										height={step}
										patternUnits="userSpaceOnUse"
									>
										<circle
											cx={tier.radius}
											cy={tier.radius}
											r={tier.radius}
											fill="currentColor"
											fillOpacity={opacity}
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
				) : background === "grid" ? (
					<g data-slot="whiteboard-grid-layer" className="pointer-events-none">
						<defs>
							{SQUARE_GRID_TIERS.map((tier, idx) => {
								const step = GRID_BASE_STEP * tier.multiplier * viewZoom
								const fade = Math.max(0, Math.min(1, (step - 8) / 14))
								const opacity =
									Math.round(tier.maxOpacity * fade * 1000) / 1000
								const offsetX = positiveModulo(viewX, step)
								const offsetY = positiveModulo(viewY, step)
								return (
									<pattern
										key={tier.multiplier}
										id={`${patternPrefix}-grid-${idx}`}
										data-whiteboard-grid-step={step}
										data-whiteboard-grid-pad={0}
										x={offsetX}
										y={offsetY}
										width={step}
										height={step}
										patternUnits="userSpaceOnUse"
									>
										<path
											d={`M ${step} 0 L 0 0 0 ${step}`}
											fill="none"
											stroke="currentColor"
											strokeWidth={1}
											strokeOpacity={opacity}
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
				) : null}

				<g
					ref={viewportGroupRef}
					data-slot="whiteboard-viewport-layer"
					transform={`translate(${viewX} ${viewY}) scale(${viewZoom})`}
				>
					{elements.map((element) => {
						const stroke = COLOR_STROKE_CSS[element.stroke]
						const fill =
							element.fill === "none" ? "none" : COLOR_STROKE_CSS[element.fill]
						const baseOpacity = element.opacity / 100
						const effectiveOpacity = erasingIds?.has(element.id)
							? baseOpacity * 0.32
							: baseOpacity

						if (element.type === "text") {
							const w = Math.max(1, element.width)
							const h = Math.max(1, element.height)
							const cx = element.x + w / 2
							const cy = element.y + h / 2
							const textTransform =
								element.angle !== 0
									? `rotate(${element.angle} ${cx} ${cy}) translate(${element.x} ${element.y})`
									: `translate(${element.x} ${element.y})`
							const lines = element.text.split("\n")
							const isDraftText =
								draftElementId !== undefined &&
								draftElementId !== null &&
								element.id === draftElementId
							const showMathLabel =
								!isDraftText && hasRenderableMath(element.text)
							return (
								<g
									key={element.id}
									data-whiteboard-element={element.id}
									transform={textTransform}
									opacity={effectiveOpacity}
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
															y={
																element.fontSize +
																idx * element.fontSize * 1.25
															}
														>
															{line}
														</tspan>
													))}
										</text>
									)}
								</g>
							)
						}

						const isDraft =
							draftElementId !== undefined &&
							draftElementId !== null &&
							element.id === draftElementId
						const desc = getCachedWhiteboardElementPaths(
							element,
							elementsById,
							isDraft
						)

						let groupTransform: string | undefined
						if (desc.usePageSpace) {
							groupTransform = undefined
						} else if (element.angle !== 0) {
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
							groupTransform = `rotate(${element.angle} ${cx} ${cy}) translate(${element.x} ${element.y})`
						} else {
							groupTransform = `translate(${element.x} ${element.y})`
						}

						const labelColor = COLOR_LABEL_CSS[element.stroke]
						const shapeW = Math.max(1, element.width)
						const shapeH = Math.max(1, element.height)
						const hasHatchedFill =
							element.fill !== "none" && element.fillStyle !== "solid"
						const shapeLabel =
							(element.type === "rectangle" ||
								element.type === "diamond" ||
								element.type === "ellipse") &&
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
								key={element.id}
								data-whiteboard-element={element.id}
								transform={groupTransform}
								opacity={effectiveOpacity}
							>
								{desc.paths.map((p, idx) => {
									const pathFill =
										p.role === "fill"
											? fill
											: p.role === "ink"
												? stroke
												: "none"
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
											strokeWidth={p.width ?? element.strokeWidth}
											strokeDasharray={p.ignoreDash ? undefined : desc.dash}
										/>
									)
								})}
								{shapeLabel}
								{arrowLabel}
							</g>
						)
					})}

					{selectedIdSet !== null
						? elements.map((el) => {
								if (!selectedIdSet.has(el.id) || erasingIds?.has(el.id)) {
									return null
								}
								const bounds = getWhiteboardElementBounds(el, elementsById)
								const zoom = viewZoom || 1
								const pad = 6 / zoom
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
							})
						: null}

					<path
						ref={eraserTrailPathRef}
						data-slot="whiteboard-eraser-trail"
						d={trailD}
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
					const stroke = COLOR_STROKE_CSS[element.stroke]
					const baseOpacity = element.opacity / 100
					const effectiveOpacity = erasingIds?.has(element.id)
						? baseOpacity * 0.32
						: baseOpacity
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
							stroke={stroke}
							opacity={effectiveOpacity}
						/>
					)
				})}
			</div>
			{textComposerOverlay}
		</div>
	)
}
