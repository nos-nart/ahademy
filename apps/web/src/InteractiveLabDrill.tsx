import {
	type BalanceScaleManipulative,
	type BarModelManipulative,
	type InteractiveLabBlock,
	InteractiveLabEvents,
	InteractiveLabMachine,
	type LogicTileSorterManipulative,
	matchInteractiveLab,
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
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	MachineState
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { useState } from "react"
import { useI18n } from "./i18n"

const LabContext = createMachineContext(
	({ input }: { readonly input: InteractiveLabBlock }) =>
		AtomMachine.make(InteractiveLabMachine, input)
)

function initialBarCounts(lab: InteractiveLabBlock): Record<string, number> {
	if (lab._tag !== "BarModelManipulative") {
		return {}
	}
	const counts: Record<string, number> = {}
	for (const seg of lab.segments) {
		counts[seg.segmentId] = seg.initialPartsCount
	}
	return counts
}

function initialRightPanWeight(lab: InteractiveLabBlock): number {
	return lab._tag === "BalanceScaleManipulative" ? lab.initialRightWeight : 0
}

function initialSandboxValue(lab: InteractiveLabBlock): number {
	return lab._tag === "ParameterSandboxManipulative" ? lab.initialValue : 0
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
			className="space-y-3 rounded-md border-2 border-border bg-background/80 p-3"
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
										variant="outline"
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
										variant="outline"
										data-slot="bar-segment-inc"
										aria-label={`${locale === "en" ? "Increase parts for" : "Tăng số phần của"} ${seg.label}`}
										onClick={() =>
											onChangePartCount(seg.segmentId, Math.min(8, count + 1))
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
										className="flex h-7 min-w-16 items-center justify-center rounded border-2 border-primary bg-primary/15 px-2 text-xs font-bold text-foreground"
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

function BalanceScaleEditor({
	lab,
	rightWeight,
	onChangeWeight,
	locale
}: {
	readonly lab: BalanceScaleManipulative
	readonly rightWeight: number
	readonly onChangeWeight: (nextWeight: number) => void
	readonly locale: "vi" | "en"
}) {
	const diff = rightWeight - lab.targetRightWeight
	const statusText =
		diff === 0
			? locale === "en"
				? "Scale is balanced!"
				: "Cân đã thăng bằng hoàn hảo!"
			: diff > 0
				? locale === "en"
					? "Right pan is heavier (reduce weight)"
					: "Đĩa phải đang nặng hơn (hãy bớt quả cân)"
				: locale === "en"
					? "Left pan is heavier (add weight)"
					: "Đĩa trái đang nặng hơn (hãy thêm quả cân)"

	return (
		<div
			data-slot="balance-scale-manipulative"
			className="space-y-3 rounded-md border-2 border-border bg-background/80 p-3"
		>
			<div className="grid gap-3 sm:grid-cols-2">
				<div className="rounded border-2 border-primary/40 bg-primary/10 p-3 text-xs">
					<p className="font-bold text-foreground">{lab.leftPanLabel}</p>
					<p className="mt-1 text-muted-foreground">
						{diff === 0
							? locale === "en"
								? `Equilibrium verified: ${lab.targetRightWeight} ${lab.unitLabel}`
								: `Đã đạt mức cân bằng: ${lab.targetRightWeight} ${lab.unitLabel}`
							: locale === "en"
								? "Observe the beam tilt and deduce the equilibrium weight"
								: "Quan sát độ nghiêng của cân để tự tìm mức thăng bằng"}
					</p>
				</div>
				<div className="rounded border-2 border-border bg-card p-3 text-xs">
					<p className="font-bold text-foreground">{lab.rightPanLabel}</p>
					<p
						data-slot="balance-right-weight-value"
						className="mt-1 text-sm font-extrabold text-primary"
					>
						{rightWeight} {lab.unitLabel}
					</p>
					<div className="mt-2 flex items-center gap-2">
						<Button
							type="button"
							size="xs"
							variant="outline"
							data-slot="balance-weight-dec"
							onClick={() =>
								onChangeWeight(Math.max(0, rightWeight - lab.stepWeight))
							}
						>
							-{lab.stepWeight} {lab.unitLabel}
						</Button>
						<Button
							type="button"
							size="xs"
							variant="outline"
							data-slot="balance-weight-inc"
							onClick={() => onChangeWeight(rightWeight + lab.stepWeight)}
						>
							+{lab.stepWeight} {lab.unitLabel}
						</Button>
					</div>
				</div>
			</div>
			<p
				data-slot="balance-scale-status"
				className="text-xs font-semibold text-foreground"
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
	locale
}: {
	readonly lab: ParameterSandboxManipulative
	readonly paramValue: number
	readonly onChangeParamValue: (nextValue: number) => void
	readonly locale: "vi" | "en"
}) {
	const computedOutput =
		Math.round(paramValue * lab.multiplier * 100) / 100
	const targetOutput =
		Math.round(lab.targetValue * lab.multiplier * 100) / 100

	return (
		<div
			data-slot="parameter-sandbox-manipulative"
			className="space-y-3 rounded-md border-2 border-border bg-background/80 p-3"
		>
			<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
				<span className="font-bold text-foreground">
					{lab.parameterLabel} ({lab.parameterSymbol}):{" "}
					<strong data-slot="sandbox-param-readout">
						{paramValue} {lab.parameterUnit}
					</strong>
				</span>
				<Badge variant="secondary" data-slot="sandbox-output-readout">
					{lab.outputLabel}: {computedOutput} {lab.outputUnit}
					{paramValue === lab.targetValue
						? ` (${locale === "en" ? "Target reached ✓" : "Đã khớp mục tiêu ✓"}: ${targetOutput} ${lab.outputUnit})`
						: ""}
				</Badge>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<Button
					type="button"
					size="xs"
					variant="outline"
					data-slot="sandbox-dec"
					onClick={() =>
						onChangeParamValue(
							Math.max(lab.minValue, paramValue - lab.stepValue)
						)
					}
				>
					-{lab.stepValue} {lab.parameterUnit}
				</Button>
				<input
					type="range"
					data-slot="sandbox-slider"
					aria-label={lab.parameterLabel}
					min={lab.minValue}
					max={lab.maxValue}
					step={lab.stepValue}
					value={paramValue}
					onChange={(e) => onChangeParamValue(Number(e.currentTarget.value))}
					className="h-2 flex-1 cursor-pointer accent-primary"
				/>
				<Button
					type="button"
					size="xs"
					variant="outline"
					data-slot="sandbox-inc"
					onClick={() =>
						onChangeParamValue(
							Math.min(lab.maxValue, paramValue + lab.stepValue)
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
	locale
}: {
	readonly lab: LogicTileSorterManipulative
	readonly tileBuckets: Record<string, string>
	readonly onAssignTile: (tileId: string, bucketId: string) => void
	readonly locale: "vi" | "en"
}) {
	return (
		<div
			data-slot="logic-tile-sorter-manipulative"
			className="space-y-3 rounded-md border-2 border-border bg-background/80 p-3"
		>
			<div className="space-y-2">
				{lab.tiles.map((tile) => {
					const assignedBucketId = tileBuckets[tile.tileId]
					return (
						<div
							key={tile.tileId}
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
												: "outline"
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
			<p className="text-xs text-muted-foreground">
				{locale === "en"
					? `Sorted ${Object.keys(tileBuckets).length}/${lab.tiles.length} items`
					: `Đã phân loại ${Object.keys(tileBuckets).length}/${lab.tiles.length} vật mẫu`}
			</p>
		</div>
	)
}

function InteractiveLabDrillBody({
	resetKey,
	lab
}: {
	readonly resetKey: string
	readonly lab: InteractiveLabBlock
}) {
	const { locale } = useI18n()
	const machine = LabContext.useMachine()
	const send = useAtomSet(machine.send)

	const [prevResetKey, setPrevResetKey] = useState(resetKey)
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

	if (prevResetKey !== resetKey) {
		setPrevResetKey(resetKey)
		setBarCounts(initialBarCounts(lab))
		setRightWeight(initialRightPanWeight(lab))
		setSandboxValue(initialSandboxValue(lab))
		setTileBuckets({})
	}

	const checkIsGoalReached = (): {
		readonly isGoalReached: boolean
		readonly feedbackMessage: string
	} =>
		matchInteractiveLab(lab, {
			BarModelManipulative: (barLab) => {
				const allMatched = barLab.segments.every(
					(seg) =>
						(barCounts[seg.segmentId] ?? seg.initialPartsCount) ===
						seg.targetPartsCount
				)
				return {
					isGoalReached: allMatched,
					feedbackMessage:
						locale === "en"
							? `Adjust each row so the parts match (${barLab.segments.map((s) => `${s.label}: ${s.targetPartsCount}`).join(", ")}).`
							: `Hãy chỉnh đúng số phần bằng nhau (${barLab.segments.map((s) => `${s.label}: ${s.targetPartsCount} phần`).join(", ")}).`
				}
			},
			BalanceScaleManipulative: (scaleLab) => ({
				isGoalReached: rightWeight === scaleLab.targetRightWeight,
				feedbackMessage:
					locale === "en"
						? `Adjust the right pan to reach ${scaleLab.targetRightWeight} ${scaleLab.unitLabel}.`
						: `Hãy điều chỉnh đĩa cân bên phải về đúng mức ${scaleLab.targetRightWeight} ${scaleLab.unitLabel}.`
			}),
			ParameterSandboxManipulative: (sandboxLab) => ({
				isGoalReached: sandboxValue === sandboxLab.targetValue,
				feedbackMessage:
					locale === "en"
						? `Tune ${sandboxLab.parameterSymbol} to ${sandboxLab.targetValue} ${sandboxLab.parameterUnit}.`
						: `Hãy điều chỉnh ${sandboxLab.parameterSymbol} tới mức ${sandboxLab.targetValue} ${sandboxLab.parameterUnit}.`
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

	return (
		<section
			data-slot="interactive-lab-drill"
			aria-label={
				locale === "en"
					? "Interactive STEM Discovery Lab"
					: "Phòng thí nghiệm Tương tác Trực quan"
			}
		>
			<Card size="sm" className="border-2 border-primary/50 bg-primary/5">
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
							onClick={() => {
								setBarCounts(initialBarCounts(lab))
								setRightWeight(initialRightPanWeight(lab))
								setSandboxValue(initialSandboxValue(lab))
								setTileBuckets({})
								send(InteractiveLabEvents.ResetLab())
							}}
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
							<div
								data-slot="interactive-lab-predicting"
								className="space-y-3 rounded-md border border-border bg-card p-3"
							>
								<Badge variant="secondary">
									{locale === "en"
										? "Step 1/3: Predict Before Manipulating"
										: "Bước 1/3: Dự đoán hiện tượng trước khi thao tác"}
								</Badge>
								<div className="text-xs font-semibold text-foreground">
									<StemMarkdownRenderer
										markdown={lab.prediction.questionMarkdown}
									/>
								</div>
								<div className="grid gap-2">
									{lab.prediction.options.map((optText, idx) => {
										const optionIdx = idx as 0 | 1 | 2
										return (
											<Button
												key={optText}
												type="button"
												size="xs"
												variant="outline"
												data-slot="interactive-lab-predict-option"
												className="justify-start text-left"
												onClick={() =>
													send(
														InteractiveLabEvents.SubmitPrediction({
															optionIndex: optionIdx
														})
													)
												}
											>
												{optText}
											</Button>
										)
									})}
								</div>
							</div>
						)}
					</MachineState>

					<MachineState
						machine={machine}
						path="PredictionReviewed"
						inactive={null}
					>
						{({ value }) => (
							<div
								data-slot="interactive-lab-prediction-reviewed"
								className="space-y-3 rounded-md border border-border bg-card p-3"
							>
								<Badge variant={value.isCorrect ? "default" : "secondary"}>
									{value.isCorrect
										? locale === "en"
											? "Spot-on prediction! Now test it with your own hands."
											: "Dự đoán chính xác! Giờ hãy tự tay thao tác kiểm chứng."
										: locale === "en"
											? "Interesting guess! Let's test what actually happens."
											: "Dự đoán thú vị đấy! Hãy thao tác mô hình để kiểm chứng nhé."}
								</Badge>
								<div className="text-xs text-foreground">
									<StemMarkdownRenderer
										markdown={lab.prediction.explanationMarkdown}
									/>
								</div>
								<Button
									type="button"
									size="xs"
									variant="default"
									data-slot="interactive-lab-start-manipulation-btn"
									onClick={() => send(InteractiveLabEvents.StartManipulation())}
								>
									{locale === "en"
										? "Step 2/3: Open Interactive Manipulative →"
										: "Bước 2/3: Mở Mô hình Thao tác Trực quan →"}
								</Button>
							</div>
						)}
					</MachineState>

					<MachineState machine={machine} path="Manipulating" inactive={null}>
						{({ value }) => (
							<div
								data-slot="interactive-lab-manipulating"
								className="space-y-3"
							>
								<Badge variant="secondary">
									{locale === "en"
										? "Step 2/3: Manipulate the Model to Reach the Target"
										: "Bước 2/3: Thao tác trực tiếp trên mô hình để đạt trạng thái đích"}
								</Badge>

								{matchInteractiveLab(lab, {
									BarModelManipulative: (barLab) => (
										<BarModelEditor
											lab={barLab}
											barCounts={barCounts}
											onChangePartCount={(segId, next) =>
												setBarCounts((prev) => ({ ...prev, [segId]: next }))
											}
											locale={locale}
										/>
									),
									BalanceScaleManipulative: (scaleLab) => (
										<BalanceScaleEditor
											lab={scaleLab}
											rightWeight={rightWeight}
											onChangeWeight={setRightWeight}
											locale={locale}
										/>
									),
									ParameterSandboxManipulative: (sandboxLab) => (
										<ParameterSandboxEditor
											lab={sandboxLab}
											paramValue={sandboxValue}
											onChangeParamValue={setSandboxValue}
											locale={locale}
										/>
									),
									LogicTileSorterManipulative: (sorterLab) => (
										<LogicTileSorterEditor
											lab={sorterLab}
											tileBuckets={tileBuckets}
											onAssignTile={(tileId, bucketId) =>
												setTileBuckets((prev) => ({
													...prev,
													[tileId]: bucketId
												}))
											}
											locale={locale}
										/>
									)
								})}

								{value.lastAttemptFeedback !== undefined ? (
									<p
										role="alert"
										data-slot="interactive-lab-feedback"
										className="rounded border border-border bg-muted px-3 py-2 text-xs font-semibold text-foreground"
									>
										{value.lastAttemptFeedback}
									</p>
								) : null}

								<Button
									type="button"
									size="xs"
									variant="default"
									data-slot="interactive-lab-check-goal-btn"
									onClick={() => {
										const outcome = checkIsGoalReached()
										send(
											InteractiveLabEvents.EvaluateManipulation({
												isGoalReached: outcome.isGoalReached,
												feedbackMessage: outcome.isGoalReached
													? undefined
													: outcome.feedbackMessage
											})
										)
									}}
								>
									{locale === "en"
										? "Verify Model & Unlock Rule Deduction"
										: "Kiểm tra Mô hình & Mở khóa Quy tắc Đúc kết"}
								</Button>
							</div>
						)}
					</MachineState>

					<MachineState machine={machine} path="Synthesizing" inactive={null}>
						{() => (
							<div
								data-slot="interactive-lab-deduction-card"
								className="space-y-3 rounded-md border-2 border-primary bg-primary/10 p-3.5"
							>
								<Badge variant="default">
									{locale === "en"
										? "Step 3/3: Rule Unlocked from Hands-On Discovery!"
										: "Bước 3/3: Đúc kết Quy tắc từ Thực nghiệm Trực quan!"}
								</Badge>
								<div className="text-xs text-foreground">
									<StemMarkdownRenderer
										markdown={lab.deductionTakeawayMarkdown}
									/>
								</div>
							</div>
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
			<InteractiveLabDrillBody resetKey={resetKey} lab={lab} />
		</LabContext.Provider>
	)
}
