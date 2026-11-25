import {
	filterStemMathCommands,
	type MathCompletionMatch,
	type StemMathOperatorTrigger
} from "./stem-math-catalog"

export type { MathCompletionMatch }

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
}

interface PrecomputedDocScan {
	readonly codeRanges: ReadonlyArray<TextRange>
	readonly masked: string
}

function findCodeRanges(text: string): ReadonlyArray<TextRange> {
	const ranges: Array<TextRange> = []
	let offset = 0
	let openFenceStart: number | null = null
	let openFenceLen = 0

	while (offset <= text.length) {
		const nlIdx = text.indexOf("\n", offset)
		const lineEnd = nlIdx === -1 ? text.length : nlIdx
		const line = text.slice(offset, lineEnd)

		if (openFenceStart === null) {
			const fenceOpen = line.match(/^[ \t]{0,3}(`{3,})(.*)$/)
			if (fenceOpen !== null) {
				const fence = fenceOpen[1] ?? "```"
				const rest = fenceOpen[2] ?? ""
				const sameLineClose = rest.indexOf(fence)
				if (sameLineClose !== -1) {
					const fenceStartInLine = line.indexOf(fence)
					ranges.push({
						from: offset + fenceStartInLine,
						to:
							offset +
							fenceStartInLine +
							fence.length +
							sameLineClose +
							fence.length,
						isFence: true
					})
				} else {
					openFenceStart = offset
					openFenceLen = fence.length
				}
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
			const fenceClose = line.match(/^[ \t]{0,3}(`{3,})[ \t]*$/)
			if (fenceClose !== null && (fenceClose[1]?.length ?? 0) >= openFenceLen) {
				ranges.push({
					from: openFenceStart,
					to: lineEnd,
					isFence: true
				})
				openFenceStart = null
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
			isFence: true
		})
	}

	return ranges
}

function scanDocCodeRanges(text: string): PrecomputedDocScan {
	const codeRanges = findCodeRanges(text)
	if (codeRanges.length === 0) {
		return { codeRanges, masked: text }
	}
	const chars = Array.from(text)
	for (const range of codeRanges) {
		for (let i = range.from; i < range.to; i += 1) {
			if (chars[i] !== "\n") {
				chars[i] = " "
			}
		}
	}
	return { codeRanges, masked: chars.join("") }
}

export function maskCodeRanges(text: string): string {
	return scanDocCodeRanges(text).masked
}

function isEscaped(text: string, index: number): boolean {
	let slashes = 0
	let scan = index - 1
	while (scan >= 0 && text[scan] === "\\") {
		slashes += 1
		scan -= 1
	}
	return slashes % 2 === 1
}

function findDoubleDollarPositions(masked: string): ReadonlyArray<number> {
	const positions: Array<number> = []
	let i = 0
	while (i < masked.length - 1) {
		if (masked[i] === "$" && masked[i + 1] === "$" && !isEscaped(masked, i)) {
			positions.push(i)
			i += 2
			continue
		}
		i += 1
	}
	return positions
}

function analyzeMathSpanAtWithScan(
	doc: string,
	clamped: number,
	scan: PrecomputedDocScan
): MathSpanAnalysis {
	const { codeRanges, masked } = scan

	for (const range of codeRanges) {
		if (range.isFence) {
			const isUnclosedAtEof =
				range.to === doc.length &&
				!doc.slice(range.from).trimEnd().endsWith("```")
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
	const matchedDisplaySpans: Array<{ readonly from: number; readonly to: number }> =
		[]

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
				(range) =>
					range.isFence &&
					range.from > trailingOpen &&
					range.from < clamped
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

	const singleDollars: Array<number> = []
	for (let i = lineStart; i < lineEnd; i += 1) {
		if (masked[i] !== "$" || isEscaped(masked, i)) {
			continue
		}
		if (masked[i + 1] === "$") {
			i += 1
			continue
		}
		const insideDisplay = matchedDisplaySpans.some(
			(span) => i >= span.from && i < span.to
		)
		if (insideDisplay) {
			continue
		}
		singleDollars.push(i)
	}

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
		if (ch === closeCh && !isEscaped(input, i)) {
			depth += 1
		} else if (ch === openCh && !isEscaped(input, i)) {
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
		if (
			start > 0 &&
			(prefix[start - 1] === "^" || prefix[start - 1] === "_")
		) {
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
		operator === "/" || operator === "^"
			? extractPrecedingBaseToken(beforeOperator)
			: null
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
	hasSelection: boolean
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
			!isEscaped(before, before.length - 1)
		) {
			const opChar = before[before.length - 1]
			if (opChar === "/" || opChar === "^" || opChar === "_") {
				const candidate = buildOperatorMatch(
					opChar,
					clamped,
					segmentStart,
					before.slice(0, -1)
				)
				if (filterStemMathCommands(candidate, 1).length > 0) {
					return candidate
				}
			}
		}

		const slashMatch = before.match(/\\([a-zA-Z][a-zA-Z0-9-]{0,23})?$/)
		if (slashMatch !== null) {
			const slashRelIdx = before.length - slashMatch[0].length
			// Double backslash `\\` is a LaTeX matrix/cases row break, not a command trigger.
			if (!isEscaped(before, slashRelIdx)) {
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
	const proseSlash = beforeProse.match(
		/(?:^|[\s([{])\\([a-zA-Z][a-zA-Z0-9-]{0,19})?$/
	)
	if (proseSlash !== null) {
		const rawMatch = proseSlash[0]
		const backslashOffsetInMatch = rawMatch.indexOf("\\")
		const backslashRelIdx =
			beforeProse.length - rawMatch.length + backslashOffsetInMatch
		if (!isEscaped(beforeProse, backslashRelIdx)) {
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
		const prevChar =
			wordRelStart > 0 ? beforeProse[wordRelStart - 1] : undefined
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
	hasSelection = false
): MathCompletionMatch | null {
	const clamped = Math.max(0, Math.min(pos, doc.length))
	const analysis = analyzeMathSpanAtWithScan(
		doc,
		clamped,
		scanDocCodeRanges(doc)
	)
	return detectMathCompletionTriggerWithAnalysis(
		doc,
		clamped,
		analysis,
		hasSelection
	)
}

export function isMatrixBracketEnv(value: string): value is MatrixBracketEnv {
	return (
		value === "pmatrix" ||
		value === "bmatrix" ||
		value === "Bmatrix" ||
		value === "vmatrix"
	)
}

interface ParsedCellSlice {
	readonly text: string
	readonly from: number
	readonly to: number
}

function splitMatrixRowsAndCells(
	body: string
): ReadonlyArray<ReadonlyArray<ParsedCellSlice>> {
	const rowBounds: Array<{ readonly from: number; readonly to: number }> = []
	let rowStart = 0
	let braceDepth = 0
	let i = 0
	while (i < body.length) {
		const ch = body[i]
		if (ch === "{" && !isEscaped(body, i)) {
			braceDepth += 1
		} else if (ch === "}" && !isEscaped(body, i)) {
			braceDepth = Math.max(0, braceDepth - 1)
		} else if (braceDepth === 0 && ch === "\\" && body[i + 1] === "\\") {
			rowBounds.push({ from: rowStart, to: i })
			i += 2
			rowStart = i
			continue
		}
		i += 1
	}
	rowBounds.push({ from: rowStart, to: body.length })

	return rowBounds.map((row) => {
		const cells: Array<ParsedCellSlice> = []
		let cellStart = row.from
		let depth = 0
		for (let j = row.from; j < row.to; j += 1) {
			const ch = body[j]
			if (ch === "{" && !isEscaped(body, j)) {
				depth += 1
			} else if (ch === "}" && !isEscaped(body, j)) {
				depth = Math.max(0, depth - 1)
			} else if (depth === 0 && ch === "&" && !isEscaped(body, j)) {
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
	const matrixRegex =
		/\\begin\{(pmatrix|bmatrix|Bmatrix|vmatrix)\}([\s\S]*?)\\end\{\1\}/g
	let bestMatch: {
		readonly env: MatrixBracketEnv
		readonly from: number
		readonly to: number
		readonly bodyStart: number
		readonly body: string
	} | null = null

	for (const match of masked.matchAll(matrixRegex)) {
		const envName = match[1]
		if (envName === undefined || !isMatrixBracketEnv(envName)) {
			continue
		}
		const from = match.index ?? 0
		const to = from + match[0].length
		if (clamped < from || clamped > to) {
			continue
		}
		const openTag = `\\begin{${envName}}`
		const closeTag = `\\end{${envName}}`
		const bodyStart = from + openTag.length
		const bodyEnd = to - closeTag.length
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
	const bodyOffset = Math.max(
		0,
		Math.min(clamped - bestMatch.bodyStart, bestMatch.body.length)
	)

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

export function parseMatrixAtCursor(
	doc: string,
	pos: number
): ActiveMatrixContext | null {
	const clamped = Math.max(0, Math.min(pos, doc.length))
	const scan = scanDocCodeRanges(doc)
	const analysis = analyzeMathSpanAtWithScan(doc, clamped, scan)
	return parseMatrixAtCursorWithScan(doc, clamped, analysis, scan)
}

export function analyzeEditorCursorContext(
	doc: string,
	pos: number,
	hasSelection = false
): EditorCursorContext {
	const clamped = Math.max(0, Math.min(pos, doc.length))
	const scan = scanDocCodeRanges(doc)
	const analysis = analyzeMathSpanAtWithScan(doc, clamped, scan)
	const activeMatrix = parseMatrixAtCursorWithScan(doc, clamped, analysis, scan)
	const completionMatch = detectMathCompletionTriggerWithAnalysis(
		doc,
		clamped,
		analysis,
		hasSelection
	)
	return { analysis, activeMatrix, completionMatch }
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
		const safeCol = Math.max(
			0,
			Math.min(selectCol, Math.max(0, row.length - 1))
		)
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

export function insertMatrixRowBelow(
	ctx: ActiveMatrixContext
): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	const insertAt = Math.min(ctx.cursorRow + 1, grid.length)
	const newRow = Array.from({ length: ctx.colCount }, () => "0")
	grid.splice(insertAt, 0, newRow)
	return serializeMatrixTransform(ctx, ctx.env, grid, insertAt, 0)
}

export function removeMatrixLastRow(
	ctx: ActiveMatrixContext
): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	if (grid.length <= 1) {
		return serializeMatrixTransform(ctx, ctx.env, grid, 0, ctx.cursorCol)
	}
	grid.pop()
	const nextRow = Math.min(ctx.cursorRow, grid.length - 1)
	return serializeMatrixTransform(ctx, ctx.env, grid, nextRow, ctx.cursorCol)
}

export function insertMatrixColumnRight(
	ctx: ActiveMatrixContext
): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	const insertAt = Math.min(ctx.cursorCol + 1, ctx.colCount)
	const nextGrid = grid.map((row) => {
		const copy = [...row]
		copy.splice(insertAt, 0, "0")
		return copy
	})
	return serializeMatrixTransform(
		ctx,
		ctx.env,
		nextGrid,
		ctx.cursorRow,
		insertAt
	)
}

export function removeMatrixLastColumn(
	ctx: ActiveMatrixContext
): MatrixTransformResult {
	const grid = normalizeRowsGrid(ctx.rows, ctx.colCount)
	if (ctx.colCount <= 1) {
		return serializeMatrixTransform(ctx, ctx.env, grid, ctx.cursorRow, 0)
	}
	const nextGrid = grid.map((row) => row.slice(0, -1))
	const nextCol = Math.min(ctx.cursorCol, ctx.colCount - 2)
	return serializeMatrixTransform(ctx, ctx.env, nextGrid, ctx.cursorRow, nextCol)
}

export function transposeMatrix(
	ctx: ActiveMatrixContext
): MatrixTransformResult {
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
	return serializeMatrixTransform(
		ctx,
		nextEnv,
		grid,
		ctx.cursorRow,
		ctx.cursorCol
	)
}
