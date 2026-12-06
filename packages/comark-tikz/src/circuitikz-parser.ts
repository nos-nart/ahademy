import { formatSvgLatexLabel } from "./tikz-2d-projector"
import {
	consumeBracketOptions,
	evaluateTikzScalarExpr,
	extractBalancedBlock,
	parseTikzLabelOption,
	parseTikzPosFromOptions,
	resolveTikzColorSpec,
	round1,
	round2,
	skipWhitespace,
	splitGeometryInputStatements,
	splitTopLevelByChar,
	splitTopLevelCsv,
	stripLineComment,
	stripOuterMathDelimiters
} from "./tikz-lexer"
import { expandForeachStatements } from "./tikz-2d-parser"
import type {
	CircuitMuxDemuxPinEntry,
	CircuitMuxDemuxSpec,
	PhysicsDiagramBlockSpec
} from "./types"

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
	readonly labelSide?: "above" | "below" | undefined
	readonly currentLabel?: string | undefined
	readonly currentDir?: "forward" | "backward" | undefined
	readonly currentSide?: "above" | "below" | undefined
	readonly voltageLabel?: string | undefined
	readonly voltageSide?: "above" | "below" | undefined
	readonly invert?: boolean | undefined
	readonly filled?: boolean | undefined
	readonly strokeWidth?: number | undefined
	readonly meterText?: string | undefined
	readonly meterArrow?: boolean | undefined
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
	readonly mirrorX?: boolean | undefined
	readonly bold?: boolean | undefined
	readonly muxdemux?: CircuitMuxDemuxSpec | undefined
}

interface ParsedToSpec {
	readonly kind: CircuitDipoleKind
	readonly name?: string | undefined
	readonly label?: string | undefined
	readonly labelSide?: "above" | "below" | undefined
	readonly currentLabel?: string | undefined
	readonly currentDir?: "forward" | "backward" | undefined
	readonly currentSide?: "above" | "below" | undefined
	readonly voltageLabel?: string | undefined
	readonly voltageSide?: "above" | "below" | undefined
	readonly invert?: boolean | undefined
	readonly filled?: boolean | undefined
	readonly meterText?: string | undefined
	readonly meterArrow?: boolean | undefined
	readonly style?: "european" | "american" | undefined
	readonly startPole?: "solid" | "open" | undefined
	readonly endPole?: "solid" | "open" | undefined
}

const CIRCUIT_TO_COMPONENT_PATTERN =
	/\\draw\b[^;]*\bto\s*\[\s*(?:american\s+|european\s+)?(?:R|vR|pR|C|eC|vC|L|V|sV|I|D|Do|D\*|leD\*|leDo|leD|led\*|led|nos|cspst|short|ammeter|voltmeter|rmeterwa|rmeter|galvanometer|battery1?|battery2|lamp|bulb|fuse|resistor|capacitor|inductor|voltage\s+source|sinusoidal\s+voltage\s+source|opening\s+switch|closing\s+switch|closed\s+switch|variable\s+resistor)/i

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

const resolveCircuitStyle = (raw: string): "standard" | "european" | "american" => {
	const cleanedRaw = raw
		.split(/\r?\n/)
		.map((line) => stripLineComment(line, true))
		.join("\n")
	const americanMatch =
		/\\(?:usepackage|begin\{circuitikz\}|ctikzset)\s*(?:\[[^\]]*\bamerican\b[^\]]*\]|\{[^}]*\bamerican\b[^}]*\})/i.test(
			cleanedRaw
		)
	if (americanMatch) return "american"
	const europeanMatch =
		/\\(?:usepackage|begin\{circuitikz\}|ctikzset)\s*(?:\[[^\]]*\beuropean\b[^\]]*\]|\{[^}]*\beuropean\b[^}]*\})/i.test(
			cleanedRaw
		)
	if (europeanMatch) return "european"
	return "standard"
}

const mapComponentTokenToKind = (
	rawToken: string,
	rmeterText: string | undefined
): {
	readonly kind: CircuitDipoleKind
	readonly style?: "european" | "american" | undefined
	readonly filled?: boolean | undefined
	readonly meterArrow?: boolean | undefined
	readonly defaultMeterText?: string | undefined
} | null => {
	const cleaned = rawToken.trim()
	const lower = cleaned.toLowerCase().replace(/\s+/g, " ")
	const style = /\bamerican\b/.test(lower)
		? ("american" as const)
		: /\beuropean\b/.test(lower)
			? ("european" as const)
			: undefined
	const baseLower = lower.replace(/^(?:(?:american|european|cute|empty|full|straight)\s+)+/, "")

	const withStyle = (
		kind: CircuitDipoleKind,
		filled = false,
		meterArrow = false,
		defaultMeterText?: string
	) => ({
		kind,
		...(style !== undefined ? { style } : {}),
		...(filled ? { filled: true } : {}),
		...(meterArrow ? { meterArrow: true } : {}),
		...(defaultMeterText !== undefined ? { defaultMeterText } : {})
	})

	if (cleaned === "R" || baseLower === "resistor") {
		return withStyle("resistor")
	}
	if (cleaned === "vR" || cleaned === "pR" || baseLower === "variable resistor" || baseLower === "potentiometer") {
		return withStyle("variable_resistor")
	}
	if (
		cleaned === "C" ||
		cleaned === "eC" ||
		cleaned === "vC" ||
		baseLower === "capacitor" ||
		baseLower === "polar capacitor" ||
		baseLower === "electrolytic capacitor"
	) {
		return withStyle("capacitor")
	}
	if (cleaned === "L" || baseLower === "inductor") {
		return withStyle("inductor")
	}
	if (baseLower === "battery" || baseLower === "battery1" || baseLower === "battery2") {
		return withStyle("battery")
	}
	if (cleaned === "V" || baseLower === "vsource" || baseLower === "voltage source") {
		return withStyle("voltage_source")
	}
	if (
		cleaned === "sV" ||
		baseLower === "vsourcesin" ||
		baseLower === "sinusoidal voltage source" ||
		baseLower === "ac source"
	) {
		return withStyle("ac_source")
	}
	if (cleaned === "I" || baseLower === "isource" || baseLower === "current source") {
		return withStyle("current_source")
	}
	if (baseLower === "ammeter") return withStyle("ammeter")
	if (baseLower === "voltmeter") return withStyle("voltmeter")
	if (baseLower === "rmeter") {
		const letter = (rmeterText ?? "A").trim().toUpperCase()
		return withStyle(letter.startsWith("V") ? "voltmeter" : "ammeter")
	}
	if (baseLower === "rmeterwa") {
		const letter = (rmeterText ?? "A").trim().toUpperCase()
		return withStyle(letter.startsWith("V") ? "voltmeter" : "ammeter", false, true)
	}
	if (baseLower === "galvanometer") {
		return withStyle("ammeter", false, true, "G")
	}
	if (
		baseLower === "nos" ||
		baseLower === "cspst" ||
		baseLower === "opening switch" ||
		baseLower === "open switch" ||
		baseLower === "switch"
	) {
		return withStyle("switch_open")
	}
	if (baseLower === "closing switch" || baseLower === "closed switch") {
		return withStyle("switch_closed")
	}
	if (baseLower === "lamp" || baseLower === "bulb") {
		return withStyle("lamp")
	}
	if (cleaned === "D*" || baseLower === "full diode" || baseLower === "d*") {
		return withStyle("diode", true)
	}
	if (cleaned === "D" || baseLower === "diode" || cleaned === "Do") {
		return withStyle("diode")
	}
	if (cleaned === "leD*" || baseLower === "led*" || baseLower === "full led" || baseLower === "filled led") {
		return withStyle("led", true)
	}
	if (baseLower === "led" || baseLower === "empty led" || cleaned === "leDo") {
		return withStyle("led")
	}
	if (baseLower === "fuse") {
		return withStyle("fuse")
	}
	if (baseLower === "open") {
		return withStyle("open")
	}
	if (baseLower === "short") {
		return withStyle("wire")
	}
	return null
}

const cleanCircuitLabelText = (raw: string): string | undefined => {
	let s = raw.trim()
	if (s.startsWith("{") && s.endsWith("}")) {
		s = s.slice(1, -1).trim()
	}
	const rawLines = s.split(/\\\\(?:\s*\[[^\]]*\])?/)
	if (rawLines.length > 1) {
		const cleanedLines = rawLines
			.map((line) => formatSvgLatexLabel(stripOuterMathDelimiters(line.trim())))
			.filter((line) => line.length > 0)
		return cleanedLines.length > 0 ? cleanedLines.join("\n") : undefined
	}
	s = stripOuterMathDelimiters(s)
	const formatted = formatSvgLatexLabel(s)
	return formatted.length > 0 ? formatted : undefined
}

const parseCircuitToOptions = (opts: string): ParsedToSpec => {
	const tokens = splitTopLevelCsv(opts)
	let kind: CircuitDipoleKind = "wire"
	let name: string | undefined
	let kindExplicit = false
	let style: "european" | "american" | undefined
	let label: string | undefined
	let labelSide: "above" | "below" | undefined
	let currentLabel: string | undefined
	let currentDir: "forward" | "backward" | undefined
	let currentSide: "above" | "below" | undefined
	let voltageLabel: string | undefined
	let voltageSide: "above" | "below" | undefined
	let rmeterText: string | undefined
	let defaultMeterText: string | undefined
	let meterArrow = false
	let invert = false
	let filled = false
	let startPole: "solid" | "open" | undefined
	let endPole: "solid" | "open" | undefined

	for (const tok of tokens) {
		const trimmed = tok.trim()
		const eqIdx = trimmed.indexOf("=")
		if (eqIdx > 0) {
			const rawKey = trimmed.slice(0, eqIdx).trim()
			const val = trimmed.slice(eqIdx + 1).trim()
			if (/^l(?:[_^2]|2[_^])?$|^a[_^]?$/i.test(rawKey)) {
				label = cleanCircuitLabelText(val) ?? label
				if (rawKey.includes("_")) labelSide = "below"
				else if (rawKey.includes("^")) labelSide = "above"
			} else if (/^i[<>_^]*$|^f[<>_^]*$/i.test(rawKey)) {
				currentLabel = cleanCircuitLabelText(val) ?? currentLabel
				currentDir = rawKey.includes("<") ? "backward" : "forward"
				if (rawKey.includes("_")) currentSide = "below"
				else if (rawKey.includes("^")) currentSide = "above"
			} else if (/^v[<>_^]*$/i.test(rawKey)) {
				voltageLabel = cleanCircuitLabelText(val) ?? voltageLabel
				if (rawKey.includes("_")) voltageSide = "below"
				else if (rawKey.includes("^")) voltageSide = "above"
			} else if (rawKey.toLowerCase() === "name") {
				const cleanName = val.replace(/^\{|\}$/g, "").trim()
				if (cleanName.length > 0) name = cleanName
			} else if (rawKey.toLowerCase() === "t") {
				rmeterText = cleanCircuitLabelText(val) ?? rmeterText
			} else if (!kindExplicit) {
				const mapped = mapComponentTokenToKind(rawKey, rmeterText)
				if (mapped !== null) {
					kind = mapped.kind
					style = mapped.style ?? style
					filled = filled || Boolean(mapped.filled)
					meterArrow = meterArrow || Boolean(mapped.meterArrow)
					defaultMeterText = mapped.defaultMeterText ?? defaultMeterText
					kindExplicit = true
					label = cleanCircuitLabelText(val) ?? label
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
			filled = filled || Boolean(mapped.filled)
			meterArrow = meterArrow || Boolean(mapped.meterArrow)
			defaultMeterText = mapped.defaultMeterText ?? defaultMeterText
			kindExplicit = true
		}
	}

	const meterText =
		kind === "ammeter" || kind === "voltmeter" ? rmeterText ?? defaultMeterText : undefined
	if (rmeterText !== undefined && (kind === "ammeter" || kind === "voltmeter")) {
		kind = rmeterText.trim().toUpperCase().startsWith("V") ? "voltmeter" : "ammeter"
	}

	return {
		kind,
		...(name !== undefined ? { name } : {}),
		...(label !== undefined ? { label } : {}),
		...(labelSide !== undefined ? { labelSide } : {}),
		...(currentLabel !== undefined ? { currentLabel } : {}),
		...(currentDir !== undefined ? { currentDir } : {}),
		...(currentSide !== undefined ? { currentSide } : {}),
		...(voltageLabel !== undefined ? { voltageLabel } : {}),
		...(voltageSide !== undefined ? { voltageSide } : {}),
		...(invert ? { invert } : {}),
		...(filled ? { filled } : {}),
		...(meterText !== undefined ? { meterText } : {}),
		...(meterArrow ? { meterArrow } : {}),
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

const splitTopLevelTwoChar = (input: string, op: "|-" | "-|"): [string, string] | null => {
	let parenDepth = 0
	let bracketDepth = 0
	let braceDepth = 0
	let inQuote = false
	for (let i = 0; i < input.length - 1; i += 1) {
		const ch = input[i]!
		const prev = i > 0 ? input[i - 1]! : ""
		if (ch === '"' && prev !== "\\") {
			inQuote = !inQuote
			continue
		}
		if (inQuote) continue
		if (ch === "(") parenDepth += 1
		else if (ch === ")" && parenDepth > 0) parenDepth -= 1
		else if (ch === "[") bracketDepth += 1
		else if (ch === "]" && bracketDepth > 0) bracketDepth -= 1
		else if (ch === "{") braceDepth += 1
		else if (ch === "}" && braceDepth > 0) braceDepth -= 1
		else if (
			parenDepth === 0 &&
			bracketDepth === 0 &&
			braceDepth === 0 &&
			ch === op[0] &&
			input[i + 1] === op[1]
		) {
			return [input.slice(0, i).trim(), input.slice(i + 2).trim()]
		}
	}
	return null
}

const unwrapOuterBraces = (raw: string): string => {
	const trimmed = raw.trim()
	if (trimmed.startsWith("{")) {
		const blk = extractBalancedBlock(trimmed, 0, "{", "}")
		if (blk !== null && blk.endIdx === trimmed.length) {
			return blk.content.trim()
		}
	}
	return trimmed
}

const resolveCalcCircuitCoord = (
	innerExpr: string,
	lastPos: { readonly x: number; readonly y: number } | null,
	ctx: CircuitParseContext
): { readonly x: number; readonly y: number } | null => {
	const inner = innerExpr.trim()
	if (inner.length === 0) return null

	// Check linear interpolation: (<left>)!<t>!(<right>)
	let parenDepth = 0
	const bangIndices: Array<number> = []
	for (let i = 0; i < inner.length; i += 1) {
		const ch = inner[i]!
		if (ch === "(") parenDepth += 1
		else if (ch === ")" && parenDepth > 0) parenDepth -= 1
		else if (ch === "!" && parenDepth === 0) bangIndices.push(i)
	}
	if (bangIndices.length === 2) {
		const leftPart = inner.slice(0, bangIndices[0]!).trim()
		const tPart = inner.slice(bangIndices[0]! + 1, bangIndices[1]!).trim()
		const rightPart = inner.slice(bangIndices[1]! + 1).trim()
		const t = evaluateTikzScalarExpr(tPart, ctx.macros)
		const leftBlk = leftPart.startsWith("(") ? extractBalancedBlock(leftPart, 0, "(", ")") : null
		const rightBlk = rightPart.startsWith("(") ? extractBalancedBlock(rightPart, 0, "(", ")") : null
		if (t !== null && leftBlk !== null && rightBlk !== null) {
			const leftPt = resolveCircuitCoord(leftBlk.content, false, lastPos, ctx)
			const rightPt = resolveCircuitCoord(rightBlk.content, false, lastPos, ctx)
			if (leftPt !== null && rightPt !== null) {
				return {
					x: leftPt.x + t * (rightPt.x - leftPt.x),
					y: leftPt.y + t * (rightPt.y - leftPt.y)
				}
			}
		}
		return null
	}

	// Parse additive coordinate terms: [+-]? [scalar*] (coord) ...
	let pos = 0
	let sumX = 0
	let sumY = 0
	let termCount = 0
	while (pos < inner.length) {
		pos = skipWhitespace(inner, pos)
		if (pos >= inner.length) break
		let sign = 1
		while (pos < inner.length && (inner[pos] === "+" || inner[pos] === "-")) {
			if (inner[pos] === "-") sign *= -1
			pos = skipWhitespace(inner, pos + 1)
		}
		let scalar = 1
		const parenIdx = inner.indexOf("(", pos)
		if (parenIdx < 0) return null
		const prefix = inner.slice(pos, parenIdx).trim()
		if (prefix.length > 0) {
			const scalarStr = prefix.endsWith("*") ? prefix.slice(0, -1).trim() : prefix
			const parsedScalar = evaluateTikzScalarExpr(scalarStr, ctx.macros)
			if (parsedScalar === null) return null
			scalar = parsedScalar
		}
		const coordBlk = extractBalancedBlock(inner, parenIdx, "(", ")")
		if (coordBlk === null) return null
		const pt = resolveCircuitCoord(coordBlk.content, false, lastPos, ctx)
		if (pt === null) return null
		sumX += sign * scalar * pt.x
		sumY += sign * scalar * pt.y
		termCount += 1
		pos = coordBlk.endIdx
	}

	return termCount > 0 ? { x: sumX, y: sumY } : null
}

const resolveCircuitCoord = (
	rawInner: string,
	isRelative: boolean,
	lastPos: { readonly x: number; readonly y: number } | null,
	ctx: CircuitParseContext
): { readonly x: number; readonly y: number } | null => {
	const trimmed = rawInner.trim()
	if (trimmed.length === 0) return null

	if (trimmed.startsWith("$") && trimmed.endsWith("$") && trimmed.length > 2 && !isRelative) {
		return resolveCalcCircuitCoord(trimmed.slice(1, -1), lastPos, ctx)
	}

	const hvSplit = splitTopLevelTwoChar(trimmed, "-|")
	if (hvSplit !== null && !isRelative) {
		const left = resolveCircuitCoord(hvSplit[0], false, lastPos, ctx)
		const right = resolveCircuitCoord(hvSplit[1], false, lastPos, ctx)
		if (left !== null && right !== null) return { x: right.x, y: left.y }
		return null
	}
	const vhSplit = splitTopLevelTwoChar(trimmed, "|-")
	if (vhSplit !== null && !isRelative) {
		const left = resolveCircuitCoord(vhSplit[0], false, lastPos, ctx)
		const right = resolveCircuitCoord(vhSplit[1], false, lastPos, ctx)
		if (left !== null && right !== null) return { x: left.x, y: right.y }
		return null
	}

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

const MUX_UNIT = 0.42

const isMultiTerminalKind = (kind: CircuitNodeKind): boolean =>
	kind === "npn" ||
	kind === "pnp" ||
	kind === "nmos" ||
	kind === "pmos" ||
	kind === "op_amp" ||
	kind === "muxdemux"

const parseMuxDemuxSpecAndRegisterAnchors = (
	opts: string,
	atPos: { readonly x: number; readonly y: number },
	nodeName: string | undefined,
	ctx: CircuitParseContext
): CircuitMuxDemuxSpec => {
	let widthDefs = 3
	let lhDefs = 4
	let rhDefs = 4
	let nl = 2
	let nr = 1
	let nt = 0
	let nb = 0
	let extPinUnits = 0.4
	let fillColor: string | undefined
	let fillOpacity: number | undefined

	const onlyPins: Record<"left" | "right" | "top" | "bottom", Set<number> | null> = {
		left: null,
		right: null,
		top: null,
		bottom: null
	}
	const pinMap = new Map<string, CircuitMuxDemuxPinEntry>()

	const upsertPin = (
		side: "left" | "right" | "top" | "bottom",
		index: number,
		patch: Partial<CircuitMuxDemuxPinEntry>
	): void => {
		const key = `${side}:${index}`
		const existing = pinMap.get(key)
		pinMap.set(key, {
			side,
			index,
			...(existing ?? {}),
			...patch
		})
	}

	for (const rawTok of splitTopLevelCsv(opts)) {
		const eqIdx = rawTok.indexOf("=")
		if (eqIdx <= 0) continue
		const key = rawTok.slice(0, eqIdx).trim().toLowerCase().replace(/\s+/g, " ")
		const valRaw = unwrapOuterBraces(rawTok.slice(eqIdx + 1))

		if (key === "muxdemux def") {
			for (const entry of splitTopLevelCsv(valRaw)) {
				const subEq = entry.indexOf("=")
				if (subEq <= 0) continue
				const subKey = entry.slice(0, subEq).trim().toLowerCase()
				const num = evaluateTikzScalarExpr(entry.slice(subEq + 1).trim(), ctx.macros)
				if (num === null) continue
				if (subKey === "lh") lhDefs = Math.max(1, num)
				else if (subKey === "rh") rhDefs = Math.max(1, num)
				else if (subKey === "w") widthDefs = Math.max(1, num)
				else if (subKey === "nl") nl = Math.max(0, Math.round(num))
				else if (subKey === "nr") nr = Math.max(0, Math.round(num))
				else if (subKey === "nt") nt = Math.max(0, Math.round(num))
				else if (subKey === "nb") nb = Math.max(0, Math.round(num))
			}
			continue
		}

		if (key === "muxdemux label") {
			for (const entry of splitTopLevelCsv(valRaw)) {
				const subEq = entry.indexOf("=")
				if (subEq <= 0) continue
				const subKey = entry.slice(0, subEq).trim().toUpperCase()
				const subValRaw = unwrapOuterBraces(entry.slice(subEq + 1))
				const subVal = cleanCircuitLabelText(subValRaw) ?? subValRaw
				const innerMatch = /^([LRTB])(\d+)$/.exec(subKey)
				if (innerMatch !== null) {
					const dirChar = innerMatch[1]!
					const idx = Number(innerMatch[2]!)
					const side =
						dirChar === "L"
							? "left"
							: dirChar === "R"
								? "right"
								: dirChar === "T"
									? "top"
									: "bottom"
					upsertPin(side, idx, { innerLabel: subVal })
					continue
				}
				const outerMatch = /^([LR])([UD])(\d+)$/.exec(subKey)
				if (outerMatch !== null) {
					const side = outerMatch[1] === "L" ? "left" : "right"
					const outerPos = outerMatch[2] === "U" ? "above" : "below"
					const idx = Number(outerMatch[3]!)
					upsertPin(side, idx, { outerLabel: subVal, outerPos })
					continue
				}
				const tbOuterMatch = /^([TB])([LR])(\d+)$/.exec(subKey)
				if (tbOuterMatch !== null) {
					const side = tbOuterMatch[1] === "T" ? "top" : "bottom"
					const outerPos = tbOuterMatch[2] === "L" ? "left" : "right"
					const idx = Number(tbOuterMatch[3]!)
					upsertPin(side, idx, { outerLabel: subVal, outerPos })
				}
			}
			continue
		}

		if (key === "external pins width") {
			const num = evaluateTikzScalarExpr(valRaw, ctx.macros)
			if (num !== null && num >= 0) extPinUnits = num
			continue
		}

		const onlyMatch = /^draw only (left|right|top|bottom) pins$/.exec(key)
		if (onlyMatch !== null) {
			const side = onlyMatch[1] as "left" | "right" | "top" | "bottom"
			const set = new Set<number>()
			for (const numTok of splitTopLevelCsv(valRaw)) {
				const parsed = Number(numTok.trim())
				if (Number.isInteger(parsed) && parsed > 0) set.add(parsed)
			}
			onlyPins[side] = set
			continue
		}

		if (key === "circuitikz/muxdemuxes/fill" || key === "fill") {
			const resolved = resolveTikzColorSpec(valRaw, "fill")
			if (resolved.color !== undefined) {
				fillColor = resolved.color
				fillOpacity = resolved.opacity
			}
		}
	}

	const widthUnits = round2(widthDefs * MUX_UNIT)
	const leftHeightUnits = round2(lhDefs * MUX_UNIT)
	const rightHeightUnits = round2(rhDefs * MUX_UNIT)
	const halfW = widthUnits / 2
	const halfHL = leftHeightUnits / 2
	const halfHR = rightHeightUnits / 2
	const halfH = Math.max(halfHL, halfHR)

	if (nodeName !== undefined && nodeName.length > 0) {
		ctx.coords.set(`${nodeName}.center`, atPos)
		ctx.coords.set(`${nodeName}.north`, { x: atPos.x, y: atPos.y + halfH })
		ctx.coords.set(`${nodeName}.south`, { x: atPos.x, y: atPos.y - halfH })
		ctx.coords.set(`${nodeName}.east`, { x: atPos.x + halfW, y: atPos.y })
		ctx.coords.set(`${nodeName}.west`, { x: atPos.x - halfW, y: atPos.y })

		for (let k = 1; k <= nl; k += 1) {
			const y = atPos.y + halfHL - ((k - 0.5) / nl) * (2 * halfHL)
			ctx.coords.set(`${nodeName}.blpin ${k}`, { x: atPos.x - halfW, y })
			ctx.coords.set(`${nodeName}.lpin ${k}`, { x: atPos.x - halfW - extPinUnits, y })
		}
		for (let k = 1; k <= nr; k += 1) {
			const y = atPos.y + halfHR - ((k - 0.5) / nr) * (2 * halfHR)
			ctx.coords.set(`${nodeName}.brpin ${k}`, { x: atPos.x + halfW, y })
			ctx.coords.set(`${nodeName}.rpin ${k}`, { x: atPos.x + halfW + extPinUnits, y })
		}
		for (let k = 1; k <= nt; k += 1) {
			const x = atPos.x - halfW + ((k - 0.5) / nt) * (2 * halfW)
			ctx.coords.set(`${nodeName}.btpin ${k}`, { x, y: atPos.y + halfH })
			ctx.coords.set(`${nodeName}.tpin ${k}`, { x, y: atPos.y + halfH + extPinUnits })
		}
		for (let k = 1; k <= nb; k += 1) {
			const x = atPos.x - halfW + ((k - 0.5) / nb) * (2 * halfW)
			ctx.coords.set(`${nodeName}.bbpin ${k}`, { x, y: atPos.y - halfH })
			ctx.coords.set(`${nodeName}.bpin ${k}`, { x, y: atPos.y - halfH - extPinUnits })
		}
	}

	const pins: Array<CircuitMuxDemuxPinEntry> = []
	const sideCounts: ReadonlyArray<readonly ["left" | "right" | "top" | "bottom", number]> = [
		["left", nl],
		["right", nr],
		["top", nt],
		["bottom", nb]
	]
	for (const [side, count] of sideCounts) {
		const allowed = onlyPins[side]
		for (let k = 1; k <= count; k += 1) {
			if (allowed !== null && !allowed.has(k)) continue
			const entry = pinMap.get(`${side}:${k}`)
			pins.push(entry ?? { side, index: k })
		}
	}

	return {
		widthUnits,
		leftHeightUnits,
		rightHeightUnits,
		nl,
		nr,
		nt,
		nb,
		extPinUnits,
		...(fillColor !== undefined ? { fillColor } : {}),
		...(fillOpacity !== undefined ? { fillOpacity } : {}),
		pins
	}
}

const registerComponentAnchors = (
	kind: "npn" | "pnp" | "nmos" | "pmos" | "op_amp",
	nodeName: string,
	atPos: { readonly x: number; readonly y: number },
	mirrorX: boolean,
	ctx: CircuitParseContext
): void => {
	const sx = mirrorX ? -1 : 1
	if (kind === "npn" || kind === "pnp") {
		const bPt = { x: atPos.x - 0.84 * sx, y: atPos.y }
		const cPt = { x: atPos.x, y: atPos.y + 0.77 }
		const ePt = { x: atPos.x, y: atPos.y - 0.77 }
		ctx.coords.set(`${nodeName}.B`, bPt)
		ctx.coords.set(`${nodeName}.b`, bPt)
		ctx.coords.set(`${nodeName}.base`, bPt)
		ctx.coords.set(`${nodeName}.C`, cPt)
		ctx.coords.set(`${nodeName}.c`, cPt)
		ctx.coords.set(`${nodeName}.collector`, cPt)
		ctx.coords.set(`${nodeName}.E`, ePt)
		ctx.coords.set(`${nodeName}.e`, ePt)
		ctx.coords.set(`${nodeName}.emitter`, ePt)
		return
	}
	if (kind === "nmos" || kind === "pmos") {
		const gPt = { x: atPos.x - 0.84 * sx, y: atPos.y }
		const dPt = { x: atPos.x, y: atPos.y + 0.77 }
		const sPt = { x: atPos.x, y: atPos.y - 0.77 }
		ctx.coords.set(`${nodeName}.G`, gPt)
		ctx.coords.set(`${nodeName}.g`, gPt)
		ctx.coords.set(`${nodeName}.gate`, gPt)
		ctx.coords.set(`${nodeName}.D`, dPt)
		ctx.coords.set(`${nodeName}.d`, dPt)
		ctx.coords.set(`${nodeName}.drain`, dPt)
		ctx.coords.set(`${nodeName}.S`, sPt)
		ctx.coords.set(`${nodeName}.s`, sPt)
		ctx.coords.set(`${nodeName}.source`, sPt)
		return
	}
	const inMinus = { x: atPos.x - 0.85 * sx, y: atPos.y + 0.35 }
	const inPlus = { x: atPos.x - 0.85 * sx, y: atPos.y - 0.35 }
	const outPt = { x: atPos.x + 0.85 * sx, y: atPos.y }
	ctx.coords.set(`${nodeName}.-`, inMinus)
	ctx.coords.set(`${nodeName}.minus`, inMinus)
	ctx.coords.set(`${nodeName}.+`, inPlus)
	ctx.coords.set(`${nodeName}.plus`, inPlus)
	ctx.coords.set(`${nodeName}.out`, outPt)
}

const pushNodeFromOpts = (
	opts: string,
	labelRaw: string,
	atPos: { readonly x: number; readonly y: number },
	ctx: CircuitParseContext,
	nodeName?: string | undefined
): void => {
	const lower = opts.toLowerCase()
	const optLabel = parseTikzLabelOption(opts)
	const explicitLabel = cleanCircuitLabelText(labelRaw)
	const label =
		explicitLabel ?? (optLabel.label !== undefined ? cleanCircuitLabelText(optLabel.label) : undefined)
	const posDir = optLabel.labelPos ?? parseTikzPosFromOptions(opts)
	const mirrorX = /\bxscale\s*=\s*-1\b/.test(lower) || /\bmirror\b/.test(lower)
	const bold = /\\bf(?:series)?\b/i.test(opts)

	if (/\bmuxdemux\b/.test(lower)) {
		const muxdemux = parseMuxDemuxSpecAndRegisterAnchors(opts, atPos, nodeName, ctx)
		ctx.nodes.push({
			id: `n_${ctx.nodes.length + 1}`,
			kind: "muxdemux",
			x: atPos.x,
			y: atPos.y,
			...(label !== undefined ? { label } : {}),
			...(posDir !== undefined ? { labelPos: posDir } : {}),
			...(mirrorX ? { mirrorX } : {}),
			...(bold ? { bold } : {}),
			muxdemux
		})
		return
	}

	const componentMatch: "npn" | "pnp" | "nmos" | "pmos" | "op_amp" | null = /\bnpn\b/.test(lower)
		? "npn"
		: /\bpnp\b/.test(lower)
			? "pnp"
			: /\bnmos\b/.test(lower)
				? "nmos"
				: /\bpmos\b/.test(lower)
					? "pmos"
					: /\bop\s+amp\b|\bop_amp\b/.test(lower)
						? "op_amp"
						: null
	if (componentMatch !== null) {
		if (nodeName !== undefined && nodeName.length > 0) {
			registerComponentAnchors(componentMatch, nodeName, atPos, mirrorX, ctx)
		}
		ctx.nodes.push({
			id: `n_${ctx.nodes.length + 1}`,
			kind: componentMatch,
			x: atPos.x,
			y: atPos.y,
			...(label !== undefined ? { label } : {}),
			...(posDir !== undefined ? { labelPos: posDir } : {}),
			...(mirrorX ? { mirrorX } : {})
		})
		return
	}

	if (/\bground\b|\btlground\b|\brground\b/.test(lower)) {
		ctx.nodes.push({
			id: `n_${ctx.nodes.length + 1}`,
			kind: "ground",
			x: atPos.x,
			y: atPos.y,
			...(label !== undefined ? { label } : {}),
			...(posDir !== undefined ? { labelPos: posDir } : {})
		})
		return
	}
	if (/\bvcc\b/.test(lower)) {
		ctx.nodes.push({
			id: `n_${ctx.nodes.length + 1}`,
			kind: "vcc",
			x: atPos.x,
			y: atPos.y,
			...(label !== undefined ? { label } : {}),
			...(posDir !== undefined ? { labelPos: posDir } : {})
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
			...(posDir !== undefined ? { labelPos: posDir } : {}),
			...(bold ? { bold } : {})
		})
	}
}

const hasWordBoundaryBefore = (src: string, idx: number): boolean =>
	idx === 0 || !/[A-Za-z0-9_\\]/.test(src[idx - 1]!)

const parseCircuitDrawPath = (
	body: string,
	ctx: CircuitParseContext,
	defaultStrokeWidth?: number
): void => {
	let pos = 0
	let lastPos: { readonly x: number; readonly y: number } | null = null
	let subpathStartPos: { readonly x: number; readonly y: number } | null = null
	let connector: { readonly mode: "line" | "hv" | "vh" | "to"; readonly toSpec?: ParsedToSpec } | null = null

	const emitCornerWire = (
		from: { readonly x: number; readonly y: number },
		corner: { readonly x: number; readonly y: number },
		to: { readonly x: number; readonly y: number }
	): void => {
		ctx.dipoles.push(
			{
				id: `d_${ctx.dipoles.length + 1}`,
				kind: "wire",
				fromX: from.x,
				fromY: from.y,
				toX: corner.x,
				toY: corner.y,
				...(defaultStrokeWidth !== undefined ? { strokeWidth: defaultStrokeWidth } : {})
			},
			{
				id: `d_${ctx.dipoles.length + 2}`,
				kind: "wire",
				fromX: corner.x,
				fromY: corner.y,
				toX: to.x,
				toY: to.y,
				...(defaultStrokeWidth !== undefined ? { strokeWidth: defaultStrokeWidth } : {})
			}
		)
	}

	const emitConnection = (
		from: { readonly x: number; readonly y: number },
		to: { readonly x: number; readonly y: number },
		activeConn: NonNullable<typeof connector>
	): void => {
		if (activeConn.mode === "hv") {
			emitCornerWire(from, { x: to.x, y: from.y }, to)
			return
		}
		if (activeConn.mode === "vh") {
			emitCornerWire(from, { x: from.x, y: to.y }, to)
			return
		}
		const spec = activeConn.toSpec
		if (spec?.name !== undefined && spec.name.length > 0) {
			const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
			ctx.coords.set(spec.name, mid)
			ctx.coords.set(`${spec.name}.center`, mid)
			ctx.coords.set(`${spec.name}.midtap`, mid)
			ctx.coords.set(`${spec.name}.left`, from)
			ctx.coords.set(`${spec.name}.right`, to)
			ctx.coords.set(`${spec.name}.north`, { x: mid.x, y: Math.max(from.y, to.y) })
			ctx.coords.set(`${spec.name}.south`, { x: mid.x, y: Math.min(from.y, to.y) })
			ctx.coords.set(`${spec.name}.east`, { x: Math.max(from.x, to.x), y: mid.y })
			ctx.coords.set(`${spec.name}.west`, { x: Math.min(from.x, to.x), y: mid.y })
		}
		ctx.dipoles.push({
			id: `d_${ctx.dipoles.length + 1}`,
			kind: spec?.kind ?? "wire",
			fromX: from.x,
			fromY: from.y,
			toX: to.x,
			toY: to.y,
			...(spec?.label !== undefined ? { label: spec.label } : {}),
			...(spec?.labelSide !== undefined ? { labelSide: spec.labelSide } : {}),
			...(spec?.currentLabel !== undefined ? { currentLabel: spec.currentLabel } : {}),
			...(spec?.currentDir !== undefined ? { currentDir: spec.currentDir } : {}),
			...(spec?.currentSide !== undefined ? { currentSide: spec.currentSide } : {}),
			...(spec?.voltageLabel !== undefined ? { voltageLabel: spec.voltageLabel } : {}),
			...(spec?.voltageSide !== undefined ? { voltageSide: spec.voltageSide } : {}),
			...(spec?.invert ? { invert: true } : {}),
			...(spec?.filled ? { filled: true } : {}),
			...(defaultStrokeWidth !== undefined ? { strokeWidth: defaultStrokeWidth } : {}),
			...(spec?.meterText !== undefined ? { meterText: spec.meterText } : {}),
			...(spec?.meterArrow ? { meterArrow: true } : {}),
			...(spec?.style !== undefined ? { style: spec.style } : {}),
			...(spec?.startPole !== undefined ? { startPole: spec.startPole } : {}),
			...(spec?.endPole !== undefined ? { endPole: spec.endPole } : {})
		})
	}

	while (pos < body.length) {
		pos = skipWhitespace(body, pos)
		if (pos >= body.length || body[pos] === ";") break

		if (body[pos] === "[") {
			const optBlk = extractBalancedBlock(body, pos, "[", "]")
			if (optBlk !== null) {
				pos = optBlk.endIdx
				continue
			}
		}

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
		if (
			body.startsWith("to", pos) &&
			hasWordBoundaryBefore(body, pos) &&
			!/[A-Za-z0-9_]/.test(body[pos + 2] ?? "")
		) {
			const optRes = consumeBracketOptions(body, pos + 2)
			connector = { mode: "to", toSpec: parseCircuitToOptions(optRes.opts) }
			pos = optRes.nextPos
			continue
		}
		if (
			body.startsWith("cycle", pos) &&
			hasWordBoundaryBefore(body, pos) &&
			!/[A-Za-z0-9_]/.test(body[pos + 5] ?? "")
		) {
			if (lastPos !== null && subpathStartPos !== null) {
				emitConnection(lastPos, subpathStartPos, connector ?? { mode: "line" })
			}
			connector = null
			subpathStartPos = null
			pos += 5
			continue
		}
		if (
			body.startsWith("node", pos) &&
			hasWordBoundaryBefore(body, pos) &&
			!/[A-Za-z0-9_]/.test(body[pos + 4] ?? "")
		) {
			pos = skipWhitespace(body, pos + 4)
			let nodeOpts = ""
			let nodeName: string | undefined
			let nodePosTarget = lastPos
			for (let pass = 0; pass < 3; pass += 1) {
				pos = skipWhitespace(body, pos)
				if (body[pos] === "[") {
					const optBlk = extractBalancedBlock(body, pos, "[", "]")
					if (optBlk !== null) {
						nodeOpts = nodeOpts.length > 0 ? `${nodeOpts}, ${optBlk.content}` : optBlk.content
						pos = optBlk.endIdx
						continue
					}
				}
				if (body[pos] === "(") {
					const nameBlk = extractBalancedBlock(body, pos, "(", ")")
					if (nameBlk !== null) {
						nodeName = nameBlk.content.trim()
						pos = nameBlk.endIdx
						continue
					}
				}
				if (body.startsWith("at", pos) && !/[A-Za-z0-9_]/.test(body[pos + 2] ?? "")) {
					pos = skipWhitespace(body, pos + 2)
					if (body[pos] === "(") {
						const atBlk = extractBalancedBlock(body, pos, "(", ")")
						if (atBlk !== null) {
							nodePosTarget = resolveCircuitCoord(atBlk.content, false, lastPos, ctx) ?? nodePosTarget
							pos = atBlk.endIdx
							continue
						}
					}
				}
				break
			}
			pos = skipWhitespace(body, pos)
			let labelRaw = ""
			if (body[pos] === "{") {
				const lblBlk = extractBalancedBlock(body, pos, "{", "}")
				if (lblBlk !== null) {
					labelRaw = lblBlk.content
					pos = lblBlk.endIdx
				}
			}
			if (nodePosTarget !== null) {
				if (nodeName !== undefined && nodeName.length > 0) {
					ctx.coords.set(nodeName, nodePosTarget)
				}
				pushNodeFromOpts(nodeOpts, labelRaw, nodePosTarget, ctx, nodeName)
			}
			continue
		}
		if (
			body.startsWith("coordinate", pos) &&
			hasWordBoundaryBefore(body, pos) &&
			!/[A-Za-z0-9_]/.test(body[pos + 10] ?? "")
		) {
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
			} else {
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
		let pos = "\\node".length
		let nodeOpts = ""
		let nodeName: string | undefined
		let coord: { readonly x: number; readonly y: number } | null = null
		for (let pass = 0; pass < 3; pass += 1) {
			pos = skipWhitespace(cleaned, pos)
			if (cleaned[pos] === "[") {
				const optBlk = extractBalancedBlock(cleaned, pos, "[", "]")
				if (optBlk !== null) {
					nodeOpts = nodeOpts.length > 0 ? `${nodeOpts}, ${optBlk.content}` : optBlk.content
					pos = optBlk.endIdx
					continue
				}
			}
			if (cleaned[pos] === "(") {
				const nameBlk = extractBalancedBlock(cleaned, pos, "(", ")")
				if (nameBlk !== null) {
					nodeName = nameBlk.content.trim()
					pos = nameBlk.endIdx
					continue
				}
			}
			if (cleaned.startsWith("at", pos) && !/[A-Za-z0-9_]/.test(cleaned[pos + 2] ?? "")) {
				pos = skipWhitespace(cleaned, pos + 2)
				if (cleaned[pos] === "(") {
					const atBlk = extractBalancedBlock(cleaned, pos, "(", ")")
					if (atBlk !== null) {
						coord = resolveCircuitCoord(atBlk.content, false, null, ctx)
						pos = atBlk.endIdx
						continue
					}
				}
			}
			break
		}
		pos = skipWhitespace(cleaned, pos)
		if (coord !== null) {
			if (nodeName !== undefined && nodeName.length > 0) {
				ctx.coords.set(nodeName, coord)
			}
			const lblBlk = cleaned[pos] === "{" ? extractBalancedBlock(cleaned, pos, "{", "}") : null
			pushNodeFromOpts(nodeOpts, lblBlk?.content ?? "", coord, ctx, nodeName)
		}
		return
	}

	const drawMatch = /^\\(?:draw|path)(?=\s|\[|\()/.exec(cleaned)
	if (drawMatch !== null) {
		const optRes = consumeBracketOptions(cleaned, drawMatch[0].length)
		const optLower = optRes.opts.toLowerCase()
		const drawStrokeWidth = /\bultra\s+thick\b/.test(optLower)
			? 2.8
			: /\bvery\s+thick\b/.test(optLower)
				? 2.4
				: /\bthick\b/.test(optLower)
					? 2.1
					: /\bsemithick\b/.test(optLower)
						? 1.75
						: /\bthin\b/.test(optLower)
							? 1.15
							: undefined
		parseCircuitDrawPath(cleaned.slice(optRes.nextPos).trim(), ctx, drawStrokeWidth)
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

	let minRawX = Number.POSITIVE_INFINITY
	let maxRawX = Number.NEGATIVE_INFINITY
	let minRawY = Number.POSITIVE_INFINITY
	let maxRawY = Number.NEGATIVE_INFINITY
	for (const d of ctx.dipoles) {
		minRawX = Math.min(minRawX, d.fromX, d.toX)
		maxRawX = Math.max(maxRawX, d.fromX, d.toX)
		minRawY = Math.min(minRawY, d.fromY, d.toY)
		maxRawY = Math.max(maxRawY, d.fromY, d.toY)
	}
	for (const n of ctx.nodes) {
		if (n.kind === "muxdemux" && n.muxdemux !== undefined) {
			const halfW = n.muxdemux.widthUnits / 2 + n.muxdemux.extPinUnits
			const halfH =
				Math.max(n.muxdemux.leftHeightUnits, n.muxdemux.rightHeightUnits) / 2 +
				n.muxdemux.extPinUnits
			minRawX = Math.min(minRawX, n.x - halfW)
			maxRawX = Math.max(maxRawX, n.x + halfW)
			minRawY = Math.min(minRawY, n.y - halfH)
			maxRawY = Math.max(maxRawY, n.y + halfH)
		} else if (isMultiTerminalKind(n.kind)) {
			minRawX = Math.min(minRawX, n.x - 0.85)
			maxRawX = Math.max(maxRawX, n.x + 0.85)
			minRawY = Math.min(minRawY, n.y - 0.77)
			maxRawY = Math.max(maxRawY, n.y + 0.77)
		} else {
			minRawX = Math.min(minRawX, n.x)
			maxRawX = Math.max(maxRawX, n.x)
			minRawY = Math.min(minRawY, n.y)
			maxRawY = Math.max(maxRawY, n.y)
		}
	}

	const spanX = Math.max(1, maxRawX - minRawX)
	const spanY = Math.max(1, maxRawY - minRawY)
	const pxPerUnit = Math.min(78, Math.max(52, Math.min(340 / spanX, 220 / spanY)))

	const toSvgX = (x: number): number => round1((x - minRawX) * pxPerUnit + 68)
	const toSvgY = (y: number): number => round1((maxRawY - y) * pxPerUnit + 48)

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
		y: toSvgY(n.y),
		...(isMultiTerminalKind(n.kind) ? { scale: round1(pxPerUnit) } : {})
	}))

	let vbMinX = 0
	let vbMinY = 0
	let vbMaxX = spanX * pxPerUnit + 136
	let vbMaxY = spanY * pxPerUnit + 96

	for (const n of scaledNodes) {
		if (n.label === undefined) continue
		const lines = n.label.split("\n")
		const maxLineChars = lines.reduce((acc, line) => Math.max(acc, line.length), 0)
		const estWidth = maxLineChars * 8.2 + 20
		const estHeight = lines.length * 19 + 14
		const pos = n.labelPos ?? (n.kind === "label" ? "center" : "top")
		if (pos === "right" || pos === "top-right" || pos === "bottom-right") {
			vbMaxX = Math.max(vbMaxX, n.x + 10 + estWidth)
		} else if (pos === "left" || pos === "top-left" || pos === "bottom-left") {
			vbMinX = Math.min(vbMinX, n.x - 10 - estWidth)
		} else {
			vbMinX = Math.min(vbMinX, n.x - estWidth / 2)
			vbMaxX = Math.max(vbMaxX, n.x + estWidth / 2)
		}
		if (pos === "bottom" || pos === "bottom-left" || pos === "bottom-right") {
			vbMaxY = Math.max(vbMaxY, n.y + 14 + estHeight)
		} else if (pos === "top" || pos === "top-left" || pos === "top-right") {
			vbMinY = Math.min(vbMinY, n.y - 10 - estHeight)
		} else {
			vbMinY = Math.min(vbMinY, n.y - estHeight / 2)
			vbMaxY = Math.max(vbMaxY, n.y + estHeight / 2)
		}
	}

	const finalMinX = round1(vbMinX)
	const finalMinY = round1(vbMinY)
	const svgWidth = round1(vbMaxX - finalMinX)
	const svgHeight = round1(vbMaxY - finalMinY)

	return {
		ok: true,
		spec: {
			_tag: "physics-diagram",
			diagramKind: "circuit",
			elements: [],
			circuitStyle,
			circuitViewBox: {
				minX: finalMinX,
				minY: finalMinY,
				width: svgWidth,
				height: svgHeight
			},
			circuitDipoles: scaledDipoles,
			...(scaledNodes.length > 0 ? { circuitNodes: scaledNodes } : {})
		}
	}
}
