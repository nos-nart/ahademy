import { formatSvgLatexLabel } from "./tikz-2d-projector"
import { expandForeachStatements } from "./tikz-2d-parser"
import {
	consumeBracketOptions,
	evaluateTikzScalarExpr,
	extractBalancedBlock,
	isDashedStyleOption,
	isTikzBoilerplateStatement,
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
	readonly dashed: boolean
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly arrow?: "none" | "end" | "start" | "both" | undefined
}

interface RawPolygon3D {
	readonly points: ReadonlyArray<Point3D>
	readonly fillColor?: string | undefined
	readonly fillOpacity?: number | undefined
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly dashed?: boolean | undefined
}

interface RawArc3D {
	readonly points: ReadonlyArray<Point3D>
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
	readonly opts: string
}

interface Tikz3DParseContext {
	thetaDeg: number
	phiDeg: number
	rotatedPhiDeg: number | null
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
	return (
		(cleaned.includes("\\begin{tikzpicture}") || /\\(?:draw|coordinate|filldraw|fill)\b/.test(cleaned)) &&
		THREE_TUPLE_RE.test(cleaned)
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

const parseDrawPath3D = (
	cmdKind: "draw" | "fill" | "filldraw" | "path",
	opts: string,
	restRaw: string,
	ctx: Tikz3DParseContext
): void => {
	const hasDraw = cmdKind === "draw" || cmdKind === "filldraw" || /\bdraw\b/i.test(opts)
	const hasFill = cmdKind === "fill" || cmdKind === "filldraw" || /\bfill\b/i.test(opts)
	const dashed = isDashedStyleOption(opts)
	const { arrow, fillColor, fillOpacity, strokeColor, strokeWidth } = parseTikzDrawOptions(
		cmdKind,
		opts
	)

	let body = restRaw.trim()
	if (body.endsWith(";")) body = body.slice(0, -1).trim()
	if (body.length === 0) return

	// Parse chains separated at top level: `(A) -- (B) node[...] {...} (C) -- (D);` or circle `(P) circle (r)`
	let pos = 0
	let prevPoint: Point3D | null = null
	let subpathStart: Point3D | null = null
	let pendingConnector: "--" | null = null
	let pendingLabel: { readonly text: string; readonly opts: string; readonly posT: number } | null = null
	const subpathVerts: Array<Point3D> = []

	const flushPolygon = () => {
		if (hasFill && subpathVerts.length >= 3) {
			ctx.polygons.push({
				points: [...subpathVerts],
				...(fillColor !== undefined ? { fillColor } : {}),
				...(fillOpacity !== undefined ? { fillOpacity } : {}),
				...(hasDraw ? { strokeColor: strokeColor ?? "currentColor", strokeWidth, dashed } : {})
			})
		}
		subpathVerts.length = 0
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
			if (prevPoint !== null && subpathStart !== null && hasDraw) {
				ctx.segments.push({
					p1: prevPoint,
					p2: subpathStart,
					dashed,
					strokeColor,
					strokeWidth,
					arrow: "none"
				})
			}
			flushPolygon()
			prevPoint = null
			subpathStart = null
			pendingConnector = null
			continue
		}

		if (body.startsWith("node", pos) && !/[A-Za-z]/.test(body[pos + 4] ?? "")) {
			let scan = skipWhitespace(body, pos + 4)
			let nodeOpts = ""
			if (body[scan] === "[") {
				const optB = extractBalancedBlock(body, scan, "[", "]")
				if (optB !== null) {
					nodeOpts = optB.content
					scan = skipWhitespace(body, optB.endIdx)
				}
			}
			if (body[scan] === "(") {
				const parenB = extractBalancedBlock(body, scan, "(", ")")
				if (parenB !== null) scan = skipWhitespace(body, parenB.endIdx)
			}
			if (body[scan] === "{") {
				const txtB = extractBalancedBlock(body, scan, "{", "}")
				if (txtB !== null) {
					const labelText = formatSvgLatexLabel(stripOuterMathDelimiters(txtB.content))
					const posMatch = /\bpos\s*=\s*([\d.]+)/.exec(nodeOpts)
					const posT = posMatch
						? Number(posMatch[1])
						: /\bmidway\b/.test(nodeOpts)
							? 0.5
							: 1
					if (pendingConnector !== null) {
						pendingLabel = { text: labelText, opts: nodeOpts, posT }
					} else if (prevPoint !== null && labelText.length > 0) {
						ctx.labels.push({ point: prevPoint, text: labelText, opts: nodeOpts })
					}
					pos = txtB.endIdx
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
					if (prevPoint !== null && hasFill) {
						ctx.dots.push({
							point: prevPoint,
							r: Number.isFinite(radiusNum) ? Math.min(5, Math.max(2, radiusNum)) : 2.6,
							fillColor: fillColor ?? strokeColor
						})
					}
					pos = radB.endIdx
					continue
				}
			}
		}

		if (body[pos] === "(") {
			const pBlock = extractBalancedBlock(body, pos, "(", ")")
			if (pBlock !== null) {
				const pt = resolvePointToken3D(pBlock.content, ctx)
				pos = pBlock.endIdx
				if (pt === null) {
					ctx.errors.push(`Unresolved 3D point (${pBlock.content})`)
					prevPoint = null
					pendingConnector = null
					continue
				}
				if (pendingConnector === "--" && prevPoint !== null) {
					if (hasDraw) {
						ctx.segments.push({
							p1: prevPoint,
							p2: pt,
							dashed,
							strokeColor,
							strokeWidth,
							arrow
						})
					}
					if (pendingLabel !== null && pendingLabel.text.length > 0) {
						ctx.labels.push({
							point: interpolatePoint3D(prevPoint, pt, pendingLabel.posT),
							text: pendingLabel.text,
							opts: pendingLabel.opts
						})
						pendingLabel = null
					}
					subpathVerts.push(pt)
				} else {
					flushPolygon()
					subpathStart = pt
					subpathVerts.push(pt)
				}
				prevPoint = pt
				pendingConnector = null
				continue
			}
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
		const expanded = expandForeachStatements(cleaned, lineNum, ctx.macros)
		if (!expanded.ok) {
			ctx.errors.push(`Line ${lineNum}: ${expanded.error}`)
			return
		}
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
		const atMatch = /^\s*\(([^)]+)\)\s*at\s*\(([^)]+)\)/.exec(tail)
		if (atMatch !== null) {
			const pt = resolvePointToken3D(atMatch[2]!, ctx)
			if (pt !== null) {
				const id = atMatch[1]!.trim()
				ctx.coords.set(id, pt)
				const lblInfo = parseTikzLabelOption(optR.opts)
				if (lblInfo.label !== undefined) {
					ctx.labels.push({ point: pt, text: lblInfo.label, opts: optR.opts })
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
		const atMatch = /\bat\s*\(([^)]+)\)\s*\{([\s\S]*)\}\s*;?$/.exec(tail)
		if (atMatch !== null) {
			const pt = resolvePointToken3D(atMatch[1]!, ctx)
			const lbl = formatSvgLatexLabel(stripOuterMathDelimiters(atMatch[2]!.trim()))
			if (pt !== null && lbl.length > 0) {
				ctx.labels.push({ point: pt, text: lbl, opts: optRes.opts })
			}
		}
	}
}

/** Parses `tikz-3dplot` / 3D `\begin{tikzpicture}` code into a depth-sorted 2D SVG projection. */
export function parseTikz3DPlot(
	raw: string
): { readonly ok: true; readonly spec: ProjectedTikz3DPlot } | { readonly ok: false; readonly error: string } {
	const ctx: Tikz3DParseContext = {
		thetaDeg: 70,
		phiDeg: 110,
		rotatedPhiDeg: null,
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
		const offset = resolveAnchorAndOffset(l.opts, 0, -7)
		const { strokeColor } = parseTikzDrawOptions("path", l.opts)
		return {
			id: `l3d_${idx}`,
			x: round1(p.x + offset.dx),
			y: round1(p.y + offset.dy),
			text: l.text,
			anchor: offset.anchor,
			...(strokeColor !== undefined ? { color: strokeColor } : {})
		}
	})

	return {
		ok: true,
		spec: {
			thetaDeg: ctx.thetaDeg,
			phiDeg: ctx.phiDeg,
			viewBox: `0 0 ${width} ${height}`,
			width,
			height,
			segments,
			polygons,
			arcs,
			dots,
			labels
		}
	}
}
