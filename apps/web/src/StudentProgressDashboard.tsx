import type {
	ConceptMasteryRecord,
	LeaderboardEntry,
	StudentProgressSummary
} from "@ahademy/domain"
import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	Empty,
	Skeleton,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from "@ahademy/ui"
import { useI18n } from "./i18n"

export function StudentProgressDashboard({
	summary,
	mastery,
	leaderboard,
	isLoading = false
}: {
	readonly summary: StudentProgressSummary
	readonly mastery: ReadonlyArray<ConceptMasteryRecord>
	readonly leaderboard: ReadonlyArray<LeaderboardEntry>
	readonly isLoading?: boolean | undefined
}) {
	const { t } = useI18n()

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
