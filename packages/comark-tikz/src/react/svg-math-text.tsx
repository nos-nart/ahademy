import { formatSvgLatexLabel } from "../tikz-2d-projector"
import { extractBalancedBlock } from "../tikz-lexer"

const UNICODE_SUB_TO_ASCII: Readonly<Record<string, string>> = {
	"₀": "0",
	"₁": "1",
	"₂": "2",
	"₃": "3",
	"₄": "4",
	"₅": "5",
	"₆": "6",
	"₇": "7",
	"₈": "8",
	"₉": "9",
	"ₐ": "a",
	"ₑ": "e",
	"ₕ": "h",
	"ᵢ": "i",
	"ⱼ": "j",
	"ₖ": "k",
	"ₗ": "l",
	"ₘ": "m",
	"ₙ": "n",
	"ₒ": "o",
	"ₚ": "p",
	"ᵣ": "r",
	"ₛ": "s",
	"ₜ": "t",
	"ᵤ": "u",
	"ᵥ": "v",
	"ₓ": "x",
	"₋": "-",
	"₊": "+"
}

const UNICODE_SUP_TO_ASCII: Readonly<Record<string, string>> = {
	"⁰": "0",
	"¹": "1",
	"²": "2",
	"³": "3",
	"⁴": "4",
	"⁵": "5",
	"⁶": "6",
	"⁷": "7",
	"⁸": "8",
	"⁹": "9",
	"⁺": "+",
	"⁻": "-",
	"ⁿ": "n",
	"ⁱ": "i"
}

const UPRIGHT_MATH_FUNCS: ReadonlySet<string> = new Set([
	"sin",
	"cos",
	"tan",
	"cot",
	"sec",
	"csc",
	"ln",
	"log",
	"exp",
	"lim",
	"max",
	"min",
	"det"
])

const UPRIGHT_SI_WORDS: ReadonlySet<string> = new Set([
	"mA",
	"uA",
	"nA",
	"kA",
	"mV",
	"uV",
	"kV",
	"mW",
	"kW",
	"MW",
	"Hz",
	"kHz",
	"MHz",
	"GHz",
	"pF",
	"nF",
	"uF",
	"mF",
	"mH",
	"uH",
	"nH",
	"LED",
	"GND",
	"VCC",
	"OUT",
	"IN",
	"AC",
	"DC"
])

const UPRIGHT_SI_SINGLE_UNITS: ReadonlySet<string> = new Set(["V", "A", "W", "F", "H", "s"])

const LOWER_GREEK_RE = /^[α-ωϕϑ]/
const BINARY_MINUS_PRECEDER_RE = /[A-Za-z0-9)\]}\u03b1-\u03c9\u0391-\u03a9\u2080-\u2089]\s*$/

export function readBracedArg(
	src: string,
	start: number
): { readonly content: string; readonly nextIndex: number } {
	let i = start
	while (i < src.length && /\s/.test(src[i] ?? "")) i += 1
	if (src[i] !== "{") {
		return { content: src[i] ?? "", nextIndex: i + 1 }
	}
	const blk = extractBalancedBlock(src, i, "{", "}")
	if (blk !== null) {
		return { content: blk.content, nextIndex: blk.endIdx }
	}
	return { content: src.slice(i + 1), nextIndex: src.length }
}

export interface SvgMathRun {
	readonly kind: "text" | "bold" | "sub" | "sup" | "upright"
	readonly text: string
	readonly italic: boolean
}

const normalizeMathPunctuation = (part: string, prevContext: string): string => {
	if (!part.includes("-")) return part
	let out = ""
	for (let i = 0; i < part.length; i += 1) {
		const ch = part[i]!
		if (ch !== "-") {
			out += ch
			continue
		}
		const before = i > 0 ? part.slice(0, i) : prevContext
		const isBinary = BINARY_MINUS_PRECEDER_RE.test(before)
		if (isBinary) {
			out = `${out.replace(/\s+$/, "")} \u2212 `
			while (i + 1 < part.length && part[i + 1] === " ") {
				i += 1
			}
		} else {
			out += "\u2212"
		}
	}
	return out
}

export function parseSvgMathRuns(
	rawText: string,
	fallbackText = rawText,
	options?: { readonly forceMath?: boolean | undefined }
): ReadonlyArray<SvgMathRun> {
	const trimmed = rawText.trim()
	const hasUnicodeScript = [...trimmed].some(
		(ch) => UNICODE_SUB_TO_ASCII[ch] !== undefined || UNICODE_SUP_TO_ASCII[ch] !== undefined
	)
	const isMath =
		options?.forceMath === true ||
		trimmed.includes("$") ||
		trimmed.includes("\\(") ||
		/\\(?:mathbf|boldsymbol|bm|mathrm|text|cdot|pi|theta|phi|alpha|beta|gamma|delta|omega|Delta|sin|cos|tan|cot|ln|log|exp|dfrac|frac|tfrac)\b/.test(
			trimmed
		) ||
		trimmed.includes("_") ||
		trimmed.includes("^") ||
		hasUnicodeScript ||
		/^[A-Za-z]'?$/.test(trimmed) ||
		/^[A-Za-z]'?\([A-Za-z0-9,'\s+-]+\)$/.test(trimmed) ||
		/\b[A-Za-z]\s*=/.test(trimmed)

	if (!isMath) {
		return [{ kind: "text", text: fallbackText, italic: false }]
	}

	const cleaned = trimmed
		.replace(/\$\$/g, "")
		.replace(/\$/g, "")
		.replace(/\\\(/g, "")
		.replace(/\\\)/g, "")
		.trim()

	const runs: Array<SvgMathRun> = []
	let buf = ""

	const flushBuf = () => {
		if (buf.length === 0) return
		const parts = buf.match(/[A-Za-z]+|[^A-Za-z]+/g) ?? [buf]
		for (let pIdx = 0; pIdx < parts.length; pIdx += 1) {
			const part = parts[pIdx]!
			const prevPart = pIdx > 0 ? parts[pIdx - 1]! : ""
			const nextPart = pIdx + 1 < parts.length ? parts[pIdx + 1]! : ""
			const prevContext =
				prevPart.length > 0
					? prevPart
					: runs.length > 0
						? (runs[runs.length - 1]!.text ?? "")
						: ""

			if (/^[A-Za-z]+$/.test(part)) {
				const isPrecededByNumber = /\d\s*$/.test(prevContext)
				const isSiSingleUnit = isPrecededByNumber && UPRIGHT_SI_SINGLE_UNITS.has(part)
				const isSiPrefixBeforeUnit =
					isPrecededByNumber &&
					(part === "k" || part === "M" || part === "m" || part === "u" || part === "n" || part === "p") &&
					/^[Ωμ]|^\\Omega\b/.test(nextPart.trim())
				const isUpright =
					UPRIGHT_MATH_FUNCS.has(part) ||
					UPRIGHT_SI_WORDS.has(part) ||
					isSiSingleUnit ||
					isSiPrefixBeforeUnit
				runs.push({ kind: isUpright ? "upright" : "text", text: part, italic: !isUpright })
			} else {
				const normalized = normalizeMathPunctuation(part, prevContext)
				runs.push({ kind: "upright", text: normalized, italic: false })
			}
		}
		buf = ""
	}

	let i = 0
	while (i < cleaned.length) {
		const ch = cleaned[i]!
		if (ch === "\\") {
			const cmdMatch = /^\\([A-Za-z]+)/.exec(cleaned.slice(i))
			if (cmdMatch !== null) {
				const cmd = cmdMatch[1]!
				const afterCmd = i + cmdMatch[0].length
				if (cmd === "mathbf" || cmd === "boldsymbol" || cmd === "bm") {
					flushBuf()
					const arg = readBracedArg(cleaned, afterCmd)
					const text = formatSvgLatexLabel(arg.content)
					if (text.length > 0) {
						runs.push({ kind: "bold", text, italic: false })
					}
					i = arg.nextIndex
					continue
				}
				if (cmd === "mathrm" || cmd === "text") {
					flushBuf()
					const arg = readBracedArg(cleaned, afterCmd)
					const text = formatSvgLatexLabel(arg.content)
					if (text.length > 0) {
						runs.push({ kind: "upright", text, italic: false })
					}
					i = arg.nextIndex
					continue
				}
				if (cmd === "cdot") {
					flushBuf()
					runs.push({ kind: "upright", text: " \u00b7 ", italic: false })
					i = afterCmd
					while (i < cleaned.length && cleaned[i] === " ") i += 1
					continue
				}
				if (UPRIGHT_MATH_FUNCS.has(cmd)) {
					flushBuf()
					runs.push({ kind: "upright", text: cmd, italic: false })
					i = afterCmd
					continue
				}
				const sym = formatSvgLatexLabel(cmdMatch[0])
				flushBuf()
				const isItalicGreek = LOWER_GREEK_RE.test(sym)
				runs.push({ kind: isItalicGreek ? "text" : "upright", text: sym, italic: isItalicGreek })
				i = afterCmd
				continue
			}
		}
		if (ch === "_" || ch === "^") {
			flushBuf()
			const kind = ch === "_" ? "sub" : "sup"
			const arg = readBracedArg(cleaned, i + 1)
			const subText = formatSvgLatexLabel(arg.content)
			if (subText.length > 0) {
				runs.push({ kind, text: subText, italic: /[A-Za-z]/.test(subText) })
			}
			i = arg.nextIndex
			continue
		}
		const mappedSub = UNICODE_SUB_TO_ASCII[ch]
		if (mappedSub !== undefined) {
			flushBuf()
			let sub = mappedSub
			while (i + 1 < cleaned.length) {
				const nextSub = UNICODE_SUB_TO_ASCII[cleaned[i + 1] ?? ""]
				if (nextSub === undefined) break
				sub += nextSub
				i += 1
			}
			runs.push({ kind: "sub", text: sub, italic: /[A-Za-z]/.test(sub) })
			i += 1
			continue
		}
		const mappedSup = UNICODE_SUP_TO_ASCII[ch]
		if (mappedSup !== undefined) {
			flushBuf()
			let sup = mappedSup
			while (i + 1 < cleaned.length) {
				const nextSup = UNICODE_SUP_TO_ASCII[cleaned[i + 1] ?? ""]
				if (nextSup === undefined) break
				sup += nextSup
				i += 1
			}
			runs.push({ kind: "sup", text: sup, italic: /[A-Za-z]/.test(sup) })
			i += 1
			continue
		}
		if (ch !== "{" && ch !== "}") {
			buf += ch
		}
		i += 1
	}
	flushBuf()
	return runs.length > 0 ? runs : [{ kind: "text", text: fallbackText, italic: false }]
}

export function SvgMathText({
	text,
	fallbackText,
	forceMath
}: {
	readonly text: string
	readonly fallbackText?: string | undefined
	readonly forceMath?: boolean | undefined
}) {
	const runs = parseSvgMathRuns(text, fallbackText ?? text, { forceMath })
	return (
		<>
			{runs.map((run, idx) => {
				if (run.kind === "sub") {
					return (
						<tspan
							key={idx}
							baselineShift="sub"
							fontSize="74%"
							fontStyle={run.italic ? "italic" : "normal"}
						>
							{run.text}
						</tspan>
					)
				}
				if (run.kind === "sup") {
					return (
						<tspan
							key={idx}
							baselineShift="super"
							fontSize="74%"
							fontStyle={run.italic ? "italic" : "normal"}
						>
							{run.text}
						</tspan>
					)
				}
				if (run.kind === "bold") {
					return (
						<tspan key={idx} fontWeight={700} fontStyle="normal">
							{run.text}
						</tspan>
					)
				}
				return (
					<tspan key={idx} fontStyle={run.italic ? "italic" : "normal"}>
						{run.text}
					</tspan>
				)
			})}
		</>
	)
}
