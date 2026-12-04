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
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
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
import { Check, Lock, RotateCcw } from "lucide-react"
import { useMemo } from "react"
import {
	AchievementBadgeEmblem,
	AvatarAccessoryPreviewSwatch,
	AvatarFramePreviewSwatch,
	DressedAvatar,
	extractAvatarInitials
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

type ProgressMessages = ReturnType<typeof useI18n>["t"]
type ProgressLocale = ReturnType<typeof useI18n>["locale"]
type GamificationState = ReturnType<typeof computeStudentGamificationState>
type RepairBrief = ReturnType<typeof buildWeaknessRepairBrief>
type DueSpacedReviewList = ReturnType<typeof listDueSpacedReviewCards>

interface AvatarDressingPatch {
	readonly avatarFrameId?: AvatarFrameId | undefined
	readonly avatarAccessoryId?: AvatarAccessoryId | undefined
	readonly pinnedBadgeId?: AchievementBadgeId | null | undefined
}

interface UncontrolledDressingState {
	readonly avatarFrameId?: AvatarFrameId | undefined
	readonly avatarAccessoryId?: AvatarAccessoryId | undefined
	readonly pinnedBadgeId?: string | undefined
	readonly hasFrameOverride?: boolean | undefined
	readonly hasAccessoryOverride?: boolean | undefined
	readonly hasPinnedOverride?: boolean | undefined
}

interface PreviewDressingState {
	readonly frameId?: AvatarFrameId | undefined
	readonly accessoryId?: AvatarAccessoryId | undefined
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

function formatDurationText(totalSeconds: number, t: ProgressMessages): string {
	const safeSeconds = Math.max(0, Math.round(totalSeconds))
	const minutes = Math.floor(safeSeconds / 60)
	const seconds = safeSeconds % 60
	return minutes > 0
		? t.progress.durationMinutesSecondsFormat(minutes, seconds)
		: t.progress.durationSecondsOnlyFormat(seconds)
}

function resolveProfileWithDressing(
	baseProfile: UserAcademicProfile,
	isControlledDressing: boolean,
	uncontrolledDressing: UncontrolledDressingState
): UserAcademicProfile {
	if (isControlledDressing) {
		return baseProfile
	}
	return {
		...baseProfile,
		avatarFrameId: uncontrolledDressing.hasFrameOverride
			? uncontrolledDressing.avatarFrameId
			: baseProfile.avatarFrameId,
		avatarAccessoryId: uncontrolledDressing.hasAccessoryOverride
			? uncontrolledDressing.avatarAccessoryId
			: baseProfile.avatarAccessoryId,
		pinnedBadgeId: uncontrolledDressing.hasPinnedOverride
			? uncontrolledDressing.pinnedBadgeId
			: baseProfile.pinnedBadgeId
	}
}

function mergeUncontrolledDressing(
	prev: UncontrolledDressingState,
	patch: AvatarDressingPatch
): UncontrolledDressingState {
	return {
		hasFrameOverride:
			patch.avatarFrameId !== undefined ? true : prev.hasFrameOverride,
		avatarFrameId:
			patch.avatarFrameId !== undefined
				? patch.avatarFrameId
				: prev.avatarFrameId,
		hasAccessoryOverride:
			patch.avatarAccessoryId !== undefined ? true : prev.hasAccessoryOverride,
		avatarAccessoryId:
			patch.avatarAccessoryId !== undefined
				? patch.avatarAccessoryId
				: prev.avatarAccessoryId,
		hasPinnedOverride:
			patch.pinnedBadgeId !== undefined ? true : prev.hasPinnedOverride,
		pinnedBadgeId:
			patch.pinnedBadgeId !== undefined
				? patch.pinnedBadgeId === null
					? "none"
					: patch.pinnedBadgeId
				: prev.pinnedBadgeId
	}
}

function getDressingOptionButtonClass(
	isActive: boolean,
	isPreviewing: boolean,
	unlocked: boolean
): string {
	const stateClass = isActive
		? "border-primary-border bg-paper-warm text-foreground"
		: isPreviewing
			? "border-dashed border-accent-ink bg-paper-warm/70 text-foreground"
			: unlocked
				? "border-border/75 bg-background text-foreground hover:bg-muted/45"
				: "border-border/60 bg-muted/25 text-foreground/85 hover:border-border hover:bg-muted/45"
	return `flex items-center gap-3 rounded border px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${stateClass}`
}

function StudentProgressLoadingSkeleton({
	sectionAria
}: {
	readonly sectionAria: string
}) {
	return (
		<section
			aria-label={sectionAria}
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

function StudentProgressHeader({
	resolvedProfile,
	avatarUrl,
	gamification,
	identityBadgeText,
	summary,
	locale,
	t
}: {
	readonly resolvedProfile: UserAcademicProfile
	readonly avatarUrl?: string | undefined
	readonly gamification: GamificationState
	readonly identityBadgeText: string
	readonly summary: StudentProgressSummary
	readonly locale: ProgressLocale
	readonly t: ProgressMessages
}) {
	const isVerifiedTeacher =
		resolvedProfile.accountRole === "teacher" &&
		resolvedProfile.teacherVerificationStatus === "verified"

	return (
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
				className="space-y-5 rounded border border-border/80 bg-paper-warm p-6"
			>
				<div className="flex flex-wrap items-center justify-between gap-4">
					<div className="flex items-center gap-6 py-2.5 pl-3">
						<DressedAvatar
							displayName={resolvedProfile.displayName}
							avatarUrl={avatarUrl}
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
									variant={isVerifiedTeacher ? "default" : "secondary"}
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
	)
}

function MistakeRepairItemRow({
	mistake,
	locale,
	t,
	onOpenConceptRepair,
	onMarkMistakeRepaired
}: {
	readonly mistake: RepairBrief["priorityMistakes"][number]
	readonly locale: ProgressLocale
	readonly t: ProgressMessages
	readonly onOpenConceptRepair?: ((conceptId: ConceptId) => void) | undefined
	readonly onMarkMistakeRepaired?:
		| ((mistakeId: string, conceptTitle: string) => void)
		| undefined
}) {
	return (
		<div data-slot="mistake-repair-item" className="space-y-2.5 py-4 text-xs">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-2">
					<span className="inline-flex items-center gap-1.5 font-semibold text-accent-ink">
						<SubjectIcon subject={mistake.subject} size="xs" />
						<span>{formatSubjectLabel(mistake.subject, locale)}</span>
					</span>
					<Badge variant="secondary" data-slot="mistake-source-badge">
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
				{onMarkMistakeRepaired !== undefined ? (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="mark-mistake-repaired-btn"
						onClick={() =>
							onMarkMistakeRepaired(mistake.mistakeId, mistake.conceptTitle)
						}
					>
						{t.progress.repairMarkDoneButton}
					</Button>
				) : null}
			</div>
		</div>
	)
}

function MistakeRepairSection({
	mistakeQueue,
	lastRepaired,
	dueSpacedReviews,
	repairBrief,
	locale,
	t,
	onReopenMistake,
	onClearLastRepaired,
	onOpenSpacedReviewStudio,
	onOpenConceptRepair,
	onMarkMistakeRepaired
}: {
	readonly mistakeQueue: ReadonlyArray<StudentMistakeItem>
	readonly lastRepaired: {
		readonly mistakeId: string
		readonly title: string
	} | null
	readonly dueSpacedReviews: DueSpacedReviewList
	readonly repairBrief: RepairBrief
	readonly locale: ProgressLocale
	readonly t: ProgressMessages
	readonly onReopenMistake?: ((mistakeId: string) => void) | undefined
	readonly onClearLastRepaired: () => void
	readonly onOpenSpacedReviewStudio?:
		| ((conceptId: ConceptId) => void)
		| undefined
	readonly onOpenConceptRepair?: ((conceptId: ConceptId) => void) | undefined
	readonly onMarkMistakeRepaired?:
		| ((mistakeId: string, conceptTitle: string) => void)
		| undefined
}) {
	const showUndoBanner =
		lastRepaired !== null &&
		onReopenMistake !== undefined &&
		mistakeQueue.some(
			(item) =>
				item.mistakeId === lastRepaired.mistakeId &&
				item.status === "repaired"
		)
	const nextAction = repairBrief.recommendedNextAction

	return (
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

			{showUndoBanner ? (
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
							onClearLastRepaired()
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
								key={`${card.conceptId}:${card.cardId}`}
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

			{nextAction !== undefined ? (
				<div
					data-slot="recommended-next-repair-action"
					className="flex flex-wrap items-center justify-between gap-4 border-l-4 border-accent-ink bg-paper-warm px-5 py-4 text-sm"
				>
					<div className="min-w-0 flex-1 space-y-1">
						<p className="font-semibold text-foreground">
							{locale === "en"
								? `Recommended Next Step: ${nextAction.conceptTitle}`
								: `Ưu tiên tiếp theo: ${nextAction.conceptTitle}`}
							{nextAction.problemTypeTitle !== undefined
								? ` • ${nextAction.problemTypeTitle}`
								: ""}
						</p>
						<div className="text-xs text-muted-foreground">
							<StemMarkdownRenderer markdown={nextAction.reasonMarkdown} />
						</div>
					</div>
					<Button
						type="button"
						size="xs"
						variant="default"
						onClick={() => onOpenConceptRepair?.(nextAction.conceptId)}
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
						<MistakeRepairItemRow
							key={mistake.mistakeId}
							mistake={mistake}
							locale={locale}
							t={t}
							onOpenConceptRepair={onOpenConceptRepair}
							onMarkMistakeRepaired={onMarkMistakeRepaired}
						/>
					))}
				</div>
			)}
		</section>
	)
}

function ConceptMasterySection({
	mastery,
	conceptTitleById,
	t,
	onExploreLessons,
	onOpenConceptRepair
}: {
	readonly mastery: ReadonlyArray<ConceptMasteryRecord>
	readonly conceptTitleById: ReadonlyMap<ConceptId, string>
	readonly t: ProgressMessages
	readonly onExploreLessons?: (() => void) | undefined
	readonly onOpenConceptRepair?: ((conceptId: ConceptId) => void) | undefined
}) {
	return (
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
								? Math.round((record.correctCount / record.attemptsCount) * 100)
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
	)
}

function LeaderboardSection({
	leaderboard,
	resolvedProfile,
	t,
	onOpenExam
}: {
	readonly leaderboard: ReadonlyArray<LeaderboardEntry>
	readonly resolvedProfile: UserAcademicProfile
	readonly t: ProgressMessages
	readonly onOpenExam?: (() => void) | undefined
}) {
	return (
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
									{formatLeaderboardStudentName(entry.userId, resolvedProfile)}
								</TableCell>
								<TableCell className="tabular-nums">
									{entry.bestScore}
								</TableCell>
								<TableCell className="tabular-nums">
									{formatDurationText(entry.durationSecondsUsed, t)}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			)}
		</section>
	)
}

function AchievementBadgesGrid({
	badges,
	activePinnedBadgeId,
	locale,
	onTogglePin
}: {
	readonly badges: GamificationState["badges"]
	readonly activePinnedBadgeId: GamificationState["activePinnedBadgeId"]
	readonly locale: ProgressLocale
	readonly onTogglePin: (badgeId: AchievementBadgeId, isPinned: boolean) => void
}) {
	return (
		<div
			data-slot="achievement-badges-grid"
			className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
		>
			{badges.map((badge) => {
				const isPinned = activePinnedBadgeId === badge.badgeId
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
										onClick={() => onTogglePin(badge.badgeId, isPinned)}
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
	)
}

function AvatarDressingLiveStage({
	resolvedProfile,
	avatarUrl,
	stageFrameId,
	stageAccessoryId,
	activePinnedBadgeId,
	stageFrameMeta,
	stageAccessoryMeta,
	activePinnedBadgeMeta,
	previewRequirementLabel,
	t,
	onResetPreview
}: {
	readonly resolvedProfile: UserAcademicProfile
	readonly avatarUrl?: string | undefined
	readonly stageFrameId: AvatarFrameId
	readonly stageAccessoryId: AvatarAccessoryId
	readonly activePinnedBadgeId: AchievementBadgeId | undefined
	readonly stageFrameMeta:
		| GamificationState["avatarFrames"][number]
		| undefined
	readonly stageAccessoryMeta:
		| GamificationState["avatarAccessories"][number]
		| undefined
	readonly activePinnedBadgeMeta:
		| GamificationState["badges"][number]
		| undefined
	readonly previewRequirementLabel: string | undefined
	readonly t: ProgressMessages
	readonly onResetPreview: () => void
}) {
	return (
		<div
			data-slot="avatar-dressing-live-stage"
			className="flex flex-col justify-between gap-5 rounded bg-paper-warm px-5 pt-11 pb-5"
		>
			<div className="flex flex-col items-center gap-5 text-center">
				<div className="py-4">
					<DressedAvatar
						displayName={resolvedProfile.displayName}
						avatarUrl={avatarUrl}
						frameId={stageFrameId}
						accessoryId={stageAccessoryId}
						pinnedBadgeId={activePinnedBadgeId}
						size="xl"
					/>
				</div>
				<div className="space-y-1">
					<p className="text-sm font-semibold text-foreground">
						{resolvedProfile.displayName}
					</p>
					<p className="text-xs leading-relaxed text-muted-foreground">
						{t.progress.avatarStageHint}
					</p>
				</div>
			</div>

			<div className="space-y-3">
				{previewRequirementLabel !== undefined ? (
					<div
						data-slot="avatar-preview-lock-notice"
						className="space-y-2 rounded border border-border/80 bg-card px-3 py-2.5 text-left"
					>
						<p className="text-xs font-medium leading-snug text-accent-ink">
							{t.progress.avatarPreviewingBannerFormat(previewRequirementLabel)}
						</p>
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="avatar-reset-preview-btn"
							onClick={onResetPreview}
						>
							{t.progress.avatarResetPreviewButton}
						</Button>
					</div>
				) : null}

				<dl className="divide-y divide-border/60 border-t border-border/60 pt-2 text-xs">
					<div className="flex items-center justify-between gap-3 py-1.5">
						<dt className="text-muted-foreground">
							{t.progress.avatarFramesLabel}
						</dt>
						<dd className="truncate font-medium text-foreground">
							{stageFrameMeta?.rankTier !== undefined &&
							stageFrameMeta.rankTier !== "educator"
								? `${stageFrameMeta.rankTier} · `
								: ""}
							{stageFrameMeta?.title ?? stageFrameId}
						</dd>
					</div>
					<div className="flex items-center justify-between gap-3 py-1.5">
						<dt className="text-muted-foreground">
							{t.progress.avatarAccessoriesLabel}
						</dt>
						<dd className="truncate font-medium text-foreground">
							{stageAccessoryMeta?.title ?? stageAccessoryId}
						</dd>
					</div>
					<div className="flex items-center justify-between gap-3 py-1.5">
						<dt className="text-muted-foreground">
							{t.progress.avatarPinsLabel}
						</dt>
						<dd className="truncate font-medium text-foreground">
							{activePinnedBadgeMeta?.title ?? t.progress.avatarPinNone}
						</dd>
					</div>
				</dl>
			</div>
		</div>
	)
}

function AvatarFramePickerSection({
	avatarFrames,
	activeFrameId,
	previewFrameId,
	avatarInitials,
	unlockedFrameCount,
	t,
	onSelectFrame
}: {
	readonly avatarFrames: GamificationState["avatarFrames"]
	readonly activeFrameId: AvatarFrameId
	readonly previewFrameId: AvatarFrameId | undefined
	readonly avatarInitials: string
	readonly unlockedFrameCount: number
	readonly t: ProgressMessages
	readonly onSelectFrame: (
		frame: GamificationState["avatarFrames"][number]
	) => void
}) {
	return (
		<div className="space-y-3">
			<div className="flex items-baseline justify-between gap-2">
				<h3 className="text-xs font-semibold text-foreground">
					{t.progress.avatarFramesLabel}
				</h3>
				<span className="text-xs font-medium tabular-nums text-muted-foreground">
					{unlockedFrameCount}/{avatarFrames.length}
				</span>
			</div>
			<div className="grid gap-2.5 sm:grid-cols-2">
				{avatarFrames.map((frame) => {
					const isActive = activeFrameId === frame.frameId
					const isPreviewing = previewFrameId === frame.frameId
					const statusLabel = isActive
						? t.progress.avatarEquippedLabel
						: isPreviewing
							? t.progress.avatarPreviewLabel
							: frame.unlockRequirementLabel
					return (
						<button
							key={frame.frameId}
							type="button"
							aria-pressed={isActive}
							data-slot="avatar-frame-option"
							data-frame-id={frame.frameId}
							data-rank-tier={frame.rankTier}
							data-active={isActive ? "true" : "false"}
							data-unlocked={frame.unlocked ? "true" : "false"}
							data-previewing={isPreviewing ? "true" : "false"}
							title={`${frame.title} (${frame.unlockRequirementLabel})`}
							onClick={() => onSelectFrame(frame)}
							className={getDressingOptionButtonClass(
								isActive,
								isPreviewing,
								frame.unlocked
							)}
						>
							<AvatarFramePreviewSwatch
								frameId={frame.frameId}
								initials={avatarInitials}
								unlocked={frame.unlocked || isPreviewing}
							/>
							<div className="min-w-0 flex-1 space-y-0.5">
								<div className="flex items-center justify-between gap-1.5">
									<span className="flex min-w-0 items-center gap-1.5">
										{frame.rankTier !== undefined &&
										frame.rankTier !== "educator" ? (
											<span
												data-slot="avatar-rank-tier"
												className="inline-flex min-w-5 shrink-0 items-center justify-center rounded-sm border border-border/80 bg-muted/60 px-1 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-muted-foreground"
											>
												{frame.rankTier}
											</span>
										) : null}
										<span className="truncate text-xs font-semibold">
											{frame.title}
										</span>
									</span>
									{isActive ? (
										<Check
											className="size-3.5 shrink-0 text-accent-ink"
											aria-hidden="true"
										/>
									) : !frame.unlocked ? (
										<Lock
											className="size-3 shrink-0 text-muted-foreground"
											aria-hidden="true"
										/>
									) : null}
								</div>
								<p className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">
									{statusLabel}
								</p>
							</div>
						</button>
					)
				})}
			</div>
		</div>
	)
}

function AvatarAccessoryPickerSection({
	avatarAccessories,
	activeAccessoryId,
	previewAccessoryId,
	unlockedAccessoryCount,
	t,
	onSelectAccessory
}: {
	readonly avatarAccessories: GamificationState["avatarAccessories"]
	readonly activeAccessoryId: AvatarAccessoryId
	readonly previewAccessoryId: AvatarAccessoryId | undefined
	readonly unlockedAccessoryCount: number
	readonly t: ProgressMessages
	readonly onSelectAccessory: (
		acc: GamificationState["avatarAccessories"][number]
	) => void
}) {
	return (
		<div className="space-y-3 border-t border-border/60 pt-5">
			<div className="flex items-baseline justify-between gap-2">
				<h3 className="text-xs font-semibold text-foreground">
					{t.progress.avatarAccessoriesLabel}
				</h3>
				<span className="text-xs font-medium tabular-nums text-muted-foreground">
					{unlockedAccessoryCount}/{avatarAccessories.length}
				</span>
			</div>
			<div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
				{avatarAccessories.map((acc) => {
					const isActive = activeAccessoryId === acc.accessoryId
					const isPreviewing = previewAccessoryId === acc.accessoryId
					const statusLabel = isActive
						? t.progress.avatarEquippedLabel
						: isPreviewing
							? t.progress.avatarPreviewLabel
							: acc.unlockRequirementLabel
					return (
						<button
							key={acc.accessoryId}
							type="button"
							aria-pressed={isActive}
							data-slot="avatar-accessory-option"
							data-accessory-id={acc.accessoryId}
							data-active={isActive ? "true" : "false"}
							data-unlocked={acc.unlocked ? "true" : "false"}
							data-previewing={isPreviewing ? "true" : "false"}
							title={`${acc.title} (${acc.unlockRequirementLabel})`}
							onClick={() => onSelectAccessory(acc)}
							className={getDressingOptionButtonClass(
								isActive,
								isPreviewing,
								acc.unlocked
							)}
						>
							<AvatarAccessoryPreviewSwatch
								accessoryId={acc.accessoryId}
								unlocked={acc.unlocked}
							/>
							<div className="min-w-0 flex-1 space-y-0.5">
								<div className="flex items-center justify-between gap-1.5">
									<span className="truncate text-xs font-semibold">
										{acc.title}
									</span>
									{isActive ? (
										<Check
											className="size-3.5 shrink-0 text-accent-ink"
											aria-hidden="true"
										/>
									) : !acc.unlocked ? (
										<Lock
											className="size-3 shrink-0 text-muted-foreground"
											aria-hidden="true"
										/>
									) : null}
								</div>
								<p className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">
									{statusLabel}
								</p>
							</div>
						</button>
					)
				})}
			</div>
		</div>
	)
}

function AvatarPinPickerSection({
	unlockedBadges,
	totalBadgeCount,
	activePinnedBadgeId,
	t,
	onSelectPin
}: {
	readonly unlockedBadges: GamificationState["badges"]
	readonly totalBadgeCount: number
	readonly activePinnedBadgeId: AchievementBadgeId | undefined
	readonly t: ProgressMessages
	readonly onSelectPin: (badgeId: AchievementBadgeId | null) => void
}) {
	return (
		<div className="space-y-2.5 border-t border-border/60 pt-5">
			<div className="flex items-baseline justify-between gap-2">
				<h3 className="text-xs font-semibold text-foreground">
					{t.progress.avatarPinsLabel}
				</h3>
				<span className="text-xs font-medium tabular-nums text-muted-foreground">
					{unlockedBadges.length}/{totalBadgeCount}
				</span>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<button
					type="button"
					aria-pressed={activePinnedBadgeId === undefined}
					data-slot="avatar-pin-option"
					data-badge-id="none"
					data-active={activePinnedBadgeId === undefined ? "true" : "false"}
					onClick={() => onSelectPin(null)}
					className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
						activePinnedBadgeId === undefined
							? "border-primary-border bg-paper-warm text-foreground"
							: "border-border/75 bg-background text-foreground hover:bg-muted/45"
					}`}
				>
					{activePinnedBadgeId === undefined ? (
						<Check className="size-3.5 text-accent-ink" aria-hidden="true" />
					) : null}
					<span>{t.progress.avatarPinNone}</span>
				</button>
				{unlockedBadges.map((badge) => {
					const isPinned = activePinnedBadgeId === badge.badgeId
					return (
						<button
							key={badge.badgeId}
							type="button"
							aria-pressed={isPinned}
							data-slot="avatar-pin-option"
							data-badge-id={badge.badgeId}
							data-active={isPinned ? "true" : "false"}
							onClick={() => onSelectPin(isPinned ? null : badge.badgeId)}
							className={`inline-flex items-center gap-2 rounded border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
								isPinned
									? "border-primary-border bg-paper-warm text-foreground"
									: "border-border/75 bg-background text-foreground hover:bg-muted/45"
							}`}
						>
							<AchievementBadgeEmblem
								badgeId={badge.badgeId}
								unlocked={true}
								size="xs"
							/>
							<span>{badge.title}</span>
							{isPinned ? (
								<Check
									className="size-3.5 text-accent-ink"
									aria-hidden="true"
								/>
							) : null}
						</button>
					)
				})}
				{unlockedBadges.length === 0 ? (
					<p className="text-xs leading-relaxed text-muted-foreground">
						{t.progress.avatarPinEmptyHint}
					</p>
				) : null}
			</div>
		</div>
	)
}

function ProgressCustomizationAccordion({
	resolvedProfile,
	avatarUrl,
	gamification,
	previewDressing,
	t,
	onResetPreview,
	onSelectFrame,
	onSelectAccessory,
	onSelectPin
}: {
	readonly resolvedProfile: UserAcademicProfile
	readonly avatarUrl?: string | undefined
	readonly gamification: GamificationState
	readonly previewDressing: PreviewDressingState | null
	readonly t: ProgressMessages
	readonly onResetPreview: () => void
	readonly onSelectFrame: (
		frame: GamificationState["avatarFrames"][number]
	) => void
	readonly onSelectAccessory: (
		acc: GamificationState["avatarAccessories"][number]
	) => void
	readonly onSelectPin: (badgeId: AchievementBadgeId | null) => void
}) {
	const avatarInitials = extractAvatarInitials(resolvedProfile.displayName)
	const unlockedFrameCount = gamification.avatarFrames.filter(
		(frame) => frame.unlocked
	).length
	const unlockedAccessoryCount = gamification.avatarAccessories.filter(
		(acc) => acc.unlocked
	).length
	const unlockedBadges = gamification.badges.filter((badge) => badge.unlocked)
	const activeFrameMeta = gamification.avatarFrames.find(
		(frame) => frame.frameId === gamification.activeFrameId
	)
	const stageFrameId = previewDressing?.frameId ?? gamification.activeFrameId
	const stageAccessoryId =
		previewDressing?.accessoryId ?? gamification.activeAccessoryId
	const stageFrameMeta = gamification.avatarFrames.find(
		(frame) => frame.frameId === stageFrameId
	)
	const stageAccessoryMeta = gamification.avatarAccessories.find(
		(acc) => acc.accessoryId === stageAccessoryId
	)
	const activePinnedBadgeMeta =
		gamification.activePinnedBadgeId !== undefined
			? gamification.badges.find(
					(badge) => badge.badgeId === gamification.activePinnedBadgeId
				)
			: undefined
	const previewRequirementLabel =
		previewDressing?.frameId !== undefined
			? stageFrameMeta?.unlockRequirementLabel
			: previewDressing?.accessoryId !== undefined
				? stageAccessoryMeta?.unlockRequirementLabel
				: undefined

	return (
		<Accordion
			multiple
			data-slot="progress-customization-accordion"
			className="divide-y divide-border/75 rounded border border-border/80 bg-card"
		>
			<AccordionItem
				value="avatar-dressing"
				data-slot="avatar-dressing-disclosure"
				className="border-b-0"
			>
				<AccordionTrigger
					data-slot="toggle-avatar-dressing-btn"
					className="gap-4 px-5 py-4 text-left hover:bg-muted/35 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
				>
					<div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 pr-2">
						<span className="text-sm font-semibold text-foreground">
							{t.progress.avatarStudioSummary}
						</span>
						<span className="text-xs font-medium tabular-nums text-muted-foreground">
							{t.progress.avatarStudioMetaFormat(
								activeFrameMeta?.title ?? gamification.activeFrameId,
								unlockedFrameCount,
								gamification.avatarFrames.length
							)}
						</span>
					</div>
				</AccordionTrigger>
				<AccordionContent keepMounted className="px-5">
					<div
						data-slot="avatar-dressing-studio"
						className="grid gap-6 border-t border-border/60 pt-5 pb-2 lg:grid-cols-[264px_minmax(0,1fr)]"
					>
						<AvatarDressingLiveStage
							resolvedProfile={resolvedProfile}
							avatarUrl={avatarUrl}
							stageFrameId={stageFrameId}
							stageAccessoryId={stageAccessoryId}
							activePinnedBadgeId={gamification.activePinnedBadgeId}
							stageFrameMeta={stageFrameMeta}
							stageAccessoryMeta={stageAccessoryMeta}
							activePinnedBadgeMeta={activePinnedBadgeMeta}
							previewRequirementLabel={previewRequirementLabel}
							t={t}
							onResetPreview={onResetPreview}
						/>
						<div className="space-y-6">
							<AvatarFramePickerSection
								avatarFrames={gamification.avatarFrames}
								activeFrameId={gamification.activeFrameId}
								previewFrameId={previewDressing?.frameId}
								avatarInitials={avatarInitials}
								unlockedFrameCount={unlockedFrameCount}
								t={t}
								onSelectFrame={onSelectFrame}
							/>
							<AvatarAccessoryPickerSection
								avatarAccessories={gamification.avatarAccessories}
								activeAccessoryId={gamification.activeAccessoryId}
								previewAccessoryId={previewDressing?.accessoryId}
								unlockedAccessoryCount={unlockedAccessoryCount}
								t={t}
								onSelectAccessory={onSelectAccessory}
							/>
							<AvatarPinPickerSection
								unlockedBadges={unlockedBadges}
								totalBadgeCount={gamification.badges.length}
								activePinnedBadgeId={gamification.activePinnedBadgeId}
								t={t}
								onSelectPin={onSelectPin}
							/>
						</div>
					</div>
				</AccordionContent>
			</AccordionItem>

			<AccordionItem
				value="xp-rules"
				data-slot="xp-rules-disclosure"
				className="border-b-0"
			>
				<AccordionTrigger
					data-slot="toggle-xp-rules-btn"
					className="gap-4 px-5 py-4 text-left hover:bg-muted/35 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
				>
					<div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 pr-2">
						<span className="text-sm font-semibold text-foreground">
							{t.progress.xpRulesSummary}
						</span>
						<span className="text-xs font-semibold tabular-nums text-muted-foreground">
							{gamification.totalXp} XP
						</span>
					</div>
				</AccordionTrigger>
				<AccordionContent keepMounted className="px-5">
					<div className="grid gap-4 border-t border-border/60 pt-4 pb-2 text-xs sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border/60">
						<div className="space-y-1.5 sm:pr-5">
							<div className="flex items-baseline justify-between gap-2">
								<p className="font-semibold text-foreground">
									{t.progress.xpSelfStudyTitle}
								</p>
								<span className="font-semibold tabular-nums text-accent-ink">
									{gamification.selfStudyXp} XP
								</span>
							</div>
							<p className="leading-relaxed text-muted-foreground">
								{t.progress.xpSelfStudyDesc}
							</p>
						</div>
						<div className="space-y-1.5 sm:px-5">
							<div className="flex items-baseline justify-between gap-2">
								<p className="font-semibold text-foreground">
									{t.progress.xpExamTitle}
								</p>
								<span className="font-semibold tabular-nums text-accent-ink">
									{gamification.examXp} XP
								</span>
							</div>
							<p className="leading-relaxed text-muted-foreground">
								{t.progress.xpExamDesc}
							</p>
						</div>
						<div className="space-y-1.5 sm:pl-5">
							<div className="flex items-baseline justify-between gap-2">
								<p className="font-semibold text-foreground">
									{t.progress.xpCommunityTitle}
								</p>
								<span className="font-semibold tabular-nums text-accent-ink">
									{gamification.communityXp} XP
								</span>
							</div>
							<p className="leading-relaxed text-muted-foreground">
								{t.progress.xpCommunityDesc}
							</p>
						</div>
					</div>
				</AccordionContent>
			</AccordionItem>
		</Accordion>
	)
}

export function StudentProgressDashboard({
	summary,
	mastery,
	leaderboard,
	mistakeQueue = [],
	spacedReviews,
	conceptCatalog,
	profile,
	avatarUrl,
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
	readonly avatarUrl?: string | undefined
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
		| ((patch: AvatarDressingPatch) => void)
		| undefined
	readonly onExploreLessons?: (() => void) | undefined
	readonly onOpenExam?: (() => void) | undefined
}) {
	const { locale, t } = useI18n()
	const lastRepairedMistakeAtom = useMemo(() => {
		void summary.userId
		return Atom.make<{
			readonly mistakeId: string
			readonly title: string
		} | null>(null)
	}, [summary.userId])
	const [lastRepaired, setLastRepaired] = useAtom(lastRepairedMistakeAtom)
	const previewDressingAtom = useMemo(() => {
		void summary.userId
		return Atom.make<PreviewDressingState | null>(null)
	}, [summary.userId])
	const [previewDressing, setPreviewDressing] = useAtom(previewDressingAtom)
	const uncontrolledDressingAtom = useMemo(() => {
		void summary.userId
		return Atom.make<UncontrolledDressingState>({})
	}, [summary.userId])
	const [uncontrolledDressing, setUncontrolledDressing] = useAtom(
		uncontrolledDressingAtom
	)
	const baseProfile =
		profile ?? createDefaultUserAcademicProfile(summary.userId)
	const isControlledDressing = onUpdateAvatarDressing !== undefined
	const resolvedProfile = resolveProfileWithDressing(
		baseProfile,
		isControlledDressing,
		uncontrolledDressing
	)
	const effectiveAvatarUrl = avatarUrl ?? resolvedProfile.avatarUrl

	const applyAvatarDressingPatch = (patch: AvatarDressingPatch) => {
		if (isControlledDressing) {
			onUpdateAvatarDressing(patch)
			return
		}
		setUncontrolledDressing((prev) => mergeUncontrolledDressing(prev, patch))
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

	if (isLoading) {
		return <StudentProgressLoadingSkeleton sectionAria={t.progress.sectionAria} />
	}

	const handleSelectFrame = (
		frame: GamificationState["avatarFrames"][number]
	) => {
		if (frame.unlocked) {
			applyAvatarDressingPatch({ avatarFrameId: frame.frameId })
			setPreviewDressing((prev) =>
				prev?.accessoryId !== undefined
					? { accessoryId: prev.accessoryId }
					: null
			)
			return
		}
		setPreviewDressing((prev) => ({
			frameId: frame.frameId,
			accessoryId: prev?.accessoryId
		}))
	}

	const handleSelectAccessory = (
		acc: GamificationState["avatarAccessories"][number]
	) => {
		if (acc.unlocked) {
			applyAvatarDressingPatch({ avatarAccessoryId: acc.accessoryId })
			setPreviewDressing((prev) =>
				prev?.frameId !== undefined ? { frameId: prev.frameId } : null
			)
			return
		}
		setPreviewDressing((prev) => ({
			frameId: prev?.frameId,
			accessoryId: acc.accessoryId
		}))
	}

	return (
		<section aria-label={t.progress.sectionAria} className="space-y-10">
			<StudentProgressHeader
				resolvedProfile={resolvedProfile}
				avatarUrl={effectiveAvatarUrl}
				gamification={gamification}
				identityBadgeText={identityBadgeText}
				summary={summary}
				locale={locale}
				t={t}
			/>

			<MistakeRepairSection
				mistakeQueue={mistakeQueue}
				lastRepaired={lastRepaired}
				dueSpacedReviews={dueSpacedReviews}
				repairBrief={repairBrief}
				locale={locale}
				t={t}
				onReopenMistake={onReopenMistake}
				onClearLastRepaired={() => setLastRepaired(null)}
				onOpenSpacedReviewStudio={onOpenSpacedReviewStudio}
				onOpenConceptRepair={onOpenConceptRepair}
				onMarkMistakeRepaired={
					onMarkMistakeRepaired !== undefined
						? (mistakeId, title) => {
								setLastRepaired({ mistakeId, title })
								onMarkMistakeRepaired(mistakeId)
							}
						: undefined
				}
			/>

			<ConceptMasterySection
				mastery={mastery}
				conceptTitleById={conceptTitleById}
				t={t}
				onExploreLessons={onExploreLessons}
				onOpenConceptRepair={onOpenConceptRepair}
			/>

			<LeaderboardSection
				leaderboard={leaderboard}
				resolvedProfile={resolvedProfile}
				t={t}
				onOpenExam={onOpenExam}
			/>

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

				<AchievementBadgesGrid
					badges={gamification.badges}
					activePinnedBadgeId={gamification.activePinnedBadgeId}
					locale={locale}
					onTogglePin={(badgeId, isPinned) =>
						applyAvatarDressingPatch({
							pinnedBadgeId: isPinned ? null : badgeId
						})
					}
				/>

				<ProgressCustomizationAccordion
					resolvedProfile={resolvedProfile}
					avatarUrl={effectiveAvatarUrl}
					gamification={gamification}
					previewDressing={previewDressing}
					t={t}
					onResetPreview={() => setPreviewDressing(null)}
					onSelectFrame={handleSelectFrame}
					onSelectAccessory={handleSelectAccessory}
					onSelectPin={(badgeId) =>
						applyAvatarDressingPatch({ pinnedBadgeId: badgeId })
					}
				/>
			</section>
		</section>
	)
}
