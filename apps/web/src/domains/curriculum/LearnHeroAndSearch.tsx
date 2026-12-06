import {
	ALL_STUDENT_GRADE_TRACKS,
	type ConceptPack,
	type ConceptSearchCriteria,
	type ConceptSearchDifficultyFilter,
	type CustomExamCountdown,
	DEFAULT_CONCEPT_SEARCH_CRITERIA,
	deriveConceptSearchCriteriaFromProfile,
	type EducationStage,
	filterAndRankConceptPacks,
	formatGradeOrTrackLabel,
	formatStageLabel,
	formatSubjectLabel,
	isGuestAcademicProfile,
	resolveEducationStageForGradeTrack,
	SELECTABLE_STEM_SUBJECTS,
	type StudentExamCountdown,
	type StudentGradeTrack,
	type Subject,
	type UserAcademicProfile
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Checkbox,
	Dialog,
	Input,
	InputGroup,
	Select,
	SubjectIcon,
	Switch
} from "@ahademy/ui"
import { useForm } from "@tanstack/react-form"
import {
	Check,
	FlaskConical,
	RotateCcw,
	Search,
	SlidersHorizontal,
	UserCheck,
	X
} from "lucide-react"
import { useState } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import { SelectOptionsPortal } from "../../shared/SelectOptionsPortal"
import { HomeExamCountdown } from "./HomeExamCountdown"

const LEARN_FILTER_STAGES: ReadonlyArray<EducationStage> = ["primary", "middle", "high_school"]

const LEARN_DIFFICULTY_FILTERS: ReadonlyArray<ConceptSearchDifficultyFilter> = [
	"all",
	"basic",
	"intermediate",
	"advanced"
]

interface AvailableTopicOption {
	readonly topicSlug: string
	readonly title: string
	readonly subject: Subject
	readonly stage: EducationStage
}

function parseStageFilter(value: string): "all" | EducationStage | undefined {
	if (value === "all") {
		return "all"
	}
	return LEARN_FILTER_STAGES.find((item) => item === value)
}

function parseGradeFilter(value: string): "all" | StudentGradeTrack | undefined {
	if (value === "all") {
		return "all"
	}
	return ALL_STUDENT_GRADE_TRACKS.find((item) => item === value)
}

function parseDifficultyFilter(value: string): ConceptSearchDifficultyFilter | undefined {
	return LEARN_DIFFICULTY_FILTERS.find((item) => item === value)
}

export function formatDifficultyOptionLabel(
	difficulty: ConceptSearchDifficultyFilter,
	learnHero: I18nMessages["learnHero"]
): string {
	switch (difficulty) {
		case "all":
			return learnHero.difficultyAll
		case "basic":
			return learnHero.difficultyBasic
		case "intermediate":
			return learnHero.difficultyIntermediate
		case "advanced":
			return learnHero.difficultyAdvanced
	}
}

function extractAvailableTopics(
	allPacks: ReadonlyArray<ConceptPack>
): ReadonlyArray<AvailableTopicOption> {
	return Array.from(
		new Map(
			allPacks.map((pack) => [
				pack.topicSlug,
				{
					topicSlug: pack.topicSlug,
					title: pack.title,
					subject: pack.subject,
					stage: pack.stage
				}
			])
		).values()
	)
}

function toggleArraySelection<T>(current: ReadonlyArray<T>, item: T): Array<T> {
	return current.includes(item)
		? current.filter((existing) => existing !== item)
		: [...current, item]
}

function useAdvancedSearchForm(input: {
	readonly criteria: ConceptSearchCriteria
	readonly profile: UserAcademicProfile
	readonly onUpdateCriteria: (
		nextCriteria: ConceptSearchCriteria,
		fromPreferences?: boolean
	) => void
	readonly onSaveDefaultPreferences: LearnHeroAndSearchProps["onSaveDefaultPreferences"]
	readonly onClose: () => void
}) {
	const initialSubjects: Array<Subject> = [...input.criteria.subjects]
	const initialFocusedTopics: Array<string> = [...input.criteria.focusedTopicSlugs]

	return useForm({
		defaultValues: {
			query: input.criteria.query,
			stage: input.criteria.stage,
			gradeOrTrack: input.criteria.gradeOrTrack,
			subjects: initialSubjects,
			focusedTopicSlugs: initialFocusedTopics,
			difficulty: input.criteria.difficulty,
			hasInteractiveLabOnly: input.criteria.hasInteractiveLabOnly,
			saveAsDefaultPreferences: false
		},
		onSubmit: ({ value }) => {
			const nextCriteria: ConceptSearchCriteria = {
				query: value.query.trim(),
				stage: value.stage,
				gradeOrTrack: value.gradeOrTrack,
				subjects: value.subjects,
				focusedTopicSlugs: value.focusedTopicSlugs,
				difficulty: value.difficulty,
				hasInteractiveLabOnly: value.hasInteractiveLabOnly
			}

			if (value.saveAsDefaultPreferences) {
				const chosenGrade: StudentGradeTrack =
					value.gradeOrTrack !== "all" ? value.gradeOrTrack : input.profile.gradeOrTrack
				const chosenSubjects: ReadonlyArray<Subject> =
					value.subjects.length > 0 ? value.subjects : input.profile.focusSubjects
				input.onSaveDefaultPreferences({
					gradeOrTrack: chosenGrade,
					focusSubjects: chosenSubjects,
					focusedTopicSlugs: value.focusedTopicSlugs,
					preferredDifficulty: value.difficulty,
					preferProfileFilterOnHome: true
				})
				input.onUpdateCriteria(nextCriteria, true)
			} else {
				input.onUpdateCriteria(nextCriteria, false)
			}
			input.onClose()
		}
	})
}

type AdvancedSearchForm = ReturnType<typeof useAdvancedSearchForm>

function syncAdvancedFormWithCriteria(
	advancedForm: AdvancedSearchForm,
	next: ConceptSearchCriteria
): void {
	advancedForm.setFieldValue("query", next.query)
	advancedForm.setFieldValue("stage", next.stage)
	advancedForm.setFieldValue("gradeOrTrack", next.gradeOrTrack)
	advancedForm.setFieldValue("subjects", [...next.subjects])
	advancedForm.setFieldValue("focusedTopicSlugs", [...next.focusedTopicSlugs])
	advancedForm.setFieldValue("difficulty", next.difficulty)
	advancedForm.setFieldValue("hasInteractiveLabOnly", next.hasInteractiveLabOnly)
	advancedForm.setFieldValue("saveAsDefaultPreferences", false)
}

function LearnHeroIllustration({ alt }: { readonly alt: string }) {
	return (
		<div
			aria-hidden="true"
			data-slot="learn-hero-illustration-panel"
			className="pointer-events-none absolute inset-0 select-none"
		>
			<img
				src="/illustrations/home-stem-hero.webp"
				alt={alt}
				width={1600}
				height={896}
				decoding="async"
				data-slot="learn-hero-illustration-img"
				className="h-full w-full object-cover object-right opacity-95 transition-opacity duration-300 dark:opacity-0"
			/>
			<img
				src="/illustrations/home-stem-hero-dark.webp"
				alt=""
				width={1600}
				height={896}
				decoding="async"
				data-slot="learn-hero-illustration-dark-img"
				className="absolute inset-0 h-full w-full object-cover object-right opacity-0 transition-opacity duration-300 dark:opacity-95"
			/>
			<div className="absolute inset-0 bg-gradient-to-r from-paper-warm/95 via-paper-warm/88 to-paper-warm/65 sm:from-paper-warm sm:via-paper-warm/92 sm:via-52% sm:to-paper-warm/15 dark:from-background/95 dark:via-background/85 dark:to-background/35 sm:dark:from-background sm:dark:via-background/85 sm:dark:via-48% sm:dark:to-transparent" />
		</div>
	)
}

function LearnHeroSearchInputGroup({
	criteria,
	activeFilterCount,
	isUsingPreferences,
	onUpdateCriteria,
	onOpenAdvancedDialog
}: {
	readonly criteria: ConceptSearchCriteria
	readonly activeFilterCount: number
	readonly isUsingPreferences: boolean
	readonly onUpdateCriteria: (
		nextCriteria: ConceptSearchCriteria,
		fromPreferences?: boolean
	) => void
	readonly onOpenAdvancedDialog: () => void
}) {
	const { t } = useI18n()

	return (
		<InputGroup className="w-full min-w-0 flex-1 bg-card/95">
			<InputGroup.Input
				type="search"
				data-slot="learn-hero-search-input"
				aria-label={t.learnHero.queryLabel}
				value={criteria.query}
				onChange={(e) => {
					onUpdateCriteria(
						{
							...criteria,
							query: e.currentTarget.value
						},
						false
					)
				}}
				placeholder={t.learnHero.searchPlaceholder}
			/>
			{criteria.query.length > 0 ? (
				<InputGroup.Button
					data-slot="learn-hero-search-clear-btn"
					onClick={() => {
						onUpdateCriteria(
							{
								...criteria,
								query: ""
							},
							isUsingPreferences
						)
					}}
					className="border-l border-border text-[11px] font-semibold text-muted-foreground hover:text-foreground"
				>
					{t.learnHero.searchClear}
				</InputGroup.Button>
			) : null}
			<Dialog.Trigger
				render={
					<InputGroup.Button
						data-slot="learn-advanced-search-trigger"
						onClick={onOpenAdvancedDialog}
						className={activeFilterCount > 0 ? "bg-primary/15 text-foreground" : undefined}
					/>
				}
			>
				<span>{t.learnHero.advancedButton}</span>
				{activeFilterCount > 0 ? (
					<Badge variant="secondary" data-slot="learn-advanced-filter-count" className="ml-1">
						{activeFilterCount}
					</Badge>
				) : null}
			</Dialog.Trigger>
		</InputGroup>
	)
}

function LearnAdvancedStageGradeFields({
	locale,
	advancedForm
}: {
	readonly locale: AhademyLocale
	readonly advancedForm: AdvancedSearchForm
}) {
	const { t } = useI18n()

	return (
		<div className="grid gap-3.5 sm:grid-cols-2">
			<advancedForm.Field name="stage">
				{(field) => (
					<div className="space-y-1.5">
						<label
							htmlFor="advanced-search-stage-select"
							className="text-xs font-semibold text-foreground"
						>
							{t.learnHero.stageLabel}
						</label>
						<Select.Root
							value={field.state.value}
							onValueChange={(nextStage) => {
								const parsed = nextStage !== null ? parseStageFilter(nextStage) : undefined
								if (parsed === undefined) {
									return
								}
								field.handleChange(parsed)
								const currentGrade = advancedForm.getFieldValue("gradeOrTrack")
								if (
									parsed !== "all" &&
									currentGrade !== "all" &&
									resolveEducationStageForGradeTrack(currentGrade) !== parsed
								) {
									advancedForm.setFieldValue("gradeOrTrack", "all")
								}
							}}
						>
							<Select.Trigger
								id="advanced-search-stage-select"
								data-slot="advanced-search-stage-select"
								aria-label={t.learnHero.stageLabel}
								className="w-full"
							>
								<Select.Value>
									{field.state.value === "all"
										? t.learnHero.allStagesOption
										: formatStageLabel(field.state.value, locale)}
								</Select.Value>
								<Select.Icon />
							</Select.Trigger>
							<SelectOptionsPortal
								options={[
									{
										value: "all",
										label: t.learnHero.allStagesOption
									},
									...LEARN_FILTER_STAGES.map((stage) => ({
										value: stage,
										label: formatStageLabel(stage, locale)
									}))
								]}
							/>
						</Select.Root>
					</div>
				)}
			</advancedForm.Field>

			<advancedForm.Field name="gradeOrTrack">
				{(field) => (
					<div className="space-y-1.5">
						<label
							htmlFor="advanced-search-grade-select"
							className="text-xs font-semibold text-foreground"
						>
							{t.learnHero.gradeLabel}
						</label>
						<Select.Root
							value={field.state.value}
							onValueChange={(nextGrade) => {
								const parsed = nextGrade !== null ? parseGradeFilter(nextGrade) : undefined
								if (parsed === undefined) {
									return
								}
								field.handleChange(parsed)
								if (parsed === "all") {
									return
								}
								const inferredStage = resolveEducationStageForGradeTrack(parsed)
								if (
									inferredStage === "primary" ||
									inferredStage === "middle" ||
									inferredStage === "high_school"
								) {
									advancedForm.setFieldValue("stage", inferredStage)
								}
							}}
						>
							<Select.Trigger
								id="advanced-search-grade-select"
								data-slot="advanced-search-grade-select"
								aria-label={t.learnHero.gradeLabel}
								className="w-full"
							>
								<Select.Value>
									{field.state.value === "all"
										? t.learnHero.allGradesOption
										: formatGradeOrTrackLabel(field.state.value, locale)}
								</Select.Value>
								<Select.Icon />
							</Select.Trigger>
							<SelectOptionsPortal
								options={[
									{
										value: "all",
										label: t.learnHero.allGradesOption
									},
									...ALL_STUDENT_GRADE_TRACKS.map((grade) => ({
										value: grade,
										label: formatGradeOrTrackLabel(grade, locale)
									}))
								]}
							/>
						</Select.Root>
					</div>
				)}
			</advancedForm.Field>
		</div>
	)
}

function LearnAdvancedSubjectTopicFields({
	locale,
	availableTopics,
	advancedForm
}: {
	readonly locale: AhademyLocale
	readonly availableTopics: ReadonlyArray<AvailableTopicOption>
	readonly advancedForm: AdvancedSearchForm
}) {
	const { t } = useI18n()

	return (
		<>
			<advancedForm.Field name="subjects">
				{(field) => (
					<div className="space-y-1.5">
						<div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
							<span className="shrink-0 text-xs font-semibold text-foreground">
								{t.learnHero.subjectsLabel}
							</span>
							{field.state.value.length > 0 ? (
								<div className="flex shrink-0 items-center gap-2 text-xs whitespace-nowrap">
									<span className="font-medium text-accent-ink tabular-nums">
										{t.learnHero.selectedSubjectsCountFormat(field.state.value.length)}
									</span>
									<span aria-hidden="true" className="text-border">
										·
									</span>
									<button
										type="button"
										onClick={() => field.handleChange([])}
										className="font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
									>
										{t.learnHero.clearSelectionButton}
									</button>
								</div>
							) : null}
						</div>
						<div className="flex flex-wrap gap-1.5">
							{SELECTABLE_STEM_SUBJECTS.map((subj) => {
								const isSelected = field.state.value.includes(subj)
								return (
									<button
										key={subj}
										type="button"
										aria-pressed={isSelected}
										data-slot="advanced-search-subject-pill"
										onClick={() =>
											field.handleChange(toggleArraySelection(field.state.value, subj))
										}
										className={
											isSelected
												? "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded border border-primary-border bg-primary/10 px-2.5 py-1 text-xs font-semibold text-foreground transition-[color,background-color,border-color] duration-150 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 dark:bg-primary/20 dark:hover:bg-primary/25"
												: "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded border border-border/80 bg-background px-2.5 py-1 text-xs font-medium text-foreground/85 transition-[color,background-color,border-color] duration-150 hover:border-border hover:bg-muted/55 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
										}
									>
										<SubjectIcon subject={subj} size="xs" />
										<span>{formatSubjectLabel(subj, locale)}</span>
										{isSelected ? (
											<Check className="size-3 shrink-0 text-accent-ink" aria-hidden="true" />
										) : null}
									</button>
								)
							})}
						</div>
					</div>
				)}
			</advancedForm.Field>

			<advancedForm.Field name="focusedTopicSlugs">
				{(field) => (
					<div className="space-y-1.5">
						<div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
							<span className="shrink-0 text-xs font-semibold text-foreground">
								{t.learnHero.topicsLabel}
							</span>
							{field.state.value.length > 0 ? (
								<div className="flex shrink-0 items-center gap-2 text-xs whitespace-nowrap">
									<span className="font-medium text-accent-ink tabular-nums">
										{t.learnHero.topicCountBadgeFormat(field.state.value.length)}
									</span>
									<span aria-hidden="true" className="text-border">
										·
									</span>
									<button
										type="button"
										onClick={() => field.handleChange([])}
										className="font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
									>
										{t.learnHero.clearSelectionButton}
									</button>
								</div>
							) : (
								<span className="shrink-0 text-[11px] font-medium text-muted-foreground tabular-nums">
									{t.learnHero.topicCountBadgeFormat(availableTopics.length)}
								</span>
							)}
						</div>
						<div className="h-[9.5rem] w-full min-w-0 overflow-x-hidden overflow-y-auto rounded border border-border/80 bg-muted/20">
							<advancedForm.Subscribe selector={(state) => state.values.subjects}>
								{(selectedSubjects) => {
									const orderedTopics =
										selectedSubjects.length === 0
											? availableTopics
											: [...availableTopics].sort((a, b) => {
													const aMatch = selectedSubjects.includes(a.subject) ? 0 : 1
													const bMatch = selectedSubjects.includes(b.subject) ? 0 : 1
													return aMatch - bMatch
												})

									return (
										<div className="space-y-1 p-1.5">
											{orderedTopics.map((topic) => {
												const isSelected = field.state.value.includes(topic.topicSlug)
												return (
													<button
														key={topic.topicSlug}
														type="button"
														aria-pressed={isSelected}
														data-slot="advanced-search-topic-pill"
														onClick={() =>
															field.handleChange(
																toggleArraySelection(field.state.value, topic.topicSlug)
															)
														}
														className={
															isSelected
																? "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded border border-primary-border/45 bg-primary/[0.08] px-2.5 py-2 text-left transition-[color,background-color,border-color] duration-150 hover:bg-primary/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-primary/15"
																: "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded border border-transparent px-2.5 py-2 text-left transition-[color,background-color,border-color] duration-150 hover:bg-muted/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
														}
													>
														<span className="flex min-w-0 items-center gap-2">
															<SubjectIcon subject={topic.subject} size="xs" />
															<span
																className={
																	isSelected
																		? "truncate text-xs font-semibold leading-snug text-foreground"
																		: "truncate text-xs font-medium leading-snug text-foreground/85"
																}
															>
																{topic.title}
															</span>
														</span>
														<span className="flex shrink-0 items-center gap-2">
															<span className="hidden text-[11px] font-medium text-muted-foreground sm:inline">
																{formatSubjectLabel(topic.subject, locale)}
															</span>
															<span
																aria-hidden="true"
																className={
																	isSelected
																		? "flex size-4 items-center justify-center rounded-sm border border-primary-border bg-primary text-primary-foreground"
																		: "flex size-4 items-center justify-center rounded-sm border border-border/90 bg-background"
																}
															>
																{isSelected ? <Check className="size-3 stroke-[2.5]" /> : null}
															</span>
														</span>
													</button>
												)
											})}
										</div>
									)
								}}
							</advancedForm.Subscribe>
						</div>
					</div>
				)}
			</advancedForm.Field>
		</>
	)
}

function LearnAdvancedSearchDialogContent({
	locale,
	profile,
	allPacks,
	availableTopics,
	advancedForm
}: {
	readonly locale: AhademyLocale
	readonly profile: UserAcademicProfile
	readonly allPacks: ReadonlyArray<ConceptPack>
	readonly availableTopics: ReadonlyArray<AvailableTopicOption>
	readonly advancedForm: AdvancedSearchForm
}) {
	const { t } = useI18n()

	return (
		<Dialog.Content
			data-slot="learn-advanced-search-dialog"
			className="flex max-h-[90dvh] max-w-2xl flex-col overflow-hidden p-0"
		>
			<Dialog.Header className="shrink-0 border-b border-border/70 bg-paper-warm/75 px-6 py-3.5 pr-14 dark:bg-muted/20">
				<div className="flex items-start gap-3">
					<span
						aria-hidden="true"
						className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded border border-border/80 bg-background text-accent-ink"
					>
						<SlidersHorizontal className="size-4" />
					</span>
					<div className="min-w-0 space-y-1">
						<Dialog.Title className="text-lg leading-snug sm:text-xl">
							{t.learnHero.dialogTitle}
						</Dialog.Title>
						<Dialog.Description className="text-xs leading-relaxed sm:text-[13px]">
							{t.learnHero.dialogDescription}
						</Dialog.Description>
					</div>
				</div>
			</Dialog.Header>

			<form
				data-slot="learn-advanced-tanstack-form"
				noValidate
				onSubmit={(e) => {
					e.preventDefault()
					e.stopPropagation()
					void advancedForm.handleSubmit()
				}}
				className="flex min-h-0 flex-1 flex-col"
			>
				<div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
					<advancedForm.Field name="query">
						{(field) => (
							<div className="space-y-1.5">
								<label
									htmlFor="advanced-search-query"
									className="text-xs font-semibold text-foreground"
								>
									{t.learnHero.queryLabel}
								</label>
								<div className="relative flex items-center">
									<Search
										className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
										aria-hidden="true"
									/>
									<Input
										id="advanced-search-query"
										name={field.name}
										data-slot="advanced-search-query-input"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.currentTarget.value)}
										placeholder={t.learnHero.searchPlaceholder}
										className={field.state.value.length > 0 ? "pl-9 pr-9" : "pl-9"}
									/>
									{field.state.value.length > 0 ? (
										<button
											type="button"
											aria-label={t.learnHero.searchClear}
											onClick={() => field.handleChange("")}
											className="absolute right-2 inline-flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
										>
											<X className="size-3.5" aria-hidden="true" />
										</button>
									) : null}
								</div>
							</div>
						)}
					</advancedForm.Field>

					<LearnAdvancedStageGradeFields locale={locale} advancedForm={advancedForm} />

					<LearnAdvancedSubjectTopicFields
						locale={locale}
						availableTopics={availableTopics}
						advancedForm={advancedForm}
					/>

					<div className="grid gap-3.5 border-t border-border/60 pt-3.5 sm:grid-cols-2 sm:items-end">
						<advancedForm.Field name="difficulty">
							{(field) => (
								<div className="space-y-1.5">
									<label
										htmlFor="advanced-search-difficulty-select"
										className="text-xs font-semibold text-foreground"
									>
										{t.learnHero.difficultyLabel}
									</label>
									<Select.Root
										value={field.state.value}
										onValueChange={(nextDiff) => {
											const parsed = nextDiff !== null ? parseDifficultyFilter(nextDiff) : undefined
											if (parsed !== undefined) {
												field.handleChange(parsed)
											}
										}}
									>
										<Select.Trigger
											id="advanced-search-difficulty-select"
											data-slot="advanced-search-difficulty-select"
											aria-label={t.learnHero.difficultyLabel}
											className="w-full"
										>
											<Select.Value>
												{formatDifficultyOptionLabel(field.state.value, t.learnHero)}
											</Select.Value>
											<Select.Icon />
										</Select.Trigger>
										<SelectOptionsPortal
											options={LEARN_DIFFICULTY_FILTERS.map((difficulty) => ({
												value: difficulty,
												label: formatDifficultyOptionLabel(difficulty, t.learnHero)
											}))}
										/>
									</Select.Root>
								</div>
							)}
						</advancedForm.Field>

						<advancedForm.Field name="hasInteractiveLabOnly">
							{(field) => (
								<label className="flex min-h-9 cursor-pointer items-center justify-between gap-3 rounded border border-border/80 bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border hover:bg-muted/35 has-[[data-checked]]:border-primary-border/50 has-[[data-checked]]:bg-primary/[0.06]">
									<span className="flex min-w-0 items-center gap-2">
										<FlaskConical
											className="size-3.5 shrink-0 text-accent-ink"
											aria-hidden="true"
										/>
										<span className="leading-snug">{t.learnHero.labOnlyLabel}</span>
									</span>
									<Switch
										data-slot="advanced-search-lab-switch"
										checked={field.state.value}
										onCheckedChange={(checked) => field.handleChange(Boolean(checked))}
									/>
								</label>
							)}
						</advancedForm.Field>
					</div>

					<advancedForm.Field name="saveAsDefaultPreferences">
						{(field) => (
							<label className="flex cursor-pointer items-start gap-2.5 rounded border border-primary-border/25 bg-primary/[0.05] px-3.5 py-2.5 text-xs leading-relaxed text-foreground/90 transition-colors hover:border-primary-border/45 hover:bg-primary/[0.08]">
								<Checkbox
									data-slot="advanced-search-save-prefs-checkbox"
									className="mt-0.5 shrink-0"
									checked={field.state.value}
									onCheckedChange={(checked) => field.handleChange(Boolean(checked))}
								/>
								<span>{t.learnHero.savePrefsLabel}</span>
							</label>
						)}
					</advancedForm.Field>
				</div>

				<Dialog.Footer className="mt-0 shrink-0 border-t border-border/70 bg-muted/25 px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
					<div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
						<Button
							type="button"
							size="sm"
							variant="outline"
							data-slot="advanced-search-use-profile-btn"
							className="gap-1.5"
							onClick={() => {
								syncAdvancedFormWithCriteria(
									advancedForm,
									deriveConceptSearchCriteriaFromProfile(profile)
								)
							}}
						>
							<UserCheck className="size-3.5 text-muted-foreground" aria-hidden="true" />
							<span>{t.learnHero.useProfileButton}</span>
						</Button>
						<Button
							type="button"
							size="sm"
							variant="ghost"
							data-slot="advanced-search-reset-btn"
							className="gap-1.5 text-muted-foreground hover:text-foreground"
							onClick={() =>
								syncAdvancedFormWithCriteria(advancedForm, DEFAULT_CONCEPT_SEARCH_CRITERIA)
							}
						>
							<RotateCcw className="size-3.5" aria-hidden="true" />
							<span>{t.learnHero.resetFiltersButton}</span>
						</Button>
					</div>

					<advancedForm.Subscribe selector={(state) => state.values}>
						{(values) => {
							const liveMatchCount = filterAndRankConceptPacks(allPacks, {
								query: values.query.trim(),
								stage: values.stage,
								gradeOrTrack: values.gradeOrTrack,
								subjects: values.subjects,
								focusedTopicSlugs: values.focusedTopicSlugs,
								difficulty: values.difficulty,
								hasInteractiveLabOnly: values.hasInteractiveLabOnly
							}).packs.length

							return (
								<Button
									type="submit"
									size="sm"
									variant="default"
									data-slot="advanced-search-apply-btn"
									className="w-full justify-center gap-2 sm:w-auto"
								>
									<span>{t.learnHero.applyButton}</span>
									<span
										data-slot="advanced-search-live-count"
										className="inline-flex min-w-5 items-center justify-center rounded-sm bg-primary-foreground/20 px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums"
									>
										{liveMatchCount}
									</span>
								</Button>
							)
						}}
					</advancedForm.Subscribe>
				</Dialog.Footer>
			</form>
		</Dialog.Content>
	)
}

export interface LearnHeroAndSearchProps {
	readonly locale: AhademyLocale
	readonly containerClassName: string
	readonly allPacks: ReadonlyArray<ConceptPack>
	readonly criteria: ConceptSearchCriteria
	readonly activeFilterCount: number
	readonly profile: UserAcademicProfile
	readonly isUsingPreferences: boolean
	readonly countdown: StudentExamCountdown
	readonly initialAdvancedSearchOpen?: boolean | undefined
	readonly onUpdateCriteria: (
		nextCriteria: ConceptSearchCriteria,
		fromPreferences?: boolean
	) => void
	readonly onSaveDefaultPreferences: (patch: {
		readonly gradeOrTrack: StudentGradeTrack
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly focusedTopicSlugs: ReadonlyArray<string>
		readonly preferredDifficulty: ConceptSearchDifficultyFilter
		readonly preferProfileFilterOnHome: boolean
	}) => void
	readonly onSaveCustomExam: (customExam: CustomExamCountdown | undefined) => void
}

export function LearnHeroAndSearch({
	locale,
	containerClassName,
	allPacks,
	criteria,
	activeFilterCount,
	profile,
	isUsingPreferences,
	countdown,
	initialAdvancedSearchOpen = false,
	onUpdateCriteria,
	onSaveDefaultPreferences,
	onSaveCustomExam
}: LearnHeroAndSearchProps) {
	const { t } = useI18n()
	const [isAdvancedOpen, setIsAdvancedOpen] = useState(initialAdvancedSearchOpen)

	const availableTopics = extractAvailableTopics(allPacks)
	const advancedForm = useAdvancedSearchForm({
		criteria,
		profile,
		onUpdateCriteria,
		onSaveDefaultPreferences,
		onClose: () => setIsAdvancedOpen(false)
	})

	const handleOpenAdvancedDialog = () => {
		syncAdvancedFormWithCriteria(advancedForm, criteria)
		setIsAdvancedOpen(true)
	}

	const greetingLine = isGuestAcademicProfile(profile)
		? t.homeFeed.greetingGuest
		: t.homeFeed.greetingSignedInFormat(profile.displayName)

	return (
		<section
			aria-label={t.learnHero.ariaLabel}
			data-slot="learn-hero-section"
			className="relative w-full overflow-hidden border-b border-border/70 bg-paper-warm"
		>
			<LearnHeroIllustration alt={t.homeFeed.heroIllustrationAlt} />

			<div className={`${containerClassName} relative z-10 py-10 sm:py-14 lg:py-16`}>
				<div data-slot="learn-hero-search-panel" className="max-w-xl space-y-5 lg:max-w-[36rem]">
					<div className="flex flex-wrap items-center gap-2 text-xs">
						<span className="font-semibold text-accent-ink">{greetingLine}</span>
						<span className="text-muted-foreground" aria-hidden="true">
							•
						</span>
						<span className="font-medium text-muted-foreground">
							{formatGradeOrTrackLabel(profile.gradeOrTrack, locale)}
						</span>
					</div>

					<div className="space-y-2.5">
						<h1 className="font-serif text-3xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[2.6rem]">
							{t.learnHero.title}
						</h1>
						<p className="max-w-lg text-sm leading-relaxed text-foreground/80 sm:text-base">
							{t.learnHero.subtitle}
						</p>
					</div>

					<div data-slot="learn-hero-search-row" className="flex flex-wrap items-center gap-2">
						<Dialog.Root
							open={isAdvancedOpen}
							onOpenChange={(nextOpen) => {
								if (nextOpen) {
									syncAdvancedFormWithCriteria(advancedForm, criteria)
								}
								setIsAdvancedOpen(nextOpen)
							}}
						>
							<LearnHeroSearchInputGroup
								criteria={criteria}
								activeFilterCount={activeFilterCount}
								isUsingPreferences={isUsingPreferences}
								onUpdateCriteria={onUpdateCriteria}
								onOpenAdvancedDialog={handleOpenAdvancedDialog}
							/>

							<LearnAdvancedSearchDialogContent
								locale={locale}
								profile={profile}
								allPacks={allPacks}
								availableTopics={availableTopics}
								advancedForm={advancedForm}
							/>
						</Dialog.Root>
					</div>

					<HomeExamCountdown
						locale={locale}
						countdown={countdown}
						onSaveCustomExam={onSaveCustomExam}
					/>
				</div>
			</div>
		</section>
	)
}
