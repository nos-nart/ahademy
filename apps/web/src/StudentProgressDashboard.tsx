import {
	type AchievementBadgeId,
	type AvatarAccessoryId,
	type AvatarFrameId,
	buildWeaknessRepairBrief,
	type ConceptId,
	type ConceptMasteryRecord,
	type ConceptPack,
	computeStudentGamificationState,
	createDefaultUserAcademicProfile,
	formatAcademicIdentityBadge,
	formatSubjectLabel,
	type LeaderboardEntry,
	listDueSpacedReviewCards,
	type SpacedReviewCardState,
	type StudentLearningLoopState,
	type StudentMistakeItem,
	type StudentMistakeSource,
	type StudentProgressSummary,
	type UserAcademicProfile,
	type XpActivityCounterState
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
	TableRow,
	UiProgress
} from "@ahademy/ui"
import { useState } from "react"
import {
	AchievementBadgeEmblem,
	DressedAvatar
} from "./domains/progress/AvatarDressingAndBadges"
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

function formatLeaderboardStudentName(
	userId: string,
	currentProfile: UserAcademicProfile
): string {
	if (userId === currentProfile.userId) {
		return currentProfile.displayName
	}
	return userId
		.replace(/^user[-_]/i, "")
		.replace(/[-_]+/g, " ")
		.replace(/\b\w/g, (ch) => ch.toUpperCase())
}

export function StudentProgressDashboard({
	summary,
	mastery,
	leaderboard,
	mistakeQueue = [],
	spacedReviews,
	conceptCatalog,
	profile,
	xpCounters,
	isLoading = false,
	onOpenConceptRepair,
	onOpenSpacedReviewStudio,
	onMarkMistakeRepaired,
	onUpdateAvatarDressing
}: {
	readonly summary: StudentProgressSummary
	readonly mastery: ReadonlyArray<ConceptMasteryRecord>
	readonly leaderboard: ReadonlyArray<LeaderboardEntry>
	readonly mistakeQueue?: ReadonlyArray<StudentMistakeItem> | undefined
	readonly spacedReviews?: ReadonlyArray<SpacedReviewCardState> | undefined
	readonly conceptCatalog?: ReadonlyArray<ConceptPack> | undefined
	readonly profile?: UserAcademicProfile | undefined
	readonly xpCounters?: XpActivityCounterState | undefined
	readonly isLoading?: boolean | undefined
	readonly onOpenConceptRepair?:
		| ((conceptId: ConceptId) => void)
		| undefined
	readonly onOpenSpacedReviewStudio?:
		| ((conceptId: ConceptId) => void)
		| undefined
	readonly onMarkMistakeRepaired?: ((mistakeId: string) => void) | undefined
	readonly onUpdateAvatarDressing?:
		| ((patch: {
				readonly avatarFrameId?: AvatarFrameId | undefined
				readonly avatarAccessoryId?: AvatarAccessoryId | undefined
				readonly pinnedBadgeId?: AchievementBadgeId | null | undefined
		  }) => void)
		| undefined
}) {
	const { locale, t } = useI18n()
	const baseProfile =
		profile ?? createDefaultUserAcademicProfile(summary.userId)
	const [localDressingOverride, setLocalDressingOverride] = useState<{
		readonly avatarFrameId?: AvatarFrameId | undefined
		readonly avatarAccessoryId?: AvatarAccessoryId | undefined
		readonly pinnedBadgeId?: AchievementBadgeId | undefined
		readonly hasFrameOverride?: boolean | undefined
		readonly hasAccessoryOverride?: boolean | undefined
		readonly hasPinnedOverride?: boolean | undefined
	}>({})

	const resolvedProfile: UserAcademicProfile = {
		...baseProfile,
		...(localDressingOverride.hasFrameOverride
			? { avatarFrameId: localDressingOverride.avatarFrameId }
			: {}),
		...(localDressingOverride.hasAccessoryOverride
			? { avatarAccessoryId: localDressingOverride.avatarAccessoryId }
			: {}),
		...(localDressingOverride.hasPinnedOverride
			? { pinnedBadgeId: localDressingOverride.pinnedBadgeId }
			: {})
	}

	const applyAvatarDressingPatch = (patch: {
		readonly avatarFrameId?: AvatarFrameId | undefined
		readonly avatarAccessoryId?: AvatarAccessoryId | undefined
		readonly pinnedBadgeId?: AchievementBadgeId | null | undefined
	}) => {
		setLocalDressingOverride((prev) => ({
			...prev,
			...(patch.avatarFrameId !== undefined
				? {
						hasFrameOverride: true,
						avatarFrameId: patch.avatarFrameId
					}
				: {}),
			...(patch.avatarAccessoryId !== undefined
				? {
						hasAccessoryOverride: true,
						avatarAccessoryId: patch.avatarAccessoryId
					}
				: {}),
			...(patch.pinnedBadgeId !== undefined
				? {
						hasPinnedOverride: true,
						pinnedBadgeId:
							patch.pinnedBadgeId === null ? undefined : patch.pinnedBadgeId
					}
				: {})
		}))
		onUpdateAvatarDressing?.(patch)
	}

	const loopState: StudentLearningLoopState = {
		summary,
		mastery,
		leaderboard,
		mistakeQueue,
		...(spacedReviews !== undefined ? { spacedReviews } : {}),
		profile: resolvedProfile,
		...(xpCounters !== undefined ? { xpCounters } : {})
	}
	const repairBrief = buildWeaknessRepairBrief(loopState)
	const dueSpacedReviews = listDueSpacedReviewCards(loopState)
	const conceptTitleById = new Map(
		(conceptCatalog ?? []).map((pack) => [pack.conceptId, pack.title] as const)
	)
	const gamification = computeStudentGamificationState(loopState, locale)
	const identityBadgeText = formatAcademicIdentityBadge(
		resolvedProfile,
		gamification.level,
		locale
	)

	const formatDuration = (totalSeconds: number): string => {
		const safeSeconds = Math.max(0, Math.round(totalSeconds))
		const minutes = Math.floor(safeSeconds / 60)
		const seconds = safeSeconds % 60
		return minutes > 0
			? t.progress.durationMinutesSecondsFormat(minutes, seconds)
			: t.progress.durationSecondsOnlyFormat(seconds)
	}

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
			<Card size="sm" data-slot="student-gamification-card">
				<CardHeader className="space-y-2">
					<div className="flex flex-wrap items-center justify-between gap-4">
						<div className="flex items-center gap-4">
							<DressedAvatar
								displayName={resolvedProfile.displayName}
								frameId={gamification.activeFrameId}
								accessoryId={gamification.activeAccessoryId}
								pinnedBadgeId={gamification.activePinnedBadgeId}
								size="lg"
							/>
							<div className="space-y-1">
								<div className="flex flex-wrap items-center gap-2">
									<CardTitle data-slot="student-profile-display-name">
										{resolvedProfile.displayName}
									</CardTitle>
									<Badge
										variant={
											resolvedProfile.accountRole === "teacher" &&
											resolvedProfile.teacherVerificationStatus === "verified"
												? "default"
												: "secondary"
										}
										data-slot="student-academic-identity-badge"
									>
										{identityBadgeText}
									</Badge>
								</div>
								<CardDescription>
									{locale === "en"
										? "Earn XP through deep conceptual practice, counterfactual What-If twists, mistake repair, and peer-validated community explanations."
										: "Tích lũy điểm kinh nghiệm (XP) từ bài tập thực hành 3 cấp độ, thử thách đổi giả thiết What-If, sửa lỗi kiến thức và giải thích suy luận ngược được cộng đồng bình chọn."}
								</CardDescription>
							</div>
						</div>

						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="default" data-slot="student-level-rank-badge">
								{gamification.levelTitle}
							</Badge>
							<Badge
								variant="outline"
								data-slot="student-total-xp-badge"
								className="tabular-nums"
							>
								{gamification.totalXp} XP
							</Badge>
						</div>
					</div>
				</CardHeader>

				<CardContent className="space-y-4">
					<div className="space-y-1.5">
						<div className="flex items-center justify-between text-xs font-medium">
							<span>
								{locale === "en"
									? `Level ${gamification.level} Progress (${gamification.xpProgressPercent}%)`
									: `Tiến độ Cấp ${gamification.level} (${gamification.xpProgressPercent}%)`}
							</span>
							<span className="text-muted-foreground tabular-nums">
								{gamification.nextLevelThresholdXp !== null
									? locale === "en"
										? `${gamification.totalXp} / ${gamification.nextLevelThresholdXp} XP to Lv.${gamification.level + 1}`
										: `${gamification.totalXp} / ${gamification.nextLevelThresholdXp} XP lên Lv.${gamification.level + 1}`
									: locale === "en"
										? "Max STEM Scholar Rank Reached"
										: "Đã đạt cấp Học giả cao nhất"}
							</span>
						</div>
						<UiProgress
							value={gamification.xpProgressPercent}
							aria-label={`Level ${gamification.level}`}
							dataSlot="student-xp-progress-bar"
						/>
					</div>
				</CardContent>
			</Card>

			<div className="grid gap-4 md:grid-cols-3">
				<Card size="sm">
					<CardHeader>
						<CardTitle>{t.progress.completedExamsTitle}</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold tabular-nums">
							{summary.completedExamCount}
						</p>
					</CardContent>
				</Card>
				<Card size="sm">
					<CardHeader>
						<CardTitle>{t.progress.averageScoreTitle}</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold tabular-nums">
							{summary.averageScore}
						</p>
					</CardContent>
				</Card>
				<Card size="sm">
					<CardHeader>
						<CardTitle>{t.progress.masteredConceptsTitle}</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold tabular-nums">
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
							<Badge variant="outline" data-slot="due-spaced-reviews-badge">
								{locale === "en"
									? `Due Flashcards: ${dueSpacedReviews.length}`
									: `Thẻ đến hạn ôn: ${dueSpacedReviews.length}`}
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
					{dueSpacedReviews.length > 0 ? (
						<div
							data-slot="due-spaced-reviews-panel"
							className="space-y-2 rounded border border-border bg-muted/20 p-3 text-xs"
						>
							<p className="font-semibold text-foreground">
								{locale === "en"
									? `Spaced Repetition Due Now (${dueSpacedReviews.length})`
									: `Ôn tập ngắt quãng đến hạn (${dueSpacedReviews.length} thẻ)`}
							</p>
							<div className="flex flex-wrap gap-2">
								{dueSpacedReviews.slice(0, 5).map((card) => (
									<Button
										key={card.cardId}
										type="button"
										size="xs"
										variant="secondary"
										data-slot="open-due-spaced-review-btn"
										onClick={() =>
											onOpenSpacedReviewStudio !== undefined
												? onOpenSpacedReviewStudio(card.conceptId)
												: onOpenConceptRepair?.(card.conceptId)
										}
									>
										{card.conceptTitle} · {t.progress.reviewFlashcardsButton}
									</Button>
								))}
							</div>
						</div>
					) : null}
					{repairBrief.recommendedNextAction !== undefined ? (
						<div
							data-slot="recommended-next-repair-action"
							className="flex flex-wrap items-center justify-between gap-2 rounded border-2 border-primary-border/60 bg-primary/10 p-3 text-xs"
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
											{formatSubjectLabel(mistake.subject, locale)}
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
						description="Hoàn thành ít nhất một bài tập hoặc đề thi thử để hệ thống phân tích chuyên đề cần ôn tập suy luận ngược."
					/>
				) : (
					<Card>
						<CardContent className="space-y-2.5">
							{mastery.map((record) => {
								const resolvedTitle =
									conceptTitleById.get(record.conceptId) ?? record.conceptId
								const pct =
									record.attemptsCount > 0
										? Math.round(
												(record.correctCount / record.attemptsCount) * 100
											)
										: 0
								return (
									<div
										key={record.conceptId}
										data-slot="concept-mastery-row"
										className="space-y-2 rounded border-2 border-border p-3"
									>
										<div className="flex flex-wrap items-center justify-between gap-2">
											<span className="font-medium text-foreground">
												{resolvedTitle}
											</span>
											<div className="flex items-center gap-2">
												<Badge variant="secondary" className="tabular-nums">
													{t.progress.masteryBadgeFormat(
														record.correctCount,
														record.attemptsCount
													)}
												</Badge>
												{onOpenConceptRepair !== undefined ? (
													<Button
														type="button"
														size="xs"
														variant="secondary"
														data-slot="open-mastery-lesson-btn"
														onClick={() =>
															onOpenConceptRepair(record.conceptId)
														}
													>
														{t.progress.openLessonButton}
													</Button>
												) : null}
											</div>
										</div>
										<UiProgress
											value={pct}
											aria-label={resolvedTitle}
											trackClassName="h-1.5"
										/>
									</div>
								)
							})}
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
											<TableCell className="tabular-nums">
												#{entry.rank}
											</TableCell>
											<TableCell>
												{formatLeaderboardStudentName(
													entry.userId,
													resolvedProfile
												)}
											</TableCell>
											<TableCell className="tabular-nums">
												{entry.bestScore}
											</TableCell>
											<TableCell className="tabular-nums">
												{formatDuration(entry.durationSecondsUsed)}
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</CardContent>
					</Card>
				)}
			</div>

			<Card size="sm" data-slot="student-badges-and-avatar-card">
				<CardHeader>
					<CardTitle>{t.progress.badgesSectionTitle}</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-2 text-xs sm:grid-cols-3">
						<div className="rounded border border-border bg-muted/20 p-2.5">
							<p className="font-semibold text-foreground">
								{locale === "en"
									? `Self-Study & Repair: ${gamification.selfStudyXp} XP`
									: `Tự học & Sửa lỗi: ${gamification.selfStudyXp} XP`}
							</p>
							<p className="text-muted-foreground">
								{locale === "en"
									? "3-tier exercises (+15/+25/+40), What-If (+20), Mistake repair (+30)"
									: "Bài tập 3 cấp (+15/+25/+40), What-If (+20), Sửa lỗi (+30)"}
							</p>
						</div>
						<div className="rounded border border-border bg-muted/20 p-2.5">
							<p className="font-semibold text-foreground">
								{locale === "en"
									? `Mock Exams & Keys: ${gamification.examXp} XP`
									: `Thi thử & Đề xuất đáp án: ${gamification.examXp} XP`}
							</p>
							<p className="text-muted-foreground">
								{locale === "en"
									? "Full paper (+40 base + up to +60 score bonus), Key proposals (+15)"
									: "Nộp đề (+40 cơ bản + tối đa +60 theo điểm), Đóng góp lời giải (+15)"}
							</p>
						</div>
						<div className="rounded border border-border bg-muted/20 p-2.5">
							<p className="font-semibold text-foreground">
								{locale === "en"
									? `Community & Mentoring: ${gamification.communityXp} XP`
									: `Cộng đồng & Giải thích: ${gamification.communityXp} XP`}
							</p>
							<p className="text-muted-foreground">
								{locale === "en"
									? "Backward hint (+15), Helpful vote (+20), Teacher endorsement (+50)"
									: "Gợi ý ngược (+15), Bình chọn Hữu ích (+20), Giáo viên khuyên dùng (+50)"}
							</p>
						</div>
					</div>

					<details
						data-slot="avatar-dressing-disclosure"
						className="rounded border border-border bg-muted/15 p-3"
					>
						<summary
							data-slot="toggle-avatar-dressing-btn"
							className="cursor-pointer text-xs font-bold uppercase tracking-wide text-foreground select-none"
						>
							{t.progress.avatarStudioSummary}
						</summary>
						<div
							data-slot="avatar-dressing-studio"
							className="mt-3 space-y-3"
						>
							<p className="text-xs text-muted-foreground">
								{locale === "en"
									? "Pick a frame, accessory, and pin your favorite badge to your avatar."
									: "Chọn khung viền, phụ kiện và ghim huy hiệu yêu thích lên ảnh đại diện của bạn."}
							</p>

							<div className="grid gap-3 md:grid-cols-3">
								<div className="space-y-1.5">
									<p className="text-xs font-semibold text-foreground">
										{locale === "en" ? "Frame" : "Khung viền"}
									</p>
									<div className="flex flex-wrap gap-1.5">
										{gamification.avatarFrames.map((frame) => {
											const isActive =
												gamification.activeFrameId === frame.frameId
											return (
												<button
													key={frame.frameId}
													type="button"
													disabled={!frame.unlocked}
													data-slot="avatar-frame-option"
													data-frame-id={frame.frameId}
													data-active={isActive ? "true" : "false"}
													data-unlocked={frame.unlocked ? "true" : "false"}
													title={`${frame.title} (${frame.unlockRequirementLabel})`}
													onClick={() => {
														if (frame.unlocked) {
															applyAvatarDressingPatch({
																avatarFrameId: frame.frameId
															})
														}
													}}
													className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium transition-colors duration-150 ${
														isActive
															? "border-primary-border bg-primary/15 text-foreground"
															: frame.unlocked
																? "border-border bg-background text-foreground hover:border-primary-border"
																: "cursor-not-allowed border-dashed border-border bg-muted/30 text-muted-foreground opacity-65"
													}`}
												>
													<span>{frame.title}</span>
													{!frame.unlocked && (
														<span className="text-[10px] text-muted-foreground">
															({frame.unlockRequirementLabel})
														</span>
													)}
												</button>
											)
										})}
									</div>
								</div>

								<div className="space-y-1.5">
									<p className="text-xs font-semibold text-foreground">
										{locale === "en" ? "Accessory" : "Phụ kiện"}
									</p>
									<div className="flex flex-wrap gap-1.5">
										{gamification.avatarAccessories.map((acc) => {
											const isActive =
												gamification.activeAccessoryId === acc.accessoryId
											return (
												<button
													key={acc.accessoryId}
													type="button"
													disabled={!acc.unlocked}
													data-slot="avatar-accessory-option"
													data-accessory-id={acc.accessoryId}
													data-active={isActive ? "true" : "false"}
													data-unlocked={acc.unlocked ? "true" : "false"}
													title={`${acc.title} (${acc.unlockRequirementLabel})`}
													onClick={() => {
														if (acc.unlocked) {
															applyAvatarDressingPatch({
																avatarAccessoryId: acc.accessoryId
															})
														}
													}}
													className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium transition-colors duration-150 ${
														isActive
															? "border-primary-border bg-primary/15 text-foreground"
															: acc.unlocked
																? "border-border bg-background text-foreground hover:border-primary-border"
																: "cursor-not-allowed border-dashed border-border bg-muted/30 text-muted-foreground opacity-65"
													}`}
												>
													<span>{acc.title}</span>
													{!acc.unlocked && (
														<span className="text-[10px] text-muted-foreground">
															({acc.unlockRequirementLabel})
														</span>
													)}
												</button>
											)
										})}
									</div>
								</div>

								<div className="space-y-1.5">
									<p className="text-xs font-semibold text-foreground">
										{locale === "en" ? "Corner Pin" : "Huy hiệu ghim góc"}
									</p>
									<div className="flex flex-wrap gap-1.5">
										<button
											type="button"
											data-slot="avatar-pin-option"
											data-badge-id="none"
											data-active={
												gamification.activePinnedBadgeId === undefined
													? "true"
													: "false"
											}
											onClick={() =>
												applyAvatarDressingPatch({ pinnedBadgeId: null })
											}
											className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium transition-colors duration-150 ${
												gamification.activePinnedBadgeId === undefined
													? "border-primary-border bg-primary/15 text-foreground"
													: "border-border bg-background text-foreground hover:border-primary-border"
											}`}
										>
											<span>{locale === "en" ? "None" : "Không ghim"}</span>
										</button>
										{gamification.badges
											.filter((b) => b.unlocked)
											.map((badge) => {
												const isPinned =
													gamification.activePinnedBadgeId === badge.badgeId
												return (
													<button
														key={badge.badgeId}
														type="button"
														data-slot="avatar-pin-option"
														data-badge-id={badge.badgeId}
														data-active={isPinned ? "true" : "false"}
														onClick={() =>
															applyAvatarDressingPatch({
																pinnedBadgeId: isPinned ? null : badge.badgeId
															})
														}
														className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium transition-colors duration-150 ${
															isPinned
																? "border-primary-border bg-primary/15 text-foreground"
																: "border-border bg-background text-foreground hover:border-primary-border"
														}`}
													>
														<span>{badge.title}</span>
													</button>
												)
											})}
									</div>
								</div>
							</div>
						</div>
					</details>

					<div className="space-y-2 pt-1">
						<div className="flex items-center justify-between">
							<h4 className="text-xs font-bold uppercase tracking-wide text-foreground">
								{locale === "en"
									? `Achievement Badges (${gamification.unlockedBadgeCount}/${gamification.badges.length} Unlocked)`
									: `Huy hiệu Thành tích (${gamification.unlockedBadgeCount}/${gamification.badges.length} đã mở khóa)`}
							</h4>
						</div>
						<div
							data-slot="achievement-badges-grid"
							className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
						>
							{gamification.badges.map((badge) => {
								const isPinned =
									gamification.activePinnedBadgeId === badge.badgeId
								return (
									<div
										key={badge.badgeId}
										data-slot="achievement-badge-item"
										data-badge-id={badge.badgeId}
										data-unlocked={badge.unlocked ? "true" : "false"}
										className={`flex flex-col justify-between gap-2.5 rounded border-2 p-3 text-xs transition-colors ${
											badge.unlocked
												? "border-primary-border bg-primary/10"
												: "border-border bg-muted/15 opacity-90"
										}`}
									>
										<div className="flex items-start gap-3">
											<AchievementBadgeEmblem
												badgeId={badge.badgeId}
												unlocked={badge.unlocked}
												size="md"
											/>
											<div className="min-w-0 flex-1 space-y-1">
												<div className="flex items-start justify-between gap-2">
													<span className="font-bold text-foreground">
														{badge.title}
													</span>
													<Badge
														variant={badge.unlocked ? "default" : "outline"}
														data-slot="achievement-badge-status"
														className="tabular-nums"
													>
														{badge.unlocked
															? locale === "en"
																? "Unlocked ✓"
																: "Đã đạt ✓"
															: badge.progressLabel}
													</Badge>
												</div>
												<p className="text-muted-foreground">
													{badge.description}
												</p>
											</div>
										</div>

										<div className="space-y-1.5 pt-1">
											<UiProgress
												value={badge.progressPercent}
												aria-label={badge.title}
												dataSlot="achievement-badge-progress-bar"
												trackClassName="h-1.5 border-0"
												indicatorClassName={
													badge.unlocked
														? "bg-primary"
														: "bg-muted-foreground/55"
												}
											/>

											{badge.unlocked && (
												<div className="flex justify-end">
													<Button
														type="button"
														size="xs"
														variant={isPinned ? "default" : "outline"}
														data-slot="pin-badge-to-avatar-btn"
														data-badge-id={badge.badgeId}
														data-pinned={isPinned ? "true" : "false"}
														onClick={() =>
															applyAvatarDressingPatch({
																pinnedBadgeId: isPinned ? null : badge.badgeId
															})
														}
													>
														{isPinned
															? locale === "en"
																? "Pinned on Avatar ✓"
																: "Đang ghim trên Avatar ✓"
															: locale === "en"
																? "Pin to Avatar"
																: "Ghim lên Avatar"}
													</Button>
												</div>
											)}
										</div>
									</div>
								)
							})}
						</div>
					</div>
				</CardContent>
			</Card>
		</section>
	)
}
