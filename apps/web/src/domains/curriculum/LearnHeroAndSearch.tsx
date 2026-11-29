import {
	ALL_STUDENT_GRADE_TRACKS,
	type ConceptPack,
	type ConceptSearchCriteria,
	type ConceptSearchDifficultyFilter,
	type CustomExamCountdown,
	DEFAULT_CONCEPT_SEARCH_CRITERIA,
	deriveConceptSearchCriteriaFromProfile,
	type EducationStage,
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
	Field,
	Input,
	InputGroup,
	Select,
	SubjectIcon,
	Switch
} from "@ahademy/ui"
import { useForm } from "@tanstack/react-form"
import { useState } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import { HomeExamCountdown } from "./HomeExamCountdown"

const LEARN_FILTER_STAGES: ReadonlyArray<EducationStage> = [
	"primary",
	"middle",
	"high_school"
]

const LEARN_DIFFICULTY_FILTERS: ReadonlyArray<ConceptSearchDifficultyFilter> = [
	"all",
	"basic",
	"intermediate",
	"advanced"
]

function parseStageFilter(value: string): "all" | EducationStage | undefined {
	if (value === "all") {
		return "all"
	}
	return LEARN_FILTER_STAGES.find((item) => item === value)
}

function parseGradeFilter(
	value: string
): "all" | StudentGradeTrack | undefined {
	if (value === "all") {
		return "all"
	}
	return ALL_STUDENT_GRADE_TRACKS.find((item) => item === value)
}

function parseDifficultyFilter(
	value: string
): ConceptSearchDifficultyFilter | undefined {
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
	readonly onSaveCustomExam: (
		customExam: CustomExamCountdown | undefined
	) => void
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
	const [isAdvancedOpen, setIsAdvancedOpen] = useState(
		initialAdvancedSearchOpen
	)

	const availableTopics = Array.from(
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

	const initialSubjects: Array<Subject> = [...criteria.subjects]
	const initialFocusedTopics: Array<string> = [...criteria.focusedTopicSlugs]

	const advancedForm = useForm({
		defaultValues: {
			query: criteria.query,
			stage: criteria.stage,
			gradeOrTrack: criteria.gradeOrTrack,
			subjects: initialSubjects,
			focusedTopicSlugs: initialFocusedTopics,
			difficulty: criteria.difficulty,
			hasInteractiveLabOnly: criteria.hasInteractiveLabOnly,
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
					value.gradeOrTrack !== "all"
						? value.gradeOrTrack
						: profile.gradeOrTrack
				const chosenSubjects: ReadonlyArray<Subject> =
					value.subjects.length > 0 ? value.subjects : profile.focusSubjects
				onSaveDefaultPreferences({
					gradeOrTrack: chosenGrade,
					focusSubjects: chosenSubjects,
					focusedTopicSlugs: value.focusedTopicSlugs,
					preferredDifficulty: value.difficulty,
					preferProfileFilterOnHome: true
				})
				onUpdateCriteria(nextCriteria, true)
			} else {
				onUpdateCriteria(nextCriteria, false)
			}
			setIsAdvancedOpen(false)
		}
	})

	const syncFormWithCriteria = (next: ConceptSearchCriteria) => {
		advancedForm.setFieldValue("query", next.query)
		advancedForm.setFieldValue("stage", next.stage)
		advancedForm.setFieldValue("gradeOrTrack", next.gradeOrTrack)
		advancedForm.setFieldValue("subjects", [...next.subjects])
		advancedForm.setFieldValue("focusedTopicSlugs", [
			...next.focusedTopicSlugs
		])
		advancedForm.setFieldValue("difficulty", next.difficulty)
		advancedForm.setFieldValue(
			"hasInteractiveLabOnly",
			next.hasInteractiveLabOnly
		)
		advancedForm.setFieldValue("saveAsDefaultPreferences", false)
	}

	const handleOpenAdvancedDialog = () => {
		syncFormWithCriteria(criteria)
		setIsAdvancedOpen(true)
	}

	const isGuest = isGuestAcademicProfile(profile)
	const greetingLine = isGuest
		? t.homeFeed.greetingGuest
		: t.homeFeed.greetingSignedInFormat(profile.displayName)

	return (
		<section
			aria-label={t.learnHero.ariaLabel}
			data-slot="learn-hero-section"
			className="relative w-full overflow-hidden border-b border-border/70 bg-paper-warm"
		>
			<div
				aria-hidden="true"
				data-slot="learn-hero-illustration-panel"
				className="pointer-events-none absolute inset-0 select-none"
			>
				<img
					src="/illustrations/home-stem-hero.webp"
					alt={t.homeFeed.heroIllustrationAlt}
					data-slot="learn-hero-illustration-img"
					className="h-full w-full object-cover object-right opacity-95 transition-opacity duration-300 dark:opacity-0"
				/>
				<img
					src="/illustrations/home-stem-hero-dark.webp"
					alt=""
					data-slot="learn-hero-illustration-dark-img"
					className="absolute inset-0 h-full w-full object-cover object-right opacity-0 transition-opacity duration-300 dark:opacity-95"
				/>
				<div className="absolute inset-0 bg-gradient-to-r from-paper-warm/95 via-paper-warm/88 to-paper-warm/65 sm:from-paper-warm sm:via-paper-warm/92 sm:via-52% sm:to-paper-warm/15 dark:from-background/95 dark:via-background/85 dark:to-background/35 sm:dark:from-background sm:dark:via-background/85 sm:dark:via-48% sm:dark:to-transparent" />
			</div>

			<div
				className={`${containerClassName} relative z-10 py-10 sm:py-14 lg:py-16`}
			>
				<div
					data-slot="learn-hero-search-panel"
					className="max-w-xl space-y-5 lg:max-w-[36rem]"
				>
					<div className="flex flex-wrap items-center gap-2 text-xs">
						<span className="font-semibold text-accent-ink">
							{greetingLine}
						</span>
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

					<div
						data-slot="learn-hero-search-row"
						className="flex flex-wrap items-center gap-2"
					>
						<Dialog.Root
							open={isAdvancedOpen}
							onOpenChange={(nextOpen) => {
								if (nextOpen) {
									syncFormWithCriteria(criteria)
								}
								setIsAdvancedOpen(nextOpen)
							}}
						>
							<InputGroup className="w-full min-w-0 flex-1 bg-card/95">
								<InputGroup.Input
									type="search"
									data-slot="learn-hero-search-input"
									aria-label={t.learnHero.queryLabel}
									value={criteria.query}
									onChange={(e) => {
										const nextQuery = e.currentTarget.value
										onUpdateCriteria(
											{
												...criteria,
												query: nextQuery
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
											onClick={handleOpenAdvancedDialog}
											className={
												activeFilterCount > 0
													? "bg-primary/15 text-foreground"
													: undefined
											}
										/>
									}
								>
									<span>{t.learnHero.advancedButton}</span>
									{activeFilterCount > 0 ? (
										<Badge
											variant="secondary"
											data-slot="learn-advanced-filter-count"
											className="ml-1"
										>
											{activeFilterCount}
										</Badge>
									) : null}
								</Dialog.Trigger>
							</InputGroup>

							<Dialog.Content
								data-slot="learn-advanced-search-dialog"
								className="max-h-[88vh] max-w-2xl overflow-y-auto"
							>
								<Dialog.Header>
									<Dialog.Title>{t.learnHero.dialogTitle}</Dialog.Title>
									<Dialog.Description>
										{t.learnHero.dialogDescription}
									</Dialog.Description>
								</Dialog.Header>

								<form
									data-slot="learn-advanced-tanstack-form"
									noValidate
									onSubmit={(e) => {
										e.preventDefault()
										e.stopPropagation()
										void advancedForm.handleSubmit()
									}}
									className="mt-4 space-y-4"
								>
									<advancedForm.Field name="query">
										{(field) => (
											<Field label={t.learnHero.queryLabel}>
												<Input
													id="advanced-search-query"
													name={field.name}
													data-slot="advanced-search-query-input"
													value={field.state.value}
													onBlur={field.handleBlur}
													onChange={(e) =>
														field.handleChange(e.currentTarget.value)
													}
													placeholder={t.learnHero.searchPlaceholder}
												/>
											</Field>
										)}
									</advancedForm.Field>

									<div className="grid gap-3 sm:grid-cols-2">
										<advancedForm.Field name="stage">
											{(field) => (
												<div className="space-y-1">
													<label
														htmlFor="advanced-search-stage-select"
														className="text-xs font-semibold text-foreground"
													>
														{t.learnHero.stageLabel}
													</label>
													<Select.Root
														value={field.state.value}
														onValueChange={(nextStage) => {
															if (nextStage !== null) {
																const parsed = parseStageFilter(nextStage)
																if (parsed !== undefined) {
																	field.handleChange(parsed)
																	const currentGrade =
																		advancedForm.getFieldValue("gradeOrTrack")
																	if (
																		parsed !== "all" &&
																		currentGrade !== "all" &&
																		resolveEducationStageForGradeTrack(
																			currentGrade
																		) !== parsed
																	) {
																		advancedForm.setFieldValue(
																			"gradeOrTrack",
																			"all"
																		)
																	}
																}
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
																	: formatStageLabel(
																			field.state.value,
																			locale
																		)}
															</Select.Value>
															<Select.Icon />
														</Select.Trigger>
														<Select.Portal>
															<Select.Positioner>
																<Select.Popup>
																	<Select.List>
																		<Select.Item value="all">
																			<Select.ItemText>
																				{t.learnHero.allStagesOption}
																			</Select.ItemText>
																			<Select.ItemIndicator>
																				✓
																			</Select.ItemIndicator>
																		</Select.Item>
																		{LEARN_FILTER_STAGES.map((stage) => (
																			<Select.Item key={stage} value={stage}>
																				<Select.ItemText>
																					{formatStageLabel(stage, locale)}
																				</Select.ItemText>
																				<Select.ItemIndicator>
																					✓
																				</Select.ItemIndicator>
																			</Select.Item>
																		))}
																	</Select.List>
																</Select.Popup>
															</Select.Positioner>
														</Select.Portal>
													</Select.Root>
												</div>
											)}
										</advancedForm.Field>

										<advancedForm.Field name="gradeOrTrack">
											{(field) => (
												<div className="space-y-1">
													<label
														htmlFor="advanced-search-grade-select"
														className="text-xs font-semibold text-foreground"
													>
														{t.learnHero.gradeLabel}
													</label>
													<Select.Root
														value={field.state.value}
														onValueChange={(nextGrade) => {
															if (nextGrade !== null) {
																const parsed = parseGradeFilter(nextGrade)
																if (parsed !== undefined) {
																	field.handleChange(parsed)
																	if (parsed !== "all") {
																		const inferredStage =
																			resolveEducationStageForGradeTrack(parsed)
																		if (
																			inferredStage === "primary" ||
																			inferredStage === "middle" ||
																			inferredStage === "high_school"
																		) {
																			advancedForm.setFieldValue(
																				"stage",
																				inferredStage
																			)
																		}
																	}
																}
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
																	: formatGradeOrTrackLabel(
																			field.state.value,
																			locale
																		)}
															</Select.Value>
															<Select.Icon />
														</Select.Trigger>
														<Select.Portal>
															<Select.Positioner>
																<Select.Popup>
																	<Select.List>
																		<Select.Item value="all">
																			<Select.ItemText>
																				{t.learnHero.allGradesOption}
																			</Select.ItemText>
																			<Select.ItemIndicator>
																				✓
																			</Select.ItemIndicator>
																		</Select.Item>
																		{ALL_STUDENT_GRADE_TRACKS.map((grade) => (
																			<Select.Item key={grade} value={grade}>
																				<Select.ItemText>
																					{formatGradeOrTrackLabel(
																						grade,
																						locale
																					)}
																				</Select.ItemText>
																				<Select.ItemIndicator>
																					✓
																				</Select.ItemIndicator>
																			</Select.Item>
																		))}
																	</Select.List>
																</Select.Popup>
															</Select.Positioner>
														</Select.Portal>
													</Select.Root>
												</div>
											)}
										</advancedForm.Field>
									</div>

									<advancedForm.Field name="subjects">
										{(field) => (
											<div className="space-y-1.5">
												<span className="text-xs font-semibold text-foreground">
													{t.learnHero.subjectsLabel}
												</span>
												<div className="flex flex-wrap gap-1.5">
													{SELECTABLE_STEM_SUBJECTS.map((subj) => {
														const isSelected =
															field.state.value.includes(subj)
														return (
															<Button
																key={subj}
																type="button"
																size="xs"
																data-slot="advanced-search-subject-pill"
																variant={
																	isSelected ? "default" : "secondary"
																}
																className="gap-1.5"
																onClick={() => {
																	const next = isSelected
																		? field.state.value.filter(
																				(item) => item !== subj
																			)
																		: [...field.state.value, subj]
																	field.handleChange(next)
																}}
															>
																<SubjectIcon subject={subj} size="xs" />
																<span>{formatSubjectLabel(subj, locale)}</span>
															</Button>
														)
													})}
												</div>
											</div>
										)}
									</advancedForm.Field>

									<advancedForm.Field name="focusedTopicSlugs">
										{(field) => (
											<div className="space-y-1.5">
												<span className="text-xs font-semibold text-foreground">
													{t.learnHero.topicsLabel}
												</span>
												<div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded border border-border/60 bg-muted/35 p-3">
													{availableTopics.map((topic) => {
														const isSelected = field.state.value.includes(
															topic.topicSlug
														)
														return (
															<Button
																key={topic.topicSlug}
																type="button"
																size="xs"
																data-slot="advanced-search-topic-pill"
																variant={
																	isSelected ? "default" : "secondary"
																}
																onClick={() => {
																	const next = isSelected
																		? field.state.value.filter(
																				(item) => item !== topic.topicSlug
																			)
																		: [...field.state.value, topic.topicSlug]
																	field.handleChange(next)
																}}
															>
																{topic.title}
															</Button>
														)
													})}
												</div>
											</div>
										)}
									</advancedForm.Field>

									<div className="grid gap-3 sm:grid-cols-2 sm:items-end">
										<advancedForm.Field name="difficulty">
											{(field) => (
												<div className="space-y-1">
													<label
														htmlFor="advanced-search-difficulty-select"
														className="text-xs font-semibold text-foreground"
													>
														{t.learnHero.difficultyLabel}
													</label>
													<Select.Root
														value={field.state.value}
														onValueChange={(nextDiff) => {
															if (nextDiff !== null) {
																const parsed = parseDifficultyFilter(nextDiff)
																if (parsed !== undefined) {
																	field.handleChange(parsed)
																}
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
																{formatDifficultyOptionLabel(
																	field.state.value,
																	t.learnHero
																)}
															</Select.Value>
															<Select.Icon />
														</Select.Trigger>
														<Select.Portal>
															<Select.Positioner>
																<Select.Popup>
																	<Select.List>
																		<Select.Item value="all">
																			<Select.ItemText>
																				{t.learnHero.difficultyAll}
																			</Select.ItemText>
																			<Select.ItemIndicator>
																				✓
																			</Select.ItemIndicator>
																		</Select.Item>
																		<Select.Item value="basic">
																			<Select.ItemText>
																				{t.learnHero.difficultyBasic}
																			</Select.ItemText>
																			<Select.ItemIndicator>
																				✓
																			</Select.ItemIndicator>
																		</Select.Item>
																		<Select.Item value="intermediate">
																			<Select.ItemText>
																				{t.learnHero.difficultyIntermediate}
																			</Select.ItemText>
																			<Select.ItemIndicator>
																				✓
																			</Select.ItemIndicator>
																		</Select.Item>
																		<Select.Item value="advanced">
																			<Select.ItemText>
																				{t.learnHero.difficultyAdvanced}
																			</Select.ItemText>
																			<Select.ItemIndicator>
																				✓
																			</Select.ItemIndicator>
																		</Select.Item>
																	</Select.List>
																</Select.Popup>
															</Select.Positioner>
														</Select.Portal>
													</Select.Root>
												</div>
											)}
										</advancedForm.Field>

										<advancedForm.Field name="hasInteractiveLabOnly">
											{(field) => (
												<label className="flex cursor-pointer items-center justify-between gap-2 rounded bg-muted/35 px-3 py-2 text-xs font-semibold text-foreground">
													<span>{t.learnHero.labOnlyLabel}</span>
													<Switch
														data-slot="advanced-search-lab-switch"
														checked={field.state.value}
														onCheckedChange={(checked) =>
															field.handleChange(Boolean(checked))
														}
													/>
												</label>
											)}
										</advancedForm.Field>
									</div>

									<advancedForm.Field name="saveAsDefaultPreferences">
										{(field) => (
											<label className="flex cursor-pointer items-center gap-2.5 rounded bg-primary/10 px-3 py-2.5 text-xs font-semibold text-foreground">
												<Checkbox
													data-slot="advanced-search-save-prefs-checkbox"
													checked={field.state.value}
													onCheckedChange={(checked) =>
														field.handleChange(Boolean(checked))
													}
												/>
												<span>{t.learnHero.savePrefsLabel}</span>
											</label>
										)}
									</advancedForm.Field>

									<Dialog.Footer className="flex flex-wrap items-center justify-between gap-2">
										<div className="flex flex-wrap items-center gap-2">
											<Button
												type="button"
												size="sm"
												variant="secondary"
												data-slot="advanced-search-use-profile-btn"
												onClick={() => {
													const profileCriteria =
														deriveConceptSearchCriteriaFromProfile(profile)
													syncFormWithCriteria(profileCriteria)
												}}
											>
												{t.learnHero.useProfileButton}
											</Button>
											<Button
												type="button"
												size="sm"
												variant="outline"
												data-slot="advanced-search-reset-btn"
												onClick={() =>
													syncFormWithCriteria(DEFAULT_CONCEPT_SEARCH_CRITERIA)
												}
											>
												{t.learnHero.resetFiltersButton}
											</Button>
										</div>

										<Button
											type="submit"
											size="sm"
											variant="default"
											data-slot="advanced-search-apply-btn"
										>
											{t.learnHero.applyButton}
										</Button>
									</Dialog.Footer>
								</form>
							</Dialog.Content>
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
