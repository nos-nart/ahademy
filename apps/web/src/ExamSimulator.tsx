import {
	BackwardStepperEvents,
	BackwardStepperMachine,
	type BackwardTree,
	ExamSimulatorEvents,
	ExamSimulatorMachine,
	type FormulaOrRuleNode,
	type MockExam,
	QuestionId,
	type ShortResponseAnswer,
	type TrueFalseClusterAnswer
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
	MachineState,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import { useEffect } from "react"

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

function InProgressView({
	exam,
	activeQuestionId,
	answers,
	flaggedQuestionIds,
	remainingSeconds
}: {
	readonly exam: MockExam
	readonly activeQuestionId: QuestionId
	readonly answers: ReadonlyArray<import("@ahademy/domain").ExamQuestionAnswer>
	readonly flaggedQuestionIds: ReadonlyArray<QuestionId>
	readonly remainingSeconds: number
}) {
	const machine = ExamMachineContext.useMachine()
	const send = useAtomSet(machine.send)

	useEffect(() => {
		const interval = setInterval(() => {
			send(ExamSimulatorEvents.TickTimer({ elapsedSeconds: 1 }))
		}, 1000)
		return () => clearInterval(interval)
	}, [send])

	const activeQuestion =
		exam.questions.find((q) => q.questionId === activeQuestionId) ??
		exam.questions[0]

	if (!activeQuestion) {
		return null
	}

	const isFlagged = flaggedQuestionIds.includes(activeQuestion.questionId)
	const minutes = Math.floor(remainingSeconds / 60)
	const seconds = remainingSeconds % 60

	const tfAnswer = answers.find(
		(a): a is TrueFalseClusterAnswer =>
			a.questionId === activeQuestion.questionId &&
			a._tag === "TrueFalseClusterAnswer"
	)
	const tfChoices: readonly [
		boolean | null,
		boolean | null,
		boolean | null,
		boolean | null
	] = tfAnswer?.choices ?? [null, null, null, null]

	const shortAnswer = answers.find(
		(a): a is ShortResponseAnswer =>
			a.questionId === activeQuestion.questionId &&
			a._tag === "ShortResponseAnswer"
	)

	return (
		<div className="space-y-4">
			{/* Question Navigation Palette */}
			<Card size="sm">
				<CardHeader className="flex flex-row items-center justify-between pb-2">
					<div className="flex items-center gap-2">
						<CardTitle className="text-sm font-medium">Bang cau hoi</CardTitle>
						<Badge variant="outline">
							Thoi gian: {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
						</Badge>
					</div>
					<Button
						type="button"
						variant="default"
						size="sm"
						onClick={() => send(ExamSimulatorEvents.SubmitExam())}
					>
						Nop bai
					</Button>
				</CardHeader>
				<CardContent>
					<div className="flex flex-wrap gap-2" aria-label="Bang cau hoi">
						{exam.questions.map((q, idx) => {
							const isCurrent = q.questionId === activeQuestion.questionId
							const isQuestionFlagged = flaggedQuestionIds.includes(
								q.questionId
							)
							const isAnswered = answers.some(
								(a) => a.questionId === q.questionId
							)

							return (
								<Button
									key={q.questionId}
									type="button"
									variant={
										isCurrent
											? "default"
											: isAnswered
												? "secondary"
												: "outline"
									}
									size="sm"
									onClick={() =>
										send(
											ExamSimulatorEvents.SelectQuestion({
												questionId: q.questionId
											})
										)
									}
								>
									Cau {idx + 1}
									{isQuestionFlagged ? " ⚑" : ""}
								</Button>
							)
						})}
					</div>
				</CardContent>
			</Card>

			{/* Active Question Card */}
			<Card>
				<CardHeader className="flex flex-row items-center justify-between">
					<CardTitle>Cau hoi {activeQuestion.questionId}</CardTitle>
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
						{isFlagged ? "Bo danh dau" : "Danh dau xem lai"}
					</Button>
				</CardHeader>
				<CardContent className="space-y-4">
					<StemMarkdownRenderer markdown={activeQuestion.promptMarkdown} />

					{/* Multiple Choice Question */}
					{activeQuestion._tag === "MultipleChoiceQuestion" ? (
						<div className="grid gap-2">
							{activeQuestion.options.map((optionText, idx) => {
								const mcAnswer = answers.find(
									(a) => a.questionId === activeQuestion.questionId
								)
								const isSelected =
									mcAnswer?._tag === "MultipleChoiceAnswer" &&
									mcAnswer.selectedOptionIndex === idx

								return (
									<Button
										key={`${activeQuestion.questionId}-opt-${idx}`}
										type="button"
										variant={isSelected ? "default" : "secondary"}
										size="sm"
										className="justify-start text-left"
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
								)
							})}
						</div>
					) : null}

					{/* True / False Cluster Question */}
					{activeQuestion._tag === "TrueFalseClusterQuestion" ? (
						<div className="space-y-3">
							{activeQuestion.statements.map((stmt, stmtIdx) => {
								const currentChoice = tfChoices[stmtIdx]

								const handleChoice = (choiceValue: boolean) => {
									const newChoices: [
										boolean | null,
										boolean | null,
										boolean | null,
										boolean | null
									] = [
										tfChoices[0] ?? null,
										tfChoices[1] ?? null,
										tfChoices[2] ?? null,
										tfChoices[3] ?? null
									]
									newChoices[stmtIdx] =
										currentChoice === choiceValue ? null : choiceValue

									send(
										ExamSimulatorEvents.AnswerQuestion({
											answer: {
												_tag: "TrueFalseClusterAnswer",
												questionId: activeQuestion.questionId,
												choices: newChoices
											}
										})
									)
								}

								return (
									<div
										key={`stmt-${stmtIdx}`}
										className="flex items-center justify-between gap-4 rounded border-2 border-border p-3"
									>
										<div className="flex-1">
											<StemMarkdownRenderer markdown={stmt.textMarkdown} />
										</div>
										<div className="flex gap-2">
											<Button
												type="button"
												size="sm"
												variant={
													currentChoice === true ? "default" : "outline"
												}
												onClick={() => handleChoice(true)}
											>
												Dung
											</Button>
											<Button
												type="button"
												size="sm"
												variant={
													currentChoice === false ? "default" : "outline"
												}
												onClick={() => handleChoice(false)}
											>
												Sai
											</Button>
										</div>
									</div>
								)
							})}
						</div>
					) : null}

					{/* Short Response Question */}
					{activeQuestion._tag === "ShortResponseQuestion" ? (
						<Input
							key={activeQuestion.questionId}
							aria-label="Dap an tra loi ngan"
							placeholder="Nhap so thap phan"
							defaultValue={shortAnswer?.rawText ?? ""}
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
		</div>
	)
}

function ExamSimulatorInteractive({
	exam,
	initialState,
	initialActiveQuestionId
}: {
	readonly exam: MockExam
	readonly initialState?: "Lobby" | "InProgress" | undefined
	readonly initialActiveQuestionId?: QuestionId | undefined
}) {
	const machine = ExamMachineContext.useMachine()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined
	const answers = rootSnapshot?.answers ?? []
	const flaggedQuestionIds = rootSnapshot?.flaggedQuestionIds ?? []
	const remainingSeconds = rootSnapshot?.remainingSeconds ?? exam.durationSeconds

	return (
		<section aria-label="Phong thi thu THPT Quoc Gia" className="space-y-4">
			{initialState === "InProgress" ? (
				<InProgressView
					exam={exam}
					activeQuestionId={
						initialActiveQuestionId ??
						exam.questions[0]?.questionId ??
						QuestionId.makeUnsafe("q-default")
					}
					answers={answers}
					flaggedQuestionIds={flaggedQuestionIds}
					remainingSeconds={remainingSeconds}
				/>
			) : (
				<>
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
						{({ value }) => (
							<InProgressView
								exam={exam}
								activeQuestionId={value.activeQuestionId}
								answers={answers}
								flaggedQuestionIds={flaggedQuestionIds}
								remainingSeconds={remainingSeconds}
							/>
						)}
					</MachineState>

					<MachineState
						machine={machine}
						path="SyncingCheckpoint"
						inactive={null}
					>
						{() => (
							<Card>
								<CardHeader>
									<CardTitle>Dang dong bo bai thi</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<p>Tien do lam bai dang duoc sao luu ve may chu...</p>
									<Button
										type="button"
										variant="secondary"
										size="sm"
										onClick={() => send(ExamSimulatorEvents.CheckpointSynced())}
									>
										Tiep tuc lam bai
									</Button>
								</CardContent>
							</Card>
						)}
					</MachineState>

					<MachineState machine={machine} path="Submitting" inactive={null}>
						{() => (
							<Card>
								<CardHeader>
									<CardTitle>Xac nhan nop bai thi</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<p>
										Ban co chac chan muon nop bai thi khong? Ket qua se duoc
										cham diem ngay lap tuc.
									</p>
									<Button
										type="button"
										variant="default"
										onClick={() => send(ExamSimulatorEvents.FinalizeSubmission())}
									>
										Xac nhan nop bai
									</Button>
								</CardContent>
							</Card>
						)}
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
										So cau dung hoan toan:{" "}
										{value.scoreSummary.correctQuestionCount}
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
										<StemMarkdownRenderer
											markdown={inspected.explanationMarkdown}
										/>
										{inspected.backwardTree ? (
											<ReviewStepperContext.Provider
												input={inspected.backwardTree}
											>
												<MissedQuestionBackwardReview
													tree={inspected.backwardTree}
												/>
											</ReviewStepperContext.Provider>
										) : null}
									</CardContent>
								</Card>
							)
						}}
					</MachineState>
				</>
			)}
		</section>
	)
}

export function ExamSimulator({
	exam,
	initialState,
	initialActiveQuestionId
}: {
	readonly exam: MockExam
	readonly initialState?: "Lobby" | "InProgress" | undefined
	readonly initialActiveQuestionId?: QuestionId | undefined
}) {
	return (
		<ExamMachineContext.Provider key={exam.examId} input={exam}>
			<ExamSimulatorInteractive
				exam={exam}
				initialState={initialState}
				initialActiveQuestionId={initialActiveQuestionId}
			/>
		</ExamMachineContext.Provider>
	)
}
