import { extractBalancedBlock } from "./tikz-lexer"
import type {
	MathGeometryBlockSpec,
	MathGeometryCircle,
	MathGeometryLabelPos,
	MathGeometryPoint,
	MathGeometryPointConstraint
} from "./types"

export interface ProjectedGeometry2DPolygon {
	readonly id: string
	readonly pointsStr: string
	readonly fill: "none" | "primary" | "muted" | "accent" | "warning"
	readonly fillColor?: string | undefined
	readonly fillOpacity?: number | undefined
}

export interface ProjectedGeometry2DCircle {
	readonly id: string
	readonly cx: number
	readonly cy: number
	readonly r: number
	readonly strokeDasharray: string | undefined
	readonly arcPathD: string | undefined
	readonly labelX: number
	readonly labelY: number
	readonly label?: string | undefined
	readonly arrow?: "none" | "end" | "start" | "both" | undefined
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
}

export interface ProjectedGeometry2DSegmentLine {
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
}

export interface ProjectedGeometry2DSegment {
	readonly id: string
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
	readonly strokeDasharray: string | undefined
	readonly tickLines: ReadonlyArray<ProjectedGeometry2DSegmentLine>
	readonly parallelPaths: ReadonlyArray<string>
	readonly labelX: number
	readonly labelY: number
	readonly label?: string | undefined
	readonly arrow?: "none" | "end" | "start" | "both" | undefined
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
}

export interface ProjectedGeometry2DAngle {
	readonly id: string
	readonly pathD: string
	readonly labelX: number
	readonly labelY: number
	readonly label?: string | undefined
	readonly strokeColor?: string | undefined
}

export interface ProjectedGeometry2DPoint {
	readonly id: string
	readonly x: number
	readonly y: number
	readonly label: string
	readonly labelX: number
	readonly labelY: number
	readonly showDot: boolean
	readonly constraintTag?: MathGeometryPointConstraint["_tag"] | undefined
}

export type Geometry2DSnapCandidate =
	| {
			readonly kind: "point"
			readonly pointId: string
			readonly x: number
			readonly y: number
	  }
	| {
			readonly kind: "midpoint"
			readonly segmentId: string
			readonly aId: string
			readonly bId: string
			readonly x: number
			readonly y: number
	  }
	| {
			readonly kind: "on_circle"
			readonly circleId: string
			readonly angleDeg: number
			readonly x: number
			readonly y: number
	  }
	| {
			readonly kind: "free"
			readonly x: number
			readonly y: number
	  }

export interface MathGeometry2DProjectionResult {
	readonly viewBox: string
	readonly width: number
	readonly height: number
	readonly bounds: {
		readonly minX: number
		readonly minY: number
		readonly width: number
		readonly height: number
	}
	readonly polygons: ReadonlyArray<ProjectedGeometry2DPolygon>
	readonly circles: ReadonlyArray<ProjectedGeometry2DCircle>
	readonly segments: ReadonlyArray<ProjectedGeometry2DSegment>
	readonly angles: ReadonlyArray<ProjectedGeometry2DAngle>
	readonly points: ReadonlyArray<ProjectedGeometry2DPoint>
}

const VIEWPORT_WIDTH = 400
const VIEWPORT_HEIGHT = 280

const round1 = (value: number): number => Math.round(value * 10) / 10
const clamp = (value: number, min: number, max: number): number =>
	Math.max(min, Math.min(max, value))
const clampIfAnchorInside = (
	value: number,
	anchor: number,
	min: number,
	max: number,
	viewLimit: number
): number => (anchor >= 0 && anchor <= viewLimit ? clamp(value, min, max) : value)

const LABEL_POS_OFFSETS: Readonly<
	Record<Exclude<MathGeometryLabelPos, "auto">, readonly [number, number]>
> = {
	top: [0, -11],
	bottom: [0, 15],
	left: [-13, 4],
	right: [13, 4],
	"top-left": [-11, -9],
	"top-right": [11, -9],
	"bottom-left": [-11, 14],
	"bottom-right": [11, 14]
}

const normalizeSweepDeltaDeg = (rawDeltaDeg: number): number => {
	if (Math.abs(rawDeltaDeg) <= 360) return rawDeltaDeg
	const mod = rawDeltaDeg % 360
	return Math.abs(mod) < 1e-3 ? (rawDeltaDeg > 0 ? 359.5 : -359.5) : mod
}

export function expandCircleOrArcBounds(
	cx: number,
	cy: number,
	r: number,
	startAngleDeg: number | undefined,
	endAngleDeg: number | undefined,
	yDown: boolean
): { readonly minX: number; readonly maxX: number; readonly minY: number; readonly maxY: number } {
	if (
		startAngleDeg === undefined ||
		endAngleDeg === undefined ||
		!Number.isFinite(startAngleDeg) ||
		!Number.isFinite(endAngleDeg)
	) {
		return { minX: cx - r, maxX: cx + r, minY: cy - r, maxY: cy + r }
	}
	const deltaDeg = normalizeSweepDeltaDeg(endAngleDeg - startAngleDeg)
	if (Math.abs(deltaDeg) >= 359.9) {
		return { minX: cx - r, maxX: cx + r, minY: cy - r, maxY: cy + r }
	}
	const startMod = startAngleDeg % 360
	const endMod = startMod + deltaDeg
	const lo = Math.min(startMod, endMod)
	const hi = Math.max(startMod, endMod)
	const angles = [startMod, endMod]
	for (let k = Math.ceil(lo / 90); k <= Math.floor(hi / 90); k += 1) {
		angles.push(k * 90)
	}
	let minX = Number.POSITIVE_INFINITY
	let maxX = Number.NEGATIVE_INFINITY
	let minY = Number.POSITIVE_INFINITY
	let maxY = Number.NEGATIVE_INFINITY
	const ySign = yDown ? -1 : 1
	for (const deg of angles) {
		const rad = (deg * Math.PI) / 180
		const px = cx + r * Math.cos(rad)
		const py = cy + ySign * r * Math.sin(rad)
		if (px < minX) minX = px
		if (px > maxX) maxX = px
		if (py < minY) minY = py
		if (py > maxY) maxY = py
	}
	return { minX, maxX, minY, maxY }
}

const buildArcSvgPath = (
	cx: number,
	cy: number,
	r: number,
	startRad: number,
	deltaRad: number
): string => {
	const sx = round1(cx + r * Math.cos(startRad))
	const sy = round1(cy + r * Math.sin(startRad))
	const endRad = startRad + deltaRad
	const ex = round1(cx + r * Math.cos(endRad))
	const ey = round1(cy + r * Math.sin(endRad))
	const largeArc = Math.abs(deltaRad) > Math.PI ? 1 : 0
	const sweepFlag = deltaRad >= 0 ? 1 : 0
	return `M ${sx} ${sy} A ${round1(r)} ${round1(r)} 0 ${largeArc} ${sweepFlag} ${ex} ${ey}`
}

const GREEK_AND_SYMBOL_MAP: Readonly<Record<string, string>> = {
	alpha: "α",
	beta: "β",
	gamma: "γ",
	delta: "δ",
	epsilon: "ε",
	varepsilon: "ε",
	zeta: "ζ",
	eta: "η",
	theta: "θ",
	vartheta: "θ",
	iota: "ι",
	kappa: "κ",
	lambda: "λ",
	mu: "μ",
	nu: "ν",
	xi: "ξ",
	pi: "π",
	varpi: "π",
	rho: "ρ",
	varrho: "ρ",
	sigma: "σ",
	varsigma: "ς",
	tau: "τ",
	upsilon: "υ",
	phi: "φ",
	varphi: "φ",
	chi: "χ",
	psi: "ψ",
	omega: "ω",
	Gamma: "Γ",
	Delta: "Δ",
	Theta: "Θ",
	Lambda: "Λ",
	Pi: "Π",
	Sigma: "Σ",
	Phi: "Φ",
	Psi: "Ψ",
	Omega: "Ω",
	infty: "∞",
	perp: "⊥",
	parallel: "∥",
	cdot: "·",
	times: "×",
	pm: "±",
	leq: "≤",
	geq: "≥",
	neq: "≠",
	approx: "≈",
	angle: "∠",
	triangle: "△",
	int: "∫",
	sum: "∑",
	prod: "∏",
	partial: "∂",
	nabla: "∇",
	to: "→",
	rightarrow: "→"
}

const MATH_FUNCTION_NAMES = new Set([
	"sin",
	"cos",
	"tan",
	"cot",
	"sec",
	"csc",
	"arcsin",
	"arccos",
	"arctan",
	"sinh",
	"cosh",
	"tanh",
	"ln",
	"log",
	"exp",
	"lim",
	"max",
	"min",
	"det"
])

const SUBSCRIPT_CHAR_MAP: Readonly<Record<string, string>> = {
	"0": "₀",
	"1": "₁",
	"2": "₂",
	"3": "₃",
	"4": "₄",
	"5": "₅",
	"6": "₆",
	"7": "₇",
	"8": "₈",
	"9": "₉",
	a: "ₐ",
	e: "ₑ",
	h: "ₕ",
	i: "ᵢ",
	j: "ⱼ",
	k: "ₖ",
	l: "ₗ",
	m: "ₘ",
	n: "ₙ",
	o: "ₒ",
	p: "ₚ",
	r: "ᵣ",
	s: "ₛ",
	t: "ₜ",
	u: "ᵤ",
	v: "ᵥ",
	x: "ₓ",
	"+": "₊",
	"-": "₋"
}

const mapSubscript = (sub: string): string | null => {
	let out = ""
	for (const ch of sub) {
		const mapped = SUBSCRIPT_CHAR_MAP[ch]
		if (mapped === undefined) {
			return null
		}
		out += mapped
	}
	return out
}

const replaceBalancedLatexFracs = (input: string): string => {
	let cur = input
	for (let pass = 0; pass < 6; pass += 1) {
		const m = /\\(?:d|t)?frac\b/.exec(cur)
		if (m === null) break
		let pos = m.index + m[0].length
		while (pos < cur.length && /\s/.test(cur[pos]!)) pos += 1
		const numBlk = extractBalancedBlock(cur, pos, "{", "}")
		if (numBlk === null) break
		pos = numBlk.endIdx
		while (pos < cur.length && /\s/.test(cur[pos]!)) pos += 1
		const denBlk = extractBalancedBlock(cur, pos, "{", "}")
		if (denBlk === null) break
		const cleanNum = /^[A-Za-z0-9]+$/.test(numBlk.content.trim())
			? numBlk.content.trim()
			: `(${numBlk.content.trim()})`
		const cleanDen = /^[A-Za-z0-9]+$/.test(denBlk.content.trim())
			? denBlk.content.trim()
			: `(${denBlk.content.trim()})`
		cur = `${cur.slice(0, m.index)}${cleanNum}/${cleanDen}${cur.slice(denBlk.endIdx)}`
	}
	return cur
}

export function formatSvgLatexLabel(raw: string): string {
	let s = raw.trim()
	if (s.length === 0) {
		return ""
	}
	s = s.replace(/\$\$/g, "").replace(/\$/g, "").replace(/\\\(/g, "").replace(/\\\)/g, "")
	s = s.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\s*\{([^{}]*)\}/g, "$1")
	s = s.replace(/\\vec\s*\{([^{}]+)\}/g, "$1\u20d7")
	s = s.replace(/\^\s*\{\s*\\circ\s*\}/g, "°")
	s = s.replace(/\^\s*\\circ\b/g, "°")
	s = s.replace(/\^\s*\{\s*o\s*\}/g, "°")
	s = s.replace(/\^o(?![A-Za-z0-9])/g, "°")
	s = s.replace(/\\(?:displaystyle|textstyle|scriptstyle|scriptscriptstyle)\b/g, "")
	s = s.replace(/\\(?:quad|qquad|,|:|;)/g, " ")
	s = s.replace(/\\!/g, "")
	s = replaceBalancedLatexFracs(s)
	s = s.replace(/\\sqrt\s*\[\s*3\s*\]\s*\{([^{}]+)\}/g, (_m, inner: string) => {
		const t = inner.trim()
		return /^[A-Za-z0-9]+$/.test(t) ? `∛${t}` : `∛(${t})`
	})
	for (let pass = 0; pass < 3; pass += 1) {
		const next = s.replace(/\\sqrt\s*\{([^{}]+)\}/g, (_m, inner: string) => {
			const t = inner.trim()
			return /^[A-Za-z0-9]+$/.test(t) ? `√${t}` : `√(${t})`
		})
		if (next === s) break
		s = next
	}
	s = s.replace(
		/\\([A-Za-z]+)(?=\s|\\|\(|[A-Za-z0-9_^{}]|$)/g,
		(full, cmd: string, offset: number, src: string) => {
			const mapped = GREEK_AND_SYMBOL_MAP[cmd]
			if (mapped !== undefined) {
				const after = src.slice(offset + full.length)
				if ((cmd === "int" || cmd === "sum" || cmd === "prod") && /^[^\s_^]/.test(after)) {
					return `${mapped} `
				}
				return mapped
			}
			if (MATH_FUNCTION_NAMES.has(cmd)) {
				const after = src.slice(offset + full.length)
				return /^[A-Za-z\\]/.test(after) ? `${cmd} ` : cmd
			}
			return full
		}
	)
	s = s.replace(/_\{([^{}]+)\}/g, (_m, inner: string) => {
		const mapped = mapSubscript(inner.trim())
		return mapped ?? `_${inner.trim()}`
	})
	s = s.replace(/_([A-Za-z0-9])/g, (_m, ch: string) => {
		const mapped = SUBSCRIPT_CHAR_MAP[ch]
		return mapped ?? `_${ch}`
	})
	s = s.replace(/\^\{\s*2\s*\}/g, "²").replace(/\^2(?![0-9])/g, "²")
	s = s.replace(/\^\{\s*3\s*\}/g, "³").replace(/\^3(?![0-9])/g, "³")
	s = s.replace(/[{}]/g, "").replace(/\s+/g, " ").trim()
	return s
}

interface Point2DCoord {
	readonly x: number
	readonly y: number
}

const resolveCircleRadius = (
	circle: MathGeometryCircle,
	posMap: ReadonlyMap<string, Point2DCoord>,
	ignorePointId?: string
): number | undefined => {
	const center = posMap.get(circle.centerId)
	if (center === undefined) {
		return circle.radius
	}
	if (circle.throughPointId !== undefined && circle.throughPointId !== ignorePointId) {
		const rim = posMap.get(circle.throughPointId)
		if (rim !== undefined) {
			const dist = Math.hypot(rim.x - center.x, rim.y - center.y)
			if (Number.isFinite(dist) && dist >= 1) {
				return dist
			}
		}
	}
	return circle.radius ?? 45
}

export function solveMathGeometry2DPoints(
	spec: MathGeometryBlockSpec
): ReadonlyMap<string, Point2DCoord> {
	const resolved = new Map<string, Point2DCoord>()
	for (const pt of spec.points) {
		resolved.set(pt.id, { x: pt.x, y: pt.y })
	}
	const circleMap = new Map<string, MathGeometryCircle>((spec.circles ?? []).map((c) => [c.id, c]))

	for (let iter = 0; iter < 4; iter += 1) {
		let changed = false
		for (const pt of spec.points) {
			if (pt.constraint === undefined) {
				continue
			}
			const fallback = resolved.get(pt.id) ?? { x: pt.x, y: pt.y }
			const c = pt.constraint
			const next = ((): { readonly x: number; readonly y: number } => {
				switch (c._tag) {
					case "midpoint": {
						const a = resolved.get(c.aId)
						const b = resolved.get(c.bId)
						if (a === undefined || b === undefined) return fallback
						return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
					}
					case "ratio": {
						const a = resolved.get(c.aId)
						const b = resolved.get(c.bId)
						if (a === undefined || b === undefined) return fallback
						return { x: a.x + (b.x - a.x) * c.t, y: a.y + (b.y - a.y) * c.t }
					}
					case "perpendicular_foot": {
						const p = resolved.get(c.pointId)
						const a = resolved.get(c.lineAId)
						const b = resolved.get(c.lineBId)
						if (p === undefined || a === undefined || b === undefined) return fallback
						const dx = b.x - a.x
						const dy = b.y - a.y
						const lenSq = dx * dx + dy * dy
						if (lenSq < 1e-6) return fallback
						const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq
						return { x: a.x + t * dx, y: a.y + t * dy }
					}
					case "on_circle": {
						const circle = circleMap.get(c.circleId)
						if (circle === undefined) return fallback
						const center = resolved.get(circle.centerId)
						const r = resolveCircleRadius(circle, resolved, pt.id)
						if (center === undefined || r === undefined || !Number.isFinite(r) || r < 1e-3) {
							return fallback
						}
						const rad = (c.angleDeg * Math.PI) / 180
						return {
							x: center.x + r * Math.cos(rad),
							y: center.y + r * Math.sin(rad)
						}
					}
					case "intersection_ll": {
						const a1 = resolved.get(c.a1Id)
						const a2 = resolved.get(c.a2Id)
						const b1 = resolved.get(c.b1Id)
						const b2 = resolved.get(c.b2Id)
						if (a1 === undefined || a2 === undefined || b1 === undefined || b2 === undefined) {
							return fallback
						}
						const denom = (a1.x - a2.x) * (b1.y - b2.y) - (a1.y - a2.y) * (b1.x - b2.x)
						if (Math.abs(denom) < 1e-6) return fallback
						const detA = a1.x * a2.y - a1.y * a2.x
						const detB = b1.x * b2.y - b1.y * b2.x
						const px = (detA * (b1.x - b2.x) - (a1.x - a2.x) * detB) / denom
						const py = (detA * (b1.y - b2.y) - (a1.y - a2.y) * detB) / denom
						if (!Number.isFinite(px) || !Number.isFinite(py)) return fallback
						return { x: px, y: py }
					}
					case "parallel_offset": {
						const base = resolved.get(c.baseId)
						const vf = resolved.get(c.vecFromId)
						const vt = resolved.get(c.vecToId)
						if (base === undefined || vf === undefined || vt === undefined) return fallback
						return {
							x: base.x + (vt.x - vf.x),
							y: base.y + (vt.y - vf.y)
						}
					}
					case "circumcenter": {
						const a = resolved.get(c.aId)
						const b = resolved.get(c.bId)
						const cPt = resolved.get(c.cId)
						if (a === undefined || b === undefined || cPt === undefined) return fallback
						const d = 2 * (a.x * (b.y - cPt.y) + b.x * (cPt.y - a.y) + cPt.x * (a.y - b.y))
						if (Math.abs(d) < 1e-6) return fallback
						const aSq = a.x * a.x + a.y * a.y
						const bSq = b.x * b.x + b.y * b.y
						const cSq = cPt.x * cPt.x + cPt.y * cPt.y
						const ux = (aSq * (b.y - cPt.y) + bSq * (cPt.y - a.y) + cSq * (a.y - b.y)) / d
						const uy = (aSq * (cPt.x - b.x) + bSq * (a.x - cPt.x) + cSq * (b.x - a.x)) / d
						if (!Number.isFinite(ux) || !Number.isFinite(uy)) return fallback
						return { x: ux, y: uy }
					}
				}
			})()

			if (
				Number.isFinite(next.x) &&
				Number.isFinite(next.y) &&
				(Math.abs(next.x - fallback.x) > 1e-4 || Math.abs(next.y - fallback.y) > 1e-4)
			) {
				changed = true
			}
			if (Number.isFinite(next.x) && Number.isFinite(next.y)) {
				resolved.set(pt.id, next)
			}
		}
		if (!changed) {
			break
		}
	}
	return resolved
}

export function resolveGeometry2DPointDrag(
	spec: MathGeometryBlockSpec,
	pointId: string,
	targetX: number,
	targetY: number,
	snapStep = 5
): MathGeometryBlockSpec {
	const existing = spec.points.find((pt) => pt.id === pointId)
	if (existing === undefined) {
		return spec
	}
	const solvedBefore = solveMathGeometry2DPoints(spec)
	const circleMap = new Map<string, MathGeometryCircle>((spec.circles ?? []).map((c) => [c.id, c]))

	const updatedPoints = spec.points.map((pt): MathGeometryPoint => {
		if (pt.id !== pointId) {
			return pt
		}
		if (pt.constraint === undefined) {
			const snappedX = snapStep > 0 ? Math.round(targetX / snapStep) * snapStep : round1(targetX)
			const snappedY = snapStep > 0 ? Math.round(targetY / snapStep) * snapStep : round1(targetY)
			return {
				...pt,
				x: clamp(snappedX, -400, VIEWPORT_WIDTH + 400),
				y: clamp(snappedY, -300, VIEWPORT_HEIGHT + 300)
			}
		}
		const c = pt.constraint
		switch (c._tag) {
			case "on_circle": {
				const circle = circleMap.get(c.circleId)
				const center = circle !== undefined ? solvedBefore.get(circle.centerId) : undefined
				if (center === undefined) {
					return pt
				}
				const rawDeg = (Math.atan2(targetY - center.y, targetX - center.x) * 180) / Math.PI
				const angleDeg = snapStep > 0 ? Math.round(rawDeg / snapStep) * snapStep : round1(rawDeg)
				const nextConstraint: MathGeometryPointConstraint = {
					_tag: "on_circle",
					circleId: c.circleId,
					angleDeg
				}
				return {
					...pt,
					constraint: nextConstraint
				}
			}
			case "ratio": {
				const a = solvedBefore.get(c.aId)
				const b = solvedBefore.get(c.bId)
				if (a === undefined || b === undefined) {
					return pt
				}
				const dx = b.x - a.x
				const dy = b.y - a.y
				const lenSq = dx * dx + dy * dy
				if (lenSq < 1e-6) {
					return pt
				}
				const rawT = ((targetX - a.x) * dx + (targetY - a.y) * dy) / lenSq
				const t = Math.round(clamp(rawT, 0, 1) * 100) / 100
				const nextConstraint: MathGeometryPointConstraint = {
					_tag: "ratio",
					aId: c.aId,
					bId: c.bId,
					t
				}
				return {
					...pt,
					constraint: nextConstraint
				}
			}
			case "midpoint":
			case "perpendicular_foot":
			case "intersection_ll":
			case "parallel_offset":
			case "circumcenter":
				return pt
		}
	})

	const draftSpec: MathGeometryBlockSpec = {
		...spec,
		points: updatedPoints
	}
	const solvedAfter = solveMathGeometry2DPoints(draftSpec)
	return {
		...draftSpec,
		points: draftSpec.points.map((pt) => {
			const pos = solvedAfter.get(pt.id)
			if (pos === undefined) {
				return pt
			}
			return {
				...pt,
				x: round1(pos.x),
				y: round1(pos.y)
			}
		})
	}
}

export function snapGeometry2DCandidate(
	spec: MathGeometryBlockSpec,
	cursorX: number,
	cursorY: number,
	snapRadius = 11,
	preSolved?: ReadonlyMap<string, { readonly x: number; readonly y: number }>
): Geometry2DSnapCandidate {
	const solved = preSolved ?? solveMathGeometry2DPoints(spec)

	let bestPoint:
		| { readonly id: string; readonly x: number; readonly y: number; readonly dist: number }
		| undefined
	for (const pt of spec.points) {
		const pos = solved.get(pt.id)
		if (pos === undefined) continue
		const dist = Math.hypot(pos.x - cursorX, pos.y - cursorY)
		if (dist <= snapRadius && (bestPoint === undefined || dist < bestPoint.dist)) {
			bestPoint = { id: pt.id, x: pos.x, y: pos.y, dist }
		}
	}
	if (bestPoint !== undefined) {
		return {
			kind: "point",
			pointId: bestPoint.id,
			x: round1(bestPoint.x),
			y: round1(bestPoint.y)
		}
	}

	let bestMid:
		| {
				readonly segmentId: string
				readonly aId: string
				readonly bId: string
				readonly x: number
				readonly y: number
				readonly dist: number
		  }
		| undefined
	for (const seg of spec.segments) {
		const a = solved.get(seg.from)
		const b = solved.get(seg.to)
		if (a === undefined || b === undefined) continue
		const mx = (a.x + b.x) / 2
		const my = (a.y + b.y) / 2
		const dist = Math.hypot(mx - cursorX, my - cursorY)
		if (dist <= snapRadius && (bestMid === undefined || dist < bestMid.dist)) {
			bestMid = {
				segmentId: seg.id,
				aId: seg.from,
				bId: seg.to,
				x: mx,
				y: my,
				dist
			}
		}
	}
	if (bestMid !== undefined) {
		return {
			kind: "midpoint",
			segmentId: bestMid.segmentId,
			aId: bestMid.aId,
			bId: bestMid.bId,
			x: round1(bestMid.x),
			y: round1(bestMid.y)
		}
	}

	let bestCircle:
		| {
				readonly circleId: string
				readonly angleDeg: number
				readonly x: number
				readonly y: number
				readonly dist: number
		  }
		| undefined
	for (const circle of spec.circles ?? []) {
		const center = solved.get(circle.centerId)
		const r = resolveCircleRadius(circle, solved)
		if (center === undefined || r === undefined || r < 1) continue
		const distToCenter = Math.hypot(cursorX - center.x, cursorY - center.y)
		const rimDist = Math.abs(distToCenter - r)
		if (
			rimDist <= snapRadius &&
			distToCenter > 1e-3 &&
			(bestCircle === undefined || rimDist < bestCircle.dist)
		) {
			const angleDeg = Math.round(
				(Math.atan2(cursorY - center.y, cursorX - center.x) * 180) / Math.PI
			)
			const rad = (angleDeg * Math.PI) / 180
			bestCircle = {
				circleId: circle.id,
				angleDeg,
				x: center.x + r * Math.cos(rad),
				y: center.y + r * Math.sin(rad),
				dist: rimDist
			}
		}
	}
	if (bestCircle !== undefined) {
		return {
			kind: "on_circle",
			circleId: bestCircle.circleId,
			angleDeg: bestCircle.angleDeg,
			x: round1(bestCircle.x),
			y: round1(bestCircle.y)
		}
	}

	return {
		kind: "free",
		x: round1(cursorX),
		y: round1(cursorY)
	}
}

export function projectMathGeometry2DToSvg(
	spec: MathGeometryBlockSpec
): MathGeometry2DProjectionResult {
	const solvedCoords = solveMathGeometry2DPoints(spec)
	const solvedPoints: ReadonlyArray<MathGeometryPoint> = spec.points.map((pt) => {
		const pos = solvedCoords.get(pt.id)
		return pos !== undefined ? { ...pt, x: pos.x, y: pos.y } : pt
	})
	const pointMap = new Map(solvedPoints.map((pt) => [pt.id, pt]))

	const polygons: Array<ProjectedGeometry2DPolygon> = []
	for (const poly of spec.polygons ?? []) {
		const pts = poly.vertexIds
			.map((id) => pointMap.get(id))
			.filter((pt): pt is NonNullable<typeof pt> => pt !== undefined)
		if (pts.length < 3) {
			continue
		}
		polygons.push({
			id: poly.id,
			pointsStr: pts.map((p) => `${round1(p.x)},${round1(p.y)}`).join(" "),
			fill: poly.fill ?? "none",
			...(poly.fillColor !== undefined ? { fillColor: poly.fillColor } : {}),
			...(poly.fillOpacity !== undefined ? { fillOpacity: poly.fillOpacity } : {})
		})
	}

	const circles: Array<ProjectedGeometry2DCircle> = []
	for (const circle of spec.circles ?? []) {
		const center = pointMap.get(circle.centerId)
		if (center === undefined) {
			continue
		}
		let r = circle.radius ?? 45
		if (circle.throughPointId !== undefined) {
			const rim = pointMap.get(circle.throughPointId)
			if (rim !== undefined) {
				r = Math.hypot(rim.x - center.x, rim.y - center.y)
			}
		}
		if (!Number.isFinite(r) || r < 1) {
			continue
		}
		const strokeDasharray = circle.style === "dashed" ? "5,5" : undefined
		let arcPathD: string | undefined
		let midDeg = -35
		if (
			circle.startAngleDeg !== undefined &&
			circle.endAngleDeg !== undefined &&
			Number.isFinite(circle.startAngleDeg) &&
			Number.isFinite(circle.endAngleDeg)
		) {
			const deltaDeg = normalizeSweepDeltaDeg(circle.endAngleDeg - circle.startAngleDeg)
			const startRad = (-circle.startAngleDeg * Math.PI) / 180
			const deltaRad = (-deltaDeg * Math.PI) / 180
			if (Math.abs(deltaDeg) > 1e-3 && Math.abs(deltaDeg) < 359.9) {
				arcPathD = buildArcSvgPath(center.x, center.y, r, startRad, deltaRad)
				midDeg = circle.startAngleDeg + deltaDeg / 2
			}
		}
		const midRad = (-midDeg * Math.PI) / 180
		const rawLabelX = round1(center.x + (r + 14) * Math.cos(midRad))
		const rawLabelY = round1(center.y + (r + 14) * Math.sin(midRad))
		circles.push({
			id: circle.id,
			cx: round1(center.x),
			cy: round1(center.y),
			r: round1(r),
			strokeDasharray,
			arcPathD,
			labelX: clampIfAnchorInside(rawLabelX, center.x, 14, VIEWPORT_WIDTH - 14, VIEWPORT_WIDTH),
			labelY: clampIfAnchorInside(rawLabelY, center.y, 16, VIEWPORT_HEIGHT - 12, VIEWPORT_HEIGHT),
			...(circle.label !== undefined ? { label: formatSvgLatexLabel(circle.label) } : {}),
			...(circle.arrow !== undefined ? { arrow: circle.arrow } : {}),
			...(circle.strokeColor !== undefined ? { strokeColor: circle.strokeColor } : {}),
			...(circle.strokeWidth !== undefined ? { strokeWidth: circle.strokeWidth } : {})
		})
	}

	const segments: Array<ProjectedGeometry2DSegment> = []
	for (const seg of spec.segments) {
		const from = pointMap.get(seg.from)
		const to = pointMap.get(seg.to)
		if (from === undefined || to === undefined) {
			continue
		}
		const dx = to.x - from.x
		const dy = to.y - from.y
		const len = Math.hypot(dx, dy)
		if (len < 1e-3) {
			continue
		}
		const ux = dx / len
		const uy = dy / len
		const nx = -uy
		const ny = ux
		const mx = (from.x + to.x) / 2
		const my = (from.y + to.y) / 2

		const tickCount = seg.tickCount ?? 0
		const tickOffsets =
			tickCount === 1 ? [0] : tickCount === 2 ? [-2.5, 2.5] : tickCount === 3 ? [-4.5, 0, 4.5] : []
		const tickLines: Array<ProjectedGeometry2DSegmentLine> = tickOffsets.map((tOff) => {
			const cx = mx + tOff * ux
			const cy = my + tOff * uy
			return {
				x1: round1(cx - nx * 4.5),
				y1: round1(cy - ny * 4.5),
				x2: round1(cx + nx * 4.5),
				y2: round1(cy + ny * 4.5)
			}
		})

		const parallelCount = seg.parallelMarks ?? 0
		const baseOffset = tickCount > 0 ? 11 : 0
		const parallelOffsets =
			parallelCount === 1
				? [baseOffset]
				: parallelCount === 2
					? [baseOffset - 2.5, baseOffset + 2.5]
					: []
		const parallelPaths = parallelOffsets.map((pOff) => {
			const tipX = round1(mx + (pOff + 2.5) * ux)
			const tipY = round1(my + (pOff + 2.5) * uy)
			const backX = mx + (pOff - 2.5) * ux
			const backY = my + (pOff - 2.5) * uy
			const ax = round1(backX + nx * 4.5)
			const ay = round1(backY + ny * 4.5)
			const bx = round1(backX - nx * 4.5)
			const by = round1(backY - ny * 4.5)
			return `M ${ax} ${ay} L ${tipX} ${tipY} L ${bx} ${by}`
		})

		const orient = nx * 0 + ny * -1 >= 0 ? 1 : -1
		const labelX = clampIfAnchorInside(
			round1(mx + orient * nx * 12),
			mx,
			14,
			VIEWPORT_WIDTH - 14,
			VIEWPORT_WIDTH
		)
		const labelY = clampIfAnchorInside(
			round1(my + orient * ny * 12 + 4),
			my,
			16,
			VIEWPORT_HEIGHT - 12,
			VIEWPORT_HEIGHT
		)

		segments.push({
			id: seg.id,
			x1: round1(from.x),
			y1: round1(from.y),
			x2: round1(to.x),
			y2: round1(to.y),
			strokeDasharray: seg.style === "dashed" ? "5,5" : undefined,
			tickLines,
			parallelPaths,
			labelX,
			labelY,
			...(seg.label !== undefined ? { label: formatSvgLatexLabel(seg.label) } : {}),
			...(seg.arrow !== undefined ? { arrow: seg.arrow } : {}),
			...(seg.strokeColor !== undefined ? { strokeColor: seg.strokeColor } : {}),
			...(seg.strokeWidth !== undefined ? { strokeWidth: seg.strokeWidth } : {})
		})
	}

	const angles: Array<ProjectedGeometry2DAngle> = []
	for (const angle of spec.angles ?? []) {
		const vertex = pointMap.get(angle.vertexId)
		const fromPt = pointMap.get(angle.fromId)
		const toPt = pointMap.get(angle.toId)
		if (vertex === undefined || fromPt === undefined || toPt === undefined) {
			continue
		}
		const lenU = Math.hypot(fromPt.x - vertex.x, fromPt.y - vertex.y)
		const lenV = Math.hypot(toPt.x - vertex.x, toPt.y - vertex.y)
		if (lenU < 1e-3 || lenV < 1e-3) {
			continue
		}
		const ux = (fromPt.x - vertex.x) / lenU
		const uy = (fromPt.y - vertex.y) / lenU
		const vx = (toPt.x - vertex.x) / lenV
		const vy = (toPt.y - vertex.y) / lenV

		let bx = ux + vx
		let by = uy + vy
		const bLen = Math.hypot(bx, by)
		if (bLen > 1e-3) {
			bx /= bLen
			by /= bLen
		} else {
			bx = -uy
			by = ux
		}

		let pathD: string
		if (angle.kind === "right") {
			const s = 11
			const p1x = round1(vertex.x + ux * s)
			const p1y = round1(vertex.y + uy * s)
			const p2x = round1(vertex.x + (ux + vx) * s)
			const p2y = round1(vertex.y + (uy + vy) * s)
			const p3x = round1(vertex.x + vx * s)
			const p3y = round1(vertex.y + vy * s)
			pathD = `M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y}`
		} else {
			const angU = Math.atan2(uy, ux)
			const angV = Math.atan2(vy, vx)
			let delta = angV - angU
			while (delta > Math.PI) delta -= Math.PI * 2
			while (delta < -Math.PI) delta += Math.PI * 2
			const primaryArc = buildArcSvgPath(vertex.x, vertex.y, 20, angU, delta)
			pathD =
				angle.kind === "double-arc"
					? `${primaryArc} ${buildArcSvgPath(vertex.x, vertex.y, 25, angU, delta)}`
					: primaryArc
		}

		angles.push({
			id: angle.id,
			pathD,
			labelX: clampIfAnchorInside(
				round1(vertex.x + bx * 31),
				vertex.x,
				14,
				VIEWPORT_WIDTH - 14,
				VIEWPORT_WIDTH
			),
			labelY: clampIfAnchorInside(
				round1(vertex.y + by * 31 + 4),
				vertex.y,
				16,
				VIEWPORT_HEIGHT - 12,
				VIEWPORT_HEIGHT
			),
			...(angle.label !== undefined ? { label: formatSvgLatexLabel(angle.label) } : {}),
			...(angle.strokeColor !== undefined ? { strokeColor: angle.strokeColor } : {})
		})
	}

	const incidentMap = new Map<string, Array<readonly [number, number]>>()
	const pushIncident = (
		id: string,
		otherX: number,
		otherY: number,
		selfX: number,
		selfY: number
	) => {
		const dx = otherX - selfX
		const dy = otherY - selfY
		const len = Math.hypot(dx, dy)
		if (len < 1e-3) return
		const list = incidentMap.get(id) ?? []
		list.push([dx / len, dy / len])
		incidentMap.set(id, list)
	}
	for (const seg of spec.segments) {
		const from = pointMap.get(seg.from)
		const to = pointMap.get(seg.to)
		if (from !== undefined && to !== undefined) {
			pushIncident(from.id, to.x, to.y, from.x, from.y)
			pushIncident(to.id, from.x, from.y, to.x, to.y)
		}
	}

	const points: Array<ProjectedGeometry2DPoint> = solvedPoints.map((pt) => {
		const pos = pt.labelPos ?? "auto"
		let offX = 0
		let offY = -14
		if (pos !== "auto") {
			const fixed = LABEL_POS_OFFSETS[pos]
			offX = fixed[0]
			offY = fixed[1]
		} else {
			const dirs = incidentMap.get(pt.id) ?? []
			let sx = 0
			let sy = 0
			for (const [ux, uy] of dirs) {
				sx += ux
				sy += uy
			}
			const sLen = Math.hypot(sx, sy)
			if (sLen > 0.15) {
				offX = (-sx / sLen) * 15
				offY = (-sy / sLen) * 15 + 4
			}
		}
		return {
			id: pt.id,
			x: round1(pt.x),
			y: round1(pt.y),
			label: pt.label !== undefined ? formatSvgLatexLabel(pt.label) : pt.id,
			labelX: clampIfAnchorInside(
				round1(pt.x + offX),
				pt.x,
				12,
				VIEWPORT_WIDTH - 12,
				VIEWPORT_WIDTH
			),
			labelY: clampIfAnchorInside(
				round1(pt.y + offY),
				pt.y,
				16,
				VIEWPORT_HEIGHT - 12,
				VIEWPORT_HEIGHT
			),
			showDot: pt.showDot ?? true,
			...(pt.constraint !== undefined ? { constraintTag: pt.constraint._tag } : {})
		}
	})

	let minX = 0
	let minY = 0
	let maxX = VIEWPORT_WIDTH
	let maxY = VIEWPORT_HEIGHT
	for (const pt of points) {
		if (!pt.showDot && pt.label.length === 0) continue
		minX = Math.min(minX, pt.x - 18)
		minY = Math.min(minY, pt.y - 18)
		maxX = Math.max(maxX, pt.x + 18)
		maxY = Math.max(maxY, pt.y + 18)
		if (pt.label.length > 0) {
			minX = Math.min(minX, pt.labelX - 14)
			minY = Math.min(minY, pt.labelY - 14)
			maxX = Math.max(maxX, pt.labelX + 14)
			maxY = Math.max(maxY, pt.labelY + 14)
		}
	}
	for (const c of circles) {
		const orig = (spec.circles ?? []).find((sc) => sc.id === c.id)
		const cBounds = expandCircleOrArcBounds(
			c.cx,
			c.cy,
			c.r,
			orig?.startAngleDeg,
			orig?.endAngleDeg,
			true
		)
		minX = Math.min(minX, cBounds.minX - 12)
		minY = Math.min(minY, cBounds.minY - 12)
		maxX = Math.max(maxX, cBounds.maxX + 12)
		maxY = Math.max(maxY, cBounds.maxY + 12)
		if (c.label !== undefined) {
			minX = Math.min(minX, c.labelX - 14)
			minY = Math.min(minY, c.labelY - 14)
			maxX = Math.max(maxX, c.labelX + 14)
			maxY = Math.max(maxY, c.labelY + 14)
		}
	}
	if (spec.coordinateGrid !== undefined) {
		minX = Math.min(minX, spec.coordinateGrid.minX - 16)
		minY = Math.min(minY, spec.coordinateGrid.minY - 16)
		maxX = Math.max(maxX, spec.coordinateGrid.maxX + 16)
		maxY = Math.max(maxY, spec.coordinateGrid.maxY + 16)
	}
	for (const seg of segments) {
		minX = Math.min(minX, seg.x1 - 12, seg.x2 - 12)
		minY = Math.min(minY, seg.y1 - 12, seg.y2 - 12)
		maxX = Math.max(maxX, seg.x1 + 12, seg.x2 + 12)
		maxY = Math.max(maxY, seg.y1 + 12, seg.y2 + 12)
		if (seg.label !== undefined) {
			minX = Math.min(minX, seg.labelX - 14)
			minY = Math.min(minY, seg.labelY - 14)
			maxX = Math.max(maxX, seg.labelX + 14)
			maxY = Math.max(maxY, seg.labelY + 14)
		}
	}
	for (const poly of polygons) {
		for (const pair of poly.pointsStr.split(/\s+/)) {
			const [pxRaw, pyRaw] = pair.split(",")
			const px = Number(pxRaw)
			const py = Number(pyRaw)
			if (Number.isFinite(px) && Number.isFinite(py)) {
				minX = Math.min(minX, px - 12)
				minY = Math.min(minY, py - 12)
				maxX = Math.max(maxX, px + 12)
				maxY = Math.max(maxY, py + 12)
			}
		}
	}
	for (const ang of angles) {
		if (ang.label !== undefined) {
			minX = Math.min(minX, ang.labelX - 14)
			minY = Math.min(minY, ang.labelY - 14)
			maxX = Math.max(maxX, ang.labelX + 14)
			maxY = Math.max(maxY, ang.labelY + 14)
		}
	}
	const vbMinX = Math.floor(minX)
	const vbMinY = Math.floor(minY)
	const vbWidth = Math.ceil(maxX) - vbMinX
	const vbHeight = Math.ceil(maxY) - vbMinY

	return {
		viewBox: `${vbMinX} ${vbMinY} ${vbWidth} ${vbHeight}`,
		width: vbWidth,
		height: vbHeight,
		bounds: {
			minX: vbMinX,
			minY: vbMinY,
			width: vbWidth,
			height: vbHeight
		},
		polygons,
		circles,
		segments,
		angles,
		points
	}
}

export interface SvgBoundsBoxTransform {
	readonly scaleX: number
	readonly scaleY: number
	readonly transform: string
}

export function computeSvgBoundsBoxTransform(
	bounds: {
		readonly minX: number
		readonly minY: number
		readonly width: number
		readonly height: number
	},
	box: {
		readonly x: number
		readonly y: number
		readonly width: number
		readonly height: number
	}
): SvgBoundsBoxTransform {
	const safeW = Math.max(1, bounds.width)
	const safeH = Math.max(1, bounds.height)
	const scaleX = Math.round((Math.max(1, box.width) / safeW) * 10000) / 10000
	const scaleY = Math.round((Math.max(1, box.height) / safeH) * 10000) / 10000
	const offset =
		bounds.minX !== 0 || bounds.minY !== 0 ? ` translate(${-bounds.minX} ${-bounds.minY})` : ""
	return {
		scaleX,
		scaleY,
		transform: `translate(${box.x} ${box.y}) scale(${scaleX} ${scaleY})${offset}`
	}
}
