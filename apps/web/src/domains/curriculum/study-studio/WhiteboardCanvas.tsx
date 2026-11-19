import type {
	StudyStudioSurface,
	WhiteboardBackground,
	WhiteboardElement,
	WhiteboardScene
} from "@ahademy/domain"
import type { ReactNode } from "react"
import {
	COLOR_STROKE_CSS,
	describeWhiteboardElementPaths,
	type WhiteboardShapeDescription
} from "./whiteboard-paths"

// Committed WhiteboardElement instances are immutable across renders, while
// active draft strokes allocate fresh objects on each pointermove.
const elementPathsCache = new WeakMap<
	WhiteboardElement,
	WhiteboardShapeDescription
>()

function getCachedWhiteboardElementPaths(
	element: WhiteboardElement
): WhiteboardShapeDescription {
	const cached = elementPathsCache.get(element)
	if (cached !== undefined) {
		return cached
	}
	const described = describeWhiteboardElementPaths(element)
	elementPathsCache.set(element, described)
	return described
}

export interface WhiteboardCanvasProps {
	readonly background: WhiteboardBackground
	readonly elements: ReadonlyArray<WhiteboardElement>
	readonly view?: WhiteboardScene["view"] | undefined
	readonly surface?: StudyStudioSurface | undefined
	readonly viewportGroupRef?: React.RefObject<SVGGElement | null> | undefined
	readonly canvasContainerRef?:
		| React.RefObject<HTMLDivElement | null>
		| undefined
	readonly textComposerOverlay?: ReactNode | undefined
	readonly onPointerDown: (event: React.PointerEvent<SVGSVGElement>) => void
	readonly onPointerMove: (event: React.PointerEvent<SVGSVGElement>) => void
	readonly onPointerUp: () => void
	readonly onWheel?:
		| ((event: React.WheelEvent<HTMLDivElement>) => void)
		| undefined
}

export function WhiteboardCanvas({
	background,
	elements,
	view,
	surface = "embedded",
	viewportGroupRef,
	canvasContainerRef,
	textComposerOverlay,
	onPointerDown,
	onPointerMove,
	onPointerUp,
	onWheel
}: WhiteboardCanvasProps) {
	const isCanvas = surface === "canvas"
	const viewX = view?.x ?? 0
	const viewY = view?.y ?? 0
	const viewZoom = view?.zoom ?? 1
	const dotStep = Math.max(10, Math.round(20 * viewZoom))
	const gridStep = Math.max(12, Math.round(24 * viewZoom))

	const backgroundStyle = isCanvas
		? background === "dots"
			? {
					backgroundImage:
						"radial-gradient(circle, color-mix(in oklab, var(--color-foreground) 15%, transparent) 1px, transparent 1px)",
					backgroundSize: `${dotStep}px ${dotStep}px`,
					backgroundPosition: `${Math.round(viewX)}px ${Math.round(viewY)}px`
				}
			: background === "grid"
				? {
						backgroundImage:
							"linear-gradient(to right, color-mix(in oklab, var(--color-foreground) 12%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--color-foreground) 12%, transparent) 1px, transparent 1px)",
						backgroundSize: `${gridStep}px ${gridStep}px`,
						backgroundPosition: `${Math.round(viewX)}px ${Math.round(viewY)}px`
					}
				: undefined
		: background === "dots"
			? {
					backgroundImage:
						"radial-gradient(circle, currentColor 0.85px, transparent 0.85px)",
					backgroundSize: "20px 20px"
				}
			: background === "grid"
				? {
						backgroundImage:
							"linear-gradient(to right, rgba(128,128,128,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(128,128,128,0.16) 1px, transparent 1px)",
						backgroundSize: "24px 24px"
					}
				: undefined

	return (
		<div
			ref={canvasContainerRef}
			data-slot="whiteboard-canvas-container"
			data-surface={surface}
			className={
				isCanvas
					? "relative h-full w-full overflow-hidden bg-background"
					: "relative h-80 w-full overflow-hidden rounded border-2 border-border bg-background"
			}
			style={backgroundStyle}
			onWheel={onWheel}
		>
			<svg
				data-slot="whiteboard-svg-canvas"
				className="h-full w-full touch-none select-none"
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
			>
				<g
					ref={viewportGroupRef}
					data-slot="whiteboard-viewport-layer"
					transform={`translate(${viewX} ${viewY}) scale(${viewZoom})`}
				>
					{elements.map((element) => {
						const stroke = COLOR_STROKE_CSS[element.stroke]
						const fill =
							element.fill === "none" ? "none" : COLOR_STROKE_CSS[element.fill]

						if (element.type === "text") {
							return (
								<g
									key={element.id}
									data-whiteboard-element={element.id}
									transform={`translate(${element.x} ${element.y})`}
								>
									<text
										x={0}
										y={element.fontSize}
										fontSize={element.fontSize}
										fill={stroke}
										className="font-mono font-semibold"
									>
										{element.text}
									</text>
								</g>
							)
						}

						const desc = getCachedWhiteboardElementPaths(element)
						return (
							<g
								key={element.id}
								data-whiteboard-element={element.id}
								transform={`translate(${element.x} ${element.y})`}
								opacity={element.opacity / 100}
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
											stroke={pathStroke}
											strokeWidth={p.width ?? element.strokeWidth}
											strokeDasharray={desc.dash}
										/>
									)
								})}
							</g>
						)
					})}
				</g>
			</svg>
			{textComposerOverlay}
		</div>
	)
}
