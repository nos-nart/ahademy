import {
	buildWhiteboardArrowheadPath,
	isWhiteboardArrowheadFilled,
	resolveWhiteboardArrowGeometry,
	WHITEBOARD_ZOOM_MAX,
	WHITEBOARD_ZOOM_MIN,
	type WhiteboardColor,
	type WhiteboardElement,
	type WhiteboardElementType,
	type WhiteboardStrokeStyle,
	type WhiteboardToolKindSchema,
	type WhiteboardView
} from "@ahademy/domain"

export function resolveFiniteWhiteboardView(
	view: WhiteboardView | null | undefined
): WhiteboardView {
	if (view === undefined || view === null) {
		return { x: 0, y: 0, zoom: 1 }
	}
	const safeZoom =
		Number.isFinite(view.zoom) && view.zoom > 0
			? Math.max(WHITEBOARD_ZOOM_MIN, Math.min(WHITEBOARD_ZOOM_MAX, view.zoom))
			: 1
	return {
		x: Number.isFinite(view.x) ? view.x : 0,
		y: Number.isFinite(view.y) ? view.y : 0,
		zoom: safeZoom
	}
}

export function resolveFiniteStrokeWidth(strokeWidth: number): number {
	return Number.isFinite(strokeWidth) ? Math.max(0.5, Math.min(32, strokeWidth)) : 2
}
import { getStroke } from "perfect-freehand"
import rough from "roughjs"

export type WhiteboardToolKind = WhiteboardToolKindSchema

export interface WhiteboardShapePath {
	readonly d: string
	readonly role: "stroke" | "fill" | "hachure" | "ink"
	readonly width?: number | undefined
	readonly ignoreDash?: boolean | undefined
}

export interface WhiteboardShapeDescription {
	readonly paths: ReadonlyArray<WhiteboardShapePath>
	readonly dash?: string | undefined
	readonly usePageSpace?: boolean | undefined
	readonly labelPoint?: { readonly x: number; readonly y: number } | undefined
}

const roughGenerator = rough.generator()
const PLACEHOLDER_STROKE = "S"
const PLACEHOLDER_FILL = "F"

export const COLOR_STROKE_CSS: Readonly<Record<WhiteboardColor, string>> = {
	ink: "currentColor",
	grey: "#64748b",
	red: "#ef4444",
	green: "#10b981",
	blue: "#3b82f6",
	amber: "#f59e0b",
	violet: "#8b5cf6"
}

export const COLOR_LABEL_CSS: Readonly<Record<WhiteboardColor, string>> = {
	ink: "currentColor",
	grey: "#334155",
	red: "#b91c1c",
	green: "#047857",
	blue: "#1d4ed8",
	amber: "#b45309",
	violet: "#6d28d9"
}

export const COLOR_SWATCH_CLASSES: Readonly<Record<WhiteboardColor, string>> = {
	ink: "bg-foreground",
	grey: "bg-slate-500",
	red: "bg-red-500",
	green: "bg-emerald-500",
	blue: "bg-blue-500",
	amber: "bg-amber-500",
	violet: "bg-violet-500"
}

export interface WhiteboardCopy {
	readonly tools: Readonly<Record<WhiteboardToolKind, string>>
	readonly undo: string
	readonly redo: string
	readonly clear: string
	readonly exportJson: string
	readonly exportSvg: string
	readonly importJson: string
	readonly textPlaceholder: string
	readonly textCommit: string
	readonly textCancel: string
	readonly insertMath: string
	readonly zoomIn: string
	readonly zoomOut: string
	readonly resetView: string
	readonly backgroundDots: string
	readonly backgroundGrid: string
	readonly backgroundNone: string
	readonly cycleBackground: string
	readonly toolbarAria: string
	readonly strokeStyleGroupAria: string
	readonly strokeStyles: Readonly<Record<WhiteboardStrokeStyle, string>>
	readonly clearConfirmTitle: string
	readonly clearConfirmDescription: string
	readonly clearConfirmAction: string
	readonly clearCancelAction: string
	readonly colors: Readonly<Record<WhiteboardColor, string>>
}

function buildRoughOptions(element: WhiteboardElement) {
	const dashed = element.strokeStyle !== "solid"
	const roughnessMap = [0, 1, 2.2] as const
	const safeWidth = resolveFiniteStrokeWidth(element.strokeWidth)
	return {
		seed: element.seed,
		roughness: roughnessMap[element.roughness] ?? 1,
		bowing: element.roughness === 0 ? 0 : 1,
		strokeWidth: safeWidth,
		stroke: PLACEHOLDER_STROKE,
		...(element.fill === "none" ? {} : { fill: PLACEHOLDER_FILL }),
		fillStyle: element.fillStyle,
		fillWeight: safeWidth / 2,
		hachureGap: safeWidth * 4,
		disableMultiStroke: dashed || element.roughness === 0,
		preserveVertices: element.roughness === 0
	}
}

function convertRoughDrawableToPaths(
	drawable: ReturnType<typeof roughGenerator.path>
): ReadonlyArray<WhiteboardShapePath> {
	return roughGenerator.toPaths(drawable).map((path): WhiteboardShapePath => {
		if (
			path.fill === PLACEHOLDER_FILL &&
			(!path.stroke || path.stroke === "none")
		) {
			return { role: "fill", d: path.d }
		}
		if (path.stroke === PLACEHOLDER_FILL) {
			return {
				role: "hachure",
				d: path.d,
				...(typeof path.strokeWidth === "number"
					? { width: path.strokeWidth }
					: {})
			}
		}
		return { role: "stroke", d: path.d }
	})
}

function buildFreehandDotPath(
	cx: number,
	cy: number,
	strokeWidth: number
): WhiteboardShapePath {
	const r = Math.max(1.5, Math.round(strokeWidth * 1.4 * 100) / 100)
	const rx = Math.round(cx * 100) / 100
	const ry = Math.round(cy * 100) / 100
	const twoR = Math.round(r * 2 * 100) / 100
	const startX = Math.round((rx - r) * 100) / 100
	return {
		role: "ink",
		d: `M ${startX} ${ry} a ${r} ${r} 0 1 0 ${twoR} 0 a ${r} ${r} 0 1 0 ${-twoR} 0 Z`
	}
}

function buildFreehandPaths(
	element: Extract<WhiteboardElement, { readonly type: "freedraw" }>,
	isDraft = false
): ReadonlyArray<WhiteboardShapePath> {
	if (element.points.length === 0) {
		return []
	}
	const safeWidth = resolveFiniteStrokeWidth(element.strokeWidth)
	const firstRaw = element.points[0]
	if (element.points.length === 1 && firstRaw !== undefined) {
		return [buildFreehandDotPath(firstRaw[0], firstRaw[1], safeWidth)]
	}
	const mutablePoints = element.points.map(([x, y, p]) => [x, y, p])
	const outline = getStroke(mutablePoints, {
		size: safeWidth * 4.25,
		thinning: 0.6,
		smoothing: 0.5,
		streamline: 0.5,
		simulatePressure: element.simulatePressure,
		last: !isDraft
	})
	if (outline.length < 2) {
		return firstRaw !== undefined
			? [buildFreehandDotPath(firstRaw[0], firstRaw[1], safeWidth)]
			: []
	}
	const firstPt = outline[0]
	if (firstPt === undefined) {
		return []
	}
	const dParts: Array<string | number> = [
		"M",
		firstPt[0] ?? 0,
		firstPt[1] ?? 0,
		"Q"
	]
	for (let i = 0; i < outline.length; i++) {
		const curr = outline[i]
		const next = outline[(i + 1) % outline.length]
		if (curr !== undefined && next !== undefined) {
			const x0 = curr[0] ?? 0
			const y0 = curr[1] ?? 0
			const x1 = next[0] ?? 0
			const y1 = next[1] ?? 0
			dParts.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2)
		}
	}
	const dString = `${dParts
		.map((val) =>
			typeof val === "number" ? Math.round(val * 100) / 100 : val
		)
		.join(" ")} Z`
	return [{ role: "ink", d: dString }]
}

const roundPathCoord = (value: number): number => Math.round(value * 100) / 100

export function buildDashedFreehandCenterlinePath(
	element: Extract<WhiteboardElement, { readonly type: "freedraw" }>
): ReadonlyArray<WhiteboardShapePath> {
	if (element.points.length === 0) {
		return []
	}
	const first = element.points[0]
	if (first === undefined) {
		return []
	}
	const safeWidth = resolveFiniteStrokeWidth(element.strokeWidth)
	if (element.points.length === 1) {
		return [buildFreehandDotPath(first[0], first[1], safeWidth)]
	}
	const parts: Array<string> = [
		`M ${roundPathCoord(first[0])} ${roundPathCoord(first[1])}`
	]
	for (let i = 1; i < element.points.length - 1; i++) {
		const curr = element.points[i]
		const next = element.points[i + 1]
		if (curr !== undefined && next !== undefined) {
			const midX = roundPathCoord((curr[0] + next[0]) / 2)
			const midY = roundPathCoord((curr[1] + next[1]) / 2)
			parts.push(
				`Q ${roundPathCoord(curr[0])} ${roundPathCoord(curr[1])} ${midX} ${midY}`
			)
		}
	}
	const last = element.points[element.points.length - 1]
	if (last !== undefined) {
		parts.push(`L ${roundPathCoord(last[0])} ${roundPathCoord(last[1])}`)
	}
	return [
		{
			role: "stroke",
			d: parts.join(" "),
			width: safeWidth
		}
	]
}

export function describeWhiteboardElementPaths(
	element: WhiteboardElement,
	elementsById?: ReadonlyMap<string, WhiteboardElement>,
	isDraft = false
): WhiteboardShapeDescription {
	const safeWidth = resolveFiniteStrokeWidth(element.strokeWidth)
	const dash =
		element.strokeStyle === "dashed"
			? `${safeWidth * 4} ${safeWidth * 3 + 4}`
			: element.strokeStyle === "dotted"
				? `${safeWidth * 0.5} ${safeWidth * 2.5 + 3}`
				: undefined
	const { width, height } = element

	switch (element.type) {
		case "freedraw":
			if (element.strokeStyle !== "solid" && element.points.length >= 2) {
				const paths = buildDashedFreehandCenterlinePath(element)
				return dash !== undefined ? { dash, paths } : { paths }
			}
			return { paths: buildFreehandPaths(element, isDraft) }
		case "rectangle":
			return {
				...(dash !== undefined ? { dash } : {}),
				paths: convertRoughDrawableToPaths(
					roughGenerator.rectangle(
						0,
						0,
						Math.max(2, width),
						Math.max(2, height),
						buildRoughOptions(element)
					)
				)
			}
		case "diamond": {
			const w = Math.max(4, width)
			const h = Math.max(4, height)
			return {
				...(dash !== undefined ? { dash } : {}),
				paths: convertRoughDrawableToPaths(
					roughGenerator.polygon(
						[
							[w / 2, 0],
							[w, h / 2],
							[w / 2, h],
							[0, h / 2]
						],
						buildRoughOptions(element)
					)
				)
			}
		}
		case "ellipse": {
			const w = Math.max(4, width)
			const h = Math.max(4, height)
			return {
				...(dash !== undefined ? { dash } : {}),
				paths: convertRoughDrawableToPaths(
					roughGenerator.ellipse(
						w / 2,
						h / 2,
						w,
						h,
						buildRoughOptions(element)
					)
				)
			}
		}
		case "line": {
			const pts = element.points.map(([x, y]): [number, number] => [x, y])
			const basePaths =
				pts.length >= 2
					? convertRoughDrawableToPaths(
							roughGenerator.linearPath(pts, buildRoughOptions(element))
						)
					: []
			return {
				...(dash !== undefined ? { dash } : {}),
				paths: basePaths
			}
		}
		case "arrow": {
			const geo = resolveWhiteboardArrowGeometry(element, elementsById)
			const isUnboundStraightRough =
				geo.kind === "straight" &&
				element.startBinding == null &&
				element.endBinding == null &&
				element.roughness > 0
			const shaftPaths: ReadonlyArray<WhiteboardShapePath> =
				isUnboundStraightRough
					? convertRoughDrawableToPaths(
							roughGenerator.linearPath(
								[
									[geo.startPoint.x, geo.startPoint.y],
									[geo.endPoint.x, geo.endPoint.y]
								],
								buildRoughOptions(element)
							)
						)
					: [{ role: "stroke", d: geo.pathD }]
			const paths: Array<WhiteboardShapePath> = [...shaftPaths]
			if (element.startArrowhead !== null) {
				paths.push({
					role: isWhiteboardArrowheadFilled(element.startArrowhead)
						? "ink"
						: "stroke",
					d: buildWhiteboardArrowheadPath(
						geo.startPoint.x,
						geo.startPoint.y,
						geo.startAngle,
						element.startArrowhead,
						safeWidth
					),
					ignoreDash: true
				})
			}
			if (element.endArrowhead !== null) {
				paths.push({
					role: isWhiteboardArrowheadFilled(element.endArrowhead)
						? "ink"
						: "stroke",
					d: buildWhiteboardArrowheadPath(
						geo.endPoint.x,
						geo.endPoint.y,
						geo.endAngle,
						element.endArrowhead,
						safeWidth
					),
					ignoreDash: true
				})
			}
			return {
				...(dash !== undefined ? { dash } : {}),
				usePageSpace: true,
				...(element.label !== undefined && element.label.trim().length > 0
					? { labelPoint: geo.labelPoint }
					: {}),
				paths
			}
		}
		case "text":
			return { paths: [] }
	}
}

export type { WhiteboardElementType }
