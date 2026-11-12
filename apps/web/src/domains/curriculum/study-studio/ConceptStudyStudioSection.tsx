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
	Button,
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
import { useMemo } from "react"
import { useI18n } from "../../../i18n"
import { useAhademyAtomRegistry } from "../../../shared/atom-registry"
import { recordFlashcardReviewInAtoms } from "../../progress/atoms"
import { StemWhiteboard } from "./StemWhiteboard"

export type StudyStudioTab = StudyStudioTabSchema

export interface ConceptStudyStudioSectionProps {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly defaultStudioTab?: StudyStudioTab | undefined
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
	onAskAiAboutExercise
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly defaultStudioTab: StudyStudioTab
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
	const activeStudioTab = rootSnapshot?.activeTab ?? defaultStudioTab

	const studyStudio = useMemo(
		() => deriveStudyStudioFromConceptPack(pack, locale),
		[pack, locale]
	)

	const tabButtons: ReadonlyArray<{
		readonly id: StudyStudioTab
		readonly slot: string
		readonly label: string
	}> = [
		{
			id: "flashcards",
			slot: "studio-tab-flashcards",
			label: `${t.studio.tabFlashcards} (${studyStudio.flashcards.cards.length})`
		},
		{
			id: "quiz",
			slot: "studio-tab-quiz",
			label: `${t.studio.tabQuiz} (${studyStudio.quiz.questions.length})`
		},
		{
			id: "mindmap",
			slot: "studio-tab-mindmap",
			label: t.studio.tabMindmap
		},
		{
			id: "anatomy",
			slot: "studio-tab-anatomy",
			label: `${t.studio.tabAnatomy} (${studyStudio.anatomy.parts.length})`
		},
		{
			id: "whiteboard",
			slot: "studio-tab-whiteboard",
			label: t.studio.tabWhiteboard
		}
	]

	return (
		<section
			aria-label={t.studio.sectionTitle}
			data-slot="concept-study-studio"
			className="space-y-4"
		>
			<Card size="sm">
				<CardHeader className="space-y-3">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<div className="space-y-1">
							<CardTitle>{t.studio.sectionTitle}</CardTitle>
							<CardDescription>{t.studio.sectionSubtitle}</CardDescription>
						</div>
						<div
							data-slot="concept-study-studio-tabs"
							className="flex flex-wrap gap-1.5"
						>
							{tabButtons.map((tab) => (
								<Button
									key={tab.id}
									type="button"
									size="xs"
									variant={activeStudioTab === tab.id ? "default" : "secondary"}
									data-slot={tab.slot}
									onClick={() =>
										send(ConceptStudyStudioEvents.SelectTab({ tab: tab.id }))
									}
								>
									{tab.label}
								</Button>
							))}
						</div>
					</div>
				</CardHeader>
				<CardContent>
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
		</section>
	)
}

export function ConceptStudyStudioSection({
	resetKey,
	pack,
	defaultStudioTab = "flashcards",
	onAskAiAboutExercise
}: ConceptStudyStudioSectionProps) {
	return (
		<StudyStudioTabContext.Provider key={resetKey} input={defaultStudioTab}>
			<ConceptStudyStudioSectionBody
				resetKey={resetKey}
				pack={pack}
				defaultStudioTab={defaultStudioTab}
				onAskAiAboutExercise={onAskAiAboutExercise}
			/>
		</StudyStudioTabContext.Provider>
	)
}
