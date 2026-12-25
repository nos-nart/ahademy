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
	type UserId,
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
import { type ReactNode, useState } from "react"
import { BackwardStepperDrill } from "./BackwardStepperDrill"
import {
	ConceptStudyStudioSection,
	type StudyStudioTab
} from "./domains/curriculum/study-studio"
import { type I18nMessages, useI18n } from "./i18n"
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
	readonly userId?: UserId | undefined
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

type LessonFocusSection = "all" | "intuition" | "methods" | "practice" | "studio"

type TopicMistakeRecord =
	(typeof EMPTY_PROGRESS_VIEW_DATA)["mistakeQueue"][number]

type AtomRegistry = ReturnType<typeof useAhademyAtomRegistry>
type IntuitionCheckResult = ReturnType<typeof deriveMethodRecognitionAndTrapCheck>

interface MicroDrillAttemptState {
	readonly selectedId: string | null
	readonly hasLoggedWrong: boolean
	readonly hasLoggedPass: boolean
}

interface CheckpointSelectionEntry {
	readonly chosenIdx: 0 | 1 | 2 | 3
	readonly hasLoggedWrong: boolean
	readonly hasLoggedPass: boolean
}

interface CheckedExerciseResult {
	readonly isCorrect: boolean
	readonly pointsEarned: number
	readonly maxPoints: number
	readonly isEmptyWarning?: boolean | undefined
}

interface TopicAttemptInput {
	readonly source: StudentMistakeSource
	readonly isCorrect: boolean
	readonly promptSummary: string
	readonly repairHintMarkdown: string
	readonly exerciseId?: string | undefined
	readonly exerciseDifficulty?: PracticeDifficulty | undefined
	readonly isMethodRecognitionPass?: boolean | undefined
	readonly isTreeComplete?: boolean | undefined
	readonly failedNodeId?: BackwardNodeId | undefined
}

function formatPracticeAttemptForAi(
	exercise: PracticeExercise,
	answer: ExamQuestionAnswer | undefined,
	trueLabel: string,
	falseLabel: string
): string | undefined {
	if (answer === undefined) {
		return undefined
	}
	return ExamQuestionAnswer.match(answer, {
		MultipleChoiceAnswer: (mc) => {
			const letter = OPTION_LETTERS[mc.selectedOptionIndex] ?? "A"
			const optionText = ExamQuestion.match(exercise.question, {
				MultipleChoiceQuestion: (q) => q.options[mc.selectedOptionIndex] ?? "",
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
					: [`${labels[idx] ?? "a"}: ${choice ? trueLabel : falseLabel}`]
			)
			return parts.length > 0 ? parts.join(", ") : undefined
		}
	})
}

function isPracticeAnswerBlank(answer: ExamQuestionAnswer | undefined): boolean {
	if (answer === undefined) {
		return true
	}
	return ExamQuestionAnswer.match(answer, {
		MultipleChoiceAnswer: () => false,
		ShortResponseAnswer: (sr) => sr.rawText.trim().length === 0,
		TrueFalseClusterAnswer: (tf) => tf.choices.every((choice) => choice === null)
	})
}

function buildBackwardAskAiRequest(
	pack: ConceptPack,
	activeTree: ConceptPack["backwardTree"],
	activeForwardExecution: ConceptPack["forwardExecution"],
	stepSummary: string
): PracticeExerciseAiRequest {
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
	return {
		question: backwardQuestion,
		referenceSolutionMarkdown: activeForwardExecution.steps
			.map(
				(step) =>
					`${step.stepNumber}. ${step.description}: $$${step.latexExpression}$$`
			)
			.join("\n"),
		coachingStyle: "step_by_step_hint",
		studentAttemptMarkdown: stepSummary
	}
}

function deriveConceptReaderContext({
	pack,
	mistakeQueue,
	selectedTypeIndex,
	selectedMethodIndex,
	selectedDifficultyFilter,
	checkedExercises,
	resetKey,
	locale
}: {
	readonly pack: ConceptPack
	readonly mistakeQueue: ReadonlyArray<TopicMistakeRecord> | undefined
	readonly selectedTypeIndex: number
	readonly selectedMethodIndex: number
	readonly selectedDifficultyFilter: "all" | PracticeDifficulty
	readonly checkedExercises: Readonly<Record<string, CheckedExerciseResult>>
	readonly resetKey: string
	readonly locale: "vi" | "en"
}) {
	const pendingTopicMistakes = (mistakeQueue ?? []).filter(
		(m) => m.conceptId === pack.conceptId && m.status === "needs_repair"
	)
	const problemTypes: ReadonlyArray<ProblemType> = pack.problemTypes ?? []
	const activeProblemType: ProblemType | undefined =
		problemTypes[selectedTypeIndex] ?? problemTypes[0]
	const methods: ReadonlyArray<SolutionMethod> = activeProblemType?.methods ?? []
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

	return {
		pendingTopicMistakes,
		problemTypes,
		activeProblemType,
		methods,
		activeMethod,
		allPracticeExercises,
		filteredExercises,
		activeTree,
		activeForwardExecution,
		activeResetKey,
		intuitionCheck,
		methodologyLabel,
		solvedCount
	}
}

function ContributeMethodDialog({
	open,
	onOpenChange,
	conceptId,
	locale,
	readerCopy,
	draftProblemTypeTitle,
	draftMethodLabel,
	draftWhenToUse,
	draftSolutionSteps,
	onChangeProblemTypeTitle,
	onChangeMethodLabel,
	onChangeWhenToUse,
	onChangeSolutionSteps,
	onSubmit
}: {
	readonly open: boolean
	readonly onOpenChange: (open: boolean) => void
	readonly conceptId: string
	readonly locale: "vi" | "en"
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly draftProblemTypeTitle: string
	readonly draftMethodLabel: string
	readonly draftWhenToUse: string
	readonly draftSolutionSteps: string
	readonly onChangeProblemTypeTitle: (value: string) => void
	readonly onChangeMethodLabel: (value: string) => void
	readonly onChangeWhenToUse: (value: string) => void
	readonly onChangeSolutionSteps: (value: string) => void
	readonly onSubmit: () => void
}) {
	const isIncomplete =
		draftProblemTypeTitle.trim().length === 0 ||
		draftMethodLabel.trim().length === 0 ||
		draftSolutionSteps.trim().length === 0

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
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
					<Field label={readerCopy.contribProblemTypeLabel} required>
						<Input
							aria-label={readerCopy.contribProblemTypeLabel}
							placeholder={readerCopy.contribProblemTypePlaceholder}
							value={draftProblemTypeTitle}
							onChange={(e) => onChangeProblemTypeTitle(e.currentTarget.value)}
						/>
					</Field>
					<Field label={readerCopy.contribMethodLabel} required>
						<Input
							aria-label={readerCopy.contribMethodLabel}
							placeholder={readerCopy.contribMethodPlaceholder}
							value={draftMethodLabel}
							onChange={(e) => onChangeMethodLabel(e.currentTarget.value)}
						/>
					</Field>
					<Field label={readerCopy.contribWhenLabel}>
						<Input
							aria-label={readerCopy.contribWhenLabel}
							placeholder={readerCopy.contribWhenPlaceholder}
							value={draftWhenToUse}
							onChange={(e) => onChangeWhenToUse(e.currentTarget.value)}
						/>
					</Field>
					<Field label={readerCopy.contribStepsLabel} required>
						<LazyStemMarkdownEditor
							docId={`contribute-method-${conceptId}`}
							variant="composer"
							locale={locale}
							ariaLabel={readerCopy.contribStepsLabel}
							placeholder={readerCopy.contribStepsPlaceholder}
							value={draftSolutionSteps}
							onChange={onChangeSolutionSteps}
						/>
					</Field>
					{isIncomplete ? (
						<p
							data-slot="contribute-required-hint"
							className="text-xs text-muted-foreground"
						>
							{readerCopy.contributeRequiredHint}
						</p>
					) : null}
				</div>
				<Dialog.Footer>
					<Dialog.Close
						render={<Button type="button" size="sm" variant="secondary" />}
					>
						{locale === "en" ? "Cancel" : "Hủy"}
					</Dialog.Close>
					<Button
						type="button"
						size="sm"
						variant="default"
						data-slot="submit-contribute-lesson-button"
						disabled={isIncomplete}
						onClick={onSubmit}
					>
						{locale === "en" ? "Submit for Admin Review" : "Gửi Admin duyệt"}
					</Button>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog>
	)
}

function ConceptReaderHeader({
	pack,
	locale,
	methodologyLabel,
	readerCopy,
	isContributeModalOpen,
	onContributeModalOpenChange,
	draftProblemTypeTitle,
	draftMethodLabel,
	draftWhenToUse,
	draftSolutionSteps,
	onChangeProblemTypeTitle,
	onChangeMethodLabel,
	onChangeWhenToUse,
	onChangeSolutionSteps,
	onSubmitContribution,
	onOpenApplications
}: {
	readonly pack: ConceptPack
	readonly locale: "vi" | "en"
	readonly methodologyLabel: string
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly isContributeModalOpen: boolean
	readonly onContributeModalOpenChange: (open: boolean) => void
	readonly draftProblemTypeTitle: string
	readonly draftMethodLabel: string
	readonly draftWhenToUse: string
	readonly draftSolutionSteps: string
	readonly onChangeProblemTypeTitle: (value: string) => void
	readonly onChangeMethodLabel: (value: string) => void
	readonly onChangeWhenToUse: (value: string) => void
	readonly onChangeSolutionSteps: (value: string) => void
	readonly onSubmitContribution: () => void
	readonly onOpenApplications?: (() => void) | undefined
}) {
	return (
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
					<Badge variant="secondary" data-slot="subject-methodology-banner">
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
						{readerCopy.openApplicationsButton}
					</Button>
				) : null}

				<ContributeMethodDialog
					open={isContributeModalOpen}
					onOpenChange={onContributeModalOpenChange}
					conceptId={pack.conceptId}
					locale={locale}
					readerCopy={readerCopy}
					draftProblemTypeTitle={draftProblemTypeTitle}
					draftMethodLabel={draftMethodLabel}
					draftWhenToUse={draftWhenToUse}
					draftSolutionSteps={draftSolutionSteps}
					onChangeProblemTypeTitle={onChangeProblemTypeTitle}
					onChangeMethodLabel={onChangeMethodLabel}
					onChangeWhenToUse={onChangeWhenToUse}
					onChangeSolutionSteps={onChangeSolutionSteps}
					onSubmit={onSubmitContribution}
				/>
			</div>
		</header>
	)
}

function TopicMistakeRepairRow({
	mistake,
	pack,
	locale,
	chosenTransferIdx,
	registry,
	readerCopy,
	onSelectTransferOption
}: {
	readonly mistake: TopicMistakeRecord
	readonly pack: ConceptPack
	readonly locale: "vi" | "en"
	readonly chosenTransferIdx: 0 | 1 | 2 | undefined
	readonly registry: AtomRegistry
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly onSelectTransferOption: (
		mistakeId: string,
		optionIndex: 0 | 1 | 2
	) => void
}) {
	const transferCheck = deriveMistakeTransferCheck(mistake, pack, locale)
	const showRetryFeedback =
		chosenTransferIdx !== undefined &&
		chosenTransferIdx !== transferCheck.correctOptionIndex

	return (
		<div
			data-slot="topic-mistake-repair-row"
			className="space-y-2.5 rounded border border-border bg-card p-3"
		>
			<div className="space-y-1">
				<p className="font-bold text-foreground">{mistake.promptSummary}</p>
				<div className="text-muted-foreground">
					<StemMarkdownRenderer markdown={mistake.repairHintMarkdown} />
				</div>
				<p className="text-[11px] font-medium text-primary-border">
					{readerCopy.transferPriorityHint}
				</p>
			</div>

			<div
				data-slot="mistake-transfer-check"
				className="space-y-2 rounded border border-border bg-muted/20 p-2.5"
			>
				<div className="text-foreground">
					<StemMarkdownRenderer markdown={transferCheck.promptMarkdown} />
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
									chosenTransferIdx === typedIdx ? "default" : "secondary"
								}
								data-slot="mistake-transfer-option-btn"
								onClick={() => {
									onSelectTransferOption(mistake.mistakeId, typedIdx)
									if (typedIdx === transferCheck.correctOptionIndex) {
										markMistakeRepairedInAtoms(registry, mistake.mistakeId)
									}
								}}
							>
								<StemMarkdownRenderer markdown={optText} />
							</Button>
						)
					})}
				</div>
				{showRetryFeedback ? (
					<p
						role="status"
						data-slot="mistake-transfer-feedback"
						className="font-medium text-muted-foreground"
					>
						{readerCopy.transferRetryHint}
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
					{readerCopy.markRepairedButton}
				</Button>
			</div>
		</div>
	)
}

function TopicMistakeRepairBanner({
	pendingTopicMistakes,
	pack,
	locale,
	repairTransferSelections,
	registry,
	readerCopy,
	onSelectTransferOption
}: {
	readonly pendingTopicMistakes: ReadonlyArray<TopicMistakeRecord>
	readonly pack: ConceptPack
	readonly locale: "vi" | "en"
	readonly repairTransferSelections: Readonly<Record<string, 0 | 1 | 2>>
	readonly registry: AtomRegistry
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly onSelectTransferOption: (
		mistakeId: string,
		optionIndex: 0 | 1 | 2
	) => void
}) {
	if (pendingTopicMistakes.length === 0) {
		return null
	}

	return (
		<Card size="sm" data-slot="topic-mistake-repair-banner">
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
				{pendingTopicMistakes.map((mistake) => (
					<TopicMistakeRepairRow
						key={mistake.mistakeId}
						mistake={mistake}
						pack={pack}
						locale={locale}
						chosenTransferIdx={repairTransferSelections[mistake.mistakeId]}
						registry={registry}
						readerCopy={readerCopy}
						onSelectTransferOption={onSelectTransferOption}
					/>
				))}
			</CardContent>
		</Card>
	)
}

function LessonFlowBar({
	focusSection,
	locale,
	readerCopy,
	solvedCount,
	totalExercises,
	onSelectFocusSection
}: {
	readonly focusSection: LessonFocusSection
	readonly locale: "vi" | "en"
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly solvedCount: number
	readonly totalExercises: number
	readonly onSelectFocusSection: (section: LessonFocusSection) => void
}) {
	return (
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
					onClick={() => onSelectFocusSection("all")}
				>
					{readerCopy.flowAllSteps}
				</Button>
				<Button
					type="button"
					size="xs"
					variant={focusSection === "intuition" ? "default" : "secondary"}
					data-slot="lesson-flow-step-btn"
					onClick={() => onSelectFocusSection("intuition")}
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
					onClick={() => onSelectFocusSection("methods")}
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
					onClick={() => onSelectFocusSection("practice")}
				>
					{locale === "en" ? "3. 3-Tier Practice" : "3. Luyện tập 3 cấp độ"}
				</Button>
				<span aria-hidden="true" className="text-muted-foreground">
					→
				</span>
				<Button
					type="button"
					size="xs"
					variant={focusSection === "studio" ? "default" : "secondary"}
					data-slot="lesson-flow-step-btn"
					onClick={() => onSelectFocusSection("studio")}
				>
					{readerCopy.flowStep4Studio}
				</Button>
			</div>
			{totalExercises > 0 ? (
				<Badge
					variant={solvedCount === totalExercises ? "default" : "outline"}
					data-slot="practice-progress-badge"
				>
					{locale === "en"
						? `Solved ${solvedCount}/${totalExercises}`
						: `Đã giải đúng ${solvedCount}/${totalExercises} bài`}
				</Badge>
			) : null}
		</div>
	)
}

function PrimaryQuestBanner({
	stage,
	locale,
	solvedCount,
	totalExercises
}: {
	readonly stage: ConceptPack["stage"]
	readonly locale: "vi" | "en"
	readonly solvedCount: number
	readonly totalExercises: number
}) {
	if (stage !== "primary") {
		return null
	}

	return (
		<Card size="sm" data-slot="primary-quest-banner">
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
						? `Mastery: ${solvedCount}/${totalExercises} challenges`
						: `Hoàn thành: ${solvedCount}/${totalExercises} thử thách`}
				</Badge>
			</CardContent>
		</Card>
	)
}

function ConceptIntuitionSection({
	visible,
	resetKey,
	pack,
	locale,
	focusSection,
	readerCopy,
	onNextStepMethods
}: {
	readonly visible: boolean
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly locale: "vi" | "en"
	readonly focusSection: LessonFocusSection
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly onNextStepMethods: () => void
}) {
	if (!visible) {
		return null
	}

	return (
		<section
			aria-label={readerCopy.realWorldAria}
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
					aria-label={readerCopy.analogyAria}
				>
					<CardHeader>
						<CardTitle>{readerCopy.step2Title}</CardTitle>
						<CardDescription>{pack.analogyBlock.title}</CardDescription>
					</CardHeader>
					<CardContent>
						<StemMarkdownRenderer markdown={pack.analogyBlock.bodyMarkdown} />
					</CardContent>
				</Card>

				<Card size="sm" data-slot="concept-real-world-card">
					<CardHeader>
						<CardTitle>{readerCopy.step1Title}</CardTitle>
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
						onClick={onNextStepMethods}
					>
						{readerCopy.nextStepMethods}
					</Button>
				</div>
			) : null}
		</section>
	)
}

function MethodRecognitionDrill({
	methodCheck,
	attemptState,
	locale,
	onSelectMethodAttempt,
	onRecordAttempt
}: {
	readonly methodCheck: NonNullable<IntuitionCheckResult["methodRecognition"]>
	readonly attemptState: MicroDrillAttemptState
	readonly locale: "vi" | "en"
	readonly onSelectMethodAttempt: (next: {
		readonly selectedId: string
		readonly shouldRecordWrong: boolean
		readonly shouldRecordPass: boolean
	}) => void
	readonly onRecordAttempt: (input: TopicAttemptInput) => void
}) {
	const selectedId = attemptState.selectedId
	const isSelectedCorrect = selectedId === methodCheck.correctMethodId

	return (
		<div
			data-slot="method-recognition-drill"
			className="space-y-2 rounded border border-border bg-card p-3"
		>
			<p className="font-semibold text-foreground">
				{locale === "en"
					? `1. Method Signal Match — Which approach fits best when: "${methodCheck.scenarioSignal}"?`
					: `1. Nhận diện nhanh hướng giải — Khi đề bài có dấu hiệu: "${methodCheck.scenarioSignal}", em nên ưu tiên cách nào?`}
			</p>
			<div className="flex flex-wrap gap-2">
				{methodCheck.options.map((opt) => (
					<Button
						key={opt.methodId}
						type="button"
						size="xs"
						variant={selectedId === opt.methodId ? "default" : "secondary"}
						data-slot="method-recognition-option-btn"
						onClick={() => {
							const isCorrectChoice =
								opt.methodId === methodCheck.correctMethodId
							const shouldRecordWrong =
								!isCorrectChoice &&
								!attemptState.hasLoggedWrong &&
								!attemptState.hasLoggedPass
							const shouldRecordPass =
								isCorrectChoice && !attemptState.hasLoggedPass
							onSelectMethodAttempt({
								selectedId: opt.methodId,
								shouldRecordWrong,
								shouldRecordPass
							})
							if (shouldRecordWrong || shouldRecordPass) {
								const correctOption = methodCheck.options.find(
									(candidate) =>
										candidate.methodId === methodCheck.correctMethodId
								)
								onRecordAttempt({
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
			{selectedId !== null ? (
				<p
					role="status"
					data-slot="method-recognition-feedback"
					className="font-medium text-muted-foreground"
				>
					{isSelectedCorrect
						? locale === "en"
							? "✓ Spot on! Matching the problem signal first saves calculation time."
							: "✓ Chính xác! Nhận diện đúng dấu hiệu bài toán giúp em chọn ngay hướng giải tối ưu."
						: locale === "en"
							? "Not the fastest match — re-check the 'When to use' signal above."
							: "Chưa phải hướng tối ưu nhất cho dấu hiệu này — hãy đối chiếu lại mục 'Khi nào nên dùng' phía trên."}
				</p>
			) : null}
		</div>
	)
}

function MisconceptionTrapDrill({
	trap,
	attemptState,
	locale,
	onSelectTrapAttempt,
	onRecordAttempt
}: {
	readonly trap: NonNullable<IntuitionCheckResult["misconceptionTrap"]>
	readonly attemptState: MicroDrillAttemptState
	readonly locale: "vi" | "en"
	readonly onSelectTrapAttempt: (next: {
		readonly selectedId: string
		readonly shouldRecordWrong: boolean
		readonly shouldRecordPass: boolean
	}) => void
	readonly onRecordAttempt: (input: TopicAttemptInput) => void
}) {
	const selectedTrapRuleId = attemptState.selectedId
	const isSelectedCorrect = selectedTrapRuleId === trap.correctRule.nodeId

	return (
		<div
			data-slot="misconception-trap-drill"
			className="space-y-2 rounded border border-border bg-card p-3"
		>
			<p className="font-semibold text-foreground">
				{locale === "en"
					? `2. Common Misconception Trap — For "${trap.promptQuestion}", which formula is valid?`
					: `2. Cảnh giác Bẫy sai lầm thường gặp — Để "${trap.promptQuestion}", biểu thức nào dưới đây ĐÚNG bản chất?`}
			</p>
			<div className="grid gap-2 sm:grid-cols-2">
				{trap.orderedRules.map((rule) => (
					<Button
						key={rule.nodeId}
						type="button"
						size="xs"
						variant={
							selectedTrapRuleId === rule.nodeId ? "default" : "secondary"
						}
						data-slot="misconception-trap-option-btn"
						onClick={() => {
							const isCorrectRule = rule.nodeId === trap.correctRule.nodeId
							const shouldRecordWrong =
								!isCorrectRule &&
								!attemptState.hasLoggedWrong &&
								!attemptState.hasLoggedPass
							const shouldRecordPass =
								isCorrectRule && !attemptState.hasLoggedPass
							onSelectTrapAttempt({
								selectedId: rule.nodeId,
								shouldRecordWrong,
								shouldRecordPass
							})
							if (shouldRecordWrong || shouldRecordPass) {
								onRecordAttempt({
									failedNodeId: trap.trapRule.nodeId,
									source: "misconception_trap",
									isCorrect: isCorrectRule,
									promptSummary:
										locale === "en"
											? `Formula Trap: ${trap.promptQuestion}`
											: `Bẫy công thức: ${trap.promptQuestion}`,
									repairHintMarkdown: trap.trapRule.distractorHint
								})
							}
						}}
					>
						<StemMarkdownRenderer
							markdown={`$${rule.formulaLatex}$ — ${rule.explanation}`}
						/>
					</Button>
				))}
			</div>
			{selectedTrapRuleId !== null ? (
				<div
					role="status"
					data-slot="misconception-trap-feedback"
					className="rounded border border-border bg-muted/20 p-2 text-muted-foreground"
				>
					{isSelectedCorrect ? (
						<span className="font-semibold text-foreground">
							{locale === "en"
								? `✓ Correct principle! You avoided the trap: ${trap.trapRule.distractorHint}`
								: `✓ Chuẩn xác! Em đã tránh được bẫy: ${trap.trapRule.distractorHint}`}
						</span>
					) : (
						<span className="font-semibold text-foreground">
							{locale === "en"
								? `⚠️ Trap Alert: ${trap.trapRule.distractorHint}`
								: `⚠️ Sập bẫy thường gặp: ${trap.trapRule.distractorHint}`}
						</span>
					)}
				</div>
			) : null}
		</div>
	)
}

function ActiveIntuitionCheckCard({
	intuitionCheck,
	methodRecognitionState,
	trapAttemptState,
	locale,
	onSelectMethodAttempt,
	onSelectTrapAttempt,
	onRecordAttempt
}: {
	readonly intuitionCheck: IntuitionCheckResult
	readonly methodRecognitionState: MicroDrillAttemptState
	readonly trapAttemptState: MicroDrillAttemptState
	readonly locale: "vi" | "en"
	readonly onSelectMethodAttempt: (next: {
		readonly selectedId: string
		readonly shouldRecordWrong: boolean
		readonly shouldRecordPass: boolean
	}) => void
	readonly onSelectTrapAttempt: (next: {
		readonly selectedId: string
		readonly shouldRecordWrong: boolean
		readonly shouldRecordPass: boolean
	}) => void
	readonly onRecordAttempt: (input: TopicAttemptInput) => void
}) {
	if (
		intuitionCheck.methodRecognition === undefined &&
		intuitionCheck.misconceptionTrap === undefined
	) {
		return null
	}

	return (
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
				<MethodRecognitionDrill
					methodCheck={intuitionCheck.methodRecognition}
					attemptState={methodRecognitionState}
					locale={locale}
					onSelectMethodAttempt={onSelectMethodAttempt}
					onRecordAttempt={onRecordAttempt}
				/>
			) : null}

			{intuitionCheck.misconceptionTrap !== undefined ? (
				<MisconceptionTrapDrill
					trap={intuitionCheck.misconceptionTrap}
					attemptState={trapAttemptState}
					locale={locale}
					onSelectTrapAttempt={onSelectTrapAttempt}
					onRecordAttempt={onRecordAttempt}
				/>
			) : null}
		</div>
	)
}

function SolutionMethodsSelectorBox({
	methods,
	activeMethod,
	selectedMethodIndex,
	isWhenToUseLocked,
	locale,
	methodSignalLockedCue,
	onSelectMethod
}: {
	readonly methods: ReadonlyArray<SolutionMethod>
	readonly activeMethod: SolutionMethod | undefined
	readonly selectedMethodIndex: number
	readonly isWhenToUseLocked: boolean
	readonly locale: "vi" | "en"
	readonly methodSignalLockedCue: string
	readonly onSelectMethod: (idx: number) => void
}) {
	if (methods.length === 0 || activeMethod === undefined) {
		return null
	}

	return (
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
						variant={mIdx === selectedMethodIndex ? "default" : "secondary"}
						onClick={() => onSelectMethod(mIdx)}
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
						{locale === "en" ? "When to use: " : "Khi nào nên dùng: "}
					</span>
					<span className="text-muted-foreground">
						{isWhenToUseLocked ? methodSignalLockedCue : activeMethod.whenToUse}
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
	)
}

function ProblemSolvingWorkspaceSection({
	visible,
	problemTypes,
	activeProblemType,
	selectedTypeIndex,
	methods,
	activeMethod,
	selectedMethodIndex,
	defaultRevealedSolutions,
	intuitionCheck,
	methodRecognitionState,
	trapAttemptState,
	focusSection,
	hasPracticeExercises,
	locale,
	readerCopy,
	backwardStepperElement,
	onSelectProblemType,
	onSelectMethod,
	onSelectMethodAttempt,
	onSelectTrapAttempt,
	onRecordAttempt,
	onNextStepPractice
}: {
	readonly visible: boolean
	readonly problemTypes: ReadonlyArray<ProblemType>
	readonly activeProblemType: ProblemType | undefined
	readonly selectedTypeIndex: number
	readonly methods: ReadonlyArray<SolutionMethod>
	readonly activeMethod: SolutionMethod | undefined
	readonly selectedMethodIndex: number
	readonly defaultRevealedSolutions: boolean
	readonly intuitionCheck: IntuitionCheckResult
	readonly methodRecognitionState: MicroDrillAttemptState
	readonly trapAttemptState: MicroDrillAttemptState
	readonly focusSection: LessonFocusSection
	readonly hasPracticeExercises: boolean
	readonly locale: "vi" | "en"
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly backwardStepperElement: ReactNode
	readonly onSelectProblemType: (idx: number) => void
	readonly onSelectMethod: (idx: number) => void
	readonly onSelectMethodAttempt: (next: {
		readonly selectedId: string
		readonly shouldRecordWrong: boolean
		readonly shouldRecordPass: boolean
	}) => void
	readonly onSelectTrapAttempt: (next: {
		readonly selectedId: string
		readonly shouldRecordWrong: boolean
		readonly shouldRecordPass: boolean
	}) => void
	readonly onRecordAttempt: (input: TopicAttemptInput) => void
	readonly onNextStepPractice: () => void
}) {
	if (activeProblemType === undefined) {
		return null
	}
	if (!visible) {
		return <>{backwardStepperElement}</>
	}

	const isWhenToUseLocked =
		intuitionCheck.methodRecognition !== undefined &&
		methodRecognitionState.selectedId === null &&
		!defaultRevealedSolutions
	const showNextStepPractice =
		focusSection === "methods" && hasPracticeExercises

	return (
		<section
			aria-label={readerCopy.methodsWorkspaceAria}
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
									variant={idx === selectedTypeIndex ? "default" : "secondary"}
									onClick={() => onSelectProblemType(idx)}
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
							{locale === "en" ? "Representative Problem" : "Bài toán tiêu biểu"}
						</p>
						<StemMarkdownRenderer
							markdown={activeProblemType.problemStatementMarkdown}
						/>
					</div>

					<SolutionMethodsSelectorBox
						methods={methods}
						activeMethod={activeMethod}
						selectedMethodIndex={selectedMethodIndex}
						isWhenToUseLocked={isWhenToUseLocked}
						locale={locale}
						methodSignalLockedCue={readerCopy.methodSignalLockedCue}
						onSelectMethod={onSelectMethod}
					/>

					<ActiveIntuitionCheckCard
						intuitionCheck={intuitionCheck}
						methodRecognitionState={methodRecognitionState}
						trapAttemptState={trapAttemptState}
						locale={locale}
						onSelectMethodAttempt={onSelectMethodAttempt}
						onSelectTrapAttempt={onSelectTrapAttempt}
						onRecordAttempt={onRecordAttempt}
					/>
				</CardContent>
			</Card>

			{backwardStepperElement}
			{showNextStepPractice ? (
				<div className="flex justify-end">
					<Button
						type="button"
						size="sm"
						variant="default"
						data-slot="lesson-next-step-practice-btn"
						onClick={onNextStepPractice}
					>
						{readerCopy.nextStepPractice}
					</Button>
				</div>
			) : null}
		</section>
	)
}

function PracticeCheckpointPanel({
	exercise,
	isCheckpointOpen,
	checkpointSelections,
	locale,
	onToggleOpen,
	onSelectCheckpointOption
}: {
	readonly exercise: PracticeExercise
	readonly isCheckpointOpen: boolean
	readonly checkpointSelections: Readonly<Record<string, CheckpointSelectionEntry>>
	readonly locale: "vi" | "en"
	readonly onToggleOpen: () => void
	readonly onSelectCheckpointOption: (
		checkpointKey: string,
		chosenIdx: 0 | 1 | 2 | 3,
		promptMarkdown: string,
		explanationMarkdown: string,
		isCorrectChoice: boolean,
		shouldLogWrong: boolean,
		shouldLogPass: boolean
	) => void
}) {
	if (
		exercise.checkpointSteps === undefined ||
		exercise.checkpointSteps.length === 0
	) {
		return null
	}

	return (
		<div className="space-y-2">
			<Button
				type="button"
				size="xs"
				variant="secondary"
				data-slot="toggle-checkpoint-steps-btn"
				onClick={onToggleOpen}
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
						const checkpointEntry = checkpointSelections[checkpointKey]
						const chosenIdx = checkpointEntry?.chosenIdx
						const isStepCorrect = chosenIdx === chk.correctOptionIndex
						return (
							<div key={chk.stepId} className="space-y-2">
								<div className="text-xs font-semibold text-foreground">
									<StemMarkdownRenderer markdown={chk.promptMarkdown} />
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
													chosenIdx === typedIdx ? "default" : "secondary"
												}
												onClick={() => {
													const isCorrectChoice =
														typedIdx === chk.correctOptionIndex
													const shouldLogWrong =
														!isCorrectChoice &&
														!(checkpointEntry?.hasLoggedWrong ?? false) &&
														!(checkpointEntry?.hasLoggedPass ?? false)
													const shouldLogPass =
														isCorrectChoice &&
														!(checkpointEntry?.hasLoggedPass ?? false)
													onSelectCheckpointOption(
														checkpointKey,
														typedIdx,
														chk.promptMarkdown,
														chk.explanationMarkdown,
														isCorrectChoice,
														shouldLogWrong,
														shouldLogPass
													)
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
										<StemMarkdownRenderer markdown={chk.explanationMarkdown} />
									</div>
								) : null}
							</div>
						)
					})}
				</div>
			) : null}
		</div>
	)
}

function getPracticeSelectedMcqIndex(
	currentAnswer: ExamQuestionAnswer | undefined
): 0 | 1 | 2 | 3 | undefined {
	if (currentAnswer === undefined) {
		return undefined
	}
	return ExamQuestionAnswer.match(currentAnswer, {
		MultipleChoiceAnswer: (a) => a.selectedOptionIndex,
		TrueFalseClusterAnswer: () => undefined,
		ShortResponseAnswer: () => undefined
	})
}

function getPracticeTrueFalseChoices(
	currentAnswer: ExamQuestionAnswer | undefined
): readonly [boolean | null, boolean | null, boolean | null, boolean | null] {
	if (currentAnswer === undefined) {
		return [null, null, null, null]
	}
	return ExamQuestionAnswer.match(currentAnswer, {
		TrueFalseClusterAnswer: (a) => a.choices,
		MultipleChoiceAnswer: () => [null, null, null, null] as const,
		ShortResponseAnswer: () => [null, null, null, null] as const
	})
}

function PracticeQuestionInput({
	exercise,
	currentAnswer,
	shortInputValue,
	checkResult,
	examCopy,
	readerCopy,
	onSetAnswer,
	onSetShortInput,
	onCheckExercise
}: {
	readonly exercise: PracticeExercise
	readonly currentAnswer: ExamQuestionAnswer | undefined
	readonly shortInputValue: string
	readonly checkResult: CheckedExerciseResult | undefined
	readonly examCopy: I18nMessages["exam"]
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly onSetAnswer: (answer: ExamQuestionAnswer) => void
	readonly onSetShortInput: (text: string) => void
	readonly onCheckExercise: () => void
}) {
	return ExamQuestion.match(exercise.question, {
		MultipleChoiceQuestion: (mc) => {
			const selectedIdx = getPracticeSelectedMcqIndex(currentAnswer)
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
								variant={selectedIdx === typedIdx ? "default" : "secondary"}
								data-slot="practice-mcq-option-btn"
								onClick={() =>
									onSetAnswer(
										MultipleChoiceAnswer.makeUnsafe({
											_tag: "MultipleChoiceAnswer",
											questionId: mc.questionId,
											selectedOptionIndex: typedIdx
										})
									)
								}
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
			const currentChoices = getPracticeTrueFalseChoices(currentAnswer)
			const showExplanations =
				checkResult !== undefined && !checkResult.isEmptyWarning
			const updateTf = (sIdx: 0 | 1 | 2 | 3, val: boolean) => {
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
				nextTuple[sIdx] = val
				onSetAnswer(
					TrueFalseClusterAnswer.makeUnsafe({
						_tag: "TrueFalseClusterAnswer",
						questionId: tf.questionId,
						choices: nextTuple
					})
				)
			}

			return (
				<div data-slot="practice-tf-statements" className="space-y-2">
					{tf.statements.map((stmt, rawIdx) => {
						const sIdx = rawIdx as 0 | 1 | 2 | 3
						const keyLetter = STATEMENT_LETTERS[sIdx]
						const selectedVal = currentChoices[sIdx]
						return (
							<div
								key={`${tf.questionId}-${keyLetter}`}
								className="space-y-1.5 rounded border border-border bg-muted/10 p-2 text-xs"
							>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div className="flex-1">
										<StemMarkdownRenderer markdown={stmt.textMarkdown} />
									</div>
									<div className="flex items-center gap-1.5">
										<Button
											type="button"
											size="xs"
											variant={selectedVal === true ? "default" : "secondary"}
											onClick={() => updateTf(sIdx, true)}
										>
											{examCopy.trueButton}
										</Button>
										<Button
											type="button"
											size="xs"
											variant={selectedVal === false ? "default" : "secondary"}
											onClick={() => updateTf(sIdx, false)}
										>
											{examCopy.falseButton}
										</Button>
									</div>
								</div>
								{showExplanations && stmt.explanationMarkdown !== undefined ? (
									<div
										data-slot="practice-tf-statement-explanation"
										className="border-t border-border/60 pt-1.5 text-[11px] text-muted-foreground"
									>
										<span className="font-semibold text-foreground">
											{readerCopy.tfStatementExplainPrefix}{" "}
											{stmt.isTrue ? examCopy.trueButton : examCopy.falseButton}
											{" — "}
										</span>
										<StemMarkdownRenderer markdown={stmt.explanationMarkdown} />
									</div>
								) : null}
							</div>
						)
					})}
				</div>
			)
		},
		ShortResponseQuestion: (sr) => {
			const gridCheck = validateThptPart3GridInput(shortInputValue)
			return (
				<div data-slot="practice-short-response" className="space-y-1.5">
					<Input
						data-slot="practice-short-answer-input"
						inputMode="decimal"
						aria-label={`${readerCopy.practiceShortAriaPrefix} ${exercise.title}`}
						placeholder={examCopy.shortAnswerPlaceholder}
						className="max-w-xs"
						value={shortInputValue}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.preventDefault()
								onCheckExercise()
							}
						}}
						onChange={(e) => {
							const text = e.currentTarget.value
							onSetShortInput(text)
							onSetAnswer(
								ShortResponseAnswer.makeUnsafe({
									_tag: "ShortResponseAnswer",
									questionId: sr.questionId,
									rawText: text
								})
							)
						}}
					/>
					{shortInputValue.trim().length > 0 ? (
						<p
							data-slot="practice-part3-grid-hint"
							className={
								gridCheck.isValid
									? "text-[11px] text-muted-foreground"
									: "text-[11px] font-medium text-destructive"
							}
						>
							{gridCheck.isValid
								? readerCopy.part3GridValid
								: gridCheck.reason === "exceeds_4_chars"
									? readerCopy.part3GridTooLong
									: readerCopy.part3GridInvalid}
						</p>
					) : null}
				</div>
			)
		}
	})
}

function PracticeVerificationFeedback({
	checkResult,
	explanationMarkdown,
	readerCopy
}: {
	readonly checkResult: CheckedExerciseResult | undefined
	readonly explanationMarkdown: string
	readonly readerCopy: I18nMessages["conceptReader"]
}) {
	if (checkResult === undefined) {
		return null
	}
	const outcome = checkResult.isEmptyWarning
		? "empty"
		: checkResult.isCorrect
			? "correct"
			: "incorrect"
	const toneClass = checkResult.isEmptyWarning
		? "border-border bg-muted/40"
		: checkResult.isCorrect
			? "border-success-border bg-success/10"
			: "border-warning-border bg-warning/10"

	return (
		<div
			role="status"
			data-slot="practice-verification-feedback"
			data-outcome={outcome}
			className={`rounded border-2 p-3 text-xs ${toneClass}`}
		>
			{checkResult.isEmptyWarning ? (
				<p className="font-semibold text-foreground">
					{readerCopy.practiceEmptyWarning}
				</p>
			) : checkResult.isCorrect ? (
				<>
					<p className="font-bold text-foreground">
						{readerCopy.practiceCorrectFeedback}
					</p>
					<div className="mt-1 text-muted-foreground">
						<StemMarkdownRenderer markdown={explanationMarkdown} />
					</div>
				</>
			) : (
				<div className="space-y-2">
					<p className="font-bold text-foreground">
						{readerCopy.practiceIncorrectFeedbackFormat(
							checkResult.pointsEarned,
							checkResult.maxPoints
						)}
					</p>
					<p className="text-foreground">
						{readerCopy.practiceWrongRecoveryHint}
					</p>
					<details
						data-slot="practice-spoiler-explanation"
						className="rounded border border-border bg-card/80 p-2"
					>
						<summary className="cursor-pointer font-semibold text-primary-border select-none">
							{readerCopy.practiceRevealExplanationToggle}
						</summary>
						<div className="mt-2 text-muted-foreground">
							<StemMarkdownRenderer markdown={explanationMarkdown} />
						</div>
					</details>
				</div>
			)}
		</div>
	)
}

function PracticeWhatIfTwistCard({
	exercise,
	activeProblemType,
	chosenTwistIdx,
	locale,
	registry,
	onSelectTwistOption
}: {
	readonly exercise: PracticeExercise
	readonly activeProblemType: ProblemType
	readonly chosenTwistIdx: 0 | 1 | 2 | undefined
	readonly locale: "vi" | "en"
	readonly registry: AtomRegistry
	readonly onSelectTwistOption: (optionIndex: 0 | 1 | 2) => void
}) {
	const twist = resolveExerciseCounterfactualTwist(
		exercise,
		activeProblemType,
		locale
	)
	const isTwistCorrect = chosenTwistIdx === twist.correctOptionIndex

	return (
		<div
			data-slot="practice-what-if-twist-card"
			className="space-y-2 rounded border-2 border-border bg-muted/20 p-3 text-xs"
		>
			<div className="text-foreground">
				<StemMarkdownRenderer markdown={twist.promptMarkdown} />
			</div>
			<div className="flex flex-wrap gap-1.5">
				{twist.options.map((optText, tIdx) => {
					const typedIdx = tIdx as 0 | 1 | 2
					return (
						<Button
							key={`${exercise.exerciseId}-twist-${typedIdx}`}
							type="button"
							size="xs"
							variant={chosenTwistIdx === typedIdx ? "default" : "secondary"}
							data-slot="what-if-twist-option-btn"
							onClick={() => {
								onSelectTwistOption(typedIdx)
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
						{isTwistCorrect
							? locale === "en"
								? "✓ Deep understanding verified!"
								: "✓ Tuyệt vời! Em đã nắm vững bản chất khi đổi giả thiết."
							: locale === "en"
								? "Review how the changed condition affects the method choice:"
								: "Hãy xem kỹ vì sao đổi giả thiết lại làm thay đổi hướng xử lý:"}
					</p>
					<StemMarkdownRenderer markdown={twist.explanationMarkdown} />
				</div>
			) : null}
		</div>
	)
}

function PracticeSolutionMethodsPanel({
	solutionMethods,
	selectedMethodIdx,
	locale,
	onSelectMethodIdx
}: {
	readonly solutionMethods: PracticeExercise["solutionMethods"]
	readonly selectedMethodIdx: number
	readonly locale: "vi" | "en"
	readonly onSelectMethodIdx: (idx: number) => void
}) {
	const activeSolMethod =
		solutionMethods[selectedMethodIdx] ?? solutionMethods[0]
	if (activeSolMethod === undefined) {
		return null
	}

	return (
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
					{solutionMethods.map((solM, sIdx) => (
						<Button
							key={solM.methodId}
							type="button"
							size="xs"
							variant={sIdx === selectedMethodIdx ? "default" : "secondary"}
							onClick={() => onSelectMethodIdx(sIdx)}
						>
							{solM.label}
						</Button>
					))}
				</div>
			</div>

			<div className="grid gap-2 text-xs sm:grid-cols-2">
				<div>
					<span className="font-semibold text-foreground">
						{locale === "en" ? "When to use: " : "Khi nào nên dùng: "}
					</span>
					<span className="text-muted-foreground">
						{activeSolMethod.whenToUse}
					</span>
				</div>
				<div>
					<span className="font-semibold text-foreground">
						{locale === "en" ? "Method notes: " : "Đánh giá phương pháp: "}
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
						<StemMarkdownRenderer markdown={`$$${step.latexExpression}$$`} />
					</li>
				))}
			</ol>
		</div>
	)
}

function getDifficultyBadgeVariant(
	difficulty: PracticeDifficulty
): "secondary" | "default" | "outline" {
	if (difficulty === "basic") {
		return "secondary"
	}
	if (difficulty === "intermediate") {
		return "default"
	}
	return "outline"
}

function getExerciseScoreBadgeText(
	isCorrect: boolean,
	locale: "vi" | "en"
): string {
	if (isCorrect) {
		return locale === "en" ? "Correct ✓" : "Chính xác ✓"
	}
	return locale === "en" ? "Try again" : "Chưa đúng • Hãy thử lại"
}

function PracticeExerciseActionRow({
	exercise,
	currentAnswer,
	checkResult,
	isSolutionsRevealed,
	isRevealDisabled,
	locale,
	examCopy,
	readerCopy,
	onCheckExercise,
	onRetryExercise,
	onToggleSolutionsRevealed,
	onAskAiAboutExercise
}: {
	readonly exercise: PracticeExercise
	readonly currentAnswer: ExamQuestionAnswer | undefined
	readonly checkResult: CheckedExerciseResult | undefined
	readonly isSolutionsRevealed: boolean
	readonly isRevealDisabled: boolean
	readonly locale: "vi" | "en"
	readonly examCopy: I18nMessages["exam"]
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly onCheckExercise: () => void
	readonly onRetryExercise: () => void
	readonly onToggleSolutionsRevealed: () => void
	readonly onAskAiAboutExercise?:
		| ((request: PracticeExerciseAiRequest) => void)
		| undefined
}) {
	const showRetryButton =
		currentAnswer !== undefined || checkResult !== undefined
	const revealLabel = isSolutionsRevealed
		? locale === "en"
			? "Hide Multi-Method Solutions"
			: "Ẩn lời giải đa phương pháp"
		: locale === "en"
			? `Compare ${exercise.solutionMethods.length} Solution Methods`
			: `Xem lời giải đa phương pháp (${exercise.solutionMethods.length} cách)`

	return (
		<div className="flex flex-wrap items-center gap-2 pt-1">
			<Button
				type="button"
				size="xs"
				variant="default"
				data-slot="check-practice-answer-btn"
				onClick={onCheckExercise}
			>
				{locale === "en" ? "Check Answer" : "Kiểm tra đáp án"}
			</Button>

			{showRetryButton ? (
				<Button
					type="button"
					size="xs"
					variant="secondary"
					data-slot="retry-practice-exercise-btn"
					onClick={onRetryExercise}
				>
					{locale === "en" ? "Retry" : "Làm lại"}
				</Button>
			) : null}

			<Button
				type="button"
				size="xs"
				variant="secondary"
				data-slot="reveal-practice-methods-btn"
				disabled={isRevealDisabled}
				onClick={onToggleSolutionsRevealed}
			>
				{revealLabel}
			</Button>

			{onAskAiAboutExercise !== undefined ? (
				<Button
					type="button"
					size="xs"
					variant="secondary"
					data-slot="practice-ask-ai-btn"
					onClick={() => {
						const attemptMarkdown = formatPracticeAttemptForAi(
							exercise,
							currentAnswer,
							examCopy.trueButton,
							examCopy.falseButton
						)
						onAskAiAboutExercise({
							question: exercise.question,
							referenceSolutionMarkdown: exercise.question.explanationMarkdown,
							coachingStyle: "step_by_step_hint",
							...(attemptMarkdown !== undefined
								? { studentAttemptMarkdown: attemptMarkdown }
								: {})
						})
					}}
				>
					{readerCopy.practiceAskAiButton}
				</Button>
			) : null}
		</div>
	)
}

function PracticeExerciseCard({
	exercise,
	activeProblemType,
	locale,
	defaultOpenCheckpoints,
	defaultRevealedSolutions,
	isCheckpointOpen,
	isSolutionsRevealed,
	checkResult,
	currentAnswer,
	shortInputValue,
	selectedSolMethodIdx,
	checkpointSelections,
	chosenTwistIdx,
	registry,
	examCopy,
	readerCopy,
	onToggleCheckpointOpen,
	onSelectCheckpointOption,
	onSetAnswer,
	onSetShortInput,
	onCheckExercise,
	onRetryExercise,
	onToggleSolutionsRevealed,
	onSelectSolMethodIdx,
	onSelectTwistOption,
	onAskAiAboutExercise
}: {
	readonly exercise: PracticeExercise
	readonly activeProblemType: ProblemType
	readonly locale: "vi" | "en"
	readonly defaultOpenCheckpoints: boolean
	readonly defaultRevealedSolutions: boolean
	readonly isCheckpointOpen: boolean
	readonly isSolutionsRevealed: boolean
	readonly checkResult: CheckedExerciseResult | undefined
	readonly currentAnswer: ExamQuestionAnswer | undefined
	readonly shortInputValue: string
	readonly selectedSolMethodIdx: number
	readonly checkpointSelections: Readonly<Record<string, CheckpointSelectionEntry>>
	readonly chosenTwistIdx: 0 | 1 | 2 | undefined
	readonly registry: AtomRegistry
	readonly examCopy: I18nMessages["exam"]
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly onToggleCheckpointOpen: () => void
	readonly onSelectCheckpointOption: (
		checkpointKey: string,
		chosenIdx: 0 | 1 | 2 | 3,
		promptMarkdown: string,
		explanationMarkdown: string,
		isCorrectChoice: boolean,
		shouldLogWrong: boolean,
		shouldLogPass: boolean
	) => void
	readonly onSetAnswer: (answer: ExamQuestionAnswer) => void
	readonly onSetShortInput: (text: string) => void
	readonly onCheckExercise: () => void
	readonly onRetryExercise: () => void
	readonly onToggleSolutionsRevealed: () => void
	readonly onSelectSolMethodIdx: (idx: number) => void
	readonly onSelectTwistOption: (optionIndex: 0 | 1 | 2) => void
	readonly onAskAiAboutExercise?:
		| ((request: PracticeExerciseAiRequest) => void)
		| undefined
}) {
	const diffLabel =
		locale === "en"
			? DIFFICULTY_LABELS_EN[exercise.difficulty]
			: DIFFICULTY_LABELS_VI[exercise.difficulty]
	const isRevealDisabled =
		!isSolutionsRevealed &&
		(checkResult === undefined || checkResult.isEmptyWarning === true) &&
		!defaultRevealedSolutions
	const showWhatIfTwist =
		checkResult?.isCorrect === true || defaultRevealedSolutions
	void defaultOpenCheckpoints

	return (
		<div
			data-slot="practice-exercise-card"
			data-difficulty={exercise.difficulty}
			className="space-y-3 rounded border-2 border-border bg-card p-4"
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant={getDifficultyBadgeVariant(exercise.difficulty)}>
						{diffLabel}
					</Badge>
					<h3 className="text-sm font-bold text-foreground">
						{exercise.title}
					</h3>
				</div>
				{checkResult !== undefined ? (
					<Badge
						variant={checkResult.isCorrect ? "default" : "outline"}
						data-slot="practice-score-badge"
					>
						{getExerciseScoreBadgeText(checkResult.isCorrect, locale)}
					</Badge>
				) : null}
			</div>

			<div className="rounded border border-border bg-muted/15 p-3 text-sm">
				<StemMarkdownRenderer markdown={exercise.question.promptMarkdown} />
			</div>

			<PracticeCheckpointPanel
				exercise={exercise}
				isCheckpointOpen={isCheckpointOpen}
				checkpointSelections={checkpointSelections}
				locale={locale}
				onToggleOpen={onToggleCheckpointOpen}
				onSelectCheckpointOption={onSelectCheckpointOption}
			/>

			<PracticeQuestionInput
				exercise={exercise}
				currentAnswer={currentAnswer}
				shortInputValue={shortInputValue}
				checkResult={checkResult}
				examCopy={examCopy}
				readerCopy={readerCopy}
				onSetAnswer={onSetAnswer}
				onSetShortInput={onSetShortInput}
				onCheckExercise={onCheckExercise}
			/>

			<PracticeExerciseActionRow
				exercise={exercise}
				currentAnswer={currentAnswer}
				checkResult={checkResult}
				isSolutionsRevealed={isSolutionsRevealed}
				isRevealDisabled={isRevealDisabled}
				locale={locale}
				examCopy={examCopy}
				readerCopy={readerCopy}
				onCheckExercise={onCheckExercise}
				onRetryExercise={onRetryExercise}
				onToggleSolutionsRevealed={onToggleSolutionsRevealed}
				onAskAiAboutExercise={onAskAiAboutExercise}
			/>

			<PracticeVerificationFeedback
				checkResult={checkResult}
				explanationMarkdown={exercise.question.explanationMarkdown}
				readerCopy={readerCopy}
			/>

			{showWhatIfTwist ? (
				<PracticeWhatIfTwistCard
					exercise={exercise}
					activeProblemType={activeProblemType}
					chosenTwistIdx={chosenTwistIdx}
					locale={locale}
					registry={registry}
					onSelectTwistOption={onSelectTwistOption}
				/>
			) : null}

			{isSolutionsRevealed ? (
				<PracticeSolutionMethodsPanel
					solutionMethods={exercise.solutionMethods}
					selectedMethodIdx={selectedSolMethodIdx}
					locale={locale}
					onSelectMethodIdx={onSelectSolMethodIdx}
				/>
			) : null}
		</div>
	)
}

function PracticeLadderSection({
	visible,
	activeProblemType,
	allPracticeExercises,
	filteredExercises,
	selectedDifficultyFilter,
	solvedCount,
	locale,
	focusSection,
	defaultOpenCheckpoints,
	defaultRevealedSolutions,
	openCheckpointExerciseIds,
	revealedMethodExerciseIds,
	checkedExercises,
	exerciseAnswers,
	exerciseShortInputs,
	activeExerciseMethodIdx,
	checkpointSelections,
	whatIfTwistSelections,
	registry,
	examCopy,
	readerCopy,
	onSelectDifficultyFilter,
	onToggleCheckpointOpen,
	onSelectCheckpointOption,
	onSetExerciseAnswer,
	onSetShortInput,
	onCheckExercise,
	onRetryExercise,
	onToggleSolutionsRevealed,
	onSelectSolMethodIdx,
	onSelectTwistOption,
	onAskAiAboutExercise,
	onNextStepStudio
}: {
	readonly visible: boolean
	readonly activeProblemType: ProblemType | undefined
	readonly allPracticeExercises: ReadonlyArray<PracticeExercise>
	readonly filteredExercises: ReadonlyArray<PracticeExercise>
	readonly selectedDifficultyFilter: "all" | PracticeDifficulty
	readonly solvedCount: number
	readonly locale: "vi" | "en"
	readonly focusSection: LessonFocusSection
	readonly defaultOpenCheckpoints: boolean
	readonly defaultRevealedSolutions: boolean
	readonly openCheckpointExerciseIds: Readonly<Record<string, boolean>>
	readonly revealedMethodExerciseIds: Readonly<Record<string, boolean>>
	readonly checkedExercises: Readonly<Record<string, CheckedExerciseResult>>
	readonly exerciseAnswers: Readonly<Record<string, ExamQuestionAnswer>>
	readonly exerciseShortInputs: Readonly<Record<string, string>>
	readonly activeExerciseMethodIdx: Readonly<Record<string, number>>
	readonly checkpointSelections: Readonly<Record<string, CheckpointSelectionEntry>>
	readonly whatIfTwistSelections: Readonly<Record<string, 0 | 1 | 2>>
	readonly registry: AtomRegistry
	readonly examCopy: I18nMessages["exam"]
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly onSelectDifficultyFilter: (diff: "all" | PracticeDifficulty) => void
	readonly onToggleCheckpointOpen: (exerciseId: string, next: boolean) => void
	readonly onSelectCheckpointOption: (
		exerciseTitle: string,
		checkpointKey: string,
		chosenIdx: 0 | 1 | 2 | 3,
		promptMarkdown: string,
		explanationMarkdown: string,
		isCorrectChoice: boolean,
		shouldLogWrong: boolean,
		shouldLogPass: boolean
	) => void
	readonly onSetExerciseAnswer: (
		exerciseId: string,
		answer: ExamQuestionAnswer
	) => void
	readonly onSetShortInput: (exerciseId: string, text: string) => void
	readonly onCheckExercise: (exercise: PracticeExercise) => void
	readonly onRetryExercise: (exerciseId: string) => void
	readonly onToggleSolutionsRevealed: (
		exerciseId: string,
		next: boolean
	) => void
	readonly onSelectSolMethodIdx: (exerciseId: string, idx: number) => void
	readonly onSelectTwistOption: (
		exerciseId: string,
		optionIndex: 0 | 1 | 2
	) => void
	readonly onAskAiAboutExercise?:
		| ((request: PracticeExerciseAiRequest) => void)
		| undefined
	readonly onNextStepStudio: () => void
}) {
	if (
		!visible ||
		allPracticeExercises.length === 0 ||
		activeProblemType === undefined
	) {
		return null
	}

	return (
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
									selectedDifficultyFilter === "all" ? "default" : "secondary"
								}
								onClick={() => onSelectDifficultyFilter("all")}
							>
								{locale === "en"
									? `All (${allPracticeExercises.length})`
									: `Tất cả (${allPracticeExercises.length})`}
							</Button>
							{(["basic", "intermediate", "advanced"] as const).map((diff) => {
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
										onClick={() => onSelectDifficultyFilter(diff)}
									>
										{label} ({count})
									</Button>
								)
							})}
						</div>
					</div>
				</CardHeader>

				<CardContent className="space-y-4">
					{filteredExercises.map((exercise) => {
						const isCheckpointOpen =
							openCheckpointExerciseIds[exercise.exerciseId] ??
							defaultOpenCheckpoints
						const isSolutionsRevealed =
							revealedMethodExerciseIds[exercise.exerciseId] ??
							defaultRevealedSolutions
						return (
							<PracticeExerciseCard
								key={exercise.exerciseId}
								exercise={exercise}
								activeProblemType={activeProblemType}
								locale={locale}
								defaultOpenCheckpoints={defaultOpenCheckpoints}
								defaultRevealedSolutions={defaultRevealedSolutions}
								isCheckpointOpen={isCheckpointOpen}
								isSolutionsRevealed={isSolutionsRevealed}
								checkResult={checkedExercises[exercise.exerciseId]}
								currentAnswer={exerciseAnswers[exercise.exerciseId]}
								shortInputValue={exerciseShortInputs[exercise.exerciseId] ?? ""}
								selectedSolMethodIdx={
									activeExerciseMethodIdx[exercise.exerciseId] ?? 0
								}
								checkpointSelections={checkpointSelections}
								chosenTwistIdx={whatIfTwistSelections[exercise.exerciseId]}
								registry={registry}
								examCopy={examCopy}
								readerCopy={readerCopy}
								onToggleCheckpointOpen={() =>
									onToggleCheckpointOpen(exercise.exerciseId, !isCheckpointOpen)
								}
								onSelectCheckpointOption={(
									checkpointKey,
									chosenIdx,
									promptMarkdown,
									explanationMarkdown,
									isCorrectChoice,
									shouldLogWrong,
									shouldLogPass
								) =>
									onSelectCheckpointOption(
										exercise.title,
										checkpointKey,
										chosenIdx,
										promptMarkdown,
										explanationMarkdown,
										isCorrectChoice,
										shouldLogWrong,
										shouldLogPass
									)
								}
								onSetAnswer={(answer) =>
									onSetExerciseAnswer(exercise.exerciseId, answer)
								}
								onSetShortInput={(text) =>
									onSetShortInput(exercise.exerciseId, text)
								}
								onCheckExercise={() => onCheckExercise(exercise)}
								onRetryExercise={() => onRetryExercise(exercise.exerciseId)}
								onToggleSolutionsRevealed={() =>
									onToggleSolutionsRevealed(
										exercise.exerciseId,
										!isSolutionsRevealed
									)
								}
								onSelectSolMethodIdx={(idx) =>
									onSelectSolMethodIdx(exercise.exerciseId, idx)
								}
								onSelectTwistOption={(optionIndex) =>
									onSelectTwistOption(exercise.exerciseId, optionIndex)
								}
								onAskAiAboutExercise={onAskAiAboutExercise}
							/>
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
						onClick={onNextStepStudio}
					>
						{readerCopy.nextStepStudio}
					</Button>
				</div>
			) : null}
		</section>
	)
}

function RelatedExamsSection({
	pack,
	relatedExams,
	readerCopy,
	onOpenExamForQuestion
}: {
	readonly pack: ConceptPack
	readonly relatedExams?: ReadonlyArray<MockExam> | undefined
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly onOpenExamForQuestion?: ((exam: MockExam) => void) | undefined
}) {
	const matchedEntries = (relatedExams ?? []).flatMap((exam) =>
		exam.questions
			.filter(
				(q) =>
					q.conceptId === pack.conceptId ||
					(q.relatedConceptIds?.includes(pack.conceptId) ?? false)
			)
			.map((q) => ({ exam, question: q }))
	)

	return (
		<div
			data-slot="lesson-related-exams"
			className="space-y-2 border-t border-border pt-3"
		>
			<p className="text-xs font-semibold text-foreground">
				{readerCopy.examArchiveHeading}
			</p>
			{matchedEntries.length === 0 ? (
				<p className="text-xs text-muted-foreground">
					{readerCopy.examArchiveEmpty}
				</p>
			) : (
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
									<StemMarkdownRenderer markdown={question.promptMarkdown} />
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
									{readerCopy.examArchiveOpenButton}
								</Button>
							) : null}
						</li>
					))}
				</ul>
			)}
		</div>
	)
}

function LessonFeedbackFooter({
	pack,
	relatedExams,
	locale,
	readerCopy,
	lessonHelpfulCount,
	lessonHelpfulVoteState,
	selectedFeedbackReason,
	feedbackComment,
	feedbackSubmitted,
	registry,
	onVoteHelpful,
	onVoteUnhelpful,
	onSelectFeedbackReason,
	onChangeFeedbackComment,
	onSubmitFeedback,
	onOpenContributePreset,
	onOpenCommunityForConcept,
	onOpenExamForQuestion
}: {
	readonly pack: ConceptPack
	readonly relatedExams?: ReadonlyArray<MockExam> | undefined
	readonly locale: "vi" | "en"
	readonly readerCopy: I18nMessages["conceptReader"]
	readonly lessonHelpfulCount: number
	readonly lessonHelpfulVoteState: "idle" | "helpful" | "unhelpful"
	readonly selectedFeedbackReason: LessonFeedbackReason
	readonly feedbackComment: string
	readonly feedbackSubmitted: boolean
	readonly registry: AtomRegistry
	readonly onVoteHelpful: () => void
	readonly onVoteUnhelpful: () => void
	readonly onSelectFeedbackReason: (reason: LessonFeedbackReason) => void
	readonly onChangeFeedbackComment: (comment: string) => void
	readonly onSubmitFeedback: () => void
	readonly onOpenContributePreset: (prefix: string) => void
	readonly onOpenCommunityForConcept?: (() => void) | undefined
	readonly onOpenExamForQuestion?: ((exam: MockExam) => void) | undefined
}) {
	void registry
	const feedbackReasons = [
		["unclear_explanation", readerCopy.feedbackReasonUnclear],
		["formula_or_typo", readerCopy.feedbackReasonTypo],
		["missing_example", readerCopy.feedbackReasonExample],
		["hard_difficulty_jump", readerCopy.feedbackReasonJump],
		["other", readerCopy.feedbackReasonOther]
	] as const

	return (
		<footer data-slot="lesson-feedback-footer" className="space-y-4 pt-2">
			<Card size="sm">
				<CardHeader>
					<CardTitle>{readerCopy.footerHeading}</CardTitle>
					<CardDescription>{readerCopy.footerHelpfulPrompt}</CardDescription>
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
							onClick={onVoteHelpful}
						>
							{readerCopy.footerHelpfulYes} ({lessonHelpfulCount})
						</Button>
						<Button
							type="button"
							size="xs"
							variant={
								lessonHelpfulVoteState === "unhelpful" ? "default" : "secondary"
							}
							data-slot="lesson-helpful-no-btn"
							onClick={onVoteUnhelpful}
						>
							{readerCopy.footerHelpfulNo}
						</Button>
						{feedbackSubmitted ? (
							<Badge variant="secondary" data-slot="lesson-feedback-thanks">
								{readerCopy.footerThanks}
							</Badge>
						) : null}
					</div>

					{lessonHelpfulVoteState === "unhelpful" && !feedbackSubmitted ? (
						<div
							data-slot="lesson-feedback-reason-panel"
							className="space-y-2.5 rounded border border-border bg-muted/20 p-3"
						>
							<div className="flex flex-wrap gap-1.5">
								{feedbackReasons.map(([reasonKey, reasonLabel]) => (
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
										onClick={() => onSelectFeedbackReason(reasonKey)}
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
								ariaLabel={readerCopy.feedbackCommentPlaceholder}
								placeholder={readerCopy.feedbackCommentPlaceholder}
								value={feedbackComment}
								onChange={onChangeFeedbackComment}
							/>
							<Button
								type="button"
								size="xs"
								variant="default"
								data-slot="lesson-feedback-submit-btn"
								onClick={onSubmitFeedback}
							>
								{readerCopy.feedbackSubmitButton}
							</Button>
						</div>
					) : null}

					<div className="space-y-2 border-t border-border pt-3">
						<p className="text-xs font-semibold text-foreground">
							{readerCopy.contribHeading}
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
									onOpenContributePreset(readerCopy.contribAltMethod)
								}
							>
								{readerCopy.contribAltMethod}
							</Button>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="contrib-similar-exercise-btn"
								onClick={() =>
									onOpenContributePreset(readerCopy.contribSimilarExercise)
								}
							>
								{readerCopy.contribSimilarExercise}
							</Button>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="contrib-report-error-btn"
								onClick={() =>
									onOpenContributePreset(readerCopy.contribReportError)
								}
							>
								{readerCopy.contribReportError}
							</Button>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="contrib-real-world-btn"
								onClick={() =>
									onOpenContributePreset(readerCopy.contribRealWorld)
								}
							>
								{readerCopy.contribRealWorld}
							</Button>
							{onOpenCommunityForConcept !== undefined ? (
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="lesson-open-qa-btn"
									onClick={onOpenCommunityForConcept}
								>
									{readerCopy.lessonQaButton}
								</Button>
							) : null}
						</div>
					</div>

					<RelatedExamsSection
						pack={pack}
						relatedExams={relatedExams}
						readerCopy={readerCopy}
						onOpenExamForQuestion={onOpenExamForQuestion}
					/>
				</CardContent>
			</Card>
		</footer>
	)
}

function omitRecordKey<T>(
	prev: Readonly<Record<string, T>>,
	key: string
): Record<string, T> {
	if (prev[key] === undefined) {
		return { ...prev }
	}
	const next = { ...prev }
	delete next[key]
	return next
}

function omitKeyPrefix<T>(
	prev: Readonly<Record<string, T>>,
	prefix: string
): Record<string, T> {
	let changed = false
	const next: Record<string, T> = {}
	for (const [key, entry] of Object.entries(prev)) {
		if (key.startsWith(prefix)) {
			changed = true
			continue
		}
		next[key] = entry
	}
	return changed ? next : { ...prev }
}

function buildTopicAttemptPayload(
	pack: ConceptPack,
	activeProblemType: ProblemType | undefined,
	input: TopicAttemptInput
) {
	return {
		conceptId: pack.conceptId,
		conceptTitle: pack.title,
		subject: pack.subject,
		...(activeProblemType !== undefined
			? {
					problemTypeId: activeProblemType.typeId,
					problemTypeTitle: activeProblemType.title
				}
			: {}),
		...(input.exerciseId !== undefined ? { exerciseId: input.exerciseId } : {}),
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
	}
}

function getFocusSectionVisibility(focusSection: LessonFocusSection) {
	return {
		showIntuition: focusSection === "all" || focusSection === "intuition",
		showMethods: focusSection === "all" || focusSection === "methods",
		showPractice: focusSection === "all" || focusSection === "practice",
		showStudio: focusSection === "all" || focusSection === "studio"
	}
}

interface ConceptReaderSectionsProps {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly studioUserId?: UserId | undefined
	readonly relatedExams?: ReadonlyArray<MockExam> | undefined
	readonly locale: "vi" | "en"
	readonly messages: I18nMessages
	readonly registry: AtomRegistry
	readonly derived: ReturnType<typeof deriveConceptReaderContext>
	readonly visibility: ReturnType<typeof getFocusSectionVisibility>
	readonly focusSection: LessonFocusSection
	readonly selectedTypeIndex: number
	readonly selectedMethodIndex: number
	readonly selectedDifficultyFilter: "all" | PracticeDifficulty
	readonly defaultOpenCheckpoints: boolean
	readonly defaultRevealedSolutions: boolean
	readonly defaultStudioTab: StudyStudioTab
	readonly methodRecognitionState: MicroDrillAttemptState
	readonly trapAttemptState: MicroDrillAttemptState
	readonly repairTransferSelections: Readonly<Record<string, 0 | 1 | 2>>
	readonly openCheckpointExerciseIds: Readonly<Record<string, boolean>>
	readonly revealedMethodExerciseIds: Readonly<Record<string, boolean>>
	readonly checkedExercises: Readonly<Record<string, CheckedExerciseResult>>
	readonly exerciseAnswers: Readonly<Record<string, ExamQuestionAnswer>>
	readonly exerciseShortInputs: Readonly<Record<string, string>>
	readonly activeExerciseMethodIdx: Readonly<Record<string, number>>
	readonly checkpointSelections: Readonly<Record<string, CheckpointSelectionEntry>>
	readonly whatIfTwistSelections: Readonly<Record<string, 0 | 1 | 2>>
	readonly contribution: {
		readonly isOpen: boolean
		readonly setOpen: (open: boolean) => void
		readonly draftType: string
		readonly setDraftType: (value: string) => void
		readonly draftMethod: string
		readonly setDraftMethod: (value: string) => void
		readonly draftWhen: string
		readonly setDraftWhen: (value: string) => void
		readonly draftSteps: string
		readonly setDraftSteps: (value: string) => void
		readonly submittedLabel: string | null
		readonly onSubmit: () => void
		readonly onOpenPreset: (prefix: string) => void
	}
	readonly lessonHelpfulCount: number
	readonly footerUiState: {
		readonly voteState: "idle" | "helpful" | "unhelpful"
		readonly selectedReason: LessonFeedbackReason
		readonly comment: string
		readonly submitted: boolean
	}
	readonly backwardStepperElement: ReactNode
	readonly handlers: {
		readonly onSelectTransferOption: (
			mistakeId: string,
			optionIndex: 0 | 1 | 2
		) => void
		readonly onSelectFocusSection: (section: LessonFocusSection) => void
		readonly onSelectProblemType: (idx: number) => void
		readonly onSelectMethod: (idx: number) => void
		readonly onSelectMethodAttempt: (next: {
			readonly selectedId: string
			readonly shouldRecordWrong: boolean
			readonly shouldRecordPass: boolean
		}) => void
		readonly onSelectTrapAttempt: (next: {
			readonly selectedId: string
			readonly shouldRecordWrong: boolean
			readonly shouldRecordPass: boolean
		}) => void
		readonly onRecordAttempt: (input: TopicAttemptInput) => void
		readonly onSelectDifficultyFilter: (diff: "all" | PracticeDifficulty) => void
		readonly onToggleCheckpointOpen: (exerciseId: string, next: boolean) => void
		readonly onSelectCheckpointOption: (
			exerciseTitle: string,
			checkpointKey: string,
			chosenIdx: 0 | 1 | 2 | 3,
			promptMarkdown: string,
			explanationMarkdown: string,
			isCorrectChoice: boolean,
			shouldLogWrong: boolean,
			shouldLogPass: boolean
		) => void
		readonly onSetExerciseAnswer: (
			exerciseId: string,
			answer: ExamQuestionAnswer
		) => void
		readonly onSetShortInput: (exerciseId: string, text: string) => void
		readonly onCheckExercise: (exercise: PracticeExercise) => void
		readonly onRetryExercise: (exerciseId: string) => void
		readonly onToggleSolutionsRevealed: (
			exerciseId: string,
			next: boolean
		) => void
		readonly onSelectSolMethodIdx: (exerciseId: string, idx: number) => void
		readonly onSelectTwistOption: (
			exerciseId: string,
			optionIndex: 0 | 1 | 2
		) => void
		readonly onVoteHelpful: () => void
		readonly onVoteUnhelpful: () => void
		readonly onSelectFeedbackReason: (reason: LessonFeedbackReason) => void
		readonly onChangeFeedbackComment: (comment: string) => void
		readonly onSubmitFeedback: () => void
	}
	readonly onOpenApplications?: (() => void) | undefined
	readonly onOpenExamForQuestion?: ((exam: MockExam) => void) | undefined
	readonly onOpenCommunityForConcept?: (() => void) | undefined
	readonly onAskAiAboutExercise?:
		| ((request: PracticeExerciseAiRequest) => void)
		| undefined
}

function ConceptReaderSections(props: ConceptReaderSectionsProps) {
	const { pack, locale, messages, derived, visibility, contribution, handlers } =
		props

	return (
		<article className="space-y-6">
			<ConceptReaderHeader
				pack={pack}
				locale={locale}
				methodologyLabel={derived.methodologyLabel}
				readerCopy={messages.conceptReader}
				isContributeModalOpen={contribution.isOpen}
				onContributeModalOpenChange={contribution.setOpen}
				draftProblemTypeTitle={contribution.draftType}
				draftMethodLabel={contribution.draftMethod}
				draftWhenToUse={contribution.draftWhen}
				draftSolutionSteps={contribution.draftSteps}
				onChangeProblemTypeTitle={contribution.setDraftType}
				onChangeMethodLabel={contribution.setDraftMethod}
				onChangeWhenToUse={contribution.setDraftWhen}
				onChangeSolutionSteps={contribution.setDraftSteps}
				onSubmitContribution={contribution.onSubmit}
				onOpenApplications={props.onOpenApplications}
			/>

			{contribution.submittedLabel !== null ? (
				<div
					role="status"
					data-slot="lesson-contribution-pending-banner"
					className="rounded border-2 border-primary/40 bg-primary/10 px-4 py-3 text-xs font-semibold text-foreground"
				>
					{messages.conceptReader.contribPendingBannerFormat(
						contribution.submittedLabel
					)}
				</div>
			) : null}

			<TopicMistakeRepairBanner
				pendingTopicMistakes={derived.pendingTopicMistakes}
				pack={pack}
				locale={locale}
				repairTransferSelections={props.repairTransferSelections}
				registry={props.registry}
				readerCopy={messages.conceptReader}
				onSelectTransferOption={handlers.onSelectTransferOption}
			/>

			<LessonFlowBar
				focusSection={props.focusSection}
				locale={locale}
				readerCopy={messages.conceptReader}
				solvedCount={derived.solvedCount}
				totalExercises={derived.allPracticeExercises.length}
				onSelectFocusSection={handlers.onSelectFocusSection}
			/>

			<PrimaryQuestBanner
				stage={pack.stage}
				locale={locale}
				solvedCount={derived.solvedCount}
				totalExercises={derived.allPracticeExercises.length}
			/>

			<ConceptIntuitionSection
				visible={visibility.showIntuition}
				resetKey={props.resetKey}
				pack={pack}
				locale={locale}
				focusSection={props.focusSection}
				readerCopy={messages.conceptReader}
				onNextStepMethods={() => handlers.onSelectFocusSection("methods")}
			/>

			<ProblemSolvingWorkspaceSection
				visible={visibility.showMethods}
				problemTypes={derived.problemTypes}
				activeProblemType={derived.activeProblemType}
				selectedTypeIndex={props.selectedTypeIndex}
				methods={derived.methods}
				activeMethod={derived.activeMethod}
				selectedMethodIndex={props.selectedMethodIndex}
				defaultRevealedSolutions={props.defaultRevealedSolutions}
				intuitionCheck={derived.intuitionCheck}
				methodRecognitionState={props.methodRecognitionState}
				trapAttemptState={props.trapAttemptState}
				focusSection={props.focusSection}
				hasPracticeExercises={derived.allPracticeExercises.length > 0}
				locale={locale}
				readerCopy={messages.conceptReader}
				backwardStepperElement={props.backwardStepperElement}
				onSelectProblemType={handlers.onSelectProblemType}
				onSelectMethod={handlers.onSelectMethod}
				onSelectMethodAttempt={handlers.onSelectMethodAttempt}
				onSelectTrapAttempt={handlers.onSelectTrapAttempt}
				onRecordAttempt={handlers.onRecordAttempt}
				onNextStepPractice={() => handlers.onSelectFocusSection("practice")}
			/>

			<PracticeLadderSection
				visible={visibility.showPractice}
				activeProblemType={derived.activeProblemType}
				allPracticeExercises={derived.allPracticeExercises}
				filteredExercises={derived.filteredExercises}
				selectedDifficultyFilter={props.selectedDifficultyFilter}
				solvedCount={derived.solvedCount}
				locale={locale}
				focusSection={props.focusSection}
				defaultOpenCheckpoints={props.defaultOpenCheckpoints}
				defaultRevealedSolutions={props.defaultRevealedSolutions}
				openCheckpointExerciseIds={props.openCheckpointExerciseIds}
				revealedMethodExerciseIds={props.revealedMethodExerciseIds}
				checkedExercises={props.checkedExercises}
				exerciseAnswers={props.exerciseAnswers}
				exerciseShortInputs={props.exerciseShortInputs}
				activeExerciseMethodIdx={props.activeExerciseMethodIdx}
				checkpointSelections={props.checkpointSelections}
				whatIfTwistSelections={props.whatIfTwistSelections}
				registry={props.registry}
				examCopy={messages.exam}
				readerCopy={messages.conceptReader}
				onSelectDifficultyFilter={handlers.onSelectDifficultyFilter}
				onToggleCheckpointOpen={handlers.onToggleCheckpointOpen}
				onSelectCheckpointOption={handlers.onSelectCheckpointOption}
				onSetExerciseAnswer={handlers.onSetExerciseAnswer}
				onSetShortInput={handlers.onSetShortInput}
				onCheckExercise={handlers.onCheckExercise}
				onRetryExercise={handlers.onRetryExercise}
				onToggleSolutionsRevealed={handlers.onToggleSolutionsRevealed}
				onSelectSolMethodIdx={handlers.onSelectSolMethodIdx}
				onSelectTwistOption={handlers.onSelectTwistOption}
				onAskAiAboutExercise={props.onAskAiAboutExercise}
				onNextStepStudio={() => handlers.onSelectFocusSection("studio")}
			/>

			{visibility.showStudio ? (
				<ConceptStudyStudioSection
					resetKey={props.resetKey}
					pack={pack}
					userId={props.studioUserId}
					defaultStudioTab={props.defaultStudioTab}
					onAskAiAboutExercise={props.onAskAiAboutExercise}
				/>
			) : null}

			<LessonFeedbackFooter
				pack={pack}
				relatedExams={props.relatedExams}
				locale={locale}
				readerCopy={messages.conceptReader}
				lessonHelpfulCount={props.lessonHelpfulCount}
				lessonHelpfulVoteState={props.footerUiState.voteState}
				selectedFeedbackReason={props.footerUiState.selectedReason}
				feedbackComment={props.footerUiState.comment}
				feedbackSubmitted={props.footerUiState.submitted}
				registry={props.registry}
				onVoteHelpful={handlers.onVoteHelpful}
				onVoteUnhelpful={handlers.onVoteUnhelpful}
				onSelectFeedbackReason={handlers.onSelectFeedbackReason}
				onChangeFeedbackComment={handlers.onChangeFeedbackComment}
				onSubmitFeedback={handlers.onSubmitFeedback}
				onOpenContributePreset={contribution.onOpenPreset}
				onOpenCommunityForConcept={props.onOpenCommunityForConcept}
				onOpenExamForQuestion={props.onOpenExamForQuestion}
			/>
		</article>
	)
}

type StateSetter<T> = (value: T | ((prev: T) => T)) => void

function createConceptReaderHandlers({
	resetKey,
	pack,
	derived,
	registry,
	exerciseAnswers,
	setSelectedTypeIndex,
	setSelectedMethodIndex,
	setSelectedDifficultyFilter,
	setMethodRecognitionState,
	setTrapAttemptState,
	setWhatIfTwistSelections,
	setFocusSection,
	setRepairTransferSelections,
	setOpenCheckpointExerciseIds,
	setCheckpointSelections,
	setExerciseAnswers,
	setExerciseShortInputs,
	setCheckedExercises,
	setRevealedMethodExerciseIds,
	setActiveExerciseMethodIdx,
	setFooterUiState
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly derived: ReturnType<typeof deriveConceptReaderContext>
	readonly registry: AtomRegistry
	readonly exerciseAnswers: Readonly<Record<string, ExamQuestionAnswer>>
	readonly setSelectedTypeIndex: StateSetter<number>
	readonly setSelectedMethodIndex: StateSetter<number>
	readonly setSelectedDifficultyFilter: StateSetter<"all" | PracticeDifficulty>
	readonly setMethodRecognitionState: StateSetter<MicroDrillAttemptState>
	readonly setTrapAttemptState: StateSetter<MicroDrillAttemptState>
	readonly setWhatIfTwistSelections: StateSetter<Record<string, 0 | 1 | 2>>
	readonly setFocusSection: StateSetter<LessonFocusSection>
	readonly setRepairTransferSelections: StateSetter<Record<string, 0 | 1 | 2>>
	readonly setOpenCheckpointExerciseIds: StateSetter<Record<string, boolean>>
	readonly setCheckpointSelections: StateSetter<
		Record<string, CheckpointSelectionEntry>
	>
	readonly setExerciseAnswers: StateSetter<Record<string, ExamQuestionAnswer>>
	readonly setExerciseShortInputs: StateSetter<Record<string, string>>
	readonly setCheckedExercises: StateSetter<
		Record<string, CheckedExerciseResult>
	>
	readonly setRevealedMethodExerciseIds: StateSetter<Record<string, boolean>>
	readonly setActiveExerciseMethodIdx: StateSetter<Record<string, number>>
	readonly setFooterUiState: StateSetter<
		ConceptReaderSectionsProps["footerUiState"]
	>
}): {
	readonly recordTopicAttempt: (input: TopicAttemptInput) => void
	readonly handlers: ConceptReaderSectionsProps["handlers"]
} {
	const resetMicroDrills = () => {
		setMethodRecognitionState({
			selectedId: null,
			hasLoggedWrong: false,
			hasLoggedPass: false
		})
		setTrapAttemptState({
			selectedId: null,
			hasLoggedWrong: false,
			hasLoggedPass: false
		})
	}

	const recordTopicAttempt = (input: TopicAttemptInput) => {
		recordLearningAttemptInAtoms(
			registry,
			buildTopicAttemptPayload(pack, derived.activeProblemType, input)
		)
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
		setCheckedExercises((prev) => omitRecordKey(prev, exerciseId))
		setExerciseAnswers((prev) => omitRecordKey(prev, exerciseId))
		setExerciseShortInputs((prev) => omitRecordKey(prev, exerciseId))
		setRevealedMethodExerciseIds((prev) => omitRecordKey(prev, exerciseId))
		setWhatIfTwistSelections((prev) => omitRecordKey(prev, exerciseId))
		setCheckpointSelections((prev) => omitKeyPrefix(prev, `${exerciseId}:`))
	}

	return {
		recordTopicAttempt,
		handlers: {
			onSelectTransferOption: (mistakeId, optionIndex) =>
				setRepairTransferSelections((prev) => ({
					...prev,
					[mistakeId]: optionIndex
				})),
			onSelectFocusSection: setFocusSection,
			onSelectProblemType: (idx) => {
				setSelectedTypeIndex(idx)
				setSelectedMethodIndex(0)
				setSelectedDifficultyFilter("all")
				resetMicroDrills()
			},
			onSelectMethod: (idx) => {
				setSelectedMethodIndex(idx)
				resetMicroDrills()
			},
			onSelectMethodAttempt: (next) =>
				setMethodRecognitionState((prev) => ({
					selectedId: next.selectedId,
					hasLoggedWrong: prev.hasLoggedWrong || next.shouldRecordWrong,
					hasLoggedPass: prev.hasLoggedPass || next.shouldRecordPass
				})),
			onSelectTrapAttempt: (next) =>
				setTrapAttemptState((prev) => ({
					selectedId: next.selectedId,
					hasLoggedWrong: prev.hasLoggedWrong || next.shouldRecordWrong,
					hasLoggedPass: prev.hasLoggedPass || next.shouldRecordPass
				})),
			onRecordAttempt: recordTopicAttempt,
			onSelectDifficultyFilter: setSelectedDifficultyFilter,
			onToggleCheckpointOpen: (exerciseId, next) =>
				setOpenCheckpointExerciseIds((prev) => ({
					...prev,
					[exerciseId]: next
				})),
			onSelectCheckpointOption: (
				exerciseTitle,
				checkpointKey,
				chosenIdx,
				promptMarkdown,
				explanationMarkdown,
				isCorrectChoice,
				shouldLogWrong,
				shouldLogPass
			) => {
				setCheckpointSelections((prev) => ({
					...prev,
					[checkpointKey]: {
						chosenIdx,
						hasLoggedWrong:
							(prev[checkpointKey]?.hasLoggedWrong ?? false) || shouldLogWrong,
						hasLoggedPass:
							(prev[checkpointKey]?.hasLoggedPass ?? false) || shouldLogPass
					}
				}))
				if (shouldLogWrong || shouldLogPass) {
					recordTopicAttempt({
						exerciseId: checkpointKey,
						source: "checkpoint_step",
						isCorrect: isCorrectChoice,
						promptSummary: `${exerciseTitle} • ${promptMarkdown}`,
						repairHintMarkdown: explanationMarkdown
					})
				}
			},
			onSetExerciseAnswer: (exerciseId, answer) => {
				setCheckedExercises((prev) => omitRecordKey(prev, exerciseId))
				setExerciseAnswers((prev) => ({ ...prev, [exerciseId]: answer }))
			},
			onSetShortInput: (exerciseId, text) =>
				setExerciseShortInputs((prev) => ({ ...prev, [exerciseId]: text })),
			onCheckExercise: checkExerciseAnswer,
			onRetryExercise: retryExercise,
			onToggleSolutionsRevealed: (exerciseId, next) =>
				setRevealedMethodExerciseIds((prev) => ({
					...prev,
					[exerciseId]: next
				})),
			onSelectSolMethodIdx: (exerciseId, idx) =>
				setActiveExerciseMethodIdx((prev) => ({ ...prev, [exerciseId]: idx })),
			onSelectTwistOption: (exerciseId, optionIndex) =>
				setWhatIfTwistSelections((prev) => ({
					...prev,
					[exerciseId]: optionIndex
				})),
			onVoteHelpful: () => {
				const footerAtom = lessonFooterUiAtomFamily(resetKey)
				const current = registry.get(footerAtom)
				if (current.voteState === "helpful" && current.submitted) {
					return
				}
				registry.set(footerAtom, {
					...current,
					voteState: "helpful",
					submitted: true
				})
				void submitLessonFeedbackInAtoms(registry, {
					conceptId: pack.conceptId,
					isHelpful: true
				}).then((ok) => {
					if (!ok) {
						const latest = registry.get(footerAtom)
						if (latest.voteState === "helpful" && latest.submitted) {
							registry.set(footerAtom, {
								...latest,
								voteState: "idle",
								submitted: false
							})
						}
					}
				})
			},
			onVoteUnhelpful: () => {
				const footerAtom = lessonFooterUiAtomFamily(resetKey)
				const current = registry.get(footerAtom)
				if (current.voteState === "unhelpful") {
					return
				}
				registry.set(footerAtom, {
					...current,
					voteState: "unhelpful",
					submitted: false
				})
			},
			onSelectFeedbackReason: (selectedReason: LessonFeedbackReason) =>
				setFooterUiState((prev) => ({ ...prev, selectedReason })),
			onChangeFeedbackComment: (comment: string) =>
				setFooterUiState((prev) => ({ ...prev, comment })),
			onSubmitFeedback: () => {
				const footerAtom = lessonFooterUiAtomFamily(resetKey)
				const current = registry.get(footerAtom)
				if (current.voteState === "unhelpful" && current.submitted) {
					return
				}
				registry.set(footerAtom, {
					...current,
					voteState: "unhelpful",
					submitted: true
				})
				void submitLessonFeedbackInAtoms(registry, {
					conceptId: pack.conceptId,
					isHelpful: false,
					reason: current.selectedReason,
					...(current.comment.trim().length > 0
						? { commentMarkdown: current.comment.trim() }
						: {})
				}).then((ok) => {
					if (!ok) {
						const latest = registry.get(footerAtom)
						if (latest.voteState === "unhelpful" && latest.submitted) {
							registry.set(footerAtom, {
								...latest,
								submitted: false
							})
						}
					}
				})
			}
		}
	}
}

function ConceptReaderBody({
	resetKey,
	pack,
	userId,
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
	const communityData = AsyncResult.getOrElse(communityResult, () => EMPTY_COMMUNITY_VIEW_DATA)
	const lessonHelpfulCount = getLessonHelpfulCountFromCommunity(communityData, pack.conceptId)
	const studentProgress = AsyncResult.getOrElse(studentProgressResult, () => EMPTY_PROGRESS_VIEW_DATA)

	const [selectedTypeIndex, setSelectedTypeIndex] = useState(0)
	const [selectedMethodIndex, setSelectedMethodIndex] = useState(0)
	const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState<"all" | PracticeDifficulty>("all")
	const [methodRecognitionState, setMethodRecognitionState] = useState<MicroDrillAttemptState>({
		selectedId: null,
		hasLoggedWrong: false,
		hasLoggedPass: false
	})
	const [trapAttemptState, setTrapAttemptState] = useState<MicroDrillAttemptState>({
		selectedId: null,
		hasLoggedWrong: false,
		hasLoggedPass: false
	})
	const [whatIfTwistSelections, setWhatIfTwistSelections] = useState<Record<string, 0 | 1 | 2>>({})
	const [focusSection, setFocusSection] = useState<LessonFocusSection>("all")
	const [repairTransferSelections, setRepairTransferSelections] = useState<Record<string, 0 | 1 | 2>>({})
	const [openCheckpointExerciseIds, setOpenCheckpointExerciseIds] = useState<Record<string, boolean>>({})
	const [checkpointSelections, setCheckpointSelections] = useState<Record<string, CheckpointSelectionEntry>>({})
	const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, ExamQuestionAnswer>>({})
	const [exerciseShortInputs, setExerciseShortInputs] = useState<Record<string, string>>({})
	const [checkedExercises, setCheckedExercises] = useState<Record<string, CheckedExerciseResult>>({})
	const [revealedMethodExerciseIds, setRevealedMethodExerciseIds] = useState<Record<string, boolean>>({})
	const [activeExerciseMethodIdx, setActiveExerciseMethodIdx] = useState<Record<string, number>>({})
	const [isContributeModalOpen, setIsContributeModalOpen] = useState(defaultContributeModalOpen)
	const [draftProblemTypeTitle, setDraftProblemTypeTitle] = useState("")
	const [draftMethodLabel, setDraftMethodLabel] = useState("")
	const [draftWhenToUse, setDraftWhenToUse] = useState("")
	const [draftSolutionSteps, setDraftSolutionSteps] = useState("")
	const [submittedContributionLabel, setSubmittedContributionLabel] = useState<string | null>(null)
	const [_footerUiState, setFooterUiState] = useAtom(lessonFooterUiAtomFamily(resetKey))
	const footerUiState = _footerUiState
	const studioUserId = userId ?? studentProgress.profile?.userId

	const derived = deriveConceptReaderContext({
		pack,
		mistakeQueue: studentProgress.mistakeQueue,
		selectedTypeIndex,
		selectedMethodIndex,
		selectedDifficultyFilter,
		checkedExercises,
		resetKey,
		locale
	})

	const { recordTopicAttempt, handlers } = createConceptReaderHandlers({
		resetKey,
		pack,
		derived,
		registry,
		exerciseAnswers,
		setSelectedTypeIndex,
		setSelectedMethodIndex,
		setSelectedDifficultyFilter,
		setMethodRecognitionState,
		setTrapAttemptState,
		setWhatIfTwistSelections,
		setFocusSection,
		setRepairTransferSelections,
		setOpenCheckpointExerciseIds,
		setCheckpointSelections,
		setExerciseAnswers,
		setExerciseShortInputs,
		setCheckedExercises,
		setRevealedMethodExerciseIds,
		setActiveExerciseMethodIdx,
		setFooterUiState
	})

	const handleSubmitContribution = () => {
		const trimmedType = draftProblemTypeTitle.trim()
		const trimmedMethod = draftMethodLabel.trim()
		const trimmedSteps = draftSolutionSteps.trim()
		if (trimmedType.length > 0 && trimmedMethod.length > 0 && trimmedSteps.length > 0) {
			onContributeLessonMethod?.({
				conceptId: pack.conceptId,
				problemTypeTitle: trimmedType,
				methodLabel: trimmedMethod,
				whenToUse: draftWhenToUse.trim(),
				solutionStepsMarkdown: trimmedSteps
			})
			setSubmittedContributionLabel(`${trimmedType} (${trimmedMethod})`)
			setDraftProblemTypeTitle("")
			setDraftMethodLabel("")
			setDraftWhenToUse("")
			setDraftSolutionSteps("")
			setIsContributeModalOpen(false)
		}
	}

	const backwardStepperElement = (
		<BackwardStepperDrill
			resetKey={derived.activeResetKey}
			tree={derived.activeTree}
			forwardExecution={derived.activeForwardExecution}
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
					? (stepSummary) =>
							onAskAiAboutExercise(
								buildBackwardAskAiRequest(pack, derived.activeTree, derived.activeForwardExecution, stepSummary)
							)
					: undefined
			}
		/>
	)

	return (
		<ConceptReaderSections
			resetKey={resetKey}
			pack={pack}
			studioUserId={studioUserId}
			relatedExams={relatedExams}
			locale={locale}
			messages={t}
			registry={registry}
			derived={derived}
			visibility={getFocusSectionVisibility(focusSection)}
			focusSection={focusSection}
			selectedTypeIndex={selectedTypeIndex}
			selectedMethodIndex={selectedMethodIndex}
			selectedDifficultyFilter={selectedDifficultyFilter}
			defaultOpenCheckpoints={defaultOpenCheckpoints}
			defaultRevealedSolutions={defaultRevealedSolutions}
			defaultStudioTab={defaultStudioTab}
			methodRecognitionState={methodRecognitionState}
			trapAttemptState={trapAttemptState}
			repairTransferSelections={repairTransferSelections}
			openCheckpointExerciseIds={openCheckpointExerciseIds}
			revealedMethodExerciseIds={revealedMethodExerciseIds}
			checkedExercises={checkedExercises}
			exerciseAnswers={exerciseAnswers}
			exerciseShortInputs={exerciseShortInputs}
			activeExerciseMethodIdx={activeExerciseMethodIdx}
			checkpointSelections={checkpointSelections}
			whatIfTwistSelections={whatIfTwistSelections}
			contribution={{
				isOpen: isContributeModalOpen,
				setOpen: setIsContributeModalOpen,
				draftType: draftProblemTypeTitle,
				setDraftType: setDraftProblemTypeTitle,
				draftMethod: draftMethodLabel,
				setDraftMethod: setDraftMethodLabel,
				draftWhen: draftWhenToUse,
				setDraftWhen: setDraftWhenToUse,
				draftSteps: draftSolutionSteps,
				setDraftSteps: setDraftSolutionSteps,
				submittedLabel: submittedContributionLabel,
				onSubmit: handleSubmitContribution,
				onOpenPreset: (prefix) => {
					setDraftProblemTypeTitle(derived.activeProblemType?.title ?? pack.title)
					setDraftMethodLabel(prefix)
					setIsContributeModalOpen(true)
				}
			}}
			lessonHelpfulCount={lessonHelpfulCount}
			footerUiState={footerUiState}
			backwardStepperElement={backwardStepperElement}
			handlers={handlers}
			onOpenApplications={onOpenApplications}
			onOpenExamForQuestion={onOpenExamForQuestion}
			onOpenCommunityForConcept={onOpenCommunityForConcept}
			onAskAiAboutExercise={onAskAiAboutExercise}
		/>
	)
}


export function ConceptReader(props: ConceptReaderProps) {
	return <ConceptReaderBody key={props.resetKey} {...props} />
}
