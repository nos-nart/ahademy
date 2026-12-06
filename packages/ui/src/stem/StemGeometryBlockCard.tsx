import {
	collectGeometryArrowColors,
	GeometryArrowMarkerDefs,
	GeometryCoordinateGridLines,
	resolveGeometryMarkerProps
} from "@ahademy/comark-tikz/react"
import { projectMathGeometry2DToSvg, type StemBlockSpec } from "@ahademy/domain"
import { useId } from "react"
import { Badge } from "../components/badge"
import { toSvgSafeId } from "../lib/utils"

const POLYGON_FILL_STYLES: Readonly<
	Record<
		"none" | "primary" | "muted" | "accent" | "warning",
		{ readonly fill: string; readonly fillOpacity: number }
	>
> = {
	none: { fill: "none", fillOpacity: 0 },
	primary: { fill: "var(--color-primary)", fillOpacity: 0.08 },
	muted: { fill: "var(--color-muted)", fillOpacity: 0.45 },
	accent: { fill: "var(--color-accent-ink)", fillOpacity: 0.1 },
	warning: { fill: "var(--color-warning)", fillOpacity: 0.12 }
}

export function StemGeometryBlockCard({
	spec,
	locale: _locale = "vi",
	badgeLabel
}: {
	readonly spec: Extract<StemBlockSpec, { readonly _tag: "math-geometry" }>
	readonly locale?: "vi" | "en" | undefined
	readonly badgeLabel?: string | undefined
}) {
	const rawSvgId = useId()
	const gridPatternId = toSvgSafeId("geom-grid", rawSvgId)
	const projection = projectMathGeometry2DToSvg(spec)
	const arrowColors = collectGeometryArrowColors(projection)
	const resolvedBadge = badgeLabel ?? "2D Geometry"

	return (
		<figure data-stem-block="math-geometry" className="my-3 rounded border bg-card p-3">
			<div className="mb-2 flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="outline">{resolvedBadge}</Badge>
					{spec.preset !== "custom" && (
						<span className="rounded border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
							{spec.preset}
						</span>
					)}
				</div>
			</div>
			<svg
				viewBox={projection.viewBox}
				className="h-60 w-full select-none"
				role="img"
				aria-label={resolvedBadge}
			>
				{(spec.showGrid === true && spec.coordinateGrid === undefined) || arrowColors.length > 0 ? (
					<defs>
						{spec.showGrid === true && spec.coordinateGrid === undefined && (
							<pattern id={gridPatternId} width={20} height={20} patternUnits="userSpaceOnUse">
								<path
									d="M 20 0 L 0 0 0 20"
									fill="none"
									stroke="currentColor"
									strokeOpacity={0.08}
									strokeWidth={0.75}
								/>
							</pattern>
						)}
						<GeometryArrowMarkerDefs prefix="geom-arrow" rawSvgId={rawSvgId} colors={arrowColors} />
					</defs>
				) : null}
				{spec.coordinateGrid !== undefined ? (
					<GeometryCoordinateGridLines grid={spec.coordinateGrid} />
				) : spec.showGrid === true ? (
					<rect
						x={projection.bounds.minX - 600}
						y={projection.bounds.minY - 400}
						width={projection.bounds.width + 1200}
						height={projection.bounds.height + 800}
						fill={`url(#${gridPatternId})`}
					/>
				) : null}
				{projection.polygons.map((poly) => {
					const fillStyle = POLYGON_FILL_STYLES[poly.fill]
					return (
						<polygon
							key={poly.id}
							points={poly.pointsStr}
							fill={poly.fillColor ?? fillStyle.fill}
							fillOpacity={poly.fillColor !== undefined ? (poly.fillOpacity ?? 0.16) : fillStyle.fillOpacity}
							stroke="none"
						/>
					)
				})}
				{projection.circles.map((circle) => {
					const strokeColor = circle.strokeColor ?? "currentColor"
					const markerProps = resolveGeometryMarkerProps(
						circle.arrow,
						"geom-arrow",
						rawSvgId,
						circle.strokeColor
					)
					return (
						<g key={circle.id}>
							{circle.arcPathD !== undefined ? (
								<path
									d={circle.arcPathD}
									fill="none"
									stroke={strokeColor}
									strokeWidth={circle.strokeWidth ?? 1.5}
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
									strokeWidth={circle.strokeWidth ?? 1.5}
									strokeDasharray={circle.strokeDasharray}
								/>
							)}
							{circle.label !== undefined && (
								<text
									x={circle.labelX}
									y={circle.labelY}
									textAnchor="middle"
									fontSize={11}
									fontStyle="italic"
									fill={strokeColor}
								>
									{circle.label}
								</text>
							)}
						</g>
					)
				})}
				{projection.angles.map((angle) => (
					<g key={angle.id}>
						<path
							d={angle.pathD}
							fill="none"
							stroke={angle.strokeColor ?? "var(--color-math-command)"}
							strokeWidth={1.35}
						/>
						{angle.label !== undefined && (
							<text
								x={angle.labelX}
								y={angle.labelY}
								textAnchor="middle"
								fontSize={10.5}
								fill={angle.strokeColor ?? "var(--color-math-command)"}
							>
								{angle.label}
							</text>
						)}
					</g>
				))}
				{projection.segments.map((seg) => {
					const strokeColor = seg.strokeColor ?? "currentColor"
					const strokeWidth = seg.strokeWidth ?? 1.55
					const markerProps = resolveGeometryMarkerProps(
						seg.arrow,
						"geom-arrow",
						rawSvgId,
						seg.strokeColor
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
								strokeLinecap="round"
								strokeDasharray={seg.strokeDasharray}
								{...markerProps}
							/>
							{seg.tickLines.map((tick, tIdx) => (
								<line
									key={`${seg.id}-tick-${tIdx}`}
									x1={tick.x1}
									y1={tick.y1}
									x2={tick.x2}
									y2={tick.y2}
									stroke={strokeColor}
									strokeWidth={1.25}
									strokeLinecap="round"
								/>
							))}
							{seg.parallelPaths.map((pPath, pIdx) => (
								<path
									key={`${seg.id}-par-${pIdx}`}
									d={pPath}
									fill="none"
									stroke={strokeColor}
									strokeWidth={1.25}
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							))}
							{seg.label !== undefined && (
								<text
									x={seg.labelX}
									y={seg.labelY}
									textAnchor="middle"
									fontSize={11}
									fontStyle="italic"
									fill={strokeColor}
								>
									{seg.label}
								</text>
							)}
						</g>
					)
				})}
				{projection.points.map((pt) => (
					<g key={pt.id}>
						{pt.showDot && <circle cx={pt.x} cy={pt.y} r={2.8} fill="currentColor" />}
						{pt.label.length > 0 && (
							<text
								x={pt.labelX}
								y={pt.labelY}
								textAnchor="middle"
								fontSize={12}
								fontWeight={700}
								fontStyle="italic"
								fill="currentColor"
							>
								{pt.label}
							</text>
						)}
					</g>
				))}
			</svg>
		</figure>
	)
}
