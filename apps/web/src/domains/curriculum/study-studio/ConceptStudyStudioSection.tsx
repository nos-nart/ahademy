import {
	addCustomChildToMindMap,
	type ConceptPack,
	ConceptStudyStudioEvents,
	ConceptStudyStudioMachine,
	decodeMindMapImportPayload,
	decodeQuizImportPayload,
	decodeWhiteboardScene,
	deriveStudyStudioFromConceptPack,
	encodeMindMapExportPayload,
	encodeQuizExportPayload,
	encodeWhiteboardScene,
	type FlashcardCategory,
	mergeFlashcardDeckWithCustomCards,
	type MindMapNode,
	MultipleChoiceQuestion,
	type QuestionAiCoachingRequest,
	QuestionId,
	type RapidQuizDeck,
	type RapidQuizItem,
	StudioCustomFlashcard,
	StudioQuizAttemptRecord,
	type StudyStudioBundle,
	type StudyStudioTabSchema,
	UserId
} from "@ahademy/domain"
import {
	AnatomyStageViewer,
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	FlashcardDeckViewer,
	Input,
	MindMapTreeViewer,
	RapidQuizViewer,
	Select
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import { type ReactNode, useMemo, useRef } from "react"
import { useI18n } from "../../../i18n"
import { useAhademyAtomRegistry } from "../../../shared/atom-registry"
import {
	clearStoredMindMapForConcept,
	deleteStudioCustomFlashcardInAtoms,
	loadStoredMindMapForConcept,
	recordFlashcardReviewInAtoms,
	recordStudioQuizAttemptInAtoms,
	saveStoredMindMapForConcept,
	upsertStudioCustomFlashcardInAtoms,
	useStudioCustomFlashcards,
	useStudioQuizAttempts
} from "../../progress/atoms"
import { StemWhiteboard } from "./StemWhiteboard"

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

export type StudyStudioTab = StudyStudioTabSchema

interface StudioPanelLocalizedCopy {
	readonly newBadge: string
	readonly createdHeading: string
	readonly sourceBadgePrefix: string
	readonly pageTitle: string
	readonly pageSubtitle: string
	readonly sourceSelectLabel: string
	readonly openTutorDrawerLabel: string
	readonly storageDbBadge: string
	readonly storageOfflineBadge: string
	readonly storageHybridBadge: string
	readonly storageInteractiveBadge: string
	readonly customFlashcardTitle: string
	readonly customFlashcardSubtitle: string
	readonly customFrontPlaceholder: string
	readonly customBackPlaceholder: string
	readonly addFlashcardBtn: string
	readonly customCardsListLabel: string
	readonly deleteCardBtn: string
	readonly categoryIntuition: string
	readonly categoryFormula: string
	readonly categoryTrap: string
	readonly categoryPractice: string
	readonly quizAttemptsTitle: string
	readonly quizExportBtn: string
	readonly quizImportBtn: string
	readonly quizResetImportedBtn: string
	readonly mindmapAddBranchTitle: string
	readonly mindmapBranchPlaceholder: string
	readonly mindmapAddBranchBtn: string
	readonly mindmapResetDefaultBtn: string
}

const STUDIO_PANEL_COPY: Record<"vi" | "en", StudioPanelLocalizedCopy> = {
	vi: {
		newBadge: "Mới",
		createdHeading: "Học liệu đã tạo từ nguồn",
		sourceBadgePrefix: "Nguồn:",
		pageTitle: "Phòng Học Studio Tương Tác (Study Studio)",
		pageSubtitle:
			"Không gian riêng cho Thẻ ghi nhớ (lưu DB), Trắc nghiệm tốc độ (lưu điểm DB + xuất/nhập JSON), Sơ đồ tư duy & Bảng nháp (ngoại tuyến + xuất/nhập tệp), và Mô hình 2.5D.",
		sourceSelectLabel: "Nguồn bài học:",
		openTutorDrawerLabel: "Hỏi Gia sư AI (Ngăn trượt)",
		storageDbBadge: "Lưu trữ Cơ sở dữ liệu (DB)",
		storageOfflineBadge: "Ngoại tuyến + Xuất / Nhập tệp",
		storageHybridBadge: "Lưu điểm DB + Xuất / Nhập JSON",
		storageInteractiveBadge: "Mô hình trực quan 2.5D",
		customFlashcardTitle: "Tạo Thẻ ghi nhớ cá nhân (Lưu trữ DB)",
		customFlashcardSubtitle:
			"Thẻ tự tạo được lưu vào cơ sở dữ liệu theo bài học này để ôn tập ngắt quãng lâu dài.",
		customFrontPlaceholder: "Mặt trước: câu hỏi hoặc khái niệm cần nhớ...",
		customBackPlaceholder: "Mặt sau: công thức, định nghĩa hoặc lời giải...",
		addFlashcardBtn: "+ Lưu thẻ vào DB",
		customCardsListLabel: "Thẻ cá nhân đã lưu:",
		deleteCardBtn: "Xóa",
		categoryIntuition: "Trực giác & Khái niệm",
		categoryFormula: "Công thức & Quy tắc",
		categoryTrap: "Bẫy hay sai",
		categoryPractice: "Vận dụng nhanh",
		quizAttemptsTitle: "Lịch sử điểm làm bài (Lưu DB):",
		quizExportBtn: "Xuất bộ đề JSON",
		quizImportBtn: "Nhập bộ đề JSON",
		quizResetImportedBtn: "Khôi phục đề gốc",
		mindmapAddBranchTitle: "Thêm nhánh ghi chú cá nhân (Ngoại tuyến)",
		mindmapBranchPlaceholder: "Nhập tiêu đề nhánh ghi chú mới...",
		mindmapAddBranchBtn: "+ Thêm nhánh",
		mindmapResetDefaultBtn: "Khôi phục sơ đồ gốc"
	},
	en: {
		newBadge: "New",
		createdHeading: "Created from source",
		sourceBadgePrefix: "Source:",
		pageTitle: "Interactive Study Studio",
		pageSubtitle:
			"Dedicated workspace for Flashcards (DB persistence), Rapid Quiz (DB attempt history + JSON export/import), Mind Map & Whiteboard (offline + file export/import), and 2.5D Anatomy.",
		sourceSelectLabel: "Lesson source:",
		openTutorDrawerLabel: "Ask AI Tutor (Drawer)",
		storageDbBadge: "Database Storage (DB)",
		storageOfflineBadge: "Offline + File Export / Import",
		storageHybridBadge: "DB Score History + JSON Export / Import",
		storageInteractiveBadge: "Interactive 2.5D Stage",
		customFlashcardTitle: "Create Custom Flashcard (DB Saved)",
		customFlashcardSubtitle:
			"Custom cards are persisted to the database for this concept and merged into your spaced-repetition deck.",
		customFrontPlaceholder: "Front: question or cue to recall...",
		customBackPlaceholder: "Back: formula, explanation, or solution...",
		addFlashcardBtn: "+ Save Card to DB",
		customCardsListLabel: "Saved custom cards:",
		deleteCardBtn: "Delete",
		categoryIntuition: "Intuition & Concept",
		categoryFormula: "Formula & Rule",
		categoryTrap: "Common Trap",
		categoryPractice: "Quick Drill",
		quizAttemptsTitle: "Saved Quiz Attempts (DB):",
		quizExportBtn: "Export Quiz JSON",
		quizImportBtn: "Import Quiz JSON",
		quizResetImportedBtn: "Reset to Lesson Quiz",
		mindmapAddBranchTitle: "Add Personal Mind Map Branch (Offline)",
		mindmapBranchPlaceholder: "Enter new branch note label...",
		mindmapAddBranchBtn: "+ Add Branch",
		mindmapResetDefaultBtn: "Reset Default Map"
	}
}

export interface ConceptStudyStudioSectionProps {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly mode?: "embedded" | "page" | undefined
	readonly availableConceptPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly onSelectConceptId?: ((conceptId: string) => void) | undefined
	readonly onOpenTutorDrawer?: (() => void) | undefined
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

function resolveStorageBadgeLabel(
	tab: StudyStudioTab,
	copy: StudioPanelLocalizedCopy
): string {
	switch (tab) {
		case "flashcards":
			return copy.storageDbBadge
		case "quiz":
			return copy.storageHybridBadge
		case "mindmap":
		case "whiteboard":
			return copy.storageOfflineBadge
		case "anatomy":
			return copy.storageInteractiveBadge
	}
}

function StudyStudioActivePanel({
	resetKey,
	pack,
	locale,
	copy,
	userId,
	activeStudioTab,
	studyStudio,
	customCardFront,
	customCardBack,
	customCardCategory,
	customBranchLabel,
	customMindMapRoot,
	importedQuizDeck,
	onUpdateCustomCardFront,
	onUpdateCustomCardBack,
	onUpdateCustomCardCategory,
	onClearCustomCardDraft,
	onUpdateCustomBranchLabel,
	onSetCustomMindMapJson,
	onSetImportedQuizJson,
	onAskAiAboutExercise
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly locale: "vi" | "en"
	readonly copy: StudioPanelLocalizedCopy
	readonly userId: UserId
	readonly activeStudioTab: StudyStudioTab
	readonly studyStudio: StudyStudioBundle
	readonly customCardFront: string
	readonly customCardBack: string
	readonly customCardCategory: FlashcardCategory
	readonly customBranchLabel: string
	readonly customMindMapRoot: MindMapNode | null
	readonly importedQuizDeck: RapidQuizDeck | null
	readonly onUpdateCustomCardFront: (value: string) => void
	readonly onUpdateCustomCardBack: (value: string) => void
	readonly onUpdateCustomCardCategory: (category: FlashcardCategory) => void
	readonly onClearCustomCardDraft: () => void
	readonly onUpdateCustomBranchLabel: (value: string) => void
	readonly onSetCustomMindMapJson: (json: string | null) => void
	readonly onSetImportedQuizJson: (json: string | null) => void
	readonly onAskAiAboutExercise?:
		| ((request: QuestionAiCoachingRequest) => void)
		| undefined
}) {
	const registry = useAhademyAtomRegistry()
	const allCustomFlashcards = useStudioCustomFlashcards()
	const allQuizAttempts = useStudioQuizAttempts()
	const quizImportInputRef = useRef<HTMLInputElement | null>(null)
	const whiteboardStorageKey = `ahademy:whiteboard:concept:${pack.conceptId}`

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
	const storedMindMap = useMemo(
		() => loadStoredMindMapForConcept(pack.conceptId),
		[pack.conceptId]
	)
	const effectiveMindMap =
		customMindMapRoot ?? storedMindMap ?? studyStudio.mindMap

	switch (activeStudioTab) {
		case "flashcards":
			return (
				<div className="space-y-4">
					<FlashcardDeckViewer
						resetKey={`${resetKey}:${pack.conceptId}:flashcards:${mergedFlashcardDeck.cards.length}`}
						deck={mergedFlashcardDeck}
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

					<div
						data-slot="studio-custom-flashcard-form"
						className="rounded border border-border bg-muted/20 p-3.5 space-y-3"
					>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<div>
								<p className="text-xs font-bold text-foreground">
									{copy.customFlashcardTitle}
								</p>
								<p className="text-[11px] text-muted-foreground">
									{copy.customFlashcardSubtitle}
								</p>
							</div>
							<Badge variant="outline">{copy.storageDbBadge}</Badge>
						</div>

						<div className="grid gap-2 sm:grid-cols-2">
							<Input
								data-slot="studio-custom-flashcard-front"
								value={customCardFront}
								onChange={(e) => onUpdateCustomCardFront(e.target.value)}
								placeholder={copy.customFrontPlaceholder}
							/>
							<Input
								data-slot="studio-custom-flashcard-back"
								value={customCardBack}
								onChange={(e) => onUpdateCustomCardBack(e.target.value)}
								placeholder={copy.customBackPlaceholder}
							/>
						</div>

						<div className="flex flex-wrap items-center justify-between gap-2">
							<div className="flex flex-wrap items-center gap-1.5">
								{(
									[
										["concept", copy.categoryIntuition],
										["formula", copy.categoryFormula],
										["trap", copy.categoryTrap],
										["method", copy.categoryPractice]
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
									const nextIndex = conceptCustomFlashcards.length + 1
									const card = StudioCustomFlashcard.make({
										cardId: `custom-${pack.conceptId}-${nextIndex}-${front.slice(0, 12).replace(/[^a-zA-Z0-9_-]/g, "")}`,
										userId,
										conceptId: pack.conceptId,
										category: customCardCategory,
										frontMarkdown: front,
										backMarkdown: back,
										createdAtEpochMs: 1_710_000_000_000 + nextIndex
									})
									upsertStudioCustomFlashcardInAtoms(registry, card)
									onClearCustomCardDraft()
								}}
							>
								{copy.addFlashcardBtn}
							</Button>
						</div>

						{conceptCustomFlashcards.length > 0 ? (
							<div
								data-slot="studio-custom-flashcards-list"
								className="space-y-1.5 border-t border-border/70 pt-2.5"
							>
								<p className="text-[11px] font-semibold text-muted-foreground">
									{copy.customCardsListLabel} ({conceptCustomFlashcards.length})
								</p>
								<div className="space-y-1.5">
									{conceptCustomFlashcards.map((card) => (
										<div
											key={card.cardId}
											className="flex items-center justify-between gap-2 rounded border border-border bg-background px-2.5 py-1.5 text-xs"
										>
											<div className="min-w-0 flex-1 truncate">
												<span className="font-semibold text-foreground">
													{card.frontMarkdown}
												</span>
												<span className="mx-1.5 text-muted-foreground">•</span>
												<span className="text-muted-foreground">
													{card.backMarkdown}
												</span>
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
												{copy.deleteCardBtn}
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
				<div className="space-y-4">
					<div
						data-slot="studio-quiz-toolbar"
						className="flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-muted/20 px-3 py-2"
					>
						<div
							data-slot="studio-quiz-attempts-history"
							className="flex flex-wrap items-center gap-1.5 text-xs"
						>
							<span className="font-semibold text-muted-foreground">
								{copy.quizAttemptsTitle}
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
								{copy.quizExportBtn}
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
								{copy.quizImportBtn}
							</Button>
							{importedQuizDeck !== null ? (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									data-slot="quiz-reset-imported-btn"
									onClick={() => onSetImportedQuizJson(null)}
								>
									{copy.quizResetImportedBtn}
								</Button>
							) : null}
							<input
								ref={quizImportInputRef}
								type="file"
								accept=".json,application/json"
								data-slot="quiz-import-file-input"
								className="hidden"
								onChange={(e) => {
									const file = e.target.files?.[0]
									if (file === undefined) {
										return
									}
									void file.text().then((rawJson) => {
										const decoded = decodeQuizImportPayload(rawJson)
										if (decoded.ok) {
											onSetImportedQuizJson(
												encodeQuizExportPayload(decoded.deck)
											)
										}
									})
									e.target.value = ""
								}}
							/>
						</div>
					</div>

					<RapidQuizViewer
						resetKey={`${resetKey}:${pack.conceptId}:quiz:${effectiveQuizDeck.questions.length}`}
						quiz={effectiveQuizDeck}
						locale={locale}
						onCompleteQuiz={({ score, total }) => {
							const nextAttemptIdx = conceptQuizAttempts.length + 1
							recordStudioQuizAttemptInAtoms(
								registry,
								StudioQuizAttemptRecord.make({
									attemptId: `quiz-attempt-${pack.conceptId}-${nextAttemptIdx}-${score}`,
									userId,
									conceptId: pack.conceptId,
									score,
									totalQuestions: total,
									completedAtEpochMs: 1_710_000_000_000 + nextAttemptIdx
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
		case "mindmap":
			return (
				<div className="space-y-4">
					<MindMapTreeViewer
						resetKey={`${resetKey}:${pack.conceptId}:mindmap:${effectiveMindMap.children.length}`}
						root={effectiveMindMap}
						locale={locale}
						onExportJson={() => {
							downloadTextFile(
								`ahademy-mindmap-${pack.conceptId}.json`,
								encodeMindMapExportPayload({
									root: effectiveMindMap,
									conceptId: pack.conceptId,
									title: pack.title
								}),
								"application/json;charset=utf-8"
							)
						}}
						onImportJsonText={(rawJson) => {
							const decoded = decodeMindMapImportPayload(rawJson)
							if (decoded.ok) {
								saveStoredMindMapForConcept(pack.conceptId, decoded.root)
								onSetCustomMindMapJson(
									encodeMindMapExportPayload({
										root: decoded.root,
										conceptId: pack.conceptId,
										title: pack.title
									})
								)
							}
						}}
						onSelectNodeForAi={
							onAskAiAboutExercise !== undefined
								? ({ node, breadcrumb }) =>
										onAskAiAboutExercise(
											buildMindMapAiCoachingRequest(pack, node, breadcrumb)
										)
								: undefined
						}
					/>

					<div
						data-slot="studio-add-mindmap-branch-form"
						className="flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-muted/20 p-3"
					>
						<div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
							<span className="text-xs font-semibold text-foreground">
								{copy.mindmapAddBranchTitle}
							</span>
							<Input
								data-slot="studio-mindmap-branch-label-input"
								value={customBranchLabel}
								onChange={(e) => onUpdateCustomBranchLabel(e.target.value)}
								placeholder={copy.mindmapBranchPlaceholder}
								className="max-w-xs"
							/>
							<Button
								type="button"
								size="xs"
								data-slot="studio-add-mindmap-branch-btn"
								disabled={customBranchLabel.trim().length === 0}
								onClick={() => {
									const nextRoot = addCustomChildToMindMap(
										effectiveMindMap,
										effectiveMindMap.id,
										{
											id: `0.custom-${effectiveMindMap.children.length + 1}`,
											label: customBranchLabel,
											category: "step"
										}
									)
									saveStoredMindMapForConcept(pack.conceptId, nextRoot)
									onSetCustomMindMapJson(
										encodeMindMapExportPayload({
											root: nextRoot,
											conceptId: pack.conceptId,
											title: pack.title
										})
									)
								}}
							>
								{copy.mindmapAddBranchBtn}
							</Button>
						</div>

						<Button
							type="button"
							variant="ghost"
							size="xs"
							data-slot="mindmap-reset-default-btn"
							onClick={() => {
								clearStoredMindMapForConcept(pack.conceptId)
								onSetCustomMindMapJson(null)
							}}
						>
							{copy.mindmapResetDefaultBtn}
						</Button>
					</div>
				</div>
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
	mode = "embedded",
	availableConceptPacks,
	onSelectConceptId,
	onOpenTutorDrawer,
	userId,
	defaultStudioTab,
	controlledActiveTab,
	layout = "split",
	onSelectTab,
	onAskAiAboutExercise
}: {
	readonly resetKey: string
	readonly pack: ConceptPack
	readonly mode?: "embedded" | "page" | undefined
	readonly availableConceptPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly onSelectConceptId?: ((conceptId: string) => void) | undefined
	readonly onOpenTutorDrawer?: (() => void) | undefined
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
			countBadge: String(
				studyStudio.flashcards.cards.length + conceptCustomFlashcardsCount
			),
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
			countBadge: String(
				(decodedImportedQuizDeck ?? studyStudio.quiz).questions.length
			),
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

	const storageBadgeLabel = resolveStorageBadgeLabel(activeStudioTab, panelCopy)

	return (
		<div
			data-slot={mode === "page" ? "dedicated-studio-screen" : undefined}
			className="space-y-4"
		>
			{mode === "page" ? (
				<Card size="sm" data-slot="studio-screen-header">
					<CardContent className="flex flex-wrap items-center justify-between gap-3 py-3">
						<div className="space-y-0.5">
							<div className="flex flex-wrap items-center gap-2">
								<h1 className="text-base font-bold text-foreground">
									{panelCopy.pageTitle}
								</h1>
								<Badge variant="outline" data-slot="studio-storage-mode-badge">
									{storageBadgeLabel}
								</Badge>
							</div>
							<p className="text-xs text-muted-foreground">
								{panelCopy.pageSubtitle}
							</p>
						</div>

						<div className="flex flex-wrap items-center gap-2">
							{availableConceptPacks !== undefined &&
							availableConceptPacks.length > 0 &&
							onSelectConceptId !== undefined ? (
								<div className="flex items-center gap-2">
									<span className="text-xs font-medium text-muted-foreground">
										{panelCopy.sourceSelectLabel}
									</span>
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
											className="min-w-56 max-w-xs"
										>
											<Select.Value>{pack.title}</Select.Value>
											<Select.Icon />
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
								</div>
							) : null}

							{onOpenTutorDrawer !== undefined ? (
								<Button
									type="button"
									variant="secondary"
									size="xs"
									data-slot="studio-open-tutor-drawer-btn"
									onClick={onOpenTutorDrawer}
								>
									{panelCopy.openTutorDrawerLabel}
								</Button>
							) : null}
						</div>
					</CardContent>
				</Card>
			) : null}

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
								{mode !== "page" ? (
									<Badge
										variant="outline"
										data-slot="studio-storage-mode-badge"
									>
										{storageBadgeLabel}
									</Badge>
								) : null}
							</div>
						</CardHeader>
						<CardContent className="pt-4">
							<StudyStudioActivePanel
								resetKey={resetKey}
								pack={pack}
								locale={locale}
								copy={panelCopy}
								userId={userId}
								activeStudioTab={activeStudioTab}
								studyStudio={studyStudio}
								customCardFront={rootSnapshot?.customCardFront ?? ""}
								customCardBack={rootSnapshot?.customCardBack ?? ""}
								customCardCategory={
									rootSnapshot?.customCardCategory ?? "concept"
								}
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
									send(
										ConceptStudyStudioEvents.SetCustomMindMapJson({ json })
									)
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
		</div>
	)
}

const DEFAULT_STUDIO_USER_ID = UserId.make("student-local")

export function ConceptStudyStudioSection({
	resetKey,
	pack,
	mode = "embedded",
	availableConceptPacks,
	onSelectConceptId,
	onOpenTutorDrawer,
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
				mode={mode}
				availableConceptPacks={availableConceptPacks}
				onSelectConceptId={onSelectConceptId}
				onOpenTutorDrawer={onOpenTutorDrawer}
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
