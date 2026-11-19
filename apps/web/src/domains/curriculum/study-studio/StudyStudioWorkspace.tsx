import {
	type ConceptPack,
	ConceptStudyStudioEvents,
	ConceptStudyStudioMachine,
	decodeMindMapImportPayload,
	decodeQuizImportPayload,
	deriveStudyStudioFromConceptPack,
	type QuestionAiCoachingRequest,
	StudyStudioChromeEvents,
	type StudyStudioChromeInput,
	StudyStudioChromeMachine,
	UserId
} from "@ahademy/domain"
import { Badge, Button, Kbd, Select } from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import {
	ArrowLeft,
	ExternalLink,
	PanelLeftClose,
	PanelLeftOpen,
	Sparkles
} from "lucide-react"
import { useMemo } from "react"
import { useI18n } from "../../../i18n"
import {
	useStudioCustomFlashcards,
	useStudioQuizAttempts
} from "../../progress/atoms"
import { StudyStudioStage } from "./StudyStudioStage"
import { StudyStudioToolGrid } from "./StudyStudioToolGrid"
import {
	isSpatialStudioTool,
	resolveStudioStorageBadgeLabel,
	resolveStudioToolItems,
	type StudyStudioTab
} from "./studio-tool-catalog"

export interface StudyStudioWorkspaceProps {
	readonly pack: ConceptPack
	readonly availableConceptPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly userId?: UserId | undefined
	readonly activeTool?: StudyStudioTab | undefined
	readonly initialTool?: StudyStudioTab | undefined
	readonly initialPanelFolded?: boolean | undefined
	readonly onSelectTool?: ((tool: StudyStudioTab) => void) | undefined
	readonly onSelectConceptId?: ((conceptId: string) => void) | undefined
	readonly onBackToLearn?: (() => void) | undefined
	readonly onOpenTutorDrawer?: (() => void) | undefined
	readonly onOpenTutorPage?: (() => void) | undefined
	readonly onAskAiAboutExercise?:
		| ((request: QuestionAiCoachingRequest) => void)
		| undefined
}

const DEFAULT_STUDIO_USER_ID = UserId.make("student-local")

const CARD_CANVAS_DOT_BACKGROUND_STYLE = {
	backgroundImage:
		"radial-gradient(circle, color-mix(in oklab, var(--color-foreground) 12%, transparent) 1px, transparent 1px)",
	backgroundSize: "20px 20px"
} as const

const StudyStudioChromeContext = createMachineContext(
	({ input }: { readonly input: StudyStudioChromeInput }) =>
		AtomMachine.make(StudyStudioChromeMachine, input)
)

const ConceptDraftContext = createMachineContext(
	({ input }: { readonly input: StudyStudioTab }) =>
		AtomMachine.make(ConceptStudyStudioMachine, input)
)

function StudyStudioWorkspaceBody({
	pack,
	availableConceptPacks,
	userId,
	controlledActiveTool,
	initialTool,
	initialPanelFolded,
	onSelectTool,
	onSelectConceptId,
	onBackToLearn,
	onOpenTutorDrawer,
	onOpenTutorPage,
	onAskAiAboutExercise
}: {
	readonly pack: ConceptPack
	readonly availableConceptPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly userId: UserId
	readonly controlledActiveTool?: StudyStudioTab | undefined
	readonly initialTool: StudyStudioTab
	readonly initialPanelFolded: boolean
	readonly onSelectTool?: ((tool: StudyStudioTab) => void) | undefined
	readonly onSelectConceptId?: ((conceptId: string) => void) | undefined
	readonly onBackToLearn?: (() => void) | undefined
	readonly onOpenTutorDrawer?: (() => void) | undefined
	readonly onOpenTutorPage?: (() => void) | undefined
	readonly onAskAiAboutExercise?:
		| ((request: QuestionAiCoachingRequest) => void)
		| undefined
}) {
	const { locale, t } = useI18n()
	const chromeMachine = StudyStudioChromeContext.useMachine()
	const sendChrome = useAtomSet(chromeMachine.send)
	const chromeResult = useMachineResult(chromeMachine.result)
	const chromeSnapshot = AsyncResult.isSuccess(chromeResult)
		? chromeResult.value.value
		: undefined

	const draftMachine = ConceptDraftContext.useMachine()
	const sendDraft = useAtomSet(draftMachine.send)
	const draftResult = useMachineResult(draftMachine.result)
	const draftSnapshot = AsyncResult.isSuccess(draftResult)
		? draftResult.value.value
		: undefined

	const activeTool =
		controlledActiveTool ?? chromeSnapshot?.activeTool ?? initialTool
	const panelFolded = chromeSnapshot?.panelFolded ?? initialPanelFolded

	const studyStudio = useMemo(
		() => deriveStudyStudioFromConceptPack(pack, locale),
		[pack, locale]
	)

	const decodedCustomMindMapRoot = useMemo(() => {
		const raw = draftSnapshot?.customMindMapJson ?? null
		if (raw === null) {
			return null
		}
		const decoded = decodeMindMapImportPayload(raw)
		return decoded.ok ? decoded.root : null
	}, [draftSnapshot?.customMindMapJson])

	const decodedImportedQuizDeck = useMemo(() => {
		const raw = draftSnapshot?.importedQuizJson ?? null
		if (raw === null) {
			return null
		}
		const decoded = decodeQuizImportPayload(raw)
		return decoded.ok ? decoded.deck : null
	}, [draftSnapshot?.importedQuizJson])

	const allCustomFlashcards = useStudioCustomFlashcards()
	const conceptCustomFlashcardsCount = useMemo(
		() =>
			allCustomFlashcards.filter((card) => card.conceptId === pack.conceptId)
				.length,
		[allCustomFlashcards, pack.conceptId]
	)

	const allQuizAttempts = useStudioQuizAttempts()
	const conceptQuizAttemptsCount = useMemo(
		() =>
			allQuizAttempts.filter((attempt) => attempt.conceptId === pack.conceptId)
				.length,
		[allQuizAttempts, pack.conceptId]
	)

	const toolItems = useMemo(
		() =>
			resolveStudioToolItems(t.studio, {
				flashcardsCount:
					studyStudio.flashcards.cards.length + conceptCustomFlashcardsCount,
				quizCount: (decodedImportedQuizDeck ?? studyStudio.quiz).questions
					.length,
				anatomyPartsCount: studyStudio.anatomy.parts.length
			}),
		[
			t.studio,
			studyStudio.flashcards.cards.length,
			conceptCustomFlashcardsCount,
			decodedImportedQuizDeck,
			studyStudio.quiz,
			studyStudio.anatomy.parts.length
		]
	)

	const storageBadgeLabel = resolveStudioStorageBadgeLabel(activeTool, t.studio)
	const isSpatialTool = isSpatialStudioTool(activeTool)

	const handleSelectTool = (nextTool: StudyStudioTab) => {
		sendChrome(StudyStudioChromeEvents.SelectTool({ tool: nextTool }))
		sendDraft(ConceptStudyStudioEvents.SelectTab({ tab: nextTool }))
		onSelectTool?.(nextTool)
	}

	const handleWorkspaceKeyDown = (
		event: React.KeyboardEvent<HTMLDivElement>
	) => {
		if (event.key !== "[" || event.metaKey || event.ctrlKey || event.altKey) {
			return
		}
		const target = event.target
		if (
			target instanceof HTMLElement &&
			(target.tagName === "INPUT" ||
				target.tagName === "TEXTAREA" ||
				target.tagName === "SELECT" ||
				target.isContentEditable)
		) {
			return
		}
		event.preventDefault()
		sendChrome(StudyStudioChromeEvents.TogglePanelFold())
	}

	const activeStageElement = (
		<StudyStudioStage
			resetKey={`studio-canvas:${pack.conceptId}`}
			pack={pack}
			surface="canvas"
			userId={userId}
			activeStudioTab={activeTool}
			studyStudio={studyStudio}
			customCardFront={draftSnapshot?.customCardFront ?? ""}
			customCardBack={draftSnapshot?.customCardBack ?? ""}
			customCardCategory={draftSnapshot?.customCardCategory ?? "concept"}
			customBranchLabel={draftSnapshot?.customBranchLabel ?? ""}
			customMindMapRoot={decodedCustomMindMapRoot}
			importedQuizDeck={decodedImportedQuizDeck}
			onUpdateCustomCardFront={(value) =>
				sendDraft(ConceptStudyStudioEvents.UpdateCustomCardFront({ value }))
			}
			onUpdateCustomCardBack={(value) =>
				sendDraft(ConceptStudyStudioEvents.UpdateCustomCardBack({ value }))
			}
			onUpdateCustomCardCategory={(category) =>
				sendDraft(
					ConceptStudyStudioEvents.UpdateCustomCardCategory({ category })
				)
			}
			onClearCustomCardDraft={() =>
				sendDraft(ConceptStudyStudioEvents.ClearCustomCardDraft())
			}
			onUpdateCustomBranchLabel={(value) =>
				sendDraft(ConceptStudyStudioEvents.UpdateCustomBranchLabel({ value }))
			}
			onSetCustomMindMapJson={(json) =>
				sendDraft(ConceptStudyStudioEvents.SetCustomMindMapJson({ json }))
			}
			onSetImportedQuizJson={(json) =>
				sendDraft(ConceptStudyStudioEvents.SetImportedQuizJson({ json }))
			}
			onAskAiAboutExercise={onAskAiAboutExercise}
		/>
	)

	return (
		<div
			data-slot="dedicated-studio-screen"
			data-studio-surface="canvas"
			data-panel-state={panelFolded ? "folded" : "expanded"}
			tabIndex={-1}
			onKeyDown={handleWorkspaceKeyDown}
			className={`relative h-full w-full overflow-hidden bg-background text-foreground outline-none ${
				panelFolded
					? "[--studio-safe-left:0px]"
					: "[--studio-safe-left:0px] lg:[--studio-safe-left:19.75rem]"
			}`}
		>
			{isSpatialTool ? (
				<main
					data-slot="studio-active-stage"
					className="absolute inset-0 z-0 h-full w-full overflow-hidden"
				>
					{activeStageElement}
				</main>
			) : (
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 z-0 bg-background"
					style={CARD_CANVAS_DOT_BACKGROUND_STYLE}
				/>
			)}

			<div className="pointer-events-none relative z-20 flex h-full w-full gap-3 p-3">
				{!panelFolded ? (
					<aside
						id="studio-tools-panel"
						aria-label={t.studio.panelTitle}
						data-slot="studio-tools-panel"
						data-state="expanded"
						className="pointer-events-auto flex h-full w-[19rem] max-w-[calc(100vw-1.5rem)] shrink-0 flex-col overflow-hidden rounded-2xl border border-border/90 bg-card/95 shadow-xl backdrop-blur-md"
					>
						<div className="flex shrink-0 items-start justify-between gap-2 border-b border-border/80 px-4 py-3.5">
							<div className="min-w-0 space-y-0.5">
								<div className="flex items-center gap-2">
									<h1 className="text-base font-bold tracking-tight text-foreground">
										{t.studio.panelTitle}
									</h1>
									<Badge variant="outline">
										{t.studio.toolsCountFormat(toolItems.length)}
									</Badge>
								</div>
								<p className="text-xs leading-relaxed text-muted-foreground">
									{t.studio.panelSubtitle}
								</p>
							</div>
							<Button
								type="button"
								variant="ghost"
								size="xs"
								data-slot="studio-panel-fold-trigger"
								aria-label={t.studio.foldPanel}
								aria-controls="studio-tools-panel"
								aria-expanded={true}
								title={`${t.studio.foldPanel} ([)`}
								onClick={() =>
									sendChrome(StudyStudioChromeEvents.TogglePanelFold())
								}
							>
								<PanelLeftClose className="size-4" />
							</Button>
						</div>

						<div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-3.5">
							<StudyStudioToolGrid
								pack={pack}
								items={toolItems}
								activeTool={activeTool}
								storageBadgeLabel={storageBadgeLabel}
								showStorageBadge
								customFlashcardsCount={conceptCustomFlashcardsCount}
								quizAttemptsCount={conceptQuizAttemptsCount}
								onSelectTool={handleSelectTool}
							/>
						</div>

						<div className="flex shrink-0 items-center justify-between gap-2 border-t border-border/80 bg-muted/25 px-3.5 py-2.5">
							{onBackToLearn !== undefined ? (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									data-slot="studio-back-to-learn-btn"
									onClick={onBackToLearn}
								>
									<ArrowLeft className="mr-1.5 size-3.5" />
									{t.studio.backToLearn}
								</Button>
							) : (
								<span />
							)}
							<Kbd size="sm" aria-label={t.studio.foldPanel}>
								[
							</Kbd>
						</div>
					</aside>
				) : null}

				<div className="pointer-events-none flex min-w-0 flex-1 flex-col">
					<div
						data-slot="studio-floating-chrome"
						className="flex shrink-0 flex-wrap items-center justify-between gap-2 md:flex-nowrap"
					>
						{panelFolded ? (
							<div className="pointer-events-auto flex shrink-0 items-center gap-1 rounded-full border border-border/90 bg-card/95 p-1 shadow-md backdrop-blur-md">
								{onBackToLearn !== undefined ? (
									<Button
										type="button"
										variant="ghost"
										size="xs"
										className="rounded-full"
										data-slot="studio-back-to-learn-btn"
										aria-label={t.studio.backToLearn}
										onClick={onBackToLearn}
									>
										<ArrowLeft className="mr-1 size-3.5" />
										<span className="hidden sm:inline">
											{t.studio.backToLearn}
										</span>
									</Button>
								) : null}
								<Button
									type="button"
									variant="secondary"
									size="xs"
									className="rounded-full"
									data-slot="studio-panel-unfold-trigger"
									aria-label={t.studio.unfoldPanel}
									aria-controls="studio-tools-panel"
									aria-expanded={false}
									title={`${t.studio.unfoldPanel} ([)`}
									onClick={() =>
										sendChrome(StudyStudioChromeEvents.TogglePanelFold())
									}
								>
									<PanelLeftOpen className="mr-1.5 size-3.5" />
									{t.studio.panelTitle}
								</Button>
								<Badge
									variant="outline"
									data-slot="studio-storage-mode-badge"
									className="hidden md:inline-flex"
								>
									{storageBadgeLabel}
								</Badge>
							</div>
						) : (
							<div aria-hidden="true" className="hidden xl:block xl:w-28" />
						)}

						<div
							data-slot="studio-source-switcher-island"
							className="pointer-events-auto min-w-0 max-w-[16rem] sm:max-w-[20rem]"
						>
							{availableConceptPacks !== undefined &&
							availableConceptPacks.length > 0 &&
							onSelectConceptId !== undefined ? (
								<Select.Root
									value={pack.conceptId}
									onValueChange={(nextValue) => {
										if (typeof nextValue === "string") {
											onSelectConceptId(nextValue)
										}
									}}
								>
									<Select.Trigger
										data-slot="studio-page-concept-select"
										aria-label={t.studio.sourceSelectAria}
										title={pack.title}
										className="h-9 w-full min-w-0 overflow-hidden rounded-full border border-border/80 bg-card/95 px-3.5 text-xs font-semibold shadow-sm backdrop-blur-md"
									>
										<Select.Value className="min-w-0 flex-1 truncate text-left">
											{pack.title}
										</Select.Value>
										<Select.Icon className="shrink-0" />
									</Select.Trigger>
									<Select.Portal>
										<Select.Positioner>
											<Select.Popup>
												<Select.List>
													{availableConceptPacks.map((candidate) => (
														<Select.Item
															key={candidate.conceptId}
															value={candidate.conceptId}
														>
															{candidate.title}
														</Select.Item>
													))}
												</Select.List>
											</Select.Popup>
										</Select.Positioner>
									</Select.Portal>
								</Select.Root>
							) : (
								<div
									title={pack.title}
									className="flex h-9 min-w-0 items-center overflow-hidden rounded-full border border-border/80 bg-card/95 px-3.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur-md"
								>
									<span className="truncate">{pack.title}</span>
								</div>
							)}
						</div>

						<div
							data-slot="studio-top-right-island"
							className="pointer-events-auto flex shrink-0 items-center gap-1 rounded-full border border-border/80 bg-card/95 p-1 shadow-sm backdrop-blur-md"
						>
							{onOpenTutorDrawer !== undefined ? (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									className="rounded-full"
									data-slot="studio-open-tutor-drawer-btn"
									onClick={onOpenTutorDrawer}
								>
									<Sparkles className="mr-1 size-3.5 text-primary" />
									{t.studio.openTutorDrawer}
								</Button>
							) : null}
							{onOpenTutorPage !== undefined ? (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									className="rounded-full"
									data-slot="studio-open-tutor-page-btn"
									onClick={onOpenTutorPage}
								>
									<ExternalLink className="mr-1 size-3.5" />
									{t.studio.openTutorPage}
								</Button>
							) : null}
							<Button
								type="button"
								variant={panelFolded ? "ghost" : "secondary"}
								size="xs"
								className="rounded-full"
								data-slot="studio-chrome-panel-toggle"
								aria-pressed={!panelFolded}
								aria-controls="studio-tools-panel"
								title={`${panelFolded ? t.studio.unfoldPanel : t.studio.foldPanel} ([)`}
								onClick={() =>
									sendChrome(StudyStudioChromeEvents.TogglePanelFold())
								}
							>
								{panelFolded ? (
									<PanelLeftOpen className="mr-1 size-3.5" />
								) : (
									<PanelLeftClose className="mr-1 size-3.5" />
								)}
								{t.studio.panelTitle}
							</Button>
						</div>
					</div>

					{!isSpatialTool ? (
						<main
							data-slot="studio-active-stage"
							className="pointer-events-auto min-h-0 flex-1 overflow-y-auto px-2 pt-5 pb-10 sm:px-6"
						>
							{activeStageElement}
						</main>
					) : null}
				</div>
			</div>
		</div>
	)
}

export function StudyStudioWorkspace({
	pack,
	availableConceptPacks,
	userId = DEFAULT_STUDIO_USER_ID,
	activeTool,
	initialTool = "flashcards",
	initialPanelFolded = false,
	onSelectTool,
	onSelectConceptId,
	onBackToLearn,
	onOpenTutorDrawer,
	onOpenTutorPage,
	onAskAiAboutExercise
}: StudyStudioWorkspaceProps) {
	const startingTool = activeTool ?? initialTool
	const chromeInput: StudyStudioChromeInput = {
		initialTool: startingTool,
		initialPanelFolded
	}
	return (
		<StudyStudioChromeContext.Provider key="studio-chrome" input={chromeInput}>
			{/* Key drafts only by conceptId so switching tools keeps unsaved card and branch drafts intact. */}
			<ConceptDraftContext.Provider key={pack.conceptId} input={startingTool}>
				<StudyStudioWorkspaceBody
					pack={pack}
					availableConceptPacks={availableConceptPacks}
					userId={userId}
					controlledActiveTool={activeTool}
					initialTool={startingTool}
					initialPanelFolded={initialPanelFolded}
					onSelectTool={onSelectTool}
					onSelectConceptId={onSelectConceptId}
					onBackToLearn={onBackToLearn}
					onOpenTutorDrawer={onOpenTutorDrawer}
					onOpenTutorPage={onOpenTutorPage}
					onAskAiAboutExercise={onAskAiAboutExercise}
				/>
			</ConceptDraftContext.Provider>
		</StudyStudioChromeContext.Provider>
	)
}
