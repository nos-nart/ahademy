import {
	decodeStemBlockFence,
	splitStreamingStemMarkdown,
	type StemBlockSpec
} from "@ahademy/domain"
import { Effect } from "effect"
import { memo, type ReactNode, useState } from "react"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import {
	type Math3DProjectionResult,
	projectMath3DToSvg
} from "./math-3d-projector"
import {
	defaultStemRenderCache,
	type StemRenderCache
} from "./stem-lru-cache"
import {
	getMatrixBracketPath,
	normalizeStemLatexCommands,
	parseMatrixEnvAt,
	readBigOpLimits,
	readBracedGroup,
	readScriptOperand,
	STEM_BIG_OP_GLYPHS,
	STEM_UPRIGHT_FUNCTIONS,
	type StemMatrixEnv,
	tokenizePlainMathRun
} from "./stem-math-tokens"

const FENCE_SPLIT_REGEX =
	/```(math-2d|math-3d|chem-2d|bio-diagram|cs-graph)\s*\n([\s\S]*?)```/g

const PROSE_TOKEN_REGEX =
	/(!\[([^\]]*)\]\(([^)\s]+)\)|\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g

const LATIN_VAR_REGEX = /^[A-Za-z]+$/

function renderMatrixBracketSvg(
	env: StemMatrixEnv,
	side: "left" | "right",
	key: string
): ReactNode {
	const d = getMatrixBracketPath(env, side)
	if (d === null) {
		return null
	}
	return (
		<svg
			key={key}
			aria-hidden="true"
			viewBox="0 0 8 40"
			preserveAspectRatio="none"
			className="block w-[7px] shrink-0 text-math-delim"
		>
			<path
				d={d}
				fill="none"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	)
}

function renderPlainMathRun(
	text: string,
	keyPrefix: string,
	inUprightText: boolean
): Array<ReactNode> {
	if (inUprightText) {
		return [text]
	}
	const parts: Array<ReactNode> = []
	let idx = 0
	for (const token of tokenizePlainMathRun(text)) {
		if (token.kind === "plain") {
			parts.push(token.text)
			continue
		}
		if (token.kind === "num") {
			parts.push(
				<span
					key={`${keyPrefix}-num-${idx++}`}
					className="not-italic text-math-num"
				>
					{token.text}
				</span>
			)
		} else if (token.kind === "var") {
			parts.push(
				<span
					key={`${keyPrefix}-var-${idx++}`}
					className={
						LATIN_VAR_REGEX.test(token.text)
							? "italic text-math-var"
							: "not-italic text-math-var"
					}
				>
					{token.text}
				</span>
			)
		} else if (token.kind === "op") {
			parts.push(
				<span
					key={`${keyPrefix}-op-${idx++}`}
					className="not-italic text-math-op"
				>
					{token.text}
				</span>
			)
		} else {
			parts.push(
				<span
					key={`${keyPrefix}-del-${idx++}`}
					className="not-italic text-math-delim"
				>
					{token.text}
				</span>
			)
		}
	}
	return parts
}

export function renderFormattedLatexNodes(
	formula: string,
	keyPrefix: string,
	inUprightText = false
): Array<ReactNode> {
	const cleaned = normalizeStemLatexCommands(formula)
	const nodes: Array<ReactNode> = []
	let i = 0
	let keyCounter = 0

	while (i < cleaned.length) {
		const rem = cleaned.slice(i)

		const envParsed = parseMatrixEnvAt(cleaned, i)
		if (envParsed !== null) {
			const colCount = Math.max(
				1,
				...envParsed.rows.map((row) => row.length)
			)
			const matrixKey = `${keyPrefix}-mat-${keyCounter++}`
			nodes.push(
				<span
					key={matrixKey}
					data-math-matrix={envParsed.env}
					className="mx-1 inline-flex max-w-full items-stretch align-middle not-italic"
				>
					{renderMatrixBracketSvg(envParsed.env, "left", `${matrixKey}-lb`)}
					<span
						className={
							envParsed.env === "cases"
								? "inline-grid items-center justify-items-start gap-x-3 gap-y-1 px-1.5 py-0.5"
								: "inline-grid items-center justify-items-center gap-x-2.5 gap-y-1 px-1.5 py-0.5"
						}
						style={{
							gridTemplateColumns: `repeat(${colCount}, minmax(0, auto))`
						}}
					>
						{envParsed.rows.flatMap((row, rIdx) =>
							Array.from({ length: colCount }, (_, cIdx) => (
								<span
									key={`${matrixKey}-r${rIdx}-c${cIdx}`}
									className="whitespace-nowrap"
								>
									{renderFormattedLatexNodes(
										row[cIdx] ?? "",
										`${matrixKey}-cell-${rIdx}-${cIdx}`,
										inUprightText
									)}
								</span>
							))
						)}
					</span>
					{renderMatrixBracketSvg(envParsed.env, "right", `${matrixKey}-rb`)}
				</span>
			)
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
			const opKey = `${keyPrefix}-bigop-${keyCounter++}`
			nodes.push(
				<span
					key={opKey}
					data-math-bigop={opName}
					className="mx-0.5 inline-flex flex-col items-center justify-center align-middle leading-none not-italic"
				>
					{limits.upper !== null ? (
						<span className="text-[0.68em] leading-tight">
							{renderFormattedLatexNodes(limits.upper, `${opKey}-up`, false)}
						</span>
					) : null}
					<span
						className={
							opName === "lim"
								? "font-sans text-[0.95em] font-semibold not-italic text-math-command"
								: "text-[1.25em] leading-none not-italic text-math-command"
						}
					>
						{glyph}
					</span>
					{limits.lower !== null ? (
						<span className="text-[0.68em] leading-tight">
							{renderFormattedLatexNodes(limits.lower, `${opKey}-lo`, false)}
						</span>
					) : null}
				</span>
			)
			i = limits.nextIndex
			continue
		}

		const opNameMatch = rem.match(/^\\operatorname\s*\{/)
		if (opNameMatch !== null) {
			const braceIdx = i + opNameMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-op-${keyCounter++}`}
					data-math-fn={innerStr}
					className="not-italic text-math-fn"
				>
					{renderFormattedLatexNodes(
						innerStr,
						`${keyPrefix}-opi-${keyCounter}`,
						true
					)}
				</span>
			)
			i = afterIdx
			continue
		}

		// Handle \mathrm{...} or \text{...} as upright bold sans-serif text
		const uprightMatch = rem.match(/^\\(?:mathrm|text)\s*\{/)
		if (uprightMatch !== null) {
			const braceIdx = i + uprightMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-rm-${keyCounter++}`}
					className="not-italic font-bold text-foreground"
				>
					{renderFormattedLatexNodes(
						innerStr,
						`${keyPrefix}-rmi-${keyCounter}`,
						true
					)}
				</span>
			)
			i = afterIdx
			continue
		}

		// Handle \mathbf{...}
		const boldMatch = rem.match(/^\\mathbf\s*\{/)
		if (boldMatch !== null) {
			const braceIdx = i + boldMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-bf-${keyCounter++}`}
					className="not-italic font-bold text-foreground"
				>
					{renderFormattedLatexNodes(
						innerStr,
						`${keyPrefix}-bfi-${keyCounter}`,
						true
					)}
				</span>
			)
			i = afterIdx
			continue
		}

		// Handle \overline{...} or \bar{...}
		const overlineMatch = rem.match(/^\\(?:overline|bar)\s*\{/)
		if (overlineMatch !== null) {
			const braceIdx = i + overlineMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-ovl-${keyCounter++}`}
					className="overline"
				>
					{renderFormattedLatexNodes(
						innerStr,
						`${keyPrefix}-ovli-${keyCounter}`,
						inUprightText
					)}
				</span>
			)
			i = afterIdx
			continue
		}

		// Handle \overrightarrow{...} or \vec{...} with an inline SVG arrow above the expression
		const vecMatch = rem.match(/^\\(?:overrightarrow|vec)\s*\{/)
		if (vecMatch !== null) {
			const braceIdx = i + vecMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-vec-${keyCounter++}`}
					data-math-vec={innerStr}
					className="relative mx-[0.04em] inline-flex flex-col items-center align-baseline leading-none"
				>
					<svg
						aria-hidden="true"
						viewBox="0 0 24 6"
						preserveAspectRatio="none"
						className="-mb-[0.08em] h-[0.34em] w-full min-w-[0.75em] overflow-visible text-current"
					>
						<path
							d="M0 3 H22 M17.5 0.7 L23 3 L17.5 5.3"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.9"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
					<span>
						{renderFormattedLatexNodes(
							innerStr,
							`${keyPrefix}-veci-${keyCounter}`,
							inUprightText
						)}
					</span>
				</span>
			)
			i = afterIdx
			continue
		}

		// Handle \widehat{...} or \hat{...} with an inline SVG angle hat above the expression
		const hatMatch = rem.match(/^\\(?:widehat|hat)\s*\{/)
		if (hatMatch !== null) {
			const braceIdx = i + hatMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-hat-${keyCounter++}`}
					data-math-hat={innerStr}
					className="relative mx-[0.04em] inline-flex flex-col items-center align-baseline leading-none"
				>
					<svg
						aria-hidden="true"
						viewBox="0 0 24 6"
						preserveAspectRatio="none"
						className="-mb-[0.08em] h-[0.32em] w-full min-w-[0.75em] overflow-visible text-current"
					>
						<path
							d="M1 5.2 L12 0.8 L23 5.2"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.8"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
					<span>
						{renderFormattedLatexNodes(
							innerStr,
							`${keyPrefix}-hati-${keyCounter}`,
							inUprightText
						)}
					</span>
				</span>
			)
			i = afterIdx
			continue
		}

		// Handle escaped literal braces \{ and \}
		const escapedBraceMatch = rem.match(/^\\([{}])/)
		if (escapedBraceMatch !== null) {
			nodes.push(
				<span
					key={`${keyPrefix}-ebr-${keyCounter++}`}
					className="not-italic text-math-delim"
				>
					{escapedBraceMatch[1] ?? ""}
				</span>
			)
			i += 2
			continue
		}

		// Handle \dfrac{num}{den} or \frac{num}{den}
		const fracMatch = rem.match(/^\\d?frac\s*\{/)
		if (fracMatch !== null) {
			const firstBraceIdx = i + fracMatch[0].length - 1
			const [numStr, afterNumIdx] = readBracedGroup(cleaned, firstBraceIdx)
			let denStart = afterNumIdx
			while (denStart < cleaned.length && cleaned[denStart] === " ") {
				denStart += 1
			}
			if (cleaned[denStart] === "{") {
				const [denStr, afterDenIdx] = readBracedGroup(cleaned, denStart)
				nodes.push(
					<span
						key={`${keyPrefix}-frac-${keyCounter++}`}
						className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.88em] leading-tight not-italic"
					>
						<span className="border-b border-math-delim px-1">
							{renderFormattedLatexNodes(
								numStr,
								`${keyPrefix}-fn-${keyCounter}`,
								inUprightText
							)}
						</span>
						<span className="px-1">
							{renderFormattedLatexNodes(
								denStr,
								`${keyPrefix}-fd-${keyCounter}`,
								inUprightText
							)}
						</span>
					</span>
				)
				i = afterDenIdx
				continue
			}
		}

		const binomMatch = rem.match(/^\\binom\s*\{/)
		if (binomMatch !== null) {
			const firstBraceIdx = i + binomMatch[0].length - 1
			const [topStr, afterTopIdx] = readBracedGroup(cleaned, firstBraceIdx)
			let botStart = afterTopIdx
			while (botStart < cleaned.length && cleaned[botStart] === " ") {
				botStart += 1
			}
			if (cleaned[botStart] === "{") {
				const [botStr, afterBotIdx] = readBracedGroup(cleaned, botStart)
				const binomKey = `${keyPrefix}-binom-${keyCounter++}`
				nodes.push(
					<span
						key={binomKey}
						data-math-binom="true"
						className="mx-0.5 inline-flex items-center align-middle not-italic"
					>
						<span className="text-[1.35em] leading-none text-math-delim">(</span>
						<span className="inline-flex flex-col items-center px-0.5 text-[0.82em] leading-tight">
							<span>
								{renderFormattedLatexNodes(
									topStr,
									`${binomKey}-top`,
									inUprightText
								)}
							</span>
							<span>
								{renderFormattedLatexNodes(
									botStr,
									`${binomKey}-bot`,
									inUprightText
								)}
							</span>
						</span>
						<span className="text-[1.35em] leading-none text-math-delim">)</span>
					</span>
				)
				i = afterBotIdx
				continue
			}
		}

		const nthSqrtMatch = rem.match(/^\\sqrt\s*\[([^\]]*)\]\s*\{/)
		if (nthSqrtMatch !== null) {
			const indexStr = nthSqrtMatch[1] ?? ""
			const braceIdx = i + nthSqrtMatch[0].length - 1
			const [radStr, afterRadIdx] = readBracedGroup(cleaned, braceIdx)
			const rootKey = `${keyPrefix}-nroot-${keyCounter++}`
			nodes.push(
				<span
					key={rootKey}
					data-math-nthroot={indexStr}
					className="inline-flex items-baseline not-italic"
				>
					<sup className="-mr-[0.12em] text-[0.68em] leading-none">
						{renderFormattedLatexNodes(
							indexStr,
							`${rootKey}-idx`,
							inUprightText
						)}
					</sup>
					<span className="text-math-command">√</span>
					<span className="border-t border-math-delim px-0.5 leading-tight">
						{renderFormattedLatexNodes(
							radStr,
							`${rootKey}-rad`,
							inUprightText
						)}
					</span>
				</span>
			)
			i = afterRadIdx
			continue
		}

		const sqrtMatch = rem.match(/^\\sqrt\s*\{/)
		if (sqrtMatch !== null) {
			const braceIdx = i + sqrtMatch[0].length - 1
			const [radStr, afterRadIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-sqrt-${keyCounter++}`}
					className="inline-flex items-baseline not-italic"
				>
					<span className="text-math-command">√</span>
					<span className="border-t border-math-delim px-0.5 leading-tight">
						{renderFormattedLatexNodes(
							radStr,
							`${keyPrefix}-sq-${keyCounter}`,
							inUprightText
						)}
					</span>
				</span>
			)
			i = afterRadIdx
			continue
		}

		const fnMatch = rem.match(/^\\([a-zA-Z]+)(?![A-Za-z])/)
		if (fnMatch !== null) {
			const fnName = fnMatch[1] ?? ""
			if (STEM_UPRIGHT_FUNCTIONS.has(fnName)) {
				nodes.push(
					<span
						key={`${keyPrefix}-fn-${keyCounter++}`}
						data-math-fn={fnName}
						className="not-italic text-math-fn"
					>
						{fnName}
					</span>
				)
				i += fnMatch[0].length
				continue
			}
		}

		// Handle empty base "{}" before subscript/superscript (e.g. {}_Z^AX)
		if (cleaned[i] === "{" && cleaned[i + 1] === "}") {
			i += 2
			continue
		}

		// Handle standalone brace group {t} -> render inner
		if (cleaned[i] === "{") {
			const [inner, nextIdx] = readBracedGroup(cleaned, i)
			nodes.push(
				...renderFormattedLatexNodes(
					inner,
					`${keyPrefix}-grp-${keyCounter++}`,
					inUprightText
				)
			)
			i = nextIdx
			continue
		}

		// Handle subscript _ (including vertically stacked _{sub}^{sup})
		if (cleaned[i] === "_" && i + 1 < cleaned.length) {
			const [subStr, afterSubIdx] = readScriptOperand(cleaned, i + 1)
			if (cleaned[afterSubIdx] === "^" && afterSubIdx + 1 < cleaned.length) {
				const [supStr, afterSupIdx] = readScriptOperand(
					cleaned,
					afterSubIdx + 1
				)
				nodes.push(
					<span
						key={`${keyPrefix}-subsup-${keyCounter++}`}
						className="mx-[0.05em] inline-flex flex-col items-end justify-center align-middle text-[0.72em] leading-[1.05] not-italic"
					>
						<span>
							{renderFormattedLatexNodes(
								supStr,
								`${keyPrefix}-sp-${keyCounter}`,
								inUprightText
							)}
						</span>
						<span>
							{renderFormattedLatexNodes(
								subStr,
								`${keyPrefix}-sb-${keyCounter}`,
								inUprightText
							)}
						</span>
					</span>
				)
				i = afterSupIdx
				continue
			}
			nodes.push(
				<sub key={`${keyPrefix}-sub-${keyCounter++}`} className="not-italic">
					{renderFormattedLatexNodes(
						subStr,
						`${keyPrefix}-sb-${keyCounter}`,
						inUprightText
					)}
				</sub>
			)
			i = afterSubIdx
			continue
		}

		// Handle superscript ^ (including vertically stacked ^{sup}_{sub})
		if (cleaned[i] === "^" && i + 1 < cleaned.length) {
			const [supStr, afterSupIdx] = readScriptOperand(cleaned, i + 1)
			if (cleaned[afterSupIdx] === "_" && afterSupIdx + 1 < cleaned.length) {
				const [subStr, afterSubIdx] = readScriptOperand(
					cleaned,
					afterSupIdx + 1
				)
				nodes.push(
					<span
						key={`${keyPrefix}-supsub-${keyCounter++}`}
						className="mx-[0.05em] inline-flex flex-col items-end justify-center align-middle text-[0.72em] leading-[1.05] not-italic"
					>
						<span>
							{renderFormattedLatexNodes(
								supStr,
								`${keyPrefix}-sp-${keyCounter}`,
								inUprightText
							)}
						</span>
						<span>
							{renderFormattedLatexNodes(
								subStr,
								`${keyPrefix}-sb-${keyCounter}`,
								inUprightText
							)}
						</span>
					</span>
				)
				i = afterSubIdx
				continue
			}
			nodes.push(
				<sup key={`${keyPrefix}-sup-${keyCounter++}`} className="not-italic">
					{renderFormattedLatexNodes(
						supStr,
						`${keyPrefix}-sp-${keyCounter}`,
						inUprightText
					)}
				</sup>
			)
			i = afterSupIdx
			continue
		}

		// Plain character run up to next special token
		let runEnd = i + 1
		while (
			runEnd < cleaned.length &&
			cleaned[runEnd] !== "\\" &&
			cleaned[runEnd] !== "{" &&
			cleaned[runEnd] !== "_" &&
			cleaned[runEnd] !== "^"
		) {
			runEnd += 1
		}
		if (cleaned[i] === "\\") {
			const cmdMatch = cleaned.slice(i).match(/^\\([a-zA-Z]+)/)
			if (cmdMatch !== null) {
				nodes.push(
					<span
						key={`${keyPrefix}-cmd-${keyCounter++}`}
						className="not-italic text-math-command"
					>
						{cmdMatch[1] ?? ""}
					</span>
				)
				i += cmdMatch[0].length
				continue
			}
		}
		nodes.push(
			...renderPlainMathRun(
				cleaned.slice(i, runEnd),
				`${keyPrefix}-run-${keyCounter++}`,
				inUprightText
			)
		)
		i = runEnd
	}

	return nodes
}

const HTML_ENTITY_DECODE_MAP = new Map<string, string>([
	["amp", "&"],
	["lt", "<"],
	["gt", ">"],
	["quot", '"'],
	["apos", "'"],
	["colon", ":"],
	["sol", "/"],
	["bsol", "\\"],
	["tab", "\t"],
	["newline", "\n"]
])

const decodeMarkdownUrlEntities = (raw: string): string => {
	let current = raw
	for (let pass = 0; pass < 6; pass += 1) {
		const next = current
			.replace(/&#x([0-9a-f]+);?/gi, (match, hex: string) => {
				const code = Number.parseInt(hex, 16)
				return Number.isInteger(code) && code >= 0 && code <= 0x10ffff
					? String.fromCodePoint(code)
					: match
			})
			.replace(/&#(\d+);?/g, (match, dec: string) => {
				const code = Number.parseInt(dec, 10)
				return Number.isInteger(code) && code >= 0 && code <= 0x10ffff
					? String.fromCodePoint(code)
					: match
			})
			.replace(/&([a-z]+);?/gi, (match, name: string) => {
				const mapped = HTML_ENTITY_DECODE_MAP.get(name.toLowerCase())
				return mapped ?? match
			})
		if (next === current) {
			break
		}
		current = next
	}
	return current
}

const isPrivateOrMetadataImageHost = (hostname: string): boolean => {
	const lower = hostname.toLowerCase().replace(/^\[|\]$/g, "")
	if (
		lower === "localhost" ||
		lower === "127.0.0.1" ||
		lower === "0.0.0.0" ||
		lower === "::1" ||
		lower === "::" ||
		lower === "metadata" ||
		lower === "metadata.google.internal" ||
		lower.endsWith(".internal") ||
		lower.endsWith(".local")
	) {
		return true
	}
	if (
		lower.startsWith("169.254.") ||
		lower.startsWith("10.") ||
		lower.startsWith("192.168.") ||
		lower.startsWith("fe80:") ||
		/^172\.(?:1[6-9]|2\d|3[01])\./.test(lower)
	) {
		return true
	}
	return false
}

function stripAsciiControlCharacters(input: string): string {
	let output = ""
	for (let index = 0; index < input.length; index += 1) {
		const code = input.charCodeAt(index)
		if (code <= 31 || code === 127) {
			continue
		}
		output += input[index]
	}
	return output
}

export function sanitizeStemMarkdownUrl(
	rawUrl: string,
	mode: "link" | "image"
): string | null {
	const strippedControls = stripAsciiControlCharacters(rawUrl.trim())
	if (strippedControls.length === 0) {
		return null
	}
	let decoded = strippedControls
	try {
		decoded = decodeURIComponent(strippedControls)
	} catch {
		decoded = strippedControls
	}
	const unescaped = stripAsciiControlCharacters(
		decodeMarkdownUrlEntities(decoded)
	).trim()
	if (unescaped.length === 0) {
		return null
	}

	if (mode === "link" && unescaped.startsWith("#")) {
		return strippedControls
	}

	if (unescaped.startsWith("/") && !unescaped.startsWith("//") && !unescaped.startsWith("/\\")) {
		return strippedControls
	}

	const schemeProbe = unescaped.replace(/\s+/g, "").toLowerCase()
	if (
		schemeProbe.startsWith("javascript:") ||
		schemeProbe.startsWith("vbscript:") ||
		schemeProbe.startsWith("file:") ||
		schemeProbe.startsWith("blob:")
	) {
		return null
	}

	if (schemeProbe.startsWith("data:")) {
		if (mode !== "image") {
			return null
		}
		const safeRasterMatch =
			/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(
				strippedControls
			)
		return safeRasterMatch ? strippedControls : null
	}

	if (mode === "link" && schemeProbe.startsWith("mailto:")) {
		return /^mailto:[^\s<>"]+$/i.test(strippedControls)
			? strippedControls
			: null
	}

	let parsed: URL
	try {
		parsed = new URL(unescaped)
	} catch {
		return null
	}
	if (parsed.username.length > 0 || parsed.password.length > 0) {
		return null
	}
	if (parsed.protocol !== "https:") {
		return null
	}
	if (isPrivateOrMetadataImageHost(parsed.hostname)) {
		return null
	}
	return parsed.href
}

const INLINE_PROSE_FORMAT_REGEX =
	/(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|`[^`\n]+?`)/g

function renderInlineMarkdownText(
	plainText: string,
	keyPrefix: string
): Array<ReactNode> {
	if (
		!plainText.includes("*") &&
		!plainText.includes("`")
	) {
		return [plainText]
	}
	const out: Array<ReactNode> = []
	let cursor = 0
	let tokenIndex = 0
	for (const match of plainText.matchAll(INLINE_PROSE_FORMAT_REGEX)) {
		const start = match.index ?? 0
		if (start > cursor) {
			out.push(plainText.slice(cursor, start))
		}
		const raw = match[0] ?? ""
		if (raw.startsWith("**") && raw.endsWith("**") && raw.length > 4) {
			out.push(
				<strong
					key={`${keyPrefix}-b-${tokenIndex++}`}
					className="font-semibold text-foreground"
				>
					{raw.slice(2, -2)}
				</strong>
			)
		} else if (raw.startsWith("*") && raw.endsWith("*") && raw.length > 2) {
			out.push(
				<em key={`${keyPrefix}-em-${tokenIndex++}`} className="italic">
					{raw.slice(1, -1)}
				</em>
			)
		} else if (raw.startsWith("`") && raw.endsWith("`") && raw.length > 2) {
			out.push(
				<code
					key={`${keyPrefix}-code-${tokenIndex++}`}
					className="rounded-sm border border-border/70 bg-muted/60 px-1 py-0.5 font-mono text-[0.9em] text-foreground"
				>
					{raw.slice(1, -1)}
				</code>
			)
		} else {
			out.push(raw)
		}
		cursor = start + raw.length
	}
	if (cursor < plainText.length) {
		out.push(plainText.slice(cursor))
	}
	return out
}

function renderProseWithMathAndImages(
	text: string,
	prefix: string
): Array<ReactNode> {
	const elements: Array<ReactNode> = []
	let lastIndex = 0
	let count = 0

	for (const match of text.matchAll(PROSE_TOKEN_REGEX)) {
		const matchIndex = match.index ?? 0
		if (matchIndex > lastIndex) {
			elements.push(
				...renderInlineMarkdownText(
					text.slice(lastIndex, matchIndex),
					`${prefix}-txt-${count++}`
				)
			)
		}
		const token = match[0] ?? ""
		const imgAlt = match[2]
		const imgSrc = match[3]

		if (token.startsWith("![") && imgSrc !== undefined) {
			const safeSrc = sanitizeStemMarkdownUrl(imgSrc, "image")
			if (safeSrc !== null) {
				elements.push(
					<figure
						key={`${prefix}-img-${count++}`}
						className="my-3 flex flex-col items-center"
					>
						<img
							src={safeSrc}
							alt={imgAlt ?? "Hình minh họa"}
							loading="lazy"
							referrerPolicy="no-referrer"
							className="max-h-72 max-w-full rounded border border-border bg-card p-2 object-contain"
						/>
					</figure>
				)
			}
		} else if (token.startsWith("$$") && token.endsWith("$$")) {
			const formula = token.slice(2, -2).trim()
			elements.push(
				<div
					key={`${prefix}-disp-${count++}`}
					className="my-2 max-w-full overflow-x-auto font-serif text-[1.05em] font-semibold not-italic text-foreground"
					data-math-display={formula}
				>
					{renderFormattedLatexNodes(formula, `${prefix}-d-${count}`)}
				</div>
			)
		} else if (token.startsWith("$") && token.endsWith("$")) {
			const formula = token.slice(1, -1).trim()
			elements.push(
				<span
					key={`${prefix}-inl-${count++}`}
					className="inline-flex max-w-full items-center overflow-x-auto align-middle font-sans font-bold not-italic text-foreground"
					data-math-inline={formula}
				>
					{renderFormattedLatexNodes(formula, `${prefix}-i-${count}`)}
				</span>
			)
		}
		lastIndex = matchIndex + token.length
	}

	if (lastIndex < text.length) {
		elements.push(
			...renderInlineMarkdownText(
				text.slice(lastIndex),
				`${prefix}-tail-${count++}`
			)
		)
	}

	return elements
}

const computeArrowheadPoints = (
	x1: number,
	y1: number,
	x2: number,
	y2: number,
	size = 7
): string | null => {
	const dx = x2 - x1
	const dy = y2 - y1
	const len = Math.hypot(dx, dy)
	if (len < 1) {
		return null
	}
	const ux = dx / len
	const uy = dy / len
	const baseX = x2 - ux * size
	const baseY = y2 - uy * size
	const halfWidth = size * 0.48
	const leftX = (baseX - uy * halfWidth).toFixed(2)
	const leftY = (baseY + ux * halfWidth).toFixed(2)
	const rightX = (baseX + uy * halfWidth).toFixed(2)
	const rightY = (baseY - ux * halfWidth).toFixed(2)
	return `${x2.toFixed(2)},${y2.toFixed(2)} ${leftX},${leftY} ${rightX},${rightY}`
}

type MathToken =
	| { readonly kind: "num"; readonly value: number }
	| { readonly kind: "var"; readonly name: "x" | "y" }
	| { readonly kind: "op"; readonly op: "+" | "-" | "*" | "/" | "^" }
	| { readonly kind: "lparen" }
	| { readonly kind: "rparen" }
	| {
			readonly kind: "fn"
			readonly name:
				| "sin"
				| "cos"
				| "tan"
				| "sqrt"
				| "abs"
				| "ln"
				| "log"
				| "exp"
	  }

const tokenizeMathExpression = (
	rawExpression: string
): ReadonlyArray<MathToken> | null => {
	const stripped = rawExpression
		.replace(/^\s*(?:z|y|f\s*\(\s*x(?:\s*,\s*y)?\s*\))\s*=\s*/i, "")
		.replace(/\*\*/g, "^")
		.trim()
	if (stripped.length === 0) {
		return null
	}
	const rawTokens: Array<MathToken> = []
	let idx = 0
	while (idx < stripped.length) {
		const ch = stripped[idx]
		if (ch === undefined) {
			break
		}
		if (/\s/u.test(ch)) {
			idx += 1
			continue
		}
		if (/[0-9.]/u.test(ch)) {
			let numStr = ""
			while (idx < stripped.length && /[0-9.]/u.test(stripped[idx] ?? "")) {
				numStr += stripped[idx]
				idx += 1
			}
			const parsed = Number(numStr)
			if (!Number.isFinite(parsed)) {
				return null
			}
			rawTokens.push({ kind: "num", value: parsed })
			continue
		}
		if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "^") {
			rawTokens.push({ kind: "op", op: ch })
			idx += 1
			continue
		}
		if (ch === "(") {
			rawTokens.push({ kind: "lparen" })
			idx += 1
			continue
		}
		if (ch === ")") {
			rawTokens.push({ kind: "rparen" })
			idx += 1
			continue
		}
		if (ch === "π") {
			rawTokens.push({ kind: "num", value: Math.PI })
			idx += 1
			continue
		}
		if (/[a-zA-Z]/u.test(ch)) {
			let word = ""
			while (idx < stripped.length && /[a-zA-Z]/u.test(stripped[idx] ?? "")) {
				word += stripped[idx]
				idx += 1
			}
			const lower = word.toLowerCase()
			if (lower === "x" || lower === "t") {
				rawTokens.push({ kind: "var", name: "x" })
			} else if (lower === "y") {
				rawTokens.push({ kind: "var", name: "y" })
			} else if (lower === "pi") {
				rawTokens.push({ kind: "num", value: Math.PI })
			} else if (lower === "e") {
				rawTokens.push({ kind: "num", value: Math.E })
			} else if (
				lower === "sin" ||
				lower === "cos" ||
				lower === "tan" ||
				lower === "sqrt" ||
				lower === "abs" ||
				lower === "ln" ||
				lower === "log" ||
				lower === "exp"
			) {
				rawTokens.push({ kind: "fn", name: lower })
			} else {
				return null
			}
			continue
		}
		return null
	}

	const withImplicitMul: Array<MathToken> = []
	for (const token of rawTokens) {
		const prev = withImplicitMul[withImplicitMul.length - 1]
		const prevIsValue =
			prev !== undefined &&
			(prev.kind === "num" || prev.kind === "var" || prev.kind === "rparen")
		const currStartsValue =
			token.kind === "num" ||
			token.kind === "var" ||
			token.kind === "lparen" ||
			token.kind === "fn"
		if (prevIsValue && currStartsValue) {
			withImplicitMul.push({ kind: "op", op: "*" })
		}
		withImplicitMul.push(token)
	}
	return withImplicitMul
}

const evaluateMathTokensWithVars = (
	expression: string,
	vars: {
		readonly x: number
		readonly y?: number | undefined
	}
): number | null => {
	const tokens = tokenizeMathExpression(expression)
	if (tokens === null || tokens.length === 0) {
		return null
	}
	let pos = 0

	const parseAddSub = (): number | null => {
		let left = parseMulDiv()
		if (left === null) {
			return null
		}
		while (pos < tokens.length) {
			const tok = tokens[pos]
			if (tok?.kind === "op" && (tok.op === "+" || tok.op === "-")) {
				pos += 1
				const right = parseMulDiv()
				if (right === null) {
					return null
				}
				left = tok.op === "+" ? left + right : left - right
			} else {
				break
			}
		}
		return left
	}

	const parseMulDiv = (): number | null => {
		let left = parseUnary()
		if (left === null) {
			return null
		}
		while (pos < tokens.length) {
			const tok = tokens[pos]
			if (tok?.kind === "op" && (tok.op === "*" || tok.op === "/")) {
				pos += 1
				const right = parseUnary()
				if (right === null) {
					return null
				}
				left = tok.op === "*" ? left * right : left / right
			} else {
				break
			}
		}
		return left
	}

	const parseUnary = (): number | null => {
		const tok = tokens[pos]
		if (tok?.kind === "op" && (tok.op === "+" || tok.op === "-")) {
			pos += 1
			const operand = parseUnary()
			if (operand === null) {
				return null
			}
			return tok.op === "-" ? -operand : operand
		}
		return parsePower()
	}

	const parsePower = (): number | null => {
		const base = parsePrimary()
		if (base === null) {
			return null
		}
		const tok = tokens[pos]
		if (tok?.kind === "op" && tok.op === "^") {
			pos += 1
			const exponent = parseUnary()
			if (exponent === null) {
				return null
			}
			return base ** exponent
		}
		return base
	}

	const parsePrimary = (): number | null => {
		const tok = tokens[pos]
		if (tok === undefined) {
			return null
		}
		if (tok.kind === "num") {
			pos += 1
			return tok.value
		}
		if (tok.kind === "var") {
			pos += 1
			if (tok.name === "x") {
				return vars.x
			}
			return vars.y ?? null
		}
		if (tok.kind === "lparen") {
			pos += 1
			const inner = parseAddSub()
			if (inner === null) {
				return null
			}
			if (tokens[pos]?.kind === "rparen") {
				pos += 1
			}
			return inner
		}
		if (tok.kind === "fn") {
			pos += 1
			const arg = parsePrimary()
			if (arg === null) {
				return null
			}
			switch (tok.name) {
				case "sin":
					return Math.sin(arg)
				case "cos":
					return Math.cos(arg)
				case "tan":
					return Math.tan(arg)
				case "sqrt":
					return arg >= 0 ? Math.sqrt(arg) : Number.NaN
				case "abs":
					return Math.abs(arg)
				case "ln":
					return arg > 0 ? Math.log(arg) : Number.NaN
				case "log":
					return arg > 0 ? Math.log10(arg) : Number.NaN
				case "exp":
					return Math.exp(arg)
			}
		}
		return null
	}

	const result = parseAddSub()
	if (result === null || pos < tokens.length || !Number.isFinite(result)) {
		return null
	}
	return result
}

export const evaluateMath2DExpression = (
	expression: string,
	xValue: number
): number | null => evaluateMathTokensWithVars(expression, { x: xValue })

export const evaluateMath3DSurfaceExpression = (
	expression: string,
	xValue: number,
	yValue: number
): number | null =>
	evaluateMathTokensWithVars(expression, { x: xValue, y: yValue })

const sampleMath3DSurfaceWireframes = (input: {
	readonly surfaceExpression: string
	readonly cameraAzimuthDeg: number
	readonly cameraElevationDeg: number
}): ReadonlyArray<string> => {
	const azimuthRad = (input.cameraAzimuthDeg * Math.PI) / 180
	const elevationRad = (input.cameraElevationDeg * Math.PI) / 180
	const cosA = Math.cos(azimuthRad)
	const sinA = Math.sin(azimuthRad)
	const cosE = Math.cos(elevationRad)
	const sinE = Math.sin(elevationRad)
	const scale = 42
	const centerX = 160
	const centerY = 140
	const gridCount = 8
	const domainMin = -1.8
	const domainMax = 1.8

	const project3DPoint = (
		vx: number,
		vy: number,
		vz: number
	): string => {
		const clampedZ = Math.max(-2.5, Math.min(2.5, vz * 0.45))
		const rx = vx * cosA - vy * sinA
		const ry = vx * sinA + vy * cosA
		const sx = Number((centerX + rx * scale).toFixed(2))
		const sy = Number(
			(centerY - (clampedZ * cosE - ry * sinE) * scale).toFixed(2)
		)
		return `${sx},${sy}`
	}

	const wires: Array<string> = []
	for (let i = 0; i <= gridCount; i += 1) {
		const x = domainMin + ((domainMax - domainMin) * i) / gridCount
		const rowPts: Array<string> = []
		for (let j = 0; j <= gridCount; j += 1) {
			const y = domainMin + ((domainMax - domainMin) * j) / gridCount
			const z = evaluateMath3DSurfaceExpression(input.surfaceExpression, x, y)
			if (z !== null) {
				rowPts.push(project3DPoint(x, y, z))
			}
		}
		if (rowPts.length >= 2) {
			wires.push(rowPts.join(" "))
		}
	}
	for (let j = 0; j <= gridCount; j += 1) {
		const y = domainMin + ((domainMax - domainMin) * j) / gridCount
		const colPts: Array<string> = []
		for (let i = 0; i <= gridCount; i += 1) {
			const x = domainMin + ((domainMax - domainMin) * i) / gridCount
			const z = evaluateMath3DSurfaceExpression(input.surfaceExpression, x, y)
			if (z !== null) {
				colPts.push(project3DPoint(x, y, z))
			}
		}
		if (colPts.length >= 2) {
			wires.push(colPts.join(" "))
		}
	}
	return wires
}

const sampleMath2DCurvePolylines = (input: {
	readonly expression: string
	readonly xMin: number
	readonly xMax: number
	readonly yMin: number
	readonly yMax: number
	readonly projectX: (x: number) => number
	readonly projectY: (y: number) => number
}): ReadonlyArray<string> => {
	const steps = 64
	const ySpan = Math.max(1, input.yMax - input.yMin)
	const yLowerBound = input.yMin - ySpan * 0.35
	const yUpperBound = input.yMax + ySpan * 0.35
	const polylines: Array<string> = []
	let currentSegment: Array<string> = []

	for (let i = 0; i <= steps; i += 1) {
		const x = input.xMin + ((input.xMax - input.xMin) * i) / steps
		const y = evaluateMath2DExpression(input.expression, x)
		if (y !== null && y >= yLowerBound && y <= yUpperBound) {
			const sx = input.projectX(x)
			const sy = input.projectY(Math.min(input.yMax, Math.max(input.yMin, y)))
			currentSegment.push(`${sx},${sy}`)
		} else if (currentSegment.length >= 2) {
			polylines.push(currentSegment.join(" "))
			currentSegment = []
		} else {
			currentSegment = []
		}
	}
	if (currentSegment.length >= 2) {
		polylines.push(currentSegment.join(" "))
	}
	return polylines
}

interface Chem2DAtomPoint {
	readonly symbol: string
	readonly x: number
	readonly y: number
}

interface Chem2DBondSegment {
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
	readonly nx: number
	readonly ny: number
	readonly order: 1 | 2 | 3
}

interface Smiles2DLayout {
	readonly atoms: ReadonlyArray<Chem2DAtomPoint>
	readonly bonds: ReadonlyArray<Chem2DBondSegment>
}

const parseSmilesTo2DLayout = (smiles: string): Smiles2DLayout => {
	const rawAtoms: Array<{ symbol: string; x: number; y: number }> = []
	const rawBonds: Array<{ from: number; to: number; order: 1 | 2 | 3 }> = []
	const branchStack: Array<{ atomIdx: number; angleDeg: number }> = []
	const ringMap = new Map<string, number>()

	let currentAtomIdx: number | null = null
	let currentAngleDeg = -30
	let stepParity = 1
	let pendingOrder: 1 | 2 | 3 = 1
	let i = 0
	const trimmed = smiles.trim()

	while (i < trimmed.length) {
		const ch = trimmed[i]
		if (ch === undefined) {
			break
		}
		if (ch === "=") {
			pendingOrder = 2
			i += 1
			continue
		}
		if (ch === "#") {
			pendingOrder = 3
			i += 1
			continue
		}
		if (ch === "-") {
			pendingOrder = 1
			i += 1
			continue
		}
		if (ch === "(") {
			if (currentAtomIdx !== null) {
				branchStack.push({
					atomIdx: currentAtomIdx,
					angleDeg: currentAngleDeg
				})
				currentAngleDeg += stepParity > 0 ? -60 : 60
			}
			i += 1
			continue
		}
		if (ch === ")") {
			const popped = branchStack.pop()
			if (popped !== undefined) {
				currentAtomIdx = popped.atomIdx
				currentAngleDeg = popped.angleDeg
			}
			i += 1
			continue
		}
		if (/[0-9]/u.test(ch)) {
			if (currentAtomIdx !== null) {
				const ringTarget = ringMap.get(ch)
				if (ringTarget !== undefined) {
					rawBonds.push({
						from: ringTarget,
						to: currentAtomIdx,
						order: pendingOrder
					})
					ringMap.delete(ch)
				} else {
					ringMap.set(ch, currentAtomIdx)
				}
			}
			pendingOrder = 1
			i += 1
			continue
		}

		let symbol: string | null = null
		if (ch === "[") {
			const closeIdx = trimmed.indexOf("]", i + 1)
			if (closeIdx > i) {
				symbol = trimmed.slice(i + 1, closeIdx)
				i = closeIdx + 1
			} else {
				i += 1
			}
		} else if (
			(ch === "C" && trimmed[i + 1] === "l") ||
			(ch === "B" && trimmed[i + 1] === "r")
		) {
			symbol = `${ch}${trimmed[i + 1]}`
			i += 2
		} else if (/[BCNOPSFIHcnops]/u.test(ch)) {
			symbol = ch.toUpperCase()
			i += 1
		} else {
			i += 1
		}

		if (symbol !== null) {
			const newIdx = rawAtoms.length
			if (currentAtomIdx === null) {
				rawAtoms.push({ symbol, x: 0, y: 0 })
			} else {
				const prev = rawAtoms[currentAtomIdx]
				const rad = (currentAngleDeg * Math.PI) / 180
				const nextX = (prev?.x ?? 0) + Math.cos(rad) * 28
				const nextY = (prev?.y ?? 0) + Math.sin(rad) * 28
				rawAtoms.push({ symbol, x: nextX, y: nextY })
				rawBonds.push({
					from: currentAtomIdx,
					to: newIdx,
					order: pendingOrder
				})
				currentAngleDeg += stepParity * 60
				stepParity *= -1
			}
			currentAtomIdx = newIdx
			pendingOrder = 1
		}
	}

	if (rawAtoms.length === 0) {
		return { atoms: [], bonds: [] }
	}

	let minX = Number.POSITIVE_INFINITY
	let maxX = Number.NEGATIVE_INFINITY
	let minY = Number.POSITIVE_INFINITY
	let maxY = Number.NEGATIVE_INFINITY
	for (const atom of rawAtoms) {
		minX = Math.min(minX, atom.x)
		maxX = Math.max(maxX, atom.x)
		minY = Math.min(minY, atom.y)
		maxY = Math.max(maxY, atom.y)
	}
	const spanX = Math.max(1, maxX - minX)
	const spanY = Math.max(1, maxY - minY)
	const scale = Math.min(220 / spanX, 70 / spanY, 1.15)
	const centerX = (minX + maxX) / 2
	const centerY = (minY + maxY) / 2

	const atoms: Array<Chem2DAtomPoint> = rawAtoms.map((atom) => ({
		symbol: atom.symbol,
		x: Number((140 + (atom.x - centerX) * scale).toFixed(2)),
		y: Number((55 + (atom.y - centerY) * scale).toFixed(2))
	}))

	const bonds: Array<Chem2DBondSegment> = []
	for (const bond of rawBonds) {
		const fromAtom = atoms[bond.from]
		const toAtom = atoms[bond.to]
		if (!fromAtom || !toAtom) {
			continue
		}
		const dx = toAtom.x - fromAtom.x
		const dy = toAtom.y - fromAtom.y
		const len = Math.max(1, Math.hypot(dx, dy))
		bonds.push({
			x1: fromAtom.x,
			y1: fromAtom.y,
			x2: toAtom.x,
			y2: toAtom.y,
			nx: Number((-dy / len).toFixed(3)),
			ny: Number((dx / len).toFixed(3)),
			order: bond.order
		})
	}

	return { atoms, bonds }
}

export const MemoizedStemFenceBlock = memo(
	function StemFenceBlock({
		language,
		code,
		cache
	}: {
		readonly language: string
		readonly code: string
		readonly cache: StemRenderCache
	}) {
		const [interactive3D, setInteractive3D] = useState(false)
		const cacheKey = `${language}:${code}`

		const decodedOrError = cache.getOrCompute(cacheKey, () =>
			Effect.runSync(
				decodeStemBlockFence(language, code).pipe(
					Effect.match({
						onFailure: (error) => ({ _tag: "Left" as const, left: error }),
						onSuccess: (right) => ({ _tag: "Right" as const, right })
					})
				)
			)
		)

		if (decodedOrError._tag === "Left") {
			return (
				<div
					role="alert"
					data-stem-block="invalid"
					className="rounded border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
				>
					Lỗi cú pháp khối hình {language}: {String(decodedOrError.left.reason)}
				</div>
			)
		}

		const spec: StemBlockSpec = decodedOrError.right

		if (spec._tag === "math-3d") {
			const projection: Math3DProjectionResult = cache.getOrCompute(
				`proj-3d:${code}`,
				() => projectMath3DToSvg(spec)
			)
			const surfaceWires =
				spec.surfaceExpression !== undefined
					? sampleMath3DSurfaceWireframes({
							surfaceExpression: spec.surfaceExpression,
							cameraAzimuthDeg: spec.cameraAzimuthDeg,
							cameraElevationDeg: spec.cameraElevationDeg
						})
					: []

			return (
				<figure
					data-stem-block="math-3d"
					data-mode={interactive3D ? "interactive-3d" : "axonometric-svg"}
					className="my-3 rounded border bg-card p-3"
				>
					<div className="mb-2 flex flex-wrap items-center justify-between gap-2">
						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="outline">Hình không gian 3D ({spec.preset})</Badge>
							{spec.surfaceExpression !== undefined && (
								<span
									data-math3d-surface-legend={spec.surfaceExpression}
									className="rounded border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-xs text-muted-foreground"
								>
									z = {spec.surfaceExpression}
								</span>
							)}
						</div>
						<Button
							type="button"
							size="xs"
							variant="secondary"
							onClick={() => setInteractive3D((prev) => !prev)}
						>
							{interactive3D ? "Hình biểu diễn 2D" : "Xoay 3D"}
						</Button>
					</div>
					<svg
						viewBox={projection.viewBox}
						className="h-56 w-full"
						aria-label={`Hình không gian ${spec.preset}`}
					>
						{surfaceWires.map((pointsStr, wireIdx) => (
							<polyline
								key={`surf-${wireIdx}`}
								data-math3d-surface-wire={String(wireIdx)}
								fill="none"
								stroke="currentColor"
								strokeOpacity={0.7}
								strokeWidth={1.25}
								points={pointsStr}
							/>
						))}
						{projection.edges2D.map((edge) => (
							<line
								key={edge.id}
								x1={edge.x1}
								y1={edge.y1}
								x2={edge.x2}
								y2={edge.y2}
								stroke="currentColor"
								strokeWidth={1.75}
								strokeDasharray={edge.strokeDasharray}
							/>
						))}
						{projection.vertices2D.map((vertex) => (
							<g key={vertex.id}>
								<circle cx={vertex.x} cy={vertex.y} r={3} fill="currentColor" />
								<text
									x={vertex.x + 6}
									y={vertex.y - 6}
									fontSize={12}
									fill="currentColor"
								>
									{vertex.labelLatex}
								</text>
							</g>
						))}
					</svg>
				</figure>
			)
		}

		if (spec._tag === "math-2d") {
			const xMinRaw = spec.xDomain[0]
			const xMaxRaw = spec.xDomain[1]
			const yMinRaw = spec.yDomain[0]
			const yMaxRaw = spec.yDomain[1]
			const xMin = xMinRaw < xMaxRaw ? xMinRaw : -5
			const xMax = xMinRaw < xMaxRaw ? xMaxRaw : 5
			const yMin = yMinRaw < yMaxRaw ? yMinRaw : -5
			const yMax = yMinRaw < yMaxRaw ? yMaxRaw : 5
			const padLeft = 24
			const padRight = 256
			const padTop = 18
			const padBottom = 162
			const plotWidth = padRight - padLeft
			const plotHeight = padBottom - padTop

			const projectX = (xVal: number): number =>
				Number(
					(padLeft + ((xVal - xMin) / (xMax - xMin)) * plotWidth).toFixed(2)
				)
			const projectY = (yVal: number): number =>
				Number(
					(padBottom - ((yVal - yMin) / (yMax - yMin)) * plotHeight).toFixed(2)
				)

			const axisY = Math.min(padBottom, Math.max(padTop, projectY(0)))
			const axisX = Math.min(padRight, Math.max(padLeft, projectX(0)))

			return (
				<figure
					data-stem-block="math-2d"
					className="my-3 rounded border bg-card p-3"
				>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<Badge variant="outline">Đồ thị và véc-tơ 2D</Badge>
						{spec.functions.length > 0 && (
							<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
								{spec.functions.map((fn) => (
									<span
										key={fn.id}
										data-math2d-legend={fn.id}
										className="rounded border border-border bg-muted/40 px-1.5 py-0.5 font-mono"
									>
										{fn.labelLatex ?? fn.expression}
									</span>
								))}
							</div>
						)}
					</div>
					<svg viewBox="0 0 280 180" className="mt-2 h-44 w-full">
						<line
							x1={padLeft}
							y1={axisY}
							x2={padRight}
							y2={axisY}
							stroke="currentColor"
							strokeOpacity={0.55}
						/>
						<line
							x1={axisX}
							y1={padTop}
							x2={axisX}
							y2={padBottom}
							stroke="currentColor"
							strokeOpacity={0.55}
						/>
						<text x={padRight - 8} y={axisY - 4} fontSize={10} fill="currentColor">
							x
						</text>
						<text x={axisX + 5} y={padTop + 8} fontSize={10} fill="currentColor">
							y
						</text>
						{spec.functions.map((fn) => {
							const segments = sampleMath2DCurvePolylines({
								expression: fn.expression,
								xMin,
								xMax,
								yMin,
								yMax,
								projectX,
								projectY
							})
							return (
								<g key={fn.id} data-math2d-function={fn.id}>
									{segments.map((pointsStr, segIdx) => (
										<polyline
											key={`${fn.id}-seg-${segIdx}`}
											data-math2d-curve={fn.id}
											fill="none"
											stroke="currentColor"
											strokeWidth={2}
											points={pointsStr}
										/>
									))}
									<text
										x={padRight - 70}
										y={padTop + 14}
										fontSize={11}
										fill="currentColor"
									>
										{fn.expression}
									</text>
								</g>
							)
						})}
						{spec.vectors.map((vec) => {
							const x1 = projectX(vec.tail[0])
							const y1 = projectY(vec.tail[1])
							const x2 = projectX(vec.tip[0])
							const y2 = projectY(vec.tip[1])
							const arrowPts = computeArrowheadPoints(x1, y1, x2, y2, 7)
							return (
								<g key={vec.id} data-math2d-vector={vec.id}>
									<line
										x1={x1}
										y1={y1}
										x2={x2}
										y2={y2}
										stroke="currentColor"
										strokeWidth={2}
									/>
									{arrowPts !== null && (
										<polygon points={arrowPts} fill="currentColor" />
									)}
									{vec.labelLatex !== undefined && (
										<text
											x={x2 + 5}
											y={y2 - 5}
											fontSize={11}
											fill="currentColor"
										>
											{vec.labelLatex}
										</text>
									)}
								</g>
							)
						})}
					</svg>
				</figure>
			)
		}

		if (spec._tag === "chem-2d") {
			const chemLayout = parseSmilesTo2DLayout(spec.smiles)
			return (
				<figure
					data-stem-block="chem-2d"
					className="my-3 rounded border bg-card p-3"
				>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<Badge variant="outline">Cấu trúc phân tử Hóa học</Badge>
						<p className="font-mono text-xs text-muted-foreground">
							{spec.smiles}
						</p>
					</div>
					{chemLayout.atoms.length > 0 && (
						<svg
							data-slot="chem-2d-svg"
							viewBox="0 0 280 110"
							className="mt-2 h-28 w-full"
						>
							{chemLayout.bonds.map((bond, idx) => (
								<g key={`bond-${idx}`} data-chem-bond={bond.order}>
									<line
										x1={bond.x1}
										y1={bond.y1}
										x2={bond.x2}
										y2={bond.y2}
										stroke="currentColor"
										strokeWidth={bond.order >= 2 ? 2.25 : 1.75}
									/>
									{bond.order >= 2 && (
										<line
											x1={bond.x1 + bond.nx * 3}
											y1={bond.y1 + bond.ny * 3}
											x2={bond.x2 + bond.nx * 3}
											y2={bond.y2 + bond.ny * 3}
											stroke="currentColor"
											strokeWidth={1.5}
										/>
									)}
								</g>
							))}
							{chemLayout.atoms.map((atom, idx) => (
								<g key={`atom-${idx}`} data-chem-atom={atom.symbol}>
									<circle
										cx={atom.x}
										cy={atom.y}
										r={atom.symbol === "C" ? 3 : 9}
										fill={atom.symbol === "C" ? "currentColor" : "var(--color-card, #fff)"}
										stroke="currentColor"
										strokeWidth={1.25}
									/>
									{atom.symbol !== "C" && (
										<text
											x={atom.x}
											y={atom.y + 3.5}
											textAnchor="middle"
											fontSize={10}
											fontWeight="bold"
											fill="currentColor"
										>
											{atom.symbol}
										</text>
									)}
								</g>
							))}
						</svg>
					)}
					{spec.caption ? (
						<figcaption className="mt-1 text-xs text-muted-foreground">
							{spec.caption}
						</figcaption>
					) : null}
				</figure>
			)
		}

		if (spec._tag === "bio-diagram") {
			const totalPathwaySteps = Math.max(1, spec.nodes.length)
			const pathwaySlotWidth = 300 / totalPathwaySteps
			return (
				<figure
					data-stem-block="bio-diagram"
					className="my-3 rounded border bg-card p-3"
				>
					<Badge variant="outline">Sinh học ({spec.diagramKind})</Badge>
					<svg viewBox="0 0 320 120" className="mt-2 h-28 w-full">
						{spec.diagramKind === "pathway"
							? spec.nodes.map((node, index) => {
									const boxW = Math.min(84, Math.max(46, pathwaySlotWidth - 18))
									const cx = 10 + pathwaySlotWidth * (index + 0.5)
									const cy = 56
									const nextCx =
										index + 1 < spec.nodes.length
											? 10 + pathwaySlotWidth * (index + 1.5)
											: null
									const arrowX1 = cx + boxW / 2 + 2
									const arrowX2 =
										nextCx !== null ? nextCx - boxW / 2 - 2 : arrowX1
									const arrowPts =
										nextCx !== null && arrowX2 > arrowX1 + 2
											? computeArrowheadPoints(arrowX1, cy, arrowX2, cy, 6)
											: null
									return (
										<g
											key={node.id}
											data-bio-node={node.id}
											data-bio-step={node.id}
										>
											<rect
												x={Number((cx - boxW / 2).toFixed(2))}
												y={cy - 16}
												width={Number(boxW.toFixed(2))}
												height={32}
												rx={6}
												stroke="currentColor"
												fill="none"
											/>
											<text
												x={Number(cx.toFixed(2))}
												y={cy + 4}
												textAnchor="middle"
												fontSize={10}
												fill="currentColor"
											>
												{node.label}
											</text>
											{nextCx !== null && arrowX2 > arrowX1 + 2 && (
												<>
													<line
														x1={Number(arrowX1.toFixed(2))}
														y1={cy}
														x2={Number(arrowX2.toFixed(2))}
														y2={cy}
														stroke="currentColor"
														strokeWidth={1.5}
													/>
													{arrowPts !== null && (
														<polygon points={arrowPts} fill="currentColor" />
													)}
												</>
											)}
										</g>
									)
								})
							: spec.nodes.map((node, index) => {
									const cx = 50 + index * 70
									const cy = 30 + (node.generation - 1) * 45
									const fill =
										node.phenotype === "affected" ? "currentColor" : "none"
									return (
										<g key={node.id} data-bio-node={node.id}>
											{node.sex === "male" ? (
												<rect
													x={cx - 12}
													y={cy - 12}
													width={24}
													height={24}
													stroke="currentColor"
													fill={fill}
												/>
											) : (
												<circle
													cx={cx}
													cy={cy}
													r={12}
													stroke="currentColor"
													fill={fill}
												/>
											)}
											{node.phenotype === "carrier" && (
												<circle cx={cx} cy={cy} r={4} fill="currentColor" />
											)}
											<text
												x={cx - 10}
												y={cy + 26}
												fontSize={11}
												fill="currentColor"
											>
												{node.label}
											</text>
										</g>
									)
								})}
					</svg>
					{spec.sequenceTemplate !== undefined &&
						spec.sequenceTemplate.trim().length > 0 && (
							<p
								data-slot="bio-sequence-template"
								className="mt-1 font-mono text-xs text-muted-foreground"
							>
								{spec.sequenceTemplate}
							</p>
						)}
				</figure>
			)
		}

		const csNodeMap = new Map(spec.nodes.map((node) => [node.id, node]))

		return (
			<figure
				data-stem-block="cs-graph"
				className="my-3 rounded border bg-card p-3"
			>
				<Badge variant="outline">Tin học (Đồ thị và Cây)</Badge>
				<svg viewBox="0 0 320 160" className="mt-2 h-36 w-full">
					{spec.edges.map((edge, idx) => {
						const fromNode = csNodeMap.get(edge.from)
						const toNode = csNodeMap.get(edge.to)
						if (!fromNode || !toNode) {
							return null
						}
						const dx = toNode.x - fromNode.x
						const dy = toNode.y - fromNode.y
						const dist = Math.hypot(dx, dy)
						const radius = 14
						const ux = dist > 0.001 ? dx / dist : 1
						const uy = dist > 0.001 ? dy / dist : 0
						const x1 = Number(
							(fromNode.x + (dist > radius * 2 ? ux * radius : 0)).toFixed(2)
						)
						const y1 = Number(
							(fromNode.y + (dist > radius * 2 ? uy * radius : 0)).toFixed(2)
						)
						const x2 = Number(
							(toNode.x - (dist > radius * 2 ? ux * radius : 0)).toFixed(2)
						)
						const y2 = Number(
							(toNode.y - (dist > radius * 2 ? uy * radius : 0)).toFixed(2)
						)
						const arrowPts = spec.directed
							? computeArrowheadPoints(x1, y1, x2, y2, 7)
							: null
						const midX = Number(((x1 + x2) / 2 - uy * 8).toFixed(2))
						const midY = Number(((y1 + y2) / 2 + ux * 8).toFixed(2))
						return (
							<g
								key={`${edge.from}->${edge.to}-${idx}`}
								data-cs-edge={`${edge.from}->${edge.to}`}
							>
								<line
									x1={x1}
									y1={y1}
									x2={x2}
									y2={y2}
									stroke="currentColor"
									strokeWidth={1.5}
								/>
								{arrowPts !== null && (
									<polygon
										data-cs-arrow={`${edge.from}->${edge.to}`}
										points={arrowPts}
										fill="currentColor"
									/>
								)}
								{edge.weight !== undefined && (
									<text
										data-cs-edge-weight={String(edge.weight)}
										x={midX}
										y={midY}
										textAnchor="middle"
										fontSize={10}
										fill="currentColor"
									>
										{edge.weight}
									</text>
								)}
							</g>
						)
					})}
					{spec.nodes.map((node) => (
						<g key={node.id} data-cs-node={node.id}>
							<circle
								cx={node.x}
								cy={node.y}
								r={14}
								stroke="currentColor"
								fill="none"
							/>
							<text
								x={node.x - 5}
								y={node.y + 4}
								fontSize={11}
								fill="currentColor"
							>
								{node.label}
							</text>
						</g>
					))}
				</svg>
			</figure>
		)
	},
	(prev, next) =>
		prev.language === next.language &&
		prev.code === next.code &&
		prev.cache === next.cache
)

export const StemMarkdownRenderer = memo(function StemMarkdownRenderer({
	markdown,
	cache = defaultStemRenderCache,
	isStreaming = false
}: {
	readonly markdown: string
	readonly cache?: StemRenderCache | undefined
	readonly isStreaming?: boolean | undefined
}) {
	const streamingSplit = isStreaming
		? splitStreamingStemMarkdown(markdown)
		: {
				committedMarkdown: markdown,
				pendingFenceLanguage: null,
				pendingFenceRaw: null
			}
	const activeMarkdown = streamingSplit.committedMarkdown

	const segments: Array<
		| { readonly kind: "prose"; readonly text: string }
		| { readonly kind: "fence"; readonly language: string; readonly code: string }
	> = []

	let lastIndex = 0
	for (const match of activeMarkdown.matchAll(FENCE_SPLIT_REGEX)) {
		const matchIndex = match.index ?? 0
		if (matchIndex > lastIndex) {
			segments.push({
				kind: "prose",
				text: activeMarkdown.slice(lastIndex, matchIndex).trim()
			})
		}
		const language = match[1]
		const code = match[2]
		if (language !== undefined && code !== undefined) {
			segments.push({
				kind: "fence",
				language,
				code: code.trim()
			})
		}
		lastIndex = matchIndex + match[0].length
	}
	if (lastIndex < activeMarkdown.length) {
		const trailing = activeMarkdown.slice(lastIndex).trim()
		if (trailing.length > 0) {
			segments.push({ kind: "prose", text: trailing })
		}
	}

	return (
		<div className="min-w-0 max-w-full space-y-2 break-words" data-slot="stem-markdown">
			{segments.map((segment, idx) =>
				segment.kind === "prose" ? (
					<div
						key={`prose-${idx}`}
						className="min-w-0 max-w-full space-y-2 leading-relaxed break-words whitespace-pre-wrap"
					>
						{renderProseWithMathAndImages(segment.text, `prose-${idx}`)}
					</div>
				) : (
					<MemoizedStemFenceBlock
						key={`fence-${idx}-${segment.language}`}
						language={segment.language}
						code={segment.code}
						cache={cache}
					/>
				)
			)}
			{streamingSplit.pendingFenceLanguage !== null && (
				<div
					data-slot="stem-streaming-fence-preview"
					className="my-2 rounded border border-dashed border-primary/40 bg-muted/20 p-3 text-xs text-muted-foreground"
				>
					<Badge variant="outline">
						{streamingSplit.pendingFenceLanguage}
					</Badge>
					{streamingSplit.pendingFenceRaw !== null &&
						streamingSplit.pendingFenceRaw.trim().length > 0 && (
							<pre className="mt-2 max-h-28 overflow-x-auto font-mono text-[11px] opacity-75">
								{streamingSplit.pendingFenceRaw}
							</pre>
						)}
				</div>
			)}
		</div>
	)
})
