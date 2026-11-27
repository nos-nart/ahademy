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
	type StemMathCommand,
	type StemMathTemplateSlot
} from "./stem-math-catalog"
import {
	analyzeMathSpanAt,
	insertMatrixColumnRight,
	insertMatrixRowBelow,
	maskCodeRanges,
	type MatrixTransformResult,
	parseMatrixAtCursor
} from "./stem-math-context"
import {
	getMatrixBracketPath,
	type LatexSourceTokenKind,
	normalizeStemLatexCommands,
	parseMatrixEnvAt,
	readBigOpLimits,
	readBracedGroup,
	readScriptOperand,
	STEM_BIG_OP_GLYPHS,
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

export function formatStemMathFormulaToDomText(rawLatex: string): string {
	const cleaned = normalizeStemLatexCommands(rawLatex.trim())
	let out = ""
	let i = 0

	while (i < cleaned.length) {
		const rem = cleaned.slice(i)

		const envParsed = parseMatrixEnvAt(cleaned, i)
		if (envParsed !== null) {
			const formattedRows = envParsed.rows.map((row) =>
				row.map((cell) => formatStemMathFormulaToDomText(cell))
			)
			if (envParsed.env === "cases") {
				out += `{ ${formattedRows.map((row) => row.join(", ")).join("; ")} }`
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
				const formattedLower = formatStemMathFormulaToDomText(limits.lower)
				out +=
					toScriptUnicode(formattedLower, SUBSCRIPT_MAP) ??
					`_(${formattedLower})`
			}
			if (limits.upper !== null) {
				const formattedUpper = formatStemMathFormulaToDomText(limits.upper)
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
			out += formatStemMathFormulaToDomText(inner)
			i = after
			continue
		}

		const uprightMatch = rem.match(/^\\(?:mathrm|text|mathbf)\s*\{/)
		if (uprightMatch !== null) {
			const braceIdx = i + uprightMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += formatStemMathFormulaToDomText(inner)
			i = after
			continue
		}

		const vecMatch = rem.match(/^\\(?:overrightarrow|vec)\s*\{/)
		if (vecMatch !== null) {
			const braceIdx = i + vecMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += `${formatStemMathFormulaToDomText(inner)}⃗`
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
				out += `(${formatStemMathFormulaToDomText(num)})/(${formatStemMathFormulaToDomText(den)})`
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
				out += `C(${formatStemMathFormulaToDomText(top)}, ${formatStemMathFormulaToDomText(bot)})`
				i = afterBot
				continue
			}
		}

		const nthSqrtMatch = rem.match(/^\\sqrt\s*\[([^\]]*)\]\s*\{/)
		if (nthSqrtMatch !== null) {
			const indexStr = formatStemMathFormulaToDomText(nthSqrtMatch[1] ?? "")
			const braceIdx = i + nthSqrtMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const supIndex =
				toScriptUnicode(indexStr, SUPERSCRIPT_MAP) ?? `^(${indexStr})`
			out += `${supIndex}√(${formatStemMathFormulaToDomText(inner)})`
			i = after
			continue
		}

		const sqrtMatch = rem.match(/^\\sqrt\s*\{/)
		if (sqrtMatch !== null) {
			const braceIdx = i + sqrtMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += `√(${formatStemMathFormulaToDomText(inner)})`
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
		if (ch === "^" && i + 1 < cleaned.length) {
			const [operand, after] = readScriptOperand(cleaned, i + 1)
			const formatted = formatStemMathFormulaToDomText(operand)
			out += toScriptUnicode(formatted, SUPERSCRIPT_MAP) ?? `^(${formatted})`
			i = after
			continue
		}

		if (ch === "_" && i + 1 < cleaned.length) {
			const [operand, after] = readScriptOperand(cleaned, i + 1)
			const formatted = formatStemMathFormulaToDomText(operand)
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
	inUprightText = false
): void {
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
				envParsed.env === "cases"
					? "cm-stem-matrix-grid cm-stem-matrix-grid-cases"
					: "cm-stem-matrix-grid"
			grid.style.gridTemplateColumns = `repeat(${colCount}, minmax(0, auto))`

			for (const row of envParsed.rows) {
				for (let c = 0; c < colCount; c += 1) {
					const cellEl = document.createElement("span")
					cellEl.className = "cm-stem-matrix-cell"
					appendFormattedMathNodes(cellEl, row[c] ?? "", inUprightText)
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
				appendFormattedMathNodes(upperEl, limits.upper, false)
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
				appendFormattedMathNodes(lowerEl, limits.lower, false)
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
			appendFormattedMathNodes(span, inner, true)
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
			appendFormattedMathNodes(span, inner, true)
			container.appendChild(span)
			i = after
			continue
		}

		const vecMatch = rem.match(/^\\(?:overrightarrow|vec)\s*\{/)
		if (vecMatch !== null) {
			flushBuffer()
			const braceIdx = i + vecMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const span = document.createElement("span")
			span.dataset.mathVec = inner
			appendFormattedMathNodes(span, inner, inUprightText)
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
				appendFormattedMathNodes(numEl, num, inUprightText)
				const denEl = document.createElement("span")
				denEl.className = "cm-stem-frac-den"
				appendFormattedMathNodes(denEl, den, inUprightText)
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
				appendFormattedMathNodes(topEl, top, inUprightText)
				const botEl = document.createElement("span")
				appendFormattedMathNodes(botEl, bot, inUprightText)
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
			appendFormattedMathNodes(indexEl, indexStr, inUprightText)
			wrap.appendChild(indexEl)
			const radicalEl = document.createElement("span")
			radicalEl.className = "cm-math-cmd"
			radicalEl.textContent = "√"
			wrap.appendChild(radicalEl)
			const radicand = document.createElement("span")
			radicand.className = "cm-stem-sqrt-radicand"
			appendFormattedMathNodes(radicand, inner, inUprightText)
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
			const radicalEl = document.createElement("span")
			radicalEl.className = "cm-math-cmd"
			radicalEl.textContent = "√"
			wrap.appendChild(radicalEl)
			const radicand = document.createElement("span")
			radicand.className = "cm-stem-sqrt-radicand"
			appendFormattedMathNodes(radicand, inner, inUprightText)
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
		if (ch === "^" && i + 1 < cleaned.length) {
			flushBuffer()
			const [operand, after] = readScriptOperand(cleaned, i + 1)
			const sup = document.createElement("sup")
			appendFormattedMathNodes(sup, operand, inUprightText)
			container.appendChild(sup)
			i = after
			continue
		}

		if (ch === "_" && i + 1 < cleaned.length) {
			flushBuffer()
			const [operand, after] = readScriptOperand(cleaned, i + 1)
			const sub = document.createElement("sub")
			appendFormattedMathNodes(sub, operand, inUprightText)
			container.appendChild(sub)
			i = after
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
		readonly at: number
	) {
		super()
	}

	override eq(other: CheckboxWidget): boolean {
		return other.checked === this.checked && other.at === this.at
	}

	override toDOM(view: EditorView): HTMLElement {
		const box = document.createElement("input")
		box.type = "checkbox"
		box.className = "cm-task"
		box.checked = this.checked
		box.addEventListener("mousedown", (event) => {
			event.preventDefault()
			view.dispatch({
				changes: {
					from: this.at,
					to: this.at + 1,
					insert: this.checked ? " " : "x"
				}
			})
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
	target.push({
		from: docStart,
		to: docStart + rawSpan.length,
		deco: mathSourceBaseMark,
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
	const fullText = state.doc.toString()
	if (!fullText.includes("$$")) {
		return {
			decorations: Decoration.none,
			activeKey,
			hasDisplayMath: false
		}
	}
	const masked = maskCodeRanges(fullText)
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

	// Mask code fences and $$...$$ across the full document so scrolled viewports never invert fences.
	const fullText = state.doc.toString()
	const fullMasked = maskRangeWithSpaces(
		maskCodeRanges(fullText),
		/\$\$[\s\S]+?\$\$/g
	)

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

		const rawSlice = fullText.slice(from, to)
		const masked = fullMasked.slice(from, to)

		for (const match of masked.matchAll(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g)) {
			const relStart = match.index ?? 0
			const start = from + relStart
			const end = start + match[0].length
			const formula = rawSlice.slice(
				relStart + 1,
				relStart + match[0].length - 1
			)
			if (formula.trim().length === 0) {
				continue
			}
			if (active.has(lineOf(start))) {
				pushActiveMathSourceDecorations(
					pending,
					rawSlice.slice(relStart, relStart + match[0].length),
					start
				)
				continue
			}
			pending.push({
				from: start,
				to: end,
				deco: Decoration.replace({
					widget: new StemMathWidget(formula, false)
				}),
				isReplace: true
			})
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
				deco: Decoration.replace({ widget: new CheckboxWidget(checked, box + 1) }),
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
	const ctx = parseMatrixAtCursor(
		state.doc.toString(),
		state.selection.main.head
	)
	if (ctx === null) {
		return false
	}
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

export const handleMatrixAddCol: StateCommand = ({ state, dispatch }) => {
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

export function stemMarkdownKeymap(): ReadonlyArray<KeyBinding> {
	return [
		{ key: "Tab", run: jumpNextMathTabstop },
		{ key: "Shift-Tab", run: jumpPrevMathTabstop },
		{ key: "Shift-Enter", run: handleMatrixAddRow },
		{ key: "Shift-Space", run: handleMatrixAddCol },
		{ key: "Mod-b", run: toggleWrap("**") },
		{ key: "Mod-i", run: toggleWrap("*") },
		{ key: "Mod-m", run: toggleWrap("$") },
		{ key: "Mod-Shift-m", run: toggleWrap("$$") },
		{ key: "Mod-l", run: toggleTask },
		{ key: "Mod-]", run: indentMore },
		{ key: "Mod-[", run: indentLess }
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
			const wrapped = `$${selected}$`
			view.dispatch({
				changes: { from: replaceFrom, to: replaceTo, insert: wrapped },
				selection: EditorSelection.cursor(replaceFrom + wrapped.length),
				effects: setMathTabstopEffect.of(null),
				scrollIntoView: true,
				userEvent: "input"
			})
			view.focus()
			return
		}
		const parsed = parseStemMathTemplate(command.rawTemplate)
		const wrapped = `$${parsed.text}$`
		const baseOffset = replaceFrom + 1
		const slots = parsed.slots.map((s) => ({
			from: baseOffset + s.from,
			to: baseOffset + s.to
		}))
		const firstSlot = slots[0]
		const exitPos = replaceFrom + wrapped.length
		view.dispatch({
			changes: { from: replaceFrom, to: replaceTo, insert: wrapped },
			selection:
				firstSlot !== undefined
					? EditorSelection.range(firstSlot.from, firstSlot.to)
					: EditorSelection.cursor(replaceFrom + 1),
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

	const fullInsert = `$${parsed.text}$`
	const contentOffset = effectiveFrom + 1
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
