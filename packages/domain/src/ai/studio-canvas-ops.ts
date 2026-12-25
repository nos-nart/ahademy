import { Schema } from "effect"
import {
	clearAllMindMapPositions,
	DEFAULT_WHITEBOARD_STYLE,
	makeMindMapCrossLinkId,
	type MindMapCrossLink,
	type MindMapNode,
	MindMapNodeCategory,
	pruneOrphanMindMapCrossLinks,
	snapMindMapPosition,
	validateMindMapCrossLink,
	WHITEBOARD_COLORS,
	type WhiteboardArrowBinding,
	WhiteboardArrowhead,
	WhiteboardArrowKindSchema,
	WhiteboardColor,
	type WhiteboardElement,
	type WhiteboardScene,
	WhiteboardStrokeStyle,
	type WhiteboardView
} from "../study-studio"
import {
	computeWhiteboardContentBounds,
	computeWhiteboardFitView,
	createWhiteboardElementsMap,
	getWhiteboardElementBounds,
	resolveWhiteboardArrowGeometry,
	type WhiteboardBox
} from "../whiteboard-geometry"

const DEFAULT_SHAPE_FONT_SIZE = 14
const DEFAULT_ARROW_FONT_SIZE = 13
const DEFAULT_TEXT_FONT_SIZE = 18
const DEFAULT_PLACEMENT_GAP = 36
const COLLISION_CLEARANCE = 20
const NUDGE_OFFSETS = [24, 48, 72, 108, 144] as const
const DEFAULT_FIT_VIEWPORT_WIDTH = 960
const DEFAULT_FIT_VIEWPORT_HEIGHT = 600
const DEFAULT_FIT_PADDING = 72
const DEFAULT_GROUP_BOX_PADDING = 40
const OVERLAP_MIN_AREA = 16
export const MAX_WHITEBOARD_OPS_PER_BATCH = 80
const MAX_WHITEBOARD_ABS_COORD = 100_000
const MIN_WHITEBOARD_SHAPE_SIZE = 16
const MAX_WHITEBOARD_SHAPE_SIZE = 20_000
const MIN_WHITEBOARD_STROKE_WIDTH = 0.5
const MAX_WHITEBOARD_STROKE_WIDTH = 32

const RADIAL_ANGLES_DEG = [
	0, 90, 180, 270, 45, 135, 225, 315, 22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5
] as const

const normalizeZero = (value: number): number => (Object.is(value, -0) ? 0 : value)

const round2 = (value: number): number => normalizeZero(Math.round(value * 100) / 100)

const isOptionalFinite = (value: number | undefined): boolean =>
	value === undefined || Number.isFinite(value)

const clampWhiteboardCoord = (value: number): number =>
	round2(Math.max(-MAX_WHITEBOARD_ABS_COORD, Math.min(MAX_WHITEBOARD_ABS_COORD, value)))

const clampWhiteboardAngle = (value: number | undefined, fallback = 0): number => {
	if (value === undefined || !Number.isFinite(value)) {
		return fallback
	}
	const wrapped = ((value % 360) + 360) % 360
	return round2(wrapped > 180 ? wrapped - 360 : wrapped)
}

const clampWhiteboardBend = (value: number): number =>
	round2(Math.max(-MAX_WHITEBOARD_SHAPE_SIZE, Math.min(MAX_WHITEBOARD_SHAPE_SIZE, value)))

const clampWhiteboardDimension = (value: number, min = MIN_WHITEBOARD_SHAPE_SIZE): number =>
	round2(Math.max(min, Math.min(MAX_WHITEBOARD_SHAPE_SIZE, value)))

const clampWhiteboardStrokeWidth = (value: number | undefined, fallback: number): number => {
	const raw = value !== undefined && Number.isFinite(value) ? value : fallback
	return round2(Math.max(MIN_WHITEBOARD_STROKE_WIDTH, Math.min(MAX_WHITEBOARD_STROKE_WIDTH, raw)))
}

function deterministicSeed(key: string): number {
	let hash = 2166136261
	for (let i = 0; i < key.length; i++) {
		hash ^= key.charCodeAt(i)
		hash = Math.imul(hash, 16777619)
	}
	const positive = (hash >>> 0) % 2_147_483_647
	return positive === 0 ? 1 : positive
}

const WHITEBOARD_COLOR_SET: ReadonlySet<string> = new Set(WHITEBOARD_COLORS)

const COLOR_ALIASES: Readonly<Record<string, WhiteboardColor>> = {
	black: "ink",
	dark: "ink",
	charcoal: "ink",
	gray: "grey",
	slate: "grey",
	silver: "grey",
	crimson: "red",
	rose: "red",
	emerald: "green",
	teal: "green",
	lime: "green",
	cyan: "blue",
	sky: "blue",
	navy: "blue",
	indigo: "blue",
	yellow: "amber",
	orange: "amber",
	gold: "amber",
	purple: "violet",
	magenta: "violet",
	pink: "violet"
}

export function normalizeColor(
	color: string | undefined,
	fallback: WhiteboardColor = "ink"
): WhiteboardColor {
	if (color === undefined) {
		return fallback
	}
	const key = color.trim().toLowerCase()
	if (WHITEBOARD_COLOR_SET.has(key)) {
		for (const candidate of WHITEBOARD_COLORS) {
			if (candidate === key) {
				return candidate
			}
		}
	}
	return COLOR_ALIASES[key] ?? fallback
}

function normalizeFill(
	fill: string | undefined,
	fallback: WhiteboardColor | "none" = "none"
): WhiteboardColor | "none" {
	if (fill === undefined) {
		return fallback
	}
	const key = fill.trim().toLowerCase()
	if (key === "none" || key === "transparent" || key === "") {
		return "none"
	}
	if (WHITEBOARD_COLOR_SET.has(key)) {
		for (const candidate of WHITEBOARD_COLORS) {
			if (candidate === key) {
				return candidate
			}
		}
	}
	return COLOR_ALIASES[key] ?? fallback
}

export const WhiteboardFillColorSchema = Schema.Union([WhiteboardColor, Schema.Literal("none")])
export type WhiteboardFillColor = typeof WhiteboardFillColorSchema.Type

export const WhiteboardOptionalArrowheadSchema = Schema.Union([
	WhiteboardArrowhead,
	Schema.Literal("none")
])
export type WhiteboardOptionalArrowhead = typeof WhiteboardOptionalArrowheadSchema.Type

const StudioFocusedGeoBaseFields = {
	id: Schema.String,
	x: Schema.Finite,
	y: Schema.Finite,
	w: Schema.Finite,
	h: Schema.Finite,
	color: WhiteboardColor,
	fill: WhiteboardFillColorSchema,
	text: Schema.optional(Schema.String),
	note: Schema.optional(Schema.String)
}

export const StudioFocusedRectangleShapeSchema = Schema.Struct({
	...StudioFocusedGeoBaseFields,
	type: Schema.Literal("rectangle")
})

export const StudioFocusedDiamondShapeSchema = Schema.Struct({
	...StudioFocusedGeoBaseFields,
	type: Schema.Literal("diamond")
})

export const StudioFocusedEllipseShapeSchema = Schema.Struct({
	...StudioFocusedGeoBaseFields,
	type: Schema.Literal("ellipse")
})

export const StudioFocusedArrowShapeSchema = Schema.Struct({
	id: Schema.String,
	type: Schema.Literal("arrow"),
	x1: Schema.Finite,
	y1: Schema.Finite,
	x2: Schema.Finite,
	y2: Schema.Finite,
	fromId: Schema.NullOr(Schema.String),
	toId: Schema.NullOr(Schema.String),
	kind: WhiteboardArrowKindSchema,
	bend: Schema.Finite,
	color: WhiteboardColor,
	text: Schema.optional(Schema.String),
	note: Schema.optional(Schema.String)
})

export const StudioFocusedLineShapeSchema = Schema.Struct({
	id: Schema.String,
	type: Schema.Literal("line"),
	x1: Schema.Finite,
	y1: Schema.Finite,
	x2: Schema.Finite,
	y2: Schema.Finite,
	color: WhiteboardColor,
	note: Schema.optional(Schema.String)
})

export const StudioFocusedTextShapeSchema = Schema.Struct({
	id: Schema.String,
	type: Schema.Literal("text"),
	x: Schema.Finite,
	y: Schema.Finite,
	w: Schema.Finite,
	h: Schema.Finite,
	text: Schema.String,
	fontSize: Schema.Finite,
	color: WhiteboardColor,
	note: Schema.optional(Schema.String)
})

export const StudioFocusedFreedrawShapeSchema = Schema.Struct({
	id: Schema.String,
	type: Schema.Literal("freedraw"),
	x: Schema.Finite,
	y: Schema.Finite,
	w: Schema.Finite,
	h: Schema.Finite,
	color: WhiteboardColor,
	pointCount: Schema.Int,
	note: Schema.optional(Schema.String)
})

export const StudioFocusedGeometryShapeSchema = Schema.Struct({
	id: Schema.String,
	type: Schema.Literal("geometry"),
	x: Schema.Finite,
	y: Schema.Finite,
	w: Schema.Finite,
	h: Schema.Finite,
	kind: Schema.Literals(["math-geometry", "math-3d"]),
	preset: Schema.String,
	color: WhiteboardColor,
	note: Schema.optional(Schema.String)
})

export const StudioFocusedShapeSchema = Schema.Union([
	StudioFocusedRectangleShapeSchema,
	StudioFocusedDiamondShapeSchema,
	StudioFocusedEllipseShapeSchema,
	StudioFocusedArrowShapeSchema,
	StudioFocusedLineShapeSchema,
	StudioFocusedTextShapeSchema,
	StudioFocusedFreedrawShapeSchema,
	StudioFocusedGeometryShapeSchema
])
export type StudioFocusedShape = typeof StudioFocusedShapeSchema.Type

export function toFocusedWhiteboardShapes(
	scene: WhiteboardScene
): ReadonlyArray<StudioFocusedShape> {
	const elementsById = createWhiteboardElementsMap(scene.elements)
	return scene.elements.map((el): StudioFocusedShape => {
		const optionalNote = el.note !== undefined && el.note.length > 0 ? { note: el.note } : {}
		switch (el.type) {
			case "rectangle":
			case "diamond":
			case "ellipse":
				return {
					id: el.id,
					type: el.type,
					x: round2(el.x),
					y: round2(el.y),
					w: round2(Math.max(1, el.width)),
					h: round2(Math.max(1, el.height)),
					color: el.stroke,
					fill: el.fill,
					...(el.label !== undefined && el.label.length > 0 ? { text: el.label } : {}),
					...optionalNote
				}
			case "arrow": {
				const geo = resolveWhiteboardArrowGeometry(el, elementsById)
				return {
					id: el.id,
					type: "arrow",
					x1: round2(geo.startPoint.x),
					y1: round2(geo.startPoint.y),
					x2: round2(geo.endPoint.x),
					y2: round2(geo.endPoint.y),
					fromId: el.startBinding?.targetId ?? null,
					toId: el.endBinding?.targetId ?? null,
					kind: geo.kind,
					bend: round2(el.bend ?? 0),
					color: el.stroke,
					...(el.label !== undefined && el.label.length > 0 ? { text: el.label } : {}),
					...optionalNote
				}
			}
			case "line": {
				const firstPt = el.points[0] ?? [0, 0]
				const lastPt = el.points[el.points.length - 1] ?? [el.width, el.height]
				return {
					id: el.id,
					type: "line",
					x1: round2(el.x + firstPt[0]),
					y1: round2(el.y + firstPt[1]),
					x2: round2(el.x + lastPt[0]),
					y2: round2(el.y + lastPt[1]),
					color: el.stroke,
					...optionalNote
				}
			}
			case "text":
				return {
					id: el.id,
					type: "text",
					x: round2(el.x),
					y: round2(el.y),
					w: round2(Math.max(1, el.width)),
					h: round2(Math.max(1, el.height)),
					text: el.text,
					fontSize: el.fontSize,
					color: el.stroke,
					...optionalNote
				}
			case "freedraw": {
				const bounds = getWhiteboardElementBounds(el, elementsById)
				return {
					id: el.id,
					type: "freedraw",
					x: round2(bounds.x),
					y: round2(bounds.y),
					w: round2(bounds.width),
					h: round2(bounds.height),
					color: el.stroke,
					pointCount: el.points.length,
					...optionalNote
				}
			}
			case "geometry":
				return {
					id: el.id,
					type: "geometry",
					x: round2(el.x),
					y: round2(el.y),
					w: round2(Math.max(1, el.width)),
					h: round2(Math.max(1, el.height)),
					kind: el.spec._tag,
					preset: el.spec.preset,
					color: el.stroke,
					...optionalNote
				}
		}
	})
}

export function toCompactMindMapOutline(root: MindMapNode): string {
	const lines: Array<string> = []
	const visit = (node: MindMapNode, depth: number): void => {
		const cleanLabel = node.label.replace(/\s+/g, " ").trim()
		lines.push(`${"  ".repeat(depth)}- [${node.id}] ${cleanLabel}`)
		for (const child of node.children) {
			visit(child, depth + 1)
		}
	}
	visit(root, 0)
	const crossLinks = root.crossLinks ?? []
	if (crossLinks.length > 0) {
		lines.push("Cross-links:")
		for (const link of crossLinks) {
			const labelSuffix =
				link.label !== undefined && link.label.trim().length > 0 ? ` (${link.label.trim()})` : ""
			lines.push(`- [${link.fromNodeId}] -> [${link.toNodeId}]${labelSuffix}`)
		}
	}
	return lines.join("\n")
}

export const WhiteboardAddKindSchema = Schema.Literals([
	"rectangle",
	"diamond",
	"ellipse",
	"text",
	"line"
])
export type WhiteboardAddKind = typeof WhiteboardAddKindSchema.Type

export const WhiteboardPlacementRelationSchema = Schema.Literals([
	"right_of",
	"left_of",
	"below",
	"above",
	"inside"
])
export type WhiteboardPlacementRelation = typeof WhiteboardPlacementRelationSchema.Type

export const WhiteboardPlacementAlignSchema = Schema.Literals(["start", "center", "end"])
export type WhiteboardPlacementAlign = typeof WhiteboardPlacementAlignSchema.Type

export const WhiteboardAlignmentKindSchema = Schema.Literals([
	"left",
	"center_x",
	"right",
	"top",
	"center_y",
	"bottom"
])
export type WhiteboardAlignmentKind = typeof WhiteboardAlignmentKindSchema.Type

export const WhiteboardDistributeAxisSchema = Schema.Literals(["horizontal", "vertical"])
export type WhiteboardDistributeAxis = typeof WhiteboardDistributeAxisSchema.Type

export const WhiteboardAddOpSchema = Schema.Struct({
	op: Schema.Literal("add"),
	id: Schema.optional(Schema.String),
	kind: WhiteboardAddKindSchema,
	text: Schema.optional(Schema.String),
	x: Schema.optional(Schema.Finite),
	y: Schema.optional(Schema.Finite),
	w: Schema.optional(Schema.Finite),
	h: Schema.optional(Schema.Finite),
	x2: Schema.optional(Schema.Finite),
	y2: Schema.optional(Schema.Finite),
	target: Schema.optional(Schema.String),
	relation: Schema.optional(WhiteboardPlacementRelationSchema),
	gap: Schema.optional(Schema.Finite),
	align: Schema.optional(WhiteboardPlacementAlignSchema),
	color: Schema.optional(Schema.String),
	fill: Schema.optional(Schema.String),
	strokeWidth: Schema.optional(Schema.Finite),
	strokeStyle: Schema.optional(WhiteboardStrokeStyle),
	fontSize: Schema.optional(Schema.Finite),
	angle: Schema.optional(Schema.Finite),
	note: Schema.optional(Schema.String)
})

export const WhiteboardConnectOpSchema = Schema.Struct({
	op: Schema.Literal("connect"),
	id: Schema.optional(Schema.String),
	fromId: Schema.optional(Schema.String),
	toId: Schema.optional(Schema.String),
	x1: Schema.optional(Schema.Finite),
	y1: Schema.optional(Schema.Finite),
	x2: Schema.optional(Schema.Finite),
	y2: Schema.optional(Schema.Finite),
	kind: Schema.optional(WhiteboardArrowKindSchema),
	bend: Schema.optional(Schema.Finite),
	text: Schema.optional(Schema.String),
	color: Schema.optional(Schema.String),
	strokeWidth: Schema.optional(Schema.Finite),
	strokeStyle: Schema.optional(WhiteboardStrokeStyle),
	startArrowhead: Schema.optional(WhiteboardOptionalArrowheadSchema),
	endArrowhead: Schema.optional(WhiteboardOptionalArrowheadSchema),
	note: Schema.optional(Schema.String)
})

export const WhiteboardPlaceOpSchema = Schema.Struct({
	op: Schema.Literal("place"),
	id: Schema.String,
	x: Schema.optional(Schema.Finite),
	y: Schema.optional(Schema.Finite),
	target: Schema.optional(Schema.String),
	relation: Schema.optional(WhiteboardPlacementRelationSchema),
	gap: Schema.optional(Schema.Finite),
	align: Schema.optional(WhiteboardPlacementAlignSchema)
})

export const WhiteboardUpdateOpSchema = Schema.Struct({
	op: Schema.Literal("update"),
	id: Schema.String,
	text: Schema.optional(Schema.String),
	x: Schema.optional(Schema.Finite),
	y: Schema.optional(Schema.Finite),
	w: Schema.optional(Schema.Finite),
	h: Schema.optional(Schema.Finite),
	color: Schema.optional(Schema.String),
	fill: Schema.optional(Schema.String),
	strokeWidth: Schema.optional(Schema.Finite),
	strokeStyle: Schema.optional(WhiteboardStrokeStyle),
	fontSize: Schema.optional(Schema.Finite),
	angle: Schema.optional(Schema.Finite),
	bend: Schema.optional(Schema.Finite),
	kind: Schema.optional(WhiteboardArrowKindSchema),
	note: Schema.optional(Schema.String)
})

export const WhiteboardAlignOpSchema = Schema.Struct({
	op: Schema.Literal("align"),
	ids: Schema.Array(Schema.String),
	alignment: WhiteboardAlignmentKindSchema
})

export const WhiteboardDistributeOpSchema = Schema.Struct({
	op: Schema.Literal("distribute"),
	ids: Schema.Array(Schema.String),
	axis: WhiteboardDistributeAxisSchema,
	gap: Schema.optional(Schema.Finite)
})

export const WhiteboardGroupBoxOpSchema = Schema.Struct({
	op: Schema.Literal("group_box"),
	id: Schema.optional(Schema.String),
	ids: Schema.Array(Schema.String),
	text: Schema.optional(Schema.String),
	color: Schema.optional(Schema.String),
	fill: Schema.optional(Schema.String),
	padding: Schema.optional(Schema.Finite),
	note: Schema.optional(Schema.String)
})

export const WhiteboardUntangleOpSchema = Schema.Struct({
	op: Schema.Literal("untangle"),
	ids: Schema.optional(Schema.Array(Schema.String)),
	maxDistance: Schema.optional(Schema.Finite)
})

export const WhiteboardRemoveOpSchema = Schema.Struct({
	op: Schema.Literal("remove"),
	ids: Schema.Array(Schema.String)
})

export const WhiteboardClearOpSchema = Schema.Struct({
	op: Schema.Literal("clear")
})

export const WhiteboardFitViewOpSchema = Schema.Struct({
	op: Schema.Literal("fit_view"),
	viewportWidth: Schema.optional(Schema.Finite),
	viewportHeight: Schema.optional(Schema.Finite),
	padding: Schema.optional(Schema.Finite)
})

export const WhiteboardCanvasOpSchema = Schema.Union([
	WhiteboardAddOpSchema,
	WhiteboardConnectOpSchema,
	WhiteboardPlaceOpSchema,
	WhiteboardUpdateOpSchema,
	WhiteboardAlignOpSchema,
	WhiteboardDistributeOpSchema,
	WhiteboardGroupBoxOpSchema,
	WhiteboardUntangleOpSchema,
	WhiteboardRemoveOpSchema,
	WhiteboardClearOpSchema,
	WhiteboardFitViewOpSchema
])
export type WhiteboardCanvasOp = typeof WhiteboardCanvasOpSchema.Type

export const WhiteboardApplyOpsInputSchema = Schema.Struct({
	ops: Schema.Array(WhiteboardCanvasOpSchema)
})
export type WhiteboardApplyOpsInput = typeof WhiteboardApplyOpsInputSchema.Type

export interface EstimatedWhiteboardTextDimensions {
	readonly width: number
	readonly height: number
	readonly textWidth: number
	readonly textHeight: number
	readonly maxWordWidth: number
	readonly lineCount: number
}

function clampWhiteboardFontSize(fontSize: number | undefined, fallback: number): number {
	const raw = fontSize !== undefined && Number.isFinite(fontSize) ? fontSize : fallback
	return Math.max(8, Math.min(96, Math.round(raw)))
}

export function estimateWhiteboardTextDimensions(
	text: string,
	fontSize: number,
	kind: "rectangle" | "diamond" | "ellipse" | "text"
): EstimatedWhiteboardTextDimensions {
	const safeFontSize = clampWhiteboardFontSize(fontSize, DEFAULT_SHAPE_FONT_SIZE)
	const charWidth = safeFontSize * 0.58
	const lineHeight = safeFontSize * 1.35
	const lines = text.split("\n")
	const lineCount = Math.max(1, lines.length)

	let maxLineChars = 0
	let maxWordChars = 0
	for (const line of lines) {
		const lineChars = Array.from(line).length
		if (lineChars > maxLineChars) {
			maxLineChars = lineChars
		}
		for (const word of line.split(/\s+/)) {
			const wordChars = Array.from(word).length
			if (wordChars > maxWordChars) {
				maxWordChars = wordChars
			}
		}
	}

	const textWidth = maxLineChars * charWidth
	const textHeight = lineCount * lineHeight
	const maxWordWidth = maxWordChars * charWidth

	let width: number
	let height: number
	switch (kind) {
		case "rectangle":
			width = Math.max(120, Math.ceil(textWidth) + 40)
			height = Math.max(60, Math.ceil(textHeight) + 32)
			break
		case "ellipse":
			width = Math.max(130, Math.ceil(textWidth * 1.35) + 40)
			height = Math.max(68, Math.ceil(textHeight * 1.35) + 32)
			break
		case "diamond":
			width = Math.max(140, Math.ceil(textWidth * 1.45) + 44)
			height = Math.max(84, Math.ceil(textHeight * 1.45) + 36)
			break
		case "text":
			width = Math.max(60, Math.ceil(textWidth) + 12)
			height = Math.max(safeFontSize * 1.35, Math.ceil(textHeight) + 6)
			break
	}

	return {
		width,
		height: round2(height),
		textWidth: round2(textWidth),
		textHeight: round2(textHeight),
		maxWordWidth: round2(maxWordWidth),
		lineCount
	}
}

export const WhiteboardLintCodeSchema = Schema.Literals([
	"overlapping-shapes",
	"text-overflow",
	"friendless-arrow",
	"short-labeled-arrow"
])
export type WhiteboardLintCode = typeof WhiteboardLintCodeSchema.Type

export const WhiteboardLintIssueSchema = Schema.Struct({
	code: WhiteboardLintCodeSchema,
	severity: Schema.Literals(["warning", "error"]),
	elementIds: Schema.Array(Schema.String),
	message: Schema.String
})
export type WhiteboardLintIssue = typeof WhiteboardLintIssueSchema.Type

function isSolidShapeElement(element: WhiteboardElement): boolean {
	return (
		element.type === "rectangle" ||
		element.type === "diamond" ||
		element.type === "ellipse" ||
		element.type === "text" ||
		element.type === "geometry"
	)
}

function boxEncloses(outer: WhiteboardBox, inner: WhiteboardBox): boolean {
	return (
		outer.x <= inner.x + 1 &&
		outer.y <= inner.y + 1 &&
		outer.x + outer.width >= inner.x + inner.width - 1 &&
		outer.y + outer.height >= inner.y + inner.height - 1
	)
}

function boxIntersectionArea(a: WhiteboardBox, b: WhiteboardBox): number {
	const x1 = Math.max(a.x, b.x)
	const y1 = Math.max(a.y, b.y)
	const x2 = Math.min(a.x + a.width, b.x + b.width)
	const y2 = Math.min(a.y + a.height, b.y + b.height)
	const w = x2 - x1
	const h = y2 - y1
	return w > 0 && h > 0 ? w * h : 0
}

function boxesCollideWithClearance(a: WhiteboardBox, b: WhiteboardBox, clearance: number): boolean {
	return (
		a.x < b.x + b.width + clearance &&
		a.x + a.width + clearance > b.x &&
		a.y < b.y + b.height + clearance &&
		a.y + a.height + clearance > b.y
	)
}

function collectContainerIds(
	elements: ReadonlyArray<WhiteboardElement>,
	elementsById: ReadonlyMap<string, WhiteboardElement>
): ReadonlySet<string> {
	const solids = elements.filter(isSolidShapeElement)
	const boundsById = new Map<string, WhiteboardBox>()
	for (const el of solids) {
		boundsById.set(el.id, getWhiteboardElementBounds(el, elementsById))
	}
	const containerIds = new Set<string>()
	for (const candidate of solids) {
		if (candidate.type !== "rectangle") {
			continue
		}
		const outer = boundsById.get(candidate.id)
		if (outer === undefined) {
			continue
		}
		for (const other of solids) {
			if (other.id === candidate.id) {
				continue
			}
			const inner = boundsById.get(other.id)
			if (
				inner !== undefined &&
				boxEncloses(outer, inner) &&
				(outer.width > inner.width + 2 || outer.height > inner.height + 2)
			) {
				containerIds.add(candidate.id)
				break
			}
		}
	}
	return containerIds
}

function estimateWrappedLineCount(text: string, maxInnerWidth: number, charWidth: number): number {
	const safeMaxWidth = Math.max(charWidth, maxInnerWidth)
	let totalLines = 0
	for (const rawLine of text.split("\n")) {
		const trimmed = rawLine.trim()
		if (trimmed.length === 0) {
			totalLines += 1
			continue
		}
		const words = trimmed.split(/\s+/)
		let currentLineWidth = 0
		let linesForParagraph = 1
		for (const word of words) {
			const wordWidth = Array.from(word).length * charWidth
			if (currentLineWidth === 0) {
				currentLineWidth = wordWidth
			} else if (currentLineWidth + charWidth + wordWidth <= safeMaxWidth) {
				currentLineWidth += charWidth + wordWidth
			} else {
				linesForParagraph += 1
				currentLineWidth = wordWidth
			}
		}
		totalLines += linesForParagraph
	}
	return Math.max(1, totalLines)
}

export function lintWhiteboardScene(scene: WhiteboardScene): ReadonlyArray<WhiteboardLintIssue> {
	const issues: Array<WhiteboardLintIssue> = []
	const elementsById = createWhiteboardElementsMap(scene.elements)
	const solidElements = scene.elements.filter(isSolidShapeElement)

	const solidBounds = solidElements.map((el) => ({
		element: el,
		box: getWhiteboardElementBounds(el, elementsById)
	}))

	for (let i = 0; i < solidBounds.length; i++) {
		const itemA = solidBounds[i]
		if (itemA === undefined) continue
		for (let j = i + 1; j < solidBounds.length; j++) {
			const itemB = solidBounds[j]
			if (itemB === undefined) continue
			const area = boxIntersectionArea(itemA.box, itemB.box)
			if (
				area > OVERLAP_MIN_AREA &&
				!boxEncloses(itemA.box, itemB.box) &&
				!boxEncloses(itemB.box, itemA.box)
			) {
				issues.push({
					code: "overlapping-shapes",
					severity: "warning",
					elementIds: [itemA.element.id, itemB.element.id],
					message: `Shapes "${itemA.element.id}" and "${itemB.element.id}" overlap by ${Math.round(area)}px²; run untangle or adjust placement.`
				})
			}
		}
	}

	for (const el of scene.elements) {
		if (
			(el.type === "rectangle" || el.type === "diamond" || el.type === "ellipse") &&
			el.label !== undefined &&
			el.label.trim().length > 0
		) {
			const fontSize = clampWhiteboardFontSize(el.fontSize, DEFAULT_SHAPE_FONT_SIZE)
			const charWidth = fontSize * 0.58
			const lineHeight = fontSize * 1.35
			const est = estimateWhiteboardTextDimensions(el.label, fontSize, el.type)

			const padX = el.type === "diamond" ? 28 : 24
			const padY = el.type === "diamond" ? 20 : 16
			const roomFactor = el.type === "diamond" ? 1.45 : el.type === "ellipse" ? 1.35 : 1

			const innerW = Math.max(1, (el.width - padX) / roomFactor)
			const innerH = Math.max(1, (el.height - padY) / roomFactor)
			const wrappedLines = estimateWrappedLineCount(el.label, innerW, charWidth)
			const wrappedHeight = wrappedLines * lineHeight

			if (est.maxWordWidth > innerW || est.textWidth > innerW || wrappedHeight > innerH) {
				issues.push({
					code: "text-overflow",
					severity: "warning",
					elementIds: [el.id],
					message: `Shape "${el.id}" label overflows inner bounds (${Math.round(el.width)}x${Math.round(el.height)}); increase w to at least ${est.width} (and h to ${est.height}) or wrap lines with \\n.`
				})
			}
		}
	}

	const shapeCount = solidElements.length
	for (const el of scene.elements) {
		if (el.type !== "arrow") {
			continue
		}
		const danglingStart = el.startBinding != null && !elementsById.has(el.startBinding.targetId)
		const danglingEnd = el.endBinding != null && !elementsById.has(el.endBinding.targetId)
		const unboundWithShapes = el.startBinding == null && el.endBinding == null && shapeCount >= 2

		if (danglingStart || danglingEnd || unboundWithShapes) {
			const reason =
				danglingStart || danglingEnd
					? "references a missing target shape"
					: "has no shape bindings while shapes exist on canvas"
			issues.push({
				code: "friendless-arrow",
				severity: "warning",
				elementIds: [el.id],
				message: `Arrow "${el.id}" ${reason}; bind fromId/toId to valid shape IDs.`
			})
		}

		if (el.label !== undefined && el.label.trim().length > 0) {
			const geo = resolveWhiteboardArrowGeometry(el, elementsById)
			const fontSize = clampWhiteboardFontSize(el.fontSize, DEFAULT_ARROW_FONT_SIZE)
			const lines = el.label.trim().split("\n")
			let maxChars = 1
			for (const line of lines) {
				const len = Array.from(line).length
				if (len > maxChars) {
					maxChars = len
				}
			}
			const estimatedLabelWidth = maxChars * fontSize * 0.62
			if (geo.shaftLength < estimatedLabelWidth + 20) {
				issues.push({
					code: "short-labeled-arrow",
					severity: "warning",
					elementIds: [el.id],
					message: `Arrow "${el.id}" shaft (${Math.round(geo.shaftLength)}px) is too short for label "${el.label.trim()}" (needs >= ${Math.ceil(estimatedLabelWidth + 20)}px); increase spacing between endpoints.`
				})
			}
		}
	}

	return issues
}

function computeRelativeCandidatePosition(
	targetBox: WhiteboardBox,
	width: number,
	height: number,
	relation: WhiteboardPlacementRelation,
	gap: number,
	align: WhiteboardPlacementAlign
): { readonly x: number; readonly y: number } {
	const alignY = (): number => {
		switch (align) {
			case "start":
				return targetBox.y
			case "center":
				return targetBox.y + (targetBox.height - height) / 2
			case "end":
				return targetBox.y + targetBox.height - height
		}
	}
	const alignX = (): number => {
		switch (align) {
			case "start":
				return targetBox.x
			case "center":
				return targetBox.x + (targetBox.width - width) / 2
			case "end":
				return targetBox.x + targetBox.width - width
		}
	}

	switch (relation) {
		case "right_of":
			return {
				x: round2(targetBox.x + targetBox.width + gap),
				y: round2(alignY())
			}
		case "left_of":
			return {
				x: round2(targetBox.x - gap - width),
				y: round2(alignY())
			}
		case "below":
			return {
				x: round2(alignX()),
				y: round2(targetBox.y + targetBox.height + gap)
			}
		case "above":
			return {
				x: round2(alignX()),
				y: round2(targetBox.y - gap - height)
			}
		case "inside": {
			const pad = Math.min(Math.max(12, gap), 24)
			if (align === "start") {
				return {
					x: round2(targetBox.x + pad),
					y: round2(targetBox.y + pad)
				}
			}
			if (align === "end") {
				return {
					x: round2(targetBox.x + targetBox.width - width - pad),
					y: round2(targetBox.y + targetBox.height - height - pad)
				}
			}
			return {
				x: round2(targetBox.x + (targetBox.width - width) / 2),
				y: round2(targetBox.y + (targetBox.height - height) / 2)
			}
		}
	}
}

function oppositeRelation(
	relation: WhiteboardPlacementRelation
): WhiteboardPlacementRelation | null {
	switch (relation) {
		case "right_of":
			return "left_of"
		case "left_of":
			return "right_of"
		case "below":
			return "above"
		case "above":
			return "below"
		case "inside":
			return null
	}
}

function collectObstacleBoxes(
	elements: ReadonlyArray<WhiteboardElement>,
	elementsById: ReadonlyMap<string, WhiteboardElement>,
	excludeIds: ReadonlySet<string>,
	targetBox: WhiteboardBox | null,
	relation: WhiteboardPlacementRelation | null
): ReadonlyArray<WhiteboardBox> {
	const containerIds = collectContainerIds(elements, elementsById)
	const obstacles: Array<WhiteboardBox> = []
	for (const el of elements) {
		if (!isSolidShapeElement(el)) {
			continue
		}
		if (excludeIds.has(el.id)) {
			continue
		}
		if (containerIds.has(el.id)) {
			continue
		}
		const box = getWhiteboardElementBounds(el, elementsById)
		if (targetBox !== null && relation === "inside" && boxEncloses(box, targetBox)) {
			continue
		}
		obstacles.push(box)
	}
	return obstacles
}

function hasAnyCollision(
	candidate: WhiteboardBox,
	obstacles: ReadonlyArray<WhiteboardBox>,
	clearance: number
): boolean {
	for (const obs of obstacles) {
		if (boxesCollideWithClearance(candidate, obs, clearance)) {
			return true
		}
	}
	return false
}

function totalOverlapScore(
	candidate: WhiteboardBox,
	obstacles: ReadonlyArray<WhiteboardBox>,
	clearance: number
): number {
	let score = 0
	const expanded: WhiteboardBox = {
		x: candidate.x - clearance / 2,
		y: candidate.y - clearance / 2,
		width: candidate.width + clearance,
		height: candidate.height + clearance
	}
	for (const obs of obstacles) {
		score += boxIntersectionArea(expanded, obs)
	}
	return score
}

function solvePlacement(input: {
	readonly elementId: string
	readonly width: number
	readonly height: number
	readonly target: WhiteboardElement
	readonly relation: WhiteboardPlacementRelation
	readonly gap: number
	readonly align: WhiteboardPlacementAlign
	readonly elements: ReadonlyArray<WhiteboardElement>
	readonly elementsById: ReadonlyMap<string, WhiteboardElement>
	readonly adjusted: Array<string>
}): { readonly x: number; readonly y: number } {
	const targetBox = getWhiteboardElementBounds(input.target, input.elementsById)
	const base = computeRelativeCandidatePosition(
		targetBox,
		input.width,
		input.height,
		input.relation,
		input.gap,
		input.align
	)

	const excludeIds = new Set<string>([input.elementId])
	if (input.relation === "inside" || input.gap < COLLISION_CLEARANCE) {
		excludeIds.add(input.target.id)
	}
	const obstacles = collectObstacleBoxes(
		input.elements,
		input.elementsById,
		excludeIds,
		targetBox,
		input.relation
	)

	const makeBox = (x: number, y: number): WhiteboardBox => ({
		x,
		y,
		width: input.width,
		height: input.height
	})

	if (!hasAnyCollision(makeBox(base.x, base.y), obstacles, COLLISION_CLEARANCE)) {
		return base
	}

	const isHorizontalPrimary = input.relation === "right_of" || input.relation === "left_of"

	const candidates: Array<{
		readonly x: number
		readonly y: number
		readonly reason: string
	}> = []

	for (const offset of NUDGE_OFFSETS) {
		if (input.relation === "inside") {
			candidates.push(
				{ x: round2(base.x), y: round2(base.y + offset), reason: `nudged +${offset}y inside` },
				{ x: round2(base.x), y: round2(base.y - offset), reason: `nudged -${offset}y inside` },
				{ x: round2(base.x + offset), y: round2(base.y), reason: `nudged +${offset}x inside` },
				{ x: round2(base.x - offset), y: round2(base.y), reason: `nudged -${offset}x inside` }
			)
		} else if (isHorizontalPrimary) {
			candidates.push(
				{ x: base.x, y: round2(base.y + offset), reason: `nudged +${offset}y` },
				{ x: base.x, y: round2(base.y - offset), reason: `nudged -${offset}y` }
			)
		} else {
			candidates.push(
				{ x: round2(base.x + offset), y: base.y, reason: `nudged +${offset}x` },
				{ x: round2(base.x - offset), y: base.y, reason: `nudged -${offset}x` }
			)
		}
	}

	const flipped = oppositeRelation(input.relation)
	if (flipped !== null) {
		const oppBase = computeRelativeCandidatePosition(
			targetBox,
			input.width,
			input.height,
			flipped,
			input.gap,
			input.align
		)
		candidates.push({
			x: oppBase.x,
			y: oppBase.y,
			reason: `flipped to ${flipped}`
		})
		for (const offset of NUDGE_OFFSETS) {
			if (isHorizontalPrimary) {
				candidates.push(
					{
						x: oppBase.x,
						y: round2(oppBase.y + offset),
						reason: `flipped to ${flipped} and nudged +${offset}y`
					},
					{
						x: oppBase.x,
						y: round2(oppBase.y - offset),
						reason: `flipped to ${flipped} and nudged -${offset}y`
					}
				)
			} else {
				candidates.push(
					{
						x: round2(oppBase.x + offset),
						y: oppBase.y,
						reason: `flipped to ${flipped} and nudged +${offset}x`
					},
					{
						x: round2(oppBase.x - offset),
						y: oppBase.y,
						reason: `flipped to ${flipped} and nudged -${offset}x`
					}
				)
			}
		}
	}

	for (const candidate of candidates) {
		if (!hasAnyCollision(makeBox(candidate.x, candidate.y), obstacles, COLLISION_CLEARANCE)) {
			input.adjusted.push(
				`${input.elementId}: ${candidate.reason} from (${base.x}, ${base.y}) to (${candidate.x}, ${candidate.y})`
			)
			return { x: candidate.x, y: candidate.y }
		}
	}

	let best = {
		x: base.x,
		y: base.y,
		score: totalOverlapScore(makeBox(base.x, base.y), obstacles, COLLISION_CLEARANCE),
		reason: "kept base"
	}
	for (const candidate of candidates) {
		const score = totalOverlapScore(
			makeBox(candidate.x, candidate.y),
			obstacles,
			COLLISION_CLEARANCE
		)
		if (score < best.score) {
			best = { x: candidate.x, y: candidate.y, score, reason: candidate.reason }
		}
	}
	if (best.x !== base.x || best.y !== base.y) {
		input.adjusted.push(
			`${input.elementId}: ${best.reason} from (${base.x}, ${base.y}) to (${best.x}, ${best.y})`
		)
	}
	return { x: best.x, y: best.y }
}

function autoPlaceOnCanvas(
	elements: ReadonlyArray<WhiteboardElement>,
	elementsById: ReadonlyMap<string, WhiteboardElement>,
	width: number,
	height: number
): { readonly x: number; readonly y: number } {
	const bounds = computeWhiteboardContentBounds(elements)
	if (bounds === null) {
		return { x: 80, y: 80 }
	}
	const preferRight = bounds.width <= bounds.height * 1.6
	const startX = preferRight ? round2(bounds.x + bounds.width + 48) : round2(bounds.x)
	const startY = preferRight ? round2(bounds.y) : round2(bounds.y + bounds.height + 48)

	const obstacles = collectObstacleBoxes(elements, elementsById, new Set(), null, null)
	const candidate: WhiteboardBox = { x: startX, y: startY, width, height }
	if (!hasAnyCollision(candidate, obstacles, COLLISION_CLEARANCE)) {
		return { x: startX, y: startY }
	}
	return {
		x: round2(bounds.x),
		y: round2(bounds.y + bounds.height + 48)
	}
}

export interface WhiteboardCompileOptions {
	readonly viewportWidth?: number | undefined
	readonly viewportHeight?: number | undefined
	readonly fitPadding?: number | undefined
}

export interface WhiteboardOpExecutionResult {
	readonly index: number
	readonly op: WhiteboardCanvasOp["op"]
	readonly ok: boolean
	readonly elementId?: string | undefined
	readonly message?: string | undefined
}

export interface CompiledWhiteboardOpsResult {
	readonly nextScene: WhiteboardScene
	readonly elementsChanged: boolean
	readonly results: ReadonlyArray<WhiteboardOpExecutionResult>
	readonly createdIds: ReadonlyArray<string>
	readonly removedIds: ReadonlyArray<string>
	readonly adjusted: ReadonlyArray<string>
	readonly lints: ReadonlyArray<WhiteboardLintIssue>
	readonly contentBounds: WhiteboardBox | null
	readonly didFitView: boolean
}

function allocateElementId(
	requestedId: string | undefined,
	prefix: string,
	usedIds: Set<string>,
	counterRef: { value: number }
): { readonly ok: true; readonly id: string } | { readonly ok: false; readonly id: string } {
	if (requestedId !== undefined && requestedId.trim().length > 0) {
		const trimmed = requestedId.trim()
		if (usedIds.has(trimmed)) {
			return { ok: false, id: trimmed }
		}
		usedIds.add(trimmed)
		return { ok: true, id: trimmed }
	}
	while (true) {
		counterRef.value += 1
		const candidate = `${prefix}-${counterRef.value}`
		if (!usedIds.has(candidate)) {
			usedIds.add(candidate)
			return { ok: true, id: candidate }
		}
	}
}

function shiftElementBy(
	el: WhiteboardElement,
	dx: number,
	dy: number,
	elementsById?: ReadonlyMap<string, WhiteboardElement>
): WhiteboardElement {
	if (dx === 0 && dy === 0) {
		return el
	}
	if (
		el.type === "arrow" &&
		(el.startBinding != null || el.endBinding != null) &&
		elementsById !== undefined
	) {
		const baked = resolveWhiteboardArrowGeometry(el, elementsById)
		const spanX = round2(baked.endPoint.x - baked.startPoint.x)
		const spanY = round2(baked.endPoint.y - baked.startPoint.y)
		const { startBinding: _sb, endBinding: _eb, ...rest } = el
		return {
			...rest,
			x: clampWhiteboardCoord(baked.startPoint.x + dx),
			y: clampWhiteboardCoord(baked.startPoint.y + dy),
			width: Math.max(1, round2(Math.abs(spanX))),
			height: Math.max(1, round2(Math.abs(spanY))),
			points: [
				[0, 0],
				[spanX, spanY]
			],
			startBinding: null,
			endBinding: null
		}
	}
	return {
		...el,
		x: clampWhiteboardCoord(el.x + dx),
		y: clampWhiteboardCoord(el.y + dy)
	}
}

export function removeWhiteboardElementsWithBindingBake(
	elements: ReadonlyArray<WhiteboardElement>,
	removeIds: ReadonlySet<string>
): {
	readonly elements: Array<WhiteboardElement>
	readonly removedIds: Array<string>
} {
	if (removeIds.size === 0) {
		return { elements: [...elements], removedIds: [] }
	}
	const elementsById = createWhiteboardElementsMap(elements)
	const surviving: Array<WhiteboardElement> = []
	const removedIds: Array<string> = []

	for (const el of elements) {
		if (removeIds.has(el.id)) {
			removedIds.push(el.id)
			continue
		}
		if (el.type === "arrow") {
			const startDetached = el.startBinding != null && removeIds.has(el.startBinding.targetId)
			const endDetached = el.endBinding != null && removeIds.has(el.endBinding.targetId)
			if (startDetached || endDetached) {
				const geo = resolveWhiteboardArrowGeometry(el, elementsById)
				const bakedX = round2(geo.startPoint.x)
				const bakedY = round2(geo.startPoint.y)
				const bakedDx = round2(geo.endPoint.x - geo.startPoint.x)
				const bakedDy = round2(geo.endPoint.y - geo.startPoint.y)
				const { startBinding: prevStart, endBinding: prevEnd, ...arrowRest } = el
				surviving.push({
					...arrowRest,
					x: bakedX,
					y: bakedY,
					width: Math.max(1, round2(Math.abs(bakedDx))),
					height: Math.max(1, round2(Math.abs(bakedDy))),
					points: [
						[0, 0],
						[bakedDx, bakedDy]
					],
					...(!startDetached && prevStart !== undefined ? { startBinding: prevStart } : {}),
					...(!endDetached && prevEnd !== undefined ? { endBinding: prevEnd } : {})
				})
				continue
			}
		}
		surviving.push(el)
	}

	return { elements: surviving, removedIds }
}

export function compileWhiteboardOps(
	scene: WhiteboardScene,
	ops: ReadonlyArray<WhiteboardCanvasOp>,
	options?: WhiteboardCompileOptions
): CompiledWhiteboardOpsResult {
	let elements: Array<WhiteboardElement> = [...scene.elements]
	let view: WhiteboardView | null = scene.view
	let elementsChanged = false
	let didFitView = false

	const results: Array<WhiteboardOpExecutionResult> = []
	const createdIds: Array<string> = []
	const removedIds: Array<string> = []
	const adjusted: Array<string> = []

	const usedIds = new Set<string>(elements.map((el) => el.id))
	const idCounter = { value: elements.length }

	for (let index = 0; index < ops.length; index++) {
		const op = ops[index]
		if (op === undefined) {
			continue
		}
		if (index >= MAX_WHITEBOARD_OPS_PER_BATCH) {
			results.push({
				index,
				op: op.op,
				ok: false,
				message: `Batch exceeds maximum of ${MAX_WHITEBOARD_OPS_PER_BATCH} ops; split remaining ops into another call.`
			})
			continue
		}

		switch (op.op) {
			case "add": {
				const allocated = allocateElementId(op.id, "el", usedIds, idCounter)
				if (!allocated.ok) {
					results.push({
						index,
						op: "add",
						ok: false,
						elementId: allocated.id,
						message: `Element id "${allocated.id}" already exists.`
					})
					break
				}
				const id = allocated.id
				if (
					!isOptionalFinite(op.x) ||
					!isOptionalFinite(op.y) ||
					!isOptionalFinite(op.x2) ||
					!isOptionalFinite(op.y2) ||
					!isOptionalFinite(op.w) ||
					!isOptionalFinite(op.h)
				) {
					usedIds.delete(id)
					results.push({
						index,
						op: "add",
						ok: false,
						elementId: id,
						message: "Invalid non-finite coordinate or dimension."
					})
					break
				}
				const elementsById = createWhiteboardElementsMap(elements)
				const stroke = normalizeColor(op.color, DEFAULT_WHITEBOARD_STYLE.stroke)
				const fill = normalizeFill(op.fill, "none")
				const fillStyle = fill === "none" ? "hachure" : "solid"
				const strokeWidth = clampWhiteboardStrokeWidth(
					op.strokeWidth,
					DEFAULT_WHITEBOARD_STYLE.strokeWidth
				)
				const strokeStyle = op.strokeStyle ?? DEFAULT_WHITEBOARD_STYLE.strokeStyle
				const angle = clampWhiteboardAngle(op.angle, 0)
				const noteSpread = op.note !== undefined && op.note.length > 0 ? { note: op.note } : {}

				if (op.kind === "line") {
					if ((op.target !== undefined) !== (op.relation !== undefined)) {
						usedIds.delete(id)
						results.push({
							index,
							op: "add",
							ok: false,
							elementId: id,
							message: "Relative placement requires both target and relation."
						})
						break
					}
					const lineDx =
						op.w !== undefined
							? Math.max(-MAX_WHITEBOARD_SHAPE_SIZE, Math.min(MAX_WHITEBOARD_SHAPE_SIZE, op.w))
							: op.x2 !== undefined && op.x !== undefined
								? Math.max(
										-MAX_WHITEBOARD_SHAPE_SIZE,
										Math.min(MAX_WHITEBOARD_SHAPE_SIZE, op.x2 - op.x)
									)
								: 160
					const lineDy =
						op.h !== undefined
							? Math.max(-MAX_WHITEBOARD_SHAPE_SIZE, Math.min(MAX_WHITEBOARD_SHAPE_SIZE, op.h))
							: op.y2 !== undefined && op.y !== undefined
								? Math.max(
										-MAX_WHITEBOARD_SHAPE_SIZE,
										Math.min(MAX_WHITEBOARD_SHAPE_SIZE, op.y2 - op.y)
									)
								: 0
					const lineWidthHint = clampWhiteboardDimension(Math.abs(lineDx), 1)
					const lineHeightHint = clampWhiteboardDimension(Math.abs(lineDy), 1)
					let lineOrigin: { readonly x: number; readonly y: number }
					if (op.target !== undefined && op.relation !== undefined) {
						if (op.target === id) {
							usedIds.delete(id)
							results.push({
								index,
								op: "add",
								ok: false,
								elementId: id,
								message: `Cannot place element "${id}" relative to itself.`
							})
							break
						}
						const targetEl = elementsById.get(op.target)
						if (targetEl === undefined) {
							usedIds.delete(id)
							results.push({
								index,
								op: "add",
								ok: false,
								elementId: id,
								message: `Target shape "${op.target}" not found.`
							})
							break
						}
						const placementGap =
							op.gap !== undefined && Number.isFinite(op.gap) ? op.gap : DEFAULT_PLACEMENT_GAP
						const solved = solvePlacement({
							elementId: id,
							width: lineWidthHint,
							height: lineHeightHint,
							target: targetEl,
							relation: op.relation,
							gap: placementGap,
							align: op.align ?? "center",
							elements,
							elementsById,
							adjusted
						})
						lineOrigin = {
							x: clampWhiteboardCoord(lineDx < 0 ? solved.x + Math.abs(lineDx) : solved.x),
							y: clampWhiteboardCoord(lineDy < 0 ? solved.y + Math.abs(lineDy) : solved.y)
						}
					} else if (op.x === undefined && op.y === undefined) {
						lineOrigin = autoPlaceOnCanvas(elements, elementsById, lineWidthHint, lineHeightHint)
					} else {
						lineOrigin = {
							x: clampWhiteboardCoord(op.x ?? 80),
							y: clampWhiteboardCoord(op.y ?? 80)
						}
					}
					const x1 = clampWhiteboardCoord(op.x ?? lineOrigin.x)
					const y1 = clampWhiteboardCoord(op.y ?? lineOrigin.y)
					const x2 = clampWhiteboardCoord(op.x2 ?? x1 + lineDx)
					const y2 = clampWhiteboardCoord(op.y2 ?? y1 + lineDy)
					const dx = round2(x2 - x1)
					const dy = round2(y2 - y1)
					elements.push({
						id,
						type: "line",
						x: x1,
						y: y1,
						width: Math.max(1, round2(Math.abs(dx))),
						height: Math.max(1, round2(Math.abs(dy))),
						angle,
						stroke,
						fill: "none",
						fillStyle: "solid",
						strokeWidth,
						strokeStyle,
						roughness: DEFAULT_WHITEBOARD_STYLE.roughness,
						edges: DEFAULT_WHITEBOARD_STYLE.edges,
						opacity: DEFAULT_WHITEBOARD_STYLE.opacity,
						seed: deterministicSeed(id),
						points: [
							[0, 0],
							[dx, dy]
						],
						startArrowhead: null,
						endArrowhead: null,
						...noteSpread
					})
					createdIds.push(id)
					elementsChanged = true
					results.push({ index, op: "add", ok: true, elementId: id })
					break
				}

				const textContent = op.text ?? ""
				const defaultFontSize =
					op.kind === "text" ? DEFAULT_TEXT_FONT_SIZE : DEFAULT_SHAPE_FONT_SIZE
				const fontSize = clampWhiteboardFontSize(op.fontSize, defaultFontSize)
				const estimated = estimateWhiteboardTextDimensions(textContent, fontSize, op.kind)
				const width = op.w !== undefined ? clampWhiteboardDimension(op.w) : estimated.width
				const height = op.h !== undefined ? clampWhiteboardDimension(op.h) : estimated.height

				let pos: { readonly x: number; readonly y: number }
				if (op.target !== undefined && op.relation !== undefined) {
					if (op.target === id) {
						usedIds.delete(id)
						results.push({
							index,
							op: "add",
							ok: false,
							elementId: id,
							message: `Cannot place element "${id}" relative to itself.`
						})
						break
					}
					const targetEl = elementsById.get(op.target)
					if (targetEl === undefined) {
						usedIds.delete(id)
						results.push({
							index,
							op: "add",
							ok: false,
							elementId: id,
							message: `Target shape "${op.target}" not found.`
						})
						break
					}
					const placementGap =
						op.gap !== undefined && Number.isFinite(op.gap) ? op.gap : DEFAULT_PLACEMENT_GAP
					const solved = solvePlacement({
						elementId: id,
						width,
						height,
						target: targetEl,
						relation: op.relation,
						gap: placementGap,
						align: op.align ?? "center",
						elements,
						elementsById,
						adjusted
					})
					pos = {
						x: clampWhiteboardCoord(solved.x),
						y: clampWhiteboardCoord(solved.y)
					}
				} else if (op.x !== undefined || op.y !== undefined) {
					pos = {
						x: clampWhiteboardCoord(op.x ?? 80),
						y: clampWhiteboardCoord(op.y ?? 80)
					}
				} else {
					pos = autoPlaceOnCanvas(elements, elementsById, width, height)
				}

				if (op.kind === "text") {
					elements.push({
						id,
						type: "text",
						x: pos.x,
						y: pos.y,
						width,
						height,
						angle,
						stroke,
						fill: "none",
						fillStyle: "solid",
						strokeWidth,
						strokeStyle,
						roughness: 0,
						edges: DEFAULT_WHITEBOARD_STYLE.edges,
						opacity: DEFAULT_WHITEBOARD_STYLE.opacity,
						seed: deterministicSeed(id),
						text: textContent,
						fontSize,
						...noteSpread
					})
				} else {
					elements.push({
						id,
						type: op.kind,
						x: pos.x,
						y: pos.y,
						width,
						height,
						angle,
						stroke,
						fill,
						fillStyle,
						strokeWidth,
						strokeStyle,
						roughness: DEFAULT_WHITEBOARD_STYLE.roughness,
						edges: DEFAULT_WHITEBOARD_STYLE.edges,
						opacity: DEFAULT_WHITEBOARD_STYLE.opacity,
						seed: deterministicSeed(id),
						...(textContent.length > 0
							? { label: textContent, fontSize }
							: op.fontSize !== undefined
								? { fontSize }
								: {}),
						...noteSpread
					})
				}

				createdIds.push(id)
				elementsChanged = true
				results.push({ index, op: "add", ok: true, elementId: id })
				break
			}

			case "connect": {
				const allocated = allocateElementId(op.id, "arrow", usedIds, idCounter)
				if (!allocated.ok) {
					results.push({
						index,
						op: "connect",
						ok: false,
						elementId: allocated.id,
						message: `Element id "${allocated.id}" already exists.`
					})
					break
				}
				const id = allocated.id
				if (
					!isOptionalFinite(op.x1) ||
					!isOptionalFinite(op.y1) ||
					!isOptionalFinite(op.x2) ||
					!isOptionalFinite(op.y2)
				) {
					usedIds.delete(id)
					results.push({
						index,
						op: "connect",
						ok: false,
						elementId: id,
						message: "Invalid non-finite endpoint coordinates."
					})
					break
				}
				const elementsById = createWhiteboardElementsMap(elements)

				let fromEl: WhiteboardElement | undefined
				if (op.fromId !== undefined) {
					fromEl = elementsById.get(op.fromId)
					if (fromEl === undefined) {
						usedIds.delete(id)
						results.push({
							index,
							op: "connect",
							ok: false,
							elementId: id,
							message: `Start shape "${op.fromId}" not found.`
						})
						break
					}
				}

				let toEl: WhiteboardElement | undefined
				if (op.toId !== undefined) {
					toEl = elementsById.get(op.toId)
					if (toEl === undefined) {
						usedIds.delete(id)
						results.push({
							index,
							op: "connect",
							ok: false,
							elementId: id,
							message: `End shape "${op.toId}" not found.`
						})
						break
					}
				}

				if (fromEl !== undefined && toEl !== undefined && fromEl.id === toEl.id) {
					usedIds.delete(id)
					results.push({
						index,
						op: "connect",
						ok: false,
						elementId: id,
						message: `Cannot connect shape "${fromEl.id}" to itself.`
					})
					break
				}

				const fromBox =
					fromEl !== undefined ? getWhiteboardElementBounds(fromEl, elementsById) : null
				const toBox = toEl !== undefined ? getWhiteboardElementBounds(toEl, elementsById) : null

				const sx = clampWhiteboardCoord(
					fromBox !== null ? fromBox.x + fromBox.width / 2 : (op.x1 ?? 80)
				)
				const sy = clampWhiteboardCoord(
					fromBox !== null ? fromBox.y + fromBox.height / 2 : (op.y1 ?? 80)
				)
				const ex = clampWhiteboardCoord(
					toBox !== null ? toBox.x + toBox.width / 2 : (op.x2 ?? sx + 120)
				)
				const ey = clampWhiteboardCoord(toBox !== null ? toBox.y + toBox.height / 2 : (op.y2 ?? sy))
				const dx = round2(ex - sx)
				const dy = round2(ey - sy)

				const startBinding: WhiteboardArrowBinding | undefined =
					fromEl !== undefined
						? {
								targetId: fromEl.id,
								normalizedAnchor: { x: 0.5, y: 0.5 }
							}
						: undefined
				const endBinding: WhiteboardArrowBinding | undefined =
					toEl !== undefined
						? {
								targetId: toEl.id,
								normalizedAnchor: { x: 0.5, y: 0.5 }
							}
						: undefined

				const safeBend =
					op.bend !== undefined && Number.isFinite(op.bend)
						? clampWhiteboardBend(op.bend)
						: undefined
				const resolvedKind =
					op.kind ?? (safeBend !== undefined && Math.abs(safeBend) >= 1 ? "arc" : "straight")
				const startArrowhead =
					op.startArrowhead === undefined || op.startArrowhead === "none" ? null : op.startArrowhead
				const endArrowhead =
					op.endArrowhead === undefined
						? "arrow"
						: op.endArrowhead === "none"
							? null
							: op.endArrowhead

				elements.push({
					id,
					type: "arrow",
					x: sx,
					y: sy,
					width: Math.max(1, round2(Math.abs(dx))),
					height: Math.max(1, round2(Math.abs(dy))),
					angle: 0,
					stroke: normalizeColor(op.color, DEFAULT_WHITEBOARD_STYLE.stroke),
					fill: "none",
					fillStyle: "solid",
					strokeWidth: clampWhiteboardStrokeWidth(
						op.strokeWidth,
						DEFAULT_WHITEBOARD_STYLE.strokeWidth
					),
					strokeStyle: op.strokeStyle ?? DEFAULT_WHITEBOARD_STYLE.strokeStyle,
					roughness: DEFAULT_WHITEBOARD_STYLE.roughness,
					edges: DEFAULT_WHITEBOARD_STYLE.edges,
					opacity: DEFAULT_WHITEBOARD_STYLE.opacity,
					seed: deterministicSeed(id),
					points: [
						[0, 0],
						[dx, dy]
					],
					startArrowhead,
					endArrowhead,
					kind: resolvedKind,
					...(safeBend !== undefined ? { bend: safeBend } : {}),
					...(startBinding !== undefined ? { startBinding } : {}),
					...(endBinding !== undefined ? { endBinding } : {}),
					...(op.text !== undefined && op.text.length > 0
						? { label: op.text, fontSize: DEFAULT_ARROW_FONT_SIZE }
						: {}),
					...(op.note !== undefined && op.note.length > 0 ? { note: op.note } : {})
				})

				createdIds.push(id)
				elementsChanged = true
				results.push({ index, op: "connect", ok: true, elementId: id })
				break
			}

			case "place": {
				if (!isOptionalFinite(op.x) || !isOptionalFinite(op.y)) {
					results.push({
						index,
						op: "place",
						ok: false,
						elementId: op.id,
						message: "Invalid non-finite coordinates."
					})
					break
				}
				const elementsById = createWhiteboardElementsMap(elements)
				const elIdx = elements.findIndex((item) => item.id === op.id)
				const el = elIdx >= 0 ? elements[elIdx] : undefined
				if (el === undefined) {
					results.push({
						index,
						op: "place",
						ok: false,
						elementId: op.id,
						message: `Element "${op.id}" not found.`
					})
					break
				}
				const currentBounds = getWhiteboardElementBounds(el, elementsById)
				let nextX = currentBounds.x
				let nextY = currentBounds.y

				if (op.target !== undefined && op.relation !== undefined) {
					if (op.target === el.id) {
						results.push({
							index,
							op: "place",
							ok: false,
							elementId: op.id,
							message: `Cannot place element "${op.id}" relative to itself.`
						})
						break
					}
					const targetEl = elementsById.get(op.target)
					if (targetEl === undefined) {
						results.push({
							index,
							op: "place",
							ok: false,
							elementId: op.id,
							message: `Target shape "${op.target}" not found.`
						})
						break
					}
					const placed = solvePlacement({
						elementId: el.id,
						width: currentBounds.width,
						height: currentBounds.height,
						target: targetEl,
						relation: op.relation,
						gap: op.gap !== undefined && Number.isFinite(op.gap) ? op.gap : DEFAULT_PLACEMENT_GAP,
						align: op.align ?? "center",
						elements,
						elementsById,
						adjusted
					})
					nextX = clampWhiteboardCoord(placed.x)
					nextY = clampWhiteboardCoord(placed.y)
				} else {
					if (op.x !== undefined) nextX = clampWhiteboardCoord(op.x)
					if (op.y !== undefined) nextY = clampWhiteboardCoord(op.y)
				}

				const dx = round2(nextX - currentBounds.x)
				const dy = round2(nextY - currentBounds.y)
				if (dx !== 0 || dy !== 0) {
					elements[elIdx] = shiftElementBy(el, dx, dy, elementsById)
					elementsChanged = true
				}
				results.push({ index, op: "place", ok: true, elementId: op.id })
				break
			}

			case "update": {
				if (
					!isOptionalFinite(op.x) ||
					!isOptionalFinite(op.y) ||
					!isOptionalFinite(op.w) ||
					!isOptionalFinite(op.h)
				) {
					results.push({
						index,
						op: "update",
						ok: false,
						elementId: op.id,
						message: "Invalid non-finite coordinate or dimension."
					})
					break
				}
				const elIdx = elements.findIndex((item) => item.id === op.id)
				const el = elIdx >= 0 ? elements[elIdx] : undefined
				if (el === undefined) {
					results.push({
						index,
						op: "update",
						ok: false,
						elementId: op.id,
						message: `Element "${op.id}" not found.`
					})
					break
				}

				const nextStroke = op.color !== undefined ? normalizeColor(op.color, el.stroke) : el.stroke
				const nextFill = op.fill !== undefined ? normalizeFill(op.fill, el.fill) : el.fill
				const nextFillStyle =
					op.fill !== undefined && nextFill !== "none" && el.fill === "none"
						? "solid"
						: el.fillStyle
				const nextBase = {
					x: op.x !== undefined ? clampWhiteboardCoord(op.x) : el.x,
					y: op.y !== undefined ? clampWhiteboardCoord(op.y) : el.y,
					angle: clampWhiteboardAngle(op.angle, el.angle),
					stroke: nextStroke,
					fill: nextFill,
					fillStyle: nextFillStyle,
					strokeWidth: clampWhiteboardStrokeWidth(op.strokeWidth, el.strokeWidth),
					strokeStyle: op.strokeStyle ?? el.strokeStyle,
					...(op.note !== undefined
						? op.note.length > 0
							? { note: op.note }
							: {}
						: el.note !== undefined
							? { note: el.note }
							: {})
				}

				let updated: WhiteboardElement
				switch (el.type) {
					case "rectangle":
					case "diamond":
					case "ellipse": {
						const nextFontSize = clampWhiteboardFontSize(
							op.fontSize,
							el.fontSize ?? DEFAULT_SHAPE_FONT_SIZE
						)
						const nextLabel = op.text !== undefined ? op.text : el.label
						const est =
							op.text !== undefined
								? estimateWhiteboardTextDimensions(op.text, nextFontSize, el.type)
								: null
						const nextWidth =
							op.w !== undefined
								? clampWhiteboardDimension(op.w)
								: est !== null
									? Math.max(el.width, est.width)
									: el.width
						const nextHeight =
							op.h !== undefined
								? clampWhiteboardDimension(op.h)
								: est !== null
									? Math.max(el.height, est.height)
									: el.height
						const { label: _oldLabel, fontSize: _oldFs, note: _oldNote, ...rest } = el
						updated = {
							...rest,
							...nextBase,
							width: nextWidth,
							height: nextHeight,
							...(nextLabel !== undefined && nextLabel.length > 0
								? { label: nextLabel, fontSize: nextFontSize }
								: op.fontSize !== undefined
									? { fontSize: nextFontSize }
									: {})
						}
						break
					}
					case "text": {
						const nextText = op.text ?? el.text
						const nextFontSize = clampWhiteboardFontSize(op.fontSize, el.fontSize)
						const est = estimateWhiteboardTextDimensions(nextText, nextFontSize, "text")
						const { note: _oldNote, ...rest } = el
						updated = {
							...rest,
							...nextBase,
							text: nextText,
							fontSize: nextFontSize,
							width: op.w !== undefined ? clampWhiteboardDimension(op.w) : est.width,
							height: op.h !== undefined ? clampWhiteboardDimension(op.h) : est.height
						}
						break
					}
					case "arrow": {
						const nextLabel = op.text !== undefined ? op.text : el.label
						const nextFontSize =
							op.fontSize !== undefined || el.fontSize !== undefined
								? clampWhiteboardFontSize(op.fontSize ?? el.fontSize, DEFAULT_ARROW_FONT_SIZE)
								: undefined
						const nextKind = op.kind ?? el.kind
						const nextBend =
							op.bend !== undefined
								? Number.isFinite(op.bend)
									? clampWhiteboardBend(op.bend)
									: el.bend
								: el.bend
						const explicitMoveDetaches = op.x !== undefined || op.y !== undefined
						const hadBindings = el.startBinding != null || el.endBinding != null
						const bakedGeometry =
							explicitMoveDetaches && hadBindings
								? resolveWhiteboardArrowGeometry(el, createWhiteboardElementsMap(elements))
								: null
						const basePoints =
							bakedGeometry !== null
								? ([
										[0, 0],
										[
											round2(bakedGeometry.endPoint.x - bakedGeometry.startPoint.x),
											round2(bakedGeometry.endPoint.y - bakedGeometry.startPoint.y)
										]
									] as const)
								: el.points
						const baseWidth =
							bakedGeometry !== null
								? Math.max(
										1,
										round2(Math.abs(bakedGeometry.endPoint.x - bakedGeometry.startPoint.x))
									)
								: el.width
						const baseHeight =
							bakedGeometry !== null
								? Math.max(
										1,
										round2(Math.abs(bakedGeometry.endPoint.y - bakedGeometry.startPoint.y))
									)
								: el.height
						const nextWidth = op.w !== undefined ? clampWhiteboardDimension(op.w, 1) : baseWidth
						const nextHeight = op.h !== undefined ? clampWhiteboardDimension(op.h, 1) : baseHeight
						const shouldRescalePoints = op.w !== undefined || op.h !== undefined
						const scaleX = shouldRescalePoints && baseWidth > 0 ? nextWidth / baseWidth : 1
						const scaleY = shouldRescalePoints && baseHeight > 0 ? nextHeight / baseHeight : 1
						const nextPoints = shouldRescalePoints
							? basePoints.map(([px, py]): readonly [number, number] => [
									round2(px * scaleX),
									round2(py * scaleY)
								])
							: [...basePoints]
						const arrowBaseX =
							op.x !== undefined
								? clampWhiteboardCoord(op.x)
								: bakedGeometry !== null
									? clampWhiteboardCoord(round2(bakedGeometry.startPoint.x))
									: nextBase.x
						const arrowBaseY =
							op.y !== undefined
								? clampWhiteboardCoord(op.y)
								: bakedGeometry !== null
									? clampWhiteboardCoord(round2(bakedGeometry.startPoint.y))
									: nextBase.y
						const {
							label: _oldLabel,
							fontSize: _oldFs,
							kind: _oldKind,
							bend: _oldBend,
							note: _oldNote,
							startBinding: _oldStartBinding,
							endBinding: _oldEndBinding,
							...rest
						} = el
						updated = {
							...rest,
							...nextBase,
							x: arrowBaseX,
							y: arrowBaseY,
							points: nextPoints,
							width: nextWidth,
							height: nextHeight,
							...(explicitMoveDetaches
								? { startBinding: null, endBinding: null }
								: {
										...(el.startBinding !== undefined ? { startBinding: el.startBinding } : {}),
										...(el.endBinding !== undefined ? { endBinding: el.endBinding } : {})
									}),
							...(nextKind !== undefined ? { kind: nextKind } : {}),
							...(nextBend !== undefined ? { bend: nextBend } : {}),
							...(nextLabel !== undefined && nextLabel.length > 0
								? {
										label: nextLabel,
										fontSize: nextFontSize ?? DEFAULT_ARROW_FONT_SIZE
									}
								: nextFontSize !== undefined
									? { fontSize: nextFontSize }
									: {})
						}
						break
					}
					case "line": {
						const nextWidth = op.w !== undefined ? clampWhiteboardDimension(op.w, 1) : el.width
						const nextHeight = op.h !== undefined ? clampWhiteboardDimension(op.h, 1) : el.height
						const shouldRescale = op.w !== undefined || op.h !== undefined
						const scaleX = shouldRescale && el.width > 0 ? nextWidth / el.width : 1
						const scaleY = shouldRescale && el.height > 0 ? nextHeight / el.height : 1
						const { note: _oldNote, ...rest } = el
						updated = {
							...rest,
							...nextBase,
							width: nextWidth,
							height: nextHeight,
							points: shouldRescale
								? el.points.map(([px, py]): readonly [number, number] => [
										round2(px * scaleX),
										round2(py * scaleY)
									])
								: el.points
						}
						break
					}
					case "freedraw":
					case "geometry": {
						const { note: _oldNote, ...rest } = el
						updated = {
							...rest,
							...nextBase,
							width: op.w !== undefined ? clampWhiteboardDimension(op.w, 1) : el.width,
							height: op.h !== undefined ? clampWhiteboardDimension(op.h, 1) : el.height
						}
						break
					}
				}

				elements[elIdx] = updated
				elementsChanged = true
				results.push({ index, op: "update", ok: true, elementId: op.id })
				break
			}

			case "align": {
				const elementsById = createWhiteboardElementsMap(elements)
				const seen = new Set<string>()
				const targetEntries: Array<{
					readonly elIdx: number
					readonly element: WhiteboardElement
					readonly box: WhiteboardBox
				}> = []
				for (const targetId of op.ids) {
					if (seen.has(targetId)) continue
					seen.add(targetId)
					const elIdx = elements.findIndex((item) => item.id === targetId)
					const element = elIdx >= 0 ? elements[elIdx] : undefined
					if (element !== undefined) {
						targetEntries.push({
							elIdx,
							element,
							box: getWhiteboardElementBounds(element, elementsById)
						})
					}
				}
				if (targetEntries.length < 2) {
					results.push({
						index,
						op: "align",
						ok: true,
						message: "Need at least 2 existing elements to align."
					})
					break
				}

				let minX = Number.POSITIVE_INFINITY
				let maxX = Number.NEGATIVE_INFINITY
				let minY = Number.POSITIVE_INFINITY
				let maxY = Number.NEGATIVE_INFINITY
				for (const entry of targetEntries) {
					if (entry.box.x < minX) minX = entry.box.x
					if (entry.box.x + entry.box.width > maxX) maxX = entry.box.x + entry.box.width
					if (entry.box.y < minY) minY = entry.box.y
					if (entry.box.y + entry.box.height > maxY) maxY = entry.box.y + entry.box.height
				}

				const centerX = (minX + maxX) / 2
				const centerY = (minY + maxY) / 2

				for (const entry of targetEntries) {
					let dx = 0
					let dy = 0
					switch (op.alignment) {
						case "left":
							dx = round2(minX - entry.box.x)
							break
						case "center_x":
							dx = round2(centerX - (entry.box.x + entry.box.width / 2))
							break
						case "right":
							dx = round2(maxX - (entry.box.x + entry.box.width))
							break
						case "top":
							dy = round2(minY - entry.box.y)
							break
						case "center_y":
							dy = round2(centerY - (entry.box.y + entry.box.height / 2))
							break
						case "bottom":
							dy = round2(maxY - (entry.box.y + entry.box.height))
							break
					}
					if (dx !== 0 || dy !== 0) {
						elements[entry.elIdx] = shiftElementBy(
							entry.element,
							dx,
							dy,
							elementsById
						)
						elementsChanged = true
					}
				}
				results.push({ index, op: "align", ok: true })
				break
			}

			case "distribute": {
				if (!isOptionalFinite(op.gap)) {
					results.push({
						index,
						op: "distribute",
						ok: false,
						message: "Invalid non-finite distribute gap."
					})
					break
				}
				const elementsById = createWhiteboardElementsMap(elements)
				const seen = new Set<string>()
				const targetEntries: Array<{
					readonly elIdx: number
					readonly element: WhiteboardElement
					readonly box: WhiteboardBox
				}> = []
				for (const targetId of op.ids) {
					if (seen.has(targetId)) continue
					seen.add(targetId)
					const elIdx = elements.findIndex((item) => item.id === targetId)
					const element = elIdx >= 0 ? elements[elIdx] : undefined
					if (element !== undefined) {
						targetEntries.push({
							elIdx,
							element,
							box: getWhiteboardElementBounds(element, elementsById)
						})
					}
				}

				const minCount = op.gap !== undefined ? 2 : 3
				if (targetEntries.length < minCount) {
					results.push({
						index,
						op: "distribute",
						ok: true,
						message: `Need at least ${minCount} existing elements to distribute.`
					})
					break
				}

				const isHoriz = op.axis === "horizontal"
				targetEntries.sort((a, b) => (isHoriz ? a.box.x - b.box.x : a.box.y - b.box.y))

				const first = targetEntries[0]
				const last = targetEntries[targetEntries.length - 1]
				if (first === undefined || last === undefined) {
					results.push({ index, op: "distribute", ok: true })
					break
				}

				let spacing: number
				if (op.gap !== undefined) {
					spacing = op.gap
				} else {
					const totalSizes = targetEntries.reduce(
						(acc, entry) => acc + (isHoriz ? entry.box.width : entry.box.height),
						0
					)
					const span = isHoriz
						? last.box.x + last.box.width - first.box.x
						: last.box.y + last.box.height - first.box.y
					spacing = (span - totalSizes) / (targetEntries.length - 1)
				}

				let cursor = isHoriz ? first.box.x + first.box.width : first.box.y + first.box.height
				const endIndex = op.gap !== undefined ? targetEntries.length : targetEntries.length - 1

				for (let i = 1; i < endIndex; i++) {
					const entry = targetEntries[i]
					if (entry === undefined) continue
					const desiredPos = clampWhiteboardCoord(cursor + spacing)
					const dx = isHoriz ? round2(desiredPos - entry.box.x) : 0
					const dy = isHoriz ? 0 : round2(desiredPos - entry.box.y)
					if (dx !== 0 || dy !== 0) {
						elements[entry.elIdx] = shiftElementBy(
							entry.element,
							dx,
							dy,
							elementsById
						)
						elementsChanged = true
					}
					cursor = desiredPos + (isHoriz ? entry.box.width : entry.box.height)
				}

				results.push({ index, op: "distribute", ok: true })
				break
			}

			case "group_box": {
				const allocated = allocateElementId(op.id, "group", usedIds, idCounter)
				if (!allocated.ok) {
					results.push({
						index,
						op: "group_box",
						ok: false,
						elementId: allocated.id,
						message: `Element id "${allocated.id}" already exists.`
					})
					break
				}
				const id = allocated.id
				const elementsById = createWhiteboardElementsMap(elements)

				let minIdx = elements.length
				let minX = Number.POSITIVE_INFINITY
				let minY = Number.POSITIVE_INFINITY
				let maxX = Number.NEGATIVE_INFINITY
				let maxY = Number.NEGATIVE_INFINITY
				let foundCount = 0

				for (const memberId of op.ids) {
					const memberIdx = elements.findIndex((item) => item.id === memberId)
					const member = memberIdx >= 0 ? elements[memberIdx] : undefined
					if (member === undefined) continue
					foundCount += 1
					if (memberIdx < minIdx) minIdx = memberIdx
					const b = getWhiteboardElementBounds(member, elementsById)
					if (b.x < minX) minX = b.x
					if (b.y < minY) minY = b.y
					if (b.x + b.width > maxX) maxX = b.x + b.width
					if (b.y + b.height > maxY) maxY = b.y + b.height
				}

				if (foundCount === 0) {
					usedIds.delete(id)
					results.push({
						index,
						op: "group_box",
						ok: false,
						elementId: id,
						message: "No matching elements found for group_box."
					})
					break
				}

				const pad =
					op.padding !== undefined && Number.isFinite(op.padding)
						? Math.max(8, Math.min(400, op.padding))
						: DEFAULT_GROUP_BOX_PADDING
				const fill = normalizeFill(op.fill, "none")
				const container: WhiteboardElement = {
					id,
					type: "rectangle",
					x: round2(minX - pad),
					y: round2(minY - pad),
					width: round2(maxX - minX + pad * 2),
					height: round2(maxY - minY + pad * 2),
					angle: 0,
					stroke: normalizeColor(op.color, "grey"),
					fill,
					fillStyle: fill === "none" ? "hachure" : "solid",
					strokeWidth: 2,
					strokeStyle: "dashed",
					roughness: DEFAULT_WHITEBOARD_STYLE.roughness,
					edges: "round",
					opacity: DEFAULT_WHITEBOARD_STYLE.opacity,
					seed: deterministicSeed(id),
					...(op.text !== undefined && op.text.length > 0
						? { label: op.text, fontSize: DEFAULT_ARROW_FONT_SIZE }
						: {}),
					...(op.note !== undefined && op.note.length > 0 ? { note: op.note } : {})
				}

				elements.splice(minIdx, 0, container)
				createdIds.push(id)
				elementsChanged = true
				results.push({ index, op: "group_box", ok: true, elementId: id })
				break
			}

			case "untangle": {
				const maxDistance =
					op.maxDistance !== undefined && Number.isFinite(op.maxDistance)
						? Math.min(2000, Math.max(40, op.maxDistance))
						: 320
				const explicitFilter = op.ids !== undefined && op.ids.length > 0 ? new Set(op.ids) : null
				const initialMap = createWhiteboardElementsMap(elements)
				const containerIds = collectContainerIds(elements, initialMap)

				const anchoredBoxes: Array<{ readonly id: string; readonly box: WhiteboardBox }> = []
				const movableIndices: Array<number> = []

				for (let i = 0; i < elements.length; i++) {
					const el = elements[i]
					if (el === undefined || !isSolidShapeElement(el) || containerIds.has(el.id)) {
						continue
					}
					if (explicitFilter === null || explicitFilter.has(el.id)) {
						movableIndices.push(i)
					} else {
						anchoredBoxes.push({
							id: el.id,
							box: getWhiteboardElementBounds(el, initialMap)
						})
					}
				}

				for (const elIdx of movableIndices) {
					const currentMap = createWhiteboardElementsMap(elements)
					const el = elements[elIdx]
					if (el === undefined) continue
					const origBox = getWhiteboardElementBounds(el, currentMap)

					const obstacles: Array<WhiteboardBox> = []
					if (explicitFilter !== null) {
						for (const other of elements) {
							if (other.id === el.id || !isSolidShapeElement(other) || containerIds.has(other.id)) {
								continue
							}
							obstacles.push(getWhiteboardElementBounds(other, currentMap))
						}
					} else {
						for (const anchored of anchoredBoxes) {
							if (anchored.id !== el.id) {
								obstacles.push(anchored.box)
							}
						}
					}

					if (!hasAnyCollision(origBox, obstacles, COLLISION_CLEARANCE)) {
						anchoredBoxes.push({ id: el.id, box: origBox })
						continue
					}

					let foundBox: WhiteboardBox | null = null
					let bestFallback: { readonly box: WhiteboardBox; readonly score: number } = {
						box: origBox,
						score: totalOverlapScore(origBox, obstacles, COLLISION_CLEARANCE)
					}

					for (let radius = 24; radius <= maxDistance && foundBox === null; radius += 24) {
						for (const deg of RADIAL_ANGLES_DEG) {
							const rad = (deg * Math.PI) / 180
							const candX = round2(origBox.x + radius * Math.cos(rad))
							const candY = round2(origBox.y + radius * Math.sin(rad))
							const candBox: WhiteboardBox = {
								x: candX,
								y: candY,
								width: origBox.width,
								height: origBox.height
							}
							if (!hasAnyCollision(candBox, obstacles, COLLISION_CLEARANCE)) {
								foundBox = candBox
								break
							}
							const score = totalOverlapScore(candBox, obstacles, COLLISION_CLEARANCE)
							if (score < bestFallback.score) {
								bestFallback = { box: candBox, score }
							}
						}
					}

					const finalBox = foundBox ?? bestFallback.box
					const dx = round2(finalBox.x - origBox.x)
					const dy = round2(finalBox.y - origBox.y)
					if (dx !== 0 || dy !== 0) {
						elements[elIdx] = shiftElementBy(el, dx, dy)
						elementsChanged = true
						adjusted.push(
							`${el.id}: untangled from (${round2(origBox.x)}, ${round2(origBox.y)}) to (${finalBox.x}, ${finalBox.y})`
						)
					}
					anchoredBoxes.push({ id: el.id, box: finalBox })
				}

				results.push({ index, op: "untangle", ok: true })
				break
			}

			case "remove": {
				const removeSet = new Set(op.ids)
				const baked = removeWhiteboardElementsWithBindingBake(elements, removeSet)
				for (const id of baked.removedIds) {
					removedIds.push(id)
					usedIds.delete(id)
				}
				elements = baked.elements
				if (baked.removedIds.length > 0) {
					elementsChanged = true
				}
				results.push({ index, op: "remove", ok: true })
				break
			}

			case "clear": {
				if (elements.length > 0) {
					for (const el of elements) {
						removedIds.push(el.id)
					}
					elements = []
					usedIds.clear()
					elementsChanged = true
				}
				results.push({ index, op: "clear", ok: true })
				break
			}

			case "fit_view": {
				const fitWidth =
					op.viewportWidth !== undefined && Number.isFinite(op.viewportWidth)
						? op.viewportWidth
						: options?.viewportWidth !== undefined && Number.isFinite(options.viewportWidth)
							? options.viewportWidth
							: DEFAULT_FIT_VIEWPORT_WIDTH
				const fitHeight =
					op.viewportHeight !== undefined && Number.isFinite(op.viewportHeight)
						? op.viewportHeight
						: options?.viewportHeight !== undefined && Number.isFinite(options.viewportHeight)
							? options.viewportHeight
							: DEFAULT_FIT_VIEWPORT_HEIGHT
				const fitPadding =
					op.padding !== undefined && Number.isFinite(op.padding)
						? op.padding
						: options?.fitPadding !== undefined && Number.isFinite(options.fitPadding)
							? options.fitPadding
							: DEFAULT_FIT_PADDING
				view = computeWhiteboardFitView(elements, fitWidth, fitHeight, fitPadding)
				didFitView = true
				results.push({ index, op: "fit_view", ok: true })
				break
			}
		}
	}

	const nextScene: WhiteboardScene = {
		version: 1,
		elements,
		background: scene.background,
		view
	}

	return {
		nextScene,
		elementsChanged,
		results,
		createdIds,
		removedIds,
		adjusted,
		lints: lintWhiteboardScene(nextScene),
		contentBounds: computeWhiteboardContentBounds(elements),
		didFitView
	}
}

// Explicit 3-level nested schema avoids recursive JSON Schema $ref issues on strict LLM tool validators.
export const MindMapLeafNodeInputSchema = Schema.Struct({
	label: Schema.NonEmptyString,
	detailMarkdown: Schema.optional(Schema.String),
	category: Schema.optional(MindMapNodeCategory)
})
export type MindMapLeafNodeInput = typeof MindMapLeafNodeInputSchema.Type

export const MindMapChildNodeInputSchema = Schema.Struct({
	label: Schema.NonEmptyString,
	detailMarkdown: Schema.optional(Schema.String),
	category: Schema.optional(MindMapNodeCategory),
	children: Schema.optional(Schema.Array(MindMapLeafNodeInputSchema))
})
export type MindMapChildNodeInput = typeof MindMapChildNodeInputSchema.Type

export const MindMapBranchNodeSchema = Schema.Struct({
	label: Schema.NonEmptyString,
	detailMarkdown: Schema.optional(Schema.String),
	category: Schema.optional(MindMapNodeCategory),
	children: Schema.optional(Schema.Array(MindMapChildNodeInputSchema))
})
export type MindMapBranchNodeInput = typeof MindMapBranchNodeSchema.Type

export const MindMapReplaceTreeOpSchema = Schema.Struct({
	op: Schema.Literal("replace_tree"),
	title: Schema.NonEmptyString,
	detailMarkdown: Schema.optional(Schema.String),
	branches: Schema.Array(MindMapBranchNodeSchema)
})

export const MindMapAddBranchOpSchema = Schema.Struct({
	op: Schema.Literal("add_branch"),
	parentId: Schema.String,
	label: Schema.NonEmptyString,
	detailMarkdown: Schema.optional(Schema.String),
	category: Schema.optional(MindMapNodeCategory)
})

export const MindMapUpdateNodeOpSchema = Schema.Struct({
	op: Schema.Literal("update_node"),
	nodeId: Schema.String,
	label: Schema.optional(Schema.NonEmptyString),
	detailMarkdown: Schema.optional(Schema.String),
	category: Schema.optional(MindMapNodeCategory)
})

export const MindMapDeleteNodeOpSchema = Schema.Struct({
	op: Schema.Literal("delete_node"),
	nodeId: Schema.String
})

export const MindMapFocusNodeOpSchema = Schema.Struct({
	op: Schema.Literal("focus_node"),
	nodeId: Schema.String
})

export const MindMapConnectNodesOpSchema = Schema.Struct({
	op: Schema.Literal("connect_nodes"),
	fromNodeId: Schema.String,
	toNodeId: Schema.String,
	label: Schema.optional(Schema.String)
})

export const MindMapDisconnectNodesOpSchema = Schema.Struct({
	op: Schema.Literal("disconnect_nodes"),
	fromNodeId: Schema.String,
	toNodeId: Schema.String
})

export const MindMapMoveNodeOpSchema = Schema.Struct({
	op: Schema.Literal("move_node"),
	nodeId: Schema.String,
	x: Schema.Finite,
	y: Schema.Finite
})

export const MindMapTidyLayoutOpSchema = Schema.Struct({
	op: Schema.Literal("tidy_layout")
})

export const MindMapOpSchema = Schema.Union([
	MindMapReplaceTreeOpSchema,
	MindMapAddBranchOpSchema,
	MindMapUpdateNodeOpSchema,
	MindMapDeleteNodeOpSchema,
	MindMapFocusNodeOpSchema,
	MindMapConnectNodesOpSchema,
	MindMapDisconnectNodesOpSchema,
	MindMapMoveNodeOpSchema,
	MindMapTidyLayoutOpSchema
])
export type MindMapOp = typeof MindMapOpSchema.Type

export const MindMapApplyOpsInputSchema = Schema.Struct({
	ops: Schema.Array(MindMapOpSchema)
})
export type MindMapApplyOpsInput = typeof MindMapApplyOpsInputSchema.Type

export interface MindMapOpExecutionResult {
	readonly index: number
	readonly op: MindMapOp["op"]
	readonly ok: boolean
	readonly nodeId?: string | undefined
	readonly message?: string | undefined
}

export interface CompiledMindMapOpsResult {
	readonly nextRoot: MindMapNode
	readonly changed: boolean
	readonly focusNodeId: string | null
	readonly expandedIdsToInclude: ReadonlyArray<string>
	readonly results: ReadonlyArray<MindMapOpExecutionResult>
	readonly outline: string
}

const MAX_MINDMAP_OPS_PER_BATCH = 64

function sanitizeNonRootMindMapCategory(
	category: MindMapNodeCategory | undefined,
	fallback: MindMapNodeCategory
): MindMapNodeCategory {
	if (category === undefined || category === "root") {
		return fallback
	}
	return category
}

function buildMindMapFromBranches(
	title: string,
	detailMarkdown: string | undefined,
	branches: ReadonlyArray<MindMapBranchNodeInput>
): MindMapNode {
	const rootDetail =
		detailMarkdown !== undefined && detailMarkdown.trim().length > 0
			? { detailMarkdown: detailMarkdown.trim() }
			: {}

	return {
		id: "0",
		label: title.trim(),
		...rootDetail,
		category: "root",
		children: branches.map((branch, bIdx): MindMapNode => {
			const branchId = `0.${bIdx}`
			return {
				id: branchId,
				label: branch.label.trim(),
				...(branch.detailMarkdown !== undefined && branch.detailMarkdown.trim().length > 0
					? { detailMarkdown: branch.detailMarkdown.trim() }
					: {}),
				category: sanitizeNonRootMindMapCategory(branch.category, "problem_type"),
				children: (branch.children ?? []).map((child, cIdx): MindMapNode => {
					const childId = `${branchId}.${cIdx}`
					return {
						id: childId,
						label: child.label.trim(),
						...(child.detailMarkdown !== undefined && child.detailMarkdown.trim().length > 0
							? { detailMarkdown: child.detailMarkdown.trim() }
							: {}),
						category: sanitizeNonRootMindMapCategory(child.category, "method"),
						children: (child.children ?? []).map((leaf, lIdx): MindMapNode => ({
							id: `${childId}.${lIdx}`,
							label: leaf.label.trim(),
							...(leaf.detailMarkdown !== undefined && leaf.detailMarkdown.trim().length > 0
								? { detailMarkdown: leaf.detailMarkdown.trim() }
								: {}),
							category: sanitizeNonRootMindMapCategory(leaf.category, "step"),
							children: []
						}))
					}
				})
			}
		})
	}
}

const MAX_MINDMAP_NODES = 120
const MAX_MINDMAP_DEPTH = 6

function measureMindMapStats(root: MindMapNode): {
	readonly count: number
	readonly maxDepth: number
} {
	let count = 0
	let maxDepth = 0
	const visit = (node: MindMapNode, depth: number): void => {
		count += 1
		if (depth > maxDepth) {
			maxDepth = depth
		}
		for (const child of node.children) {
			visit(child, depth + 1)
		}
	}
	visit(root, 1)
	return { count, maxDepth }
}

function collectMindMapNodeIds(root: MindMapNode): Set<string> {
	const ids = new Set<string>()
	const visit = (node: MindMapNode): void => {
		ids.add(node.id)
		for (const child of node.children) {
			visit(child)
		}
	}
	visit(root)
	return ids
}

function findMindMapNodeTrail(
	root: MindMapNode,
	targetId: string
): ReadonlyArray<MindMapNode> | null {
	const search = (
		current: MindMapNode,
		trail: ReadonlyArray<MindMapNode>
	): ReadonlyArray<MindMapNode> | null => {
		const nextTrail = [...trail, current]
		if (current.id === targetId) {
			return nextTrail
		}
		for (const child of current.children) {
			const found = search(child, nextTrail)
			if (found !== null) {
				return found
			}
		}
		return null
	}
	return search(root, [])
}

function allocateNextChildId(parent: MindMapNode, existingTreeIds: ReadonlySet<string>): string {
	let idx = parent.children.length
	while (existingTreeIds.has(`${parent.id}.${idx}`)) {
		idx += 1
	}
	return `${parent.id}.${idx}`
}

export function compileMindMapOps(
	root: MindMapNode,
	ops: ReadonlyArray<MindMapOp>
): CompiledMindMapOpsResult {
	let currentRoot: MindMapNode = root
	let changed = false
	let focusNodeId: string | null = null
	const expandedSet = new Set<string>()
	const results: Array<MindMapOpExecutionResult> = []

	for (let index = 0; index < ops.length; index++) {
		const op = ops[index]
		if (op === undefined) {
			continue
		}
		if (index >= MAX_MINDMAP_OPS_PER_BATCH) {
			results.push({
				index,
				op: op.op,
				ok: false,
				message: `Mind map batch limit (${MAX_MINDMAP_OPS_PER_BATCH} ops) exceeded.`
			})
			continue
		}

		switch (op.op) {
			case "replace_tree": {
				if (op.title.trim().length === 0) {
					results.push({
						index,
						op: "replace_tree",
						ok: false,
						message: "Mind map root title cannot be empty."
					})
					break
				}
				const hasBlankBranchLabel = op.branches.some(
					(b) =>
						b.label.trim().length === 0 ||
						(b.children ?? []).some(
							(c) =>
								c.label.trim().length === 0 ||
								(c.children ?? []).some((l) => l.label.trim().length === 0)
						)
				)
				if (hasBlankBranchLabel) {
					results.push({
						index,
						op: "replace_tree",
						ok: false,
						message: "Mind map branch labels cannot be empty."
					})
					break
				}
				const candidateRoot = buildMindMapFromBranches(op.title, op.detailMarkdown, op.branches)
				const stats = measureMindMapStats(candidateRoot)
				if (stats.count > MAX_MINDMAP_NODES || stats.maxDepth > MAX_MINDMAP_DEPTH) {
					results.push({
						index,
						op: "replace_tree",
						ok: false,
						message: `Mind map exceeds limits (nodes=${stats.count}/${MAX_MINDMAP_NODES}, depth=${stats.maxDepth}/${MAX_MINDMAP_DEPTH}).`
					})
					break
				}
				currentRoot = candidateRoot
				changed = true
				focusNodeId = "0"
				expandedSet.add("0")
				for (const branch of currentRoot.children) {
					if (branch.children.length > 0) {
						expandedSet.add(branch.id)
					}
				}
				results.push({ index, op: "replace_tree", ok: true, nodeId: "0" })
				break
			}

			case "add_branch": {
				const trimmedLabel = op.label.trim()
				if (trimmedLabel.length === 0) {
					results.push({
						index,
						op: "add_branch",
						ok: false,
						nodeId: op.parentId,
						message: "Branch label cannot be empty."
					})
					break
				}
				const trail = findMindMapNodeTrail(currentRoot, op.parentId)
				if (trail === null) {
					results.push({
						index,
						op: "add_branch",
						ok: false,
						nodeId: op.parentId,
						message: `Parent node "${op.parentId}" not found.`
					})
					break
				}
				const parentNode = trail[trail.length - 1]
				if (parentNode === undefined) {
					break
				}
				if (trail.length >= MAX_MINDMAP_DEPTH) {
					results.push({
						index,
						op: "add_branch",
						ok: false,
						nodeId: op.parentId,
						message: `Mind map depth limit (${MAX_MINDMAP_DEPTH}) reached under "${op.parentId}".`
					})
					break
				}
				const existingIds = collectMindMapNodeIds(currentRoot)
				if (existingIds.size >= MAX_MINDMAP_NODES) {
					results.push({
						index,
						op: "add_branch",
						ok: false,
						nodeId: op.parentId,
						message: `Mind map node limit (${MAX_MINDMAP_NODES}) reached.`
					})
					break
				}
				const newId = allocateNextChildId(parentNode, existingIds)
				const newNode: MindMapNode = {
					id: newId,
					label: trimmedLabel,
					...(op.detailMarkdown !== undefined && op.detailMarkdown.trim().length > 0
						? { detailMarkdown: op.detailMarkdown.trim() }
						: {}),
					category: sanitizeNonRootMindMapCategory(op.category, "step"),
					children: []
				}
				const insertChild = (node: MindMapNode): MindMapNode => {
					if (node.id === op.parentId) {
						return {
							...node,
							children: [...node.children, newNode]
						}
					}
					if (node.children.length === 0) {
						return node
					}
					return {
						...node,
						children: node.children.map(insertChild)
					}
				}
				currentRoot = insertChild(currentRoot)
				changed = true
				focusNodeId = newId
				for (const ancestor of trail) {
					expandedSet.add(ancestor.id)
				}
				results.push({ index, op: "add_branch", ok: true, nodeId: newId })
				break
			}

			case "update_node": {
				if (op.label !== undefined && op.label.trim().length === 0) {
					results.push({
						index,
						op: "update_node",
						ok: false,
						nodeId: op.nodeId,
						message: "Node label cannot be empty."
					})
					break
				}
				const trail = findMindMapNodeTrail(currentRoot, op.nodeId)
				if (trail === null) {
					results.push({
						index,
						op: "update_node",
						ok: false,
						nodeId: op.nodeId,
						message: `Node "${op.nodeId}" not found.`
					})
					break
				}
				const rootId = currentRoot.id
				const existing = trail[trail.length - 1]
				if (existing === undefined) {
					break
				}
				const trimmedNextLabel = op.label !== undefined ? op.label.trim() : existing.label
				const trimmedNextDetail =
					op.detailMarkdown !== undefined
						? op.detailMarkdown.trim()
						: (existing.detailMarkdown ?? "")
				const resolvedNextCategory =
					existing.id === rootId || existing.category === "root"
						? "root"
						: sanitizeNonRootMindMapCategory(op.category, existing.category)
				const isNoOp =
					existing.label === trimmedNextLabel &&
					(existing.detailMarkdown ?? "") === trimmedNextDetail &&
					existing.category === resolvedNextCategory
				if (!isNoOp) {
					const patchNode = (node: MindMapNode): MindMapNode => {
						if (node.id === op.nodeId) {
							const { detailMarkdown: _prevDetail, ...rest } = node
							return {
								...rest,
								label: trimmedNextLabel,
								category: resolvedNextCategory,
								...(trimmedNextDetail.length > 0 ? { detailMarkdown: trimmedNextDetail } : {})
							}
						}
						if (node.children.length === 0) {
							return node
						}
						return {
							...node,
							children: node.children.map(patchNode)
						}
					}
					currentRoot = patchNode(currentRoot)
					changed = true
				}
				focusNodeId = op.nodeId
				for (let i = 0; i < trail.length - 1; i++) {
					const anc = trail[i]
					if (anc !== undefined) {
						expandedSet.add(anc.id)
					}
				}
				results.push({ index, op: "update_node", ok: true, nodeId: op.nodeId })
				break
			}

			case "delete_node": {
				if (op.nodeId === currentRoot.id) {
					results.push({
						index,
						op: "delete_node",
						ok: false,
						nodeId: op.nodeId,
						message: "Cannot delete root mind map node."
					})
					break
				}
				const trail = findMindMapNodeTrail(currentRoot, op.nodeId)
				if (trail === null) {
					results.push({
						index,
						op: "delete_node",
						ok: false,
						nodeId: op.nodeId,
						message: `Node "${op.nodeId}" not found.`
					})
					break
				}
				const pruneNode = (node: MindMapNode): MindMapNode => {
					if (node.children.length === 0) {
						return node
					}
					const filtered = node.children.filter((c) => c.id !== op.nodeId)
					if (filtered.length !== node.children.length) {
						return {
							...node,
							children: filtered
						}
					}
					return {
						...node,
						children: node.children.map(pruneNode)
					}
				}
				currentRoot = pruneOrphanMindMapCrossLinks(pruneNode(currentRoot))
				changed = true
				const parentNode = trail[trail.length - 2]
				if (
					focusNodeId === null ||
					focusNodeId === op.nodeId ||
					findMindMapNodeTrail(currentRoot, focusNodeId) === null
				) {
					focusNodeId = parentNode?.id ?? currentRoot.id
				}
				results.push({ index, op: "delete_node", ok: true, nodeId: op.nodeId })
				break
			}

			case "focus_node": {
				const trail = findMindMapNodeTrail(currentRoot, op.nodeId)
				if (trail === null) {
					results.push({
						index,
						op: "focus_node",
						ok: false,
						nodeId: op.nodeId,
						message: `Node "${op.nodeId}" not found.`
					})
					break
				}
				focusNodeId = op.nodeId
				for (let i = 0; i < trail.length - 1; i++) {
					const anc = trail[i]
					if (anc !== undefined) {
						expandedSet.add(anc.id)
					}
				}
				results.push({ index, op: "focus_node", ok: true, nodeId: op.nodeId })
				break
			}

			case "connect_nodes": {
				const validation = validateMindMapCrossLink(currentRoot, op.fromNodeId, op.toNodeId)
				if (!validation.valid) {
					results.push({
						index,
						op: "connect_nodes",
						ok: false,
						nodeId: op.toNodeId,
						message: `Cannot connect "${op.fromNodeId}" to "${op.toNodeId}": ${validation.reason}.`
					})
					break
				}
				const trimmedLabel = op.label?.trim()
				const nextLink: MindMapCrossLink = {
					id: validation.linkId,
					fromNodeId: op.fromNodeId,
					toNodeId: op.toNodeId,
					...(trimmedLabel !== undefined && trimmedLabel.length > 0 ? { label: trimmedLabel } : {})
				}
				currentRoot = {
					...currentRoot,
					crossLinks: [...(currentRoot.crossLinks ?? []), nextLink]
				}
				changed = true
				const fromTrail = findMindMapNodeTrail(currentRoot, op.fromNodeId)
				const toTrail = findMindMapNodeTrail(currentRoot, op.toNodeId)
				for (const trail of [fromTrail, toTrail]) {
					if (trail === null) continue
					for (let i = 0; i < trail.length - 1; i++) {
						const anc = trail[i]
						if (anc !== undefined) {
							expandedSet.add(anc.id)
						}
					}
				}
				results.push({
					index,
					op: "connect_nodes",
					ok: true,
					nodeId: validation.linkId
				})
				break
			}

			case "disconnect_nodes": {
				const targetId = makeMindMapCrossLinkId(op.fromNodeId, op.toNodeId)
				const existingLinks = currentRoot.crossLinks ?? []
				const nextLinks = existingLinks.filter(
					(link) =>
						link.id !== targetId &&
						!(link.fromNodeId === op.fromNodeId && link.toNodeId === op.toNodeId)
				)
				if (nextLinks.length === existingLinks.length) {
					results.push({
						index,
						op: "disconnect_nodes",
						ok: false,
						nodeId: targetId,
						message: `Cross-link "${targetId}" not found.`
					})
					break
				}
				const { crossLinks: _prevLinks, ...restRoot } = currentRoot
				currentRoot = {
					...restRoot,
					...(nextLinks.length > 0 ? { crossLinks: nextLinks } : {})
				}
				changed = true
				results.push({
					index,
					op: "disconnect_nodes",
					ok: true,
					nodeId: targetId
				})
				break
			}

			case "move_node": {
				const trail = findMindMapNodeTrail(currentRoot, op.nodeId)
				if (trail === null) {
					results.push({
						index,
						op: "move_node",
						ok: false,
						nodeId: op.nodeId,
						message: `Node "${op.nodeId}" not found.`
					})
					break
				}
				const existingMoveNode = trail[trail.length - 1]
				const snapped = snapMindMapPosition(op.x, op.y)
				if (
					existingMoveNode?.position?.x !== snapped.x ||
					existingMoveNode?.position?.y !== snapped.y
				) {
					const updatePos = (node: MindMapNode): MindMapNode => {
						if (node.id === op.nodeId) {
							return {
								...node,
								position: snapped
							}
						}
						if (node.children.length === 0) {
							return node
						}
						return {
							...node,
							children: node.children.map(updatePos)
						}
					}
					currentRoot = updatePos(currentRoot)
					changed = true
				}
				focusNodeId = op.nodeId
				results.push({ index, op: "move_node", ok: true, nodeId: op.nodeId })
				break
			}

			case "tidy_layout": {
				const tidied = clearAllMindMapPositions(currentRoot)
				if (tidied !== currentRoot) {
					currentRoot = tidied
					changed = true
				}
				results.push({ index, op: "tidy_layout", ok: true, nodeId: currentRoot.id })
				break
			}
		}
	}

	return {
		nextRoot: currentRoot,
		changed,
		focusNodeId,
		expandedIdsToInclude: [...expandedSet],
		results,
		outline: toCompactMindMapOutline(currentRoot)
	}
}
