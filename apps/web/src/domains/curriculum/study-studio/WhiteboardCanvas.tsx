import type {
	WhiteboardBackground,
	WhiteboardElement,
	WhiteboardScene
} from "@ahademy/domain"
import {
	COLOR_STROKE_CSS,
	describeWhiteboardElementPaths
} from "./whiteboard-paths"

export interface WhiteboardCanvasProps {
	readonly background: WhiteboardBackground
	readonly elements: ReadonlyArray<WhiteboardElement>
	readonly view?: WhiteboardScene["view"] | undefined
	readonly viewportGroupRef?: React.RefObject<SVGGElement | null> | undefined
	readonly onPointerDown: (event: React.PointerEvent<SVGSVGElement>) => void
	readonly onPointerMove: (event: React.PointerEvent<SVGSVGElement>) => void
	readonly onPointerUp: () => void
}

export function WhiteboardCanvas({
	background,
	elements,
	view,
	viewportGroupRef,
	onPointerDown,
	onPointerMove,
	onPointerUp
}: WhiteboardCanvasProps) {
	const backgroundStyle =
		background === "dots"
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
			className="relative h-80 w-full overflow-hidden rounded-xl border border-border bg-background"
			style={backgroundStyle}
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
					transform={`translate(${view?.x ?? 0} ${view?.y ?? 0}) scale(${view?.zoom ?? 1})`}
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

					const desc = describeWhiteboardElementPaths(element)
					return (
						<g
							key={element.id}
							data-whiteboard-element={element.id}
							transform={`translate(${element.x} ${element.y})`}
							opacity={element.opacity / 100}
						>
							{desc.paths.map((p) => {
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
										key={`${p.role}-${p.d}`}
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
		</div>
	)
}
