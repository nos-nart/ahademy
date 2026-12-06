import { formatSvgLatexLabel } from "./geometry-2d-projector"
import {
	consumeBracketOptions,
	evaluateTikzScalarExpr,
	extractBalancedBlock,
	parseTikzPosFromOptions,
	round1,
	skipWhitespace,
	splitGeometryInputStatements,
	splitTopLevelByChar,
	splitTopLevelCsv,
	stripOuterMathDelimiters
} from "./geometry-tikz-lexer"
import { expandForeachStatements } from "./geometry-tikz-parser"
import type { PhysicsDiagramBlockSpec } from "./stem-blocks"

type CircuitDipoleKind = NonNullable<
	PhysicsDiagramBlockSpec["circuitDipoles"]
>[number]["kind"]
type CircuitNodeKind = NonNullable<PhysicsDiagramBlockSpec["circuitNodes"]>[number]["kind"]

interface RawDipole {
	readonly id: string
	readonly kind: CircuitDipoleKind
	readonly fromX: number
	readonly fromY: number
	readonly toX: number
	readonly toY: number
	readonly label?: string | undefined
	readonly currentLabel?: string | undefined
	readonly voltageLabel?: string | undefined
	readonly invert?: boolean | undefined
	readonly style?: "european" | "american" | undefined
	readonly startPole?: "solid" | "open" | undefined
	readonly endPole?: "solid" | "open" | undefined
}

interface RawNode {
	readonly id: string
	readonly kind: CircuitNodeKind
	readonly x: number
	readonly y: number
	readonly label?: string | undefined
	readonly labelPos?: string | undefined
}

interface ParsedToSpec {
	readonly kind: CircuitDipoleKind
	readonly label?: string | undefined
	readonly currentLabel?: string | undefined
	readonly voltageLabel?: string | undefined
	readonly invert?: boolean | undefined
	readonly style?: "european" | "american" | undefined
	readonly startPole?: "solid" | "open" | undefined
	readonly endPole?: "solid" | "open" | undefined
}

const CIRCUIT_TO_COMPONENT_PATTERN =
	/\\draw\b[^;]*\bto\s*\[\s*(?:american\s+|european\s+)?(?:R|vR|pR|C|eC|vC|L|V|sV|I|D|Do|D\*|leD|led|nos|cspst|short|ammeter|voltmeter|rmeter|battery1?|battery2|lamp|bulb|fuse|resistor|capacitor|inductor|voltage\s+source|sinusoidal\s+voltage\s+source|opening\s+switch|closing\s+switch|closed\s+switch|variable\s+resistor)/i

/** Detects whether raw text is a CircuiTikZ / electrical circuit diagram snippet. */
export function isCircuitikzCode(raw: string): boolean {
	const trimmed = raw.trim()
	if (trimmed.length === 0 || trimmed.startsWith("{")) return false
	return (
		trimmed.includes("\\begin{circuitikz}") ||
		trimmed.includes("\\ctikzset") ||
		/\\usepackage(?:\[[^\]]*\])?\{circuitikz\}/.test(trimmed) ||
		CIRCUIT_TO_COMPONENT_PATTERN.test(trimmed)
	)
}

const resolveCircuitStyle = (raw: string): "european" | "american" => {
	const americanMatch =
		/\\(?:usepackage|begin\{circuitikz\}|ctikzset)\s*(?:\[[^\]]*\bamerican\b[^\]]*\]|\{[^}]*\bamerican\b[^}]*\})/i.test(
			raw
		)
	if (americanMatch) return "american"
	return "european"
}

const mapComponentTokenToKind = (
	rawToken: string,
	rmeterText: string | undefined
): { readonly kind: CircuitDipoleKind; readonly style?: "european" | "american" | undefined } | null => {
	const cleaned = rawToken.trim()
	const lower = cleaned.toLowerCase().replace(/\s+/g, " ")
	const style = lower.includes("american")
		? ("american" as const)
		: lower.includes("european")
			? ("european" as const)
			: undefined

	if (cleaned === "R" || lower === "resistor" || lower === "european resistor" || lower === "american resistor") {
		return { kind: "resistor", ...(style !== undefined ? { style } : {}) }
	}
	if (cleaned === "vR" || cleaned === "pR" || lower === "variable resistor" || lower === "potentiometer") {
		return { kind: "variable_resistor", ...(style !== undefined ? { style } : {}) }
	}
	if (cleaned === "C" || cleaned === "eC" || cleaned === "vC" || lower === "capacitor") {
		return { kind: "capacitor" }
	}
	if (cleaned === "L" || lower === "inductor" || lower === "american inductor" || lower === "european inductor") {
		return { kind: "inductor", ...(style !== undefined ? { style } : {}) }
	}
	if (lower === "battery" || lower === "battery1" || lower === "battery2") {
		return { kind: "battery" }
	}
	if (cleaned === "V" || lower === "vsource" || lower === "voltage source") {
		return { kind: "voltage_source" }
	}
	if (
		cleaned === "sV" ||
		lower === "vsourcesin" ||
		lower === "sinusoidal voltage source" ||
		lower === "ac source"
	) {
		return { kind: "ac_source" }
	}
	if (cleaned === "I" || lower === "isource" || lower === "current source") {
		return { kind: "current_source" }
	}
	if (lower === "ammeter") return { kind: "ammeter" }
	if (lower === "voltmeter") return { kind: "voltmeter" }
	if (lower === "rmeter") {
		const letter = (rmeterText ?? "A").trim().toUpperCase()
		return { kind: letter.startsWith("V") ? "voltmeter" : "ammeter" }
	}
	if (lower === "nos" || lower === "cspst" || lower === "opening switch" || lower === "switch") {
		return { kind: "switch_open" }
	}
	if (lower === "closing switch" || lower === "closed switch") {
		return { kind: "switch_closed" }
	}
	if (lower === "lamp" || lower === "bulb") {
		return { kind: "lamp" }
	}
	if (cleaned === "D" || lower === "diode" || cleaned === "Do" || cleaned === "D*") {
		return { kind: "diode" }
	}
	if (lower === "led") {
		return { kind: "led" }
	}
	if (lower === "fuse") {
		return { kind: "fuse" }
	}
	if (lower === "short" || lower === "open") {
		return { kind: "wire" }
	}
	return null
}

const cleanCircuitLabelText = (raw: string): string | undefined => {
	let s = raw.trim()
	if (s.startsWith("{") && s.endsWith("}")) {
		s = s.slice(1, -1).trim()
	}
	s = stripOuterMathDelimiters(s)
	const formatted = formatSvgLatexLabel(s)
	return formatted.length > 0 ? formatted : undefined
}

const parseCircuitToOptions = (opts: string): ParsedToSpec => {
	const tokens = splitTopLevelCsv(opts)
	let kind: CircuitDipoleKind = "wire"
	let kindExplicit = false
	let style: "european" | "american" | undefined
	let label: string | undefined
	let currentLabel: string | undefined
	let voltageLabel: string | undefined
	let rmeterText: string | undefined
	let invert = false
	let startPole: "solid" | "open" | undefined
	let endPole: "solid" | "open" | undefined

	for (const tok of tokens) {
		const trimmed = tok.trim()
		const eqIdx = trimmed.indexOf("=")
		if (eqIdx > 0) {
			const rawKey = trimmed.slice(0, eqIdx).trim()
			const val = trimmed.slice(eqIdx + 1).trim()
			if (/^l[_^2]?$|^a$/i.test(rawKey)) {
				label = cleanCircuitLabelText(val) ?? label
			} else if (/^i[<>_^]*$|^f[<>_^]*$/i.test(rawKey)) {
				currentLabel = cleanCircuitLabelText(val) ?? currentLabel
			} else if (/^v[_^]?$/i.test(rawKey)) {
				voltageLabel = cleanCircuitLabelText(val) ?? voltageLabel
			} else if (rawKey.toLowerCase() === "t") {
				rmeterText = cleanCircuitLabelText(val) ?? rmeterText
			} else if (
				!kindExplicit &&
				(rawKey.toLowerCase() === "short" ||
					rawKey === "R" ||
					rawKey === "C" ||
					rawKey === "L" ||
					rawKey === "V" ||
					rawKey === "I")
			) {
				const mapped = mapComponentTokenToKind(rawKey, rmeterText)
				if (mapped !== null) {
					kind = mapped.kind
					style = mapped.style ?? style
					kindExplicit = true
				}
			}
			continue
		}

		const lower = trimmed.toLowerCase()
		if (lower === "invert" || lower === "mirror") {
			invert = true
			continue
		}
		if (/^[*o]-[*o]$/.test(lower) || /^[*o]-$/.test(lower) || /^-[*o]$/.test(lower)) {
			if (lower.startsWith("*")) startPole = "solid"
			else if (lower.startsWith("o")) startPole = "open"
			if (lower.endsWith("*")) endPole = "solid"
			else if (lower.endsWith("o")) endPole = "open"
			continue
		}

		const mapped = mapComponentTokenToKind(trimmed, rmeterText)
		if (mapped !== null) {
			kind = mapped.kind
			style = mapped.style ?? style
			kindExplicit = true
		}
	}

	if (rmeterText !== undefined && (kind === "ammeter" || kind === "voltmeter")) {
		kind = rmeterText.trim().toUpperCase().startsWith("V") ? "voltmeter" : "ammeter"
	}

	return {
		kind,
		...(label !== undefined ? { label } : {}),
		...(currentLabel !== undefined ? { currentLabel } : {}),
		...(voltageLabel !== undefined ? { voltageLabel } : {}),
		...(invert ? { invert } : {}),
		...(style !== undefined ? { style } : {}),
		...(startPole !== undefined ? { startPole } : {}),
		...(endPole !== undefined ? { endPole } : {})
	}
}

interface CircuitParseContext {
	readonly coords: Map<string, { readonly x: number; readonly y: number }>
	readonly macros: Map<string, number>
	readonly dipoles: Array<RawDipole>
	readonly nodes: Array<RawNode>
	readonly errors: Array<string>
}

const resolveCircuitCoord = (
	rawInner: string,
	isRelative: boolean,
	lastPos: { readonly x: number; readonly y: number } | null,
	ctx: CircuitParseContext
): { readonly x: number; readonly y: number } | null => {
	const trimmed = rawInner.trim()
	if (trimmed.length === 0) return null

	const colonParts = splitTopLevelByChar(trimmed, ":")
	if (colonParts.length === 2) {
		const deg = evaluateTikzScalarExpr(colonParts[0]!, ctx.macros)
		const r = evaluateTikzScalarExpr(colonParts[1]!, ctx.macros)
		if (deg !== null && r !== null) {
			const rad = (deg * Math.PI) / 180
			const pt = { x: r * Math.cos(rad), y: r * Math.sin(rad) }
			return isRelative && lastPos !== null
				? { x: lastPos.x + pt.x, y: lastPos.y + pt.y }
				: pt
		}
		return null
	}

	const commaParts = splitTopLevelByChar(trimmed, ",")
	if (commaParts.length >= 2) {
		const x = evaluateTikzScalarExpr(commaParts[0]!, ctx.macros)
		const y = evaluateTikzScalarExpr(commaParts[1]!, ctx.macros)
		if (x !== null && y !== null) {
			return isRelative && lastPos !== null ? { x: lastPos.x + x, y: lastPos.y + y } : { x, y }
		}
		return null
	}

	return ctx.coords.get(trimmed) ?? null
}

const pushNodeFromOpts = (
	opts: string,
	labelRaw: string,
	atPos: { readonly x: number; readonly y: number },
	ctx: CircuitParseContext
): void => {
	const lower = opts.toLowerCase()
	const label = cleanCircuitLabelText(labelRaw)
	const posDir = parseTikzPosFromOptions(opts)

	if (/\bground\b|\btlground\b|\brground\b/.test(lower)) {
		ctx.nodes.push({
			id: `n_${ctx.nodes.length + 1}`,
			kind: "ground",
			x: atPos.x,
			y: atPos.y,
			...(label !== undefined ? { label } : {})
		})
		return
	}
	if (/\bvcc\b/.test(lower)) {
		ctx.nodes.push({
			id: `n_${ctx.nodes.length + 1}`,
			kind: "vcc",
			x: atPos.x,
			y: atPos.y,
			...(label !== undefined ? { label } : {})
		})
		return
	}
	if (/\bcirc\b/.test(lower)) {
		ctx.nodes.push({
			id: `n_${ctx.nodes.length + 1}`,
			kind: "junction",
			x: atPos.x,
			y: atPos.y,
			...(label !== undefined ? { label } : {}),
			...(posDir !== undefined ? { labelPos: posDir } : {})
		})
		return
	}
	if (/\bocirc\b/.test(lower)) {
		ctx.nodes.push({
			id: `n_${ctx.nodes.length + 1}`,
			kind: "open_terminal",
			x: atPos.x,
			y: atPos.y,
			...(label !== undefined ? { label } : {}),
			...(posDir !== undefined ? { labelPos: posDir } : {})
		})
		return
	}
	if (label !== undefined) {
		ctx.nodes.push({
			id: `n_${ctx.nodes.length + 1}`,
			kind: "label",
			x: atPos.x,
			y: atPos.y,
			label,
			...(posDir !== undefined ? { labelPos: posDir } : {})
		})
	}
}

const parseCircuitDrawPath = (body: string, ctx: CircuitParseContext): void => {
	let pos = 0
	let lastPos: { readonly x: number; readonly y: number } | null = null
	let subpathStartPos: { readonly x: number; readonly y: number } | null = null
	let connector: { readonly mode: "line" | "hv" | "vh" | "to"; readonly toSpec?: ParsedToSpec } | null = null

	const emitConnection = (
		from: { readonly x: number; readonly y: number },
		to: { readonly x: number; readonly y: number },
		activeConn: NonNullable<typeof connector>
	): void => {
		if (activeConn.mode === "hv") {
			const corner = { x: to.x, y: from.y }
			ctx.dipoles.push({
				id: `d_${ctx.dipoles.length + 1}`,
				kind: "wire",
				fromX: from.x,
				fromY: from.y,
				toX: corner.x,
				toY: corner.y
			})
			ctx.dipoles.push({
				id: `d_${ctx.dipoles.length + 1}`,
				kind: "wire",
				fromX: corner.x,
				fromY: corner.y,
				toX: to.x,
				toY: to.y
			})
			return
		}
		if (activeConn.mode === "vh") {
			const corner = { x: from.x, y: to.y }
			ctx.dipoles.push({
				id: `d_${ctx.dipoles.length + 1}`,
				kind: "wire",
				fromX: from.x,
				fromY: from.y,
				toX: corner.x,
				toY: corner.y
			})
			ctx.dipoles.push({
				id: `d_${ctx.dipoles.length + 1}`,
				kind: "wire",
				fromX: corner.x,
				fromY: corner.y,
				toX: to.x,
				toY: to.y
			})
			return
		}
		const spec = activeConn.toSpec
		ctx.dipoles.push({
			id: `d_${ctx.dipoles.length + 1}`,
			kind: spec?.kind ?? "wire",
			fromX: from.x,
			fromY: from.y,
			toX: to.x,
			toY: to.y,
			...(spec?.label !== undefined ? { label: spec.label } : {}),
			...(spec?.currentLabel !== undefined ? { currentLabel: spec.currentLabel } : {}),
			...(spec?.voltageLabel !== undefined ? { voltageLabel: spec.voltageLabel } : {}),
			...(spec?.invert ? { invert: true } : {}),
			...(spec?.style !== undefined ? { style: spec.style } : {}),
			...(spec?.startPole !== undefined ? { startPole: spec.startPole } : {}),
			...(spec?.endPole !== undefined ? { endPole: spec.endPole } : {})
		})
	}

	while (pos < body.length) {
		pos = skipWhitespace(body, pos)
		if (pos >= body.length || body[pos] === ";") break

		if (body.startsWith("--", pos)) {
			connector = { mode: "line" }
			pos += 2
			continue
		}
		if (body.startsWith("-|", pos)) {
			connector = { mode: "hv" }
			pos += 2
			continue
		}
		if (body.startsWith("|-", pos)) {
			connector = { mode: "vh" }
			pos += 2
			continue
		}
		if (body.startsWith("to", pos) && !/[A-Za-z0-9_]/.test(body[pos + 2] ?? "")) {
			const optRes = consumeBracketOptions(body, pos + 2)
			connector = { mode: "to", toSpec: parseCircuitToOptions(optRes.opts) }
			pos = optRes.nextPos
			continue
		}
		if (body.startsWith("cycle", pos) && !/[A-Za-z0-9_]/.test(body[pos + 5] ?? "")) {
			if (lastPos !== null && subpathStartPos !== null) {
				emitConnection(lastPos, subpathStartPos, connector ?? { mode: "line" })
			}
			connector = null
			subpathStartPos = null
			pos += 5
			continue
		}
		if (body.startsWith("node", pos) && !/[A-Za-z0-9_]/.test(body[pos + 4] ?? "")) {
			const optRes = consumeBracketOptions(body, pos + 4)
			pos = optRes.nextPos
			if (body[pos] === "(") {
				const nameBlk = extractBalancedBlock(body, pos, "(", ")")
				if (nameBlk !== null) {
					pos = skipWhitespace(body, nameBlk.endIdx)
				}
			}
			let nodePosTarget = lastPos
			if (body.startsWith("at", pos) && !/[A-Za-z0-9_]/.test(body[pos + 2] ?? "")) {
				pos = skipWhitespace(body, pos + 2)
				if (body[pos] === "(") {
					const atBlk = extractBalancedBlock(body, pos, "(", ")")
					if (atBlk !== null) {
						nodePosTarget = resolveCircuitCoord(atBlk.content, false, lastPos, ctx) ?? nodePosTarget
						pos = skipWhitespace(body, atBlk.endIdx)
					}
				}
			}
			let labelRaw = ""
			if (body[pos] === "{") {
				const lblBlk = extractBalancedBlock(body, pos, "{", "}")
				if (lblBlk !== null) {
					labelRaw = lblBlk.content
					pos = lblBlk.endIdx
				}
			}
			if (nodePosTarget !== null) {
				pushNodeFromOpts(optRes.opts, labelRaw, nodePosTarget, ctx)
			}
			continue
		}
		if (body.startsWith("coordinate", pos) && !/[A-Za-z0-9_]/.test(body[pos + 10] ?? "")) {
			const optRes = consumeBracketOptions(body, pos + 10)
			pos = optRes.nextPos
			if (body[pos] === "(") {
				const idBlk = extractBalancedBlock(body, pos, "(", ")")
				if (idBlk !== null) {
					pos = idBlk.endIdx
					if (lastPos !== null) {
						ctx.coords.set(idBlk.content.trim(), lastPos)
					}
					continue
				}
			}
		}

		const isRelDouble = body.startsWith("++(", pos)
		const isRelSingle = !isRelDouble && body.startsWith("+(", pos)
		if (isRelDouble || isRelSingle || body[pos] === "(") {
			const openIdx = isRelDouble ? pos + 2 : isRelSingle ? pos + 1 : pos
			const coordBlock = extractBalancedBlock(body, openIdx, "(", ")")
			if (coordBlock === null) {
				pos += 1
				continue
			}
			pos = coordBlock.endIdx
			const resolved = resolveCircuitCoord(
				coordBlock.content,
				isRelDouble || isRelSingle,
				lastPos,
				ctx
			)
			if (resolved === null) {
				ctx.errors.push(`Unknown or invalid circuit coordinate (${coordBlock.content})`)
				return
			}
			if (connector !== null && lastPos !== null) {
				emitConnection(lastPos, resolved, connector)
			} else if (subpathStartPos === null) {
				subpathStartPos = resolved
			}
			if (!isRelSingle) {
				lastPos = resolved
				if (subpathStartPos === null) subpathStartPos = resolved
			}
			connector = null
			continue
		}

		pos += 1
	}
}

const parseCircuitStatement = (
	cleaned: string,
	lineNum: number,
	ctx: CircuitParseContext,
	depth = 0
): void => {
	if (/^\\foreach(?:\s|\[|\\)/.test(cleaned)) {
		if (depth > 4) {
			ctx.errors.push(`Line ${lineNum}: Nested \\foreach depth limit exceeded`)
			return
		}
		const expanded = expandForeachStatements(cleaned, lineNum, ctx.macros)
		if (!expanded.ok) {
			ctx.errors.push(expanded.error)
			return
		}
		for (const stmt of expanded.statements) {
			parseCircuitStatement(stmt, lineNum, ctx, depth + 1)
		}
		return
	}

	const macroMatch =
		/^\\(?:pgfmathsetmacro|def)\s*(?:\{\\([A-Za-z][A-Za-z0-9]*)\}|\\([A-Za-z][A-Za-z0-9]*))\s*/.exec(
			cleaned
		)
	if (macroMatch !== null) {
		const name = (macroMatch[1] ?? macroMatch[2])!
		const exprBlk = extractBalancedBlock(cleaned, macroMatch[0].length, "{", "}")
		const val = exprBlk !== null ? evaluateTikzScalarExpr(exprBlk.content, ctx.macros) : null
		if (val !== null) ctx.macros.set(name, val)
		return
	}

	if (/^\\coordinate(?:\s|\[|\()/.test(cleaned)) {
		const optRes = consumeBracketOptions(cleaned, "\\coordinate".length)
		const idBlk = cleaned[optRes.nextPos] === "(" ? extractBalancedBlock(cleaned, optRes.nextPos, "(", ")") : null
		if (idBlk !== null) {
			let pos = skipWhitespace(cleaned, idBlk.endIdx)
			if (cleaned.startsWith("at", pos)) {
				pos = skipWhitespace(cleaned, pos + 2)
				const atBlk = cleaned[pos] === "(" ? extractBalancedBlock(cleaned, pos, "(", ")") : null
				if (atBlk !== null) {
					const coord = resolveCircuitCoord(atBlk.content, false, null, ctx)
					if (coord !== null) {
						ctx.coords.set(idBlk.content.trim(), coord)
						return
					}
				}
			}
		}
		ctx.errors.push(`Line ${lineNum}: Invalid \\coordinate in circuitikz`)
		return
	}

	if (/^\\node(?:\s|\[|\(|\{)/.test(cleaned)) {
		const optRes = consumeBracketOptions(cleaned, "\\node".length)
		let pos = optRes.nextPos
		let nodeName: string | undefined
		if (cleaned[pos] === "(") {
			const nameBlk = extractBalancedBlock(cleaned, pos, "(", ")")
			if (nameBlk !== null) {
				nodeName = nameBlk.content.trim()
				pos = skipWhitespace(cleaned, nameBlk.endIdx)
			}
		}
		if (cleaned.startsWith("at", pos)) {
			pos = skipWhitespace(cleaned, pos + 2)
			const atBlk = cleaned[pos] === "(" ? extractBalancedBlock(cleaned, pos, "(", ")") : null
			if (atBlk !== null) {
				const coord = resolveCircuitCoord(atBlk.content, false, null, ctx)
				if (coord !== null) {
					if (nodeName !== undefined && nodeName.length > 0) {
						ctx.coords.set(nodeName, coord)
					}
					pos = skipWhitespace(cleaned, atBlk.endIdx)
					const lblBlk = cleaned[pos] === "{" ? extractBalancedBlock(cleaned, pos, "{", "}") : null
					pushNodeFromOpts(optRes.opts, lblBlk?.content ?? "", coord, ctx)
					return
				}
			}
		}
		return
	}

	const drawMatch = /^\\(?:draw|path)(?=\s|\[|\()/.exec(cleaned)
	if (drawMatch !== null) {
		const optRes = consumeBracketOptions(cleaned, drawMatch[0].length)
		parseCircuitDrawPath(cleaned.slice(optRes.nextPos).trim(), ctx)
		return
	}
}

/** Parses CircuiTikZ code into a normalized `PhysicsDiagramBlockSpec` for SVG schematic rendering. */
export function parseCircuitikzToPhysicsDiagram(
	raw: string
):
	| { readonly ok: true; readonly spec: PhysicsDiagramBlockSpec }
	| { readonly ok: false; readonly error: string } {
	const circuitStyle = resolveCircuitStyle(raw)
	const ctx: CircuitParseContext = {
		coords: new Map(),
		macros: new Map(),
		dipoles: [],
		nodes: [],
		errors: []
	}

	const statements = splitGeometryInputStatements(raw.split(/\r?\n/))
	for (const stmt of statements) {
		parseCircuitStatement(stmt.cleaned, stmt.lineNum, ctx)
	}

	if (ctx.errors.length > 0) {
		return { ok: false, error: ctx.errors.join("; ") }
	}
	if (ctx.dipoles.length === 0 && ctx.nodes.length === 0) {
		return { ok: false, error: "No circuit elements found in circuitikz block" }
	}

	const allX: Array<number> = []
	const allY: Array<number> = []
	for (const d of ctx.dipoles) {
		allX.push(d.fromX, d.toX)
		allY.push(d.fromY, d.toY)
	}
	for (const n of ctx.nodes) {
		allX.push(n.x)
		allY.push(n.y)
	}
	const minRawX = Math.min(...allX)
	const maxRawX = Math.max(...allX)
	const minRawY = Math.min(...allY)
	const maxRawY = Math.max(...allY)

	const spanX = Math.max(1, maxRawX - minRawX)
	const spanY = Math.max(1, maxRawY - minRawY)
	const pxPerUnit = Math.min(78, Math.max(52, Math.min(340 / spanX, 220 / spanY)))

	const toSvgX = (x: number): number => round1((x - minRawX) * pxPerUnit + 56)
	const toSvgY = (y: number): number => round1((maxRawY - y) * pxPerUnit + 44)

	const scaledDipoles = ctx.dipoles.map((d) => ({
		...d,
		fromX: toSvgX(d.fromX),
		fromY: toSvgY(d.fromY),
		toX: toSvgX(d.toX),
		toY: toSvgY(d.toY)
	}))
	const scaledNodes = ctx.nodes.map((n) => ({
		...n,
		x: toSvgX(n.x),
		y: toSvgY(n.y)
	}))

	const svgWidth = round1(spanX * pxPerUnit + 112)
	const svgHeight = round1(spanY * pxPerUnit + 88)

	return {
		ok: true,
		spec: {
			_tag: "physics-diagram",
			diagramKind: "circuit",
			elements: [],
			circuitStyle,
			circuitViewBox: {
				minX: 0,
				minY: 0,
				width: svgWidth,
				height: svgHeight
			},
			circuitDipoles: scaledDipoles,
			...(scaledNodes.length > 0 ? { circuitNodes: scaledNodes } : {})
		}
	}
}
