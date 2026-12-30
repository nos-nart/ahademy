import {
	evaluateExamSubmissionFeedback,
	ExamQuestion,
	ExamQuestionAnswer,
	ExamSimulatorEvents,
	ExamSimulatorMachine,
	type ExamSubmissionFeedback,
	formatSubjectLabel,
	getExamPaperSectionHeading,
	getExamQuestionPartKind,
	getExamQuestionSectionNumber,
	type MockExam,
	normalizeExamScoreOutOf10,
	partitionExamQuestionsByPart,
	type QuestionAiCoachingRequest,
	QuestionId,
	type StudentExamAttemptSummary,
	type TutorCoachingStyle,
	validateThptPart3GridInput
} from "@ahademy/domain"
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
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
import {
	ArrowLeft,
	Award,
	BookmarkCheck,
	BookOpen,
	Clock,
	Compass,
	Flag,
	HeartHandshake,
	Layers,
	LayoutGrid,
	PenTool,
	RefreshCw,
	ShieldCheck,
	Sparkles,
	TrendingUp,
	Users,
	X
} from "lucide-react"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { BackwardStepperDrill } from "./BackwardStepperDrill"
import { ExamWhiteboardScratchpad } from "./domains/curriculum/study-studio/ExamWhiteboardScratchpad"
import { ExamLibraryView } from "./domains/exam/ExamLibraryView"
import {
	ExamScoreDeltaBadge,
	ExamScoreProgressBar,
	formatDecimalScore
} from "./domains/exam/exam-score-ui"
import {
	type ExamStrategyItem,
	getExamPhaseSpotlight,
	getExamStrategyItems,
	resolveExamStrategyPhase
} from "./domains/exam/exam-strategies"
import { type AhademyLocale, type I18nMessages, useI18n } from "./i18n"
import { MachineAtoms } from "./shared/atom-runtime"
import {
	EMPTY_PROGRESS_VIEW_DATA,
	formatSubmittedAnswerLabel,
	recordSubmittedExamAsCommunityVotesInAtoms,
	recordSubmittedExamInProgressAtoms,
	useAhademyAtomRegistry,
	useStudentProgressResult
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
				.map((stmt, idx) => `${labels[idx] ?? "a"}:${stmt.isTrue ? trueLabel : falseLabel}`)
				.join(", ")
		},
		ShortResponseQuestion: (sr) => String(sr.expectedNumericAnswer)
	})
}

export type ExamAttemptMode = "practice" | "challenge"

export type ExamQuestionAiRequest = QuestionAiCoachingRequest

const ExamMachineContext = createMachineContext(({ input }: { readonly input: MockExam }) =>
	MachineAtoms.make(ExamSimulatorMachine, input)
)

function QuestionAiCoachingBar({
	question,
	onAskAiAboutQuestion
}: {
	readonly question: ExamQuestion
	readonly onAskAiAboutQuestion?: ((request: ExamQuestionAiRequest) => void) | undefined
}) {
	const { locale, t } = useI18n()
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
			className="group rounded-sm border border-border/75 bg-muted/20 px-3.5 py-2.5"
		>
			<summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-foreground select-none">
				<span className="inline-flex items-center gap-1.5 text-accent-ink">
					<Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
					<span>{t.exam.askAiTrigger}</span>
				</span>
				<span className="text-[11px] font-normal text-muted-foreground group-open:hidden">
					Gợi ý từng bước • ELI5 • Lời giải tham khảo
				</span>
			</summary>

			<div className="mt-3 space-y-3 border-t border-border/65 pt-3">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap gap-1.5">
						<Button
							type="button"
							size="xs"
							variant="outline"
							data-slot="ask-ai-step-hint"
							onClick={() => triggerAi("step_by_step_hint")}
						>
							Gợi ý từng bước (không lộ đáp án)
						</Button>
						<Button
							type="button"
							size="xs"
							variant="outline"
							data-slot="ask-ai-eli5"
							onClick={() => triggerAi("eli5")}
						>
							Giải thích dễ hiểu (ELI5)
						</Button>
						<Button
							type="button"
							size="xs"
							variant="outline"
							data-slot="ask-ai-formula"
							onClick={() => triggerAi("formula_deep_dive")}
						>
							Giải thích chi tiết công thức
						</Button>
					</div>
					<Button
						type="button"
						size="xs"
						variant="ghost"
						data-slot="toggle-reference-solution"
						onClick={() => setShowReferenceSolution((prev) => !prev)}
					>
						{showReferenceSolution ? "Ẩn lời giải tham khảo" : "Xem lời giải tham khảo"}
					</Button>
				</div>

				{showReferenceSolution ? (
					<div
						data-slot="question-reference-solution"
						className="space-y-1.5 rounded-sm border border-border/75 bg-card p-3.5 text-sm"
					>
						<p className="text-xs font-semibold text-muted-foreground">
							Lời giải tham khảo của giáo viên
						</p>
						<StemMarkdownRenderer markdown={question.explanationMarkdown} locale={locale} />
					</div>
				) : null}
			</div>
		</details>
	)
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const
const OPTION_INDICES = [0, 1, 2, 3] as const
const STATEMENT_KEYS = ["a", "b", "c", "d"] as const

function resolveCountdownTone(remainingSeconds: number): {
	readonly containerClass: string
	readonly iconClass: string
	readonly barClass: string
} {
	if (remainingSeconds <= 60) {
		return {
			containerClass: "border-destructive/70 bg-destructive/12 text-destructive",
			iconClass: "text-destructive",
			barClass: "bg-destructive"
		}
	}
	if (remainingSeconds <= 300) {
		return {
			containerClass: "border-amber-600/60 bg-amber-500/15 text-amber-900 dark:text-amber-100",
			iconClass: "text-amber-700 dark:text-amber-300",
			barClass: "bg-amber-600"
		}
	}
	if (remainingSeconds <= 900) {
		return {
			containerClass: "border-amber-500/45 bg-amber-500/10 text-amber-800 dark:text-amber-200",
			iconClass: "text-amber-700 dark:text-amber-300",
			barClass: "bg-amber-500"
		}
	}
	return {
		containerClass: "border-border/80 bg-muted/40 text-foreground",
		iconClass: "text-primary",
		barClass: "bg-primary"
	}
}

function resolveSectionScoringHint(question: ExamQuestion, examCopy: I18nMessages["exam"]): string {
	switch (getExamQuestionPartKind(question)) {
		case "part1":
			return examCopy.part1ScoringHint
		case "part2":
			return examCopy.part2ScoringHint
		case "part3":
			return examCopy.part3ScoringHint
	}
}

function StrategyItemIcon({ icon }: { readonly icon: ExamStrategyItem["icon"] }) {
	const iconClass = "mt-0.5 size-3.5 shrink-0 text-primary"
	switch (icon) {
		case "layers":
			return <Layers className={iconClass} aria-hidden="true" />
		case "bookmark":
			return <BookmarkCheck className={iconClass} aria-hidden="true" />
		case "pencil":
			return <PenTool className={iconClass} aria-hidden="true" />
		case "refresh":
			return <RefreshCw className={iconClass} aria-hidden="true" />
		case "sparkles":
			return <Sparkles className={iconClass} aria-hidden="true" />
		case "shield":
			return <ShieldCheck className={iconClass} aria-hidden="true" />
	}
}

function ExamStickyCommandBar({
	exam,
	mode,
	activeQuestionId,
	answeredCount,
	remainingSeconds,
	flaggedQuestionIdSet,
	examCopy,
	onSubmitExam
}: {
	readonly exam: MockExam
	readonly mode: ExamAttemptMode
	readonly activeQuestionId: QuestionId
	readonly answeredCount: number
	readonly remainingSeconds: number
	readonly flaggedQuestionIdSet: ReadonlySet<QuestionId>
	readonly examCopy: I18nMessages["exam"]
	readonly onSubmitExam: () => void
}) {
	const minutes = Math.floor(remainingSeconds / 60)
	const seconds = remainingSeconds % 60
	const countdownDigits = `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`
	const tone = resolveCountdownTone(remainingSeconds)
	const remainingPercent =
		exam.durationSeconds > 0
			? Math.max(0, Math.min(100, (remainingSeconds / exam.durationSeconds) * 100))
			: 0
	const activeQuestionOrder = Math.max(
		1,
		exam.questions.findIndex((q) => q.questionId === activeQuestionId) + 1
	)

	return (
		<div
			data-slot="exam-sticky-bar"
			className="sticky top-14 z-30 overflow-hidden rounded border border-border/80 bg-card/95 backdrop-blur-md"
		>
			<div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
				<div className="flex flex-wrap items-center gap-3">
					<div
						data-slot="exam-countdown-badge"
						aria-label={examCopy.timeRemainingAria}
						className={`inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 transition-colors duration-200 ${tone.containerClass}`}
					>
						<Clock className={`size-5 shrink-0 ${tone.iconClass}`} aria-hidden="true" />
						<span className="text-2xl font-semibold leading-none tracking-tight tabular-nums">
							{countdownDigits}
						</span>
					</div>

					<div className="flex flex-wrap items-center gap-2.5">
						<span className="text-xs font-medium tabular-nums text-foreground">
							{examCopy.answeredProgressFormat(answeredCount, exam.questions.length)}
						</span>
						{flaggedQuestionIdSet.size > 0 ? (
							<span className="inline-flex items-center gap-1 rounded-sm border border-amber-500/45 bg-amber-500/10 px-2 py-0.5 text-xs font-medium tabular-nums text-amber-800 dark:text-amber-200">
								<Flag className="size-3 shrink-0" aria-hidden="true" />
								<span>{examCopy.flaggedCountFormat(flaggedQuestionIdSet.size)}</span>
							</span>
						) : null}
						{mode === "challenge" ? (
							<Badge variant="secondary" data-slot="challenge-mode-notice">
								{examCopy.challengeNotice}
							</Badge>
						) : null}
					</div>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<UiDrawer.Root side="right">
						<UiDrawer.Trigger
							data-slot="exam-scratchpad-drawer-trigger"
							className="inline-flex min-h-8 items-center gap-1.5 rounded border border-border/80 bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors duration-150 hover:border-primary-border hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							<PenTool className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
							<span>{examCopy.whiteboardToggleShow}</span>
						</UiDrawer.Trigger>
						<UiDrawer.Content className="w-[min(52rem,96vw)] border-l border-border/90 bg-background">
							<UiDrawer.Header className="border-b border-border/80 bg-card px-5 py-3">
								<div className="flex min-w-0 items-center gap-2.5">
									<PenTool className="size-4 shrink-0 text-primary" aria-hidden="true" />
									<div className="min-w-0">
										<UiDrawer.Title className="font-sans text-base font-semibold tracking-tight text-foreground">
											{examCopy.whiteboardSheetTitle}
										</UiDrawer.Title>
										<UiDrawer.Description className="truncate text-xs text-muted-foreground">
											{examCopy.whiteboardQuestionCounterFormat(
												activeQuestionOrder,
												exam.questions.length
											)}{" "}
											· {examCopy.whiteboardSheetHint}
										</UiDrawer.Description>
									</div>
								</div>
								<UiDrawer.Close className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary-border hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
									<X className="size-3.5" aria-hidden="true" />
									<span>{examCopy.whiteboardSheetClose}</span>
								</UiDrawer.Close>
							</UiDrawer.Header>
							<div data-drawer-no-drag="" className="min-h-0 flex-1 overflow-hidden">
								<ExamWhiteboardScratchpad examId={exam.examId} questionId={activeQuestionId} />
							</div>
						</UiDrawer.Content>
					</UiDrawer.Root>
					<Button
						type="button"
						variant="default"
						size="sm"
						data-slot="exam-submit-trigger"
						onClick={onSubmitExam}
					>
						{examCopy.submitButton}
					</Button>
				</div>
			</div>

			<div className="h-1 w-full bg-muted/60">
				<div
					className={`h-full transition-[width,background-color] duration-300 ease-out ${tone.barClass}`}
					style={{ width: `${remainingPercent}%` }}
				/>
			</div>
		</div>
	)
}

function ExamSideRail({
	exam,
	activeQuestionId,
	answeredCount,
	remainingSeconds,
	flaggedQuestionIdSet,
	answerByQuestionId,
	examCopy,
	onSelectQuestion
}: {
	readonly exam: MockExam
	readonly activeQuestionId: QuestionId
	readonly answeredCount: number
	readonly remainingSeconds: number
	readonly flaggedQuestionIdSet: ReadonlySet<QuestionId>
	readonly answerByQuestionId: ReadonlyMap<QuestionId, ExamQuestionAnswer>
	readonly examCopy: I18nMessages["exam"]
	readonly onSelectQuestion: (questionId: QuestionId) => void
}) {
	const showSourcesAtom = useMemo(() => Atom.make(false), [])
	const [showSources, setShowSources] = useAtom(showSourcesAtom)
	const unansweredCount = Math.max(0, exam.questions.length - answeredCount)
	const strategyPhase = resolveExamStrategyPhase({
		remainingSeconds,
		durationSeconds: exam.durationSeconds,
		answeredCount,
		totalQuestions: exam.questions.length,
		flaggedCount: flaggedQuestionIdSet.size
	})
	const phaseSpotlight = getExamPhaseSpotlight(strategyPhase, examCopy)
	const hasPart2Or3 = exam.questions.some(
		(question) => getExamQuestionPartKind(question) !== "part1"
	)
	const strategyItems = getExamStrategyItems(examCopy, hasPart2Or3)

	return (
		<aside
			aria-label={examCopy.paletteTitle}
			className="order-1 min-w-0 lg:order-2 lg:sticky lg:top-[8.75rem] lg:max-h-[calc(100dvh-9.75rem)] lg:overflow-y-auto"
		>
			<div className="rounded border border-border/80 bg-card">
				<Accordion multiple defaultValue={["palette", "strategy"]}>
					<AccordionItem value="palette" data-slot="exam-question-palette-accordion">
						<AccordionTrigger className="gap-2 px-4 py-3 text-sm font-semibold hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
							<span className="flex min-w-0 flex-1 items-center justify-between gap-2">
								<span className="inline-flex items-center gap-2 text-foreground">
									<LayoutGrid className="size-4 shrink-0 text-primary" aria-hidden="true" />
									<span>{examCopy.paletteTitle}</span>
								</span>
								<span className="text-xs font-normal tabular-nums text-muted-foreground">
									({answeredCount}/{exam.questions.length})
								</span>
							</span>
						</AccordionTrigger>
						<AccordionContent className="px-4">
							<div className="grid grid-cols-4 gap-1.5" aria-label={examCopy.paletteTitle}>
								{exam.questions.map((q, idx) => {
									const isCurrent = q.questionId === activeQuestionId
									const isQuestionFlagged = flaggedQuestionIdSet.has(q.questionId)
									const isAnswered = answerByQuestionId.has(q.questionId)
									const tileToneClass = isCurrent
										? "border-primary-border bg-primary font-semibold text-primary-foreground"
										: isAnswered
											? "border-primary-border/35 bg-primary/10 font-medium text-foreground hover:border-primary-border/70"
											: "border-border/80 bg-background text-muted-foreground hover:border-primary-border/50 hover:text-foreground"

									return (
										<button
											key={q.questionId}
											type="button"
											aria-current={isCurrent ? "true" : undefined}
											className={`relative inline-flex min-h-8 items-center justify-center rounded-sm border px-1.5 py-1 text-xs tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tileToneClass}`}
											onClick={() => onSelectQuestion(q.questionId)}
										>
											<span>
												{examCopy.questionPrefix} {idx + 1}
											</span>
											{isQuestionFlagged ? (
												<Flag
													className={`absolute top-0.5 right-0.5 size-2.5 ${
														isCurrent ? "text-amber-200" : "text-amber-600 dark:text-amber-400"
													}`}
													aria-hidden="true"
												/>
											) : null}
										</button>
									)
								})}
							</div>

							<div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border/50 pt-2.5 text-[11px] text-muted-foreground">
								<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
									<span className="inline-flex items-center gap-1.5">
										<span
											className="inline-block size-2.5 rounded-sm bg-primary"
											aria-hidden="true"
										/>
										<span>{examCopy.paletteLegendCurrent}</span>
									</span>
									<span className="inline-flex items-center gap-1.5">
										<span
											className="inline-block size-2.5 rounded-sm border border-primary-border/40 bg-primary/15"
											aria-hidden="true"
										/>
										<span>{examCopy.paletteLegendAnswered}</span>
									</span>
									<span className="inline-flex items-center gap-1.5">
										<Flag
											className="size-2.5 text-amber-600 dark:text-amber-400"
											aria-hidden="true"
										/>
										<span>{examCopy.paletteLegendFlagged}</span>
									</span>
								</div>
								<span
									className={`tabular-nums ${unansweredCount > 0 ? "font-medium text-foreground" : "text-muted-foreground"}`}
								>
									{examCopy.paletteUnansweredCountFormat(unansweredCount)}
								</span>
							</div>
						</AccordionContent>
					</AccordionItem>

					<AccordionItem
						value="strategy"
						data-slot="exam-strategy-guide-accordion"
						className="border-b-0"
					>
						<AccordionTrigger className="gap-2 px-4 py-3 text-sm font-semibold hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
							<span className="inline-flex items-center gap-2 text-foreground">
								<Compass className="size-4 shrink-0 text-primary" aria-hidden="true" />
								<span>{examCopy.strategyPanelTitle}</span>
							</span>
						</AccordionTrigger>
						<AccordionContent className="px-4">
							<div
								data-slot="exam-strategy-phase-spotlight"
								className="rounded-sm border border-primary-border/30 bg-primary/6 px-3 py-2.5"
							>
								<p className="text-xs font-semibold text-accent-ink">{phaseSpotlight.label}</p>
								<p className="mt-1 text-xs leading-relaxed text-foreground">
									{phaseSpotlight.body}
								</p>
							</div>

							<ul data-slot="exam-strategy-list" className="mt-3 divide-y divide-border/50">
								{strategyItems.map((item) => (
									<li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
										<div className="flex items-start gap-2.5">
											<StrategyItemIcon icon={item.icon} />
											<div className="min-w-0 flex-1 space-y-1">
												<p className="text-xs font-semibold leading-snug text-foreground">
													{item.title}
												</p>
												<p className="text-xs leading-relaxed text-muted-foreground">
													{item.summary}
												</p>
												{showSources ? (
													<div className="mt-1.5 space-y-0.5 rounded-sm bg-muted/40 px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
														<p>{item.evidence}</p>
														<p className="font-medium text-foreground">{item.citation}</p>
													</div>
												) : null}
											</div>
										</div>
									</li>
								))}
							</ul>

							<div className="mt-3 border-t border-border/50 pt-2.5">
								<button
									type="button"
									data-slot="toggle-strategy-sources-btn"
									aria-expanded={showSources}
									className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-ink transition-colors duration-150 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
									onClick={() => setShowSources((prev) => !prev)}
								>
									<BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
									<span>
										{showSources ? examCopy.strategyHideSources : examCopy.strategyShowSources}
									</span>
								</button>
							</div>
						</AccordionContent>
					</AccordionItem>
				</Accordion>
			</div>
		</aside>
	)
}

function ExamPaperHeader({
	exam,
	locale,
	examCopy,
	sanitizedPageImages,
	showPdfPages,
	onTogglePdfPages
}: {
	readonly exam: MockExam
	readonly locale: AhademyLocale
	readonly examCopy: I18nMessages["exam"]
	readonly sanitizedPageImages: ReadonlyArray<string>
	readonly showPdfPages: boolean
	readonly onTogglePdfPages: () => void
}) {
	return (
		<>
			<header className="mb-7 border-b border-border/80 pb-5 text-center">
				<h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
					{exam.title}
				</h2>
				<p className="mt-1.5 text-sm tabular-nums text-muted-foreground">
					{examCopy.paperSubtitleFormat(
						formatSubjectLabel(exam.subject, locale),
						Math.round(exam.durationSeconds / 60),
						exam.questions.length
					)}
				</p>
				{sanitizedPageImages.length > 0 ? (
					<div className="mt-3.5 flex justify-center">
						<Button
							type="button"
							size="xs"
							variant="outline"
							data-slot="toggle-pdf-pages-preview"
							onClick={onTogglePdfPages}
						>
							{showPdfPages
								? "Ẩn trang đề gốc PDF"
								: `Xem trang đề gốc PDF (${String(sanitizedPageImages.length)} trang)`}
						</Button>
					</div>
				) : null}
			</header>

			{sanitizedPageImages.length > 0 && showPdfPages ? (
				<div data-slot="pdf-exam-pages" className="mb-7 space-y-4 border-b border-border/80 pb-6">
					{sanitizedPageImages.map((pageUrl, pageIdx) => (
						<img
							key={`student-pdf-page-${String(pageIdx + 1)}`}
							src={pageUrl}
							alt={`Trang đề thi PDF ${String(pageIdx + 1)}`}
							className="mx-auto max-w-full rounded-sm border border-border/80"
						/>
					))}
				</div>
			) : null}
		</>
	)
}

function getTrueFalseChoices(
	existingAnswer: ExamQuestionAnswer | undefined
): readonly [boolean | null, boolean | null, boolean | null, boolean | null] {
	if (existingAnswer === undefined) {
		return [null, null, null, null]
	}
	return ExamQuestionAnswer.match(existingAnswer, {
		TrueFalseClusterAnswer: (a) => a.choices,
		MultipleChoiceAnswer: () => [null, null, null, null] as const,
		ShortResponseAnswer: () => [null, null, null, null] as const
	})
}

function getSelectedMcqIndex(existingAnswer: ExamQuestionAnswer | undefined): number | undefined {
	if (existingAnswer === undefined) {
		return undefined
	}
	return ExamQuestionAnswer.match(existingAnswer, {
		MultipleChoiceAnswer: (a) => a.selectedOptionIndex,
		TrueFalseClusterAnswer: () => undefined,
		ShortResponseAnswer: () => undefined
	})
}

function getShortAnswerRawText(existingAnswer: ExamQuestionAnswer | undefined): string {
	if (existingAnswer === undefined) {
		return ""
	}
	return ExamQuestionAnswer.match(existingAnswer, {
		ShortResponseAnswer: (a) => a.rawText,
		MultipleChoiceAnswer: () => "",
		TrueFalseClusterAnswer: () => ""
	})
}

function ExamQuestionAnswerInput({
	question,
	existingAnswer,
	locale,
	examCopy,
	conceptReaderCopy,
	onAnswer
}: {
	readonly question: ExamQuestion
	readonly existingAnswer: ExamQuestionAnswer | undefined
	readonly locale: AhademyLocale
	readonly examCopy: I18nMessages["exam"]
	readonly conceptReaderCopy: I18nMessages["conceptReader"]
	readonly onAnswer: (answer: ExamQuestionAnswer) => void
}) {
	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: (mc) => {
			const selectedOptionIndex = getSelectedMcqIndex(existingAnswer)
			return (
				<div className="grid gap-2.5 sm:grid-cols-2">
					{mc.options.map((optionText, idx) => {
						const isSelected = selectedOptionIndex === idx
						const letter = OPTION_LETTERS[idx] ?? "A"
						return (
							<button
								key={`${mc.questionId}-opt-${idx}`}
								type="button"
								aria-pressed={isSelected}
								className={`flex min-h-11 w-full items-start gap-2.5 rounded-sm border px-3.5 py-2.5 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
									isSelected
										? "border-primary-border bg-primary/10 text-foreground ring-1 ring-inset ring-primary-border/40"
										: "border-border/80 bg-background text-foreground hover:border-primary-border/60 hover:bg-muted/35"
								}`}
								onClick={() =>
									onAnswer({
										_tag: "MultipleChoiceAnswer",
										questionId: mc.questionId,
										selectedOptionIndex: OPTION_INDICES[idx] ?? 0
									})
								}
							>
								<span
									className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-xs font-semibold tabular-nums transition-colors duration-150 ${
										isSelected
											? "bg-primary text-primary-foreground"
											: "border border-border/80 bg-muted/50 text-foreground"
									}`}
								>
									{letter}.
								</span>
								<div className="min-w-0 flex-1 pt-0.5 leading-snug">
									<StemMarkdownRenderer markdown={optionText} locale={locale} />
								</div>
							</button>
						)
					})}
				</div>
			)
		},
		TrueFalseClusterQuestion: (tf) => {
			const tfChoices = getTrueFalseChoices(existingAnswer)
			const handleChoice = (stmtIdx: number, choiceValue: boolean) => {
				const currentChoice = tfChoices[stmtIdx]
				const newChoices: [boolean | null, boolean | null, boolean | null, boolean | null] = [
					tfChoices[0],
					tfChoices[1],
					tfChoices[2],
					tfChoices[3]
				]
				newChoices[stmtIdx] = currentChoice === choiceValue ? null : choiceValue
				onAnswer({
					_tag: "TrueFalseClusterAnswer",
					questionId: tf.questionId,
					choices: newChoices
				})
			}
			return (
				<div className="divide-y divide-border/50 rounded-sm border border-border/75 bg-background">
					{tf.statements.map((stmt, stmtIdx) => {
						const currentChoice = tfChoices[stmtIdx]
						const stmtKey = STATEMENT_KEYS[stmtIdx] ?? "a"
						return (
							<div
								key={`${tf.questionId}-stmt-${stmtIdx}`}
								className="flex flex-wrap items-center justify-between gap-4 px-3.5 py-2.5"
							>
								<div className="flex min-w-0 flex-1 items-baseline gap-2.5 text-sm">
									<span className="shrink-0 font-semibold text-foreground">{stmtKey})</span>
									<div className="min-w-0 flex-1 leading-relaxed">
										<StemMarkdownRenderer markdown={stmt.textMarkdown} locale={locale} />
									</div>
								</div>
								<div className="flex shrink-0 items-center gap-1.5">
									<button
										type="button"
										aria-pressed={currentChoice === true}
										className={`inline-flex min-h-7 items-center justify-center rounded-sm border px-3 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
											currentChoice === true
												? "border-emerald-600/40 bg-emerald-500/15 text-emerald-800 ring-1 ring-inset ring-emerald-600/40 dark:border-emerald-500/60 dark:bg-emerald-500/25 dark:text-emerald-200 dark:ring-emerald-500/60"
												: "border-border/80 bg-background text-muted-foreground hover:border-emerald-600/40 hover:text-foreground"
										}`}
										onClick={() => handleChoice(stmtIdx, true)}
									>
										{examCopy.trueButton}
									</button>
									<button
										type="button"
										aria-pressed={currentChoice === false}
										className={`inline-flex min-h-7 items-center justify-center rounded-sm border px-3 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
											currentChoice === false
												? "border-rose-600/35 bg-rose-500/12 text-rose-800 ring-1 ring-inset ring-rose-600/35 dark:border-rose-500/60 dark:bg-rose-500/25 dark:text-rose-200 dark:ring-rose-500/60"
												: "border-border/80 bg-background text-muted-foreground hover:border-rose-600/35 hover:text-foreground"
										}`}
										onClick={() => handleChoice(stmtIdx, false)}
									>
										{examCopy.falseButton}
									</button>
								</div>
							</div>
						)
					})}
				</div>
			)
		},
		ShortResponseQuestion: (sr) => {
			const rawVal = getShortAnswerRawText(existingAnswer)
			const gridValidation = validateThptPart3GridInput(rawVal)
			const dispatchShortAnswer = (rawText: string) =>
				onAnswer({
					_tag: "ShortResponseAnswer",
					questionId: sr.questionId,
					rawText
				})
			return (
				<div className="max-w-xs space-y-1.5">
					<Input
						key={sr.questionId}
						variant="outline"
						data-slot="exam-short-answer-input"
						inputMode="decimal"
						className="h-10 font-mono text-sm tabular-nums"
						aria-label={examCopy.shortAnswerAria}
						placeholder={examCopy.shortAnswerPlaceholder}
						defaultValue={rawVal}
						onChange={(event) => dispatchShortAnswer(event.currentTarget.value)}
						onBlur={(event) => dispatchShortAnswer(event.currentTarget.value)}
					/>
					{rawVal.trim().length > 0 ? (
						<p
							data-slot="part3-grid-hint"
							className={
								gridValidation.isValid
									? "text-xs text-muted-foreground"
									: "text-xs font-medium text-destructive"
							}
						>
							{gridValidation.isValid
								? conceptReaderCopy.part3GridValid
								: gridValidation.reason === "exceeds_4_chars"
									? conceptReaderCopy.part3GridTooLong
									: conceptReaderCopy.part3GridInvalid}
						</p>
					) : null}
				</div>
			)
		}
	})
}

function ExamQuestionCard({
	question,
	sectionNumber,
	showSectionHeader,
	isFlagged,
	existingAnswer,
	mode,
	locale,
	examCopy,
	conceptReaderCopy,
	onFlagQuestion,
	onAnswerQuestion,
	onAskAiAboutQuestion
}: {
	readonly question: ExamQuestion
	readonly sectionNumber: number
	readonly showSectionHeader: boolean
	readonly isFlagged: boolean
	readonly existingAnswer: ExamQuestionAnswer | undefined
	readonly mode: ExamAttemptMode
	readonly locale: AhademyLocale
	readonly examCopy: I18nMessages["exam"]
	readonly conceptReaderCopy: I18nMessages["conceptReader"]
	readonly onFlagQuestion: () => void
	readonly onAnswerQuestion: (answer: ExamQuestionAnswer) => void
	readonly onAskAiAboutQuestion?: ((request: ExamQuestionAiRequest) => void) | undefined
}) {
	return (
		<div
			id={`exam-question-${question.questionId}`}
			data-slot="paper-question-item"
			className="scroll-mt-36 min-w-0 py-6 first:pt-0 last:pb-0"
		>
			{showSectionHeader ? (
				<div
					data-slot="paper-section-header"
					className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-border/75 pb-2.5"
				>
					<h3 className="text-sm font-semibold text-foreground">
						{getExamPaperSectionHeading(question)}
					</h3>
					<span className="text-xs text-muted-foreground">
						{resolveSectionScoringHint(question, examCopy)}
					</span>
				</div>
			) : null}

			<div className="space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="flex min-w-0 flex-1 items-baseline gap-2">
						<span className="shrink-0 font-semibold tabular-nums text-foreground">
							{examCopy.questionPrefix} {sectionNumber}.
						</span>
						<div className="min-w-0 flex-1 text-[15px] leading-relaxed text-foreground">
							<StemMarkdownRenderer markdown={question.promptMarkdown} locale={locale} />
						</div>
					</div>
					<Button
						type="button"
						variant="outline"
						size="xs"
						className={
							isFlagged
								? "border-amber-500/50 bg-amber-500/12 text-amber-800 hover:bg-amber-500/20 dark:text-amber-200"
								: "text-muted-foreground"
						}
						onClick={onFlagQuestion}
					>
						<Flag className="size-3 shrink-0" aria-hidden="true" />
						<span>{isFlagged ? examCopy.flagActive : examCopy.flagInactive}</span>
					</Button>
				</div>

				<ExamQuestionAnswerInput
					question={question}
					existingAnswer={existingAnswer}
					locale={locale}
					examCopy={examCopy}
					conceptReaderCopy={conceptReaderCopy}
					onAnswer={onAnswerQuestion}
				/>

				{mode === "practice" ? (
					<QuestionAiCoachingBar question={question} onAskAiAboutQuestion={onAskAiAboutQuestion} />
				) : null}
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
	readonly answers: ReadonlyArray<ExamQuestionAnswer>
	readonly flaggedQuestionIds: ReadonlyArray<QuestionId>
	readonly remainingSeconds: number
	readonly onAskAiAboutQuestion?: ((request: ExamQuestionAiRequest) => void) | undefined
}) {
	const { locale, t } = useI18n()
	const machine = ExamMachineContext.useMachine()
	const send = useAtomSet(machine.send)
	const [showPdfPages, setShowPdfPages] = useState(false)

	const flaggedQuestionIdSet = useMemo(() => new Set(flaggedQuestionIds), [flaggedQuestionIds])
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
		if (remainingSeconds <= 300 && remainingSeconds > 60 && !announced5mRef.current) {
			announced5mRef.current = true
			announceStatus(t.exam.timeWarning5m, "polite")
		}
		if (remainingSeconds <= 60 && remainingSeconds > 0 && !announced1mRef.current) {
			announced1mRef.current = true
			announceStatus(t.exam.timeWarning1m, "assertive")
		}
	}, [remainingSeconds, t.exam.timeWarning1m, t.exam.timeWarning5m])

	const activeQuestion =
		exam.questions.find((q) => q.questionId === activeQuestionId) ?? exam.questions[0]

	if (!activeQuestion) {
		return null
	}

	const handleSelectQuestion = (questionId: QuestionId) => {
		send(ExamSimulatorEvents.SelectQuestion({ questionId }))
		if (typeof document !== "undefined") {
			document
				.getElementById(`exam-question-${questionId}`)
				?.scrollIntoView({ behavior: "smooth", block: "start" })
		}
	}

	return (
		<div className="space-y-5">
			<ExamStickyCommandBar
				exam={exam}
				mode={mode}
				activeQuestionId={activeQuestion.questionId}
				answeredCount={answerByQuestionId.size}
				remainingSeconds={remainingSeconds}
				flaggedQuestionIdSet={flaggedQuestionIdSet}
				examCopy={t.exam}
				onSubmitExam={() => send(ExamSimulatorEvents.SubmitExam())}
			/>

			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20.5rem]">
				<article
					data-slot="exam-paper-sheet"
					className="order-2 min-w-0 max-w-full rounded border border-border/80 bg-card px-5 py-6 sm:px-9 sm:py-8 lg:order-1"
				>
					<ExamPaperHeader
						exam={exam}
						locale={locale}
						examCopy={t.exam}
						sanitizedPageImages={sanitizedPageImages}
						showPdfPages={showPdfPages}
						onTogglePdfPages={() => setShowPdfPages((prev) => !prev)}
					/>

					<div className="divide-y divide-border/60">
						{exam.questions.map((question, index) => {
							const prevQuestion = index > 0 ? exam.questions[index - 1] : undefined
							const showSectionHeader =
								prevQuestion === undefined ||
								getExamQuestionPartKind(prevQuestion) !== getExamQuestionPartKind(question)

							return (
								<ExamQuestionCard
									key={question.questionId}
									question={question}
									sectionNumber={getExamQuestionSectionNumber(exam.questions, index)}
									showSectionHeader={showSectionHeader}
									isFlagged={flaggedQuestionIdSet.has(question.questionId)}
									existingAnswer={answerByQuestionId.get(question.questionId)}
									mode={mode}
									locale={locale}
									examCopy={t.exam}
									conceptReaderCopy={t.conceptReader}
									onFlagQuestion={() =>
										send(
											ExamSimulatorEvents.FlagQuestion({
												questionId: question.questionId
											})
										)
									}
									onAnswerQuestion={(answer) =>
										send(ExamSimulatorEvents.AnswerQuestion({ answer }))
									}
									onAskAiAboutQuestion={onAskAiAboutQuestion}
								/>
							)
						})}
					</div>
				</article>

				<ExamSideRail
					exam={exam}
					activeQuestionId={activeQuestion.questionId}
					answeredCount={answerByQuestionId.size}
					remainingSeconds={remainingSeconds}
					flaggedQuestionIdSet={flaggedQuestionIdSet}
					answerByQuestionId={answerByQuestionId}
					examCopy={t.exam}
					onSelectQuestion={handleSelectQuestion}
				/>
			</div>
		</div>
	)
}

function computeExamTimerSyncAction(
	currentPath: string | undefined,
	targetRemaining: number,
	lastSentTargetRemaining: number
): {
	readonly tickDelta: number
	readonly shouldSetOverride: boolean
	readonly shouldFinalize: boolean
} {
	if (currentPath === "InProgress") {
		const delta = lastSentTargetRemaining - targetRemaining
		return {
			tickDelta: delta > 0 ? delta : 0,
			shouldSetOverride: false,
			shouldFinalize: false
		}
	}
	if (currentPath === "Submitting" || currentPath === "SyncingCheckpoint") {
		const delta = lastSentTargetRemaining - targetRemaining
		return {
			tickDelta: delta > 0 ? delta : 0,
			shouldSetOverride: true,
			shouldFinalize: targetRemaining === 0
		}
	}
	return {
		tickDelta: 0,
		shouldSetOverride: false,
		shouldFinalize: false
	}
}

function buildExamPartBreakdownRows(
	questions: MockExam["questions"],
	missedQuestionIds: ReadonlyArray<QuestionId>,
	examCopy: I18nMessages["exam"]
) {
	const missedSet = new Set(missedQuestionIds)
	const {
		part1: part1Questions,
		part2: part2Questions,
		part3: part3Questions
	} = partitionExamQuestionsByPart(questions)
	return [
		{
			label: examCopy.part1Label,
			total: part1Questions.length,
			correct: part1Questions.filter((q) => !missedSet.has(q.questionId)).length
		},
		{
			label: examCopy.part2Label,
			total: part2Questions.length,
			correct: part2Questions.filter((q) => !missedSet.has(q.questionId)).length
		},
		{
			label: examCopy.part3Label,
			total: part3Questions.length,
			correct: part3Questions.filter((q) => !missedSet.has(q.questionId)).length
		}
	].filter((row) => row.total > 0)
}

function ExamModeBar({
	mode,
	isExamRunning,
	hasOfficialAnswerKey,
	examCopy,
	onSelectMode
}: {
	readonly mode: ExamAttemptMode
	readonly isExamRunning: boolean
	readonly hasOfficialAnswerKey: boolean | undefined
	readonly examCopy: I18nMessages["exam"]
	readonly onSelectMode: (nextMode: ExamAttemptMode) => void
}) {
	const modeOptions: ReadonlyArray<{
		readonly id: ExamAttemptMode
		readonly label: string
	}> = [
		{ id: "practice", label: examCopy.modePractice },
		{ id: "challenge", label: examCopy.modeChallenge }
	]

	return (
		<div className="flex flex-wrap items-center justify-between gap-2.5">
			<div className="flex flex-wrap items-center gap-2.5">
				<div data-slot="exam-mode-switcher">
					<ButtonGroup aria-label={examCopy.modeAria} className="max-w-full flex-wrap">
						{modeOptions.map((option) => {
							const isActive = mode === option.id
							return (
								<Button
									key={option.id}
									type="button"
									size="sm"
									variant={isActive ? "default" : "secondary"}
									aria-pressed={isActive}
									disabled={isExamRunning && !isActive}
									className={isActive ? "z-[5]" : undefined}
									onClick={() => {
										if (!isExamRunning) {
											onSelectMode(option.id)
										}
									}}
								>
									{option.label}
								</Button>
							)
						})}
					</ButtonGroup>
				</div>
				{isExamRunning ? (
					<span data-slot="exam-mode-locked-notice" className="text-xs text-muted-foreground">
						{examCopy.modeLockedHint}
					</span>
				) : null}
			</div>
			{hasOfficialAnswerKey === false ? (
				<Badge variant="secondary" data-slot="no-official-answer-key-badge">
					{examCopy.noOfficialAnswerKeyBadge}
				</Badge>
			) : null}
		</div>
	)
}

function resolveFeedbackBannerContent(
	feedback: ExamSubmissionFeedback,
	examCopy: I18nMessages["exam"]
): {
	readonly title: string
	readonly body: string
	readonly containerClass: string
	readonly titleClass: string
} {
	const currentText = formatDecimalScore(feedback.currentScoreOutOf10)
	const bestText = formatDecimalScore(feedback.bestScoreOutOf10)
	const prevText =
		feedback.previousScoreOutOf10 !== undefined ? formatDecimalScore(feedback.previousScoreOutOf10) : "0"
	const deltaText =
		feedback.scoreDelta !== undefined ? formatDecimalScore(Math.abs(feedback.scoreDelta)) : "0"

	switch (feedback.kind) {
		case "improved_new_best":
			return {
				title: examCopy.feedbackImprovedNewBestTitleFormat(deltaText),
				body: examCopy.feedbackImprovedNewBestBodyFormat(prevText, currentText),
				containerClass:
					"border-emerald-600/35 bg-emerald-500/10 text-foreground dark:border-emerald-500/45 dark:bg-emerald-500/15",
				titleClass: "text-emerald-800 dark:text-emerald-200"
			}
		case "improved":
			return {
				title: examCopy.feedbackImprovedTitleFormat(deltaText),
				body: examCopy.feedbackImprovedBodyFormat(prevText, currentText, bestText),
				containerClass:
					"border-emerald-600/35 bg-emerald-500/10 text-foreground dark:border-emerald-500/45 dark:bg-emerald-500/15",
				titleClass: "text-emerald-800 dark:text-emerald-200"
			}
		case "low_score_encourage":
			return {
				title: examCopy.feedbackLowScoreTitle,
				body: examCopy.feedbackLowScoreBodyFormat(currentText),
				containerClass:
					"border-amber-600/35 bg-amber-500/10 text-foreground dark:border-amber-500/45 dark:bg-amber-500/15",
				titleClass: "text-amber-900 dark:text-amber-200"
			}
		case "dropped_encourage":
			return {
				title: examCopy.feedbackDroppedTitle,
				body: examCopy.feedbackDroppedBodyFormat(currentText, prevText, bestText),
				containerClass:
					"border-amber-600/35 bg-amber-500/10 text-foreground dark:border-amber-500/45 dark:bg-amber-500/15",
				titleClass: "text-amber-900 dark:text-amber-200"
			}
		case "building_momentum":
			return {
				title: examCopy.feedbackBuildingTitle,
				body: examCopy.feedbackBuildingBodyFormat(currentText),
				containerClass: "border-primary-border/35 bg-primary/8 text-foreground",
				titleClass: "text-accent-ink"
			}
		case "steady_good":
			return {
				title: examCopy.feedbackSteadyTitle,
				body: examCopy.feedbackSteadyBodyFormat(currentText),
				containerClass: "border-primary-border/35 bg-primary/8 text-foreground",
				titleClass: "text-accent-ink"
			}
		case "excellent":
			return {
				title: examCopy.feedbackExcellentTitle,
				body: examCopy.feedbackExcellentBodyFormat(currentText),
				containerClass:
					"border-emerald-600/35 bg-emerald-500/10 text-foreground dark:border-emerald-500/45 dark:bg-emerald-500/15",
				titleClass: "text-emerald-800 dark:text-emerald-200"
			}
	}
}

function ExamLobbyCard({
	exam,
	starterExams,
	attemptSummary,
	isGuest,
	locale,
	examCopy,
	onSelectStarterExam,
	onBackToLibrary,
	onRequireLogin,
	onStartExam,
	onOpenContribute
}: {
	readonly exam: MockExam
	readonly starterExams?: ReadonlyArray<MockExam> | undefined
	readonly attemptSummary?: StudentExamAttemptSummary | undefined
	readonly isGuest: boolean
	readonly locale: AhademyLocale
	readonly examCopy: I18nMessages["exam"]
	readonly onSelectStarterExam?: ((exam: MockExam) => void) | undefined
	readonly onBackToLibrary?: (() => void) | undefined
	readonly onRequireLogin?: (() => void) | undefined
	readonly onStartExam: () => void
	readonly onOpenContribute?: (() => void) | undefined
}) {
	const showStarterSwitcher =
		onBackToLibrary === undefined &&
		starterExams !== undefined &&
		starterExams.length > 0 &&
		onSelectStarterExam !== undefined
	const { part1, part2, part3 } = partitionExamQuestionsByPart(exam.questions)
	const partSummaryItems = [
		{ label: examCopy.part1Label, count: part1.length },
		{ label: examCopy.part2Label, count: part2.length },
		{ label: examCopy.part3Label, count: part3.length }
	].filter((item) => item.count > 0)

	return (
		<Card>
			<CardHeader className="space-y-3 border-b border-border/70">
				{onBackToLibrary !== undefined ? (
					<div>
						<Button
							type="button"
							size="xs"
							variant="outline"
							data-slot="back-to-exam-library-btn"
							onClick={onBackToLibrary}
						>
							<ArrowLeft className="size-3.5" aria-hidden="true" />
							<span>{examCopy.backToLibrary}</span>
						</Button>
					</div>
				) : null}
				<div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
					<span className="inline-flex items-center gap-1.5 font-medium text-foreground">
						<SubjectIcon subject={exam.subject} size="xs" />
						<span>{formatSubjectLabel(exam.subject, locale)}</span>
					</span>
					<span aria-hidden="true">·</span>
					<span className="tabular-nums">
						{Math.round(exam.durationSeconds / 60)} {examCopy.minutesSuffix}
					</span>
					<span aria-hidden="true">·</span>
					<span className="tabular-nums">
						{exam.questions.length} {examCopy.questionCountSuffix}
					</span>
					{exam.hasOfficialAnswerKey === false ? (
						<>
							<span aria-hidden="true">·</span>
							<span className="font-medium text-warning-border">
								{examCopy.noOfficialAnswerKeyBadge}
							</span>
						</>
					) : null}
				</div>
				<CardTitle className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
					{exam.title}
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-5">
				<div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border/60 pb-4 text-xs">
					<span className="tabular-nums text-muted-foreground">
						{examCopy.questionCountPrefix}{" "}
						<strong className="font-semibold text-foreground">
							{exam.questions.length} {examCopy.questionCountSuffix}
						</strong>
					</span>
					{partSummaryItems.map((item) => (
						<span
							key={item.label}
							className="inline-flex items-baseline gap-1.5 text-muted-foreground"
						>
							<span>{item.label}</span>
							<span className="font-semibold tabular-nums text-foreground">{item.count}</span>
						</span>
					))}
				</div>

				{attemptSummary !== undefined ? (
					<div
						data-slot="exam-lobby-previous-attempt"
						className="rounded-sm border border-primary-border/30 bg-primary/6 px-3.5 py-2.5 text-xs font-medium tabular-nums text-foreground"
					>
						{examCopy.lobbyPreviousAttemptFormat(
							formatDecimalScore(attemptSummary.lastScoreOutOf10),
							attemptSummary.lastCorrectCount,
							attemptSummary.lastTotalQuestions,
							formatDecimalScore(attemptSummary.bestScoreOutOf10),
							attemptSummary.attemptCount
						)}
					</div>
				) : null}

				{showStarterSwitcher ? (
					<div
						data-slot="exam-starter-switcher"
						className="flex flex-wrap items-center gap-2 text-xs"
					>
						<span className="font-medium text-muted-foreground">{examCopy.switcherLabel}</span>
						{starterExams.map((candidate) => (
							<Button
								key={candidate.examId}
								type="button"
								size="xs"
								variant={candidate.examId === exam.examId ? "default" : "outline"}
								data-slot="select-starter-exam-btn"
								data-exam-id={candidate.examId}
								onClick={() => onSelectStarterExam(candidate)}
							>
								{formatSubjectLabel(candidate.subject, locale)}
							</Button>
						))}
					</div>
				) : null}

				{isGuest ? (
					<div
						data-slot="exam-login-required-gate"
						className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-primary-border/30 bg-primary/6 px-4 py-3 text-xs text-foreground"
					>
						<span>
							Phòng thi thử bấm giờ Tốt nghiệp THPT / Đại học yêu cầu đăng nhập tài khoản để lưu
							bảng điểm, lịch sử câu sai và xếp hạng.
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

				<div className="space-y-2.5">
					<div className="flex flex-wrap items-center gap-2.5">
						<Button type="button" data-slot="start-exam-button" onClick={onStartExam}>
							{examCopy.startExamButton}
						</Button>
						{onOpenContribute !== undefined ? (
							<Button
								type="button"
								variant="outline"
								data-slot="open-exam-contribute-btn"
								onClick={onOpenContribute}
							>
								<Users className="size-4 shrink-0" aria-hidden="true" />
								<span>{examCopy.contributeCta}</span>
							</Button>
						) : null}
					</div>
					{onOpenContribute !== undefined && exam.hasOfficialAnswerKey === false ? (
						<p className="text-xs leading-relaxed text-muted-foreground">
							{examCopy.contributeLobbyHint}
						</p>
					) : null}
				</div>
			</CardContent>
		</Card>
	)
}

function ExamSyncingCard({
	examCopy,
	onContinue
}: {
	readonly examCopy: I18nMessages["exam"]
	readonly onContinue: () => void
}) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>{examCopy.syncingTitle}</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4">
				<p>{examCopy.syncingBody}</p>
				<Button type="button" variant="secondary" size="sm" onClick={onContinue}>
					{examCopy.continueExamButton}
				</Button>
			</CardContent>
		</Card>
	)
}

function ExamSubmittingView({
	exam,
	mode,
	activeQuestionId,
	answers,
	flaggedQuestionIds,
	remainingSeconds,
	examCopy,
	onAskAiAboutQuestion,
	onCancelSubmission,
	onFinalizeSubmission
}: {
	readonly exam: MockExam
	readonly mode: ExamAttemptMode
	readonly activeQuestionId: QuestionId
	readonly answers: ReadonlyArray<ExamQuestionAnswer>
	readonly flaggedQuestionIds: ReadonlyArray<QuestionId>
	readonly remainingSeconds: number
	readonly examCopy: I18nMessages["exam"]
	readonly onAskAiAboutQuestion?: ((request: ExamQuestionAiRequest) => void) | undefined
	readonly onCancelSubmission: () => void
	readonly onFinalizeSubmission: () => void
}) {
	const answeredCount = answers.length
	const totalCount = exam.questions.length
	const unansweredCount = Math.max(0, totalCount - answeredCount)
	const flaggedCount = flaggedQuestionIds.length
	const statsText = examCopy.submitStatsSummaryFormat(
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
				activeQuestionId={activeQuestionId}
				answers={answers}
				flaggedQuestionIds={flaggedQuestionIds}
				remainingSeconds={remainingSeconds}
				onAskAiAboutQuestion={onAskAiAboutQuestion}
			/>
			<ConfirmAlertDialog
				open
				onOpenChange={(nextOpen) => {
					if (!nextOpen) {
						onCancelSubmission()
					}
				}}
				title={examCopy.confirmSubmitTitle}
				description={`${examCopy.confirmSubmitBody} ${statsText}`}
				cancelLabel={examCopy.cancelSubmitButton}
				confirmLabel={examCopy.confirmSubmitButton}
				confirmVariant="default"
				agentConfirm="Submits and grades the active mock exam"
				testSlot="exam-submit-confirm-dialog"
				onConfirm={onFinalizeSubmission}
			/>
		</>
	)
}

function ExamCompletedCard({
	exam,
	totalScore,
	maxScore,
	correctQuestionCount,
	missedQuestionIds,
	feedback,
	locale,
	examCopy,
	onRetakeExam,
	onBackToLibrary,
	onInspectQuestion,
	onOpenContribute
}: {
	readonly exam: MockExam
	readonly totalScore: number
	readonly maxScore: number
	readonly correctQuestionCount: number
	readonly missedQuestionIds: ReadonlyArray<QuestionId>
	readonly feedback: ExamSubmissionFeedback | null
	readonly locale: AhademyLocale
	readonly examCopy: I18nMessages["exam"]
	readonly onRetakeExam: () => void
	readonly onBackToLibrary?: (() => void) | undefined
	readonly onInspectQuestion: (questionId: QuestionId) => void
	readonly onOpenContribute?: (() => void) | undefined
}) {
	const hasOfficialKey = exam.hasOfficialAnswerKey !== false
	const partRows = buildExamPartBreakdownRows(exam.questions, missedQuestionIds, examCopy)
	const inspectTargets = hasOfficialKey
		? missedQuestionIds
		: exam.questions.map((q) => q.questionId)
	const feedbackContent =
		hasOfficialKey && feedback !== null ? resolveFeedbackBannerContent(feedback, examCopy) : null

	return (
		<Card>
			<CardHeader className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70">
				<div className="space-y-1">
					<p className="text-xs text-muted-foreground">
						{formatSubjectLabel(exam.subject, locale)} · {exam.title}
					</p>
					<CardTitle className="font-serif text-2xl font-bold tracking-tight tabular-nums text-foreground">
						{hasOfficialKey ? (
							<>
								{examCopy.scoreResultPrefix} {totalScore} / {maxScore} {examCopy.scorePointsSuffix}
							</>
						) : (
							examCopy.noOfficialAnswerKeyBadge
						)}
					</CardTitle>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					{onBackToLibrary !== undefined ? (
						<Button
							type="button"
							size="sm"
							variant="outline"
							data-slot="back-to-exam-library-btn"
							onClick={onBackToLibrary}
						>
							<ArrowLeft className="size-3.5" aria-hidden="true" />
							<span>{examCopy.backToLibrary}</span>
						</Button>
					) : null}
					<Button
						type="button"
						size="sm"
						variant="secondary"
						data-slot="exam-retake-button"
						onClick={onRetakeExam}
					>
						{examCopy.retakeButton}
					</Button>
					{onOpenContribute !== undefined ? (
						<Button
							type="button"
							size="sm"
							variant="outline"
							data-slot="open-exam-contribute-btn"
							onClick={onOpenContribute}
						>
							<Users className="size-3.5 shrink-0" aria-hidden="true" />
							<span>{examCopy.contributeCompletedCta}</span>
						</Button>
					) : null}
				</div>
			</CardHeader>
			<CardContent className="space-y-5">
				{hasOfficialKey ? (
					<>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<p className="text-sm font-medium tabular-nums text-foreground">
								{examCopy.fullyCorrectPrefix} {correctQuestionCount} / {exam.questions.length}
							</p>
							{feedback !== null ? (
								<div
									data-slot="exam-attempt-progress-strip"
									className="flex flex-wrap items-center gap-2 text-xs"
								>
									<Badge variant="outline" className="tabular-nums">
										{examCopy.attemptNumberBadgeFormat(feedback.attemptNumber)}
									</Badge>
									<Badge variant="secondary" className="tabular-nums">
										{examCopy.scoreNormalizedLabelFormat(
											formatDecimalScore(feedback.currentScoreOutOf10)
										)}
									</Badge>
									{feedback.previousScoreOutOf10 !== undefined ? (
										<Badge variant="subtle" className="tabular-nums">
											{examCopy.previousScoreChipFormat(
												formatDecimalScore(feedback.previousScoreOutOf10)
											)}
										</Badge>
									) : null}
									<Badge variant="info" className="tabular-nums">
										{examCopy.bestScoreChipFormat(formatDecimalScore(feedback.bestScoreOutOf10))}
									</Badge>
									{feedback.scoreDelta !== undefined ? (
										<ExamScoreDeltaBadge scoreDelta={feedback.scoreDelta} examCopy={examCopy} />
									) : null}
								</div>
							) : null}
						</div>

						{feedback !== null ? (
							<ExamScoreProgressBar
								scoreOutOf10={feedback.currentScoreOutOf10}
								ariaLabel={examCopy.scoreNormalizedLabelFormat(
									formatDecimalScore(feedback.currentScoreOutOf10)
								)}
								trackClassName="h-2 border-0 bg-muted/70"
							/>
						) : null}

						{feedback !== null && feedbackContent !== null ? (
							<div
								data-slot="exam-submission-feedback"
								data-feedback-kind={feedback.kind}
								className={`flex items-start gap-3 rounded border px-4 py-3.5 ${feedbackContent.containerClass}`}
							>
								<span className={`mt-0.5 shrink-0 ${feedbackContent.titleClass}`}>
									{feedback.kind === "improved_new_best" || feedback.kind === "excellent" ? (
										<Award className="size-5" aria-hidden="true" />
									) : feedback.kind === "improved" ? (
										<TrendingUp className="size-5" aria-hidden="true" />
									) : (
										<HeartHandshake className="size-5" aria-hidden="true" />
									)}
								</span>
								<div className="min-w-0 space-y-1">
									<p className={`text-sm font-semibold ${feedbackContent.titleClass}`}>
										{feedbackContent.title}
									</p>
									<p className="text-xs leading-relaxed text-foreground/90">
										{feedbackContent.body}
									</p>
								</div>
							</div>
						) : null}
						{partRows.length > 0 ? (
							<div
								data-slot="exam-part-breakdown"
								className="space-y-2.5 border-t border-border/60 pt-4"
							>
								<p className="text-xs font-semibold text-muted-foreground">
									{examCopy.partBreakdownHeading}
								</p>
								<div className="grid divide-y divide-border/60 rounded-sm border border-border/75 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
									{partRows.map((row) => (
										<div
											key={row.label}
											className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
										>
											<span className="font-medium text-foreground">{row.label}</span>
											<span className="font-semibold tabular-nums text-accent-ink">
												{row.correct}/{row.total}
											</span>
										</div>
									))}
								</div>
							</div>
						) : null}
					</>
				) : (
					<div
						data-slot="exam-ungraded-community-notice"
						className="rounded-sm bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground"
					>
						{examCopy.noOfficialAnswerKeyBadge}
					</div>
				)}
				{inspectTargets.length > 0 ? (
					<div className="flex flex-wrap gap-2">
						{inspectTargets.map((questionId) => {
							const questionIndex = exam.questions.findIndex((q) => q.questionId === questionId)
							const displayOrder =
								questionIndex >= 0
									? `${examCopy.questionPrefix} ${questionIndex + 1}`
									: examCopy.questionPrefix
							return (
								<Button
									key={questionId}
									type="button"
									variant="outline"
									size="sm"
									onClick={() => onInspectQuestion(questionId)}
								>
									{examCopy.inspectQuestionPrefix} {displayOrder}
								</Button>
							)
						})}
					</div>
				) : null}
			</CardContent>
		</Card>
	)
}

function ExamReviewTfStatements({
	question,
	locale,
	trueLabel,
	falseLabel
}: {
	readonly question: ExamQuestion
	readonly locale: AhademyLocale
	readonly trueLabel: string
	readonly falseLabel: string
}) {
	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: () => null,
		ShortResponseQuestion: () => null,
		TrueFalseClusterQuestion: (tfInspected) => (
			<div
				data-slot="exam-tf-statement-explanations"
				className="space-y-2 rounded-sm border border-border/75 bg-muted/20 p-3.5 text-xs"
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
								<Badge variant="outline">{stmt.isTrue ? trueLabel : falseLabel}</Badge>
							</div>
							<StemMarkdownRenderer markdown={stmt.textMarkdown} locale={locale} />
							{stmt.explanationMarkdown !== undefined &&
							stmt.explanationMarkdown.trim().length > 0 ? (
								<div className="pl-3 text-muted-foreground">
									<StemMarkdownRenderer markdown={stmt.explanationMarkdown} locale={locale} />
								</div>
							) : null}
						</div>
					)
				})}
			</div>
		)
	})
}

function resolveExamReviewContext(
	exam: MockExam,
	inspectedQuestionId: QuestionId,
	missedQuestionIds: ReadonlyArray<QuestionId>,
	answers: ReadonlyArray<ExamQuestionAnswer>,
	examCopy: I18nMessages["exam"]
) {
	const hasOfficialKey = exam.hasOfficialAnswerKey !== false
	const inspectedIndex = exam.questions.findIndex((q) => q.questionId === inspectedQuestionId)
	const inspected = inspectedIndex >= 0 ? exam.questions[inspectedIndex] : undefined
	if (!inspected) {
		return undefined
	}
	const missedIds = hasOfficialKey ? missedQuestionIds : exam.questions.map((q) => q.questionId)
	const missedPosition = missedIds.indexOf(inspected.questionId)
	const prevMissedId = missedPosition > 0 ? missedIds[missedPosition - 1] : undefined
	const nextMissedId =
		missedPosition >= 0 && missedPosition < missedIds.length - 1
			? missedIds[missedPosition + 1]
			: undefined
	const submittedAnswer = answers.find((ans) => ans.questionId === inspected.questionId)
	const studentAnswerText =
		submittedAnswer !== undefined
			? formatSubmittedAnswerLabel(submittedAnswer)
			: examCopy.unansweredLabel
	const officialAnswerText = hasOfficialKey
		? formatOfficialAnswerKey(inspected, examCopy.trueButton, examCopy.falseButton)
		: examCopy.noOfficialAnswerKeyBadge
	const showOfficialExplanation = hasOfficialKey && inspected.explanationMarkdown.trim().length > 0

	return {
		hasOfficialKey,
		inspectedIndex,
		inspected,
		prevMissedId,
		nextMissedId,
		studentAnswerText,
		officialAnswerText,
		showOfficialExplanation
	}
}

function ExamReviewWrongCard({
	exam,
	inspectedQuestionId,
	missedQuestionIds,
	answers,
	locale,
	examCopy,
	onInspectQuestion,
	onBackToSummary,
	onAskAiAboutQuestion
}: {
	readonly exam: MockExam
	readonly inspectedQuestionId: QuestionId
	readonly missedQuestionIds: ReadonlyArray<QuestionId>
	readonly answers: ReadonlyArray<ExamQuestionAnswer>
	readonly locale: AhademyLocale
	readonly examCopy: I18nMessages["exam"]
	readonly onInspectQuestion: (questionId: QuestionId) => void
	readonly onBackToSummary: () => void
	readonly onAskAiAboutQuestion?: ((request: ExamQuestionAiRequest) => void) | undefined
}) {
	const context = resolveExamReviewContext(
		exam,
		inspectedQuestionId,
		missedQuestionIds,
		answers,
		examCopy
	)
	if (context === undefined) {
		return null
	}
	const {
		hasOfficialKey,
		inspectedIndex,
		inspected,
		prevMissedId,
		nextMissedId,
		studentAnswerText,
		officialAnswerText,
		showOfficialExplanation
	} = context

	return (
		<Card>
			<CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70">
				<CardTitle className="font-serif text-lg font-bold tracking-tight text-foreground">
					{examCopy.reviewDetailPrefix} {examCopy.questionPrefix} {inspectedIndex + 1}
				</CardTitle>
				<div className="flex flex-wrap items-center gap-2">
					{prevMissedId !== undefined ? (
						<Button
							type="button"
							variant="outline"
							size="xs"
							data-slot="exam-review-prev-missed"
							onClick={() => onInspectQuestion(prevMissedId)}
						>
							{examCopy.prevMissedButton}
						</Button>
					) : null}
					{nextMissedId !== undefined ? (
						<Button
							type="button"
							variant="outline"
							size="xs"
							data-slot="exam-review-next-missed"
							onClick={() => onInspectQuestion(nextMissedId)}
						>
							{examCopy.nextMissedButton}
						</Button>
					) : null}
					<Button type="button" variant="outline" size="sm" onClick={onBackToSummary}>
						{examCopy.backToSummaryButton}
					</Button>
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="rounded-sm bg-muted/25 p-3.5 text-sm leading-relaxed">
					<StemMarkdownRenderer markdown={inspected.promptMarkdown} locale={locale} />
				</div>
				<div
					data-slot="exam-answer-comparison"
					className="flex flex-wrap items-center gap-4 rounded-sm border border-border/75 bg-background px-3.5 py-2.5 text-xs"
				>
					<div>
						<span className="font-medium text-muted-foreground">
							{examCopy.studentAnswerLabel}:{" "}
						</span>
						<span className="font-semibold text-foreground">{studentAnswerText}</span>
					</div>
					{hasOfficialKey ? (
						<div>
							<span className="font-medium text-muted-foreground">
								{examCopy.officialAnswerLabel}:{" "}
							</span>
							<span className="font-semibold text-accent-ink">{officialAnswerText}</span>
						</div>
					) : (
						<Badge variant="outline">{examCopy.noOfficialAnswerKeyBadge}</Badge>
					)}
				</div>
				{showOfficialExplanation ? (
					<StemMarkdownRenderer markdown={inspected.explanationMarkdown} locale={locale} />
				) : null}
				{hasOfficialKey ? (
					<ExamReviewTfStatements
						question={inspected}
						locale={locale}
						trueLabel={examCopy.trueButton}
						falseLabel={examCopy.falseButton}
					/>
				) : null}
				<QuestionAiCoachingBar
					key={inspected.questionId}
					question={inspected}
					onAskAiAboutQuestion={onAskAiAboutQuestion}
				/>
				{inspected.backwardTree ? (
					<BackwardStepperDrill
						resetKey={`${exam.examId}:${inspected.questionId}`}
						tree={inspected.backwardTree}
						title={examCopy.reviewBackwardTitle}
					/>
				) : null}
			</CardContent>
		</Card>
	)
}

const EMPTY_EXAM_ANSWERS: ReadonlyArray<ExamQuestionAnswer> = []
const EMPTY_FLAGGED_QUESTION_IDS: ReadonlyArray<QuestionId> = []

function ExamSimulatorInteractive({
	exam,
	starterExams,
	attemptSummaries,
	isGuest = false,
	initialState,
	initialMode = "practice",
	initialActiveQuestionId,
	onSelectStarterExam,
	onBackToLibrary,
	onAskAiAboutQuestion,
	onRequireLogin,
	onOpenContribute
}: {
	readonly exam: MockExam
	readonly starterExams?: ReadonlyArray<MockExam> | undefined
	readonly attemptSummaries: ReadonlyArray<StudentExamAttemptSummary>
	readonly isGuest?: boolean | undefined
	readonly initialState?: "Lobby" | "InProgress" | undefined
	readonly initialMode?: ExamAttemptMode | undefined
	readonly initialActiveQuestionId?: QuestionId | undefined
	readonly onSelectStarterExam?: ((exam: MockExam) => void) | undefined
	readonly onBackToLibrary?: (() => void) | undefined
	readonly onAskAiAboutQuestion?: ((request: ExamQuestionAiRequest) => void) | undefined
	readonly onRequireLogin?: (() => void) | undefined
	readonly onOpenContribute?: (() => void) | undefined
}) {
	const { locale, t } = useI18n()
	const registry = useAhademyAtomRegistry()
	const modeAtom = useMemo(() => Atom.make<ExamAttemptMode>(initialMode), [initialMode])
	const [mode, setMode] = useAtom(modeAtom)
	const hasRecordedSubmissionRef = useRef(false)
	const capturedPreSubmitAtom = useMemo(
		() =>
			Atom.make<{
				readonly examId: string
				readonly summary: StudentExamAttemptSummary | undefined
			} | null>(null),
		[exam.examId]
	)
	const [capturedPreSubmit, setCapturedPreSubmit] = useAtom(capturedPreSubmitAtom)
	const machine = ExamMachineContext.useMachine()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult) ? machineResult.value.value : undefined
	const answers = rootSnapshot?.answers ?? EMPTY_EXAM_ANSWERS
	const flaggedQuestionIds = rootSnapshot?.flaggedQuestionIds ?? EMPTY_FLAGGED_QUESTION_IDS
	const remainingSeconds = rootSnapshot?.remainingSeconds ?? exam.durationSeconds
	const wallRemainingOverrideAtom = useMemo(() => Atom.make<number | null>(null), [])
	const [wallRemainingOverride, setWallRemainingOverride] = useAtom(wallRemainingOverrideAtom)
	const effectiveRemainingSeconds =
		wallRemainingOverride !== null
			? Math.min(remainingSeconds, wallRemainingOverride)
			: remainingSeconds

	const liveExamAttemptSummary = useMemo(
		() => attemptSummaries.find((item) => item.examId === exam.examId),
		[attemptSummaries, exam.examId]
	)
	const latestLiveAttemptSummaryRef = useRef(liveExamAttemptSummary)
	latestLiveAttemptSummaryRef.current = liveExamAttemptSummary

	useEffect(() => {
		if (rootSnapshot?.scoreSummary === undefined) {
			hasRecordedSubmissionRef.current = false
			setCapturedPreSubmit(null)
			return
		}
		if (hasRecordedSubmissionRef.current) {
			return
		}
		hasRecordedSubmissionRef.current = true
		const previousSummary = latestLiveAttemptSummaryRef.current
		setCapturedPreSubmit({
			examId: exam.examId,
			summary: previousSummary
		})
		recordSubmittedExamAsCommunityVotesInAtoms(registry, exam, answers)
		if (exam.hasOfficialAnswerKey !== false) {
			recordSubmittedExamInProgressAtoms(registry, exam, answers)
		}
	}, [rootSnapshot?.scoreSummary, registry, exam, answers, setCapturedPreSubmit])

	const effectivePreSubmitSummary =
		capturedPreSubmit !== null && capturedPreSubmit.examId === exam.examId
			? capturedPreSubmit.summary
			: liveExamAttemptSummary

	const hasAutoStartedInitialInProgressRef = useRef(false)
	const activeMachinePath = AsyncResult.isSuccess(machineResult)
		? machineResult.value.state.path
		: undefined
	const isMachineInActiveRun =
		activeMachinePath === "InProgress" ||
		activeMachinePath === "SyncingCheckpoint" ||
		activeMachinePath === "Submitting"
	const showInitialInProgressFallback =
		initialState === "InProgress" &&
		(activeMachinePath === undefined || activeMachinePath === "Lobby")
	const isExamRunning = showInitialInProgressFallback || isMachineInActiveRun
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
		if (
			initialState === "InProgress" &&
			activeMachinePath === "Lobby" &&
			!hasAutoStartedInitialInProgressRef.current
		) {
			hasAutoStartedInitialInProgressRef.current = true
			send(ExamSimulatorEvents.StartExam())
			if (
				initialActiveQuestionId !== undefined &&
				exam.questions.some((q) => q.questionId === initialActiveQuestionId)
			) {
				send(
					ExamSimulatorEvents.SelectQuestion({
						questionId: initialActiveQuestionId
					})
				)
			}
			return () => {
				if (activePathRef.current === "Lobby") {
					hasAutoStartedInitialInProgressRef.current = false
				}
			}
		}
		if (!isMachineInActiveRun) {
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
			const wallElapsed = Math.max(0, Math.floor((Date.now() - segmentStartMsRef.current) / 1000))
			const targetRemaining = Math.max(0, segmentStartRemainingRef.current - wallElapsed)
			const currentPath = activePathRef.current
			const action = computeExamTimerSyncAction(
				currentPath,
				targetRemaining,
				lastSentTargetRemainingRef.current
			)
			if (action.tickDelta > 0) {
				lastSentTargetRemainingRef.current = targetRemaining
				send(ExamSimulatorEvents.TickTimer({ elapsedSeconds: action.tickDelta }))
			}
			if (action.shouldSetOverride) {
				setWallRemainingOverride(targetRemaining)
			}
			if (action.shouldFinalize) {
				send(ExamSimulatorEvents.FinalizeSubmission())
			}
		}

		const isResumingInProgress =
			(prevPathRef.current === "Submitting" || prevPathRef.current === "SyncingCheckpoint") &&
			activeMachinePath === "InProgress"
		if (isResumingInProgress) {
			lastSentTargetRemainingRef.current = latestMachineRemainingRef.current
			setWallRemainingOverride(null)
			syncTick()
		}
		prevPathRef.current = activeMachinePath

		const interval = setInterval(syncTick, 1000)
		return () => clearInterval(interval)
	}, [
		isMachineInActiveRun,
		activeMachinePath,
		initialState,
		initialActiveQuestionId,
		exam.questions,
		send,
		setWallRemainingOverride
	])

	const handleStartExam = () => {
		if (isGuest && onRequireLogin !== undefined) {
			onRequireLogin()
			return
		}
		send(ExamSimulatorEvents.StartExam())
	}

	const handleRetakeExam = () => {
		setWallRemainingOverride(null)
		send(ExamSimulatorEvents.RetakeExam())
		if (initialState === "InProgress") {
			send(ExamSimulatorEvents.StartExam())
			if (
				initialActiveQuestionId !== undefined &&
				exam.questions.some((q) => q.questionId === initialActiveQuestionId)
			) {
				send(
					ExamSimulatorEvents.SelectQuestion({
						questionId: initialActiveQuestionId
					})
				)
			}
		}
	}

	return (
		<section aria-label={t.exam.sectionAria} className="space-y-4">
			<ExamModeBar
				mode={mode}
				isExamRunning={isExamRunning}
				hasOfficialAnswerKey={exam.hasOfficialAnswerKey}
				examCopy={t.exam}
				onSelectMode={setMode}
			/>

			{showInitialInProgressFallback ? (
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
							<ExamLobbyCard
								exam={exam}
								starterExams={starterExams}
								attemptSummary={liveExamAttemptSummary}
								isGuest={isGuest}
								locale={locale}
								examCopy={t.exam}
								onSelectStarterExam={onSelectStarterExam}
								onBackToLibrary={onBackToLibrary}
								onRequireLogin={onRequireLogin}
								onStartExam={handleStartExam}
								onOpenContribute={onOpenContribute}
							/>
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

					<MachineState machine={machine} path="SyncingCheckpoint" inactive={null}>
						{() => (
							<ExamSyncingCard
								examCopy={t.exam}
								onContinue={() => send(ExamSimulatorEvents.CheckpointSynced())}
							/>
						)}
					</MachineState>

					<MachineState machine={machine} path="Submitting" inactive={null}>
						{({ value }) => (
							<ExamSubmittingView
								exam={exam}
								mode={mode}
								activeQuestionId={value.activeQuestionId}
								answers={answers}
								flaggedQuestionIds={flaggedQuestionIds}
								remainingSeconds={effectiveRemainingSeconds}
								examCopy={t.exam}
								onAskAiAboutQuestion={onAskAiAboutQuestion}
								onCancelSubmission={() => send(ExamSimulatorEvents.CancelSubmission())}
								onFinalizeSubmission={() => send(ExamSimulatorEvents.FinalizeSubmission())}
							/>
						)}
					</MachineState>

					<MachineState machine={machine} path="Completed" inactive={null}>
						{({ value }) => {
							const normalizedScore = normalizeExamScoreOutOf10(
								value.scoreSummary.totalScore,
								value.scoreSummary.maxScore
							)
							const feedback =
								exam.hasOfficialAnswerKey !== false
									? evaluateExamSubmissionFeedback({
											currentScoreOutOf10: normalizedScore,
											previousSummary: effectivePreSubmitSummary
										})
									: null
							return (
								<ExamCompletedCard
									exam={exam}
									totalScore={value.scoreSummary.totalScore}
									maxScore={value.scoreSummary.maxScore}
									correctQuestionCount={value.scoreSummary.correctQuestionCount}
									missedQuestionIds={value.scoreSummary.missedQuestionIds}
									feedback={feedback}
									locale={locale}
									examCopy={t.exam}
									onRetakeExam={handleRetakeExam}
									onBackToLibrary={onBackToLibrary}
									onInspectQuestion={(questionId) =>
										send(ExamSimulatorEvents.InspectQuestion({ questionId }))
									}
									onOpenContribute={onOpenContribute}
								/>
							)
						}}
					</MachineState>

					<MachineState machine={machine} path="ReviewingWrongAnswers" inactive={null}>
						{({ value }) => (
							<ExamReviewWrongCard
								exam={exam}
								inspectedQuestionId={value.inspectedQuestionId}
								missedQuestionIds={rootSnapshot?.scoreSummary?.missedQuestionIds ?? []}
								answers={answers}
								locale={locale}
								examCopy={t.exam}
								onInspectQuestion={(questionId) =>
									send(ExamSimulatorEvents.InspectQuestion({ questionId }))
								}
								onBackToSummary={() => send(ExamSimulatorEvents.BackToSummary())}
								onAskAiAboutQuestion={onAskAiAboutQuestion}
							/>
						)}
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
	attemptSummaries,
	isLoading = false,
	isGuest = false,
	initialState,
	initialMode = "practice",
	initialActiveQuestionId,
	onSelectStarterExam,
	onBackToLibrary,
	onAskAiAboutQuestion,
	onOpenAdmin,
	onRequireLogin,
	onOpenContribute
}: {
	readonly exam?: MockExam | null | undefined
	readonly starterExams?: ReadonlyArray<MockExam> | undefined
	readonly attemptSummaries?: ReadonlyArray<StudentExamAttemptSummary> | undefined
	readonly isLoading?: boolean | undefined
	readonly isGuest?: boolean | undefined
	readonly initialState?: "Lobby" | "InProgress" | undefined
	readonly initialMode?: ExamAttemptMode | undefined
	readonly initialActiveQuestionId?: QuestionId | undefined
	readonly onSelectStarterExam?: ((exam: MockExam) => void) | undefined
	readonly onBackToLibrary?: (() => void) | undefined
	readonly onAskAiAboutQuestion?: ((request: ExamQuestionAiRequest) => void) | undefined
	readonly onOpenAdmin?: (() => void) | undefined
	readonly onRequireLogin?: (() => void) | undefined
	readonly onOpenContribute?: (() => void) | undefined
}) {
	const { t } = useI18n()
	const studentProgressResult = useStudentProgressResult()
	const resolvedAttemptSummaries = useMemo(() => {
		if (attemptSummaries !== undefined) {
			return attemptSummaries
		}
		return AsyncResult.getOrElse(studentProgressResult, () => EMPTY_PROGRESS_VIEW_DATA)
			.examAttemptSummaries ?? []
	}, [attemptSummaries, studentProgressResult])

	if (isLoading) {
		return (
			<section aria-label={t.exam.sectionAria} className="space-y-4">
				<ExamSimulatorSkeleton />
			</section>
		)
	}

	if (exam === null || exam === undefined) {
		const hasStarterExams =
			starterExams !== undefined && starterExams.length > 0 && onSelectStarterExam !== undefined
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
					<ExamLibraryView
						exams={starterExams}
						attemptSummaries={resolvedAttemptSummaries}
						isGuest={isGuest}
						onSelectExam={onSelectStarterExam}
						onOpenAdmin={onOpenAdmin}
					/>
				)}
			</section>
		)
	}

	return (
		<ExamMachineContext.Provider key={`${exam.examId}:v${String(exam.version)}`} input={exam}>
			<ExamSimulatorInteractive
				exam={exam}
				starterExams={starterExams}
				attemptSummaries={resolvedAttemptSummaries}
				isGuest={isGuest}
				initialState={initialState}
				initialMode={initialMode}
				initialActiveQuestionId={initialActiveQuestionId}
				onSelectStarterExam={onSelectStarterExam}
				onBackToLibrary={onBackToLibrary}
				onAskAiAboutQuestion={onAskAiAboutQuestion}
				onRequireLogin={onRequireLogin}
				onOpenContribute={onOpenContribute}
			/>
		</ExamMachineContext.Provider>
	)
}
