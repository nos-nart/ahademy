import {
	type ConceptPack,
	decodeMindMapImportPayload,
	decodeQuizImportPayload,
	encodeMindMapExportPayload,
	encodeQuizExportPayload,
	type FlashcardCategory,
	mergeFlashcardDeckWithCustomCards,
	type MindMapNode,
	MindMapViewerEvents,
	MultipleChoiceQuestion,
	type QuestionAiCoachingRequest,
	QuestionId,
	type RapidQuizDeck,
	type RapidQuizItem,
	StudioCustomFlashcard,
	StudioQuizAttemptRecord,
	type StudyStudioBundle,
	type StudyStudioSurface,
	type UserId
} from "@ahademy/domain"
import {
	Badge,
	Button,
	FlashcardDeckViewer,
	InputGroup,
	MindMapTreeViewer,
	RapidQuizViewer,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useAtomValue } from "@effect/atom-react"
import { AsyncResult } from "effect/reactivity"
import { type ReactNode, useCallback, useMemo, useRef } from "react"
import { useI18n } from "../../../i18n"
import { useAhademyAtomRegistry } from "../../../shared/atom-registry"
import {
	readFileTextEffect,
	runAbortableImportEffect
} from "../../../shared/file-import"
import { LazyStemMarkdownEditor } from "../../../shared/LazyStemMarkdownEditor"
import {
	clearStoredMindMapForConcept,
	deleteStudioCustomFlashcardInAtoms,
	recordFlashcardReviewInAtoms,
	recordLearningAttemptInAtoms,
	recordStudioQuizAttemptInAtoms,
	saveStoredMindMapForConcept,
	saveStoredWhiteboardForConcept,
	upsertStudioCustomFlashcardInAtoms,
	useStudioCustomFlashcards,
	useStudioQuizAttempts
} from "../../progress/atoms"
import { StemWhiteboard } from "./StemWhiteboard"
import {
	applyConceptMindMapOps,
	getConceptMindMapMachineAtom,
	getConceptWhiteboardMachineAtom,
	readConceptMindMapRoot,
	studioSessionGenerationAtom
} from "./studio-machines"
import type { StudyStudioTab } from "./studio-tool-catalog"

function downloadTextFile(
	filename: string,
	content: string,
	mimeType: string
): void {
	if (typeof window === "undefined" || typeof document === "undefined") {
		return
	}
	const blob = new Blob([content], { type: mimeType })
	const url = URL.createObjectURL(blob)
	const link = document.createElement("a")
	link.href = url
	link.download = filename
	document.body.appendChild(link)
	link.click()
	document.body.removeChild(link)
	URL.revokeObjectURL(url)
}

function buildQuizAiCoachingRequest(
	pack: ConceptPack,
	item: RapidQuizItem
): QuestionAiCoachingRequest {
	return {
		question:
			item.sourceQuestion ??
			MultipleChoiceQuestion.make({
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.make(item.id),
				promptMarkdown: item.promptMarkdown,
				options: [
					item.options[0] ?? "A",
					item.options[1] ?? "B",
					item.options[2] ?? "C",
					item.options[3] ?? "D"
				],
				correctOptionIndex: item.correctIndex,
				explanationMarkdown: item.explanationMarkdown,
				conceptId: pack.conceptId
			}),
		referenceSolutionMarkdown: item.explanationMarkdown,
		coachingStyle: "step_by_step_hint"
	}
}

function buildMindMapAiCoachingRequest(
	pack: ConceptPack,
	node: MindMapNode,
	breadcrumb: string
): QuestionAiCoachingRequest {
	const nodeDetail =
		node.detailMarkdown ?? pack.realWorldHook.explanationMarkdown
	return {
		question: MultipleChoiceQuestion.make({
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.make(`mindmap-${pack.conceptId}-${node.id}`),
			promptMarkdown: `${breadcrumb}: ${nodeDetail}`,
			options: [
				pack.forwardExecution.finalAnswerText,
				pack.realWorldHook.phenomenonQuestion,
				pack.analogyBlock.title,
				pack.title
			],
			correctOptionIndex: 0,
			explanationMarkdown: nodeDetail,
			conceptId: pack.conceptId
		}),
		referenceSolutionMarkdown: nodeDetail,
		coachingStyle: "step_by_step_hint"
	}
}

export interface StudyStudioStageProps {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly surface: StudyStudioSurface
	readonly userId: UserId
	readonly activeStudioTab: StudyStudioTab
	readonly studyStudio: StudyStudioBundle
	readonly customCardFront: string
	readonly customCardBack: string
	readonly customCardCategory: FlashcardCategory
	readonly customBranchLabel: string
	readonly importedQuizDeck: RapidQuizDeck | null
	readonly onUpdateCustomCardFront: (value: string) => void
	readonly onUpdateCustomCardBack: (value: string) => void
	readonly onUpdateCustomCardCategory: (category: FlashcardCategory) => void
	readonly onClearCustomCardDraft: () => void
	readonly onUpdateCustomBranchLabel: (value: string) => void
	readonly onSetImportedQuizJson: (json: string | null) => void
	readonly mindMapCanvasHeaderSlot?: ReactNode | undefined
	readonly onAskAiAboutExercise?:
		| ((request: QuestionAiCoachingRequest) => void)
		| undefined
}

function buildCustomFlashcardRecord({
	conceptId,
	userId,
	category,
	front,
	back,
	seq
}: {
	readonly conceptId: ConceptPack["conceptId"]
	readonly userId: UserId
	readonly category: FlashcardCategory
	readonly front: string
	readonly back: string
	readonly seq: number
}): StudioCustomFlashcard {
	const createdAtEpochMs = Date.now()
	const slug = front.slice(0, 12).replace(/[^a-zA-Z0-9_-]/g, "")
	return StudioCustomFlashcard.make({
		cardId: `custom-${conceptId}-${createdAtEpochMs}-${seq}${slug.length > 0 ? `-${slug}` : ""}`,
		userId,
		conceptId,
		category,
		frontMarkdown: front,
		backMarkdown: back,
		createdAtEpochMs
	})
}

function CustomFlashcardPreview({
	front,
	back
}: {
	readonly front: string
	readonly back: string
}) {
	const { t } = useI18n()
	if (front.trim().length === 0 && back.trim().length === 0) {
		return null
	}
	return (
		<div
			data-slot="studio-custom-flashcard-preview"
			className="grid gap-2 rounded border border-border/80 bg-background p-2.5 text-xs sm:grid-cols-2"
		>
			<div className="space-y-0.5">
				<p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
					{t.editor.flashcardPreviewHeading} · {t.editor.flashcardFrontLabel}
				</p>
				<StemMarkdownRenderer markdown={front} />
			</div>
			<div className="space-y-0.5 border-t border-border/60 pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
				<p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
					{t.editor.flashcardBackLabel}
				</p>
				<StemMarkdownRenderer markdown={back} />
			</div>
		</div>
	)
}

function CustomFlashcardsList({
	cards,
	onDeleteCard
}: {
	readonly cards: ReadonlyArray<StudioCustomFlashcard>
	readonly onDeleteCard: (cardId: StudioCustomFlashcard["cardId"]) => void
}) {
	const { t } = useI18n()
	if (cards.length === 0) {
		return null
	}
	return (
		<div
			data-slot="studio-custom-flashcards-list"
			className="space-y-1.5 border-t border-border/70 pt-2.5"
		>
			<p className="text-[11px] font-semibold text-muted-foreground">
				{t.studio.customCardsListLabel} ({cards.length})
			</p>
			<div className="space-y-1.5">
				{cards.map((card) => (
					<div
						key={card.cardId}
						className="flex items-center justify-between gap-2 rounded border border-border bg-background px-2.5 py-1.5 text-xs"
					>
						<div className="min-w-0 flex-1 space-y-0.5">
							<div className="font-semibold text-foreground">
								<StemMarkdownRenderer markdown={card.frontMarkdown} />
							</div>
							<div className="text-muted-foreground">
								<StemMarkdownRenderer markdown={card.backMarkdown} />
							</div>
						</div>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							data-slot={`studio-delete-custom-flashcard-${card.cardId}`}
							onClick={() => onDeleteCard(card.cardId)}
						>
							{t.studio.deleteCardBtn}
						</Button>
					</div>
				))}
			</div>
		</div>
	)
}

function CustomFlashcardForm({
	pack,
	userId,
	isCanvas,
	customCardFront,
	customCardBack,
	customCardCategory,
	conceptCustomFlashcards,
	onUpdateCustomCardFront,
	onUpdateCustomCardBack,
	onUpdateCustomCardCategory,
	onClearCustomCardDraft
}: {
	readonly pack: ConceptPack
	readonly userId: UserId
	readonly isCanvas: boolean
	readonly customCardFront: string
	readonly customCardBack: string
	readonly customCardCategory: FlashcardCategory
	readonly conceptCustomFlashcards: ReadonlyArray<StudioCustomFlashcard>
	readonly onUpdateCustomCardFront: (value: string) => void
	readonly onUpdateCustomCardBack: (value: string) => void
	readonly onUpdateCustomCardCategory: (category: FlashcardCategory) => void
	readonly onClearCustomCardDraft: () => void
}) {
	const { locale, t } = useI18n()
	const registry = useAhademyAtomRegistry()
	const nextCustomFlashcardSeqRef = useRef(0)
	const categoryOptions: ReadonlyArray<
		readonly [FlashcardCategory, string]
	> = [
		["concept", t.studio.categoryIntuition],
		["formula", t.studio.categoryFormula],
		["trap", t.studio.categoryTrap],
		["method", t.studio.categoryPractice]
	]
	const canSubmit =
		customCardFront.trim().length > 0 && customCardBack.trim().length > 0

	const handleSubmitCustomCard = () => {
		const front = customCardFront.trim()
		const back = customCardBack.trim()
		if (front.length === 0 || back.length === 0) {
			return
		}
		nextCustomFlashcardSeqRef.current += 1
		const card = buildCustomFlashcardRecord({
			conceptId: pack.conceptId,
			userId,
			category: customCardCategory,
			front,
			back,
			seq: nextCustomFlashcardSeqRef.current
		})
		upsertStudioCustomFlashcardInAtoms(registry, card)
		onClearCustomCardDraft()
	}

	return (
		<div
			data-slot="studio-custom-flashcard-form"
			className={
				isCanvas
					? "space-y-3 rounded border-2 border-border bg-background p-4 elevate elevate-muted"
					: "space-y-3 rounded border border-border bg-muted/20 p-3.5"
			}
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div>
					<p className="text-xs font-bold text-foreground">
						{t.studio.customFlashcardTitle}
					</p>
					<p className="text-[11px] text-muted-foreground">
						{t.studio.customFlashcardSubtitle}
					</p>
				</div>
				<Badge variant="outline">{t.studio.storageDb}</Badge>
			</div>

			<div className="grid gap-2.5 sm:grid-cols-2">
				<div className="space-y-1">
					<p className="text-[11px] font-semibold text-muted-foreground">
						{t.editor.flashcardFrontLabel}
					</p>
					<LazyStemMarkdownEditor
						docId={`studio-flashcard-front-${pack.conceptId}`}
						dataSlot="studio-custom-flashcard-front"
						variant="inline"
						locale={locale}
						value={customCardFront}
						onChange={onUpdateCustomCardFront}
						placeholder={t.studio.customFrontPlaceholder}
						ariaLabel={t.editor.flashcardFrontLabel}
					/>
				</div>
				<div className="space-y-1">
					<p className="text-[11px] font-semibold text-muted-foreground">
						{t.editor.flashcardBackLabel}
					</p>
					<LazyStemMarkdownEditor
						docId={`studio-flashcard-back-${pack.conceptId}`}
						dataSlot="studio-custom-flashcard-back"
						variant="inline"
						locale={locale}
						value={customCardBack}
						onChange={onUpdateCustomCardBack}
						placeholder={t.studio.customBackPlaceholder}
						ariaLabel={t.editor.flashcardBackLabel}
					/>
				</div>
			</div>

			<CustomFlashcardPreview front={customCardFront} back={customCardBack} />

			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-1.5">
					{categoryOptions.map(([cat, label]) => (
						<Button
							key={cat}
							type="button"
							size="xs"
							variant={customCardCategory === cat ? "default" : "secondary"}
							onClick={() => onUpdateCustomCardCategory(cat)}
						>
							{label}
						</Button>
					))}
				</div>

				<Button
					type="button"
					size="xs"
					data-slot="studio-add-flashcard-btn"
					disabled={!canSubmit}
					onClick={handleSubmitCustomCard}
				>
					{t.studio.addFlashcardBtn}
				</Button>
			</div>

			<CustomFlashcardsList
				cards={conceptCustomFlashcards}
				onDeleteCard={(cardId) =>
					deleteStudioCustomFlashcardInAtoms(registry, userId, cardId)
				}
			/>
		</div>
	)
}

function FlashcardsStagePanel({
	resetKey,
	pack,
	surface,
	userId,
	studyStudio,
	customCardFront,
	customCardBack,
	customCardCategory,
	onUpdateCustomCardFront,
	onUpdateCustomCardBack,
	onUpdateCustomCardCategory,
	onClearCustomCardDraft
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly surface: StudyStudioSurface
	readonly userId: UserId
	readonly studyStudio: StudyStudioBundle
	readonly customCardFront: string
	readonly customCardBack: string
	readonly customCardCategory: FlashcardCategory
	readonly onUpdateCustomCardFront: (value: string) => void
	readonly onUpdateCustomCardBack: (value: string) => void
	readonly onUpdateCustomCardCategory: (category: FlashcardCategory) => void
	readonly onClearCustomCardDraft: () => void
}) {
	const { locale } = useI18n()
	const registry = useAhademyAtomRegistry()
	const allCustomFlashcards = useStudioCustomFlashcards()
	const conceptCustomFlashcards = useMemo(
		() =>
			allCustomFlashcards.filter((card) => card.conceptId === pack.conceptId),
		[allCustomFlashcards, pack.conceptId]
	)
	const mergedFlashcardDeck = useMemo(
		() =>
			mergeFlashcardDeckWithCustomCards(
				studyStudio.flashcards,
				conceptCustomFlashcards
			),
		[studyStudio.flashcards, conceptCustomFlashcards]
	)
	const isCanvas = surface === "canvas"

	return (
		<div
			className={
				isCanvas
					? "mx-auto flex w-full max-w-2xl flex-col gap-5"
					: "space-y-4"
			}
		>
			<FlashcardDeckViewer
				resetKey={`${resetKey}:${pack.conceptId}:flashcards:${mergedFlashcardDeck.cards.length}`}
				deck={mergedFlashcardDeck}
				locale={locale}
				surface={surface}
				onReviewCard={({ card, knewIt }) => {
					recordFlashcardReviewInAtoms(registry, {
						cardId: card.id,
						conceptId: pack.conceptId,
						conceptTitle: pack.title,
						subject: pack.subject,
						knewIt
					})
				}}
			/>

			<CustomFlashcardForm
				pack={pack}
				userId={userId}
				isCanvas={isCanvas}
				customCardFront={customCardFront}
				customCardBack={customCardBack}
				customCardCategory={customCardCategory}
				conceptCustomFlashcards={conceptCustomFlashcards}
				onUpdateCustomCardFront={onUpdateCustomCardFront}
				onUpdateCustomCardBack={onUpdateCustomCardBack}
				onUpdateCustomCardCategory={onUpdateCustomCardCategory}
				onClearCustomCardDraft={onClearCustomCardDraft}
			/>
		</div>
	)
}

function QuizStagePanel({
	resetKey,
	pack,
	surface,
	userId,
	studyStudio,
	importedQuizDeck,
	onSetImportedQuizJson,
	onAskAiAboutExercise
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly surface: StudyStudioSurface
	readonly userId: UserId
	readonly studyStudio: StudyStudioBundle
	readonly importedQuizDeck: RapidQuizDeck | null
	readonly onSetImportedQuizJson: (json: string | null) => void
	readonly onAskAiAboutExercise?:
		| ((request: QuestionAiCoachingRequest) => void)
		| undefined
}) {
	const { locale, t } = useI18n()
	const registry = useAhademyAtomRegistry()
	const allQuizAttempts = useStudioQuizAttempts()
	const quizImportInputRef = useRef<HTMLInputElement | null>(null)
	const quizImportAbortRef = useRef<AbortController | null>(null)
	const nextQuizAttemptSeqRef = useRef(0)

	const attachQuizImportInput = useCallback((node: HTMLInputElement | null) => {
		quizImportInputRef.current = node
		if (node === null) {
			quizImportAbortRef.current?.abort()
			quizImportAbortRef.current = null
		}
	}, [])

	const conceptQuizAttempts = useMemo(
		() =>
			allQuizAttempts
				.filter((attempt) => attempt.conceptId === pack.conceptId)
				.slice(0, 5),
		[allQuizAttempts, pack.conceptId]
	)

	const effectiveQuizDeck = importedQuizDeck ?? studyStudio.quiz
	const isCanvas = surface === "canvas"

	const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		e.target.value = ""
		if (file === undefined) {
			return
		}
		quizImportAbortRef.current?.abort()
		const controller = new AbortController()
		quizImportAbortRef.current = controller
		runAbortableImportEffect(readFileTextEffect(file), controller.signal, {
			onSuccess: (rawJson) => {
				const decoded = decodeQuizImportPayload(rawJson)
				if (decoded.ok) {
					onSetImportedQuizJson(encodeQuizExportPayload(decoded.deck))
				}
			},
			onFailure: () => undefined,
			onDefect: () => undefined
		})
	}

	return (
		<div
			className={
				isCanvas ? "mx-auto flex w-full max-w-2xl flex-col gap-4" : "space-y-4"
			}
		>
			<div
				data-slot="studio-quiz-toolbar"
				className={
					isCanvas
						? "flex flex-wrap items-center justify-between gap-2 rounded border-2 border-border bg-background px-4 py-2.5 elevate elevate-muted"
						: "flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-muted/20 px-3 py-2"
				}
			>
				<div
					data-slot="studio-quiz-attempts-history"
					className="flex flex-wrap items-center gap-1.5 text-xs"
				>
					<span className="font-semibold text-muted-foreground">
						{t.studio.quizAttemptsTitle}
					</span>
					{conceptQuizAttempts.length === 0 ? (
						<Badge variant="outline">0</Badge>
					) : (
						conceptQuizAttempts.map((attempt) => (
							<Badge key={attempt.attemptId} variant="secondary">
								{attempt.score}/{attempt.totalQuestions}
							</Badge>
						))
					)}
				</div>

				<div className="flex flex-wrap items-center gap-1.5">
					<Button
						type="button"
						variant="secondary"
						size="xs"
						data-slot="quiz-export-json-btn"
						onClick={() => {
							downloadTextFile(
								`ahademy-quiz-${pack.conceptId}.json`,
								encodeQuizExportPayload(effectiveQuizDeck),
								"application/json;charset=utf-8"
							)
						}}
					>
						{t.studio.quizExportBtn}
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						data-slot="quiz-import-json-btn"
						onClick={() => {
							quizImportInputRef.current?.click()
						}}
					>
						{t.studio.quizImportBtn}
					</Button>
					{importedQuizDeck !== null ? (
						<Button
							type="button"
							variant="ghost"
							size="xs"
							data-slot="quiz-reset-imported-btn"
							onClick={() => onSetImportedQuizJson(null)}
						>
							{t.studio.quizResetImportedBtn}
						</Button>
					) : null}
					<input
						key={`${resetKey}:${pack.conceptId}`}
						ref={attachQuizImportInput}
						type="file"
						accept=".json,application/json"
						data-slot="quiz-import-file-input"
						className="hidden"
						onChange={handleImportFileChange}
					/>
				</div>
			</div>

			<RapidQuizViewer
				resetKey={`${resetKey}:${pack.conceptId}:quiz:${effectiveQuizDeck.questions.length}:${effectiveQuizDeck.questions.map((q) => q.id).join(",")}`}
				quiz={effectiveQuizDeck}
				locale={locale}
				surface={surface}
				onAnswerQuestion={({ item, isCorrect }) => {
					recordLearningAttemptInAtoms(registry, {
						conceptId: pack.conceptId,
						conceptTitle: pack.title,
						subject: pack.subject,
						exerciseId: item.id,
						source: "practice_exercise",
						isCorrect,
						promptSummary: item.promptMarkdown
							.replace(/\s+/g, " ")
							.trim()
							.slice(0, 140),
						repairHintMarkdown: item.explanationMarkdown
					})
				}}
				onCompleteQuiz={({ score, total }) => {
					const completedAtEpochMs = Date.now()
					nextQuizAttemptSeqRef.current += 1
					const nextAttemptSeq = nextQuizAttemptSeqRef.current
					recordStudioQuizAttemptInAtoms(
						registry,
						StudioQuizAttemptRecord.make({
							attemptId: `quiz-attempt-${pack.conceptId}-${completedAtEpochMs}-${nextAttemptSeq}-${score}`,
							userId,
							conceptId: pack.conceptId,
							score,
							totalQuestions: total,
							completedAtEpochMs
						})
					)
				}}
				onAskAi={
					onAskAiAboutExercise !== undefined
						? (item) =>
								onAskAiAboutExercise(buildQuizAiCoachingRequest(pack, item))
						: undefined
				}
			/>
		</div>
	)
}

function MindMapBranchInputGroup({
	customBranchLabel,
	placeholder,
	addBranchLabel,
	buttonClassName,
	groupClassName,
	onUpdateCustomBranchLabel,
	onAddBranch
}: {
	readonly customBranchLabel: string
	readonly placeholder: string
	readonly addBranchLabel: string
	readonly buttonClassName: string
	readonly groupClassName?: string | undefined
	readonly onUpdateCustomBranchLabel: (value: string) => void
	readonly onAddBranch: () => void
}) {
	return (
		<InputGroup className={groupClassName}>
			<InputGroup.Input
				data-slot="studio-mindmap-branch-label-input"
				value={customBranchLabel}
				onChange={(e) => onUpdateCustomBranchLabel(e.target.value)}
				onKeyDown={(e) => {
					if (e.key === "Enter") {
						e.preventDefault()
						onAddBranch()
					}
				}}
				placeholder={placeholder}
				className="h-8 py-1.5 text-xs"
			/>
			<InputGroup.Button
				type="button"
				data-slot="studio-add-mindmap-branch-btn"
				disabled={customBranchLabel.trim().length === 0}
				onClick={onAddBranch}
				className={buttonClassName}
			>
				{addBranchLabel}
			</InputGroup.Button>
		</InputGroup>
	)
}

function MindMapBranchForm({
	isCanvas,
	customBranchLabel,
	onUpdateCustomBranchLabel,
	onAddBranch,
	onResetMindMap
}: {
	readonly isCanvas: boolean
	readonly customBranchLabel: string
	readonly onUpdateCustomBranchLabel: (value: string) => void
	readonly onAddBranch: () => void
	readonly onResetMindMap: () => void
}) {
	const { t } = useI18n()
	if (isCanvas) {
		return (
			<div data-slot="studio-add-mindmap-branch-form" className="space-y-2">
				<div className="flex items-center justify-between gap-2">
					<p className="text-[11px] font-medium text-muted-foreground">
						{t.studio.mindmapAddBranchTitle}
					</p>
					<Button
						type="button"
						variant="ghost"
						size="xs"
						className="h-6 px-1.5 text-[11px] font-medium text-muted-foreground hover:not-disabled:text-foreground"
						data-slot="mindmap-reset-default-btn"
						onClick={onResetMindMap}
					>
						{t.studio.mindmapResetDefaultBtn}
					</Button>
				</div>
				<MindMapBranchInputGroup
					customBranchLabel={customBranchLabel}
					placeholder={t.studio.mindmapBranchPlaceholder}
					addBranchLabel={t.studio.mindmapAddBranchBtn}
					buttonClassName="bg-secondary text-secondary-foreground hover:not-disabled:bg-accent"
					onUpdateCustomBranchLabel={onUpdateCustomBranchLabel}
					onAddBranch={onAddBranch}
				/>
			</div>
		)
	}

	return (
		<div
			data-slot="studio-add-mindmap-branch-form"
			className="flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-muted/20 p-3"
		>
			<div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
				<span className="text-xs font-semibold text-foreground">
					{t.studio.mindmapAddBranchTitle}
				</span>
				<MindMapBranchInputGroup
					customBranchLabel={customBranchLabel}
					placeholder={t.studio.mindmapBranchPlaceholder}
					addBranchLabel={t.studio.mindmapAddBranchBtn}
					buttonClassName="bg-primary/15 text-foreground hover:not-disabled:bg-primary/25"
					groupClassName="max-w-sm"
					onUpdateCustomBranchLabel={onUpdateCustomBranchLabel}
					onAddBranch={onAddBranch}
				/>
			</div>

			<Button
				type="button"
				variant="ghost"
				size="xs"
				data-slot="mindmap-reset-default-btn"
				onClick={onResetMindMap}
			>
				{t.studio.mindmapResetDefaultBtn}
			</Button>
		</div>
	)
}

function MindMapStagePanel({
	resetKey,
	pack,
	surface,
	studyStudio,
	studioSessionGeneration,
	customBranchLabel,
	mindMapCanvasHeaderSlot,
	onUpdateCustomBranchLabel,
	onAskAiAboutExercise
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly surface: StudyStudioSurface
	readonly studyStudio: StudyStudioBundle
	readonly studioSessionGeneration: number
	readonly customBranchLabel: string
	readonly mindMapCanvasHeaderSlot?: ReactNode | undefined
	readonly onUpdateCustomBranchLabel: (value: string) => void
	readonly onAskAiAboutExercise?:
		| ((request: QuestionAiCoachingRequest) => void)
		| undefined
}) {
	const { locale } = useI18n()
	const registry = useAhademyAtomRegistry()
	const fallbackMindMapRoot = studyStudio.mindMap
	const mindMapMachineAtom = useMemo(() => {
		void studioSessionGeneration
		return getConceptMindMapMachineAtom(pack.conceptId, fallbackMindMapRoot)
	}, [pack.conceptId, fallbackMindMapRoot, studioSessionGeneration])
	const isCanvas = surface === "canvas"

	const handleAddMindMapBranch = () => {
		const trimmed = customBranchLabel.trim()
		if (trimmed.length === 0) {
			return
		}
		const liveRoot = readConceptMindMapRoot(
			registry,
			pack.conceptId,
			fallbackMindMapRoot
		)
		const machineResult = registry.get(mindMapMachineAtom.result)
		const selectedParentId = AsyncResult.isSuccess(machineResult)
			? machineResult.value.value.selectedNodeId
			: liveRoot.id
		applyConceptMindMapOps(
			registry,
			pack.conceptId,
			[
				{
					op: "add_branch",
					parentId: selectedParentId,
					label: trimmed,
					category: "step"
				}
			],
			liveRoot
		)
		onUpdateCustomBranchLabel("")
	}

	const handleResetMindMap = () => {
		clearStoredMindMapForConcept(pack.conceptId)
		registry.set(
			mindMapMachineAtom.send,
			MindMapViewerEvents.ReplaceRootNode({
				rootNode: studyStudio.mindMap
			})
		)
	}

	const viewerProps = {
		resetKey: `${resetKey}:${pack.conceptId}:mindmap`,
		root: fallbackMindMapRoot,
		machineAtom: mindMapMachineAtom,
		locale,
		surface,
		onExportJson: () => {
			const liveRoot = readConceptMindMapRoot(
				registry,
				pack.conceptId,
				fallbackMindMapRoot
			)
			downloadTextFile(
				`ahademy-mindmap-${pack.conceptId}.json`,
				encodeMindMapExportPayload({
					root: liveRoot,
					conceptId: pack.conceptId,
					title: pack.title
				}),
				"application/json;charset=utf-8"
			)
		},
		onImportJsonText: (rawJson: string) => {
			const decoded = decodeMindMapImportPayload(rawJson)
			if (!decoded.ok) {
				return
			}
			registry.set(
				mindMapMachineAtom.send,
				MindMapViewerEvents.ReplaceRootNode({
					rootNode: decoded.root
				})
			)
			if (
				registry.get(studioSessionGenerationAtom) === studioSessionGeneration
			) {
				saveStoredMindMapForConcept(pack.conceptId, decoded.root, pack.title)
			}
		},
		onRootChange: (nextRoot: MindMapNode) => {
			if (
				registry.get(studioSessionGenerationAtom) !== studioSessionGeneration
			) {
				return
			}
			saveStoredMindMapForConcept(pack.conceptId, nextRoot, pack.title)
		},
		...(onAskAiAboutExercise !== undefined
			? {
					onSelectNodeForAi: ({
						node,
						breadcrumb
					}: {
						readonly node: MindMapNode
						readonly breadcrumb: string
					}) =>
						onAskAiAboutExercise(
							buildMindMapAiCoachingRequest(pack, node, breadcrumb)
						)
				}
			: {})
	}

	if (isCanvas) {
		return (
			<MindMapTreeViewer
				{...viewerProps}
				canvasHeaderSlot={mindMapCanvasHeaderSlot}
				inspectorFooter={
					<MindMapBranchForm
						isCanvas={true}
						customBranchLabel={customBranchLabel}
						onUpdateCustomBranchLabel={onUpdateCustomBranchLabel}
						onAddBranch={handleAddMindMapBranch}
						onResetMindMap={handleResetMindMap}
					/>
				}
			/>
		)
	}

	return (
		<div className="space-y-4">
			<MindMapTreeViewer {...viewerProps} />
			<MindMapBranchForm
				isCanvas={false}
				customBranchLabel={customBranchLabel}
				onUpdateCustomBranchLabel={onUpdateCustomBranchLabel}
				onAddBranch={handleAddMindMapBranch}
				onResetMindMap={handleResetMindMap}
			/>
		</div>
	)
}

export function StudyStudioStage({
	resetKey,
	pack,
	surface,
	userId,
	activeStudioTab,
	studyStudio,
	customCardFront,
	customCardBack,
	customCardCategory,
	customBranchLabel,
	importedQuizDeck,
	onUpdateCustomCardFront,
	onUpdateCustomCardBack,
	onUpdateCustomCardCategory,
	onClearCustomCardDraft,
	onUpdateCustomBranchLabel,
	onSetImportedQuizJson,
	mindMapCanvasHeaderSlot,
	onAskAiAboutExercise
}: StudyStudioStageProps) {
	const { locale } = useI18n()
	const registry = useAhademyAtomRegistry()
	const studioSessionGeneration = useAtomValue(studioSessionGenerationAtom)
	const whiteboardMachineAtom = useMemo(() => {
		void studioSessionGeneration
		return getConceptWhiteboardMachineAtom(pack.conceptId)
	}, [pack.conceptId, studioSessionGeneration])

	switch (activeStudioTab) {
		case "flashcards":
			return (
				<FlashcardsStagePanel
					resetKey={resetKey}
					pack={pack}
					surface={surface}
					userId={userId}
					studyStudio={studyStudio}
					customCardFront={customCardFront}
					customCardBack={customCardBack}
					customCardCategory={customCardCategory}
					onUpdateCustomCardFront={onUpdateCustomCardFront}
					onUpdateCustomCardBack={onUpdateCustomCardBack}
					onUpdateCustomCardCategory={onUpdateCustomCardCategory}
					onClearCustomCardDraft={onClearCustomCardDraft}
				/>
			)
		case "quiz":
			return (
				<QuizStagePanel
					resetKey={resetKey}
					pack={pack}
					surface={surface}
					userId={userId}
					studyStudio={studyStudio}
					importedQuizDeck={importedQuizDeck}
					onSetImportedQuizJson={onSetImportedQuizJson}
					onAskAiAboutExercise={onAskAiAboutExercise}
				/>
			)
		case "mindmap":
			return (
				<MindMapStagePanel
					resetKey={resetKey}
					pack={pack}
					surface={surface}
					studyStudio={studyStudio}
					studioSessionGeneration={studioSessionGeneration}
					customBranchLabel={customBranchLabel}
					mindMapCanvasHeaderSlot={mindMapCanvasHeaderSlot}
					onUpdateCustomBranchLabel={onUpdateCustomBranchLabel}
					onAskAiAboutExercise={onAskAiAboutExercise}
				/>
			)
		case "whiteboard":
			return (
				<StemWhiteboard
					resetKey={`${resetKey}:${pack.conceptId}:whiteboard`}
					machineAtom={whiteboardMachineAtom}
					locale={locale}
					surface={surface}
					onSceneChange={(nextScene) => {
						if (
							registry.get(studioSessionGenerationAtom) !==
							studioSessionGeneration
						) {
							return
						}
						saveStoredWhiteboardForConcept(pack.conceptId, nextScene)
					}}
				/>
			)
	}
}
