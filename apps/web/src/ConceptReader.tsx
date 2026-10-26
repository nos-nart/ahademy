import { useAtomSet } from "@effect/atom-react"
import {
	BackwardStepperEvents,
	BackwardStepperMachine,
	type BackwardTree,
	type ConceptPack,
	type FormulaOrRuleNode,
	type GoalNode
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
import {
	createMachineContext,
	MachineState
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"

const StepperContext = createMachineContext(
	({ input }: { readonly input: BackwardTree }) =>
		AtomMachine.make(BackwardStepperMachine, input)
)

function BackwardStepperInteractive({
	pack
}: {
	readonly pack: ConceptPack
}) {
	const machine = StepperContext.useMachine()
	const send = useAtomSet(machine.send)
	const ruleNodes = pack.backwardTree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)
	const goalNodesById = new Map(
		pack.backwardTree.nodes
			.filter((node): node is GoalNode => node._tag === "GoalNode")
			.map((node) => [node.nodeId, node])
	)
	const rootGoal = goalNodesById.get(pack.backwardTree.goalNodeId)

	return (
		<section aria-label="Suy luan nguoc">
			<Card>
				<CardHeader>
					<CardTitle>3. Suy luan nguoc tu ket qua ve gia thiet</CardTitle>
				</CardHeader>
				<CardContent>
					<MachineState machine={machine} path="ViewingGoal" inactive={null}>
						{() => (
							<div className="space-y-3">
								<p>
									Muc tieu can tim:{" "}
									{rootGoal
										? `${rootGoal.targetSymbol} — ${rootGoal.promptQuestion}`
										: pack.backwardTree.goalNodeId}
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
								<Button
									type="button"
									onClick={() => send(BackwardStepperEvents.FlipToForward())}
								>
									Xem cach trinh bay bai giai xuoi
								</Button>
							</div>
						)}
					</MachineState>

					<MachineState
						machine={machine}
						path="ForwardCalculation"
						inactive={null}
					>
						{() => (
							<div className="space-y-3">
								<h3>4. Trinh bay bai giai tren giay thi</h3>
								<ol className="space-y-2">
									{pack.forwardExecution.steps.map((step) => (
										<li key={step.stepNumber}>
											<p>{step.description}</p>
											<code>{step.latexExpression}</code>
										</li>
									))}
								</ol>
								<p>Dap so: {pack.forwardExecution.finalAnswerText}</p>
							</div>
						)}
					</MachineState>
				</CardContent>
			</Card>
		</section>
	)
}

export function ConceptReader({
	pack
}: {
	readonly pack: ConceptPack
}) {
	return (
		<article className="space-y-6">
			<header className="space-y-2">
				<div className="flex items-center gap-2">
					<Badge variant="secondary">{pack.gradeOrTrack}</Badge>
					<Badge variant="outline">{pack.subject}</Badge>
				</div>
				<h1>{pack.title}</h1>
			</header>

			<section aria-label="Ung dung thuc te">
				<Card>
					<CardHeader>
						<CardTitle>1. Hoc cai nay de lam gi?</CardTitle>
						<CardDescription>
							{pack.realWorldHook.phenomenonQuestion}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<StemMarkdownRenderer
							markdown={pack.realWorldHook.explanationMarkdown}
						/>
					</CardContent>
				</Card>
			</section>

			<section aria-label="Vi du doi thuong">
				<Card>
					<CardHeader>
						<CardTitle>2. Hieu don gian qua hinh anh quen thuoc</CardTitle>
						<CardDescription>{pack.analogyBlock.title}</CardDescription>
					</CardHeader>
					<CardContent>
						<StemMarkdownRenderer markdown={pack.analogyBlock.bodyMarkdown} />
					</CardContent>
				</Card>
			</section>

			<StepperContext.Provider
				key={`${pack.conceptId}:${pack.version}`}
				input={pack.backwardTree}
			>
				<BackwardStepperInteractive pack={pack} />
			</StepperContext.Provider>
		</article>
	)
}
