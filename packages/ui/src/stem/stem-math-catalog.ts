export type StemLocale = "vi" | "en"

export type StemMathCategory =
	| "calculus"
	| "algebra"
	| "trigonometry"
	| "linear_algebra"
	| "chemistry"
	| "symbols"
	| "visual_blocks"

export type StemMathCommandKind =
	| "inline-math"
	| "display-math"
	| "math-atom"
	| "matrix"
	| "block"

export type StemMathOperatorTrigger = "/" | "^" | "_"

export type MathCompletionTriggerKind =
	| "backslash"
	| "keyword"
	| "prose-keyword"
	| "operator"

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
	readonly bareProseTriggers?: ReadonlyArray<string> | undefined
	readonly operatorTrigger?: StemMathOperatorTrigger | undefined
	readonly previewKind: StemMathPreviewKind
	readonly previewGlyph: string
	readonly signature: string
	readonly kind: StemMathCommandKind
	readonly rawTemplate: string
	readonly wrapBaseToken?: boolean | undefined
	readonly excludeFromPalette?: boolean | undefined
}

export const STEM_MATH_CATEGORY_ORDER: ReadonlyArray<StemMathCategory> = [
	"algebra",
	"calculus",
	"trigonometry",
	"linear_algebra",
	"chemistry",
	"symbols",
	"visual_blocks"
]

export const STEM_MATH_CATEGORY_LABELS = {
	vi: {
		calculus: "Giải tích",
		algebra: "Đại số",
		trigonometry: "Lượng giác",
		linear_algebra: "Ma trận",
		chemistry: "Hóa học",
		symbols: "Ký hiệu",
		visual_blocks: "Đồ thị"
	},
	en: {
		calculus: "Calculus",
		algebra: "Algebra",
		trigonometry: "Trigonometry",
		linear_algebra: "Linear Algebra",
		chemistry: "Chemistry",
		symbols: "Symbols",
		visual_blocks: "Visual Blocks"
	}
} as const satisfies Record<StemLocale, Record<StemMathCategory, string>>

export const STEM_MATH_CATEGORY_ACCENT = {
	calculus: "bg-math-command",
	algebra: "bg-math-num",
	trigonometry: "bg-math-fn",
	linear_algebra: "bg-math-var",
	chemistry: "bg-success",
	symbols: "bg-math-delim",
	visual_blocks: "bg-accent-ink"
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

export function parseStemMathTemplate(
	rawTemplate: string
): ParsedStemMathTemplate {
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
				const slotIndex = Number.parseInt(
					rawTemplate.slice(i + 2, digitEnd),
					10
				)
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
		rawTemplate:
			"\\begin{cases} ${1:x} & ${2:x \\ge 0} \\\\ ${3:-x} & ${4:x < 0} \\end{cases}"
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
		rawTemplate:
			"\\begin{pmatrix} ${1:1} & ${2:0} \\\\ ${3:0} & ${4:1} \\end{pmatrix}"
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
		rawTemplate:
			"\\begin{bmatrix} ${1:a} & ${2:b} \\\\ ${3:c} & ${4:d} \\end{bmatrix}"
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
		id: "delta",
		label: { vi: "Delta", en: "Delta" },
		category: "symbols",
		triggers: ["delta"],
		bareProseTriggers: ["delta"],
		previewKind: "glyph",
		previewGlyph: "Δ",
		signature: "\\Delta",
		kind: "math-atom",
		rawTemplate: "\\Delta"
	},
	{
		id: "lambda",
		label: { vi: "Lambda", en: "Lambda" },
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
		id: "omega",
		label: { vi: "Omega", en: "Omega" },
		category: "symbols",
		triggers: ["omega"],
		bareProseTriggers: ["omega"],
		previewKind: "glyph",
		previewGlyph: "Ω",
		signature: "\\Omega",
		kind: "math-atom",
		rawTemplate: "\\Omega"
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
		id: "math-3d",
		label: { vi: "Hình học 3D", en: "3D Geometry Block" },
		category: "visual_blocks",
		triggers: ["math-3d", "pyramid"],
		bareProseTriggers: ["math-3d"],
		previewKind: "glyph",
		previewGlyph: "3D",
		signature: "```math-3d",
		kind: "block",
		rawTemplate:
			'```math-3d\n{"_tag":"math-3d","preset":"pyramid_sabcd"}\n```'
	},
	{
		id: "chem-2d",
		label: { vi: "Cấu trúc phân tử 2D", en: "2D Chemical Structure" },
		category: "visual_blocks",
		triggers: ["chem-2d", "molecule", "smiles"],
		bareProseTriggers: ["chem-2d"],
		previewKind: "glyph",
		previewGlyph: "2D",
		signature: "```chem-2d",
		kind: "block",
		rawTemplate:
			'```chem-2d\n{"_tag":"chem-2d","smiles":"CCO","label":"Ethanol"}\n```'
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

export function getStemMathCommandById(
	id: string
): StemMathCommand | undefined {
	return COMMAND_BY_ID.get(id)
}

interface RankedCommand {
	readonly command: StemMathCommand
	readonly score: number
	readonly order: number
}

function rankCommandForQuery(
	command: StemMathCommand,
	query: string,
	allowSubstring: boolean
): number | null {
	const primaryTrigger = command.triggers[0]?.toLowerCase()
	if (command.id.toLowerCase() === query || primaryTrigger === query) {
		return 0
	}
	for (let i = 1; i < command.triggers.length; i += 1) {
		const trigger = command.triggers[i]?.toLowerCase()
		if (trigger === query) {
			return 1
		}
	}
	if (primaryTrigger !== undefined && primaryTrigger.startsWith(query)) {
		return 2
	}
	for (let i = 1; i < command.triggers.length; i += 1) {
		const trigger = command.triggers[i]?.toLowerCase()
		if (trigger !== undefined && trigger.startsWith(query)) {
			return 3
		}
	}
	if (!allowSubstring) {
		return null
	}
	for (const trigger of command.triggers) {
		if (trigger.toLowerCase().includes(query)) {
			return 4
		}
	}
	const enLabel = command.label.en.toLowerCase()
	const viLabel = command.label.vi.toLowerCase()
	if (enLabel.startsWith(query) || viLabel.startsWith(query)) {
		return 5
	}
	if (enLabel.includes(query) || viLabel.includes(query)) {
		return 6
	}
	return null
}

function rankBareProseCommand(
	command: StemMathCommand,
	query: string
): number | null {
	const triggers = command.bareProseTriggers
	if (triggers === undefined || triggers.length === 0) {
		return null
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

export function filterStemMathCommands(
	trigger: MathCompletionMatch,
	limit = 8
): ReadonlyArray<StemMathCommand> {
	if (trigger.kind === "operator") {
		if (trigger.operator === undefined) {
			return []
		}
		return STEM_MATH_COMMANDS.filter(
			(cmd) => cmd.operatorTrigger === trigger.operator
		).slice(0, limit)
	}

	const q = trigger.query.trim().toLowerCase()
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
		const ranked: Array<RankedCommand> = []
		for (let order = 0; order < STEM_MATH_COMMANDS.length; order += 1) {
			const command = STEM_MATH_COMMANDS[order]
			if (command === undefined) {
				continue
			}
			const score = rankBareProseCommand(command, q)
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
		const score = rankCommandForQuery(command, q, allowSubstring)
		if (score !== null) {
			ranked.push({ command, score, order })
		}
	}

	ranked.sort((a, b) => a.score - b.score || a.order - b.order)
	return ranked.slice(0, limit).map((entry) => entry.command)
}
