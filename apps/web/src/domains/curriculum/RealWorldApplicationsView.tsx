import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	formatGradeOrTrackLabel,
	formatSubjectLabel,
	inferEducationStageFromGradeLabel,
	normalizeConceptSearchToken,
	QuestionId,
	resolveRealWorldArticleMarkdown,
	SELECTABLE_STEM_SUBJECTS,
	type Subject,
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
	SubjectIcon
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { Schema } from "effect"
import { Atom } from "effect/reactivity"
import {
	Heart,
	LayoutGrid,
	Lightbulb,
	type LucideIcon,
	Rows2,
	Search,
	Target,
	ThumbsUp
} from "lucide-react"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { type AhademyLocale, useI18n } from "../../i18n"
import { LazyStemMarkdownEditor } from "../../shared/LazyStemMarkdownEditor"
import { SelectOptionsPortal } from "../../shared/SelectOptionsPortal"
import {
	createBrowserIdbStore,
	isBrowserIndexedDbAvailable,
	readBrowserIdbValue,
	registerUserSessionResetHook,
	storageServiceImplementation,
	type UseStore,
	writeBrowserIdbValue
} from "../../shared/storage-service-live"
import { fetchConceptPackByIdFromRpc } from "./atoms"

const APPLICATION_FILTER_SUBJECTS: ReadonlyArray<Subject> =
	SELECTABLE_STEM_SUBJECTS

const ApplicationsViewModeSchema = Schema.Literals(["grid", "stack"])
export type ApplicationsViewMode = typeof ApplicationsViewModeSchema.Type
const decodeApplicationsViewMode = Schema.decodeUnknownOption(
	ApplicationsViewModeSchema
)

export const APPLICATIONS_PREFERENCES_DB_NAME = "ahademy-preferences-db"
export const APPLICATIONS_PREFERENCES_STORE_NAME = "ui-preferences"
export const APPLICATIONS_VIEW_MODE_PREF_KEY = "applications:view-mode"
const APPLICATIONS_VIEW_MODE_LOCAL_STORAGE_KEY =
	"ahademy:preferences:applications-view-mode:v1"

let cachedApplicationsViewMode: ApplicationsViewMode | undefined
let preferencesIdbStore: UseStore | undefined

const ApplicationArticleReactionStateSchema = Schema.Struct({
	counts: Schema.Struct({
		like: Schema.Number,
		love: Schema.Number,
		insightful: Schema.Number,
		helpful: Schema.Number
	}),
	userReacted: Schema.Struct({
		like: Schema.Boolean,
		love: Schema.Boolean,
		insightful: Schema.Boolean,
		helpful: Schema.Boolean
	})
})

const ApplicationReactionsMapSchema = Schema.Record(
	Schema.String,
	ApplicationArticleReactionStateSchema
)

const decodeStoredReactionsMapJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(ApplicationReactionsMapSchema)
)
const encodeStoredReactionsMapJson = Schema.encodeSync(
	Schema.fromJsonString(ApplicationReactionsMapSchema)
)

const applicationReactionsAtom = Atom.make<
	Record<string, ApplicationArticleReactionState> | null
>(null).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:application-reactions")
)

let viewModePreferenceGeneration = 0

registerUserSessionResetHook((registry) => {
	viewModePreferenceGeneration += 1
	cachedApplicationsViewMode = undefined
	registry.set(applicationReactionsAtom, {})
})

function getPreferencesIdbStore(): UseStore | undefined {
	if (!isBrowserIndexedDbAvailable()) {
		return undefined
	}
	if (preferencesIdbStore === undefined) {
		preferencesIdbStore = createBrowserIdbStore(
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
	try {
		const stored = storageServiceImplementation.getItem(
			APPLICATIONS_VIEW_MODE_LOCAL_STORAGE_KEY
		)
		const decoded = decodeApplicationsViewMode(stored)
		if (decoded._tag === "Some") {
			cachedApplicationsViewMode = decoded.value
			return decoded.value
		}
	} catch {
		return "grid"
	}
	return "grid"
}

export async function loadApplicationsViewModePreference(
	customStore?: UseStore | undefined
): Promise<ApplicationsViewMode> {
	const generationAtStart = viewModePreferenceGeneration
	const targetStore = customStore ?? getPreferencesIdbStore()
	if (targetStore !== undefined) {
		try {
			const stored = await readBrowserIdbValue(
				APPLICATIONS_VIEW_MODE_PREF_KEY,
				targetStore
			)
			if (generationAtStart !== viewModePreferenceGeneration) {
				return getCachedApplicationsViewModePreference()
			}
			const decoded = decodeApplicationsViewMode(stored)
			if (decoded._tag === "Some") {
				cachedApplicationsViewMode = decoded.value
				try {
					storageServiceImplementation.setItem(
						APPLICATIONS_VIEW_MODE_LOCAL_STORAGE_KEY,
						decoded.value
					)
				} catch {
					return decoded.value
				}
				return decoded.value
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
	viewModePreferenceGeneration += 1
	cachedApplicationsViewMode = mode
	try {
		storageServiceImplementation.setItem(
			APPLICATIONS_VIEW_MODE_LOCAL_STORAGE_KEY,
			mode
		)
	} catch {
		void 0
	}
	const targetStore = customStore ?? getPreferencesIdbStore()
	if (targetStore !== undefined) {
		try {
			await writeBrowserIdbValue(
				APPLICATIONS_VIEW_MODE_PREF_KEY,
				mode,
				targetStore
			)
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

import { APPLICATION_REACTIONS_STORAGE_KEY } from "./application-storage"

export { APPLICATION_REACTIONS_STORAGE_KEY }

function getDefaultReactionState(): ApplicationArticleReactionState {
	return {
		counts: {
			like: 0,
			love: 0,
			insightful: 0,
			helpful: 0
		},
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
	try {
		const raw = storageServiceImplementation.getItem(
			APPLICATION_REACTIONS_STORAGE_KEY
		)
		if (raw === null || raw.length === 0) {
			return {}
		}
		const decoded = decodeStoredReactionsMapJson(raw)
		return decoded._tag === "Some" ? { ...decoded.value } : {}
	} catch {
		return {}
	}
}

function saveStoredReactionsMap(
	map: Record<string, ApplicationArticleReactionState>
): void {
	try {
		storageServiceImplementation.setItem(
			APPLICATION_REACTIONS_STORAGE_KEY,
			encodeStoredReactionsMapJson(map)
		)
	} catch {
		return
	}
}

const REACTION_CATALOG = [
	{ kind: "helpful", viLabel: "Hữu ích", enLabel: "Helpful" },
	{ kind: "insightful", viLabel: "Sâu sắc", enLabel: "Insightful" },
	{ kind: "like", viLabel: "Thích", enLabel: "Like" },
	{ kind: "love", viLabel: "Yêu thích", enLabel: "Love" }
] as const satisfies ReadonlyArray<{
	readonly kind: ApplicationReactionKind
	readonly viLabel: string
	readonly enLabel: string
}>

const REACTION_ICON_BY_KIND: Readonly<
	Record<ApplicationReactionKind, LucideIcon>
> = {
	like: ThumbsUp,
	love: Heart,
	insightful: Lightbulb,
	helpful: Target
}

function ReactionIcon({ kind }: { readonly kind: ApplicationReactionKind }) {
	const Icon = REACTION_ICON_BY_KIND[kind]
	return <Icon className="size-3.5" aria-hidden="true" />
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

const isConceptPackVisible = (
	pack: ConceptPack,
	isAdmin: boolean
): boolean => isAdmin || pack.status === undefined || pack.status === "published"

const shouldUseFetchedConceptPack = (
	fetched: ConceptPack | undefined,
	basePack: ConceptPack,
	isAdmin: boolean
): fetched is ConceptPack => {
	if (fetched === undefined) {
		return false
	}
	if (!isConceptPackVisible(fetched, isAdmin)) {
		return false
	}
	if (
		(basePack.locale ?? "vi") === "en" &&
		(fetched.locale ?? "vi") !== "en"
	) {
		return false
	}
	return fetched.version >= basePack.version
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
				promptQuestion:
					"Công thức nào xác định đại lượng mục tiêu Y trong thực tế?",
				correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-app-default"),
				distractorRuleNodeIds: []
			},
			{
				_tag: "FormulaOrRuleNode" as const,
				nodeId: BackwardNodeId.makeUnsafe("rule-app-default"),
				formulaLatex: "Y = k \\cdot x",
				explanation:
					"Mô hình tỉ lệ tuyến tính giữa thông số điều khiển x và đầu ra Y.",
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
				"## Cơ chế khoa học",
				"",
				"Tín hiệu đầu vào $x$ được bộ điều khiển quy đổi tuyến tính thành công suất đầu ra $Y$ theo hệ số chuẩn hóa $k$.",
				"",
				"$$",
				"Y = k \\cdot x",
				"$$",
				"",
				"- **Hệ số khuếch đại**: $k = 2.5$",
				"- **Tín hiệu cảm biến đo được**: $x = 4$",
				"",
				"## Phân tích định lượng trong thực tế",
				"",
				"1. **Đo tín hiệu đầu vào** — $x = 4$",
				"2. **Nhân hệ số hiệu chuẩn** — $Y = 2.5 \\times 4 = 10$",
				"",
				"> [!TIP]",
				"> Luôn kiểm tra đơn vị đo của hệ số $k$ trước khi thay số vào mô hình."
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
							promptMarkdown:
								"Cho $k = 2.5$ và $x = 4$. Tính $Y = k \\cdot x$.",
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

interface ApplicationEntry {
	readonly pack: ConceptPack
	readonly index: number
}

interface FetchedPacksState {
	readonly locale: AhademyLocale
	readonly isAdmin: boolean
	readonly byId: Record<string, ConceptPack>
}

function resolveInitialEditorDraft(input: {
	readonly isAdmin: boolean
	readonly defaultCreatePostOpen: boolean
	readonly initialEditingConceptId: string | undefined
	readonly packs: ReadonlyArray<ConceptPack>
	readonly locale: AhademyLocale
}): ApplicationPostDraft | undefined {
	if (!input.isAdmin) {
		return undefined
	}
	if (input.defaultCreatePostOpen) {
		return makeDraftFromPack(
			makeBlankApplicationBasePack("physics"),
			"create",
			input.locale
		)
	}
	if (input.initialEditingConceptId === undefined) {
		return undefined
	}
	const found = input.packs.find(
		(item) => item.conceptId === input.initialEditingConceptId
	)
	return found !== undefined
		? makeDraftFromPack(found, "edit", input.locale)
		: undefined
}

function mergeFetchedConceptPackState(input: {
	readonly prev: FetchedPacksState
	readonly resolved: ConceptPack | undefined
	readonly fallbackPack: ConceptPack | undefined
	readonly selectedArticleConceptId: string
	readonly locale: AhademyLocale
	readonly isAdmin: boolean
}): FetchedPacksState {
	const sameScope =
		input.prev.locale === input.locale && input.prev.isAdmin === input.isAdmin
	const baseById = sameScope ? input.prev.byId : {}
	const invalidResolved =
		input.resolved === undefined ||
		(!input.isAdmin &&
			input.resolved.status !== undefined &&
			input.resolved.status !== "published") ||
		(input.fallbackPack !== undefined &&
			!shouldUseFetchedConceptPack(
				input.resolved,
				input.fallbackPack,
				input.isAdmin
			))

	if (invalidResolved) {
		if (baseById[input.selectedArticleConceptId] === undefined && sameScope) {
			return input.prev
		}
		const nextById = { ...baseById }
		delete nextById[input.selectedArticleConceptId]
		return { locale: input.locale, isAdmin: input.isAdmin, byId: nextById }
	}

	const existing = baseById[input.resolved.conceptId]
	if (
		existing !== undefined &&
		!shouldUseFetchedConceptPack(input.resolved, existing, input.isAdmin)
	) {
		return sameScope
			? input.prev
			: { locale: input.locale, isAdmin: input.isAdmin, byId: baseById }
	}
	return {
		locale: input.locale,
		isAdmin: input.isAdmin,
		byId: {
			...baseById,
			[input.resolved.conceptId]: input.resolved
		}
	}
}

function computeToggledReactionsMap(
	prev: Record<string, ApplicationArticleReactionState>,
	conceptId: string,
	kind: ApplicationReactionKind
): Record<string, ApplicationArticleReactionState> {
	const current = prev[conceptId] ?? getDefaultReactionState()
	const wasReacted = current.userReacted[kind]
	const nextCount = Math.max(0, current.counts[kind] + (wasReacted ? -1 : 1))
	return {
		...prev,
		[conceptId]: {
			counts: {
				...current.counts,
				[kind]: nextCount
			},
			userReacted: {
				...current.userReacted,
				[kind]: !wasReacted
			}
		}
	}
}

function resolveHydratedApplicationEntries(
	packs: ReadonlyArray<ConceptPack>,
	fetchedPacksById: Record<string, ConceptPack>,
	isAdmin: boolean
): ReadonlyArray<ApplicationEntry> {
	return packs
		.map((pack, index) => {
			const fetched = fetchedPacksById[pack.conceptId]
			return {
				pack: shouldUseFetchedConceptPack(fetched, pack, isAdmin)
					? fetched
					: pack,
				index
			}
		})
		.filter((entry) => isConceptPackVisible(entry.pack, isAdmin))
}

function countApplicationSubjects(
	entries: ReadonlyArray<ApplicationEntry>
): Map<Subject, number> {
	const subjectCounts = new Map<Subject, number>()
	for (const entry of entries) {
		subjectCounts.set(
			entry.pack.subject,
			(subjectCounts.get(entry.pack.subject) ?? 0) + 1
		)
	}
	return subjectCounts
}

function filterApplicationEntries(
	entries: ReadonlyArray<ApplicationEntry>,
	selectedSubject: Subject | "all",
	normalizedSearch: string
): ReadonlyArray<ApplicationEntry> {
	return entries.filter((item) => {
		if (selectedSubject !== "all" && item.pack.subject !== selectedSubject) {
			return false
		}
		if (normalizedSearch.length === 0) {
			return true
		}
		return (
			normalizeConceptSearchToken(item.pack.title).includes(normalizedSearch) ||
			normalizeConceptSearchToken(
				item.pack.realWorldHook.phenomenonQuestion
			).includes(normalizedSearch) ||
			normalizeConceptSearchToken(
				item.pack.realWorldHook.explanationMarkdown
			).includes(normalizedSearch)
		)
	})
}

function resolveActiveApplicationArticleEntry(input: {
	readonly selectedArticleConceptId: string | undefined
	readonly packs: ReadonlyArray<ConceptPack>
	readonly fetchedPacksById: Record<string, ConceptPack>
	readonly isAdmin: boolean
}): ApplicationEntry | undefined {
	if (input.selectedArticleConceptId === undefined) {
		return undefined
	}
	const idx = input.packs.findIndex(
		(item) => item.conceptId === input.selectedArticleConceptId
	)
	const fetchedPack = input.fetchedPacksById[input.selectedArticleConceptId]
	const safeStandaloneFetched =
		fetchedPack !== undefined && isConceptPackVisible(fetchedPack, input.isAdmin)
			? fetchedPack
			: undefined
	const basePack = idx >= 0 ? input.packs[idx] : undefined
	if (basePack === undefined) {
		return safeStandaloneFetched !== undefined
			? { pack: safeStandaloneFetched, index: -1 }
			: undefined
	}
	const resolvedPack = shouldUseFetchedConceptPack(
		safeStandaloneFetched,
		basePack,
		input.isAdmin
	)
		? safeStandaloneFetched
		: basePack
	return isConceptPackVisible(resolvedPack, input.isAdmin)
		? { pack: resolvedPack, index: idx }
		: undefined
}

function buildUpdatedConceptPackFromDraft(
	editorDraft: ApplicationPostDraft
): ConceptPack {
	const trimmedTitle =
		editorDraft.title.trim() || editorDraft.basePack.title
	const trimmedGrade =
		editorDraft.gradeOrTrack.trim() || editorDraft.basePack.gradeOrTrack
	return {
		...editorDraft.basePack,
		version:
			editorDraft.mode === "edit"
				? editorDraft.basePack.version + 1
				: editorDraft.basePack.version,
		title: trimmedTitle,
		subject: editorDraft.subject,
		gradeOrTrack: trimmedGrade,
		stage: inferEducationStageFromGradeLabel(trimmedGrade),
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
}

function formatSavedArticleBanner(locale: AhademyLocale, title: string): string {
	return locale === "en"
		? `Saved article "${title}".`
		: `Đã lưu bài viết "${title}".`
}

function buildRelatedApplicationEntries(
	hydratedEntries: ReadonlyArray<ApplicationEntry>,
	pack: ConceptPack
): ReadonlyArray<ApplicationEntry> {
	return hydratedEntries
		.filter((item) => item.pack.conceptId !== pack.conceptId)
		.sort((a, b) => {
			const sameA = a.pack.subject === pack.subject ? 1 : 0
			const sameB = b.pack.subject === pack.subject ? 1 : 0
			return sameB - sameA
		})
		.slice(0, 2)
}

function ApplicationsIndexHeader({
	locale,
	selectedSubject,
	hydratedEntriesCount,
	subjectCounts,
	searchQuery,
	viewMode,
	isAdmin,
	saveStatusBanner,
	onSelectSubject,
	onSearchChange,
	onSelectViewMode,
	onStartCreatePost
}: {
	readonly locale: AhademyLocale
	readonly selectedSubject: Subject | "all"
	readonly hydratedEntriesCount: number
	readonly subjectCounts: Map<Subject, number>
	readonly searchQuery: string
	readonly viewMode: ApplicationsViewMode
	readonly isAdmin: boolean
	readonly saveStatusBanner: string | undefined
	readonly onSelectSubject: (subject: Subject | "all") => void
	readonly onSearchChange: (query: string) => void
	readonly onSelectViewMode: (mode: ApplicationsViewMode) => void
	readonly onStartCreatePost: () => void
}) {
	const { t } = useI18n()

	return (
		<header data-slot="applications-index-header" className="space-y-5">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div className="max-w-2xl space-y-1.5">
					<h1 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
						{t.applications.pageTitle}
					</h1>
					<p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
						{t.applications.pageSubtitle}
					</p>
				</div>

				<div className="ml-auto flex flex-wrap items-center gap-2">
					{isAdmin && (
						<Button
							type="button"
							size="xs"
							variant="default"
							data-slot="admin-add-application-post-btn"
							onClick={onStartCreatePost}
						>
							{t.applications.newArticleButton}
						</Button>
					)}

					<ButtonGroup
						aria-label={t.applications.viewModeAria}
						data-slot="applications-view-mode-switcher"
					>
						<Button
							type="button"
							size="icon"
							data-slot="view-mode-grid-btn"
							aria-label={t.applications.viewGridLabel}
							title={t.applications.viewGridLabel}
							aria-pressed={viewMode === "grid"}
							variant={viewMode === "grid" ? "default" : "secondary"}
							onClick={() => onSelectViewMode("grid")}
						>
							<LayoutGrid
								className="size-4"
								data-slot="view-mode-grid-icon"
								aria-hidden="true"
							/>
						</Button>
						<Button
							type="button"
							size="icon"
							data-slot="view-mode-stack-btn"
							aria-label={t.applications.viewStackLabel}
							title={t.applications.viewStackLabel}
							aria-pressed={viewMode === "stack"}
							variant={viewMode === "stack" ? "default" : "secondary"}
							onClick={() => onSelectViewMode("stack")}
						>
							<Rows2
								className="size-4"
								data-slot="view-mode-stack-icon"
								aria-hidden="true"
							/>
						</Button>
					</ButtonGroup>
				</div>
			</div>

			<div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:border-b sm:border-border/80">
				<div className="relative min-w-0 flex-1">
					<nav
						aria-label={t.applications.breadcrumbRoot}
						data-slot="applications-subject-filter"
						className="flex flex-nowrap items-center gap-x-3.5 overflow-x-auto border-b border-border/80 pr-8 text-sm sm:border-b-0 xl:gap-x-4 xl:pr-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
					>
						<button
							type="button"
							data-slot="applications-subject-tab"
							data-active={selectedSubject === "all" ? "true" : "false"}
							aria-current={selectedSubject === "all" ? "true" : undefined}
							onClick={() => onSelectSubject("all")}
							className={`relative -mb-px inline-flex shrink-0 items-baseline gap-1.5 whitespace-nowrap border-b-2 pt-1 pb-2.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
								selectedSubject === "all"
									? "border-accent-ink text-accent-ink"
									: "border-transparent text-muted-foreground hover:text-foreground"
							}`}
						>
							<span>{t.applications.allSubjects}</span>
							<span className="text-xs tabular-nums opacity-75">
								{hydratedEntriesCount}
							</span>
						</button>
						{APPLICATION_FILTER_SUBJECTS.map((subj) => {
							const count = subjectCounts.get(subj) ?? 0
							const isActive = selectedSubject === subj
							return (
								<button
									key={subj}
									type="button"
									data-slot="applications-subject-tab"
									data-subject={subj}
									data-active={isActive ? "true" : "false"}
									aria-current={isActive ? "true" : undefined}
									onClick={() => onSelectSubject(subj)}
									className={`relative -mb-px inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 pt-1 pb-2.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
										isActive
											? "border-accent-ink text-accent-ink"
											: "border-transparent text-muted-foreground hover:text-foreground"
									}`}
								>
									<SubjectIcon subject={subj} size="xs" />
									<span>{formatSubjectLabel(subj, locale)}</span>
									<span className="text-xs tabular-nums opacity-70">{count}</span>
								</button>
							)
						})}
					</nav>
					<div
						aria-hidden="true"
						data-slot="applications-subject-scroll-fade"
						className="pointer-events-none absolute inset-y-0 right-0 bottom-px w-10 bg-gradient-to-l from-background via-background/85 to-transparent xl:hidden"
					/>
				</div>

				<div className="relative w-full shrink-0 sm:w-52 md:w-56 sm:pb-2">
					<Search
						className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground sm:top-[calc(50%-0.25rem)]"
						aria-hidden="true"
					/>
					<Input
						type="search"
						data-slot="applications-search-input"
						value={searchQuery}
						onChange={(e) => onSearchChange(e.currentTarget.value)}
						placeholder={t.applications.searchPlaceholder}
						className="h-8 pl-8 text-xs"
					/>
				</div>
			</div>

			{saveStatusBanner !== undefined && (
				<div
					data-slot="app-post-save-banner"
					className="border-l-2 border-accent-ink pl-3.5 py-1 text-xs font-medium text-foreground"
				>
					{saveStatusBanner}
				</div>
			)}
		</header>
	)
}

function AdminApplicationPostHeader({
	locale,
	mode,
	onClose
}: {
	readonly locale: AhademyLocale
	readonly mode: ApplicationPostDraft["mode"]
	readonly onClose: () => void
}) {
	const { t } = useI18n()

	return (
		<CardHeader className="space-y-1">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<Badge variant="default">
					{mode === "create"
						? t.applications.newArticleButton
						: t.applications.editArticleButton}
				</Badge>
				<Button
					type="button"
					size="xs"
					variant="ghost"
					data-slot="app-post-cancel-btn"
					onClick={onClose}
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
	)
}

function AdminApplicationPostMetadataFields({
	locale,
	editorDraft,
	onChangeDraft
}: {
	readonly locale: AhademyLocale
	readonly editorDraft: ApplicationPostDraft
	readonly onChangeDraft: (nextDraft: ApplicationPostDraft) => void
}) {
	const { t } = useI18n()

	return (
		<>
			<div className="grid gap-3 md:grid-cols-3">
				<div className="space-y-1">
					<label
						htmlFor="app-post-title-input"
						className="text-xs font-semibold text-foreground"
					>
						{locale === "en" ? "Article Title" : "Tiêu đề bài viết"}
					</label>
					<Input
						id="app-post-title-input"
						data-slot="app-post-title-input"
						value={editorDraft.title}
						onChange={(e) =>
							onChangeDraft({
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
								onChangeDraft({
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
								{formatSubjectLabel(editorDraft.subject, locale)}
							</Select.Value>
							<Select.Icon />
						</Select.Trigger>
						<SelectOptionsPortal
							options={APPLICATION_FILTER_SUBJECTS.map((subj) => ({
								value: subj,
								label: formatSubjectLabel(subj, locale)
							}))}
						/>
					</Select.Root>
				</div>

				<div className="space-y-1">
					<label
						htmlFor="app-post-grade-input"
						className="text-xs font-semibold text-foreground"
					>
						{locale === "en" ? "Grade" : "Khối lớp"}
					</label>
					<Input
						id="app-post-grade-input"
						data-slot="app-post-grade-input"
						value={editorDraft.gradeOrTrack}
						onChange={(e) =>
							onChangeDraft({
								...editorDraft,
								gradeOrTrack: e.currentTarget.value
							})
						}
					/>
				</div>
			</div>

			<div className="space-y-2 rounded bg-muted/35 p-3">
				<label
					htmlFor="app-post-phenomenon-input"
					className="text-xs font-semibold text-foreground"
				>
					{locale === "en" ? "1. Opening Question" : "1. Câu hỏi mở đầu"}
				</label>
				<Input
					id="app-post-phenomenon-input"
					data-slot="app-post-phenomenon-input"
					value={editorDraft.phenomenonQuestion}
					onChange={(e) =>
						onChangeDraft({
							...editorDraft,
							phenomenonQuestion: e.currentTarget.value
						})
					}
				/>

				<p className="block pt-1 text-xs font-semibold text-foreground">
					{locale === "en" ? "Short Summary" : "Tóm tắt ngắn"}
				</p>
				<LazyStemMarkdownEditor
					docId={`app-post-explanation-${editorDraft.basePack.conceptId}`}
					dataSlot="app-post-explanation-textarea"
					variant="composer"
					deferUntilFocus
					locale={locale}
					ariaLabel={t.applications.newArticleButton}
					value={editorDraft.explanationMarkdown}
					onChange={(nextExplanation) =>
						onChangeDraft({
							...editorDraft,
							explanationMarkdown: nextExplanation
						})
					}
					fallbackRows={2}
				/>
			</div>
		</>
	)
}

function AdminApplicationPostArticleFields({
	locale,
	editorDraft,
	onChangeDraft,
	onClose,
	onSave
}: {
	readonly locale: AhademyLocale
	readonly editorDraft: ApplicationPostDraft
	readonly onChangeDraft: (nextDraft: ApplicationPostDraft) => void
	readonly onClose: () => void
	readonly onSave: () => void
}) {
	const { t } = useI18n()

	return (
		<>
			<div className="grid gap-4 lg:grid-cols-2">
				<div className="space-y-1.5">
					<p className="text-xs font-semibold text-foreground">
						{locale === "en" ? "2. Full Article" : "2. Nội dung chi tiết"}
					</p>
					<LazyStemMarkdownEditor
						docId={`app-post-article-${editorDraft.basePack.conceptId}`}
						dataSlot="app-post-article-markdown-textarea"
						variant="document"
						previewMode="comark"
						locale={locale}
						ariaLabel={t.applications.newArticleButton}
						value={editorDraft.articleMarkdown}
						onChange={(nextMarkdown) =>
							onChangeDraft({
								...editorDraft,
								articleMarkdown: nextMarkdown
							})
						}
						fallbackRows={8}
						className="min-h-[14rem]"
					/>
				</div>

				<div className="space-y-1.5">
					<p className="text-xs font-semibold text-foreground">
						{locale === "en" ? "Live Preview" : "Xem trước bài viết"}
					</p>
					<div
						data-slot="app-post-comark-preview"
						className="min-h-[11rem] rounded bg-muted/35 p-3 text-xs text-muted-foreground"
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

			<div className="space-y-2 rounded bg-muted/35 p-3">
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
						onChangeDraft({
							...editorDraft,
							analogyTitle: e.currentTarget.value
						})
					}
				/>

				<p className="block pt-1 text-xs font-semibold text-foreground">
					{locale === "en" ? "Analogy Explanation" : "Giải thích ví dụ"}
				</p>
				<LazyStemMarkdownEditor
					docId={`app-post-analogy-${editorDraft.basePack.conceptId}`}
					dataSlot="app-post-analogy-markdown-textarea"
					variant="composer"
					deferUntilFocus
					locale={locale}
					ariaLabel={t.community.everydayAnalogyLabel}
					value={editorDraft.analogyMarkdown}
					onChange={(nextAnalogy) =>
						onChangeDraft({
							...editorDraft,
							analogyMarkdown: nextAnalogy
						})
					}
					fallbackRows={2}
				/>
			</div>

			<div className="flex flex-wrap items-center justify-end gap-2">
				<Button
					type="button"
					size="xs"
					variant="secondary"
					onClick={onClose}
				>
					{locale === "en" ? "Cancel" : "Hủy"}
				</Button>
				<Button
					type="button"
					size="xs"
					variant="default"
					data-slot="app-post-save-btn"
					onClick={onSave}
				>
					{locale === "en" ? "Save Article" : "Lưu bài viết"}
				</Button>
			</div>
		</>
	)
}

function AdminApplicationPostEditor({
	locale,
	editorDraft,
	onChangeDraft,
	onClose,
	onSave
}: {
	readonly locale: AhademyLocale
	readonly editorDraft: ApplicationPostDraft
	readonly onChangeDraft: (nextDraft: ApplicationPostDraft) => void
	readonly onClose: () => void
	readonly onSave: () => void
}) {
	return (
		<Card data-slot="admin-application-post-editor">
			<AdminApplicationPostHeader
				locale={locale}
				mode={editorDraft.mode}
				onClose={onClose}
			/>
			<CardContent className="space-y-4">
				<AdminApplicationPostMetadataFields
					locale={locale}
					editorDraft={editorDraft}
					onChangeDraft={onChangeDraft}
				/>
				<AdminApplicationPostArticleFields
					locale={locale}
					editorDraft={editorDraft}
					onChangeDraft={onChangeDraft}
					onClose={onClose}
					onSave={onSave}
				/>
			</CardContent>
		</Card>
	)
}

function ApplicationArticleReactionsBar({
	locale,
	pack,
	index,
	reactionState,
	onToggleReaction,
	onOpenConceptLesson
}: {
	readonly locale: AhademyLocale
	readonly pack: ConceptPack
	readonly index: number
	readonly reactionState: ApplicationArticleReactionState
	readonly onToggleReaction: (
		conceptId: string,
		kind: ApplicationReactionKind
	) => void
	readonly onOpenConceptLesson: (
		conceptIndex: number,
		conceptId?: ConceptId
	) => void
}) {
	const { t } = useI18n()
	const hasUserReacted = REACTION_CATALOG.some(
		(item) => reactionState.userReacted[item.kind]
	)

	return (
		<footer
			data-slot="application-reactions-bar"
			className="space-y-5 border-t border-border/70 pt-6"
		>
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="space-y-0.5">
					<p className="text-sm font-medium text-foreground">
						{t.applications.reactionPrompt}
					</p>
					<div aria-live="polite" className="min-h-0">
						{hasUserReacted ? (
							<p
								data-slot="application-reaction-thanks"
								className="text-xs font-medium text-accent-ink"
							>
								{t.applications.reactionThanks}
							</p>
						) : null}
					</div>
				</div>

				<div
					role="group"
					aria-label={t.applications.reactionPrompt}
					className="flex flex-wrap items-center gap-1.5"
				>
					{REACTION_CATALOG.map((reaction) => {
						const isActive = reactionState.userReacted[reaction.kind]
						const count = reactionState.counts[reaction.kind]
						return (
							<Button
								key={reaction.kind}
								type="button"
								size="sm"
								variant="outline"
								data-slot="application-reaction-btn"
								data-reaction={reaction.kind}
								aria-pressed={isActive}
								onClick={() => onToggleReaction(pack.conceptId, reaction.kind)}
								className={
									isActive
										? "gap-1.5 rounded-full border-primary-border bg-primary/15 px-3 text-xs font-semibold tabular-nums text-accent-ink hover:not-disabled:bg-primary/20 hover:not-disabled:text-accent-ink"
										: "gap-1.5 rounded-full border-border/85 bg-background px-3 text-xs font-medium tabular-nums text-muted-foreground hover:not-disabled:border-primary-border/60 hover:not-disabled:bg-muted/45 hover:not-disabled:text-foreground"
								}
							>
								<ReactionIcon kind={reaction.kind} />
								<span>
									{locale === "en" ? reaction.enLabel : reaction.viLabel}
								</span>
								{count > 0 ? (
									<span
										data-slot="application-reaction-count"
										className="ml-0.5 font-semibold tabular-nums"
									>
										{count}
									</span>
								) : null}
							</Button>
						)
					})}
				</div>
			</div>

			<div
				data-slot="application-practice-handoff"
				className="flex flex-col gap-4 rounded border border-border/80 bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5"
			>
				<div className="min-w-0 space-y-1">
					<div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
						<span className="inline-flex items-center gap-1.5 font-semibold text-accent-ink">
							<SubjectIcon subject={pack.subject} size="xs" />
							<span>{formatSubjectLabel(pack.subject, locale)}</span>
						</span>
						<span aria-hidden="true">·</span>
						<span>{formatGradeOrTrackLabel(pack.gradeOrTrack, locale)}</span>
						<span aria-hidden="true">·</span>
						<span>{t.applications.practiceBandEyebrow}</span>
					</div>
					<p className="font-serif text-lg font-bold leading-snug text-foreground">
						{pack.title}
					</p>
					<p className="text-xs leading-relaxed text-muted-foreground">
						{t.applications.practiceBandDescription}
					</p>
				</div>

				<div className="shrink-0">
					<Button
						type="button"
						size="md"
						data-slot="application-to-lesson-btn"
						onClick={() => onOpenConceptLesson(index, pack.conceptId)}
					>
						{t.applications.practiceTopicFull}
					</Button>
				</div>
			</div>
		</footer>
	)
}

function ApplicationRelatedStoriesSection({
	locale,
	relatedEntries,
	onSelectArticle
}: {
	readonly locale: AhademyLocale
	readonly relatedEntries: ReadonlyArray<ApplicationEntry>
	readonly onSelectArticle: (conceptId: ConceptId) => void
}) {
	const { t } = useI18n()

	return (
		<section
			aria-label={t.applications.nextStoryHeading}
			data-slot="application-next-stories"
			className="space-y-4 border-t border-border/70 pt-7"
		>
			<h2 className="font-serif text-xl font-bold text-foreground">
				{t.applications.nextStoryHeading}
			</h2>
			<div className="grid gap-4 sm:grid-cols-2">
				{relatedEntries.map(({ pack: relatedPack }) => (
					<button
						key={relatedPack.conceptId}
						type="button"
						onClick={() => onSelectArticle(relatedPack.conceptId)}
						className="group space-y-2 rounded border border-border/75 bg-card p-5 text-left transition-colors hover:border-accent-ink/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<div className="flex items-center gap-1.5 text-xs font-semibold text-accent-ink">
							<SubjectIcon subject={relatedPack.subject} size="xs" />
							<span>{formatSubjectLabel(relatedPack.subject, locale)}</span>
						</div>
						<p className="text-sm font-semibold leading-snug text-foreground group-hover:text-accent-ink">
							{relatedPack.title}
						</p>
						<p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
							{relatedPack.realWorldHook.phenomenonQuestion}
						</p>
					</button>
				))}
			</div>
		</section>
	)
}

function ApplicationFullArticleView({
	entry,
	locale,
	isAdmin,
	saveStatusBanner,
	reactionState,
	relatedEntries,
	onBackToList,
	onStartEditPost,
	onToggleReaction,
	onOpenConceptLesson,
	onSelectArticle
}: {
	readonly entry: ApplicationEntry
	readonly locale: AhademyLocale
	readonly isAdmin: boolean
	readonly saveStatusBanner: string | undefined
	readonly reactionState: ApplicationArticleReactionState
	readonly relatedEntries: ReadonlyArray<ApplicationEntry>
	readonly onBackToList: () => void
	readonly onStartEditPost: (pack: ConceptPack) => void
	readonly onToggleReaction: (
		conceptId: string,
		kind: ApplicationReactionKind
	) => void
	readonly onOpenConceptLesson: (
		conceptIndex: number,
		conceptId?: ConceptId
	) => void
	readonly onSelectArticle: (conceptId: ConceptId) => void
}) {
	const { t } = useI18n()
	const { pack, index } = entry
	const enrichedArticleMarkdown = resolveRealWorldArticleMarkdown(pack, locale)
	const articleMeta = extractComarkArticleMeta(enrichedArticleMarkdown)

	return (
		<article
			data-slot="application-full-page-article"
			data-concept-id={pack.conceptId}
			className="min-w-0 space-y-8"
		>
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4 text-xs">
				<div className="flex min-w-0 flex-wrap items-center gap-2">
					<button
						type="button"
						data-slot="back-to-applications-list-btn"
						onClick={onBackToList}
						className="font-semibold text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						{t.applications.backToList}
					</button>
					<span className="text-muted-foreground/70" aria-hidden="true">
						/
					</span>
					<span className="inline-flex items-center gap-1.5 font-medium text-foreground/85">
						<SubjectIcon subject={pack.subject} size="xs" />
						<span>{formatSubjectLabel(pack.subject, locale)}</span>
					</span>
					<span className="text-muted-foreground/70" aria-hidden="true">
						·
					</span>
					<span className="font-medium text-muted-foreground">
						{formatGradeOrTrackLabel(pack.gradeOrTrack, locale)}
					</span>
				</div>

				<div className="flex flex-wrap items-center gap-3">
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
							onClick={() => onStartEditPost(pack)}
						>
							{t.applications.editArticleButton}
						</Button>
					)}
				</div>
			</div>

			{saveStatusBanner !== undefined && (
				<div
					data-slot="app-post-save-banner"
					className="border-l-2 border-accent-ink pl-3.5 py-1 text-xs font-medium text-foreground"
				>
					{saveStatusBanner}
				</div>
			)}

			<div className="grid min-w-0 gap-12 lg:grid-cols-[minmax(0,42rem)_15rem] lg:justify-between">
				<div className="min-w-0 max-w-[65ch] space-y-8">
					<header className="space-y-5 border-b border-border/70 pb-7">
						<h1 className="font-serif text-3xl font-bold leading-[1.24] tracking-[-0.015em] text-foreground sm:text-[2.4rem] sm:leading-[1.18]">
							{pack.title}
						</h1>

						<div className="space-y-3">
							<p className="text-lg font-medium leading-[1.58] text-foreground/95 [text-wrap:pretty] sm:text-[1.22rem]">
								{pack.realWorldHook.phenomenonQuestion}
							</p>
							<ComarkMarkdownRenderer
								markdown={pack.realWorldHook.explanationMarkdown}
								locale={locale}
								className="min-w-0 max-w-full space-y-3 break-words text-[1.03125rem] leading-[1.82] text-muted-foreground"
							/>
						</div>
					</header>

					<div data-slot="real-world-enriched-article" className="min-w-0">
						<ComarkMarkdownRenderer
							markdown={enrichedArticleMarkdown}
							locale={locale}
						/>
					</div>

					<section
						aria-label={t.applications.everydayAnalogy}
						className="space-y-2.5 rounded border border-border/70 bg-paper-warm px-6 py-5"
					>
						<p className="text-xs font-semibold text-accent-ink">
							{t.applications.everydayAnalogy}
						</p>
						<h3 className="font-serif text-lg font-bold leading-snug text-foreground">
							{pack.analogyBlock.title}
						</h3>
						<ComarkMarkdownRenderer
							markdown={pack.analogyBlock.bodyMarkdown}
							locale={locale}
							className="min-w-0 max-w-full space-y-2.5 break-words text-[0.985rem] leading-[1.78] text-foreground/85"
						/>
					</section>

					<ApplicationArticleReactionsBar
						locale={locale}
						pack={pack}
						index={index}
						reactionState={reactionState}
						onToggleReaction={onToggleReaction}
						onOpenConceptLesson={onOpenConceptLesson}
					/>

					{relatedEntries.length > 0 ? (
						<ApplicationRelatedStoriesSection
							locale={locale}
							relatedEntries={relatedEntries}
							onSelectArticle={onSelectArticle}
						/>
					) : null}
				</div>

				<aside className="hidden lg:block">
					<div className="sticky top-24">
						<ComarkTableOfContents toc={articleMeta.toc} locale={locale} />
					</div>
				</aside>
			</div>
		</article>
	)
}

function ApplicationsEmptyState({
	onReset
}: {
	readonly onReset: () => void
}) {
	const { t } = useI18n()

	return (
		<div
			data-slot="applications-empty-state"
			className="flex flex-col items-start gap-3 rounded bg-paper-warm px-6 py-10 sm:flex-row sm:items-center sm:justify-between"
		>
			<div className="max-w-lg space-y-1">
				<h2 className="font-serif text-xl font-bold text-foreground">
					{t.applications.emptyTitle}
				</h2>
				<p className="text-sm text-muted-foreground">
					{t.applications.emptyDescription}
				</p>
			</div>
			<Button
				type="button"
				size="sm"
				variant="secondary"
				data-slot="applications-empty-reset-btn"
				onClick={onReset}
			>
				{t.applications.emptyReset}
			</Button>
		</div>
	)
}

function FeaturedApplicationCard({
	entry,
	locale,
	isAdmin,
	onStartEditPost,
	onSelectArticle,
	onOpenConceptLesson
}: {
	readonly entry: ApplicationEntry
	readonly locale: AhademyLocale
	readonly isAdmin: boolean
	readonly onStartEditPost: (pack: ConceptPack) => void
	readonly onSelectArticle: (conceptId: ConceptId) => void
	readonly onOpenConceptLesson: (
		conceptIndex: number,
		conceptId?: ConceptId
	) => void
}) {
	const { t } = useI18n()
	const { pack, index } = entry
	const enrichedArticleMarkdown = resolveRealWorldArticleMarkdown(pack, locale)
	const articleMeta = extractComarkArticleMeta(enrichedArticleMarkdown)

	return (
		<article
			data-slot="real-world-application-card"
			data-featured="true"
			data-concept-id={pack.conceptId}
			className="space-y-4 rounded border border-border/80 bg-paper-warm p-6 sm:p-8"
		>
			<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
				<div className="flex flex-wrap items-center gap-2.5">
					<span className="font-semibold uppercase tracking-wider text-accent-ink">
						{t.applications.featuredLabel}
					</span>
					<span className="text-muted-foreground" aria-hidden="true">
						•
					</span>
					<span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
						<SubjectIcon subject={pack.subject} size="sm" />
						<span>{formatSubjectLabel(pack.subject, locale)}</span>
					</span>
					<span className="text-muted-foreground" aria-hidden="true">
						•
					</span>
					<span className="text-muted-foreground">
						{formatGradeOrTrackLabel(pack.gradeOrTrack, locale)}
					</span>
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
						onClick={() => onStartEditPost(pack)}
					>
						{t.applications.editArticleButton}
					</Button>
				)}
			</div>

			<h2 className="max-w-3xl font-serif text-2xl font-bold leading-snug tracking-tight text-foreground sm:text-3xl">
				<button
					type="button"
					data-slot="application-card-title-btn"
					onClick={() => onSelectArticle(pack.conceptId)}
					className="block text-left transition-colors hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{pack.title}
				</button>
			</h2>

			<div
				role="button"
				tabIndex={0}
				data-slot="application-card-summary"
				onClick={() => onSelectArticle(pack.conceptId)}
				onKeyDown={(e) => {
					if (e.key === "Enter" || e.key === " ") {
						e.preventDefault()
						onSelectArticle(pack.conceptId)
					}
				}}
				className="max-w-3xl cursor-pointer space-y-2 text-sm leading-relaxed text-foreground/85 sm:text-base"
			>
				<p className="font-semibold text-foreground">
					{pack.realWorldHook.phenomenonQuestion}
				</p>
				<div className="line-clamp-2 text-muted-foreground">
					<ComarkMarkdownRenderer
						markdown={pack.realWorldHook.explanationMarkdown}
						locale={locale}
					/>
				</div>
			</div>

			<div className="flex flex-wrap items-center gap-4 pt-2">
				<Button
					type="button"
					size="sm"
					variant="default"
					data-slot="open-application-article-btn"
					onClick={() => onSelectArticle(pack.conceptId)}
				>
					{t.applications.readStory}
				</Button>
				<button
					type="button"
					data-slot="application-to-lesson-btn"
					onClick={() => onOpenConceptLesson(index, pack.conceptId)}
					className="inline-flex items-center gap-1 text-xs font-semibold text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<span>{t.applications.practiceTopic}</span>
				</button>
			</div>
		</article>
	)
}

function ApplicationSummaryCard({
	entry,
	locale,
	isAdmin,
	onStartEditPost,
	onSelectArticle,
	onOpenConceptLesson
}: {
	readonly entry: ApplicationEntry
	readonly locale: AhademyLocale
	readonly isAdmin: boolean
	readonly onStartEditPost: (pack: ConceptPack) => void
	readonly onSelectArticle: (conceptId: ConceptId) => void
	readonly onOpenConceptLesson: (
		conceptIndex: number,
		conceptId?: ConceptId
	) => void
}) {
	const { t } = useI18n()
	const { pack, index } = entry
	const enrichedArticleMarkdown = resolveRealWorldArticleMarkdown(pack, locale)
	const articleMeta = extractComarkArticleMeta(enrichedArticleMarkdown)

	return (
		<article
			data-slot="real-world-application-card"
			data-concept-id={pack.conceptId}
			className="group flex flex-col justify-between gap-4 rounded border border-border/80 bg-card p-6 transition-colors hover:border-accent-ink/70"
		>
			<div className="space-y-3">
				<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
					<div className="flex flex-wrap items-center gap-2">
						<span className="inline-flex items-center gap-1.5 font-semibold text-accent-ink">
							<SubjectIcon subject={pack.subject} size="sm" />
							<span>{formatSubjectLabel(pack.subject, locale)}</span>
						</span>
						<span className="text-muted-foreground" aria-hidden="true">
							·
						</span>
						<span className="text-muted-foreground">
							{formatGradeOrTrackLabel(pack.gradeOrTrack, locale)}
						</span>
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
							onClick={() => onStartEditPost(pack)}
						>
							{t.applications.editArticleButton}
						</Button>
					)}
				</div>

				<h2 className="font-serif text-xl font-bold leading-snug tracking-tight text-foreground">
					<button
						type="button"
						data-slot="application-card-title-btn"
						onClick={() => onSelectArticle(pack.conceptId)}
						className="block text-left transition-colors group-hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						{pack.title}
					</button>
				</h2>

				<div
					role="button"
					tabIndex={0}
					data-slot="application-card-summary"
					onClick={() => onSelectArticle(pack.conceptId)}
					onKeyDown={(e) => {
						if (e.key === "Enter" || e.key === " ") {
							e.preventDefault()
							onSelectArticle(pack.conceptId)
						}
					}}
					className="cursor-pointer space-y-1.5 text-sm leading-relaxed text-muted-foreground"
				>
					<p className="font-medium text-foreground/90">
						{pack.realWorldHook.phenomenonQuestion}
					</p>
					<p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
						{pack.analogyBlock.title}
					</p>
				</div>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5 text-xs">
				<button
					type="button"
					data-slot="open-application-article-btn"
					onClick={() => onSelectArticle(pack.conceptId)}
					className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<span>{t.applications.readStory}</span>
				</button>
				<button
					type="button"
					data-slot="application-to-lesson-btn"
					onClick={() => onOpenConceptLesson(index, pack.conceptId)}
					className="font-medium text-muted-foreground transition-colors hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{t.applications.practiceTopic}
				</button>
			</div>
		</article>
	)
}

function ApplicationsCatalogSection({
	viewMode,
	featuredEntry,
	gridEntries,
	locale,
	isAdmin,
	onStartEditPost,
	onSelectArticle,
	onOpenConceptLesson
}: {
	readonly viewMode: ApplicationsViewMode
	readonly featuredEntry: ApplicationEntry | undefined
	readonly gridEntries: ReadonlyArray<ApplicationEntry>
	readonly locale: AhademyLocale
	readonly isAdmin: boolean
	readonly onStartEditPost: (pack: ConceptPack) => void
	readonly onSelectArticle: (conceptId: ConceptId) => void
	readonly onOpenConceptLesson: (
		conceptIndex: number,
		conceptId?: ConceptId
	) => void
}) {
	return (
		<div className="space-y-6">
			{featuredEntry !== undefined ? (
				<FeaturedApplicationCard
					entry={featuredEntry}
					locale={locale}
					isAdmin={isAdmin}
					onStartEditPost={onStartEditPost}
					onSelectArticle={onSelectArticle}
					onOpenConceptLesson={onOpenConceptLesson}
				/>
			) : null}

			<div
				data-slot="applications-posts-container"
				data-view-mode={viewMode}
				className={
					viewMode === "grid"
						? "grid gap-6 md:grid-cols-2"
						: "flex flex-col gap-4"
				}
			>
				{gridEntries.map((entry) => (
					<ApplicationSummaryCard
						key={entry.pack.conceptId}
						entry={entry}
						locale={locale}
						isAdmin={isAdmin}
						onStartEditPost={onStartEditPost}
						onSelectArticle={onSelectArticle}
						onOpenConceptLesson={onOpenConceptLesson}
					/>
				))}
			</div>
		</div>
	)
}

function resolveScopedFetchedPacksById(
	state: FetchedPacksState,
	locale: AhademyLocale,
	isAdmin: boolean
): Record<string, ConceptPack> {
	return state.locale === locale && state.isAdmin === isAdmin ? state.byId : {}
}

function mergeSavedConceptPackState(input: {
	readonly prev: FetchedPacksState
	readonly nextPack: ConceptPack
	readonly locale: AhademyLocale
	readonly isAdmin: boolean
}): FetchedPacksState {
	const baseById = resolveScopedFetchedPacksById(
		input.prev,
		input.locale,
		input.isAdmin
	)
	return {
		locale: input.locale,
		isAdmin: input.isAdmin,
		byId: {
			...baseById,
			[input.nextPack.conceptId]: input.nextPack
		}
	}
}

function partitionCatalogEntries(input: {
	readonly activeArticleEntry: ApplicationEntry | undefined
	readonly viewMode: ApplicationsViewMode
	readonly selectedSubject: Subject | "all"
	readonly normalizedSearch: string
	readonly filteredPacks: ReadonlyArray<ApplicationEntry>
}): {
	readonly featuredEntry: ApplicationEntry | undefined
	readonly gridEntries: ReadonlyArray<ApplicationEntry>
} {
	const showFeaturedHero =
		input.activeArticleEntry === undefined &&
		input.viewMode === "grid" &&
		input.selectedSubject === "all" &&
		input.normalizedSearch.length === 0 &&
		input.filteredPacks.length >= 2

	return {
		featuredEntry: showFeaturedHero ? input.filteredPacks[0] : undefined,
		gridEntries: showFeaturedHero
			? input.filteredPacks.slice(1)
			: input.filteredPacks
	}
}

function ApplicationsMainBody({
	activeArticleEntry,
	filteredPacks,
	hydratedEntries,
	viewMode,
	featuredEntry,
	gridEntries,
	locale,
	isAdmin,
	saveStatusBanner,
	reactionsByConceptId,
	onBackToList,
	onStartEditPost,
	onToggleReaction,
	onOpenConceptLesson,
	onSelectArticle,
	onResetFilters
}: {
	readonly activeArticleEntry: ApplicationEntry | undefined
	readonly filteredPacks: ReadonlyArray<ApplicationEntry>
	readonly hydratedEntries: ReadonlyArray<ApplicationEntry>
	readonly viewMode: ApplicationsViewMode
	readonly featuredEntry: ApplicationEntry | undefined
	readonly gridEntries: ReadonlyArray<ApplicationEntry>
	readonly locale: AhademyLocale
	readonly isAdmin: boolean
	readonly saveStatusBanner: string | undefined
	readonly reactionsByConceptId: Record<string, ApplicationArticleReactionState>
	readonly onBackToList: () => void
	readonly onStartEditPost: (pack: ConceptPack) => void
	readonly onToggleReaction: (
		conceptId: string,
		kind: ApplicationReactionKind
	) => void
	readonly onOpenConceptLesson: (
		conceptIndex: number,
		conceptId?: ConceptId
	) => void
	readonly onSelectArticle: (conceptId: ConceptId) => void
	readonly onResetFilters: () => void
}) {
	if (activeArticleEntry !== undefined) {
		return (
			<ApplicationFullArticleView
				entry={activeArticleEntry}
				locale={locale}
				isAdmin={isAdmin}
				saveStatusBanner={saveStatusBanner}
				reactionState={
					reactionsByConceptId[activeArticleEntry.pack.conceptId] ??
					getDefaultReactionState()
				}
				relatedEntries={buildRelatedApplicationEntries(
					hydratedEntries,
					activeArticleEntry.pack
				)}
				onBackToList={onBackToList}
				onStartEditPost={onStartEditPost}
				onToggleReaction={onToggleReaction}
				onOpenConceptLesson={onOpenConceptLesson}
				onSelectArticle={onSelectArticle}
			/>
		)
	}
	if (filteredPacks.length === 0) {
		return <ApplicationsEmptyState onReset={onResetFilters} />
	}
	return (
		<ApplicationsCatalogSection
			viewMode={viewMode}
			featuredEntry={featuredEntry}
			gridEntries={gridEntries}
			locale={locale}
			isAdmin={isAdmin}
			onStartEditPost={onStartEditPost}
			onSelectArticle={onSelectArticle}
			onOpenConceptLesson={onOpenConceptLesson}
		/>
	)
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
	readonly onOpenConceptLesson: (
		conceptIndex: number,
		conceptId?: ConceptId
	) => void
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
	const { t } = useI18n()
	const [selectedSubject, setSelectedSubject] = useState<Subject | "all">("all")
	const searchQueryAtom = useMemo(() => Atom.make(""), [])
	const [searchQuery, setSearchQuery] = useAtom(searchQueryAtom)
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
		if (nextArticleId === selectedArticleConceptId) {
			return
		}
		if (onNavigateArticle !== undefined) {
			onNavigateArticle(nextArticleId)
			return
		}
		setSelectedArticleConceptIdState(nextArticleId)
	}
	const [fetchedPacksState, setFetchedPacksState] = useState<FetchedPacksState>(
		() => ({ locale, isAdmin, byId: {} })
	)
	const fetchedPacksById = resolveScopedFetchedPacksById(
		fetchedPacksState,
		locale,
		isAdmin
	)
	const [storedReactionsAtomValue, setStoredReactionsAtomValue] = useAtom(
		applicationReactionsAtom
	)
	const reactionsByConceptId = useMemo(
		() => storedReactionsAtomValue ?? loadStoredReactionsMap(),
		[storedReactionsAtomValue]
	)

	const [editorDraft, setEditorDraft] = useState<
		ApplicationPostDraft | undefined
	>(() =>
		resolveInitialEditorDraft({
			isAdmin,
			defaultCreatePostOpen,
			initialEditingConceptId,
			packs,
			locale
		})
	)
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

	const packsRef = useRef(packs)
	useLayoutEffect(() => {
		packsRef.current = packs
	})

	useEffect(() => {
		if (selectedArticleConceptId === undefined) {
			return
		}
		let cancelled = false
		const fallbackPack = packsRef.current.find(
			(item) => item.conceptId === selectedArticleConceptId
		)
		void fetchConceptPackByIdFromRpc(
			selectedArticleConceptId,
			fallbackPack,
			undefined,
			isAdmin
		).then((resolved) => {
			if (!cancelled) {
				setFetchedPacksState((prev) =>
					mergeFetchedConceptPackState({
						prev,
						resolved,
						fallbackPack,
						selectedArticleConceptId,
						locale,
						isAdmin
					})
				)
			}
		})
		return () => {
			cancelled = true
		}
	}, [selectedArticleConceptId, locale, isAdmin])

	const handleToggleReaction = (
		conceptId: string,
		kind: ApplicationReactionKind
	) => {
		setStoredReactionsAtomValue((prevAtomValue) => {
			const nextMap = computeToggledReactionsMap(
				prevAtomValue ?? loadStoredReactionsMap(),
				conceptId,
				kind
			)
			saveStoredReactionsMap(nextMap)
			return nextMap
		})
	}

	const hydratedEntries = resolveHydratedApplicationEntries(
		packs,
		fetchedPacksById,
		isAdmin
	)
	const subjectCounts = countApplicationSubjects(hydratedEntries)
	const normalizedSearch = normalizeConceptSearchToken(searchQuery)
	const filteredPacks = filterApplicationEntries(
		hydratedEntries,
		selectedSubject,
		normalizedSearch
	)
	const activeArticleEntry = resolveActiveApplicationArticleEntry({
		selectedArticleConceptId,
		packs,
		fetchedPacksById,
		isAdmin
	})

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
		if (!isAdmin || editorDraft === undefined) {
			return
		}
		const nextPack = buildUpdatedConceptPackFromDraft(editorDraft)
		setFetchedPacksState((prev) =>
			mergeSavedConceptPackState({ prev, nextPack, locale, isAdmin })
		)
		onSaveConceptPack?.(nextPack)
		setSaveStatusBanner(formatSavedArticleBanner(locale, nextPack.title))
		setEditorDraft(undefined)
	}

	const { featuredEntry, gridEntries } = partitionCatalogEntries({
		activeArticleEntry,
		viewMode,
		selectedSubject,
		normalizedSearch,
		filteredPacks
	})

	return (
		<section
			aria-label={t.applications.breadcrumbRoot}
			data-slot="real-world-applications-screen"
			className="min-w-0 w-full space-y-8"
		>
			{activeArticleEntry === undefined ? (
				<ApplicationsIndexHeader
					locale={locale}
					selectedSubject={selectedSubject}
					hydratedEntriesCount={hydratedEntries.length}
					subjectCounts={subjectCounts}
					searchQuery={searchQuery}
					viewMode={viewMode}
					isAdmin={isAdmin}
					saveStatusBanner={saveStatusBanner}
					onSelectSubject={(subject) => {
						setSelectedSubject(subject)
						selectArticleConceptId(undefined)
					}}
					onSearchChange={setSearchQuery}
					onSelectViewMode={handleSelectViewMode}
					onStartCreatePost={handleStartCreatePost}
				/>
			) : null}

			{isAdmin && editorDraft !== undefined && (
				<AdminApplicationPostEditor
					locale={locale}
					editorDraft={editorDraft}
					onChangeDraft={setEditorDraft}
					onClose={() => setEditorDraft(undefined)}
					onSave={handleSavePostDraft}
				/>
			)}

			<ApplicationsMainBody
				activeArticleEntry={activeArticleEntry}
				filteredPacks={filteredPacks}
				hydratedEntries={hydratedEntries}
				viewMode={viewMode}
				featuredEntry={featuredEntry}
				gridEntries={gridEntries}
				locale={locale}
				isAdmin={isAdmin}
				saveStatusBanner={saveStatusBanner}
				reactionsByConceptId={reactionsByConceptId}
				onBackToList={() => selectArticleConceptId(undefined)}
				onStartEditPost={handleStartEditPost}
				onToggleReaction={handleToggleReaction}
				onOpenConceptLesson={onOpenConceptLesson}
				onSelectArticle={selectArticleConceptId}
				onResetFilters={() => {
					setSelectedSubject("all")
					setSearchQuery("")
				}}
			/>
		</section>
	)
}
