import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	type ConceptPublicationStatus,
	type CurriculumStream,
	formatGradeOrTrackLabel,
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
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	ComarkMarkdownRenderer,
	Input,
	Select,
	Skeleton,
	StemMarkdownRenderer,
	Table,
	TableBody,
	TableCell,
	TableRow,
	Textarea
} from "@ahademy/ui"
import { Effect, Exit, Schema } from "effect"
import { useEffect, useRef, useState } from "react"
import { AdminTableHeader } from "./domains/admin/AdminTableHeader"
import { useI18n } from "./i18n"
import { LazyStemMarkdownEditor } from "./shared/LazyStemMarkdownEditor"

const ALL_SUBJECTS: ReadonlyArray<Subject> = SELECTABLE_STEM_SUBJECTS

const decodeConceptPackJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(ConceptPack)
)
const encodeConceptPackJson = (pack: ConceptPack): string =>
	JSON.stringify(pack, null, 2)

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

function makeDefaultNewConceptPack(subject: Subject = "chemistry"): ConceptPack {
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

type DraftExerciseQuestionType =
	| "short_response"
	| "multiple_choice"
	| "true_false_cluster"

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
	if (
		trimmed.startsWith("$$") &&
		trimmed.endsWith("$$") &&
		trimmed.length >= 4
	) {
		return trimmed.slice(2, -2).trim()
	}
	if (
		trimmed.startsWith("$") &&
		trimmed.endsWith("$") &&
		trimmed.length >= 2
	) {
		return trimmed.slice(1, -1).trim()
	}
	return trimmed
}

function allocateNextNumericSuffix(
	existingIds: ReadonlyArray<string>,
	pattern: RegExp
): number {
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

function buildCandidateConceptPack(
	draftPack: ConceptPack,
	packs: ReadonlyArray<ConceptPack>,
	nextStatus: ConceptPublicationStatus
): ConceptPack {
	const sanitizedSlug = sanitizeTopicSlug(draftPack.topicSlug)
	const existingPack = packs.find(
		(item) => item.conceptId === draftPack.conceptId
	)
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
		return t.admin.lessonArchivedBannerFormat(
			candidatePack.title,
			candidatePack.conceptId
		)
	}
	return `Đã xuất bản chuyên đề "${candidatePack.title}" (${candidatePack.conceptId}) qua UpsertConceptPackRpc.`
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
	const cleanedMethod1Latex = stripOuterMathDelimiters(
		draftExercise.method1Latex
	)
	const cleanedMethod2Latex = stripOuterMathDelimiters(
		draftExercise.method2Latex
	)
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
						(draftExercise.questionType === "short_response"
							? `x = ${String(numericAns)}`
							: "x")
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
	const promptText =
		draftExercise.prompt.trim() ||
		"Tính giá trị đại lượng cần tìm trong bài toán."
	const explanationText =
		draftExercise.explanation.trim() ||
		(draftExercise.questionType === "short_response"
			? `$${String(numericAns)}$`
			: draftExercise.questionType === "multiple_choice"
				? t.editor.examOptionLabelFormat(
						EXERCISE_OPTION_LETTERS[safeCorrectIndex] ?? "A"
					)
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
						draftExercise.tfStatements[0].trim() ||
						t.editor.examStatementLabelFormat("a"),
					isTrue: draftExercise.tfTruthValues[0]
				},
				{
					textMarkdown:
						draftExercise.tfStatements[1].trim() ||
						t.editor.examStatementLabelFormat("b"),
					isTrue: draftExercise.tfTruthValues[1]
				},
				{
					textMarkdown:
						draftExercise.tfStatements[2].trim() ||
						t.editor.examStatementLabelFormat("c"),
					isTrue: draftExercise.tfTruthValues[2]
				},
				{
					textMarkdown:
						draftExercise.tfStatements[3].trim() ||
						t.editor.examStatementLabelFormat("d"),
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
			question: buildDraftExerciseQuestion(
				exId,
				draftExercise,
				numericAns,
				safeCorrectIndex,
				t
			),
			solutionMethods: buildDraftExerciseSolutionMethods(
				exId,
				draftExercise,
				numericAns
			)
		}
	}
}

function AdminLessonLoadingSkeleton() {
	return (
		<section
			aria-label="Soạn thảo & Quản lý Bài học"
			data-slot="admin-lessons-loading-skeleton"
			className="space-y-6"
		>
			<Skeleton className="h-8 w-80" />
			<Skeleton className="h-44 w-full" />
			<Skeleton className="h-64 w-full" />
		</section>
	)
}

function AdminLessonHeader({
	packCount,
	draftConceptId,
	onCreateNewPack,
	onOpenStudentLesson
}: {
	readonly packCount: number
	readonly draftConceptId: ConceptId
	readonly onCreateNewPack: () => void
	readonly onOpenStudentLesson?: ((conceptId: string) => void) | undefined
}) {
	return (
		<header className="flex flex-wrap items-start justify-between gap-4">
			<div className="space-y-1">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">RPC: UpsertConceptPack</Badge>
					<Badge variant="outline">Tổng số chuyên đề: {packCount}</Badge>
				</div>
				<h1 className="text-2xl font-bold tracking-tight">
					Quản lý & Soạn thảo Bài học, Chuyên đề, Dạng bài
				</h1>
				<p className="text-sm text-muted-foreground">
					Thêm mới hoặc chỉnh sửa trực tiếp các Topic (ví dụ: Cân bằng hóa học),
					giải thích ELI5, Analogy, Đa hướng giải và Thang bài tập 3 cấp độ mà
					không cần sửa file seed trong code.
				</p>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<Button
					type="button"
					size="xs"
					variant="default"
					data-slot="admin-create-lesson-btn"
					onClick={onCreateNewPack}
				>
					+ Tạo Chuyên đề / Topic mới
				</Button>
				{onOpenStudentLesson !== undefined ? (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="admin-open-lesson-student-btn"
						onClick={() => onOpenStudentLesson(draftConceptId)}
					>
						Mở xem trên Trang Học tập
					</Button>
				) : null}
			</div>
		</header>
	)
}

function AdminLessonCatalogCard({
	packs,
	filteredPacks,
	subjectFilter,
	activeConceptId,
	onSelectSubjectFilter,
	onSelectPackToEdit,
	onDeletePack
}: {
	readonly packs: ReadonlyArray<ConceptPack>
	readonly filteredPacks: ReadonlyArray<ConceptPack>
	readonly subjectFilter: "all" | Subject
	readonly activeConceptId: ConceptId
	readonly onSelectSubjectFilter: (filter: "all" | Subject) => void
	readonly onSelectPackToEdit: (pack: ConceptPack) => void
	readonly onDeletePack: (pack: ConceptPack) => void
}) {
	return (
		<Card size="sm" data-slot="admin-lesson-catalog-list">
			<CardHeader className="space-y-3">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<CardTitle>
							Danh mục Chuyên đề hiện có ({filteredPacks.length})
						</CardTitle>
						<CardDescription>
							Chọn một chuyên đề để chỉnh sửa nội dung, thêm dạng bài hoặc bổ
							sung bài tập tự luyện.
						</CardDescription>
					</div>

					<div className="flex flex-wrap items-center gap-1.5">
						<Button
							type="button"
							size="xs"
							variant={subjectFilter === "all" ? "default" : "secondary"}
							onClick={() => onSelectSubjectFilter("all")}
						>
							Tất cả môn ({packs.length})
						</Button>
						{ALL_SUBJECTS.map((subj) => (
							<Button
								key={subj}
								type="button"
								size="xs"
								variant={subjectFilter === subj ? "default" : "secondary"}
								onClick={() => onSelectSubjectFilter(subj)}
							>
								{SUBJECT_VI_LABELS[subj]}
							</Button>
						))}
					</div>
				</div>
			</CardHeader>
			<CardContent>
				<Table>
					<AdminTableHeader
						columns={[
							"Mã chuyên đề",
							"Môn học & Khối",
							"Tên chuyên đề (Topic)",
							"Số dạng bài & Bài tập",
							"Thao tác"
						]}
					/>
					<TableBody>
						{filteredPacks.map((pack) => {
							const typeCount = pack.problemTypes?.length ?? 0
							const exerciseCount = (pack.problemTypes ?? []).reduce(
								(acc, pt) => acc + (pt.practiceExercises?.length ?? 0),
								0
							)
							const isSelected = pack.conceptId === activeConceptId
							return (
								<TableRow
									key={pack.conceptId}
									data-slot="admin-lesson-catalog-row"
								>
									<TableCell className="font-mono text-xs">
										{pack.conceptId}
									</TableCell>
									<TableCell>
										<div className="flex flex-wrap items-center gap-1">
											<Badge variant="secondary">
												{SUBJECT_VI_LABELS[pack.subject]}
											</Badge>
											<Badge variant="outline">
												{formatGradeOrTrackLabel(pack.gradeOrTrack, "vi")}
											</Badge>
										</div>
									</TableCell>
									<TableCell className="font-semibold text-foreground">
										{pack.title}
									</TableCell>
									<TableCell className="text-xs text-muted-foreground">
										{typeCount} dạng bài • {exerciseCount} bài tập
									</TableCell>
									<TableCell>
										<div className="flex flex-wrap items-center gap-1.5">
											<Button
												type="button"
												size="xs"
												variant={isSelected ? "default" : "secondary"}
												data-slot="admin-edit-lesson-btn"
												onClick={() => onSelectPackToEdit(pack)}
											>
												{isSelected ? "Đang chỉnh sửa" : "Chỉnh sửa"}
											</Button>
											<Button
												type="button"
												size="xs"
												variant="secondary"
												data-slot="admin-delete-lesson-btn"
												onClick={() => onDeletePack(pack)}
											>
												Xóa / Khôi phục gốc
											</Button>
										</div>
									</TableCell>
								</TableRow>
							)
						})}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	)
}

function AdminLessonBasicFields({
	draftPack,
	onUpdateDraft
}: {
	readonly draftPack: ConceptPack
	readonly onUpdateDraft: (next: ConceptPack) => void
}) {
	return (
		<>
			<div className="grid gap-3 sm:grid-cols-2">
				<div className="space-y-1">
					<label
						htmlFor="admin-lesson-concept-id"
						className="text-xs font-semibold"
					>
						Mã chuyên đề (ConceptId)
					</label>
					<Input
						id="admin-lesson-concept-id"
						data-slot="admin-lesson-id-input"
						value={draftPack.conceptId}
						onChange={(e) =>
							onUpdateDraft({
								...draftPack,
								conceptId: sanitizeConceptSlugId(e.currentTarget.value)
							})
						}
					/>
				</div>

				<div className="space-y-1">
					<label htmlFor="admin-lesson-subject" className="text-xs font-semibold">
						Môn học
					</label>
					<Select.Root
						value={draftPack.subject}
						onValueChange={(nextSubject) => {
							if (nextSubject !== null) {
								onUpdateDraft({
									...draftPack,
									subject: nextSubject
								})
							}
						}}
					>
						<Select.Trigger
							id="admin-lesson-subject"
							data-slot="admin-lesson-subject-select"
							aria-label="Môn học"
							className="w-full text-xs font-semibold"
						>
							<Select.Value>
								{SUBJECT_VI_LABELS[draftPack.subject]} ({draftPack.subject})
							</Select.Value>
							<Select.Icon />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										{ALL_SUBJECTS.map((subj) => (
											<Select.Item key={subj} value={subj}>
												<Select.ItemText>
													{SUBJECT_VI_LABELS[subj]} ({subj})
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
			</div>

			<div className="grid gap-3 sm:grid-cols-2">
				<div className="space-y-1">
					<label htmlFor="admin-lesson-grade" className="text-xs font-semibold">
						Khối lớp (gradeOrTrack)
					</label>
					<Input
						id="admin-lesson-grade"
						value={draftPack.gradeOrTrack}
						onChange={(e) =>
							onUpdateDraft({
								...draftPack,
								gradeOrTrack: e.currentTarget.value
							})
						}
					/>
				</div>
				<div className="space-y-1">
					<label htmlFor="admin-lesson-slug" className="text-xs font-semibold">
						Slug chủ đề (topicSlug)
					</label>
					<Input
						id="admin-lesson-slug"
						value={draftPack.topicSlug}
						onChange={(e) =>
							onUpdateDraft({
								...draftPack,
								topicSlug: e.currentTarget.value
							})
						}
						onBlur={(e) => {
							const cleanedSlug = sanitizeTopicSlug(e.currentTarget.value)
							if (cleanedSlug !== draftPack.topicSlug) {
								onUpdateDraft({
									...draftPack,
									topicSlug: cleanedSlug
								})
							}
						}}
					/>
				</div>
			</div>

			<div className="grid gap-3 sm:grid-cols-3">
				<div className="space-y-1">
					<label htmlFor="admin-lesson-status" className="text-xs font-semibold">
						Trạng thái phát hành
					</label>
					<Select.Root
						value={draftPack.status ?? "published"}
						onValueChange={(nextStatus) => {
							if (nextStatus !== null) {
								onUpdateDraft({
									...draftPack,
									status: nextStatus as ConceptPublicationStatus
								})
							}
						}}
					>
						<Select.Trigger
							id="admin-lesson-status"
							data-slot="admin-lesson-status-select"
							aria-label="Trạng thái phát hành"
							className="w-full text-xs font-semibold"
						>
							<Select.Value>{draftPack.status ?? "published"}</Select.Value>
							<Select.Icon />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										{(["draft", "published", "archived"] as const).map((st) => (
											<Select.Item key={st} value={st}>
												<Select.ItemText>{st}</Select.ItemText>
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
					<label htmlFor="admin-lesson-stream" className="text-xs font-semibold">
						Luồng chương trình
					</label>
					<Select.Root
						value={draftPack.curriculumStream ?? "core"}
						onValueChange={(nextStream) => {
							if (nextStream !== null) {
								onUpdateDraft({
									...draftPack,
									curriculumStream: nextStream as CurriculumStream
								})
							}
						}}
					>
						<Select.Trigger
							id="admin-lesson-stream"
							aria-label="Luồng chương trình"
							className="w-full text-xs font-semibold"
						>
							<Select.Value>{draftPack.curriculumStream ?? "core"}</Select.Value>
							<Select.Icon />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										{(
											["core", "chuyen_de", "advanced", "extracurricular"] as const
										).map((stream) => (
											<Select.Item key={stream} value={stream}>
												<Select.ItemText>{stream}</Select.ItemText>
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
					<label htmlFor="admin-lesson-chapter" className="text-xs font-semibold">
						Chương (chapterSlug)
					</label>
					<Input
						id="admin-lesson-chapter"
						placeholder="chuong-1-ham-so"
						value={draftPack.chapterSlug ?? ""}
						onChange={(e) =>
							onUpdateDraft({
								...draftPack,
								chapterSlug: e.currentTarget.value
							})
						}
					/>
				</div>
			</div>

			{draftPack.subject === "informatics" ? (
				<div className="space-y-1">
					<label htmlFor="admin-lesson-track" className="text-xs font-semibold">
						Định hướng Tin học (GDPT 2018)
					</label>
					<Select.Root
						value={draftPack.track ?? "common"}
						onValueChange={(nextTrack) => {
							if (nextTrack !== null) {
								onUpdateDraft({
									...draftPack,
									track: nextTrack as InformaticsTrack
								})
							}
						}}
					>
						<Select.Trigger
							id="admin-lesson-track"
							aria-label="Định hướng Tin học"
							className="w-full text-xs font-semibold"
						>
							<Select.Value>{draftPack.track ?? "common"}</Select.Value>
							<Select.Icon />
						</Select.Trigger>
						<Select.Portal>
							<Select.Positioner>
								<Select.Popup>
									<Select.List>
										{(["common", "cs", "ict"] as const).map((tr) => (
											<Select.Item key={tr} value={tr}>
												<Select.ItemText>{tr}</Select.ItemText>
												<Select.ItemIndicator>✓</Select.ItemIndicator>
											</Select.Item>
										))}
									</Select.List>
								</Select.Popup>
							</Select.Positioner>
						</Select.Portal>
					</Select.Root>
				</div>
			) : null}

			<div className="space-y-1">
				<label htmlFor="admin-lesson-title" className="text-xs font-semibold">
					Tiêu đề Chuyên đề / Topic
				</label>
				<Input
					id="admin-lesson-title"
					data-slot="admin-lesson-title-input"
					value={draftPack.title}
					onChange={(e) =>
						onUpdateDraft({
							...draftPack,
							title: e.currentTarget.value
						})
					}
				/>
			</div>
		</>
	)
}

function AdminLessonIntuitionEditors({
	draftPack,
	locale,
	onUpdateDraft
}: {
	readonly draftPack: ConceptPack
	readonly locale: LessonBuilderLocale
	readonly onUpdateDraft: (next: ConceptPack) => void
}) {
	return (
		<>
			<div className="space-y-1 border-t border-border pt-2">
				<label htmlFor="admin-lesson-eli5-q" className="text-xs font-semibold">
					Câu hỏi dẫn nhập ELI5 (Giải thích cực dễ hiểu)
				</label>
				<Input
					id="admin-lesson-eli5-q"
					value={draftPack.eli5Block?.summaryQuestion ?? ""}
					onChange={(e) =>
						onUpdateDraft({
							...draftPack,
							eli5Block: {
								summaryQuestion: e.currentTarget.value,
								bodyMarkdown: draftPack.eli5Block?.bodyMarkdown ?? ""
							}
						})
					}
				/>
				<LazyStemMarkdownEditor
					docId={`admin-eli5-${draftPack.conceptId}`}
					variant="composer"
					locale={locale}
					ariaLabel="Nội dung giải thích ELI5"
					value={draftPack.eli5Block?.bodyMarkdown ?? ""}
					onChange={(nextEli5) =>
						onUpdateDraft({
							...draftPack,
							eli5Block: {
								summaryQuestion:
									draftPack.eli5Block?.summaryQuestion ?? "Giải thích ELI5",
								bodyMarkdown: nextEli5
							}
						})
					}
				/>
			</div>

			<div className="space-y-1 border-t border-border pt-2">
				<label
					htmlFor="admin-lesson-analogy-title"
					className="text-xs font-semibold"
				>
					Tiêu đề Ẩn dụ đời thường (Analogy)
				</label>
				<Input
					id="admin-lesson-analogy-title"
					value={draftPack.analogyBlock.title}
					onChange={(e) =>
						onUpdateDraft({
							...draftPack,
							analogyBlock: {
								...draftPack.analogyBlock,
								title: e.currentTarget.value
							}
						})
					}
				/>
				<LazyStemMarkdownEditor
					docId={`admin-analogy-${draftPack.conceptId}`}
					variant="composer"
					locale={locale}
					ariaLabel="Nội dung ẩn dụ đời thường"
					value={draftPack.analogyBlock.bodyMarkdown}
					onChange={(nextBody) =>
						onUpdateDraft({
							...draftPack,
							analogyBlock: {
								...draftPack.analogyBlock,
								bodyMarkdown: nextBody
							}
						})
					}
				/>
			</div>

			<div className="space-y-1 border-t border-border pt-2">
				<label
					htmlFor="admin-lesson-realworld-question"
					className="text-xs font-semibold"
				>
					Câu hỏi Ứng dụng thực tế (Real-World Hook)
				</label>
				<Input
					id="admin-lesson-realworld-question"
					data-slot="admin-lesson-realworld-question-input"
					value={draftPack.realWorldHook.phenomenonQuestion}
					onChange={(e) =>
						onUpdateDraft({
							...draftPack,
							realWorldHook: {
								...draftPack.realWorldHook,
								phenomenonQuestion: e.currentTarget.value
							}
						})
					}
				/>
				<LazyStemMarkdownEditor
					docId={`admin-realworld-body-${draftPack.conceptId}`}
					dataSlot="admin-lesson-realworld-body-input"
					variant="composer"
					locale={locale}
					ariaLabel="Giải thích ứng dụng thực tế"
					value={draftPack.realWorldHook.explanationMarkdown}
					onChange={(nextExplanation) =>
						onUpdateDraft({
							...draftPack,
							realWorldHook: {
								...draftPack.realWorldHook,
								explanationMarkdown: nextExplanation
							}
						})
					}
				/>
				<p className="block pt-1 text-xs font-semibold">
					Bài viết Phân tích Chuyên sâu (Markdown • Comark • STEM Blocks)
				</p>
				<LazyStemMarkdownEditor
					docId={`admin-article-${draftPack.conceptId}`}
					variant="document"
					enableSplitPreview
					previewMode="comark"
					ariaLabel="Bài viết phân tích chuyên sâu Markdown"
					locale={locale}
					placeholder="### 1. Cơ chế Khoa học & Nguyên lý Kỹ thuật&#10;- Quy luật cốt lõi: $F = m \cdot a$"
					value={draftPack.realWorldHook.articleMarkdown ?? ""}
					onChange={(nextArticle) => {
						onUpdateDraft({
							...draftPack,
							realWorldHook: {
								phenomenonQuestion:
									draftPack.realWorldHook.phenomenonQuestion,
								explanationMarkdown:
									draftPack.realWorldHook.explanationMarkdown,
								...(nextArticle.trim().length > 0
									? { articleMarkdown: nextArticle }
									: {})
							}
						})
					}}
					className="min-h-[16rem]"
				/>
			</div>
		</>
	)
}

function AdminLessonMetadataCard({
	draftPack,
	locale,
	t,
	onUpdateDraft,
	onSavePackWithStatus
}: {
	readonly draftPack: ConceptPack
	readonly locale: LessonBuilderLocale
	readonly t: LessonBuilderMessages
	readonly onUpdateDraft: (next: ConceptPack) => void
	readonly onSavePackWithStatus: (nextStatus: ConceptPublicationStatus) => void
}) {
	return (
		<Card size="sm">
			<CardHeader>
				<CardTitle>1. Thông tin Chuyên đề & Trực giác (ELI5 / Analogy)</CardTitle>
				<CardDescription>
					Thiết lập môn học, tiêu đề chuyên đề và 3 khối giải thích trực quan
					đầu bài.
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-3">
				<AdminLessonBasicFields
					draftPack={draftPack}
					onUpdateDraft={onUpdateDraft}
				/>
				<AdminLessonIntuitionEditors
					draftPack={draftPack}
					locale={locale}
					onUpdateDraft={onUpdateDraft}
				/>
				<div className="flex flex-wrap items-center gap-2 pt-2">
					<Button
						type="button"
						size="sm"
						variant="secondary"
						data-slot="admin-save-draft-lesson-btn"
						onClick={() => onSavePackWithStatus("draft")}
					>
						Lưu bản nháp
					</Button>
					{draftPack.status === "archived" ? (
						<Button
							type="button"
							size="sm"
							variant="secondary"
							data-slot="admin-save-archived-lesson-btn"
							onClick={() => onSavePackWithStatus("archived")}
						>
							{t.admin.lessonSaveArchivedBtn}
						</Button>
					) : null}
					<Button
						type="button"
						size="sm"
						variant="default"
						data-slot="admin-save-lesson-btn"
						onClick={() => onSavePackWithStatus("published")}
					>
						Lưu & Xuất bản Bài học
					</Button>
				</div>
			</CardContent>
		</Card>
	)
}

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
		<div
			data-slot="admin-lesson-mcq-options-editor"
			className="space-y-1.5 rounded border border-border/80 bg-muted/15 p-2.5"
		>
			<p className="text-[11px] font-semibold text-muted-foreground">
				{t.editor.lessonMcqOptionsLabel}
			</p>
			<div className="grid gap-2 sm:grid-cols-2">
				{EXERCISE_OPTION_LETTERS.map((letter, idx) => {
					const slot = idx as 0 | 1 | 2 | 3
					const isCorrect = draftExercise.mcqCorrectIndex === slot
					return (
						<div key={letter} className="space-y-1">
							<div className="flex items-center justify-between gap-1">
								<span className="text-[11px] font-semibold text-foreground">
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
										const next: [string, string, string, string] = [
											...prev.mcqOptions
										]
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
		<div
			data-slot="admin-lesson-tf-statements-editor"
			className="space-y-1.5 rounded border border-border/80 bg-muted/15 p-2.5"
		>
			<p className="text-[11px] font-semibold text-muted-foreground">
				{t.editor.lessonTfStatementsLabel}
			</p>
			<div className="grid gap-2 sm:grid-cols-2">
				{EXERCISE_STATEMENT_LETTERS.map((letter, idx) => {
					const slot = idx as 0 | 1 | 2 | 3
					const isTrue = draftExercise.tfTruthValues[slot]
					return (
						<div key={letter} className="space-y-1">
							<div className="flex items-center justify-between gap-1">
								<span className="text-[11px] font-semibold text-foreground">
									{t.editor.examStatementLabelFormat(letter)}
								</span>
								<Button
									type="button"
									size="xs"
									variant={isTrue ? "default" : "secondary"}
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
										const next: [string, string, string, string] = [
											...prev.tfStatements
										]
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
		<div className="space-y-2 border-t border-border pt-3">
			<p className="text-xs font-bold text-foreground">
				Thêm Bài tập tự luyện vào Dạng bài này (Hiện có{" "}
				{existingExercises.length} bài)
			</p>
			{existingExercises.length > 0 ? (
				<div className="flex flex-wrap gap-1.5 pb-1">
					{existingExercises.map((ex) => (
						<div
							key={ex.exerciseId}
							className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 text-xs"
						>
							<span>{ex.title}</span>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="admin-delete-exercise-btn"
								onClick={() => onRemoveExercise(ex.exerciseId)}
							>
								×
							</Button>
						</div>
					))}
				</div>
			) : null}
			<div className="grid gap-2 sm:grid-cols-3">
				<Input
					aria-label="Tiêu đề bài tập mới"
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
						aria-label="Cấp độ bài tập"
						data-slot="admin-exercise-difficulty-select"
						className="w-full text-xs font-semibold"
					>
						<Select.Value>
							{DIFFICULTY_LABELS[draftExercise.difficulty]}
						</Select.Value>
						<Select.Icon />
					</Select.Trigger>
					<Select.Portal>
						<Select.Positioner>
							<Select.Popup>
								<Select.List>
									<Select.Item value="basic">
										<Select.ItemText>Cơ bản</Select.ItemText>
										<Select.ItemIndicator>✓</Select.ItemIndicator>
									</Select.Item>
									<Select.Item value="intermediate">
										<Select.ItemText>Vận dụng</Select.ItemText>
										<Select.ItemIndicator>✓</Select.ItemIndicator>
									</Select.Item>
									<Select.Item value="advanced">
										<Select.ItemText>Nâng cao</Select.ItemText>
										<Select.ItemIndicator>✓</Select.ItemIndicator>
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
						aria-label="Loại câu hỏi bài tập"
						data-slot="admin-exercise-question-type-select"
						className="w-full text-xs font-semibold"
					>
						<Select.Value>
							{QUESTION_TYPE_LABELS[draftExercise.questionType]}
						</Select.Value>
						<Select.Icon />
					</Select.Trigger>
					<Select.Portal>
						<Select.Positioner>
							<Select.Popup>
								<Select.List>
									<Select.Item value="short_response">
										<Select.ItemText>
											Trả lời ngắn (Short Response)
										</Select.ItemText>
										<Select.ItemIndicator>✓</Select.ItemIndicator>
									</Select.Item>
									<Select.Item value="multiple_choice">
										<Select.ItemText>
											Trắc nghiệm 4 lựa chọn (MCQ)
										</Select.ItemText>
										<Select.ItemIndicator>✓</Select.ItemIndicator>
									</Select.Item>
									<Select.Item value="true_false_cluster">
										<Select.ItemText>
											Đúng / Sai 4 mệnh đề (True/False)
										</Select.ItemText>
										<Select.ItemIndicator>✓</Select.ItemIndicator>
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

			<div className="grid gap-2 sm:grid-cols-2">
				{draftExercise.questionType === "short_response" ? (
					<Input
						aria-label="Đáp số chuẩn (số)"
						inputMode="decimal"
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
			<div className="grid gap-2 sm:grid-cols-2">
				<Input
					aria-label="Tên Cách 1 của bài tập"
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
			<div className="grid gap-2 sm:grid-cols-2">
				<Input
					aria-label="Tên Cách 2 của bài tập"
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
			<Button
				type="button"
				size="xs"
				variant="secondary"
				data-slot="admin-add-exercise-btn"
				onClick={onAddExercise}
			>
				+ Thêm Bài tập vào Dạng bài
			</Button>
		</div>
	)
}

function AdminLessonProblemTypesCard({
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
		<Card size="sm">
			<CardHeader>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<CardTitle>
							2. Quản lý Dạng bài, Đa phương pháp & Bài tập 3 cấp độ
						</CardTitle>
						<CardDescription>
							Thêm dạng bài mới, bổ sung nhiều hướng giải và thêm bài tập Cơ bản
							/ Vận dụng / Nâng cao.
						</CardDescription>
					</div>
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="admin-add-problem-type-btn"
						onClick={onAddProblemType}
					>
						+ Thêm Dạng bài
					</Button>
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="flex flex-wrap gap-1.5">
					{problemTypes.map((pt, idx) => (
						<Button
							key={pt.typeId}
							type="button"
							size="xs"
							variant={idx === safeSelectedTypeIdx ? "default" : "secondary"}
							onClick={() => onSelectTypeIdx(idx)}
						>
							{pt.title}
						</Button>
					))}
				</div>

				{activeProblemType !== undefined ? (
					<div className="space-y-3 rounded border border-border bg-muted/15 p-3">
						<Input
							aria-label="Tiêu đề dạng bài"
							value={activeProblemType.title}
							onChange={(e) =>
								patchActiveProblemType({ title: e.currentTarget.value })
							}
						/>
						<Input
							aria-label="Dấu hiệu nhận biết dạng bài"
							value={activeProblemType.recognitionSignals}
							onChange={(e) =>
								patchActiveProblemType({
									recognitionSignals: e.currentTarget.value
								})
							}
						/>
						<LazyStemMarkdownEditor
							docId={`admin-problem-stmt-${draftPack.conceptId}-${activeProblemType.typeId}`}
							variant="composer"
							locale={locale}
							ariaLabel="Bài toán mẫu của dạng bài"
							value={activeProblemType.problemStatementMarkdown}
							onChange={(val) =>
								patchActiveProblemType({ problemStatementMarkdown: val })
							}
						/>

						<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
							<span className="text-xs font-bold">
								Các hướng tiếp cận ({activeProblemType.methods.length} cách)
							</span>
							<div className="flex flex-wrap items-center gap-1.5">
								{problemTypes.length > 1 ? (
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="admin-delete-problem-type-btn"
										onClick={() => onRemoveProblemType(safeSelectedTypeIdx)}
									>
										Xóa Dạng bài này
									</Button>
								) : null}
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="admin-add-method-btn"
									onClick={onAddMethod}
								>
									+ Thêm Cách giải cho Dạng này
								</Button>
							</div>
						</div>

						{activeProblemType.methods.length > 0 ? (
							<div className="flex flex-wrap gap-1.5">
								{activeProblemType.methods.map((method) => (
									<div
										key={method.methodId}
										className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 text-xs"
									>
										<span>{method.label}</span>
										{activeProblemType.methods.length > 1 ? (
											<Button
												type="button"
												size="xs"
												variant="secondary"
												data-slot="admin-delete-method-btn"
												onClick={() => onRemoveMethod(method.methodId)}
											>
												×
											</Button>
										) : null}
									</div>
								))}
							</div>
						) : null}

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
			</CardContent>
		</Card>
	)
}

function AdminLessonJsonPreviewCard({
	draftPack,
	jsonInputText,
	onChangeJsonText,
	onImportJson
}: {
	readonly draftPack: ConceptPack
	readonly jsonInputText: string
	readonly onChangeJsonText: (nextText: string) => void
	readonly onImportJson: () => void
}) {
	const articleMarkdown = draftPack.realWorldHook.articleMarkdown

	return (
		<Card size="sm" data-slot="admin-lesson-json-panel">
			<CardHeader className="flex flex-wrap items-center justify-between gap-2">
				<div>
					<CardTitle>
						3. Nhập / Xuất nhanh JSON chuẩn ConceptPack & Xem trước KaTeX
					</CardTitle>
					<CardDescription>
						Dán toàn bộ cấu trúc JSON của một chuyên đề để nhập hàng loạt dạng
						bài và bài tập, hoặc sao chép JSON hiện tại để lưu trữ.
					</CardDescription>
				</div>
				<Button
					type="button"
					size="xs"
					variant="secondary"
					data-slot="admin-import-lesson-json-btn"
					onClick={onImportJson}
				>
					Nhập & Xuất bản từ JSON
				</Button>
			</CardHeader>
			<CardContent className="grid gap-4 lg:grid-cols-2">
				<Textarea
					aria-label="JSON ConceptPack"
					className="min-h-48 font-mono text-xs"
					value={jsonInputText}
					onChange={(e) => onChangeJsonText(e.currentTarget.value)}
				/>
				<div className="space-y-2 rounded border border-border bg-muted/15 p-3 text-xs">
					<p className="font-bold uppercase tracking-wide text-muted-foreground">
						Xem trước trực tiếp Chuyên đề đang soạn
					</p>
					<p className="text-sm font-bold text-foreground">{draftPack.title}</p>
					{draftPack.eli5Block !== undefined ? (
						<div className="space-y-1">
							<p className="font-semibold text-foreground">
								ELI5: {draftPack.eli5Block.summaryQuestion}
							</p>
							<StemMarkdownRenderer markdown={draftPack.eli5Block.bodyMarkdown} />
						</div>
					) : null}
					{articleMarkdown !== undefined && articleMarkdown.trim().length > 0 ? (
						<div className="space-y-1 border-t border-border pt-2">
							<p className="font-semibold text-foreground">
								Xem trước Bài viết chuyên sâu (Comark)
							</p>
							<ComarkMarkdownRenderer
								markdown={articleMarkdown}
								showReadingTime
								showToc
							/>
						</div>
					) : null}
				</div>
			</CardContent>
		</Card>
	)
}

interface LessonEditorDraftState {
	readonly draftPack: ConceptPack
	readonly jsonInputText: string
}

export function AdminLessonBuilder({
	packs,
	isLoading = false,
	onSaveConceptPack,
	onDeleteConceptPack,
	onOpenStudentLesson
}: AdminLessonBuilderProps) {
	const { locale, t } = useI18n()
	const [subjectFilter, setSubjectFilter] = useState<"all" | Subject>("all")
	const [editorState, setEditorState] = useState<LessonEditorDraftState>(() => {
		const initialPack = packs[0] ?? makeDefaultNewConceptPack()
		return {
			draftPack: initialPack,
			jsonInputText: encodeConceptPackJson(initialPack)
		}
	})
	const [selectedTypeIdx, setSelectedTypeIdx] = useState(0)
	const [statusBanner, setStatusBanner] = useState<LessonStatusBanner | null>(
		null
	)
	const [draftExercise, setDraftExercise] = useState<DraftExerciseFormState>(
		INITIAL_DRAFT_EXERCISE_FORM
	)
	const hasUserEditedRef = useRef(false)
	const lastSyncedPackRef = useRef<ConceptPack | undefined>(packs[0])

	useEffect(() => {
		const nextFirstPack = packs[0]
		if (
			hasUserEditedRef.current ||
			nextFirstPack === undefined ||
			nextFirstPack === lastSyncedPackRef.current
		) {
			return
		}
		lastSyncedPackRef.current = nextFirstPack
		setEditorState({
			draftPack: nextFirstPack,
			jsonInputText: encodeConceptPackJson(nextFirstPack)
		})
		setSelectedTypeIdx(0)
	}, [packs])

	if (isLoading) {
		return <AdminLessonLoadingSkeleton />
	}

	const { draftPack, jsonInputText } = editorState
	const setJsonInputText = (nextText: string) => {
		hasUserEditedRef.current = true
		setEditorState((prev) => ({ ...prev, jsonInputText: nextText }))
	}

	const filteredPacks =
		subjectFilter === "all"
			? packs
			: packs.filter((p) => p.subject === subjectFilter)
	const problemTypes: ReadonlyArray<ProblemType> = draftPack.problemTypes ?? []
	const safeSelectedTypeIdx =
		problemTypes.length === 0
			? 0
			: Math.min(Math.max(0, selectedTypeIdx), problemTypes.length - 1)
	const activeProblemType: ProblemType | undefined =
		problemTypes[safeSelectedTypeIdx]

	const selectPackToEdit = (pack: ConceptPack) => {
		hasUserEditedRef.current = true
		setEditorState({
			draftPack: pack,
			jsonInputText: encodeConceptPackJson(pack)
		})
		setSelectedTypeIdx(0)
		setStatusBanner(null)
	}

	const updateDraft = (next: ConceptPack) => {
		hasUserEditedRef.current = true
		setEditorState({
			draftPack: next,
			jsonInputText: encodeConceptPackJson(next)
		})
	}

	const savePackWithStatus = (nextStatus: ConceptPublicationStatus) => {
		const candidatePack = buildCandidateConceptPack(
			draftPack,
			packs,
			nextStatus
		)
		if (candidatePack.title.trim().length === 0) {
			setStatusBanner({
				kind: "error",
				message: "Tiêu đề chuyên đề không được để trống."
			})
			return
		}
		const deepValidation = Effect.runSyncExit(
			validateConceptPackDeep(candidatePack)
		)
		if (Exit.isFailure(deepValidation)) {
			setStatusBanner({
				kind: "error",
				message: `Nội dung hoặc cây suy luận ngược chưa hợp lệ: ${String(deepValidation.cause)}`
			})
			return
		}
		updateDraft(candidatePack)
		onSaveConceptPack(candidatePack)
		setStatusBanner({
			kind: "success",
			message: buildSavedStatusMessage(candidatePack, nextStatus, t)
		})
	}

	const handleImportJson = () => {
		const decoded = decodeConceptPackJson(jsonInputText)
		if (decoded._tag === "None") {
			setStatusBanner({
				kind: "error",
				message:
					"JSON không đúng cấu trúc ConceptPack. Hãy kiểm tra lại các trường bắt buộc."
			})
			return
		}
		const deepCheck = Effect.runSyncExit(
			validateConceptPackDeep(decoded.value)
		)
		if (Exit.isFailure(deepCheck)) {
			setStatusBanner({
				kind: "error",
				message: `Dữ liệu trong JSON không hợp lệ: ${String(deepCheck.cause)}`
			})
			return
		}
		const candidatePack = buildCandidateConceptPack(
			decoded.value,
			packs,
			decoded.value.status ?? "published"
		)
		hasUserEditedRef.current = true
		setEditorState({
			draftPack: candidatePack,
			jsonInputText: encodeConceptPackJson(candidatePack)
		})
		setSelectedTypeIdx(0)
		onSaveConceptPack(candidatePack)
		setStatusBanner({
			kind: "success",
			message: `Đã nhập JSON và xuất bản chuyên đề "${candidatePack.title}" thành công.`
		})
	}

	const handleAddProblemType = () => {
		const newPt = buildNextProblemType(
			draftPack,
			problemTypes,
			activeProblemType
		)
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
			idx === safeSelectedTypeIdx
				? { ...pt, methods: [...pt.methods, newMethod] }
				: pt
		)
		updateDraft({ ...draftPack, problemTypes: nextTypes })
	}

	const handleAddExerciseToActiveType = () => {
		if (
			activeProblemType === undefined ||
			draftExercise.title.trim().length === 0
		) {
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
		if (
			activeProblemType === undefined ||
			activeProblemType.methods.length <= 1
		) {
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

	const handleDeletePack = (pack: ConceptPack) => {
		onDeleteConceptPack(pack.conceptId)
		if (draftPack.conceptId === pack.conceptId) {
			const fallbackPack =
				packs.find((item) => item.conceptId !== pack.conceptId) ??
				makeDefaultNewConceptPack()
			selectPackToEdit(fallbackPack)
		}
		setStatusBanner({
			kind: "success",
			message: `Đã xóa / khôi phục gốc cho chuyên đề "${pack.conceptId}".`
		})
	}

	return (
		<section
			aria-label="Soạn thảo & Quản lý Bài học"
			data-slot="admin-lesson-builder"
			className="space-y-6"
		>
			<AdminLessonHeader
				packCount={packs.length}
				draftConceptId={draftPack.conceptId}
				onCreateNewPack={() =>
					selectPackToEdit(
						makeDefaultNewConceptPack(
							subjectFilter === "all" ? "chemistry" : subjectFilter
						)
					)
				}
				onOpenStudentLesson={onOpenStudentLesson}
			/>

			{statusBanner !== null ? (
				<div
					role="status"
					data-slot="admin-lesson-status-banner"
					className="rounded border border-primary-border/60 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground dark:bg-primary/15"
				>
					{statusBanner.message}
				</div>
			) : null}

			<AdminLessonCatalogCard
				packs={packs}
				filteredPacks={filteredPacks}
				subjectFilter={subjectFilter}
				activeConceptId={draftPack.conceptId}
				onSelectSubjectFilter={setSubjectFilter}
				onSelectPackToEdit={selectPackToEdit}
				onDeletePack={handleDeletePack}
			/>

			<div className="grid gap-6 lg:grid-cols-2">
				<AdminLessonMetadataCard
					draftPack={draftPack}
					locale={locale}
					t={t}
					onUpdateDraft={updateDraft}
					onSavePackWithStatus={savePackWithStatus}
				/>
				<AdminLessonProblemTypesCard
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
			</div>

			<AdminLessonJsonPreviewCard
				draftPack={draftPack}
				jsonInputText={jsonInputText}
				onChangeJsonText={setJsonInputText}
				onImportJson={handleImportJson}
			/>
		</section>
	)
}
