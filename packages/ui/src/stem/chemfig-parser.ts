import { extractBalancedBlock, skipWhitespace, splitTopLevelCsv } from "@ahademy/domain"
import type { Chem2DAtomPoint, Chem2DBondSegment, Chem2DLayout } from "./chem-2d-layout"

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
}

interface ParsedAnnotation {
	readonly x: number
	readonly y: number
	readonly text: string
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
const round2 = (n: number): number => Math.round(n * 100) / 100
const round3 = (n: number): number => Math.round(n * 1000) / 1000

/** Detects whether raw chemistry text uses TeX `chemfig` / `\schemestart` syntax. */
export function isChemfigCode(raw: string): boolean {
	return /\\(?:chemfig|schemestart|chemname|setchemfig)\b/.test(raw)
}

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
	body = body.replace(
		/\\(?:documentclass(?:\[[^\]]*\])?\{[^}]*\}|usepackage(?:\[[^\]]*\])?\{[^}]*\}|setchemfig\{[^}]*\}|begin\{document\}|end\{document\})/g,
		" "
	)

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
		if (subName.length > 0) submols.set(subName, valBlk.content.trim())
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

const formatChemfigAtomText = (raw: string): string => {
	let s = raw.trim()
	if (s.length === 0) return ""
	s = s.replace(/\s+/g, "")
	s = s.replace(/\\(?:mathrm|text|mathbf|chemrel|lewis(?:\[[^\]]*\])?)\s*\{([^{}]*)\}/g, "$1")
	s = s.replace(/\\circ\b/g, "°")
	s = s.replace(/_\{([^{}]+)\}/g, (_m, inner: string) => mapSubOrSup(inner, SUBSCRIPT_CHAR_MAP))
	s = s.replace(/_([A-Za-z0-9+-])/g, (_m, ch: string) => SUBSCRIPT_CHAR_MAP[ch] ?? ch)
	s = s.replace(/\^\{([^{}]+)\}/g, (_m, inner: string) => mapSubOrSup(inner, SUPERSCRIPT_CHAR_MAP))
	s = s.replace(/\^([A-Za-z0-9+-])/g, (_m, ch: string) => SUPERSCRIPT_CHAR_MAP[ch] ?? ch)
	s = s.replace(/\\/g, "").replace(/[{}|]/g, "")
	return s.trim()
}

const detectAtomSymbolAndCharge = (displayLabel: string): { symbol: string; charge: number } => {
	const symbolMatch = /^[A-Z][a-z]?/.exec(displayLabel)
	const symbol = symbolMatch?.[0] ?? (displayLabel.length > 0 ? displayLabel[0]!.toUpperCase() : "C")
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
	defaultAngleDeg: number
): { readonly angleDeg: number; readonly lenPx: number } => {
	const parts = splitTopLevelCsv(rawOpts)
	const angleSlot = (parts[0] ?? "").trim()
	const lenSlot = (parts[1] ?? "").trim()

	let angleDeg = defaultAngleDeg
	if (angleSlot.startsWith("::")) {
		const rel = Number(angleSlot.slice(2).trim())
		if (Number.isFinite(rel)) angleDeg = defaultAngleDeg + rel
	} else if (angleSlot.startsWith(":")) {
		const abs = Number(angleSlot.slice(1).trim())
		if (Number.isFinite(abs)) angleDeg = abs
	} else if (angleSlot.length > 0) {
		const step = Number(angleSlot)
		if (Number.isFinite(step)) angleDeg = step * 45
	}

	let lenPx = BASE_BOND_LEN
	if (lenSlot.length > 0) {
		const mult = Number(lenSlot)
		if (Number.isFinite(mult) && mult > 0) lenPx = BASE_BOND_LEN * mult
	}
	return { angleDeg, lenPx }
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

		if (src.startsWith("\\charge", pos)) {
			let scan = pos + "\\charge".length
			const optBlk = src[scan] === "{" ? extractBalancedBlock(src, scan, "{", "}") : null
			if (optBlk !== null) {
				scan = skipWhitespace(src, optBlk.endIdx)
				const colonParts = optBlk.content.split(":")
				const deg = Number(colonParts[0]?.replace(/[[\]]/g, "").trim() ?? "45")
				const chargeText = formatChemfigAtomText(colonParts.slice(1).join(":"))
				const baseBlk = src[scan] === "{" ? extractBalancedBlock(src, scan, "{", "}") : null
				if (baseBlk !== null) {
					const baseText = formatChemfigAtomText(baseBlk.content)
					labelParts += baseText
					if (chargeText.length > 0) {
						const rad = ((Number.isFinite(deg) ? deg : 45) * Math.PI) / 180
						state.annotations.push({
							x: round2(anchorX + Math.cos(rad) * 14),
							y: round2(anchorY - Math.sin(rad) * 14),
							text: chargeText
						})
					}
					pos = baseBlk.endIdx
					continue
				}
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

		if (ch === "{") {
			const blk = extractBalancedBlock(src, pos, "{", "}")
			if (blk !== null) {
				labelParts += src.slice(pos, blk.endIdx)
				pos = blk.endIdx
				continue
			}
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

const parseRingBlock = (
	src: string,
	startPos: number,
	anchorAtomIdx: number,
	incomingAngleDeg: number,
	isFirstTokenInMolecule: boolean,
	state: MoleculeParseState
): number => {
	let pos = startPos + 1 // skip first *
	const hasAromaticCircle = src[pos] === "*"
	if (hasAromaticCircle) pos += 1

	const numMatch = /^(\d+)/.exec(src.slice(pos))
	if (numMatch === null) return startPos + 1
	const n = Math.max(3, Number(numMatch[1]!))
	pos += numMatch[1]!.length

	if (src[pos] === "[") {
		const opt = extractBalancedBlock(src, pos, "[", "]")
		if (opt !== null) pos = opt.endIdx
	}
	if (src[pos] !== "(") return pos
	const bodyBlk = extractBalancedBlock(src, pos, "(", ")")
	if (bodyBlk === null) return pos

	const extStepDeg = 360 / n
	const edgeAngleDeg = isFirstTokenInMolecule
		? -90 + 180 / n + (n % 2 === 0 ? 180 / n : 0)
		: incomingAngleDeg - (90 - 180 / n)

	// Precompute ideal centroid from regular polygon geometry for outward branch direction
	let simX = state.atoms[anchorAtomIdx]!.x
	let simY = state.atoms[anchorAtomIdx]!.y
	let sumX = simX
	let sumY = simY
	for (let k = 0; k < n - 1; k += 1) {
		const rad = ((edgeAngleDeg + k * extStepDeg) * Math.PI) / 180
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

	const ringSrc = bodyBlk.content
	let rPos = 0
	let prevAtomIdx = anchorAtomIdx
	let edgeIdx = 0

	while (rPos < ringSrc.length && edgeIdx <= n) {
		while (rPos < ringSrc.length && /\s/.test(ringSrc[rPos]!)) rPos += 1
		if (rPos >= ringSrc.length) break

		if (ringSrc[rPos] === "(") {
			const brBlk = extractBalancedBlock(ringSrc, rPos, "(", ")")
			if (brBlk !== null) {
				const vPt = state.atoms[prevAtomIdx]!
				const outwardDeg = (Math.atan2(-(vPt.y - ringCy), vPt.x - ringCx) * 180) / Math.PI
				parseChemfigSequence(brBlk.content, prevAtomIdx, outwardDeg, false, state)
				rPos = brBlk.endIdx
				continue
			}
		}

		if (ringSrc[rPos] === "*") {
			const prevPt = state.atoms[prevAtomIdx]!
			const inwardOrSharedDeg = (Math.atan2(-(ringCy - prevPt.y), ringCx - prevPt.x) * 180) / Math.PI
			rPos = parseRingBlock(ringSrc, rPos, prevAtomIdx, inwardOrSharedDeg, false, state)
			continue
		}

		const bond = matchBondToken(ringSrc, rPos)
		if (bond !== null && edgeIdx < n) {
			rPos += bond.length
			const curAngle = edgeAngleDeg + edgeIdx * extStepDeg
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
				...(bond.order === 2 ? { doubleSide: "left" as const } : {})
			})
			prevAtomIdx = nextAtomIdx
			edgeIdx += 1
			continue
		}

		if (ringSrc[rPos] === "?") {
			rPos += 1
			let hookName = "default"
			if (ringSrc[rPos] === "[") {
				const hBlk = extractBalancedBlock(ringSrc, rPos, "[", "]")
				if (hBlk !== null) {
					const hParts = splitTopLevelCsv(hBlk.content)
					hookName = (hParts[0] ?? "default").trim() || "default"
					rPos = hBlk.endIdx
				}
			}
			addHookReference(state, prevAtomIdx, hookName, "single", 1)
			continue
		}

		// Trailing atom token attached before branch
		if (!isAtomDelimiter(ringSrc[rPos]!)) {
			const curPt = state.atoms[prevAtomIdx]!
			const atomInfo = readChemfigAtomGroup(ringSrc, rPos, state, curPt.x, curPt.y)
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
	state: MoleculeParseState
): void {
	const cursor: ChainCursor = { atomIdx: startAtomIdx, angleDeg: initialAngleDeg }
	let pos = 0
	let isVeryFirstToken = allowRootRingStart

	while (pos < src.length) {
		while (pos < src.length && /\s/.test(src[pos]!)) pos += 1
		if (pos >= src.length) break

		if (src[pos] === "(") {
			const brBlk = extractBalancedBlock(src, pos, "(", ")")
			if (brBlk !== null) {
				parseChemfigSequence(brBlk.content, cursor.atomIdx, cursor.angleDeg, false, state)
				pos = brBlk.endIdx
				continue
			}
		}

		if (src[pos] === "*") {
			pos = parseRingBlock(src, pos, cursor.atomIdx, cursor.angleDeg, isVeryFirstToken, state)
			isVeryFirstToken = false
			continue
		}

		if (src[pos] === "?") {
			pos += 1
			let hookName = "default"
			let bondKind: ChemBondKind = "single"
			let order: 1 | 2 | 3 = 1
			if (src[pos] === "[") {
				const hBlk = extractBalancedBlock(src, pos, "[", "]")
				if (hBlk !== null) {
					const hParts = splitTopLevelCsv(hBlk.content)
					if (hParts[0] && hParts[0].length > 0) hookName = hParts[0].trim()
					if (hParts[1]) {
						const bMatch = matchBondToken(hParts[1].trim(), 0)
						if (bMatch !== null) {
							bondKind = bMatch.kind
							order = bMatch.order
						}
					}
					pos = hBlk.endIdx
				}
			}
			addHookReference(state, cursor.atomIdx, hookName, bondKind, order)
			continue
		}

		const bond = matchBondToken(src, pos)
		if (bond !== null) {
			pos += bond.length
			while (pos < src.length && /\s/.test(src[pos]!)) pos += 1
			let bondAngleDeg = cursor.angleDeg
			let bondLenPx = BASE_BOND_LEN
			if (src[pos] === "[") {
				const optBlk = extractBalancedBlock(src, pos, "[", "]")
				if (optBlk !== null) {
					const parsed = parseBondBracketSpec(optBlk.content, cursor.angleDeg)
					bondAngleDeg = parsed.angleDeg
					bondLenPx = parsed.lenPx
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
				bondKind: bond.kind
			})
			cursor.atomIdx = nextIdx
			cursor.angleDeg = bondAngleDeg
			isVeryFirstToken = false
			continue
		}

		if (!isAtomDelimiter(src[pos]!)) {
			const curPt = state.atoms[cursor.atomIdx]!
			const atomInfo = readChemfigAtomGroup(src, pos, state, curPt.x, curPt.y)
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

const parseSingleChemfigMolecule = (
	body: string,
	submols: ReadonlyMap<string, string>
): MoleculeParseState & {
	readonly minX: number
	readonly maxX: number
	readonly minY: number
	readonly maxY: number
} => {
	let expanded = body
	for (const [name, subBody] of submols.entries()) {
		expanded = expanded.replace(new RegExp(`\\\\!?${name}(?![A-Za-z0-9])`, "g"), subBody)
	}

	const state: MoleculeParseState = {
		atoms: [{ symbol: "C", displayLabel: "", showLabel: false, charge: 0, x: 0, y: 0 }],
		bonds: [],
		ringCircles: [],
		annotations: [],
		hooks: new Map()
	}

	parseChemfigSequence(expanded, 0, 0, true, state)

	// Drop unlabelled origin anchor only if no bonds exist and empty
	let minX = Number.POSITIVE_INFINITY
	let maxX = Number.NEGATIVE_INFINITY
	let minY = Number.POSITIVE_INFINITY
	let maxY = Number.NEGATIVE_INFINITY
	for (const atom of state.atoms) {
		minX = Math.min(minX, atom.x - (atom.showLabel ? 14 : 4))
		maxX = Math.max(maxX, atom.x + (atom.showLabel ? 14 : 4))
		minY = Math.min(minY, atom.y - 12)
		maxY = Math.max(maxY, atom.y + 12)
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
				inferredName = formatChemfigAtomText(titleBlk.content)
			}
			working = innerBlk.content.trim()
		}
	}

	const figMatch = /\\chemfig(?:\s*\[[^\]]*\])?\s*/.exec(working)
	if (figMatch !== null) {
		const blkPos = figMatch.index + figMatch[0].length
		const blk = working[blkPos] === "{" ? extractBalancedBlock(working, blkPos, "{", "}") : null
		if (blk !== null) {
			return { expr: blk.content.trim(), ...(inferredName ? { name: inferredName } : {}) }
		}
	}
	return { expr: working, ...(inferredName ? { name: inferredName } : {}) }
}

const parseArrowSpec = (
	specRaw: string
): {
	readonly kind: SchemeArrowKind
	readonly above?: string | undefined
	readonly below?: string | undefined
} => {
	let s = specRaw.trim()
	let kind: SchemeArrowKind = "forward"
	if (s.startsWith("<=>")) {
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
				const formatted = formatChemfigAtomText(blk.content.replace(/^\*\{[^}]*\}/, ""))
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

const layoutSchemeSequence = (
	schemeBody: string,
	rawInput: string,
	submols: ReadonlyMap<string, string>
): Chem2DLayout => {
	type SchemeToken =
		| { readonly kind: "mol"; readonly expr: string; readonly name?: string | undefined }
		| { readonly kind: "plus" }
		| {
				readonly kind: "arrow"
				readonly arrowKind: SchemeArrowKind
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
					scan = blk.endIdx
				}
			}
			const parsedArrow = parseArrowSpec(arrowSpecStr)
			tokens.push({
				kind: "arrow",
				arrowKind: parsedArrow.kind,
				...(parsedArrow.above !== undefined ? { above: parsedArrow.above } : {}),
				...(parsedArrow.below !== undefined ? { below: parsedArrow.below } : {})
			})
			pos = scan
			continue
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
						name: formatChemfigAtomText(arg2.content)
					})
					pos = arg2.endIdx
					continue
				}
			}
		}
		if (schemeBody.startsWith("\\chemfig", pos)) {
			let scan = skipWhitespace(schemeBody, pos + "\\chemfig".length)
			if (schemeBody[scan] === "[") {
				const optBlk = extractBalancedBlock(schemeBody, scan, "[", "]")
				if (optBlk !== null) scan = skipWhitespace(schemeBody, optBlk.endIdx)
			}
			const figBlk = schemeBody[scan] === "{" ? extractBalancedBlock(schemeBody, scan, "{", "}") : null
			if (figBlk !== null) {
				tokens.push({ kind: "mol", expr: figBlk.content.trim() })
				pos = figBlk.endIdx
				continue
			}
		}

		// Bare chunk until next TeX command
		let nextPos = pos + 1
		while (nextPos < schemeBody.length && schemeBody[nextPos] !== "\\") nextPos += 1
		const bare = schemeBody.slice(pos, nextPos).trim()
		if (bare.length > 0) {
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

	let cursorX = 24
	let globalMinY = -36
	let globalMaxY = 36

	for (const tok of tokens) {
		if (tok.kind === "plus") {
			schemePlusSigns.push({ x: round2(cursorX + 12), y: 0 })
			cursorX += 26
			continue
		}
		if (tok.kind === "arrow") {
			schemeArrows.push({
				x1: round2(cursorX + 8),
				x2: round2(cursorX + 64),
				y: 0,
				kind: tok.arrowKind,
				...(tok.above !== undefined ? { above: tok.above } : {}),
				...(tok.below !== undefined ? { below: tok.below } : {})
			})
			cursorX += 72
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
		for (const b of mol.bonds) {
			const p1 = mol.atoms[b.from]!
			const p2 = mol.atoms[b.to]!
			const bdx = p2.x - p1.x
			const bdy = p2.y - p1.y
			const len = Math.max(1, Math.hypot(bdx, bdy))
			allBonds.push({
				x1: round2(p1.x + dx),
				y1: round2(p1.y + dy),
				x2: round2(p2.x + dx),
				y2: round2(p2.y + dy),
				nx: round3(-bdy / len),
				ny: round3(bdx / len),
				order: b.order,
				inRing: b.inRing,
				bondKind: b.bondKind,
				...(b.doubleSide !== undefined ? { doubleSide: b.doubleSide } : {})
			})
		}
		for (const rc of mol.ringCircles) {
			allRingCircles.push({ cx: round2(rc.cx + dx), cy: round2(rc.cy + dy), r: rc.r })
		}
		for (const ann of mol.annotations) {
			allAnnotations.push({ x: round2(ann.x + dx), y: round2(ann.y + dy), text: ann.text })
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

	const totalW = Math.max(240, round2(cursorX + 14))
	const shiftY = round2(-globalMinY)
	const totalH = Math.max(110, round2(globalMaxY - globalMinY))

	const shiftedAtoms = allAtoms.map((a) => ({ ...a, y: round2(a.y + shiftY) }))
	const shiftedBonds = allBonds.map((b) => ({
		...b,
		y1: round2(b.y1 + shiftY),
		y2: round2(b.y2 + shiftY)
	}))
	const shiftedCircles = allRingCircles.map((c) => ({ ...c, cy: round2(c.cy + shiftY) }))
	const shiftedAnn = allAnnotations.map((a) => ({ ...a, y: round2(a.y + shiftY) }))
	const shiftedArrows = schemeArrows.map((a) => ({ ...a, y: round2(a.y + shiftY) }))
	const shiftedPlus = schemePlusSigns.map((p) => ({ ...p, y: round2(p.y + shiftY) }))

	return {
		resolved: {
			inputRaw: rawInput,
			resolvedSmiles: rawInput.trim(),
			displayFormula: "",
			inputKind: "chemfig"
		},
		atoms: shiftedAtoms,
		bonds: shiftedBonds,
		viewBox: `0 0 ${totalW} ${totalH}`,
		...(shiftedCircles.length > 0 ? { ringCircles: shiftedCircles } : {}),
		...(shiftedAnn.length > 0 ? { annotations: shiftedAnn } : {}),
		...(shiftedArrows.length > 0 ? { schemeArrows: shiftedArrows } : {}),
		...(shiftedPlus.length > 0 ? { schemePlusSigns: shiftedPlus } : {}),
		isSkeletal: true
	}
}

/** Parses TeX `\chemfig`, `\chemname`, or `\schemestart...\schemestop` into an SVG `Chem2DLayout`. */
export function layoutChemfig(rawInput: string): Chem2DLayout {
	const { cleaned, submols } = stripCommentsAndPreamble(rawInput)
	const schemeMatch = /\\schemestart\b([\s\S]*?)\\schemestop\b/.exec(cleaned)
	if (schemeMatch !== null) {
		return layoutSchemeSequence(schemeMatch[1] ?? "", rawInput, submols)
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

	const placedBonds: Array<Chem2DBondSegment> = mol.bonds.map((b) => {
		const p1 = placedAtoms[b.from]!
		const p2 = placedAtoms[b.to]!
		const bdx = p2.x - p1.x
		const bdy = p2.y - p1.y
		const len = Math.max(1, Math.hypot(bdx, bdy))
		return {
			x1: p1.x,
			y1: p1.y,
			x2: p2.x,
			y2: p2.y,
			nx: round3(-bdy / len),
			ny: round3(bdx / len),
			order: b.order,
			inRing: b.inRing,
			bondKind: b.bondKind,
			...(b.doubleSide !== undefined ? { doubleSide: b.doubleSide } : {})
		}
	})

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
						x: round2(ann.x + dx),
						y: round2(ann.y + dy),
						text: ann.text
					}))
				}
			: {}),
		isSkeletal: true
	}
}
