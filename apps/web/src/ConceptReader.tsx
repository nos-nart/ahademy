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
			<h2>3. Suy luan nguoc tu ket qua ve gia thiet</h2>
			<MachineState machine={machine} path="ViewingGoal" inactive={null}>
				{() => (
					<div>
						<p>
							Muc tieu can tim:{" "}
							{rootGoal
								? `${rootGoal.targetSymbol} — ${rootGoal.promptQuestion}`
								: pack.backwardTree.goalNodeId}
						</p>
						<button
							type="button"
							onClick={() => send(BackwardStepperEvents.StartStepping())}
						>
							Bat dau suy luan nguoc
						</button>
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
						<div>
							<p>
								Dang tim cong thuc cho:{" "}
								{activeGoal
									? `${activeGoal.targetSymbol} — ${activeGoal.promptQuestion}`
									: value.activeTargetId}
							</p>
							<ul>
								{ruleNodes.map((rule) => (
									<li key={rule.nodeId}>
										<button
											type="button"
											onClick={() =>
												send(
													BackwardStepperEvents.SelectCandidateRule({
														ruleNodeId: rule.nodeId
													})
												)
											}
										>
											{rule.formulaLatex} ({rule.explanation})
										</button>
									</li>
								))}
							</ul>
						</div>
					)
				}}
			</MachineState>

			<MachineState machine={machine} path="RevealingHint" inactive={null}>
				{({ value }) => (
					<div role="alert">
						<p>{value.hintMessage}</p>
						<button
							type="button"
							onClick={() => send(BackwardStepperEvents.DismissHint())}
						>
							Thu chon lai cong thuc khac
						</button>
					</div>
				)}
			</MachineState>

			<MachineState machine={machine} path="BackwardComplete" inactive={null}>
				{() => (
					<div>
						<p>Da ket noi tat ca nhanh ve du kien de bai cho!</p>
						<button
							type="button"
							onClick={() => send(BackwardStepperEvents.FlipToForward())}
						>
							Xem cach trinh bay bai giai xuoi
						</button>
					</div>
				)}
			</MachineState>

			<MachineState
				machine={machine}
				path="ForwardCalculation"
				inactive={null}
			>
				{() => (
					<div>
						<h3>4. Trinh bay bai giai tren giay thi</h3>
						<ol>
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
		</section>
	)
}

export function ConceptReader({
	pack
}: {
	readonly pack: ConceptPack
}) {
	return (
		<article>
			<header>
				<h1>{pack.title}</h1>
			</header>

			<section aria-label="Ung dung thuc te">
				<h2>1. Hoc cai nay de lam gi?</h2>
				<h3>{pack.realWorldHook.phenomenonQuestion}</h3>
				<p>{pack.realWorldHook.explanationMarkdown}</p>
			</section>

			<section aria-label="Vi du doi thuong">
				<h2>2. Hieu don gian qua hinh anh quen thuoc</h2>
				<h3>{pack.analogyBlock.title}</h3>
				<p>{pack.analogyBlock.bodyMarkdown}</p>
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
