import type {
	ChemDiagramBlockSpec,
	DataChartBlockSpec,
	LogicTreeBlockSpec,
	PhysicsDiagramBlockSpec,
	VariationTableBlockSpec
} from "@ahademy/domain"
import { type ReactNode, useId } from "react"
import { Badge } from "../components/badge"
import { toSvgSafeId } from "../lib/utils"
import { CircuitSvgCanvas } from "@ahademy/comark-tikz/react"

export type LatexInlineRenderer = (
	formula: string,
	keyPrefix: string
) => Array<ReactNode>

export const makeKeyTracker = (): ((base: string) => string) => {
	const counts = new Map<string, number>()
	return (base: string): string => {
		const n = counts.get(base) ?? 0
		counts.set(base, n + 1)
		return n === 0 ? base : `${base}#${n}`
	}
}

const gcdInt = (a: number, b: number): number => {
	let x = Math.abs(a)
	let y = Math.abs(b)
	while (y !== 0) {
		const t = x % y
		x = y
		y = t
	}
	return x === 0 ? 1 : x
}

const lcmInt = (a: number, b: number): number =>
	Math.max(1, (a * b) / gcdInt(a, b))

const EXTENDED_STEM_COPY: Readonly<
	Record<
		"vi" | "en",
		{
			readonly variationBadge: string
			readonly asymptotePrefix: string
			readonly truthTableBadge: string
			readonly vennBadge: string
			readonly vennAriaFallback: string
			readonly logicTreePrefix: string
			readonly logicTreeAriaFallback: string
			readonly dataChartPrefix: string
			readonly dataChartAriaFallback: string
			readonly physicsPrefix: string
			readonly physicsAriaFallback: string
			readonly chemPrefix: string
			readonly chemAriaFallback: string
		}
	>
> = {
	vi: {
		variationBadge: "Bảng biến thiên",
		asymptotePrefix: "Tiệm cận:",
		truthTableBadge: "Bảng chân trị / Logic",
		vennBadge: "Biểu đồ Venn",
		vennAriaFallback: "Biểu đồ Venn",
		logicTreePrefix: "Sơ đồ cây",
		logicTreeAriaFallback: "Sơ đồ cây xác suất và đếm",
		dataChartPrefix: "Biểu đồ số liệu",
		dataChartAriaFallback: "Biểu đồ thống kê",
		physicsPrefix: "Sơ đồ Vật lí",
		physicsAriaFallback: "Sơ đồ Vật lí",
		chemPrefix: "Sơ đồ Hóa học",
		chemAriaFallback: "Sơ đồ Hóa học"
	},
	en: {
		variationBadge: "Variation Table",
		asymptotePrefix: "Asymptotes:",
		truthTableBadge: "Truth Table / Logic",
		vennBadge: "Venn Diagram",
		vennAriaFallback: "Venn Diagram",
		logicTreePrefix: "Logic Tree",
		logicTreeAriaFallback: "Probability and Counting Tree",
		dataChartPrefix: "Data Chart",
		dataChartAriaFallback: "Statistical Chart",
		physicsPrefix: "Physics Diagram",
		physicsAriaFallback: "Physics Diagram",
		chemPrefix: "Chemistry Diagram",
		chemAriaFallback: "Chemistry Diagram"
	}
}

export function VariationTableCard({
	spec,
	renderLatex,
	locale = "vi"
}: {
	readonly spec: VariationTableBlockSpec
	readonly renderLatex: LatexInlineRenderer
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = EXTENDED_STEM_COPY[locale]
	const xLen = Math.max(1, spec.xValues.length)
	const dLen = Math.max(1, spec.derivativeRow.length)
	const fLen = Math.max(1, spec.functionRow.length)
	const totalGridCols = lcmInt(lcmInt(xLen, dLen), fLen)
	const xSpan = Math.max(1, Math.floor(totalGridCols / xLen))
	const dSpan = Math.max(1, Math.floor(totalGridCols / dLen))
	const fSpan = Math.max(1, Math.floor(totalGridCols / fLen))
	const nextVtXKey = makeKeyTracker()
	const nextVtYKey = makeKeyTracker()

	return (
		<figure
			data-stem-block="variation-table"
			className="my-3 rounded border bg-card p-3"
		>
			<div className="mb-2 flex items-center justify-between gap-2">
				<Badge variant="outline">{copy.variationBadge}</Badge>
				{spec.title !== undefined && (
					<span className="text-xs font-medium text-muted-foreground">
						{spec.title}
					</span>
				)}
			</div>
			<div className="overflow-x-auto">
				<table className="w-full min-w-[320px] border-collapse border border-border text-center text-sm">
					<tbody>
						<tr className="border-b border-border bg-muted/20">
							<th className="w-12 border-r border-border px-2.5 py-2 font-mono text-xs font-semibold">
								{renderLatex(spec.variableName, "vt-var")}
							</th>
							{spec.xValues.map((xVal) => {
								const cellKey = nextVtXKey(`vt-x-${xVal}`)
								return (
									<td
										key={cellKey}
										colSpan={xSpan > 1 ? xSpan : undefined}
										className="p-2 font-medium"
									>
										{renderLatex(xVal, cellKey)}
									</td>
								)
							})}
						</tr>
						<tr className="border-b border-border">
							<th className="border-r border-border bg-muted/20 px-2.5 py-2 font-mono text-xs font-semibold">
								{renderLatex(spec.derivativeLabel ?? "y'", "vt-dl")}
							</th>
							{spec.derivativeRow.map((cell, idx) => (
								<td
									key={`vt-d-${idx}`}
									colSpan={dSpan > 1 ? dSpan : undefined}
									data-vt-deriv={cell}
									className={
										cell === "||"
											? "border-x-2 border-double border-foreground/70 px-2 py-2 font-mono font-bold text-destructive"
											: "px-2 py-2 font-mono font-semibold"
									}
								>
									{cell === "||" ? "" : cell}
								</td>
							))}
						</tr>
						<tr>
							<th className="border-r border-border bg-muted/20 px-2.5 py-4 font-mono text-xs font-semibold">
								{renderLatex(spec.functionLabel ?? "y", "vt-fl")}
							</th>
							{spec.functionRow.map((cell) => {
								const cellKey = nextVtYKey(
									`vt-y-${cell.text}-${cell.trend ?? "none"}`
								)
								const arrow =
									cell.trend === "up"
										? "↗"
										: cell.trend === "down"
											? "↘"
											: cell.trend === "asymptote"
												? "‖"
												: ""
								return (
									<td
										key={cellKey}
										colSpan={fSpan > 1 ? fSpan : undefined}
										data-vt-trend={cell.trend ?? "none"}
										className="px-2 py-3 align-middle"
									>
										<div className="inline-flex items-center gap-1.5">
											<span>{renderLatex(cell.text, cellKey)}</span>
											{arrow.length > 0 && (
												<span
													aria-hidden="true"
													className="text-base font-bold text-accent-ink"
												>
													{arrow}
												</span>
											)}
										</div>
									</td>
								)
							})}
						</tr>
					</tbody>
				</table>
			</div>
			{spec.asymptotes !== undefined && spec.asymptotes.length > 0 && (
				<figcaption
					data-slot="variation-table-asymptotes"
					className="mt-1.5 text-xs text-muted-foreground"
				>
					{copy.asymptotePrefix} {spec.asymptotes.join(", ")}
				</figcaption>
			)}
		</figure>
	)
}

type ExtendedStemCopy = (typeof EXTENDED_STEM_COPY)["vi" | "en"]

type LogicTreeBranch = NonNullable<LogicTreeBlockSpec["branches"]>[number]

function LogicTreeCardHeader({
	badgeText,
	title
}: {
	readonly badgeText: string
	readonly title?: string | undefined
}) {
	return (
		<div className="mb-2 flex items-center justify-between gap-2">
			<Badge variant="outline">{badgeText}</Badge>
			{title !== undefined && (
				<span className="text-xs font-medium text-muted-foreground">
					{title}
				</span>
			)}
		</div>
	)
}

function LogicTreeTruthTableCard({
	spec,
	copy
}: {
	readonly spec: LogicTreeBlockSpec
	readonly copy: ExtendedStemCopy
}) {
	const columns = spec.columns ?? []
	const rows = spec.rows ?? []
	const nextColKey = makeKeyTracker()
	return (
		<figure
			data-stem-block="logic-tree"
			data-logic-kind={spec.treeKind}
			className="my-3 rounded border bg-card p-3"
		>
			<LogicTreeCardHeader badgeText={copy.truthTableBadge} title={spec.title} />
			<div className="overflow-x-auto">
				<table className="w-full border-collapse border border-border text-center text-xs">
					<thead>
						<tr className="border-b border-border bg-muted/30">
							{columns.map((col) => (
								<th key={nextColKey(`col-${col}`)} className="border-r border-border px-2.5 py-1.5 font-semibold">
									{col}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map((row, rIdx) => (
							<tr key={`row-${rIdx}`} className="border-b border-border">
								{row.map((val, cIdx) => (
									<td key={`cell-${rIdx}-${cIdx}`} className="border-r border-border px-2.5 py-1.5">
										{val}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</figure>
	)
}

function LogicTreeVennCard({
	spec,
	copy
}: {
	readonly spec: LogicTreeBlockSpec
	readonly copy: ExtendedStemCopy
}) {
	const sets = (spec.sets ?? []).slice(0, 3)
	return (
		<figure
			data-stem-block="logic-tree"
			data-logic-kind="venn"
			className="my-3 rounded border bg-card p-3"
		>
			<LogicTreeCardHeader badgeText={copy.vennBadge} title={spec.title} />
			<svg viewBox="0 0 320 170" className="h-44 w-full" role="img" aria-label={spec.title ?? copy.vennAriaFallback}>
				{sets.map((s, idx) => {
					const cx = sets.length === 1 ? 160 : idx === 0 ? 115 : idx === 1 ? 205 : 160
					const cy = idx === 2 ? 105 : 75
					return (
						<g key={`venn-${idx}`}>
							<circle
								cx={cx}
								cy={cy}
								r={48}
								fill="currentColor"
								fillOpacity={0.07}
								stroke="currentColor"
								strokeWidth={1.6}
							/>
							<text x={cx} y={cy - 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="currentColor">
								{s.label}
							</text>
							{s.count !== undefined && (
								<text x={cx} y={cy + 14} textAnchor="middle" fontSize={10} fill="currentColor">
									n = {s.count}
								</text>
							)}
						</g>
					)
				})}
			</svg>
		</figure>
	)
}

function groupLogicTreeBranches(branches: ReadonlyArray<LogicTreeBranch>) {
	const roots = branches.filter((b) => !b.parentId)
	const childrenByParent = new Map<string, Array<LogicTreeBranch>>()
	for (const b of branches) {
		if (b.parentId) {
			const list = childrenByParent.get(b.parentId) ?? []
			childrenByParent.set(b.parentId, [...list, b])
		}
	}
	const svgHeight = Math.max(150, branches.length * 38 + 40)
	return {
		roots,
		childrenByParent,
		svgHeight,
		rootX: 36,
		rootY: svgHeight / 2
	}
}

function LogicTreeChildBranch({
	kid,
	kIdx,
	kidCount,
	bx,
	by,
	arrowId
}: {
	readonly kid: LogicTreeBranch
	readonly kIdx: number
	readonly kidCount: number
	readonly bx: number
	readonly by: number
	readonly arrowId: string
}) {
	const ky = by + (kIdx - (kidCount - 1) / 2) * 32
	const kx = 264
	return (
		<g>
			<line
				x1={bx + 22}
				y1={by}
				x2={kx - 16}
				y2={ky}
				stroke="currentColor"
				strokeWidth={1.2}
				markerEnd={`url(#${arrowId})`}
			/>
			{kid.weight !== undefined && (
				<text x={(bx + 22 + kx - 16) / 2} y={(by + ky) / 2 - 5} textAnchor="middle" fontSize={9} fill="currentColor">
					{kid.weight}
				</text>
			)}
			<rect x={kx - 16} y={ky - 11} width={44} height={22} rx={4} fill="none" stroke="currentColor" />
			<text x={kx + 6} y={ky + 3} textAnchor="middle" fontSize={9.5} fill="currentColor">
				{kid.label}
			</text>
			{kid.leafOutcome !== undefined && (
				<text x={kx + 34} y={ky + 3} fontSize={9.5} fontWeight={600} fill="currentColor">
					→ {kid.leafOutcome}
				</text>
			)}
		</g>
	)
}

function LogicTreeBranchGroup({
	branch,
	idx,
	rootCount,
	svgHeight,
	rootX,
	rootY,
	kids,
	arrowId
}: {
	readonly branch: LogicTreeBranch
	readonly idx: number
	readonly rootCount: number
	readonly svgHeight: number
	readonly rootX: number
	readonly rootY: number
	readonly kids: ReadonlyArray<LogicTreeBranch>
	readonly arrowId: string
}) {
	const stepY = svgHeight / Math.max(1, rootCount + 1)
	const bx = 148
	const by = stepY * (idx + 1)
	return (
		<g>
			<line
				x1={rootX + 14}
				y1={rootY}
				x2={bx - 16}
				y2={by}
				stroke="currentColor"
				strokeWidth={1.3}
				markerEnd={`url(#${arrowId})`}
			/>
			{branch.weight !== undefined && (
				<text
					x={(rootX + bx) / 2 - 4}
					y={(rootY + by) / 2 - 6}
					textAnchor="middle"
					fontSize={9}
					fill="currentColor"
				>
					{branch.weight}
				</text>
			)}
			<rect x={bx - 16} y={by - 12} width={38} height={24} rx={4} fill="none" stroke="currentColor" />
			<text x={bx + 3} y={by + 3} textAnchor="middle" fontSize={10} fill="currentColor">
				{branch.label}
			</text>
			{kids.length === 0 && branch.leafOutcome !== undefined && (
				<text x={bx + 28} y={by + 3} fontSize={9.5} fontWeight={600} fill="currentColor">
					→ {branch.leafOutcome}
				</text>
			)}
			{kids.map((kid, kIdx) => (
				<LogicTreeChildBranch
					key={kid.id}
					kid={kid}
					kIdx={kIdx}
					kidCount={kids.length}
					bx={bx}
					by={by}
					arrowId={arrowId}
				/>
			))}
		</g>
	)
}

function LogicTreeProbabilityCard({
	spec,
	copy
}: {
	readonly spec: LogicTreeBlockSpec
	readonly copy: ExtendedStemCopy
}) {
	const rawSvgId = useId()
	const arrowId = toSvgSafeId("logic-arrow", rawSvgId)
	const { roots, childrenByParent, svgHeight, rootX, rootY } =
		groupLogicTreeBranches(spec.branches ?? [])

	return (
		<figure
			data-stem-block="logic-tree"
			data-logic-kind={spec.treeKind}
			className="my-3 rounded border bg-card p-3"
		>
			<LogicTreeCardHeader
				badgeText={`${copy.logicTreePrefix} (${spec.treeKind})`}
				title={spec.title}
			/>
			<svg
				viewBox={`0 0 360 ${svgHeight}`}
				className="h-44 w-full"
				role="img"
				aria-label={spec.title ?? copy.logicTreeAriaFallback}
			>
				<defs>
					<marker id={arrowId} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
						<path d="M0,0 L6,3 L0,6 Z" fill="currentColor" />
					</marker>
				</defs>
				<circle cx={rootX} cy={rootY} r={14} fill="none" stroke="currentColor" strokeWidth={1.5} />
				<text x={rootX} y={rootY + 4} textAnchor="middle" fontSize={10} fontWeight={600} fill="currentColor">
					{spec.rootLabel ?? "Ω"}
				</text>
				{roots.map((branch, idx) => (
					<LogicTreeBranchGroup
						key={branch.id}
						branch={branch}
						idx={idx}
						rootCount={roots.length}
						svgHeight={svgHeight}
						rootX={rootX}
						rootY={rootY}
						kids={childrenByParent.get(branch.id) ?? []}
						arrowId={arrowId}
					/>
				))}
			</svg>
		</figure>
	)
}

export function LogicTreeCard({
	spec,
	locale = "vi"
}: {
	readonly spec: LogicTreeBlockSpec
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = EXTENDED_STEM_COPY[locale]

	if (spec.treeKind === "truth_table" && spec.columns && spec.rows) {
		return <LogicTreeTruthTableCard spec={spec} copy={copy} />
	}

	if (spec.treeKind === "venn" && spec.sets && spec.sets.length > 0) {
		return <LogicTreeVennCard spec={spec} copy={copy} />
	}

	return <LogicTreeProbabilityCard spec={spec} copy={copy} />
}

export function DataChartCard({
	spec,
	locale = "vi"
}: {
	readonly spec: DataChartBlockSpec
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = EXTENDED_STEM_COPY[locale]
	const firstSeries = spec.series[0]?.values ?? []
	const allValues = spec.series.flatMap((s) => s.values)
	const minVal = Math.min(0, ...allValues)
	const maxVal = Math.max(0, ...allValues)
	const span = Math.max(1, maxVal - minVal)
	const cats = spec.categories
	const plotLeft = 42
	const plotRight = 340
	const plotTop = 20
	const hasNegativeValues = minVal < 0
	const plotBottom = hasNegativeValues ? 148 : 158
	const categoryLabelY = hasNegativeValues ? 176 : plotBottom + 13
	const plotW = plotRight - plotLeft
	const plotH = plotBottom - plotTop
	const zeroY = plotBottom - ((0 - minVal) / span) * plotH
	const valueToY = (v: number): number =>
		plotBottom - ((v - minVal) / span) * plotH
	const count = Math.max(1, cats.length, firstSeries.length)
	const slotW = plotW / count

	return (
		<figure
			data-stem-block="data-chart"
			data-chart-kind={spec.chartKind}
			className="my-3 rounded border bg-card p-3"
		>
			<div className="mb-2 flex items-center justify-between gap-2">
				<Badge variant="outline">{copy.dataChartPrefix} ({spec.chartKind})</Badge>
				{spec.title !== undefined && (
					<span className="text-xs font-medium text-muted-foreground">
						{spec.title}
					</span>
				)}
			</div>
			<svg viewBox="0 0 360 190" className="h-44 w-full" role="img" aria-label={spec.title ?? copy.dataChartAriaFallback}>
				<line x1={plotLeft} y1={zeroY} x2={plotRight} y2={zeroY} stroke="currentColor" strokeWidth={1.2} />
				<line x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} stroke="currentColor" strokeWidth={1.2} />
				{spec.chartKind === "line" ? (
					spec.series.map((s, sIdx) => {
						const pts = s.values
							.map((v, i) => {
								const x = plotLeft + slotW * (i + 0.5)
								const y = valueToY(v)
								return `${x.toFixed(1)},${y.toFixed(1)}`
							})
							.join(" ")
						return (
							<polyline
								key={`line-${sIdx}`}
								fill="none"
								stroke="currentColor"
								strokeWidth={2}
								points={pts}
							/>
						)
					})
				) : (
					cats.map((cat, idx) => {
						const val = firstSeries[idx] ?? 0
						const valY = valueToY(val)
						const barH = Math.abs(zeroY - valY)
						const barW = Math.min(34, slotW * 0.68)
						const x = plotLeft + slotW * (idx + 0.5) - barW / 2
						const y = Math.min(valY, zeroY)
						const labelY =
							val >= 0 ? y - 4 : Math.min(plotBottom + 12, y + barH + 10)
						return (
							<g key={`bar-${idx}`}>
								<rect
									x={x}
									y={y}
									width={barW}
									height={barH}
									fill="currentColor"
									fillOpacity={0.22}
									stroke="currentColor"
									strokeWidth={1.3}
								/>
								<text x={x + barW / 2} y={labelY} textAnchor="middle" fontSize={9.5} fill="currentColor">
									{val}
								</text>
								<text x={x + barW / 2} y={categoryLabelY} textAnchor="middle" fontSize={9} fill="currentColor">
									{cat}
								</text>
							</g>
						)
					})
				)}
			</svg>
			{(spec.xLabel !== undefined || spec.yLabel !== undefined) && (
				<figcaption className="mt-1 flex justify-between text-[11px] text-muted-foreground">
					<span>{spec.yLabel ?? ""}</span>
					<span>{spec.xLabel ?? ""}</span>
				</figcaption>
			)}
		</figure>
	)
}

export function PhysicsDiagramCard({
	spec,
	locale = "vi"
}: {
	readonly spec: PhysicsDiagramBlockSpec
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = EXTENDED_STEM_COPY[locale]
	const rawSvgId = useId()
	const forceArrowId = toSvgSafeId("phys-force", rawSvgId)
	const byId = new Map(spec.elements.map((e) => [e.id, e]))

	return (
		<figure
			data-stem-block="physics-diagram"
			data-physics-kind={spec.diagramKind}
			className="my-3 rounded border bg-card p-3"
		>
			<div className="mb-2 flex items-center justify-between gap-2">
				<Badge variant="outline">{copy.physicsPrefix} ({spec.diagramKind})</Badge>
				{spec.title !== undefined && (
					<span className="text-xs font-medium text-muted-foreground">
						{spec.title}
					</span>
				)}
			</div>
			{(spec.circuitDipoles !== undefined && spec.circuitDipoles.length > 0) ||
			(spec.circuitNodes !== undefined && spec.circuitNodes.length > 0) ? (
				<CircuitSvgCanvas
					spec={spec}
					ariaLabel={spec.title ?? copy.physicsAriaFallback}
				/>
			) : (
			<svg viewBox="0 0 340 200" className="h-44 w-full" role="img" aria-label={spec.title ?? copy.physicsAriaFallback}>
				<defs>
					<marker id={forceArrowId} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
						<path d="M0,0 L7,3.5 L0,7 Z" fill="currentColor" />
					</marker>
				</defs>
				{(() => {
					const nextConnKey = makeKeyTracker()
					return spec.connections?.map((conn) => {
						const a = byId.get(conn.from)
						const b = byId.get(conn.to)
						if (!a || !b) {
							return null
						}
						return (
							<g key={nextConnKey(`phys-conn-${conn.from}-${conn.to}`)}>
								<line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeWidth={1.5} />
								{conn.label !== undefined && (
									<text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 5} textAnchor="middle" fontSize={9.5} fill="currentColor">
										{conn.label}
									</text>
								)}
							</g>
						)
					})
				})()}
				{spec.elements.map((el) => {
					if (el.kind === "force" && (el.dx !== undefined || el.dy !== undefined)) {
						const x2 = el.x + (el.dx ?? 0)
						const y2 = el.y + (el.dy ?? 0)
						return (
							<g key={el.id} data-physics-element={el.id}>
								<line
									x1={el.x}
									y1={el.y}
									x2={x2}
									y2={y2}
									stroke="var(--color-math-command)"
									strokeWidth={2}
									markerEnd={`url(#${forceArrowId})`}
								/>
								<text x={x2 + 6} y={y2} fontSize={10.5} fontWeight={600} fill="currentColor">
									{el.label}
									{el.magnitude ? ` (${el.magnitude})` : ""}
								</text>
							</g>
						)
					}
					return (
						<g key={el.id} data-physics-element={el.id}>
							<rect x={el.x - 16} y={el.y - 12} width={32} height={24} rx={4} fill="var(--color-background)" stroke="currentColor" strokeWidth={1.5} />
							<text x={el.x} y={el.y + 4} textAnchor="middle" fontSize={10} fontWeight={600} fill="currentColor">
								{el.label}
							</text>
						</g>
					)
				})}
			</svg>
			)}
			{spec.notes !== undefined && (
				<p className="mt-1 text-xs text-muted-foreground">{spec.notes}</p>
			)}
		</figure>
	)
}

export function ChemDiagramCard({
	spec,
	locale = "vi"
}: {
	readonly spec: ChemDiagramBlockSpec
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = EXTENDED_STEM_COPY[locale]
	const rawSvgId = useId()
	const stepArrowId = toSvgSafeId("chem-step", rawSvgId)

	return (
		<figure
			data-stem-block="chem-diagram"
			data-chem-diagram-kind={spec.diagramKind}
			className="my-3 rounded border bg-card p-3"
		>
			<div className="mb-2 flex items-center justify-between gap-2">
				<Badge variant="outline">{copy.chemPrefix} ({spec.diagramKind})</Badge>
				{spec.title !== undefined && (
					<span className="text-xs font-medium text-muted-foreground">
						{spec.title}
					</span>
				)}
			</div>
			<svg viewBox="0 0 340 175" className="h-44 w-full" role="img" aria-label={spec.title ?? copy.chemAriaFallback}>
				<defs>
					<marker id={stepArrowId} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
						<path d="M0,0 L6,3 L0,6 Z" fill="currentColor" />
					</marker>
				</defs>
				{spec.diagramKind === "energy_profile" && spec.species.length >= 2 ? (
					(() => {
						const total = spec.species.length
						const pts = spec.species.map((sp, idx) => {
							const x = 45 + (250 * idx) / (total - 1)
							const yVal = sp.y ?? 50
							const y = 145 - Math.min(115, Math.max(10, yVal))
							return { x, y, sp }
						})
						const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
						return (
							<g>
								<line x1={32} y1={148} x2={315} y2={148} stroke="currentColor" strokeWidth={1.2} />
								<line x1={32} y1={16} x2={32} y2={148} stroke="currentColor" strokeWidth={1.2} />
								<path d={pathD} fill="none" stroke="var(--color-math-command)" strokeWidth={2.2} />
								{pts.map((p) => (
									<g key={p.sp.id}>
										<circle cx={p.x} cy={p.y} r={4} fill="currentColor" />
										<text x={p.x} y={p.y - 8} textAnchor="middle" fontSize={10} fontWeight={600} fill="currentColor">
											{p.sp.label}
										</text>
									</g>
								))}
							</g>
						)
					})()
				) : (
					spec.species.map((sp, idx) => {
						const slotW = 300 / Math.max(1, spec.species.length)
						const cx = 20 + slotW * (idx + 0.5)
						const cy = 85
						return (
							<g key={sp.id}>
								<rect x={cx - 42} y={cy - 18} width={84} height={36} rx={6} fill="none" stroke="currentColor" strokeWidth={1.5} />
								<text x={cx} y={cy - 2} textAnchor="middle" fontSize={10} fontWeight={600} fill="currentColor">
									{sp.label}
								</text>
								{sp.role !== undefined && (
									<text x={cx} y={cy + 11} textAnchor="middle" fontSize={9} fill="currentColor">
										{sp.role}
									</text>
								)}
								{idx < spec.species.length - 1 && (
									<line
										x1={cx + 42}
										y1={cy}
										x2={cx + slotW - 42}
										y2={cy}
										stroke="currentColor"
										strokeWidth={1.5}
										markerEnd={`url(#${stepArrowId})`}
									/>
								)}
							</g>
						)
					})
				)}
			</svg>
		</figure>
	)
}
