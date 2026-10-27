import {
	type ConceptPack,
	type ProblemType,
	type SolutionMethod,
	SUBJECT_METHODOLOGY_LABELS,
	SUBJECT_METHODOLOGY_LABELS_EN,
	SUBJECT_VI_LABELS
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Dialog,
	Input,
	StemMarkdownRenderer,
	Textarea
} from "@ahademy/ui"
import { useState } from "react"
import { BackwardStepperDrill } from "./BackwardStepperDrill"
import { useI18n } from "./i18n"

export interface LessonMethodContributionInput {
	readonly conceptId: string
	readonly problemTypeTitle: string
	readonly methodLabel: string
	readonly whenToUse: string
	readonly solutionStepsMarkdown: string
}

export function ConceptReader({
	pack,
	defaultContributeModalOpen = false,
	onOpenApplications,
	onContributeLessonMethod
}: {
	readonly pack: ConceptPack
	readonly defaultContributeModalOpen?: boolean | undefined
	readonly onOpenApplications?: (() => void) | undefined
	readonly onContributeLessonMethod?:
		| ((input: LessonMethodContributionInput) => void)
		| undefined
}) {
	const { locale, t } = useI18n()
	const [selectedTypeIndex, setSelectedTypeIndex] = useState(0)
	const [selectedMethodIndex, setSelectedMethodIndex] = useState(0)
	const [isContributeModalOpen, setIsContributeModalOpen] = useState(
		defaultContributeModalOpen
	)
	const [draftProblemTypeTitle, setDraftProblemTypeTitle] = useState("")
	const [draftMethodLabel, setDraftMethodLabel] = useState("")
	const [draftWhenToUse, setDraftWhenToUse] = useState("")
	const [draftSolutionSteps, setDraftSolutionSteps] = useState("")
	const [submittedContributionLabel, setSubmittedContributionLabel] = useState<
		string | null
	>(null)

	const problemTypes: ReadonlyArray<ProblemType> = pack.problemTypes ?? []
	const activeProblemType: ProblemType | undefined =
		problemTypes[selectedTypeIndex] ?? problemTypes[0]
	const methods: ReadonlyArray<SolutionMethod> =
		activeProblemType?.methods ?? []
	const activeMethod: SolutionMethod | undefined =
		methods[selectedMethodIndex] ?? methods[0]

	const activeTree = activeMethod?.backwardTree ?? pack.backwardTree
	const activeForwardExecution =
		activeMethod?.forwardExecution ?? pack.forwardExecution
	const activeResetKey = `${pack.conceptId}:${pack.version}:${activeProblemType?.typeId ?? "default"}:${activeMethod?.methodId ?? "default"}`

	const methodologyLabel =
		locale === "en"
			? SUBJECT_METHODOLOGY_LABELS_EN[pack.subject]
			: SUBJECT_METHODOLOGY_LABELS[pack.subject]

	return (
		<article className="space-y-6">
			<header className="flex flex-wrap items-start justify-between gap-4">
				<div className="space-y-2">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="secondary">{pack.gradeOrTrack}</Badge>
						<Badge variant="outline">
							{locale === "en" ? pack.subject : SUBJECT_VI_LABELS[pack.subject]}
						</Badge>
						<Badge
							variant="secondary"
							data-slot="subject-methodology-banner"
						>
							{methodologyLabel}
						</Badge>
					</div>
					<h1 className="text-2xl font-bold tracking-tight text-foreground">
						{pack.title}
					</h1>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{onOpenApplications !== undefined ? (
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="open-applications-route-btn"
							onClick={onOpenApplications}
						>
							{locale === "en"
								? "View Real-World Applications (/applications)"
								: "Xem Ứng dụng thực tế (/applications)"}
						</Button>
					) : null}

					<Dialog
						open={isContributeModalOpen}
						onOpenChange={setIsContributeModalOpen}
					>
						<Dialog.Trigger
							render={
								<Button
									type="button"
									size="xs"
									variant="default"
									data-slot="open-contribute-lesson-modal"
								/>
							}
						>
							{locale === "en"
								? "Contribute Problem Type / Method"
								: "Đóng góp Dạng bài / Cách giải mới"}
						</Dialog.Trigger>
						<Dialog.Content
							data-slot="contribute-lesson-dialog"
							className="max-w-lg space-y-4"
						>
							<Dialog.Header>
								<Dialog.Title>
									{locale === "en"
										? "Contribute a Problem Type or Solution Method"
										: "Đóng góp Dạng bài hoặc Cách giải mới"}
								</Dialog.Title>
								<Dialog.Description>
									{locale === "en"
										? "Share an alternative solution strategy or problem archetype for this topic. Admin will review before publishing."
										: "Chia sẻ thêm dạng bài tập hoặc cách giải khác (ví dụ: Bảo toàn e, Ghép trục, Quy hoạch động...). Nội dung sẽ được Admin duyệt trước khi xuất bản."}
								</Dialog.Description>
							</Dialog.Header>
							<div className="space-y-3">
								<Input
									aria-label="Tên dạng bài tập"
									placeholder="Ví dụ: Dạng 2: Tìm tham số m để hàm số có 3 điểm cực trị"
									value={draftProblemTypeTitle}
									onChange={(e) =>
										setDraftProblemTypeTitle(e.currentTarget.value)
									}
								/>
								<Input
									aria-label="Tên cách giải"
									placeholder="Ví dụ: Cách 2: Cô lập tham số m và khảo sát bảng biến thiên"
									value={draftMethodLabel}
									onChange={(e) => setDraftMethodLabel(e.currentTarget.value)}
								/>
								<Input
									aria-label="Dấu hiệu nhận biết khi nào nên dùng"
									placeholder="Khi nào nên dùng cách này? (Dấu hiệu nhận biết)"
									value={draftWhenToUse}
									onChange={(e) => setDraftWhenToUse(e.currentTarget.value)}
								/>
								<Textarea
									aria-label="Các bước tư duy ngược và lời giải"
									placeholder="Mô tả bước suy luận ngược từ mục tiêu cần tìm và các bước giải chi tiết (hỗ trợ KaTeX $...$)..."
									value={draftSolutionSteps}
									onChange={(e) => setDraftSolutionSteps(e.currentTarget.value)}
								/>
							</div>
							<Dialog.Footer>
								<Dialog.Close
									render={
										<Button type="button" size="xs" variant="secondary" />
									}
								>
									{locale === "en" ? "Cancel" : "Hủy"}
								</Dialog.Close>
								<Button
									type="button"
									size="xs"
									variant="default"
									data-slot="submit-contribute-lesson-button"
									onClick={() => {
										const trimmedType = draftProblemTypeTitle.trim()
										const trimmedMethod = draftMethodLabel.trim()
										const trimmedSteps = draftSolutionSteps.trim()
										if (
											trimmedType.length > 0 &&
											trimmedMethod.length > 0 &&
											trimmedSteps.length > 0
										) {
											onContributeLessonMethod?.({
												conceptId: pack.conceptId,
												problemTypeTitle: trimmedType,
												methodLabel: trimmedMethod,
												whenToUse: draftWhenToUse.trim(),
												solutionStepsMarkdown: trimmedSteps
											})
											setSubmittedContributionLabel(
												`${trimmedType} (${trimmedMethod})`
											)
											setDraftProblemTypeTitle("")
											setDraftMethodLabel("")
											setDraftWhenToUse("")
											setDraftSolutionSteps("")
											setIsContributeModalOpen(false)
										}
									}}
								>
									{locale === "en"
										? "Submit for Admin Review"
										: "Gửi Admin duyệt"}
								</Button>
							</Dialog.Footer>
						</Dialog.Content>
					</Dialog>
				</div>
			</header>

			{submittedContributionLabel !== null ? (
				<div
					role="status"
					data-slot="lesson-contribution-pending-banner"
					className="rounded-md border-2 border-primary/40 bg-primary/10 px-4 py-3 text-xs font-semibold text-foreground"
				>
					Đã gửi đóng góp &ldquo;{submittedContributionLabel}&rdquo; vào hàng
					đợi kiểm duyệt của Quản trị viên.
				</div>
			) : null}

			{activeProblemType !== undefined ? (
				<section
					aria-label="Phân dạng bài tập và đa phương pháp giải"
					data-slot="problem-solving-workspace"
					className="space-y-4"
				>
					<Card size="sm">
						<CardHeader className="space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<CardTitle>
									{locale === "en"
										? "Problem Archetypes & Multi-Method Thinking"
										: "Phân dạng bài tập & Tư duy đa phương pháp giải"}
								</CardTitle>
								<div
									data-slot="problem-type-selector"
									className="flex flex-wrap gap-1.5"
								>
									{problemTypes.map((pt, idx) => (
										<Button
											key={pt.typeId}
											type="button"
											size="xs"
											variant={
												idx === selectedTypeIndex ? "default" : "secondary"
											}
											onClick={() => {
												setSelectedTypeIndex(idx)
												setSelectedMethodIndex(0)
											}}
										>
											{pt.title}
										</Button>
									))}
								</div>
							</div>
							<CardDescription data-slot="problem-recognition-signals">
								<span className="font-semibold text-foreground">
									{locale === "en"
										? "Recognition signals: "
										: "Dấu hiệu nhận biết dạng bài: "}
								</span>
								{activeProblemType.recognitionSignals}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div
								data-slot="problem-statement-box"
								className="rounded border border-border bg-muted/20 p-3 text-sm"
							>
								<p className="mb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
									{locale === "en"
										? "Representative Problem"
										: "Bài toán tiêu biểu"}
								</p>
								<StemMarkdownRenderer
									markdown={activeProblemType.problemStatementMarkdown}
								/>
							</div>

							{methods.length > 0 && activeMethod !== undefined ? (
								<div className="space-y-3">
									<div
										data-slot="solution-method-tabs"
										className="flex flex-wrap items-center gap-2"
									>
										{methods.map((method, mIdx) => (
											<Button
												key={method.methodId}
												type="button"
												size="xs"
												variant={
													mIdx === selectedMethodIndex ? "default" : "secondary"
												}
												onClick={() => setSelectedMethodIndex(mIdx)}
											>
												{method.label}
											</Button>
										))}
									</div>

									<div
										data-slot="solution-method-meta"
										className="grid gap-2 rounded border border-border bg-muted/15 p-3 text-xs sm:grid-cols-2"
									>
										<div>
											<span className="font-semibold text-foreground">
												{locale === "en"
													? "When to use: "
													: "Khi nào nên dùng: "}
											</span>
											<span className="text-muted-foreground">
												{activeMethod.whenToUse}
											</span>
										</div>
										<div>
											<span className="font-semibold text-foreground">
												{locale === "en"
													? "Method comparison / Complexity: "
													: "So sánh & Độ phức tạp: "}
											</span>
											<span className="text-muted-foreground">
												{activeMethod.comparisonNote}
											</span>
										</div>
									</div>
								</div>
							) : null}
						</CardContent>
					</Card>
				</section>
			) : null}

			<BackwardStepperDrill
				resetKey={activeResetKey}
				tree={activeTree}
				forwardExecution={activeForwardExecution}
			/>

			<section
				aria-label={t.conceptReader.realWorldAria}
				data-slot="concept-real-world-preview"
				className="grid gap-4 md:grid-cols-2"
			>
				<Card size="sm">
					<CardHeader>
						<CardTitle>{t.conceptReader.step1Title}</CardTitle>
						<CardDescription>
							{pack.realWorldHook.phenomenonQuestion}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<StemMarkdownRenderer
							markdown={pack.realWorldHook.explanationMarkdown}
						/>
					</CardContent>
				</Card>

				<Card size="sm" aria-label={t.conceptReader.analogyAria}>
					<CardHeader>
						<CardTitle>{t.conceptReader.step2Title}</CardTitle>
						<CardDescription>{pack.analogyBlock.title}</CardDescription>
					</CardHeader>
					<CardContent>
						<StemMarkdownRenderer markdown={pack.analogyBlock.bodyMarkdown} />
					</CardContent>
				</Card>
			</section>
		</article>
	)
}
