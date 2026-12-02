import {
	type RapidQuizDeck,
	RapidQuizEvents,
	type RapidQuizItem,
	RapidQuizMachine,
	type StudyStudioSurface
} from "@ahademy/domain"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import {
	CheckCircle2,
	Lightbulb,
	RotateCcw,
	Sparkles,
	XCircle
} from "lucide-react"
import { useRef } from "react"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { UiProgress } from "../components/ui-progress"
import { UiRadioGroup } from "../components/ui-radio-group"
import { cn } from "../lib/utils"
import { StemMarkdownRenderer } from "../stem/StemMarkdownRenderer"

export interface RapidQuizViewerProps {
	readonly resetKey: string
	readonly quiz: RapidQuizDeck
	readonly locale?: "vi" | "en" | undefined
	readonly surface?: StudyStudioSurface | undefined
	readonly onAskAi?: ((item: RapidQuizItem) => void) | undefined
	readonly onAnswerQuestion?:
		| ((payload: {
				readonly item: RapidQuizItem
				readonly isCorrect: boolean
		  }) => void)
		| undefined
	readonly onCompleteQuiz?:
		| ((payload: { readonly score: number; readonly total: number }) => void)
		| undefined
}

const RapidQuizMachineContext = createMachineContext(
	({ input }: { readonly input: RapidQuizDeck }) =>
		AtomMachine.make(RapidQuizMachine, input)
)

const LETTERS = ["A", "B", "C", "D"] as const

const COPY = {
	vi: {
		progress: (current: number, total: number) => `Câu ${current} / ${total}`,
		showHint: "Xem gợi ý tư duy",
		hideHint: "Ẩn gợi ý",
		correct: "Chính xác! Bạn đã nắm vững bản chất.",
		incorrect: "Chưa chính xác. Hãy xem giải thích bên dưới.",
		askAi: "Hỏi Gia sư AI về câu này",
		next: "Câu tiếp theo",
		finish: "Xem kết quả",
		retry: "Làm lại bài trắc nghiệm nhanh",
		scoreLabel: (score: number, total: number) =>
			`Bạn trả lời đúng ${score} / ${total} câu hỏi nhanh.`,
		missedHeading: "Các câu cần ôn kỹ lại:"
	},
	en: {
		progress: (current: number, total: number) =>
			`Question ${current} / ${total}`,
		showHint: "Show thinking hint",
		hideHint: "Hide hint",
		correct: "Correct! You nailed the core principle.",
		incorrect: "Not quite right. Review the explanation below.",
		askAi: "Ask AI Tutor about this question",
		next: "Next question",
		finish: "Finish quiz",
		retry: "Retry rapid quiz",
		scoreLabel: (score: number, total: number) =>
			`You answered ${score} / ${total} rapid checks correctly.`,
		missedHeading: "Questions to review:"
	}
} as const

type RapidQuizCopy = (typeof COPY)[keyof typeof COPY]

function RapidQuizCompletedView({
	score,
	total,
	missedItems,
	copy,
	surface,
	onAskAi,
	onRetry
}: {
	readonly score: number
	readonly total: number
	readonly missedItems: ReadonlyArray<RapidQuizItem>
	readonly copy: RapidQuizCopy
	readonly surface: StudyStudioSurface
	readonly onAskAi?: ((item: RapidQuizItem) => void) | undefined
	readonly onRetry: () => void
}) {
	return (
		<div
			data-slot="rapid-quiz-viewer"
			data-state="finished"
			data-surface={surface}
			className={
				surface === "canvas"
					? "mx-auto flex w-full max-w-2xl flex-col items-center gap-4 rounded border-2 border-border bg-background p-7 text-center elevate elevate-muted"
					: "mx-auto flex w-full max-w-2xl flex-col items-center gap-4 rounded border-2 border-border bg-card p-6 text-center"
			}
		>
			<p
				data-slot="rapid-quiz-score"
				className="text-3xl font-bold tabular-nums text-foreground"
			>
				{score} / {total}
			</p>
			<p className="text-sm text-muted-foreground">
				{copy.scoreLabel(score, total)}
			</p>

			{missedItems.length > 0 ? (
				<div
					data-slot="rapid-quiz-missed-review"
					className="w-full space-y-2.5 text-left"
				>
					<p className="text-xs font-bold uppercase tracking-wide text-foreground">
						{copy.missedHeading}
					</p>
					{missedItems.map((item) => (
						<div
							key={item.id}
							className="space-y-1.5 rounded border-2 border-warning-border bg-warning/10 p-3 text-xs"
						>
							<div className="font-semibold text-foreground">
								<StemMarkdownRenderer markdown={item.promptMarkdown} />
							</div>
							<div className="text-muted-foreground">
								<StemMarkdownRenderer markdown={item.explanationMarkdown} />
							</div>
							{onAskAi !== undefined ? (
								<Button
									type="button"
									size="xs"
									variant="secondary"
									onClick={() => onAskAi(item)}
								>
									<Sparkles className="mr-1 size-3.5" aria-hidden="true" />
									{copy.askAi}
								</Button>
							) : null}
						</div>
					))}
				</div>
			) : null}

			<Button
				type="button"
				variant="default"
				size="sm"
				data-slot="rapid-quiz-retry"
				onClick={onRetry}
			>
				<RotateCcw className="mr-1.5 size-4" aria-hidden="true" />
				{copy.retry}
			</Button>
		</div>
	)
}

function RapidQuizFeedbackOrHint({
	answered,
	isChoiceCorrect,
	showHint,
	copy,
	explanationMarkdown,
	hintMarkdown,
	onToggleHint
}: {
	readonly answered: boolean
	readonly isChoiceCorrect: boolean
	readonly showHint: boolean
	readonly copy: RapidQuizCopy
	readonly explanationMarkdown: string
	readonly hintMarkdown: string
	readonly onToggleHint: () => void
}) {
	if (answered) {
		return (
			<div
				data-slot="rapid-quiz-explanation"
				className={cn(
					"space-y-1.5 rounded border p-3.5 text-sm transition-[transform,opacity] duration-150 ease-[var(--ease-out)] starting:translate-y-1 starting:scale-[0.98] starting:opacity-0 motion-reduce:starting:translate-y-0 motion-reduce:starting:scale-100",
					isChoiceCorrect
						? "border-success-border bg-success/10"
						: "border-warning-border bg-warning/10"
				)}
			>
				<p
					className={cn(
						"font-bold",
						isChoiceCorrect ? "text-success" : "text-destructive"
					)}
				>
					{isChoiceCorrect ? copy.correct : copy.incorrect}
				</p>
				<div className="text-muted-foreground">
					<StemMarkdownRenderer markdown={explanationMarkdown} />
				</div>
			</div>
		)
	}

	return (
		<div className="space-y-2">
			<Button
				type="button"
				variant="ghost"
				size="xs"
				data-slot="rapid-quiz-hint-trigger"
				onClick={onToggleHint}
			>
				<Lightbulb
					className="mr-1.5 size-3.5 text-warning"
					aria-hidden="true"
				/>
				{showHint ? copy.hideHint : copy.showHint}
			</Button>
			{showHint ? (
				<div
					data-slot="rapid-quiz-hint-box"
					className="rounded border-2 border-warning-border bg-warning/10 p-3 text-xs leading-relaxed text-foreground"
				>
					<StemMarkdownRenderer markdown={hintMarkdown} />
				</div>
			) : null}
		</div>
	)
}

function RapidQuizViewerBody({
	quiz,
	locale,
	surface,
	onAskAi,
	onAnswerQuestion,
	onCompleteQuiz
}: {
	readonly quiz: RapidQuizDeck
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly onAskAi?: ((item: RapidQuizItem) => void) | undefined
	readonly onAnswerQuestion?:
		| ((payload: {
				readonly item: RapidQuizItem
				readonly isCorrect: boolean
		  }) => void)
		| undefined
	readonly onCompleteQuiz?:
		| ((payload: { readonly score: number; readonly total: number }) => void)
		| undefined
}) {
	const copy = COPY[locale]
	const isCanvas = surface === "canvas"
	const total = quiz.questions.length
	const completionFiredRef = useRef(false)
	const machine = RapidQuizMachineContext.useMachine()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined

	const index = rootSnapshot?.index ?? 0
	const answers = rootSnapshot?.answers ?? quiz.questions.map(() => null)
	const showHint = rootSnapshot?.showHint ?? false

	const currentQuestion = quiz.questions[index]
	if (currentQuestion === undefined) {
		const score = answers.filter(
			(ans, idx) => ans !== null && ans === quiz.questions[idx]?.correctIndex
		).length
		const missedItems = quiz.questions.filter(
			(item, idx) => answers[idx] !== null && answers[idx] !== item.correctIndex
		)
		return (
			<RapidQuizCompletedView
				score={score}
				total={total}
				missedItems={missedItems}
				copy={copy}
				surface={surface}
				onAskAi={onAskAi}
				onRetry={() => {
					completionFiredRef.current = false
					send(RapidQuizEvents.RestartQuiz())
				}}
			/>
		)
	}

	const chosen = answers[index] ?? null
	const answered = chosen !== null

	return (
		<div
			data-slot="rapid-quiz-viewer"
			data-state={answered ? "answered" : "unanswered"}
			data-surface={surface}
			className={
				isCanvas
					? "mx-auto flex w-full max-w-2xl flex-col gap-4 rounded border-2 border-border bg-background p-6 elevate elevate-muted sm:p-7"
					: "mx-auto flex w-full max-w-2xl flex-col gap-4 rounded border-2 border-border bg-card p-5"
			}
		>
			<div className="flex flex-col gap-2">
				<div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
					<span className="tabular-nums font-semibold text-foreground">
						{copy.progress(index + 1, total)}
					</span>
					{onAskAi !== undefined ? (
						<Button
							type="button"
							variant="secondary"
							size="xs"
							data-slot="rapid-quiz-ask-ai"
							onClick={() => onAskAi(currentQuestion)}
						>
							<Sparkles className="mr-1 size-3.5" aria-hidden="true" />
							{copy.askAi}
						</Button>
					) : null}
				</div>
				<UiProgress
					value={Math.round(((index + 1) / Math.max(1, total)) * 100)}
					aria-label={copy.progress(index + 1, total)}
					trackClassName="h-1.5 border-0"
				/>
			</div>

			<div className="text-base font-semibold leading-snug text-foreground">
				<StemMarkdownRenderer markdown={currentQuestion.promptMarkdown} />
			</div>

			<UiRadioGroup.Root
				aria-label={currentQuestion.promptMarkdown}
				value={chosen !== null ? String(chosen) : null}
				readOnly={answered}
				onValueChange={(nextValue) => {
					if (answered || nextValue === null) {
						return
					}
					const optIdx = Number(nextValue)
					if (
						!Number.isInteger(optIdx) ||
						optIdx < 0 ||
						optIdx >= currentQuestion.options.length
					) {
						return
					}
					onAnswerQuestion?.({
						item: currentQuestion,
						isCorrect: optIdx === currentQuestion.correctIndex
					})
					send(RapidQuizEvents.SelectOption({ optionIndex: optIdx }))
				}}
				className="flex flex-col gap-2"
			>
				{currentQuestion.options.map((optionText, optIdx) => {
					const letter = LETTERS[optIdx] ?? String(optIdx + 1)
					const isRight = optIdx === currentQuestion.correctIndex
					const isPicked = optIdx === chosen
					const stateClass = !answered
						? "border-border bg-background"
						: isRight
							? "border-success-border bg-success/10 text-foreground"
							: isPicked
								? "border-destructive-border bg-destructive/10 text-foreground"
								: "border-border bg-background"
					const badgeVariant =
						answered && isRight
							? "default"
							: answered && isPicked
								? "destructive"
								: "outline"
					return (
						<UiRadioGroup.Item
							key={letter}
							value={String(optIdx)}
							disabled={answered}
							dataSlot={`rapid-quiz-option-${optIdx}`}
							className={cn(
								"flex cursor-pointer items-start gap-3 rounded border px-4 py-3 text-left transition-[color,background-color,border-color,transform] duration-[120ms] ease-[var(--ease-out)] outline-none",
								"hover:bg-muted/60 active:not-disabled:scale-[0.985] motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
								stateClass
							)}
						>
							<Badge variant={badgeVariant} className="mt-0.5 shrink-0">
								{letter}
							</Badge>
							<div className="min-w-0 flex-1 text-sm leading-relaxed">
								<StemMarkdownRenderer markdown={optionText} />
							</div>
							{answered && isRight ? (
								<CheckCircle2
									className="mt-0.5 size-4 shrink-0 text-success"
									aria-hidden="true"
								/>
							) : null}
							{answered && isPicked && !isRight ? (
								<XCircle
									className="mt-0.5 size-4 shrink-0 text-destructive"
									aria-hidden="true"
								/>
							) : null}
						</UiRadioGroup.Item>
					)
				})}
			</UiRadioGroup.Root>

			<RapidQuizFeedbackOrHint
				answered={answered}
				isChoiceCorrect={chosen === currentQuestion.correctIndex}
				showHint={showHint}
				copy={copy}
				explanationMarkdown={currentQuestion.explanationMarkdown}
				hintMarkdown={currentQuestion.hintMarkdown}
				onToggleHint={() => send(RapidQuizEvents.ToggleHint())}
			/>

			<div className="flex justify-end">
				<Button
					type="button"
					variant="default"
					size="sm"
					data-slot="rapid-quiz-next"
					disabled={!answered}
					onClick={() => {
						if (index + 1 === total) {
							if (completionFiredRef.current) {
								return
							}
							completionFiredRef.current = true
							const finalScore = answers.filter(
								(ans, idx) =>
									ans !== null && ans === quiz.questions[idx]?.correctIndex
							).length
							onCompleteQuiz?.({ score: finalScore, total })
						}
						send(RapidQuizEvents.GoToQuestion({ index: index + 1 }))
					}}
				>
					{index + 1 === total ? copy.finish : copy.next}
				</Button>
			</div>
		</div>
	)
}

export function RapidQuizViewer({
	resetKey,
	quiz,
	locale = "vi",
	surface = "embedded",
	onAskAi,
	onAnswerQuestion,
	onCompleteQuiz
}: RapidQuizViewerProps) {
	return (
		<RapidQuizMachineContext.Provider key={resetKey} input={quiz}>
			<RapidQuizViewerBody
				quiz={quiz}
				locale={locale}
				surface={surface}
				onAskAi={onAskAi}
				onAnswerQuestion={onAnswerQuestion}
				onCompleteQuiz={onCompleteQuiz}
			/>
		</RapidQuizMachineContext.Provider>
	)
}
