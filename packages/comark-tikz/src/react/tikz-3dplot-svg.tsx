import { useId } from "react"
import { formatSvgLatexLabel } from "../tikz-2d-projector"
import { round1, stripOuterMathDelimiters } from "../tikz-lexer"
import { GeometryArrowMarkerDefs, resolveGeometryMarkerProps } from "./geometry-2d-svg-shared"
import { SvgMathText, readBracedArg } from "./svg-math-text"
import type {
	ProjectedTikz3DArc,
	ProjectedTikz3DLabel,
	ProjectedTikz3DPlot,
	ProjectedTikz3DPolygon,
	ProjectedTikz3DSegment
} from "../types"

type DrawableItem =
	| {
			readonly kind: "poly"
			readonly order: number
			readonly depth: number
			readonly poly: ProjectedTikz3DPolygon
	  }
	| {
			readonly kind: "seg"
			readonly order: number
			readonly depth: number
			readonly seg: ProjectedTikz3DSegment
	  }
	| {
			readonly kind: "arc"
			readonly order: number
			readonly depth: number
			readonly arc: ProjectedTikz3DArc
	  }

type InlineFractionPiece =
	| {
			readonly kind: "text"
			readonly raw: string
			readonly fallback: string
			readonly width: number
	  }
	| {
			readonly kind: "frac"
			readonly numRaw: string
			readonly numTxt: string
			readonly denRaw: string
			readonly denTxt: string
			readonly width: number
	  }

const tokenizeInlineFractionLine = (rawLine: string, fontSize: number): ReadonlyArray<InlineFractionPiece> => {
	const charW = fontSize * 0.56
	const pieces: Array<InlineFractionPiece> = []
	let cursor = 0
	const fracRegex = /\\(?:d|t)?frac\b/g
	while (cursor < rawLine.length) {
		fracRegex.lastIndex = cursor
		const m = fracRegex.exec(rawLine)
		if (m === null) {
			const tailRaw = rawLine.slice(cursor).trim()
			if (tailRaw.length > 0) {
				const tailTxt = formatSvgLatexLabel(stripOuterMathDelimiters(tailRaw))
				pieces.push({
					kind: "text",
					raw: `$${stripOuterMathDelimiters(tailRaw)}$`,
					fallback: tailTxt,
					width: tailTxt.length * charW + 4
				})
			}
			break
		}
		const beforeRaw = rawLine.slice(cursor, m.index).trim()
		if (beforeRaw.length > 0) {
			const beforeTxt = formatSvgLatexLabel(stripOuterMathDelimiters(beforeRaw))
			pieces.push({
				kind: "text",
				raw: `$${stripOuterMathDelimiters(beforeRaw)}$`,
				fallback: beforeTxt,
				width: beforeTxt.length * charW + 4
			})
		}
		const numArg = readBracedArg(rawLine, m.index + m[0].length)
		const denArg = readBracedArg(rawLine, numArg.nextIndex)
		const numTxt = formatSvgLatexLabel(stripOuterMathDelimiters(numArg.content))
		const denTxt = formatSvgLatexLabel(stripOuterMathDelimiters(denArg.content))
		pieces.push({
			kind: "frac",
			numRaw: `$${numArg.content}$`,
			numTxt,
			denRaw: `$${denArg.content}$`,
			denTxt,
			width: Math.max(18, Math.max(numTxt.length, denTxt.length) * charW + 8)
		})
		cursor = denArg.nextIndex
	}
	return pieces
}

function Tikz3DLabelElement({ lbl }: { readonly lbl: ProjectedTikz3DLabel }) {
	const rawStr = lbl.rawText ?? lbl.text
	const fallbackStr = lbl.text
	const fs = lbl.fontSize ?? 12.5
	const fill = lbl.color ?? "currentColor"
	const fontFamily = "KaTeX_Math, 'Times New Roman', Times, serif"
	const hasFracCmd = /\\(?:d|t)?frac\b/.test(rawStr)
	const rotateTransform =
		lbl.rotateDeg !== undefined && lbl.rotateDeg !== 0
			? `rotate(${lbl.rotateDeg}, ${lbl.x}, ${lbl.y})`
			: undefined

	if (!rawStr.includes("\n") && !fallbackStr.includes("\n") && !hasFracCmd) {
		return (
			<text
				x={lbl.x}
				y={lbl.y}
				textAnchor={lbl.anchor}
				fontSize={fs}
				fontStyle="normal"
				fontFamily={fontFamily}
				fill={fill}
				transform={rotateTransform}
			>
				<SvgMathText text={lbl.rawText ?? lbl.text} fallbackText={lbl.text} />
			</text>
		)
	}

	const rawLines = rawStr.split("\n")
	const fallbackLines = fallbackStr.split("\n")
	const rowHeights = rawLines.map((line) => (/\\(?:d|t)?frac\b/.test(line) ? 30 : 18))
	const totalH = rowHeights.reduce((sum, h) => sum + h, 0)
	let cursorY = lbl.y - totalH / 2
	const rows = rawLines.map((rawLine, idx) => {
		const rowH = rowHeights[idx] ?? 18
		const rowTop = cursorY
		cursorY += rowH
		return { rawLine, fbLine: fallbackLines[idx] ?? rawLine, rowH, rowTop }
	})

	return (
		<g data-tikz3d-multiline-label="true" transform={rotateTransform}>
			{rows.map(({ rawLine, fbLine, rowH, rowTop }, idx) => {
				if (!/\\(?:d|t)?frac\b/.test(rawLine)) {
					return (
						<text
							key={`${lbl.id}-line-${idx}`}
							x={lbl.x}
							y={round1(rowTop + rowH * 0.72)}
							textAnchor={lbl.anchor}
							fontSize={fs}
							fontStyle="normal"
							fontFamily={fontFamily}
							fill={fill}
						>
							<SvgMathText text={rawLine} fallbackText={fbLine} />
						</text>
					)
				}

				const pieces = tokenizeInlineFractionLine(rawLine, fs)
				const gap = 3
				const totalW =
					pieces.reduce((sum, p) => sum + p.width, 0) + Math.max(0, pieces.length - 1) * gap
				let cursorX =
					lbl.anchor === "start" ? lbl.x : lbl.anchor === "end" ? lbl.x - totalW : lbl.x - totalW / 2
				const fracMidY = rowTop + rowH / 2

				return (
					<g key={`${lbl.id}-line-${idx}`} data-tikz3d-fraction="true">
						{pieces.map((piece, pIdx) => {
							const pieceX = cursorX
							cursorX += piece.width + gap
							if (piece.kind === "text") {
								return (
									<text
										key={`p-${pIdx}`}
										x={round1(pieceX)}
										y={round1(fracMidY + 4)}
										textAnchor="start"
										fontSize={fs}
										fontStyle="normal"
										fontFamily={fontFamily}
										fill={fill}
									>
										<SvgMathText text={piece.raw} fallbackText={piece.fallback} />
									</text>
								)
							}
							const fracCx = round1(pieceX + piece.width / 2)
							return (
								<g key={`p-${pIdx}`}>
									<line
										x1={round1(pieceX)}
										y1={round1(fracMidY)}
										x2={round1(pieceX + piece.width)}
										y2={round1(fracMidY)}
										stroke={fill}
										strokeWidth={1.05}
									/>
									<text
										x={fracCx}
										y={round1(fracMidY - 5)}
										textAnchor="middle"
										fontSize={round1(fs * 0.88)}
										fontStyle="normal"
										fontFamily={fontFamily}
										fill={fill}
									>
										<SvgMathText text={piece.numRaw} fallbackText={piece.numTxt} />
									</text>
									<text
										x={fracCx}
										y={round1(fracMidY + 13)}
										textAnchor="middle"
										fontSize={round1(fs * 0.88)}
										fontStyle="normal"
										fontFamily={fontFamily}
										fill={fill}
									>
										<SvgMathText text={piece.denRaw} fallbackText={piece.denTxt} />
									</text>
								</g>
							)
						})}
					</g>
				)
			})}
		</g>
	)
}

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
		...spec.polygons.map(
			(poly): DrawableItem => ({
				kind: "poly",
				order: poly.drawOrder ?? poly.depth,
				depth: poly.depth,
				poly
			})
		),
		...spec.arcs.map(
			(arc): DrawableItem => ({
				kind: "arc",
				order: arc.drawOrder ?? arc.depth,
				depth: arc.depth,
				arc
			})
		),
		...spec.segments.map(
			(seg): DrawableItem => ({
				kind: "seg",
				order: seg.drawOrder ?? seg.depth,
				depth: seg.depth,
				seg
			})
		)
	].sort((a, b) => a.order - b.order || a.depth - b.depth)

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
							strokeWidth={poly.strokeWidth ?? 1.0}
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
								strokeWidth={arc.strokeWidth ?? 1.1}
								strokeLinecap="round"
								strokeLinejoin="round"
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
						strokeWidth={seg.strokeWidth ?? 1.15}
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
				<Tikz3DLabelElement key={lbl.id} lbl={lbl} />
			))}
		</svg>
	)
}
