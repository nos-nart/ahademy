import {
	ALLOWED_BYOK_IMAGE_MIME_TYPES,
	applyComposerSkillSelection,
	applyStickyModelSelectionToTutorThread,
	BYOK_PROVIDER_CATALOG,
	BYOK_PROVIDER_IDS,
	type ByokHomeworkBreakdown,
	type ByokModelSelection,
	type ByokProviderKind,
	type ByokProviderProbeResult,
	ByokProviderService,
	ByokProviderServiceLive,
	type ByokQuestionAttachment,
	type ByokServiceAdapterInput,
	type ByokServiceProbeInput,
	buildStructuredManualExamQuestion,
	buildStudentCanvasAgentPrompt,
	buildTutorFollowUpHistoryMessages,
	type ConceptId,
	type ConceptPack,
	type CustomByokModelEntry,
	classifyByokProviderError,
	createByokModelSelection,
	createStudioCanvasServerTools,
	DEFAULT_PROVIDER_CONFIG_SNAPSHOT,
	decodePersistedTutorThreadStore,
	deriveStudyStudioFromConceptPack,
	detectComposerSkillTrigger,
	deriveTutorSuggestedFollowUps,
	deriveTutorTimelineMinimapItems,
	doesByokProviderRequireApiKey,
	type ExamQuestion,
	encodePersistedTutorThreadStore,
	enrichPromptWithLocalTutorSkills,
	examQuestionsToImportCandidates,
	extractFencedCanvasOpsBlocks,
	extractInlineTutorSkills,
	filterLocalTutorSkills,
	formatCopyableStudentPrompt,
	formatSubjectLabel,
	type ImportedExerciseCandidate,
	isByokLocalProvider,
	isPersistedTutorThread,
	isSelectableStemSubject,
	isStudioCanvasToolName,
	type LocalTutorSkillDefinition,
	MAX_BYOK_ATTACHMENT_BYTES,
	MAX_BYOK_ATTACHMENTS_PER_QUESTION,
	MindMapViewerEvents,
	type PersistedTutorThreadStoreState,
	parseDocxMockExam,
	parsePdfExamArchive,
	ProviderConfigEvents,
	ProviderConfigRoot,
	readCustomByokModelEntries,
	resolveByokProviderBaseUrl,
	resolveSelectableByokModel,
	resolveThreadTutorSkillSystemPrompts,
	rewindTutorFollowUpToMessage,
	StemWhiteboardEvents,
	type StudentTutorContext,
	type StudioCanvasAgentController,
	type StudyStudioTabSchema,
	setTutorThreadModelSelection,
	splitMultiQuestionExerciseText,
	stepTutorPromptHistory,
	TUTOR_SUBJECT_SCOPES,
	toCompactMindMapOutline,
	toFocusedWhiteboardShapes,
	type TutorCoachingStyle,
	type TutorFollowUpTurn,
	type TutorPromptHistoryState,
	type TutorSubjectScope,
	TutorThreadId,
	tutorThreadHasUserContent,
	validateByokAttachmentInput,
	validateByokProviderBaseUrl,
	validateCustomByokModelSlug
} from "@ahademy/domain"
import {
	AiProviderIcon,
	Badge,
	Button,
	ButtonGroup,
	buttonVariants,
	Checkbox,
	ConfirmAlertDialog,
	hasRenderableMath,
	Input,
	InputGroup,
	Popover,
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
	Select,
	StatusDot,
	StemMarkdownRenderer,
	SubjectIcon,
	Tree,
	UiChatScrollArea,
	UiDrawer,
	UiEditorTriggerListbox
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import { useMachineResult } from "@typeonce/effect-machine-react"
import { Effect, Layer, Stream } from "effect"
import { HttpClient } from "effect/http"
import { AsyncResult } from "effect/reactivity"
import {
	AlertCircle,
	ArrowUp,
	BookOpen,
	Check,
	ChevronDown,
	ExternalLink,
	FileText,
	Home,
	Image,
	KeyRound,
	ListChecks,
	PanelLeftOpen,
	Paperclip,
	Plus,
	Search,
	Settings,
	SlidersHorizontal,
	Sparkles,
	Square,
	Trash2,
	X
} from "lucide-react"
import {
	type ReactNode,
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
	useSyncExternalStore
} from "react"
import { BackwardStepperDrill } from "./BackwardStepperDrill"
import {
	readFileBytesEffect,
	readFileDataUrlEffect,
	readFileTextEffect,
	runAbortableImportEffect
} from "./shared/file-import"
import { InlineMathQuickPicker } from "./shared/InlineMathQuickPicker"
import { insertSnippetAtInputCursor } from "./shared/input-cursor"
import { LazyStemMarkdownEditor } from "./shared/LazyStemMarkdownEditor"
import {
	formatByokMissingKeyError,
	formatByokProviderFailureMessage,
	reconcileProbeAfterModelSelection,
	resolveActiveProviderSetupPrompt,
	resolveInitialActiveQueueItemId,
	sanitizePersistedFollowUpMessages
} from "./domains/curriculum/byok-provider-status"
import { TutorProviderSettingsDialog } from "./domains/curriculum/TutorProviderSettingsDialog"
import {
	applyConceptMindMapOps,
	applyConceptWhiteboardOps,
	getConceptMindMapMachineAtom,
	getConceptWhiteboardMachineAtom,
	readConceptMindMapRoot,
	readConceptWhiteboardScene
} from "./domains/curriculum/study-studio/studio-machines"
import {
	saveStoredMindMapForConcept,
	saveStoredWhiteboardForConcept
} from "./domains/progress/atoms"
import { type I18nMessages, MESSAGES, useI18n } from "./i18n"
import { useAhademyAtomRegistry } from "./shared/atom-registry"
import {
	ProviderConfigMachineAtom,
	type ProviderConfigMachineBridge,
	runAppEffect
} from "./shared/atom-runtime"
import { subscribeByokStorageCleared } from "./shared/byok-storage"

export interface TutorThreadRunState {
	readonly phase: "idle" | "generating_breakdown" | "streaming_followup"
	readonly runGeneration: number
	readonly streamingTurnId: string | null
	readonly errorMessage: string | null
}

const IDLE_THREAD_RUN_STATE: TutorThreadRunState = {
	phase: "idle",
	runGeneration: 0,
	streamingTurnId: null,
	errorMessage: null
}

let draftQueueSeq = 0
function nextUniqueDraftQueueItemId(): string {
	draftQueueSeq += 1
	return `q-item-${Date.now()}-${draftQueueSeq}`
}

const DESKTOP_TUTOR_MEDIA_QUERY = "(min-width: 768px)"

function subscribeDesktopViewport(callback: () => void): () => void {
	if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
		return () => {}
	}
	const media = window.matchMedia(DESKTOP_TUTOR_MEDIA_QUERY)
	media.addEventListener("change", callback)
	return () => {
		media.removeEventListener("change", callback)
	}
}

function getDesktopViewportSnapshot(): boolean {
	if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
		return true
	}
	return window.matchMedia(DESKTOP_TUTOR_MEDIA_QUERY).matches
}

export type ByokExerciseIntakeMode =
	| "fast_paste"
	| "file_import"
	| "manual_structured"

export type { TutorFollowUpTurn } from "@ahademy/domain"

export interface TutorQueueQuestionItem {
	readonly queueItemId: string
	readonly threadId: TutorThreadId
	readonly subject: TutorSubjectScope
	readonly conceptId?: ConceptId | undefined
	readonly label: string
	readonly sectionLabel: string
	readonly studentQuestion: string
	readonly studentAttemptMarkdown: string
	readonly followUpDraft: string
	readonly examQuestion?: ExamQuestion | undefined
	readonly referenceSolutionMarkdown?: string | undefined
	readonly attachments: ReadonlyArray<ByokQuestionAttachment>
	readonly breakdown: ByokHomeworkBreakdown | null
	readonly unlockedHintCount: number
	readonly isSolutionRevealed: boolean
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly modelSelectionByProvider?:
		| Partial<Readonly<Record<ByokProviderKind, ByokModelSelection>>>
		| undefined
	readonly activeProvider?: ByokProviderKind | undefined
	readonly modelSelectionExplicit?: boolean | undefined
}

export interface ByokHomeworkSolverDrawerProps {
	readonly mode?: "drawer" | "page" | undefined
	readonly initialProvider?: ByokProviderKind | undefined
	readonly initialIntakeMode?: ByokExerciseIntakeMode | undefined
	readonly initialCustomModels?:
		| Partial<Readonly<Record<ByokProviderKind, ReadonlyArray<string>>>>
		| undefined
	readonly initialLocalBaseUrls?:
		| Partial<Readonly<Record<ByokProviderKind, string>>>
		| undefined
	readonly initialImportCandidates?:
		| ReadonlyArray<ImportedExerciseCandidate>
		| undefined
	readonly conceptId?: ConceptId | undefined
	readonly conceptPack?: ConceptPack | undefined
	readonly availableConceptPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly onSelectConceptId?: ((conceptId: string) => void) | undefined
	readonly examQuestion?: ExamQuestion | undefined
	readonly referenceSolutionMarkdown?: string | undefined
	readonly coachingStyle?: TutorCoachingStyle | undefined
	readonly initialQuestion?: string | undefined
	readonly initialStudentAttempt?: string | undefined
	readonly initialBreakdown?: ByokHomeworkBreakdown | undefined
	readonly initialFollowUpMessages?:
		| ReadonlyArray<TutorFollowUpTurn>
		| undefined
	readonly onShareAnalogy?:
		| ((analogy: {
				readonly title: string
				readonly bodyMarkdown: string
		  }) => void)
		| undefined
	readonly onBackToLearn?: (() => void) | undefined
	readonly onOpenStudioPage?: (() => void) | undefined
	readonly activeStudioTool?: StudyStudioTabSchema | undefined
	readonly onFocusStudioTool?:
		| ((tool: "whiteboard" | "mindmap") => void)
		| undefined
	readonly onOpenFullPageTutor?: (() => void) | undefined
	readonly onCloseDrawer?: (() => void) | undefined
	readonly defaultProviderSettingsOpen?: boolean | undefined
	readonly httpClient?: HttpClient.HttpClient | undefined
	readonly providerConfigMachine?: ProviderConfigMachineBridge | undefined
}

type ManualQuestionVariant =
	| "multiple_choice"
	| "true_false_cluster"
	| "short_response"

interface ManualStructuredDraftState {
	readonly questionType: ManualQuestionVariant
	readonly prompt: string
	readonly choices: readonly [string, string, string, string]
	readonly correctIndex: 0 | 1 | 2 | 3
	readonly statementTruthValues: readonly [boolean, boolean, boolean, boolean]
	readonly expectedNumeric: string
	readonly tolerance: string
	readonly explanation: string
}

const INITIAL_MANUAL_DRAFT: ManualStructuredDraftState = {
	questionType: "multiple_choice",
	prompt: "",
	choices: ["", "", "", ""],
	correctIndex: 0,
	statementTruthValues: [true, false, true, false],
	expectedNumeric: "0",
	tolerance: "0.01",
	explanation: ""
}

const ALL_PROVIDERS: ReadonlyArray<ByokProviderKind> = BYOK_PROVIDER_IDS

const CHOICE_LETTERS = ["A", "B", "C", "D"] as const
const STATEMENT_LETTERS = ["a", "b", "c", "d"] as const

const resolveSuggestionShortcutIndex = (
	event: {
		readonly key: string
		readonly code?: string | undefined
		readonly altKey: boolean
		readonly ctrlKey: boolean
		readonly metaKey: boolean
	},
	allowBareDigits: boolean
): number | null => {
	if (event.ctrlKey || event.metaKey) {
		return null
	}
	const digitFromKey =
		event.key === "1"
			? 0
			: event.key === "2"
				? 1
				: event.key === "3"
					? 2
					: null
	const digitFromCode =
		event.code === "Digit1"
			? 0
			: event.code === "Digit2"
				? 1
				: event.code === "Digit3"
					? 2
					: null
	if (event.altKey) {
		return digitFromKey ?? digitFromCode
	}
	if (allowBareDigits) {
		return digitFromKey
	}
	return null
}

const createDefaultTutorQueueItem = (input: {
	readonly queueItemId: string
	readonly subject?: TutorSubjectScope | undefined
	readonly conceptId?: ConceptId | undefined
	readonly label: string
	readonly sectionLabel: string
	readonly studentQuestion?: string | undefined
	readonly studentAttemptMarkdown?: string | undefined
	readonly followUpDraft?: string | undefined
	readonly examQuestion?: ExamQuestion | undefined
	readonly referenceSolutionMarkdown?: string | undefined
	readonly breakdown?: ByokHomeworkBreakdown | null | undefined
	readonly followUpMessages?: ReadonlyArray<TutorFollowUpTurn> | undefined
	readonly stickyModelSelectionByProvider: Partial<
		Readonly<Record<ByokProviderKind, ByokModelSelection>>
	>
	readonly stickyActiveProvider: ByokProviderKind
}): TutorQueueQuestionItem => {
	const resolvedBreakdown = input.breakdown ?? null
	return applyStickyModelSelectionToTutorThread<TutorQueueQuestionItem>(
		{
			queueItemId: input.queueItemId,
			threadId: TutorThreadId.makeUnsafe(`ahademy-byok-${input.queueItemId}`),
			subject: input.subject ?? "general",
			...(input.conceptId !== undefined ? { conceptId: input.conceptId } : {}),
			label: input.label,
			sectionLabel: input.sectionLabel,
			studentQuestion: input.studentQuestion ?? "",
			studentAttemptMarkdown: input.studentAttemptMarkdown ?? "",
			followUpDraft: input.followUpDraft ?? "",
			...(input.examQuestion !== undefined
				? { examQuestion: input.examQuestion }
				: {}),
			...(input.referenceSolutionMarkdown !== undefined
				? { referenceSolutionMarkdown: input.referenceSolutionMarkdown }
				: {}),
			attachments: [],
			breakdown: resolvedBreakdown,
			unlockedHintCount:
				resolvedBreakdown?.socraticHints !== undefined
					? Math.max(1, resolvedBreakdown.socraticHints.length)
					: 1,
			isSolutionRevealed: resolvedBreakdown !== null,
			followUpMessages: input.followUpMessages ?? []
		},
		input.stickyModelSelectionByProvider,
		input.stickyActiveProvider
	)
}

const deriveThreadTitleFromPrompt = (
	promptText: string,
	fallbackLabel: string
): string => {
	const cleaned = promptText.replace(/\s+/g, " ").trim()
	if (cleaned.length === 0) {
		return fallbackLabel
	}
	return cleaned.length > 48 ? `${cleaned.slice(0, 48).trimEnd()}…` : cleaned
}

const hydrateQueueFromPersistedStore = (input: {
	readonly persistedStore: PersistedTutorThreadStoreState | null
	readonly initialQueueItem: TutorQueueQuestionItem
	readonly hasPersistedInitialContent: boolean
	readonly hasExternalHandoff: boolean
	readonly initialQuestion: string
	readonly initialStudentAttempt?: string | undefined
	readonly initialCoachingDraft: string
	readonly examQuestion?: ExamQuestion | undefined
	readonly referenceSolutionMarkdown?: string | undefined
	readonly initialBreakdown?: ByokHomeworkBreakdown | undefined
	readonly initialFollowUpMessages?:
		| ReadonlyArray<TutorFollowUpTurn>
		| undefined
}): ReadonlyArray<TutorQueueQuestionItem> => {
	const hydratedThreads: Array<TutorQueueQuestionItem> =
		input.persistedStore && input.persistedStore.threads.length > 0
			? input.persistedStore.threads
					.map((tItem) => ({
						...tItem,
						followUpMessages: sanitizePersistedFollowUpMessages(
							tItem.followUpMessages
						)
					}))
					.filter((tItem) => isPersistedTutorThread(tItem))
					.map((tItem) => ({
						queueItemId: tItem.queueItemId,
						threadId:
							tItem.threadId ??
							TutorThreadId.makeUnsafe(`ahademy-byok-${tItem.queueItemId}`),
						subject: tItem.subject ?? "general",
						...(tItem.conceptId !== undefined
							? { conceptId: tItem.conceptId }
							: {}),
						label: tItem.label,
						sectionLabel: tItem.sectionLabel,
						studentQuestion: tItem.studentQuestion,
						studentAttemptMarkdown: tItem.studentAttemptMarkdown,
						followUpDraft: tItem.followUpDraft ?? "",
						...(tItem.examQuestion !== undefined
							? { examQuestion: tItem.examQuestion }
							: {}),
						...(tItem.referenceSolutionMarkdown !== undefined
							? { referenceSolutionMarkdown: tItem.referenceSolutionMarkdown }
							: {}),
						attachments: tItem.attachments,
						breakdown: tItem.breakdown,
						unlockedHintCount: tItem.unlockedHintCount,
						isSolutionRevealed: tItem.isSolutionRevealed,
						followUpMessages: tItem.followUpMessages,
						...(tItem.modelSelectionByProvider !== undefined
							? { modelSelectionByProvider: tItem.modelSelectionByProvider }
							: {}),
						...(tItem.activeProvider !== undefined
							? { activeProvider: tItem.activeProvider }
							: {}),
						...(tItem.modelSelectionExplicit !== undefined
							? { modelSelectionExplicit: tItem.modelSelectionExplicit }
							: {})
					}))
			: []

	const existingIndex = input.hasExternalHandoff
		? hydratedThreads.findIndex(
				(item) => item.queueItemId === input.initialQueueItem.queueItemId
			)
		: -1

	if (existingIndex >= 0) {
		return hydratedThreads.map((item, idx) =>
			idx === existingIndex
				? {
						...item,
						studentQuestion:
							input.initialQuestion.trim().length > 0
								? input.initialQuestion
								: item.studentQuestion,
						studentAttemptMarkdown:
							input.initialStudentAttempt !== undefined &&
							input.initialStudentAttempt.trim().length > 0
								? input.initialStudentAttempt
								: item.studentAttemptMarkdown,
						followUpDraft:
							input.initialCoachingDraft.trim().length > 0
								? input.initialCoachingDraft
								: item.followUpDraft,
						...(input.examQuestion !== undefined
							? { examQuestion: input.examQuestion }
							: {}),
						...(input.referenceSolutionMarkdown !== undefined
							? { referenceSolutionMarkdown: input.referenceSolutionMarkdown }
							: {}),
						...(input.initialBreakdown !== undefined
							? {
									breakdown: input.initialBreakdown,
									unlockedHintCount:
										input.initialBreakdown.socraticHints !== undefined
											? Math.max(1, input.initialBreakdown.socraticHints.length)
											: 1,
									isSolutionRevealed: true
								}
							: {}),
						...(input.initialFollowUpMessages !== undefined
							? { followUpMessages: input.initialFollowUpMessages }
							: {})
					}
				: item
		)
	}

	if (input.hasPersistedInitialContent) {
		return [...hydratedThreads, input.initialQueueItem]
	}

	return hydratedThreads
}

const buildStudentTutorContextFromItem = (
	item: TutorQueueQuestionItem,
	overrides: {
		readonly studentQuestion: string
		readonly conceptId?: ConceptId | undefined
		readonly conceptPack?: ConceptPack | undefined
		readonly coachingStyle?: TutorCoachingStyle | undefined
	}
): StudentTutorContext => ({
	studentQuestion: overrides.studentQuestion,
	subject: item.subject,
	...(item.studentAttemptMarkdown.trim().length > 0
		? { studentAttemptMarkdown: item.studentAttemptMarkdown }
		: {}),
	...(overrides.conceptId !== undefined
		? { conceptId: overrides.conceptId }
		: item.conceptId !== undefined
			? { conceptId: item.conceptId }
			: {}),
	...(overrides.conceptPack !== undefined
		? { conceptPack: overrides.conceptPack }
		: {}),
	...(item.examQuestion !== undefined
		? { examQuestion: item.examQuestion }
		: {}),
	...(item.referenceSolutionMarkdown !== undefined
		? { referenceSolutionMarkdown: item.referenceSolutionMarkdown }
		: {}),
	...(overrides.coachingStyle !== undefined
		? { coachingStyle: overrides.coachingStyle }
		: {}),
	...(item.attachments.length > 0 ? { attachments: item.attachments } : {})
})

const resolveProviderStatusTone = (
	targetProvider: ByokProviderKind,
	probe: ByokProviderProbeResult | undefined,
	hasKey: boolean
): "ready" | "error" | "warn" => {
	if (probe !== undefined) {
		if (probe.status === "ready") {
			return "ready"
		}
		if (probe.status === "model_missing" || probe.status === "rate_limited") {
			return "warn"
		}
		return "error"
	}
	if (!doesByokProviderRequireApiKey(targetProvider)) {
		return "warn"
	}
	return hasKey ? "ready" : "warn"
}

const providerStatusDotClass = (tone: "ready" | "error" | "warn"): string =>
	tone === "ready"
		? "bg-emerald-500"
		: tone === "error"
			? "bg-destructive"
			: "bg-amber-500"

interface ByokImportPickerModalProps {
	readonly importCandidates: ReadonlyArray<ImportedExerciseCandidate>
	readonly filteredCandidates: ReadonlyArray<ImportedExerciseCandidate>
	readonly selectedCandidateIds: ReadonlyArray<string>
	readonly importFilterQuery: string
	readonly byokMessages: I18nMessages["byok"]
	readonly onFilterQueryChange: (next: string) => void
	readonly onToggleCandidateSelection: (
		candidateId: string,
		checked: boolean
	) => void
	readonly onImportSingle: (candidate: ImportedExerciseCandidate) => void
	readonly onImportBatch: (
		candidates: ReadonlyArray<ImportedExerciseCandidate>
	) => void
	readonly onCancel: () => void
}

function ByokImportPickerModal({
	importCandidates,
	filteredCandidates,
	selectedCandidateIds,
	importFilterQuery,
	byokMessages,
	onFilterQueryChange,
	onToggleCandidateSelection,
	onImportSingle,
	onImportBatch,
	onCancel
}: ByokImportPickerModalProps) {
	const selectedCandidateIdSet = useMemo(
		() => new Set(selectedCandidateIds),
		[selectedCandidateIds]
	)

	return (
		<div
			data-slot="byok-import-picker"
			className="space-y-3 rounded border-2 border-primary-border bg-muted/30 p-3 elevate elevate-primary"
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div>
					<p className="text-xs font-bold">
						{byokMessages.pickerDetectedHeadingFormat(importCandidates.length)}
					</p>
					<p className="text-xs text-muted-foreground">
						{byokMessages.pickerDescription}
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-1.5">
					<Button
						type="button"
						size="xs"
						variant="default"
						data-slot="byok-import-selected-questions"
						onClick={() =>
							onImportBatch(
								importCandidates.filter((cand) =>
									selectedCandidateIdSet.has(cand.candidateId)
								)
							)
						}
					>
						{byokMessages.pickerImportSelectedButtonFormat(
							selectedCandidateIds.length
						)}
					</Button>
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="byok-import-all-questions"
						onClick={() => onImportBatch(importCandidates)}
					>
						{byokMessages.pickerImportAllButtonFormat(importCandidates.length)}
					</Button>
					<Button type="button" size="xs" variant="ghost" onClick={onCancel}>
						{byokMessages.pickerCancelButton}
					</Button>
				</div>
			</div>

			<Input
				value={importFilterQuery}
				onChange={(e) => onFilterQueryChange(e.target.value)}
				placeholder={byokMessages.pickerFilterPlaceholder}
				className="h-8 text-xs"
			/>

			<div className="max-h-56 space-y-2 overflow-y-auto pr-1">
				{filteredCandidates.map((cand) => {
					const isChecked = selectedCandidateIdSet.has(cand.candidateId)
					return (
						<div
							key={cand.candidateId}
							className="flex flex-wrap items-start justify-between gap-2 rounded border border-border bg-background p-2.5 text-xs"
						>
							<div className="flex flex-1 items-start gap-2">
								<Checkbox
									checked={isChecked}
									aria-label={cand.label}
									onCheckedChange={(checked) =>
										onToggleCandidateSelection(
											cand.candidateId,
											checked === true
										)
									}
									className="mt-0.5"
								/>
								<div className="space-y-1">
									<div className="flex flex-wrap items-center gap-1.5">
										<span className="font-semibold">{cand.label}</span>
										<Badge variant="outline">{cand.sectionLabel}</Badge>
									</div>
									<p className="line-clamp-2 text-muted-foreground">
										{cand.promptMarkdown}
									</p>
								</div>
							</div>
							<Button
								type="button"
								size="xs"
								variant="outline"
								data-slot="byok-import-single-question"
								onClick={() => onImportSingle(cand)}
							>
								{byokMessages.pickerSolveSingleButton}
							</Button>
						</div>
					)
				})}
			</div>
		</div>
	)
}

interface ByokManualQuestionBuilderPanelProps {
	readonly manualDraft: ManualStructuredDraftState
	readonly byokMessages: I18nMessages["byok"]
	readonly examMessages: I18nMessages["exam"]
	readonly onChangeDraft: (
		updater: (prev: ManualStructuredDraftState) => ManualStructuredDraftState
	) => void
	readonly onLoadManualQuestion: () => void
}

function ByokManualQuestionBuilderPanel({
	manualDraft,
	byokMessages,
	examMessages,
	onChangeDraft,
	onLoadManualQuestion
}: ByokManualQuestionBuilderPanelProps) {
	const { locale } = useI18n()
	return (
		<div
			data-slot="byok-manual-question-builder"
			className="space-y-3 rounded bg-muted/30 p-3"
		>
			<div className="grid gap-2 sm:grid-cols-2">
				<div className="space-y-1">
					<label htmlFor="byok-manual-qtype" className="text-xs font-medium">
						{byokMessages.manualFormatLabel}
					</label>
					<Select.Root
						value={manualDraft.questionType}
						onValueChange={(next) => {
							if (
								next === "multiple_choice" ||
								next === "true_false_cluster" ||
								next === "short_response"
							) {
								onChangeDraft((prev) => ({
									...prev,
									questionType: next
								}))
							}
						}}
					>
						<Select.Trigger
							id="byok-manual-qtype"
							aria-label={byokMessages.manualFormatLabel}
							className="w-full text-xs font-semibold"
						>
							<Select.Value>
								{manualDraft.questionType === "multiple_choice"
									? byokMessages.manualTypeMcqLabel
									: manualDraft.questionType === "true_false_cluster"
										? byokMessages.manualTypeTfLabel
										: byokMessages.manualTypeShortLabel}
							</Select.Value>
							<Select.Icon />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										<Select.Item value="multiple_choice">
											<Select.ItemText>
												{byokMessages.manualTypeMcqLabel}
											</Select.ItemText>
											<Select.ItemIndicator>✓</Select.ItemIndicator>
										</Select.Item>
										<Select.Item value="true_false_cluster">
											<Select.ItemText>
												{byokMessages.manualTypeTfLabel}
											</Select.ItemText>
											<Select.ItemIndicator>✓</Select.ItemIndicator>
										</Select.Item>
										<Select.Item value="short_response">
											<Select.ItemText>
												{byokMessages.manualTypeShortLabel}
											</Select.ItemText>
											<Select.ItemIndicator>✓</Select.ItemIndicator>
										</Select.Item>
									</Select.List>
								</Select.Popup>
							</Select.Positioner>
						</Select.Portal>
					</Select.Root>
				</div>

				{manualDraft.questionType === "multiple_choice" && (
					<div className="space-y-1">
						<label
							htmlFor="byok-manual-correct-choice"
							className="text-xs font-medium"
						>
							{byokMessages.manualCorrectChoiceLabel}
						</label>
						<Select.Root
							value={String(manualDraft.correctIndex)}
							onValueChange={(next) => {
								const idx = Number(next)
								if (idx === 0 || idx === 1 || idx === 2 || idx === 3) {
									onChangeDraft((prev) => ({
										...prev,
										correctIndex: idx
									}))
								}
							}}
						>
							<Select.Trigger
								id="byok-manual-correct-choice"
								data-slot="byok-manual-correct-choice-select"
								aria-label={byokMessages.manualCorrectChoiceLabel}
								className="w-full text-xs font-semibold"
							>
								<Select.Value>
									{CHOICE_LETTERS[manualDraft.correctIndex]}
								</Select.Value>
								<Select.Icon />
							</Select.Trigger>
							<Select.Portal>
								<Select.Positioner>
									<Select.Popup>
										<Select.List>
											{CHOICE_LETTERS.map((letter, idx) => (
												<Select.Item key={letter} value={String(idx)}>
													<Select.ItemText>{letter}</Select.ItemText>
													<Select.ItemIndicator>✓</Select.ItemIndicator>
												</Select.Item>
											))}
										</Select.List>
									</Select.Popup>
								</Select.Positioner>
							</Select.Portal>
						</Select.Root>
					</div>
				)}
			</div>

			<LazyStemMarkdownEditor
				docId="byok-manual-prompt"
				variant="composer"
				deferUntilFocus
				locale={locale}
				value={manualDraft.prompt}
				onChange={(nextPrompt) =>
					onChangeDraft((prev) => ({
						...prev,
						prompt: nextPrompt
					}))
				}
				placeholder={byokMessages.manualPromptPlaceholder}
				ariaLabel={byokMessages.manualPromptPlaceholder}
				fallbackRows={2}
			/>

			{manualDraft.questionType === "multiple_choice" ? (
				<div className="grid gap-2 sm:grid-cols-2">
					{CHOICE_LETTERS.map((letter, idx) => (
						<Input
							key={letter}
							value={manualDraft.choices[idx] ?? ""}
							onChange={(e) => {
								const nextVal = e.target.value
								onChangeDraft((prev) => {
									const nextChoices: [string, string, string, string] = [
										...prev.choices
									]
									nextChoices[idx as 0 | 1 | 2 | 3] = nextVal
									return { ...prev, choices: nextChoices }
								})
							}}
							placeholder={byokMessages.manualChoicePlaceholderFormat(letter)}
							className="h-8 text-xs"
						/>
					))}
				</div>
			) : manualDraft.questionType === "true_false_cluster" ? (
				<div className="grid gap-2 sm:grid-cols-2">
					{STATEMENT_LETTERS.map((letter, idx) => {
						const slotIndex = idx as 0 | 1 | 2 | 3
						const isTrue = manualDraft.statementTruthValues[slotIndex]
						return (
							<InputGroup key={letter}>
								<InputGroup.Input
									value={manualDraft.choices[slotIndex]}
									onChange={(e) => {
										const nextVal = e.target.value
										onChangeDraft((prev) => {
											const nextChoices: [string, string, string, string] = [
												...prev.choices
											]
											nextChoices[slotIndex] = nextVal
											return { ...prev, choices: nextChoices }
										})
									}}
									placeholder={byokMessages.manualStatementPlaceholderFormat(
										letter
									)}
									className="h-8 py-1 text-xs"
								/>
								<InputGroup.Button
									type="button"
									data-slot="byok-manual-statement-truth-toggle"
									aria-pressed={isTrue}
									onClick={() =>
										onChangeDraft((prev) => {
											const nextTruth: [boolean, boolean, boolean, boolean] = [
												...prev.statementTruthValues
											]
											nextTruth[slotIndex] = !nextTruth[slotIndex]
											return {
												...prev,
												statementTruthValues: nextTruth
											}
										})
									}
									className={
										isTrue
											? "bg-primary/15 text-foreground hover:not-disabled:bg-primary/25"
											: "text-muted-foreground"
									}
								>
									{isTrue ? examMessages.trueButton : examMessages.falseButton}
								</InputGroup.Button>
							</InputGroup>
						)
					})}
				</div>
			) : (
				<div className="grid gap-2 sm:grid-cols-2">
					<Input
						inputMode="decimal"
						value={manualDraft.expectedNumeric}
						onChange={(e) =>
							onChangeDraft((prev) => ({
								...prev,
								expectedNumeric: e.target.value
							}))
						}
						placeholder={byokMessages.manualExpectedNumericPlaceholder}
						className="h-8 text-xs"
					/>
					<Input
						inputMode="decimal"
						value={manualDraft.tolerance}
						onChange={(e) =>
							onChangeDraft((prev) => ({
								...prev,
								tolerance: e.target.value
							}))
						}
						placeholder={byokMessages.manualTolerancePlaceholder}
						className="h-8 text-xs"
					/>
				</div>
			)}

			<LazyStemMarkdownEditor
				docId="byok-manual-explanation"
				variant="inline"
				locale={locale}
				value={manualDraft.explanation}
				onChange={(nextExplanation) =>
					onChangeDraft((prev) => ({
						...prev,
						explanation: nextExplanation
					}))
				}
				placeholder={byokMessages.manualExplanationPlaceholder}
				ariaLabel={byokMessages.manualExplanationPlaceholder}
			/>

			<Button
				type="button"
				size="xs"
				variant="secondary"
				onClick={onLoadManualQuestion}
			>
				{byokMessages.manualLoadButton}
			</Button>
		</div>
	)
}

export interface ByokCanvasActionSummary {
	readonly kind: "whiteboard" | "mindmap"
	readonly count?: number | undefined
	readonly conceptId: string
}

export interface ByokFollowUpChatCardProps {
	readonly resetKey: string
	readonly variant?: "card" | "canvas" | undefined
	readonly headerSlot?: ReactNode | undefined
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly followUpDraft: string
	readonly suggestedFollowUps: ReadonlyArray<string>
	readonly isSendingFollowUp: boolean
	readonly streamingTurnId?: string | null | undefined
	readonly isDrawingOnCanvas?: boolean | undefined
	readonly lastCanvasAction?: ByokCanvasActionSummary | null | undefined
	readonly onUndoCanvasAction?: (() => void) | undefined
	readonly onViewInStudio?: (() => void) | undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly locale?: "vi" | "en" | undefined
	readonly provider?: ByokProviderKind | undefined
	readonly selectedModel?: string | undefined
	readonly availableModels?: ReadonlyArray<CustomByokModelEntry> | undefined
	readonly modelsByProvider?:
		| Readonly<Record<ByokProviderKind, ReadonlyArray<CustomByokModelEntry>>>
		| undefined
	readonly connectionProbeByProvider?:
		| Partial<Readonly<Record<ByokProviderKind, ByokProviderProbeResult>>>
		| undefined
	readonly hasKeyByProvider?:
		| Partial<Readonly<Record<ByokProviderKind, boolean>>>
		| undefined
	readonly hasConfiguredAuth?: boolean | undefined
	readonly onSelectProvider?:
		| ((next: ByokProviderKind, explicitModel?: string) => void)
		| undefined
	readonly onSelectModel?: ((next: string) => void) | undefined
	readonly onOpenProviderSettings?: (() => void) | undefined
	readonly onSelectLocalSkill?:
		| ((skill: LocalTutorSkillDefinition) => void)
		| undefined
	readonly includeStudioSkills?: boolean | undefined
	readonly studioSkillTools?: ReadonlyArray<StudyStudioTabSchema> | undefined
	readonly onFollowUpDraftChange: (nextDraft: string) => void
	readonly onRewindFollowUpTurn: (targetUserMessageId: string) => void
	readonly onSendFollowUp: (overrideQuestion?: string) => Promise<void> | void
	readonly onStopStreaming?: (() => void) | undefined
	readonly attachments?: ReadonlyArray<ByokQuestionAttachment> | undefined
	readonly onRemoveAttachment?: ((attachmentId: string) => void) | undefined
	readonly onUploadImageFile?: ((file: File) => void) | undefined
	readonly onUploadExerciseFile?: ((file: File) => void) | undefined
	readonly onOpenStructuredBuilder?: (() => void) | undefined
	readonly onGenerateBreakdown?: (() => void) | undefined
	readonly isGeneratingBreakdown?: boolean | undefined
	readonly enabledProviders?:
		| Readonly<Record<ByokProviderKind, boolean>>
		| undefined
	readonly composerOverlaySlot?: ReactNode | undefined
}

interface FollowUpComposerLocalState {
	readonly activeMinimapTurnId: string | null
	readonly hoveredMinimapTurnId: string | null
	readonly promptHistoryState: TutorPromptHistoryState
	readonly highlightedSkillIndex: number
	readonly dismissedSkillRangeStart: number | null
	readonly modelPickerOpen: boolean
	readonly attachMenuOpen: boolean
	readonly richStemEditorOpen: boolean
	readonly pickerProvider: ByokProviderKind | null
	readonly modelSearchQuery: string
	readonly highlightedModelIndex: number
}

const INITIAL_FOLLOWUP_COMPOSER_STATE: FollowUpComposerLocalState = {
	activeMinimapTurnId: null,
	hoveredMinimapTurnId: null,
	promptHistoryState: {
		cursorIndex: null,
		savedLiveDraft: ""
	},
	highlightedSkillIndex: 0,
	dismissedSkillRangeStart: null,
	modelPickerOpen: false,
	attachMenuOpen: false,
	richStemEditorOpen: false,
	pickerProvider: null,
	modelSearchQuery: "",
	highlightedModelIndex: 0
}

function ByokFollowUpChatCardBody({
	variant = "card",
	headerSlot,
	followUpMessages,
	followUpDraft,
	suggestedFollowUps,
	isSendingFollowUp,
	streamingTurnId,
	isDrawingOnCanvas = false,
	lastCanvasAction = null,
	onUndoCanvasAction,
	onViewInStudio,
	byokMessages,
	locale = "vi",
	provider,
	selectedModel,
	availableModels,
	modelsByProvider,
	connectionProbeByProvider,
	hasKeyByProvider,
	hasConfiguredAuth = true,
	onSelectProvider,
	onSelectModel,
	onOpenProviderSettings,
	onSelectLocalSkill,
	includeStudioSkills = false,
	studioSkillTools,
	onFollowUpDraftChange,
	onRewindFollowUpTurn,
	onSendFollowUp,
	onStopStreaming,
	attachments,
	onRemoveAttachment,
	onUploadImageFile,
	onUploadExerciseFile,
	onOpenStructuredBuilder,
	onGenerateBreakdown,
	isGeneratingBreakdown = false,
	enabledProviders,
	composerOverlaySlot
}: Omit<ByokFollowUpChatCardProps, "resetKey">) {
	const composerUid = useId()
	const [localState, setLocalState] = useState<FollowUpComposerLocalState>(
		INITIAL_FOLLOWUP_COMPOSER_STATE
	)
	const {
		activeMinimapTurnId,
		hoveredMinimapTurnId,
		promptHistoryState,
		highlightedSkillIndex,
		dismissedSkillRangeStart,
		modelPickerOpen,
		attachMenuOpen,
		richStemEditorOpen,
		pickerProvider,
		modelSearchQuery,
		highlightedModelIndex
	} = localState
	const timelineContainerRef = useRef<HTMLDivElement | null>(null)
	const followUpInputRef = useRef<HTMLTextAreaElement | null>(null)
	const mathCaretRafRef = useRef<number | null>(null)
	const modelSearchInputRef = useRef<HTMLInputElement | null>(null)
	const providerRailRef = useRef<HTMLDivElement | null>(null)
	const imageFileInputRef = useRef<HTMLInputElement | null>(null)
	const exerciseFileInputRef = useRef<HTMLInputElement | null>(null)
	const suppressNextLineBreakRef = useRef(false)
	const attachComposerContainer = useCallback((node: HTMLDivElement | null) => {
		if (node === null && mathCaretRafRef.current !== null) {
			cancelAnimationFrame(mathCaretRafRef.current)
			mathCaretRafRef.current = null
		}
	}, [])

	const minimapItems = deriveTutorTimelineMinimapItems(followUpMessages)
	const resolvedActiveMinimapTurnId =
		(activeMinimapTurnId !== null &&
		minimapItems.some((item) => item.userMessageId === activeMinimapTurnId)
			? activeMinimapTurnId
			: minimapItems[minimapItems.length - 1]?.userMessageId) ?? null
	const activeMinimapIndex = minimapItems.findIndex(
		(item) => item.userMessageId === resolvedActiveMinimapTurnId
	)
	const previewMinimapItem =
		minimapItems.find(
			(item) =>
				item.userMessageId ===
				(hoveredMinimapTurnId ?? resolvedActiveMinimapTurnId)
		) ??
		minimapItems[minimapItems.length - 1] ??
		null

	const workspaceCopy = MESSAGES[locale].tutorWorkspace
	const activeSkillTrigger = detectComposerSkillTrigger(followUpDraft)
	const matchingSkills =
		activeSkillTrigger !== null
			? filterLocalTutorSkills(activeSkillTrigger.query, {
					includeStudioSkills,
					...(studioSkillTools !== undefined
						? { studioTools: studioSkillTools }
						: {})
				})
			: []
	const isSkillMenuOpen =
		activeSkillTrigger !== null &&
		activeSkillTrigger.rangeStart !== dismissedSkillRangeStart &&
		matchingSkills.length > 0
	const clampedSkillIndex =
		matchingSkills.length > 0
			? Math.max(0, Math.min(matchingSkills.length - 1, highlightedSkillIndex))
			: 0
	const draftSkills = extractInlineTutorSkills(followUpDraft)

	const handlePickSkill = (skill: LocalTutorSkillDefinition) => {
		const trigger = activeSkillTrigger ?? {
			query: "",
			rangeStart: followUpDraft.length,
			rangeEnd: followUpDraft.length
		}
		const applied = applyComposerSkillSelection(
			followUpDraft,
			trigger,
			skill.id
		)
		setLocalState((prev) => ({
			...prev,
			highlightedSkillIndex: 0,
			dismissedSkillRangeStart: null
		}))
		onFollowUpDraftChange(applied.text)
		onSelectLocalSkill?.(skill)
		followUpInputRef.current?.focus()
	}

	const handleSelectMinimapTurn = (userMessageId: string) => {
		setLocalState((prev) => ({
			...prev,
			activeMinimapTurnId: userMessageId
		}))
		const container = timelineContainerRef.current
		if (!container) {
			return
		}
		const targetEl = container.querySelector<HTMLElement>(
			`[data-followup-turn-id="${userMessageId}"]`
		)
		targetEl?.scrollIntoView?.({ behavior: "smooth", block: "nearest" })
	}

	const handleTimelineScroll = () => {
		const container = timelineContainerRef.current
		if (!container) {
			return
		}
		const turnNodes = container.querySelectorAll<HTMLElement>(
			"[data-followup-turn-id]"
		)
		if (turnNodes.length === 0) {
			return
		}
		const scrollTop = container.scrollTop
		const containerTop = container.offsetTop
		let matchedTurnId: string | null = null
		for (const node of turnNodes) {
			const turnId = node.getAttribute("data-followup-turn-id")
			if (!turnId) {
				continue
			}
			const relativeTop = node.offsetTop - containerTop
			if (relativeTop <= scrollTop + 24) {
				matchedTurnId = turnId
			} else if (matchedTurnId === null) {
				matchedTurnId = turnId
				break
			} else {
				break
			}
		}
		if (matchedTurnId !== null && matchedTurnId !== activeMinimapTurnId) {
			setLocalState((prev) => ({
				...prev,
				activeMinimapTurnId: matchedTurnId
			}))
		}
	}

	const triggerSendFollowUp = (overrideQuestion?: string) => {
		setLocalState((prev) => ({
			...prev,
			activeMinimapTurnId: null,
			promptHistoryState: { cursorIndex: null, savedLiveDraft: "" },
			highlightedSkillIndex: 0,
			dismissedSkillRangeStart: null
		}))
		void onSendFollowUp(overrideQuestion)
	}

	const handleRewindClick = (targetUserMessageId: string) => {
		const rewound = rewindTutorFollowUpToMessage({
			followUpMessages,
			targetUserMessageId,
			currentDraft: followUpDraft
		})
		if (rewound === null) {
			return
		}
		setLocalState((prev) => ({
			...prev,
			activeMinimapTurnId: null,
			promptHistoryState: {
				cursorIndex: null,
				savedLiveDraft: rewound.displacedDraft ?? ""
			},
			highlightedSkillIndex: 0,
			dismissedSkillRangeStart: null
		}))
		onRewindFollowUpTurn(targetUserMessageId)
		followUpInputRef.current?.focus()
	}

	const handleRootKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
		if (isSendingFollowUp || suggestedFollowUps.length === 0) {
			return
		}
		const target = e.target as HTMLElement | null
		const isEditableTarget =
			target?.tagName === "INPUT" ||
			target?.tagName === "TEXTAREA" ||
			target?.isContentEditable === true
		const shortcutIdx = resolveSuggestionShortcutIndex(e, !isEditableTarget)
		if (shortcutIdx === null) {
			return
		}
		const chosen = suggestedFollowUps[shortcutIdx]
		if (chosen !== undefined) {
			e.preventDefault()
			triggerSendFollowUp(chosen)
		}
	}

	const messagesAndSuggestionsNode = (
		<>
			{followUpMessages.length > 0 && (
				<div className="space-y-3">
					<div className="flex items-stretch gap-3">
						{minimapItems.length > 0 && (
							<nav
								data-slot="byok-followup-minimap"
								aria-label={byokMessages.followupMinimapAria}
								className="flex shrink-0 flex-col items-center justify-between gap-1 rounded bg-muted/30 px-1.5 py-2"
							>
								<button
									type="button"
									data-slot="byok-followup-minimap-prev"
									aria-label={byokMessages.followupMinimapPrevButton}
									title={byokMessages.followupMinimapPrevButton}
									disabled={activeMinimapIndex <= 0}
									onClick={() => {
										const prevItem =
											minimapItems[Math.max(0, activeMinimapIndex - 1)]
										if (prevItem !== undefined) {
											handleSelectMinimapTurn(prevItem.userMessageId)
										}
									}}
									className="rounded px-1 py-0.5 text-[10px] font-bold text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground disabled:opacity-40"
								>
									↑
								</button>
								<div className="relative flex flex-1 flex-col items-center justify-center gap-1.5 py-1">
									<div
										aria-hidden="true"
										className="pointer-events-none absolute inset-y-1 w-px bg-border"
									/>
									{minimapItems.map((item) => {
										const isActive =
											resolvedActiveMinimapTurnId === item.userMessageId
										return (
											<button
												key={item.id}
												type="button"
												data-slot="byok-followup-minimap-dot"
												data-turn-id={item.userMessageId}
												data-active={isActive ? "true" : "false"}
												aria-label={byokMessages.followupMinimapTurnLabelFormat(
													item.turnNumber
												)}
												title={`${byokMessages.followupMinimapTurnLabelFormat(item.turnNumber)}: ${item.userText}`}
												onClick={() =>
													handleSelectMinimapTurn(item.userMessageId)
												}
												onMouseEnter={() =>
													setLocalState((prev) => ({
														...prev,
														hoveredMinimapTurnId: item.userMessageId
													}))
												}
												onMouseLeave={() =>
													setLocalState((prev) => ({
														...prev,
														hoveredMinimapTurnId: null
													}))
												}
												onFocus={() =>
													setLocalState((prev) => ({
														...prev,
														hoveredMinimapTurnId: item.userMessageId
													}))
												}
												onBlur={() =>
													setLocalState((prev) => ({
														...prev,
														hoveredMinimapTurnId: null
													}))
												}
												className={`relative z-10 flex h-4 w-4 items-center justify-center rounded-full border text-[9px] font-bold transition-transform duration-150 ease-out ${
													isActive
														? "scale-110 border-primary bg-primary text-primary-foreground"
														: "border-border bg-background text-muted-foreground hover:border-primary/60 hover:text-foreground"
												}`}
											>
												{item.turnNumber}
											</button>
										)
									})}
								</div>
								<button
									type="button"
									data-slot="byok-followup-minimap-next"
									aria-label={byokMessages.followupMinimapNextButton}
									title={byokMessages.followupMinimapNextButton}
									disabled={
										activeMinimapIndex < 0 ||
										activeMinimapIndex >= minimapItems.length - 1
									}
									onClick={() => {
										const nextItem =
											minimapItems[
												Math.min(
													minimapItems.length - 1,
													activeMinimapIndex + 1
												)
											]
										if (nextItem !== undefined) {
											handleSelectMinimapTurn(nextItem.userMessageId)
										}
									}}
									className="rounded px-1 py-0.5 text-[10px] font-bold text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground disabled:opacity-40"
								>
									↓
								</button>
							</nav>
						)}

						<div
							ref={timelineContainerRef}
							data-slot="byok-followup-timeline"
							onScroll={handleTimelineScroll}
							className={
								variant === "canvas"
									? "flex-1 space-y-4 text-xs sm:text-sm"
									: "max-h-72 flex-1 space-y-3 overflow-y-auto overscroll-y-contain pr-1 text-xs"
							}
						>
							{followUpMessages.map((msg) => {
								const msgSkills =
									msg.role === "user"
										? extractInlineTutorSkills(msg.content)
										: []
								const isUser = msg.role === "user"
								return (
									<div
										key={msg.id}
										{...(isUser ? { "data-followup-turn-id": msg.id } : {})}
										className={
											isUser
												? "ml-auto max-w-[88%] rounded bg-primary/10 px-3.5 py-2.5"
												: "space-y-1.5 py-1"
										}
									>
										<div className="mb-1 flex flex-wrap items-center justify-between gap-2">
											<div className="flex flex-wrap items-center gap-1.5">
												<p className="text-[11px] font-semibold text-muted-foreground">
													{isUser
														? byokMessages.followupYouLabel
														: "Ahademy AI Tutor"}
												</p>
												{msgSkills.map((sk) => (
													<Badge
														key={sk.id}
														variant="secondary"
														data-slot="composer-active-skill-chip"
														className="text-[10px]"
													>
														{sk.mentionToken}
													</Badge>
												))}
											</div>
											{isUser && (
												<Button
													type="button"
													size="xs"
													variant="ghost"
													data-slot="byok-followup-rewind-button"
													onClick={() => handleRewindClick(msg.id)}
												>
													{byokMessages.followupRewindButton}
												</Button>
											)}
											{!isUser && streamingTurnId === msg.id && (
												<span
													data-slot="byok-streaming-indicator"
													className="text-[11px] font-medium text-primary"
												>
													{byokMessages.streamingIndicator}
												</span>
											)}
										</div>
										<StemMarkdownRenderer
											markdown={msg.content}
											isStreaming={streamingTurnId === msg.id}
										/>
									</div>
								)
							})}
						</div>
					</div>

					{previewMinimapItem !== null && (
						<div
							data-slot="byok-followup-minimap-preview"
							className="rounded bg-muted/35 px-3 py-2 text-xs"
						>
							<div className="flex items-center justify-between gap-2">
								<span className="font-semibold text-primary">
									{byokMessages.followupMinimapTurnLabelFormat(
										previewMinimapItem.turnNumber
									)}
								</span>
								<span className="truncate font-medium">
									{previewMinimapItem.userText}
								</span>
							</div>
							<p className="mt-0.5 line-clamp-1 text-muted-foreground">
								{previewMinimapItem.assistantText ||
									byokMessages.followupMinimapAwaitingReply}
							</p>
						</div>
					)}
				</div>
			)}

			{!isSendingFollowUp && suggestedFollowUps.length > 0 && (
				<div
					data-slot="byok-followup-suggestions"
					className="space-y-2 pt-1"
				>
					<p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
						{byokMessages.followupSuggestionsLabel}
					</p>
					<div className="flex flex-col gap-1.5">
						{suggestedFollowUps.map((suggestion, idx) => (
							<div
								key={suggestion}
								className="group flex items-center justify-between gap-2 rounded bg-muted/35 px-3 py-2 text-xs transition-colors duration-150 ease-out hover:bg-muted/70"
							>
								<button
									type="button"
									data-slot="byok-followup-suggestion-chip"
									disabled={isSendingFollowUp}
									onClick={() => {
										triggerSendFollowUp(suggestion)
									}}
									className="flex min-w-0 flex-1 items-baseline gap-2.5 text-left font-medium text-foreground transition-colors duration-150 hover:text-primary disabled:opacity-50"
								>
									<span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-muted-foreground">
										{idx + 1}
									</span>
									<span className="leading-snug">{suggestion}</span>
								</button>
								<Button
									type="button"
									size="xs"
									variant="ghost"
									data-slot="byok-followup-suggestion-insert"
									disabled={isSendingFollowUp}
									className="shrink-0 text-muted-foreground hover:text-foreground"
									onClick={() => {
										const displacedDraft =
											promptHistoryState.savedLiveDraft.trim().length > 0
												? promptHistoryState.savedLiveDraft
												: followUpDraft.trim().length > 0 &&
													  followUpDraft.trim() !== suggestion.trim()
													? followUpDraft
													: ""
										onFollowUpDraftChange(suggestion)
										setLocalState((prev) => ({
											...prev,
											promptHistoryState: {
												cursorIndex: null,
												savedLiveDraft: displacedDraft
											}
										}))
										followUpInputRef.current?.focus()
									}}
								>
									{byokMessages.followupSuggestionInsertButton}
								</Button>
							</div>
						))}
					</div>
				</div>
			)}
		</>
	)

	const activePickerProvider: ByokProviderKind =
		pickerProvider ?? provider ?? "gemini"
	const activeProviderModels: ReadonlyArray<CustomByokModelEntry> =
		modelsByProvider?.[activePickerProvider] ??
		(activePickerProvider === provider && availableModels !== undefined
			? availableModels
			: BYOK_PROVIDER_CATALOG[activePickerProvider].builtInModels)
	const normalizedModelSearch = modelSearchQuery.trim().toLowerCase()
	const filteredPickerModels =
		normalizedModelSearch.length === 0
			? activeProviderModels
			: activeProviderModels.filter(
					(modelOption) =>
						modelOption.slug.toLowerCase().includes(normalizedModelSearch) ||
						modelOption.label.toLowerCase().includes(normalizedModelSearch) ||
						BYOK_PROVIDER_CATALOG[activePickerProvider].label
							.toLowerCase()
							.includes(normalizedModelSearch)
				)
	const activeProviderTone =
		provider !== undefined
			? resolveProviderStatusTone(
					provider,
					connectionProbeByProvider?.[provider],
					hasKeyByProvider?.[provider] ?? hasConfiguredAuth
				)
			: hasConfiguredAuth
				? "ready"
				: "warn"
	const hasDraftText = followUpDraft.trim().length > 0
	const skillMenuId = `${composerUid}-skill-menu`
	const activeSkillOptionId =
		isSkillMenuOpen && matchingSkills[clampedSkillIndex] !== undefined
			? `${composerUid}-skill-opt-${matchingSkills[clampedSkillIndex].id}`
			: undefined
	const modelListId = `${composerUid}-model-list`
	const clampedModelIndex =
		filteredPickerModels.length > 0
			? Math.max(
					0,
					Math.min(filteredPickerModels.length - 1, highlightedModelIndex)
				)
			: 0
	const activeModelOption = filteredPickerModels[clampedModelIndex]
	const activeModelOptionId =
		activeModelOption !== undefined
			? `${composerUid}-model-opt-${activePickerProvider}-${activeModelOption.slug}`
			: undefined

	const handleSelectPickerModelOption = (modelSlug: string) => {
		if (onSelectProvider === undefined || onSelectModel === undefined) {
			return
		}
		if (activePickerProvider !== provider) {
			onSelectProvider(activePickerProvider, modelSlug)
		} else {
			onSelectModel(modelSlug)
		}
		setLocalState((prev) => ({
			...prev,
			modelPickerOpen: false,
			pickerProvider: null,
			modelSearchQuery: "",
			highlightedModelIndex: 0
		}))
	}

	const visiblePickerProviders = ALL_PROVIDERS.filter(
		(provId) => enabledProviders?.[provId] !== false || provId === provider
	)
	const focusProviderTabAt = (nextIndex: number) => {
		const count = visiblePickerProviders.length
		if (count === 0) {
			return
		}
		const clamped = ((nextIndex % count) + count) % count
		const nextProv = visiblePickerProviders[clamped]
		if (nextProv === undefined) {
			return
		}
		setLocalState((prev) => ({
			...prev,
			pickerProvider: nextProv,
			modelSearchQuery: "",
			highlightedModelIndex: 0
		}))
		const tabs =
			providerRailRef.current?.querySelectorAll<HTMLButtonElement>(
				'[role="tab"]'
			)
		tabs?.[clamped]?.focus()
	}

	const hasAttachMenuActions =
		onUploadImageFile !== undefined ||
		onUploadExerciseFile !== undefined ||
		onOpenStructuredBuilder !== undefined ||
		onGenerateBreakdown !== undefined

	const composerNode = (
		<div
			ref={attachComposerContainer}
			data-slot="tutor-chat-composer"
			className="relative space-y-1.5"
		>
			{composerOverlaySlot !== undefined && composerOverlaySlot !== null && (
				<div className="mb-2">{composerOverlaySlot}</div>
			)}

			{onUploadImageFile !== undefined && (
				<input
					ref={imageFileInputRef}
					type="file"
					accept="image/png,image/jpeg,image/webp,image/gif"
					aria-label={workspaceCopy.attachImageAction}
					className="hidden"
					onChange={(e) => {
						const imgFile = e.target.files?.[0]
						if (imgFile) {
							onUploadImageFile(imgFile)
						}
						e.currentTarget.value = ""
					}}
				/>
			)}

			{onUploadExerciseFile !== undefined && (
				<input
					ref={exerciseFileInputRef}
					type="file"
					accept=".pdf,.docx,.txt,.md"
					aria-label={workspaceCopy.importFileAction}
					className="hidden"
					onChange={(e) => {
						const exerciseFile = e.target.files?.[0]
						if (exerciseFile) {
							onUploadExerciseFile(exerciseFile)
						}
						e.currentTarget.value = ""
					}}
				/>
			)}
			<UiEditorTriggerListbox
				open={isSkillMenuOpen}
				inline
				id={skillMenuId}
				optionIdPrefix={`${composerUid}-skill-opt`}
				dataSlot="composer-skill-menu"
				itemDataSlot="composer-skill-option"
				ariaLabel={workspaceCopy.skillMenuTitle}
				header={workspaceCopy.skillMenuTitle}
				className="absolute right-0 bottom-full left-0 z-30 mb-2"
				items={matchingSkills}
				activeIndex={clampedSkillIndex}
				getItemKey={(skill) => skill.id}
				getItemAttributes={(skill) => ({ "data-skill-id": skill.id })}
				onActiveIndexChange={(idx) =>
					setLocalState((prev) => ({
						...prev,
						highlightedSkillIndex: idx
					}))
				}
				onSelect={handlePickSkill}
				renderItem={(skill) => (
					<>
						<span className="shrink-0 font-mono font-bold text-primary">
							{skill.mentionToken}
						</span>
						<span className="shrink-0 font-semibold">{skill.label[locale]}</span>
						<span className="min-w-0 flex-1 truncate text-[11px] text-muted-foreground">
							{skill.description[locale]}
						</span>
						<span className="shrink-0 text-[10px] font-medium text-muted-foreground">
							{skill.kind === "studio"
								? workspaceCopy.skillKindStudioBadge
								: workspaceCopy.skillKindCoachingBadge}
						</span>
					</>
				)}
			/>

			{draftSkills.length > 0 && (
				<div
					data-slot="composer-active-skills"
					className="flex flex-wrap items-center gap-1.5"
				>
					{draftSkills.map((skill) => (
						<Badge
							key={skill.id}
							variant="secondary"
							data-slot="composer-active-skill-chip"
							className="text-[11px]"
						>
							{skill.mentionToken} · {skill.label[locale]}
						</Badge>
					))}
				</div>
			)}

			<div
				data-slot="tutor-composer-surface"
				className="rounded border-2 border-border bg-background elevate transition-[color,background-color,border-color,box-shadow] duration-150 ease-out focus-within:border-primary-border focus-within:elevate-primary"
			>
				{attachments !== undefined && attachments.length > 0 && (
					<div
						data-slot="byok-question-attachments"
						className="flex flex-wrap items-center gap-1.5 border-b-2 border-border px-3 py-2"
					>
						{attachments.map((att) => (
							<Badge
								key={att.attachmentId}
								variant="secondary"
								className="flex items-center gap-1.5 text-[11px]"
							>
								<span className="max-w-[12rem] truncate">{att.fileName}</span>
								{onRemoveAttachment !== undefined && (
									<button
										type="button"
										aria-label={byokMessages.pickerCancelButton}
										onClick={() => onRemoveAttachment(att.attachmentId)}
										className="text-xs font-bold hover:text-destructive"
									>
										×
									</button>
								)}
							</Badge>
						))}
					</div>
				)}
				{richStemEditorOpen ? (
					<div className="px-2 pt-2 pb-1">
						<LazyStemMarkdownEditor
							docId={`byok-followup-${composerUid}`}
							dataSlot="byok-followup-rich-editor"
							variant="composer"
							deferUntilFocus={false}
							locale={locale}
							submitOnEnter
							ariaLabel={byokMessages.followupTitle}
							placeholder={byokMessages.followupPlaceholder}
							value={followUpDraft}
							onChange={(nextDraft) => {
								onFollowUpDraftChange(nextDraft)
							}}
							onSubmit={() => {
								if (!isSendingFollowUp) {
									triggerSendFollowUp()
								}
							}}
						/>
					</div>
				) : (
					<>
						<textarea
							ref={followUpInputRef}
							data-slot="byok-followup-input"
							role="combobox"
							aria-autocomplete="list"
							aria-label={byokMessages.followupTitle}
							aria-expanded={isSkillMenuOpen}
							aria-controls={isSkillMenuOpen ? skillMenuId : undefined}
							aria-activedescendant={activeSkillOptionId}
							rows={2}
							value={followUpDraft}
							onChange={(e) => {
								const nextDraft = e.target.value
								const nextTrigger = detectComposerSkillTrigger(nextDraft)
								setLocalState((prev) => ({
									...prev,
									promptHistoryState: {
										cursorIndex: null,
										savedLiveDraft: ""
									},
									highlightedSkillIndex: 0,
									dismissedSkillRangeStart:
										nextTrigger !== null &&
										nextTrigger.rangeStart === prev.dismissedSkillRangeStart
											? prev.dismissedSkillRangeStart
											: null
								}))
								onFollowUpDraftChange(nextDraft)
							}}
							onBeforeInput={(e) => {
								const nativeInput = e.nativeEvent as InputEvent
								if (
									suppressNextLineBreakRef.current &&
									(nativeInput.inputType === "insertLineBreak" ||
										nativeInput.data === "\n" ||
										nativeInput.data === "\r")
								) {
									suppressNextLineBreakRef.current = false
									e.preventDefault()
								}
							}}
							onKeyUp={() => {
								suppressNextLineBreakRef.current = false
							}}
							onKeyDown={(e) => {
								suppressNextLineBreakRef.current = false
								if (isSkillMenuOpen && !e.nativeEvent.isComposing) {
									if (e.key === "Escape") {
										e.preventDefault()
										e.stopPropagation()
										setLocalState((prev) => ({
											...prev,
											dismissedSkillRangeStart: activeSkillTrigger.rangeStart
										}))
										return
									}
									if (e.key === "ArrowDown") {
										e.preventDefault()
										setLocalState((prev) => ({
											...prev,
											highlightedSkillIndex:
												(clampedSkillIndex + 1) % matchingSkills.length
										}))
										return
									}
									if (e.key === "ArrowUp") {
										e.preventDefault()
										setLocalState((prev) => ({
											...prev,
											highlightedSkillIndex:
												(clampedSkillIndex - 1 + matchingSkills.length) %
												matchingSkills.length
										}))
										return
									}
									if (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey)) {
										const chosenSkill =
											matchingSkills[clampedSkillIndex] ?? matchingSkills[0]
										if (chosenSkill !== undefined) {
											if (e.key === "Enter") {
												suppressNextLineBreakRef.current = true
											}
											e.preventDefault()
											handlePickSkill(chosenSkill)
											return
										}
									}
								}
								const shortcutIdx = resolveSuggestionShortcutIndex(e, false)
								if (shortcutIdx !== null && !isSendingFollowUp) {
									const chosen = suggestedFollowUps[shortcutIdx]
									if (chosen !== undefined) {
										e.preventDefault()
										e.stopPropagation()
										triggerSendFollowUp(chosen)
										return
									}
								}
								if (
									e.key === "Enter" &&
									!e.shiftKey &&
									!e.nativeEvent.isComposing
								) {
									suppressNextLineBreakRef.current = true
									e.preventDefault()
									if (!isSendingFollowUp) {
										triggerSendFollowUp()
									}
									return
								}
								if (e.key === "ArrowUp" || e.key === "ArrowDown") {
									const selStart = e.currentTarget.selectionStart ?? 0
									const selEnd =
										e.currentTarget.selectionEnd ?? followUpDraft.length
									const isOnBoundaryLine =
										e.key === "ArrowUp"
											? !followUpDraft.slice(0, selStart).includes("\n")
											: !followUpDraft.slice(selEnd).includes("\n")
									if (!isOnBoundaryLine) {
										return
									}
									const stepped = stepTutorPromptHistory({
										followUpMessages,
										currentDraft: followUpDraft,
										state: promptHistoryState,
										direction: e.key === "ArrowUp" ? "up" : "down"
									})
									if (stepped !== null) {
										e.preventDefault()
										setLocalState((prev) => ({
											...prev,
											promptHistoryState: stepped.nextState
										}))
										onFollowUpDraftChange(stepped.nextDraft)
									}
								}
							}}
							placeholder={byokMessages.followupPlaceholder}
							className="block max-h-40 min-h-[4.25rem] w-full resize-none bg-transparent px-3.5 pt-3 pb-1.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
						/>

						{hasRenderableMath(followUpDraft) && (
							<div
								data-slot="composer-live-math-preview"
								className="mx-3 mb-1.5 rounded-sm border border-primary-border/40 bg-primary/5 px-2.5 py-1.5 text-xs text-foreground"
							>
								<StemMarkdownRenderer markdown={followUpDraft} />
							</div>
						)}
					</>
				)}

				<div
					data-slot="composer-controls-bar"
					className="flex items-center justify-between gap-2 px-3 pt-1 pb-2.5"
				>
					<div className="flex min-w-0 items-center gap-1.5">
						{!richStemEditorOpen ? (
							<InlineMathQuickPicker
								dataSlot="composer-math-palette-trigger"
								side="top"
								onInsertLatex={(snippet) => {
									insertSnippetAtInputCursor(
										followUpInputRef,
										mathCaretRafRef,
										followUpDraft,
										snippet,
										onFollowUpDraftChange
									)
								}}
							/>
						) : null}
						<Button
							type="button"
							size="xs"
							variant={richStemEditorOpen ? "default" : "ghost"}
							data-slot="composer-rich-stem-toggle"
							aria-pressed={richStemEditorOpen}
							aria-label={MESSAGES[locale].editor.insertMathAria}
							title={MESSAGES[locale].editor.insertMathAria}
							className="h-9 min-w-9 sm:h-8 px-2 font-mono text-[11px]"
							onClick={() =>
								setLocalState((prev) => ({
									...prev,
									richStemEditorOpen: !prev.richStemEditorOpen
								}))
							}
						>
							LaTeX
						</Button>
						{hasAttachMenuActions && (
							<Popover.Root
								open={attachMenuOpen}
								onOpenChange={(nextOpen) =>
									setLocalState((prev) => ({
										...prev,
										attachMenuOpen: nextOpen
									}))
								}
							>
								<Popover.Trigger
									type="button"
									data-slot="composer-attach-trigger"
									aria-label={workspaceCopy.attachMenuAria}
									title={workspaceCopy.attachMenuAria}
									className="inline-flex size-8 shrink-0 items-center justify-center rounded border-2 border-transparent text-muted-foreground transition-colors duration-150 ease-out hover:bg-accent hover:text-accent-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-border data-popup-open:border-primary-border data-popup-open:bg-background data-popup-open:text-foreground data-open:border-primary-border data-open:bg-background data-open:text-foreground"
								>
									<Paperclip className="size-3.5" aria-hidden="true" />
								</Popover.Trigger>
								<Popover.Portal>
									<Popover.Positioner
										side="top"
										align="start"
										sideOffset={8}
										className="isolate z-[100] outline-none"
									>
										<Popover.Popup
											data-slot="composer-attach-popover"
											onKeyDown={(event) => {
												if (event.key === "Escape") {
													event.stopPropagation()
												}
											}}
											className="w-60 p-1.5"
										>
											<p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
												{workspaceCopy.attachMenuTitle}
											</p>
											<div className="space-y-0.5">
												{onUploadImageFile !== undefined && (
													<button
														type="button"
														data-slot="composer-attach-image-btn"
														onClick={() => {
															setLocalState((prev) => ({
																...prev,
																attachMenuOpen: false
															}))
															imageFileInputRef.current?.click()
														}}
														className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-xs font-medium text-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground"
													>
														<Image
															className="size-3.5 shrink-0 text-muted-foreground"
															aria-hidden="true"
														/>
														<span className="truncate">
															{workspaceCopy.attachImageAction}
														</span>
													</button>
												)}
												{onUploadExerciseFile !== undefined && (
													<button
														type="button"
														data-slot="composer-attach-file-btn"
														onClick={() => {
															setLocalState((prev) => ({
																...prev,
																attachMenuOpen: false
															}))
															exerciseFileInputRef.current?.click()
														}}
														className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-xs font-medium text-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground"
													>
														<FileText
															className="size-3.5 shrink-0 text-muted-foreground"
															aria-hidden="true"
														/>
														<span className="truncate">
															{workspaceCopy.importFileAction}
														</span>
													</button>
												)}
												{onOpenStructuredBuilder !== undefined && (
													<button
														type="button"
														data-slot="composer-attach-manual-btn"
														onClick={() => {
															setLocalState((prev) => ({
																...prev,
																attachMenuOpen: false
															}))
															onOpenStructuredBuilder()
														}}
														className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-xs font-medium text-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground"
													>
														<ListChecks
															className="size-3.5 shrink-0 text-muted-foreground"
															aria-hidden="true"
														/>
														<span className="truncate">
															{workspaceCopy.manualBuilderAction}
														</span>
													</button>
												)}
												{onGenerateBreakdown !== undefined && (
													<button
														type="button"
														data-slot="composer-attach-breakdown-btn"
														disabled={isGeneratingBreakdown}
														onClick={() => {
															setLocalState((prev) => ({
																...prev,
																attachMenuOpen: false
															}))
															onGenerateBreakdown()
														}}
														className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-xs font-medium text-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
													>
														<Sparkles
															className="size-3.5 shrink-0 text-primary"
															aria-hidden="true"
														/>
														<span className="truncate">
															{workspaceCopy.analyzeBreakdownAction}
														</span>
													</button>
												)}
											</div>
										</Popover.Popup>
									</Popover.Positioner>
								</Popover.Portal>
							</Popover.Root>
						)}

						{provider !== undefined &&
							selectedModel !== undefined &&
							availableModels !== undefined &&
							onSelectProvider !== undefined &&
							onSelectModel !== undefined && (
								<div
									data-slot="composer-provider-model-picker"
									className="flex min-w-0 items-center gap-1.5"
								>
									<Popover.Root
										open={modelPickerOpen}
										onOpenChange={(nextOpen) => {
											const initialModels =
												modelsByProvider?.[provider] ?? availableModels
											const currentIdx = Math.max(
												0,
												initialModels.findIndex(
													(entry) => entry.slug === selectedModel
												)
											)
											setLocalState((prev) => ({
												...prev,
												modelPickerOpen: nextOpen,
												pickerProvider: nextOpen ? provider : null,
												modelSearchQuery: "",
												highlightedModelIndex: nextOpen ? currentIdx : 0
											}))
										}}
									>
										<Popover.Trigger
											type="button"
											data-slot="composer-model-picker-trigger"
											aria-label={`${byokMessages.modelLabel}: ${BYOK_PROVIDER_CATALOG[provider].label} ${selectedModel}`}
											className={buttonVariants({
												variant: "ghost",
												size: "xs",
												className:
													"group h-8 max-w-[10.5rem] gap-1.5 px-2 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-primary-border data-popup-open:bg-accent data-popup-open:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground sm:max-w-[16.5rem]"
											})}
										>
											<span
												aria-hidden="true"
												className={`inline-block size-2 shrink-0 rounded-full ${providerStatusDotClass(activeProviderTone)}`}
											/>
											<AiProviderIcon
												provider={provider}
												className="size-3.5 shrink-0"
											/>
											<span className="truncate font-mono text-[11px]">
												{selectedModel}
											</span>
											<ChevronDown className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 ease-out group-data-popup-open:rotate-180 group-data-open:rotate-180" />
										</Popover.Trigger>
										<Popover.Portal>
											<Popover.Positioner
												side="top"
												align="start"
												sideOffset={8}
												className="isolate z-[100] outline-none"
											>
												<Popover.Popup
													initialFocus={modelSearchInputRef}
													data-slot="composer-model-picker-popover"
													onKeyDown={(event) => {
														if (event.key === "Escape") {
															event.stopPropagation()
														}
													}}
													className="w-[22.5rem] max-w-[calc(100vw-2rem)] overflow-hidden p-0"
												>
													<div className="flex h-[18rem] max-h-[60vh]">
														<div
															ref={providerRailRef}
															role="tablist"
															aria-orientation="vertical"
															aria-label={byokMessages.providerLabel}
															data-slot="composer-model-picker-provider-rail"
															className="flex w-11 shrink-0 flex-col items-center gap-1.5 border-r-2 border-border bg-muted/35 py-2"
														>
															{visiblePickerProviders.map((provId, provIndex) => {
																const isRailActive =
																	provId === activePickerProvider
																const provTone = resolveProviderStatusTone(
																	provId,
																	connectionProbeByProvider?.[provId],
																	hasKeyByProvider?.[provId] ?? false
																)
																return (
																	<button
																		key={provId}
																		id={`${modelListId}-tab-${provId}`}
																		type="button"
																		role="tab"
																		tabIndex={isRailActive ? 0 : -1}
																		aria-selected={isRailActive}
																		aria-controls={`${modelListId}-panel`}
																		data-slot="composer-model-picker-provider-tab"
																		data-provider={provId}
																		aria-label={
																			BYOK_PROVIDER_CATALOG[provId].label
																		}
																		title={BYOK_PROVIDER_CATALOG[provId].label}
																		onKeyDown={(event) => {
																			if (event.key === "ArrowDown") {
																				event.preventDefault()
																				focusProviderTabAt(provIndex + 1)
																			} else if (event.key === "ArrowUp") {
																				event.preventDefault()
																				focusProviderTabAt(provIndex - 1)
																			} else if (event.key === "Home") {
																				event.preventDefault()
																				focusProviderTabAt(0)
																			} else if (event.key === "End") {
																				event.preventDefault()
																				focusProviderTabAt(
																					visiblePickerProviders.length - 1
																				)
																			} else if (event.key === "ArrowRight") {
																				event.preventDefault()
																				modelSearchInputRef.current?.focus()
																			}
																		}}
																		onClick={() =>
																			setLocalState((prev) => ({
																				...prev,
																				pickerProvider: provId,
																				modelSearchQuery: "",
																				highlightedModelIndex: 0
																			}))
																		}
																		className={`relative flex size-8 items-center justify-center rounded-sm border-2 focus:outline-none focus-visible:border-primary-border focus-visible:elevate focus-visible:elevate-primary ${
																			isRailActive
																				? "border-primary-border bg-background text-foreground elevate elevate-primary"
																				: "border-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground"
																		}`}
																	>
																		<AiProviderIcon
																			provider={provId}
																			className="size-4"
																		/>
																		<span
																			aria-hidden="true"
																			className={`absolute right-0.5 bottom-0.5 size-1.5 rounded-full ${providerStatusDotClass(provTone)}`}
																		/>
																	</button>
																)
															})}
														</div>

														<div
															id={`${modelListId}-panel`}
															role="tabpanel"
															aria-labelledby={`${modelListId}-tab-${activePickerProvider}`}
															className="flex min-w-0 flex-1 flex-col bg-background"
														>
															<div className="flex items-center gap-2 border-b-2 border-border px-3 py-2">
																<Search
																	className="size-3.5 shrink-0 text-muted-foreground"
																	aria-hidden="true"
																/>
																<input
																	ref={modelSearchInputRef}
																	type="text"
																	role="combobox"
																	aria-label={
																		workspaceCopy.modelSearchPlaceholder
																	}
																	aria-expanded="true"
																	aria-autocomplete="list"
																	aria-controls={modelListId}
																	aria-activedescendant={activeModelOptionId}
																	data-slot="composer-model-picker-search"
																	value={modelSearchQuery}
																	onChange={(e) =>
																		setLocalState((prev) => ({
																			...prev,
																			modelSearchQuery: e.target.value,
																			highlightedModelIndex: 0
																		}))
																	}
																	onKeyDown={(e) => {
																		if (e.key === "ArrowDown") {
																			if (filteredPickerModels.length > 0) {
																				e.preventDefault()
																				setLocalState((prev) => ({
																					...prev,
																					highlightedModelIndex:
																						(clampedModelIndex + 1) %
																						filteredPickerModels.length
																				}))
																			}
																			return
																		}
																		if (e.key === "ArrowUp") {
																			if (filteredPickerModels.length > 0) {
																				e.preventDefault()
																				setLocalState((prev) => ({
																					...prev,
																					highlightedModelIndex:
																						(clampedModelIndex -
																							1 +
																							filteredPickerModels.length) %
																						filteredPickerModels.length
																				}))
																			}
																			return
																		}
																		if (
																			e.key === "Home" &&
																			filteredPickerModels.length > 0 &&
																			modelSearchQuery.length === 0
																		) {
																			e.preventDefault()
																			setLocalState((prev) => ({
																				...prev,
																				highlightedModelIndex: 0
																			}))
																			return
																		}
																		if (
																			e.key === "End" &&
																			filteredPickerModels.length > 0 &&
																			modelSearchQuery.length === 0
																		) {
																			e.preventDefault()
																			setLocalState((prev) => ({
																				...prev,
																				highlightedModelIndex:
																					filteredPickerModels.length - 1
																			}))
																			return
																		}
																		if (
																			e.key === "Enter" &&
																			activeModelOption !== undefined
																		) {
																			e.preventDefault()
																			handleSelectPickerModelOption(
																				activeModelOption.slug
																			)
																		}
																	}}
																	placeholder={
																		workspaceCopy.modelSearchPlaceholder
																	}
																	className="min-w-0 flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
																/>
															</div>

															{filteredPickerModels.length === 0 ? (
																<div
																	id={modelListId}
																	data-slot="composer-model-picker-list"
																	className="flex-1 overflow-y-auto overscroll-y-contain p-1.5"
																>
																	<p className="px-2.5 py-6 text-center text-xs text-muted-foreground">
																		{workspaceCopy.modelSearchEmpty}
																	</p>
																</div>
															) : (
																<UiEditorTriggerListbox
																	open={true}
																	inline={true}
																	id={modelListId}
																	ariaLabel={byokMessages.modelLabel}
																	dataSlot="composer-model-picker-list"
																	itemDataSlot="composer-model-picker-option"
																	optionIdPrefix={`${composerUid}-model-opt-${activePickerProvider}`}
																	items={filteredPickerModels}
																	activeIndex={clampedModelIndex}
																	getItemKey={(modelOption) => modelOption.slug}
																	getItemAttributes={(modelOption) => ({
																		"data-provider": activePickerProvider,
																		"data-model": modelOption.slug
																	})}
																	onActiveIndexChange={(nextIdx) =>
																		setLocalState((prev) => ({
																			...prev,
																			highlightedModelIndex: nextIdx
																		}))
																	}
																	onSelect={(modelOption) =>
																		handleSelectPickerModelOption(
																			modelOption.slug
																		)
																	}
																	className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain"
																	renderItem={(modelOption) => {
																		const isCurrentModel =
																			activePickerProvider === provider &&
																			modelOption.slug === selectedModel
																		return (
																			<>
																				<div className="min-w-0 flex-1">
																					<div className="flex items-center gap-1.5">
																						<p className="truncate text-xs font-semibold text-foreground">
																							{modelOption.label}
																						</p>
																						{(modelOption.isFree === true ||
																							modelOption.slug.endsWith(
																								":free"
																							)) && (
																							<Badge
																								variant="secondary"
																								className="shrink-0 px-1.5 py-0 text-[10px]"
																							>
																								{
																									workspaceCopy.providerFreeBadge
																								}
																							</Badge>
																						)}
																					</div>
																					<p className="flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
																						<AiProviderIcon
																							provider={activePickerProvider}
																							className="size-3 shrink-0"
																						/>
																						<span className="truncate">
																							{
																								BYOK_PROVIDER_CATALOG[
																									activePickerProvider
																								].label
																							}{" "}
																							· {modelOption.slug}
																						</span>
																					</p>
																				</div>
																				{isCurrentModel && (
																					<Check
																						className="size-3.5 shrink-0 text-primary"
																						aria-hidden="true"
																					/>
																				)}
																			</>
																		)
																	}}
																/>
															)}

															{onOpenProviderSettings !== undefined && (
																<div className="border-t-2 border-border bg-muted/20 px-2 py-1.5">
																	<button
																		type="button"
																		data-slot="composer-model-picker-open-settings"
																		onClick={() => {
																			setLocalState((prev) => ({
																				...prev,
																				modelPickerOpen: false,
																				pickerProvider: null,
																				modelSearchQuery: "",
																				highlightedModelIndex: 0
																			}))
																			onOpenProviderSettings()
																		}}
																		className="flex w-full items-center gap-1.5 rounded-sm px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-150 ease-out hover:bg-accent hover:text-accent-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
																	>
																		<SlidersHorizontal
																			className="size-3 shrink-0"
																			aria-hidden="true"
																		/>
																		<span className="truncate">
																			{workspaceCopy.configOpenSetupAction}
																		</span>
																	</button>
																</div>
															)}
														</div>
													</div>
												</Popover.Popup>
											</Popover.Positioner>
										</Popover.Portal>
									</Popover.Root>

									{onOpenProviderSettings !== undefined && (
										<>
											<span
												aria-hidden="true"
												className="h-4 w-px bg-border/80"
											/>
											<Button
												type="button"
												size="icon"
												variant="ghost"
												data-slot="composer-provider-settings-btn"
												aria-label={workspaceCopy.providerSetupToggleLabel}
												title={workspaceCopy.providerSetupToggleLabel}
												onClick={onOpenProviderSettings}
												className="size-8 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary-border"
											>
												<SlidersHorizontal className="size-3.5" />
											</Button>
										</>
									)}
								</div>
							)}
					</div>

					<div className="flex shrink-0 items-center gap-1.5">
						{isSendingFollowUp && onStopStreaming !== undefined ? (
							<Button
								type="button"
								size="icon"
								variant="destructive"
								data-slot="byok-stop-turn-button"
								aria-label={byokMessages.stopTurnButton}
								title={byokMessages.stopTurnButton}
								onClick={onStopStreaming}
								className="size-8 shrink-0"
							>
								<Square className="size-3 fill-current" />
								<span className="sr-only">
									{byokMessages.followupSendingButton}
								</span>
							</Button>
						) : (
							<Button
								type="button"
								size="icon"
								variant="outline"
								data-slot="byok-followup-send-button"
								disabled={isSendingFollowUp}
								aria-label={
									isSendingFollowUp
										? byokMessages.followupSendingButton
										: byokMessages.followupSendButton
								}
								title={
									isSendingFollowUp
										? byokMessages.followupSendingButton
										: byokMessages.followupSendButton
								}
								onClick={() => {
									triggerSendFollowUp()
								}}
								className={
									hasDraftText && !isSendingFollowUp
										? "size-8 shrink-0 border-primary bg-primary text-primary-foreground hover:not-disabled:bg-primary/90 hover:not-disabled:text-primary-foreground"
										: "size-8 shrink-0 text-muted-foreground hover:not-disabled:text-foreground"
								}
							>
								<ArrowUp className="size-4" />
								<span className="sr-only">
									{isSendingFollowUp
										? byokMessages.followupSendingButton
										: byokMessages.followupSendButton}
								</span>
							</Button>
						)}
					</div>
				</div>
			</div>

			<p
				data-slot="byok-followup-history-hint"
				className="px-1 text-right text-[11px] text-muted-foreground"
			>
				{byokMessages.followupHistoryHint} · {workspaceCopy.composerSkillHint}
			</p>
		</div>
	)

	const canvasActionBarNode =
		isDrawingOnCanvas || lastCanvasAction !== null ? (
			<div
				data-slot="byok-canvas-action-bar"
				className="flex flex-wrap items-center justify-between gap-2 rounded bg-muted/40 px-3 py-2 text-xs"
			>
				<div className="flex items-center gap-2">
					<span
						aria-hidden="true"
						className={`inline-block size-2 rounded-full ${
							isDrawingOnCanvas
								? "animate-pulse bg-primary"
								: "bg-emerald-500"
						}`}
					/>
					<span
						data-slot="byok-canvas-action-status"
						className="font-semibold text-foreground"
					>
						{isDrawingOnCanvas
							? byokMessages.canvasActionRunning
							: lastCanvasAction?.kind === "whiteboard"
								? byokMessages.canvasActionWhiteboardDrawnFormat(
										lastCanvasAction.count ?? 0
									)
								: byokMessages.canvasActionMindmapUpdated}
					</span>
				</div>
				{!isDrawingOnCanvas && lastCanvasAction !== null && (
					<ButtonGroup>
						{onUndoCanvasAction !== undefined && (
							<Button
								type="button"
								size="xs"
								variant="outline"
								data-slot="byok-canvas-action-undo"
								onClick={onUndoCanvasAction}
							>
								{byokMessages.canvasActionUndo}
							</Button>
						)}
						{onViewInStudio !== undefined && (
							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="byok-canvas-action-open-studio"
								onClick={onViewInStudio}
							>
								{byokMessages.canvasActionOpenStudio}
							</Button>
						)}
					</ButtonGroup>
				)}
			</div>
		) : null

	const isEmptyCanvas =
		followUpMessages.length === 0 &&
		suggestedFollowUps.length === 0 &&
		headerSlot === undefined &&
		canvasActionBarNode === null

	if (variant === "canvas") {
		const starterPrompts = [
			workspaceCopy.starterPrompt1,
			workspaceCopy.starterPrompt2,
			workspaceCopy.starterPrompt3
		]
		return (
			<div
				data-slot="byok-followup-chat"
				onKeyDown={handleRootKeyDown}
				className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background"
			>
				<UiChatScrollArea
					dataSlot="tutor-chat-scroll-viewport"
					jumpToLatestLabel={workspaceCopy.jumpToLatestLabel}
					className="flex flex-col overscroll-y-contain px-5 py-4"
				>
					{isEmptyCanvas ? (
						<div
							data-slot="tutor-chat-empty-state"
							className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-3 py-10 text-center"
						>
							<h2 className="text-base font-bold tracking-tight text-foreground">
								{workspaceCopy.emptyChatHeading}
							</h2>
							<p className="text-xs leading-relaxed text-muted-foreground">
								{workspaceCopy.emptyChatHint}
							</p>
							<div
								data-slot="tutor-starter-prompt-chips"
								className="mt-1 flex flex-wrap justify-center gap-2"
							>
								{starterPrompts.map((promptText) => (
									<Button
										key={promptText}
										type="button"
										size="xs"
										variant="secondary"
										data-slot="tutor-starter-prompt-chip"
										onClick={() => {
											onFollowUpDraftChange(promptText)
											followUpInputRef.current?.focus()
										}}
									>
										{promptText}
									</Button>
								))}
							</div>
						</div>
					) : (
						<div className="mx-auto w-full max-w-3xl space-y-5">
							{headerSlot}
							{messagesAndSuggestionsNode}
							{canvasActionBarNode}
						</div>
					)}
				</UiChatScrollArea>

				<div
					data-slot="tutor-chat-composer-dock"
					className="shrink-0 bg-background px-4 pt-1 pb-3 sm:px-5"
				>
					<div className="mx-auto max-w-3xl">{composerNode}</div>
				</div>
			</div>
		)
	}

	return (
		<div
			data-slot="byok-followup-chat"
			onKeyDown={handleRootKeyDown}
			className="flex flex-col overflow-hidden rounded border-2 border-border bg-background elevate"
		>
			{(headerSlot !== undefined ||
				followUpMessages.length > 0 ||
				suggestedFollowUps.length > 0 ||
				canvasActionBarNode !== null) && (
				<div className="space-y-3 p-4">
					{headerSlot}
					{messagesAndSuggestionsNode}
					{canvasActionBarNode}
				</div>
			)}
			<div
				data-slot="tutor-chat-composer-dock"
				className="bg-background px-4 py-3"
			>
				{composerNode}
			</div>
		</div>
	)
}

export function ByokFollowUpChatCard({
	resetKey,
	...props
}: ByokFollowUpChatCardProps) {
	return <ByokFollowUpChatCardBody key={resetKey} {...props} />
}

interface ByokUiSessionState {
	readonly showCopyablePrompt: boolean
	readonly probingProvider: ByokProviderKind | null
	readonly connectionProbeByProvider: Partial<
		Readonly<Record<ByokProviderKind, ByokProviderProbeResult>>
	>
	readonly bannerErrorMessage: string | null
	readonly bannerErrorProvider: ByokProviderKind | null
	readonly coachingStyleOverride: TutorCoachingStyle | undefined
	readonly drawingCanvasThreadIds: ReadonlySet<string>
	readonly lastCanvasAction: ByokCanvasActionSummary | null
	readonly draftThread: TutorQueueQuestionItem
	readonly providerSettingsDialogOpen: boolean
	readonly providerSettingsSelected: ByokProviderKind
	readonly isRefreshingAllProviders: boolean
	readonly hasCheckedAnyProvider: boolean
	readonly providerDialogModelSearch: string
	readonly showExerciseToolsPanel: boolean
	readonly expandedSubjectIds: ReadonlyArray<TutorSubjectScope>
	readonly lessonPickerOpen: boolean
	readonly pendingDeleteQueueItemId: string | null
}

export function ByokHomeworkSolverDrawer({
	mode = "drawer",
	initialProvider = "gemini",
	initialIntakeMode = "fast_paste",
	initialCustomModels,
	initialLocalBaseUrls,
	initialImportCandidates = [],
	conceptId,
	conceptPack,
	availableConceptPacks,
	onSelectConceptId,
	examQuestion,
	referenceSolutionMarkdown,
	coachingStyle,
	initialQuestion = "",
	initialStudentAttempt = "",
	initialBreakdown,
	initialFollowUpMessages,
	onShareAnalogy,
	onBackToLearn,
	onOpenStudioPage,
	activeStudioTool,
	onFocusStudioTool,
	onOpenFullPageTutor,
	onCloseDrawer,
	defaultProviderSettingsOpen = false,
	httpClient,
	providerConfigMachine = ProviderConfigMachineAtom
}: ByokHomeworkSolverDrawerProps) {
	const { locale, t } = useI18n()
	const atomRegistry = useAhademyAtomRegistry()
	const workspaceCopy = MESSAGES[locale].tutorWorkspace

	const configMachine = providerConfigMachine
	const configResult = useMachineResult(configMachine.result)
	const sendConfig = useAtomSet(configMachine.send)
	const configSnapshot = AsyncResult.isSuccess(configResult)
		? configResult.value
		: undefined
	const configState = configSnapshot?.value ?? DEFAULT_PROVIDER_CONFIG_SNAPSHOT
	const isConfigReady =
		configSnapshot !== undefined &&
		!ProviderConfigRoot.matches(configSnapshot, "Loading")

	const decodedPersistedStore = useMemo(
		() =>
			configState.tutorThreadStoreEncoded !== null &&
			configState.tutorThreadStoreEncoded.trim().length > 0
				? decodePersistedTutorThreadStore(configState.tutorThreadStoreEncoded)
				: null,
		[configState.tutorThreadStoreEncoded]
	)

	const resolvedInitialProvider =
		decodedPersistedStore?.stickyActiveProvider ?? initialProvider

	const [provider, setProvider] = useState<ByokProviderKind>(
		resolvedInitialProvider
	)

	const apiKey = configState.apiKeys[provider]
	const rememberKeyOnDevice = configState.rememberKeyOnDevice
	const customModels = configState.customModels[provider]
	const enabledProviders = configState.enabledProviders

	const customModelsMutatedRef = useRef<
		Partial<Record<ByokProviderKind, boolean>>
	>({})

	const mergeCustomModelsFor = (
		targetProvider: ByokProviderKind,
		stored: ReadonlyArray<string>
	): ReadonlyArray<string> => {
		if (customModelsMutatedRef.current[targetProvider] === true) {
			return stored
		}
		const seeded = initialCustomModels?.[targetProvider]
		if (seeded === undefined || seeded.length === 0) {
			return stored
		}
		if (stored.length === 0) {
			return readCustomByokModelEntries(seeded, targetProvider).map(
				(entry) => entry.slug
			)
		}
		return readCustomByokModelEntries(
			[...stored, ...seeded],
			targetProvider
		).map((entry) => entry.slug)
	}

	const readCustomModelsFor = (
		targetProvider: ByokProviderKind
	): ReadonlyArray<string> =>
		mergeCustomModelsFor(
			targetProvider,
			configState.customModels[targetProvider]
		)

	const effectiveCustomModels = mergeCustomModelsFor(provider, customModels)

	const [localBaseUrlDraftByProvider, setLocalBaseUrlDraftByProvider] =
		useState<Partial<Readonly<Record<ByokProviderKind, string>>>>({})

	const localBaseUrlByProvider: Readonly<Record<ByokProviderKind, string>> = {
		gemini:
			localBaseUrlDraftByProvider.gemini ??
			initialLocalBaseUrls?.gemini ??
			configState.baseUrls.gemini,
		openai:
			localBaseUrlDraftByProvider.openai ??
			initialLocalBaseUrls?.openai ??
			configState.baseUrls.openai,
		anthropic:
			localBaseUrlDraftByProvider.anthropic ??
			initialLocalBaseUrls?.anthropic ??
			configState.baseUrls.anthropic,
		openrouter:
			localBaseUrlDraftByProvider.openrouter ??
			initialLocalBaseUrls?.openrouter ??
			configState.baseUrls.openrouter,
		ollama:
			localBaseUrlDraftByProvider.ollama ??
			initialLocalBaseUrls?.ollama ??
			configState.baseUrls.ollama,
		lmstudio:
			localBaseUrlDraftByProvider.lmstudio ??
			initialLocalBaseUrls?.lmstudio ??
			configState.baseUrls.lmstudio
	}
	const [stickyModelSelectionByProvider, setStickyModelSelectionByProvider] =
		useState<Partial<Readonly<Record<ByokProviderKind, ByokModelSelection>>>>(
			() =>
				decodedPersistedStore?.stickyModelSelectionByProvider ?? {
					[resolvedInitialProvider]: createByokModelSelection(
						resolvedInitialProvider
					)
				}
		)
	const [selectedModel, setSelectedModel] = useState<string>(() => {
		const stickyForInitial =
			decodedPersistedStore?.stickyModelSelectionByProvider?.[
				resolvedInitialProvider
			]?.model
		return resolveSelectableByokModel(
			resolvedInitialProvider,
			stickyForInitial,
			readCustomModelsFor(resolvedInitialProvider)
		)
	})
	const [customModelDraft, setCustomModelDraft] = useState("")

	const [intakeMode, setIntakeMode] =
		useState<ByokExerciseIntakeMode>(initialIntakeMode)

	const hasPersistedInitialContent =
		initialBreakdown !== undefined ||
		(initialFollowUpMessages !== undefined &&
			initialFollowUpMessages.length > 0)

	const hasExternalHandoff =
		initialQuestion.trim().length > 0 ||
		examQuestion !== undefined ||
		hasPersistedInitialContent

	const initialQueueItemId = examQuestion
		? `q-item-${examQuestion.questionId}`
		: nextUniqueDraftQueueItemId()

	const initialCoachingDraft =
		examQuestion !== undefined && !hasPersistedInitialContent
			? initialQuestion
			: ""

	const initialThreadSubject: TutorSubjectScope =
		hasExternalHandoff || mode === "drawer"
			? (conceptPack?.subject ?? "general")
			: "general"
	const initialThreadConceptId: ConceptId | undefined =
		hasExternalHandoff || mode === "drawer"
			? (conceptPack?.conceptId ?? conceptId)
			: undefined

	const initialQueueItem = createDefaultTutorQueueItem({
		queueItemId: initialQueueItemId,
		subject: initialThreadSubject,
		...(initialThreadConceptId !== undefined
			? { conceptId: initialThreadConceptId }
			: {}),
		label: examQuestion
			? t.byok.defaultQuestionLabelFormat(examQuestion.questionId)
			: hasPersistedInitialContent
				? t.byok.defaultQuestionLabelFormat(1)
				: workspaceCopy.newChatAction,
		sectionLabel: examQuestion
			? t.byok.examSectionLabel
			: t.byok.customSectionLabel,
		studentQuestion: initialQuestion,
		studentAttemptMarkdown: initialStudentAttempt,
		followUpDraft: initialCoachingDraft,
		...(examQuestion !== undefined ? { examQuestion } : {}),
		...(referenceSolutionMarkdown !== undefined
			? { referenceSolutionMarkdown }
			: {}),
		...(initialBreakdown !== undefined ? { breakdown: initialBreakdown } : {}),
		...(initialFollowUpMessages !== undefined
			? { followUpMessages: initialFollowUpMessages }
			: {}),
		stickyModelSelectionByProvider,
		stickyActiveProvider: resolvedInitialProvider
	})

	const initialHydratedQueue = hydrateQueueFromPersistedStore({
		persistedStore: decodedPersistedStore,
		initialQueueItem,
		hasPersistedInitialContent,
		hasExternalHandoff,
		initialQuestion,
		initialStudentAttempt,
		initialCoachingDraft,
		examQuestion,
		referenceSolutionMarkdown,
		initialBreakdown,
		initialFollowUpMessages
	})

	const [questionQueue, setQuestionQueue] = useState<
		ReadonlyArray<TutorQueueQuestionItem>
	>(() => initialHydratedQueue)

	const [activeQueueItemId, setActiveQueueItemId] = useState<string | null>(
		() =>
			resolveInitialActiveQueueItemId(
				initialHydratedQueue,
				decodedPersistedStore?.activeQueueItemId,
				hasExternalHandoff ? initialQueueItem.queueItemId : null,
				mode
			)
	)

	const [importCandidates, setImportCandidates] = useState<
		ReadonlyArray<ImportedExerciseCandidate>
	>(initialImportCandidates)
	const [selectedCandidateIds, setSelectedCandidateIds] = useState<
		ReadonlyArray<string>
	>(() => initialImportCandidates.map((cand) => cand.candidateId))
	const [importFilterQuery, setImportFilterQuery] = useState("")
	const [importSourceStatus, setImportSourceStatus] = useState<string | null>(
		null
	)

	const [manualDraft, setManualDraft] =
		useState<ManualStructuredDraftState>(INITIAL_MANUAL_DRAFT)

	const computeInitialExpandedSubjects = (
		queue: ReadonlyArray<TutorQueueQuestionItem>
	): ReadonlyArray<TutorSubjectScope> => {
		const expanded = new Set<TutorSubjectScope>()
		for (const item of queue) {
			expanded.add(item.subject)
		}
		return Array.from(expanded)
	}

	const [uiSessionState, setUiSessionState] = useState<ByokUiSessionState>(
		() => ({
			showCopyablePrompt: false,
			probingProvider: null,
			connectionProbeByProvider: {},
			bannerErrorMessage: null,
			bannerErrorProvider: null,
			coachingStyleOverride: coachingStyle,
			drawingCanvasThreadIds: new Set<string>(),
			lastCanvasAction: null,
			draftThread: initialQueueItem,
			providerSettingsDialogOpen: defaultProviderSettingsOpen,
			providerSettingsSelected: resolvedInitialProvider,
			isRefreshingAllProviders: false,
			hasCheckedAnyProvider: false,
			providerDialogModelSearch: "",
			showExerciseToolsPanel: initialIntakeMode !== "fast_paste",
			expandedSubjectIds: computeInitialExpandedSubjects(initialHydratedQueue),
			lessonPickerOpen: false,
			pendingDeleteQueueItemId: null
		})
	)
	const [threadRunsByItemId, setThreadRunsByItemId] = useState<
		Readonly<Record<string, TutorThreadRunState>>
	>({})
	const inFlightControllersRef = useRef<
		Map<
			string,
			{ readonly controller: AbortController; readonly generation: number }
		>
	>(new Map())
	const fileUploadAbortRef = useRef<AbortController | null>(null)
	const probeAbortRef = useRef<AbortController | null>(null)
	const attachmentReadAbortRef = useRef<AbortController | null>(null)
	const attachmentSeqRef = useRef(0)
	const runGenerationSeqRef = useRef(0)
	const probeGenerationSeqRef = useRef(0)
	const followUpTurnSeqRef = useRef(0)
	const draftSeqRef = useRef(1)
	const questionQueueRef = useRef(questionQueue)
	const activeQueueItemIdRef = useRef(activeQueueItemId)
	useLayoutEffect(() => {
		questionQueueRef.current = questionQueue
		activeQueueItemIdRef.current = activeQueueItemId
	}, [activeQueueItemId, questionQueue])
	const isDesktopViewport = useSyncExternalStore(
		subscribeDesktopViewport,
		getDesktopViewportSnapshot,
		() => true
	)
	const currentHandoffKey = `${examQuestion?.questionId ?? ""}:${initialQuestion}:${initialStudentAttempt}`
	const prevHandoffKeyRef = useRef(currentHandoffKey)

	const setBannerError = (
		nextError: string | null,
		errorProvider: ByokProviderKind | null = null
	) => {
		setUiSessionState((prev) => ({
			...prev,
			bannerErrorMessage: nextError,
			bannerErrorProvider: nextError === null ? null : errorProvider
		}))
	}

	const setThreadRunState = (
		targetQueueItemId: string,
		nextState: TutorThreadRunState
	) => {
		setThreadRunsByItemId((prev) => ({
			...prev,
			[targetQueueItemId]: nextState
		}))
	}

	const clearProviderProbe = (targetProvider: ByokProviderKind) => {
		setUiSessionState((prev) => {
			const { [targetProvider]: _removed, ...restProbes } =
				prev.connectionProbeByProvider
			return {
				...prev,
				connectionProbeByProvider: restProbes
			}
		})
	}

	const activeItem =
		(activeQueueItemId !== null
			? questionQueue.find((item) => item.queueItemId === activeQueueItemId)
			: undefined) ?? uiSessionState.draftThread

	const activeRunState =
		threadRunsByItemId[activeItem.queueItemId] ?? IDLE_THREAD_RUN_STATE
	const isGenerating = activeRunState.phase === "generating_breakdown"
	const isSendingFollowUp = activeRunState.phase === "streaming_followup"
	const displayedErrorMessage =
		activeRunState.errorMessage ?? uiSessionState.bannerErrorMessage

	const flushPersistStoreRef = useRef<(() => void) | null>(null)
	const hasPendingFlushRef = useRef(false)
	const suppressNextPersistRef = useRef(false)
	const pendingFlushTimerRef = useRef<number | null>(null)
	const hasHydratedStoreRef = useRef(isConfigReady)
	const prevIsConfigReadyRef = useRef(isConfigReady)
	const hydrationPendingRenderRef = useRef(false)

	useLayoutEffect(() => {
		flushPersistStoreRef.current = () => {
			if (!hasPendingFlushRef.current) {
				return
			}
			hasPendingFlushRef.current = false
			const stickyRecord: Record<string, ByokModelSelection> = {}
			for (const [k, v] of Object.entries(stickyModelSelectionByProvider)) {
				if (v !== undefined) {
					stickyRecord[k] = v
				}
			}
			const persistedThreads = questionQueue
				.map((qItem) => ({
					...qItem,
					followUpMessages: sanitizePersistedFollowUpMessages(
						qItem.followUpMessages
					)
				}))
				.filter((qItem) => isPersistedTutorThread(qItem))
			const persistedActiveId =
				activeQueueItemId !== null &&
				persistedThreads.some((qItem) => qItem.queueItemId === activeQueueItemId)
					? activeQueueItemId
					: ""
			const encoded = encodePersistedTutorThreadStore({
				threads: persistedThreads.map((qItem) => {
					const modelMap: Record<string, ByokModelSelection> = {}
					if (qItem.modelSelectionByProvider !== undefined) {
						for (const [k, v] of Object.entries(
							qItem.modelSelectionByProvider
						)) {
							if (v !== undefined) {
								modelMap[k] = v
							}
						}
					}
					return {
						queueItemId: qItem.queueItemId,
						threadId: qItem.threadId,
						subject: qItem.subject,
						...(qItem.conceptId !== undefined
							? { conceptId: qItem.conceptId }
							: {}),
						label: qItem.label,
						sectionLabel: qItem.sectionLabel,
						studentQuestion: qItem.studentQuestion,
						studentAttemptMarkdown: qItem.studentAttemptMarkdown,
						followUpDraft: qItem.followUpDraft,
						...(qItem.examQuestion !== undefined
							? { examQuestion: qItem.examQuestion }
							: {}),
						...(qItem.referenceSolutionMarkdown !== undefined
							? { referenceSolutionMarkdown: qItem.referenceSolutionMarkdown }
							: {}),
						attachments: [...qItem.attachments],
						breakdown: qItem.breakdown,
						unlockedHintCount: qItem.unlockedHintCount,
						isSolutionRevealed: qItem.isSolutionRevealed,
						followUpMessages: [...qItem.followUpMessages],
						modelSelectionByProvider: modelMap,
						...(qItem.activeProvider !== undefined
							? { activeProvider: qItem.activeProvider }
							: {}),
						...(qItem.modelSelectionExplicit !== undefined
							? { modelSelectionExplicit: qItem.modelSelectionExplicit }
							: {})
					}
				}),
				activeQueueItemId: persistedActiveId,
				stickyModelSelectionByProvider: stickyRecord,
				stickyActiveProvider: provider
			})
			sendConfig(ProviderConfigEvents.SetTutorThreadStore({ encoded }))
		}
	}, [
		activeQueueItemId,
		provider,
		questionQueue,
		sendConfig,
		stickyModelSelectionByProvider
	])

	useEffect(() => {
		if (!isConfigReady || hasHydratedStoreRef.current) {
			return
		}
		hasHydratedStoreRef.current = true
		if (decodedPersistedStore === null) {
			return
		}
		suppressNextPersistRef.current = true
		hydrationPendingRenderRef.current = true
		const hydratedProvider =
			decodedPersistedStore.stickyActiveProvider ?? initialProvider
		const hydratedStickyMap: Partial<
			Readonly<Record<ByokProviderKind, ByokModelSelection>>
		> = decodedPersistedStore.stickyModelSelectionByProvider ?? {
			[hydratedProvider]: createByokModelSelection(hydratedProvider)
		}
		const hydratedStoredCustom = configState.customModels[hydratedProvider]
		const seededCustom = initialCustomModels?.[hydratedProvider]
		const hydratedCustomModels =
			customModelsMutatedRef.current[hydratedProvider] === true ||
			seededCustom === undefined ||
			seededCustom.length === 0
				? hydratedStoredCustom
				: readCustomByokModelEntries(
						[...hydratedStoredCustom, ...seededCustom],
						hydratedProvider
					).map((entry) => entry.slug)
		const hydratedModel = resolveSelectableByokModel(
			hydratedProvider,
			hydratedStickyMap[hydratedProvider]?.model,
			hydratedCustomModels
		)
		const hydratedBaseItem = createDefaultTutorQueueItem({
			queueItemId: initialQueueItemId,
			subject: initialThreadSubject,
			...(initialThreadConceptId !== undefined
				? { conceptId: initialThreadConceptId }
				: {}),
			label: examQuestion
				? t.byok.defaultQuestionLabelFormat(examQuestion.questionId)
				: hasPersistedInitialContent
					? t.byok.defaultQuestionLabelFormat(1)
					: workspaceCopy.newChatAction,
			sectionLabel: examQuestion
				? t.byok.examSectionLabel
				: t.byok.customSectionLabel,
			studentQuestion: initialQuestion,
			studentAttemptMarkdown: initialStudentAttempt,
			followUpDraft: initialCoachingDraft,
			...(examQuestion !== undefined ? { examQuestion } : {}),
			...(referenceSolutionMarkdown !== undefined
				? { referenceSolutionMarkdown }
				: {}),
			...(initialBreakdown !== undefined
				? { breakdown: initialBreakdown }
				: {}),
			...(initialFollowUpMessages !== undefined
				? { followUpMessages: initialFollowUpMessages }
				: {}),
			stickyModelSelectionByProvider: hydratedStickyMap,
			stickyActiveProvider: hydratedProvider
		})
		const hydratedQueue = hydrateQueueFromPersistedStore({
			persistedStore: decodedPersistedStore,
			initialQueueItem: hydratedBaseItem,
			hasPersistedInitialContent,
			hasExternalHandoff,
			initialQuestion,
			initialStudentAttempt,
			initialCoachingDraft,
			examQuestion,
			referenceSolutionMarkdown,
			initialBreakdown,
			initialFollowUpMessages
		})
		const nextActiveId = resolveInitialActiveQueueItemId(
			hydratedQueue,
			decodedPersistedStore.activeQueueItemId,
			hasExternalHandoff ? hydratedBaseItem.queueItemId : null,
			mode
		)
		setProvider(hydratedProvider)
		setStickyModelSelectionByProvider(hydratedStickyMap)
		setSelectedModel(hydratedModel)
		setQuestionQueue(hydratedQueue)
		setActiveQueueItemId(nextActiveId)
		setUiSessionState((prev) => ({
			...prev,
			providerSettingsSelected: hydratedProvider,
			draftThread: hydratedBaseItem,
			expandedSubjectIds: computeInitialExpandedSubjects(hydratedQueue)
		}))
	}, [
		configState.customModels,
		decodedPersistedStore,
		examQuestion,
		hasExternalHandoff,
		hasPersistedInitialContent,
		initialBreakdown,
		initialCoachingDraft,
		initialCustomModels,
		initialFollowUpMessages,
		initialProvider,
		initialQueueItemId,
		initialQuestion,
		initialStudentAttempt,
		initialThreadConceptId,
		initialThreadSubject,
		isConfigReady,
		mode,
		referenceSolutionMarkdown,
		t.byok,
		workspaceCopy.newChatAction
	])

	useEffect(() => {
		if (!isConfigReady) {
			prevIsConfigReadyRef.current = false
			return
		}
		if (!prevIsConfigReadyRef.current) {
			prevIsConfigReadyRef.current = true
			hasPendingFlushRef.current = false
			if (!hydrationPendingRenderRef.current) {
				suppressNextPersistRef.current = false
			}
			return
		}
		hydrationPendingRenderRef.current = false
		if (suppressNextPersistRef.current) {
			suppressNextPersistRef.current = false
			hasPendingFlushRef.current = false
			return
		}
		hasPendingFlushRef.current = true
		const timerId = window.setTimeout(() => {
			pendingFlushTimerRef.current = null
			flushPersistStoreRef.current?.()
		}, 300)
		pendingFlushTimerRef.current = timerId
		return () => {
			window.clearTimeout(timerId)
			if (pendingFlushTimerRef.current === timerId) {
				pendingFlushTimerRef.current = null
			}
		}
	}, [
		activeQueueItemId,
		isConfigReady,
		provider,
		questionQueue,
		stickyModelSelectionByProvider
	])

	useEffect(() => {
		const handleBeforeUnload = () => {
			flushPersistStoreRef.current?.()
		}
		if (
			typeof window !== "undefined" &&
			typeof window.addEventListener === "function"
		) {
			window.addEventListener("beforeunload", handleBeforeUnload)
		}
		const unsubscribeCleared = subscribeByokStorageCleared(() => {
			if (pendingFlushTimerRef.current !== null) {
				window.clearTimeout(pendingFlushTimerRef.current)
				pendingFlushTimerRef.current = null
			}
			suppressNextPersistRef.current = true
			hasHydratedStoreRef.current = false
			hasPendingFlushRef.current = false
			probeGenerationSeqRef.current += 1
			probeAbortRef.current?.abort()
			attachmentReadAbortRef.current?.abort()
			customModelsMutatedRef.current = {}
			for (const active of inFlightControllersRef.current.values()) {
				active.controller.abort()
			}
			inFlightControllersRef.current.clear()
			fileUploadAbortRef.current?.abort()
			sendConfig(ProviderConfigEvents.RefreshConfig())
			setLocalBaseUrlDraftByProvider({})
			setImportCandidates([])
			setSelectedCandidateIds([])
			setImportFilterQuery("")
			setImportSourceStatus(null)
			setManualDraft(INITIAL_MANUAL_DRAFT)
			setCustomModelDraft("")
			const resetStickyMap = {
				[initialProvider]: createByokModelSelection(initialProvider)
			}
			const resetDefaultModel = resolveSelectableByokModel(
				initialProvider,
				undefined,
				[]
			)
			setProvider(initialProvider)
			setSelectedModel(resetDefaultModel)
			setStickyModelSelectionByProvider(resetStickyMap)
			draftSeqRef.current += 1
			const resetDraft = createDefaultTutorQueueItem({
				queueItemId: `q-item-${Date.now()}-${draftSeqRef.current}`,
				subject: "general",
				label: workspaceCopy.newChatAction,
				sectionLabel: t.byok.customSectionLabel,
				stickyModelSelectionByProvider: resetStickyMap,
				stickyActiveProvider: initialProvider
			})
			setUiSessionState((prev) => ({
				...prev,
				probingProvider: null,
				connectionProbeByProvider: {},
				bannerErrorMessage: null,
				bannerErrorProvider: null,
				isRefreshingAllProviders: false,
				hasCheckedAnyProvider: false,
				drawingCanvasThreadIds: new Set<string>(),
				lastCanvasAction: null,
				pendingDeleteQueueItemId: null,
				draftThread: resetDraft,
				expandedSubjectIds: [],
				lessonPickerOpen: false
			}))
			setThreadRunsByItemId({})
			setQuestionQueue([])
			setActiveQueueItemId(null)
		})
		return () => {
			unsubscribeCleared()
			if (
				typeof window !== "undefined" &&
				typeof window.removeEventListener === "function"
			) {
				window.removeEventListener("beforeunload", handleBeforeUnload)
			}
			for (const active of inFlightControllersRef.current.values()) {
				active.controller.abort()
			}
			inFlightControllersRef.current.clear()
			fileUploadAbortRef.current?.abort()
			probeAbortRef.current?.abort()
			attachmentReadAbortRef.current?.abort()
			if (hasPendingFlushRef.current) {
				flushPersistStoreRef.current?.()
			}
		}
	}, [initialProvider, sendConfig, t.byok.customSectionLabel, workspaceCopy.newChatAction])

	const updateQueueItemById = (
		targetQueueItemId: string,
		updater: (current: TutorQueueQuestionItem) => TutorQueueQuestionItem
	) => {
		setQuestionQueue((prev) =>
			prev.map((item) =>
				item.queueItemId === targetQueueItemId ? updater(item) : item
			)
		)
	}

	const updateActiveItem = (
		updater: (current: TutorQueueQuestionItem) => TutorQueueQuestionItem
	) => {
		if (activeQueueItemId === null) {
			setUiSessionState((prev) => ({
				...prev,
				draftThread: updater(prev.draftThread)
			}))
			return
		}
		updateQueueItemById(activeQueueItemId, updater)
	}

	const ensureActiveThreadPromoted = (options?: {
		readonly labelFromText?: string | undefined
		readonly studentQuestionOverride?: string | undefined
		readonly initialMessages?: ReadonlyArray<TutorFollowUpTurn> | undefined
		readonly clearDraftOnPromote?: boolean | undefined
	}): TutorQueueQuestionItem => {
		if (activeQueueItemId !== null) {
			const existing = questionQueue.find(
				(item) => item.queueItemId === activeQueueItemId
			)
			if (existing !== undefined) {
				return existing
			}
		}
		const draft = uiSessionState.draftThread
		const hasIdCollision = questionQueue.some(
			(item) => item.queueItemId === draft.queueItemId
		)
		const promotedId = hasIdCollision
			? `q-item-${Date.now()}-${++draftSeqRef.current}`
			: draft.queueItemId
		const fallbackLabel = t.byok.defaultQuestionLabelFormat(
			questionQueue.length + 1
		)
		const promotedLabel =
			draft.examQuestion !== undefined
				? draft.label
				: deriveThreadTitleFromPrompt(
						options?.labelFromText ??
							options?.studentQuestionOverride ??
							draft.studentQuestion,
						fallbackLabel
					)
		const promoted: TutorQueueQuestionItem = {
			...draft,
			queueItemId: promotedId,
			threadId: hasIdCollision
				? TutorThreadId.makeUnsafe(`ahademy-byok-${promotedId}`)
				: draft.threadId,
			label: promotedLabel,
			...(options?.studentQuestionOverride !== undefined
				? { studentQuestion: options.studentQuestionOverride }
				: {}),
			...(options?.clearDraftOnPromote === true ? { followUpDraft: "" } : {}),
			...(options?.initialMessages !== undefined
				? {
						followUpMessages: [
							...draft.followUpMessages,
							...options.initialMessages
						]
					}
				: {})
		}
		setQuestionQueue((prev) =>
			prev.some((item) => item.queueItemId === promoted.queueItemId)
				? prev
				: [...prev, promoted]
		)
		setActiveQueueItemId(promoted.queueItemId)
		return promoted
	}

	useEffect(() => {
		if (currentHandoffKey === prevHandoffKeyRef.current) {
			return
		}
		prevHandoffKeyRef.current = currentHandoffKey
		if (initialQuestion.trim().length === 0 && examQuestion === undefined) {
			return
		}
		const handoffId = examQuestion
			? `q-item-${examQuestion.questionId}`
			: nextUniqueDraftQueueItemId()
		const existing = questionQueueRef.current.find(
			(item) => item.queueItemId === handoffId
		)
		if (existing !== undefined) {
			setQuestionQueue((prev) =>
				prev.map((item) =>
					item.queueItemId === handoffId
						? {
								...item,
								studentQuestion:
									initialQuestion.trim().length > 0
										? initialQuestion
										: item.studentQuestion,
								...(initialStudentAttempt.trim().length > 0
									? { studentAttemptMarkdown: initialStudentAttempt }
									: {}),
								...(examQuestion !== undefined ? { examQuestion } : {}),
								...(referenceSolutionMarkdown !== undefined
									? { referenceSolutionMarkdown }
									: {})
							}
						: item
				)
			)
			setActiveQueueItemId(handoffId)
			return
		}
		const nextDraft = createDefaultTutorQueueItem({
			queueItemId: handoffId,
			label: examQuestion
				? t.byok.defaultQuestionLabelFormat(examQuestion.questionId)
				: workspaceCopy.newChatAction,
			sectionLabel: examQuestion
				? t.byok.examSectionLabel
				: t.byok.customSectionLabel,
			studentQuestion: initialQuestion,
			studentAttemptMarkdown: initialStudentAttempt,
			followUpDraft: examQuestion !== undefined ? initialQuestion : "",
			...(examQuestion !== undefined ? { examQuestion } : {}),
			...(referenceSolutionMarkdown !== undefined
				? { referenceSolutionMarkdown }
				: {}),
			stickyModelSelectionByProvider,
			stickyActiveProvider: provider
		})
		setUiSessionState((prev) => ({
			...prev,
			draftThread: nextDraft
		}))
		setActiveQueueItemId(null)
	}, [
		currentHandoffKey,
		examQuestion,
		initialQuestion,
		initialStudentAttempt,
		provider,
		referenceSolutionMarkdown,
		stickyModelSelectionByProvider,
		t.byok,
		workspaceCopy.newChatAction
	])

	const applyNewStickySelection = (
		nextProvider: ByokProviderKind,
		resolvedModel: string
	) => {
		const selection = createByokModelSelection(nextProvider, resolvedModel)
		const nextStickyMap: Partial<
			Readonly<Record<ByokProviderKind, ByokModelSelection>>
		> = {
			...stickyModelSelectionByProvider,
			[nextProvider]: selection
		}
		setStickyModelSelectionByProvider(nextStickyMap)
		setQuestionQueue((prev) =>
			prev.map((item) =>
				activeQueueItemId !== null && item.queueItemId === activeQueueItemId
					? setTutorThreadModelSelection(item, selection, { explicit: true })
					: applyStickyModelSelectionToTutorThread(
							item,
							nextStickyMap,
							nextProvider
						)
			)
		)
		setUiSessionState((prev) => ({
			...prev,
			draftThread:
				activeQueueItemId === null
					? setTutorThreadModelSelection(prev.draftThread, selection, {
							explicit: true
						})
					: applyStickyModelSelectionToTutorThread(
							prev.draftThread,
							nextStickyMap,
							nextProvider
						)
		}))
	}

	const handleSelectProvider = (
		nextProvider: ByokProviderKind,
		explicitModel?: string
	) => {
		setProvider(nextProvider)
		const threadPreferredModel =
			explicitModel ??
			(activeItem.modelSelectionExplicit === true
				? (activeItem.modelSelectionByProvider?.[nextProvider]?.model ??
					stickyModelSelectionByProvider[nextProvider]?.model)
				: stickyModelSelectionByProvider[nextProvider]?.model)
		const resolvedModel = resolveSelectableByokModel(
			nextProvider,
			threadPreferredModel,
			readCustomModelsFor(nextProvider),
			uiSessionState.connectionProbeByProvider[nextProvider]?.discoveredModels
		)
		setSelectedModel(resolvedModel)
		applyNewStickySelection(nextProvider, resolvedModel)
		setUiSessionState((prev) => {
			const existingProbe = prev.connectionProbeByProvider[nextProvider]
			return {
				...prev,
				bannerErrorMessage: null,
				bannerErrorProvider: null,
				...(existingProbe !== undefined
					? {
							connectionProbeByProvider: {
								...prev.connectionProbeByProvider,
								[nextProvider]: reconcileProbeAfterModelSelection(
									existingProbe,
									resolvedModel
								)
							}
						}
					: {})
			}
		})
	}

	const handleSelectModel = (
		nextModel: string,
		customOverride?: ReadonlyArray<string>
	) => {
		const resolved = resolveSelectableByokModel(
			provider,
			nextModel,
			customOverride ?? effectiveCustomModels,
			uiSessionState.connectionProbeByProvider[provider]?.discoveredModels
		)
		setSelectedModel(resolved)
		applyNewStickySelection(provider, resolved)
		setUiSessionState((prev) => {
			const existingProbe = prev.connectionProbeByProvider[provider]
			if (existingProbe === undefined) {
				return prev
			}
			return {
				...prev,
				connectionProbeByProvider: {
					...prev.connectionProbeByProvider,
					[provider]: reconcileProbeAfterModelSelection(existingProbe, resolved)
				}
			}
		})
	}

	const handleApiKeyChange = (
		nextKey: string,
		targetProvider: ByokProviderKind = provider
	) => {
		sendConfig(
			ProviderConfigEvents.SetApiKey({
				provider: targetProvider,
				key: nextKey,
				remember: rememberKeyOnDevice
			})
		)
		clearProviderProbe(targetProvider)
		setBannerError(null)
	}

	const handleToggleRememberKeyOnDevice = (nextRemember: boolean) => {
		sendConfig(
			ProviderConfigEvents.SetRememberKeyOnDevice({ remember: nextRemember })
		)
		for (const provId of ALL_PROVIDERS) {
			const provKey = configState.apiKeys[provId]
			if (doesByokProviderRequireApiKey(provId) && provKey.trim().length > 0) {
				sendConfig(
					ProviderConfigEvents.SetApiKey({
						provider: provId,
						key: provKey,
						remember: nextRemember
					})
				)
			}
		}
	}

	const handleClearApiKey = (targetProvider: ByokProviderKind = provider) => {
		sendConfig(ProviderConfigEvents.ClearApiKey({ provider: targetProvider }))
		clearProviderProbe(targetProvider)
		setBannerError(null)
	}

	const handleLocalBaseUrlChange = (
		nextBaseUrl: string,
		targetProvider: ByokProviderKind = provider
	) => {
		setLocalBaseUrlDraftByProvider((prev) => ({
			...prev,
			[targetProvider]: nextBaseUrl
		}))
		clearProviderProbe(targetProvider)
		if (nextBaseUrl.trim().length === 0) {
			sendConfig(
				ProviderConfigEvents.SetBaseUrl({ provider: targetProvider, url: "" })
			)
			setBannerError(null)
			return
		}
		const endpointValidation = validateByokProviderBaseUrl(
			targetProvider,
			nextBaseUrl
		)
		if (!endpointValidation.ok) {
			setBannerError(t.byok.errorEndpointBlocked, targetProvider)
			return
		}
		sendConfig(
			ProviderConfigEvents.SetBaseUrl({
				provider: targetProvider,
				url: endpointValidation.baseUrl
			})
		)
		setBannerError(null)
	}

	const runByokProviderEffect = <A, E>(
		effect: Effect.Effect<A, E, ByokProviderService>,
		options?: { readonly signal?: AbortSignal | undefined }
	): Promise<A> => {
		if (httpClient !== undefined) {
			return Effect.runPromise(
				effect.pipe(
					Effect.provide(
						ByokProviderServiceLive.pipe(
							Layer.provide(Layer.succeed(HttpClient.HttpClient, httpClient))
						)
					)
				),
				options
			)
		}
		return runAppEffect(effect, options)
	}

	const handleProbeConnection = async (
		targetProvider: ByokProviderKind = provider
	) => {
		const probeProvider = targetProvider
		const probeModel =
			probeProvider === provider
				? selectedModel
				: resolveSelectableByokModel(
						probeProvider,
						stickyModelSelectionByProvider[probeProvider]?.model,
						readCustomModelsFor(probeProvider),
						uiSessionState.connectionProbeByProvider[probeProvider]
							?.discoveredModels
					)
		const probeApiKey = configState.apiKeys[probeProvider]
		const probeBaseUrl = isByokLocalProvider(probeProvider)
			? localBaseUrlByProvider[probeProvider]
			: undefined
		probeGenerationSeqRef.current += 1
		const currentProbeGeneration = probeGenerationSeqRef.current
		probeAbortRef.current?.abort()
		const probeController = new AbortController()
		probeAbortRef.current = probeController
		setUiSessionState((prev) => ({
			...prev,
			probingProvider: probeProvider,
			bannerErrorMessage: null,
			bannerErrorProvider: null
		}))

		const probeInput: ByokServiceProbeInput = {
			provider: probeProvider,
			apiKey: probeApiKey,
			model: probeModel,
			...(probeBaseUrl !== undefined ? { baseUrl: probeBaseUrl } : {})
		}
		const probeExit = await Effect.runPromiseExit(
			Effect.tryPromise({
				try: () =>
					runByokProviderEffect(
						Effect.gen(function* () {
							const service = yield* ByokProviderService
							return yield* service.probeProvider(probeInput)
						}),
						{ signal: probeController.signal }
					),
				catch: (cause) => cause
			})
		)
		if (
			probeController.signal.aborted ||
			probeGenerationSeqRef.current !== currentProbeGeneration ||
			probeExit._tag === "Failure"
		) {
			if (probeGenerationSeqRef.current === currentProbeGeneration) {
				setUiSessionState((prev) => ({
					...prev,
					probingProvider: null
				}))
			}
			return
		}
		const probeResult = probeExit.value
		setUiSessionState((prev) => ({
			...prev,
			probingProvider: null,
			hasCheckedAnyProvider: true,
			connectionProbeByProvider: {
				...prev.connectionProbeByProvider,
				[probeProvider]: probeResult
			},
			bannerErrorMessage: null,
			bannerErrorProvider: null
		}))
	}

	const handleRefreshAllProviders = async () => {
		probeGenerationSeqRef.current += 1
		const currentGeneration = probeGenerationSeqRef.current
		probeAbortRef.current?.abort()
		const refreshController = new AbortController()
		probeAbortRef.current = refreshController
		const providersToCheck = ALL_PROVIDERS.filter(
			(provId) =>
				enabledProviders[provId] &&
				(!doesByokProviderRequireApiKey(provId) ||
					configState.apiKeys[provId].trim().length > 0)
		)
		setUiSessionState((prev) => ({
			...prev,
			isRefreshingAllProviders: true,
			probingProvider: null,
			bannerErrorMessage: null,
			bannerErrorProvider: null
		}))

		const probeInputs: ReadonlyArray<ByokServiceProbeInput> =
			providersToCheck.map((provId) => {
				const probeModel =
					provId === provider
						? selectedModel
						: resolveSelectableByokModel(
								provId,
								stickyModelSelectionByProvider[provId]?.model,
								readCustomModelsFor(provId),
								uiSessionState.connectionProbeByProvider[provId]
									?.discoveredModels
							)
				const probeBaseUrl = isByokLocalProvider(provId)
					? localBaseUrlByProvider[provId]
					: undefined
				return {
					provider: provId,
					apiKey: configState.apiKeys[provId],
					model: probeModel,
					...(probeBaseUrl !== undefined ? { baseUrl: probeBaseUrl } : {})
				}
			})

		const refreshExit = await Effect.runPromiseExit(
			Effect.tryPromise({
				try: () =>
					runByokProviderEffect(
						Effect.gen(function* () {
							const service = yield* ByokProviderService
							return yield* service.probeProviders(probeInputs)
						}),
						{ signal: refreshController.signal }
					),
				catch: (cause) => cause
			})
		)

		if (
			refreshController.signal.aborted ||
			probeGenerationSeqRef.current !== currentGeneration ||
			refreshExit._tag === "Failure"
		) {
			if (probeGenerationSeqRef.current === currentGeneration) {
				setUiSessionState((prev) => ({
					...prev,
					isRefreshingAllProviders: false
				}))
			}
			return
		}
		const probeEntries = refreshExit.value
		setUiSessionState((prev) => {
			const nextProbes: Partial<
				Record<ByokProviderKind, ByokProviderProbeResult>
			> = { ...prev.connectionProbeByProvider }
			for (const [provId, result] of probeEntries) {
				nextProbes[provId] = result
			}
			return {
				...prev,
				isRefreshingAllProviders: false,
				hasCheckedAnyProvider: true,
				connectionProbeByProvider: nextProbes
			}
		})
	}

	const handleToggleProviderEnabled = (
		targetProvider: ByokProviderKind,
		nextEnabled: boolean
	) => {
		const nextMap: Record<ByokProviderKind, boolean> = {
			...enabledProviders,
			[targetProvider]: nextEnabled
		}
		const remainingEnabled = ALL_PROVIDERS.filter((provId) => nextMap[provId])
		if (remainingEnabled.length === 0) {
			return
		}
		sendConfig(ProviderConfigEvents.SetEnabledProviders({ enabled: nextMap }))
		if (!nextEnabled && targetProvider === provider) {
			const fallbackProvider = remainingEnabled[0]
			if (fallbackProvider !== undefined) {
				handleSelectProvider(fallbackProvider)
			}
		}
	}

	const handleSelectDiscoveredModel = (
		slug: string,
		targetProvider: ByokProviderKind = provider
	) => {
		const targetCatalog = BYOK_PROVIDER_CATALOG[targetProvider]
		const currentCustom = readCustomModelsFor(targetProvider)
		const isBuiltIn = targetCatalog.builtInModels.some(
			(entry) => entry.slug === slug
		)
		const isAlreadyCustom = currentCustom.includes(slug)
		let resolvedCustom = currentCustom
		let resolvedSlug = slug
		if (!isBuiltIn && !isAlreadyCustom) {
			const validation = validateCustomByokModelSlug(
				targetProvider,
				slug,
				currentCustom
			)
			if (validation.ok) {
				resolvedSlug = validation.slug
				resolvedCustom = readCustomByokModelEntries(
					[...currentCustom, validation.slug],
					targetProvider
				).map((entry) => entry.slug)
				customModelsMutatedRef.current[targetProvider] = true
				sendConfig(
					ProviderConfigEvents.SetCustomModels({
						provider: targetProvider,
						models: [...resolvedCustom]
					})
				)
			}
		}
		if (!enabledProviders[targetProvider]) {
			const nextEnabled: Record<ByokProviderKind, boolean> = {
				...enabledProviders,
				[targetProvider]: true
			}
			sendConfig(
				ProviderConfigEvents.SetEnabledProviders({ enabled: nextEnabled })
			)
		}
		const finalSlug = resolveSelectableByokModel(
			targetProvider,
			resolvedSlug,
			resolvedCustom,
			uiSessionState.connectionProbeByProvider[targetProvider]?.discoveredModels
		)
		if (targetProvider !== provider) {
			setProvider(targetProvider)
			setSelectedModel(finalSlug)
			applyNewStickySelection(targetProvider, finalSlug)
		} else {
			handleSelectModel(resolvedSlug, resolvedCustom)
		}
		setUiSessionState((prev) => {
			const existingProbe = prev.connectionProbeByProvider[targetProvider]
			if (existingProbe === undefined) {
				return prev
			}
			const nextProbe = reconcileProbeAfterModelSelection(
				existingProbe,
				finalSlug
			)
			if (nextProbe === existingProbe) {
				return prev
			}
			return {
				...prev,
				bannerErrorMessage:
					nextProbe.status === "ready" ? null : prev.bannerErrorMessage,
				bannerErrorProvider:
					nextProbe.status === "ready" ? null : prev.bannerErrorProvider,
				connectionProbeByProvider: {
					...prev.connectionProbeByProvider,
					[targetProvider]: nextProbe
				}
			}
		})
	}

	const buildProviderModelEntries = (
		targetProvider: ByokProviderKind,
		includeDiscovered: boolean
	): ReadonlyArray<CustomByokModelEntry> => {
		const baseEntries: Array<CustomByokModelEntry> = [
			...BYOK_PROVIDER_CATALOG[targetProvider].builtInModels,
			...readCustomByokModelEntries(
				readCustomModelsFor(targetProvider),
				targetProvider
			)
		]
		if (!includeDiscovered) {
			return baseEntries
		}
		const seen = new Set(baseEntries.map((entry) => entry.slug.toLowerCase()))
		const discovered =
			uiSessionState.connectionProbeByProvider[targetProvider]
				?.discoveredModels ?? []
		for (const slug of discovered) {
			const lower = slug.toLowerCase()
			if (seen.has(lower)) {
				continue
			}
			seen.add(lower)
			baseEntries.push({
				slug,
				label: slug,
				supportsVision: true,
				isFree: slug.endsWith(":free")
			})
		}
		return baseEntries
	}

	const availableModels = buildProviderModelEntries(provider, true)

	const handleAddCustomModel = (
		targetProvider: ByokProviderKind = provider
	) => {
		const currentCustom = readCustomModelsFor(targetProvider)
		const validation = validateCustomByokModelSlug(
			targetProvider,
			customModelDraft,
			currentCustom
		)
		if (!validation.ok) {
			const errorText =
				validation.reason === "empty"
					? t.byok.customModelEmptyError
					: validation.reason === "too_long"
						? t.byok.customModelTooLongError
						: validation.reason === "builtin"
							? t.byok.customModelBuiltinError
							: t.byok.customModelDuplicateError
			setBannerError(errorText, targetProvider)
			return
		}
		const updated = readCustomByokModelEntries(
			[...currentCustom, validation.slug],
			targetProvider
		).map((e) => e.slug)
		customModelsMutatedRef.current[targetProvider] = true
		sendConfig(
			ProviderConfigEvents.SetCustomModels({
				provider: targetProvider,
				models: [...updated]
			})
		)
		if (targetProvider === provider) {
			handleSelectModel(validation.slug, updated)
		}
		setCustomModelDraft("")
		setBannerError(null)
	}

	const handleRemoveCustomModel = (
		slugToRemove: string,
		targetProvider: ByokProviderKind = provider
	) => {
		const currentCustom = readCustomModelsFor(targetProvider)
		const updated = currentCustom.filter((slug) => slug !== slugToRemove)
		customModelsMutatedRef.current[targetProvider] = true
		sendConfig(
			ProviderConfigEvents.SetCustomModels({
				provider: targetProvider,
				models: [...updated]
			})
		)
		if (targetProvider === provider && selectedModel === slugToRemove) {
			const fallback = resolveSelectableByokModel(
				targetProvider,
				undefined,
				updated
			)
			handleSelectModel(fallback, updated)
		}
	}

	const resolveConceptPackForItem = (
		item: TutorQueueQuestionItem
	): ConceptPack | undefined => {
		if (item.conceptId !== undefined) {
			const matched = availableConceptPacks?.find(
				(pack) => pack.conceptId === item.conceptId
			)
			if (matched !== undefined) {
				return matched
			}
			if (conceptPack?.conceptId === item.conceptId) {
				return conceptPack
			}
		}
		return mode === "drawer" ? conceptPack : undefined
	}

	const activeThreadConceptPack = resolveConceptPackForItem(activeItem)

	const copyablePrompt = formatCopyableStudentPrompt(
		buildStudentTutorContextFromItem(activeItem, {
			studentQuestion:
				activeItem.studentQuestion.trim().length > 0
					? activeItem.studentQuestion
					: t.byok.defaultPromptPlaceholder,
			conceptId: activeThreadConceptPack?.conceptId ?? activeItem.conceptId,
			conceptPack: activeThreadConceptPack,
			coachingStyle: uiSessionState.coachingStyleOverride ?? coachingStyle
		})
	)

	const candidateToQueueItem = (
		candidate: ImportedExerciseCandidate,
		indexOffset: number
	): TutorQueueQuestionItem =>
		createDefaultTutorQueueItem({
			queueItemId: `q-import-${candidate.candidateId}-${Date.now()}-${indexOffset}`,
			subject: activeItem.subject,
			...(activeItem.conceptId !== undefined
				? { conceptId: activeItem.conceptId }
				: {}),
			label: candidate.label,
			sectionLabel: candidate.sectionLabel,
			studentQuestion: candidate.promptMarkdown,
			...(candidate.examQuestion !== undefined
				? { examQuestion: candidate.examQuestion }
				: {}),
			...(candidate.referenceSolutionMarkdown !== undefined
				? { referenceSolutionMarkdown: candidate.referenceSolutionMarkdown }
				: {}),
			stickyModelSelectionByProvider,
			stickyActiveProvider: provider
		})

	const appendOrReplaceQueueItems = (
		newItems: ReadonlyArray<TutorQueueQuestionItem>
	) => {
		const firstNew = newItems[0]
		if (!firstNew) {
			return
		}
		setQuestionQueue((prev) => {
			const hasContent =
				prev.length > 1 ||
				(prev[0] !== undefined && tutorThreadHasUserContent(prev[0]))
			return hasContent ? [...prev, ...newItems] : [...newItems]
		})
		setActiveQueueItemId(firstNew.queueItemId)
	}

	const handleSplitMultiQuestionText = () => {
		const candidates = splitMultiQuestionExerciseText(
			activeItem.studentQuestion
		)
		if (candidates.length === 0) {
			setBannerError(t.byok.missingQuestionError)
			return
		}
		if (candidates.length === 1) {
			const single = candidates[0]
			if (single) {
				updateActiveItem((curr) => ({
					...curr,
					studentQuestion: single.promptMarkdown
				}))
				setImportSourceStatus(t.byok.singleQuestionDetectedStatus)
			}
			return
		}
		setImportCandidates(candidates)
		setSelectedCandidateIds(candidates.map((c) => c.candidateId))
		setImportSourceStatus(
			t.byok.multiQuestionDetectedStatusFormat(candidates.length)
		)
	}

	const applyImportedCandidates = (
		candidates: ReadonlyArray<ImportedExerciseCandidate>,
		singleStatusMessage?: string,
		multiStatusMessage?: string
	) => {
		if (candidates.length === 1 && candidates[0]) {
			const nextItem = candidateToQueueItem(candidates[0], 0)
			appendOrReplaceQueueItems([nextItem])
			setImportCandidates([])
			if (singleStatusMessage !== undefined) {
				setImportSourceStatus(singleStatusMessage)
			}
			return
		}
		setImportCandidates(candidates)
		setSelectedCandidateIds(candidates.map((c) => c.candidateId))
		if (multiStatusMessage !== undefined) {
			setImportSourceStatus(multiStatusMessage)
		}
	}

	const handleFileUpload = (file: File) => {
		fileUploadAbortRef.current?.abort()
		const controller = new AbortController()
		fileUploadAbortRef.current = controller
		setBannerError(null)
		setImportSourceStatus(null)

		const lowerName = file.name.toLowerCase()
		const uploadProgram = Effect.gen(function* () {
			if (lowerName.endsWith(".pdf")) {
				const bytes = yield* readFileBytesEffect(file)
				const parsedExam = yield* parsePdfExamArchive(bytes, {
					title: file.name,
					stage: conceptPack?.stage ?? "high_school",
					gradeOrTrack: conceptPack?.gradeOrTrack ?? "12",
					subject: conceptPack?.subject ?? "physics",
					durationSeconds: 3000
				})
				const candidates = examQuestionsToImportCandidates(parsedExam.questions)
				return {
					candidates,
					singleStatusMessage: t.byok.singleFileLoadedStatusFormat(file.name),
					multiStatusMessage: t.byok.pdfExtractedStatusFormat(
						candidates.length,
						file.name
					)
				}
			}

			if (lowerName.endsWith(".docx")) {
				const bytes = yield* readFileBytesEffect(file)
				const parsedDocx = yield* parseDocxMockExam(bytes, {
					defaultSubjectTitle: file.name,
					stage: conceptPack?.stage ?? "high_school",
					gradeOrTrack: conceptPack?.gradeOrTrack ?? "12",
					subject: conceptPack?.subject ?? "physics"
				})
				const candidates = examQuestionsToImportCandidates(
					parsedDocx.exam.questions
				)
				return {
					candidates,
					singleStatusMessage: t.byok.singleFileLoadedStatusFormat(file.name),
					multiStatusMessage: t.byok.docxExtractedStatusFormat(
						candidates.length,
						file.name
					)
				}
			}

			const rawText = yield* readFileTextEffect(file)
			return {
				candidates: splitMultiQuestionExerciseText(rawText),
				singleStatusMessage: undefined,
				multiStatusMessage: undefined
			}
		})

		runAbortableImportEffect(uploadProgram, controller.signal, {
			onSuccess: (imported) => {
				applyImportedCandidates(
					imported.candidates,
					imported.singleStatusMessage,
					imported.multiStatusMessage
				)
			},
			onFailure: (error) => {
				setBannerError(
					error._tag === "ExamParseError"
						? t.examParse.formatError(error)
						: t.examParse.readFailed
				)
			},
			onDefect: () => {
				setBannerError(t.examParse.readFailed)
			}
		})
	}

	const handleImageAttachmentUpload = (file: File) => {
		const startedWithActiveId = activeQueueItemId !== null
		const targetSnapshot = activeItem
		const targetQueueItemId = targetSnapshot.queueItemId
		const candidateMime = (file.type || "image/png").trim().toLowerCase()
		if (targetSnapshot.attachments.length >= MAX_BYOK_ATTACHMENTS_PER_QUESTION) {
			setBannerError(
				t.byok.attachmentTooManyErrorFormat(MAX_BYOK_ATTACHMENTS_PER_QUESTION)
			)
			return
		}
		const isSupportedMime = ALLOWED_BYOK_IMAGE_MIME_TYPES.some(
			(allowed) => allowed === candidateMime
		)
		if (!isSupportedMime) {
			setBannerError(t.byok.attachmentUnsupportedMimeError)
			return
		}
		if (file.size > MAX_BYOK_ATTACHMENT_BYTES) {
			setBannerError(t.byok.attachmentTooLargeError)
			return
		}
		setBannerError(null)
		attachmentReadAbortRef.current?.abort()
		const readController = new AbortController()
		attachmentReadAbortRef.current = readController
		runAbortableImportEffect(
			readFileDataUrlEffect(file),
			readController.signal,
			{
				onSuccess: (dataUrl) => {
					if (dataUrl.length === 0) {
						return
					}
					const existingInQueue = questionQueueRef.current.find(
						(item) => item.queueItemId === targetQueueItemId
					)
					if (startedWithActiveId && existingInQueue === undefined) {
						return
					}
					const baseItem = existingInQueue ?? targetSnapshot
					const validation = validateByokAttachmentInput({
						existingCount: baseItem.attachments.length,
						mimeType: candidateMime,
						dataUrl,
						byteSize: file.size
					})
					if (!validation.ok) {
						const errorText =
							validation.reason === "too_many_attachments"
								? t.byok.attachmentTooManyErrorFormat(
										MAX_BYOK_ATTACHMENTS_PER_QUESTION
									)
								: validation.reason === "file_too_large"
									? t.byok.attachmentTooLargeError
									: t.byok.attachmentUnsupportedMimeError
						setBannerError(errorText)
						return
					}
					attachmentSeqRef.current += 1
					const attachment: ByokQuestionAttachment = {
						attachmentId: `att-${Date.now()}-${attachmentSeqRef.current}`,
						fileName: file.name,
						mimeType: validation.mimeType,
						dataUrl
					}
					const currentQueue = questionQueueRef.current
					const existsInCurrent = currentQueue.some(
						(item) => item.queueItemId === targetQueueItemId
					)
					const shouldPromoteDraft =
						!existsInCurrent &&
						!startedWithActiveId &&
						activeQueueItemIdRef.current === null
					if (!existsInCurrent && !shouldPromoteDraft) {
						return
					}
					setQuestionQueue((prev) => {
						const exists = prev.some(
							(item) => item.queueItemId === targetQueueItemId
						)
						if (exists) {
							return prev.map((item) =>
								item.queueItemId === targetQueueItemId
									? { ...item, attachments: [...item.attachments, attachment] }
									: item
							)
						}
						const promoted: TutorQueueQuestionItem = {
							...baseItem,
							label:
								baseItem.examQuestion !== undefined
									? baseItem.label
									: deriveThreadTitleFromPrompt(
											baseItem.studentQuestion ||
												baseItem.followUpDraft ||
												file.name,
											t.byok.defaultQuestionLabelFormat(prev.length + 1)
										),
							attachments: [...baseItem.attachments, attachment]
						}
						return [...prev, promoted]
					})
					if (shouldPromoteDraft) {
						setActiveQueueItemId(targetQueueItemId)
					}
				},
				onFailure: () => {
					setBannerError(t.examParse.readFailed)
				},
				onDefect: () => {
					setBannerError(t.examParse.readFailed)
				}
			}
		)
	}

	const handleImportSingleCandidate = (candidate: ImportedExerciseCandidate) => {
		const item = candidateToQueueItem(candidate, 0)
		appendOrReplaceQueueItems([item])
		setImportCandidates([])
		setIntakeMode("fast_paste")
	}

	const handleImportBatchCandidates = (
		candidatesToLoad: ReadonlyArray<ImportedExerciseCandidate>
	) => {
		if (candidatesToLoad.length === 0) {
			return
		}
		const newItems = candidatesToLoad.map((cand, idx) =>
			candidateToQueueItem(cand, idx)
		)
		appendOrReplaceQueueItems(newItems)
		setImportCandidates([])
		setIntakeMode("fast_paste")
	}

	const handleAddStructuredManualQuestion = () => {
		if (manualDraft.prompt.trim().length === 0) {
			setBannerError(t.byok.missingQuestionError)
			return
		}
		const builtQuestion =
			manualDraft.questionType === "multiple_choice"
				? buildStructuredManualExamQuestion({
						questionType: "multiple_choice",
						promptMarkdown: manualDraft.prompt,
						choices: [
							manualDraft.choices[0] || t.byok.manualChoicePlaceholderFormat("A"),
							manualDraft.choices[1] || t.byok.manualChoicePlaceholderFormat("B"),
							manualDraft.choices[2] || t.byok.manualChoicePlaceholderFormat("C"),
							manualDraft.choices[3] || t.byok.manualChoicePlaceholderFormat("D")
						],
						correctChoiceIndex: manualDraft.correctIndex,
						...(manualDraft.explanation.trim().length > 0
							? { explanationMarkdown: manualDraft.explanation }
							: {})
					})
				: manualDraft.questionType === "short_response"
					? buildStructuredManualExamQuestion({
							questionType: "short_response",
							promptMarkdown: manualDraft.prompt,
							expectedNumericAnswer: Number(manualDraft.expectedNumeric) || 0,
							tolerance: Number(manualDraft.tolerance) || 0.01,
							...(manualDraft.explanation.trim().length > 0
								? { explanationMarkdown: manualDraft.explanation }
								: {})
						})
					: buildStructuredManualExamQuestion({
							questionType: "true_false_cluster",
							promptMarkdown: manualDraft.prompt,
							statements: [
								{
									promptMarkdown:
										manualDraft.choices[0] ||
										t.byok.manualStatementPlaceholderFormat("a"),
									isTrue: manualDraft.statementTruthValues[0]
								},
								{
									promptMarkdown:
										manualDraft.choices[1] ||
										t.byok.manualStatementPlaceholderFormat("b"),
									isTrue: manualDraft.statementTruthValues[1]
								},
								{
									promptMarkdown:
										manualDraft.choices[2] ||
										t.byok.manualStatementPlaceholderFormat("c"),
									isTrue: manualDraft.statementTruthValues[2]
								},
								{
									promptMarkdown:
										manualDraft.choices[3] ||
										t.byok.manualStatementPlaceholderFormat("d"),
									isTrue: manualDraft.statementTruthValues[3]
								}
							],
							...(manualDraft.explanation.trim().length > 0
								? { explanationMarkdown: manualDraft.explanation }
								: {})
						})

		const candidate = examQuestionsToImportCandidates([builtQuestion])[0]
		if (candidate) {
			const nextItem = candidateToQueueItem(candidate, questionQueue.length)
			appendOrReplaceQueueItems([nextItem])
			setManualDraft((prev) => ({ ...prev, prompt: "" }))
			setIntakeMode("fast_paste")
			setBannerError(null)
		}
	}

	const handleSelectQueueItem = (nextQueueItemId: string) => {
		setActiveQueueItemId(nextQueueItemId)
		const target = questionQueue.find(
			(item) => item.queueItemId === nextQueueItemId
		)
		if (!target) {
			return
		}
		setUiSessionState((prev) => ({
			...prev,
			bannerErrorMessage: null,
			bannerErrorProvider: null,
			expandedSubjectIds: prev.expandedSubjectIds.includes(target.subject)
				? prev.expandedSubjectIds
				: [...prev.expandedSubjectIds, target.subject]
		}))
		const targetProvider =
			target.modelSelectionExplicit === true
				? (target.activeProvider ?? provider)
				: provider
		if (targetProvider !== provider) {
			setProvider(targetProvider)
		}
		const preferredModel =
			target.modelSelectionExplicit === true
				? (target.modelSelectionByProvider?.[targetProvider]?.model ??
					stickyModelSelectionByProvider[targetProvider]?.model)
				: stickyModelSelectionByProvider[targetProvider]?.model
		setSelectedModel(
			resolveSelectableByokModel(
				targetProvider,
				preferredModel,
				readCustomModelsFor(targetProvider),
				uiSessionState.connectionProbeByProvider[targetProvider]
					?.discoveredModels
			)
		)
	}

	const handleAddBlankQuestionToQueue = (
		targetSubject: TutorSubjectScope = activeItem.subject
	) => {
		draftSeqRef.current += 1
		const queueItemId = `q-item-${Date.now()}-${draftSeqRef.current}`
		const nextDraft = createDefaultTutorQueueItem({
			queueItemId,
			subject: targetSubject,
			label: workspaceCopy.newChatAction,
			sectionLabel:
				targetSubject === "general"
					? workspaceCopy.generalSubjectLabel
					: formatSubjectLabel(targetSubject, locale),
			stickyModelSelectionByProvider,
			stickyActiveProvider: provider
		})
		const subjectHasThreads = questionQueue.some(
			(item) => item.subject === targetSubject
		)
		setUiSessionState((prev) => ({
			...prev,
			bannerErrorMessage: null,
			bannerErrorProvider: null,
			draftThread: nextDraft,
			lessonPickerOpen: false,
			expandedSubjectIds:
				subjectHasThreads && !prev.expandedSubjectIds.includes(targetSubject)
					? [...prev.expandedSubjectIds, targetSubject]
					: prev.expandedSubjectIds
		}))
		setActiveQueueItemId(null)
	}

	const setThreadDrawingOnCanvas = (threadQueueId: string, drawing: boolean) => {
		setUiSessionState((prev) => {
			const hasThread = prev.drawingCanvasThreadIds.has(threadQueueId)
			if (hasThread === drawing) {
				return prev
			}
			const next = new Set(prev.drawingCanvasThreadIds)
			if (drawing) {
				next.add(threadQueueId)
			} else {
				next.delete(threadQueueId)
			}
			return {
				...prev,
				drawingCanvasThreadIds: next
			}
		})
	}

	const handleDeleteQueueItem = (targetQueueItemId: string) => {
		const inFlight = inFlightControllersRef.current.get(targetQueueItemId)
		if (inFlight !== undefined) {
			inFlight.controller.abort()
			inFlightControllersRef.current.delete(targetQueueItemId)
		}
		setThreadRunsByItemId((prev) => {
			if (!(targetQueueItemId in prev)) {
				return prev
			}
			const { [targetQueueItemId]: _removed, ...rest } = prev
			return rest
		})
		const targetIndex = questionQueue.findIndex(
			(item) => item.queueItemId === targetQueueItemId
		)
		if (targetIndex < 0) {
			return
		}
		const nextQueue = questionQueue.filter(
			(item) => item.queueItemId !== targetQueueItemId
		)
		setQuestionQueue(nextQueue)
		setThreadDrawingOnCanvas(targetQueueItemId, false)
		if (activeQueueItemId === targetQueueItemId) {
			const fallback =
				nextQueue[targetIndex] ?? nextQueue[targetIndex - 1] ?? null
			if (fallback !== null) {
				setActiveQueueItemId(fallback.queueItemId)
				setUiSessionState((prev) =>
					prev.expandedSubjectIds.includes(fallback.subject)
						? prev
						: {
								...prev,
								expandedSubjectIds: [
									...prev.expandedSubjectIds,
									fallback.subject
								]
							}
				)
				const nextProv =
					fallback.modelSelectionExplicit === true
						? (fallback.activeProvider ?? provider)
						: provider
				if (nextProv !== provider) {
					setProvider(nextProv)
				}
				const nextPrefModel =
					fallback.modelSelectionExplicit === true
						? (fallback.modelSelectionByProvider?.[nextProv]?.model ??
							stickyModelSelectionByProvider[nextProv]?.model)
						: stickyModelSelectionByProvider[nextProv]?.model
				setSelectedModel(
					resolveSelectableByokModel(
						nextProv,
						nextPrefModel,
						readCustomModelsFor(nextProv)
					)
				)
			} else {
				draftSeqRef.current += 1
				const nextDraft = createDefaultTutorQueueItem({
					queueItemId: `q-item-${Date.now()}-${draftSeqRef.current}`,
					label: workspaceCopy.newChatAction,
					sectionLabel: t.byok.customSectionLabel,
					stickyModelSelectionByProvider,
					stickyActiveProvider: provider
				})
				setUiSessionState((prev) => ({
					...prev,
					draftThread: nextDraft
				}))
				setActiveQueueItemId(null)
			}
		}
	}

	const buildByokProviderConfigForRun = (
		targetProvider: ByokProviderKind,
		targetModel: string,
		targetApiKey: string
	): ByokServiceAdapterInput => {
		const resolvedBaseUrl = isByokLocalProvider(targetProvider)
			? resolveByokProviderBaseUrl(
					targetProvider,
					localBaseUrlByProvider[targetProvider]
				)
			: undefined
		return {
			provider: targetProvider,
			apiKey: targetApiKey.trim(),
			model: targetModel,
			...(resolvedBaseUrl !== undefined ? { baseUrl: resolvedBaseUrl } : {})
		}
	}

	const handleStopTurn = (targetQueueItemId: string) => {
		const activeFlight = inFlightControllersRef.current.get(targetQueueItemId)
		const activeRun =
			threadRunsByItemId[targetQueueItemId] ?? IDLE_THREAD_RUN_STATE
		inFlightControllersRef.current.delete(targetQueueItemId)
		activeFlight?.controller.abort()
		runGenerationSeqRef.current += 1
		const stoppedGeneration = runGenerationSeqRef.current
		if (activeRun.streamingTurnId !== null) {
			const targetStreamingId = activeRun.streamingTurnId
			updateQueueItemById(targetQueueItemId, (curr) => {
				const streamIdx = curr.followUpMessages.findIndex(
					(msg) => msg.id === targetStreamingId
				)
				if (streamIdx < 0) {
					return curr
				}
				const streamingTurn = curr.followUpMessages[streamIdx]
				if (streamingTurn && streamingTurn.content.trim().length > 0) {
					return curr
				}
				const precedingTurn =
					streamIdx > 0 ? curr.followUpMessages[streamIdx - 1] : undefined
				const shouldRollbackPair = precedingTurn?.role === "user"
				const recalledDraft =
					shouldRollbackPair && curr.followUpDraft.trim().length === 0
						? precedingTurn.content
						: curr.followUpDraft
				return {
					...curr,
					followUpDraft: recalledDraft,
					followUpMessages: curr.followUpMessages.filter(
						(msg) =>
							msg.id !== targetStreamingId &&
							(!shouldRollbackPair || msg.id !== precedingTurn.id)
					)
				}
			})
		}
		setThreadDrawingOnCanvas(targetQueueItemId, false)
		setThreadRunState(targetQueueItemId, {
			phase: "idle",
			runGeneration: stoppedGeneration,
			streamingTurnId: null,
			errorMessage: null
		})
	}

	const handleGenerate = async () => {
		const currentSnapshot = activeItem
		const currentQueueItemId = currentSnapshot.queueItemId
		const targetProvider = provider
		const targetModel = selectedModel
		const targetApiKey = apiKey

		setBannerError(null)
		if (
			doesByokProviderRequireApiKey(targetProvider) &&
			targetApiKey.trim().length === 0
		) {
			setThreadRunState(currentQueueItemId, {
				...IDLE_THREAD_RUN_STATE,
				errorMessage: formatByokMissingKeyError(targetProvider, t.byok)
			})
			return
		}
		if (isByokLocalProvider(targetProvider)) {
			const endpointCheck = validateByokProviderBaseUrl(
				targetProvider,
				localBaseUrlByProvider[targetProvider]
			)
			if (!endpointCheck.ok) {
				setThreadRunState(currentQueueItemId, {
					...IDLE_THREAD_RUN_STATE,
					errorMessage: t.byok.errorEndpointBlocked
				})
				return
			}
		}
		const effectiveStudentQuestion =
			currentSnapshot.studentQuestion.trim().length > 0
				? currentSnapshot.studentQuestion.trim()
				: currentSnapshot.followUpDraft.trim()
		if (effectiveStudentQuestion.length === 0) {
			setThreadRunState(currentQueueItemId, {
				...IDLE_THREAD_RUN_STATE,
				errorMessage: t.byok.missingQuestionError
			})
			return
		}

		const wasAlreadyInQueue =
			activeQueueItemId !== null &&
			questionQueue.some((item) => item.queueItemId === activeQueueItemId)
		const targetItem = wasAlreadyInQueue
			? currentSnapshot.studentQuestion.trim().length > 0
				? currentSnapshot
				: { ...currentSnapshot, studentQuestion: effectiveStudentQuestion }
			: ensureActiveThreadPromoted({
					labelFromText: effectiveStudentQuestion,
					studentQuestionOverride: effectiveStudentQuestion
				})
		const targetQueueItemId = targetItem.queueItemId
		if (
			wasAlreadyInQueue &&
			currentSnapshot.studentQuestion.trim().length === 0
		) {
			updateQueueItemById(targetQueueItemId, (curr) => ({
				...curr,
				studentQuestion: effectiveStudentQuestion
			}))
		}

		inFlightControllersRef.current.get(targetQueueItemId)?.controller.abort()
		const controller = new AbortController()
		runGenerationSeqRef.current += 1
		const generation = runGenerationSeqRef.current
		inFlightControllersRef.current.set(targetQueueItemId, {
			controller,
			generation
		})
		setThreadRunState(targetQueueItemId, {
			phase: "generating_breakdown",
			runGeneration: generation,
			streamingTurnId: null,
			errorMessage: null
		})

		try {
			if (doesByokProviderRequireApiKey(targetProvider)) {
				sendConfig(
					ProviderConfigEvents.SetApiKey({
						provider: targetProvider,
						key: targetApiKey,
						remember: rememberKeyOnDevice
					})
				)
			}
			const providerConfig = buildByokProviderConfigForRun(
				targetProvider,
				targetModel,
				targetApiKey
			)
			const targetConceptPack = resolveConceptPackForItem(targetItem)
			const result = await runByokProviderEffect(
				Effect.gen(function* () {
					const service = yield* ByokProviderService
					return yield* service.generateBreakdown({
						providerConfig,
						threadId: targetItem.threadId,
						signal: controller.signal,
						...buildStudentTutorContextFromItem(targetItem, {
							studentQuestion: effectiveStudentQuestion,
							conceptId: targetConceptPack?.conceptId ?? targetItem.conceptId,
							conceptPack: targetConceptPack,
							coachingStyle:
								uiSessionState.coachingStyleOverride ?? coachingStyle
						})
					})
				}),
				{ signal: controller.signal }
			)
			if (
				inFlightControllersRef.current.get(targetQueueItemId)?.generation !==
				generation
			) {
				return
			}
			inFlightControllersRef.current.delete(targetQueueItemId)
			updateQueueItemById(targetQueueItemId, (curr) => ({
				...curr,
				breakdown: result,
				unlockedHintCount: 1,
				isSolutionRevealed: false
			}))
			setUiSessionState((prev) => ({
				...prev,
				showExerciseToolsPanel: false
			}))
			setThreadRunState(targetQueueItemId, {
				phase: "idle",
				runGeneration: generation,
				streamingTurnId: null,
				errorMessage: null
			})
		} catch (err) {
			if (
				inFlightControllersRef.current.get(targetQueueItemId)?.generation !==
				generation
			) {
				return
			}
			inFlightControllersRef.current.delete(targetQueueItemId)
			const failure = classifyByokProviderError(err, {
				provider: targetProvider,
				explicitSecrets: targetApiKey.trim().length > 0 ? [targetApiKey] : []
			})
			const formattedError = formatByokProviderFailureMessage(
				failure,
				targetProvider,
				targetModel,
				t.byok
			)
			setThreadRunState(targetQueueItemId, {
				phase: "idle",
				runGeneration: generation,
				streamingTurnId: null,
				errorMessage: formattedError.length > 0 ? formattedError : null
			})
		}
	}

	const handleSendFollowUp = async (overrideQuestion?: string) => {
		const currentSnapshot = activeItem
		const currentQueueItemId = currentSnapshot.queueItemId
		if (inFlightControllersRef.current.has(currentQueueItemId)) {
			return
		}
		const targetProvider = provider
		const targetModel = selectedModel
		const targetApiKey = apiKey
		const previousDraft = currentSnapshot.followUpDraft

		const isOverride =
			overrideQuestion !== undefined && overrideQuestion.trim().length > 0
		const trimmedQuestion = isOverride
			? overrideQuestion.trim()
			: currentSnapshot.followUpDraft.trim()
		if (trimmedQuestion.length === 0) {
			return
		}
		const skillEnrichment = enrichPromptWithLocalTutorSkills(
			trimmedQuestion,
			locale
		)
		if (skillEnrichment.coachingStyleOverride !== undefined) {
			setUiSessionState((prev) => ({
				...prev,
				coachingStyleOverride: skillEnrichment.coachingStyleOverride
			}))
		}
		if (
			skillEnrichment.studioTabOverride === "whiteboard" ||
			skillEnrichment.studioTabOverride === "mindmap"
		) {
			onFocusStudioTool?.(skillEnrichment.studioTabOverride)
		}
		if (
			doesByokProviderRequireApiKey(targetProvider) &&
			targetApiKey.trim().length === 0
		) {
			setThreadRunState(currentQueueItemId, {
				...IDLE_THREAD_RUN_STATE,
				errorMessage: formatByokMissingKeyError(targetProvider, t.byok)
			})
			return
		}
		if (isByokLocalProvider(targetProvider)) {
			const endpointCheck = validateByokProviderBaseUrl(
				targetProvider,
				localBaseUrlByProvider[targetProvider]
			)
			if (!endpointCheck.ok) {
				setThreadRunState(currentQueueItemId, {
					...IDLE_THREAD_RUN_STATE,
					errorMessage: t.byok.errorEndpointBlocked
				})
				return
			}
		}

		if (doesByokProviderRequireApiKey(targetProvider)) {
			sendConfig(
				ProviderConfigEvents.SetApiKey({
					provider: targetProvider,
					key: targetApiKey,
					remember: rememberKeyOnDevice
				})
			)
		}

		followUpTurnSeqRef.current += 1
		const userTurn: TutorFollowUpTurn = {
			id: `turn-u-${Date.now()}-${followUpTurnSeqRef.current}`,
			role: "user",
			content: trimmedQuestion
		}
		followUpTurnSeqRef.current += 1
		const assistantTurn: TutorFollowUpTurn = {
			id: `turn-a-${Date.now()}-${followUpTurnSeqRef.current}`,
			role: "assistant",
			content: ""
		}

		const resolvedCoachingStyle =
			skillEnrichment.coachingStyleOverride ??
			uiSessionState.coachingStyleOverride ??
			coachingStyle
		const currentConceptPack = resolveConceptPackForItem(currentSnapshot)
		const baseContext = buildStudentTutorContextFromItem(currentSnapshot, {
			studentQuestion: currentSnapshot.studentQuestion,
			conceptId: currentConceptPack?.conceptId ?? currentSnapshot.conceptId,
			conceptPack: currentConceptPack,
			coachingStyle: resolvedCoachingStyle
		})
		const priorMessages = buildTutorFollowUpHistoryMessages({
			...baseContext,
			breakdown: currentSnapshot.breakdown,
			followUpMessages: currentSnapshot.followUpMessages
		})

		const wasAlreadyInQueue =
			activeQueueItemId !== null &&
			questionQueue.some((item) => item.queueItemId === activeQueueItemId)
		const targetItem = wasAlreadyInQueue
			? currentSnapshot
			: ensureActiveThreadPromoted({
					labelFromText: trimmedQuestion,
					initialMessages: [userTurn, assistantTurn],
					clearDraftOnPromote: !isOverride
				})
		const targetQueueItemId = targetItem.queueItemId

		inFlightControllersRef.current.get(targetQueueItemId)?.controller.abort()
		const controller = new AbortController()
		runGenerationSeqRef.current += 1
		const generation = runGenerationSeqRef.current
		inFlightControllersRef.current.set(targetQueueItemId, {
			controller,
			generation
		})

		if (wasAlreadyInQueue) {
			updateQueueItemById(targetQueueItemId, (curr) => ({
				...curr,
				followUpDraft: isOverride ? curr.followUpDraft : "",
				followUpMessages: [...curr.followUpMessages, userTurn, assistantTurn]
			}))
		}
		setBannerError(null)
		setThreadRunState(targetQueueItemId, {
			phase: "streaming_followup",
			runGeneration: generation,
			streamingTurnId: assistantTurn.id,
			errorMessage: null
		})

		let accumulatedMarkdown = ""
		let emittedChars = 0
		let nativeCanvasToolExecuted = false
		let lastCanvasToolSummary = ""

		let activeStudioToolInTurn: StudyStudioTabSchema =
			activeStudioTool ?? "whiteboard"
		const activeConceptPack = currentConceptPack ?? conceptPack
		const fallbackMindMapRoot =
			onFocusStudioTool !== undefined && activeConceptPack !== undefined
				? deriveStudyStudioFromConceptPack(activeConceptPack, locale).mindMap
				: undefined

		const isTurnCanvasActive = (): boolean =>
			!controller.signal.aborted &&
			inFlightControllersRef.current.get(targetQueueItemId)?.generation ===
				generation

		const studioController: StudioCanvasAgentController | undefined =
			onFocusStudioTool !== undefined &&
			activeConceptPack !== undefined &&
			fallbackMindMapRoot !== undefined
				? {
						readCanvas: () => {
							const wbScene = readConceptWhiteboardScene(
								atomRegistry,
								activeConceptPack.conceptId
							)
							const focusedShapes = toFocusedWhiteboardShapes(wbScene)
							const mmRoot = readConceptMindMapRoot(
								atomRegistry,
								activeConceptPack.conceptId,
								fallbackMindMapRoot
							)
							const mmMachine = getConceptMindMapMachineAtom(
								activeConceptPack.conceptId,
								mmRoot
							)
							const mmResult = atomRegistry.get(mmMachine.result)
							const selectedNodeId = AsyncResult.isSuccess(mmResult)
								? mmResult.value.value.selectedNodeId
								: mmRoot.id
							return {
								activeTool: activeStudioToolInTurn,
								viewport: wbScene.view ?? { x: 0, y: 0, zoom: 1 },
								shapeCount: focusedShapes.length,
								shapes: focusedShapes,
								mindmapOutline: toCompactMindMapOutline(mmRoot),
								selectedNodeId
							}
						},
						applyWhiteboardOps: ({ ops }) => {
							if (!isTurnCanvasActive()) {
								return {
									ok: false,
									appliedCount: 0,
									createdIds: [],
									removedIds: [],
									shapes: [],
									adjusted: [],
									lints: [],
									didFitView: false
								}
							}
							nativeCanvasToolExecuted = true
							const applied = applyConceptWhiteboardOps(
								atomRegistry,
								activeConceptPack.conceptId,
								ops
							)
							lastCanvasToolSummary =
								t.byok.canvasActionWhiteboardDrawnFormat(applied.shapes.length)
							setUiSessionState((prev) => ({
								...prev,
								lastCanvasAction: {
									kind: "whiteboard",
									count: applied.shapes.length,
									conceptId: activeConceptPack.conceptId
								}
							}))
							return {
								ok: applied.ok,
								appliedCount: applied.appliedCount,
								createdIds: applied.createdIds,
								removedIds: applied.removedIds,
								shapes: applied.shapes,
								adjusted: applied.adjusted,
								lints: applied.lints,
								didFitView: applied.didFitView
							}
						},
						applyMindMapOps: ({ ops }) => {
							if (!isTurnCanvasActive()) {
								return {
									ok: false,
									changed: false,
									focusNodeId: fallbackMindMapRoot.id,
									outline: toCompactMindMapOutline(fallbackMindMapRoot)
								}
							}
							nativeCanvasToolExecuted = true
							const applied = applyConceptMindMapOps(
								atomRegistry,
								activeConceptPack.conceptId,
								ops,
								fallbackMindMapRoot
							)
							lastCanvasToolSummary = t.byok.canvasActionMindmapUpdated
							setUiSessionState((prev) => ({
								...prev,
								lastCanvasAction: {
									kind: "mindmap",
									conceptId: activeConceptPack.conceptId
								}
							}))
							return {
								ok: applied.ok,
								changed: applied.changed,
								focusNodeId: applied.focusNodeId,
								outline: applied.outline
							}
						},
						focusTool: (tool) => {
							if (!isTurnCanvasActive()) {
								return {
									ok: true as const,
									activeTool:
										activeStudioToolInTurn === "mindmap" ||
										activeStudioToolInTurn === "whiteboard"
											? activeStudioToolInTurn
											: tool
								}
							}
							activeStudioToolInTurn = tool
							onFocusStudioTool?.(tool)
							return {
								ok: true as const,
								activeTool: tool
							}
						}
					}
				: undefined

		const canvasTools =
			studioController !== undefined
				? createStudioCanvasServerTools(studioController)
				: undefined

		const rollbackEmptyFollowUpPair = () => {
			updateQueueItemById(targetQueueItemId, (curr) => ({
				...curr,
				followUpDraft: isOverride
					? curr.followUpDraft
					: curr.followUpDraft.trim().length > 0
						? curr.followUpDraft
						: previousDraft,
				followUpMessages: curr.followUpMessages.filter(
					(msg) => msg.id !== userTurn.id && msg.id !== assistantTurn.id
				)
			}))
		}

		const threadSkillSystemPrompts = resolveThreadTutorSkillSystemPrompts(
			priorMessages,
			trimmedQuestion,
			locale
		)
		const combinedExtraSystemPrompts = [
			...threadSkillSystemPrompts,
			...(canvasTools !== undefined
				? [
						buildStudentCanvasAgentPrompt(locale, {
							allowFencedFallback: isByokLocalProvider(targetProvider)
						})
					]
				: [])
		]

		const trimmedBaseProblem = currentSnapshot.studentQuestion.trim()
		const shouldPrependProblemContext =
			priorMessages.length === 0 &&
			currentSnapshot.breakdown === null &&
			trimmedBaseProblem.length > 0 &&
			trimmedBaseProblem !== trimmedQuestion &&
			!skillEnrichment.enrichedQuestion.includes(trimmedBaseProblem)
		const turnStudentQuestion = shouldPrependProblemContext
			? `${trimmedBaseProblem}\n\n${skillEnrichment.enrichedQuestion}`
			: skillEnrichment.enrichedQuestion

		try {
			const providerConfig = buildByokProviderConfigForRun(
				targetProvider,
				targetModel,
				targetApiKey
			)
			await runByokProviderEffect(
				Effect.gen(function* () {
					const service = yield* ByokProviderService
					return yield* Stream.runForEach(
						service.streamFollowUp({
							providerConfig,
							threadId: targetItem.threadId,
							...baseContext,
							studentQuestion: turnStudentQuestion,
							priorMessages,
							signal: controller.signal,
							...(canvasTools !== undefined ? { tools: canvasTools } : {}),
							...(combinedExtraSystemPrompts.length > 0
								? { extraSystemPrompts: combinedExtraSystemPrompts }
								: {})
						}),
						(chunk) =>
							Effect.sync(() => {
								if (
									inFlightControllersRef.current.get(targetQueueItemId)
										?.generation !== generation
								) {
									return
								}
								if (
									chunk.type === "TOOL_CALL_START" &&
									isStudioCanvasToolName(chunk.toolCallName)
								) {
									setThreadDrawingOnCanvas(targetQueueItemId, true)
									return
								}
								if (
									chunk.type === "TOOL_CALL_END" ||
									chunk.type === "TOOL_CALL_RESULT"
								) {
									setThreadDrawingOnCanvas(targetQueueItemId, false)
									return
								}
								if (
									chunk.type !== "TEXT_MESSAGE_CONTENT" ||
									typeof chunk.delta !== "string" ||
									chunk.delta.length === 0
								) {
									return
								}
								accumulatedMarkdown += chunk.delta
								emittedChars += chunk.delta.length
								updateQueueItemById(targetQueueItemId, (curr) => ({
									...curr,
									followUpMessages: curr.followUpMessages.map((msg) =>
										msg.id === assistantTurn.id
											? { ...msg, content: accumulatedMarkdown }
											: msg
									)
								}))
							})
					)
				}),
				{ signal: controller.signal }
			)
			if (
				controller.signal.aborted ||
				inFlightControllersRef.current.get(targetQueueItemId)?.generation !==
					generation
			) {
				setThreadDrawingOnCanvas(targetQueueItemId, false)
				return
			}
			inFlightControllersRef.current.delete(targetQueueItemId)
			setThreadDrawingOnCanvas(targetQueueItemId, false)
			if (
				!controller.signal.aborted &&
				studioController !== undefined &&
				!nativeCanvasToolExecuted &&
				accumulatedMarkdown.length > 0
			) {
				const fencedBlocks = extractFencedCanvasOpsBlocks(accumulatedMarkdown)
				for (const block of fencedBlocks) {
					if (block.target === "whiteboard") {
						studioController.applyWhiteboardOps({ ops: block.ops })
						studioController.focusTool("whiteboard")
					} else {
						studioController.applyMindMapOps({ ops: block.ops })
						studioController.focusTool("mindmap")
					}
				}
			}
			if (emittedChars === 0 && nativeCanvasToolExecuted) {
				updateQueueItemById(targetQueueItemId, (curr) => ({
					...curr,
					followUpMessages: curr.followUpMessages.map((msg) =>
						msg.id === assistantTurn.id
							? { ...msg, content: lastCanvasToolSummary || t.byok.canvasActionMindmapUpdated }
							: msg
					)
				}))
			} else if (emittedChars === 0) {
				rollbackEmptyFollowUpPair()
			}
			setThreadRunState(targetQueueItemId, {
				phase: "idle",
				runGeneration: generation,
				streamingTurnId: null,
				errorMessage: null
			})
		} catch (err) {
			if (
				inFlightControllersRef.current.get(targetQueueItemId)?.generation !==
				generation
			) {
				setThreadDrawingOnCanvas(targetQueueItemId, false)
				return
			}
			inFlightControllersRef.current.delete(targetQueueItemId)
			setThreadDrawingOnCanvas(targetQueueItemId, false)
			if (emittedChars === 0 && nativeCanvasToolExecuted) {
				updateQueueItemById(targetQueueItemId, (curr) => ({
					...curr,
					followUpMessages: curr.followUpMessages.map((msg) =>
						msg.id === assistantTurn.id
							? { ...msg, content: lastCanvasToolSummary || t.byok.canvasActionMindmapUpdated }
							: msg
					)
				}))
			} else if (emittedChars === 0) {
				rollbackEmptyFollowUpPair()
			}
			const failure = classifyByokProviderError(err, {
				provider: targetProvider,
				explicitSecrets: targetApiKey.trim().length > 0 ? [targetApiKey] : []
			})
			const formattedError = formatByokProviderFailureMessage(
				failure,
				targetProvider,
				targetModel,
				t.byok
			)
			setThreadRunState(targetQueueItemId, {
				phase: "idle",
				runGeneration: generation,
				streamingTurnId: null,
				errorMessage: formattedError.length > 0 ? formattedError : null
			})
		}
	}

	const handleRewindFollowUpTurn = (targetUserMessageId: string) => {
		const targetQueueItemId = activeItem.queueItemId
		const inFlight = inFlightControllersRef.current.get(targetQueueItemId)
		if (inFlight !== undefined) {
			inFlight.controller.abort()
			inFlightControllersRef.current.delete(targetQueueItemId)
			runGenerationSeqRef.current += 1
			setThreadDrawingOnCanvas(targetQueueItemId, false)
			setThreadRunState(targetQueueItemId, {
				phase: "idle",
				runGeneration: runGenerationSeqRef.current,
				streamingTurnId: null,
				errorMessage: null
			})
		}
		const rewound = rewindTutorFollowUpToMessage({
			followUpMessages: activeItem.followUpMessages,
			targetUserMessageId,
			currentDraft: activeItem.followUpDraft
		})
		if (rewound === null) {
			return
		}
		updateActiveItem((curr) => ({
			...curr,
			followUpMessages: rewound.followUpMessages,
			followUpDraft: rewound.recalledDraft
		}))
	}

	const filteredCandidates =
		importFilterQuery.trim().length === 0
			? importCandidates
			: importCandidates.filter((cand) => {
					const q = importFilterQuery.trim().toLowerCase()
					return (
						cand.label.toLowerCase().includes(q) ||
						cand.sectionLabel.toLowerCase().includes(q) ||
						cand.promptMarkdown.toLowerCase().includes(q)
					)
				})

	const breakdown = activeItem.breakdown
	const socraticHints = breakdown?.socraticHints ?? []
	const visibleSocraticHints = socraticHints.slice(
		0,
		Math.max(1, activeItem.unlockedHintCount)
	)
	const suggestedFollowUps =
		breakdown !== null || activeItem.followUpMessages.length > 0
			? deriveTutorSuggestedFollowUps({
					breakdown,
					followUpMessages: activeItem.followUpMessages,
					fallbackQuestions: [
						t.byok.followupDefaultSuggestion1,
						t.byok.followupDefaultSuggestion2,
						t.byok.followupDefaultSuggestion3
					]
				})
			: []
	const apiKeyLabelsByProvider: Record<ByokProviderKind, string> = {
		gemini: t.byok.apiKeyLabel,
		openai: t.byok.apiKeyLabelOpenai,
		anthropic: t.byok.apiKeyLabelAnthropic,
		openrouter: t.byok.apiKeyLabelOpenrouter,
		ollama: t.byok.apiKeyLabelOllama,
		lmstudio: t.byok.apiKeyLabelLmstudio
	}

	const hasConfiguredAuth =
		!doesByokProviderRequireApiKey(provider) || apiKey.trim().length > 0

	const modelsByProvider: Readonly<
		Record<ByokProviderKind, ReadonlyArray<CustomByokModelEntry>>
	> = {
		gemini: buildProviderModelEntries("gemini", false),
		openai: buildProviderModelEntries("openai", false),
		anthropic: buildProviderModelEntries("anthropic", false),
		openrouter: buildProviderModelEntries("openrouter", false),
		ollama: buildProviderModelEntries("ollama", false),
		lmstudio: buildProviderModelEntries("lmstudio", false)
	}

	const composerModelsByProvider: Readonly<
		Record<ByokProviderKind, ReadonlyArray<CustomByokModelEntry>>
	> = {
		gemini: buildProviderModelEntries("gemini", true),
		openai: buildProviderModelEntries("openai", true),
		anthropic: buildProviderModelEntries("anthropic", true),
		openrouter: buildProviderModelEntries("openrouter", true),
		ollama: buildProviderModelEntries("ollama", true),
		lmstudio: buildProviderModelEntries("lmstudio", true)
	}

	const hasKeyByProvider: Readonly<Record<ByokProviderKind, boolean>> = {
		gemini: configState.apiKeys.gemini.trim().length > 0,
		openai: configState.apiKeys.openai.trim().length > 0,
		anthropic: configState.apiKeys.anthropic.trim().length > 0,
		openrouter: configState.apiKeys.openrouter.trim().length > 0,
		ollama: configState.apiKeys.ollama.trim().length > 0,
		lmstudio: configState.apiKeys.lmstudio.trim().length > 0
	}

	const visibleCanvasAction =
		conceptPack !== undefined &&
		uiSessionState.lastCanvasAction !== null &&
		uiSessionState.lastCanvasAction.conceptId === conceptPack.conceptId
			? uiSessionState.lastCanvasAction
			: null

	const handleUndoCanvasAction = () => {
		if (visibleCanvasAction === null || conceptPack === undefined) {
			return
		}
		if (visibleCanvasAction.kind === "whiteboard") {
			const currentScene = readConceptWhiteboardScene(
				atomRegistry,
				conceptPack.conceptId
			)
			const wbMachine = getConceptWhiteboardMachineAtom(
				conceptPack.conceptId,
				currentScene
			)
			atomRegistry.set(wbMachine.send, StemWhiteboardEvents.UndoScene())
			const undoneScene = readConceptWhiteboardScene(
				atomRegistry,
				conceptPack.conceptId
			)
			saveStoredWhiteboardForConcept(conceptPack.conceptId, undoneScene)
		} else {
			const fallbackRoot = deriveStudyStudioFromConceptPack(
				conceptPack,
				locale
			).mindMap
			const currentRoot = readConceptMindMapRoot(
				atomRegistry,
				conceptPack.conceptId,
				fallbackRoot
			)
			const mmMachine = getConceptMindMapMachineAtom(
				conceptPack.conceptId,
				currentRoot
			)
			atomRegistry.set(mmMachine.send, MindMapViewerEvents.UndoTree())
			const undoneRoot = readConceptMindMapRoot(
				atomRegistry,
				conceptPack.conceptId,
				fallbackRoot
			)
			saveStoredMindMapForConcept(
				conceptPack.conceptId,
				undoneRoot,
				undoneRoot.label
			)
		}
		setUiSessionState((prev) => ({
			...prev,
			lastCanvasAction: null
		}))
	}

	const handleViewInStudio = () => {
		const targetTool = visibleCanvasAction?.kind ?? "whiteboard"
		if (onFocusStudioTool !== undefined) {
			onFocusStudioTool(targetTool)
			return
		}
		if (mode === "drawer") {
			onOpenStudioPage?.()
		}
	}

	const handleOpenProviderSettings = () => {
		setUiSessionState((prev) => ({
			...prev,
			providerSettingsDialogOpen: true,
			providerSettingsSelected: provider,
			providerDialogModelSearch: ""
		}))
	}

	const exerciseProblemEditorNode = (
		<div className="space-y-3">
			<div
				data-slot="byok-intake-mode-switcher"
				className="flex flex-wrap items-center justify-between gap-2"
			>
				<div className="flex flex-wrap items-center gap-1.5">
					<Button
						type="button"
						size="xs"
						variant={intakeMode === "fast_paste" ? "default" : "outline"}
						onClick={() => setIntakeMode("fast_paste")}
					>
						{t.byok.intakePasteButton}
					</Button>
					<Button
						type="button"
						size="xs"
						variant={intakeMode === "file_import" ? "default" : "outline"}
						onClick={() => setIntakeMode("file_import")}
					>
						{t.byok.intakeFileButton}
					</Button>
					<Button
						type="button"
						size="xs"
						variant={intakeMode === "manual_structured" ? "default" : "outline"}
						onClick={() => setIntakeMode("manual_structured")}
					>
						{t.byok.intakeManualButton}
					</Button>
				</div>

				{mode === "drawer" && (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="byok-add-queue-question-btn"
						onClick={() => handleAddBlankQuestionToQueue()}
					>
						{t.byok.addQueueSlotButton}
					</Button>
				)}
			</div>

			{importCandidates.length > 0 && (
				<ByokImportPickerModal
					importCandidates={importCandidates}
					filteredCandidates={filteredCandidates}
					selectedCandidateIds={selectedCandidateIds}
					importFilterQuery={importFilterQuery}
					byokMessages={t.byok}
					onFilterQueryChange={setImportFilterQuery}
					onToggleCandidateSelection={(candidateId, checked) => {
						setSelectedCandidateIds((prev) =>
							checked
								? [...prev, candidateId]
								: prev.filter((id) => id !== candidateId)
						)
					}}
					onImportSingle={handleImportSingleCandidate}
					onImportBatch={handleImportBatchCandidates}
					onCancel={() => setImportCandidates([])}
				/>
			)}

			{intakeMode === "file_import" && (
				<div
					data-slot="byok-file-import-panel"
					className="space-y-2.5 rounded border border-dashed border-border p-3"
				>
					<p className="text-xs font-semibold">{t.byok.fileImportTitle}</p>
					<p className="text-xs text-muted-foreground">
						{t.byok.fileImportDescription}
					</p>
					<input
						type="file"
						accept=".pdf,.docx,.txt,.md"
						aria-label={t.byok.fileInputAriaLabel}
						onChange={(e) => {
							const file = e.target.files?.[0]
							e.currentTarget.value = ""
							if (file) {
								void handleFileUpload(file)
							}
						}}
						className="block w-full text-xs"
					/>
					{importSourceStatus !== null && (
						<p className="text-xs font-medium text-accent-ink">
							{importSourceStatus}
						</p>
					)}
				</div>
			)}

			{intakeMode === "manual_structured" && (
				<ByokManualQuestionBuilderPanel
					manualDraft={manualDraft}
					byokMessages={t.byok}
					examMessages={t.exam}
					onChangeDraft={setManualDraft}
					onLoadManualQuestion={handleAddStructuredManualQuestion}
				/>
			)}

			<div className="space-y-1.5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<span className="text-xs font-medium">
						{t.byok.questionLabel} ({activeItem.label})
					</span>
					<div className="flex flex-wrap items-center gap-1.5">
						<Button
							type="button"
							size="xs"
							variant="ghost"
							data-slot="byok-split-multi-question-text-btn"
							onClick={handleSplitMultiQuestionText}
						>
							{t.byok.splitTextButton}
						</Button>
						<label className="cursor-pointer rounded border border-border bg-muted/40 px-2 py-1 text-xs font-medium hover:bg-muted">
							{t.byok.attachImageButton}
							<input
								type="file"
								accept="image/png,image/jpeg,image/webp,image/gif"
								className="hidden"
								onChange={(e) => {
									const imgFile = e.target.files?.[0]
									e.currentTarget.value = ""
									if (imgFile) {
										handleImageAttachmentUpload(imgFile)
									}
								}}
							/>
						</label>
					</div>
				</div>
				<LazyStemMarkdownEditor
					docId={`byok-question-${activeItem.queueItemId}`}
					variant="composer"
					locale={locale}
					ariaLabel={t.byok.questionLabel}
					placeholder={t.byok.questionPlaceholder}
					value={activeItem.studentQuestion}
					onChange={(nextVal) => {
						updateActiveItem((curr) => ({
							...curr,
							studentQuestion: nextVal
						}))
					}}
					fallbackRows={3}
				/>
			</div>

			<div className="space-y-1">
				<span className="text-xs font-medium text-muted-foreground">
					{t.byok.attemptLabel}
				</span>
				<LazyStemMarkdownEditor
					docId={`byok-attempt-${activeItem.queueItemId}`}
					dataSlot="byok-student-attempt-input"
					variant="composer"
					deferUntilFocus
					locale={locale}
					ariaLabel={t.byok.attemptLabel}
					value={activeItem.studentAttemptMarkdown}
					onChange={(nextAttempt) => {
						updateActiveItem((curr) => ({
							...curr,
							studentAttemptMarkdown: nextAttempt
						}))
					}}
					placeholder={t.byok.attemptPlaceholder}
				/>
			</div>

			{displayedErrorMessage && (
				<p role="alert" className="text-xs font-medium text-destructive">
					{displayedErrorMessage}
				</p>
			)}

			<div className="flex flex-wrap items-center gap-2">
				<Button
					type="button"
					disabled={isGenerating}
					onClick={() => {
						void handleGenerate()
					}}
				>
					{isGenerating ? t.byok.generatingButton : t.byok.generateButton}
				</Button>
				{isGenerating && (
					<Button
						type="button"
						size="sm"
						variant="destructive"
						data-slot="byok-stop-turn-button"
						onClick={() => handleStopTurn(activeItem.queueItemId)}
					>
						{t.byok.stopTurnButton}
					</Button>
				)}

				<Button
					type="button"
					variant="outline"
					onClick={() =>
						setUiSessionState((prev) => ({
							...prev,
							showCopyablePrompt: !prev.showCopyablePrompt
						}))
					}
				>
					{uiSessionState.showCopyablePrompt
						? t.byok.hidePromptButton
						: t.byok.showPromptButton}
				</Button>
			</div>

			{uiSessionState.showCopyablePrompt && (
				<div className="space-y-1.5 rounded border border-border bg-muted/40 p-3 text-xs">
					<p className="font-semibold">{t.byok.systemPromptHeading}</p>
					<pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
						{copyablePrompt}
					</pre>
				</div>
			)}
		</div>
	)

	const composerOverlayNode: ReactNode =
		mode === "page"
			? uiSessionState.showExerciseToolsPanel
				? (
						<div
							data-slot="tutor-exercise-tools-panel"
							className="max-h-[50vh] space-y-2.5 overflow-y-auto rounded border-2 border-border bg-background p-3 elevate"
						>
							<div className="flex items-center justify-between gap-2 border-b border-border pb-2">
								<span className="text-xs font-bold text-foreground">
									{workspaceCopy.attachMenuTitle}
								</span>
								<Button
									type="button"
									size="xs"
									variant="ghost"
									data-slot="tutor-close-exercise-tools-btn"
									onClick={() =>
										setUiSessionState((prev) => ({
											...prev,
											showExerciseToolsPanel: false
										}))
									}
								>
									{workspaceCopy.closeExerciseToolsAction}
								</Button>
							</div>
							{exerciseProblemEditorNode}
						</div>
					)
				: importCandidates.length > 0
					? (
							<ByokImportPickerModal
								importCandidates={importCandidates}
								filteredCandidates={filteredCandidates}
								selectedCandidateIds={selectedCandidateIds}
								importFilterQuery={importFilterQuery}
								byokMessages={t.byok}
								onFilterQueryChange={setImportFilterQuery}
								onToggleCandidateSelection={(candidateId, checked) => {
									setSelectedCandidateIds((prev) =>
										checked
											? [...prev, candidateId]
											: prev.filter((id) => id !== candidateId)
									)
								}}
								onImportSingle={handleImportSingleCandidate}
								onImportBatch={handleImportBatchCandidates}
								onCancel={() => setImportCandidates([])}
							/>
						)
					: undefined
			: undefined

	const breakdownSolutionNode = breakdown ? (
		<div className="space-y-5">
			<section className="space-y-3 rounded bg-muted/25 p-4">
				<div className="flex flex-wrap items-start justify-between gap-2">
					<div className="space-y-0.5">
						<h3 className="text-sm font-bold text-foreground">
							{breakdown.title}
						</h3>
						<p className="text-xs text-muted-foreground">
							{breakdown.realWorldHook.phenomenonQuestion}
						</p>
					</div>
					<Button
						type="button"
						size="xs"
						variant="secondary"
						onClick={() =>
							onShareAnalogy?.({
								title: breakdown.analogyBlock.title,
								bodyMarkdown: breakdown.analogyBlock.bodyMarkdown
							})
						}
					>
						{t.byok.shareWithCommunityButton}
					</Button>
				</div>
				<div className="space-y-3 text-xs sm:text-sm">
					<StemMarkdownRenderer
						markdown={breakdown.realWorldHook.explanationMarkdown}
					/>
					<div className="rounded bg-background/85 p-3">
						<p className="text-sm font-semibold text-foreground">
							{breakdown.analogyBlock.title}
						</p>
						<StemMarkdownRenderer
							markdown={breakdown.analogyBlock.bodyMarkdown}
						/>
					</div>

					{breakdown.commonTrapWarning !== undefined &&
						breakdown.commonTrapWarning.trim().length > 0 && (
							<div
								data-slot="byok-common-trap-warning"
								className="rounded-none border-l-4 border-destructive bg-destructive/10 p-3 text-xs"
							>
								<p className="font-bold text-destructive">
									{t.byok.trapWarningTitle}
								</p>
								<StemMarkdownRenderer markdown={breakdown.commonTrapWarning} />
							</div>
						)}

					{socraticHints.length > 0 && (
						<div data-slot="byok-socratic-hints" className="space-y-2 pt-1">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<p className="text-xs font-bold text-foreground">
									{t.byok.socraticHintsHeadingFormat(
										visibleSocraticHints.length,
										socraticHints.length
									)}
								</p>
								{activeItem.unlockedHintCount < socraticHints.length && (
									<Button
										type="button"
										size="xs"
										variant="outline"
										data-slot="byok-unlock-next-hint-btn"
										onClick={() =>
											updateActiveItem((curr) => ({
												...curr,
												unlockedHintCount: Math.min(
													socraticHints.length,
													curr.unlockedHintCount + 1
												)
											}))
										}
									>
										{t.byok.unlockNextHintButton}
									</Button>
								)}
							</div>
							<div className="space-y-2">
								{visibleSocraticHints.map((hint) => (
									<div
										key={`${hint.stage}-${hint.title}`}
										className="space-y-1 rounded bg-background/90 p-3 text-xs"
									>
										<div className="flex items-center justify-between gap-2">
											<span className="font-semibold text-foreground">
												{hint.title}
											</span>
											<Badge variant="outline">{hint.stage}</Badge>
										</div>
										<StemMarkdownRenderer markdown={hint.hintMarkdown} />
										<p className="italic text-muted-foreground">
											{hint.guidingQuestion}
										</p>
									</div>
								))}
							</div>
						</div>
					)}
				</div>
			</section>

			<BackwardStepperDrill
				resetKey={`byok:${activeItem.queueItemId}:${breakdown.title}:${breakdown.backwardTree.goalNodeId}`}
				tree={breakdown.backwardTree}
				title={t.byok.practiceStepperTitle}
			/>

			<section
				data-slot="byok-forward-execution-card"
				className="space-y-3 border-t border-border pt-4"
			>
				<div className="flex items-center justify-between gap-2">
					<h3 className="text-sm font-bold text-foreground">
						{t.byok.forwardSolutionTitle}
					</h3>
					<Button
						type="button"
						size="xs"
						variant="outline"
						data-slot="byok-toggle-solution-reveal"
						onClick={() =>
							updateActiveItem((curr) => ({
								...curr,
								isSolutionRevealed: !curr.isSolutionRevealed
							}))
						}
					>
						{activeItem.isSolutionRevealed
							? t.byok.hideSolutionButton
							: t.byok.revealSolutionButton}
					</Button>
				</div>
				{activeItem.isSolutionRevealed && (
					<div className="space-y-2 text-xs">
						{breakdown.forwardExecution.steps.map((step) => (
							<div
								key={step.stepNumber}
								className="space-y-1 rounded bg-muted/30 p-3"
							>
								<p className="font-semibold text-foreground">
									{t.byok.forwardStepLabelFormat(
										step.stepNumber,
										step.description
									)}
								</p>
								<StemMarkdownRenderer
									markdown={`$$${step.latexExpression}$$`}
								/>
							</div>
						))}
						<div className="rounded bg-primary/10 p-3 font-bold text-foreground">
							{t.byok.finalAnswerLabel} (
							{breakdown.forwardExecution.finalAnswerText})
						</div>
					</div>
				)}
			</section>
		</div>
	) : null

	const followUpChatCardNode = (
		<ByokFollowUpChatCard
			key={activeItem.queueItemId}
			resetKey={activeItem.queueItemId}
			variant="canvas"
			headerSlot={breakdownSolutionNode ?? undefined}
			followUpMessages={activeItem.followUpMessages}
			followUpDraft={activeItem.followUpDraft}
			suggestedFollowUps={suggestedFollowUps}
			isSendingFollowUp={isSendingFollowUp}
			streamingTurnId={activeRunState.streamingTurnId}
			isDrawingOnCanvas={uiSessionState.drawingCanvasThreadIds.has(
				activeItem.queueItemId
			)}
			lastCanvasAction={visibleCanvasAction}
			onUndoCanvasAction={
				visibleCanvasAction !== null ? handleUndoCanvasAction : undefined
			}
			onViewInStudio={
				conceptPack !== undefined ? handleViewInStudio : undefined
			}
			byokMessages={t.byok}
			locale={locale}
			provider={provider}
			selectedModel={selectedModel}
			availableModels={availableModels}
			modelsByProvider={composerModelsByProvider}
			connectionProbeByProvider={uiSessionState.connectionProbeByProvider}
			hasKeyByProvider={hasKeyByProvider}
			hasConfiguredAuth={hasConfiguredAuth}
			enabledProviders={enabledProviders}
			attachments={activeItem.attachments}
			onRemoveAttachment={(attachmentId) =>
				updateActiveItem((curr) => ({
					...curr,
					attachments: curr.attachments.filter(
						(item) => item.attachmentId !== attachmentId
					)
				}))
			}
			onUploadImageFile={handleImageAttachmentUpload}
			onUploadExerciseFile={
				mode === "page"
					? (file) => {
							void handleFileUpload(file)
						}
					: undefined
			}
			onOpenStructuredBuilder={
				mode === "page"
					? () => {
							setIntakeMode("manual_structured")
							setUiSessionState((prev) => ({
								...prev,
								showExerciseToolsPanel: true
							}))
						}
					: undefined
			}
			onGenerateBreakdown={() => {
				void handleGenerate()
			}}
			isGeneratingBreakdown={isGenerating}
			composerOverlaySlot={composerOverlayNode}
			onSelectProvider={handleSelectProvider}
			onSelectModel={(next) => handleSelectModel(next)}
			onOpenProviderSettings={handleOpenProviderSettings}
			includeStudioSkills={onFocusStudioTool !== undefined}
			studioSkillTools={
				onFocusStudioTool !== undefined
					? ["mindmap", "whiteboard"]
					: undefined
			}
			onSelectLocalSkill={(skill) => {
				if (
					skill.kind === "studio" &&
					(skill.studioTab === "whiteboard" || skill.studioTab === "mindmap")
				) {
					onFocusStudioTool?.(skill.studioTab)
				} else if (
					skill.kind === "coaching" &&
					skill.coachingStyle !== undefined
				) {
					setUiSessionState((prev) => ({
						...prev,
						coachingStyleOverride: skill.coachingStyle
					}))
				}
			}}
			onFollowUpDraftChange={(nextDraft) => {
				updateActiveItem((curr) => ({
					...curr,
					followUpDraft: nextDraft
				}))
			}}
			onRewindFollowUpTurn={handleRewindFollowUpTurn}
			onSendFollowUp={handleSendFollowUp}
			onStopStreaming={() => handleStopTurn(activeItem.queueItemId)}
		/>
	)

	const activeProviderProbe = uiSessionState.connectionProbeByProvider[provider]
	const activeProviderTone = resolveProviderStatusTone(
		provider,
		activeProviderProbe,
		hasKeyByProvider[provider]
	)
	const activeProviderDotStatus: "online" | "offline" | "away" | "busy" =
		activeProviderTone === "ready"
			? "online"
			: activeProviderTone === "error"
				? "busy"
				: !hasKeyByProvider[provider] &&
					  doesByokProviderRequireApiKey(provider)
					? "offline"
					: "away"
	const customModelsByProvider: Readonly<
		Record<ByokProviderKind, ReadonlyArray<string>>
	> = {
		gemini: readCustomModelsFor("gemini"),
		openai: readCustomModelsFor("openai"),
		anthropic: readCustomModelsFor("anthropic"),
		openrouter: readCustomModelsFor("openrouter"),
		ollama: readCustomModelsFor("ollama"),
		lmstudio: readCustomModelsFor("lmstudio")
	}
	const apiKeyByProvider: Readonly<Record<ByokProviderKind, string>> = {
		gemini: configState.apiKeys.gemini,
		openai: configState.apiKeys.openai,
		anthropic: configState.apiKeys.anthropic,
		openrouter: configState.apiKeys.openrouter,
		ollama: configState.apiKeys.ollama,
		lmstudio: configState.apiKeys.lmstudio
	}
	const activeProviderSetupPrompt = resolveActiveProviderSetupPrompt({
		provider,
		selectedModel,
		hasKey: hasKeyByProvider[provider],
		localBaseUrl: localBaseUrlByProvider[provider],
		probe: activeProviderProbe,
		byokMessages: t.byok,
		workspaceCopy
	})
	const isProbingActiveProvider =
		uiSessionState.isRefreshingAllProviders ||
		uiSessionState.probingProvider === provider
	const providerSetupPromptNode =
		activeProviderSetupPrompt !== null ? (
			<div
				className={
					mode === "page"
						? "shrink-0 px-4 pt-3 sm:px-5"
						: "shrink-0 px-4 pt-3"
				}
			>
				<div
					role="status"
					data-slot="tutor-provider-setup-prompt"
					data-prompt-kind={activeProviderSetupPrompt.kind}
					className={
						activeProviderSetupPrompt.tone === "error"
							? "@container mx-auto w-full max-w-3xl overflow-hidden rounded border-2 border-destructive/75 bg-card text-foreground elevate-destructive"
							: "@container mx-auto w-full max-w-3xl overflow-hidden rounded border-2 border-border bg-card text-foreground elevate"
					}
				>
					<div
						className={
							activeProviderSetupPrompt.tone === "error"
								? "flex flex-col gap-3 bg-destructive/5 px-4 py-3.5 @lg:flex-row @lg:items-center @lg:justify-between @lg:gap-4"
								: "flex flex-col gap-3 px-4 py-3.5 @lg:flex-row @lg:items-center @lg:justify-between @lg:gap-4"
						}
					>
						<div className="flex min-w-0 flex-1 items-start gap-3">
							<div className="relative flex size-9 shrink-0 items-center justify-center rounded-sm border-2 border-border bg-muted/45">
								<AiProviderIcon provider={provider} className="size-5" />
								<StatusDot
									size="sm"
									status={activeProviderDotStatus}
									className="absolute -right-1 -bottom-1 ring-2 ring-card"
								/>
							</div>
							<div className="min-w-0 flex-1 space-y-0.5">
								<p className="text-[13px] font-bold leading-snug tracking-[-0.01em] text-foreground">
									{activeProviderSetupPrompt.title}
								</p>
								<p className="text-xs leading-relaxed text-muted-foreground">
									{activeProviderSetupPrompt.description}
								</p>
							</div>
						</div>
						<div className="flex shrink-0 flex-wrap items-center gap-2 pl-12 @lg:pl-0">
							{activeProviderSetupPrompt.canTestInline && (
								<Button
									type="button"
									size="sm"
									variant="secondary"
									data-slot="tutor-prompt-test-connection-btn"
									disabled={isProbingActiveProvider}
									onClick={() => {
										void handleProbeConnection(provider)
									}}
								>
									{isProbingActiveProvider
										? t.byok.testingConnectionButton
										: activeProviderSetupPrompt.kind === "connection_failed"
											? workspaceCopy.setupPromptRetryAction
											: workspaceCopy.setupPromptTestAction}
								</Button>
							)}
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="tutor-prompt-open-settings-btn"
								onClick={handleOpenProviderSettings}
							>
								{workspaceCopy.setupPromptConfigureAction}
							</Button>
						</div>
					</div>
					{activeProviderSetupPrompt.quickGuide !== undefined ? (
						<div
							data-slot={activeProviderSetupPrompt.quickGuide.slot}
							className="flex items-start gap-3 border-t border-border bg-muted/35 px-4 py-2.5 text-xs"
						>
							<div className="flex w-9 shrink-0 items-center justify-center pt-0.5">
								<KeyRound
									className="size-3.5 text-accent-ink"
									aria-hidden="true"
								/>
							</div>
							<div className="min-w-0 flex-1 space-y-1">
								<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
									<p className="font-semibold leading-snug text-foreground">
										{activeProviderSetupPrompt.quickGuide.title}
									</p>
									<a
										href={activeProviderSetupPrompt.quickGuide.keyPortalUrl}
										target="_blank"
										rel="noopener noreferrer"
										data-slot="tutor-quick-guide-portal-link"
										className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-accent-ink underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
									>
										<span>
											{activeProviderSetupPrompt.quickGuide.keyPortalLabel}
										</span>
										<ExternalLink
											className="size-3 shrink-0"
											aria-hidden="true"
										/>
									</a>
								</div>
								<p className="text-xs leading-relaxed text-muted-foreground">
									{activeProviderSetupPrompt.quickGuide.steps}
								</p>
							</div>
						</div>
					) : null}
				</div>
			</div>
		) : null

	const providerSettingsDialogNode = (
		<TutorProviderSettingsDialog
			open={uiSessionState.providerSettingsDialogOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					probeGenerationSeqRef.current += 1
					probeAbortRef.current?.abort()
				}
				setUiSessionState((prev) => ({
					...prev,
					providerSettingsDialogOpen: nextOpen,
					...(nextOpen
						? {}
						: {
								probingProvider: null,
								isRefreshingAllProviders: false,
								bannerErrorMessage: null,
								bannerErrorProvider: null
							})
				}))
			}}
			activeProvider={provider}
			activeModel={selectedModel}
			selectedProvider={uiSessionState.providerSettingsSelected}
			selectedProviderModel={resolveSelectableByokModel(
				uiSessionState.providerSettingsSelected,
				stickyModelSelectionByProvider[uiSessionState.providerSettingsSelected]
					?.model,
				readCustomModelsFor(uiSessionState.providerSettingsSelected),
				uiSessionState.connectionProbeByProvider[
					uiSessionState.providerSettingsSelected
				]?.discoveredModels
			)}
			bannerErrorMessage={uiSessionState.bannerErrorMessage}
			bannerErrorProvider={uiSessionState.bannerErrorProvider}
			onSelectProviderTab={(nextProv) => {
				setCustomModelDraft("")
				setUiSessionState((prev) => ({
					...prev,
					providerSettingsSelected: nextProv,
					providerDialogModelSearch: "",
					bannerErrorMessage: null,
					bannerErrorProvider: null
				}))
			}}
			enabledProviders={enabledProviders}
			onToggleProviderEnabled={handleToggleProviderEnabled}
			apiKeyByProvider={apiKeyByProvider}
			apiKeyLabelByProvider={apiKeyLabelsByProvider}
			localBaseUrlByProvider={localBaseUrlByProvider}
			customModelsByProvider={customModelsByProvider}
			modelsByProvider={modelsByProvider}
			rememberKeyOnDevice={rememberKeyOnDevice}
			connectionProbeByProvider={uiSessionState.connectionProbeByProvider}
			probingProvider={uiSessionState.probingProvider}
			isRefreshingAll={uiSessionState.isRefreshingAllProviders}
			hasCheckedAny={uiSessionState.hasCheckedAnyProvider}
			modelSearchQuery={uiSessionState.providerDialogModelSearch}
			customModelDraft={customModelDraft}
			byokMessages={t.byok}
			workspaceCopy={workspaceCopy}
			onModelSearchChange={(next) =>
				setUiSessionState((prev) => ({
					...prev,
					providerDialogModelSearch: next
				}))
			}
			onCustomModelDraftChange={setCustomModelDraft}
			onAddCustomModel={(targetProv) => handleAddCustomModel(targetProv)}
			onRemoveCustomModel={(targetProv, slug) =>
				handleRemoveCustomModel(slug, targetProv)
			}
			onApiKeyChange={(targetProv, nextKey) =>
				handleApiKeyChange(nextKey, targetProv)
			}
			onClearApiKey={(targetProv) => handleClearApiKey(targetProv)}
			onLocalBaseUrlChange={(targetProv, nextUrl) =>
				handleLocalBaseUrlChange(nextUrl, targetProv)
			}
			onToggleRememberKeyOnDevice={handleToggleRememberKeyOnDevice}
			onSelectActiveModel={(targetProv, slug) =>
				handleSelectDiscoveredModel(slug, targetProv)
			}
			onTestConnection={(targetProv) => {
				void handleProbeConnection(targetProv)
			}}
			onRefreshAll={() => {
				void handleRefreshAllProviders()
			}}
		/>
	)

	if (mode === "page") {
		const formatTutorSubjectLabel = (scope: TutorSubjectScope): string =>
			scope === "general"
				? workspaceCopy.generalSubjectLabel
				: formatSubjectLabel(scope, locale)
		const settledCount = questionQueue.filter(
			(item) => item.breakdown !== null
		).length
		const threadsBySubject = new Map<
			TutorSubjectScope,
			Array<TutorQueueQuestionItem>
		>()
		for (const scope of TUTOR_SUBJECT_SCOPES) {
			threadsBySubject.set(scope, [])
		}
		for (const qItem of questionQueue) {
			const bucket = threadsBySubject.get(qItem.subject)
			if (bucket !== undefined) {
				bucket.push(qItem)
			} else {
				threadsBySubject.get("general")?.push(qItem)
			}
		}
		const expandedSubjectSet = new Set<string>(
			uiSessionState.expandedSubjectIds.map((scope) => `subject:${scope}`)
		)
		const activeSubjectLabel = formatTutorSubjectLabel(activeItem.subject)
		const handleLinkLessonToActiveThread = (nextPack: ConceptPack | null) => {
			const nextSubject: TutorSubjectScope =
				nextPack !== null &&
				activeItem.subject === "general" &&
				isSelectableStemSubject(nextPack.subject)
					? nextPack.subject
					: activeItem.subject
			updateActiveItem((curr) => {
				const { conceptId: _prevConceptId, ...rest } = curr
				return {
					...rest,
					subject: nextSubject,
					...(nextPack !== null ? { conceptId: nextPack.conceptId } : {})
				}
			})
			if (nextPack !== null) {
				onSelectConceptId?.(nextPack.conceptId)
			}
			setUiSessionState((prev) => ({
				...prev,
				lessonPickerOpen: false,
				expandedSubjectIds: prev.expandedSubjectIds.includes(nextSubject)
					? prev.expandedSubjectIds
					: [...prev.expandedSubjectIds, nextSubject]
			}))
		}

		const tutorSidebarContent = (
			<div
				data-slot="tutor-left-sidebar"
				className="flex h-full min-w-0 flex-col overflow-hidden bg-muted/15"
			>
							<div
								data-slot="tutor-sidebar-header"
								className="flex h-12 shrink-0 items-center justify-between gap-2 border-b-2 border-border bg-background px-3"
							>
								<span className="truncate text-xs font-bold text-foreground">
									{t.nav.tutor}
								</span>
								{settledCount > 0 && (
									<Badge variant="outline" className="shrink-0 text-[10px]">
										{workspaceCopy.settledThreadsHeading} ({settledCount})
									</Badge>
								)}
							</div>

							<div
								data-slot="tutor-conversation-tree"
								className="flex-1 space-y-2.5 overflow-y-auto px-2 py-2.5"
							>
								<div className="flex items-center justify-between gap-2 px-1">
									<span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
										{workspaceCopy.subjectTreeHeading}
									</span>
								</div>

								<div data-slot="byok-question-queue">
								<Tree.Root
									aria-label={workspaceCopy.subjectTreeHeading}
									data-slot="tutor-subject-tree"
									expandedIds={expandedSubjectSet}
									onExpandedIdsChange={(nextExpandedSet) => {
										const nextSubjects = TUTOR_SUBJECT_SCOPES.filter((scope) =>
											nextExpandedSet.has(`subject:${scope}`)
										)
										setUiSessionState((prev) => ({
											...prev,
											expandedSubjectIds: nextSubjects
										}))
									}}
									selectedId={
										activeQueueItemId !== null
											? `thread:${activeQueueItemId}`
											: null
									}
									onSelectedIdChange={(nextId) => {
										if (nextId.startsWith("thread:")) {
											handleSelectQueueItem(nextId.slice("thread:".length))
										}
									}}
								>
									{TUTOR_SUBJECT_SCOPES.map((subjectScope) => {
										const subjectLabel = formatTutorSubjectLabel(subjectScope)
										const subjectThreads =
											threadsBySubject.get(subjectScope) ?? []
										const isActiveDraftSubject =
											activeQueueItemId === null &&
											activeItem.subject === subjectScope
										return (
											<Tree.Item
												key={subjectScope}
												itemId={`subject:${subjectScope}`}
												isBranch
												selected={isActiveDraftSubject}
												data-subject={subjectScope}
											>
												<Tree.ItemRow>
													<Tree.ItemTrigger
														data-slot="tutor-subject-branch-trigger"
														data-subject={subjectScope}
													>
														<SubjectIcon subject={subjectScope} size="sm" />
														<span className="min-w-0 flex-1 truncate">
															{subjectLabel}
														</span>
														{subjectThreads.length > 0 && (
															<Badge
																variant="secondary"
																className="shrink-0 px-1.5 py-0 text-[10px]"
															>
																{subjectThreads.length}
															</Badge>
														)}
													</Tree.ItemTrigger>
													<Tree.ItemAction>
														<Button
															type="button"
															size="icon"
															variant="ghost"
															data-slot="tutor-subject-new-chat-btn"
															data-subject={subjectScope}
															aria-label={workspaceCopy.newChatInSubjectAriaFormat(
																subjectLabel
															)}
															title={workspaceCopy.newChatInSubjectAriaFormat(
																subjectLabel
															)}
															onClick={() =>
																handleAddBlankQuestionToQueue(subjectScope)
															}
															className="size-6 shrink-0 opacity-75 hover:opacity-100"
														>
															<Plus className="size-3.5" aria-hidden="true" />
														</Button>
													</Tree.ItemAction>
												</Tree.ItemRow>

												<Tree.Group>
													{subjectThreads.length === 0 ? (
														<button
															type="button"
															onClick={() =>
																handleAddBlankQuestionToQueue(subjectScope)
															}
															className="inline-flex items-center gap-1 rounded-sm px-2 py-1 text-left text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
														>
															<Plus className="size-3 shrink-0" aria-hidden="true" />
															<span>{workspaceCopy.newChatAction}</span>
														</button>
													) : (
														subjectThreads.map((qItem, idx) => {
															const isActive =
																activeQueueItemId !== null &&
																qItem.queueItemId === activeQueueItemId
															const qRunState =
																threadRunsByItemId[qItem.queueItemId] ??
																IDLE_THREAD_RUN_STATE
															const isQRunning = qRunState.phase !== "idle"
															const itemDisplayLabel =
																qItem.label ||
																t.byok.defaultQuestionLabelFormat(idx + 1)
															const threadConcept =
																resolveConceptPackForItem(qItem)
															return (
																<Tree.Item
																	key={qItem.queueItemId}
																	itemId={`thread:${qItem.queueItemId}`}
																	selected={isActive}
																>
																	<Tree.ItemRow
																		data-slot="byok-queue-item-row"
																		className="items-start"
																	>
																		<Tree.ItemTrigger
																			data-slot="byok-queue-item-button"
																			className="flex-col items-start gap-0.5 py-1"
																		>
																			<div className="flex w-full items-center justify-between gap-1">
																				<span
																					className={`truncate text-foreground ${
																						isActive ? "font-semibold" : ""
																					}`}
																				>
																					{itemDisplayLabel}
																				</span>
																				<Badge
																					variant={
																						isQRunning
																							? "secondary"
																							: qItem.breakdown !== null
																								? "default"
																								: "outline"
																					}
																					className="shrink-0 px-1.5 py-0 text-[10px]"
																				>
																					{isQRunning
																						? t.byok.streamingIndicator
																						: qItem.breakdown !== null
																							? t.byok.queueStatusSolved
																							: `${qItem.followUpMessages.length}`}
																				</Badge>
																			</div>
																			<span className="line-clamp-1 w-full text-[11px] text-muted-foreground">
																				{qItem.studentQuestion.trim() ||
																					qItem.followUpMessages[0]?.content.trim() ||
																					t.byok.queueEmptyQuestion}
																			</span>
																			{threadConcept !== undefined && (
																				<span className="inline-flex max-w-full items-center gap-1 truncate text-[10px] font-medium text-accent-ink">
																					<BookOpen
																						className="size-2.5 shrink-0"
																						aria-hidden="true"
																					/>
																					<span className="truncate">
																						{threadConcept.title}
																					</span>
																				</span>
																			)}
																		</Tree.ItemTrigger>
																		<Tree.ItemAction>
																			<Button
																				type="button"
																				size="icon"
																				variant="ghost"
																				data-slot="byok-delete-thread-button"
																				aria-label={`${workspaceCopy.deleteThreadAria}: ${itemDisplayLabel}`}
																				title={workspaceCopy.deleteThreadAria}
																				onClick={() =>
																					setUiSessionState((prev) => ({
																						...prev,
																						pendingDeleteQueueItemId:
																							qItem.queueItemId
																					}))
																				}
																				className="mt-0.5 size-6 shrink-0 opacity-60 hover:text-destructive hover:opacity-100"
																			>
																				<Trash2
																					className="size-3.5"
																					aria-hidden="true"
																				/>
																			</Button>
																		</Tree.ItemAction>
																	</Tree.ItemRow>
																</Tree.Item>
															)
														})
													)}
												</Tree.Group>
											</Tree.Item>
										)
									})}
								</Tree.Root>
								</div>

								{questionQueue.length === 0 && (
									<div
										data-slot="tutor-empty-threads"
										className="space-y-1 rounded border-2 border-dashed border-border bg-background/60 px-2.5 py-3 text-center"
									>
										<p className="text-xs font-semibold text-foreground">
											{workspaceCopy.emptyThreadsHeading}
										</p>
										<p className="text-[11px] leading-relaxed text-muted-foreground">
											{workspaceCopy.emptyThreadsHint}
										</p>
									</div>
								)}
							</div>

							<div
								data-slot="tutor-sidebar-footer"
								className="flex shrink-0 items-center justify-between gap-2 border-t-2 border-border bg-background px-2.5 py-2"
							>
								<div className="flex items-center gap-1">
									{onBackToLearn !== undefined && (
										<Button
											type="button"
											size="icon"
											variant="ghost"
											data-slot="tutor-back-home-button"
											aria-label={workspaceCopy.homeAria}
											title={workspaceCopy.homeAria}
											onClick={onBackToLearn}
											className="size-8"
										>
											<Home className="size-4" aria-hidden="true" />
										</Button>
									)}
									<Button
										type="button"
										size="icon"
										variant="ghost"
										data-slot="tutor-provider-settings-trigger"
										aria-label={workspaceCopy.providerSetupToggleLabel}
										title={workspaceCopy.providerSetupToggleLabel}
										onClick={handleOpenProviderSettings}
										className="relative size-8"
									>
										<Settings className="size-4" aria-hidden="true" />
										<StatusDot
											size="sm"
											status={activeProviderDotStatus}
											className="absolute right-1 bottom-1"
										/>
									</Button>
								</div>
							</div>
						</div>
		)

		const tutorCenterCanvas = (
			<div
				data-slot="tutor-center-chat-canvas"
				className="flex h-full min-w-0 flex-col overflow-hidden bg-background"
			>
				<div
					data-slot="tutor-center-thread-header"
					className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-background px-3 py-1.5 sm:px-5"
				>
					<div className="flex min-w-0 flex-wrap items-center gap-2">
						{!isDesktopViewport && (
							<UiDrawer.Root side="left">
								<UiDrawer.Trigger
									data-slot="tutor-mobile-sidebar-trigger"
									aria-label={t.nav.tutorOpenSidebarAria}
									className="inline-flex size-8 shrink-0 items-center justify-center rounded border-2 border-border bg-secondary text-secondary-foreground transition-colors hover:border-primary-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									<PanelLeftOpen className="size-4" aria-hidden="true" />
								</UiDrawer.Trigger>
								<UiDrawer.Content className="w-[min(20rem,90vw)] bg-background">
									<UiDrawer.Title className="sr-only">
										{t.nav.tutor}
									</UiDrawer.Title>
									<UiDrawer.Description className="sr-only">
										{workspaceCopy.subjectTreeHeading}
									</UiDrawer.Description>
									{tutorSidebarContent}
								</UiDrawer.Content>
							</UiDrawer.Root>
						)}
									<Badge
										variant="secondary"
										data-slot="tutor-active-subject-badge"
									>
										{activeSubjectLabel}
									</Badge>
									<span className="truncate text-sm font-bold text-foreground">
										{activeQueueItemId === null &&
										activeItem.examQuestion === undefined
											? workspaceCopy.newChatAction
											: activeItem.label}
									</span>
									{activeItem.examQuestion !== undefined && (
										<Badge
											variant="outline"
											data-slot="byok-grounded-question-badge"
											className="max-w-[16rem] truncate"
										>
											{t.byok.groundedBadgePrefix}:{" "}
											{activeItem.examQuestion.promptMarkdown
												.replace(/\s+/g, " ")
												.trim()
												.slice(0, 36)}
										</Badge>
									)}
									{availableConceptPacks !== undefined &&
										availableConceptPacks.length > 0 && (
											<div
												data-slot="tutor-thread-lesson-control"
												className="flex items-center gap-1"
											>
												<Popover.Root
													open={uiSessionState.lessonPickerOpen}
													onOpenChange={(nextOpen) =>
														setUiSessionState((prev) => ({
															...prev,
															lessonPickerOpen: nextOpen
														}))
													}
												>
													<Popover.Trigger
														data-slot="tutor-attach-lesson-trigger"
														className="inline-flex h-6 max-w-[16rem] items-center gap-1 rounded-sm border-2 border-border bg-background px-2 text-[11px] font-medium text-foreground transition-colors hover:border-primary-border hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
													>
														<BookOpen
															className="size-3 shrink-0 text-muted-foreground"
															aria-hidden="true"
														/>
														<span className="truncate">
															{activeThreadConceptPack !== undefined
																? activeThreadConceptPack.title
																: workspaceCopy.attachLessonAction}
														</span>
													</Popover.Trigger>
													<Popover.Portal>
														<Popover.Positioner align="start" sideOffset={6}>
															<Popover.Popup
																data-slot="tutor-lesson-picker-popover"
																className="w-72 max-w-[calc(100vw-2rem)] p-1.5"
															>
																<p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
																	{workspaceCopy.lessonPickerTitle}
																</p>
																<div className="max-h-60 space-y-0.5 overflow-y-auto">
																	<button
																		type="button"
																		onClick={() =>
																			handleLinkLessonToActiveThread(null)
																		}
																		className={`flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-xs hover:bg-accent ${
																			activeThreadConceptPack === undefined
																				? "bg-primary/12 font-semibold text-foreground"
																				: "text-muted-foreground"
																		}`}
																	>
																		<span>{workspaceCopy.noLessonLinked}</span>
																		{activeThreadConceptPack === undefined && (
																			<Check
																				className="size-3.5 shrink-0 text-primary"
																				aria-hidden="true"
																			/>
																		)}
																	</button>
																	{availableConceptPacks.map((pack) => {
																		const isSelectedPack =
																			activeThreadConceptPack?.conceptId ===
																			pack.conceptId
																		return (
																			<button
																				key={pack.conceptId}
																				type="button"
																				onClick={() =>
																					handleLinkLessonToActiveThread(pack)
																				}
																				className={`flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-xs hover:bg-accent ${
																					isSelectedPack
																						? "bg-primary/12 font-semibold text-foreground"
																						: "text-foreground"
																				}`}
																			>
																				<span className="min-w-0 flex-1 truncate">
																					{pack.title}
																				</span>
																				<span className="shrink-0 text-[10px] text-muted-foreground">
																					{formatSubjectLabel(
																						pack.subject,
																						locale
																					)}
																				</span>
																			</button>
																		)
																	})}
																</div>
															</Popover.Popup>
														</Popover.Positioner>
													</Popover.Portal>
												</Popover.Root>
												{activeThreadConceptPack !== undefined && (
													<Button
														type="button"
														size="icon"
														variant="ghost"
														data-slot="tutor-detach-lesson-btn"
														aria-label={workspaceCopy.detachLessonAria}
														title={workspaceCopy.detachLessonAria}
														onClick={() => handleLinkLessonToActiveThread(null)}
														className="size-6"
													>
														<X className="size-3" aria-hidden="true" />
													</Button>
												)}
											</div>
										)}
								</div>
								<span className="text-[11px] font-medium text-muted-foreground">
									{t.byok.badge}
								</span>
							</div>

							{displayedErrorMessage && (
								<div
									role="alert"
									data-slot="byok-page-error-banner"
									className="shrink-0 border-b-2 border-destructive/40 bg-destructive/10 px-4 py-2 sm:px-5"
								>
									<div className="mx-auto flex w-full max-w-3xl items-center gap-2 text-xs font-medium text-destructive">
										<AlertCircle
											className="size-3.5 shrink-0"
											aria-hidden="true"
										/>
										<span>{displayedErrorMessage}</span>
									</div>
								</div>
							)}

							{providerSetupPromptNode}

							{followUpChatCardNode}
			</div>
		)

		return (
			<aside
				aria-label={t.byok.asideAria}
				data-slot="byok-tutor-page"
				className="flex h-full w-full flex-1 overflow-hidden bg-background"
			>
				<ResizablePanelGroup
					orientation="horizontal"
					data-slot="tutor-two-pane-layout"
					className="h-full w-full bg-background"
				>
					{isDesktopViewport && (
						<>
							<ResizablePanel
								defaultSize="280px"
								minSize="220px"
								maxSize="420px"
								className="h-full"
							>
								{tutorSidebarContent}
							</ResizablePanel>

							<ResizableHandle withHandle />
						</>
					)}

					<ResizablePanel minSize="50%" className="h-full">
						{tutorCenterCanvas}
					</ResizablePanel>
				</ResizablePanelGroup>

				{providerSettingsDialogNode}
				<ConfirmAlertDialog
					open={uiSessionState.pendingDeleteQueueItemId !== null}
					onOpenChange={(nextOpen) => {
						if (!nextOpen) {
							setUiSessionState((prev) => ({
								...prev,
								pendingDeleteQueueItemId: null
							}))
						}
					}}
					title={workspaceCopy.deleteConfirmTitle}
					description={workspaceCopy.deleteConfirmDescription}
					cancelLabel={workspaceCopy.deleteCancelAction}
					confirmLabel={workspaceCopy.deleteConfirmAction}
					confirmVariant="destructive"
					agentConfirm="Permanently deletes the selected AI Tutor conversation from browser storage"
					onConfirm={() => {
						const targetId = uiSessionState.pendingDeleteQueueItemId
						setUiSessionState((prev) => ({
							...prev,
							pendingDeleteQueueItemId: null
						}))
						if (targetId !== null) {
							handleDeleteQueueItem(targetId)
						}
					}}
				/>
			</aside>
		)
	}

	return (
		<aside
			aria-label={t.byok.asideAria}
			data-slot="byok-tutor-drawer"
			className="flex h-full min-h-0 flex-col overflow-hidden bg-background"
		>
			<header className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-b-2 border-border bg-background px-4 py-2">
				<div className="flex min-w-0 items-center gap-2">
					<h2 className="truncate font-sans text-sm font-bold text-foreground">
						{t.byok.title}
					</h2>
					{activeItem.examQuestion !== undefined && (
						<Badge
							variant="outline"
							data-slot="byok-grounded-question-badge"
							className="max-w-[13rem] shrink-0 truncate"
						>
							{t.byok.groundedBadgePrefix}:{" "}
							{activeItem.examQuestion.promptMarkdown
								.replace(/\s+/g, " ")
								.trim()
								.slice(0, 30)}
						</Badge>
					)}
				</div>
				<div className="flex shrink-0 items-center gap-1">
					<Button
						type="button"
						size="icon"
						variant="ghost"
						data-slot="tutor-provider-settings-trigger"
						aria-label={workspaceCopy.providerSetupToggleLabel}
						title={workspaceCopy.providerSetupToggleLabel}
						onClick={handleOpenProviderSettings}
						className="relative size-8"
					>
						<Settings className="size-4" aria-hidden="true" />
						<StatusDot
							size="sm"
							status={activeProviderDotStatus}
							className="absolute right-1 bottom-1"
						/>
					</Button>
					{onOpenFullPageTutor !== undefined && (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							data-slot="byok-open-studio-page"
							onClick={() => {
								flushPersistStoreRef.current?.()
								onOpenFullPageTutor()
							}}
						>
							{t.byok.openStudioButton}
						</Button>
					)}
					{onCloseDrawer !== undefined && (
						<Button
							type="button"
							size="icon"
							variant="ghost"
							data-slot="byok-close-drawer-button"
							aria-label={t.byok.pickerCancelButton}
							onClick={() => {
								flushPersistStoreRef.current?.()
								onCloseDrawer()
							}}
							className="size-8"
						>
							<X className="size-4" aria-hidden="true" />
						</Button>
					)}
				</div>
			</header>

			{displayedErrorMessage && (
				<div
					role="alert"
					data-slot="byok-drawer-error-banner"
					className="shrink-0 border-b-2 border-destructive/40 bg-destructive/10 px-4 py-2 text-xs font-medium text-destructive"
				>
					<div className="flex items-center gap-2">
						<AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
						<span>{displayedErrorMessage}</span>
					</div>
				</div>
			)}

			{providerSetupPromptNode}

			<div
				data-slot="byok-drawer-chat-panel"
				className="flex min-h-0 flex-1 flex-col overflow-hidden"
			>
				{followUpChatCardNode}
			</div>

			{providerSettingsDialogNode}
		</aside>
	)
}
