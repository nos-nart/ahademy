import { formatSvgLatexLabel } from "@ahademy/comark-tikz/core"
import {
	Math3DCurvedSolid,
	type Math3DBlockSpec,
	type Math3DVertex,
	Math3DVertexConstraint
} from "./stem-blocks"

export interface Projected2DVertex {
	readonly id: string
	readonly x: number
	readonly y: number
	readonly depth: number
	readonly labelLatex: string
	readonly constraintTag?: Math3DVertexConstraint["_tag"] | undefined
}

export interface Projected2DEdge {
	readonly id: string
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
	readonly strokeDasharray: string | undefined
}

export interface Projected2DSegment {
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
}

export interface ProjectedCurvedSolid2D {
	readonly frontPaths: ReadonlyArray<string>
	readonly backDashedPaths: ReadonlyArray<string>
	readonly silhouetteLines: ReadonlyArray<Projected2DSegment>
	readonly sphereOutline?:
		| {
				readonly cx: number
				readonly cy: number
				readonly r: number
		  }
		| undefined
}

export interface Projected3DAngleArc {
	readonly id: string
	readonly pathD: string
	readonly labelX: number
	readonly labelY: number
	readonly label?: string | undefined
}

export interface Math3DProjectionResult {
	readonly viewBox: string
	readonly vertices2D: ReadonlyArray<Projected2DVertex>
	readonly edges2D: ReadonlyArray<Projected2DEdge>
	readonly curvedSolids2D: ReadonlyArray<ProjectedCurvedSolid2D>
	readonly heightFootMarks2D: ReadonlyArray<string>
	readonly angles2D: ReadonlyArray<Projected3DAngleArc>
}

interface Point3DProjected {
	readonly x: number
	readonly y: number
	readonly depth: number
}

const SCALE = 42
const CENTER_X = 160
const CENTER_Y = 140
const CIRCLE_SAMPLES = 48

const round2 = (value: number): number => Math.round(value * 100) / 100

const projectPoint = (
	vx: number,
	vy: number,
	vz: number,
	cosA: number,
	sinA: number,
	cosE: number,
	sinE: number
): Point3DProjected => {
	const rx = vx * cosA - vy * sinA
	const ry = vx * sinA + vy * cosA
	return {
		x: round2(CENTER_X + rx * SCALE),
		y: round2(CENTER_Y - (vz * cosE - ry * sinE) * SCALE),
		depth: Number((ry * cosE + vz * sinE).toFixed(3))
	}
}

const pointsToPolylinePath = (pts: ReadonlyArray<Point3DProjected>): string =>
	pts.map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x} ${pt.y}`).join(" ")

function buildHorizontalCircleProjection(
	cx: number,
	cy: number,
	cz: number,
	radius: number,
	alwaysSolid: boolean,
	cosA: number,
	sinA: number,
	cosE: number,
	sinE: number
): {
	readonly samples: ReadonlyArray<Point3DProjected>
	readonly centerProj: Point3DProjected
	readonly frontPaths: ReadonlyArray<string>
	readonly backDashedPaths: ReadonlyArray<string>
} {
	const safeR = Math.max(0.05, radius)
	const centerProj = projectPoint(cx, cy, cz, cosA, sinA, cosE, sinE)
	const samples: Array<Point3DProjected> = []
	for (let k = 0; k < CIRCLE_SAMPLES; k += 1) {
		const theta = (k / CIRCLE_SAMPLES) * Math.PI * 2
		samples.push(
			projectPoint(
				cx + safeR * Math.cos(theta),
				cy + safeR * Math.sin(theta),
				cz,
				cosA,
				sinA,
				cosE,
				sinE
			)
		)
	}

	if (alwaysSolid) {
		const first = samples[0]
		return {
			samples,
			centerProj,
			frontPaths:
				first !== undefined ? [`${pointsToPolylinePath(samples)} L ${first.x} ${first.y} Z`] : [],
			backDashedPaths: []
		}
	}

	const frontPaths: Array<string> = []
	const backDashedPaths: Array<string> = []
	let activeKind: "front" | "back" | null = null
	let activeRun: Array<Point3DProjected> = []

	const flushRun = () => {
		if (activeRun.length < 2 || activeKind === null) {
			activeRun = []
			return
		}
		const pathD = pointsToPolylinePath(activeRun)
		if (activeKind === "front") {
			frontPaths.push(pathD)
		} else {
			backDashedPaths.push(pathD)
		}
		activeRun = []
	}

	for (let k = 0; k < CIRCLE_SAMPLES; k += 1) {
		const p0 = samples[k]
		const p1 = samples[(k + 1) % CIRCLE_SAMPLES]
		if (p0 === undefined || p1 === undefined) {
			continue
		}
		const midDepth = (p0.depth + p1.depth) / 2
		const segKind: "front" | "back" = midDepth >= centerProj.depth - 0.002 ? "front" : "back"
		if (activeKind !== segKind) {
			flushRun()
			activeKind = segKind
			activeRun = [p0, p1]
		} else {
			activeRun.push(p1)
		}
	}
	flushRun()

	return {
		samples,
		centerProj,
		frontPaths,
		backDashedPaths
	}
}

function findExtremeTangentPoints(
	samples: ReadonlyArray<Point3DProjected>,
	centerProj: Point3DProjected,
	nx: number,
	ny: number
): readonly [Point3DProjected, Point3DProjected] | null {
	let minPt: Point3DProjected | undefined
	let maxPt: Point3DProjected | undefined
	let minDot = Number.POSITIVE_INFINITY
	let maxDot = Number.NEGATIVE_INFINITY
	for (const pt of samples) {
		const dot = (pt.x - centerProj.x) * nx + (pt.y - centerProj.y) * ny
		if (dot < minDot) {
			minDot = dot
			minPt = pt
		}
		if (dot > maxDot) {
			maxDot = dot
			maxPt = pt
		}
	}
	if (minPt === undefined || maxPt === undefined) {
		return null
	}
	return [minPt, maxPt]
}

function computeAxisNormal2D(
	bot: Point3DProjected,
	top: Point3DProjected
): readonly [number, number] | null {
	const dx = top.x - bot.x
	const dy = top.y - bot.y
	const len = Math.hypot(dx, dy)
	if (len < 3) {
		return null
	}
	return [-dy / len, dx / len]
}

export function solveMath3DVertices(spec: Math3DBlockSpec): ReadonlyArray<Math3DVertex> {
	const posMap = new Map<string, readonly [number, number, number]>()
	for (const vertex of spec.vertices) {
		posMap.set(vertex.id, vertex.position)
	}

	for (let iter = 0; iter < 4; iter += 1) {
		let changed = false
		for (const vertex of spec.vertices) {
			if (vertex.constraint === undefined) {
				continue
			}
			const fallback = posMap.get(vertex.id) ?? vertex.position
			const next = Math3DVertexConstraint.match(vertex.constraint, {
				midpoint: ({ aId, bId }) => {
					const a = posMap.get(aId)
					const b = posMap.get(bId)
					if (a === undefined || b === undefined) return fallback
					return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as const
				},
				ratio: ({ aId, bId, t }) => {
					const a = posMap.get(aId)
					const b = posMap.get(bId)
					if (a === undefined || b === undefined) return fallback
					return [
						a[0] + (b[0] - a[0]) * t,
						a[1] + (b[1] - a[1]) * t,
						a[2] + (b[2] - a[2]) * t
					] as const
				},
				centroid: ({ vertexIds }) => {
					const coords = vertexIds
						.map((id) => posMap.get(id))
						.filter((p): p is readonly [number, number, number] => p !== undefined)
					if (coords.length === 0) return fallback
					let sx = 0
					let sy = 0
					let sz = 0
					for (const [cx, cy, cz] of coords) {
						sx += cx
						sy += cy
						sz += cz
					}
					return [sx / coords.length, sy / coords.length, sz / coords.length] as const
				}
			})
			if (
				Number.isFinite(next[0]) &&
				Number.isFinite(next[1]) &&
				Number.isFinite(next[2]) &&
				(Math.abs(next[0] - fallback[0]) > 1e-4 ||
					Math.abs(next[1] - fallback[1]) > 1e-4 ||
					Math.abs(next[2] - fallback[2]) > 1e-4)
			) {
				changed = true
			}
			if (Number.isFinite(next[0]) && Number.isFinite(next[1]) && Number.isFinite(next[2])) {
				posMap.set(vertex.id, next)
			}
		}
		if (!changed) {
			break
		}
	}

	return spec.vertices.map((vertex) => {
		const pos = posMap.get(vertex.id) ?? vertex.position
		return {
			...vertex,
			position: [pos[0], pos[1], pos[2]]
		}
	})
}

export const projectMath3DToSvg = (spec: Math3DBlockSpec): Math3DProjectionResult => {
	const solvedVertices = solveMath3DVertices(spec)
	const azimuthRad = (spec.cameraAzimuthDeg * Math.PI) / 180
	const elevationRad = (spec.cameraElevationDeg * Math.PI) / 180
	const cosA = Math.cos(azimuthRad)
	const sinA = Math.sin(azimuthRad)
	const cosE = Math.cos(elevationRad)
	const sinE = Math.sin(elevationRad)

	const verticesById = new Map<string, Projected2DVertex>()
	const vertices2D: Array<Projected2DVertex> = []

	for (const vertex of solvedVertices) {
		const [vx, vy, vz] = vertex.position
		const projectedPoint = projectPoint(vx, vy, vz, cosA, sinA, cosE, sinE)
		const projected: Projected2DVertex = {
			id: vertex.id,
			x: projectedPoint.x,
			y: projectedPoint.y,
			depth: projectedPoint.depth,
			labelLatex: formatSvgLatexLabel(vertex.labelLatex),
			...(vertex.constraint !== undefined ? { constraintTag: vertex.constraint._tag } : {})
		}
		verticesById.set(vertex.id, projected)
		vertices2D.push(projected)
	}

	const edges2D: Array<Projected2DEdge> = []
	for (const edge of spec.edges) {
		const from = verticesById.get(edge.from)
		const to = verticesById.get(edge.to)
		if (!from || !to) {
			continue
		}
		const isDashed =
			edge.style === "dashed" || (edge.style === "auto" && (from.depth < -0.5 || to.depth < -0.5))
		edges2D.push({
			id: `${edge.from}-${edge.to}`,
			x1: from.x,
			y1: from.y,
			x2: to.x,
			y2: to.y,
			strokeDasharray: isDashed ? "5,5" : undefined
		})
	}

	const lookingFromBelow = spec.cameraElevationDeg < 0
	const curvedSolids2D: Array<ProjectedCurvedSolid2D> = []
	for (const solid of spec.curvedSolids ?? []) {
		const projectedSolid = Math3DCurvedSolid.match(solid, {
			cone: (coneSolid): ProjectedCurvedSolid2D => {
				const [cx, cy, cz] = coneSolid.center
				const base = buildHorizontalCircleProjection(
					cx,
					cy,
					cz,
					coneSolid.radius,
					lookingFromBelow,
					cosA,
					sinA,
					cosE,
					sinE
				)
				const apex = projectPoint(cx, cy, cz + coneSolid.height, cosA, sinA, cosE, sinE)
				const normal = computeAxisNormal2D(base.centerProj, apex)
				const extreme =
					normal !== null
						? findExtremeTangentPoints(base.samples, base.centerProj, normal[0], normal[1])
						: null
				const silhouetteLines: Array<Projected2DSegment> =
					extreme !== null
						? [
								{ x1: apex.x, y1: apex.y, x2: extreme[0].x, y2: extreme[0].y },
								{ x1: apex.x, y1: apex.y, x2: extreme[1].x, y2: extreme[1].y }
							]
						: []
				return {
					frontPaths: base.frontPaths,
					backDashedPaths: base.backDashedPaths,
					silhouetteLines
				}
			},
			cylinder: (cylSolid): ProjectedCurvedSolid2D => {
				const [cx, cy, cz] = cylSolid.center
				const bottom = buildHorizontalCircleProjection(
					cx,
					cy,
					cz,
					cylSolid.radius,
					lookingFromBelow,
					cosA,
					sinA,
					cosE,
					sinE
				)
				const top = buildHorizontalCircleProjection(
					cx,
					cy,
					cz + cylSolid.height,
					cylSolid.radius,
					!lookingFromBelow,
					cosA,
					sinA,
					cosE,
					sinE
				)
				const normal = computeAxisNormal2D(bottom.centerProj, top.centerProj)
				const botExtreme =
					normal !== null
						? findExtremeTangentPoints(bottom.samples, bottom.centerProj, normal[0], normal[1])
						: null
				const topExtreme =
					normal !== null
						? findExtremeTangentPoints(top.samples, top.centerProj, normal[0], normal[1])
						: null
				const silhouetteLines: Array<Projected2DSegment> =
					botExtreme !== null && topExtreme !== null
						? [
								{
									x1: botExtreme[0].x,
									y1: botExtreme[0].y,
									x2: topExtreme[0].x,
									y2: topExtreme[0].y
								},
								{
									x1: botExtreme[1].x,
									y1: botExtreme[1].y,
									x2: topExtreme[1].x,
									y2: topExtreme[1].y
								}
							]
						: []
				return {
					frontPaths: [...bottom.frontPaths, ...top.frontPaths],
					backDashedPaths: [...bottom.backDashedPaths, ...top.backDashedPaths],
					silhouetteLines
				}
			},
			frustum_cone: (frustumSolid): ProjectedCurvedSolid2D => {
				const [cx, cy, cz] = frustumSolid.center
				const bottom = buildHorizontalCircleProjection(
					cx,
					cy,
					cz,
					frustumSolid.radius,
					lookingFromBelow,
					cosA,
					sinA,
					cosE,
					sinE
				)
				const top = buildHorizontalCircleProjection(
					cx,
					cy,
					cz + frustumSolid.height,
					frustumSolid.topRadius,
					!lookingFromBelow,
					cosA,
					sinA,
					cosE,
					sinE
				)
				const normal = computeAxisNormal2D(bottom.centerProj, top.centerProj)
				const botExtreme =
					normal !== null
						? findExtremeTangentPoints(bottom.samples, bottom.centerProj, normal[0], normal[1])
						: null
				const topExtreme =
					normal !== null
						? findExtremeTangentPoints(top.samples, top.centerProj, normal[0], normal[1])
						: null
				const silhouetteLines: Array<Projected2DSegment> =
					botExtreme !== null && topExtreme !== null
						? [
								{
									x1: botExtreme[0].x,
									y1: botExtreme[0].y,
									x2: topExtreme[0].x,
									y2: topExtreme[0].y
								},
								{
									x1: botExtreme[1].x,
									y1: botExtreme[1].y,
									x2: topExtreme[1].x,
									y2: topExtreme[1].y
								}
							]
						: []
				return {
					frontPaths: [...bottom.frontPaths, ...top.frontPaths],
					backDashedPaths: [...bottom.backDashedPaths, ...top.backDashedPaths],
					silhouetteLines
				}
			},
			sphere: (sphereSolid): ProjectedCurvedSolid2D => {
				const [cx, cy, cz] = sphereSolid.center
				const equator = buildHorizontalCircleProjection(
					cx,
					cy,
					cz,
					sphereSolid.radius,
					false,
					cosA,
					sinA,
					cosE,
					sinE
				)
				return {
					frontPaths: equator.frontPaths,
					backDashedPaths: equator.backDashedPaths,
					silhouetteLines: [],
					sphereOutline: {
						cx: equator.centerProj.x,
						cy: equator.centerProj.y,
						r: round2(Math.max(2, sphereSolid.radius * SCALE))
					}
				}
			}
		})
		curvedSolids2D.push(projectedSolid)
	}

	const heightFootMarks2D: Array<string> = []
	for (const h of spec.heights ?? []) {
		const apex = verticesById.get(h.apexId)
		const foot = verticesById.get(h.footId)
		if (!apex || !foot) {
			continue
		}
		const ax = apex.x - foot.x
		const ay = apex.y - foot.y
		const aLen = Math.hypot(ax, ay)
		if (aLen < 8) {
			continue
		}
		const ux = ax / aLen
		const uy = ay / aLen

		let hx = 1
		let hy = 0
		for (const edge of spec.edges) {
			const otherId =
				edge.from === h.footId ? edge.to : edge.to === h.footId ? edge.from : undefined
			if (otherId === undefined || otherId === h.apexId) {
				continue
			}
			const other = verticesById.get(otherId)
			if (other === undefined) {
				continue
			}
			const ex = other.x - foot.x
			const ey = other.y - foot.y
			const eLen = Math.hypot(ex, ey)
			if (eLen < 6) {
				continue
			}
			const candX = ex / eLen
			const candY = ey / eLen
			if (Math.abs(ux * candY - uy * candX) > 0.25) {
				hx = candX
				hy = candY
				break
			}
		}
		if (Math.abs(ux * hy - uy * hx) <= 0.25) {
			hx = -uy
			hy = ux
		}
		const s = 8
		const p1x = round2(foot.x + hx * s)
		const p1y = round2(foot.y + hy * s)
		const p2x = round2(foot.x + (hx + ux) * s)
		const p2y = round2(foot.y + (hy + uy) * s)
		const p3x = round2(foot.x + ux * s)
		const p3y = round2(foot.y + uy * s)
		heightFootMarks2D.push(`M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y}`)
	}

	const angles2D: Array<Projected3DAngleArc> = []
	for (let idx = 0; idx < (spec.angles?.length ?? 0); idx += 1) {
		const angle = spec.angles?.[idx]
		if (angle === undefined) {
			continue
		}
		const vertex = verticesById.get(angle.vertexId)
		const fromPt = verticesById.get(angle.fromId)
		const toPt = verticesById.get(angle.toId)
		if (!vertex || !fromPt || !toPt) {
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
		const angU = Math.atan2(uy, ux)
		const angV = Math.atan2(vy, vx)
		let delta = angV - angU
		while (delta > Math.PI) delta -= Math.PI * 2
		while (delta < -Math.PI) delta += Math.PI * 2
		const r = 18
		const sx = round2(vertex.x + r * Math.cos(angU))
		const sy = round2(vertex.y + r * Math.sin(angU))
		const ex = round2(vertex.x + r * Math.cos(angU + delta))
		const ey = round2(vertex.y + r * Math.sin(angU + delta))
		const sweepFlag = delta >= 0 ? 1 : 0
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
		angles2D.push({
			id: `ang3d-${idx}-${angle.vertexId}`,
			pathD: `M ${sx} ${sy} A ${r} ${r} 0 0 ${sweepFlag} ${ex} ${ey}`,
			labelX: round2(vertex.x + bx * 27),
			labelY: round2(vertex.y + by * 27 + 3),
			...(angle.label !== undefined ? { label: formatSvgLatexLabel(angle.label) } : {})
		})
	}

	return {
		viewBox: "0 0 320 240",
		vertices2D,
		edges2D,
		curvedSolids2D,
		heightFootMarks2D,
		angles2D
	}
}
