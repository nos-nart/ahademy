import type { AnatomyPart, AnatomyPoint } from "@ahademy/domain"
import {
	type AnatomyPartTransform,
	type ProjectedPoint2D,
	projectIsoPoint
} from "./anatomy-geometry"

export function renderPartGeometrySvg(
	part: AnatomyPart,
	transform: AnatomyPartTransform,
	azimuth: number,
	elevation: number,
	isHighlighted: boolean,
	isActive: boolean
): {
	readonly depth: number
	readonly element: React.ReactNode
} {
	const { offset, turn, stretch } = transform
	const g = part.geometry
	const strokeColor = isActive ? "var(--color-primary)" : "currentColor"
	const strokeOpacity = isActive ? 1 : isHighlighted ? 0.9 : 0.45
	const fillOpacity = isActive ? 0.24 : isHighlighted ? 0.14 : 0.06
	const strokeWidth = isActive ? 2.2 : isHighlighted ? 1.7 : 1.2

	if (g.kind === "box") {
		const x0 = g.x + offset.x
		const y0 = g.y + offset.y
		const z0 = g.z + offset.z
		const w = Math.max(8, g.w + (stretch > 0 ? stretch * 0.25 : 0))
		const d = Math.max(8, g.d)
		const h = Math.max(4, g.h)

		const corners = {
			b01: projectIsoPoint({ x: x0, y: y0 + d, z: z0 }, azimuth, elevation),
			b10: projectIsoPoint({ x: x0 + w, y: y0, z: z0 }, azimuth, elevation),
			b11: projectIsoPoint(
				{ x: x0 + w, y: y0 + d, z: z0 },
				azimuth,
				elevation
			),
			t00: projectIsoPoint({ x: x0, y: y0, z: z0 + h }, azimuth, elevation),
			t10: projectIsoPoint(
				{ x: x0 + w, y: y0, z: z0 + h },
				azimuth,
				elevation
			),
			t11: projectIsoPoint(
				{ x: x0 + w, y: y0 + d, z: z0 + h },
				azimuth,
				elevation
			),
			t01: projectIsoPoint(
				{ x: x0, y: y0 + d, z: z0 + h },
				azimuth,
				elevation
			)
		}
		const center = projectIsoPoint(
			{ x: x0 + w / 2, y: y0 + d / 2, z: z0 + h / 2 },
			azimuth,
			elevation
		)
		const poly = (pts: ReadonlyArray<ProjectedPoint2D>) =>
			pts.map((p) => `${p.u},${p.v}`).join(" ")

		return {
			depth: center.depth,
			element: (
				<g
					stroke={strokeColor}
					strokeOpacity={strokeOpacity}
					strokeWidth={strokeWidth}
					strokeLinejoin="round"
				>
					<polygon
						points={poly([
							corners.b01,
							corners.b11,
							corners.t11,
							corners.t01
						])}
						fill="currentColor"
						fillOpacity={fillOpacity}
					/>
					<polygon
						points={poly([
							corners.b10,
							corners.b11,
							corners.t11,
							corners.t10
						])}
						fill="currentColor"
						fillOpacity={fillOpacity * 0.85}
					/>
					<polygon
						points={poly([
							corners.t00,
							corners.t10,
							corners.t11,
							corners.t01
						])}
						fill="currentColor"
						fillOpacity={fillOpacity * 1.25}
					/>
					<text
						x={center.u}
						y={corners.t00.v - 6}
						textAnchor="middle"
						fontSize={9}
						fill="currentColor"
						stroke="none"
						opacity={isActive || isHighlighted ? 0.95 : 0.65}
					>
						{part.name}
					</text>
				</g>
			)
		}
	}

	if (g.kind === "spring") {
		const len = Math.max(16, g.length + stretch)
		const turns = Math.max(3, g.turns)
		const samples = turns * 8
		const pts: Array<string> = []
		for (let i = 0; i <= samples; i++) {
			const t = i / samples
			const theta = t * turns * Math.PI * 2
			const along = t * len
			const radialA = Math.cos(theta) * g.radius
			const radialB = Math.sin(theta) * g.radius
			const worldPt: AnatomyPoint =
				g.axis === "x"
					? {
							x: g.x + offset.x + along,
							y: g.y + offset.y + radialA,
							z: g.z + offset.z + radialB
						}
					: g.axis === "y"
						? {
								x: g.x + offset.x + radialA,
								y: g.y + offset.y + along,
								z: g.z + offset.z + radialB
							}
						: {
								x: g.x + offset.x + radialA,
								y: g.y + offset.y + radialB,
								z: g.z + offset.z + along
							}
			const proj = projectIsoPoint(worldPt, azimuth, elevation)
			pts.push(`${proj.u},${proj.v}`)
		}
		const mid = projectIsoPoint(
			{
				x: g.x + offset.x + (g.axis === "x" ? len / 2 : 0),
				y: g.y + offset.y + (g.axis === "y" ? len / 2 : 0),
				z: g.z + offset.z + (g.axis === "z" ? len / 2 : 0)
			},
			azimuth,
			elevation
		)
		return {
			depth: mid.depth,
			element: (
				<polyline
					points={pts.join(" ")}
					fill="none"
					stroke={strokeColor}
					strokeOpacity={strokeOpacity}
					strokeWidth={strokeWidth + 0.4}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			)
		}
	}

	if (g.kind === "rod") {
		const len = Math.max(10, g.length + stretch)
		const start = projectIsoPoint(
			{ x: g.x + offset.x, y: g.y + offset.y, z: g.z + offset.z },
			azimuth,
			elevation
		)
		const end = projectIsoPoint(
			{
				x: g.x + offset.x + (g.axis === "x" ? len : 0),
				y: g.y + offset.y + (g.axis === "y" ? len : 0),
				z: g.z + offset.z
			},
			azimuth,
			elevation
		)
		return {
			depth: (start.depth + end.depth) / 2,
			element: (
				<line
					x1={start.u}
					y1={start.v}
					x2={end.u}
					y2={end.v}
					stroke={strokeColor}
					strokeOpacity={strokeOpacity}
					strokeWidth={Math.max(2, g.radius)}
					strokeLinecap="round"
				/>
			)
		}
	}

	if (g.kind === "cylinder") {
		const bottom = projectIsoPoint(
			{ x: g.x + offset.x, y: g.y + offset.y, z: g.z + offset.z },
			azimuth,
			elevation
		)
		const top = projectIsoPoint(
			{ x: g.x + offset.x, y: g.y + offset.y, z: g.z + offset.z + g.h },
			azimuth,
			elevation
		)
		const rx = g.radius
		const ry = Math.max(4, g.radius * 0.52)
		return {
			depth: (bottom.depth + top.depth) / 2,
			element: (
				<g
					stroke={strokeColor}
					strokeOpacity={strokeOpacity}
					strokeWidth={strokeWidth}
				>
					<ellipse
						cx={bottom.u}
						cy={bottom.v}
						rx={rx}
						ry={ry}
						fill="currentColor"
						fillOpacity={fillOpacity}
					/>
					<line x1={bottom.u - rx} y1={bottom.v} x2={top.u - rx} y2={top.v} />
					<line x1={bottom.u + rx} y1={bottom.v} x2={top.u + rx} y2={top.v} />
					<ellipse
						cx={top.u}
						cy={top.v}
						rx={rx}
						ry={ry}
						fill="currentColor"
						fillOpacity={fillOpacity * 1.4}
					/>
				</g>
			)
		}
	}

	if (g.kind === "needle") {
		const rad = ((g.angle + turn) * Math.PI) / 180
		const pivot = projectIsoPoint(
			{ x: g.x + offset.x, y: g.y + offset.y, z: g.z + offset.z },
			azimuth,
			elevation
		)
		const tip = projectIsoPoint(
			{
				x: g.x + offset.x + Math.sin(rad) * g.length,
				y: g.y + offset.y - Math.cos(rad) * g.length,
				z: g.z + offset.z
			},
			azimuth,
			elevation
		)
		return {
			depth: pivot.depth + 5,
			element: (
				<g
					stroke={strokeColor}
					strokeOpacity={strokeOpacity}
					strokeWidth={strokeWidth + 0.5}
				>
					<circle cx={pivot.u} cy={pivot.v} r={2.5} fill="currentColor" />
					<line
						x1={pivot.u}
						y1={pivot.v}
						x2={tip.u}
						y2={tip.v}
						strokeLinecap="round"
					/>
				</g>
			)
		}
	}

	if (g.kind === "cable") {
		const pts = g.points.map((pt) =>
			projectIsoPoint(
				{ x: pt.x + offset.x, y: pt.y + offset.y, z: pt.z + offset.z },
				azimuth,
				elevation
			)
		)
		const dStr = pts
			.map((p, i) => `${i === 0 ? "M" : "L"} ${p.u} ${p.v}`)
			.join(" ")
		return {
			depth: pts[0]?.depth ?? 0,
			element: (
				<path
					d={dStr}
					fill="none"
					stroke={strokeColor}
					strokeOpacity={strokeOpacity * 0.8}
					strokeWidth={1.6}
					strokeDasharray="3 2"
				/>
			)
		}
	}

	const center = projectIsoPoint(
		{ x: g.x + offset.x, y: g.y + offset.y, z: g.z + offset.z },
		azimuth,
		elevation
	)
	return {
		depth: center.depth,
		element: (
			<circle
				cx={center.u}
				cy={center.v}
				r={g.radius}
				fill="currentColor"
				fillOpacity={fillOpacity * 1.4}
				stroke={strokeColor}
				strokeOpacity={strokeOpacity}
				strokeWidth={strokeWidth}
			/>
		)
	}
}
