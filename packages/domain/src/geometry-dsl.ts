import { Effect, Schema } from "effect"
import { formatSvgLatexLabel, solveMathGeometry2DPoints } from "./geometry-2d-projector"
import { projectMath3DToSvg, solveMath3DVertices } from "./geometry-3d-projector"
import {
	GeometryBlockSpec,
	type Math3DBlockSpec,
	Math3DCurvedSolid,
	type Math3DEdge,
	type Math3DPresetKind,
	type Math3DVertex,
	Math3DVertexConstraint,
	type MathGeometryAngle,
	type MathGeometryBlockSpec,
	type MathGeometryCircle,
	type MathGeometryLabelPos,
	type MathGeometryPoint,
	MathGeometryPointConstraint,
	type MathGeometryPolygon,
	type MathGeometryPresetKind,
	type MathGeometrySegment,
	makeMath3DPreset,
	makeMathGeometryPreset
} from "./stem-blocks"

export interface GeometryDslError {
	readonly line: number
	readonly message: string
}

export type GeometryDslParseResult =
	| {
			readonly ok: true
			readonly spec: GeometryBlockSpec
	  }
	| {
			readonly ok: false
			readonly errors: ReadonlyArray<GeometryDslError>
			readonly error: string
	  }

const UnknownJsonFromString = Schema.fromJsonString(Schema.Unknown)

const LABEL_POS_VALUES: ReadonlySet<string> = new Set([
	"auto",
	"top",
	"bottom",
	"left",
	"right",
	"top-left",
	"top-right",
	"bottom-left",
	"bottom-right"
])

const FILL_VALUES: ReadonlySet<string> = new Set(["none", "primary", "muted", "accent", "warning"])

const MATH_2D_PRESETS: ReadonlySet<string> = new Set([
	"right_triangle",
	"isosceles_triangle",
	"circle_inscribed",
	"parallelogram",
	"trapezoid"
])

const MATH_3D_PRESETS: ReadonlySet<string> = new Set([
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
])

const round1 = (value: number): number => Math.round(value * 10) / 10
const round2 = (value: number): number => Math.round(value * 100) / 100

const isLabelPos = (value: string): value is MathGeometryLabelPos => LABEL_POS_VALUES.has(value)

const isFillKind = (value: string): value is "none" | "primary" | "muted" | "accent" | "warning" =>
	FILL_VALUES.has(value)

const is2DPreset = (value: string): value is Exclude<MathGeometryPresetKind, "custom"> =>
	MATH_2D_PRESETS.has(value)

const is3DPreset = (value: string): value is Exclude<Math3DPresetKind, "custom"> =>
	MATH_3D_PRESETS.has(value)

const quoteIfNeeded = (value: string): string =>
	/[\s="]/.test(value) ? `"${value.replace(/"/g, '\\"')}"` : value

const formatPointConstraintDsl = (constraint: MathGeometryPointConstraint): string =>
	MathGeometryPointConstraint.match(constraint, {
		midpoint: ({ aId, bId }) => `midpoint(${aId}, ${bId})`,
		ratio: ({ aId, bId, t }) => `ratio(${aId}, ${bId}, ${round2(t)})`,
		perpendicular_foot: ({ pointId, lineAId, lineBId }) =>
			`foot(${pointId}, ${lineAId}, ${lineBId})`,
		on_circle: ({ circleId, angleDeg }) => `on_circle(${circleId}, ${round1(angleDeg)})`,
		intersection_ll: ({ a1Id, a2Id, b1Id, b2Id }) =>
			`intersection(${a1Id}, ${a2Id}, ${b1Id}, ${b2Id})`,
		parallel_offset: ({ baseId, vecFromId, vecToId }) =>
			`parallel(${baseId}, ${vecFromId}, ${vecToId})`,
		circumcenter: ({ aId, bId, cId }) => `circumcenter(${aId}, ${bId}, ${cId})`
	})

const format3DConstraintDsl = (constraint: Math3DVertexConstraint): string =>
	Math3DVertexConstraint.match(constraint, {
		midpoint: ({ aId, bId }) => `midpoint(${aId}, ${bId})`,
		ratio: ({ aId, bId, t }) => `ratio(${aId}, ${bId}, ${round2(t)})`,
		centroid: ({ vertexIds }) => `centroid(${vertexIds.join(", ")})`
	})

export function formatGeometrySpecToDsl(spec: GeometryBlockSpec): string {
	return GeometryBlockSpec.match(spec, {
		"math-geometry": (geom) => {
			const lines: Array<string> = []
			if (geom.showGrid === true) {
				lines.push("grid on")
			}
			for (const pt of geom.points) {
				const attrs: Array<string> = []
				if (pt.label !== undefined && pt.label !== pt.id) {
					attrs.push(`label=${quoteIfNeeded(pt.label)}`)
				}
				if (pt.labelPos !== undefined && pt.labelPos !== "auto") {
					attrs.push(`pos=${pt.labelPos}`)
				}
				if (pt.showDot === false) {
					attrs.push("dot=false")
				}
				const suffix = attrs.length > 0 ? ` ${attrs.join(" ")}` : ""
				if (pt.constraint !== undefined) {
					lines.push(`point ${pt.id} = ${formatPointConstraintDsl(pt.constraint)}${suffix}`)
				} else {
					lines.push(`point ${pt.id} ${round1(pt.x)} ${round1(pt.y)}${suffix}`)
				}
			}
			for (const circle of geom.circles ?? []) {
				const parts = ["circle", circle.id, circle.centerId]
				if (circle.throughPointId !== undefined) {
					parts.push(`through=${circle.throughPointId}`)
				} else if (circle.radius !== undefined) {
					parts.push(`r=${round1(circle.radius)}`)
				}
				if (circle.style === "dashed") {
					parts.push("dashed")
				}
				if (circle.startAngleDeg !== undefined && circle.endAngleDeg !== undefined) {
					parts.push(`arc=${round1(circle.startAngleDeg)},${round1(circle.endAngleDeg)}`)
				}
				if (circle.label !== undefined && circle.label.length > 0) {
					parts.push(`label=${quoteIfNeeded(circle.label)}`)
				}
				lines.push(parts.join(" "))
			}
			for (const seg of geom.segments) {
				const parts = ["seg", seg.from, seg.to]
				if (seg.style === "dashed") {
					parts.push("dashed")
				}
				if (seg.tickCount !== undefined && seg.tickCount > 0) {
					parts.push(`tick=${seg.tickCount}`)
				}
				if (seg.parallelMarks !== undefined && seg.parallelMarks > 0) {
					parts.push(`parallel=${seg.parallelMarks}`)
				}
				if (seg.label !== undefined && seg.label.length > 0) {
					parts.push(`label=${quoteIfNeeded(seg.label)}`)
				}
				lines.push(parts.join(" "))
			}
			for (const poly of geom.polygons ?? []) {
				const parts = ["poly", ...poly.vertexIds]
				if (poly.fill !== undefined && poly.fill !== "none") {
					parts.push(`fill=${poly.fill}`)
				}
				lines.push(parts.join(" "))
			}
			for (const angle of geom.angles ?? []) {
				if (angle.kind === "right") {
					const parts = ["right", angle.vertexId, angle.fromId, angle.toId]
					if (angle.label !== undefined && angle.label.length > 0) {
						parts.push(`label=${quoteIfNeeded(angle.label)}`)
					}
					lines.push(parts.join(" "))
				} else {
					const parts = ["angle", angle.vertexId, angle.fromId, angle.toId, angle.kind]
					if (angle.label !== undefined && angle.label.length > 0) {
						parts.push(`label=${quoteIfNeeded(angle.label)}`)
					}
					lines.push(parts.join(" "))
				}
			}
			return lines.join("\n")
		},
		"math-3d": (solidSpec) => {
			const lines: Array<string> = [
				`3d azimuth=${round1(solidSpec.cameraAzimuthDeg)} elevation=${round1(solidSpec.cameraElevationDeg)}`
			]
			for (const v of solidSpec.vertices) {
				const labelPart = v.labelLatex !== v.id ? ` label=${quoteIfNeeded(v.labelLatex)}` : ""
				if (v.constraint !== undefined) {
					lines.push(`vertex ${v.id} = ${format3DConstraintDsl(v.constraint)}${labelPart}`)
				} else {
					lines.push(
						`vertex ${v.id} ${round2(v.position[0])} ${round2(v.position[1])} ${round2(v.position[2])}${labelPart}`
					)
				}
			}
			for (const solid of solidSpec.curvedSolids ?? []) {
				const formatted = Math3DCurvedSolid.match(solid, {
					cone: (c) =>
						`solid cone center=${c.center[0]},${c.center[1]},${c.center[2]} r=${c.radius} h=${c.height}`,
					cylinder: (c) =>
						`solid cylinder center=${c.center[0]},${c.center[1]},${c.center[2]} r=${c.radius} h=${c.height}`,
					sphere: (s) =>
						`solid sphere center=${s.center[0]},${s.center[1]},${s.center[2]} r=${s.radius}`,
					frustum_cone: (f) =>
						`solid frustum_cone center=${f.center[0]},${f.center[1]},${f.center[2]} r=${f.radius} topR=${f.topRadius} h=${f.height}`
				})
				lines.push(formatted)
			}
			for (const edge of solidSpec.edges) {
				lines.push(`edge ${edge.from} ${edge.to} ${edge.style}`)
			}
			for (const h of solidSpec.heights ?? []) {
				const labelPart =
					h.label !== undefined && h.label.length > 0 ? ` label=${quoteIfNeeded(h.label)}` : ""
				lines.push(`height ${h.apexId} ${h.footId}${labelPart}`)
			}
			if (solidSpec.crossSection !== undefined && solidSpec.crossSection.length > 0) {
				lines.push(`plane ${solidSpec.crossSection.join(" ")}`)
			}
			for (const ang of solidSpec.angles ?? []) {
				const labelPart =
					ang.label !== undefined && ang.label.length > 0
						? ` label=${quoteIfNeeded(ang.label)}`
						: ""
				lines.push(`angle ${ang.vertexId} ${ang.fromId} ${ang.toId}${labelPart}`)
			}
			return lines.join("\n")
		}
	})
}

const stripLineComment = (raw: string): string => {
	let inQuote = false
	let quoteChar = ""
	for (let i = 0; i < raw.length; i += 1) {
		const ch = raw[i]
		const prev = i > 0 ? raw[i - 1] : ""
		if ((ch === '"' || ch === "'") && prev !== "\\") {
			if (!inQuote) {
				inQuote = true
				quoteChar = ch
			} else if (quoteChar === ch) {
				inQuote = false
			}
		} else if (!inQuote) {
			if (ch === "#" || ch === "%") {
				return raw.slice(0, i).trim()
			}
			if (ch === "/" && raw[i + 1] === "/") {
				return raw.slice(0, i).trim()
			}
		}
	}
	return raw.trim()
}

const tokenizeDslLine = (line: string): Array<string> => {
	const tokens: Array<string> = []
	let current = ""
	let inQuote = false
	let quoteChar = ""
	let parenDepth = 0

	for (let i = 0; i < line.length; i += 1) {
		const ch = line[i]
		const prev = i > 0 ? line[i - 1] : ""
		if (ch === undefined) continue
		if ((ch === '"' || ch === "'") && prev !== "\\") {
			if (!inQuote) {
				inQuote = true
				quoteChar = ch
				current += ch
				continue
			}
			if (quoteChar === ch) {
				inQuote = false
				current += ch
				continue
			}
		}
		if (!inQuote) {
			if (ch === "(") parenDepth += 1
			if (ch === ")" && parenDepth > 0) parenDepth -= 1
			if (/\s/.test(ch) && parenDepth === 0) {
				if (current.length > 0) {
					tokens.push(current)
					current = ""
				}
				continue
			}
		}
		current += ch
	}
	if (current.length > 0) {
		tokens.push(current)
	}
	return tokens
}

const unquote = (raw: string): string => {
	const trimmed = raw.trim()
	if (
		(trimmed.startsWith('"') && trimmed.endsWith('"')) ||
		(trimmed.startsWith("'") && trimmed.endsWith("'"))
	) {
		return trimmed.slice(1, -1).replace(/\\"/g, '"')
	}
	return trimmed
}

const splitArgsCsv = (raw: string): Array<string> =>
	raw
		.split(",")
		.map((s) => s.trim())
		.filter((s) => s.length > 0)

const parseKeyValAttrs = (
	tokens: ReadonlyArray<string>
): {
	readonly attrs: ReadonlyMap<string, string>
	readonly flags: ReadonlySet<string>
	readonly positional: ReadonlyArray<string>
} => {
	const attrs = new Map<string, string>()
	const flags = new Set<string>()
	const positional: Array<string> = []

	for (const tok of tokens) {
		const eqIdx = tok.indexOf("=")
		if (eqIdx > 0 && !tok.startsWith("=")) {
			const k = tok.slice(0, eqIdx).trim().toLowerCase()
			const v = unquote(tok.slice(eqIdx + 1))
			attrs.set(k, v)
		} else {
			flags.add(tok.toLowerCase())
			positional.push(unquote(tok))
		}
	}
	return { attrs, flags, positional }
}

const parseFiniteNumber = (raw: string | undefined): number | null => {
	if (raw === undefined) return null
	const n = Number(raw.trim())
	return Number.isFinite(n) ? n : null
}

const parsePointConstraintExpr = (expr: string): MathGeometryPointConstraint | null => {
	const match = /^([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)$/.exec(expr.trim())
	if (match === null) return null
	const fnName = (match[1] ?? "").toLowerCase()
	const args = splitArgsCsv(match[2] ?? "")

	if ((fnName === "midpoint" || fnName === "mid") && args.length >= 2) {
		const aId = args[0]
		const bId = args[1]
		if (aId && bId) return { _tag: "midpoint", aId, bId }
	}
	if (fnName === "ratio" && args.length >= 3) {
		const aId = args[0]
		const bId = args[1]
		const t = parseFiniteNumber(args[2])
		if (aId && bId && t !== null) return { _tag: "ratio", aId, bId, t }
	}
	if (
		(fnName === "foot" || fnName === "perp_foot" || fnName === "perpendicular_foot") &&
		args.length >= 3
	) {
		const pointId = args[0]
		const lineAId = args[1]
		const lineBId = args[2]
		if (pointId && lineAId && lineBId) {
			return { _tag: "perpendicular_foot", pointId, lineAId, lineBId }
		}
	}
	if (fnName === "on_circle" && args.length >= 2) {
		const circleId = args[0]
		const angleDeg = parseFiniteNumber(args[1])
		if (circleId && angleDeg !== null) {
			return { _tag: "on_circle", circleId, angleDeg }
		}
	}
	if (
		(fnName === "intersection" || fnName === "intersection_ll" || fnName === "intersect") &&
		args.length >= 4
	) {
		const [a1Id, a2Id, b1Id, b2Id] = args
		if (a1Id && a2Id && b1Id && b2Id) {
			return { _tag: "intersection_ll", a1Id, a2Id, b1Id, b2Id }
		}
	}
	if ((fnName === "parallel" || fnName === "parallel_offset") && args.length >= 3) {
		const [baseId, vecFromId, vecToId] = args
		if (baseId && vecFromId && vecToId) {
			return { _tag: "parallel_offset", baseId, vecFromId, vecToId }
		}
	}
	if (fnName === "circumcenter" && args.length >= 3) {
		const [aId, bId, cId] = args
		if (aId && bId && cId) {
			return { _tag: "circumcenter", aId, bId, cId }
		}
	}
	return null
}

const parse3DConstraintExpr = (expr: string): Math3DVertexConstraint | null => {
	const match = /^([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)$/.exec(expr.trim())
	if (match === null) return null
	const fnName = (match[1] ?? "").toLowerCase()
	const args = splitArgsCsv(match[2] ?? "")

	if ((fnName === "midpoint" || fnName === "mid") && args.length >= 2) {
		const [aId, bId] = args
		if (aId && bId) return { _tag: "midpoint", aId, bId }
	}
	if (fnName === "ratio" && args.length >= 3) {
		const [aId, bId, rawT] = args
		const t = parseFiniteNumber(rawT)
		if (aId && bId && t !== null) return { _tag: "ratio", aId, bId, t }
	}
	if (fnName === "centroid" && args.length >= 2) {
		return { _tag: "centroid", vertexIds: args }
	}
	return null
}

const parseTupleCoords = (raw: string): Array<number> | null => {
	const cleaned = raw.trim().replace(/^\(/, "").replace(/\)$/, "")
	const parts = cleaned
		.split(",")
		.map((p) => parseFiniteNumber(p))
		.filter((n): n is number => n !== null)
	return parts.length > 0 ? parts : null
}

export function parseGeometryDsl(
	input: string,
	defaultMode: "math-geometry" | "math-3d" = "math-geometry"
): GeometryDslParseResult {
	const rawLines = input.split(/\r?\n/)
	let mode: "math-geometry" | "math-3d" = defaultMode
	let modeExplicit = false
	let sawTikzCoords = false

	let preset2D: MathGeometryPresetKind = "custom"
	const points2D: Array<MathGeometryPoint> = []
	const segments2D: Array<MathGeometrySegment> = []
	const polygons2D: Array<MathGeometryPolygon> = []
	const circles2D: Array<MathGeometryCircle> = []
	const angles2D: Array<MathGeometryAngle> = []
	let showGrid2D: boolean | undefined

	let preset3D: Math3DPresetKind = "custom"
	const vertices3D: Array<Math3DVertex> = []
	const edges3D: Array<Math3DEdge> = []
	const curvedSolids3D: Array<Math3DCurvedSolid> = []
	const heights3D: Array<{
		readonly apexId: string
		readonly footId: string
		readonly label?: string | undefined
	}> = []
	const angles3D: Array<{
		readonly vertexId: string
		readonly fromId: string
		readonly toId: string
		readonly label?: string | undefined
	}> = []
	let crossSection3D: Array<string> = []
	let cameraAzimuthDeg = 35
	let cameraElevationDeg = 24

	const errors: Array<GeometryDslError> = []
	let pendingTkzConstraint: MathGeometryPointConstraint | null = null
	let anonCounter = 1

	const upsertPoint2D = (pt: MathGeometryPoint) => {
		const idx = points2D.findIndex((p) => p.id === pt.id)
		if (idx >= 0) {
			points2D[idx] = pt
		} else {
			points2D.push(pt)
		}
	}

	const upsertVertex3D = (v: Math3DVertex) => {
		const idx = vertices3D.findIndex((x) => x.id === v.id)
		if (idx >= 0) {
			vertices3D[idx] = v
		} else {
			vertices3D.push(v)
		}
	}

	const nextSegId = (from: string, to: string): string => {
		const base = `s_${from.toLowerCase()}${to.toLowerCase()}`
		let candidate = base
		let suffix = 2
		while (segments2D.some((s) => s.id === candidate)) {
			candidate = `${base}_${suffix++}`
		}
		return candidate
	}

	const addSegment2DIfNew = (seg: MathGeometrySegment) => {
		const existingIdx = segments2D.findIndex(
			(s) => (s.from === seg.from && s.to === seg.to) || (s.from === seg.to && s.to === seg.from)
		)
		if (existingIdx >= 0) {
			const existing = segments2D[existingIdx]!
			segments2D[existingIdx] = {
				...existing,
				style: seg.style,
				...(seg.tickCount !== undefined ? { tickCount: seg.tickCount } : {}),
				...(seg.parallelMarks !== undefined ? { parallelMarks: seg.parallelMarks } : {}),
				...(seg.label !== undefined ? { label: seg.label } : {})
			}
		} else {
			segments2D.push(seg)
		}
	}

	const seed2DPreset = (preset: Exclude<MathGeometryPresetKind, "custom">) => {
		const p = makeMathGeometryPreset(preset)
		preset2D = preset
		points2D.splice(0, points2D.length, ...p.points)
		segments2D.splice(0, segments2D.length, ...p.segments)
		polygons2D.splice(0, polygons2D.length, ...(p.polygons ?? []))
		circles2D.splice(0, circles2D.length, ...(p.circles ?? []))
		angles2D.splice(0, angles2D.length, ...(p.angles ?? []))
		showGrid2D = p.showGrid
	}

	const seed3DPreset = (preset: Exclude<Math3DPresetKind, "custom">) => {
		const p = makeMath3DPreset(preset)
		preset3D = preset
		vertices3D.splice(0, vertices3D.length, ...p.vertices)
		edges3D.splice(0, edges3D.length, ...p.edges)
		curvedSolids3D.splice(0, curvedSolids3D.length, ...(p.curvedSolids ?? []))
		heights3D.splice(0, heights3D.length, ...(p.heights ?? []))
		angles3D.splice(0, angles3D.length, ...(p.angles ?? []))
		crossSection3D = [...(p.crossSection ?? [])]
		cameraAzimuthDeg = p.cameraAzimuthDeg
		cameraElevationDeg = p.cameraElevationDeg
	}

	const ensure2DCoordPoint = (token: string): string | null => {
		const trimmed = token.trim()
		if (trimmed.length === 0) return null
		if (trimmed.includes(",")) {
			const coords = parseTupleCoords(trimmed)
			if (coords !== null && coords.length >= 2) {
				const id = `P${anonCounter++}`
				upsertPoint2D({ id, x: coords[0]!, y: coords[1]!, showDot: false })
				return id
			}
		}
		return trimmed
	}

	const statements: Array<{ readonly lineNum: number; readonly cleaned: string }> = []
	for (let lineIdx = 0; lineIdx < rawLines.length; lineIdx += 1) {
		const rawCleaned = stripLineComment(rawLines[lineIdx] ?? "")
		if (rawCleaned.length === 0) {
			continue
		}
		const chunks = rawCleaned.startsWith("\\")
			? rawCleaned
					.split(/;\s*(?=\\)/)
					.map((s) => s.trim())
					.filter((s) => s.length > 0)
			: [rawCleaned]
		for (const chunk of chunks) {
			statements.push({ lineNum: lineIdx + 1, cleaned: chunk })
		}
	}

	for (const { lineNum, cleaned } of statements) {
		if (
			cleaned.startsWith("\\begin{tikzpicture}") ||
			cleaned.startsWith("\\end{tikzpicture}") ||
			cleaned.startsWith("\\usetikzlibrary") ||
			cleaned.startsWith("\\tkzInit") ||
			cleaned.startsWith("\\tkzClip")
		) {
			continue
		}

		if (cleaned.startsWith("\\")) {
			mode = "math-geometry"
			modeExplicit = true

			// Support chained \tkzDefMidPoint(B,C)\tkzGetPoint{M} or separate lines
			let remaining = cleaned
			let handledTkz = false

			const midMatch = /\\tkzDefMidPoint\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)/.exec(remaining)
			if (midMatch !== null) {
				sawTikzCoords = true
				pendingTkzConstraint = {
					_tag: "midpoint",
					aId: midMatch[1]!.trim(),
					bId: midMatch[2]!.trim()
				}
				remaining = remaining.replace(midMatch[0], "").trim()
				handledTkz = true
			}

			const projMatch =
				/\\tkzDefPointBy\s*\[\s*projection\s*=\s*onto\s+([^\s-]+)\s*--\s*([^\]]+)\s*\]\s*\(\s*([^)]+)\s*\)/.exec(
					remaining
				)
			if (projMatch !== null) {
				sawTikzCoords = true
				pendingTkzConstraint = {
					_tag: "perpendicular_foot",
					pointId: projMatch[3]!.trim(),
					lineAId: projMatch[1]!.trim(),
					lineBId: projMatch[2]!.trim()
				}
				remaining = remaining.replace(projMatch[0], "").trim()
				handledTkz = true
			}

			const circumMatch =
				/\\tkzDefCircle\s*\[\s*circum\s*\]\s*\(\s*([^,)]+)\s*,\s*([^,)]+)\s*,\s*([^)]+)\s*\)/.exec(
					remaining
				)
			if (circumMatch !== null) {
				sawTikzCoords = true
				pendingTkzConstraint = {
					_tag: "circumcenter",
					aId: circumMatch[1]!.trim(),
					bId: circumMatch[2]!.trim(),
					cId: circumMatch[3]!.trim()
				}
				remaining = remaining.replace(circumMatch[0], "").trim()
				handledTkz = true
			}

			const getPointMatch = /\\tkzGetPoint\s*\{\s*([^}]+)\s*\}/.exec(remaining)
			if (getPointMatch !== null) {
				const id = getPointMatch[1]!.trim()
				if (pendingTkzConstraint !== null) {
					upsertPoint2D({
						id,
						x: 200,
						y: 140,
						label: id,
						showDot: true,
						constraint: pendingTkzConstraint
					})
					pendingTkzConstraint = null
				}
				remaining = remaining.replace(getPointMatch[0], "").trim()
				handledTkz = true
			}

			if (handledTkz && (remaining.length === 0 || remaining === ";")) {
				continue
			}

			const coordMatch =
				/^\\coordinate(?:\s*\[([^\]]*)\])?\s*\(\s*([^)]+)\s*\)\s+at\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*;?$/.exec(
					remaining
				)
			if (coordMatch !== null) {
				sawTikzCoords = true
				const id = coordMatch[2]!.trim()
				const x = parseFiniteNumber(coordMatch[3])
				const y = parseFiniteNumber(coordMatch[4])
				if (x === null || y === null) {
					errors.push({ line: lineNum, message: "Invalid \\coordinate coordinates" })
					continue
				}
				upsertPoint2D({ id, x, y, label: id, showDot: true })
				continue
			}

			const tkzPointMatch =
				/^\\tkzDefPoint(?:\s*\[([^\]]*)\])?\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*\{\s*([^}]+)\s*\}\s*;?$/.exec(
					remaining
				)
			if (tkzPointMatch !== null) {
				sawTikzCoords = true
				const x = parseFiniteNumber(tkzPointMatch[2])
				const y = parseFiniteNumber(tkzPointMatch[3])
				const id = tkzPointMatch[4]!.trim()
				if (x === null || y === null) {
					errors.push({ line: lineNum, message: "Invalid \\tkzDefPoint coordinates" })
					continue
				}
				upsertPoint2D({ id, x, y, label: id, showDot: true })
				continue
			}

			const tkzPointsMatch = /^\\tkzDefPoints\s*\{\s*([^}]+)\s*\}\s*;?$/.exec(remaining)
			if (tkzPointsMatch !== null) {
				sawTikzCoords = true
				const items = tkzPointsMatch[1]!.split(",")
				let bad = false
				for (const item of items) {
					const parts = item.trim().split("/")
					if (parts.length !== 3) {
						bad = true
						break
					}
					const x = parseFiniteNumber(parts[0])
					const y = parseFiniteNumber(parts[1])
					const id = parts[2]!.trim()
					if (x === null || y === null || id.length === 0) {
						bad = true
						break
					}
					upsertPoint2D({ id, x, y, label: id, showDot: true })
				}
				if (bad) {
					errors.push({ line: lineNum, message: "Invalid \\tkzDefPoints entry" })
				}
				continue
			}

			const drawCircleMatch =
				/^\\draw(?:\s*\[([^\]]*)\])?\s*\(\s*([^)]+)\s*\)\s+circle\s*(?:\(\s*([^)]+)\s*\)|\[\s*radius\s*=\s*([^\]]+)\s*\])\s*;?$/.exec(
					remaining
				)
			if (drawCircleMatch !== null) {
				sawTikzCoords = true
				const opts = (drawCircleMatch[1] ?? "").toLowerCase()
				const centerRaw = drawCircleMatch[2]!.trim()
				const centerId = ensure2DCoordPoint(centerRaw)
				const radius = parseFiniteNumber(drawCircleMatch[3] ?? drawCircleMatch[4])
				if (centerId === null || radius === null || radius <= 0) {
					errors.push({ line: lineNum, message: "Invalid \\draw circle specification" })
					continue
				}
				const style: "solid" | "dashed" =
					opts.includes("dashed") || opts.includes("dotted") ? "dashed" : "solid"
				circles2D.push({
					id: `c_${circles2D.length + 1}`,
					centerId,
					radius,
					style
				})
				continue
			}

			const drawPathMatch = /^\\draw(?:\s*\[([^\]]*)\])?\s+(.+?)\s*;?$/.exec(remaining)
			if (drawPathMatch !== null) {
				sawTikzCoords = true
				const opts = (drawPathMatch[1] ?? "").toLowerCase()
				const style: "solid" | "dashed" =
					opts.includes("dashed") || opts.includes("dotted") ? "dashed" : "solid"
				const body = drawPathMatch[2]!
				const chainTokens = body
					.split(/\s*--\s*/)
					.map((part) => part.trim())
					.filter((part) => part.length > 0)
				const hasCycle = chainTokens[chainTokens.length - 1]?.toLowerCase() === "cycle"
				const nodeTokens = hasCycle ? chainTokens.slice(0, -1) : chainTokens
				const vertexIds: Array<string> = []
				for (const nodeTok of nodeTokens) {
					const paren = /^\(\s*([^)]+)\s*\)$/.exec(nodeTok)
					const id = ensure2DCoordPoint(paren !== null ? paren[1]! : nodeTok)
					if (id !== null) {
						vertexIds.push(id)
					}
				}
				if (vertexIds.length < 2) {
					errors.push({ line: lineNum, message: "Invalid \\draw path" })
					continue
				}
				for (let i = 0; i < vertexIds.length - 1; i += 1) {
					const from = vertexIds[i]!
					const to = vertexIds[i + 1]!
					addSegment2DIfNew({ id: nextSegId(from, to), from, to, style })
				}
				if (hasCycle && vertexIds.length >= 3) {
					const from = vertexIds[vertexIds.length - 1]!
					const to = vertexIds[0]!
					addSegment2DIfNew({ id: nextSegId(from, to), from, to, style })
					polygons2D.push({
						id: `p_${polygons2D.length + 1}`,
						vertexIds,
						fill: "none"
					})
				}
				continue
			}

			const tkzSegMatch = /^\\tkzDrawSegments?(?:\s*\[([^\]]*)\])?\s*\(\s*([^)]+)\s*\)\s*;?$/.exec(
				remaining
			)
			if (tkzSegMatch !== null) {
				sawTikzCoords = true
				const opts = (tkzSegMatch[1] ?? "").toLowerCase()
				const style: "solid" | "dashed" =
					opts.includes("dashed") || opts.includes("dotted") ? "dashed" : "solid"
				const pairs = tkzSegMatch[2]!.trim().split(/\s+/)
				for (const pair of pairs) {
					const pts = splitArgsCsv(pair)
					if (pts.length >= 2) {
						const from = pts[0]!
						const to = pts[1]!
						addSegment2DIfNew({ id: nextSegId(from, to), from, to, style })
					}
				}
				continue
			}

			const tkzPolyMatch = /^\\tkzDrawPolygon(?:\s*\[([^\]]*)\])?\s*\(\s*([^)]+)\s*\)\s*;?$/.exec(
				remaining
			)
			if (tkzPolyMatch !== null) {
				sawTikzCoords = true
				const opts = (tkzPolyMatch[1] ?? "").toLowerCase()
				const style: "solid" | "dashed" =
					opts.includes("dashed") || opts.includes("dotted") ? "dashed" : "solid"
				const pts = splitArgsCsv(tkzPolyMatch[2]!)
				if (pts.length < 3) {
					errors.push({ line: lineNum, message: "Invalid \\tkzDrawPolygon vertices" })
					continue
				}
				for (let i = 0; i < pts.length; i += 1) {
					const from = pts[i]!
					const to = pts[(i + 1) % pts.length]!
					addSegment2DIfNew({ id: nextSegId(from, to), from, to, style })
				}
				polygons2D.push({
					id: `p_${polygons2D.length + 1}`,
					vertexIds: pts,
					fill: "none"
				})
				continue
			}

			const tkzCircleMatch =
				/^\\tkzDrawCircle(?:\s*\[([^\]]*)\])?\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*;?$/.exec(
					remaining
				)
			if (tkzCircleMatch !== null) {
				sawTikzCoords = true
				const opts = tkzCircleMatch[1] ?? ""
				const optsLower = opts.toLowerCase()
				const style: "solid" | "dashed" =
					optsLower.includes("dashed") || optsLower.includes("dotted") ? "dashed" : "solid"
				const centerId = tkzCircleMatch[2]!.trim()
				const arg2 = tkzCircleMatch[3]!.trim()
				const maybeR = parseFiniteNumber(arg2)
				if (/\bR\b/.test(opts) || maybeR !== null) {
					if (maybeR === null || maybeR <= 0) {
						errors.push({ line: lineNum, message: "Invalid \\tkzDrawCircle radius" })
						continue
					}
					circles2D.push({
						id: `c_${circles2D.length + 1}`,
						centerId,
						radius: maybeR,
						style
					})
				} else {
					circles2D.push({
						id: `c_${circles2D.length + 1}`,
						centerId,
						throughPointId: arg2,
						style
					})
				}
				continue
			}

			const tkzRightMatch =
				/^\\tkzMarkRightAngle(?:\s*\[[^\]]*\])?\s*\(\s*([^,)]+)\s*,\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*;?$/.exec(
					remaining
				)
			if (tkzRightMatch !== null) {
				angles2D.push({
					id: `ang_${angles2D.length + 1}`,
					vertexId: tkzRightMatch[2]!.trim(),
					fromId: tkzRightMatch[1]!.trim(),
					toId: tkzRightMatch[3]!.trim(),
					kind: "right"
				})
				continue
			}

			const tkzAngleMatch =
				/^\\tkzMarkAngle(?:\s*\[[^\]]*\])?\s*\(\s*([^,)]+)\s*,\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*;?$/.exec(
					remaining
				)
			if (tkzAngleMatch !== null) {
				angles2D.push({
					id: `ang_${angles2D.length + 1}`,
					vertexId: tkzAngleMatch[2]!.trim(),
					fromId: tkzAngleMatch[1]!.trim(),
					toId: tkzAngleMatch[3]!.trim(),
					kind: "arc"
				})
				continue
			}

			if (
				/^\\tkzDrawPoints/.test(remaining) ||
				/^\\tkzLabelPoints/.test(remaining) ||
				/^\\tkzLabelPoint/.test(remaining) ||
				/^\\node/.test(remaining)
			) {
				const nodeMatch =
					/^\\node(?:\s*\[([^\]]*)\])?(?:\s*\(([^)]+)\))?\s+at\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*\{([^}]*)\}\s*;?$/.exec(
						remaining
					)
				if (nodeMatch !== null) {
					sawTikzCoords = true
					const x = parseFiniteNumber(nodeMatch[3])
					const y = parseFiniteNumber(nodeMatch[4])
					const rawLabel = (nodeMatch[5] ?? "").trim()
					const cleanLabel = formatSvgLatexLabel(rawLabel)
					const id = (nodeMatch[2] ?? cleanLabel) || `N${anonCounter++}`
					if (x !== null && y !== null) {
						upsertPoint2D({
							id,
							x,
							y,
							label: rawLabel.length > 0 ? rawLabel : id,
							showDot: true
						})
					}
				}
				continue
			}

			errors.push({ line: lineNum, message: `Unsupported TikZ/tkz command: ${cleaned}` })
			continue
		}

		const tokens = tokenizeDslLine(cleaned)
		if (tokens.length === 0) continue
		const cmd = tokens[0]!.toLowerCase()
		const rest = tokens.slice(1)

		if (cmd === "2d") {
			mode = "math-geometry"
			modeExplicit = true
			const { attrs, positional } = parseKeyValAttrs(rest)
			const presetArg = attrs.get("preset") ?? positional[0]
			if (presetArg !== undefined && is2DPreset(presetArg)) {
				seed2DPreset(presetArg)
			}
			continue
		}

		if (cmd === "3d") {
			mode = "math-3d"
			modeExplicit = true
			const { attrs, positional } = parseKeyValAttrs(rest)
			const presetArg =
				attrs.get("preset") ??
				(positional[0] && is3DPreset(positional[0]) ? positional[0] : undefined)
			if (presetArg !== undefined && is3DPreset(presetArg)) {
				seed3DPreset(presetArg)
			}
			const az = parseFiniteNumber(
				attrs.get("azimuth") ?? attrs.get("az") ?? (!presetArg ? positional[0] : undefined)
			)
			const el = parseFiniteNumber(
				attrs.get("elevation") ?? attrs.get("el") ?? (!presetArg ? positional[1] : undefined)
			)
			if (az !== null) cameraAzimuthDeg = az
			if (el !== null) cameraElevationDeg = el
			continue
		}

		if (cmd === "preset") {
			const name = rest[0]
			if (name !== undefined && is3DPreset(name)) {
				mode = "math-3d"
				modeExplicit = true
				seed3DPreset(name)
				continue
			}
			if (name !== undefined && is2DPreset(name)) {
				mode = "math-geometry"
				modeExplicit = true
				seed2DPreset(name)
				continue
			}
			errors.push({ line: lineNum, message: `Unknown preset: ${name ?? ""}` })
			continue
		}

		if (cmd === "grid") {
			if (!modeExplicit) mode = "math-geometry"
			const arg = rest[0]?.toLowerCase()
			showGrid2D = arg !== "off" && arg !== "false" && arg !== "0"
			continue
		}

		if (cmd === "point") {
			if (!modeExplicit) mode = "math-geometry"
			if (rest.length < 2) {
				errors.push({
					line: lineNum,
					message: "point requires an id and coordinates or constraint"
				})
				continue
			}
			const id = rest[0]!
			const eqPos = rest.indexOf("=")
			let constraint: MathGeometryPointConstraint | undefined
			let xVal = 200
			let yVal = 140
			let attrStartIdx = 1

			if (eqPos === 1 && rest[2] !== undefined) {
				const parsedConstraint = parsePointConstraintExpr(rest[2]!)
				if (parsedConstraint === null) {
					errors.push({ line: lineNum, message: `Invalid constraint expression: ${rest[2]}` })
					continue
				}
				constraint = parsedConstraint
				attrStartIdx = 3
			} else if (rest[1]!.includes("(")) {
				const maybeConstraint = parsePointConstraintExpr(rest[1]!)
				if (maybeConstraint !== null) {
					constraint = maybeConstraint
					attrStartIdx = 2
				} else {
					const tuple = parseTupleCoords(rest[1]!)
					if (tuple === null || tuple.length < 2) {
						errors.push({ line: lineNum, message: `Invalid point coordinates: ${rest[1]}` })
						continue
					}
					xVal = tuple[0]!
					yVal = tuple[1]!
					attrStartIdx = 2
				}
			} else {
				const maybeX = parseFiniteNumber(rest[1]?.replace(/,$/, ""))
				const maybeY = parseFiniteNumber(rest[2]?.replace(/,$/, ""))
				if (maybeX !== null && maybeY !== null) {
					xVal = maybeX
					yVal = maybeY
					attrStartIdx = 3
				} else {
					errors.push({ line: lineNum, message: `Invalid point coordinates for ${id}` })
					continue
				}
			}

			const { attrs } = parseKeyValAttrs(rest.slice(attrStartIdx))
			const label = attrs.get("label") ?? id
			const rawPos = attrs.get("pos") ?? attrs.get("labelpos")
			const labelPos = rawPos !== undefined && isLabelPos(rawPos) ? rawPos : undefined
			const rawDot = attrs.get("dot") ?? attrs.get("showdot")
			const showDot = rawDot !== undefined ? rawDot !== "false" && rawDot !== "0" : true

			upsertPoint2D({
				id,
				x: xVal,
				y: yVal,
				label,
				showDot,
				...(labelPos !== undefined ? { labelPos } : {}),
				...(constraint !== undefined ? { constraint } : {})
			})
			continue
		}

		if (cmd === "circle") {
			if (!modeExplicit) mode = "math-geometry"
			if (rest.length < 2) {
				errors.push({
					line: lineNum,
					message: "circle requires center and radius or through point"
				})
				continue
			}
			let id = ""
			let centerId = ""
			let attrTokens: ReadonlyArray<string> = []

			const { attrs, flags, positional } = parseKeyValAttrs(rest)
			if (attrs.has("center")) {
				centerId = attrs.get("center")!
				id = positional[0] ?? `c_${circles2D.length + 1}`
				attrTokens = rest
			} else if (positional.length >= 3) {
				id = positional[0]!
				centerId = positional[1]!
				attrTokens = rest.slice(2)
			} else if (positional.length === 2) {
				centerId = positional[0]!
				id = `c_${circles2D.length + 1}`
				attrTokens = rest.slice(1)
			} else {
				errors.push({ line: lineNum, message: "Invalid circle arguments" })
				continue
			}

			const tailParsed = parseKeyValAttrs(attrTokens)
			const rVal = parseFiniteNumber(
				attrs.get("r") ?? attrs.get("radius") ?? tailParsed.positional[0]
			)
			const throughPointId = attrs.get("through") ?? attrs.get("throughpointid")
			if (rVal === null && throughPointId === undefined) {
				errors.push({
					line: lineNum,
					message: `Circle ${id} requires r=<radius> or through=<point>`
				})
				continue
			}
			const style: "solid" | "dashed" =
				flags.has("dashed") || attrs.get("style") === "dashed" ? "dashed" : "solid"
			const arcRaw = attrs.get("arc")
			let startAngleDeg: number | undefined
			let endAngleDeg: number | undefined
			if (arcRaw !== undefined) {
				const arcParts = splitArgsCsv(arcRaw)
				const s = parseFiniteNumber(arcParts[0])
				const e = parseFiniteNumber(arcParts[1])
				if (s !== null && e !== null) {
					startAngleDeg = s
					endAngleDeg = e
				}
			}
			const label = attrs.get("label")
			circles2D.push({
				id,
				centerId,
				style,
				...(rVal !== null ? { radius: rVal } : {}),
				...(throughPointId !== undefined ? { throughPointId } : {}),
				...(startAngleDeg !== undefined ? { startAngleDeg } : {}),
				...(endAngleDeg !== undefined ? { endAngleDeg } : {}),
				...(label !== undefined ? { label } : {})
			})
			continue
		}

		if (cmd === "seg" || cmd === "segment") {
			if (!modeExplicit) mode = "math-geometry"
			if (rest.length < 1) {
				errors.push({ line: lineNum, message: "seg requires endpoints" })
				continue
			}
			let from = ""
			let to = ""
			let attrStart = 2
			if (rest[0]!.includes("-") && !rest[0]!.includes("=")) {
				const parts = rest[0]!.split("-").map((s) => s.trim())
				if (parts.length < 2 || !parts[0] || !parts[1]) {
					errors.push({ line: lineNum, message: `Invalid segment endpoint pair: ${rest[0]}` })
					continue
				}
				from = parts[0]
				to = parts[1]
				attrStart = 1
			} else if (rest.length >= 2) {
				from = rest[0]!
				to = rest[1]!
				attrStart = 2
			} else {
				errors.push({ line: lineNum, message: "seg requires from and to points" })
				continue
			}
			const { attrs, flags } = parseKeyValAttrs(rest.slice(attrStart))
			const style: "solid" | "dashed" =
				flags.has("dashed") || attrs.get("style") === "dashed" ? "dashed" : "solid"
			const tickNum = parseFiniteNumber(attrs.get("tick") ?? attrs.get("ticks"))
			const tickCount = tickNum === 1 || tickNum === 2 || tickNum === 3 ? tickNum : undefined
			const parallelNum = parseFiniteNumber(attrs.get("parallel"))
			const parallelMarks = parallelNum === 1 || parallelNum === 2 ? parallelNum : undefined
			const label = attrs.get("label")
			const segId = attrs.get("id") ?? nextSegId(from, to)

			addSegment2DIfNew({
				id: segId,
				from,
				to,
				style,
				...(tickCount !== undefined ? { tickCount } : {}),
				...(parallelMarks !== undefined ? { parallelMarks } : {}),
				...(label !== undefined ? { label } : {})
			})
			continue
		}

		if (cmd === "poly" || cmd === "polygon") {
			if (!modeExplicit) mode = "math-geometry"
			const { attrs, positional } = parseKeyValAttrs(rest)
			const vertexIds = positional.flatMap((tok) =>
				tok
					.split(/[-,]/)
					.map((s) => s.trim())
					.filter((s) => s.length > 0)
			)
			if (vertexIds.length < 3) {
				errors.push({ line: lineNum, message: "poly requires at least 3 vertex IDs" })
				continue
			}
			const fillRaw = attrs.get("fill")
			const fill = fillRaw !== undefined && isFillKind(fillRaw) ? fillRaw : undefined
			polygons2D.push({
				id: attrs.get("id") ?? `p_${polygons2D.length + 1}`,
				vertexIds,
				...(fill !== undefined ? { fill } : {})
			})
			continue
		}

		if (cmd === "right") {
			if (!modeExplicit) mode = "math-geometry"
			const { attrs, positional } = parseKeyValAttrs(rest)
			if (positional.length < 3) {
				errors.push({ line: lineNum, message: "right requires vertexId, fromId, toId" })
				continue
			}
			const label = attrs.get("label")
			angles2D.push({
				id: attrs.get("id") ?? `ang_${angles2D.length + 1}`,
				vertexId: positional[0]!,
				fromId: positional[1]!,
				toId: positional[2]!,
				kind: "right",
				...(label !== undefined ? { label } : {})
			})
			continue
		}

		if (cmd === "angle") {
			const { attrs, flags, positional } = parseKeyValAttrs(rest)
			if (positional.length < 3) {
				errors.push({ line: lineNum, message: "angle requires vertexId, fromId, toId" })
				continue
			}
			const label = attrs.get("label")
			if (mode === "math-3d") {
				angles3D.push({
					vertexId: positional[0]!,
					fromId: positional[1]!,
					toId: positional[2]!,
					...(label !== undefined ? { label } : {})
				})
				continue
			}
			const kindRaw = (
				attrs.get("kind") ??
				(flags.has("right") ? "right" : flags.has("double-arc") ? "double-arc" : "arc")
			).toLowerCase()
			const kind: "arc" | "double-arc" | "right" =
				kindRaw === "right" ? "right" : kindRaw === "double-arc" ? "double-arc" : "arc"
			angles2D.push({
				id: attrs.get("id") ?? `ang_${angles2D.length + 1}`,
				vertexId: positional[0]!,
				fromId: positional[1]!,
				toId: positional[2]!,
				kind,
				...(label !== undefined ? { label } : {})
			})
			continue
		}

		if (cmd === "vertex") {
			if (!modeExplicit) mode = "math-3d"
			if (rest.length < 2) {
				errors.push({
					line: lineNum,
					message: "vertex requires an id and coordinates or constraint"
				})
				continue
			}
			const id = rest[0]!
			const eqPos = rest.indexOf("=")
			let constraint: Math3DVertexConstraint | undefined
			let pos: readonly [number, number, number] = [0, 0, 0]
			let attrStartIdx = 1

			if (eqPos === 1 && rest[2] !== undefined) {
				const parsedConstraint = parse3DConstraintExpr(rest[2]!)
				if (parsedConstraint === null) {
					errors.push({ line: lineNum, message: `Invalid 3D constraint: ${rest[2]}` })
					continue
				}
				constraint = parsedConstraint
				attrStartIdx = 3
			} else if (rest[1]!.includes("(")) {
				const maybeConstraint = parse3DConstraintExpr(rest[1]!)
				if (maybeConstraint !== null) {
					constraint = maybeConstraint
					attrStartIdx = 2
				} else {
					const tuple = parseTupleCoords(rest[1]!)
					if (tuple === null || tuple.length < 3) {
						errors.push({ line: lineNum, message: `Invalid 3D coordinates: ${rest[1]}` })
						continue
					}
					pos = [tuple[0]!, tuple[1]!, tuple[2]!]
					attrStartIdx = 2
				}
			} else {
				const x = parseFiniteNumber(rest[1]?.replace(/,$/, ""))
				const y = parseFiniteNumber(rest[2]?.replace(/,$/, ""))
				const z = parseFiniteNumber(rest[3]?.replace(/,$/, ""))
				if (x === null || y === null || z === null) {
					errors.push({ line: lineNum, message: `Invalid 3D coordinates for vertex ${id}` })
					continue
				}
				pos = [x, y, z]
				attrStartIdx = 4
			}

			const { attrs } = parseKeyValAttrs(rest.slice(attrStartIdx))
			const labelLatex = attrs.get("label") ?? id
			upsertVertex3D({
				id,
				position: pos,
				labelLatex,
				...(constraint !== undefined ? { constraint } : {})
			})
			continue
		}

		if (cmd === "edge") {
			if (!modeExplicit) mode = "math-3d"
			let from = ""
			let to = ""
			let attrStart = 2
			if (rest[0] !== undefined && rest[0].includes("-") && !rest[0].includes("=")) {
				const parts = rest[0].split("-").map((s) => s.trim())
				if (parts.length < 2 || !parts[0] || !parts[1]) {
					errors.push({ line: lineNum, message: `Invalid edge endpoints: ${rest[0]}` })
					continue
				}
				from = parts[0]
				to = parts[1]
				attrStart = 1
			} else if (rest.length >= 2) {
				from = rest[0]!
				to = rest[1]!
				attrStart = 2
			} else {
				errors.push({ line: lineNum, message: "edge requires from and to vertex IDs" })
				continue
			}
			const { attrs, flags } = parseKeyValAttrs(rest.slice(attrStart))
			const rawStyle =
				attrs.get("style") ??
				(flags.has("dashed") ? "dashed" : flags.has("auto") ? "auto" : "solid")
			const style: "solid" | "dashed" | "auto" =
				rawStyle === "dashed" ? "dashed" : rawStyle === "auto" ? "auto" : "solid"
			edges3D.push({ from, to, style })
			continue
		}

		if (cmd === "height") {
			if (!modeExplicit) mode = "math-3d"
			const { attrs, positional } = parseKeyValAttrs(rest)
			if (positional.length < 2) {
				errors.push({ line: lineNum, message: "height requires apexId and footId" })
				continue
			}
			const label = attrs.get("label")
			heights3D.push({
				apexId: positional[0]!,
				footId: positional[1]!,
				...(label !== undefined ? { label } : {})
			})
			continue
		}

		if (cmd === "plane") {
			if (!modeExplicit) mode = "math-3d"
			const vertexIds = rest.flatMap((tok) =>
				tok
					.split(/[-,]/)
					.map((s) => s.trim())
					.filter((s) => s.length > 0)
			)
			if (vertexIds.length < 3) {
				errors.push({ line: lineNum, message: "plane requires at least 3 vertex IDs" })
				continue
			}
			crossSection3D = vertexIds
			continue
		}

		if (cmd === "solid") {
			if (!modeExplicit) mode = "math-3d"
			const kind = (rest[0] ?? "").toLowerCase()
			const { attrs } = parseKeyValAttrs(rest.slice(1))
			const centerParts = splitArgsCsv(attrs.get("center") ?? "0,0,0")
			const cx = parseFiniteNumber(centerParts[0]) ?? 0
			const cy = parseFiniteNumber(centerParts[1]) ?? 0
			const cz = parseFiniteNumber(centerParts[2]) ?? 0
			const r = parseFiniteNumber(attrs.get("r") ?? attrs.get("radius")) ?? 1.5
			const h = parseFiniteNumber(attrs.get("h") ?? attrs.get("height")) ?? 2.6
			const topR = parseFiniteNumber(attrs.get("topr") ?? attrs.get("topradius")) ?? 0.9

			if (kind === "cone") {
				curvedSolids3D.push({ _tag: "cone", center: [cx, cy, cz], radius: r, height: h })
			} else if (kind === "cylinder") {
				curvedSolids3D.push({ _tag: "cylinder", center: [cx, cy, cz], radius: r, height: h })
			} else if (kind === "sphere") {
				curvedSolids3D.push({ _tag: "sphere", center: [cx, cy, cz], radius: r })
			} else if (kind === "frustum_cone" || kind === "frustum") {
				curvedSolids3D.push({
					_tag: "frustum_cone",
					center: [cx, cy, cz],
					radius: r,
					topRadius: topR,
					height: h
				})
			} else {
				errors.push({ line: lineNum, message: `Unknown 3D solid kind: ${kind}` })
			}
			continue
		}

		errors.push({ line: lineNum, message: `Unknown DSL directive: ${tokens[0]}` })
	}

	if (errors.length > 0) {
		return {
			ok: false,
			errors,
			error: errors.map((e) => `Line ${e.line}: ${e.message}`).join("; ")
		}
	}

	if (mode === "math-3d") {
		if (vertices3D.length === 0 && curvedSolids3D.length === 0) {
			return {
				ok: false,
				errors: [{ line: 1, message: "No 3D vertices or solids defined" }],
				error: "Line 1: No 3D vertices or solids defined"
			}
		}
		const baseSpec: Math3DBlockSpec = {
			_tag: "math-3d",
			preset: preset3D,
			vertices: vertices3D,
			edges: edges3D,
			cameraAzimuthDeg,
			cameraElevationDeg,
			...(curvedSolids3D.length > 0 ? { curvedSolids: curvedSolids3D } : {}),
			...(heights3D.length > 0 ? { heights: heights3D } : {}),
			...(angles3D.length > 0 ? { angles: angles3D } : {}),
			...(crossSection3D.length > 0 ? { crossSection: crossSection3D } : {})
		}
		const solvedVertices = solveMath3DVertices(baseSpec)
		return {
			ok: true,
			spec: {
				...baseSpec,
				vertices: solvedVertices
			}
		}
	}

	if (points2D.length === 0 && circles2D.length === 0) {
		return {
			ok: false,
			errors: [{ line: 1, message: "No 2D points or circles defined" }],
			error: "Line 1: No 2D points or circles defined"
		}
	}

	let spec2D: MathGeometryBlockSpec = {
		_tag: "math-geometry",
		preset: preset2D,
		points: points2D,
		segments: segments2D,
		...(polygons2D.length > 0 ? { polygons: polygons2D } : {}),
		...(circles2D.length > 0 ? { circles: circles2D } : {}),
		...(angles2D.length > 0 ? { angles: angles2D } : {}),
		...(showGrid2D !== undefined ? { showGrid: showGrid2D } : {})
	}

	// Solve initial constraints in raw coordinate space
	const initialSolved = solveMathGeometry2DPoints(spec2D)
	spec2D = {
		...spec2D,
		points: spec2D.points.map((pt) => {
			const pos = initialSolved.get(pt.id)
			return pos !== undefined ? { ...pt, x: pos.x, y: pos.y } : pt
		})
	}

	// Auto-fit TikZ / tkz-euclide coordinates into 400x280 canvas with Y-up -> Y-down flip
	if (sawTikzCoords && spec2D.points.length > 0) {
		let minX = Number.POSITIVE_INFINITY
		let maxX = Number.NEGATIVE_INFINITY
		let minY = Number.POSITIVE_INFINITY
		let maxY = Number.NEGATIVE_INFINITY

		for (const pt of spec2D.points) {
			if (pt.x < minX) minX = pt.x
			if (pt.x > maxX) maxX = pt.x
			if (pt.y < minY) minY = pt.y
			if (pt.y > maxY) maxY = pt.y
		}
		const ptById = new Map(spec2D.points.map((p) => [p.id, p]))
		for (const c of spec2D.circles ?? []) {
			const center = ptById.get(c.centerId)
			if (center !== undefined && c.radius !== undefined) {
				minX = Math.min(minX, center.x - c.radius)
				maxX = Math.max(maxX, center.x + c.radius)
				minY = Math.min(minY, center.y - c.radius)
				maxY = Math.max(maxY, center.y + c.radius)
			}
		}

		const spanX = maxX - minX
		const spanY = maxY - minY
		const targetW = 320
		const targetH = 210
		const scale =
			spanX > 1e-6 && spanY > 1e-6
				? Math.min(targetW / spanX, targetH / spanY)
				: spanX > 1e-6
					? targetW / spanX
					: spanY > 1e-6
						? targetH / spanY
						: 1
		const rawCx = (minX + maxX) / 2
		const rawCy = (minY + maxY) / 2
		const canvasCx = 200
		const canvasCy = 140

		spec2D = {
			...spec2D,
			points: spec2D.points.map((pt) => ({
				...pt,
				x: round1(canvasCx + (pt.x - rawCx) * scale),
				y: round1(canvasCy - (pt.y - rawCy) * scale)
			})),
			...(spec2D.circles !== undefined
				? {
						circles: spec2D.circles.map((c) =>
							c.radius !== undefined ? { ...c, radius: round1(c.radius * scale) } : c
						)
					}
				: {})
		}
	}

	const finalSolved = solveMathGeometry2DPoints(spec2D)
	return {
		ok: true,
		spec: {
			...spec2D,
			points: spec2D.points.map((pt) => {
				const pos = finalSolved.get(pt.id)
				return pos !== undefined ? { ...pt, x: round1(pos.x), y: round1(pos.y) } : pt
			})
		}
	}
}

export function exportGeometrySpecToTikz(spec: GeometryBlockSpec): string {
	return GeometryBlockSpec.match(spec, {
		"math-geometry": (geom) => {
			const solved = solveMathGeometry2DPoints(geom)
			let minX = Number.POSITIVE_INFINITY
			let maxY = Number.NEGATIVE_INFINITY
			for (const pt of geom.points) {
				const pos = solved.get(pt.id)
				if (pos === undefined) continue
				if (pos.x < minX) minX = pos.x
				if (pos.y > maxY) maxY = pos.y
			}
			if (!Number.isFinite(minX)) minX = 0
			if (!Number.isFinite(maxY)) maxY = 280
			const scale = 50

			const lines: Array<string> = ["\\begin{tikzpicture}"]
			for (const pt of geom.points) {
				const pos = solved.get(pt.id)
				if (pos === undefined) continue
				if (pt.constraint !== undefined) {
					const isMidpoint = MathGeometryPointConstraint.match(pt.constraint, {
						midpoint: (c) => c,
						ratio: () => null,
						perpendicular_foot: () => null,
						on_circle: () => null,
						intersection_ll: () => null,
						parallel_offset: () => null,
						circumcenter: () => null
					})
					if (isMidpoint !== null) {
						lines.push(
							`  \\tkzDefMidPoint(${isMidpoint.aId},${isMidpoint.bId})\\tkzGetPoint{${pt.id}}`
						)
						continue
					}
				}
				const tx = round2((pos.x - minX) / scale)
				const ty = round2((maxY - pos.y) / scale)
				lines.push(`  \\coordinate (${pt.id}) at (${tx},${ty});`)
			}
			for (const circle of geom.circles ?? []) {
				const opt = circle.style === "dashed" ? "[dashed]" : ""
				if (circle.throughPointId !== undefined) {
					lines.push(`  \\tkzDrawCircle${opt}(${circle.centerId},${circle.throughPointId})`)
				} else {
					const rCm = round2((circle.radius ?? 45) / scale)
					lines.push(`  \\draw${opt} (${circle.centerId}) circle (${rCm});`)
				}
			}
			for (const seg of geom.segments) {
				const opt = seg.style === "dashed" ? "[dashed]" : ""
				lines.push(`  \\draw${opt} (${seg.from}) -- (${seg.to});`)
			}
			for (const ang of geom.angles ?? []) {
				if (ang.kind === "right") {
					lines.push(`  \\tkzMarkRightAngle(${ang.fromId},${ang.vertexId},${ang.toId})`)
				} else {
					lines.push(`  \\tkzMarkAngle(${ang.fromId},${ang.vertexId},${ang.toId})`)
				}
			}
			for (const pt of geom.points) {
				if (pt.showDot !== false) {
					const labelText = pt.label ?? pt.id
					lines.push(`  \\node[above] at (${pt.id}) {$${labelText}$};`)
				}
			}
			lines.push("\\end{tikzpicture}")
			return lines.join("\n")
		},
		"math-3d": (solidSpec) => {
			const proj = projectMath3DToSvg(solidSpec)
			let minX = Number.POSITIVE_INFINITY
			let maxY = Number.NEGATIVE_INFINITY
			for (const v of proj.vertices2D) {
				if (v.x < minX) minX = v.x
				if (v.y > maxY) maxY = v.y
			}
			if (!Number.isFinite(minX)) minX = 0
			if (!Number.isFinite(maxY)) maxY = 240
			const scale = 42

			const lines: Array<string> = ["\\begin{tikzpicture}"]
			for (const v of proj.vertices2D) {
				const tx = round2((v.x - minX) / scale)
				const ty = round2((maxY - v.y) / scale)
				lines.push(`  \\coordinate (${v.id}) at (${tx},${ty});`)
			}
			for (const edge of solidSpec.edges) {
				const projEdge = proj.edges2D.find((e) => e.id === `${edge.from}-${edge.to}`)
				const isDashed =
					edge.style === "dashed" ||
					(projEdge !== undefined && projEdge.strokeDasharray !== undefined)
				const opt = isDashed ? "[dashed]" : ""
				lines.push(`  \\draw${opt} (${edge.from}) -- (${edge.to});`)
			}
			for (const v of proj.vertices2D) {
				lines.push(`  \\node[above] at (${v.id}) {$${v.labelLatex}$};`)
			}
			lines.push("\\end{tikzpicture}")
			return lines.join("\n")
		}
	})
}

export const GEOMETRY_AI_SYSTEM_PROMPT = [
	"You are an expert Euclidean 2D and Solid 3D Geometry diagram generator for Vietnamese STEM students.",
	"Output ONLY a single fenced code block using either ```math-geometry or ```math-3d with concise Ahademy Geometry DSL.",
	"",
	"2D Geometry DSL commands (400x280 SVG canvas):",
	"- point A 90 220 [label=A] [pos=bottom-left]",
	"- point M = midpoint(B, C)",
	"- point H = foot(A, B, C)",
	"- point P = ratio(A, B, 0.35)",
	"- point C = on_circle(c_o, -120)",
	"- point I = intersection(A, B, C, D)",
	"- point D = parallel(A, B, C)",
	"- point O = circumcenter(A, B, C)",
	"- circle c_o O r=95 [dashed]",
	"- seg A B [dashed] [tick=1|2|3] [parallel=1|2] [label=h]",
	"- poly A B C [fill=primary|muted|accent|warning]",
	"- right A B C  (marks right angle at vertex A between B and C)",
	"- angle B A C arc [label=60^\\circ]",
	"",
	"3D Geometry DSL commands:",
	"- 3d azimuth=35 elevation=24",
	"- vertex S 0 0 3",
	"- vertex M = midpoint(S, C)",
	"- vertex P = ratio(S, B, 0.5)",
	"- vertex G = centroid(A, B, C)",
	"- edge S A dashed  (styles: solid, dashed, auto)",
	"- height S A label=h",
	"- plane A M N",
	"- solid cone|cylinder|sphere|frustum_cone center=0,0,0 r=1.5 h=2.8",
	"",
	"Prefer geometric constraints (midpoint, foot, on_circle, parallel) over hardcoded decimals whenever possible."
].join("\n")

const decodeGeometryJsonSync = (rawJson: string): GeometryBlockSpec | null =>
	Effect.runSync(
		Schema.decodeUnknownEffect(UnknownJsonFromString)(rawJson).pipe(
			Effect.flatMap((parsed) => Schema.decodeUnknownEffect(GeometryBlockSpec)(parsed)),
			Effect.match({
				onFailure: () => null,
				onSuccess: (spec) => spec
			})
		)
	)

export function extractGeometrySpecFromAiResponse(
	rawText: string,
	fallbackMode: "math-geometry" | "math-3d" = "math-geometry"
): GeometryBlockSpec | null {
	const cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, "").trim()
	if (cleaned.length === 0) {
		return null
	}

	const fenceRegex = /```([a-zA-Z0-9_-]*)\s*\n([\s\S]*?)```/g
	for (const match of cleaned.matchAll(fenceRegex)) {
		const lang = (match[1] ?? "").trim().toLowerCase()
		const body = (match[2] ?? "").trim()
		if (body.length === 0) continue

		const targetMode: "math-geometry" | "math-3d" =
			lang === "math-3d" ? "math-3d" : lang === "math-geometry" ? "math-geometry" : fallbackMode

		if (body.startsWith("{")) {
			const decoded = decodeGeometryJsonSync(body)
			if (decoded !== null) {
				return decoded
			}
		}

		const parsed = parseGeometryDsl(body, targetMode)
		if (parsed.ok) {
			return parsed.spec
		}
	}

	if (cleaned.startsWith("{")) {
		const decoded = decodeGeometryJsonSync(cleaned)
		if (decoded !== null) {
			return decoded
		}
	}

	const directParsed = parseGeometryDsl(cleaned, fallbackMode)
	return directParsed.ok ? directParsed.spec : null
}

const foldVietnameseKeepCase = (raw: string): string =>
	raw
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/đ/g, "d")
		.replace(/Đ/g, "D")

const splitVertexGroup = (rawGroup: string): Array<string> => {
	const cleaned = rawGroup.replace(/[()]/g, "").trim()
	if (cleaned.includes(",")) {
		return cleaned
			.split(",")
			.map((s) => s.trim())
			.filter((s) => s.length > 0)
	}
	if (cleaned.includes("-")) {
		return cleaned
			.split("-")
			.map((s) => s.trim())
			.filter((s) => s.length > 0)
	}
	if (cleaned.includes(" ")) {
		return cleaned.split(/\s+/).filter((s) => s.length > 0)
	}
	const tokens = cleaned.match(/[A-Z][0-9']*/g)
	return tokens !== null ? tokens : []
}

const parseSegmentPair = (pairRaw: string): readonly [string, string] | null => {
	const tokens = splitVertexGroup(pairRaw)
	if (tokens.length >= 2 && tokens[0] && tokens[1]) {
		return [tokens[0], tokens[1]]
	}
	return null
}

export function generateLocalGeometryFromPrompt(
	prompt: string,
	currentSpec?: GeometryBlockSpec
): GeometryBlockSpec | null {
	const trimmed = prompt.trim()
	if (trimmed.length === 0) {
		return null
	}
	const foldedKeepCase = foldVietnameseKeepCase(trimmed)
	const folded = foldedKeepCase.toLowerCase()

	let base3DKind: Exclude<Math3DPresetKind, "custom"> | null = null
	if (/non\s*cut|frustum/.test(folded)) {
		base3DKind = "frustum_cone"
	} else if (/hinh\s*non|khoi\s*non|\bcone\b/.test(folded)) {
		base3DKind = "cone"
	} else if (/hinh\s*tru|khoi\s*tru|\bcylinder\b/.test(folded)) {
		base3DKind = "cylinder"
	} else if (/mat\s*cau|hinh\s*cau|khoi\s*cau|\bsphere\b/.test(folded)) {
		base3DKind = "sphere"
	} else if (/oxyz|he\s*truc|\baxes\b/.test(folded)) {
		base3DKind = "axes_oxyz"
	} else if (/lap\s*phuong|\bcube\b/.test(folded)) {
		base3DKind = "cube_abcd_a1b1c1d1"
	} else if (/hop\s*chu\s*nhat|hinh\s*hop|rectangular\s*box|\bcuboid\b/.test(folded)) {
		base3DKind = "rectangular_box"
	} else if (/lang\s*tru|\bprism\b|a'b'c'|a1b1c1/.test(folded)) {
		base3DKind = "prism_abca1b1c1"
	} else if (/tu\s*dien|\btetrahedron\b|s\.abc(?!d)|chop\s*tam\s*giac/.test(folded)) {
		base3DKind = "tetrahedron_sabc"
	} else if (/s\.abcd|chop\s*tu\s*giac|hinh\s*chop|\bpyramid\b/.test(folded)) {
		base3DKind = "pyramid_sabcd"
	}

	let base2DKind:
		| Exclude<MathGeometryPresetKind, "custom">
		| "equilateral_triangle"
		| "triangle"
		| null = null
	if (/duong\s*tron|hinh\s*tron|\bcircle\b|goc\s*noi\s*tiep|noi\s*tiep|inscribed/.test(folded)) {
		base2DKind = "circle_inscribed"
	} else if (/hinh\s*binh\s*hanh|\bparallelogram\b/.test(folded)) {
		base2DKind = "parallelogram"
	} else if (/hinh\s*thang|\btrapezoid\b/.test(folded)) {
		base2DKind = "trapezoid"
	} else if (/tam\s*giac\s*vuong|right\s*triangle|vuong\s*tai/.test(folded)) {
		base2DKind = "right_triangle"
	} else if (/tam\s*giac\s*deu|\bequilateral\b/.test(folded)) {
		base2DKind = "equilateral_triangle"
	} else if (/tam\s*giac\s*can|\bisosceles\b/.test(folded)) {
		base2DKind = "isosceles_triangle"
	} else if (/tam\s*giac|\btriangle\b/.test(folded)) {
		base2DKind = "triangle"
	}

	const hasModifierKeyword =
		/trung\s*diem|midpoint|duong\s*cao|vuong\s*goc|⊥|altitude|height|thiet\s*dien|mat\s*phang|cross[-\s]*section|plane|ngoai\s*tiep|circumcenter/.test(
			folded
		)

	const shouldUse3D =
		base3DKind !== null ||
		(base2DKind === null &&
			hasModifierKeyword &&
			currentSpec !== undefined &&
			GeometryBlockSpec.match(currentSpec, {
				"math-geometry": () => false,
				"math-3d": () => true
			}))

	if (shouldUse3D) {
		let spec3D: Math3DBlockSpec =
			base3DKind !== null
				? makeMath3DPreset(base3DKind)
				: currentSpec !== undefined
					? GeometryBlockSpec.match(currentSpec, {
							"math-3d": (s) => s,
							"math-geometry": () => makeMath3DPreset("pyramid_sabcd")
						})
					: makeMath3DPreset("pyramid_sabcd")

		const vertices = [...spec3D.vertices]
		const edges = [...spec3D.edges]
		const heights = [...(spec3D.heights ?? [])]
		let crossSection = spec3D.crossSection !== undefined ? [...spec3D.crossSection] : undefined

		const upsert3D = (v: Math3DVertex) => {
			const idx = vertices.findIndex((x) => x.id === v.id)
			if (idx >= 0) vertices[idx] = v
			else vertices.push(v)
		}

		const addEdge3D = (from: string, to: string, style: "solid" | "dashed" | "auto" = "solid") => {
			if (
				!edges.some((e) => (e.from === from && e.to === to) || (e.from === to && e.to === from))
			) {
				edges.push({ from, to, style })
			}
		}

		if (
			/sa\s*(?:vuong\s*goc|⊥|perp)|duong\s*cao\s*sa/.test(folded) &&
			vertices.some((v) => v.id === "S") &&
			vertices.some((v) => v.id === "A")
		) {
			const vertexA = vertices.find((v) => v.id === "A")!
			upsert3D({
				id: "S",
				position: [vertexA.position[0], vertexA.position[1], 3],
				labelLatex: "S"
			})
			if (!heights.some((h) => h.apexId === "S" && h.footId === "A")) {
				heights.push({ apexId: "S", footId: "A", label: "h" })
			}
			// Make SA dashed when it's an interior/back vertical altitude
			const saIdx = edges.findIndex(
				(e) => (e.from === "S" && e.to === "A") || (e.from === "A" && e.to === "S")
			)
			if (saIdx >= 0) {
				edges[saIdx] = { ...edges[saIdx]!, style: "dashed" }
			} else {
				edges.push({ from: "S", to: "A", style: "dashed" })
			}
		} else if (/chop\s*deu|so\s*(?:vuong\s*goc|⊥)|duong\s*cao\s*so/.test(folded)) {
			if (!vertices.some((v) => v.id === "O")) {
				const baseIds = vertices.filter((v) => v.id !== "S").map((v) => v.id)
				if (baseIds.length >= 3) {
					upsert3D({
						id: "O",
						position: [0, 0, 0],
						labelLatex: "O",
						constraint: { _tag: "centroid", vertexIds: baseIds }
					})
				}
			}
			if (vertices.some((v) => v.id === "S") && vertices.some((v) => v.id === "O")) {
				addEdge3D("S", "O", "dashed")
				if (!heights.some((h) => h.apexId === "S" && h.footId === "O")) {
					heights.push({ apexId: "S", footId: "O", label: "h" })
				}
			}
		}

		const altMatch = /(?:duong\s*cao|altitude|height)\s+([A-Z])([A-Z])\b/i.exec(foldedKeepCase)
		if (altMatch !== null) {
			const apexId = altMatch[1]!.toUpperCase()
			const footId = altMatch[2]!.toUpperCase()
			if (apexId !== footId && !(apexId === "S" && footId === "A")) {
				if (!vertices.some((v) => v.id === footId)) {
					const baseIds = vertices
						.filter((v) => v.id !== apexId)
						.slice(0, 3)
						.map((v) => v.id)
					upsert3D({
						id: footId,
						position: [0, 0, 0],
						labelLatex: footId,
						...(baseIds.length >= 2 ? { constraint: { _tag: "centroid", vertexIds: baseIds } } : {})
					})
				}
				addEdge3D(apexId, footId, "dashed")
				if (!heights.some((h) => h.apexId === apexId && h.footId === footId)) {
					heights.push({ apexId, footId, label: "h" })
				}
			}
		}

		const midpointRegex =
			/\b([A-Z][0-9']*)\s*(?:la\s*)?(?:trung\s*diem|midpoint)(?:\s*(?:cua|of))?\s+([A-Z][A-Z0-9']*)\b/gi
		for (const m of foldedKeepCase.matchAll(midpointRegex)) {
			const ptId = m[1]!
			const segRaw = m[2]!
			const pair = parseSegmentPair(segRaw)
			if (pair !== null) {
				upsert3D({
					id: ptId,
					position: [0, 0, 0],
					labelLatex: ptId,
					constraint: { _tag: "midpoint", aId: pair[0], bId: pair[1] }
				})
			}
		}

		const planeMatch =
			/(?:thiet\s*dien|mat\s*phang|cross[-\s]*section|plane)\s*(?:cat\s*boi\s*)?\(?([A-Z0-9',-\s]{2,16})\)?/i.exec(
				foldedKeepCase
			)
		if (planeMatch !== null) {
			const planeVerts = splitVertexGroup(planeMatch[1]!).filter((id) =>
				vertices.some((v) => v.id === id)
			)
			if (planeVerts.length >= 3) {
				crossSection = planeVerts
				for (let i = 0; i < planeVerts.length; i += 1) {
					addEdge3D(planeVerts[i]!, planeVerts[(i + 1) % planeVerts.length]!, "dashed")
				}
			}
		}

		spec3D = {
			...spec3D,
			vertices,
			edges,
			...(heights.length > 0 ? { heights } : {}),
			...(crossSection !== undefined ? { crossSection } : {})
		}
		return {
			...spec3D,
			vertices: solveMath3DVertices(spec3D)
		}
	}

	if (base2DKind === null && !(hasModifierKeyword && currentSpec !== undefined)) {
		return null
	}

	let spec2D: MathGeometryBlockSpec
	if (base2DKind === "equilateral_triangle") {
		spec2D = {
			_tag: "math-geometry",
			preset: "isosceles_triangle",
			points: [
				{ id: "A", x: 200, y: 50, label: "A", labelPos: "top", showDot: true },
				{ id: "B", x: 100, y: 223, label: "B", labelPos: "bottom-left", showDot: true },
				{ id: "C", x: 300, y: 223, label: "C", labelPos: "bottom-right", showDot: true }
			],
			segments: [
				{ id: "s_ab", from: "A", to: "B", style: "solid", tickCount: 1 },
				{ id: "s_ac", from: "A", to: "C", style: "solid", tickCount: 1 },
				{ id: "s_bc", from: "B", to: "C", style: "solid", tickCount: 1 }
			],
			polygons: [{ id: "p_abc", vertexIds: ["A", "B", "C"], fill: "primary" }]
		}
	} else if (base2DKind === "triangle") {
		spec2D = {
			_tag: "math-geometry",
			preset: "custom",
			points: [
				{ id: "A", x: 175, y: 55, label: "A", labelPos: "top", showDot: true },
				{ id: "B", x: 90, y: 220, label: "B", labelPos: "bottom-left", showDot: true },
				{ id: "C", x: 310, y: 220, label: "C", labelPos: "bottom-right", showDot: true }
			],
			segments: [
				{ id: "s_ab", from: "A", to: "B", style: "solid" },
				{ id: "s_bc", from: "B", to: "C", style: "solid" },
				{ id: "s_ca", from: "C", to: "A", style: "solid" }
			],
			polygons: [{ id: "p_abc", vertexIds: ["A", "B", "C"], fill: "primary" }]
		}
	} else if (base2DKind !== null) {
		spec2D = makeMathGeometryPreset(base2DKind)
	} else if (currentSpec !== undefined) {
		spec2D = GeometryBlockSpec.match(currentSpec, {
			"math-geometry": (s) => s,
			"math-3d": () => makeMathGeometryPreset("right_triangle")
		})
	} else {
		return null
	}

	const points = [...spec2D.points]
	const segments = [...spec2D.segments]
	const circles = [...(spec2D.circles ?? [])]
	const angles = [...(spec2D.angles ?? [])]

	const upsertPoint2D = (pt: MathGeometryPoint) => {
		const idx = points.findIndex((p) => p.id === pt.id)
		if (idx >= 0) points[idx] = pt
		else points.push(pt)
	}

	const addSeg2D = (
		from: string,
		to: string,
		style: "solid" | "dashed" = "solid",
		label?: string
	) => {
		if (
			!segments.some((s) => (s.from === from && s.to === to) || (s.from === to && s.to === from))
		) {
			segments.push({
				id: `s_${from.toLowerCase()}${to.toLowerCase()}`,
				from,
				to,
				style,
				...(label !== undefined ? { label } : {})
			})
		}
	}

	const mid2DRegex =
		/\b([A-Z][0-9']*)\s*(?:la\s*)?(?:trung\s*diem|midpoint)(?:\s*(?:cua|of))?\s+([A-Z][A-Z0-9']*)\b/gi
	for (const m of foldedKeepCase.matchAll(mid2DRegex)) {
		const ptId = m[1]!
		const pair = parseSegmentPair(m[2]!)
		if (pair !== null) {
			upsertPoint2D({
				id: ptId,
				x: 200,
				y: 140,
				label: ptId,
				showDot: true,
				constraint: { _tag: "midpoint", aId: pair[0], bId: pair[1] }
			})
			const opposite = points.find((p) => p.id !== pair[0] && p.id !== pair[1] && p.id !== ptId)
			if (opposite !== undefined) {
				addSeg2D(opposite.id, ptId, "dashed")
			}
		}
	}

	const alt2DMatch = /(?:duong\s*cao|altitude|height)\s+([A-Z])([A-Z])\b/i.exec(foldedKeepCase)
	if (alt2DMatch !== null) {
		const apexId = alt2DMatch[1]!.toUpperCase()
		const footId = alt2DMatch[2]!.toUpperCase()
		const linePts = points.filter((p) => p.id !== apexId && p.id !== footId)
		if (linePts.length >= 2) {
			const lineA = linePts[0]!.id
			const lineB = linePts[1]!.id
			upsertPoint2D({
				id: footId,
				x: 200,
				y: 140,
				label: footId,
				showDot: true,
				constraint: {
					_tag: "perpendicular_foot",
					pointId: apexId,
					lineAId: lineA,
					lineBId: lineB
				}
			})
			addSeg2D(apexId, footId, "dashed", "h")
			if (!angles.some((a) => a.vertexId === footId)) {
				angles.push({
					id: `ang_${footId.toLowerCase()}`,
					vertexId: footId,
					fromId: apexId,
					toId: lineB,
					kind: "right"
				})
			}
		}
	}

	if (
		/ngoai\s*tiep|circumcenter/.test(folded) &&
		points.length >= 3 &&
		!points.some((p) => p.id === "O")
	) {
		const aId = points[0]!.id
		const bId = points[1]!.id
		const cId = points[2]!.id
		upsertPoint2D({
			id: "O",
			x: 200,
			y: 140,
			label: "O",
			showDot: true,
			constraint: { _tag: "circumcenter", aId, bId, cId }
		})
		circles.push({
			id: "c_o",
			centerId: "O",
			throughPointId: aId,
			style: "solid"
		})
	}

	const draft2D: MathGeometryBlockSpec = {
		...spec2D,
		points,
		segments,
		...(circles.length > 0 ? { circles } : {}),
		...(angles.length > 0 ? { angles } : {})
	}
	const solved = solveMathGeometry2DPoints(draft2D)
	return {
		...draft2D,
		points: draft2D.points.map((pt) => {
			const pos = solved.get(pt.id)
			return pos !== undefined ? { ...pt, x: round1(pos.x), y: round1(pos.y) } : pt
		})
	}
}
