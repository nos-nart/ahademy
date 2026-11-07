import {
	decodeStemBlockFence,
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

const FENCE_SPLIT_REGEX =
	/```(math-2d|math-3d|chem-2d|bio-diagram|cs-graph)\s*\n([\s\S]*?)```/g

const PROSE_TOKEN_REGEX =
	/(!\[([^\]]*)\]\(([^)\s]+)\)|\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g

const LATEX_SYMBOL_MAP: ReadonlyArray<readonly [RegExp, string]> = [
	[/\\\s+/g, " "],
	[/\^\\circ/g, "°"],
	[/\^\{\\circ\}/g, "°"],
	[/\\mathbb\{R\}/g, "ℝ"],
	[/\\mathbb\{Z\}/g, "ℤ"],
	[/\\mathbb\{N\}/g, "ℕ"],
	[/\\mathbb\{Q\}/g, "ℚ"],
	[/\\mathbb\{C\}/g, "ℂ"],
	[/\\Phi\b/g, "Φ"],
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
	[/\\setminus\b/g, " \\ "],
	[/\\in\b/g, " ∈ "],
	[/\\notin\b/g, " ∉ "],
	[/\\subset\b/g, " ⊂ "],
	[/\\subseteq\b/g, " ⊆ "],
	[/\\cup\b/g, " ∪ "],
	[/\\cap\b/g, " ∩ "],
	[/\\mid\b/g, " | "],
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
	[/\\dots\b/g, "…"],
	[/\\ldots\b/g, "…"],
	[/\\cdots\b/g, "⋯"],
	[/\\vdots\b/g, " ⋮ "],
	[/\\ell\b/g, "ℓ"]
]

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

function normalizeLatexCommands(raw: string): string {
	let out = raw
	out = out.replace(/\\left\s*([|()[\]])/g, "$1")
	out = out.replace(/\\right\s*([|()[\]])/g, "$1")
	out = out.replace(/\\vec\s+([A-Za-z0-9])/g, "\\vec{$1}")
	for (const [pattern, replacement] of LATEX_SYMBOL_MAP) {
		out = out.replace(pattern, replacement)
	}
	return out
}

function renderPlainMathRun(
	text: string,
	keyPrefix: string
): Array<ReactNode> {
	const parts: Array<ReactNode> = []
	let lastIdx = 0
	let idx = 0
	for (const match of text.matchAll(/[0-9()+=\-|.,:;<>≈⇔⇒→↔∈∉⊂⊆∪∩·×±≤≥≠∞…⋯⋮°ℝℤℕℚℂ]+/g)) {
		const start = match.index ?? 0
		if (start > lastIdx) {
			parts.push(text.slice(lastIdx, start))
		}
		const token = match[0] ?? ""
		parts.push(
			<span key={`${keyPrefix}-rom-${idx++}`} className="not-italic">
				{token}
			</span>
		)
		lastIdx = start + token.length
	}
	if (lastIdx < text.length) {
		parts.push(text.slice(lastIdx))
	}
	return parts
}

export function renderFormattedLatexNodes(
	formula: string,
	keyPrefix: string
): Array<ReactNode> {
	const cleaned = normalizeLatexCommands(formula)
	const nodes: Array<ReactNode> = []
	let i = 0
	let keyCounter = 0

	while (i < cleaned.length) {
		const rem = cleaned.slice(i)

		// Handle \mathrm{...} or \text{...} as upright bold Space Grotesk text
		const uprightMatch = rem.match(/^\\(?:mathrm|text)\s*\{/)
		if (uprightMatch !== null) {
			const braceIdx = i + uprightMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-rm-${keyCounter++}`}
					className="not-italic font-bold"
				>
					{renderFormattedLatexNodes(innerStr, `${keyPrefix}-rmi-${keyCounter}`)}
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
					className="not-italic font-bold"
				>
					{renderFormattedLatexNodes(innerStr, `${keyPrefix}-bfi-${keyCounter}`)}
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
					{renderFormattedLatexNodes(innerStr, `${keyPrefix}-ovli-${keyCounter}`)}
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
						{renderFormattedLatexNodes(innerStr, `${keyPrefix}-veci-${keyCounter}`)}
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
						{renderFormattedLatexNodes(innerStr, `${keyPrefix}-hati-${keyCounter}`)}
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
					className="not-italic"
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
						<span className="border-b border-current px-1">
							{renderFormattedLatexNodes(numStr, `${keyPrefix}-fn-${keyCounter}`)}
						</span>
						<span className="px-1">
							{renderFormattedLatexNodes(denStr, `${keyPrefix}-fd-${keyCounter}`)}
						</span>
					</span>
				)
				i = afterDenIdx
				continue
			}
		}

		// Handle \sqrt{...}
		const sqrtMatch = rem.match(/^\\sqrt\s*\{/)
		if (sqrtMatch !== null) {
			const braceIdx = i + sqrtMatch[0].length - 1
			const [radStr, afterRadIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-sqrt-${keyCounter++}`}
					className="inline-flex items-baseline"
				>
					<span className="not-italic">√(</span>
					{renderFormattedLatexNodes(radStr, `${keyPrefix}-sq-${keyCounter}`)}
					<span className="not-italic">)</span>
				</span>
			)
			i = afterRadIdx
			continue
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
				...renderFormattedLatexNodes(inner, `${keyPrefix}-grp-${keyCounter++}`)
			)
			i = nextIdx
			continue
		}

		// Handle subscript _ (including vertically stacked _{sub}^{sup})
		if (cleaned[i] === "_") {
			const [subStr, afterSubIdx] = readScriptOperand(cleaned, i + 1)
			if (cleaned[afterSubIdx] === "^") {
				const [supStr, afterSupIdx] = readScriptOperand(cleaned, afterSubIdx + 1)
				nodes.push(
					<span
						key={`${keyPrefix}-subsup-${keyCounter++}`}
						className="mx-[0.05em] inline-flex flex-col items-end justify-center align-middle text-[0.72em] leading-[1.05] not-italic"
					>
						<span>
							{renderFormattedLatexNodes(supStr, `${keyPrefix}-sp-${keyCounter}`)}
						</span>
						<span>
							{renderFormattedLatexNodes(subStr, `${keyPrefix}-sb-${keyCounter}`)}
						</span>
					</span>
				)
				i = afterSupIdx
				continue
			}
			nodes.push(
				<sub key={`${keyPrefix}-sub-${keyCounter++}`} className="not-italic">
					{renderFormattedLatexNodes(subStr, `${keyPrefix}-sb-${keyCounter}`)}
				</sub>
			)
			i = afterSubIdx
			continue
		}

		// Handle superscript ^ (including vertically stacked ^{sup}_{sub})
		if (cleaned[i] === "^") {
			const [supStr, afterSupIdx] = readScriptOperand(cleaned, i + 1)
			if (cleaned[afterSupIdx] === "_") {
				const [subStr, afterSubIdx] = readScriptOperand(cleaned, afterSupIdx + 1)
				nodes.push(
					<span
						key={`${keyPrefix}-supsub-${keyCounter++}`}
						className="mx-[0.05em] inline-flex flex-col items-end justify-center align-middle text-[0.72em] leading-[1.05] not-italic"
					>
						<span>
							{renderFormattedLatexNodes(supStr, `${keyPrefix}-sp-${keyCounter}`)}
						</span>
						<span>
							{renderFormattedLatexNodes(subStr, `${keyPrefix}-sb-${keyCounter}`)}
						</span>
					</span>
				)
				i = afterSubIdx
				continue
			}
			nodes.push(
				<sup key={`${keyPrefix}-sup-${keyCounter++}`} className="not-italic">
					{renderFormattedLatexNodes(supStr, `${keyPrefix}-sp-${keyCounter}`)}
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
						className="not-italic"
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
				`${keyPrefix}-run-${keyCounter++}`
			)
		)
		i = runEnd
	}

	return nodes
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
			elements.push(text.slice(lastIndex, matchIndex))
		}
		const token = match[0] ?? ""
		const imgAlt = match[2]
		const imgSrc = match[3]

		if (token.startsWith("![") && imgSrc !== undefined) {
			elements.push(
				<figure
					key={`${prefix}-img-${count++}`}
					className="my-3 flex flex-col items-center"
				>
					<img
						src={imgSrc}
						alt={imgAlt ?? "Hình minh họa"}
						className="max-h-72 max-w-full rounded-md border border-border bg-white p-2 object-contain"
					/>
				</figure>
			)
		} else if (token.startsWith("$$") && token.endsWith("$$")) {
			const formula = token.slice(2, -2).trim()
			elements.push(
				<div
					key={`${prefix}-disp-${count++}`}
					className="my-2 overflow-x-auto font-sans font-bold not-italic text-foreground"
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
					className="font-sans font-bold not-italic text-foreground"
					data-math-inline={formula}
				>
					{renderFormattedLatexNodes(formula, `${prefix}-i-${count}`)}
				</span>
			)
		}
		lastIndex = matchIndex + token.length
	}

	if (lastIndex < text.length) {
		elements.push(text.slice(lastIndex))
	}

	return elements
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
					className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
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

			return (
				<figure
					data-stem-block="math-3d"
					data-mode={interactive3D ? "interactive-3d" : "axonometric-svg"}
					className="my-3 rounded-xl border bg-card p-3"
				>
					<div className="mb-2 flex items-center justify-between">
						<Badge variant="outline">Hình không gian 3D ({spec.preset})</Badge>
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
			return (
				<figure
					data-stem-block="math-2d"
					className="my-3 rounded-xl border bg-card p-3"
				>
					<Badge variant="outline">Đồ thị và véc-tơ 2D</Badge>
					<svg viewBox="0 0 280 180" className="mt-2 h-44 w-full">
						<line x1={20} y1={90} x2={260} y2={90} stroke="currentColor" />
						<line x1={140} y1={15} x2={140} y2={165} stroke="currentColor" />
						{spec.functions.map((fn) => (
							<text key={fn.id} x={150} y={35} fontSize={12} fill="currentColor">
								{fn.expression}
							</text>
						))}
					</svg>
				</figure>
			)
		}

		if (spec._tag === "chem-2d") {
			return (
				<figure
					data-stem-block="chem-2d"
					className="my-3 rounded-xl border bg-card p-3"
				>
					<Badge variant="outline">Cấu trúc phân tử Hóa học</Badge>
					<p className="mt-2 font-mono text-xs">{spec.smiles}</p>
					{spec.caption ? (
						<figcaption className="mt-1 text-xs text-muted-foreground">
							{spec.caption}
						</figcaption>
					) : null}
				</figure>
			)
		}

		if (spec._tag === "bio-diagram") {
			return (
				<figure
					data-stem-block="bio-diagram"
					className="my-3 rounded-xl border bg-card p-3"
				>
					<Badge variant="outline">Sinh học ({spec.diagramKind})</Badge>
					<svg viewBox="0 0 320 120" className="mt-2 h-28 w-full">
						{spec.nodes.map((node, index) => {
							const cx = 50 + index * 70
							const cy = 30 + (node.generation - 1) * 45
							const fill =
								node.phenotype === "affected" ? "currentColor" : "none"
							return (
								<g key={node.id}>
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
									<text x={cx - 10} y={cy + 26} fontSize={11} fill="currentColor">
										{node.label}
									</text>
								</g>
							)
						})}
					</svg>
				</figure>
			)
		}

		return (
			<figure
				data-stem-block="cs-graph"
				className="my-3 rounded-xl border bg-card p-3"
			>
				<Badge variant="outline">Tin học (Đồ thị và Cây)</Badge>
				<svg viewBox="0 0 320 160" className="mt-2 h-36 w-full">
					{spec.nodes.map((node) => (
						<g key={node.id}>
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
	cache = defaultStemRenderCache
}: {
	readonly markdown: string
	readonly cache?: StemRenderCache | undefined
}) {
	const segments: Array<
		| { readonly kind: "prose"; readonly text: string }
		| { readonly kind: "fence"; readonly language: string; readonly code: string }
	> = []

	let lastIndex = 0
	for (const match of markdown.matchAll(FENCE_SPLIT_REGEX)) {
		const matchIndex = match.index ?? 0
		if (matchIndex > lastIndex) {
			segments.push({
				kind: "prose",
				text: markdown.slice(lastIndex, matchIndex).trim()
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
	if (lastIndex < markdown.length) {
		const trailing = markdown.slice(lastIndex).trim()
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
		</div>
	)
})
