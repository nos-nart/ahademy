import {
	extractBalancedBlock,
	MAX_TIKZ_INPUT_CHARS,
	resolveTikzColorSpec,
	skipWhitespace,
	splitTopLevelByChar
} from "./tikz-lexer"
import type { Chem2DAtomPoint, Chem2DBondSegment, Chem2DLayout } from "./types"

type ChemBondKind = NonNullable<Chem2DBondSegment["bondKind"]>
type SchemeArrowKind = NonNullable<Chem2DLayout["schemeArrows"]>[number]["kind"]

interface ParsedChemAtom {
	readonly symbol: string
	readonly displayLabel: string
	readonly showLabel: boolean
	readonly charge: number
	readonly x: number
	readonly y: number
}

interface ParsedChemBond {
	readonly from: number
	readonly to: number
	readonly order: 1 | 2 | 3
	readonly inRing: boolean
	readonly bondKind: ChemBondKind
	readonly doubleSide?: "center" | "left" | "right" | undefined
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
}

interface ParsedAnnotation {
	readonly x: number
	readonly y: number
	readonly text: string
	readonly fontSize?: number | undefined
	readonly tone?: "default" | "muted" | undefined
	readonly rotateDeg?: number | undefined
}

interface ParsedRingCircle {
	readonly cx: number
	readonly cy: number
	readonly r: number
}

interface HookEntry {
	readonly atomIdx: number
	readonly bondKind: ChemBondKind
	readonly order: 1 | 2 | 3
}

interface MoleculeParseState {
	readonly atoms: Array<ParsedChemAtom>
	readonly bonds: Array<ParsedChemBond>
	readonly ringCircles: Array<ParsedRingCircle>
	readonly annotations: Array<ParsedAnnotation>
	readonly hooks: Map<string, Array<HookEntry>>
}

const SUBSCRIPT_CHAR_MAP: Readonly<Record<string, string>> = {
	"0": "₀",
	"1": "₁",
	"2": "₂",
	"3": "₃",
	"4": "₄",
	"5": "₅",
	"6": "₆",
	"7": "₇",
	"8": "₈",
	"9": "₉",
	"+": "₊",
	"-": "₋"
}

const SUPERSCRIPT_CHAR_MAP: Readonly<Record<string, string>> = {
	"0": "⁰",
	"1": "¹",
	"2": "²",
	"3": "³",
	"4": "⁴",
	"5": "⁵",
	"6": "⁶",
	"7": "⁷",
	"8": "⁸",
	"9": "⁹",
	"+": "⁺",
	"-": "⁻",
	o: "°"
}

const BASE_BOND_LEN = 38
const MAX_RING_SIDES = 24
const MAX_PARSE_DEPTH = 24
const MAX_CHEMFIG_ATOMS = 256
const MAX_EXPANDED_CHEMFIG_LEN = 8192
const round2 = (n: number): number => Math.round(n * 100) / 100
const round3 = (n: number): number => Math.round(n * 1000) / 1000

/** Detects whether raw chemistry text uses TeX `chemfig` / `\schemestart` syntax. */
export function isChemfigCode(raw: string): boolean {
	return /\\(?:chemfig|schemestart|chemname|setchemfig|definesubmol)\b/.test(raw)
}

const stripCommandWithBracedArg = (src: string, cmdPattern: RegExp): string => {
	let working = src
	let safety = 0
	while (safety < 32) {
		safety += 1
		const m = cmdPattern.exec(working)
		if (m === null) break
		let pos = skipWhitespace(working, m.index + m[0].length)
		if (working[pos] === "[") {
			const opt = extractBalancedBlock(working, pos, "[", "]")
			if (opt !== null) pos = skipWhitespace(working, opt.endIdx)
		}
		if (working[pos] === "{") {
			const blk = extractBalancedBlock(working, pos, "{", "}")
			if (blk !== null) {
				working = `${working.slice(0, m.index)} ${working.slice(blk.endIdx)}`
				continue
			}
		}
		break
	}
	return working
}

const SUBMOL_NAME_REGEX = /^[A-Za-z0-9_-]+$/
const escapeRegexLiteral = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const stripCommentsAndPreamble = (
	raw: string
): { readonly cleaned: string; readonly submols: ReadonlyMap<string, string> } => {
	const submols = new Map<string, string>()
	const lines = raw.split(/\r?\n/).map((line) => {
		let escaped = false
		for (let i = 0; i < line.length; i += 1) {
			const ch = line[i]
			if (ch === "\\" && !escaped) {
				escaped = true
				continue
			}
			if (ch === "%" && !escaped) {
				return line.slice(0, i).trim()
			}
			escaped = false
		}
		return line.trim()
	})

	let body = lines.filter((l) => l.length > 0).join(" ")
	body = stripCommandWithBracedArg(
		body,
		/\\(?:documentclass|usepackage|setchemfig|begin\{document\}|end\{document\})(?![A-Za-z])/
	)
	body = body.replace(/\\(?:begin|end)\{document\}/g, " ")

	// Extract \definesubmol{name}{body} or \definesubmol\name{body}
	let safety = 0
	while (safety < 32) {
		safety += 1
		const m = /\\definesubmol\s*/.exec(body)
		if (m === null) break
		let pos = m.index + m[0].length
		let subName = ""
		if (body[pos] === "{") {
			const b = extractBalancedBlock(body, pos, "{", "}")
			if (b === null) break
			subName = b.content.trim().replace(/^!/, "")
			pos = skipWhitespace(body, b.endIdx)
		} else if (body[pos] === "\\" || body[pos] === "!") {
			const nm = /^[!\\]?([A-Za-z0-9_-]+)/.exec(body.slice(pos))
			if (nm === null) break
			subName = nm[1]!
			pos = skipWhitespace(body, pos + nm[0].length)
		} else {
			break
		}
		const valBlk = body[pos] === "{" ? extractBalancedBlock(body, pos, "{", "}") : null
		if (valBlk === null) break
		if (SUBMOL_NAME_REGEX.test(subName)) {
			submols.set(subName, valBlk.content.trim())
		}
		body = `${body.slice(0, m.index)} ${body.slice(valBlk.endIdx)}`
	}

	return { cleaned: body.trim(), submols }
}

const mapSubOrSup = (text: string, map: Readonly<Record<string, string>>): string => {
	let out = ""
	for (const ch of text.trim()) {
		out += map[ch] ?? ch
	}
	return out
}

const replaceCommonTexSymbols = (text: string): string =>
	text
		.replace(/\$/g, "")
		.replace(/\\(?:mathrm|text|mathbf|mathit|chemrel)\s*\{([^{}]*)\}/g, "$1")
		.replace(/\\circ\b/g, "°")
		.replace(/\\Delta\b/g, "Δ")
		.replace(/\\oplus\b/g, "⊕")
		.replace(/\\ominus\b/g, "⊖")
		.replace(/\\cdot\b/g, "·")
		.replace(/\\times\b/g, "×")
		.replace(/\\pm\b/g, "±")
		.replace(/\\rightarrow\b|\\to\b/g, "→")
		.replace(/\\rightleftharpoons\b/g, "⇌")
		.replace(/_\{([^{}]+)\}/g, (_m, inner: string) => mapSubOrSup(inner, SUBSCRIPT_CHAR_MAP))
		.replace(/_([A-Za-z0-9+-])/g, (_m, ch: string) => SUBSCRIPT_CHAR_MAP[ch] ?? ch)
		.replace(/\^\{([^{}]+)\}/g, (_m, inner: string) => mapSubOrSup(inner, SUPERSCRIPT_CHAR_MAP))
		.replace(/\^([A-Za-z0-9+-])/g, (_m, ch: string) => SUPERSCRIPT_CHAR_MAP[ch] ?? ch)
		.replace(/\\/g, "")
		.replace(/[{}|]/g, "")

const formatChemfigAtomText = (raw: string): string => {
	const trimmed = raw.trim()
	if (trimmed.length === 0) return ""
	return replaceCommonTexSymbols(trimmed.replace(/\s+/g, "")).trim()
}

const formatChemfigLabelText = (raw: string): string => {
	const trimmed = raw.trim()
	if (trimmed.length === 0) return ""
	return replaceCommonTexSymbols(trimmed).replace(/\s+/g, " ").trim()
}

const detectAtomSymbolAndCharge = (displayLabel: string): { symbol: string; charge: number } => {
	const reversedHydride = /^H[₀-₉0-9]*(O|N|S|P|C)[⁺⁻₀-₉0-9]*$/.exec(displayLabel)
	const symbolMatch = /^[A-Z][a-z]?/.exec(displayLabel)
	const symbol =
		reversedHydride?.[1] ??
		symbolMatch?.[0] ??
		(displayLabel.length > 0 ? displayLabel[0]!.toUpperCase() : "C")
	const charge = displayLabel.includes("⁺") ? 1 : displayLabel.includes("⁻") ? -1 : 0
	return { symbol, charge }
}

const matchBondToken = (
	src: string,
	pos: number
): { readonly kind: ChemBondKind; readonly order: 1 | 2 | 3; readonly length: number } | null => {
	if (pos >= src.length) return null
	const two = src.slice(pos, pos + 2)
	if (two === "<:") return { kind: "dash_out", order: 1, length: 2 }
	if (two === ">:") return { kind: "dash_in", order: 1, length: 2 }
	if (two === "<|") return { kind: "wedge_out", order: 1, length: 2 }
	if (two === ">|") return { kind: "wedge_in", order: 1, length: 2 }

	const one = src[pos]
	if (one === "-") return { kind: "single", order: 1, length: 1 }
	if (one === "=") return { kind: "double", order: 2, length: 1 }
	if (one === "~") return { kind: "triple", order: 3, length: 1 }
	if (one === "<") return { kind: "wedge_out", order: 1, length: 1 }
	if (one === ">") return { kind: "wedge_in", order: 1, length: 1 }
	return null
}

const parseBondBracketSpec = (
	rawOpts: string,
	defaultAngleDeg: number,
	relativeBaseAngleDeg = defaultAngleDeg
): {
	readonly angleDeg: number
	readonly lenPx: number
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
} => {
	const parts = splitTopLevelByChar(rawOpts, ",")
	const angleSlot = (parts[0] ?? "").trim()
	const lenSlot = (parts[1] ?? "").trim()

	let angleDeg = defaultAngleDeg
	if (angleSlot.startsWith("::")) {
		const rel = Number(angleSlot.slice(2).trim())
		if (Number.isFinite(rel)) {
			const normalizedRel = rel % 360
			angleDeg = (relativeBaseAngleDeg + normalizedRel) % 360
		}
	} else if (angleSlot.startsWith(":")) {
		const abs = Number(angleSlot.slice(1).trim())
		if (Number.isFinite(abs)) angleDeg = abs % 360
	} else if (angleSlot.length > 0) {
		const step = Number(angleSlot)
		if (Number.isFinite(step)) angleDeg = (step % 8) * 45
	}

	let lenPx = BASE_BOND_LEN
	if (lenSlot.length > 0) {
		const mult = Number(lenSlot)
		if (Number.isFinite(mult) && mult > 0) {
			const clampedMult = Math.min(20, Math.max(0.1, mult))
			lenPx = BASE_BOND_LEN * clampedMult
		}
	}

	let strokeColor: string | undefined
	let strokeWidth: number | undefined
	if (parts.length > 4) {
		for (const optTok of parts.slice(4)) {
			const trimmed = optTok.trim()
			if (trimmed.length === 0) continue
			const eqIdx = trimmed.indexOf("=")
			if (eqIdx > 0) {
				const k = trimmed.slice(0, eqIdx).trim().toLowerCase().replace(/\s+/g, " ")
				const v = trimmed.slice(eqIdx + 1).trim()
				if (k === "draw" || k === "color") {
					const resolved = resolveTikzColorSpec(v, "stroke")
					if (resolved.color !== undefined) strokeColor = resolved.color
				} else if (k === "line width") {
					const ptMatch = /^([0-9]+(?:\.[0-9]+)?)\s*(pt|px|mm)?$/i.exec(v)
					if (ptMatch !== null) {
						const rawVal = Number(ptMatch[1]!)
						const unit = (ptMatch[2] ?? "pt").toLowerCase()
						const px = unit === "px" ? rawVal : unit === "mm" ? rawVal * 2.83 : rawVal * 1.45
						strokeWidth = Math.round(Math.max(1.2, Math.min(4.5, px)) * 100) / 100
					}
				}
				continue
			}
			const lower = trimmed.toLowerCase().replace(/\s+/g, " ")
			if (lower === "ultra thick") strokeWidth = 3
			else if (lower === "very thick") strokeWidth = 2.6
			else if (lower === "thick") strokeWidth = 2.2
			else {
				const resolved = resolveTikzColorSpec(trimmed, "stroke")
				if (resolved.color !== undefined) strokeColor = resolved.color
			}
		}
	}

	return {
		angleDeg,
		lenPx,
		...(strokeColor !== undefined ? { strokeColor } : {}),
		...(strokeWidth !== undefined ? { strokeWidth } : {})
	}
}

const isAtomDelimiter = (ch: string): boolean =>
	ch === "-" ||
	ch === "=" ||
	ch === "~" ||
	ch === "<" ||
	ch === ">" ||
	ch === "(" ||
	ch === ")" ||
	ch === "[" ||
	ch === "]" ||
	ch === "*" ||
	ch === "?" ||
	/\s/.test(ch)

const formatChargeGlyphText = (raw: string): string =>
	formatChemfigAtomText(
		raw
			.trim()
			.replace(/\\:/g, "∶")
			.replace(/\\\./g, "•")
			.replace(/\\\|/g, "|")
	)

const readChemfigAtomGroup = (
	src: string,
	startPos: number,
	state: MoleculeParseState,
	anchorX: number,
	anchorY: number
): {
	readonly nextPos: number
	readonly symbol: string
	readonly displayLabel: string
	readonly charge: number
	readonly showLabel: boolean
} => {
	let pos = startPos
	let labelParts = ""

	while (pos < src.length) {
		const ch = src[pos]!
		if (isAtomDelimiter(ch)) break

		// TikZ node anchor @{name}
		if (ch === "@" && src[pos + 1] === "{") {
			const anchorBlk = extractBalancedBlock(src, pos + 1, "{", "}")
			if (anchorBlk === null) break
			pos = anchorBlk.endIdx
			continue
		}

		if (src.startsWith("\\charge", pos) && !/[A-Za-z]/.test(src[pos + 7] ?? "")) {
			let scan = skipWhitespace(src, pos + 7)
			while (src[scan] === "[") {
				const opt = extractBalancedBlock(src, scan, "[", "]")
				if (opt === null) break
				scan = skipWhitespace(src, opt.endIdx)
			}
			const specBlk = src[scan] === "{" ? extractBalancedBlock(src, scan, "{", "}") : null
			if (specBlk !== null) {
				scan = skipWhitespace(src, specBlk.endIdx)
				const baseBlk = src[scan] === "{" ? extractBalancedBlock(src, scan, "{", "}") : null
				if (baseBlk !== null) {
					labelParts += formatChemfigAtomText(baseBlk.content)
					for (const entry of splitTopLevelByChar(specBlk.content, ",")) {
						const trimmedEntry = entry.trim()
						if (trimmedEntry.length === 0) continue
						const eqIdx = trimmedEntry.indexOf("=")
						const colonIdx = trimmedEntry.indexOf(":")
						let head = ""
						let rawChargeVal = ""
						if (eqIdx >= 0) {
							head = trimmedEntry.slice(0, eqIdx).trim()
							rawChargeVal = trimmedEntry.slice(eqIdx + 1)
						} else if (colonIdx >= 0) {
							head = trimmedEntry.slice(0, colonIdx).trim()
							rawChargeVal = trimmedEntry.slice(colonIdx + 1)
						}
						const degNum = Number((head.split(":")[0] ?? "").replace(/[^\d.+-]/g, ""))
						const resolvedDeg = Number.isFinite(degNum) ? degNum : 45
						const chargeText = formatChargeGlyphText(rawChargeVal)
						if (chargeText.length > 0) {
							const rad = (resolvedDeg * Math.PI) / 180
							state.annotations.push({
								x: round2(anchorX + Math.cos(rad) * 14),
								y: round2(anchorY - Math.sin(rad) * 14),
								text: chargeText,
								...(chargeText === "∶"
									? { rotateDeg: round2(-resolvedDeg), fontSize: 13, tone: "default" as const }
									: {})
							})
						}
					}
					pos = baseBlk.endIdx
					continue
				}
			}
		}

		if (src.startsWith("\\lewis", pos) && !/[A-Za-z]/.test(src[pos + 6] ?? "")) {
			let scan = skipWhitespace(src, pos + 6)
			while (src[scan] === "[") {
				const opt = extractBalancedBlock(src, scan, "[", "]")
				if (opt === null) break
				scan = skipWhitespace(src, opt.endIdx)
			}
			const lewisBlk = src[scan] === "{" ? extractBalancedBlock(src, scan, "{", "}") : null
			if (lewisBlk !== null) {
				const parts = splitTopLevelByChar(lewisBlk.content, ",")
				const angleTokens = (parts[0] ?? "").split(":").map((t) => t.trim()).filter(Boolean)
				const atomPart = parts.slice(1).join(",")
				labelParts += formatChemfigAtomText(atomPart)
				for (const tok of angleTokens) {
					const step = Number(tok)
					if (Number.isFinite(step)) {
						const deg = step * 45
						const rad = (deg * Math.PI) / 180
						state.annotations.push({
							x: round2(anchorX + Math.cos(rad) * 13),
							y: round2(anchorY - Math.sin(rad) * 13),
							text: "∶",
							rotateDeg: round2(-deg),
							fontSize: 13,
							tone: "default"
						})
					}
				}
				pos = lewisBlk.endIdx
				continue
			}
		}

		if (src.startsWith("\\chemabove", pos) || src.startsWith("\\chembelow", pos)) {
			const isBelow = src.startsWith("\\chembelow", pos)
			let scan = pos + 10
			const arg1 = src[scan] === "{" ? extractBalancedBlock(src, scan, "{", "}") : null
			if (arg1 !== null) {
				scan = skipWhitespace(src, arg1.endIdx)
				const arg2 = src[scan] === "{" ? extractBalancedBlock(src, scan, "{", "}") : null
				if (arg2 !== null) {
					labelParts += formatChemfigAtomText(arg1.content)
					const overText = formatChemfigAtomText(arg2.content)
					if (overText.length > 0) {
						state.annotations.push({
							x: round2(anchorX),
							y: round2(anchorY + (isBelow ? 14 : -14)),
							text: overText
						})
					}
					pos = arg2.endIdx
					continue
				}
			}
		}

		// Preserve unbraced negative/positive charge after ^ or _ (e.g., COO^-, SO_4^2-)
		if ((ch === "^" || ch === "_") && pos + 1 < src.length) {
			const nextCh = src[pos + 1]!
			if (nextCh === "{" ) {
				const blk = extractBalancedBlock(src, pos + 1, "{", "}")
				if (blk !== null) {
					labelParts += src.slice(pos, blk.endIdx)
					pos = blk.endIdx
					continue
				}
			}
			if (nextCh === "-" || nextCh === "+") {
				labelParts += ch + nextCh
				pos += 2
				continue
			}
		}

		if (ch === "{") {
			const blk = extractBalancedBlock(src, pos, "{", "}")
			if (blk === null) break
			labelParts += src.slice(pos, blk.endIdx)
			pos = blk.endIdx
			continue
		}

		labelParts += ch
		pos += 1
	}

	const displayLabel = formatChemfigAtomText(labelParts)
	if (displayLabel.length === 0) {
		return { nextPos: pos, symbol: "C", displayLabel: "", charge: 0, showLabel: false }
	}
	const { symbol, charge } = detectAtomSymbolAndCharge(displayLabel)
	return { nextPos: pos, symbol, displayLabel, charge, showLabel: true }
}

const findOrCreateAtom = (
	state: MoleculeParseState,
	x: number,
	y: number,
	atomData?: {
		readonly symbol: string
		readonly displayLabel: string
		readonly charge: number
		readonly showLabel: boolean
	}
): number => {
	const existingIdx = state.atoms.findIndex((a) => Math.hypot(a.x - x, a.y - y) < 3.5)
	if (existingIdx >= 0) {
		const prev = state.atoms[existingIdx]!
		if (atomData !== undefined && atomData.showLabel && !prev.showLabel) {
			state.atoms[existingIdx] = {
				...prev,
				symbol: atomData.symbol,
				displayLabel: atomData.displayLabel,
				charge: atomData.charge,
				showLabel: true
			}
		}
		return existingIdx
	}

	state.atoms.push({
		symbol: atomData?.symbol ?? "C",
		displayLabel: atomData?.displayLabel ?? "",
		showLabel: atomData?.showLabel ?? false,
		charge: atomData?.charge ?? 0,
		x: round2(x),
		y: round2(y)
	})
	return state.atoms.length - 1
}

const addHookReference = (
	state: MoleculeParseState,
	atomIdx: number,
	hookName: string,
	bondKind: ChemBondKind,
	order: 1 | 2 | 3
): void => {
	const list = state.hooks.get(hookName)
	if (list !== undefined && list.length > 0) {
		const start = list.shift()!
		state.bonds.push({
			from: start.atomIdx,
			to: atomIdx,
			order,
			inRing: false,
			bondKind
		})
	} else {
		state.hooks.set(hookName, [{ atomIdx, bondKind, order }])
	}
}

const addOrUpdateBond = (state: MoleculeParseState, nextBond: ParsedChemBond): void => {
	const dup = state.bonds.some(
		(b) =>
			(b.from === nextBond.from && b.to === nextBond.to) ||
			(b.from === nextBond.to && b.to === nextBond.from)
	)
	if (!dup) state.bonds.push(nextBond)
}

interface ChainCursor {
	atomIdx: number
	angleDeg: number
}

const parseAndRegisterHook = (
	src: string,
	startPos: number,
	atomIdx: number,
	state: MoleculeParseState
): number => {
	let pos = startPos + 1 // skip '?'
	let hookName = "default"
	let bondKind: ChemBondKind = "single"
	let order: 1 | 2 | 3 = 1
	if (src[pos] === "[") {
		const hBlk = extractBalancedBlock(src, pos, "[", "]")
		if (hBlk !== null) {
			const hParts = splitTopLevelByChar(hBlk.content, ",")
			const rawName = (hParts[0] ?? "").trim()
			if (rawName.length > 0) hookName = rawName
			const rawBond = (hParts[1] ?? "").trim()
			if (rawBond.length > 0) {
				const bMatch = matchBondToken(rawBond, 0)
				if (bMatch !== null) {
					bondKind = bMatch.kind
					order = bMatch.order
				}
			}
			pos = hBlk.endIdx
		}
	}
	addHookReference(state, atomIdx, hookName, bondKind, order)
	return pos
}

const parseRingBlock = (
	src: string,
	startPos: number,
	anchorAtomIdx: number,
	incomingAngleDeg: number,
	isFirstTokenInMolecule: boolean,
	state: MoleculeParseState,
	depth = 0,
	forcedFirstEdgeDeg?: number,
	stepSign: 1 | -1 = 1
): number => {
	let pos = startPos + 1 // skip first *
	const hasAromaticCircle = src[pos] === "*"
	if (hasAromaticCircle) pos += 1

	const numMatch = /^(\d+)/.exec(src.slice(pos))
	if (numMatch === null) return startPos + 1
	const rawN = Number(numMatch[1]!)
	const n = Number.isFinite(rawN) ? Math.min(MAX_RING_SIDES, Math.max(3, Math.floor(rawN))) : 6
	pos += numMatch[1]!.length

	if (src[pos] === "[") {
		const opt = extractBalancedBlock(src, pos, "[", "]")
		if (opt !== null) pos = opt.endIdx
	}
	if (src[pos] !== "(") return pos
	const bodyBlk = extractBalancedBlock(src, pos, "(", ")")
	if (bodyBlk === null) return pos
	if (depth >= MAX_PARSE_DEPTH || state.atoms.length >= MAX_CHEMFIG_ATOMS) {
		return bodyBlk.endIdx
	}

	const extStepDeg = 360 / n
	const edgeAngleDeg =
		forcedFirstEdgeDeg !== undefined
			? forcedFirstEdgeDeg
			: isFirstTokenInMolecule
				? -90 + 180 / n + (n % 2 === 0 ? 180 / n : 0)
				: incomingAngleDeg - stepSign * (90 - 180 / n)

	// Precompute ideal centroid from regular polygon geometry for outward branch direction
	let simX = state.atoms[anchorAtomIdx]!.x
	let simY = state.atoms[anchorAtomIdx]!.y
	let sumX = simX
	let sumY = simY
	for (let k = 0; k < n - 1; k += 1) {
		const rad = ((edgeAngleDeg + k * stepSign * extStepDeg) * Math.PI) / 180
		simX += Math.cos(rad) * BASE_BOND_LEN
		simY -= Math.sin(rad) * BASE_BOND_LEN
		sumX += simX
		sumY += simY
	}
	const ringCx = sumX / n
	const ringCy = sumY / n

	if (hasAromaticCircle) {
		const apothem = BASE_BOND_LEN / (2 * Math.tan(Math.PI / n))
		state.ringCircles.push({
			cx: round2(ringCx),
			cy: round2(ringCy),
			r: round2(apothem * 0.68)
		})
	}

	const doubleInsetSide: "left" | "right" = stepSign > 0 ? "right" : "left"
	const ringSrc = bodyBlk.content
	let rPos = 0
	let prevAtomIdx = anchorAtomIdx
	let edgeIdx = 0

	while (rPos < ringSrc.length && edgeIdx <= n && state.atoms.length < MAX_CHEMFIG_ATOMS) {
		while (rPos < ringSrc.length && /\s/.test(ringSrc[rPos]!)) rPos += 1
		if (rPos >= ringSrc.length) break

		if (ringSrc[rPos] === "(") {
			const brBlk = extractBalancedBlock(ringSrc, rPos, "(", ")")
			if (brBlk === null) break
			const vPt = state.atoms[prevAtomIdx]!
			const outwardDeg = (Math.atan2(-(vPt.y - ringCy), vPt.x - ringCx) * 180) / Math.PI
			parseChemfigSequence(brBlk.content, prevAtomIdx, outwardDeg, false, state, depth + 1, true)
			rPos = brBlk.endIdx
			continue
		}

		if (ringSrc[rPos] === "*") {
			const childSign: 1 | -1 = stepSign
			let look = rPos + 1
			if (ringSrc[look] === "*") look += 1
			const childMatch = /^(\d+)/.exec(ringSrc.slice(look))
			const rawChildN = childMatch ? Number(childMatch[1]!) : 6
			const childN = Number.isFinite(rawChildN)
				? Math.min(MAX_RING_SIDES, Math.max(3, Math.floor(rawChildN)))
				: 6
			const nextParentEdgeDeg = edgeAngleDeg + edgeIdx * stepSign * extStepDeg
			const childEdge0Deg = nextParentEdgeDeg - stepSign * (180 - 360 / childN)
			rPos = parseRingBlock(
				ringSrc,
				rPos,
				prevAtomIdx,
				nextParentEdgeDeg,
				false,
				state,
				depth + 1,
				childEdge0Deg,
				childSign
			)
			continue
		}

		const bond = matchBondToken(ringSrc, rPos)
		if (bond !== null && edgeIdx < n) {
			rPos += bond.length
			while (rPos < ringSrc.length && /\s/.test(ringSrc[rPos]!)) rPos += 1
			let ringBondStrokeColor: string | undefined
			let ringBondStrokeWidth: number | undefined
			if (ringSrc[rPos] === "[") {
				const bOpt = extractBalancedBlock(ringSrc, rPos, "[", "]")
				if (bOpt !== null) {
					const parsedRingBond = parseBondBracketSpec(bOpt.content, 0)
					ringBondStrokeColor = parsedRingBond.strokeColor
					ringBondStrokeWidth = parsedRingBond.strokeWidth
					rPos = bOpt.endIdx
				}
			}
			const curAngle = edgeAngleDeg + edgeIdx * stepSign * extStepDeg
			const curPt = state.atoms[prevAtomIdx]!
			const rad = (curAngle * Math.PI) / 180
			const nextX = curPt.x + Math.cos(rad) * BASE_BOND_LEN
			const nextY = curPt.y - Math.sin(rad) * BASE_BOND_LEN

			// Read optional atom label right after bond on ring perimeter
			while (rPos < ringSrc.length && /\s/.test(ringSrc[rPos]!)) rPos += 1
			let nextAtomIdx: number
			if (edgeIdx === n - 1) {
				nextAtomIdx = anchorAtomIdx
				if (rPos < ringSrc.length && !isAtomDelimiter(ringSrc[rPos]!)) {
					const atomInfo = readChemfigAtomGroup(ringSrc, rPos, state, nextX, nextY)
					rPos = atomInfo.nextPos
				}
			} else {
				const atomInfo =
					rPos < ringSrc.length && !isAtomDelimiter(ringSrc[rPos]!)
						? readChemfigAtomGroup(ringSrc, rPos, state, nextX, nextY)
						: { nextPos: rPos, symbol: "C", displayLabel: "", charge: 0, showLabel: false }
				rPos = atomInfo.nextPos
				nextAtomIdx = findOrCreateAtom(state, nextX, nextY, atomInfo)
			}

			addOrUpdateBond(state, {
				from: prevAtomIdx,
				to: nextAtomIdx,
				order: bond.order,
				inRing: true,
				bondKind: bond.kind,
				...(bond.order === 2 ? { doubleSide: doubleInsetSide } : {}),
				...(ringBondStrokeColor !== undefined ? { strokeColor: ringBondStrokeColor } : {}),
				...(ringBondStrokeWidth !== undefined ? { strokeWidth: ringBondStrokeWidth } : {})
			})
			prevAtomIdx = nextAtomIdx
			edgeIdx += 1
			continue
		}

		if (ringSrc[rPos] === "?") {
			rPos = parseAndRegisterHook(ringSrc, rPos, prevAtomIdx, state)
			continue
		}

		// Trailing atom token attached before branch
		if (!isAtomDelimiter(ringSrc[rPos]!)) {
			const curPt = state.atoms[prevAtomIdx]!
			const atomInfo = readChemfigAtomGroup(ringSrc, rPos, state, curPt.x, curPt.y)
			if (atomInfo.nextPos <= rPos) {
				rPos += 1
				continue
			}
			rPos = atomInfo.nextPos
			if (atomInfo.showLabel) {
				state.atoms[prevAtomIdx] = {
					...curPt,
					symbol: atomInfo.symbol,
					displayLabel: atomInfo.displayLabel,
					charge: atomInfo.charge,
					showLabel: true
				}
			}
			continue
		}

		rPos += 1
	}

	return bodyBlk.endIdx
}

function parseChemfigSequence(
	src: string,
	startAtomIdx: number,
	initialAngleDeg: number,
	allowRootRingStart: boolean,
	state: MoleculeParseState,
	depth = 0,
	preferInitialAngleForFirstBond = false,
	defaultBareAngleDeg = 0
): void {
	if (depth >= MAX_PARSE_DEPTH || state.atoms.length >= MAX_CHEMFIG_ATOMS) return
	const cursor: ChainCursor = { atomIdx: startAtomIdx, angleDeg: initialAngleDeg }
	let pos = 0
	let isVeryFirstToken = allowRootRingStart
	let isFirstBondInSequence = true

	while (pos < src.length && state.atoms.length < MAX_CHEMFIG_ATOMS) {
		while (pos < src.length && /\s/.test(src[pos]!)) pos += 1
		if (pos >= src.length) break

		if (src[pos] === "(") {
			const brBlk = extractBalancedBlock(src, pos, "(", ")")
			if (brBlk === null) break
			parseChemfigSequence(
				brBlk.content,
				cursor.atomIdx,
				cursor.angleDeg,
				false,
				state,
				depth + 1,
				false,
				defaultBareAngleDeg
			)
			pos = brBlk.endIdx
			continue
		}

		if (src[pos] === "*") {
			pos = parseRingBlock(src, pos, cursor.atomIdx, cursor.angleDeg, isVeryFirstToken, state, depth + 1)
			isVeryFirstToken = false
			continue
		}

		if (src[pos] === "?") {
			pos = parseAndRegisterHook(src, pos, cursor.atomIdx, state)
			continue
		}

		const bond = matchBondToken(src, pos)
		if (bond !== null) {
			pos += bond.length
			while (pos < src.length && /\s/.test(src[pos]!)) pos += 1
			const bareBondDefault =
				isFirstBondInSequence && preferInitialAngleForFirstBond
					? initialAngleDeg
					: defaultBareAngleDeg
			let bondAngleDeg = bareBondDefault
			let bondLenPx = BASE_BOND_LEN
			let bondStrokeColor: string | undefined
			let bondStrokeWidth: number | undefined
			if (src[pos] === "[") {
				const optBlk = extractBalancedBlock(src, pos, "[", "]")
				if (optBlk !== null) {
					const parsed = parseBondBracketSpec(optBlk.content, bareBondDefault, cursor.angleDeg)
					bondAngleDeg = parsed.angleDeg
					bondLenPx = parsed.lenPx
					bondStrokeColor = parsed.strokeColor
					bondStrokeWidth = parsed.strokeWidth
					pos = optBlk.endIdx
				}
			}
			while (pos < src.length && /\s/.test(src[pos]!)) pos += 1

			const fromPt = state.atoms[cursor.atomIdx]!
			const rad = (bondAngleDeg * Math.PI) / 180
			const nextX = fromPt.x + Math.cos(rad) * bondLenPx
			const nextY = fromPt.y - Math.sin(rad) * bondLenPx

			const atomInfo =
				pos < src.length && !isAtomDelimiter(src[pos]!)
					? readChemfigAtomGroup(src, pos, state, nextX, nextY)
					: { nextPos: pos, symbol: "C", displayLabel: "", charge: 0, showLabel: false }
			pos = atomInfo.nextPos

			const nextIdx = findOrCreateAtom(state, nextX, nextY, atomInfo)
			addOrUpdateBond(state, {
				from: cursor.atomIdx,
				to: nextIdx,
				order: bond.order,
				inRing: false,
				bondKind: bond.kind,
				...(bondStrokeColor !== undefined ? { strokeColor: bondStrokeColor } : {}),
				...(bondStrokeWidth !== undefined ? { strokeWidth: bondStrokeWidth } : {})
			})
			cursor.atomIdx = nextIdx
			cursor.angleDeg = bondAngleDeg
			isFirstBondInSequence = false
			isVeryFirstToken = false
			continue
		}

		if (!isAtomDelimiter(src[pos]!)) {
			const curPt = state.atoms[cursor.atomIdx]!
			const atomInfo = readChemfigAtomGroup(src, pos, state, curPt.x, curPt.y)
			if (atomInfo.nextPos <= pos) {
				pos += 1
				isVeryFirstToken = false
				continue
			}
			pos = atomInfo.nextPos
			if (atomInfo.showLabel) {
				state.atoms[cursor.atomIdx] = {
					...curPt,
					symbol: atomInfo.symbol,
					displayLabel: atomInfo.displayLabel,
					charge: atomInfo.charge,
					showLabel: true
				}
			}
			isVeryFirstToken = false
			continue
		}

		pos += 1
	}
}

const replaceSubmolBounded = (
	source: string,
	pattern: RegExp,
	replacement: string,
	maxLen: number
): { readonly text: string; readonly changed: boolean; readonly exceeded: boolean } => {
	pattern.lastIndex = 0
	let out = ""
	let lastIdx = 0
	let changed = false
	for (let m = pattern.exec(source); m !== null; m = pattern.exec(source)) {
		const prefixLen = m.index - lastIdx
		if (out.length + prefixLen + replacement.length > maxLen) {
			return { text: source, changed: false, exceeded: true }
		}
		out += source.slice(lastIdx, m.index) + replacement
		lastIdx = m.index + m[0].length
		changed = true
		if (m[0].length === 0) {
			pattern.lastIndex += 1
		}
	}
	if (!changed) {
		return { text: source, changed: false, exceeded: false }
	}
	const tail = source.slice(lastIdx)
	if (out.length + tail.length > maxLen) {
		return { text: source, changed: false, exceeded: true }
	}
	return { text: out + tail, changed: true, exceeded: false }
}

const parseSingleChemfigMolecule = (
	body: string,
	submols: ReadonlyMap<string, string>
): MoleculeParseState & {
	readonly minX: number
	readonly maxX: number
	readonly minY: number
	readonly maxY: number
} => {
	let expanded = body.length > MAX_EXPANDED_CHEMFIG_LEN
		? body.slice(0, MAX_EXPANDED_CHEMFIG_LEN)
		: body
	let expansionExceeded = body.length > MAX_EXPANDED_CHEMFIG_LEN
	for (
		let pass = 0;
		pass < 4 && !expansionExceeded && expanded.length <= MAX_EXPANDED_CHEMFIG_LEN;
		pass += 1
	) {
		let changed = false
		for (const [name, subBody] of submols.entries()) {
			const safe = escapeRegexLiteral(name)
			const pattern = new RegExp(`(?:!\\{${safe}\\}|[!\\\\]${safe}(?![A-Za-z0-9_]))`, "g")
			const replaced = replaceSubmolBounded(
				expanded,
				pattern,
				subBody,
				MAX_EXPANDED_CHEMFIG_LEN
			)
			if (replaced.exceeded) {
				expansionExceeded = true
				break
			}
			if (replaced.changed) {
				expanded = replaced.text
				changed = true
			}
		}
		if (!changed) break
	}
	if (expanded.length > MAX_EXPANDED_CHEMFIG_LEN) {
		expanded = expanded.slice(0, MAX_EXPANDED_CHEMFIG_LEN)
	}

	let seqBody = expanded.trimStart()
	let globalDefaultAngleDeg = 0
	if (seqBody.startsWith("[")) {
		const leadOpt = extractBalancedBlock(seqBody, 0, "[", "]")
		if (leadOpt !== null) {
			globalDefaultAngleDeg = parseBondBracketSpec(leadOpt.content, 0).angleDeg
			seqBody = seqBody.slice(leadOpt.endIdx).trimStart()
		}
	}

	const state: MoleculeParseState = {
		atoms: [{ symbol: "C", displayLabel: "", showLabel: false, charge: 0, x: 0, y: 0 }],
		bonds: [],
		ringCircles: [],
		annotations: [],
		hooks: new Map()
	}

	parseChemfigSequence(
		seqBody,
		0,
		globalDefaultAngleDeg,
		true,
		state,
		0,
		globalDefaultAngleDeg !== 0,
		globalDefaultAngleDeg
	)

	let minX = Number.POSITIVE_INFINITY
	let maxX = Number.NEGATIVE_INFINITY
	let minY = Number.POSITIVE_INFINITY
	let maxY = Number.NEGATIVE_INFINITY
	for (const atom of state.atoms) {
		const halfW = atom.showLabel ? Math.max(14, atom.displayLabel.length * 4.2 + 6) : 4
		minX = Math.min(minX, atom.x - halfW)
		maxX = Math.max(maxX, atom.x + halfW)
		minY = Math.min(minY, atom.y - 12)
		maxY = Math.max(maxY, atom.y + 12)
	}
	for (const ann of state.annotations) {
		const halfW = Math.max(8, ann.text.length * 3.5 + 4)
		minX = Math.min(minX, ann.x - halfW)
		maxX = Math.max(maxX, ann.x + halfW)
		minY = Math.min(minY, ann.y - 10)
		maxY = Math.max(maxY, ann.y + 10)
	}
	for (const rc of state.ringCircles) {
		minX = Math.min(minX, rc.cx - rc.r - 4)
		maxX = Math.max(maxX, rc.cx + rc.r + 4)
		minY = Math.min(minY, rc.cy - rc.r - 4)
		maxY = Math.max(maxY, rc.cy + rc.r + 4)
	}
	if (!Number.isFinite(minX)) {
		minX = -20
		maxX = 20
		minY = -20
		maxY = 20
	}

	return { ...state, minX, maxX, minY, maxY }
}

const extractSingleChemfigInput = (
	chunk: string
): { readonly expr: string; readonly name?: string | undefined } => {
	let working = chunk.trim()
	let inferredName: string | undefined

	const nameMatch = /\\chemname\s*/.exec(working)
	if (nameMatch !== null) {
		const pos = nameMatch.index + nameMatch[0].length
		const innerBlk = working[pos] === "{" ? extractBalancedBlock(working, pos, "{", "}") : null
		if (innerBlk !== null) {
			const pos2 = skipWhitespace(working, innerBlk.endIdx)
			const titleBlk = working[pos2] === "{" ? extractBalancedBlock(working, pos2, "{", "}") : null
			if (titleBlk !== null) {
				inferredName = formatChemfigLabelText(titleBlk.content)
			}
			working = innerBlk.content.trim()
		}
	}

	const figMatch = /\\chemfig(?![A-Za-z])/.exec(working)
	if (figMatch !== null) {
		let scan = skipWhitespace(working, figMatch.index + figMatch[0].length)
		while (working[scan] === "[") {
			const optBlk = extractBalancedBlock(working, scan, "[", "]")
			if (optBlk === null) break
			scan = skipWhitespace(working, optBlk.endIdx)
		}
		const blk = working[scan] === "{" ? extractBalancedBlock(working, scan, "{", "}") : null
		if (blk !== null) {
			return { expr: blk.content.trim(), ...(inferredName ? { name: inferredName } : {}) }
		}
	}
	return { expr: working, ...(inferredName ? { name: inferredName } : {}) }
}

const parseArrowSpec = (
	specRaw: string
): {
	readonly kind: SchemeArrowKind | "invisible"
	readonly above?: string | undefined
	readonly below?: string | undefined
} => {
	let s = specRaw.trim()
	let kind: SchemeArrowKind | "invisible" = "forward"
	if (s === "0" || /^0(?:\s*\[|\s*\{)/.test(s)) {
		kind = "invisible"
		s = s.slice(1)
	} else if (s.startsWith("<=>")) {
		kind = "equilibrium"
		s = s.slice(3)
	} else if (s.startsWith("<->")) {
		kind = "double"
		s = s.slice(3)
	} else if (s.startsWith("<-")) {
		kind = "backward"
		s = s.slice(2)
	} else if (s.startsWith("->")) {
		kind = "forward"
		s = s.slice(2)
	}
	const labels: Array<string> = []
	let pos = 0
	while (pos < s.length && labels.length < 2) {
		pos = skipWhitespace(s, pos)
		if (s[pos] === "[" || s[pos] === "{") {
			const open = s[pos] as "[" | "{"
			const close = open === "[" ? "]" : "}"
			const blk = extractBalancedBlock(s, pos, open, close)
			if (blk !== null) {
				const formatted = formatChemfigLabelText(blk.content.replace(/^\*\{[^}]*\}/, ""))
				labels.push(formatted)
				pos = blk.endIdx
				continue
			}
		}
		pos += 1
	}
	return {
		kind,
		...(labels[0] && labels[0].length > 0 ? { above: labels[0] } : {}),
		...(labels[1] && labels[1].length > 0 ? { below: labels[1] } : {})
	}
}

const projectChemBonds = (
	atoms: ReadonlyArray<ParsedChemAtom>,
	bonds: ReadonlyArray<ParsedChemBond>,
	dx: number,
	dy: number
): Array<Chem2DBondSegment> =>
	bonds.map((b) => {
		const p1 = atoms[b.from]!
		const p2 = atoms[b.to]!
		const x1 = round2(p1.x + dx)
		const y1 = round2(p1.y + dy)
		const x2 = round2(p2.x + dx)
		const y2 = round2(p2.y + dy)
		const bdx = x2 - x1
		const bdy = y2 - y1
		const len = Math.max(1, Math.hypot(bdx, bdy))
		return {
			x1,
			y1,
			x2,
			y2,
			nx: round3(-bdy / len),
			ny: round3(bdx / len),
			order: b.order,
			inRing: b.inRing,
			bondKind: b.bondKind,
			...(b.doubleSide !== undefined ? { doubleSide: b.doubleSide } : {}),
			...(b.strokeColor !== undefined ? { strokeColor: b.strokeColor } : {}),
			...(b.strokeWidth !== undefined ? { strokeWidth: b.strokeWidth } : {})
		}
	})

const TIKZ_ARROW_ROW_REGEX =
	/\\tikz(?:\[[^\]]*\])?\s*\\draw\s*(?:\[([^\]]*)\])?[^;]*\(\s*([^)]+)\s*\)\s*--\s*\(\s*([^)]+)\s*\)\s*;?/

const parseCoordPair = (raw: string): { readonly x: number; readonly y: number } | null => {
	const parts = raw.split(",")
	if (parts.length < 2) return null
	const x = Number(parts[0]!.trim())
	const y = Number(parts[1]!.trim())
	return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null
}

interface LaidOutSchemeRow {
	readonly atoms: Array<Chem2DAtomPoint>
	readonly bonds: Array<Chem2DBondSegment>
	readonly ringCircles: Array<ParsedRingCircle>
	readonly annotations: Array<ParsedAnnotation>
	readonly schemeArrows: Array<NonNullable<Chem2DLayout["schemeArrows"]>[number]>
	readonly schemePlusSigns: Array<NonNullable<Chem2DLayout["schemePlusSigns"]>[number]>
	readonly width: number
	readonly minY: number
	readonly maxY: number
}

const layoutSchemeRow = (
	schemeBody: string,
	submols: ReadonlyMap<string, string>
): LaidOutSchemeRow => {
	type SchemeToken =
		| { readonly kind: "mol"; readonly expr: string; readonly name?: string | undefined }
		| { readonly kind: "plus" }
		| { readonly kind: "text"; readonly text: string }
		| {
				readonly kind: "spacer"
				readonly widthPx: number
				readonly above?: string | undefined
				readonly below?: string | undefined
		  }
		| {
				readonly kind: "arrow"
				readonly arrowKind: SchemeArrowKind
				readonly widthPx?: number | undefined
				readonly above?: string | undefined
				readonly below?: string | undefined
		  }

	const tokens: Array<SchemeToken> = []
	let pos = 0
	while (pos < schemeBody.length) {
		pos = skipWhitespace(schemeBody, pos)
		if (pos >= schemeBody.length) break

		if (schemeBody.startsWith("\\+", pos)) {
			tokens.push({ kind: "plus" })
			pos += 2
			continue
		}
		if (schemeBody[pos] === "+" && (pos === 0 || (schemeBody[pos - 1] !== "^" && schemeBody[pos - 1] !== "{"))) {
			tokens.push({ kind: "plus" })
			pos += 1
			continue
		}
		if (schemeBody[pos] === "&") {
			pos += 1
			continue
		}
		if (schemeBody[pos] === "$") {
			const endDollar = schemeBody.indexOf("$", pos + 1)
			if (endDollar > pos) {
				const mathInner = schemeBody.slice(pos + 1, endDollar).trim()
				if (mathInner === "+") {
					tokens.push({ kind: "plus" })
					pos = endDollar + 1
					continue
				}
				if (/^\\(?:rightarrow|longrightarrow|to)$/.test(mathInner)) {
					tokens.push({ kind: "arrow", arrowKind: "forward" })
					pos = endDollar + 1
					continue
				}
				if (/^\\(?:leftarrow|longleftarrow)$/.test(mathInner)) {
					tokens.push({ kind: "arrow", arrowKind: "backward" })
					pos = endDollar + 1
					continue
				}
				if (/^\\rightleftharpoons$/.test(mathInner)) {
					tokens.push({ kind: "arrow", arrowKind: "equilibrium" })
					pos = endDollar + 1
					continue
				}
				if (/^\\(?:leftrightarrow|longleftrightarrow)$/.test(mathInner)) {
					tokens.push({ kind: "arrow", arrowKind: "double" })
					pos = endDollar + 1
					continue
				}
			}
		}
		if (/^\\(?:rightarrow|longrightarrow)(?![A-Za-z])/.test(schemeBody.slice(pos))) {
			const m = /^\\(?:rightarrow|longrightarrow)/.exec(schemeBody.slice(pos))!
			tokens.push({ kind: "arrow", arrowKind: "forward" })
			pos += m[0].length
			continue
		}
		if (/^\\(?:leftarrow|longleftarrow)(?![A-Za-z])/.test(schemeBody.slice(pos))) {
			const m = /^\\(?:leftarrow|longleftarrow)/.exec(schemeBody.slice(pos))!
			tokens.push({ kind: "arrow", arrowKind: "backward" })
			pos += m[0].length
			continue
		}
		if (schemeBody.startsWith("\\rightleftharpoons", pos)) {
			tokens.push({ kind: "arrow", arrowKind: "equilibrium" })
			pos += "\\rightleftharpoons".length
			continue
		}
		if (schemeBody.startsWith("\\tikz", pos) && !/[A-Za-z]/.test(schemeBody[pos + 5] ?? "")) {
			const semiIdx = schemeBody.indexOf(";", pos)
			const sliceEnd = semiIdx >= 0 ? semiIdx + 1 : schemeBody.length
			const tikzChunk = schemeBody.slice(pos, sliceEnd)
			const tikzMatch = TIKZ_ARROW_ROW_REGEX.exec(tikzChunk)
			if (tikzMatch !== null) {
				const from = parseCoordPair(tikzMatch[2]!)
				const to = parseCoordPair(tikzMatch[3]!)
				const opts = tikzMatch[1] ?? ""
				if (from !== null && to !== null && Math.abs(to.x - from.x) >= Math.abs(to.y - from.y)) {
					const arrowKind: SchemeArrowKind = opts.includes("<->")
						? "double"
						: opts.includes("<-") && !opts.includes("->")
							? "backward"
							: "forward"
					tokens.push({ kind: "arrow", arrowKind })
				}
				pos = sliceEnd
				continue
			}
		}
		if (/^\\(?:quad|qquad|hspace\*?(?:\s*\{[^}]*\})?|[,;:! ])(?![A-Za-z])/.test(schemeBody.slice(pos))) {
			const spMatch = /^\\(?:quad|qquad|hspace\*?(?:\s*\{[^}]*\})?|[,;:! ])/.exec(
				schemeBody.slice(pos)
			)!
			pos += spMatch[0].length
			continue
		}
		if (schemeBody.startsWith("\\arrow", pos)) {
			let scan = skipWhitespace(schemeBody, pos + "\\arrow".length)
			if (schemeBody[scan] === "(") {
				const anchorBlk = extractBalancedBlock(schemeBody, scan, "(", ")")
				if (anchorBlk !== null) scan = skipWhitespace(schemeBody, anchorBlk.endIdx)
			}
			let arrowSpecStr = "->"
			if (schemeBody[scan] === "{" || schemeBody[scan] === "[") {
				const open = schemeBody[scan] as "{" | "["
				const close = open === "{" ? "}" : "]"
				const blk = extractBalancedBlock(schemeBody, scan, open, close)
				if (blk !== null) {
					arrowSpecStr = blk.content
					scan = skipWhitespace(schemeBody, blk.endIdx)
				}
			}
			let lengthMult = 1
			while (schemeBody[scan] === "[" || schemeBody[scan] === "(") {
				const open = schemeBody[scan] as "[" | "("
				const close = open === "[" ? "]" : ")"
				const trailing = extractBalancedBlock(schemeBody, scan, open, close)
				if (trailing === null) break
				if (open === "[") {
					const parts = splitTopLevelByChar(trailing.content, ",")
					const lenVal = Number((parts[1] ?? "").trim())
					if (Number.isFinite(lenVal) && lenVal > 0) {
						lengthMult = Math.max(0.2, Math.min(2.5, lenVal))
					}
				}
				scan = skipWhitespace(schemeBody, trailing.endIdx)
			}
			const parsedArrow = parseArrowSpec(arrowSpecStr)
			const widthPx = round2(56 * lengthMult)
			if (parsedArrow.kind === "invisible") {
				tokens.push({
					kind: "spacer",
					widthPx,
					...(parsedArrow.above !== undefined ? { above: parsedArrow.above } : {}),
					...(parsedArrow.below !== undefined ? { below: parsedArrow.below } : {})
				})
			} else {
				tokens.push({
					kind: "arrow",
					arrowKind: parsedArrow.kind,
					widthPx,
					...(parsedArrow.above !== undefined ? { above: parsedArrow.above } : {}),
					...(parsedArrow.below !== undefined ? { below: parsedArrow.below } : {})
				})
			}
			pos = scan
			continue
		}
		if (/^\\(?:text|textrm|mathrm|textbf|textit)\b/.test(schemeBody.slice(pos))) {
			const m = /^\\(?:text|textrm|mathrm|textbf|textit)\b/.exec(schemeBody.slice(pos))!
			const scan = skipWhitespace(schemeBody, pos + m[0].length)
			const txtBlk = schemeBody[scan] === "{" ? extractBalancedBlock(schemeBody, scan, "{", "}") : null
			if (txtBlk !== null) {
				const text = formatChemfigLabelText(txtBlk.content)
				if (text.length > 0) {
					tokens.push({ kind: "text", text })
				}
				pos = txtBlk.endIdx
				continue
			}
		}
		if (schemeBody.startsWith("\\chemname", pos)) {
			let scan = skipWhitespace(schemeBody, pos + "\\chemname".length)
			const arg1 = schemeBody[scan] === "{" ? extractBalancedBlock(schemeBody, scan, "{", "}") : null
			if (arg1 !== null) {
				scan = skipWhitespace(schemeBody, arg1.endIdx)
				const arg2 = schemeBody[scan] === "{" ? extractBalancedBlock(schemeBody, scan, "{", "}") : null
				if (arg2 !== null) {
					const inner = extractSingleChemfigInput(arg1.content)
					tokens.push({
						kind: "mol",
						expr: inner.expr,
						name: formatChemfigLabelText(arg2.content)
					})
					pos = arg2.endIdx
					continue
				}
			}
		}
		if (schemeBody.startsWith("\\chemfig", pos) && !/[A-Za-z]/.test(schemeBody[pos + 8] ?? "")) {
			let scan = skipWhitespace(schemeBody, pos + "\\chemfig".length)
			while (schemeBody[scan] === "[") {
				const optBlk = extractBalancedBlock(schemeBody, scan, "[", "]")
				if (optBlk === null) break
				scan = skipWhitespace(schemeBody, optBlk.endIdx)
			}
			const figBlk = schemeBody[scan] === "{" ? extractBalancedBlock(schemeBody, scan, "{", "}") : null
			if (figBlk !== null) {
				tokens.push({ kind: "mol", expr: figBlk.content.trim() })
				pos = figBlk.endIdx
				continue
			}
		}
		if (schemeBody.startsWith("\\\\", pos)) {
			const brOpt = /^\\\\(?:\s*\[[^\]]*\])?/.exec(schemeBody.slice(pos))!
			pos += brOpt[0].length
			continue
		}
		if (
			schemeBody.startsWith("\\chemleft", pos) ||
			schemeBody.startsWith("\\chemright", pos) ||
			schemeBody.startsWith("\\subscheme", pos)
		) {
			const cmdEnd = pos + (schemeBody.startsWith("\\chemleft", pos) ? 9 : 10)
			let scan = skipWhitespace(schemeBody, cmdEnd)
			if (schemeBody[scan] !== undefined && /[()[\]|.]/.test(schemeBody[scan]!)) scan += 1
			pos = scan
			continue
		}

		let braceDepth = schemeBody[pos] === "{" ? 1 : 0
		let nextPos = pos + 1
		while (nextPos < schemeBody.length) {
			const ch = schemeBody[nextPos]!
			if (ch === "{") {
				braceDepth += 1
			} else if (ch === "}") {
				if (braceDepth > 0) braceDepth -= 1
			} else if (
				braceDepth === 0 &&
				(ch === "\\" || ch === "$" || ch === "&" || (ch === "+" && schemeBody[nextPos - 1] !== "^"))
			) {
				break
			}
			nextPos += 1
		}
		const bare = schemeBody.slice(pos, nextPos).trim()
		if (bare.length > 0 && !/^[()[\]{},.;]+$/.test(bare)) {
			tokens.push({ kind: "mol", expr: bare })
		}
		pos = nextPos
	}

	const allAtoms: Array<Chem2DAtomPoint> = []
	const allBonds: Array<Chem2DBondSegment> = []
	const allRingCircles: Array<ParsedRingCircle> = []
	const allAnnotations: Array<ParsedAnnotation> = []
	const schemeArrows: Array<NonNullable<Chem2DLayout["schemeArrows"]>[number]> = []
	const schemePlusSigns: Array<NonNullable<Chem2DLayout["schemePlusSigns"]>[number]> = []

	let cursorX = 0
	let globalMinY = tokens.length > 0 ? -24 : 0
	let globalMaxY = tokens.length > 0 ? 24 : 0

	for (const tok of tokens) {
		if (tok.kind === "plus") {
			schemePlusSigns.push({ x: round2(cursorX + 12), y: 0 })
			cursorX += 26
			continue
		}
		if (tok.kind === "text") {
			const estW = Math.max(16, round2(tok.text.length * 8.2))
			allAnnotations.push({
				x: round2(cursorX + estW / 2 + 4),
				y: 0,
				text: tok.text,
				fontSize: 14,
				tone: "default"
			})
			cursorX += estW + 14
			continue
		}
		if (tok.kind === "spacer") {
			const cx = round2(cursorX + tok.widthPx / 2)
			if (tok.above !== undefined) {
				allAnnotations.push({ x: cx, y: -10, text: tok.above })
			}
			if (tok.below !== undefined) {
				allAnnotations.push({ x: cx, y: 12, text: tok.below })
			}
			cursorX += tok.widthPx
			continue
		}
		if (tok.kind === "arrow") {
			const w = tok.widthPx ?? 56
			schemeArrows.push({
				x1: round2(cursorX + 8),
				x2: round2(cursorX + 8 + w),
				y: 0,
				kind: tok.arrowKind,
				...(tok.above !== undefined ? { above: tok.above } : {}),
				...(tok.below !== undefined ? { below: tok.below } : {})
			})
			cursorX += w + 16
			continue
		}
		const mol = parseSingleChemfigMolecule(tok.expr, submols)
		const midY = (mol.minY + mol.maxY) / 2
		const dx = cursorX - mol.minX
		const dy = -midY
		globalMinY = Math.min(globalMinY, mol.minY + dy - 16)
		globalMaxY = Math.max(globalMaxY, mol.maxY + dy + (tok.name !== undefined ? 28 : 16))

		for (const a of mol.atoms) {
			allAtoms.push({
				symbol: a.symbol,
				displayLabel: a.displayLabel,
				showLabel: a.showLabel,
				implicitH: 0,
				charge: a.charge,
				x: round2(a.x + dx),
				y: round2(a.y + dy)
			})
		}
		for (const b of projectChemBonds(mol.atoms, mol.bonds, dx, dy)) {
			allBonds.push(b)
		}
		for (const rc of mol.ringCircles) {
			allRingCircles.push({ cx: round2(rc.cx + dx), cy: round2(rc.cy + dy), r: rc.r })
		}
		for (const ann of mol.annotations) {
			allAnnotations.push({ ...ann, x: round2(ann.x + dx), y: round2(ann.y + dy) })
		}
		if (tok.name !== undefined && tok.name.length > 0) {
			allAnnotations.push({
				x: round2(cursorX + (mol.maxX - mol.minX) / 2),
				y: round2(mol.maxY + dy + 16),
				text: tok.name
			})
		}
		cursorX += mol.maxX - mol.minX + 18
	}

	const width = Math.max(0, round2(tokens.length > 0 ? cursorX - 18 : 0))
	return {
		atoms: allAtoms,
		bonds: allBonds,
		ringCircles: allRingCircles,
		annotations: allAnnotations,
		schemeArrows,
		schemePlusSigns,
		width,
		minY: globalMinY,
		maxY: globalMaxY
	}
}

const layoutSchemeSequence = (
	schemeBody: string,
	rawInput: string,
	submols: ReadonlyMap<string, string>
): Chem2DLayout => {
	const row = layoutSchemeRow(schemeBody, submols)
	const padX = 24
	const totalW = Math.max(240, round2(row.width + padX * 2))
	const shiftX = round2((totalW - row.width) / 2)
	const minY = Math.min(-36, row.minY)
	const maxY = Math.max(36, row.maxY)
	const shiftY = round2(-minY)
	const totalH = Math.max(110, round2(maxY - minY))

	return {
		resolved: {
			inputRaw: rawInput,
			resolvedSmiles: rawInput.trim(),
			displayFormula: "",
			inputKind: "chemfig"
		},
		atoms: row.atoms.map((a) => ({ ...a, x: round2(a.x + shiftX), y: round2(a.y + shiftY) })),
		bonds: row.bonds.map((b) => ({
			...b,
			x1: round2(b.x1 + shiftX),
			y1: round2(b.y1 + shiftY),
			x2: round2(b.x2 + shiftX),
			y2: round2(b.y2 + shiftY)
		})),
		viewBox: `0 0 ${totalW} ${totalH}`,
		...(row.ringCircles.length > 0
			? {
					ringCircles: row.ringCircles.map((c) => ({
						cx: round2(c.cx + shiftX),
						cy: round2(c.cy + shiftY),
						r: c.r
					}))
				}
			: {}),
		...(row.annotations.length > 0
			? {
					annotations: row.annotations.map((a) => ({
						...a,
						x: round2(a.x + shiftX),
						y: round2(a.y + shiftY)
					}))
				}
			: {}),
		...(row.schemeArrows.length > 0
			? {
					schemeArrows: row.schemeArrows.map((a) => ({
						...a,
						x1: round2(a.x1 + shiftX),
						x2: round2(a.x2 + shiftX),
						y: round2(a.y + shiftY),
						...(a.y2 !== undefined ? { y2: round2(a.y2 + shiftY) } : {})
					}))
				}
			: {}),
		...(row.schemePlusSigns.length > 0
			? {
					schemePlusSigns: row.schemePlusSigns.map((p) => ({
						x: round2(p.x + shiftX),
						y: round2(p.y + shiftY)
					}))
				}
			: {}),
		isSkeletal: true
	}
}

const extractTabularBody = (src: string): string | null => {
	const m = /\\begin\{tabular\}/.exec(src)
	if (m === null) return null
	let pos = skipWhitespace(src, m.index + m[0].length)
	if (src[pos] === "[") {
		const optBlk = extractBalancedBlock(src, pos, "[", "]")
		if (optBlk === null) return null
		pos = skipWhitespace(src, optBlk.endIdx)
	}
	if (src[pos] !== "{") return null
	const colSpecBlk = extractBalancedBlock(src, pos, "{", "}")
	if (colSpecBlk === null) return null
	const endIdx = src.indexOf("\\end{tabular}", colSpecBlk.endIdx)
	if (endIdx < 0) return null
	return src.slice(colSpecBlk.endIdx, endIdx)
}

const makeCaptionSchemeRow = (rawCell: string): LaidOutSchemeRow => {
	const text = formatChemfigLabelText(rawCell)
	if (text.length === 0) {
		return {
			atoms: [],
			bonds: [],
			ringCircles: [],
			annotations: [],
			schemeArrows: [],
			schemePlusSigns: [],
			width: 0,
			minY: 0,
			maxY: 0
		}
	}
	const width = Math.max(24, round2(text.length * 7.5))
	return {
		atoms: [],
		bonds: [],
		ringCircles: [],
		annotations: [
			{
				x: round2(width / 2),
				y: 0,
				text,
				fontSize: 13,
				tone: "default"
			}
		],
		schemeArrows: [],
		schemePlusSigns: [],
		width,
		minY: -11,
		maxY: 11
	}
}

const pushLaidOutRow = (
	row: LaidOutSchemeRow,
	offsetX: number,
	offsetY: number,
	out: {
		atoms: Array<Chem2DAtomPoint>
		bonds: Array<Chem2DBondSegment>
		ringCircles: Array<ParsedRingCircle>
		annotations: Array<ParsedAnnotation>
		schemeArrows: Array<NonNullable<Chem2DLayout["schemeArrows"]>[number]>
		schemePlusSigns: Array<NonNullable<Chem2DLayout["schemePlusSigns"]>[number]>
	}
): void => {
	for (const a of row.atoms) {
		out.atoms.push({ ...a, x: round2(a.x + offsetX), y: round2(a.y + offsetY) })
	}
	for (const b of row.bonds) {
		out.bonds.push({
			...b,
			x1: round2(b.x1 + offsetX),
			y1: round2(b.y1 + offsetY),
			x2: round2(b.x2 + offsetX),
			y2: round2(b.y2 + offsetY)
		})
	}
	for (const rc of row.ringCircles) {
		out.ringCircles.push({ cx: round2(rc.cx + offsetX), cy: round2(rc.cy + offsetY), r: rc.r })
	}
	for (const ann of row.annotations) {
		out.annotations.push({ ...ann, x: round2(ann.x + offsetX), y: round2(ann.y + offsetY) })
	}
	for (const arr of row.schemeArrows) {
		out.schemeArrows.push({
			...arr,
			x1: round2(arr.x1 + offsetX),
			x2: round2(arr.x2 + offsetX),
			y: round2(arr.y + offsetY),
			...(arr.y2 !== undefined ? { y2: round2(arr.y2 + offsetY) } : {})
		})
	}
	for (const plus of row.schemePlusSigns) {
		out.schemePlusSigns.push({ x: round2(plus.x + offsetX), y: round2(plus.y + offsetY) })
	}
}

const layoutTabularChemScheme = (
	tabularBody: string,
	rawInput: string,
	submols: ReadonlyMap<string, string>
): Chem2DLayout => {
	const rawRows = tabularBody.split(/\\\\(?:\s*\[[^\]]*\])?/)
	const splitRows = rawRows
		.map((r) => r.trim())
		.filter((r) => r.length > 0)
		.map((r) => splitTopLevelByChar(r, "&"))

	const isMultiColumn = splitRows.some((cells) => cells.length > 1)
	const padX = 28
	const padY = 20
	const rowGap = 12
	const accum = {
		atoms: [] as Array<Chem2DAtomPoint>,
		bonds: [] as Array<Chem2DBondSegment>,
		ringCircles: [] as Array<ParsedRingCircle>,
		annotations: [] as Array<ParsedAnnotation>,
		schemeArrows: [] as Array<NonNullable<Chem2DLayout["schemeArrows"]>[number]>,
		schemePlusSigns: [] as Array<NonNullable<Chem2DLayout["schemePlusSigns"]>[number]>
	}

	if (isMultiColumn) {
		const numCols = splitRows.reduce((maxC, r) => Math.max(maxC, r.length), 1)
		const grid: Array<Array<LaidOutSchemeRow>> = splitRows.map((cells) =>
			cells.map((cell) => {
				const trimmedCell = cell.trim()
				if (/\\(?:chemfig|chemname|arrow|tikz|\+)|\$\\(?:rightarrow|leftrightarrow|rightleftharpoons)\$|\$\+\$/.test(trimmedCell)) {
					return layoutSchemeRow(trimmedCell, submols)
				}
				return makeCaptionSchemeRow(trimmedCell)
			})
		)
		const colWidths: Array<number> = Array.from({ length: numCols }, (_, c) =>
			grid.reduce((maxW, rowCells) => Math.max(maxW, rowCells[c]?.width ?? 0), 24)
		)
		const colGap = 36
		const gridWidth = colWidths.reduce((s, w) => s + w, 0) + colGap * Math.max(0, numCols - 1)
		const totalW = Math.max(240, round2(padX * 2 + gridWidth))
		const startX = round2((totalW - gridWidth) / 2)
		const colLeftX: Array<number> = []
		let accX = startX
		for (let c = 0; c < numCols; c += 1) {
			colLeftX.push(round2(accX))
			accX += colWidths[c]! + colGap
		}

		let cursorY = padY
		for (let rIdx = 0; rIdx < grid.length; rIdx += 1) {
			const rowCells = grid[rIdx]!
			let rowMinY = 0
			let rowMaxY = 0
			for (const cell of rowCells) {
				rowMinY = Math.min(rowMinY, cell.minY)
				rowMaxY = Math.max(rowMaxY, cell.maxY)
			}
			const rowH = Math.max(22, round2(rowMaxY - rowMinY))
			const offsetY = round2(cursorY - rowMinY)
			for (let c = 0; c < rowCells.length; c += 1) {
				const cell = rowCells[c]!
				const offsetX = round2(colLeftX[c]! + (colWidths[c]! - cell.width) / 2)
				pushLaidOutRow(cell, offsetX, offsetY, accum)
			}
			cursorY += rowH + (rIdx + 1 < grid.length ? rowGap : 0)
		}

		const totalH = Math.max(110, round2(cursorY + padY))
		return {
			resolved: {
				inputRaw: rawInput,
				resolvedSmiles: rawInput.trim(),
				displayFormula: "",
				inputKind: "chemfig"
			},
			atoms: accum.atoms,
			bonds: accum.bonds,
			viewBox: `0 0 ${totalW} ${totalH}`,
			...(accum.ringCircles.length > 0 ? { ringCircles: accum.ringCircles } : {}),
			...(accum.annotations.length > 0 ? { annotations: accum.annotations } : {}),
			...(accum.schemeArrows.length > 0 ? { schemeArrows: accum.schemeArrows } : {}),
			...(accum.schemePlusSigns.length > 0 ? { schemePlusSigns: accum.schemePlusSigns } : {}),
			isSkeletal: true
		}
	}

	type VerticalArrowRow = { readonly kind: "vertical_arrow"; readonly arrowKind: SchemeArrowKind }
	type ParsedTabularEntry =
		| VerticalArrowRow
		| { readonly kind: "row"; readonly row: LaidOutSchemeRow }

	const entries: Array<ParsedTabularEntry> = []
	for (const rawCells of splitRows) {
		const trimmed = (rawCells[0] ?? "").trim()
		if (trimmed.length === 0) continue

		const tikzMatch = TIKZ_ARROW_ROW_REGEX.exec(trimmed)
		if (tikzMatch !== null) {
			const from = parseCoordPair(tikzMatch[2]!)
			const to = parseCoordPair(tikzMatch[3]!)
			const opts = tikzMatch[1] ?? ""
			if (from !== null && to !== null && Math.abs(to.y - from.y) > Math.abs(to.x - from.x)) {
				const pointsUp = to.y > from.y
				const isBackward = (opts.includes("<-") && !opts.includes("->")) !== pointsUp
				const arrowKind: SchemeArrowKind = opts.includes("<=>")
					? "equilibrium"
					: opts.includes("<->")
						? "double"
						: isBackward
							? "backward"
							: "forward"
				entries.push({ kind: "vertical_arrow", arrowKind })
				continue
			}
		}
		if (/^\$?\\downarrow\$?$/.test(trimmed)) {
			entries.push({ kind: "vertical_arrow", arrowKind: "forward" })
			continue
		}
		if (/^\$?\\uparrow\$?$/.test(trimmed)) {
			entries.push({ kind: "vertical_arrow", arrowKind: "backward" })
			continue
		}

		const row = layoutSchemeRow(trimmed, submols)
		if (
			row.atoms.length > 0 ||
			row.schemeArrows.length > 0 ||
			row.schemePlusSigns.length > 0 ||
			row.annotations.length > 0
		) {
			entries.push({ kind: "row", row })
		}
	}

	if (entries.length === 0) {
		return layoutSchemeSequence(tabularBody, rawInput, submols)
	}

	const maxRowW = entries.reduce(
		(acc, entry) => (entry.kind === "row" ? Math.max(acc, entry.row.width) : acc),
		0
	)
	const totalW = Math.max(240, round2(maxRowW + padX * 2))

	let cursorY = padY
	for (let i = 0; i < entries.length; i += 1) {
		const entry = entries[i]!
		if (entry.kind === "vertical_arrow") {
			const cx = round2(totalW / 2)
			accum.schemeArrows.push({
				x1: cx,
				x2: cx,
				y: round2(cursorY + 2),
				y2: round2(cursorY + 34),
				kind: entry.arrowKind
			})
			cursorY += 36 + (i + 1 < entries.length ? rowGap : 0)
			continue
		}

		const { row } = entry
		const offsetX = round2((totalW - row.width) / 2)
		const offsetY = round2(cursorY - row.minY)
		const rowH = Math.max(36, round2(row.maxY - row.minY))
		pushLaidOutRow(row, offsetX, offsetY, accum)
		cursorY += rowH + (i + 1 < entries.length ? rowGap : 0)
	}

	const totalH = Math.max(110, round2(cursorY + padY))
	return {
		resolved: {
			inputRaw: rawInput,
			resolvedSmiles: rawInput.trim(),
			displayFormula: "",
			inputKind: "chemfig"
		},
		atoms: accum.atoms,
		bonds: accum.bonds,
		viewBox: `0 0 ${totalW} ${totalH}`,
		...(accum.ringCircles.length > 0 ? { ringCircles: accum.ringCircles } : {}),
		...(accum.annotations.length > 0 ? { annotations: accum.annotations } : {}),
		...(accum.schemeArrows.length > 0 ? { schemeArrows: accum.schemeArrows } : {}),
		...(accum.schemePlusSigns.length > 0 ? { schemePlusSigns: accum.schemePlusSigns } : {}),
		isSkeletal: true
	}
}

/** Parses TeX `\chemfig`, `\chemname`, or `\schemestart...\schemestop` into an SVG `Chem2DLayout`. */
export function layoutChemfig(rawInput: string): Chem2DLayout {
	if (rawInput.length > MAX_TIKZ_INPUT_CHARS) {
		return {
			resolved: {
				inputRaw: rawInput.slice(0, 256),
				resolvedSmiles: "",
				displayFormula: "",
				inputKind: "chemfig"
			},
			atoms: [],
			bonds: [],
			viewBox: "0 0 160 110",
			isSkeletal: true
		}
	}
	const { cleaned, submols } = stripCommentsAndPreamble(rawInput)
	const schemeMatch = /\\schemestart\b([\s\S]*?)\\schemestop\b/.exec(cleaned)
	if (schemeMatch !== null) {
		return layoutSchemeSequence(schemeMatch[1] ?? "", rawInput, submols)
	}

	const tabularBody = extractTabularBody(cleaned)
	if (tabularBody !== null) {
		return layoutTabularChemScheme(tabularBody, rawInput, submols)
	}

	const chemfigMatches = cleaned.match(/\\chemfig\b/g)
	if ((chemfigMatches?.length ?? 0) > 1 || /\\\+|\\rightarrow|\\rightleftharpoons|\$\+\$/.test(cleaned)) {
		return layoutSchemeSequence(cleaned, rawInput, submols)
	}

	const { expr, name } = extractSingleChemfigInput(cleaned)
	const mol = parseSingleChemfigMolecule(expr, submols)
	const padX = 28
	const padY = 24
	const width = Math.max(160, round2(mol.maxX - mol.minX + padX * 2))
	const height = Math.max(110, round2(mol.maxY - mol.minY + padY * 2))
	const dx = round2((width - (mol.maxX - mol.minX)) / 2 - mol.minX)
	const dy = round2((height - (mol.maxY - mol.minY)) / 2 - mol.minY)

	const placedAtoms: Array<Chem2DAtomPoint> = mol.atoms.map((a) => ({
		symbol: a.symbol,
		displayLabel: a.displayLabel,
		showLabel: a.showLabel,
		implicitH: 0,
		charge: a.charge,
		x: round2(a.x + dx),
		y: round2(a.y + dy)
	}))

	const placedBonds: Array<Chem2DBondSegment> = projectChemBonds(mol.atoms, mol.bonds, dx, dy)

	const formulaPreview = placedAtoms
		.filter((a) => a.showLabel)
		.map((a) => a.displayLabel)
		.join("–")

	return {
		resolved: {
			inputRaw: rawInput,
			resolvedSmiles: expr,
			displayFormula: formulaPreview,
			inputKind: "chemfig",
			...(name !== undefined ? { inferredName: name } : {})
		},
		atoms: placedAtoms,
		bonds: placedBonds,
		viewBox: `0 0 ${width} ${height}`,
		...(mol.ringCircles.length > 0
			? {
					ringCircles: mol.ringCircles.map((c) => ({
						cx: round2(c.cx + dx),
						cy: round2(c.cy + dy),
						r: c.r
					}))
				}
			: {}),
		...(mol.annotations.length > 0
			? {
					annotations: mol.annotations.map((ann) => ({
						...ann,
						x: round2(ann.x + dx),
						y: round2(ann.y + dy)
					}))
				}
			: {}),
		isSkeletal: true
	}
}
