import {
	BackwardNode,
	type BackwardNodeId,
	BackwardStepperEvents,
	BackwardStepperMachine,
	type BackwardTree,
	type FormulaOrRuleNode,
	type ForwardExecution,
	type GoalNode
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	MachineState,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AsyncResult } from "effect/reactivity"
import { ArrowDown, RotateCcw, Sparkles } from "lucide-react"
import { type I18nMessages, useI18n } from "./i18n"
import { useAhademyAtomRegistry } from "./shared/atom-registry"
import { MachineAtoms } from "./shared/atom-runtime"

const StepperContext = createMachineContext(
	({ input }: { readonly input: BackwardTree }) =>
		MachineAtoms.make(BackwardStepperMachine, input)
)

export interface BackwardRuleSelectionOutcome {
	readonly ruleNodeId: BackwardNodeId
	readonly isCorrect: boolean
	readonly isTreeComplete: boolean
	readonly promptSummary: string
	readonly hintMessage: string
}

function BackwardTreeNodeBranch({
	nodeId,
	nodesById,
	resolvedIds,
	activeTargetId,
	visited,
	stepperCopy
}: {
	readonly nodeId: BackwardNodeId
	readonly nodesById: ReadonlyMap<BackwardNodeId, BackwardNode>
	readonly resolvedIds: ReadonlySet<BackwardNodeId>
	readonly activeTargetId: BackwardNodeId | undefined
	readonly visited: ReadonlySet<BackwardNodeId>
	readonly stepperCopy: I18nMessages["stepper"]
}) {
	if (visited.has(nodeId)) {
		return null
	}
	const node = nodesById.get(nodeId)
	if (node === undefined) {
		return null
	}
	const nextVisited = new Set(visited)
	nextVisited.add(nodeId)

	return BackwardNode.match(node, {
		GivenFactNode: (givenNode) => {
			const isResolved = resolvedIds.has(givenNode.nodeId)
			const factValue = givenNode.valueOrExpression ?? givenNode.valueText
			return (
				<div
					data-slot="backward-tree-given-node"
					className={`rounded border-2 px-3 py-2 text-xs ${
						isResolved
							? "border-success-border bg-success/10 text-foreground"
							: "border-border bg-card text-foreground"
					}`}
				>
					<div className="flex flex-wrap items-center gap-1.5">
						<Badge variant={isResolved ? "default" : "secondary"}>
							{stepperCopy.badgeGiven}
						</Badge>
						<span className="font-semibold">{givenNode.factLabel}</span>
					</div>
					{factValue !== undefined && factValue.trim().length > 0 ? (
						<div className="mt-1 text-muted-foreground">
							<StemMarkdownRenderer markdown={factValue} />
						</div>
					) : null}
				</div>
			)
		},
		FormulaOrRuleNode: (ruleNode) => (
			<div className="space-y-2">
				<div
					data-slot="backward-tree-formula-node"
					className="rounded border-2 border-primary-border bg-primary/10 px-3 py-2 text-xs text-foreground"
				>
					<div className="mb-1 flex flex-wrap items-center gap-1.5">
						<Badge variant="default">{stepperCopy.badgeFormula}</Badge>
					</div>
					<StemMarkdownRenderer
						markdown={`$${ruleNode.formulaLatex}$ — ${ruleNode.explanation}`}
					/>
				</div>
				{ruleNode.requiredNodeIds.length > 0 ? (
					<div className="space-y-2 pl-3">
						<div
							aria-hidden="true"
							className="flex items-center gap-1 text-muted-foreground"
						>
							<ArrowDown className="size-3.5" />
						</div>
						<div className="grid gap-2 sm:grid-cols-2">
							{ruleNode.requiredNodeIds.map((reqId) => (
								<BackwardTreeNodeBranch
									key={reqId}
									nodeId={reqId}
									nodesById={nodesById}
									resolvedIds={resolvedIds}
									activeTargetId={activeTargetId}
									visited={nextVisited}
									stepperCopy={stepperCopy}
								/>
							))}
						</div>
					</div>
				) : null}
			</div>
		),
		GoalNode: (goalNode) => {
			const isResolved = resolvedIds.has(goalNode.nodeId)
			const isActive = activeTargetId === goalNode.nodeId
			const connectedRule = isResolved
				? nodesById.get(goalNode.correctRuleNodeId)
				: undefined

			return (
				<div className="space-y-2">
					<div
						data-slot="backward-tree-goal-node"
						data-status={
							isActive ? "active" : isResolved ? "resolved" : "pending"
						}
						className={`rounded border-2 px-3 py-2 text-xs ${
							isActive
								? "border-primary-border bg-primary/15 text-foreground elevate"
								: isResolved
									? "border-success-border bg-success/10 text-foreground"
									: "border-dashed border-border bg-card text-foreground"
						}`}
					>
						<div className="flex flex-wrap items-center gap-1.5">
							<Badge variant={isActive ? "default" : "secondary"}>
								{isActive
									? stepperCopy.badgeActive
									: isResolved
										? stepperCopy.badgeResolved
										: stepperCopy.badgeGoal}
							</Badge>
							<span className="font-bold">{goalNode.targetSymbol}</span>
						</div>
						<p className="mt-1 text-muted-foreground">
							{goalNode.promptQuestion}
						</p>
					</div>

					{connectedRule !== undefined ? (
						<div className="space-y-2 pl-3 transition-[transform,opacity] duration-200 ease-[var(--ease-out)] starting:-translate-y-1.5 starting:scale-[0.98] starting:opacity-0 motion-reduce:starting:translate-y-0 motion-reduce:starting:scale-100">
							<div
								aria-hidden="true"
								className="flex items-center gap-1 text-accent-ink"
							>
								<ArrowDown className="size-3.5" />
							</div>
							<BackwardTreeNodeBranch
								nodeId={connectedRule.nodeId}
								nodesById={nodesById}
								resolvedIds={resolvedIds}
								activeTargetId={activeTargetId}
								visited={nextVisited}
								stepperCopy={stepperCopy}
							/>
						</div>
					) : null}
				</div>
			)
		}
	})
}

function formatRepresentationModeLabel(
	mode: NonNullable<FormulaOrRuleNode["representationMode"]>,
	locale: "vi" | "en"
): string {
	if (mode === "pictorial_bar") {
		return locale === "en" ? "Bar Model" : "Sơ đồ đoạn thẳng"
	}
	if (mode === "concrete_visual") {
		return locale === "en" ? "Concrete Visual" : "Trực quan"
	}
	return locale === "en" ? "Symbolic Formula" : "Công thức ký hiệu"
}

function SelectingPrerequisiteStep({
	ruleNodes,
	activeGoal,
	activeTargetId,
	locale,
	stepperCopy,
	onAskAiAboutStep,
	onSelectCandidateRule
}: {
	readonly ruleNodes: ReadonlyArray<FormulaOrRuleNode>
	readonly activeGoal: GoalNode | undefined
	readonly activeTargetId: BackwardNodeId
	readonly locale: "vi" | "en"
	readonly stepperCopy: I18nMessages["stepper"]
	readonly onAskAiAboutStep?: ((summary: string) => void) | undefined
	readonly onSelectCandidateRule: (rule: FormulaOrRuleNode) => void
}) {
	return (
		<div className="space-y-3">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-sm font-medium text-foreground">
					{stepperCopy.findingFormulaPrefix}{" "}
					{activeGoal
						? `${activeGoal.targetSymbol} — ${activeGoal.promptQuestion}`
						: activeTargetId}
				</p>
				{onAskAiAboutStep !== undefined && activeGoal !== undefined ? (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="backward-ask-ai-step-btn"
						onClick={() =>
							onAskAiAboutStep(
								`${activeGoal.targetSymbol}: ${activeGoal.promptQuestion}`
							)
						}
					>
						<Sparkles className="size-3.5" aria-hidden="true" />
						{stepperCopy.askAiButton}
					</Button>
				) : null}
			</div>
			<ul className="space-y-2">
				{ruleNodes.map((rule) => (
					<li key={rule.nodeId} className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							{rule.representationMode !== undefined ? (
								<Badge variant="secondary" data-slot="cpa-representation-badge">
									{formatRepresentationModeLabel(rule.representationMode, locale)}
								</Badge>
							) : null}
							{rule.visualCueText !== undefined ? (
								<span
									data-slot="cpa-visual-cue"
									className="text-xs font-medium text-muted-foreground"
								>
									{rule.visualCueText}
								</span>
							) : null}
						</div>
						<Button
							type="button"
							variant="secondary"
							data-slot="backward-candidate-rule-btn"
							className="h-auto min-h-9 w-full justify-start py-2 text-left whitespace-normal"
							onClick={() => onSelectCandidateRule(rule)}
						>
							<StemMarkdownRenderer
								markdown={`$${rule.formulaLatex}$ — ${rule.explanation}`}
							/>
						</Button>
					</li>
				))}
			</ul>
		</div>
	)
}

function RevealingHintStep({
	activeGoal,
	hintMessage,
	stepperCopy,
	onDismissHint,
	onAskAiAboutStep
}: {
	readonly activeGoal: GoalNode | undefined
	readonly hintMessage: string
	readonly stepperCopy: I18nMessages["stepper"]
	readonly onDismissHint: () => void
	readonly onAskAiAboutStep?: ((summary: string) => void) | undefined
}) {
	return (
		<div
			role="alert"
			data-slot="backward-hint-panel"
			className="space-y-3 rounded border-2 border-warning-border bg-warning/10 p-3 text-sm"
		>
			{activeGoal !== undefined ? (
				<p className="text-xs font-semibold text-muted-foreground">
					{stepperCopy.findingFormulaPrefix}{" "}
					{`${activeGoal.targetSymbol} — ${activeGoal.promptQuestion}`}
				</p>
			) : null}
			<p className="text-xs font-bold uppercase tracking-wide text-warning">
				{stepperCopy.hintHeading}
			</p>
			<div className="text-foreground">
				<StemMarkdownRenderer markdown={hintMessage} />
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<Button type="button" variant="secondary" onClick={onDismissHint}>
					{stepperCopy.retryButton}
				</Button>
				{onAskAiAboutStep !== undefined && activeGoal !== undefined ? (
					<Button
						type="button"
						variant="secondary"
						data-slot="backward-hint-ask-ai-btn"
						onClick={() =>
							onAskAiAboutStep(
								`${activeGoal.targetSymbol}: ${activeGoal.promptQuestion}\n${hintMessage}`
							)
						}
					>
						<Sparkles className="size-3.5" aria-hidden="true" />
						{stepperCopy.askAiButton}
					</Button>
				) : null}
			</div>
		</div>
	)
}

function BackwardCompleteStep({
	hasForwardExecution,
	stepperCopy,
	onFlipToForward,
	onResetTree
}: {
	readonly hasForwardExecution: boolean
	readonly stepperCopy: I18nMessages["stepper"]
	readonly onFlipToForward: () => void
	readonly onResetTree: () => void
}) {
	return (
		<div className="space-y-3 rounded border border-success-border bg-success/10 p-3.5 transition-[transform,opacity] duration-[240ms] ease-[var(--ease-out)] starting:translate-y-1 starting:scale-[0.97] starting:opacity-0 motion-reduce:starting:translate-y-0 motion-reduce:starting:scale-100">
			<p className="text-sm font-semibold text-foreground">
				{stepperCopy.completedMessage}
			</p>
			<div className="flex flex-wrap items-center gap-2">
				{hasForwardExecution ? (
					<Button type="button" onClick={onFlipToForward}>
						{stepperCopy.flipToForwardButton}
					</Button>
				) : null}
				<Button
					type="button"
					variant="secondary"
					data-slot="backward-replay-btn"
					onClick={onResetTree}
				>
					<RotateCcw className="size-3.5" aria-hidden="true" />
					{stepperCopy.replayButton}
				</Button>
			</div>
		</div>
	)
}

function ForwardCalculationStep({
	forwardExecution,
	stepperCopy,
	onResetTree
}: {
	readonly forwardExecution: ForwardExecution
	readonly stepperCopy: I18nMessages["stepper"]
	readonly onResetTree: () => void
}) {
	return (
		<div className="space-y-3">
			<h3 className="text-sm font-bold text-foreground">
				{stepperCopy.step4Title}
			</h3>
			<ol className="space-y-2">
				{forwardExecution.steps.map((step) => (
					<li
						key={step.stepNumber}
						className="space-y-1 rounded border border-border bg-muted/15 p-2.5 text-sm"
					>
						<p className="font-medium text-foreground">{step.description}</p>
						<div data-slot="forward-step-katex">
							<StemMarkdownRenderer markdown={`$$${step.latexExpression}$$`} />
						</div>
					</li>
				))}
			</ol>
			<p className="text-sm font-bold text-foreground">
				{stepperCopy.finalAnswerPrefix} {forwardExecution.finalAnswerText}
			</p>
			<Button
				type="button"
				variant="secondary"
				size="xs"
				data-slot="backward-replay-btn"
				onClick={onResetTree}
			>
				<RotateCcw className="size-3.5" aria-hidden="true" />
				{stepperCopy.replayButton}
			</Button>
		</div>
	)
}

function BackwardStepperDrillBody({
	tree,
	title,
	forwardExecution,
	onSelectRuleOutcome,
	onAskAiAboutStep
}: {
	readonly tree: BackwardTree
	readonly title: string
	readonly forwardExecution?: ForwardExecution | undefined
	readonly onSelectRuleOutcome?:
		| ((outcome: BackwardRuleSelectionOutcome) => void)
		| undefined
	readonly onAskAiAboutStep?: ((summary: string) => void) | undefined
}) {
	const { locale, t } = useI18n()
	const registry = useAhademyAtomRegistry()
	const machine = StepperContext.useMachine()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined
	const activeState = AsyncResult.isSuccess(machineResult)
		? machineResult.value.state
		: undefined
	const activeTargetId: BackwardNodeId | undefined =
		activeState !== undefined &&
		(activeState.path === "SelectingPrerequisite" ||
			activeState.path === "RevealingHint")
			? activeState.value.activeTargetId
			: undefined

	const nodesById = new Map<BackwardNodeId, BackwardNode>(
		tree.nodes.map((node) => [node.nodeId, node])
	)
	const resolvedIds = new Set<BackwardNodeId>(
		rootSnapshot?.resolvedNodeIds ?? []
	)
	const ruleNodes = tree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)
	const goalNodesById = new Map(
		tree.nodes
			.filter((node): node is GoalNode => node._tag === "GoalNode")
			.map((node) => [node.nodeId, node])
	)
	const rootGoal = goalNodesById.get(tree.goalNodeId)

	return (
		<section aria-label={t.stepper.sectionAria}>
			<Card>
				<CardHeader>
					<CardTitle>{title}</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div
						data-slot="backward-visual-tree"
						className="space-y-2 rounded border border-border bg-muted/20 p-3"
					>
						<p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
							{t.stepper.treeHeading}
						</p>
						<BackwardTreeNodeBranch
							nodeId={tree.goalNodeId}
							nodesById={nodesById}
							resolvedIds={resolvedIds}
							activeTargetId={activeTargetId}
							visited={new Set()}
							stepperCopy={t.stepper}
						/>
					</div>

					<MachineState machine={machine} path="ViewingGoal" inactive={null}>
						{() => (
							<div className="space-y-3">
								<p className="text-sm text-foreground">
									{t.stepper.goalPrefix}{" "}
									{rootGoal
										? `${rootGoal.targetSymbol} — ${rootGoal.promptQuestion}`
										: tree.goalNodeId}
								</p>
								<Button
									type="button"
									onClick={() => send(BackwardStepperEvents.StartStepping())}
								>
									{t.stepper.startButton}
								</Button>
							</div>
						)}
					</MachineState>

					<MachineState
						machine={machine}
						path="SelectingPrerequisite"
						inactive={null}
					>
						{({ value }) => {
							const activeGoal = goalNodesById.get(value.activeTargetId)
							const activeCandidateIds =
								activeGoal !== undefined
									? new Set<BackwardNodeId>([
											activeGoal.correctRuleNodeId,
											...activeGoal.distractorRuleNodeIds
										])
									: undefined
							const filteredRules =
								activeCandidateIds !== undefined
									? ruleNodes.filter((rule) =>
											activeCandidateIds.has(rule.nodeId)
										)
									: ruleNodes
							const visibleRuleNodes =
								filteredRules.length > 0 ? filteredRules : ruleNodes
							return (
								<SelectingPrerequisiteStep
									ruleNodes={visibleRuleNodes}
									activeGoal={activeGoal}
									activeTargetId={value.activeTargetId}
									locale={locale}
									stepperCopy={t.stepper}
									onAskAiAboutStep={onAskAiAboutStep}
									onSelectCandidateRule={(rule) => {
										send(
											BackwardStepperEvents.SelectCandidateRule({
												ruleNodeId: rule.nodeId,
												locale
											})
										)
										if (
											activeGoal !== undefined &&
											onSelectRuleOutcome !== undefined
										) {
											const postResult = registry.get(machine.result)
											if (AsyncResult.isSuccess(postResult)) {
												const nextState = postResult.value.state
												if (nextState.path === "RevealingHint") {
													onSelectRuleOutcome({
														ruleNodeId: rule.nodeId,
														isCorrect: false,
														isTreeComplete: false,
														promptSummary: `${activeGoal.targetSymbol} — ${activeGoal.promptQuestion}`,
														hintMessage: nextState.value.hintMessage
													})
												} else if (
													nextState.path === "SelectingPrerequisite" ||
													nextState.path === "BackwardComplete"
												) {
													onSelectRuleOutcome({
														ruleNodeId: rule.nodeId,
														isCorrect: true,
														isTreeComplete:
															nextState.path === "BackwardComplete",
														promptSummary: `${activeGoal.targetSymbol} — ${activeGoal.promptQuestion}`,
														hintMessage: rule.distractorHint ?? rule.explanation
													})
												}
											}
										}
									}}
								/>
							)
						}}
					</MachineState>

					<MachineState machine={machine} path="RevealingHint" inactive={null}>
						{({ value }) => (
							<RevealingHintStep
								activeGoal={goalNodesById.get(value.activeTargetId)}
								hintMessage={value.hintMessage}
								stepperCopy={t.stepper}
								onDismissHint={() => send(BackwardStepperEvents.DismissHint())}
								onAskAiAboutStep={onAskAiAboutStep}
							/>
						)}
					</MachineState>

					<MachineState machine={machine} path="BackwardComplete" inactive={null}>
						{() => (
							<BackwardCompleteStep
								hasForwardExecution={forwardExecution !== undefined}
								stepperCopy={t.stepper}
								onFlipToForward={() =>
									send(BackwardStepperEvents.FlipToForward())
								}
								onResetTree={() => send(BackwardStepperEvents.ResetTree())}
							/>
						)}
					</MachineState>

					{forwardExecution ? (
						<MachineState
							machine={machine}
							path="ForwardCalculation"
							inactive={null}
						>
							{() => (
								<ForwardCalculationStep
									forwardExecution={forwardExecution}
									stepperCopy={t.stepper}
									onResetTree={() => send(BackwardStepperEvents.ResetTree())}
								/>
							)}
						</MachineState>
					) : null}
				</CardContent>
			</Card>
		</section>
	)
}

export interface BackwardStepperDrillProps {
	readonly resetKey: string
	readonly tree: BackwardTree
	readonly title?: string | undefined
	readonly forwardExecution?: ForwardExecution | undefined
	readonly onSelectRuleOutcome?:
		| ((outcome: BackwardRuleSelectionOutcome) => void)
		| undefined
	readonly onAskAiAboutStep?: ((summary: string) => void) | undefined
}

export function BackwardStepperDrill({
	resetKey,
	tree,
	title,
	forwardExecution,
	onSelectRuleOutcome,
	onAskAiAboutStep
}: BackwardStepperDrillProps) {
	const { t } = useI18n()
	return (
		<StepperContext.Provider key={resetKey} input={tree}>
			<BackwardStepperDrillBody
				tree={tree}
				title={title ?? t.stepper.defaultTitle}
				forwardExecution={forwardExecution}
				onSelectRuleOutcome={onSelectRuleOutcome}
				onAskAiAboutStep={onAskAiAboutStep}
			/>
		</StepperContext.Provider>
	)
}
