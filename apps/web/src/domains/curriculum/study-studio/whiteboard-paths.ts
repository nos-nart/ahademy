import {
	buildWhiteboardArrowheadPath,
	isWhiteboardArrowheadFilled,
	resolveWhiteboardArrowGeometry,
	type WhiteboardColor,
	type WhiteboardElement,
	type WhiteboardElementType,
	type WhiteboardStrokeStyle,
	type WhiteboardToolKindSchema
} from "@ahademy/domain"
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

export const WHITEBOARD_COPY = {
	vi: {
		tools: {
			select: "Chọn",
			hand: "Kéo bảng",
			freedraw: "Bút vẽ tay",
			line: "Đoạn thẳng",
			arrow: "Mũi tên lực / véc-tơ",
			rectangle: "Hình chữ nhật",
			diamond: "Hình thoi",
			ellipse: "Hình elip / tròn",
			text: "Chữ / Công thức",
			eraser: "Tẩy"
		} satisfies Readonly<Record<WhiteboardToolKind, string>>,
		undo: "Hoàn tác",
		redo: "Làm lại",
		clear: "Xóa bảng nháp",
		exportJson: "Xuất (.json)",
		exportSvg: "Xuất (.svg)",
		importJson: "Nhập bản vẽ",
		textPlaceholder: "Nhập công thức / ghi chú nháp (VD: n = m / M)...",
		textCommit: "Chèn chữ",
		textCancel: "Hủy",
		insertMath: "Chèn công thức toán (fx)",
		zoomIn: "Phóng to",
		zoomOut: "Thu nhỏ",
		resetView: "Đặt lại góc nhìn (100%)",
		backgroundDots: "Nền chấm",
		backgroundGrid: "Nền ô ly",
		backgroundNone: "Nền trống",
		cycleBackground: "Đổi kiểu nền",
		toolbarAria: "Thanh công cụ Bảng nháp STEM",
		strokeStyleGroupAria: "Kiểu nét vẽ",
		strokeStyles: {
			solid: "Nét liền",
			dashed: "Nét đứt",
			dotted: "Nét chấm"
		} satisfies Readonly<Record<WhiteboardStrokeStyle, string>>,
		clearConfirmTitle: "Xóa toàn bộ nét vẽ trên bảng?",
		clearConfirmDescription:
			"Hành động này sẽ làm trống toàn bộ bảng nháp hiện tại. Bạn có thể bấm Hoàn tác nếu muốn khôi phục.",
		clearConfirmAction: "Xóa bảng nháp",
		clearCancelAction: "Giữ lại",
		colors: {
			ink: "Mực đen",
			grey: "Xám",
			red: "Đỏ",
			green: "Xanh lá",
			blue: "Xanh dương",
			amber: "Vàng cam",
			violet: "Tím"
		} satisfies Readonly<Record<WhiteboardColor, string>>
	},
	en: {
		tools: {
			select: "Select",
			hand: "Pan",
			freedraw: "Freehand pen",
			line: "Line",
			arrow: "Vector arrow",
			rectangle: "Rectangle",
			diamond: "Diamond",
			ellipse: "Ellipse",
			text: "Text label",
			eraser: "Eraser"
		} satisfies Readonly<Record<WhiteboardToolKind, string>>,
		undo: "Undo",
		redo: "Redo",
		clear: "Clear board",
		exportJson: "Export (.json)",
		exportSvg: "Export (.svg)",
		importJson: "Import drawing",
		textPlaceholder: "Type formula or note (e.g. n = m / M)...",
		textCommit: "Place text",
		textCancel: "Cancel",
		insertMath: "Insert math formula (fx)",
		zoomIn: "Zoom in",
		zoomOut: "Zoom out",
		resetView: "Reset view (100%)",
		backgroundDots: "Dot grid",
		backgroundGrid: "Square grid",
		backgroundNone: "Plain background",
		cycleBackground: "Cycle canvas grid",
		toolbarAria: "STEM Whiteboard tools",
		strokeStyleGroupAria: "Stroke style",
		strokeStyles: {
			solid: "Solid",
			dashed: "Dashed",
			dotted: "Dotted"
		} satisfies Readonly<Record<WhiteboardStrokeStyle, string>>,
		clearConfirmTitle: "Clear all drawings on this board?",
		clearConfirmDescription:
			"This clears all shapes from the current board. You can still click Undo afterward.",
		clearConfirmAction: "Clear board",
		clearCancelAction: "Keep drawings",
		colors: {
			ink: "Ink",
			grey: "Grey",
			red: "Red",
			green: "Green",
			blue: "Blue",
			amber: "Amber",
			violet: "Violet"
		} satisfies Readonly<Record<WhiteboardColor, string>>
	}
} as const

export type WhiteboardCopy =
	(typeof WHITEBOARD_COPY)[keyof typeof WHITEBOARD_COPY]

function buildRoughOptions(element: WhiteboardElement) {
	const dashed = element.strokeStyle !== "solid"
	const roughnessMap = [0, 1, 2.2] as const
	return {
		seed: element.seed,
		roughness: roughnessMap[element.roughness] ?? 1,
		bowing: element.roughness === 0 ? 0 : 1,
		strokeWidth: element.strokeWidth,
		stroke: PLACEHOLDER_STROKE,
		...(element.fill === "none" ? {} : { fill: PLACEHOLDER_FILL }),
		fillStyle: element.fillStyle,
		fillWeight: element.strokeWidth / 2,
		hachureGap: element.strokeWidth * 4,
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
	const firstRaw = element.points[0]
	if (element.points.length === 1 && firstRaw !== undefined) {
		return [buildFreehandDotPath(firstRaw[0], firstRaw[1], element.strokeWidth)]
	}
	const mutablePoints = element.points.map(([x, y, p]) => [x, y, p])
	const outline = getStroke(mutablePoints, {
		size: element.strokeWidth * 4.25,
		thinning: 0.6,
		smoothing: 0.5,
		streamline: 0.5,
		simulatePressure: element.simulatePressure,
		last: !isDraft
	})
	if (outline.length < 2) {
		return firstRaw !== undefined
			? [buildFreehandDotPath(firstRaw[0], firstRaw[1], element.strokeWidth)]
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
	if (element.points.length === 1) {
		return [buildFreehandDotPath(first[0], first[1], element.strokeWidth)]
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
			width: element.strokeWidth
		}
	]
}

export function describeWhiteboardElementPaths(
	element: WhiteboardElement,
	elementsById?: ReadonlyMap<string, WhiteboardElement>,
	isDraft = false
): WhiteboardShapeDescription {
	const dash =
		element.strokeStyle === "dashed"
			? `${element.strokeWidth * 4} ${element.strokeWidth * 3 + 4}`
			: element.strokeStyle === "dotted"
				? `${element.strokeWidth * 0.5} ${element.strokeWidth * 2.5 + 3}`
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
						element.strokeWidth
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
						element.strokeWidth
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
