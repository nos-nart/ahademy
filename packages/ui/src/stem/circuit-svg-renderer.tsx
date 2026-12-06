import type { PhysicsDiagramBlockSpec } from "@ahademy/domain"
import { useId } from "react"
import { toSvgSafeId } from "../lib/utils"

type CircuitDipole = NonNullable<PhysicsDiagramBlockSpec["circuitDipoles"]>[number]
type CircuitNode = NonNullable<PhysicsDiagramBlockSpec["circuitNodes"]>[number]

const round1 = (n: number): number => Math.round(n * 10) / 10

function DipoleSymbolGlyph({
	dipole,
	halfSpan,
	defaultStyle,
	arrowMarkerId
}: {
	readonly dipole: CircuitDipole
	readonly halfSpan: number
	readonly defaultStyle: "european" | "american"
	readonly arrowMarkerId: string
}) {
	const style = dipole.style ?? defaultStyle
	const dirSign = dipole.invert ? -1 : 1
	const strokeProps = {
		stroke: "currentColor",
		strokeWidth: 1.75,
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
				if (style === "american") {
					const pts = [
						[-16, 0],
						[-13, -6],
						[-7.8, 6],
						[-2.6, -6],
						[2.6, 6],
						[7.8, -6],
						[13, 6],
						[16, 0]
					]
						.map(([x, y]) => `${x},${y}`)
						.join(" ")
					return {
						gapHalf: 16,
						glyph: <polyline points={pts} fill="none" {...strokeProps} />
					}
				}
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
			case "variable_resistor":
				return {
					gapHalf: 15,
					glyph: (
						<g>
							{style === "american" ? (
								<polyline
									points="-15,0 -12,-5.5 -7,5.5 -2,-5.5 3,5.5 8,-5.5 13,5.5 15,0"
									fill="none"
									{...strokeProps}
								/>
							) : (
								<rect
									x={-15}
									y={-5.5}
									width={30}
									height={11}
									rx={1}
									fill="var(--color-card)"
									{...strokeProps}
								/>
							)}
							<line
								x1={-11}
								y1={11}
								x2={12}
								y2={-11}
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
			case "inductor":
				return {
					gapHalf: 16,
					glyph:
						style === "european" ? (
							<rect x={-16} y={-5.5} width={32} height={11} rx={1} fill="currentColor" />
						) : (
							<path
								d="M -16 0 A 4 5 0 0 1 -8 0 A 4 5 0 0 1 0 0 A 4 5 0 0 1 8 0 A 4 5 0 0 1 16 0"
								fill="none"
								{...strokeProps}
							/>
						)
				}
			case "battery":
				return {
					gapHalf: 4,
					glyph: (
						<g transform={dirSign < 0 ? "scale(-1, 1)" : undefined}>
							<line x1={-4} y1={-6} x2={-4} y2={6} {...strokeProps} strokeWidth={2.4} />
							<line x1={4} y1={-11.5} x2={4} y2={11.5} {...strokeProps} strokeWidth={1.6} />
						</g>
					)
				}
			case "voltage_source":
				return {
					gapHalf: 13,
					glyph: <circle cx={0} cy={0} r={13} fill="var(--color-card)" {...strokeProps} />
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
					gapHalf: 12,
					glyph: <circle cx={0} cy={0} r={12} fill="var(--color-card)" {...strokeProps} />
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
					gapHalf: 8,
					glyph: (
						<g transform={dirSign < 0 ? "scale(-1, 1)" : undefined}>
							<polygon points="-8,-8 -8,8 8,0" fill="var(--color-card)" {...strokeProps} />
							<line x1={8} y1={-8.5} x2={8} y2={8.5} {...strokeProps} strokeWidth={2} />
							{dipole.kind === "led" ? (
								<g>
									<line x1={0} y1={-10} x2={5} y2={-16} stroke="currentColor" strokeWidth={1.2} markerEnd={`url(#${arrowMarkerId})`} />
									<line x1={5} y1={-8} x2={10} y2={-14} stroke="currentColor" strokeWidth={1.2} markerEnd={`url(#${arrowMarkerId})`} />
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
			{dipole.currentLabel !== undefined && halfSpan > 16 ? (
				<line
					x1={
						dipole.currentDir === "backward"
							? -Math.min(halfSpan - 10, gapHalf + 7)
							: -Math.min(halfSpan - 4, gapHalf + 18)
					}
					y1={0}
					x2={
						dipole.currentDir === "backward"
							? -Math.min(halfSpan - 4, gapHalf + 18)
							: -Math.min(halfSpan - 10, gapHalf + 7)
					}
					y2={0}
					stroke="var(--color-math-command)"
					strokeWidth={1.6}
					markerEnd={`url(#${arrowMarkerId})`}
				/>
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
			r={3.2}
			fill={kind === "solid" ? "currentColor" : "var(--color-card)"}
			stroke="currentColor"
			strokeWidth={1.6}
		/>
	)
}

const resolveNodeLabelOffset = (
	labelPos: string | undefined,
	defaultPos = "top"
): { readonly dx: number; readonly dy: number; readonly anchor: "start" | "middle" | "end" } => {
	switch (labelPos ?? defaultPos) {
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
	return (
		<text
			x={node.x + offset.dx}
			y={node.y + offset.dy}
			textAnchor={offset.anchor}
			fontSize={11}
			fontWeight={600}
			fill="currentColor"
		>
			{node.label}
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
					<line x1={0} y1={0} x2={0} y2={8} stroke="currentColor" strokeWidth={1.7} />
					<line x1={-10} y1={8} x2={10} y2={8} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
					<line x1={-6.5} y1={12.5} x2={6.5} y2={12.5} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" />
					<line x1={-3} y1={17} x2={3} y2={17} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
				</g>
				{node.label !== undefined ? (
					<text
						x={node.x + (node.labelPos === "left" ? -12 : node.labelPos === "right" ? 12 : 0)}
						y={node.y + (node.labelPos === "top" ? -8 : node.labelPos === "left" || node.labelPos === "right" ? 11 : 29)}
						textAnchor={node.labelPos === "left" ? "end" : node.labelPos === "right" ? "start" : "middle"}
						fontSize={11}
						fontWeight={600}
						fill="currentColor"
					>
						{node.label}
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
					strokeWidth={1.7}
					markerEnd={`url(#${arrowMarkerId})`}
				/>
				{node.label !== undefined ? (
					<text
						x={node.x}
						y={node.y - 18}
						textAnchor="middle"
						fontSize={11}
						fontWeight={600}
						fill="currentColor"
					>
						{node.label}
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
	if (node.kind === "open_terminal") {
		return (
			<g>
				<PoleDot cx={node.x} cy={node.y} kind="open" />
				<CircuitNodeLabel node={node} defaultPos="top" />
			</g>
		)
	}

	return <CircuitNodeLabel node={node} defaultPos="top" />
}

/** Renders a structured `PhysicsDiagramBlockSpec` circuit diagram into semantic SVG symbols. */
export function CircuitSvgCanvas({
	spec,
	ariaLabel
}: {
	readonly spec: PhysicsDiagramBlockSpec
	readonly ariaLabel: string
}) {
	const rawSvgId = useId()
	const arrowMarkerId = toSvgSafeId("circuit-arrow", rawSvgId)
	const vb = spec.circuitViewBox ?? { minX: 0, minY: 0, width: 340, height: 220 }
	const defaultStyle = spec.circuitStyle ?? "european"
	const dipoles = spec.circuitDipoles ?? []
	const nodes = spec.circuitNodes ?? []

	return (
		<svg
			data-slot="circuitikz-svg"
			viewBox={`${vb.minX} ${vb.minY} ${vb.width} ${vb.height}`}
			className="h-auto max-h-72 w-full select-none text-foreground"
			role="img"
			aria-label={ariaLabel}
		>
			<defs>
				<marker
					id={arrowMarkerId}
					markerWidth="7"
					markerHeight="7"
					refX="6"
					refY="3.5"
					orient="auto"
				>
					<path d="M0,0 L7,3.5 L0,7 Z" fill="currentColor" />
				</marker>
			</defs>

			{dipoles.map((dipole) => {
				const dx = dipole.toX - dipole.fromX
				const dy = dipole.toY - dipole.fromY
				const len = Math.hypot(dx, dy)
				if (len < 1e-3) return null
				const mx = round1((dipole.fromX + dipole.toX) / 2)
				const my = round1((dipole.fromY + dipole.toY) / 2)
				const angleDeg = round1((Math.atan2(dy, dx) * 180) / Math.PI)
				const ux = dx / len
				const uy = dy / len
				const nx = -dy / len
				const ny = dx / len
				const isVertical = Math.abs(dy) > Math.abs(dx)
				const normalSign =
					dipole.labelSide === "above"
						? ny <= 0
							? 1
							: -1
						: dipole.labelSide === "below"
							? ny >= 0
								? 1
								: -1
							: ny <= 0.1
								? 1
								: -1
				const labelOffset = isVertical ? 20 : 21
				const vSign = dipole.invert ? -1 : 1
				const plusX = round1(mx + ux * vSign * 5.2)
				const plusY = round1(my + uy * vSign * 5.2)
				const minusX = round1(mx - ux * vSign * 5.2)
				const minusY = round1(my - uy * vSign * 5.2)

				return (
					<g
						key={dipole.id}
						data-circuit-dipole={dipole.kind}
						data-circuit-style={dipole.style ?? defaultStyle}
					>
						<g transform={`translate(${mx}, ${my}) rotate(${angleDeg})`}>
							<DipoleSymbolGlyph
								dipole={dipole}
								halfSpan={len / 2}
								defaultStyle={defaultStyle}
								arrowMarkerId={arrowMarkerId}
							/>
						</g>
						{dipole.kind === "voltage_source" ? (
							<g data-circuit-polarity="true">
								<line x1={plusX - 2.4} y1={plusY} x2={plusX + 2.4} y2={plusY} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
								<line x1={plusX} y1={plusY - 2.4} x2={plusX} y2={plusY + 2.4} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
								<line x1={minusX - 2.4} y1={minusY} x2={minusX + 2.4} y2={minusY} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
							</g>
						) : null}
						{(dipole.kind === "ammeter" || dipole.kind === "voltmeter") && (
							<text
								x={mx}
								y={my + 4}
								textAnchor="middle"
								fontSize={12}
								fontWeight={700}
								fill="currentColor"
							>
								{dipole.kind === "ammeter" ? "A" : "V"}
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
								x={round1(mx + nx * labelOffset * normalSign)}
								y={round1(my + ny * labelOffset * normalSign + 3)}
								textAnchor="middle"
								fontSize={11.5}
								fontWeight={600}
								fill="currentColor"
							>
								{dipole.label}
							</text>
						)}
						{dipole.currentLabel !== undefined && (
							<text
								x={round1((dipole.fromX + mx) / 2 + nx * 13 * normalSign)}
								y={round1((dipole.fromY + my) / 2 + ny * 13 * normalSign + 3)}
								textAnchor="middle"
								fontSize={10.5}
								fontWeight={600}
								fill="var(--color-math-command)"
							>
								{dipole.currentLabel}
							</text>
						)}
						{dipole.voltageLabel !== undefined && (
							<text
								x={round1(mx - nx * 21 * normalSign)}
								y={round1(my - ny * 21 * normalSign + 3)}
								textAnchor="middle"
								fontSize={10.5}
								fontWeight={500}
								fill="var(--color-muted-foreground)"
							>
								{dipole.voltageLabel}
							</text>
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
