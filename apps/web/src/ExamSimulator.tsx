import {
	BackwardStepperEvents,
	BackwardStepperMachine,
	type BackwardTree,
	ExamSimulatorEvents,
	ExamSimulatorMachine,
	type FormulaOrRuleNode,
	type MockExam
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	Input,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	MachineState
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"

const ExamMachineContext = createMachineContext(
	({ input }: { readonly input: MockExam }) =>
		AtomMachine.make(ExamSimulatorMachine, input)
)

const ReviewStepperContext = createMachineContext(
	({ input }: { readonly input: BackwardTree }) =>
		AtomMachine.make(BackwardStepperMachine, input)
)

function MissedQuestionBackwardReview({
	tree
}: {
	readonly tree: BackwardTree
}) {
	const machine = ReviewStepperContext.useMachine()
	const send = useAtomSet(machine.send)
	const ruleNodes = tree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)

	return (
		<Card size="sm">
			<CardHeader>
				<CardTitle>On tap suy luan nguoc cho cau sai</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				<MachineState machine={machine} path="ViewingGoal" inactive={null}>
					{() => (
						<div className="space-y-2">
							<p>Muc tieu can tim: {tree.goalNodeId}</p>
							<Button
								type="button"
								size="sm"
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
					{({ value }) => (
						<div className="space-y-2">
							<p>Chon cong thuc cho: {value.activeTargetId}</p>
							<div className="flex flex-wrap gap-2">
								{ruleNodes.map((rule) => (
									<Button
										key={rule.nodeId}
										type="button"
										variant="secondary"
										size="sm"
										onClick={() =>
											send(
												BackwardStepperEvents.SelectCandidateRule({
													ruleNodeId: rule.nodeId
												})
											)
										}
									>
										{rule.formulaLatex}
									</Button>
								))}
							</div>
						</div>
					)}
				</MachineState>
				<MachineState machine={machine} path="RevealingHint" inactive={null}>
					{({ value }) => (
						<div role="alert" className="space-y-2">
							<p>{value.hintMessage}</p>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => send(BackwardStepperEvents.DismissHint())}
							>
								Chon lai cong thuc
							</Button>
						</div>
					)}
				</MachineState>
				<MachineState machine={machine} path="BackwardComplete" inactive={null}>
					{() => <p>Da hoan thanh cay suy luan nguoc cho cau hoi nay.</p>}
				</MachineState>
			</CardContent>
		</Card>
	)
}

function ExamSimulatorInteractive({ exam }: { readonly exam: MockExam }) {
	const machine = ExamMachineContext.useMachine()
	const send = useAtomSet(machine.send)

	return (
		<section aria-label="Phong thi thu THPT Quoc Gia" className="space-y-4">
			<MachineState machine={machine} path="Lobby" inactive={null}>
				{() => (
					<Card>
						<CardHeader>
							<div className="flex items-center gap-2">
								<Badge variant="secondary">{exam.subject}</Badge>
								<Badge variant="outline">
									{Math.round(exam.durationSeconds / 60)} phut
								</Badge>
							</div>
							<CardTitle>{exam.title}</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<p>So luong cau hoi: {exam.questions.length} cau</p>
							<Button
								type="button"
								onClick={() => send(ExamSimulatorEvents.StartExam())}
							>
								Bat dau lam bai
							</Button>
						</CardContent>
					</Card>
				)}
			</MachineState>

			<MachineState machine={machine} path="InProgress" inactive={null}>
				{({ value }) => {
					const activeQuestion =
						exam.questions.find(
							(q) => q.questionId === value.activeQuestionId
						) ?? exam.questions[0]

					if (!activeQuestion) {
						return null
					}

					return (
						<Card>
							<CardHeader className="flex flex-row items-center justify-between">
								<CardTitle>Cau hoi {activeQuestion.questionId}</CardTitle>
								<div className="flex gap-2">
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() =>
											send(
												ExamSimulatorEvents.FlagQuestion({
													questionId: activeQuestion.questionId
												})
											)
										}
									>
										Danh dau xem lai
									</Button>
									<Button
										type="button"
										variant="default"
										size="sm"
										onClick={() => send(ExamSimulatorEvents.SubmitExam())}
									>
										Nop bai
									</Button>
								</div>
							</CardHeader>
							<CardContent className="space-y-4">
								<StemMarkdownRenderer markdown={activeQuestion.promptMarkdown} />
								{activeQuestion._tag === "MultipleChoiceQuestion" ? (
									<div className="grid gap-2">
										{activeQuestion.options.map((optionText, idx) => (
											<Button
												key={`${activeQuestion.questionId}-opt-${idx}`}
												type="button"
												variant="secondary"
												size="sm"
												onClick={() =>
													send(
														ExamSimulatorEvents.AnswerQuestion({
															answer: {
																_tag: "MultipleChoiceAnswer",
																questionId: activeQuestion.questionId,
																selectedOptionIndex: idx as 0 | 1 | 2 | 3
															}
														})
													)
												}
											>
												<StemMarkdownRenderer markdown={optionText} />
											</Button>
										))}
									</div>
								) : null}
								{activeQuestion._tag === "ShortResponseQuestion" ? (
									<Input
										aria-label="Dap an tra loi ngan"
										placeholder="Nhap so thap phan"
										onBlur={(event) =>
											send(
												ExamSimulatorEvents.AnswerQuestion({
													answer: {
														_tag: "ShortResponseAnswer",
														questionId: activeQuestion.questionId,
														rawText: event.currentTarget.value
													}
												})
											)
										}
									/>
								) : null}
							</CardContent>
						</Card>
					)
				}}
			</MachineState>

			<MachineState machine={machine} path="Completed" inactive={null}>
				{({ value }) => (
					<Card>
						<CardHeader>
							<CardTitle>
								Ket qua: {value.scoreSummary.totalScore} /{" "}
								{value.scoreSummary.maxScore} diem
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<p>
								So cau dung hoan toan: {value.scoreSummary.correctQuestionCount}
							</p>
							<div className="flex flex-wrap gap-2">
								{value.scoreSummary.missedQuestionIds.map((questionId) => (
									<Button
										key={questionId}
										type="button"
										variant="outline"
										size="sm"
										onClick={() =>
											send(
												ExamSimulatorEvents.InspectQuestion({
													questionId
												})
											)
										}
									>
										Xem lai {questionId}
									</Button>
								))}
							</div>
						</CardContent>
					</Card>
				)}
			</MachineState>

			<MachineState
				machine={machine}
				path="ReviewingWrongAnswers"
				inactive={null}
			>
				{({ value }) => {
					const inspected = exam.questions.find(
						(q) => q.questionId === value.inspectedQuestionId
					)
					if (!inspected) {
						return null
					}
					return (
						<Card>
							<CardHeader className="flex flex-row items-center justify-between">
								<CardTitle>Chua chi tiet cau {inspected.questionId}</CardTitle>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => send(ExamSimulatorEvents.BackToSummary())}
								>
									Quay lai bang diem
								</Button>
							</CardHeader>
							<CardContent className="space-y-4">
								<StemMarkdownRenderer markdown={inspected.explanationMarkdown} />
								{inspected.backwardTree ? (
									<ReviewStepperContext.Provider input={inspected.backwardTree}>
										<MissedQuestionBackwardReview tree={inspected.backwardTree} />
									</ReviewStepperContext.Provider>
								) : null}
							</CardContent>
						</Card>
					)
				}}
			</MachineState>
		</section>
	)
}

export function ExamSimulator({ exam }: { readonly exam: MockExam }) {
	return (
		<ExamMachineContext.Provider input={exam}>
			<ExamSimulatorInteractive exam={exam} />
		</ExamMachineContext.Provider>
	)
}
