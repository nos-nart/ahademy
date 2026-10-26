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
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from "@ahademy/ui"

export function StudentProgressDashboard({
	summary,
	mastery,
	leaderboard
}: {
	readonly summary: StudentProgressSummary
	readonly mastery: ReadonlyArray<ConceptMasteryRecord>
	readonly leaderboard: ReadonlyArray<LeaderboardEntry>
}) {
	return (
		<section aria-label="Tien do hoc tap va Bang xep hang" className="space-y-6">
			<div className="grid gap-4 md:grid-cols-3">
				<Card size="sm">
					<CardHeader>
						<CardTitle>De thi da hoan thanh</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold">{summary.completedExamCount}</p>
					</CardContent>
				</Card>
				<Card size="sm">
					<CardHeader>
						<CardTitle>Diem trung binh</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold">{summary.averageScore}</p>
					</CardContent>
				</Card>
				<Card size="sm">
					<CardHeader>
						<CardTitle>Chuyen de da vung</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold">
							{summary.masteredConceptCount}
						</p>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Chuyen de can on tap suy luan nguoc</CardTitle>
				</CardHeader>
				<CardContent className="space-y-2">
					{mastery.map((record) => (
						<div
							key={record.conceptId}
							className="flex items-center justify-between rounded border-2 border-border p-3"
						>
							<span className="font-medium">{record.conceptId}</span>
							<Badge variant="secondary">
								Dung {record.correctCount} / {record.attemptsCount} lan
							</Badge>
						</div>
					))}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Bang xep hang phong thi</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Hang</TableHead>
								<TableHead>Hoc sinh</TableHead>
								<TableHead>Diem cao nhat</TableHead>
								<TableHead>Thoi gian</TableHead>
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
		</section>
	)
}
