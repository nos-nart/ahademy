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
	isCursorInsideMultilineStemBlock,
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
import { useAtomMount, useAtomSet, useAtomValue } from "@effect/atom-react"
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
	type Dispatch,
	type ReactNode,
	type RefObject,
	type SetStateAction,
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
import {
	desktopSnapshotsAtom,
	desktopSnapshotsSyncAtom,
	refreshDesktopSnapshotsInRegistry
} from "./shared/desktop-atoms"
import { isDesktopRuntime } from "./shared/desktop-bridge"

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

function sanitizeDrawerUid(rawUid: string): string {
	const cleaned = rawUid.replace(/[^a-zA-Z0-9_-]/g, "")
	return cleaned.length > 0 ? cleaned : "drawer"
}

function hashHandoffKey(raw: string): string {
	let hash = 0x811c9dc5
	for (let idx = 0; idx < raw.length; idx += 1) {
		hash ^= raw.charCodeAt(idx)
		hash = Math.imul(hash, 0x01000193)
	}
	return (hash >>> 0).toString(16).padStart(8, "0")
}

function resolveEnabledByokProvider(
	preferred: ByokProviderKind,
	fallback: ByokProviderKind,
	enabledProviders: Readonly<Record<ByokProviderKind, boolean>>
): ByokProviderKind {
	if (enabledProviders[preferred]) {
		return preferred
	}
	if (enabledProviders[fallback]) {
		return fallback
	}
	return ALL_PROVIDERS.find((provId) => enabledProviders[provId]) ?? preferred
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
	readonly composerCursor: number | null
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
	composerCursor: null,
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

function findMatchedTurnIdAtScroll(
	container: HTMLDivElement
): string | null {
	const turnNodes = container.querySelectorAll<HTMLElement>(
		"[data-followup-turn-id]"
	)
	if (turnNodes.length === 0) {
		return null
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
	return matchedTurnId
}

function resolveDisplacedDraftForSuggestion(
	savedLiveDraft: string,
	followUpDraft: string,
	suggestion: string
): string {
	if (savedLiveDraft.trim().length > 0) {
		return savedLiveDraft
	}
	if (
		followUpDraft.trim().length > 0 &&
		followUpDraft.trim() !== suggestion.trim()
	) {
		return followUpDraft
	}
	return ""
}

function filterPickerModelsByQuery(
	models: ReadonlyArray<CustomByokModelEntry>,
	provider: ByokProviderKind,
	query: string
): ReadonlyArray<CustomByokModelEntry> {
	const normalized = query.trim().toLowerCase()
	if (normalized.length === 0) {
		return models
	}
	const providerLabelLower = BYOK_PROVIDER_CATALOG[provider].label.toLowerCase()
	return models.filter(
		(modelOption) =>
			modelOption.slug.toLowerCase().includes(normalized) ||
			modelOption.label.toLowerCase().includes(normalized) ||
			providerLabelLower.includes(normalized)
	)
}

function resolveComposerActiveModels(input: {
	readonly activePickerProvider: ByokProviderKind
	readonly provider: ByokProviderKind | undefined
	readonly availableModels: ReadonlyArray<CustomByokModelEntry> | undefined
	readonly modelsByProvider:
		| Readonly<Record<ByokProviderKind, ReadonlyArray<CustomByokModelEntry>>>
		| undefined
}): ReadonlyArray<CustomByokModelEntry> {
	if (input.modelsByProvider?.[input.activePickerProvider] !== undefined) {
		return input.modelsByProvider[input.activePickerProvider]
	}
	if (
		input.activePickerProvider === input.provider &&
		input.availableModels !== undefined
	) {
		return input.availableModels
	}
	return BYOK_PROVIDER_CATALOG[input.activePickerProvider].builtInModels
}

function resolveActiveProviderTone(input: {
	readonly provider: ByokProviderKind | undefined
	readonly connectionProbeByProvider:
		| Partial<Readonly<Record<ByokProviderKind, ByokProviderProbeResult>>>
		| undefined
	readonly hasKeyByProvider:
		| Partial<Readonly<Record<ByokProviderKind, boolean>>>
		| undefined
	readonly hasConfiguredAuth: boolean
}): "ready" | "error" | "warn" {
	if (input.provider === undefined) {
		return input.hasConfiguredAuth ? "ready" : "warn"
	}
	return resolveProviderStatusTone(
		input.provider,
		input.connectionProbeByProvider?.[input.provider],
		input.hasKeyByProvider?.[input.provider] ?? input.hasConfiguredAuth
	)
}

function handleSkillMenuKeyDown(input: {
	readonly event: React.KeyboardEvent<HTMLTextAreaElement>
	readonly matchingSkills: ReadonlyArray<LocalTutorSkillDefinition>
	readonly clampedSkillIndex: number
	readonly rangeStart: number
	readonly suppressNextLineBreakRef: React.RefObject<boolean>
	readonly setLocalState: React.Dispatch<
		React.SetStateAction<FollowUpComposerLocalState>
	>
	readonly onPickSkill: (skill: LocalTutorSkillDefinition) => void
}): boolean {
	const { event, matchingSkills, clampedSkillIndex } = input
	if (event.key === "Escape") {
		event.preventDefault()
		event.stopPropagation()
		input.setLocalState((prev) => ({
			...prev,
			dismissedSkillRangeStart: input.rangeStart
		}))
		return true
	}
	if (event.key === "ArrowDown") {
		event.preventDefault()
		input.setLocalState((prev) => ({
			...prev,
			highlightedSkillIndex: (clampedSkillIndex + 1) % matchingSkills.length
		}))
		return true
	}
	if (event.key === "ArrowUp") {
		event.preventDefault()
		input.setLocalState((prev) => ({
			...prev,
			highlightedSkillIndex:
				(clampedSkillIndex - 1 + matchingSkills.length) % matchingSkills.length
		}))
		return true
	}
	if (event.key === "Tab" || (event.key === "Enter" && !event.shiftKey)) {
		const chosenSkill = matchingSkills[clampedSkillIndex] ?? matchingSkills[0]
		if (chosenSkill !== undefined) {
			if (event.key === "Enter") {
				input.suppressNextLineBreakRef.current = true
			}
			event.preventDefault()
			input.onPickSkill(chosenSkill)
			return true
		}
	}
	return false
}

function handleTextareaHistoryKeyDown(input: {
	readonly event: React.KeyboardEvent<HTMLTextAreaElement>
	readonly followUpDraft: string
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly promptHistoryState: TutorPromptHistoryState
	readonly setLocalState: React.Dispatch<
		React.SetStateAction<FollowUpComposerLocalState>
	>
	readonly onFollowUpDraftChange: (nextDraft: string) => void
}): void {
	const { event, followUpDraft } = input
	const selStart = event.currentTarget.selectionStart ?? 0
	const selEnd = event.currentTarget.selectionEnd ?? followUpDraft.length
	const isOnBoundaryLine =
		event.key === "ArrowUp"
			? !followUpDraft.slice(0, selStart).includes("\n")
			: !followUpDraft.slice(selEnd).includes("\n")
	if (!isOnBoundaryLine) {
		return
	}
	const stepped = stepTutorPromptHistory({
		followUpMessages: input.followUpMessages,
		currentDraft: followUpDraft,
		state: input.promptHistoryState,
		direction: event.key === "ArrowUp" ? "up" : "down"
	})
	if (stepped !== null) {
		event.preventDefault()
		input.setLocalState((prev) => ({
			...prev,
			promptHistoryState: stepped.nextState
		}))
		input.onFollowUpDraftChange(stepped.nextDraft)
	}
}

function handleModelSearchInputKeyDown(input: {
	readonly event: React.KeyboardEvent<HTMLInputElement>
	readonly filteredPickerModels: ReadonlyArray<CustomByokModelEntry>
	readonly clampedModelIndex: number
	readonly modelSearchQuery: string
	readonly activeModelOption: CustomByokModelEntry | undefined
	readonly setLocalState: React.Dispatch<
		React.SetStateAction<FollowUpComposerLocalState>
	>
	readonly onSelectModelOption: (modelSlug: string) => void
}): void {
	const { event, filteredPickerModels, clampedModelIndex } = input
	if (event.key === "ArrowDown" && filteredPickerModels.length > 0) {
		event.preventDefault()
		input.setLocalState((prev) => ({
			...prev,
			highlightedModelIndex:
				(clampedModelIndex + 1) % filteredPickerModels.length
		}))
		return
	}
	if (event.key === "ArrowUp" && filteredPickerModels.length > 0) {
		event.preventDefault()
		input.setLocalState((prev) => ({
			...prev,
			highlightedModelIndex:
				(clampedModelIndex - 1 + filteredPickerModels.length) %
				filteredPickerModels.length
		}))
		return
	}
	if (
		event.key === "Home" &&
		filteredPickerModels.length > 0 &&
		input.modelSearchQuery.length === 0
	) {
		event.preventDefault()
		input.setLocalState((prev) => ({ ...prev, highlightedModelIndex: 0 }))
		return
	}
	if (
		event.key === "End" &&
		filteredPickerModels.length > 0 &&
		input.modelSearchQuery.length === 0
	) {
		event.preventDefault()
		input.setLocalState((prev) => ({
			...prev,
			highlightedModelIndex: filteredPickerModels.length - 1
		}))
		return
	}
	if (event.key === "Enter" && input.activeModelOption !== undefined) {
		event.preventDefault()
		input.onSelectModelOption(input.activeModelOption.slug)
	}
}

function FollowUpTimelineMinimap({
	minimapItems,
	resolvedActiveMinimapTurnId,
	activeMinimapIndex,
	byokMessages,
	onSelectMinimapTurn,
	onHoverTurn
}: {
	readonly minimapItems: ReturnType<typeof deriveTutorTimelineMinimapItems>
	readonly resolvedActiveMinimapTurnId: string | null
	readonly activeMinimapIndex: number
	readonly byokMessages: I18nMessages["byok"]
	readonly onSelectMinimapTurn: (userMessageId: string) => void
	readonly onHoverTurn: (userMessageId: string | null) => void
}) {
	if (minimapItems.length === 0) {
		return null
	}
	return (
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
					const prevItem = minimapItems[Math.max(0, activeMinimapIndex - 1)]
					if (prevItem !== undefined) {
						onSelectMinimapTurn(prevItem.userMessageId)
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
					const isActive = resolvedActiveMinimapTurnId === item.userMessageId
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
							onClick={() => onSelectMinimapTurn(item.userMessageId)}
							onMouseEnter={() => onHoverTurn(item.userMessageId)}
							onMouseLeave={() => onHoverTurn(null)}
							onFocus={() => onHoverTurn(item.userMessageId)}
							onBlur={() => onHoverTurn(null)}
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
							Math.min(minimapItems.length - 1, activeMinimapIndex + 1)
						]
					if (nextItem !== undefined) {
						onSelectMinimapTurn(nextItem.userMessageId)
					}
				}}
				className="rounded px-1 py-0.5 text-[10px] font-bold text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground disabled:opacity-40"
			>
				↓
			</button>
		</nav>
	)
}

function FollowUpTimelineTurnRow({
	msg,
	streamingTurnId,
	byokMessages,
	onRewindClick
}: {
	readonly msg: TutorFollowUpTurn
	readonly streamingTurnId: string | null | undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly onRewindClick: (targetUserMessageId: string) => void
}) {
	const isUser = msg.role === "user"
	const msgSkills = isUser ? extractInlineTutorSkills(msg.content) : []
	return (
		<div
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
						{isUser ? byokMessages.followupYouLabel : "Ahademy AI Tutor"}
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
						onClick={() => onRewindClick(msg.id)}
					>
						{byokMessages.followupRewindButton}
					</Button>
				)}
				{!isUser && streamingTurnId === msg.id && (
					<span
						data-slot="byok-streaming-indicator"
						className="text-[11px] font-medium text-accent-ink"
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
}

function FollowUpTimelineSection({
	variant,
	followUpMessages,
	streamingTurnId,
	minimapItems,
	resolvedActiveMinimapTurnId,
	activeMinimapIndex,
	previewMinimapItem,
	byokMessages,
	timelineContainerRef,
	onTimelineScroll,
	onSelectMinimapTurn,
	onHoverTurn,
	onRewindClick
}: {
	readonly variant: "card" | "canvas"
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly streamingTurnId: string | null | undefined
	readonly minimapItems: ReturnType<typeof deriveTutorTimelineMinimapItems>
	readonly resolvedActiveMinimapTurnId: string | null
	readonly activeMinimapIndex: number
	readonly previewMinimapItem:
		| ReturnType<typeof deriveTutorTimelineMinimapItems>[number]
		| null
	readonly byokMessages: I18nMessages["byok"]
	readonly timelineContainerRef: React.RefObject<HTMLDivElement | null>
	readonly onTimelineScroll: () => void
	readonly onSelectMinimapTurn: (userMessageId: string) => void
	readonly onHoverTurn: (userMessageId: string | null) => void
	readonly onRewindClick: (targetUserMessageId: string) => void
}) {
	if (followUpMessages.length === 0) {
		return null
	}
	return (
		<div className="space-y-3">
			<div className="flex items-stretch gap-3">
				<FollowUpTimelineMinimap
					minimapItems={minimapItems}
					resolvedActiveMinimapTurnId={resolvedActiveMinimapTurnId}
					activeMinimapIndex={activeMinimapIndex}
					byokMessages={byokMessages}
					onSelectMinimapTurn={onSelectMinimapTurn}
					onHoverTurn={onHoverTurn}
				/>

				<div
					ref={timelineContainerRef}
					data-slot="byok-followup-timeline"
					onScroll={onTimelineScroll}
					className={
						variant === "canvas"
							? "flex-1 space-y-4 text-xs sm:text-sm"
							: "max-h-72 flex-1 space-y-3 overflow-y-auto overscroll-y-contain pr-1 text-xs"
					}
				>
					{followUpMessages.map((msg) => (
						<FollowUpTimelineTurnRow
							key={msg.id}
							msg={msg}
							streamingTurnId={streamingTurnId}
							byokMessages={byokMessages}
							onRewindClick={onRewindClick}
						/>
					))}
				</div>
			</div>

			{previewMinimapItem !== null && (
				<div
					data-slot="byok-followup-minimap-preview"
					className="rounded bg-muted/35 px-3 py-2 text-xs"
				>
					<div className="flex items-center justify-between gap-2">
						<span className="font-semibold text-accent-ink">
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
	)
}

function FollowUpSuggestionsList({
	suggestedFollowUps,
	isSendingFollowUp,
	followUpDraft,
	promptHistoryState,
	byokMessages,
	followUpInputRef,
	onTriggerSend,
	onFollowUpDraftChange,
	onSetPromptHistoryState
}: {
	readonly suggestedFollowUps: ReadonlyArray<string>
	readonly isSendingFollowUp: boolean
	readonly followUpDraft: string
	readonly promptHistoryState: TutorPromptHistoryState
	readonly byokMessages: I18nMessages["byok"]
	readonly followUpInputRef: React.RefObject<HTMLTextAreaElement | null>
	readonly onTriggerSend: (overrideQuestion?: string) => void
	readonly onFollowUpDraftChange: (nextDraft: string) => void
	readonly onSetPromptHistoryState: (nextState: TutorPromptHistoryState) => void
}) {
	if (isSendingFollowUp || suggestedFollowUps.length === 0) {
		return null
	}
	return (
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
							onClick={() => onTriggerSend(suggestion)}
							className="flex min-w-0 flex-1 items-baseline gap-2.5 text-left font-medium text-foreground transition-colors duration-150 hover:text-accent-ink disabled:opacity-50"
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
								const displacedDraft = resolveDisplacedDraftForSuggestion(
									promptHistoryState.savedLiveDraft,
									followUpDraft,
									suggestion
								)
								onFollowUpDraftChange(suggestion)
								onSetPromptHistoryState({
									cursorIndex: null,
									savedLiveDraft: displacedDraft
								})
								followUpInputRef.current?.focus()
							}}
						>
							{byokMessages.followupSuggestionInsertButton}
						</Button>
					</div>
				))}
			</div>
		</div>
	)
}

function ComposerAttachMenuPopover({
	attachMenuOpen,
	isGeneratingBreakdown,
	workspaceCopy,
	imageFileInputRef,
	exerciseFileInputRef,
	onOpenChange,
	onUploadImageFile,
	onUploadExerciseFile,
	onOpenStructuredBuilder,
	onGenerateBreakdown
}: {
	readonly attachMenuOpen: boolean
	readonly isGeneratingBreakdown: boolean
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly imageFileInputRef: React.RefObject<HTMLInputElement | null>
	readonly exerciseFileInputRef: React.RefObject<HTMLInputElement | null>
	readonly onOpenChange: (nextOpen: boolean) => void
	readonly onUploadImageFile?: ((file: File) => void) | undefined
	readonly onUploadExerciseFile?: ((file: File) => void) | undefined
	readonly onOpenStructuredBuilder?: (() => void) | undefined
	readonly onGenerateBreakdown?: (() => void) | undefined
}) {
	const hasAttachMenuActions =
		onUploadImageFile !== undefined ||
		onUploadExerciseFile !== undefined ||
		onOpenStructuredBuilder !== undefined ||
		onGenerateBreakdown !== undefined
	if (!hasAttachMenuActions) {
		return null
	}
	return (
		<Popover.Root open={attachMenuOpen} onOpenChange={onOpenChange}>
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
										onOpenChange(false)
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
										onOpenChange(false)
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
										onOpenChange(false)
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
										onOpenChange(false)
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
	)
}

function handleProviderRailTabKeyDown(input: {
	readonly event: React.KeyboardEvent<HTMLButtonElement>
	readonly provIndex: number
	readonly providerCount: number
	readonly onFocusProviderTabAt: (nextIndex: number) => void
	readonly onFocusSearchInput: () => void
}): void {
	const { event, provIndex, providerCount } = input
	if (event.key === "ArrowDown") {
		event.preventDefault()
		input.onFocusProviderTabAt(provIndex + 1)
	} else if (event.key === "ArrowUp") {
		event.preventDefault()
		input.onFocusProviderTabAt(provIndex - 1)
	} else if (event.key === "Home") {
		event.preventDefault()
		input.onFocusProviderTabAt(0)
	} else if (event.key === "End") {
		event.preventDefault()
		input.onFocusProviderTabAt(providerCount - 1)
	} else if (event.key === "ArrowRight") {
		event.preventDefault()
		input.onFocusSearchInput()
	}
}

function ModelPickerProviderRail({
	visiblePickerProviders,
	activePickerProvider,
	modelListId,
	connectionProbeByProvider,
	hasKeyByProvider,
	byokMessages,
	providerRailRef,
	modelSearchInputRef,
	onFocusProviderTabAt,
	onSelectRailProvider
}: {
	readonly visiblePickerProviders: ReadonlyArray<ByokProviderKind>
	readonly activePickerProvider: ByokProviderKind
	readonly modelListId: string
	readonly connectionProbeByProvider:
		| Partial<Readonly<Record<ByokProviderKind, ByokProviderProbeResult>>>
		| undefined
	readonly hasKeyByProvider:
		| Partial<Readonly<Record<ByokProviderKind, boolean>>>
		| undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly providerRailRef: React.RefObject<HTMLDivElement | null>
	readonly modelSearchInputRef: React.RefObject<HTMLInputElement | null>
	readonly onFocusProviderTabAt: (nextIndex: number) => void
	readonly onSelectRailProvider: (provId: ByokProviderKind) => void
}) {
	return (
		<div
			ref={providerRailRef}
			role="tablist"
			aria-orientation="vertical"
			aria-label={byokMessages.providerLabel}
			data-slot="composer-model-picker-provider-rail"
			className="flex w-11 shrink-0 flex-col items-center gap-1.5 border-r-2 border-border bg-muted/35 py-2"
		>
			{visiblePickerProviders.map((provId, provIndex) => {
				const isRailActive = provId === activePickerProvider
				const provHasKey = hasKeyByProvider?.[provId] ?? false
				const provTone = resolveProviderStatusTone(
					provId,
					connectionProbeByProvider?.[provId],
					provHasKey
				)
				const provDotStatus = resolveProviderDotStatus(
					provTone,
					provHasKey,
					provId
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
						aria-label={BYOK_PROVIDER_CATALOG[provId].label}
						title={BYOK_PROVIDER_CATALOG[provId].label}
						onKeyDown={(event) =>
							handleProviderRailTabKeyDown({
								event,
								provIndex,
								providerCount: visiblePickerProviders.length,
								onFocusProviderTabAt,
								onFocusSearchInput: () => modelSearchInputRef.current?.focus()
							})
						}
						onClick={() => onSelectRailProvider(provId)}
						className={`relative flex size-8 items-center justify-center rounded-sm border-2 focus:outline-none focus-visible:border-primary-border focus-visible:elevate focus-visible:elevate-primary ${
							isRailActive
								? "border-primary-border bg-background text-foreground elevate elevate-primary"
								: "border-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground"
						}`}
					>
						<AiProviderIcon provider={provId} className="size-4" />
						<StatusDot
							aria-hidden="true"
							size="sm"
							status={provDotStatus}
							className="absolute right-0.5 bottom-0.5 size-1.5"
						/>
					</button>
				)
			})}
		</div>
	)
}

function ModelPickerOptionItemContent({
	modelOption,
	activePickerProvider,
	isCurrentModel,
	providerFreeBadge
}: {
	readonly modelOption: CustomByokModelEntry
	readonly activePickerProvider: ByokProviderKind
	readonly isCurrentModel: boolean
	readonly providerFreeBadge: string
}) {
	const isFreeModel =
		modelOption.isFree === true || modelOption.slug.endsWith(":free")
	return (
		<>
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-1.5">
					<p className="truncate text-xs font-semibold text-foreground">
						{modelOption.label}
					</p>
					{isFreeModel && (
						<Badge
							variant="secondary"
							className="shrink-0 px-1.5 py-0 text-[10px]"
						>
							{providerFreeBadge}
						</Badge>
					)}
				</div>
				<p className="flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
					<AiProviderIcon
						provider={activePickerProvider}
						className="size-3 shrink-0"
					/>
					<span className="truncate">
						{BYOK_PROVIDER_CATALOG[activePickerProvider].label} ·{" "}
						{modelOption.slug}
					</span>
				</p>
			</div>
			{isCurrentModel && (
				<Check className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
			)}
		</>
	)
}

function ModelPickerSearchPanel({
	composerUid,
	modelListId,
	provider,
	selectedModel,
	activePickerProvider,
	modelSearchQuery,
	filteredPickerModels,
	clampedModelIndex,
	activeModelOption,
	activeModelOptionId,
	byokMessages,
	workspaceCopy,
	modelSearchInputRef,
	setLocalState,
	onSelectPickerModelOption,
	onOpenProviderSettings
}: {
	readonly composerUid: string
	readonly modelListId: string
	readonly provider: ByokProviderKind
	readonly selectedModel: string
	readonly activePickerProvider: ByokProviderKind
	readonly modelSearchQuery: string
	readonly filteredPickerModels: ReadonlyArray<CustomByokModelEntry>
	readonly clampedModelIndex: number
	readonly activeModelOption: CustomByokModelEntry | undefined
	readonly activeModelOptionId: string | undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly modelSearchInputRef: React.RefObject<HTMLInputElement | null>
	readonly setLocalState: React.Dispatch<
		React.SetStateAction<FollowUpComposerLocalState>
	>
	readonly onSelectPickerModelOption: (modelSlug: string) => void
	readonly onOpenProviderSettings?: (() => void) | undefined
}) {
	return (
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
					aria-label={workspaceCopy.modelSearchPlaceholder}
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
					onKeyDown={(event) =>
						handleModelSearchInputKeyDown({
							event,
							filteredPickerModels,
							clampedModelIndex,
							modelSearchQuery,
							activeModelOption,
							setLocalState,
							onSelectModelOption: onSelectPickerModelOption
						})
					}
					placeholder={workspaceCopy.modelSearchPlaceholder}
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
						onSelectPickerModelOption(modelOption.slug)
					}
					className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain"
					renderItem={(modelOption) => (
						<ModelPickerOptionItemContent
							modelOption={modelOption}
							activePickerProvider={activePickerProvider}
							isCurrentModel={
								activePickerProvider === provider &&
								modelOption.slug === selectedModel
							}
							providerFreeBadge={workspaceCopy.providerFreeBadge}
						/>
					)}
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
	)
}

interface ComposerModelPickerProps {
	readonly composerUid: string
	readonly modelPickerOpen: boolean
	readonly pickerProvider: ByokProviderKind | null
	readonly modelSearchQuery: string
	readonly highlightedModelIndex: number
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
	readonly hasConfiguredAuth: boolean
	readonly enabledProviders?:
		| Readonly<Record<ByokProviderKind, boolean>>
		| undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly modelSearchInputRef: React.RefObject<HTMLInputElement | null>
	readonly providerRailRef: React.RefObject<HTMLDivElement | null>
	readonly setLocalState: React.Dispatch<
		React.SetStateAction<FollowUpComposerLocalState>
	>
	readonly onSelectProvider?:
		| ((next: ByokProviderKind, explicitModel?: string) => void)
		| undefined
	readonly onSelectModel?: ((next: string) => void) | undefined
	readonly onOpenProviderSettings?: (() => void) | undefined
}

function ComposerModelPicker(props: ComposerModelPickerProps) {
	const {
		composerUid,
		modelPickerOpen,
		pickerProvider,
		modelSearchQuery,
		highlightedModelIndex,
		provider,
		selectedModel,
		availableModels,
		modelsByProvider,
		connectionProbeByProvider,
		hasKeyByProvider,
		hasConfiguredAuth,
		enabledProviders,
		byokMessages,
		workspaceCopy,
		modelSearchInputRef,
		providerRailRef,
		setLocalState,
		onSelectProvider,
		onSelectModel,
		onOpenProviderSettings
	} = props
	if (
		provider === undefined ||
		selectedModel === undefined ||
		availableModels === undefined ||
		onSelectProvider === undefined ||
		onSelectModel === undefined
	) {
		return null
	}

	const activePickerProvider: ByokProviderKind = pickerProvider ?? provider
	const activeProviderModels = resolveComposerActiveModels({
		activePickerProvider,
		provider,
		availableModels,
		modelsByProvider
	})
	const filteredPickerModels = filterPickerModelsByQuery(
		activeProviderModels,
		activePickerProvider,
		modelSearchQuery
	)
	const activeProviderTone = resolveActiveProviderTone({
		provider,
		connectionProbeByProvider,
		hasKeyByProvider,
		hasConfiguredAuth
	})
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

	return (
		<div
			data-slot="composer-provider-model-picker"
			className="flex min-w-0 items-center gap-1.5"
		>
			<Popover.Root
				open={modelPickerOpen}
				onOpenChange={(nextOpen) => {
					const initialModels = modelsByProvider?.[provider] ?? availableModels
					const currentIdx = Math.max(
						0,
						initialModels.findIndex((entry) => entry.slug === selectedModel)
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
					<StatusDot
						aria-hidden="true"
						size="sm"
						status={resolveProviderDotStatus(
							activeProviderTone,
							hasKeyByProvider?.[provider] ?? hasConfiguredAuth,
							provider
						)}
					/>
					<AiProviderIcon provider={provider} className="size-3.5 shrink-0" />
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
								<ModelPickerProviderRail
									visiblePickerProviders={visiblePickerProviders}
									activePickerProvider={activePickerProvider}
									modelListId={modelListId}
									connectionProbeByProvider={connectionProbeByProvider}
									hasKeyByProvider={hasKeyByProvider}
									byokMessages={byokMessages}
									providerRailRef={providerRailRef}
									modelSearchInputRef={modelSearchInputRef}
									onFocusProviderTabAt={focusProviderTabAt}
									onSelectRailProvider={(provId) =>
										setLocalState((prev) => ({
											...prev,
											pickerProvider: provId,
											modelSearchQuery: "",
											highlightedModelIndex: 0
										}))
									}
								/>
								<ModelPickerSearchPanel
									composerUid={composerUid}
									modelListId={modelListId}
									provider={provider}
									selectedModel={selectedModel}
									activePickerProvider={activePickerProvider}
									modelSearchQuery={modelSearchQuery}
									filteredPickerModels={filteredPickerModels}
									clampedModelIndex={clampedModelIndex}
									activeModelOption={activeModelOption}
									activeModelOptionId={activeModelOptionId}
									byokMessages={byokMessages}
									workspaceCopy={workspaceCopy}
									modelSearchInputRef={modelSearchInputRef}
									setLocalState={setLocalState}
									onSelectPickerModelOption={handleSelectPickerModelOption}
									onOpenProviderSettings={onOpenProviderSettings}
								/>
							</div>
						</Popover.Popup>
					</Popover.Positioner>
				</Popover.Portal>
			</Popover.Root>

			{onOpenProviderSettings !== undefined && (
				<>
					<span aria-hidden="true" className="h-4 w-px bg-border/80" />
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
	)
}

function ComposerInputArea({
	composerUid,
	locale,
	followUpDraft,
	followUpMessages,
	suggestedFollowUps,
	isSendingFollowUp,
	richStemEditorOpen,
	isSkillMenuOpen,
	skillMenuId,
	activeSkillOptionId,
	activeSkillTriggerRangeStart,
	matchingSkills,
	clampedSkillIndex,
	promptHistoryState,
	attachments,
	byokMessages,
	followUpInputRef,
	suppressNextLineBreakRef,
	setLocalState,
	onFollowUpDraftChange,
	onPickSkill,
	onTriggerSend,
	onRemoveAttachment
}: {
	readonly composerUid: string
	readonly locale: "vi" | "en"
	readonly followUpDraft: string
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly suggestedFollowUps: ReadonlyArray<string>
	readonly isSendingFollowUp: boolean
	readonly richStemEditorOpen: boolean
	readonly isSkillMenuOpen: boolean
	readonly skillMenuId: string
	readonly activeSkillOptionId: string | undefined
	readonly activeSkillTriggerRangeStart: number | null
	readonly matchingSkills: ReadonlyArray<LocalTutorSkillDefinition>
	readonly clampedSkillIndex: number
	readonly promptHistoryState: TutorPromptHistoryState
	readonly attachments: ReadonlyArray<ByokQuestionAttachment> | undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly followUpInputRef: React.RefObject<HTMLTextAreaElement | null>
	readonly suppressNextLineBreakRef: React.RefObject<boolean>
	readonly setLocalState: React.Dispatch<
		React.SetStateAction<FollowUpComposerLocalState>
	>
	readonly onFollowUpDraftChange: (nextDraft: string) => void
	readonly onPickSkill: (skill: LocalTutorSkillDefinition) => void
	readonly onTriggerSend: (overrideQuestion?: string) => void
	readonly onRemoveAttachment?: ((attachmentId: string) => void) | undefined
}) {
	const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		suppressNextLineBreakRef.current = false
		if (
			isSkillMenuOpen &&
			!e.nativeEvent.isComposing &&
			activeSkillTriggerRangeStart !== null &&
			handleSkillMenuKeyDown({
				event: e,
				matchingSkills,
				clampedSkillIndex,
				rangeStart: activeSkillTriggerRangeStart,
				suppressNextLineBreakRef,
				setLocalState,
				onPickSkill
			})
		) {
			return
		}
		const shortcutIdx = resolveSuggestionShortcutIndex(e, false)
		const chosen =
			shortcutIdx !== null && !isSendingFollowUp
				? suggestedFollowUps[shortcutIdx]
				: undefined
		if (chosen !== undefined) {
			e.preventDefault()
			e.stopPropagation()
			onTriggerSend(chosen)
			return
		}
		if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) {
			suppressNextLineBreakRef.current = true
			e.preventDefault()
			if (!isSendingFollowUp) {
				onTriggerSend()
			}
			return
		}
		if (e.key === "Enter" && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.nativeEvent.isComposing) {
			const cursorOffset = e.currentTarget.selectionStart ?? followUpDraft.length
			if (isCursorInsideMultilineStemBlock(followUpDraft, cursorOffset)) {
				return
			}
			suppressNextLineBreakRef.current = true
			e.preventDefault()
			if (!isSendingFollowUp) {
				onTriggerSend()
			}
			return
		}
		if (e.key === "ArrowUp" || e.key === "ArrowDown") {
			handleTextareaHistoryKeyDown({
				event: e,
				followUpDraft,
				followUpMessages,
				promptHistoryState,
				setLocalState,
				onFollowUpDraftChange
			})
		}
	}

	return (
		<>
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
				<LazyStemMarkdownEditor
					docId={`byok-followup-${composerUid}`}
					dataSlot="byok-followup-rich-editor"
					variant="composer"
					embedded
					surfaceClassName="max-h-72 overflow-y-auto"
					deferUntilFocus={false}
					locale={locale}
					ariaLabel={byokMessages.followupTitle}
					placeholder={byokMessages.followupPlaceholder}
					value={followUpDraft}
					onChange={onFollowUpDraftChange}
					onSubmit={() => {
						if (!isSendingFollowUp) {
							onTriggerSend()
						}
					}}
				/>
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
							const nextCursor = e.target.selectionStart ?? nextDraft.length
							const nextTrigger = detectComposerSkillTrigger(
								nextDraft,
								nextCursor
							)
							setLocalState((prev) => ({
								...prev,
								composerCursor: nextCursor,
								promptHistoryState: { cursorIndex: null, savedLiveDraft: "" },
								highlightedSkillIndex: 0,
								dismissedSkillRangeStart:
									nextTrigger !== null &&
									nextTrigger.rangeStart === prev.dismissedSkillRangeStart
										? prev.dismissedSkillRangeStart
										: null
							}))
							onFollowUpDraftChange(nextDraft)
						}}
						onSelect={(e) => {
							const nextCursor = e.currentTarget.selectionStart
							if (typeof nextCursor === "number") {
								setLocalState((prev) =>
									prev.composerCursor === nextCursor
										? prev
										: { ...prev, composerCursor: nextCursor }
								)
							}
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
						onKeyDown={handleTextareaKeyDown}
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
		</>
	)
}

interface ByokFollowUpChatComposerProps {
	readonly composerUid: string
	readonly locale: "vi" | "en"
	readonly followUpDraft: string
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly suggestedFollowUps: ReadonlyArray<string>
	readonly isSendingFollowUp: boolean
	readonly isGeneratingBreakdown: boolean
	readonly localState: FollowUpComposerLocalState
	readonly isSkillMenuOpen: boolean
	readonly skillMenuId: string
	readonly activeSkillOptionId: string | undefined
	readonly activeSkillTriggerRangeStart: number | null
	readonly matchingSkills: ReadonlyArray<LocalTutorSkillDefinition>
	readonly clampedSkillIndex: number
	readonly draftSkills: ReadonlyArray<LocalTutorSkillDefinition>
	readonly attachments: ReadonlyArray<ByokQuestionAttachment> | undefined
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
	readonly hasConfiguredAuth: boolean
	readonly enabledProviders?:
		| Readonly<Record<ByokProviderKind, boolean>>
		| undefined
	readonly composerOverlaySlot?: ReactNode | undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly followUpInputRef: React.RefObject<HTMLTextAreaElement | null>
	readonly mathCaretRafRef: React.RefObject<number | null>
	readonly modelSearchInputRef: React.RefObject<HTMLInputElement | null>
	readonly providerRailRef: React.RefObject<HTMLDivElement | null>
	readonly imageFileInputRef: React.RefObject<HTMLInputElement | null>
	readonly exerciseFileInputRef: React.RefObject<HTMLInputElement | null>
	readonly suppressNextLineBreakRef: React.RefObject<boolean>
	readonly attachComposerContainer: (node: HTMLDivElement | null) => void
	readonly setLocalState: React.Dispatch<
		React.SetStateAction<FollowUpComposerLocalState>
	>
	readonly onFollowUpDraftChange: (nextDraft: string) => void
	readonly onPickSkill: (skill: LocalTutorSkillDefinition) => void
	readonly onTriggerSend: (overrideQuestion?: string) => void
	readonly onStopStreaming?: (() => void) | undefined
	readonly onRemoveAttachment?: ((attachmentId: string) => void) | undefined
	readonly onUploadImageFile?: ((file: File) => void) | undefined
	readonly onUploadExerciseFile?: ((file: File) => void) | undefined
	readonly onOpenStructuredBuilder?: (() => void) | undefined
	readonly onGenerateBreakdown?: (() => void) | undefined
	readonly onSelectProvider?:
		| ((next: ByokProviderKind, explicitModel?: string) => void)
		| undefined
	readonly onSelectModel?: ((next: string) => void) | undefined
	readonly onOpenProviderSettings?: (() => void) | undefined
}

function ComposerControlsBar(props: {
	readonly composerUid: string
	readonly locale: "vi" | "en"
	readonly followUpDraft: string
	readonly isSendingFollowUp: boolean
	readonly isGeneratingBreakdown: boolean
	readonly localState: FollowUpComposerLocalState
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
	readonly hasConfiguredAuth: boolean
	readonly enabledProviders?:
		| Readonly<Record<ByokProviderKind, boolean>>
		| undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly followUpInputRef: React.RefObject<HTMLTextAreaElement | null>
	readonly mathCaretRafRef: React.RefObject<number | null>
	readonly modelSearchInputRef: React.RefObject<HTMLInputElement | null>
	readonly providerRailRef: React.RefObject<HTMLDivElement | null>
	readonly imageFileInputRef: React.RefObject<HTMLInputElement | null>
	readonly exerciseFileInputRef: React.RefObject<HTMLInputElement | null>
	readonly setLocalState: React.Dispatch<
		React.SetStateAction<FollowUpComposerLocalState>
	>
	readonly onFollowUpDraftChange: (nextDraft: string) => void
	readonly onTriggerSend: (overrideQuestion?: string) => void
	readonly onStopStreaming?: (() => void) | undefined
	readonly onUploadImageFile?: ((file: File) => void) | undefined
	readonly onUploadExerciseFile?: ((file: File) => void) | undefined
	readonly onOpenStructuredBuilder?: (() => void) | undefined
	readonly onGenerateBreakdown?: (() => void) | undefined
	readonly onSelectProvider?:
		| ((next: ByokProviderKind, explicitModel?: string) => void)
		| undefined
	readonly onSelectModel?: ((next: string) => void) | undefined
	readonly onOpenProviderSettings?: (() => void) | undefined
}) {
	const {
		composerUid,
		locale,
		followUpDraft,
		isSendingFollowUp,
		isGeneratingBreakdown,
		localState,
		provider,
		selectedModel,
		availableModels,
		modelsByProvider,
		connectionProbeByProvider,
		hasKeyByProvider,
		hasConfiguredAuth,
		enabledProviders,
		byokMessages,
		workspaceCopy,
		followUpInputRef,
		mathCaretRafRef,
		modelSearchInputRef,
		providerRailRef,
		imageFileInputRef,
		exerciseFileInputRef,
		setLocalState,
		onFollowUpDraftChange,
		onTriggerSend,
		onStopStreaming,
		onUploadImageFile,
		onUploadExerciseFile,
		onOpenStructuredBuilder,
		onGenerateBreakdown,
		onSelectProvider,
		onSelectModel,
		onOpenProviderSettings
	} = props
	const hasDraftText = followUpDraft.trim().length > 0
	const sendAriaLabel = isSendingFollowUp
		? byokMessages.followupSendingButton
		: byokMessages.followupSendButton

	return (
		<div
			data-slot="composer-controls-bar"
			className={
				localState.richStemEditorOpen
					? "flex items-center justify-between gap-2 border-t border-border/50 px-3 pt-2 pb-2.5"
					: "flex items-center justify-between gap-2 px-3 pt-1 pb-2.5"
			}
		>
			<div className="flex min-w-0 items-center gap-1.5">
				{!localState.richStemEditorOpen ? (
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
					variant={localState.richStemEditorOpen ? "outline" : "ghost"}
					data-slot="composer-rich-stem-toggle"
					aria-pressed={localState.richStemEditorOpen}
					aria-label={MESSAGES[locale].editor.insertMathAria}
					title={MESSAGES[locale].editor.insertMathAria}
					className={
						localState.richStemEditorOpen
							? "h-9 min-w-9 sm:h-8 px-2 font-mono text-[11px] border-primary-border/70 bg-primary/10 text-foreground"
							: "h-9 min-w-9 sm:h-8 px-2 font-mono text-[11px]"
					}
					onClick={() =>
						setLocalState((prev) => ({
							...prev,
							richStemEditorOpen: !prev.richStemEditorOpen
						}))
					}
				>
					LaTeX
				</Button>
				<ComposerAttachMenuPopover
					attachMenuOpen={localState.attachMenuOpen}
					isGeneratingBreakdown={isGeneratingBreakdown}
					workspaceCopy={workspaceCopy}
					imageFileInputRef={imageFileInputRef}
					exerciseFileInputRef={exerciseFileInputRef}
					onOpenChange={(nextOpen) =>
						setLocalState((prev) => ({ ...prev, attachMenuOpen: nextOpen }))
					}
					onUploadImageFile={onUploadImageFile}
					onUploadExerciseFile={onUploadExerciseFile}
					onOpenStructuredBuilder={onOpenStructuredBuilder}
					onGenerateBreakdown={onGenerateBreakdown}
				/>
				<ComposerModelPicker
					composerUid={composerUid}
					modelPickerOpen={localState.modelPickerOpen}
					pickerProvider={localState.pickerProvider}
					modelSearchQuery={localState.modelSearchQuery}
					highlightedModelIndex={localState.highlightedModelIndex}
					provider={provider}
					selectedModel={selectedModel}
					availableModels={availableModels}
					modelsByProvider={modelsByProvider}
					connectionProbeByProvider={connectionProbeByProvider}
					hasKeyByProvider={hasKeyByProvider}
					hasConfiguredAuth={hasConfiguredAuth}
					enabledProviders={enabledProviders}
					byokMessages={byokMessages}
					workspaceCopy={workspaceCopy}
					modelSearchInputRef={modelSearchInputRef}
					providerRailRef={providerRailRef}
					setLocalState={setLocalState}
					onSelectProvider={onSelectProvider}
					onSelectModel={onSelectModel}
					onOpenProviderSettings={onOpenProviderSettings}
				/>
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
						<span className="sr-only">{byokMessages.followupSendingButton}</span>
					</Button>
				) : (
					<Button
						type="button"
						size="icon"
						variant="outline"
						data-slot="byok-followup-send-button"
						disabled={isSendingFollowUp}
						aria-label={sendAriaLabel}
						title={sendAriaLabel}
						onClick={() => onTriggerSend()}
						className={
							hasDraftText && !isSendingFollowUp
								? "size-8 shrink-0 border-primary bg-primary text-primary-foreground hover:not-disabled:bg-primary/90 hover:not-disabled:text-primary-foreground"
								: "size-8 shrink-0 text-muted-foreground hover:not-disabled:text-foreground"
						}
					>
						<ArrowUp className="size-4" />
						<span className="sr-only">{sendAriaLabel}</span>
					</Button>
				)}
			</div>
		</div>
	)
}

function ByokFollowUpChatComposer(props: ByokFollowUpChatComposerProps) {
	const {
		composerUid,
		locale,
		followUpDraft,
		followUpMessages,
		suggestedFollowUps,
		isSendingFollowUp,
		isGeneratingBreakdown,
		localState,
		isSkillMenuOpen,
		skillMenuId,
		activeSkillOptionId,
		activeSkillTriggerRangeStart,
		matchingSkills,
		clampedSkillIndex,
		draftSkills,
		attachments,
		provider,
		selectedModel,
		availableModels,
		modelsByProvider,
		connectionProbeByProvider,
		hasKeyByProvider,
		hasConfiguredAuth,
		enabledProviders,
		composerOverlaySlot,
		byokMessages,
		workspaceCopy,
		followUpInputRef,
		mathCaretRafRef,
		modelSearchInputRef,
		providerRailRef,
		imageFileInputRef,
		exerciseFileInputRef,
		suppressNextLineBreakRef,
		attachComposerContainer,
		setLocalState,
		onFollowUpDraftChange,
		onPickSkill,
		onTriggerSend,
		onStopStreaming,
		onRemoveAttachment,
		onUploadImageFile,
		onUploadExerciseFile,
		onOpenStructuredBuilder,
		onGenerateBreakdown,
		onSelectProvider,
		onSelectModel,
		onOpenProviderSettings
	} = props

	return (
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
					setLocalState((prev) => ({ ...prev, highlightedSkillIndex: idx }))
				}
				onSelect={onPickSkill}
				renderItem={(skill) => (
					<>
						<span className="shrink-0 font-mono font-bold text-accent-ink">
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
				<ComposerInputArea
					composerUid={composerUid}
					locale={locale}
					followUpDraft={followUpDraft}
					followUpMessages={followUpMessages}
					suggestedFollowUps={suggestedFollowUps}
					isSendingFollowUp={isSendingFollowUp}
					richStemEditorOpen={localState.richStemEditorOpen}
					isSkillMenuOpen={isSkillMenuOpen}
					skillMenuId={skillMenuId}
					activeSkillOptionId={activeSkillOptionId}
					activeSkillTriggerRangeStart={activeSkillTriggerRangeStart}
					matchingSkills={matchingSkills}
					clampedSkillIndex={clampedSkillIndex}
					promptHistoryState={localState.promptHistoryState}
					attachments={attachments}
					byokMessages={byokMessages}
					followUpInputRef={followUpInputRef}
					suppressNextLineBreakRef={suppressNextLineBreakRef}
					setLocalState={setLocalState}
					onFollowUpDraftChange={onFollowUpDraftChange}
					onPickSkill={onPickSkill}
					onTriggerSend={onTriggerSend}
					onRemoveAttachment={onRemoveAttachment}
				/>

				<ComposerControlsBar
					composerUid={composerUid}
					locale={locale}
					followUpDraft={followUpDraft}
					isSendingFollowUp={isSendingFollowUp}
					isGeneratingBreakdown={isGeneratingBreakdown}
					localState={localState}
					provider={provider}
					selectedModel={selectedModel}
					availableModels={availableModels}
					modelsByProvider={modelsByProvider}
					connectionProbeByProvider={connectionProbeByProvider}
					hasKeyByProvider={hasKeyByProvider}
					hasConfiguredAuth={hasConfiguredAuth}
					enabledProviders={enabledProviders}
					byokMessages={byokMessages}
					workspaceCopy={workspaceCopy}
					followUpInputRef={followUpInputRef}
					mathCaretRafRef={mathCaretRafRef}
					modelSearchInputRef={modelSearchInputRef}
					providerRailRef={providerRailRef}
					imageFileInputRef={imageFileInputRef}
					exerciseFileInputRef={exerciseFileInputRef}
					setLocalState={setLocalState}
					onFollowUpDraftChange={onFollowUpDraftChange}
					onTriggerSend={onTriggerSend}
					onStopStreaming={onStopStreaming}
					onUploadImageFile={onUploadImageFile}
					onUploadExerciseFile={onUploadExerciseFile}
					onOpenStructuredBuilder={onOpenStructuredBuilder}
					onGenerateBreakdown={onGenerateBreakdown}
					onSelectProvider={onSelectProvider}
					onSelectModel={onSelectModel}
					onOpenProviderSettings={onOpenProviderSettings}
				/>
			</div>

			<p
				data-slot="byok-followup-history-hint"
				className="px-1 text-right text-[11px] text-muted-foreground"
			>
				{localState.richStemEditorOpen
					? byokMessages.followupRichEditorHint
					: byokMessages.followupHistoryHint}{" "}
				· {workspaceCopy.composerSkillHint}
			</p>
		</div>
	)
}

function CanvasActionBar({
	isDrawingOnCanvas,
	lastCanvasAction,
	byokMessages,
	onUndoCanvasAction,
	onViewInStudio
}: {
	readonly isDrawingOnCanvas: boolean
	readonly lastCanvasAction: ByokCanvasActionSummary | null
	readonly byokMessages: I18nMessages["byok"]
	readonly onUndoCanvasAction?: (() => void) | undefined
	readonly onViewInStudio?: (() => void) | undefined
}) {
	if (!isDrawingOnCanvas && lastCanvasAction === null) {
		return null
	}
	const statusText = isDrawingOnCanvas
		? byokMessages.canvasActionRunning
		: lastCanvasAction?.kind === "whiteboard"
			? byokMessages.canvasActionWhiteboardDrawnFormat(
					lastCanvasAction.count ?? 0
				)
			: byokMessages.canvasActionMindmapUpdated

	return (
		<div
			data-slot="byok-canvas-action-bar"
			className="flex flex-wrap items-center justify-between gap-2 rounded bg-muted/40 px-3 py-2 text-xs"
		>
			<div className="flex items-center gap-2">
				<StatusDot
					aria-hidden="true"
					size="sm"
					status={isDrawingOnCanvas ? "pending" : "online"}
					ping={isDrawingOnCanvas}
				/>
				<span
					data-slot="byok-canvas-action-status"
					className="font-semibold text-foreground"
				>
					{statusText}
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
	)
}

function CanvasEmptyState({
	workspaceCopy,
	followUpInputRef,
	onFollowUpDraftChange
}: {
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly followUpInputRef: React.RefObject<HTMLTextAreaElement | null>
	readonly onFollowUpDraftChange: (nextDraft: string) => void
}) {
	const starterPrompts = [
		workspaceCopy.starterPrompt1,
		workspaceCopy.starterPrompt2,
		workspaceCopy.starterPrompt3
	]
	return (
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
	)
}

function computeMinimapMetrics(
	followUpMessages: ReadonlyArray<TutorFollowUpTurn>,
	activeMinimapTurnId: string | null,
	hoveredMinimapTurnId: string | null
) {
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
	return {
		minimapItems,
		resolvedActiveMinimapTurnId,
		activeMinimapIndex,
		previewMinimapItem
	}
}

function computeSkillMenuMetrics(input: {
	readonly composerUid: string
	readonly followUpDraft: string
	readonly composerCursor: number | null
	readonly includeStudioSkills: boolean
	readonly studioSkillTools: ReadonlyArray<StudyStudioTabSchema> | undefined
	readonly dismissedSkillRangeStart: number | null
	readonly highlightedSkillIndex: number
}) {
	const activeSkillTrigger = detectComposerSkillTrigger(
		input.followUpDraft,
		input.composerCursor ?? undefined
	)
	const matchingSkills =
		activeSkillTrigger !== null
			? filterLocalTutorSkills(activeSkillTrigger.query, {
					includeStudioSkills: input.includeStudioSkills,
					...(input.studioSkillTools !== undefined
						? { studioTools: input.studioSkillTools }
						: {})
				})
			: []
	const isSkillMenuOpen =
		activeSkillTrigger !== null &&
		activeSkillTrigger.rangeStart !== input.dismissedSkillRangeStart &&
		matchingSkills.length > 0
	const clampedSkillIndex =
		matchingSkills.length > 0
			? Math.max(
					0,
					Math.min(matchingSkills.length - 1, input.highlightedSkillIndex)
				)
			: 0
	const skillMenuId = `${input.composerUid}-skill-menu`
	const activeSkillOptionId =
		isSkillMenuOpen && matchingSkills[clampedSkillIndex] !== undefined
			? `${input.composerUid}-skill-opt-${matchingSkills[clampedSkillIndex].id}`
			: undefined
	return {
		activeSkillTrigger,
		matchingSkills,
		isSkillMenuOpen,
		clampedSkillIndex,
		skillMenuId,
		activeSkillOptionId,
		draftSkills: extractInlineTutorSkills(input.followUpDraft)
	}
}

interface FollowUpCardBodySectionProps {
	readonly variant: "card" | "canvas"
	readonly headerSlot: ReactNode | undefined
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly streamingTurnId: string | null | undefined
	readonly minimapItems: ReturnType<typeof computeMinimapMetrics>["minimapItems"]
	readonly resolvedActiveMinimapTurnId: string | null
	readonly activeMinimapIndex: number
	readonly previewMinimapItem: ReturnType<
		typeof computeMinimapMetrics
	>["previewMinimapItem"]
	readonly suggestedFollowUps: ReadonlyArray<string>
	readonly isSendingFollowUp: boolean
	readonly followUpDraft: string
	readonly promptHistoryState: TutorPromptHistoryState
	readonly isDrawingOnCanvas: boolean
	readonly lastCanvasAction: ByokCanvasActionSummary | null
	readonly byokMessages: I18nMessages["byok"]
	readonly timelineContainerRef: RefObject<HTMLDivElement | null>
	readonly followUpInputRef: RefObject<HTMLTextAreaElement | null>
	readonly onTimelineScroll: () => void
	readonly onSelectMinimapTurn: (userMessageId: string) => void
	readonly onHoverTurn: (turnId: string | null) => void
	readonly onRewindClick: (targetUserMessageId: string) => void
	readonly onTriggerSend: (overrideQuestion?: string) => void
	readonly onFollowUpDraftChange: (nextDraft: string) => void
	readonly onSetPromptHistoryState: (nextState: TutorPromptHistoryState) => void
	readonly onUndoCanvasAction: (() => void) | undefined
	readonly onViewInStudio: (() => void) | undefined
}

function FollowUpCardBodySection(props: FollowUpCardBodySectionProps) {
	return (
		<>
			{props.headerSlot}
			<FollowUpTimelineSection
				variant={props.variant}
				followUpMessages={props.followUpMessages}
				streamingTurnId={props.streamingTurnId}
				minimapItems={props.minimapItems}
				resolvedActiveMinimapTurnId={props.resolvedActiveMinimapTurnId}
				activeMinimapIndex={props.activeMinimapIndex}
				previewMinimapItem={props.previewMinimapItem}
				byokMessages={props.byokMessages}
				timelineContainerRef={props.timelineContainerRef}
				onTimelineScroll={props.onTimelineScroll}
				onSelectMinimapTurn={props.onSelectMinimapTurn}
				onHoverTurn={props.onHoverTurn}
				onRewindClick={props.onRewindClick}
			/>
			<FollowUpSuggestionsList
				suggestedFollowUps={props.suggestedFollowUps}
				isSendingFollowUp={props.isSendingFollowUp}
				followUpDraft={props.followUpDraft}
				promptHistoryState={props.promptHistoryState}
				byokMessages={props.byokMessages}
				followUpInputRef={props.followUpInputRef}
				onTriggerSend={props.onTriggerSend}
				onFollowUpDraftChange={props.onFollowUpDraftChange}
				onSetPromptHistoryState={props.onSetPromptHistoryState}
			/>
			<CanvasActionBar
				isDrawingOnCanvas={props.isDrawingOnCanvas}
				lastCanvasAction={props.lastCanvasAction}
				byokMessages={props.byokMessages}
				onUndoCanvasAction={props.onUndoCanvasAction}
				onViewInStudio={props.onViewInStudio}
			/>
		</>
	)
}

interface FollowUpCardContainerProps {
	readonly variant: "card" | "canvas"
	readonly hasBodyContent: boolean
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly followUpInputRef: RefObject<HTMLTextAreaElement | null>
	readonly onFollowUpDraftChange: (nextDraft: string) => void
	readonly onRootKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void
	readonly bodyContentNode: ReactNode
	readonly composerNode: ReactNode
}

function FollowUpCardContainer(props: FollowUpCardContainerProps) {
	if (props.variant === "canvas") {
		return (
			<div
				data-slot="byok-followup-chat"
				onKeyDown={props.onRootKeyDown}
				className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background"
			>
				<UiChatScrollArea
					dataSlot="tutor-chat-scroll-viewport"
					jumpToLatestLabel={props.workspaceCopy.jumpToLatestLabel}
					className="flex flex-col overscroll-y-contain px-5 py-4"
				>
					{!props.hasBodyContent ? (
						<CanvasEmptyState
							workspaceCopy={props.workspaceCopy}
							followUpInputRef={props.followUpInputRef}
							onFollowUpDraftChange={props.onFollowUpDraftChange}
						/>
					) : (
						<div className="mx-auto w-full max-w-3xl space-y-5">
							{props.bodyContentNode}
						</div>
					)}
				</UiChatScrollArea>

				<div
					data-slot="tutor-chat-composer-dock"
					className="shrink-0 bg-background px-4 pt-1 pb-3 sm:px-5"
				>
					<div className="mx-auto max-w-3xl">{props.composerNode}</div>
				</div>
			</div>
		)
	}

	return (
		<div
			data-slot="byok-followup-chat"
			onKeyDown={props.onRootKeyDown}
			className="flex flex-col overflow-hidden rounded border-2 border-border bg-background elevate"
		>
			{props.hasBodyContent && (
				<div className="space-y-3 p-4">{props.bodyContentNode}</div>
			)}
			<div
				data-slot="tutor-chat-composer-dock"
				className="bg-background px-4 py-3"
			>
				{props.composerNode}
			</div>
		</div>
	)
}

function ByokFollowUpChatCardBody(
	props: Omit<ByokFollowUpChatCardProps, "resetKey">
) {
	const {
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
	} = props
	const composerUid = useId()
	const [localState, setLocalState] = useState<FollowUpComposerLocalState>(
		INITIAL_FOLLOWUP_COMPOSER_STATE
	)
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

	const minimap = computeMinimapMetrics(
		followUpMessages,
		localState.activeMinimapTurnId,
		localState.hoveredMinimapTurnId
	)
	const workspaceCopy = MESSAGES[locale].tutorWorkspace
	const skillMenu = computeSkillMenuMetrics({
		composerUid,
		followUpDraft,
		composerCursor: localState.composerCursor,
		includeStudioSkills,
		studioSkillTools,
		dismissedSkillRangeStart: localState.dismissedSkillRangeStart,
		highlightedSkillIndex: localState.highlightedSkillIndex
	})

	const handlePickSkill = (skill: LocalTutorSkillDefinition) => {
		const trigger = skillMenu.activeSkillTrigger ?? {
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
			composerCursor: applied.cursor,
			highlightedSkillIndex: 0,
			dismissedSkillRangeStart: trigger.rangeStart
		}))
		onFollowUpDraftChange(applied.text)
		onSelectLocalSkill?.(skill)
		const inputEl = followUpInputRef.current
		inputEl?.focus()
		if (inputEl !== null && typeof inputEl.setSelectionRange === "function") {
			requestAnimationFrame(() => {
				inputEl.setSelectionRange(applied.cursor, applied.cursor)
			})
		}
	}

	const handleSelectMinimapTurn = (userMessageId: string) => {
		setLocalState((prev) => ({ ...prev, activeMinimapTurnId: userMessageId }))
		const targetEl = timelineContainerRef.current?.querySelector<HTMLElement>(
			`[data-followup-turn-id="${userMessageId}"]`
		)
		targetEl?.scrollIntoView?.({ behavior: "smooth", block: "nearest" })
	}

	const handleTimelineScroll = () => {
		const container = timelineContainerRef.current
		if (!container) {
			return
		}
		const matchedTurnId = findMatchedTurnIdAtScroll(container)
		if (
			matchedTurnId !== null &&
			matchedTurnId !== localState.activeMinimapTurnId
		) {
			setLocalState((prev) => ({ ...prev, activeMinimapTurnId: matchedTurnId }))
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
		const chosen =
			shortcutIdx !== null ? suggestedFollowUps[shortcutIdx] : undefined
		if (chosen !== undefined) {
			e.preventDefault()
			triggerSendFollowUp(chosen)
		}
	}

	const hasBodyContent =
		headerSlot !== undefined ||
		followUpMessages.length > 0 ||
		suggestedFollowUps.length > 0 ||
		isDrawingOnCanvas ||
		lastCanvasAction !== null

	return (
		<FollowUpCardContainer
			variant={variant}
			hasBodyContent={hasBodyContent}
			workspaceCopy={workspaceCopy}
			followUpInputRef={followUpInputRef}
			onFollowUpDraftChange={onFollowUpDraftChange}
			onRootKeyDown={handleRootKeyDown}
			bodyContentNode={
				<FollowUpCardBodySection
					variant={variant}
					headerSlot={headerSlot}
					followUpMessages={followUpMessages}
					streamingTurnId={streamingTurnId}
					minimapItems={minimap.minimapItems}
					resolvedActiveMinimapTurnId={minimap.resolvedActiveMinimapTurnId}
					activeMinimapIndex={minimap.activeMinimapIndex}
					previewMinimapItem={minimap.previewMinimapItem}
					suggestedFollowUps={suggestedFollowUps}
					isSendingFollowUp={isSendingFollowUp}
					followUpDraft={followUpDraft}
					promptHistoryState={localState.promptHistoryState}
					isDrawingOnCanvas={isDrawingOnCanvas}
					lastCanvasAction={lastCanvasAction}
					byokMessages={byokMessages}
					timelineContainerRef={timelineContainerRef}
					followUpInputRef={followUpInputRef}
					onTimelineScroll={handleTimelineScroll}
					onSelectMinimapTurn={handleSelectMinimapTurn}
					onHoverTurn={(turnId) =>
						setLocalState((prev) => ({ ...prev, hoveredMinimapTurnId: turnId }))
					}
					onRewindClick={handleRewindClick}
					onTriggerSend={triggerSendFollowUp}
					onFollowUpDraftChange={onFollowUpDraftChange}
					onSetPromptHistoryState={(nextState) =>
						setLocalState((prev) => ({
							...prev,
							promptHistoryState: nextState
						}))
					}
					onUndoCanvasAction={onUndoCanvasAction}
					onViewInStudio={onViewInStudio}
				/>
			}
			composerNode={
				<ByokFollowUpChatComposer
					composerUid={composerUid}
					locale={locale}
					followUpDraft={followUpDraft}
					followUpMessages={followUpMessages}
					suggestedFollowUps={suggestedFollowUps}
					isSendingFollowUp={isSendingFollowUp}
					isGeneratingBreakdown={isGeneratingBreakdown}
					localState={localState}
					isSkillMenuOpen={skillMenu.isSkillMenuOpen}
					skillMenuId={skillMenu.skillMenuId}
					activeSkillOptionId={skillMenu.activeSkillOptionId}
					activeSkillTriggerRangeStart={
						skillMenu.activeSkillTrigger?.rangeStart ?? null
					}
					matchingSkills={skillMenu.matchingSkills}
					clampedSkillIndex={skillMenu.clampedSkillIndex}
					draftSkills={skillMenu.draftSkills}
					attachments={attachments}
					provider={provider}
					selectedModel={selectedModel}
					availableModels={availableModels}
					modelsByProvider={modelsByProvider}
					connectionProbeByProvider={connectionProbeByProvider}
					hasKeyByProvider={hasKeyByProvider}
					hasConfiguredAuth={hasConfiguredAuth}
					enabledProviders={enabledProviders}
					composerOverlaySlot={composerOverlaySlot}
					byokMessages={byokMessages}
					workspaceCopy={workspaceCopy}
					followUpInputRef={followUpInputRef}
					mathCaretRafRef={mathCaretRafRef}
					modelSearchInputRef={modelSearchInputRef}
					providerRailRef={providerRailRef}
					imageFileInputRef={imageFileInputRef}
					exerciseFileInputRef={exerciseFileInputRef}
					suppressNextLineBreakRef={suppressNextLineBreakRef}
					attachComposerContainer={attachComposerContainer}
					setLocalState={setLocalState}
					onFollowUpDraftChange={onFollowUpDraftChange}
					onPickSkill={handlePickSkill}
					onTriggerSend={triggerSendFollowUp}
					onStopStreaming={onStopStreaming}
					onRemoveAttachment={onRemoveAttachment}
					onUploadImageFile={onUploadImageFile}
					onUploadExerciseFile={onUploadExerciseFile}
					onOpenStructuredBuilder={onOpenStructuredBuilder}
					onGenerateBreakdown={onGenerateBreakdown}
					onSelectProvider={onSelectProvider}
					onSelectModel={onSelectModel}
					onOpenProviderSettings={onOpenProviderSettings}
				/>
			}
		/>
	)
}

export function ByokFollowUpChatCard({
	resetKey,
	...props
}: ByokFollowUpChatCardProps) {
	return <ByokFollowUpChatCardBody key={resetKey} {...props} />
}

interface ByokUiSessionState {
	readonly hasHydratedStore: boolean
	readonly lastHandoffKey: string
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

function computeInitialExpandedSubjects(
	queue: ReadonlyArray<TutorQueueQuestionItem>,
	activeSubject?: TutorSubjectScope
): ReadonlyArray<TutorSubjectScope> {
	const expanded = new Set<TutorSubjectScope>()
	for (const item of queue) {
		expanded.add(item.subject)
	}
	if (activeSubject !== undefined) {
		expanded.add(activeSubject)
	}
	return Array.from(expanded)
}

function mergeCustomModelsForProvider(
	targetProvider: ByokProviderKind,
	stored: ReadonlyArray<string>,
	initialCustomModels:
		| Partial<Readonly<Record<ByokProviderKind, ReadonlyArray<string>>>>
		| undefined,
	mutatedMap: Partial<Record<ByokProviderKind, boolean>>
): ReadonlyArray<string> {
	if (mutatedMap[targetProvider] === true) {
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
	return readCustomByokModelEntries([...stored, ...seeded], targetProvider).map(
		(entry) => entry.slug
	)
}

function buildLocalBaseUrlRecord(
	draft: Partial<Readonly<Record<ByokProviderKind, string>>>,
	initial: Partial<Readonly<Record<ByokProviderKind, string>>> | undefined,
	configBaseUrls: Readonly<Record<ByokProviderKind, string>>
): Readonly<Record<ByokProviderKind, string>> {
	return {
		gemini: draft.gemini ?? initial?.gemini ?? configBaseUrls.gemini,
		openai: draft.openai ?? initial?.openai ?? configBaseUrls.openai,
		anthropic: draft.anthropic ?? initial?.anthropic ?? configBaseUrls.anthropic,
		openrouter:
			draft.openrouter ?? initial?.openrouter ?? configBaseUrls.openrouter,
		ollama: draft.ollama ?? initial?.ollama ?? configBaseUrls.ollama,
		lmstudio: draft.lmstudio ?? initial?.lmstudio ?? configBaseUrls.lmstudio
	}
}

function buildProviderModelEntriesList(
	targetProvider: ByokProviderKind,
	includeDiscovered: boolean,
	customModels: ReadonlyArray<string>,
	discoveredModels: ReadonlyArray<string> | undefined
): ReadonlyArray<CustomByokModelEntry> {
	const baseEntries: Array<CustomByokModelEntry> = [
		...BYOK_PROVIDER_CATALOG[targetProvider].builtInModels,
		...readCustomByokModelEntries(customModels, targetProvider)
	]
	if (!includeDiscovered) {
		return baseEntries
	}
	const seen = new Set(baseEntries.map((entry) => entry.slug.toLowerCase()))
	for (const slug of discoveredModels ?? []) {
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

function encodeTutorThreadStoreFromState(input: {
	readonly questionQueue: ReadonlyArray<TutorQueueQuestionItem>
	readonly activeQueueItemId: string | null
	readonly stickyModelSelectionByProvider: Partial<
		Readonly<Record<ByokProviderKind, ByokModelSelection>>
	>
	readonly provider: ByokProviderKind
}): string {
	const stickyRecord: Record<string, ByokModelSelection> = {}
	for (const [k, v] of Object.entries(input.stickyModelSelectionByProvider)) {
		if (v !== undefined) {
			stickyRecord[k] = v
		}
	}
	const persistedThreads = input.questionQueue
		.map((qItem) => ({
			...qItem,
			followUpMessages: sanitizePersistedFollowUpMessages(
				qItem.followUpMessages
			)
		}))
		.filter((qItem) => isPersistedTutorThread(qItem))
	const persistedActiveId =
		input.activeQueueItemId !== null &&
		persistedThreads.some(
			(qItem) => qItem.queueItemId === input.activeQueueItemId
		)
			? input.activeQueueItemId
			: ""
	return encodePersistedTutorThreadStore({
		threads: persistedThreads.map((qItem) => {
			const modelMap: Record<string, ByokModelSelection> = {}
			if (qItem.modelSelectionByProvider !== undefined) {
				for (const [k, v] of Object.entries(qItem.modelSelectionByProvider)) {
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
		stickyActiveProvider: input.provider
	})
}

function buildManualStructuredExamQuestion(
	manualDraft: ManualStructuredDraftState,
	byokMessages: I18nMessages["byok"]
): ExamQuestion {
	const explanationPart =
		manualDraft.explanation.trim().length > 0
			? { explanationMarkdown: manualDraft.explanation }
			: {}
	if (manualDraft.questionType === "multiple_choice") {
		return buildStructuredManualExamQuestion({
			questionType: "multiple_choice",
			promptMarkdown: manualDraft.prompt,
			choices: [
				manualDraft.choices[0] || byokMessages.manualChoicePlaceholderFormat("A"),
				manualDraft.choices[1] || byokMessages.manualChoicePlaceholderFormat("B"),
				manualDraft.choices[2] || byokMessages.manualChoicePlaceholderFormat("C"),
				manualDraft.choices[3] || byokMessages.manualChoicePlaceholderFormat("D")
			],
			correctChoiceIndex: manualDraft.correctIndex,
			...explanationPart
		})
	}
	if (manualDraft.questionType === "short_response") {
		const parsedExpected = Number(manualDraft.expectedNumeric)
		const parsedTolerance = Number(manualDraft.tolerance)
		return buildStructuredManualExamQuestion({
			questionType: "short_response",
			promptMarkdown: manualDraft.prompt,
			expectedNumericAnswer: Number.isFinite(parsedExpected)
				? parsedExpected
				: 0,
			tolerance:
				manualDraft.tolerance.trim().length > 0 &&
				Number.isFinite(parsedTolerance) &&
				parsedTolerance >= 0
					? parsedTolerance
					: 0.01,
			...explanationPart
		})
	}
	return buildStructuredManualExamQuestion({
		questionType: "true_false_cluster",
		promptMarkdown: manualDraft.prompt,
		statements: [
			{
				promptMarkdown:
					manualDraft.choices[0] ||
					byokMessages.manualStatementPlaceholderFormat("a"),
				isTrue: manualDraft.statementTruthValues[0]
			},
			{
				promptMarkdown:
					manualDraft.choices[1] ||
					byokMessages.manualStatementPlaceholderFormat("b"),
				isTrue: manualDraft.statementTruthValues[1]
			},
			{
				promptMarkdown:
					manualDraft.choices[2] ||
					byokMessages.manualStatementPlaceholderFormat("c"),
				isTrue: manualDraft.statementTruthValues[2]
			},
			{
				promptMarkdown:
					manualDraft.choices[3] ||
					byokMessages.manualStatementPlaceholderFormat("d"),
				isTrue: manualDraft.statementTruthValues[3]
			}
		],
		...explanationPart
	})
}

function resolveProviderDotStatus(
	tone: "ready" | "error" | "warn",
	hasKey: boolean,
	provider: ByokProviderKind
): "online" | "offline" | "away" | "busy" {
	if (tone === "ready") {
		return "online"
	}
	if (tone === "error") {
		return "busy"
	}
	return !hasKey && doesByokProviderRequireApiKey(provider)
		? "offline"
		: "away"
}

function formatTutorSubjectLabel(
	scope: TutorSubjectScope,
	workspaceCopy: I18nMessages["tutorWorkspace"],
	locale: "vi" | "en"
): string {
	return scope === "general"
		? workspaceCopy.generalSubjectLabel
		: formatSubjectLabel(scope, locale)
}

function groupThreadsBySubject(
	questionQueue: ReadonlyArray<TutorQueueQuestionItem>
): ReadonlyMap<TutorSubjectScope, ReadonlyArray<TutorQueueQuestionItem>> {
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
	return threadsBySubject
}

function resolveConceptPackForQueueItem(input: {
	readonly item: TutorQueueQuestionItem
	readonly availableConceptPacks: ReadonlyArray<ConceptPack> | undefined
	readonly conceptPack: ConceptPack | undefined
	readonly mode: "drawer" | "page"
}): ConceptPack | undefined {
	if (input.item.conceptId !== undefined) {
		const matched = input.availableConceptPacks?.find(
			(pack) => pack.conceptId === input.item.conceptId
		)
		if (matched !== undefined) {
			return matched
		}
		if (input.conceptPack?.conceptId === input.item.conceptId) {
			return input.conceptPack
		}
	}
	return input.mode === "drawer" ? input.conceptPack : undefined
}

function runByokEffectWithOptionalHttpClient<A, E>(
	effect: Effect.Effect<A, E, ByokProviderService>,
	httpClient: HttpClient.HttpClient | undefined,
	options?: { readonly signal?: AbortSignal | undefined }
): Promise<A> {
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

function buildStudioCanvasControllerForTurn(input: {
	readonly atomRegistry: ReturnType<typeof useAhademyAtomRegistry>
	readonly activeConceptPack: ConceptPack | undefined
	readonly onFocusStudioTool:
		| ((tool: "whiteboard" | "mindmap") => void)
		| undefined
	readonly activeStudioTool: StudyStudioTabSchema | undefined
	readonly locale: "vi" | "en"
	readonly byokMessages: I18nMessages["byok"]
	readonly isTurnCanvasActive: () => boolean
	readonly onCanvasExecuted: (
		summary: string,
		action: ByokCanvasActionSummary
	) => void
}): {
	readonly controller: StudioCanvasAgentController | undefined
	readonly getActiveStudioTool: () => StudyStudioTabSchema
} {
	let activeStudioToolInTurn: StudyStudioTabSchema =
		input.activeStudioTool ?? "whiteboard"
	const fallbackMindMapRoot =
		input.onFocusStudioTool !== undefined &&
		input.activeConceptPack !== undefined
			? deriveStudyStudioFromConceptPack(input.activeConceptPack, input.locale)
					.mindMap
			: undefined
	const activeConceptPack = input.activeConceptPack

	if (
		input.onFocusStudioTool === undefined ||
		activeConceptPack === undefined ||
		fallbackMindMapRoot === undefined
	) {
		return { controller: undefined, getActiveStudioTool: () => activeStudioToolInTurn }
	}

	const controller: StudioCanvasAgentController = {
		readCanvas: () => {
			const wbScene = readConceptWhiteboardScene(
				input.atomRegistry,
				activeConceptPack.conceptId
			)
			const focusedShapes = toFocusedWhiteboardShapes(wbScene)
			const mmRoot = readConceptMindMapRoot(
				input.atomRegistry,
				activeConceptPack.conceptId,
				fallbackMindMapRoot
			)
			const mmMachine = getConceptMindMapMachineAtom(
				activeConceptPack.conceptId,
				mmRoot
			)
			const mmResult = input.atomRegistry.get(mmMachine.result)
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
			if (!input.isTurnCanvasActive()) {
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
			const applied = applyConceptWhiteboardOps(
				input.atomRegistry,
				activeConceptPack.conceptId,
				ops
			)
			input.onCanvasExecuted(
				input.byokMessages.canvasActionWhiteboardDrawnFormat(
					applied.shapes.length
				),
				{
					kind: "whiteboard",
					count: applied.shapes.length,
					conceptId: activeConceptPack.conceptId
				}
			)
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
			if (!input.isTurnCanvasActive()) {
				return {
					ok: false,
					changed: false,
					focusNodeId: fallbackMindMapRoot.id,
					outline: toCompactMindMapOutline(fallbackMindMapRoot)
				}
			}
			const applied = applyConceptMindMapOps(
				input.atomRegistry,
				activeConceptPack.conceptId,
				ops,
				fallbackMindMapRoot
			)
			input.onCanvasExecuted(input.byokMessages.canvasActionMindmapUpdated, {
				kind: "mindmap",
				conceptId: activeConceptPack.conceptId
			})
			return {
				ok: applied.ok,
				changed: applied.changed,
				focusNodeId: applied.focusNodeId,
				outline: applied.outline
			}
		},
		focusTool: (tool) => {
			if (!input.isTurnCanvasActive()) {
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
			input.onFocusStudioTool?.(tool)
			return { ok: true as const, activeTool: tool }
		}
	}

	return {
		controller,
		getActiveStudioTool: () => activeStudioToolInTurn
	}
}

function undoVisibleStudioCanvasAction(input: {
	readonly visibleCanvasAction: ByokCanvasActionSummary | null
	readonly conceptPack: ConceptPack | undefined
	readonly atomRegistry: ReturnType<typeof useAhademyAtomRegistry>
	readonly locale: "vi" | "en"
	readonly clearCanvasAction: () => void
}): void {
	if (input.visibleCanvasAction === null || input.conceptPack === undefined) {
		return
	}
	if (input.visibleCanvasAction.kind === "whiteboard") {
		const currentScene = readConceptWhiteboardScene(
			input.atomRegistry,
			input.conceptPack.conceptId
		)
		const wbMachine = getConceptWhiteboardMachineAtom(
			input.conceptPack.conceptId,
			currentScene
		)
		input.atomRegistry.set(wbMachine.send, StemWhiteboardEvents.UndoScene())
		const undoneScene = readConceptWhiteboardScene(
			input.atomRegistry,
			input.conceptPack.conceptId
		)
		saveStoredWhiteboardForConcept(input.conceptPack.conceptId, undoneScene)
	} else {
		const fallbackRoot = deriveStudyStudioFromConceptPack(
			input.conceptPack,
			input.locale
		).mindMap
		const currentRoot = readConceptMindMapRoot(
			input.atomRegistry,
			input.conceptPack.conceptId,
			fallbackRoot
		)
		const mmMachine = getConceptMindMapMachineAtom(
			input.conceptPack.conceptId,
			currentRoot
		)
		input.atomRegistry.set(mmMachine.send, MindMapViewerEvents.UndoTree())
		const undoneRoot = readConceptMindMapRoot(
			input.atomRegistry,
			input.conceptPack.conceptId,
			fallbackRoot
		)
		saveStoredMindMapForConcept(
			input.conceptPack.conceptId,
			undoneRoot,
			undoneRoot.label
		)
	}
	input.clearCanvasAction()
}

function buildUploadExerciseFileEffect(
	file: File,
	conceptPack: ConceptPack | undefined,
	byokMessages: I18nMessages["byok"]
) {
	const lowerName = file.name.toLowerCase()
	return Effect.gen(function* () {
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
				singleStatusMessage: byokMessages.singleFileLoadedStatusFormat(
					file.name
				),
				multiStatusMessage: byokMessages.pdfExtractedStatusFormat(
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
				singleStatusMessage: byokMessages.singleFileLoadedStatusFormat(
					file.name
				),
				multiStatusMessage: byokMessages.docxExtractedStatusFormat(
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
}

function validateImageFilePreflight(
	file: File,
	existingAttachmentCount: number,
	byokMessages: I18nMessages["byok"]
): string | null {
	if (existingAttachmentCount >= MAX_BYOK_ATTACHMENTS_PER_QUESTION) {
		return byokMessages.attachmentTooManyErrorFormat(
			MAX_BYOK_ATTACHMENTS_PER_QUESTION
		)
	}
	const candidateMime = (file.type || "image/png").trim().toLowerCase()
	if (!ALLOWED_BYOK_IMAGE_MIME_TYPES.some((allowed) => allowed === candidateMime)) {
		return byokMessages.attachmentUnsupportedMimeError
	}
	if (file.size > MAX_BYOK_ATTACHMENT_BYTES) {
		return byokMessages.attachmentTooLargeError
	}
	return null
}

function buildInitialDrawerBootstrap(input: {
	readonly initialDraftQueueItemId: string
	readonly initialProvider: ByokProviderKind
	readonly enabledProviders: Readonly<Record<ByokProviderKind, boolean>>
	readonly initialCustomModels:
		| Partial<Readonly<Record<ByokProviderKind, ReadonlyArray<string>>>>
		| undefined
	readonly initialQuestion: string
	readonly initialStudentAttempt: string
	readonly initialBreakdown: ByokHomeworkBreakdown | undefined
	readonly initialFollowUpMessages: ReadonlyArray<TutorFollowUpTurn> | undefined
	readonly examQuestion: ExamQuestion | undefined
	readonly referenceSolutionMarkdown: string | undefined
	readonly conceptId: ConceptId | undefined
	readonly conceptPack: ConceptPack | undefined
	readonly mode: "drawer" | "page"
	readonly decodedPersistedStore: PersistedTutorThreadStoreState | null
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
}) {
	const hasPersistedInitialContent =
		input.initialBreakdown !== undefined ||
		(input.initialFollowUpMessages !== undefined &&
			input.initialFollowUpMessages.length > 0)
	const hasExternalHandoff =
		input.initialQuestion.trim().length > 0 ||
		input.examQuestion !== undefined ||
		hasPersistedInitialContent
	const initialQueueItemId = input.examQuestion
		? `q-item-${input.examQuestion.questionId}`
		: input.initialDraftQueueItemId
	const initialCoachingDraft =
		input.examQuestion !== undefined && !hasPersistedInitialContent
			? input.initialQuestion
			: ""
	const initialThreadSubject: TutorSubjectScope =
		hasExternalHandoff || input.mode === "drawer"
			? (input.conceptPack?.subject ?? "general")
			: "general"
	const initialThreadConceptId: ConceptId | undefined =
		hasExternalHandoff || input.mode === "drawer"
			? (input.conceptPack?.conceptId ?? input.conceptId)
			: undefined
	const resolvedInitialProvider = resolveEnabledByokProvider(
		input.decodedPersistedStore?.stickyActiveProvider ?? input.initialProvider,
		input.initialProvider,
		input.enabledProviders
	)
	const initialStickyMap: Partial<
		Readonly<Record<ByokProviderKind, ByokModelSelection>>
	> = input.decodedPersistedStore?.stickyModelSelectionByProvider ?? {
		[resolvedInitialProvider]: createByokModelSelection(resolvedInitialProvider)
	}
	const initialQueueItem = createDefaultTutorQueueItem({
		queueItemId: initialQueueItemId,
		subject: initialThreadSubject,
		...(initialThreadConceptId !== undefined
			? { conceptId: initialThreadConceptId }
			: {}),
		label: input.examQuestion
			? input.byokMessages.defaultQuestionLabelFormat(
					input.examQuestion.questionId
				)
			: hasPersistedInitialContent
				? input.byokMessages.defaultQuestionLabelFormat(1)
				: input.workspaceCopy.newChatAction,
		sectionLabel: input.examQuestion
			? input.byokMessages.examSectionLabel
			: input.byokMessages.customSectionLabel,
		studentQuestion: input.initialQuestion,
		studentAttemptMarkdown: input.initialStudentAttempt,
		followUpDraft: initialCoachingDraft,
		...(input.examQuestion !== undefined
			? { examQuestion: input.examQuestion }
			: {}),
		...(input.referenceSolutionMarkdown !== undefined
			? { referenceSolutionMarkdown: input.referenceSolutionMarkdown }
			: {}),
		...(input.initialBreakdown !== undefined
			? { breakdown: input.initialBreakdown }
			: {}),
		...(input.initialFollowUpMessages !== undefined
			? { followUpMessages: input.initialFollowUpMessages }
			: {}),
		stickyModelSelectionByProvider: initialStickyMap,
		stickyActiveProvider: resolvedInitialProvider
	})
	const initialHydratedQueue = hydrateQueueFromPersistedStore({
		persistedStore: input.decodedPersistedStore,
		initialQueueItem,
		hasPersistedInitialContent,
		hasExternalHandoff,
		initialQuestion: input.initialQuestion,
		initialStudentAttempt: input.initialStudentAttempt,
		initialCoachingDraft,
		examQuestion: input.examQuestion,
		referenceSolutionMarkdown: input.referenceSolutionMarkdown,
		initialBreakdown: input.initialBreakdown,
		initialFollowUpMessages: input.initialFollowUpMessages
	})
	const initialActiveId = resolveInitialActiveQueueItemId(
		initialHydratedQueue,
		input.decodedPersistedStore?.activeQueueItemId,
		hasExternalHandoff ? initialQueueItem.queueItemId : null,
		input.mode
	)
	return {
		hasPersistedInitialContent,
		hasExternalHandoff,
		initialQueueItemId,
		initialCoachingDraft,
		initialThreadSubject,
		initialThreadConceptId,
		resolvedInitialProvider,
		initialStickyMap,
		initialQueueItem,
		initialHydratedQueue,
		initialActiveId
	}
}

type ByokSendConfigFn = (
	event:
		| ReturnType<typeof ProviderConfigEvents.SetApiKey>
		| ReturnType<typeof ProviderConfigEvents.ClearApiKey>
		| ReturnType<typeof ProviderConfigEvents.SetRememberKeyOnDevice>
		| ReturnType<typeof ProviderConfigEvents.SetCustomModels>
		| ReturnType<typeof ProviderConfigEvents.SetBaseUrl>
		| ReturnType<typeof ProviderConfigEvents.SetEnabledProviders>
		| ReturnType<typeof ProviderConfigEvents.SetTutorThreadStore>
		| ReturnType<typeof ProviderConfigEvents.RefreshConfig>
) => void

function useByokProviderSetupState(input: {
	readonly resolvedInitialProvider: ByokProviderKind
	readonly initialStickyMap: Partial<
		Readonly<Record<ByokProviderKind, ByokModelSelection>>
	>
	readonly initialCustomModels:
		| Partial<Readonly<Record<ByokProviderKind, ReadonlyArray<string>>>>
		| undefined
	readonly initialLocalBaseUrls:
		| Partial<Readonly<Record<ByokProviderKind, string>>>
		| undefined
	readonly configState: typeof DEFAULT_PROVIDER_CONFIG_SNAPSHOT
	readonly sendConfig: ByokSendConfigFn
	readonly httpClient: HttpClient.HttpClient | undefined
}) {
	const [provider, setProvider] = useState<ByokProviderKind>(
		input.resolvedInitialProvider
	)
	const [localBaseUrlDraftByProvider, setLocalBaseUrlDraftByProvider] =
		useState<Partial<Readonly<Record<ByokProviderKind, string>>>>({})
	const [stickyModelSelectionByProvider, setStickyModelSelectionByProvider] =
		useState<Partial<Readonly<Record<ByokProviderKind, ByokModelSelection>>>>(
			() => input.initialStickyMap
		)
	const customModelsMutatedRef = useRef<
		Partial<Record<ByokProviderKind, boolean>>
	>({})
	const readCustomModelsFor = (
		targetProvider: ByokProviderKind
	): ReadonlyArray<string> =>
		mergeCustomModelsForProvider(
			targetProvider,
			input.configState.customModels[targetProvider],
			input.initialCustomModels,
			customModelsMutatedRef.current
		)
	const [selectedModel, setSelectedModel] = useState<string>(() => {
		const stickyForInitial =
			input.initialStickyMap[input.resolvedInitialProvider]?.model
		return resolveSelectableByokModel(
			input.resolvedInitialProvider,
			stickyForInitial,
			readCustomModelsFor(input.resolvedInitialProvider)
		)
	})
	const [customModelDraft, setCustomModelDraft] = useState("")

	const localBaseUrlByProvider = buildLocalBaseUrlRecord(
		localBaseUrlDraftByProvider,
		input.initialLocalBaseUrls,
		input.configState.baseUrls
	)
	const apiKey = input.configState.apiKeys[provider]
	const rememberKeyOnDevice = input.configState.rememberKeyOnDevice
	const enabledProviders = input.configState.enabledProviders
	const effectiveCustomModels = readCustomModelsFor(provider)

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

	const runByokProviderEffect = <A, E>(
		effect: Effect.Effect<A, E, ByokProviderService>,
		options?: { readonly signal?: AbortSignal | undefined }
	): Promise<A> =>
		runByokEffectWithOptionalHttpClient(effect, input.httpClient, options)

	return {
		provider,
		setProvider,
		localBaseUrlDraftByProvider,
		setLocalBaseUrlDraftByProvider,
		stickyModelSelectionByProvider,
		setStickyModelSelectionByProvider,
		selectedModel,
		setSelectedModel,
		customModelDraft,
		setCustomModelDraft,
		customModelsMutatedRef,
		readCustomModelsFor,
		localBaseUrlByProvider,
		apiKey,
		rememberKeyOnDevice,
		enabledProviders,
		effectiveCustomModels,
		buildByokProviderConfigForRun,
		runByokProviderEffect
	}
}

function useByokQueueAndImportState(input: {
	readonly initialIntakeMode: ByokExerciseIntakeMode
	readonly initialHydratedQueue: ReadonlyArray<TutorQueueQuestionItem>
	readonly initialActiveId: string | null
	readonly initialImportCandidates: ReadonlyArray<ImportedExerciseCandidate>
}) {
	const [intakeMode, setIntakeMode] = useState<ByokExerciseIntakeMode>(
		input.initialIntakeMode
	)
	const [questionQueue, setQuestionQueue] = useState<
		ReadonlyArray<TutorQueueQuestionItem>
	>(() => input.initialHydratedQueue)
	const [activeQueueItemId, setActiveQueueItemId] = useState<string | null>(
		() => input.initialActiveId
	)
	const [importCandidates, setImportCandidates] = useState<
		ReadonlyArray<ImportedExerciseCandidate>
	>(input.initialImportCandidates)
	const [selectedCandidateIds, setSelectedCandidateIds] = useState<
		ReadonlyArray<string>
	>(() => input.initialImportCandidates.map((cand) => cand.candidateId))
	const [importFilterQuery, setImportFilterQuery] = useState("")
	const [importSourceStatus, setImportSourceStatus] = useState<string | null>(
		null
	)
	const [manualDraft, setManualDraft] =
		useState<ManualStructuredDraftState>(INITIAL_MANUAL_DRAFT)
	const [threadRunsByItemId, setThreadRunsByItemId] = useState<
		Readonly<Record<string, TutorThreadRunState>>
	>({})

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

	const setThreadRunState = (
		targetQueueItemId: string,
		nextState: TutorThreadRunState
	) => {
		setThreadRunsByItemId((prev) => ({
			...prev,
			[targetQueueItemId]: nextState
		}))
	}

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

	return {
		intakeMode,
		setIntakeMode,
		questionQueue,
		setQuestionQueue,
		activeQueueItemId,
		setActiveQueueItemId,
		importCandidates,
		setImportCandidates,
		selectedCandidateIds,
		setSelectedCandidateIds,
		importFilterQuery,
		setImportFilterQuery,
		importSourceStatus,
		setImportSourceStatus,
		manualDraft,
		setManualDraft,
		threadRunsByItemId,
		setThreadRunsByItemId,
		updateQueueItemById,
		setThreadRunState,
		appendOrReplaceQueueItems,
		filteredCandidates
	}
}

interface ByokDrawerLifecycleInput {
	readonly isConfigReady: boolean
	readonly configSnapshot: unknown
	readonly tutorThreadStoreEncoded: string | null
	readonly decodedPersistedStore: PersistedTutorThreadStoreState | null
	readonly initialProvider: ByokProviderKind
	readonly initialIntakeMode: ByokExerciseIntakeMode
	readonly initialQuestion: string
	readonly initialStudentAttempt: string
	readonly initialBreakdown: ByokHomeworkBreakdown | undefined
	readonly initialFollowUpMessages: ReadonlyArray<TutorFollowUpTurn> | undefined
	readonly examQuestion: ExamQuestion | undefined
	readonly referenceSolutionMarkdown: string | undefined
	readonly conceptId: ConceptId | undefined
	readonly conceptPack: ConceptPack | undefined
	readonly coachingStyle: TutorCoachingStyle | undefined
	readonly defaultProviderSettingsOpen: boolean
	readonly mode: "drawer" | "page"
	readonly bootstrap: ReturnType<typeof buildInitialDrawerBootstrap>
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly providerState: ReturnType<typeof useByokProviderSetupState>
	readonly queueState: ReturnType<typeof useByokQueueAndImportState>
	readonly sendConfig: ByokSendConfigFn
}

function hydrateByokStoreFromConfig(
	input: ByokDrawerLifecycleInput,
	setUiSessionState: Dispatch<SetStateAction<ByokUiSessionState>>
): void {
	if (input.decodedPersistedStore === null) {
		const currentProvider = input.providerState.provider
		if (!input.providerState.enabledProviders[currentProvider]) {
			const fallbackProvider = resolveEnabledByokProvider(
				currentProvider,
				input.initialProvider,
				input.providerState.enabledProviders
			)
			const fallbackModel = resolveSelectableByokModel(
				fallbackProvider,
				input.providerState.stickyModelSelectionByProvider[fallbackProvider]
					?.model,
				input.providerState.readCustomModelsFor(fallbackProvider)
			)
			input.providerState.setProvider(fallbackProvider)
			input.providerState.setSelectedModel(fallbackModel)
			setUiSessionState((prev) => ({
				...prev,
				hasHydratedStore: true,
				providerSettingsSelected: fallbackProvider
			}))
			return
		}
		setUiSessionState((prev) => ({ ...prev, hasHydratedStore: true }))
		return
	}
	const hydratedProvider = resolveEnabledByokProvider(
		input.decodedPersistedStore.stickyActiveProvider ?? input.initialProvider,
		input.initialProvider,
		input.providerState.enabledProviders
	)
	const hydratedStickyMap: Partial<
		Readonly<Record<ByokProviderKind, ByokModelSelection>>
	> = input.decodedPersistedStore.stickyModelSelectionByProvider ?? {
		[hydratedProvider]: createByokModelSelection(hydratedProvider)
	}
	const hydratedModel = resolveSelectableByokModel(
		hydratedProvider,
		hydratedStickyMap[hydratedProvider]?.model,
		input.providerState.readCustomModelsFor(hydratedProvider)
	)
	const hydratedBaseItem = createDefaultTutorQueueItem({
		queueItemId: input.bootstrap.initialQueueItemId,
		subject: input.bootstrap.initialThreadSubject,
		...(input.bootstrap.initialThreadConceptId !== undefined
			? { conceptId: input.bootstrap.initialThreadConceptId }
			: {}),
		label: input.examQuestion
			? input.byokMessages.defaultQuestionLabelFormat(
					input.examQuestion.questionId
				)
			: input.bootstrap.hasPersistedInitialContent
				? input.byokMessages.defaultQuestionLabelFormat(1)
				: input.workspaceCopy.newChatAction,
		sectionLabel: input.examQuestion
			? input.byokMessages.examSectionLabel
			: input.byokMessages.customSectionLabel,
		studentQuestion: input.initialQuestion,
		studentAttemptMarkdown: input.initialStudentAttempt,
		followUpDraft: input.bootstrap.initialCoachingDraft,
		...(input.examQuestion !== undefined
			? { examQuestion: input.examQuestion }
			: {}),
		...(input.referenceSolutionMarkdown !== undefined
			? { referenceSolutionMarkdown: input.referenceSolutionMarkdown }
			: {}),
		...(input.initialBreakdown !== undefined
			? { breakdown: input.initialBreakdown }
			: {}),
		...(input.initialFollowUpMessages !== undefined
			? { followUpMessages: input.initialFollowUpMessages }
			: {}),
		stickyModelSelectionByProvider: hydratedStickyMap,
		stickyActiveProvider: hydratedProvider
	})
	const hydratedQueue = hydrateQueueFromPersistedStore({
		persistedStore: input.decodedPersistedStore,
		initialQueueItem: hydratedBaseItem,
		hasPersistedInitialContent: input.bootstrap.hasPersistedInitialContent,
		hasExternalHandoff: input.bootstrap.hasExternalHandoff,
		initialQuestion: input.initialQuestion,
		initialStudentAttempt: input.initialStudentAttempt,
		initialCoachingDraft: input.bootstrap.initialCoachingDraft,
		examQuestion: input.examQuestion,
		referenceSolutionMarkdown: input.referenceSolutionMarkdown,
		initialBreakdown: input.initialBreakdown,
		initialFollowUpMessages: input.initialFollowUpMessages
	})
	const nextActiveId = resolveInitialActiveQueueItemId(
		hydratedQueue,
		input.decodedPersistedStore.activeQueueItemId,
		input.bootstrap.hasExternalHandoff
			? hydratedBaseItem.queueItemId
			: null,
		input.mode
	)
	const nextActiveSubject =
		hydratedQueue.find((item) => item.queueItemId === nextActiveId)?.subject ??
		hydratedBaseItem.subject
	input.providerState.setProvider(hydratedProvider)
	input.providerState.setStickyModelSelectionByProvider(hydratedStickyMap)
	input.providerState.setSelectedModel(hydratedModel)
	input.queueState.setQuestionQueue(hydratedQueue)
	input.queueState.setActiveQueueItemId(nextActiveId)
	setUiSessionState((prev) => ({
		...prev,
		hasHydratedStore: true,
		providerSettingsSelected: hydratedProvider,
		draftThread: hydratedBaseItem,
		expandedSubjectIds: computeInitialExpandedSubjects(
			hydratedQueue,
			nextActiveSubject
		)
	}))
}

function applyExternalByokHandoff(
	input: ByokDrawerLifecycleInput,
	currentHandoffKey: string,
	setUiSessionState: Dispatch<SetStateAction<ByokUiSessionState>>
): void {
	const hasPersistedInitialContent =
		input.initialBreakdown !== undefined ||
		(input.initialFollowUpMessages !== undefined &&
			input.initialFollowUpMessages.length > 0)
	const hasExternalHandoff =
		input.initialQuestion.trim().length > 0 ||
		input.examQuestion !== undefined ||
		hasPersistedInitialContent
	const handoffSubject: TutorSubjectScope =
		input.conceptPack?.subject ?? "general"
	const handoffConceptId: ConceptId | undefined =
		input.conceptPack?.conceptId ?? input.conceptId

	if (!hasExternalHandoff) {
		setUiSessionState((prev) => {
			if (
				input.queueState.activeQueueItemId === null &&
				!tutorThreadHasUserContent(prev.draftThread) &&
				(prev.draftThread.subject !== handoffSubject ||
					prev.draftThread.conceptId !== handoffConceptId)
			) {
				const { conceptId: _prevConceptId, ...restDraft } = prev.draftThread
				return {
					...prev,
					lastHandoffKey: currentHandoffKey,
					draftThread: {
						...restDraft,
						subject: handoffSubject,
						...(handoffConceptId !== undefined
							? { conceptId: handoffConceptId }
							: {})
					},
					expandedSubjectIds: prev.expandedSubjectIds.includes(handoffSubject)
						? prev.expandedSubjectIds
						: [...prev.expandedSubjectIds, handoffSubject]
				}
			}
			return {
				...prev,
				lastHandoffKey: currentHandoffKey
			}
		})
		return
	}
	const handoffId = input.examQuestion
		? `q-item-${input.examQuestion.questionId}`
		: `q-item-handoff-${hashHandoffKey(currentHandoffKey)}`
	const existing =
		input.examQuestion !== undefined
			? input.queueState.questionQueue.find(
					(item) => item.queueItemId === handoffId
				)
			: undefined
	if (existing !== undefined) {
		const updatedSubject =
			input.conceptPack?.subject ?? existing.subject
		input.queueState.setQuestionQueue((prev) =>
			prev.map((item) =>
				item.queueItemId === handoffId
					? {
							...item,
							subject: updatedSubject,
							...(handoffConceptId !== undefined
								? { conceptId: handoffConceptId }
								: {}),
							studentQuestion:
								input.initialQuestion.trim().length > 0
									? input.initialQuestion
									: item.studentQuestion,
							...(input.initialStudentAttempt.trim().length > 0
								? { studentAttemptMarkdown: input.initialStudentAttempt }
								: {}),
							...(input.examQuestion !== undefined
								? { examQuestion: input.examQuestion }
								: {}),
							...(input.referenceSolutionMarkdown !== undefined
								? {
										referenceSolutionMarkdown: input.referenceSolutionMarkdown
									}
								: {}),
							...(item.breakdown === null &&
							input.initialBreakdown !== undefined
								? { breakdown: input.initialBreakdown }
								: {}),
							...(item.followUpMessages.length === 0 &&
							input.initialFollowUpMessages !== undefined
								? { followUpMessages: input.initialFollowUpMessages }
								: {})
						}
					: item
			)
		)
		input.queueState.setActiveQueueItemId(handoffId)
		setUiSessionState((prev) => ({
			...prev,
			lastHandoffKey: currentHandoffKey,
			expandedSubjectIds: prev.expandedSubjectIds.includes(updatedSubject)
				? prev.expandedSubjectIds
				: [...prev.expandedSubjectIds, updatedSubject]
		}))
		return
	}
	const nextDraft = createDefaultTutorQueueItem({
		queueItemId: handoffId,
		subject: handoffSubject,
		...(handoffConceptId !== undefined ? { conceptId: handoffConceptId } : {}),
		label: input.examQuestion
			? input.byokMessages.defaultQuestionLabelFormat(
					input.examQuestion.questionId
				)
			: hasPersistedInitialContent
				? input.byokMessages.defaultQuestionLabelFormat(1)
				: input.workspaceCopy.newChatAction,
		sectionLabel: input.examQuestion
			? input.byokMessages.examSectionLabel
			: input.byokMessages.customSectionLabel,
		studentQuestion: input.initialQuestion,
		studentAttemptMarkdown: input.initialStudentAttempt,
		followUpDraft:
			input.examQuestion !== undefined && !hasPersistedInitialContent
				? input.initialQuestion
				: "",
		...(input.examQuestion !== undefined
			? { examQuestion: input.examQuestion }
			: {}),
		...(input.referenceSolutionMarkdown !== undefined
			? { referenceSolutionMarkdown: input.referenceSolutionMarkdown }
			: {}),
		...(input.initialBreakdown !== undefined
			? { breakdown: input.initialBreakdown }
			: {}),
		...(input.initialFollowUpMessages !== undefined
			? { followUpMessages: input.initialFollowUpMessages }
			: {}),
		stickyModelSelectionByProvider:
			input.providerState.stickyModelSelectionByProvider,
		stickyActiveProvider: input.providerState.provider
	})
	setUiSessionState((prev) => ({
		...prev,
		lastHandoffKey: currentHandoffKey,
		draftThread: nextDraft,
		expandedSubjectIds: prev.expandedSubjectIds.includes(handoffSubject)
			? prev.expandedSubjectIds
			: [...prev.expandedSubjectIds, handoffSubject]
	}))
	input.queueState.setActiveQueueItemId(null)
}

function abortAllByokInFlightControllers(
	inFlightControllers: Map<
		string,
		{ readonly controller: AbortController; readonly generation: number }
	>,
	fileUploadAbort: AbortController | null,
	probeAbort: AbortController | null,
	attachmentReadAbort: AbortController | null
): void {
	for (const active of inFlightControllers.values()) {
		active.controller.abort()
	}
	inFlightControllers.clear()
	fileUploadAbort?.abort()
	probeAbort?.abort()
	attachmentReadAbort?.abort()
}

function executeFullByokDrawerReset(params: {
	readonly input: ByokDrawerLifecycleInput
	readonly pendingFlushTimerRef: RefObject<number | null>
	readonly suppressNextPersistRef: RefObject<boolean>
	readonly hasPendingFlushRef: RefObject<boolean>
	readonly latestConfigSnapshotRef: RefObject<unknown>
	readonly resetConfigSnapshotRef: RefObject<unknown>
	readonly probeGenerationSeqRef: RefObject<number>
	readonly probeAbortRef: RefObject<AbortController | null>
	readonly attachmentReadAbortRef: RefObject<AbortController | null>
	readonly inFlightControllersRef: RefObject<
		Map<
			string,
			{ readonly controller: AbortController; readonly generation: number }
		>
	>
	readonly fileUploadAbortRef: RefObject<AbortController | null>
	readonly draftSeqRef: RefObject<number>
	readonly setUiSessionState: Dispatch<SetStateAction<ByokUiSessionState>>
}): void {
	const {
		input,
		pendingFlushTimerRef,
		suppressNextPersistRef,
		hasPendingFlushRef,
		latestConfigSnapshotRef,
		resetConfigSnapshotRef,
		probeGenerationSeqRef,
		probeAbortRef,
		attachmentReadAbortRef,
		inFlightControllersRef,
		fileUploadAbortRef,
		draftSeqRef,
		setUiSessionState
	} = params
	if (pendingFlushTimerRef.current !== null) {
		window.clearTimeout(pendingFlushTimerRef.current)
		pendingFlushTimerRef.current = null
	}
	resetConfigSnapshotRef.current = latestConfigSnapshotRef.current
	suppressNextPersistRef.current = true
	hasPendingFlushRef.current = false
	probeGenerationSeqRef.current += 1
	input.providerState.customModelsMutatedRef.current = {}
	abortAllByokInFlightControllers(
		inFlightControllersRef.current,
		fileUploadAbortRef.current,
		probeAbortRef.current,
		attachmentReadAbortRef.current
	)
	input.sendConfig(ProviderConfigEvents.RefreshConfig())
	input.providerState.setLocalBaseUrlDraftByProvider({})
	input.queueState.setImportCandidates([])
	input.queueState.setSelectedCandidateIds([])
	input.queueState.setImportFilterQuery("")
	input.queueState.setImportSourceStatus(null)
	input.queueState.setManualDraft(INITIAL_MANUAL_DRAFT)
	input.providerState.setCustomModelDraft("")
	const resetStickyMap = {
		[input.initialProvider]: createByokModelSelection(input.initialProvider)
	}
	const resetDefaultModel = resolveSelectableByokModel(
		input.initialProvider,
		undefined,
		[]
	)
	input.providerState.setProvider(input.initialProvider)
	input.providerState.setSelectedModel(resetDefaultModel)
	input.providerState.setStickyModelSelectionByProvider(resetStickyMap)
	draftSeqRef.current += 1
	const resetDraft = createDefaultTutorQueueItem({
		queueItemId: `q-item-${Date.now()}-${draftSeqRef.current}`,
		subject: "general",
		label: input.workspaceCopy.newChatAction,
		sectionLabel: input.byokMessages.customSectionLabel,
		stickyModelSelectionByProvider: resetStickyMap,
		stickyActiveProvider: input.initialProvider
	})
	setUiSessionState((prev) => ({
		...prev,
		hasHydratedStore: false,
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
		expandedSubjectIds: [resetDraft.subject],
		lessonPickerOpen: false
	}))
	input.queueState.setThreadRunsByItemId({})
	input.queueState.setQuestionQueue([])
	input.queueState.setActiveQueueItemId(null)
}

function toggleWindowBeforeUnload(
	action: "add" | "remove",
	handler: () => void
): void {
	if (typeof window === "undefined") {
		return
	}
	if (action === "add" && typeof window.addEventListener === "function") {
		window.addEventListener("beforeunload", handler)
	} else if (
		action === "remove" &&
		typeof window.removeEventListener === "function"
	) {
		window.removeEventListener("beforeunload", handler)
	}
}

function useByokDrawerLifecycleAndHydration(input: ByokDrawerLifecycleInput) {
	const currentHandoffKey = JSON.stringify([
		input.examQuestion?.questionId ?? "",
		input.initialQuestion,
		input.initialStudentAttempt,
		input.conceptId ?? "",
		input.conceptPack?.conceptId ?? "",
		input.conceptPack?.subject ?? "",
		input.referenceSolutionMarkdown ?? "",
		input.initialBreakdown ?? null,
		input.initialFollowUpMessages ?? null
	])
	const initialActiveSubject =
		input.bootstrap.initialHydratedQueue.find(
			(item) => item.queueItemId === input.bootstrap.initialActiveId
		)?.subject ?? input.bootstrap.initialThreadSubject

	const [uiSessionState, setUiSessionState] = useState<ByokUiSessionState>(
		() => ({
			hasHydratedStore: input.isConfigReady,
			lastHandoffKey: currentHandoffKey,
			showCopyablePrompt: false,
			probingProvider: null,
			connectionProbeByProvider: {},
			bannerErrorMessage: null,
			bannerErrorProvider: null,
			coachingStyleOverride: input.coachingStyle,
			drawingCanvasThreadIds: new Set<string>(),
			lastCanvasAction: null,
			draftThread: input.bootstrap.initialQueueItem,
			providerSettingsDialogOpen: input.defaultProviderSettingsOpen,
			providerSettingsSelected: input.bootstrap.resolvedInitialProvider,
			isRefreshingAllProviders: false,
			hasCheckedAnyProvider: false,
			providerDialogModelSearch: "",
			showExerciseToolsPanel: input.initialIntakeMode !== "fast_paste",
			expandedSubjectIds: computeInitialExpandedSubjects(
				input.bootstrap.initialHydratedQueue,
				initialActiveSubject
			),
			lessonPickerOpen: false,
			pendingDeleteQueueItemId: null
		})
	)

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
	const questionQueueRef = useRef(input.queueState.questionQueue)
	const activeQueueItemIdRef = useRef(input.queueState.activeQueueItemId)
	const flushPersistStoreRef = useRef<(() => void) | null>(null)
	const hasPendingFlushRef = useRef(false)
	const suppressNextPersistRef = useRef(false)
	const pendingFlushTimerRef = useRef<number | null>(null)
	const prevIsConfigReadyRef = useRef(input.isConfigReady)
	const latestConfigSnapshotRef = useRef<unknown>(input.configSnapshot)
	const resetConfigSnapshotRef = useRef<unknown>(null)
	latestConfigSnapshotRef.current = input.configSnapshot

	if (
		resetConfigSnapshotRef.current !== null &&
		(input.configSnapshot !== resetConfigSnapshotRef.current ||
			input.queueState.questionQueue.length > 0)
	) {
		resetConfigSnapshotRef.current = null
	}
	const isAwaitingPostResetRefresh = resetConfigSnapshotRef.current !== null

	useLayoutEffect(() => {
		questionQueueRef.current = input.queueState.questionQueue
		activeQueueItemIdRef.current = input.queueState.activeQueueItemId
	}, [input.queueState.activeQueueItemId, input.queueState.questionQueue])

	const isDesktopViewport = useSyncExternalStore(
		subscribeDesktopViewport,
		getDesktopViewportSnapshot,
		() => true
	)

	if (
		input.isConfigReady &&
		!uiSessionState.hasHydratedStore &&
		!isAwaitingPostResetRefresh
	) {
		hydrateByokStoreFromConfig(input, setUiSessionState)
	} else if (currentHandoffKey !== uiSessionState.lastHandoffKey) {
		applyExternalByokHandoff(input, currentHandoffKey, setUiSessionState)
	}

	const isEmptyUnpersistedResetState =
		input.queueState.questionQueue.length === 0 &&
		input.tutorThreadStoreEncoded === null &&
		input.providerState.provider === input.initialProvider

	useLayoutEffect(() => {
		flushPersistStoreRef.current = () => {
			if (
				!hasPendingFlushRef.current ||
				suppressNextPersistRef.current ||
				resetConfigSnapshotRef.current !== null ||
				isEmptyUnpersistedResetState
			) {
				hasPendingFlushRef.current = false
				return
			}
			hasPendingFlushRef.current = false
			const encoded = encodeTutorThreadStoreFromState({
				questionQueue: input.queueState.questionQueue,
				activeQueueItemId: input.queueState.activeQueueItemId,
				stickyModelSelectionByProvider:
					input.providerState.stickyModelSelectionByProvider,
				provider: input.providerState.provider
			})
			input.sendConfig(ProviderConfigEvents.SetTutorThreadStore({ encoded }))
		}
	}, [
		input.queueState.activeQueueItemId,
		input.providerState.provider,
		input.queueState.questionQueue,
		input.sendConfig,
		input.providerState.stickyModelSelectionByProvider,
		isEmptyUnpersistedResetState
	])

	useEffect(() => {
		if (!input.isConfigReady) {
			prevIsConfigReadyRef.current = false
			hasPendingFlushRef.current = false
			return
		}
		if (resetConfigSnapshotRef.current !== null) {
			hasPendingFlushRef.current = false
			return
		}
		if (!prevIsConfigReadyRef.current) {
			prevIsConfigReadyRef.current = true
			hasPendingFlushRef.current = false
			suppressNextPersistRef.current = false
			return
		}
		if (suppressNextPersistRef.current) {
			suppressNextPersistRef.current = false
			hasPendingFlushRef.current = false
			return
		}
		if (isEmptyUnpersistedResetState) {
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
		input.queueState.activeQueueItemId,
		input.isConfigReady,
		input.providerState.provider,
		input.queueState.questionQueue,
		input.providerState.stickyModelSelectionByProvider,
		isEmptyUnpersistedResetState
	])

	const resetRef = useRef<() => void>(() => {})
	useLayoutEffect(() => {
		resetRef.current = () => {
			executeFullByokDrawerReset({
				input,
				pendingFlushTimerRef,
				suppressNextPersistRef,
				hasPendingFlushRef,
				latestConfigSnapshotRef,
				resetConfigSnapshotRef,
				probeGenerationSeqRef,
				probeAbortRef,
				attachmentReadAbortRef,
				inFlightControllersRef,
				fileUploadAbortRef,
				draftSeqRef,
				setUiSessionState
			})
		}
	})

	useEffect(() => {
		const handleBeforeUnload = () => {
			flushPersistStoreRef.current?.()
		}
		toggleWindowBeforeUnload("add", handleBeforeUnload)
		const unsubscribeCleared = subscribeByokStorageCleared(() => {
			resetRef.current()
		})
		return () => {
			unsubscribeCleared()
			toggleWindowBeforeUnload("remove", handleBeforeUnload)
			abortAllByokInFlightControllers(
				inFlightControllersRef.current,
				fileUploadAbortRef.current,
				probeAbortRef.current,
				attachmentReadAbortRef.current
			)
			if (hasPendingFlushRef.current) {
				flushPersistStoreRef.current?.()
			}
		}
	}, [])

	return {
		uiSessionState,
		setUiSessionState,
		isDesktopViewport,
		inFlightControllersRef,
		fileUploadAbortRef,
		probeAbortRef,
		attachmentReadAbortRef,
		attachmentSeqRef,
		runGenerationSeqRef,
		probeGenerationSeqRef,
		followUpTurnSeqRef,
		draftSeqRef,
		questionQueueRef,
		activeQueueItemIdRef,
		flushPersistStoreRef
	}
}

function ByokGroundedQuestionBadge({
	promptMarkdown,
	prefix,
	maxLength,
	maxWidthClass
}: {
	readonly promptMarkdown: string
	readonly prefix: string
	readonly maxLength: number
	readonly maxWidthClass: string
}) {
	return (
		<Badge
			variant="outline"
			data-slot="byok-grounded-question-badge"
			className={`${maxWidthClass} truncate`}
		>
			{prefix}: {promptMarkdown.replace(/\s+/g, " ").trim().slice(0, maxLength)}
		</Badge>
	)
}

function ByokBannerErrorAlert({
	message,
	dataSlot,
	wrapperClassName,
	innerClassName
}: {
	readonly message: string | null
	readonly dataSlot: string
	readonly wrapperClassName: string
	readonly innerClassName: string
}) {
	if (!message) {
		return null
	}
	return (
		<div role="alert" data-slot={dataSlot} className={wrapperClassName}>
			<div className={innerClassName}>
				<AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
				<span>{message}</span>
			</div>
		</div>
	)
}

function ByokExerciseProblemEditor({
	mode,
	locale,
	intakeMode,
	activeItem,
	importCandidates,
	filteredCandidates,
	selectedCandidateIds,
	importFilterQuery,
	importSourceStatus,
	manualDraft,
	displayedErrorMessage,
	isGenerating,
	showCopyablePrompt,
	copyablePrompt,
	byokMessages,
	examMessages,
	onSetIntakeMode,
	onAddBlankQuestion,
	onFilterQueryChange,
	onToggleCandidateSelection,
	onImportSingleCandidate,
	onImportBatchCandidates,
	onCancelImport,
	onFileUpload,
	onChangeManualDraft,
	onLoadManualQuestion,
	onSplitMultiQuestionText,
	onImageAttachmentUpload,
	onUpdateActiveItem,
	onGenerate,
	onStopTurn,
	onToggleCopyablePrompt
}: {
	readonly mode: "drawer" | "page"
	readonly locale: "vi" | "en"
	readonly intakeMode: ByokExerciseIntakeMode
	readonly activeItem: TutorQueueQuestionItem
	readonly importCandidates: ReadonlyArray<ImportedExerciseCandidate>
	readonly filteredCandidates: ReadonlyArray<ImportedExerciseCandidate>
	readonly selectedCandidateIds: ReadonlyArray<string>
	readonly importFilterQuery: string
	readonly importSourceStatus: string | null
	readonly manualDraft: ManualStructuredDraftState
	readonly displayedErrorMessage: string | null
	readonly isGenerating: boolean
	readonly showCopyablePrompt: boolean
	readonly copyablePrompt: string
	readonly byokMessages: I18nMessages["byok"]
	readonly examMessages: I18nMessages["exam"]
	readonly onSetIntakeMode: (next: ByokExerciseIntakeMode) => void
	readonly onAddBlankQuestion: () => void
	readonly onFilterQueryChange: (next: string) => void
	readonly onToggleCandidateSelection: (
		candidateId: string,
		checked: boolean
	) => void
	readonly onImportSingleCandidate: (
		candidate: ImportedExerciseCandidate
	) => void
	readonly onImportBatchCandidates: (
		candidates: ReadonlyArray<ImportedExerciseCandidate>
	) => void
	readonly onCancelImport: () => void
	readonly onFileUpload: (file: File) => void
	readonly onChangeManualDraft: React.Dispatch<
		React.SetStateAction<ManualStructuredDraftState>
	>
	readonly onLoadManualQuestion: () => void
	readonly onSplitMultiQuestionText: () => void
	readonly onImageAttachmentUpload: (file: File) => void
	readonly onUpdateActiveItem: (
		updater: (curr: TutorQueueQuestionItem) => TutorQueueQuestionItem
	) => void
	readonly onGenerate: () => void
	readonly onStopTurn: () => void
	readonly onToggleCopyablePrompt: () => void
}) {
	const intakeButtons: ReadonlyArray<{
		readonly mode: ByokExerciseIntakeMode
		readonly label: string
	}> = [
		{ mode: "fast_paste", label: byokMessages.intakePasteButton },
		{ mode: "file_import", label: byokMessages.intakeFileButton },
		{ mode: "manual_structured", label: byokMessages.intakeManualButton }
	]

	return (
		<div className="space-y-3">
			<div
				data-slot="byok-intake-mode-switcher"
				className="flex flex-wrap items-center justify-between gap-2"
			>
				<div className="flex flex-wrap items-center gap-1.5">
					{intakeButtons.map((btn) => (
						<Button
							key={btn.mode}
							type="button"
							size="xs"
							variant={intakeMode === btn.mode ? "default" : "outline"}
							onClick={() => onSetIntakeMode(btn.mode)}
						>
							{btn.label}
						</Button>
					))}
				</div>

				{mode === "drawer" && (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="byok-add-queue-question-btn"
						onClick={onAddBlankQuestion}
					>
						{byokMessages.addQueueSlotButton}
					</Button>
				)}
			</div>

			{importCandidates.length > 0 && (
				<ByokImportPickerModal
					importCandidates={importCandidates}
					filteredCandidates={filteredCandidates}
					selectedCandidateIds={selectedCandidateIds}
					importFilterQuery={importFilterQuery}
					byokMessages={byokMessages}
					onFilterQueryChange={onFilterQueryChange}
					onToggleCandidateSelection={onToggleCandidateSelection}
					onImportSingle={onImportSingleCandidate}
					onImportBatch={onImportBatchCandidates}
					onCancel={onCancelImport}
				/>
			)}

			{intakeMode === "file_import" && (
				<div
					data-slot="byok-file-import-panel"
					className="space-y-2.5 rounded border border-dashed border-border p-3"
				>
					<p className="text-xs font-semibold">{byokMessages.fileImportTitle}</p>
					<p className="text-xs text-muted-foreground">
						{byokMessages.fileImportDescription}
					</p>
					<input
						type="file"
						accept=".pdf,.docx,.txt,.md"
						aria-label={byokMessages.fileInputAriaLabel}
						onChange={(e) => {
							const file = e.target.files?.[0]
							e.currentTarget.value = ""
							if (file) {
								onFileUpload(file)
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
					byokMessages={byokMessages}
					examMessages={examMessages}
					onChangeDraft={onChangeManualDraft}
					onLoadManualQuestion={onLoadManualQuestion}
				/>
			)}

			<div className="space-y-1.5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<span className="text-xs font-medium">
						{byokMessages.questionLabel} ({activeItem.label})
					</span>
					<div className="flex flex-wrap items-center gap-1.5">
						<Button
							type="button"
							size="xs"
							variant="ghost"
							data-slot="byok-split-multi-question-text-btn"
							onClick={onSplitMultiQuestionText}
						>
							{byokMessages.splitTextButton}
						</Button>
						<label className="cursor-pointer rounded border border-border bg-muted/40 px-2 py-1 text-xs font-medium hover:bg-muted">
							{byokMessages.attachImageButton}
							<input
								type="file"
								accept="image/png,image/jpeg,image/webp,image/gif"
								className="hidden"
								onChange={(e) => {
									const imgFile = e.target.files?.[0]
									e.currentTarget.value = ""
									if (imgFile) {
										onImageAttachmentUpload(imgFile)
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
					ariaLabel={byokMessages.questionLabel}
					placeholder={byokMessages.questionPlaceholder}
					value={activeItem.studentQuestion}
					onChange={(nextVal) => {
						onUpdateActiveItem((curr) => ({
							...curr,
							studentQuestion: nextVal
						}))
					}}
					fallbackRows={3}
				/>
			</div>

			<div className="space-y-1">
				<span className="text-xs font-medium text-muted-foreground">
					{byokMessages.attemptLabel}
				</span>
				<LazyStemMarkdownEditor
					docId={`byok-attempt-${activeItem.queueItemId}`}
					dataSlot="byok-student-attempt-input"
					variant="composer"
					deferUntilFocus
					locale={locale}
					ariaLabel={byokMessages.attemptLabel}
					value={activeItem.studentAttemptMarkdown}
					onChange={(nextAttempt) => {
						onUpdateActiveItem((curr) => ({
							...curr,
							studentAttemptMarkdown: nextAttempt
						}))
					}}
					placeholder={byokMessages.attemptPlaceholder}
				/>
			</div>

			{displayedErrorMessage && (
				<p role="alert" className="text-xs font-medium text-destructive">
					{displayedErrorMessage}
				</p>
			)}

			<div className="flex flex-wrap items-center gap-2">
				<Button type="button" disabled={isGenerating} onClick={onGenerate}>
					{isGenerating
						? byokMessages.generatingButton
						: byokMessages.generateButton}
				</Button>
				{isGenerating && (
					<Button
						type="button"
						size="sm"
						variant="destructive"
						data-slot="byok-stop-turn-button"
						onClick={onStopTurn}
					>
						{byokMessages.stopTurnButton}
					</Button>
				)}

				<Button
					type="button"
					variant="outline"
					onClick={onToggleCopyablePrompt}
				>
					{showCopyablePrompt
						? byokMessages.hidePromptButton
						: byokMessages.showPromptButton}
				</Button>
			</div>

			{showCopyablePrompt && (
				<div className="space-y-1.5 rounded border border-border bg-muted/40 p-3 text-xs">
					<p className="font-semibold">{byokMessages.systemPromptHeading}</p>
					<pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
						{copyablePrompt}
					</pre>
				</div>
			)}
		</div>
	)
}

function ByokSocraticHintsSection({
	socraticHints,
	visibleSocraticHints,
	unlockedHintCount,
	byokMessages,
	onUnlockNextHint
}: {
	readonly socraticHints: NonNullable<ByokHomeworkBreakdown["socraticHints"]>
	readonly visibleSocraticHints: NonNullable<
		ByokHomeworkBreakdown["socraticHints"]
	>
	readonly unlockedHintCount: number
	readonly byokMessages: I18nMessages["byok"]
	readonly onUnlockNextHint: () => void
}) {
	if (socraticHints.length === 0) {
		return null
	}
	return (
		<div data-slot="byok-socratic-hints" className="space-y-2 pt-1">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-xs font-bold text-foreground">
					{byokMessages.socraticHintsHeadingFormat(
						visibleSocraticHints.length,
						socraticHints.length
					)}
				</p>
				{unlockedHintCount < socraticHints.length && (
					<Button
						type="button"
						size="xs"
						variant="outline"
						data-slot="byok-unlock-next-hint-btn"
						onClick={onUnlockNextHint}
					>
						{byokMessages.unlockNextHintButton}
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
							<span className="font-semibold text-foreground">{hint.title}</span>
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
	)
}

function ByokForwardExecutionSection({
	forwardExecution,
	isSolutionRevealed,
	byokMessages,
	onToggleReveal
}: {
	readonly forwardExecution: ByokHomeworkBreakdown["forwardExecution"]
	readonly isSolutionRevealed: boolean
	readonly byokMessages: I18nMessages["byok"]
	readonly onToggleReveal: () => void
}) {
	return (
		<section
			data-slot="byok-forward-execution-card"
			className="space-y-3 border-t border-border pt-4"
		>
			<div className="flex items-center justify-between gap-2">
				<h3 className="text-sm font-bold text-foreground">
					{byokMessages.forwardSolutionTitle}
				</h3>
				<Button
					type="button"
					size="xs"
					variant="outline"
					data-slot="byok-toggle-solution-reveal"
					onClick={onToggleReveal}
				>
					{isSolutionRevealed
						? byokMessages.hideSolutionButton
						: byokMessages.revealSolutionButton}
				</Button>
			</div>
			{isSolutionRevealed && (
				<div className="space-y-2 text-xs">
					{forwardExecution.steps.map((step) => (
						<div key={step.stepNumber} className="space-y-1 rounded bg-muted/30 p-3">
							<p className="font-semibold text-foreground">
								{byokMessages.forwardStepLabelFormat(
									step.stepNumber,
									step.description
								)}
							</p>
							<StemMarkdownRenderer markdown={`$$${step.latexExpression}$$`} />
						</div>
					))}
					<div className="rounded bg-primary/10 p-3 font-bold text-foreground">
						{byokMessages.finalAnswerLabel} ({forwardExecution.finalAnswerText})
					</div>
				</div>
			)}
		</section>
	)
}

function ByokBreakdownSolutionCard({
	activeItem,
	breakdown,
	visibleSocraticHints,
	byokMessages,
	onShareAnalogy,
	onUpdateActiveItem
}: {
	readonly activeItem: TutorQueueQuestionItem
	readonly breakdown: ByokHomeworkBreakdown
	readonly visibleSocraticHints: NonNullable<
		ByokHomeworkBreakdown["socraticHints"]
	>
	readonly byokMessages: I18nMessages["byok"]
	readonly onShareAnalogy:
		| ((analogy: { readonly title: string; readonly bodyMarkdown: string }) => void)
		| undefined
	readonly onUpdateActiveItem: (
		updater: (curr: TutorQueueQuestionItem) => TutorQueueQuestionItem
	) => void
}) {
	const socraticHints = breakdown.socraticHints ?? []
	const hasCommonTrap =
		breakdown.commonTrapWarning !== undefined &&
		breakdown.commonTrapWarning.trim().length > 0

	return (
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
						{byokMessages.shareWithCommunityButton}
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

					{hasCommonTrap && (
						<div
							data-slot="byok-common-trap-warning"
							className="rounded-none border-l-4 border-destructive bg-destructive/10 p-3 text-xs"
						>
							<p className="font-bold text-destructive">
								{byokMessages.trapWarningTitle}
							</p>
							<StemMarkdownRenderer markdown={breakdown.commonTrapWarning!} />
						</div>
					)}

					<ByokSocraticHintsSection
						socraticHints={socraticHints}
						visibleSocraticHints={visibleSocraticHints}
						unlockedHintCount={activeItem.unlockedHintCount}
						byokMessages={byokMessages}
						onUnlockNextHint={() =>
							onUpdateActiveItem((curr) => ({
								...curr,
								unlockedHintCount: Math.min(
									socraticHints.length,
									curr.unlockedHintCount + 1
								)
							}))
						}
					/>
				</div>
			</section>

			<BackwardStepperDrill
				resetKey={`byok:${activeItem.queueItemId}:${breakdown.title}:${breakdown.backwardTree.goalNodeId}`}
				tree={breakdown.backwardTree}
				title={byokMessages.practiceStepperTitle}
			/>

			<ByokForwardExecutionSection
				forwardExecution={breakdown.forwardExecution}
				isSolutionRevealed={activeItem.isSolutionRevealed}
				byokMessages={byokMessages}
				onToggleReveal={() =>
					onUpdateActiveItem((curr) => ({
						...curr,
						isSolutionRevealed: !curr.isSolutionRevealed
					}))
				}
			/>
		</div>
	)
}

function ByokProviderSetupPromptCard({
	mode,
	provider,
	activeProviderDotStatus,
	activeProviderSetupPrompt,
	isProbingActiveProvider,
	byokMessages,
	workspaceCopy,
	onTestConnection,
	onOpenSettings
}: {
	readonly mode: "drawer" | "page"
	readonly provider: ByokProviderKind
	readonly activeProviderDotStatus: "online" | "offline" | "away" | "busy"
	readonly activeProviderSetupPrompt: ReturnType<
		typeof resolveActiveProviderSetupPrompt
	>
	readonly isProbingActiveProvider: boolean
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onTestConnection: () => void
	readonly onOpenSettings: () => void
}) {
	if (activeProviderSetupPrompt === null) {
		return null
	}
	const isErrorTone = activeProviderSetupPrompt.tone === "error"
	const testButtonLabel = isProbingActiveProvider
		? byokMessages.testingConnectionButton
		: activeProviderSetupPrompt.kind === "connection_failed"
			? workspaceCopy.setupPromptRetryAction
			: workspaceCopy.setupPromptTestAction

	return (
		<div className={mode === "page" ? "shrink-0 px-4 pt-3 sm:px-5" : "shrink-0 px-4 pt-3"}>
			<div
				role="status"
				data-slot="tutor-provider-setup-prompt"
				data-prompt-kind={activeProviderSetupPrompt.kind}
				className={
					isErrorTone
						? "@container mx-auto w-full max-w-3xl overflow-hidden rounded border-2 border-destructive/75 bg-card text-foreground elevate-destructive"
						: "@container mx-auto w-full max-w-3xl overflow-hidden rounded border-2 border-border bg-card text-foreground elevate"
				}
			>
				<div
					className={
						isErrorTone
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
								onClick={onTestConnection}
							>
								{testButtonLabel}
							</Button>
						)}
						<Button
							type="button"
							size="sm"
							variant="default"
							data-slot="tutor-prompt-open-settings-btn"
							onClick={onOpenSettings}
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
							<KeyRound className="size-3.5 text-accent-ink" aria-hidden="true" />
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
									<ExternalLink className="size-3 shrink-0" aria-hidden="true" />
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
	)
}

function ByokTutorSidebarThreadItem({
	qItem,
	idx,
	isActive,
	isQRunning,
	threadConcept,
	byokMessages,
	workspaceCopy,
	onRequestDelete
}: {
	readonly qItem: TutorQueueQuestionItem
	readonly idx: number
	readonly isActive: boolean
	readonly isQRunning: boolean
	readonly threadConcept: ConceptPack | undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onRequestDelete: (queueItemId: string) => void
}) {
	const itemDisplayLabel =
		qItem.label || byokMessages.defaultQuestionLabelFormat(idx + 1)
	const badgeVariant = isQRunning
		? "secondary"
		: qItem.breakdown !== null
			? "default"
			: "outline"
	const badgeLabel = isQRunning
		? byokMessages.streamingIndicator
		: qItem.breakdown !== null
			? byokMessages.queueStatusSolved
			: `${qItem.followUpMessages.length}`
	const previewText =
		qItem.studentQuestion.trim() ||
		qItem.followUpMessages[0]?.content.trim() ||
		byokMessages.queueEmptyQuestion

	return (
		<Tree.Item itemId={`thread:${qItem.queueItemId}`} selected={isActive}>
			<Tree.ItemRow data-slot="byok-queue-item-row" className="items-start">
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
						<Badge variant={badgeVariant} className="shrink-0 px-1.5 py-0 text-[10px]">
							{badgeLabel}
						</Badge>
					</div>
					<span className="line-clamp-1 w-full text-[11px] text-muted-foreground">
						{previewText}
					</span>
					{threadConcept !== undefined && (
						<span className="inline-flex max-w-full items-center gap-1 truncate text-[10px] font-medium text-accent-ink">
							<BookOpen className="size-2.5 shrink-0" aria-hidden="true" />
							<span className="truncate">{threadConcept.title}</span>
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
						onClick={() => onRequestDelete(qItem.queueItemId)}
						className="mt-0.5 size-6 shrink-0 opacity-60 hover:text-destructive hover:opacity-100"
					>
						<Trash2 className="size-3.5" aria-hidden="true" />
					</Button>
				</Tree.ItemAction>
			</Tree.ItemRow>
		</Tree.Item>
	)
}

function ByokTutorSidebarPanel({
	locale,
	navTutorLabel,
	questionQueue,
	activeItem,
	activeQueueItemId,
	expandedSubjectIds,
	threadRunsByItemId,
	activeProviderDotStatus,
	byokMessages,
	workspaceCopy,
	resolveConceptPack,
	onExpandedSubjectsChange,
	onSelectQueueItem,
	onAddBlankQuestionToQueue,
	onRequestDeleteThread,
	onBackToLearn,
	onOpenProviderSettings
}: {
	readonly locale: "vi" | "en"
	readonly navTutorLabel: string
	readonly questionQueue: ReadonlyArray<TutorQueueQuestionItem>
	readonly activeItem: TutorQueueQuestionItem
	readonly activeQueueItemId: string | null
	readonly expandedSubjectIds: ReadonlyArray<TutorSubjectScope>
	readonly threadRunsByItemId: Readonly<Record<string, TutorThreadRunState>>
	readonly activeProviderDotStatus: "online" | "offline" | "away" | "busy"
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly resolveConceptPack: (
		item: TutorQueueQuestionItem
	) => ConceptPack | undefined
	readonly onExpandedSubjectsChange: (
		nextSubjects: ReadonlyArray<TutorSubjectScope>
	) => void
	readonly onSelectQueueItem: (queueItemId: string) => void
	readonly onAddBlankQuestionToQueue: (subjectScope: TutorSubjectScope) => void
	readonly onRequestDeleteThread: (queueItemId: string) => void
	readonly onBackToLearn?: (() => void) | undefined
	readonly onOpenProviderSettings: () => void
}) {
	const settledCount = questionQueue.filter(
		(item) => item.breakdown !== null
	).length
	const threadsBySubject = groupThreadsBySubject(questionQueue)
	const expandedSubjectSet = new Set<string>(
		expandedSubjectIds.map((scope) => `subject:${scope}`)
	)

	return (
		<div
			data-slot="tutor-left-sidebar"
			className="flex h-full min-w-0 flex-col overflow-hidden bg-muted/15"
		>
			<div
				data-slot="tutor-sidebar-header"
				className="flex h-12 shrink-0 items-center justify-between gap-2 border-b-2 border-border bg-background px-3"
			>
				<span className="truncate text-xs font-bold text-foreground">
					{navTutorLabel}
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
							onExpandedSubjectsChange(
								TUTOR_SUBJECT_SCOPES.filter((scope) =>
									nextExpandedSet.has(`subject:${scope}`)
								)
							)
						}}
						selectedId={
							activeQueueItemId !== null ? `thread:${activeQueueItemId}` : null
						}
						onSelectedIdChange={(nextId) => {
							if (nextId.startsWith("thread:")) {
								onSelectQueueItem(nextId.slice("thread:".length))
							}
						}}
					>
						{TUTOR_SUBJECT_SCOPES.map((subjectScope) => {
							const subjectLabel = formatTutorSubjectLabel(
								subjectScope,
								workspaceCopy,
								locale
							)
							const subjectThreads = threadsBySubject.get(subjectScope) ?? []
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
												onClick={() => onAddBlankQuestionToQueue(subjectScope)}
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
												onClick={() => onAddBlankQuestionToQueue(subjectScope)}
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
												return (
													<ByokTutorSidebarThreadItem
														key={qItem.queueItemId}
														qItem={qItem}
														idx={idx}
														isActive={isActive}
														isQRunning={qRunState.phase !== "idle"}
														threadConcept={resolveConceptPack(qItem)}
														byokMessages={byokMessages}
														workspaceCopy={workspaceCopy}
														onRequestDelete={onRequestDeleteThread}
													/>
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
						onClick={onOpenProviderSettings}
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
}

function ByokTutorLessonPickerPopover({
	locale,
	lessonPickerOpen,
	availableConceptPacks,
	activeThreadConceptPack,
	workspaceCopy,
	onOpenChange,
	onLinkLesson
}: {
	readonly locale: "vi" | "en"
	readonly lessonPickerOpen: boolean
	readonly availableConceptPacks: ReadonlyArray<ConceptPack> | undefined
	readonly activeThreadConceptPack: ConceptPack | undefined
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onOpenChange: (nextOpen: boolean) => void
	readonly onLinkLesson: (nextPack: ConceptPack | null) => void
}) {
	if (availableConceptPacks === undefined || availableConceptPacks.length === 0) {
		return null
	}
	return (
		<div
			data-slot="tutor-thread-lesson-control"
			className="flex items-center gap-1"
		>
			<Popover.Root open={lessonPickerOpen} onOpenChange={onOpenChange}>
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
									onClick={() => onLinkLesson(null)}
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
										activeThreadConceptPack?.conceptId === pack.conceptId
									return (
										<button
											key={pack.conceptId}
											type="button"
											onClick={() => onLinkLesson(pack)}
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
												{formatSubjectLabel(pack.subject, locale)}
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
					onClick={() => onLinkLesson(null)}
					className="size-6"
				>
					<X className="size-3" aria-hidden="true" />
				</Button>
			)}
		</div>
	)
}

function ByokTutorThreadHeader({
	locale,
	isDesktopViewport,
	navTutorLabel,
	tutorOpenSidebarAria,
	activeSubjectLabel,
	activeQueueItemId,
	activeItem,
	availableConceptPacks,
	activeThreadConceptPack,
	lessonPickerOpen,
	byokMessages,
	workspaceCopy,
	sidebarContent,
	onLessonPickerOpenChange,
	onLinkLesson
}: {
	readonly locale: "vi" | "en"
	readonly isDesktopViewport: boolean
	readonly navTutorLabel: string
	readonly tutorOpenSidebarAria: string
	readonly activeSubjectLabel: string
	readonly activeQueueItemId: string | null
	readonly activeItem: TutorQueueQuestionItem
	readonly availableConceptPacks: ReadonlyArray<ConceptPack> | undefined
	readonly activeThreadConceptPack: ConceptPack | undefined
	readonly lessonPickerOpen: boolean
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly sidebarContent: ReactNode
	readonly onLessonPickerOpenChange: (nextOpen: boolean) => void
	readonly onLinkLesson: (nextPack: ConceptPack | null) => void
}) {
	const headerTitle =
		activeQueueItemId === null && activeItem.examQuestion === undefined
			? workspaceCopy.newChatAction
			: activeItem.label

	return (
		<div
			data-slot="tutor-center-thread-header"
			className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-background px-3 py-1.5 sm:px-5"
		>
			<div className="flex min-w-0 flex-wrap items-center gap-2">
				{!isDesktopViewport && (
					<UiDrawer.Root side="left">
						<UiDrawer.Trigger
							data-slot="tutor-mobile-sidebar-trigger"
							aria-label={tutorOpenSidebarAria}
							className="inline-flex size-8 shrink-0 items-center justify-center rounded border-2 border-border bg-secondary text-secondary-foreground transition-colors hover:border-primary-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							<PanelLeftOpen className="size-4" aria-hidden="true" />
						</UiDrawer.Trigger>
						<UiDrawer.Content className="w-[min(20rem,90vw)] bg-background">
							<UiDrawer.Title className="sr-only">
								{navTutorLabel}
							</UiDrawer.Title>
							<UiDrawer.Description className="sr-only">
								{workspaceCopy.subjectTreeHeading}
							</UiDrawer.Description>
							{sidebarContent}
						</UiDrawer.Content>
					</UiDrawer.Root>
				)}
				<Badge variant="secondary" data-slot="tutor-active-subject-badge">
					{activeSubjectLabel}
				</Badge>
				<span className="truncate text-sm font-bold text-foreground">
					{headerTitle}
				</span>
				{activeItem.examQuestion !== undefined && (
					<ByokGroundedQuestionBadge
						promptMarkdown={activeItem.examQuestion.promptMarkdown}
						prefix={byokMessages.groundedBadgePrefix}
						maxLength={36}
						maxWidthClass="max-w-[16rem]"
					/>
				)}
				<ByokTutorLessonPickerPopover
					locale={locale}
					lessonPickerOpen={lessonPickerOpen}
					availableConceptPacks={availableConceptPacks}
					activeThreadConceptPack={activeThreadConceptPack}
					workspaceCopy={workspaceCopy}
					onOpenChange={onLessonPickerOpenChange}
					onLinkLesson={onLinkLesson}
				/>
			</div>
			<span className="text-[11px] font-medium text-muted-foreground">
				{byokMessages.badge}
			</span>
		</div>
	)
}

function ByokTutorPageLayout({
	isDesktopViewport,
	asideAria,
	sidebarContent,
	threadHeaderNode,
	displayedErrorMessage,
	providerSetupPromptNode,
	followUpChatCardNode,
	providerSettingsDialogNode,
	pendingDeleteQueueItemId,
	workspaceCopy,
	onDismissDeleteDialog,
	onConfirmDeleteThread
}: {
	readonly isDesktopViewport: boolean
	readonly asideAria: string
	readonly sidebarContent: ReactNode
	readonly threadHeaderNode: ReactNode
	readonly displayedErrorMessage: string | null
	readonly providerSetupPromptNode: ReactNode
	readonly followUpChatCardNode: ReactNode
	readonly providerSettingsDialogNode: ReactNode
	readonly pendingDeleteQueueItemId: string | null
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onDismissDeleteDialog: () => void
	readonly onConfirmDeleteThread: (targetId: string) => void
}) {
	return (
		<aside
			aria-label={asideAria}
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
							{sidebarContent}
						</ResizablePanel>

						<ResizableHandle withHandle />
					</>
				)}

				<ResizablePanel minSize="50%" className="h-full">
					<div
						data-slot="tutor-center-chat-canvas"
						className="flex h-full min-w-0 flex-col overflow-hidden bg-background"
					>
						{threadHeaderNode}
						<ByokBannerErrorAlert
							message={displayedErrorMessage}
							dataSlot="byok-page-error-banner"
							wrapperClassName="shrink-0 border-b-2 border-destructive/40 bg-destructive/10 px-4 py-2 sm:px-5"
							innerClassName="mx-auto flex w-full max-w-3xl items-center gap-2 text-xs font-medium text-destructive"
						/>
						{providerSetupPromptNode}
						{followUpChatCardNode}
					</div>
				</ResizablePanel>
			</ResizablePanelGroup>

			{providerSettingsDialogNode}
			<ConfirmAlertDialog
				open={pendingDeleteQueueItemId !== null}
				onOpenChange={(nextOpen) => {
					if (!nextOpen) {
						onDismissDeleteDialog()
					}
				}}
				title={workspaceCopy.deleteConfirmTitle}
				description={workspaceCopy.deleteConfirmDescription}
				cancelLabel={workspaceCopy.deleteCancelAction}
				confirmLabel={workspaceCopy.deleteConfirmAction}
				confirmVariant="destructive"
				agentConfirm="Permanently deletes the selected AI Tutor conversation from browser storage"
				onConfirm={() => {
					const targetId = pendingDeleteQueueItemId
					onDismissDeleteDialog()
					if (targetId !== null) {
						onConfirmDeleteThread(targetId)
					}
				}}
			/>
		</aside>
	)
}

function ByokTutorDrawerLayout({
	activeItem,
	activeProviderDotStatus,
	displayedErrorMessage,
	providerSetupPromptNode,
	followUpChatCardNode,
	providerSettingsDialogNode,
	byokMessages,
	workspaceCopy,
	onOpenProviderSettings,
	onOpenFullPageTutor,
	onCloseDrawer,
	onFlushPersistStore
}: {
	readonly activeItem: TutorQueueQuestionItem
	readonly activeProviderDotStatus: "online" | "offline" | "away" | "busy"
	readonly displayedErrorMessage: string | null
	readonly providerSetupPromptNode: ReactNode
	readonly followUpChatCardNode: ReactNode
	readonly providerSettingsDialogNode: ReactNode
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onOpenProviderSettings: () => void
	readonly onOpenFullPageTutor?: (() => void) | undefined
	readonly onCloseDrawer?: (() => void) | undefined
	readonly onFlushPersistStore: () => void
}) {
	return (
		<aside
			aria-label={byokMessages.asideAria}
			data-slot="byok-tutor-drawer"
			className="flex h-full min-h-0 flex-col overflow-hidden bg-background"
		>
			<header className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-b-2 border-border bg-background px-4 py-2">
				<div className="flex min-w-0 items-center gap-2">
					<h2 className="truncate font-sans text-sm font-bold text-foreground">
						{byokMessages.title}
					</h2>
					{activeItem.examQuestion !== undefined && (
						<ByokGroundedQuestionBadge
							promptMarkdown={activeItem.examQuestion.promptMarkdown}
							prefix={byokMessages.groundedBadgePrefix}
							maxLength={30}
							maxWidthClass="max-w-[13rem] shrink-0"
						/>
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
						onClick={onOpenProviderSettings}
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
								onFlushPersistStore()
								onOpenFullPageTutor()
							}}
						>
							{byokMessages.openStudioButton}
						</Button>
					)}
					{onCloseDrawer !== undefined && (
						<Button
							type="button"
							size="icon"
							variant="ghost"
							data-slot="byok-close-drawer-button"
							aria-label={byokMessages.pickerCancelButton}
							onClick={() => {
								onFlushPersistStore()
								onCloseDrawer()
							}}
							className="size-8"
						>
							<X className="size-4" aria-hidden="true" />
						</Button>
					)}
				</div>
			</header>

			<ByokBannerErrorAlert
				message={displayedErrorMessage}
				dataSlot="byok-drawer-error-banner"
				wrapperClassName="shrink-0 border-b-2 border-destructive/40 bg-destructive/10 px-4 py-2 text-xs font-medium text-destructive"
				innerClassName="flex items-center gap-2"
			/>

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

function buildProviderRecordMaps(input: {
	readonly customModels: Readonly<Record<ByokProviderKind, ReadonlyArray<string>>>
	readonly apiKeys: Readonly<Record<ByokProviderKind, string>>
	readonly initialCustomModels:
		| Partial<Readonly<Record<ByokProviderKind, ReadonlyArray<string>>>>
		| undefined
	readonly mutatedMap: Partial<Record<ByokProviderKind, boolean>>
	readonly connectionProbeByProvider: Partial<
		Readonly<Record<ByokProviderKind, ByokProviderProbeResult>>
	>
}) {
	const readCustom = (targetProvider: ByokProviderKind) =>
		mergeCustomModelsForProvider(
			targetProvider,
			input.customModels[targetProvider],
			input.initialCustomModels,
			input.mutatedMap
		)
	const modelsFor = (targetProvider: ByokProviderKind, includeDisc: boolean) =>
		buildProviderModelEntriesList(
			targetProvider,
			includeDisc,
			readCustom(targetProvider),
			input.connectionProbeByProvider[targetProvider]?.discoveredModels
		)
	const modelsByProvider: Readonly<
		Record<ByokProviderKind, ReadonlyArray<CustomByokModelEntry>>
	> = {
		gemini: modelsFor("gemini", false),
		openai: modelsFor("openai", false),
		anthropic: modelsFor("anthropic", false),
		openrouter: modelsFor("openrouter", false),
		ollama: modelsFor("ollama", false),
		lmstudio: modelsFor("lmstudio", false)
	}
	const composerModelsByProvider: Readonly<
		Record<ByokProviderKind, ReadonlyArray<CustomByokModelEntry>>
	> = {
		gemini: modelsFor("gemini", true),
		openai: modelsFor("openai", true),
		anthropic: modelsFor("anthropic", true),
		openrouter: modelsFor("openrouter", true),
		ollama: modelsFor("ollama", true),
		lmstudio: modelsFor("lmstudio", true)
	}
	const customModelsByProvider: Readonly<
		Record<ByokProviderKind, ReadonlyArray<string>>
	> = {
		gemini: readCustom("gemini"),
		openai: readCustom("openai"),
		anthropic: readCustom("anthropic"),
		openrouter: readCustom("openrouter"),
		ollama: readCustom("ollama"),
		lmstudio: readCustom("lmstudio")
	}
	const apiKeyByProvider: Readonly<Record<ByokProviderKind, string>> = {
		gemini: input.apiKeys.gemini,
		openai: input.apiKeys.openai,
		anthropic: input.apiKeys.anthropic,
		openrouter: input.apiKeys.openrouter,
		ollama: input.apiKeys.ollama,
		lmstudio: input.apiKeys.lmstudio
	}
	const hasKeyByProvider: Readonly<Record<ByokProviderKind, boolean>> = {
		gemini: input.apiKeys.gemini.trim().length > 0,
		openai: input.apiKeys.openai.trim().length > 0,
		anthropic: input.apiKeys.anthropic.trim().length > 0,
		openrouter: input.apiKeys.openrouter.trim().length > 0,
		ollama: input.apiKeys.ollama.trim().length > 0,
		lmstudio: input.apiKeys.lmstudio.trim().length > 0
	}
	return {
		modelsByProvider,
		composerModelsByProvider,
		customModelsByProvider,
		apiKeyByProvider,
		hasKeyByProvider
	}
}

const BYOK_API_KEY_LABELS_BY_PROVIDER = (
	byokMessages: I18nMessages["byok"]
): Record<ByokProviderKind, string> => ({
	gemini: byokMessages.apiKeyLabel,
	openai: byokMessages.apiKeyLabelOpenai,
	anthropic: byokMessages.apiKeyLabelAnthropic,
	openrouter: byokMessages.apiKeyLabelOpenrouter,
	ollama: byokMessages.apiKeyLabelOllama,
	lmstudio: byokMessages.apiKeyLabelLmstudio
})

interface ByokDrawerControllerContext {
	readonly mode: "drawer" | "page"
	readonly conceptPack: ConceptPack | undefined
	readonly availableConceptPacks: ReadonlyArray<ConceptPack> | undefined
	readonly coachingStyle: TutorCoachingStyle | undefined
	readonly locale: "vi" | "en"
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly examParseMessages: I18nMessages["examParse"]
	readonly atomRegistry: ReturnType<typeof useAhademyAtomRegistry>
	readonly configState: typeof DEFAULT_PROVIDER_CONFIG_SNAPSHOT
	readonly sendConfig: ByokSendConfigFn
	readonly activeStudioTool: StudyStudioTabSchema | undefined
	readonly onSelectConceptId: ((conceptId: string) => void) | undefined
	readonly onFocusStudioTool:
		| ((tool: "whiteboard" | "mindmap") => void)
		| undefined
	readonly providerState: ReturnType<typeof useByokProviderSetupState>
	readonly queueState: ReturnType<typeof useByokQueueAndImportState>
	readonly lifecycle: ReturnType<typeof useByokDrawerLifecycleAndHydration>
	readonly activeItem: TutorQueueQuestionItem
}

function setByokBannerError(
	ctx: ByokDrawerControllerContext,
	nextError: string | null,
	errorProvider: ByokProviderKind | null = null
): void {
	ctx.lifecycle.setUiSessionState((prev) => ({
		...prev,
		bannerErrorMessage: nextError,
		bannerErrorProvider: nextError === null ? null : errorProvider
	}))
}

function clearByokProviderProbe(
	ctx: ByokDrawerControllerContext,
	targetProvider: ByokProviderKind
): void {
	ctx.lifecycle.setUiSessionState((prev) => {
		const { [targetProvider]: _removed, ...restProbes } =
			prev.connectionProbeByProvider
		return { ...prev, connectionProbeByProvider: restProbes }
	})
}

function updateByokActiveItem(
	ctx: ByokDrawerControllerContext,
	updater: (current: TutorQueueQuestionItem) => TutorQueueQuestionItem
): void {
	if (ctx.queueState.activeQueueItemId === null) {
		ctx.lifecycle.setUiSessionState((prev) => ({
			...prev,
			draftThread: updater(prev.draftThread)
		}))
		return
	}
	ctx.queueState.updateQueueItemById(ctx.queueState.activeQueueItemId, updater)
}

function setByokThreadDrawingOnCanvas(
	ctx: ByokDrawerControllerContext,
	threadQueueId: string,
	drawing: boolean
): void {
	ctx.lifecycle.setUiSessionState((prev) => {
		if (prev.drawingCanvasThreadIds.has(threadQueueId) === drawing) {
			return prev
		}
		const next = new Set(prev.drawingCanvasThreadIds)
		if (drawing) {
			next.add(threadQueueId)
		} else {
			next.delete(threadQueueId)
		}
		return { ...prev, drawingCanvasThreadIds: next }
	})
}

function promoteActiveThreadToQueueAction(
	ctx: ByokDrawerControllerContext,
	options?: {
		readonly labelFromText?: string | undefined
		readonly studentQuestionOverride?: string | undefined
		readonly initialMessages?: ReadonlyArray<TutorFollowUpTurn> | undefined
		readonly clearDraftOnPromote?: boolean | undefined
	}
): TutorQueueQuestionItem {
	const { activeQueueItemId, questionQueue, setQuestionQueue, setActiveQueueItemId } =
		ctx.queueState
	if (activeQueueItemId !== null) {
		const existing = questionQueue.find(
			(item) => item.queueItemId === activeQueueItemId
		)
		if (existing !== undefined) {
			return existing
		}
	}
	const draft = ctx.lifecycle.uiSessionState.draftThread
	const hasIdCollision = questionQueue.some(
		(item) => item.queueItemId === draft.queueItemId
	)
	const promotedId = hasIdCollision
		? `q-item-${Date.now()}-${++ctx.lifecycle.draftSeqRef.current}`
		: draft.queueItemId
	const fallbackLabel = ctx.byokMessages.defaultQuestionLabelFormat(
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

function applyNewStickySelectionAction(
	ctx: ByokDrawerControllerContext,
	nextProvider: ByokProviderKind,
	resolvedModel: string
): void {
	const selection = createByokModelSelection(nextProvider, resolvedModel)
	const nextStickyMap: Partial<
		Readonly<Record<ByokProviderKind, ByokModelSelection>>
	> = {
		...ctx.providerState.stickyModelSelectionByProvider,
		[nextProvider]: selection
	}
	ctx.providerState.setStickyModelSelectionByProvider(nextStickyMap)
	const activeId = ctx.queueState.activeQueueItemId
	ctx.queueState.setQuestionQueue((prev) =>
		prev.map((item) =>
			activeId !== null && item.queueItemId === activeId
				? setTutorThreadModelSelection(item, selection, { explicit: true })
				: applyStickyModelSelectionToTutorThread(
						item,
						nextStickyMap,
						nextProvider
					)
		)
	)
	ctx.lifecycle.setUiSessionState((prev) => ({
		...prev,
		draftThread:
			activeId === null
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

function selectByokProviderAction(
	ctx: ByokDrawerControllerContext,
	nextProvider: ByokProviderKind,
	explicitModel?: string
): void {
	ctx.providerState.setProvider(nextProvider)
	const threadPreferredModel =
		explicitModel ??
		(ctx.activeItem.modelSelectionExplicit === true
			? (ctx.activeItem.modelSelectionByProvider?.[nextProvider]?.model ??
				ctx.providerState.stickyModelSelectionByProvider[nextProvider]?.model)
			: ctx.providerState.stickyModelSelectionByProvider[nextProvider]?.model)
	const resolvedModel = resolveSelectableByokModel(
		nextProvider,
		threadPreferredModel,
		ctx.providerState.readCustomModelsFor(nextProvider),
		ctx.lifecycle.uiSessionState.connectionProbeByProvider[nextProvider]
			?.discoveredModels
	)
	ctx.providerState.setSelectedModel(resolvedModel)
	applyNewStickySelectionAction(ctx, nextProvider, resolvedModel)
	ctx.lifecycle.setUiSessionState((prev) => {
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

function selectByokModelAction(
	ctx: ByokDrawerControllerContext,
	nextModel: string,
	customOverride?: ReadonlyArray<string>
): void {
	const { provider } = ctx.providerState
	const resolved = resolveSelectableByokModel(
		provider,
		nextModel,
		customOverride ?? ctx.providerState.effectiveCustomModels,
		ctx.lifecycle.uiSessionState.connectionProbeByProvider[provider]
			?.discoveredModels
	)
	ctx.providerState.setSelectedModel(resolved)
	applyNewStickySelectionAction(ctx, provider, resolved)
	ctx.lifecycle.setUiSessionState((prev) => {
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

function toggleRememberKeyOnDeviceAction(
	ctx: ByokDrawerControllerContext,
	nextRemember: boolean
): void {
	ctx.sendConfig(
		ProviderConfigEvents.SetRememberKeyOnDevice({ remember: nextRemember })
	)
	for (const provId of ALL_PROVIDERS) {
		const provKey = ctx.configState.apiKeys[provId]
		if (doesByokProviderRequireApiKey(provId) && provKey.trim().length > 0) {
			ctx.sendConfig(
				ProviderConfigEvents.SetApiKey({
					provider: provId,
					key: provKey,
					remember: nextRemember
				})
			)
		}
	}
}

function localBaseUrlChangeAction(
	ctx: ByokDrawerControllerContext,
	nextBaseUrl: string,
	targetProvider: ByokProviderKind = ctx.providerState.provider
): void {
	ctx.providerState.setLocalBaseUrlDraftByProvider((prev) => ({
		...prev,
		[targetProvider]: nextBaseUrl
	}))
	clearByokProviderProbe(ctx, targetProvider)
	if (nextBaseUrl.trim().length === 0) {
		ctx.sendConfig(
			ProviderConfigEvents.SetBaseUrl({ provider: targetProvider, url: "" })
		)
		setByokBannerError(ctx, null)
		return
	}
	const endpointValidation = validateByokProviderBaseUrl(
		targetProvider,
		nextBaseUrl
	)
	if (!endpointValidation.ok) {
		setByokBannerError(ctx, ctx.byokMessages.errorEndpointBlocked, targetProvider)
		return
	}
	ctx.sendConfig(
		ProviderConfigEvents.SetBaseUrl({
			provider: targetProvider,
			url: endpointValidation.baseUrl
		})
	)
	setByokBannerError(ctx, null)
}

async function probeByokConnectionAction(
	ctx: ByokDrawerControllerContext,
	targetProvider: ByokProviderKind = ctx.providerState.provider
): Promise<void> {
	const { providerState, lifecycle, configState } = ctx
	const probeModel =
		targetProvider === providerState.provider
			? providerState.selectedModel
			: resolveSelectableByokModel(
					targetProvider,
					providerState.stickyModelSelectionByProvider[targetProvider]?.model,
					providerState.readCustomModelsFor(targetProvider),
					lifecycle.uiSessionState.connectionProbeByProvider[targetProvider]
						?.discoveredModels
				)
	const probeBaseUrl = isByokLocalProvider(targetProvider)
		? providerState.localBaseUrlByProvider[targetProvider]
		: undefined
	lifecycle.probeGenerationSeqRef.current += 1
	const currentProbeGeneration = lifecycle.probeGenerationSeqRef.current
	lifecycle.probeAbortRef.current?.abort()
	const probeController = new AbortController()
	lifecycle.probeAbortRef.current = probeController
	lifecycle.setUiSessionState((prev) => ({
		...prev,
		probingProvider: targetProvider,
		bannerErrorMessage: null,
		bannerErrorProvider: null
	}))
	const probeInput: ByokServiceProbeInput = {
		provider: targetProvider,
		apiKey: configState.apiKeys[targetProvider],
		model: probeModel,
		...(probeBaseUrl !== undefined ? { baseUrl: probeBaseUrl } : {})
	}
	const probeExit = await Effect.runPromiseExit(
		Effect.tryPromise({
			try: () =>
				providerState.runByokProviderEffect(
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
		lifecycle.probeGenerationSeqRef.current !== currentProbeGeneration ||
		probeExit._tag === "Failure"
	) {
		if (lifecycle.probeGenerationSeqRef.current === currentProbeGeneration) {
			lifecycle.setUiSessionState((prev) => ({ ...prev, probingProvider: null }))
		}
		return
	}
	lifecycle.setUiSessionState((prev) => ({
		...prev,
		probingProvider: null,
		hasCheckedAnyProvider: true,
		connectionProbeByProvider: {
			...prev.connectionProbeByProvider,
			[targetProvider]: probeExit.value
		},
		bannerErrorMessage: null,
		bannerErrorProvider: null
	}))
}

async function refreshAllByokProvidersAction(
	ctx: ByokDrawerControllerContext
): Promise<void> {
	const { providerState, lifecycle, configState } = ctx
	lifecycle.probeGenerationSeqRef.current += 1
	const currentGeneration = lifecycle.probeGenerationSeqRef.current
	lifecycle.probeAbortRef.current?.abort()
	const refreshController = new AbortController()
	lifecycle.probeAbortRef.current = refreshController
	const providersToCheck = ALL_PROVIDERS.filter(
		(provId) =>
			providerState.enabledProviders[provId] &&
			(!doesByokProviderRequireApiKey(provId) ||
				configState.apiKeys[provId].trim().length > 0)
	)
	lifecycle.setUiSessionState((prev) => ({
		...prev,
		isRefreshingAllProviders: true,
		probingProvider: null,
		bannerErrorMessage: null,
		bannerErrorProvider: null
	}))
	const probeInputs: ReadonlyArray<ByokServiceProbeInput> = providersToCheck.map(
		(provId) => {
			const probeModel =
				provId === providerState.provider
					? providerState.selectedModel
					: resolveSelectableByokModel(
							provId,
							providerState.stickyModelSelectionByProvider[provId]?.model,
							providerState.readCustomModelsFor(provId),
							lifecycle.uiSessionState.connectionProbeByProvider[provId]
								?.discoveredModels
						)
			const probeBaseUrl = isByokLocalProvider(provId)
				? providerState.localBaseUrlByProvider[provId]
				: undefined
			return {
				provider: provId,
				apiKey: configState.apiKeys[provId],
				model: probeModel,
				...(probeBaseUrl !== undefined ? { baseUrl: probeBaseUrl } : {})
			}
		}
	)
	const refreshExit = await Effect.runPromiseExit(
		Effect.tryPromise({
			try: () =>
				providerState.runByokProviderEffect(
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
		lifecycle.probeGenerationSeqRef.current !== currentGeneration ||
		refreshExit._tag === "Failure"
	) {
		if (lifecycle.probeGenerationSeqRef.current === currentGeneration) {
			lifecycle.setUiSessionState((prev) => ({
				...prev,
				isRefreshingAllProviders: false
			}))
		}
		return
	}
	lifecycle.setUiSessionState((prev) => {
		const nextProbes: Partial<Record<ByokProviderKind, ByokProviderProbeResult>> =
			{ ...prev.connectionProbeByProvider }
		for (const [provId, result] of refreshExit.value) {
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

function selectDiscoveredByokModelAction(
	ctx: ByokDrawerControllerContext,
	slug: string,
	targetProvider: ByokProviderKind = ctx.providerState.provider
): void {
	const { providerState, lifecycle, sendConfig } = ctx
	const targetCatalog = BYOK_PROVIDER_CATALOG[targetProvider]
	const currentCustom = providerState.readCustomModelsFor(targetProvider)
	const isBuiltIn = targetCatalog.builtInModels.some(
		(entry) => entry.slug === slug
	)
	let resolvedCustom = currentCustom
	let resolvedSlug = slug
	if (!isBuiltIn && !currentCustom.includes(slug)) {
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
			providerState.customModelsMutatedRef.current[targetProvider] = true
			sendConfig(
				ProviderConfigEvents.SetCustomModels({
					provider: targetProvider,
					models: [...resolvedCustom]
				})
			)
		}
	}
	if (!providerState.enabledProviders[targetProvider]) {
		sendConfig(
			ProviderConfigEvents.SetEnabledProviders({
				enabled: { ...providerState.enabledProviders, [targetProvider]: true }
			})
		)
	}
	const finalSlug = resolveSelectableByokModel(
		targetProvider,
		resolvedSlug,
		resolvedCustom,
		lifecycle.uiSessionState.connectionProbeByProvider[targetProvider]
			?.discoveredModels
	)
	if (targetProvider !== providerState.provider) {
		providerState.setProvider(targetProvider)
		providerState.setSelectedModel(finalSlug)
		applyNewStickySelectionAction(ctx, targetProvider, finalSlug)
	} else {
		selectByokModelAction(ctx, resolvedSlug, resolvedCustom)
	}
	lifecycle.setUiSessionState((prev) => {
		const existingProbe = prev.connectionProbeByProvider[targetProvider]
		if (existingProbe === undefined) {
			return prev
		}
		const nextProbe = reconcileProbeAfterModelSelection(existingProbe, finalSlug)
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

function addCustomByokModelAction(
	ctx: ByokDrawerControllerContext,
	targetProvider: ByokProviderKind = ctx.providerState.provider
): void {
	const currentCustom = ctx.providerState.readCustomModelsFor(targetProvider)
	const validation = validateCustomByokModelSlug(
		targetProvider,
		ctx.providerState.customModelDraft,
		currentCustom
	)
	if (!validation.ok) {
		const errorText =
			validation.reason === "empty"
				? ctx.byokMessages.customModelEmptyError
				: validation.reason === "too_long"
					? ctx.byokMessages.customModelTooLongError
					: validation.reason === "builtin"
						? ctx.byokMessages.customModelBuiltinError
						: ctx.byokMessages.customModelDuplicateError
		setByokBannerError(ctx, errorText, targetProvider)
		return
	}
	const updated = readCustomByokModelEntries(
		[...currentCustom, validation.slug],
		targetProvider
	).map((e) => e.slug)
	ctx.providerState.customModelsMutatedRef.current[targetProvider] = true
	ctx.sendConfig(
		ProviderConfigEvents.SetCustomModels({
			provider: targetProvider,
			models: [...updated]
		})
	)
	if (targetProvider === ctx.providerState.provider) {
		selectByokModelAction(ctx, validation.slug, updated)
	}
	ctx.providerState.setCustomModelDraft("")
	setByokBannerError(ctx, null)
}

function removeCustomByokModelAction(
	ctx: ByokDrawerControllerContext,
	slugToRemove: string,
	targetProvider: ByokProviderKind = ctx.providerState.provider
): void {
	const updated = ctx.providerState
		.readCustomModelsFor(targetProvider)
		.filter((slug) => slug !== slugToRemove)
	ctx.providerState.customModelsMutatedRef.current[targetProvider] = true
	ctx.sendConfig(
		ProviderConfigEvents.SetCustomModels({
			provider: targetProvider,
			models: [...updated]
		})
	)
	if (
		targetProvider === ctx.providerState.provider &&
		ctx.providerState.selectedModel === slugToRemove
	) {
		selectByokModelAction(
			ctx,
			resolveSelectableByokModel(targetProvider, undefined, updated),
			updated
		)
	}
}

function buildQueueItemFromCandidate(
	ctx: ByokDrawerControllerContext,
	candidate: ImportedExerciseCandidate,
	indexOffset: number
): TutorQueueQuestionItem {
	return createDefaultTutorQueueItem({
		queueItemId: `q-import-${candidate.candidateId}-${Date.now()}-${indexOffset}`,
		subject: ctx.activeItem.subject,
		...(ctx.activeItem.conceptId !== undefined
			? { conceptId: ctx.activeItem.conceptId }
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
		stickyModelSelectionByProvider:
			ctx.providerState.stickyModelSelectionByProvider,
		stickyActiveProvider: ctx.providerState.provider
	})
}

function uploadByokExerciseFileAction(
	ctx: ByokDrawerControllerContext,
	file: File
): void {
	ctx.lifecycle.fileUploadAbortRef.current?.abort()
	const controller = new AbortController()
	ctx.lifecycle.fileUploadAbortRef.current = controller
	setByokBannerError(ctx, null)
	ctx.queueState.setImportSourceStatus(null)
	runAbortableImportEffect(
		buildUploadExerciseFileEffect(file, ctx.conceptPack, ctx.byokMessages),
		controller.signal,
		{
			onSuccess: (imported) => {
				if (imported.candidates.length === 1 && imported.candidates[0]) {
					ctx.queueState.appendOrReplaceQueueItems([
						buildQueueItemFromCandidate(ctx, imported.candidates[0], 0)
					])
					ctx.queueState.setImportCandidates([])
					if (imported.singleStatusMessage !== undefined) {
						ctx.queueState.setImportSourceStatus(imported.singleStatusMessage)
					}
					return
				}
				ctx.queueState.setImportCandidates(imported.candidates)
				ctx.queueState.setSelectedCandidateIds(
					imported.candidates.map((c) => c.candidateId)
				)
				if (imported.multiStatusMessage !== undefined) {
					ctx.queueState.setImportSourceStatus(imported.multiStatusMessage)
				}
			},
			onFailure: (error) => {
				setByokBannerError(
					ctx,
					error._tag === "ExamParseError"
						? ctx.examParseMessages.formatError(error)
						: ctx.examParseMessages.readFailed
				)
			},
			onDefect: () => {
				setByokBannerError(ctx, ctx.examParseMessages.readFailed)
			}
		}
	)
}

function uploadByokImageAttachmentAction(
	ctx: ByokDrawerControllerContext,
	file: File
): void {
	const startedWithActiveId = ctx.queueState.activeQueueItemId !== null
	const targetSnapshot = ctx.activeItem
	const targetQueueItemId = targetSnapshot.queueItemId
	const candidateMime = (file.type || "image/png").trim().toLowerCase()
	const preflightError = validateImageFilePreflight(
		file,
		targetSnapshot.attachments.length,
		ctx.byokMessages
	)
	if (preflightError !== null) {
		setByokBannerError(ctx, preflightError)
		return
	}
	setByokBannerError(ctx, null)
	ctx.lifecycle.attachmentReadAbortRef.current?.abort()
	const readController = new AbortController()
	ctx.lifecycle.attachmentReadAbortRef.current = readController
	runAbortableImportEffect(readFileDataUrlEffect(file), readController.signal, {
		onSuccess: (dataUrl) => {
			if (dataUrl.length === 0) {
				return
			}
			const existingInQueue = ctx.lifecycle.questionQueueRef.current.find(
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
				setByokBannerError(
					ctx,
					validation.reason === "too_many_attachments"
						? ctx.byokMessages.attachmentTooManyErrorFormat(
								MAX_BYOK_ATTACHMENTS_PER_QUESTION
							)
						: validation.reason === "file_too_large"
							? ctx.byokMessages.attachmentTooLargeError
							: ctx.byokMessages.attachmentUnsupportedMimeError
				)
				return
			}
			ctx.lifecycle.attachmentSeqRef.current += 1
			const attachment: ByokQuestionAttachment = {
				attachmentId: `att-${Date.now()}-${ctx.lifecycle.attachmentSeqRef.current}`,
				fileName: file.name,
				mimeType: validation.mimeType,
				dataUrl
			}
			const existsInCurrent = ctx.lifecycle.questionQueueRef.current.some(
				(item) => item.queueItemId === targetQueueItemId
			)
			const shouldPromoteDraft =
				!existsInCurrent &&
				!startedWithActiveId &&
				ctx.lifecycle.activeQueueItemIdRef.current === null
			if (!existsInCurrent && !shouldPromoteDraft) {
				return
			}
			ctx.queueState.setQuestionQueue((prev) => {
				if (prev.some((item) => item.queueItemId === targetQueueItemId)) {
					return prev.map((item) =>
						item.queueItemId === targetQueueItemId
							? { ...item, attachments: [...item.attachments, attachment] }
							: item
					)
				}
				return [
					...prev,
					{
						...baseItem,
						label:
							baseItem.examQuestion !== undefined
								? baseItem.label
								: deriveThreadTitleFromPrompt(
										baseItem.studentQuestion ||
											baseItem.followUpDraft ||
											file.name,
										ctx.byokMessages.defaultQuestionLabelFormat(prev.length + 1)
									),
						attachments: [...baseItem.attachments, attachment]
					}
				]
			})
			if (shouldPromoteDraft) {
				ctx.queueState.setActiveQueueItemId(targetQueueItemId)
			}
		},
		onFailure: () => {
			setByokBannerError(ctx, ctx.examParseMessages.readFailed)
		},
		onDefect: () => {
			setByokBannerError(ctx, ctx.examParseMessages.readFailed)
		}
	})
}

function selectQueueItemAction(
	ctx: ByokDrawerControllerContext,
	nextQueueItemId: string
): void {
	ctx.queueState.setActiveQueueItemId(nextQueueItemId)
	const target = ctx.queueState.questionQueue.find(
		(item) => item.queueItemId === nextQueueItemId
	)
	if (!target) {
		return
	}
	ctx.lifecycle.setUiSessionState((prev) => ({
		...prev,
		bannerErrorMessage: null,
		bannerErrorProvider: null,
		expandedSubjectIds: prev.expandedSubjectIds.includes(target.subject)
			? prev.expandedSubjectIds
			: [...prev.expandedSubjectIds, target.subject]
	}))
	const targetProvider =
		target.modelSelectionExplicit === true
			? (target.activeProvider ?? ctx.providerState.provider)
			: ctx.providerState.provider
	if (targetProvider !== ctx.providerState.provider) {
		ctx.providerState.setProvider(targetProvider)
	}
	const preferredModel =
		target.modelSelectionExplicit === true
			? (target.modelSelectionByProvider?.[targetProvider]?.model ??
				ctx.providerState.stickyModelSelectionByProvider[targetProvider]?.model)
			: ctx.providerState.stickyModelSelectionByProvider[targetProvider]?.model
	ctx.providerState.setSelectedModel(
		resolveSelectableByokModel(
			targetProvider,
			preferredModel,
			ctx.providerState.readCustomModelsFor(targetProvider),
			ctx.lifecycle.uiSessionState.connectionProbeByProvider[targetProvider]
				?.discoveredModels
		)
	)
}

function deleteQueueItemAction(
	ctx: ByokDrawerControllerContext,
	targetQueueItemId: string
): void {
	const inFlight = ctx.lifecycle.inFlightControllersRef.current.get(
		targetQueueItemId
	)
	if (inFlight !== undefined) {
		inFlight.controller.abort()
		ctx.lifecycle.inFlightControllersRef.current.delete(targetQueueItemId)
	}
	ctx.queueState.setThreadRunsByItemId((prev) => {
		if (!(targetQueueItemId in prev)) {
			return prev
		}
		const { [targetQueueItemId]: _removed, ...rest } = prev
		return rest
	})
	const targetIndex = ctx.queueState.questionQueue.findIndex(
		(item) => item.queueItemId === targetQueueItemId
	)
	if (targetIndex < 0) {
		return
	}
	const nextQueue = ctx.queueState.questionQueue.filter(
		(item) => item.queueItemId !== targetQueueItemId
	)
	ctx.queueState.setQuestionQueue(nextQueue)
	setByokThreadDrawingOnCanvas(ctx, targetQueueItemId, false)
	if (ctx.queueState.activeQueueItemId !== targetQueueItemId) {
		return
	}
	const fallback = nextQueue[targetIndex] ?? nextQueue[targetIndex - 1] ?? null
	if (fallback !== null) {
		ctx.queueState.setActiveQueueItemId(fallback.queueItemId)
		ctx.lifecycle.setUiSessionState((prev) =>
			prev.expandedSubjectIds.includes(fallback.subject)
				? prev
				: {
						...prev,
						expandedSubjectIds: [...prev.expandedSubjectIds, fallback.subject]
					}
		)
		const nextProv =
			fallback.modelSelectionExplicit === true
				? (fallback.activeProvider ?? ctx.providerState.provider)
				: ctx.providerState.provider
		if (nextProv !== ctx.providerState.provider) {
			ctx.providerState.setProvider(nextProv)
		}
		const nextPrefModel =
			fallback.modelSelectionExplicit === true
				? (fallback.modelSelectionByProvider?.[nextProv]?.model ??
					ctx.providerState.stickyModelSelectionByProvider[nextProv]?.model)
				: ctx.providerState.stickyModelSelectionByProvider[nextProv]?.model
		ctx.providerState.setSelectedModel(
			resolveSelectableByokModel(
				nextProv,
				nextPrefModel,
				ctx.providerState.readCustomModelsFor(nextProv)
			)
		)
		return
	}
	ctx.lifecycle.draftSeqRef.current += 1
	const nextDraft = createDefaultTutorQueueItem({
		queueItemId: `q-item-${Date.now()}-${ctx.lifecycle.draftSeqRef.current}`,
		label: ctx.workspaceCopy.newChatAction,
		sectionLabel: ctx.byokMessages.customSectionLabel,
		stickyModelSelectionByProvider:
			ctx.providerState.stickyModelSelectionByProvider,
		stickyActiveProvider: ctx.providerState.provider
	})
	ctx.lifecycle.setUiSessionState((prev) => ({ ...prev, draftThread: nextDraft }))
	ctx.queueState.setActiveQueueItemId(null)
}

function rollbackEmptyStreamingTurn(
	ctx: ByokDrawerControllerContext,
	targetQueueItemId: string,
	options?: { readonly restoreDraft?: boolean | undefined }
): void {
	const activeRun =
		ctx.queueState.threadRunsByItemId[targetQueueItemId] ??
		IDLE_THREAD_RUN_STATE
	if (activeRun.streamingTurnId === null) {
		return
	}
	const targetStreamingId = activeRun.streamingTurnId
	const restoreDraft = options?.restoreDraft ?? true
	ctx.queueState.updateQueueItemById(targetQueueItemId, (curr) => {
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
			restoreDraft &&
			shouldRollbackPair &&
			curr.followUpDraft.trim().length === 0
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

function stopByokTurnAction(
	ctx: ByokDrawerControllerContext,
	targetQueueItemId: string
): void {
	const activeFlight = ctx.lifecycle.inFlightControllersRef.current.get(
		targetQueueItemId
	)
	ctx.lifecycle.inFlightControllersRef.current.delete(targetQueueItemId)
	activeFlight?.controller.abort()
	ctx.lifecycle.runGenerationSeqRef.current += 1
	const stoppedGeneration = ctx.lifecycle.runGenerationSeqRef.current
	rollbackEmptyStreamingTurn(ctx, targetQueueItemId)
	setByokThreadDrawingOnCanvas(ctx, targetQueueItemId, false)
	ctx.queueState.setThreadRunState(targetQueueItemId, {
		phase: "idle",
		runGeneration: stoppedGeneration,
		streamingTurnId: null,
		errorMessage: null
	})
}

function validateProviderRunPreconditions(
	ctx: ByokDrawerControllerContext,
	targetQueueItemId: string,
	targetProvider: ByokProviderKind,
	targetApiKey: string
): boolean {
	if (
		doesByokProviderRequireApiKey(targetProvider) &&
		targetApiKey.trim().length === 0
	) {
		ctx.queueState.setThreadRunState(targetQueueItemId, {
			...IDLE_THREAD_RUN_STATE,
			errorMessage: formatByokMissingKeyError(targetProvider, ctx.byokMessages)
		})
		return false
	}
	if (
		isByokLocalProvider(targetProvider) &&
		!validateByokProviderBaseUrl(
			targetProvider,
			ctx.providerState.localBaseUrlByProvider[targetProvider]
		).ok
	) {
		ctx.queueState.setThreadRunState(targetQueueItemId, {
			...IDLE_THREAD_RUN_STATE,
			errorMessage: ctx.byokMessages.errorEndpointBlocked
		})
		return false
	}
	return true
}

async function generateByokBreakdownAction(
	ctx: ByokDrawerControllerContext
): Promise<void> {
	const currentSnapshot = ctx.activeItem
	const currentQueueItemId = currentSnapshot.queueItemId
	const targetProvider = ctx.providerState.provider
	const targetModel = ctx.providerState.selectedModel
	const targetApiKey = ctx.providerState.apiKey

	setByokBannerError(ctx, null)
	if (
		!validateProviderRunPreconditions(
			ctx,
			currentQueueItemId,
			targetProvider,
			targetApiKey
		)
	) {
		return
	}
	const effectiveStudentQuestion =
		currentSnapshot.studentQuestion.trim().length > 0
			? currentSnapshot.studentQuestion.trim()
			: currentSnapshot.followUpDraft.trim()
	if (effectiveStudentQuestion.length === 0) {
		ctx.queueState.setThreadRunState(currentQueueItemId, {
			...IDLE_THREAD_RUN_STATE,
			errorMessage: ctx.byokMessages.missingQuestionError
		})
		return
	}

	const wasAlreadyInQueue =
		ctx.queueState.activeQueueItemId !== null &&
		ctx.queueState.questionQueue.some(
			(item) => item.queueItemId === ctx.queueState.activeQueueItemId
		)
	const targetItem = wasAlreadyInQueue
		? currentSnapshot.studentQuestion.trim().length > 0
			? currentSnapshot
			: { ...currentSnapshot, studentQuestion: effectiveStudentQuestion }
		: promoteActiveThreadToQueueAction(ctx, {
				labelFromText: effectiveStudentQuestion,
				studentQuestionOverride: effectiveStudentQuestion
			})
	const targetQueueItemId = targetItem.queueItemId
	if (wasAlreadyInQueue && currentSnapshot.studentQuestion.trim().length === 0) {
		ctx.queueState.updateQueueItemById(targetQueueItemId, (curr) => ({
			...curr,
			studentQuestion: effectiveStudentQuestion
		}))
	}

	ctx.lifecycle.inFlightControllersRef.current
		.get(targetQueueItemId)
		?.controller.abort()
	rollbackEmptyStreamingTurn(ctx, targetQueueItemId, { restoreDraft: false })
	const controller = new AbortController()
	ctx.lifecycle.runGenerationSeqRef.current += 1
	const generation = ctx.lifecycle.runGenerationSeqRef.current
	ctx.lifecycle.inFlightControllersRef.current.set(targetQueueItemId, {
		controller,
		generation
	})
	ctx.queueState.setThreadRunState(targetQueueItemId, {
		phase: "generating_breakdown",
		runGeneration: generation,
		streamingTurnId: null,
		errorMessage: null
	})

	try {
		if (doesByokProviderRequireApiKey(targetProvider)) {
			ctx.sendConfig(
				ProviderConfigEvents.SetApiKey({
					provider: targetProvider,
					key: targetApiKey,
					remember: ctx.providerState.rememberKeyOnDevice
				})
			)
		}
		const providerConfig = ctx.providerState.buildByokProviderConfigForRun(
			targetProvider,
			targetModel,
			targetApiKey
		)
		const targetConceptPack = resolveConceptPackForQueueItem({
			item: targetItem,
			availableConceptPacks: ctx.availableConceptPacks,
			conceptPack: ctx.conceptPack,
			mode: ctx.mode
		})
		const result = await ctx.providerState.runByokProviderEffect(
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
							ctx.lifecycle.uiSessionState.coachingStyleOverride ??
							ctx.coachingStyle
					})
				})
			}),
			{ signal: controller.signal }
		)
		if (
			ctx.lifecycle.inFlightControllersRef.current.get(targetQueueItemId)
				?.generation !== generation
		) {
			return
		}
		ctx.lifecycle.inFlightControllersRef.current.delete(targetQueueItemId)
		ctx.queueState.updateQueueItemById(targetQueueItemId, (curr) => ({
			...curr,
			breakdown: result,
			unlockedHintCount: 1,
			isSolutionRevealed: false
		}))
		ctx.lifecycle.setUiSessionState((prev) => ({
			...prev,
			showExerciseToolsPanel: false
		}))
		ctx.queueState.setThreadRunState(targetQueueItemId, {
			phase: "idle",
			runGeneration: generation,
			streamingTurnId: null,
			errorMessage: null
		})
	} catch (err) {
		if (
			ctx.lifecycle.inFlightControllersRef.current.get(targetQueueItemId)
				?.generation !== generation
		) {
			return
		}
		ctx.lifecycle.inFlightControllersRef.current.delete(targetQueueItemId)
		const failure = classifyByokProviderError(err, {
			provider: targetProvider,
			explicitSecrets: targetApiKey.trim().length > 0 ? [targetApiKey] : []
		})
		const formattedError = formatByokProviderFailureMessage(
			failure,
			targetProvider,
			targetModel,
			ctx.byokMessages
		)
		ctx.queueState.setThreadRunState(targetQueueItemId, {
			phase: "idle",
			runGeneration: generation,
			streamingTurnId: null,
			errorMessage: formattedError.length > 0 ? formattedError : null
		})
	}
}

async function sendByokFollowUpAction(
	ctx: ByokDrawerControllerContext,
	overrideQuestion?: string
): Promise<void> {
	const currentSnapshot = ctx.activeItem
	const currentQueueItemId = currentSnapshot.queueItemId
	if (ctx.lifecycle.inFlightControllersRef.current.has(currentQueueItemId)) {
		return
	}
	const targetProvider = ctx.providerState.provider
	const targetModel = ctx.providerState.selectedModel
	const targetApiKey = ctx.providerState.apiKey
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
		ctx.locale
	)
	if (skillEnrichment.coachingStyleOverride !== undefined) {
		ctx.lifecycle.setUiSessionState((prev) => ({
			...prev,
			coachingStyleOverride: skillEnrichment.coachingStyleOverride
		}))
	}
	if (
		skillEnrichment.studioTabOverride === "whiteboard" ||
		skillEnrichment.studioTabOverride === "mindmap"
	) {
		ctx.onFocusStudioTool?.(skillEnrichment.studioTabOverride)
	}
	if (
		!validateProviderRunPreconditions(
			ctx,
			currentQueueItemId,
			targetProvider,
			targetApiKey
		)
	) {
		return
	}
	if (doesByokProviderRequireApiKey(targetProvider)) {
		ctx.sendConfig(
			ProviderConfigEvents.SetApiKey({
				provider: targetProvider,
				key: targetApiKey,
				remember: ctx.providerState.rememberKeyOnDevice
			})
		)
	}

	ctx.lifecycle.followUpTurnSeqRef.current += 1
	const userTurn: TutorFollowUpTurn = {
		id: `turn-u-${Date.now()}-${ctx.lifecycle.followUpTurnSeqRef.current}`,
		role: "user",
		content: trimmedQuestion
	}
	ctx.lifecycle.followUpTurnSeqRef.current += 1
	const assistantTurn: TutorFollowUpTurn = {
		id: `turn-a-${Date.now()}-${ctx.lifecycle.followUpTurnSeqRef.current}`,
		role: "assistant",
		content: ""
	}

	const resolvedCoachingStyle =
		skillEnrichment.coachingStyleOverride ??
		ctx.lifecycle.uiSessionState.coachingStyleOverride ??
		ctx.coachingStyle
	const currentConceptPack = resolveConceptPackForQueueItem({
		item: currentSnapshot,
		availableConceptPacks: ctx.availableConceptPacks,
		conceptPack: ctx.conceptPack,
		mode: ctx.mode
	})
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
		ctx.queueState.activeQueueItemId !== null &&
		ctx.queueState.questionQueue.some(
			(item) => item.queueItemId === ctx.queueState.activeQueueItemId
		)
	const targetItem = wasAlreadyInQueue
		? currentSnapshot
		: promoteActiveThreadToQueueAction(ctx, {
				labelFromText: trimmedQuestion,
				initialMessages: [userTurn, assistantTurn],
				clearDraftOnPromote: !isOverride
			})
	const targetQueueItemId = targetItem.queueItemId

	ctx.lifecycle.inFlightControllersRef.current
		.get(targetQueueItemId)
		?.controller.abort()
	rollbackEmptyStreamingTurn(ctx, targetQueueItemId, { restoreDraft: false })
	const controller = new AbortController()
	ctx.lifecycle.runGenerationSeqRef.current += 1
	const generation = ctx.lifecycle.runGenerationSeqRef.current
	ctx.lifecycle.inFlightControllersRef.current.set(targetQueueItemId, {
		controller,
		generation
	})

	if (wasAlreadyInQueue) {
		ctx.queueState.updateQueueItemById(targetQueueItemId, (curr) => ({
			...curr,
			followUpDraft: isOverride ? curr.followUpDraft : "",
			followUpMessages: [...curr.followUpMessages, userTurn, assistantTurn]
		}))
	}
	setByokBannerError(ctx, null)
	ctx.queueState.setThreadRunState(targetQueueItemId, {
		phase: "streaming_followup",
		runGeneration: generation,
		streamingTurnId: assistantTurn.id,
		errorMessage: null
	})

	let accumulatedMarkdown = ""
	let emittedChars = 0
	let nativeCanvasToolExecuted = false
	let lastCanvasToolSummary = ""
	const activeConceptPack = currentConceptPack ?? ctx.conceptPack

	const isTurnCanvasActive = (): boolean =>
		!controller.signal.aborted &&
		ctx.lifecycle.inFlightControllersRef.current.get(targetQueueItemId)
			?.generation === generation

	const { controller: studioController } = buildStudioCanvasControllerForTurn({
		atomRegistry: ctx.atomRegistry,
		activeConceptPack,
		onFocusStudioTool: ctx.onFocusStudioTool,
		activeStudioTool: ctx.activeStudioTool,
		locale: ctx.locale,
		byokMessages: ctx.byokMessages,
		isTurnCanvasActive,
		onCanvasExecuted: (summary, action) => {
			nativeCanvasToolExecuted = true
			lastCanvasToolSummary = summary
			ctx.lifecycle.setUiSessionState((prev) => ({
				...prev,
				lastCanvasAction: action
			}))
		}
	})

	const canvasTools =
		studioController !== undefined
			? createStudioCanvasServerTools(studioController)
			: undefined

	const finalizeEmptyTurn = () => {
		if (emittedChars === 0 && nativeCanvasToolExecuted) {
			ctx.queueState.updateQueueItemById(targetQueueItemId, (curr) => ({
				...curr,
				followUpMessages: curr.followUpMessages.map((msg) =>
					msg.id === assistantTurn.id
						? {
								...msg,
								content:
									lastCanvasToolSummary ||
									ctx.byokMessages.canvasActionMindmapUpdated
							}
						: msg
				)
			}))
		} else if (emittedChars === 0) {
			ctx.queueState.updateQueueItemById(targetQueueItemId, (curr) => {
				const hasOrphanedStub = curr.followUpMessages.some(
					(msg) => msg.id === userTurn.id || msg.id === assistantTurn.id
				)
				if (!hasOrphanedStub) {
					return curr
				}
				return {
					...curr,
					followUpDraft: isOverride
						? curr.followUpDraft
						: curr.followUpDraft.trim().length > 0
							? curr.followUpDraft
							: previousDraft,
					followUpMessages: curr.followUpMessages.filter(
						(msg) => msg.id !== userTurn.id && msg.id !== assistantTurn.id
					)
				}
			})
		}
	}

	const combinedExtraSystemPrompts = [
		...resolveThreadTutorSkillSystemPrompts(
			priorMessages,
			trimmedQuestion,
			ctx.locale
		),
		...(canvasTools !== undefined
			? [
					buildStudentCanvasAgentPrompt(ctx.locale, {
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
		const providerConfig = ctx.providerState.buildByokProviderConfigForRun(
			targetProvider,
			targetModel,
			targetApiKey
		)
		await ctx.providerState.runByokProviderEffect(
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
								ctx.lifecycle.inFlightControllersRef.current.get(
									targetQueueItemId
								)?.generation !== generation
							) {
								return
							}
							if (
								chunk.type === "TOOL_CALL_START" &&
								isStudioCanvasToolName(chunk.toolCallName)
							) {
								setByokThreadDrawingOnCanvas(ctx, targetQueueItemId, true)
								return
							}
							if (
								chunk.type === "TOOL_CALL_END" ||
								chunk.type === "TOOL_CALL_RESULT"
							) {
								setByokThreadDrawingOnCanvas(ctx, targetQueueItemId, false)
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
							ctx.queueState.updateQueueItemById(targetQueueItemId, (curr) => ({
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
			ctx.lifecycle.inFlightControllersRef.current.get(targetQueueItemId)
				?.generation !== generation
		) {
			finalizeEmptyTurn()
			if (
				ctx.lifecycle.inFlightControllersRef.current.get(targetQueueItemId)
					?.generation === generation
			) {
				ctx.lifecycle.inFlightControllersRef.current.delete(targetQueueItemId)
			}
			setByokThreadDrawingOnCanvas(ctx, targetQueueItemId, false)
			return
		}
		ctx.lifecycle.inFlightControllersRef.current.delete(targetQueueItemId)
		setByokThreadDrawingOnCanvas(ctx, targetQueueItemId, false)
		if (
			!controller.signal.aborted &&
			studioController !== undefined &&
			!nativeCanvasToolExecuted &&
			accumulatedMarkdown.length > 0
		) {
			for (const block of extractFencedCanvasOpsBlocks(accumulatedMarkdown)) {
				if (block.target === "whiteboard") {
					studioController.applyWhiteboardOps({ ops: block.ops })
					studioController.focusTool("whiteboard")
				} else {
					studioController.applyMindMapOps({ ops: block.ops })
					studioController.focusTool("mindmap")
				}
			}
		}
		finalizeEmptyTurn()
		ctx.queueState.setThreadRunState(targetQueueItemId, {
			phase: "idle",
			runGeneration: generation,
			streamingTurnId: null,
			errorMessage: null
		})
	} catch (err) {
		if (
			ctx.lifecycle.inFlightControllersRef.current.get(targetQueueItemId)
				?.generation !== generation
		) {
			finalizeEmptyTurn()
			setByokThreadDrawingOnCanvas(ctx, targetQueueItemId, false)
			return
		}
		ctx.lifecycle.inFlightControllersRef.current.delete(targetQueueItemId)
		setByokThreadDrawingOnCanvas(ctx, targetQueueItemId, false)
		finalizeEmptyTurn()
		const failure = classifyByokProviderError(err, {
			provider: targetProvider,
			explicitSecrets: targetApiKey.trim().length > 0 ? [targetApiKey] : []
		})
		const formattedError = formatByokProviderFailureMessage(
			failure,
			targetProvider,
			targetModel,
			ctx.byokMessages
		)
		ctx.queueState.setThreadRunState(targetQueueItemId, {
			phase: "idle",
			runGeneration: generation,
			streamingTurnId: null,
			errorMessage: formattedError.length > 0 ? formattedError : null
		})
	}
}

function createByokDrawerHandlers(ctx: ByokDrawerControllerContext) {
	const handleSelectProvider = (
		nextProvider: ByokProviderKind,
		explicitModel?: string
	) => selectByokProviderAction(ctx, nextProvider, explicitModel)

	const handleSelectModel = (
		nextModel: string,
		customOverride?: ReadonlyArray<string>
	) => selectByokModelAction(ctx, nextModel, customOverride)

	const handleAddBlankQuestionToQueue = (
		targetSubject: TutorSubjectScope = ctx.activeItem.subject
	) => {
		ctx.lifecycle.draftSeqRef.current += 1
		const queueItemId = `q-item-${Date.now()}-${ctx.lifecycle.draftSeqRef.current}`
		const nextDraft = createDefaultTutorQueueItem({
			queueItemId,
			subject: targetSubject,
			label: ctx.workspaceCopy.newChatAction,
			sectionLabel: formatTutorSubjectLabel(
				targetSubject,
				ctx.workspaceCopy,
				ctx.locale
			),
			stickyModelSelectionByProvider:
				ctx.providerState.stickyModelSelectionByProvider,
			stickyActiveProvider: ctx.providerState.provider
		})
		ctx.lifecycle.setUiSessionState((prev) => ({
			...prev,
			bannerErrorMessage: null,
			bannerErrorProvider: null,
			draftThread: nextDraft,
			lessonPickerOpen: false,
			expandedSubjectIds: prev.expandedSubjectIds.includes(targetSubject)
				? prev.expandedSubjectIds
				: [...prev.expandedSubjectIds, targetSubject]
		}))
		ctx.queueState.setActiveQueueItemId(null)
	}

	const handleSplitMultiQuestionText = () => {
		const candidates = splitMultiQuestionExerciseText(
			ctx.activeItem.studentQuestion
		)
		if (candidates.length === 0) {
			setByokBannerError(ctx, ctx.byokMessages.missingQuestionError)
			return
		}
		if (candidates.length === 1 && candidates[0]) {
			const promptMarkdown = candidates[0].promptMarkdown
			updateByokActiveItem(ctx, (curr) => ({
				...curr,
				studentQuestion: promptMarkdown
			}))
			ctx.queueState.setImportSourceStatus(
				ctx.byokMessages.singleQuestionDetectedStatus
			)
			return
		}
		ctx.queueState.setImportCandidates(candidates)
		ctx.queueState.setSelectedCandidateIds(candidates.map((c) => c.candidateId))
		ctx.queueState.setImportSourceStatus(
			ctx.byokMessages.multiQuestionDetectedStatusFormat(candidates.length)
		)
	}

	const handleAddStructuredManualQuestion = () => {
		if (ctx.queueState.manualDraft.prompt.trim().length === 0) {
			setByokBannerError(ctx, ctx.byokMessages.missingQuestionError)
			return
		}
		const builtQuestion = buildManualStructuredExamQuestion(
			ctx.queueState.manualDraft,
			ctx.byokMessages
		)
		const candidate = examQuestionsToImportCandidates([builtQuestion])[0]
		if (candidate) {
			ctx.queueState.appendOrReplaceQueueItems([
				buildQueueItemFromCandidate(
					ctx,
					candidate,
					ctx.queueState.questionQueue.length
				)
			])
			ctx.queueState.setManualDraft((prev) => ({ ...prev, prompt: "" }))
			ctx.queueState.setIntakeMode("fast_paste")
			setByokBannerError(ctx, null)
		}
	}

	const handleRewindFollowUpTurn = (targetUserMessageId: string) => {
		const targetQueueItemId = ctx.activeItem.queueItemId
		const inFlight = ctx.lifecycle.inFlightControllersRef.current.get(
			targetQueueItemId
		)
		if (inFlight !== undefined) {
			inFlight.controller.abort()
			ctx.lifecycle.inFlightControllersRef.current.delete(targetQueueItemId)
			ctx.lifecycle.runGenerationSeqRef.current += 1
			setByokThreadDrawingOnCanvas(ctx, targetQueueItemId, false)
			ctx.queueState.setThreadRunState(targetQueueItemId, {
				phase: "idle",
				runGeneration: ctx.lifecycle.runGenerationSeqRef.current,
				streamingTurnId: null,
				errorMessage: null
			})
		}
		const rewound = rewindTutorFollowUpToMessage({
			followUpMessages: ctx.activeItem.followUpMessages,
			targetUserMessageId,
			currentDraft: ctx.activeItem.followUpDraft
		})
		if (rewound === null) {
			return
		}
		updateByokActiveItem(ctx, (curr) => ({
			...curr,
			followUpMessages: rewound.followUpMessages,
			followUpDraft: rewound.recalledDraft
		}))
	}

	return {
		setBannerError: (
			nextError: string | null,
			errorProvider: ByokProviderKind | null = null
		) => setByokBannerError(ctx, nextError, errorProvider),
		clearProviderProbe: (targetProvider: ByokProviderKind) =>
			clearByokProviderProbe(ctx, targetProvider),
		updateActiveItem: (
			updater: (current: TutorQueueQuestionItem) => TutorQueueQuestionItem
		) => updateByokActiveItem(ctx, updater),
		handleSelectProvider,
		handleSelectModel,
		handleToggleRememberKeyOnDevice: (nextRemember: boolean) =>
			toggleRememberKeyOnDeviceAction(ctx, nextRemember),
		handleLocalBaseUrlChange: (
			nextBaseUrl: string,
			targetProvider?: ByokProviderKind
		) => localBaseUrlChangeAction(ctx, nextBaseUrl, targetProvider),
		handleProbeConnection: (targetProvider?: ByokProviderKind) =>
			probeByokConnectionAction(ctx, targetProvider),
		handleRefreshAllProviders: () => refreshAllByokProvidersAction(ctx),
		handleToggleProviderEnabled: (
			targetProvider: ByokProviderKind,
			nextEnabled: boolean
		) => {
			const nextMap: Record<ByokProviderKind, boolean> = {
				...ctx.providerState.enabledProviders,
				[targetProvider]: nextEnabled
			}
			const remainingEnabled = ALL_PROVIDERS.filter((provId) => nextMap[provId])
			if (remainingEnabled.length === 0) {
				return
			}
			ctx.sendConfig(ProviderConfigEvents.SetEnabledProviders({ enabled: nextMap }))
			if (!nextEnabled && targetProvider === ctx.providerState.provider) {
				const fallbackProvider = remainingEnabled[0]
				if (fallbackProvider !== undefined) {
					handleSelectProvider(fallbackProvider)
				}
			}
		},
		handleSelectDiscoveredModel: (
			slug: string,
			targetProvider?: ByokProviderKind
		) => selectDiscoveredByokModelAction(ctx, slug, targetProvider),
		handleAddCustomModel: (targetProvider?: ByokProviderKind) =>
			addCustomByokModelAction(ctx, targetProvider),
		handleRemoveCustomModel: (
			slugToRemove: string,
			targetProvider?: ByokProviderKind
		) => removeCustomByokModelAction(ctx, slugToRemove, targetProvider),
		resolveConceptPackForItem: (item: TutorQueueQuestionItem) =>
			resolveConceptPackForQueueItem({
				item,
				availableConceptPacks: ctx.availableConceptPacks,
				conceptPack: ctx.conceptPack,
				mode: ctx.mode
			}),
		handleSplitMultiQuestionText,
		handleFileUpload: (file: File) => uploadByokExerciseFileAction(ctx, file),
		handleImageAttachmentUpload: (file: File) =>
			uploadByokImageAttachmentAction(ctx, file),
		handleAddStructuredManualQuestion,
		handleSelectQueueItem: (nextQueueItemId: string) =>
			selectQueueItemAction(ctx, nextQueueItemId),
		handleAddBlankQuestionToQueue,
		handleDeleteQueueItem: (targetQueueItemId: string) =>
			deleteQueueItemAction(ctx, targetQueueItemId),
		handleStopTurn: (targetQueueItemId: string) =>
			stopByokTurnAction(ctx, targetQueueItemId),
		handleGenerate: () => generateByokBreakdownAction(ctx),
		handleSendFollowUp: (overrideQuestion?: string) =>
			sendByokFollowUpAction(ctx, overrideQuestion),
		handleRewindFollowUpTurn,
		handleOpenProviderSettings: () => {
			ctx.lifecycle.setUiSessionState((prev) => ({
				...prev,
				providerSettingsDialogOpen: true,
				providerSettingsSelected: ctx.providerState.provider,
				providerDialogModelSearch: ""
			}))
		},
		handleImportSingleCandidate: (candidate: ImportedExerciseCandidate) => {
			ctx.queueState.appendOrReplaceQueueItems([
				buildQueueItemFromCandidate(ctx, candidate, 0)
			])
			ctx.queueState.setImportCandidates([])
			ctx.queueState.setIntakeMode("fast_paste")
		},
		handleImportBatchCandidates: (
			candidatesToLoad: ReadonlyArray<ImportedExerciseCandidate>
		) => {
			if (candidatesToLoad.length === 0) {
				return
			}
			ctx.queueState.appendOrReplaceQueueItems(
				candidatesToLoad.map((cand, idx) =>
					buildQueueItemFromCandidate(ctx, cand, idx)
				)
			)
			ctx.queueState.setImportCandidates([])
			ctx.queueState.setIntakeMode("fast_paste")
		},
		handleToggleCandidateSelection: (candidateId: string, checked: boolean) => {
			ctx.queueState.setSelectedCandidateIds((prev) =>
				checked
					? [...prev, candidateId]
					: prev.filter((id) => id !== candidateId)
			)
		},
		handleLinkLessonToActiveThread: (nextPack: ConceptPack | null) => {
			const nextSubject: TutorSubjectScope =
				nextPack !== null &&
				ctx.activeItem.subject === "general" &&
				isSelectableStemSubject(nextPack.subject)
					? nextPack.subject
					: ctx.activeItem.subject
			updateByokActiveItem(ctx, (curr) => {
				const { conceptId: _prevConceptId, ...rest } = curr
				return {
					...rest,
					subject: nextSubject,
					...(nextPack !== null ? { conceptId: nextPack.conceptId } : {})
				}
			})
			if (nextPack !== null) {
				ctx.onSelectConceptId?.(nextPack.conceptId)
			}
			ctx.lifecycle.setUiSessionState((prev) => ({
				...prev,
				lessonPickerOpen: false,
				expandedSubjectIds: prev.expandedSubjectIds.includes(nextSubject)
					? prev.expandedSubjectIds
					: [...prev.expandedSubjectIds, nextSubject]
			}))
		}
	}
}

type ByokDrawerHandlers = ReturnType<typeof createByokDrawerHandlers>

function computeByokWorkspaceViewModel(input: {
	readonly mode: "drawer" | "page"
	readonly conceptPack: ConceptPack | undefined
	readonly availableConceptPacks: ReadonlyArray<ConceptPack> | undefined
	readonly coachingStyle: TutorCoachingStyle | undefined
	readonly initialCustomModels:
		| Partial<Readonly<Record<ByokProviderKind, ReadonlyArray<string>>>>
		| undefined
	readonly configState: typeof DEFAULT_PROVIDER_CONFIG_SNAPSHOT
	readonly providerState: ReturnType<typeof useByokProviderSetupState>
	readonly queueState: ReturnType<typeof useByokQueueAndImportState>
	readonly uiSessionState: ByokUiSessionState
	readonly byokMessages: I18nMessages["byok"]
}) {
	const {
		mode,
		conceptPack,
		availableConceptPacks,
		coachingStyle,
		initialCustomModels,
		configState,
		providerState,
		queueState,
		uiSessionState,
		byokMessages
	} = input
	const activeItem =
		(queueState.activeQueueItemId !== null
			? queueState.questionQueue.find(
					(item) => item.queueItemId === queueState.activeQueueItemId
				)
			: undefined) ?? uiSessionState.draftThread
	const activeRunState =
		queueState.threadRunsByItemId[activeItem.queueItemId] ??
		IDLE_THREAD_RUN_STATE
	const isGenerating = activeRunState.phase === "generating_breakdown"
	const isSendingFollowUp = activeRunState.phase === "streaming_followup"
	const displayedErrorMessage =
		activeRunState.errorMessage ?? uiSessionState.bannerErrorMessage
	const breakdown = activeItem.breakdown
	const visibleSocraticHints = (breakdown?.socraticHints ?? []).slice(
		0,
		Math.max(1, activeItem.unlockedHintCount)
	)
	const suggestedFollowUps =
		breakdown !== null || activeItem.followUpMessages.length > 0
			? deriveTutorSuggestedFollowUps({
					breakdown,
					followUpMessages: activeItem.followUpMessages,
					fallbackQuestions: [
						byokMessages.followupDefaultSuggestion1,
						byokMessages.followupDefaultSuggestion2,
						byokMessages.followupDefaultSuggestion3
					]
				})
			: []
	const activeThreadConceptPack = resolveConceptPackForQueueItem({
		item: activeItem,
		availableConceptPacks,
		conceptPack,
		mode
	})
	const copyablePrompt = formatCopyableStudentPrompt(
		buildStudentTutorContextFromItem(activeItem, {
			studentQuestion:
				activeItem.studentQuestion.trim().length > 0
					? activeItem.studentQuestion
					: byokMessages.defaultPromptPlaceholder,
			conceptId: activeThreadConceptPack?.conceptId ?? activeItem.conceptId,
			conceptPack: activeThreadConceptPack,
			coachingStyle: uiSessionState.coachingStyleOverride ?? coachingStyle
		})
	)
	const recordMaps = buildProviderRecordMaps({
		customModels: configState.customModels,
		apiKeys: configState.apiKeys,
		initialCustomModels,
		mutatedMap: providerState.customModelsMutatedRef.current,
		connectionProbeByProvider: uiSessionState.connectionProbeByProvider
	})
	const hasConfiguredAuth =
		!doesByokProviderRequireApiKey(providerState.provider) ||
		recordMaps.hasKeyByProvider[providerState.provider]
	const visibleCanvasAction =
		conceptPack !== undefined &&
		uiSessionState.lastCanvasAction !== null &&
		uiSessionState.lastCanvasAction.conceptId === conceptPack.conceptId
			? uiSessionState.lastCanvasAction
			: null
	const activeProviderProbe =
		uiSessionState.connectionProbeByProvider[providerState.provider]
	const activeProviderTone = resolveProviderStatusTone(
		providerState.provider,
		activeProviderProbe,
		recordMaps.hasKeyByProvider[providerState.provider]
	)
	const activeProviderDotStatus = resolveProviderDotStatus(
		activeProviderTone,
		recordMaps.hasKeyByProvider[providerState.provider],
		providerState.provider
	)
	const isProbingActiveProvider =
		uiSessionState.isRefreshingAllProviders ||
		uiSessionState.probingProvider === providerState.provider

	return {
		activeItem,
		activeRunState,
		isGenerating,
		isSendingFollowUp,
		displayedErrorMessage,
		breakdown,
		visibleSocraticHints,
		suggestedFollowUps,
		activeThreadConceptPack,
		copyablePrompt,
		...recordMaps,
		hasConfiguredAuth,
		visibleCanvasAction,
		activeProviderProbe,
		activeProviderDotStatus,
		isProbingActiveProvider
	}
}

type ByokWorkspaceViewModel = ReturnType<typeof computeByokWorkspaceViewModel>

function ByokExerciseToolsOverlay({
	mode,
	locale,
	queueState,
	uiSessionState,
	setUiSessionState,
	viewModel,
	byokMessages,
	examMessages,
	workspaceCopy,
	handlers
}: {
	readonly mode: "drawer" | "page"
	readonly locale: "vi" | "en"
	readonly queueState: ReturnType<typeof useByokQueueAndImportState>
	readonly uiSessionState: ByokUiSessionState
	readonly setUiSessionState: Dispatch<SetStateAction<ByokUiSessionState>>
	readonly viewModel: ByokWorkspaceViewModel
	readonly byokMessages: I18nMessages["byok"]
	readonly examMessages: I18nMessages["exam"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly handlers: ByokDrawerHandlers
}) {
	if (mode !== "page") {
		return null
	}
	if (uiSessionState.showExerciseToolsPanel) {
		return (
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
				<ByokExerciseProblemEditor
					mode={mode}
					locale={locale}
					intakeMode={queueState.intakeMode}
					activeItem={viewModel.activeItem}
					importCandidates={queueState.importCandidates}
					filteredCandidates={queueState.filteredCandidates}
					selectedCandidateIds={queueState.selectedCandidateIds}
					importFilterQuery={queueState.importFilterQuery}
					importSourceStatus={queueState.importSourceStatus}
					manualDraft={queueState.manualDraft}
					displayedErrorMessage={viewModel.displayedErrorMessage}
					isGenerating={viewModel.isGenerating}
					showCopyablePrompt={uiSessionState.showCopyablePrompt}
					copyablePrompt={viewModel.copyablePrompt}
					byokMessages={byokMessages}
					examMessages={examMessages}
					onSetIntakeMode={queueState.setIntakeMode}
					onAddBlankQuestion={() => handlers.handleAddBlankQuestionToQueue()}
					onFilterQueryChange={queueState.setImportFilterQuery}
					onToggleCandidateSelection={handlers.handleToggleCandidateSelection}
					onImportSingleCandidate={handlers.handleImportSingleCandidate}
					onImportBatchCandidates={handlers.handleImportBatchCandidates}
					onCancelImport={() => queueState.setImportCandidates([])}
					onFileUpload={handlers.handleFileUpload}
					onChangeManualDraft={queueState.setManualDraft}
					onLoadManualQuestion={handlers.handleAddStructuredManualQuestion}
					onSplitMultiQuestionText={handlers.handleSplitMultiQuestionText}
					onImageAttachmentUpload={handlers.handleImageAttachmentUpload}
					onUpdateActiveItem={handlers.updateActiveItem}
					onGenerate={() => {
						void handlers.handleGenerate()
					}}
					onStopTurn={() => handlers.handleStopTurn(viewModel.activeItem.queueItemId)}
					onToggleCopyablePrompt={() =>
						setUiSessionState((prev) => ({
							...prev,
							showCopyablePrompt: !prev.showCopyablePrompt
						}))
					}
				/>
			</div>
		)
	}
	if (queueState.importCandidates.length > 0) {
		return (
			<ByokImportPickerModal
				importCandidates={queueState.importCandidates}
				filteredCandidates={queueState.filteredCandidates}
				selectedCandidateIds={queueState.selectedCandidateIds}
				importFilterQuery={queueState.importFilterQuery}
				byokMessages={byokMessages}
				onFilterQueryChange={queueState.setImportFilterQuery}
				onToggleCandidateSelection={handlers.handleToggleCandidateSelection}
				onImportSingle={handlers.handleImportSingleCandidate}
				onImportBatch={handlers.handleImportBatchCandidates}
				onCancel={() => queueState.setImportCandidates([])}
			/>
		)
	}
	return null
}

function ByokFollowUpSection({
	mode,
	locale,
	conceptPack,
	atomRegistry,
	providerState,
	queueState,
	lifecycle,
	viewModel,
	byokMessages,
	examMessages,
	workspaceCopy,
	onShareAnalogy,
	onOpenStudioPage,
	onFocusStudioTool,
	handlers
}: {
	readonly mode: "drawer" | "page"
	readonly locale: "vi" | "en"
	readonly conceptPack: ConceptPack | undefined
	readonly atomRegistry: ReturnType<typeof useAhademyAtomRegistry>
	readonly providerState: ReturnType<typeof useByokProviderSetupState>
	readonly queueState: ReturnType<typeof useByokQueueAndImportState>
	readonly lifecycle: ReturnType<typeof useByokDrawerLifecycleAndHydration>
	readonly viewModel: ByokWorkspaceViewModel
	readonly byokMessages: I18nMessages["byok"]
	readonly examMessages: I18nMessages["exam"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onShareAnalogy: ByokHomeworkSolverDrawerProps["onShareAnalogy"]
	readonly onOpenStudioPage: ByokHomeworkSolverDrawerProps["onOpenStudioPage"]
	readonly onFocusStudioTool: ByokHomeworkSolverDrawerProps["onFocusStudioTool"]
	readonly handlers: ByokDrawerHandlers
}) {
	const { activeItem, breakdown, visibleCanvasAction } = viewModel
	const headerSlot = breakdown ? (
		<ByokBreakdownSolutionCard
			activeItem={activeItem}
			breakdown={breakdown}
			visibleSocraticHints={viewModel.visibleSocraticHints}
			byokMessages={byokMessages}
			onShareAnalogy={onShareAnalogy}
			onUpdateActiveItem={handlers.updateActiveItem}
		/>
	) : undefined

	const composerOverlaySlot =
		mode === "page" ? (
			<ByokExerciseToolsOverlay
				mode={mode}
				locale={locale}
				queueState={queueState}
				uiSessionState={lifecycle.uiSessionState}
				setUiSessionState={lifecycle.setUiSessionState}
				viewModel={viewModel}
				byokMessages={byokMessages}
				examMessages={examMessages}
				workspaceCopy={workspaceCopy}
				handlers={handlers}
			/>
		) : undefined

	return (
		<ByokFollowUpChatCard
			key={activeItem.queueItemId}
			resetKey={activeItem.queueItemId}
			variant="canvas"
			headerSlot={headerSlot}
			followUpMessages={activeItem.followUpMessages}
			followUpDraft={activeItem.followUpDraft}
			suggestedFollowUps={viewModel.suggestedFollowUps}
			isSendingFollowUp={viewModel.isSendingFollowUp}
			streamingTurnId={viewModel.activeRunState.streamingTurnId}
			isDrawingOnCanvas={lifecycle.uiSessionState.drawingCanvasThreadIds.has(
				activeItem.queueItemId
			)}
			lastCanvasAction={visibleCanvasAction}
			onUndoCanvasAction={
				visibleCanvasAction !== null
					? () =>
							undoVisibleStudioCanvasAction({
								visibleCanvasAction,
								conceptPack,
								atomRegistry,
								locale,
								clearCanvasAction: () =>
									lifecycle.setUiSessionState((prev) => ({
										...prev,
										lastCanvasAction: null
									}))
							})
					: undefined
			}
			onViewInStudio={
				conceptPack !== undefined
					? () => {
							const targetTool = visibleCanvasAction?.kind ?? "whiteboard"
							if (onFocusStudioTool !== undefined) {
								onFocusStudioTool(targetTool)
							} else if (mode === "drawer") {
								onOpenStudioPage?.()
							}
						}
					: undefined
			}
			byokMessages={byokMessages}
			locale={locale}
			provider={providerState.provider}
			selectedModel={providerState.selectedModel}
			availableModels={
				viewModel.composerModelsByProvider[providerState.provider]
			}
			modelsByProvider={viewModel.composerModelsByProvider}
			connectionProbeByProvider={
				lifecycle.uiSessionState.connectionProbeByProvider
			}
			hasKeyByProvider={viewModel.hasKeyByProvider}
			hasConfiguredAuth={viewModel.hasConfiguredAuth}
			enabledProviders={providerState.enabledProviders}
			attachments={activeItem.attachments}
			onRemoveAttachment={(attachmentId) =>
				handlers.updateActiveItem((curr) => ({
					...curr,
					attachments: curr.attachments.filter(
						(item) => item.attachmentId !== attachmentId
					)
				}))
			}
			onUploadImageFile={handlers.handleImageAttachmentUpload}
			onUploadExerciseFile={
				mode === "page" ? handlers.handleFileUpload : undefined
			}
			onOpenStructuredBuilder={
				mode === "page"
					? () => {
							queueState.setIntakeMode("manual_structured")
							lifecycle.setUiSessionState((prev) => ({
								...prev,
								showExerciseToolsPanel: true
							}))
						}
					: undefined
			}
			onGenerateBreakdown={() => {
				void handlers.handleGenerate()
			}}
			isGeneratingBreakdown={viewModel.isGenerating}
			composerOverlaySlot={composerOverlaySlot}
			onSelectProvider={handlers.handleSelectProvider}
			onSelectModel={(next) => handlers.handleSelectModel(next)}
			onOpenProviderSettings={handlers.handleOpenProviderSettings}
			includeStudioSkills={onFocusStudioTool !== undefined}
			studioSkillTools={
				onFocusStudioTool !== undefined ? ["mindmap", "whiteboard"] : undefined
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
					lifecycle.setUiSessionState((prev) => ({
						...prev,
						coachingStyleOverride: skill.coachingStyle
					}))
				}
			}}
			onFollowUpDraftChange={(nextDraft) => {
				handlers.updateActiveItem((curr) => ({
					...curr,
					followUpDraft: nextDraft
				}))
			}}
			onRewindFollowUpTurn={handlers.handleRewindFollowUpTurn}
			onSendFollowUp={handlers.handleSendFollowUp}
			onStopStreaming={() =>
				handlers.handleStopTurn(activeItem.queueItemId)
			}
		/>
	)
}

function DesktopSnapshotsMount() {
	useAtomMount(desktopSnapshotsSyncAtom)
	return null
}

function ByokProviderDialogSection({
	providerState,
	lifecycle,
	viewModel,
	byokMessages,
	workspaceCopy,
	sendConfig,
	handlers
}: {
	readonly providerState: ReturnType<typeof useByokProviderSetupState>
	readonly lifecycle: ReturnType<typeof useByokDrawerLifecycleAndHydration>
	readonly viewModel: ByokWorkspaceViewModel
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly sendConfig: ByokSendConfigFn
	readonly handlers: ByokDrawerHandlers
}) {
	const { uiSessionState, setUiSessionState } = lifecycle
	const atomRegistry = useAhademyAtomRegistry()
	const desktopSnapshots = useAtomValue(desktopSnapshotsAtom)
	return (
		<>
			{isDesktopRuntime() && uiSessionState.providerSettingsDialogOpen && (
				<DesktopSnapshotsMount />
			)}
			<TutorProviderSettingsDialog
			isDesktopRuntime={isDesktopRuntime()}
			desktopSnapshots={desktopSnapshots}
			open={uiSessionState.providerSettingsDialogOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					lifecycle.probeGenerationSeqRef.current += 1
					lifecycle.probeAbortRef.current?.abort()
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
			activeProvider={providerState.provider}
			activeModel={providerState.selectedModel}
			selectedProvider={uiSessionState.providerSettingsSelected}
			selectedProviderModel={resolveSelectableByokModel(
				uiSessionState.providerSettingsSelected,
				providerState.stickyModelSelectionByProvider[
					uiSessionState.providerSettingsSelected
				]?.model,
				providerState.readCustomModelsFor(
					uiSessionState.providerSettingsSelected
				),
				uiSessionState.connectionProbeByProvider[
					uiSessionState.providerSettingsSelected
				]?.discoveredModels
			)}
			bannerErrorMessage={uiSessionState.bannerErrorMessage}
			bannerErrorProvider={uiSessionState.bannerErrorProvider}
			onSelectProviderTab={(nextProv) => {
				providerState.setCustomModelDraft("")
				setUiSessionState((prev) => ({
					...prev,
					providerSettingsSelected: nextProv,
					providerDialogModelSearch: "",
					bannerErrorMessage: null,
					bannerErrorProvider: null
				}))
			}}
			enabledProviders={providerState.enabledProviders}
			onToggleProviderEnabled={handlers.handleToggleProviderEnabled}
			apiKeyByProvider={viewModel.apiKeyByProvider}
			apiKeyLabelByProvider={BYOK_API_KEY_LABELS_BY_PROVIDER(byokMessages)}
			localBaseUrlByProvider={providerState.localBaseUrlByProvider}
			customModelsByProvider={viewModel.customModelsByProvider}
			modelsByProvider={viewModel.modelsByProvider}
			rememberKeyOnDevice={providerState.rememberKeyOnDevice}
			connectionProbeByProvider={uiSessionState.connectionProbeByProvider}
			probingProvider={uiSessionState.probingProvider}
			isRefreshingAll={uiSessionState.isRefreshingAllProviders}
			hasCheckedAny={uiSessionState.hasCheckedAnyProvider}
			modelSearchQuery={uiSessionState.providerDialogModelSearch}
			customModelDraft={providerState.customModelDraft}
			byokMessages={byokMessages}
			workspaceCopy={workspaceCopy}
			onModelSearchChange={(next) =>
				setUiSessionState((prev) => ({
					...prev,
					providerDialogModelSearch: next
				}))
			}
			onCustomModelDraftChange={providerState.setCustomModelDraft}
			onAddCustomModel={(targetProv) => handlers.handleAddCustomModel(targetProv)}
			onRemoveCustomModel={(targetProv, slug) =>
				handlers.handleRemoveCustomModel(slug, targetProv)
			}
			onApiKeyChange={(targetProv, nextKey) => {
				sendConfig(
					ProviderConfigEvents.SetApiKey({
						provider: targetProv,
						key: nextKey,
						remember: providerState.rememberKeyOnDevice
					})
				)
				handlers.clearProviderProbe(targetProv)
				handlers.setBannerError(null)
			}}
			onClearApiKey={(targetProv) => {
				sendConfig(ProviderConfigEvents.ClearApiKey({ provider: targetProv }))
				handlers.clearProviderProbe(targetProv)
				handlers.setBannerError(null)
			}}
			onLocalBaseUrlChange={(targetProv, nextUrl) =>
				handlers.handleLocalBaseUrlChange(nextUrl, targetProv)
			}
			onToggleRememberKeyOnDevice={handlers.handleToggleRememberKeyOnDevice}
			onSelectActiveModel={(targetProv, slug) =>
				handlers.handleSelectDiscoveredModel(slug, targetProv)
			}
			onTestConnection={(targetProv) => {
				void handlers.handleProbeConnection(targetProv)
			}}
			onRefreshAll={() => {
				void handlers.handleRefreshAllProviders()
				if (isDesktopRuntime()) {
					void refreshDesktopSnapshotsInRegistry(atomRegistry)
				}
			}}
		/>
		</>
	)
}

function ByokTutorWorkspaceShell({
	mode,
	locale,
	availableConceptPacks,
	queueState,
	lifecycle,
	viewModel,
	byokMessages,
	navMessages,
	workspaceCopy,
	providerSetupPromptNode,
	followUpChatCardNode,
	providerSettingsDialogNode,
	handlers,
	onBackToLearn,
	onOpenFullPageTutor,
	onCloseDrawer
}: {
	readonly mode: "drawer" | "page"
	readonly locale: "vi" | "en"
	readonly availableConceptPacks: ReadonlyArray<ConceptPack> | undefined
	readonly queueState: ReturnType<typeof useByokQueueAndImportState>
	readonly lifecycle: ReturnType<typeof useByokDrawerLifecycleAndHydration>
	readonly viewModel: ByokWorkspaceViewModel
	readonly byokMessages: I18nMessages["byok"]
	readonly navMessages: I18nMessages["nav"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly providerSetupPromptNode: ReactNode
	readonly followUpChatCardNode: ReactNode
	readonly providerSettingsDialogNode: ReactNode
	readonly handlers: ByokDrawerHandlers
	readonly onBackToLearn: ByokHomeworkSolverDrawerProps["onBackToLearn"]
	readonly onOpenFullPageTutor: ByokHomeworkSolverDrawerProps["onOpenFullPageTutor"]
	readonly onCloseDrawer: ByokHomeworkSolverDrawerProps["onCloseDrawer"]
}) {
	if (mode === "page") {
		const sidebarContent = (
			<ByokTutorSidebarPanel
				locale={locale}
				navTutorLabel={navMessages.tutor}
				questionQueue={queueState.questionQueue}
				activeItem={viewModel.activeItem}
				activeQueueItemId={queueState.activeQueueItemId}
				expandedSubjectIds={lifecycle.uiSessionState.expandedSubjectIds}
				threadRunsByItemId={queueState.threadRunsByItemId}
				activeProviderDotStatus={viewModel.activeProviderDotStatus}
				byokMessages={byokMessages}
				workspaceCopy={workspaceCopy}
				resolveConceptPack={handlers.resolveConceptPackForItem}
				onExpandedSubjectsChange={(nextSubjects) =>
					lifecycle.setUiSessionState((prev) => ({
						...prev,
						expandedSubjectIds: nextSubjects
					}))
				}
				onSelectQueueItem={handlers.handleSelectQueueItem}
				onAddBlankQuestionToQueue={handlers.handleAddBlankQuestionToQueue}
				onRequestDeleteThread={(queueItemId) =>
					lifecycle.setUiSessionState((prev) => ({
						...prev,
						pendingDeleteQueueItemId: queueItemId
					}))
				}
				onBackToLearn={onBackToLearn}
				onOpenProviderSettings={handlers.handleOpenProviderSettings}
			/>
		)

		return (
			<ByokTutorPageLayout
				isDesktopViewport={lifecycle.isDesktopViewport}
				asideAria={byokMessages.asideAria}
				sidebarContent={sidebarContent}
				threadHeaderNode={
					<ByokTutorThreadHeader
						locale={locale}
						isDesktopViewport={lifecycle.isDesktopViewport}
						navTutorLabel={navMessages.tutor}
						tutorOpenSidebarAria={navMessages.tutorOpenSidebarAria}
						activeSubjectLabel={formatTutorSubjectLabel(
							viewModel.activeItem.subject,
							workspaceCopy,
							locale
						)}
						activeQueueItemId={queueState.activeQueueItemId}
						activeItem={viewModel.activeItem}
						availableConceptPacks={availableConceptPacks}
						activeThreadConceptPack={viewModel.activeThreadConceptPack}
						lessonPickerOpen={lifecycle.uiSessionState.lessonPickerOpen}
						byokMessages={byokMessages}
						workspaceCopy={workspaceCopy}
						sidebarContent={sidebarContent}
						onLessonPickerOpenChange={(nextOpen) =>
							lifecycle.setUiSessionState((prev) => ({
								...prev,
								lessonPickerOpen: nextOpen
							}))
						}
						onLinkLesson={handlers.handleLinkLessonToActiveThread}
					/>
				}
				displayedErrorMessage={viewModel.displayedErrorMessage}
				providerSetupPromptNode={providerSetupPromptNode}
				followUpChatCardNode={followUpChatCardNode}
				providerSettingsDialogNode={providerSettingsDialogNode}
				pendingDeleteQueueItemId={
					lifecycle.uiSessionState.pendingDeleteQueueItemId
				}
				workspaceCopy={workspaceCopy}
				onDismissDeleteDialog={() =>
					lifecycle.setUiSessionState((prev) => ({
						...prev,
						pendingDeleteQueueItemId: null
					}))
				}
				onConfirmDeleteThread={handlers.handleDeleteQueueItem}
			/>
		)
	}

	return (
		<ByokTutorDrawerLayout
			activeItem={viewModel.activeItem}
			activeProviderDotStatus={viewModel.activeProviderDotStatus}
			displayedErrorMessage={viewModel.displayedErrorMessage}
			providerSetupPromptNode={providerSetupPromptNode}
			followUpChatCardNode={followUpChatCardNode}
			providerSettingsDialogNode={providerSettingsDialogNode}
			byokMessages={byokMessages}
			workspaceCopy={workspaceCopy}
			onOpenProviderSettings={handlers.handleOpenProviderSettings}
			onOpenFullPageTutor={onOpenFullPageTutor}
			onCloseDrawer={onCloseDrawer}
			onFlushPersistStore={() => lifecycle.flushPersistStoreRef.current?.()}
		/>
	)
}

export function ByokHomeworkSolverDrawer(props: ByokHomeworkSolverDrawerProps) {
	const {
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
	} = props
	const { locale, t } = useI18n()
	const atomRegistry = useAhademyAtomRegistry()
	const drawerUid = sanitizeDrawerUid(useId())
	const initialDraftQueueItemId = `q-item-draft-${drawerUid}`
	const workspaceCopy = MESSAGES[locale].tutorWorkspace

	const configResult = useMachineResult(providerConfigMachine.result)
	const sendConfig = useAtomSet(providerConfigMachine.send)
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

	const bootstrap = buildInitialDrawerBootstrap({
		initialDraftQueueItemId,
		initialProvider,
		enabledProviders: configState.enabledProviders,
		initialCustomModels,
		initialQuestion,
		initialStudentAttempt,
		initialBreakdown,
		initialFollowUpMessages,
		examQuestion,
		referenceSolutionMarkdown,
		conceptId,
		conceptPack,
		mode,
		decodedPersistedStore,
		byokMessages: t.byok,
		workspaceCopy
	})

	const providerState = useByokProviderSetupState({
		resolvedInitialProvider: bootstrap.resolvedInitialProvider,
		initialStickyMap: bootstrap.initialStickyMap,
		initialCustomModels,
		initialLocalBaseUrls,
		configState,
		sendConfig,
		httpClient
	})
	const queueState = useByokQueueAndImportState({
		initialIntakeMode,
		initialHydratedQueue: bootstrap.initialHydratedQueue,
		initialActiveId: bootstrap.initialActiveId,
		initialImportCandidates
	})
	const lifecycle = useByokDrawerLifecycleAndHydration({
		isConfigReady,
		configSnapshot,
		tutorThreadStoreEncoded: configState.tutorThreadStoreEncoded,
		decodedPersistedStore,
		initialProvider,
		initialIntakeMode,
		initialQuestion,
		initialStudentAttempt,
		initialBreakdown,
		initialFollowUpMessages,
		examQuestion,
		referenceSolutionMarkdown,
		conceptId,
		conceptPack,
		coachingStyle,
		defaultProviderSettingsOpen,
		mode,
		bootstrap,
		byokMessages: t.byok,
		workspaceCopy,
		providerState,
		queueState,
		sendConfig
	})

	const viewModel = computeByokWorkspaceViewModel({
		mode,
		conceptPack,
		availableConceptPacks,
		coachingStyle,
		initialCustomModels,
		configState,
		providerState,
		queueState,
		uiSessionState: lifecycle.uiSessionState,
		byokMessages: t.byok
	})
	const handlers = createByokDrawerHandlers({
		mode,
		conceptPack,
		availableConceptPacks,
		coachingStyle,
		locale,
		byokMessages: t.byok,
		workspaceCopy,
		examParseMessages: t.examParse,
		atomRegistry,
		configState,
		sendConfig,
		activeStudioTool,
		onSelectConceptId,
		onFocusStudioTool,
		providerState,
		queueState,
		lifecycle,
		activeItem: viewModel.activeItem
	})

	const providerSetupPromptNode = (
		<ByokProviderSetupPromptCard
			mode={mode}
			provider={providerState.provider}
			activeProviderDotStatus={viewModel.activeProviderDotStatus}
			activeProviderSetupPrompt={resolveActiveProviderSetupPrompt({
				provider: providerState.provider,
				selectedModel: providerState.selectedModel,
				hasKey: viewModel.hasKeyByProvider[providerState.provider],
				localBaseUrl: providerState.localBaseUrlByProvider[providerState.provider],
				probe: viewModel.activeProviderProbe,
				byokMessages: t.byok,
				workspaceCopy
			})}
			isProbingActiveProvider={viewModel.isProbingActiveProvider}
			byokMessages={t.byok}
			workspaceCopy={workspaceCopy}
			onTestConnection={() => {
				void handlers.handleProbeConnection(providerState.provider)
			}}
			onOpenSettings={handlers.handleOpenProviderSettings}
		/>
	)

	return (
		<ByokTutorWorkspaceShell
			mode={mode}
			locale={locale}
			availableConceptPacks={availableConceptPacks}
			queueState={queueState}
			lifecycle={lifecycle}
			viewModel={viewModel}
			byokMessages={t.byok}
			navMessages={t.nav}
			workspaceCopy={workspaceCopy}
			providerSetupPromptNode={providerSetupPromptNode}
			followUpChatCardNode={
				<ByokFollowUpSection
					mode={mode}
					locale={locale}
					conceptPack={conceptPack}
					atomRegistry={atomRegistry}
					providerState={providerState}
					queueState={queueState}
					lifecycle={lifecycle}
					viewModel={viewModel}
					byokMessages={t.byok}
					examMessages={t.exam}
					workspaceCopy={workspaceCopy}
					onShareAnalogy={onShareAnalogy}
					onOpenStudioPage={onOpenStudioPage}
					onFocusStudioTool={onFocusStudioTool}
					handlers={handlers}
				/>
			}
			providerSettingsDialogNode={
				<ByokProviderDialogSection
					providerState={providerState}
					lifecycle={lifecycle}
					viewModel={viewModel}
					byokMessages={t.byok}
					workspaceCopy={workspaceCopy}
					sendConfig={sendConfig}
					handlers={handlers}
				/>
			}
			handlers={handlers}
			onBackToLearn={onBackToLearn}
			onOpenFullPageTutor={onOpenFullPageTutor}
			onCloseDrawer={onCloseDrawer}
		/>
	)
}
