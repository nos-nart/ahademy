import type { MathGeometryLabelPos } from "./types"

export interface TikzStatement {
	readonly lineNum: number
	readonly cleaned: string
}

export interface TikzParserError {
	readonly line: number
	readonly message: string
}

export type PolygonFillKind = "none" | "primary" | "muted" | "accent" | "warning"

export const LABEL_POS_TO_TIKZ_POS: Readonly<Record<MathGeometryLabelPos, string>> = {
	auto: "above",
	top: "above",
	bottom: "below",
	left: "left",
	right: "right",
	"top-left": "above left",
	"top-right": "above right",
	"bottom-left": "below left",
	"bottom-right": "below right"
}

export const POLYGON_FILL_TO_TIKZ_FILL: Readonly<
	Record<Exclude<PolygonFillKind, "none">, string>
> = {
	primary: "blue!12",
	muted: "gray!15",
	accent: "teal!12",
	warning: "amber!15"
}

const TIKZ_POS_TO_LABEL_POS: Readonly<Record<string, MathGeometryLabelPos>> = {
	above: "top",
	below: "bottom",
	left: "left",
	right: "right",
	"above left": "top-left",
	"left above": "top-left",
	"above right": "top-right",
	"right above": "top-right",
	"below left": "bottom-left",
	"left below": "bottom-left",
	"below right": "bottom-right",
	"right below": "bottom-right"
}

const TIKZ_UNIT_TO_CM: Readonly<Record<string, number>> = {
	cm: 1,
	mm: 0.1,
	pt: 1 / 28.452756,
	em: 0.35
}

const TIKZ_BOILERPLATE_PREFIXES = [
	"\\documentclass",
	"\\usepackage",
	"\\usetikzlibrary",
	"\\tikzset",
	"\\ctikzset",
	"\\tikzstyle",
	"\\colorlet",
	"\\definecolor",
	"\\begin{document}",
	"\\end{document}",
	"\\begin{tikzpicture}",
	"\\end{tikzpicture}",
	"\\begin{circuitikz}",
	"\\end{circuitikz}",
	"\\begin{scope}",
	"\\end{scope}",
	"\\clip",
	"\\tkzInit",
	"\\tkzClip"
] as const

const TIKZ_LINE_ONLY_PREFIXES = [
	"\\pgfmathsetmacro",
	"\\pgfmathparse",
	"\\def",
	"\\let",
	"\\tikzstyle",
	"\\colorlet",
	"\\definecolor",
	"\\ctikzset",
	"\\tdplot",
	"\\tkz"
] as const

const TIKZ_CODE_HEAD_PATTERN =
	/^\\(?:begin\{tikzpicture\}|documentclass|usetikzlibrary|tikzset|tikzstyle|pgfmathsetmacro|tdplotsetmaincoords|tdplotsetcoord|tdplotdrawarc|foreach|coordinate|draw|filldraw|fill|path|pic|node|tkz)/

const NON_FILL_COLOR_TOKENS = new Set([
	"draw",
	"fill",
	"solid",
	"dashed",
	"dotted",
	"densely dashed",
	"loosely dashed",
	"thin",
	"very thin",
	"ultra thin",
	"semithick",
	"thick",
	"very thick",
	"ultra thick",
	"smooth",
	"rounded corners",
	"help lines",
	"bend left",
	"bend right"
])

const XCOLOR_BASE_RGB: Readonly<Record<string, readonly [number, number, number]>> = {
	black: [15, 23, 42],
	white: [255, 255, 255],
	blue: [29, 78, 216],
	orange: [234, 88, 12],
	red: [220, 38, 38],
	green: [21, 128, 61],
	teal: [15, 118, 110],
	cyan: [8, 145, 178],
	sky: [2, 132, 199],
	purple: [126, 34, 206],
	violet: [109, 40, 217],
	magenta: [190, 24, 93],
	yellow: [202, 138, 4],
	amber: [217, 119, 6],
	gray: [100, 116, 139],
	grey: [100, 116, 139],
	darkgray: [71, 85, 105],
	lightgray: [203, 213, 225],
	brown: [146, 64, 14],
	pink: [219, 39, 119],
	olive: [77, 124, 15],
	lime: [101, 163, 13]
}

const rgbToHex = (r: number, g: number, b: number): string => {
	const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0")
	return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

export const resolveTikzColorSpec = (
	raw: string,
	mode: "stroke" | "fill"
): { readonly color?: string | undefined; readonly opacity?: number | undefined } => {
	const cleaned = raw.trim().toLowerCase()
	if (cleaned.length === 0 || cleaned === "none") return {}
	if (cleaned === "black" && mode === "stroke") return {}

	const parts = cleaned.split("!").map((p) => p.trim()).filter(Boolean)
	if (parts.length === 0) return {}

	const rgbA = XCOLOR_BASE_RGB[parts[0]!]
	if (rgbA === undefined) return {}

	if (parts.length === 1) {
		const hex = rgbToHex(rgbA[0], rgbA[1], rgbA[2])
		return mode === "fill" ? { color: hex, opacity: 0.18 } : { color: hex }
	}

	const pct = Number(parts[1])
	if (!Number.isFinite(pct)) {
		return { color: rgbToHex(rgbA[0], rgbA[1], rgbA[2]) }
	}
	const wA = Math.max(0, Math.min(1, pct / 100))

	if (parts.length >= 3) {
		const rgbB = XCOLOR_BASE_RGB[parts[2]!]
		if (rgbB !== undefined) {
			return {
				color: rgbToHex(
					rgbA[0] * wA + rgbB[0] * (1 - wA),
					rgbA[1] * wA + rgbB[1] * (1 - wA),
					rgbA[2] * wA + rgbB[2] * (1 - wA)
				)
			}
		}
	}

	if (mode === "fill") {
		return {
			color: rgbToHex(rgbA[0], rgbA[1], rgbA[2]),
			opacity: Math.round(Math.max(0.08, Math.min(0.55, wA)) * 100) / 100
		}
	}

	// Mix toward light slate (#cbd5e1) for 2-part stroke tint such as gray!60
	return {
		color: rgbToHex(
			rgbA[0] * wA + 203 * (1 - wA),
			rgbA[1] * wA + 213 * (1 - wA),
			rgbA[2] * wA + 225 * (1 - wA)
		)
	}
}

export const round1 = (value: number): number => Math.round(value * 10) / 10
export const round2 = (value: number): number => Math.round(value * 100) / 100

export const skipWhitespace = (input: string, start: number): number => {
	let idx = start
	while (idx < input.length && /\s/.test(input[idx]!)) {
		idx += 1
	}
	return idx
}

export const extractBalancedBlock = (
	input: string,
	startIdx: number,
	openChar: "(" | "[" | "{",
	closeChar: ")" | "]" | "}"
): { readonly content: string; readonly endIdx: number } | null => {
	if (input[startIdx] !== openChar) return null
	let depth = 0
	let inQuote = false
	for (let i = startIdx; i < input.length; i += 1) {
		const ch = input[i]
		const prev = i > startIdx ? input[i - 1] : ""
		if (ch === '"' && prev !== "\\") {
			inQuote = !inQuote
			continue
		}
		if (inQuote) continue
		if (ch === openChar) depth += 1
		else if (ch === closeChar) {
			depth -= 1
			if (depth === 0) {
				return {
					content: input.slice(startIdx + 1, i),
					endIdx: i + 1
				}
			}
		}
	}
	return null
}

export const consumeBracketOptions = (
	input: string,
	startPos: number
): { readonly opts: string; readonly nextPos: number } => {
	const pos = skipWhitespace(input, startPos)
	if (input[pos] !== "[") {
		return { opts: "", nextPos: pos }
	}
	const optBlock = extractBalancedBlock(input, pos, "[", "]")
	if (optBlock === null) {
		return { opts: "", nextPos: pos }
	}
	return { opts: optBlock.content, nextPos: skipWhitespace(input, optBlock.endIdx) }
}

export const isDashedStyleOption = (opts: string): boolean => {
	const lower = opts.toLowerCase()
	return lower.includes("dashed") || lower.includes("dotted")
}

interface DelimiterState {
	parenDepth: number
	bracketDepth: number
	braceDepth: number
	inQuote: boolean
}

const advanceDelimiterState = (state: DelimiterState, ch: string, prev: string): boolean => {
	if (ch === '"' && prev !== "\\") {
		state.inQuote = !state.inQuote
		return true
	}
	if (state.inQuote) return false
	if (ch === "(") state.parenDepth += 1
	else if (ch === ")" && state.parenDepth > 0) state.parenDepth -= 1
	else if (ch === "[") state.bracketDepth += 1
	else if (ch === "]" && state.bracketDepth > 0) state.bracketDepth -= 1
	else if (ch === "{") state.braceDepth += 1
	else if (ch === "}" && state.braceDepth > 0) state.braceDepth -= 1
	return false
}

const isTopLevel = (state: DelimiterState): boolean =>
	!state.inQuote && state.parenDepth === 0 && state.bracketDepth === 0 && state.braceDepth === 0

export const splitTopLevelByChar = (input: string, sep: string): Array<string> => {
	const parts: Array<string> = []
	let current = ""
	const state: DelimiterState = { parenDepth: 0, bracketDepth: 0, braceDepth: 0, inQuote: false }
	for (let i = 0; i < input.length; i += 1) {
		const ch = input[i]!
		const prev = i > 0 ? input[i - 1] ?? "" : ""
		if (advanceDelimiterState(state, ch, prev)) {
			current += ch
			continue
		}
		if (ch === sep && isTopLevel(state)) {
			parts.push(current.trim())
			current = ""
			continue
		}
		current += ch
	}
	parts.push(current.trim())
	return parts
}

export const splitTopLevelCsv = (input: string): Array<string> =>
	splitTopLevelByChar(input, ",").filter((item) => item.length > 0)

export const stripOuterMathDelimiters = (raw: string): string => {
	let s = raw.trim()
	if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
		s = s.slice(1, -1).trim()
	}
	if (s.startsWith("$$") && s.endsWith("$$") && s.length >= 4) {
		s = s.slice(2, -2).trim()
	} else if (s.startsWith("$") && s.endsWith("$") && s.length >= 2) {
		s = s.slice(1, -1).trim()
	} else if (s.startsWith("\\(") && s.endsWith("\\)") && s.length >= 4) {
		s = s.slice(2, -2).trim()
	}
	return s
}

export const stripLineComment = (raw: string, tikzMode: boolean): string => {
	const isTikzLine = tikzMode || raw.trimStart().startsWith("\\")
	let inQuote = false
	for (let i = 0; i < raw.length; i += 1) {
		const ch = raw[i]
		const prev = i > 0 ? raw[i - 1] : ""
		if (ch === '"' && prev !== "\\") {
			inQuote = !inQuote
		} else if (!inQuote && prev !== "\\") {
			if (ch === "%") {
				return raw.slice(0, i).trim()
			}
			if (!isTikzLine && (ch === "#" || (ch === "/" && raw[i + 1] === "/"))) {
				return raw.slice(0, i).trim()
			}
		}
	}
	return raw.trim()
}

/** Detects whether pasted geometry text uses standard TikZ or tkz-euclide commands. */
export function isTikzGeometryCode(text: string): boolean {
	for (const line of text.split(/\r?\n/)) {
		const cleaned = stripLineComment(line, false)
		if (cleaned.length === 0) continue
		if (cleaned.includes("\\begin{tikzpicture}")) return true
		return TIKZ_CODE_HEAD_PATTERN.test(cleaned)
	}
	return false
}

export const isTikzBoilerplateStatement = (cleaned: string): boolean =>
	TIKZ_BOILERPLATE_PREFIXES.some((prefix) => cleaned.startsWith(prefix))

const TIKZ_ANCHOR_TO_LABEL_POS: Readonly<Record<string, MathGeometryLabelPos>> = {
	west: "right",
	east: "left",
	north: "bottom",
	south: "top",
	"north west": "bottom-right",
	"west north": "bottom-right",
	"south west": "top-right",
	"west south": "top-right",
	"north east": "bottom-left",
	"east north": "bottom-left",
	"south east": "top-left",
	"east south": "top-left",
	center: "auto"
}

export const parseTikzPosFromOptions = (opts: string): MathGeometryLabelPos | undefined => {
	for (const rawTok of splitTopLevelCsv(opts)) {
		const eqIdx = rawTok.indexOf("=")
		if (eqIdx > 0) {
			const key = rawTok.slice(0, eqIdx).toLowerCase().replace(/\s+/g, " ").trim()
			if (key === "anchor") {
				const val = rawTok.slice(eqIdx + 1).toLowerCase().replace(/\s+/g, " ").trim()
				if (val in TIKZ_ANCHOR_TO_LABEL_POS) {
					return TIKZ_ANCHOR_TO_LABEL_POS[val]
				}
			}
		}
		const candidate = eqIdx > 0 ? rawTok.slice(0, eqIdx) : rawTok
		const normalized = candidate.toLowerCase().replace(/\s+/g, " ").trim()
		if (normalized in TIKZ_POS_TO_LABEL_POS) {
			return TIKZ_POS_TO_LABEL_POS[normalized]
		}
	}
	return undefined
}

const parseLabelBodyWithPos = (
	body: string
): { readonly label?: string | undefined; readonly labelPos?: MathGeometryLabelPos | undefined } => {
	const unwrapOuterBraces = (text: string): string => {
		let cur = text.trim()
		while (cur.startsWith("{")) {
			const block = extractBalancedBlock(cur, 0, "{", "}")
			if (block !== null && block.endIdx === cur.length) {
				cur = block.content.trim()
			} else {
				break
			}
		}
		return cur
	}
	let working = unwrapOuterBraces(body)
	if (working.startsWith("[")) {
		const subOpts = extractBalancedBlock(working, 0, "[", "]")
		if (subOpts !== null) {
			working = unwrapOuterBraces(working.slice(subOpts.endIdx))
		}
	}
	const colonIdx = working.indexOf(":")
	let posPart = ""
	let textPart = working
	if (colonIdx > 0) {
		const rawPos = working.slice(0, colonIdx)
		const eqIdx = rawPos.indexOf("=")
		const candidatePos = (eqIdx > 0 ? rawPos.slice(0, eqIdx) : rawPos)
			.toLowerCase()
			.replace(/\s+/g, " ")
			.trim()
		if (candidatePos in TIKZ_POS_TO_LABEL_POS) {
			posPart = candidatePos
			textPart = unwrapOuterBraces(working.slice(colonIdx + 1))
		}
	}
	const label = stripOuterMathDelimiters(textPart)
	const labelPos = posPart.length > 0 ? TIKZ_POS_TO_LABEL_POS[posPart] : undefined
	return {
		...(label.length > 0 ? { label } : {}),
		...(labelPos !== undefined ? { labelPos } : {})
	}
}

export const parseTikzLabelOption = (
	opts: string
): { readonly label?: string | undefined; readonly labelPos?: MathGeometryLabelPos | undefined } => {
	for (const tok of splitTopLevelCsv(opts)) {
		const eqIdx = tok.indexOf("=")
		if (eqIdx > 0 && tok.slice(0, eqIdx).trim().toLowerCase() === "label") {
			return parseLabelBodyWithPos(tok.slice(eqIdx + 1))
		}
	}
	return {}
}

export const parseTikzPicLabel = (opts: string): string | undefined => {
	for (const tok of splitTopLevelCsv(opts)) {
		const trimmed = tok.trim()
		if (
			(trimmed.startsWith('"') && trimmed.endsWith('"')) ||
			(trimmed.startsWith("'") && trimmed.endsWith("'"))
		) {
			const cleaned = stripOuterMathDelimiters(trimmed)
			return cleaned.length > 0 ? cleaned : undefined
		}
		const eqIdx = trimmed.indexOf("=")
		if (eqIdx > 0 && trimmed.slice(0, eqIdx).trim().toLowerCase() === "pic text") {
			let rhs = trimmed.slice(eqIdx + 1).trim()
			if (rhs.startsWith("{") && rhs.endsWith("}")) {
				rhs = rhs.slice(1, -1).trim()
			}
			const cleaned = stripOuterMathDelimiters(rhs)
			return cleaned.length > 0 ? cleaned : undefined
		}
	}
	return undefined
}

const resolveTikzPolygonFill = (colorRaw: string): PolygonFillKind | undefined => {
	const c = colorRaw.trim().toLowerCase()
	if (c.length === 0 || c === "none") return undefined
	if (c.includes("primary") || c.includes("blue") || c.includes("cyan") || c.includes("sky")) {
		return "primary"
	}
	if (c.includes("warning") || c.includes("amber") || c.includes("yellow") || c.includes("orange")) {
		return "warning"
	}
	if (
		c.includes("accent") ||
		c.includes("teal") ||
		c.includes("green") ||
		c.includes("emerald") ||
		c.includes("red") ||
		c.includes("rose") ||
		c.includes("purple") ||
		c.includes("violet")
	) {
		return "accent"
	}
	if (c.includes("gray") || c.includes("grey") || c.includes("slate") || c.includes("muted") || c.includes("black")) {
		return "muted"
	}
	return "primary"
}

const parseArrowTipSpec = (
	token: string
): "end" | "start" | "both" | undefined => {
	const t = token.trim().toLowerCase()
	if (t.length === 0 || t.startsWith(">=")) return undefined
	if (
		t === "<->" ||
		t === "<|-|>" ||
		t === "stealth-stealth" ||
		t === "latex-latex" ||
		t === "to-to"
	) {
		return "both"
	}
	if (
		t === "->" ||
		t === "->>" ||
		t === "-stealth" ||
		t === "-latex" ||
		t === "-to" ||
		t === "-|>"
	) {
		return "end"
	}
	if (
		t === "<-" ||
		t === "<<-" ||
		t === "stealth-" ||
		t === "latex-" ||
		t === "to-" ||
		t === "<|-"
	) {
		return "start"
	}
	return undefined
}

const LINE_WIDTH_KEYWORDS: Readonly<Record<string, number>> = {
	"ultra thin": 0.7,
	"very thin": 0.9,
	thin: 1.1,
	semithick: 1.45,
	thick: 1.65,
	"very thick": 2.0,
	"ultra thick": 2.5
}

export const parseTikzDrawOptions = (
	cmdKind: "draw" | "fill" | "filldraw" | "path",
	optsRaw: string
): {
	readonly style: "solid" | "dashed"
	readonly shouldStroke: boolean
	readonly polygonFill: PolygonFillKind
	readonly arrow: "none" | "end" | "start" | "both"
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly fillColor?: string | undefined
	readonly fillOpacity?: number | undefined
} => {
	const style: "solid" | "dashed" = isDashedStyleOption(optsRaw) ? "dashed" : "solid"
	let hasExplicitDraw = false
	let explicitFill: PolygonFillKind | undefined
	let arrow: "none" | "end" | "start" | "both" = "none"
	let strokeColor: string | undefined
	let strokeWidth: number | undefined
	let fillColor: string | undefined
	let fillOpacity: number | undefined

	for (const tok of splitTopLevelCsv(optsRaw)) {
		const lower = tok.trim().toLowerCase()
		if (lower.length === 0) continue

		const arrowSpec = parseArrowTipSpec(lower)
		if (arrowSpec !== undefined) {
			arrow = arrowSpec
			continue
		}

		if (lower in LINE_WIDTH_KEYWORDS) {
			strokeWidth = LINE_WIDTH_KEYWORDS[lower]
			continue
		}
		if (lower === "help lines") {
			strokeColor = "#cbd5e1"
			strokeWidth = 0.75
			continue
		}

		const eqIdx = lower.indexOf("=")
		if (eqIdx > 0) {
			const key = lower.slice(0, eqIdx).trim()
			const val = lower.slice(eqIdx + 1).trim()
			if (key === "draw") {
				if (val !== "none") {
					hasExplicitDraw = true
					const resolvedStroke = resolveTikzColorSpec(val, "stroke")
					if (resolvedStroke.color !== undefined) {
						strokeColor = resolvedStroke.color
					}
				}
			} else if (key === "fill") {
				explicitFill = val === "none" ? "none" : resolveTikzPolygonFill(val)
				if (val !== "none") {
					const resolvedFill = resolveTikzColorSpec(val, "fill")
					if (resolvedFill.color !== undefined) fillColor = resolvedFill.color
					if (resolvedFill.opacity !== undefined) fillOpacity = resolvedFill.opacity
				}
			} else if (key === "color") {
				const resolvedStroke = resolveTikzColorSpec(val, "stroke")
				if (resolvedStroke.color !== undefined) strokeColor = resolvedStroke.color
			} else if (key === "line width") {
				const ptNum = Number(val.replace(/pt$/i, "").trim())
				if (Number.isFinite(ptNum) && ptNum > 0) {
					strokeWidth = Math.round(Math.max(0.6, Math.min(4, ptNum * 1.15)) * 100) / 100
				}
			} else if (key === "fill opacity" || key === "opacity") {
				const op = Number(val)
				if (Number.isFinite(op) && op >= 0 && op <= 1) {
					fillOpacity = op
				}
			}
		} else if (lower === "draw") {
			hasExplicitDraw = true
		} else if (!NON_FILL_COLOR_TOKENS.has(lower) && !lower.includes(">") && !lower.includes("<")) {
			if (cmdKind === "fill" || cmdKind === "filldraw") {
				explicitFill = explicitFill ?? resolveTikzPolygonFill(lower)
				const resolvedFill = resolveTikzColorSpec(lower, "fill")
				if (resolvedFill.color !== undefined) fillColor = fillColor ?? resolvedFill.color
				if (resolvedFill.opacity !== undefined) fillOpacity = fillOpacity ?? resolvedFill.opacity
			}
			if (cmdKind === "draw" || cmdKind === "path") {
				const resolvedStroke = resolveTikzColorSpec(lower, "stroke")
				if (resolvedStroke.color !== undefined) strokeColor = strokeColor ?? resolvedStroke.color
			}
		}
	}

	const shouldStroke =
		cmdKind === "draw" || cmdKind === "filldraw" || (cmdKind === "path" && hasExplicitDraw)
	const polygonFill: PolygonFillKind =
		explicitFill !== undefined
			? explicitFill
			: cmdKind === "fill"
				? "primary"
				: cmdKind === "filldraw"
					? "muted"
					: "none"

	return {
		style,
		shouldStroke,
		polygonFill,
		arrow,
		...(strokeColor !== undefined ? { strokeColor } : {}),
		...(strokeWidth !== undefined ? { strokeWidth } : {}),
		...(fillColor !== undefined ? { fillColor } : {}),
		...(fillOpacity !== undefined ? { fillOpacity } : {})
	}
}

const applyTikzFn = (fn: string, arg1: number, arg2: number | null): number | null => {
	switch (fn) {
		case "sqrt":
			return arg1 >= 0 ? Math.sqrt(arg1) : null
		case "abs":
			return Math.abs(arg1)
		case "sin":
			return Math.sin((arg1 * Math.PI) / 180)
		case "cos":
			return Math.cos((arg1 * Math.PI) / 180)
		case "tan":
			return Math.tan((arg1 * Math.PI) / 180)
		case "rad":
			return (arg1 * Math.PI) / 180
		case "deg":
			return (arg1 * 180) / Math.PI
		case "min":
			return arg2 !== null ? Math.min(arg1, arg2) : arg1
		case "max":
			return arg2 !== null ? Math.max(arg1, arg2) : arg1
		case "pow":
			return arg2 !== null && Number.isFinite(arg1 ** arg2) ? arg1 ** arg2 : null
		case "atan2":
			return arg2 !== null ? (Math.atan2(arg1, arg2) * 180) / Math.PI : null
		case "veclen":
			return arg2 !== null ? Math.hypot(arg1, arg2) : null
		default:
			return null
	}
}

export const MAX_TIKZ_INPUT_CHARS = 65_536
export const MAX_TIKZ_STATEMENTS = 2048
const MAX_EXPR_DEPTH = 64

/** Evaluates a TikZ scalar expression (supporting units, macros, trig in degrees, and sqrt) without eval. */
export function evaluateTikzScalarExpr(
	rawExpr: string,
	macros: ReadonlyMap<string, number> = new Map()
): number | null {
	let src = rawExpr.trim()
	if (src.length === 0) return null
	src = src.replace(/\\pi\b/g, "pi")
	let pos = 0
	let depth = 0

	const peek = (): string | undefined => src[pos]

	const parseUnitFactor = (): number => {
		const save = pos
		pos = skipWhitespace(src, pos)
		const match = /^(cm|mm|pt|em)\b/.exec(src.slice(pos))
		if (match !== null) {
			pos += match[1]!.length
			return TIKZ_UNIT_TO_CM[match[1]!] ?? 1
		}
		pos = save
		return 1
	}

	const parseExpr = (): number | null => {
		if (depth >= MAX_EXPR_DEPTH) return null
		depth += 1
		let left = parseTerm()
		if (left === null) {
			depth -= 1
			return null
		}
		while (pos < src.length) {
			pos = skipWhitespace(src, pos)
			const op = peek()
			if (op !== "+" && op !== "-") break
			pos += 1
			const right = parseTerm()
			if (right === null) {
				depth -= 1
				return null
			}
			left = op === "+" ? left + right : left - right
		}
		depth -= 1
		return Number.isFinite(left) ? left : null
	}

	const parseTerm = (): number | null => {
		let left = parseUnary()
		if (left === null) return null
		while (pos < src.length) {
			pos = skipWhitespace(src, pos)
			const op = peek()
			if (op !== "*" && op !== "/") break
			pos += 1
			const right = parseUnary()
			if (right === null) return null
			if (op === "/") {
				if (Math.abs(right) < 1e-12) return null
				left /= right
			} else {
				left *= right
			}
		}
		return Number.isFinite(left) ? left : null
	}

	const parseUnary = (): number | null => {
		let sign = 1
		while (pos < src.length) {
			pos = skipWhitespace(src, pos)
			const op = peek()
			if (op === "+") {
				pos += 1
				continue
			}
			if (op === "-") {
				sign = -sign
				pos += 1
				continue
			}
			break
		}
		const val = parsePower()
		return val !== null ? sign * val : null
	}

	const parsePower = (): number | null => {
		const base = parsePrimary()
		if (base === null) return null
		pos = skipWhitespace(src, pos)
		if (peek() === "^") {
			if (depth >= MAX_EXPR_DEPTH) return null
			depth += 1
			pos += 1
			const exp = parseUnary()
			depth -= 1
			if (exp === null) return null
			const powVal = base ** exp
			return Number.isFinite(powVal) ? powVal : null
		}
		return base
	}

	const parsePrimary = (): number | null => {
		if (depth >= MAX_EXPR_DEPTH) return null
		depth += 1
		pos = skipWhitespace(src, pos)
		if (pos >= src.length) {
			depth -= 1
			return null
		}
		const ch = peek()!

		if (ch === "(" || ch === "{") {
			const closeCh = ch === "(" ? ")" : "}"
			pos += 1
			const inner = parseExpr()
			pos = skipWhitespace(src, pos)
			depth -= 1
			if (inner === null || peek() !== closeCh) return null
			pos += 1
			return inner * parseUnitFactor()
		}

		if (ch === "\\") {
			const macroMatch = /^\\([A-Za-z][A-Za-z0-9]*)/.exec(src.slice(pos))
			if (macroMatch === null) {
				depth -= 1
				return null
			}
			const name = macroMatch[1]!
			pos += macroMatch[0].length
			const lower = name.toLowerCase()
			if (lower === "sqrt" || lower === "sin" || lower === "cos" || lower === "tan" || lower === "abs") {
				pos = skipWhitespace(src, pos)
				const open = peek()
				if (open !== "{" && open !== "(") {
					depth -= 1
					return null
				}
				const close = open === "{" ? "}" : ")"
				pos += 1
				const argVal = parseExpr()
				pos = skipWhitespace(src, pos)
				depth -= 1
				if (argVal === null || peek() !== close) return null
				pos += 1
				const fnResult = applyTikzFn(lower, argVal, null)
				return fnResult !== null ? fnResult * parseUnitFactor() : null
			}
			depth -= 1
			const val = macros.get(name)
			return val !== undefined ? val * parseUnitFactor() : null
		}

		const identMatch = /^([A-Za-z][A-Za-z0-9]*)/.exec(src.slice(pos))
		if (identMatch !== null) {
			const ident = identMatch[1]!.toLowerCase()
			pos += identMatch[0].length
			pos = skipWhitespace(src, pos)
			if (ident === "pi") {
				depth -= 1
				return Math.PI * parseUnitFactor()
			}
			if (peek() !== "(") {
				depth -= 1
				const macroVal = macros.get(identMatch[1]!)
				return macroVal !== undefined ? macroVal * parseUnitFactor() : null
			}
			pos += 1
			const arg1 = parseExpr()
			if (arg1 === null) {
				depth -= 1
				return null
			}
			pos = skipWhitespace(src, pos)
			let arg2: number | null = null
			if (peek() === ",") {
				pos += 1
				arg2 = parseExpr()
				if (arg2 === null) {
					depth -= 1
					return null
				}
				pos = skipWhitespace(src, pos)
			}
			depth -= 1
			if (peek() !== ")") return null
			pos += 1
			const result = applyTikzFn(ident, arg1, arg2)
			return result !== null ? result * parseUnitFactor() : null
		}

		depth -= 1
		const numMatch = /^(?:\d+(?:\.\d*)?|\.\d+)/.exec(src.slice(pos))
		if (numMatch !== null) {
			pos += numMatch[0].length
			const n = Number(numMatch[0])
			return Number.isFinite(n) ? n * parseUnitFactor() : null
		}

		return null
	}

	const val = parseExpr()
	pos = skipWhitespace(src, pos)
	if (val === null || pos < src.length || !Number.isFinite(val) || Math.abs(val) > 1_000_000) {
		return null
	}
	return val
}

const consumeEnvironmentHeader = (input: string): string | null => {
	const headerMatch = /^\\(?:begin|end)\{[^}]+\}/.exec(input)
	if (headerMatch === null) return null
	let pos = skipWhitespace(input, headerMatch[0].length)
	if (input[pos] === "[") {
		const optBlock = extractBalancedBlock(input, pos, "[", "]")
		if (optBlock === null) return null
		pos = skipWhitespace(input, optBlock.endIdx)
	}
	return input.slice(pos).trim()
}

const hasBalancedDelimiters = (input: string): boolean => {
	const state: DelimiterState = { parenDepth: 0, bracketDepth: 0, braceDepth: 0, inQuote: false }
	for (let i = 0; i < input.length; i += 1) {
		advanceDelimiterState(state, input[i]!, i > 0 ? input[i - 1] ?? "" : "")
	}
	return isTopLevel(state)
}

const isBracedForeachComplete = (trimmed: string): boolean => {
	if (!/^\\foreach(?:\s|\[|\\)/.test(trimmed)) return false
	const optRes = consumeBracketOptions(trimmed, "\\foreach".length)
	const inMatch = /\bin\b\s*/.exec(trimmed.slice(optRes.nextPos))
	if (inMatch === null) return false
	let pos = skipWhitespace(trimmed, optRes.nextPos + inMatch.index + inMatch[0].length)
	if (trimmed[pos] !== "{") return false
	const listBlock = extractBalancedBlock(trimmed, pos, "{", "}")
	if (listBlock === null) return false
	pos = skipWhitespace(trimmed, listBlock.endIdx)
	if (trimmed[pos] !== "{") return false
	const bodyBlock = extractBalancedBlock(trimmed, pos, "{", "}")
	return bodyBlock !== null && skipWhitespace(trimmed, bodyBlock.endIdx) === trimmed.length
}

const isDirectiveCompleteWithoutSemicolon = (pending: string): boolean => {
	const trimmed = pending.trim()
	if (!hasBalancedDelimiters(trimmed)) return false
	if (
		trimmed.startsWith("\\documentclass") ||
		trimmed.startsWith("\\usepackage") ||
		trimmed.startsWith("\\usetikzlibrary") ||
		trimmed.startsWith("\\tikzset")
	) {
		return true
	}
	if (/^\\(?:begin|end)\{[^}]+\}/.test(trimmed)) {
		return consumeEnvironmentHeader(trimmed) !== null
	}
	if (isBracedForeachComplete(trimmed)) {
		return true
	}
	return TIKZ_LINE_ONLY_PREFIXES.some((prefix) => trimmed.startsWith(prefix))
}

const pushExpandedStatement = (
	statements: Array<TikzStatement>,
	lineNum: number,
	rawStmt: string
): void => {
	let current = rawStmt.trim()
	while (current.length > 0 && /^\\(?:begin|end)\{[^}]+\}/.test(current)) {
		const afterHeader = consumeEnvironmentHeader(current)
		if (afterHeader === null) break
		current = afterHeader
	}
	current = current.replace(/\s*\\end\{(?:tikzpicture|circuitikz|scope|document)\}\s*$/g, "").trim()
	if (current.length > 0 && !isTikzBoilerplateStatement(current)) {
		statements.push({ lineNum, cleaned: current })
	}
}

/** Splits Ahademy DSL and potentially multiline TikZ statements while tracking source line numbers. */
export function splitGeometryInputStatements(rawLines: ReadonlyArray<string>): Array<TikzStatement> {
	const statements: Array<TikzStatement> = []
	let pending = ""
	let pendingStartLine = 1
	let seenTikzCommand = false
	const state: DelimiterState = { parenDepth: 0, bracketDepth: 0, braceDepth: 0, inQuote: false }

	const resetAccumulator = () => {
		pending = ""
		state.parenDepth = 0
		state.bracketDepth = 0
		state.braceDepth = 0
		state.inQuote = false
	}

	const feedChunkIntoStatements = (initialChunk: string, chunkLineNum: number) => {
		let chunk = initialChunk
		while (chunk.length > 0 && statements.length < MAX_TIKZ_STATEMENTS) {
			const trimmedStart = chunk.trim()
			if (trimmedStart.length === 0) return

			if (/^\\(?:begin|end)\{(?:tikzpicture|circuitikz|scope|document)\}/.test(trimmedStart)) {
				const tail = consumeEnvironmentHeader(trimmedStart)
				if (tail !== null) {
					if (isTopLevel(state) && pending.trim().length === 0) {
						resetAccumulator()
					}
					if (tail.length === 0) return
					chunk = tail
					continue
				}
			}

			let splitAt = -1
			for (let i = 0; i < chunk.length; i += 1) {
				const ch = chunk[i]!
				const prev = i > 0 ? chunk[i - 1] ?? "" : ""
				if (advanceDelimiterState(state, ch, prev)) {
					pending += ch
					continue
				}
				if (ch === ";" && isTopLevel(state)) {
					pushExpandedStatement(statements, pendingStartLine, `${pending};`)
					resetAccumulator()
					splitAt = i
					break
				}
				pending += ch
			}

			if (splitAt >= 0) {
				const remaining = chunk.slice(splitAt + 1).trim()
				if (remaining.length === 0) return
				pendingStartLine = chunkLineNum
				chunk = remaining
				continue
			}

			if (isDirectiveCompleteWithoutSemicolon(pending)) {
				pushExpandedStatement(statements, pendingStartLine, pending)
				resetAccumulator()
			}
			return
		}
	}

	for (
		let lineIdx = 0;
		lineIdx < rawLines.length && statements.length < MAX_TIKZ_STATEMENTS;
		lineIdx += 1
	) {
		const lineNum = lineIdx + 1
		const rawLine = rawLines[lineIdx] ?? ""
		const rawCleaned = stripLineComment(rawLine, seenTikzCommand || pending.length > 0)
		if (rawCleaned.length === 0) continue
		if (rawCleaned.startsWith("\\")) seenTikzCommand = true

		if (pending.length === 0) {
			if (!rawCleaned.startsWith("\\")) {
				statements.push({ lineNum, cleaned: rawCleaned })
				continue
			}
			pendingStartLine = lineNum
		} else {
			pending += " "
		}

		feedChunkIntoStatements(rawCleaned, lineNum)
	}

	if (pending.trim().length > 0) {
		pushExpandedStatement(statements, pendingStartLine, pending)
	}

	return statements
}
