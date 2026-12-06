"use client"

import {
	exportGeometrySpecToTikz,
	formatGeometrySpecToDsl,
	formatSvgLatexLabel,
	generateLocalGeometryFromPrompt,
	type Geometry2DSnapCandidate,
	GeometryBlockSpec,
	type GeometryDslError,
	isCircuitikzCode,
	isTikzGeometryCode,
	type Math3DBlockSpec,
	Math3DCurvedSolid,
	type Math3DEdge,
	type Math3DPresetKind,
	type Math3DVertex,
	Math3DVertexConstraint,
	type MathGeometryAngle,
	type MathGeometryBlockSpec,
	type MathGeometryPoint,
	MathGeometryPointConstraint,
	type MathGeometryPresetKind,
	type MathGeometrySegment,
	type PhysicsDiagramBlockSpec,
	makeMath3DPreset,
	makeMathGeometryPreset,
	parseCircuitikzToPhysicsDiagram,
	parseGeometryDsl,
	projectMath3DToSvg,
	projectMathGeometry2DToSvg,
	resolveGeometry2DPointDrag,
	snapGeometry2DCandidate,
	solveMath3DVertices,
	solveMathGeometry2DPoints
} from "@ahademy/domain"
import {
	AlertCircle,
	ArrowDownToLine,
	Check,
	Circle as CircleIcon,
	CircleDot,
	Compass,
	Copy,
	CornerDownRight,
	Crosshair,
	Divide,
	GitCommitHorizontal,
	Hexagon,
	LockOpen,
	Maximize2,
	MousePointer2,
	Orbit,
	Pentagon,
	RotateCcw,
	Ruler,
	Slash,
	Sparkles,
	Trash2,
	Undo2,
	X,
	ZoomIn,
	ZoomOut
} from "lucide-react"
import * as React from "react"
import { type PortalContainer } from "../lib/portal-provider"
import { cn, toSvgSafeId } from "../lib/utils"
import { clientToSvgPoint, getSvgMeetScale } from "../lib/svg-coords"
import {
	type Chem2DLayout,
	isChemfigCode,
	isTikz3DPlotCode,
	layoutChemfig,
	parseTikz3DPlot,
	type ProjectedTikz3DPlot
} from "@ahademy/comark-tikz/core"
import {
	ChemfigSvgCanvas,
	CircuitSvgCanvas,
	collectGeometryArrowColors,
	GeometryArrowMarkerDefs,
	GeometryCoordinateGridLines,
	resolveGeometryMarkerProps,
	Tikz3DPlotSvg
} from "@ahademy/comark-tikz/react"
import { Badge } from "./badge"
import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { Checkbox } from "./checkbox"
import { Dialog } from "./dialog"
import { DEFAULT_GEOMETRY_BUILDER_COPY, type GeometryBuilderCopy } from "../lib/geometry-builder-copy"
import { Input } from "./input"
import { InputGroup } from "./input-group"
import { Label } from "./label"
import { ScrollArea } from "./scroll-area"
import { Select } from "./select"
import { Tabs, TabsList, TabsTrigger } from "./tabs"
import { Textarea } from "./textarea"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip"
import { UiSlider } from "./ui-slider"
import { UiToolbar } from "./ui-toolbar"

export { DEFAULT_GEOMETRY_BUILDER_COPY, type GeometryBuilderCopy } from "../lib/geometry-builder-copy"

export interface GeometryBuilderDialogProps {
	readonly open: boolean
	readonly onOpenChange: (open: boolean) => void
	readonly mode?: "insert" | "edit" | undefined
	readonly initialSpec?: GeometryBlockSpec | undefined
	readonly copy?: GeometryBuilderCopy | undefined
	readonly container?: PortalContainer | undefined
	readonly onGenerateFromPrompt?:
		| ((prompt: string, currentSpec: GeometryBlockSpec) => Promise<GeometryBlockSpec>)
		| undefined
	readonly onApply: (spec: GeometryBlockSpec) => void
	readonly onApplyRawFence?:
		| ((fenceLanguage: "physics-diagram" | "chem-2d" | "tikz-3dplot", rawCode: string) => void)
		| undefined
}

type GeometryMode = "math-geometry" | "math-3d"
type Preset2DKey = Exclude<MathGeometryPresetKind, "custom"> | "blank"
type Preset3DKey = Exclude<Math3DPresetKind, "custom">
type Tool2D =
	| "select"
	| "point"
	| "midpoint"
	| "foot"
	| "intersection"
	| "segment"
	| "circle"
	| "right_angle"
	| "angle_arc"
	| "polygon"
type Tool3D = "orbit" | "ratio_point" | "edge" | "height" | "cross_section"
type LeftPaneTab = "objects" | "dsl"

type SelectedItem =
	| { readonly kind: "point"; readonly id: string }
	| { readonly kind: "segment"; readonly id: string }
	| { readonly kind: "circle"; readonly id: string }
	| { readonly kind: "angle"; readonly id: string }
	| { readonly kind: "polygon"; readonly id: string }
	| { readonly kind: "vertex3d"; readonly id: string }
	| { readonly kind: "edge3d"; readonly index: number }
	| { readonly kind: "height3d"; readonly index: number }

const PRESET_2D_KEYS: ReadonlyArray<Preset2DKey> = [
	"right_triangle",
	"isosceles_triangle",
	"circle_inscribed",
	"parallelogram",
	"trapezoid",
	"blank"
]

const PRESET_3D_KEYS: ReadonlyArray<Preset3DKey> = [
	"pyramid_sabcd",
	"tetrahedron_sabc",
	"prism_abca1b1c1",
	"cube_abcd_a1b1c1d1",
	"rectangular_box",
	"cone",
	"cylinder",
	"sphere",
	"frustum_cone",
	"axes_oxyz"
]

const VIEW_2D_WIDTH = 400
const VIEW_2D_HEIGHT = 280
const VIEW_3D_WIDTH = 320
const VIEW_3D_HEIGHT = 240
const MAX_UNDO_HISTORY = 40
const HIT_RADIUS_PX = 14
const SEGMENT_HIT_RADIUS_PX = 10
const GRID_STEP_PX = 5
const GRID_PATTERN_STEP_PX = 20

const POLYGON_FILL_COLORS: Readonly<
	Record<"none" | "primary" | "muted" | "accent" | "warning", string>
> = {
	none: "none",
	primary: "var(--color-primary)",
	muted: "var(--color-muted-foreground)",
	accent: "var(--color-accent-ink)",
	warning: "var(--color-warning-border)"
}

function resolve2DPresetKey(preset: MathGeometryPresetKind): Preset2DKey {
	return preset === "custom" ? "blank" : preset
}

function resolve3DPresetKey(preset: Math3DPresetKind): Preset3DKey {
	return preset === "custom" ? "pyramid_sabcd" : preset
}

function parsePreset2DKey(value: string): Preset2DKey | undefined {
	return PRESET_2D_KEYS.find((key) => key === value)
}

function parsePreset3DKey(value: string): Preset3DKey | undefined {
	return PRESET_3D_KEYS.find((key) => key === value)
}

function parseTickCount(value: string): 0 | 1 | 2 | 3 | undefined {
	if (value === "0") return 0
	if (value === "1") return 1
	if (value === "2") return 2
	if (value === "3") return 3
	return undefined
}

function parseParallelMarks(value: string): 0 | 1 | 2 | undefined {
	if (value === "0") return 0
	if (value === "1") return 1
	if (value === "2") return 2
	return undefined
}

function snapCoord(value: number, snapToGrid: boolean): number {
	return snapToGrid ? Math.round(value / GRID_STEP_PX) * GRID_STEP_PX : Math.round(value * 10) / 10
}

function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value))
}

function normalizeAzimuthDeg(value: number): number {
	let wrapped = ((((Math.round(value) + 180) % 360) + 360) % 360) - 180
	if (wrapped === -180 && value > 0) {
		wrapped = 180
	}
	return wrapped
}

interface Viewport2DState {
	readonly panX: number
	readonly panY: number
	readonly zoom: number
}

const DEFAULT_VIEWPORT_2D: Viewport2DState = { panX: 0, panY: 0, zoom: 1 }

function compute2DViewBox(viewport: Viewport2DState): {
	readonly x: number
	readonly y: number
	readonly width: number
	readonly height: number
} {
	const width = Math.round((VIEW_2D_WIDTH / viewport.zoom) * 10) / 10
	const height = Math.round((VIEW_2D_HEIGHT / viewport.zoom) * 10) / 10
	const x = Math.round((VIEW_2D_WIDTH / 2 - width / 2 - viewport.panX) * 10) / 10
	const y = Math.round((VIEW_2D_HEIGHT / 2 - height / 2 - viewport.panY) * 10) / 10
	return { x, y, width, height }
}

function computeFitViewport2D(bounds: {
	readonly minX: number
	readonly minY: number
	readonly width: number
	readonly height: number
}): Viewport2DState {
	const rawZoom = Math.min(
		VIEW_2D_WIDTH / Math.max(bounds.width, 1),
		VIEW_2D_HEIGHT / Math.max(bounds.height, 1)
	)
	const zoom = clamp(Math.round(rawZoom * 100) / 100, 0.35, 1)
	const centerX = bounds.minX + bounds.width / 2
	const centerY = bounds.minY + bounds.height / 2
	return {
		zoom,
		panX: Math.round((VIEW_2D_WIDTH / 2 - centerX) * 10) / 10,
		panY: Math.round((VIEW_2D_HEIGHT / 2 - centerY) * 10) / 10
	}
}

function distancePointToSegment(
	px: number,
	py: number,
	ax: number,
	ay: number,
	bx: number,
	by: number
): number {
	const dx = bx - ax
	const dy = by - ay
	const lenSq = dx * dx + dy * dy
	if (lenSq < 1e-6) {
		return Math.hypot(px - ax, py - ay)
	}
	const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1)
	const projX = ax + t * dx
	const projY = ay + t * dy
	return Math.hypot(px - projX, py - projY)
}

function findNearestByCoord<T extends { readonly x: number; readonly y: number }>(
	items: ReadonlyArray<T>,
	x: number,
	y: number,
	maxDistance = HIT_RADIUS_PX
): T | undefined {
	let best: T | undefined
	let bestDist = maxDistance
	for (const item of items) {
		const dist = Math.hypot(item.x - x, item.y - y)
		if (dist <= bestDist) {
			bestDist = dist
			best = item
		}
	}
	return best
}

function findNearestSegment2D(
	segments: ReadonlyArray<MathGeometrySegment>,
	solvedPoints: ReadonlyMap<string, { readonly x: number; readonly y: number }>,
	x: number,
	y: number,
	maxDistance = SEGMENT_HIT_RADIUS_PX
): MathGeometrySegment | undefined {
	let best: MathGeometrySegment | undefined
	let bestDist = maxDistance
	for (const seg of segments) {
		const a = solvedPoints.get(seg.from)
		const b = solvedPoints.get(seg.to)
		if (a === undefined || b === undefined) {
			continue
		}
		const dist = distancePointToSegment(x, y, a.x, a.y, b.x, b.y)
		if (dist <= bestDist) {
			bestDist = dist
			best = seg
		}
	}
	return best
}

function findNearestEdge3D(
	edges: ReadonlyArray<Math3DEdge>,
	projectedVertices: ReadonlyMap<string, { readonly x: number; readonly y: number }>,
	x: number,
	y: number,
	maxDistance = SEGMENT_HIT_RADIUS_PX
): Math3DEdge | undefined {
	let best: Math3DEdge | undefined
	let bestDist = maxDistance
	for (const edge of edges) {
		const a = projectedVertices.get(edge.from)
		const b = projectedVertices.get(edge.to)
		if (a === undefined || b === undefined) {
			continue
		}
		const dist = distancePointToSegment(x, y, a.x, a.y, b.x, b.y)
		if (dist <= bestDist) {
			bestDist = dist
			best = edge
		}
	}
	return best
}

function nextPointLetterId(points: ReadonlyArray<{ readonly id: string }>): string {
	const used = new Set(points.map((pt) => pt.id))
	const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
	for (const ch of alphabet) {
		if (!used.has(ch)) {
			return ch
		}
	}
	let index = 1
	while (used.has(`P${index}`)) {
		index += 1
	}
	return `P${index}`
}

function nextUniqueElementId(prefix: string, existingIds: ReadonlyArray<string>): string {
	const used = new Set(existingIds)
	let index = existingIds.length + 1
	while (used.has(`${prefix}_${index}`)) {
		index += 1
	}
	return `${prefix}_${index}`
}

function cycleEdgeStyle(style: Math3DEdge["style"]): Math3DEdge["style"] {
	if (style === "solid") {
		return "dashed"
	}
	if (style === "dashed") {
		return "auto"
	}
	return "solid"
}

function readSolidDimensions(solid: Math3DCurvedSolid): {
	readonly radius: number
	readonly height?: number | undefined
	readonly topRadius?: number | undefined
} {
	return Math3DCurvedSolid.match(solid, {
		cone: (c) => ({ radius: c.radius, height: c.height }),
		cylinder: (c) => ({ radius: c.radius, height: c.height }),
		sphere: (s) => ({ radius: s.radius }),
		frustum_cone: (f) => ({
			radius: f.radius,
			height: f.height,
			topRadius: f.topRadius
		})
	})
}

function updatePrimaryCurvedSolid(
	spec: Math3DBlockSpec,
	patch: {
		readonly radius?: number | undefined
		readonly height?: number | undefined
		readonly topRadius?: number | undefined
	}
): Math3DBlockSpec {
	const solids = spec.curvedSolids ?? []
	const primary = solids[0]
	if (primary === undefined) {
		return spec
	}
	const updatedSolid = Math3DCurvedSolid.match(primary, {
		cone: (c): Math3DCurvedSolid => ({
			...c,
			radius: patch.radius ?? c.radius,
			height: patch.height ?? c.height
		}),
		cylinder: (c): Math3DCurvedSolid => ({
			...c,
			radius: patch.radius ?? c.radius,
			height: patch.height ?? c.height
		}),
		sphere: (s): Math3DCurvedSolid => ({
			...s,
			radius: patch.radius ?? s.radius
		}),
		frustum_cone: (f): Math3DCurvedSolid => ({
			...f,
			radius: patch.radius ?? f.radius,
			topRadius: patch.topRadius ?? f.topRadius,
			height: patch.height ?? f.height
		})
	})
	const nextDims = readSolidDimensions(updatedSolid)
	const [cx, , cz] = updatedSolid.center
	const updatedVertices = spec.vertices.map((vertex) => {
		if (nextDims.height !== undefined && (vertex.id === "S" || vertex.id === "O1")) {
			return {
				...vertex,
				position: [
					vertex.position[0],
					vertex.position[1],
					Number((cz + nextDims.height).toFixed(2))
				] as const
			}
		}
		if (vertex.id === "M") {
			return {
				...vertex,
				position: [
					Number((cx + nextDims.radius).toFixed(2)),
					vertex.position[1],
					vertex.position[2]
				] as const
			}
		}
		return vertex
	})
	return {
		...spec,
		vertices: updatedVertices,
		curvedSolids: [updatedSolid, ...solids.slice(1)]
	}
}

function get2DConstraintBadge(
	constraint: MathGeometryPointConstraint,
	copy: GeometryBuilderCopy
): { readonly glyph: string; readonly label: string } {
	return MathGeometryPointConstraint.match(constraint, {
		midpoint: () => ({ glyph: "½", label: copy.constraintLabels.midpoint }),
		ratio: () => ({ glyph: "t", label: copy.constraintLabels.ratio }),
		perpendicular_foot: () => ({ glyph: "⊥", label: copy.constraintLabels.perpendicular_foot }),
		on_circle: () => ({ glyph: "○", label: copy.constraintLabels.on_circle }),
		intersection_ll: () => ({ glyph: "✕", label: copy.constraintLabels.intersection_ll }),
		parallel_offset: () => ({ glyph: "∥", label: copy.constraintLabels.parallel_offset }),
		circumcenter: () => ({ glyph: "◎", label: copy.constraintLabels.circumcenter })
	})
}

function get3DConstraintBadge(
	constraint: Math3DVertexConstraint,
	copy: GeometryBuilderCopy
): { readonly glyph: string; readonly label: string } {
	return Math3DVertexConstraint.match(constraint, {
		midpoint: () => ({ glyph: "½", label: copy.constraintLabels.midpoint }),
		ratio: () => ({ glyph: "t", label: copy.constraintLabels.ratio }),
		centroid: () => ({ glyph: "G", label: copy.constraintLabels.centroid })
	})
}

function get2DRatioValue(constraint: MathGeometryPointConstraint | undefined): number | undefined {
	if (constraint === undefined) {
		return undefined
	}
	return MathGeometryPointConstraint.match(constraint, {
		ratio: (r) => r.t,
		midpoint: () => undefined,
		perpendicular_foot: () => undefined,
		on_circle: () => undefined,
		intersection_ll: () => undefined,
		parallel_offset: () => undefined,
		circumcenter: () => undefined
	})
}

function update2DRatioConstraint(
	constraint: MathGeometryPointConstraint,
	nextT: number
): MathGeometryPointConstraint {
	return MathGeometryPointConstraint.match(constraint, {
		ratio: (r): MathGeometryPointConstraint => ({ ...r, t: nextT }),
		midpoint: () => constraint,
		perpendicular_foot: () => constraint,
		on_circle: () => constraint,
		intersection_ll: () => constraint,
		parallel_offset: () => constraint,
		circumcenter: () => constraint
	})
}

function get3DRatioValue(constraint: Math3DVertexConstraint | undefined): number | undefined {
	if (constraint === undefined) {
		return undefined
	}
	return Math3DVertexConstraint.match(constraint, {
		ratio: (r) => r.t,
		midpoint: () => undefined,
		centroid: () => undefined
	})
}

function update3DRatioConstraint(
	constraint: Math3DVertexConstraint,
	nextT: number
): Math3DVertexConstraint {
	return Math3DVertexConstraint.match(constraint, {
		ratio: (r): Math3DVertexConstraint => ({ ...r, t: nextT }),
		midpoint: () => constraint,
		centroid: () => constraint
	})
}

function references2DPoint(constraint: MathGeometryPointConstraint, targetId: string): boolean {
	return MathGeometryPointConstraint.match(constraint, {
		midpoint: (c) => c.aId === targetId || c.bId === targetId,
		ratio: (c) => c.aId === targetId || c.bId === targetId,
		perpendicular_foot: (c) =>
			c.pointId === targetId || c.lineAId === targetId || c.lineBId === targetId,
		on_circle: () => false,
		intersection_ll: (c) =>
			c.a1Id === targetId || c.a2Id === targetId || c.b1Id === targetId || c.b2Id === targetId,
		parallel_offset: (c) =>
			c.baseId === targetId || c.vecFromId === targetId || c.vecToId === targetId,
		circumcenter: (c) => c.aId === targetId || c.bId === targetId || c.cId === targetId
	})
}

function references3DVertex(constraint: Math3DVertexConstraint, targetId: string): boolean {
	return Math3DVertexConstraint.match(constraint, {
		midpoint: (c) => c.aId === targetId || c.bId === targetId,
		ratio: (c) => c.aId === targetId || c.bId === targetId,
		centroid: (c) => c.vertexIds.includes(targetId)
	})
}

function remove2DPointFromSpec(
	prev: MathGeometryBlockSpec,
	targetId: string
): MathGeometryBlockSpec {
	const solvedBefore = solveMathGeometry2DPoints(prev)
	const removedCircleIds = new Set(
		(prev.circles ?? [])
			.filter((c) => c.centerId === targetId || c.throughPointId === targetId)
			.map((c) => c.id)
	)
	return {
		...prev,
		points: prev.points
			.filter((pt) => pt.id !== targetId)
			.map((pt): MathGeometryPoint => {
				if (pt.constraint === undefined) {
					return pt
				}
				const refRemovedCircle = MathGeometryPointConstraint.match(pt.constraint, {
					on_circle: (c) => removedCircleIds.has(c.circleId),
					midpoint: () => false,
					ratio: () => false,
					perpendicular_foot: () => false,
					intersection_ll: () => false,
					parallel_offset: () => false,
					circumcenter: () => false
				})
				if (refRemovedCircle || references2DPoint(pt.constraint, targetId)) {
					const pos = solvedBefore.get(pt.id)
					const { constraint: _removed, ...rest } = pt
					return pos !== undefined
						? { ...rest, x: Math.round(pos.x * 10) / 10, y: Math.round(pos.y * 10) / 10 }
						: rest
				}
				return pt
			}),
		segments: prev.segments.filter((seg) => seg.from !== targetId && seg.to !== targetId),
		circles: (prev.circles ?? []).filter(
			(c) => c.centerId !== targetId && c.throughPointId !== targetId
		),
		angles: (prev.angles ?? []).filter(
			(a) => a.vertexId !== targetId && a.fromId !== targetId && a.toId !== targetId
		),
		polygons: (prev.polygons ?? []).filter((p) => !p.vertexIds.includes(targetId))
	}
}

function remove3DVertexFromSpec(prev: Math3DBlockSpec, targetId: string): Math3DBlockSpec {
	const solvedBefore = new Map(solveMath3DVertices(prev).map((v) => [v.id, v.position]))
	return {
		...prev,
		vertices: prev.vertices
			.filter((v) => v.id !== targetId)
			.map((v): Math3DVertex => {
				if (v.constraint !== undefined && references3DVertex(v.constraint, targetId)) {
					const pos = solvedBefore.get(v.id) ?? v.position
					const { constraint: _removed, ...rest } = v
					return { ...rest, position: pos }
				}
				return v
			}),
		edges: prev.edges.filter((e) => e.from !== targetId && e.to !== targetId),
		heights: (prev.heights ?? []).filter((h) => h.apexId !== targetId && h.footId !== targetId),
		angles: (prev.angles ?? []).filter(
			(a) => a.vertexId !== targetId && a.fromId !== targetId && a.toId !== targetId
		),
		...(prev.crossSection !== undefined
			? {
					crossSection: prev.crossSection.filter((id) => id !== targetId)
				}
			: {})
	}
}

function pushHistory<T>(stack: ReadonlyArray<T>, snapshot: T): ReadonlyArray<T> {
	const next = [...stack, snapshot]
	return next.length > MAX_UNDO_HISTORY ? next.slice(next.length - MAX_UNDO_HISTORY) : next
}

function initializeDraftState(initialSpec: GeometryBlockSpec | undefined): {
	readonly mode: GeometryMode
	readonly spec2D: MathGeometryBlockSpec
	readonly spec3D: Math3DBlockSpec
	readonly preset2D: Preset2DKey
	readonly preset3D: Preset3DKey
} {
	const fallback2D = makeMathGeometryPreset("right_triangle")
	const fallback3D = makeMath3DPreset("pyramid_sabcd")
	if (initialSpec === undefined) {
		return {
			mode: "math-geometry",
			spec2D: fallback2D,
			spec3D: fallback3D,
			preset2D: "right_triangle",
			preset3D: "pyramid_sabcd"
		}
	}
	return GeometryBlockSpec.match(initialSpec, {
		"math-geometry": (spec) => ({
			mode: "math-geometry" as const,
			spec2D: spec,
			spec3D: fallback3D,
			preset2D: resolve2DPresetKey(spec.preset),
			preset3D: "pyramid_sabcd" as const
		}),
		"math-3d": (spec) => ({
			mode: "math-3d" as const,
			spec2D: fallback2D,
			spec3D: spec,
			preset2D: "right_triangle" as const,
			preset3D: resolve3DPresetKey(spec.preset)
		})
	})
}

function getToolHint2D(tool: Tool2D, copy: GeometryBuilderCopy): string {
	switch (tool) {
		case "select":
		case "point":
			return copy.hint2dSelect
		case "midpoint":
			return copy.hint2dMidpoint
		case "foot":
			return copy.hint2dFoot
		case "intersection":
			return copy.hint2dIntersection
		case "segment":
			return copy.hint2dSegment
		case "circle":
			return copy.hint2dCircle
		case "right_angle":
		case "angle_arc":
			return copy.hint2dAngle
		case "polygon":
			return copy.hint2dPolygon
	}
}

function getToolHint3D(tool: Tool3D, copy: GeometryBuilderCopy): string {
	switch (tool) {
		case "orbit":
			return copy.hint3dOrbit
		case "ratio_point":
			return copy.hint3dRatioPoint
		case "edge":
			return copy.hint3dEdge
		case "height":
			return copy.hint3dHeight
		case "cross_section":
			return copy.hint3dCrossSection
	}
}

function isSameSnapCandidate(
	a: Geometry2DSnapCandidate | null,
	b: Geometry2DSnapCandidate | null
): boolean {
	if (a === b) {
		return true
	}
	if (a === null || b === null || a.kind !== b.kind || a.x !== b.x || a.y !== b.y) {
		return false
	}
	switch (a.kind) {
		case "point":
			return b.kind === "point" && a.pointId === b.pointId
		case "midpoint":
			return b.kind === "midpoint" && a.segmentId === b.segmentId
		case "on_circle":
			return b.kind === "on_circle" && a.circleId === b.circleId && a.angleDeg === b.angleDeg
		case "free":
			return b.kind === "free"
	}
}

export function GeometryBuilderDialog(props: GeometryBuilderDialogProps) {
	if (!props.open) {
		return null
	}
	return <GeometryBuilderDialogContent {...props} />
}

const AHADEMY_DSL_HEAD_PATTERN =
	/^(?:2d|3d|preset|grid|point|circle|seg|poly|polygon|right|angle|vertex|edge|solid|height|plane)\b/i

function isAhademyDslCode(text: string): boolean {
	for (const rawLine of text.split(/\r?\n/)) {
		const trimmed = rawLine.trim()
		if (trimmed.length === 0 || trimmed.startsWith("#") || trimmed.startsWith("//") || trimmed.startsWith("%")) {
			continue
		}
		return !trimmed.startsWith("\\") && AHADEMY_DSL_HEAD_PATTERN.test(trimmed)
	}
	return false
}

function GeometryBuilderDialogContent({
	open,
	onOpenChange,
	mode = "insert",
	initialSpec,
	copy = DEFAULT_GEOMETRY_BUILDER_COPY,
	container,
	onGenerateFromPrompt,
	onApply,
	onApplyRawFence
}: GeometryBuilderDialogProps) {
	const uid = React.useId()
	const gridPatternId = toSvgSafeId("geom-grid", uid)
	const pointLabelId = toSvgSafeId("geom-point-label", uid)
	const segmentLabelId = toSvgSafeId("geom-segment-label", uid)
	const circleLabelId = toSvgSafeId("geom-circle-label", uid)
	const angleLabelId = toSvgSafeId("geom-angle-label", uid)
	const vertex3dLabelId = toSvgSafeId("geom-vertex3d-label", uid)
	const height3dLabelId = toSvgSafeId("geom-height3d-label", uid)
	const showGridId = toSvgSafeId("geom-show-grid", uid)
	const interactiveRotId = toSvgSafeId("geom-interactive-rot", uid)

	const initial = React.useMemo(() => initializeDraftState(initialSpec), [initialSpec])

	const [activeMode, setActiveMode] = React.useState<GeometryMode>(initial.mode)
	const [draft2D, setDraft2D] = React.useState<MathGeometryBlockSpec>(initial.spec2D)
	const [draft3D, setDraft3D] = React.useState<Math3DBlockSpec>(initial.spec3D)
	const [preset2DKey, setPreset2DKey] = React.useState<Preset2DKey>(initial.preset2D)
	const [preset3DKey, setPreset3DKey] = React.useState<Preset3DKey>(initial.preset3D)
	const [undoStack2D, setUndoStack2D] = React.useState<ReadonlyArray<MathGeometryBlockSpec>>([])
	const [undoStack3D, setUndoStack3D] = React.useState<ReadonlyArray<Math3DBlockSpec>>([])
	const [tool2D, setTool2D] = React.useState<Tool2D>("select")
	const [tool3D, setTool3D] = React.useState<Tool3D>("orbit")
	const [selectedItem, setSelectedItem] = React.useState<SelectedItem | null>(null)
	const [pendingVertexIds, setPendingVertexIds] = React.useState<ReadonlyArray<string>>([])
	const [leftTab, setLeftTab] = React.useState<LeftPaneTab>("objects")
	const [codeFormat, setCodeFormat] = React.useState<"dsl" | "tikz">("dsl")
	const [dslText, setDslText] = React.useState<string>("")
	const [dslErrors, setDslErrors] = React.useState<ReadonlyArray<GeometryDslError>>([])
	const [aiPrompt, setAiPrompt] = React.useState<string>("")
	const [isAiGenerating, setIsAiGenerating] = React.useState<boolean>(false)
	const [aiError, setAiError] = React.useState<string | null>(null)
	const [copiedTikz, setCopiedTikz] = React.useState<boolean>(false)
	const [copiedCode, setCopiedCode] = React.useState<boolean>(false)
	const [circuitPreviewSpec, setCircuitPreviewSpec] = React.useState<PhysicsDiagramBlockSpec | null>(null)
	const [tikz3DPlotPreviewSpec, setTikz3DPlotPreviewSpec] =
		React.useState<ProjectedTikz3DPlot | null>(null)
	const [chemPreviewLayout, setChemPreviewLayout] = React.useState<Chem2DLayout | null>(null)
	const [snapPreview2D, setSnapPreview2D] = React.useState<Geometry2DSnapCandidate | null>(null)
	const [hoverCoord2D, setHoverCoord2D] = React.useState<{
		readonly x: number
		readonly y: number
	} | null>(null)
	const [viewport2D, setViewport2D] = React.useState<Viewport2DState>(DEFAULT_VIEWPORT_2D)
	const [isPanning2D, setIsPanning2D] = React.useState<boolean>(false)

	const [svg2DElement, setSvg2DElement] = React.useState<SVGSVGElement | null>(null)
	const svg2DRef = React.useRef<SVGSVGElement | null>(null)
	const handleSvg2DRef = React.useCallback((node: SVGSVGElement | null) => {
		svg2DRef.current = node
		setSvg2DElement(node)
	}, [])
	const svg3DRef = React.useRef<SVGSVGElement | null>(null)
	const prevInitialSpecRef = React.useRef<GeometryBlockSpec | undefined>(initialSpec)
	const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
	const copyCodeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
	const codeGutterRef = React.useRef<HTMLDivElement | null>(null)
	const isMountedRef = React.useRef<boolean>(true)
	const draft2DRef = React.useRef<MathGeometryBlockSpec>(draft2D)
	const draft3DRef = React.useRef<Math3DBlockSpec>(draft3D)
	const viewport2DRef = React.useRef<Viewport2DState>(viewport2D)
	const leftTabRef = React.useRef<LeftPaneTab>(leftTab)
	const codeFormatRef = React.useRef<"dsl" | "tikz">(codeFormat)
	const dslErrorsRef = React.useRef<ReadonlyArray<GeometryDslError>>(dslErrors)
	const pendingVertexIdsRef = React.useRef<ReadonlyArray<string>>(pendingVertexIds)
	const snapPreview2DRef = React.useRef<Geometry2DSnapCandidate | null>(snapPreview2D)
	const hoverCoord2DRef = React.useRef<{ readonly x: number; readonly y: number } | null>(
		hoverCoord2D
	)
	draft2DRef.current = draft2D
	draft3DRef.current = draft3D
	viewport2DRef.current = viewport2D
	leftTabRef.current = leftTab
	codeFormatRef.current = codeFormat
	dslErrorsRef.current = dslErrors
	pendingVertexIdsRef.current = pendingVertexIds
	snapPreview2DRef.current = snapPreview2D
	hoverCoord2DRef.current = hoverCoord2D

	const drag2DRef = React.useRef<{
		readonly pointId: string
		readonly snapshotBeforeDrag: MathGeometryBlockSpec
		pushedUndo: boolean
	} | null>(null)

	const pan2DRef = React.useRef<{
		readonly startClientX: number
		readonly startClientY: number
		readonly startPanX: number
		readonly startPanY: number
		readonly scale: number
		readonly hitPolygonId: string | undefined
		moved: boolean
	} | null>(null)

	const pendingPolygonHitRef = React.useRef<string | undefined>(undefined)

	const drag3DRef = React.useRef<{
		readonly startClientX: number
		readonly startClientY: number
		readonly startAzimuth: number
		readonly startElevation: number
		readonly snapshotBeforeDrag: Math3DBlockSpec
		readonly hitVertexId: string | undefined
		moved: boolean
	} | null>(null)

	React.useEffect(() => {
		isMountedRef.current = true
		return () => {
			isMountedRef.current = false
			if (copyTimerRef.current !== null) {
				clearTimeout(copyTimerRef.current)
			}
			if (copyCodeTimerRef.current !== null) {
				clearTimeout(copyCodeTimerRef.current)
			}
		}
	}, [])

	const syncDslFromSpec = React.useCallback((spec: GeometryBlockSpec) => {
		if (leftTabRef.current !== "dsl") {
			if (dslErrorsRef.current.length > 0) {
				setDslErrors([])
			}
			return
		}
		setDslText(
			codeFormatRef.current === "tikz" ? exportGeometrySpecToTikz(spec) : formatGeometrySpecToDsl(spec)
		)
		if (dslErrorsRef.current.length > 0) {
			setDslErrors([])
		}
	}, [])

	React.useEffect(() => {
		if (prevInitialSpecRef.current === initialSpec) {
			return
		}
		prevInitialSpecRef.current = initialSpec
		const next = initializeDraftState(initialSpec)
		setActiveMode(next.mode)
		setDraft2D(next.spec2D)
		setDraft3D(next.spec3D)
		setPreset2DKey(next.preset2D)
		setPreset3DKey(next.preset3D)
		setUndoStack2D([])
		setUndoStack3D([])
		setTool2D("select")
		setTool3D("orbit")
		setSelectedItem(null)
		setPendingVertexIds([])
		leftTabRef.current = "objects"
		setLeftTab("objects")
		codeFormatRef.current = "dsl"
		setCodeFormat("dsl")
		setDslText("")
		setDslErrors([])
		setCircuitPreviewSpec(null)
		setTikz3DPlotPreviewSpec(null)
		setChemPreviewLayout(null)
		setAiPrompt("")
		setIsAiGenerating(false)
		setAiError(null)
		setCopiedTikz(false)
		setSnapPreview2D(null)
		setHoverCoord2D(null)
		viewport2DRef.current = DEFAULT_VIEWPORT_2D
		setViewport2D(DEFAULT_VIEWPORT_2D)
		setIsPanning2D(false)
	}, [initialSpec])

	const projection2D = React.useMemo(
		() => (activeMode === "math-geometry" ? projectMathGeometry2DToSvg(draft2D) : null),
		[activeMode, draft2D]
	)
	const projection3D = React.useMemo(
		() => (activeMode === "math-3d" ? projectMath3DToSvg(draft3D) : null),
		[activeMode, draft3D]
	)
	const vb2D = React.useMemo(() => compute2DViewBox(viewport2D), [viewport2D])
	const activeViewBox2D = `${vb2D.x} ${vb2D.y} ${vb2D.width} ${vb2D.height}`

	const solved2DMap = React.useMemo(
		() => (activeMode === "math-geometry" ? solveMathGeometry2DPoints(draft2D) : null),
		[activeMode, draft2D]
	)

	const projectedVertex3DMap = React.useMemo(
		() =>
			projection3D !== null ? new Map(projection3D.vertices2D.map((v) => [v.id, v])) : null,
		[projection3D]
	)

	const fit2DViewportToBounds = React.useCallback(
		(bounds: {
			readonly minX: number
			readonly minY: number
			readonly width: number
			readonly height: number
		}) => {
			const next = computeFitViewport2D(bounds)
			viewport2DRef.current = next
			setViewport2D(next)
		},
		[]
	)

	const zoom2DByFactor = React.useCallback(
		(factor: number, anchorClient?: { readonly x: number; readonly y: number }) => {
			const prev = viewport2DRef.current
			const prevVb = compute2DViewBox(prev)
			const nextZoom = clamp(Math.round(prev.zoom * factor * 100) / 100, 0.35, 2.5)
			if (nextZoom === prev.zoom) {
				return
			}
			const nextW = VIEW_2D_WIDTH / nextZoom
			const nextH = VIEW_2D_HEIGHT / nextZoom
			if (anchorClient !== undefined && svg2DRef.current !== null) {
				const pt = clientToSvgPoint(
					svg2DRef.current,
					anchorClient.x,
					anchorClient.y,
					prevVb.width,
					prevVb.height,
					prevVb.x,
					prevVb.y
				)
				const fracX = (pt.x - prevVb.x) / prevVb.width
				const fracY = (pt.y - prevVb.y) / prevVb.height
				const nextVbX = pt.x - fracX * nextW
				const nextVbY = pt.y - fracY * nextH
				const next: Viewport2DState = {
					zoom: nextZoom,
					panX: Math.round((VIEW_2D_WIDTH / 2 - nextW / 2 - nextVbX) * 10) / 10,
					panY: Math.round((VIEW_2D_HEIGHT / 2 - nextH / 2 - nextVbY) * 10) / 10
				}
				viewport2DRef.current = next
				setViewport2D(next)
				return
			}
			const next: Viewport2DState = { panX: prev.panX, panY: prev.panY, zoom: nextZoom }
			viewport2DRef.current = next
			setViewport2D(next)
		},
		[]
	)

	React.useEffect(() => {
		if (!open || activeMode !== "math-geometry" || svg2DElement === null) {
			return
		}
		const onWheel = (event: WheelEvent) => {
			if (event.deltaY === 0) {
				return
			}
			event.preventDefault()
			const factor = event.deltaY < 0 ? 1.1 : 1 / 1.1
			zoom2DByFactor(factor, { x: event.clientX, y: event.clientY })
		}
		svg2DElement.addEventListener("wheel", onWheel, { passive: false })
		return () => {
			svg2DElement.removeEventListener("wheel", onWheel)
		}
	}, [open, activeMode, svg2DElement, zoom2DByFactor])

	const commit2D = React.useCallback(
		(updater: (prev: MathGeometryBlockSpec) => MathGeometryBlockSpec) => {
			const prev = draft2DRef.current
			const next = updater(prev)
			draft2DRef.current = next
			setUndoStack2D((stack) => pushHistory(stack, prev))
			setDraft2D(next)
			syncDslFromSpec(next)
			const nextBounds = projectMathGeometry2DToSvg(next).bounds
			const curVb = compute2DViewBox(viewport2DRef.current)
			const overflows =
				nextBounds.minX < curVb.x - 1 ||
				nextBounds.minY < curVb.y - 1 ||
				nextBounds.minX + nextBounds.width > curVb.x + curVb.width + 1 ||
				nextBounds.minY + nextBounds.height > curVb.y + curVb.height + 1
			if (overflows) {
				fit2DViewportToBounds(nextBounds)
			}
		},
		[fit2DViewportToBounds, syncDslFromSpec]
	)

	const commit3D = React.useCallback(
		(updater: (prev: Math3DBlockSpec) => Math3DBlockSpec) => {
			const prev = draft3DRef.current
			const next = updater(prev)
			draft3DRef.current = next
			setUndoStack3D((stack) => pushHistory(stack, prev))
			setDraft3D(next)
			syncDslFromSpec(next)
		},
		[syncDslFromSpec]
	)

	const handleModeChange = (nextValue: string | null) => {
		if (nextValue === "math-geometry" || nextValue === "math-3d") {
			setActiveMode(nextValue)
			setCircuitPreviewSpec(null)
			setTikz3DPlotPreviewSpec(null)
			setChemPreviewLayout(null)
			setSelectedItem(null)
			setPendingVertexIds([])
			setSnapPreview2D(null)
			setHoverCoord2D(null)
			syncDslFromSpec(nextValue === "math-geometry" ? draft2DRef.current : draft3DRef.current)
		}
	}

	const handleSelectPreset2D = (nextKey: Preset2DKey) => {
		setPreset2DKey(nextKey)
		setCircuitPreviewSpec(null)
		setTikz3DPlotPreviewSpec(null)
		setChemPreviewLayout(null)
		viewport2DRef.current = DEFAULT_VIEWPORT_2D
		setViewport2D(DEFAULT_VIEWPORT_2D)
		commit2D(() => makeMathGeometryPreset(nextKey))
		setSelectedItem(null)
		setPendingVertexIds([])
	}

	const handleSelectPreset3D = (nextKey: Preset3DKey) => {
		setPreset3DKey(nextKey)
		setCircuitPreviewSpec(null)
		setTikz3DPlotPreviewSpec(null)
		setChemPreviewLayout(null)
		commit3D(() => makeMath3DPreset(nextKey))
		setSelectedItem(null)
		setPendingVertexIds([])
	}

	const handleUndo = () => {
		if (activeMode === "math-geometry") {
			if (undoStack2D.length === 0) {
				return
			}
			const previous = undoStack2D[undoStack2D.length - 1]
			if (previous !== undefined) {
				draft2DRef.current = previous
				setUndoStack2D((stack) => stack.slice(0, -1))
				setDraft2D(previous)
				syncDslFromSpec(previous)
				setSelectedItem(null)
				setPendingVertexIds([])
			}
			return
		}
		if (undoStack3D.length === 0) {
			return
		}
		const previous = undoStack3D[undoStack3D.length - 1]
		if (previous !== undefined) {
			draft3DRef.current = previous
			setUndoStack3D((stack) => stack.slice(0, -1))
			setDraft3D(previous)
			syncDslFromSpec(previous)
			setSelectedItem(null)
			setPendingVertexIds([])
		}
	}

	const handleResetPreset = () => {
		setCircuitPreviewSpec(null)
		setTikz3DPlotPreviewSpec(null)
		setChemPreviewLayout(null)
		if (activeMode === "math-geometry") {
			viewport2DRef.current = DEFAULT_VIEWPORT_2D
			setViewport2D(DEFAULT_VIEWPORT_2D)
			commit2D(() => makeMathGeometryPreset(preset2DKey))
		} else {
			commit3D(() => makeMath3DPreset(preset3DKey))
		}
		setSelectedItem(null)
		setPendingVertexIds([])
	}

	const handleCopyTikz = () => {
		const activeSpec: GeometryBlockSpec = activeMode === "math-geometry" ? draft2D : draft3D
		const tikz = exportGeometrySpecToTikz(activeSpec)
		const clipboard = globalThis.navigator?.clipboard
		if (clipboard !== undefined) {
			void Promise.resolve(clipboard.writeText(tikz)).catch(() => undefined)
		}
		setCopiedTikz(true)
		if (copyTimerRef.current !== null) {
			clearTimeout(copyTimerRef.current)
		}
		copyTimerRef.current = setTimeout(() => {
			if (isMountedRef.current) {
				setCopiedTikz(false)
			}
		}, 1800)
	}

	const handleCopyCode = () => {
		const clipboard = globalThis.navigator?.clipboard
		if (clipboard !== undefined) {
			void Promise.resolve(clipboard.writeText(dslText)).catch(() => undefined)
		}
		setCopiedCode(true)
		if (copyCodeTimerRef.current !== null) {
			clearTimeout(copyCodeTimerRef.current)
		}
		copyCodeTimerRef.current = setTimeout(() => {
			if (isMountedRef.current) {
				setCopiedCode(false)
			}
		}, 1600)
	}

	const applyGeneratedSpec = (nextSpec: GeometryBlockSpec) => {
		GeometryBlockSpec.match(nextSpec, {
			"math-geometry": (spec) => {
				setActiveMode("math-geometry")
				setPreset2DKey(resolve2DPresetKey(spec.preset))
				viewport2DRef.current = DEFAULT_VIEWPORT_2D
				setViewport2D(DEFAULT_VIEWPORT_2D)
				commit2D(() => spec)
			},
			"math-3d": (spec) => {
				setActiveMode("math-3d")
				setPreset3DKey(resolve3DPresetKey(spec.preset))
				commit3D(() => spec)
			}
		})
		setSelectedItem(null)
		setPendingVertexIds([])
		setAiError(null)
	}

	const handleGenerateAi = () => {
		const trimmed = aiPrompt.trim()
		if (trimmed.length === 0 || isAiGenerating) {
			return
		}
		const currentSpec: GeometryBlockSpec = activeMode === "math-geometry" ? draft2D : draft3D
		setAiError(null)

		if (onGenerateFromPrompt !== undefined) {
			setIsAiGenerating(true)
			void Promise.resolve(onGenerateFromPrompt(trimmed, currentSpec)).then(
				(generated) => {
					if (!isMountedRef.current) {
						return
					}
					setIsAiGenerating(false)
					applyGeneratedSpec(generated)
				},
				() => {
					if (!isMountedRef.current) {
						return
					}
					setIsAiGenerating(false)
					setAiError(copy.aiErrorFallback)
				}
			)
			return
		}

		const localResult = generateLocalGeometryFromPrompt(trimmed, currentSpec)
		if (localResult === null) {
			setAiError(copy.aiErrorFallback)
			return
		}
		applyGeneratedSpec(localResult)
	}

	const handleCodeFormatChange = (nextFormat: "dsl" | "tikz") => {
		if (codeFormatRef.current === nextFormat) {
			return
		}
		codeFormatRef.current = nextFormat
		setCodeFormat(nextFormat)
		setCircuitPreviewSpec(null)
		setTikz3DPlotPreviewSpec(null)
		setChemPreviewLayout(null)
		setDslErrors([])
		syncDslFromSpec(activeMode === "math-geometry" ? draft2DRef.current : draft3DRef.current)
	}

	const handleDslTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
		const nextText = event.target.value
		setDslText(nextText)
		if (isCircuitikzCode(nextText)) {
			if (codeFormatRef.current !== "tikz") {
				codeFormatRef.current = "tikz"
				setCodeFormat("tikz")
			}
			const parsedCircuit = parseCircuitikzToPhysicsDiagram(nextText)
			if (!parsedCircuit.ok) {
				setDslErrors([{ line: 1, message: parsedCircuit.error }])
				return
			}
			setCircuitPreviewSpec(parsedCircuit.spec)
			setTikz3DPlotPreviewSpec(null)
			setChemPreviewLayout(null)
			setDslErrors([])
			return
		}
		if (circuitPreviewSpec !== null) {
			setCircuitPreviewSpec(null)
		}
		if (isTikz3DPlotCode(nextText)) {
			if (codeFormatRef.current !== "tikz") {
				codeFormatRef.current = "tikz"
				setCodeFormat("tikz")
			}
			const parsed3D = parseTikz3DPlot(nextText)
			if (!parsed3D.ok) {
				setDslErrors([{ line: 1, message: parsed3D.error }])
				return
			}
			setTikz3DPlotPreviewSpec(parsed3D.spec)
			setChemPreviewLayout(null)
			setDslErrors([])
			return
		}
		if (tikz3DPlotPreviewSpec !== null) {
			setTikz3DPlotPreviewSpec(null)
		}
		if (isChemfigCode(nextText)) {
			if (codeFormatRef.current !== "tikz") {
				codeFormatRef.current = "tikz"
				setCodeFormat("tikz")
			}
			const parsedChem = layoutChemfig(nextText)
			if (parsedChem === null) {
				setDslErrors([{ line: 1, message: "Invalid chemfig expression" }])
				return
			}
			setChemPreviewLayout(parsedChem)
			setDslErrors([])
			return
		}
		if (chemPreviewLayout !== null) {
			setChemPreviewLayout(null)
		}
		if (activeMode === "math-3d" && codeFormatRef.current === "tikz") {
			return
		}
		if (isTikzGeometryCode(nextText)) {
			if (codeFormatRef.current !== "tikz") {
				codeFormatRef.current = "tikz"
				setCodeFormat("tikz")
			}
		} else if (codeFormatRef.current === "tikz" && isAhademyDslCode(nextText)) {
			codeFormatRef.current = "dsl"
			setCodeFormat("dsl")
		}
		const parsed = parseGeometryDsl(nextText, activeMode)
		if (!parsed.ok) {
			setDslErrors(parsed.errors)
			return
		}
		setDslErrors([])
		GeometryBlockSpec.match(parsed.spec, {
			"math-geometry": (spec) => {
				draft2DRef.current = spec
				setActiveMode("math-geometry")
				setPreset2DKey(resolve2DPresetKey(spec.preset))
				setDraft2D(spec)
				setSelectedItem(null)
				setPendingVertexIds([])
				const nextBounds = projectMathGeometry2DToSvg(spec).bounds
				const curVb = compute2DViewBox(viewport2DRef.current)
				if (
					nextBounds.minX < curVb.x - 1 ||
					nextBounds.minY < curVb.y - 1 ||
					nextBounds.minX + nextBounds.width > curVb.x + curVb.width + 1 ||
					nextBounds.minY + nextBounds.height > curVb.y + curVb.height + 1
				) {
					fit2DViewportToBounds(nextBounds)
				}
			},
			"math-3d": (spec) => {
				draft3DRef.current = spec
				setActiveMode("math-3d")
				setPreset3DKey(resolve3DPresetKey(spec.preset))
				setDraft3D(spec)
				setSelectedItem(null)
				setPendingVertexIds([])
			}
		})
	}

	const handleSelectTool2D = (nextTool: Tool2D) => {
		setTool2D(nextTool)
		setPendingVertexIds([])
		setSnapPreview2D(null)
		setHoverCoord2D(null)
	}

	const handleSelectTool3D = (nextTool: Tool3D) => {
		setTool3D(nextTool)
		setPendingVertexIds([])
	}

	const createConstrained2DPoint = (
		constraint: MathGeometryPointConstraint,
		extraSegments?: ReadonlyArray<{ readonly from: string; readonly to: string }>
	) => {
		const newId = nextPointLetterId(draft2DRef.current.points)
		commit2D((prev) => {
			const draftWithPoint: MathGeometryBlockSpec = {
				...prev,
				points: [
					...prev.points,
					{ id: newId, x: 200, y: 140, label: newId, showDot: true, constraint }
				]
			}
			const solved = solveMathGeometry2DPoints(draftWithPoint)
			const pos = solved.get(newId)
			const newSegments: Array<MathGeometrySegment> = []
			if (extraSegments !== undefined) {
				const existingSegIds = prev.segments.map((s) => s.id)
				for (const segSpec of extraSegments) {
					const segId = nextUniqueElementId("s", [
						...existingSegIds,
						...newSegments.map((s) => s.id)
					])
					newSegments.push({
						id: segId,
						from: segSpec.from,
						to: segSpec.to,
						style: "dashed"
					})
				}
			}
			return {
				...draftWithPoint,
				points: draftWithPoint.points.map((pt) =>
					pt.id === newId && pos !== undefined
						? { ...pt, x: Math.round(pos.x * 10) / 10, y: Math.round(pos.y * 10) / 10 }
						: pt
				),
				segments: [...prev.segments, ...newSegments]
			}
		})
		setSelectedItem({ kind: "point", id: newId })
		setPendingVertexIds([])
	}

	const handle2DPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
		if ((event.button !== 0 && event.button !== 1) || svg2DRef.current === null) {
			return
		}
		const hitPolygonId = pendingPolygonHitRef.current
		pendingPolygonHitRef.current = undefined

		const curViewport = viewport2DRef.current
		const curVb = compute2DViewBox(curViewport)
		const renderScale = getSvgMeetScale(svg2DRef.current, curVb.width, curVb.height)

		if (event.button === 1 || (event.button === 0 && event.altKey)) {
			pan2DRef.current = {
				startClientX: event.clientX,
				startClientY: event.clientY,
				startPanX: curViewport.panX,
				startPanY: curViewport.panY,
				scale: renderScale,
				hitPolygonId: undefined,
				moved: false
			}
			setIsPanning2D(true)
			event.currentTarget.setPointerCapture?.(event.pointerId)
			return
		}

		if (projection2D === null || solved2DMap === null) {
			return
		}
		const coords = clientToSvgPoint(
			svg2DRef.current,
			event.clientX,
			event.clientY,
			curVb.width,
			curVb.height,
			curVb.x,
			curVb.y
		)
		const snap = draft2D.showGrid ?? false
		const pointHitRadius = HIT_RADIUS_PX / curViewport.zoom
		const segHitRadius = SEGMENT_HIT_RADIUS_PX / curViewport.zoom
		const hitPoint = findNearestByCoord(projection2D.points, coords.x, coords.y, pointHitRadius)
		const hitSeg =
			hitPoint === undefined
				? findNearestSegment2D(draft2D.segments, solved2DMap, coords.x, coords.y, segHitRadius)
				: undefined

		if (tool2D === "point") {
			const candidate = snapGeometry2DCandidate(
				draft2D,
				coords.x,
				coords.y,
				undefined,
				solved2DMap
			)
			if (candidate.kind === "point") {
				setSelectedItem({ kind: "point", id: candidate.pointId })
				return
			}
			if (candidate.kind === "midpoint") {
				createConstrained2DPoint({ _tag: "midpoint", aId: candidate.aId, bId: candidate.bId })
				return
			}
			if (candidate.kind === "on_circle") {
				createConstrained2DPoint({
					_tag: "on_circle",
					circleId: candidate.circleId,
					angleDeg: candidate.angleDeg
				})
				return
			}
			const x = snapCoord(coords.x, snap)
			const y = snapCoord(coords.y, snap)
			const newId = nextPointLetterId(draft2D.points)
			commit2D((prev) => ({
				...prev,
				points: [...prev.points, { id: newId, x, y, label: newId, showDot: true }]
			}))
			setSelectedItem({ kind: "point", id: newId })
			return
		}

		if (tool2D === "select") {
			if (hitPoint !== undefined) {
				setSelectedItem({ kind: "point", id: hitPoint.id })
				drag2DRef.current = {
					pointId: hitPoint.id,
					snapshotBeforeDrag: draft2D,
					pushedUndo: false
				}
				event.currentTarget.setPointerCapture?.(event.pointerId)
			} else if (hitSeg !== undefined) {
				setSelectedItem({ kind: "segment", id: hitSeg.id })
			} else {
				pan2DRef.current = {
					startClientX: event.clientX,
					startClientY: event.clientY,
					startPanX: curViewport.panX,
					startPanY: curViewport.panY,
					scale: renderScale,
					hitPolygonId,
					moved: false
				}
				event.currentTarget.setPointerCapture?.(event.pointerId)
			}
			return
		}

		if (tool2D === "midpoint") {
			if (hitPoint !== undefined) {
				const firstId = pendingVertexIds[0]
				if (firstId === undefined) {
					setPendingVertexIds([hitPoint.id])
					setSelectedItem({ kind: "point", id: hitPoint.id })
					return
				}
				if (firstId !== hitPoint.id) {
					createConstrained2DPoint({ _tag: "midpoint", aId: firstId, bId: hitPoint.id })
				}
				return
			}
			if (hitSeg !== undefined && pendingVertexIds.length === 0) {
				createConstrained2DPoint({ _tag: "midpoint", aId: hitSeg.from, bId: hitSeg.to })
			}
			return
		}

		if (tool2D === "foot") {
			if (pendingVertexIds.length === 0) {
				if (hitPoint !== undefined) {
					setPendingVertexIds([hitPoint.id])
					setSelectedItem({ kind: "point", id: hitPoint.id })
				}
				return
			}
			const sourcePointId = pendingVertexIds[0]
			if (sourcePointId === undefined) {
				return
			}
			if (pendingVertexIds.length === 1) {
				if (hitSeg !== undefined) {
					const newId = nextPointLetterId(draft2DRef.current.points)
					createConstrained2DPoint(
						{
							_tag: "perpendicular_foot",
							pointId: sourcePointId,
							lineAId: hitSeg.from,
							lineBId: hitSeg.to
						},
						[{ from: sourcePointId, to: newId }]
					)
					return
				}
				if (hitPoint !== undefined && hitPoint.id !== sourcePointId) {
					setPendingVertexIds([sourcePointId, hitPoint.id])
				}
				return
			}
			const lineAId = pendingVertexIds[1]
			if (lineAId !== undefined && hitPoint !== undefined && hitPoint.id !== lineAId) {
				const newId = nextPointLetterId(draft2DRef.current.points)
				createConstrained2DPoint(
					{
						_tag: "perpendicular_foot",
						pointId: sourcePointId,
						lineAId,
						lineBId: hitPoint.id
					},
					[{ from: sourcePointId, to: newId }]
				)
			}
			return
		}

		if (tool2D === "intersection") {
			if (pendingVertexIds.length === 0) {
				if (hitPoint !== undefined) {
					setPendingVertexIds([hitPoint.id])
				} else if (hitSeg !== undefined) {
					setPendingVertexIds([hitSeg.from, hitSeg.to])
				}
				return
			}
			if (pendingVertexIds.length === 1) {
				const a1 = pendingVertexIds[0]
				if (a1 !== undefined && hitPoint !== undefined && hitPoint.id !== a1) {
					setPendingVertexIds([a1, hitPoint.id])
				}
				return
			}
			if (pendingVertexIds.length === 2) {
				const [a1, a2] = pendingVertexIds
				if (a1 !== undefined && a2 !== undefined) {
					if (hitSeg !== undefined) {
						createConstrained2DPoint({
							_tag: "intersection_ll",
							a1Id: a1,
							a2Id: a2,
							b1Id: hitSeg.from,
							b2Id: hitSeg.to
						})
						return
					}
					if (hitPoint !== undefined) {
						setPendingVertexIds([a1, a2, hitPoint.id])
					}
				}
				return
			}
			if (pendingVertexIds.length === 3) {
				const [a1, a2, b1] = pendingVertexIds
				if (
					a1 !== undefined &&
					a2 !== undefined &&
					b1 !== undefined &&
					hitPoint !== undefined &&
					hitPoint.id !== b1
				) {
					createConstrained2DPoint({
						_tag: "intersection_ll",
						a1Id: a1,
						a2Id: a2,
						b1Id: b1,
						b2Id: hitPoint.id
					})
				}
			}
			return
		}

		if (hitPoint === undefined) {
			return
		}

		if (tool2D === "segment") {
			const firstId = pendingVertexIds[0]
			if (firstId === undefined) {
				setPendingVertexIds([hitPoint.id])
				setSelectedItem({ kind: "point", id: hitPoint.id })
				return
			}
			if (firstId !== hitPoint.id) {
				const segId = nextUniqueElementId(
					"s",
					draft2D.segments.map((s) => s.id)
				)
				commit2D((prev) => ({
					...prev,
					segments: [
						...prev.segments,
						{ id: segId, from: firstId, to: hitPoint.id, style: "solid" }
					]
				}))
				setSelectedItem({ kind: "segment", id: segId })
				setPendingVertexIds([])
			}
			return
		}

		if (tool2D === "circle") {
			const centerId = pendingVertexIds[0]
			if (centerId === undefined) {
				setPendingVertexIds([hitPoint.id])
				setSelectedItem({ kind: "point", id: hitPoint.id })
				return
			}
			if (centerId !== hitPoint.id) {
				const circleId = nextUniqueElementId(
					"c",
					(draft2D.circles ?? []).map((c) => c.id)
				)
				commit2D((prev) => ({
					...prev,
					circles: [
						...(prev.circles ?? []),
						{
							id: circleId,
							centerId,
							throughPointId: hitPoint.id,
							style: "solid"
						}
					]
				}))
				setSelectedItem({ kind: "circle", id: circleId })
				setPendingVertexIds([])
			}
			return
		}

		if (tool2D === "right_angle" || tool2D === "angle_arc") {
			if (pendingVertexIds.length === 0) {
				setPendingVertexIds([hitPoint.id])
				return
			}
			if (pendingVertexIds.length === 1) {
				const firstId = pendingVertexIds[0]
				if (firstId !== undefined && firstId !== hitPoint.id) {
					setPendingVertexIds([firstId, hitPoint.id])
				}
				return
			}
			const fromId = pendingVertexIds[0]
			const vertexId = pendingVertexIds[1]
			if (
				fromId !== undefined &&
				vertexId !== undefined &&
				hitPoint.id !== vertexId &&
				hitPoint.id !== fromId
			) {
				const angleId = nextUniqueElementId(
					"ang",
					(draft2D.angles ?? []).map((a) => a.id)
				)
				const kind: MathGeometryAngle["kind"] = tool2D === "right_angle" ? "right" : "arc"
				commit2D((prev) => ({
					...prev,
					angles: [
						...(prev.angles ?? []),
						{ id: angleId, fromId, vertexId, toId: hitPoint.id, kind }
					]
				}))
				setSelectedItem({ kind: "angle", id: angleId })
				setPendingVertexIds([])
			}
			return
		}

		if (tool2D === "polygon") {
			if (pendingVertexIds.length === 0) {
				setPendingVertexIds([hitPoint.id])
				return
			}
			if (pendingVertexIds.length >= 3 && hitPoint.id === pendingVertexIds[0]) {
				const polyId = nextUniqueElementId(
					"poly",
					(draft2D.polygons ?? []).map((p) => p.id)
				)
				const vertexIds = [...pendingVertexIds]
				commit2D((prev) => ({
					...prev,
					polygons: [...(prev.polygons ?? []), { id: polyId, vertexIds, fill: "primary" }]
				}))
				setSelectedItem({ kind: "polygon", id: polyId })
				setPendingVertexIds([])
				return
			}
			if (!pendingVertexIds.includes(hitPoint.id)) {
				setPendingVertexIds([...pendingVertexIds, hitPoint.id])
			}
		}
	}

	const handle2DPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
		if (svg2DRef.current === null) {
			return
		}
		const pan = pan2DRef.current
		if (pan !== null) {
			const dx = event.clientX - pan.startClientX
			const dy = event.clientY - pan.startClientY
			if (!pan.moved && Math.hypot(dx, dy) <= 3) {
				return
			}
			if (!pan.moved) {
				pan.moved = true
				setIsPanning2D(true)
			}
			const nextPanX = Math.round((pan.startPanX + dx / pan.scale) * 10) / 10
			const nextPanY = Math.round((pan.startPanY + dy / pan.scale) * 10) / 10
			const nextViewport: Viewport2DState = {
				...viewport2DRef.current,
				panX: nextPanX,
				panY: nextPanY
			}
			viewport2DRef.current = nextViewport
			setViewport2D(nextViewport)
			return
		}

		const curVb = compute2DViewBox(viewport2DRef.current)
		const coords = clientToSvgPoint(
			svg2DRef.current,
			event.clientX,
			event.clientY,
			curVb.width,
			curVb.height,
			curVb.x,
			curVb.y
		)
		const drag = drag2DRef.current
		if (drag === null) {
			if (tool2D !== "select") {
				const needsHoverCoord =
					pendingVertexIdsRef.current.length === 1 &&
					(tool2D === "segment" || tool2D === "circle")
				if (needsHoverCoord) {
					setHoverCoord2D(coords)
				} else if (hoverCoord2DRef.current !== null) {
					setHoverCoord2D(null)
				}
				const candidate = snapGeometry2DCandidate(
					draft2DRef.current,
					coords.x,
					coords.y,
					undefined,
					solved2DMap ?? undefined
				)
				const nextSnap =
					tool2D === "point" ? candidate : candidate.kind === "point" ? candidate : null
				if (!isSameSnapCandidate(snapPreview2DRef.current, nextSnap)) {
					snapPreview2DRef.current = nextSnap
					setSnapPreview2D(nextSnap)
				}
			} else {
				if (snapPreview2DRef.current !== null) {
					snapPreview2DRef.current = null
					setSnapPreview2D(null)
				}
				if (hoverCoord2DRef.current !== null) {
					hoverCoord2DRef.current = null
					setHoverCoord2D(null)
				}
			}
			return
		}

		const snapStep = draft2DRef.current.showGrid === true ? GRID_STEP_PX : 0
		if (!drag.pushedUndo) {
			drag.pushedUndo = true
			setUndoStack2D((stack) => pushHistory(stack, drag.snapshotBeforeDrag))
		}
		setDraft2D((prev) => {
			const next = resolveGeometry2DPointDrag(prev, drag.pointId, coords.x, coords.y, snapStep)
			draft2DRef.current = next
			return next
		})
	}

	const handle2DPointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
		const endedDrag = drag2DRef.current
		drag2DRef.current = null
		const pan = pan2DRef.current
		pan2DRef.current = null
		setIsPanning2D(false)
		if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId)
		}
		if (endedDrag !== null && endedDrag.pushedUndo) {
			syncDslFromSpec(draft2DRef.current)
		}
		if (pan !== null && !pan.moved && tool2D === "select") {
			setSelectedItem(
				pan.hitPolygonId !== undefined ? { kind: "polygon", id: pan.hitPolygonId } : null
			)
		}
	}

	const insertRatioVertex3D = (aId: string, bId: string, preferredStyle?: Math3DEdge["style"]) => {
		const newId = nextPointLetterId(draft3DRef.current.vertices)
		commit3D((prev) => {
			const newVertex: Math3DVertex = {
				id: newId,
				position: [0, 0, 0],
				labelLatex: newId,
				constraint: { _tag: "ratio", aId, bId, t: 0.5 }
			}
			const solved = solveMath3DVertices({
				...prev,
				vertices: [...prev.vertices, newVertex]
			})
			const edgeStyle = preferredStyle ?? "auto"
			const nextEdges = [...prev.edges]
			const hasEdge = (u: string, v: string) =>
				nextEdges.some((e) => (e.from === u && e.to === v) || (e.from === v && e.to === u))
			if (!hasEdge(aId, newId)) {
				nextEdges.push({ from: aId, to: newId, style: edgeStyle })
			}
			if (!hasEdge(newId, bId)) {
				nextEdges.push({ from: newId, to: bId, style: edgeStyle })
			}
			return {
				...prev,
				vertices: solved,
				edges: nextEdges
			}
		})
		setSelectedItem({ kind: "vertex3d", id: newId })
		setPendingVertexIds([])
	}

	const handle3DPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
		if (
			event.button !== 0 ||
			svg3DRef.current === null ||
			projection3D === null ||
			projectedVertex3DMap === null
		) {
			return
		}
		const coords = clientToSvgPoint(
			svg3DRef.current,
			event.clientX,
			event.clientY,
			VIEW_3D_WIDTH,
			VIEW_3D_HEIGHT
		)
		const hitVertex = findNearestByCoord(projection3D.vertices2D, coords.x, coords.y)
		const hitEdge =
			hitVertex === undefined
				? findNearestEdge3D(draft3D.edges, projectedVertex3DMap, coords.x, coords.y)
				: undefined

		if (tool3D === "orbit") {
			drag3DRef.current = {
				startClientX: event.clientX,
				startClientY: event.clientY,
				startAzimuth: draft3D.cameraAzimuthDeg,
				startElevation: draft3D.cameraElevationDeg,
				snapshotBeforeDrag: draft3D,
				hitVertexId: hitVertex?.id,
				moved: false
			}
			event.currentTarget.setPointerCapture?.(event.pointerId)
			return
		}

		if (tool3D === "ratio_point") {
			if (hitVertex !== undefined) {
				const firstId = pendingVertexIds[0]
				if (firstId === undefined) {
					setPendingVertexIds([hitVertex.id])
					setSelectedItem({ kind: "vertex3d", id: hitVertex.id })
					return
				}
				if (firstId !== hitVertex.id) {
					insertRatioVertex3D(firstId, hitVertex.id)
				}
				return
			}
			if (hitEdge !== undefined && pendingVertexIds.length === 0) {
				insertRatioVertex3D(hitEdge.from, hitEdge.to, hitEdge.style)
			}
			return
		}

		if (hitVertex === undefined) {
			return
		}

		if (tool3D === "edge") {
			const firstId = pendingVertexIds[0]
			if (firstId === undefined) {
				setPendingVertexIds([hitVertex.id])
				setSelectedItem({ kind: "vertex3d", id: hitVertex.id })
				return
			}
			if (firstId !== hitVertex.id) {
				const existingIdx = draft3D.edges.findIndex(
					(edge) =>
						(edge.from === firstId && edge.to === hitVertex.id) ||
						(edge.from === hitVertex.id && edge.to === firstId)
				)
				if (existingIdx >= 0) {
					commit3D((prev) => ({
						...prev,
						edges: prev.edges.map((edge, idx) =>
							idx === existingIdx ? { ...edge, style: cycleEdgeStyle(edge.style) } : edge
						)
					}))
					setSelectedItem({ kind: "edge3d", index: existingIdx })
				} else {
					const nextIndex = draft3D.edges.length
					commit3D((prev) => ({
						...prev,
						edges: [...prev.edges, { from: firstId, to: hitVertex.id, style: "solid" }]
					}))
					setSelectedItem({ kind: "edge3d", index: nextIndex })
				}
				setPendingVertexIds([])
			}
			return
		}

		if (tool3D === "height") {
			const apexId = pendingVertexIds[0]
			if (apexId === undefined) {
				setPendingVertexIds([hitVertex.id])
				setSelectedItem({ kind: "vertex3d", id: hitVertex.id })
				return
			}
			if (apexId !== hitVertex.id) {
				const currentHeights = draft3D.heights ?? []
				const existingIdx = currentHeights.findIndex(
					(h) => h.apexId === apexId && h.footId === hitVertex.id
				)
				if (existingIdx >= 0) {
					setSelectedItem({ kind: "height3d", index: existingIdx })
				} else {
					const nextIndex = currentHeights.length
					commit3D((prev) => ({
						...prev,
						heights: [...(prev.heights ?? []), { apexId, footId: hitVertex.id, label: "h" }]
					}))
					setSelectedItem({ kind: "height3d", index: nextIndex })
				}
				setPendingVertexIds([])
			}
			return
		}

		if (tool3D === "cross_section") {
			if (pendingVertexIds.length >= 3 && hitVertex.id === pendingVertexIds[0]) {
				const vertexIds = [...pendingVertexIds]
				commit3D((prev) => ({
					...prev,
					crossSection: vertexIds
				}))
				setPendingVertexIds([])
				return
			}
			if (!pendingVertexIds.includes(hitVertex.id)) {
				const nextPending = [...pendingVertexIds, hitVertex.id]
				setPendingVertexIds(nextPending)
				if (nextPending.length >= 3) {
					commit3D((prev) => ({
						...prev,
						crossSection: nextPending
					}))
				}
			}
		}
	}

	const handle3DPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
		const drag = drag3DRef.current
		if (drag === null) {
			return
		}
		const dx = event.clientX - drag.startClientX
		const dy = event.clientY - drag.startClientY
		if (!drag.moved && Math.hypot(dx, dy) <= 3) {
			return
		}
		if (!drag.moved) {
			drag.moved = true
			setUndoStack3D((stack) => pushHistory(stack, drag.snapshotBeforeDrag))
		}
		const nextAzimuth = normalizeAzimuthDeg(drag.startAzimuth + dx * 0.65)
		const nextElevation = clamp(Math.round(drag.startElevation - dy * 0.45), -60, 75)
		setDraft3D((prev) => {
			const next = {
				...prev,
				cameraAzimuthDeg: nextAzimuth,
				cameraElevationDeg: nextElevation
			}
			draft3DRef.current = next
			return next
		})
	}

	const handle3DPointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
		const drag = drag3DRef.current
		drag3DRef.current = null
		if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId)
		}
		if (drag !== null && drag.moved) {
			syncDslFromSpec(draft3DRef.current)
		} else if (drag !== null && !drag.moved) {
			if (drag.hitVertexId !== undefined) {
				setSelectedItem({ kind: "vertex3d", id: drag.hitVertexId })
			} else {
				setSelectedItem(null)
			}
		}
	}

	const deleteItem = (item: SelectedItem) => {
		if (activeMode === "math-geometry") {
			switch (item.kind) {
				case "point":
					commit2D((prev) => remove2DPointFromSpec(prev, item.id))
					break
				case "segment":
					commit2D((prev) => ({
						...prev,
						segments: prev.segments.filter((seg) => seg.id !== item.id)
					}))
					break
				case "circle":
					commit2D((prev) => ({
						...prev,
						circles: (prev.circles ?? []).filter((c) => c.id !== item.id)
					}))
					break
				case "angle":
					commit2D((prev) => ({
						...prev,
						angles: (prev.angles ?? []).filter((a) => a.id !== item.id)
					}))
					break
				case "polygon":
					commit2D((prev) => ({
						...prev,
						polygons: (prev.polygons ?? []).filter((p) => p.id !== item.id)
					}))
					break
			}
		} else {
			switch (item.kind) {
				case "vertex3d":
					commit3D((prev) => remove3DVertexFromSpec(prev, item.id))
					break
				case "edge3d":
					commit3D((prev) => ({
						...prev,
						edges: prev.edges.filter((_, idx) => idx !== item.index)
					}))
					break
				case "height3d":
					commit3D((prev) => ({
						...prev,
						heights: (prev.heights ?? []).filter((_, idx) => idx !== item.index)
					}))
					break
			}
		}
		if (
			selectedItem !== null &&
			selectedItem.kind === item.kind &&
			("id" in selectedItem && "id" in item
				? selectedItem.id === item.id
				: "index" in selectedItem && "index" in item
					? selectedItem.index === item.index
					: false)
		) {
			setSelectedItem(null)
		}
	}

	const handleDeleteSelected = () => {
		if (selectedItem === null) {
			return
		}
		deleteItem(selectedItem)
		setSelectedItem(null)
	}

	const handleUnlockSelectedConstraint = () => {
		if (selectedItem === null) {
			return
		}
		if (activeMode === "math-geometry" && selectedItem.kind === "point") {
			const targetId = selectedItem.id
			const pos = solved2DMap?.get(targetId)
			commit2D((prev) => ({
				...prev,
				points: prev.points.map((pt): MathGeometryPoint => {
					if (pt.id !== targetId || pt.constraint === undefined) {
						return pt
					}
					const { constraint: _removed, ...rest } = pt
					return pos !== undefined
						? { ...rest, x: Math.round(pos.x * 10) / 10, y: Math.round(pos.y * 10) / 10 }
						: rest
				})
			}))
			return
		}
		if (activeMode === "math-3d" && selectedItem.kind === "vertex3d") {
			const targetId = selectedItem.id
			commit3D((prev) => {
				const solved = new Map(solveMath3DVertices(prev).map((v) => [v.id, v.position]))
				return {
					...prev,
					vertices: prev.vertices.map((v): Math3DVertex => {
						if (v.id !== targetId || v.constraint === undefined) {
							return v
						}
						const { constraint: _removed, ...rest } = v
						return { ...rest, position: solved.get(targetId) ?? v.position }
					})
				}
			})
		}
	}

	const handleReset3DCamera = () => {
		const defaults = makeMath3DPreset(preset3DKey)
		commit3D((prev) => ({
			...prev,
			cameraAzimuthDeg: defaults.cameraAzimuthDeg,
			cameraElevationDeg: defaults.cameraElevationDeg
		}))
	}

	const handleApply = () => {
		if (circuitPreviewSpec !== null && onApplyRawFence !== undefined) {
			onApplyRawFence("physics-diagram", dslText.trim())
			onOpenChange(false)
			return
		}
		if (tikz3DPlotPreviewSpec !== null && onApplyRawFence !== undefined) {
			onApplyRawFence("tikz-3dplot", dslText.trim())
			onOpenChange(false)
			return
		}
		if (chemPreviewLayout !== null && onApplyRawFence !== undefined) {
			onApplyRawFence("chem-2d", dslText.trim())
			onOpenChange(false)
			return
		}
		const activeSpec: GeometryBlockSpec = activeMode === "math-geometry" ? draft2D : draft3D
		onApply(activeSpec)
		onOpenChange(false)
	}

	const canUndo = activeMode === "math-geometry" ? undoStack2D.length > 0 : undoStack3D.length > 0

	const selected2DPoint =
		activeMode === "math-geometry" && selectedItem?.kind === "point"
			? draft2D.points.find((pt) => pt.id === selectedItem.id)
			: undefined
	const selected2DSegment =
		activeMode === "math-geometry" && selectedItem?.kind === "segment"
			? draft2D.segments.find((seg) => seg.id === selectedItem.id)
			: undefined
	const selected2DCircle =
		activeMode === "math-geometry" && selectedItem?.kind === "circle"
			? (draft2D.circles ?? []).find((c) => c.id === selectedItem.id)
			: undefined
	const selected2DAngle =
		activeMode === "math-geometry" && selectedItem?.kind === "angle"
			? (draft2D.angles ?? []).find((a) => a.id === selectedItem.id)
			: undefined
	const selected2DPolygon =
		activeMode === "math-geometry" && selectedItem?.kind === "polygon"
			? (draft2D.polygons ?? []).find((p) => p.id === selectedItem.id)
			: undefined
	const selected3DVertex =
		activeMode === "math-3d" && selectedItem?.kind === "vertex3d"
			? draft3D.vertices.find((v) => v.id === selectedItem.id)
			: undefined
	const selected3DEdge =
		activeMode === "math-3d" && selectedItem?.kind === "edge3d"
			? draft3D.edges[selectedItem.index]
			: undefined
	const selected3DHeight =
		activeMode === "math-3d" && selectedItem?.kind === "height3d"
			? draft3D.heights?.[selectedItem.index]
			: undefined

	const hasActiveSelection =
		selected2DPoint !== undefined ||
		selected2DSegment !== undefined ||
		selected2DCircle !== undefined ||
		selected2DAngle !== undefined ||
		selected2DPolygon !== undefined ||
		selected3DVertex !== undefined ||
		selected3DEdge !== undefined ||
		selected3DHeight !== undefined

	const selectedObjectChip =
		selected2DPoint !== undefined
			? formatSvgLatexLabel(selected2DPoint.label ?? selected2DPoint.id)
			: selected2DSegment !== undefined
				? `${selected2DSegment.from}${selected2DSegment.to}`
				: selected2DCircle !== undefined
					? `(${selected2DCircle.centerId})`
					: selected2DAngle !== undefined
						? `∠${selected2DAngle.fromId}${selected2DAngle.vertexId}${selected2DAngle.toId}`
						: selected2DPolygon !== undefined
							? selected2DPolygon.vertexIds.join("")
							: selected3DVertex !== undefined
								? formatSvgLatexLabel(selected3DVertex.labelLatex)
								: selected3DEdge !== undefined
									? `${selected3DEdge.from}${selected3DEdge.to}`
									: selected3DHeight !== undefined
										? `${selected3DHeight.apexId}${selected3DHeight.footId}`
										: null

	const primarySolid = draft3D.curvedSolids?.[0]
	const primarySolidDims =
		primarySolid !== undefined ? readSolidDimensions(primarySolid) : undefined

	const currentHint =
		activeMode === "math-geometry" ? getToolHint2D(tool2D, copy) : getToolHint3D(tool3D, copy)

	const currentPresetLabel =
		activeMode === "math-geometry" ? copy.presets2d[preset2DKey] : copy.presets3d[preset3DKey]

	const angleKindLabels: Readonly<Record<MathGeometryAngle["kind"], string>> = {
		arc: copy.angleKindArc,
		"double-arc": copy.angleKindDoubleArc,
		right: copy.angleKindRight
	}

	const selected2DPointRatio = get2DRatioValue(selected2DPoint?.constraint)
	const selected3DVertexRatio = get3DRatioValue(selected3DVertex?.constraint)

	const has2DObjects =
		draft2D.points.length > 0 ||
		draft2D.segments.length > 0 ||
		(draft2D.circles ?? []).length > 0 ||
		(draft2D.polygons ?? []).length > 0 ||
		(draft2D.angles ?? []).length > 0

	const has3DObjects =
		draft3D.vertices.length > 0 ||
		draft3D.edges.length > 0 ||
		(draft3D.curvedSolids ?? []).length > 0 ||
		(draft3D.heights ?? []).length > 0 ||
		(draft3D.crossSection ?? []).length >= 3

	const codeLineCount = Math.max(1, dslText.split(/\r?\n/).length)
	const errorLineSet = new Set(dslErrors.map((err) => err.line))

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Content
				container={container}
				showCloseButton={false}
				data-slot="geometry-builder-dialog"
				className="w-[calc(100vw-2rem)] max-w-5xl p-4 sm:p-5 focus:outline-none focus-visible:ring-0"
			>
				<Dialog.Header>
					<div className="flex items-start justify-between gap-3">
						<div className="space-y-0.5">
							<Dialog.Title>{copy.dialogTitle}</Dialog.Title>
							<Dialog.Description>{copy.dialogDescription}</Dialog.Description>
						</div>
						<Dialog.Close
							render={
								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label={copy.closeLabel}
									data-slot="geometry-builder-close"
									className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
								>
									<X className="size-4" aria-hidden="true" />
								</Button>
							}
						/>
					</div>
				</Dialog.Header>

				<div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
					<div className="flex flex-wrap items-center gap-2">
						<ButtonGroup aria-label={copy.modeToggleAria} data-control-id="geometry-mode-toggle">
							<Button
								type="button"
								size="sm"
								variant="outline"
								aria-pressed={activeMode === "math-geometry"}
								data-item-id="geometry-mode-2d"
								onClick={() => handleModeChange("math-geometry")}
								className={cn(
									"h-8 px-2.5 text-xs",
									activeMode === "math-geometry" &&
										"z-10 border-primary-border bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover hover:not-disabled:text-primary-foreground"
								)}
							>
								{copy.mode2dLabel}
							</Button>
							<Button
								type="button"
								size="sm"
								variant="outline"
								aria-pressed={activeMode === "math-3d"}
								data-item-id="geometry-mode-3d"
								onClick={() => handleModeChange("math-3d")}
								className={cn(
									"h-8 px-2.5 text-xs",
									activeMode === "math-3d" &&
										"z-10 border-primary-border bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover hover:not-disabled:text-primary-foreground"
								)}
							>
								{copy.mode3dLabel}
							</Button>
						</ButtonGroup>

						{activeMode === "math-geometry" ? (
							<Select.Root
								key="preset-select-2d"
								value={preset2DKey}
								onValueChange={(next) => {
									const parsed = next !== null ? parsePreset2DKey(next) : undefined
									if (parsed !== undefined) {
										handleSelectPreset2D(parsed)
									}
								}}
							>
								<Select.Trigger
									variant="outline"
									aria-label={copy.presetLabel}
									data-slot="geometry-preset-select"
									className="h-8 w-auto min-w-44 max-w-64 px-2.5 py-1 text-xs"
								>
									<Select.Value>{currentPresetLabel}</Select.Value>
									<Select.Icon />
								</Select.Trigger>
								<Select.Portal container={container}>
									<Select.Positioner>
										<Select.Popup className="elevate">
											<Select.List>
												{PRESET_2D_KEYS.map((key) => (
													<Select.Item key={key} value={key}>
														<Select.ItemText>{copy.presets2d[key]}</Select.ItemText>
														<Select.ItemIndicator />
													</Select.Item>
												))}
											</Select.List>
										</Select.Popup>
									</Select.Positioner>
								</Select.Portal>
							</Select.Root>
						) : (
							<Select.Root
								key="preset-select-3d"
								value={preset3DKey}
								onValueChange={(next) => {
									const parsed = next !== null ? parsePreset3DKey(next) : undefined
									if (parsed !== undefined) {
										handleSelectPreset3D(parsed)
									}
								}}
							>
								<Select.Trigger
									variant="outline"
									aria-label={copy.presetLabel}
									data-slot="geometry-preset-select"
									className="h-8 w-auto min-w-44 max-w-64 px-2.5 py-1 text-xs"
								>
									<Select.Value>{currentPresetLabel}</Select.Value>
									<Select.Icon />
								</Select.Trigger>
								<Select.Portal container={container}>
									<Select.Positioner>
										<Select.Popup className="elevate">
											<Select.List>
												{PRESET_3D_KEYS.map((key) => (
													<Select.Item key={key} value={key}>
														<Select.ItemText>{copy.presets3d[key]}</Select.ItemText>
														<Select.ItemIndicator />
													</Select.Item>
												))}
											</Select.List>
										</Select.Popup>
									</Select.Positioner>
								</Select.Portal>
							</Select.Root>
						)}
					</div>

					<div className="flex flex-wrap items-center gap-1.5">
						{activeMode === "math-geometry" ? (
							<div className="inline-flex h-8 items-center gap-1.5 rounded px-2 transition-colors hover:bg-muted/60">
								<Checkbox
									id={showGridId}
									aria-label={copy.showGridLabel}
									checked={draft2D.showGrid ?? false}
									onCheckedChange={(checked) => {
										commit2D((prev) => ({
											...prev,
											showGrid: checked === true
										}))
									}}
								/>
								<Label
									htmlFor={showGridId}
									className="cursor-pointer text-xs font-medium text-muted-foreground"
								>
									{copy.showGridLabel}
								</Label>
							</div>
						) : (
							<div className="inline-flex h-8 items-center gap-1.5 rounded px-2 transition-colors hover:bg-muted/60">
								<Checkbox
									id={interactiveRotId}
									aria-label={copy.interactiveRotationLabel}
									checked={draft3D.interactiveRotation ?? false}
									onCheckedChange={(checked) => {
										commit3D((prev) => ({
											...prev,
											interactiveRotation: checked === true
										}))
									}}
								/>
								<Label
									htmlFor={interactiveRotId}
									className="cursor-pointer text-xs font-medium text-muted-foreground"
								>
									{copy.interactiveRotationLabel}
								</Label>
							</div>
						)}

						<Button
							type="button"
							variant="ghost"
							size="sm"
							disabled={!canUndo}
							onClick={handleUndo}
							data-slot="geometry-undo-button"
							className="h-8 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground disabled:opacity-40"
						>
							<Undo2 className="size-3.5" aria-hidden="true" />
							<span>{copy.undoLabel}</span>
						</Button>

						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={handleResetPreset}
							data-slot="geometry-reset-preset-button"
							className="h-8 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
						>
							<RotateCcw className="size-3.5" aria-hidden="true" />
							<span>{copy.resetPresetLabel}</span>
						</Button>

						<span aria-hidden="true" className="mx-0.5 hidden h-4 w-px bg-border sm:inline-block" />

						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={handleCopyTikz}
							data-slot="geometry-copy-tikz-button"
							className="h-8 gap-1.5 px-2.5 text-xs"
						>
							{copiedTikz ? (
								<Check className="size-3.5 text-success-border" aria-hidden="true" />
							) : (
								<Copy className="size-3.5" aria-hidden="true" />
							)}
							<span>{copiedTikz ? copy.copiedTikzLabel : copy.copyTikzLabel}</span>
						</Button>
					</div>
				</div>

				<div className="mt-2.5 flex flex-col gap-1">
					<InputGroup className="h-9 border border-border bg-background shadow-none focus-within:border-primary-border focus-within:shadow-none focus-within:ring-2 focus-within:ring-ring/30">
						<InputGroup.Input
							data-slot="geometry-ai-prompt-input"
							aria-label={copy.aiPromptPlaceholder}
							placeholder={copy.aiPromptPlaceholder}
							value={aiPrompt}
							onChange={(event) => {
								setAiPrompt(event.target.value)
								if (aiError !== null) {
									setAiError(null)
								}
							}}
							onKeyDown={(event) => {
								if (event.key === "Enter") {
									event.preventDefault()
									handleGenerateAi()
								}
							}}
							className="px-3 py-1.5 text-xs"
						/>
						<InputGroup.Button
							disabled={isAiGenerating || aiPrompt.trim().length === 0}
							onClick={handleGenerateAi}
							data-slot="geometry-ai-generate-btn"
							className="gap-1.5 bg-primary/8 px-3 text-xs font-medium text-accent-ink transition-[transform,color,background-color] duration-150 ease-[var(--ease-out)] hover:not-disabled:bg-primary/14 active:not-disabled:scale-[0.98] disabled:bg-muted/30 disabled:text-muted-foreground motion-reduce:transition-none"
						>
							<Sparkles className="size-3.5" aria-hidden="true" />
							<span>{isAiGenerating ? copy.aiGeneratingLabel : copy.aiGenerateLabel}</span>
						</InputGroup.Button>
					</InputGroup>
					{aiError !== null && (
						<p data-slot="geometry-ai-error" className="text-xs text-destructive">
							{aiError}
						</p>
					)}
				</div>

				<div className="mt-3 flex flex-col gap-3 md:flex-row">
					<div
						data-slot="geometry-left-pane"
						className={cn(
							"relative flex h-72 w-full shrink-0 flex-col overflow-hidden rounded border border-border bg-muted/20 transition-[width] duration-200 ease-out md:h-auto",
							leftTab === "dsl" ? "md:w-[340px] lg:w-[380px]" : "md:w-72"
						)}
					>
						<div className="flex min-h-0 flex-1 flex-col md:absolute md:inset-0">
							<Tabs
								value={leftTab}
								onValueChange={(next) => {
									if (next === "objects" || next === "dsl") {
										leftTabRef.current = next
										setLeftTab(next)
										if (next === "dsl") {
											syncDslFromSpec(
												activeMode === "math-geometry" ? draft2DRef.current : draft3DRef.current
											)
										}
									}
								}}
								className="shrink-0"
							>
								<TabsList
									aria-label={`${copy.tabObjects} / ${copy.tabDsl}`}
									data-control-id="geometry-left-tab-toggle"
									className="bg-background/70"
								>
									<TabsTrigger
										value="objects"
										data-item-id="geometry-tab-objects"
										className="px-2.5 py-2 text-xs"
									>
										{copy.tabObjects}
									</TabsTrigger>
									<TabsTrigger
										value="dsl"
										data-item-id="geometry-tab-dsl"
										className="px-2.5 py-2 text-xs"
									>
										{copy.tabDsl}
									</TabsTrigger>
								</TabsList>
							</Tabs>

							{leftTab === "objects" ? (
								<ScrollArea data-slot="geometry-objects-scroll" className="min-h-0 flex-1">
									<div className="px-2 py-2 pr-2.5">
										{activeMode === "math-geometry" ? (
											!has2DObjects ? (
												<p className="py-6 text-center text-xs text-muted-foreground">
													{copy.objectsEmptyLabel}
												</p>
											) : (
												<div className="flex flex-col gap-3">
													{draft2D.points.length > 0 && (
														<div className="flex flex-col gap-1">
															<span className="px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
																{copy.sectionPointsLabel}
															</span>
															{draft2D.points.map((pt) => {
																const isSelected =
																	selectedItem?.kind === "point" && selectedItem.id === pt.id
																const badge =
																	pt.constraint !== undefined
																		? get2DConstraintBadge(pt.constraint, copy)
																		: null
																const displayLabel = formatSvgLatexLabel(pt.label ?? pt.id)
																return (
																	<div
																		key={pt.id}
																		className={cn(
																			"group flex items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition-colors",
																			isSelected
																				? "border-primary-border bg-primary/10 text-foreground"
																				: "border-transparent bg-background/80 hover:border-border"
																		)}
																	>
																		<button
																			type="button"
																			aria-label={`${copy.sectionPointsLabel} ${displayLabel}`}
																			onClick={() => setSelectedItem({ kind: "point", id: pt.id })}
																			className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
																		>
																			<span className="truncate font-semibold">{displayLabel}</span>
																			{badge !== null ? (
																				<Badge
																					variant="info"
																					title={badge.label}
																					className="px-1.5 py-0 text-[10px]"
																				>
																					{badge.glyph}
																				</Badge>
																			) : (
																				<span className="font-mono text-[10px] tabular-nums text-muted-foreground">
																					{Math.round(pt.x)},{Math.round(pt.y)}
																				</span>
																			)}
																		</button>
																		<button
																			type="button"
																			aria-label={`${copy.deleteSelectedLabel} ${displayLabel}`}
																			onClick={() => deleteItem({ kind: "point", id: pt.id })}
																			className={cn(
																				"inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-opacity hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
																				isSelected
																					? "opacity-100"
																					: "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
																			)}
																		>
																			<Trash2 className="size-3" aria-hidden="true" />
																		</button>
																	</div>
																)
															})}
														</div>
													)}

													{(draft2D.segments.length > 0 ||
														(draft2D.circles ?? []).length > 0 ||
														(draft2D.polygons ?? []).length > 0) && (
														<div className="flex flex-col gap-1">
															<span className="px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
																{copy.sectionShapesLabel}
															</span>
															{draft2D.segments.map((seg) => {
																const isSelected =
																	selectedItem?.kind === "segment" && selectedItem.id === seg.id
																const segTitle = `${seg.from}${seg.to}`
																return (
																	<div
																		key={seg.id}
																		className={cn(
																			"group flex items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition-colors",
																			isSelected
																				? "border-primary-border bg-primary/10 text-foreground"
																				: "border-transparent bg-background/80 hover:border-border"
																		)}
																	>
																		<button
																			type="button"
																			aria-label={`${copy.tools2d.segment} ${segTitle}`}
																			onClick={() =>
																				setSelectedItem({ kind: "segment", id: seg.id })
																			}
																			className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
																		>
																			<span className="truncate font-mono">{segTitle}</span>
																			<span className="text-[10px] text-muted-foreground">
																				{seg.style === "dashed"
																					? copy.styleDashedLabel
																					: copy.styleSolidLabel}
																			</span>
																		</button>
																		<button
																			type="button"
																			aria-label={`${copy.deleteSelectedLabel} ${segTitle}`}
																			onClick={() => deleteItem({ kind: "segment", id: seg.id })}
																			className={cn(
																				"inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-opacity hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
																				isSelected
																					? "opacity-100"
																					: "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
																			)}
																		>
																			<Trash2 className="size-3" aria-hidden="true" />
																		</button>
																	</div>
																)
															})}
															{(draft2D.circles ?? []).map((circle) => {
																const isSelected =
																	selectedItem?.kind === "circle" && selectedItem.id === circle.id
																const title = `(${circle.centerId})`
																return (
																	<div
																		key={circle.id}
																		className={cn(
																			"group flex items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition-colors",
																			isSelected
																				? "border-primary-border bg-primary/10 text-foreground"
																				: "border-transparent bg-background/80 hover:border-border"
																		)}
																	>
																		<button
																			type="button"
																			aria-label={`${copy.tools2d.circle} ${title}`}
																			onClick={() =>
																				setSelectedItem({ kind: "circle", id: circle.id })
																			}
																			className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
																		>
																			<span className="truncate font-mono">{title}</span>
																			<span className="text-[10px] text-muted-foreground">○</span>
																		</button>
																		<button
																			type="button"
																			aria-label={`${copy.deleteSelectedLabel} ${title}`}
																			onClick={() => deleteItem({ kind: "circle", id: circle.id })}
																			className={cn(
																				"inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-opacity hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
																				isSelected
																					? "opacity-100"
																					: "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
																			)}
																		>
																			<Trash2 className="size-3" aria-hidden="true" />
																		</button>
																	</div>
																)
															})}
															{(draft2D.polygons ?? []).map((poly) => {
																const isSelected =
																	selectedItem?.kind === "polygon" && selectedItem.id === poly.id
																const polyTitle = poly.vertexIds.join("")
																return (
																	<div
																		key={poly.id}
																		className={cn(
																			"group flex items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition-colors",
																			isSelected
																				? "border-primary-border bg-primary/10 text-foreground"
																				: "border-transparent bg-background/80 hover:border-border"
																		)}
																	>
																		<button
																			type="button"
																			aria-label={`${copy.tools2d.polygon} ${polyTitle}`}
																			onClick={() =>
																				setSelectedItem({ kind: "polygon", id: poly.id })
																			}
																			className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
																		>
																			<span className="truncate font-mono">{polyTitle}</span>
																		</button>
																		<button
																			type="button"
																			aria-label={`${copy.deleteSelectedLabel} ${polyTitle}`}
																			onClick={() => deleteItem({ kind: "polygon", id: poly.id })}
																			className={cn(
																				"inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-opacity hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
																				isSelected
																					? "opacity-100"
																					: "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
																			)}
																		>
																			<Trash2 className="size-3" aria-hidden="true" />
																		</button>
																	</div>
																)
															})}
														</div>
													)}

													{(draft2D.angles ?? []).length > 0 && (
														<div className="flex flex-col gap-1">
															<span className="px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
																{copy.sectionAnglesLabel}
															</span>
															{(draft2D.angles ?? []).map((ang) => {
																const isSelected =
																	selectedItem?.kind === "angle" && selectedItem.id === ang.id
																const angleName = `∠${ang.fromId}${ang.vertexId}${ang.toId}`
																return (
																	<div
																		key={ang.id}
																		className={cn(
																			"group flex items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition-colors",
																			isSelected
																				? "border-primary-border bg-primary/10 text-foreground"
																				: "border-transparent bg-background/80 hover:border-border"
																		)}
																	>
																		<button
																			type="button"
																			aria-label={angleName}
																			onClick={() => setSelectedItem({ kind: "angle", id: ang.id })}
																			className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
																		>
																			<span className="truncate font-mono">{angleName}</span>
																			<span className="text-[10px] text-muted-foreground">
																				{angleKindLabels[ang.kind]}
																			</span>
																		</button>
																		<button
																			type="button"
																			aria-label={`${copy.deleteSelectedLabel} ${angleName}`}
																			onClick={() => deleteItem({ kind: "angle", id: ang.id })}
																			className={cn(
																				"inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-opacity hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
																				isSelected
																					? "opacity-100"
																					: "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
																			)}
																		>
																			<Trash2 className="size-3" aria-hidden="true" />
																		</button>
																	</div>
																)
															})}
														</div>
													)}
												</div>
											)
										) : !has3DObjects ? (
											<p className="py-6 text-center text-xs text-muted-foreground">
												{copy.objectsEmptyLabel}
											</p>
										) : (
											<div className="flex flex-col gap-3">
												{draft3D.vertices.length > 0 && (
													<div className="flex flex-col gap-1">
														<span className="px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
															{copy.sectionPointsLabel}
														</span>
														{draft3D.vertices.map((vertex) => {
															const isSelected =
																selectedItem?.kind === "vertex3d" && selectedItem.id === vertex.id
															const badge =
																vertex.constraint !== undefined
																	? get3DConstraintBadge(vertex.constraint, copy)
																	: null
															const displayLabel = formatSvgLatexLabel(vertex.labelLatex)
															return (
																<div
																	key={vertex.id}
																	className={cn(
																		"group flex items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition-colors",
																		isSelected
																			? "border-primary-border bg-primary/10 text-foreground"
																			: "border-transparent bg-background/80 hover:border-border"
																	)}
																>
																	<button
																		type="button"
																		aria-label={`${copy.sectionPointsLabel} ${displayLabel}`}
																		onClick={() =>
																			setSelectedItem({ kind: "vertex3d", id: vertex.id })
																		}
																		className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
																	>
																		<span className="truncate font-semibold">{displayLabel}</span>
																		{badge !== null ? (
																			<Badge
																				variant="info"
																				title={badge.label}
																				className="px-1.5 py-0 text-[10px]"
																			>
																				{badge.glyph}
																			</Badge>
																		) : (
																			<span className="font-mono text-[10px] tabular-nums text-muted-foreground">
																				(
																				{vertex.position
																					.map((n) => Math.round(n * 10) / 10)
																					.join(",")}
																				)
																			</span>
																		)}
																	</button>
																	<button
																		type="button"
																		aria-label={`${copy.deleteSelectedLabel} ${displayLabel}`}
																		onClick={() => deleteItem({ kind: "vertex3d", id: vertex.id })}
																		className={cn(
																			"inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-opacity hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
																			isSelected
																				? "opacity-100"
																				: "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
																		)}
																	>
																		<Trash2 className="size-3" aria-hidden="true" />
																	</button>
																</div>
															)
														})}
													</div>
												)}

												{(draft3D.edges.length > 0 ||
													(draft3D.crossSection ?? []).length >= 3 ||
													(draft3D.curvedSolids ?? []).length > 0) && (
													<div className="flex flex-col gap-1">
														<span className="px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
															{copy.sectionShapesLabel}
														</span>
														{draft3D.edges.map((edge, idx) => {
															const isSelected =
																selectedItem?.kind === "edge3d" && selectedItem.index === idx
															const edgeName = `${edge.from}${edge.to}`
															return (
																<div
																	key={`${edge.from}-${edge.to}-${idx}`}
																	className={cn(
																		"group flex items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition-colors",
																		isSelected
																			? "border-primary-border bg-primary/10 text-foreground"
																			: "border-transparent bg-background/80 hover:border-border"
																	)}
																>
																	<button
																		type="button"
																		aria-label={`${copy.tools3d.edge} ${edgeName}`}
																		onClick={() => setSelectedItem({ kind: "edge3d", index: idx })}
																		className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
																	>
																		<span className="truncate font-mono">{edgeName}</span>
																		<span className="text-[10px] text-muted-foreground">
																			{edge.style === "solid"
																				? copy.styleSolidLabel
																				: edge.style === "dashed"
																					? copy.styleDashedLabel
																					: copy.styleAutoLabel}
																		</span>
																	</button>
																	<button
																		type="button"
																		aria-label={`${copy.deleteSelectedLabel} ${edgeName}`}
																		onClick={() => deleteItem({ kind: "edge3d", index: idx })}
																		className={cn(
																			"inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-opacity hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
																			isSelected
																				? "opacity-100"
																				: "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
																		)}
																	>
																		<Trash2 className="size-3" aria-hidden="true" />
																	</button>
																</div>
															)
														})}
														{(draft3D.crossSection ?? []).length >= 3 && (
															<div className="group flex items-center justify-between gap-1 rounded-sm border border-primary-border/40 bg-primary/5 px-1.5 py-1 text-xs">
																<span className="truncate font-mono">
																	({draft3D.crossSection?.join("")})
																</span>
																<button
																	type="button"
																	aria-label={`${copy.deleteSelectedLabel} ${copy.tools3d.cross_section}`}
																	onClick={() => {
																		commit3D((prev) => {
																			const { crossSection: _removed, ...rest } = prev
																			return rest
																		})
																	}}
																	className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground opacity-60 transition-opacity hover:bg-destructive/15 hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
																>
																	<Trash2 className="size-3" aria-hidden="true" />
																</button>
															</div>
														)}
													</div>
												)}

												{(draft3D.heights ?? []).length > 0 && (
													<div className="flex flex-col gap-1">
														<span className="px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
															{copy.sectionAnglesLabel}
														</span>
														{(draft3D.heights ?? []).map((h, idx) => {
															const isSelected =
																selectedItem?.kind === "height3d" && selectedItem.index === idx
															const hName = `${h.apexId}${h.footId}`
															return (
																<div
																	key={`${h.apexId}-${h.footId}-${idx}`}
																	className={cn(
																		"group flex items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition-colors",
																		isSelected
																			? "border-primary-border bg-primary/10 text-foreground"
																			: "border-transparent bg-background/80 hover:border-border"
																	)}
																>
																	<button
																		type="button"
																		aria-label={`${copy.tools3d.height} ${hName}`}
																		onClick={() =>
																			setSelectedItem({ kind: "height3d", index: idx })
																		}
																		className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
																	>
																		<span className="truncate font-mono">{hName}</span>
																		{h.label !== undefined && (
																			<span className="text-[10px] text-muted-foreground">
																				{formatSvgLatexLabel(h.label)}
																			</span>
																		)}
																	</button>
																	<button
																		type="button"
																		aria-label={`${copy.deleteSelectedLabel} ${hName}`}
																		onClick={() => deleteItem({ kind: "height3d", index: idx })}
																		className={cn(
																			"inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-opacity hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
																			isSelected
																				? "opacity-100"
																				: "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
																		)}
																	>
																		<Trash2 className="size-3" aria-hidden="true" />
																	</button>
																</div>
															)
														})}
													</div>
												)}
											</div>
										)}
									</div>
								</ScrollArea>
							) : (
								<div className="flex min-h-0 flex-1 flex-col bg-background">
									<div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/70 bg-muted/30 px-2.5 py-1.5">
										<ButtonGroup aria-label={copy.tabDsl}>
											<Button
												type="button"
												size="xs"
												variant="outline"
												data-slot="geometry-code-format-dsl"
												aria-pressed={codeFormat === "dsl"}
												onClick={() => handleCodeFormatChange("dsl")}
												className={cn(
													"min-h-7 h-7 px-2.5 py-0.5 text-[11px] font-medium",
													codeFormat === "dsl" &&
														"z-10 border-primary-border bg-primary font-semibold text-primary-foreground hover:not-disabled:bg-primary hover:not-disabled:text-primary-foreground hover:not-disabled:gradient-hover-primary"
												)}
											>
												DSL
											</Button>
											<Button
												type="button"
												size="xs"
												variant="outline"
												data-slot="geometry-code-format-tikz"
												aria-pressed={codeFormat === "tikz"}
												onClick={() => handleCodeFormatChange("tikz")}
												className={cn(
													"min-h-7 h-7 px-2.5 py-0.5 text-[11px] font-medium",
													codeFormat === "tikz" &&
														"z-10 border-primary-border bg-primary font-semibold text-primary-foreground hover:not-disabled:bg-primary hover:not-disabled:text-primary-foreground hover:not-disabled:gradient-hover-primary"
												)}
											>
												TikZ
											</Button>
										</ButtonGroup>

										<div className="flex items-center gap-1.5">
											<span className="font-mono text-[10px] tabular-nums text-muted-foreground">
												{codeLineCount}L
											</span>
											<Button
												type="button"
												variant="ghost"
												size="icon"
												data-slot="geometry-code-copy-btn"
												aria-label={copiedCode ? copy.copiedTikzLabel : copy.copyTikzLabel}
												onClick={handleCopyCode}
												className="size-6 text-muted-foreground hover:text-foreground"
											>
												{copiedCode ? (
													<Check className="size-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
												) : (
													<Copy className="size-3" aria-hidden="true" />
												)}
											</Button>
										</div>
									</div>

									<div className="relative flex min-h-0 flex-1 overflow-hidden bg-background focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-border/40">
										<div
											ref={codeGutterRef}
											aria-hidden="true"
											data-slot="geometry-code-gutter"
											className="w-8 shrink-0 select-none overflow-hidden border-r border-border/50 bg-muted/25 py-2.5 text-right font-mono text-[11px] leading-[1.6] tabular-nums text-muted-foreground/65"
										>
											{globalThis.Array.from({ length: codeLineCount }, (_, idx) => {
												const lineNumber = idx + 1
												const isErrorLine = errorLineSet.has(lineNumber)
												return (
													<div
														key={lineNumber}
														data-error-line={isErrorLine ? "true" : undefined}
														className={cn(
															"pr-1.5",
															isErrorLine && "bg-destructive/15 font-semibold text-destructive"
														)}
													>
														{lineNumber}
													</div>
												)
											})}
										</div>

										<Textarea
											data-slot="geometry-dsl-textarea"
											aria-label={copy.tabDsl}
											variant="outline"
											readOnly={activeMode === "math-3d" && codeFormat === "tikz"}
											wrap="off"
											placeholder={copy.dslPlaceholder}
											value={dslText}
											onChange={handleDslTextChange}
											onScroll={(event) => {
												if (codeGutterRef.current !== null) {
													codeGutterRef.current.scrollTop = event.currentTarget.scrollTop
												}
											}}
											spellCheck={false}
											className="min-h-0 flex-1 resize-none overflow-x-auto whitespace-pre rounded-none border-0 bg-transparent px-2.5 py-2.5 font-mono text-[11.5px] leading-[1.6] text-foreground hover:not-disabled:border-0 focus:border-0 focus-visible:ring-0 read-only:bg-muted/15 read-only:text-muted-foreground"
										/>
									</div>

									{dslErrors.length === 0 ? (
										<div
											data-slot="geometry-dsl-status"
											className="flex shrink-0 items-center justify-between gap-2 border-t border-border/60 bg-muted/20 px-2.5 py-1.5 text-[11px]"
										>
											<span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
												<Check className="size-3" aria-hidden="true" />
												<span>{copy.dslValidStatus}</span>
											</span>
											{activeMode === "math-3d" && codeFormat === "tikz" ? (
												<Badge variant="outline" className="px-1.5 py-0 text-[10px]">
													3D → TikZ
												</Badge>
											) : null}
										</div>
									) : (
										<div
											data-slot="geometry-dsl-error"
											className="flex max-h-24 shrink-0 items-start gap-2 overflow-y-auto border-t border-destructive/25 bg-destructive/8 px-2.5 py-2 text-[11px] leading-snug text-destructive"
										>
											<AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
											<div className="min-w-0 break-words">
												<span className="font-semibold">
													{copy.dslErrorPrefix} {dslErrors[0]?.line ?? 1}:
												</span>{" "}
												{dslErrors[0]?.message}
											</div>
										</div>
									)}
								</div>
							)}
						</div>
					</div>

					<div className="flex min-w-0 flex-1 flex-col gap-2">
						{activeMode === "math-geometry" ? (
							<TooltipProvider delay={300}>
								<UiToolbar.Root
									aria-label={copy.tools2dAria}
									dataSlot="geometry-tools-2d"
									className="flex flex-wrap items-center gap-1 rounded border border-border bg-muted/35 p-1"
								>
									{(
										[
											{ id: "select", label: copy.tools2d.select, icon: MousePointer2 },
											{ id: "point", label: copy.tools2d.point, icon: CircleDot },
											{ id: "midpoint", label: copy.tools2d.midpoint, icon: Divide },
											{ id: "foot", label: copy.tools2d.foot, icon: ArrowDownToLine },
											{ id: "intersection", label: copy.tools2d.intersection, icon: Crosshair },
											{ id: "segment", label: copy.tools2d.segment, icon: Slash },
											{ id: "circle", label: copy.tools2d.circle, icon: CircleIcon },
											{ id: "right_angle", label: copy.tools2d.right_angle, icon: CornerDownRight },
											{ id: "angle_arc", label: copy.tools2d.angle_arc, icon: Compass },
											{ id: "polygon", label: copy.tools2d.polygon, icon: Hexagon }
										] as const
									).map((toolItem) => {
										const Icon = toolItem.icon
										const active = tool2D === toolItem.id
										return (
											<React.Fragment key={toolItem.id}>
												<Tooltip>
													<TooltipTrigger
														render={
															<UiToolbar.Button
																dataSlot={`geometry-tool-2d-${toolItem.id}`}
																aria-label={toolItem.label}
																aria-pressed={active}
																onClick={() => handleSelectTool2D(toolItem.id)}
																className={cn(
																	"inline-flex size-7 shrink-0 items-center justify-center rounded-sm border text-xs font-medium transition-[transform,color,background-color,border-color] duration-150 ease-[var(--ease-out)] active:scale-[0.95] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
																	active
																		? "border-primary-border bg-primary text-primary-foreground"
																		: "border-transparent bg-transparent text-muted-foreground hover:border-border/80 hover:bg-background hover:text-foreground"
																)}
															>
																<Icon className="size-3.5 shrink-0" aria-hidden="true" />
															</UiToolbar.Button>
														}
													/>
													<TooltipContent
														container={container}
														side="top"
														sideOffset={6}
														className="px-2 py-1 text-xs"
													>
														{toolItem.label}
													</TooltipContent>
												</Tooltip>
												{(toolItem.id === "select" || toolItem.id === "intersection") && (
													<span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border/80" />
												)}
											</React.Fragment>
										)
									})}
									<span
										data-slot="geometry-active-tool-label"
										className="ml-auto hidden pr-1.5 text-xs font-medium text-muted-foreground sm:inline"
									>
										{copy.tools2d[tool2D]}
									</span>
								</UiToolbar.Root>
							</TooltipProvider>
						) : (
							<UiToolbar.Root
								aria-label={copy.tools3dAria}
								dataSlot="geometry-tools-3d"
								className="flex flex-wrap items-center gap-1 rounded border border-border bg-muted/35 p-1"
							>
								{(
									[
										{ id: "orbit", label: copy.tools3d.orbit, icon: Orbit },
										{
											id: "ratio_point",
											label: copy.tools3d.ratio_point,
											icon: GitCommitHorizontal
										},
										{ id: "edge", label: copy.tools3d.edge, icon: Slash },
										{ id: "height", label: copy.tools3d.height, icon: Ruler },
										{ id: "cross_section", label: copy.tools3d.cross_section, icon: Pentagon }
									] as const
								).map((toolItem) => {
									const Icon = toolItem.icon
									const active = tool3D === toolItem.id
									return (
										<React.Fragment key={toolItem.id}>
											<UiToolbar.Button
												dataSlot={`geometry-tool-3d-${toolItem.id}`}
												aria-label={toolItem.label}
												title={toolItem.label}
												aria-pressed={active}
												onClick={() => handleSelectTool3D(toolItem.id)}
												className={cn(
													"inline-flex h-7 shrink-0 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium transition-[transform,color,background-color,border-color] duration-150 ease-[var(--ease-out)] active:scale-[0.95] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
													active
														? "border-primary-border bg-primary text-primary-foreground"
														: "border-transparent bg-transparent text-muted-foreground hover:border-border/80 hover:bg-background hover:text-foreground"
												)}
											>
												<Icon className="size-3.5 shrink-0" aria-hidden="true" />
												<span>{toolItem.label}</span>
											</UiToolbar.Button>
											{toolItem.id === "orbit" && (
												<span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border/80" />
											)}
										</React.Fragment>
									)
								})}
							</UiToolbar.Root>
						)}

						<div className="relative overflow-hidden rounded border border-border bg-background">
							{circuitPreviewSpec !== null ? (
								<div className="flex h-[19.5rem] w-full items-center justify-center bg-card/40 p-4">
									<CircuitSvgCanvas
										spec={circuitPreviewSpec}
										ariaLabel={copy.canvasAria2d}
										className="h-full max-h-full w-full select-none text-foreground"
									/>
								</div>
							) : tikz3DPlotPreviewSpec !== null ? (
								<div className="flex h-[19.5rem] w-full items-center justify-center bg-card/40 p-4">
									<Tikz3DPlotSvg spec={tikz3DPlotPreviewSpec} ariaLabel={copy.canvasAria3d} />
								</div>
							) : chemPreviewLayout !== null ? (
								<div className="flex h-[19.5rem] w-full items-center justify-center bg-card/40 p-4">
									<ChemfigSvgCanvas
										layout={chemPreviewLayout}
										ariaLabel={copy.canvasAria2d}
										className="h-full max-h-full w-full select-none text-foreground"
									/>
								</div>
							) : activeMode === "math-geometry" && projection2D !== null && solved2DMap !== null ? (
								<svg
									ref={handleSvg2DRef}
									data-slot="geometry-canvas-2d"
									viewBox={activeViewBox2D}
									role="img"
									aria-label={copy.canvasAria2d}
									onPointerDown={handle2DPointerDown}
									onPointerMove={handle2DPointerMove}
									onPointerUp={handle2DPointerUp}
									onPointerCancel={handle2DPointerUp}
									onPointerLeave={() => {
										if (snapPreview2DRef.current !== null) {
											snapPreview2DRef.current = null
											setSnapPreview2D(null)
										}
										if (hoverCoord2DRef.current !== null) {
											hoverCoord2DRef.current = null
											setHoverCoord2D(null)
										}
									}}
									className={cn(
										"block h-[19.5rem] w-full select-none touch-none",
										isPanning2D
											? "cursor-grabbing"
											: tool2D === "select"
												? "cursor-grab"
												: "cursor-crosshair"
									)}
								>
									<defs>
										{draft2D.showGrid === true && draft2D.coordinateGrid === undefined && (
											<pattern
												id={gridPatternId}
												width={GRID_PATTERN_STEP_PX}
												height={GRID_PATTERN_STEP_PX}
												patternUnits="userSpaceOnUse"
											>
												<path
													d={`M ${GRID_PATTERN_STEP_PX} 0 L 0 0 0 ${GRID_PATTERN_STEP_PX}`}
													fill="none"
													stroke="currentColor"
													strokeOpacity={0.1}
													strokeWidth={0.8}
												/>
											</pattern>
										)}
										{(() => {
											const arrowColors = collectGeometryArrowColors(projection2D)
											if (arrowColors.length === 0) return null
											const withSelection = arrowColors.includes("var(--color-primary-border)")
												? arrowColors
												: [...arrowColors, "var(--color-primary-border)"]
											return <GeometryArrowMarkerDefs prefix="geom-arrow" rawSvgId={uid} colors={withSelection} />
										})()}
									</defs>
									{draft2D.coordinateGrid !== undefined ? (
										<GeometryCoordinateGridLines grid={draft2D.coordinateGrid} />
									) : draft2D.showGrid === true ? (
										<rect
											x={vb2D.x - 600}
											y={vb2D.y - 400}
											width={vb2D.width + 1200}
											height={vb2D.height + 800}
											fill={`url(#${gridPatternId})`}
										/>
									) : null}

									{projection2D.polygons.map((poly) => {
										const isSelected =
											selectedItem?.kind === "polygon" && selectedItem.id === poly.id
										return (
											<polygon
												key={poly.id}
												points={poly.pointsStr}
												fill={poly.fillColor ?? POLYGON_FILL_COLORS[poly.fill]}
												fillOpacity={
													poly.fillColor !== undefined
														? (poly.fillOpacity ?? 0.16)
														: poly.fill === "none"
															? 0
															: 0.12
												}
												stroke={isSelected ? "var(--color-primary-border)" : "none"}
												strokeWidth={isSelected ? 1.5 : 0}
												onPointerDown={() => {
													if (tool2D === "select") {
														pendingPolygonHitRef.current = poly.id
													}
												}}
											/>
										)
									})}

									{projection2D.circles.map((circle) => {
										const isSelected =
											selectedItem?.kind === "circle" && selectedItem.id === circle.id
										const strokeColor = isSelected
											? "var(--color-primary-border)"
											: (circle.strokeColor ?? "currentColor")
										const strokeWidth = isSelected ? 2.4 : (circle.strokeWidth ?? 1.65)
										const markerProps = resolveGeometryMarkerProps(
											circle.arrow,
											"geom-arrow",
											uid,
											isSelected ? "var(--color-primary-border)" : circle.strokeColor
										)
										return (
											<g key={circle.id}>
												{circle.arcPathD !== undefined ? (
													<path
														d={circle.arcPathD}
														fill="none"
														stroke={strokeColor}
														strokeWidth={strokeWidth}
														strokeDasharray={circle.strokeDasharray}
														{...markerProps}
													/>
												) : (
													<circle
														cx={circle.cx}
														cy={circle.cy}
														r={circle.r}
														fill="none"
														stroke={strokeColor}
														strokeWidth={strokeWidth}
														strokeDasharray={circle.strokeDasharray}
													/>
												)}
												<circle
													cx={circle.cx}
													cy={circle.cy}
													r={circle.r}
													fill="none"
													stroke="transparent"
													strokeWidth={10}
													onPointerDown={(event) => {
														if (tool2D === "select") {
															event.stopPropagation()
															setSelectedItem({
																kind: "circle",
																id: circle.id
															})
														}
													}}
												/>
												{circle.label !== undefined && circle.label.length > 0 && (
													<text
														x={circle.labelX}
														y={circle.labelY}
														textAnchor="middle"
														fontSize={11}
														fill={strokeColor}
													>
														{formatSvgLatexLabel(circle.label)}
													</text>
												)}
											</g>
										)
									})}

									{projection2D.segments.map((seg) => {
										const isSelected =
											selectedItem?.kind === "segment" && selectedItem.id === seg.id
										const strokeColor = isSelected
											? "var(--color-primary-border)"
											: (seg.strokeColor ?? "currentColor")
										const strokeWidth = isSelected ? 2.5 : (seg.strokeWidth ?? 1.55)
										const markerProps = resolveGeometryMarkerProps(
											seg.arrow,
											"geom-arrow",
											uid,
											isSelected ? "var(--color-primary-border)" : seg.strokeColor
										)
										return (
											<g key={seg.id}>
												<line
													x1={seg.x1}
													y1={seg.y1}
													x2={seg.x2}
													y2={seg.y2}
													stroke={strokeColor}
													strokeWidth={strokeWidth}
													strokeDasharray={seg.strokeDasharray}
													strokeLinecap="round"
													{...markerProps}
												/>
												<line
													x1={seg.x1}
													y1={seg.y1}
													x2={seg.x2}
													y2={seg.y2}
													stroke="transparent"
													strokeWidth={12}
													onPointerDown={(event) => {
														if (tool2D === "select") {
															event.stopPropagation()
															setSelectedItem({
																kind: "segment",
																id: seg.id
															})
														}
													}}
												/>
												{seg.tickLines.map((tick, idx) => (
													<line
														key={`${seg.id}-t-${idx}`}
														x1={tick.x1}
														y1={tick.y1}
														x2={tick.x2}
														y2={tick.y2}
														stroke={strokeColor}
														strokeWidth={1.4}
													/>
												))}
												{seg.parallelPaths.map((pPath, idx) => (
													<path
														key={`${seg.id}-p-${idx}`}
														d={pPath}
														fill="none"
														stroke={strokeColor}
														strokeWidth={1.4}
														strokeLinecap="round"
														strokeLinejoin="round"
													/>
												))}
												{seg.label !== undefined && seg.label.length > 0 && (
													<text
														x={seg.labelX}
														y={seg.labelY}
														textAnchor="middle"
														fontSize={11}
														fontStyle="italic"
														fill={strokeColor}
													>
														{formatSvgLatexLabel(seg.label)}
													</text>
												)}
											</g>
										)
									})}

									{projection2D.angles.map((ang) => {
										const isSelected = selectedItem?.kind === "angle" && selectedItem.id === ang.id
										const strokeColor = isSelected
											? "var(--color-primary-border)"
											: (ang.strokeColor ?? "currentColor")
										return (
											<g key={ang.id}>
												<path
													d={ang.pathD}
													fill="none"
													stroke={strokeColor}
													strokeWidth={isSelected ? 2.2 : 1.35}
													strokeLinecap="round"
													strokeLinejoin="round"
												/>
												<path
													d={ang.pathD}
													fill="none"
													stroke="transparent"
													strokeWidth={10}
													onPointerDown={(event) => {
														if (tool2D === "select") {
															event.stopPropagation()
															setSelectedItem({ kind: "angle", id: ang.id })
														}
													}}
												/>
												{ang.label !== undefined && ang.label.length > 0 && (
													<text
														x={ang.labelX}
														y={ang.labelY}
														textAnchor="middle"
														fontSize={11}
														fill={strokeColor}
													>
														{formatSvgLatexLabel(ang.label)}
													</text>
												)}
											</g>
										)
									})}

									{projection2D.points.map((pt) => {
										const isSelected = selectedItem?.kind === "point" && selectedItem.id === pt.id
										const isPending = pendingVertexIds.includes(pt.id)
										return (
											<g key={pt.id}>
												{(isSelected || isPending) && (
													<circle
														cx={pt.x}
														cy={pt.y}
														r={7}
														fill="none"
														stroke="var(--color-primary-border)"
														strokeWidth={1.75}
													/>
												)}
												{pt.showDot && (
													<circle
														cx={pt.x}
														cy={pt.y}
														r={2.8}
														fill={
															isSelected || isPending
																? "var(--color-primary-border)"
																: "currentColor"
														}
													/>
												)}
												{pt.label.length > 0 && (
													<text
														x={pt.labelX}
														y={pt.labelY}
														textAnchor="middle"
														fontSize={12}
														fontWeight={600}
														fontStyle="italic"
														fill="currentColor"
													>
														{formatSvgLatexLabel(pt.label)}
													</text>
												)}
											</g>
										)
									})}

									{pendingVertexIds.length === 1 &&
										hoverCoord2D !== null &&
										(tool2D === "segment" || tool2D === "circle") &&
										(() => {
											const startId = pendingVertexIds[0]
											const startPos = startId !== undefined ? solved2DMap.get(startId) : undefined
											if (startPos === undefined) {
												return null
											}
											const targetPos =
												snapPreview2D?.kind === "point"
													? { x: snapPreview2D.x, y: snapPreview2D.y }
													: hoverCoord2D
											if (tool2D === "segment") {
												return (
													<line
														data-slot="geometry-2d-rubberband"
														x1={startPos.x}
														y1={startPos.y}
														x2={targetPos.x}
														y2={targetPos.y}
														stroke="var(--color-primary-border)"
														strokeWidth={1.5}
														strokeDasharray="4,3"
														strokeOpacity={0.75}
														pointerEvents="none"
													/>
												)
											}
											const radius = Math.hypot(targetPos.x - startPos.x, targetPos.y - startPos.y)
											if (radius <= 2) {
												return null
											}
											return (
												<circle
													data-slot="geometry-2d-rubberband"
													cx={startPos.x}
													cy={startPos.y}
													r={radius}
													fill="none"
													stroke="var(--color-primary-border)"
													strokeWidth={1.5}
													strokeDasharray="4,3"
													strokeOpacity={0.75}
													pointerEvents="none"
												/>
											)
										})()}

									{snapPreview2D !== null && (
										<g data-slot="geometry-2d-snap-preview" pointerEvents="none">
											<circle
												cx={snapPreview2D.x}
												cy={snapPreview2D.y}
												r={snapPreview2D.kind === "free" ? 3.5 : 7}
												fill={snapPreview2D.kind === "free" ? "none" : "var(--color-primary)"}
												fillOpacity={snapPreview2D.kind === "free" ? 0 : 0.14}
												stroke="var(--color-primary-border)"
												strokeWidth={snapPreview2D.kind === "free" ? 1.3 : 1.6}
												strokeDasharray={snapPreview2D.kind === "free" ? "2,2" : undefined}
											/>
										</g>
									)}
								</svg>
							) : projection3D !== null && projectedVertex3DMap !== null ? (
								<svg
									ref={svg3DRef}
									data-slot="geometry-canvas-3d"
									viewBox={projection3D.viewBox}
									role="img"
									aria-label={copy.canvasAria3d}
									onPointerDown={handle3DPointerDown}
									onPointerMove={handle3DPointerMove}
									onPointerUp={handle3DPointerUp}
									onPointerCancel={handle3DPointerUp}
									className={cn(
										"block h-[19.5rem] w-full select-none touch-none",
										tool3D === "orbit" ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
									)}
								>
									{draft3D.crossSection !== undefined && draft3D.crossSection.length >= 3 && (
										<polygon
											points={draft3D.crossSection
												.map((vid) => projectedVertex3DMap.get(vid))
												.filter((v): v is NonNullable<typeof v> => v !== undefined)
												.map((v) => `${v.x},${v.y}`)
												.join(" ")}
											fill="var(--color-primary)"
											fillOpacity={0.14}
											stroke="var(--color-primary-border)"
											strokeWidth={1.2}
										/>
									)}

									{projection3D.curvedSolids2D.map((curved, idx) => (
										<g key={`curved-${idx}`}>
											{curved.sphereOutline !== undefined && (
												<circle
													cx={curved.sphereOutline.cx}
													cy={curved.sphereOutline.cy}
													r={curved.sphereOutline.r}
													fill="none"
													stroke="currentColor"
													strokeWidth={1.7}
												/>
											)}
											{curved.backDashedPaths.map((pathD, pIdx) => (
												<path
													key={`back-${pIdx}`}
													d={pathD}
													fill="none"
													stroke="currentColor"
													strokeWidth={1.5}
													strokeDasharray="5,5"
												/>
											))}
											{curved.frontPaths.map((pathD, pIdx) => (
												<path
													key={`front-${pIdx}`}
													d={pathD}
													fill="none"
													stroke="currentColor"
													strokeWidth={1.7}
												/>
											))}
											{curved.silhouetteLines.map((sil, sIdx) => (
												<line
													key={`sil-${sIdx}`}
													x1={sil.x1}
													y1={sil.y1}
													x2={sil.x2}
													y2={sil.y2}
													stroke="currentColor"
													strokeWidth={1.7}
													strokeLinecap="round"
												/>
											))}
										</g>
									))}

									{(draft3D.heights ?? []).map((h, hIdx) => {
										const apex = projectedVertex3DMap.get(h.apexId)
										const foot = projectedVertex3DMap.get(h.footId)
										if (apex === undefined || foot === undefined) {
											return null
										}
										const isSelected =
											selectedItem?.kind === "height3d" && selectedItem.index === hIdx
										return (
											<g key={`h-${hIdx}`}>
												<line
													x1={apex.x}
													y1={apex.y}
													x2={foot.x}
													y2={foot.y}
													stroke={
														isSelected ? "var(--color-primary-border)" : "var(--color-destructive)"
													}
													strokeWidth={isSelected ? 2.2 : 1.4}
													strokeDasharray="3,3"
												/>
												<line
													x1={apex.x}
													y1={apex.y}
													x2={foot.x}
													y2={foot.y}
													stroke="transparent"
													strokeWidth={10}
													onPointerDown={(event) => {
														if (tool3D === "orbit") {
															event.stopPropagation()
															setSelectedItem({
																kind: "height3d",
																index: hIdx
															})
														}
													}}
												/>
												{h.label !== undefined && h.label.length > 0 && (
													<text
														x={(apex.x + foot.x) / 2 + 5}
														y={(apex.y + foot.y) / 2}
														fontSize={10}
														fill="var(--color-destructive)"
													>
														{formatSvgLatexLabel(h.label)}
													</text>
												)}
											</g>
										)
									})}

									{projection3D.heightFootMarks2D.map((pathD, idx) => (
										<path
											key={`foot-${idx}`}
											d={pathD}
											fill="none"
											stroke="var(--color-destructive)"
											strokeWidth={1.2}
										/>
									))}

									{projection3D.edges2D.map((edge, edgeIdx) => {
										const isSelected =
											selectedItem?.kind === "edge3d" && selectedItem.index === edgeIdx
										return (
											<g key={`${edge.id}-${edgeIdx}`}>
												<line
													x1={edge.x1}
													y1={edge.y1}
													x2={edge.x2}
													y2={edge.y2}
													stroke={isSelected ? "var(--color-primary-border)" : "currentColor"}
													strokeWidth={isSelected ? 2.5 : 1.75}
													strokeDasharray={edge.strokeDasharray}
													strokeLinecap="round"
												/>
												<line
													x1={edge.x1}
													y1={edge.y1}
													x2={edge.x2}
													y2={edge.y2}
													stroke="transparent"
													strokeWidth={10}
													onPointerDown={(event) => {
														if (tool3D === "orbit") {
															event.stopPropagation()
															setSelectedItem({
																kind: "edge3d",
																index: edgeIdx
															})
														}
													}}
												/>
											</g>
										)
									})}

									{projection3D.angles2D.map((ang) => (
										<g key={ang.id}>
											<path d={ang.pathD} fill="none" stroke="currentColor" strokeWidth={1.3} />
											{ang.label !== undefined && ang.label.length > 0 && (
												<text x={ang.labelX} y={ang.labelY} fontSize={10} fill="currentColor">
													{formatSvgLatexLabel(ang.label)}
												</text>
											)}
										</g>
									))}

									{projection3D.vertices2D.map((vertex) => {
										const isSelected =
											selectedItem?.kind === "vertex3d" && selectedItem.id === vertex.id
										const isPending = pendingVertexIds.includes(vertex.id)
										return (
											<g key={vertex.id}>
												{(isSelected || isPending) && (
													<circle
														cx={vertex.x}
														cy={vertex.y}
														r={7}
														fill="none"
														stroke="var(--color-primary-border)"
														strokeWidth={1.75}
													/>
												)}
												<circle
													cx={vertex.x}
													cy={vertex.y}
													r={3.2}
													fill={
														isSelected || isPending ? "var(--color-primary-border)" : "currentColor"
													}
												/>
												<text
													x={vertex.x + 6}
													y={vertex.y - 6}
													fontSize={12}
													fontWeight={600}
													fontStyle="italic"
													fill="currentColor"
												>
													{formatSvgLatexLabel(vertex.labelLatex)}
												</text>
											</g>
										)
									})}
								</svg>
							) : null}
							{circuitPreviewSpec === null &&
								tikz3DPlotPreviewSpec === null &&
								chemPreviewLayout === null &&
								activeMode === "math-geometry" &&
								projection2D !== null && (
								<div
									data-slot="geometry-2d-viewport-controls"
									className="absolute right-2 bottom-2 z-10"
								>
									<TooltipProvider delay={300}>
										<ButtonGroup
											aria-label={copy.zoomResetLabel}
											data-control-id="geometry-2d-viewport-group"
											className="bg-background/95"
										>
											<Tooltip>
												<TooltipTrigger
													render={
														<Button
															type="button"
															size="xs"
															variant="outline"
															data-item-id="geometry-2d-zoom-out"
															aria-label={copy.zoomOutLabel}
															onClick={() => zoom2DByFactor(1 / 1.15)}
															className="h-7 px-1.5"
														>
															<ZoomOut className="size-3.5" aria-hidden="true" />
														</Button>
													}
												/>
												<TooltipContent
													container={container}
													side="top"
													sideOffset={6}
													className="px-2 py-1 text-xs"
												>
													{copy.zoomOutLabel}
												</TooltipContent>
											</Tooltip>

											<Tooltip>
												<TooltipTrigger
													render={
														<Button
															type="button"
															size="xs"
															variant="outline"
															data-item-id="geometry-2d-zoom-reset"
															aria-label={copy.zoomResetLabel}
															onClick={() => {
																viewport2DRef.current = DEFAULT_VIEWPORT_2D
																setViewport2D(DEFAULT_VIEWPORT_2D)
															}}
															className="h-7 px-2 font-mono text-[11px] tabular-nums"
														>
															{Math.round(viewport2D.zoom * 100)}%
														</Button>
													}
												/>
												<TooltipContent
													container={container}
													side="top"
													sideOffset={6}
													className="px-2 py-1 text-xs"
												>
													{copy.zoomResetLabel}
												</TooltipContent>
											</Tooltip>

											<Tooltip>
												<TooltipTrigger
													render={
														<Button
															type="button"
															size="xs"
															variant="outline"
															data-item-id="geometry-2d-zoom-in"
															aria-label={copy.zoomInLabel}
															onClick={() => zoom2DByFactor(1.15)}
															className="h-7 px-1.5"
														>
															<ZoomIn className="size-3.5" aria-hidden="true" />
														</Button>
													}
												/>
												<TooltipContent
													container={container}
													side="top"
													sideOffset={6}
													className="px-2 py-1 text-xs"
												>
													{copy.zoomInLabel}
												</TooltipContent>
											</Tooltip>

											<Tooltip>
												<TooltipTrigger
													render={
														<Button
															type="button"
															size="xs"
															variant="outline"
															data-item-id="geometry-2d-zoom-fit"
															aria-label={copy.zoomFitLabel}
															onClick={() => {
																if (projection2D !== null) {
																	fit2DViewportToBounds(projection2D.bounds)
																}
															}}
															className="h-7 px-1.5"
														>
															<Maximize2 className="size-3.5" aria-hidden="true" />
														</Button>
													}
												/>
												<TooltipContent
													container={container}
													side="top"
													sideOffset={6}
													className="px-2 py-1 text-xs"
												>
													{copy.zoomFitLabel}
												</TooltipContent>
											</Tooltip>
										</ButtonGroup>
									</TooltipProvider>
								</div>
							)}
						</div>

						<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
							<span>{currentHint}</span>
							{pendingVertexIds.length > 0 && (
								<Badge variant="info">{pendingVertexIds.join(" → ")}</Badge>
							)}
						</div>

						{hasActiveSelection && (
							<div
								data-slot="geometry-selection-bar"
								className="flex flex-wrap items-center gap-1.5 rounded border border-border bg-muted/30 px-2 py-1.5 transition-[transform,opacity] duration-150 ease-[var(--ease-out)] starting:translate-y-1 starting:scale-[0.98] starting:opacity-0 motion-reduce:transition-none motion-reduce:starting:translate-y-0 motion-reduce:starting:scale-100"
							>
								{selectedObjectChip !== null && (
									<span className="inline-flex h-7 shrink-0 items-center rounded-sm border border-border/80 bg-background px-1.5 font-mono text-xs font-semibold text-foreground">
										{selectedObjectChip}
									</span>
								)}
								{selected2DPoint !== undefined && (
									<>
										<div className="flex items-center gap-1.5">
											<Label htmlFor={pointLabelId} className="text-xs">
												{copy.labelFieldLabel}
											</Label>
											<Input
												variant="outline"
												id={pointLabelId}
												aria-label={copy.labelFieldLabel}
												value={selected2DPoint.label ?? selected2DPoint.id}
												onChange={(event) => {
													const nextLabel = event.target.value
													setDraft2D((prev) => {
														const next = {
															...prev,
															points: prev.points.map((pt) =>
																pt.id === selected2DPoint.id ? { ...pt, label: nextLabel } : pt
															)
														}
														draft2DRef.current = next
														syncDslFromSpec(next)
														return next
													})
												}}
												className="h-7 w-24 px-2 py-1 text-xs"
											/>
										</div>
										{selected2DPoint.constraint !== undefined && (
											<>
												<Badge variant="info" className="text-[11px]">
													{get2DConstraintBadge(selected2DPoint.constraint, copy).label}
												</Badge>
												{selected2DPointRatio !== undefined && (
													<div className="flex min-w-36 items-center gap-2">
														<span className="text-xs font-medium">{copy.ratioSliderLabel}</span>
														<UiSlider
															aria-label={copy.ratioSliderLabel}
															dataSlot="geometry-ratio-slider"
															min={0.05}
															max={0.95}
															step={0.05}
															value={selected2DPointRatio}
															onValueChange={(val) => {
																setDraft2D((prev) => {
																	const withRatio: MathGeometryBlockSpec = {
																		...prev,
																		points: prev.points.map((pt) =>
																			pt.id === selected2DPoint.id && pt.constraint !== undefined
																				? {
																						...pt,
																						constraint: update2DRatioConstraint(pt.constraint, val)
																					}
																				: pt
																		)
																	}
																	const solved = solveMathGeometry2DPoints(withRatio)
																	const next: MathGeometryBlockSpec = {
																		...withRatio,
																		points: withRatio.points.map((pt) => {
																			const pos = solved.get(pt.id)
																			return pos !== undefined
																				? {
																						...pt,
																						x: Math.round(pos.x * 10) / 10,
																						y: Math.round(pos.y * 10) / 10
																					}
																				: pt
																		})
																	}
																	draft2DRef.current = next
																	syncDslFromSpec(next)
																	return next
																})
															}}
															className="w-28"
														/>
													</div>
												)}
												<Button
													type="button"
													variant="outline"
													size="xs"
													onClick={handleUnlockSelectedConstraint}
													data-slot="geometry-unlock-constraint-button"
												>
													<LockOpen className="size-3" aria-hidden="true" />
													<span>{copy.unlockConstraintLabel}</span>
												</Button>
											</>
										)}
									</>
								)}

								{selected2DSegment !== undefined && (
									<>
										<ButtonGroup aria-label={`${copy.styleSolidLabel} / ${copy.styleDashedLabel}`}>
											<Button
												type="button"
												size="xs"
												variant="outline"
												aria-pressed={selected2DSegment.style === "solid"}
												onClick={() => {
													commit2D((prev) => ({
														...prev,
														segments: prev.segments.map((seg) =>
															seg.id === selected2DSegment.id ? { ...seg, style: "solid" } : seg
														)
													}))
												}}
												className={cn(
													"h-7 px-2 text-xs",
													selected2DSegment.style === "solid" &&
														"z-10 border-primary-border bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover hover:not-disabled:text-primary-foreground"
												)}
											>
												{copy.styleSolidLabel}
											</Button>
											<Button
												type="button"
												size="xs"
												variant="outline"
												aria-pressed={selected2DSegment.style === "dashed"}
												onClick={() => {
													commit2D((prev) => ({
														...prev,
														segments: prev.segments.map((seg) =>
															seg.id === selected2DSegment.id ? { ...seg, style: "dashed" } : seg
														)
													}))
												}}
												className={cn(
													"h-7 px-2 text-xs",
													selected2DSegment.style === "dashed" &&
														"z-10 border-primary-border bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover hover:not-disabled:text-primary-foreground"
												)}
											>
												{copy.styleDashedLabel}
											</Button>
										</ButtonGroup>

										<Select.Root
											key={`ticks-${selected2DSegment.id}`}
											value={String(selected2DSegment.tickCount ?? 0)}
											onValueChange={(nextVal) => {
												const count = nextVal !== null ? parseTickCount(nextVal) : undefined
												if (count !== undefined) {
													commit2D((prev) => ({
														...prev,
														segments: prev.segments.map((seg) =>
															seg.id === selected2DSegment.id ? { ...seg, tickCount: count } : seg
														)
													}))
												}
											}}
										>
											<Select.Trigger
												variant="outline"
												aria-label={copy.tickMarksLabel}
												className="h-7 w-auto shrink-0 gap-1 px-1.5 py-1 text-xs"
											>
												<Select.Value>
													{`${copy.tickMarksLabel}: ${selected2DSegment.tickCount ?? 0}`}
												</Select.Value>
												<Select.Icon />
											</Select.Trigger>
											<Select.Portal container={container}>
												<Select.Positioner>
													<Select.Popup className="elevate">
														<Select.List>
															{(["0", "1", "2", "3"] as const).map((val) => (
																<Select.Item key={val} value={val}>
																	<Select.ItemText>{val}</Select.ItemText>
																	<Select.ItemIndicator />
																</Select.Item>
															))}
														</Select.List>
													</Select.Popup>
												</Select.Positioner>
											</Select.Portal>
										</Select.Root>

										<Select.Root
											key={`parallel-${selected2DSegment.id}`}
											value={String(selected2DSegment.parallelMarks ?? 0)}
											onValueChange={(nextVal) => {
												const count = nextVal !== null ? parseParallelMarks(nextVal) : undefined
												if (count !== undefined) {
													commit2D((prev) => ({
														...prev,
														segments: prev.segments.map((seg) =>
															seg.id === selected2DSegment.id
																? { ...seg, parallelMarks: count }
																: seg
														)
													}))
												}
											}}
										>
											<Select.Trigger
												variant="outline"
												aria-label={copy.parallelMarksLabel}
												className="h-7 w-auto shrink-0 gap-1 px-1.5 py-1 text-xs"
											>
												<Select.Value>
													{`${copy.parallelMarksLabel}: ${selected2DSegment.parallelMarks ?? 0}`}
												</Select.Value>
												<Select.Icon />
											</Select.Trigger>
											<Select.Portal container={container}>
												<Select.Positioner>
													<Select.Popup className="elevate">
														<Select.List>
															{(["0", "1", "2"] as const).map((val) => (
																<Select.Item key={val} value={val}>
																	<Select.ItemText>{val}</Select.ItemText>
																	<Select.ItemIndicator />
																</Select.Item>
															))}
														</Select.List>
													</Select.Popup>
												</Select.Positioner>
											</Select.Portal>
										</Select.Root>

										<div className="flex items-center gap-1">
											<Label htmlFor={segmentLabelId} className="whitespace-nowrap text-xs">
												{copy.labelFieldLabel}
											</Label>
											<Input
												variant="outline"
												id={segmentLabelId}
												aria-label={copy.labelFieldLabel}
												value={selected2DSegment.label ?? ""}
												onChange={(event) => {
													const nextLabel = event.target.value
													setDraft2D((prev) => {
														const next = {
															...prev,
															segments: prev.segments.map((seg) =>
																seg.id === selected2DSegment.id ? { ...seg, label: nextLabel } : seg
															)
														}
														draft2DRef.current = next
														syncDslFromSpec(next)
														return next
													})
												}}
												className="h-7 w-12 px-1.5 py-1 text-xs"
											/>
										</div>
									</>
								)}

								{selected2DCircle !== undefined && (
									<>
										<ButtonGroup aria-label={`${copy.styleSolidLabel} / ${copy.styleDashedLabel}`}>
											<Button
												type="button"
												size="xs"
												variant="outline"
												aria-pressed={selected2DCircle.style === "solid"}
												onClick={() => {
													commit2D((prev) => ({
														...prev,
														circles: (prev.circles ?? []).map((c) =>
															c.id === selected2DCircle.id ? { ...c, style: "solid" } : c
														)
													}))
												}}
												className={cn(
													"h-7 px-2 text-xs",
													selected2DCircle.style === "solid" &&
														"z-10 border-primary-border bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover hover:not-disabled:text-primary-foreground"
												)}
											>
												{copy.styleSolidLabel}
											</Button>
											<Button
												type="button"
												size="xs"
												variant="outline"
												aria-pressed={selected2DCircle.style === "dashed"}
												onClick={() => {
													commit2D((prev) => ({
														...prev,
														circles: (prev.circles ?? []).map((c) =>
															c.id === selected2DCircle.id ? { ...c, style: "dashed" } : c
														)
													}))
												}}
												className={cn(
													"h-7 px-2 text-xs",
													selected2DCircle.style === "dashed" &&
														"z-10 border-primary-border bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover hover:not-disabled:text-primary-foreground"
												)}
											>
												{copy.styleDashedLabel}
											</Button>
										</ButtonGroup>

										<div className="flex items-center gap-1.5">
											<Label htmlFor={circleLabelId} className="text-xs">
												{copy.labelFieldLabel}
											</Label>
											<Input
												variant="outline"
												id={circleLabelId}
												aria-label={copy.labelFieldLabel}
												value={selected2DCircle.label ?? ""}
												onChange={(event) => {
													const nextLabel = event.target.value
													setDraft2D((prev) => {
														const next = {
															...prev,
															circles: (prev.circles ?? []).map((c) =>
																c.id === selected2DCircle.id ? { ...c, label: nextLabel } : c
															)
														}
														draft2DRef.current = next
														syncDslFromSpec(next)
														return next
													})
												}}
												className="h-7 w-24 px-2 py-1 text-xs"
											/>
										</div>
									</>
								)}

								{selected2DAngle !== undefined && (
									<>
										<Select.Root
											key={`angle-kind-${selected2DAngle.id}`}
											value={selected2DAngle.kind}
											onValueChange={(nextKind) => {
												if (
													nextKind === "arc" ||
													nextKind === "double-arc" ||
													nextKind === "right"
												) {
													commit2D((prev) => ({
														...prev,
														angles: (prev.angles ?? []).map((a) =>
															a.id === selected2DAngle.id ? { ...a, kind: nextKind } : a
														)
													}))
												}
											}}
										>
											<Select.Trigger
												variant="outline"
												aria-label={copy.angleKindLabel}
												className="h-7 w-36 px-2 py-1 text-xs"
											>
												<Select.Value>{angleKindLabels[selected2DAngle.kind]}</Select.Value>
												<Select.Icon />
											</Select.Trigger>
											<Select.Portal container={container}>
												<Select.Positioner>
													<Select.Popup className="elevate">
														<Select.List>
															{(["arc", "double-arc", "right"] as const).map((kindKey) => (
																<Select.Item key={kindKey} value={kindKey}>
																	<Select.ItemText>{angleKindLabels[kindKey]}</Select.ItemText>
																	<Select.ItemIndicator />
																</Select.Item>
															))}
														</Select.List>
													</Select.Popup>
												</Select.Positioner>
											</Select.Portal>
										</Select.Root>

										<div className="flex items-center gap-1.5">
											<Label htmlFor={angleLabelId} className="text-xs">
												{copy.labelFieldLabel}
											</Label>
											<Input
												variant="outline"
												id={angleLabelId}
												aria-label={copy.labelFieldLabel}
												value={selected2DAngle.label ?? ""}
												onChange={(event) => {
													const nextLabel = event.target.value
													setDraft2D((prev) => {
														const next = {
															...prev,
															angles: (prev.angles ?? []).map((a) =>
																a.id === selected2DAngle.id ? { ...a, label: nextLabel } : a
															)
														}
														draft2DRef.current = next
														syncDslFromSpec(next)
														return next
													})
												}}
												className="h-7 w-24 px-2 py-1 text-xs"
											/>
										</div>
									</>
								)}

								{selected3DVertex !== undefined && (
									<>
										<div className="flex items-center gap-1.5">
											<Label htmlFor={vertex3dLabelId} className="text-xs">
												{copy.labelFieldLabel}
											</Label>
											<Input
												variant="outline"
												id={vertex3dLabelId}
												aria-label={copy.labelFieldLabel}
												value={selected3DVertex.labelLatex}
												onChange={(event) => {
													const nextLabel = event.target.value
													if (nextLabel.length === 0) {
														return
													}
													setDraft3D((prev) => {
														const next = {
															...prev,
															vertices: prev.vertices.map((v) =>
																v.id === selected3DVertex.id ? { ...v, labelLatex: nextLabel } : v
															)
														}
														draft3DRef.current = next
														syncDslFromSpec(next)
														return next
													})
												}}
												className="h-7 w-24 px-2 py-1 text-xs"
											/>
										</div>
										{selected3DVertex.constraint !== undefined && (
											<>
												<Badge variant="info" className="text-[11px]">
													{get3DConstraintBadge(selected3DVertex.constraint, copy).label}
												</Badge>
												{selected3DVertexRatio !== undefined && (
													<div className="flex min-w-44 items-center gap-2">
														<span className="text-xs font-medium">{copy.ratioSliderLabel}</span>
														<UiSlider
															aria-label={copy.ratioSliderLabel}
															dataSlot="geometry-ratio-slider"
															min={0.05}
															max={0.95}
															step={0.05}
															value={selected3DVertexRatio}
															onValueChange={(val) => {
																setDraft3D((prev) => {
																	const nextVertices = solveMath3DVertices({
																		...prev,
																		vertices: prev.vertices.map((v) =>
																			v.id === selected3DVertex.id && v.constraint !== undefined
																				? {
																						...v,
																						constraint: update3DRatioConstraint(v.constraint, val)
																					}
																				: v
																		)
																	})
																	const next = { ...prev, vertices: nextVertices }
																	draft3DRef.current = next
																	syncDslFromSpec(next)
																	return next
																})
															}}
															className="w-28"
														/>
														<span className="font-mono text-[11px] tabular-nums text-muted-foreground">
															{selected3DVertexRatio.toFixed(2)}
														</span>
													</div>
												)}
												<Button
													type="button"
													variant="outline"
													size="xs"
													onClick={handleUnlockSelectedConstraint}
													data-slot="geometry-unlock-constraint-button"
												>
													<LockOpen className="size-3" aria-hidden="true" />
													<span>{copy.unlockConstraintLabel}</span>
												</Button>
											</>
										)}
									</>
								)}

								{selected3DEdge !== undefined && selectedItem?.kind === "edge3d" && (
									<ButtonGroup
										aria-label={`${copy.styleSolidLabel} / ${copy.styleDashedLabel} / ${copy.styleAutoLabel}`}
									>
										{(
											[
												{ value: "solid", label: copy.styleSolidLabel },
												{ value: "dashed", label: copy.styleDashedLabel },
												{ value: "auto", label: copy.styleAutoLabel }
											] as const
										).map((edgeStyleOption) => {
											const isEdgeStyleActive = selected3DEdge.style === edgeStyleOption.value
											return (
												<Button
													key={edgeStyleOption.value}
													type="button"
													size="xs"
													variant="outline"
													aria-pressed={isEdgeStyleActive}
													onClick={() => {
														const targetIndex = selectedItem.index
														commit3D((prev) => ({
															...prev,
															edges: prev.edges.map((e, idx) =>
																idx === targetIndex ? { ...e, style: edgeStyleOption.value } : e
															)
														}))
													}}
													className={cn(
														"h-7 px-2 text-xs",
														isEdgeStyleActive &&
															"z-10 border-primary-border bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover hover:not-disabled:text-primary-foreground"
													)}
												>
													{edgeStyleOption.label}
												</Button>
											)
										})}
									</ButtonGroup>
								)}

								{selected3DHeight !== undefined && selectedItem?.kind === "height3d" && (
									<div className="flex items-center gap-1.5">
										<Label htmlFor={height3dLabelId} className="text-xs">
											{copy.labelFieldLabel}
										</Label>
										<Input
											variant="outline"
											id={height3dLabelId}
											aria-label={copy.labelFieldLabel}
											value={selected3DHeight.label ?? ""}
											onChange={(event) => {
												const nextLabel = event.target.value
												const targetIndex = selectedItem.index
												setDraft3D((prev) => {
													const next = {
														...prev,
														heights: (prev.heights ?? []).map((h, idx) =>
															idx === targetIndex ? { ...h, label: nextLabel } : h
														)
													}
													draft3DRef.current = next
													syncDslFromSpec(next)
													return next
												})
											}}
											className="h-7 w-24 px-2 py-1 text-xs"
										/>
									</div>
								)}

								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label={copy.deleteSelectedLabel}
									title={copy.deleteSelectedLabel}
									onClick={handleDeleteSelected}
									data-slot="geometry-delete-selected-button"
									className="ml-auto size-7 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
								>
									<Trash2 className="size-3.5" aria-hidden="true" />
								</Button>
							</div>
						)}

						{activeMode === "math-3d" && (
							<div className="flex flex-col gap-2 rounded border border-border bg-muted/20 px-3 py-2">
								<div className="grid grid-cols-1 items-end gap-x-5 gap-y-2 sm:grid-cols-[1fr_1fr_auto]">
									<div className="flex flex-col gap-0.5">
										<div className="flex items-center justify-between text-xs">
											<span className="font-medium">{copy.azimuthLabel}</span>
											<span className="tabular-nums text-muted-foreground">
												{Math.round(draft3D.cameraAzimuthDeg)}°
											</span>
										</div>
										<UiSlider
											aria-label={copy.azimuthLabel}
											dataSlot="geometry-azimuth-slider"
											min={-180}
											max={180}
											step={1}
											value={Math.round(draft3D.cameraAzimuthDeg)}
											onValueChange={(val) => {
												setDraft3D((prev) => {
													const next = { ...prev, cameraAzimuthDeg: val }
													draft3DRef.current = next
													syncDslFromSpec(next)
													return next
												})
											}}
										/>
									</div>

									<div className="flex flex-col gap-0.5">
										<div className="flex items-center justify-between text-xs">
											<span className="font-medium">{copy.elevationLabel}</span>
											<span className="tabular-nums text-muted-foreground">
												{Math.round(draft3D.cameraElevationDeg)}°
											</span>
										</div>
										<UiSlider
											aria-label={copy.elevationLabel}
											dataSlot="geometry-elevation-slider"
											min={-60}
											max={75}
											step={1}
											value={Math.round(draft3D.cameraElevationDeg)}
											onValueChange={(val) => {
												setDraft3D((prev) => {
													const next = { ...prev, cameraElevationDeg: val }
													draft3DRef.current = next
													syncDslFromSpec(next)
													return next
												})
											}}
										/>
									</div>

									<div className="flex items-center justify-end pb-1">
										<Button
											type="button"
											variant="outline"
											size="xs"
											onClick={handleReset3DCamera}
											data-slot="geometry-reset-camera-button"
											className="h-8 shrink-0 px-2.5 text-xs"
										>
											<RotateCcw className="size-3.5" aria-hidden="true" />
											<span>{copy.resetAngleLabel}</span>
										</Button>
									</div>
								</div>

								{primarySolidDims !== undefined && (
									<div className="grid grid-cols-1 gap-x-5 gap-y-2 border-t border-border/60 pt-2 sm:grid-cols-2 lg:grid-cols-3">
										<div className="flex flex-col gap-0.5">
											<div className="flex items-center justify-between text-xs">
												<span className="font-medium">{copy.radiusLabel}</span>
												<span className="tabular-nums text-muted-foreground">
													{primarySolidDims.radius.toFixed(1)}
												</span>
											</div>
											<UiSlider
												aria-label={copy.radiusLabel}
												dataSlot="geometry-radius-slider"
												min={0.5}
												max={3}
												step={0.1}
												value={primarySolidDims.radius}
												onValueChange={(val) => {
													setDraft3D((prev) => {
														const next = updatePrimaryCurvedSolid(prev, { radius: val })
														draft3DRef.current = next
														syncDslFromSpec(next)
														return next
													})
												}}
											/>
										</div>

										{primarySolidDims.height !== undefined && (
											<div className="flex flex-col gap-0.5">
												<div className="flex items-center justify-between text-xs">
													<span className="font-medium">{copy.heightLabel}</span>
													<span className="tabular-nums text-muted-foreground">
														{primarySolidDims.height.toFixed(1)}
													</span>
												</div>
												<UiSlider
													aria-label={copy.heightLabel}
													dataSlot="geometry-height-slider"
													min={0.5}
													max={4}
													step={0.1}
													value={primarySolidDims.height}
													onValueChange={(val) => {
														setDraft3D((prev) => {
															const next = updatePrimaryCurvedSolid(prev, { height: val })
															draft3DRef.current = next
															syncDslFromSpec(next)
															return next
														})
													}}
												/>
											</div>
										)}

										{primarySolidDims.topRadius !== undefined && (
											<div className="flex flex-col gap-0.5">
												<div className="flex items-center justify-between text-xs">
													<span className="font-medium">{copy.topRadiusLabel}</span>
													<span className="tabular-nums text-muted-foreground">
														{primarySolidDims.topRadius.toFixed(1)}
													</span>
												</div>
												<UiSlider
													aria-label={copy.topRadiusLabel}
													dataSlot="geometry-top-radius-slider"
													min={0.2}
													max={2.5}
													step={0.1}
													value={primarySolidDims.topRadius}
													onValueChange={(val) => {
														setDraft3D((prev) => {
															const next = updatePrimaryCurvedSolid(prev, { topRadius: val })
															draft3DRef.current = next
															syncDslFromSpec(next)
															return next
														})
													}}
												/>
											</div>
										)}
									</div>
								)}
							</div>
						)}
					</div>
				</div>

				<Dialog.Footer className="mt-3 border-t border-border pt-3">
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={() => onOpenChange(false)}
						data-slot="geometry-cancel-button"
						className="h-9 px-4"
					>
						{copy.cancelLabel}
					</Button>
					<Button
						type="button"
						variant="default"
						size="sm"
						onClick={handleApply}
						data-slot="geometry-apply-button"
						className="h-9 px-4"
					>
						{mode === "edit" ? copy.updateLabel : copy.insertLabel}
					</Button>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	)
}
