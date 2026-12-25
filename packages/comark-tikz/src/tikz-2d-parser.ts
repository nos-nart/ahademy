import {
	expandCircleOrArcBounds,
	formatSvgLatexLabel,
	solveMathGeometry2DPoints
} from "./tikz-2d-projector"
import {
	consumeBracketOptions,
	evaluateTikzScalarExpr,
	extractBalancedBlock,
	isDashedStyleOption,
	isTikzBoilerplateStatement,
	MAX_TIKZ_INPUT_CHARS,
	parseTikzDrawOptions,
	parseTikzLabelOption,
	parseTikzPicLabel,
	parseTikzPosFromOptions,
	type PolygonFillKind,
	round1,
	skipWhitespace,
	splitGeometryInputStatements,
	splitTopLevelByChar,
	splitTopLevelCsv,
	stripOuterMathDelimiters,
	type TikzParserError
} from "./tikz-lexer"
import type {
	MathGeometryAngle,
	MathGeometryBlockSpec,
	MathGeometryCircle,
	MathGeometryCoordinateGrid,
	MathGeometryLabelPos,
	MathGeometryPoint,
	MathGeometryPointConstraint,
	MathGeometryPolygon,
	MathGeometrySegment
} from "./types"

export interface Tikz2DGridBounds {
	readonly minX: number
	readonly minY: number
	readonly maxX: number
	readonly maxY: number
	readonly step: number
}

export interface Tikz2DParseContext {
	readonly points2D: Array<MathGeometryPoint>
	readonly segments2D: Array<MathGeometrySegment>
	readonly polygons2D: Array<MathGeometryPolygon>
	readonly circles2D: Array<MathGeometryCircle>
	readonly angles2D: Array<MathGeometryAngle>
	readonly errors: Array<TikzParserError>
	readonly macros: Map<string, number>
	pendingTkzConstraint: MathGeometryPointConstraint | null
	sawTikzCoords: boolean
	anonCounter: number
	foreachRemaining?: number | undefined
	showGrid?: boolean | undefined
	gridBounds?: Tikz2DGridBounds | undefined
	readonly upsertPoint2D: (pt: MathGeometryPoint) => void
	readonly nextSegId: (from: string, to: string) => string
	readonly addSegment2DIfNew: (seg: MathGeometrySegment) => void
}

type ResolvedTikzCoord =
	| {
			readonly kind: "point"
			readonly id: string
			readonly constraint?: MathGeometryPointConstraint | undefined
	  }
	| {
			readonly kind: "xy"
			readonly x: number
			readonly y: number
	  }

const stripTikzCoordAnchor = (token: string): string => {
	const dotIdx = token.indexOf(".")
	if (dotIdx > 0 && /^[\w'-]+$/.test(token.slice(0, dotIdx))) {
		return token.slice(0, dotIdx).trim()
	}
	return token.trim()
}

const findRawPointCoords = (
	ctx: Tikz2DParseContext,
	pointId: string
): { readonly x: number; readonly y: number } | null => {
	const direct = ctx.points2D.find((p) => p.id === pointId)
	if (direct !== undefined && direct.constraint === undefined) {
		return { x: direct.x, y: direct.y }
	}
	const solved = solveMathGeometry2DPoints({
		_tag: "math-geometry",
		preset: "custom",
		points: ctx.points2D,
		segments: ctx.segments2D,
		polygons: ctx.polygons2D,
		circles: ctx.circles2D,
		angles: ctx.angles2D
	}).get(pointId)
	if (solved !== undefined) return solved
	return direct !== undefined ? { x: direct.x, y: direct.y } : null
}

const parsePolarOrCartesian = (
	inner: string,
	macros: ReadonlyMap<string, number>
): { readonly x: number; readonly y: number } | null => {
	const colonParts = splitTopLevelByChar(inner, ":")
	if (colonParts.length === 2) {
		const deg = evaluateTikzScalarExpr(colonParts[0]!, macros)
		const r = evaluateTikzScalarExpr(colonParts[1]!, macros)
		if (deg !== null && r !== null) {
			const rad = (deg * Math.PI) / 180
			return { x: r * Math.cos(rad), y: r * Math.sin(rad) }
		}
		return null
	}
	const commaParts = splitTopLevelByChar(inner, ",")
	if (commaParts.length >= 2) {
		const x = evaluateTikzScalarExpr(commaParts[0]!, macros)
		const y = evaluateTikzScalarExpr(commaParts[1]!, macros)
		if (x !== null && y !== null) {
			return { x, y }
		}
	}
	return null
}

const parseCalcCoordExpr = (
	rawInner: string,
	ctx: Tikz2DParseContext
): ResolvedTikzCoord | null => {
	const inner = rawInner.trim()

	const projMatch = /^\(\s*([^)!]+)\s*\)\s*!\s*\(\s*([^)!]+)\s*\)\s*!\s*\(\s*([^)!]+)\s*\)$/.exec(
		inner
	)
	if (projMatch !== null) {
		return {
			kind: "point",
			id: `calc_foot_${ctx.anonCounter++}`,
			constraint: {
				_tag: "perpendicular_foot",
				lineAId: stripTikzCoordAnchor(projMatch[1]!),
				pointId: stripTikzCoordAnchor(projMatch[2]!),
				lineBId: stripTikzCoordAnchor(projMatch[3]!)
			}
		}
	}

	const ratioMatch = /^\(\s*([^)!]+)\s*\)\s*!\s*([^!]+)\s*!\s*\(\s*([^)!]+)\s*\)$/.exec(inner)
	if (ratioMatch !== null) {
		const aId = stripTikzCoordAnchor(ratioMatch[1]!)
		const t = evaluateTikzScalarExpr(ratioMatch[2]!, ctx.macros)
		const bId = stripTikzCoordAnchor(ratioMatch[3]!)
		if (t !== null) {
			const constraint: MathGeometryPointConstraint =
				Math.abs(t - 0.5) < 1e-6 ? { _tag: "midpoint", aId, bId } : { _tag: "ratio", aId, bId, t }
			return { kind: "point", id: `calc_ratio_${ctx.anonCounter++}`, constraint }
		}
	}

	const parallelMatch = /^\(\s*([^)]+)\s*\)\s*\+\s*\(\s*([^)]+)\s*\)\s*-\s*\(\s*([^)]+)\s*\)$/.exec(
		inner
	)
	if (parallelMatch !== null) {
		const baseId = stripTikzCoordAnchor(parallelMatch[1]!)
		const vecToId = stripTikzCoordAnchor(parallelMatch[2]!)
		const vecFromId = stripTikzCoordAnchor(parallelMatch[3]!)
		if (
			!vecToId.includes(",") &&
			!vecToId.includes(":") &&
			!vecFromId.includes(",") &&
			!vecFromId.includes(":")
		) {
			return {
				kind: "point",
				id: `calc_par_${ctx.anonCounter++}`,
				constraint: { _tag: "parallel_offset", baseId, vecFromId, vecToId }
			}
		}
	}

	const shiftMatch = /^\(\s*([^),:]+)\s*\)\s*([+-])\s*\(\s*([^)]+)\s*\)$/.exec(inner)
	if (shiftMatch !== null) {
		const baseId = stripTikzCoordAnchor(shiftMatch[1]!)
		const sign = shiftMatch[2] === "-" ? -1 : 1
		const delta = parsePolarOrCartesian(shiftMatch[3]!, ctx.macros)
		const basePos = findRawPointCoords(ctx, baseId)
		if (basePos !== null && delta !== null) {
			return { kind: "xy", x: basePos.x + sign * delta.x, y: basePos.y + sign * delta.y }
		}
	}

	return null
}

const resolveTikzCoordInner = (
	rawInner: string,
	isRelative: boolean,
	relativeBase: { readonly x: number; readonly y: number } | null,
	ctx: Tikz2DParseContext
): ResolvedTikzCoord | null => {
	const trimmed = rawInner.trim()
	if (trimmed.length === 0) return null
	if (trimmed.startsWith("$") && trimmed.endsWith("$") && trimmed.length >= 2) {
		return parseCalcCoordExpr(trimmed.slice(1, -1), ctx)
	}
	const numeric = parsePolarOrCartesian(trimmed, ctx.macros)
	if (numeric !== null) {
		if (isRelative && relativeBase !== null) {
			return { kind: "xy", x: relativeBase.x + numeric.x, y: relativeBase.y + numeric.y }
		}
		return { kind: "xy", x: numeric.x, y: numeric.y }
	}
	const cleanId = stripTikzCoordAnchor(trimmed)
	return cleanId.length > 0 ? { kind: "point", id: cleanId } : null
}

const materializeResolvedCoord = (
	resolved: ResolvedTikzCoord,
	ctx: Tikz2DParseContext,
	preferredId?: string,
	extra?: {
		readonly label?: string | undefined
		readonly labelPos?: MathGeometryLabelPos | undefined
		readonly showDot?: boolean | undefined
	}
): string => {
	if (resolved.kind === "xy") {
		const id = preferredId ?? `P${ctx.anonCounter++}`
		ctx.upsertPoint2D({
			id,
			x: resolved.x,
			y: resolved.y,
			label: extra?.label ?? "",
			...(extra?.labelPos !== undefined ? { labelPos: extra.labelPos } : {}),
			showDot: extra?.showDot ?? false
		})
		return id
	}

	if (resolved.constraint !== undefined) {
		const id = preferredId ?? `P${ctx.anonCounter++}`
		ctx.upsertPoint2D({
			id,
			x: 200,
			y: 140,
			label: extra?.label ?? (preferredId ?? ""),
			...(extra?.labelPos !== undefined ? { labelPos: extra.labelPos } : {}),
			showDot: extra?.showDot ?? false,
			constraint: resolved.constraint
		})
		return id
	}

	if (preferredId !== undefined && preferredId !== resolved.id) {
		const sourcePoint = ctx.points2D.find((p) => p.id === resolved.id)
		const sourceCoords = findRawPointCoords(ctx, resolved.id) ?? { x: 0, y: 0 }
		ctx.upsertPoint2D({
			id: preferredId,
			x: sourceCoords.x,
			y: sourceCoords.y,
			label: extra?.label ?? "",
			...(extra?.labelPos !== undefined ? { labelPos: extra.labelPos } : {}),
			showDot: extra?.showDot ?? false,
			...(sourcePoint?.constraint !== undefined ? { constraint: sourcePoint.constraint } : {})
		})
		return preferredId
	}

	const id = preferredId ?? resolved.id
	const existing = ctx.points2D.find((p) => p.id === resolved.id)
	if (existing !== undefined && extra !== undefined) {
		ctx.upsertPoint2D({
			...existing,
			...(extra.label !== undefined ? { label: extra.label } : {}),
			...(extra.labelPos !== undefined ? { labelPos: extra.labelPos } : {}),
			...(extra.showDot !== undefined ? { showDot: extra.showDot } : {})
		})
	} else if (existing === undefined && preferredId === undefined) {
		ctx.upsertPoint2D({
			id,
			x: 0,
			y: 0,
			label: id,
			showDot: extra?.showDot ?? false
		})
	}
	return id
}

const updatePointAnnotation = (
	ctx: Tikz2DParseContext,
	pointId: string,
	patch: {
		readonly label?: string | undefined
		readonly labelPos?: MathGeometryLabelPos | undefined
		readonly showDot?: boolean | undefined
	}
): void => {
	const existing = ctx.points2D.find((p) => p.id === pointId)
	if (existing === undefined) return
	ctx.upsertPoint2D({
		...existing,
		...(patch.label !== undefined ? { label: patch.label } : {}),
		...(patch.labelPos !== undefined ? { labelPos: patch.labelPos } : {}),
		...(patch.showDot !== undefined ? { showDot: patch.showDot } : {})
	})
}

interface DrawPathState {
	readonly cmdKind: "draw" | "fill" | "filldraw" | "path"
	readonly optsRaw: string
	readonly style: "solid" | "dashed"
	readonly shouldStroke: boolean
	readonly polygonFill: PolygonFillKind
	readonly arrow: "none" | "end" | "start" | "both"
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly fillColor?: string | undefined
	readonly fillOpacity?: number | undefined
	readonly lineNum: number
	readonly ctx: Tikz2DParseContext
	readonly currentSubpathIds: Array<string>
	lastPointId: string | null
	lastRawPos: { readonly x: number; readonly y: number } | null
	lastSegmentEndpoints: { readonly from: string; readonly to: string } | null
	lastCircleIdx: number | null
	pendingSegmentLabel: string | undefined
	pendingEdgeDashed: boolean
	pendingConnector: boolean
	parsedAnyGeometry: boolean
}

const emitSegmentFromState = (
	state: DrawPathState,
	from: string,
	to: string,
	segStyle: "solid" | "dashed",
	label?: string
): void => {
	if (!state.shouldStroke) return
	state.ctx.addSegment2DIfNew({
		id: state.ctx.nextSegId(from, to),
		from,
		to,
		style: segStyle,
		...(label !== undefined ? { label } : {}),
		...(state.arrow !== "none" ? { arrow: state.arrow } : {}),
		...(state.strokeColor !== undefined ? { strokeColor: state.strokeColor } : {}),
		...(state.strokeWidth !== undefined ? { strokeWidth: state.strokeWidth } : {})
	})
}

const isPointReferenced = (ctx: Tikz2DParseContext, pointId: string): boolean =>
	ctx.segments2D.some((s) => s.from === pointId || s.to === pointId) ||
	ctx.polygons2D.some((p) => p.vertexIds.includes(pointId)) ||
	ctx.circles2D.some((c) => c.centerId === pointId || c.throughPointId === pointId) ||
	ctx.angles2D.some((a) => a.vertexId === pointId || a.fromId === pointId || a.toId === pointId)

const hasCircleFillOption = (opts: string): boolean =>
	/\bcircle\b/i.test(opts) && /\bfill\b/i.test(opts)

const parseDrawNode = (body: string, startPos: number, state: DrawPathState): number => {
	const optRes = consumeBracketOptions(body, startPos)
	let pos = optRes.nextPos
	let nodeId: string | undefined
	if (body[pos] === "(") {
		const idBlock = extractBalancedBlock(body, pos, "(", ")")
		if (idBlock !== null) {
			nodeId = idBlock.content.trim()
			pos = skipWhitespace(body, idBlock.endIdx)
		}
	}
	let explicitAtPointId: string | undefined
	const showNodeDot = hasCircleFillOption(optRes.opts)
	if (body.startsWith("at", pos) && !/[A-Za-z0-9_]/.test(body[pos + 2] ?? "")) {
		pos = skipWhitespace(body, pos + 2)
		if (body[pos] === "(") {
			const atBlock = extractBalancedBlock(body, pos, "(", ")")
			if (atBlock !== null) {
				const resolved = resolveTikzCoordInner(atBlock.content, false, state.lastRawPos, state.ctx)
				if (resolved !== null) {
					explicitAtPointId = materializeResolvedCoord(resolved, state.ctx, nodeId, {
						showDot: showNodeDot
					})
				}
				pos = skipWhitespace(body, atBlock.endIdx)
			}
		}
	}
	let labelText = ""
	if (body[pos] === "{") {
		const labelBlock = extractBalancedBlock(body, pos, "{", "}")
		if (labelBlock !== null) {
			labelText = stripOuterMathDelimiters(labelBlock.content)
			pos = labelBlock.endIdx
		}
	}

	const nodePos = parseTikzPosFromOptions(optRes.opts)
	const optsIndicateSegment = /\b(midway|pos\s*=|sloped|near start|near end|very near)\b/i.test(
		optRes.opts
	)
	const optsHavePosition =
		optsIndicateSegment || /\b(above|below|left|right)\b/i.test(optRes.opts)

	if (explicitAtPointId !== undefined) {
		updatePointAnnotation(state.ctx, explicitAtPointId, {
			...(labelText.length > 0 ? { label: labelText } : {}),
			...(nodePos !== undefined ? { labelPos: nodePos } : {})
		})
		state.parsedAnyGeometry = true
	} else if (state.pendingConnector) {
		if (labelText.length > 0) state.pendingSegmentLabel = labelText
	} else if (state.lastCircleIdx !== null && (optsIndicateSegment || optsHavePosition) && labelText.length > 0) {
		const prevCircle = state.ctx.circles2D[state.lastCircleIdx]
		if (prevCircle !== undefined) {
			state.ctx.circles2D[state.lastCircleIdx] = { ...prevCircle, label: labelText }
		}
	} else if (state.lastSegmentEndpoints !== null && optsIndicateSegment && labelText.length > 0) {
		const target = state.lastSegmentEndpoints
		const seg = state.ctx.segments2D.find(
			(s) =>
				(s.from === target.from && s.to === target.to) ||
				(s.from === target.to && s.to === target.from)
		)
		if (seg !== undefined) {
			state.ctx.addSegment2DIfNew({ ...seg, label: labelText })
		}
	} else if (state.lastPointId !== null && labelText.length > 0) {
		updatePointAnnotation(state.ctx, state.lastPointId, {
			label: labelText,
			...(nodePos !== undefined ? { labelPos: nodePos } : {})
		})
	} else if (optsHavePosition && state.pendingSegmentLabel === undefined && labelText.length > 0) {
		state.pendingSegmentLabel = labelText
	}

	return pos
}

const parseDrawCoordinate = (body: string, startPos: number, state: DrawPathState): number => {
	const optRes = consumeBracketOptions(body, startPos)
	const pos = optRes.nextPos
	if (body[pos] !== "(") return pos
	const idBlock = extractBalancedBlock(body, pos, "(", ")")
	if (idBlock === null) return pos
	const namedId = idBlock.content.trim()
	const parsedLabel = parseTikzLabelOption(optRes.opts)
	const { ctx } = state

	if (state.lastPointId !== null && namedId.length > 0) {
		const prevPt = ctx.points2D.find((p) => p.id === state.lastPointId)
		if (prevPt !== undefined && prevPt.id !== namedId && /^P\d+$/.test(prevPt.id)) {
			const idx = ctx.points2D.findIndex((p) => p.id === prevPt.id)
			if (idx >= 0) ctx.points2D.splice(idx, 1)
			ctx.upsertPoint2D({
				...prevPt,
				id: namedId,
				label: parsedLabel.label ?? namedId,
				...(parsedLabel.labelPos !== undefined ? { labelPos: parsedLabel.labelPos } : {}),
				showDot: true
			})
			const subIdx = state.currentSubpathIds.lastIndexOf(prevPt.id)
			if (subIdx >= 0) state.currentSubpathIds[subIdx] = namedId
			for (let sIdx = 0; sIdx < ctx.segments2D.length; sIdx += 1) {
				const seg = ctx.segments2D[sIdx]!
				if (seg.from === prevPt.id || seg.to === prevPt.id) {
					ctx.segments2D[sIdx] = {
						...seg,
						from: seg.from === prevPt.id ? namedId : seg.from,
						to: seg.to === prevPt.id ? namedId : seg.to
					}
				}
			}
			for (let cIdx = 0; cIdx < ctx.circles2D.length; cIdx += 1) {
				const circ = ctx.circles2D[cIdx]!
				if (circ.centerId === prevPt.id || circ.throughPointId === prevPt.id) {
					ctx.circles2D[cIdx] = {
						...circ,
						centerId: circ.centerId === prevPt.id ? namedId : circ.centerId,
						...(circ.throughPointId !== undefined
							? {
									throughPointId:
										circ.throughPointId === prevPt.id ? namedId : circ.throughPointId
								}
							: {})
					}
				}
			}
			for (let pIdx = 0; pIdx < ctx.polygons2D.length; pIdx += 1) {
				const poly = ctx.polygons2D[pIdx]!
				if (poly.vertexIds.includes(prevPt.id)) {
					ctx.polygons2D[pIdx] = {
						...poly,
						vertexIds: poly.vertexIds.map((pid) => (pid === prevPt.id ? namedId : pid))
					}
				}
			}
			for (let aIdx = 0; aIdx < ctx.angles2D.length; aIdx += 1) {
				const ang = ctx.angles2D[aIdx]!
				if (
					ang.vertexId === prevPt.id ||
					ang.fromId === prevPt.id ||
					ang.toId === prevPt.id
				) {
					ctx.angles2D[aIdx] = {
						...ang,
						vertexId: ang.vertexId === prevPt.id ? namedId : ang.vertexId,
						fromId: ang.fromId === prevPt.id ? namedId : ang.fromId,
						toId: ang.toId === prevPt.id ? namedId : ang.toId
					}
				}
			}
			if (state.lastSegmentEndpoints !== null) {
				state.lastSegmentEndpoints = {
					from: state.lastSegmentEndpoints.from === prevPt.id ? namedId : state.lastSegmentEndpoints.from,
					to: state.lastSegmentEndpoints.to === prevPt.id ? namedId : state.lastSegmentEndpoints.to
				}
			}
			state.lastPointId = namedId
		} else {
			updatePointAnnotation(ctx, namedId, { ...parsedLabel, showDot: true })
		}
	}
	state.parsedAnyGeometry = true
	return idBlock.endIdx
}

const parseDrawCircle = (
	body: string,
	startPos: number,
	state: DrawPathState
): { readonly nextPos: number; readonly ok: boolean } => {
	let pos = skipWhitespace(body, startPos)
	let rRaw: string | undefined
	if (body[pos] === "(") {
		const rBlock = extractBalancedBlock(body, pos, "(", ")")
		if (rBlock !== null) {
			rRaw = rBlock.content.trim()
			pos = rBlock.endIdx
		}
	} else if (body[pos] === "[") {
		const rOpts = extractBalancedBlock(body, pos, "[", "]")
		if (rOpts !== null) {
			pos = rOpts.endIdx
			for (const tok of splitTopLevelCsv(rOpts.content)) {
				const eq = tok.indexOf("=")
				if (eq > 0) {
					const k = tok.slice(0, eq).trim().toLowerCase()
					if (k === "radius" || k === "x radius") {
						rRaw = tok.slice(eq + 1).trim()
						break
					}
				}
			}
		}
	}
	const rVal = rRaw !== undefined ? evaluateTikzScalarExpr(rRaw, state.ctx.macros) : null
	if (state.lastPointId === null || rVal === null || rVal <= 0) {
		state.ctx.errors.push({ line: state.lineNum, message: "Invalid \\draw circle specification" })
		return { nextPos: pos, ok: false }
	}
	const isTinyDot =
		(state.cmdKind === "fill" || state.cmdKind === "filldraw") &&
		!state.optsRaw.toLowerCase().includes("draw=") &&
		((rRaw !== undefined && /\d\s*pt\b/i.test(rRaw)) || rVal <= 0.12)
	if (isTinyDot) {
		updatePointAnnotation(state.ctx, state.lastPointId, { showDot: true })
	} else {
		state.ctx.circles2D.push({
			id: `c_${state.ctx.circles2D.length + 1}`,
			centerId: state.lastPointId,
			radius: rVal,
			style: state.style,
			...(state.strokeColor !== undefined ? { strokeColor: state.strokeColor } : {}),
			...(state.strokeWidth !== undefined ? { strokeWidth: state.strokeWidth } : {})
		})
		state.lastCircleIdx = state.ctx.circles2D.length - 1
	}
	state.parsedAnyGeometry = true
	return { nextPos: pos, ok: true }
}

const parseDrawArc = (
	body: string,
	startPos: number,
	state: DrawPathState
): { readonly nextPos: number; readonly ok: boolean } => {
	let pos = skipWhitespace(body, startPos)
	let startDeg: number | null = null
	let endDeg: number | null = null
	let deltaDeg: number | null = null
	let rVal: number | null = null

	if (body[pos] === "(") {
		const arcBlock = extractBalancedBlock(body, pos, "(", ")")
		if (arcBlock !== null) {
			pos = arcBlock.endIdx
			const parts = splitTopLevelByChar(arcBlock.content, ":")
			if (parts.length >= 3) {
				startDeg = evaluateTikzScalarExpr(parts[0]!, state.ctx.macros)
				endDeg = evaluateTikzScalarExpr(parts[1]!, state.ctx.macros)
				rVal = evaluateTikzScalarExpr(parts[2]!, state.ctx.macros)
			}
		}
	} else if (body[pos] === "[") {
		const arcOpts = extractBalancedBlock(body, pos, "[", "]")
		if (arcOpts !== null) {
			pos = arcOpts.endIdx
			for (const tok of splitTopLevelCsv(arcOpts.content)) {
				const eq = tok.indexOf("=")
				if (eq <= 0) continue
				const k = tok.slice(0, eq).trim().toLowerCase()
				const v = tok.slice(eq + 1).trim()
				if (k === "start angle") startDeg = evaluateTikzScalarExpr(v, state.ctx.macros)
				else if (k === "end angle") endDeg = evaluateTikzScalarExpr(v, state.ctx.macros)
				else if (k === "delta angle") deltaDeg = evaluateTikzScalarExpr(v, state.ctx.macros)
				else if (k === "radius" || k === "x radius") rVal = evaluateTikzScalarExpr(v, state.ctx.macros)
			}
		}
	}

	if (startDeg !== null && endDeg === null && deltaDeg !== null) {
		endDeg = startDeg + deltaDeg
	}

	const lastPoint =
		state.lastPointId !== null
			? state.ctx.points2D.find((p) => p.id === state.lastPointId)
			: undefined
	const arcBase: { readonly x: number; readonly y: number } | null =
		lastPoint !== undefined
			? { x: lastPoint.x, y: lastPoint.y }
			: state.lastRawPos
	if (arcBase !== null && startDeg !== null && endDeg !== null && rVal !== null && rVal > 0) {
		const startRad = (startDeg * Math.PI) / 180
		const endRad = (endDeg * Math.PI) / 180
		const cx: number = arcBase.x - rVal * Math.cos(startRad)
		const cy: number = arcBase.y - rVal * Math.sin(startRad)

		if (
			state.lastPointId !== null &&
			/^P\d+$/.test(state.lastPointId) &&
			state.currentSubpathIds.length === 1 &&
			!isPointReferenced(state.ctx, state.lastPointId)
		) {
			const orphanIdx = state.ctx.points2D.findIndex((p) => p.id === state.lastPointId)
			if (orphanIdx >= 0) state.ctx.points2D.splice(orphanIdx, 1)
			state.currentSubpathIds.length = 0
			state.lastPointId = null
		}

		const reusableHiddenCenter = state.ctx.points2D.find(
			(p) =>
				p.showDot === false &&
				(p.label === undefined || p.label === "") &&
				Math.hypot(p.x - cx, p.y - cy) < 1e-4
		)
		const centerId = reusableHiddenCenter?.id ?? `C${state.ctx.anonCounter++}`
		if (reusableHiddenCenter === undefined) {
			state.ctx.upsertPoint2D({ id: centerId, x: cx, y: cy, label: "", showDot: false })
		}
		state.ctx.circles2D.push({
			id: `c_${state.ctx.circles2D.length + 1}`,
			centerId,
			radius: rVal,
			style: state.style,
			startAngleDeg: startDeg,
			endAngleDeg: endDeg,
			...(state.arrow !== "none" ? { arrow: state.arrow } : {}),
			...(state.strokeColor !== undefined ? { strokeColor: state.strokeColor } : {}),
			...(state.strokeWidth !== undefined ? { strokeWidth: state.strokeWidth } : {})
		})
		state.lastCircleIdx = state.ctx.circles2D.length - 1
		state.lastSegmentEndpoints = null
		state.lastRawPos = { x: cx + rVal * Math.cos(endRad), y: cy + rVal * Math.sin(endRad) }
		state.parsedAnyGeometry = true
		return { nextPos: pos, ok: true }
	}
	state.ctx.errors.push({ line: state.lineNum, message: "Invalid \\draw arc specification" })
	return { nextPos: pos, ok: false }
}

const parseDrawGrid = (body: string, startPos: number, state: DrawPathState): number | null => {
	let pos = skipWhitespace(body, startPos)
	let step = 1
	if (body[pos] === "[") {
		const optBlk = extractBalancedBlock(body, pos, "[", "]")
		if (optBlk !== null) {
			pos = skipWhitespace(body, optBlk.endIdx)
			for (const tok of splitTopLevelCsv(optBlk.content)) {
				const eq = tok.indexOf("=")
				if (eq > 0 && tok.slice(0, eq).trim().toLowerCase() === "step") {
					const val = evaluateTikzScalarExpr(tok.slice(eq + 1), state.ctx.macros)
					if (val !== null && val > 0) step = val
				}
			}
		}
	}
	if (body[pos] !== "(" || state.lastRawPos === null) return null
	const endBlk = extractBalancedBlock(body, pos, "(", ")")
	if (endBlk === null) return null
	const resolved2 = resolveTikzCoordInner(endBlk.content, false, state.lastRawPos, state.ctx)
	const endPos =
		resolved2?.kind === "xy"
			? { x: resolved2.x, y: resolved2.y }
			: resolved2?.kind === "point"
				? findRawPointCoords(state.ctx, resolved2.id)
				: null
	if (endPos === null) return null

	const minX = Math.min(state.lastRawPos.x, endPos.x)
	const maxX = Math.max(state.lastRawPos.x, endPos.x)
	const minY = Math.min(state.lastRawPos.y, endPos.y)
	const maxY = Math.max(state.lastRawPos.y, endPos.y)
	state.ctx.showGrid = true
	state.ctx.gridBounds = { minX, minY, maxX, maxY, step }

	if (
		state.lastPointId !== null &&
		/^P\d+$/.test(state.lastPointId) &&
		state.currentSubpathIds.length === 1 &&
		!isPointReferenced(state.ctx, state.lastPointId)
	) {
		const orphanIdx = state.ctx.points2D.findIndex((p) => p.id === state.lastPointId)
		if (orphanIdx >= 0) state.ctx.points2D.splice(orphanIdx, 1)
		state.currentSubpathIds.length = 0
		state.lastPointId = null
	}
	state.lastRawPos = endPos
	state.parsedAnyGeometry = true
	return endBlk.endIdx
}

const parseDrawRectangle = (body: string, startPos: number, state: DrawPathState): number | null => {
	const pos = skipWhitespace(body, startPos)
	if (body[pos] !== "(" || state.lastRawPos === null || state.lastPointId === null) return null
	const rectBlock = extractBalancedBlock(body, pos, "(", ")")
	if (rectBlock === null) return null
	const resolved2 = resolveTikzCoordInner(rectBlock.content, false, state.lastRawPos, state.ctx)
	const p2Pos =
		resolved2?.kind === "xy"
			? { x: resolved2.x, y: resolved2.y }
			: resolved2?.kind === "point"
				? findRawPointCoords(state.ctx, resolved2.id)
				: null
	if (p2Pos === null || resolved2 === null) return null

	const p1Id = state.lastPointId
	const p2Id = `P${state.ctx.anonCounter++}`
	const p3Id = materializeResolvedCoord(resolved2, state.ctx, undefined, { showDot: false })
	const p4Id = `P${state.ctx.anonCounter++}`
	state.ctx.upsertPoint2D({ id: p2Id, x: p2Pos.x, y: state.lastRawPos.y, label: "", showDot: false })
	state.ctx.upsertPoint2D({ id: p4Id, x: state.lastRawPos.x, y: p2Pos.y, label: "", showDot: false })
	emitSegmentFromState(state, p1Id, p2Id, state.style)
	emitSegmentFromState(state, p2Id, p3Id, state.style)
	emitSegmentFromState(state, p3Id, p4Id, state.style)
	emitSegmentFromState(state, p4Id, p1Id, state.style)
	state.ctx.polygons2D.push({
		id: `p_${state.ctx.polygons2D.length + 1}`,
		vertexIds: [p1Id, p2Id, p3Id, p4Id],
		fill: state.polygonFill,
		...(state.fillColor !== undefined ? { fillColor: state.fillColor } : {}),
		...(state.fillOpacity !== undefined ? { fillOpacity: state.fillOpacity } : {})
	})
	state.lastPointId = p3Id
	state.lastRawPos = p2Pos
	state.parsedAnyGeometry = true
	return rectBlock.endIdx
}

const parseDrawPath = (
	cmdKind: "draw" | "fill" | "filldraw" | "path",
	optsRaw: string,
	body: string,
	lineNum: number,
	ctx: Tikz2DParseContext
): boolean => {
	const {
		style,
		shouldStroke,
		polygonFill,
		arrow,
		strokeColor,
		strokeWidth,
		fillColor,
		fillOpacity
	} = parseTikzDrawOptions(cmdKind, optsRaw)
	const state: DrawPathState = {
		cmdKind,
		optsRaw,
		style,
		shouldStroke,
		polygonFill,
		arrow,
		...(strokeColor !== undefined ? { strokeColor } : {}),
		...(strokeWidth !== undefined ? { strokeWidth } : {}),
		...(fillColor !== undefined ? { fillColor } : {}),
		...(fillOpacity !== undefined ? { fillOpacity } : {}),
		lineNum,
		ctx,
		currentSubpathIds: [],
		lastPointId: null,
		lastRawPos: null,
		lastSegmentEndpoints: null,
		lastCircleIdx: null,
		pendingSegmentLabel: undefined,
		pendingEdgeDashed: false,
		pendingConnector: false,
		parsedAnyGeometry: false
	}
	let pos = 0

	const tryConsumeKeyword = (kw: string): boolean => {
		if (!body.startsWith(kw, pos)) return false
		const nextChar = body[pos + kw.length]
		if (nextChar !== undefined && /[A-Za-z0-9_]/.test(nextChar)) return false
		pos += kw.length
		return true
	}

	while (pos < body.length) {
		pos = skipWhitespace(body, pos)
		if (pos >= body.length || body[pos] === ";") break

		if (body.startsWith("--", pos)) {
			state.pendingConnector = true
			pos += 2
			continue
		}
		if (body.startsWith(".. controls", pos) || body.startsWith("..controls", pos)) {
			const endDots = body.indexOf("..", pos + 2)
			if (endDots > pos) {
				state.pendingConnector = true
				pos = endDots + 2
				continue
			}
		}
		if (tryConsumeKeyword("edge") || tryConsumeKeyword("to")) {
			const optRes = consumeBracketOptions(body, pos)
			if (isDashedStyleOption(optRes.opts)) state.pendingEdgeDashed = true
			pos = optRes.nextPos
			state.pendingConnector = true
			continue
		}
		if (tryConsumeKeyword("cycle")) {
			if (state.currentSubpathIds.length >= 3) {
				const from = state.currentSubpathIds[state.currentSubpathIds.length - 1]!
				const to = state.currentSubpathIds[0]!
				emitSegmentFromState(
					state,
					from,
					to,
					state.pendingEdgeDashed ? "dashed" : style,
					state.pendingSegmentLabel
				)
				state.lastSegmentEndpoints = { from, to }
				const vertexKey = [...state.currentSubpathIds].sort().join("|")
				const existingPolyIdx = ctx.polygons2D.findIndex(
					(p) => [...p.vertexIds].sort().join("|") === vertexKey
				)
				if (existingPolyIdx >= 0) {
					if (polygonFill !== "none") {
						ctx.polygons2D[existingPolyIdx] = {
							...ctx.polygons2D[existingPolyIdx]!,
							fill: polygonFill,
							...(fillColor !== undefined ? { fillColor } : {}),
							...(fillOpacity !== undefined ? { fillOpacity } : {})
						}
					}
				} else {
					ctx.polygons2D.push({
						id: `p_${ctx.polygons2D.length + 1}`,
						vertexIds: [...state.currentSubpathIds],
						fill: polygonFill,
						...(fillColor !== undefined ? { fillColor } : {}),
						...(fillOpacity !== undefined ? { fillOpacity } : {})
					})
				}
				state.parsedAnyGeometry = true
			}
			state.currentSubpathIds.length = 0
			state.lastCircleIdx = null
			state.pendingConnector = false
			state.pendingSegmentLabel = undefined
			state.pendingEdgeDashed = false
			continue
		}
		if (tryConsumeKeyword("node")) {
			pos = parseDrawNode(body, pos, state)
			continue
		}
		if (tryConsumeKeyword("coordinate")) {
			pos = parseDrawCoordinate(body, pos, state)
			continue
		}
		if (tryConsumeKeyword("circle")) {
			const res = parseDrawCircle(body, pos, state)
			if (!res.ok) return false
			pos = res.nextPos
			continue
		}
		if (tryConsumeKeyword("arc")) {
			const res = parseDrawArc(body, pos, state)
			if (!res.ok) return false
			pos = res.nextPos
			continue
		}
		if (tryConsumeKeyword("grid")) {
			const nextPos = parseDrawGrid(body, pos, state)
			if (nextPos !== null) {
				pos = nextPos
				continue
			}
		}
		if (tryConsumeKeyword("rectangle")) {
			const nextPos = parseDrawRectangle(body, pos, state)
			if (nextPos !== null) {
				pos = nextPos
				continue
			}
		}

		const isRelDouble = body.startsWith("++(", pos)
		const isRelSingle = !isRelDouble && body.startsWith("+(", pos)
		if (isRelDouble || isRelSingle || body[pos] === "(") {
			const openIdx = isRelDouble ? pos + 2 : isRelSingle ? pos + 1 : pos
			const coordBlock = extractBalancedBlock(body, openIdx, "(", ")")
			if (coordBlock === null) {
				break
			}
			pos = coordBlock.endIdx
			const resolved = resolveTikzCoordInner(
				coordBlock.content,
				isRelDouble || isRelSingle,
				state.lastRawPos,
				ctx
			)
			if (resolved === null) {
				ctx.errors.push({ line: lineNum, message: `Invalid coordinate (${coordBlock.content})` })
				return false
			}
			const ptId = materializeResolvedCoord(resolved, ctx)
			if (state.pendingConnector && state.lastPointId !== null) {
				emitSegmentFromState(
					state,
					state.lastPointId,
					ptId,
					state.pendingEdgeDashed ? "dashed" : style,
					state.pendingSegmentLabel
				)
				state.lastSegmentEndpoints = { from: state.lastPointId, to: ptId }
				state.lastCircleIdx = null
				state.pendingSegmentLabel = undefined
				state.pendingEdgeDashed = false
			} else {
				state.currentSubpathIds.length = 0
				state.lastSegmentEndpoints = null
				state.lastCircleIdx = null
			}
			state.currentSubpathIds.push(ptId)
			state.lastPointId = ptId
			if (!isRelSingle) {
				state.lastRawPos = findRawPointCoords(ctx, ptId)
			}
			state.pendingConnector = false
			state.parsedAnyGeometry = true
			continue
		}

		pos += 1
	}

	if (!state.parsedAnyGeometry) {
		ctx.errors.push({ line: lineNum, message: `Invalid \\${cmdKind} path` })
		return false
	}
	return true
}

const parseTkzStatement = (
	cleaned: string,
	lineNum: number,
	ctx: Tikz2DParseContext
): boolean => {
	let remaining = cleaned
	let handledTkz = false

	const midMatch = /\\tkzDefMidPoint\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)/.exec(remaining)
	if (midMatch !== null) {
		ctx.sawTikzCoords = true
		ctx.pendingTkzConstraint = {
			_tag: "midpoint",
			aId: midMatch[1]!.trim(),
			bId: midMatch[2]!.trim()
		}
		remaining = remaining.replace(midMatch[0], "").trim()
		handledTkz = true
	}

	const projMatch =
		/\\tkzDefPointBy\s*\[\s*projection\s*=\s*onto\s+([^\s-]+)\s*--\s*([^\]]+)\s*\]\s*\(\s*([^)]+)\s*\)/.exec(
			remaining
		)
	if (projMatch !== null) {
		ctx.sawTikzCoords = true
		ctx.pendingTkzConstraint = {
			_tag: "perpendicular_foot",
			pointId: projMatch[3]!.trim(),
			lineAId: projMatch[1]!.trim(),
			lineBId: projMatch[2]!.trim()
		}
		remaining = remaining.replace(projMatch[0], "").trim()
		handledTkz = true
	}

	const circumMatch =
		/\\tkzDefCircle\s*\[\s*circum\s*\]\s*\(\s*([^,)]+)\s*,\s*([^,)]+)\s*,\s*([^)]+)\s*\)/.exec(
			remaining
		)
	if (circumMatch !== null) {
		ctx.sawTikzCoords = true
		ctx.pendingTkzConstraint = {
			_tag: "circumcenter",
			aId: circumMatch[1]!.trim(),
			bId: circumMatch[2]!.trim(),
			cId: circumMatch[3]!.trim()
		}
		remaining = remaining.replace(circumMatch[0], "").trim()
		handledTkz = true
	}

	const getPointMatch = /\\tkzGetPoint\s*\{\s*([^}]+)\s*\}/.exec(remaining)
	if (getPointMatch !== null) {
		const id = getPointMatch[1]!.trim()
		if (ctx.pendingTkzConstraint !== null) {
			ctx.upsertPoint2D({
				id,
				x: 200,
				y: 140,
				label: id,
				showDot: true,
				constraint: ctx.pendingTkzConstraint
			})
			ctx.pendingTkzConstraint = null
		}
		remaining = remaining.replace(getPointMatch[0], "").trim()
		handledTkz = true
	}

	if (handledTkz && (remaining.length === 0 || remaining === ";")) return true

	const tkzPointMatch =
		/^\\tkzDefPoint(?:\s*\[([^\]]*)\])?\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*\{\s*([^}]+)\s*\}\s*;?$/.exec(
			remaining
		)
	if (tkzPointMatch !== null) {
		ctx.sawTikzCoords = true
		const x = evaluateTikzScalarExpr(tkzPointMatch[2]!, ctx.macros)
		const y = evaluateTikzScalarExpr(tkzPointMatch[3]!, ctx.macros)
		const id = tkzPointMatch[4]!.trim()
		if (x === null || y === null) {
			ctx.errors.push({ line: lineNum, message: "Invalid \\tkzDefPoint coordinates" })
			return true
		}
		ctx.upsertPoint2D({ id, x, y, label: id, showDot: true })
		return true
	}

	const tkzPointsMatch = /^\\tkzDefPoints\s*\{\s*([^}]+)\s*\}\s*;?$/.exec(remaining)
	if (tkzPointsMatch !== null) {
		ctx.sawTikzCoords = true
		for (const item of tkzPointsMatch[1]!.split(",")) {
			const parts = item.trim().split("/")
			if (parts.length !== 3) {
				ctx.errors.push({ line: lineNum, message: "Invalid \\tkzDefPoints entry" })
				return true
			}
			const x = evaluateTikzScalarExpr(parts[0]!, ctx.macros)
			const y = evaluateTikzScalarExpr(parts[1]!, ctx.macros)
			const id = parts[2]!.trim()
			if (x === null || y === null || id.length === 0) {
				ctx.errors.push({ line: lineNum, message: "Invalid \\tkzDefPoints entry" })
				return true
			}
			ctx.upsertPoint2D({ id, x, y, label: id, showDot: true })
		}
		return true
	}

	const tkzSegMatch = /^\\tkzDrawSegments?(?:\s*\[([^\]]*)\])?\s*\(\s*([^)]+)\s*\)\s*;?$/.exec(
		remaining
	)
	if (tkzSegMatch !== null) {
		ctx.sawTikzCoords = true
		const style: "solid" | "dashed" = isDashedStyleOption(tkzSegMatch[1] ?? "") ? "dashed" : "solid"
		for (const pair of tkzSegMatch[2]!.trim().replace(/\s*,\s*/g, ",").split(/\s+/)) {
			const pts = splitTopLevelCsv(pair)
			if (pts.length >= 2) {
				ctx.addSegment2DIfNew({ id: ctx.nextSegId(pts[0]!, pts[1]!), from: pts[0]!, to: pts[1]!, style })
			}
		}
		return true
	}

	const tkzPolyMatch = /^\\tkzDrawPolygon(?:\s*\[([^\]]*)\])?\s*\(\s*([^)]+)\s*\)\s*;?$/.exec(
		remaining
	)
	if (tkzPolyMatch !== null) {
		ctx.sawTikzCoords = true
		const style: "solid" | "dashed" = isDashedStyleOption(tkzPolyMatch[1] ?? "") ? "dashed" : "solid"
		const pts = splitTopLevelCsv(tkzPolyMatch[2]!)
		if (pts.length < 3) {
			ctx.errors.push({ line: lineNum, message: "Invalid \\tkzDrawPolygon vertices" })
			return true
		}
		for (let i = 0; i < pts.length; i += 1) {
			const from = pts[i]!
			const to = pts[(i + 1) % pts.length]!
			ctx.addSegment2DIfNew({ id: ctx.nextSegId(from, to), from, to, style })
		}
		ctx.polygons2D.push({ id: `p_${ctx.polygons2D.length + 1}`, vertexIds: pts, fill: "none" })
		return true
	}

	const tkzCircleMatch =
		/^\\tkzDrawCircle(?:\s*\[([^\]]*)\])?\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*;?$/.exec(remaining)
	if (tkzCircleMatch !== null) {
		ctx.sawTikzCoords = true
		const opts = tkzCircleMatch[1] ?? ""
		const style: "solid" | "dashed" = isDashedStyleOption(opts) ? "dashed" : "solid"
		const centerId = tkzCircleMatch[2]!.trim()
		const arg2 = tkzCircleMatch[3]!.trim()
		const maybeR = evaluateTikzScalarExpr(arg2, ctx.macros)
		if (/\bR\b/.test(opts) || maybeR !== null) {
			if (maybeR === null || maybeR <= 0) {
				ctx.errors.push({ line: lineNum, message: "Invalid \\tkzDrawCircle radius" })
				return true
			}
			ctx.circles2D.push({ id: `c_${ctx.circles2D.length + 1}`, centerId, radius: maybeR, style })
		} else {
			ctx.circles2D.push({ id: `c_${ctx.circles2D.length + 1}`, centerId, throughPointId: arg2, style })
		}
		return true
	}

	const tkzRightMatch =
		/^\\tkzMarkRightAngle(?:\s*\[[^\]]*\])?\s*\(\s*([^,)]+)\s*,\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*;?$/.exec(
			remaining
		)
	if (tkzRightMatch !== null) {
		ctx.angles2D.push({
			id: `ang_${ctx.angles2D.length + 1}`,
			vertexId: tkzRightMatch[2]!.trim(),
			fromId: tkzRightMatch[1]!.trim(),
			toId: tkzRightMatch[3]!.trim(),
			kind: "right"
		})
		return true
	}

	const tkzAngleMatch =
		/^\\tkzMarkAngle(?:\s*\[([^\]]*)\])?\s*\(\s*([^,)]+)\s*,\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*;?$/.exec(
			remaining
		)
	if (tkzAngleMatch !== null) {
		ctx.angles2D.push({
			id: `ang_${ctx.angles2D.length + 1}`,
			vertexId: tkzAngleMatch[3]!.trim(),
			fromId: tkzAngleMatch[2]!.trim(),
			toId: tkzAngleMatch[4]!.trim(),
			kind: "arc"
		})
		return true
	}

	const tkzLabelAngleMatch =
		/^\\tkzLabelAngle(?:\s*\[[^\]]*\])?\s*\(\s*([^,)]+)\s*,\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*\{([^}]*)\}\s*;?$/.exec(
			remaining
		)
	if (tkzLabelAngleMatch !== null) {
		const fromId = tkzLabelAngleMatch[1]!.trim()
		const vertexId = tkzLabelAngleMatch[2]!.trim()
		const toId = tkzLabelAngleMatch[3]!.trim()
		const label = stripOuterMathDelimiters(tkzLabelAngleMatch[4]!)
		const idx = ctx.angles2D.findIndex(
			(a) =>
				a.vertexId === vertexId &&
				((a.fromId === fromId && a.toId === toId) || (a.fromId === toId && a.toId === fromId))
		)
		if (idx >= 0 && label.length > 0) ctx.angles2D[idx] = { ...ctx.angles2D[idx]!, label }
		return true
	}

	const tkzLabelSegMatch =
		/^\\tkzLabelSegment(?:\s*\[[^\]]*\])?\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*\{([^}]*)\}\s*;?$/.exec(
			remaining
		)
	if (tkzLabelSegMatch !== null) {
		const fromId = tkzLabelSegMatch[1]!.trim()
		const toId = tkzLabelSegMatch[2]!.trim()
		const label = stripOuterMathDelimiters(tkzLabelSegMatch[3]!)
		const seg = ctx.segments2D.find(
			(s) => (s.from === fromId && s.to === toId) || (s.from === toId && s.to === fromId)
		)
		if (seg !== undefined && label.length > 0) ctx.addSegment2DIfNew({ ...seg, label })
		return true
	}

	return /^\\tkz(?:DrawPoints|LabelPoints|LabelPoint)\b/.test(remaining)
}

const parseTopCoordinateStmt = (cleaned: string, lineNum: number, ctx: Tikz2DParseContext): void => {
	const optRes = consumeBracketOptions(cleaned, "\\coordinate".length)
	const idBlock = cleaned[optRes.nextPos] === "(" ? extractBalancedBlock(cleaned, optRes.nextPos, "(", ")") : null
	if (idBlock !== null) {
		const id = idBlock.content.trim()
		let pos = skipWhitespace(cleaned, idBlock.endIdx)
		if (cleaned.startsWith("at", pos)) {
			pos = skipWhitespace(cleaned, pos + 2)
			const atBlock = cleaned[pos] === "(" ? extractBalancedBlock(cleaned, pos, "(", ")") : null
			if (atBlock !== null) {
				ctx.sawTikzCoords = true
				const resolved = resolveTikzCoordInner(atBlock.content, false, null, ctx)
				if (resolved === null) {
					ctx.errors.push({ line: lineNum, message: "Invalid \\coordinate coordinates" })
					return
				}
				const labelInfo = parseTikzLabelOption(optRes.opts)
				materializeResolvedCoord(resolved, ctx, id, {
					label: labelInfo.label ?? "",
					...(labelInfo.labelPos !== undefined ? { labelPos: labelInfo.labelPos } : {}),
					showDot: false
				})
				return
			}
		}
	}
	ctx.errors.push({ line: lineNum, message: "Invalid \\coordinate coordinates" })
}

const parseTopPicStmt = (cleaned: string, lineNum: number, ctx: Tikz2DParseContext): void => {
	const optRes = consumeBracketOptions(cleaned, "\\pic".length)
	const bodyBlock =
		cleaned[optRes.nextPos] === "{" ? extractBalancedBlock(cleaned, optRes.nextPos, "{", "}") : null
	if (bodyBlock !== null) {
		const picMatch = /^(right\s+angle|angle)\s*=\s*(.+)$/i.exec(bodyBlock.content.trim())
		if (picMatch !== null) {
			const rawKind = picMatch[1]!.toLowerCase().replace(/\s+/g, " ")
			const pts = picMatch[2]!
				.split("--")
				.map((s) => s.trim())
				.filter((s) => s.length > 0)
			if (pts.length === 3) {
				const fromResolved = resolveTikzCoordInner(pts[0]!, false, null, ctx)
				const vertexResolved = resolveTikzCoordInner(pts[1]!, false, null, ctx)
				const toResolved = resolveTikzCoordInner(pts[2]!, false, null, ctx)
				if (fromResolved !== null && vertexResolved !== null && toResolved !== null) {
					ctx.sawTikzCoords = true
					const label = parseTikzPicLabel(optRes.opts)
					const { strokeColor } = parseTikzDrawOptions("path", optRes.opts)
					const kind: MathGeometryAngle["kind"] =
						rawKind === "right angle"
							? "right"
							: optRes.opts.toLowerCase().includes("double")
								? "double-arc"
								: "arc"
					ctx.angles2D.push({
						id: `ang_${ctx.angles2D.length + 1}`,
						vertexId: materializeResolvedCoord(vertexResolved, ctx),
						fromId: materializeResolvedCoord(fromResolved, ctx),
						toId: materializeResolvedCoord(toResolved, ctx),
						kind,
						...(label !== undefined ? { label } : {}),
						...(strokeColor !== undefined ? { strokeColor } : {})
					})
					return
				}
			}
		}
	}
	ctx.errors.push({ line: lineNum, message: `Invalid \\pic angle specification: ${cleaned}` })
}

const parseTopNodeStmt = (cleaned: string, lineNum: number, ctx: Tikz2DParseContext): void => {
	const optRes = consumeBracketOptions(cleaned, "\\node".length)
	let pos = optRes.nextPos
	let nodeName: string | undefined
	if (cleaned[pos] === "(") {
		const nameBlock = extractBalancedBlock(cleaned, pos, "(", ")")
		if (nameBlock !== null) {
			nodeName = nameBlock.content.trim()
			pos = skipWhitespace(cleaned, nameBlock.endIdx)
		}
	}
	if (cleaned.startsWith("at", pos)) {
		pos = skipWhitespace(cleaned, pos + 2)
		const atBlock = cleaned[pos] === "(" ? extractBalancedBlock(cleaned, pos, "(", ")") : null
		if (atBlock !== null) {
			pos = skipWhitespace(cleaned, atBlock.endIdx)
			const optLabel = parseTikzLabelOption(optRes.opts)
			const labelBlock = cleaned[pos] === "{" ? extractBalancedBlock(cleaned, pos, "{", "}") : null
			const bracedLabel = labelBlock !== null ? stripOuterMathDelimiters(labelBlock.content) : ""
			const rawLabel = bracedLabel.length > 0 ? bracedLabel : optLabel.label ?? ""
			const labelPos = parseTikzPosFromOptions(optRes.opts) ?? optLabel.labelPos
			const resolved = resolveTikzCoordInner(atBlock.content, false, null, ctx)
			if (resolved !== null) {
				ctx.sawTikzCoords = true
				const cleanLabel = formatSvgLatexLabel(rawLabel)
				const showNodeDot = hasCircleFillOption(optRes.opts)
				const targetId =
					resolved.kind === "point" ? resolved.id : nodeName ?? (cleanLabel || `N${ctx.anonCounter++}`)
				const existing = ctx.points2D.find((p) => p.id === targetId)
				if (resolved.kind === "point" && existing !== undefined) {
					updatePointAnnotation(ctx, targetId, {
						...(rawLabel.length > 0 ? { label: rawLabel } : {}),
						...(labelPos !== undefined ? { labelPos } : {}),
						...(showNodeDot ? { showDot: true } : {})
					})
				} else {
					materializeResolvedCoord(resolved, ctx, targetId, {
						label: rawLabel.length > 0 ? rawLabel : "",
						...(labelPos !== undefined ? { labelPos } : {}),
						showDot: showNodeDot
					})
				}
				return
			}
		}
	}
	ctx.errors.push({ line: lineNum, message: `Invalid \\node specification: ${cleaned}` })
}

const MAX_FOREACH_ITEMS = 128
const MAX_TOTAL_FOREACH_EXPANSIONS = 512

const expandForeachListItems = (
	rawList: string,
	macros: ReadonlyMap<string, number>
): Array<string> | null => {
	const tokens = splitTopLevelCsv(rawList)
	const expanded: Array<string> = []
	const pushVal = (v: number): boolean => {
		if (expanded.length >= MAX_FOREACH_ITEMS) return false
		expanded.push(Number(v.toFixed(6)).toString())
		return true
	}

	let idx = 0
	while (idx < tokens.length) {
		if (tokens[idx + 2] === "..." && idx + 3 < tokens.length) {
			const a = evaluateTikzScalarExpr(tokens[idx]!, macros)
			const b = evaluateTikzScalarExpr(tokens[idx + 1]!, macros)
			const z = evaluateTikzScalarExpr(tokens[idx + 3]!, macros)
			if (a === null || b === null || z === null || Math.abs(b - a) < 1e-9) return null
			const step = b - a
			for (let val = a; step > 0 ? val <= z + 1e-6 : val >= z - 1e-6; val += step) {
				if (!pushVal(val)) return null
			}
			idx += 4
			continue
		}
		if (tokens[idx + 1] === "..." && idx + 2 < tokens.length) {
			const a = evaluateTikzScalarExpr(tokens[idx]!, macros)
			const z = evaluateTikzScalarExpr(tokens[idx + 2]!, macros)
			if (a === null || z === null) return null
			const step = z >= a ? 1 : -1
			for (let val = a; step > 0 ? val <= z + 1e-6 : val >= z - 1e-6; val += step) {
				if (!pushVal(val)) return null
			}
			idx += 3
			continue
		}
		if (expanded.length >= MAX_FOREACH_ITEMS) return null
		expanded.push(tokens[idx]!)
		idx += 1
	}

	return expanded
}

export const expandForeachStatements = (
	cleaned: string,
	lineNum: number,
	macros: ReadonlyMap<string, number>,
	maxStatements = MAX_TOTAL_FOREACH_EXPANSIONS
): { readonly ok: true; readonly statements: ReadonlyArray<string> } | { readonly ok: false; readonly error: string } => {
	const optRes = consumeBracketOptions(cleaned, "\\foreach".length)
	const countMatch = /\bcount\s*=\s*\\([A-Za-z][A-Za-z0-9]*)/.exec(optRes.opts)
	const countVar = countMatch?.[1]

	const afterOpts = cleaned.slice(optRes.nextPos)
	const inMatch = /\bin\b/.exec(afterOpts)
	if (inMatch === null) {
		return { ok: false, error: `Invalid \\foreach syntax: ${cleaned}` }
	}
	const varsRaw = afterOpts.slice(0, inMatch.index).trim()
	const varNames = varsRaw
		.split("/")
		.map((part) => part.trim().replace(/^\\/, ""))
		.filter((name) => /^[A-Za-z][A-Za-z0-9]*$/.test(name))
	if (varNames.length === 0) {
		return { ok: false, error: `Invalid \\foreach loop variable: ${cleaned}` }
	}

	let pos = skipWhitespace(cleaned, optRes.nextPos + inMatch.index + inMatch[0].length)
	const listBlock = cleaned[pos] === "{" ? extractBalancedBlock(cleaned, pos, "{", "}") : null
	if (listBlock === null) {
		return { ok: false, error: `Invalid \\foreach list: ${cleaned}` }
	}
	pos = skipWhitespace(cleaned, listBlock.endIdx)

	let bodyRaw = ""
	if (cleaned[pos] === "{") {
		const bodyBlock = extractBalancedBlock(cleaned, pos, "{", "}")
		if (bodyBlock === null) {
			return { ok: false, error: `Unclosed \\foreach body: ${cleaned}` }
		}
		bodyRaw = bodyBlock.content.trim()
	} else {
		bodyRaw = cleaned.slice(pos).trim()
	}
	if (bodyRaw.length === 0) {
		return { ok: false, error: `Empty \\foreach body: ${cleaned}` }
	}

	const expandedItems = expandForeachListItems(listBlock.content, macros)
	if (expandedItems === null) {
		return { ok: false, error: `Invalid \\foreach range (line ${lineNum}): ${cleaned}` }
	}

	const allVarNames = countVar !== undefined ? [...varNames, countVar] : varNames
	const varPattern = new RegExp(`\\\\(${allVarNames.join("|")})(?![A-Za-z0-9])`, "g")
	const statements: Array<string> = []
	let totalSubstitutedChars = 0

	for (let itemIdx = 0; itemIdx < expandedItems.length; itemIdx += 1) {
		const rawItem = expandedItems[itemIdx]!
		const tupleParts = varNames.length > 1 ? splitTopLevelByChar(rawItem, "/") : [rawItem]
		const replacements = new Map<string, string>()
		for (let vIdx = 0; vIdx < varNames.length; vIdx += 1) {
			const val = (tupleParts[vIdx] ?? tupleParts[tupleParts.length - 1] ?? "").trim()
			replacements.set(varNames[vIdx]!, val)
		}
		if (countVar !== undefined) {
			replacements.set(countVar, String(itemIdx + 1))
		}

		// Estimate substituted length before materializing exponential nested expansions.
		let estimatedLen = bodyRaw.length
		for (const match of bodyRaw.matchAll(varPattern)) {
			const name = match[1]
			const replacement = name !== undefined ? replacements.get(name) : undefined
			if (replacement !== undefined) {
				estimatedLen += replacement.length - match[0].length
			}
			if (totalSubstitutedChars + estimatedLen > MAX_TIKZ_INPUT_CHARS) {
				return {
					ok: false,
					error: `\\foreach expansion size limit exceeded (line ${lineNum})`
				}
			}
		}

		const substituted = bodyRaw.replace(
			varPattern,
			(full, name: string) => replacements.get(name) ?? full
		)
		totalSubstitutedChars += substituted.length
		if (totalSubstitutedChars > MAX_TIKZ_INPUT_CHARS) {
			return {
				ok: false,
				error: `\\foreach expansion size limit exceeded (line ${lineNum})`
			}
		}
		for (const stmt of splitGeometryInputStatements(substituted.split(/\r?\n/))) {
			statements.push(stmt.cleaned)
			if (statements.length > maxStatements) {
				return {
					ok: false,
					error: `\\foreach total expansion limit exceeded (line ${lineNum})`
				}
			}
		}
	}
	return { ok: true, statements }
}

const expandAndParseForeach = (
	cleaned: string,
	lineNum: number,
	ctx: Tikz2DParseContext,
	depth: number
): void => {
	if (depth > 4) {
		ctx.errors.push({ line: lineNum, message: "Nested \\foreach depth limit exceeded" })
		return
	}
	const remainingBudget = ctx.foreachRemaining ?? MAX_TOTAL_FOREACH_EXPANSIONS
	if (remainingBudget <= 0) {
		ctx.errors.push({ line: lineNum, message: "\\foreach total expansion limit exceeded" })
		return
	}
	const expanded = expandForeachStatements(cleaned, lineNum, ctx.macros, remainingBudget)
	if (!expanded.ok) {
		ctx.errors.push({ line: lineNum, message: expanded.error })
		return
	}
	ctx.foreachRemaining = remainingBudget - expanded.statements.length
	for (const stmtCleaned of expanded.statements) {
		parseTikzStatement(stmtCleaned, lineNum, ctx, depth + 1)
	}
}

/** Parses one TikZ or tkz-euclide statement into the active 2D builder context. */
export function parseTikzStatement(
	cleaned: string,
	lineNum: number,
	ctx: Tikz2DParseContext,
	depth = 0
): void {
	if (isTikzBoilerplateStatement(cleaned)) return

	if (/^\\foreach(?:\s|\[|\\)/.test(cleaned)) {
		expandAndParseForeach(cleaned, lineNum, ctx, depth)
		return
	}

	const macroHeadMatch =
		/^\\(?:pgfmathsetmacro|def)\s*(?:\{\\([A-Za-z][A-Za-z0-9]*)\}|\\([A-Za-z][A-Za-z0-9]*))\s*/.exec(
			cleaned
		)
	if (macroHeadMatch !== null) {
		const macroName = (macroHeadMatch[1] ?? macroHeadMatch[2])!
		const exprBlock = extractBalancedBlock(cleaned, macroHeadMatch[0].length, "{", "}")
		const val = exprBlock !== null ? evaluateTikzScalarExpr(exprBlock.content, ctx.macros) : null
		if (val === null) {
			ctx.errors.push({ line: lineNum, message: `Invalid macro expression for \\${macroName}` })
			return
		}
		ctx.macros.set(macroName, val)
		return
	}

	if (/^\\coordinate(?:\s|\[|\()/.test(cleaned)) {
		parseTopCoordinateStmt(cleaned, lineNum, ctx)
		return
	}

	if (/^\\pic(?:\s|\[|\{)/.test(cleaned)) {
		parseTopPicStmt(cleaned, lineNum, ctx)
		return
	}

	const drawCmdMatch = /^\\(filldraw|draw|fill|path)(?=\s|\[|\()/.exec(cleaned)
	if (drawCmdMatch !== null) {
		ctx.sawTikzCoords = true
		const cmdKind = drawCmdMatch[1] as "draw" | "fill" | "filldraw" | "path"
		const optRes = consumeBracketOptions(cleaned, drawCmdMatch[0].length)
		parseDrawPath(cmdKind, optRes.opts, cleaned.slice(optRes.nextPos).trim(), lineNum, ctx)
		return
	}

	if (/^\\node(?:\s|\[|\(|\{)/.test(cleaned)) {
		parseTopNodeStmt(cleaned, lineNum, ctx)
		return
	}

	if (parseTkzStatement(cleaned, lineNum, ctx)) return

	ctx.errors.push({ line: lineNum, message: `Unsupported TikZ/tkz command: ${cleaned}` })
}

export function finalizeParsedGeometry2DSpec(input: {
	readonly baseSpec: MathGeometryBlockSpec
	readonly sawTikzCoords: boolean
	readonly showGrid?: boolean | undefined
	readonly gridBounds?: Tikz2DGridBounds | undefined
}): MathGeometryBlockSpec {
	const initialSolved = solveMathGeometry2DPoints(input.baseSpec)
	let spec2D: MathGeometryBlockSpec = {
		...input.baseSpec,
		points: input.baseSpec.points.map((pt) => {
			const pos = initialSolved.get(pt.id)
			return pos !== undefined ? { ...pt, x: pos.x, y: pos.y } : pt
		}),
		...(input.showGrid === true ? { showGrid: true } : {})
	}

	let coordinateGrid2D: MathGeometryCoordinateGrid | undefined = input.baseSpec.coordinateGrid

	if (input.sawTikzCoords && spec2D.points.length > 0) {
		let minX = Number.POSITIVE_INFINITY
		let maxX = Number.NEGATIVE_INFINITY
		let minY = Number.POSITIVE_INFINITY
		let maxY = Number.NEGATIVE_INFINITY

		for (const pt of spec2D.points) {
			if (pt.x < minX) minX = pt.x
			if (pt.x > maxX) maxX = pt.x
			if (pt.y < minY) minY = pt.y
			if (pt.y > maxY) maxY = pt.y
		}
		if (input.gridBounds !== undefined) {
			minX = Math.min(minX, input.gridBounds.minX)
			maxX = Math.max(maxX, input.gridBounds.maxX)
			minY = Math.min(minY, input.gridBounds.minY)
			maxY = Math.max(maxY, input.gridBounds.maxY)
		}
		const ptById = new Map(spec2D.points.map((p) => [p.id, p]))
		for (const c of spec2D.circles ?? []) {
			const center = ptById.get(c.centerId)
			let resolvedRadius = c.radius
			if (resolvedRadius === undefined && c.throughPointId !== undefined && center !== undefined) {
				const throughPt = ptById.get(c.throughPointId)
				if (throughPt !== undefined) {
					resolvedRadius = Math.hypot(throughPt.x - center.x, throughPt.y - center.y)
				}
			}
			if (center !== undefined && resolvedRadius !== undefined && resolvedRadius > 0) {
				const cBounds = expandCircleOrArcBounds(
					center.x,
					center.y,
					resolvedRadius,
					c.startAngleDeg,
					c.endAngleDeg,
					false
				)
				minX = Math.min(minX, cBounds.minX)
				maxX = Math.max(maxX, cBounds.maxX)
				minY = Math.min(minY, cBounds.minY)
				maxY = Math.max(maxY, cBounds.maxY)
			}
		}

		const spanX = maxX - minX
		const spanY = maxY - minY
		const rawCx = minX + spanX / 2
		const rawCy = minY + spanY / 2
		const canvasCx = 200
		const canvasCy = 140
		if (
			!Number.isFinite(spanX) ||
			!Number.isFinite(spanY) ||
			!Number.isFinite(rawCx) ||
			!Number.isFinite(rawCy)
		) {
			return {
				...spec2D,
				points: spec2D.points.map((pt) => ({
					...pt,
					x: canvasCx,
					y: canvasCy
				})),
				...(spec2D.circles !== undefined
					? {
							circles: spec2D.circles.map((c) =>
								c.radius !== undefined ? { ...c, radius: 40 } : c
							)
						}
					: {})
			}
		}
		const targetW = 320
		const targetH = 210
		const scale =
			spanX > 1e-6 && spanY > 1e-6
				? Math.min(targetW / spanX, targetH / spanY)
				: spanX > 1e-6
					? targetW / spanX
					: spanY > 1e-6
						? targetH / spanY
						: 1

		spec2D = {
			...spec2D,
			points: spec2D.points.map((pt) => ({
				...pt,
				x: round1(canvasCx + (pt.x - rawCx) * scale),
				y: round1(canvasCy - (pt.y - rawCy) * scale)
			})),
			...(spec2D.circles !== undefined
				? {
						circles: spec2D.circles.map((c) =>
							c.radius !== undefined ? { ...c, radius: round1(c.radius * scale) } : c
						)
					}
				: {})
		}

		if (input.gridBounds !== undefined) {
			const gb = input.gridBounds
			coordinateGrid2D = {
				minX: round1(canvasCx + (gb.minX - rawCx) * scale),
				maxX: round1(canvasCx + (gb.maxX - rawCx) * scale),
				minY: round1(canvasCy - (gb.maxY - rawCy) * scale),
				maxY: round1(canvasCy - (gb.minY - rawCy) * scale),
				stepX: Math.max(4, round1(gb.step * scale)),
				stepY: Math.max(4, round1(gb.step * scale)),
				originX: round1(canvasCx + (0 - rawCx) * scale),
				originY: round1(canvasCy - (0 - rawCy) * scale)
			}
		}
	}

	const finalSolved = solveMathGeometry2DPoints(spec2D)
	return {
		...spec2D,
		points: spec2D.points.map((pt) => {
			const pos = finalSolved.get(pt.id)
			return pos !== undefined ? { ...pt, x: round1(pos.x), y: round1(pos.y) } : pt
		}),
		...(coordinateGrid2D !== undefined ? { coordinateGrid: coordinateGrid2D } : {})
	}
}

export function parseTikz2D(raw: string):
	| { readonly ok: true; readonly spec: MathGeometryBlockSpec }
	| {
			readonly ok: false
			readonly error: string
			readonly errors: ReadonlyArray<TikzParserError>
	  } {
	if (raw.length > MAX_TIKZ_INPUT_CHARS) {
		const sizeErr: ReadonlyArray<TikzParserError> = [
			{ line: 1, message: "Diagram source exceeds maximum length" }
		]
		return {
			ok: false,
			errors: sizeErr,
			error: "Line 1: Diagram source exceeds maximum length"
		}
	}
	const points2D: Array<MathGeometryPoint> = []
	const segments2D: Array<MathGeometrySegment> = []
	const polygons2D: Array<MathGeometryPolygon> = []
	const circles2D: Array<MathGeometryCircle> = []
	const angles2D: Array<MathGeometryAngle> = []
	const errors: Array<TikzParserError> = []
	const seenSegIds = new Set<string>()

	const ctx: Tikz2DParseContext = {
		points2D,
		segments2D,
		polygons2D,
		circles2D,
		angles2D,
		errors,
		macros: new Map(),
		pendingTkzConstraint: null,
		sawTikzCoords: false,
		anonCounter: 0,
		foreachRemaining: MAX_TOTAL_FOREACH_EXPANSIONS,
		upsertPoint2D: (pt) => {
			const existingIdx = points2D.findIndex((p) => p.id === pt.id)
			if (existingIdx >= 0) points2D[existingIdx] = pt
			else points2D.push(pt)
		},
		nextSegId: (from, to) => {
			const base = `s_${from}_${to}`
			if (!seenSegIds.has(base)) {
				seenSegIds.add(base)
				return base
			}
			let idx = 2
			while (seenSegIds.has(`${base}_${idx}`)) idx += 1
			const id = `${base}_${idx}`
			seenSegIds.add(id)
			return id
		},
		addSegment2DIfNew: (seg) => {
			seenSegIds.add(seg.id)
			const idx = segments2D.findIndex((s) => s.id === seg.id)
			if (idx >= 0) segments2D[idx] = seg
			else segments2D.push(seg)
		}
	}

	const statements = splitGeometryInputStatements(raw.split(/\r?\n/))
	for (const { lineNum, cleaned } of statements) {
		parseTikzStatement(cleaned, lineNum, ctx)
	}

	if (errors.length > 0) {
		return {
			ok: false,
			errors,
			error: errors.map((e) => `Line ${e.line}: ${e.message}`).join("; ")
		}
	}
	if (points2D.length === 0 && circles2D.length === 0) {
		const fallbackErr: ReadonlyArray<TikzParserError> = [
			{ line: 1, message: "No 2D points or circles defined" }
		]
		return {
			ok: false,
			errors: fallbackErr,
			error: "Line 1: No 2D points or circles defined"
		}
	}

	const baseSpec: MathGeometryBlockSpec = {
		_tag: "math-geometry",
		preset: "custom",
		points: points2D,
		segments: segments2D,
		...(polygons2D.length > 0 ? { polygons: polygons2D } : {}),
		...(circles2D.length > 0 ? { circles: circles2D } : {}),
		...(angles2D.length > 0 ? { angles: angles2D } : {})
	}

	return {
		ok: true,
		spec: finalizeParsedGeometry2DSpec({
			baseSpec,
			sawTikzCoords: ctx.sawTikzCoords,
			showGrid: ctx.showGrid,
			gridBounds: ctx.gridBounds
		})
	}
}
