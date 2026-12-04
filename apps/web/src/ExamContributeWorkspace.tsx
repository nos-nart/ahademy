import {
	type ExamId,
	ExamQuestion,
	type ExamQuestionAnswerProposal,
	formatSubjectLabel,
	getExamQuestionPartKind,
	type MockExam,
	partitionExamQuestionsByPart,
	type QuestionId
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Empty,
	Input,
	Skeleton,
	StemMarkdownRenderer,
	SubjectIcon,
	UiSegmentedControl
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { AsyncResult, Atom } from "effect/reactivity"
import { ArrowLeft, Check, MessageSquarePlus, ThumbsUp, Users } from "lucide-react"
import { useMemo } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "./i18n"
import { LazyStemMarkdownEditor } from "./shared/LazyStemMarkdownEditor"
import {
	EMPTY_PROGRESS_VIEW_DATA,
	submitCommunityAnswerProposalInAtoms,
	upvoteCommunityAnswerProposalInAtoms,
	useAhademyAtomRegistry,
	useExamAnswerProposalsResult,
	useStudentProgressResult
} from "./state/ahademy-atoms"

export interface ExamContributeWorkspaceProps {
	readonly exam?: MockExam | null | undefined
	readonly starterExams?: ReadonlyArray<MockExam> | undefined
	readonly isLoading?: boolean | undefined
	readonly isGuest?: boolean | undefined
	readonly onSelectStarterExam?: ((exam: MockExam) => void) | undefined
	readonly onBackToExam?: (() => void) | undefined
	readonly onOpenAdmin?: (() => void) | undefined
	readonly onRequireLogin?: (() => void) | undefined
}

type ContributeFilter = "all" | "part1" | "part2" | "part3" | "unproposed"
type ExamPartKind = "part1" | "part2" | "part3"

const OPTION_LETTERS = ["A", "B", "C", "D"] as const
const STATEMENT_KEYS = ["a", "b", "c", "d"] as const
const EMPTY_PROPOSALS: ReadonlyArray<ExamQuestionAnswerProposal> = []

function parseContributeFilter(value: string | null): ContributeFilter | undefined {
	if (
		value === "all" ||
		value === "part1" ||
		value === "part2" ||
		value === "part3" ||
		value === "unproposed"
	) {
		return value
	}
	return undefined
}

function getExamPartLabel(partKind: ExamPartKind, examCopy: I18nMessages["exam"]): string {
	switch (partKind) {
		case "part1":
			return examCopy.part1Label
		case "part2":
			return examCopy.part2Label
		case "part3":
			return examCopy.part3Label
	}
}

function ExamContributeWorkspaceSkeleton({ ariaLabel }: { readonly ariaLabel: string }) {
	return (
		<section data-slot="exam-contribute-skeleton" aria-label={ariaLabel} className="space-y-6">
			<div className="space-y-3">
				<Skeleton className="h-7 w-36" />
				<Skeleton className="h-8 w-80 max-w-full" />
				<Skeleton className="h-4 w-full max-w-2xl" />
				<Skeleton className="h-4 w-72 max-w-full" />
			</div>
			<div className="flex flex-wrap gap-3 border-b border-border/70 pb-2.5">
				<Skeleton className="h-6 w-20" />
				<Skeleton className="h-6 w-20" />
				<Skeleton className="h-6 w-20" />
				<Skeleton className="h-6 w-32" />
			</div>
			<div className="divide-y divide-border/70 rounded border border-border/80 bg-card px-5 py-2 sm:px-8">
				<div className="space-y-3 py-6">
					<Skeleton className="h-4 w-32" />
					<Skeleton className="h-5 w-full max-w-2xl" />
					<Skeleton className="h-24 w-full" />
				</div>
				<div className="space-y-3 py-6">
					<Skeleton className="h-4 w-32" />
					<Skeleton className="h-5 w-full max-w-xl" />
					<Skeleton className="h-24 w-full" />
				</div>
			</div>
		</section>
	)
}

function QuestionChoicesPreview({
	question,
	locale
}: {
	readonly question: ExamQuestion
	readonly locale: AhademyLocale
}) {
	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: (mc) => (
			<div
				data-slot="question-choices-preview"
				className="grid gap-x-6 gap-y-2 pt-1 text-sm text-foreground/90 sm:grid-cols-2"
			>
				{mc.options.map((optionText, idx) => (
					<div
						key={`${mc.questionId}-preview-opt-${String(idx)}`}
						className="flex items-baseline gap-2"
					>
						<span className="shrink-0 font-semibold text-muted-foreground">
							{OPTION_LETTERS[idx] ?? "A"}.
						</span>
						<div className="min-w-0 flex-1">
							<StemMarkdownRenderer markdown={optionText} locale={locale} />
						</div>
					</div>
				))}
			</div>
		),
		TrueFalseClusterQuestion: (tf) => (
			<div
				data-slot="question-choices-preview"
				className="space-y-1.5 pt-1 text-sm text-foreground/90"
			>
				{tf.statements.map((stmt, idx) => (
					<div
						key={`${tf.questionId}-preview-stmt-${String(idx)}`}
						className="flex items-baseline gap-2"
					>
						<span className="shrink-0 font-semibold text-muted-foreground">
							{STATEMENT_KEYS[idx] ?? "a"})
						</span>
						<div className="min-w-0 flex-1">
							<StemMarkdownRenderer markdown={stmt.textMarkdown} locale={locale} />
						</div>
					</div>
				))}
			</div>
		),
		ShortResponseQuestion: () => null
	})
}

function QuestionProposalRow({
	proposal,
	totalVotes,
	onUpvote
}: {
	readonly proposal: ExamQuestionAnswerProposal
	readonly totalVotes: number
	readonly onUpvote: () => void
}) {
	const { locale, t } = useI18n()
	const pct = totalVotes > 0 ? Math.round((proposal.voteCount / totalVotes) * 100) : 0

	return (
		<div
			data-slot="answer-proposal-row"
			className="flex flex-col gap-3 px-3.5 py-3 sm:flex-row sm:items-start sm:justify-between"
		>
			<div className="min-w-0 flex-1 space-y-2">
				<div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-xs">
					<span className="font-semibold text-foreground">
						{t.exam.contributeAnswerPrefixFormat(proposal.answerLabel)}
					</span>
					<span className="font-semibold tabular-nums text-accent-ink">{pct}%</span>
					<span className="text-muted-foreground">
						{t.exam.contributeAuthorByFormat(proposal.authorDisplayName)}
					</span>
				</div>

				<div
					className="h-1 w-full max-w-xs overflow-hidden rounded-full bg-muted"
					aria-hidden="true"
				>
					<div
						className="h-1 rounded-full bg-primary transition-[width] duration-200 ease-out"
						style={{ width: `${String(pct)}%` }}
					/>
				</div>

				{proposal.explanationMarkdown.trim().length > 0 ? (
					<div className="text-xs leading-relaxed text-muted-foreground">
						<StemMarkdownRenderer markdown={proposal.explanationMarkdown} locale={locale} />
					</div>
				) : null}
			</div>

			<div className="shrink-0">
				<Button
					type="button"
					size="xs"
					variant={proposal.hasVoted ? "default" : "outline"}
					data-slot="vote-answer-proposal-btn"
					aria-pressed={proposal.hasVoted}
					className="tabular-nums"
					onClick={onUpvote}
				>
					{proposal.hasVoted ? (
						<Check className="size-3.5" aria-hidden="true" />
					) : (
						<ThumbsUp className="size-3.5" aria-hidden="true" />
					)}
					<span>
						{proposal.hasVoted
							? t.exam.contributeVotedBtnFormat(proposal.voteCount)
							: t.exam.contributeVoteBtnFormat(proposal.voteCount)}
					</span>
				</Button>
			</div>
		</div>
	)
}

function QuestionCommunityVotingSection({
	examId,
	question,
	proposals,
	isGuest,
	authorDisplayName,
	onRequireLogin
}: {
	readonly examId: ExamId
	readonly question: ExamQuestion
	readonly proposals: ReadonlyArray<ExamQuestionAnswerProposal>
	readonly isGuest: boolean
	readonly authorDisplayName?: string | undefined
	readonly onRequireLogin?: (() => void) | undefined
}) {
	const registry = useAhademyAtomRegistry()
	const { locale, t } = useI18n()

	const defaultAnswer = useMemo(
		() =>
			ExamQuestion.match(question, {
				MultipleChoiceQuestion: () => "A",
				TrueFalseClusterQuestion: () => "",
				ShortResponseQuestion: () => ""
			}),
		[question]
	)
	const answerAtom = useMemo(
		() => Atom.make<string>(defaultAnswer),
		[examId, question.questionId, defaultAnswer]
	)
	const [answerInput, setAnswerInput] = useAtom(answerAtom)

	const explanationAtom = useMemo(() => Atom.make<string>(""), [examId, question.questionId])
	const [explanationInput, setExplanationInput] = useAtom(explanationAtom)

	const sortedProposals = useMemo(
		() =>
			[...proposals].sort(
				(a, b) => b.voteCount - a.voteCount || b.createdAtEpochMs - a.createdAtEpochMs
			),
		[proposals]
	)
	const totalVotes = sortedProposals.reduce((sum, item) => sum + item.voteCount, 0)
	const topProposal = sortedProposals[0]
	const topPct =
		topProposal !== undefined && totalVotes > 0
			? Math.round((topProposal.voteCount / totalVotes) * 100)
			: 0

	const handleSubmitProposal = () => {
		if (isGuest) {
			onRequireLogin?.()
			return
		}
		const trimmed = answerInput.trim()
		if (trimmed.length === 0) {
			return
		}
		submitCommunityAnswerProposalInAtoms(registry, {
			examId,
			questionId: question.questionId,
			answerLabel: trimmed,
			explanationMarkdown: explanationInput.trim(),
			...(authorDisplayName !== undefined ? { authorDisplayName } : {})
		})
		setExplanationInput("")
	}

	const handleUpvoteProposal = (proposalId: ExamQuestionAnswerProposal["proposalId"]) => {
		if (isGuest) {
			onRequireLogin?.()
			return
		}
		upvoteCommunityAnswerProposalInAtoms(registry, proposalId)
	}

	return (
		<div data-slot="question-community-votes" className="space-y-4 rounded bg-muted/25 p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-foreground">
					<Users className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
					<span className="tabular-nums">
						{t.exam.contributeCommunityHeadingFormat(totalVotes)}
					</span>
				</div>
				{topProposal !== undefined && totalVotes > 0 ? (
					<Badge variant="info" data-slot="community-leading-answer" className="tabular-nums">
						{t.exam.contributeLeadingLabelFormat(topProposal.answerLabel, topPct)}
					</Badge>
				) : (
					<span className="text-xs text-muted-foreground">{t.exam.contributeEmptyQuestion}</span>
				)}
			</div>

			{sortedProposals.length > 0 ? (
				<div className="divide-y divide-border/60 rounded border border-border/70 bg-background/85">
					{sortedProposals.map((prop) => (
						<QuestionProposalRow
							key={prop.proposalId}
							proposal={prop}
							totalVotes={totalVotes}
							onUpvote={() => handleUpvoteProposal(prop.proposalId)}
						/>
					))}
				</div>
			) : null}

			<div data-slot="submit-answer-proposal-form" className="space-y-2.5 pt-1">
				<div className="flex flex-wrap items-center justify-between gap-2.5">
					{ExamQuestion.match(question, {
						MultipleChoiceQuestion: () => (
							<div
								className="flex items-center gap-1"
								role="group"
								aria-label={t.exam.contributeSubmitBtn}
							>
								{OPTION_LETTERS.map((letter) => (
									<Button
										key={letter}
										type="button"
										size="xs"
										variant={answerInput === letter ? "default" : "outline"}
										aria-pressed={answerInput === letter}
										onClick={() => setAnswerInput(letter)}
									>
										{letter}
									</Button>
								))}
							</div>
						),
						TrueFalseClusterQuestion: () => (
							<Input
								variant="outline"
								className="h-9 w-48 font-mono text-xs"
								placeholder={t.exam.contributeTfPlaceholder}
								aria-label={t.exam.contributeTfPlaceholder}
								value={answerInput}
								onChange={(event) => setAnswerInput(event.currentTarget.value)}
							/>
						),
						ShortResponseQuestion: () => (
							<Input
								variant="outline"
								inputMode="decimal"
								className="h-9 w-48 font-mono text-xs"
								placeholder={t.exam.contributeShortPlaceholder}
								aria-label={t.exam.shortAnswerAria}
								value={answerInput}
								onChange={(event) => setAnswerInput(event.currentTarget.value)}
							/>
						)
					})}

					<Button
						type="button"
						size="sm"
						variant="default"
						data-slot="submit-answer-proposal-btn"
						disabled={answerInput.trim().length === 0}
						onClick={handleSubmitProposal}
					>
						<MessageSquarePlus className="size-3.5" aria-hidden="true" />
						<span>{t.exam.contributeSubmitBtn}</span>
					</Button>
				</div>

				<div className="min-w-0">
					<LazyStemMarkdownEditor
						docId={`exam-proposal-${examId}-${question.questionId}`}
						variant="composer"
						deferUntilFocus
						fallbackRows={2}
						locale={locale}
						value={explanationInput}
						onChange={setExplanationInput}
						onSubmit={handleSubmitProposal}
						placeholder={t.editor.examProposalExplanationPlaceholder}
						ariaLabel={t.editor.examProposalExplanationAria}
					/>
				</div>
			</div>
		</div>
	)
}

function ExamContributeQuestionItem({
	examId,
	question,
	questionOrder,
	partKind,
	proposals,
	isGuest,
	authorDisplayName,
	onRequireLogin
}: {
	readonly examId: ExamId
	readonly question: ExamQuestion
	readonly questionOrder: number
	readonly partKind: ExamPartKind
	readonly proposals: ReadonlyArray<ExamQuestionAnswerProposal>
	readonly isGuest: boolean
	readonly authorDisplayName?: string | undefined
	readonly onRequireLogin?: (() => void) | undefined
}) {
	const { locale, t } = useI18n()
	const partLabel = getExamPartLabel(partKind, t.exam)

	return (
		<article
			data-slot="exam-contribute-question"
			data-question-id={question.questionId}
			className="space-y-4 py-6"
		>
			<div className="space-y-2.5">
				<div className="flex flex-wrap items-baseline justify-between gap-2">
					<h2 className="text-sm font-semibold tabular-nums text-foreground">
						{t.exam.questionPrefix} {questionOrder}.
					</h2>
					<span className="text-xs font-medium text-muted-foreground">{partLabel}</span>
				</div>

				<div className="text-sm leading-relaxed text-foreground">
					<StemMarkdownRenderer markdown={question.promptMarkdown} locale={locale} />
				</div>

				<QuestionChoicesPreview question={question} locale={locale} />
			</div>

			<QuestionCommunityVotingSection
				examId={examId}
				question={question}
				proposals={proposals}
				isGuest={isGuest}
				authorDisplayName={authorDisplayName}
				onRequireLogin={onRequireLogin}
			/>
		</article>
	)
}

function ExamContributeEmptyPicker({
	starterExams,
	onSelectStarterExam,
	onBackToExam,
	onOpenAdmin
}: {
	readonly starterExams?: ReadonlyArray<MockExam> | undefined
	readonly onSelectStarterExam?: ((exam: MockExam) => void) | undefined
	readonly onBackToExam?: (() => void) | undefined
	readonly onOpenAdmin?: (() => void) | undefined
}) {
	const { locale, t } = useI18n()
	const hasStarterExams =
		starterExams !== undefined && starterExams.length > 0 && onSelectStarterExam !== undefined

	if (!hasStarterExams) {
		return (
			<section
				data-slot="exam-contribute-workspace"
				aria-label={t.exam.contributeTitle}
				className="space-y-6"
			>
				<Empty
					variant="plain"
					data-slot="exam-contribute-empty"
					title={t.exam.contributeTitle}
					description={t.exam.contributeSubtitle}
					actions={
						<>
							{onBackToExam !== undefined ? (
								<Button
									type="button"
									size="sm"
									variant="outline"
									data-slot="exam-contribute-back-btn"
									onClick={onBackToExam}
								>
									<ArrowLeft className="size-3.5" aria-hidden="true" />
									<span>{t.exam.contributeBackToExam}</span>
								</Button>
							) : null}
							{onOpenAdmin !== undefined ? (
								<Button type="button" size="sm" variant="secondary" onClick={onOpenAdmin}>
									{t.admin.examsTitle}
								</Button>
							) : null}
						</>
					}
				/>
			</section>
		)
	}

	return (
		<section
			data-slot="exam-contribute-workspace"
			aria-label={t.exam.contributeTitle}
			className="space-y-6"
		>
			<header className="space-y-3">
				{onBackToExam !== undefined ? (
					<div>
						<Button
							type="button"
							variant="outline"
							size="xs"
							data-slot="exam-contribute-back-btn"
							onClick={onBackToExam}
						>
							<ArrowLeft className="size-3.5" aria-hidden="true" />
							<span>{t.exam.contributeBackToExam}</span>
						</Button>
					</div>
				) : null}
				<h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
					{t.exam.contributeTitle}
				</h1>
				<p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
					{t.exam.contributeSubtitle}
				</p>
			</header>

			<div data-slot="starter-exam-picker" className="grid gap-4 md:grid-cols-3">
				{starterExams.map((starter) => (
					<div
						key={starter.examId}
						className="flex flex-col justify-between gap-4 rounded border border-border/80 bg-card p-5 transition-colors duration-150 ease-out hover:border-primary-border/70"
					>
						<div className="space-y-2">
							<div className="flex items-center gap-2 text-xs font-medium tabular-nums text-muted-foreground">
								<SubjectIcon subject={starter.subject} size="xs" />
								<span>
									{t.exam.paperSubtitleFormat(
										formatSubjectLabel(starter.subject, locale),
										Math.round(starter.durationSeconds / 60),
										starter.questions.length
									)}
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
							className="w-full"
							onClick={() => onSelectStarterExam(starter)}
						>
							{t.exam.contributeCta}
						</Button>
					</div>
				))}
			</div>
		</section>
	)
}

function ExamContributeActiveView({
	exam,
	starterExams,
	isGuest,
	onSelectStarterExam,
	onBackToExam,
	onRequireLogin
}: {
	readonly exam: MockExam
	readonly starterExams?: ReadonlyArray<MockExam> | undefined
	readonly isGuest: boolean
	readonly onSelectStarterExam?: ((exam: MockExam) => void) | undefined
	readonly onBackToExam?: (() => void) | undefined
	readonly onRequireLogin?: (() => void) | undefined
}) {
	const { locale, t } = useI18n()
	const proposalsResult = useExamAnswerProposalsResult()
	const studentProgressResult = useStudentProgressResult()
	const allProposals = AsyncResult.getOrElse(proposalsResult, () => EMPTY_PROPOSALS)
	const studentProgress = AsyncResult.getOrElse(
		studentProgressResult,
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const signedInAuthorName =
		!isGuest &&
		studentProgress.profile?.displayName !== undefined &&
		studentProgress.profile.displayName.trim().length > 0
			? studentProgress.profile.displayName.trim()
			: undefined

	const filterAtom = useMemo(() => Atom.make<ContributeFilter>("all"), [exam.examId])
	const [activeFilter, setActiveFilter] = useAtom(filterAtom)

	const { proposalsByQuestionId, coveredQuestionCount, unproposedCount, totalVotes } =
		useMemo(() => {
			const map = new Map<QuestionId, Array<ExamQuestionAnswerProposal>>()
			for (const proposal of allProposals) {
				if (proposal.examId !== exam.examId) {
					continue
				}
				const existing = map.get(proposal.questionId)
				if (existing !== undefined) {
					existing.push(proposal)
				} else {
					map.set(proposal.questionId, [proposal])
				}
			}
			let covered = 0
			let unproposed = 0
			let votes = 0
			for (const question of exam.questions) {
				const bucket = map.get(question.questionId)
				if (bucket !== undefined && bucket.length > 0) {
					covered += 1
					for (const item of bucket) {
						votes += item.voteCount
					}
				} else {
					unproposed += 1
				}
			}
			return {
				proposalsByQuestionId: map,
				coveredQuestionCount: covered,
				unproposedCount: unproposed,
				totalVotes: votes
			}
		}, [allProposals, exam.examId, exam.questions])

	const partitioned = useMemo(() => partitionExamQuestionsByPart(exam.questions), [exam.questions])
	const hasPart1 = partitioned.part1.length > 0
	const hasPart2 = partitioned.part2.length > 0
	const hasPart3 = partitioned.part3.length > 0

	const effectiveFilter: ContributeFilter =
		(activeFilter === "part1" && !hasPart1) ||
		(activeFilter === "part2" && !hasPart2) ||
		(activeFilter === "part3" && !hasPart3)
			? "all"
			: activeFilter

	const filteredEntries = useMemo(() => {
		const entries: Array<{
			readonly question: ExamQuestion
			readonly questionOrder: number
			readonly partKind: ExamPartKind
			readonly proposals: ReadonlyArray<ExamQuestionAnswerProposal>
		}> = []
		for (let idx = 0; idx < exam.questions.length; idx += 1) {
			const question = exam.questions[idx]
			if (question === undefined) {
				continue
			}
			const partKind = getExamQuestionPartKind(question)
			const proposals = proposalsByQuestionId.get(question.questionId) ?? EMPTY_PROPOSALS
			const matches =
				effectiveFilter === "all" ||
				(effectiveFilter === "unproposed" ? proposals.length === 0 : partKind === effectiveFilter)
			if (matches) {
				entries.push({
					question,
					questionOrder: idx + 1,
					partKind,
					proposals
				})
			}
		}
		return entries
	}, [effectiveFilter, exam.questions, proposalsByQuestionId])

	const showStarterSwitcher =
		starterExams !== undefined && starterExams.length > 1 && onSelectStarterExam !== undefined

	return (
		<section
			data-slot="exam-contribute-workspace"
			aria-label={t.exam.contributeTitle}
			className="space-y-6"
		>
			<header className="space-y-4">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex flex-wrap items-center gap-2">
						{onBackToExam !== undefined ? (
							<Button
								type="button"
								variant="outline"
								size="xs"
								data-slot="exam-contribute-back-btn"
								onClick={onBackToExam}
							>
								<ArrowLeft className="size-3.5" aria-hidden="true" />
								<span>{t.exam.contributeBackToExam}</span>
							</Button>
						) : null}
					</div>

					<div className="flex flex-wrap items-center gap-2">
						{showStarterSwitcher ? (
							<div data-slot="exam-starter-switcher" className="flex flex-wrap items-center gap-2">
								<span className="text-xs font-medium text-muted-foreground">
									{t.exam.switcherLabel}
								</span>
								<UiSegmentedControl.Root
									variant="subtle"
									aria-label={t.exam.switcherLabel}
									dataControlId="exam-contribute-starter-switcher"
									value={exam.examId}
									onValueChange={(nextExamId) => {
										if (nextExamId === null) {
											return
										}
										const chosen = starterExams.find((candidate) => candidate.examId === nextExamId)
										if (chosen !== undefined) {
											onSelectStarterExam(chosen)
										}
									}}
								>
									{starterExams.map((candidate) => (
										<UiSegmentedControl.Item
											key={candidate.examId}
											value={candidate.examId}
											data-slot="select-starter-exam-btn"
											data-exam-id={candidate.examId}
											dataItemId={`exam-contribute-starter-${candidate.examId}`}
										>
											{formatSubjectLabel(candidate.subject, locale)}
										</UiSegmentedControl.Item>
									))}
								</UiSegmentedControl.Root>
							</div>
						) : null}

						{isGuest && onRequireLogin !== undefined ? (
							<Button
								type="button"
								variant="ghost"
								size="xs"
								data-slot="exam-contribute-login-btn"
								onClick={onRequireLogin}
							>
								{t.community.guestReplyCta}
							</Button>
						) : null}
					</div>
				</div>

				<div className="space-y-2">
					<h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
						{t.exam.contributeTitle}
					</h1>
					<p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
						{t.exam.contributeSubtitle}
					</p>
					<div
						data-slot="exam-contribute-context"
						className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-sm"
					>
						<span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
							<SubjectIcon subject={exam.subject} size="xs" />
							<span>{exam.title}</span>
						</span>
						<span className="text-border" aria-hidden="true">
							/
						</span>
						<span className="text-xs font-medium tabular-nums text-muted-foreground">
							{t.exam.paperSubtitleFormat(
								formatSubjectLabel(exam.subject, locale),
								Math.round(exam.durationSeconds / 60),
								exam.questions.length
							)}
						</span>
						<span className="text-border" aria-hidden="true">
							/
						</span>
						<span
							data-slot="exam-contribute-coverage"
							className="inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-accent-ink"
						>
							<Users className="size-3.5 shrink-0" aria-hidden="true" />
							<span>
								{t.exam.contributeCoverageFormat(
									coveredQuestionCount,
									exam.questions.length,
									totalVotes
								)}
							</span>
						</span>
					</div>
				</div>
			</header>

			<div className="border-b border-border/80">
				<UiSegmentedControl.Root
					variant="underline"
					aria-label={t.exam.contributeFilterAria}
					dataControlId="exam-contribute-filter"
					value={effectiveFilter}
					onValueChange={(nextValue) => {
						const parsed = parseContributeFilter(nextValue)
						if (parsed !== undefined) {
							setActiveFilter(parsed)
						}
					}}
					className="flex flex-wrap gap-1"
				>
					<UiSegmentedControl.Item
						value="all"
						dataItemId="exam-contribute-filter-all"
						className="min-h-9 pb-2"
					>
						<span>{t.exam.contributeFilterAll}</span>
						<span className="tabular-nums text-muted-foreground">({exam.questions.length})</span>
					</UiSegmentedControl.Item>
					{hasPart1 ? (
						<UiSegmentedControl.Item
							value="part1"
							dataItemId="exam-contribute-filter-part1"
							className="min-h-9 pb-2"
						>
							<span>{t.exam.contributeFilterPart1}</span>
							<span className="tabular-nums text-muted-foreground">
								({partitioned.part1.length})
							</span>
						</UiSegmentedControl.Item>
					) : null}
					{hasPart2 ? (
						<UiSegmentedControl.Item
							value="part2"
							dataItemId="exam-contribute-filter-part2"
							className="min-h-9 pb-2"
						>
							<span>{t.exam.contributeFilterPart2}</span>
							<span className="tabular-nums text-muted-foreground">
								({partitioned.part2.length})
							</span>
						</UiSegmentedControl.Item>
					) : null}
					{hasPart3 ? (
						<UiSegmentedControl.Item
							value="part3"
							dataItemId="exam-contribute-filter-part3"
							className="min-h-9 pb-2"
						>
							<span>{t.exam.contributeFilterPart3}</span>
							<span className="tabular-nums text-muted-foreground">
								({partitioned.part3.length})
							</span>
						</UiSegmentedControl.Item>
					) : null}
					<UiSegmentedControl.Item
						value="unproposed"
						dataItemId="exam-contribute-filter-unproposed"
						className="min-h-9 pb-2"
					>
						<span>{t.exam.contributeFilterUnproposed}</span>
						<span className="tabular-nums text-muted-foreground">({unproposedCount})</span>
					</UiSegmentedControl.Item>
				</UiSegmentedControl.Root>
			</div>

			<div className="divide-y divide-border/70 rounded border border-border/80 bg-card px-5 py-2 sm:px-8">
				{filteredEntries.length === 0 ? (
					<p
						data-slot="exam-contribute-no-matches"
						className="py-12 text-center text-sm text-muted-foreground"
					>
						{t.exam.contributeNoMatches}
					</p>
				) : (
					filteredEntries.map((entry) => (
						<ExamContributeQuestionItem
							key={entry.question.questionId}
							examId={exam.examId}
							question={entry.question}
							questionOrder={entry.questionOrder}
							partKind={entry.partKind}
							proposals={entry.proposals}
							isGuest={isGuest}
							authorDisplayName={signedInAuthorName}
							onRequireLogin={onRequireLogin}
						/>
					))
				)}
			</div>
		</section>
	)
}

export function ExamContributeWorkspace({
	exam = null,
	starterExams,
	isLoading = false,
	isGuest = false,
	onSelectStarterExam,
	onBackToExam,
	onOpenAdmin,
	onRequireLogin
}: ExamContributeWorkspaceProps) {
	const { t } = useI18n()

	if (isLoading) {
		return <ExamContributeWorkspaceSkeleton ariaLabel={t.exam.contributeTitle} />
	}

	if (exam === null || exam === undefined) {
		return (
			<ExamContributeEmptyPicker
				starterExams={starterExams}
				onSelectStarterExam={onSelectStarterExam}
				onBackToExam={onBackToExam}
				onOpenAdmin={onOpenAdmin}
			/>
		)
	}

	return (
		<ExamContributeActiveView
			exam={exam}
			starterExams={starterExams}
			isGuest={isGuest}
			onSelectStarterExam={onSelectStarterExam}
			onBackToExam={onBackToExam}
			onRequireLogin={onRequireLogin}
		/>
	)
}
