import {
	type BalanceScaleManipulative,
	type BarModelManipulative,
	InteractiveLabBlock,
	InteractiveLabEvents,
	InteractiveLabMachine,
	type LogicTileSorterManipulative,
	type ParameterSandboxManipulative
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	StemMarkdownRenderer,
	UiSlider
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	MachineState
} from "@typeonce/effect-machine-react"
import { useState } from "react"
import { type I18nMessages, useI18n } from "./i18n"
import { MachineAtoms } from "./shared/atom-runtime"

const LabContext = createMachineContext(
	({ input }: { readonly input: InteractiveLabBlock }) =>
		MachineAtoms.make(InteractiveLabMachine, input)
)

const FLOAT_MATCH_EPSILON = 1e-6

const isNearlyEqual = (left: number, right: number): boolean =>
	Math.abs(left - right) < FLOAT_MATCH_EPSILON

const roundStepPrecision = (value: number): number =>
	Math.round(value * 1_000_000) / 1_000_000

function initialBarCounts(lab: InteractiveLabBlock): Record<string, number> {
	return InteractiveLabBlock.match(lab, {
		BarModelManipulative: (barLab) => {
			const counts: Record<string, number> = {}
			for (const seg of barLab.segments) {
				counts[seg.segmentId] = seg.initialPartsCount
			}
			return counts
		},
		BalanceScaleManipulative: () => ({}),
		ParameterSandboxManipulative: () => ({}),
		LogicTileSorterManipulative: () => ({})
	})
}

function initialRightPanWeight(lab: InteractiveLabBlock): number {
	return InteractiveLabBlock.match(lab, {
		BalanceScaleManipulative: (scaleLab) => scaleLab.initialRightWeight,
		BarModelManipulative: () => 0,
		ParameterSandboxManipulative: () => 0,
		LogicTileSorterManipulative: () => 0
	})
}

function initialSandboxValue(lab: InteractiveLabBlock): number {
	return InteractiveLabBlock.match(lab, {
		ParameterSandboxManipulative: (sandboxLab) => sandboxLab.initialValue,
		BarModelManipulative: () => 0,
		BalanceScaleManipulative: () => 0,
		LogicTileSorterManipulative: () => 0
	})
}

function BarModelEditor({
	lab,
	barCounts,
	onChangePartCount,
	locale
}: {
	readonly lab: BarModelManipulative
	readonly barCounts: Record<string, number>
	readonly onChangePartCount: (segmentId: string, nextCount: number) => void
	readonly locale: "vi" | "en"
}) {
	const totalParts = lab.segments.reduce(
		(acc, seg) => acc + (barCounts[seg.segmentId] ?? seg.initialPartsCount),
		0
	)
	const unitValue =
		totalParts > 0 ? Math.round((lab.totalValue / totalParts) * 100) / 100 : 0

	return (
		<div
			data-slot="bar-model-manipulative"
			className="space-y-3 rounded border-2 border-border bg-background/80 p-3"
		>
			<div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
				<span>
					{lab.totalLabel}:{" "}
					<strong>
						{lab.totalValue} {lab.unitNoun}
					</strong>
				</span>
				<Badge variant="secondary" data-slot="bar-model-unit-readout">
					{locale === "en"
						? `${totalParts} equal parts • 1 part = ${unitValue} ${lab.unitNoun}`
						: `Tổng ${totalParts} phần bằng nhau • 1 phần = ${unitValue} ${lab.unitNoun}`}
				</Badge>
			</div>

			<div className="space-y-2.5">
				{lab.segments.map((seg) => {
					const count = barCounts[seg.segmentId] ?? seg.initialPartsCount
					return (
						<div
							key={seg.segmentId}
							data-slot="bar-model-row"
							className="space-y-1.5 rounded border border-border bg-card p-2.5"
						>
							<div className="flex flex-wrap items-center justify-between gap-2">
								<span className="text-xs font-bold text-foreground">
									{seg.label} ({count}{" "}
									{locale === "en" ? "parts" : "phần bằng nhau"} ={" "}
									{Math.round(count * unitValue * 100) / 100} {lab.unitNoun})
								</span>
								<div className="flex items-center gap-1.5">
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="bar-segment-dec"
										aria-label={`${locale === "en" ? "Decrease parts for" : "Giảm số phần của"} ${seg.label}`}
										onClick={() =>
											onChangePartCount(seg.segmentId, Math.max(1, count - 1))
										}
									>
										-1
									</Button>
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="bar-segment-inc"
										aria-label={`${locale === "en" ? "Increase parts for" : "Tăng số phần của"} ${seg.label}`}
										onClick={() =>
											onChangePartCount(
												seg.segmentId,
												Math.min(Math.max(12, seg.targetPartsCount + 4), count + 1)
											)
										}
									>
										+1
									</Button>
								</div>
							</div>
							<div className="flex flex-wrap gap-1.5">
								{Array.from({ length: count }, (_, idx) => (
									<div
										key={`${seg.segmentId}-part-${idx}`}
										data-slot="bar-unit-block"
										className="flex h-7 min-w-16 items-center justify-center rounded border-2 border-primary-border bg-primary/15 px-2 text-xs font-bold text-foreground"
									>
										{unitValue} {lab.unitNoun}
									</div>
								))}
							</div>
						</div>
					)
				})}
			</div>
		</div>
	)
}

function getBalanceScaleMetrics(
	lab: BalanceScaleManipulative,
	rightWeight: number,
	locale: "vi" | "en",
	labCopy: I18nMessages["lab"]
): {
	readonly isBalanced: boolean
	readonly tiltDeg: number
	readonly statusText: string
	readonly leftPanDescription: string
} {
	const diff = rightWeight - lab.targetRightWeight
	const isBalanced = isNearlyEqual(rightWeight, lab.targetRightWeight)
	const tiltDeg = isBalanced
		? 0
		: Math.max(-14, Math.min(14, (diff / Math.max(1, lab.stepWeight)) * 4))
	const statusText = isBalanced
		? locale === "en"
			? "Scale is balanced!"
			: "Cân đã thăng bằng hoàn hảo!"
		: diff > 0
			? labCopy.balanceHintTooHeavy
			: labCopy.balanceHintTooLight
	const leftPanDescription = isBalanced
		? locale === "en"
			? `Equilibrium verified: ${lab.targetRightWeight} ${lab.unitLabel}`
			: `Đã đạt mức cân bằng: ${lab.targetRightWeight} ${lab.unitLabel}`
		: locale === "en"
			? "Observe the beam tilt and deduce the equilibrium weight"
			: "Quan sát độ nghiêng của cân để tự tìm mức thăng bằng"
	return { isBalanced, tiltDeg, statusText, leftPanDescription }
}

function BalanceScaleBeamSvg({
	isBalanced,
	tiltDeg,
	targetRightWeight,
	rightWeight,
	balanceSvgAria
}: {
	readonly isBalanced: boolean
	readonly tiltDeg: number
	readonly targetRightWeight: number
	readonly rightWeight: number
	readonly balanceSvgAria: string
}) {
	const beamColor = isBalanced
		? "var(--color-success)"
		: "var(--color-foreground)"
	const rightPanFill = isBalanced
		? "var(--color-success)"
		: "var(--color-secondary)"
	const rightPanStroke = isBalanced
		? "var(--color-success-border)"
		: "var(--color-border)"
	const rightTextFill = isBalanced
		? "var(--color-success-foreground)"
		: "var(--color-foreground)"
	const pivotFill = isBalanced
		? "var(--color-success)"
		: "var(--color-primary)"

	return (
		<svg
			data-slot="balance-scale-svg"
			role="img"
			aria-label={balanceSvgAria}
			viewBox="0 0 320 132"
			className="h-32 w-full max-w-xs overflow-visible"
		>
			<rect
				x="110"
				y="112"
				width="100"
				height="10"
				rx="3"
				style={{ fill: "var(--color-border)" }}
			/>
			<polygon
				points="160,54 140,112 180,112"
				style={{
					fill: "var(--color-muted)",
					stroke: "var(--color-border)",
					strokeWidth: 2
				}}
			/>
			<g
				data-slot="balance-scale-beam"
				style={{
					transform: `rotate(${tiltDeg}deg)`,
					transformOrigin: "160px 56px",
					transition: "transform 240ms ease-out"
				}}
			>
				<line
					x1="48"
					y1="56"
					x2="272"
					y2="56"
					style={{
						stroke: beamColor,
						strokeWidth: 5,
						strokeLinecap: "round"
					}}
				/>
				<line
					x1="64"
					y1="56"
					x2="50"
					y2="92"
					style={{ stroke: "var(--color-muted-foreground)", strokeWidth: 2 }}
				/>
				<line
					x1="64"
					y1="56"
					x2="78"
					y2="92"
					style={{ stroke: "var(--color-muted-foreground)", strokeWidth: 2 }}
				/>
				<rect
					x="34"
					y="90"
					width="60"
					height="14"
					rx="4"
					style={{
						fill: "var(--color-primary)",
						stroke: "var(--color-primary-border)",
						strokeWidth: 2
					}}
				/>
				<text
					x="64"
					y="101"
					textAnchor="middle"
					style={{
						fill: "var(--color-primary-foreground)",
						fontSize: "10px",
						fontWeight: 700
					}}
				>
					{isBalanced ? `${targetRightWeight}` : "?"}
				</text>

				<line
					x1="256"
					y1="56"
					x2="242"
					y2="92"
					style={{ stroke: "var(--color-muted-foreground)", strokeWidth: 2 }}
				/>
				<line
					x1="256"
					y1="56"
					x2="270"
					y2="92"
					style={{ stroke: "var(--color-muted-foreground)", strokeWidth: 2 }}
				/>
				<rect
					x="226"
					y="90"
					width="60"
					height="14"
					rx="4"
					style={{
						fill: rightPanFill,
						stroke: rightPanStroke,
						strokeWidth: 2
					}}
				/>
				<text
					x="256"
					y="101"
					textAnchor="middle"
					style={{
						fill: rightTextFill,
						fontSize: "10px",
						fontWeight: 700
					}}
				>
					{rightWeight}
				</text>
			</g>
			<circle
				cx="160"
				cy="56"
				r="6"
				style={{
					fill: pivotFill,
					stroke: "var(--color-background)",
					strokeWidth: 2
				}}
			/>
		</svg>
	)
}

function BalanceScaleEditor({
	lab,
	rightWeight,
	onChangeWeight,
	locale,
	labCopy
}: {
	readonly lab: BalanceScaleManipulative
	readonly rightWeight: number
	readonly onChangeWeight: (nextWeight: number) => void
	readonly locale: "vi" | "en"
	readonly labCopy: I18nMessages["lab"]
}) {
	const { isBalanced, tiltDeg, statusText, leftPanDescription } =
		getBalanceScaleMetrics(lab, rightWeight, locale, labCopy)

	return (
		<div
			data-slot="balance-scale-manipulative"
			className="space-y-3 rounded border-2 border-border bg-background/80 p-3"
		>
			<div className="flex justify-center rounded border border-border bg-card px-2 py-3">
				<BalanceScaleBeamSvg
					isBalanced={isBalanced}
					tiltDeg={tiltDeg}
					targetRightWeight={lab.targetRightWeight}
					rightWeight={rightWeight}
					balanceSvgAria={labCopy.balanceSvgAria}
				/>
			</div>

			<div className="grid gap-3 sm:grid-cols-2">
				<div className="rounded border-2 border-primary-border/50 bg-primary/10 p-3 text-xs">
					<p className="font-bold text-foreground">{lab.leftPanLabel}</p>
					<p className="mt-1 text-muted-foreground">{leftPanDescription}</p>
				</div>
				<div className="rounded border-2 border-border bg-card p-3 text-xs">
					<p className="font-bold text-foreground">{lab.rightPanLabel}</p>
					<p
						data-slot="balance-right-weight-value"
						className="mt-1 text-sm font-extrabold text-primary-border tabular-nums"
					>
						{rightWeight} {lab.unitLabel}
					</p>
					<div className="mt-2 flex items-center gap-2">
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="balance-weight-dec"
							onClick={() =>
								onChangeWeight(
									roundStepPrecision(Math.max(0, rightWeight - lab.stepWeight))
								)
							}
						>
							-{lab.stepWeight} {lab.unitLabel}
						</Button>
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="balance-weight-inc"
							onClick={() =>
								onChangeWeight(roundStepPrecision(rightWeight + lab.stepWeight))
							}
						>
							+{lab.stepWeight} {lab.unitLabel}
						</Button>
					</div>
				</div>
			</div>
			<p
				data-slot="balance-scale-status"
				className={`text-xs font-semibold ${
					isBalanced ? "text-success" : "text-foreground"
				}`}
			>
				{statusText}
			</p>
		</div>
	)
}

function ParameterSandboxEditor({
	lab,
	paramValue,
	onChangeParamValue,
	locale,
	labCopy
}: {
	readonly lab: ParameterSandboxManipulative
	readonly paramValue: number
	readonly onChangeParamValue: (nextValue: number) => void
	readonly locale: "vi" | "en"
	readonly labCopy: I18nMessages["lab"]
}) {
	const computedOutput =
		Math.round(paramValue * lab.multiplier * 100) / 100
	const targetOutput =
		Math.round(lab.targetValue * lab.multiplier * 100) / 100
	const minOutput = Math.min(
		lab.minValue * lab.multiplier,
		lab.maxValue * lab.multiplier
	)
	const maxOutput = Math.max(
		lab.minValue * lab.multiplier,
		lab.maxValue * lab.multiplier
	)
	const outputRange = Math.max(0.0001, maxOutput - minOutput)
	const outputRatio = Math.max(
		0,
		Math.min(1, (computedOutput - minOutput) / outputRange)
	)
	const isMatched = isNearlyEqual(paramValue, lab.targetValue)

	return (
		<div
			data-slot="parameter-sandbox-manipulative"
			className="space-y-3 rounded border-2 border-border bg-background/80 p-3"
		>
			<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
				<span className="font-bold text-foreground">
					{lab.parameterLabel} ({lab.parameterSymbol}):{" "}
					<strong data-slot="sandbox-param-readout" className="tabular-nums">
						{paramValue} {lab.parameterUnit}
					</strong>
				</span>
				<Badge variant={isMatched ? "default" : "secondary"} data-slot="sandbox-output-readout">
					{lab.outputLabel}: {computedOutput} {lab.outputUnit}
					{isMatched
						? ` (${locale === "en" ? "Target reached ✓" : "Đã khớp mục tiêu ✓"}: ${targetOutput} ${lab.outputUnit})`
						: ""}
				</Badge>
			</div>

			<div
				data-slot="sandbox-visual-gauge"
				className="space-y-1.5 rounded border border-border bg-card p-2.5"
			>
				<div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
					<span>{labCopy.sandboxGaugeLabel}</span>
					<span className="tabular-nums">
						{computedOutput} {lab.outputUnit}
					</span>
				</div>
				<svg
					role="img"
					aria-label={`${labCopy.sandboxGaugeLabel}: ${computedOutput} ${lab.outputUnit}`}
					viewBox="0 0 240 20"
					className="h-5 w-full"
				>
					<rect
						x="0"
						y="4"
						width="240"
						height="12"
						rx="4"
						style={{ fill: "var(--color-muted)" }}
					/>
					<rect
						x="0"
						y="4"
						width={Math.max(6, Math.round(outputRatio * 240))}
						height="12"
						rx="4"
						style={{
							fill: isMatched
								? "var(--color-success)"
								: "var(--color-primary)"
						}}
					/>
				</svg>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<Button
					type="button"
					size="xs"
					variant="secondary"
					data-slot="sandbox-dec"
					onClick={() =>
						onChangeParamValue(
							roundStepPrecision(
								Math.max(lab.minValue, paramValue - lab.stepValue)
							)
						)
					}
				>
					-{lab.stepValue} {lab.parameterUnit}
				</Button>
				<div className="min-w-36 flex-1">
					<UiSlider
						dataSlot="sandbox-slider"
						aria-label={lab.parameterLabel}
						min={lab.minValue}
						max={lab.maxValue}
						step={lab.stepValue}
						value={paramValue}
						onValueChange={onChangeParamValue}
					/>
				</div>
				<Button
					type="button"
					size="xs"
					variant="secondary"
					data-slot="sandbox-inc"
					onClick={() =>
						onChangeParamValue(
							roundStepPrecision(
								Math.min(lab.maxValue, paramValue + lab.stepValue)
							)
						)
					}
				>
					+{lab.stepValue} {lab.parameterUnit}
				</Button>
			</div>
		</div>
	)
}

function LogicTileSorterEditor({
	lab,
	tileBuckets,
	onAssignTile,
	locale,
	labCopy
}: {
	readonly lab: LogicTileSorterManipulative
	readonly tileBuckets: Record<string, string>
	readonly onAssignTile: (tileId: string, bucketId: string) => void
	readonly locale: "vi" | "en"
	readonly labCopy: I18nMessages["lab"]
}) {
	return (
		<div
			data-slot="logic-tile-sorter-manipulative"
			className="space-y-3 rounded border-2 border-border bg-background/80 p-3"
		>
			<div className="space-y-2">
				{lab.tiles.map((tile) => {
					const assignedBucketId = tileBuckets[tile.tileId]
					return (
						<div
							key={tile.tileId}
							draggable
							onDragStart={(event) => {
								event.dataTransfer.setData("text/plain", tile.tileId)
							}}
							data-slot="logic-tile-row"
							className="flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-card p-2 text-xs"
						>
							<span className="font-bold text-foreground">{tile.label}</span>
							<div className="flex flex-wrap gap-1.5">
								{lab.buckets.map((bucket) => (
									<Button
										key={bucket.bucketId}
										type="button"
										size="xs"
										data-slot="logic-tile-assign-btn"
										variant={
											assignedBucketId === bucket.bucketId
												? "default"
												: "secondary"
										}
										onClick={() => onAssignTile(tile.tileId, bucket.bucketId)}
									>
										{bucket.label}
									</Button>
								))}
							</div>
						</div>
					)
				})}
			</div>

			<div className="space-y-1.5">
				<p className="text-[11px] font-semibold text-muted-foreground">
					{labCopy.sorterBucketsHeading}
				</p>
				<div
					data-slot="logic-tile-buckets-grid"
					className="grid gap-2 sm:grid-cols-2"
				>
					{lab.buckets.map((bucket) => {
						const assignedTiles = lab.tiles.filter(
							(tile) => tileBuckets[tile.tileId] === bucket.bucketId
						)
						return (
							<div
								key={bucket.bucketId}
								data-slot="logic-tile-bucket-zone"
								onDragOver={(event) => event.preventDefault()}
								onDrop={(event) => {
									event.preventDefault()
									const draggedTileId =
										event.dataTransfer.getData("text/plain")
									if (
										draggedTileId.trim().length > 0 &&
										lab.tiles.some((tile) => tile.tileId === draggedTileId)
									) {
										onAssignTile(draggedTileId, bucket.bucketId)
									}
								}}
								className="min-h-16 space-y-1.5 rounded border-2 border-dashed border-border bg-card/70 p-2.5 text-xs"
							>
								<p className="font-bold text-foreground">{bucket.label}</p>
								{assignedTiles.length > 0 ? (
									<div className="flex flex-wrap gap-1">
										{assignedTiles.map((tile) => (
											<Badge key={tile.tileId} variant="secondary">
												{tile.label}
											</Badge>
										))}
									</div>
								) : (
									<p className="text-[11px] text-muted-foreground">
										{labCopy.sorterBucketEmpty}
									</p>
								)}
							</div>
						)
					})}
				</div>
			</div>

			<p className="text-xs text-muted-foreground">
				{locale === "en"
					? `Sorted ${Object.keys(tileBuckets).length}/${lab.tiles.length} items`
					: `Đã phân loại ${Object.keys(tileBuckets).length}/${lab.tiles.length} vật mẫu`}
			</p>
		</div>
	)
}

function evaluateLabGoal({
	lab,
	barCounts,
	rightWeight,
	sandboxValue,
	tileBuckets,
	labCopy,
	locale
}: {
	readonly lab: InteractiveLabBlock
	readonly barCounts: Record<string, number>
	readonly rightWeight: number
	readonly sandboxValue: number
	readonly tileBuckets: Record<string, string>
	readonly labCopy: I18nMessages["lab"]
	readonly locale: "vi" | "en"
}): {
	readonly isGoalReached: boolean
	readonly feedbackMessage: string
} {
	return InteractiveLabBlock.match(lab, {
		BarModelManipulative: (barLab) => {
			const allMatched = barLab.segments.every(
				(seg) =>
					(barCounts[seg.segmentId] ?? seg.initialPartsCount) ===
					seg.targetPartsCount
			)
			return {
				isGoalReached: allMatched,
				feedbackMessage: labCopy.barHintUnmatched
			}
		},
		BalanceScaleManipulative: (scaleLab) => ({
			isGoalReached: isNearlyEqual(rightWeight, scaleLab.targetRightWeight),
			feedbackMessage:
				rightWeight > scaleLab.targetRightWeight
					? labCopy.balanceHintTooHeavy
					: labCopy.balanceHintTooLight
		}),
		ParameterSandboxManipulative: (sandboxLab) => ({
			isGoalReached: isNearlyEqual(sandboxValue, sandboxLab.targetValue),
			feedbackMessage:
				sandboxValue < sandboxLab.targetValue
					? labCopy.sandboxHintTooLow
					: labCopy.sandboxHintTooHigh
		}),
		LogicTileSorterManipulative: (sorterLab) => {
			const allSorted = sorterLab.tiles.every(
				(tile) => tileBuckets[tile.tileId] === tile.correctBucketId
			)
			return {
				isGoalReached: allSorted,
				feedbackMessage:
					locale === "en"
						? "Some items are not in the right category yet. Compare their defining properties!"
						: "Vẫn còn mục chưa xếp đúng nhóm phân loại. Hãy đối chiếu lại đặc điểm bản chất của từng nhóm nhé!"
			}
		}
	})
}

function PredictingStep({
	lab,
	locale,
	onSubmitPrediction
}: {
	readonly lab: InteractiveLabBlock
	readonly locale: "vi" | "en"
	readonly onSubmitPrediction: (optionIndex: 0 | 1 | 2) => void
}) {
	return (
		<div
			data-slot="interactive-lab-predicting"
			className="space-y-3 rounded border border-border bg-card p-3"
		>
			<Badge variant="secondary">
				{locale === "en"
					? "Step 1/3: Predict Before Manipulating"
					: "Bước 1/3: Dự đoán hiện tượng trước khi thao tác"}
			</Badge>
			<div className="text-xs font-semibold text-foreground">
				<StemMarkdownRenderer markdown={lab.prediction.questionMarkdown} />
			</div>
			<div className="grid gap-2">
				{lab.prediction.options.map((optText, idx) => {
					const optionIdx = idx as 0 | 1 | 2
					return (
						<Button
							key={`predict-option-${idx}-${optText}`}
							type="button"
							size="xs"
							variant="secondary"
							data-slot="interactive-lab-predict-option"
							className="justify-start text-left"
							onClick={() => onSubmitPrediction(optionIdx)}
						>
							{optText}
						</Button>
					)
				})}
			</div>
		</div>
	)
}

function PredictionReviewedStep({
	lab,
	isCorrect,
	locale,
	onStartManipulation
}: {
	readonly lab: InteractiveLabBlock
	readonly isCorrect: boolean
	readonly locale: "vi" | "en"
	readonly onStartManipulation: () => void
}) {
	return (
		<div
			data-slot="interactive-lab-prediction-reviewed"
			className="space-y-3 rounded border border-border bg-card p-3"
		>
			<Badge variant={isCorrect ? "default" : "secondary"}>
				{isCorrect
					? locale === "en"
						? "Spot-on prediction! Now test it with your own hands."
						: "Dự đoán chính xác! Giờ hãy tự tay thao tác kiểm chứng."
					: locale === "en"
						? "Interesting guess! Let's test what actually happens."
						: "Dự đoán thú vị đấy! Hãy thao tác mô hình để kiểm chứng nhé."}
			</Badge>
			<div className="text-xs text-foreground">
				<StemMarkdownRenderer markdown={lab.prediction.explanationMarkdown} />
			</div>
			<Button
				type="button"
				size="xs"
				variant="default"
				data-slot="interactive-lab-start-manipulation-btn"
				onClick={onStartManipulation}
			>
				{locale === "en"
					? "Step 2/3: Open Interactive Manipulative →"
					: "Bước 2/3: Mở Mô hình Thao tác Trực quan →"}
			</Button>
		</div>
	)
}

function ManipulatingStep({
	lab,
	barCounts,
	rightWeight,
	sandboxValue,
	tileBuckets,
	lastAttemptFeedback,
	locale,
	labCopy,
	onChangePartCount,
	onChangeWeight,
	onChangeParamValue,
	onAssignTile,
	onEvaluate
}: {
	readonly lab: InteractiveLabBlock
	readonly barCounts: Record<string, number>
	readonly rightWeight: number
	readonly sandboxValue: number
	readonly tileBuckets: Record<string, string>
	readonly lastAttemptFeedback: string | undefined
	readonly locale: "vi" | "en"
	readonly labCopy: I18nMessages["lab"]
	readonly onChangePartCount: (segmentId: string, nextCount: number) => void
	readonly onChangeWeight: (nextWeight: number) => void
	readonly onChangeParamValue: (nextValue: number) => void
	readonly onAssignTile: (tileId: string, bucketId: string) => void
	readonly onEvaluate: () => void
}) {
	return (
		<div data-slot="interactive-lab-manipulating" className="space-y-3">
			<Badge variant="secondary">
				{locale === "en"
					? "Step 2/3: Manipulate the Model to Reach the Target"
					: "Bước 2/3: Thao tác trực tiếp trên mô hình để đạt trạng thái đích"}
			</Badge>

			{InteractiveLabBlock.match(lab, {
				BarModelManipulative: (barLab) => (
					<BarModelEditor
						lab={barLab}
						barCounts={barCounts}
						onChangePartCount={onChangePartCount}
						locale={locale}
					/>
				),
				BalanceScaleManipulative: (scaleLab) => (
					<BalanceScaleEditor
						lab={scaleLab}
						rightWeight={rightWeight}
						onChangeWeight={onChangeWeight}
						locale={locale}
						labCopy={labCopy}
					/>
				),
				ParameterSandboxManipulative: (sandboxLab) => (
					<ParameterSandboxEditor
						lab={sandboxLab}
						paramValue={sandboxValue}
						onChangeParamValue={onChangeParamValue}
						locale={locale}
						labCopy={labCopy}
					/>
				),
				LogicTileSorterManipulative: (sorterLab) => (
					<LogicTileSorterEditor
						lab={sorterLab}
						tileBuckets={tileBuckets}
						onAssignTile={onAssignTile}
						locale={locale}
						labCopy={labCopy}
					/>
				)
			})}

			{lastAttemptFeedback !== undefined ? (
				<p
					role="alert"
					data-slot="interactive-lab-feedback"
					className="rounded border-2 border-warning-border bg-warning/10 px-3 py-2 text-xs font-semibold text-foreground"
				>
					{lastAttemptFeedback}
				</p>
			) : null}

			<Button
				type="button"
				size="xs"
				variant="default"
				data-slot="interactive-lab-check-goal-btn"
				onClick={onEvaluate}
			>
				{locale === "en"
					? "Verify Model & Unlock Rule Deduction"
					: "Kiểm tra Mô hình & Mở khóa Quy tắc Đúc kết"}
			</Button>
		</div>
	)
}

function SynthesizingStep({
	deductionTakeawayMarkdown,
	locale
}: {
	readonly deductionTakeawayMarkdown: string
	readonly locale: "vi" | "en"
}) {
	return (
		<div
			data-slot="interactive-lab-deduction-card"
			className="space-y-3 rounded border-2 border-success-border bg-success/10 p-3.5"
		>
			<Badge variant="default">
				{locale === "en"
					? "Step 3/3: Rule Unlocked from Hands-On Discovery!"
					: "Bước 3/3: Đúc kết Quy tắc từ Thực nghiệm Trực quan!"}
			</Badge>
			<div className="text-xs text-foreground">
				<StemMarkdownRenderer markdown={deductionTakeawayMarkdown} />
			</div>
		</div>
	)
}

function InteractiveLabDrillBody({
	lab
}: {
	readonly lab: InteractiveLabBlock
}) {
	const { locale, t } = useI18n()
	const machine = LabContext.useMachine()
	const send = useAtomSet(machine.send)

	const [barCounts, setBarCounts] = useState<Record<string, number>>(() =>
		initialBarCounts(lab)
	)
	const [rightWeight, setRightWeight] = useState<number>(() =>
		initialRightPanWeight(lab)
	)
	const [sandboxValue, setSandboxValue] = useState<number>(() =>
		initialSandboxValue(lab)
	)
	const [tileBuckets, setTileBuckets] = useState<Record<string, string>>({})

	const handleReset = () => {
		setBarCounts(initialBarCounts(lab))
		setRightWeight(initialRightPanWeight(lab))
		setSandboxValue(initialSandboxValue(lab))
		setTileBuckets({})
		send(InteractiveLabEvents.ResetLab())
	}

	const handleEvaluate = () => {
		const outcome = evaluateLabGoal({
			lab,
			barCounts,
			rightWeight,
			sandboxValue,
			tileBuckets,
			labCopy: t.lab,
			locale
		})
		send(
			InteractiveLabEvents.EvaluateManipulation({
				isGoalReached: outcome.isGoalReached,
				feedbackMessage: outcome.isGoalReached
					? undefined
					: outcome.feedbackMessage
			})
		)
	}

	return (
		<section
			data-slot="interactive-lab-drill"
			aria-label={
				locale === "en"
					? "Interactive STEM Discovery Lab"
					: "Phòng thí nghiệm Tương tác Trực quan"
			}
		>
			<Card size="sm">
				<CardHeader className="space-y-2">
					<div
						data-slot="interactive-lab-phase-bar"
						className="flex flex-wrap items-center justify-between gap-2"
					>
						<div className="flex flex-wrap items-center gap-1.5">
							<Badge variant="default">
								{locale === "en"
									? "Interactive Lab (Predict → Manipulate → Deduce)"
									: "Tương tác Chủ động (Dự đoán → Thao tác → Đúc kết)"}
							</Badge>
						</div>
						<Button
							type="button"
							size="xs"
							variant="ghost"
							data-slot="interactive-lab-reset-btn"
							onClick={handleReset}
						>
							{locale === "en" ? "Reset Lab" : "Làm lại Thí nghiệm"}
						</Button>
					</div>
					<CardTitle>{lab.title}</CardTitle>
					<CardDescription>
						<StemMarkdownRenderer markdown={lab.instructionMarkdown} />
					</CardDescription>
				</CardHeader>

				<CardContent className="space-y-4">
					<MachineState machine={machine} path="Predicting" inactive={null}>
						{() => (
							<PredictingStep
								lab={lab}
								locale={locale}
								onSubmitPrediction={(optionIndex) =>
									send(InteractiveLabEvents.SubmitPrediction({ optionIndex }))
								}
							/>
						)}
					</MachineState>

					<MachineState
						machine={machine}
						path="PredictionReviewed"
						inactive={null}
					>
						{({ value }) => (
							<PredictionReviewedStep
								lab={lab}
								isCorrect={value.isCorrect}
								locale={locale}
								onStartManipulation={() =>
									send(InteractiveLabEvents.StartManipulation())
								}
							/>
						)}
					</MachineState>

					<MachineState machine={machine} path="Manipulating" inactive={null}>
						{({ value }) => (
							<ManipulatingStep
								lab={lab}
								barCounts={barCounts}
								rightWeight={rightWeight}
								sandboxValue={sandboxValue}
								tileBuckets={tileBuckets}
								lastAttemptFeedback={value.lastAttemptFeedback}
								locale={locale}
								labCopy={t.lab}
								onChangePartCount={(segId, next) =>
									setBarCounts((prev) => ({ ...prev, [segId]: next }))
								}
								onChangeWeight={setRightWeight}
								onChangeParamValue={setSandboxValue}
								onAssignTile={(tileId, bucketId) =>
									setTileBuckets((prev) => ({
										...prev,
										[tileId]: bucketId
									}))
								}
								onEvaluate={handleEvaluate}
							/>
						)}
					</MachineState>

					<MachineState machine={machine} path="Synthesizing" inactive={null}>
						{() => (
							<SynthesizingStep
								deductionTakeawayMarkdown={lab.deductionTakeawayMarkdown}
								locale={locale}
							/>
						)}
					</MachineState>
				</CardContent>
			</Card>
		</section>
	)
}

export interface InteractiveLabDrillProps {
	readonly resetKey: string
	readonly lab: InteractiveLabBlock
}

export function InteractiveLabDrill({
	resetKey,
	lab
}: InteractiveLabDrillProps) {
	return (
		<LabContext.Provider key={resetKey} input={lab}>
			<InteractiveLabDrillBody lab={lab} />
		</LabContext.Provider>
	)
}
