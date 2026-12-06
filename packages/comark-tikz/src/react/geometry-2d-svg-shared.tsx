import type { MathGeometry2DProjectionResult } from "../tikz-2d-projector"
import { toSvgSafeId } from "../svg-utils"
import type { MathGeometryBlockSpec } from "../types"

type CoordinateGridSpec = NonNullable<MathGeometryBlockSpec["coordinateGrid"]>

export function collectGeometryArrowColors(projection: MathGeometry2DProjectionResult): ReadonlyArray<string> {
	const colors = new Set<string>()
	for (const seg of projection.segments) {
		if (seg.arrow !== undefined && seg.arrow !== "none") {
			colors.add(seg.strokeColor ?? "currentColor")
		}
	}
	for (const circle of projection.circles) {
		if (circle.arcPathD !== undefined && circle.arrow !== undefined && circle.arrow !== "none") {
			colors.add(circle.strokeColor ?? "currentColor")
		}
	}
	return [...colors]
}

export function resolveGeometryArrowMarkerId(
	prefix: string,
	rawSvgId: string,
	strokeColor: string | undefined
): string {
	const key = (strokeColor ?? "currentColor").replace(/[^a-zA-Z0-9_-]/g, "") || "cur"
	return toSvgSafeId(`${prefix}-${key}`, rawSvgId)
}

export function resolveGeometryMarkerProps(
	arrow: "none" | "end" | "start" | "both" | undefined,
	prefix: string,
	rawSvgId: string,
	strokeColor: string | undefined
): { readonly markerStart?: string | undefined; readonly markerEnd?: string | undefined } {
	if (arrow === undefined || arrow === "none") return {}
	const markerUrl = `url(#${resolveGeometryArrowMarkerId(prefix, rawSvgId, strokeColor)})`
	return {
		...(arrow === "start" || arrow === "both" ? { markerStart: markerUrl } : {}),
		...(arrow === "end" || arrow === "both" ? { markerEnd: markerUrl } : {})
	}
}

export function GeometryArrowMarkerDefs({
	prefix,
	rawSvgId,
	colors
}: {
	readonly prefix: string
	readonly rawSvgId: string
	readonly colors: ReadonlyArray<string>
}) {
	return (
		<>
			{colors.map((color) => (
				<marker
					key={color}
					id={resolveGeometryArrowMarkerId(prefix, rawSvgId, color)}
					viewBox="0 0 10 10"
					refX="8.5"
					refY="5"
					markerWidth="6.5"
					markerHeight="6.5"
					orient="auto-start-reverse"
				>
					<path d="M 0 1.5 L 9.5 5 L 0 8.5 L 2.4 5 Z" fill={color} />
				</marker>
			))}
		</>
	)
}

export function GeometryCoordinateGridLines({ grid }: { readonly grid: CoordinateGridSpec }) {
	const stepX = Math.max(4, grid.stepX)
	const stepY = Math.max(4, grid.stepY)
	const xLines: Array<number> = []
	const startK = Math.ceil((grid.minX - 0.5 - grid.originX) / stepX)
	const endK = Math.floor((grid.maxX + 0.5 - grid.originX) / stepX)
	for (let k = startK; k <= endK && xLines.length < 80; k += 1) {
		xLines.push(Math.round((grid.originX + k * stepX) * 10) / 10)
	}

	const yLines: Array<number> = []
	const startM = Math.ceil((grid.minY - 0.5 - grid.originY) / stepY)
	const endM = Math.floor((grid.maxY + 0.5 - grid.originY) / stepY)
	for (let m = startM; m <= endM && yLines.length < 80; m += 1) {
		yLines.push(Math.round((grid.originY + m * stepY) * 10) / 10)
	}

	return (
		<g data-geom-coordinate-grid="true">
			{xLines.map((x, idx) => (
				<line
					key={`gx-${idx}`}
					x1={x}
					y1={grid.minY}
					x2={x}
					y2={grid.maxY}
					stroke="currentColor"
					strokeOpacity={0.11}
					strokeWidth={0.75}
				/>
			))}
			{yLines.map((y, idx) => (
				<line
					key={`gy-${idx}`}
					x1={grid.minX}
					y1={y}
					x2={grid.maxX}
					y2={y}
					stroke="currentColor"
					strokeOpacity={0.11}
					strokeWidth={0.75}
				/>
			))}
		</g>
	)
}
