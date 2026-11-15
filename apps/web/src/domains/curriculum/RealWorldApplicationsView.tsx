import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	type EducationStage,
	formatGradeOrTrackLabel,
	formatSubjectLabel,
	QuestionId,
	resolveRealWorldArticleMarkdown,
	type Subject,
	SUBJECT_METHODOLOGY_LABELS,
	SUBJECT_METHODOLOGY_LABELS_EN,
	SUBJECT_VI_LABELS
} from "@ahademy/domain"
import {
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	ComarkMarkdownRenderer,
	ComarkReadingTimeBadge,
	ComarkTableOfContents,
	extractComarkArticleMeta,
	Input,
	Select,
	Textarea
} from "@ahademy/ui"
import {
	createStore,
	get as idbGet,
	set as idbSet,
	type UseStore
} from "idb-keyval"
import { useEffect, useState } from "react"
import type { AhademyLocale } from "../../i18n"
import { fetchConceptPackByIdFromRpc } from "./atoms"

const APPLICATION_FILTER_SUBJECTS: ReadonlyArray<Subject> = [
	"math",
	"physics",
	"chemistry",
	"biology",
	"natural_science",
	"informatics",
	"technology"
]

export type ApplicationsViewMode = "grid" | "stack"

export const APPLICATIONS_PREFERENCES_DB_NAME = "ahademy-preferences-db"
export const APPLICATIONS_PREFERENCES_STORE_NAME = "ui-preferences"
export const APPLICATIONS_VIEW_MODE_PREF_KEY = "applications:view-mode"
const APPLICATIONS_VIEW_MODE_LOCAL_STORAGE_KEY =
	"ahademy:preferences:applications-view-mode:v1"

let cachedApplicationsViewMode: ApplicationsViewMode | undefined
let preferencesIdbStore: UseStore | undefined

function isApplicationsViewMode(value: unknown): value is ApplicationsViewMode {
	return value === "grid" || value === "stack"
}

function getPreferencesIdbStore(): UseStore | undefined {
	if (typeof indexedDB === "undefined") {
		return undefined
	}
	if (preferencesIdbStore === undefined) {
		preferencesIdbStore = createStore(
			APPLICATIONS_PREFERENCES_DB_NAME,
			APPLICATIONS_PREFERENCES_STORE_NAME
		)
	}
	return preferencesIdbStore
}

export function getCachedApplicationsViewModePreference(): ApplicationsViewMode {
	if (cachedApplicationsViewMode !== undefined) {
		return cachedApplicationsViewMode
	}
	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			const stored = window.localStorage.getItem(
				APPLICATIONS_VIEW_MODE_LOCAL_STORAGE_KEY
			)
			if (isApplicationsViewMode(stored)) {
				cachedApplicationsViewMode = stored
				return stored
			}
		} catch {
			return "grid"
		}
	}
	return "grid"
}

export async function loadApplicationsViewModePreference(
	customStore?: UseStore | undefined
): Promise<ApplicationsViewMode> {
	const targetStore = customStore ?? getPreferencesIdbStore()
	if (targetStore !== undefined) {
		try {
			const stored = await idbGet<unknown>(
				APPLICATIONS_VIEW_MODE_PREF_KEY,
				targetStore
			)
			if (isApplicationsViewMode(stored)) {
				cachedApplicationsViewMode = stored
				if (
					typeof window !== "undefined" &&
					typeof window.localStorage !== "undefined"
				) {
					try {
						window.localStorage.setItem(
							APPLICATIONS_VIEW_MODE_LOCAL_STORAGE_KEY,
							stored
						)
					} catch {
						return stored
					}
				}
				return stored
			}
		} catch {
			return getCachedApplicationsViewModePreference()
		}
	}
	return getCachedApplicationsViewModePreference()
}

export async function saveApplicationsViewModePreference(
	mode: ApplicationsViewMode,
	customStore?: UseStore | undefined
): Promise<void> {
	cachedApplicationsViewMode = mode
	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			window.localStorage.setItem(
				APPLICATIONS_VIEW_MODE_LOCAL_STORAGE_KEY,
				mode
			)
		} catch {
			void 0
		}
	}
	const targetStore = customStore ?? getPreferencesIdbStore()
	if (targetStore !== undefined) {
		try {
			await idbSet(APPLICATIONS_VIEW_MODE_PREF_KEY, mode, targetStore)
		} catch {
			return
		}
	}
}

export type ApplicationReactionKind = "like" | "love" | "insightful" | "helpful"

export interface ApplicationArticleReactionState {
	readonly counts: Readonly<Record<ApplicationReactionKind, number>>
	readonly userReacted: Readonly<Record<ApplicationReactionKind, boolean>>
}

const APPLICATION_REACTIONS_STORAGE_KEY =
	"ahademy:application-reactions:v1"

function computeSeedReactionCounts(
	conceptId: string
): Readonly<Record<ApplicationReactionKind, number>> {
	let hash = 0
	for (let i = 0; i < conceptId.length; i++) {
		hash = (hash * 31 + conceptId.charCodeAt(i)) | 0
	}
	const base = Math.abs(hash)
	return {
		like: 12 + (base % 19),
		love: 6 + ((base >> 3) % 14),
		insightful: 9 + ((base >> 5) % 15),
		helpful: 7 + ((base >> 7) % 11)
	}
}

function getDefaultReactionState(
	conceptId: string
): ApplicationArticleReactionState {
	return {
		counts: computeSeedReactionCounts(conceptId),
		userReacted: {
			like: false,
			love: false,
			insightful: false,
			helpful: false
		}
	}
}

function loadStoredReactionsMap(): Record<
	string,
	ApplicationArticleReactionState
> {
	if (
		typeof window === "undefined" ||
		typeof window.localStorage === "undefined"
	) {
		return {}
	}
	try {
		const raw = window.localStorage.getItem(APPLICATION_REACTIONS_STORAGE_KEY)
		if (raw === null || raw.length === 0) {
			return {}
		}
		return JSON.parse(raw) as Record<string, ApplicationArticleReactionState>
	} catch {
		return {}
	}
}

function saveStoredReactionsMap(
	map: Record<string, ApplicationArticleReactionState>
): void {
	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			window.localStorage.setItem(
				APPLICATION_REACTIONS_STORAGE_KEY,
				JSON.stringify(map)
			)
		} catch {
			return
		}
	}
}

const REACTION_CATALOG: ReadonlyArray<{
	readonly kind: ApplicationReactionKind
	readonly viLabel: string
	readonly enLabel: string
}> = [
	{ kind: "like", viLabel: "Thích", enLabel: "Like" },
	{ kind: "love", viLabel: "Yêu thích", enLabel: "Love" },
	{ kind: "insightful", viLabel: "Sâu sắc", enLabel: "Insightful" },
	{ kind: "helpful", viLabel: "Hữu ích", enLabel: "Helpful" }
]

function ReactionIcon({ kind }: { readonly kind: ApplicationReactionKind }) {
	switch (kind) {
		case "like":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-3.5"
					aria-hidden="true"
				>
					<path d="M7 10v12" />
					<path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
				</svg>
			)
		case "love":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-3.5"
					aria-hidden="true"
				>
					<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
				</svg>
			)
		case "insightful":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-3.5"
					aria-hidden="true"
				>
					<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
					<path d="M9 18h6" />
					<path d="M10 22h4" />
				</svg>
			)
		case "helpful":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-3.5"
					aria-hidden="true"
				>
					<circle cx="12" cy="12" r="10" />
					<circle cx="12" cy="12" r="6" />
					<circle cx="12" cy="12" r="2" />
				</svg>
			)
	}
}

interface ApplicationPostDraft {
	readonly mode: "create" | "edit"
	readonly basePack: ConceptPack
	readonly title: string
	readonly subject: Subject
	readonly gradeOrTrack: string
	readonly phenomenonQuestion: string
	readonly explanationMarkdown: string
	readonly articleMarkdown: string
	readonly analogyTitle: string
	readonly analogyMarkdown: string
}

function inferStageFromGradeTrack(gradeOrTrack: string): EducationStage {
	if (
		gradeOrTrack.startsWith("grade_4") ||
		gradeOrTrack.startsWith("grade_5") ||
		gradeOrTrack === "grade_6_clc_prep"
	) {
		return "primary"
	}
	if (
		gradeOrTrack.startsWith("grade_6") ||
		gradeOrTrack.startsWith("grade_7") ||
		gradeOrTrack.startsWith("grade_8") ||
		gradeOrTrack.startsWith("grade_9") ||
		gradeOrTrack === "grade_10_chuyen_prep"
	) {
		return "middle"
	}
	return "high_school"
}

function formatGradeOrTrackBadge(
	gradeOrTrack: string,
	locale: AhademyLocale
): string {
	const formatted = formatGradeOrTrackLabel(gradeOrTrack, locale)
	if (locale === "vi" && /^Lớp \d{1,2}$/.test(formatted)) {
		return `Chương trình ${formatted}`
	}
	return formatted
}

function makeBlankApplicationBasePack(subject: Subject = "physics"): ConceptPack {
	const slug = `ung-dung-${subject}-${String(Date.now()).slice(-4)}`
	const defaultTree = {
		goalNodeId: BackwardNodeId.makeUnsafe("goal-app-default"),
		nodes: [
			{
				_tag: "GoalNode" as const,
				nodeId: BackwardNodeId.makeUnsafe("goal-app-default"),
				targetSymbol: "Y",
				promptQuestion: "Công thức nào xác định đại lượng mục tiêu Y trong thực tế?",
				correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-app-default"),
				distractorRuleNodeIds: []
			},
			{
				_tag: "FormulaOrRuleNode" as const,
				nodeId: BackwardNodeId.makeUnsafe("rule-app-default"),
				formulaLatex: "Y = k \\cdot x",
				explanation: "Mô hình tỉ lệ tuyến tính giữa thông số điều khiển x và đầu ra Y.",
				requiredNodeIds: [BackwardNodeId.makeUnsafe("given-app-default")]
			},
			{
				_tag: "GivenFactNode" as const,
				nodeId: BackwardNodeId.makeUnsafe("given-app-default"),
				factLabel: "Hệ số kỹ thuật k = 2.5, thông số đo x = 4",
				valueText: "Y = 10"
			}
		]
	}

	return ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe(`${subject}-app-${slug}`),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject,
		topicSlug: slug,
		title: `Ứng dụng ${SUBJECT_VI_LABELS[subject]} trong Kỹ thuật hiện đại`,
		eli5Block: {
			summaryQuestion: "Vì sao nguyên lý này lại hoạt động hiệu quả ngoài đời thực?",
			bodyMarkdown:
				"Khi thay đổi thông số đầu vào $x$, đại lượng đầu ra $Y$ biến thiên tỉ lệ thuận theo hệ số chuẩn hóa $k$."
		},
		realWorldHook: {
			phenomenonQuestion:
				"Làm thế nào các kỹ sư tối ưu hóa hiệu suất hệ thống bằng mô hình định lượng?",
			explanationMarkdown:
				"Trong dây chuyền tự động hóa, cảm biến đo trực tiếp đại lượng $x$ và bộ điều khiển tính toán tức thời $Y = k \\cdot x$.",
			articleMarkdown: [
				"### 1. Cơ chế Khoa học & Nguyên lý Kỹ thuật",
				"- **Quy luật cốt lõi**: $Y = k \\cdot x$ — chuẩn hóa tín hiệu đầu vào thành công suất đầu ra.",
				"- **Thông số thực tế**: Hệ số khuếch đại $k = 2.5$ và tín hiệu cảm biến $x = 4$.",
				"",
				"### 2. Phân tích Định lượng & Quy trình Tính toán",
				"1. **Đo tín hiệu đầu vào**: $x = 4$",
				"2. **Nhân hệ số hiệu chuẩn**: $Y = 2.5 \\times 4 = 10$",
				"",
				"> [!TIP]",
				"> **Điểm cốt lõi cần nhớ**: Luôn kiểm tra đơn vị đo của hệ số $k$ trước khi thay số vào mô hình."
			].join("\n")
		},
		analogyBlock: {
			title: "Giống như vặn núm chỉnh âm lượng loa",
			bodyMarkdown:
				"Mỗi nấc xoay $x$ tăng âm lượng đầu ra $Y$ thêm một mức cố định $k$."
		},
		backwardTree: defaultTree,
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Thay các thông số đo được vào mô hình tuyến tính.",
					latexExpression: "Y = 2.5 \\times 4 = 10"
				}
			],
			finalAnswerText: "10"
		},
		problemTypes: [
			{
				typeId: `${slug}-type-1`,
				title: "Dạng 1: Tính toán thông số vận hành thực tế",
				recognitionSignals:
					"Đề bài cho hệ số chuẩn hóa k và thông số đo x của thiết bị.",
				problemStatementMarkdown:
					"Cho hệ số chuẩn hóa $k = 2.5$ và thông số đầu vào $x = 4$. Tính đại lượng đầu ra $Y$.",
				methods: [
					{
						methodId: `${slug}-m1`,
						label: "Cách 1: Thay số trực tiếp vào mô hình định lượng",
						whenToUse: "Dùng khi đã biết hệ số k và biến số x.",
						comparisonNote: "Trực quan và chính xác.",
						backwardTree: defaultTree,
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Nhân hệ số k với x.",
									latexExpression: "Y = 2.5 \\times 4 = 10"
								}
							],
							finalAnswerText: "10"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: `${slug}-ex-basic`,
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tính đại lượng đầu ra Y",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe(`q-${slug}-1`),
							promptMarkdown: "Cho $k = 2.5$ và $x = 4$. Tính $Y = k \\cdot x$.",
							expectedNumericAnswer: 10,
							tolerance: 0.01,
							explanationMarkdown: "$Y = 2.5 \\times 4 = 10$."
						},
						solutionMethods: [
							{
								methodId: `${slug}-sol-1`,
								label: "Cách 1: Áp dụng trực tiếp",
								whenToUse: "Khi đã biết k và x.",
								comparisonNote: "Nhanh gọn 1 bước.",
								steps: [
									{
										stepNumber: 1,
										description: "Nhân k với x.",
										latexExpression: "Y = 2.5 \\times 4 = 10"
									}
								]
							}
						]
					},
					{
						exerciseId: `${slug}-ex-inter`,
						difficulty: "intermediate",
						title: "Bài 2 (Thông hiểu): Tìm thông số đầu vào x",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe(`q-${slug}-2`),
							promptMarkdown: "Biết $Y = 25$ và $k = 2.5$. Tính giá trị $x$.",
							expectedNumericAnswer: 10,
							tolerance: 0.01,
							explanationMarkdown: "$x = \\frac{Y}{k} = \\frac{25}{2.5} = 10$."
						},
						solutionMethods: [
							{
								methodId: `${slug}-sol-2`,
								label: "Cách 1: Biến đổi ngược",
								whenToUse: "Khi biết Y và k.",
								comparisonNote: "Chuẩn xác.",
								steps: [
									{
										stepNumber: 1,
										description: "Chia Y cho k.",
										latexExpression: "x = \\frac{25}{2.5} = 10"
									}
								]
							}
						]
					},
					{
						exerciseId: `${slug}-ex-adv`,
						difficulty: "advanced",
						title: "Bài 3 (Vận dụng cao): Tối ưu hóa công suất",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe(`q-${slug}-3`),
							promptMarkdown:
								"Khi tăng $x$ từ $4$ lên $8$ với $k = 2.5$, độ tăng $\\Delta Y$ bằng bao nhiêu?",
							expectedNumericAnswer: 10,
							tolerance: 0.01,
							explanationMarkdown:
								"$\\Delta Y = k \\cdot (8 - 4) = 2.5 \\times 4 = 10$."
						},
						solutionMethods: [
							{
								methodId: `${slug}-sol-3`,
								label: "Cách 1: Tính theo độ biến thiên",
								whenToUse: "Khi tính độ chênh lệch đầu ra.",
								comparisonNote: "Tối ưu tốc độ.",
								steps: [
									{
										stepNumber: 1,
										description: "Nhân k với độ biến thiên của x.",
										latexExpression: "\\Delta Y = 2.5 \\times (8 - 4) = 10"
									}
								]
							}
						]
					}
				]
			}
		]
	})
}

function makeDraftFromPack(
	pack: ConceptPack,
	mode: "create" | "edit",
	locale: AhademyLocale
): ApplicationPostDraft {
	return {
		mode,
		basePack: pack,
		title: pack.title,
		subject: pack.subject,
		gradeOrTrack: pack.gradeOrTrack,
		phenomenonQuestion: pack.realWorldHook.phenomenonQuestion,
		explanationMarkdown: pack.realWorldHook.explanationMarkdown,
		articleMarkdown: resolveRealWorldArticleMarkdown(pack, locale),
		analogyTitle: pack.analogyBlock.title,
		analogyMarkdown: pack.analogyBlock.bodyMarkdown
	}
}

export function RealWorldApplicationsView({
	packs,
	locale,
	onOpenConceptLesson,
	initialViewMode,
	initialSelectedConceptId,
	isAdmin = false,
	initialEditingConceptId,
	defaultCreatePostOpen = false,
	onNavigateArticle,
	onSaveConceptPack
}: {
	readonly packs: ReadonlyArray<ConceptPack>
	readonly locale: AhademyLocale
	readonly onOpenConceptLesson: (conceptIndex: number) => void
	readonly initialViewMode?: ApplicationsViewMode | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly isAdmin?: boolean | undefined
	readonly initialEditingConceptId?: string | undefined
	readonly defaultCreatePostOpen?: boolean | undefined
	readonly onNavigateArticle?:
		| ((articleId: string | undefined) => void)
		| undefined
	readonly onSaveConceptPack?: ((pack: ConceptPack) => void) | undefined
}) {
	const [selectedSubject, setSelectedSubject] = useState<Subject | "all">("all")
	const [viewMode, setViewMode] = useState<ApplicationsViewMode>(
		() => initialViewMode ?? getCachedApplicationsViewModePreference()
	)
	const [selectedArticleConceptIdState, setSelectedArticleConceptIdState] =
		useState<string | undefined>(initialSelectedConceptId)
	const selectedArticleConceptId =
		onNavigateArticle !== undefined
			? initialSelectedConceptId
			: selectedArticleConceptIdState
	const selectArticleConceptId = (nextArticleId: string | undefined) => {
		setSelectedArticleConceptIdState(nextArticleId)
		onNavigateArticle?.(nextArticleId)
	}
	const [fetchedPacksById, setFetchedPacksById] = useState<
		Record<string, ConceptPack>
	>({})
	const [reactionsByConceptId, setReactionsByConceptId] = useState<
		Record<string, ApplicationArticleReactionState>
	>(() => loadStoredReactionsMap())

	const [editorDraft, setEditorDraft] = useState<
		ApplicationPostDraft | undefined
	>(() => {
		if (!isAdmin) {
			return undefined
		}
		if (defaultCreatePostOpen) {
			return makeDraftFromPack(
				makeBlankApplicationBasePack("physics"),
				"create",
				locale
			)
		}
		if (initialEditingConceptId !== undefined) {
			const found = packs.find(
				(item) => item.conceptId === initialEditingConceptId
			)
			if (found !== undefined) {
				return makeDraftFromPack(found, "edit", locale)
			}
		}
		return undefined
	})
	const [saveStatusBanner, setSaveStatusBanner] = useState<string | undefined>(
		undefined
	)

	useEffect(() => {
		if (initialViewMode !== undefined) {
			return
		}
		let cancelled = false
		void loadApplicationsViewModePreference().then((storedMode) => {
			if (!cancelled) {
				setViewMode(storedMode)
			}
		})
		return () => {
			cancelled = true
		}
	}, [initialViewMode])

	const handleSelectViewMode = (nextMode: ApplicationsViewMode) => {
		setViewMode(nextMode)
		void saveApplicationsViewModePreference(nextMode)
	}

	useEffect(() => {
		if (selectedArticleConceptId === undefined) {
			return
		}
		let cancelled = false
		const fallbackPack = packs.find(
			(item) => item.conceptId === selectedArticleConceptId
		)
		void fetchConceptPackByIdFromRpc(
			selectedArticleConceptId,
			fallbackPack
		).then((resolved) => {
			if (!cancelled && resolved !== undefined) {
				setFetchedPacksById((prev) => ({
					...prev,
					[resolved.conceptId]: resolved
				}))
			}
		})
		return () => {
			cancelled = true
		}
	}, [selectedArticleConceptId, packs])

	const getReactionStateForConcept = (
		conceptId: string
	): ApplicationArticleReactionState => {
		return reactionsByConceptId[conceptId] ?? getDefaultReactionState(conceptId)
	}

	const handleToggleReaction = (
		conceptId: string,
		kind: ApplicationReactionKind
	) => {
		setReactionsByConceptId((prev) => {
			const current = prev[conceptId] ?? getDefaultReactionState(conceptId)
			const wasReacted = current.userReacted[kind]
			const nextCount = Math.max(
				0,
				current.counts[kind] + (wasReacted ? -1 : 1)
			)
			const nextEntry: ApplicationArticleReactionState = {
				counts: {
					...current.counts,
					[kind]: nextCount
				},
				userReacted: {
					...current.userReacted,
					[kind]: !wasReacted
				}
			}
			const nextMap = {
				...prev,
				[conceptId]: nextEntry
			}
			saveStoredReactionsMap(nextMap)
			return nextMap
		})
	}

	const filteredPacks = packs
		.map((pack, index) => ({
			pack: fetchedPacksById[pack.conceptId] ?? pack,
			index
		}))
		.filter(
			(item) =>
				selectedSubject === "all" || item.pack.subject === selectedSubject
		)

	const activeArticleEntry =
		selectedArticleConceptId !== undefined
			? (() => {
					const idx = packs.findIndex(
						(item) => item.conceptId === selectedArticleConceptId
					)
					if (idx < 0) {
						return undefined
					}
					const basePack = packs[idx]
					if (basePack === undefined) {
						return undefined
					}
					return {
						pack: fetchedPacksById[selectedArticleConceptId] ?? basePack,
						index: idx
					}
				})()
			: undefined

	const handleStartCreatePost = () => {
		const initialSubject =
			selectedSubject === "all" ? "physics" : selectedSubject
		setEditorDraft(
			makeDraftFromPack(
				makeBlankApplicationBasePack(initialSubject),
				"create",
				locale
			)
		)
		setSaveStatusBanner(undefined)
	}

	const handleStartEditPost = (pack: ConceptPack) => {
		setEditorDraft(makeDraftFromPack(pack, "edit", locale))
		setSaveStatusBanner(undefined)
	}

	const handleSavePostDraft = () => {
		if (editorDraft === undefined) {
			return
		}
		const trimmedTitle =
			editorDraft.title.trim() || editorDraft.basePack.title
		const trimmedGrade =
			editorDraft.gradeOrTrack.trim() || editorDraft.basePack.gradeOrTrack
		const nextPack: ConceptPack = {
			...editorDraft.basePack,
			version:
				editorDraft.mode === "edit"
					? editorDraft.basePack.version + 1
					: editorDraft.basePack.version,
			title: trimmedTitle,
			subject: editorDraft.subject,
			gradeOrTrack: trimmedGrade,
			stage: inferStageFromGradeTrack(trimmedGrade),
			realWorldHook: {
				phenomenonQuestion:
					editorDraft.phenomenonQuestion.trim() ||
					editorDraft.basePack.realWorldHook.phenomenonQuestion,
				explanationMarkdown:
					editorDraft.explanationMarkdown.trim() ||
					editorDraft.basePack.realWorldHook.explanationMarkdown,
				articleMarkdown: editorDraft.articleMarkdown.trim()
			},
			analogyBlock: {
				title:
					editorDraft.analogyTitle.trim() ||
					editorDraft.basePack.analogyBlock.title,
				bodyMarkdown:
					editorDraft.analogyMarkdown.trim() ||
					editorDraft.basePack.analogyBlock.bodyMarkdown
			}
		}

		setFetchedPacksById((prev) => ({
			...prev,
			[nextPack.conceptId]: nextPack
		}))
		onSaveConceptPack?.(nextPack)
		setSaveStatusBanner(
			locale === "en"
				? `Saved article "${nextPack.title}".`
				: `Đã lưu bài viết "${nextPack.title}".`
		)
		setEditorDraft(undefined)
	}

	return (
		<section
			aria-label={
				locale === "en"
					? "Real-World Science"
					: "Ứng dụng thực tế"
			}
			data-slot="real-world-applications-screen"
			className="w-full space-y-6"
		>
			<header className="space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div className="space-y-1">
						<h1 className="text-2xl font-bold tracking-tight text-foreground">
							{locale === "en"
								? "Science in Everyday Life"
								: "Khoa học trong Đời sống"}
						</h1>
						<p className="text-sm text-muted-foreground">
							{locale === "en"
								? "See how Math, Physics, Chemistry, Biology, and Computer Science solve real problems around you."
								: "Khám phá cách Toán, Lý, Hóa, Sinh và Tin học giải quyết các vấn đề thực tế xung quanh bạn."}
						</p>
					</div>

					<div className="ml-auto flex flex-wrap items-center gap-2 self-start">
						{isAdmin && (
							<Button
								type="button"
								size="xs"
								variant="default"
								data-slot="admin-add-application-post-btn"
								onClick={handleStartCreatePost}
							>
								{locale === "en"
									? "+ New Article"
									: "+ Viết bài mới"}
							</Button>
						)}

						{activeArticleEntry === undefined && (
							<ButtonGroup
								aria-label={
									locale === "en"
										? "Layout view"
										: "Kiểu hiển thị"
								}
								data-slot="applications-view-mode-switcher"
							>
							<Button
								type="button"
								size="icon"
								data-slot="view-mode-grid-btn"
								aria-label={
									locale === "en" ? "Grid view" : "Xem dạng lưới"
								}
								title={locale === "en" ? "Grid view" : "Xem dạng lưới"}
								aria-pressed={viewMode === "grid"}
								variant={viewMode === "grid" ? "default" : "secondary"}
								onClick={() => handleSelectViewMode("grid")}
							>
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
									className="size-4"
									data-slot="view-mode-grid-icon"
									aria-hidden="true"
								>
									<rect width="7" height="7" x="3" y="3" rx="1" />
									<rect width="7" height="7" x="14" y="3" rx="1" />
									<rect width="7" height="7" x="14" y="14" rx="1" />
									<rect width="7" height="7" x="3" y="14" rx="1" />
								</svg>
							</Button>
							<Button
								type="button"
								size="icon"
								data-slot="view-mode-stack-btn"
								aria-label={
									locale === "en"
										? "List view"
										: "Xem dạng danh sách"
								}
								title={
									locale === "en"
										? "List view"
										: "Xem dạng danh sách"
								}
								aria-pressed={viewMode === "stack"}
								variant={viewMode === "stack" ? "default" : "secondary"}
								onClick={() => handleSelectViewMode("stack")}
							>
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
									className="size-4"
									data-slot="view-mode-stack-icon"
									aria-hidden="true"
								>
									<rect width="18" height="6" x="3" y="4" rx="1" />
									<rect width="18" height="6" x="3" y="14" rx="1" />
								</svg>
							</Button>
							</ButtonGroup>
						)}
					</div>
				</div>

				<div
					data-slot="applications-subject-filter"
					className="flex flex-wrap gap-2"
				>
					<Button
						type="button"
						size="xs"
						variant={selectedSubject === "all" ? "default" : "secondary"}
						onClick={() => {
							setSelectedSubject("all")
							selectArticleConceptId(undefined)
						}}
					>
						{locale === "en" ? "All Subjects" : "Tất cả môn học"}
					</Button>
					{APPLICATION_FILTER_SUBJECTS.map((subj) => (
						<Button
							key={subj}
							type="button"
							size="xs"
							variant={selectedSubject === subj ? "default" : "secondary"}
							onClick={() => {
								setSelectedSubject(subj)
								selectArticleConceptId(undefined)
							}}
						>
							{formatSubjectLabel(subj, locale)}
						</Button>
					))}
				</div>

				{saveStatusBanner !== undefined && (
					<div
						data-slot="app-post-save-banner"
						className="border-l-4 border-primary bg-primary/10 px-3.5 py-2 text-xs font-medium text-foreground"
					>
						{saveStatusBanner}
					</div>
				)}
			</header>

			{isAdmin && editorDraft !== undefined && (
				<Card
					data-slot="admin-application-post-editor"
				>
					<CardHeader className="space-y-1">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<Badge variant="default">
								{editorDraft.mode === "create"
									? locale === "en"
										? "New Article"
										: "Viết bài mới"
									: locale === "en"
										? "Edit Article"
										: "Chỉnh sửa bài viết"}
							</Badge>
							<Button
								type="button"
								size="xs"
								variant="ghost"
								data-slot="app-post-cancel-btn"
								onClick={() => setEditorDraft(undefined)}
							>
								{locale === "en" ? "Close" : "Đóng"}
							</Button>
						</div>
						<CardTitle className="text-base">
							{locale === "en"
								? "Write Real-World Science Article"
								: "Soạn bài viết Ứng dụng thực tế"}
						</CardTitle>
						<CardDescription className="text-xs">
							{locale === "en"
								? "Supports headings (###), bullet lists, math formulas ($...$), and callout notes (> [!TIP])."
								: "Hỗ trợ tiêu đề (###), danh sách, công thức toán ($...$) và hộp ghi chú (> [!TIP])."}
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid gap-3 md:grid-cols-3">
							<div className="space-y-1">
								<label
									htmlFor="app-post-title-input"
									className="text-xs font-semibold text-foreground"
								>
									{locale === "en"
										? "Article Title"
										: "Tiêu đề bài viết"}
								</label>
								<Input
									id="app-post-title-input"
									data-slot="app-post-title-input"
									value={editorDraft.title}
									onChange={(e) =>
										setEditorDraft({
											...editorDraft,
											title: e.currentTarget.value
										})
									}
								/>
							</div>

							<div className="space-y-1">
								<label
									htmlFor="app-post-subject-select"
									className="text-xs font-semibold text-foreground"
								>
									{locale === "en" ? "Subject" : "Môn học"}
								</label>
								<Select.Root
									value={editorDraft.subject}
									onValueChange={(nextSubject) => {
										if (nextSubject !== null) {
											setEditorDraft({
												...editorDraft,
												subject: nextSubject
											})
										}
									}}
								>
									<Select.Trigger
										id="app-post-subject-select"
										data-slot="app-post-subject-select"
										aria-label={locale === "en" ? "Subject" : "Môn học"}
										className="w-full text-xs font-semibold"
									>
										<Select.Value>
											{SUBJECT_VI_LABELS[editorDraft.subject]}
										</Select.Value>
										<Select.Icon />
									</Select.Trigger>
									<Select.Portal>
										<Select.Positioner>
											<Select.Popup>
												<Select.List>
													{APPLICATION_FILTER_SUBJECTS.map((subj) => (
														<Select.Item key={subj} value={subj}>
															<Select.ItemText>
																{SUBJECT_VI_LABELS[subj]}
															</Select.ItemText>
															<Select.ItemIndicator>✓</Select.ItemIndicator>
														</Select.Item>
													))}
												</Select.List>
											</Select.Popup>
										</Select.Positioner>
									</Select.Portal>
								</Select.Root>
							</div>

							<div className="space-y-1">
								<label
									htmlFor="app-post-grade-input"
									className="text-xs font-semibold text-foreground"
								>
									{locale === "en"
										? "Grade"
										: "Khối lớp"}
								</label>
								<Input
									id="app-post-grade-input"
									data-slot="app-post-grade-input"
									value={editorDraft.gradeOrTrack}
									onChange={(e) =>
										setEditorDraft({
											...editorDraft,
											gradeOrTrack: e.currentTarget.value
										})
									}
								/>
							</div>
						</div>

						<div className="space-y-2 border border-border bg-muted/15 p-3">
							<label
								htmlFor="app-post-phenomenon-input"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en"
									? "1. Opening Question"
									: "1. Câu hỏi mở đầu"}
							</label>
							<Input
								id="app-post-phenomenon-input"
								data-slot="app-post-phenomenon-input"
								value={editorDraft.phenomenonQuestion}
								onChange={(e) =>
									setEditorDraft({
										...editorDraft,
										phenomenonQuestion: e.currentTarget.value
									})
								}
							/>

							<label
								htmlFor="app-post-explanation-textarea"
								className="block pt-1 text-xs font-semibold text-foreground"
							>
								{locale === "en"
									? "Short Summary"
									: "Tóm tắt ngắn"}
							</label>
							<Textarea
								id="app-post-explanation-textarea"
								data-slot="app-post-explanation-textarea"
								rows={2}
								value={editorDraft.explanationMarkdown}
								onChange={(e) =>
									setEditorDraft({
										...editorDraft,
										explanationMarkdown: e.currentTarget.value
									})
								}
							/>
						</div>

						<div className="grid gap-4 lg:grid-cols-2">
							<div className="space-y-1.5">
								<label
									htmlFor="app-post-article-markdown-textarea"
									className="text-xs font-semibold text-foreground"
								>
									{locale === "en"
										? "2. Full Article"
										: "2. Nội dung chi tiết"}
								</label>
								<Textarea
									id="app-post-article-markdown-textarea"
									data-slot="app-post-article-markdown-textarea"
									rows={8}
									value={editorDraft.articleMarkdown}
									onChange={(e) =>
										setEditorDraft({
											...editorDraft,
											articleMarkdown: e.currentTarget.value
										})
									}
								/>
							</div>

							<div className="space-y-1.5">
								<p className="text-xs font-semibold text-foreground">
									{locale === "en"
										? "Live Preview"
										: "Xem trước bài viết"}
								</p>
								<div
									data-slot="app-post-comark-preview"
									className="min-h-[11rem] border border-border bg-muted/20 p-3 text-xs text-muted-foreground"
								>
									<ComarkMarkdownRenderer
										markdown={editorDraft.articleMarkdown}
										showReadingTime={true}
										showToc={true}
										locale={locale}
									/>
								</div>
							</div>
						</div>

						<div className="space-y-2 border border-border bg-muted/15 p-3">
							<label
								htmlFor="app-post-analogy-title-input"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en"
									? "3. Everyday Analogy"
									: "3. Ví dụ liên tưởng gần gũi"}
							</label>
							<Input
								id="app-post-analogy-title-input"
								data-slot="app-post-analogy-title-input"
								value={editorDraft.analogyTitle}
								onChange={(e) =>
									setEditorDraft({
										...editorDraft,
										analogyTitle: e.currentTarget.value
									})
								}
							/>

							<label
								htmlFor="app-post-analogy-markdown-textarea"
								className="block pt-1 text-xs font-semibold text-foreground"
							>
								{locale === "en"
									? "Analogy Explanation"
									: "Giải thích ví dụ"}
							</label>
							<Textarea
								id="app-post-analogy-markdown-textarea"
								data-slot="app-post-analogy-markdown-textarea"
								rows={2}
								value={editorDraft.analogyMarkdown}
								onChange={(e) =>
									setEditorDraft({
										...editorDraft,
										analogyMarkdown: e.currentTarget.value
									})
								}
							/>
						</div>

						<div className="flex flex-wrap items-center justify-end gap-2">
							<Button
								type="button"
								size="xs"
								variant="secondary"
								onClick={() => setEditorDraft(undefined)}
							>
								{locale === "en" ? "Cancel" : "Hủy"}
							</Button>
							<Button
								type="button"
								size="xs"
								variant="default"
								data-slot="app-post-save-btn"
								onClick={handleSavePostDraft}
							>
								{locale === "en"
									? "Save Article"
									: "Lưu bài viết"}
							</Button>
						</div>
					</CardContent>
				</Card>
			)}

			{activeArticleEntry !== undefined ? (
				(() => {
					const { pack, index } = activeArticleEntry
					const enrichedArticleMarkdown = resolveRealWorldArticleMarkdown(
						pack,
						locale
					)
					const articleMeta = extractComarkArticleMeta(enrichedArticleMarkdown)
					const reactionState = getReactionStateForConcept(pack.conceptId)

					return (
						<article
							data-slot="application-full-page-article"
							data-concept-id={pack.conceptId}
							className="space-y-6"
						>
							<div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="back-to-applications-list-btn"
									onClick={() => selectArticleConceptId(undefined)}
								>
									{locale === "en"
										? "\u2190 Back to articles"
										: "\u2190 Quay lại danh sách"}
								</Button>

								<div className="flex flex-wrap items-center gap-2">
									<Badge variant="secondary">
										{formatSubjectLabel(pack.subject, locale)}
									</Badge>
									<Badge variant="outline">
										{formatGradeOrTrackBadge(pack.gradeOrTrack, locale)}
									</Badge>
									<ComarkReadingTimeBadge
										readingTime={articleMeta.readingTime}
										locale={locale}
									/>
									{isAdmin && (
										<Button
											type="button"
											size="xs"
											variant="secondary"
											data-slot="admin-edit-application-post-btn"
											onClick={() => handleStartEditPost(pack)}
										>
											{locale === "en"
												? "Edit"
												: "Chỉnh sửa"}
										</Button>
									)}
								</div>
							</div>

							<div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
								<div className="space-y-6">
									<header className="space-y-3 border-b border-border pb-5">
										<h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
											{pack.title}
										</h2>
										<p className="text-base text-muted-foreground">
											{locale === "en"
												? SUBJECT_METHODOLOGY_LABELS_EN[pack.subject]
												: SUBJECT_METHODOLOGY_LABELS[pack.subject]}
										</p>

										<div className="mt-4 rounded-none border-l-4 border-primary bg-muted/20 px-4 py-3.5">
											<p className="text-xs font-bold uppercase tracking-wider text-primary">
												{locale === "en"
													? "Why it matters"
													: "Câu hỏi thực tế"}
											</p>
											<p className="mt-1 text-base font-semibold text-foreground sm:text-lg">
												{pack.realWorldHook.phenomenonQuestion}
											</p>
											<div className="mt-2 text-sm leading-relaxed text-foreground/90 sm:text-base">
												<ComarkMarkdownRenderer
													markdown={pack.realWorldHook.explanationMarkdown}
													locale={locale}
												/>
											</div>
										</div>
									</header>

									<div className="space-y-6">
										<div
											data-slot="real-world-enriched-article"
											className="space-y-4 text-base leading-relaxed text-foreground"
										>
											<ComarkMarkdownRenderer
												markdown={enrichedArticleMarkdown}
												locale={locale}
											/>
										</div>

										<div className="rounded-none border-l-4 border-border bg-muted/15 px-4 py-3.5">
											<p className="text-xs font-bold uppercase tracking-wider text-foreground">
												{locale === "en"
													? "Everyday Analogy"
													: "Ví dụ dễ hiểu"}
											</p>
											<p className="mt-1 text-base font-semibold text-foreground">
												{pack.analogyBlock.title}
											</p>
											<div className="mt-1.5 text-sm leading-relaxed text-foreground/90 sm:text-base">
												<ComarkMarkdownRenderer
													markdown={pack.analogyBlock.bodyMarkdown}
													locale={locale}
												/>
											</div>
										</div>

										<div
											data-slot="application-reactions-bar"
											className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"
										>
											<div className="flex flex-wrap items-center gap-2">
												<span className="text-sm font-semibold text-muted-foreground">
													{locale === "en"
														? "Your reaction:"
														: "Cảm nhận của bạn:"}
												</span>
												<ButtonGroup
													aria-label={
														locale === "en"
															? "Article reactions"
															: "Cảm nhận bài viết"
													}
												>
													{REACTION_CATALOG.map((reaction) => {
														const isActive =
															reactionState.userReacted[reaction.kind]
														const count = reactionState.counts[reaction.kind]
														return (
															<Button
																key={reaction.kind}
																type="button"
																size="xs"
																data-slot="application-reaction-btn"
																data-reaction={reaction.kind}
																aria-pressed={isActive}
																variant={isActive ? "default" : "secondary"}
																onClick={() =>
																	handleToggleReaction(
																		pack.conceptId,
																		reaction.kind
																	)
																}
																className="gap-1.5 tabular-nums"
															>
																<ReactionIcon kind={reaction.kind} />
																<span>
																	{locale === "en"
																		? reaction.enLabel
																		: reaction.viLabel}
																</span>
																<span
																	data-slot="application-reaction-count"
																	className="font-bold tabular-nums"
																>
																	{count}
																</span>
															</Button>
														)
													})}
												</ButtonGroup>
											</div>

											<Button
												type="button"
												size="xs"
												data-slot="application-to-lesson-btn"
												onClick={() => onOpenConceptLesson(index)}
											>
												{locale === "en"
													? "Practice this topic \u2192"
													: "Luyện bài tập chủ đề này \u2192"}
											</Button>
										</div>
									</div>
								</div>

								<aside className="space-y-5">
									<ComarkTableOfContents
										toc={articleMeta.toc}
										locale={locale}
									/>

									<div className="space-y-2.5 border-l-4 border-border bg-muted/15 p-4 text-sm text-muted-foreground">
										<p className="text-xs font-bold uppercase tracking-wider text-foreground">
											{locale === "en"
												? "Reading Info"
												: "Thông tin bài đọc"}
										</p>
										<div className="flex items-center justify-between">
											<span>
												{locale === "en"
													? "Reading time"
													: "Thời gian đọc"}
											</span>
											<span className="font-bold tabular-nums text-foreground">
												{locale === "en"
													? `${articleMeta.readingTime.minutes} min`
													: `${articleMeta.readingTime.minutes} phút`}
											</span>
										</div>
										<div className="flex items-center justify-between">
											<span>
												{locale === "en" ? "Words" : "Số từ"}
											</span>
											<span className="font-bold tabular-nums text-foreground">
												{articleMeta.readingTime.words}
											</span>
										</div>
										<div className="flex items-center justify-between">
											<span>
												{locale === "en"
													? "Formulas"
													: "Số công thức"}
											</span>
											<span className="font-bold tabular-nums text-foreground">
												{articleMeta.readingTime.mathCount}
											</span>
										</div>
									</div>
								</aside>
							</div>
						</article>
					)
				})()
			) : (
				<div
					data-slot="applications-posts-container"
					data-view-mode={viewMode}
					className={
						viewMode === "grid"
							? "grid gap-5 md:grid-cols-2"
							: "flex flex-col gap-4"
					}
				>
					{filteredPacks.map(({ pack, index }) => {
						const enrichedArticleMarkdown = resolveRealWorldArticleMarkdown(
							pack,
							locale
						)
						const articleMeta = extractComarkArticleMeta(
							enrichedArticleMarkdown
						)
						const reactionState = getReactionStateForConcept(pack.conceptId)

						return (
							<Card
								key={pack.conceptId}
								data-slot="real-world-application-card"
								data-concept-id={pack.conceptId}
							>
								<CardHeader className="space-y-2">
									<div className="flex flex-wrap items-center justify-between gap-2">
										<div className="flex flex-wrap items-center gap-2">
											<Badge variant="secondary">
												{formatSubjectLabel(pack.subject, locale)}
											</Badge>
											<Badge variant="outline">
												{formatGradeOrTrackBadge(pack.gradeOrTrack, locale)}
											</Badge>
											<ComarkReadingTimeBadge
												readingTime={articleMeta.readingTime}
												locale={locale}
											/>
										</div>

										{isAdmin && (
											<Button
												type="button"
												size="xs"
												variant="secondary"
												data-slot="admin-edit-application-post-btn"
												onClick={() => handleStartEditPost(pack)}
											>
												{locale === "en"
													? "Edit"
													: "Chỉnh sửa"}
											</Button>
										)}
									</div>

									<button
										type="button"
										data-slot="application-card-title-btn"
										onClick={() => selectArticleConceptId(pack.conceptId)}
										className="text-left transition-colors hover:text-primary"
									>
										<CardTitle className="text-lg font-bold">
											{pack.title}
										</CardTitle>
									</button>

									<CardDescription className="text-sm">
										{locale === "en"
											? SUBJECT_METHODOLOGY_LABELS_EN[pack.subject]
											: SUBJECT_METHODOLOGY_LABELS[pack.subject]}
									</CardDescription>
								</CardHeader>

								<CardContent className="space-y-3">
									<div
										role="button"
										tabIndex={0}
										data-slot="application-card-summary"
										onClick={() => selectArticleConceptId(pack.conceptId)}
										onKeyDown={(e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.preventDefault()
												selectArticleConceptId(pack.conceptId)
											}
										}}
										className="cursor-pointer space-y-2 border-l-4 border-primary/70 bg-muted/20 p-3.5 transition-colors hover:bg-muted/35"
									>
										<p className="text-base font-semibold text-foreground">
											{pack.realWorldHook.phenomenonQuestion}
										</p>
										<div className="text-sm leading-relaxed text-muted-foreground">
											<ComarkMarkdownRenderer
												markdown={pack.realWorldHook.explanationMarkdown}
												locale={locale}
											/>
										</div>
										<p className="pt-1 text-xs font-medium text-muted-foreground">
											<span className="font-bold text-foreground">
												{locale === "en" ? "Analogy: " : "Ví dụ: "}
											</span>
											{pack.analogyBlock.title}
										</p>
									</div>

									<div className="flex flex-wrap items-center justify-between gap-2 pt-1">
										<ButtonGroup
											aria-label={
												locale === "en"
													? "Quick reactions"
													: "Bình chọn nhanh"
											}
										>
											{REACTION_CATALOG.map((reaction) => {
												const isActive =
													reactionState.userReacted[reaction.kind]
												const count = reactionState.counts[reaction.kind]
												return (
													<Button
														key={reaction.kind}
														type="button"
														size="xs"
														data-slot="application-reaction-btn"
														data-reaction={reaction.kind}
														aria-pressed={isActive}
														variant={isActive ? "default" : "secondary"}
														title={
															locale === "en"
																? reaction.enLabel
																: reaction.viLabel
														}
														onClick={() =>
															handleToggleReaction(
																pack.conceptId,
																reaction.kind
															)
														}
														className="gap-1 tabular-nums"
													>
														<ReactionIcon kind={reaction.kind} />
														<span className="text-[11px] font-bold tabular-nums">
															{count}
														</span>
													</Button>
												)
											})}
										</ButtonGroup>

										<div className="flex flex-wrap items-center gap-2">
											<Button
												type="button"
												size="xs"
												variant="secondary"
												data-slot="open-application-article-btn"
												onClick={() => selectArticleConceptId(pack.conceptId)}
											>
												{locale === "en"
													? "Read article \u2192"
													: "Đọc bài viết \u2192"}
											</Button>
											<Button
												type="button"
												size="xs"
												data-slot="application-to-lesson-btn"
												onClick={() => onOpenConceptLesson(index)}
											>
												{locale === "en"
													? "Practice \u2192"
													: "Luyện bài tập \u2192"}
											</Button>
										</div>
									</div>
								</CardContent>
							</Card>
						)
					})}
				</div>
			)}
		</section>
	)
}
