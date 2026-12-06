import { useId } from "react"
import { formatSvgLatexLabel } from "../tikz-2d-projector"
import { round1, stripOuterMathDelimiters } from "../tikz-lexer"
import { GeometryArrowMarkerDefs, resolveGeometryMarkerProps } from "./geometry-2d-svg-shared"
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

interface Tikz3DMathRun {
	readonly kind: "text" | "bold" | "sub" | "sup" | "upright"
	readonly text: string
	readonly italic: boolean
}

const readBracedArg = (src: string, start: number): { readonly content: string; readonly nextIndex: number } => {
	let i = start
	while (i < src.length && /\s/.test(src[i] ?? "")) i += 1
	if (src[i] !== "{") {
		return { content: src[i] ?? "", nextIndex: i + 1 }
	}
	let depth = 0
	const openIdx = i
	while (i < src.length) {
		const ch = src[i]
		if (ch === "{") depth += 1
		else if (ch === "}") {
			depth -= 1
			if (depth === 0) {
				return { content: src.slice(openIdx + 1, i), nextIndex: i + 1 }
			}
		}
		i += 1
	}
	return { content: src.slice(openIdx + 1), nextIndex: src.length }
}

const UNICODE_SUB_REV: Record<string, string> = {
	"₀": "0",
	"₁": "1",
	"₂": "2",
	"₃": "3",
	"₄": "4",
	"₅": "5",
	"₆": "6",
	"₇": "7",
	"₈": "8",
	"₉": "9",
	"ₐ": "a",
	"ₑ": "e",
	"ₕ": "h",
	"ᵢ": "i",
	"ⱼ": "j",
	"ₖ": "k",
	"ₗ": "l",
	"ₘ": "m",
	"ₙ": "n",
	"ₒ": "o",
	"ₚ": "p",
	"ᵣ": "r",
	"ₛ": "s",
	"ₜ": "t",
	"ᵤ": "u",
	"ᵥ": "v",
	"ₓ": "x"
}

const UPRIGHT_MATH_FUNCS = new Set([
	"sin",
	"cos",
	"tan",
	"cot",
	"sec",
	"csc",
	"ln",
	"log",
	"exp",
	"lim",
	"max",
	"min",
	"det"
])

const LOWER_GREEK_RE = /^[α-ωϕϑ]/

const tokenizeTikz3DMath = (rawText: string, fallbackText: string): ReadonlyArray<Tikz3DMathRun> => {
	const hasMathDelimiters =
		rawText.includes("$") ||
		rawText.includes("\\(") ||
		/\\(?:mathbf|boldsymbol|bm|cdot|pi|theta|phi|alpha|beta|gamma|delta|omega|Delta|sin|cos|tan|cot|ln|log|exp|dfrac|frac|tfrac)\b/.test(
			rawText
		) ||
		rawText.includes("_") ||
		rawText.includes("^")

	if (!hasMathDelimiters) {
		return [{ kind: "text", text: fallbackText, italic: false }]
	}

	const cleaned = rawText
		.replace(/\$\$/g, "")
		.replace(/\$/g, "")
		.replace(/\\\(/g, "")
		.replace(/\\\)/g, "")
		.trim()

	const runs: Array<Tikz3DMathRun> = []
	let buf = ""
	const flushBuf = () => {
		if (buf.length === 0) return
		const parts = buf.match(/[A-Za-z]+|[^A-Za-z]+/g) ?? [buf]
		for (const part of parts) {
			if (/^[A-Za-z]+$/.test(part)) {
				runs.push({ kind: "text", text: part, italic: true })
			} else {
				const normalized = part.replace(/\s*-\s*/g, " \u2212 ")
				runs.push({ kind: "upright", text: normalized, italic: false })
			}
		}
		buf = ""
	}

	let i = 0
	while (i < cleaned.length) {
		const ch = cleaned[i]!
		if (ch === "\\") {
			const cmdMatch = /^\\([A-Za-z]+)/.exec(cleaned.slice(i))
			if (cmdMatch !== null) {
				const cmd = cmdMatch[1]!
				const afterCmd = i + cmdMatch[0].length
				if (cmd === "mathbf" || cmd === "boldsymbol" || cmd === "bm") {
					flushBuf()
					const arg = readBracedArg(cleaned, afterCmd)
					const text = formatSvgLatexLabel(arg.content)
					if (text.length > 0) {
						runs.push({ kind: "bold", text, italic: false })
					}
					i = arg.nextIndex
					continue
				}
				if (cmd === "mathrm" || cmd === "text") {
					flushBuf()
					const arg = readBracedArg(cleaned, afterCmd)
					const text = formatSvgLatexLabel(arg.content)
					if (text.length > 0) {
						runs.push({ kind: "upright", text, italic: false })
					}
					i = arg.nextIndex
					continue
				}
				if (cmd === "cdot") {
					flushBuf()
					runs.push({ kind: "upright", text: " \u00b7 ", italic: false })
					i = afterCmd
					while (i < cleaned.length && cleaned[i] === " ") i += 1
					continue
				}
				if (UPRIGHT_MATH_FUNCS.has(cmd)) {
					flushBuf()
					runs.push({ kind: "upright", text: cmd, italic: false })
					i = afterCmd
					continue
				}
				const sym = formatSvgLatexLabel(cmdMatch[0])
				flushBuf()
				const isItalicGreek = LOWER_GREEK_RE.test(sym)
				runs.push({ kind: isItalicGreek ? "text" : "upright", text: sym, italic: isItalicGreek })
				i = afterCmd
				continue
			}
		}
		if (ch === "_" || ch === "^") {
			flushBuf()
			const kind = ch === "_" ? "sub" : "sup"
			const arg = readBracedArg(cleaned, i + 1)
			const subText = formatSvgLatexLabel(arg.content)
			if (subText.length > 0) {
				runs.push({ kind, text: subText, italic: /[A-Za-z]/.test(subText) })
			}
			i = arg.nextIndex
			continue
		}
		if (UNICODE_SUB_REV[ch] !== undefined) {
			flushBuf()
			let sub = ""
			while (i < cleaned.length && UNICODE_SUB_REV[cleaned[i]!] !== undefined) {
				sub += UNICODE_SUB_REV[cleaned[i]!]
				i += 1
			}
			runs.push({ kind: "sub", text: sub, italic: /[A-Za-z]/.test(sub) })
			continue
		}
		if (ch !== "{" && ch !== "}") {
			buf += ch
		}
		i += 1
	}
	flushBuf()
	return runs.length > 0 ? runs : [{ kind: "text", text: fallbackText, italic: false }]
}

function Tikz3DMathText({
	rawText,
	fallbackText
}: {
	readonly rawText?: string | undefined
	readonly fallbackText: string
}) {
	const runs = tokenizeTikz3DMath(rawText ?? fallbackText, fallbackText)
	return (
		<>
			{runs.map((run, idx) => {
				if (run.kind === "sub") {
					return (
						<tspan
							key={idx}
							baselineShift="sub"
							fontSize="74%"
							fontStyle={run.italic ? "italic" : "normal"}
						>
							{run.text}
						</tspan>
					)
				}
				if (run.kind === "sup") {
					return (
						<tspan
							key={idx}
							baselineShift="super"
							fontSize="74%"
							fontStyle={run.italic ? "italic" : "normal"}
						>
							{run.text}
						</tspan>
					)
				}
				if (run.kind === "bold") {
					return (
						<tspan key={idx} fontWeight={700} fontStyle="normal">
							{run.text}
						</tspan>
					)
				}
				return (
					<tspan key={idx} fontStyle={run.italic ? "italic" : "normal"}>
						{run.text}
					</tspan>
				)
			})}
		</>
	)
}

function Tikz3DLabelElement({ lbl }: { readonly lbl: ProjectedTikz3DLabel }) {
	const rawStr = lbl.rawText ?? lbl.text
	const fallbackStr = lbl.text
	const fs = lbl.fontSize ?? 12.5
	const fill = lbl.color ?? "currentColor"
	const fontFamily = "KaTeX_Math, 'Times New Roman', Times, serif"
	const hasFracCmd = /\\(?:d|t)?frac\b/.test(rawStr)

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
				transform={
					lbl.rotateDeg !== undefined && lbl.rotateDeg !== 0
						? `rotate(${lbl.rotateDeg}, ${lbl.x}, ${lbl.y})`
						: undefined
				}
			>
				<Tikz3DMathText rawText={lbl.rawText} fallbackText={lbl.text} />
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
		<g data-tikz3d-multiline-label="true">
			{rows.map(({ rawLine, fbLine, rowH, rowTop }, idx) => {
				const fracMatch = /\\(?:d|t)?frac\b/.exec(rawLine)
				if (fracMatch === null) {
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
							<Tikz3DMathText rawText={rawLine} fallbackText={fbLine} />
						</text>
					)
				}

				const prefixRaw = rawLine.slice(0, fracMatch.index).trim()
				const numArg = readBracedArg(rawLine, fracMatch.index + fracMatch[0].length)
				const denArg = readBracedArg(rawLine, numArg.nextIndex)
				const suffixRaw = rawLine.slice(denArg.nextIndex).trim()

				const prefixTxt = formatSvgLatexLabel(stripOuterMathDelimiters(prefixRaw))
				const numTxt = formatSvgLatexLabel(stripOuterMathDelimiters(numArg.content))
				const denTxt = formatSvgLatexLabel(stripOuterMathDelimiters(denArg.content))
				const suffixTxt = formatSvgLatexLabel(stripOuterMathDelimiters(suffixRaw))

				const charW = fs * 0.56
				const prefixW = prefixTxt.length > 0 ? prefixTxt.length * charW + 4 : 0
				const fracW = Math.max(18, Math.max(numTxt.length, denTxt.length) * charW + 8)
				const suffixW = suffixTxt.length > 0 ? suffixTxt.length * charW + 4 : 0
				const totalW = prefixW + fracW + suffixW
				const startX =
					lbl.anchor === "start" ? lbl.x : lbl.anchor === "end" ? lbl.x - totalW : lbl.x - totalW / 2
				const fracLeft = startX + prefixW
				const fracCx = round1(fracLeft + fracW / 2)
				const fracMidY = rowTop + rowH / 2

				return (
					<g key={`${lbl.id}-line-${idx}`} data-tikz3d-fraction="true">
						{prefixTxt.length > 0 && (
							<text
								x={round1(startX)}
								y={round1(fracMidY + 4)}
								textAnchor="start"
								fontSize={fs}
								fontStyle="normal"
								fontFamily={fontFamily}
								fill={fill}
							>
								<Tikz3DMathText rawText={`$${stripOuterMathDelimiters(prefixRaw)}$`} fallbackText={prefixTxt} />
							</text>
						)}
						<line
							x1={round1(fracLeft)}
							y1={round1(fracMidY)}
							x2={round1(fracLeft + fracW)}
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
							<Tikz3DMathText rawText={`$${numArg.content}$`} fallbackText={numTxt} />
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
							<Tikz3DMathText rawText={`$${denArg.content}$`} fallbackText={denTxt} />
						</text>
						{suffixTxt.length > 0 && (
							<text
								x={round1(fracLeft + fracW + 4)}
								y={round1(fracMidY + 4)}
								textAnchor="start"
								fontSize={fs}
								fontStyle="normal"
								fontFamily={fontFamily}
								fill={fill}
							>
								<Tikz3DMathText rawText={`$${stripOuterMathDelimiters(suffixRaw)}$`} fallbackText={suffixTxt} />
							</text>
						)}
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
