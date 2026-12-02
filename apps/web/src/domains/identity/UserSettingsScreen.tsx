import {
	ALL_STUDENT_GRADE_TRACKS,
	type ConceptPack,
	type ConceptSearchDifficultyFilter,
	computeStudentGamificationState,
	formatAcademicIdentityBadge,
	formatGradeOrTrackLabel,
	formatSubjectLabel,
	isGuestAcademicProfile,
	type IsoDateString,
	isSelectableStemSubject,
	resolveTargetSchoolPickerMode,
	SELECTABLE_STEM_SUBJECTS,
	type StudentGradeTrack,
	type Subject,
	type TeacherVerificationStatus,
	type UserAcademicProfile,
	type XpActivityCounterState
} from "@ahademy/domain"
import {
	Avatar,
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	ConfirmAlertDialog,
	DatePicker,
	Input,
	Select,
	Separator,
	SubjectIcon,
	Switch,
	VirtualizedSchoolCombobox
} from "@ahademy/ui"
import { useAtomSet, useAtomValue } from "@effect/atom-react"
import { useForm } from "@tanstack/react-form"
import { Atom } from "effect/reactivity"
import { useMemo, useState } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import {
	createLocalizedCalendarConfig,
	isoDateToLocalDate,
	localDateToIsoDate,
	resolveCalendarYearRangeBounds
} from "../../shared/calendar-locale"
import { DressedAvatar } from "../progress/AvatarDressingAndBadges"
import { EMPTY_PROGRESS_VIEW_DATA } from "../progress/atoms"

export type AhademyTheme = "light" | "dark" | "system"

interface SettingsGamificationInput {
	summary: typeof EMPTY_PROGRESS_VIEW_DATA.summary
	mastery: ReadonlyArray<never>
	leaderboard: ReadonlyArray<never>
	mistakeQueue: ReadonlyArray<never>
	profile: UserAcademicProfile
	xpCounters?: XpActivityCounterState
}

interface LearningPreferencesFormValues {
	gradeOrTrack: StudentGradeTrack
	focusSubjects: Array<Subject>
	focusedTopicSlugs: Array<string>
	preferredDifficulty: ConceptSearchDifficultyFilter
	preferProfileFilterOnHome: boolean
}

interface MutableSaveAcademicProfilePatch {
	displayName: string
	gradeOrTrack: StudentGradeTrack
	schoolName: string
	targetSchoolName?: string
	focusSubjects: ReadonlyArray<Subject>
}

const PROFILE_FOCUS_SUBJECTS: ReadonlyArray<Subject> = SELECTABLE_STEM_SUBJECTS

function formatTeacherVerificationBadgeText(
	status: TeacherVerificationStatus,
	settings: I18nMessages["settings"]
): string {
	switch (status) {
		case "verified":
			return settings.teacherStatusVerified
		case "pending":
			return settings.teacherStatusPending
		case "rejected":
			return settings.teacherStatusRejected
		case "none":
			return settings.teacherStatusStudent
	}
}

export function UserSettingsScreen({
	locale,
	theme,
	profile,
	xpCounters,
	availableCatalogPacks = [],
	onSaveAcademicProfile,
	onSaveLearningPreferences,
	onSaveBirthDate,
	onSubmitTeacherVerification,
	onSelectLocale,
	onSelectTheme,
	onOpenByokDrawer,
	onOpenLogin,
	onOpenOnboarding,
	onSignOut
}: {
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly profile: UserAcademicProfile
	readonly xpCounters?: XpActivityCounterState | undefined
	readonly availableCatalogPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly onSaveAcademicProfile: (patch: {
		readonly displayName: string
		readonly gradeOrTrack: StudentGradeTrack
		readonly schoolName: string
		readonly targetSchoolName?: string | undefined
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly focusedTopicSlugs?: ReadonlyArray<string> | undefined
		readonly preferredDifficulty?: ConceptSearchDifficultyFilter | undefined
		readonly preferProfileFilterOnHome?: boolean | undefined
	}) => void
	readonly onSaveLearningPreferences?:
		| ((patch: {
				readonly gradeOrTrack: StudentGradeTrack
				readonly focusSubjects: ReadonlyArray<Subject>
				readonly focusedTopicSlugs: ReadonlyArray<string>
				readonly preferredDifficulty: ConceptSearchDifficultyFilter
				readonly preferProfileFilterOnHome: boolean
		  }) => void)
		| undefined
	readonly onSaveBirthDate?:
		| ((birthDate: IsoDateString | undefined) => void)
		| undefined
	readonly onSubmitTeacherVerification: (input: {
		readonly displayName: string
		readonly email: string
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly credentialNote: string
	}) => void
	readonly onSelectLocale: (locale: AhademyLocale) => void
	readonly onSelectTheme: (theme: AhademyTheme) => void
	readonly onOpenByokDrawer: () => void
	readonly onOpenLogin?: (() => void) | undefined
	readonly onOpenOnboarding?: (() => void) | undefined
	readonly onSignOut?: (() => void) | undefined
}) {
	const { t } = useI18n()
	const isGuest = isGuestAcademicProfile(profile)
	const calendarConfig = useMemo(
		() => createLocalizedCalendarConfig(locale, t.schedule),
		[locale, t.schedule]
	)
	// Instance-local atoms keep draft fields out of React state hooks under the file's legacy ceiling.
	const nameAtom = useMemo(
		() => Atom.make(profile.displayName),
		[profile.userId, profile.displayName]
	)
	const draftName = useAtomValue(nameAtom)
	const setDraftName = useAtomSet(nameAtom)
	const schoolAtom = useMemo(
		() => Atom.make(profile.schoolName),
		[profile.userId, profile.schoolName]
	)
	const draftSchool = useAtomValue(schoolAtom)
	const setDraftSchool = useAtomSet(schoolAtom)
	const teacherEmailAtom = useMemo(
		() => Atom.make(profile.email),
		[profile.userId, profile.email]
	)
	const draftTeacherEmail = useAtomValue(teacherEmailAtom)
	const setDraftTeacherEmail = useAtomSet(teacherEmailAtom)
	const [draftCredentialNote, setDraftCredentialNote] = useState(
		profile.verificationCredentialNote ?? ""
	)
	const [profileStatusMessage, setProfileStatusMessage] = useState<
		string | null
	>(null)
	const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false)
	const targetSchoolAtom = useMemo(
		() => Atom.make(profile.targetSchoolName ?? ""),
		[profile.userId, profile.targetSchoolName]
	)
	const draftTargetSchool = useAtomValue(targetSchoolAtom)
	const setDraftTargetSchool = useAtomSet(targetSchoolAtom)
	const targetPickerMode = resolveTargetSchoolPickerMode(profile.gradeOrTrack)

	const gamificationInput: SettingsGamificationInput = {
		summary: EMPTY_PROGRESS_VIEW_DATA.summary,
		mastery: [],
		leaderboard: [],
		mistakeQueue: [],
		profile
	}
	if (xpCounters !== undefined) {
		gamificationInput.xpCounters = xpCounters
	}
	const gamification = computeStudentGamificationState(
		gamificationInput,
		locale
	)
	const identityBadge = formatAcademicIdentityBadge(
		profile,
		gamification.level,
		locale
	)

	const catalogTopics = Array.from(
		new Map(
			availableCatalogPacks.map((pack) => [
				pack.topicSlug,
				{
					topicSlug: pack.topicSlug,
					title: pack.title,
					subject: pack.subject
				}
			])
		).values()
	)

	const selectableProfileSubjects = profile.focusSubjects.filter(
		isSelectableStemSubject
	)

	const initialPreferencesValues: LearningPreferencesFormValues = {
		gradeOrTrack: profile.gradeOrTrack,
		focusSubjects:
			selectableProfileSubjects.length > 0
				? [...selectableProfileSubjects]
				: ["math"],
		focusedTopicSlugs: [...(profile.focusedTopicSlugs ?? [])],
		preferredDifficulty: profile.preferredDifficulty ?? "all",
		preferProfileFilterOnHome: profile.preferProfileFilterOnHome ?? true
	}

	const preferencesForm = useForm({
		defaultValues: initialPreferencesValues,
		onSubmit: ({ value }) => {
			const cleanSubjects: ReadonlyArray<Subject> =
				value.focusSubjects.length > 0 ? value.focusSubjects : ["math"]
			if (onSaveLearningPreferences !== undefined) {
				onSaveLearningPreferences({
					gradeOrTrack: value.gradeOrTrack,
					focusSubjects: cleanSubjects,
					focusedTopicSlugs: value.focusedTopicSlugs,
					preferredDifficulty: value.preferredDifficulty,
					preferProfileFilterOnHome: value.preferProfileFilterOnHome
				})
			} else {
				onSaveAcademicProfile({
					displayName: draftName.trim() || profile.displayName,
					gradeOrTrack: value.gradeOrTrack,
					schoolName: draftSchool.trim(),
					focusSubjects: cleanSubjects,
					focusedTopicSlugs: value.focusedTopicSlugs,
					preferredDifficulty: value.preferredDifficulty,
					preferProfileFilterOnHome: value.preferProfileFilterOnHome
				})
			}
			setProfileStatusMessage(
				t.settings.preferencesSavedStatusFormat(
					formatGradeOrTrackLabel(value.gradeOrTrack, locale),
					cleanSubjects.map((s) => formatSubjectLabel(s, locale)).join(", ")
				)
			)
		}
	})

	const activeProfileSubjects: ReadonlyArray<Subject> =
		selectableProfileSubjects.length > 0 ? selectableProfileSubjects : ["math"]

	return (
		<section
			aria-label={t.settings.sectionAria}
			data-slot="user-settings-screen"
			className="mx-auto w-full space-y-8 py-2"
		>
			<header className="space-y-2">
				<h1 className="text-2xl font-bold tracking-tight">
					{t.settings.heading}
				</h1>
				<p className="text-sm text-muted-foreground">{t.settings.subheading}</p>
			</header>

			{profileStatusMessage !== null ? (
				<div
					role="status"
					data-slot="academic-profile-saved-banner"
					className="rounded border-2 border-primary-border/50 bg-primary/10 px-4 py-3 text-xs font-semibold text-foreground"
				>
					{profileStatusMessage}
				</div>
			) : null}

			{isGuest ? (
				<Card data-slot="guest-account-card">
					<CardHeader className="flex flex-wrap items-center justify-between gap-4">
						<div className="flex items-center gap-4">
							<Avatar className="size-12">
								<Avatar.Fallback className="text-sm font-bold">
									{t.settings.guestAvatarInitials}
								</Avatar.Fallback>
							</Avatar>
							<div className="space-y-1.5">
								<div className="flex flex-wrap items-center gap-2">
									<CardTitle>{t.settings.guestCardTitle}</CardTitle>
									<Badge variant="outline" data-slot="settings-guest-badge">
										{t.settings.guestNoProfileBadge}
									</Badge>
								</div>
								<CardDescription>
									{t.settings.guestCardDescription}
								</CardDescription>
							</div>
						</div>

						{onOpenLogin !== undefined ? (
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="settings-login-cta-button"
								onClick={onOpenLogin}
							>
								{t.settings.guestLoginButton}
							</Button>
						) : null}
					</CardHeader>
				</Card>
			) : (
				<Card data-slot="authenticated-account-card">
					<CardHeader className="flex flex-wrap items-center justify-between gap-4">
						<div className="flex items-center gap-4">
							<DressedAvatar
								displayName={profile.displayName}
								frameId={gamification.activeFrameId}
								accessoryId={gamification.activeAccessoryId}
								pinnedBadgeId={gamification.activePinnedBadgeId}
								size="md"
							/>
							<div className="space-y-1.5">
								<div className="flex flex-wrap items-center gap-2">
									<CardTitle>{profile.displayName}</CardTitle>
									<Badge
										variant={
											profile.accountRole === "teacher" &&
											profile.teacherVerificationStatus === "verified"
												? "default"
												: "secondary"
										}
										data-slot="settings-identity-badge"
									>
										{identityBadge}
									</Badge>
									<Badge variant="outline">
										{gamification.totalXp} XP •{" "}
										{gamification.unlockedBadgeCount}/
										{gamification.badges.length} {t.settings.badgesSuffix}
									</Badge>
								</div>
								<CardDescription>
									{profile.email.length > 0 ? `${profile.email} • ` : ""}
									{t.settings.authenticatedDescription}
								</CardDescription>
							</div>
						</div>

						<div className="flex flex-wrap items-center gap-2.5">
							{onOpenOnboarding !== undefined ? (
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="settings-reopen-onboarding-button"
									onClick={onOpenOnboarding}
								>
									{t.settings.reopenOnboardingButton}
								</Button>
							) : null}
							{onSignOut !== undefined ? (
								<Button
									type="button"
									size="xs"
									variant="secondary"
									data-slot="settings-signout-button"
									onClick={() => setIsSignOutDialogOpen(true)}
								>
									{t.settings.signOutButton}
								</Button>
							) : null}
						</div>
					</CardHeader>
					<CardContent className="space-y-6">
						<Separator />
						<div
							className="space-y-5"
							data-slot="academic-profile-settings-card"
						>
							<div className="grid gap-5 sm:grid-cols-2">
								<div className="space-y-2">
									<label
										htmlFor="settings-profile-name"
										className="text-xs font-semibold text-foreground"
									>
										{t.settings.displayNameLabel}
									</label>
									<Input
										id="settings-profile-name"
										data-slot="profile-display-name-input"
										value={draftName}
										onChange={(e) => setDraftName(e.currentTarget.value)}
										placeholder={t.settings.displayNamePlaceholder}
									/>
								</div>

								<div className="space-y-2">
									<label
										htmlFor="settings-profile-school"
										className="text-xs font-semibold text-foreground"
									>
										{t.settings.schoolLabel}
									</label>
									<VirtualizedSchoolCombobox
										id="settings-profile-school"
										inputDataSlot="profile-school-input"
										value={draftSchool}
										onValueChange={setDraftSchool}
										gradeOrTrack={profile.gradeOrTrack}
										locale={locale}
										placeholder={t.settings.schoolPlaceholder}
									/>
								</div>
							</div>

							{profile.accountRole !== "teacher" ? (
								<div className="min-w-0 space-y-2">
									<label
										htmlFor="settings-profile-target-school"
										className="text-xs font-semibold text-foreground"
									>
										{t.settings.targetSchoolLabel}
									</label>
									{targetPickerMode.kind === "k12_catalog" ? (
										<VirtualizedSchoolCombobox
											id="settings-profile-target-school"
											inputDataSlot="profile-target-school-input"
											value={draftTargetSchool}
											onValueChange={setDraftTargetSchool}
											stageFilter={targetPickerMode.targetStage}
											locale={locale}
											placeholder={
												targetPickerMode.targetStage === "middle"
													? t.settings.targetSchoolPlaceholderMiddle
													: t.settings.targetSchoolPlaceholderHigh
											}
										/>
									) : (
										<Input
											id="settings-profile-target-school"
											data-slot="profile-target-school-input"
											value={draftTargetSchool}
											onChange={(e) =>
												setDraftTargetSchool(e.currentTarget.value)
											}
											placeholder={t.settings.targetSchoolPlaceholderUniversity}
										/>
									)}
								</div>
							) : null}

							<div className="flex justify-end">
								<Button
									type="button"
									size="sm"
									variant="default"
									data-slot="save-academic-profile-button"
									onClick={() => {
										const cleanName = draftName.trim() || profile.displayName
										const cleanSchool = draftSchool.trim()
										const nextProfilePatch: MutableSaveAcademicProfilePatch = {
											displayName: cleanName,
											gradeOrTrack: profile.gradeOrTrack,
											schoolName: cleanSchool,
											focusSubjects: activeProfileSubjects
										}
										if (profile.accountRole !== "teacher") {
											nextProfilePatch.targetSchoolName =
												draftTargetSchool.trim()
										}
										onSaveAcademicProfile(nextProfilePatch)
										setProfileStatusMessage(
											t.settings.savedAcademicStatusFormat(
												cleanName,
												formatGradeOrTrackLabel(profile.gradeOrTrack, locale),
												cleanSchool
											)
										)
									}}
								>
									{t.settings.saveAcademicButton}
								</Button>
							</div>
						</div>

						<Separator />

						<details
							open={
								profile.accountRole === "teacher" ||
								profile.teacherVerificationStatus !== "none"
							}
							className="rounded border border-border bg-muted/15 p-3.5"
						>
							<summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-xs font-semibold text-foreground select-none">
								<span>{t.settings.teacherDisclosureSummary}</span>
								<Badge
									variant={
										profile.teacherVerificationStatus === "verified"
											? "default"
											: "outline"
									}
									data-slot="teacher-verification-status-badge"
								>
									{formatTeacherVerificationBadgeText(
										profile.teacherVerificationStatus,
										t.settings
									)}
								</Badge>
							</summary>
							<div
								className="mt-4 space-y-5"
								data-slot="teacher-verification-settings-card"
							>
								<p className="text-xs leading-relaxed text-muted-foreground">
									{t.settings.teacherCardDescription}
								</p>
								<div className="grid gap-5 sm:grid-cols-2">
									<div className="space-y-2">
										<label
											htmlFor="settings-teacher-email"
											className="text-xs font-semibold text-foreground"
										>
											{t.settings.teacherEmailLabel}
										</label>
										<Input
											id="settings-teacher-email"
											data-slot="teacher-email-input"
											value={draftTeacherEmail}
											onChange={(e) =>
												setDraftTeacherEmail(e.currentTarget.value)
											}
											placeholder={t.settings.teacherEmailPlaceholder}
										/>
									</div>

									<div className="space-y-2">
										<label
											htmlFor="settings-teacher-credential"
											className="text-xs font-semibold text-foreground"
										>
											{t.settings.teacherCredentialLabel}
										</label>
										<Input
											id="settings-teacher-credential"
											data-slot="teacher-credential-input"
											value={draftCredentialNote}
											onChange={(e) =>
												setDraftCredentialNote(e.currentTarget.value)
											}
											placeholder={t.settings.teacherCredentialPlaceholder}
										/>
									</div>
								</div>

								<div className="flex flex-wrap items-center justify-between gap-4 pt-1">
									<span className="text-xs text-muted-foreground">
										{t.settings.teacherEndorsementHint}
									</span>
									<Button
										type="button"
										size="sm"
										variant="secondary"
										data-slot="submit-teacher-verification-button"
										onClick={() => {
											const cleanName = draftName.trim() || profile.displayName
											const cleanEmail =
												draftTeacherEmail.trim() || profile.email
											const cleanSchool =
												draftSchool.trim() || profile.schoolName
											const cleanCredential =
												draftCredentialNote.trim() ||
												t.settings.teacherDefaultCredentialNote
											onSubmitTeacherVerification({
												displayName: cleanName,
												email: cleanEmail,
												schoolName: cleanSchool,
												focusSubjects: activeProfileSubjects,
												credentialNote: cleanCredential
											})
											setProfileStatusMessage(
												t.settings.teacherSubmittedStatusFormat(cleanName)
											)
										}}
									>
										{t.settings.teacherSubmitButton}
									</Button>
								</div>
							</div>
						</details>
					</CardContent>
				</Card>
			)}

			<Card data-slot="learning-preferences-settings-card">
				<CardHeader>
					<CardTitle>{t.settings.preferencesCardTitle}</CardTitle>
					<CardDescription>
						{t.settings.preferencesCardDescription}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-6">
					<form
						data-slot="learning-preferences-tanstack-form"
						noValidate
						onSubmit={(e) => {
							e.preventDefault()
							e.stopPropagation()
							void preferencesForm.handleSubmit()
						}}
						className="space-y-6"
					>
						<Separator />
						<div className="grid gap-5 sm:grid-cols-2">
							<preferencesForm.Field name="gradeOrTrack">
								{(field) => (
									<div className="space-y-2">
										<label
											htmlFor="settings-pref-grade-select"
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
												id="settings-pref-grade-select"
												data-slot="preferences-grade-select"
												aria-label={t.learnHero.gradeLabel}
												className="w-full"
											>
												<Select.Value>
													{formatGradeOrTrackLabel(field.state.value, locale)}
												</Select.Value>
												<Select.Icon />
											</Select.Trigger>
											<Select.Portal>
												<Select.Positioner>
													<Select.Popup>
														<Select.List>
															{ALL_STUDENT_GRADE_TRACKS.map((grade) => (
																<Select.Item key={grade} value={grade}>
																	<Select.ItemText>
																		{formatGradeOrTrackLabel(grade, locale)}
																	</Select.ItemText>
																	<Select.ItemIndicator>✓</Select.ItemIndicator>
																</Select.Item>
															))}
														</Select.List>
													</Select.Popup>
												</Select.Positioner>
											</Select.Portal>
										</Select.Root>
									</div>
								)}
							</preferencesForm.Field>

							<preferencesForm.Field name="preferredDifficulty">
								{(field) => (
									<div className="space-y-2">
										<label
											htmlFor="settings-pref-difficulty-select"
											className="text-xs font-semibold text-foreground"
										>
											{t.learnHero.difficultyLabel}
										</label>
										<Select.Root
											value={field.state.value}
											onValueChange={(nextDiff) => {
												if (
													nextDiff === "all" ||
													nextDiff === "basic" ||
													nextDiff === "intermediate" ||
													nextDiff === "advanced"
												) {
													field.handleChange(nextDiff)
												}
											}}
										>
											<Select.Trigger
												id="settings-pref-difficulty-select"
												data-slot="preferences-difficulty-select"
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
																<Select.ItemIndicator>✓</Select.ItemIndicator>
															</Select.Item>
															<Select.Item value="basic">
																<Select.ItemText>
																	{t.learnHero.difficultyBasic}
																</Select.ItemText>
																<Select.ItemIndicator>✓</Select.ItemIndicator>
															</Select.Item>
															<Select.Item value="intermediate">
																<Select.ItemText>
																	{t.learnHero.difficultyIntermediate}
																</Select.ItemText>
																<Select.ItemIndicator>✓</Select.ItemIndicator>
															</Select.Item>
															<Select.Item value="advanced">
																<Select.ItemText>
																	{t.learnHero.difficultyAdvanced}
																</Select.ItemText>
																<Select.ItemIndicator>✓</Select.ItemIndicator>
															</Select.Item>
														</Select.List>
													</Select.Popup>
												</Select.Positioner>
											</Select.Portal>
										</Select.Root>
									</div>
								)}
							</preferencesForm.Field>
						</div>

						<preferencesForm.Field name="focusSubjects">
							{(field) => (
								<div className="space-y-2.5">
									<span className="text-xs font-semibold text-foreground">
										{t.learnHero.subjectsLabel}
									</span>
									<div className="flex flex-wrap gap-2">
										{PROFILE_FOCUS_SUBJECTS.map((subj) => {
											const isSelected = field.state.value.includes(subj)
											return (
												<Button
													key={subj}
													type="button"
													size="xs"
													data-slot="preferences-subject-toggle"
													variant={isSelected ? "default" : "secondary"}
													className="gap-1.5"
													onClick={() => {
														const next = isSelected
															? field.state.value.length > 1
																? field.state.value.filter(
																		(item) => item !== subj
																	)
																: field.state.value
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
						</preferencesForm.Field>

						{catalogTopics.length > 0 ? (
							<preferencesForm.Field name="focusedTopicSlugs">
								{(field) => (
									<div className="space-y-2.5">
										<span className="text-xs font-semibold text-foreground">
											{t.learnHero.topicsLabel}
										</span>
										<div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto rounded bg-muted/25 p-3.5">
											{catalogTopics.map((topic) => {
												const isSelected = field.state.value.includes(
													topic.topicSlug
												)
												return (
													<Button
														key={topic.topicSlug}
														type="button"
														size="xs"
														data-slot="preferences-topic-toggle"
														variant={isSelected ? "default" : "secondary"}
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
							</preferencesForm.Field>
						) : null}

						<Separator />

						<div className="flex flex-wrap items-center justify-between gap-4">
							<preferencesForm.Field name="preferProfileFilterOnHome">
								{(field) => (
									<label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-foreground">
										<Switch
											data-slot="preferences-home-default-switch"
											checked={field.state.value}
											onCheckedChange={(checked) =>
												field.handleChange(Boolean(checked))
											}
										/>
										<span>{t.settings.preferencesAutoApplyLabel}</span>
									</label>
								)}
							</preferencesForm.Field>

							<Button
								type="submit"
								size="sm"
								variant="default"
								data-slot="save-learning-preferences-button"
							>
								{t.settings.preferencesSaveButton}
							</Button>
						</div>
					</form>

					<Separator />

					<div
						data-slot="settings-birthday-section"
						className="flex flex-wrap items-center justify-between gap-4"
					>
						<div className="space-y-1">
							<p className="text-xs font-semibold text-foreground">
								{t.settings.birthDateLabel}
							</p>
							<p className="text-xs text-muted-foreground">
								{t.settings.birthDateHelper}
							</p>
						</div>
						<div className="w-full sm:w-64">
							<DatePicker
								dataSlot="settings-birth-date-picker"
								ariaLabel={t.settings.birthDateLabel}
								placeholder={t.settings.birthDatePlaceholder}
								clearLabel={t.settings.birthDateClearAria}
								locale={calendarConfig.intlLocale}
								formatDisplayDate={calendarConfig.formatDisplayDate}
								weekStartsOn={1}
								fixedWeeks
								captionLayout="dropdown"
								startMonth={resolveCalendarYearRangeBounds("birth_date").startMonth}
								endMonth={resolveCalendarYearRangeBounds("birth_date").endMonth}
								reverseYears={resolveCalendarYearRangeBounds("birth_date").reverseYears}
								formatters={calendarConfig.formatters}
								labels={calendarConfig.labels}
								value={
									profile.birthDate !== undefined
										? isoDateToLocalDate(profile.birthDate)
										: undefined
								}
								onChange={(nextDate) => {
									onSaveBirthDate?.(
										nextDate !== undefined
											? localDateToIsoDate(nextDate)
											: undefined
									)
								}}
							/>
						</div>
					</div>
				</CardContent>
			</Card>

			<Card data-slot="appearance-and-byok-settings-card">
				<CardHeader>
					<CardTitle>{t.settings.appearanceCardTitle}</CardTitle>
					<CardDescription>
						{t.settings.appearanceCardDescription}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-6">
					<Separator />

					<div className="flex flex-wrap items-center justify-between gap-4">
						<div className="space-y-1">
							<p className="text-sm font-semibold text-foreground">
								{t.nav.themeLabel}
							</p>
							<p className="text-xs text-muted-foreground">
								{t.settings.themeDescription}
							</p>
						</div>
						<ButtonGroup aria-label={t.nav.themeLabel}>
							<Button
								type="button"
								size="xs"
								variant={theme === "light" ? "default" : "secondary"}
								onClick={() => onSelectTheme("light")}
							>
								{t.nav.lightLabel}
							</Button>
							<Button
								type="button"
								size="xs"
								variant={theme === "dark" ? "default" : "secondary"}
								onClick={() => onSelectTheme("dark")}
							>
								{t.nav.darkLabel}
							</Button>
							<Button
								type="button"
								size="xs"
								variant={theme === "system" ? "default" : "secondary"}
								onClick={() => onSelectTheme("system")}
							>
								{t.nav.systemLabel}
							</Button>
						</ButtonGroup>
					</div>

					<Separator />

					<div className="flex flex-wrap items-center justify-between gap-4">
						<div className="space-y-1">
							<p className="text-sm font-semibold text-foreground">
								{t.nav.languageLabel}
							</p>
							<p className="text-xs text-muted-foreground">
								{t.settings.languageDescription}
							</p>
						</div>
						<ButtonGroup aria-label={t.nav.languageLabel}>
							<Button
								type="button"
								size="xs"
								variant={locale === "vi" ? "default" : "secondary"}
								onClick={() => onSelectLocale("vi")}
							>
								VI • {t.nav.viLabel}
							</Button>
							<Button
								type="button"
								size="xs"
								variant={locale === "en" ? "default" : "secondary"}
								onClick={() => onSelectLocale("en")}
							>
								EN • {t.nav.enLabel}
							</Button>
						</ButtonGroup>
					</div>

					<Separator />

					<div className="flex flex-wrap items-center justify-between gap-4">
						<div className="space-y-1">
							<p className="text-sm font-semibold text-foreground">
								{t.byok.title}
							</p>
							<p className="text-xs text-muted-foreground">
								{t.byok.description}
							</p>
						</div>
						<Button
							type="button"
							size="sm"
							variant="secondary"
							data-slot="settings-open-ai-setup-button"
							onClick={onOpenByokDrawer}
						>
							{t.nav.byok}
						</Button>
					</div>
				</CardContent>
			</Card>

			{onSignOut !== undefined ? (
				<ConfirmAlertDialog
					open={isSignOutDialogOpen}
					onOpenChange={setIsSignOutDialogOpen}
					title={t.settings.signOutConfirmTitle}
					description={t.settings.signOutConfirmDescription}
					cancelLabel={t.settings.signOutCancelAction}
					confirmLabel={t.settings.signOutConfirmAction}
					confirmVariant="destructive"
					agentConfirm="Signs out of the student account and clears stored AI Tutor keys"
					onConfirm={() => {
						onSignOut()
					}}
				/>
			) : null}
		</section>
	)
}
