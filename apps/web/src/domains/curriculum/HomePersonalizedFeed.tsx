import {
	type ConceptId,
	type ConceptPack,
	type ConceptSearchCriteria,
	type ConceptSearchMatchTier,
	countConceptPackExercises,
	formatGradeOrTrackLabel,
	formatScheduleMinute,
	formatSubjectLabel,
	type PersonalizedHomeFeed,
	projectScheduleRange,
	selectUpcomingOccurrences,
	type UserAcademicProfile
} from "@ahademy/domain"
import { Button, StemMarkdownRenderer, SubjectIcon } from "@ahademy/ui"
import { useMachineResult } from "@typeonce/effect-machine-react"
import { AsyncResult } from "effect/reactivity"
import {
	ArrowRight,
	CalendarClock,
	FlaskConical,
	MessageSquareText,
	Sparkles
} from "lucide-react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import { StudentScheduleMachineAtom } from "../../shared/atom-runtime"
import { getTodayLocalIsoDate } from "../../shared/calendar-locale"
import { formatDifficultyOptionLabel } from "./LearnHeroAndSearch"

type StudyAdvice = PersonalizedHomeFeed["studyAdvice"]
type TrendingItem = PersonalizedHomeFeed["trendingItems"][number]
type FeaturedStory = PersonalizedHomeFeed["featuredStories"][number]
type UpcomingScheduleBlock = ReturnType<typeof selectUpcomingOccurrences>[number]

function getLocalCurrentMinute(): number {
	const now = new Date()
	return now.getHours() * 60 + now.getMinutes()
}

function resolveStudyAdviceContent(
	advice: StudyAdvice,
	t: I18nMessages,
	onOpenConcept: (conceptId: ConceptId) => void,
	onOpenFlashcards: (conceptId?: ConceptId) => void
): {
	readonly title: string
	readonly ctaLabel: string | undefined
	readonly onCtaClick: (() => void) | undefined
} {
	switch (advice.kind) {
		case "repair_mistake":
			return {
				title: t.homeFeed.adviceRepairTitleFormat(
					advice.pendingMistakeCount,
					advice.conceptTitle
				),
				ctaLabel: t.homeFeed.adviceRepairCta,
				onCtaClick: () => onOpenConcept(advice.conceptId)
			}
		case "due_flashcards":
			return {
				title: t.homeFeed.adviceFlashcardsTitleFormat(
					advice.dueCardCount,
					advice.conceptTitle
				),
				ctaLabel: t.homeFeed.adviceFlashcardsCta,
				onCtaClick: () => onOpenFlashcards(advice.conceptId)
			}
		case "next_focus_concept":
			return {
				title: t.homeFeed.adviceNextConceptTitleFormat(advice.conceptTitle),
				ctaLabel: t.homeFeed.adviceNextConceptCta,
				onCtaClick: () => onOpenConcept(advice.conceptId)
			}
		default: {
			const conceptId = advice.conceptId
			return {
				title:
					advice.conceptTitle !== undefined
						? t.homeFeed.adviceStarterTitleFormat(advice.conceptTitle)
						: t.learnHero.selectTopicPrompt,
				ctaLabel:
					conceptId !== undefined ? t.homeFeed.adviceStarterCta : undefined,
				onCtaClick:
					conceptId !== undefined ? () => onOpenConcept(conceptId) : undefined
			}
		}
	}
}

function HomeStudyAdviceCard({
	advice,
	onOpenConcept,
	onOpenFlashcards
}: {
	readonly advice: StudyAdvice
	readonly onOpenConcept: (conceptId: ConceptId) => void
	readonly onOpenFlashcards: (conceptId?: ConceptId) => void
}) {
	const { t } = useI18n()
	const { title, ctaLabel, onCtaClick } = resolveStudyAdviceContent(
		advice,
		t,
		onOpenConcept,
		onOpenFlashcards
	)

	return (
		<div
			data-slot="home-study-advice"
			className="space-y-3 rounded bg-paper-warm px-6 py-5"
		>
			<p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-ink">
				<Sparkles className="size-3.5" aria-hidden="true" />
				<span>{t.homeFeed.adviceEyebrow}</span>
			</p>

			<h2 className="font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
				{title}
			</h2>

			{advice.kind === "repair_mistake" ? (
				<div className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
					<StemMarkdownRenderer markdown={advice.reasonMarkdown} />
				</div>
			) : (
				<p className="text-sm leading-relaxed text-muted-foreground">
					{t.homeFeed.adviceStarterSubtitle}
				</p>
			)}

			{ctaLabel !== undefined && onCtaClick !== undefined ? (
				<div className="pt-1">
					<Button
						type="button"
						size="sm"
						variant="default"
						data-slot="home-advice-primary-btn"
						onClick={onCtaClick}
					>
						{ctaLabel}
					</Button>
				</div>
			) : null}
		</div>
	)
}

function HomeMomentumStrip({
	feed,
	upcomingBlock,
	onOpenSchedule,
	onOpenProgress
}: {
	readonly feed: PersonalizedHomeFeed
	readonly upcomingBlock: UpcomingScheduleBlock | undefined
	readonly onOpenSchedule: () => void
	readonly onOpenProgress: () => void
}) {
	const { t } = useI18n()
	const stats = [
		{ label: t.homeFeed.pulseMastered, value: feed.masteredCount },
		{ label: t.homeFeed.pulseMistakes, value: feed.pendingMistakesCount },
		{ label: t.homeFeed.pulseDueCards, value: feed.dueReviewCount },
		{ label: t.homeFeed.pulseExams, value: feed.completedExamCount }
	] as const

	return (
		<div
			data-slot="student-today-momentum-strip"
			className="space-y-4"
		>
			<div className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-border/70 pb-4 sm:grid-cols-4 lg:grid-cols-2">
				{stats.map((stat) => (
					<div key={stat.label}>
						<p className="text-xs font-medium text-muted-foreground">
							{stat.label}
						</p>
						<p className="mt-0.5 text-2xl font-semibold tabular-nums text-foreground">
							{stat.value}
						</p>
					</div>
				))}
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 text-xs">
				<div className="flex min-w-0 items-center gap-2 text-muted-foreground">
					<CalendarClock
						className="size-4 shrink-0 text-accent-ink"
						aria-hidden="true"
					/>
					{upcomingBlock !== undefined ? (
						<span className="truncate font-medium text-foreground">
							<span className="tabular-nums text-accent-ink">
								{formatScheduleMinute(upcomingBlock.startMinute)}–
								{formatScheduleMinute(upcomingBlock.endMinute)}
							</span>{" "}
							· {upcomingBlock.title}
						</span>
					) : (
						<span>{t.homeFeed.pulseScheduleEmpty}</span>
					)}
				</div>

				<div className="flex items-center gap-4">
					<button
						type="button"
						data-slot="momentum-open-schedule-btn"
						onClick={onOpenSchedule}
						className="font-semibold text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						{t.homeFeed.pulseOpenSchedule}
					</button>
					<button
						type="button"
						data-slot="momentum-open-progress-btn"
						onClick={onOpenProgress}
						className="font-semibold text-foreground hover:text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						{t.homeFeed.pulseViewProgress}
					</button>
				</div>
			</div>
		</div>
	)
}

function HomeActiveFilterChips({
	locale,
	criteria
}: {
	readonly locale: AhademyLocale
	readonly criteria: ConceptSearchCriteria
}) {
	const { t } = useI18n()

	return (
		<div className="flex flex-wrap items-center gap-2 text-xs">
			{criteria.gradeOrTrack !== "all" ? (
				<span
					data-slot="learn-active-filter-chip"
					className="rounded bg-muted/50 px-2.5 py-0.5 font-medium text-foreground"
				>
					{formatGradeOrTrackLabel(criteria.gradeOrTrack, locale)}
				</span>
			) : null}
			{criteria.subjects.map((subj) => (
				<span
					key={subj}
					data-slot="learn-active-filter-chip"
					className="inline-flex items-center gap-1.5 rounded bg-muted/50 px-2.5 py-0.5 font-medium text-foreground"
				>
					<SubjectIcon subject={subj} size="xs" />
					<span>{formatSubjectLabel(subj, locale)}</span>
				</span>
			))}
			{criteria.difficulty !== "all" ? (
				<span
					data-slot="learn-active-filter-chip"
					className="rounded bg-muted/50 px-2.5 py-0.5 font-medium text-foreground"
				>
					{formatDifficultyOptionLabel(criteria.difficulty, t.learnHero)}
				</span>
			) : null}
		</div>
	)
}

function HomeFocusTopicCard({
	locale,
	pack,
	onOpenConcept
}: {
	readonly locale: AhademyLocale
	readonly pack: ConceptPack
	readonly onOpenConcept: (conceptId: ConceptId) => void
}) {
	const { t } = useI18n()
	const exerciseCount = countConceptPackExercises(pack)

	return (
		<article
			data-slot="home-focus-topic-card"
			data-concept-id={pack.conceptId}
			className="group flex flex-col justify-between gap-4 rounded border border-border/80 bg-card p-5 transition-colors hover:border-accent-ink/70"
		>
			<div className="space-y-2.5">
				<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
					<span className="inline-flex items-center gap-1.5 font-semibold text-accent-ink">
						<SubjectIcon subject={pack.subject} size="sm" />
						<span>{formatSubjectLabel(pack.subject, locale)}</span>
					</span>
					<span className="text-muted-foreground">
						{formatGradeOrTrackLabel(pack.gradeOrTrack, locale)}
					</span>
				</div>

				<button
					type="button"
					data-slot="learn-topic-pill"
					onClick={() => onOpenConcept(pack.conceptId)}
					className="block text-left text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{pack.title}
				</button>

				<p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
					{pack.realWorldHook.phenomenonQuestion}
				</p>
			</div>

			<div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
				<div className="flex items-center gap-3 text-muted-foreground">
					<span className="tabular-nums">
						{t.homeFeed.focusExerciseCountFormat(exerciseCount)}
					</span>
					{pack.interactiveLab !== undefined ? (
						<span className="inline-flex items-center gap-1 font-medium text-accent-ink">
							<FlaskConical className="size-3.5" aria-hidden="true" />
							<span>{t.learnHero.interactiveLabBadge}</span>
						</span>
					) : null}
				</div>
				<button
					type="button"
					onClick={() => onOpenConcept(pack.conceptId)}
					className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<span>{t.homeFeed.focusOpenLesson}</span>
				</button>
			</div>
		</article>
	)
}

function HomeFocusTopicsSection({
	locale,
	profile,
	criteria,
	visibleFocusPacks,
	matchTier,
	hasExplicitSearch,
	hasActiveFilters,
	isUsingPreferences,
	isAdminActor,
	onResetSearch,
	onApplyProfilePreferences,
	onOpenConcept,
	onOpenSettingsPreferences,
	onOpenAdminLessonBuilder
}: {
	readonly locale: AhademyLocale
	readonly profile: UserAcademicProfile
	readonly criteria: ConceptSearchCriteria
	readonly visibleFocusPacks: ReadonlyArray<ConceptPack>
	readonly matchTier: ConceptSearchMatchTier
	readonly hasExplicitSearch: boolean
	readonly hasActiveFilters: boolean
	readonly isUsingPreferences: boolean
	readonly isAdminActor: boolean
	readonly onResetSearch: () => void
	readonly onApplyProfilePreferences: () => void
	readonly onOpenConcept: (conceptId: ConceptId) => void
	readonly onOpenSettingsPreferences: () => void
	readonly onOpenAdminLessonBuilder: () => void
}) {
	const { t } = useI18n()
	const hasSearchOrFilters = hasExplicitSearch || hasActiveFilters

	return (
		<section
			aria-label={t.homeFeed.focusHeading}
			data-slot="home-focus-topics-section"
			className="space-y-5"
		>
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div className="space-y-1">
					<h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
						{hasExplicitSearch
							? t.homeFeed.focusSearchResultsHeadingFormat(
									visibleFocusPacks.length
								)
							: t.homeFeed.focusHeading}
					</h2>
					<p className="text-sm text-muted-foreground">
						{t.homeFeed.focusSubtitle}
					</p>
				</div>

				<div className="flex flex-wrap items-end gap-4 border-b border-border/80">
					<div
						data-slot="learn-preference-scope-toggle"
						className="inline-flex items-center gap-4 text-xs"
					>
						<button
							type="button"
							data-slot="learn-scope-all-btn"
							aria-pressed={!isUsingPreferences}
							onClick={onResetSearch}
							className={`relative -mb-px border-b-2 px-1 py-2 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
								!isUsingPreferences
									? "border-accent-ink text-accent-ink"
									: "border-transparent text-muted-foreground hover:text-foreground"
							}`}
						>
							{t.learnHero.scopeAll}
						</button>
						<button
							type="button"
							data-slot="learn-scope-prefs-btn"
							aria-pressed={isUsingPreferences}
							onClick={onApplyProfilePreferences}
							className={`relative -mb-px border-b-2 px-1 py-2 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
								isUsingPreferences
									? "border-accent-ink text-accent-ink"
									: "border-transparent text-muted-foreground hover:text-foreground"
							}`}
						>
							{t.learnHero.scopePreferences} ·{" "}
							{formatGradeOrTrackLabel(profile.gradeOrTrack, locale)}
						</button>
					</div>

					<button
						type="button"
						data-slot="learn-open-preferences-btn"
						onClick={onOpenSettingsPreferences}
						className="pb-2 text-xs font-semibold text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						{t.homeFeed.focusEditPrefs}
					</button>

					{isAdminActor ? (
						<div className="pb-1.5">
							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="open-admin-lesson-builder-btn"
								onClick={onOpenAdminLessonBuilder}
							>
								{t.learnHero.adminTopicsButton}
							</Button>
						</div>
					) : null}
				</div>
			</div>

			{hasSearchOrFilters ? (
				<HomeActiveFilterChips locale={locale} criteria={criteria} />
			) : null}

			{hasSearchOrFilters && matchTier !== "exact" ? (
				<div
					role="status"
					data-slot="learn-fallback-tier-badge"
					className="border-l-4 border-accent-ink/70 bg-muted/35 px-4 py-2 text-xs text-foreground"
				>
					{matchTier === "stage_fallback"
						? t.learnHero.fallbackStageNotice
						: t.learnHero.fallbackCatalogNotice}
				</div>
			) : null}

			{visibleFocusPacks.length === 0 ? (
				<div
					data-slot="learn-search-empty-state"
					className="flex flex-wrap items-center justify-between gap-4 rounded bg-muted/35 p-6"
				>
					<div className="space-y-1">
						<p className="text-sm font-semibold text-foreground">
							{t.learnHero.emptySearchTitle}
						</p>
						<p className="text-xs text-muted-foreground">
							{t.learnHero.emptySearchDescription}
						</p>
					</div>
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="learn-reset-filters-btn"
						onClick={onResetSearch}
					>
						{t.learnHero.resetFiltersButton}
					</Button>
				</div>
			) : (
				<div
					data-slot="home-focus-topics-grid"
					className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
				>
					{visibleFocusPacks.map((pack) => (
						<HomeFocusTopicCard
							key={pack.conceptId}
							locale={locale}
							pack={pack}
							onOpenConcept={onOpenConcept}
						/>
					))}
				</div>
			)}
		</section>
	)
}

function HomeTrendingItemRow({
	locale,
	item,
	index,
	onOpenCommunity,
	onOpenConcept
}: {
	readonly locale: AhademyLocale
	readonly item: TrendingItem
	readonly index: number
	readonly onOpenCommunity: () => void
	readonly onOpenConcept: (conceptId: ConceptId) => void
}) {
	const { t } = useI18n()

	return (
		<li
			data-slot="home-trending-item"
			className="flex items-start gap-4 py-4 first:pt-2"
		>
			<span className="font-sans text-xl font-bold leading-none tabular-nums text-muted-foreground/70">
				{String(index + 1).padStart(2, "0")}
			</span>
			{item.kind === "community_thread" ? (
				<div className="min-w-0 flex-1 space-y-1">
					<div className="flex items-center gap-1.5 text-xs text-accent-ink">
						{item.subject !== undefined ? (
							<SubjectIcon subject={item.subject} size="sm" />
						) : (
							<MessageSquareText className="size-3.5" aria-hidden="true" />
						)}
						<span className="font-semibold">
							{item.subject !== undefined
								? formatSubjectLabel(item.subject, locale)
								: t.nav.community}
						</span>
					</div>
					<button
						type="button"
						onClick={onOpenCommunity}
						className="block text-left text-sm font-semibold text-foreground hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
					>
						{item.title}
					</button>
					<p className="text-xs tabular-nums text-muted-foreground">
						{t.homeFeed.trendingThreadMetaFormat(
							item.replyCount,
							item.helpfulVotes
						)}
					</p>
				</div>
			) : (
				<div className="min-w-0 flex-1 space-y-1">
					<div className="flex flex-wrap items-center gap-2 text-xs">
						<span className="inline-flex items-center gap-1.5 font-semibold text-accent-ink">
							<SubjectIcon subject={item.subject} size="sm" />
							<span>{formatSubjectLabel(item.subject, locale)}</span>
						</span>
						<span className="text-muted-foreground">·</span>
						<span className="text-muted-foreground">
							{formatGradeOrTrackLabel(item.gradeOrTrack, locale)}
						</span>
					</div>
					<button
						type="button"
						onClick={() => onOpenConcept(item.conceptId)}
						className="block text-left text-sm font-semibold text-foreground hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
					>
						{item.title}
					</button>
					<p className="text-xs tabular-nums text-muted-foreground">
						{t.homeFeed.focusExerciseCountFormat(item.exerciseCount)}
						{item.hasInteractiveLab
							? ` • ${t.learnHero.interactiveLabBadge}`
							: ""}
					</p>
				</div>
			)}
		</li>
	)
}

function HomeTrendingList({
	locale,
	trendingItems,
	onOpenCommunity,
	onOpenConcept
}: {
	readonly locale: AhademyLocale
	readonly trendingItems: ReadonlyArray<TrendingItem>
	readonly onOpenCommunity: () => void
	readonly onOpenConcept: (conceptId: ConceptId) => void
}) {
	const { t } = useI18n()

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-end justify-between gap-2">
				<div className="space-y-1">
					<h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
						{t.homeFeed.trendingHeading}
					</h2>
					<p className="text-sm text-muted-foreground">
						{t.homeFeed.trendingSubtitle}
					</p>
				</div>
				<button
					type="button"
					onClick={onOpenCommunity}
					className="text-xs font-semibold text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{t.homeFeed.trendingOpenCommunity}
				</button>
			</div>

			<ol
				data-slot="home-trending-list"
				className="divide-y divide-border/70"
			>
				{trendingItems.map((item, idx) => (
					<HomeTrendingItemRow
						key={`${item.kind}-${item.id}`}
						locale={locale}
						item={item}
						index={idx}
						onOpenCommunity={onOpenCommunity}
						onOpenConcept={onOpenConcept}
					/>
				))}
			</ol>
		</div>
	)
}

function HomeFeaturedStories({
	locale,
	featuredStories,
	onOpenApplications,
	onOpenApplicationArticle
}: {
	readonly locale: AhademyLocale
	readonly featuredStories: ReadonlyArray<FeaturedStory>
	readonly onOpenApplications: () => void
	readonly onOpenApplicationArticle: (conceptId: ConceptId) => void
}) {
	const { t } = useI18n()

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-end justify-between gap-2">
				<h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
					{t.homeFeed.storiesHeading}
				</h2>
				<button
					type="button"
					data-slot="home-stories-view-all-btn"
					onClick={onOpenApplications}
					className="text-xs font-semibold text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{t.homeFeed.storiesViewAll}
				</button>
			</div>

			<div
				data-slot="home-featured-stories"
				className="divide-y divide-border/70 rounded bg-paper-warm px-5 py-2"
			>
				{featuredStories.map((story) => (
					<article key={story.conceptId} className="space-y-1.5 py-4">
						<div className="flex items-center gap-1.5 text-xs">
							<SubjectIcon subject={story.subject} size="sm" />
							<span className="font-semibold text-accent-ink">
								{formatSubjectLabel(story.subject, locale)}
							</span>
						</div>
						<button
							type="button"
							onClick={() => onOpenApplicationArticle(story.conceptId)}
							className="group inline-flex items-baseline gap-1.5 text-left text-sm font-semibold text-foreground hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							<span>{story.title}</span>
							<ArrowRight
								className="size-3.5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5"
								aria-hidden="true"
							/>
						</button>
						<p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
							{story.realWorldHook.phenomenonQuestion}
						</p>
					</article>
				))}
			</div>
		</div>
	)
}

export interface HomePersonalizedFeedProps {
	readonly locale: AhademyLocale
	readonly feed: PersonalizedHomeFeed
	readonly profile: UserAcademicProfile
	readonly criteria: ConceptSearchCriteria
	readonly filteredPacks: ReadonlyArray<ConceptPack>
	readonly matchTier: ConceptSearchMatchTier
	readonly hasExplicitSearch: boolean
	readonly hasActiveFilters: boolean
	readonly isUsingPreferences: boolean
	readonly isAdminActor: boolean
	readonly onResetSearch: () => void
	readonly onApplyProfilePreferences: () => void
	readonly onOpenConcept: (conceptId: ConceptId) => void
	readonly onOpenApplicationArticle: (conceptId: ConceptId) => void
	readonly onOpenApplications: () => void
	readonly onOpenProgress: () => void
	readonly onOpenFlashcards: (conceptId?: ConceptId) => void
	readonly onOpenSchedule: () => void
	readonly onOpenCommunity: () => void
	readonly onOpenSettingsPreferences: () => void
	readonly onOpenAdminLessonBuilder: () => void
}

export function HomePersonalizedFeed({
	locale,
	feed,
	profile,
	criteria,
	filteredPacks,
	matchTier,
	hasExplicitSearch,
	hasActiveFilters,
	isUsingPreferences,
	isAdminActor,
	onResetSearch,
	onApplyProfilePreferences,
	onOpenConcept,
	onOpenApplicationArticle,
	onOpenApplications,
	onOpenProgress,
	onOpenFlashcards,
	onOpenSchedule,
	onOpenCommunity,
	onOpenSettingsPreferences,
	onOpenAdminLessonBuilder
}: HomePersonalizedFeedProps) {
	const { t } = useI18n()
	const scheduleResult = useMachineResult(StudentScheduleMachineAtom.result)
	const scheduleRoot = AsyncResult.isSuccess(scheduleResult)
		? scheduleResult.value.value
		: undefined

	const todayIso = getTodayLocalIsoDate()
	const currentMinute = getLocalCurrentMinute()
	const upcomingBlock =
		scheduleRoot !== undefined
			? selectUpcomingOccurrences(
					projectScheduleRange(
						scheduleRoot.entries,
						scheduleRoot.overrides,
						todayIso,
						1
					),
					todayIso,
					currentMinute,
					1
				)[0]
			: undefined

	const visibleFocusPacks =
		hasExplicitSearch || hasActiveFilters ? filteredPacks : feed.focusTopics

	return (
		<div
			data-slot="home-personalized-feed"
			className="space-y-12"
		>
			<section
				aria-label={t.homeFeed.adviceEyebrow}
				data-slot="home-advice-and-pulse"
				className="grid gap-8 border-b border-border/70 pb-10 lg:grid-cols-[1.35fr_1fr] lg:items-center"
			>
				<HomeStudyAdviceCard
					advice={feed.studyAdvice}
					onOpenConcept={onOpenConcept}
					onOpenFlashcards={onOpenFlashcards}
				/>

				<HomeMomentumStrip
					feed={feed}
					upcomingBlock={upcomingBlock}
					onOpenSchedule={onOpenSchedule}
					onOpenProgress={onOpenProgress}
				/>
			</section>

			<HomeFocusTopicsSection
				locale={locale}
				profile={profile}
				criteria={criteria}
				visibleFocusPacks={visibleFocusPacks}
				matchTier={matchTier}
				hasExplicitSearch={hasExplicitSearch}
				hasActiveFilters={hasActiveFilters}
				isUsingPreferences={isUsingPreferences}
				isAdminActor={isAdminActor}
				onResetSearch={onResetSearch}
				onApplyProfilePreferences={onApplyProfilePreferences}
				onOpenConcept={onOpenConcept}
				onOpenSettingsPreferences={onOpenSettingsPreferences}
				onOpenAdminLessonBuilder={onOpenAdminLessonBuilder}
			/>

			<section
				aria-label={t.homeFeed.trendingHeading}
				data-slot="home-trending-and-stories"
				className="grid gap-10 border-t border-border/70 pt-10 lg:grid-cols-[1.15fr_0.85fr]"
			>
				<HomeTrendingList
					locale={locale}
					trendingItems={feed.trendingItems}
					onOpenCommunity={onOpenCommunity}
					onOpenConcept={onOpenConcept}
				/>

				<HomeFeaturedStories
					locale={locale}
					featuredStories={feed.featuredStories}
					onOpenApplications={onOpenApplications}
					onOpenApplicationArticle={onOpenApplicationArticle}
				/>
			</section>
		</div>
	)
}
