import {
	ALL_STEM_SUBJECTS,
	ALL_STUDENT_GRADE_TRACKS,
	type ConceptPack,
	type ConceptSearchCriteria,
	type ConceptSearchDifficultyFilter,
	type ConceptSearchMatchTier,
	DEFAULT_CONCEPT_SEARCH_CRITERIA,
	deriveConceptSearchCriteriaFromProfile,
	type EducationStage,
	formatGradeOrTrackLabel,
	GRADE_TRACK_EN_LABELS,
	GRADE_TRACK_VI_LABELS,
	STAGE_EN_LABELS,
	STAGE_VI_LABELS,
	type StudentGradeTrack,
	type Subject,
	SUBJECT_EN_LABELS,
	SUBJECT_VI_LABELS,
	type UserAcademicProfile
} from "@ahademy/domain"
import {
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	Checkbox,
	Dialog,
	Field,
	Input,
	Select,
	Switch
} from "@ahademy/ui"
import { useForm } from "@tanstack/react-form"
import { useState } from "react"
import { type AhademyLocale, useI18n } from "../../i18n"

const LEARN_FILTER_STAGES: ReadonlyArray<EducationStage> = [
	"primary",
	"middle",
	"high_school"
]

function formatSubjectLabel(subject: Subject, locale: AhademyLocale): string {
	return locale === "en"
		? SUBJECT_EN_LABELS[subject]
		: SUBJECT_VI_LABELS[subject]
}

function LearnHeroIllustration({
	locale,
	activeConcept,
	profile,
	isUsingPreferences
}: {
	readonly locale: AhademyLocale
	readonly activeConcept: ConceptPack | undefined
	readonly profile: UserAcademicProfile
	readonly isUsingPreferences: boolean
}) {
	const stageLabel =
		activeConcept !== undefined
			? locale === "en"
				? STAGE_EN_LABELS[activeConcept.stage]
				: STAGE_VI_LABELS[activeConcept.stage]
			: locale === "en"
				? "K-12 STEM"
				: "STEM Phổ thông"
	const subjectLabel =
		activeConcept !== undefined
			? formatSubjectLabel(activeConcept.subject, locale)
			: "STEM"
	const gradeLabel =
		activeConcept !== undefined
			? formatGradeOrTrackLabel(activeConcept.gradeOrTrack, locale)
			: formatGradeOrTrackLabel(profile.gradeOrTrack, locale)

	return (
		<aside
			aria-label={
				locale === "en"
					? "Backward-chaining STEM reasoning illustration"
					: "Minh họa cây suy luận ngược STEM"
			}
			data-slot="learn-hero-illustration-panel"
			className="relative flex flex-col justify-between overflow-hidden rounded-lg border-2 border-border bg-muted/25 p-5"
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<Badge variant="secondary" data-slot="learn-hero-stage-badge">
					{stageLabel} • {gradeLabel}
				</Badge>
				<Badge
					variant={isUsingPreferences ? "default" : "outline"}
					data-slot="learn-hero-subject-badge"
				>
					{subjectLabel}
				</Badge>
			</div>

			<div className="my-3 w-full">
				<svg
					data-slot="learn-hero-illustration-svg"
					viewBox="0 0 420 210"
					fill="none"
					role="img"
					aria-label={
						locale === "en"
							? "Backward reasoning DAG from Goal to Formula and Given Facts"
							: "Sơ đồ suy luận ngược từ Đích cần tìm về Công thức và Giả thiết"
					}
					className="h-auto w-full"
				>
					<defs>
						<linearGradient
							id="learn-hero-orbit-glow"
							x1="210"
							y1="18"
							x2="210"
							y2="195"
							gradientUnits="userSpaceOnUse"
						>
							<stop
								offset="0%"
								stopColor="hsl(201, 90%, 48%)"
								stopOpacity="0.18"
							/>
							<stop
								offset="100%"
								stopColor="hsl(38, 92%, 50%)"
								stopOpacity="0.03"
							/>
						</linearGradient>
					</defs>

					{/* Background grid & orbital ring */}
					<ellipse
						cx="210"
						cy="108"
						rx="168"
						ry="72"
						fill="url(#learn-hero-orbit-glow)"
						stroke="hsl(201, 85%, 45%)"
						strokeOpacity="0.28"
						strokeWidth="1.5"
						strokeDasharray="5 4"
					/>
					<circle
						cx="210"
						cy="108"
						r="54"
						stroke="hsl(201, 85%, 45%)"
						strokeOpacity="0.2"
						strokeWidth="1.2"
					/>

					{/* Edges from Goal (top) -> Formula (center) -> Given Facts (bottom) */}
					<path
						d="M 210 52 L 210 88"
						stroke="hsl(38, 92%, 45%)"
						strokeWidth="2.5"
						strokeLinecap="round"
					/>
					<path
						d="M 190 120 L 116 158"
						stroke="hsl(201, 90%, 42%)"
						strokeWidth="2.2"
						strokeLinecap="round"
					/>
					<path
						d="M 230 120 L 304 158"
						stroke="hsl(201, 90%, 42%)"
						strokeWidth="2.2"
						strokeLinecap="round"
					/>
					<path
						d="M 210 52 C 268 58, 322 76, 338 104"
						stroke="hsl(0, 72%, 52%)"
						strokeOpacity="0.45"
						strokeWidth="1.6"
						strokeDasharray="4 4"
					/>

					{/* Top Goal Node */}
					<rect
						x="146"
						y="20"
						width="128"
						height="32"
						rx="6"
						fill="hsl(43, 96%, 56%)"
						fillOpacity="0.22"
						stroke="hsl(32, 92%, 38%)"
						strokeWidth="2"
					/>
					<circle cx="164" cy="36" r="5" fill="hsl(32, 92%, 38%)" />
					<text
						x="176"
						y="40"
						fill="currentColor"
						fontSize="11"
						fontWeight="700"
					>
						{locale === "en" ? "1. GOAL TARGET" : "1. ĐÍCH CẦN TÌM"}
					</text>

					{/* Center Formula / Rule Node */}
					<rect
						x="136"
						y="88"
						width="148"
						height="34"
						rx="6"
						fill="hsl(201, 90%, 48%)"
						fillOpacity="0.16"
						stroke="hsl(201, 90%, 38%)"
						strokeWidth="2"
					/>
					<circle cx="154" cy="105" r="5" fill="hsl(201, 90%, 38%)" />
					<text
						x="166"
						y="109"
						fill="currentColor"
						fontSize="11"
						fontWeight="700"
					>
						{locale === "en" ? "2. CORE FORMULA" : "2. CÔNG THỨC GỐC"}
					</text>

					{/* Distractor / Trap Node */}
					<rect
						x="302"
						y="96"
						width="94"
						height="26"
						rx="5"
						fill="hsl(0, 84%, 60%)"
						fillOpacity="0.1"
						stroke="hsl(0, 72%, 50%)"
						strokeOpacity="0.55"
						strokeWidth="1.4"
					/>
					<text
						x="314"
						y="113"
						fill="currentColor"
						fontSize="9.5"
						fontWeight="600"
						opacity="0.8"
					>
						{locale === "en" ? "✕ Trap Check" : "✕ Bẫy công thức"}
					</text>

					{/* Bottom Left Given Fact Node */}
					<rect
						x="52"
						y="156"
						width="126"
						height="30"
						rx="6"
						fill="hsl(152, 76%, 40%)"
						fillOpacity="0.14"
						stroke="hsl(152, 76%, 34%)"
						strokeWidth="1.8"
					/>
					<circle cx="68" cy="171" r="4.5" fill="hsl(152, 76%, 34%)" />
					<text
						x="80"
						y="175"
						fill="currentColor"
						fontSize="10"
						fontWeight="600"
					>
						{locale === "en" ? "3a. Given Fact A" : "3a. Giả thiết A"}
					</text>

					{/* Bottom Right Given Fact Node */}
					<rect
						x="242"
						y="156"
						width="126"
						height="30"
						rx="6"
						fill="hsl(152, 76%, 40%)"
						fillOpacity="0.14"
						stroke="hsl(152, 76%, 34%)"
						strokeWidth="1.8"
					/>
					<circle cx="258" cy="171" r="4.5" fill="hsl(152, 76%, 34%)" />
					<text
						x="270"
						y="175"
						fill="currentColor"
						fontSize="10"
						fontWeight="600"
					>
						{locale === "en" ? "3b. Given Fact B" : "3b. Giả thiết B"}
					</text>
				</svg>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3 text-xs text-muted-foreground">
				<span className="truncate font-medium text-foreground">
					{activeConcept !== undefined
						? activeConcept.title
						: locale === "en"
							? "Select a topic to begin"
							: "Chọn chủ đề để bắt đầu"}
				</span>
				{activeConcept?.interactiveLab !== undefined ? (
					<Badge variant="secondary" data-slot="learn-hero-lab-badge">
						{locale === "en" ? "Interactive Lab" : "Phòng thí nghiệm"}
					</Badge>
				) : null}
			</div>
		</aside>
	)
}

export interface LearnHeroAndSearchProps {
	readonly locale: AhademyLocale
	readonly allPacks: ReadonlyArray<ConceptPack>
	readonly filteredPacks: ReadonlyArray<ConceptPack>
	readonly activeConcept: ConceptPack | undefined
	readonly criteria: ConceptSearchCriteria
	readonly matchTier: ConceptSearchMatchTier
	readonly activeFilterCount: number
	readonly profile: UserAcademicProfile
	readonly isUsingPreferences: boolean
	readonly isAdminActor: boolean
	readonly initialAdvancedSearchOpen?: boolean | undefined
	readonly onUpdateCriteria: (
		nextCriteria: ConceptSearchCriteria,
		fromPreferences?: boolean
	) => void
	readonly onSelectConceptId: (conceptId: string | undefined) => void
	readonly onSaveDefaultPreferences: (patch: {
		readonly gradeOrTrack: StudentGradeTrack
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly focusedTopicSlugs: ReadonlyArray<string>
		readonly preferredDifficulty: ConceptSearchDifficultyFilter
		readonly preferProfileFilterOnHome: boolean
	}) => void
	readonly onOpenSettingsPreferences: () => void
	readonly onOpenAdminLessonBuilder: () => void
}

export function LearnHeroAndSearch({
	locale,
	allPacks,
	filteredPacks,
	activeConcept,
	criteria,
	matchTier,
	activeFilterCount,
	profile,
	isUsingPreferences,
	isAdminActor,
	initialAdvancedSearchOpen = false,
	onUpdateCriteria,
	onSelectConceptId,
	onSaveDefaultPreferences,
	onOpenSettingsPreferences,
	onOpenAdminLessonBuilder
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

	const selectedSubjectSingle: "all" | Subject =
		criteria.subjects.length === 1 && criteria.subjects[0] !== undefined
			? criteria.subjects[0]
			: "all"

	const advancedForm = useForm({
		defaultValues: {
			query: criteria.query,
			stage: criteria.stage,
			gradeOrTrack: criteria.gradeOrTrack,
			subjects: [...criteria.subjects] as Array<Subject>,
			focusedTopicSlugs: [...criteria.focusedTopicSlugs] as Array<string>,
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
					value.gradeOrTrack !== "all" &&
					(ALL_STUDENT_GRADE_TRACKS as ReadonlyArray<string>).includes(
						value.gradeOrTrack
					)
						? (value.gradeOrTrack as StudentGradeTrack)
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
			onSelectConceptId(undefined)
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
	}

	const handleOpenAdvancedDialog = () => {
		syncFormWithCriteria(criteria)
		setIsAdvancedOpen(true)
	}

	const handleResetAllFilters = () => {
		syncFormWithCriteria(DEFAULT_CONCEPT_SEARCH_CRITERIA)
		onUpdateCriteria(DEFAULT_CONCEPT_SEARCH_CRITERIA, false)
		onSelectConceptId(undefined)
	}

	const handleApplyProfilePreferences = () => {
		const profileCriteria = deriveConceptSearchCriteriaFromProfile(profile)
		syncFormWithCriteria(profileCriteria)
		onUpdateCriteria(profileCriteria, true)
		onSelectConceptId(undefined)
	}

	return (
		<section
			aria-label={t.learnHero.ariaLabel}
			data-slot="learn-hero-section"
			className="space-y-4"
		>
			<Card
				size="sm"
				className="border-2 border-border bg-card/90"
			>
				<CardContent className="grid gap-6 py-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
					{/* Left Column: Hero Copy + Search Box + Quick Explorer Bar */}
					<div
						data-slot="learn-hero-search-panel"
						className="space-y-4"
					>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="secondary" data-slot="learn-scope-badge">
									{t.learnHero.badge}
								</Badge>
								<ButtonGroup
									aria-label={t.learnHero.badge}
									data-slot="learn-preference-scope-toggle"
								>
									<Button
										type="button"
										size="xs"
										data-slot="learn-scope-all-btn"
										variant={!isUsingPreferences ? "default" : "secondary"}
										onClick={handleResetAllFilters}
									>
										{t.learnHero.scopeAll}
									</Button>
									<Button
										type="button"
										size="xs"
										data-slot="learn-scope-prefs-btn"
										variant={isUsingPreferences ? "default" : "secondary"}
										onClick={handleApplyProfilePreferences}
									>
										{t.learnHero.scopePreferences} (
										{formatGradeOrTrackLabel(profile.gradeOrTrack, locale)})
									</Button>
								</ButtonGroup>
							</div>

							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="learn-open-preferences-btn"
								onClick={onOpenSettingsPreferences}
							>
								{t.learnHero.configurePreferences}
							</Button>
						</div>

						<div className="space-y-1.5">
							<h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
								{t.learnHero.title}
							</h1>
							<p className="text-sm leading-relaxed text-muted-foreground">
								{t.learnHero.subtitle}
							</p>
						</div>

						{/* Search Box + Advanced Search Dialog Trigger */}
						<div
							data-slot="learn-hero-search-row"
							className="flex flex-wrap items-center gap-2"
						>
							<div className="relative min-w-[220px] flex-1">
								<Input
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
										onSelectConceptId(undefined)
									}}
									placeholder={t.learnHero.searchPlaceholder}
									className="w-full pr-16"
								/>
								{criteria.query.length > 0 ? (
									<button
										type="button"
										data-slot="learn-hero-search-clear-btn"
										onClick={() => {
											onUpdateCriteria(
												{
													...criteria,
													query: ""
												},
												isUsingPreferences
											)
											onSelectConceptId(undefined)
										}}
										className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
									>
										{t.learnHero.searchClear}
									</button>
								) : null}
							</div>

							<Dialog.Root
								open={isAdvancedOpen}
								onOpenChange={(nextOpen) => {
									if (nextOpen) {
										syncFormWithCriteria(criteria)
									}
									setIsAdvancedOpen(nextOpen)
								}}
							>
								<Dialog.Trigger
									render={
										<Button
											type="button"
											size="sm"
											variant={activeFilterCount > 0 ? "default" : "secondary"}
											data-slot="learn-advanced-search-trigger"
											onClick={handleOpenAdvancedDialog}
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
																	field.handleChange(
																		nextStage as "all" | EducationStage
																	)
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
																		? locale === "en"
																			? "All K-12 Stages"
																			: "Tất cả Cấp học"
																		: locale === "en"
																			? STAGE_EN_LABELS[field.state.value]
																			: STAGE_VI_LABELS[field.state.value]}
																</Select.Value>
																<Select.Icon />
															</Select.Trigger>
															<Select.Portal>
																<Select.Positioner>
																	<Select.Popup>
																		<Select.List>
																			<Select.Item value="all">
																				<Select.ItemText>
																					{locale === "en"
																						? "All K-12 Stages"
																						: "Tất cả Cấp học"}
																				</Select.ItemText>
																				<Select.ItemIndicator>
																					✓
																				</Select.ItemIndicator>
																			</Select.Item>
																			{LEARN_FILTER_STAGES.map((stage) => (
																				<Select.Item key={stage} value={stage}>
																					<Select.ItemText>
																						{locale === "en"
																							? STAGE_EN_LABELS[stage]
																							: STAGE_VI_LABELS[stage]}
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
																	field.handleChange(nextGrade)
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
																						{locale === "en"
																							? GRADE_TRACK_EN_LABELS[grade]
																							: GRADE_TRACK_VI_LABELS[grade]}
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
														{ALL_STEM_SUBJECTS.map((subj) => {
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
																	onClick={() => {
																		const next = isSelected
																			? field.state.value.filter(
																					(item) => item !== subj
																				)
																			: [...field.state.value, subj]
																		field.handleChange(next)
																	}}
																>
																	{formatSubjectLabel(subj, locale)}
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
													<div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded border border-border/80 bg-muted/20 p-2">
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
																	field.handleChange(
																		nextDiff as ConceptSearchDifficultyFilter
																	)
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
																	{field.state.value === "all"
																		? t.learnHero.difficultyAll
																		: field.state.value === "basic"
																			? t.learnHero.difficultyBasic
																			: field.state.value === "intermediate"
																				? t.learnHero.difficultyIntermediate
																				: t.learnHero.difficultyAdvanced}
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
													<label className="flex cursor-pointer items-center justify-between gap-2 rounded border border-border bg-muted/20 px-3 py-2 text-xs font-semibold text-foreground">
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
												<label className="flex cursor-pointer items-center gap-2.5 rounded border border-primary/40 bg-primary/10 px-3 py-2.5 text-xs font-semibold text-foreground">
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
													size="xs"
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
													size="xs"
													variant="secondary"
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

						{/* Compact Quick Explorer & Active Filter Chips */}
						<div
							data-slot="learn-explorer-bar"
							className="space-y-3 rounded-md border border-border bg-muted/20 p-3"
						>
							<div
								data-slot="learn-stage-filter"
								className="flex flex-wrap items-center gap-1.5 border-b border-border pb-2.5"
							>
								<span className="mr-1 text-xs font-bold uppercase tracking-wide text-foreground">
									{locale === "en" ? "Stage:" : "Cấp học:"}
								</span>
								<Button
									type="button"
									size="xs"
									data-slot="learn-stage-pill"
									variant={criteria.stage === "all" ? "default" : "secondary"}
									onClick={() => {
										onUpdateCriteria(
											{
												...criteria,
												stage: "all",
												gradeOrTrack: "all"
											},
											false
										)
										onSelectConceptId(undefined)
									}}
								>
									{locale === "en" ? "All K-12 Stages" : "Tất cả Cấp học"}
								</Button>
								{LEARN_FILTER_STAGES.map((stage) => (
									<Button
										key={stage}
										type="button"
										size="xs"
										data-slot="learn-stage-pill"
										variant={criteria.stage === stage ? "default" : "secondary"}
										onClick={() => {
											onUpdateCriteria(
												{
													...criteria,
													stage,
													gradeOrTrack: "all"
												},
												false
											)
											onSelectConceptId(undefined)
										}}
									>
										{locale === "en"
											? STAGE_EN_LABELS[stage]
											: STAGE_VI_LABELS[stage]}
									</Button>
								))}
							</div>

							<div className="flex flex-wrap items-center justify-between gap-2">
								<div className="flex flex-wrap items-center gap-2">
									<label
										htmlFor="learn-subject-select"
										className="text-xs font-bold uppercase tracking-wide text-foreground"
									>
										{locale === "en" ? "Subject:" : "Chọn môn học:"}
									</label>
									<Select.Root
										value={selectedSubjectSingle}
										onValueChange={(nextSubj) => {
											if (nextSubj !== null) {
												onUpdateCriteria(
													{
														...criteria,
														subjects:
															nextSubj === "all" ? [] : [nextSubj as Subject]
													},
													false
												)
												onSelectConceptId(undefined)
											}
										}}
									>
										<Select.Trigger
											id="learn-subject-select"
											data-slot="learn-subject-select"
											aria-label={locale === "en" ? "Subject" : "Chọn môn học"}
											className="h-8 text-xs font-semibold"
										>
											<Select.Value>
												{selectedSubjectSingle === "all"
													? criteria.subjects.length > 1
														? `${criteria.subjects.length} ${locale === "en" ? "STEM Subjects" : "môn trọng tâm"}`
														: locale === "en"
															? "All Subjects (7 STEM)"
															: "Tất cả môn học (7 môn STEM)"
													: locale === "en"
														? selectedSubjectSingle
														: SUBJECT_VI_LABELS[selectedSubjectSingle]}
											</Select.Value>
											<Select.Icon />
										</Select.Trigger>
										<Select.Portal>
											<Select.Positioner>
												<Select.Popup>
													<Select.List>
														<Select.Item value="all">
															<Select.ItemText>
																{locale === "en"
																	? "All Subjects (7 STEM)"
																	: "Tất cả môn học (7 môn STEM)"}
															</Select.ItemText>
															<Select.ItemIndicator>✓</Select.ItemIndicator>
														</Select.Item>
														{ALL_STEM_SUBJECTS.map((subj) => (
															<Select.Item key={subj} value={subj}>
																<Select.ItemText>
																	{locale === "en"
																		? subj
																		: SUBJECT_VI_LABELS[subj]}
																</Select.ItemText>
																<Select.ItemIndicator>✓</Select.ItemIndicator>
															</Select.Item>
														))}
													</Select.List>
												</Select.Popup>
											</Select.Positioner>
										</Select.Portal>
									</Select.Root>

									<Badge variant="secondary">
										{filteredPacks.length}{" "}
										{locale === "en" ? "topics" : "chủ đề"}
									</Badge>

									{criteria.gradeOrTrack !== "all" ? (
										<Badge
											variant="secondary"
											data-slot="learn-active-filter-chip"
										>
											{formatGradeOrTrackLabel(criteria.gradeOrTrack, locale)}
										</Badge>
									) : null}

									{criteria.difficulty !== "all" ? (
										<Badge
											variant="secondary"
											data-slot="learn-active-filter-chip"
										>
											{criteria.difficulty}
										</Badge>
									) : null}
								</div>

								{isAdminActor ? (
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="open-admin-lesson-builder-btn"
										onClick={onOpenAdminLessonBuilder}
									>
										{locale === "en"
											? "+ Add / Edit Topics (Admin)"
											: "+ Soạn / Sửa Chủ đề (Admin)"}
									</Button>
								) : null}
							</div>

							{matchTier !== "exact" ? (
								<div
									role="status"
									data-slot="learn-fallback-tier-badge"
									className="rounded border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs text-foreground"
								>
									{matchTier === "stage_fallback"
										? t.learnHero.fallbackStageNotice
										: t.learnHero.fallbackCatalogNotice}
								</div>
							) : null}

							{filteredPacks.length > 0 ? (
								<div
									data-slot="learn-topic-selector"
									className="flex flex-wrap gap-1.5"
								>
									{filteredPacks.map((pack) => (
										<Button
											key={pack.conceptId}
											type="button"
											size="xs"
											data-slot="learn-topic-pill"
											variant={
												activeConcept !== undefined &&
												pack.conceptId === activeConcept.conceptId
													? "default"
													: "secondary"
											}
											onClick={() => onSelectConceptId(pack.conceptId)}
										>
											{pack.title}
										</Button>
									))}
								</div>
							) : (
								<div
									data-slot="learn-search-empty-state"
									className="flex flex-wrap items-center justify-between gap-3 rounded border border-border bg-background/80 px-3 py-2.5 text-xs"
								>
									<div>
										<p className="font-semibold text-foreground">
											{t.learnHero.emptySearchTitle}
										</p>
										<p className="text-muted-foreground">
											{t.learnHero.emptySearchDescription}
										</p>
									</div>
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="learn-reset-filters-btn"
										onClick={handleResetAllFilters}
									>
										{t.learnHero.resetFiltersButton}
									</Button>
								</div>
							)}
						</div>
					</div>

					{/* Right Column: Bespoke Backward-Chaining STEM SVG Illustration */}
					<LearnHeroIllustration
						locale={locale}
						activeConcept={activeConcept}
						profile={profile}
						isUsingPreferences={isUsingPreferences}
					/>
				</CardContent>
			</Card>
		</section>
	)
}
