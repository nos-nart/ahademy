import {
	type ConceptPack,
	ConceptStudyStudioEvents,
	ConceptStudyStudioMachine,
	decodeMindMapImportPayload,
	decodeQuizImportPayload,
	deriveStudyStudioFromConceptPack,
	type QuestionAiCoachingRequest,
	UserId
} from "@ahademy/domain"
import {
	Badge,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import { useMemo } from "react"
import { useI18n } from "../../../i18n"
import {
	useStudioCustomFlashcards,
	useStudioQuizAttempts
} from "../../progress/atoms"
import { StudyStudioStage } from "./StudyStudioStage"
import { StudyStudioToolGrid } from "./StudyStudioToolGrid"
import {
	resolveStudioStorageBadgeLabel,
	resolveStudioToolItems,
	type StudyStudioTab
} from "./studio-tool-catalog"

export type { StudyStudioTab }

export interface ConceptStudyStudioSectionProps {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly userId?: UserId | undefined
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

function ConceptStudyStudioSectionBody({
	resetKey,
	pack,
	userId,
	defaultStudioTab,
	controlledActiveTab,
	layout = "split",
	onSelectTab,
	onAskAiAboutExercise
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly userId: UserId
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
	const decodedCustomMindMapRoot = useMemo(() => {
		const raw = rootSnapshot?.customMindMapJson ?? null
		if (raw === null) {
			return null
		}
		const decoded = decodeMindMapImportPayload(raw)
		return decoded.ok ? decoded.root : null
	}, [rootSnapshot?.customMindMapJson])
	const decodedImportedQuizDeck = useMemo(() => {
		const raw = rootSnapshot?.importedQuizJson ?? null
		if (raw === null) {
			return null
		}
		const decoded = decodeQuizImportPayload(raw)
		return decoded.ok ? decoded.deck : null
	}, [rootSnapshot?.importedQuizJson])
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

	const storageBadgeLabel = resolveStudioStorageBadgeLabel(
		activeStudioTab,
		t.studio
	)
	const activeToolLabel = toolItems.find(
		(item) => item.id === activeStudioTab
	)?.label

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
						<Badge variant="outline">
							{t.studio.toolsCountFormat(toolItems.length)}
						</Badge>
					</div>
					<CardDescription className="text-xs leading-relaxed">
						{t.studio.sectionSubtitle}
					</CardDescription>
				</CardHeader>
				<CardContent>
					<StudyStudioToolGrid
						pack={pack}
						items={toolItems}
						activeTool={activeStudioTab}
						storageBadgeLabel={storageBadgeLabel}
						customFlashcardsCount={conceptCustomFlashcardsCount}
						quizAttemptsCount={conceptQuizAttemptsCount}
						onSelectTool={(nextTool) => {
							send(ConceptStudyStudioEvents.SelectTab({ tab: nextTool }))
							onSelectTab?.(nextTool)
						}}
					/>
				</CardContent>
			</Card>

			<div className="min-w-0">
				<Card size="sm" data-slot="studio-active-stage">
					<CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="secondary">
								{t.studio.sourceBadgePrefix} {pack.title}
							</Badge>
							{activeToolLabel !== undefined ? (
								<Badge variant="outline">{activeToolLabel}</Badge>
							) : null}
							<Badge variant="outline" data-slot="studio-storage-mode-badge">
								{storageBadgeLabel}
							</Badge>
						</div>
					</CardHeader>
					<CardContent className="pt-4">
						<StudyStudioStage
							resetKey={resetKey}
							pack={pack}
							surface="embedded"
							userId={userId}
							activeStudioTab={activeStudioTab}
							studyStudio={studyStudio}
							customCardFront={rootSnapshot?.customCardFront ?? ""}
							customCardBack={rootSnapshot?.customCardBack ?? ""}
							customCardCategory={rootSnapshot?.customCardCategory ?? "concept"}
							customBranchLabel={rootSnapshot?.customBranchLabel ?? ""}
							customMindMapRoot={decodedCustomMindMapRoot}
							importedQuizDeck={decodedImportedQuizDeck}
							onUpdateCustomCardFront={(value) =>
								send(ConceptStudyStudioEvents.UpdateCustomCardFront({ value }))
							}
							onUpdateCustomCardBack={(value) =>
								send(ConceptStudyStudioEvents.UpdateCustomCardBack({ value }))
							}
							onUpdateCustomCardCategory={(category) =>
								send(
									ConceptStudyStudioEvents.UpdateCustomCardCategory({
										category
									})
								)
							}
							onClearCustomCardDraft={() =>
								send(ConceptStudyStudioEvents.ClearCustomCardDraft())
							}
							onUpdateCustomBranchLabel={(value) =>
								send(
									ConceptStudyStudioEvents.UpdateCustomBranchLabel({ value })
								)
							}
							onSetCustomMindMapJson={(json) =>
								send(ConceptStudyStudioEvents.SetCustomMindMapJson({ json }))
							}
							onSetImportedQuizJson={(json) =>
								send(ConceptStudyStudioEvents.SetImportedQuizJson({ json }))
							}
							onAskAiAboutExercise={onAskAiAboutExercise}
						/>
					</CardContent>
				</Card>
			</div>
		</section>
	)
}

const DEFAULT_STUDIO_USER_ID = UserId.make("student-local")

export function ConceptStudyStudioSection({
	resetKey,
	pack,
	userId = DEFAULT_STUDIO_USER_ID,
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
				userId={userId}
				defaultStudioTab={defaultStudioTab}
				controlledActiveTab={activeTab}
				layout={layout}
				onSelectTab={onSelectTab}
				onAskAiAboutExercise={onAskAiAboutExercise}
			/>
		</StudyStudioTabContext.Provider>
	)
}
