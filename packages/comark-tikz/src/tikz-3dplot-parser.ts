import { formatSvgLatexLabel } from "./tikz-2d-projector"
import { expandForeachStatements } from "./tikz-2d-parser"
import {
	consumeBracketOptions,
	evaluateTikzScalarExpr,
	extractBalancedBlock,
	isDashedStyleOption,
	isTikzBoilerplateStatement,
	MAX_TIKZ_INPUT_CHARS,
	parseTikzDrawOptions,
	parseTikzLabelOption,
	parseTikzPosFromOptions,
	round1,
	skipWhitespace,
	splitGeometryInputStatements,
	splitTopLevelCsv,
	stripLineComment,
	stripOuterMathDelimiters
} from "./tikz-lexer"
import type {
	ProjectedTikz3DArc,
	ProjectedTikz3DDot,
	ProjectedTikz3DLabel,
	ProjectedTikz3DPlot,
	ProjectedTikz3DPolygon,
	ProjectedTikz3DSegment
} from "./types"

interface Point3D {
	readonly x: number
	readonly y: number
	readonly z: number
}

interface RawSegment3D {
	readonly p1: Point3D
	readonly p2: Point3D
	readonly drawOrder: number
	readonly dashed: boolean
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly arrow?: "none" | "end" | "start" | "both" | undefined
}

interface RawPolygon3D {
	readonly points: ReadonlyArray<Point3D>
	readonly drawOrder: number
	readonly fillColor?: string | undefined
	readonly fillOpacity?: number | undefined
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly dashed?: boolean | undefined
}

interface RawArc3D {
	readonly points: ReadonlyArray<Point3D>
	readonly drawOrder: number
	readonly dashed: boolean
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly arrow?: "none" | "end" | "start" | "both" | undefined
	readonly label?: string | undefined
	readonly labelOpts: string
}

interface RawDot3D {
	readonly point: Point3D
	readonly r: number
	readonly fillColor?: string | undefined
}

interface RawLabel3D {
	readonly point: Point3D
	readonly text: string
	readonly rawText?: string | undefined
	readonly opts: string
	readonly parentColor?: string | undefined
	readonly slopedFrom?: Point3D | undefined
	readonly slopedTo?: Point3D | undefined
}

interface Tikz3DParseContext {
	thetaDeg: number
	phiDeg: number
	rotatedPhiDeg: number | null
	nextDrawOrder: number
	foreachRemaining: number
	readonly coords: Map<string, Point3D>
	readonly macros: Map<string, number>
	readonly segments: Array<RawSegment3D>
	readonly polygons: Array<RawPolygon3D>
	readonly arcs: Array<RawArc3D>
	readonly dots: Array<RawDot3D>
	readonly labels: Array<RawLabel3D>
	readonly errors: Array<string>
}

const THREE_TUPLE_RE = /\(\s*[+-]?[\d.\\a-zA-Z*/+-]+\s*,\s*[+-]?[\d.\\a-zA-Z*/+-]+\s*,\s*[+-]?[\d.\\a-zA-Z*/+-]+\s*\)/

const stripNodeLabelBodies = (source: string): string => {
	let out = ""
	let i = 0
	while (i < source.length) {
		const isNode =
			(source.startsWith("\\node", i) && !/[A-Za-z]/.test(source[i + 5] ?? "")) ||
			(source.startsWith("node", i) &&
				(i === 0 || !/[A-Za-z\\]/.test(source[i - 1] ?? "")) &&
				!/[A-Za-z]/.test(source[i + 4] ?? ""))
		if (!isNode) {
			out += source[i]
			i += 1
			continue
		}
		const kwLen = source[i] === "\\" ? 5 : 4
		let scan = skipWhitespace(source, i + kwLen)
		while (scan < source.length) {
			if (source[scan] === "[") {
				const optB = extractBalancedBlock(source, scan, "[", "]")
				if (optB === null) break
				scan = skipWhitespace(source, optB.endIdx)
				continue
			}
			if (source[scan] === "(") {
				const parenB = extractBalancedBlock(source, scan, "(", ")")
				if (parenB === null) break
				scan = skipWhitespace(source, parenB.endIdx)
				continue
			}
			if (source.startsWith("at", scan) && !/[A-Za-z]/.test(source[scan + 2] ?? "")) {
				scan = skipWhitespace(source, scan + 2)
				if (source[scan] === "(") {
					const atB = extractBalancedBlock(source, scan, "(", ")")
					if (atB === null) break
					scan = skipWhitespace(source, atB.endIdx)
					continue
				}
			}
			break
		}
		if (source[scan] === "{") {
			const txtB = extractBalancedBlock(source, scan, "{", "}")
			if (txtB !== null) {
				out += source.slice(i, scan)
				i = txtB.endIdx
				continue
			}
		}
		out += source.slice(i, i + kwLen)
		i += kwLen
	}
	return out
}

/** Detects whether raw code uses `tikz-3dplot` macros or 3D TikZ tuple coordinates `(x,y,z)`. */
export function isTikz3DPlotCode(raw: string): boolean {
	const cleaned = raw
		.split(/\r?\n/)
		.map((line) => stripLineComment(line, true))
		.join("\n")
	if (cleaned.includes("\\begin{circuitikz}") || cleaned.includes("\\ctikzset")) {
		return false
	}
	if (
		/\\(?:tdplotsetmaincoords|tdplotsetthetaplanecoords|tdplotsetcoord|tdplotdrawarc)\b/.test(
			cleaned
		) ||
		cleaned.includes("tdplot_main_coords") ||
		/\\usepackage(?:\[[^\]]*\])?\{tikz-3dplot\}/.test(cleaned)
	) {
		return true
	}
	const withoutNodeLabels = stripNodeLabelBodies(cleaned)
	return (
		(withoutNodeLabels.includes("\\begin{tikzpicture}") ||
			/\\(?:draw|coordinate|filldraw|fill)\b/.test(withoutNodeLabels)) &&
		THREE_TUPLE_RE.test(withoutNodeLabels)
	)
}

const resolvePointToken3D = (token: string, ctx: Tikz3DParseContext): Point3D | null => {
	const trimmed = token.trim()
	if (trimmed.length === 0) return null
	const named = ctx.coords.get(trimmed)
	if (named !== undefined) return named
	const parts = splitTopLevelCsv(trimmed)
	if (parts.length === 3) {
		const x = evaluateTikzScalarExpr(parts[0]!, ctx.macros)
		const y = evaluateTikzScalarExpr(parts[1]!, ctx.macros)
		const z = evaluateTikzScalarExpr(parts[2]!, ctx.macros)
		if (x !== null && y !== null && z !== null) return { x, y, z }
	}
	if (parts.length === 2) {
		const x = evaluateTikzScalarExpr(parts[0]!, ctx.macros)
		const y = evaluateTikzScalarExpr(parts[1]!, ctx.macros)
		if (x !== null && y !== null) return { x, y, z: 0 }
	}
	return null
}

const resolveAnchorAndOffset = (
	opts: string,
	defaultDx = 0,
	defaultDy = -8
): {
	readonly dx: number
	readonly dy: number
	readonly anchor: "start" | "middle" | "end"
} => {
	const lower = opts.toLowerCase()
	const anchorMatch = /\banchor\s*=\s*([a-z\s-]+?)(?:,|$)/.exec(lower)
	const anchorSpec = anchorMatch !== null ? anchorMatch[1]!.trim() : ""
	if (anchorSpec === "north east" || anchorSpec === "above right") {
		return { dx: -5, dy: 12, anchor: "end" }
	}
	if (anchorSpec === "north west" || anchorSpec === "above left") {
		return { dx: 5, dy: 12, anchor: "start" }
	}
	if (anchorSpec === "south east" || anchorSpec === "below right") {
		return { dx: -5, dy: -5, anchor: "end" }
	}
	if (anchorSpec === "south west" || anchorSpec === "below left") {
		return { dx: 5, dy: -5, anchor: "start" }
	}
	if (anchorSpec === "north") return { dx: 0, dy: 14, anchor: "middle" }
	if (anchorSpec === "south") return { dx: 0, dy: -7, anchor: "middle" }
	if (anchorSpec === "east") return { dx: -7, dy: 4, anchor: "end" }
	if (anchorSpec === "west") return { dx: 7, dy: 4, anchor: "start" }

	const pos = parseTikzPosFromOptions(opts) ?? parseTikzLabelOption(opts).labelPos
	switch (pos) {
		case "left":
			return { dx: -7, dy: 4, anchor: "end" }
		case "right":
			return { dx: 7, dy: 4, anchor: "start" }
		case "top":
			return { dx: 0, dy: -8, anchor: "middle" }
		case "bottom":
			return { dx: 0, dy: 14, anchor: "middle" }
		case "top-left":
			return { dx: -6, dy: -7, anchor: "end" }
		case "top-right":
			return { dx: 6, dy: -7, anchor: "start" }
		case "bottom-left":
			return { dx: -6, dy: 13, anchor: "end" }
		case "bottom-right":
			return { dx: 6, dy: 13, anchor: "start" }
		default:
			return { dx: defaultDx, dy: defaultDy, anchor: "middle" }
	}
}

const interpolatePoint3D = (a: Point3D, b: Point3D, t: number): Point3D => ({
	x: a.x + (b.x - a.x) * t,
	y: a.y + (b.y - a.y) * t,
	z: a.z + (b.z - a.z) * t
})

const resolveEdgeNodePosT = (nodeOpts: string): number => {
	const posMatch = /\bpos\s*=\s*([\d.]+)/.exec(nodeOpts)
	if (posMatch !== null) {
		const n = Number(posMatch[1])
		if (Number.isFinite(n)) return n
	}
	if (/\bvery near start\b/.test(nodeOpts)) return 0.125
	if (/\bnear start\b/.test(nodeOpts)) return 0.25
	if (/\bat start\b/.test(nodeOpts)) return 0
	if (/\bvery near end\b/.test(nodeOpts)) return 0.875
	if (/\bnear end\b/.test(nodeOpts)) return 0.75
	if (/\bat end\b/.test(nodeOpts)) return 1
	if (/\bmidway\b/.test(nodeOpts)) return 0.5
	return 0.5
}

const resolveFontSizeFromOpts = (opts: string): number => {
	if (/\\tiny\b/.test(opts)) return 9.5
	if (/\\scriptsize\b/.test(opts)) return 10
	if (/\\footnotesize\b/.test(opts)) return 10.5
	if (/\\small\b/.test(opts)) return 11.5
	if (/\\large\b/.test(opts)) return 14
	return 12.5
}

const formatMultilineLabel3D = (raw: string): { readonly text: string; readonly rawText: string } => {
	const rawLines = raw
		.split(/\\\\(?:\s*\[[^\]]*\])?/)
		.map((l) => l.trim())
		.filter((l) => l.length > 0)
	if (rawLines.length === 0) {
		const formatted = formatSvgLatexLabel(stripOuterMathDelimiters(raw))
		return { text: formatted, rawText: raw.trim() }
	}
	return {
		text: rawLines.map((l) => formatSvgLatexLabel(stripOuterMathDelimiters(l))).join("\n"),
		rawText: rawLines.join("\n")
	}
}

const parseArc3DSpec = (
	body: string,
	afterArcPos: number,
	macros: ReadonlyMap<string, number>
): {
	readonly startDeg: number
	readonly endDeg: number
	readonly rx: number
	readonly ry: number
	readonly nextPos: number
} | null => {
	const scan = skipWhitespace(body, afterArcPos)
	if (body[scan] === "[") {
		const optB = extractBalancedBlock(body, scan, "[", "]")
		if (optB === null) return null
		let startDeg = 0
		let endDeg = 180
		let hasEndDeg = false
		let deltaDeg: number | null = null
		let rx = 1
		let ry = 1
		for (const part of splitTopLevelCsv(optB.content)) {
			const eqIdx = part.indexOf("=")
			if (eqIdx < 0) continue
			const key = part.slice(0, eqIdx).trim().toLowerCase()
			const val = evaluateTikzScalarExpr(part.slice(eqIdx + 1).trim(), macros)
			if (val === null) continue
			if (key === "start angle") startDeg = val
			else if (key === "end angle") {
				endDeg = val
				hasEndDeg = true
			} else if (key === "delta angle") {
				deltaDeg = val
			} else if (key === "radius") {
				rx = val
				ry = val
			} else if (key === "x radius") rx = val
			else if (key === "y radius") ry = val
		}
		if (!hasEndDeg && deltaDeg !== null) {
			endDeg = startDeg + deltaDeg
		}
		return { startDeg, endDeg, rx, ry, nextPos: optB.endIdx }
	}
	if (body[scan] === "(") {
		const parenB = extractBalancedBlock(body, scan, "(", ")")
		if (parenB === null) return null
		const parts = parenB.content.split(":").map((p) => p.trim())
		if (parts.length < 3) return null
		const startDeg = evaluateTikzScalarExpr(parts[0]!, macros) ?? 0
		const endDeg = evaluateTikzScalarExpr(parts[1]!, macros) ?? 180
		const radRaw = parts[2]!
		const andParts = radRaw.split(/\band\b/i).map((p) => p.trim())
		const rx = evaluateTikzScalarExpr(andParts[0] ?? "1", macros) ?? 1
		const ry = andParts.length > 1 ? (evaluateTikzScalarExpr(andParts[1]!, macros) ?? rx) : rx
		return { startDeg, endDeg, rx, ry, nextPos: parenB.endIdx }
	}
	return null
}

const parsePlotDomainSamplesVar = (
	combinedOpts: string,
	macros: ReadonlyMap<string, number>
): {
	readonly domainStart: number
	readonly domainEnd: number
	readonly sampleCount: number
	readonly varName: string
} => {
	let domainStart = 0
	let domainEnd = 360
	let sampleCount = 80
	let varName = "x"
	for (const part of splitTopLevelCsv(combinedOpts)) {
		const eqIdx = part.indexOf("=")
		if (eqIdx < 0) continue
		const key = part.slice(0, eqIdx).trim().toLowerCase()
		let val = part.slice(eqIdx + 1).trim()
		if (val.startsWith("{") && val.endsWith("}")) {
			val = val.slice(1, -1).trim()
		}
		if (key === "domain") {
			const colonIdx = val.indexOf(":")
			if (colonIdx >= 0) {
				const d1 = evaluateTikzScalarExpr(val.slice(0, colonIdx), macros)
				const d2 = evaluateTikzScalarExpr(val.slice(colonIdx + 1), macros)
				if (d1 !== null && d2 !== null) {
					domainStart = d1
					domainEnd = d2
				}
			}
		} else if (key === "samples") {
			const s = evaluateTikzScalarExpr(val, macros)
			if (s !== null && Number.isFinite(s)) {
				sampleCount = Math.max(8, Math.min(360, Math.round(s)))
			}
		} else if (key === "variable") {
			const cleanedVar = val.replace(/^\\/, "").trim()
			if (/^[A-Za-z][A-Za-z0-9]*$/.test(cleanedVar)) {
				varName = cleanedVar
			}
		}
	}
	return { domainStart, domainEnd, sampleCount, varName }
}

const parseDrawPath3D = (
	cmdKind: "draw" | "fill" | "filldraw" | "path",
	opts: string,
	restRaw: string,
	ctx: Tikz3DParseContext
): void => {
	const optTokens = splitTopLevelCsv(opts).map((token) => token.trim().toLowerCase())
	const explicitDrawNone = optTokens.some((token) => /^draw\s*=\s*none$/.test(token))
	const explicitFillNone = optTokens.some((token) => /^fill\s*=\s*none$/.test(token))
	const hasDrawOption = optTokens.some(
		(token) =>
			token === "draw" ||
			(/^draw\s*=/.test(token) && !/^draw\s*=\s*none$/.test(token))
	)
	const hasFillOption = optTokens.some(
		(token) =>
			token === "fill" ||
			(/^fill\s*=/.test(token) && !/^fill\s*=\s*none$/.test(token))
	)
	const hasDraw =
		!explicitDrawNone &&
		(cmdKind === "draw" || cmdKind === "filldraw" || hasDrawOption)
	const hasFill =
		!explicitFillNone &&
		(cmdKind === "fill" || cmdKind === "filldraw" || hasFillOption)
	const dashed = isDashedStyleOption(opts)
	const { arrow, fillColor, fillOpacity, strokeColor, strokeWidth } = parseTikzDrawOptions(
		cmdKind,
		opts
	)

	let body = restRaw.trim()
	if (body.endsWith(";")) body = body.slice(0, -1).trim()
	if (body.length === 0) return

	// Parse chains separated at top level: `(A) -- ++(dx,dy,dz) node[...] {...} (C);` or `(P) circle (r)`
	let pos = 0
	let prevPoint: Point3D | null = null
	let lastTargetPoint: Point3D | null = null
	let subpathStart: Point3D | null = null
	let pendingConnector: "--" | null = null
	const pendingLabels: Array<{
		readonly rawText: string
		readonly text: string
		readonly opts: string
		readonly posT: number
		readonly sloped: boolean
	}> = []
	const subpathVerts: Array<Point3D> = []
	const subpathSegments: Array<Omit<RawSegment3D, "drawOrder">> = []

	const flushPolygon = () => {
		if (hasFill && subpathVerts.length >= 3) {
			ctx.polygons.push({
				points: [...subpathVerts],
				drawOrder: ctx.nextDrawOrder++,
				...(fillColor !== undefined ? { fillColor } : {}),
				...(fillOpacity !== undefined ? { fillOpacity } : {}),
				...(hasDraw
					? {
							strokeColor: strokeColor ?? "currentColor",
							strokeWidth: strokeWidth ?? 1.0,
							dashed
						}
					: {})
			})
		} else {
			for (const seg of subpathSegments) {
				ctx.segments.push({
					...seg,
					drawOrder: ctx.nextDrawOrder++
				})
			}
		}
		subpathVerts.length = 0
		subpathSegments.length = 0
	}

	while (pos < body.length) {
		pos = skipWhitespace(body, pos)
		if (pos >= body.length) break

		if (body.startsWith("--", pos)) {
			pendingConnector = "--"
			pos += 2
			continue
		}

		if (body.startsWith("cycle", pos) && !/[A-Za-z]/.test(body[pos + 5] ?? "")) {
			pos += 5
			const cycleFrom = lastTargetPoint ?? prevPoint
			if (cycleFrom !== null && subpathStart !== null && hasDraw && !hasFill) {
				subpathSegments.push({
					p1: cycleFrom,
					p2: subpathStart,
					dashed,
					strokeColor,
					strokeWidth,
					arrow: "none"
				})
			}
			flushPolygon()
			prevPoint = null
			lastTargetPoint = null
			subpathStart = null
			pendingConnector = null
			pendingLabels.length = 0
			continue
		}

		if (body.startsWith("node", pos) && !/[A-Za-z]/.test(body[pos + 4] ?? "")) {
			let scan = skipWhitespace(body, pos + 4)
			let nodeOpts = ""
		if (body[scan] === "[") {
			const optB = extractBalancedBlock(body, scan, "[", "]")
			if (optB === null) break
			nodeOpts = optB.content
			scan = skipWhitespace(body, optB.endIdx)
		}
		if (body[scan] === "(") {
			const parenB = extractBalancedBlock(body, scan, "(", ")")
			if (parenB === null) break
			scan = skipWhitespace(body, parenB.endIdx)
		}
		if (body[scan] === "{") {
			const txtB = extractBalancedBlock(body, scan, "{", "}")
			if (txtB === null) break
			const { text: labelText, rawText } = formatMultilineLabel3D(txtB.content)
					if (pendingConnector !== null) {
						pendingLabels.push({
							rawText,
							text: labelText,
							opts: nodeOpts,
							posT: resolveEdgeNodePosT(nodeOpts),
							sloped: /\bsloped\b/i.test(nodeOpts)
						})
					} else if (lastTargetPoint !== null && labelText.length > 0) {
						ctx.labels.push({
							point: lastTargetPoint,
							rawText,
							text: labelText,
							opts: nodeOpts,
							...(hasDraw && strokeColor !== undefined ? { parentColor: strokeColor } : {})
						})
					}
			pos = txtB.endIdx
			continue
		}
		}

		if (body.startsWith("arc", pos) && !/[A-Za-z]/.test(body[pos + 3] ?? "")) {
			const arcSpec = parseArc3DSpec(body, pos + 3, ctx.macros)
			if (arcSpec === null) {
				const nextDelimPos = skipWhitespace(body, pos + 3)
				const nextDelim = body[nextDelimPos]
				if (
					(nextDelim === "[" && extractBalancedBlock(body, nextDelimPos, "[", "]") === null) ||
					(nextDelim === "(" && extractBalancedBlock(body, nextDelimPos, "(", ")") === null)
				) {
					break
				}
				pos += 3
				continue
			}
			if (arcSpec !== null) {
				flushPolygon()
				const startPt: Point3D = lastTargetPoint ?? prevPoint ?? { x: 0, y: 0, z: 0 }
				const startRad = (arcSpec.startDeg * Math.PI) / 180
				const cx = startPt.x - arcSpec.rx * Math.cos(startRad)
				const cy = startPt.y - arcSpec.ry * Math.sin(startRad)
				const cz = startPt.z
				const steps = Math.max(24, Math.min(96, Math.ceil(Math.abs(arcSpec.endDeg - arcSpec.startDeg) / 5)))
				const pts: Array<Point3D> = []
				for (let s = 0; s <= steps; s += 1) {
					const deg = arcSpec.startDeg + ((arcSpec.endDeg - arcSpec.startDeg) * s) / steps
					const rad = (deg * Math.PI) / 180
					pts.push({
						x: cx + arcSpec.rx * Math.cos(rad),
						y: cy + arcSpec.ry * Math.sin(rad),
						z: cz
					})
				}
				if (hasDraw) {
					ctx.arcs.push({
						points: pts,
						drawOrder: ctx.nextDrawOrder++,
						dashed,
						strokeColor,
						strokeWidth,
						arrow,
						labelOpts: ""
					})
				}
				const endPt: Point3D = pts[pts.length - 1] ?? startPt
				prevPoint = endPt
				lastTargetPoint = endPt
				pendingConnector = null
				pendingLabels.length = 0
				pos = arcSpec.nextPos
				continue
			}
		}

		if (body.startsWith("plot", pos) && !/[A-Za-z]/.test(body[pos + 4] ?? "")) {
			let scan = skipWhitespace(body, pos + 4)
			let localOpts = ""
			if (body[scan] === "[") {
				const optB = extractBalancedBlock(body, scan, "[", "]")
				if (optB === null) {
					break
				}
				localOpts = optB.content
				scan = skipWhitespace(body, optB.endIdx)
			}
			const combinedOpts = localOpts.length > 0 ? `${opts},${localOpts}` : opts
			if (body[scan] === "(") {
				const tupleB = extractBalancedBlock(body, scan, "(", ")")
				if (tupleB === null) {
					break
				}
				if (tupleB !== null) {
					const compRaw = splitTopLevelCsv(tupleB.content)
					const { domainStart, domainEnd, sampleCount, varName } = parsePlotDomainSamplesVar(
						combinedOpts,
						ctx.macros
					)
					const pts: Array<Point3D> = []
					const localMacros = new Map(ctx.macros)
					for (let i = 0; i < sampleCount; i += 1) {
						const t =
							sampleCount === 1
								? domainStart
								: domainStart + ((domainEnd - domainStart) * i) / (sampleCount - 1)
						localMacros.set(varName, t)
						const xv =
							compRaw.length >= 1 ? evaluateTikzScalarExpr(compRaw[0]!, localMacros) : null
						const yv =
							compRaw.length >= 2 ? evaluateTikzScalarExpr(compRaw[1]!, localMacros) : null
						const zv =
							compRaw.length >= 3 ? evaluateTikzScalarExpr(compRaw[2]!, localMacros) : 0
						if (xv !== null && yv !== null && zv !== null) {
							pts.push({ x: xv, y: yv, z: zv })
						}
					}
					if (pts.length >= 2) {
						flushPolygon()
						const plotDraw = parseTikzDrawOptions("draw", combinedOpts)
						ctx.arcs.push({
							points: pts,
							drawOrder: ctx.nextDrawOrder++,
							dashed: isDashedStyleOption(combinedOpts),
							strokeColor: plotDraw.strokeColor ?? strokeColor,
							strokeWidth: plotDraw.strokeWidth ?? strokeWidth,
							arrow: plotDraw.arrow !== "none" ? plotDraw.arrow : arrow,
							labelOpts: ""
						})
						const lastPt = pts[pts.length - 1]!
						prevPoint = lastPt
						lastTargetPoint = lastPt
						pendingConnector = null
						pendingLabels.length = 0
					} else {
						ctx.errors.push(`Unresolved 3D plot (${tupleB.content})`)
					}
					pos = tupleB.endIdx
					continue
				}
			}
		}

		if (body.startsWith("circle", pos) && !/[A-Za-z]/.test(body[pos + 6] ?? "")) {
			let scan = skipWhitespace(body, pos + 6)
			if (body[scan] === "(") {
				const radB = extractBalancedBlock(body, scan, "(", ")")
				if (radB !== null) {
					const radiusNum = parseFloat(radB.content)
					if (lastTargetPoint !== null && hasFill) {
						ctx.dots.push({
							point: lastTargetPoint,
							r: Number.isFinite(radiusNum) ? Math.min(5, Math.max(2, radiusNum)) : 2.6,
							fillColor: fillColor ?? strokeColor
						})
					}
					pos = radB.endIdx
					continue
				}
			}
		}

		let relMode: "none" | "relative-advance" | "relative-stay" = "none"
		let coordPos = pos
		if (body.startsWith("++", pos)) {
			const afterPlus = skipWhitespace(body, pos + 2)
			if (body[afterPlus] === "(") {
				relMode = "relative-advance"
				coordPos = afterPlus
			}
		} else if (body[pos] === "+") {
			const afterPlus = skipWhitespace(body, pos + 1)
			if (body[afterPlus] === "(") {
				relMode = "relative-stay"
				coordPos = afterPlus
			}
		}

		if (body[coordPos] === "(") {
			const pBlock = extractBalancedBlock(body, coordPos, "(", ")")
			if (pBlock === null) break
			const rawPt = resolvePointToken3D(pBlock.content, ctx)
				pos = pBlock.endIdx
				if (rawPt === null) {
					ctx.errors.push(`Unresolved 3D point (${pBlock.content})`)
					prevPoint = null
					lastTargetPoint = null
					pendingConnector = null
					pendingLabels.length = 0
					continue
				}
				const pt: Point3D =
					(relMode === "relative-advance" || relMode === "relative-stay") && prevPoint !== null
						? {
								x: prevPoint.x + rawPt.x,
								y: prevPoint.y + rawPt.y,
								z: prevPoint.z + rawPt.z
							}
						: rawPt
				const segStart = lastTargetPoint ?? prevPoint
				if (pendingConnector === "--" && segStart !== null) {
					if (hasDraw) {
						subpathSegments.push({
							p1: segStart,
							p2: pt,
							dashed,
							strokeColor,
							strokeWidth,
							arrow
						})
					}
					for (const pl of pendingLabels) {
						if (pl.text.length > 0) {
							ctx.labels.push({
								point: interpolatePoint3D(segStart, pt, pl.posT),
								rawText: pl.rawText,
								text: pl.text,
								opts: pl.opts,
								...(strokeColor !== undefined ? { parentColor: strokeColor } : {}),
								...(pl.sloped ? { slopedFrom: segStart, slopedTo: pt } : {})
							})
						}
					}
					pendingLabels.length = 0
					subpathVerts.push(pt)
				} else {
					flushPolygon()
					subpathStart = pt
					subpathVerts.push(pt)
				}
				lastTargetPoint = pt
				if (relMode !== "relative-stay" || prevPoint === null) {
					prevPoint = pt
				}
				pendingConnector = null
				continue
		}

		pos += 1
	}

	flushPolygon()
}

const parse3DStatement = (
	cleaned: string,
	lineNum: number,
	ctx: Tikz3DParseContext,
	depth = 0
): void => {
	if (depth > 4) return
	if (isTikzBoilerplateStatement(cleaned)) return

	if (/^\\foreach(?:\s|\[|\\)/.test(cleaned)) {
		if (ctx.foreachRemaining <= 0) {
			ctx.errors.push(`Line ${lineNum}: \\foreach total expansion limit exceeded`)
			return
		}
		const expanded = expandForeachStatements(cleaned, lineNum, ctx.macros, ctx.foreachRemaining)
		if (!expanded.ok) {
			ctx.errors.push(`Line ${lineNum}: ${expanded.error}`)
			return
		}
		ctx.foreachRemaining -= expanded.statements.length
		for (const stmt of expanded.statements) {
			parse3DStatement(stmt, lineNum, ctx, depth + 1)
		}
		return
	}

	const mainCoordsMatch = /^\\tdplotsetmaincoords\s*\{([^}]+)\}\s*\{([^}]+)\}/.exec(cleaned)
	if (mainCoordsMatch !== null) {
		const t = evaluateTikzScalarExpr(mainCoordsMatch[1]!, ctx.macros)
		const p = evaluateTikzScalarExpr(mainCoordsMatch[2]!, ctx.macros)
		if (t !== null && p !== null) {
			ctx.thetaDeg = t
			ctx.phiDeg = p
		}
		return
	}

	const thetaPlaneMatch = /^\\tdplotsetthetaplanecoords\s*\{([^}]+)\}/.exec(cleaned)
	if (thetaPlaneMatch !== null) {
		const p = evaluateTikzScalarExpr(thetaPlaneMatch[1]!, ctx.macros)
		if (p !== null) {
			ctx.rotatedPhiDeg = p
		}
		return
	}

	const tdplotCoordMatch =
		/^\\tdplotsetcoord\s*\{([^}]+)\}\s*\{([^}]+)\}\s*\{([^}]+)\}\s*\{([^}]+)\}/.exec(cleaned)
	if (tdplotCoordMatch !== null) {
		const name = tdplotCoordMatch[1]!.trim()
		const r = evaluateTikzScalarExpr(tdplotCoordMatch[2]!, ctx.macros)
		const tDeg = evaluateTikzScalarExpr(tdplotCoordMatch[3]!, ctx.macros)
		const pDeg = evaluateTikzScalarExpr(tdplotCoordMatch[4]!, ctx.macros)
		if (r !== null && tDeg !== null && pDeg !== null) {
			const radT = (tDeg * Math.PI) / 180
			const radP = (pDeg * Math.PI) / 180
			const x = r * Math.sin(radT) * Math.cos(radP)
			const y = r * Math.sin(radT) * Math.sin(radP)
			const z = r * Math.cos(radT)
			ctx.coords.set(name, { x, y, z })
			ctx.coords.set(`${name}x`, { x, y: 0, z: 0 })
			ctx.coords.set(`${name}y`, { x: 0, y, z: 0 })
			ctx.coords.set(`${name}z`, { x: 0, y: 0, z })
			ctx.coords.set(`${name}xy`, { x, y, z: 0 })
			ctx.coords.set(`${name}xz`, { x, y: 0, z })
			ctx.coords.set(`${name}yz`, { x: 0, y, z })
		}
		return
	}

	const macroMatch =
		/^\\(?:pgfmathsetmacro|def)\s*(?:\{\\([A-Za-z][A-Za-z0-9]*)\}|\\([A-Za-z][A-Za-z0-9]*))\s*/.exec(
			cleaned
		)
	if (macroMatch !== null) {
		const name = (macroMatch[1] ?? macroMatch[2])!
		const exprB = extractBalancedBlock(cleaned, macroMatch[0].length, "{", "}")
		const val = exprB !== null ? evaluateTikzScalarExpr(exprB.content, ctx.macros) : null
		if (val !== null) {
			ctx.macros.set(name, val)
		}
		return
	}

	if (/^\\tdplotdrawarc\b/.test(cleaned)) {
		let scan = skipWhitespace(cleaned, "\\tdplotdrawarc".length)
		let opts = ""
		if (cleaned[scan] === "[") {
			const optB = extractBalancedBlock(cleaned, scan, "[", "]")
			if (optB !== null) {
				opts = optB.content
				scan = skipWhitespace(cleaned, optB.endIdx)
			}
		}
		const args: Array<string> = []
		for (let k = 0; k < 6; k += 1) {
			scan = skipWhitespace(cleaned, scan)
			if (cleaned[scan] !== "{") break
			const b = extractBalancedBlock(cleaned, scan, "{", "}")
			if (b === null) break
			args.push(b.content)
			scan = b.endIdx
		}
		if (args.length >= 4) {
			const centerRaw = args[0]!.trim().replace(/^\((.*)\)$/, "$1")
			const center = resolvePointToken3D(centerRaw, ctx) ?? { x: 0, y: 0, z: 0 }
			const radius = evaluateTikzScalarExpr(args[1]!, ctx.macros) ?? 0.3
			const startDeg = evaluateTikzScalarExpr(args[2]!, ctx.macros) ?? 0
			const endDeg = evaluateTikzScalarExpr(args[3]!, ctx.macros) ?? 60
			const labelOpts = args[4] ?? ""
			const rawLabel = args[5] ?? ""
			const labelText =
				rawLabel.trim().length > 0
					? formatSvgLatexLabel(stripOuterMathDelimiters(rawLabel.trim()))
					: undefined
			const isRotated = opts.includes("tdplot_rotated_coords") && ctx.rotatedPhiDeg !== null
			const rotRad = ((ctx.rotatedPhiDeg ?? 0) * Math.PI) / 180
			const steps = 20
			const pts: Array<Point3D> = []
			for (let s = 0; s <= steps; s += 1) {
				const deg = startDeg + ((endDeg - startDeg) * s) / steps
				const rad = (deg * Math.PI) / 180
				if (isRotated) {
					pts.push({
						x: center.x + radius * Math.sin(rad) * Math.cos(rotRad),
						y: center.y + radius * Math.sin(rad) * Math.sin(rotRad),
						z: center.z + radius * Math.cos(rad)
					})
				} else {
					pts.push({
						x: center.x + radius * Math.cos(rad),
						y: center.y + radius * Math.sin(rad),
						z: center.z
					})
				}
			}
			const { arrow, strokeColor, strokeWidth } = parseTikzDrawOptions("draw", opts)
			ctx.arcs.push({
				points: pts,
				drawOrder: ctx.nextDrawOrder++,
				dashed: isDashedStyleOption(opts),
				strokeColor,
				strokeWidth,
				arrow: opts.includes("->") || opts.includes("stealth") ? (arrow === "none" ? "end" : arrow) : arrow,
				...(labelText !== undefined ? { label: labelText } : {}),
				labelOpts
			})
		}
		return
	}

	if (/^\\coordinate(?:\s|\[|\()/.test(cleaned)) {
		const optR = consumeBracketOptions(cleaned, "\\coordinate".length)
		const tail = cleaned.slice(optR.nextPos)
		let scan = skipWhitespace(tail, 0)
		if (tail[scan] === "(") {
			const idBlock = extractBalancedBlock(tail, scan, "(", ")")
			if (idBlock !== null) {
				scan = skipWhitespace(tail, idBlock.endIdx)
				if (tail.startsWith("at", scan) && !/[A-Za-z]/.test(tail[scan + 2] ?? "")) {
					scan = skipWhitespace(tail, scan + 2)
					if (tail[scan] === "(") {
						const coordBlock = extractBalancedBlock(tail, scan, "(", ")")
						if (coordBlock !== null) {
							const pt = resolvePointToken3D(coordBlock.content, ctx)
							if (pt !== null) {
								const id = idBlock.content.trim()
								ctx.coords.set(id, pt)
								const lblInfo = parseTikzLabelOption(optR.opts)
								if (lblInfo.label !== undefined) {
									ctx.labels.push({ point: pt, text: lblInfo.label, opts: optR.opts })
								}
							}
						}
					}
				}
			}
		}
		return
	}

	const drawCmdMatch = /^\\(filldraw|draw|fill|path)(?=\s|\[|\()/.exec(cleaned)
	if (drawCmdMatch !== null) {
		const cmdKind = drawCmdMatch[1] as "draw" | "fill" | "filldraw" | "path"
		const optRes = consumeBracketOptions(cleaned, drawCmdMatch[0].length)
		parseDrawPath3D(cmdKind, optRes.opts, cleaned.slice(optRes.nextPos).trim(), ctx)
		return
	}

	if (/^\\node(?:\s|\[|\(|\{)/.test(cleaned)) {
		const optRes = consumeBracketOptions(cleaned, "\\node".length)
		const tail = cleaned.slice(optRes.nextPos)
		const atIdx = tail.search(/\bat\s*\(/)
		if (atIdx >= 0) {
			const openParenIdx = tail.indexOf("(", atIdx)
			const coordBlock = extractBalancedBlock(tail, openParenIdx, "(", ")")
			if (coordBlock !== null) {
				const braceStart = skipWhitespace(tail, coordBlock.endIdx)
				if (tail[braceStart] === "{") {
					const labelBlock = extractBalancedBlock(tail, braceStart, "{", "}")
					if (labelBlock !== null) {
						const pt = resolvePointToken3D(coordBlock.content, ctx)
						const { text: lbl, rawText: rawTxt } = formatMultilineLabel3D(
							labelBlock.content.trim()
						)
						if (pt !== null && lbl.length > 0) {
							ctx.labels.push({
								point: pt,
								rawText: rawTxt,
								text: lbl,
								opts: optRes.opts
							})
						}
					}
				}
			}
		}
	}
}

/** Parses `tikz-3dplot` / 3D `\begin{tikzpicture}` code into a depth-sorted 2D SVG projection. */
export function parseTikz3DPlot(
	raw: string
): { readonly ok: true; readonly spec: ProjectedTikz3DPlot } | { readonly ok: false; readonly error: string } {
	if (raw.length > MAX_TIKZ_INPUT_CHARS) {
		return { ok: false, error: "3D TikZ source exceeds maximum length" }
	}
	const ctx: Tikz3DParseContext = {
		thetaDeg: 70,
		phiDeg: 110,
		rotatedPhiDeg: null,
		nextDrawOrder: 0,
		foreachRemaining: 512,
		coords: new Map(),
		macros: new Map(),
		segments: [],
		polygons: [],
		arcs: [],
		dots: [],
		labels: [],
		errors: []
	}

	const statements = splitGeometryInputStatements(raw.split(/\r?\n/))
	for (const stmt of statements) {
		parse3DStatement(stmt.cleaned, stmt.lineNum, ctx)
	}

	if (ctx.errors.length > 0) {
		return { ok: false, error: ctx.errors.join("; ") }
	}

	const rawPts: Array<Point3D> = []
	for (const s of ctx.segments) rawPts.push(s.p1, s.p2)
	for (const poly of ctx.polygons) rawPts.push(...poly.points)
	for (const a of ctx.arcs) rawPts.push(...a.points)
	for (const d of ctx.dots) rawPts.push(d.point)
	for (const l of ctx.labels) rawPts.push(l.point)
	if (rawPts.length === 0) {
		return { ok: false, error: "No 3D elements found in tikz-3dplot block" }
	}

	const radT = (ctx.thetaDeg * Math.PI) / 180
	const radP = (ctx.phiDeg * Math.PI) / 180
	const cosT = Math.cos(radT)
	const sinT = Math.sin(radT)
	const cosP = Math.cos(radP)
	const sinP = Math.sin(radP)

	const projectRaw = (p: Point3D): { readonly sx: number; readonly sy: number; readonly depth: number } => ({
		sx: cosP * p.x + sinP * p.y,
		sy: -(-cosT * sinP * p.x + cosT * cosP * p.y + sinT * p.z),
		depth: sinT * sinP * p.x - sinT * cosP * p.y + cosT * p.z
	})

	let minX = Number.POSITIVE_INFINITY
	let maxX = Number.NEGATIVE_INFINITY
	let minY = Number.POSITIVE_INFINITY
	let maxY = Number.NEGATIVE_INFINITY
	for (const p of rawPts) {
		const pr = projectRaw(p)
		if (pr.sx < minX) minX = pr.sx
		if (pr.sx > maxX) maxX = pr.sx
		if (pr.sy < minY) minY = pr.sy
		if (pr.sy > maxY) maxY = pr.sy
	}

	const spanX = Math.max(0.5, maxX - minX)
	const spanY = Math.max(0.5, maxY - minY)
	if (!Number.isFinite(spanX) || !Number.isFinite(spanY)) {
		return { ok: false, error: "3D TikZ coordinate bounds overflowed finite range" }
	}
	const pxPerUnit = Math.min(180, Math.max(24, Math.min(280 / spanX, 200 / spanY)))
	const padX = 48
	const padY = 38
	const toSvg = (p: Point3D) => {
		const pr = projectRaw(p)
		return {
			x: round1((pr.sx - minX) * pxPerUnit + padX),
			y: round1((pr.sy - minY) * pxPerUnit + padY),
			depth: pr.depth
		}
	}

	const width = round1(spanX * pxPerUnit + padX * 2)
	const height = round1(spanY * pxPerUnit + padY * 2)
	if (!Number.isFinite(width) || !Number.isFinite(height)) {
		return { ok: false, error: "3D TikZ projected dimensions overflowed finite range" }
	}

	const segments: Array<ProjectedTikz3DSegment> = ctx.segments
		.map((s, idx) => {
			const a = toSvg(s.p1)
			const b = toSvg(s.p2)
			return {
				id: `s3d_${idx}`,
				x1: a.x,
				y1: a.y,
				x2: b.x,
				y2: b.y,
				depth: (a.depth + b.depth) / 2,
				drawOrder: s.drawOrder,
				dashed: s.dashed,
				...(s.strokeColor !== undefined ? { strokeColor: s.strokeColor } : {}),
				...(s.strokeWidth !== undefined ? { strokeWidth: s.strokeWidth } : {}),
				...(s.arrow !== undefined ? { arrow: s.arrow } : {})
			}
		})
		.sort((a, b) => a.depth - b.depth)

	const polygons: Array<ProjectedTikz3DPolygon> = ctx.polygons
		.map((poly, idx) => {
			const proj = poly.points.map(toSvg)
			const avgDepth = proj.reduce((sum, pt) => sum + pt.depth, 0) / proj.length
			return {
				id: `p3d_${idx}`,
				pointsStr: proj.map((pt) => `${pt.x},${pt.y}`).join(" "),
				depth: avgDepth,
				drawOrder: poly.drawOrder,
				...(poly.fillColor !== undefined ? { fillColor: poly.fillColor } : {}),
				...(poly.fillOpacity !== undefined ? { fillOpacity: poly.fillOpacity } : {}),
				...(poly.strokeColor !== undefined ? { strokeColor: poly.strokeColor } : {}),
				...(poly.strokeWidth !== undefined ? { strokeWidth: poly.strokeWidth } : {}),
				...(poly.dashed !== undefined ? { dashed: poly.dashed } : {})
			}
		})
		.sort((a, b) => a.depth - b.depth)

	const arcs: Array<ProjectedTikz3DArc> = ctx.arcs
		.map((arc, idx) => {
			const proj = arc.points.map(toSvg)
			const pathD = proj.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`).join(" ")
			const avgDepth = proj.reduce((sum, pt) => sum + pt.depth, 0) / proj.length
			const mid = proj[Math.floor(proj.length / 2)]!
			const offset = resolveAnchorAndOffset(arc.labelOpts, 0, -6)
			return {
				id: `a3d_${idx}`,
				pathD,
				depth: avgDepth,
				drawOrder: arc.drawOrder,
				dashed: arc.dashed,
				...(arc.strokeColor !== undefined ? { strokeColor: arc.strokeColor } : {}),
				...(arc.strokeWidth !== undefined ? { strokeWidth: arc.strokeWidth } : {}),
				...(arc.arrow !== undefined ? { arrow: arc.arrow } : {}),
				...(arc.label !== undefined
					? {
							label: arc.label,
							labelX: round1(mid.x + offset.dx),
							labelY: round1(mid.y + offset.dy),
							labelAnchor: offset.anchor
						}
					: {})
			}
		})
		.sort((a, b) => a.depth - b.depth)

	const dots: Array<ProjectedTikz3DDot> = ctx.dots
		.map((d, idx) => {
			const p = toSvg(d.point)
			return {
				id: `d3d_${idx}`,
				cx: p.x,
				cy: p.y,
				r: d.r,
				depth: p.depth,
				...(d.fillColor !== undefined ? { fillColor: d.fillColor } : {})
			}
		})
		.sort((a, b) => a.depth - b.depth)

	const labels: Array<ProjectedTikz3DLabel> = ctx.labels.map((l, idx) => {
		const p = toSvg(l.point)
		const { strokeColor } = parseTikzDrawOptions("path", l.opts)
		const color = strokeColor ?? l.parentColor
		const fontSize = resolveFontSizeFromOpts(l.opts)

		let x: number
		let y: number
		let anchor: "start" | "middle" | "end"
		let rotateDeg: number | undefined

		if (l.slopedFrom !== undefined && l.slopedTo !== undefined) {
			const a = toSvg(l.slopedFrom)
			const b = toSvg(l.slopedTo)
			let deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
			if (deg > 90) deg -= 180
			if (deg <= -90) deg += 180
			const pos = parseTikzPosFromOptions(l.opts) ?? parseTikzLabelOption(l.opts).labelPos
			const localDy = pos === "bottom" ? 12 : pos === "top" ? -7 : 0
			const rad = (deg * Math.PI) / 180
			x = round1(p.x - Math.sin(rad) * localDy)
			y = round1(p.y + Math.cos(rad) * localDy)
			anchor = "middle"
			rotateDeg = round1(deg)
		} else {
			const offset = resolveAnchorAndOffset(l.opts, 0, -7)
			x = round1(p.x + offset.dx)
			y = round1(p.y + offset.dy)
			anchor = offset.anchor
		}

		return {
			id: `l3d_${idx}`,
			x,
			y,
			text: l.text,
			...(l.rawText !== undefined ? { rawText: l.rawText } : {}),
			anchor,
			fontSize,
			...(rotateDeg !== undefined ? { rotateDeg } : {}),
			...(color !== undefined ? { color } : {})
		}
	})

	let vbMinX = 0
	let vbMinY = 0
	let vbMaxX = width
	let vbMaxY = height
	for (const lbl of labels) {
		const fs = lbl.fontSize ?? 12.5
		const lines = lbl.text.split("\n")
		const maxLineLen = Math.max(1, ...lines.map((line) => line.length))
		const hasFrac = lbl.rawText !== undefined && /\\(?:d|t)?frac\b/.test(lbl.rawText)
		const estW = Math.max(12, maxLineLen * fs * 0.62)
		const estH = lines.length > 1 ? lines.length * fs * 1.55 + (hasFrac ? 16 : 0) : fs + 10
		const minXLabel =
			lbl.anchor === "start" ? lbl.x : lbl.anchor === "end" ? lbl.x - estW : lbl.x - estW / 2
		const maxXLabel =
			lbl.anchor === "start" ? lbl.x + estW : lbl.anchor === "end" ? lbl.x : lbl.x + estW / 2
		const minYLabel = lines.length > 1 ? lbl.y - estH / 2 : lbl.y - estH
		const maxYLabel = lines.length > 1 ? lbl.y + estH / 2 : lbl.y + 14
		vbMinX = Math.min(vbMinX, minXLabel - 14)
		vbMaxX = Math.max(vbMaxX, maxXLabel + 14)
		vbMinY = Math.min(vbMinY, minYLabel - 10)
		vbMaxY = Math.max(vbMaxY, maxYLabel + 12)
	}
	const finalMinX = round1(vbMinX)
	const finalMinY = round1(vbMinY)
	const finalW = round1(vbMaxX - vbMinX)
	const finalH = round1(vbMaxY - vbMinY)

	return {
		ok: true,
		spec: {
			thetaDeg: ctx.thetaDeg,
			phiDeg: ctx.phiDeg,
			viewBox: `${finalMinX} ${finalMinY} ${finalW} ${finalH}`,
			width: finalW,
			height: finalH,
			segments,
			polygons,
			arcs,
			dots,
			labels
		}
	}
}
