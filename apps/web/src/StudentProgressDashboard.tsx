import {
	buildWeaknessRepairBrief,
	type ConceptId,
	type ConceptMasteryRecord,
	type LeaderboardEntry,
	type StudentMistakeItem,
	type StudentMistakeSource,
	type StudentProgressSummary,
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
	Empty,
	Skeleton,
	StemMarkdownRenderer,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from "@ahademy/ui"
import { useI18n } from "./i18n"

const MISTAKE_SOURCE_LABELS_VI: Readonly<Record<StudentMistakeSource, string>> =
	{
		practice_exercise: "Bài tập thực hành",
		checkpoint_step: "Bước trung gian",
		misconception_trap: "Bẫy công thức",
		backward_stepper: "Suy luận ngược",
		mock_exam: "Đề thi thử"
	}

const MISTAKE_SOURCE_LABELS_EN: Readonly<Record<StudentMistakeSource, string>> =
	{
		practice_exercise: "Practice Exercise",
		checkpoint_step: "Checkpoint Step",
		misconception_trap: "Formula Trap",
		backward_stepper: "Backward Stepper",
		mock_exam: "Mock Exam"
	}

export function StudentProgressDashboard({
	summary,
	mastery,
	leaderboard,
	mistakeQueue = [],
	isLoading = false,
	onOpenConceptRepair,
	onMarkMistakeRepaired
}: {
	readonly summary: StudentProgressSummary
	readonly mastery: ReadonlyArray<ConceptMasteryRecord>
	readonly leaderboard: ReadonlyArray<LeaderboardEntry>
	readonly mistakeQueue?: ReadonlyArray<StudentMistakeItem> | undefined
	readonly isLoading?: boolean | undefined
	readonly onOpenConceptRepair?:
		| ((conceptId: ConceptId) => void)
		| undefined
	readonly onMarkMistakeRepaired?: ((mistakeId: string) => void) | undefined
}) {
	const { locale, t } = useI18n()
	const repairBrief = buildWeaknessRepairBrief({
		summary,
		mastery,
		leaderboard,
		mistakeQueue
	})

	if (isLoading) {
		return (
			<section
				aria-label={t.progress.sectionAria}
				data-slot="progress-loading-skeleton"
				className="space-y-6"
			>
				<div className="grid gap-4 md:grid-cols-3">
					<Skeleton className="h-24 w-full" />
					<Skeleton className="h-24 w-full" />
					<Skeleton className="h-24 w-full" />
				</div>
				<Skeleton className="h-40 w-full" />
				<Skeleton className="h-48 w-full" />
			</section>
		)
	}

	return (
		<section aria-label={t.progress.sectionAria} className="space-y-6">
			<div className="grid gap-4 md:grid-cols-3">
				<Card size="sm">
					<CardHeader>
						<CardTitle>{t.progress.completedExamsTitle}</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold">
							{summary.completedExamCount}
						</p>
					</CardContent>
				</Card>
				<Card size="sm">
					<CardHeader>
						<CardTitle>{t.progress.averageScoreTitle}</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold">{summary.averageScore}</p>
					</CardContent>
				</Card>
				<Card size="sm">
					<CardHeader>
						<CardTitle>{t.progress.masteredConceptsTitle}</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold">
							{summary.masteredConceptCount}
						</p>
					</CardContent>
				</Card>
			</div>

			<Card size="sm" data-slot="mistake-repair-brief-card">
				<CardHeader className="space-y-1">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<CardTitle>
							{locale === "en"
								? "Closed-Loop Weakness & Mistake Repair Brief"
								: "Bản tin Sửa lỗi & Lấp lỗ hổng kiến thức"}
						</CardTitle>
						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="default" data-slot="pending-repair-count-badge">
								{locale === "en"
									? `Needs Repair: ${repairBrief.pendingRepairCount}`
									: `Cần sửa lỗi: ${repairBrief.pendingRepairCount}`}
							</Badge>
							<Badge variant="secondary" data-slot="repaired-count-badge">
								{locale === "en"
									? `Repaired: ${repairBrief.repairedCount}`
									: `Đã khắc phục: ${repairBrief.repairedCount}`}
							</Badge>
						</div>
					</div>
					<CardDescription>
						{locale === "en"
							? "Every missed practice exercise, misconception trap, or mock-exam question is queued here so you can repair the exact weak step."
							: "Mọi bước nhầm lẫn khi luyện tập, sập bẫy công thức hoặc làm đề thi thử đều được tổng hợp tại đây để em ôn đúng trọng tâm."}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-3">
					{repairBrief.recommendedNextAction !== undefined ? (
						<div
							data-slot="recommended-next-repair-action"
							className="flex flex-wrap items-center justify-between gap-2 rounded border-2 border-primary/50 bg-primary/10 p-3 text-xs"
						>
							<div className="space-y-1">
								<p className="font-bold text-foreground">
									{locale === "en"
										? `Recommended Next Step: ${repairBrief.recommendedNextAction.conceptTitle}`
										: `Hành động ưu tiên tiếp theo: ${repairBrief.recommendedNextAction.conceptTitle}`}
									{repairBrief.recommendedNextAction.problemTypeTitle !==
									undefined
										? ` • ${repairBrief.recommendedNextAction.problemTypeTitle}`
										: ""}
								</p>
								<div className="text-muted-foreground">
									<StemMarkdownRenderer
										markdown={repairBrief.recommendedNextAction.reasonMarkdown}
									/>
								</div>
							</div>
							<Button
								type="button"
								size="xs"
								variant="default"
								onClick={() =>
									repairBrief.recommendedNextAction !== undefined &&
									onOpenConceptRepair?.(
										repairBrief.recommendedNextAction.conceptId
									)
								}
							>
								{locale === "en"
									? "Start Priority Repair"
									: "Bắt đầu sửa lỗi ưu tiên"}
							</Button>
						</div>
					) : null}

					{repairBrief.priorityMistakes.length === 0 ? (
						<p
							data-slot="mistake-repair-empty-note"
							className="text-xs text-muted-foreground"
						>
							{locale === "en"
								? "No pending mistakes in your repair queue. Keep practicing!"
								: "Hiện không có lỗi sai nào tồn đọng trong hàng đợi sửa lỗi. Hãy tiếp tục luyện tập!"}
						</p>
					) : (
						repairBrief.priorityMistakes.map((mistake) => (
							<div
								key={mistake.mistakeId}
								data-slot="mistake-repair-item"
								className="space-y-2 rounded border-2 border-border bg-muted/15 p-3 text-xs"
							>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div className="flex flex-wrap items-center gap-2">
										<Badge variant="secondary">
											{locale === "en"
												? mistake.subject
												: SUBJECT_VI_LABELS[mistake.subject]}
										</Badge>
										<Badge
											variant="outline"
											data-slot="mistake-source-badge"
										>
											{locale === "en"
												? MISTAKE_SOURCE_LABELS_EN[mistake.source]
												: MISTAKE_SOURCE_LABELS_VI[mistake.source]}
										</Badge>
										<span className="font-bold text-foreground">
											{mistake.conceptTitle}
										</span>
										{mistake.problemTypeTitle !== undefined ? (
											<span className="text-muted-foreground">
												• {mistake.problemTypeTitle}
											</span>
										) : null}
									</div>
									<Badge variant="outline">
										{locale === "en"
											? `Missed ${mistake.failureCount}x`
											: `Nhầm ${mistake.failureCount} lần`}
									</Badge>
								</div>

								<p className="font-semibold text-foreground">
									{mistake.promptSummary}
								</p>
								<div className="text-muted-foreground">
									<StemMarkdownRenderer markdown={mistake.repairHintMarkdown} />
								</div>

								<div className="flex flex-wrap items-center gap-2 pt-1">
									<Button
										type="button"
										size="xs"
										variant="default"
										data-slot="open-mistake-repair-lesson-btn"
										onClick={() => onOpenConceptRepair?.(mistake.conceptId)}
									>
										{locale === "en"
											? "Review Topic & Re-Drill"
											: "Ôn lại & Sửa lỗi ngay"}
									</Button>
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="mark-mistake-repaired-btn"
										onClick={() => onMarkMistakeRepaired?.(mistake.mistakeId)}
									>
										{locale === "en"
											? "Mark Repaired"
											: "Đánh dấu đã hiểu"}
									</Button>
								</div>
							</div>
						))
					)}
				</CardContent>
			</Card>

			<div className="space-y-3">
				<h3 className="text-lg font-medium">{t.progress.needsReviewTitle}</h3>
				{mastery.length === 0 ? (
					<Empty
						data-slot="progress-empty"
						title="Chưa có dữ liệu tiến độ làm bài"
						description="Hoàn thành ít nhất một đề thi tại phòng Thi thử THPT để hệ thống phân tích chuyên đề cần ôn tập suy luận ngược."
					/>
				) : (
					<Card>
						<CardContent className="space-y-2">
							{mastery.map((record) => (
								<div
									key={record.conceptId}
									className="flex items-center justify-between rounded border-2 border-border p-3"
								>
									<span className="font-medium">{record.conceptId}</span>
									<Badge variant="secondary">
										{t.progress.masteryBadgeFormat(
											record.correctCount,
											record.attemptsCount
										)}
									</Badge>
								</div>
							))}
						</CardContent>
					</Card>
				)}
			</div>

			<div className="space-y-3">
				<h3 className="text-lg font-medium">{t.progress.leaderboardTitle}</h3>
				{leaderboard.length === 0 ? (
					<Empty
						data-slot="leaderboard-empty"
						title="Bảng xếp hạng đang trống"
						description="Chưa có lượt nộp bài nào được ghi nhận cho phòng thi hiện tại."
					/>
				) : (
					<Card>
						<CardContent>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>{t.progress.colRank}</TableHead>
										<TableHead>{t.progress.colStudent}</TableHead>
										<TableHead>{t.progress.colBestScore}</TableHead>
										<TableHead>{t.progress.colDuration}</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{leaderboard.map((entry) => (
										<TableRow key={`${entry.examId}-${entry.userId}`}>
											<TableCell>{entry.rank}</TableCell>
											<TableCell>{entry.userId}</TableCell>
											<TableCell>{entry.bestScore}</TableCell>
											<TableCell>{entry.durationSecondsUsed}s</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</CardContent>
					</Card>
				)}
			</div>
		</section>
	)
}
