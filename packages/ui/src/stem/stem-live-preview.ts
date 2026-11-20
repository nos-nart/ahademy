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

const LATEX_SYMBOLS: ReadonlyArray<readonly [RegExp, string]> = [
	[/\^\\circ/g, "°"],
	[/\^\{\\circ\}/g, "°"],
	[/\\mathbb\{R\}/g, "ℝ"],
	[/\\mathbb\{Z\}/g, "ℤ"],
	[/\\mathbb\{N\}/g, "ℕ"],
	[/\\mathbb\{Q\}/g, "ℚ"],
	[/\\mathbb\{C\}/g, "ℂ"],
	[/\\Phi\b/g, "Φ"],
	[/\\varphi\b/g, "φ"],
	[/\\phi\b/g, "φ"],
	[/\\Delta\b/g, "Δ"],
	[/\\delta\b/g, "δ"],
	[/\\Omega\b/g, "Ω"],
	[/\\omega\b/g, "ω"],
	[/\\alpha\b/g, "α"],
	[/\\beta\b/g, "β"],
	[/\\gamma\b/g, "γ"],
	[/\\lambda\b/g, "λ"],
	[/\\mu\b/g, "μ"],
	[/\\pi\b/g, "π"],
	[/\\rho\b/g, "ρ"],
	[/\\sigma\b/g, "σ"],
	[/\\tau\b/g, "τ"],
	[/\\theta\b/g, "θ"],
	[/\\varepsilon\b/g, "ε"],
	[/\\epsilon\b/g, "ϵ"],
	[/\\eta\b/g, "η"],
	[/\\approx\b/g, " ≈ "],
	[/\\iff\b/g, " ⇔ "],
	[/\\Leftrightarrow\b/g, " ⇔ "],
	[/\\Rightarrow\b/g, " ⇒ "],
	[/\\rightarrow\b/g, " → "],
	[/\\to\b/g, " → "],
	[/\\leftrightarrow\b/g, " ↔ "],
	[/\\in\b/g, " ∈ "],
	[/\\notin\b/g, " ∉ "],
	[/\\subset\b/g, " ⊂ "],
	[/\\subseteq\b/g, " ⊆ "],
	[/\\cup\b/g, " ∪ "],
	[/\\cap\b/g, " ∩ "],
	[/\\cdot\b/g, "·"],
	[/\\times\b/g, "×"],
	[/\\pm\b/g, "±"],
	[/\\le\b/g, " ≤ "],
	[/\\leq\b/g, " ≤ "],
	[/\\ge\b/g, " ≥ "],
	[/\\geq\b/g, " ≥ "],
	[/\\neq\b/g, " ≠ "],
	[/\\ne\b/g, " ≠ "],
	[/\\infty\b/g, "∞"],
	[/\\ldots\b/g, "…"],
	[/\\dots\b/g, "…"],
	[/\\cdots\b/g, "⋯"]
]

const SUPERSCRIPT_MAP: Record<string, string> = {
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
	"=": "⁼",
	"(": "⁽",
	")": "⁾",
	n: "ⁿ",
	i: "ⁱ"
}

const SUBSCRIPT_MAP: Record<string, string> = {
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
	"-": "₋",
	"=": "₌",
	"(": "₍",
	")": "₎"
}

function readBracedGroup(
	input: string,
	openBraceIdx: number
): readonly [string, number] {
	if (input[openBraceIdx] !== "{") {
		return [input[openBraceIdx] ?? "", openBraceIdx + 1]
	}
	let depth = 0
	for (let i = openBraceIdx; i < input.length; i += 1) {
		const ch = input[i]
		const prev = i > openBraceIdx ? input[i - 1] : ""
		if (ch === "{" && prev !== "\\") {
			depth += 1
		} else if (ch === "}" && prev !== "\\") {
			depth -= 1
			if (depth === 0) {
				return [input.slice(openBraceIdx + 1, i), i + 1]
			}
		}
	}
	return [input.slice(openBraceIdx + 1), input.length]
}

function readScriptOperand(
	input: string,
	idx: number
): readonly [string, number] {
	if (input[idx] === "{") {
		return readBracedGroup(input, idx)
	}
	return [input[idx] ?? "", idx + 1]
}

function normalizeLatexSymbols(raw: string): string {
	let out = raw.trim()
	out = out.replace(/\\left\s*([|()[\]])/g, "$1")
	out = out.replace(/\\right\s*([|()[\]])/g, "$1")
	for (const [pattern, replacement] of LATEX_SYMBOLS) {
		out = out.replace(pattern, replacement)
	}
	return out
}

function toScriptUnicode(
	text: string,
	map: Record<string, string>
): string | null {
	let out = ""
	for (const ch of text) {
		const mapped = map[ch]
		if (mapped === undefined) {
			return null
		}
		out += mapped
	}
	return out
}

export function formatStemMathFormulaToDomText(rawLatex: string): string {
	const cleaned = normalizeLatexSymbols(rawLatex)
	let out = ""
	let i = 0

	while (i < cleaned.length) {
		const rem = cleaned.slice(i)

		const uprightMatch = rem.match(/^\\(?:mathrm|text|mathbf)\s*\{/)
		if (uprightMatch !== null) {
			const braceIdx = i + uprightMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += formatStemMathFormulaToDomText(inner)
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

		const sqrtMatch = rem.match(/^\\sqrt\s*\{/)
		if (sqrtMatch !== null) {
			const braceIdx = i + sqrtMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			out += `√(${formatStemMathFormulaToDomText(inner)})`
			i = after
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

function appendFormattedMathNodes(
	container: HTMLElement,
	rawLatex: string
): void {
	const cleaned = normalizeLatexSymbols(rawLatex)
	let i = 0
	let buffer = ""

	const flushBuffer = () => {
		if (buffer.length > 0) {
			container.appendChild(document.createTextNode(buffer))
			buffer = ""
		}
	}

	while (i < cleaned.length) {
		const rem = cleaned.slice(i)

		const uprightMatch = rem.match(/^\\(?:mathrm|text|mathbf)\s*\{/)
		if (uprightMatch !== null) {
			flushBuffer()
			const braceIdx = i + uprightMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const span = document.createElement("span")
			span.className = "cm-stem-upright"
			appendFormattedMathNodes(span, inner)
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
				appendFormattedMathNodes(numEl, num)
				const denEl = document.createElement("span")
				denEl.className = "cm-stem-frac-den"
				appendFormattedMathNodes(denEl, den)
				fracEl.appendChild(numEl)
				fracEl.appendChild(denEl)
				container.appendChild(fracEl)
				i = afterDen
				continue
			}
		}

		const sqrtMatch = rem.match(/^\\sqrt\s*\{/)
		if (sqrtMatch !== null) {
			flushBuffer()
			const braceIdx = i + sqrtMatch[0].length - 1
			const [inner, after] = readBracedGroup(cleaned, braceIdx)
			const wrap = document.createElement("span")
			wrap.className = "cm-stem-sqrt"
			wrap.appendChild(document.createTextNode("√"))
			const radicand = document.createElement("span")
			radicand.className = "cm-stem-sqrt-radicand"
			appendFormattedMathNodes(radicand, inner)
			wrap.appendChild(radicand)
			container.appendChild(wrap)
			i = after
			continue
		}

		const ch = cleaned[i]
		if (ch === "^" && i + 1 < cleaned.length) {
			flushBuffer()
			const [operand, after] = readScriptOperand(cleaned, i + 1)
			const sup = document.createElement("sup")
			appendFormattedMathNodes(sup, operand)
			container.appendChild(sup)
			i = after
			continue
		}

		if (ch === "_" && i + 1 < cleaned.length) {
			flushBuffer()
			const [operand, after] = readScriptOperand(cleaned, i + 1)
			const sub = document.createElement("sub")
			appendFormattedMathNodes(sub, operand)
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

function maskRangeWithSpaces(input: string, regex: RegExp): string {
	return input.replace(regex, (match) =>
		match.replace(/[^\n]/g, " ")
	)
}

function maskCodeRanges(text: string): string {
	const withoutFences = maskRangeWithSpaces(text, /```[\s\S]*?```/g)
	return maskRangeWithSpaces(withoutFences, /`[^`\n]+`/g)
}

class StemMathWidget extends WidgetType {
	constructor(
		readonly formula: string,
		readonly displayMode: boolean,
		readonly rangeFrom: number
	) {
		super()
	}

	override eq(other: StemMathWidget): boolean {
		return (
			other.formula === this.formula &&
			other.displayMode === this.displayMode &&
			other.rangeFrom === this.rangeFrom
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
		const enterOffset = this.rangeFrom + (this.displayMode ? 2 : 1)
		el.addEventListener("mousedown", (event) => {
			event.preventDefault()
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

// Multi-line $$...$$ replacements must live in a StateField rather than a ViewPlugin
// because CodeMirror forbids line-spanning replace decorations inside ViewPlugins.
function buildDisplayMathDecorations(state: EditorState): DecorationSet {
	const fullText = state.doc.toString()
	const masked = maskCodeRanges(fullText)
	const active = state.field(editorFocusField)
		? activeLines(state)
		: new Set<number>()
	const builder = new RangeSetBuilder<Decoration>()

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
			builder.add(start, end, markClass("cm-stem-math-source"))
			continue
		}
		builder.add(
			start,
			end,
			Decoration.replace({
				widget: new StemMathWidget(rawFormula, true, start),
				block: firstLine !== lastLine
			})
		)
	}

	return builder.finish()
}

const displayMathLivePreviewField = StateField.define<DecorationSet>({
	create(state) {
		return buildDisplayMathDecorations(state)
	},
	update(value, tr) {
		const focusChanged = tr.effects.some((effect) =>
			effect.is(setEditorFocusEffect)
		)
		if (tr.docChanged || tr.selection !== undefined || focusChanged) {
			return buildDisplayMathDecorations(tr.state)
		}
		return value
	},
	provide: (field) => EditorView.decorations.from(field)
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
						deco: lineClass(`cm-h cm-h${level}`)
					})
				}
				if (node.name === "InlineCode") {
					pending.push({
						from: node.from,
						to: node.to,
						deco: markClass("cm-inline-code")
					})
				}
				if (node.name === "FencedCode") {
					let pos = node.from
					while (pos <= node.to) {
						const line = state.doc.lineAt(pos)
						pending.push({
							from: line.from,
							to: line.from,
							deco: lineClass("cm-code-line")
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
						pending.push({ from: node.from, to: node.to, deco: bulletDeco })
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
				pending.push({ from: node.from, to: end, deco: hide })
			}
		})

		const rawSlice = state.sliceDoc(from, to)
		const masked = maskRangeWithSpaces(
			maskCodeRanges(rawSlice),
			/\$\$[\s\S]+?\$\$/g
		)

		for (const match of masked.matchAll(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g)) {
			const start = from + (match.index ?? 0)
			const end = start + match[0].length
			const formula = rawSlice.slice(
				(match.index ?? 0) + 1,
				(match.index ?? 0) + match[0].length - 1
			)
			if (formula.trim().length === 0) {
				continue
			}
			if (active.has(lineOf(start))) {
				pending.push({
					from: start,
					to: end,
					deco: markClass("cm-stem-math-source")
				})
				continue
			}
			pending.push({
				from: start,
				to: end,
				deco: Decoration.replace({
					widget: new StemMathWidget(formula, false, start)
				})
			})
		}

		for (const match of masked.matchAll(/==([^=\n]+)==/g)) {
			const start = from + (match.index ?? 0)
			const end = start + match[0].length
			if (!active.has(lineOf(start))) {
				pending.push({ from: start, to: start + 2, deco: hide })
				pending.push({ from: end - 2, to: end, deco: hide })
			}
			pending.push({ from: start, to: end, deco: markClass("cm-highlight") })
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
					deco: lineClass("cm-task-done")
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
				deco: Decoration.replace({ widget: new CheckboxWidget(checked, box + 1) })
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
					deco: lineClass("cm-quote")
				})
				if (!active.has(line.number)) {
					pending.push({
						from: line.from,
						to: line.from + quote[0].length,
						deco: hide
					})
				}
			}
			pos = line.to + 1
		}
	}

	pending.sort(
		(a, b) =>
			a.from - b.from ||
			(a.to === a.from ? -1 : 0) - (b.to === b.from ? -1 : 0) ||
			a.to - b.to
	)

	const builder = new RangeSetBuilder<Decoration>()
	let lastReplaceEnd = -1
	for (const item of pending) {
		const isReplace =
			(item.deco.spec as { widget?: unknown }).widget !== undefined ||
			item.deco === hide
		if (isReplace && item.from < lastReplaceEnd) {
			continue
		}
		builder.add(item.from, item.to, item.deco)
		if (isReplace) {
			lastReplaceEnd = Math.max(lastReplaceEnd, item.to)
		}
	}
	return builder.finish()
}

const inlineLivePreviewPlugin = ViewPlugin.fromClass(
	class {
		decorations: DecorationSet
		constructor(view: EditorView) {
			this.decorations = buildInlineLivePreviewDecorations(view)
		}
		update(update: ViewUpdate) {
			if (
				update.docChanged ||
				update.viewportChanged ||
				update.selectionSet ||
				update.focusChanged
			) {
				this.decorations = buildInlineLivePreviewDecorations(update.view)
			}
		}
	},
	{ decorations: (plugin) => plugin.decorations }
)

export function stemLivePreview(): Extension {
	return [
		editorFocusField,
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

export function stemMarkdownKeymap(): ReadonlyArray<KeyBinding> {
	return [
		{ key: "Mod-b", run: toggleWrap("**") },
		{ key: "Mod-i", run: toggleWrap("*") },
		{ key: "Mod-m", run: toggleWrap("$") },
		{ key: "Mod-Shift-m", run: toggleWrap("$$") },
		{ key: "Mod-l", run: toggleTask },
		{ key: "Mod-]", run: indentMore },
		{ key: "Mod-[", run: indentLess }
	]
}

export interface StemMarkdownSnippet {
	readonly id: string
	readonly label: string
	readonly title: Readonly<Record<"vi" | "en", string>>
	readonly kind: "inline-math" | "display-math" | "math-atom" | "block"
	readonly template: string
	readonly cursorOffset?: number | undefined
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
		template: "$$x$$",
		cursorOffset: 2
	},
	{
		id: "frac",
		label: "a/b",
		title: {
			vi: "Chèn phân số (a/b)",
			en: "Insert fraction (a/b)"
		},
		kind: "math-atom",
		template: "\\frac{a}{b}",
		cursorOffset: 6
	},
	{
		id: "sqrt",
		label: "√x",
		title: {
			vi: "Chèn căn bậc hai (√x)",
			en: "Insert square root (√x)"
		},
		kind: "math-atom",
		template: "\\sqrt{x}",
		cursorOffset: 6
	},
	{
		id: "power",
		label: "x²",
		title: {
			vi: "Chèn lũy thừa (x²)",
			en: "Insert exponent (x²)"
		},
		kind: "math-atom",
		template: "x^{2}",
		cursorOffset: 3
	},
	{
		id: "chem",
		label: "H₂O",
		title: {
			vi: "Chèn công thức hóa học (H₂O)",
			en: "Insert chemical formula (H₂O)"
		},
		kind: "math-atom",
		template: "\\mathrm{H_2O}",
		cursorOffset: 8
	},
	{
		id: "arrow",
		label: "→",
		title: {
			vi: "Chèn mũi tên phản ứng (→)",
			en: "Insert reaction arrow (→)"
		},
		kind: "math-atom",
		template: "\\rightarrow",
		cursorOffset: 11
	},
	{
		id: "math-2d",
		label: "math-2d",
		title: {
			vi: "Chèn đồ thị hàm số 2D",
			en: "Insert 2D math graph block"
		},
		kind: "block",
		template:
			'```math-2d\n{"_tag":"math-2d","functions":[{"id":"f1","expression":"x^2 - 2*x"}]}\n```'
	},
	{
		id: "chem-2d",
		label: "chem-2d",
		title: {
			vi: "Chèn cấu trúc phân tử hóa học",
			en: "Insert 2D chemical structure block"
		},
		kind: "block",
		template:
			'```chem-2d\n{"_tag":"chem-2d","smiles":"CCO","label":"Ethanol"}\n```'
	}
]

function isCursorInsideMath(state: EditorState, pos: number): boolean {
	const line = state.doc.lineAt(pos)
	const beforeOnLine = line.text.slice(0, pos - line.from)
	let singleDollars = 0
	for (let i = 0; i < beforeOnLine.length; i += 1) {
		if (beforeOnLine[i] === "$" && beforeOnLine[i - 1] !== "\\") {
			if (beforeOnLine[i + 1] === "$") {
				i += 1
				continue
			}
			singleDollars += 1
		}
	}
	if (singleDollars % 2 === 1) {
		return true
	}
	const beforeAll = state.sliceDoc(0, pos)
	const doubleDollars = beforeAll.match(/(?<!\\)\$\$/g)?.length ?? 0
	return doubleDollars % 2 === 1
}

export function insertStemSnippet(
	view: EditorView,
	snippet: StemMarkdownSnippet
): void {
	const { state } = view
	const range = state.selection.main
	const selected = state.sliceDoc(range.from, range.to)

	if (snippet.kind === "inline-math") {
		const text = selected.length > 0 ? `$${selected}$` : snippet.template
		const anchor =
			selected.length > 0 ? range.from + text.length : range.from + 1
		const head = selected.length > 0 ? anchor : range.from + 2
		view.dispatch({
			changes: { from: range.from, to: range.to, insert: text },
			selection: EditorSelection.range(anchor, head),
			scrollIntoView: true,
			userEvent: "input"
		})
		view.focus()
		return
	}

	if (snippet.kind === "display-math") {
		const inner = selected.length > 0 ? selected : "n = \\frac{m}{M}"
		const line = state.doc.lineAt(range.from)
		const needsLeadingNewline =
			range.from > line.from && line.text.trim().length > 0
		const prefix = needsLeadingNewline ? "\n$$\n" : "$$\n"
		const suffix = "\n$$"
		const insert = `${prefix}${inner}${suffix}`
		const innerStart = range.from + prefix.length
		view.dispatch({
			changes: { from: range.from, to: range.to, insert },
			selection: EditorSelection.range(innerStart, innerStart + inner.length),
			scrollIntoView: true,
			userEvent: "input"
		})
		view.focus()
		return
	}

	if (snippet.kind === "math-atom") {
		const insideMath = isCursorInsideMath(state, range.from)
		const insert = insideMath ? snippet.template : `$${snippet.template}$`
		const cursorOffset =
			(insideMath ? 0 : 1) + (snippet.cursorOffset ?? snippet.template.length)
		view.dispatch({
			changes: { from: range.from, to: range.to, insert },
			selection: EditorSelection.cursor(range.from + cursorOffset),
			scrollIntoView: true,
			userEvent: "input"
		})
		view.focus()
		return
	}

	const line = state.doc.lineAt(range.from)
	const needsLeadingNewline =
		range.from > line.from && line.text.trim().length > 0
	const insert = `${needsLeadingNewline ? "\n" : ""}${snippet.template}\n`
	view.dispatch({
		changes: { from: range.from, to: range.to, insert },
		selection: EditorSelection.cursor(range.from + insert.length),
		scrollIntoView: true,
		userEvent: "input"
	})
	view.focus()
}
