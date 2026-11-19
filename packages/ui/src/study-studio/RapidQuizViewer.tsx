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
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { cn } from "../lib/utils"
import { StemMarkdownRenderer } from "../stem/StemMarkdownRenderer"

export interface RapidQuizViewerProps {
	readonly resetKey: string
	readonly quiz: RapidQuizDeck
	readonly locale?: "vi" | "en" | undefined
	readonly surface?: StudyStudioSurface | undefined
	readonly onAskAi?: ((item: RapidQuizItem) => void) | undefined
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
			`Bạn trả lời đúng ${score} / ${total} câu hỏi nhanh.`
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
			`You answered ${score} / ${total} rapid checks correctly.`
	}
} as const

type RapidQuizCopy = (typeof COPY)[keyof typeof COPY]

function RapidQuizCompletedView({
	score,
	total,
	copy,
	surface,
	onRetry
}: {
	readonly score: number
	readonly total: number
	readonly copy: RapidQuizCopy
	readonly surface: StudyStudioSurface
	readonly onRetry: () => void
}) {
	return (
		<div
			data-slot="rapid-quiz-viewer"
			data-state="finished"
			data-surface={surface}
			className={
				surface === "canvas"
					? "mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl border border-border/90 bg-card/95 p-8 text-center shadow-lg backdrop-blur-sm"
					: "mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded border-2 border-border bg-card p-8 text-center"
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
			<Button
				type="button"
				variant="default"
				size="sm"
				data-slot="rapid-quiz-retry"
				onClick={onRetry}
			>
				<RotateCcw className="mr-1.5 size-4" />
				{copy.retry}
			</Button>
		</div>
	)
}

function RapidQuizOptionRow({
	letter,
	optIdx,
	optionText,
	answered,
	isRight,
	isPicked,
	surface,
	onSelect
}: {
	readonly letter: string
	readonly optIdx: number
	readonly optionText: string
	readonly answered: boolean
	readonly isRight: boolean
	readonly isPicked: boolean
	readonly surface: StudyStudioSurface
	readonly onSelect: () => void
}) {
	const stateClass = !answered
		? "border-border bg-background"
		: isRight
			? "border-emerald-500/60 bg-emerald-500/10 text-foreground"
			: isPicked
				? "border-destructive/60 bg-destructive/10 text-foreground"
				: "border-border bg-background"

	const badgeVariant =
		answered && isRight
			? "default"
			: answered && isPicked
				? "destructive"
				: "outline"

	return (
		<button
			type="button"
			role="radio"
			aria-checked={isPicked}
			disabled={answered}
			data-slot={`rapid-quiz-option-${optIdx}`}
			onClick={onSelect}
			className={cn(
				"flex cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors outline-none",
				surface === "canvas" ? "rounded-xl border" : "rounded border-2",
				"hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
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
				<CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
			) : null}
			{answered && isPicked && !isRight ? (
				<XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
			) : null}
		</button>
	)
}

function RapidQuizFeedbackOrHint({
	answered,
	isChoiceCorrect,
	showHint,
	copy,
	surface,
	explanationMarkdown,
	hintMarkdown,
	onToggleHint
}: {
	readonly answered: boolean
	readonly isChoiceCorrect: boolean
	readonly showHint: boolean
	readonly copy: RapidQuizCopy
	readonly surface: StudyStudioSurface
	readonly explanationMarkdown: string
	readonly hintMarkdown: string
	readonly onToggleHint: () => void
}) {
	const radiusClass = surface === "canvas" ? "rounded-xl" : "rounded"

	if (answered) {
		return (
			<div
				data-slot="rapid-quiz-explanation"
				className={cn(
					"space-y-1.5 border border-border bg-muted/50 p-3.5 text-sm",
					radiusClass
				)}
			>
				<p
					className={cn(
						"font-bold",
						isChoiceCorrect ? "text-emerald-600" : "text-destructive"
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
				<Lightbulb className="mr-1.5 size-3.5 text-amber-500" />
				{showHint ? copy.hideHint : copy.showHint}
			</Button>
			{showHint ? (
				<div
					data-slot="rapid-quiz-hint-box"
					className={cn(
						"border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-relaxed text-foreground",
						radiusClass
					)}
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
	onCompleteQuiz
}: {
	readonly quiz: RapidQuizDeck
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly onAskAi?: ((item: RapidQuizItem) => void) | undefined
	readonly onCompleteQuiz?:
		| ((payload: { readonly score: number; readonly total: number }) => void)
		| undefined
}) {
	const copy = COPY[locale]
	const isCanvas = surface === "canvas"
	const total = quiz.questions.length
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
		return (
			<RapidQuizCompletedView
				score={score}
				total={total}
				copy={copy}
				surface={surface}
				onRetry={() => send(RapidQuizEvents.RestartQuiz())}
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
					? "mx-auto flex w-full max-w-2xl flex-col gap-4 rounded-2xl border border-border/90 bg-card/95 p-6 shadow-lg backdrop-blur-sm sm:p-7"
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
							<Sparkles className="mr-1 size-3.5" />
							{copy.askAi}
						</Button>
					) : null}
				</div>
				<div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
					<div
						className="h-full rounded-full bg-primary transition-[width] duration-300"
						style={{
							width: `${Math.round(((index + 1) / Math.max(1, total)) * 100)}%`
						}}
					/>
				</div>
			</div>

			<div className="text-base font-semibold leading-snug text-foreground">
				<StemMarkdownRenderer markdown={currentQuestion.promptMarkdown} />
			</div>

			<div
				role="radiogroup"
				aria-label={currentQuestion.promptMarkdown}
				className="flex flex-col gap-2"
			>
				{currentQuestion.options.map((optionText, optIdx) => {
					const letter = LETTERS[optIdx] ?? String(optIdx + 1)
					return (
						<RapidQuizOptionRow
							key={letter}
							letter={letter}
							optIdx={optIdx}
							optionText={optionText}
							answered={answered}
							isRight={optIdx === currentQuestion.correctIndex}
							isPicked={optIdx === chosen}
							surface={surface}
							onSelect={() =>
								send(RapidQuizEvents.SelectOption({ optionIndex: optIdx }))
							}
						/>
					)
				})}
			</div>

			<RapidQuizFeedbackOrHint
				answered={answered}
				isChoiceCorrect={chosen === currentQuestion.correctIndex}
				showHint={showHint}
				copy={copy}
				surface={surface}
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
	onCompleteQuiz
}: RapidQuizViewerProps) {
	return (
		<RapidQuizMachineContext.Provider key={resetKey} input={quiz}>
			<RapidQuizViewerBody
				quiz={quiz}
				locale={locale}
				surface={surface}
				onAskAi={onAskAi}
				onCompleteQuiz={onCompleteQuiz}
			/>
		</RapidQuizMachineContext.Provider>
	)
}
