import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	type PracticeDifficulty,
	type PracticeExercise,
	type ProblemType,
	QuestionId,
	type SolutionMethod,
	type Subject,
	SUBJECT_VI_LABELS,
	validateBackwardTree
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Input,
	Skeleton,
	StemMarkdownRenderer,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	Textarea
} from "@ahademy/ui"
import { Effect, Exit, Schema } from "effect"
import { useState } from "react"

const ALL_SUBJECTS: ReadonlyArray<Subject> = [
	"chemistry",
	"math",
	"physics",
	"biology",
	"informatics",
	"natural_science",
	"technology"
]

const decodeConceptPackJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(ConceptPack)
)
const encodeConceptPackJson = (pack: ConceptPack): string =>
	JSON.stringify(pack, null, 2)

function makeDefaultNewConceptPack(subject: Subject = "chemistry"): ConceptPack {
	const slug = `chuyen-de-moi-${String(Date.now()).slice(-4)}`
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
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-default"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-default"),
					targetSymbol: "X",
					promptQuestion: "Công thức nào dùng để tìm đại lượng mục tiêu X?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-default"),
					distractorRuleNodeIds: []
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-default"),
					formulaLatex: "X = a \\times b",
					explanation: "Áp dụng công thức cơ bản.",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("given-default")]
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-default"),
					factLabel: "Đề bài cho a = 2, b = 5",
					valueText: "X = 10"
				}
			]
		},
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
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-default"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-default"),
									targetSymbol: "X",
									promptQuestion: "Công thức nào dùng để tìm đại lượng mục tiêu X?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-default"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-default"),
									formulaLatex: "X = a \\times b",
									explanation: "Áp dụng công thức cơ bản.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-default")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-default"),
									factLabel: "Đề bài cho a = 2, b = 5",
									valueText: "X = 10"
								}
							]
						},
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

export interface AdminLessonBuilderProps {
	readonly packs: ReadonlyArray<ConceptPack>
	readonly isLoading?: boolean | undefined
	readonly onSaveConceptPack: (pack: ConceptPack) => void
	readonly onDeleteConceptPack: (conceptId: string) => void
	readonly onOpenStudentLesson?: ((conceptId: string) => void) | undefined
}

export function AdminLessonBuilder({
	packs,
	isLoading = false,
	onSaveConceptPack,
	onDeleteConceptPack,
	onOpenStudentLesson
}: AdminLessonBuilderProps) {
	const [subjectFilter, setSubjectFilter] = useState<"all" | Subject>("all")
	const initialPack = packs[0] ?? makeDefaultNewConceptPack()
	const [draftPack, setDraftPack] = useState<ConceptPack>(initialPack)
	const [selectedTypeIdx, setSelectedTypeIdx] = useState(0)
	const [jsonInputText, setJsonInputText] = useState(() =>
		encodeConceptPackJson(initialPack)
	)
	const [statusBanner, setStatusBanner] = useState<{
		readonly kind: "success" | "error"
		readonly message: string
	} | null>(null)

	// New exercise quick-add state
	const [newExTitle, setNewExTitle] = useState("")
	const [newExDifficulty, setNewExDifficulty] =
		useState<PracticeDifficulty>("basic")
	const [newExPrompt, setNewExPrompt] = useState("")
	const [newExAnswer, setNewExAnswer] = useState("10")
	const [newExExplanation, setNewExExplanation] = useState("")
	const [newExMethod1Label, setNewExMethod1Label] = useState(
		"Cách 1: Giải theo phương pháp chuẩn"
	)
	const [newExMethod1Latex, setNewExMethod1Latex] = useState("")
	const [newExMethod2Label, setNewExMethod2Label] = useState(
		"Cách 2: Giải nhanh bằng bảo toàn / nhận xét"
	)
	const [newExMethod2Latex, setNewExMethod2Latex] = useState("")

	if (isLoading) {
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

	const filteredPacks =
		subjectFilter === "all"
			? packs
			: packs.filter((p) => p.subject === subjectFilter)

	const problemTypes: ReadonlyArray<ProblemType> = draftPack.problemTypes ?? []
	const activeProblemType: ProblemType | undefined =
		problemTypes[selectedTypeIdx] ?? problemTypes[0]

	const selectPackToEdit = (pack: ConceptPack) => {
		setDraftPack(pack)
		setSelectedTypeIdx(0)
		setJsonInputText(encodeConceptPackJson(pack))
		setStatusBanner(null)
	}

	const updateDraft = (next: ConceptPack) => {
		setDraftPack(next)
		setJsonInputText(encodeConceptPackJson(next))
	}

	const handleSaveDraft = () => {
		if (draftPack.title.trim().length === 0) {
			setStatusBanner({
				kind: "error",
				message: "Tiêu đề chuyên đề không được để trống."
			})
			return
		}
		const treeValidation = Effect.runSyncExit(
			validateBackwardTree(draftPack.backwardTree)
		)
		if (Exit.isFailure(treeValidation)) {
			setStatusBanner({
				kind: "error",
				message: `Cây suy luận ngược chưa hợp lệ: ${String(treeValidation.cause)}`
			})
			return
		}

		onSaveConceptPack(draftPack)
		setStatusBanner({
			kind: "success",
			message: `Đã lưu và xuất bản chuyên đề "${draftPack.title}" (${draftPack.conceptId}) qua UpsertConceptPackRpc.`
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
		const treeCheck = Effect.runSyncExit(
			validateBackwardTree(decoded.value.backwardTree)
		)
		if (Exit.isFailure(treeCheck)) {
			setStatusBanner({
				kind: "error",
				message: `BackwardTree trong JSON không hợp lệ: ${String(treeCheck.cause)}`
			})
			return
		}
		setDraftPack(decoded.value)
		onSaveConceptPack(decoded.value)
		setStatusBanner({
			kind: "success",
			message: `Đã nhập JSON và xuất bản chuyên đề "${decoded.value.title}" thành công.`
		})
	}

	const handleAddProblemType = () => {
		const nextIdx = problemTypes.length + 1
		const newPt: ProblemType = {
			typeId: `${draftPack.topicSlug}-type-${String(nextIdx)}`,
			title: `Dạng ${String(nextIdx)}: Dạng bài toán mới`,
			recognitionSignals: "Dấu hiệu nhận biết dạng bài trong đề thi...",
			problemStatementMarkdown: "Đề bài ví dụ mẫu cho dạng bài này...",
			methods: activeProblemType?.methods ?? [],
			practiceExercises: []
		}
		const nextTypes = [...problemTypes, newPt]
		updateDraft({
			...draftPack,
			problemTypes: nextTypes
		})
		setSelectedTypeIdx(nextTypes.length - 1)
	}

	const handleAddMethodToActiveType = () => {
		if (activeProblemType === undefined) {
			return
		}
		const nextMethodNum = activeProblemType.methods.length + 1
		const newMethod: SolutionMethod = {
			methodId: `${activeProblemType.typeId}-m${String(nextMethodNum)}`,
			label: `Cách ${String(nextMethodNum)}: Phương pháp giải thứ ${String(nextMethodNum)}`,
			whenToUse: "Khi bài toán có dấu hiệu...",
			comparisonNote: "Ưu điểm: Nhanh và gọn hơn cách truyền thống.",
			backwardTree: draftPack.backwardTree,
			forwardExecution: draftPack.forwardExecution
		}
		const nextTypes = problemTypes.map((pt, idx) =>
			idx === selectedTypeIdx
				? { ...pt, methods: [...pt.methods, newMethod] }
				: pt
		)
		updateDraft({
			...draftPack,
			problemTypes: nextTypes
		})
	}

	const handleAddExerciseToActiveType = () => {
		if (activeProblemType === undefined || newExTitle.trim().length === 0) {
			return
		}
		const existingExercises = activeProblemType.practiceExercises ?? []
		const exNum = existingExercises.length + 1
		const exId = `${activeProblemType.typeId}-ex-${String(exNum)}-${String(Date.now()).slice(-3)}`
		const numericAns = Number(newExAnswer.replaceAll(",", "."))
		const validNumeric = Number.isFinite(numericAns) ? numericAns : 0

		const methods: Array<PracticeExercise["solutionMethods"][number]> = [
			{
				methodId: `${exId}-m1`,
				label: newExMethod1Label.trim() || "Cách 1: Phương pháp chuẩn",
				whenToUse: "Áp dụng trực tiếp theo công thức của dạng bài.",
				comparisonNote: "Chuẩn trình bày tự luận.",
				steps: [
					{
						stepNumber: 1,
						description: "Thực hiện phép tính theo Cách 1.",
						latexExpression:
							newExMethod1Latex.trim() ||
							`\\text{Đáp số} = ${String(validNumeric)}`
					}
				]
			}
		]
		if (newExMethod2Latex.trim().length > 0) {
			methods.push({
				methodId: `${exId}-m2`,
				label: newExMethod2Label.trim() || "Cách 2: Giải nhanh",
				whenToUse: "Dùng khi làm trắc nghiệm tốc độ cao.",
				comparisonNote: "Rút gọn bước trung gian.",
				steps: [
					{
						stepNumber: 1,
						description: "Thực hiện giải nhanh theo Cách 2.",
						latexExpression: newExMethod2Latex.trim()
					}
				]
			})
		}

		const newExercise: PracticeExercise = {
			exerciseId: exId,
			difficulty: newExDifficulty,
			title: newExTitle.trim(),
			question: {
				_tag: "ShortResponseQuestion",
				questionId: QuestionId.makeUnsafe(`q-${exId}`),
				promptMarkdown:
					newExPrompt.trim() || "Tính giá trị đại lượng cần tìm trong bài toán.",
				expectedNumericAnswer: validNumeric,
				tolerance: 0.05,
				explanationMarkdown:
					newExExplanation.trim() ||
					`Đáp số đúng là $${String(validNumeric)}$.`
			},
			solutionMethods: methods
		}

		const nextTypes = problemTypes.map((pt, idx) =>
			idx === selectedTypeIdx
				? {
						...pt,
						practiceExercises: [...existingExercises, newExercise]
					}
				: pt
		)
		updateDraft({
			...draftPack,
			problemTypes: nextTypes
		})
		setNewExTitle("")
		setNewExPrompt("")
		setNewExExplanation("")
		setNewExMethod1Latex("")
		setNewExMethod2Latex("")
	}

	return (
		<section
			aria-label="Soạn thảo & Quản lý Bài học"
			data-slot="admin-lesson-builder"
			className="space-y-6"
		>
			<header className="flex flex-wrap items-start justify-between gap-4">
				<div className="space-y-1">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="secondary">RPC: UpsertConceptPack</Badge>
						<Badge variant="outline">
							Tổng số chuyên đề: {packs.length}
						</Badge>
					</div>
					<h1 className="text-2xl font-bold tracking-tight">
						Quản lý & Soạn thảo Bài học, Chuyên đề, Dạng bài
					</h1>
					<p className="text-sm text-muted-foreground">
						Thêm mới hoặc chỉnh sửa trực tiếp các Topic (ví dụ: Cân bằng hóa
						học), giải thích ELI5, Analogy, Đa hướng giải và Thang bài tập 3 cấp
						độ mà không cần sửa file seed trong code.
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="button"
						size="xs"
						variant="default"
						data-slot="admin-create-lesson-btn"
						onClick={() => {
							const fresh = makeDefaultNewConceptPack(
								subjectFilter === "all" ? "chemistry" : subjectFilter
							)
							selectPackToEdit(fresh)
						}}
					>
						+ Tạo Chuyên đề / Topic mới
					</Button>
					{onOpenStudentLesson !== undefined ? (
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="admin-open-lesson-student-btn"
							onClick={() => onOpenStudentLesson(draftPack.conceptId)}
						>
							Mở xem trên Trang Học tập
						</Button>
					) : null}
				</div>
			</header>

			{statusBanner !== null ? (
				<div
					role="status"
					data-slot="admin-lesson-status-banner"
					className="rounded-md border-2 border-primary/40 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground"
				>
					{statusBanner.message}
				</div>
			) : null}

			<Card
				size="sm"
				data-slot="admin-lesson-catalog-list"
				className="border-2 border-border"
			>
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
								onClick={() => setSubjectFilter("all")}
							>
								Tất cả môn ({packs.length})
							</Button>
							{ALL_SUBJECTS.map((subj) => (
								<Button
									key={subj}
									type="button"
									size="xs"
									variant={subjectFilter === subj ? "default" : "secondary"}
									onClick={() => setSubjectFilter(subj)}
								>
									{SUBJECT_VI_LABELS[subj]}
								</Button>
							))}
						</div>
					</div>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Mã chuyên đề</TableHead>
								<TableHead>Môn học & Khối</TableHead>
								<TableHead>Tên chuyên đề (Topic)</TableHead>
								<TableHead>Số dạng bài & Bài tập</TableHead>
								<TableHead>Thao tác</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredPacks.map((pack) => {
								const typeCount = pack.problemTypes?.length ?? 0
								const exerciseCount = (pack.problemTypes ?? []).reduce(
									(acc, pt) => acc + (pt.practiceExercises?.length ?? 0),
									0
								)
								const isSelected = pack.conceptId === draftPack.conceptId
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
												<Badge variant="outline">{pack.gradeOrTrack}</Badge>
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
													onClick={() => selectPackToEdit(pack)}
												>
													{isSelected ? "Đang chỉnh sửa" : "Chỉnh sửa"}
												</Button>
												<Button
													type="button"
													size="xs"
													variant="secondary"
													data-slot="admin-delete-lesson-btn"
													onClick={() => {
														onDeleteConceptPack(pack.conceptId)
														setStatusBanner({
															kind: "success",
															message: `Đã xóa / khôi phục gốc cho chuyên đề "${pack.conceptId}".`
														})
													}}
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

			<div className="grid gap-6 lg:grid-cols-2">
				<Card size="sm" className="border-2 border-border">
					<CardHeader>
						<CardTitle>
							1. Thông tin Chuyên đề & Trực giác (ELI5 / Analogy)
						</CardTitle>
						<CardDescription>
							Thiết lập môn học, tiêu đề chuyên đề và 3 khối giải thích trực
							quan đầu bài.
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-3">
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
										updateDraft({
											...draftPack,
											conceptId: ConceptId.makeUnsafe(
												e.currentTarget.value.trim() || "custom-topic"
											)
										})
									}
								/>
							</div>

							<div className="space-y-1">
								<label
									htmlFor="admin-lesson-subject"
									className="text-xs font-semibold"
								>
									Môn học
								</label>
								<select
									id="admin-lesson-subject"
									data-slot="admin-lesson-subject-select"
									className="flex h-9 w-full rounded border-2 border-border bg-background px-3 py-1 text-xs font-semibold text-foreground"
									value={draftPack.subject}
									onChange={(e) =>
										updateDraft({
											...draftPack,
											subject: e.currentTarget.value as Subject
										})
									}
								>
									{ALL_SUBJECTS.map((subj) => (
										<option key={subj} value={subj}>
											{SUBJECT_VI_LABELS[subj]} ({subj})
										</option>
									))}
								</select>
							</div>
						</div>

						<div className="grid gap-3 sm:grid-cols-2">
							<div className="space-y-1">
								<label
									htmlFor="admin-lesson-grade"
									className="text-xs font-semibold"
								>
									Khối lớp (gradeOrTrack)
								</label>
								<Input
									id="admin-lesson-grade"
									value={draftPack.gradeOrTrack}
									onChange={(e) =>
										updateDraft({
											...draftPack,
											gradeOrTrack: e.currentTarget.value
										})
									}
								/>
							</div>
							<div className="space-y-1">
								<label
									htmlFor="admin-lesson-slug"
									className="text-xs font-semibold"
								>
									Slug chủ đề (topicSlug)
								</label>
								<Input
									id="admin-lesson-slug"
									value={draftPack.topicSlug}
									onChange={(e) =>
										updateDraft({
											...draftPack,
											topicSlug: e.currentTarget.value
										})
									}
								/>
							</div>
						</div>

						<div className="space-y-1">
							<label
								htmlFor="admin-lesson-title"
								className="text-xs font-semibold"
							>
								Tiêu đề Chuyên đề / Topic
							</label>
							<Input
								id="admin-lesson-title"
								data-slot="admin-lesson-title-input"
								value={draftPack.title}
								onChange={(e) =>
									updateDraft({
										...draftPack,
										title: e.currentTarget.value
									})
								}
							/>
						</div>

						<div className="space-y-1 border-t border-border pt-2">
							<label
								htmlFor="admin-lesson-eli5-q"
								className="text-xs font-semibold"
							>
								Câu hỏi dẫn nhập ELI5 (Giải thích cực dễ hiểu)
							</label>
							<Input
								id="admin-lesson-eli5-q"
								value={draftPack.eli5Block?.summaryQuestion ?? ""}
								onChange={(e) =>
									updateDraft({
										...draftPack,
										eli5Block: {
											summaryQuestion: e.currentTarget.value,
											bodyMarkdown: draftPack.eli5Block?.bodyMarkdown ?? ""
										}
									})
								}
							/>
							<Textarea
								aria-label="Nội dung giải thích ELI5"
								value={draftPack.eli5Block?.bodyMarkdown ?? ""}
								onChange={(e) =>
									updateDraft({
										...draftPack,
										eli5Block: {
											summaryQuestion:
												draftPack.eli5Block?.summaryQuestion ??
												"Giải thích ELI5",
											bodyMarkdown: e.currentTarget.value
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
									updateDraft({
										...draftPack,
										analogyBlock: {
											...draftPack.analogyBlock,
											title: e.currentTarget.value
										}
									})
								}
							/>
							<Textarea
								aria-label="Nội dung ẩn dụ đời thường"
								value={draftPack.analogyBlock.bodyMarkdown}
								onChange={(e) =>
									updateDraft({
										...draftPack,
										analogyBlock: {
											...draftPack.analogyBlock,
											bodyMarkdown: e.currentTarget.value
										}
									})
								}
							/>
						</div>

						<div className="pt-2">
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="admin-save-lesson-btn"
								onClick={handleSaveDraft}
							>
								Lưu & Xuất bản Bài học
							</Button>
						</div>
					</CardContent>
				</Card>

				<Card size="sm" className="border-2 border-border">
					<CardHeader>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<div>
								<CardTitle>
									2. Quản lý Dạng bài, Đa phương pháp & Bài tập 3 cấp độ
								</CardTitle>
								<CardDescription>
									Thêm dạng bài mới, bổ sung nhiều hướng giải và thêm bài tập
									Cơ bản / Vận dụng / Nâng cao.
								</CardDescription>
							</div>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="admin-add-problem-type-btn"
								onClick={handleAddProblemType}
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
									variant={idx === selectedTypeIdx ? "default" : "secondary"}
									onClick={() => setSelectedTypeIdx(idx)}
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
									onChange={(e) => {
										const val = e.currentTarget.value
										updateDraft({
											...draftPack,
											problemTypes: problemTypes.map((pt, idx) =>
												idx === selectedTypeIdx ? { ...pt, title: val } : pt
											)
										})
									}}
								/>
								<Input
									aria-label="Dấu hiệu nhận biết dạng bài"
									value={activeProblemType.recognitionSignals}
									onChange={(e) => {
										const val = e.currentTarget.value
										updateDraft({
											...draftPack,
											problemTypes: problemTypes.map((pt, idx) =>
												idx === selectedTypeIdx
													? { ...pt, recognitionSignals: val }
													: pt
											)
										})
									}}
								/>
								<Textarea
									aria-label="Bài toán mẫu của dạng bài"
									value={activeProblemType.problemStatementMarkdown}
									onChange={(e) => {
										const val = e.currentTarget.value
										updateDraft({
											...draftPack,
											problemTypes: problemTypes.map((pt, idx) =>
												idx === selectedTypeIdx
													? { ...pt, problemStatementMarkdown: val }
													: pt
											)
										})
									}}
								/>

								<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
									<span className="text-xs font-bold">
										Các hướng tiếp cận ({activeProblemType.methods.length} cách)
									</span>
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="admin-add-method-btn"
										onClick={handleAddMethodToActiveType}
									>
										+ Thêm Cách giải cho Dạng này
									</Button>
								</div>

								<div className="space-y-2 border-t border-border pt-3">
									<p className="text-xs font-bold text-foreground">
										Thêm Bài tập tự luyện vào Dạng bài này (Hiện có{" "}
										{activeProblemType.practiceExercises?.length ?? 0} bài)
									</p>
									<div className="grid gap-2 sm:grid-cols-3">
										<Input
											aria-label="Tiêu đề bài tập mới"
											placeholder="Ví dụ: Bài 4: Tính hiệu suất..."
											className="sm:col-span-2"
											value={newExTitle}
											onChange={(e) => setNewExTitle(e.currentTarget.value)}
										/>
										<select
											aria-label="Cấp độ bài tập"
											className="flex h-9 w-full rounded border-2 border-border bg-background px-2 py-1 text-xs font-semibold"
											value={newExDifficulty}
											onChange={(e) =>
												setNewExDifficulty(
													e.currentTarget.value as PracticeDifficulty
												)
											}
										>
											<option value="basic">Cơ bản</option>
											<option value="intermediate">Vận dụng</option>
											<option value="advanced">Nâng cao</option>
										</select>
									</div>
									<Textarea
										aria-label="Đề bài tập tự luyện (hỗ trợ KaTeX)"
										placeholder="Nhập đề bài tập (hỗ trợ công thức $...$)..."
										value={newExPrompt}
										onChange={(e) => setNewExPrompt(e.currentTarget.value)}
									/>
									<div className="grid gap-2 sm:grid-cols-2">
										<Input
											aria-label="Đáp số chuẩn (số)"
											placeholder="Đáp số chuẩn (ví dụ: 64)"
											value={newExAnswer}
											onChange={(e) => setNewExAnswer(e.currentTarget.value)}
										/>
										<Input
											aria-label="Giải thích đáp án ngắn"
											placeholder="Giải thích tóm tắt..."
											value={newExExplanation}
											onChange={(e) =>
												setNewExExplanation(e.currentTarget.value)
											}
										/>
									</div>
									<div className="grid gap-2 sm:grid-cols-2">
										<Input
											aria-label="Tên Cách 1 của bài tập"
											placeholder="Tên Cách 1..."
											value={newExMethod1Label}
											onChange={(e) =>
												setNewExMethod1Label(e.currentTarget.value)
											}
										/>
										<Input
											aria-label="Biểu thức LaTeX Cách 1"
											placeholder="Biểu thức LaTeX Cách 1..."
											value={newExMethod1Latex}
											onChange={(e) =>
												setNewExMethod1Latex(e.currentTarget.value)
											}
										/>
									</div>
									<div className="grid gap-2 sm:grid-cols-2">
										<Input
											aria-label="Tên Cách 2 của bài tập"
											placeholder="Tên Cách 2 (tùy chọn)..."
											value={newExMethod2Label}
											onChange={(e) =>
												setNewExMethod2Label(e.currentTarget.value)
											}
										/>
										<Input
											aria-label="Biểu thức LaTeX Cách 2"
											placeholder="Biểu thức LaTeX Cách 2 (tùy chọn)..."
											value={newExMethod2Latex}
											onChange={(e) =>
												setNewExMethod2Latex(e.currentTarget.value)
											}
										/>
									</div>
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="admin-add-exercise-btn"
										onClick={handleAddExerciseToActiveType}
									>
										+ Thêm Bài tập vào Dạng bài
									</Button>
								</div>
							</div>
						) : null}
					</CardContent>
				</Card>
			</div>

			<Card
				size="sm"
				data-slot="admin-lesson-json-panel"
				className="border-2 border-border"
			>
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
						onClick={handleImportJson}
					>
						Nhập & Xuất bản từ JSON
					</Button>
				</CardHeader>
				<CardContent className="grid gap-4 lg:grid-cols-2">
					<Textarea
						aria-label="JSON ConceptPack"
						className="min-h-48 font-mono text-xs"
						value={jsonInputText}
						onChange={(e) => setJsonInputText(e.currentTarget.value)}
					/>
					<div className="space-y-2 rounded border border-border bg-muted/15 p-3 text-xs">
						<p className="font-bold uppercase tracking-wide text-muted-foreground">
							Xem trước trực tiếp Chuyên đề đang soạn
						</p>
						<p className="text-sm font-bold text-foreground">
							{draftPack.title}
						</p>
						{draftPack.eli5Block !== undefined ? (
							<div className="space-y-1">
								<p className="font-semibold text-foreground">
									ELI5: {draftPack.eli5Block.summaryQuestion}
								</p>
								<StemMarkdownRenderer
									markdown={draftPack.eli5Block.bodyMarkdown}
								/>
							</div>
						) : null}
					</div>
				</CardContent>
			</Card>
		</section>
	)
}
