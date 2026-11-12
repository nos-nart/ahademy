import {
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
	MachineState
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { useI18n } from "./i18n"

const StepperContext = createMachineContext(
	({ input }: { readonly input: BackwardTree }) =>
		AtomMachine.make(BackwardStepperMachine, input)
)

export interface BackwardRuleSelectionOutcome {
	readonly ruleNodeId: BackwardNodeId
	readonly isCorrect: boolean
	readonly promptSummary: string
	readonly hintMessage: string
}

function BackwardStepperDrillBody({
	tree,
	title,
	forwardExecution,
	onSelectRuleOutcome
}: {
	readonly tree: BackwardTree
	readonly title: string
	readonly forwardExecution?: ForwardExecution | undefined
	readonly onSelectRuleOutcome?:
		| ((outcome: BackwardRuleSelectionOutcome) => void)
		| undefined
}) {
	const { locale, t } = useI18n()
	const machine = StepperContext.useMachine()
	const send = useAtomSet(machine.send)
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
				<CardContent>
					<MachineState machine={machine} path="ViewingGoal" inactive={null}>
						{() => (
							<div className="space-y-3">
								<p>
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
							return (
								<div className="space-y-3">
									<p>
										{t.stepper.findingFormulaPrefix}{" "}
										{activeGoal
											? `${activeGoal.targetSymbol} — ${activeGoal.promptQuestion}`
											: value.activeTargetId}
									</p>
									<ul className="space-y-2">
										{ruleNodes.map((rule) => (
											<li key={rule.nodeId} className="space-y-1">
												<div className="flex flex-wrap items-center gap-2">
													{rule.representationMode !== undefined ? (
														<Badge
															variant="secondary"
															data-slot="cpa-representation-badge"
														>
															{rule.representationMode === "pictorial_bar"
																? locale === "en"
																	? "Bar Model"
																	: "Sơ đồ đoạn thẳng"
																: rule.representationMode === "concrete_visual"
																	? locale === "en"
																		? "Concrete Visual"
																		: "Trực quan"
																	: locale === "en"
																		? "Symbolic Formula"
																		: "Công thức ký hiệu"}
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
													className="h-auto min-h-9 justify-start py-2 text-left whitespace-normal"
													onClick={() => {
														if (activeGoal !== undefined) {
															const isCorrect =
																rule.nodeId === activeGoal.correctRuleNodeId
															onSelectRuleOutcome?.({
																ruleNodeId: activeGoal.nodeId,
																isCorrect,
																promptSummary: `${activeGoal.targetSymbol} — ${activeGoal.promptQuestion}`,
																hintMessage:
																	rule.distractorHint ?? rule.explanation
															})
														}
														send(
															BackwardStepperEvents.SelectCandidateRule({
																ruleNodeId: rule.nodeId
															})
														)
													}}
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
						}}
					</MachineState>

					<MachineState machine={machine} path="RevealingHint" inactive={null}>
						{({ value }) => (
							<div role="alert" className="space-y-3">
								<p>{value.hintMessage}</p>
								<Button
									type="button"
									variant="secondary"
									onClick={() => send(BackwardStepperEvents.DismissHint())}
								>
									{t.stepper.retryButton}
								</Button>
							</div>
						)}
					</MachineState>

					<MachineState machine={machine} path="BackwardComplete" inactive={null}>
						{() => (
							<div className="space-y-3">
								<p>{t.stepper.completedMessage}</p>
								{forwardExecution ? (
									<Button
										type="button"
										onClick={() => send(BackwardStepperEvents.FlipToForward())}
									>
										{t.stepper.flipToForwardButton}
									</Button>
								) : null}
							</div>
						)}
					</MachineState>

					{forwardExecution ? (
						<MachineState
							machine={machine}
							path="ForwardCalculation"
							inactive={null}
						>
							{() => (
								<div className="space-y-3">
									<h3>{t.stepper.step4Title}</h3>
									<ol className="space-y-2">
										{forwardExecution.steps.map((step) => (
											<li key={step.stepNumber} className="space-y-1">
												<p>{step.description}</p>
												<div data-slot="forward-step-katex">
													<StemMarkdownRenderer
														markdown={`$$${step.latexExpression}$$`}
													/>
												</div>
											</li>
										))}
									</ol>
									<p>
										{t.stepper.finalAnswerPrefix}{" "}
										{forwardExecution.finalAnswerText}
									</p>
								</div>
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
}

export function BackwardStepperDrill({
	resetKey,
	tree,
	title,
	forwardExecution,
	onSelectRuleOutcome
}: BackwardStepperDrillProps) {
	const { t } = useI18n()
	return (
		<StepperContext.Provider key={resetKey} input={tree}>
			<BackwardStepperDrillBody
				tree={tree}
				title={title ?? t.stepper.defaultTitle}
				forwardExecution={forwardExecution}
				onSelectRuleOutcome={onSelectRuleOutcome}
			/>
		</StepperContext.Provider>
	)
}
