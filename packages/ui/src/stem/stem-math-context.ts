import { decodeStemBlockFence, STEM_FENCE_LANGUAGES } from "@ahademy/domain"
import { Effect } from "effect"
import {
	filterStemMathCommands,
	type MathCompletionMatch,
	type StemLocale,
	type StemMathOperatorTrigger
} from "./stem-math-catalog"
import { type InlineMathLineSpan, isEscapedAt, isLikelyCurrencyDollar } from "./stem-math-tokens"

export { isLikelyCurrencyDollar }
export type { InlineMathLineSpan, MathCompletionMatch }

const MAX_STEM_BLOCK_VALIDATION_CACHE = 256
const stemBlockValidationCache = new Map<string, boolean>()

function isStemBlockFenceValid(lang: string, payload: string): boolean {
	const key = `${lang}\0${payload}`
	const cached = stemBlockValidationCache.get(key)
	if (cached !== undefined) {
		return cached
	}
	const decoded = Effect.runSync(
		decodeStemBlockFence(lang, payload).pipe(
			Effect.match({
				onFailure: () => false,
				onSuccess: () => true
			})
		)
	)
	if (stemBlockValidationCache.size >= MAX_STEM_BLOCK_VALIDATION_CACHE) {
		const oldest = stemBlockValidationCache.keys().next().value
		if (oldest !== undefined) {
			stemBlockValidationCache.delete(oldest)
		}
	}
	stemBlockValidationCache.set(key, decoded)
	return decoded
}

export type StemDiagnosticCode =
	| "unclosed-inline-math"
	| "unclosed-display-math"
	| "unbalanced-braces"
	| "incomplete-frac"
	| "unclosed-environment"
	| "invalid-stem-block"

export interface StemEditorDiagnostic {
	readonly from: number
	readonly to: number
	readonly code: StemDiagnosticCode
	readonly message: Readonly<Record<StemLocale, string>>
}

export interface EditorTriggerOptions {
	readonly enableSlashBlocks?: boolean | undefined
	readonly enableMentions?: boolean | undefined
}

export type MathSpanKind =
	| "prose"
	| "inline-math"
	| "display-math"
	| "unclosed-inline-math"
	| "code"

export interface MathSpanAnalysis {
	readonly kind: MathSpanKind
	readonly insideMath: boolean
	readonly spanFrom?: number | undefined
	readonly spanTo?: number | undefined
	readonly contentFrom?: number | undefined
	readonly contentTo?: number | undefined
	readonly unclosedDelimiterFrom?: number | undefined
}

export type MatrixBracketEnv = "pmatrix" | "bmatrix" | "Bmatrix" | "vmatrix"

export interface ActiveMatrixContext {
	readonly env: MatrixBracketEnv
	readonly from: number
	readonly to: number
	readonly rows: ReadonlyArray<ReadonlyArray<string>>
	readonly rowCount: number
	readonly colCount: number
	readonly cursorRow: number
	readonly cursorCol: number
}

export interface EditorCursorContext {
	readonly analysis: MathSpanAnalysis
	readonly activeMatrix: ActiveMatrixContext | null
	readonly completionMatch: MathCompletionMatch | null
	readonly activeFormula: string | null
	readonly activeDiagnostic: StemEditorDiagnostic | null
}

export interface MatrixTransformResult {
	readonly from: number
	readonly to: number
	readonly insert: string
	readonly selectionFrom: number
	readonly selectionTo: number
}

interface TextRange {
	readonly from: number
	readonly to: number
	readonly isFence: boolean
	readonly isUnclosed?: boolean | undefined
}

export interface PrecomputedDocScan {
	readonly codeRanges: ReadonlyArray<TextRange>
	readonly masked: string
}

function findCodeRanges(text: string): ReadonlyArray<TextRange> {
	const ranges: Array<TextRange> = []
	let offset = 0
	let openFenceStart: number | null = null
	let openFenceChar: "`" | "~" | null = null
	let openFenceLen = 0

	while (offset <= text.length) {
		const nlIdx = text.indexOf("\n", offset)
		const lineEnd = nlIdx === -1 ? text.length : nlIdx
		const line = text.slice(offset, lineEnd)

		if (openFenceStart === null) {
			const fenceOpen = line.match(/^[ \t]{0,3}(`{3,}|~{3,})(.*)$/)
			const fence = fenceOpen?.[1] ?? ""
			const fenceChar = fence[0] === "~" ? "~" : "`"
			const rest = fenceOpen?.[2] ?? ""
			// Per CommonMark §4.5, a backtick code fence info string cannot contain backticks.
			if (fenceOpen !== null && (fenceChar === "~" || !rest.includes("`"))) {
				openFenceStart = offset
				openFenceChar = fenceChar
				openFenceLen = fence.length
			} else {
				let i = 0
				while (i < line.length) {
					if (line[i] === "`") {
						let ticks = 1
						while (i + ticks < line.length && line[i + ticks] === "`") {
							ticks += 1
						}
						const closer = "`".repeat(ticks)
						let closeIdx = line.indexOf(closer, i + ticks)
						while (
							closeIdx !== -1 &&
							(line[closeIdx - 1] === "`" || line[closeIdx + ticks] === "`")
						) {
							closeIdx = line.indexOf(closer, closeIdx + 1)
						}
						if (closeIdx !== -1) {
							ranges.push({
								from: offset + i,
								to: offset + closeIdx + ticks,
								isFence: false
							})
							i = closeIdx + ticks
							continue
						}
						i += ticks
						continue
					}
					i += 1
				}
			}
		} else {
			const trimmedClose = line.trim()
			const isValidClose =
				openFenceChar !== null &&
				trimmedClose.length >= openFenceLen &&
				trimmedClose.split("").every((ch) => ch === openFenceChar)
			if (isValidClose) {
				ranges.push({
					from: openFenceStart,
					to: lineEnd,
					isFence: true
				})
				openFenceStart = null
				openFenceChar = null
				openFenceLen = 0
			}
		}

		if (nlIdx === -1) {
			break
		}
		offset = nlIdx + 1
	}

	if (openFenceStart !== null) {
		ranges.push({
			from: openFenceStart,
			to: text.length,
			isFence: true,
			isUnclosed: true
		})
	}

	return ranges
}

export function scanDocCodeRanges(text: string): PrecomputedDocScan {
	const codeRanges = findCodeRanges(text)
	if (codeRanges.length === 0) {
		return { codeRanges, masked: text }
	}
	const parts: Array<string> = []
	let cursor = 0
	for (const range of codeRanges) {
		if (range.from > cursor) {
			parts.push(text.slice(cursor, range.from))
		}
		parts.push(text.slice(range.from, range.to).replace(/[^\n]/g, " "))
		cursor = range.to
	}
	if (cursor < text.length) {
		parts.push(text.slice(cursor))
	}
	return { codeRanges, masked: parts.join("") }
}

export function maskCodeRanges(text: string): string {
	return scanDocCodeRanges(text).masked
}

function findDoubleDollarPositions(masked: string): ReadonlyArray<number> {
	const positions: Array<number> = []
	let i = 0
	while (i < masked.length - 1) {
		if (masked[i] === "$" && masked[i + 1] === "$" && !isEscapedAt(masked, i)) {
			positions.push(i)
			i += 2
			continue
		}
		i += 1
	}
	return positions
}

export function collectMatchedDisplayMathSpans(
	masked: string
): ReadonlyArray<{ readonly from: number; readonly to: number }> {
	const doublePositions = findDoubleDollarPositions(masked)
	const spans: Array<{ readonly from: number; readonly to: number }> = []
	for (let i = 0; i + 1 < doublePositions.length; i += 2) {
		const open = doublePositions[i]
		const close = doublePositions[i + 1]
		if (open !== undefined && close !== undefined) {
			spans.push({ from: open, to: close + 2 })
		}
	}
	return spans
}

function collectLineMathDollars(
	masked: string,
	lineStart: number,
	lineEnd: number,
	matchedDisplaySpans: ReadonlyArray<{ readonly from: number; readonly to: number }>
): ReadonlyArray<number> {
	const rawDollars: Array<number> = []
	for (let i = lineStart; i < lineEnd; i += 1) {
		if (masked[i] !== "$" || isEscapedAt(masked, i)) {
			continue
		}
		if (masked[i + 1] === "$") {
			i += 1
			continue
		}
		const insideDisplay = matchedDisplaySpans.some((span) => i >= span.from && i < span.to)
		if (insideDisplay) {
			continue
		}
		rawDollars.push(i)
	}
	const lineText = masked.slice(lineStart, lineEnd)
	const filtered: Array<number> = []
	for (let idx = 0; idx < rawDollars.length; idx += 1) {
		const absPos = rawDollars[idx]
		if (absPos === undefined) {
			continue
		}
		if (filtered.length % 2 === 0) {
			const remaining = rawDollars.length - 1 - idx
			if (isLikelyCurrencyDollar(lineText, absPos - lineStart, remaining)) {
				continue
			}
		}
		filtered.push(absPos)
	}
	return filtered
}

export function collectLineInlineMathSpans(
	masked: string,
	lineStart: number,
	lineEnd: number,
	matchedDisplaySpans: ReadonlyArray<{ readonly from: number; readonly to: number }>
): ReadonlyArray<InlineMathLineSpan> {
	const dollars = collectLineMathDollars(masked, lineStart, lineEnd, matchedDisplaySpans)
	const spans: Array<InlineMathLineSpan> = []
	for (let i = 0; i + 1 < dollars.length; i += 2) {
		const open = dollars[i]
		const close = dollars[i + 1]
		if (open === undefined || close === undefined) {
			continue
		}
		spans.push({
			from: open,
			to: close + 1,
			contentFrom: open + 1,
			contentTo: close
		})
	}
	return spans
}

function analyzeMathSpanAtWithScan(
	doc: string,
	clamped: number,
	scan: PrecomputedDocScan
): MathSpanAnalysis {
	const { codeRanges, masked } = scan

	for (const range of codeRanges) {
		if (range.isFence) {
			const isUnclosedAtEof = range.isUnclosed === true
			if (
				(clamped > range.from && clamped < range.to) ||
				(isUnclosedAtEof && clamped >= range.from)
			) {
				return { kind: "code", insideMath: false }
			}
		} else if (clamped > range.from && clamped < range.to) {
			return { kind: "code", insideMath: false }
		}
	}

	const doublePositions = findDoubleDollarPositions(masked)
	const matchedDisplaySpans: Array<{ readonly from: number; readonly to: number }> = []

	for (let i = 0; i + 1 < doublePositions.length; i += 2) {
		const open = doublePositions[i]
		const close = doublePositions[i + 1]
		if (open === undefined || close === undefined) {
			continue
		}
		matchedDisplaySpans.push({ from: open, to: close + 2 })
		if (clamped >= open + 2 && clamped <= close) {
			return {
				kind: "display-math",
				insideMath: true,
				spanFrom: open,
				spanTo: close + 2,
				contentFrom: open + 2,
				contentTo: close
			}
		}
	}

	if (doublePositions.length % 2 === 1) {
		const trailingOpen = doublePositions[doublePositions.length - 1]
		if (trailingOpen !== undefined && clamped >= trailingOpen + 2) {
			const hasFenceBetween = codeRanges.some(
				(range) => range.isFence && range.from > trailingOpen && range.from < clamped
			)
			if (!hasFenceBetween) {
				return {
					kind: "display-math",
					insideMath: true,
					spanFrom: trailingOpen,
					contentFrom: trailingOpen + 2,
					unclosedDelimiterFrom: trailingOpen
				}
			}
		}
	}

	const lineStartIdx = doc.lastIndexOf("\n", Math.max(0, clamped - 1))
	const lineStart = lineStartIdx === -1 ? 0 : lineStartIdx + 1
	const nextNl = doc.indexOf("\n", clamped)
	const lineEnd = nextNl === -1 ? doc.length : nextNl

	const singleDollars = collectLineMathDollars(masked, lineStart, lineEnd, matchedDisplaySpans)

	for (let i = 0; i + 1 < singleDollars.length; i += 2) {
		const open = singleDollars[i]
		const close = singleDollars[i + 1]
		if (open === undefined || close === undefined) {
			continue
		}
		if (clamped >= open + 1 && clamped <= close) {
			return {
				kind: "inline-math",
				insideMath: true,
				spanFrom: open,
				spanTo: close + 1,
				contentFrom: open + 1,
				contentTo: close
			}
		}
	}

	if (singleDollars.length % 2 === 1) {
		const open = singleDollars[singleDollars.length - 1]
		if (open !== undefined && clamped > open) {
			return {
				kind: "unclosed-inline-math",
				insideMath: true,
				spanFrom: open,
				contentFrom: open + 1,
				unclosedDelimiterFrom: open
			}
		}
	}

	return { kind: "prose", insideMath: false }
}

export function analyzeMathSpanAt(doc: string, pos: number): MathSpanAnalysis {
	const clamped = Math.max(0, Math.min(pos, doc.length))
	return analyzeMathSpanAtWithScan(doc, clamped, scanDocCodeRanges(doc))
}

interface ExtractedBaseToken {
	readonly token: string
	readonly relFrom: number
}

function findMatchingOpen(
	input: string,
	closeIdx: number,
	openCh: string,
	closeCh: string
): number {
	let depth = 0
	for (let i = closeIdx; i >= 0; i -= 1) {
		const ch = input[i]
		if (ch === closeCh && !isEscapedAt(input, i)) {
			depth += 1
		} else if (ch === openCh && !isEscapedAt(input, i)) {
			depth -= 1
			if (depth === 0) {
				return i
			}
		}
	}
	return -1
}

function extractPrecedingBaseToken(prefix: string): ExtractedBaseToken | null {
	if (prefix.length === 0) {
		return null
	}
	const end = prefix.length
	const lastChar = prefix[end - 1]
	if (lastChar === undefined || /\s/.test(lastChar)) {
		return null
	}

	if (lastChar === ")") {
		const openParen = findMatchingOpen(prefix, end - 1, "(", ")")
		if (openParen === -1) {
			return null
		}
		let start = openParen
		while (start > 0 && /[A-Za-z0-9_]/.test(prefix[start - 1] ?? "")) {
			start -= 1
		}
		if (start > 0 && prefix[start - 1] === "\\") {
			start -= 1
		}
		return { token: prefix.slice(start, end), relFrom: start }
	}

	if (lastChar === "}") {
		const openBrace = findMatchingOpen(prefix, end - 1, "{", "}")
		if (openBrace === -1) {
			return null
		}
		let start = openBrace
		while (start > 0) {
			if (prefix[start - 1] === "}") {
				const prevBrace = findMatchingOpen(prefix, start - 1, "{", "}")
				if (prevBrace === -1) {
					break
				}
				start = prevBrace
				continue
			}
			if (prefix[start - 1] === "]") {
				const prevBracket = findMatchingOpen(prefix, start - 1, "[", "]")
				if (prevBracket === -1) {
					break
				}
				start = prevBracket
				continue
			}
			break
		}
		if (start > 0 && (prefix[start - 1] === "^" || prefix[start - 1] === "_")) {
			const nested = extractPrecedingBaseToken(prefix.slice(0, start - 1))
			if (nested !== null) {
				start = nested.relFrom
			}
		} else {
			while (start > 0 && /[A-Za-z]/.test(prefix[start - 1] ?? "")) {
				start -= 1
			}
			if (start > 0 && prefix[start - 1] === "\\") {
				start -= 1
			}
		}
		return { token: prefix.slice(start, end), relFrom: start }
	}

	if (/[A-Za-z0-9.]/.test(lastChar)) {
		let start = end - 1
		while (start > 0 && /[A-Za-z0-9._]/.test(prefix[start - 1] ?? "")) {
			start -= 1
		}
		if (start > 0 && prefix[start - 1] === "\\") {
			start -= 1
		}
		return { token: prefix.slice(start, end), relFrom: start }
	}

	return null
}

function buildOperatorMatch(
	operator: StemMathOperatorTrigger,
	pos: number,
	segmentStart: number,
	beforeOperator: string
): MathCompletionMatch {
	const base =
		operator === "/" || operator === "^" ? extractPrecedingBaseToken(beforeOperator) : null
	if (base !== null) {
		return {
			kind: "operator",
			query: operator,
			operator,
			replaceFrom: pos - 1,
			replaceTo: pos,
			insideMath: true,
			baseToken: base.token,
			baseFrom: segmentStart + base.relFrom
		}
	}
	return {
		kind: "operator",
		query: operator,
		operator,
		replaceFrom: pos - 1,
		replaceTo: pos,
		insideMath: true
	}
}

function detectMathCompletionTriggerWithAnalysis(
	doc: string,
	clamped: number,
	analysis: MathSpanAnalysis,
	hasSelection: boolean,
	options: EditorTriggerOptions = {}
): MathCompletionMatch | null {
	if (hasSelection || analysis.kind === "code") {
		return null
	}

	const prevNl = doc.lastIndexOf("\n", Math.max(0, clamped - 1))
	const lineStart = prevNl === -1 ? 0 : prevNl + 1

	if (analysis.insideMath) {
		const segmentStart = Math.max(lineStart, analysis.contentFrom ?? lineStart)
		const before = doc.slice(segmentStart, clamped)

		if (
			before.length > 0 &&
			(before.endsWith("/") || before.endsWith("^") || before.endsWith("_")) &&
			!isEscapedAt(before, before.length - 1)
		) {
			const opChar = before[before.length - 1]
			if (opChar === "/" || opChar === "^" || opChar === "_") {
				const candidate = buildOperatorMatch(opChar, clamped, segmentStart, before.slice(0, -1))
				if (filterStemMathCommands(candidate, 1).length > 0) {
					return candidate
				}
			}
		}

		const slashMatch = before.match(/\\([a-zA-Z][a-zA-Z0-9-]{0,23})?$/)
		if (slashMatch !== null) {
			const slashRelIdx = before.length - slashMatch[0].length
			// Double backslash `\\` is a LaTeX matrix/cases row break, not a command trigger.
			if (!isEscapedAt(before, slashRelIdx)) {
				const candidate: MathCompletionMatch = {
					kind: "backslash",
					query: slashMatch[1] ?? "",
					replaceFrom: segmentStart + slashRelIdx,
					replaceTo: clamped,
					insideMath: true
				}
				if (filterStemMathCommands(candidate, 1).length > 0) {
					return candidate
				}
			}
		}

		const keywordMatch = before.match(/(?:^|[^a-zA-Z0-9\\])([a-zA-Z]{2,20})$/)
		if (keywordMatch !== null) {
			const word = keywordMatch[1] ?? ""
			const wordRelStart = before.length - word.length
			const beforeWord = before.slice(0, wordRelStart)
			const insideEnvName =
				/\\(?:begin|end)\{$/.test(beforeWord) ||
				/\\(?:mathrm|text|mathbf|operatorname)\{$/.test(beforeWord)
			if (!insideEnvName) {
				const candidate: MathCompletionMatch = {
					kind: "keyword",
					query: word,
					replaceFrom: segmentStart + wordRelStart,
					replaceTo: clamped,
					insideMath: true
				}
				if (filterStemMathCommands(candidate, 1).length > 0) {
					return candidate
				}
			}
		}

		return null
	}

	const beforeProse = doc.slice(lineStart, clamped)

	if (options.enableSlashBlocks === true) {
		const slashBlockMatch = beforeProse.match(/^[ \t]*\/([\p{L}0-9_-]{0,24})$/u)
		if (slashBlockMatch !== null) {
			const slashRelIdx = beforeProse.indexOf("/")
			const candidate: MathCompletionMatch = {
				kind: "slash-block",
				query: slashBlockMatch[1] ?? "",
				replaceFrom: lineStart + slashRelIdx,
				replaceTo: clamped,
				insideMath: false
			}
			if (filterStemMathCommands(candidate, 1).length > 0) {
				return candidate
			}
		}
	}

	if (options.enableMentions === true) {
		const mentionMatch = beforeProse.match(/(?:^|[\s([{])@([\p{L}0-9_.-]{0,32})$/u)
		if (mentionMatch !== null) {
			const rawMatch = mentionMatch[0]
			const atOffsetInMatch = rawMatch.indexOf("@")
			const atRelIdx = beforeProse.length - rawMatch.length + atOffsetInMatch
			return {
				kind: "mention",
				query: mentionMatch[1] ?? "",
				replaceFrom: lineStart + atRelIdx,
				replaceTo: clamped,
				insideMath: false
			}
		}
	}

	const proseSlash = beforeProse.match(/(?:^|[\s([{])\\([a-zA-Z][a-zA-Z0-9-]{0,19})?$/)
	if (proseSlash !== null) {
		const rawMatch = proseSlash[0]
		const backslashOffsetInMatch = rawMatch.indexOf("\\")
		const backslashRelIdx = beforeProse.length - rawMatch.length + backslashOffsetInMatch
		if (!isEscapedAt(beforeProse, backslashRelIdx)) {
			const candidate: MathCompletionMatch = {
				kind: "backslash",
				query: proseSlash[1] ?? "",
				replaceFrom: lineStart + backslashRelIdx,
				replaceTo: clamped,
				insideMath: false
			}
			if (filterStemMathCommands(candidate, 1).length > 0) {
				return candidate
			}
		}
	}

	// Suppress bare-word prose triggers mid-word or after accented Unicode letters/URLs.
	const nextChar = doc[clamped]
	if (nextChar !== undefined && /[\p{L}0-9]/u.test(nextChar)) {
		return null
	}
	const bareWordMatch = beforeProse.match(/([a-zA-Z][a-zA-Z0-9-]{1,19})$/)
	if (bareWordMatch !== null) {
		const word = bareWordMatch[1] ?? ""
		const wordRelStart = beforeProse.length - word.length
		const prevChar = wordRelStart > 0 ? beforeProse[wordRelStart - 1] : undefined
		const blockedBefore =
			prevChar !== undefined &&
			(/\p{L}/u.test(prevChar) ||
				prevChar === "\\" ||
				prevChar === "`" ||
				prevChar === "$" ||
				prevChar === "_" ||
				prevChar === "/" ||
				prevChar === ".")
		if (!blockedBefore) {
			const candidate: MathCompletionMatch = {
				kind: "prose-keyword",
				query: word,
				replaceFrom: lineStart + wordRelStart,
				replaceTo: clamped,
				insideMath: false
			}
			if (filterStemMathCommands(candidate, 1).length > 0) {
				return candidate
			}
		}
	}

	return null
}

export function detectMathCompletionTrigger(
	doc: string,
	pos: number,
	hasSelection = false,
	options: EditorTriggerOptions = {}
): MathCompletionMatch | null {
	const clamped = Math.max(0, Math.min(pos, doc.length))
	const analysis = analyzeMathSpanAtWithScan(doc, clamped, scanDocCodeRanges(doc))
	return detectMathCompletionTriggerWithAnalysis(doc, clamped, analysis, hasSelection, options)
}

const STEM_FENCE_LANGUAGE_SET = new Set<string>(STEM_FENCE_LANGUAGES)

function findMatchingBraceEnd(input: string, openIdx: number): number {
	if (input[openIdx] !== "{") {
		return -1
	}
	let depth = 0
	for (let i = openIdx; i < input.length; i += 1) {
		if (input[i] === "{" && !isEscapedAt(input, i)) {
			depth += 1
		} else if (input[i] === "}" && !isEscapedAt(input, i)) {
			depth -= 1
			if (depth === 0) {
				return i + 1
			}
		}
	}
	return -1
}

export function validateStemMathFormula(
	formula: string,
	docFrom: number,
	docTo: number
): StemEditorDiagnostic | null {
	let braceDepth = 0
	for (let i = 0; i < formula.length; i += 1) {
		const ch = formula[i]
		if (ch === "{" && !isEscapedAt(formula, i)) {
			braceDepth += 1
		} else if (ch === "}" && !isEscapedAt(formula, i)) {
			braceDepth -= 1
			if (braceDepth < 0) {
				return {
					from: docFrom,
					to: docTo,
					code: "unbalanced-braces",
					message: {
						vi: "Ngoặc nhọn } thừa hoặc thiếu cặp { } trong công thức.",
						en: "Unbalanced curly braces { } in math formula."
					}
				}
			}
		}
	}
	if (braceDepth !== 0) {
		return {
			from: docFrom,
			to: docTo,
			code: "unbalanced-braces",
			message: {
				vi: "Thiếu dấu } đóng ngoặc nhọn trong công thức.",
				en: "Missing closing } brace in math formula."
			}
		}
	}

	const envStack: Array<string> = []
	for (const match of formula.matchAll(/\\(begin|end)\{([A-Za-z*]+)\}/g)) {
		const kind = match[1]
		const env = match[2] ?? ""
		if (kind === "begin") {
			envStack.push(env)
		} else {
			const top = envStack.pop()
			if (top !== env) {
				return {
					from: docFrom,
					to: docTo,
					code: "unclosed-environment",
					message: {
						vi: `Cặp \\begin{${top ?? env}} ... \\end{${env}} chưa khớp.`,
						en: `Mismatched \\begin{${top ?? env}} ... \\end{${env}} environment.`
					}
				}
			}
		}
	}
	if (envStack.length > 0) {
		const missing = envStack[envStack.length - 1] ?? ""
		return {
			from: docFrom,
			to: docTo,
			code: "unclosed-environment",
			message: {
				vi: `Thiếu \\end{${missing}} để đóng khối công thức.`,
				en: `Missing \\end{${missing}} for math environment.`
			}
		}
	}

	for (const match of formula.matchAll(/\\d?frac(?![A-Za-z])/g)) {
		const afterCmd = (match.index ?? 0) + match[0].length
		let cursor = afterCmd
		while (cursor < formula.length && formula[cursor] === " ") {
			cursor += 1
		}
		if (formula[cursor] !== "{") {
			return {
				from: docFrom,
				to: docTo,
				code: "incomplete-frac",
				message: {
					vi: "Phân số \\frac cần đủ tử số và mẫu số: \\frac{tử}{mẫu}.",
					en: "Fraction \\frac requires both numerator and denominator: \\frac{a}{b}."
				}
			}
		}
		const afterNum = findMatchingBraceEnd(formula, cursor)
		let denStart = afterNum
		while (denStart < formula.length && formula[denStart] === " ") {
			denStart += 1
		}
		if (formula[denStart] !== "{") {
			return {
				from: docFrom,
				to: docTo,
				code: "incomplete-frac",
				message: {
					vi: "Thiếu mẫu số {mẫu} cho \\frac.",
					en: "Missing denominator {b} for \\frac."
				}
			}
		}
	}

	return null
}

function validateStemFenceRange(
	doc: string,
	range: { readonly from: number; readonly to: number; readonly isFence: boolean }
): StemEditorDiagnostic | null {
	if (!range.isFence) {
		return null
	}
	const blockText = doc.slice(range.from, range.to)
	const headerMatch = blockText.match(
		/^[ \t]{0,3}`{3,}([a-z0-9-]+)[ \t]*\n([\s\S]*?)\n[ \t]{0,3}`{3,}[ \t]*$/
	)
	if (headerMatch === null) {
		return null
	}
	const lang = headerMatch[1] ?? ""
	const payload = headerMatch[2] ?? ""
	if (!STEM_FENCE_LANGUAGE_SET.has(lang)) {
		return null
	}
	if (!isStemBlockFenceValid(lang, payload)) {
		return {
			from: range.from,
			to: range.to,
			code: "invalid-stem-block",
			message: {
				vi: `Khối ${lang} chưa đúng định dạng JSON chuẩn.`,
				en: `Invalid JSON payload in ${lang} block.`
			}
		}
	}
	return null
}

export function validateStemEditorDiagnostics(
	doc: string,
	precomputedScan?: PrecomputedDocScan
): ReadonlyArray<StemEditorDiagnostic> {
	const diagnostics: Array<StemEditorDiagnostic> = []
	const scan = precomputedScan ?? scanDocCodeRanges(doc)
	const { codeRanges, masked } = scan

	const doublePositions = findDoubleDollarPositions(masked)
	const matchedDisplaySpans: Array<{ readonly from: number; readonly to: number }> = []
	for (let i = 0; i + 1 < doublePositions.length; i += 2) {
		const open = doublePositions[i]
		const close = doublePositions[i + 1]
		if (open === undefined || close === undefined) {
			continue
		}
		matchedDisplaySpans.push({ from: open, to: close + 2 })
		const formula = doc.slice(open + 2, close)
		const diag = validateStemMathFormula(formula, open, close + 2)
		if (diag !== null) {
			diagnostics.push(diag)
		}
	}
	if (doublePositions.length % 2 === 1) {
		const trailingOpen = doublePositions[doublePositions.length - 1]
		if (trailingOpen !== undefined) {
			diagnostics.push({
				from: trailingOpen,
				to: Math.min(doc.length, trailingOpen + 2),
				code: "unclosed-display-math",
				message: {
					vi: "Thiếu dấu $$ đóng cho khối công thức.",
					en: "Unclosed $$ display math delimiter."
				}
			})
		}
	}

	let lineStart = 0
	while (lineStart <= doc.length) {
		const nlIdx = doc.indexOf("\n", lineStart)
		const lineEnd = nlIdx === -1 ? doc.length : nlIdx
		const dollars = collectLineMathDollars(masked, lineStart, lineEnd, matchedDisplaySpans)
		for (let i = 0; i + 1 < dollars.length; i += 2) {
			const open = dollars[i]
			const close = dollars[i + 1]
			if (open === undefined || close === undefined) {
				continue
			}
			const formula = doc.slice(open + 1, close)
			const diag = validateStemMathFormula(formula, open, close + 1)
			if (diag !== null) {
				diagnostics.push(diag)
			}
		}
		if (dollars.length % 2 === 1) {
			const open = dollars[dollars.length - 1]
			if (open !== undefined) {
				diagnostics.push({
					from: open,
					to: Math.max(open + 1, lineEnd),
					code: "unclosed-inline-math",
					message: {
						vi: "Thiếu dấu $ đóng công thức trên dòng này.",
						en: "Unclosed $ inline math delimiter on this line."
					}
				})
			}
		}
		if (nlIdx === -1) {
			break
		}
		lineStart = nlIdx + 1
	}

	for (const range of codeRanges) {
		const fenceDiag = validateStemFenceRange(doc, range)
		if (fenceDiag !== null) {
			diagnostics.push(fenceDiag)
		}
	}

	return diagnostics
}

export interface ActiveMultiLineMathEnv {
	readonly env: "aligned" | "align" | "align*" | "cases" | "orcases"
	readonly from: number
	readonly to: number
}

function isMultiLineMathEnv(value: string): value is ActiveMultiLineMathEnv["env"] {
	return (
		value === "aligned" ||
		value === "align" ||
		value === "align*" ||
		value === "cases" ||
		value === "orcases"
	)
}

export function parseAlignedOrCasesAtCursor(
	doc: string,
	pos: number
): ActiveMultiLineMathEnv | null {
	const clamped = Math.max(0, Math.min(pos, doc.length))
	const scan = scanDocCodeRanges(doc)
	const analysis = analyzeMathSpanAtWithScan(doc, clamped, scan)
	if (!analysis.insideMath || !doc.includes("\\begin{")) {
		return null
	}
	const tokenRegex = /\\(begin|end)\{(aligned|align\*?|cases|orcases)\}/g
	const stack: Array<{ readonly env: ActiveMultiLineMathEnv["env"]; readonly from: number; readonly bodyStart: number }> = []
	let best: ActiveMultiLineMathEnv | null = null
	for (const match of scan.masked.matchAll(tokenRegex)) {
		const kind = match[1]
		const env = match[2]
		if (env === undefined || !isMultiLineMathEnv(env)) {
			continue
		}
		const idx = match.index ?? 0
		if (kind === "begin") {
			stack.push({
				env,
				from: idx,
				bodyStart: idx + match[0].length
			})
		} else {
			for (let s = stack.length - 1; s >= 0; s -= 1) {
				if (stack[s]?.env === env) {
					const opener = stack[s]!
					stack.splice(s)
					const to = idx + match[0].length
					const bodyEnd = idx
					if (clamped >= opener.bodyStart && clamped <= bodyEnd) {
						if (best === null || to - opener.from < best.to - best.from) {
							best = { env, from: opener.from, to }
						}
					}
					break
				}
			}
		}
	}
	return best
}

export function isMatrixBracketEnv(value: string): value is MatrixBracketEnv {
	return value === "pmatrix" || value === "bmatrix" || value === "Bmatrix" || value === "vmatrix"
}

interface ParsedCellSlice {
	readonly text: string
	readonly from: number
	readonly to: number
}

function splitMatrixRowsAndCells(body: string): ReadonlyArray<ReadonlyArray<ParsedCellSlice>> {
	const rowBounds: Array<{ readonly from: number; readonly to: number }> = []
	let rowStart = 0
	let braceDepth = 0
	let envDepth = 0
	let i = 0
	while (i < body.length) {
		const ch = body[i]
		if (ch === "\\" && !isEscapedAt(body, i)) {
			if (body.startsWith("\\begin{", i)) {
				envDepth += 1
				i += 7
				continue
			}
			if (body.startsWith("\\end{", i)) {
				envDepth = Math.max(0, envDepth - 1)
				i += 5
				continue
			}
			if (braceDepth === 0 && envDepth === 0 && body[i + 1] === "\\") {
				rowBounds.push({ from: rowStart, to: i })
				i += 2
				rowStart = i
				continue
			}
		} else if (ch === "{" && !isEscapedAt(body, i)) {
			braceDepth += 1
		} else if (ch === "}" && !isEscapedAt(body, i)) {
			braceDepth = Math.max(0, braceDepth - 1)
		}
		i += 1
	}
	rowBounds.push({ from: rowStart, to: body.length })

	return rowBounds.map((row) => {
		const cells: Array<ParsedCellSlice> = []
		let cellStart = row.from
		let depth = 0
		let cellEnvDepth = 0
		for (let j = row.from; j < row.to; j += 1) {
			const ch = body[j]
			if (ch === "\\" && !isEscapedAt(body, j)) {
				if (body.startsWith("\\begin{", j)) {
					cellEnvDepth += 1
					j += 6
					continue
				}
				if (body.startsWith("\\end{", j)) {
					cellEnvDepth = Math.max(0, cellEnvDepth - 1)
					j += 4
					continue
				}
			} else if (ch === "{" && !isEscapedAt(body, j)) {
				depth += 1
			} else if (ch === "}" && !isEscapedAt(body, j)) {
				depth = Math.max(0, depth - 1)
			} else if (depth === 0 && cellEnvDepth === 0 && ch === "&" && !isEscapedAt(body, j)) {
				cells.push({
					text: body.slice(cellStart, j).trim(),
					from: cellStart,
					to: j
				})
				cellStart = j + 1
			}
		}
		cells.push({
			text: body.slice(cellStart, row.to).trim(),
			from: cellStart,
			to: row.to
		})
		return cells
	})
}

function parseMatrixAtCursorWithScan(
	doc: string,
	clamped: number,
	analysis: MathSpanAnalysis,
	scan: PrecomputedDocScan
): ActiveMatrixContext | null {
	if (!analysis.insideMath || !doc.includes("\\begin{")) {
		return null
	}

	const { masked } = scan
	const tokenRegex = /\\(begin|end)\{(pmatrix|bmatrix|Bmatrix|vmatrix)\}/g
	const openStack: Array<{
		readonly env: MatrixBracketEnv
		readonly from: number
		readonly bodyStart: number
	}> = []
	let bestMatch: {
		readonly env: MatrixBracketEnv
		readonly from: number
		readonly to: number
		readonly bodyStart: number
		readonly body: string
	} | null = null

	for (const match of masked.matchAll(tokenRegex)) {
		const kind = match[1]
		const envName = match[2]
		if (envName === undefined || !isMatrixBracketEnv(envName)) {
			continue
		}
		const idx = match.index ?? 0
		const tokenLen = match[0].length
		if (kind === "begin") {
			openStack.push({
				env: envName,
				from: idx,
				bodyStart: idx + tokenLen
			})
			continue
		}
		let matchIdx = -1
		for (let i = openStack.length - 1; i >= 0; i -= 1) {
			if (openStack[i]?.env === envName) {
				matchIdx = i
				break
			}
		}
		if (matchIdx === -1) {
			continue
		}
		const opener = openStack[matchIdx]!
		openStack.splice(matchIdx)
		const from = opener.from
		const to = idx + tokenLen
		if (clamped < from || clamped > to) {
			continue
		}
		const bodyStart = opener.bodyStart
		const bodyEnd = idx
		const body = doc.slice(bodyStart, bodyEnd)
		if (bestMatch === null || to - from < bestMatch.to - bestMatch.from) {
			bestMatch = { env: envName, from, to, bodyStart, body }
		}
	}

	if (bestMatch === null) {
		return null
	}

	const parsedRows = splitMatrixRowsAndCells(bestMatch.body)
	const colCount = Math.max(1, ...parsedRows.map((row) => row.length))
	const bodyOffset = Math.max(0, Math.min(clamped - bestMatch.bodyStart, bestMatch.body.length))

	let cursorRow = parsedRows.length - 1
	let cursorCol = 0

	for (let r = 0; r < parsedRows.length; r += 1) {
		const row = parsedRows[r]
		if (row === undefined || row.length === 0) {
			continue
		}
		const firstCell = row[0]
		const lastCell = row[row.length - 1]
		if (firstCell === undefined || lastCell === undefined) {
			continue
		}
		if (bodyOffset <= lastCell.to || r === parsedRows.length - 1) {
			cursorRow = r
			cursorCol = row.length - 1
			for (let c = 0; c < row.length; c += 1) {
				const cell = row[c]
				if (cell !== undefined && bodyOffset <= cell.to) {
					cursorCol = c
					break
				}
			}
			break
		}
	}

	const rows = parsedRows.map((row) => row.map((cell) => cell.text))
	return {
		env: bestMatch.env,
		from: bestMatch.from,
		to: bestMatch.to,
		rows,
		rowCount: rows.length,
		colCount,
		cursorRow,
		cursorCol
	}
}

export function parseMatrixAtCursor(doc: string, pos: number): ActiveMatrixContext | null {
	const clamped = Math.max(0, Math.min(pos, doc.length))
	const scan = scanDocCodeRanges(doc)
	const analysis = analyzeMathSpanAtWithScan(doc, clamped, scan)
	return parseMatrixAtCursorWithScan(doc, clamped, analysis, scan)
}

export function analyzeEditorCursorContext(
	doc: string,
	pos: number,
	hasSelection = false,
	options: EditorTriggerOptions = {},
	precomputedScan?: PrecomputedDocScan
): EditorCursorContext {
	const clamped = Math.max(0, Math.min(pos, doc.length))
	const scan = precomputedScan ?? scanDocCodeRanges(doc)
	const analysis = analyzeMathSpanAtWithScan(doc, clamped, scan)
	const activeMatrix = parseMatrixAtCursorWithScan(doc, clamped, analysis, scan)
	const completionMatch = detectMathCompletionTriggerWithAnalysis(
		doc,
		clamped,
		analysis,
		hasSelection,
		options
	)
	let activeFormula: string | null = null
	let activeDiagnostic: StemEditorDiagnostic | null = null
	if (analysis.insideMath && analysis.contentFrom !== undefined) {
		const contentEnd =
			analysis.contentTo ??
			(analysis.kind === "unclosed-inline-math"
				? (() => {
						const nl = doc.indexOf("\n", analysis.contentFrom)
						return nl === -1 ? doc.length : nl
					})()
				: doc.length)
		activeFormula = doc.slice(analysis.contentFrom, contentEnd).trim()
		if (analysis.kind === "unclosed-inline-math") {
			activeDiagnostic = {
				from: analysis.spanFrom ?? clamped,
				to: contentEnd,
				code: "unclosed-inline-math",
				message: {
					vi: "Thiếu dấu $ đóng công thức.",
					en: "Unclosed $ inline math delimiter."
				}
			}
		} else if (analysis.unclosedDelimiterFrom !== undefined) {
			activeDiagnostic = {
				from: analysis.unclosedDelimiterFrom,
				to: Math.min(doc.length, analysis.unclosedDelimiterFrom + 2),
				code: "unclosed-display-math",
				message: {
					vi: "Thiếu dấu $$ đóng cho khối công thức.",
					en: "Unclosed $$ display math delimiter."
				}
			}
		} else {
			activeDiagnostic = validateStemMathFormula(
				activeFormula,
				analysis.spanFrom ?? clamped,
				analysis.spanTo ?? contentEnd
			)
		}
	} else if (analysis.kind === "code") {
		for (const range of scan.codeRanges) {
			if (range.isFence && clamped >= range.from && clamped <= range.to) {
				activeDiagnostic = validateStemFenceRange(doc, range)
				break
			}
		}
	}
	return {
		analysis,
		activeMatrix,
		completionMatch,
		activeFormula,
		activeDiagnostic
	}
}

function normalizeRowsGrid(
	rows: ReadonlyArray<ReadonlyArray<string>>,
	colCount: number
): Array<Array<string>> {
	return rows.map((row) => {
		const next = [...row]
		while (next.length < colCount) {
			next.push("0")
		}
		return next
	})
}

function serializeMatrixTransform(
	ctx: ActiveMatrixContext,
	env: MatrixBracketEnv,
	rows: ReadonlyArray<ReadonlyArray<string>>,
	selectRow: number,
	selectCol: number
): MatrixTransformResult {
	const safeRow = Math.max(0, Math.min(selectRow, rows.length - 1))
	const prefix = `\\begin{${env}} `
	const suffix = ` \\end{${env}}`
	let body = ""
	let selectionFrom = ctx.from + prefix.length
	let selectionTo = selectionFrom

	for (let r = 0; r < rows.length; r += 1) {
		if (r > 0) {
			body += " \\\\ "
		}
		const row = rows[r] ?? []
		const safeCol = Math.max(0, Math.min(selectCol, Math.max(0, row.length - 1)))
		for (let c = 0; c < row.length; c += 1) {
			if (c > 0) {
				body += " & "
			}
			const cell = row[c] ?? ""
			const cellStart = ctx.from + prefix.length + body.length
			body += cell
			const cellEnd = ctx.from + prefix.length + body.length
			if (r === safeRow && c === safeCol) {
				selectionFrom = cellStart
				selectionTo = cellEnd
			}
		}
	}

	return {
		from: ctx.from,
		to: ctx.to,
		insert: `${prefix}${body}${suffix}`,
		selectionFrom,
		selectionTo
	}
}

export function insertMatrixRowBelow(ctx: ActiveMatrixContext): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	const insertAt = Math.min(ctx.cursorRow + 1, grid.length)
	const newRow = Array.from({ length: ctx.colCount }, () => "0")
	grid.splice(insertAt, 0, newRow)
	return serializeMatrixTransform(ctx, ctx.env, grid, insertAt, 0)
}

export function removeMatrixLastRow(ctx: ActiveMatrixContext): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	if (grid.length <= 1) {
		return serializeMatrixTransform(ctx, ctx.env, grid, 0, ctx.cursorCol)
	}
	grid.pop()
	const nextRow = Math.min(ctx.cursorRow, grid.length - 1)
	return serializeMatrixTransform(ctx, ctx.env, grid, nextRow, ctx.cursorCol)
}

export function insertMatrixColumnRight(ctx: ActiveMatrixContext): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	const insertAt = Math.min(ctx.cursorCol + 1, ctx.colCount)
	const nextGrid = grid.map((row) => {
		const copy = [...row]
		copy.splice(insertAt, 0, "0")
		return copy
	})
	return serializeMatrixTransform(ctx, ctx.env, nextGrid, ctx.cursorRow, insertAt)
}

export function removeMatrixLastColumn(ctx: ActiveMatrixContext): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	if (ctx.colCount <= 1) {
		return serializeMatrixTransform(ctx, ctx.env, grid, ctx.cursorRow, 0)
	}
	const nextGrid = grid.map((row) => row.slice(0, -1))
	const nextCol = Math.min(ctx.cursorCol, ctx.colCount - 2)
	return serializeMatrixTransform(ctx, ctx.env, nextGrid, ctx.cursorRow, nextCol)
}

export function transposeMatrix(ctx: ActiveMatrixContext): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	const transposed: Array<Array<string>> = []
	for (let c = 0; c < ctx.colCount; c += 1) {
		const nextRow: Array<string> = []
		for (let r = 0; r < grid.length; r += 1) {
			nextRow.push(grid[r]?.[c] ?? "0")
		}
		transposed.push(nextRow)
	}
	const nextRow = Math.min(ctx.cursorCol, transposed.length - 1)
	const nextCol = Math.min(ctx.cursorRow, Math.max(0, grid.length - 1))
	return serializeMatrixTransform(ctx, ctx.env, transposed, nextRow, nextCol)
}

export function setMatrixBracketStyle(
	ctx: ActiveMatrixContext,
	nextEnv: MatrixBracketEnv
): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	return serializeMatrixTransform(ctx, nextEnv, grid, ctx.cursorRow, ctx.cursorCol)
}
