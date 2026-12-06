import { useId } from "react"
import { GeometryArrowMarkerDefs, resolveGeometryMarkerProps } from "./geometry-2d-svg-shared"
import type {
	ProjectedTikz3DArc,
	ProjectedTikz3DPlot,
	ProjectedTikz3DPolygon,
	ProjectedTikz3DSegment
} from "../types"

type DrawableItem =
	| { readonly kind: "poly"; readonly depth: number; readonly poly: ProjectedTikz3DPolygon }
	| { readonly kind: "seg"; readonly depth: number; readonly seg: ProjectedTikz3DSegment }
	| { readonly kind: "arc"; readonly depth: number; readonly arc: ProjectedTikz3DArc }

export function Tikz3DPlotSvg({
	spec,
	ariaLabel = "3D TikZ diagram",
	className = "h-auto max-h-72 w-full select-none text-foreground"
}: {
	readonly spec: ProjectedTikz3DPlot
	readonly ariaLabel?: string | undefined
	readonly className?: string | undefined
}) {
	const rawSvgId = useId()
	const arrowColors = new Set<string>()
	for (const seg of spec.segments) {
		if (seg.arrow !== undefined && seg.arrow !== "none") {
			arrowColors.add(seg.strokeColor ?? "currentColor")
		}
	}
	for (const arc of spec.arcs) {
		if (arc.arrow !== undefined && arc.arrow !== "none") {
			arrowColors.add(arc.strokeColor ?? "currentColor")
		}
	}

	const drawables: Array<DrawableItem> = [
		...spec.polygons.map((poly): DrawableItem => ({ kind: "poly", depth: poly.depth, poly })),
		...spec.arcs.map((arc): DrawableItem => ({ kind: "arc", depth: arc.depth, arc })),
		...spec.segments.map((seg): DrawableItem => ({ kind: "seg", depth: seg.depth, seg }))
	].sort((a, b) => a.depth - b.depth)

	return (
		<svg
			data-slot="tikz-3dplot-svg"
			viewBox={spec.viewBox}
			className={className}
			role="img"
			aria-label={ariaLabel}
		>
			{arrowColors.size > 0 && (
				<defs>
					<GeometryArrowMarkerDefs
						prefix="tikz3d-arrow"
						rawSvgId={rawSvgId}
						colors={[...arrowColors]}
					/>
				</defs>
			)}
			{drawables.map((item) => {
				if (item.kind === "poly") {
					const { poly } = item
					return (
						<polygon
							key={poly.id}
							points={poly.pointsStr}
							fill={poly.fillColor ?? "var(--color-primary, #2563eb)"}
							fillOpacity={poly.fillOpacity ?? 0.14}
							stroke={poly.strokeColor ?? "none"}
							strokeWidth={poly.strokeWidth ?? 1.3}
							strokeDasharray={poly.dashed ? "4 3" : undefined}
						/>
					)
				}
				if (item.kind === "arc") {
					const { arc } = item
					const strokeColor = arc.strokeColor ?? "currentColor"
					const markerProps = resolveGeometryMarkerProps(
						arc.arrow,
						"tikz3d-arrow",
						rawSvgId,
						arc.strokeColor
					)
					return (
						<g key={arc.id} data-tikz3d-arc="true">
							<path
								d={arc.pathD}
								fill="none"
								stroke={strokeColor}
								strokeWidth={arc.strokeWidth ?? 1.35}
								strokeDasharray={arc.dashed ? "4 3" : undefined}
								{...markerProps}
							/>
							{arc.label !== undefined && arc.labelX !== undefined && arc.labelY !== undefined && (
								<text
									x={arc.labelX}
									y={arc.labelY}
									textAnchor={arc.labelAnchor ?? "middle"}
									fontSize={12}
									fontStyle="italic"
									fontFamily="KaTeX_Math, 'Times New Roman', Times, serif"
									fill={strokeColor}
								>
									{arc.label}
								</text>
							)}
						</g>
					)
				}
				const { seg } = item
				const strokeColor = seg.strokeColor ?? "currentColor"
				const markerProps = resolveGeometryMarkerProps(
					seg.arrow,
					"tikz3d-arrow",
					rawSvgId,
					seg.strokeColor
				)
				return (
					<line
						key={seg.id}
						x1={seg.x1}
						y1={seg.y1}
						x2={seg.x2}
						y2={seg.y2}
						stroke={strokeColor}
						strokeWidth={seg.strokeWidth ?? 1.5}
						strokeLinecap="round"
						strokeDasharray={seg.dashed ? "4 3" : undefined}
						{...markerProps}
					/>
				)
			})}
			{spec.dots.map((dot) => (
				<circle
					key={dot.id}
					cx={dot.cx}
					cy={dot.cy}
					r={dot.r}
					fill={dot.fillColor ?? "currentColor"}
				/>
			))}
			{spec.labels.map((lbl) => (
				<text
					key={lbl.id}
					x={lbl.x}
					y={lbl.y}
					textAnchor={lbl.anchor}
					fontSize={12.5}
					fontStyle="italic"
					fontFamily="KaTeX_Math, 'Times New Roman', Times, serif"
					fill={lbl.color ?? "currentColor"}
				>
					{lbl.text}
				</text>
			))}
		</svg>
	)
}
