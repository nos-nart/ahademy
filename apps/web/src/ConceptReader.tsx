import {
	type BackwardNodeId,
	type ConceptPack,
	deriveMethodRecognitionAndTrapCheck,
	deriveMistakeTransferCheck,
	ExamQuestion,
	ExamQuestionAnswer,
	formatGradeOrTrackLabel,
	formatStageLabel,
	formatSubjectLabel,
	type LessonFeedbackReason,
	type MockExam,
	MultipleChoiceAnswer,
	type PracticeDifficulty,
	type PracticeExercise,
	type ProblemType,
	type QuestionAiCoachingRequest,
	QuestionId,
	resolveExerciseCounterfactualTwist,
	ShortResponseAnswer,
	type ShortResponseQuestion,
	type SolutionMethod,
	STAGE_PEDAGOGY_LABELS_EN,
	STAGE_PEDAGOGY_LABELS_VI,
	type StudentMistakeSource,
	SUBJECT_METHODOLOGY_LABELS,
	SUBJECT_METHODOLOGY_LABELS_EN,
	scoreExamQuestion,
	TrueFalseClusterAnswer,
	validateThptPart3GridInput
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Dialog,
	Field,
	Input,
	StemMarkdownRenderer,
	SubjectIcon
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { AsyncResult } from "effect/reactivity"
import { useState } from "react"
import { BackwardStepperDrill } from "./BackwardStepperDrill"
import {
	ConceptStudyStudioSection,
	type StudyStudioTab
} from "./domains/curriculum/study-studio"
import { useI18n } from "./i18n"
import { InteractiveLabDrill } from "./InteractiveLabDrill"
import { LazyStemMarkdownEditor } from "./shared/LazyStemMarkdownEditor"
import {
	EMPTY_COMMUNITY_VIEW_DATA,
	EMPTY_PROGRESS_VIEW_DATA,
	getLessonHelpfulCountFromCommunity,
	lessonFooterUiAtomFamily,
	markMistakeRepairedInAtoms,
	recordLearningAttemptInAtoms,
	recordWhatIfTwistInAtoms,
	submitLessonFeedbackInAtoms,
	useAhademyAtomRegistry,
	useCommunityStateResult,
	useStudentProgressResult
} from "./state/ahademy-atoms"

export interface LessonMethodContributionInput {
	readonly conceptId: string
	readonly problemTypeTitle: string
	readonly methodLabel: string
	readonly whenToUse: string
	readonly solutionStepsMarkdown: string
}

export type PracticeExerciseAiRequest = QuestionAiCoachingRequest

const OPTION_LETTERS = ["A", "B", "C", "D"] as const
const STATEMENT_LETTERS = ["a", "b", "c", "d"] as const

const DIFFICULTY_LABELS_VI: Readonly<Record<PracticeDifficulty, string>> = {
	basic: "Cơ bản",
	intermediate: "Vận dụng",
	advanced: "Nâng cao"
}

const DIFFICULTY_LABELS_EN: Readonly<Record<PracticeDifficulty, string>> = {
	basic: "Basic",
	intermediate: "Intermediate",
	advanced: "Advanced"
}

export interface ConceptReaderProps {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly relatedExams?: ReadonlyArray<MockExam> | undefined
	readonly defaultContributeModalOpen?: boolean | undefined
	readonly defaultOpenCheckpoints?: boolean | undefined
	readonly defaultRevealedSolutions?: boolean | undefined
	readonly defaultStudioTab?: StudyStudioTab | undefined
	readonly onOpenApplications?: (() => void) | undefined
	readonly onOpenExamForQuestion?: ((exam: MockExam) => void) | undefined
	readonly onOpenCommunityForConcept?: (() => void) | undefined
	readonly onContributeLessonMethod?:
		| ((input: LessonMethodContributionInput) => void)
		| undefined
	readonly onAskAiAboutExercise?:
		| ((request: PracticeExerciseAiRequest) => void)
		| undefined
}

function ConceptReaderBody({
	resetKey,
	pack,
	relatedExams,
	defaultContributeModalOpen = false,
	defaultOpenCheckpoints = false,
	defaultRevealedSolutions = false,
	defaultStudioTab = "flashcards",
	onOpenApplications,
	onOpenExamForQuestion,
	onOpenCommunityForConcept,
	onContributeLessonMethod,
	onAskAiAboutExercise
}: ConceptReaderProps) {
	const { locale, t } = useI18n()
	const registry = useAhademyAtomRegistry()
	const studentProgressResult = useStudentProgressResult()
	const communityResult = useCommunityStateResult()
	const communityData = AsyncResult.getOrElse(
		communityResult,
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const lessonHelpfulCount = getLessonHelpfulCountFromCommunity(
		communityData,
		pack.conceptId
	)
	const studentProgress = AsyncResult.getOrElse(
		studentProgressResult,
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const pendingTopicMistakes = (studentProgress.mistakeQueue ?? []).filter(
		(m) => m.conceptId === pack.conceptId && m.status === "needs_repair"
	)

	const [selectedTypeIndex, setSelectedTypeIndex] = useState(0)
	const [selectedMethodIndex, setSelectedMethodIndex] = useState(0)
	const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState<
		"all" | PracticeDifficulty
	>("all")
	const [methodRecognitionState, setMethodRecognitionState] = useState<{
		readonly selectedId: string | null
		readonly hasLoggedWrong: boolean
		readonly hasLoggedPass: boolean
	}>({
		selectedId: null,
		hasLoggedWrong: false,
		hasLoggedPass: false
	})
const resetMethodRecognitionState = () =>
		setMethodRecognitionState({
			selectedId: null,
			hasLoggedWrong: false,
			hasLoggedPass: false
		})
	const selectedMethodRecognitionId = methodRecognitionState.selectedId
	const [trapAttemptState, setTrapAttemptState] = useState<{
		readonly selectedId: string | null
		readonly hasLoggedWrong: boolean
		readonly hasLoggedPass: boolean
	}>({
		selectedId: null,
		hasLoggedWrong: false,
		hasLoggedPass: false
	})
	const selectedTrapRuleId = trapAttemptState.selectedId
	const resetTrapAttemptState = () =>
		setTrapAttemptState({
			selectedId: null,
			hasLoggedWrong: false,
			hasLoggedPass: false
		})
	const [whatIfTwistSelections, setWhatIfTwistSelections] = useState<
		Record<string, 0 | 1 | 2>
	>({})
	const [focusSection, setFocusSection] = useState<
		"all" | "intuition" | "methods" | "practice" | "studio"
	>("all")
	const [repairTransferSelections, setRepairTransferSelections] = useState<
		Record<string, 0 | 1 | 2>
	>({})
	const [openCheckpointExerciseIds, setOpenCheckpointExerciseIds] = useState<
		Record<string, boolean>
	>({})
	const [checkpointSelections, setCheckpointSelections] = useState<
		Record<
			string,
			{
				readonly chosenIdx: 0 | 1 | 2 | 3
				readonly hasLoggedWrong: boolean
				readonly hasLoggedPass: boolean
			}
		>
	>({})
	const [exerciseAnswers, setExerciseAnswers] = useState<
		Record<string, ExamQuestionAnswer>
	>({})
	const [exerciseShortInputs, setExerciseShortInputs] = useState<
		Record<string, string>
	>({})
	const [checkedExercises, setCheckedExercises] = useState<
		Record<
			string,
			{
				isCorrect: boolean
				pointsEarned: number
				maxPoints: number
				isEmptyWarning?: boolean | undefined
			}
		>
	>({})
	const [revealedMethodExerciseIds, setRevealedMethodExerciseIds] = useState<
		Record<string, boolean>
	>({})
	const [activeExerciseMethodIdx, setActiveExerciseMethodIdx] = useState<
		Record<string, number>
	>({})
	const [isContributeModalOpen, setIsContributeModalOpen] = useState(
		defaultContributeModalOpen
	)
	const [draftProblemTypeTitle, setDraftProblemTypeTitle] = useState("")
	const [draftMethodLabel, setDraftMethodLabel] = useState("")
	const [draftWhenToUse, setDraftWhenToUse] = useState("")
	const [draftSolutionSteps, setDraftSolutionSteps] = useState("")
	const [submittedContributionLabel, setSubmittedContributionLabel] = useState<
		string | null
	>(null)
	const [footerUiState, setFooterUiState] = useAtom(
		lessonFooterUiAtomFamily(resetKey)
	)
	const lessonHelpfulVoteState = footerUiState.voteState
	const selectedFeedbackReason = footerUiState.selectedReason
	const feedbackComment = footerUiState.comment
	const feedbackSubmitted = footerUiState.submitted
	const setLessonHelpfulVoteState = (
		voteState: "idle" | "helpful" | "unhelpful"
	) => setFooterUiState((prev) => ({ ...prev, voteState }))
	const setSelectedFeedbackReason = (selectedReason: LessonFeedbackReason) =>
		setFooterUiState((prev) => ({ ...prev, selectedReason }))
	const setFeedbackComment = (comment: string) =>
		setFooterUiState((prev) => ({ ...prev, comment }))
	const setFeedbackSubmitted = (submitted: boolean) =>
		setFooterUiState((prev) => ({ ...prev, submitted }))

	const openContributePreset = (prefix: string) => {
		setDraftProblemTypeTitle(activeProblemType?.title ?? pack.title)
		setDraftMethodLabel(prefix)
		setIsContributeModalOpen(true)
	}

	const problemTypes: ReadonlyArray<ProblemType> = pack.problemTypes ?? []
	const activeProblemType: ProblemType | undefined =
		problemTypes[selectedTypeIndex] ?? problemTypes[0]
	const methods: ReadonlyArray<SolutionMethod> =
		activeProblemType?.methods ?? []
	const activeMethod: SolutionMethod | undefined =
		methods[selectedMethodIndex] ?? methods[0]

	const allPracticeExercises: ReadonlyArray<PracticeExercise> =
		activeProblemType?.practiceExercises ?? []
	const filteredExercises: ReadonlyArray<PracticeExercise> =
		selectedDifficultyFilter === "all"
			? allPracticeExercises
			: allPracticeExercises.filter(
					(ex) => ex.difficulty === selectedDifficultyFilter
				)

	const activeTree = activeMethod?.backwardTree ?? pack.backwardTree
	const activeForwardExecution =
		activeMethod?.forwardExecution ?? pack.forwardExecution
	const activeResetKey = `${resetKey}:${locale}:${pack.conceptId}:${pack.version}:${activeProblemType?.typeId ?? "default"}:${activeMethod?.methodId ?? "default"}`
	const intuitionCheck = deriveMethodRecognitionAndTrapCheck(
		pack,
		activeProblemType,
		selectedMethodIndex,
		locale
	)

	const methodologyLabel =
		locale === "en"
			? SUBJECT_METHODOLOGY_LABELS_EN[pack.subject]
			: SUBJECT_METHODOLOGY_LABELS[pack.subject]

	const solvedCount = allPracticeExercises.filter(
		(ex) => checkedExercises[ex.exerciseId]?.isCorrect === true
	).length

	const clearCheckedExercise = (exerciseId: string) => {
		setCheckedExercises((prev) => {
			if (prev[exerciseId] === undefined) {
				return prev
			}
			const next = { ...prev }
			delete next[exerciseId]
			return next
		})
	}

	const recordTopicAttempt = (input: {
		readonly source: StudentMistakeSource
		readonly isCorrect: boolean
		readonly promptSummary: string
		readonly repairHintMarkdown: string
		readonly exerciseId?: string | undefined
		readonly exerciseDifficulty?: PracticeDifficulty | undefined
		readonly isMethodRecognitionPass?: boolean | undefined
		readonly isTreeComplete?: boolean | undefined
		readonly failedNodeId?: BackwardNodeId | undefined
	}) => {
		recordLearningAttemptInAtoms(registry, {
			conceptId: pack.conceptId,
			conceptTitle: pack.title,
			subject: pack.subject,
			...(activeProblemType !== undefined
				? {
						problemTypeId: activeProblemType.typeId,
						problemTypeTitle: activeProblemType.title
					}
				: {}),
			...(input.exerciseId !== undefined
				? { exerciseId: input.exerciseId }
				: {}),
			...(input.exerciseDifficulty !== undefined
				? { exerciseDifficulty: input.exerciseDifficulty }
				: {}),
			...(input.isMethodRecognitionPass !== undefined
				? { isMethodRecognitionPass: input.isMethodRecognitionPass }
				: {}),
			...(input.isTreeComplete !== undefined
				? { isTreeComplete: input.isTreeComplete }
				: {}),
			...(input.failedNodeId !== undefined
				? { failedNodeId: input.failedNodeId }
				: {}),
			source: input.source,
			isCorrect: input.isCorrect,
			promptSummary: input.promptSummary,
			repairHintMarkdown: input.repairHintMarkdown
		})
	}

	const formatAttemptForAi = (
		exercise: PracticeExercise,
		answer: ExamQuestionAnswer | undefined
	): string | undefined => {
		if (answer === undefined) {
			return undefined
		}
		return ExamQuestionAnswer.match(answer, {
			MultipleChoiceAnswer: (mc) => {
				const letter = OPTION_LETTERS[mc.selectedOptionIndex] ?? "A"
				const optionText = ExamQuestion.match(exercise.question, {
					MultipleChoiceQuestion: (q) =>
						q.options[mc.selectedOptionIndex] ?? "",
					TrueFalseClusterQuestion: () => "",
					ShortResponseQuestion: () => ""
				})
				return optionText.length > 0 ? `${letter}. ${optionText}` : letter
			},
			ShortResponseAnswer: (sr) => {
				const trimmed = sr.rawText.trim()
				return trimmed.length > 0 ? trimmed : undefined
			},
			TrueFalseClusterAnswer: (tf) => {
				const labels = ["a", "b", "c", "d"] as const
				const parts = tf.choices.flatMap((choice, idx) =>
					choice === null
						? []
						: [
								`${labels[idx] ?? "a"}: ${choice ? t.exam.trueButton : t.exam.falseButton}`
							]
				)
				return parts.length > 0 ? parts.join(", ") : undefined
			}
		})
	}

	const isPracticeAnswerBlank = (
		answer: ExamQuestionAnswer | undefined
	): boolean => {
		if (answer === undefined) {
			return true
		}
		return ExamQuestionAnswer.match(answer, {
			MultipleChoiceAnswer: () => false,
			ShortResponseAnswer: (sr) => sr.rawText.trim().length === 0,
			TrueFalseClusterAnswer: (tf) =>
				tf.choices.every((choice) => choice === null)
		})
	}

	const checkExerciseAnswer = (exercise: PracticeExercise) => {
		const currentAnswer = exerciseAnswers[exercise.exerciseId]
		if (isPracticeAnswerBlank(currentAnswer)) {
			setCheckedExercises((prev) => ({
				...prev,
				[exercise.exerciseId]: {
					isCorrect: false,
					pointsEarned: 0,
					maxPoints: 0,
					isEmptyWarning: true
				}
			}))
			return
		}
		const detail = scoreExamQuestion(exercise.question, currentAnswer, {
			subject: pack.subject
		})
		setCheckedExercises((prev) => ({
			...prev,
			[exercise.exerciseId]: {
				isCorrect: detail.isFullyCorrect,
				pointsEarned: detail.pointsEarned,
				maxPoints: detail.maxPoints
			}
		}))
		recordTopicAttempt({
			exerciseId: exercise.exerciseId,
			exerciseDifficulty: exercise.difficulty,
			source: "practice_exercise",
			isCorrect: detail.isFullyCorrect,
			promptSummary: exercise.title,
			repairHintMarkdown: exercise.question.explanationMarkdown
		})
		if (detail.isFullyCorrect) {
			setRevealedMethodExerciseIds((prev) => ({
				...prev,
				[exercise.exerciseId]: true
			}))
		}
	}

	const retryExercise = (exerciseId: string) => {
		clearCheckedExercise(exerciseId)
		setExerciseAnswers((prev) => {
			const next = { ...prev }
			delete next[exerciseId]
			return next
		})
		setExerciseShortInputs((prev) => {
			const next = { ...prev }
			delete next[exerciseId]
			return next
		})
		setRevealedMethodExerciseIds((prev) => {
			const next = { ...prev }
			delete next[exerciseId]
			return next
		})
		setWhatIfTwistSelections((prev) => {
			const next = { ...prev }
			delete next[exerciseId]
			return next
		})
		setCheckpointSelections((prev) => {
			const prefix = `${exerciseId}:`
			let changed = false
			const next: typeof prev = {}
			for (const [key, entry] of Object.entries(prev)) {
				if (key.startsWith(prefix)) {
					changed = true
					continue
				}
				next[key] = entry
			}
			return changed ? next : prev
		})
	}

	const backwardStepperElement = (
		<BackwardStepperDrill
			resetKey={activeResetKey}
			tree={activeTree}
			forwardExecution={activeForwardExecution}
			onSelectRuleOutcome={(outcome) =>
				recordTopicAttempt({
					failedNodeId: outcome.ruleNodeId,
					source: "backward_stepper",
					isCorrect: outcome.isCorrect,
					isTreeComplete: outcome.isTreeComplete,
					promptSummary: outcome.promptSummary,
					repairHintMarkdown: outcome.hintMessage
				})
			}
			onAskAiAboutStep={
				onAskAiAboutExercise !== undefined
					? (stepSummary) => {
							const backwardQuestion: ShortResponseQuestion = {
								_tag: "ShortResponseQuestion",
								questionId: QuestionId.makeUnsafe(
									`backward-${pack.conceptId}-${activeTree.goalNodeId}`
								),
								promptMarkdown: `${pack.title}\n\n${stepSummary}`,
								expectedNumericAnswer: 0,
								tolerance: 0.01,
								explanationMarkdown: activeForwardExecution.finalAnswerText,
								conceptId: pack.conceptId,
								backwardTree: activeTree
							}
							onAskAiAboutExercise({
								question: backwardQuestion,
								referenceSolutionMarkdown: activeForwardExecution.steps
									.map(
										(step) =>
											`${step.stepNumber}. ${step.description}: $$${step.latexExpression}$$`
									)
									.join("\n"),
								coachingStyle: "step_by_step_hint",
								studentAttemptMarkdown: stepSummary
							})
						}
					: undefined
			}
		/>
	)

	return (
		<article className="space-y-6">
			<header className="flex flex-wrap items-start justify-between gap-4">
				<div className="space-y-2">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="default" data-slot="concept-stage-badge">
							{formatStageLabel(pack.stage, locale)}
						</Badge>
						<Badge variant="secondary">
							{formatGradeOrTrackLabel(pack.gradeOrTrack, locale)}
						</Badge>
						<Badge variant="outline" className="gap-1.5">
							<SubjectIcon subject={pack.subject} size="xs" />
							<span>{formatSubjectLabel(pack.subject, locale)}</span>
						</Badge>
						<Badge variant="outline" data-slot="stage-pedagogy-badge">
							{locale === "en"
								? STAGE_PEDAGOGY_LABELS_EN[pack.stage]
								: STAGE_PEDAGOGY_LABELS_VI[pack.stage]}
						</Badge>
						<Badge
							variant="secondary"
							data-slot="subject-methodology-banner"
						>
							{methodologyLabel}
						</Badge>
					</div>
					<h1 className="text-2xl font-bold tracking-tight text-foreground">
						{pack.title}
					</h1>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{onOpenApplications !== undefined ? (
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="open-applications-route-btn"
							onClick={onOpenApplications}
						>
							{t.conceptReader.openApplicationsButton}
						</Button>
					) : null}

					<Dialog
						open={isContributeModalOpen}
						onOpenChange={setIsContributeModalOpen}
					>
						<Dialog.Trigger
							render={
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="open-contribute-lesson-modal"
								/>
							}
						>
							{locale === "en"
								? "Contribute Problem Type / Method"
								: "Đóng góp Dạng bài / Cách giải mới"}
						</Dialog.Trigger>
						<Dialog.Content
							data-slot="contribute-lesson-dialog"
							className="max-w-lg space-y-4"
						>
							<Dialog.Header>
								<Dialog.Title>
									{locale === "en"
										? "Contribute a Problem Type or Solution Method"
										: "Đóng góp Dạng bài hoặc Cách giải mới"}
								</Dialog.Title>
								<Dialog.Description>
									{locale === "en"
										? "Share an alternative solution strategy or problem archetype for this topic. Admin will review before publishing."
										: "Chia sẻ thêm dạng bài tập hoặc cách giải khác (ví dụ: Bảo toàn e, Ghép trục, Quy hoạch động...). Nội dung sẽ được Admin duyệt trước khi xuất bản."}
								</Dialog.Description>
							</Dialog.Header>
							<div className="space-y-3.5">
								<Field label={t.conceptReader.contribProblemTypeLabel} required>
									<Input
										aria-label={t.conceptReader.contribProblemTypeLabel}
										placeholder={t.conceptReader.contribProblemTypePlaceholder}
										value={draftProblemTypeTitle}
										onChange={(e) =>
											setDraftProblemTypeTitle(e.currentTarget.value)
										}
									/>
								</Field>
								<Field label={t.conceptReader.contribMethodLabel} required>
									<Input
										aria-label={t.conceptReader.contribMethodLabel}
										placeholder={t.conceptReader.contribMethodPlaceholder}
										value={draftMethodLabel}
										onChange={(e) => setDraftMethodLabel(e.currentTarget.value)}
									/>
								</Field>
								<Field label={t.conceptReader.contribWhenLabel}>
									<Input
										aria-label={t.conceptReader.contribWhenLabel}
										placeholder={t.conceptReader.contribWhenPlaceholder}
										value={draftWhenToUse}
										onChange={(e) => setDraftWhenToUse(e.currentTarget.value)}
									/>
								</Field>
								<Field label={t.conceptReader.contribStepsLabel} required>
									<LazyStemMarkdownEditor
										docId={`contribute-method-${pack.conceptId}`}
										variant="composer"
										locale={locale}
										ariaLabel={t.conceptReader.contribStepsLabel}
										placeholder={t.conceptReader.contribStepsPlaceholder}
										value={draftSolutionSteps}
										onChange={setDraftSolutionSteps}
									/>
								</Field>
								{draftProblemTypeTitle.trim().length === 0 ||
								draftMethodLabel.trim().length === 0 ||
								draftSolutionSteps.trim().length === 0 ? (
									<p
										data-slot="contribute-required-hint"
										className="text-xs text-muted-foreground"
									>
										{t.conceptReader.contributeRequiredHint}
									</p>
								) : null}
							</div>
							<Dialog.Footer>
								<Dialog.Close
									render={
										<Button type="button" size="sm" variant="secondary" />
									}
								>
									{locale === "en" ? "Cancel" : "Hủy"}
								</Dialog.Close>
								<Button
									type="button"
									size="sm"
									variant="default"
									data-slot="submit-contribute-lesson-button"
									disabled={
										draftProblemTypeTitle.trim().length === 0 ||
										draftMethodLabel.trim().length === 0 ||
										draftSolutionSteps.trim().length === 0
									}
									onClick={() => {
										const trimmedType = draftProblemTypeTitle.trim()
										const trimmedMethod = draftMethodLabel.trim()
										const trimmedSteps = draftSolutionSteps.trim()
										if (
											trimmedType.length > 0 &&
											trimmedMethod.length > 0 &&
											trimmedSteps.length > 0
										) {
											onContributeLessonMethod?.({
												conceptId: pack.conceptId,
												problemTypeTitle: trimmedType,
												methodLabel: trimmedMethod,
												whenToUse: draftWhenToUse.trim(),
												solutionStepsMarkdown: trimmedSteps
											})
											setSubmittedContributionLabel(
												`${trimmedType} (${trimmedMethod})`
											)
											setDraftProblemTypeTitle("")
											setDraftMethodLabel("")
											setDraftWhenToUse("")
											setDraftSolutionSteps("")
											setIsContributeModalOpen(false)
										}
									}}
								>
									{locale === "en"
										? "Submit for Admin Review"
										: "Gửi Admin duyệt"}
								</Button>
							</Dialog.Footer>
						</Dialog.Content>
					</Dialog>
				</div>
			</header>

			{submittedContributionLabel !== null ? (
				<div
					role="status"
					data-slot="lesson-contribution-pending-banner"
					className="rounded border-2 border-primary/40 bg-primary/10 px-4 py-3 text-xs font-semibold text-foreground"
				>
					{t.conceptReader.contribPendingBannerFormat(submittedContributionLabel)}
				</div>
			) : null}

			{pendingTopicMistakes.length > 0 ? (
				<Card
					size="sm"
					data-slot="topic-mistake-repair-banner"
				>
					<CardHeader className="space-y-1">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="default">
									{locale === "en"
										? `Mistake Repair Queue (${pendingTopicMistakes.length})`
										: `Hàng đợi Sửa lỗi Chuyên đề (${pendingTopicMistakes.length})`}
								</Badge>
								<CardTitle className="text-sm">
									{locale === "en"
										? "Fix your weak steps before moving on"
										: "Ôn lại các bước em từng nhầm ở chuyên đề này"}
								</CardTitle>
							</div>
						</div>
					</CardHeader>
					<CardContent className="space-y-2 text-xs">
						{pendingTopicMistakes.map((mistake) => {
							const transferCheck = deriveMistakeTransferCheck(
								mistake,
								pack,
								locale
							)
							const chosenTransferIdx =
								repairTransferSelections[mistake.mistakeId]
							return (
								<div
									key={mistake.mistakeId}
									data-slot="topic-mistake-repair-row"
									className="space-y-2.5 rounded border border-border bg-card p-3"
								>
									<div className="space-y-1">
										<p className="font-bold text-foreground">
											{mistake.promptSummary}
										</p>
										<div className="text-muted-foreground">
											<StemMarkdownRenderer
												markdown={mistake.repairHintMarkdown}
											/>
										</div>
										<p className="text-[11px] font-medium text-primary-border">
											{t.conceptReader.transferPriorityHint}
										</p>
									</div>

									<div
										data-slot="mistake-transfer-check"
										className="space-y-2 rounded border border-border bg-muted/20 p-2.5"
									>
										<div className="text-foreground">
											<StemMarkdownRenderer
												markdown={transferCheck.promptMarkdown}
											/>
										</div>
										<div className="flex flex-wrap gap-1.5">
											{transferCheck.options.map((optText, optIdx) => {
												const typedIdx = optIdx as 0 | 1 | 2
												return (
													<Button
														key={`${mistake.mistakeId}-transfer-${typedIdx}`}
														type="button"
														size="xs"
														variant={
															chosenTransferIdx === typedIdx
																? "default"
																: "secondary"
														}
														data-slot="mistake-transfer-option-btn"
														onClick={() => {
															setRepairTransferSelections((prev) => ({
																...prev,
																[mistake.mistakeId]: typedIdx
															}))
															if (typedIdx === transferCheck.correctOptionIndex) {
																markMistakeRepairedInAtoms(
																	registry,
																	mistake.mistakeId
																)
															}
														}}
													>
														<StemMarkdownRenderer markdown={optText} />
													</Button>
												)
											})}
										</div>
										{chosenTransferIdx !== undefined &&
										chosenTransferIdx !== transferCheck.correctOptionIndex ? (
											<p
												role="status"
												data-slot="mistake-transfer-feedback"
												className="font-medium text-muted-foreground"
											>
												{t.conceptReader.transferRetryHint}
											</p>
										) : null}
									</div>
									<div className="flex justify-end">
										<Button
											type="button"
											size="xs"
											variant="ghost"
											data-slot="mark-topic-mistake-repaired-btn"
											onClick={() =>
												markMistakeRepairedInAtoms(registry, mistake.mistakeId)
											}
										>
											{t.conceptReader.markRepairedButton}
										</Button>
									</div>
								</div>
							)
						})}
					</CardContent>
				</Card>
			) : null}

			<div
				data-slot="student-lesson-flow-bar"
				className="flex flex-wrap items-center justify-between gap-2 rounded border-2 border-border bg-muted/20 px-3.5 py-2.5 text-xs"
			>
				<div className="flex flex-wrap items-center gap-1.5 font-semibold text-foreground">
					<Button
						type="button"
						size="xs"
						variant={focusSection === "all" ? "default" : "secondary"}
						data-slot="lesson-flow-step-btn"
						onClick={() => setFocusSection("all")}
					>
						{t.conceptReader.flowAllSteps}
					</Button>
					<Button
						type="button"
						size="xs"
						variant={focusSection === "intuition" ? "default" : "secondary"}
						data-slot="lesson-flow-step-btn"
						onClick={() => setFocusSection("intuition")}
					>
						{locale === "en"
							? "1. Intuition (ELI5 & Analogy)"
							: "1. Trực giác ELI5 & Ẩn dụ"}
					</Button>
					<span aria-hidden="true" className="text-muted-foreground">
						→
					</span>
					<Button
						type="button"
						size="xs"
						variant={focusSection === "methods" ? "default" : "secondary"}
						data-slot="lesson-flow-step-btn"
						onClick={() => setFocusSection("methods")}
					>
						{locale === "en"
							? "2. Multi-Method Reasoning"
							: "2. Đa hướng giải mẫu"}
					</Button>
					<span aria-hidden="true" className="text-muted-foreground">
						→
					</span>
					<Button
						type="button"
						size="xs"
						variant={focusSection === "practice" ? "default" : "secondary"}
						data-slot="lesson-flow-step-btn"
						onClick={() => setFocusSection("practice")}
					>
						{locale === "en"
							? "3. 3-Tier Practice"
							: "3. Luyện tập 3 cấp độ"}
					</Button>
					<span aria-hidden="true" className="text-muted-foreground">
						→
					</span>
					<Button
						type="button"
						size="xs"
						variant={focusSection === "studio" ? "default" : "secondary"}
						data-slot="lesson-flow-step-btn"
						onClick={() => setFocusSection("studio")}
					>
						{t.conceptReader.flowStep4Studio}
					</Button>
				</div>
				{allPracticeExercises.length > 0 ? (
					<Badge
						variant={
							solvedCount === allPracticeExercises.length
								? "default"
								: "outline"
						}
						data-slot="practice-progress-badge"
					>
						{locale === "en"
							? `Solved ${solvedCount}/${allPracticeExercises.length}`
							: `Đã giải đúng ${solvedCount}/${allPracticeExercises.length} bài`}
					</Badge>
				) : null}
			</div>

			{pack.stage === "primary" ? (
				<Card
					size="sm"
					data-slot="primary-quest-banner"
				>
					<CardContent className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
						<div className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
							<Badge variant="default">
								{locale === "en"
									? "15-Min Discovery Quest"
									: "Nhiệm vụ Khám phá 15 phút"}
							</Badge>
							<span>
								{locale === "en"
									? "Parent & Student Guide: Predict → Manipulate the visual model → Step through the bar diagram → Solve 3 practice challenges."
									: "Góc Phụ huynh & Học sinh Tiểu học: Dự đoán → Thao tác mô hình trực quan → Suy luận trên sơ đồ → Hoàn thành 3 thử thách."}
							</span>
						</div>
						<Badge variant="secondary">
							{locale === "en"
								? `Mastery: ${solvedCount}/${allPracticeExercises.length} challenges`
								: `Hoàn thành: ${solvedCount}/${allPracticeExercises.length} thử thách`}
						</Badge>
					</CardContent>
				</Card>
			) : null}

			{focusSection === "all" || focusSection === "intuition" ? (
				<section
					aria-label={t.conceptReader.realWorldAria}
					data-slot="concept-intuition-section"
					className="space-y-4"
				>
				{pack.eli5Block !== undefined ? (
					<Card size="sm" data-slot="concept-eli5-card">
						<CardHeader>
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="default">ELI5</Badge>
								<CardTitle>
									{locale === "en"
										? "0. Simple Intuition (Explain Like I'm 5)"
										: "0. Hiểu bản chất cực dễ (Giải thích ELI5)"}
								</CardTitle>
							</div>
							<CardDescription>{pack.eli5Block.summaryQuestion}</CardDescription>
						</CardHeader>
						<CardContent>
							<StemMarkdownRenderer markdown={pack.eli5Block.bodyMarkdown} />
						</CardContent>
					</Card>
				) : null}

				{pack.interactiveLab !== undefined ? (
					<InteractiveLabDrill
						resetKey={`${resetKey}-${locale}-${pack.conceptId}-v${pack.version}`}
						lab={pack.interactiveLab}
					/>
				) : null}

				<div
					data-slot="concept-real-world-preview"
					className="grid gap-4 md:grid-cols-2"
				>
					<Card
						size="sm"
						data-slot="concept-analogy-card"
						aria-label={t.conceptReader.analogyAria}
					>
						<CardHeader>
							<CardTitle>{t.conceptReader.step2Title}</CardTitle>
							<CardDescription>{pack.analogyBlock.title}</CardDescription>
						</CardHeader>
						<CardContent>
							<StemMarkdownRenderer markdown={pack.analogyBlock.bodyMarkdown} />
						</CardContent>
					</Card>

					<Card size="sm" data-slot="concept-real-world-card">
						<CardHeader>
							<CardTitle>{t.conceptReader.step1Title}</CardTitle>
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
				</div>
				{focusSection === "intuition" ? (
					<div className="flex justify-end">
						<Button
							type="button"
							size="sm"
							variant="default"
							data-slot="lesson-next-step-methods-btn"
							onClick={() => setFocusSection("methods")}
						>
							{t.conceptReader.nextStepMethods}
						</Button>
					</div>
				) : null}
				</section>
			) : null}

			{focusSection === "all" || focusSection === "methods" ? (
				activeProblemType !== undefined ? (
					<section
						aria-label={t.conceptReader.methodsWorkspaceAria}
						data-slot="problem-solving-workspace"
						className="space-y-4"
					>
					<Card size="sm">
						<CardHeader className="space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<CardTitle>
									{locale === "en"
										? "Problem Archetypes & Multi-Method Thinking"
										: "Phân dạng bài tập & Tư duy đa phương pháp giải"}
								</CardTitle>
								<div
									data-slot="problem-type-selector"
									className="flex flex-wrap gap-1.5"
								>
									{problemTypes.map((pt, idx) => (
										<Button
											key={pt.typeId}
											type="button"
											size="xs"
											variant={
												idx === selectedTypeIndex ? "default" : "secondary"
											}
											onClick={() => {
												setSelectedTypeIndex(idx)
												setSelectedMethodIndex(0)
												setSelectedDifficultyFilter("all")
												resetMethodRecognitionState()
												resetTrapAttemptState()
											}}
										>
											{pt.title}
										</Button>
									))}
								</div>
							</div>
							<CardDescription
								data-slot="problem-recognition-signals"
								className="flex flex-wrap items-baseline gap-1"
							>
								<span className="font-semibold text-foreground">
									{locale === "en"
										? "Recognition signals: "
										: "Dấu hiệu nhận biết dạng bài: "}
								</span>
								<span className="inline-block">
									<StemMarkdownRenderer
										markdown={activeProblemType.recognitionSignals}
									/>
								</span>
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div
								data-slot="problem-statement-box"
								className="rounded border border-border bg-muted/20 p-3 text-sm"
							>
								<p className="mb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
									{locale === "en"
										? "Representative Problem"
										: "Bài toán tiêu biểu"}
								</p>
								<StemMarkdownRenderer
									markdown={activeProblemType.problemStatementMarkdown}
								/>
							</div>

							{methods.length > 0 && activeMethod !== undefined ? (
								<div className="space-y-3">
									<div
										data-slot="solution-method-tabs"
										className="flex flex-wrap items-center gap-2"
									>
										{methods.map((method, mIdx) => (
											<Button
												key={method.methodId}
												type="button"
												size="xs"
												variant={
													mIdx === selectedMethodIndex ? "default" : "secondary"
												}
												onClick={() => {
													setSelectedMethodIndex(mIdx)
													resetMethodRecognitionState()
													resetTrapAttemptState()
												}}
											>
												{method.label}
											</Button>
										))}
									</div>

									<div
										data-slot="solution-method-meta"
										className="grid gap-2 rounded border border-border bg-muted/15 p-3 text-xs sm:grid-cols-2"
									>
										<div>
											<span className="font-semibold text-foreground">
												{locale === "en"
													? "When to use: "
													: "Khi nào nên dùng: "}
											</span>
											<span className="text-muted-foreground">
												{intuitionCheck.methodRecognition !== undefined &&
												selectedMethodRecognitionId === null &&
												!defaultRevealedSolutions
													? t.conceptReader.methodSignalLockedCue
													: activeMethod.whenToUse}
											</span>
										</div>
										<div>
											<span className="font-semibold text-foreground">
												{locale === "en"
													? "Method comparison / Complexity: "
													: "So sánh & Độ phức tạp: "}
											</span>
											<span className="text-muted-foreground">
												{activeMethod.comparisonNote}
											</span>
										</div>
									</div>
								</div>
							) : null}

							{intuitionCheck.methodRecognition !== undefined ||
							intuitionCheck.misconceptionTrap !== undefined ? (
								<div
									data-slot="active-intuition-check-card"
									className="space-y-3 rounded border-2 border-border bg-muted/20 p-3.5 text-xs"
								>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<span className="font-bold uppercase tracking-wide text-foreground">
											{locale === "en"
												? "Active Intuition Check: Method Signal & Common Trap"
												: "Kiểm tra nhanh Bản chất: Nhận diện Phương pháp & Tránh Bẫy Sai Lầm"}
										</span>
										<Badge variant="secondary">
											{locale === "en" ? "30s Micro-Drill" : "Phản xạ 30 giây"}
										</Badge>
									</div>

									{intuitionCheck.methodRecognition !== undefined ? (
										<div
											data-slot="method-recognition-drill"
											className="space-y-2 rounded border border-border bg-card p-3"
										>
											<p className="font-semibold text-foreground">
												{locale === "en"
													? `1. Method Signal Match — Which approach fits best when: "${intuitionCheck.methodRecognition.scenarioSignal}"?`
													: `1. Nhận diện nhanh hướng giải — Khi đề bài có dấu hiệu: "${intuitionCheck.methodRecognition.scenarioSignal}", em nên ưu tiên cách nào?`}
											</p>
											<div className="flex flex-wrap gap-2">
												{intuitionCheck.methodRecognition.options.map((opt) => (
													<Button
														key={opt.methodId}
														type="button"
														size="xs"
														variant={
															selectedMethodRecognitionId === opt.methodId
																? "default"
																: "secondary"
														}
														data-slot="method-recognition-option-btn"
														onClick={() => {
															const methodCheck =
																intuitionCheck.methodRecognition
															const isCorrectChoice =
																methodCheck !== undefined &&
																opt.methodId === methodCheck.correctMethodId
															const shouldRecordWrong =
																!isCorrectChoice &&
																!methodRecognitionState.hasLoggedWrong &&
																!methodRecognitionState.hasLoggedPass
															const shouldRecordPass =
																isCorrectChoice &&
																!methodRecognitionState.hasLoggedPass
															setMethodRecognitionState((prev) => ({
																selectedId: opt.methodId,
																hasLoggedWrong:
																	prev.hasLoggedWrong || shouldRecordWrong,
																hasLoggedPass:
																	prev.hasLoggedPass || shouldRecordPass
															}))
															if (
																methodCheck !== undefined &&
																(shouldRecordWrong || shouldRecordPass)
															) {
																const correctOption = methodCheck.options.find(
																	(candidate) =>
																		candidate.methodId ===
																		methodCheck.correctMethodId
																)
																recordTopicAttempt({
																	source: "checkpoint_step",
																	isCorrect: isCorrectChoice,
																	isMethodRecognitionPass: isCorrectChoice,
																	promptSummary: methodCheck.scenarioSignal,
																	repairHintMarkdown:
																		correctOption?.whenToUse ?? opt.whenToUse
																})
															}
														}}
													>
														{opt.label}
													</Button>
												))}
											</div>
											{selectedMethodRecognitionId !== null ? (
												<p
													role="status"
													data-slot="method-recognition-feedback"
													className="font-medium text-muted-foreground"
												>
													{selectedMethodRecognitionId ===
													intuitionCheck.methodRecognition.correctMethodId
														? locale === "en"
															? "✓ Spot on! Matching the problem signal first saves calculation time."
															: "✓ Chính xác! Nhận diện đúng dấu hiệu bài toán giúp em chọn ngay hướng giải tối ưu."
														: locale === "en"
															? "Not the fastest match — re-check the 'When to use' signal above."
															: "Chưa phải hướng tối ưu nhất cho dấu hiệu này — hãy đối chiếu lại mục 'Khi nào nên dùng' phía trên."}
												</p>
											) : null}
										</div>
									) : null}

									{intuitionCheck.misconceptionTrap !== undefined ? (
										<div
											data-slot="misconception-trap-drill"
											className="space-y-2 rounded border border-border bg-card p-3"
										>
											<p className="font-semibold text-foreground">
												{locale === "en"
													? `2. Common Misconception Trap — For "${intuitionCheck.misconceptionTrap.promptQuestion}", which formula is valid?`
													: `2. Cảnh giác Bẫy sai lầm thường gặp — Để "${intuitionCheck.misconceptionTrap.promptQuestion}", biểu thức nào dưới đây ĐÚNG bản chất?`}
											</p>
											<div className="grid gap-2 sm:grid-cols-2">
												{intuitionCheck.misconceptionTrap.orderedRules.map(
													(rule) => (
														<Button
															key={rule.nodeId}
														type="button"
														size="xs"
														variant={
															selectedTrapRuleId === rule.nodeId
																? "default"
																: "secondary"
														}
														data-slot="misconception-trap-option-btn"
														onClick={() => {
															const trap = intuitionCheck.misconceptionTrap
															if (trap === undefined) {
																return
															}
															const isCorrectRule =
																rule.nodeId === trap.correctRule.nodeId
															const shouldRecordWrong =
																!isCorrectRule &&
																!trapAttemptState.hasLoggedWrong &&
																!trapAttemptState.hasLoggedPass
															const shouldRecordPass =
																isCorrectRule && !trapAttemptState.hasLoggedPass
															setTrapAttemptState((prev) => ({
																selectedId: rule.nodeId,
																hasLoggedWrong:
																	prev.hasLoggedWrong || shouldRecordWrong,
																hasLoggedPass:
																	prev.hasLoggedPass || shouldRecordPass
															}))
															if (shouldRecordWrong || shouldRecordPass) {
																recordTopicAttempt({
																	failedNodeId: trap.trapRule.nodeId,
																	source: "misconception_trap",
																	isCorrect: isCorrectRule,
																	promptSummary:
																		locale === "en"
																			? `Formula Trap: ${trap.promptQuestion}`
																			: `Bẫy công thức: ${trap.promptQuestion}`,
																	repairHintMarkdown:
																		trap.trapRule.distractorHint
																})
															}
														}}
													>
														<StemMarkdownRenderer
															markdown={`$${rule.formulaLatex}$ — ${rule.explanation}`}
														/>
													</Button>
													)
												)}
											</div>
											{selectedTrapRuleId !== null ? (
												<div
													role="status"
													data-slot="misconception-trap-feedback"
													className="rounded border border-border bg-muted/20 p-2 text-muted-foreground"
												>
													{selectedTrapRuleId ===
													intuitionCheck.misconceptionTrap.correctRule.nodeId ? (
														<span className="font-semibold text-foreground">
															{locale === "en"
																? `✓ Correct principle! You avoided the trap: ${intuitionCheck.misconceptionTrap.trapRule.distractorHint}`
																: `✓ Chuẩn xác! Em đã tránh được bẫy: ${intuitionCheck.misconceptionTrap.trapRule.distractorHint}`}
														</span>
													) : (
														<span className="font-semibold text-foreground">
															{locale === "en"
																? `⚠️ Trap Alert: ${intuitionCheck.misconceptionTrap.trapRule.distractorHint}`
																: `⚠️ Sập bẫy thường gặp: ${intuitionCheck.misconceptionTrap.trapRule.distractorHint}`}
														</span>
													)}
												</div>
											) : null}
										</div>
									) : null}
								</div>
							) : null}
						</CardContent>
					</Card>

					{backwardStepperElement}
					{focusSection === "methods" && allPracticeExercises.length > 0 ? (
						<div className="flex justify-end">
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="lesson-next-step-practice-btn"
								onClick={() => setFocusSection("practice")}
							>
								{t.conceptReader.nextStepPractice}
							</Button>
						</div>
					) : null}
				</section>
			) : (
				backwardStepperElement
			)
		) : null}

			{(focusSection === "all" || focusSection === "practice") &&
			allPracticeExercises.length > 0 ? (
				<section
					aria-label={
						locale === "en"
							? "Progressive Practice Exercises"
							: "Thang bài tập thực hành từ Đơn giản đến Nâng cao"
					}
					data-slot="practice-ladder-section"
					className="space-y-4"
				>
					<Card size="sm">
						<CardHeader className="space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<div className="space-y-1">
									<CardTitle>
										{locale === "en"
											? "Progressive Practice Ladder (Basic → Intermediate → Advanced)"
											: "Hệ thống Bài tập từ Đơn giản đến Nâng cao"}
									</CardTitle>
									<CardDescription>
										{locale === "en"
											? `Check each step, verify your final answer instantly, and compare multiple solution methods (${solvedCount}/${allPracticeExercises.length} solved).`
											: `Làm bài theo từng cấp độ, kiểm tra từng bước suy luận, chấm đáp án tức thì và đối chiếu nhiều cách giải (${solvedCount}/${allPracticeExercises.length} câu đã hoàn thành).`}
									</CardDescription>
								</div>

								<div
									data-slot="practice-difficulty-tabs"
									className="flex flex-wrap items-center gap-1.5"
								>
									<Button
										type="button"
										size="xs"
										variant={
											selectedDifficultyFilter === "all"
												? "default"
												: "secondary"
										}
										onClick={() => setSelectedDifficultyFilter("all")}
									>
										{locale === "en"
											? `All (${allPracticeExercises.length})`
											: `Tất cả (${allPracticeExercises.length})`}
									</Button>
									{(["basic", "intermediate", "advanced"] as const).map(
										(diff) => {
											const count = allPracticeExercises.filter(
												(ex) => ex.difficulty === diff
											).length
											const label =
												locale === "en"
													? DIFFICULTY_LABELS_EN[diff]
													: DIFFICULTY_LABELS_VI[diff]
											return (
												<Button
													key={diff}
													type="button"
													size="xs"
													variant={
														selectedDifficultyFilter === diff
															? "default"
															: "secondary"
													}
													onClick={() => setSelectedDifficultyFilter(diff)}
												>
													{label} ({count})
												</Button>
											)
										}
									)}
								</div>
							</div>
						</CardHeader>

						<CardContent className="space-y-4">
							{filteredExercises.map((exercise) => {
								const diffLabel =
									locale === "en"
										? DIFFICULTY_LABELS_EN[exercise.difficulty]
										: DIFFICULTY_LABELS_VI[exercise.difficulty]
								const isCheckpointOpen =
									openCheckpointExerciseIds[exercise.exerciseId] ??
									defaultOpenCheckpoints
								const isSolutionsRevealed =
									revealedMethodExerciseIds[exercise.exerciseId] ??
									defaultRevealedSolutions
								const checkResult = checkedExercises[exercise.exerciseId]
								const currentAnswer = exerciseAnswers[exercise.exerciseId]
								const selectedSolMethodIdx =
									activeExerciseMethodIdx[exercise.exerciseId] ?? 0
								const activeSolMethod =
									exercise.solutionMethods[selectedSolMethodIdx] ??
									exercise.solutionMethods[0]

								return (
									<div
										key={exercise.exerciseId}
										data-slot="practice-exercise-card"
										data-difficulty={exercise.difficulty}
										className="space-y-3 rounded border-2 border-border bg-card p-4"
									>
										<div className="flex flex-wrap items-center justify-between gap-2">
											<div className="flex flex-wrap items-center gap-2">
												<Badge
													variant={
														exercise.difficulty === "basic"
															? "secondary"
															: exercise.difficulty === "intermediate"
																? "default"
																: "outline"
													}
												>
													{diffLabel}
												</Badge>
												<h3 className="text-sm font-bold text-foreground">
													{exercise.title}
												</h3>
											</div>
											{checkResult !== undefined ? (
												<Badge
													variant={
														checkResult.isCorrect ? "default" : "outline"
													}
													data-slot="practice-score-badge"
												>
													{checkResult.isCorrect
														? locale === "en"
															? "Correct ✓"
															: "Chính xác ✓"
														: locale === "en"
															? "Try again"
															: "Chưa đúng • Hãy thử lại"}
												</Badge>
											) : null}
										</div>

										<div className="rounded border border-border bg-muted/15 p-3 text-sm">
											<StemMarkdownRenderer
												markdown={exercise.question.promptMarkdown}
											/>
										</div>

										{exercise.checkpointSteps !== undefined &&
										exercise.checkpointSteps.length > 0 ? (
											<div className="space-y-2">
												<Button
													type="button"
													size="xs"
													variant="secondary"
													data-slot="toggle-checkpoint-steps-btn"
													onClick={() =>
														setOpenCheckpointExerciseIds((prev) => ({
															...prev,
															[exercise.exerciseId]: !isCheckpointOpen
														}))
													}
												>
													{isCheckpointOpen
														? locale === "en"
															? "Hide Step-by-Step Checkpoints"
															: "Ẩn kiểm tra từng bước suy luận"
														: locale === "en"
															? "Check Step-by-Step Formula / Intermediate Value"
															: "Kiểm tra từng bước suy luận trung gian"}
												</Button>

												{isCheckpointOpen ? (
													<div
														data-slot="practice-checkpoint-panel"
														className="space-y-3 rounded border border-border bg-muted/20 p-3"
													>
														{exercise.checkpointSteps.map((chk) => {
															const checkpointKey = `${exercise.exerciseId}:${chk.stepId}`
															const checkpointEntry =
																checkpointSelections[checkpointKey]
															const chosenIdx = checkpointEntry?.chosenIdx
															const isStepCorrect =
																chosenIdx === chk.correctOptionIndex
															return (
																<div key={chk.stepId} className="space-y-2">
																	<div className="text-xs font-semibold text-foreground">
																		<StemMarkdownRenderer
																			markdown={chk.promptMarkdown}
																		/>
																	</div>
																	<div className="grid gap-1.5 sm:grid-cols-2">
																		{chk.options.map((opt, optIdx) => {
																			const typedIdx = optIdx as 0 | 1 | 2 | 3
																			return (
																				<Button
																					key={`${chk.stepId}-${typedIdx}`}
																					type="button"
																					size="xs"
																					variant={
																						chosenIdx === typedIdx
																							? "default"
																							: "secondary"
																					}
																					onClick={() => {
																						const isCorrectChoice =
																							typedIdx ===
																							chk.correctOptionIndex
																						const shouldLogWrong =
																							!isCorrectChoice &&
																							!(
																								checkpointEntry?.hasLoggedWrong ??
																								false
																							) &&
																							!(
																								checkpointEntry?.hasLoggedPass ??
																								false
																							)
																						const shouldLogPass =
																							isCorrectChoice &&
																							!(
																								checkpointEntry?.hasLoggedPass ??
																								false
																							)
																						setCheckpointSelections((prev) => ({
																							...prev,
																							[checkpointKey]: {
																								chosenIdx: typedIdx,
																								hasLoggedWrong:
																									(prev[checkpointKey]
																										?.hasLoggedWrong ??
																										false) ||
																									shouldLogWrong,
																								hasLoggedPass:
																									(prev[checkpointKey]
																										?.hasLoggedPass ?? false) ||
																									shouldLogPass
																							}
																						}))
																						if (
																							shouldLogWrong ||
																							shouldLogPass
																						) {
																							recordTopicAttempt({
																								exerciseId: checkpointKey,
																								source: "checkpoint_step",
																								isCorrect: isCorrectChoice,
																								promptSummary: `${exercise.title} • ${chk.promptMarkdown}`,
																								repairHintMarkdown:
																									chk.explanationMarkdown
																							})
																						}
																					}}
																				>
																					<StemMarkdownRenderer markdown={opt} />
																				</Button>
																			)
																		})}
																	</div>
																	{chosenIdx !== undefined ? (
																		<div
																			data-slot="checkpoint-step-feedback"
																			className="rounded border border-border bg-background p-2 text-xs"
																		>
																			<span className="font-bold">
																				{isStepCorrect
																					? locale === "en"
																						? "Intermediate step correct: "
																						: "Bước trung gian Đúng: "
																					: locale === "en"
																						? "Hint for this step: "
																						: "Gợi ý sửa bước này: "}
																			</span>
																			<StemMarkdownRenderer
																				markdown={chk.explanationMarkdown}
																			/>
																		</div>
																	) : null}
																</div>
															)
														})}
													</div>
												) : null}
											</div>
										) : null}

										{ExamQuestion.match(exercise.question, {
											MultipleChoiceQuestion: (mc) => {
												const selectedIdx =
													currentAnswer !== undefined
														? ExamQuestionAnswer.match(currentAnswer, {
																MultipleChoiceAnswer: (a) =>
																	a.selectedOptionIndex,
																TrueFalseClusterAnswer: () => undefined,
																ShortResponseAnswer: () => undefined
															})
														: undefined
												return (
													<div
														data-slot="practice-mcq-options"
														className="grid gap-2 sm:grid-cols-2"
													>
														{mc.options.map((optionText, optIdx) => {
															const typedIdx = optIdx as 0 | 1 | 2 | 3
															const letter = OPTION_LETTERS[typedIdx]
															return (
																<Button
																	key={`${mc.questionId}-${letter}`}
																	type="button"
																	size="xs"
																	variant={
																		selectedIdx === typedIdx
																			? "default"
																			: "secondary"
																	}
																	data-slot="practice-mcq-option-btn"
																	onClick={() => {
																		clearCheckedExercise(exercise.exerciseId)
																		setExerciseAnswers((prev) => ({
																			...prev,
																			[exercise.exerciseId]:
																				MultipleChoiceAnswer.makeUnsafe({
																					_tag: "MultipleChoiceAnswer",
																					questionId: mc.questionId,
																					selectedOptionIndex: typedIdx
																				})
																		}))
																	}}
																>
																	<span className="font-bold">{letter}.</span>
																	<StemMarkdownRenderer markdown={optionText} />
																</Button>
															)
														})}
													</div>
												)
											},
											TrueFalseClusterQuestion: (tf) => {
												const currentChoices: readonly [
													boolean | null,
													boolean | null,
													boolean | null,
													boolean | null
												] =
													currentAnswer !== undefined
														? ExamQuestionAnswer.match(currentAnswer, {
																TrueFalseClusterAnswer: (a) => a.choices,
																MultipleChoiceAnswer: () =>
																	[null, null, null, null] as const,
																ShortResponseAnswer: () =>
																	[null, null, null, null] as const
															})
														: [null, null, null, null]
												return (
													<div
														data-slot="practice-tf-statements"
														className="space-y-2"
													>
														{tf.statements.map((stmt, sIdx) => {
															const keyLetter =
																STATEMENT_LETTERS[sIdx as 0 | 1 | 2 | 3]
															const selectedVal =
																currentChoices[sIdx as 0 | 1 | 2 | 3]
															const updateTf = (val: boolean) => {
																clearCheckedExercise(exercise.exerciseId)
																const nextTuple: [
																	boolean | null,
																	boolean | null,
																	boolean | null,
																	boolean | null
																] = [
																	currentChoices[0],
																	currentChoices[1],
																	currentChoices[2],
																	currentChoices[3]
																]
																nextTuple[sIdx as 0 | 1 | 2 | 3] = val
																setExerciseAnswers((prev) => ({
																	...prev,
																	[exercise.exerciseId]:
																		TrueFalseClusterAnswer.makeUnsafe({
																			_tag: "TrueFalseClusterAnswer",
																			questionId: tf.questionId,
																			choices: nextTuple
																		})
																}))
															}
															return (
																<div
																	key={`${tf.questionId}-${keyLetter}`}
																	className="space-y-1.5 rounded border border-border bg-muted/10 p-2 text-xs"
																>
																	<div className="flex flex-wrap items-center justify-between gap-2">
																		<div className="flex-1">
																			<StemMarkdownRenderer
																				markdown={stmt.textMarkdown}
																			/>
																		</div>
																		<div className="flex items-center gap-1.5">
																			<Button
																				type="button"
																				size="xs"
																				variant={
																					selectedVal === true
																						? "default"
																						: "secondary"
																				}
																				onClick={() => updateTf(true)}
																			>
																				{t.exam.trueButton}
																			</Button>
																			<Button
																				type="button"
																				size="xs"
																				variant={
																					selectedVal === false
																						? "default"
																						: "secondary"
																				}
																				onClick={() => updateTf(false)}
																			>
																				{t.exam.falseButton}
																			</Button>
																		</div>
																	</div>
																	{checkResult !== undefined &&
																	!checkResult.isEmptyWarning &&
																	stmt.explanationMarkdown !== undefined ? (
																		<div
																			data-slot="practice-tf-statement-explanation"
																			className="border-t border-border/60 pt-1.5 text-[11px] text-muted-foreground"
																		>
																			<span className="font-semibold text-foreground">
																				{t.conceptReader.tfStatementExplainPrefix}{" "}
																				{stmt.isTrue
																					? t.exam.trueButton
																					: t.exam.falseButton}
																				{" — "}
																			</span>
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
											},
											ShortResponseQuestion: (sr) => {
												const rawVal =
													exerciseShortInputs[exercise.exerciseId] ?? ""
												const gridCheck = validateThptPart3GridInput(rawVal)
												return (
													<div
														data-slot="practice-short-response"
														className="space-y-1.5"
													>
														<Input
															data-slot="practice-short-answer-input"
															inputMode="decimal"
															aria-label={`${t.conceptReader.practiceShortAriaPrefix} ${exercise.title}`}
															placeholder={t.exam.shortAnswerPlaceholder}
															className="max-w-xs"
															value={rawVal}
															onKeyDown={(e) => {
																if (e.key === "Enter") {
																	e.preventDefault()
																	checkExerciseAnswer(exercise)
																}
															}}
															onChange={(e) => {
																const text = e.currentTarget.value
																clearCheckedExercise(exercise.exerciseId)
																setExerciseShortInputs((prev) => ({
																	...prev,
																	[exercise.exerciseId]: text
																}))
																setExerciseAnswers((prev) => ({
																	...prev,
																	[exercise.exerciseId]:
																		ShortResponseAnswer.makeUnsafe({
																			_tag: "ShortResponseAnswer",
																			questionId: sr.questionId,
																			rawText: text
																		})
																}))
															}}
														/>
														{rawVal.trim().length > 0 ? (
															<p
																data-slot="practice-part3-grid-hint"
																className={
																	gridCheck.isValid
																		? "text-[11px] text-muted-foreground"
																		: "text-[11px] font-medium text-destructive"
																}
															>
																{gridCheck.isValid
																	? t.conceptReader.part3GridValid
																	: gridCheck.reason === "exceeds_4_chars"
																		? t.conceptReader.part3GridTooLong
																		: t.conceptReader.part3GridInvalid}
															</p>
														) : null}
													</div>
												)
											}
										})}

										<div className="flex flex-wrap items-center gap-2 pt-1">
											<Button
												type="button"
												size="xs"
												variant="default"
												data-slot="check-practice-answer-btn"
												onClick={() => checkExerciseAnswer(exercise)}
											>
												{locale === "en" ? "Check Answer" : "Kiểm tra đáp án"}
											</Button>

											{currentAnswer !== undefined ||
											checkResult !== undefined ? (
												<Button
													type="button"
													size="xs"
													variant="secondary"
													data-slot="retry-practice-exercise-btn"
													onClick={() => retryExercise(exercise.exerciseId)}
												>
													{locale === "en" ? "Retry" : "Làm lại"}
												</Button>
											) : null}

											<Button
												type="button"
												size="xs"
												variant="secondary"
												data-slot="reveal-practice-methods-btn"
												disabled={
													!isSolutionsRevealed &&
													(checkResult === undefined ||
														checkResult.isEmptyWarning === true) &&
													!defaultRevealedSolutions
												}
												onClick={() =>
													setRevealedMethodExerciseIds((prev) => ({
														...prev,
														[exercise.exerciseId]: !isSolutionsRevealed
													}))
												}
											>
												{isSolutionsRevealed
													? locale === "en"
														? "Hide Multi-Method Solutions"
														: "Ẩn lời giải đa phương pháp"
													: locale === "en"
														? `Compare ${exercise.solutionMethods.length} Solution Methods`
														: `Xem lời giải đa phương pháp (${exercise.solutionMethods.length} cách)`}
											</Button>

											{onAskAiAboutExercise !== undefined ? (
												<Button
													type="button"
													size="xs"
													variant="secondary"
													data-slot="practice-ask-ai-btn"
													onClick={() => {
														const attemptMarkdown = formatAttemptForAi(
															exercise,
															currentAnswer
														)
														onAskAiAboutExercise({
															question: exercise.question,
															referenceSolutionMarkdown:
																exercise.question.explanationMarkdown,
															coachingStyle: "step_by_step_hint",
															...(attemptMarkdown !== undefined
																? { studentAttemptMarkdown: attemptMarkdown }
																: {})
														})
													}}
												>
													{t.conceptReader.practiceAskAiButton}
												</Button>
											) : null}
										</div>

										{checkResult !== undefined ? (
											<div
												role="status"
												data-slot="practice-verification-feedback"
												data-outcome={
													checkResult.isEmptyWarning
														? "empty"
														: checkResult.isCorrect
															? "correct"
															: "incorrect"
												}
												className={`rounded border-2 p-3 text-xs ${
													checkResult.isEmptyWarning
														? "border-border bg-muted/40"
														: checkResult.isCorrect
															? "border-success-border bg-success/10"
															: "border-warning-border bg-warning/10"
												}`}
											>
												{checkResult.isEmptyWarning ? (
													<p className="font-semibold text-foreground">
														{t.conceptReader.practiceEmptyWarning}
													</p>
												) : checkResult.isCorrect ? (
													<>
														<p className="font-bold text-foreground">
															{t.conceptReader.practiceCorrectFeedback}
														</p>
														<div className="mt-1 text-muted-foreground">
															<StemMarkdownRenderer
																markdown={exercise.question.explanationMarkdown}
															/>
														</div>
													</>
												) : (
													<div className="space-y-2">
														<p className="font-bold text-foreground">
															{t.conceptReader.practiceIncorrectFeedbackFormat(
																checkResult.pointsEarned,
																checkResult.maxPoints
															)}
														</p>
														<p className="text-foreground">
															{t.conceptReader.practiceWrongRecoveryHint}
														</p>
														<details
															data-slot="practice-spoiler-explanation"
															className="rounded border border-border bg-card/80 p-2"
														>
															<summary className="cursor-pointer font-semibold text-primary-border select-none">
																{t.conceptReader.practiceRevealExplanationToggle}
															</summary>
															<div className="mt-2 text-muted-foreground">
																<StemMarkdownRenderer
																	markdown={
																		exercise.question.explanationMarkdown
																	}
																/>
															</div>
														</details>
													</div>
												)}
											</div>
										) : null}

										{checkResult?.isCorrect === true ||
										defaultRevealedSolutions ? (
											(() => {
												const twist = resolveExerciseCounterfactualTwist(
													exercise,
													activeProblemType,
													locale
												)
												const chosenTwistIdx =
													whatIfTwistSelections[exercise.exerciseId]
												return (
													<div
														data-slot="practice-what-if-twist-card"
														className="space-y-2 rounded border-2 border-border bg-muted/20 p-3 text-xs"
													>
														<div className="text-foreground">
															<StemMarkdownRenderer
																markdown={twist.promptMarkdown}
															/>
														</div>
														<div className="flex flex-wrap gap-1.5">
															{twist.options.map((optText, tIdx) => {
																const typedIdx = tIdx as 0 | 1 | 2
																return (
																	<Button
																		key={`${exercise.exerciseId}-twist-${typedIdx}`}
																		type="button"
																		size="xs"
																		variant={
																			chosenTwistIdx === typedIdx
																				? "default"
																				: "secondary"
																		}
																		data-slot="what-if-twist-option-btn"
																		onClick={() => {
																			setWhatIfTwistSelections((prev) => ({
																				...prev,
																				[exercise.exerciseId]: typedIdx
																			}))
																			recordWhatIfTwistInAtoms(
																				registry,
																				exercise.exerciseId,
																				typedIdx === twist.correctOptionIndex
																			)
																		}}
																	>
																		<StemMarkdownRenderer markdown={optText} />
																	</Button>
																)
															})}
														</div>
														{chosenTwistIdx !== undefined ? (
															<div
																role="status"
																data-slot="what-if-twist-feedback"
																className="rounded border border-border bg-background p-2 text-muted-foreground"
															>
																<p className="font-bold text-foreground">
																	{chosenTwistIdx === twist.correctOptionIndex
																		? locale === "en"
																			? "✓ Deep understanding verified!"
																			: "✓ Tuyệt vời! Em đã nắm vững bản chất khi đổi giả thiết."
																		: locale === "en"
																			? "Review how the changed condition affects the method choice:"
																			: "Hãy xem kỹ vì sao đổi giả thiết lại làm thay đổi hướng xử lý:"}
																</p>
																<StemMarkdownRenderer
																	markdown={twist.explanationMarkdown}
																/>
															</div>
														) : null}
													</div>
												)
											})()
										) : null}

										{isSolutionsRevealed && activeSolMethod !== undefined ? (
											<div
												data-slot="practice-solution-methods-panel"
												className="space-y-3 rounded border border-border bg-muted/15 p-3"
											>
												<div className="flex flex-wrap items-center justify-between gap-2">
													<span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
														{locale === "en"
															? "Multi-Method Solution Comparison"
															: "Đối chiếu Nhiều cách giải cho bài tập này"}
													</span>
													<div className="flex flex-wrap gap-1.5">
														{exercise.solutionMethods.map((solM, sIdx) => (
															<Button
																key={solM.methodId}
																type="button"
																size="xs"
																variant={
																	sIdx === selectedSolMethodIdx
																		? "default"
																		: "secondary"
																}
																onClick={() =>
																	setActiveExerciseMethodIdx((prev) => ({
																		...prev,
																		[exercise.exerciseId]: sIdx
																	}))
																}
															>
																{solM.label}
															</Button>
														))}
													</div>
												</div>

												<div className="grid gap-2 text-xs sm:grid-cols-2">
													<div>
														<span className="font-semibold text-foreground">
															{locale === "en"
																? "When to use: "
																: "Khi nào nên dùng: "}
														</span>
														<span className="text-muted-foreground">
															{activeSolMethod.whenToUse}
														</span>
													</div>
													<div>
														<span className="font-semibold text-foreground">
															{locale === "en"
																? "Method notes: "
																: "Đánh giá phương pháp: "}
														</span>
														<span className="text-muted-foreground">
															{activeSolMethod.comparisonNote}
														</span>
													</div>
												</div>

												<ol className="space-y-2 border-t border-border pt-2 text-xs">
													{activeSolMethod.steps.map((step) => (
														<li
															key={step.stepNumber}
															className="space-y-1 rounded bg-background p-2"
														>
															<p className="font-semibold text-foreground">
																{locale === "en"
																	? `Step ${step.stepNumber}: ${step.description}`
																	: `Bước ${step.stepNumber}: ${step.description}`}
															</p>
															<StemMarkdownRenderer
																markdown={`$$${step.latexExpression}$$`}
															/>
														</li>
													))}
												</ol>
											</div>
										) : null}
									</div>
								)
							})}
						</CardContent>
					</Card>
					{focusSection === "practice" ? (
						<div className="flex justify-end">
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="lesson-next-step-studio-btn"
								onClick={() => setFocusSection("studio")}
							>
								{t.conceptReader.nextStepStudio}
							</Button>
						</div>
					) : null}
				</section>
			) : null}

			{focusSection === "all" || focusSection === "studio" ? (
				<ConceptStudyStudioSection
					resetKey={resetKey}
					pack={pack}
					defaultStudioTab={defaultStudioTab}
					onAskAiAboutExercise={onAskAiAboutExercise}
				/>
			) : null}

			<footer data-slot="lesson-feedback-footer" className="space-y-4 pt-2">
				<Card size="sm">
					<CardHeader>
						<CardTitle>{t.conceptReader.footerHeading}</CardTitle>
						<CardDescription>
							{t.conceptReader.footerHelpfulPrompt}
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex flex-wrap items-center gap-2">
							<Button
								type="button"
								size="xs"
								variant={
									lessonHelpfulVoteState === "helpful" ? "default" : "secondary"
								}
								data-slot="lesson-helpful-yes-btn"
								onClick={() => {
									setLessonHelpfulVoteState("helpful")
									setFeedbackSubmitted(true)
									submitLessonFeedbackInAtoms(registry, {
										conceptId: pack.conceptId,
										isHelpful: true
									})
								}}
							>
								{t.conceptReader.footerHelpfulYes} ({lessonHelpfulCount})
							</Button>
							<Button
								type="button"
								size="xs"
								variant={
									lessonHelpfulVoteState === "unhelpful" ? "default" : "secondary"
								}
								data-slot="lesson-helpful-no-btn"
								onClick={() => {
									setLessonHelpfulVoteState("unhelpful")
									setFeedbackSubmitted(false)
								}}
							>
								{t.conceptReader.footerHelpfulNo}
							</Button>
							{feedbackSubmitted ? (
								<Badge variant="secondary" data-slot="lesson-feedback-thanks">
									{t.conceptReader.footerThanks}
								</Badge>
							) : null}
						</div>

						{lessonHelpfulVoteState === "unhelpful" && !feedbackSubmitted ? (
							<div
								data-slot="lesson-feedback-reason-panel"
								className="space-y-2.5 rounded border border-border bg-muted/20 p-3"
							>
								<div className="flex flex-wrap gap-1.5">
									{(
										[
											[
												"unclear_explanation",
												t.conceptReader.feedbackReasonUnclear
											],
											["formula_or_typo", t.conceptReader.feedbackReasonTypo],
											["missing_example", t.conceptReader.feedbackReasonExample],
											["hard_difficulty_jump", t.conceptReader.feedbackReasonJump],
											["other", t.conceptReader.feedbackReasonOther]
										] as const
									).map(([reasonKey, reasonLabel]) => (
										<Button
											key={reasonKey}
											type="button"
											size="xs"
											variant={
												selectedFeedbackReason === reasonKey
													? "default"
													: "secondary"
											}
											data-slot={`lesson-feedback-reason-${reasonKey}`}
											onClick={() => setSelectedFeedbackReason(reasonKey)}
										>
											{reasonLabel}
										</Button>
									))}
								</div>
								<LazyStemMarkdownEditor
									docId={`lesson-feedback-${pack.conceptId}`}
									variant="composer"
									deferUntilFocus
									locale={locale}
									mentionItems={(pack.problemTypes ?? []).map((pt) => ({
										id: pt.typeId,
										label: pt.title,
										insertText: `**${pt.title}**`,
										badge: pack.conceptId,
										keywords: [pt.typeId, pt.title]
									}))}
									ariaLabel={t.conceptReader.feedbackCommentPlaceholder}
									placeholder={t.conceptReader.feedbackCommentPlaceholder}
									value={feedbackComment}
									onChange={setFeedbackComment}
								/>
								<Button
									type="button"
									size="xs"
									variant="default"
									data-slot="lesson-feedback-submit-btn"
									onClick={() => {
										submitLessonFeedbackInAtoms(registry, {
											conceptId: pack.conceptId,
											isHelpful: false,
											reason: selectedFeedbackReason,
											...(feedbackComment.trim().length > 0
												? { commentMarkdown: feedbackComment.trim() }
												: {})
										})
										setFeedbackSubmitted(true)
									}}
								>
									{t.conceptReader.feedbackSubmitButton}
								</Button>
							</div>
						) : null}

						<div className="space-y-2 border-t border-border pt-3">
							<p className="text-xs font-semibold text-foreground">
								{t.conceptReader.contribHeading}
							</p>
							<div
								data-slot="lesson-contrib-quick-actions"
								className="flex flex-wrap gap-1.5"
							>
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="contrib-alt-method-btn"
									onClick={() =>
										openContributePreset(t.conceptReader.contribAltMethod)
									}
								>
									{t.conceptReader.contribAltMethod}
								</Button>
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="contrib-similar-exercise-btn"
									onClick={() =>
										openContributePreset(
											t.conceptReader.contribSimilarExercise
										)
									}
								>
									{t.conceptReader.contribSimilarExercise}
								</Button>
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="contrib-report-error-btn"
									onClick={() =>
										openContributePreset(t.conceptReader.contribReportError)
									}
								>
									{t.conceptReader.contribReportError}
								</Button>
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="contrib-real-world-btn"
									onClick={() =>
										openContributePreset(t.conceptReader.contribRealWorld)
									}
								>
									{t.conceptReader.contribRealWorld}
								</Button>
								{onOpenCommunityForConcept !== undefined ? (
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="lesson-open-qa-btn"
										onClick={onOpenCommunityForConcept}
									>
										{t.conceptReader.lessonQaButton}
									</Button>
								) : null}
							</div>
						</div>

						<div
							data-slot="lesson-related-exams"
							className="space-y-2 border-t border-border pt-3"
						>
							<p className="text-xs font-semibold text-foreground">
								{t.conceptReader.examArchiveHeading}
							</p>
							{(() => {
								const matchedEntries = (relatedExams ?? []).flatMap((exam) =>
									exam.questions
										.filter(
											(q) =>
												q.conceptId === pack.conceptId ||
												(q.relatedConceptIds?.includes(pack.conceptId) ?? false)
										)
										.map((q) => ({ exam, question: q }))
								)
								if (matchedEntries.length === 0) {
									return (
										<p className="text-xs text-muted-foreground">
											{t.conceptReader.examArchiveEmpty}
										</p>
									)
								}
								return (
									<ul className="space-y-2">
										{matchedEntries.slice(0, 4).map(({ exam, question }) => (
											<li
												key={`${exam.examId}:${question.questionId}`}
												className="flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-muted/15 px-3 py-2 text-xs"
											>
												<div className="min-w-0 flex-1 space-y-1">
													<div className="flex flex-wrap items-center gap-1.5">
														<Badge variant="secondary">
															{question.examSource ?? exam.title}
														</Badge>
														{question.examYear !== undefined ? (
															<Badge variant="outline">{question.examYear}</Badge>
														) : null}
													</div>
													<div className="line-clamp-2 text-muted-foreground">
														<StemMarkdownRenderer
															markdown={question.promptMarkdown}
														/>
													</div>
												</div>
												{onOpenExamForQuestion !== undefined ? (
													<Button
														type="button"
														size="xs"
														variant="secondary"
														data-slot="lesson-open-exam-question-btn"
														onClick={() => onOpenExamForQuestion(exam)}
													>
														{t.conceptReader.examArchiveOpenButton}
													</Button>
												) : null}
											</li>
										))}
									</ul>
								)
							})()}
						</div>
					</CardContent>
				</Card>
			</footer>
		</article>
	)
}

export function ConceptReader(props: ConceptReaderProps) {
	return <ConceptReaderBody key={props.resetKey} {...props} />
}
