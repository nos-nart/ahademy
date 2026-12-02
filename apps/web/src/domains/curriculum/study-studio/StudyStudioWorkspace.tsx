import {
	type ConceptPack,
	ConceptStudyStudioEvents,
	ConceptStudyStudioMachine,
	decodeQuizImportPayload,
	deriveStudyStudioFromConceptPack,
	type QuestionAiCoachingRequest,
	StudyStudioChromeEvents,
	type StudyStudioChromeInput,
	StudyStudioChromeMachine,
	UserId
} from "@ahademy/domain"
import {
	Badge,
	Button,
	ButtonGroup,
	Kbd,
	Select,
	useMediaQuery
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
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
import { MachineAtoms } from "../../../shared/atom-runtime"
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
const STUDIO_MOBILE_MEDIA_QUERY = "(max-width: 1023px)"

const CARD_CANVAS_DOT_BACKGROUND_STYLE = {
	backgroundImage:
		"radial-gradient(circle, color-mix(in oklab, var(--color-foreground) 12%, transparent) 1px, transparent 1px)",
	backgroundSize: "20px 20px"
} as const

const StudyStudioChromeContext = createMachineContext(
	({ input }: { readonly input: StudyStudioChromeInput }) =>
		MachineAtoms.make(StudyStudioChromeMachine, input)
)

const ConceptDraftContext = createMachineContext(
	({ input }: { readonly input: StudyStudioTab }) =>
		MachineAtoms.make(ConceptStudyStudioMachine, input)
)

function shouldTogglePanelFoldOnKeyDown(
	event: React.KeyboardEvent<HTMLDivElement>
): boolean {
	if (event.key !== "[" || event.metaKey || event.ctrlKey || event.altKey) {
		return false
	}
	const target = event.target
	if (
		target instanceof HTMLElement &&
		(target.tagName === "INPUT" ||
			target.tagName === "TEXTAREA" ||
			target.tagName === "SELECT" ||
			target.isContentEditable)
	) {
		return false
	}
	return true
}

function decodeImportedQuizDeck(raw: string | null) {
	if (raw === null) {
		return null
	}
	const decoded = decodeQuizImportPayload(raw)
	return decoded.ok ? decoded.deck : null
}

function StudioFloatingLeftIsland({
	panelFolded,
	activeTool,
	storageBadgeLabel,
	backToLearnLabel,
	unfoldPanelLabel,
	panelTitle,
	onBackToLearn,
	onTogglePanelFold
}: {
	readonly panelFolded: boolean
	readonly activeTool: StudyStudioTab
	readonly storageBadgeLabel: string
	readonly backToLearnLabel: string
	readonly unfoldPanelLabel: string
	readonly panelTitle: string
	readonly onBackToLearn?: (() => void) | undefined
	readonly onTogglePanelFold: () => void
}) {
	if (!panelFolded) {
		if (activeTool === "mindmap") {
			return null
		}
		return <div aria-hidden="true" className="hidden xl:block xl:w-44" />
	}
	return (
		<div className="pointer-events-auto flex shrink-0 items-center gap-2">
			<ButtonGroup>
				{onBackToLearn !== undefined ? (
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-9 px-3"
						data-slot="studio-back-to-learn-btn"
						aria-label={backToLearnLabel}
						onClick={onBackToLearn}
					>
						<ArrowLeft className="mr-1 size-3.5" />
						<span className="hidden sm:inline">{backToLearnLabel}</span>
					</Button>
				) : null}
				<Button
					type="button"
					variant="secondary"
					size="xs"
					className="h-9 px-3"
					data-slot="studio-panel-unfold-trigger"
					aria-label={unfoldPanelLabel}
					aria-controls="studio-tools-panel"
					aria-expanded={false}
					title={`${unfoldPanelLabel} ([)`}
					onClick={onTogglePanelFold}
				>
					<PanelLeftOpen className="mr-1.5 size-3.5" />
					{panelTitle}
				</Button>
			</ButtonGroup>
			<Badge
				variant="outline"
				data-slot="studio-storage-mode-badge"
				className="hidden md:inline-flex"
			>
				{storageBadgeLabel}
			</Badge>
		</div>
	)
}

function StudioSourceSwitcher({
	pack,
	availableConceptPacks,
	sourceSelectAria,
	onSelectConceptId
}: {
	readonly pack: ConceptPack
	readonly availableConceptPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly sourceSelectAria: string
	readonly onSelectConceptId?: ((conceptId: string) => void) | undefined
}) {
	const canSelectConcept =
		availableConceptPacks !== undefined &&
		availableConceptPacks.length > 0 &&
		onSelectConceptId !== undefined
	return (
		<div
			data-slot="studio-source-switcher-island"
			className="pointer-events-auto min-w-0 flex-1 max-w-[14rem] sm:flex-initial sm:max-w-[20rem]"
		>
			{canSelectConcept ? (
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
						aria-label={sourceSelectAria}
						title={pack.title}
						className="h-9 w-full min-w-0 overflow-hidden px-3 text-xs font-semibold"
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
					className="flex h-9 min-w-0 items-center overflow-hidden rounded border-2 border-border bg-background px-3 text-xs font-semibold text-foreground elevate"
				>
					<span className="truncate">{pack.title}</span>
				</div>
			)}
		</div>
	)
}

function StudioFloatingRightIsland({
	openTutorDrawerLabel,
	openTutorPageLabel,
	onOpenTutorDrawer,
	onOpenTutorPage
}: {
	readonly openTutorDrawerLabel: string
	readonly openTutorPageLabel: string
	readonly onOpenTutorDrawer?: (() => void) | undefined
	readonly onOpenTutorPage?: (() => void) | undefined
}) {
	if (onOpenTutorDrawer === undefined && onOpenTutorPage === undefined) {
		return <div aria-hidden="true" className="hidden xl:block xl:w-44" />
	}
	return (
		<div
			data-slot="studio-top-right-island"
			className="pointer-events-auto shrink-0"
		>
			<ButtonGroup>
				{onOpenTutorDrawer !== undefined ? (
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-9 px-3"
						data-slot="studio-open-tutor-drawer-btn"
						onClick={onOpenTutorDrawer}
					>
						<Sparkles className="mr-1 size-3.5 text-accent-ink" />
						{openTutorDrawerLabel}
					</Button>
				) : null}
				{onOpenTutorPage !== undefined ? (
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="hidden h-9 px-3 sm:inline-flex"
						data-slot="studio-open-tutor-page-btn"
						onClick={onOpenTutorPage}
					>
						<ExternalLink className="mr-1 size-3.5" />
						{openTutorPageLabel}
					</Button>
				) : null}
			</ButtonGroup>
		</div>
	)
}

function StudioFloatingChrome({
	pack,
	availableConceptPacks,
	panelFolded,
	activeTool,
	storageBadgeLabel,
	onSelectConceptId,
	onBackToLearn,
	onTogglePanelFold,
	onOpenTutorDrawer,
	onOpenTutorPage
}: {
	readonly pack: ConceptPack
	readonly availableConceptPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly panelFolded: boolean
	readonly activeTool: StudyStudioTab
	readonly storageBadgeLabel: string
	readonly onSelectConceptId?: ((conceptId: string) => void) | undefined
	readonly onBackToLearn?: (() => void) | undefined
	readonly onTogglePanelFold: () => void
	readonly onOpenTutorDrawer?: (() => void) | undefined
	readonly onOpenTutorPage?: (() => void) | undefined
}) {
	const { t } = useI18n()
	return (
		<div
			data-slot="studio-floating-chrome"
			className="pointer-events-none relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 p-2.5 sm:p-3 md:flex-nowrap"
		>
			<StudioFloatingLeftIsland
				panelFolded={panelFolded}
				activeTool={activeTool}
				storageBadgeLabel={storageBadgeLabel}
				backToLearnLabel={t.studio.backToLearn}
				unfoldPanelLabel={t.studio.unfoldPanel}
				panelTitle={t.studio.panelTitle}
				onBackToLearn={onBackToLearn}
				onTogglePanelFold={onTogglePanelFold}
			/>
			<StudioSourceSwitcher
				pack={pack}
				availableConceptPacks={availableConceptPacks}
				sourceSelectAria={t.studio.sourceSelectAria}
				onSelectConceptId={onSelectConceptId}
			/>
			<StudioFloatingRightIsland
				openTutorDrawerLabel={t.studio.openTutorDrawer}
				openTutorPageLabel={t.studio.openTutorPage}
				onOpenTutorDrawer={onOpenTutorDrawer}
				onOpenTutorPage={onOpenTutorPage}
			/>
		</div>
	)
}

function StudioToolsSidebar({
	pack,
	toolItems,
	activeTool,
	storageBadgeLabel,
	customFlashcardsCount,
	quizAttemptsCount,
	onTogglePanelFold,
	onSelectTool,
	onBackToLearn
}: {
	readonly pack: ConceptPack
	readonly toolItems: ReturnType<typeof resolveStudioToolItems>
	readonly activeTool: StudyStudioTab
	readonly storageBadgeLabel: string
	readonly customFlashcardsCount: number
	readonly quizAttemptsCount: number
	readonly onTogglePanelFold: () => void
	readonly onSelectTool: (tool: StudyStudioTab) => void
	readonly onBackToLearn?: (() => void) | undefined
}) {
	const { t } = useI18n()
	return (
		<>
			<button
				type="button"
				aria-label={t.studio.foldPanel}
				onClick={onTogglePanelFold}
				className="fixed inset-0 z-30 bg-black/35 lg:hidden"
			/>
			<aside
				id="studio-tools-panel"
				aria-label={t.studio.panelTitle}
				data-slot="studio-tools-panel"
				data-state="expanded"
				className="fixed inset-y-0 left-0 z-40 flex h-full w-[19rem] max-w-[85vw] shrink-0 flex-col overflow-hidden border-r-2 border-border bg-background lg:static lg:z-auto"
			>
				<div className="flex shrink-0 items-start justify-between gap-2 border-b-2 border-border px-4 py-3.5">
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
						onClick={onTogglePanelFold}
					>
						<PanelLeftClose className="size-4" />
					</Button>
				</div>

				<div className="min-h-0 flex-1 overflow-y-auto p-3.5">
					<StudyStudioToolGrid
						pack={pack}
						items={toolItems}
						activeTool={activeTool}
						storageBadgeLabel={storageBadgeLabel}
						showStorageBadge
						customFlashcardsCount={customFlashcardsCount}
						quizAttemptsCount={quizAttemptsCount}
						onSelectTool={onSelectTool}
					/>
				</div>

				<div className="flex shrink-0 items-center justify-between gap-2 border-t-2 border-border bg-muted/25 px-3.5 py-2.5">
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
		</>
	)
}

function StudioStageViewport({
	isSpatialTool,
	activeTool,
	floatingChromeElement,
	activeStageElement
}: {
	readonly isSpatialTool: boolean
	readonly activeTool: StudyStudioTab
	readonly floatingChromeElement: React.ReactNode
	readonly activeStageElement: React.ReactNode
}) {
	return (
		<div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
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

			{activeTool !== "mindmap" ? floatingChromeElement : null}

			{!isSpatialTool ? (
				<main
					data-slot="studio-active-stage"
					className="pointer-events-auto relative z-10 min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-10 sm:px-6"
				>
					{activeStageElement}
				</main>
			) : null}
		</div>
	)
}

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
	const isMobileViewport = useMediaQuery(STUDIO_MOBILE_MEDIA_QUERY)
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

	const decodedImportedQuizDeck = useMemo(
		() => decodeImportedQuizDeck(draftSnapshot?.importedQuizJson ?? null),
		[draftSnapshot?.importedQuizJson]
	)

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
					.length
			}),
		[
			t.studio,
			studyStudio.flashcards.cards.length,
			conceptCustomFlashcardsCount,
			decodedImportedQuizDeck,
			studyStudio.quiz
		]
	)

	const storageBadgeLabel = resolveStudioStorageBadgeLabel(activeTool, t.studio)
	const isSpatialTool = isSpatialStudioTool(activeTool)

	const handleTogglePanelFold = () => {
		sendChrome(StudyStudioChromeEvents.TogglePanelFold())
	}

	const handleSelectTool = (nextTool: StudyStudioTab) => {
		sendChrome(StudyStudioChromeEvents.SelectTool({ tool: nextTool }))
		if (isMobileViewport && !panelFolded) {
			sendChrome(StudyStudioChromeEvents.SetPanelFolded({ folded: true }))
		}
		onSelectTool?.(nextTool)
	}

	const handleWorkspaceKeyDown = (
		event: React.KeyboardEvent<HTMLDivElement>
	) => {
		if (!shouldTogglePanelFoldOnKeyDown(event)) {
			return
		}
		event.preventDefault()
		handleTogglePanelFold()
	}

	const floatingChromeElement = (
		<StudioFloatingChrome
			pack={pack}
			availableConceptPacks={availableConceptPacks}
			panelFolded={panelFolded}
			activeTool={activeTool}
			storageBadgeLabel={storageBadgeLabel}
			onSelectConceptId={onSelectConceptId}
			onBackToLearn={onBackToLearn}
			onTogglePanelFold={handleTogglePanelFold}
			onOpenTutorDrawer={onOpenTutorDrawer}
			onOpenTutorPage={onOpenTutorPage}
		/>
	)

	const activeStageElement = (
		<StudyStudioStage
			resetKey={`studio-canvas:${userId}:${pack.conceptId}`}
			pack={pack}
			surface="canvas"
			userId={userId}
			activeStudioTab={activeTool}
			studyStudio={studyStudio}
			customCardFront={draftSnapshot?.customCardFront ?? ""}
			customCardBack={draftSnapshot?.customCardBack ?? ""}
			customCardCategory={draftSnapshot?.customCardCategory ?? "concept"}
			customBranchLabel={draftSnapshot?.customBranchLabel ?? ""}
			importedQuizDeck={decodedImportedQuizDeck}
			mindMapCanvasHeaderSlot={
				activeTool === "mindmap" ? floatingChromeElement : undefined
			}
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
			onSetImportedQuizJson={(json) =>
				sendDraft(ConceptStudyStudioEvents.SetImportedQuizJson({ json }))
			}
			onAskAiAboutExercise={onAskAiAboutExercise}
		/>
	)

	return (
		<div
			role="region"
			aria-label={t.studio.sectionTitle}
			data-slot="dedicated-studio-screen"
			data-studio-surface="canvas"
			data-panel-state={panelFolded ? "folded" : "expanded"}
			tabIndex={-1}
			onKeyDown={handleWorkspaceKeyDown}
			className="flex h-full w-full overflow-hidden bg-background text-foreground outline-none"
		>
			{!panelFolded ? (
				<StudioToolsSidebar
					pack={pack}
					toolItems={toolItems}
					activeTool={activeTool}
					storageBadgeLabel={storageBadgeLabel}
					customFlashcardsCount={conceptCustomFlashcardsCount}
					quizAttemptsCount={conceptQuizAttemptsCount}
					onTogglePanelFold={handleTogglePanelFold}
					onSelectTool={handleSelectTool}
					onBackToLearn={onBackToLearn}
				/>
			) : null}

			<StudioStageViewport
				isSpatialTool={isSpatialTool}
				activeTool={activeTool}
				floatingChromeElement={floatingChromeElement}
				activeStageElement={activeStageElement}
			/>
		</div>
	)
}

export function StudyStudioWorkspace({
	pack,
	availableConceptPacks,
	userId = DEFAULT_STUDIO_USER_ID,
	activeTool,
	initialTool = "flashcards",
	initialPanelFolded,
	onSelectTool,
	onSelectConceptId,
	onBackToLearn,
	onOpenTutorDrawer,
	onOpenTutorPage,
	onAskAiAboutExercise
}: StudyStudioWorkspaceProps) {
	const isMobileViewport = useMediaQuery(STUDIO_MOBILE_MEDIA_QUERY)
	const resolvedInitialPanelFolded = initialPanelFolded ?? isMobileViewport
	const startingTool = activeTool ?? initialTool
	const chromeInput: StudyStudioChromeInput = {
		initialTool: startingTool,
		initialPanelFolded: resolvedInitialPanelFolded
	}
	return (
		<StudyStudioChromeContext.Provider key="studio-chrome" input={chromeInput}>
			{/* Key drafts by userId and conceptId so switching tools keeps drafts intact while account switches start clean. */}
			<ConceptDraftContext.Provider
				key={`${userId}:${pack.conceptId}`}
				input={startingTool}
			>
				<StudyStudioWorkspaceBody
					pack={pack}
					availableConceptPacks={availableConceptPacks}
					userId={userId}
					controlledActiveTool={activeTool}
					initialTool={startingTool}
					initialPanelFolded={resolvedInitialPanelFolded}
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
