import { useId } from "react"
import { toSvgSafeId } from "../svg-utils"
import type { PhysicsDiagramBlockSpec } from "../types"

type CircuitDipole = NonNullable<PhysicsDiagramBlockSpec["circuitDipoles"]>[number]
type CircuitNode = NonNullable<PhysicsDiagramBlockSpec["circuitNodes"]>[number]

const round1 = (n: number): number => Math.round(n * 10) / 10

interface CircuitMathToken {
	readonly kind: "base" | "sub" | "sup"
	readonly text: string
}

const readBracedGroup = (input: string, start: number): { readonly content: string; readonly nextIndex: number } => {
	if (input[start] !== "{") {
		return { content: input[start] ?? "", nextIndex: start + 1 }
	}
	let depth = 0
	let i = start
	while (i < input.length) {
		const ch = input[i]
		if (ch === "{") depth += 1
		else if (ch === "}") {
			depth -= 1
			if (depth === 0) {
				return { content: input.slice(start + 1, i), nextIndex: i + 1 }
			}
		}
		i += 1
	}
	return { content: input.slice(start + 1), nextIndex: input.length }
}

const UNICODE_SUB_TO_ASCII: Record<string, string> = {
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

const UNICODE_SUP_TO_ASCII: Record<string, string> = {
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

const UPRIGHT_MATH_WORDS = new Set([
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
	"det",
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

const UPRIGHT_SI_SINGLE_UNITS = new Set(["V", "A", "W", "F", "H", "s"])

const parseCircuitMathTokens = (raw: string): {
	readonly isMath: boolean
	readonly tokens: ReadonlyArray<CircuitMathToken>
} => {
	const trimmed = raw.trim()
	const hasUnicodeScript = [...trimmed].some(
		(ch) => UNICODE_SUB_TO_ASCII[ch] !== undefined || UNICODE_SUP_TO_ASCII[ch] !== undefined
	)
	const isMath =
		trimmed.includes("$") ||
		trimmed.includes("_") ||
		trimmed.includes("^") ||
		hasUnicodeScript ||
		/^[A-Za-z]'?$/.test(trimmed) ||
		/^[A-Za-z]'?\([A-Za-z0-9,'\s+-]+\)$/.test(trimmed) ||
		/\b[A-Za-z]\s*=/.test(trimmed)
	const stripped = trimmed.replace(/\$/g, "")
	const tokens: Array<CircuitMathToken> = []
	let buffer = ""
	const flushBase = () => {
		if (buffer.length > 0) {
			tokens.push({ kind: "base", text: buffer })
			buffer = ""
		}
	}
	let i = 0
	while (i < stripped.length) {
		const ch = stripped[i] ?? ""
		if (ch === "_" || ch === "^") {
			flushBase()
			const { content, nextIndex } = readBracedGroup(stripped, i + 1)
			if (content.length > 0) {
				tokens.push({ kind: ch === "_" ? "sub" : "sup", text: content })
			}
			i = nextIndex
			continue
		}
		const mappedSub = UNICODE_SUB_TO_ASCII[ch]
		if (mappedSub !== undefined) {
			flushBase()
			let subRun = mappedSub
			while (i + 1 < stripped.length) {
				const nextSub = UNICODE_SUB_TO_ASCII[stripped[i + 1] ?? ""]
				if (nextSub === undefined) break
				subRun += nextSub
				i += 1
			}
			tokens.push({ kind: "sub", text: subRun })
			i += 1
			continue
		}
		const mappedSup = UNICODE_SUP_TO_ASCII[ch]
		if (mappedSup !== undefined) {
			flushBase()
			let supRun = mappedSup
			while (i + 1 < stripped.length) {
				const nextSup = UNICODE_SUP_TO_ASCII[stripped[i + 1] ?? ""]
				if (nextSup === undefined) break
				supRun += nextSup
				i += 1
			}
			tokens.push({ kind: "sup", text: supRun })
			i += 1
			continue
		}
		if (ch !== "{" && ch !== "}") {
			buffer += ch
		}
		i += 1
	}
	flushBase()
	return { isMath, tokens }
}

function CircuitMathText({ text }: { readonly text: string }) {
	const { isMath, tokens } = parseCircuitMathTokens(text)
	return (
		<>
			{tokens.map((token, idx) => {
				if (token.kind === "sub") {
					return (
						<tspan
							key={idx}
							baselineShift="sub"
							fontSize="74%"
							fontStyle={isMath && /[a-zA-Z]/.test(token.text) ? "italic" : "normal"}
						>
							{token.text}
						</tspan>
					)
				}
				if (token.kind === "sup") {
					return (
						<tspan
							key={idx}
							baselineShift="super"
							fontSize="74%"
							fontStyle={isMath && /[a-zA-Z]/.test(token.text) ? "italic" : "normal"}
						>
							{token.text}
						</tspan>
					)
				}
				const baseRuns = isMath ? token.text.match(/[A-Za-z]+|[^A-Za-z]+/g) ?? [token.text] : [token.text]
				return baseRuns.map((run, runIdx) => {
					const prevRun = runIdx > 0 ? (baseRuns[runIdx - 1] ?? "") : ""
					const isPrecededByNumber = /\d\s+$/.test(prevRun)
					const isSiSingleUnit = isPrecededByNumber && UPRIGHT_SI_SINGLE_UNITS.has(run)
					const isItalicWord =
						isMath &&
						/^[A-Za-z]+$/.test(run) &&
						!UPRIGHT_MATH_WORDS.has(run) &&
						!isSiSingleUnit
					return (
						<tspan key={`${idx}-${runIdx}`} fontStyle={isItalicWord ? "italic" : "normal"}>
							{run}
						</tspan>
					)
				})
			})}
		</>
	)
}

function DipoleSymbolGlyph({
	dipole,
	halfSpan,
	angleDeg,
	defaultStyle,
	arrowMarkerId
}: {
	readonly dipole: CircuitDipole
	readonly halfSpan: number
	readonly angleDeg: number
	readonly defaultStyle: "standard" | "european" | "american"
	readonly arrowMarkerId: string
}) {
	const style = dipole.style ?? defaultStyle
	const dirSign = dipole.invert ? -1 : 1
	const strokeProps = {
		stroke: "currentColor",
		strokeWidth: dipole.strokeWidth ?? 1.5,
		strokeLinecap: "round" as const,
		strokeLinejoin: "round" as const
	}

	const renderBodyAndLeadGap = (): {
		readonly gapHalf: number
		readonly glyph: React.ReactNode
	} => {
		switch (dipole.kind) {
			case "wire":
				return { gapHalf: 0, glyph: null }
			case "open":
				return { gapHalf: halfSpan, glyph: null }
			case "resistor":
				if (style === "european") {
					return {
						gapHalf: 15,
						glyph: (
							<rect
								x={-15}
								y={-5.5}
								width={30}
								height={11}
								rx={1}
								fill="var(--color-card)"
								{...strokeProps}
							/>
						)
					}
				}
				return {
					gapHalf: 21,
					glyph: (
						<polyline
							points="-21,0 -17.5,-7.5 -10.5,7.5 -3.5,-7.5 3.5,7.5 10.5,-7.5 17.5,7.5 21,0"
							fill="none"
							{...strokeProps}
						/>
					)
				}
			case "variable_resistor":
				return {
					gapHalf: 21,
					glyph: (
						<g>
							{style === "european" ? (
								<rect
									x={-16}
									y={-6}
									width={32}
									height={12}
									rx={1}
									fill="var(--color-card)"
									{...strokeProps}
								/>
							) : (
								<polyline
									points="-21,0 -17.5,-7.5 -10.5,7.5 -3.5,-7.5 3.5,7.5 10.5,-7.5 17.5,7.5 21,0"
									fill="none"
									{...strokeProps}
								/>
							)}
							<line
								x1={-12}
								y1={12}
								x2={13}
								y2={-12}
								stroke="currentColor"
								strokeWidth={1.45}
								markerEnd={`url(#${arrowMarkerId})`}
							/>
						</g>
					)
				}
			case "capacitor":
				return {
					gapHalf: 4.5,
					glyph: (
						<g>
							<line x1={-4.5} y1={-11} x2={-4.5} y2={11} {...strokeProps} strokeWidth={2} />
							<line x1={4.5} y1={-11} x2={4.5} y2={11} {...strokeProps} strokeWidth={2} />
						</g>
					)
				}
			case "inductor": {
				const flipInductor = (angleDeg >= 90 || angleDeg < -90) !== Boolean(dipole.invert)
				return {
					gapHalf: 16,
					glyph:
						style === "european" ? (
							<rect x={-16} y={-5.5} width={32} height={11} rx={1} fill="currentColor" />
						) : (
							<path
								transform={flipInductor ? "scale(1, -1)" : undefined}
								d="M -16 0 A 4 5 0 0 1 -8 0 A 4 5 0 0 1 0 0 A 4 5 0 0 1 8 0 A 4 5 0 0 1 16 0"
								fill="none"
								{...strokeProps}
							/>
						)
				}
			}
			case "battery":
				return {
					gapHalf: 4.5,
					glyph: (
						<g transform={dirSign < 0 ? "scale(-1, 1)" : undefined}>
							<line x1={-4.5} y1={-14} x2={-4.5} y2={14} {...strokeProps} strokeWidth={1.55} />
							<line x1={4.5} y1={-7.5} x2={4.5} y2={7.5} {...strokeProps} strokeWidth={2.3} />
						</g>
					)
				}
			case "voltage_source":
				if (style === "american") {
					return {
						gapHalf: 14,
						glyph: <circle cx={0} cy={0} r={14} fill="var(--color-card)" {...strokeProps} />
					}
				}
				return {
					gapHalf: 15,
					glyph: (
						<g>
							<circle cx={0} cy={0} r={15} fill="var(--color-card)" {...strokeProps} />
							<line x1={-15} y1={0} x2={15} y2={0} {...strokeProps} />
						</g>
					)
				}
			case "ac_source":
				return {
					gapHalf: 13,
					glyph: (
						<g>
							<circle cx={0} cy={0} r={13} fill="var(--color-card)" {...strokeProps} />
							<path
								d="M -7 0 Q -3.5 -6 0 0 T 7 0"
								fill="none"
								{...strokeProps}
								strokeWidth={1.55}
							/>
						</g>
					)
				}
			case "current_source":
				return {
					gapHalf: 13,
					glyph: (
						<g>
							<circle cx={0} cy={0} r={13} fill="var(--color-card)" {...strokeProps} />
							<line
								x1={-dirSign * 7}
								y1={0}
								x2={dirSign * 6.5}
								y2={0}
								stroke="currentColor"
								strokeWidth={1.6}
								markerEnd={`url(#${arrowMarkerId})`}
							/>
						</g>
					)
				}
			case "ammeter":
			case "voltmeter":
				return {
					gapHalf: 15,
					glyph: <circle cx={0} cy={0} r={15} fill="var(--color-card)" {...strokeProps} />
				}
			case "switch_open":
				return {
					gapHalf: 12,
					glyph: (
						<g>
							<circle cx={-12} cy={0} r={2.3} fill="var(--color-card)" {...strokeProps} strokeWidth={1.5} />
							<circle cx={12} cy={0} r={2.3} fill="var(--color-card)" {...strokeProps} strokeWidth={1.5} />
							<line x1={-10} y1={-1} x2={10} y2={-9} {...strokeProps} />
						</g>
					)
				}
			case "switch_closed":
				return {
					gapHalf: 12,
					glyph: (
						<g>
							<circle cx={-12} cy={0} r={2.3} fill="var(--color-card)" {...strokeProps} strokeWidth={1.5} />
							<circle cx={12} cy={0} r={2.3} fill="var(--color-card)" {...strokeProps} strokeWidth={1.5} />
							<line x1={-12} y1={-1.5} x2={12} y2={-1.5} {...strokeProps} />
						</g>
					)
				}
			case "lamp":
				return {
					gapHalf: 12,
					glyph: (
						<g>
							<circle cx={0} cy={0} r={12} fill="var(--color-card)" {...strokeProps} />
							<line x1={-8.2} y1={-8.2} x2={8.2} y2={8.2} {...strokeProps} strokeWidth={1.5} />
							<line x1={-8.2} y1={8.2} x2={8.2} y2={-8.2} {...strokeProps} strokeWidth={1.5} />
						</g>
					)
				}
			case "diode":
			case "led":
				return {
					gapHalf: 10,
					glyph: (
						<g transform={dirSign < 0 ? "scale(-1, 1)" : undefined}>
							<polygon
								points="-10,-10 -10,10 10,0"
								fill={dipole.filled ? "currentColor" : "var(--color-card)"}
								{...strokeProps}
							/>
							<line x1={10} y1={-10.5} x2={10} y2={10.5} {...strokeProps} strokeWidth={2} />
							{dipole.kind === "led" ? (
								<g>
									<line x1={0} y1={-13} x2={7} y2={-21} stroke="currentColor" strokeWidth={1.25} markerEnd={`url(#${arrowMarkerId})`} />
									<line x1={5} y1={-10} x2={12} y2={-18} stroke="currentColor" strokeWidth={1.25} markerEnd={`url(#${arrowMarkerId})`} />
								</g>
							) : null}
						</g>
					)
				}
			case "fuse":
				return {
					gapHalf: 15,
					glyph: (
						<g>
							<rect x={-15} y={-5.5} width={30} height={11} rx={1} fill="var(--color-card)" {...strokeProps} />
							<line x1={-15} y1={0} x2={15} y2={0} stroke="currentColor" strokeWidth={1.3} />
						</g>
					)
				}
		}
	}

	const { gapHalf, glyph } = renderBodyAndLeadGap()
	const leadEnd = Math.max(0, halfSpan - gapHalf)

	return (
		<g>
			{gapHalf === 0 ? (
				<line x1={-halfSpan} y1={0} x2={halfSpan} y2={0} {...strokeProps} />
			) : (
				<>
					{leadEnd > 0.5 ? (
						<>
							<line x1={-halfSpan} y1={0} x2={-gapHalf} y2={0} {...strokeProps} />
							<line x1={gapHalf} y1={0} x2={halfSpan} y2={0} {...strokeProps} />
						</>
					) : null}
					{glyph}
				</>
			)}
			{dipole.currentLabel !== undefined && halfSpan - gapHalf > 8 ? (
				(() => {
					const arrowX = round1(-(halfSpan + gapHalf) / 2)
					const points =
						dipole.currentDir === "backward"
							? `${arrowX - 5.5},0 ${arrowX + 4.5},-4.8 ${arrowX + 4.5},4.8`
							: `${arrowX + 5.5},0 ${arrowX - 4.5},-4.8 ${arrowX - 4.5},4.8`
					return (
						<polygon
							data-circuit-current-arrow="true"
							points={points}
							fill="currentColor"
						/>
					)
				})()
			) : null}
		</g>
	)
}

function PoleDot({
	cx,
	cy,
	kind
}: {
	readonly cx: number
	readonly cy: number
	readonly kind: "solid" | "open"
}) {
	return (
		<circle
			cx={cx}
			cy={cy}
			r={2.9}
			fill={kind === "solid" ? "currentColor" : "var(--color-card)"}
			stroke="currentColor"
			strokeWidth={1.45}
		/>
	)
}

const resolveNodeLabelOffset = (
	labelPos: string | undefined,
	defaultPos = "top"
): { readonly dx: number; readonly dy: number; readonly anchor: "start" | "middle" | "end" } => {
	switch (labelPos ?? defaultPos) {
		case "center":
			return { dx: 0, dy: 4, anchor: "middle" }
		case "bottom":
			return { dx: 0, dy: 14, anchor: "middle" }
		case "left":
			return { dx: -8, dy: 4, anchor: "end" }
		case "right":
			return { dx: 8, dy: 4, anchor: "start" }
		case "top-left":
			return { dx: -7, dy: -7, anchor: "end" }
		case "top-right":
			return { dx: 7, dy: -7, anchor: "start" }
		case "bottom-left":
			return { dx: -7, dy: 13, anchor: "end" }
		case "bottom-right":
			return { dx: 7, dy: 13, anchor: "start" }
		default:
			return { dx: 0, dy: -8, anchor: "middle" }
	}
}

function CircuitNodeLabel({
	node,
	defaultPos
}: {
	readonly node: CircuitNode
	readonly defaultPos?: string | undefined
}) {
	if (node.label === undefined) return null
	const offset = resolveNodeLabelOffset(node.labelPos, defaultPos)
	const lines = node.label.split("\n")
	if (lines.length === 1 && (node.labelPos ?? defaultPos) === "center") {
		const fracMatch = /^([^=]+=\s*)\(([^()]+)\)\/(?:\(([^()]+)\)|([A-Za-z0-9_₀-₉ₐ-ₓ]+))$/.exec(
			lines[0]!.trim()
		)
		if (fracMatch !== null) {
			const prefix = fracMatch[1]!
			const num = fracMatch[2]!
			const den = fracMatch[3] ?? fracMatch[4]!
			const prefixW = prefix.trim().length * 7.8
			const fracW = Math.max(num.length, den.length) * 8 + 10
			const totalW = prefixW + 6 + fracW
			const leftX = round1(node.x - totalW / 2)
			const fracCx = round1(leftX + prefixW + 6 + fracW / 2)
			return (
				<g data-circuit-fraction="true">
					<text
						x={leftX}
						y={node.y + 5}
						textAnchor="start"
						fontSize={15.5}
						fontWeight={node.bold ? 700 : 500}
						fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
						fill="currentColor"
					>
						<CircuitMathText text={prefix.trim()} />
					</text>
					<line
						x1={round1(fracCx - fracW / 2)}
						y1={node.y}
						x2={round1(fracCx + fracW / 2)}
						y2={node.y}
						stroke="currentColor"
						strokeWidth={1.15}
					/>
					<text
						x={fracCx}
						y={node.y - 6}
						textAnchor="middle"
						fontSize={15.5}
						fontWeight={node.bold ? 700 : 500}
						fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
						fill="currentColor"
					>
						<CircuitMathText text={num} />
					</text>
					<text
						x={fracCx}
						y={node.y + 16}
						textAnchor="middle"
						fontSize={15.5}
						fontWeight={node.bold ? 700 : 500}
						fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
						fill="currentColor"
					>
						<CircuitMathText text={den} />
					</text>
				</g>
			)
		}
	}
	const baseX = node.x + offset.dx
	const baseY =
		lines.length > 1 ? round1(node.y + offset.dy - ((lines.length - 1) * 19) / 2) : node.y + offset.dy
	return (
		<text
			x={baseX}
			y={baseY}
			textAnchor={offset.anchor}
			fontSize={15.5}
			fontWeight={node.bold ? 700 : 500}
			fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
			fill="currentColor"
		>
			{lines.length === 1 ? (
				<CircuitMathText text={lines[0]!} />
			) : (
				lines.map((line, lineIdx) => (
					<tspan key={lineIdx} x={baseX} dy={lineIdx === 0 ? 0 : 19}>
						<CircuitMathText text={line} />
					</tspan>
				))
			)}
		</text>
	)
}

function CircuitNodeGlyph({
	node,
	arrowMarkerId
}: {
	readonly node: CircuitNode
	readonly arrowMarkerId: string
}) {
	if (node.kind === "ground") {
		return (
			<g>
				<g transform={`translate(${node.x}, ${node.y})`}>
					<line x1={0} y1={0} x2={0} y2={8} stroke="currentColor" strokeWidth={1.5} />
					<line x1={-10} y1={8} x2={10} y2={8} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
					<line x1={-6.5} y1={12.5} x2={6.5} y2={12.5} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
					<line x1={-3} y1={17} x2={3} y2={17} stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" />
				</g>
				{node.label !== undefined ? (
					<text
						x={node.x + (node.labelPos === "left" ? -12 : node.labelPos === "right" ? 12 : 0)}
						y={node.y + (node.labelPos === "top" ? -8 : node.labelPos === "left" || node.labelPos === "right" ? 11 : 30)}
						textAnchor={node.labelPos === "left" ? "end" : node.labelPos === "right" ? "start" : "middle"}
						fontSize={14.5}
						fontWeight={500}
						fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
						fill="currentColor"
					>
						<CircuitMathText text={node.label} />
					</text>
				) : null}
			</g>
		)
	}
	if (node.kind === "vcc") {
		return (
			<g>
				<line
					x1={node.x}
					y1={node.y}
					x2={node.x}
					y2={node.y - 14}
					stroke="currentColor"
					strokeWidth={1.5}
					markerEnd={`url(#${arrowMarkerId})`}
				/>
				{node.label !== undefined ? (
					<text
						x={node.x}
						y={node.y - 19}
						textAnchor="middle"
						fontSize={14.5}
						fontWeight={500}
						fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
						fill="currentColor"
					>
						<CircuitMathText text={node.label} />
					</text>
				) : null}
			</g>
		)
	}
	if (node.kind === "junction") {
		return (
			<g>
				<PoleDot cx={node.x} cy={node.y} kind="solid" />
				<CircuitNodeLabel node={node} defaultPos="top" />
			</g>
		)
	}
	if (node.kind === "npn" || node.kind === "pnp") {
		const s = node.scale ?? 56
		const bx = round1(-0.35 * s)
		const baseLeadX = round1(-0.84 * s)
		const termY = round1(0.77 * s)
		const armY = round1(0.15 * s)
		const kneeY = round1(0.38 * s)
		const barH = round1(0.32 * s)
		const x0 = bx
		const y0 = armY
		const x1 = 0
		const y1 = kneeY
		const vx = x1 - x0
		const vy = y1 - y0
		const vLen = Math.hypot(vx, vy)
		const ux = vx / vLen
		const uy = vy / vLen
		const nx = -uy
		const ny = ux
		const halfW = Math.max(3.2, round1(0.068 * s))
		const tipT = node.kind === "npn" ? 0.78 : 0.24
		const tailT = node.kind === "npn" ? 0.42 : 0.6
		const tipX = round1(x0 + vx * tipT)
		const tipY = round1(y0 + vy * tipT)
		const baseCenterX = round1(x0 + vx * tailT)
		const baseCenterY = round1(y0 + vy * tailT)
		const arrowPts = [
			`${tipX},${tipY}`,
			`${round1(baseCenterX + nx * halfW)},${round1(baseCenterY + ny * halfW)}`,
			`${round1(baseCenterX - nx * halfW)},${round1(baseCenterY - ny * halfW)}`
		].join(" ")
		const flip = node.mirrorX ? " scale(-1, 1)" : ""

		return (
			<g>
				<g transform={`translate(${node.x}, ${node.y})${flip}`}>
					<line x1={baseLeadX} y1={0} x2={bx} y2={0} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
					<line x1={bx} y1={-barH} x2={bx} y2={barH} stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
					<polyline
						points={`${bx},${-armY} 0,${-kneeY} 0,${-termY}`}
						fill="none"
						stroke="currentColor"
						strokeWidth={1.5}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<polyline
						points={`${bx},${armY} 0,${kneeY} 0,${termY}`}
						fill="none"
						stroke="currentColor"
						strokeWidth={1.5}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<polygon points={arrowPts} fill="currentColor" />
				</g>
				<CircuitNodeLabel node={node} defaultPos="right" />
			</g>
		)
	}
	if (node.kind === "nmos" || node.kind === "pmos") {
		const s = node.scale ?? 56
		const gx = round1(-0.46 * s)
		const cx = round1(-0.32 * s)
		const gateLeadX = round1(-0.84 * s)
		const termY = round1(0.77 * s)
		const armY = round1(0.24 * s)
		const arrowX0 = node.kind === "nmos" ? 0 : cx
		const arrowX1 = node.kind === "nmos" ? cx : 0
		const dir = arrowX1 > arrowX0 ? 1 : -1
		const tipX = round1((arrowX0 + arrowX1) / 2 + dir * 2.8)
		const baseX = round1((arrowX0 + arrowX1) / 2 - dir * 3)
		const flip = node.mirrorX ? " scale(-1, 1)" : ""

		return (
			<g>
				<g transform={`translate(${node.x}, ${node.y})${flip}`}>
					<line x1={gateLeadX} y1={0} x2={gx} y2={0} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
					<line x1={gx} y1={-armY} x2={gx} y2={armY} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
					<line x1={cx} y1={-round1(0.32 * s)} x2={cx} y2={round1(0.32 * s)} stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" />
					<polyline
						points={`${cx},${-armY} 0,${-armY} 0,${-termY}`}
						fill="none"
						stroke="currentColor"
						strokeWidth={1.5}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<polyline
						points={`${cx},${armY} 0,${armY} 0,${termY}`}
						fill="none"
						stroke="currentColor"
						strokeWidth={1.5}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<line x1={cx} y1={0} x2={0} y2={0} stroke="currentColor" strokeWidth={1.4} />
					<polygon points={`${tipX},0 ${baseX},-3 ${baseX},3`} fill="currentColor" />
				</g>
				<CircuitNodeLabel node={node} defaultPos="right" />
			</g>
		)
	}
	if (node.kind === "op_amp") {
		const s = node.scale ?? 56
		const leftX = round1(-0.55 * s)
		const rightX = round1(0.55 * s)
		const leadLeftX = round1(-0.85 * s)
		const leadRightX = round1(0.85 * s)
		const halfH = round1(0.62 * s)
		const inY = round1(0.35 * s)
		const flip = node.mirrorX ? " scale(-1, 1)" : ""

		return (
			<g>
				<g transform={`translate(${node.x}, ${node.y})${flip}`}>
					<polygon
						points={`${leftX},${-halfH} ${rightX},0 ${leftX},${halfH}`}
						fill="var(--color-card)"
						stroke="currentColor"
						strokeWidth={1.6}
						strokeLinejoin="round"
					/>
					<line x1={leadLeftX} y1={-inY} x2={leftX} y2={-inY} stroke="currentColor" strokeWidth={1.5} />
					<line x1={leadLeftX} y1={inY} x2={leftX} y2={inY} stroke="currentColor" strokeWidth={1.5} />
					<line x1={rightX} y1={0} x2={leadRightX} y2={0} stroke="currentColor" strokeWidth={1.5} />
					<line x1={leftX + 5} y1={-inY} x2={leftX + 11} y2={-inY} stroke="currentColor" strokeWidth={1.3} />
					<line x1={leftX + 5} y1={inY} x2={leftX + 11} y2={inY} stroke="currentColor" strokeWidth={1.3} />
					<line x1={leftX + 8} y1={inY - 3} x2={leftX + 8} y2={inY + 3} stroke="currentColor" strokeWidth={1.3} />
				</g>
				<CircuitNodeLabel node={node} defaultPos="top" />
			</g>
		)
	}
	if (node.kind === "muxdemux" && node.muxdemux !== undefined) {
		const m = node.muxdemux
		const s = node.scale ?? 52
		const halfW = round1((m.widthUnits / 2) * s)
		const halfHL = round1((m.leftHeightUnits / 2) * s)
		const halfHR = round1((m.rightHeightUnits / 2) * s)
		const extLen = round1(m.extPinUnits * s)
		const polyPoints = `${-halfW},${-halfHL} ${halfW},${-halfHR} ${halfW},${halfHR} ${-halfW},${halfHL}`
		const halfH = Math.max(halfHL, halfHR)

		return (
			<g>
				<g transform={`translate(${node.x}, ${node.y})`}>
					<polygon points={polyPoints} fill="var(--color-card)" stroke="none" />
					{m.fillColor !== undefined ? (
						<polygon
							points={polyPoints}
							fill={m.fillColor}
							fillOpacity={m.fillOpacity ?? 0.12}
							stroke="none"
						/>
					) : null}
					<polygon
						points={polyPoints}
						fill="none"
						stroke="currentColor"
						strokeWidth={1.6}
						strokeLinejoin="round"
					/>
					{m.pins.map((pin) => {
						const count =
							pin.side === "left"
								? Math.max(1, m.nl)
								: pin.side === "right"
									? Math.max(1, m.nr)
									: pin.side === "top"
										? Math.max(1, m.nt)
										: Math.max(1, m.nb)
						let bx = 0
						let by = 0
						let ox = 0
						let oy = 0
						let ix = 0
						let iy = 0
						let iAnchor: "start" | "middle" | "end" = "middle"
						let px = 0
						let py = 0
						let pAnchor: "start" | "middle" | "end" = "middle"

						if (pin.side === "left") {
							by = round1(-halfHL + ((pin.index - 0.5) / count) * (2 * halfHL))
							bx = -halfW
							ox = -halfW - extLen
							oy = by
							ix = bx + 4
							iy = by + 3.2
							iAnchor = "start"
							px = round1((bx + ox) / 2)
							py = pin.outerPos === "below" ? by + 10.5 : by - 3.5
							pAnchor = "middle"
						} else if (pin.side === "right") {
							by = round1(-halfHR + ((pin.index - 0.5) / count) * (2 * halfHR))
							bx = halfW
							ox = halfW + extLen
							oy = by
							ix = bx - 4
							iy = by + 3.2
							iAnchor = "end"
							px = round1((bx + ox) / 2)
							py = pin.outerPos === "below" ? by + 10.5 : by - 3.5
							pAnchor = "middle"
						} else if (pin.side === "top") {
							bx = round1(-halfW + ((pin.index - 0.5) / count) * (2 * halfW))
							by = -halfH
							ox = bx
							oy = -halfH - extLen
							ix = bx
							iy = by + 11.5
							iAnchor = "middle"
							px = pin.outerPos === "right" ? bx + 4 : bx - 4
							py = round1((by + oy) / 2 + 3)
							pAnchor = pin.outerPos === "right" ? "start" : "end"
						} else {
							bx = round1(-halfW + ((pin.index - 0.5) / count) * (2 * halfW))
							by = halfH
							ox = bx
							oy = halfH + extLen
							ix = bx
							iy = by - 4
							iAnchor = "middle"
							px = pin.outerPos === "right" ? bx + 4 : bx - 4
							py = round1((by + oy) / 2 + 3)
							pAnchor = pin.outerPos === "right" ? "start" : "end"
						}

						return (
							<g key={`${pin.side}:${pin.index}`}>
								<line x1={bx} y1={by} x2={ox} y2={oy} stroke="currentColor" strokeWidth={1.5} />
								{pin.innerLabel !== undefined ? (
									<text
										x={ix}
										y={iy}
										textAnchor={iAnchor}
										fontSize={9}
										fontWeight={500}
										fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
										fill="currentColor"
									>
										<CircuitMathText text={pin.innerLabel} />
									</text>
								) : null}
								{pin.outerLabel !== undefined ? (
									<text
										x={px}
										y={py}
										textAnchor={pAnchor}
										fontSize={9}
										fontWeight={500}
										fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
										fill="currentColor"
									>
										<CircuitMathText text={pin.outerLabel} />
									</text>
								) : null}
							</g>
						)
					})}
				</g>
				<CircuitNodeLabel node={node} defaultPos="center" />
			</g>
		)
	}
	if (node.kind === "open_terminal") {
		return (
			<g>
				<PoleDot cx={node.x} cy={node.y} kind="open" />
				<CircuitNodeLabel node={node} defaultPos="top" />
			</g>
		)
	}

	return <CircuitNodeLabel node={node} defaultPos={node.kind === "label" ? "center" : "top"} />
}

/** Renders a structured `PhysicsDiagramBlockSpec` circuit diagram into semantic SVG symbols. */
export function CircuitSvgCanvas({
	spec,
	ariaLabel,
	className = "h-auto max-h-72 w-full select-none text-foreground"
}: {
	readonly spec: PhysicsDiagramBlockSpec
	readonly ariaLabel: string
	readonly className?: string | undefined
}) {
	const rawSvgId = useId()
	const arrowMarkerId = toSvgSafeId("circuit-arrow", rawSvgId)
	const vb = spec.circuitViewBox ?? { minX: 0, minY: 0, width: 340, height: 220 }
	const defaultStyle = spec.circuitStyle ?? "standard"
	const dipoles = spec.circuitDipoles ?? []
	const nodes = spec.circuitNodes ?? []

	return (
		<svg
			data-slot="circuitikz-svg"
			viewBox={`${vb.minX} ${vb.minY} ${vb.width} ${vb.height}`}
			className={className}
			role="img"
			aria-label={ariaLabel}
		>
			<defs>
				<marker
					id={arrowMarkerId}
					viewBox="0 0 10 10"
					markerWidth="8.5"
					markerHeight="8.5"
					refX="8.5"
					refY="5"
					orient="auto"
				>
					<path d="M 0 1.5 L 9.5 5 L 0 8.5 L 2.2 5 Z" fill="currentColor" />
				</marker>
			</defs>

			{dipoles.map((dipole) => {
				const dx = dipole.toX - dipole.fromX
				const dy = dipole.toY - dipole.fromY
				const len = Math.hypot(dx, dy)
				if (len < 1e-3) return null
				const effectiveStyle = dipole.style ?? defaultStyle
				const mx = round1((dipole.fromX + dipole.toX) / 2)
				const my = round1((dipole.fromY + dipole.toY) / 2)
				const angleDeg = round1((Math.atan2(dy, dx) * 180) / Math.PI)
				const ux = dx / len
				const uy = dy / len
				const lx = dy / len
				const ly = -dx / len
				const labelNormalSign = dipole.labelSide === "below" ? -1 : 1
				const lnx = lx * labelNormalSign
				const lny = ly * labelNormalSign
				const isRoundBody =
					dipole.kind === "voltage_source" ||
					dipole.kind === "ac_source" ||
					dipole.kind === "current_source" ||
					dipole.kind === "ammeter" ||
					dipole.kind === "voltmeter" ||
					dipole.kind === "lamp"
				const labelOffset = isRoundBody
					? 26
					: dipole.kind === "capacitor" || dipole.kind === "battery"
						? 21
						: 18
				const labelAnchor = lnx < -0.35 ? "end" : lnx > 0.35 ? "start" : "middle"
				const labelBaselineDy = Math.abs(lny) < 0.35 ? 5 : lny < 0 ? -1 : 12
				const vSign = dipole.invert ? -1 : 1
				const plusX = round1(mx + ux * vSign * 5.2)
				const plusY = round1(my + uy * vSign * 5.2)
				const minusX = round1(mx - ux * vSign * 5.2)
				const minusY = round1(my - uy * vSign * 5.2)
				const vNormalSign =
					dipole.voltageSide === "below"
						? -1
						: dipole.voltageSide === "above"
							? 1
							: dipole.label === undefined
								? labelNormalSign
								: -labelNormalSign
				const vnx = lx * vNormalSign
				const vny = ly * vNormalSign
				const vArrowOffset = isRoundBody ? 26 : 22
				const vHalfLen = Math.min(14, Math.max(8, len * 0.22))
				const ax = round1(mx + vnx * vArrowOffset)
				const ay = round1(my + vny * vArrowOffset)
				const vTextAnchor = vnx < -0.35 ? "end" : vnx > 0.35 ? "start" : "middle"
				const vTextDy = Math.abs(vny) < 0.35 ? 5 : vny < 0 ? -1 : 12

				return (
					<g
						key={dipole.id}
						data-circuit-dipole={dipole.kind}
						data-circuit-style={effectiveStyle}
					>
						{dipole.meterArrow && (dipole.kind === "ammeter" || dipole.kind === "voltmeter") ? (
							<line
								data-circuit-meter-arrow="true"
								x1={round1(mx - 16)}
								y1={round1(my + 16)}
								x2={round1(mx + 17)}
								y2={round1(my - 17)}
								stroke="currentColor"
								strokeWidth={1.35}
								markerEnd={`url(#${arrowMarkerId})`}
							/>
						) : null}
						<g transform={`translate(${mx}, ${my}) rotate(${angleDeg})`}>
							<DipoleSymbolGlyph
								dipole={dipole}
								halfSpan={len / 2}
								angleDeg={angleDeg}
								defaultStyle={defaultStyle}
								arrowMarkerId={arrowMarkerId}
							/>
						</g>
						{dipole.kind === "voltage_source" && effectiveStyle === "american" ? (
							<g data-circuit-polarity="true">
								<line x1={plusX - 2.4} y1={plusY} x2={plusX + 2.4} y2={plusY} stroke="currentColor" strokeWidth={1.45} strokeLinecap="round" />
								<line x1={plusX} y1={plusY - 2.4} x2={plusX} y2={plusY + 2.4} stroke="currentColor" strokeWidth={1.45} strokeLinecap="round" />
								<line x1={minusX - 2.4} y1={minusY} x2={minusX + 2.4} y2={minusY} stroke="currentColor" strokeWidth={1.45} strokeLinecap="round" />
							</g>
						) : null}
						{(dipole.kind === "ammeter" || dipole.kind === "voltmeter") && (
							<text
								x={mx}
								y={my + 5.5}
								textAnchor="middle"
								fontSize={16}
								fontWeight={500}
								fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
								fill="currentColor"
							>
								{dipole.meterText ?? (dipole.kind === "ammeter" ? "A" : "V")}
							</text>
						)}
						{dipole.startPole !== undefined ? (
							<PoleDot cx={dipole.fromX} cy={dipole.fromY} kind={dipole.startPole} />
						) : null}
						{dipole.endPole !== undefined ? (
							<PoleDot cx={dipole.toX} cy={dipole.toY} kind={dipole.endPole} />
						) : null}
						{dipole.label !== undefined && (
							<text
								x={round1(mx + lnx * labelOffset)}
								y={round1(my + lny * labelOffset + labelBaselineDy)}
								textAnchor={labelAnchor}
								fontSize={15.5}
								fontWeight={500}
								fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
								fill="currentColor"
							>
								<CircuitMathText text={dipole.label} />
							</text>
						)}
						{dipole.currentLabel !== undefined && (
							(() => {
								const leadGap = isRoundBody
									? 15
									: dipole.kind === "resistor" || dipole.kind === "variable_resistor"
										? 21
										: dipole.kind === "inductor"
											? 16
											: dipole.kind === "diode" || dipole.kind === "led"
												? 10
												: dipole.kind === "wire"
													? 0
													: 8
								const currDist = (len / 2 + leadGap) / 2
								const currNormalSign =
									dipole.currentSide === "below"
										? -1
										: dipole.currentSide === "above"
											? 1
											: labelNormalSign
								const cnx = lx * currNormalSign
								const cny = ly * currNormalSign
								const currAnchor = cnx < -0.35 ? "end" : cnx > 0.35 ? "start" : "middle"
								const currBaselineDy = Math.abs(cny) < 0.35 ? 5 : cny < 0 ? -1 : 12
								return (
									<text
										x={round1(mx - ux * currDist + cnx * 14)}
										y={round1(my - uy * currDist + cny * 14 + currBaselineDy)}
										textAnchor={currAnchor}
										fontSize={15.5}
										fontWeight={500}
										fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
										fill="currentColor"
									>
										<CircuitMathText text={dipole.currentLabel} />
									</text>
								)
							})()
						)}
						{dipole.voltageLabel !== undefined && (
							<g data-circuit-voltage-arrow="true">
								{effectiveStyle === "american" && len > 24 ? (
									<>
										{(() => {
											const vPolDist = Math.min(len * 0.34, Math.max(22, (isRoundBody ? 15 : 12) + 18))
											const pX = round1(mx - ux * vSign * vPolDist + vnx * 16)
											const pY = round1(my - uy * vSign * vPolDist + vny * 16)
											const mX = round1(mx + ux * vSign * vPolDist + vnx * 16)
											const mY = round1(my + uy * vSign * vPolDist + vny * 16)
											return (
												<>
													<text
														x={pX}
														y={pY + 4}
														textAnchor="middle"
														fontSize={14}
														fontWeight={500}
														fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
														fill="currentColor"
													>
														+
													</text>
													<text
														x={mX}
														y={mY + 4}
														textAnchor="middle"
														fontSize={14}
														fontWeight={500}
														fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
														fill="currentColor"
													>
														−
													</text>
												</>
											)
										})()}
										<text
											x={round1(mx + vnx * (dipole.kind === "led" ? 32 : 24))}
											y={round1(my + vny * (dipole.kind === "led" ? 32 : 24) + vTextDy)}
											textAnchor={vTextAnchor}
											fontSize={15.5}
											fontWeight={500}
											fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
											fill="currentColor"
										>
											<CircuitMathText text={dipole.voltageLabel} />
										</text>
									</>
								) : (
									<>
										{len > 24 ? (
											<line
												x1={round1(ax - ux * vSign * vHalfLen)}
												y1={round1(ay - uy * vSign * vHalfLen)}
												x2={round1(ax + ux * vSign * vHalfLen)}
												y2={round1(ay + uy * vSign * vHalfLen)}
												stroke="currentColor"
												strokeWidth={1.3}
												markerEnd={`url(#${arrowMarkerId})`}
											/>
										) : null}
										<text
											x={round1(mx + vnx * (vArrowOffset + 8))}
											y={round1(my + vny * (vArrowOffset + 8) + vTextDy)}
											textAnchor={vTextAnchor}
											fontSize={15.5}
											fontWeight={500}
											fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
											fill="currentColor"
										>
											<CircuitMathText text={dipole.voltageLabel} />
										</text>
									</>
								)}
							</g>
						)}
					</g>
				)
			})}

			{nodes.map((node) => (
				<g key={node.id} data-circuit-node={node.kind}>
					<CircuitNodeGlyph node={node} arrowMarkerId={arrowMarkerId} />
				</g>
			))}
		</svg>
	)
}
