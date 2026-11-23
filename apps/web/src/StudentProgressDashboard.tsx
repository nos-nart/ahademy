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
	Empty,
	Skeleton,
	StemMarkdownRenderer,
	SubjectIcon,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	UiProgress
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { RotateCcw } from "lucide-react"
import { useMemo, useState } from "react"
import {
	AchievementBadgeEmblem,
	DressedAvatar
} from "./domains/progress/AvatarDressingAndBadges"
import { useI18n } from "./i18n"

const MISTAKE_SOURCE_LABELS = {
	vi: {
		practice_exercise: "Bài tập thực hành",
		checkpoint_step: "Bước trung gian",
		misconception_trap: "Bẫy công thức",
		backward_stepper: "Suy luận ngược",
		mock_exam: "Đề thi thử"
	},
	en: {
		practice_exercise: "Practice Exercise",
		checkpoint_step: "Checkpoint Step",
		misconception_trap: "Formula Trap",
		backward_stepper: "Backward Stepper",
		mock_exam: "Mock Exam"
	}
} as const satisfies Record<"vi" | "en", Record<StudentMistakeSource, string>>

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
	onReopenMistake,
	onUpdateAvatarDressing,
	onExploreLessons,
	onOpenExam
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
	readonly onReopenMistake?: ((mistakeId: string) => void) | undefined
	readonly onUpdateAvatarDressing?:
		| ((patch: {
				readonly avatarFrameId?: AvatarFrameId | undefined
				readonly avatarAccessoryId?: AvatarAccessoryId | undefined
				readonly pinnedBadgeId?: AchievementBadgeId | null | undefined
		  }) => void)
		| undefined
	readonly onExploreLessons?: (() => void) | undefined
	readonly onOpenExam?: (() => void) | undefined
}) {
	const { locale, t } = useI18n()
	const lastRepairedMistakeAtom = useMemo(
		() =>
			Atom.make<{
				readonly mistakeId: string
				readonly title: string
			} | null>(null),
		[]
	)
	const [lastRepaired, setLastRepaired] = useAtom(lastRepairedMistakeAtom)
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
		avatarFrameId: localDressingOverride.hasFrameOverride
			? localDressingOverride.avatarFrameId
			: baseProfile.avatarFrameId,
		avatarAccessoryId: localDressingOverride.hasAccessoryOverride
			? localDressingOverride.avatarAccessoryId
			: baseProfile.avatarAccessoryId,
		pinnedBadgeId: localDressingOverride.hasPinnedOverride
			? localDressingOverride.pinnedBadgeId
			: baseProfile.pinnedBadgeId
	}

	const applyAvatarDressingPatch = (patch: {
		readonly avatarFrameId?: AvatarFrameId | undefined
		readonly avatarAccessoryId?: AvatarAccessoryId | undefined
		readonly pinnedBadgeId?: AchievementBadgeId | null | undefined
	}) => {
		setLocalDressingOverride((prev) => ({
			hasFrameOverride:
				patch.avatarFrameId !== undefined ? true : prev.hasFrameOverride,
			avatarFrameId:
				patch.avatarFrameId !== undefined
					? patch.avatarFrameId
					: prev.avatarFrameId,
			hasAccessoryOverride:
				patch.avatarAccessoryId !== undefined
					? true
					: prev.hasAccessoryOverride,
			avatarAccessoryId:
				patch.avatarAccessoryId !== undefined
					? patch.avatarAccessoryId
					: prev.avatarAccessoryId,
			hasPinnedOverride:
				patch.pinnedBadgeId !== undefined ? true : prev.hasPinnedOverride,
			pinnedBadgeId:
				patch.pinnedBadgeId !== undefined
					? patch.pinnedBadgeId === null
						? undefined
						: patch.pinnedBadgeId
					: prev.pinnedBadgeId
		}))
		onUpdateAvatarDressing?.(patch)
	}

	const loopState: StudentLearningLoopState = {
		summary,
		mastery,
		leaderboard,
		mistakeQueue,
		spacedReviews,
		profile: resolvedProfile,
		xpCounters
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
				<Skeleton className="h-28 w-full" />
				<div className="grid gap-4 md:grid-cols-3">
					<Skeleton className="h-20 w-full" />
					<Skeleton className="h-20 w-full" />
					<Skeleton className="h-20 w-full" />
				</div>
				<Skeleton className="h-44 w-full" />
			</section>
		)
	}

	return (
		<section
			aria-label={t.progress.sectionAria}
			className="space-y-10"
		>
			<header className="space-y-6">
				<div className="space-y-1.5">
					<h1 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
						{t.progress.pageHeading}
					</h1>
					<p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
						{t.progress.pageSubtitle}
					</p>
				</div>

				<div
					data-slot="student-gamification-card"
					className="space-y-5 rounded border border-border/80 bg-paper-warm px-6 py-5"
				>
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
									<p
										data-slot="student-profile-display-name"
										className="text-lg font-semibold text-foreground"
									>
										{resolvedProfile.displayName}
									</p>
									<Badge
										variant={
											resolvedProfile.accountRole === "teacher" &&
											resolvedProfile.teacherVerificationStatus === "verified"
												? "default"
												: "secondary"
										}
										data-slot="student-academic-identity-badge"
										className="max-w-full whitespace-normal text-left leading-tight"
									>
										{identityBadgeText}
									</Badge>
								</div>
							</div>
						</div>

						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="default" data-slot="student-level-rank-badge">
								{gamification.levelTitle}
							</Badge>
							<Badge
								variant="secondary"
								data-slot="student-total-xp-badge"
								className="tabular-nums"
							>
								{gamification.totalXp} XP
							</Badge>
						</div>
					</div>

					<div className="space-y-1.5">
						<div className="flex items-center justify-between text-xs font-medium">
							<span className="text-foreground">
								{locale === "en"
									? `Level ${gamification.level} Progress (${gamification.xpProgressPercent}%)`
									: `Tiến độ Cấp ${gamification.level} (${gamification.xpProgressPercent}%)`}
							</span>
							<span className="tabular-nums text-muted-foreground">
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
				</div>

				<div
					data-slot="progress-summary-rail"
					className="grid grid-cols-1 divide-y divide-border/70 border-y border-border/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
				>
					<div className="py-4 sm:px-6 sm:first:pl-0">
						<p className="text-xs font-medium text-muted-foreground">
							{t.progress.completedExamsTitle}
						</p>
						<p className="mt-1 font-sans text-3xl font-bold tabular-nums text-foreground">
							{summary.completedExamCount}
						</p>
					</div>
					<div className="py-4 sm:px-6">
						<p className="text-xs font-medium text-muted-foreground">
							{t.progress.averageScoreTitle}
						</p>
						<p className="mt-1 font-sans text-3xl font-bold tabular-nums text-foreground">
							{summary.completedExamCount > 0 ? summary.averageScore : "0"}
						</p>
					</div>
					<div className="py-4 sm:px-6 sm:last:pr-0">
						<p className="text-xs font-medium text-muted-foreground">
							{t.progress.masteredConceptsTitle}
						</p>
						<p className="mt-1 font-sans text-3xl font-bold tabular-nums text-foreground">
							{summary.masteredConceptCount}
						</p>
					</div>
				</div>
			</header>

			<section
				aria-label={t.progress.repairHeading}
				data-slot="mistake-repair-brief-card"
				className="space-y-4"
			>
				<div className="flex flex-wrap items-end justify-between gap-3">
					<div className="space-y-1">
						<h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
							{t.progress.repairHeading}
						</h2>
						<p className="text-sm text-muted-foreground">
							{t.progress.repairSubtitle}
						</p>
					</div>
					<div className="flex flex-wrap items-center gap-2 text-xs">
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

				{lastRepaired !== null &&
				onReopenMistake !== undefined &&
				mistakeQueue.some(
					(item) =>
						item.mistakeId === lastRepaired.mistakeId &&
						item.status === "repaired"
				) ? (
					<div
						role="status"
						data-slot="mistake-repair-undo-banner"
						className="flex flex-wrap items-center justify-between gap-3 rounded bg-muted/40 px-4 py-2.5 text-xs"
					>
						<span className="font-medium text-foreground">
							{t.progress.undoRepairedBannerFormat(lastRepaired.title)}
						</span>
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="undo-mistake-repaired-btn"
							onClick={() => {
								onReopenMistake(lastRepaired.mistakeId)
								setLastRepaired(null)
							}}
							className="gap-1.5"
						>
							<RotateCcw className="size-3" aria-hidden="true" />
							<span>{t.progress.undoRepairedAction}</span>
						</Button>
					</div>
				) : null}

				{dueSpacedReviews.length > 0 ? (
					<div
						data-slot="due-spaced-reviews-panel"
						className="space-y-2.5 rounded bg-paper-warm px-5 py-4 text-xs"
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
						className="flex flex-wrap items-center justify-between gap-4 border-l-4 border-accent-ink bg-paper-warm px-5 py-4 text-sm"
					>
						<div className="min-w-0 flex-1 space-y-1">
							<p className="font-semibold text-foreground">
								{locale === "en"
									? `Recommended Next Step: ${repairBrief.recommendedNextAction.conceptTitle}`
									: `Ưu tiên tiếp theo: ${repairBrief.recommendedNextAction.conceptTitle}`}
								{repairBrief.recommendedNextAction.problemTypeTitle !==
								undefined
									? ` • ${repairBrief.recommendedNextAction.problemTypeTitle}`
									: ""}
							</p>
							<div className="text-xs text-muted-foreground">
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
							{t.progress.repairPriorityButton}
						</Button>
					</div>
				) : null}

				{repairBrief.priorityMistakes.length === 0 ? (
					<p
						data-slot="mistake-repair-empty-note"
						className="rounded bg-muted/30 px-4 py-3 text-sm text-muted-foreground"
					>
						{t.progress.repairClean}
					</p>
				) : (
					<div className="divide-y divide-border/70 rounded border border-border/80 bg-card px-5">
						{repairBrief.priorityMistakes.map((mistake) => (
							<div
								key={mistake.mistakeId}
								data-slot="mistake-repair-item"
								className="space-y-2.5 py-4 text-xs"
							>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div className="flex flex-wrap items-center gap-2">
										<span className="inline-flex items-center gap-1.5 font-semibold text-accent-ink">
											<SubjectIcon subject={mistake.subject} size="xs" />
											<span>{formatSubjectLabel(mistake.subject, locale)}</span>
										</span>
										<Badge
											variant="secondary"
											data-slot="mistake-source-badge"
										>
											{MISTAKE_SOURCE_LABELS[locale][mistake.source]}
										</Badge>
										<span className="font-semibold text-foreground">
											{mistake.conceptTitle}
										</span>
										{mistake.problemTypeTitle !== undefined ? (
											<span className="text-muted-foreground">
												• {mistake.problemTypeTitle}
											</span>
										) : null}
									</div>
									<span className="font-medium tabular-nums text-muted-foreground">
										{locale === "en"
											? `Missed ${mistake.failureCount}x`
											: `Nhầm ${mistake.failureCount} lần`}
									</span>
								</div>

								<p className="text-sm font-medium text-foreground">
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
										{t.progress.repairStartButton}
									</Button>
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="mark-mistake-repaired-btn"
										onClick={() => {
											if (onMarkMistakeRepaired !== undefined) {
												setLastRepaired({
													mistakeId: mistake.mistakeId,
													title: mistake.conceptTitle
												})
												onMarkMistakeRepaired(mistake.mistakeId)
											}
										}}
									>
										{t.progress.repairMarkDoneButton}
									</Button>
								</div>
							</div>
						))}
					</div>
				)}
			</section>

			<section className="space-y-4">
				<h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
					{t.progress.needsReviewTitle}
				</h2>
				{mastery.length === 0 ? (
					<Empty
						data-slot="progress-empty"
						title={t.progress.emptyMasteryTitle}
						description={t.progress.emptyMasteryDescription}
					>
						{onExploreLessons !== undefined ? (
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="progress-empty-explore-btn"
								onClick={onExploreLessons}
							>
								{t.progress.emptyMasteryCta}
							</Button>
						) : null}
					</Empty>
				) : (
					<div className="divide-y divide-border/70 rounded border border-border/80 bg-card px-5">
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
									className="space-y-2.5 py-4"
								>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<span className="text-sm font-semibold text-foreground">
											{resolvedTitle}
										</span>
										<div className="flex items-center gap-3">
											<span className="text-xs font-medium tabular-nums text-muted-foreground">
												{t.progress.masteryBadgeFormat(
													record.correctCount,
													record.attemptsCount
												)}
											</span>
											{onOpenConceptRepair !== undefined ? (
												<Button
													type="button"
													size="xs"
													variant="secondary"
													data-slot="open-mastery-lesson-btn"
													onClick={() => onOpenConceptRepair(record.conceptId)}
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
					</div>
				)}
			</section>

			<section className="space-y-4">
				<h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
					{t.progress.leaderboardTitle}
				</h2>
				{leaderboard.length === 0 ? (
					<Empty
						data-slot="leaderboard-empty"
						title={t.progress.emptyLeaderboardTitle}
						description={t.progress.emptyLeaderboardDescription}
					>
						{onOpenExam !== undefined ? (
							<Button
								type="button"
								size="sm"
								variant="secondary"
								data-slot="leaderboard-empty-exam-btn"
								onClick={onOpenExam}
							>
								{t.progress.emptyLeaderboardCta}
							</Button>
						) : null}
					</Empty>
				) : (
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
									<TableCell className="tabular-nums">#{entry.rank}</TableCell>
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
				)}
			</section>

			<section
				aria-label={t.progress.badgesSectionTitle}
				data-slot="student-badges-and-avatar-card"
				className="space-y-6 border-t border-border/70 pt-8"
			>
				<div className="flex flex-wrap items-baseline justify-between gap-2">
					<h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
						{t.progress.badgesSectionTitle}
					</h2>
					<span className="text-xs font-medium tabular-nums text-muted-foreground">
						{gamification.unlockedBadgeCount}/{gamification.badges.length}
					</span>
				</div>

				<div
					data-slot="achievement-badges-grid"
					className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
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
								className={`flex flex-col justify-between gap-3 rounded p-4 text-xs transition-colors ${
									badge.unlocked ? "bg-paper-warm" : "bg-muted/30"
								}`}
							>
								<div className="flex items-start gap-3.5">
									<AchievementBadgeEmblem
										badgeId={badge.badgeId}
										unlocked={badge.unlocked}
										size="md"
									/>
									<div className="min-w-0 flex-1 space-y-1">
										<div className="flex items-start justify-between gap-2">
											<span className="font-semibold text-foreground">
												{badge.title}
											</span>
											<span
												data-slot="achievement-badge-status"
												className={`shrink-0 text-[11px] font-semibold tabular-nums ${
													badge.unlocked
														? "text-accent-ink"
														: "text-muted-foreground"
												}`}
											>
												{badge.unlocked
													? locale === "en"
														? "Unlocked ✓"
														: "Đã đạt ✓"
													: badge.progressLabel}
											</span>
										</div>
										<p className="leading-relaxed text-muted-foreground">
											{badge.description}
										</p>
									</div>
								</div>

								<div className="space-y-2 pt-1">
									<UiProgress
										value={badge.progressPercent}
										aria-label={badge.title}
										dataSlot="achievement-badge-progress-bar"
										trackClassName="h-1.5 border-0"
										indicatorClassName={
											badge.unlocked ? "bg-accent-ink" : "bg-muted-foreground/45"
										}
									/>

									{badge.unlocked && (
										<div className="flex justify-end">
											<Button
												type="button"
												size="xs"
												variant={isPinned ? "default" : "secondary"}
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

				<div className="space-y-3">
					<details
						data-slot="avatar-dressing-disclosure"
						className="rounded bg-muted/30 px-5 py-3.5"
					>
						<summary
							data-slot="toggle-avatar-dressing-btn"
							className="cursor-pointer text-sm font-semibold text-foreground select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							{t.progress.avatarStudioSummary}
						</summary>
						<div
							data-slot="avatar-dressing-studio"
							className="mt-4 space-y-4"
						>
							<div className="flex flex-wrap items-center gap-4 rounded border border-border/70 bg-card/80 px-4 py-3">
								<DressedAvatar
									displayName={resolvedProfile.displayName}
									frameId={gamification.activeFrameId}
									accessoryId={gamification.activeAccessoryId}
									pinnedBadgeId={gamification.activePinnedBadgeId}
									size="md"
								/>
								<p className="min-w-0 flex-1 text-xs leading-relaxed text-muted-foreground">
									{locale === "en"
										? "Pick a frame, accessory, and pin your favorite badge to preview your avatar live."
										: "Chọn khung viền, phụ kiện và ghim huy hiệu yêu thích để xem trước ảnh đại diện ngay tại đây."}
								</p>
							</div>

							<div className="grid gap-4 md:grid-cols-3">
								<div className="space-y-2">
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
													className={
														frame.unlocked
															? `inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
																	isActive
																		? "bg-primary text-primary-foreground"
																		: "bg-card text-foreground hover:bg-muted"
																}`
															: "flex w-full cursor-not-allowed flex-col items-start gap-0.5 rounded bg-muted/40 px-2.5 py-1.5 text-left text-xs font-medium text-muted-foreground opacity-70"
													}
												>
													<span>{frame.title}</span>
													{!frame.unlocked && (
														<span className="text-[11px] font-normal leading-snug opacity-85">
															{frame.unlockRequirementLabel}
														</span>
													)}
												</button>
											)
										})}
									</div>
								</div>

								<div className="space-y-2">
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
													className={
														acc.unlocked
															? `inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
																	isActive
																		? "bg-primary text-primary-foreground"
																		: "bg-card text-foreground hover:bg-muted"
																}`
															: "flex w-full cursor-not-allowed flex-col items-start gap-0.5 rounded bg-muted/40 px-2.5 py-1.5 text-left text-xs font-medium text-muted-foreground opacity-70"
													}
												>
													<span>{acc.title}</span>
													{!acc.unlocked && (
														<span className="text-[11px] font-normal leading-snug opacity-85">
															{acc.unlockRequirementLabel}
														</span>
													)}
												</button>
											)
										})}
									</div>
								</div>

								<div className="space-y-2">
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
											className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
												gamification.activePinnedBadgeId === undefined
													? "bg-primary text-primary-foreground"
													: "bg-card text-foreground hover:bg-muted"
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
														className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
															isPinned
																? "bg-primary text-primary-foreground"
																: "bg-card text-foreground hover:bg-muted"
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

					<details
						data-slot="xp-rules-disclosure"
						className="rounded bg-muted/30 px-5 py-3.5"
					>
						<summary className="cursor-pointer text-xs font-semibold text-muted-foreground select-none hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
							{t.progress.xpRulesSummary}
						</summary>
						<div className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
							<div className="space-y-1">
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
							<div className="space-y-1">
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
							<div className="space-y-1">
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
					</details>
				</div>
			</section>
		</section>
	)
}
