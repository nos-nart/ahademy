import {
	BackwardStepperEvents,
	BackwardStepperMachine,
	type BackwardTree,
	type FormulaOrRuleNode,
	type ForwardExecution,
	type GoalNode
} from "@ahademy/domain"
import {
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	MachineState
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"

const StepperContext = createMachineContext(
	({ input }: { readonly input: BackwardTree }) =>
		AtomMachine.make(BackwardStepperMachine, input)
)

function BackwardStepperDrillBody({
	tree,
	title,
	forwardExecution
}: {
	readonly tree: BackwardTree
	readonly title: string
	readonly forwardExecution?: ForwardExecution | undefined
}) {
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
		<section aria-label="Suy luan nguoc">
			<Card>
				<CardHeader>
					<CardTitle>{title}</CardTitle>
				</CardHeader>
				<CardContent>
					<MachineState machine={machine} path="ViewingGoal" inactive={null}>
						{() => (
							<div className="space-y-3">
								<p>
									Muc tieu can tim:{" "}
									{rootGoal
										? `${rootGoal.targetSymbol} — ${rootGoal.promptQuestion}`
										: tree.goalNodeId}
								</p>
								<Button
									type="button"
									onClick={() => send(BackwardStepperEvents.StartStepping())}
								>
									Bat dau suy luan nguoc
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
										Dang tim cong thuc cho:{" "}
										{activeGoal
											? `${activeGoal.targetSymbol} — ${activeGoal.promptQuestion}`
											: value.activeTargetId}
									</p>
									<ul className="space-y-2">
										{ruleNodes.map((rule) => (
											<li key={rule.nodeId}>
												<Button
													type="button"
													variant="outline"
													onClick={() =>
														send(
															BackwardStepperEvents.SelectCandidateRule({
																ruleNodeId: rule.nodeId
															})
														)
													}
												>
													{rule.formulaLatex} ({rule.explanation})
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
									Thu chon lai cong thuc khac
								</Button>
							</div>
						)}
					</MachineState>

					<MachineState machine={machine} path="BackwardComplete" inactive={null}>
						{() => (
							<div className="space-y-3">
								<p>Da ket noi tat ca nhanh ve du kien de bai cho!</p>
								{forwardExecution ? (
									<Button
										type="button"
										onClick={() => send(BackwardStepperEvents.FlipToForward())}
									>
										Xem cach trinh bay bai giai xuoi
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
									<h3>4. Trinh bay bai giai tren giay thi</h3>
									<ol className="space-y-2">
										{forwardExecution.steps.map((step) => (
											<li key={step.stepNumber}>
												<p>{step.description}</p>
												<code>{step.latexExpression}</code>
											</li>
										))}
									</ol>
									<p>Dap so: {forwardExecution.finalAnswerText}</p>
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
}

export function BackwardStepperDrill({
	resetKey,
	tree,
	title = "3. Suy luan nguoc tu ket qua ve gia thiet",
	forwardExecution
}: BackwardStepperDrillProps) {
	return (
		<StepperContext.Provider key={resetKey} input={tree}>
			<BackwardStepperDrillBody
				tree={tree}
				title={title}
				forwardExecution={forwardExecution}
			/>
		</StepperContext.Provider>
	)
}
