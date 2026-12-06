import {
	computeExamLibraryProgress,
	type ExamAttemptStatusFilter,
	type ExamLibraryProgressSummary,
	type ExamLibrarySortOrder,
	filterAndSortPublishedExams,
	formatGradeOrTrackLabel,
	formatSubjectLabel,
	type MockExam,
	normalizeExamGradeKey,
	SELECTABLE_STEM_SUBJECTS,
	type StudentExamAttemptSummary,
	type Subject
} from "@ahademy/domain"
import {
	Badge,
	Button,
	ButtonGroup,
	Empty,
	Input,
	Select,
	SubjectIcon,
	UiProgress
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { ArrowRight, Check, RotateCcw, Search, X } from "lucide-react"
import { useMemo } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import {
	ExamScoreDeltaBadge,
	ExamScoreProgressBar,
	formatDecimalScore
} from "./exam-score-ui"

export interface ExamLibraryViewProps {
	readonly exams: ReadonlyArray<MockExam>
	readonly attemptSummaries: ReadonlyArray<StudentExamAttemptSummary>
	readonly isGuest: boolean
	readonly onSelectExam: (exam: MockExam) => void
	readonly onOpenAdmin?: (() => void) | undefined
}

const FILTER_ALL = "all" as const
type SubjectFilterValue = typeof FILTER_ALL | Subject

function isSelectableSubject(value: string): value is Subject {
	return SELECTABLE_STEM_SUBJECTS.some((subject) => subject === value)
}

function isExamLibrarySortOrder(value: string | null): value is ExamLibrarySortOrder {
	return (
		value === "default" ||
		value === "lowest_score" ||
		value === "highest_score" ||
		value === "title"
	)
}

function ExamFilterSelect({
	value,
	onValueChange,
	dataSlot,
	ariaLabel,
	triggerClassName,
	displayLabel,
	options
}: {
	readonly value: string
	readonly onValueChange: (nextValue: string | null) => void
	readonly dataSlot: string
	readonly ariaLabel: string
	readonly triggerClassName: string
	readonly displayLabel: string
	readonly options: ReadonlyArray<{ readonly value: string; readonly label: string }>
}) {
	return (
		<Select.Root value={value} onValueChange={onValueChange}>
			<Select.Trigger
				variant="outline"
				data-slot={dataSlot}
				aria-label={ariaLabel}
				className={triggerClassName}
			>
				<Select.Value>{displayLabel}</Select.Value>
				<Select.Icon />
			</Select.Trigger>
			<Select.Portal>
				<Select.Positioner>
					<Select.Popup className="elevate">
						<Select.List>
							{options.map((opt) => (
								<Select.Item key={opt.value} value={opt.value}>
									<Select.ItemText>{opt.label}</Select.ItemText>
									<Select.ItemIndicator>
										<Check aria-hidden="true" className="size-3.5" />
									</Select.ItemIndicator>
								</Select.Item>
							))}
						</Select.List>
					</Select.Popup>
				</Select.Positioner>
			</Select.Portal>
		</Select.Root>
	)
}

function ExamLibraryProgressRail({
	libraryProgress,
	examCopy
}: {
	readonly libraryProgress: ExamLibraryProgressSummary
	readonly examCopy: I18nMessages["exam"]
}) {
	return (
		<div
			data-slot="exam-library-progress-rail"
			className="grid divide-y divide-border/60 rounded border border-border/80 bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0"
		>
			<div className="space-y-2 px-4 py-3.5">
				<div className="flex items-baseline justify-between gap-2">
					<span className="text-xs font-medium text-muted-foreground">
						{examCopy.libraryProgressCompletedLabel}
					</span>
					<span className="text-sm font-semibold tabular-nums text-foreground">
						{examCopy.libraryProgressCompletedValueFormat(
							libraryProgress.attemptedExamsCount,
							libraryProgress.totalExams
						)}
					</span>
				</div>
				<UiProgress
					value={libraryProgress.completionPercent}
					max={100}
					aria-label={examCopy.libraryProgressCompletedLabel}
					trackClassName="h-1.5 border-0 bg-muted"
				/>
			</div>

			<div className="flex flex-col justify-between gap-1 px-4 py-3.5">
				<span className="text-xs font-medium text-muted-foreground">
					{examCopy.libraryProgressAvgLabel}
				</span>
				<span className="text-xl font-bold leading-none tabular-nums text-foreground">
					{libraryProgress.averageLastScoreOutOf10 !== null
						? `${formatDecimalScore(libraryProgress.averageLastScoreOutOf10)}/10`
						: examCopy.libraryProgressNoScore}
				</span>
			</div>

			<div className="flex flex-col justify-between gap-1 px-4 py-3.5">
				<span className="text-xs font-medium text-muted-foreground">
					{examCopy.libraryProgressAttemptsLabel}
				</span>
				<span className="text-xl font-bold leading-none tabular-nums text-foreground">
					{libraryProgress.totalAttemptsCount}
				</span>
			</div>
		</div>
	)
}

function ExamLibraryFilterBar({
	locale,
	examCopy,
	searchQuery,
	onSearchQueryChange,
	subjectFilter,
	onSubjectFilterChange,
	availableSubjects,
	gradeFilter,
	onGradeFilterChange,
	availableGrades,
	sortBy,
	onSortByChange,
	statusFilter,
	onStatusFilterChange,
	filteredCount,
	totalCount,
	hasActiveFilters,
	onResetFilters
}: {
	readonly locale: AhademyLocale
	readonly examCopy: I18nMessages["exam"]
	readonly searchQuery: string
	readonly onSearchQueryChange: (value: string) => void
	readonly subjectFilter: SubjectFilterValue
	readonly onSubjectFilterChange: (value: SubjectFilterValue) => void
	readonly availableSubjects: ReadonlyArray<Subject>
	readonly gradeFilter: string
	readonly onGradeFilterChange: (value: string) => void
	readonly availableGrades: ReadonlyArray<string>
	readonly sortBy: ExamLibrarySortOrder
	readonly onSortByChange: (value: ExamLibrarySortOrder) => void
	readonly statusFilter: ExamAttemptStatusFilter
	readonly onStatusFilterChange: (value: ExamAttemptStatusFilter) => void
	readonly filteredCount: number
	readonly totalCount: number
	readonly hasActiveFilters: boolean
	readonly onResetFilters: () => void
}) {
	const subjectOptions = [
		{ value: FILTER_ALL, label: examCopy.libraryFilterAllSubjects },
		...availableSubjects.map((subject) => ({
			value: subject,
			label: formatSubjectLabel(subject, locale)
		}))
	]
	const gradeOptions = [
		{ value: FILTER_ALL, label: examCopy.libraryFilterAllGrades },
		...availableGrades.map((gradeKey) => ({
			value: gradeKey,
			label: formatGradeOrTrackLabel(gradeKey, locale)
		}))
	]
	const sortOptions = [
		{ value: "default", label: examCopy.librarySortDefault },
		{ value: "lowest_score", label: examCopy.librarySortLowest },
		{ value: "highest_score", label: examCopy.librarySortHighest },
		{ value: "title", label: examCopy.librarySortTitle }
	]
	const statusOptions: ReadonlyArray<{
		readonly value: ExamAttemptStatusFilter
		readonly label: string
		readonly slot: string
	}> = [
		{ value: "all", label: examCopy.libraryStatusAll, slot: "exam-library-status-all" },
		{
			value: "not_attempted",
			label: examCopy.libraryStatusNotAttempted,
			slot: "exam-library-status-not-attempted"
		},
		{
			value: "attempted",
			label: examCopy.libraryStatusAttempted,
			slot: "exam-library-status-attempted"
		},
		{
			value: "needs_improvement",
			label: examCopy.libraryStatusNeedsImprovement,
			slot: "exam-library-status-needs-improvement"
		}
	]

	const subjectFilterLabel =
		subjectFilter === FILTER_ALL
			? examCopy.libraryFilterAllSubjects
			: formatSubjectLabel(subjectFilter, locale)
	const gradeFilterLabel =
		gradeFilter === FILTER_ALL
			? examCopy.libraryFilterAllGrades
			: formatGradeOrTrackLabel(gradeFilter, locale)
	const sortLabel =
		sortOptions.find((opt) => opt.value === sortBy)?.label ?? examCopy.librarySortDefault

	return (
		<div data-slot="exam-library-toolbar" className="space-y-3">
			<div className="flex flex-wrap items-center gap-2.5">
				<div className="relative min-w-[220px] flex-1">
					<Search
						className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
						aria-hidden="true"
					/>
					<Input
						variant="outline"
						data-slot="exam-library-search"
						aria-label={examCopy.librarySearchPlaceholder}
						placeholder={examCopy.librarySearchPlaceholder}
						value={searchQuery}
						onChange={(event) => onSearchQueryChange(event.currentTarget.value)}
						className="h-9 pr-8 pl-9 text-sm"
					/>
					{searchQuery.length > 0 ? (
						<button
							type="button"
							data-slot="exam-library-search-clear"
							aria-label={examCopy.librarySearchClear}
							onClick={() => onSearchQueryChange("")}
							className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							<X className="size-3.5" aria-hidden="true" />
						</button>
					) : null}
				</div>

				<ExamFilterSelect
					value={subjectFilter}
					onValueChange={(nextValue) => {
						if (nextValue === null || nextValue === FILTER_ALL) {
							onSubjectFilterChange(FILTER_ALL)
							return
						}
						if (isSelectableSubject(nextValue)) {
							onSubjectFilterChange(nextValue)
						}
					}}
					dataSlot="exam-library-subject-filter"
					ariaLabel={examCopy.libraryFilterSubjectAria}
					triggerClassName="h-9 min-w-[148px] text-sm"
					displayLabel={subjectFilterLabel}
					options={subjectOptions}
				/>

				{availableGrades.length > 1 ? (
					<ExamFilterSelect
						value={gradeFilter}
						onValueChange={(nextValue) => onGradeFilterChange(nextValue ?? FILTER_ALL)}
						dataSlot="exam-library-grade-filter"
						ariaLabel={examCopy.libraryFilterGradeAria}
						triggerClassName="h-9 min-w-[136px] text-sm"
						displayLabel={gradeFilterLabel}
						options={gradeOptions}
					/>
				) : null}

				<ExamFilterSelect
					value={sortBy}
					onValueChange={(nextValue) => {
						if (isExamLibrarySortOrder(nextValue)) {
							onSortByChange(nextValue)
						}
					}}
					dataSlot="exam-library-sort"
					ariaLabel={examCopy.librarySortAria}
					triggerClassName="h-9 min-w-[170px] text-sm"
					displayLabel={sortLabel}
					options={sortOptions}
				/>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-2.5">
				<ButtonGroup
					aria-label={examCopy.libraryStatusAria}
					data-control-id="exam-library-status-filter"
					className="max-w-full flex-wrap"
				>
					{statusOptions.map((option) => {
						const isActive = statusFilter === option.value
						return (
							<Button
								key={option.value}
								type="button"
								size="sm"
								variant={isActive ? "default" : "secondary"}
								aria-pressed={isActive}
								data-slot={option.slot}
								className={isActive ? "z-[5]" : undefined}
								onClick={() => onStatusFilterChange(option.value)}
							>
								{option.label}
							</Button>
						)
					})}
				</ButtonGroup>

				<div className="flex items-center gap-2.5 text-xs text-muted-foreground">
					<span className="tabular-nums">
						{examCopy.libraryCountSummaryFormat(filteredCount, totalCount)}
					</span>
					{hasActiveFilters ? (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							data-slot="exam-library-reset-filters"
							onClick={onResetFilters}
						>
							<RotateCcw className="size-3" aria-hidden="true" />
							<span>{examCopy.libraryResetFilters}</span>
						</Button>
					) : null}
				</div>
			</div>
		</div>
	)
}

function ExamLibraryRow({
	candidate,
	summary,
	locale,
	examCopy,
	onSelectExam
}: {
	readonly candidate: MockExam
	readonly summary: StudentExamAttemptSummary | undefined
	readonly locale: AhademyLocale
	readonly examCopy: I18nMessages["exam"]
	readonly onSelectExam: (exam: MockExam) => void
}) {
	const normalizedGrade = normalizeExamGradeKey(candidate.gradeOrTrack)
	const scoreDelta =
		summary?.previousScoreOutOf10 !== undefined
			? Number((summary.lastScoreOutOf10 - summary.previousScoreOutOf10).toFixed(2))
			: undefined

	return (
		<article
			data-slot="exam-library-row"
			data-exam-id={candidate.examId}
			className="flex flex-col gap-4 px-5 py-4 transition-colors duration-150 hover:bg-muted/20 md:flex-row md:items-center md:justify-between"
		>
			<div className="min-w-0 flex-1 space-y-1.5">
				<div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
					<span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
						<SubjectIcon subject={candidate.subject} size="xs" />
						<span>{formatSubjectLabel(candidate.subject, locale)}</span>
					</span>
					<span aria-hidden="true">·</span>
					<span>{formatGradeOrTrackLabel(normalizedGrade, locale)}</span>
					<span aria-hidden="true">·</span>
					<span className="tabular-nums">
						{Math.round(candidate.durationSeconds / 60)} {examCopy.minutesSuffix}
					</span>
					<span aria-hidden="true">·</span>
					<span className="tabular-nums">
						{candidate.questions.length} {examCopy.questionCountSuffix}
					</span>
					{candidate.hasOfficialAnswerKey === false ? (
						<Badge variant="outline">{examCopy.noOfficialAnswerKeyBadge}</Badge>
					) : null}
				</div>

				<h2 className="font-serif text-lg font-bold leading-snug text-foreground">
					{candidate.title}
				</h2>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-4 md:shrink-0 md:justify-end">
				<div
					data-slot="exam-library-row-progress"
					className="min-w-[180px] space-y-1.5 md:text-right"
				>
					{summary !== undefined ? (
						<>
							<div className="flex flex-wrap items-center gap-2 md:justify-end">
								<span className="text-xs text-muted-foreground">
									{examCopy.libraryRowLastScoreLabel}{" "}
									<strong className="text-sm font-bold tabular-nums text-foreground">
										{formatDecimalScore(summary.lastScoreOutOf10)}/10
									</strong>
								</span>
								{scoreDelta !== undefined ? (
									<ExamScoreDeltaBadge
										scoreDelta={scoreDelta}
										examCopy={examCopy}
										dataSlot="exam-library-delta-badge"
									/>
								) : null}
							</div>

							<p className="text-[11px] tabular-nums text-muted-foreground">
								{examCopy.libraryRowBestScoreFormat(
									formatDecimalScore(summary.bestScoreOutOf10)
								)}{" "}
								· {examCopy.libraryRowAttemptsFormat(summary.attemptCount)}
							</p>

							<ExamScoreProgressBar
								scoreOutOf10={summary.lastScoreOutOf10}
								ariaLabel={examCopy.libraryRowLastScoreLabel}
							/>
						</>
					) : (
						<span className="text-xs text-muted-foreground">
							{examCopy.libraryRowNotAttempted}
						</span>
					)}
				</div>

				<Button
					type="button"
					size="sm"
					variant={summary !== undefined ? "secondary" : "default"}
					data-slot="load-starter-exam-btn"
					data-exam-id={candidate.examId}
					className="shrink-0 gap-1.5"
					onClick={() => onSelectExam(candidate)}
				>
					<span>
						{summary !== undefined
							? examCopy.libraryRowRetakeCta
							: examCopy.libraryRowTakeCta}
					</span>
					<ArrowRight className="size-3.5" aria-hidden="true" />
				</Button>
			</div>
		</article>
	)
}

export function ExamLibraryView({
	exams,
	attemptSummaries,
	isGuest,
	onSelectExam,
	onOpenAdmin
}: ExamLibraryViewProps) {
	const { locale, t } = useI18n()

	const searchQueryAtom = useMemo(() => Atom.make<string>(""), [])
	const subjectFilterAtom = useMemo(() => Atom.make<SubjectFilterValue>(FILTER_ALL), [])
	const gradeFilterAtom = useMemo(() => Atom.make<string>(FILTER_ALL), [])
	const statusFilterAtom = useMemo(() => Atom.make<ExamAttemptStatusFilter>("all"), [])
	const sortByAtom = useMemo(() => Atom.make<ExamLibrarySortOrder>("default"), [])

	const [searchQuery, setSearchQuery] = useAtom(searchQueryAtom)
	const [subjectFilter, setSubjectFilter] = useAtom(subjectFilterAtom)
	const [gradeFilter, setGradeFilter] = useAtom(gradeFilterAtom)
	const [statusFilter, setStatusFilter] = useAtom(statusFilterAtom)
	const [sortBy, setSortBy] = useAtom(sortByAtom)

	const summariesByExamId = useMemo(
		() => new Map(attemptSummaries.map((item) => [item.examId, item])),
		[attemptSummaries]
	)

	const availableGrades = useMemo(() => {
		const seen = new Set<string>()
		for (const exam of exams) {
			seen.add(normalizeExamGradeKey(exam.gradeOrTrack))
		}
		return Array.from(seen).sort((a, b) => a.localeCompare(b))
	}, [exams])

	const availableSubjects = useMemo(() => {
		const present = new Set<Subject>(exams.map((exam) => exam.subject))
		return SELECTABLE_STEM_SUBJECTS.filter((subject) => present.has(subject))
	}, [exams])

	const libraryProgress = useMemo(
		() => computeExamLibraryProgress(exams, attemptSummaries),
		[exams, attemptSummaries]
	)

	const filteredExams = useMemo(
		() =>
			filterAndSortPublishedExams(exams, summariesByExamId, {
				query: searchQuery,
				subject: subjectFilter,
				gradeOrTrack: gradeFilter,
				attemptStatus: statusFilter,
				sortBy
			}),
		[exams, gradeFilter, searchQuery, sortBy, statusFilter, subjectFilter, summariesByExamId]
	)

	const hasActiveFilters =
		searchQuery.trim().length > 0 ||
		subjectFilter !== FILTER_ALL ||
		gradeFilter !== FILTER_ALL ||
		statusFilter !== "all" ||
		sortBy !== "default"

	const handleResetFilters = () => {
		setSearchQuery("")
		setSubjectFilter(FILTER_ALL)
		setGradeFilter(FILTER_ALL)
		setStatusFilter("all")
		setSortBy("default")
	}

	return (
		<div data-slot="public-exam-empty" data-slot-view="exam-library" className="space-y-6">
			<header className="flex flex-wrap items-start justify-between gap-4">
				<div className="space-y-1.5">
					<h1 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
						{t.exam.libraryHeading}
					</h1>
					<p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
						{isGuest ? t.exam.libraryGuestSubheading : t.exam.librarySubheading}
					</p>
				</div>
				{onOpenAdmin !== undefined ? (
					<Button
						type="button"
						size="xs"
						variant="outline"
						data-slot="exam-library-admin-btn"
						onClick={onOpenAdmin}
					>
						{t.admin.examsTitle}
					</Button>
				) : null}
			</header>

			<ExamLibraryProgressRail libraryProgress={libraryProgress} examCopy={t.exam} />

			<ExamLibraryFilterBar
				locale={locale}
				examCopy={t.exam}
				searchQuery={searchQuery}
				onSearchQueryChange={setSearchQuery}
				subjectFilter={subjectFilter}
				onSubjectFilterChange={setSubjectFilter}
				availableSubjects={availableSubjects}
				gradeFilter={gradeFilter}
				onGradeFilterChange={setGradeFilter}
				availableGrades={availableGrades}
				sortBy={sortBy}
				onSortByChange={setSortBy}
				statusFilter={statusFilter}
				onStatusFilterChange={setStatusFilter}
				filteredCount={filteredExams.length}
				totalCount={exams.length}
				hasActiveFilters={hasActiveFilters}
				onResetFilters={handleResetFilters}
			/>

			{filteredExams.length === 0 ? (
				<Empty
					variant="plain"
					data-slot="exam-library-no-matches"
					title={t.exam.libraryNoMatchesTitle}
					description={t.exam.libraryNoMatchesDescription}
					actions={
						<Button type="button" size="sm" variant="outline" onClick={handleResetFilters}>
							{t.exam.libraryResetFilters}
						</Button>
					}
				/>
			) : (
				<div
					data-slot="starter-exam-picker"
					className="divide-y divide-border/70 rounded border border-border/80 bg-card"
				>
					{filteredExams.map((candidate) => (
						<ExamLibraryRow
							key={candidate.examId}
							candidate={candidate}
							summary={summariesByExamId.get(candidate.examId)}
							locale={locale}
							examCopy={t.exam}
							onSelectExam={onSelectExam}
						/>
					))}
				</div>
			)}
		</div>
	)
}
