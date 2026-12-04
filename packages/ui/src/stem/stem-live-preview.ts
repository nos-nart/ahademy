import { indentLess, indentMore } from "@codemirror/commands"
import { syntaxTree } from "@codemirror/language"
import {
	EditorSelection,
	type EditorState,
	type Extension,
	RangeSetBuilder,
	type StateCommand,
	StateEffect,
	StateField
} from "@codemirror/state"
import {
	type Command,
	Decoration,
	type DecorationSet,
	EditorView,
	type KeyBinding,
	ViewPlugin,
	type ViewUpdate,
	WidgetType
} from "@codemirror/view"
import {
	getStemMathCommandById,
	type MathCompletionMatch,
	parseStemMathTemplate,
	type StemEditorContextActionId,
	type StemLocale,
	type StemMathCommand,
	type StemMathTemplateSlot
} from "./stem-math-catalog"
import {
	analyzeMathSpanAt,
	collectLineInlineMathSpans,
	collectMatchedDisplayMathSpans,
	insertMatrixColumnRight,
	insertMatrixRowBelow,
	type MatrixTransformResult,
	parseAlignedOrCasesAtCursor,
	parseMatrixAtCursor,
	type PrecomputedDocScan,
	scanDocCodeRanges,
	type StemEditorDiagnostic,
	validateStemEditorDiagnostics,
	validateStemMathFormula
} from "./stem-math-context"
import {
	formatChemEquationBodyToLatex,
	getMatrixBracketPath,
	isEscapedAt,
	type LatexSourceTokenKind,
	normalizeStemLatexCommands,
	parseMatrixEnvAt,
	readBigOpLimits,
	readBracedGroup,
	readScriptOperand,
	STEM_BIG_OP_GLYPHS,
	STEM_RADICAL_SVG_PATH,
	STEM_RADICAL_SVG_VIEWBOX,
	STEM_UPRIGHT_FUNCTIONS,
	type StemMatrixEnv,
	tokenizeLatexSource,
	tokenizePlainMathRun
} from "./stem-math-tokens"

const SUPERSCRIPT_MAP = new Map<string, string>([
	["0", "⁰"],
	["1", "¹"],
	["2", "²"],
	["3", "³"],
	["4", "⁴"],
	["5", "⁵"],
	["6", "⁶"],
	["7", "⁷"],
	["8", "⁸"],
	["9", "⁹"],
	["+", "⁺"],
	["-", "⁻"],
	["=", "⁼"],
	["(", "⁽"],
	[")", "⁾"],
	["n", "ⁿ"],
	["i", "ⁱ"]
])

const SUBSCRIPT_MAP = new Map<string, string>([
	["0", "₀"],
	["1", "₁"],
	["2", "₂"],
	["3", "₃"],
	["4", "₄"],
	["5", "₅"],
	["6", "₆"],
	["7", "₇"],
	["8", "₈"],
	["9", "₉"],
	["+", "₊"],
	["-", "₋"],
	["=", "₌"],
	["(", "₍"],
	[")", "₎"]
])

const LATIN_ONLY_REGEX = /^[A-Za-z]+$/

const POSTFIX_OR_INFIX_ZERO_SLOT_IDS = new Set<string>([
	"arrow",
	"equilibrium",
	"pm",
	"div-symbol",
	"slash",
	"square",
	"cube",
	"power-half",
	"power-third",
	"inverse",
	"transpose"
])

function toScriptUnicode(
	text: string,
	map: ReadonlyMap<string, string>
): string | null {
	if (text.length === 0) {
		return null
	}
	let out = ""
	for (const ch of text) {
		const mapped = map.get(ch)
		if (mapped === undefined) {
			return null
		}
		out += mapped
	}
	return out
}

const MAX_LATEX_RECURSION_DEPTH = 24

interface CachedDocAnalysis {
	readonly text: string
	readonly scan: PrecomputedDocScan
	readonly displaySpans: ReadonlyArray<{
		readonly from: number
		readonly to: number
	}>
	diagnostics?: ReadonlyArray<StemEditorDiagnostic>
}

const docAnalysisCache = new WeakMap<EditorState["doc"], CachedDocAnalysis>()

export function getCachedDocAnalysis(
	doc: EditorState["doc"]
): CachedDocAnalysis {
	const existing = docAnalysisCache.get(doc)
	if (existing !== undefined) {
		return existing
	}
	const text = doc.toString()
	const scan = scanDocCodeRanges(text)
	const displaySpans = collectMatchedDisplayMathSpans(scan.masked)
	const entry: CachedDocAnalysis = { text, scan, displaySpans }
	docAnalysisCache.set(doc, entry)
	return entry
}

function getCachedDiagnostics(
	doc: EditorState["doc"]
): ReadonlyArray<StemEditorDiagnostic> {
	const entry = getCachedDocAnalysis(doc)
	if (entry.diagnostics === undefined) {
		entry.diagnostics = validateStemEditorDiagnostics(entry.text, entry.scan)
	}
	return entry.diagnostics
}

const UNICODE_TO_LATEX_ENTRIES: ReadonlyArray<readonly [string, string]> = [
	["²", "^{2}"],
	["³", "^{3}"],
	["¹", "^{1}"],
	["⁰", "^{0}"],
	["⁴", "^{4}"],
	["⁵", "^{5}"],
	["⁶", "^{6}"],
	["⁷", "^{7}"],
	["⁸", "^{8}"],
	["⁹", "^{9}"],
	["₀", "_{0}"],
	["₁", "_{1}"],
	["₂", "_{2}"],
	["₃", "_{3}"],
	["₄", "_{4}"],
	["₅", "_{5}"],
	["₆", "_{6}"],
	["₇", "_{7}"],
	["₈", "_{8}"],
	["₉", "_{9}"],
	["≤", "\\le "],
	["≥", "\\ge "],
	["≠", "\\neq "],
	["≈", "\\approx "],
	["∞", "\\infty "],
	["±", "\\pm "],
	["×", "\\times "],
	["÷", "\\div "],
	["→", "\\to "],
	["↔", "\\leftrightarrow "],
	["⇒", "\\Rightarrow "],
	["⇔", "\\Leftrightarrow "],
	["α", "\\alpha "],
	["β", "\\beta "],
	["γ", "\\gamma "],
	["δ", "\\delta "],
	["Δ", "\\Delta "],
	["θ", "\\theta "],
	["λ", "\\lambda "],
	["μ", "\\mu "],
	["π", "\\pi "],
	["σ", "\\sigma "],
	["φ", "\\varphi "],
	["ω", "\\omega "],
	["Ω", "\\Omega "]
]

export function normalizeUnicodeToLatexMath(input: string): string {
	let out = input
	for (const [glyph, latex] of UNICODE_TO_LATEX_ENTRIES) {
		if (out.includes(glyph)) {
			out = out.split(glyph).join(latex)
		}
	}
	return out
}

export function formatStemMathFormulaToDomText(
	rawLatex: string,
	depth = 0
): string {
	if (depth >= MAX_LATEX_RECURSION_DEPTH) {
		return rawLatex.trim()
	}
	const cleaned = normalizeStemLatexCommands(rawLatex.trim())
	let out = ""
	let i = 0

	while (i < cleaned.length) {
		const rem = cleaned.slice(i)

		const envParsed = parseMatrixEnvAt(cleaned, i)
		if (envParsed !== null) {
			const formattedRows = envParsed.rows.map((row) =>
				row.map((cell) => formatStemMathFormulaToDomText(cell, depth + 1))
			)
			if (envParsed.env === "cases") {
				out += `{ ${formattedRows.map((row) => row.join(", ")).join("; ")} }`
			} else if (envParsed.env === "orcases") {
				out += `[ ${formattedRows.map((row) => row.join(", ")).join("; ")} ]`
			} else if (envParsed.env === "aligned" || envParsed.env === "align") {
				out += formattedRows.map((row) => row.join(" ")).join(" ; ")
			} else if (envParsed.env === "bmatrix") {
				out += `[${formattedRows.map((row) => `[${row.join(", ")}]`).join(", ")}]`
			} else if (envParsed.env === "Bmatrix") {
				out += `{${formattedRows.map((row) => `{${row.join(", ")}}`).join(", ")}}`
			} else if (envParsed.env === "vmatrix") {
				out += `|${formattedRows.map((row) => row.join(", ")).join("; ")}|`
			} else {
				out += `(${formattedRows.map((row) => `(${row.join(", ")})`).join(", ")})`
			}
			i = envParsed.nextIndex
			continue
		}

		const bigOpMatch = rem.match(
			/^\\(iiint|iint|oint|int|sum|prod|lim)(?![A-Za-z])/
		)
		if (bigOpMatch !== null) {
			const opName = bigOpMatch[1] ?? ""
			const glyph = STEM_BIG_OP_GLYPHS.get(opName) ?? opName
			const limits = readBigOpLimits(cleaned, i + bigOpMatch[0].length)
			out += glyph
			if (limits.lower !== null) {
				const formattedLower = formatStemMathFormulaToDomText(
					limits.lower,
					depth + 1
				)
				out +=
					toScriptUnicode(formattedLower, SUBSCRIPT_MAP) ??
					`_(${formattedLower})`
			}
			if (limits.upper !== null) {
				const formattedUpper = formatStemMathFormulaToDomText(
					limits.upper,
					depth + 1
				)
				out +=
					toScriptUnicode(formattedUpper, SUPERSCRIPT_MAP) ??
					`^(${formattedUpper})`
			}
			i = limits.nextIndex
			continue
		}

		const opNameMatch = rem.match(/^\\operatorname\s*\{/)
		if (opNameMatch !== null) {
			const braceIdx = i + opNameMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += formatStemMathFormulaToDomText(inner, depth + 1)
			i = after
			continue
		}

		const uprightMatch = rem.match(/^\\(?:mathrm|text|mathbf)\s*\{/)
		if (uprightMatch !== null) {
			const braceIdx = i + uprightMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += formatStemMathFormulaToDomText(inner, depth + 1)
			i = after
			continue
		}

		const ceTextMatch = rem.match(/^\\ce\s*\{/)
		if (ceTextMatch !== null) {
			const braceIdx = i + ceTextMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += formatStemMathFormulaToDomText(
				formatChemEquationBodyToLatex(inner),
				depth + 1
			)
			i = after
			continue
		}

		const xArrowTextMatch = rem.match(
			/^\\x(right|left)arrow\s*(\[[^\]]*\])?\s*\{/
		)
		if (xArrowTextMatch !== null) {
			const direction = xArrowTextMatch[1]
			const belowRaw = xArrowTextMatch[2]
				? xArrowTextMatch[2].slice(1, -1).trim()
				: ""
			const braceIdx = i + xArrowTextMatch[0].length - 1
			const [aboveRaw, after] = readBracedGroup(cleaned, braceIdx)
			const arrow = direction === "left" ? "⟵" : "⟶"
			const labels = [
				aboveRaw.trim().length > 0
					? formatStemMathFormulaToDomText(aboveRaw, depth + 1)
					: "",
				belowRaw.length > 0
					? formatStemMathFormulaToDomText(belowRaw, depth + 1)
					: ""
			].filter((label) => label.length > 0)
			out += labels.length > 0 ? ` ${arrow}(${labels.join(", ")}) ` : ` ${arrow} `
			i = after
			continue
		}

		const boxedOrCancelOrBarTextMatch = rem.match(
			/^\\(?:boxed|cancel|overline|bar|widehat|hat|widetilde|tilde)\s*\{/
		)
		if (boxedOrCancelOrBarTextMatch !== null) {
			const braceIdx = i + boxedOrCancelOrBarTextMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += formatStemMathFormulaToDomText(inner, depth + 1)
			i = after
			continue
		}

		const braceAnnTextMatch = rem.match(/^\\(under|over)brace\s*\{/)
		if (braceAnnTextMatch !== null) {
			const kind = braceAnnTextMatch[1]
			const braceIdx = i + braceAnnTextMatch[0].length - 1
			const [inner, afterInner] = readBracedGroup(cleaned, braceIdx)
			let cursor = afterInner
			while (cursor < cleaned.length && cleaned[cursor] === " ") {
				cursor += 1
			}
			let labelStr = ""
			if (
				(kind === "under" && cleaned[cursor] === "_") ||
				(kind === "over" && cleaned[cursor] === "^")
			) {
				const [parsedLabel, afterLabel] = readScriptOperand(
					cleaned,
					cursor + 1
				)
				labelStr = parsedLabel
				cursor = afterLabel
			}
			out += formatStemMathFormulaToDomText(inner, depth + 1)
			if (labelStr.length > 0) {
				out += ` (${formatStemMathFormulaToDomText(labelStr, depth + 1)})`
			}
			i = cursor
			continue
		}

		const vecMatch = rem.match(/^\\(?:overrightarrow|vec)\s*\{/)
		if (vecMatch !== null) {
			const braceIdx = i + vecMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += `${formatStemMathFormulaToDomText(inner, depth + 1)}⃗`
			i = after
			continue
		}

		const fracMatch = rem.match(/^\\d?frac\s*\{/)
		if (fracMatch !== null) {
			const firstBrace = i + fracMatch[0].length - 1
			const [num, afterNum] = readBracedGroup(cleaned, firstBrace)
			let denStart = afterNum
			while (denStart < cleaned.length && cleaned[denStart] === " ") {
				denStart += 1
			}
			if (cleaned[denStart] === "{") {
				const [den, afterDen] = readBracedGroup(cleaned, denStart)
				out += `(${formatStemMathFormulaToDomText(num, depth + 1)})/(${formatStemMathFormulaToDomText(den, depth + 1)})`
				i = afterDen
				continue
			}
		}

		const binomMatch = rem.match(/^\\binom\s*\{/)
		if (binomMatch !== null) {
			const firstBrace = i + binomMatch[0].length - 1
			const [top, afterTop] = readBracedGroup(cleaned, firstBrace)
			let botStart = afterTop
			while (botStart < cleaned.length && cleaned[botStart] === " ") {
				botStart += 1
			}
			if (cleaned[botStart] === "{") {
				const [bot, afterBot] = readBracedGroup(cleaned, botStart)
				out += `C(${formatStemMathFormulaToDomText(top, depth + 1)}, ${formatStemMathFormulaToDomText(bot, depth + 1)})`
				i = afterBot
				continue
			}
		}

		const nthSqrtMatch = rem.match(/^\\sqrt\s*\[([^\]]*)\]\s*\{/)
		if (nthSqrtMatch !== null) {
			const indexStr = formatStemMathFormulaToDomText(
				nthSqrtMatch[1] ?? "",
				depth + 1
			)
			const braceIdx = i + nthSqrtMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const supIndex =
				toScriptUnicode(indexStr, SUPERSCRIPT_MAP) ?? `^(${indexStr})`
			out += `${supIndex}√(${formatStemMathFormulaToDomText(inner, depth + 1)})`
			i = after
			continue
		}

		const sqrtMatch = rem.match(/^\\sqrt\s*\{/)
		if (sqrtMatch !== null) {
			const braceIdx = i + sqrtMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += `√(${formatStemMathFormulaToDomText(inner, depth + 1)})`
			i = after
			continue
		}

		const fnMatch = rem.match(/^\\([a-zA-Z]+)(?![A-Za-z])/)
		if (fnMatch !== null) {
			const fnName = fnMatch[1] ?? ""
			if (STEM_UPRIGHT_FUNCTIONS.has(fnName)) {
				out += fnName
				i += fnMatch[0].length
				continue
			}
		}

		const escapedBrace = rem.match(/^\\([{}])/)
		if (escapedBrace !== null) {
			out += escapedBrace[1] ?? ""
			i += 2
			continue
		}

		const ch = cleaned[i]
		if (ch === "{") {
			const [inner, after] = readBracedGroup(cleaned, i)
			if (inner.length > 0) {
				out += formatStemMathFormulaToDomText(inner, depth + 1)
			}
			i = after
			continue
		}

		if (ch === "^" && i + 1 < cleaned.length) {
			const [operand, after] = readScriptOperand(cleaned, i + 1)
			const formatted = formatStemMathFormulaToDomText(operand, depth + 1)
			out += toScriptUnicode(formatted, SUPERSCRIPT_MAP) ?? `^(${formatted})`
			i = after
			continue
		}

		if (ch === "_" && i + 1 < cleaned.length) {
			const [operand, after] = readScriptOperand(cleaned, i + 1)
			const formatted = formatStemMathFormulaToDomText(operand, depth + 1)
			out += toScriptUnicode(formatted, SUBSCRIPT_MAP) ?? `_${formatted}`
			i = after
			continue
		}

		out += ch ?? ""
		i += 1
	}

	return out.replace(/\s+/g, " ").trim()
}

function createMatrixBracketDom(
	env: StemMatrixEnv,
	side: "left" | "right"
): SVGSVGElement | null {
	const d = getMatrixBracketPath(env, side)
	if (d === null) {
		return null
	}
	const ns = "http://www.w3.org/2000/svg"
	const svg = document.createElementNS(ns, "svg")
	svg.setAttribute("viewBox", "0 0 8 40")
	svg.setAttribute("preserveAspectRatio", "none")
	svg.setAttribute("aria-hidden", "true")
	svg.setAttribute("class", "cm-stem-matrix-bracket cm-math-delim")
	const path = document.createElementNS(ns, "path")
	path.setAttribute("d", d)
	path.setAttribute("fill", "none")
	path.setAttribute("stroke", "currentColor")
	path.setAttribute("stroke-width", "1.6")
	path.setAttribute("stroke-linecap", "round")
	path.setAttribute("stroke-linejoin", "round")
	svg.appendChild(path)
	return svg
}

function createSqrtRadicalDom(): SVGSVGElement {
	const ns = "http://www.w3.org/2000/svg"
	const svg = document.createElementNS(ns, "svg")
	svg.setAttribute("viewBox", STEM_RADICAL_SVG_VIEWBOX)
	svg.setAttribute("preserveAspectRatio", "none")
	svg.setAttribute("aria-hidden", "true")
	svg.setAttribute("class", "cm-stem-sqrt-radical")
	const path = document.createElementNS(ns, "path")
	path.setAttribute("d", STEM_RADICAL_SVG_PATH)
	path.setAttribute("fill", "none")
	path.setAttribute("stroke", "currentColor")
	path.setAttribute("stroke-width", "1.5")
	path.setAttribute("stroke-linecap", "round")
	path.setAttribute("stroke-linejoin", "round")
	path.setAttribute("vector-effect", "non-scaling-stroke")
	svg.appendChild(path)
	return svg
}

function appendColorizedPlainRun(
	container: HTMLElement,
	text: string,
	inUprightText: boolean
): void {
	if (text.length === 0) {
		return
	}
	if (inUprightText) {
		container.appendChild(document.createTextNode(text))
		return
	}
	for (const token of tokenizePlainMathRun(text)) {
		if (token.kind === "plain") {
			container.appendChild(document.createTextNode(token.text))
			continue
		}
		const span = document.createElement("span")
		if (token.kind === "var") {
			span.className = LATIN_ONLY_REGEX.test(token.text)
				? "cm-math-var cm-math-var-italic"
				: "cm-math-var cm-math-var-upright"
		} else {
			span.className = `cm-math-${token.kind}`
		}
		span.textContent = token.text
		container.appendChild(span)
	}
}

export function appendFormattedMathNodes(
	container: HTMLElement,
	rawLatex: string,
	inUprightText = false,
	depth = 0
): void {
	if (depth >= MAX_LATEX_RECURSION_DEPTH) {
		appendColorizedPlainRun(container, rawLatex, inUprightText)
		return
	}
	const cleaned = normalizeStemLatexCommands(rawLatex)
	let i = 0
	let buffer = ""

	const flushBuffer = () => {
		if (buffer.length > 0) {
			appendColorizedPlainRun(container, buffer, inUprightText)
			buffer = ""
		}
	}

	while (i < cleaned.length) {
		const rem = cleaned.slice(i)

		const envParsed = parseMatrixEnvAt(cleaned, i)
		if (envParsed !== null) {
			flushBuffer()
			const wrap = document.createElement("span")
			wrap.className = "cm-stem-matrix"
			wrap.dataset.mathMatrix = envParsed.env

			const leftBracket = createMatrixBracketDom(envParsed.env, "left")
			if (leftBracket !== null) {
				wrap.appendChild(leftBracket)
			}

			const colCount = Math.max(1, ...envParsed.rows.map((row) => row.length))
			const grid = document.createElement("span")
			grid.className =
				envParsed.env === "cases" ||
				envParsed.env === "orcases" ||
				envParsed.env === "aligned" ||
				envParsed.env === "align"
					? "cm-stem-matrix-grid cm-stem-matrix-grid-cases"
					: "cm-stem-matrix-grid"
			grid.style.gridTemplateColumns = `repeat(${colCount}, minmax(0, auto))`

			for (const row of envParsed.rows) {
				for (let c = 0; c < colCount; c += 1) {
					const cellEl = document.createElement("span")
					cellEl.className = "cm-stem-matrix-cell"
					appendFormattedMathNodes(
						cellEl,
						row[c] ?? "",
						inUprightText,
						depth + 1
					)
					grid.appendChild(cellEl)
				}
			}
			wrap.appendChild(grid)

			const rightBracket = createMatrixBracketDom(envParsed.env, "right")
			if (rightBracket !== null) {
				wrap.appendChild(rightBracket)
			}

			container.appendChild(wrap)
			i = envParsed.nextIndex
			continue
		}

		const bigOpMatch = rem.match(
			/^\\(iiint|iint|oint|int|sum|prod|lim)(?![A-Za-z])/
		)
		if (bigOpMatch !== null) {
			flushBuffer()
			const opName = bigOpMatch[1] ?? ""
			const glyph = STEM_BIG_OP_GLYPHS.get(opName) ?? opName
			const limits = readBigOpLimits(cleaned, i + bigOpMatch[0].length)
			const wrap = document.createElement("span")
			wrap.className = "cm-stem-bigop"
			wrap.dataset.mathBigop = opName
			if (limits.upper !== null) {
				const upperEl = document.createElement("span")
				upperEl.className = "cm-stem-bigop-upper"
				appendFormattedMathNodes(upperEl, limits.upper, false, depth + 1)
				wrap.appendChild(upperEl)
			}
			const glyphEl = document.createElement("span")
			glyphEl.className =
				opName === "lim"
					? "cm-stem-bigop-lim cm-math-cmd"
					: "cm-stem-bigop-glyph cm-math-cmd"
			glyphEl.textContent = glyph
			wrap.appendChild(glyphEl)
			if (limits.lower !== null) {
				const lowerEl = document.createElement("span")
				lowerEl.className = "cm-stem-bigop-lower"
				appendFormattedMathNodes(lowerEl, limits.lower, false, depth + 1)
				wrap.appendChild(lowerEl)
			}
			container.appendChild(wrap)
			i = limits.nextIndex
			continue
		}

		const opNameMatch = rem.match(/^\\operatorname\s*\{/)
		if (opNameMatch !== null) {
			flushBuffer()
			const braceIdx = i + opNameMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const span = document.createElement("span")
			span.className = "cm-stem-upright cm-math-fn"
			span.dataset.mathFn = inner
			appendFormattedMathNodes(span, inner, true, depth + 1)
			container.appendChild(span)
			i = after
			continue
		}

		const uprightMatch = rem.match(/^\\(?:mathrm|text|mathbf)\s*\{/)
		if (uprightMatch !== null) {
			flushBuffer()
			const braceIdx = i + uprightMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const span = document.createElement("span")
			span.className = "cm-stem-upright cm-stem-upright-text"
			appendFormattedMathNodes(span, inner, true, depth + 1)
			container.appendChild(span)
			i = after
			continue
		}

		const ceMatch = rem.match(/^\\ce\s*\{/)
		if (ceMatch !== null) {
			flushBuffer()
			const braceIdx = i + ceMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const span = document.createElement("span")
			span.className = "cm-stem-ce"
			span.dataset.mathCe = inner
			appendFormattedMathNodes(
				span,
				formatChemEquationBodyToLatex(inner),
				true,
				depth + 1
			)
			container.appendChild(span)
			i = after
			continue
		}

		const xArrowMatch = rem.match(/^\\x(right|left)arrow\s*(\[[^\]]*\])?\s*\{/)
		if (xArrowMatch !== null) {
			flushBuffer()
			const direction = xArrowMatch[1]
			const belowRaw = xArrowMatch[2]
				? xArrowMatch[2].slice(1, -1).trim()
				: ""
			const braceIdx = i + xArrowMatch[0].length - 1
			const [aboveRaw, after] = readBracedGroup(cleaned, braceIdx)
			const wrap = document.createElement("span")
			wrap.className = "cm-stem-xarrow"
			wrap.dataset.mathXarrow = direction ?? "right"
			if (aboveRaw.trim().length > 0) {
				const aboveEl = document.createElement("span")
				aboveEl.className = "cm-stem-xarrow-label"
				appendFormattedMathNodes(
					aboveEl,
					aboveRaw.trim(),
					inUprightText,
					depth + 1
				)
				wrap.appendChild(aboveEl)
			}
			const arrowEl = document.createElement("span")
			arrowEl.className = "cm-math-op"
			arrowEl.textContent = direction === "left" ? "⟵" : "⟶"
			wrap.appendChild(arrowEl)
			if (belowRaw.length > 0) {
				const belowEl = document.createElement("span")
				belowEl.className = "cm-stem-xarrow-label"
				appendFormattedMathNodes(belowEl, belowRaw, inUprightText, depth + 1)
				wrap.appendChild(belowEl)
			}
			container.appendChild(wrap)
			i = after
			continue
		}

		const overlineMatch = rem.match(/^\\(?:overline|bar)\s*\{/)
		if (overlineMatch !== null) {
			flushBuffer()
			const braceIdx = i + overlineMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const span = document.createElement("span")
			span.className = "cm-stem-overline"
			span.dataset.mathOverline = inner
			appendFormattedMathNodes(span, inner, inUprightText, depth + 1)
			container.appendChild(span)
			i = after
			continue
		}

		const hatOrTildeMatch = rem.match(
			/^\\(widehat|hat|widetilde|tilde)\s*\{/
		)
		if (hatOrTildeMatch !== null) {
			flushBuffer()
			const accentKind = hatOrTildeMatch[1] ?? "hat"
			const braceIdx = i + hatOrTildeMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const wrap = document.createElement("span")
			wrap.className = "cm-stem-hat"
			wrap.dataset.mathHat = inner
			const mark = document.createElement("span")
			mark.className = "cm-stem-hat-mark"
			mark.textContent =
				accentKind === "tilde" || accentKind === "widetilde" ? "~" : "^"
			const body = document.createElement("span")
			appendFormattedMathNodes(body, inner, inUprightText, depth + 1)
			wrap.appendChild(mark)
			wrap.appendChild(body)
			container.appendChild(wrap)
			i = after
			continue
		}

		const cancelMatch = rem.match(/^\\cancel\s*\{/)
		if (cancelMatch !== null) {
			flushBuffer()
			const braceIdx = i + cancelMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const span = document.createElement("span")
			span.className = "cm-stem-cancel"
			span.dataset.mathCancel = inner
			appendFormattedMathNodes(span, inner, inUprightText, depth + 1)
			container.appendChild(span)
			i = after
			continue
		}

		const boxedMatch = rem.match(/^\\boxed\s*\{/)
		if (boxedMatch !== null) {
			flushBuffer()
			const braceIdx = i + boxedMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const span = document.createElement("span")
			span.className = "cm-stem-boxed"
			span.dataset.mathBoxed = inner
			appendFormattedMathNodes(span, inner, inUprightText, depth + 1)
			container.appendChild(span)
			i = after
			continue
		}

		const braceAnnMatch = rem.match(/^\\(under|over)brace\s*\{/)
		if (braceAnnMatch !== null) {
			flushBuffer()
			const kind = braceAnnMatch[1]
			const braceIdx = i + braceAnnMatch[0].length - 1
			const [inner, afterInner] = readBracedGroup(cleaned, braceIdx)
			let cursor = afterInner
			while (cursor < cleaned.length && cleaned[cursor] === " ") {
				cursor += 1
			}
			let labelStr = ""
			if (
				(kind === "under" && cleaned[cursor] === "_") ||
				(kind === "over" && cleaned[cursor] === "^")
			) {
				const [parsedLabel, afterLabel] = readScriptOperand(
					cleaned,
					cursor + 1
				)
				labelStr = parsedLabel
				cursor = afterLabel
			}
			const wrap = document.createElement("span")
			wrap.className = "cm-stem-brace-group"
			wrap.dataset.mathBrace = kind ?? "under"
			if (kind === "over" && labelStr.length > 0) {
				const lbl = document.createElement("span")
				lbl.className = "cm-stem-brace-over"
				appendFormattedMathNodes(lbl, labelStr, inUprightText, depth + 1)
				wrap.appendChild(lbl)
			}
			const body = document.createElement("span")
			appendFormattedMathNodes(body, inner, inUprightText, depth + 1)
			wrap.appendChild(body)
			if (kind === "under" && labelStr.length > 0) {
				const lbl = document.createElement("span")
				lbl.className = "cm-stem-brace-under"
				appendFormattedMathNodes(lbl, labelStr, inUprightText, depth + 1)
				wrap.appendChild(lbl)
			}
			container.appendChild(wrap)
			i = cursor
			continue
		}

		const vecMatch = rem.match(/^\\(?:overrightarrow|vec)\s*\{/)
		if (vecMatch !== null) {
			flushBuffer()
			const braceIdx = i + vecMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const span = document.createElement("span")
			span.dataset.mathVec = inner
			appendFormattedMathNodes(span, inner, inUprightText, depth + 1)
			span.appendChild(document.createTextNode("⃗"))
			container.appendChild(span)
			i = after
			continue
		}

		const fracMatch = rem.match(/^\\d?frac\s*\{/)
		if (fracMatch !== null) {
			const firstBrace = i + fracMatch[0].length - 1
			const [num, afterNum] = readBracedGroup(cleaned, firstBrace)
			let denStart = afterNum
			while (denStart < cleaned.length && cleaned[denStart] === " ") {
				denStart += 1
			}
			if (cleaned[denStart] === "{") {
				flushBuffer()
				const [den, afterDen] = readBracedGroup(cleaned, denStart)
				const fracEl = document.createElement("span")
				fracEl.className = "cm-stem-frac"
				const numEl = document.createElement("span")
				numEl.className = "cm-stem-frac-num"
				appendFormattedMathNodes(numEl, num, inUprightText, depth + 1)
				const denEl = document.createElement("span")
				denEl.className = "cm-stem-frac-den"
				appendFormattedMathNodes(denEl, den, inUprightText, depth + 1)
				fracEl.appendChild(numEl)
				fracEl.appendChild(denEl)
				container.appendChild(fracEl)
				i = afterDen
				continue
			}
		}

		const binomMatch = rem.match(/^\\binom\s*\{/)
		if (binomMatch !== null) {
			const firstBrace = i + binomMatch[0].length - 1
			const [top, afterTop] = readBracedGroup(cleaned, firstBrace)
			let botStart = afterTop
			while (botStart < cleaned.length && cleaned[botStart] === " ") {
				botStart += 1
			}
			if (cleaned[botStart] === "{") {
				flushBuffer()
				const [bot, afterBot] = readBracedGroup(cleaned, botStart)
				const binomEl = document.createElement("span")
				binomEl.className = "cm-stem-binom"
				binomEl.dataset.mathBinom = "true"
				const lp = document.createElement("span")
				lp.className = "cm-stem-binom-paren cm-math-delim"
				lp.textContent = "("
				const stack = document.createElement("span")
				stack.className = "cm-stem-binom-stack"
				const topEl = document.createElement("span")
				appendFormattedMathNodes(topEl, top, inUprightText, depth + 1)
				const botEl = document.createElement("span")
				appendFormattedMathNodes(botEl, bot, inUprightText, depth + 1)
				stack.appendChild(topEl)
				stack.appendChild(botEl)
				const rp = document.createElement("span")
				rp.className = "cm-stem-binom-paren cm-math-delim"
				rp.textContent = ")"
				binomEl.appendChild(lp)
				binomEl.appendChild(stack)
				binomEl.appendChild(rp)
				container.appendChild(binomEl)
				i = afterBot
				continue
			}
		}

		const nthSqrtMatch = rem.match(/^\\sqrt\s*\[([^\]]*)\]\s*\{/)
		if (nthSqrtMatch !== null) {
			flushBuffer()
			const indexStr = nthSqrtMatch[1] ?? ""
			const braceIdx = i + nthSqrtMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const wrap = document.createElement("span")
			wrap.className = "cm-stem-sqrt"
			wrap.dataset.mathNthroot = indexStr
			const indexEl = document.createElement("sup")
			indexEl.className = "cm-stem-sqrt-index"
			appendFormattedMathNodes(indexEl, indexStr, inUprightText, depth + 1)
			wrap.appendChild(indexEl)
			wrap.appendChild(createSqrtRadicalDom())
			const radicand = document.createElement("span")
			radicand.className = "cm-stem-sqrt-radicand"
			appendFormattedMathNodes(radicand, inner, inUprightText, depth + 1)
			wrap.appendChild(radicand)
			container.appendChild(wrap)
			i = after
			continue
		}

		const sqrtMatch = rem.match(/^\\sqrt\s*\{/)
		if (sqrtMatch !== null) {
			flushBuffer()
			const braceIdx = i + sqrtMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const wrap = document.createElement("span")
			wrap.className = "cm-stem-sqrt"
			wrap.appendChild(createSqrtRadicalDom())
			const radicand = document.createElement("span")
			radicand.className = "cm-stem-sqrt-radicand"
			appendFormattedMathNodes(radicand, inner, inUprightText, depth + 1)
			wrap.appendChild(radicand)
			container.appendChild(wrap)
			i = after
			continue
		}

		const fnMatch = rem.match(/^\\([a-zA-Z]+)(?![A-Za-z])/)
		if (fnMatch !== null) {
			const fnName = fnMatch[1] ?? ""
			if (STEM_UPRIGHT_FUNCTIONS.has(fnName)) {
				flushBuffer()
				const span = document.createElement("span")
				span.className = "cm-stem-upright cm-math-fn"
				span.dataset.mathFn = fnName
				span.textContent = fnName
				container.appendChild(span)
				i += fnMatch[0].length
				continue
			}
		}

		const escapedBrace = rem.match(/^\\([{}])/)
		if (escapedBrace !== null) {
			buffer += escapedBrace[1] ?? ""
			i += 2
			continue
		}

		const ch = cleaned[i]
		if (ch === "{") {
			flushBuffer()
			const [inner, after] = readBracedGroup(cleaned, i)
			if (inner.length > 0) {
				appendFormattedMathNodes(container, inner, inUprightText, depth + 1)
			}
			i = after
			continue
		}

		if ((ch === "^" || ch === "_") && i + 1 < cleaned.length) {
			flushBuffer()
			const [firstOperand, afterFirst] = readScriptOperand(cleaned, i + 1)
			let secondScan = afterFirst
			while (secondScan < cleaned.length && cleaned[secondScan] === " ") {
				secondScan += 1
			}
			const secondCh = cleaned[secondScan]
			const isPairedScript =
				(ch === "^" && secondCh === "_") || (ch === "_" && secondCh === "^")
			if (isPairedScript && secondScan + 1 < cleaned.length) {
				const [secondOperand, afterSecond] = readScriptOperand(
					cleaned,
					secondScan + 1
				)
				const supVal = ch === "^" ? firstOperand : secondOperand
				const subVal = ch === "_" ? firstOperand : secondOperand
				const stack = document.createElement("span")
				stack.className = "cm-stem-stacked-scripts"
				stack.dataset.mathStackedScripts = "true"
				const supEl = document.createElement("span")
				appendFormattedMathNodes(supEl, supVal, inUprightText, depth + 1)
				const subEl = document.createElement("span")
				appendFormattedMathNodes(subEl, subVal, inUprightText, depth + 1)
				stack.appendChild(supEl)
				stack.appendChild(subEl)
				container.appendChild(stack)
				i = afterSecond
				continue
			}
			const scriptEl = document.createElement(ch === "^" ? "sup" : "sub")
			appendFormattedMathNodes(scriptEl, firstOperand, inUprightText, depth + 1)
			container.appendChild(scriptEl)
			i = afterFirst
			continue
		}

		buffer += ch ?? ""
		i += 1
	}

	flushBuffer()
}

function activeLines(state: EditorState): Set<number> {
	const lines = new Set<number>()
	for (const range of state.selection.ranges) {
		const first = state.doc.lineAt(range.from).number
		const last = state.doc.lineAt(range.to).number
		for (let n = first; n <= last; n += 1) {
			lines.add(n)
		}
	}
	return lines
}

function activeLinesKey(
	state: EditorState,
	focused: boolean,
	trackTaskColumn = false
): string {
	if (!focused) {
		return ""
	}
	const parts: Array<string> = []
	for (const range of state.selection.ranges) {
		const firstLine = state.doc.lineAt(range.from)
		const lastLine = state.doc.lineAt(range.to)
		if (firstLine.number === lastLine.number) {
			if (trackTaskColumn && /^[ \t]*[-*+] \[[ xX]\]/.test(firstLine.text)) {
				parts.push(`${firstLine.number}:${range.from}`)
			} else {
				parts.push(String(firstLine.number))
			}
		} else {
			parts.push(`${firstLine.number}-${lastLine.number}`)
		}
	}
	return parts.join(",")
}

function maskRangeWithSpaces(input: string, regex: RegExp): string {
	return input.replace(regex, (match) => match.replace(/[^\n]/g, " "))
}

class StemMathWidget extends WidgetType {
	constructor(
		readonly formula: string,
		readonly displayMode: boolean
	) {
		super()
	}

	override eq(other: StemMathWidget): boolean {
		return (
			other.formula === this.formula && other.displayMode === this.displayMode
		)
	}

	override toDOM(view: EditorView): HTMLElement {
		const el = document.createElement(this.displayMode ? "div" : "span")
		el.className = this.displayMode
			? "cm-stem-math-block"
			: "cm-stem-math-inline"
		el.dataset.slot = this.displayMode
			? "cm-stem-math-block"
			: "cm-stem-math-inline"
		el.dataset.latex = this.formula
		appendFormattedMathNodes(el, this.formula)
		el.addEventListener("mousedown", (event) => {
			event.preventDefault()
			let widgetPos = view.state.selection.main.head
			try {
				widgetPos = view.posAtDOM(el)
			} catch {
				widgetPos = view.state.selection.main.head
			}
			const enterOffset = widgetPos + (this.displayMode ? 2 : 1)
			const clamped = Math.min(enterOffset, view.state.doc.length)
			view.dispatch({
				selection: EditorSelection.cursor(clamped)
			})
			view.focus()
		})
		return el
	}

	override ignoreEvent(): boolean {
		return true
	}
}

class CheckboxWidget extends WidgetType {
	constructor(
		readonly checked: boolean,
		readonly at: number,
		readonly readOnly: boolean
	) {
		super()
	}

	override eq(other: CheckboxWidget): boolean {
		return (
			other.checked === this.checked &&
			other.at === this.at &&
			other.readOnly === this.readOnly
		)
	}

	override toDOM(view: EditorView): HTMLElement {
		const box = document.createElement("input")
		box.type = "checkbox"
		box.className = "cm-task"
		box.checked = this.checked
		const locked = this.readOnly || view.state.readOnly
		box.disabled = locked
		if (locked) {
			box.setAttribute("aria-disabled", "true")
		}
		box.addEventListener("mousedown", (event) => {
			event.preventDefault()
			if (this.readOnly || view.state.readOnly) {
				return
			}
			view.dispatch({
				changes: {
					from: this.at,
					to: this.at + 1,
					insert: this.checked ? " " : "x"
				}
			})
		})
		box.addEventListener("click", (event) => {
			if (this.readOnly || view.state.readOnly) {
				event.preventDefault()
				box.checked = this.checked
			}
		})
		return box
	}

	override ignoreEvent(): boolean {
		return false
	}
}

class BulletWidget extends WidgetType {
	override eq(): boolean {
		return true
	}

	override toDOM(): HTMLElement {
		const dot = document.createElement("span")
		dot.className = "cm-bullet"
		dot.textContent = "•"
		return dot
	}
}

const hide = Decoration.replace({})
const bulletDeco = Decoration.replace({ widget: new BulletWidget() })
const lineClass = (name: string) => Decoration.line({ class: name })
const markClass = (name: string) => Decoration.mark({ class: name })
const mathSourceBaseMark = Decoration.mark({ class: "cm-stem-math-source" })
const mathValidUnderlineMark = Decoration.mark({ class: "cm-stem-math-valid" })
const mathErrorUnderlineMark = Decoration.mark({ class: "cm-stem-math-error" })

const MATH_TOKEN_MARK_DECOS = {
	delim: Decoration.mark({ class: "cm-math-delim" }),
	cmd: Decoration.mark({ class: "cm-math-cmd" }),
	fn: Decoration.mark({ class: "cm-math-fn" }),
	var: Decoration.mark({ class: "cm-math-var" }),
	num: Decoration.mark({ class: "cm-math-num" }),
	op: Decoration.mark({ class: "cm-math-op" })
} satisfies Record<LatexSourceTokenKind, Decoration>

const HIDDEN_SYNTAX_MARKS = new Set([
	"HeaderMark",
	"EmphasisMark",
	"StrikethroughMark",
	"CodeMark"
])

interface PendingDecoration {
	readonly from: number
	readonly to: number
	readonly deco: Decoration
	readonly isReplace: boolean
}

function pushActiveMathSourceDecorations(
	target: Array<PendingDecoration>,
	rawSpan: string,
	docStart: number
): void {
	const inner =
		rawSpan.startsWith("$$") && rawSpan.endsWith("$$")
			? rawSpan.slice(2, -2)
			: rawSpan.startsWith("$") && rawSpan.endsWith("$")
				? rawSpan.slice(1, -1)
				: rawSpan
	const diag = validateStemMathFormula(
		inner,
		docStart,
		docStart + rawSpan.length
	)
	target.push({
		from: docStart,
		to: docStart + rawSpan.length,
		deco: mathSourceBaseMark,
		isReplace: false
	})
	target.push({
		from: docStart,
		to: docStart + rawSpan.length,
		deco: diag === null ? mathValidUnderlineMark : mathErrorUnderlineMark,
		isReplace: false
	})
	for (const token of tokenizeLatexSource(rawSpan)) {
		target.push({
			from: docStart + token.from,
			to: docStart + token.to,
			deco: MATH_TOKEN_MARK_DECOS[token.kind],
			isReplace: false
		})
	}
}

function buildSortedDecorations(
	pending: Array<PendingDecoration>
): DecorationSet {
	pending.sort(
		(a, b) =>
			a.from - b.from ||
			(a.to === a.from ? -1 : 0) - (b.to === b.from ? -1 : 0) ||
			a.to - b.to
	)

	const builder = new RangeSetBuilder<Decoration>()
	let lastReplaceEnd = -1
	for (const item of pending) {
		if (item.isReplace && item.from < lastReplaceEnd) {
			continue
		}
		builder.add(item.from, item.to, item.deco)
		if (item.isReplace) {
			lastReplaceEnd = Math.max(lastReplaceEnd, item.to)
		}
	}
	return builder.finish()
}

const setEditorFocusEffect = StateEffect.define<boolean>()

const editorFocusField = StateField.define<boolean>({
	create: () => false,
	update(value, tr) {
		for (const effect of tr.effects) {
			if (effect.is(setEditorFocusEffect)) {
				return effect.value
			}
		}
		return value
	}
})

export interface MathTabstopSession {
	readonly slots: ReadonlyArray<StemMathTemplateSlot>
	readonly activeIndex: number
	readonly exitPos: number
}

export const setMathTabstopEffect =
	StateEffect.define<MathTabstopSession | null>()

export const mathTabstopField = StateField.define<MathTabstopSession | null>({
	create: () => null,
	update(value, tr) {
		for (const effect of tr.effects) {
			if (effect.is(setMathTabstopEffect)) {
				return effect.value
			}
		}
		if (value === null) {
			return null
		}
		const mappedSlots: Array<StemMathTemplateSlot> = value.slots.map(
			(slot, idx) => {
				if (idx === value.activeIndex) {
					const from = tr.changes.mapPos(slot.from, -1)
					const to = Math.max(from, tr.changes.mapPos(slot.to, 1))
					return { from, to }
				}
				const from = tr.changes.mapPos(slot.from, 1)
				const to = Math.max(from, tr.changes.mapPos(slot.to, 1))
				return { from, to }
			}
		)
		const mappedExitPos = tr.changes.mapPos(value.exitPos, 1)

		if (tr.selection !== undefined && mappedSlots.length > 0) {
			let minFrom = mappedExitPos
			for (const slot of mappedSlots) {
				minFrom = Math.min(minFrom, slot.from)
			}
			const head = tr.state.selection.main.head
			if (head < Math.max(0, minFrom - 4) || head > mappedExitPos + 1) {
				return null
			}
		}

		return {
			slots: mappedSlots,
			activeIndex: value.activeIndex,
			exitPos: mappedExitPos
		}
	}
})

interface DisplayMathPreviewState {
	readonly decorations: DecorationSet
	readonly activeKey: string
	readonly hasDisplayMath: boolean
}

// Multi-line $$...$$ replacements must live in a StateField rather than a ViewPlugin
// because CodeMirror forbids line-spanning replace decorations inside ViewPlugins.
function buildDisplayMathState(
	state: EditorState,
	activeKey: string
): DisplayMathPreviewState {
	const cached = getCachedDocAnalysis(state.doc)
	const fullText = cached.text
	if (!fullText.includes("$$")) {
		return {
			decorations: Decoration.none,
			activeKey,
			hasDisplayMath: false
		}
	}
	const masked = cached.scan.masked
	const active = state.field(editorFocusField)
		? activeLines(state)
		: new Set<number>()
	const pending: Array<PendingDecoration> = []

	for (const match of masked.matchAll(/\$\$([\s\S]+?)\$\$/g)) {
		const start = match.index ?? 0
		const end = start + match[0].length
		const rawFormula = fullText.slice(start + 2, end - 2).trim()
		if (rawFormula.length === 0) {
			continue
		}
		const firstLine = state.doc.lineAt(start).number
		const lastLine = state.doc.lineAt(end).number
		let isLineActive = false
		for (let lineNo = firstLine; lineNo <= lastLine; lineNo += 1) {
			if (active.has(lineNo)) {
				isLineActive = true
				break
			}
		}
		if (isLineActive) {
			pushActiveMathSourceDecorations(
				pending,
				fullText.slice(start, end),
				start
			)
			continue
		}
		pending.push({
			from: start,
			to: end,
			deco: Decoration.replace({
				widget: new StemMathWidget(rawFormula, true),
				block: firstLine !== lastLine
			}),
			isReplace: true
		})
	}

	return {
		decorations:
			pending.length === 0 ? Decoration.none : buildSortedDecorations(pending),
		activeKey,
		hasDisplayMath: true
	}
}

const displayMathLivePreviewField = StateField.define<DisplayMathPreviewState>({
	create(state) {
		const key = activeLinesKey(state, state.field(editorFocusField))
		return buildDisplayMathState(state, key)
	},
	update(value, tr) {
		const focusChanged = tr.effects.some((effect) =>
			effect.is(setEditorFocusEffect)
		)
		const nextActiveKey = activeLinesKey(
			tr.state,
			tr.state.field(editorFocusField)
		)
		if (!tr.docChanged) {
			if (!value.hasDisplayMath) {
				return value
			}
			if (!focusChanged && nextActiveKey === value.activeKey) {
				return value
			}
		}
		if (tr.docChanged || tr.selection !== undefined || focusChanged) {
			return buildDisplayMathState(tr.state, nextActiveKey)
		}
		return value
	},
	provide: (field) =>
		EditorView.decorations.from(field, (value) => value.decorations)
})

const editorFocusSyncHandlers = EditorView.domEventHandlers({
	focus: (_event, view) => {
		view.dispatch({ effects: setEditorFocusEffect.of(true) })
		return false
	},
	blur: (_event, view) => {
		view.dispatch({ effects: setEditorFocusEffect.of(false) })
		return false
	}
})

function buildInlineLivePreviewDecorations(view: EditorView): DecorationSet {
	const { state } = view
	const active = view.hasFocus ? activeLines(state) : new Set<number>()
	const pending: Array<PendingDecoration> = []
	const lineOf = (pos: number) => state.doc.lineAt(pos).number

	const cached = getCachedDocAnalysis(state.doc)
	const fullText = cached.text
	const codeMasked = cached.scan.masked
	const fullMasked = maskRangeWithSpaces(codeMasked, /\$\$[\s\S]+?\$\$/g)
	const diagnostics = getCachedDiagnostics(state.doc)
	const activeErroredSpanKeys = new Set<string>()

	for (const { from, to } of view.visibleRanges) {
		syntaxTree(state).iterate({
			from,
			to,
			enter: (node) => {
				const heading = node.name.match(/^(?:ATX|Setext)Heading(\d)$/)
				if (heading !== null) {
					const level = heading[1] ?? "3"
					const line = state.doc.lineAt(node.from)
					pending.push({
						from: line.from,
						to: line.from,
						deco: lineClass(`cm-h cm-h${level}`),
						isReplace: false
					})
				}
				if (node.name === "InlineCode") {
					pending.push({
						from: node.from,
						to: node.to,
						deco: markClass("cm-inline-code"),
						isReplace: false
					})
				}
				if (node.name === "FencedCode") {
					let pos = node.from
					while (pos <= node.to) {
						const line = state.doc.lineAt(pos)
						pending.push({
							from: line.from,
							to: line.from,
							deco: lineClass("cm-code-line"),
							isReplace: false
						})
						pos = line.to + 1
					}
					return false
				}
				if (
					node.name === "ListMark" &&
					node.node.parent?.parent?.name === "BulletList"
				) {
					const isTask = /^ \[[ xX]\]/.test(
						state.sliceDoc(node.to, node.to + 4)
					)
					if (!isTask && !active.has(lineOf(node.from))) {
						pending.push({
							from: node.from,
							to: node.to,
							deco: bulletDeco,
							isReplace: true
						})
					}
					return
				}
				if (!HIDDEN_SYNTAX_MARKS.has(node.name)) {
					return
				}
				if (active.has(lineOf(node.from))) {
					return
				}
				if (
					node.name === "CodeMark" &&
					node.node.parent?.name === "FencedCode"
				) {
					return
				}
				let end = node.to
				if (
					node.name === "HeaderMark" &&
					state.sliceDoc(end, end + 1) === " "
				) {
					end += 1
				}
				pending.push({ from: node.from, to: end, deco: hide, isReplace: true })
			}
		})

		const masked = fullMasked.slice(from, to)

		const firstLineNo = state.doc.lineAt(from).number
		const lastLineNo = state.doc.lineAt(to).number
		for (let lineNo = firstLineNo; lineNo <= lastLineNo; lineNo += 1) {
			const lineObj = state.doc.line(lineNo)
			const lineSpans = collectLineInlineMathSpans(
				codeMasked,
				lineObj.from,
				lineObj.to,
				cached.displaySpans
			)
			for (const span of lineSpans) {
				if (span.to <= from || span.from >= to) {
					continue
				}
				const formula = fullText.slice(span.contentFrom, span.contentTo)
				if (formula.trim().length === 0) {
					continue
				}
				if (active.has(lineObj.number)) {
					pushActiveMathSourceDecorations(
						pending,
						fullText.slice(span.from, span.to),
						span.from
					)
					activeErroredSpanKeys.add(`${span.from}:${span.to}`)
					continue
				}
				pending.push({
					from: span.from,
					to: span.to,
					deco: Decoration.replace({
						widget: new StemMathWidget(formula, false)
					}),
					isReplace: true
				})
			}
		}

		for (const diagnostic of diagnostics) {
			if (activeErroredSpanKeys.has(`${diagnostic.from}:${diagnostic.to}`)) {
				continue
			}
			const diagFrom = Math.max(from, diagnostic.from)
			const diagTo = Math.min(to, diagnostic.to)
			if (diagFrom < diagTo) {
				pending.push({
					from: diagFrom,
					to: diagTo,
					deco: mathErrorUnderlineMark,
					isReplace: false
				})
			}
		}

		for (const match of masked.matchAll(/==([^=\n]+)==/g)) {
			const start = from + (match.index ?? 0)
			const end = start + match[0].length
			if (!active.has(lineOf(start))) {
				pending.push({
					from: start,
					to: start + 2,
					deco: hide,
					isReplace: true
				})
				pending.push({
					from: end - 2,
					to: end,
					deco: hide,
					isReplace: true
				})
			}
			pending.push({
				from: start,
				to: end,
				deco: markClass("cm-highlight"),
				isReplace: false
			})
		}

		for (const match of masked.matchAll(/^([ \t]*)([-*+] )\[([ xX])\]/gm)) {
			const indent = match[1] ?? ""
			const bullet = match[2] ?? ""
			const stateChar = match[3] ?? " "
			const markAt = from + (match.index ?? 0) + indent.length
			const box = markAt + bullet.length
			const checked = stateChar !== " "
			const line = state.doc.lineAt(box)
			if (checked) {
				pending.push({
					from: line.from,
					to: line.from,
					deco: lineClass("cm-task-done"),
					isReplace: false
				})
			}
			if (
				active.has(line.number) &&
				state.selection.ranges.some((r) => r.from >= markAt && r.from <= box + 3)
			) {
				continue
			}
			pending.push({
				from: markAt,
				to: box + 3,
				deco: Decoration.replace({
					widget: new CheckboxWidget(checked, box + 1, state.readOnly)
				}),
				isReplace: true
			})
		}

		let pos = from
		while (pos <= to) {
			const line = state.doc.lineAt(pos)
			const quote = line.text.match(/^>[ \t]?/)
			if (quote !== null) {
				pending.push({
					from: line.from,
					to: line.from,
					deco: lineClass("cm-quote"),
					isReplace: false
				})
				if (!active.has(line.number)) {
					pending.push({
						from: line.from,
						to: line.from + quote[0].length,
						deco: hide,
						isReplace: true
					})
				}
			}
			pos = line.to + 1
		}
	}

	return buildSortedDecorations(pending)
}

const inlineLivePreviewPlugin = ViewPlugin.fromClass(
	class {
		decorations: DecorationSet
		lastActiveLinesKey: string
		constructor(view: EditorView) {
			this.lastActiveLinesKey = activeLinesKey(view.state, view.hasFocus, true)
			this.decorations = buildInlineLivePreviewDecorations(view)
		}
		update(update: ViewUpdate) {
			const nextKey = activeLinesKey(update.state, update.view.hasFocus, true)
			if (
				update.docChanged ||
				update.viewportChanged ||
				update.focusChanged ||
				(update.selectionSet && nextKey !== this.lastActiveLinesKey)
			) {
				this.lastActiveLinesKey = nextKey
				this.decorations = buildInlineLivePreviewDecorations(update.view)
			}
		}
	},
	{ decorations: (plugin) => plugin.decorations }
)

export function stemLivePreview(): Extension {
	return [
		editorFocusField,
		mathTabstopField,
		editorFocusSyncHandlers,
		displayMathLivePreviewField,
		inlineLivePreviewPlugin
	]
}

function toggleWrap(mark: string): StateCommand {
	return ({ state, dispatch }) => {
		if (state.readOnly) {
			return false
		}
		const change = state.changeByRange((range) => {
			const before = state.sliceDoc(range.from - mark.length, range.from)
			const after = state.sliceDoc(range.to, range.to + mark.length)
			if (before === mark && after === mark) {
				return {
					changes: [
						{ from: range.from - mark.length, to: range.from },
						{ from: range.to, to: range.to + mark.length }
					],
					range: EditorSelection.range(
						range.from - mark.length,
						range.to - mark.length
					)
				}
			}
			return {
				changes: [
					{ from: range.from, insert: mark },
					{ from: range.to, insert: mark }
				],
				range: EditorSelection.range(
					range.from + mark.length,
					range.to + mark.length
				)
			}
		})
		dispatch(state.update(change, { scrollIntoView: true, userEvent: "input" }))
		return true
	}
}

const toggleTask: StateCommand = ({ state, dispatch }) => {
	if (state.readOnly) {
		return false
	}
	const lines = new Set<number>()
	for (const range of state.selection.ranges) {
		const first = state.doc.lineAt(range.from).number
		const last = state.doc.lineAt(range.to).number
		for (let n = first; n <= last; n += 1) {
			lines.add(n)
		}
	}
	const changes = [...lines].map((n) => {
		const line = state.doc.line(n)
		const task = line.text.match(/^(\s*[-*+] )\[([ xX])\]/)
		if (task !== null) {
			const prefix = task[1] ?? ""
			const current = task[2] ?? " "
			const at = line.from + prefix.length + 1
			return { from: at, to: at + 1, insert: current === " " ? "x" : " " }
		}
		const bullet = line.text.match(/^(\s*)[-*+] /)
		if (bullet !== null) {
			return { from: line.from + bullet[0].length, insert: "[ ] " }
		}
		const indent = line.text.match(/^\s*/)?.[0].length ?? 0
		return { from: line.from + indent, insert: "- [ ] " }
	})
	dispatch(state.update({ changes, scrollIntoView: true, userEvent: "input" }))
	return true
}

export const jumpNextMathTabstop: StateCommand = ({ state, dispatch }) => {
	const session = state.field(mathTabstopField, false)
	if (session === null || session === undefined || session.slots.length === 0) {
		return false
	}
	const nextIndex = session.activeIndex + 1
	if (nextIndex < session.slots.length) {
		const target = session.slots[nextIndex]
		if (target === undefined) {
			return false
		}
		dispatch(
			state.update({
				selection: EditorSelection.range(target.from, target.to),
				effects: setMathTabstopEffect.of({
					...session,
					activeIndex: nextIndex
				}),
				scrollIntoView: true
			})
		)
		return true
	}
	const clampedExit = Math.min(session.exitPos, state.doc.length)
	dispatch(
		state.update({
			selection: EditorSelection.cursor(clampedExit),
			effects: setMathTabstopEffect.of(null),
			scrollIntoView: true
		})
	)
	return true
}

export const jumpPrevMathTabstop: StateCommand = ({ state, dispatch }) => {
	const session = state.field(mathTabstopField, false)
	if (session === null || session === undefined || session.slots.length === 0) {
		return false
	}
	const prevIndex = Math.max(0, session.activeIndex - 1)
	const target = session.slots[prevIndex]
	if (target === undefined) {
		return false
	}
	dispatch(
		state.update({
			selection: EditorSelection.range(target.from, target.to),
			effects: setMathTabstopEffect.of({
				...session,
				activeIndex: prevIndex
			}),
			scrollIntoView: true
		})
	)
	return true
}

export function applyMatrixTransform(
	view: EditorView,
	result: MatrixTransformResult,
	focusEditor = true
): void {
	view.dispatch({
		changes: {
			from: result.from,
			to: result.to,
			insert: result.insert
		},
		selection: EditorSelection.range(
			result.selectionFrom,
			result.selectionTo
		),
		effects: setMathTabstopEffect.of(null),
		scrollIntoView: true,
		userEvent: "input"
	})
	if (focusEditor) {
		view.focus()
	}
}

export const handleMatrixAddRow: StateCommand = ({ state, dispatch }) => {
	if (state.readOnly) {
		return false
	}
	const docText = state.doc.toString()
	const head = state.selection.main.head
	const ctx = parseMatrixAtCursor(docText, head)
	if (ctx !== null) {
		const result = insertMatrixRowBelow(ctx)
		dispatch(
			state.update({
				changes: { from: result.from, to: result.to, insert: result.insert },
				selection: EditorSelection.range(
					result.selectionFrom,
					result.selectionTo
				),
				effects: setMathTabstopEffect.of(null),
				scrollIntoView: true,
				userEvent: "input"
			})
		)
		return true
	}
	const multiLine = parseAlignedOrCasesAtCursor(docText, head)
	if (multiLine !== null) {
		const insertion =
			multiLine.env === "aligned" ||
			multiLine.env === "align" ||
			multiLine.env === "align*"
				? " \\\\ &= "
				: " \\\\ "
		dispatch(
			state.update({
				changes: { from: head, to: head, insert: insertion },
				selection: EditorSelection.cursor(head + insertion.length),
				effects: setMathTabstopEffect.of(null),
				scrollIntoView: true,
				userEvent: "input"
			})
		)
		return true
	}
	return false
}

export const handleEnterInInlineMathTabstop: StateCommand = (target) => {
	const { state } = target
	const session = state.field(mathTabstopField, false)
	if (session === null || session === undefined || session.slots.length === 0) {
		return false
	}
	const main = state.selection.main
	const docText = getCachedDocAnalysis(state.doc).text
	const analysis = analyzeMathSpanAt(docText, main.from)
	if (
		analysis.kind !== "inline-math" &&
		analysis.kind !== "unclosed-inline-math"
	) {
		return false
	}
	return jumpNextMathTabstop(target)
}

function unwrapDelimitedMathSelection(raw: string): {
	readonly inner: string
	readonly wasDisplay: boolean
	readonly wasDelimited: boolean
} {
	const trimmed = raw.trim()
	if (
		trimmed.length >= 4 &&
		trimmed.startsWith("$$") &&
		trimmed.endsWith("$$")
	) {
		return {
			inner: trimmed.slice(2, -2).trim(),
			wasDisplay: true,
			wasDelimited: true
		}
	}
	if (
		trimmed.length >= 2 &&
		trimmed.startsWith("$") &&
		trimmed.endsWith("$") &&
		!trimmed.startsWith("$$") &&
		!trimmed.slice(1, -1).includes("$")
	) {
		return {
			inner: trimmed.slice(1, -1).trim(),
			wasDisplay: false,
			wasDelimited: true
		}
	}
	return { inner: raw, wasDisplay: false, wasDelimited: false }
}

function formatInlineMathWithAdjacencyGuard(
	doc: string,
	from: number,
	to: number,
	body: string
): { readonly insert: string; readonly contentOffset: number } {
	const lead = from > 0 && doc[from - 1] === "$" ? " " : ""
	const trail = doc[to] === "$" ? " " : ""
	return {
		insert: `${lead}$${body}$${trail}`,
		contentOffset: from + lead.length + 1
	}
}

const CONTEXT_TRANSFORM_COPY = {
	vi: {
		underbraceNote: "_{\\text{chú thích}}",
		trapTitle: "Lưu ý dễ nhầm",
		trapBody: "Kiểm tra điều kiện xác định trước khi biến đổi.",
		spoilerTitle: "Xem gợi ý",
		spoilerBody: "Gợi ý từng bước giúp bạn tự giải.",
		stepOneTitle: "Bước 1",
		stepDefaultBody:
			'::step{number="1" title="Đặt điều kiện"}\nNêu điều kiện xác định của bài toán.\n::\n::step{number="2" title="Biến đổi và kết luận"}\nGiải phương trình rồi đối chiếu điều kiện.\n::'
	},
	en: {
		underbraceNote: "_{\\text{note}}",
		trapTitle: "Common trap",
		trapBody:
			"Check domain restrictions before simplifying or squaring both sides.",
		spoilerTitle: "Show hint",
		spoilerBody: "Step-by-step hint to solve this yourself.",
		stepOneTitle: "Step 1",
		stepDefaultBody:
			'::step{number="1" title="State conditions"}\nWrite domain and given constraints.\n::\n::step{number="2" title="Solve"}\nTransform and conclude.\n::'
	}
} as const satisfies Record<
	StemLocale,
	{
		readonly underbraceNote: string
		readonly trapTitle: string
		readonly trapBody: string
		readonly spoilerTitle: string
		readonly spoilerBody: string
		readonly stepOneTitle: string
		readonly stepDefaultBody: string
	}
>

const wrapMathSelectionOrInsert = (
	prefix: string,
	suffix: string,
	placeholder: string
): StateCommand => {
	return ({ state, dispatch }) => {
		const main = state.selection.main
		const docText = getCachedDocAnalysis(state.doc).text
		const analysis = analyzeMathSpanAt(docText, main.from)
		const selected = state.sliceDoc(main.from, main.to)
		const unwrapped = unwrapDelimitedMathSelection(selected)
		const hasSelected = selected.length > 0
		const inner =
			hasSelected && unwrapped.inner.length > 0 ? unwrapped.inner : placeholder
		const core = `${prefix}${inner}${suffix}`

		let insert: string
		let innerStart: number
		if (analysis.insideMath) {
			insert = core
			innerStart = main.from + prefix.length
		} else if (unwrapped.wasDisplay) {
			insert = `$$\n${core}\n$$`
			innerStart = main.from + 3 + prefix.length
		} else {
			const guarded = formatInlineMathWithAdjacencyGuard(
				docText,
				main.from,
				main.to,
				core
			)
			insert = guarded.insert
			innerStart = guarded.contentOffset + prefix.length
		}

		const selection = hasSelected
			? EditorSelection.cursor(main.from + insert.length)
			: EditorSelection.range(innerStart, innerStart + placeholder.length)
		dispatch(
			state.update({
				changes: { from: main.from, to: main.to, insert },
				selection,
				scrollIntoView: true,
				userEvent: "input"
			})
		)
		return true
	}
}

function findMatchingGroupStartBackward(
	text: string,
	closeIdx: number,
	openCh: string,
	closeCh: string
): number {
	let depth = 0
	for (let i = closeIdx; i >= 0; i -= 1) {
		if (isEscapedAt(text, i)) {
			continue
		}
		if (text[i] === closeCh) {
			depth += 1
		} else if (text[i] === openCh) {
			depth -= 1
			if (depth === 0) {
				return i
			}
		}
	}
	return -1
}

export const handleSmartMathBackspace: StateCommand = ({ state, dispatch }) => {
	if (state.readOnly) {
		return false
	}
	const main = state.selection.main
	if (!main.empty || main.head === 0) {
		return false
	}
	const docText = getCachedDocAnalysis(state.doc).text
	const analysis = analyzeMathSpanAt(docText, main.head)
	if (!analysis.insideMath) {
		return false
	}
	const contentStart = analysis.contentFrom ?? 0
	const before = docText.slice(contentStart, main.head)
	const cmdMatch = before.match(/\\[A-Za-z]+$/)
	if (cmdMatch !== null) {
		const deleteFrom = main.head - cmdMatch[0].length
		dispatch(
			state.update({
				changes: { from: deleteFrom, to: main.head, insert: "" },
				selection: EditorSelection.cursor(deleteFrom),
				scrollIntoView: true,
				userEvent: "delete.backward"
			})
		)
		return true
	}
	if (before.endsWith("}") && !isEscapedAt(before, before.length - 1)) {
		const firstOpen = findMatchingGroupStartBackward(
			before,
			before.length - 1,
			"{",
			"}"
		)
		if (firstOpen !== -1) {
			let startIdx = firstOpen
			while (startIdx > 0) {
				let probe = startIdx
				while (probe > 0 && before[probe - 1] === " ") {
					probe -= 1
				}
				if (
					probe > 0 &&
					before[probe - 1] === "}" &&
					!isEscapedAt(before, probe - 1)
				) {
					const prevBrace = findMatchingGroupStartBackward(
						before,
						probe - 1,
						"{",
						"}"
					)
					if (prevBrace !== -1) {
						startIdx = prevBrace
						continue
					}
				}
				if (
					probe > 0 &&
					before[probe - 1] === "]" &&
					!isEscapedAt(before, probe - 1)
				) {
					const prevBracket = findMatchingGroupStartBackward(
						before,
						probe - 1,
						"[",
						"]"
					)
					if (prevBracket !== -1) {
						startIdx = prevBracket
						continue
					}
				}
				if (probe > 0 && (before[probe - 1] === "^" || before[probe - 1] === "_")) {
					startIdx = probe - 1
					continue
				}
				break
			}
			let cmdStart = startIdx
			while (cmdStart > 0 && /[A-Za-z]/.test(before[cmdStart - 1] ?? "")) {
				cmdStart -= 1
			}
			if (cmdStart > 0 && before[cmdStart - 1] === "\\") {
				startIdx = cmdStart - 1
			}
			const deleteFrom = contentStart + startIdx
			dispatch(
				state.update({
					changes: { from: deleteFrom, to: main.head, insert: "" },
					selection: EditorSelection.cursor(deleteFrom),
					scrollIntoView: true,
					userEvent: "delete.backward"
				})
			)
			return true
		}
	}
	return false
}

const ASCII_MATH_REPLACEMENTS: ReadonlyArray<readonly [string, string]> = [
	["<->", "\\leftrightarrow "],
	["<=>", "\\Leftrightarrow "],
	["===", "\\equiv "],
	["->", "\\to "],
	["=>", "\\Rightarrow "],
	["<=", "\\le "],
	[">=", "\\ge "],
	[">-", "\\succ "],
	["!=", "\\neq "],
	["=/", "\\neq "],
	["+-", "\\pm "]
]

const ASCII_TRIGGER_TAILS = new Set([">", "=", "-", "/"])

function hasNonAsciiChar(text: string): boolean {
	for (let i = 0; i < text.length; i += 1) {
		if (text.charCodeAt(i) > 127) {
			return true
		}
	}
	return false
}

const SELECTION_WRAP_PAIRS: Readonly<Record<string, string>> = {
	"(": ")",
	"[": "]",
	"{": "}"
}

export function createCorcaMathInputHandler(): Extension {
	return [
		EditorView.inputHandler.of((view, from, to, text) => {
			const isWrapCandidate =
				from < to &&
				text.length === 1 &&
				(text === "|" || SELECTION_WRAP_PAIRS[text] !== undefined)
			const hasNonAscii = hasNonAsciiChar(text)
			const isAsciiTail =
				from === to && text.length === 1 && ASCII_TRIGGER_TAILS.has(text)
			if (!isWrapCandidate && !hasNonAscii && !isAsciiTail) {
				return false
			}

			const docText = getCachedDocAnalysis(view.state.doc).text
			const analysis = analyzeMathSpanAt(docText, from)

			if (isWrapCandidate) {
				if (text === "{" && analysis.insideMath) {
					const selected = view.state.sliceDoc(from, to)
					const wrapped = `\\{${selected}\\}`
					view.dispatch({
						changes: { from, to, insert: wrapped },
						selection: EditorSelection.range(from + 2, to + 2),
						scrollIntoView: true,
						userEvent: "input"
					})
					return true
				}
				const closing =
					text === "|" && analysis.insideMath
						? "|"
						: SELECTION_WRAP_PAIRS[text]
				if (closing !== undefined) {
					const selected = view.state.sliceDoc(from, to)
					const wrapped = `${text}${selected}${closing}`
					view.dispatch({
						changes: { from, to, insert: wrapped },
						selection: EditorSelection.range(from + 1, to + 1),
						scrollIntoView: true,
						userEvent: "input"
					})
					return true
				}
			}

			if (!analysis.insideMath) {
				return false
			}

			if (hasNonAscii) {
				const normalized = normalizeUnicodeToLatexMath(text)
				if (normalized !== text) {
					view.dispatch({
						changes: { from, to, insert: normalized },
						selection: EditorSelection.cursor(from + normalized.length),
						scrollIntoView: true,
						userEvent: "input"
					})
					return true
				}
			}

			if (from === to && text.length === 1) {
				const contentStart = analysis.contentFrom ?? 0
				if (text === ">") {
					const prev4 = docText.slice(Math.max(contentStart, from - 4), from)
					if (prev4 === "\\le ") {
						const replaceFrom = from - 4
						const insert = "\\Leftrightarrow "
						view.dispatch({
							changes: { from: replaceFrom, to: from, insert },
							selection: EditorSelection.cursor(replaceFrom + insert.length),
							scrollIntoView: true,
							userEvent: "input"
						})
						return true
					}
				}
				const lookback =
					docText.slice(Math.max(contentStart, from - 2), from) + text
				for (const [ascii, latex] of ASCII_MATH_REPLACEMENTS) {
					if (lookback.endsWith(ascii)) {
						const replaceFrom = from - (ascii.length - 1)
						view.dispatch({
							changes: { from: replaceFrom, to: from, insert: latex },
							selection: EditorSelection.cursor(replaceFrom + latex.length),
							scrollIntoView: true,
							userEvent: "input"
						})
						return true
					}
				}
			}

			return false
		}),
		EditorView.clipboardInputFilter.of((text, state) => {
			if (!hasNonAsciiChar(text)) {
				return text
			}
			const docText = getCachedDocAnalysis(state.doc).text
			const analysis = analyzeMathSpanAt(docText, state.selection.main.from)
			return analysis.insideMath ? normalizeUnicodeToLatexMath(text) : text
		})
	]
}

export function applyStemContextTransform(
	view: EditorView,
	actionId: StemEditorContextActionId,
	locale: StemLocale = "vi"
): void {
	const { state } = view
	const main = state.selection.main
	const docText = getCachedDocAnalysis(state.doc).text
	const selected = state.sliceDoc(main.from, main.to)
	const unwrapped = unwrapDelimitedMathSelection(selected)
	const analysis = analyzeMathSpanAt(docText, main.from)
	const copy = CONTEXT_TRANSFORM_COPY[locale]
	const needsLeadingNewline =
		main.from > 0 && docText[main.from - 1] !== "\n"

	const dispatchInsert = (
		insert: string,
		selFrom: number,
		selTo: number = selFrom,
		replaceFrom = main.from,
		replaceTo = main.to
	) => {
		view.dispatch({
			changes: { from: replaceFrom, to: replaceTo, insert },
			selection: EditorSelection.range(selFrom, selTo),
			effects: setMathTabstopEffect.of(null),
			scrollIntoView: true,
			userEvent: "input"
		})
		view.focus()
	}

	const wrapMathCmd = (cmd: string, fallback: string, tail = "") => {
		const hasSelected = selected.length > 0
		const inner =
			hasSelected && unwrapped.inner.length > 0 ? unwrapped.inner : fallback
		const core = `\\${cmd}{${inner}}${tail}`
		let insert: string
		let startOffset: number
		if (analysis.insideMath) {
			insert = core
			startOffset = main.from + cmd.length + 2
		} else if (unwrapped.wasDisplay) {
			insert = `$$\n${core}\n$$`
			startOffset = main.from + 3 + cmd.length + 2
		} else {
			const guarded = formatInlineMathWithAdjacencyGuard(
				docText,
				main.from,
				main.to,
				core
			)
			insert = guarded.insert
			startOffset = guarded.contentOffset + cmd.length + 2
		}
		if (hasSelected) {
			dispatchInsert(insert, main.from + insert.length)
		} else {
			dispatchInsert(insert, startOffset, startOffset + fallback.length)
		}
	}

	switch (actionId) {
		case "wrap-boxed":
			wrapMathCmd("boxed", "x = 2")
			return
		case "wrap-cancel":
			wrapMathCmd("cancel", "x")
			return
		case "wrap-overline":
			wrapMathCmd("overline", "z")
			return
		case "wrap-widehat":
			wrapMathCmd("widehat", "ABC")
			return
		case "wrap-vec":
			wrapMathCmd("vec", "v")
			return
		case "wrap-sqrt":
			wrapMathCmd("sqrt", "x")
			return
		case "wrap-underbrace":
			wrapMathCmd("underbrace", "a + b", copy.underbraceNote)
			return
		case "wrap-inline-math": {
			if (analysis.insideMath || unwrapped.wasDelimited) {
				view.focus()
				return
			}
			const inner = selected.length > 0 ? selected : "x"
			const guarded = formatInlineMathWithAdjacencyGuard(
				docText,
				main.from,
				main.to,
				inner
			)
			dispatchInsert(
				guarded.insert,
				guarded.contentOffset,
				guarded.contentOffset + inner.length
			)
			return
		}
		case "wrap-display-math": {
			if (
				analysis.kind === "inline-math" &&
				analysis.spanFrom !== undefined &&
				analysis.spanTo !== undefined &&
				analysis.contentFrom !== undefined &&
				analysis.contentTo !== undefined
			) {
				const inner = docText
					.slice(analysis.contentFrom, analysis.contentTo)
					.trim()
				const prefix =
					analysis.spanFrom > 0 && docText[analysis.spanFrom - 1] !== "\n"
						? "\n"
						: ""
				const insert = `${prefix}$$\n${inner}\n$$\n`
				const innerStart = analysis.spanFrom + prefix.length + 3
				dispatchInsert(
					insert,
					innerStart,
					innerStart + inner.length,
					analysis.spanFrom,
					analysis.spanTo
				)
				return
			}
			if (analysis.insideMath) {
				view.focus()
				return
			}
			const inner =
				unwrapped.inner.trim().length > 0
					? unwrapped.inner.trim()
					: "x^2 + 1 = 0"
			const insert = `\n$$\n${inner}\n$$\n`
			dispatchInsert(insert, main.from + 4, main.from + 4 + inner.length)
			return
		}
		case "convert-aligned": {
			const cleanSelected = unwrapped.inner.trim()
			const inner =
				cleanSelected.length > 0
					? cleanSelected
							.split(/\r?\n/)
							.map((line) =>
								line.includes("&=") ? line : line.replace(/=/, "&=")
							)
							.join(" \\\\\n")
					: "y &= x^2 - 2x + 1 \\\\\n  &= (x - 1)^2"
			const core = `\\begin{aligned}\n${inner}\n\\end{aligned}`
			const insert = analysis.insideMath
				? core
				: `${needsLeadingNewline ? "\n" : ""}$$\n${core}\n$$\n`
			dispatchInsert(insert, main.from + insert.length)
			return
		}
		case "convert-cases": {
			const cleanSelected = unwrapped.inner.trim()
			const inner =
				cleanSelected.length > 0
					? cleanSelected.split(/\r?\n/).join(" \\\\\n")
					: "x + y = 5 \\\\\nx - y = 1"
			const core = `\\begin{cases}\n${inner}\n\\end{cases}`
			const insert = analysis.insideMath
				? core
				: `${needsLeadingNewline ? "\n" : ""}$$\n${core}\n$$\n`
			dispatchInsert(insert, main.from + insert.length)
			return
		}
		case "wrap-parens": {
			const inner = selected.length > 0 ? selected : "x"
			dispatchInsert(`(${inner})`, main.from + 1, main.from + 1 + inner.length)
			return
		}
		case "wrap-brackets": {
			const inner = selected.length > 0 ? selected : "x"
			dispatchInsert(`[${inner}]`, main.from + 1, main.from + 1 + inner.length)
			return
		}
		case "wrap-braces": {
			const inner = selected.length > 0 ? selected : "x"
			const insert = analysis.insideMath ? `\\{${inner}\\}` : `{${inner}}`
			const pad = analysis.insideMath ? 2 : 1
			dispatchInsert(insert, main.from + pad, main.from + pad + inner.length)
			return
		}
		case "wrap-trap-alert": {
			const prefix = needsLeadingNewline ? "\n" : ""
			const body = selected.length > 0 ? selected : copy.trapBody
			const insert = `${prefix}::trap-alert{title="${copy.trapTitle}"}\n${body}\n::`
			dispatchInsert(insert, main.from + insert.length)
			return
		}
		case "wrap-spoiler": {
			const prefix = needsLeadingNewline ? "\n" : ""
			const body = selected.length > 0 ? selected : copy.spoilerBody
			const insert = `${prefix}::spoiler{title="${copy.spoilerTitle}"}\n${body}\n::`
			dispatchInsert(insert, main.from + insert.length)
			return
		}
		case "wrap-step-walkthrough": {
			const prefix = needsLeadingNewline ? "\n" : ""
			const body =
				selected.length > 0
					? `::step{number="1" title="${copy.stepOneTitle}"}\n${selected}\n::`
					: copy.stepDefaultBody
			const insert = `${prefix}:::step-walkthrough\n${body}\n:::`
			dispatchInsert(insert, main.from + insert.length)
			return
		}
	}
}

export const handleMatrixAddCol: StateCommand = ({ state, dispatch }) => {
	if (state.readOnly) {
		return false
	}
	const ctx = parseMatrixAtCursor(
		state.doc.toString(),
		state.selection.main.head
	)
	if (ctx === null) {
		return false
	}
	const result = insertMatrixColumnRight(ctx)
	dispatch(
		state.update({
			changes: { from: result.from, to: result.to, insert: result.insert },
			selection: EditorSelection.range(
				result.selectionFrom,
				result.selectionTo
			),
			effects: setMathTabstopEffect.of(null),
			scrollIntoView: true,
			userEvent: "input"
		})
	)
	return true
}

const guardEditableCommand = (command: Command): Command => (view) =>
	view.state.readOnly ? false : command(view)

export function stemMarkdownKeymap(): ReadonlyArray<KeyBinding> {
	return [
		{ key: "Tab", run: jumpNextMathTabstop },
		{ key: "Shift-Tab", run: jumpPrevMathTabstop },
		{ key: "Shift-Enter", run: guardEditableCommand(handleMatrixAddRow) },
		{ key: "Shift-Space", run: guardEditableCommand(handleMatrixAddCol) },
		{ key: "Mod-Backspace", run: guardEditableCommand(handleSmartMathBackspace) },
		{
			key: "Alt-v",
			run: guardEditableCommand(wrapMathSelectionOrInsert("\\sqrt{", "}", "x"))
		},
		{
			key: "Alt-w",
			run: guardEditableCommand(
				wrapMathSelectionOrInsert("\\sum_{i=1}^{n} ", "", "a_i")
			)
		},
		{
			key: "Alt-b",
			run: guardEditableCommand(
				wrapMathSelectionOrInsert("\\int_{a}^{b} ", "\\,dx", "f(x)")
			)
		},
		{ key: "Mod-b", run: guardEditableCommand(toggleWrap("**")) },
		{ key: "Mod-i", run: guardEditableCommand(toggleWrap("*")) },
		{ key: "Mod-m", run: guardEditableCommand(toggleWrap("$")) },
		{ key: "Mod-Shift-m", run: guardEditableCommand(toggleWrap("$$")) },
		{ key: "Mod-l", run: guardEditableCommand(toggleTask) },
		{ key: "Mod-]", run: guardEditableCommand(indentMore) },
		{ key: "Mod-[", run: guardEditableCommand(indentLess) }
	]
}

export type StemToolbarTier = "primary" | "palette"
export type StemToolbarGroup = "math" | "calculus" | "blocks"

export interface StemMarkdownSnippet {
	readonly id: string
	readonly label: string
	readonly title: Readonly<Record<"vi" | "en", string>>
	readonly kind: "inline-math" | "display-math" | "math-atom" | "matrix" | "block"
	readonly toolbarTier: StemToolbarTier
	readonly toolbarGroup: StemToolbarGroup
	readonly template: string
	readonly cursorOffset?: number | undefined
	readonly commandId?: string | undefined
}

export const STEM_MARKDOWN_SNIPPETS: ReadonlyArray<StemMarkdownSnippet> = [
	{
		id: "inline-math",
		label: "$x$",
		title: {
			vi: "Công thức nội dòng (⌘M)",
			en: "Inline formula (⌘M)"
		},
		kind: "inline-math",
		toolbarTier: "primary",
		toolbarGroup: "math",
		template: "$x$",
		cursorOffset: 1
	},
	{
		id: "display-math",
		label: "$$",
		title: {
			vi: "Khối công thức (⇧⌘M)",
			en: "Display math block (⇧⌘M)"
		},
		kind: "display-math",
		toolbarTier: "palette",
		toolbarGroup: "math",
		template: "$$x$$",
		cursorOffset: 2,
		commandId: "display-math"
	},
	{
		id: "frac",
		label: "a/b",
		title: {
			vi: "Chèn phân số (a/b)",
			en: "Insert fraction (a/b)"
		},
		kind: "math-atom",
		toolbarTier: "primary",
		toolbarGroup: "math",
		template: "\\frac{a}{b}",
		cursorOffset: 6,
		commandId: "frac"
	},
	{
		id: "sqrt",
		label: "√x",
		title: {
			vi: "Chèn căn bậc hai (√x)",
			en: "Insert square root (√x)"
		},
		kind: "math-atom",
		toolbarTier: "primary",
		toolbarGroup: "math",
		template: "\\sqrt{x}",
		cursorOffset: 6,
		commandId: "sqrt"
	},
	{
		id: "power",
		label: "x²",
		title: {
			vi: "Chèn lũy thừa (xⁿ)",
			en: "Insert exponent (xⁿ)"
		},
		kind: "math-atom",
		toolbarTier: "primary",
		toolbarGroup: "math",
		template: "x^{2}",
		cursorOffset: 3
	},
	{
		id: "integral",
		label: "∫",
		title: {
			vi: "Chèn tích phân xác định (∫)",
			en: "Insert definite integral (∫)"
		},
		kind: "math-atom",
		toolbarTier: "primary",
		toolbarGroup: "calculus",
		template: "\\int_{a}^{b} f(x)\\,dx",
		commandId: "int"
	},
	{
		id: "derivative",
		label: "d/dx",
		title: {
			vi: "Chèn đạo hàm (dy/dx)",
			en: "Insert derivative (dy/dx)"
		},
		kind: "math-atom",
		toolbarTier: "primary",
		toolbarGroup: "calculus",
		template: "\\frac{dy}{dx}",
		commandId: "diff"
	},
	{
		id: "summation",
		label: "Σ",
		title: {
			vi: "Chèn tổng sigma (Σ)",
			en: "Insert summation (Σ)"
		},
		kind: "math-atom",
		toolbarTier: "palette",
		toolbarGroup: "calculus",
		template: "\\sum_{i=1}^{n} a_i",
		commandId: "sum"
	},
	{
		id: "matrix",
		label: "[ ]",
		title: {
			vi: "Chèn ma trận 2×2",
			en: "Insert 2×2 matrix"
		},
		kind: "matrix",
		toolbarTier: "primary",
		toolbarGroup: "calculus",
		template: "\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}",
		commandId: "matrix"
	},
	{
		id: "chem",
		label: "H₂O",
		title: {
			vi: "Chèn công thức hóa học (H₂O)",
			en: "Insert chemical formula (H₂O)"
		},
		kind: "math-atom",
		toolbarTier: "palette",
		toolbarGroup: "blocks",
		template: "\\mathrm{H_2O}",
		cursorOffset: 8,
		commandId: "chem"
	},
	{
		id: "arrow",
		label: "→",
		title: {
			vi: "Chèn mũi tên phản ứng (→)",
			en: "Insert reaction arrow (→)"
		},
		kind: "math-atom",
		toolbarTier: "palette",
		toolbarGroup: "blocks",
		template: "\\rightarrow",
		cursorOffset: 11,
		commandId: "arrow"
	},
	{
		id: "math-2d",
		label: "math-2d",
		title: {
			vi: "Chèn đồ thị hàm số 2D",
			en: "Insert 2D math graph block"
		},
		kind: "block",
		toolbarTier: "palette",
		toolbarGroup: "blocks",
		template:
			'```math-2d\n{"_tag":"math-2d","functions":[{"id":"f1","expression":"x^2 - 2*x"}]}\n```',
		commandId: "math-2d"
	},
	{
		id: "chem-2d",
		label: "chem-2d",
		title: {
			vi: "Chèn cấu trúc phân tử hóa học",
			en: "Insert 2D chemical structure block"
		},
		kind: "block",
		toolbarTier: "palette",
		toolbarGroup: "blocks",
		template:
			'```chem-2d\n{"_tag":"chem-2d","smiles":"CCO","label":"Ethanol"}\n```',
		commandId: "chem-2d"
	}
]

export const PRIMARY_STEM_MARKDOWN_SNIPPETS: ReadonlyArray<StemMarkdownSnippet> =
	STEM_MARKDOWN_SNIPPETS.filter((snippet) => snippet.toolbarTier === "primary")

function shouldPrependSpaceInMath(
	doc: string,
	pos: number,
	insertText: string
): boolean {
	if (pos <= 0 || insertText.length === 0) {
		return false
	}
	const prevChar = doc[pos - 1]
	const firstInsert = insertText[0]
	if (prevChar === undefined || firstInsert === undefined) {
		return false
	}
	if (firstInsert === "^" || firstInsert === "_" || firstInsert === "/") {
		return false
	}
	if (/[\s${([+\-=,]/.test(prevChar)) {
		return false
	}
	return firstInsert === "\\" || /[A-Za-z]/.test(firstInsert)
}

export function insertStemMathCommand(
	view: EditorView,
	command: StemMathCommand,
	match?: MathCompletionMatch | undefined
): void {
	const { state } = view
	const doc = state.doc.toString()
	const mainRange = state.selection.main
	const selected = state.sliceDoc(mainRange.from, mainRange.to)
	const replaceFrom = match?.replaceFrom ?? mainRange.from
	const replaceTo = match?.replaceTo ?? mainRange.to
	const analysis = analyzeMathSpanAt(doc, replaceFrom)

	if (command.kind === "block") {
		const blockText = parseStemMathTemplate(command.rawTemplate).text

		if (
			(analysis.kind === "inline-math" || analysis.kind === "display-math") &&
			analysis.spanTo !== undefined
		) {
			const insertAt = analysis.spanTo
			const lineAtEnd = state.doc.lineAt(insertAt)
			const needsLead =
				insertAt > lineAtEnd.from && lineAtEnd.text.trim().length > 0
			const blockInsert = `${needsLead ? "\n" : ""}${blockText}\n`
			const changes =
				match !== undefined
					? [
							{ from: replaceFrom, to: replaceTo, insert: "" },
							{ from: insertAt, to: insertAt, insert: blockInsert }
						]
					: [{ from: insertAt, to: insertAt, insert: blockInsert }]
			const deletedLen = match !== undefined ? replaceTo - replaceFrom : 0
			const cursorPos = insertAt - deletedLen + blockInsert.length
			view.dispatch({
				changes,
				selection: EditorSelection.cursor(cursorPos),
				effects: setMathTabstopEffect.of(null),
				scrollIntoView: true,
				userEvent: "input"
			})
			view.focus()
			return
		}

		if (
			analysis.kind === "display-math" &&
			analysis.unclosedDelimiterFrom !== undefined
		) {
			const blockInsert = `\n$$\n${blockText}\n`
			view.dispatch({
				changes: { from: replaceFrom, to: replaceTo, insert: blockInsert },
				selection: EditorSelection.cursor(replaceFrom + blockInsert.length),
				effects: setMathTabstopEffect.of(null),
				scrollIntoView: true,
				userEvent: "input"
			})
			view.focus()
			return
		}

		if (analysis.kind === "unclosed-inline-math") {
			const blockInsert = `$\n${blockText}\n`
			view.dispatch({
				changes: { from: replaceFrom, to: replaceTo, insert: blockInsert },
				selection: EditorSelection.cursor(replaceFrom + blockInsert.length),
				effects: setMathTabstopEffect.of(null),
				scrollIntoView: true,
				userEvent: "input"
			})
			view.focus()
			return
		}

		const line = state.doc.lineAt(replaceFrom)
		const beforeOnLine = doc.slice(line.from, replaceFrom)
		const needsLeadingNewline = beforeOnLine.trim().length > 0
		const insert = `${needsLeadingNewline ? "\n" : ""}${blockText}\n`
		view.dispatch({
			changes: { from: replaceFrom, to: replaceTo, insert },
			selection: EditorSelection.cursor(replaceFrom + insert.length),
			effects: setMathTabstopEffect.of(null),
			scrollIntoView: true,
			userEvent: "input"
		})
		view.focus()
		return
	}

	if (command.kind === "inline-math") {
		if (analysis.insideMath) {
			if (analysis.spanTo !== undefined) {
				const exitAt = Math.min(analysis.spanTo, state.doc.length)
				view.dispatch({
					selection: EditorSelection.cursor(exitAt),
					effects: setMathTabstopEffect.of(null),
					scrollIntoView: true
				})
			}
			view.focus()
			return
		}
		if (selected.length > 0 && match === undefined) {
			const unwrapped = unwrapDelimitedMathSelection(selected)
			const guarded = formatInlineMathWithAdjacencyGuard(
				doc,
				replaceFrom,
				replaceTo,
				unwrapped.inner
			)
			view.dispatch({
				changes: { from: replaceFrom, to: replaceTo, insert: guarded.insert },
				selection: EditorSelection.cursor(replaceFrom + guarded.insert.length),
				effects: setMathTabstopEffect.of(null),
				scrollIntoView: true,
				userEvent: "input"
			})
			view.focus()
			return
		}
		const parsed = parseStemMathTemplate(command.rawTemplate)
		const guarded = formatInlineMathWithAdjacencyGuard(
			doc,
			replaceFrom,
			replaceTo,
			parsed.text
		)
		const baseOffset = guarded.contentOffset
		const slots = parsed.slots.map((s) => ({
			from: baseOffset + s.from,
			to: baseOffset + s.to
		}))
		const firstSlot = slots[0]
		const exitPos = replaceFrom + guarded.insert.length
		view.dispatch({
			changes: { from: replaceFrom, to: replaceTo, insert: guarded.insert },
			selection:
				firstSlot !== undefined
					? EditorSelection.range(firstSlot.from, firstSlot.to)
					: EditorSelection.cursor(baseOffset),
			effects: setMathTabstopEffect.of(
				slots.length > 0 ? { slots, activeIndex: 0, exitPos } : null
			),
			scrollIntoView: true,
			userEvent: "input"
		})
		view.focus()
		return
	}

	let effectiveFrom = replaceFrom
	let effectiveTo = replaceTo
	let effectiveRawTemplate = command.rawTemplate

	if (
		command.wrapBaseToken === true &&
		command.id === "divide" &&
		match?.baseToken !== undefined &&
		match.baseFrom !== undefined
	) {
		effectiveFrom = match.baseFrom
		effectiveRawTemplate = `\\frac{${match.baseToken}}{\${1:b}}`
	}

	const parsed = parseStemMathTemplate(effectiveRawTemplate)
	const isDisplayKind =
		command.kind === "display-math" || command.kind === "matrix"

	if (
		command.kind === "display-math" &&
		analysis.kind === "inline-math" &&
		analysis.spanTo !== undefined
	) {
		const insertAt = analysis.spanTo
		const prefix = "\n$$\n"
		const suffix = "\n$$"
		const fullInsert = `${prefix}${parsed.text}${suffix}`
		const changes =
			match !== undefined
				? [
						{ from: replaceFrom, to: replaceTo, insert: "" },
						{ from: insertAt, to: insertAt, insert: fullInsert }
					]
				: [{ from: insertAt, to: insertAt, insert: fullInsert }]
		const deletedLen = match !== undefined ? replaceTo - replaceFrom : 0
		const contentOffset = insertAt - deletedLen + prefix.length
		const slots = parsed.slots.map((slot) => ({
			from: contentOffset + slot.from,
			to: contentOffset + slot.to
		}))
		const exitPos = insertAt - deletedLen + fullInsert.length
		const firstSlot = slots[0]
		view.dispatch({
			changes,
			selection:
				firstSlot !== undefined
					? EditorSelection.range(firstSlot.from, firstSlot.to)
					: EditorSelection.cursor(contentOffset + parsed.text.length),
			effects: setMathTabstopEffect.of(
				slots.length > 0 ? { slots, activeIndex: 0, exitPos } : null
			),
			scrollIntoView: true,
			userEvent: "input"
		})
		view.focus()
		return
	}

	if (
		command.kind === "display-math" &&
		analysis.kind === "unclosed-inline-math"
	) {
		const prefix = "$\n$$\n"
		const suffix = "\n$$"
		const fullInsert = `${prefix}${parsed.text}${suffix}`
		const contentOffset = replaceFrom + prefix.length
		const slots = parsed.slots.map((slot) => ({
			from: contentOffset + slot.from,
			to: contentOffset + slot.to
		}))
		const exitPos = replaceFrom + fullInsert.length
		const firstSlot = slots[0]
		view.dispatch({
			changes: { from: replaceFrom, to: replaceTo, insert: fullInsert },
			selection:
				firstSlot !== undefined
					? EditorSelection.range(firstSlot.from, firstSlot.to)
					: EditorSelection.cursor(contentOffset + parsed.text.length),
			effects: setMathTabstopEffect.of(
				slots.length > 0 ? { slots, activeIndex: 0, exitPos } : null
			),
			scrollIntoView: true,
			userEvent: "input"
		})
		view.focus()
		return
	}

	if (analysis.insideMath) {
		const existingTabstop = state.field(mathTabstopField, false) ?? null
		const activeSlot = existingTabstop?.slots[existingTabstop.activeIndex]
		const shouldAppendAfterActiveSlot =
			match === undefined &&
			parsed.slots.length === 0 &&
			!mainRange.empty &&
			activeSlot !== undefined &&
			activeSlot.from === mainRange.from &&
			activeSlot.to === mainRange.to &&
			(POSTFIX_OR_INFIX_ZERO_SLOT_IDS.has(command.id) ||
				doc.slice(0, mainRange.from).endsWith("\\mathrm{"))

		if (shouldAppendAfterActiveSlot) {
			const afterClose =
				doc[mainRange.to] === "}" ? mainRange.to + 1 : mainRange.to
			effectiveFrom = afterClose
			effectiveTo = afterClose
		}

		const needsSpace =
			match === undefined &&
			shouldPrependSpaceInMath(doc, effectiveFrom, parsed.text)
		const lead = needsSpace ? " " : ""
		const closingDollar =
			analysis.kind === "unclosed-inline-math" ? "$" : ""
		const fullInsert = `${lead}${parsed.text}${closingDollar}`
		const contentOffset = effectiveFrom + lead.length
		const slots = parsed.slots.map((slot) => ({
			from: contentOffset + slot.from,
			to: contentOffset + slot.to
		}))
		const delta = fullInsert.length - (effectiveTo - effectiveFrom)
		const exitPos =
			analysis.spanTo !== undefined
				? analysis.spanTo + delta
				: effectiveFrom + fullInsert.length
		const firstSlot = slots[0]
		const cursorWithoutSlots = contentOffset + parsed.text.length
		const nextSelection =
			firstSlot !== undefined
				? EditorSelection.range(firstSlot.from, firstSlot.to)
				: EditorSelection.cursor(cursorWithoutSlots)

		// Preserve outer tabstop slots when inserting a 0-slot command (e.g. \infty inside \int).
		if (slots.length > 0) {
			view.dispatch({
				changes: { from: effectiveFrom, to: effectiveTo, insert: fullInsert },
				selection: nextSelection,
				effects: setMathTabstopEffect.of({ slots, activeIndex: 0, exitPos }),
				scrollIntoView: true,
				userEvent: "input"
			})
		} else if (existingTabstop !== null) {
			view.dispatch({
				changes: { from: effectiveFrom, to: effectiveTo, insert: fullInsert },
				selection: nextSelection,
				scrollIntoView: true,
				userEvent: "input"
			})
		} else {
			view.dispatch({
				changes: { from: effectiveFrom, to: effectiveTo, insert: fullInsert },
				selection: nextSelection,
				effects: setMathTabstopEffect.of(null),
				scrollIntoView: true,
				userEvent: "input"
			})
		}
		view.focus()
		return
	}

	if (isDisplayKind) {
		const line = state.doc.lineAt(effectiveFrom)
		const beforeOnLine = doc.slice(line.from, effectiveFrom)
		const needsLeadingNewline = beforeOnLine.trim().length > 0
		const prefix = needsLeadingNewline ? "\n$$\n" : "$$\n"
		const suffix = "\n$$"
		const inner =
			command.kind === "display-math" &&
			selected.length > 0 &&
			match === undefined
				? selected
				: parsed.text
		const fullInsert = `${prefix}${inner}${suffix}`
		const contentOffset = effectiveFrom + prefix.length
		const slots =
			command.kind === "display-math" &&
			selected.length > 0 &&
			match === undefined
				? []
				: parsed.slots.map((slot) => ({
						from: contentOffset + slot.from,
						to: contentOffset + slot.to
					}))
		const exitPos = effectiveFrom + fullInsert.length
		const firstSlot = slots[0]

		view.dispatch({
			changes: { from: effectiveFrom, to: effectiveTo, insert: fullInsert },
			selection:
				firstSlot !== undefined
					? EditorSelection.range(firstSlot.from, firstSlot.to)
					: EditorSelection.range(contentOffset, contentOffset + inner.length),
			effects: setMathTabstopEffect.of(
				slots.length > 0 ? { slots, activeIndex: 0, exitPos } : null
			),
			scrollIntoView: true,
			userEvent: "input"
		})
		view.focus()
		return
	}

	const guarded = formatInlineMathWithAdjacencyGuard(
		doc,
		effectiveFrom,
		effectiveTo,
		parsed.text
	)
	const fullInsert = guarded.insert
	const contentOffset = guarded.contentOffset
	const slots = parsed.slots.map((slot) => ({
		from: contentOffset + slot.from,
		to: contentOffset + slot.to
	}))
	const exitPos = effectiveFrom + fullInsert.length
	const firstSlot = slots[0]

	view.dispatch({
		changes: { from: effectiveFrom, to: effectiveTo, insert: fullInsert },
		selection:
			firstSlot !== undefined
				? EditorSelection.range(firstSlot.from, firstSlot.to)
				: EditorSelection.cursor(contentOffset + parsed.text.length),
		effects: setMathTabstopEffect.of(
			slots.length > 0 ? { slots, activeIndex: 0, exitPos } : null
		),
		scrollIntoView: true,
		userEvent: "input"
	})
	view.focus()
}

function snippetToMathCommand(snippet: StemMarkdownSnippet): StemMathCommand {
	if (snippet.commandId !== undefined) {
		const registered = getStemMathCommandById(snippet.commandId)
		if (registered !== undefined) {
			return registered
		}
	}
	if (snippet.id === "inline-math") {
		return {
			id: "inline-math",
			label: snippet.title,
			category: "algebra",
			triggers: ["math"],
			previewKind: "glyph",
			previewGlyph: "$x$",
			signature: "$x$",
			kind: "inline-math",
			rawTemplate: "${1:x}"
		}
	}
	if (snippet.id === "display-math") {
		return {
			id: "display-math",
			label: snippet.title,
			category: "algebra",
			triggers: ["display"],
			previewKind: "glyph",
			previewGlyph: "$$",
			signature: "$$...$$",
			kind: "display-math",
			rawTemplate: "${1:n = \\frac{m}{M}}"
		}
	}
	if (snippet.id === "power") {
		return {
			id: "power",
			label: snippet.title,
			category: "algebra",
			triggers: ["pow"],
			previewKind: "superscript",
			previewGlyph: "x²",
			signature: "x^{2}",
			kind: "math-atom",
			rawTemplate: "${1:x}^{${2:2}}"
		}
	}
	return {
		id: snippet.id,
		label: snippet.title,
		category: "algebra",
		triggers: [snippet.id],
		previewKind: "glyph",
		previewGlyph: snippet.label,
		signature: snippet.template,
		kind: snippet.kind,
		rawTemplate: snippet.template
	}
}

export function insertStemSnippet(
	view: EditorView,
	snippet: StemMarkdownSnippet
): void {
	insertStemMathCommand(view, snippetToMathCommand(snippet))
}
