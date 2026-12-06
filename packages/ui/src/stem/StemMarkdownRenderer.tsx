import {
	decodeStemBlockFence,
	isPrivateOrMetadataHostname,
	type LinkPreviewMetadata,
	matchLinkPreviewBlockAtLine,
	type Math2DBlockSpec,
	parseLinkPreviewComarkBlock,
	splitStreamingStemMarkdown,
	STEM_FENCE_LANGUAGES,
	StemBlockSpec
} from "@ahademy/domain"
import { Effect } from "effect"
import { Hand, Maximize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react"
import {
	memo,
	type PointerEvent as ReactPointerEvent,
	type ReactNode,
	useId,
	useMemo,
	useRef,
	useState
} from "react"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { UiToolbar } from "../components/ui-toolbar"
import { toSvgSafeId } from "../lib/utils"
import { layoutChem2D } from "./chem-2d-layout"
import { ComarkMarkdownRenderer } from "./ComarkMarkdownRenderer"
import { LinkPreviewCard } from "./LinkPreviewCard"
import { type Math3DProjectionResult, projectMath3DToSvg } from "./math-3d-projector"
import {
	ChemDiagramCard,
	DataChartCard,
	LogicTreeCard,
	makeKeyTracker,
	PhysicsDiagramCard,
	VariationTableCard
} from "./StemExtendedBlockRenderers"
import { StemGeometryBlockCard } from "./StemGeometryBlockCard"
import { defaultStemRenderCache, type StemRenderCache } from "./stem-lru-cache"
import { clientDeltaToSvgDelta } from "../lib/svg-coords"
import { StemRadicalSvg } from "./stem-math-preview-glyph"
import {
	buildStyledPlainMathRunTokens,
	findInlineMathSpansInLine,
	formatChemEquationBodyToLatex,
	getMatrixBracketPath,
	isEscapedAt,
	normalizeStemLatexCommands,
	parseMatrixEnvAt,
	promoteStandaloneTexStemBlocks,
	readBigOpLimits,
	readBracedGroup,
	readScriptOperand,
	type RenderedMathSpacingRole,
	STEM_BIG_OP_GLYPHS,
	STEM_UPRIGHT_FUNCTIONS,
	type StemMatrixEnv
} from "./stem-math-tokens"

const STEM_RENDERER_COPY: Readonly<
	Record<
		"vi" | "en",
		{
			readonly imageAltFallback: string
			readonly math2dBadge: string
			readonly math2dToolbarAria: string
			readonly math2dZoomOutTitle: string
			readonly math2dZoomOutAria: string
			readonly math2dZoomInTitle: string
			readonly math2dZoomInAria: string
			readonly math2dFitLabel: string
			readonly math2dResetLabel: string
			readonly math2dPanTitle: string
			readonly math2dPanAria: string
			readonly math2dSvgAria: (xMin: string, xMax: string, yMin: string, yMax: string) => string
			readonly math2dCaptionHint: string
			readonly math3dBadgePrefix: string
			readonly math3dResetAngle: string
			readonly math3dView2d: string
			readonly math3dRotate3d: string
			readonly math3dSvgAriaPrefix: string
			readonly chem2dBadge: string
			readonly chem2dSvgAriaPrefix: string
			readonly bioBadgePrefix: string
			readonly csGraphBadge: string
			readonly csGraphVisitedOrder: string
			readonly invalidSyntaxPrefix: (language: string, reason: string) => string
		}
	>
> = {
	vi: {
		imageAltFallback: "Hình minh họa",
		math2dBadge: "Đồ thị và véc-tơ 2D",
		math2dToolbarAria: "Điều khiển vùng nhìn đồ thị 2D",
		math2dZoomOutTitle: "Thu nhỏ vùng nhìn (mở rộng trục)",
		math2dZoomOutAria: "Thu nhỏ vùng nhìn đồ thị",
		math2dZoomInTitle: "Phóng to vùng nhìn",
		math2dZoomInAria: "Phóng to vùng nhìn đồ thị",
		math2dFitLabel: "Tự căn vừa đồ thị",
		math2dResetLabel: "Đặt lại vùng nhìn ban đầu",
		math2dPanTitle: "Bật/tắt kéo chạm trên thiết bị di động",
		math2dPanAria: "Bật/tắt kéo chạm đồ thị",
		math2dSvgAria: (xMin, xMax, yMin, yMax) =>
			`Đồ thị tọa độ 2D trên miền x từ ${xMin} đến ${xMax}, y từ ${yMin} đến ${yMax}`,
		math2dCaptionHint: "Kéo để di chuyển · +/- thu phóng",
		math3dBadgePrefix: "Hình không gian 3D",
		math3dResetAngle: "Đặt lại góc",
		math3dView2d: "Hình biểu diễn 2D",
		math3dRotate3d: "Xoay 3D",
		math3dSvgAriaPrefix: "Hình không gian",
		chem2dBadge: "Cấu trúc phân tử Hóa học",
		chem2dSvgAriaPrefix: "Cấu trúc phân tử",
		bioBadgePrefix: "Sinh học",
		csGraphBadge: "Tin học (Đồ thị và Cây)",
		csGraphVisitedOrder: "Thứ tự duyệt",
		invalidSyntaxPrefix: (language, reason) => `Lỗi cú pháp khối hình ${language}: ${reason}`
	},
	en: {
		imageAltFallback: "Illustration",
		math2dBadge: "2D Graph & Vectors",
		math2dToolbarAria: "2D graph viewport controls",
		math2dZoomOutTitle: "Zoom out (expand axes)",
		math2dZoomOutAria: "Zoom out graph",
		math2dZoomInTitle: "Zoom in",
		math2dZoomInAria: "Zoom in graph",
		math2dFitLabel: "Auto-fit graph",
		math2dResetLabel: "Reset to initial view",
		math2dPanTitle: "Toggle touch pan on mobile",
		math2dPanAria: "Toggle graph touch pan",
		math2dSvgAria: (xMin, xMax, yMin, yMax) =>
			`2D coordinate graph over x from ${xMin} to ${xMax}, y from ${yMin} to ${yMax}`,
		math2dCaptionHint: "Drag to pan · +/- to zoom",
		math3dBadgePrefix: "3D Geometry",
		math3dResetAngle: "Reset angle",
		math3dView2d: "2D projection",
		math3dRotate3d: "Rotate 3D",
		math3dSvgAriaPrefix: "3D figure",
		chem2dBadge: "Chemical Molecular Structure",
		chem2dSvgAriaPrefix: "Molecular structure",
		bioBadgePrefix: "Biology",
		csGraphBadge: "Computer Science (Graphs & Trees)",
		csGraphVisitedOrder: "Traversal order",
		invalidSyntaxPrefix: (language, reason) =>
			`Invalid syntax in ${language} diagram block: ${reason}`
	}
}

const FENCE_SPLIT_REGEX = new RegExp(
	`\`\`\`(${STEM_FENCE_LANGUAGES.join("|")})\\s*\\n([\\s\\S]*?)\`\`\``,
	"g"
)

const PROSE_IMAGE_OR_DISPLAY_REGEX = /(!\[([^\]]*)\]\(([^)\s]+)\)|\$\$[\s\S]+?\$\$)/g

const LATIN_VAR_REGEX = /^[A-Za-z]+$/
const MATH2D_X_TICK_STYLE = {
	textAnchor: "middle",
	fontSize: "10.5px",
	fontFamily: "ui-sans-serif, system-ui, sans-serif",
	fontVariantNumeric: "tabular-nums",
	fontWeight: 500,
	paintOrder: "stroke fill",
	strokeWidth: "3px",
	strokeLinejoin: "round"
} as const
const MATH2D_Y_TICK_STYLE_START = {
	...MATH2D_X_TICK_STYLE,
	textAnchor: "start"
} as const
const MATH2D_Y_TICK_STYLE_END = {
	...MATH2D_X_TICK_STYLE,
	textAnchor: "end"
} as const
const MATH2D_ORIGIN_STYLE_START = {
	...MATH2D_Y_TICK_STYLE_START,
	fontWeight: 600
} as const
const MATH2D_ORIGIN_STYLE_END = {
	...MATH2D_Y_TICK_STYLE_END,
	fontWeight: 600
} as const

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

function getMathSpacingClass(spacing: RenderedMathSpacingRole): string {
	switch (spacing) {
		case "relation":
			return "mx-[0.26em]"
		case "binary":
			return "mx-[0.2em]"
		case "punctuation":
			return "mr-[0.24em]"
		case "none":
			return ""
	}
}

function renderPlainMathRun(
	text: string,
	keyPrefix: string,
	inUprightText: boolean,
	hasPrecedingOperand: boolean,
	hasFollowingAtom: boolean
): { readonly parts: Array<ReactNode>; readonly endsWithOperand: boolean } {
	if (inUprightText) {
		return { parts: [text], endsWithOperand: true }
	}
	const styled = buildStyledPlainMathRunTokens(text, {
		hasPrecedingOperand,
		hasFollowingAtom
	})
	const parts: Array<ReactNode> = []
	let idx = 0
	for (const token of styled.tokens) {
		if (token.kind === "plain") {
			parts.push(token.text)
			continue
		}
		if (token.kind === "num") {
			parts.push(
				<span key={`${keyPrefix}-num-${idx++}`} className="not-italic tabular-nums text-math-num">
					{token.text}
				</span>
			)
		} else if (token.kind === "var") {
			parts.push(
				<span
					key={`${keyPrefix}-var-${idx++}`}
					className={
						LATIN_VAR_REGEX.test(token.text)
							? "italic tracking-[0.04em] pr-[0.12em] text-math-var"
							: "not-italic text-math-var"
					}
				>
					{token.text}
				</span>
			)
		} else if (token.kind === "op") {
			const spacingClass = getMathSpacingClass(token.spacing)
			parts.push(
				<span
					key={`${keyPrefix}-op-${idx++}`}
					className={
						spacingClass.length > 0
							? `not-italic text-math-op ${spacingClass}`
							: "not-italic text-math-op"
					}
				>
					{token.text}
				</span>
			)
		} else {
			const spacingClass = getMathSpacingClass(token.spacing)
			parts.push(
				<span
					key={`${keyPrefix}-del-${idx++}`}
					className={
						spacingClass.length > 0
							? `not-italic text-math-delim ${spacingClass}`
							: "not-italic text-math-delim"
					}
				>
					{token.text}
				</span>
			)
		}
	}
	return { parts, endsWithOperand: styled.endsWithOperand }
}

const MAX_LATEX_RECURSION_DEPTH = 24

function formatSvgLatexText(raw: string): string {
	return normalizeStemLatexCommands(raw)
		.replace(/\\vec\s*\{([^}]+)\}/g, "$1\u20d7")
		.replace(/\\(?:mathrm|text|mathbf)\s*\{([^}]+)\}/g, "$1")
		.replace(/[{}]/g, "")
		.trim()
}

export function renderFormattedLatexNodes(
	formula: string,
	keyPrefix: string,
	inUprightText = false,
	depth = 0
): Array<ReactNode> {
	if (depth > MAX_LATEX_RECURSION_DEPTH) {
		return [<span key={`${keyPrefix}-max-depth`}>{formula}</span>]
	}
	const cleaned = normalizeStemLatexCommands(formula)
	const nodes: Array<ReactNode> = []
	let i = 0
	let keyCounter = 0
	let prevWasOperand = false

	while (i < cleaned.length) {
		const rem = cleaned.slice(i)

		const envParsed = parseMatrixEnvAt(cleaned, i)
		if (envParsed !== null) {
			const colCount = Math.max(1, ...envParsed.rows.map((row) => row.length))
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
								<span key={`${matrixKey}-r${rIdx}-c${cIdx}`} className="whitespace-nowrap">
									{renderFormattedLatexNodes(
										row[cIdx] ?? "",
										`${matrixKey}-cell-${rIdx}-${cIdx}`,
										inUprightText,
										depth + 1
									)}
								</span>
							))
						)}
					</span>
					{renderMatrixBracketSvg(envParsed.env, "right", `${matrixKey}-rb`)}
				</span>
			)
			i = envParsed.nextIndex
			prevWasOperand = true
			continue
		}

		const bigOpMatch = rem.match(/^\\(iiint|iint|oint|int|sum|prod|lim)(?![A-Za-z])/)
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
							{renderFormattedLatexNodes(limits.upper, `${opKey}-up`, false, depth + 1)}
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
							{renderFormattedLatexNodes(limits.lower, `${opKey}-lo`, false, depth + 1)}
						</span>
					) : null}
				</span>
			)
			i = limits.nextIndex
			prevWasOperand = false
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
					{renderFormattedLatexNodes(innerStr, `${keyPrefix}-opi-${keyCounter}`, true, depth + 1)}
				</span>
			)
			i = afterIdx
			prevWasOperand = true
			continue
		}

		const uprightMatch = rem.match(/^\\(?:mathrm|text)\s*\{/)
		if (uprightMatch !== null) {
			const braceIdx = i + uprightMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-rm-${keyCounter++}`}
					className="not-italic font-bold text-foreground"
				>
					{renderFormattedLatexNodes(innerStr, `${keyPrefix}-rmi-${keyCounter}`, true, depth + 1)}
				</span>
			)
			i = afterIdx
			prevWasOperand = true
			continue
		}

		const boldMatch = rem.match(/^\\mathbf\s*\{/)
		if (boldMatch !== null) {
			const braceIdx = i + boldMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-bf-${keyCounter++}`}
					className="not-italic font-bold text-foreground"
				>
					{renderFormattedLatexNodes(innerStr, `${keyPrefix}-bfi-${keyCounter}`, true, depth + 1)}
				</span>
			)
			i = afterIdx
			prevWasOperand = true
			continue
		}

		const overlineMatch = rem.match(/^\\(?:overline|bar)\s*\{/)
		if (overlineMatch !== null) {
			const braceIdx = i + overlineMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span key={`${keyPrefix}-ovl-${keyCounter++}`} className="overline">
					{renderFormattedLatexNodes(
						innerStr,
						`${keyPrefix}-ovli-${keyCounter}`,
						inUprightText,
						depth + 1
					)}
				</span>
			)
			i = afterIdx
			prevWasOperand = true
			continue
		}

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
							inUprightText,
							depth + 1
						)}
					</span>
				</span>
			)
			i = afterIdx
			prevWasOperand = true
			continue
		}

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
							inUprightText,
							depth + 1
						)}
					</span>
				</span>
			)
			i = afterIdx
			prevWasOperand = true
			continue
		}

		const ceMatch = rem.match(/^\\ce\s*\{/)
		if (ceMatch !== null) {
			const braceIdx = i + ceMatch[0].length - 1
			const [ceBody, afterCeIdx] = readBracedGroup(cleaned, braceIdx)
			const converted = formatChemEquationBodyToLatex(ceBody)
			nodes.push(
				<span
					key={`${keyPrefix}-ce-${keyCounter++}`}
					data-math-ce={ceBody}
					className="not-italic font-medium text-foreground"
				>
					{renderFormattedLatexNodes(converted, `${keyPrefix}-cei-${keyCounter}`, true, depth + 1)}
				</span>
			)
			i = afterCeIdx
			prevWasOperand = true
			continue
		}

		const xArrowMatch = rem.match(/^\\x(right|left)arrow\s*(\[[^\]]*\])?\s*\{/)
		if (xArrowMatch !== null) {
			const direction = xArrowMatch[1]
			const belowRaw = xArrowMatch[2] ? xArrowMatch[2].slice(1, -1).trim() : ""
			const braceIdx = i + xArrowMatch[0].length - 1
			const [aboveRaw, afterArrowIdx] = readBracedGroup(cleaned, braceIdx)
			const arrowKey = `${keyPrefix}-xarr-${keyCounter++}`
			nodes.push(
				<span
					key={arrowKey}
					className="mx-1 inline-flex flex-col items-center justify-center align-middle leading-none not-italic"
				>
					{aboveRaw.trim().length > 0 && (
						<span className="text-[0.68em] leading-tight">
							{renderFormattedLatexNodes(
								aboveRaw.trim(),
								`${arrowKey}-ab`,
								inUprightText,
								depth + 1
							)}
						</span>
					)}
					<span className="px-1 text-[1.05em] leading-none text-math-op">
						{direction === "left" ? "⟵" : "⟶"}
					</span>
					{belowRaw.length > 0 && (
						<span className="text-[0.68em] leading-tight">
							{renderFormattedLatexNodes(belowRaw, `${arrowKey}-bl`, inUprightText, depth + 1)}
						</span>
					)}
				</span>
			)
			i = afterArrowIdx
			prevWasOperand = false
			continue
		}

		const cancelMatch = rem.match(/^\\cancel\s*\{/)
		if (cancelMatch !== null) {
			const braceIdx = i + cancelMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-cnl-${keyCounter++}`}
					className="line-through decoration-destructive/80"
				>
					{renderFormattedLatexNodes(
						innerStr,
						`${keyPrefix}-cnli-${keyCounter}`,
						inUprightText,
						depth + 1
					)}
				</span>
			)
			i = afterIdx
			prevWasOperand = true
			continue
		}

		const boxedMatch = rem.match(/^\\boxed\s*\{/)
		if (boxedMatch !== null) {
			const braceIdx = i + boxedMatch[0].length - 1
			const [innerStr, afterIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-box-${keyCounter++}`}
					className="mx-0.5 inline-block border border-foreground/70 px-1.5 py-0.5"
				>
					{renderFormattedLatexNodes(
						innerStr,
						`${keyPrefix}-boxi-${keyCounter}`,
						inUprightText,
						depth + 1
					)}
				</span>
			)
			i = afterIdx
			prevWasOperand = true
			continue
		}

		const braceAnnMatch = rem.match(/^\\(under|over)brace\s*\{/)
		if (braceAnnMatch !== null) {
			const kind = braceAnnMatch[1]
			const braceIdx = i + braceAnnMatch[0].length - 1
			const [innerStr, afterInnerIdx] = readBracedGroup(cleaned, braceIdx)
			let cursor = afterInnerIdx
			while (cursor < cleaned.length && cleaned[cursor] === " ") {
				cursor += 1
			}
			let labelStr = ""
			if (
				(kind === "under" && cleaned[cursor] === "_") ||
				(kind === "over" && cleaned[cursor] === "^")
			) {
				const [parsedLabel, afterLabelIdx] = readScriptOperand(cleaned, cursor + 1)
				labelStr = parsedLabel
				cursor = afterLabelIdx
			}
			const annKey = `${keyPrefix}-bann-${keyCounter++}`
			nodes.push(
				<span
					key={annKey}
					className="mx-0.5 inline-flex flex-col items-center align-middle not-italic"
				>
					{kind === "over" && labelStr.length > 0 && (
						<span className="border-b border-math-delim px-1 text-[0.7em] leading-tight text-muted-foreground">
							{renderFormattedLatexNodes(labelStr, `${annKey}-lbl`, inUprightText, depth + 1)}
						</span>
					)}
					<span>
						{renderFormattedLatexNodes(innerStr, `${annKey}-in`, inUprightText, depth + 1)}
					</span>
					{kind === "under" && labelStr.length > 0 && (
						<span className="border-t border-math-delim px-1 text-[0.7em] leading-tight text-muted-foreground">
							{renderFormattedLatexNodes(labelStr, `${annKey}-lbl`, inUprightText, depth + 1)}
						</span>
					)}
				</span>
			)
			i = cursor
			prevWasOperand = true
			continue
		}

		// Handle escaped literal braces \{ and \}
		const escapedBraceMatch = rem.match(/^\\([{}])/)
		if (escapedBraceMatch !== null) {
			nodes.push(
				<span key={`${keyPrefix}-ebr-${keyCounter++}`} className="not-italic text-math-delim">
					{escapedBraceMatch[1] ?? ""}
				</span>
			)
			i += 2
			prevWasOperand = escapedBraceMatch[1] === "}"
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
								inUprightText,
								depth + 1
							)}
						</span>
						<span className="px-1">
							{renderFormattedLatexNodes(
								denStr,
								`${keyPrefix}-fd-${keyCounter}`,
								inUprightText,
								depth + 1
							)}
						</span>
					</span>
				)
				i = afterDenIdx
				prevWasOperand = true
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
								{renderFormattedLatexNodes(topStr, `${binomKey}-top`, inUprightText, depth + 1)}
							</span>
							<span>
								{renderFormattedLatexNodes(botStr, `${binomKey}-bot`, inUprightText, depth + 1)}
							</span>
						</span>
						<span className="text-[1.35em] leading-none text-math-delim">)</span>
					</span>
				)
				i = afterBotIdx
				prevWasOperand = true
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
					className="mx-[1px] inline-flex items-stretch align-middle leading-[1.18] not-italic"
				>
					<sup className="-mr-[0.3em] self-start -translate-y-[0.1em] text-[0.66em] leading-none text-math-var">
						{renderFormattedLatexNodes(indexStr, `${rootKey}-idx`, inUprightText, depth + 1)}
					</sup>
					<StemRadicalSvg />
					<span className="inline-flex items-baseline border-t-[1.4px] border-math-command pt-[1px] pr-1 pl-[3px] leading-[1.15]">
						{renderFormattedLatexNodes(radStr, `${rootKey}-rad`, inUprightText, depth + 1)}
					</span>
				</span>
			)
			i = afterRadIdx
			prevWasOperand = true
			continue
		}

		const sqrtMatch = rem.match(/^\\sqrt\s*\{/)
		if (sqrtMatch !== null) {
			const braceIdx = i + sqrtMatch[0].length - 1
			const [radStr, afterRadIdx] = readBracedGroup(cleaned, braceIdx)
			nodes.push(
				<span
					key={`${keyPrefix}-sqrt-${keyCounter++}`}
					className="mx-[1px] inline-flex items-stretch align-middle leading-[1.18] not-italic"
				>
					<StemRadicalSvg />
					<span className="inline-flex items-baseline border-t-[1.4px] border-math-command pt-[1px] pr-1 pl-[3px] leading-[1.15]">
						{renderFormattedLatexNodes(
							radStr,
							`${keyPrefix}-sq-${keyCounter}`,
							inUprightText,
							depth + 1
						)}
					</span>
				</span>
			)
			i = afterRadIdx
			prevWasOperand = true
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
				prevWasOperand = false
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
					inUprightText,
					depth + 1
				)
			)
			i = nextIdx
			prevWasOperand = true
			continue
		}

		// Handle subscript _ (including vertically stacked _{sub}^{sup})
		if (cleaned[i] === "_" && i + 1 < cleaned.length) {
			const isLeftNuclide = i === 0 || cleaned.slice(0, i) === "{}"
			const stackAlignClass = isLeftNuclide ? "items-end" : "items-start"
			const [subStr, afterSubIdx] = readScriptOperand(cleaned, i + 1)
			let nextScriptIdx = afterSubIdx
			while (nextScriptIdx < cleaned.length && cleaned[nextScriptIdx] === " ") {
				nextScriptIdx += 1
			}
			if (cleaned[nextScriptIdx] === "^" && nextScriptIdx + 1 < cleaned.length) {
				const [supStr, afterSupIdx] = readScriptOperand(cleaned, nextScriptIdx + 1)
				nodes.push(
					<span
						key={`${keyPrefix}-subsup-${keyCounter++}`}
						className={`mx-[0.05em] inline-flex flex-col ${stackAlignClass} justify-center align-middle text-[0.72em] leading-[1.05] not-italic`}
					>
						<span>
							{renderFormattedLatexNodes(
								supStr,
								`${keyPrefix}-sp-${keyCounter}`,
								inUprightText,
								depth + 1
							)}
						</span>
						<span>
							{renderFormattedLatexNodes(
								subStr,
								`${keyPrefix}-sb-${keyCounter}`,
								inUprightText,
								depth + 1
							)}
						</span>
					</span>
				)
				i = afterSupIdx
				prevWasOperand = true
				continue
			}
			nodes.push(
				<sub key={`${keyPrefix}-sub-${keyCounter++}`} className="not-italic">
					{renderFormattedLatexNodes(
						subStr,
						`${keyPrefix}-sb-${keyCounter}`,
						inUprightText,
						depth + 1
					)}
				</sub>
			)
			i = afterSubIdx
			prevWasOperand = true
			continue
		}

		// Handle superscript ^ (including vertically stacked ^{sup}_{sub})
		if (cleaned[i] === "^" && i + 1 < cleaned.length) {
			const isLeftNuclide = i === 0 || cleaned.slice(0, i) === "{}"
			const stackAlignClass = isLeftNuclide ? "items-end" : "items-start"
			const [supStr, afterSupIdx] = readScriptOperand(cleaned, i + 1)
			let nextScriptIdx = afterSupIdx
			while (nextScriptIdx < cleaned.length && cleaned[nextScriptIdx] === " ") {
				nextScriptIdx += 1
			}
			if (cleaned[nextScriptIdx] === "_" && nextScriptIdx + 1 < cleaned.length) {
				const [subStr, afterSubIdx] = readScriptOperand(cleaned, nextScriptIdx + 1)
				nodes.push(
					<span
						key={`${keyPrefix}-supsub-${keyCounter++}`}
						className={`mx-[0.05em] inline-flex flex-col ${stackAlignClass} justify-center align-middle text-[0.72em] leading-[1.05] not-italic`}
					>
						<span>
							{renderFormattedLatexNodes(
								supStr,
								`${keyPrefix}-sp-${keyCounter}`,
								inUprightText,
								depth + 1
							)}
						</span>
						<span>
							{renderFormattedLatexNodes(
								subStr,
								`${keyPrefix}-sb-${keyCounter}`,
								inUprightText,
								depth + 1
							)}
						</span>
					</span>
				)
				i = afterSubIdx
				prevWasOperand = true
				continue
			}
			nodes.push(
				<sup key={`${keyPrefix}-sup-${keyCounter++}`} className="not-italic">
					{renderFormattedLatexNodes(
						supStr,
						`${keyPrefix}-sp-${keyCounter}`,
						inUprightText,
						depth + 1
					)}
				</sup>
			)
			i = afterSupIdx
			prevWasOperand = true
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
					<span key={`${keyPrefix}-cmd-${keyCounter++}`} className="not-italic text-math-command">
						{cmdMatch[1] ?? ""}
					</span>
				)
				i += cmdMatch[0].length
				prevWasOperand = true
				continue
			}
		}
		const plainRun = renderPlainMathRun(
			cleaned.slice(i, runEnd),
			`${keyPrefix}-run-${keyCounter++}`,
			inUprightText,
			prevWasOperand,
			runEnd < cleaned.length
		)
		nodes.push(...plainRun.parts)
		prevWasOperand = plainRun.endsWithOperand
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

export function sanitizeStemMarkdownUrl(rawUrl: string, mode: "link" | "image"): string | null {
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
	const unescaped = stripAsciiControlCharacters(decodeMarkdownUrlEntities(decoded)).trim()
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
			/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(strippedControls)
		return safeRasterMatch ? strippedControls : null
	}

	if (mode === "link" && schemeProbe.startsWith("mailto:")) {
		return /^mailto:[^\s<>"]+$/i.test(strippedControls) ? strippedControls : null
	}

	let parsedDecoded: URL
	let parsedRaw: URL
	try {
		parsedDecoded = new URL(unescaped)
		parsedRaw = new URL(strippedControls)
	} catch {
		return null
	}
	if (
		parsedDecoded.username.length > 0 ||
		parsedDecoded.password.length > 0 ||
		parsedRaw.username.length > 0 ||
		parsedRaw.password.length > 0
	) {
		return null
	}
	if (parsedDecoded.protocol !== "https:" || parsedRaw.protocol !== "https:") {
		return null
	}
	if (
		isPrivateOrMetadataHostname(parsedDecoded.hostname) ||
		isPrivateOrMetadataHostname(parsedRaw.hostname)
	) {
		return null
	}
	return parsedRaw.href
}

const INLINE_PROSE_FORMAT_REGEX =
	/(``(?:[^`\n]|`(?!`))+?``|`[^`\n]+?`|\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g

const INLINE_CODE_CLASS_NAME =
	"rounded-sm border border-border/70 bg-muted/60 px-1 py-0.5 font-mono text-[0.88em] text-foreground"

function unwrapDoubleBacktickCode(raw: string): string {
	const inner = raw.slice(2, -2)
	if (
		inner.length >= 2 &&
		inner.startsWith(" ") &&
		inner.endsWith(" ") &&
		inner.trim().length > 0
	) {
		return inner.slice(1, -1)
	}
	return inner
}

function renderInlineMarkdownText(
	plainText: string,
	keyPrefix: string,
	depth = 0
): Array<ReactNode> {
	if (depth > 4 || (!plainText.includes("*") && !plainText.includes("`"))) {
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
		if (raw.startsWith("``") && raw.endsWith("``") && raw.length > 4) {
			out.push(
				<code key={`${keyPrefix}-code-${tokenIndex++}`} className={INLINE_CODE_CLASS_NAME}>
					{unwrapDoubleBacktickCode(raw)}
				</code>
			)
		} else if (raw.startsWith("`") && raw.endsWith("`") && raw.length > 2) {
			out.push(
				<code key={`${keyPrefix}-code-${tokenIndex++}`} className={INLINE_CODE_CLASS_NAME}>
					{raw.slice(1, -1)}
				</code>
			)
		} else if (raw.startsWith("**") && raw.endsWith("**") && raw.length > 4) {
			const idx = tokenIndex++
			out.push(
				<strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-foreground">
					{renderInlineMarkdownText(raw.slice(2, -2), `${keyPrefix}-b-${idx}`, depth + 1)}
				</strong>
			)
		} else if (raw.startsWith("*") && raw.endsWith("*") && raw.length > 2) {
			const idx = tokenIndex++
			out.push(
				<em key={`${keyPrefix}-em-${idx}`} className="italic">
					{renderInlineMarkdownText(raw.slice(1, -1), `${keyPrefix}-em-${idx}`, depth + 1)}
				</em>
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

function renderProseSegmentWithInlineMath(
	segment: string,
	prefix: string,
	counter: { value: number }
): Array<ReactNode> {
	if (!segment.includes("$")) {
		return renderInlineMarkdownText(segment, `${prefix}-txt-${counter.value++}`)
	}
	const elements: Array<ReactNode> = []
	const lines = segment.split("\n")
	for (let lineIdx = 0; lineIdx < lines.length; lineIdx += 1) {
		const line = lines[lineIdx] ?? ""
		if (lineIdx > 0) {
			elements.push("\n")
		}
		const spans = findInlineMathSpansInLine(line)
		if (spans.length === 0) {
			if (line.length > 0) {
				elements.push(...renderInlineMarkdownText(line, `${prefix}-txt-${counter.value++}`))
			}
			continue
		}
		let cursor = 0
		for (const span of spans) {
			if (span.from > cursor) {
				elements.push(
					...renderInlineMarkdownText(
						line.slice(cursor, span.from),
						`${prefix}-txt-${counter.value++}`
					)
				)
			}
			const formula = line.slice(span.contentFrom, span.contentTo).trim()
			const idx = counter.value++
			elements.push(
				<span
					key={`${prefix}-inl-${idx}`}
					className="inline font-sans font-bold not-italic tabular-nums text-foreground"
					data-math-inline={formula}
				>
					{renderFormattedLatexNodes(formula, `${prefix}-i-${idx}`)}
				</span>
			)
			cursor = span.to
		}
		if (cursor < line.length) {
			elements.push(
				...renderInlineMarkdownText(line.slice(cursor), `${prefix}-txt-${counter.value++}`)
			)
		}
	}
	return elements
}

type ProseLinkPreviewChunk =
	| { readonly kind: "text"; readonly text: string }
	| { readonly kind: "link-preview"; readonly metadata: LinkPreviewMetadata }

function countUnescapedDoubleDollars(line: string): number {
	let count = 0
	for (let i = 0; i < line.length - 1; i += 1) {
		if (line[i] === "$" && line[i + 1] === "$" && !isEscapedAt(line, i)) {
			count += 1
			i += 1
		}
	}
	return count
}

function splitProseLinkPreviewChunks(text: string): ReadonlyArray<ProseLinkPreviewChunk> {
	if (!text.includes("link-preview{")) {
		return [{ kind: "text", text }]
	}
	const lines = text.split("\n")
	const chunks: Array<ProseLinkPreviewChunk> = []
	let bufferedLines: Array<string> = []
	let insideDisplayMath = false
	let openFenceChar: "`" | "~" | null = null
	let openFenceLength = 0

	const flushBuffered = () => {
		if (bufferedLines.length === 0) {
			return
		}
		const joined = bufferedLines.join("\n").trim()
		bufferedLines = []
		if (joined.length > 0) {
			chunks.push({ kind: "text", text: joined })
		}
	}

	let i = 0
	while (i < lines.length) {
		const line = lines[i] ?? ""
		if (openFenceChar !== null) {
			const trimmed = line.trim()
			if (
				trimmed.length >= openFenceLength &&
				trimmed.split("").every((ch) => ch === openFenceChar)
			) {
				openFenceChar = null
				openFenceLength = 0
			}
			bufferedLines.push(line)
			i += 1
			continue
		}
		if (!insideDisplayMath) {
			const fenceOpen = line.match(/^[ \t]{0,3}(`{3,}|~{3,})(.*)$/)
			if (fenceOpen !== null) {
				const fence = fenceOpen[1] ?? "```"
				const fenceChar = fence[0] === "~" ? "~" : "`"
				const info = fenceOpen[2] ?? ""
				if (!(fenceChar === "`" && info.includes("`"))) {
					openFenceChar = fenceChar
					openFenceLength = fence.length
					bufferedLines.push(line)
					i += 1
					continue
				}
			}
			const matchedLinkPreview = matchLinkPreviewBlockAtLine(lines, i)
			if (matchedLinkPreview !== null) {
				const candidateBlock = matchedLinkPreview.hasClosingFence
					? lines.slice(i, matchedLinkPreview.closeLineIndex + 1).join("\n")
					: line.trim()
				const parsed = parseLinkPreviewComarkBlock(candidateBlock)
				flushBuffered()
				if (parsed !== null) {
					chunks.push({ kind: "link-preview", metadata: parsed })
				}
				i = matchedLinkPreview.closeLineIndex + 1
				continue
			}
		}
		if (countUnescapedDoubleDollars(line) % 2 === 1) {
			insideDisplayMath = !insideDisplayMath
		}
		bufferedLines.push(line)
		i += 1
	}

	flushBuffered()
	return chunks
}

function renderProseChunkWithMathAndImages(
	text: string,
	prefix: string,
	counter: { value: number },
	locale: "vi" | "en"
): Array<ReactNode> {
	const copy = STEM_RENDERER_COPY[locale]
	const elements: Array<ReactNode> = []
	let lastIndex = 0

	for (const match of text.matchAll(PROSE_IMAGE_OR_DISPLAY_REGEX)) {
		const matchIndex = match.index ?? 0
		const token = match[0] ?? ""
		if (token.startsWith("$$") && isEscapedAt(text, matchIndex)) {
			continue
		}
		if (matchIndex > lastIndex) {
			elements.push(
				...renderProseSegmentWithInlineMath(text.slice(lastIndex, matchIndex), prefix, counter)
			)
		}
		const imgAlt = match[2]
		const imgSrc = match[3]

		if (token.startsWith("![") && imgSrc !== undefined) {
			const safeSrc = sanitizeStemMarkdownUrl(imgSrc, "image")
			if (safeSrc !== null) {
				elements.push(
					<figure
						key={`${prefix}-img-${counter.value++}`}
						className="my-3 flex flex-col items-center"
					>
						<img
							src={safeSrc}
							alt={imgAlt ?? copy.imageAltFallback}
							loading="lazy"
							referrerPolicy="no-referrer"
							className="max-h-72 max-w-full rounded border border-border bg-card p-2 object-contain"
						/>
					</figure>
				)
			}
		} else if (token.startsWith("$$") && token.endsWith("$$")) {
			const formula = token.slice(2, -2).trim()
			const idx = counter.value++
			elements.push(
				<div
					key={`${prefix}-disp-${idx}`}
					className="my-2 max-w-full overflow-x-auto pr-1 font-sans text-[1.05em] font-semibold not-italic tabular-nums text-foreground"
					data-math-display={formula}
				>
					{renderFormattedLatexNodes(formula, `${prefix}-d-${idx}`)}
				</div>
			)
		}
		lastIndex = matchIndex + token.length
	}

	if (lastIndex < text.length) {
		elements.push(...renderProseSegmentWithInlineMath(text.slice(lastIndex), prefix, counter))
	}

	return elements
}

function renderProseWithMathAndImages(
	text: string,
	prefix: string,
	locale: "vi" | "en" = "vi"
): Array<ReactNode> {
	const counter = { value: 0 }
	const chunks = splitProseLinkPreviewChunks(text)
	if (chunks.length === 1 && chunks[0]?.kind === "text") {
		return renderProseChunkWithMathAndImages(chunks[0].text, prefix, counter, locale)
	}
	const elements: Array<ReactNode> = []
	for (const chunk of chunks) {
		if (chunk.kind === "link-preview") {
			elements.push(
				<LinkPreviewCard key={`${prefix}-lp-${counter.value++}`} metadata={chunk.metadata} />
			)
		} else {
			elements.push(...renderProseChunkWithMathAndImages(chunk.text, prefix, counter, locale))
		}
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
			readonly name: "sin" | "cos" | "tan" | "sqrt" | "cbrt" | "abs" | "ln" | "log" | "exp"
	  }

const tokenizeMathExpression = (rawExpression: string): ReadonlyArray<MathToken> | null => {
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
				lower === "cbrt" ||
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
			prev !== undefined && (prev.kind === "num" || prev.kind === "var" || prev.kind === "rparen")
		const currStartsValue =
			token.kind === "num" || token.kind === "var" || token.kind === "lparen" || token.kind === "fn"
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
			if (base < 0 && !Number.isInteger(exponent)) {
				for (const denom of [3, 5, 7, 9]) {
					const num = Math.round(exponent * denom)
					if (Math.abs(exponent * denom - num) < 1e-6) {
						return (num % 2 === 0 ? 1 : -1) * Math.pow(-base, exponent)
					}
				}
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
				case "cbrt":
					return Math.cbrt(arg)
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

export const evaluateMath2DExpression = (expression: string, xValue: number): number | null =>
	evaluateMathTokensWithVars(expression, { x: xValue })

export const evaluateMath3DSurfaceExpression = (
	expression: string,
	xValue: number,
	yValue: number
): number | null => evaluateMathTokensWithVars(expression, { x: xValue, y: yValue })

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

	const project3DPoint = (vx: number, vy: number, vz: number): string => {
		const clampedZ = Math.max(-2.5, Math.min(2.5, vz * 0.45))
		const rx = vx * cosA - vy * sinA
		const ry = vx * sinA + vy * cosA
		const sx = Number((centerX + rx * scale).toFixed(2))
		const sy = Number((centerY - (clampedZ * cosE - ry * sinE) * scale).toFixed(2))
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

export interface CartesianAxisTicks {
	readonly step: number
	readonly ticks: ReadonlyArray<number>
}

const MATH2D_SERIES_STROKE_VARS: ReadonlyArray<string> = [
	"var(--color-math-command)",
	"var(--color-math-fn)",
	"var(--color-math-var)",
	"var(--color-math-num)"
]

export function computeCartesianAxisTicks(
	min: number,
	max: number,
	targetMaxTicks = 10
): CartesianAxisTicks {
	const span = max - min
	if (!Number.isFinite(span) || span <= 0) {
		return { step: 1, ticks: [0] }
	}
	const roughStep = span / Math.max(2, targetMaxTicks)
	const magnitude = 10 ** Math.floor(Math.log10(roughStep))
	const normalized = roughStep / magnitude
	const multiplier = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10
	const step = Number((multiplier * magnitude).toPrecision(12))
	const firstIndex = Math.ceil(min / step - 1e-9)
	const lastIndex = Math.floor(max / step + 1e-9)
	const ticks: Array<number> = []
	for (let idx = firstIndex; idx <= lastIndex; idx += 1) {
		const raw = idx * step
		const value = Math.abs(raw) < step * 1e-9 ? 0 : Number(raw.toFixed(6))
		if (value >= min - 1e-9 && value <= max + 1e-9) {
			ticks.push(value)
		}
	}
	return { step, ticks }
}

function formatAxisTickNumber(value: number): string {
	if (Math.abs(value) < 1e-9) {
		return "0"
	}
	if (Math.abs(value) >= 10000) {
		const kVal = Number((value / 1000).toFixed(1))
		return `${kVal}k`
	}
	return Number(value.toFixed(4)).toString()
}

export interface Math2DViewport {
	readonly xMin: number
	readonly xMax: number
	readonly yMin: number
	readonly yMax: number
}

function roundOutwardToNiceStep(
	minVal: number,
	maxVal: number,
	minSpan: number
): readonly [number, number] {
	let lo = minVal
	let hi = maxVal
	if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
		return [-5, 5]
	}
	if (hi - lo < minSpan) {
		const mid = (lo + hi) / 2
		lo = mid - minSpan / 2
		hi = mid + minSpan / 2
	}
	const span = hi - lo
	const paddedLo = lo - span * 0.14
	const paddedHi = hi + span * 0.14
	const step = computeCartesianAxisTicks(paddedLo, paddedHi, 8).step
	const roundedLo = Math.floor(paddedLo / step) * step
	const roundedHi = Math.ceil(paddedHi / step) * step
	return [Number(roundedLo.toFixed(6)), Number(roundedHi.toFixed(6))]
}

export function computeAutoFitMath2DViewport(input: {
	readonly functions: Math2DBlockSpec["functions"]
	readonly vectors: Math2DBlockSpec["vectors"]
	readonly baseXDomain: readonly [number, number]
	readonly baseYDomain: readonly [number, number]
}): Math2DViewport {
	const baseXMin = input.baseXDomain[0] < input.baseXDomain[1] ? input.baseXDomain[0] : -5
	const baseXMax = input.baseXDomain[0] < input.baseXDomain[1] ? input.baseXDomain[1] : 5
	const baseYMin = input.baseYDomain[0] < input.baseYDomain[1] ? input.baseYDomain[0] : -5
	const baseYMax = input.baseYDomain[0] < input.baseYDomain[1] ? input.baseYDomain[1] : 5

	let minX = Number.POSITIVE_INFINITY
	let maxX = Number.NEGATIVE_INFINITY
	let minY = Number.POSITIVE_INFINITY
	let maxY = Number.NEGATIVE_INFINITY

	const includePoint = (x: number, y: number) => {
		if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(y) > 1e5) {
			return
		}
		minX = Math.min(minX, x)
		maxX = Math.max(maxX, x)
		minY = Math.min(minY, y)
		maxY = Math.max(maxY, y)
	}

	for (const vec of input.vectors) {
		includePoint(vec.tail[0], vec.tail[1])
		includePoint(vec.tip[0], vec.tip[1])
	}

	if (input.functions.length > 0) {
		const featurePoints: Array<{ readonly x: number; readonly y: number }> = []
		const scanRadius = 60
		const scanSteps = 240
		for (const fn of input.functions) {
			const yAtZero = evaluateMath2DExpression(fn.expression, 0)
			if (yAtZero !== null && Math.abs(yAtZero) <= 1e4) {
				featurePoints.push({ x: 0, y: yAtZero })
			}
			const xs: Array<number> = []
			const ys: Array<number | null> = []
			for (let i = 0; i <= scanSteps; i += 1) {
				const x = -scanRadius + (2 * scanRadius * i) / scanSteps
				xs.push(x)
				const y = evaluateMath2DExpression(fn.expression, x)
				ys.push(y !== null && Math.abs(y) <= 1e4 ? y : null)
			}
			for (let i = 1; i < ys.length - 1; i += 1) {
				const yPrev = ys[i - 1]
				const yCurr = ys[i]
				const yNext = ys[i + 1]
				const xCurr = xs[i]
				if (
					yPrev === null ||
					yPrev === undefined ||
					yCurr === null ||
					yCurr === undefined ||
					yNext === null ||
					yNext === undefined ||
					xCurr === undefined
				) {
					continue
				}
				const d1 = yCurr - yPrev
				const d2 = yNext - yCurr
				const isExtremum = (d1 <= 0 && d2 >= 0) || (d1 >= 0 && d2 <= 0)
				const crossesZero = yPrev * yCurr <= 0 && Math.abs(yCurr - yPrev) < 1e3
				if ((isExtremum && (Math.abs(d1) > 1e-6 || Math.abs(d2) > 1e-6)) || crossesZero) {
					featurePoints.push({ x: xCurr, y: yCurr })
				}
			}
		}

		for (const pt of featurePoints) {
			includePoint(pt.x, pt.y)
		}

		const sampleXMin = Number.isFinite(minX) ? Math.min(minX - 4, -5) : baseXMin
		const sampleXMax = Number.isFinite(maxX) ? Math.max(maxX + 4, 5) : baseXMax
		const clampedXSpan = Math.min(120, Math.max(10, sampleXMax - sampleXMin))
		const xMid = Number.isFinite(minX) && Number.isFinite(maxX) ? (minX + maxX) / 2 : 0
		const probeMinX = xMid - clampedXSpan / 2
		const probeMaxX = xMid + clampedXSpan / 2

		const sampledYs: Array<number> = []
		for (const fn of input.functions) {
			for (let i = 0; i <= 40; i += 1) {
				const x = probeMinX + ((probeMaxX - probeMinX) * i) / 40
				const y = evaluateMath2DExpression(fn.expression, x)
				if (y !== null && Math.abs(y) <= 1e4) {
					sampledYs.push(y)
				}
			}
		}
		if (sampledYs.length > 0) {
			sampledYs.sort((a, b) => a - b)
			const qLo = sampledYs[Math.floor(sampledYs.length * 0.1)] ?? sampledYs[0]
			const qHi =
				sampledYs[Math.min(sampledYs.length - 1, Math.ceil(sampledYs.length * 0.9))] ??
				sampledYs[sampledYs.length - 1]
			if (qLo !== undefined && qHi !== undefined) {
				includePoint(probeMinX, qLo)
				includePoint(probeMaxX, qHi)
			}
		}
	}

	if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
		return { xMin: baseXMin, xMax: baseXMax, yMin: baseYMin, yMax: baseYMax }
	}

	const rawXSpan = Math.max(4, maxX - minX)
	const rawYSpan = Math.max(4, maxY - minY)
	if (minX > 0 && minX <= rawXSpan * 1.25) {
		minX = 0
	}
	if (maxX < 0 && -maxX <= rawXSpan * 1.25) {
		maxX = 0
	}
	if (minY > 0 && minY <= rawYSpan * 1.25) {
		minY = 0
	}
	if (maxY < 0 && -maxY <= rawYSpan * 1.25) {
		maxY = 0
	}

	const [xMin, xMax] = roundOutwardToNiceStep(minX, maxX, 8)
	const [yMin, yMax] = roundOutwardToNiceStep(minY, maxY, 8)
	return { xMin, xMax, yMin, yMax }
}

export function computeInitialMath2DViewport(input: {
	readonly functions: Math2DBlockSpec["functions"]
	readonly vectors: Math2DBlockSpec["vectors"]
	readonly baseXDomain: readonly [number, number]
	readonly baseYDomain: readonly [number, number]
}): Math2DViewport {
	const xMin = input.baseXDomain[0] < input.baseXDomain[1] ? input.baseXDomain[0] : -5
	const xMax = input.baseXDomain[0] < input.baseXDomain[1] ? input.baseXDomain[1] : 5
	const yMin = input.baseYDomain[0] < input.baseYDomain[1] ? input.baseYDomain[0] : -5
	const yMax = input.baseYDomain[0] < input.baseYDomain[1] ? input.baseYDomain[1] : 5

	const isDefaultXWindow = xMin === -5 && xMax === 5
	const isDefaultYWindow = yMin === -5 && yMax === 5
	if (!isDefaultYWindow) {
		return { xMin, xMax, yMin, yMax }
	}

	if (isDefaultXWindow) {
		const hasOutOfBoundsVector = input.vectors.some(
			(vec) =>
				vec.tail[0] < xMin ||
				vec.tail[0] > xMax ||
				vec.tail[1] < yMin ||
				vec.tail[1] > yMax ||
				vec.tip[0] < xMin ||
				vec.tip[0] > xMax ||
				vec.tip[1] < yMin ||
				vec.tip[1] > yMax
		)
		if (hasOutOfBoundsVector) {
			return computeAutoFitMath2DViewport(input)
		}
	}

	if (input.functions.length > 0) {
		let visibleSamples = 0
		const domainYs: Array<number> = []
		for (const fn of input.functions) {
			for (let i = 0; i <= 40; i += 1) {
				const x = xMin + ((xMax - xMin) * i) / 40
				const y = evaluateMath2DExpression(fn.expression, x)
				if (y !== null && Number.isFinite(y)) {
					if (y >= yMin && y <= yMax) {
						visibleSamples += 1
					}
					if (Math.abs(y) <= 1e5) {
						domainYs.push(y)
					}
				}
			}
		}
		if (visibleSamples === 0) {
			if (isDefaultXWindow) {
				return computeAutoFitMath2DViewport(input)
			}
			if (domainYs.length > 0) {
				let minY = Math.min(...domainYs)
				let maxY = Math.max(...domainYs)
				const rawYSpan = Math.max(4, maxY - minY)
				if (minY > 0 && minY <= rawYSpan * 1.25) {
					minY = 0
				}
				if (maxY < 0 && -maxY <= rawYSpan * 1.25) {
					maxY = 0
				}
				const [fittedYMin, fittedYMax] = roundOutwardToNiceStep(minY, maxY, 8)
				return { xMin, xMax, yMin: fittedYMin, yMax: fittedYMax }
			}
			const autoFitted = computeAutoFitMath2DViewport(input)
			return { xMin, xMax, yMin: autoFitted.yMin, yMax: autoFitted.yMax }
		}
	}

	return { xMin, xMax, yMin, yMax }
}

export function zoomMath2DViewport(viewport: Math2DViewport, factor: number): Math2DViewport {
	const cx = (viewport.xMin + viewport.xMax) / 2
	const cy = (viewport.yMin + viewport.yMax) / 2
	const nextHalfX = Math.min(100000, Math.max(0.02, ((viewport.xMax - viewport.xMin) / 2) * factor))
	const nextHalfY = Math.min(100000, Math.max(0.02, ((viewport.yMax - viewport.yMin) / 2) * factor))
	return {
		xMin: Number((cx - nextHalfX).toFixed(4)),
		xMax: Number((cx + nextHalfX).toFixed(4)),
		yMin: Number((cy - nextHalfY).toFixed(4)),
		yMax: Number((cy + nextHalfY).toFixed(4))
	}
}

export function panMath2DViewport(
	viewport: Math2DViewport,
	dxWorld: number,
	dyWorld: number
): Math2DViewport {
	return {
		xMin: Number((viewport.xMin + dxWorld).toFixed(4)),
		xMax: Number((viewport.xMax + dxWorld).toFixed(4)),
		yMin: Number((viewport.yMin + dyWorld).toFixed(4)),
		yMax: Number((viewport.yMax + dyWorld).toFixed(4))
	}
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
	const steps = 160
	const ySpan = Math.max(1e-6, input.yMax - input.yMin)
	const yLowerBound = input.yMin - ySpan * 2.5
	const yUpperBound = input.yMax + ySpan * 2.5
	const maxJump = ySpan * 1.8
	const polylines: Array<string> = []
	let currentSegment: Array<string> = []
	let prevY: number | null = null

	for (let i = 0; i <= steps; i += 1) {
		const x = input.xMin + ((input.xMax - input.xMin) * i) / steps
		const y = evaluateMath2DExpression(input.expression, x)
		const isDiscontinuous = prevY !== null && y !== null && Math.abs(y - prevY) > maxJump
		if (y !== null && y >= yLowerBound && y <= yUpperBound && !isDiscontinuous) {
			const sx = input.projectX(x)
			const sy = input.projectY(y)
			currentSegment.push(`${sx},${sy}`)
			prevY = y
		} else {
			if (currentSegment.length >= 2) {
				polylines.push(currentSegment.join(" "))
			}
			currentSegment =
				y !== null && y >= yLowerBound && y <= yUpperBound
					? [`${input.projectX(x)},${input.projectY(y)}`]
					: []
			prevY = y !== null && y >= yLowerBound && y <= yUpperBound ? y : null
		}
	}
	if (currentSegment.length >= 2) {
		polylines.push(currentSegment.join(" "))
	}
	return polylines
}

function getChemElementColorVar(symbol: string): string {
	if (symbol === "O") {
		return "var(--color-destructive)"
	}
	if (symbol === "N") {
		return "var(--color-math-command)"
	}
	if (symbol === "S" || symbol === "P") {
		return "var(--color-math-num)"
	}
	if (symbol === "F" || symbol === "Cl" || symbol === "Br" || symbol === "I") {
		return "var(--color-math-fn)"
	}
	return "var(--color-foreground)"
}

const MATH2D_PAD = {
	left: 36,
	right: 344,
	top: 18,
	bottom: 216
} as const

interface Math2DChartGeometry {
	readonly xMin: number
	readonly xMax: number
	readonly yMin: number
	readonly yMax: number
	readonly padLeft: number
	readonly padRight: number
	readonly padTop: number
	readonly padBottom: number
	readonly plotWidth: number
	readonly plotHeight: number
	readonly projectX: (xVal: number) => number
	readonly projectY: (yVal: number) => number
	readonly hasZeroX: boolean
	readonly hasZeroY: boolean
	readonly axisY: number
	readonly axisX: number
	readonly xTicks: ReadonlyArray<number>
	readonly yTicks: ReadonlyArray<number>
	readonly xLabelsAboveAxis: boolean
	readonly yLabelsRightOfAxis: boolean
}

function computeMath2DChartGeometry(viewport: Math2DViewport): Math2DChartGeometry {
	const { xMin, xMax, yMin, yMax } = viewport
	const padLeft = MATH2D_PAD.left
	const padRight = MATH2D_PAD.right
	const padTop = MATH2D_PAD.top
	const padBottom = MATH2D_PAD.bottom
	const plotWidth = padRight - padLeft
	const plotHeight = padBottom - padTop

	const projectX = (xVal: number): number =>
		Number((padLeft + ((xVal - xMin) / (xMax - xMin)) * plotWidth).toFixed(2))
	const projectY = (yVal: number): number =>
		Number((padBottom - ((yVal - yMin) / (yMax - yMin)) * plotHeight).toFixed(2))

	const hasZeroX = xMin <= 0 && xMax >= 0
	const hasZeroY = yMin <= 0 && yMax >= 0
	const axisY = hasZeroY ? projectY(0) : padBottom
	const axisX = hasZeroX ? projectX(0) : padLeft
	const xMaxAbs = Math.max(Math.abs(xMin), Math.abs(xMax))
	const xTargetTicks = xMaxAbs >= 20 ? 8 : 10
	const xTicks = computeCartesianAxisTicks(xMin, xMax, xTargetTicks).ticks
	const yTicks = computeCartesianAxisTicks(yMin, yMax, 10).ticks
	const xLabelsAboveAxis = axisY > padBottom - 16
	const yLabelsRightOfAxis = axisX < padLeft + 28

	return {
		xMin,
		xMax,
		yMin,
		yMax,
		padLeft,
		padRight,
		padTop,
		padBottom,
		plotWidth,
		plotHeight,
		projectX,
		projectY,
		hasZeroX,
		hasZeroY,
		axisY,
		axisX,
		xTicks,
		yTicks,
		xLabelsAboveAxis,
		yLabelsRightOfAxis
	}
}

function computeMath2DShadedPolygonPoints(
	region: NonNullable<Math2DBlockSpec["shadedRegions"]>[number],
	functions: Math2DBlockSpec["functions"],
	projectX: (xVal: number) => number,
	projectY: (yVal: number) => number
): string | null {
	const upperFn = functions.find((f) => f.id === region.upperFnId) ?? functions[0]
	if (upperFn === undefined) {
		return null
	}
	const lowerFn = region.lowerFnId ? functions.find((f) => f.id === region.lowerFnId) : undefined
	const steps = 28
	const topPts: Array<string> = []
	const botPts: Array<string> = []
	for (let s = 0; s <= steps; s += 1) {
		const rx = region.fromX + ((region.toX - region.fromX) * s) / steps
		const uy = evaluateMath2DExpression(upperFn.expression, rx) ?? 0
		const ly = lowerFn !== undefined ? (evaluateMath2DExpression(lowerFn.expression, rx) ?? 0) : 0
		topPts.push(`${projectX(rx)},${projectY(uy)}`)
		botPts.unshift(`${projectX(rx)},${projectY(ly)}`)
	}
	return [...topPts, ...botPts].join(" ")
}

function Math2DChartHeader({
	spec,
	locale,
	isAtInitial,
	touchPanActive,
	onZoomOut,
	onZoomIn,
	onAutoFit,
	onReset,
	onToggleTouchPan
}: {
	readonly spec: Math2DBlockSpec
	readonly locale: "vi" | "en"
	readonly isAtInitial: boolean
	readonly touchPanActive: boolean
	readonly onZoomOut: () => void
	readonly onZoomIn: () => void
	readonly onAutoFit: () => void
	readonly onReset: () => void
	readonly onToggleTouchPan: () => void
}) {
	const copy = STEM_RENDERER_COPY[locale]
	return (
		<div className="flex flex-wrap items-center justify-between gap-2">
			<div className="flex flex-wrap items-center gap-1.5">
				<Badge variant="outline">{copy.math2dBadge}</Badge>
				{spec.functions.map((fn, fnIndex) => {
					const seriesColor =
						MATH2D_SERIES_STROKE_VARS[fnIndex % MATH2D_SERIES_STROKE_VARS.length] ??
						"var(--color-math-command)"
					return (
						<span
							key={fn.id}
							data-math2d-legend={fn.id}
							className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-foreground"
						>
							<span
								aria-hidden="true"
								className="inline-block size-2 shrink-0 rounded-full"
								style={{ backgroundColor: seriesColor }}
							/>
							<span>
								{renderFormattedLatexNodes(fn.labelLatex ?? fn.expression, `m2d-leg-${fn.id}`)}
							</span>
						</span>
					)
				})}
			</div>
			<UiToolbar.Root
				orientation="horizontal"
				aria-label={copy.math2dToolbarAria}
				dataSlot="math2d-viewport-toolbar"
				className="inline-flex items-center gap-0.5 rounded-sm border border-border/80 bg-muted/25 p-0.5"
			>
				<UiToolbar.Button
					dataSlot="math2d-zoom-out"
					title={copy.math2dZoomOutTitle}
					aria-label={copy.math2dZoomOutAria}
					onClick={onZoomOut}
					className="inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
				>
					<ZoomOut className="size-3.5" aria-hidden="true" />
				</UiToolbar.Button>
				<UiToolbar.Button
					dataSlot="math2d-zoom-in"
					title={copy.math2dZoomInTitle}
					aria-label={copy.math2dZoomInAria}
					onClick={onZoomIn}
					className="inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
				>
					<ZoomIn className="size-3.5" aria-hidden="true" />
				</UiToolbar.Button>
				<UiToolbar.Button
					dataSlot="math2d-fit"
					title={copy.math2dFitLabel}
					aria-label={copy.math2dFitLabel}
					onClick={onAutoFit}
					className="inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
				>
					<Maximize2 className="size-3" aria-hidden="true" />
				</UiToolbar.Button>
				<UiToolbar.Button
					dataSlot="math2d-reset"
					title={copy.math2dResetLabel}
					aria-label={copy.math2dResetLabel}
					disabled={isAtInitial}
					onClick={onReset}
					className="inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border aria-disabled:opacity-40 data-[disabled]:opacity-40"
				>
					<RotateCcw className="size-3" aria-hidden="true" />
				</UiToolbar.Button>
				<UiToolbar.Button
					dataSlot="math2d-pan-toggle"
					aria-pressed={touchPanActive}
					title={copy.math2dPanTitle}
					aria-label={copy.math2dPanAria}
					onClick={onToggleTouchPan}
					className={`inline-flex size-6 items-center justify-center rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border ${touchPanActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-background hover:text-foreground"}`}
				>
					<Hand className="size-3" aria-hidden="true" />
				</UiToolbar.Button>
			</UiToolbar.Root>
		</div>
	)
}

function Math2DGridAndAxesLayer({
	geometry,
	plotClipId
}: {
	readonly geometry: Math2DChartGeometry
	readonly plotClipId: string
}) {
	const {
		padLeft,
		padRight,
		padTop,
		padBottom,
		plotWidth,
		plotHeight,
		axisX,
		axisY,
		xTicks,
		yTicks,
		projectX,
		projectY,
		xLabelsAboveAxis,
		yLabelsRightOfAxis
	} = geometry

	return (
		<>
			<rect
				x={padLeft}
				y={padTop}
				width={plotWidth}
				height={plotHeight}
				rx={3}
				fill="var(--color-background)"
				stroke="var(--color-border)"
				strokeOpacity={0.65}
				strokeWidth={0.9}
			/>

			<g data-math2d-grid="true" clipPath={`url(#${plotClipId})`}>
				{xTicks.map((tick) => {
					if (Math.abs(tick) < 1e-9) {
						return null
					}
					const sx = projectX(tick)
					return (
						<line
							key={`gx-${tick}`}
							x1={sx}
							y1={padTop}
							x2={sx}
							y2={padBottom}
							stroke="var(--color-border)"
							strokeOpacity={0.5}
							strokeWidth={0.75}
						/>
					)
				})}
				{yTicks.map((tick) => {
					if (Math.abs(tick) < 1e-9) {
						return null
					}
					const sy = projectY(tick)
					return (
						<line
							key={`gy-${tick}`}
							x1={padLeft}
							y1={sy}
							x2={padRight}
							y2={sy}
							stroke="var(--color-border)"
							strokeOpacity={0.5}
							strokeWidth={0.75}
						/>
					)
				})}
			</g>

			<g data-math2d-axes="true">
				<line
					x1={padLeft}
					y1={axisY}
					x2={padRight}
					y2={axisY}
					stroke="currentColor"
					strokeOpacity={0.72}
					strokeWidth={1.2}
				/>
				<polygon
					points={`${padRight},${axisY} ${padRight - 6},${axisY - 3} ${padRight - 6},${axisY + 3}`}
					fill="currentColor"
					fillOpacity={0.75}
				/>
				<line
					x1={axisX}
					y1={padTop}
					x2={axisX}
					y2={padBottom}
					stroke="currentColor"
					strokeOpacity={0.72}
					strokeWidth={1.2}
				/>
				<polygon
					points={`${axisX},${padTop} ${axisX - 3},${padTop + 6} ${axisX + 3},${padTop + 6}`}
					fill="currentColor"
					fillOpacity={0.75}
				/>
				<text
					x={padRight - 3}
					y={xLabelsAboveAxis ? axisY + 14 : axisY - 7}
					fill="currentColor"
					style={{
						textAnchor: "end",
						fontSize: "12px",
						fontStyle: "italic",
						fontWeight: 600
					}}
				>
					x
				</text>
				<text
					x={yLabelsRightOfAxis ? axisX - 7 : axisX + 8}
					y={padTop + 11}
					fill="currentColor"
					style={{
						textAnchor: yLabelsRightOfAxis ? "end" : "start",
						fontSize: "12px",
						fontStyle: "italic",
						fontWeight: 600
					}}
				>
					y
				</text>
			</g>
		</>
	)
}

function Math2DTicksLayer({ geometry }: { readonly geometry: Math2DChartGeometry }) {
	const {
		padLeft,
		padRight,
		padTop,
		padBottom,
		hasZeroX,
		hasZeroY,
		axisX,
		axisY,
		xTicks,
		yTicks,
		projectX,
		projectY,
		xLabelsAboveAxis,
		yLabelsRightOfAxis
	} = geometry

	return (
		<g data-math2d-ticks="true">
			{xTicks.map((tick) => {
				if (Math.abs(tick) < 1e-9 && hasZeroX && hasZeroY) {
					return null
				}
				const sx = projectX(tick)
				if (sx < padLeft + 10 || sx > padRight - 16) {
					return null
				}
				const label = formatAxisTickNumber(tick)
				return (
					<g key={`xt-${tick}`}>
						<line
							x1={sx}
							y1={axisY - 3}
							x2={sx}
							y2={axisY + 3}
							stroke="currentColor"
							style={{ strokeOpacity: 0.7, strokeWidth: 1.1 }}
						/>
						<text
							data-math2d-x-tick={label}
							x={sx}
							y={xLabelsAboveAxis ? axisY - 7 : axisY + 13}
							fill="var(--color-muted-foreground)"
							stroke="var(--color-background)"
							style={MATH2D_X_TICK_STYLE}
						>
							{label}
						</text>
					</g>
				)
			})}
			{yTicks.map((tick) => {
				if (Math.abs(tick) < 1e-9 && hasZeroX && hasZeroY) {
					return null
				}
				const sy = projectY(tick)
				if (sy < padTop + 12 || sy > padBottom - 8) {
					return null
				}
				const label = formatAxisTickNumber(tick)
				return (
					<g key={`yt-${tick}`}>
						<line
							x1={axisX - 3}
							y1={sy}
							x2={axisX + 3}
							y2={sy}
							stroke="currentColor"
							style={{ strokeOpacity: 0.7, strokeWidth: 1.1 }}
						/>
						<text
							data-math2d-y-tick={label}
							x={yLabelsRightOfAxis ? axisX + 6 : axisX - 6}
							y={sy + 3.5}
							fill="var(--color-muted-foreground)"
							stroke="var(--color-background)"
							style={yLabelsRightOfAxis ? MATH2D_Y_TICK_STYLE_START : MATH2D_Y_TICK_STYLE_END}
						>
							{label}
						</text>
					</g>
				)
			})}
			{hasZeroX && hasZeroY ? (
				<text
					data-math2d-origin="0"
					x={yLabelsRightOfAxis ? axisX + 6 : axisX - 6}
					y={xLabelsAboveAxis ? axisY - 7 : axisY + 12}
					fill="var(--color-foreground)"
					stroke="var(--color-background)"
					style={yLabelsRightOfAxis ? MATH2D_ORIGIN_STYLE_START : MATH2D_ORIGIN_STYLE_END}
				>
					0
				</text>
			) : null}
		</g>
	)
}

function Math2DAsymptoteItem({
	asym,
	geometry
}: {
	readonly asym: NonNullable<Math2DBlockSpec["asymptotes"]>[number]
	readonly geometry: Math2DChartGeometry
}) {
	const { xMin, xMax, padLeft, padRight, padTop, padBottom, projectX, projectY } = geometry

	if (asym.axis === "x" && asym.value !== undefined) {
		const sx = projectX(asym.value)
		return (
			<g data-math2d-asymptote="x">
				<line
					x1={sx}
					y1={padTop}
					x2={sx}
					y2={padBottom}
					stroke="var(--color-destructive)"
					strokeWidth={1.2}
					strokeDasharray="4,4"
				/>
				{asym.label !== undefined && (
					<text x={sx + 4} y={padTop + 12} fontSize={9.5} fill="var(--color-destructive)">
						{formatSvgLatexText(asym.label)}
					</text>
				)}
			</g>
		)
	}
	if (asym.axis === "y" && asym.value !== undefined) {
		const sy = projectY(asym.value)
		return (
			<g data-math2d-asymptote="y">
				<line
					x1={padLeft}
					y1={sy}
					x2={padRight}
					y2={sy}
					stroke="var(--color-destructive)"
					strokeWidth={1.2}
					strokeDasharray="4,4"
				/>
				{asym.label !== undefined && (
					<text x={padLeft + 6} y={sy - 4} fontSize={9.5} fill="var(--color-destructive)">
						{formatSvgLatexText(asym.label)}
					</text>
				)}
			</g>
		)
	}
	if (asym.axis === "oblique" && asym.slope !== undefined) {
		const b = asym.intercept ?? 0
		return (
			<line
				data-math2d-asymptote="oblique"
				x1={projectX(xMin)}
				y1={projectY(asym.slope * xMin + b)}
				x2={projectX(xMax)}
				y2={projectY(asym.slope * xMax + b)}
				stroke="var(--color-destructive)"
				strokeWidth={1.2}
				strokeDasharray="4,4"
			/>
		)
	}
	return null
}

function Math2DPlotContent({
	spec,
	geometry,
	plotClipId
}: {
	readonly spec: Math2DBlockSpec
	readonly geometry: Math2DChartGeometry
	readonly plotClipId: string
}) {
	const { xMin, xMax, yMin, yMax, projectX, projectY } = geometry
	const nextAsymKey = makeKeyTracker()
	const nextShadeKey = makeKeyTracker()

	return (
		<g clipPath={`url(#${plotClipId})`}>
			{spec.functions.map((fn, fnIndex) => {
				const segments = sampleMath2DCurvePolylines({
					expression: fn.expression,
					xMin,
					xMax,
					yMin,
					yMax,
					projectX,
					projectY
				})
				const strokeColor =
					MATH2D_SERIES_STROKE_VARS[fnIndex % MATH2D_SERIES_STROKE_VARS.length] ??
					"var(--color-math-command)"
				return (
					<g key={fn.id} data-math2d-function={fn.id}>
						{segments.map((pointsStr, segIdx) => (
							<polyline
								key={`${fn.id}-seg-${segIdx}`}
								data-math2d-curve={fn.id}
								fill="none"
								stroke={strokeColor}
								strokeWidth={2.2}
								strokeLinecap="round"
								strokeLinejoin="round"
								points={pointsStr}
							/>
						))}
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
						<line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-math-var)" strokeWidth={2} />
						{arrowPts !== null && <polygon points={arrowPts} fill="var(--color-math-var)" />}
						{vec.labelLatex !== undefined && (
							<text
								x={x2 + 6}
								y={y2 - 6}
								fill="var(--color-math-var)"
								style={{ fontSize: "11px", fontWeight: 600 }}
							>
								{formatSvgLatexText(vec.labelLatex)}
							</text>
						)}
					</g>
				)
			})}
			{spec.asymptotes?.map((asym) => {
				const keyBase =
					asym.axis === "oblique"
						? `asym-oblique-${asym.slope ?? 0}-${asym.intercept ?? 0}`
						: `asym-${asym.axis}-${asym.value ?? 0}`
				return <Math2DAsymptoteItem key={nextAsymKey(keyBase)} asym={asym} geometry={geometry} />
			})}
			{spec.shadedRegions?.map((region, idx) => {
				const pts = computeMath2DShadedPolygonPoints(region, spec.functions, projectX, projectY)
				if (pts === null) {
					return null
				}
				return (
					<polygon
						key={nextShadeKey(
							`shade-${region.upperFnId}-${region.lowerFnId ?? "axis"}-${region.fromX}-${region.toX}`
						)}
						data-math2d-shaded={String(idx)}
						points={pts}
						fill="var(--color-math-command)"
						fillOpacity={0.16}
					/>
				)
			})}
			{spec.points?.map((pt, idx) => {
				const px = projectX(pt.x)
				const py = projectY(pt.y)
				const isOpen = pt.kind === "open"
				return (
					<g key={`pt-${idx}`} data-math2d-point={String(idx)}>
						<circle
							cx={px}
							cy={py}
							r={3.5}
							fill={isOpen ? "var(--color-background)" : "var(--color-math-command)"}
							stroke="var(--color-math-command)"
							strokeWidth={1.6}
						/>
						{pt.label !== undefined && (
							<text x={px + 5} y={py - 5} fontSize={10} fontWeight={600} fill="currentColor">
								{formatSvgLatexText(pt.label)}
							</text>
						)}
					</g>
				)
			})}
		</g>
	)
}

function Math2DChartCard({
	spec,
	locale = "vi"
}: {
	readonly spec: Math2DBlockSpec
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = STEM_RENDERER_COPY[locale]
	const rawSvgId = useId()
	const plotClipId = toSvgSafeId("math2d-plot", rawSvgId)
	const initialViewport = computeInitialMath2DViewport({
		functions: spec.functions,
		vectors: spec.vectors,
		baseXDomain: spec.xDomain,
		baseYDomain: spec.yDomain
	})
	const [viewport, setViewport] = useState<Math2DViewport>(initialViewport)
	const [isDragging, setIsDragging] = useState(false)
	const [touchPanActive, setTouchPanActive] = useState(false)
	const dragOriginRef = useRef<{
		readonly pointerId: number
		readonly clientX: number
		readonly clientY: number
		readonly viewport: Math2DViewport
	} | null>(null)
	const svgRef = useRef<SVGSVGElement | null>(null)

	const geometry = computeMath2DChartGeometry(viewport)
	const { xMin, xMax, yMin, yMax } = geometry
	const isAtInitial =
		Math.abs(xMin - initialViewport.xMin) < 1e-3 &&
		Math.abs(xMax - initialViewport.xMax) < 1e-3 &&
		Math.abs(yMin - initialViewport.yMin) < 1e-3 &&
		Math.abs(yMax - initialViewport.yMax) < 1e-3

	const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
		if (event.button !== 0 || (event.pointerType === "touch" && !touchPanActive)) {
			return
		}
		dragOriginRef.current = {
			pointerId: event.pointerId,
			clientX: event.clientX,
			clientY: event.clientY,
			viewport
		}
		setIsDragging(true)
		event.currentTarget.setPointerCapture?.(event.pointerId)
	}

	const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
		const origin = dragOriginRef.current
		const svgEl = svgRef.current
		if (origin === null || svgEl === null || origin.pointerId !== event.pointerId) {
			return
		}
		const { dx: dxPlot, dy: dyPlot } = clientDeltaToSvgDelta(
			svgEl,
			event.clientX - origin.clientX,
			event.clientY - origin.clientY,
			360,
			240
		)
		if (dxPlot === 0 && dyPlot === 0) {
			return
		}
		const xSpan = origin.viewport.xMax - origin.viewport.xMin
		const ySpan = origin.viewport.yMax - origin.viewport.yMin
		const dxWorld = -(dxPlot / geometry.plotWidth) * xSpan
		const dyWorld = (dyPlot / geometry.plotHeight) * ySpan
		setViewport(panMath2DViewport(origin.viewport, dxWorld, dyWorld))
	}

	const endDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
		const origin = dragOriginRef.current
		if (origin !== null && origin.pointerId === event.pointerId) {
			dragOriginRef.current = null
			setIsDragging(false)
			if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
				event.currentTarget.releasePointerCapture(event.pointerId)
			}
		}
	}

	return (
		<figure
			data-stem-block="math-2d"
			data-math2d-x-domain={`${formatAxisTickNumber(xMin)},${formatAxisTickNumber(xMax)}`}
			data-math2d-y-domain={`${formatAxisTickNumber(yMin)},${formatAxisTickNumber(yMax)}`}
			className="my-3 rounded border border-border bg-card p-3"
		>
			<Math2DChartHeader
				spec={spec}
				locale={locale}
				isAtInitial={isAtInitial}
				touchPanActive={touchPanActive}
				onZoomOut={() => setViewport((vp) => zoomMath2DViewport(vp, 2))}
				onZoomIn={() => setViewport((vp) => zoomMath2DViewport(vp, 0.5))}
				onAutoFit={() =>
					setViewport(
						computeAutoFitMath2DViewport({
							functions: spec.functions,
							vectors: spec.vectors,
							baseXDomain: spec.xDomain,
							baseYDomain: spec.yDomain
						})
					)
				}
				onReset={() => setViewport(initialViewport)}
				onToggleTouchPan={() => setTouchPanActive((prev) => !prev)}
			/>
			<svg
				ref={svgRef}
				data-slot="math2d-svg"
				viewBox="0 0 360 240"
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={endDrag}
				onPointerCancel={endDrag}
				className={`mt-2.5 h-56 w-full select-none ${touchPanActive ? "touch-none" : "touch-pan-y"} ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
				role="img"
				aria-label={copy.math2dSvgAria(
					formatAxisTickNumber(xMin),
					formatAxisTickNumber(xMax),
					formatAxisTickNumber(yMin),
					formatAxisTickNumber(yMax)
				)}
			>
				<defs>
					<clipPath id={plotClipId}>
						<rect
							x={geometry.padLeft}
							y={geometry.padTop}
							width={geometry.plotWidth}
							height={geometry.plotHeight}
						/>
					</clipPath>
				</defs>
				<Math2DGridAndAxesLayer geometry={geometry} plotClipId={plotClipId} />
				<Math2DTicksLayer geometry={geometry} />
				<Math2DPlotContent spec={spec} geometry={geometry} plotClipId={plotClipId} />
			</svg>
			<figcaption
				data-slot="math2d-range-caption"
				className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums text-muted-foreground"
			>
				<span>
					x ∈ [{formatAxisTickNumber(xMin)}, {formatAxisTickNumber(xMax)}] · y ∈ [
					{formatAxisTickNumber(yMin)}, {formatAxisTickNumber(yMax)}]
				</span>
				<span className="hidden sm:inline">{copy.math2dCaptionHint}</span>
			</figcaption>
		</figure>
	)
}

function Math3DBlockCard({
	spec,
	code,
	cache,
	locale = "vi"
}: {
	readonly spec: Extract<StemBlockSpec, { readonly _tag: "math-3d" }>
	readonly code: string
	readonly cache: StemRenderCache
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = STEM_RENDERER_COPY[locale]
	const [interactive3D, setInteractive3D] = useState(false)
	const [cameraOffset, setCameraOffset] = useState<{
		readonly dAz: number
		readonly dEl: number
	}>({ dAz: 0, dEl: 0 })
	const drag3DRef = useRef<{
		readonly clientX: number
		readonly clientY: number
		readonly dAz: number
		readonly dEl: number
	} | null>(null)

	const effectiveAz = spec.cameraAzimuthDeg + cameraOffset.dAz
	const effectiveEl = Math.max(-85, Math.min(85, spec.cameraElevationDeg + cameraOffset.dEl))
	const effectiveSpec =
		cameraOffset.dAz === 0 && cameraOffset.dEl === 0
			? spec
			: {
					...spec,
					cameraAzimuthDeg: effectiveAz,
					cameraElevationDeg: effectiveEl
				}
	const projection: Math3DProjectionResult =
		cameraOffset.dAz === 0 && cameraOffset.dEl === 0
			? cache.getOrCompute(`proj-3d:${code}`, () => projectMath3DToSvg(spec))
			: projectMath3DToSvg(effectiveSpec)
	const projectedVertexById = new Map(projection.vertices2D.map((v) => [v.id, v]))
	const surfaceWires =
		spec.surfaceExpression !== undefined
			? sampleMath3DSurfaceWireframes({
					surfaceExpression: spec.surfaceExpression,
					cameraAzimuthDeg: effectiveAz,
					cameraElevationDeg: effectiveEl
				})
			: []

	const crossSectionPoints =
		spec.crossSection !== undefined
			? spec.crossSection
					.map((vid) => projectedVertexById.get(vid))
					.filter((v): v is NonNullable<typeof v> => v !== undefined)
					.map((v) => `${v.x},${v.y}`)
					.join(" ")
			: ""

	return (
		<figure
			data-stem-block="math-3d"
			data-mode={interactive3D ? "interactive-3d" : "axonometric-svg"}
			className="my-3 rounded border bg-card p-3"
		>
			<div className="mb-2 flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="outline">{`${copy.math3dBadgePrefix} (${spec.preset})`}</Badge>
					{spec.surfaceExpression !== undefined && (
						<span
							data-math3d-surface-legend={spec.surfaceExpression}
							className="rounded border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-xs text-muted-foreground"
						>
							z = {spec.surfaceExpression}
						</span>
					)}
				</div>
				<div className="flex items-center gap-1.5">
					{(cameraOffset.dAz !== 0 || cameraOffset.dEl !== 0) && (
						<Button
							type="button"
							size="xs"
							variant="outline"
							onClick={() => setCameraOffset({ dAz: 0, dEl: 0 })}
						>
							{copy.math3dResetAngle}
						</Button>
					)}
					<Button
						type="button"
						size="xs"
						variant="secondary"
						onClick={() => setInteractive3D((prev) => !prev)}
					>
						{interactive3D ? copy.math3dView2d : copy.math3dRotate3d}
					</Button>
				</div>
			</div>
			<svg
				viewBox={projection.viewBox}
				className={`h-56 w-full select-none ${interactive3D ? "cursor-grab touch-none" : ""}`}
				aria-label={`${copy.math3dSvgAriaPrefix} ${spec.preset}`}
				onPointerDown={(event) => {
					if (!interactive3D || event.button !== 0) {
						return
					}
					drag3DRef.current = {
						clientX: event.clientX,
						clientY: event.clientY,
						dAz: cameraOffset.dAz,
						dEl: cameraOffset.dEl
					}
					event.currentTarget.setPointerCapture?.(event.pointerId)
				}}
				onPointerMove={(event) => {
					const origin = drag3DRef.current
					if (!interactive3D || origin === null) {
						return
					}
					const dx = event.clientX - origin.clientX
					const dy = event.clientY - origin.clientY
					setCameraOffset({
						dAz: origin.dAz + dx * 0.65,
						dEl: origin.dEl - dy * 0.45
					})
				}}
				onPointerUp={(event) => {
					drag3DRef.current = null
					if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
						event.currentTarget.releasePointerCapture(event.pointerId)
					}
				}}
				onPointerCancel={() => {
					drag3DRef.current = null
				}}
			>
				{crossSectionPoints.length > 0 && (
					<polygon
						data-math3d-cross-section="true"
						points={crossSectionPoints}
						fill="var(--color-math-command)"
						fillOpacity={0.14}
						stroke="var(--color-math-command)"
						strokeWidth={1.2}
					/>
				)}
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
				{spec.heights?.map((h, hIdx) => {
					const apex = projectedVertexById.get(h.apexId)
					const foot = projectedVertexById.get(h.footId)
					if (!apex || !foot) {
						return null
					}
					return (
						<g key={`height-${hIdx}`}>
							<line
								x1={apex.x}
								y1={apex.y}
								x2={foot.x}
								y2={foot.y}
								stroke="var(--color-destructive)"
								strokeWidth={1.4}
								strokeDasharray="3,3"
							/>
							{h.label !== undefined && (
								<text
									x={(apex.x + foot.x) / 2 + 4}
									y={(apex.y + foot.y) / 2}
									fontSize={10}
									fill="var(--color-destructive)"
								>
									{formatSvgLatexText(h.label)}
								</text>
							)}
						</g>
					)
				})}
				{projection.heightFootMarks2D.map((pathD, footIdx) => (
					<path
						key={`height-foot-${footIdx}`}
						d={pathD}
						fill="none"
						stroke="var(--color-destructive)"
						strokeWidth={1.25}
					/>
				))}
				{projection.curvedSolids2D.map((solid, solidIdx) => (
					<g key={`curved-solid-${solidIdx}`}>
						{solid.backDashedPaths.map((pathD, backIdx) => (
							<path
								key={`curved-back-${solidIdx}-${backIdx}`}
								d={pathD}
								fill="none"
								stroke="currentColor"
								strokeWidth={1.5}
								strokeDasharray="5,5"
							/>
						))}
						{solid.frontPaths.map((pathD, frontIdx) => (
							<path
								key={`curved-front-${solidIdx}-${frontIdx}`}
								d={pathD}
								fill="none"
								stroke="currentColor"
								strokeWidth={1.75}
							/>
						))}
						{solid.silhouetteLines.map((line, lineIdx) => (
							<line
								key={`curved-sil-${solidIdx}-${lineIdx}`}
								x1={line.x1}
								y1={line.y1}
								x2={line.x2}
								y2={line.y2}
								stroke="currentColor"
								strokeWidth={1.75}
							/>
						))}
						{solid.sphereOutline !== undefined && (
							<circle
								cx={solid.sphereOutline.cx}
								cy={solid.sphereOutline.cy}
								r={solid.sphereOutline.r}
								fill="none"
								stroke="currentColor"
								strokeWidth={1.75}
							/>
						)}
					</g>
				))}
				{projection.angles2D.map((angle) => (
					<g key={angle.id}>
						<path
							d={angle.pathD}
							fill="none"
							stroke="var(--color-math-command)"
							strokeWidth={1.35}
						/>
						{angle.label !== undefined && (
							<text
								x={angle.labelX}
								y={angle.labelY}
								textAnchor="middle"
								fontSize={10.5}
								fill="var(--color-math-command)"
							>
								{formatSvgLatexText(angle.label)}
							</text>
						)}
					</g>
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
						<text x={vertex.x + 6} y={vertex.y - 6} fontSize={12} fill="currentColor">
							{formatSvgLatexText(vertex.labelLatex)}
						</text>
					</g>
				))}
			</svg>
		</figure>
	)
}

type Chem2DSpec = Extract<StemBlockSpec, { readonly _tag: "chem-2d" }>
type BioDiagramSpec = Extract<StemBlockSpec, { readonly _tag: "bio-diagram" }>
type CsGraphSpec = Extract<StemBlockSpec, { readonly _tag: "cs-graph" }>
type ChemLayoutResult = ReturnType<typeof layoutChem2D>

const DNA_COMPLEMENT_MAP: Readonly<Record<string, string>> = {
	A: "T",
	T: "A",
	U: "A",
	C: "G",
	G: "C"
}

function Chem2DBondElement({ bond }: { readonly bond: ChemLayoutResult["bonds"][number] }) {
	const bondKind = bond.bondKind ?? (bond.order === 2 ? "double" : bond.order === 3 ? "triple" : "single")

	if (bondKind === "wedge_out" || bondKind === "wedge_in") {
		const wideW = 4.2
		const tipW = 0.7
		const startW = bondKind === "wedge_out" ? tipW : wideW
		const endW = bondKind === "wedge_out" ? wideW : tipW
		const points = [
			`${bond.x1 + bond.nx * startW},${bond.y1 + bond.ny * startW}`,
			`${bond.x2 + bond.nx * endW},${bond.y2 + bond.ny * endW}`,
			`${bond.x2 - bond.nx * endW},${bond.y2 - bond.ny * endW}`,
			`${bond.x1 - bond.nx * startW},${bond.y1 - bond.ny * startW}`
		].join(" ")
		return (
			<g data-chem-bond={bondKind}>
				<polygon points={points} fill="currentColor" />
			</g>
		)
	}

	if (bondKind === "dash_out" || bondKind === "dash_in") {
		const steps = [0.2, 0.36, 0.52, 0.68, 0.84] as const
		return (
			<g data-chem-bond={bondKind}>
				{steps.map((t, idx) => {
					const cx = bond.x1 + (bond.x2 - bond.x1) * t
					const cy = bond.y1 + (bond.y2 - bond.y1) * t
					const hw = (bondKind === "dash_out" ? 0.9 + t * 3.1 : 4.0 - t * 3.1)
					return (
						<line
							key={`dash-${idx}`}
							x1={cx + bond.nx * hw}
							y1={cy + bond.ny * hw}
							x2={cx - bond.nx * hw}
							y2={cy - bond.ny * hw}
							stroke="currentColor"
							strokeWidth={1.55}
							strokeLinecap="round"
						/>
					)
				})}
			</g>
		)
	}

	if (bond.order === 2) {
		if (bond.doubleSide === "left" || bond.doubleSide === "right") {
			const sign = bond.doubleSide === "left" ? 1 : -1
			const insetOffset = 4.4 * sign
			const trim = 0.12
			const ix1 = bond.x1 + (bond.x2 - bond.x1) * trim + bond.nx * insetOffset
			const iy1 = bond.y1 + (bond.y2 - bond.y1) * trim + bond.ny * insetOffset
			const ix2 = bond.x2 - (bond.x2 - bond.x1) * trim + bond.nx * insetOffset
			const iy2 = bond.y2 - (bond.y2 - bond.y1) * trim + bond.ny * insetOffset
			return (
				<g data-chem-bond="2">
					<line
						x1={bond.x1}
						y1={bond.y1}
						x2={bond.x2}
						y2={bond.y2}
						stroke="currentColor"
						strokeWidth={1.8}
						strokeLinecap="round"
					/>
					<line
						x1={ix1}
						y1={iy1}
						x2={ix2}
						y2={iy2}
						stroke="currentColor"
						strokeWidth={1.55}
						strokeLinecap="round"
					/>
				</g>
			)
		}
		const offset = 2.4
		return (
			<g data-chem-bond="2">
				<line
					x1={bond.x1 + bond.nx * offset}
					y1={bond.y1 + bond.ny * offset}
					x2={bond.x2 + bond.nx * offset}
					y2={bond.y2 + bond.ny * offset}
					stroke="currentColor"
					strokeWidth={1.75}
					strokeLinecap="round"
				/>
				<line
					x1={bond.x1 - bond.nx * offset}
					y1={bond.y1 - bond.ny * offset}
					x2={bond.x2 - bond.nx * offset}
					y2={bond.y2 - bond.ny * offset}
					stroke="currentColor"
					strokeWidth={1.75}
					strokeLinecap="round"
				/>
			</g>
		)
	}
	if (bond.order === 3) {
		const offset = 3.2
		return (
			<g data-chem-bond="3">
				<line
					x1={bond.x1}
					y1={bond.y1}
					x2={bond.x2}
					y2={bond.y2}
					stroke="currentColor"
					strokeWidth={1.6}
					strokeLinecap="round"
				/>
				<line
					x1={bond.x1 + bond.nx * offset}
					y1={bond.y1 + bond.ny * offset}
					x2={bond.x2 + bond.nx * offset}
					y2={bond.y2 + bond.ny * offset}
					stroke="currentColor"
					strokeWidth={1.5}
					strokeLinecap="round"
				/>
				<line
					x1={bond.x1 - bond.nx * offset}
					y1={bond.y1 - bond.ny * offset}
					x2={bond.x2 - bond.nx * offset}
					y2={bond.y2 - bond.ny * offset}
					stroke="currentColor"
					strokeWidth={1.5}
					strokeLinecap="round"
				/>
			</g>
		)
	}
	return (
		<g data-chem-bond="1">
			<line
				x1={bond.x1}
				y1={bond.y1}
				x2={bond.x2}
				y2={bond.y2}
				stroke="currentColor"
				strokeWidth={1.85}
				strokeLinecap="round"
			/>
		</g>
	)
}

function Chem2DAtomElement({
	atom,
	isSkeletal = false
}: {
	readonly atom: ChemLayoutResult["atoms"][number]
	readonly isSkeletal?: boolean | undefined
}) {
	if (!atom.showLabel) {
		if (isSkeletal) {
			return null
		}
		return (
			<g data-chem-atom={atom.symbol}>
				<circle cx={atom.x} cy={atom.y} r={2} fill="currentColor" fillOpacity={0.75} />
			</g>
		)
	}
	const boxWidth = Math.max(18, atom.displayLabel.length * 7.8 + 8)
	const boxHeight = 18
	return (
		<g data-chem-atom={atom.symbol} data-chem-label={atom.displayLabel}>
			<rect
				x={atom.x - boxWidth / 2}
				y={atom.y - boxHeight / 2}
				width={boxWidth}
				height={boxHeight}
				rx={4}
				fill="var(--color-card)"
			/>
			<text
				x={atom.x}
				y={atom.y}
				fill={getChemElementColorVar(atom.symbol)}
				style={{
					textAnchor: "middle",
					dominantBaseline: "central",
					fontSize: "12.5px",
					fontWeight: 700,
					fontFamily: "ui-sans-serif, system-ui, sans-serif"
				}}
			>
				{atom.displayLabel}
			</text>
		</g>
	)
}

function Chem2DBlockCard({
	spec,
	cache,
	locale = "vi"
}: {
	readonly spec: Chem2DSpec
	readonly cache: StemRenderCache
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = STEM_RENDERER_COPY[locale]
	const rawSvgId = useId()
	const arrowMarkerId = toSvgSafeId("chem-scheme-arrow", rawSvgId)
	const chemLayout = cache.getOrCompute(`chem-layout:${spec.smiles}`, () =>
		layoutChem2D(spec.smiles)
	)
	const captionText = spec.caption ?? chemLayout.resolved.inferredName
	const nextBondKey = makeKeyTracker()
	const nextAtomKey = makeKeyTracker()
	const hasSchemeOrGraphics =
		chemLayout.atoms.length > 0 ||
		(chemLayout.schemeArrows?.length ?? 0) > 0 ||
		(chemLayout.ringCircles?.length ?? 0) > 0

	return (
		<figure
			data-stem-block="chem-2d"
			data-chem-resolved-smiles={chemLayout.resolved.resolvedSmiles}
			className="my-3 rounded border border-border bg-card p-3"
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<Badge variant="outline">{copy.chem2dBadge}</Badge>
				{chemLayout.resolved.displayFormula.length > 0 ? (
					<span
						data-slot="chem-2d-formula"
						className="rounded-sm border border-border bg-muted/40 px-2 py-0.5 font-sans text-xs font-semibold text-foreground"
					>
						{chemLayout.resolved.displayFormula}
					</span>
				) : null}
			</div>
			{hasSchemeOrGraphics && (
				<svg
					data-slot="chem-2d-svg"
					viewBox={chemLayout.viewBox}
					role="img"
					aria-label={`${copy.chem2dSvgAriaPrefix} ${captionText ?? chemLayout.resolved.displayFormula}`}
					className="mt-2.5 h-auto max-h-56 w-full select-none text-foreground"
				>
					<defs>
						<marker
							id={arrowMarkerId}
							markerWidth="7"
							markerHeight="7"
							refX="6"
							refY="3.5"
							orient="auto-start-reverse"
						>
							<path d="M0,0 L7,3.5 L0,7 Z" fill="currentColor" />
						</marker>
					</defs>
					{chemLayout.ringCircles?.map((rc, idx) => (
						<circle
							key={`ring-circle-${idx}`}
							data-chem-ring-circle="true"
							cx={rc.cx}
							cy={rc.cy}
							r={rc.r}
							fill="none"
							stroke="currentColor"
							strokeWidth={1.55}
						/>
					))}
					{chemLayout.bonds.map((bond) => (
						<Chem2DBondElement
							key={nextBondKey(`bond-${bond.order}-${bond.x1}-${bond.y1}-${bond.x2}-${bond.y2}`)}
							bond={bond}
						/>
					))}
					{chemLayout.atoms.map((atom) => (
						<Chem2DAtomElement
							key={nextAtomKey(`atom-${atom.symbol}-${atom.x}-${atom.y}`)}
							atom={atom}
							isSkeletal={chemLayout.isSkeletal}
						/>
					))}
					{chemLayout.schemePlusSigns?.map((plus, idx) => (
						<text
							key={`plus-${idx}`}
							x={plus.x}
							y={plus.y}
							textAnchor="middle"
							dominantBaseline="central"
							fontSize={16}
							fontWeight={600}
							fill="currentColor"
						>
							+
						</text>
					))}
					{chemLayout.schemeArrows?.map((arr, idx) => {
						const mx = (arr.x1 + arr.x2) / 2
						return (
							<g key={`scheme-arrow-${idx}`} data-chem-scheme-arrow={arr.kind}>
								{arr.kind === "equilibrium" ? (
									<>
										<line
											x1={arr.x1}
											y1={arr.y - 2.5}
											x2={arr.x2}
											y2={arr.y - 2.5}
											stroke="currentColor"
											strokeWidth={1.5}
											markerEnd={`url(#${arrowMarkerId})`}
										/>
										<line
											x1={arr.x2}
											y1={arr.y + 2.5}
											x2={arr.x1}
											y2={arr.y + 2.5}
											stroke="currentColor"
											strokeWidth={1.5}
											markerEnd={`url(#${arrowMarkerId})`}
										/>
									</>
								) : (
									<line
										x1={arr.kind === "backward" ? arr.x2 : arr.x1}
										y1={arr.y}
										x2={arr.kind === "backward" ? arr.x1 : arr.x2}
										y2={arr.y}
										stroke="currentColor"
										strokeWidth={1.7}
										markerEnd={`url(#${arrowMarkerId})`}
										markerStart={arr.kind === "double" ? `url(#${arrowMarkerId})` : undefined}
									/>
								)}
								{arr.above !== undefined ? (
									<text x={mx} y={arr.y - 9} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="currentColor">
										{arr.above}
									</text>
								) : null}
								{arr.below !== undefined ? (
									<text x={mx} y={arr.y + 15} textAnchor="middle" fontSize={10.5} fontWeight={500} fill="var(--color-muted-foreground)">
										{arr.below}
									</text>
								) : null}
							</g>
						)
					})}
					{chemLayout.annotations?.map((ann, idx) => (
						<text
							key={`ann-${idx}`}
							x={ann.x}
							y={ann.y}
							textAnchor="middle"
							dominantBaseline="central"
							fontSize={10.5}
							fontWeight={600}
							fill="var(--color-muted-foreground)"
						>
							{ann.text}
						</text>
					))}
				</svg>
			)}
			{captionText !== undefined && captionText.length > 0 ? (
				<figcaption
					data-slot="chem-2d-caption"
					className="mt-1.5 text-center text-xs font-medium text-muted-foreground"
				>
					{captionText}
				</figcaption>
			) : null}
		</figure>
	)
}

function expandPunnettGametes(raw: string): ReadonlyArray<string> {
	const cleaned = raw.trim()
	if (
		/^[A-Za-z]{4}$/.test(cleaned) &&
		cleaned[0]!.toLowerCase() === cleaned[1]!.toLowerCase() &&
		cleaned[2]!.toLowerCase() === cleaned[3]!.toLowerCase()
	) {
		return [cleaned[0]!, cleaned[1]!].flatMap((a1) =>
			[cleaned[2]!, cleaned[3]!].map((a2) => `${a1}${a2}`)
		)
	}
	if (/^[A-Za-z]{2}$/.test(cleaned)) {
		return [cleaned[0]!, cleaned[1]!]
	}
	const tokens = cleaned.split(/\s+/).filter(Boolean)
	if (tokens.length >= 2) {
		return tokens.slice(0, 8)
	}
	return cleaned.split("").slice(0, 4)
}

function combinePunnettOffspring(a: string, b: string): string {
	if (a.length === 2 && b.length === 2) {
		return [a[0]!, b[0]!].sort().join("") + [a[1]!, b[1]!].sort().join("")
	}
	return [a, b].sort().join("")
}

function BioDnaStrandSvg({ dnaBases }: { readonly dnaBases: ReadonlyArray<string> }) {
	return (
		<svg
			viewBox={`0 0 ${Math.max(320, dnaBases.length * 22 + 60)} 110`}
			className="mt-2 h-28 w-full"
		>
			<text x={8} y={32} fontSize={10} fontWeight={700} fill="currentColor">
				5'
			</text>
			<text x={8} y={84} fontSize={10} fontWeight={700} fill="currentColor">
				3'
			</text>
			<line
				x1={24}
				y1={28}
				x2={dnaBases.length * 22 + 34}
				y2={28}
				stroke="currentColor"
				strokeWidth={1.6}
			/>
			<line
				x1={24}
				y1={80}
				x2={dnaBases.length * 22 + 34}
				y2={80}
				stroke="currentColor"
				strokeWidth={1.6}
			/>
			{dnaBases.map((base, idx) => {
				const x = 36 + idx * 22
				const comp = DNA_COMPLEMENT_MAP[base] ?? "?"
				return (
					<g key={`dna-${idx}`} data-dna-pair={`${base}-${comp}`}>
						<line
							x1={x}
							y1={36}
							x2={x}
							y2={72}
							stroke="var(--color-math-command)"
							strokeWidth={1.2}
							strokeDasharray="2,2"
						/>
						<text
							x={x}
							y={22}
							textAnchor="middle"
							fontSize={10}
							fontWeight={700}
							fill="currentColor"
						>
							{base}
						</text>
						<text
							x={x}
							y={96}
							textAnchor="middle"
							fontSize={10}
							fontWeight={700}
							fill="var(--color-math-var)"
						>
							{comp}
						</text>
					</g>
				)
			})}
		</svg>
	)
}

function BioPunnettSquareTable({
	parentA,
	parentB
}: {
	readonly parentA: string
	readonly parentB: string
}) {
	const gA = expandPunnettGametes(parentA)
	const gB = expandPunnettGametes(parentB)
	const nextPbKey = makeKeyTracker()

	return (
		<div className="mt-2 overflow-x-auto" data-bio-punnett="true">
			<table
				className={`w-full ${gB.length > 2 ? "max-w-md" : "max-w-xs"} border-collapse border border-border text-center text-xs`}
			>
				<thead>
					<tr className="bg-muted/30">
						<th className="border border-border px-2 py-1">♂ \ ♀</th>
						{gB.map((b) => (
							<th key={nextPbKey(`pb-${b}`)} className="border border-border px-2 py-1 font-mono">
								{b}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{gA.map((a, rIdx) => (
						<tr key={`pa-${rIdx}`}>
							<th className="border border-border bg-muted/30 px-2 py-1 font-mono">{a}</th>
							{gB.map((b, cIdx) => (
								<td
									key={`cell-${rIdx}-${cIdx}`}
									className="border border-border px-2 py-1.5 font-mono font-semibold"
								>
									{combinePunnettOffspring(a, b)}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}

function BioPathwaySvg({ spec }: { readonly spec: BioDiagramSpec }) {
	const totalPathwaySteps = Math.max(1, spec.nodes.length)
	const pathwayWidth = Math.max(320, totalPathwaySteps * 92 + 20)
	const pathwaySlotWidth = (pathwayWidth - 20) / totalPathwaySteps

	return (
		<svg viewBox={`0 0 ${pathwayWidth} 120`} className="mt-2 h-28 w-full">
			{spec.nodes.map((node, index) => {
				const boxW = Math.min(84, Math.max(46, pathwaySlotWidth - 18))
				const cx = 10 + pathwaySlotWidth * (index + 0.5)
				const cy = 56
				const nextCx = index + 1 < spec.nodes.length ? 10 + pathwaySlotWidth * (index + 1.5) : null
				const arrowX1 = cx + boxW / 2 + 2
				const arrowX2 = nextCx !== null ? nextCx - boxW / 2 - 2 : arrowX1
				const arrowPts =
					nextCx !== null && arrowX2 > arrowX1 + 2
						? computeArrowheadPoints(arrowX1, cy, arrowX2, cy, 6)
						: null
				return (
					<g key={node.id} data-bio-node={node.id} data-bio-step={node.id}>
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
								{arrowPts !== null && <polygon points={arrowPts} fill="currentColor" />}
							</>
						)}
					</g>
				)
			})}
		</svg>
	)
}

function BioPedigreeSvg({ spec }: { readonly spec: BioDiagramSpec }) {
	const maxGeneration = Math.max(1, ...spec.nodes.map((n) => n.generation))
	const pedigreeWidth = Math.max(320, spec.nodes.length * 75 + 40)
	const pedigreeHeight = Math.max(120, maxGeneration * 55 + 30)
	const pedigreeNodePos = new Map(
		spec.nodes.map((node, index) => [
			node.id,
			{
				cx: 50 + index * 70,
				cy: 30 + (node.generation - 1) * 45
			}
		])
	)
	const nextPedEdgeKey = makeKeyTracker()

	return (
		<svg viewBox={`0 0 ${pedigreeWidth} ${pedigreeHeight}`} className="mt-2 h-28 w-full">
			{spec.diagramKind === "pedigree" &&
				spec.edges?.map((edge) => {
					const from = pedigreeNodePos.get(edge.from)
					const to = pedigreeNodePos.get(edge.to)
					if (!from || !to) {
						return null
					}
					return (
						<line
							key={nextPedEdgeKey(`ped-edge-${edge.from}-${edge.to}-${edge.kind}`)}
							data-pedigree-edge={edge.kind}
							x1={from.cx}
							y1={from.cy}
							x2={to.cx}
							y2={to.cy}
							stroke="currentColor"
							strokeWidth={edge.kind === "marriage" ? 2 : 1.3}
						/>
					)
				})}
			{spec.nodes.map((node, index) => {
				const cx = 50 + index * 70
				const cy = 30 + (node.generation - 1) * 45
				const fill = node.phenotype === "affected" ? "currentColor" : "none"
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
							<circle cx={cx} cy={cy} r={12} stroke="currentColor" fill={fill} />
						)}
						{node.phenotype === "carrier" && <circle cx={cx} cy={cy} r={4} fill="currentColor" />}
						<text x={cx - 10} y={cy + 26} fontSize={11} fill="currentColor">
							{node.label}
						</text>
					</g>
				)
			})}
		</svg>
	)
}

function BioDiagramBlockCard({
	spec,
	locale = "vi"
}: {
	readonly spec: BioDiagramSpec
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = STEM_RENDERER_COPY[locale]
	const dnaBases =
		spec.diagramKind === "dna_strand" && spec.sequenceTemplate
			? spec.sequenceTemplate
					.toUpperCase()
					.replace(/[^ATCGU]/g, "")
					.split("")
					.slice(0, 18)
			: []

	return (
		<figure data-stem-block="bio-diagram" className="my-3 rounded border bg-card p-3">
			<Badge variant="outline">{`${copy.bioBadgePrefix} (${spec.diagramKind})`}</Badge>
			{spec.diagramKind === "dna_strand" && dnaBases.length > 0 ? (
				<BioDnaStrandSvg dnaBases={dnaBases} />
			) : spec.diagramKind === "punnett_square" && spec.punnett ? (
				<BioPunnettSquareTable parentA={spec.punnett.parentA} parentB={spec.punnett.parentB} />
			) : spec.diagramKind === "pathway" ? (
				<BioPathwaySvg spec={spec} />
			) : (
				<BioPedigreeSvg spec={spec} />
			)}
			{spec.sequenceTemplate !== undefined && spec.sequenceTemplate.trim().length > 0 && (
				<p
					data-slot="bio-sequence-template"
					className="mt-1 font-mono text-xs text-muted-foreground"
				>
					{spec.sequenceTemplate}
				</p>
			)}
			{spec.mrnaSequence !== undefined && spec.mrnaSequence.trim().length > 0 && (
				<p className="mt-0.5 font-mono text-xs text-accent-ink">mRNA: {spec.mrnaSequence}</p>
			)}
		</figure>
	)
}

function computeCsGraphEdgeGeometry(
	fromNode: CsGraphSpec["nodes"][number],
	toNode: CsGraphSpec["nodes"][number],
	directed: boolean
) {
	const dx = toNode.x - fromNode.x
	const dy = toNode.y - fromNode.y
	const dist = Math.hypot(dx, dy)
	const radius = 14
	const ux = dist > 0.001 ? dx / dist : 1
	const uy = dist > 0.001 ? dy / dist : 0
	const offset = dist > radius * 2 ? radius : 0
	const x1 = Number((fromNode.x + ux * offset).toFixed(2))
	const y1 = Number((fromNode.y + uy * offset).toFixed(2))
	const x2 = Number((toNode.x - ux * offset).toFixed(2))
	const y2 = Number((toNode.y - uy * offset).toFixed(2))
	const arrowPts = directed ? computeArrowheadPoints(x1, y1, x2, y2, 7) : null
	const midX = Number(((x1 + x2) / 2 - uy * 8).toFixed(2))
	const midY = Number(((y1 + y2) / 2 + ux * 8).toFixed(2))
	return { x1, y1, x2, y2, arrowPts, midX, midY }
}

function CsGraphBlockCard({
	spec,
	locale = "vi"
}: {
	readonly spec: CsGraphSpec
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = STEM_RENDERER_COPY[locale]
	const csNodeMap = new Map(spec.nodes.map((node) => [node.id, node]))
	const highlightedSet = new Set(spec.highlightedPath ?? [])
	const edgeLabelLookup = new Map(
		(spec.edgeLabels ?? []).map((el) => [`${el.from}->${el.to}`, el.label])
	)
	const nextCsEdgeKey = makeKeyTracker()

	return (
		<figure data-stem-block="cs-graph" className="my-3 rounded border bg-card p-3">
			<Badge variant="outline">{copy.csGraphBadge}</Badge>
			<svg viewBox="0 0 320 160" className="mt-2 h-36 w-full">
				{spec.edges.map((edge) => {
					const fromNode = csNodeMap.get(edge.from)
					const toNode = csNodeMap.get(edge.to)
					if (!fromNode || !toNode) {
						return null
					}
					const geom = computeCsGraphEdgeGeometry(fromNode, toNode, Boolean(spec.directed))
					const isEdgeHighlighted = highlightedSet.has(edge.from) && highlightedSet.has(edge.to)
					const extraEdgeLabel = edgeLabelLookup.get(`${edge.from}->${edge.to}`)
					const strokeColor = isEdgeHighlighted ? "var(--color-math-command)" : "currentColor"

					return (
						<g
							key={nextCsEdgeKey(`${edge.from}->${edge.to}`)}
							data-cs-edge={`${edge.from}->${edge.to}`}
						>
							<line
								x1={geom.x1}
								y1={geom.y1}
								x2={geom.x2}
								y2={geom.y2}
								stroke={strokeColor}
								strokeWidth={isEdgeHighlighted ? 2.4 : 1.5}
							/>
							{geom.arrowPts !== null && (
								<polygon
									data-cs-arrow={`${edge.from}->${edge.to}`}
									points={geom.arrowPts}
									fill={strokeColor}
								/>
							)}
							{(edge.weight !== undefined || extraEdgeLabel !== undefined) && (
								<text
									data-cs-edge-weight={edge.weight !== undefined ? String(edge.weight) : undefined}
									x={geom.midX}
									y={geom.midY}
									textAnchor="middle"
									fontSize={10}
									fill="currentColor"
								>
									{extraEdgeLabel ?? edge.weight}
								</text>
							)}
						</g>
					)
				})}
				{spec.nodes.map((node) => {
					const isNodeHighlighted = highlightedSet.has(node.id)
					return (
						<g key={node.id} data-cs-node={node.id}>
							<circle
								cx={node.x}
								cy={node.y}
								r={14}
								stroke={isNodeHighlighted ? "var(--color-math-command)" : "currentColor"}
								strokeWidth={isNodeHighlighted ? 2.2 : 1.2}
								fill={isNodeHighlighted ? "var(--color-math-command)" : "none"}
								fillOpacity={isNodeHighlighted ? 0.14 : 0}
							/>
							<text x={node.x - 5} y={node.y + 4} fontSize={11} fill="currentColor">
								{node.label}
							</text>
						</g>
					)
				})}
			</svg>
			{spec.visitedOrder !== undefined && spec.visitedOrder.length > 0 && (
				<p className="mt-1 font-mono text-[11px] text-muted-foreground">
					{`${copy.csGraphVisitedOrder}: ${spec.visitedOrder.join(" → ")}`}
				</p>
			)}
		</figure>
	)
}

export const MemoizedStemFenceBlock = memo(
	function StemFenceBlock({
		language,
		code,
		cache,
		locale = "vi"
	}: {
		readonly language: string
		readonly code: string
		readonly cache: StemRenderCache
		readonly locale?: "vi" | "en" | undefined
	}) {
		const cacheKey = `decode:${language}:${code}`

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
			const copy = STEM_RENDERER_COPY[locale]
			return (
				<div
					role="alert"
					data-stem-block="invalid"
					className="rounded border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
				>
					{copy.invalidSyntaxPrefix(language, String(decodedOrError.left.reason))}
				</div>
			)
		}

		const spec: StemBlockSpec = decodedOrError.right

		return StemBlockSpec.match(spec, {
			"variation-table": (vtSpec) => (
				<VariationTableCard
					spec={vtSpec}
					locale={locale}
					renderLatex={(formula, keyPrefix) => renderFormattedLatexNodes(formula, keyPrefix)}
				/>
			),
			"logic-tree": (ltSpec) => <LogicTreeCard spec={ltSpec} locale={locale} />,
			"data-chart": (dcSpec) => <DataChartCard spec={dcSpec} locale={locale} />,
			"physics-diagram": (pdSpec) => <PhysicsDiagramCard spec={pdSpec} locale={locale} />,
			"chem-diagram": (cdSpec) => <ChemDiagramCard spec={cdSpec} locale={locale} />,
			"math-3d": (math3dSpec) => (
				<Math3DBlockCard key={code} spec={math3dSpec} code={code} cache={cache} locale={locale} />
			),
			"math-geometry": (geomSpec) => <StemGeometryBlockCard spec={geomSpec} locale={locale} />,
			"math-2d": (math2dSpec) => <Math2DChartCard key={code} spec={math2dSpec} locale={locale} />,
			"chem-2d": (chem2dSpec) => (
				<Chem2DBlockCard spec={chem2dSpec} cache={cache} locale={locale} />
			),
			"bio-diagram": (bioSpec) => <BioDiagramBlockCard spec={bioSpec} locale={locale} />,
			"cs-graph": (csSpec) => <CsGraphBlockCard spec={csSpec} locale={locale} />
		})
	},
	(prev, next) =>
		prev.language === next.language &&
		prev.code === next.code &&
		prev.cache === next.cache &&
		prev.locale === next.locale
)

const BLOCK_MARKDOWN_SYNTAX_REGEX = /^(?:#{1,6}\s|[-*+]\s|\d+\.\s|>\s|\|.+\||```|::)/m

export const StemMarkdownRenderer = memo(function StemMarkdownRenderer({
	markdown,
	cache = defaultStemRenderCache,
	isStreaming = false,
	locale = "vi"
}: {
	readonly markdown: string
	readonly cache?: StemRenderCache | undefined
	readonly isStreaming?: boolean | undefined
	readonly locale?: "vi" | "en" | undefined
}) {
	const streamingSplit = isStreaming
		? splitStreamingStemMarkdown(markdown)
		: {
				committedMarkdown: markdown,
				pendingFenceLanguage: null,
				pendingFenceRaw: null
			}
	const activeMarkdown = useMemo(
		() => promoteStandaloneTexStemBlocks(streamingSplit.committedMarkdown),
		[streamingSplit.committedMarkdown]
	)

	if (!isStreaming && BLOCK_MARKDOWN_SYNTAX_REGEX.test(activeMarkdown)) {
		return (
			<div className="min-w-0 max-w-full space-y-2 break-words" data-slot="stem-markdown">
				<ComarkMarkdownRenderer
					markdown={activeMarkdown}
					cache={cache}
					locale={locale}
					variant="compact"
					skipTexPromotion
				/>
			</div>
		)
	}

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

	const nextSegmentKey = makeKeyTracker()

	return (
		<div className="min-w-0 max-w-full space-y-2 break-words" data-slot="stem-markdown">
			{segments.map((segment) => {
				if (segment.kind === "prose") {
					const segKey = nextSegmentKey(`prose-${segment.text.slice(0, 24)}`)
					return (
						<div
							key={segKey}
							className="min-w-0 max-w-full leading-relaxed break-words whitespace-pre-wrap"
						>
							{renderProseWithMathAndImages(segment.text, segKey, locale)}
						</div>
					)
				}
				const segKey = nextSegmentKey(`fence-${segment.language}-${segment.code.slice(0, 24)}`)
				return (
					<MemoizedStemFenceBlock
						key={segKey}
						language={segment.language}
						code={segment.code}
						cache={cache}
						locale={locale}
					/>
				)
			})}
			{streamingSplit.pendingFenceLanguage !== null && (
				<div
					data-slot="stem-streaming-fence-preview"
					className="my-2 rounded border border-dashed border-primary/40 bg-muted/20 p-3 text-xs text-muted-foreground"
				>
					<Badge variant="outline">{streamingSplit.pendingFenceLanguage}</Badge>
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
