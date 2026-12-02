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
	const { locale, t } = useI18n()
	const registry = useAhademyAtomRegistry()
	const allCustomFlashcards = useStudioCustomFlashcards()
	const allQuizAttempts = useStudioQuizAttempts()
	const studioSessionGeneration = useAtomValue(studioSessionGenerationAtom)
	const quizImportInputRef = useRef<HTMLInputElement | null>(null)
	const quizImportAbortRef = useRef<AbortController | null>(null)
	const nextCustomFlashcardSeqRef = useRef(0)
	const nextQuizAttemptSeqRef = useRef(0)
	const attachQuizImportInput = useCallback((node: HTMLInputElement | null) => {
		quizImportInputRef.current = node
		if (node === null) {
			quizImportAbortRef.current?.abort()
			quizImportAbortRef.current = null
		}
	}, [])
	const isCanvas = surface === "canvas"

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

	const conceptQuizAttempts = useMemo(
		() =>
			allQuizAttempts
				.filter((attempt) => attempt.conceptId === pack.conceptId)
				.slice(0, 5),
		[allQuizAttempts, pack.conceptId]
	)

	const effectiveQuizDeck = importedQuizDeck ?? studyStudio.quiz
	const fallbackMindMapRoot = studyStudio.mindMap
	const mindMapMachineAtom = useMemo(() => {
		void studioSessionGeneration
		return getConceptMindMapMachineAtom(pack.conceptId, fallbackMindMapRoot)
	}, [pack.conceptId, fallbackMindMapRoot, studioSessionGeneration])
	const whiteboardMachineAtom = useMemo(() => {
		void studioSessionGeneration
		return getConceptWhiteboardMachineAtom(pack.conceptId)
	}, [pack.conceptId, studioSessionGeneration])

	switch (activeStudioTab) {
		case "flashcards":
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

						{customCardFront.trim().length > 0 ||
						customCardBack.trim().length > 0 ? (
							<div
								data-slot="studio-custom-flashcard-preview"
								className="grid gap-2 rounded border border-border/80 bg-background p-2.5 text-xs sm:grid-cols-2"
							>
								<div className="space-y-0.5">
									<p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
										{t.editor.flashcardPreviewHeading} · {t.editor.flashcardFrontLabel}
									</p>
									<StemMarkdownRenderer markdown={customCardFront} />
								</div>
								<div className="space-y-0.5 border-t border-border/60 pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
									<p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
										{t.editor.flashcardBackLabel}
									</p>
									<StemMarkdownRenderer markdown={customCardBack} />
								</div>
							</div>
						) : null}

						<div className="flex flex-wrap items-center justify-between gap-2">
							<div className="flex flex-wrap items-center gap-1.5">
								{(
									[
										["concept", t.studio.categoryIntuition],
										["formula", t.studio.categoryFormula],
										["trap", t.studio.categoryTrap],
										["method", t.studio.categoryPractice]
									] as const
								).map(([cat, label]) => (
									<Button
										key={cat}
										type="button"
										size="xs"
										variant={
											customCardCategory === cat ? "default" : "secondary"
										}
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
								disabled={
									customCardFront.trim().length === 0 ||
									customCardBack.trim().length === 0
								}
								onClick={() => {
									const front = customCardFront.trim()
									const back = customCardBack.trim()
									if (front.length === 0 || back.length === 0) {
										return
									}
									const createdAtEpochMs = Date.now()
									nextCustomFlashcardSeqRef.current += 1
									const seq = nextCustomFlashcardSeqRef.current
									const slug = front.slice(0, 12).replace(/[^a-zA-Z0-9_-]/g, "")
									const card = StudioCustomFlashcard.make({
										cardId: `custom-${pack.conceptId}-${createdAtEpochMs}-${seq}${slug.length > 0 ? `-${slug}` : ""}`,
										userId,
										conceptId: pack.conceptId,
										category: customCardCategory,
										frontMarkdown: front,
										backMarkdown: back,
										createdAtEpochMs
									})
									upsertStudioCustomFlashcardInAtoms(registry, card)
									onClearCustomCardDraft()
								}}
							>
								{t.studio.addFlashcardBtn}
							</Button>
						</div>

						{conceptCustomFlashcards.length > 0 ? (
							<div
								data-slot="studio-custom-flashcards-list"
								className="space-y-1.5 border-t border-border/70 pt-2.5"
							>
								<p className="text-[11px] font-semibold text-muted-foreground">
									{t.studio.customCardsListLabel} (
									{conceptCustomFlashcards.length})
								</p>
								<div className="space-y-1.5">
									{conceptCustomFlashcards.map((card) => (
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
												onClick={() => {
													deleteStudioCustomFlashcardInAtoms(
														registry,
														userId,
														card.cardId
													)
												}}
											>
												{t.studio.deleteCardBtn}
											</Button>
										</div>
									))}
								</div>
							</div>
						) : null}
					</div>
				</div>
			)
		case "quiz":
			return (
				<div
					className={
						isCanvas
							? "mx-auto flex w-full max-w-2xl flex-col gap-4"
							: "space-y-4"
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
								onChange={(e) => {
									const file = e.target.files?.[0]
									e.target.value = ""
									if (file === undefined) {
										return
									}
									quizImportAbortRef.current?.abort()
									const controller = new AbortController()
									quizImportAbortRef.current = controller
									runAbortableImportEffect(
										readFileTextEffect(file),
										controller.signal,
										{
											onSuccess: (rawJson) => {
												const decoded = decodeQuizImportPayload(rawJson)
												if (decoded.ok) {
													onSetImportedQuizJson(
														encodeQuizExportPayload(decoded.deck)
													)
												}
											},
											onFailure: () => undefined,
											onDefect: () => undefined
										}
									)
								}}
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
		case "mindmap": {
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

			const mindMapViewerProps = {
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
					if (decoded.ok) {
						registry.set(
							mindMapMachineAtom.send,
							MindMapViewerEvents.ReplaceRootNode({
								rootNode: decoded.root
							})
						)
						if (
							registry.get(studioSessionGenerationAtom) ===
							studioSessionGeneration
						) {
							saveStoredMindMapForConcept(
								pack.conceptId,
								decoded.root,
								pack.title
							)
						}
					}
				},
				onRootChange: (nextRoot: MindMapNode) => {
					if (
						registry.get(studioSessionGenerationAtom) !==
						studioSessionGeneration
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
				const compactBranchForm = (
					<div
						data-slot="studio-add-mindmap-branch-form"
						className="space-y-2"
					>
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
								onClick={handleResetMindMap}
							>
								{t.studio.mindmapResetDefaultBtn}
							</Button>
						</div>
						<InputGroup>
							<InputGroup.Input
								data-slot="studio-mindmap-branch-label-input"
								value={customBranchLabel}
								onChange={(e) => onUpdateCustomBranchLabel(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter") {
										e.preventDefault()
										handleAddMindMapBranch()
									}
								}}
								placeholder={t.studio.mindmapBranchPlaceholder}
								className="h-8 py-1.5 text-xs"
							/>
							<InputGroup.Button
								type="button"
								data-slot="studio-add-mindmap-branch-btn"
								disabled={customBranchLabel.trim().length === 0}
								onClick={handleAddMindMapBranch}
								className="bg-secondary text-secondary-foreground hover:not-disabled:bg-accent"
							>
								{t.studio.mindmapAddBranchBtn}
							</InputGroup.Button>
						</InputGroup>
					</div>
				)

				return (
					<MindMapTreeViewer
						{...mindMapViewerProps}
						canvasHeaderSlot={mindMapCanvasHeaderSlot}
						inspectorFooter={compactBranchForm}
					/>
				)
			}

			return (
				<div className="space-y-4">
					<MindMapTreeViewer {...mindMapViewerProps} />

					<div
						data-slot="studio-add-mindmap-branch-form"
						className="flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-muted/20 p-3"
					>
						<div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
							<span className="text-xs font-semibold text-foreground">
								{t.studio.mindmapAddBranchTitle}
							</span>
							<InputGroup className="max-w-sm">
								<InputGroup.Input
									data-slot="studio-mindmap-branch-label-input"
									value={customBranchLabel}
									onChange={(e) => onUpdateCustomBranchLabel(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === "Enter") {
											e.preventDefault()
											handleAddMindMapBranch()
										}
									}}
									placeholder={t.studio.mindmapBranchPlaceholder}
									className="h-8 py-1.5 text-xs"
								/>
								<InputGroup.Button
									type="button"
									data-slot="studio-add-mindmap-branch-btn"
									disabled={customBranchLabel.trim().length === 0}
									onClick={handleAddMindMapBranch}
									className="bg-primary/15 text-foreground hover:not-disabled:bg-primary/25"
								>
									{t.studio.mindmapAddBranchBtn}
								</InputGroup.Button>
							</InputGroup>
						</div>

						<Button
							type="button"
							variant="ghost"
							size="xs"
							data-slot="mindmap-reset-default-btn"
							onClick={handleResetMindMap}
						>
							{t.studio.mindmapResetDefaultBtn}
						</Button>
					</div>
				</div>
			)
		}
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
