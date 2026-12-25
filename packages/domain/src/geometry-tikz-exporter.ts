import {
	LABEL_POS_TO_TIKZ_POS,
	POLYGON_FILL_TO_TIKZ_FILL,
	round1,
	round2,
	solveMathGeometry2DPoints,
	stripOuterMathDelimiters
} from "@ahademy/comark-tikz/core"
import { projectMath3DToSvg } from "./geometry-3d-projector"
import {
	GeometryBlockSpec,
	type MathGeometryAngle,
	type MathGeometryPoint,
	MathGeometryPointConstraint
} from "./stem-blocks"

const formatTikzMathLabel = (raw: string): string => `$${stripOuterMathDelimiters(raw)}$`

const collectPointDependencyIds = (pt: MathGeometryPoint): ReadonlyArray<string> => {
	if (pt.constraint === undefined) return []
	return MathGeometryPointConstraint.match(pt.constraint, {
		midpoint: ({ aId, bId }) => [aId, bId],
		ratio: ({ aId, bId }) => [aId, bId],
		perpendicular_foot: ({ pointId, lineAId, lineBId }) => [pointId, lineAId, lineBId],
		parallel_offset: ({ baseId, vecFromId, vecToId }) => [baseId, vecFromId, vecToId],
		on_circle: () => [],
		intersection_ll: ({ a1Id, a2Id, b1Id, b2Id }) => [a1Id, a2Id, b1Id, b2Id],
		circumcenter: ({ aId, bId, cId }) => [aId, bId, cId]
	})
}

const sortPointsTopologically = (
	points: ReadonlyArray<MathGeometryPoint>
): ReadonlyArray<MathGeometryPoint> => {
	const byId = new Map(points.map((p) => [p.id, p]))
	const stateById = new Map<string, "visiting" | "done">()
	const sorted: Array<MathGeometryPoint> = []

	const visit = (pt: MathGeometryPoint): void => {
		const status = stateById.get(pt.id)
		if (status === "done" || status === "visiting") return
		stateById.set(pt.id, "visiting")
		for (const depId of collectPointDependencyIds(pt)) {
			const dep = byId.get(depId)
			if (dep !== undefined) visit(dep)
		}
		stateById.set(pt.id, "done")
		sorted.push(pt)
	}

	for (const pt of points) {
		visit(pt)
	}
	return sorted
}

const formatTikzCoordLine = (
	pt: MathGeometryPoint,
	solved: ReadonlyMap<string, { readonly x: number; readonly y: number }>,
	emittedIds: ReadonlySet<string>,
	minX: number,
	maxY: number,
	scale: number
): string | null => {
	const pos = solved.get(pt.id)
	if (pos === undefined) return null

	const labelOpt = (() => {
		if (pt.showDot === false && (pt.label === undefined || pt.label.length === 0)) {
			return ""
		}
		const tikzPos = LABEL_POS_TO_TIKZ_POS[pt.labelPos ?? "auto"]
		const labelText = pt.label ?? pt.id
		return `[label=${tikzPos}:{${formatTikzMathLabel(labelText)}}]`
	})()

	if (pt.constraint !== undefined) {
		const depIds = collectPointDependencyIds(pt)
		const allDepsEmitted = depIds.every((depId) => emittedIds.has(depId))
		const calcExpr = allDepsEmitted
			? MathGeometryPointConstraint.match(pt.constraint, {
					midpoint: ({ aId, bId }) => `($(${aId})!0.5!(${bId})$)`,
					ratio: ({ aId, bId, t }) => `($(${aId})!${round2(t)}!(${bId})$)`,
					perpendicular_foot: ({ pointId, lineAId, lineBId }) =>
						`($(${lineAId})!(${pointId})!(${lineBId})$)`,
					parallel_offset: ({ baseId, vecFromId, vecToId }) =>
						`($(${baseId})+(${vecToId})-(${vecFromId})$)`,
					on_circle: () => null,
					intersection_ll: () => null,
					circumcenter: () => null
				})
			: null
		if (calcExpr !== null) {
			return `  \\coordinate${labelOpt} (${pt.id}) at ${calcExpr};`
		}
	}

	const tx = round2((pos.x - minX) / scale)
	const ty = round2((maxY - pos.y) / scale)
	return `  \\coordinate${labelOpt} (${pt.id}) at (${tx},${ty});`
}

const orderAngleRaysCounterClockwise = (
	ang: MathGeometryAngle,
	solved: ReadonlyMap<string, { readonly x: number; readonly y: number }>
): readonly [string, string] => {
	const v = solved.get(ang.vertexId)
	const a = solved.get(ang.fromId)
	const b = solved.get(ang.toId)
	if (v === undefined || a === undefined || b === undefined) {
		return [ang.fromId, ang.toId]
	}
	const svgCross = (a.x - v.x) * (b.y - v.y) - (a.y - v.y) * (b.x - v.x)
	return svgCross > 0 ? [ang.toId, ang.fromId] : [ang.fromId, ang.toId]
}

/** Exports 2D or 3D geometry into idiomatic standard TikZ compatible with `parseGeometryDsl`. */
export function formatGeometrySpecToTikz(spec: GeometryBlockSpec): string {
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

			const lines: Array<string> = ["\\begin{tikzpicture}[thick]"]
			const emittedIds = new Set<string>()
			for (const pt of sortPointsTopologically(geom.points)) {
				const line = formatTikzCoordLine(pt, solved, emittedIds, minX, maxY, scale)
				if (line !== null) {
					lines.push(line)
					emittedIds.add(pt.id)
				}
			}

			for (const poly of geom.polygons ?? []) {
				const fillKind = poly.fill ?? "none"
				if (fillKind !== "none" && poly.vertexIds.length >= 3) {
					const tikzFill = POLYGON_FILL_TO_TIKZ_FILL[fillKind]
					lines.push(
						`  \\fill[${tikzFill}] ${poly.vertexIds.map((id) => `(${id})`).join(" -- ")} -- cycle;`
					)
				}
			}

			for (const circle of geom.circles ?? []) {
				const opts: Array<string> = []
				if (circle.style === "dashed") opts.push("dashed")
				if (circle.arrow === "end") opts.push("->")
				else if (circle.arrow === "start") opts.push("<-")
				else if (circle.arrow === "both") opts.push("<->")
				const opt = opts.length > 0 ? `[${opts.join(", ")}]` : ""
				const centerPos = solved.get(circle.centerId)
				let rPx = circle.radius ?? 45
				if (circle.throughPointId !== undefined) {
					const rimPos = solved.get(circle.throughPointId)
					if (centerPos !== undefined && rimPos !== undefined) {
						rPx = Math.hypot(rimPos.x - centerPos.x, rimPos.y - centerPos.y)
					}
				}
				const rCm = round2(rPx / scale)
				if (!Number.isFinite(rPx) || rPx < 1 || rCm <= 0) {
					continue
				}
				if (
					circle.startAngleDeg !== undefined &&
					circle.endAngleDeg !== undefined &&
					centerPos !== undefined
				) {
					const startRad = (circle.startAngleDeg * Math.PI) / 180
					const startX = round2((centerPos.x - minX) / scale + rCm * Math.cos(startRad))
					const startY = round2((maxY - centerPos.y) / scale + rCm * Math.sin(startRad))
					const arcLabelNode =
						circle.label !== undefined && circle.label.length > 0
							? ` node[midway, above] {${formatTikzMathLabel(circle.label)}}`
							: ""
					lines.push(
						`  \\draw${opt} (${startX},${startY}) arc (${round1(circle.startAngleDeg)}:${round1(circle.endAngleDeg)}:${rCm})${arcLabelNode};`
					)
				} else {
					lines.push(`  \\draw${opt} (${circle.centerId}) circle (${rCm});`)
				}
			}

			for (const seg of geom.segments) {
				const segOpts: Array<string> = []
				if (seg.style === "dashed") segOpts.push("dashed")
				if (seg.arrow === "end") segOpts.push("->")
				else if (seg.arrow === "start") segOpts.push("<-")
				else if (seg.arrow === "both") segOpts.push("<->")
				const opt = segOpts.length > 0 ? `[${segOpts.join(", ")}]` : ""
				if (seg.label !== undefined && seg.label.length > 0) {
					lines.push(
						`  \\draw${opt} (${seg.from}) -- node[midway, above] {${formatTikzMathLabel(seg.label)}} (${seg.to});`
					)
				} else {
					lines.push(`  \\draw${opt} (${seg.from}) -- (${seg.to});`)
				}
			}

			for (const pt of geom.points) {
				if (pt.showDot === true && !/^P\d+$|^C\d+$/.test(pt.id)) {
					lines.push(`  \\fill (${pt.id}) circle (1.8pt);`)
				}
			}

			for (const ang of geom.angles ?? []) {
				const [ccwFrom, ccwTo] = orderAngleRaysCounterClockwise(ang, solved)
				const labelPart =
					ang.label !== undefined && ang.label.length > 0
						? `, "${formatTikzMathLabel(ang.label)}"`
						: ""
				if (ang.kind === "right") {
					lines.push(
						`  \\pic[draw, angle radius=4mm${labelPart}] {right angle=${ccwFrom}--${ang.vertexId}--${ccwTo}};`
					)
				} else {
					const doublePart = ang.kind === "double-arc" ? ", double" : ""
					lines.push(
						`  \\pic[draw, angle radius=7mm, angle eccentricity=1.5${doublePart}${labelPart}] {angle=${ccwFrom}--${ang.vertexId}--${ccwTo}};`
					)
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

			const lines: Array<string> = ["\\begin{tikzpicture}[thick]"]
			for (const v of proj.vertices2D) {
				const tx = round2((v.x - minX) / scale)
				const ty = round2((maxY - v.y) / scale)
				lines.push(
					`  \\coordinate[label=above:{${formatTikzMathLabel(v.labelLatex)}}] (${v.id}) at (${tx},${ty});`
				)
			}
			for (const edge of solidSpec.edges) {
				const projEdge = proj.edges2D.find((e) => e.id === `${edge.from}-${edge.to}`)
				const isDashed =
					edge.style === "dashed" ||
					(projEdge !== undefined && projEdge.strokeDasharray !== undefined)
				const opt = isDashed ? "[dashed]" : ""
				lines.push(`  \\draw${opt} (${edge.from}) -- (${edge.to});`)
			}
			lines.push("\\end{tikzpicture}")
			return lines.join("\n")
		}
	})
}
