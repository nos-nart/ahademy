import {
	type ConceptPack,
	ConceptStudyStudioEvents,
	ConceptStudyStudioMachine,
	decodeWhiteboardScene,
	deriveStudyStudioFromConceptPack,
	encodeWhiteboardScene,
	type MindMapNode,
	MultipleChoiceQuestion,
	type QuestionAiCoachingRequest,
	QuestionId,
	type RapidQuizItem,
	type StudyStudioBundle,
	type StudyStudioTabSchema
} from "@ahademy/domain"
import {
	AnatomyStageViewer,
	Badge,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	FlashcardDeckViewer,
	MindMapTreeViewer,
	RapidQuizViewer
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import { type ReactNode, useMemo } from "react"
import { useI18n } from "../../../i18n"
import { useAhademyAtomRegistry } from "../../../shared/atom-registry"
import { recordFlashcardReviewInAtoms } from "../../progress/atoms"
import { StemWhiteboard } from "./StemWhiteboard"

export type StudyStudioTab = StudyStudioTabSchema

const STUDIO_PANEL_COPY: Record<
	"vi" | "en",
	{
		readonly newBadge: string
		readonly createdHeading: string
		readonly sourceBadgePrefix: string
	}
> = {
	vi: {
		newBadge: "Mới",
		createdHeading: "Học liệu đã tạo từ nguồn",
		sourceBadgePrefix: "Nguồn:"
	},
	en: {
		newBadge: "New",
		createdHeading: "Created from source",
		sourceBadgePrefix: "Source:"
	}
}

export interface ConceptStudyStudioSectionProps {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly defaultStudioTab?: StudyStudioTab | undefined
	readonly activeTab?: StudyStudioTab | undefined
	readonly layout?: "split" | "stacked" | undefined
	readonly onSelectTab?: ((tab: StudyStudioTab) => void) | undefined
	readonly onAskAiAboutExercise?:
		| ((request: QuestionAiCoachingRequest) => void)
		| undefined
}

const StudyStudioTabContext = createMachineContext(
	({ input }: { readonly input: StudyStudioTab }) =>
		AtomMachine.make(ConceptStudyStudioMachine, input)
)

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

function StudyStudioActivePanel({
	resetKey,
	pack,
	locale,
	activeStudioTab,
	studyStudio,
	onAskAiAboutExercise
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly locale: "vi" | "en"
	readonly activeStudioTab: StudyStudioTab
	readonly studyStudio: StudyStudioBundle
	readonly onAskAiAboutExercise?:
		| ((request: QuestionAiCoachingRequest) => void)
		| undefined
}) {
	const registry = useAhademyAtomRegistry()
	const whiteboardStorageKey = `ahademy:whiteboard:concept:${pack.conceptId}`

	switch (activeStudioTab) {
		case "flashcards":
			return (
				<FlashcardDeckViewer
					resetKey={`${resetKey}:${pack.conceptId}:flashcards`}
					deck={studyStudio.flashcards}
					locale={locale}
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
			)
		case "quiz":
			return (
				<RapidQuizViewer
					resetKey={`${resetKey}:${pack.conceptId}:quiz`}
					quiz={studyStudio.quiz}
					locale={locale}
					onAskAi={
						onAskAiAboutExercise !== undefined
							? (item) =>
									onAskAiAboutExercise(buildQuizAiCoachingRequest(pack, item))
							: undefined
					}
				/>
			)
		case "mindmap":
			return (
				<MindMapTreeViewer
					resetKey={`${resetKey}:${pack.conceptId}:mindmap`}
					root={studyStudio.mindMap}
					locale={locale}
					onSelectNodeForAi={
						onAskAiAboutExercise !== undefined
							? ({ node, breadcrumb }) =>
									onAskAiAboutExercise(
										buildMindMapAiCoachingRequest(pack, node, breadcrumb)
									)
							: undefined
					}
				/>
			)
		case "anatomy":
			return (
				<AnatomyStageViewer
					resetKey={`${resetKey}:${pack.conceptId}:anatomy`}
					scene={studyStudio.anatomy}
					locale={locale}
				/>
			)
		case "whiteboard":
			return (
				<StemWhiteboard
					resetKey={`${resetKey}:${pack.conceptId}:whiteboard`}
					initialScene={decodeWhiteboardScene(
						typeof window !== "undefined"
							? window.localStorage.getItem(whiteboardStorageKey)
							: null
					)}
					locale={locale}
					onSceneChange={(nextScene) => {
						if (typeof window !== "undefined") {
							window.localStorage.setItem(
								whiteboardStorageKey,
								encodeWhiteboardScene(nextScene)
							)
						}
					}}
				/>
			)
	}
}

function ConceptStudyStudioSectionBody({
	resetKey,
	pack,
	defaultStudioTab,
	controlledActiveTab,
	layout = "split",
	onSelectTab,
	onAskAiAboutExercise
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly defaultStudioTab: StudyStudioTab
	readonly controlledActiveTab?: StudyStudioTab | undefined
	readonly layout?: "split" | "stacked" | undefined
	readonly onSelectTab?: ((tab: StudyStudioTab) => void) | undefined
	readonly onAskAiAboutExercise?:
		| ((request: QuestionAiCoachingRequest) => void)
		| undefined
}) {
	const { locale, t } = useI18n()
	const machine = StudyStudioTabContext.useMachine()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined
	const activeStudioTab =
		controlledActiveTab ?? rootSnapshot?.activeTab ?? defaultStudioTab

	const studyStudio = useMemo(
		() => deriveStudyStudioFromConceptPack(pack, locale),
		[pack, locale]
	)

	const panelCopy = STUDIO_PANEL_COPY[locale]

	const tabButtons: ReadonlyArray<{
		readonly id: StudyStudioTab
		readonly slot: string
		readonly label: string
		readonly countBadge?: string | undefined
		readonly isNew?: boolean | undefined
		readonly fullWidth?: boolean | undefined
		readonly iconClassName: string
		readonly icon: ReactNode
	}> = [
		{
			id: "flashcards",
			slot: "studio-tab-flashcards",
			label: t.studio.tabFlashcards,
			countBadge: String(studyStudio.flashcards.cards.length),
			iconClassName: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
			icon: (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<rect x="3" y="5" width="14" height="14" rx="2" />
					<path d="M7 3h12a2 2 0 0 1 2 2v12" />
				</svg>
			)
		},
		{
			id: "quiz",
			slot: "studio-tab-quiz",
			label: t.studio.tabQuiz,
			countBadge: String(studyStudio.quiz.questions.length),
			iconClassName: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
			icon: (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<circle cx="12" cy="12" r="9" />
					<path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
					<path d="M12 17h.01" />
				</svg>
			)
		},
		{
			id: "mindmap",
			slot: "studio-tab-mindmap",
			label: t.studio.tabMindmap,
			iconClassName: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
			icon: (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<circle cx="12" cy="5" r="2.5" />
					<circle cx="6" cy="18" r="2.5" />
					<circle cx="18" cy="18" r="2.5" />
					<path d="M12 7.5v4.5M12 12L6 15.5M12 12l6 3.5" />
				</svg>
			)
		},
		{
			id: "anatomy",
			slot: "studio-tab-anatomy",
			label: t.studio.tabAnatomy,
			countBadge: String(studyStudio.anatomy.parts.length),
			isNew: true,
			iconClassName: "bg-teal-500/15 text-teal-600 dark:text-teal-400",
			icon: (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
					<path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
				</svg>
			)
		},
		{
			id: "whiteboard",
			slot: "studio-tab-whiteboard",
			label: t.studio.tabWhiteboard,
			isNew: true,
			fullWidth: true,
			iconClassName: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
			icon: (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<path d="M12 19l7-7 3 3-7 7-3-3z" />
					<path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
					<path d="m2 2 7.586 7.586" />
				</svg>
			)
		}
	]

	return (
		<section
			aria-label={t.studio.sectionTitle}
			data-slot="concept-study-studio"
			className={
				layout === "stacked"
					? "space-y-4"
					: "grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start"
			}
		>
			<Card size="sm" data-slot="studio-tools-panel">
				<CardHeader className="space-y-1 pb-2">
					<div className="flex items-center justify-between gap-2">
						<CardTitle className="text-base font-bold">
							{t.studio.sectionTitle}
						</CardTitle>
						<Badge variant="outline">5 tools</Badge>
					</div>
					<CardDescription className="text-xs leading-relaxed">
						{t.studio.sectionSubtitle}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div
						data-slot="concept-study-studio-tabs"
						className="grid grid-cols-2 gap-2"
					>
						{tabButtons.map((tab) => {
							const isActive = activeStudioTab === tab.id
							return (
								<button
									key={tab.id}
									type="button"
									data-slot={tab.slot}
									aria-pressed={isActive}
									onClick={() => {
										send(ConceptStudyStudioEvents.SelectTab({ tab: tab.id }))
										onSelectTab?.(tab.id)
									}}
									className={`flex items-center justify-between gap-2 rounded border px-3 py-2 text-left text-xs font-semibold transition-colors ${
										tab.fullWidth ? "col-span-2" : ""
									} ${
										isActive
											? "border-primary bg-primary/10 text-foreground"
											: "border-border bg-muted/30 text-foreground hover:bg-muted/70"
									}`}
								>
									<span className="flex min-w-0 items-center gap-2">
										<span
											className={`flex size-6 shrink-0 items-center justify-center rounded ${tab.iconClassName}`}
										>
											{tab.icon}
										</span>
										<span className="truncate">{tab.label}</span>
									</span>
									<span className="flex shrink-0 items-center gap-1">
										{tab.countBadge !== undefined ? (
											<span className="rounded bg-background/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
												{tab.countBadge}
											</span>
										) : null}
										{tab.isNew ? (
											<span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
												{panelCopy.newBadge}
											</span>
										) : null}
									</span>
								</button>
							)
						})}
					</div>

					<div
						data-slot="studio-created-section"
						className="space-y-2 border-t border-border pt-3"
					>
						<p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
							{panelCopy.createdHeading}
						</p>
						<div className="rounded border border-border bg-muted/20 p-2.5 text-xs space-y-1.5">
							<div className="flex items-center justify-between gap-2">
								<span className="font-semibold text-foreground line-clamp-1">
									{pack.title}
								</span>
								<Badge variant="secondary">
									{
										tabButtons.find((item) => item.id === activeStudioTab)
											?.label
									}
								</Badge>
							</div>
							<p className="text-[11px] text-muted-foreground line-clamp-2">
								{pack.realWorldHook.phenomenonQuestion}
							</p>
						</div>
					</div>
				</CardContent>
			</Card>

			<div className="min-w-0">
				<Card size="sm" data-slot="studio-active-stage">
					<CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="secondary">
								{panelCopy.sourceBadgePrefix} {pack.title}
							</Badge>
							<Badge variant="outline">
								{tabButtons.find((item) => item.id === activeStudioTab)?.label}
							</Badge>
						</div>
					</CardHeader>
					<CardContent className="pt-4">
						<StudyStudioActivePanel
							resetKey={resetKey}
							pack={pack}
							locale={locale}
							activeStudioTab={activeStudioTab}
							studyStudio={studyStudio}
							onAskAiAboutExercise={onAskAiAboutExercise}
						/>
					</CardContent>
				</Card>
			</div>
		</section>
	)
}

export function ConceptStudyStudioSection({
	resetKey,
	pack,
	defaultStudioTab = "flashcards",
	activeTab,
	layout = "split",
	onSelectTab,
	onAskAiAboutExercise
}: ConceptStudyStudioSectionProps) {
	return (
		<StudyStudioTabContext.Provider key={resetKey} input={defaultStudioTab}>
			<ConceptStudyStudioSectionBody
				resetKey={resetKey}
				pack={pack}
				defaultStudioTab={defaultStudioTab}
				controlledActiveTab={activeTab}
				layout={layout}
				onSelectTab={onSelectTab}
				onAskAiAboutExercise={onAskAiAboutExercise}
			/>
		</StudyStudioTabContext.Provider>
	)
}
