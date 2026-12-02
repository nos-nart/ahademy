import {
	type ExamId,
	ExamQuestion,
	ExamQuestionAnswer,
	type ExamQuestionAnswerProposal,
	ExamSimulatorEvents,
	ExamSimulatorMachine,
	formatSubjectPaperHeader,
	getExamPaperSectionHeading,
	getExamQuestionPartKind,
	getExamQuestionSectionNumber,
	type MockExam,
	partitionExamQuestionsByPart,
	type QuestionAiCoachingRequest,
	QuestionId,
	SUBJECT_VI_LABELS,
	type TutorCoachingStyle,
	validateThptPart3GridInput
} from "@ahademy/domain"
import {
	announceStatus,
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	ConfirmAlertDialog,
	Empty,
	Input,
	Skeleton,
	sanitizeStemMarkdownUrl,
	StemMarkdownRenderer,
	SubjectIcon,
	UiDrawer
} from "@ahademy/ui"
import { useAtom, useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	MachineState,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AsyncResult, Atom } from "effect/reactivity"
import { PenTool, Sparkles } from "lucide-react"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { BackwardStepperDrill } from "./BackwardStepperDrill"
import { ExamWhiteboardScratchpad } from "./domains/curriculum/study-studio/ExamWhiteboardScratchpad"
import { useI18n } from "./i18n"
import { MachineAtoms } from "./shared/atom-runtime"
import { LazyStemMarkdownEditor } from "./shared/LazyStemMarkdownEditor"
import {
	formatSubmittedAnswerLabel,
	recordSubmittedExamAsCommunityVotesInAtoms,
	recordSubmittedExamInProgressAtoms,
	submitCommunityAnswerProposalInAtoms,
	upvoteCommunityAnswerProposalInAtoms,
	useAhademyAtomRegistry,
	useExamAnswerProposalsResult
} from "./state/ahademy-atoms"

function formatOfficialAnswerKey(
	question: ExamQuestion,
	trueLabel: string,
	falseLabel: string
): string {
	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: (mcq) => {
			const letters = ["A", "B", "C", "D"] as const
			return letters[mcq.correctOptionIndex] ?? "A"
		},
		TrueFalseClusterQuestion: (tf) => {
			const labels = ["a", "b", "c", "d"] as const
			return tf.statements
				.map(
					(stmt, idx) =>
						`${labels[idx] ?? "a"}:${stmt.isTrue ? trueLabel : falseLabel}`
				)
				.join(", ")
		},
		ShortResponseQuestion: (sr) => String(sr.expectedNumericAnswer)
	})
}

export type ExamAttemptMode = "practice" | "challenge" | "community_voting"

export type ExamQuestionAiRequest = QuestionAiCoachingRequest

const ExamMachineContext = createMachineContext(
	({ input }: { readonly input: MockExam }) =>
		MachineAtoms.make(ExamSimulatorMachine, input)
)

function QuestionAiCoachingBar({
	question,
	onAskAiAboutQuestion
}: {
	readonly question: ExamQuestion
	readonly onAskAiAboutQuestion?:
		| ((request: ExamQuestionAiRequest) => void)
		| undefined
}) {
	const { t } = useI18n()
	const [showReferenceSolution, setShowReferenceSolution] = useState(false)

	const triggerAi = (coachingStyle: TutorCoachingStyle) => {
		onAskAiAboutQuestion?.({
			question,
			referenceSolutionMarkdown: question.explanationMarkdown,
			coachingStyle
		})
	}

	return (
		<details
			data-slot="question-ai-actions"
			className="group rounded border border-border bg-muted/15 px-3 py-2"
		>
			<summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-foreground select-none">
				<span className="inline-flex items-center gap-1.5 text-primary-border">
					<Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
					<span>{t.exam.askAiTrigger}</span>
				</span>
				<span className="text-[11px] font-normal text-muted-foreground group-open:hidden">
					Gợi ý từng bước • ELI5 • Lời giải tham khảo
				</span>
			</summary>

			<div className="mt-3 space-y-3 border-t border-border/70 pt-3">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap gap-2">
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="ask-ai-step-hint"
							onClick={() => triggerAi("step_by_step_hint")}
						>
							Gợi ý từng bước (không lộ đáp án)
						</Button>
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="ask-ai-eli5"
							onClick={() => triggerAi("eli5")}
						>
							Giải thích dễ hiểu (ELI5)
						</Button>
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="ask-ai-formula"
							onClick={() => triggerAi("formula_deep_dive")}
						>
							Giải thích chi tiết công thức
						</Button>
					</div>
					<Button
						type="button"
						size="xs"
						variant="outline"
						data-slot="toggle-reference-solution"
						onClick={() => setShowReferenceSolution((prev) => !prev)}
					>
						{showReferenceSolution
							? "Ẩn lời giải tham khảo"
							: "Xem lời giải tham khảo"}
					</Button>
				</div>

				{showReferenceSolution ? (
					<div
						data-slot="question-reference-solution"
						className="space-y-1.5 rounded border border-border bg-card p-3 text-sm"
					>
						<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
							Lời giải tham khảo của giáo viên
						</p>
						<StemMarkdownRenderer markdown={question.explanationMarkdown} />
					</div>
				) : null}
			</div>
		</details>
	)
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const
const STATEMENT_KEYS = ["a", "b", "c", "d"] as const

function QuestionCommunityAnswerVotingBox({
	examId,
	question,
	proposals
}: {
	readonly examId: ExamId
	readonly question: ExamQuestion
	readonly proposals: ReadonlyArray<ExamQuestionAnswerProposal>
}) {
	const registry = useAhademyAtomRegistry()
	const { locale, t } = useI18n()
	const [answerInput, setAnswerInput] = useState(() =>
		ExamQuestion.match(question, {
			MultipleChoiceQuestion: () => "A",
			TrueFalseClusterQuestion: () => "a:Đúng, b:Đúng, c:Sai, d:Sai",
			ShortResponseQuestion: () => ""
		})
	)
	const [explanationInput, setExplanationInput] = useState("")

	const sortedProposals = [...proposals].sort(
		(a, b) => b.voteCount - a.voteCount
	)
	const totalVotes = sortedProposals.reduce(
		(sum, item) => sum + item.voteCount,
		0
	)
	const topProposal = sortedProposals[0]

	const handleSubmitProposal = () => {
		const trimmed = answerInput.trim()
		if (trimmed.length === 0) {
			return
		}
		submitCommunityAnswerProposalInAtoms(registry, {
			examId,
			questionId: question.questionId,
			answerLabel: trimmed,
			explanationMarkdown: explanationInput.trim()
		})
		setExplanationInput("")
	}

	return (
		<div
			data-slot="question-community-votes"
			className="space-y-3 rounded border border-border bg-muted/20 p-3.5"
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">
						Đáp án cộng đồng ({totalVotes} lượt bình chọn)
					</Badge>
					{topProposal !== undefined && totalVotes > 0 ? (
						<Badge variant="default" data-slot="community-leading-answer">
							Dẫn đầu: {topProposal.answerLabel} (
							{Math.round((topProposal.voteCount / totalVotes) * 100)}%)
						</Badge>
					) : (
						<span className="text-xs text-muted-foreground">
							Chưa có học sinh nào đề xuất đáp án cho câu này. Hãy là người đầu
							tiên!
						</span>
					)}
				</div>
			</div>

			{sortedProposals.length > 0 ? (
				<div className="space-y-2">
					{sortedProposals.map((prop) => {
						const pct =
							totalVotes > 0
								? Math.round((prop.voteCount / totalVotes) * 100)
								: 0
						return (
							<div
								key={prop.proposalId}
								data-slot="answer-proposal-row"
								className="flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-card px-3 py-2 text-xs"
							>
								<div className="min-w-0 flex-1 space-y-1">
									<div className="flex flex-wrap items-center gap-2">
										<span className="font-bold text-foreground">
											Đáp án: {prop.answerLabel}
										</span>
										<Badge variant="outline">{pct}%</Badge>
										<span className="text-muted-foreground">
											bởi {prop.authorDisplayName}
										</span>
									</div>
									{prop.explanationMarkdown.trim().length > 0 ? (
										<div className="text-muted-foreground">
											<StemMarkdownRenderer
												markdown={prop.explanationMarkdown}
											/>
										</div>
									) : null}
								</div>
								<Button
									type="button"
									size="xs"
									variant={prop.hasVoted ? "default" : "outline"}
									data-slot="vote-answer-proposal-btn"
									onClick={() =>
										upvoteCommunityAnswerProposalInAtoms(
											registry,
											prop.proposalId
										)
									}
								>
									{prop.hasVoted
										? `✓ Đã bình chọn (${String(prop.voteCount)})`
										: `👍 Bình chọn (${String(prop.voteCount)})`}
								</Button>
							</div>
						)
					})}
				</div>
			) : null}

			<div
				data-slot="submit-answer-proposal-form"
				className="flex flex-wrap items-center gap-2 pt-1"
			>
				{ExamQuestion.match(question, {
					MultipleChoiceQuestion: () => (
						<div className="flex items-center gap-1" role="group">
							{OPTION_LETTERS.map((letter) => (
								<Button
									key={letter}
									type="button"
									size="xs"
									variant={answerInput === letter ? "default" : "outline"}
									onClick={() => setAnswerInput(letter)}
								>
									{letter}
								</Button>
							))}
						</div>
					),
					TrueFalseClusterQuestion: () => (
						<Input
							className="h-8 w-44 text-xs"
							placeholder="a:Đ, b:S, c:Đ, d:S"
							value={answerInput}
							onChange={(e) => setAnswerInput(e.target.value)}
						/>
					),
					ShortResponseQuestion: () => (
						<Input
							className="h-8 w-44 text-xs"
							inputMode="decimal"
							placeholder="Nhập đáp số (VD: 1943)"
							value={answerInput}
							onChange={(e) => setAnswerInput(e.target.value)}
						/>
					)
				})}
				<div className="min-w-48 flex-1">
					<LazyStemMarkdownEditor
						docId={`exam-proposal-${question.questionId}`}
						variant="composer"
						deferUntilFocus
						locale={locale}
						value={explanationInput}
						onChange={setExplanationInput}
						onSubmit={handleSubmitProposal}
						placeholder={t.editor.examProposalExplanationPlaceholder}
						ariaLabel={t.editor.examProposalExplanationAria}
					/>
				</div>
				<Button
					type="button"
					size="xs"
					variant="default"
					data-slot="submit-answer-proposal-btn"
					onClick={handleSubmitProposal}
				>
					Đóng góp đáp án
				</Button>
			</div>
		</div>
	)
}

function InProgressView({
	exam,
	mode,
	activeQuestionId,
	answers,
	flaggedQuestionIds,
	remainingSeconds,
	onAskAiAboutQuestion
}: {
	readonly exam: MockExam
	readonly mode: ExamAttemptMode
	readonly activeQuestionId: QuestionId
	readonly answers: ReadonlyArray<import("@ahademy/domain").ExamQuestionAnswer>
	readonly flaggedQuestionIds: ReadonlyArray<QuestionId>
	readonly remainingSeconds: number
	readonly onAskAiAboutQuestion?:
		| ((request: ExamQuestionAiRequest) => void)
		| undefined
}) {
	const { t } = useI18n()
	const machine = ExamMachineContext.useMachine()
	const send = useAtomSet(machine.send)
	const [showPdfPages, setShowPdfPages] = useState(false)
	const proposalsResult = useExamAnswerProposalsResult()
	const allProposals = AsyncResult.getOrElse(proposalsResult, () => [])
	const showCommunityVotingOnQuestions =
		mode === "community_voting" || exam.hasOfficialAnswerKey === false

	const flaggedQuestionIdSet = useMemo(
		() => new Set(flaggedQuestionIds),
		[flaggedQuestionIds]
	)
	const answerByQuestionId = useMemo(
		() => new Map(answers.map((a) => [a.questionId, a])),
		[answers]
	)

	const announced5mRef = useRef(false)
	const announced1mRef = useRef(false)
	const sanitizedPageImages = useMemo(
		() =>
			(exam.pageImages ?? [])
				.map((pageUrl) => sanitizeStemMarkdownUrl(pageUrl, "image"))
				.filter((url): url is string => url !== null),
		[exam.pageImages]
	)

	useEffect(() => {
		if (
			remainingSeconds <= 300 &&
			remainingSeconds > 60 &&
			!announced5mRef.current
		) {
			announced5mRef.current = true
			announceStatus(t.exam.timeWarning5m, "polite")
		}
		if (
			remainingSeconds <= 60 &&
			remainingSeconds > 0 &&
			!announced1mRef.current
		) {
			announced1mRef.current = true
			announceStatus(t.exam.timeWarning1m, "assertive")
		}
	}, [remainingSeconds, t.exam.timeWarning1m, t.exam.timeWarning5m])

	const activeQuestion =
		exam.questions.find((q) => q.questionId === activeQuestionId) ??
		exam.questions[0]

	if (!activeQuestion) {
		return null
	}

	const minutes = Math.floor(remainingSeconds / 60)
	const seconds = remainingSeconds % 60
	const isLowTime = remainingSeconds <= 300 && remainingSeconds > 60
	const isCriticalTime = remainingSeconds <= 60
	const answeredCount = answerByQuestionId.size

	return (
		<div className="space-y-4">
			<div
				data-slot="exam-sticky-bar"
				className="sticky top-14 z-30 rounded border-2 border-border bg-card/95 p-3 backdrop-blur-sm elevate"
			>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<Badge
							variant={
								isCriticalTime
									? "destructive"
									: isLowTime
										? "default"
										: "outline"
							}
							data-slot="exam-countdown-badge"
							className="font-mono tabular-nums"
						>
							{t.exam.timeLabel}: {minutes}:
							{seconds < 10 ? `0${seconds}` : seconds}
						</Badge>
						<Badge variant="secondary" className="tabular-nums">
							{t.exam.answeredProgressFormat(answeredCount, exam.questions.length)}
						</Badge>
						{mode === "challenge" ? (
							<Badge variant="secondary" data-slot="challenge-mode-notice">
								Chế độ Thi thử: Tắt trợ giúp AI
							</Badge>
						) : null}
					</div>
					<div className="flex flex-wrap items-center gap-2">
						<UiDrawer.Root side="right">
							<UiDrawer.Trigger
								data-slot="exam-scratchpad-drawer-trigger"
								className="inline-flex min-h-8 items-center gap-1.5 rounded border-2 border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:border-primary-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							>
								<PenTool className="size-3.5 shrink-0" aria-hidden="true" />
								<span>{t.exam.whiteboardToggleShow}</span>
							</UiDrawer.Trigger>
							<UiDrawer.Content className="w-[min(46rem,96vw)]">
								<UiDrawer.Header>
									<div>
										<UiDrawer.Title>{t.exam.whiteboardToggleShow}</UiDrawer.Title>
										<UiDrawer.Description>
											{t.exam.questionPrefix}{" "}
											{Math.max(
												1,
												exam.questions.findIndex(
													(q) => q.questionId === activeQuestion.questionId
												) + 1
											)}
										</UiDrawer.Description>
									</div>
									<UiDrawer.Close className="inline-flex min-h-8 items-center rounded border-2 border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:border-primary-border">
										{t.nav.menuClose}
									</UiDrawer.Close>
								</UiDrawer.Header>
								<div className="min-h-0 flex-1 overflow-y-auto p-3">
									<ExamWhiteboardScratchpad
										examId={exam.examId}
										questionId={activeQuestion.questionId}
									/>
								</div>
							</UiDrawer.Content>
						</UiDrawer.Root>
						<Button
							type="button"
							variant="default"
							size="sm"
							data-slot="exam-submit-trigger"
							onClick={() => send(ExamSimulatorEvents.SubmitExam())}
						>
							{t.exam.submitButton}
						</Button>
					</div>
				</div>

				<details open className="mt-2.5 border-t border-border/70 pt-2.5">
					<summary className="cursor-pointer text-xs font-semibold text-muted-foreground select-none">
						{t.exam.paletteTitle} ({answeredCount}/{exam.questions.length})
					</summary>
					<div
						className="mt-2 flex flex-wrap gap-1.5"
						aria-label={t.exam.paletteTitle}
					>
						{exam.questions.map((q, idx) => {
							const isCurrent = q.questionId === activeQuestion.questionId
							const isQuestionFlagged = flaggedQuestionIdSet.has(q.questionId)
							const isAnswered = answerByQuestionId.has(q.questionId)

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
									size="xs"
									onClick={() => {
										send(
											ExamSimulatorEvents.SelectQuestion({
												questionId: q.questionId
											})
										)
										if (typeof document !== "undefined") {
											document
												.getElementById(`exam-question-${q.questionId}`)
												?.scrollIntoView({ behavior: "smooth", block: "start" })
										}
									}}
								>
									{t.exam.questionPrefix} {idx + 1}
									{isQuestionFlagged ? " ⚑" : ""}
								</Button>
							)
						})}
					</div>
				</details>
			</div>

			<article
				data-slot="exam-paper-sheet"
				className="min-w-0 max-w-full rounded border-2 border-border bg-card p-5 sm:p-10"
			>
				<div className="mb-6 border-b-2 border-border pb-4 text-center">
					<p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
						ĐỀ THI THỬ TỐT NGHIỆP THPT • {formatSubjectPaperHeader(exam.subject)}
					</p>
					<h2 className="mt-1 text-xl font-bold tracking-tight text-foreground">
						{exam.title}
					</h2>
					<p className="mt-1 text-xs text-muted-foreground">
						Thời gian làm bài: {Math.round(exam.durationSeconds / 60)} phút
					</p>
					{sanitizedPageImages.length > 0 ? (
						<div className="mt-3 flex justify-center">
							<Button
								type="button"
								size="xs"
								variant="outline"
								data-slot="toggle-pdf-pages-preview"
								onClick={() => setShowPdfPages((prev) => !prev)}
							>
								{showPdfPages
									? "Ẩn trang đề gốc PDF"
									: `Xem trang đề gốc PDF (${String(sanitizedPageImages.length)} trang)`}
							</Button>
						</div>
					) : null}
				</div>

				{sanitizedPageImages.length > 0 && showPdfPages ? (
					<div
						data-slot="pdf-exam-pages"
						className="mb-6 space-y-4 border-b-2 border-border pb-6"
					>
						{sanitizedPageImages.map((pageUrl, pageIdx) => (
							<img
								key={`student-pdf-page-${String(pageIdx + 1)}`}
								src={pageUrl}
								alt={`Trang đề thi PDF ${String(pageIdx + 1)}`}
								className="mx-auto max-w-full rounded border border-border"
							/>
						))}
					</div>
				) : null}

				<div className="divide-y divide-border/60">
					{exam.questions.map((question, index) => {
						const prevQuestion =
							index > 0 ? exam.questions[index - 1] : undefined
						const showSectionHeader =
							prevQuestion === undefined ||
							getExamQuestionPartKind(prevQuestion) !==
								getExamQuestionPartKind(question)
						const sectionNumber = getExamQuestionSectionNumber(
							exam.questions,
							index
						)

						const isFlagged = flaggedQuestionIdSet.has(question.questionId)
						const existingAnswer = answerByQuestionId.get(question.questionId)
						const tfAnswer =
							existingAnswer !== undefined
								? ExamQuestionAnswer.match(existingAnswer, {
										TrueFalseClusterAnswer: (a) => a,
										MultipleChoiceAnswer: () => undefined,
										ShortResponseAnswer: () => undefined
									})
								: undefined
						const tfChoices: readonly [
							boolean | null,
							boolean | null,
							boolean | null,
							boolean | null
						] = tfAnswer?.choices ?? [null, null, null, null]

						const shortAnswer =
							existingAnswer !== undefined
								? ExamQuestionAnswer.match(existingAnswer, {
										ShortResponseAnswer: (a) => a,
										MultipleChoiceAnswer: () => undefined,
										TrueFalseClusterAnswer: () => undefined
									})
								: undefined

						return (
							<div
								key={question.questionId}
								id={`exam-question-${question.questionId}`}
								data-slot="paper-question-item"
								className="min-w-0 py-6 first:pt-0 last:pb-0"
							>
								{showSectionHeader ? (
									<div
										data-slot="paper-section-header"
										className="mb-4 rounded bg-muted/40 px-3 py-2 text-xs font-bold uppercase tracking-wide text-foreground"
									>
										{getExamPaperSectionHeading(question)}
									</div>
								) : null}

								<div className="space-y-4">
									<div className="flex flex-wrap items-start justify-between gap-3">
										<div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-2">
											<span className="font-bold text-foreground">
												{t.exam.questionPrefix} {sectionNumber}.
											</span>
											<span className="sr-only">
												{t.exam.questionPrefix} {question.questionId}
											</span>
											<div className="min-w-0 flex-1">
												<StemMarkdownRenderer
													markdown={question.promptMarkdown}
												/>
											</div>
										</div>
										<Button
											type="button"
											variant="outline"
											size="xs"
											onClick={() =>
												send(
													ExamSimulatorEvents.FlagQuestion({
														questionId: question.questionId
													})
												)
											}
										>
											{isFlagged ? t.exam.flagActive : t.exam.flagInactive}
										</Button>
									</div>

									{ExamQuestion.match(question, {
										MultipleChoiceQuestion: (mc) => (
											<div className="grid gap-2 sm:grid-cols-2">
												{mc.options.map((optionText, idx) => {
													const mcAnswer = answerByQuestionId.get(mc.questionId)
													const isSelected =
														mcAnswer !== undefined &&
														ExamQuestionAnswer.match(mcAnswer, {
															MultipleChoiceAnswer: (a) =>
																a.selectedOptionIndex === idx,
															TrueFalseClusterAnswer: () => false,
															ShortResponseAnswer: () => false
														})
													const letter = OPTION_LETTERS[idx] ?? "A"

													return (
														<Button
															key={`${mc.questionId}-opt-${idx}`}
															type="button"
															variant={isSelected ? "default" : "secondary"}
															size="sm"
															className="h-auto min-h-9 justify-start py-2 text-left whitespace-normal"
															onClick={() =>
																send(
																	ExamSimulatorEvents.AnswerQuestion({
																		answer: {
																			_tag: "MultipleChoiceAnswer",
																			questionId: mc.questionId,
																			selectedOptionIndex: idx as 0 | 1 | 2 | 3
																		}
																	})
																)
															}
														>
															<span className="mr-2 font-bold">{letter}.</span>
															<div className="min-w-0 flex-1">
																<StemMarkdownRenderer markdown={optionText} />
															</div>
														</Button>
													)
												})}
											</div>
										),
										TrueFalseClusterQuestion: (tf) => (
											<div className="space-y-2">
												{tf.statements.map((stmt, stmtIdx) => {
													const currentChoice = tfChoices[stmtIdx]
													const stmtKey = STATEMENT_KEYS[stmtIdx] ?? "a"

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
																	questionId: tf.questionId,
																	choices: newChoices
																}
															})
														)
													}

													return (
														<div
															key={`${tf.questionId}-stmt-${stmtIdx}`}
															className="flex flex-wrap items-center justify-between gap-4 py-1.5"
														>
															<div className="flex min-w-0 flex-1 items-baseline gap-2">
																<span className="font-bold text-foreground">
																	{stmtKey})
																</span>
																<div className="min-w-0 flex-1">
																	<StemMarkdownRenderer
																		markdown={stmt.textMarkdown}
																	/>
																</div>
															</div>
															<div className="flex shrink-0 gap-2">
																<Button
																	type="button"
																	size="xs"
																	variant={
																		currentChoice === true
																			? "default"
																			: "outline"
																	}
																	onClick={() => handleChoice(true)}
																>
																	{t.exam.trueButton}
																</Button>
																<Button
																	type="button"
																	size="xs"
																	variant={
																		currentChoice === false
																			? "default"
																			: "outline"
																	}
																	onClick={() => handleChoice(false)}
																>
																	{t.exam.falseButton}
																</Button>
															</div>
														</div>
													)
												})}
											</div>
										),
										ShortResponseQuestion: (sr) => {
											const dispatchShortAnswer = (rawText: string) =>
												send(
													ExamSimulatorEvents.AnswerQuestion({
														answer: {
															_tag: "ShortResponseAnswer",
															questionId: sr.questionId,
															rawText
														}
													})
												)
											const rawVal = shortAnswer?.rawText ?? ""
											const gridValidation = validateThptPart3GridInput(rawVal)
											return (
												<div className="max-w-xs space-y-1.5">
													<Input
														key={sr.questionId}
														data-slot="exam-short-answer-input"
														inputMode="decimal"
														aria-label={t.exam.shortAnswerAria}
														placeholder={t.exam.shortAnswerPlaceholder}
														defaultValue={rawVal}
														onChange={(event) =>
															dispatchShortAnswer(event.currentTarget.value)
														}
														onBlur={(event) =>
															dispatchShortAnswer(event.currentTarget.value)
														}
													/>
													{rawVal.trim().length > 0 ? (
														<p
															data-slot="part3-grid-hint"
															className={
																gridValidation.isValid
																	? "text-[11px] text-muted-foreground"
																	: "text-[11px] font-medium text-destructive"
															}
														>
															{gridValidation.isValid
																? t.conceptReader.part3GridValid
																: gridValidation.reason === "exceeds_4_chars"
																	? t.conceptReader.part3GridTooLong
																	: t.conceptReader.part3GridInvalid}
														</p>
													) : null}
												</div>
											)
										}
									})}

									{mode === "practice" ? (
										<QuestionAiCoachingBar
											question={question}
											onAskAiAboutQuestion={onAskAiAboutQuestion}
										/>
									) : null}

									{showCommunityVotingOnQuestions ? (
										<QuestionCommunityAnswerVotingBox
											examId={exam.examId}
											question={question}
											proposals={allProposals.filter(
												(p) =>
													p.examId === exam.examId &&
													p.questionId === question.questionId
											)}
										/>
									) : null}
								</div>
							</div>
						)
					})}
				</div>
			</article>
		</div>
	)
}

function ExamSimulatorInteractive({
	exam,
	starterExams,
	isGuest = false,
	initialState,
	initialMode = "practice",
	initialActiveQuestionId,
	onSelectStarterExam,
	onAskAiAboutQuestion,
	onRequireLogin
}: {
	readonly exam: MockExam
	readonly starterExams?: ReadonlyArray<MockExam> | undefined
	readonly isGuest?: boolean | undefined
	readonly initialState?: "Lobby" | "InProgress" | undefined
	readonly initialMode?: ExamAttemptMode | undefined
	readonly initialActiveQuestionId?: QuestionId | undefined
	readonly onSelectStarterExam?: ((exam: MockExam) => void) | undefined
	readonly onAskAiAboutQuestion?:
		| ((request: ExamQuestionAiRequest) => void)
		| undefined
	readonly onRequireLogin?: (() => void) | undefined
}) {
	const { t } = useI18n()
	const registry = useAhademyAtomRegistry()
	const modeAtom = useMemo(
		() => Atom.make<ExamAttemptMode>(initialMode),
		[initialMode]
	)
	const [mode, setMode] = useAtom(modeAtom)
	const hasRecordedSubmissionRef = useRef(false)
	const machine = ExamMachineContext.useMachine()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined
	const answers = rootSnapshot?.answers ?? []
	const flaggedQuestionIds = rootSnapshot?.flaggedQuestionIds ?? []
	const remainingSeconds = rootSnapshot?.remainingSeconds ?? exam.durationSeconds
	const wallRemainingOverrideAtom = useMemo(
		() => Atom.make<number | null>(null),
		[]
	)
	const [wallRemainingOverride, setWallRemainingOverride] = useAtom(
		wallRemainingOverrideAtom
	)
	const effectiveRemainingSeconds =
		wallRemainingOverride !== null
			? Math.min(remainingSeconds, wallRemainingOverride)
			: remainingSeconds

	const ensureSubmissionRecorded = () => {
		if (hasRecordedSubmissionRef.current) {
			return
		}
		hasRecordedSubmissionRef.current = true
		recordSubmittedExamAsCommunityVotesInAtoms(registry, exam, answers)
		if (exam.hasOfficialAnswerKey !== false) {
			recordSubmittedExamInProgressAtoms(registry, exam, answers)
		}
	}

	useEffect(() => {
		if (rootSnapshot?.scoreSummary !== undefined) {
			ensureSubmissionRecorded()
		} else {
			hasRecordedSubmissionRef.current = false
		}
	})

	const activeMachinePath = AsyncResult.isSuccess(machineResult)
		? machineResult.value.state.path
		: undefined
	const isTimerActive =
		initialState === "InProgress" ||
		activeMachinePath === "InProgress" ||
		activeMachinePath === "SyncingCheckpoint" ||
		activeMachinePath === "Submitting"
	const segmentStartMsRef = useRef<number | null>(null)
	const segmentStartRemainingRef = useRef<number>(remainingSeconds)
	const lastSentTargetRemainingRef = useRef<number>(remainingSeconds)
	const activePathRef = useRef<string | undefined>(activeMachinePath)
	const prevPathRef = useRef<string | undefined>(activeMachinePath)
	const latestMachineRemainingRef = useRef<number>(remainingSeconds)
	useLayoutEffect(() => {
		activePathRef.current = activeMachinePath
		latestMachineRemainingRef.current = remainingSeconds
	})

	useEffect(() => {
		if (!isTimerActive) {
			segmentStartMsRef.current = null
			prevPathRef.current = activeMachinePath
			setWallRemainingOverride(null)
			return
		}

		if (segmentStartMsRef.current === null) {
			segmentStartMsRef.current = Date.now()
			segmentStartRemainingRef.current = latestMachineRemainingRef.current
			lastSentTargetRemainingRef.current = latestMachineRemainingRef.current
		}

		const syncTick = () => {
			if (segmentStartMsRef.current === null) {
				return
			}
			const now = Date.now()
			const wallElapsed = Math.max(
				0,
				Math.floor((now - segmentStartMsRef.current) / 1000)
			)
			const targetRemaining = Math.max(
				0,
				segmentStartRemainingRef.current - wallElapsed
			)
			const currentPath =
				initialState === "InProgress" ? "InProgress" : activePathRef.current
			if (currentPath === "InProgress") {
				const delta = lastSentTargetRemainingRef.current - targetRemaining
				if (delta > 0) {
					lastSentTargetRemainingRef.current = targetRemaining
					send(ExamSimulatorEvents.TickTimer({ elapsedSeconds: delta }))
				}
				return
			}
			if (
				currentPath === "Submitting" ||
				currentPath === "SyncingCheckpoint"
			) {
				const delta = lastSentTargetRemainingRef.current - targetRemaining
				if (delta > 0) {
					lastSentTargetRemainingRef.current = targetRemaining
					send(ExamSimulatorEvents.TickTimer({ elapsedSeconds: delta }))
				}
				setWallRemainingOverride(targetRemaining)
				if (targetRemaining === 0) {
					send(ExamSimulatorEvents.FinalizeSubmission())
				}
			}
		}

		if (
			(prevPathRef.current === "Submitting" ||
				prevPathRef.current === "SyncingCheckpoint") &&
			activeMachinePath === "InProgress"
		) {
			lastSentTargetRemainingRef.current = latestMachineRemainingRef.current
			setWallRemainingOverride(null)
			syncTick()
		}
		prevPathRef.current = activeMachinePath

		const interval = setInterval(syncTick, 1000)
		return () => clearInterval(interval)
	}, [isTimerActive, activeMachinePath, initialState, send, setWallRemainingOverride])

	const isExamRunning =
		initialState === "InProgress" ||
		activeMachinePath === "InProgress" ||
		activeMachinePath === "SyncingCheckpoint" ||
		activeMachinePath === "Submitting"

	return (
		<section aria-label={t.exam.sectionAria} className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-2">
					<span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						Chế độ làm bài:
					</span>
					<ButtonGroup
						aria-label="Chọn chế độ làm đề"
						data-slot="exam-mode-switcher"
						className="max-w-full flex-wrap"
					>
						<Button
							type="button"
							size="xs"
							variant={mode === "practice" ? "default" : "secondary"}
							aria-pressed={mode === "practice"}
							disabled={isExamRunning && mode !== "practice"}
							onClick={() => {
								if (!isExamRunning) {
									setMode("practice")
								}
							}}
						>
							Luyện tập (Có AI hỗ trợ)
						</Button>
						<Button
							type="button"
							size="xs"
							variant={mode === "challenge" ? "default" : "secondary"}
							aria-pressed={mode === "challenge"}
							disabled={isExamRunning && mode !== "challenge"}
							onClick={() => {
								if (!isExamRunning) {
									setMode("challenge")
								}
							}}
						>
							Thi thử (Tự thử thách)
						</Button>
						<Button
							type="button"
							size="xs"
							data-slot="toggle-community-voting-mode-btn"
							variant={mode === "community_voting" ? "default" : "secondary"}
							aria-pressed={mode === "community_voting"}
							disabled={isExamRunning && mode !== "community_voting"}
							onClick={() => {
								if (!isExamRunning) {
									setMode("community_voting")
								}
							}}
						>
							Đóng góp & Bình chọn đáp án
						</Button>
					</ButtonGroup>
					{isExamRunning ? (
						<span
							data-slot="exam-mode-locked-notice"
							className="text-xs text-muted-foreground"
						>
							{t.exam.modeLockedHint}
						</span>
					) : null}
				</div>
				{exam.hasOfficialAnswerKey === false ? (
					<Badge variant="secondary" data-slot="no-official-answer-key-badge">
						Chưa có đáp án chính thức • Cộng đồng đóng góp & bình chọn
					</Badge>
				) : null}
			</div>

			{initialState === "InProgress" ? (
				<InProgressView
					exam={exam}
					mode={mode}
					activeQuestionId={
						initialActiveQuestionId ??
						exam.questions[0]?.questionId ??
						QuestionId.makeUnsafe("q-default")
					}
					answers={answers}
					flaggedQuestionIds={flaggedQuestionIds}
					remainingSeconds={effectiveRemainingSeconds}
					onAskAiAboutQuestion={onAskAiAboutQuestion}
				/>
			) : (
				<>
					<MachineState machine={machine} path="Lobby" inactive={null}>
						{() => (
							<Card>
								<CardHeader>
									<div className="flex flex-wrap items-center gap-2">
										<Badge variant="secondary">
											{SUBJECT_VI_LABELS[exam.subject]}
										</Badge>
										<Badge variant="outline">
											{Math.round(exam.durationSeconds / 60)}{" "}
											{t.exam.minutesSuffix}
										</Badge>
										{exam.hasOfficialAnswerKey === false ? (
											<Badge variant="outline">
												Chưa có đáp án chuẩn • Bình chọn cộng đồng
											</Badge>
										) : null}
									</div>
									<CardTitle>{exam.title}</CardTitle>
								</CardHeader>
								<CardContent className="space-y-3">
									<p>
										{t.exam.questionCountPrefix} {exam.questions.length}{" "}
										{t.exam.questionCountSuffix}
									</p>
									{starterExams !== undefined &&
									starterExams.length > 0 &&
									onSelectStarterExam !== undefined ? (
										<div
											data-slot="exam-starter-switcher"
											className="flex flex-wrap items-center gap-2 rounded border border-border bg-muted/20 p-2.5 text-xs"
										>
											<span className="font-semibold text-muted-foreground">
												{t.exam.switcherLabel}
											</span>
											{starterExams.map((candidate) => (
												<Button
													key={candidate.examId}
													type="button"
													size="xs"
													variant={
														candidate.examId === exam.examId
															? "default"
															: "secondary"
													}
													data-slot="select-starter-exam-btn"
													data-exam-id={candidate.examId}
													onClick={() => onSelectStarterExam(candidate)}
												>
													{SUBJECT_VI_LABELS[candidate.subject]}
												</Button>
											))}
										</div>
									) : null}
									{isGuest ? (
										<div
											data-slot="exam-login-required-gate"
											className="flex flex-wrap items-center justify-between gap-3 rounded border border-primary-border/40 bg-primary/8 px-3.5 py-3 text-xs text-foreground"
										>
											<span>
												Phòng thi thử bấm giờ Tốt nghiệp THPT / Đại học yêu cầu
												đăng nhập tài khoản để lưu bảng điểm, lịch sử câu sai và
												xếp hạng.
											</span>
											{onRequireLogin !== undefined ? (
												<Button
													type="button"
													size="xs"
													data-slot="exam-login-cta-button"
													onClick={onRequireLogin}
												>
													Đăng nhập để làm đề thi
												</Button>
											) : null}
										</div>
									) : null}
									<div className="flex flex-wrap items-center gap-2">
										<Button
											type="button"
											data-slot="start-exam-button"
											onClick={() => {
												if (isGuest && onRequireLogin !== undefined) {
													onRequireLogin()
													return
												}
												send(ExamSimulatorEvents.StartExam())
											}}
										>
											{t.exam.startExamButton}
										</Button>
										{exam.hasOfficialAnswerKey === false ? (
											<Button
												type="button"
												variant="secondary"
												data-slot="start-community-voting-btn"
												onClick={() => {
													if (isGuest && onRequireLogin !== undefined) {
														onRequireLogin()
														return
													}
													setMode("community_voting")
													send(ExamSimulatorEvents.StartExam())
												}}
											>
												Đóng góp & Bình chọn đáp án
											</Button>
										) : null}
									</div>
								</CardContent>
							</Card>
						)}
					</MachineState>

					<MachineState machine={machine} path="InProgress" inactive={null}>
						{({ value }) => (
							<InProgressView
								exam={exam}
								mode={mode}
								activeQuestionId={value.activeQuestionId}
								answers={answers}
								flaggedQuestionIds={flaggedQuestionIds}
								remainingSeconds={effectiveRemainingSeconds}
								onAskAiAboutQuestion={onAskAiAboutQuestion}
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
									<CardTitle>{t.exam.syncingTitle}</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<p>{t.exam.syncingBody}</p>
									<Button
										type="button"
										variant="secondary"
										size="sm"
										onClick={() => send(ExamSimulatorEvents.CheckpointSynced())}
									>
										{t.exam.continueExamButton}
									</Button>
								</CardContent>
							</Card>
						)}
					</MachineState>

					<MachineState machine={machine} path="Submitting" inactive={null}>
						{({ value }) => {
							const answeredCount = answers.length
							const totalCount = exam.questions.length
							const unansweredCount = Math.max(0, totalCount - answeredCount)
							const flaggedCount = flaggedQuestionIds.length
							const statsText = t.exam.submitStatsSummaryFormat(
								answeredCount,
								totalCount,
								unansweredCount,
								flaggedCount
							)
							return (
								<>
									<InProgressView
										exam={exam}
										mode={mode}
										activeQuestionId={value.activeQuestionId}
										answers={answers}
										flaggedQuestionIds={flaggedQuestionIds}
										remainingSeconds={effectiveRemainingSeconds}
										onAskAiAboutQuestion={onAskAiAboutQuestion}
									/>
									<ConfirmAlertDialog
										open
										onOpenChange={(nextOpen) => {
											if (!nextOpen) {
												send(ExamSimulatorEvents.CancelSubmission())
											}
										}}
										title={t.exam.confirmSubmitTitle}
										description={`${t.exam.confirmSubmitBody} ${statsText}`}
										cancelLabel={t.exam.cancelSubmitButton}
										confirmLabel={t.exam.confirmSubmitButton}
										confirmVariant="default"
										agentConfirm="Submits and grades the active mock exam"
										testSlot="exam-submit-confirm-dialog"
										onConfirm={() => {
											send(ExamSimulatorEvents.FinalizeSubmission())
										}}
									/>
								</>
							)
						}}
					</MachineState>

					<MachineState machine={machine} path="Completed" inactive={null}>
						{({ value }) => {
							const hasOfficialKey = exam.hasOfficialAnswerKey !== false
							const missedSet = new Set(value.scoreSummary.missedQuestionIds)
							const {
								part1: part1Questions,
								part2: part2Questions,
								part3: part3Questions
							} = partitionExamQuestionsByPart(exam.questions)
							const partRows = [
								{
									label: t.exam.part1Label,
									total: part1Questions.length,
									correct: part1Questions.filter(
										(q) => !missedSet.has(q.questionId)
									).length
								},
								{
									label: t.exam.part2Label,
									total: part2Questions.length,
									correct: part2Questions.filter(
										(q) => !missedSet.has(q.questionId)
									).length
								},
								{
									label: t.exam.part3Label,
									total: part3Questions.length,
									correct: part3Questions.filter(
										(q) => !missedSet.has(q.questionId)
									).length
								}
							].filter((row) => row.total > 0)

							return (
								<Card>
									<CardHeader className="flex flex-wrap items-center justify-between gap-3">
										<CardTitle className="tabular-nums">
											{hasOfficialKey ? (
												<>
													{t.exam.scoreResultPrefix}{" "}
													{value.scoreSummary.totalScore} /{" "}
													{value.scoreSummary.maxScore}{" "}
													{t.exam.scorePointsSuffix}
												</>
											) : (
												t.exam.noOfficialAnswerKeyBadge
											)}
										</CardTitle>
										<div className="flex flex-wrap items-center gap-2">
											<Button
												type="button"
												size="sm"
												variant="secondary"
												data-slot="exam-retake-button"
												onClick={() => {
													send(ExamSimulatorEvents.RetakeExam())
												}}
											>
												{t.exam.retakeButton}
											</Button>
										</div>
									</CardHeader>
									<CardContent className="space-y-4">
										{hasOfficialKey ? (
											<>
												<p className="tabular-nums">
													{t.exam.fullyCorrectPrefix}{" "}
													{value.scoreSummary.correctQuestionCount} /{" "}
													{exam.questions.length}
												</p>
												{partRows.length > 0 ? (
													<div
														data-slot="exam-part-breakdown"
														className="space-y-2 rounded border border-border bg-muted/20 p-3"
													>
														<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
															{t.exam.partBreakdownHeading}
														</p>
														<div className="grid gap-2 sm:grid-cols-3">
															{partRows.map((row) => (
																<div
																	key={row.label}
																	className="flex items-center justify-between rounded border border-border bg-card px-3 py-2 text-xs"
																>
																	<span className="font-medium text-foreground">
																		{row.label}
																	</span>
																	<Badge
																		variant="secondary"
																		className="tabular-nums"
																	>
																		{row.correct}/{row.total}
																	</Badge>
																</div>
															))}
														</div>
													</div>
												) : null}
											</>
										) : (
											<div
												data-slot="exam-ungraded-community-notice"
												className="rounded border border-border bg-muted/20 p-3 text-xs text-muted-foreground"
											>
												{t.exam.noOfficialAnswerKeyBadge}
											</div>
										)}
										<div className="flex flex-wrap gap-2">
											{(hasOfficialKey
												? value.scoreSummary.missedQuestionIds
												: exam.questions.map((q) => q.questionId)
											).map((questionId) => {
												const questionIndex = exam.questions.findIndex(
													(q) => q.questionId === questionId
												)
												const displayOrder =
													questionIndex >= 0
														? `${t.exam.questionPrefix} ${questionIndex + 1}`
														: t.exam.questionPrefix
												return (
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
														{t.exam.inspectQuestionPrefix} {displayOrder}
													</Button>
												)
											})}
										</div>
									</CardContent>
								</Card>
							)
						}}
					</MachineState>

					<MachineState
						machine={machine}
						path="ReviewingWrongAnswers"
						inactive={null}
					>
						{({ value }) => {
							const hasOfficialKey = exam.hasOfficialAnswerKey !== false
							const inspectedIndex = exam.questions.findIndex(
								(q) => q.questionId === value.inspectedQuestionId
							)
							const inspected =
								inspectedIndex >= 0 ? exam.questions[inspectedIndex] : undefined
							if (!inspected) {
								return null
							}
							const missedIds = hasOfficialKey
								? (rootSnapshot?.scoreSummary?.missedQuestionIds ?? [])
								: exam.questions.map((q) => q.questionId)
							const missedPosition = missedIds.indexOf(inspected.questionId)
							const prevMissedId =
								missedPosition > 0 ? missedIds[missedPosition - 1] : undefined
							const nextMissedId =
								missedPosition >= 0 && missedPosition < missedIds.length - 1
									? missedIds[missedPosition + 1]
									: undefined
							const submittedAnswer = answers.find(
								(ans) => ans.questionId === inspected.questionId
							)
							const studentAnswerText =
								submittedAnswer !== undefined
									? formatSubmittedAnswerLabel(submittedAnswer)
									: t.exam.unansweredLabel
							const officialAnswerText = hasOfficialKey
								? formatOfficialAnswerKey(
										inspected,
										t.exam.trueButton,
										t.exam.falseButton
									)
								: t.exam.noOfficialAnswerKeyBadge
							return (
								<Card>
									<CardHeader className="flex flex-wrap items-center justify-between gap-2">
										<CardTitle>
											{t.exam.reviewDetailPrefix} {t.exam.questionPrefix}{" "}
											{inspectedIndex + 1}
										</CardTitle>
										<div className="flex flex-wrap items-center gap-2">
											{prevMissedId !== undefined ? (
												<Button
													type="button"
													variant="outline"
													size="xs"
													data-slot="exam-review-prev-missed"
													onClick={() =>
														send(
															ExamSimulatorEvents.InspectQuestion({
																questionId: prevMissedId
															})
														)
													}
												>
													{t.exam.prevMissedButton}
												</Button>
											) : null}
											{nextMissedId !== undefined ? (
												<Button
													type="button"
													variant="outline"
													size="xs"
													data-slot="exam-review-next-missed"
													onClick={() =>
														send(
															ExamSimulatorEvents.InspectQuestion({
																questionId: nextMissedId
															})
														)
													}
												>
													{t.exam.nextMissedButton}
												</Button>
											) : null}
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={() => send(ExamSimulatorEvents.BackToSummary())}
											>
												{t.exam.backToSummaryButton}
											</Button>
										</div>
									</CardHeader>
									<CardContent className="space-y-4">
										<div className="rounded border border-border bg-muted/15 p-3 text-sm">
											<StemMarkdownRenderer
												markdown={inspected.promptMarkdown}
											/>
										</div>
										<div
											data-slot="exam-answer-comparison"
											className="flex flex-wrap items-center gap-3 rounded border border-border bg-muted/25 px-3 py-2 text-xs"
										>
											<div>
												<span className="font-semibold text-muted-foreground">
													{t.exam.studentAnswerLabel}:{" "}
												</span>
												<span className="font-bold text-foreground">
													{studentAnswerText}
												</span>
											</div>
											{hasOfficialKey ? (
												<div>
													<span className="font-semibold text-muted-foreground">
														{t.exam.officialAnswerLabel}:{" "}
													</span>
													<span className="font-bold text-primary-border">
														{officialAnswerText}
													</span>
												</div>
											) : (
												<Badge variant="outline">
													{t.exam.noOfficialAnswerKeyBadge}
												</Badge>
											)}
										</div>
										{hasOfficialKey &&
										inspected.explanationMarkdown.trim().length > 0 ? (
											<StemMarkdownRenderer
												markdown={inspected.explanationMarkdown}
											/>
										) : null}
										{hasOfficialKey
											? ExamQuestion.match(inspected, {
													MultipleChoiceQuestion: () => null,
													ShortResponseQuestion: () => null,
													TrueFalseClusterQuestion: (tfInspected) => (
														<div
															data-slot="exam-tf-statement-explanations"
															className="space-y-2 rounded border border-border bg-muted/15 p-3 text-xs"
														>
															{tfInspected.statements.map((stmt, stmtIdx) => {
																const stmtKey = STATEMENT_KEYS[stmtIdx] ?? "a"
																return (
																	<div
																		key={`${tfInspected.questionId}-review-stmt-${stmtIdx}`}
																		className="space-y-1 border-b border-border/50 pb-2 last:border-b-0 last:pb-0"
																	>
																		<div className="flex items-center gap-2 font-semibold text-foreground">
																			<span>{stmtKey})</span>
																			<Badge variant="outline">
																				{stmt.isTrue
																					? t.exam.trueButton
																					: t.exam.falseButton}
																			</Badge>
																		</div>
																		<StemMarkdownRenderer
																			markdown={stmt.textMarkdown}
																		/>
																		{stmt.explanationMarkdown !== undefined &&
																		stmt.explanationMarkdown.trim().length >
																			0 ? (
																			<div className="pl-3 text-muted-foreground">
																				<StemMarkdownRenderer
																					markdown={stmt.explanationMarkdown}
																				/>
																			</div>
																		) : null}
																	</div>
																)
															})}
														</div>
													)
												})
											: null}
										<QuestionAiCoachingBar
											key={inspected.questionId}
											question={inspected}
											onAskAiAboutQuestion={onAskAiAboutQuestion}
										/>
										{inspected.backwardTree ? (
											<BackwardStepperDrill
												resetKey={`${exam.examId}:${inspected.questionId}`}
												tree={inspected.backwardTree}
												title={t.exam.reviewBackwardTitle}
											/>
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

export function ExamSimulatorSkeleton() {
	return (
		<div data-slot="exam-loading-skeleton" className="space-y-4">
			<div className="flex items-center gap-2">
				<Skeleton className="h-4 w-28" />
				<Skeleton className="h-7 w-44" />
			</div>
			<Card>
				<CardHeader className="space-y-2">
					<div className="flex items-center gap-2">
						<Skeleton className="h-5 w-20" />
						<Skeleton className="h-5 w-16" />
					</div>
					<Skeleton className="h-6 w-72" />
				</CardHeader>
				<CardContent className="space-y-3">
					<Skeleton className="h-4 w-40" />
					<Skeleton className="h-9 w-36" />
				</CardContent>
			</Card>
		</div>
	)
}

export function ExamSimulator({
	exam = null,
	starterExams,
	isLoading = false,
	isGuest = false,
	initialState,
	initialMode = "practice",
	initialActiveQuestionId,
	onSelectStarterExam,
	onAskAiAboutQuestion,
	onOpenAdmin,
	onRequireLogin
}: {
	readonly exam?: MockExam | null | undefined
	readonly starterExams?: ReadonlyArray<MockExam> | undefined
	readonly isLoading?: boolean | undefined
	readonly isGuest?: boolean | undefined
	readonly initialState?: "Lobby" | "InProgress" | undefined
	readonly initialMode?: ExamAttemptMode | undefined
	readonly initialActiveQuestionId?: QuestionId | undefined
	readonly onSelectStarterExam?: ((exam: MockExam) => void) | undefined
	readonly onAskAiAboutQuestion?:
		| ((request: ExamQuestionAiRequest) => void)
		| undefined
	readonly onOpenAdmin?: (() => void) | undefined
	readonly onRequireLogin?: (() => void) | undefined
}) {
	const { t } = useI18n()

	if (isLoading) {
		return (
			<section aria-label={t.exam.sectionAria} className="space-y-4">
				<ExamSimulatorSkeleton />
			</section>
		)
	}

	if (exam === null || exam === undefined) {
		const hasStarterExams =
			starterExams !== undefined &&
			starterExams.length > 0 &&
			onSelectStarterExam !== undefined
		return (
			<section aria-label={t.exam.sectionAria} className="space-y-4">
				{!hasStarterExams ? (
					<Empty
						data-slot="public-exam-empty"
						title="Chưa có đề thi nào được xuất bản"
						description="Hiện chưa có đề thi thử nào được mở công khai trên hệ thống."
						actions={
							onOpenAdmin !== undefined ? (
								<Button type="button" size="sm" onClick={onOpenAdmin}>
									Mở trang Quản trị đề thi
								</Button>
							) : undefined
						}
					/>
				) : (
					<div data-slot="public-exam-empty" className="space-y-6">
						<header className="space-y-1.5">
							<h1 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
								{t.exam.starterHeading}
							</h1>
							<p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
								{isGuest
									? t.exam.starterNoticeGuest
									: t.exam.starterSubheading}
							</p>
						</header>

						<div
							data-slot="starter-exam-picker"
							className="grid gap-3 md:grid-cols-3"
						>
							{starterExams.map((starter) => (
								<div
									key={starter.examId}
									className="flex flex-col justify-between gap-4 rounded border border-border/80 bg-card p-5 transition-colors hover:border-accent-ink/70"
								>
									<div className="space-y-2">
										<div className="flex flex-wrap items-center gap-2 text-xs">
											<Badge variant="info" className="gap-1.5">
												<SubjectIcon subject={starter.subject} size="xs" />
												<span>{SUBJECT_VI_LABELS[starter.subject]}</span>
											</Badge>
											<span className="font-medium tabular-nums text-muted-foreground">
												{Math.round(starter.durationSeconds / 60)}{" "}
												{t.exam.minutesSuffix}
											</span>
											<span
												className="text-muted-foreground"
												aria-hidden="true"
											>
												•
											</span>
											<span className="font-medium tabular-nums text-muted-foreground">
												{starter.questions.length} {t.exam.questionCountSuffix}
											</span>
										</div>
										<h2 className="font-serif text-lg font-bold leading-snug text-foreground">
											{starter.title}
										</h2>
									</div>

									<Button
										type="button"
										size="sm"
										variant="default"
										data-slot="load-starter-exam-btn"
										data-exam-id={starter.examId}
										className="h-auto w-full justify-between whitespace-normal py-2 text-left"
										onClick={() => onSelectStarterExam(starter)}
									>
										<span>{t.exam.startExamButton}</span>
										<span aria-hidden="true">→</span>
									</Button>
								</div>
							))}
						</div>
					</div>
				)}
			</section>
		)
	}

	return (
		<ExamMachineContext.Provider
			key={`${exam.examId}:v${String(exam.version)}`}
			input={exam}
		>
			<ExamSimulatorInteractive
				exam={exam}
				starterExams={starterExams}
				isGuest={isGuest}
				initialState={initialState}
				initialMode={initialMode}
				initialActiveQuestionId={initialActiveQuestionId}
				onSelectStarterExam={onSelectStarterExam}
				onAskAiAboutQuestion={onAskAiAboutQuestion}
				onRequireLogin={onRequireLogin}
			/>
		</ExamMachineContext.Provider>
	)
}
