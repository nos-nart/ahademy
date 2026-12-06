export const STEM_LATEX_SYMBOL_MAP: ReadonlyArray<readonly [RegExp, string]> = [
	[/(?<!\\)\\\s+/g, " "],
	[/\\%/g, "%"],
	[/\^\\circ/g, "°"],
	[/\^\{\\circ\}/g, "°"],
	[/\\circ(?![A-Za-z])/g, "∘"],
	[/\\top(?![A-Za-z])/g, "⊤"],
	[/\\varnothing(?![A-Za-z])/g, "∅"],
	[/\\emptyset(?![A-Za-z])/g, "∅"],
	[/\\mathbb\{R\}/g, "ℝ"],
	[/\\mathbb\{Z\}/g, "ℤ"],
	[/\\mathbb\{N\}/g, "ℕ"],
	[/\\mathbb\{Q\}/g, "ℚ"],
	[/\\mathbb\{C\}/g, "ℂ"],
	[/\\Gamma(?![A-Za-z])/g, "Γ"],
	[/\\Delta(?![A-Za-z])/g, "Δ"],
	[/\\Theta(?![A-Za-z])/g, "Θ"],
	[/\\Lambda(?![A-Za-z])/g, "Λ"],
	[/\\Pi(?![A-Za-z])/g, "Π"],
	[/\\Sigma(?![A-Za-z])/g, "Σ"],
	[/\\Phi(?![A-Za-z])/g, "Φ"],
	[/\\Psi(?![A-Za-z])/g, "Ψ"],
	[/\\Omega(?![A-Za-z])/g, "Ω"],
	[/\\alpha(?![A-Za-z])/g, "α"],
	[/\\beta(?![A-Za-z])/g, "β"],
	[/\\gamma(?![A-Za-z])/g, "γ"],
	[/\\delta(?![A-Za-z])/g, "δ"],
	[/\\varepsilon(?![A-Za-z])/g, "ε"],
	[/\\epsilon(?![A-Za-z])/g, "ϵ"],
	[/\\zeta(?![A-Za-z])/g, "ζ"],
	[/\\eta(?![A-Za-z])/g, "η"],
	[/\\theta(?![A-Za-z])/g, "θ"],
	[/\\iota(?![A-Za-z])/g, "ι"],
	[/\\kappa(?![A-Za-z])/g, "κ"],
	[/\\lambda(?![A-Za-z])/g, "λ"],
	[/\\mu(?![A-Za-z])/g, "μ"],
	[/\\nu(?![A-Za-z])/g, "ν"],
	[/\\xi(?![A-Za-z])/g, "ξ"],
	[/\\pi(?![A-Za-z])/g, "π"],
	[/\\rho(?![A-Za-z])/g, "ρ"],
	[/\\sigma(?![A-Za-z])/g, "σ"],
	[/\\tau(?![A-Za-z])/g, "τ"],
	[/\\upsilon(?![A-Za-z])/g, "υ"],
	[/\\varphi(?![A-Za-z])/g, "φ"],
	[/\\phi(?![A-Za-z])/g, "φ"],
	[/\\chi(?![A-Za-z])/g, "χ"],
	[/\\psi(?![A-Za-z])/g, "ψ"],
	[/\\omega(?![A-Za-z])/g, "ω"],
	[/\\rightleftharpoons(?![A-Za-z])/g, " ⇌ "],
	[/\\leftrightharpoons(?![A-Za-z])/g, " ⇋ "],
	[/\\approx(?![A-Za-z])/g, " ≈ "],
	[/\\iff(?![A-Za-z])/g, " ⇔ "],
	[/\\Leftrightarrow(?![A-Za-z])/g, " ⇔ "],
	[/\\Rightarrow(?![A-Za-z])/g, " ⇒ "],
	[/\\rightarrow(?![A-Za-z])/g, " → "],
	[/\\to(?![A-Za-z])/g, " → "],
	[/\\leftrightarrow(?![A-Za-z])/g, " ↔ "],
	[/\\longrightarrow(?![A-Za-z])/g, " ⟶ "],
	[/\\longleftrightarrow(?![A-Za-z])/g, " ⟷ "],
	[/\\implies(?![A-Za-z])/g, " ⇒ "],
	[/\\setminus(?![A-Za-z])/g, " \\ "],
	[/\\in(?![A-Za-z])/g, " ∈ "],
	[/\\notin(?![A-Za-z])/g, " ∉ "],
	[/\\subset(?![A-Za-z])/g, " ⊂ "],
	[/\\subseteqq?(?![A-Za-z])/g, " ⊆ "],
	[/\\supset(?![A-Za-z])/g, " ⊃ "],
	[/\\supseteqq?(?![A-Za-z])/g, " ⊇ "],
	[/\\cup(?![A-Za-z])/g, " ∪ "],
	[/\\cap(?![A-Za-z])/g, " ∩ "],
	[/\\(?:land|wedge)(?![A-Za-z])/g, " ∧ "],
	[/\\(?:lor|vee)(?![A-Za-z])/g, " ∨ "],
	[/\\neg(?![A-Za-z])/g, "¬"],
	[/\\forall(?![A-Za-z])/g, "∀"],
	[/\\exists(?![A-Za-z])/g, "∃"],
	[/\\cong(?![A-Za-z])/g, " ≅ "],
	[/\\mid(?![A-Za-z])/g, " | "],
	[/\\cdot(?![A-Za-z])/g, "·"],
	[/\\times(?![A-Za-z])/g, "×"],
	[/\\div(?![A-Za-z])/g, " ÷ "],
	[/\\pm(?![A-Za-z])/g, "±"],
	[/\\mp(?![A-Za-z])/g, "∓"],
	[/\\le(?![A-Za-z])/g, " ≤ "],
	[/\\leq(?![A-Za-z])/g, " ≤ "],
	[/\\ge(?![A-Za-z])/g, " ≥ "],
	[/\\geq(?![A-Za-z])/g, " ≥ "],
	[/\\neq(?![A-Za-z])/g, " ≠ "],
	[/\\ne(?![A-Za-z])/g, " ≠ "],
	[/\\propto(?![A-Za-z])/g, " ∝ "],
	[/\\sim(?![A-Za-z])/g, " ∼ "],
	[/\\equiv(?![A-Za-z])/g, " ≡ "],
	[/\\partial(?![A-Za-z])/g, "∂"],
	[/\\nabla(?![A-Za-z])/g, "∇"],
	[/\\angle(?![A-Za-z])/g, "∠"],
	[/\\perp(?![A-Za-z])/g, " ⊥ "],
	[/\\parallel(?![A-Za-z])/g, " ∥ "],
	[/\\triangle(?![A-Za-z])/g, "△"],
	[/\\infty(?![A-Za-z])/g, "∞"],
	[/\\dots(?![A-Za-z])/g, "…"],
	[/\\ldots(?![A-Za-z])/g, "…"],
	[/\\cdots(?![A-Za-z])/g, "⋯"],
	[/\\vdots(?![A-Za-z])/g, " ⋮ "],
	[/\\ell(?![A-Za-z])/g, "ℓ"],
	[/\\qquad(?![A-Za-z])/g, "\u2003\u2003"],
	[/\\quad(?![A-Za-z])/g, "\u2003"],
	[/\\[,;:!]/g, "\u2009"]
]

export const STEM_BIG_OP_GLYPHS: ReadonlyMap<string, string> = new Map<string, string>([
	["int", "∫"],
	["oint", "∮"],
	["iint", "∬"],
	["iiint", "∭"],
	["sum", "∑"],
	["prod", "∏"],
	["lim", "lim"]
])

export const STEM_UPRIGHT_FUNCTIONS: ReadonlySet<string> = new Set<string>([
	"sin",
	"cos",
	"tan",
	"cot",
	"sec",
	"csc",
	"sinh",
	"cosh",
	"tanh",
	"arcsin",
	"arccos",
	"arctan",
	"arccot",
	"ln",
	"log",
	"lg",
	"exp",
	"det",
	"max",
	"min",
	"sup",
	"inf",
	"limsup",
	"liminf",
	"gcd",
	"lcm",
	"arg",
	"Re",
	"Im",
	"sgn",
	"tr",
	"rank"
])

export type StemMatrixEnv =
	| "pmatrix"
	| "bmatrix"
	| "Bmatrix"
	| "vmatrix"
	| "cases"
	| "orcases"
	| "aligned"
	| "align"
	| "array"
	| "matrix"

export interface ParsedBigOpLimits {
	readonly lower: string | null
	readonly upper: string | null
	readonly nextIndex: number
}

export interface ParsedStemMatrix {
	readonly env: StemMatrixEnv
	readonly rows: ReadonlyArray<ReadonlyArray<string>>
	readonly nextIndex: number
}

export function isStemMatrixEnv(value: string): value is StemMatrixEnv {
	return (
		value === "pmatrix" ||
		value === "bmatrix" ||
		value === "Bmatrix" ||
		value === "vmatrix" ||
		value === "cases" ||
		value === "orcases" ||
		value === "aligned" ||
		value === "align" ||
		value === "array" ||
		value === "matrix"
	)
}

export const STEM_RADICAL_SVG_VIEWBOX = "0 0 12 20"
export const STEM_RADICAL_SVG_PATH = "M 0.7 11.6 L 2.7 10.6 L 5.4 18.6 L 11.4 0.85 L 12 0.85"

export function getMatrixBracketPath(env: StemMatrixEnv, side: "left" | "right"): string | null {
	if (env === "matrix" || env === "aligned" || env === "align" || env === "array") {
		return null
	}
	if (env === "cases" || env === "orcases") {
		return side === "left"
			? env === "orcases"
				? "M7 2 L2 2 L2 38 L7 38"
				: "M7 2 C4 2 4 6 4 12 L4 16 C4 19 2 20 1 20 C2 20 4 21 4 24 L4 28 C4 34 4 38 7 38"
			: null
	}
	if (env === "pmatrix") {
		return side === "left" ? "M6.5 2 C1.5 10 1.5 30 6.5 38" : "M1.5 2 C6.5 10 6.5 30 1.5 38"
	}
	if (env === "bmatrix") {
		return side === "left" ? "M7 2 H2 V38 H7" : "M1 2 H6 V38 H1"
	}
	if (env === "Bmatrix") {
		return side === "left"
			? "M7 2 C4 2 4 6 4 12 L4 16 C4 19 2 20 1 20 C2 20 4 21 4 24 L4 28 C4 34 4 38 7 38"
			: "M1 2 C4 2 4 6 4 12 L4 16 C4 19 6 20 7 20 C6 20 4 21 4 24 L4 28 C4 34 4 38 1 38"
	}
	return "M4 2 V38"
}

export function readBracedGroup(input: string, openBraceIdx: number): readonly [string, number] {
	if (input[openBraceIdx] !== "{") {
		return [input[openBraceIdx] ?? "", openBraceIdx + 1]
	}
	let depth = 0
	for (let i = openBraceIdx; i < input.length; i += 1) {
		const ch = input[i]
		if (ch === "{" && !isEscapedAt(input, i)) {
			depth += 1
		} else if (ch === "}" && !isEscapedAt(input, i)) {
			depth -= 1
			if (depth === 0) {
				return [input.slice(openBraceIdx + 1, i), i + 1]
			}
		}
	}
	return [input.slice(openBraceIdx + 1), input.length]
}

export function readScriptOperand(input: string, idx: number): readonly [string, number] {
	if (input[idx] === "{") {
		return readBracedGroup(input, idx)
	}
	return [input[idx] ?? "", idx + 1]
}

export function readBigOpLimits(input: string, startIdx: number): ParsedBigOpLimits {
	let idx = startIdx
	let lower: string | null = null
	let upper: string | null = null

	for (let pass = 0; pass < 2; pass += 1) {
		let scan = idx
		while (scan < input.length && input[scan] === " ") {
			scan += 1
		}
		const ch = input[scan]
		if (ch === "_" && lower === null && scan + 1 < input.length) {
			const [val, after] = readScriptOperand(input, scan + 1)
			lower = val
			idx = after
		} else if (ch === "^" && upper === null && scan + 1 < input.length) {
			const [val, after] = readScriptOperand(input, scan + 1)
			upper = val
			idx = after
		} else {
			break
		}
	}

	return { lower, upper, nextIndex: idx }
}

function splitMatrixBodyToCells(body: string): ReadonlyArray<ReadonlyArray<string>> {
	const rawRows: Array<string> = []
	let start = 0
	let depth = 0
	let i = 0
	while (i < body.length) {
		const ch = body[i]
		if (ch === "{" && !isEscapedAt(body, i)) {
			depth += 1
		} else if (ch === "}" && !isEscapedAt(body, i)) {
			depth = Math.max(0, depth - 1)
		} else if (depth === 0 && ch === "\\" && body[i + 1] === "\\" && !isEscapedAt(body, i)) {
			rawRows.push(body.slice(start, i))
			i += 2
			start = i
			continue
		}
		i += 1
	}
	rawRows.push(body.slice(start))

	return rawRows.map((row) => {
		const cells: Array<string> = []
		let cellStart = 0
		let cellDepth = 0
		for (let j = 0; j < row.length; j += 1) {
			const ch = row[j]
			if (ch === "{" && !isEscapedAt(row, j)) {
				cellDepth += 1
			} else if (ch === "}" && !isEscapedAt(row, j)) {
				cellDepth = Math.max(0, cellDepth - 1)
			} else if (cellDepth === 0 && ch === "&" && !isEscapedAt(row, j)) {
				cells.push(row.slice(cellStart, j).trim())
				cellStart = j + 1
			}
		}
		cells.push(row.slice(cellStart).trim())
		return cells
	})
}

export function parseMatrixEnvAt(input: string, startIdx: number): ParsedStemMatrix | null {
	const beginMatch = input
		.slice(startIdx)
		.match(
			/^\\begin\{(pmatrix|bmatrix|Bmatrix|vmatrix|cases|orcases|aligned|align\*?|array|matrix)\}/
		)
	if (beginMatch === null) {
		return null
	}
	const rawEnvName = beginMatch[1]
	const normalizedEnv = rawEnvName === "align*" ? "align" : rawEnvName
	if (normalizedEnv === undefined || !isStemMatrixEnv(normalizedEnv)) {
		return null
	}
	let bodyStart = startIdx + beginMatch[0].length
	if (normalizedEnv === "array") {
		while (bodyStart < input.length && input[bodyStart] === " ") {
			bodyStart += 1
		}
		if (input[bodyStart] === "{") {
			const [, afterColSpec] = readBracedGroup(input, bodyStart)
			bodyStart = afterColSpec
		}
	}

	const beginTag = `\\begin{${rawEnvName}}`
	const endTag = `\\end{${rawEnvName}}`
	let depth = 1
	let cursor = bodyStart
	let endIdx = -1
	while (cursor < input.length) {
		const nextBegin = input.indexOf(beginTag, cursor)
		const nextEnd = input.indexOf(endTag, cursor)
		if (nextEnd === -1) {
			break
		}
		if (nextBegin !== -1 && nextBegin < nextEnd) {
			depth += 1
			cursor = nextBegin + beginTag.length
		} else {
			depth -= 1
			if (depth === 0) {
				endIdx = nextEnd
				break
			}
			cursor = nextEnd + endTag.length
		}
	}

	const body = endIdx === -1 ? input.slice(bodyStart) : input.slice(bodyStart, endIdx)
	const nextIndex = endIdx === -1 ? input.length : endIdx + endTag.length
	return {
		env: normalizedEnv,
		rows: splitMatrixBodyToCells(body),
		nextIndex
	}
}

export function normalizeStemLatexCommands(raw: string): string {
	let out = raw
	out = out.replace(/\\left\s*([|()[\]])/g, "$1")
	out = out.replace(/\\right\s*([|()[\]])/g, "$1")
	out = out.replace(/\\left\s*\\([{}])/g, "\\$1")
	out = out.replace(/\\right\s*\\([{}])/g, "\\$1")
	out = out.replace(/\\(?:left|right)\s*\./g, "")
	out = out.replace(/\\vec\s+([A-Za-z0-9])/g, "\\vec{$1}")
	for (const [pattern, replacement] of STEM_LATEX_SYMBOL_MAP) {
		out = out.replace(pattern, replacement)
	}
	out = out.replace(/ {2,}/g, " ")
	return out
}

export type LatexSourceTokenKind = "delim" | "cmd" | "fn" | "var" | "num" | "op"

export interface LatexSourceToken {
	readonly from: number
	readonly to: number
	readonly kind: LatexSourceTokenKind
}

const SOURCE_FN_COMMANDS = new Set<string>([
	"sin",
	"cos",
	"tan",
	"cot",
	"sec",
	"csc",
	"sinh",
	"cosh",
	"tanh",
	"arcsin",
	"arccos",
	"arctan",
	"ln",
	"log",
	"exp",
	"det",
	"max",
	"min",
	"sup",
	"inf",
	"operatorname"
])

const SOURCE_NUM_COMMANDS = new Set<string>(["infty", "pi"])

const SOURCE_VAR_COMMANDS = new Set<string>([
	"alpha",
	"beta",
	"gamma",
	"delta",
	"epsilon",
	"varepsilon",
	"zeta",
	"eta",
	"theta",
	"iota",
	"kappa",
	"lambda",
	"mu",
	"nu",
	"xi",
	"rho",
	"sigma",
	"tau",
	"upsilon",
	"phi",
	"varphi",
	"chi",
	"psi",
	"omega",
	"Gamma",
	"Delta",
	"Theta",
	"Lambda",
	"Pi",
	"Sigma",
	"Phi",
	"Psi",
	"Omega",
	"ell"
])

const SOURCE_OP_COMMANDS = new Set<string>([
	"to",
	"rightarrow",
	"leftarrow",
	"leftrightarrow",
	"rightleftharpoons",
	"leftrightharpoons",
	"Rightarrow",
	"Leftarrow",
	"Leftrightarrow",
	"iff",
	"le",
	"leq",
	"ge",
	"geq",
	"neq",
	"ne",
	"approx",
	"equiv",
	"sim",
	"propto",
	"pm",
	"mp",
	"times",
	"cdot",
	"div",
	"in",
	"notin",
	"subset",
	"subseteq",
	"cup",
	"cap",
	"setminus",
	"mid",
	"forall",
	"exists",
	"partial",
	"nabla",
	"perp",
	"parallel",
	"angle",
	"triangle",
	"top",
	"circ"
])

function isAsciiLetter(ch: string | undefined): boolean {
	if (ch === undefined) {
		return false
	}
	return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z")
}

function isAsciiDigit(ch: string | undefined): boolean {
	if (ch === undefined) {
		return false
	}
	return ch >= "0" && ch <= "9"
}

export function tokenizeLatexSource(source: string): ReadonlyArray<LatexSourceToken> {
	const tokens: Array<LatexSourceToken> = []
	let i = 0
	const len = source.length

	while (i < len) {
		const ch = source[i]
		if (ch === undefined || /\s/.test(ch)) {
			i += 1
			continue
		}

		if (ch === "$") {
			const to = source[i + 1] === "$" ? i + 2 : i + 1
			tokens.push({ from: i, to, kind: "delim" })
			i = to
			continue
		}

		if (ch === "\\") {
			const next = source[i + 1]
			if (next === "\\") {
				tokens.push({ from: i, to: i + 2, kind: "delim" })
				i += 2
				continue
			}
			if (isAsciiLetter(next)) {
				let end = i + 2
				while (end < len && isAsciiLetter(source[end])) {
					end += 1
				}
				const cmdName = source.slice(i + 1, end)
				let kind: LatexSourceTokenKind = "cmd"
				if (SOURCE_FN_COMMANDS.has(cmdName)) {
					kind = "fn"
				} else if (SOURCE_NUM_COMMANDS.has(cmdName)) {
					kind = "num"
				} else if (SOURCE_VAR_COMMANDS.has(cmdName)) {
					kind = "var"
				} else if (SOURCE_OP_COMMANDS.has(cmdName)) {
					kind = "op"
				}
				tokens.push({ from: i, to: end, kind })
				i = end
				continue
			}
			if (next !== undefined) {
				tokens.push({ from: i, to: i + 2, kind: "delim" })
				i += 2
				continue
			}
			tokens.push({ from: i, to: i + 1, kind: "cmd" })
			i += 1
			continue
		}

		if (
			ch === "{" ||
			ch === "}" ||
			ch === "(" ||
			ch === ")" ||
			ch === "[" ||
			ch === "]" ||
			ch === "&" ||
			ch === "," ||
			ch === ";"
		) {
			tokens.push({ from: i, to: i + 1, kind: "delim" })
			i += 1
			continue
		}

		if (isAsciiDigit(ch)) {
			let end = i + 1
			while (end < len && isAsciiDigit(source[end])) {
				end += 1
			}
			if (source[end] === "." && isAsciiDigit(source[end + 1])) {
				end += 2
				while (end < len && isAsciiDigit(source[end])) {
					end += 1
				}
			}
			tokens.push({ from: i, to: end, kind: "num" })
			i = end
			continue
		}

		if (
			ch === "+" ||
			ch === "-" ||
			ch === "=" ||
			ch === "<" ||
			ch === ">" ||
			ch === "^" ||
			ch === "_" ||
			ch === "/" ||
			ch === "*" ||
			ch === "|" ||
			ch === "!" ||
			ch === "'"
		) {
			tokens.push({ from: i, to: i + 1, kind: "op" })
			i += 1
			continue
		}

		if (isAsciiLetter(ch)) {
			let end = i + 1
			while (end < len && isAsciiLetter(source[end])) {
				end += 1
			}
			tokens.push({ from: i, to: end, kind: "var" })
			i = end
			continue
		}

		i += 1
	}

	return tokens
}

export type RenderedMathRunKind = "num" | "var" | "op" | "delim" | "plain"

export interface RenderedMathRunToken {
	readonly text: string
	readonly kind: RenderedMathRunKind
}

export type RenderedMathSpacingRole = "none" | "relation" | "binary" | "punctuation"

export interface StyledPlainMathRunToken extends RenderedMathRunToken {
	readonly spacing: RenderedMathSpacingRole
}

export interface StyledPlainMathRunResult {
	readonly tokens: ReadonlyArray<StyledPlainMathRunToken>
	readonly endsWithOperand: boolean
}

const PLAIN_MATH_RUN_REGEX =
	/(\d+(?:[.,]\d+)?|[∞°∘]+|[()[\]{},|;]|<=|>=|!=|[+\-=<>/*≈⇔⇒→↔⇌⇋⟶⟷∈∉⊂⊆⊃⊇∪∩∀∃∧∨¬·×÷±∓≤≥≠∝∼≡≅∂∇∠⊥∥△…⋯⋮⊤∅'!]|[A-Za-z]+|[α-ωΑ-Ωϵεφℓℝℤℕℚℂ]+)/g

const RENDERED_NUM_START = /^[0-9∞°]/
const RENDERED_DELIM_START = /^[()[\]{},|;]/
const RENDERED_VAR_START = /^[A-Za-zα-ωΑ-Ωϵεφℓℝℤℕℚℂ]/

const MATH_RELATION_OPS = new Set<string>([
	"=",
	"<",
	">",
	"<=",
	">=",
	"!=",
	"≤",
	"≥",
	"≠",
	"≈",
	"≡",
	"≅",
	"∼",
	"∝",
	"∈",
	"∉",
	"⊂",
	"⊆",
	"⊃",
	"⊇",
	"⇔",
	"⇒",
	"→",
	"↔",
	"⇌",
	"⇋",
	"⟶",
	"⟷",
	"⊥",
	"∥",
	"⋮"
])

const MATH_BINARY_OPS = new Set<string>(["×", "·", "÷", "∪", "∩", "∧", "∨"])
const MATH_SIGN_OPS = new Set<string>(["+", "-", "±", "∓"])
const MATH_POSTFIX_OPS = new Set<string>(["'", "!", "*"])
const MATH_CLOSING_DELIMS = new Set<string>([")", "]", "}"])
const MATH_PUNCT_DELIMS = new Set<string>([";", ","])

const isOperandToken = (token: RenderedMathRunToken): boolean => {
	if (token.kind === "num" || token.kind === "var") {
		return true
	}
	if (token.kind === "delim") {
		return MATH_CLOSING_DELIMS.has(token.text)
	}
	if (token.kind === "op") {
		return MATH_POSTFIX_OPS.has(token.text)
	}
	return false
}

const isAsciiSpacePlainToken = (token: RenderedMathRunToken): boolean =>
	token.kind === "plain" && /^[ ]+$/.test(token.text)

export function tokenizePlainMathRun(text: string): ReadonlyArray<RenderedMathRunToken> {
	if (text.length === 0) {
		return []
	}
	const tokens: Array<RenderedMathRunToken> = []
	let lastIdx = 0

	for (const match of text.matchAll(PLAIN_MATH_RUN_REGEX)) {
		const start = match.index ?? 0
		if (start > lastIdx) {
			tokens.push({ text: text.slice(lastIdx, start), kind: "plain" })
		}
		const chunk = match[0] ?? ""
		let kind: RenderedMathRunKind = "op"
		if (RENDERED_NUM_START.test(chunk)) {
			kind = "num"
		} else if (RENDERED_DELIM_START.test(chunk)) {
			kind = "delim"
		} else if (RENDERED_VAR_START.test(chunk)) {
			kind = "var"
		}
		tokens.push({ text: chunk, kind })
		lastIdx = start + chunk.length
	}

	if (lastIdx < text.length) {
		tokens.push({ text: text.slice(lastIdx), kind: "plain" })
	}

	return tokens
}

export function buildStyledPlainMathRunTokens(
	text: string,
	options?: {
		readonly hasPrecedingOperand?: boolean | undefined
		readonly hasFollowingAtom?: boolean | undefined
	}
): StyledPlainMathRunResult {
	const rawTokens = tokenizePlainMathRun(text)
	if (rawTokens.length === 0) {
		return {
			tokens: [],
			endsWithOperand: options?.hasPrecedingOperand ?? false
		}
	}

	const nextNonSpaceExists = new Array<boolean>(rawTokens.length).fill(false)
	let seenFollowing = options?.hasFollowingAtom ?? false
	for (let idx = rawTokens.length - 1; idx >= 0; idx -= 1) {
		const token = rawTokens[idx]
		nextNonSpaceExists[idx] = seenFollowing
		if (token !== undefined && !isAsciiSpacePlainToken(token)) {
			seenFollowing = true
		}
	}

	let prevOperand = options?.hasPrecedingOperand ?? false
	let lastNonSpaceToken: RenderedMathRunToken | undefined
	const classified: Array<StyledPlainMathRunToken> = []

	for (let idx = 0; idx < rawTokens.length; idx += 1) {
		const token = rawTokens[idx]
		if (token === undefined) {
			continue
		}
		if (isAsciiSpacePlainToken(token)) {
			classified.push({ ...token, spacing: "none" })
			continue
		}
		let spacing: RenderedMathSpacingRole = "none"
		if (token.kind === "op") {
			if (MATH_RELATION_OPS.has(token.text)) {
				spacing = "relation"
			} else if (MATH_BINARY_OPS.has(token.text)) {
				spacing = "binary"
			} else if (MATH_SIGN_OPS.has(token.text) && prevOperand) {
				spacing = "binary"
			}
		} else if (
			token.kind === "delim" &&
			MATH_PUNCT_DELIMS.has(token.text) &&
			nextNonSpaceExists[idx] === true
		) {
			spacing = "punctuation"
		}
		classified.push({ ...token, spacing })
		prevOperand = isOperandToken(token)
		lastNonSpaceToken = token
	}

	const deduped: Array<StyledPlainMathRunToken> = []
	for (let idx = 0; idx < classified.length; idx += 1) {
		const token = classified[idx]
		if (token === undefined) {
			continue
		}
		if (isAsciiSpacePlainToken(token)) {
			const prev = deduped[deduped.length - 1]
			const next = classified[idx + 1]
			if (
				(prev !== undefined && prev.spacing !== "none") ||
				(next !== undefined && (next.spacing === "relation" || next.spacing === "binary"))
			) {
				continue
			}
		}
		deduped.push(token)
	}

	return {
		tokens: deduped,
		endsWithOperand:
			lastNonSpaceToken !== undefined
				? isOperandToken(lastNonSpaceToken)
				: (options?.hasPrecedingOperand ?? false)
	}
}

export function formatChemEquationBodyToLatex(expr: string): string {
	return expr
		.replace(/<=>/g, " \\rightleftharpoons ")
		.replace(/<->/g, " \\leftrightarrow ")
		.replace(/->/g, " \\rightarrow ")
		.replace(/<-/g, " \\leftarrow ")
		.replace(/([A-Za-z)\]])(\d+)/g, "$1_{$2}")
}

const CURRENCY_AFTER_DOLLAR_TOKEN = /^\d+(?:[.,]\d+)?(?=$|[\s,.;:!?)}\]/])/
const CURRENCY_NUMERIC_LIST_BETWEEN = /^\d+(?:[.,]\d+)?(?:\s*[,;]\s*\d+(?:[.,]\d+)?)+$/

export function isLikelyCurrencyDollar(
	lineText: string,
	dollarIndexInLine: number,
	remainingDollarsOnLine: number
): boolean {
	if (dollarIndexInLine > 0) {
		const prev = lineText[dollarIndexInLine - 1]
		if (prev !== undefined && !/[\s([{+\-=:,/]/.test(prev)) {
			return false
		}
	}
	const after = lineText.slice(dollarIndexInLine + 1)
	if (!CURRENCY_AFTER_DOLLAR_TOKEN.test(after)) {
		return false
	}
	if (remainingDollarsOnLine === 0) {
		return true
	}
	const nextDollar = after.indexOf("$")
	if (nextDollar === -1) {
		return true
	}
	const between = after.slice(0, nextDollar)
	const trimmedBetween = between.trim()
	if (CURRENCY_NUMERIC_LIST_BETWEEN.test(trimmedBetween)) {
		return false
	}
	if (/^\d+(?:[.,]\d+)?\s*[-–—]\s*$/.test(between)) {
		return true
	}
	return /\s/.test(between) && !/[=+\-*/^_\\<>]/.test(between)
}

export interface InlineMathLineSpan {
	readonly from: number
	readonly to: number
	readonly contentFrom: number
	readonly contentTo: number
}

export function isEscapedAt(text: string, index: number): boolean {
	let slashes = 0
	let scan = index - 1
	while (scan >= 0 && text[scan] === "\\") {
		slashes += 1
		scan -= 1
	}
	return slashes % 2 === 1
}

export function findInlineMathSpansInLine(line: string): ReadonlyArray<InlineMathLineSpan> {
	if (!line.includes("$")) {
		return []
	}
	const rawDollars: Array<number> = []
	let inCodeTicks = 0
	for (let i = 0; i < line.length; i += 1) {
		if (line[i] === "`") {
			let ticks = 1
			while (i + ticks < line.length && line[i + ticks] === "`") {
				ticks += 1
			}
			if (inCodeTicks === 0) {
				inCodeTicks = ticks
			} else if (inCodeTicks === ticks) {
				inCodeTicks = 0
			}
			i += ticks - 1
			continue
		}
		if (inCodeTicks > 0) {
			continue
		}
		if (line[i] !== "$" || isEscapedAt(line, i)) {
			continue
		}
		if (line[i + 1] === "$") {
			i += 1
			continue
		}
		rawDollars.push(i)
	}
	const spans: Array<InlineMathLineSpan> = []
	let openIdx: number | null = null
	for (let idx = 0; idx < rawDollars.length; idx += 1) {
		const pos = rawDollars[idx]
		if (pos === undefined) {
			continue
		}
		if (openIdx === null) {
			const remaining = rawDollars.length - 1 - idx
			if (isLikelyCurrencyDollar(line, pos, remaining)) {
				continue
			}
			openIdx = pos
		} else {
			if (pos > openIdx + 1) {
				spans.push({
					from: openIdx,
					to: pos + 1,
					contentFrom: openIdx + 1,
					contentTo: pos
				})
			}
			openIdx = null
		}
	}
	return spans
}

export function hasRenderableMath(text: string): boolean {
	if (!text.includes("$")) {
		return false
	}
	if (/(?<!\\)\$\$[\s\S]+?(?<!\\)\$\$/.test(text)) {
		return true
	}
	for (const line of text.split("\n")) {
		const spans = findInlineMathSpansInLine(line)
		for (const span of spans) {
			if (line.slice(span.contentFrom, span.contentTo).trim().length > 0) {
				return true
			}
		}
	}
	return false
}

const isTexEnvStart = (trimmed: string): "circuitikz" | "schemestart" | "chemfig" | null => {
	if (/^\\begin\{circuitikz\}/.test(trimmed)) return "circuitikz"
	if (/^\\schemestart\b/.test(trimmed)) return "schemestart"
	if (/^\\(?:chemname|chemfig)\b/.test(trimmed)) return "chemfig"
	return null
}

const stripUnescapedTexComment = (line: string): string => {
	let escaped = false
	for (let i = 0; i < line.length; i += 1) {
		const ch = line[i]
		if (ch === "\\" && !escaped) {
			escaped = true
			continue
		}
		if (ch === "%" && !escaped) {
			return line.slice(0, i)
		}
		escaped = false
	}
	return line
}

const pushPromotedOrRaw = (
	lang: "physics-diagram" | "chem-2d",
	buf: ReadonlyArray<string>,
	out: Array<string>
): void => {
	const hasFenceDelimiter = buf.some((line) => /^\s*(?:`{3,}|~{3,})/.test(line))
	if (hasFenceDelimiter) {
		out.push(...buf)
		return
	}
	out.push(`\`\`\`${lang}`, ...buf, "```")
}

const collectTexEnvironmentBlock = (
	lines: ReadonlyArray<string>,
	startIdx: number,
	endToken: string
): { readonly buf: ReadonlyArray<string>; readonly nextIdx: number } | null => {
	const buf: Array<string> = []
	for (let j = startIdx; j < lines.length; j += 1) {
		const line = lines[j]!
		buf.push(line)
		if (stripUnescapedTexComment(line).includes(endToken)) {
			return { buf, nextIdx: j + 1 }
		}
	}
	return null
}

const collectBalancedChemfigBlock = (
	lines: ReadonlyArray<string>,
	startIdx: number,
	targetIdx: number
): { readonly buf: ReadonlyArray<string>; readonly nextIdx: number } | null => {
	const targetTrimmed = lines[targetIdx]!.trim()
	const requiredGroups = /^\\chemname\b/.test(targetTrimmed) ? 2 : 1
	const buf: Array<string> = lines.slice(startIdx, targetIdx)
	let braceDepth = 0
	let completedGroups = 0
	const maxIdx = Math.min(lines.length, targetIdx + 24)

	for (let j = targetIdx; j < maxIdx; j += 1) {
		const rawLine = lines[j]!
		buf.push(rawLine)
		const scanLine = stripUnescapedTexComment(rawLine)
		let escaped = false
		for (let k = 0; k < scanLine.length; k += 1) {
			const ch = scanLine[k]!
			if (ch === "\\" && !escaped) {
				escaped = true
				continue
			}
			if (!escaped) {
				if (ch === "{") {
					braceDepth += 1
				} else if (ch === "}" && braceDepth > 0) {
					braceDepth -= 1
					if (braceDepth === 0) {
						completedGroups += 1
						if (completedGroups >= requiredGroups) {
							const trailing = scanLine.slice(k + 1).trim()
							if (trailing.length > 0 && !/^[.;,]$/.test(trailing)) {
								return null
							}
							return { buf, nextIdx: j + 1 }
						}
					}
				}
			}
			escaped = false
		}
	}
	return null
}

/**
 * Promotes standalone TeX `\begin{circuitikz}...\end{circuitikz}`, `\schemestart...\schemestop`,
 * and standalone `\chemfig{...}` / `\chemname{...}{...}` blocks outside code fences into
 * renderable `physics-diagram` / `chem-2d` fences.
 */
export function promoteStandaloneTexStemBlocks(markdown: string): string {
	if (
		!markdown.includes("\\begin{circuitikz}") &&
		!markdown.includes("\\chemfig") &&
		!markdown.includes("\\chemname") &&
		!markdown.includes("\\schemestart")
	) {
		return markdown
	}

	const lines = markdown.split(/\r?\n/)
	const out: Array<string> = []
	let activeFence: { readonly char: "`" | "~"; readonly len: number } | null = null
	let i = 0

	while (i < lines.length) {
		const line = lines[i]!
		const trimmed = line.trim()

		const fenceMatch = /^(`{3,}|~{3,})(.*)$/.exec(trimmed)
		if (fenceMatch !== null) {
			const markerRun = fenceMatch[1]!
			const char = markerRun[0] as "`" | "~"
			const rest = (fenceMatch[2] ?? "").trim()
			if (activeFence === null) {
				activeFence = { char, len: markerRun.length }
			} else if (
				activeFence.char === char &&
				markerRun.length >= activeFence.len &&
				rest.length === 0
			) {
				activeFence = null
			}
			out.push(line)
			i += 1
			continue
		}

		if (activeFence !== null) {
			out.push(line)
			i += 1
			continue
		}

		// Optional circuitikz preamble directly preceding \begin{circuitikz}
		if (
			(/^\\usepackage(?:\[[^\]]*\])?\{circuitikz\}/.test(trimmed) ||
				/^\\(?:ctikzset|tikzset)\b/.test(trimmed)) &&
			i + 1 < lines.length
		) {
			let look = i + 1
			while (look < lines.length) {
				const lookTrim = lines[look]!.trim()
				if (
					lookTrim.length === 0 ||
					lookTrim.startsWith("%") ||
					/^\\usepackage(?:\[[^\]]*\])?\{circuitikz\}/.test(lookTrim) ||
					/^\\(?:ctikzset|tikzset)\b/.test(lookTrim)
				) {
					look += 1
					continue
				}
				break
			}
			if (look < lines.length && /^\\begin\{circuitikz\}/.test(lines[look]!.trim())) {
				const collected = collectTexEnvironmentBlock(lines, i, "\\end{circuitikz}")
				if (collected !== null) {
					pushPromotedOrRaw("physics-diagram", collected.buf, out)
					i = collected.nextIdx
					continue
				}
			}
		}

		// Optional chemfig preamble (\definesubmol / \setchemfig) directly preceding \chemfig / \chemname / \schemestart
		if (/^\\(?:definesubmol|setchemfig)\b/.test(trimmed) && i + 1 < lines.length) {
			let look = i + 1
			while (look < lines.length) {
				const lookTrim = lines[look]!.trim()
				if (
					lookTrim.length === 0 ||
					lookTrim.startsWith("%") ||
					/^\\(?:definesubmol|setchemfig)\b/.test(lookTrim)
				) {
					look += 1
					continue
				}
				break
			}
			if (look < lines.length) {
				const nextKind = isTexEnvStart(lines[look]!.trim())
				if (nextKind === "schemestart") {
					const collected = collectTexEnvironmentBlock(lines, i, "\\schemestop")
					if (collected !== null) {
						pushPromotedOrRaw("chem-2d", collected.buf, out)
						i = collected.nextIdx
						continue
					}
				} else if (nextKind === "chemfig") {
					const collected = collectBalancedChemfigBlock(lines, i, look)
					if (collected !== null) {
						pushPromotedOrRaw("chem-2d", collected.buf, out)
						i = collected.nextIdx
						continue
					}
				}
			}
		}

		const kind = isTexEnvStart(trimmed)
		if (kind === "circuitikz") {
			const collected = collectTexEnvironmentBlock(lines, i, "\\end{circuitikz}")
			if (collected !== null) {
				pushPromotedOrRaw("physics-diagram", collected.buf, out)
				i = collected.nextIdx
				continue
			}
		} else if (kind === "schemestart") {
			const collected = collectTexEnvironmentBlock(lines, i, "\\schemestop")
			if (collected !== null) {
				pushPromotedOrRaw("chem-2d", collected.buf, out)
				i = collected.nextIdx
				continue
			}
		} else if (kind === "chemfig") {
			const collected = collectBalancedChemfigBlock(lines, i, i)
			if (collected !== null) {
				pushPromotedOrRaw("chem-2d", collected.buf, out)
				i = collected.nextIdx
				continue
			}
		}

		out.push(line)
		i += 1
	}

	return out.join("\n")
}
