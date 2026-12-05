import { scoreEditorSearchCandidate } from "../lib/editor-search"

export type StemLocale = "vi" | "en"

export type StemMathCategory =
	| "calculus"
	| "algebra"
	| "trigonometry"
	| "linear_algebra"
	| "chemistry"
	| "symbols"
	| "visual_blocks"
	| "lesson_blocks"

export type StemMathCommandKind = "inline-math" | "display-math" | "math-atom" | "matrix" | "block"

export type StemMathOperatorTrigger = "/" | "^" | "_"

export type MathCompletionTriggerKind =
	| "backslash"
	| "keyword"
	| "prose-keyword"
	| "operator"
	| "slash-block"
	| "mention"

export interface MathCompletionMatch {
	readonly kind: MathCompletionTriggerKind
	readonly query: string
	readonly replaceFrom: number
	readonly replaceTo: number
	readonly insideMath: boolean
	readonly operator?: StemMathOperatorTrigger | undefined
	readonly baseToken?: string | undefined
	readonly baseFrom?: number | undefined
}

export interface StemMathTemplateSlot {
	readonly from: number
	readonly to: number
}

export interface ParsedStemMathTemplate {
	readonly text: string
	readonly slots: ReadonlyArray<StemMathTemplateSlot>
}

export type StemMathPreviewKind =
	| "fraction-over"
	| "superscript"
	| "subscript"
	| "big-op-limits"
	| "big-op-simple"
	| "sqrt"
	| "nthroot"
	| "matrix-2x2"
	| "bmatrix-2x2"
	| "vec-row"
	| "vec-col"
	| "cases"
	| "binomial"
	| "vec"
	| "abs"
	| "fn-arg"
	| "glyph"

export interface StemMathCommand {
	readonly id: string
	readonly label: Readonly<Record<StemLocale, string>>
	readonly category: StemMathCategory
	readonly triggers: ReadonlyArray<string>
	readonly keywords?: ReadonlyArray<string> | undefined
	readonly bareProseTriggers?: ReadonlyArray<string> | undefined
	readonly operatorTrigger?: StemMathOperatorTrigger | undefined
	readonly previewKind: StemMathPreviewKind
	readonly previewGlyph: string
	readonly signature: string
	readonly kind: StemMathCommandKind
	readonly rawTemplate: string
	readonly wrapBaseToken?: boolean | undefined
	readonly excludeFromPalette?: boolean | undefined
	readonly slashBlockOnly?: boolean | undefined
}

export const STEM_MATH_CATEGORY_ORDER: ReadonlyArray<StemMathCategory> = [
	"algebra",
	"calculus",
	"trigonometry",
	"linear_algebra",
	"chemistry",
	"symbols",
	"visual_blocks",
	"lesson_blocks"
]

export const STEM_MATH_CATEGORY_LABELS = {
	vi: {
		calculus: "Giải tích",
		algebra: "Đại số",
		trigonometry: "Lượng giác",
		linear_algebra: "Ma trận",
		chemistry: "Hóa học",
		symbols: "Ký hiệu",
		visual_blocks: "Đồ thị",
		lesson_blocks: "Khối bài học"
	},
	en: {
		calculus: "Calculus",
		algebra: "Algebra",
		trigonometry: "Trigonometry",
		linear_algebra: "Linear Algebra",
		chemistry: "Chemistry",
		symbols: "Symbols",
		visual_blocks: "Visual Blocks",
		lesson_blocks: "Lesson Blocks"
	}
} as const satisfies Record<StemLocale, Record<StemMathCategory, string>>

export const STEM_MATH_CATEGORY_ACCENT = {
	calculus: "bg-math-command",
	algebra: "bg-math-num",
	trigonometry: "bg-math-fn",
	linear_algebra: "bg-math-var",
	chemistry: "bg-success",
	symbols: "bg-math-delim",
	visual_blocks: "bg-accent-ink",
	lesson_blocks: "bg-primary"
} as const satisfies Record<StemMathCategory, string>

export const BARE_PROSE_EXCLUDED_WORDS: ReadonlySet<string> = new Set<string>([
	"sinh",
	"to",
	"tr",
	"in",
	"mat",
	"cho",
	"con",
	"tra",
	"the"
])

interface IndexedSlot {
	readonly index: number
	readonly order: number
	readonly from: number
	readonly to: number
}

export function parseStemMathTemplate(rawTemplate: string): ParsedStemMathTemplate {
	let text = ""
	const indexedSlots: Array<IndexedSlot> = []
	let i = 0
	let appearanceOrder = 0

	while (i < rawTemplate.length) {
		if (rawTemplate[i] === "$" && rawTemplate[i + 1] === "{") {
			let digitEnd = i + 2
			while (digitEnd < rawTemplate.length) {
				const digitCh = rawTemplate[digitEnd]
				if (digitCh === undefined || digitCh < "0" || digitCh > "9") {
					break
				}
				digitEnd += 1
			}
			if (digitEnd > i + 2 && rawTemplate[digitEnd] === ":") {
				const slotIndex = Number.parseInt(rawTemplate.slice(i + 2, digitEnd), 10)
				let depth = 1
				let scan = digitEnd + 1
				while (scan < rawTemplate.length && depth > 0) {
					const ch = rawTemplate[scan]
					const prev = scan > digitEnd + 1 ? rawTemplate[scan - 1] : ""
					if (ch === "{" && prev !== "\\") {
						depth += 1
					} else if (ch === "}" && prev !== "\\") {
						depth -= 1
						if (depth === 0) {
							break
						}
					}
					scan += 1
				}
				if (depth === 0) {
					const placeholder = rawTemplate.slice(digitEnd + 1, scan)
					const from = text.length
					text += placeholder
					const to = text.length
					indexedSlots.push({
						index: slotIndex,
						order: appearanceOrder,
						from,
						to
					})
					appearanceOrder += 1
					i = scan + 1
					continue
				}
			}
		}

		if (
			rawTemplate[i] === "$" &&
			rawTemplate[i + 1] === "0" &&
			(rawTemplate[i + 2] === undefined || !/[0-9.]/.test(rawTemplate[i + 2] ?? ""))
		) {
			const pos = text.length
			indexedSlots.push({
				index: Number.MAX_SAFE_INTEGER,
				order: appearanceOrder,
				from: pos,
				to: pos
			})
			appearanceOrder += 1
			i += 2
			continue
		}

		text += rawTemplate[i] ?? ""
		i += 1
	}

	indexedSlots.sort((a, b) => a.index - b.index || a.order - b.order)
	const slots: Array<StemMathTemplateSlot> = indexedSlots.map((slot) => ({
		from: slot.from,
		to: slot.to
	}))

	return { text, slots }
}

export const STEM_MATH_COMMANDS: ReadonlyArray<StemMathCommand> = [
	{
		id: "display-math",
		label: { vi: "Khối công thức (⇧⌘M)", en: "Display Math Block (⇧⌘M)" },
		category: "algebra",
		triggers: ["display", "display-math", "equation", "blockmath"],
		previewKind: "glyph",
		previewGlyph: "$$",
		signature: "$$...$$",
		kind: "display-math",
		rawTemplate: "${1:n = \\frac{m}{M}}",
		excludeFromPalette: true
	},
	{
		id: "divide",
		label: { vi: "Chia", en: "Divide" },
		category: "algebra",
		triggers: ["divide", "div"],
		operatorTrigger: "/",
		previewKind: "fraction-over",
		previewGlyph: "a/b",
		signature: "\\frac{a}{b}",
		kind: "math-atom",
		rawTemplate: "\\frac{${1:a}}{${2:b}}",
		wrapBaseToken: true,
		excludeFromPalette: true
	},
	{
		id: "frac",
		label: { vi: "Phân số", en: "Fraction" },
		category: "algebra",
		triggers: ["frac", "fraction", "dfrac"],
		bareProseTriggers: ["frac", "fraction"],
		operatorTrigger: "/",
		previewKind: "fraction-over",
		previewGlyph: "a/b",
		signature: "\\frac{a}{b}",
		kind: "math-atom",
		rawTemplate: "\\frac{${1:a}}{${2:b}}"
	},
	{
		id: "slash",
		label: { vi: "Gạch chia", en: "Divide By" },
		category: "algebra",
		triggers: ["slash"],
		operatorTrigger: "/",
		previewKind: "glyph",
		previewGlyph: "/",
		signature: "/",
		kind: "math-atom",
		rawTemplate: "/",
		excludeFromPalette: true
	},
	{
		id: "div-symbol",
		label: { vi: "Phép chia", en: "Division" },
		category: "algebra",
		triggers: ["division", "obelus"],
		operatorTrigger: "/",
		previewKind: "glyph",
		previewGlyph: "÷",
		signature: "\\div",
		kind: "math-atom",
		rawTemplate: "\\div"
	},

	{
		id: "exponent",
		label: { vi: "Lũy thừa", en: "Exponent" },
		category: "algebra",
		triggers: ["pow", "power", "exponent", "sup"],
		operatorTrigger: "^",
		previewKind: "superscript",
		previewGlyph: "xⁿ",
		signature: "^{n}",
		kind: "math-atom",
		rawTemplate: "^{${1:n}}"
	},
	{
		id: "square",
		label: { vi: "Bình phương", en: "Square" },
		category: "algebra",
		triggers: ["square", "sq"],
		operatorTrigger: "^",
		previewKind: "superscript",
		previewGlyph: "2",
		signature: "^{2}",
		kind: "math-atom",
		rawTemplate: "^{2}"
	},
	{
		id: "cube",
		label: { vi: "Lập phương", en: "Cube" },
		category: "algebra",
		triggers: ["cube"],
		operatorTrigger: "^",
		previewKind: "superscript",
		previewGlyph: "3",
		signature: "^{3}",
		kind: "math-atom",
		rawTemplate: "^{3}"
	},
	{
		id: "power-half",
		label: { vi: "Mũ 1/2", en: "Power of 1/2" },
		category: "algebra",
		triggers: ["halfpow"],
		operatorTrigger: "^",
		previewKind: "superscript",
		previewGlyph: "½",
		signature: "^{\\frac{1}{2}}",
		kind: "math-atom",
		rawTemplate: "^{\\frac{1}{2}}"
	},
	{
		id: "power-third",
		label: { vi: "Mũ 1/3", en: "Power of 1/3" },
		category: "algebra",
		triggers: ["thirdpow"],
		operatorTrigger: "^",
		previewKind: "superscript",
		previewGlyph: "⅓",
		signature: "^{\\frac{1}{3}}",
		kind: "math-atom",
		rawTemplate: "^{\\frac{1}{3}}"
	},
	{
		id: "inverse",
		label: { vi: "Nghịch đảo", en: "Inverse" },
		category: "algebra",
		triggers: ["inv", "inverse"],
		operatorTrigger: "^",
		previewKind: "superscript",
		previewGlyph: "-1",
		signature: "^{-1}",
		kind: "math-atom",
		rawTemplate: "^{-1}"
	},
	{
		id: "transpose",
		label: { vi: "Chuyển vị", en: "Transpose" },
		category: "linear_algebra",
		triggers: ["transpose", "transp"],
		operatorTrigger: "^",
		previewKind: "superscript",
		previewGlyph: "⊤",
		signature: "^{\\top}",
		kind: "math-atom",
		rawTemplate: "^{\\top}"
	},

	{
		id: "subscript",
		label: { vi: "Chỉ số dưới", en: "Subscript" },
		category: "algebra",
		triggers: ["sub", "subscript"],
		operatorTrigger: "_",
		previewKind: "subscript",
		previewGlyph: "xᵢ",
		signature: "_{i}",
		kind: "math-atom",
		rawTemplate: "_{${1:i}}"
	},

	{
		id: "int",
		label: { vi: "Tích phân", en: "Definite Integral" },
		category: "calculus",
		triggers: ["int", "integral", "defint"],
		bareProseTriggers: ["int", "integral"],
		previewKind: "big-op-limits",
		previewGlyph: "∫",
		signature: "\\int_a^b f(x)\\,dx",
		kind: "math-atom",
		rawTemplate: "\\int_{${1:a}}^{${2:b}} ${3:f(x)}\\,d${4:x}"
	},
	{
		id: "indef-int",
		label: { vi: "Nguyên hàm", en: "Indefinite Integral" },
		category: "calculus",
		triggers: ["indef", "antiderivative", "int", "integral"],
		bareProseTriggers: ["int", "indef", "integral"],
		previewKind: "big-op-simple",
		previewGlyph: "∫",
		signature: "\\int f(x)\\,dx",
		kind: "math-atom",
		rawTemplate: "\\int ${1:f(x)}\\,d${2:x}"
	},
	{
		id: "oint",
		label: { vi: "Tích phân kín", en: "Contour Integral" },
		category: "calculus",
		triggers: ["oint", "contour", "integral"],
		bareProseTriggers: ["oint", "contour"],
		previewKind: "big-op-limits",
		previewGlyph: "∮",
		signature: "\\oint_C f(z)\\,dz",
		kind: "math-atom",
		rawTemplate: "\\oint_{${1:C}} ${2:f(z)}\\,d${3:z}"
	},
	{
		id: "diff",
		label: { vi: "Đạo hàm", en: "Derivative" },
		category: "calculus",
		triggers: ["diff", "deriv", "derivative", "dydx"],
		bareProseTriggers: ["diff", "deriv", "dydx"],
		previewKind: "fraction-over",
		previewGlyph: "dy/dx",
		signature: "\\frac{dy}{dx}",
		kind: "math-atom",
		rawTemplate: "\\frac{d${1:y}}{d${2:x}}"
	},
	{
		id: "ddx",
		label: { vi: "Toán tử đạo hàm", en: "Derivative Operator" },
		category: "calculus",
		triggers: ["ddx", "diff", "deriv"],
		bareProseTriggers: ["ddx"],
		previewKind: "fraction-over",
		previewGlyph: "d/dx",
		signature: "\\frac{d}{dx}(f(x))",
		kind: "math-atom",
		rawTemplate: "\\frac{d}{d${1:x}}\\left(${2:f(x)}\\right)"
	},
	{
		id: "partial",
		label: { vi: "Đạo hàm riêng", en: "Partial Derivative" },
		category: "calculus",
		triggers: ["partial", "pdiff", "diff"],
		bareProseTriggers: ["partial"],
		previewKind: "fraction-over",
		previewGlyph: "∂f/∂x",
		signature: "\\frac{\\partial f}{\\partial x}",
		kind: "math-atom",
		rawTemplate: "\\frac{\\partial ${1:f}}{\\partial ${2:x}}"
	},
	{
		id: "prime",
		label: { vi: "Đạo hàm f'(x)", en: "Prime Derivative" },
		category: "calculus",
		triggers: ["prime", "fprime"],
		bareProseTriggers: ["fprime"],
		previewKind: "glyph",
		previewGlyph: "f'(x)",
		signature: "f'(x)",
		kind: "math-atom",
		rawTemplate: "${1:f}'(${2:x})"
	},
	{
		id: "lim",
		label: { vi: "Giới hạn", en: "Limit" },
		category: "calculus",
		triggers: ["lim", "limit"],
		bareProseTriggers: ["lim", "limit"],
		previewKind: "big-op-limits",
		previewGlyph: "lim",
		signature: "\\lim_{x \\to 0} f(x)",
		kind: "math-atom",
		rawTemplate: "\\lim_{${1:x} \\to ${2:0}} ${3:f(x)}"
	},
	{
		id: "sum",
		label: { vi: "Tổng sigma", en: "Summation" },
		category: "calculus",
		triggers: ["sum", "sigma", "summation"],
		bareProseTriggers: ["sum", "sigma", "summation"],
		previewKind: "big-op-limits",
		previewGlyph: "∑",
		signature: "\\sum_{i=1}^n a_i",
		kind: "math-atom",
		rawTemplate: "\\sum_{${1:i=1}}^{${2:n}} ${3:a_i}"
	},
	{
		id: "prod",
		label: { vi: "Tích pi", en: "Product" },
		category: "calculus",
		triggers: ["prod", "product"],
		bareProseTriggers: ["prod", "product"],
		previewKind: "big-op-limits",
		previewGlyph: "∏",
		signature: "\\prod_{i=1}^n a_i",
		kind: "math-atom",
		rawTemplate: "\\prod_{${1:i=1}}^{${2:n}} ${3:a_i}"
	},

	{
		id: "sqrt",
		label: { vi: "Căn bậc hai", en: "Square Root" },
		category: "algebra",
		triggers: ["sqrt", "root"],
		bareProseTriggers: ["sqrt", "root"],
		previewKind: "sqrt",
		previewGlyph: "√x",
		signature: "\\sqrt{x}",
		kind: "math-atom",
		rawTemplate: "\\sqrt{${1:x}}"
	},
	{
		id: "nthroot",
		label: { vi: "Căn bậc n", en: "Nth Root" },
		category: "algebra",
		triggers: ["nthroot", "root", "cbrt"],
		bareProseTriggers: ["nthroot", "cbrt"],
		previewKind: "nthroot",
		previewGlyph: "ⁿ√x",
		signature: "\\sqrt[n]{x}",
		kind: "math-atom",
		rawTemplate: "\\sqrt[${1:n}]{${2:x}}"
	},
	{
		id: "abs",
		label: { vi: "Giá trị tuyệt đối", en: "Absolute Value" },
		category: "algebra",
		triggers: ["abs", "norm"],
		bareProseTriggers: ["abs", "norm"],
		previewKind: "abs",
		previewGlyph: "|x|",
		signature: "\\left|x\\right|",
		kind: "math-atom",
		rawTemplate: "\\left|${1:x}\\right|"
	},
	{
		id: "log",
		label: { vi: "Logarit cơ số a", en: "Logarithm" },
		category: "algebra",
		triggers: ["log", "logarithm"],
		bareProseTriggers: ["log", "logarithm"],
		previewKind: "fn-arg",
		previewGlyph: "log",
		signature: "\\log_a(x)",
		kind: "math-atom",
		rawTemplate: "\\log_{${1:a}}(${2:x})"
	},
	{
		id: "ln",
		label: { vi: "Logarit tự nhiên", en: "Natural Log" },
		category: "algebra",
		triggers: ["ln", "natlog"],
		bareProseTriggers: ["ln"],
		previewKind: "fn-arg",
		previewGlyph: "ln",
		signature: "\\ln(x)",
		kind: "math-atom",
		rawTemplate: "\\ln(${1:x})"
	},
	{
		id: "binom",
		label: { vi: "Tổ hợp", en: "Binomial" },
		category: "algebra",
		triggers: ["binom", "choose", "combination"],
		bareProseTriggers: ["binom"],
		previewKind: "binomial",
		previewGlyph: "C(n,k)",
		signature: "\\binom{n}{k}",
		kind: "math-atom",
		rawTemplate: "\\binom{${1:n}}{${2:k}}"
	},
	{
		id: "cases",
		label: { vi: "Hàm nhiều nhánh", en: "Piecewise Cases" },
		category: "algebra",
		triggers: ["cases", "piecewise", "system"],
		bareProseTriggers: ["cases", "piecewise"],
		previewKind: "cases",
		previewGlyph: "{ }",
		signature: "\\begin{cases}...\\end{cases}",
		kind: "display-math",
		rawTemplate: "\\begin{cases} ${1:x} & ${2:x \\ge 0} \\\\ ${3:-x} & ${4:x < 0} \\end{cases}"
	},
	{
		id: "pm",
		label: { vi: "Cộng trừ", en: "Plus-Minus" },
		category: "algebra",
		triggers: ["pm", "plusminus"],
		bareProseTriggers: ["pm"],
		previewKind: "glyph",
		previewGlyph: "±",
		signature: "\\pm",
		kind: "math-atom",
		rawTemplate: "\\pm"
	},

	{
		id: "sin",
		label: { vi: "Sin", en: "Sine" },
		category: "trigonometry",
		triggers: ["sin", "sine"],
		bareProseTriggers: ["sin", "sine"],
		previewKind: "fn-arg",
		previewGlyph: "sin",
		signature: "\\sin(x)",
		kind: "math-atom",
		rawTemplate: "\\sin(${1:x})"
	},
	{
		id: "sinh",
		label: { vi: "Sin hyperbolic", en: "Hyperbolic Sine" },
		category: "trigonometry",
		triggers: ["sinh", "hyperbolic"],
		bareProseTriggers: ["sin"],
		previewKind: "fn-arg",
		previewGlyph: "sinh",
		signature: "\\sinh(x)",
		kind: "math-atom",
		rawTemplate: "\\sinh(${1:x})"
	},
	{
		id: "asin",
		label: { vi: "Arcsin", en: "Arcsine" },
		category: "trigonometry",
		triggers: ["arcsin", "asin", "sin-1"],
		bareProseTriggers: ["arcsin", "asin", "sin"],
		previewKind: "fn-arg",
		previewGlyph: "arcsin",
		signature: "\\arcsin(x)",
		kind: "math-atom",
		rawTemplate: "\\arcsin(${1:x})"
	},
	{
		id: "cos",
		label: { vi: "Cos", en: "Cosine" },
		category: "trigonometry",
		triggers: ["cos", "cosine"],
		bareProseTriggers: ["cos", "cosine"],
		previewKind: "fn-arg",
		previewGlyph: "cos",
		signature: "\\cos(x)",
		kind: "math-atom",
		rawTemplate: "\\cos(${1:x})"
	},
	{
		id: "cosh",
		label: { vi: "Cos hyperbolic", en: "Hyperbolic Cosine" },
		category: "trigonometry",
		triggers: ["cosh"],
		bareProseTriggers: ["cosh"],
		previewKind: "fn-arg",
		previewGlyph: "cosh",
		signature: "\\cosh(x)",
		kind: "math-atom",
		rawTemplate: "\\cosh(${1:x})"
	},
	{
		id: "acos",
		label: { vi: "Arccos", en: "Arccosine" },
		category: "trigonometry",
		triggers: ["arccos", "acos", "cos-1"],
		bareProseTriggers: ["arccos", "acos"],
		previewKind: "fn-arg",
		previewGlyph: "arccos",
		signature: "\\arccos(x)",
		kind: "math-atom",
		rawTemplate: "\\arccos(${1:x})"
	},
	{
		id: "tan",
		label: { vi: "Tan", en: "Tangent" },
		category: "trigonometry",
		triggers: ["tan", "tangent"],
		bareProseTriggers: ["tan", "tangent"],
		previewKind: "fn-arg",
		previewGlyph: "tan",
		signature: "\\tan(x)",
		kind: "math-atom",
		rawTemplate: "\\tan(${1:x})"
	},
	{
		id: "tanh",
		label: { vi: "Tan hyperbolic", en: "Hyperbolic Tangent" },
		category: "trigonometry",
		triggers: ["tanh"],
		bareProseTriggers: ["tanh"],
		previewKind: "fn-arg",
		previewGlyph: "tanh",
		signature: "\\tanh(x)",
		kind: "math-atom",
		rawTemplate: "\\tanh(${1:x})"
	},
	{
		id: "atan",
		label: { vi: "Arctan", en: "Arctangent" },
		category: "trigonometry",
		triggers: ["arctan", "atan", "tan-1"],
		bareProseTriggers: ["arctan", "atan"],
		previewKind: "fn-arg",
		previewGlyph: "arctan",
		signature: "\\arctan(x)",
		kind: "math-atom",
		rawTemplate: "\\arctan(${1:x})"
	},
	{
		id: "cot",
		label: { vi: "Cot", en: "Cotangent" },
		category: "trigonometry",
		triggers: ["cot", "cotangent"],
		bareProseTriggers: ["cot", "cotangent"],
		previewKind: "fn-arg",
		previewGlyph: "cot",
		signature: "\\cot(x)",
		kind: "math-atom",
		rawTemplate: "\\cot(${1:x})"
	},
	{
		id: "sec",
		label: { vi: "Sec", en: "Secant" },
		category: "trigonometry",
		triggers: ["sec", "secant"],
		bareProseTriggers: ["sec"],
		previewKind: "fn-arg",
		previewGlyph: "sec",
		signature: "\\sec(x)",
		kind: "math-atom",
		rawTemplate: "\\sec(${1:x})"
	},
	{
		id: "csc",
		label: { vi: "Csc", en: "Cosecant" },
		category: "trigonometry",
		triggers: ["csc", "cosecant"],
		bareProseTriggers: ["csc"],
		previewKind: "fn-arg",
		previewGlyph: "csc",
		signature: "\\csc(x)",
		kind: "math-atom",
		rawTemplate: "\\csc(${1:x})"
	},

	{
		id: "matrix",
		label: { vi: "Ma trận ( )", en: "Matrix" },
		category: "linear_algebra",
		triggers: ["matrix", "pmatrix", "mat"],
		bareProseTriggers: ["matrix", "pmatrix"],
		previewKind: "matrix-2x2",
		previewGlyph: "( )",
		signature: "\\begin{pmatrix}...\\end{pmatrix}",
		kind: "matrix",
		rawTemplate: "\\begin{pmatrix} ${1:1} & ${2:0} \\\\ ${3:0} & ${4:1} \\end{pmatrix}"
	},
	{
		id: "bmatrix",
		label: { vi: "Ma trận [ ]", en: "Bracket Matrix" },
		category: "linear_algebra",
		triggers: ["bmatrix", "mat", "matrix"],
		bareProseTriggers: ["bmatrix", "matrix"],
		previewKind: "bmatrix-2x2",
		previewGlyph: "[ ]",
		signature: "\\begin{bmatrix}...\\end{bmatrix}",
		kind: "matrix",
		rawTemplate: "\\begin{bmatrix} ${1:a} & ${2:b} \\\\ ${3:c} & ${4:d} \\end{bmatrix}"
	},
	{
		id: "vec-row",
		label: { vi: "Vectơ hàng", en: "Vector Horizontal" },
		category: "linear_algebra",
		triggers: ["rowvec", "vec-row", "vector", "matrix"],
		bareProseTriggers: ["rowvec", "matrix"],
		previewKind: "vec-row",
		previewGlyph: "(x₁ x₂)",
		signature: "\\begin{pmatrix}x_1 & x_2\\end{pmatrix}",
		kind: "matrix",
		rawTemplate: "\\begin{pmatrix} ${1:x_1} & ${2:x_2} \\end{pmatrix}"
	},
	{
		id: "vec-col",
		label: { vi: "Vectơ cột", en: "Vector Vertical" },
		category: "linear_algebra",
		triggers: ["colvec", "vec-col", "vector", "matrix"],
		bareProseTriggers: ["colvec", "matrix"],
		previewKind: "vec-col",
		previewGlyph: "(x₁; x₂)",
		signature: "\\begin{pmatrix}x_1 \\\\ x_2\\end{pmatrix}",
		kind: "matrix",
		rawTemplate: "\\begin{pmatrix} ${1:x_1} \\\\ ${2:x_2} \\end{pmatrix}"
	},
	{
		id: "vec",
		label: { vi: "Vectơ", en: "Vector Arrow" },
		category: "linear_algebra",
		triggers: ["vec", "vector"],
		bareProseTriggers: ["vec", "vector"],
		previewKind: "vec",
		previewGlyph: "v⃗",
		signature: "\\vec{v}",
		kind: "math-atom",
		rawTemplate: "\\vec{${1:v}}"
	},
	{
		id: "det",
		label: { vi: "Định thức", en: "Determinant" },
		category: "linear_algebra",
		triggers: ["det", "determinant", "matrix"],
		bareProseTriggers: ["det", "determinant", "matrix"],
		previewKind: "fn-arg",
		previewGlyph: "det",
		signature: "\\det(A)",
		kind: "math-atom",
		rawTemplate: "\\det(${1:A})"
	},
	{
		id: "trace",
		label: { vi: "Vết ma trận", en: "Trace" },
		category: "linear_algebra",
		triggers: ["trace", "tr", "matrix"],
		bareProseTriggers: ["trace", "matrix"],
		previewKind: "fn-arg",
		previewGlyph: "tr",
		signature: "\\operatorname{tr}(A)",
		kind: "math-atom",
		rawTemplate: "\\operatorname{tr}(${1:A})"
	},
	{
		id: "rank",
		label: { vi: "Hạng ma trận", en: "Rank" },
		category: "linear_algebra",
		triggers: ["rank", "matrix"],
		bareProseTriggers: ["rank", "matrix"],
		previewKind: "fn-arg",
		previewGlyph: "rank",
		signature: "\\operatorname{rank}(A)",
		kind: "math-atom",
		rawTemplate: "\\operatorname{rank}(${1:A})"
	},

	{
		id: "chem",
		label: { vi: "Công thức hóa học", en: "Chemical Formula" },
		category: "chemistry",
		triggers: ["chem", "mathrm", "h2o"],
		bareProseTriggers: ["chem", "h2o"],
		previewKind: "glyph",
		previewGlyph: "H₂O",
		signature: "\\mathrm{H_2O}",
		kind: "math-atom",
		rawTemplate: "\\mathrm{${1:H_2O}}"
	},
	{
		id: "arrow",
		label: { vi: "Mũi tên phản ứng", en: "Reaction Arrow" },
		category: "chemistry",
		triggers: ["arrow", "rightarrow", "to"],
		bareProseTriggers: ["arrow", "rightarrow"],
		previewKind: "glyph",
		previewGlyph: "→",
		signature: "\\rightarrow",
		kind: "math-atom",
		rawTemplate: "\\rightarrow"
	},
	{
		id: "equilibrium",
		label: { vi: "Cân bằng thuận nghịch", en: "Equilibrium Arrow" },
		category: "chemistry",
		triggers: ["equilibrium", "rightleftharpoons", "eqarrow"],
		bareProseTriggers: ["equilibrium"],
		previewKind: "glyph",
		previewGlyph: "⇌",
		signature: "\\rightleftharpoons",
		kind: "math-atom",
		rawTemplate: "\\rightleftharpoons"
	},
	{
		id: "infty",
		label: { vi: "Vô cực", en: "Infinity" },
		category: "symbols",
		triggers: ["infty", "inf", "infinity"],
		bareProseTriggers: ["infty", "infinity"],
		previewKind: "glyph",
		previewGlyph: "∞",
		signature: "\\infty",
		kind: "math-atom",
		rawTemplate: "\\infty"
	},
	{
		id: "pi",
		label: { vi: "Số Pi", en: "Pi" },
		category: "symbols",
		triggers: ["pi"],
		bareProseTriggers: ["pi"],
		previewKind: "glyph",
		previewGlyph: "π",
		signature: "\\pi",
		kind: "math-atom",
		rawTemplate: "\\pi"
	},
	{
		id: "alpha",
		label: { vi: "Alpha", en: "Alpha" },
		category: "symbols",
		triggers: ["alpha"],
		bareProseTriggers: ["alpha"],
		previewKind: "glyph",
		previewGlyph: "α",
		signature: "\\alpha",
		kind: "math-atom",
		rawTemplate: "\\alpha"
	},
	{
		id: "beta",
		label: { vi: "Beta", en: "Beta" },
		category: "symbols",
		triggers: ["beta"],
		bareProseTriggers: ["beta"],
		previewKind: "glyph",
		previewGlyph: "β",
		signature: "\\beta",
		kind: "math-atom",
		rawTemplate: "\\beta"
	},
	{
		id: "theta",
		label: { vi: "Theta", en: "Theta" },
		category: "symbols",
		triggers: ["theta"],
		bareProseTriggers: ["theta"],
		previewKind: "glyph",
		previewGlyph: "θ",
		signature: "\\theta",
		kind: "math-atom",
		rawTemplate: "\\theta"
	},
	{
		id: "gamma",
		label: { vi: "Gamma (γ)", en: "Gamma (γ)" },
		category: "symbols",
		triggers: ["gamma"],
		bareProseTriggers: ["gamma"],
		previewKind: "glyph",
		previewGlyph: "γ",
		signature: "\\gamma",
		kind: "math-atom",
		rawTemplate: "\\gamma"
	},
	{
		id: "Gamma",
		label: { vi: "Gamma hoa (Γ)", en: "Capital Gamma (Γ)" },
		category: "symbols",
		triggers: ["Gamma"],
		previewKind: "glyph",
		previewGlyph: "Γ",
		signature: "\\Gamma",
		kind: "math-atom",
		rawTemplate: "\\Gamma"
	},
	{
		id: "delta",
		label: { vi: "Delta thường (δ)", en: "Lowercase delta (δ)" },
		category: "symbols",
		triggers: ["delta"],
		bareProseTriggers: ["delta"],
		previewKind: "glyph",
		previewGlyph: "δ",
		signature: "\\delta",
		kind: "math-atom",
		rawTemplate: "\\delta"
	},
	{
		id: "Delta",
		label: { vi: "Delta hoa (Δ)", en: "Capital Delta (Δ)" },
		category: "symbols",
		triggers: ["Delta"],
		bareProseTriggers: ["Delta"],
		previewKind: "glyph",
		previewGlyph: "Δ",
		signature: "\\Delta",
		kind: "math-atom",
		rawTemplate: "\\Delta"
	},
	{
		id: "epsilon",
		label: { vi: "Epsilon (ε)", en: "Epsilon (ε)" },
		category: "symbols",
		triggers: ["epsilon", "varepsilon", "eps"],
		bareProseTriggers: ["epsilon"],
		previewKind: "glyph",
		previewGlyph: "ε",
		signature: "\\varepsilon",
		kind: "math-atom",
		rawTemplate: "\\varepsilon"
	},
	{
		id: "zeta",
		label: { vi: "Zeta (ζ)", en: "Zeta (ζ)" },
		category: "symbols",
		triggers: ["zeta"],
		previewKind: "glyph",
		previewGlyph: "ζ",
		signature: "\\zeta",
		kind: "math-atom",
		rawTemplate: "\\zeta"
	},
	{
		id: "eta",
		label: { vi: "Eta (η)", en: "Eta (η)" },
		category: "symbols",
		triggers: ["eta"],
		previewKind: "glyph",
		previewGlyph: "η",
		signature: "\\eta",
		kind: "math-atom",
		rawTemplate: "\\eta"
	},
	{
		id: "Theta",
		label: { vi: "Theta hoa (Θ)", en: "Capital Theta (Θ)" },
		category: "symbols",
		triggers: ["Theta"],
		previewKind: "glyph",
		previewGlyph: "Θ",
		signature: "\\Theta",
		kind: "math-atom",
		rawTemplate: "\\Theta"
	},
	{
		id: "kappa",
		label: { vi: "Kappa (κ)", en: "Kappa (κ)" },
		category: "symbols",
		triggers: ["kappa"],
		previewKind: "glyph",
		previewGlyph: "κ",
		signature: "\\kappa",
		kind: "math-atom",
		rawTemplate: "\\kappa"
	},
	{
		id: "lambda",
		label: { vi: "Lambda (λ)", en: "Lambda (λ)" },
		category: "symbols",
		triggers: ["lambda"],
		bareProseTriggers: ["lambda"],
		previewKind: "glyph",
		previewGlyph: "λ",
		signature: "\\lambda",
		kind: "math-atom",
		rawTemplate: "\\lambda"
	},
	{
		id: "Lambda",
		label: { vi: "Lambda hoa (Λ)", en: "Capital Lambda (Λ)" },
		category: "symbols",
		triggers: ["Lambda"],
		previewKind: "glyph",
		previewGlyph: "Λ",
		signature: "\\Lambda",
		kind: "math-atom",
		rawTemplate: "\\Lambda"
	},
	{
		id: "mu",
		label: { vi: "Mu (μ)", en: "Mu (μ)" },
		category: "symbols",
		triggers: ["mu"],
		previewKind: "glyph",
		previewGlyph: "μ",
		signature: "\\mu",
		kind: "math-atom",
		rawTemplate: "\\mu"
	},
	{
		id: "nu",
		label: { vi: "Nu (ν)", en: "Nu (ν)" },
		category: "symbols",
		triggers: ["nu"],
		previewKind: "glyph",
		previewGlyph: "ν",
		signature: "\\nu",
		kind: "math-atom",
		rawTemplate: "\\nu"
	},
	{
		id: "xi",
		label: { vi: "Xi (ξ)", en: "Xi (ξ)" },
		category: "symbols",
		triggers: ["xi"],
		previewKind: "glyph",
		previewGlyph: "ξ",
		signature: "\\xi",
		kind: "math-atom",
		rawTemplate: "\\xi"
	},
	{
		id: "rho",
		label: { vi: "Rho (ρ)", en: "Rho (ρ)" },
		category: "symbols",
		triggers: ["rho"],
		previewKind: "glyph",
		previewGlyph: "ρ",
		signature: "\\rho",
		kind: "math-atom",
		rawTemplate: "\\rho"
	},
	{
		id: "sigma",
		label: { vi: "Sigma thường (σ)", en: "Lowercase sigma (σ)" },
		category: "symbols",
		triggers: ["sigma"],
		bareProseTriggers: ["sigma"],
		previewKind: "glyph",
		previewGlyph: "σ",
		signature: "\\sigma",
		kind: "math-atom",
		rawTemplate: "\\sigma"
	},
	{
		id: "Sigma",
		label: { vi: "Sigma hoa (Σ)", en: "Capital Sigma (Σ)" },
		category: "symbols",
		triggers: ["Sigma"],
		previewKind: "glyph",
		previewGlyph: "Σ",
		signature: "\\Sigma",
		kind: "math-atom",
		rawTemplate: "\\Sigma"
	},
	{
		id: "tau",
		label: { vi: "Tau (τ)", en: "Tau (τ)" },
		category: "symbols",
		triggers: ["tau"],
		previewKind: "glyph",
		previewGlyph: "τ",
		signature: "\\tau",
		kind: "math-atom",
		rawTemplate: "\\tau"
	},
	{
		id: "phi",
		label: { vi: "Phi (φ)", en: "Phi (φ)" },
		category: "symbols",
		triggers: ["phi", "varphi"],
		bareProseTriggers: ["phi"],
		previewKind: "glyph",
		previewGlyph: "φ",
		signature: "\\varphi",
		kind: "math-atom",
		rawTemplate: "\\varphi"
	},
	{
		id: "Phi",
		label: { vi: "Phi hoa (Φ)", en: "Capital Phi (Φ)" },
		category: "symbols",
		triggers: ["Phi"],
		previewKind: "glyph",
		previewGlyph: "Φ",
		signature: "\\Phi",
		kind: "math-atom",
		rawTemplate: "\\Phi"
	},
	{
		id: "chi",
		label: { vi: "Chi (χ)", en: "Chi (χ)" },
		category: "symbols",
		triggers: ["chi"],
		previewKind: "glyph",
		previewGlyph: "χ",
		signature: "\\chi",
		kind: "math-atom",
		rawTemplate: "\\chi"
	},
	{
		id: "psi",
		label: { vi: "Psi (ψ)", en: "Psi (ψ)" },
		category: "symbols",
		triggers: ["psi"],
		previewKind: "glyph",
		previewGlyph: "ψ",
		signature: "\\psi",
		kind: "math-atom",
		rawTemplate: "\\psi"
	},
	{
		id: "Psi",
		label: { vi: "Psi hoa (Ψ)", en: "Capital Psi (Ψ)" },
		category: "symbols",
		triggers: ["Psi"],
		previewKind: "glyph",
		previewGlyph: "Ψ",
		signature: "\\Psi",
		kind: "math-atom",
		rawTemplate: "\\Psi"
	},
	{
		id: "omega",
		label: { vi: "Omega thường (ω)", en: "Lowercase omega (ω)" },
		category: "symbols",
		triggers: ["omega"],
		bareProseTriggers: ["omega"],
		previewKind: "glyph",
		previewGlyph: "ω",
		signature: "\\omega",
		kind: "math-atom",
		rawTemplate: "\\omega"
	},
	{
		id: "Omega",
		label: { vi: "Omega hoa (Ω)", en: "Capital Omega (Ω)" },
		category: "symbols",
		triggers: ["Omega"],
		bareProseTriggers: ["Omega"],
		previewKind: "glyph",
		previewGlyph: "Ω",
		signature: "\\Omega",
		kind: "math-atom",
		rawTemplate: "\\Omega"
	},
	{
		id: "forall",
		label: { vi: "Với mọi (∀)", en: "For all (∀)" },
		category: "symbols",
		triggers: ["forall", "A"],
		previewKind: "glyph",
		previewGlyph: "∀",
		signature: "\\forall",
		kind: "math-atom",
		rawTemplate: "\\forall"
	},
	{
		id: "exists",
		label: { vi: "Tồn tại (∃)", en: "There exists (∃)" },
		category: "symbols",
		triggers: ["exists", "E"],
		previewKind: "glyph",
		previewGlyph: "∃",
		signature: "\\exists",
		kind: "math-atom",
		rawTemplate: "\\exists"
	},
	{
		id: "nexists",
		label: { vi: "Không tồn tại (∄)", en: "Does not exist (∄)" },
		category: "symbols",
		triggers: ["nexists", "E/"],
		previewKind: "glyph",
		previewGlyph: "∄",
		signature: "\\nexists",
		kind: "math-atom",
		rawTemplate: "\\nexists"
	},
	{
		id: "sin2",
		label: { vi: "Bình phương sin (sin²)", en: "Sine squared (sin²)" },
		category: "trigonometry",
		triggers: ["sin2", "sin^2"],
		previewKind: "fn-arg",
		previewGlyph: "sin²",
		signature: "\\sin^2(x)",
		kind: "math-atom",
		rawTemplate: "\\sin^2(${1:x})"
	},
	{
		id: "cos2",
		label: { vi: "Bình phương cos (cos²)", en: "Cosine squared (cos²)" },
		category: "trigonometry",
		triggers: ["cos2", "cos^2"],
		previewKind: "fn-arg",
		previewGlyph: "cos²",
		signature: "\\cos^2(x)",
		kind: "math-atom",
		rawTemplate: "\\cos^2(${1:x})"
	},
	{
		id: "tan2",
		label: { vi: "Bình phương tan (tan²)", en: "Tangent squared (tan²)" },
		category: "trigonometry",
		triggers: ["tan2", "tan^2"],
		previewKind: "fn-arg",
		previewGlyph: "tan²",
		signature: "\\tan^2(x)",
		kind: "math-atom",
		rawTemplate: "\\tan^2(${1:x})"
	},

	{
		id: "math-2d",
		label: { vi: "Đồ thị hàm số 2D", en: "2D Function Graph" },
		category: "visual_blocks",
		triggers: ["math-2d", "graph", "plot"],
		bareProseTriggers: ["math-2d"],
		previewKind: "glyph",
		previewGlyph: "2D",
		signature: "```math-2d",
		kind: "block",
		rawTemplate:
			'```math-2d\n{"_tag":"math-2d","functions":[{"id":"f1","expression":"x^2 - 2*x"}]}\n```'
	},
	{
		id: "math-geometry",
		label: { vi: "2D Geometry", en: "2D Geometry" },
		category: "visual_blocks",
		triggers: [
			"math-geometry",
			"geometry",
			"triangle",
			"circle",
			"tamgiac",
			"duongtron",
			"hinhhoc"
		],
		bareProseTriggers: ["math-geometry"],
		previewKind: "glyph",
		previewGlyph: "△",
		signature: "```math-geometry",
		kind: "block",
		rawTemplate: '```math-geometry\n{"_tag":"math-geometry","preset":"right_triangle"}\n```'
	},
	{
		id: "math-3d",
		label: { vi: "Hình học 3D", en: "3D Geometry Block" },
		category: "visual_blocks",
		triggers: ["math-3d", "pyramid"],
		bareProseTriggers: ["math-3d"],
		previewKind: "glyph",
		previewGlyph: "3D",
		signature: "```math-3d",
		kind: "block",
		rawTemplate: '```math-3d\n{"_tag":"math-3d","preset":"pyramid_sabcd"}\n```'
	},
	{
		id: "chem-2d",
		label: { vi: "Cấu trúc phân tử 2D", en: "2D Chemical Structure" },
		category: "visual_blocks",
		triggers: ["chem-2d", "molecule", "smiles"],
		bareProseTriggers: ["chem-2d"],
		previewKind: "glyph",
		previewGlyph: "C₂H₅",
		signature: "```chem-2d",
		kind: "block",
		rawTemplate: '```chem-2d\n{"_tag":"chem-2d","smiles":"CCO","label":"Ethanol"}\n```'
	},
	{
		id: "ce",
		label: { vi: "Phương trình hóa học", en: "Chemical Equation (\\ce)" },
		category: "chemistry",
		triggers: ["ce", "chemeq", "reaction"],
		keywords: ["phương trình hóa học", "phản ứng", "ce"],
		bareProseTriggers: ["chemeq"],
		previewKind: "glyph",
		previewGlyph: "H₂O→",
		signature: "\\ce{H2O + CO2 -> H2CO3}",
		kind: "math-atom",
		rawTemplate: "\\ce{${1:2H2 + O2 -> 2H2O}}"
	},
	{
		id: "xrightarrow",
		label: { vi: "Mũi tên có điều kiện", en: "Labeled Reaction Arrow" },
		category: "chemistry",
		triggers: ["xrightarrow", "xarrow", "rxnarrow"],
		keywords: ["mũi tên", "xúc tác", "nhiệt độ", "điều kiện"],
		previewKind: "glyph",
		previewGlyph: "⟶",
		signature: "\\xrightarrow[t^\\circ]{xt}",
		kind: "math-atom",
		rawTemplate: "\\xrightarrow[${1:t^\\circ}]{${2:\\text{xt}}}"
	},
	{
		id: "boxed",
		label: { vi: "Đóng khung kết quả", en: "Boxed Answer" },
		category: "algebra",
		triggers: ["boxed", "box"],
		keywords: ["đóng khung", "kết quả", "đáp số"],
		previewKind: "glyph",
		previewGlyph: "□",
		signature: "\\boxed{x = 2}",
		kind: "math-atom",
		rawTemplate: "\\boxed{${1:x = 2}}"
	},
	{
		id: "cancel",
		label: { vi: "Gạch rút gọn", en: "Cancel Term" },
		category: "algebra",
		triggers: ["cancel", "strike"],
		keywords: ["gạch", "rút gọn", "triệt tiêu"],
		previewKind: "glyph",
		previewGlyph: "x̸",
		signature: "\\cancel{x}",
		kind: "math-atom",
		rawTemplate: "\\cancel{${1:x}}"
	},
	{
		id: "overline",
		label: { vi: "Gạch ngang trên", en: "Overline / Segment" },
		category: "algebra",
		triggers: ["overline", "bar", "conjugate"],
		keywords: ["gạch ngang", "liên hợp", "đoạn thẳng", "số phức"],
		previewKind: "glyph",
		previewGlyph: "z̄",
		signature: "\\overline{z}",
		kind: "math-atom",
		rawTemplate: "\\overline{${1:z}}"
	},
	{
		id: "widehat",
		label: { vi: "Góc / Mũ nhọn", en: "Angle Hat" },
		category: "symbols",
		triggers: ["widehat", "hat", "anglehat"],
		keywords: ["góc", "mũ", "tam giác"],
		previewKind: "glyph",
		previewGlyph: "Â",
		signature: "\\widehat{ABC}",
		kind: "math-atom",
		rawTemplate: "\\widehat{${1:ABC}}"
	},
	{
		id: "underbrace",
		label: { vi: "Chú thích dưới ngoặc", en: "Underbrace Annotation" },
		category: "algebra",
		triggers: ["underbrace", "overbrace"],
		keywords: ["chú thích", "ngoặc nhọn", "giải thích"],
		previewKind: "glyph",
		previewGlyph: "a+b︸",
		signature: "\\underbrace{a+b}_{\\text{tổng}}",
		kind: "math-atom",
		rawTemplate: "\\underbrace{${1:a + b}}_{${2:\\text{tổng}}}"
	},
	{
		id: "aligned",
		label: { vi: "Biến đổi nhiều dòng", en: "Aligned Equations" },
		category: "algebra",
		triggers: ["aligned", "align", "steps"],
		keywords: ["nhiều dòng", "căn dấu bằng", "biến đổi", "hệ"],
		previewKind: "cases",
		previewGlyph: "=&",
		signature: "\\begin{aligned}...\\end{aligned}",
		kind: "display-math",
		rawTemplate: "\\begin{aligned} ${1:x + y} &= ${2:3} \\\\ ${3:2x - y} &= ${4:0} \\end{aligned}"
	},
	{
		id: "orcases",
		label: { vi: "Hoặc nghiệm [ ]", en: "Or-Cases Bracket" },
		category: "algebra",
		triggers: ["orcases", "hoac", "either"],
		keywords: ["hoặc", "nghiệm", "ngoặc vuông"],
		previewKind: "cases",
		previewGlyph: "[ ",
		signature: "\\begin{orcases}...\\end{orcases}",
		kind: "display-math",
		rawTemplate: "\\begin{orcases} ${1:x = 1} \\\\ ${2:x = -1} \\end{orcases}"
	},
	{
		id: "variation-table",
		label: { vi: "Bảng biến thiên", en: "Variation Table" },
		category: "visual_blocks",
		triggers: ["variation-table", "bbt", "bảng biến thiên"],
		keywords: ["bảng biến thiên", "cực trị", "đơn điệu", "khảo sát"],
		previewKind: "glyph",
		previewGlyph: "BBT",
		signature: "```variation-table",
		kind: "block",
		rawTemplate:
			'```variation-table\n{"_tag":"variation-table","title":"Bảng biến thiên","variableName":"x","derivativeLabel":"y\'","functionLabel":"y","xValues":["-\\\\infty","0","2","+\\\\infty"],"derivativeRow":["+","0","-","0","+"],"functionRow":[{"text":"-\\\\infty","trend":"up"},{"text":"4","trend":"down"},{"text":"0","trend":"up"},{"text":"+\\\\infty","trend":"none"}]}\n```'
	},
	{
		id: "logic-tree",
		label: { vi: "Cây xác suất / Logic", en: "Logic & Probability Tree" },
		category: "visual_blocks",
		triggers: ["logic-tree", "tree", "xacsuat"],
		keywords: ["cây xác suất", "đếm", "biểu đồ ven", "bảng chân trị"],
		previewKind: "glyph",
		previewGlyph: "Tree",
		signature: "```logic-tree",
		kind: "block",
		rawTemplate:
			'```logic-tree\n{"_tag":"logic-tree","treeKind":"probability","title":"Sơ đồ cây xác suất","rootLabel":"Phép thử","branches":[{"id":"b1","label":"A","weight":"0.6","leafOutcome":"P(A)=0.6"},{"id":"b2","label":"B","weight":"0.4","leafOutcome":"P(B)=0.4"}]}\n```'
	},
	{
		id: "data-chart",
		label: { vi: "Biểu đồ thống kê", en: "Data Chart" },
		category: "visual_blocks",
		triggers: ["data-chart", "chart", "bieudo"],
		keywords: ["biểu đồ", "thống kê", "cột", "đường"],
		previewKind: "glyph",
		previewGlyph: "Bar",
		signature: "```data-chart",
		kind: "block",
		rawTemplate:
			'```data-chart\n{"_tag":"data-chart","chartKind":"bar","title":"Phân bố tần số","xLabel":"Nhóm","yLabel":"Tần số","categories":["[0;2)","[2;4)","[4;6)"],"series":[{"name":"Mẫu A","values":[4,9,6]}]}\n```'
	},
	{
		id: "physics-diagram",
		label: { vi: "Sơ đồ vật lý", en: "Physics Diagram" },
		category: "visual_blocks",
		triggers: ["physics-diagram", "vatly", "force", "circuit"],
		keywords: ["vật lý", "lực", "mạch điện", "quang học"],
		previewKind: "glyph",
		previewGlyph: "F⃗",
		signature: "```physics-diagram",
		kind: "block",
		rawTemplate:
			'```physics-diagram\n{"_tag":"physics-diagram","diagramKind":"free_body","title":"Phân tích lực","elements":[{"id":"m","kind":"block","label":"m","x":160,"y":120},{"id":"P","kind":"force","label":"P","x":160,"y":120,"dx":0,"dy":65,"magnitude":"mg"}]}\n```'
	},
	{
		id: "chem-diagram",
		label: { vi: "Sơ đồ năng lượng / Hóa", en: "Chemistry Diagram" },
		category: "visual_blocks",
		triggers: ["chem-diagram", "hoahoc", "titration", "galvanic"],
		keywords: ["hóa học", "pin điện", "chuẩn độ", "năng lượng"],
		previewKind: "glyph",
		previewGlyph: "ΔH",
		signature: "```chem-diagram",
		kind: "block",
		rawTemplate:
			'```chem-diagram\n{"_tag":"chem-diagram","diagramKind":"energy_profile","title":"Biểu đồ năng lượng phản ứng","species":[{"id":"R","label":"Chất phản ứng","y":120},{"id":"P","label":"Sản phẩm","y":60}]}\n```'
	},
	{
		id: "bio-diagram",
		label: { vi: "Sơ đồ sinh học", en: "Biology Diagram" },
		category: "visual_blocks",
		triggers: ["bio-diagram", "sinhhoc", "punnett", "pedigree"],
		keywords: ["sinh học", "phả hệ", "di truyền", "punnett"],
		previewKind: "glyph",
		previewGlyph: "DNA",
		signature: "```bio-diagram",
		kind: "block",
		rawTemplate:
			'```bio-diagram\n{"_tag":"bio-diagram","diagramKind":"punnett_square","nodes":[],"punnett":{"parentA":"Aa","parentB":"Aa","traitLabel":"Tính trạng trội hoàn toàn"}}\n```'
	},
	{
		id: "cs-graph",
		label: { vi: "Đồ thị tin học", en: "CS Graph / Algorithm" },
		category: "visual_blocks",
		triggers: ["cs-graph", "tinhoc", "bfs", "dijkstra"],
		keywords: ["tin học", "đồ thị", "thuật toán", "bfs", "dfs"],
		previewKind: "glyph",
		previewGlyph: "G(V)",
		signature: "```cs-graph",
		kind: "block",
		rawTemplate:
			'```cs-graph\n{"_tag":"cs-graph","directed":true,"algorithmKind":"bfs","nodes":[{"id":"A","label":"A","x":60,"y":90},{"id":"B","label":"B","x":180,"y":60},{"id":"C","label":"C","x":180,"y":130}],"edges":[{"from":"A","to":"B","weight":2},{"from":"A","to":"C","weight":5}]}\n```'
	},
	{
		id: "mdc-trap-alert",
		label: { vi: "Khối lưu ý dễ nhầm", en: "Trap Alert Callout" },
		category: "lesson_blocks",
		triggers: ["trap-alert", "trap", "luuy", "warning"],
		keywords: ["lưu ý", "bẫy", "cảnh báo", "hay sai"],
		previewKind: "glyph",
		previewGlyph: "!",
		signature: "::trap-alert",
		kind: "block",
		slashBlockOnly: true,
		rawTemplate:
			'::trap-alert{title="Lưu ý dễ nhầm"}\nKiểm tra điều kiện xác định trước khi rút gọn hoặc bình phương hai vế.\n::'
	},
	{
		id: "mdc-step-walkthrough",
		label: { vi: "Khối hướng dẫn từng bước", en: "Step Walkthrough" },
		category: "lesson_blocks",
		triggers: ["step-walkthrough", "steps", "buocgiai"],
		keywords: ["các bước giải", "từng bước", "hướng dẫn"],
		previewKind: "glyph",
		previewGlyph: "1→2",
		signature: ":::step-walkthrough",
		kind: "block",
		slashBlockOnly: true,
		rawTemplate:
			':::step-walkthrough\n::step{number="1" title="Xác định điều kiện"}\nNêu điều kiện xác định và dữ kiện của bài toán.\n::\n::step{number="2" title="Biến đổi và giải"}\nThiết lập phương trình liên hệ rồi giải tìm ẩn.\n::\n:::'
	},
	{
		id: "mdc-problem-type-tabs",
		label: { vi: "Tab dạng bài tập", en: "Problem Type Tabs" },
		category: "lesson_blocks",
		triggers: ["problem-type-tabs", "tabs", "dangbai"],
		keywords: ["tab", "dạng bài", "ví dụ minh họa"],
		previewKind: "glyph",
		previewGlyph: "Tabs",
		signature: ":::::problem-type-tabs",
		kind: "block",
		slashBlockOnly: true,
		rawTemplate:
			':::::problem-type-tabs\n::::problem-type-tab{title="Dạng 1: Nhận diện và tính trực tiếp"}\n**Ví dụ 1:** Tính giá trị của $f(x) = x^2 - 2x + 3$ tại $x = 2$.\n::::\n:::::'
	},
	{
		id: "mdc-casio-steps",
		label: { vi: "Khối bấm máy Casio", en: "Casio Calculator Steps" },
		category: "lesson_blocks",
		triggers: ["casio-steps", "casio", "maytinh"],
		keywords: ["casio", "bấm máy", "kiểm tra nhanh"],
		previewKind: "glyph",
		previewGlyph: "580",
		signature: "::casio-steps",
		kind: "block",
		slashBlockOnly: true,
		rawTemplate:
			'::casio-steps{title="Kiểm tra nhanh bằng Casio"}\n- Nhấn `MENU` `9` `2` `2` để giải phương trình bậc hai.\n- Nhập hệ số $a, b, c$ rồi nhấn `=` để kiểm tra nghiệm.\n::'
	},
	{
		id: "mdc-method-compare",
		label: { vi: "So sánh cách giải", en: "Method Compare" },
		category: "lesson_blocks",
		triggers: ["method-compare", "compare", "sosanh"],
		keywords: ["so sánh", "hai cách", "tự luận", "trắc nghiệm"],
		previewKind: "glyph",
		previewGlyph: "A|B",
		signature: ":::method-compare",
		kind: "block",
		slashBlockOnly: true,
		rawTemplate:
			':::method-compare\n::method-tab{title="Cách đại số"}\nBiến đổi trực tiếp từ định nghĩa và điều kiện bài toán.\n::\n::method-tab{title="Cách hình học"}\nMinh họa trên trục số hoặc đồ thị hàm số.\n::\n:::'
	},
	{
		id: "mdc-spoiler",
		label: { vi: "Khối gợi ý đóng mở", en: "Collapsible Spoiler Hint" },
		category: "lesson_blocks",
		triggers: ["spoiler", "hint", "goiy", "toggle"],
		keywords: ["gợi ý", "ẩn hiện", "đóng mở", "lời giải"],
		previewKind: "glyph",
		previewGlyph: "▸",
		signature: "::spoiler",
		kind: "block",
		slashBlockOnly: true,
		rawTemplate:
			'::spoiler{title="Xem gợi ý"}\nThử đặt ẩn phụ $t = x^2$ với điều kiện $t \\ge 0$.\n::'
	},
	{
		id: "mdc-prerequisite-chip",
		label: { vi: "Thẻ kiến thức nền", en: "Prerequisite Chip" },
		category: "lesson_blocks",
		triggers: ["prerequisite-chip", "prereq", "kienthucnen"],
		keywords: ["kiến thức nền", "ôn tập", "liên kết bài"],
		previewKind: "glyph",
		previewGlyph: "Link",
		signature: "::prerequisite-chip",
		kind: "block",
		slashBlockOnly: true,
		rawTemplate:
			'::prerequisite-chip{conceptId="ham-so-bac-hai" grade="10"}\nÔn tập hàm số bậc hai\n::'
	},
	{
		id: "mdc-exam-question-ref",
		label: { vi: "Liên kết câu đề thi", en: "Exam Question Reference" },
		category: "lesson_blocks",
		triggers: ["exam-question-ref", "examref", "dethi"],
		keywords: ["đề thi", "câu hỏi", "minh họa"],
		previewKind: "glyph",
		previewGlyph: "Exam",
		signature: "::exam-question-ref",
		kind: "block",
		slashBlockOnly: true,
		rawTemplate:
			'::exam-question-ref{source="Đề minh họa" year="2025" question="Câu 1"}\nXem câu vận dụng tương ứng trong bộ đề luyện tập.\n::'
	},
	{
		id: "block-h1",
		label: { vi: "Heading 1", en: "Heading 1" },
		category: "lesson_blocks",
		triggers: ["h1", "heading1", "title"],
		keywords: ["heading", "h1", "title", "tieude"],
		previewKind: "glyph",
		previewGlyph: "H1",
		signature: "# ...",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: "# ${1:}"
	},
	{
		id: "block-h2",
		label: { vi: "Heading 2", en: "Heading 2" },
		category: "lesson_blocks",
		triggers: ["h2", "heading2", "subtitle"],
		keywords: ["heading", "h2", "subtitle", "tieude"],
		previewKind: "glyph",
		previewGlyph: "H2",
		signature: "## ...",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: "## ${1:}"
	},
	{
		id: "block-h3",
		label: { vi: "Heading 3", en: "Heading 3" },
		category: "lesson_blocks",
		triggers: ["h3", "heading3"],
		keywords: ["heading", "h3", "section", "tieude"],
		previewKind: "glyph",
		previewGlyph: "H3",
		signature: "### ...",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: "### ${1:}"
	},
	{
		id: "block-bullet",
		label: { vi: "Bullet List", en: "Bullet List" },
		category: "lesson_blocks",
		triggers: ["bullet", "ul", "list"],
		keywords: ["bullet", "unordered", "list", "danhsach"],
		previewKind: "glyph",
		previewGlyph: "•",
		signature: "- ...",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: "- ${1:}"
	},
	{
		id: "block-numbered",
		label: { vi: "Numbered List", en: "Numbered List" },
		category: "lesson_blocks",
		triggers: ["numbered", "ol", "ordered"],
		keywords: ["numbered", "ordered", "list", "danhsach"],
		previewKind: "glyph",
		previewGlyph: "1.",
		signature: "1. ...",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: "1. ${1:}"
	},
	{
		id: "block-todo",
		label: { vi: "To-do List", en: "To-do List" },
		category: "lesson_blocks",
		triggers: ["todo", "task", "checkbox"],
		keywords: ["todo", "task", "checkbox", "checklist", "vieccanlam"],
		previewKind: "glyph",
		previewGlyph: "☐",
		signature: "- [ ] ...",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: "- [ ] ${1:}"
	},
	{
		id: "block-quote",
		label: { vi: "Blockquote", en: "Blockquote" },
		category: "lesson_blocks",
		triggers: ["quote", "blockquote"],
		keywords: ["quote", "blockquote", "callout", "trichdan"],
		previewKind: "glyph",
		previewGlyph: "❝",
		signature: "> ...",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: "> ${1:}"
	},
	{
		id: "block-code",
		label: { vi: "Code Block", en: "Code Block" },
		category: "lesson_blocks",
		triggers: ["code", "codeblock", "pre"],
		keywords: ["code", "codeblock", "snippet", "pre", "khoima"],
		previewKind: "glyph",
		previewGlyph: "</>",
		signature: "```",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: "```\n${1:}\n```"
	},
	{
		id: "block-divider",
		label: { vi: "Divider", en: "Divider" },
		category: "lesson_blocks",
		triggers: ["divider", "hr", "line"],
		keywords: ["divider", "hr", "rule", "line", "separator"],
		previewKind: "glyph",
		previewGlyph: "───",
		signature: "---",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: "---\n${1:}"
	},
	{
		id: "block-link-preview",
		label: { vi: "Link Preview", en: "Link Preview" },
		category: "lesson_blocks",
		triggers: ["link", "bookmark", "link-preview", "embed", "preview"],
		keywords: ["link", "bookmark", "preview", "embed", "url", "lienket"],
		previewKind: "glyph",
		previewGlyph: "URL",
		signature: "::link-preview",
		kind: "block",
		slashBlockOnly: true,
		excludeFromPalette: true,
		rawTemplate: '::link-preview{url="https://${1:}" title=""}\n::'
	}
]

const POPULAR_BACKSLASH_IDS: ReadonlyArray<string> = [
	"frac",
	"int",
	"diff",
	"lim",
	"sum",
	"sqrt",
	"matrix",
	"sin"
]

const COMMAND_BY_ID: ReadonlyMap<string, StemMathCommand> = new Map(
	STEM_MATH_COMMANDS.map((cmd) => [cmd.id, cmd])
)

const BARE_PROSE_COMMANDS: ReadonlyArray<StemMathCommand> = STEM_MATH_COMMANDS.filter(
	(cmd) =>
		cmd.slashBlockOnly !== true &&
		cmd.bareProseTriggers !== undefined &&
		cmd.bareProseTriggers.length > 0
)

const BARE_PROSE_EXACT_SET: ReadonlySet<string> = new Set(
	BARE_PROSE_COMMANDS.flatMap((cmd) => (cmd.bareProseTriggers ?? []).map((t) => t.toLowerCase()))
)

const BARE_PROSE_PREFIX4_SET: ReadonlySet<string> = new Set(
	BARE_PROSE_COMMANDS.flatMap((cmd) =>
		(cmd.bareProseTriggers ?? [])
			.filter((t) => t.length >= 4)
			.map((t) => t.slice(0, 4).toLowerCase())
	)
)

const SLASH_BLOCK_PRIORITY_ORDER: ReadonlyArray<string> = [
	"block-h1",
	"block-h2",
	"block-bullet",
	"block-todo",
	"block-code",
	"display-math",
	"math-2d",
	"mdc-trap-alert",
	"math-geometry",
	"block-h3",
	"block-numbered",
	"block-quote",
	"block-divider",
	"block-link-preview",
	"variation-table",
	"math-3d",
	"chem-2d",
	"mdc-step-walkthrough",
	"mdc-problem-type-tabs"
]

const SLASH_BLOCK_PRIORITY_RANK: ReadonlyMap<string, number> = new Map(
	SLASH_BLOCK_PRIORITY_ORDER.map((id, idx) => [id, idx])
)

const SLASH_BLOCK_COMMANDS: ReadonlyArray<StemMathCommand> = STEM_MATH_COMMANDS.filter(
	(cmd) =>
		cmd.kind === "block" ||
		cmd.kind === "display-math" ||
		cmd.id === "matrix" ||
		cmd.id === "bmatrix"
)
	.map((cmd, order) => ({ cmd, order }))
	.sort((a, b) => {
		const rankA = SLASH_BLOCK_PRIORITY_RANK.get(a.cmd.id)
		const rankB = SLASH_BLOCK_PRIORITY_RANK.get(b.cmd.id)
		if (rankA !== undefined && rankB !== undefined) {
			return rankA - rankB
		}
		if (rankA !== undefined) {
			return -1
		}
		if (rankB !== undefined) {
			return 1
		}
		return a.order - b.order
	})
	.map((entry) => entry.cmd)

export function getStemMathCommandById(id: string): StemMathCommand | undefined {
	return COMMAND_BY_ID.get(id)
}

interface RankedCommand {
	readonly command: StemMathCommand
	readonly score: number
	readonly order: number
}

function rankCommandForQuery(
	command: StemMathCommand,
	rawQuery: string,
	query: string,
	allowSubstring: boolean
): number | null {
	if (command.id === rawQuery || command.triggers[0] === rawQuery) {
		return -1
	}
	for (let i = 1; i < command.triggers.length; i += 1) {
		if (command.triggers[i] === rawQuery) {
			return 0
		}
	}
	const primaryTrigger = command.triggers[0]?.toLowerCase()
	if (command.id.toLowerCase() === query || primaryTrigger === query) {
		return 1
	}
	for (let i = 1; i < command.triggers.length; i += 1) {
		const trigger = command.triggers[i]?.toLowerCase()
		if (trigger === query) {
			return 2
		}
	}
	if (primaryTrigger !== undefined && primaryTrigger.startsWith(query)) {
		return 3
	}
	for (let i = 1; i < command.triggers.length; i += 1) {
		const trigger = command.triggers[i]?.toLowerCase()
		if (trigger !== undefined && trigger.startsWith(query)) {
			return 4
		}
	}
	if (!allowSubstring) {
		return null
	}
	for (const trigger of command.triggers) {
		if (trigger.toLowerCase().includes(query)) {
			return 5
		}
	}
	const enLabel = command.label.en.toLowerCase()
	const viLabel = command.label.vi.toLowerCase()
	if (enLabel.startsWith(query) || viLabel.startsWith(query)) {
		return 6
	}
	if (enLabel.includes(query) || viLabel.includes(query)) {
		return 7
	}
	return null
}

function rankBareProseCommand(
	command: StemMathCommand,
	rawQuery: string,
	query: string
): number | null {
	const triggers = command.bareProseTriggers
	if (triggers === undefined || triggers.length === 0) {
		return null
	}
	if (triggers[0] === rawQuery) {
		return -1
	}
	const primary = triggers[0]?.toLowerCase()
	if (primary === query) {
		return 0
	}
	for (let i = 1; i < triggers.length; i += 1) {
		if (triggers[i]?.toLowerCase() === query) {
			return 1
		}
	}
	if (query.length < 4) {
		return null
	}
	if (primary !== undefined && primary.startsWith(query)) {
		return 2
	}
	for (let i = 1; i < triggers.length; i += 1) {
		const trigger = triggers[i]?.toLowerCase()
		if (trigger !== undefined && trigger.startsWith(query)) {
			return 3
		}
	}
	return null
}

function normalizeSlashQueryToken(value: string): string {
	return value.toLowerCase().replace(/[-_\s]+/g, "")
}

function scoreSlashBlockCommand(command: StemMathCommand, q: string, normalizedQ: string): number {
	const idLower = command.id.toLowerCase()
	const primaryTrigger = command.triggers[0]?.toLowerCase() ?? ""
	const idNorm = normalizeSlashQueryToken(idLower)
	const primaryNorm = normalizeSlashQueryToken(primaryTrigger)

	let directScore = 0
	if (idLower === q || primaryTrigger === q) {
		directScore = 1000
	} else if (command.triggers.some((trigger, idx) => idx > 0 && trigger.toLowerCase() === q)) {
		directScore = 950
	} else if (normalizedQ.length > 0 && (idNorm === normalizedQ || primaryNorm === normalizedQ)) {
		directScore = 900
	} else if (
		normalizedQ.length > 0 &&
		command.triggers.some(
			(trigger, idx) => idx > 0 && normalizeSlashQueryToken(trigger) === normalizedQ
		)
	) {
		directScore = 850
	} else if (idLower.startsWith(q) || primaryTrigger.startsWith(q)) {
		directScore = 500
	} else if (
		command.triggers.some((trigger, idx) => idx > 0 && trigger.toLowerCase().startsWith(q))
	) {
		directScore = 450
	} else if (
		normalizedQ.length > 0 &&
		(idNorm.startsWith(normalizedQ) || primaryNorm.startsWith(normalizedQ))
	) {
		directScore = 400
	} else if (
		normalizedQ.length > 0 &&
		command.triggers.some(
			(trigger, idx) => idx > 0 && normalizeSlashQueryToken(trigger).startsWith(normalizedQ)
		)
	) {
		directScore = 350
	}

	const fuzzy = scoreEditorSearchCandidate(
		{
			label: `${command.label.vi} ${command.label.en}`,
			keywords: [command.id, command.signature, ...command.triggers, ...(command.keywords ?? [])]
		},
		q
	)

	if (directScore === 0 && fuzzy <= 0) {
		return 0
	}
	return directScore + fuzzy
}

export function filterStemMathCommands(
	trigger: MathCompletionMatch,
	limit = 8
): ReadonlyArray<StemMathCommand> {
	if (trigger.kind === "operator") {
		if (trigger.operator === undefined) {
			return []
		}
		return STEM_MATH_COMMANDS.filter((cmd) => cmd.operatorTrigger === trigger.operator).slice(
			0,
			limit
		)
	}

	const rawQuery = trigger.query.trim()
	const q = rawQuery.toLowerCase()
	if (trigger.kind === "slash-block") {
		if (q.length === 0) {
			return SLASH_BLOCK_COMMANDS.slice(0, limit)
		}
		const normalizedQ = normalizeSlashQueryToken(q)
		const scored: Array<{ command: StemMathCommand; score: number; order: number }> = []
		for (let order = 0; order < SLASH_BLOCK_COMMANDS.length; order += 1) {
			const command = SLASH_BLOCK_COMMANDS[order]
			if (command === undefined) {
				continue
			}
			const totalScore = scoreSlashBlockCommand(command, q, normalizedQ)
			if (totalScore > 0) {
				scored.push({ command, score: totalScore, order })
			}
		}
		scored.sort((a, b) => b.score - a.score || a.order - b.order)
		return scored.slice(0, limit).map((entry) => entry.command)
	}

	if (trigger.kind === "mention") {
		return []
	}

	if (q.length === 0) {
		if (trigger.kind !== "backslash") {
			return []
		}
		const popular: Array<StemMathCommand> = []
		for (const id of POPULAR_BACKSLASH_IDS) {
			const cmd = COMMAND_BY_ID.get(id)
			if (cmd !== undefined) {
				popular.push(cmd)
			}
		}
		return popular.slice(0, limit)
	}

	if (trigger.kind === "prose-keyword") {
		if (
			!BARE_PROSE_EXACT_SET.has(q) &&
			(q.length < 4 || !BARE_PROSE_PREFIX4_SET.has(q.slice(0, 4)))
		) {
			return []
		}
		const ranked: Array<RankedCommand> = []
		for (let order = 0; order < BARE_PROSE_COMMANDS.length; order += 1) {
			const command = BARE_PROSE_COMMANDS[order]
			if (command === undefined) {
				continue
			}
			const score = rankBareProseCommand(command, rawQuery, q)
			if (score !== null) {
				ranked.push({ command, score, order })
			}
		}
		ranked.sort((a, b) => a.score - b.score || a.order - b.order)
		return ranked.slice(0, limit).map((entry) => entry.command)
	}

	const allowSubstring = trigger.kind === "backslash"
	const ranked: Array<RankedCommand> = []
	for (let order = 0; order < STEM_MATH_COMMANDS.length; order += 1) {
		const command = STEM_MATH_COMMANDS[order]
		if (command === undefined) {
			continue
		}
		if (trigger.insideMath && command.kind === "block") {
			continue
		}
		if (command.slashBlockOnly === true && command.excludeFromPalette === true) {
			continue
		}
		if (command.slashBlockOnly === true && trigger.kind !== "backslash") {
			continue
		}
		const score = rankCommandForQuery(command, rawQuery, q, allowSubstring)
		if (score !== null) {
			ranked.push({ command, score, order })
		}
	}

	ranked.sort((a, b) => a.score - b.score || a.order - b.order)
	return ranked.slice(0, limit).map((entry) => entry.command)
}

export type StemEditorContextActionId =
	| "wrap-boxed"
	| "wrap-cancel"
	| "wrap-overline"
	| "wrap-widehat"
	| "wrap-vec"
	| "wrap-sqrt"
	| "wrap-underbrace"
	| "wrap-inline-math"
	| "wrap-display-math"
	| "convert-aligned"
	| "convert-cases"
	| "wrap-parens"
	| "wrap-brackets"
	| "wrap-braces"
	| "wrap-trap-alert"
	| "wrap-spoiler"
	| "wrap-step-walkthrough"

export interface StemEditorContextAction {
	readonly id: StemEditorContextActionId
	readonly group: Readonly<Record<StemLocale, string>>
	readonly label: Readonly<Record<StemLocale, string>>
	readonly description: Readonly<Record<StemLocale, string>>
	readonly badge: string
	readonly shortcut?: string | undefined
	readonly keywords: ReadonlyArray<string>
}

export const STEM_EDITOR_CONTEXT_ACTIONS: ReadonlyArray<StemEditorContextAction> = [
	{
		id: "wrap-boxed",
		group: { vi: "Biến đổi công thức", en: "Math transforms" },
		label: { vi: "Đóng khung kết quả (\\boxed)", en: "Box result (\\boxed)" },
		description: {
			vi: "Bọc biểu thức đang chọn trong khung đáp số",
			en: "Wrap selection in a boxed answer frame"
		},
		badge: "□",
		keywords: ["boxed", "khung", "đáp số", "box"]
	},
	{
		id: "wrap-cancel",
		group: { vi: "Biến đổi công thức", en: "Math transforms" },
		label: { vi: "Gạch rút gọn (\\cancel)", en: "Cancel term (\\cancel)" },
		description: {
			vi: "Gạch chéo nhân tử triệt tiêu",
			en: "Strike through canceled factor"
		},
		badge: "x̸",
		keywords: ["cancel", "rút gọn", "triệt tiêu", "gạch"]
	},
	{
		id: "wrap-overline",
		group: { vi: "Biến đổi công thức", en: "Math transforms" },
		label: { vi: "Gạch ngang trên (\\overline)", en: "Overline (\\overline)" },
		description: {
			vi: "Số phức liên hợp hoặc đoạn thẳng",
			en: "Complex conjugate or bar notation"
		},
		badge: "z̄",
		keywords: ["overline", "bar", "liên hợp", "gạch ngang"]
	},
	{
		id: "wrap-widehat",
		group: { vi: "Biến đổi công thức", en: "Math transforms" },
		label: { vi: "Ký hiệu góc (\\widehat)", en: "Angle hat (\\widehat)" },
		description: {
			vi: "Đặt mũ góc trên tên ba điểm",
			en: "Place angle hat over vertex letters"
		},
		badge: "Â",
		keywords: ["widehat", "hat", "góc", "angle"]
	},
	{
		id: "wrap-vec",
		group: { vi: "Biến đổi công thức", en: "Math transforms" },
		label: { vi: "Mũi tên vectơ (\\vec)", en: "Vector arrow (\\vec)" },
		description: {
			vi: "Đặt mũi tên vectơ trên biểu thức",
			en: "Wrap selection with vector arrow"
		},
		badge: "v⃗",
		keywords: ["vec", "vector", "vectơ"]
	},
	{
		id: "wrap-sqrt",
		group: { vi: "Biến đổi công thức", en: "Math transforms" },
		label: { vi: "Bọc căn bậc hai (\\sqrt)", en: "Wrap square root (\\sqrt)" },
		description: {
			vi: "Đưa biểu thức đang chọn vào trong dấu căn",
			en: "Wrap selection inside a square root"
		},
		badge: "√",
		shortcut: "Alt+V",
		keywords: ["sqrt", "căn", "root"]
	},
	{
		id: "wrap-underbrace",
		group: { vi: "Biến đổi công thức", en: "Math transforms" },
		label: { vi: "Chú thích dưới ngoặc", en: "Add underbrace note" },
		description: {
			vi: "Giải thích ý nghĩa phần biểu thức bên dưới",
			en: "Annotate expression with an underbrace"
		},
		badge: "︸",
		keywords: ["underbrace", "chú thích", "ngoặc nhọn"]
	},
	{
		id: "wrap-inline-math",
		group: { vi: "Định dạng toán", en: "Math framing" },
		label: { vi: "Chuyển sang công thức nội dòng", en: "Wrap inline math ($...$)" },
		description: {
			vi: "Bọc bằng cặp dấu $...$",
			en: "Wrap selection in $...$"
		},
		badge: "$x$",
		shortcut: "⌘M",
		keywords: ["inline", "math", "công thức"]
	},
	{
		id: "wrap-display-math",
		group: { vi: "Định dạng toán", en: "Math framing" },
		label: { vi: "Chuyển sang khối công thức", en: "Wrap display math ($$...$$)" },
		description: {
			vi: "Bọc thành công thức căn giữa riêng dòng",
			en: "Promote selection to display math block"
		},
		badge: "$$",
		shortcut: "⇧⌘M",
		keywords: ["display", "block", "khối công thức"]
	},
	{
		id: "convert-aligned",
		group: { vi: "Định dạng toán", en: "Math framing" },
		label: { vi: "Chuyển sang căn thẳng dấu =", en: "Convert to aligned equations" },
		description: {
			vi: "Bọc thành khối \\begin{aligned} nhiều dòng",
			en: "Wrap lines in a multi-line \\begin{aligned} block"
		},
		badge: "=",
		keywords: ["aligned", "align", "căn bằng", "nhiều dòng"]
	},
	{
		id: "convert-cases",
		group: { vi: "Định dạng toán", en: "Math framing" },
		label: { vi: "Chuyển sang hệ phương trình (cases)", en: "Convert to system (cases)" },
		description: {
			vi: "Bọc thành hệ ngoặc nhọn \\begin{cases}",
			en: "Wrap equations in a \\begin{cases} system"
		},
		badge: "{",
		keywords: ["cases", "hệ", "ngoặc nhọn", "system"]
	},
	{
		id: "wrap-parens",
		group: { vi: "Dấu ngoặc", en: "Delimiters" },
		label: { vi: "Bọc ngoặc tròn ( )", en: "Wrap parentheses ( )" },
		description: { vi: "Thêm cặp ngoặc ( )", en: "Surround with ( )" },
		badge: "( )",
		keywords: ["ngoặc tròn", "parens", "()"]
	},
	{
		id: "wrap-brackets",
		group: { vi: "Dấu ngoặc", en: "Delimiters" },
		label: { vi: "Bọc ngoặc vuông [ ]", en: "Wrap brackets [ ]" },
		description: { vi: "Thêm cặp ngoặc [ ]", en: "Surround with [ ]" },
		badge: "[ ]",
		keywords: ["ngoặc vuông", "brackets", "[]"]
	},
	{
		id: "wrap-braces",
		group: { vi: "Dấu ngoặc", en: "Delimiters" },
		label: { vi: "Bọc ngoặc nhọn { }", en: "Wrap braces { }" },
		description: { vi: "Thêm cặp ngoặc tập hợp", en: "Surround with set braces" },
		badge: "{ }",
		keywords: ["ngoặc nhọn", "braces", "tập hợp"]
	},
	{
		id: "wrap-trap-alert",
		group: { vi: "Khối bài học", en: "Lesson callouts" },
		label: { vi: "Bọc khối lưu ý dễ nhầm", en: "Wrap in Trap Alert" },
		description: {
			vi: "Tạo hộp ::trap-alert cho đoạn đang chọn",
			en: "Wrap selection in ::trap-alert"
		},
		badge: "!",
		keywords: ["trap", "lưu ý", "cảnh báo"]
	},
	{
		id: "wrap-spoiler",
		group: { vi: "Khối bài học", en: "Lesson callouts" },
		label: { vi: "Bọc khối gợi ý đóng mở", en: "Wrap in Spoiler Hint" },
		description: {
			vi: "Ẩn lời giải hoặc gợi ý trong ::spoiler",
			en: "Hide hint inside collapsible ::spoiler"
		},
		badge: "▸",
		keywords: ["spoiler", "gợi ý", "ẩn hiện"]
	},
	{
		id: "wrap-step-walkthrough",
		group: { vi: "Khối bài học", en: "Lesson callouts" },
		label: { vi: "Bọc hướng dẫn từng bước", en: "Wrap in Step Walkthrough" },
		description: {
			vi: "Định dạng thành ::step-walkthrough",
			en: "Format selection as ::step-walkthrough"
		},
		badge: "1→2",
		keywords: ["steps", "bước giải", "walkthrough"]
	}
]
