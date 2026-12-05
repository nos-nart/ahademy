import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	type ConceptPublicationStatus,
	type CurriculumStream,
	formatSubjectLabel,
	type InformaticsTrack,
	type PracticeDifficulty,
	type PracticeExercise,
	type ProblemType,
	QuestionId,
	SELECTABLE_STEM_SUBJECTS,
	type SolutionMethod,
	type Subject,
	SUBJECT_VI_LABELS,
	validateConceptPackDeep
} from "@ahademy/domain"
import {
	Badge,
	type BadgeProps,
	Button,
	Input,
	Select,
	Skeleton,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { Effect, Exit } from "effect"
import { Atom } from "effect/reactivity"
import { Check, ExternalLink, Plus, Trash2, X } from "lucide-react"
import { memo, useCallback, useDeferredValue, useMemo, useRef } from "react"
import { AdminLessonsCatalogView } from "./domains/admin/AdminLessonsCatalogView"
import {
	ConceptPackJsonPreview,
	type JsonPreviewResolution,
	resolveConceptPackJsonPreview
} from "./domains/admin/ConceptPackJsonPreview"
import { useI18n } from "./i18n"
import { LazyJsonCodeEditor } from "./shared/LazyJsonCodeEditor"
import { LazyStemMarkdownEditor } from "./shared/LazyStemMarkdownEditor"

const ALL_SUBJECTS: ReadonlyArray<Subject> = SELECTABLE_STEM_SUBJECTS

const STATUS_BADGE_VARIANTS: Readonly<
	Record<ConceptPublicationStatus, NonNullable<BadgeProps["variant"]>>
> = {
	published: "success",
	draft: "warning",
	archived: "subtle"
}

const encodeConceptPackJson = (pack: ConceptPack): string => JSON.stringify(pack, null, 2)

function makeDefaultBackwardTree() {
	return {
		goalNodeId: BackwardNodeId.makeUnsafe("goal-default"),
		nodes: [
			{
				_tag: "GoalNode" as const,
				nodeId: BackwardNodeId.makeUnsafe("goal-default"),
				targetSymbol: "X",
				promptQuestion: "Công thức nào dùng để tìm đại lượng mục tiêu X?",
				correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-default"),
				distractorRuleNodeIds: []
			},
			{
				_tag: "FormulaOrRuleNode" as const,
				nodeId: BackwardNodeId.makeUnsafe("rule-default"),
				formulaLatex: "X = a \\times b",
				explanation: "Áp dụng công thức cơ bản.",
				requiredNodeIds: [BackwardNodeId.makeUnsafe("given-default")]
			},
			{
				_tag: "GivenFactNode" as const,
				nodeId: BackwardNodeId.makeUnsafe("given-default"),
				factLabel: "Đề bài cho a = 2, b = 5",
				valueText: "X = 10"
			}
		]
	}
}

export function makeDefaultNewConceptPack(subject: Subject = "chemistry"): ConceptPack {
	const slug = `chuyen-de-moi-${String(Date.now()).slice(-4)}`
	const defaultTree = makeDefaultBackwardTree()
	return ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe(`${subject}-11-${slug}`),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_11",
		subject,
		topicSlug: slug,
		title: `Chuyên đề ${SUBJECT_VI_LABELS[subject]} mới`,
		eli5Block: {
			summaryQuestion: "Giải thích cực dễ hiểu (ELI5) cho chuyên đề này là gì?",
			bodyMarkdown:
				"Mô tả ngắn gọn bản chất hiện tượng bằng hình ảnh quen thuộc trước khi đi vào công thức."
		},
		realWorldHook: {
			phenomenonQuestion: "Ứng dụng thực tế của chuyên đề này ngoài đời sống là gì?",
			explanationMarkdown:
				"Giải thích cách kiến thức này được ứng dụng trong công nghiệp và đời sống."
		},
		analogyBlock: {
			title: "Ví dụ liên tưởng đời thường",
			bodyMarkdown: "So sánh quy luật khoa học với một tình huống hàng ngày."
		},
		backwardTree: defaultTree,
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Thay các đại lượng đã biết vào công thức.",
					latexExpression: "X = 2 \\times 5 = 10"
				}
			],
			finalAnswerText: "10"
		},
		problemTypes: [
			{
				typeId: `${slug}-type-1`,
				title: "Dạng 1: Bài toán cơ bản áp dụng công thức trực tiếp",
				recognitionSignals: "Đề bài cho sẵn các đại lượng đầu vào và hỏi đại lượng mục tiêu.",
				problemStatementMarkdown: "Cho $a = 2$ và $b = 5$. Tính $X = a \\times b$.",
				methods: [
					{
						methodId: `${slug}-m1`,
						label: "Cách 1: Suy luận ngược từ công thức định nghĩa",
						whenToUse: "Dùng khi đề bài cho đầy đủ dữ kiện cơ bản.",
						comparisonNote: "Ưu điểm: Trực quan, chuẩn trình bày tự luận.",
						backwardTree: defaultTree,
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Thay số vào công thức.",
									latexExpression: "X = 2 \\times 5 = 10"
								}
							],
							finalAnswerText: "10"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: `${slug}-ex-1`,
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tính giá trị X",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe(`q-${slug}-1`),
							promptMarkdown: "Cho $a = 3$ và $b = 4$. Tính giá trị $X = a \\times b$.",
							expectedNumericAnswer: 12,
							tolerance: 0.01,
							explanationMarkdown: "$X = 3 \\times 4 = 12$."
						},
						solutionMethods: [
							{
								methodId: `${slug}-sol-1`,
								label: "Cách 1: Thay số trực tiếp",
								whenToUse: "Khi đã biết a và b.",
								comparisonNote: "Nhanh gọn 1 bước.",
								steps: [
									{
										stepNumber: 1,
										description: "Nhân a với b.",
										latexExpression: "X = 3 \\times 4 = 12"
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

type DraftExerciseQuestionType = "short_response" | "multiple_choice" | "true_false_cluster"

interface DraftExerciseFormState {
	readonly title: string
	readonly difficulty: PracticeDifficulty
	readonly questionType: DraftExerciseQuestionType
	readonly prompt: string
	readonly answer: string
	readonly explanation: string
	readonly mcqOptions: readonly [string, string, string, string]
	readonly mcqCorrectIndex: 0 | 1 | 2 | 3
	readonly tfStatements: readonly [string, string, string, string]
	readonly tfTruthValues: readonly [boolean, boolean, boolean, boolean]
	readonly method1Label: string
	readonly method1Latex: string
	readonly method2Label: string
	readonly method2Latex: string
}

const INITIAL_DRAFT_EXERCISE_FORM: DraftExerciseFormState = {
	title: "",
	difficulty: "basic",
	questionType: "short_response",
	prompt: "",
	answer: "10",
	explanation: "",
	mcqOptions: ["", "", "", ""],
	mcqCorrectIndex: 0,
	tfStatements: ["", "", "", ""],
	tfTruthValues: [true, true, false, false],
	method1Label: "Cách 1: Giải theo phương pháp chuẩn",
	method1Latex: "",
	method2Label: "Cách 2: Giải nhanh bằng bảo toàn / nhận xét",
	method2Latex: ""
}

const EXERCISE_OPTION_LETTERS = ["A", "B", "C", "D"] as const
const EXERCISE_STATEMENT_LETTERS = ["a", "b", "c", "d"] as const

function stripOuterMathDelimiters(raw: string): string {
	const trimmed = raw.trim()
	if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length >= 4) {
		return trimmed.slice(2, -2).trim()
	}
	if (trimmed.startsWith("$") && trimmed.endsWith("$") && trimmed.length >= 2) {
		return trimmed.slice(1, -1).trim()
	}
	return trimmed
}

function allocateNextNumericSuffix(existingIds: ReadonlyArray<string>, pattern: RegExp): number {
	let maxNum = 0
	for (const id of existingIds) {
		const match = pattern.exec(id)
		if (match !== null) {
			const parsed = Number.parseInt(match[1] ?? "0", 10)
			if (Number.isFinite(parsed) && parsed > maxNum) {
				maxNum = parsed
			}
		}
	}
	return maxNum + 1
}

function sanitizeTopicSlug(raw: string): string {
	const cleaned = raw
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/đ/g, "d")
		.replace(/Đ/g, "d")
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9-]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 96)
	return cleaned.length > 0 ? cleaned : "chuyen-de"
}

function sanitizeConceptSlugId(raw: string): ConceptId {
	const cleaned = raw
		.trim()
		.replace(/[^A-Za-z0-9_-]/g, "-")
		.replace(/^[^A-Za-z0-9]+/, "")
		.slice(0, 128)
	return ConceptId.makeUnsafe(cleaned.length > 0 ? cleaned : "custom-topic")
}

export interface AdminLessonBuilderProps {
	readonly packs: ReadonlyArray<ConceptPack>
	readonly isLoading?: boolean | undefined
	readonly onSaveConceptPack: (pack: ConceptPack) => void
	readonly onDeleteConceptPack: (conceptId: string) => void
	readonly onOpenStudentLesson?: ((conceptId: string) => void) | undefined
}

export interface AdminLessonEditorSurfaceProps {
	readonly initialPack: ConceptPack
	readonly existingPacks: ReadonlyArray<ConceptPack>
	readonly mode?: "create" | "edit" | undefined
	readonly headingLevel?: "h1" | "h2" | undefined
	readonly onSaveConceptPack: (pack: ConceptPack) => Promise<boolean> | void
	readonly onOpenStudentLesson?: ((conceptId: string) => void) | undefined
	readonly onDraftDirty?: (() => void) | undefined
	readonly externalStatusBanner?: LessonStatusBanner | null | undefined
}

type LessonBuilderMessages = ReturnType<typeof useI18n>["t"]
type LessonBuilderLocale = ReturnType<typeof useI18n>["locale"]

interface LessonStatusBanner {
	readonly kind: "success" | "error"
	readonly message: string
}

const DIFFICULTY_LABELS = {
	basic: "Cơ bản",
	intermediate: "Vận dụng",
	advanced: "Nâng cao"
} as const satisfies Record<PracticeDifficulty, string>

const QUESTION_TYPE_LABELS = {
	short_response: "Trả lời ngắn (Short Response)",
	multiple_choice: "Trắc nghiệm 4 lựa chọn (MCQ)",
	true_false_cluster: "Đúng / Sai 4 mệnh đề (True/False)"
} as const satisfies Record<DraftExerciseQuestionType, string>

function formatPublicationStatusLabel(
	status: ConceptPublicationStatus,
	t: LessonBuilderMessages
): string {
	switch (status) {
		case "published":
			return t.admin.lessonsStatusPublished
		case "draft":
			return t.admin.lessonsStatusDraft
		case "archived":
			return t.admin.lessonsStatusArchived
	}
}

function buildCandidateConceptPack(
	draftPack: ConceptPack,
	packs: ReadonlyArray<ConceptPack>,
	nextStatus: ConceptPublicationStatus
): ConceptPack {
	const sanitizedSlug = sanitizeTopicSlug(draftPack.topicSlug)
	const existingPack = packs.find((item) => item.conceptId === draftPack.conceptId)
	const nextVersion =
		existingPack !== undefined
			? Math.max(existingPack.version, draftPack.version) + 1
			: draftPack.version
	return {
		...draftPack,
		version: nextVersion,
		topicSlug: sanitizedSlug,
		status: nextStatus,
		...(nextStatus === "published" ? { publishedAtMs: Date.now() } : {}),
		updatedAtMs: Date.now()
	}
}

function buildSavedStatusMessage(
	candidatePack: ConceptPack,
	nextStatus: ConceptPublicationStatus,
	t: LessonBuilderMessages
): string {
	if (nextStatus === "draft") {
		return `Đã lưu bản nháp chuyên đề "${candidatePack.title}" (${candidatePack.conceptId}).`
	}
	if (nextStatus === "archived") {
		return t.admin.lessonArchivedBannerFormat(candidatePack.title, candidatePack.conceptId)
	}
	return `Đã xuất bản chuyên đề "${candidatePack.title}" (${candidatePack.conceptId}).`
}

function buildNextProblemType(
	draftPack: ConceptPack,
	problemTypes: ReadonlyArray<ProblemType>,
	activeProblemType: ProblemType | undefined
): ProblemType {
	const nextIdx = allocateNextNumericSuffix(
		problemTypes.map((pt) => pt.typeId),
		/-type-(\d+)$/
	)
	const nextTypeId = `${draftPack.topicSlug}-type-${String(nextIdx)}`
	return {
		typeId: nextTypeId,
		title: `Dạng ${String(nextIdx)}: Dạng bài toán mới`,
		recognitionSignals: "Dấu hiệu nhận biết dạng bài trong đề thi...",
		problemStatementMarkdown: "Đề bài ví dụ mẫu cho dạng bài này...",
		methods: (activeProblemType?.methods ?? []).map((method, idx) => ({
			...method,
			methodId: `${nextTypeId}-m${String(idx + 1)}`
		})),
		practiceExercises: []
	}
}

function buildNextSolutionMethod(
	activeProblemType: ProblemType,
	draftPack: ConceptPack
): SolutionMethod {
	const nextMethodNum = allocateNextNumericSuffix(
		activeProblemType.methods.map((m) => m.methodId),
		/-m(\d+)$/
	)
	return {
		methodId: `${activeProblemType.typeId}-m${String(nextMethodNum)}`,
		label: `Cách ${String(nextMethodNum)}: Phương pháp giải thứ ${String(nextMethodNum)}`,
		whenToUse: "Khi bài toán có dấu hiệu...",
		comparisonNote: "Ưu điểm: Nhanh và gọn hơn cách truyền thống.",
		backwardTree: draftPack.backwardTree,
		forwardExecution: draftPack.forwardExecution
	}
}

function buildDraftExerciseSolutionMethods(
	exId: string,
	draftExercise: DraftExerciseFormState,
	numericAns: number
): Array<PracticeExercise["solutionMethods"][number]> {
	const cleanedMethod1Latex = stripOuterMathDelimiters(draftExercise.method1Latex)
	const cleanedMethod2Latex = stripOuterMathDelimiters(draftExercise.method2Latex)
	const methods: Array<PracticeExercise["solutionMethods"][number]> = [
		{
			methodId: `${exId}-m1`,
			label: draftExercise.method1Label.trim() || "Cách 1: Phương pháp chuẩn",
			whenToUse: "Áp dụng trực tiếp theo công thức của dạng bài.",
			comparisonNote: "Chuẩn trình bày tự luận.",
			steps: [
				{
					stepNumber: 1,
					description: "Step 1",
					latexExpression:
						cleanedMethod1Latex ||
						(draftExercise.questionType === "short_response" ? `x = ${String(numericAns)}` : "x")
				}
			]
		}
	]
	if (cleanedMethod2Latex.length > 0) {
		methods.push({
			methodId: `${exId}-m2`,
			label: draftExercise.method2Label.trim() || "Cách 2: Giải nhanh",
			whenToUse: "Dùng khi làm trắc nghiệm tốc độ cao.",
			comparisonNote: "Rút gọn bước trung gian.",
			steps: [
				{
					stepNumber: 1,
					description: "Thực hiện giải nhanh theo Cách 2.",
					latexExpression: cleanedMethod2Latex
				}
			]
		})
	}
	return methods
}

function buildDraftExerciseQuestion(
	exId: string,
	draftExercise: DraftExerciseFormState,
	numericAns: number,
	safeCorrectIndex: 0 | 1 | 2 | 3,
	t: LessonBuilderMessages
): PracticeExercise["question"] {
	const promptText = draftExercise.prompt.trim() || "Tính giá trị đại lượng cần tìm trong bài toán."
	const explanationText =
		draftExercise.explanation.trim() ||
		(draftExercise.questionType === "short_response"
			? `$${String(numericAns)}$`
			: draftExercise.questionType === "multiple_choice"
				? t.editor.examOptionLabelFormat(EXERCISE_OPTION_LETTERS[safeCorrectIndex] ?? "A")
				: t.editor.lessonTfStatementsLabel)
	const questionId = QuestionId.makeUnsafe(`q-${exId}`)

	if (draftExercise.questionType === "multiple_choice") {
		return {
			_tag: "MultipleChoiceQuestion",
			questionId,
			promptMarkdown: promptText,
			options: [
				draftExercise.mcqOptions[0].trim() || t.editor.examOptionLabelFormat("A"),
				draftExercise.mcqOptions[1].trim() || t.editor.examOptionLabelFormat("B"),
				draftExercise.mcqOptions[2].trim() || t.editor.examOptionLabelFormat("C"),
				draftExercise.mcqOptions[3].trim() || t.editor.examOptionLabelFormat("D")
			],
			correctOptionIndex: safeCorrectIndex,
			explanationMarkdown: explanationText
		}
	}

	if (draftExercise.questionType === "true_false_cluster") {
		return {
			_tag: "TrueFalseClusterQuestion",
			questionId,
			promptMarkdown: promptText,
			statements: [
				{
					textMarkdown:
						draftExercise.tfStatements[0].trim() || t.editor.examStatementLabelFormat("a"),
					isTrue: draftExercise.tfTruthValues[0]
				},
				{
					textMarkdown:
						draftExercise.tfStatements[1].trim() || t.editor.examStatementLabelFormat("b"),
					isTrue: draftExercise.tfTruthValues[1]
				},
				{
					textMarkdown:
						draftExercise.tfStatements[2].trim() || t.editor.examStatementLabelFormat("c"),
					isTrue: draftExercise.tfTruthValues[2]
				},
				{
					textMarkdown:
						draftExercise.tfStatements[3].trim() || t.editor.examStatementLabelFormat("d"),
					isTrue: draftExercise.tfTruthValues[3]
				}
			],
			explanationMarkdown: explanationText
		}
	}

	return {
		_tag: "ShortResponseQuestion",
		questionId,
		promptMarkdown: promptText,
		expectedNumericAnswer: numericAns,
		tolerance: 0.05,
		explanationMarkdown: explanationText
	}
}

function buildNewPracticeExercise(
	activeProblemType: ProblemType,
	draftExercise: DraftExerciseFormState,
	t: LessonBuilderMessages
):
	| { readonly ok: true; readonly exercise: PracticeExercise }
	| { readonly ok: false; readonly errorMessage: string } {
	const existingExercises = activeProblemType.practiceExercises ?? []
	const exNum = existingExercises.length + 1
	const exId = `${activeProblemType.typeId}-ex-${String(exNum)}-${String(Date.now()).slice(-3)}`
	const trimmedAnswer = draftExercise.answer.trim()
	const numericAns = Number(trimmedAnswer.replaceAll(",", "."))
	if (
		draftExercise.questionType === "short_response" &&
		(trimmedAnswer.length === 0 || !Number.isFinite(numericAns))
	) {
		return { ok: false, errorMessage: t.editor.examShortNumericInvalid }
	}
	const safeCorrectIndex: 0 | 1 | 2 | 3 =
		draftExercise.mcqCorrectIndex === 1 ||
		draftExercise.mcqCorrectIndex === 2 ||
		draftExercise.mcqCorrectIndex === 3
			? draftExercise.mcqCorrectIndex
			: 0

	return {
		ok: true,
		exercise: {
			exerciseId: exId,
			difficulty: draftExercise.difficulty,
			title: draftExercise.title.trim(),
			question: buildDraftExerciseQuestion(exId, draftExercise, numericAns, safeCorrectIndex, t),
			solutionMethods: buildDraftExerciseSolutionMethods(exId, draftExercise, numericAns)
		}
	}
}

function AdminLessonLoadingSkeleton({ label }: { readonly label: string }) {
	return (
		<section aria-label={label} data-slot="admin-lessons-loading-skeleton" className="space-y-6">
			<Skeleton className="h-8 w-80" />
			<Skeleton className="h-44 w-full" />
			<Skeleton className="h-64 w-full" />
		</section>
	)
}

type DraftUpdater = (updater: ConceptPack | ((prev: ConceptPack) => ConceptPack)) => void

const AdminLessonBasicFields = memo(function AdminLessonBasicFields({
	title,
	conceptId,
	subject,
	track,
	gradeOrTrack,
	topicSlug,
	chapterSlug,
	status,
	curriculumStream,
	locale,
	t,
	onUpdateDraft
}: {
	readonly title: string
	readonly conceptId: ConceptId
	readonly subject: Subject
	readonly track: InformaticsTrack | undefined
	readonly gradeOrTrack: string
	readonly topicSlug: string
	readonly chapterSlug: string | undefined
	readonly status: ConceptPublicationStatus | undefined
	readonly curriculumStream: CurriculumStream | undefined
	readonly locale: LessonBuilderLocale
	readonly t: LessonBuilderMessages
	readonly onUpdateDraft: DraftUpdater
}) {
	const currentStatus = status ?? "published"
	const isInformatics = subject === "informatics"

	return (
		<div className="max-w-4xl space-y-4">
			<div className="space-y-1.5">
				<label htmlFor="admin-lesson-title" className="block text-xs font-medium text-foreground">
					Tiêu đề
				</label>
				<Input
					id="admin-lesson-title"
					variant="outline"
					data-slot="admin-lesson-title-input"
					className="h-9"
					value={title}
					onChange={(e) => {
						const nextTitle = e.currentTarget.value
						onUpdateDraft((prev) => ({
							...prev,
							title: nextTitle
						}))
					}}
				/>
			</div>

			<div
				className={
					isInformatics
						? "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
						: "grid gap-4 sm:grid-cols-3"
				}
			>
				<div className="space-y-1.5">
					<label
						htmlFor="admin-lesson-concept-id"
						className="block text-xs font-medium text-foreground"
					>
						Mã chuyên đề
					</label>
					<Input
						id="admin-lesson-concept-id"
						variant="outline"
						data-slot="admin-lesson-id-input"
						className="h-9 font-mono text-xs"
						value={conceptId}
						onChange={(e) => {
							const nextConceptId = sanitizeConceptSlugId(e.currentTarget.value)
							onUpdateDraft((prev) => ({
								...prev,
								conceptId: nextConceptId
							}))
						}}
					/>
				</div>

				<div className="space-y-1.5">
					<label
						htmlFor="admin-lesson-subject"
						className="block text-xs font-medium text-foreground"
					>
						{t.admin.examsColSubject}
					</label>
					<Select.Root
						value={subject}
						onValueChange={(nextSubject) => {
							if (nextSubject !== null) {
								onUpdateDraft((prev) => ({
									...prev,
									subject: nextSubject
								}))
							}
						}}
					>
						<Select.Trigger
							id="admin-lesson-subject"
							variant="outline"
							data-slot="admin-lesson-subject-select"
							aria-label="Môn học"
							className="h-9 w-full font-normal"
						>
							<Select.Value>
								{formatSubjectLabel(subject, locale)} ({subject})
							</Select.Value>
							<Select.Icon className="size-3.5" />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										{ALL_SUBJECTS.map((subj) => (
											<Select.Item key={subj} value={subj}>
												<Select.ItemText>
													{formatSubjectLabel(subj, locale)} ({subj})
												</Select.ItemText>
												<Select.ItemIndicator>
													<Check aria-hidden="true" className="size-3.5" />
												</Select.ItemIndicator>
											</Select.Item>
										))}
									</Select.List>
								</Select.Popup>
							</Select.Positioner>
						</Select.Portal>
					</Select.Root>
				</div>

				{isInformatics ? (
					<div className="space-y-1.5">
						<label
							htmlFor="admin-lesson-track"
							className="block text-xs font-medium text-foreground"
						>
							Định hướng Tin học
						</label>
						<Select.Root
							value={track ?? "common"}
							onValueChange={(nextTrack) => {
								if (nextTrack !== null) {
									onUpdateDraft((prev) => ({
										...prev,
										track: nextTrack as InformaticsTrack
									}))
								}
							}}
						>
							<Select.Trigger
								id="admin-lesson-track"
								variant="outline"
								aria-label="Định hướng Tin học"
								className="h-9 w-full font-normal"
							>
								<Select.Value>{track ?? "common"}</Select.Value>
								<Select.Icon className="size-3.5" />
							</Select.Trigger>
							<Select.Portal>
								<Select.Positioner>
									<Select.Popup>
										<Select.List>
											{(["common", "cs", "ict"] as const).map((tr) => (
												<Select.Item key={tr} value={tr}>
													<Select.ItemText>{tr}</Select.ItemText>
													<Select.ItemIndicator>
														<Check aria-hidden="true" className="size-3.5" />
													</Select.ItemIndicator>
												</Select.Item>
											))}
										</Select.List>
									</Select.Popup>
								</Select.Positioner>
							</Select.Portal>
						</Select.Root>
					</div>
				) : null}

				<div className="space-y-1.5">
					<label htmlFor="admin-lesson-grade" className="block text-xs font-medium text-foreground">
						Khối lớp
					</label>
					<Input
						id="admin-lesson-grade"
						variant="outline"
						className="h-9"
						value={gradeOrTrack}
						onChange={(e) => {
							const nextGrade = e.currentTarget.value
							onUpdateDraft((prev) => ({
								...prev,
								gradeOrTrack: nextGrade
							}))
						}}
					/>
				</div>
			</div>

			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<div className="space-y-1.5">
					<label htmlFor="admin-lesson-slug" className="block text-xs font-medium text-foreground">
						Slug chủ đề
					</label>
					<Input
						id="admin-lesson-slug"
						variant="outline"
						className="h-9 font-mono text-xs"
						value={topicSlug}
						onChange={(e) => {
							const nextSlug = e.currentTarget.value
							onUpdateDraft((prev) => ({
								...prev,
								topicSlug: nextSlug
							}))
						}}
						onBlur={(e) => {
							const cleanedSlug = sanitizeTopicSlug(e.currentTarget.value)
							if (cleanedSlug !== topicSlug) {
								onUpdateDraft((prev) => ({
									...prev,
									topicSlug: cleanedSlug
								}))
							}
						}}
					/>
				</div>

				<div className="space-y-1.5">
					<label
						htmlFor="admin-lesson-chapter"
						className="block text-xs font-medium text-foreground"
					>
						Chương
					</label>
					<Input
						id="admin-lesson-chapter"
						variant="outline"
						className="h-9 font-mono text-xs"
						placeholder="chuong-1-ham-so"
						value={chapterSlug ?? ""}
						onChange={(e) => {
							const nextChapter = e.currentTarget.value
							onUpdateDraft((prev) => ({
								...prev,
								chapterSlug: nextChapter
							}))
						}}
					/>
				</div>

				<div className="space-y-1.5">
					<label
						htmlFor="admin-lesson-status"
						className="block text-xs font-medium text-foreground"
					>
						Trạng thái phát hành
					</label>
					<Select.Root
						value={currentStatus}
						onValueChange={(nextStatus) => {
							if (nextStatus !== null) {
								onUpdateDraft((prev) => ({
									...prev,
									status: nextStatus as ConceptPublicationStatus
								}))
							}
						}}
					>
						<Select.Trigger
							id="admin-lesson-status"
							variant="outline"
							data-slot="admin-lesson-status-select"
							aria-label="Trạng thái phát hành"
							className="h-9 w-full font-normal"
						>
							<Select.Value>{formatPublicationStatusLabel(currentStatus, t)}</Select.Value>
							<Select.Icon className="size-3.5" />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										{(["draft", "published", "archived"] as const).map((st) => (
											<Select.Item key={st} value={st}>
												<Select.ItemText>{formatPublicationStatusLabel(st, t)}</Select.ItemText>
												<Select.ItemIndicator>
													<Check aria-hidden="true" className="size-3.5" />
												</Select.ItemIndicator>
											</Select.Item>
										))}
									</Select.List>
								</Select.Popup>
							</Select.Positioner>
						</Select.Portal>
					</Select.Root>
				</div>

				<div className="space-y-1.5">
					<label
						htmlFor="admin-lesson-stream"
						className="block text-xs font-medium text-foreground"
					>
						Luồng chương trình
					</label>
					<Select.Root
						value={curriculumStream ?? "core"}
						onValueChange={(nextStream) => {
							if (nextStream !== null) {
								onUpdateDraft((prev) => ({
									...prev,
									curriculumStream: nextStream as CurriculumStream
								}))
							}
						}}
					>
						<Select.Trigger
							id="admin-lesson-stream"
							variant="outline"
							aria-label="Luồng chương trình"
							className="h-9 w-full font-normal"
						>
							<Select.Value>{curriculumStream ?? "core"}</Select.Value>
							<Select.Icon className="size-3.5" />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										{(["core", "chuyen_de", "advanced", "extracurricular"] as const).map(
											(stream) => (
												<Select.Item key={stream} value={stream}>
													<Select.ItemText>{stream}</Select.ItemText>
													<Select.ItemIndicator>
														<Check aria-hidden="true" className="size-3.5" />
													</Select.ItemIndicator>
												</Select.Item>
											)
										)}
									</Select.List>
								</Select.Popup>
							</Select.Positioner>
						</Select.Portal>
					</Select.Root>
				</div>
			</div>
		</div>
	)
})

const Eli5EditorSection = memo(function Eli5EditorSection({
	conceptId,
	summaryQuestion,
	bodyMarkdown,
	locale,
	onUpdateDraft
}: {
	readonly conceptId: ConceptId
	readonly summaryQuestion: string
	readonly bodyMarkdown: string
	readonly locale: LessonBuilderLocale
	readonly onUpdateDraft: DraftUpdater
}) {
	const handleBodyChange = useCallback(
		(nextEli5: string) => {
			onUpdateDraft((prev) => ({
				...prev,
				eli5Block: {
					summaryQuestion: prev.eli5Block?.summaryQuestion ?? "Giải thích ELI5",
					bodyMarkdown: nextEli5
				}
			}))
		},
		[onUpdateDraft]
	)

	return (
		<section
			aria-labelledby="admin-lesson-eli5-heading"
			className="max-w-4xl space-y-3 border-t border-border/75 pt-6"
		>
			<h3
				id="admin-lesson-eli5-heading"
				className="text-sm font-semibold tracking-tight text-foreground"
			>
				Giải thích trực giác (ELI5)
			</h3>
			<div className="space-y-1.5">
				<label htmlFor="admin-lesson-eli5-q" className="block text-xs font-medium text-foreground">
					Câu hỏi dẫn nhập
				</label>
				<Input
					id="admin-lesson-eli5-q"
					variant="outline"
					className="h-9"
					value={summaryQuestion}
					onChange={(e) => {
						const nextQuestion = e.currentTarget.value
						onUpdateDraft((prev) => ({
							...prev,
							eli5Block: {
								summaryQuestion: nextQuestion,
								bodyMarkdown: prev.eli5Block?.bodyMarkdown ?? ""
							}
						}))
					}}
				/>
			</div>
			<LazyStemMarkdownEditor
				docId={`admin-eli5-${conceptId}`}
				variant="composer"
				locale={locale}
				ariaLabel="Nội dung giải thích ELI5"
				value={bodyMarkdown}
				onChange={handleBodyChange}
			/>
		</section>
	)
})

const AnalogyEditorSection = memo(function AnalogyEditorSection({
	conceptId,
	heading,
	title,
	bodyMarkdown,
	locale,
	onUpdateDraft
}: {
	readonly conceptId: ConceptId
	readonly heading: string
	readonly title: string
	readonly bodyMarkdown: string
	readonly locale: LessonBuilderLocale
	readonly onUpdateDraft: DraftUpdater
}) {
	const handleBodyChange = useCallback(
		(nextBody: string) => {
			onUpdateDraft((prev) => ({
				...prev,
				analogyBlock: {
					...prev.analogyBlock,
					bodyMarkdown: nextBody
				}
			}))
		},
		[onUpdateDraft]
	)

	return (
		<section
			aria-labelledby="admin-lesson-analogy-heading"
			className="max-w-4xl space-y-3 border-t border-border/75 pt-6"
		>
			<h3
				id="admin-lesson-analogy-heading"
				className="text-sm font-semibold tracking-tight text-foreground"
			>
				{heading}
			</h3>
			<div className="space-y-1.5">
				<label
					htmlFor="admin-lesson-analogy-title"
					className="block text-xs font-medium text-foreground"
				>
					Tiêu đề ẩn dụ
				</label>
				<Input
					id="admin-lesson-analogy-title"
					variant="outline"
					className="h-9"
					value={title}
					onChange={(e) => {
						const nextTitle = e.currentTarget.value
						onUpdateDraft((prev) => ({
							...prev,
							analogyBlock: {
								...prev.analogyBlock,
								title: nextTitle
							}
						}))
					}}
				/>
			</div>
			<LazyStemMarkdownEditor
				docId={`admin-analogy-${conceptId}`}
				variant="composer"
				deferUntilVisible
				locale={locale}
				ariaLabel="Nội dung ẩn dụ đời thường"
				value={bodyMarkdown}
				onChange={handleBodyChange}
			/>
		</section>
	)
})

const RealWorldEditorSection = memo(function RealWorldEditorSection({
	conceptId,
	heading,
	phenomenonQuestion,
	explanationMarkdown,
	locale,
	onUpdateDraft
}: {
	readonly conceptId: ConceptId
	readonly heading: string
	readonly phenomenonQuestion: string
	readonly explanationMarkdown: string
	readonly locale: LessonBuilderLocale
	readonly onUpdateDraft: DraftUpdater
}) {
	const handleExplanationChange = useCallback(
		(nextExplanation: string) => {
			onUpdateDraft((prev) => ({
				...prev,
				realWorldHook: {
					...prev.realWorldHook,
					explanationMarkdown: nextExplanation
				}
			}))
		},
		[onUpdateDraft]
	)

	return (
		<section
			aria-labelledby="admin-lesson-realworld-heading"
			className="max-w-4xl space-y-3 border-t border-border/75 pt-6"
		>
			<h3
				id="admin-lesson-realworld-heading"
				className="text-sm font-semibold tracking-tight text-foreground"
			>
				{heading}
			</h3>
			<div className="space-y-1.5">
				<label
					htmlFor="admin-lesson-realworld-question"
					className="block text-xs font-medium text-foreground"
				>
					Câu hỏi hiện tượng
				</label>
				<Input
					id="admin-lesson-realworld-question"
					variant="outline"
					data-slot="admin-lesson-realworld-question-input"
					className="h-9"
					value={phenomenonQuestion}
					onChange={(e) => {
						const nextQuestion = e.currentTarget.value
						onUpdateDraft((prev) => ({
							...prev,
							realWorldHook: {
								...prev.realWorldHook,
								phenomenonQuestion: nextQuestion
							}
						}))
					}}
				/>
			</div>
			<LazyStemMarkdownEditor
				docId={`admin-realworld-body-${conceptId}`}
				dataSlot="admin-lesson-realworld-body-input"
				variant="composer"
				deferUntilVisible
				locale={locale}
				ariaLabel="Giải thích ứng dụng thực tế"
				value={explanationMarkdown}
				onChange={handleExplanationChange}
			/>
		</section>
	)
})

const ArticleEditorSection = memo(function ArticleEditorSection({
	conceptId,
	articleMarkdown,
	locale,
	onUpdateDraft
}: {
	readonly conceptId: ConceptId
	readonly articleMarkdown: string
	readonly locale: LessonBuilderLocale
	readonly onUpdateDraft: DraftUpdater
}) {
	const handleArticleChange = useCallback(
		(nextArticle: string) => {
			onUpdateDraft((prev) => ({
				...prev,
				realWorldHook: {
					phenomenonQuestion: prev.realWorldHook.phenomenonQuestion,
					explanationMarkdown: prev.realWorldHook.explanationMarkdown,
					...(nextArticle.trim().length > 0 ? { articleMarkdown: nextArticle } : {})
				}
			}))
		},
		[onUpdateDraft]
	)

	return (
		<section
			aria-labelledby="admin-lesson-article-heading"
			className="space-y-3 border-t border-border/75 pt-6"
		>
			<h3
				id="admin-lesson-article-heading"
				className="text-sm font-semibold tracking-tight text-foreground"
			>
				Bài viết Phân tích Chuyên sâu (Markdown • Comark • STEM Blocks)
			</h3>
			<LazyStemMarkdownEditor
				docId={`admin-article-${conceptId}`}
				variant="document"
				deferUntilVisible
				enableSplitPreview
				previewMode="comark"
				ariaLabel="Bài viết phân tích chuyên sâu Markdown"
				locale={locale}
				placeholder="### 1. Cơ chế Khoa học & Nguyên lý Kỹ thuật&#10;- Quy luật cốt lõi: $F = m \cdot a$"
				value={articleMarkdown}
				onChange={handleArticleChange}
				className="min-h-[18rem]"
			/>
		</section>
	)
})

function AdminExerciseMcqOptionsEditor({
	conceptId,
	typeId,
	draftExercise,
	locale,
	t,
	setDraftExercise
}: {
	readonly conceptId: ConceptId
	readonly typeId: string
	readonly draftExercise: DraftExerciseFormState
	readonly locale: LessonBuilderLocale
	readonly t: LessonBuilderMessages
	readonly setDraftExercise: (
		updater: (prev: DraftExerciseFormState) => DraftExerciseFormState
	) => void
}) {
	return (
		<div data-slot="admin-lesson-mcq-options-editor" className="space-y-2.5 pt-1">
			<p className="text-xs font-semibold text-muted-foreground">
				{t.editor.lessonMcqOptionsLabel}
			</p>
			<div className="grid gap-3 sm:grid-cols-2">
				{EXERCISE_OPTION_LETTERS.map((letter, idx) => {
					const slot = idx as 0 | 1 | 2 | 3
					const isCorrect = draftExercise.mcqCorrectIndex === slot
					return (
						<div key={letter} className="space-y-1.5">
							<div className="flex items-center justify-between gap-2">
								<span className="text-xs font-medium text-foreground">
									{t.editor.examOptionLabelFormat(letter)}
								</span>
								<Button
									type="button"
									size="xs"
									variant={isCorrect ? "default" : "outline"}
									onClick={() =>
										setDraftExercise((prev) => ({
											...prev,
											mcqCorrectIndex: slot
										}))
									}
								>
									{letter}
								</Button>
							</div>
							<LazyStemMarkdownEditor
								docId={`admin-lesson-mcq-opt-${conceptId}-${typeId}-${letter}`}
								variant="inline"
								locale={locale}
								ariaLabel={t.editor.examOptionLabelFormat(letter)}
								value={draftExercise.mcqOptions[slot]}
								onChange={(nextOpt) =>
									setDraftExercise((prev) => {
										const next: [string, string, string, string] = [...prev.mcqOptions]
										next[slot] = nextOpt
										return { ...prev, mcqOptions: next }
									})
								}
							/>
						</div>
					)
				})}
			</div>
		</div>
	)
}

function AdminExerciseTfStatementsEditor({
	conceptId,
	typeId,
	draftExercise,
	locale,
	t,
	setDraftExercise
}: {
	readonly conceptId: ConceptId
	readonly typeId: string
	readonly draftExercise: DraftExerciseFormState
	readonly locale: LessonBuilderLocale
	readonly t: LessonBuilderMessages
	readonly setDraftExercise: (
		updater: (prev: DraftExerciseFormState) => DraftExerciseFormState
	) => void
}) {
	return (
		<div data-slot="admin-lesson-tf-statements-editor" className="space-y-2.5 pt-1">
			<p className="text-xs font-semibold text-muted-foreground">
				{t.editor.lessonTfStatementsLabel}
			</p>
			<div className="grid gap-3 sm:grid-cols-2">
				{EXERCISE_STATEMENT_LETTERS.map((letter, idx) => {
					const slot = idx as 0 | 1 | 2 | 3
					const isTrue = draftExercise.tfTruthValues[slot]
					return (
						<div key={letter} className="space-y-1.5">
							<div className="flex items-center justify-between gap-2">
								<span className="text-xs font-medium text-foreground">
									{t.editor.examStatementLabelFormat(letter)}
								</span>
								<Button
									type="button"
									size="xs"
									variant={isTrue ? "default" : "outline"}
									onClick={() =>
										setDraftExercise((prev) => {
											const nextTruth: [boolean, boolean, boolean, boolean] = [
												...prev.tfTruthValues
											]
											nextTruth[slot] = !nextTruth[slot]
											return { ...prev, tfTruthValues: nextTruth }
										})
									}
								>
									{isTrue ? t.exam.trueButton : t.exam.falseButton}
								</Button>
							</div>
							<LazyStemMarkdownEditor
								docId={`admin-lesson-tf-stmt-${conceptId}-${typeId}-${letter}`}
								variant="inline"
								locale={locale}
								ariaLabel={t.editor.examStatementLabelFormat(letter)}
								value={draftExercise.tfStatements[slot]}
								onChange={(nextStmt) =>
									setDraftExercise((prev) => {
										const next: [string, string, string, string] = [...prev.tfStatements]
										next[slot] = nextStmt
										return { ...prev, tfStatements: next }
									})
								}
							/>
						</div>
					)
				})}
			</div>
		</div>
	)
}

function AdminExerciseDraftForm({
	conceptId,
	activeProblemType,
	draftExercise,
	locale,
	t,
	setDraftExercise,
	onRemoveExercise,
	onAddExercise
}: {
	readonly conceptId: ConceptId
	readonly activeProblemType: ProblemType
	readonly draftExercise: DraftExerciseFormState
	readonly locale: LessonBuilderLocale
	readonly t: LessonBuilderMessages
	readonly setDraftExercise: (
		updater: (prev: DraftExerciseFormState) => DraftExerciseFormState
	) => void
	readonly onRemoveExercise: (exerciseId: string) => void
	readonly onAddExercise: () => void
}) {
	const existingExercises = activeProblemType.practiceExercises ?? []

	return (
		<div className="max-w-5xl space-y-4 border-t border-border/75 pt-6">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h3 className="text-sm font-semibold text-foreground">
					Bài tập tự luyện ({existingExercises.length})
				</h3>
			</div>

			{existingExercises.length > 0 ? (
				<div className="divide-y divide-border/75 rounded bg-muted/20">
					{existingExercises.map((ex) => (
						<div
							key={ex.exerciseId}
							className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
						>
							<div className="flex min-w-0 items-center gap-2">
								<Badge variant="subtle" className="shrink-0 whitespace-nowrap">
									{DIFFICULTY_LABELS[ex.difficulty]}
								</Badge>
								<span className="truncate font-medium text-foreground">{ex.title}</span>
							</div>
							<Button
								type="button"
								size="xs"
								variant="ghost"
								data-slot="admin-delete-exercise-btn"
								aria-label={`${t.admin.examsActionDelete}: ${ex.title}`}
								className="shrink-0 text-muted-foreground hover:text-destructive-border"
								onClick={() => onRemoveExercise(ex.exerciseId)}
							>
								<X className="size-3.5" aria-hidden="true" />
							</Button>
						</div>
					))}
				</div>
			) : null}

			<div className="space-y-4 rounded bg-muted/25 p-5">
				<p className="text-xs font-semibold text-foreground">Thêm Bài tập tự luyện mới</p>
				<div className="grid gap-3 sm:grid-cols-3">
					<Input
						variant="outline"
						aria-label="Tiêu đề bài tập mới"
						className="h-9"
						placeholder="Ví dụ: Bài 4: Tính hiệu suất..."
						value={draftExercise.title}
						onChange={(e) =>
							setDraftExercise((prev) => ({
								...prev,
								title: e.currentTarget.value
							}))
						}
					/>
					<Select.Root
						value={draftExercise.difficulty}
						onValueChange={(nextDifficulty) => {
							if (nextDifficulty !== null) {
								setDraftExercise((prev) => ({
									...prev,
									difficulty: nextDifficulty
								}))
							}
						}}
					>
						<Select.Trigger
							variant="outline"
							aria-label="Cấp độ bài tập"
							data-slot="admin-exercise-difficulty-select"
							className="h-9 w-full text-xs font-medium"
						>
							<Select.Value>{DIFFICULTY_LABELS[draftExercise.difficulty]}</Select.Value>
							<Select.Icon className="size-3.5" />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										<Select.Item value="basic">
											<Select.ItemText>Cơ bản</Select.ItemText>
											<Select.ItemIndicator>
												<Check aria-hidden="true" className="size-3.5" />
											</Select.ItemIndicator>
										</Select.Item>
										<Select.Item value="intermediate">
											<Select.ItemText>Vận dụng</Select.ItemText>
											<Select.ItemIndicator>
												<Check aria-hidden="true" className="size-3.5" />
											</Select.ItemIndicator>
										</Select.Item>
										<Select.Item value="advanced">
											<Select.ItemText>Nâng cao</Select.ItemText>
											<Select.ItemIndicator>
												<Check aria-hidden="true" className="size-3.5" />
											</Select.ItemIndicator>
										</Select.Item>
									</Select.List>
								</Select.Popup>
							</Select.Positioner>
						</Select.Portal>
					</Select.Root>
					<Select.Root
						value={draftExercise.questionType}
						onValueChange={(nextQuestionType) => {
							if (nextQuestionType !== null) {
								setDraftExercise((prev) => ({
									...prev,
									questionType: nextQuestionType
								}))
							}
						}}
					>
						<Select.Trigger
							variant="outline"
							aria-label="Loại câu hỏi bài tập"
							data-slot="admin-exercise-question-type-select"
							className="h-9 w-full text-xs font-medium"
						>
							<Select.Value>{QUESTION_TYPE_LABELS[draftExercise.questionType]}</Select.Value>
							<Select.Icon className="size-3.5" />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										<Select.Item value="short_response">
											<Select.ItemText>Trả lời ngắn (Short Response)</Select.ItemText>
											<Select.ItemIndicator>
												<Check aria-hidden="true" className="size-3.5" />
											</Select.ItemIndicator>
										</Select.Item>
										<Select.Item value="multiple_choice">
											<Select.ItemText>Trắc nghiệm 4 lựa chọn (MCQ)</Select.ItemText>
											<Select.ItemIndicator>
												<Check aria-hidden="true" className="size-3.5" />
											</Select.ItemIndicator>
										</Select.Item>
										<Select.Item value="true_false_cluster">
											<Select.ItemText>Đúng / Sai 4 mệnh đề (True/False)</Select.ItemText>
											<Select.ItemIndicator>
												<Check aria-hidden="true" className="size-3.5" />
											</Select.ItemIndicator>
										</Select.Item>
									</Select.List>
								</Select.Popup>
							</Select.Positioner>
						</Select.Portal>
					</Select.Root>
				</div>

				<LazyStemMarkdownEditor
					docId={`admin-exercise-prompt-${conceptId}-${activeProblemType.typeId}`}
					variant="composer"
					locale={locale}
					ariaLabel="Đề bài tập tự luyện (hỗ trợ KaTeX)"
					placeholder="Nhập đề bài tập (hỗ trợ công thức $...$)..."
					value={draftExercise.prompt}
					onChange={(nextPrompt) =>
						setDraftExercise((prev) => ({
							...prev,
							prompt: nextPrompt
						}))
					}
				/>

				{draftExercise.questionType === "multiple_choice" ? (
					<AdminExerciseMcqOptionsEditor
						conceptId={conceptId}
						typeId={activeProblemType.typeId}
						draftExercise={draftExercise}
						locale={locale}
						t={t}
						setDraftExercise={setDraftExercise}
					/>
				) : null}

				{draftExercise.questionType === "true_false_cluster" ? (
					<AdminExerciseTfStatementsEditor
						conceptId={conceptId}
						typeId={activeProblemType.typeId}
						draftExercise={draftExercise}
						locale={locale}
						t={t}
						setDraftExercise={setDraftExercise}
					/>
				) : null}

				<div className="grid gap-3 sm:grid-cols-2">
					{draftExercise.questionType === "short_response" ? (
						<Input
							variant="outline"
							aria-label="Đáp số chuẩn (số)"
							inputMode="decimal"
							className="h-9"
							placeholder="Đáp số chuẩn (ví dụ: 64)"
							value={draftExercise.answer}
							onChange={(e) =>
								setDraftExercise((prev) => ({
									...prev,
									answer: e.currentTarget.value
								}))
							}
						/>
					) : null}
					<LazyStemMarkdownEditor
						docId={`admin-exercise-expl-${conceptId}`}
						variant="inline"
						locale={locale}
						ariaLabel="Giải thích đáp án ngắn"
						placeholder="Giải thích tóm tắt (hỗ trợ $...$)..."
						value={draftExercise.explanation}
						onChange={(nextExplanation) =>
							setDraftExercise((prev) => ({
								...prev,
								explanation: nextExplanation
							}))
						}
					/>
				</div>

				<div className="grid gap-3 sm:grid-cols-2">
					<Input
						variant="outline"
						aria-label="Tên Cách 1 của bài tập"
						className="h-9"
						placeholder="Tên Cách 1..."
						value={draftExercise.method1Label}
						onChange={(e) =>
							setDraftExercise((prev) => ({
								...prev,
								method1Label: e.currentTarget.value
							}))
						}
					/>
					<LazyStemMarkdownEditor
						docId={`admin-exercise-m1-${conceptId}`}
						variant="inline"
						locale={locale}
						ariaLabel="Biểu thức LaTeX Cách 1"
						placeholder="Biểu thức LaTeX Cách 1..."
						value={draftExercise.method1Latex}
						onChange={(nextLatex) =>
							setDraftExercise((prev) => ({
								...prev,
								method1Latex: nextLatex
							}))
						}
					/>
				</div>

				<div className="grid gap-3 sm:grid-cols-2">
					<Input
						variant="outline"
						aria-label="Tên Cách 2 của bài tập"
						className="h-9"
						placeholder="Tên Cách 2 (tùy chọn)..."
						value={draftExercise.method2Label}
						onChange={(e) =>
							setDraftExercise((prev) => ({
								...prev,
								method2Label: e.currentTarget.value
							}))
						}
					/>
					<LazyStemMarkdownEditor
						docId={`admin-exercise-m2-${conceptId}`}
						variant="inline"
						locale={locale}
						ariaLabel="Biểu thức LaTeX Cách 2"
						placeholder="Biểu thức LaTeX Cách 2 (tùy chọn)..."
						value={draftExercise.method2Latex}
						onChange={(nextLatex) =>
							setDraftExercise((prev) => ({
								...prev,
								method2Latex: nextLatex
							}))
						}
					/>
				</div>

				<div className="pt-1">
					<Button
						type="button"
						size="sm"
						variant="outline"
						data-slot="admin-add-exercise-btn"
						onClick={onAddExercise}
					>
						<Plus className="size-3.5" aria-hidden="true" />
						<span>Thêm Bài tập vào Dạng bài</span>
					</Button>
				</div>
			</div>
		</div>
	)
}

function AdminLessonProblemTypesPanel({
	draftPack,
	problemTypes,
	safeSelectedTypeIdx,
	activeProblemType,
	draftExercise,
	locale,
	t,
	onSelectTypeIdx,
	onUpdateDraft,
	onAddProblemType,
	onRemoveProblemType,
	onAddMethod,
	onRemoveMethod,
	onRemoveExercise,
	setDraftExercise,
	onAddExercise
}: {
	readonly draftPack: ConceptPack
	readonly problemTypes: ReadonlyArray<ProblemType>
	readonly safeSelectedTypeIdx: number
	readonly activeProblemType: ProblemType | undefined
	readonly draftExercise: DraftExerciseFormState
	readonly locale: LessonBuilderLocale
	readonly t: LessonBuilderMessages
	readonly onSelectTypeIdx: (idx: number) => void
	readonly onUpdateDraft: (next: ConceptPack) => void
	readonly onAddProblemType: () => void
	readonly onRemoveProblemType: (idx: number) => void
	readonly onAddMethod: () => void
	readonly onRemoveMethod: (methodId: string) => void
	readonly onRemoveExercise: (exerciseId: string) => void
	readonly setDraftExercise: (
		updater: (prev: DraftExerciseFormState) => DraftExerciseFormState
	) => void
	readonly onAddExercise: () => void
}) {
	const patchActiveProblemType = (patch: Partial<ProblemType>) => {
		onUpdateDraft({
			...draftPack,
			problemTypes: problemTypes.map((pt, idx) =>
				idx === safeSelectedTypeIdx ? { ...pt, ...patch } : pt
			)
		})
	}

	return (
		<div className="space-y-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex flex-wrap items-center gap-1.5">
					{problemTypes.map((pt, idx) => (
						<Button
							key={pt.typeId}
							type="button"
							size="xs"
							variant={idx === safeSelectedTypeIdx ? "default" : "outline"}
							onClick={() => onSelectTypeIdx(idx)}
						>
							{pt.title}
						</Button>
					))}
				</div>
				<Button
					type="button"
					size="xs"
					variant="outline"
					data-slot="admin-add-problem-type-btn"
					onClick={onAddProblemType}
				>
					<Plus className="size-3.5" aria-hidden="true" />
					<span>Thêm Dạng bài</span>
				</Button>
			</div>

			{activeProblemType !== undefined ? (
				<div className="space-y-6 border-t border-border/75 pt-6">
					<div className="max-w-5xl space-y-4">
						<div className="grid gap-4 sm:grid-cols-2">
							<div className="space-y-1.5">
								<label
									htmlFor="admin-problem-type-title"
									className="text-xs font-semibold text-foreground"
								>
									Tiêu đề dạng bài
								</label>
								<Input
									id="admin-problem-type-title"
									variant="outline"
									aria-label="Tiêu đề dạng bài"
									className="h-9"
									value={activeProblemType.title}
									onChange={(e) => patchActiveProblemType({ title: e.currentTarget.value })}
								/>
							</div>
							<div className="space-y-1.5">
								<label
									htmlFor="admin-problem-type-signals"
									className="text-xs font-semibold text-foreground"
								>
									Dấu hiệu nhận biết dạng bài
								</label>
								<Input
									id="admin-problem-type-signals"
									variant="outline"
									aria-label="Dấu hiệu nhận biết dạng bài"
									className="h-9"
									value={activeProblemType.recognitionSignals}
									onChange={(e) =>
										patchActiveProblemType({
											recognitionSignals: e.currentTarget.value
										})
									}
								/>
							</div>
						</div>

						<div className="space-y-1.5">
							<p className="text-xs font-semibold text-foreground">Bài toán mẫu của dạng bài</p>
							<LazyStemMarkdownEditor
								docId={`admin-problem-stmt-${draftPack.conceptId}-${activeProblemType.typeId}`}
								variant="composer"
								locale={locale}
								ariaLabel="Bài toán mẫu của dạng bài"
								value={activeProblemType.problemStatementMarkdown}
								onChange={(val) => patchActiveProblemType({ problemStatementMarkdown: val })}
							/>
						</div>
					</div>

					<div className="max-w-5xl space-y-3 border-t border-border/75 pt-6">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<h3 className="text-sm font-semibold text-foreground">
								Các hướng tiếp cận ({activeProblemType.methods.length} cách)
							</h3>
							<div className="flex shrink-0 flex-wrap items-center gap-2">
								{problemTypes.length > 1 ? (
									<Button
										type="button"
										size="xs"
										variant="ghost"
										data-slot="admin-delete-problem-type-btn"
										className="text-muted-foreground hover:text-destructive-border"
										onClick={() => onRemoveProblemType(safeSelectedTypeIdx)}
									>
										<Trash2 className="size-3.5" aria-hidden="true" />
										<span>Xóa Dạng bài này</span>
									</Button>
								) : null}
								<Button
									type="button"
									size="xs"
									variant="outline"
									data-slot="admin-add-method-btn"
									onClick={onAddMethod}
								>
									<Plus className="size-3.5" aria-hidden="true" />
									<span>Thêm Cách giải cho Dạng này</span>
								</Button>
							</div>
						</div>

						{activeProblemType.methods.length > 0 ? (
							<div className="flex flex-wrap gap-2">
								{activeProblemType.methods.map((method) => (
									<div
										key={method.methodId}
										className="inline-flex items-center gap-1.5 rounded bg-muted/35 px-3 py-1.5 text-xs text-foreground"
									>
										<span>{method.label}</span>
										{activeProblemType.methods.length > 1 ? (
											<Button
												type="button"
												size="xs"
												variant="ghost"
												data-slot="admin-delete-method-btn"
												aria-label={`${t.admin.examsActionDelete}: ${method.label}`}
												className="h-5 min-h-0 px-1 text-muted-foreground hover:text-destructive-border"
												onClick={() => onRemoveMethod(method.methodId)}
											>
												<X className="size-3" aria-hidden="true" />
											</Button>
										) : null}
									</div>
								))}
							</div>
						) : null}
					</div>

					<AdminExerciseDraftForm
						conceptId={draftPack.conceptId}
						activeProblemType={activeProblemType}
						draftExercise={draftExercise}
						locale={locale}
						t={t}
						setDraftExercise={setDraftExercise}
						onRemoveExercise={onRemoveExercise}
						onAddExercise={onAddExercise}
					/>
				</div>
			) : null}
		</div>
	)
}

const AdminLessonJsonPreviewPanel = memo(function AdminLessonJsonPreviewPanel({
	draftPack,
	jsonInputText,
	previewResolution,
	onChangeJsonText,
	onImportJson
}: {
	readonly draftPack: ConceptPack
	readonly jsonInputText: string
	readonly previewResolution: JsonPreviewResolution
	readonly onChangeJsonText: (nextText: string) => void
	readonly onImportJson: () => void
}) {
	const deferredJsonText = useDeferredValue(jsonInputText)
	const deferredPreviewResolution = useDeferredValue(previewResolution)

	return (
		<div className="space-y-5">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="space-y-0.5">
					<h3 className="text-sm font-semibold text-foreground">
						JSON chuẩn ConceptPack & Xem trước KaTeX
					</h3>
					<p className="text-xs text-muted-foreground">
						Dán toàn bộ cấu trúc JSON của một chuyên đề để nhập hàng loạt dạng bài và bài tập, hoặc
						sao chép JSON hiện tại để lưu trữ.
					</p>
				</div>
				<Button
					type="button"
					size="sm"
					variant="outline"
					data-slot="admin-import-lesson-json-btn"
					onClick={onImportJson}
				>
					Nhập & Xuất bản từ JSON
				</Button>
			</div>

			<div className="grid gap-6 lg:grid-cols-2">
				<LazyJsonCodeEditor
					ariaLabel="JSON ConceptPack"
					value={jsonInputText}
					onChange={onChangeJsonText}
				/>
				<ConceptPackJsonPreview
					jsonInputText={deferredJsonText}
					fallbackPack={draftPack}
					precomputedResolution={deferredPreviewResolution}
				/>
			</div>
		</div>
	)
})

type LessonEditorTab = "overview" | "practice" | "json"

interface LessonEditorDraftState {
	readonly draftPack: ConceptPack
	readonly jsonInputText: string | null
	readonly jsonPreviewResolution: JsonPreviewResolution | null
}

export function AdminLessonEditorSurface({
	initialPack,
	existingPacks,
	mode = "edit",
	headingLevel = "h1",
	onSaveConceptPack,
	onOpenStudentLesson,
	onDraftDirty,
	externalStatusBanner = null
}: AdminLessonEditorSurfaceProps) {
	const { locale, t } = useI18n()
	const editorStateAtom = useMemo(
		() =>
			Atom.make<LessonEditorDraftState>({
				draftPack: initialPack,
				jsonInputText: null,
				jsonPreviewResolution: null
			}),
		[]
	)
	const activeTabAtom = useMemo(() => Atom.make<LessonEditorTab>("overview"), [])
	const selectedTypeIdxAtom = useMemo(() => Atom.make(0), [])
	const statusBannerAtom = useMemo(() => Atom.make<LessonStatusBanner | null>(null), [])
	const draftExerciseAtom = useMemo(
		() => Atom.make<DraftExerciseFormState>(INITIAL_DRAFT_EXERCISE_FORM),
		[]
	)

	const [editorState, setEditorState] = useAtom(editorStateAtom)
	const [activeTab, setActiveTab] = useAtom(activeTabAtom)
	const [selectedTypeIdx, setSelectedTypeIdx] = useAtom(selectedTypeIdxAtom)
	const [statusBanner, setStatusBanner] = useAtom(statusBannerAtom)
	const [draftExercise, setDraftExercise] = useAtom(draftExerciseAtom)

	const onDraftDirtyRef = useRef(onDraftDirty)
	onDraftDirtyRef.current = onDraftDirty
	const activeTabRef = useRef<LessonEditorTab>(activeTab)
	activeTabRef.current = activeTab

	const { draftPack } = editorState
	const activeBanner = statusBanner ?? externalStatusBanner
	const currentStatus = draftPack.status ?? "published"

	const markDirty = useCallback(() => {
		onDraftDirtyRef.current?.()
	}, [])

	const setJsonInputText = useCallback(
		(nextText: string) => {
			markDirty()
			setEditorState((prev) => {
				const resolution = resolveConceptPackJsonPreview(nextText, prev.draftPack)
				return {
					draftPack: resolution._tag === "Live" ? resolution.pack : prev.draftPack,
					jsonInputText: nextText,
					jsonPreviewResolution: resolution
				}
			})
		},
		[markDirty, setEditorState]
	)

	const updateDraft = useCallback(
		(updater: ConceptPack | ((prev: ConceptPack) => ConceptPack)) => {
			markDirty()
			setEditorState((prev) => {
				const nextPack = typeof updater === "function" ? updater(prev.draftPack) : updater
				if (nextPack === prev.draftPack) {
					return prev
				}
				return {
					draftPack: nextPack,
					jsonInputText: activeTabRef.current === "json" ? encodeConceptPackJson(nextPack) : null,
					jsonPreviewResolution:
						activeTabRef.current === "json" ? { _tag: "Live", pack: nextPack } : null
				}
			})
		},
		[markDirty, setEditorState]
	)

	const handleTabChange = useCallback(
		(nextValue: string) => {
			if (nextValue !== "overview" && nextValue !== "practice" && nextValue !== "json") {
				return
			}
			activeTabRef.current = nextValue
			if (nextValue === "json") {
				setEditorState((prev) =>
					prev.jsonInputText !== null && prev.jsonPreviewResolution !== null
						? prev
						: {
								draftPack: prev.draftPack,
								jsonInputText: prev.jsonInputText ?? encodeConceptPackJson(prev.draftPack),
								jsonPreviewResolution: prev.jsonPreviewResolution ?? {
									_tag: "Live",
									pack: prev.draftPack
								}
							}
				)
			}
			setActiveTab(nextValue)
		},
		[setActiveTab, setEditorState]
	)

	const resolvedJsonText =
		activeTab === "json" ? (editorState.jsonInputText ?? encodeConceptPackJson(draftPack)) : ""
	const resolvedJsonPreview: JsonPreviewResolution =
		activeTab === "json"
			? (editorState.jsonPreviewResolution ?? { _tag: "Live", pack: draftPack })
			: { _tag: "Live", pack: draftPack }

	const problemTypes: ReadonlyArray<ProblemType> = draftPack.problemTypes ?? []
	const safeSelectedTypeIdx =
		problemTypes.length === 0 ? 0 : Math.min(Math.max(0, selectedTypeIdx), problemTypes.length - 1)
	const activeProblemType: ProblemType | undefined = problemTypes[safeSelectedTypeIdx]

	const dispatchSaveResult = (candidatePack: ConceptPack, successMessage: string) => {
		const saveResult = onSaveConceptPack(candidatePack)
		setStatusBanner({
			kind: "success",
			message: successMessage
		})
		if (saveResult instanceof Promise) {
			void saveResult.then(
				(ok) => {
					if (ok === false) {
						setStatusBanner({
							kind: "error",
							message: t.admin.moderationStatusFailed
						})
					}
				},
				() => {
					setStatusBanner({
						kind: "error",
						message: t.admin.moderationStatusFailed
					})
				}
			)
		}
	}

	const savePackWithStatus = (nextStatus: ConceptPublicationStatus) => {
		const candidatePack = buildCandidateConceptPack(draftPack, existingPacks, nextStatus)
		if (candidatePack.title.trim().length === 0) {
			setStatusBanner({
				kind: "error",
				message: "Tiêu đề chuyên đề không được để trống."
			})
			return
		}
		const deepValidation = Effect.runSyncExit(validateConceptPackDeep(candidatePack))
		if (Exit.isFailure(deepValidation)) {
			setStatusBanner({
				kind: "error",
				message: `Nội dung hoặc cây suy luận ngược chưa hợp lệ: ${String(deepValidation.cause)}`
			})
			return
		}
		updateDraft(candidatePack)
		dispatchSaveResult(candidatePack, buildSavedStatusMessage(candidatePack, nextStatus, t))
	}

	const handleImportJson = useCallback(() => {
		const currentText = editorState.jsonInputText ?? encodeConceptPackJson(draftPack)
		const resolution = resolveConceptPackJsonPreview(currentText, draftPack)
		if (resolution._tag !== "Live") {
			setStatusBanner({
				kind: "error",
				message: "JSON không đúng cấu trúc ConceptPack. Hãy kiểm tra lại các trường bắt buộc."
			})
			return
		}
		const deepCheck = Effect.runSyncExit(validateConceptPackDeep(resolution.pack))
		if (Exit.isFailure(deepCheck)) {
			setStatusBanner({
				kind: "error",
				message: `Dữ liệu trong JSON không hợp lệ: ${String(deepCheck.cause)}`
			})
			return
		}
		const candidatePack = buildCandidateConceptPack(
			resolution.pack,
			existingPacks,
			resolution.pack.status ?? "published"
		)
		markDirty()
		setEditorState({
			draftPack: candidatePack,
			jsonInputText: encodeConceptPackJson(candidatePack),
			jsonPreviewResolution: { _tag: "Live", pack: candidatePack }
		})
		setSelectedTypeIdx(0)
		dispatchSaveResult(
			candidatePack,
			`Đã nhập JSON và xuất bản chuyên đề "${candidatePack.title}" thành công.`
		)
	}, [
		draftPack,
		editorState.jsonInputText,
		existingPacks,
		markDirty,
		setEditorState,
		setSelectedTypeIdx,
		setStatusBanner
	])

	const handleAddProblemType = () => {
		const newPt = buildNextProblemType(draftPack, problemTypes, activeProblemType)
		const nextTypes = [...problemTypes, newPt]
		updateDraft({ ...draftPack, problemTypes: nextTypes })
		setSelectedTypeIdx(nextTypes.length - 1)
	}

	const handleAddMethodToActiveType = () => {
		if (activeProblemType === undefined) {
			return
		}
		const newMethod = buildNextSolutionMethod(activeProblemType, draftPack)
		const nextTypes = problemTypes.map((pt, idx) =>
			idx === safeSelectedTypeIdx ? { ...pt, methods: [...pt.methods, newMethod] } : pt
		)
		updateDraft({ ...draftPack, problemTypes: nextTypes })
	}

	const handleAddExerciseToActiveType = () => {
		if (activeProblemType === undefined || draftExercise.title.trim().length === 0) {
			return
		}
		const result = buildNewPracticeExercise(activeProblemType, draftExercise, t)
		if (!result.ok) {
			setStatusBanner({ kind: "error", message: result.errorMessage })
			return
		}
		const existingExercises = activeProblemType.practiceExercises ?? []
		const nextTypes = problemTypes.map((pt, idx) =>
			idx === safeSelectedTypeIdx
				? { ...pt, practiceExercises: [...existingExercises, result.exercise] }
				: pt
		)
		updateDraft({ ...draftPack, problemTypes: nextTypes })
		setDraftExercise((prev) => ({
			...INITIAL_DRAFT_EXERCISE_FORM,
			difficulty: prev.difficulty,
			questionType: prev.questionType
		}))
	}

	const handleRemoveProblemType = (idxToRemove: number) => {
		if (problemTypes.length <= 1) {
			return
		}
		updateDraft({
			...draftPack,
			problemTypes: problemTypes.filter((_, idx) => idx !== idxToRemove)
		})
		setSelectedTypeIdx(0)
	}

	const handleRemoveMethodFromActiveType = (methodIdToRemove: string) => {
		if (activeProblemType === undefined || activeProblemType.methods.length <= 1) {
			return
		}
		const nextTypes = problemTypes.map((pt, idx) =>
			idx === safeSelectedTypeIdx
				? {
						...pt,
						methods: pt.methods.filter((m) => m.methodId !== methodIdToRemove)
					}
				: pt
		)
		updateDraft({ ...draftPack, problemTypes: nextTypes })
	}

	const handleRemoveExerciseFromActiveType = (exerciseIdToRemove: string) => {
		if (activeProblemType === undefined) {
			return
		}
		const existingExercises = activeProblemType.practiceExercises ?? []
		const nextTypes = problemTypes.map((pt, idx) =>
			idx === safeSelectedTypeIdx
				? {
						...pt,
						practiceExercises: existingExercises.filter(
							(ex) => ex.exerciseId !== exerciseIdToRemove
						)
					}
				: pt
		)
		updateDraft({ ...draftPack, problemTypes: nextTypes })
	}

	const headingText =
		draftPack.title.trim().length > 0 ? draftPack.title : t.admin.lessonsBreadcrumbCreate

	return (
		<div data-slot="admin-lesson-editor-surface" className="space-y-5">
			<header className="flex flex-wrap items-start justify-between gap-4">
				<div className="min-w-0 space-y-1">
					{headingLevel === "h1" ? (
						<h1 className="truncate text-2xl font-bold tracking-tight text-foreground">
							{headingText}
						</h1>
					) : (
						<h2 className="truncate text-lg font-bold tracking-tight text-foreground">
							{headingText}
						</h2>
					)}
					<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
						<span className="font-mono">{draftPack.conceptId}</span>
						<span aria-hidden="true">·</span>
						<span>{formatSubjectLabel(draftPack.subject, locale)}</span>
						<span aria-hidden="true">·</span>
						<span className="tabular-nums">v{String(draftPack.version)}</span>
						<Badge variant={STATUS_BADGE_VARIANTS[currentStatus]} className="whitespace-nowrap">
							{formatPublicationStatusLabel(currentStatus, t)}
						</Badge>
					</div>
				</div>

				<div className="flex shrink-0 flex-wrap items-center gap-2">
					{onOpenStudentLesson !== undefined && mode !== "create" ? (
						<Button
							type="button"
							size="sm"
							variant="ghost"
							data-slot="admin-open-lesson-student-btn"
							onClick={() => onOpenStudentLesson(draftPack.conceptId)}
						>
							<ExternalLink className="size-3.5" aria-hidden="true" />
							<span>{t.admin.lessonsActionPreview}</span>
						</Button>
					) : null}
					<Button
						type="button"
						size="sm"
						variant="outline"
						data-slot="admin-save-draft-lesson-btn"
						onClick={() => savePackWithStatus("draft")}
					>
						Lưu bản nháp
					</Button>
					{draftPack.status === "archived" ? (
						<Button
							type="button"
							size="sm"
							variant="outline"
							data-slot="admin-save-archived-lesson-btn"
							onClick={() => savePackWithStatus("archived")}
						>
							{t.admin.lessonSaveArchivedBtn}
						</Button>
					) : null}
					<Button
						type="button"
						size="sm"
						variant="default"
						data-slot="admin-save-lesson-btn"
						onClick={() => savePackWithStatus("published")}
					>
						Lưu & Xuất bản Bài học
					</Button>
				</div>
			</header>

			{activeBanner !== null ? (
				<div
					role="status"
					data-slot="admin-lesson-status-banner"
					className={
						activeBanner.kind === "error"
							? "rounded border border-destructive-border/50 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-foreground"
							: "rounded border border-primary-border/60 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground dark:bg-primary/15"
					}
				>
					{activeBanner.message}
				</div>
			) : null}

			<div className="overflow-hidden rounded border border-border/80 bg-card">
				<Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
					<TabsList className="flex flex-wrap items-stretch gap-1 border-b border-border/80 bg-muted/20 px-4">
						<TabsTrigger
							value="overview"
							data-slot="admin-lesson-tab-overview"
							className="flex-none px-4 py-3"
						>
							{t.admin.lessonsTabOverview}
						</TabsTrigger>
						<TabsTrigger
							value="practice"
							data-slot="admin-lesson-tab-practice"
							className="flex-none px-4 py-3"
						>
							{t.admin.lessonsTabPractice} ({problemTypes.length})
						</TabsTrigger>
						<TabsTrigger
							value="json"
							data-slot="admin-lesson-tab-json"
							className="flex-none px-4 py-3"
						>
							{t.admin.lessonsTabJson}
						</TabsTrigger>
					</TabsList>

					<TabsContent value="overview" className="space-y-7 p-6">
						<AdminLessonBasicFields
							title={draftPack.title}
							conceptId={draftPack.conceptId}
							subject={draftPack.subject}
							track={draftPack.track}
							gradeOrTrack={draftPack.gradeOrTrack}
							topicSlug={draftPack.topicSlug}
							chapterSlug={draftPack.chapterSlug}
							status={draftPack.status}
							curriculumStream={draftPack.curriculumStream}
							locale={locale}
							t={t}
							onUpdateDraft={updateDraft}
						/>
						<div className="space-y-7">
							<Eli5EditorSection
								conceptId={draftPack.conceptId}
								summaryQuestion={draftPack.eli5Block?.summaryQuestion ?? ""}
								bodyMarkdown={draftPack.eli5Block?.bodyMarkdown ?? ""}
								locale={locale}
								onUpdateDraft={updateDraft}
							/>
							<AnalogyEditorSection
								conceptId={draftPack.conceptId}
								heading={t.community.everydayAnalogyLabel}
								title={draftPack.analogyBlock.title}
								bodyMarkdown={draftPack.analogyBlock.bodyMarkdown}
								locale={locale}
								onUpdateDraft={updateDraft}
							/>
							<RealWorldEditorSection
								conceptId={draftPack.conceptId}
								heading={t.conceptReader.realWorldAria}
								phenomenonQuestion={draftPack.realWorldHook.phenomenonQuestion}
								explanationMarkdown={draftPack.realWorldHook.explanationMarkdown}
								locale={locale}
								onUpdateDraft={updateDraft}
							/>
							<ArticleEditorSection
								conceptId={draftPack.conceptId}
								articleMarkdown={draftPack.realWorldHook.articleMarkdown ?? ""}
								locale={locale}
								onUpdateDraft={updateDraft}
							/>
						</div>
					</TabsContent>

					<TabsContent value="practice" className="p-6">
						<AdminLessonProblemTypesPanel
							draftPack={draftPack}
							problemTypes={problemTypes}
							safeSelectedTypeIdx={safeSelectedTypeIdx}
							activeProblemType={activeProblemType}
							draftExercise={draftExercise}
							locale={locale}
							t={t}
							onSelectTypeIdx={setSelectedTypeIdx}
							onUpdateDraft={updateDraft}
							onAddProblemType={handleAddProblemType}
							onRemoveProblemType={handleRemoveProblemType}
							onAddMethod={handleAddMethodToActiveType}
							onRemoveMethod={handleRemoveMethodFromActiveType}
							onRemoveExercise={handleRemoveExerciseFromActiveType}
							setDraftExercise={setDraftExercise}
							onAddExercise={handleAddExerciseToActiveType}
						/>
					</TabsContent>

					<TabsContent value="json" data-slot="admin-lesson-json-panel" className="p-6">
						<AdminLessonJsonPreviewPanel
							draftPack={draftPack}
							jsonInputText={resolvedJsonText}
							previewResolution={resolvedJsonPreview}
							onChangeJsonText={setJsonInputText}
							onImportJson={handleImportJson}
						/>
					</TabsContent>
				</Tabs>
			</div>
		</div>
	)
}

interface LegacySelectionState {
	readonly explicitPack: ConceptPack | null
	readonly selectionNonce: number
	readonly statusBanner: LessonStatusBanner | null
}

export function AdminLessonBuilder({
	packs,
	isLoading = false,
	onSaveConceptPack,
	onDeleteConceptPack,
	onOpenStudentLesson
}: AdminLessonBuilderProps) {
	const { t } = useI18n()
	const fallbackNewPack = useMemo(() => makeDefaultNewConceptPack(), [])
	const selectionAtom = useMemo(
		() =>
			Atom.make<LegacySelectionState>({
				explicitPack: null,
				selectionNonce: 0,
				statusBanner: null
			}),
		[]
	)
	const [selection, setSelection] = useAtom(selectionAtom)
	const hasUserEditedRef = useRef(false)
	const lockedPackRef = useRef<ConceptPack | null>(null)
	const lockedKeyRef = useRef<string | null>(null)

	if (isLoading) {
		return <AdminLessonLoadingSkeleton label={t.admin.lessonsTitle} />
	}

	let activePack: ConceptPack
	let editorKey: string

	if (selection.explicitPack !== null) {
		activePack = selection.explicitPack
		editorKey = `explicit:${String(selection.selectionNonce)}:${selection.explicitPack.conceptId}`
	} else if (
		hasUserEditedRef.current &&
		lockedPackRef.current !== null &&
		lockedKeyRef.current !== null
	) {
		activePack = lockedPackRef.current
		editorKey = lockedKeyRef.current
	} else if (packs[0] !== undefined) {
		activePack = packs[0]
		editorKey = `auto:${packs[0].conceptId}`
	} else {
		activePack = fallbackNewPack
		editorKey = "auto:default"
	}

	const handleDraftDirty = () => {
		if (!hasUserEditedRef.current) {
			hasUserEditedRef.current = true
			lockedPackRef.current = activePack
			lockedKeyRef.current = editorKey
		}
	}

	const handleOpenCreateLesson = (defaultSubject?: Subject) => {
		hasUserEditedRef.current = false
		lockedPackRef.current = null
		lockedKeyRef.current = null
		const nextPack = makeDefaultNewConceptPack(defaultSubject ?? "chemistry")
		setSelection((prev) => ({
			explicitPack: nextPack,
			selectionNonce: prev.selectionNonce + 1,
			statusBanner: null
		}))
	}

	const handleOpenEditLesson = (conceptId: string) => {
		const target = packs.find((pack) => pack.conceptId === conceptId)
		if (target === undefined) {
			return
		}
		hasUserEditedRef.current = false
		lockedPackRef.current = null
		lockedKeyRef.current = null
		setSelection((prev) => ({
			explicitPack: target,
			selectionNonce: prev.selectionNonce + 1,
			statusBanner: null
		}))
	}

	const handleDeleteConceptPack = (conceptId: string) => {
		onDeleteConceptPack(conceptId)
		const isDeletingActive = activePack.conceptId === conceptId
		const fallbackPack =
			packs.find((item) => item.conceptId !== conceptId) ?? makeDefaultNewConceptPack()
		if (isDeletingActive) {
			hasUserEditedRef.current = false
			lockedPackRef.current = null
			lockedKeyRef.current = null
		}
		setSelection((prev) => ({
			explicitPack: isDeletingActive ? fallbackPack : prev.explicitPack,
			selectionNonce: isDeletingActive ? prev.selectionNonce + 1 : prev.selectionNonce,
			statusBanner: {
				kind: "success",
				message: `Đã xóa / khôi phục gốc cho chuyên đề "${conceptId}".`
			}
		}))
	}

	return (
		<section
			aria-label={t.admin.lessonsTitle}
			data-slot="admin-lesson-builder"
			className="space-y-8"
		>
			<AdminLessonsCatalogView
				packs={packs}
				onOpenCreateLesson={handleOpenCreateLesson}
				onOpenEditLesson={handleOpenEditLesson}
				onOpenStudentLesson={onOpenStudentLesson ?? (() => {})}
				onDeleteConceptPack={handleDeleteConceptPack}
			/>

			<div className="border-t border-border/75 pt-6">
				<AdminLessonEditorSurface
					key={editorKey}
					initialPack={activePack}
					existingPacks={packs}
					headingLevel="h2"
					onSaveConceptPack={onSaveConceptPack}
					onOpenStudentLesson={onOpenStudentLesson}
					onDraftDirty={handleDraftDirty}
					externalStatusBanner={selection.statusBanner}
				/>
			</div>
		</section>
	)
}
