import { useId } from "react"
import { makeKeyTracker, toSvgSafeId } from "../svg-utils"
import type { Chem2DAtomPoint, Chem2DBondSegment, Chem2DLayout } from "../types"

function getChemElementColorVar(symbol: string): string {
	if (symbol === "O") {
		return "var(--color-destructive, #dc2626)"
	}
	if (symbol === "N") {
		return "var(--color-math-command, #2563eb)"
	}
	if (symbol === "S" || symbol === "P") {
		return "var(--color-math-num, #d97706)"
	}
	if (symbol === "F" || symbol === "Cl" || symbol === "Br" || symbol === "I") {
		return "var(--color-math-fn, #059669)"
	}
	return "var(--color-foreground, currentColor)"
}

function Chem2DBondElement({ bond }: { readonly bond: Chem2DBondSegment }) {
	const bondKind =
		bond.bondKind ?? (bond.order === 2 ? "double" : bond.order === 3 ? "triple" : "single")
	const stroke = bond.strokeColor ?? "currentColor"
	const singleW = bond.strokeWidth ?? 1.85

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
				<polygon points={points} fill={stroke} />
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
					const hw = bondKind === "dash_out" ? 0.9 + t * 3.1 : 4.0 - t * 3.1
					return (
						<line
							key={`dash-${idx}`}
							x1={cx + bond.nx * hw}
							y1={cy + bond.ny * hw}
							x2={cx - bond.nx * hw}
							y2={cy - bond.ny * hw}
							stroke={stroke}
							strokeWidth={bond.strokeWidth ?? 1.55}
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
						stroke={stroke}
						strokeWidth={bond.strokeWidth ?? 1.8}
						strokeLinecap="round"
					/>
					<line
						x1={ix1}
						y1={iy1}
						x2={ix2}
						y2={iy2}
						stroke={stroke}
						strokeWidth={bond.strokeWidth ?? 1.55}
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
					stroke={stroke}
					strokeWidth={bond.strokeWidth ?? 1.75}
					strokeLinecap="round"
				/>
				<line
					x1={bond.x1 - bond.nx * offset}
					y1={bond.y1 - bond.ny * offset}
					x2={bond.x2 - bond.nx * offset}
					y2={bond.y2 - bond.ny * offset}
					stroke={stroke}
					strokeWidth={bond.strokeWidth ?? 1.75}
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
					stroke={stroke}
					strokeWidth={bond.strokeWidth ?? 1.6}
					strokeLinecap="round"
				/>
				<line
					x1={bond.x1 + bond.nx * offset}
					y1={bond.y1 + bond.ny * offset}
					x2={bond.x2 + bond.nx * offset}
					y2={bond.y2 + bond.ny * offset}
					stroke={stroke}
					strokeWidth={bond.strokeWidth ?? 1.5}
					strokeLinecap="round"
				/>
				<line
					x1={bond.x1 - bond.nx * offset}
					y1={bond.y1 - bond.ny * offset}
					x2={bond.x2 - bond.nx * offset}
					y2={bond.y2 - bond.ny * offset}
					stroke={stroke}
					strokeWidth={bond.strokeWidth ?? 1.5}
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
				stroke={stroke}
				strokeWidth={singleW}
				strokeLinecap="round"
			/>
		</g>
	)
}

function Chem2DAtomElement({
	atom,
	isSkeletal = false
}: {
	readonly atom: Chem2DAtomPoint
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
				fill="var(--color-card, #ffffff)"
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

/** Renders symmetric top/bottom (or right/left when vertical) half-harpoons for equilibrium arrows. */
function ChemEquilibriumArrow({
	x1,
	y1,
	x2,
	y2,
	isVertical,
	mx
}: {
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
	readonly isVertical: boolean
	readonly mx: number
}) {
	const sep = 2.4
	const strokeWidth = 1.5
	const halfStroke = strokeWidth / 2
	const barbHeight = 4.8

	if (isVertical) {
		const topY = Math.min(y1, y2)
		const botY = Math.max(y1, y2)
		const span = Math.max(1, botY - topY)
		const barbLen = Math.min(8.5, span * 0.45)
		const notchLen = barbLen * 0.73
		const shaftTrim = barbLen * 0.65
		const xRight = mx + sep
		const xLeft = mx - sep
		return (
			<>
				<line
					x1={xRight}
					y1={topY}
					x2={xRight}
					y2={botY - shaftTrim}
					stroke="currentColor"
					strokeWidth={strokeWidth}
				/>
				<polygon
					points={`${xRight - halfStroke},${botY} ${xRight + barbHeight},${botY - barbLen} ${xRight + halfStroke},${botY - notchLen} ${xRight - halfStroke},${botY - notchLen}`}
					fill="currentColor"
				/>
				<line
					x1={xLeft}
					y1={topY + shaftTrim}
					x2={xLeft}
					y2={botY}
					stroke="currentColor"
					strokeWidth={strokeWidth}
				/>
				<polygon
					points={`${xLeft + halfStroke},${topY} ${xLeft - barbHeight},${topY + barbLen} ${xLeft - halfStroke},${topY + notchLen} ${xLeft + halfStroke},${topY + notchLen}`}
					fill="currentColor"
				/>
			</>
		)
	}

	const leftX = Math.min(x1, x2)
	const rightX = Math.max(x1, x2)
	const span = Math.max(1, rightX - leftX)
	const barbLen = Math.min(8.5, span * 0.45)
	const notchLen = barbLen * 0.73
	const shaftTrim = barbLen * 0.65
	const yTop = y1 - sep
	const yBot = y1 + sep

	return (
		<>
			<line
				x1={leftX}
				y1={yTop}
				x2={rightX - shaftTrim}
				y2={yTop}
				stroke="currentColor"
				strokeWidth={strokeWidth}
			/>
			<polygon
				points={`${rightX},${yTop + halfStroke} ${rightX - barbLen},${yTop - barbHeight} ${rightX - notchLen},${yTop - halfStroke} ${rightX - notchLen},${yTop + halfStroke}`}
				fill="currentColor"
			/>
			<line
				x1={leftX + shaftTrim}
				y1={yBot}
				x2={rightX}
				y2={yBot}
				stroke="currentColor"
				strokeWidth={strokeWidth}
			/>
			<polygon
				points={`${leftX},${yBot - halfStroke} ${leftX + barbLen},${yBot + barbHeight} ${leftX + notchLen},${yBot + halfStroke} ${leftX + notchLen},${yBot - halfStroke}`}
				fill="currentColor"
			/>
		</>
	)
}

/** Renders a parsed chemical diagram layout (`Chem2DLayout`) into pure semantic SVG. */
export function ChemfigSvgCanvas({
	layout,
	ariaLabel,
	className = "mt-2.5 h-auto max-h-56 w-full select-none text-foreground"
}: {
	readonly layout: Chem2DLayout
	readonly ariaLabel: string
	readonly className?: string | undefined
}) {
	const rawSvgId = useId()
	const arrowMarkerId = toSvgSafeId("chem-scheme-arrow", rawSvgId)
	const nextBondKey = makeKeyTracker()
	const nextAtomKey = makeKeyTracker()

	return (
		<svg
			data-slot="chem-2d-svg"
			viewBox={layout.viewBox}
			role="img"
			aria-label={ariaLabel}
			className={className}
		>
			<defs>
				<marker
					id={arrowMarkerId}
					viewBox="0 0 10 10"
					markerUnits="userSpaceOnUse"
					markerWidth="9"
					markerHeight="9"
					refX="8.8"
					refY="5"
					orient="auto-start-reverse"
				>
					<path d="M 0.5 1.5 L 9.5 5 L 0.5 8.5 L 2.5 5 Z" fill="currentColor" />
				</marker>
			</defs>
			{layout.ringCircles?.map((rc, idx) => (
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
			{layout.bonds.map((bond) => (
				<Chem2DBondElement
					key={nextBondKey(`bond-${bond.order}-${bond.x1}-${bond.y1}-${bond.x2}-${bond.y2}`)}
					bond={bond}
				/>
			))}
			{layout.atoms.map((atom) => (
				<Chem2DAtomElement
					key={nextAtomKey(`atom-${atom.symbol}-${atom.x}-${atom.y}`)}
					atom={atom}
					isSkeletal={layout.isSkeletal}
				/>
			))}
			{layout.schemePlusSigns?.map((plus, idx) => (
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
			{layout.schemeArrows?.map((arr, idx) => {
				const y2 = arr.y2 ?? arr.y
				const isVertical = Math.abs(y2 - arr.y) > Math.abs(arr.x2 - arr.x1)
				const mx = (arr.x1 + arr.x2) / 2
				const my = (arr.y + y2) / 2
				return (
					<g key={`scheme-arrow-${idx}`} data-chem-scheme-arrow={arr.kind}>
						{arr.kind === "equilibrium" ? (
							<ChemEquilibriumArrow
								x1={arr.x1}
								y1={arr.y}
								x2={arr.x2}
								y2={y2}
								isVertical={isVertical}
								mx={mx}
							/>
						) : (
							<line
								x1={arr.kind === "backward" ? arr.x2 : arr.x1}
								y1={arr.kind === "backward" ? y2 : arr.y}
								x2={arr.kind === "backward" ? arr.x1 : arr.x2}
								y2={arr.kind === "backward" ? arr.y : y2}
								stroke="currentColor"
								strokeWidth={1.7}
								markerEnd={`url(#${arrowMarkerId})`}
								markerStart={arr.kind === "double" ? `url(#${arrowMarkerId})` : undefined}
							/>
						)}
						{arr.above !== undefined ? (
							<text
								x={isVertical ? mx + 10 : mx}
								y={isVertical ? my : arr.kind === "equilibrium" ? arr.y - 11 : arr.y - 9}
								textAnchor={isVertical ? "start" : "middle"}
								dominantBaseline={isVertical ? "central" : undefined}
								fontSize={10.5}
								fontWeight={600}
								fill="currentColor"
							>
								{arr.above}
							</text>
						) : null}
						{arr.below !== undefined ? (
							<text
								x={isVertical ? mx - 10 : mx}
								y={isVertical ? my : arr.kind === "equilibrium" ? arr.y + 18 : arr.y + 15}
								textAnchor={isVertical ? "end" : "middle"}
								dominantBaseline={isVertical ? "central" : undefined}
								fontSize={10.5}
								fontWeight={500}
								fill="var(--color-muted-foreground, #64748b)"
							>
								{arr.below}
							</text>
						) : null}
					</g>
				)
			})}
			{layout.annotations?.map((ann, idx) => (
				<text
					key={`ann-${idx}`}
					x={ann.x}
					y={ann.y}
					textAnchor="middle"
					dominantBaseline="central"
					transform={
						ann.rotateDeg !== undefined && ann.rotateDeg !== 0
							? `rotate(${ann.rotateDeg}, ${ann.x}, ${ann.y})`
							: undefined
					}
					fontSize={ann.fontSize ?? 10.5}
					fontWeight={ann.tone === "default" ? 500 : 600}
					fontFamily={
						ann.tone === "default" ? "KaTeX_Main, 'Times New Roman', Times, serif" : undefined
					}
					fill={
						ann.tone === "default" ? "currentColor" : "var(--color-muted-foreground, #64748b)"
					}
				>
					{ann.text}
				</text>
			))}
		</svg>
	)
}
