import type { Math3DBlockSpec } from "@ahademy/domain"

export interface Projected2DVertex {
	readonly id: string
	readonly x: number
	readonly y: number
	readonly depth: number
	readonly labelLatex: string
}

export interface Projected2DEdge {
	readonly id: string
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
	readonly strokeDasharray: string | undefined
}

export interface Math3DProjectionResult {
	readonly viewBox: string
	readonly vertices2D: ReadonlyArray<Projected2DVertex>
	readonly edges2D: ReadonlyArray<Projected2DEdge>
}

export const projectMath3DToSvg = (
	spec: Math3DBlockSpec
): Math3DProjectionResult => {
	const azimuthRad = (spec.cameraAzimuthDeg * Math.PI) / 180
	const elevationRad = (spec.cameraElevationDeg * Math.PI) / 180
	const cosA = Math.cos(azimuthRad)
	const sinA = Math.sin(azimuthRad)
	const cosE = Math.cos(elevationRad)
	const sinE = Math.sin(elevationRad)
	const scale = 42
	const centerX = 160
	const centerY = 140

	const verticesById = new Map<string, Projected2DVertex>()
	const vertices2D: Array<Projected2DVertex> = []

	for (const vertex of spec.vertices) {
		const [vx, vy, vz] = vertex.position
		const rx = vx * cosA - vy * sinA
		const ry = vx * sinA + vy * cosA
		const screenX = Number((centerX + rx * scale).toFixed(2))
		const screenY = Number(
			(centerY - (vz * cosE - ry * sinE) * scale).toFixed(2)
		)
		const depth = Number((ry * cosE + vz * sinE).toFixed(3))
		const projected: Projected2DVertex = {
			id: vertex.id,
			x: screenX,
			y: screenY,
			depth,
			labelLatex: vertex.labelLatex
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
			edge.style === "dashed" ||
			(edge.style === "auto" && (from.depth < -0.5 || to.depth < -0.5))
		edges2D.push({
			id: `${edge.from}-${edge.to}`,
			x1: from.x,
			y1: from.y,
			x2: to.x,
			y2: to.y,
			strokeDasharray: isDashed ? "5,5" : undefined
		})
	}

	return {
		viewBox: "0 0 320 240",
		vertices2D,
		edges2D
	}
}
