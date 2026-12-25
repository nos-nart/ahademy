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
import { Effect, Result } from "effect"
import { Atom } from "effect/reactivity"
import { Camera, Loader2, Trash2 } from "lucide-react"
import {
	type ChangeEvent,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState
} from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import type { AuthApiError } from "../../shared/auth-client"
import {
	createLocalizedCalendarConfig,
	isoDateToLocalDate,
	localDateToIsoDate,
	resolveCalendarYearRangeBounds
} from "../../shared/calendar-locale"
import {
	type AvatarPrepareError,
	type PreparedAvatarUpload,
	prepareAvatarUploadEffect,
	revokeObjectUrlSafe
} from "../../shared/file-import"
import { DressedAvatar } from "../progress/AvatarDressingAndBadges"
import { EMPTY_PROGRESS_VIEW_DATA } from "../progress/atoms"
import type { AuthProfileSyncResult, AvatarSyncResult } from "./atoms"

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
	targetSchoolName?: string | null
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

interface CatalogTopicOption {
	readonly topicSlug: string
	readonly title: string
	readonly subject: Subject
}

function computeSettingsGamification(
	profile: UserAcademicProfile,
	xpCounters: XpActivityCounterState | undefined,
	locale: AhademyLocale
) {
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
	return { gamification, identityBadge }
}

function extractCatalogTopics(
	availableCatalogPacks: ReadonlyArray<ConceptPack>
): ReadonlyArray<CatalogTopicOption> {
	return Array.from(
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
}

function buildInitialPreferencesValues(
	profile: UserAcademicProfile,
	activeProfileSubjects: ReadonlyArray<Subject>
): LearningPreferencesFormValues {
	return {
		gradeOrTrack: profile.gradeOrTrack,
		focusSubjects: [...activeProfileSubjects],
		focusedTopicSlugs: [...(profile.focusedTopicSlugs ?? [])],
		preferredDifficulty: profile.preferredDifficulty ?? "all",
		preferProfileFilterOnHome: profile.preferProfileFilterOnHome ?? true
	}
}

function resolveDifficultyLabel(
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

function isDifficultyFilter(
	value: string | null
): value is ConceptSearchDifficultyFilter {
	return (
		value === "all" ||
		value === "basic" ||
		value === "intermediate" ||
		value === "advanced"
	)
}

function buildAcademicProfilePatch(input: {
	readonly draftName: string
	readonly draftSchool: string
	readonly draftTargetSchool: string
	readonly profile: UserAcademicProfile
	readonly activeProfileSubjects: ReadonlyArray<Subject>
}): {
	readonly cleanName: string
	readonly cleanSchool: string
	readonly patch: MutableSaveAcademicProfilePatch
} {
	const cleanName = input.draftName.trim() || input.profile.displayName
	const cleanSchool = input.draftSchool.trim()
	const patch: MutableSaveAcademicProfilePatch = {
		displayName: cleanName,
		gradeOrTrack: input.profile.gradeOrTrack,
		schoolName: cleanSchool,
		focusSubjects: input.activeProfileSubjects
	}
	if (input.profile.accountRole !== "teacher") {
		const trimmedTarget = input.draftTargetSchool.trim()
		patch.targetSchoolName = trimmedTarget.length > 0 ? trimmedTarget : null
	}
	return { cleanName, cleanSchool, patch }
}

function togglePreferenceSubject(
	current: ReadonlyArray<Subject>,
	subj: Subject
): Array<Subject> {
	if (!current.includes(subj)) {
		return [...current, subj]
	}
	return current.length > 1
		? current.filter((item) => item !== subj)
		: [...current]
}

function togglePreferenceTopicSlug(
	current: ReadonlyArray<string>,
	topicSlug: string
): Array<string> {
	return current.includes(topicSlug)
		? current.filter((item) => item !== topicSlug)
		: [...current, topicSlug]
}

interface AcademicProfileSavePatch {
	readonly displayName: string
	readonly gradeOrTrack: StudentGradeTrack
	readonly schoolName: string
	readonly targetSchoolName?: string | null | undefined
	readonly focusSubjects: ReadonlyArray<Subject>
	readonly focusedTopicSlugs?: ReadonlyArray<string> | undefined
	readonly preferredDifficulty?: ConceptSearchDifficultyFilter | undefined
	readonly preferProfileFilterOnHome?: boolean | undefined
}

interface LearningPreferencesSavePatch {
	readonly gradeOrTrack: StudentGradeTrack
	readonly focusSubjects: ReadonlyArray<Subject>
	readonly focusedTopicSlugs: ReadonlyArray<string>
	readonly preferredDifficulty: ConceptSearchDifficultyFilter
	readonly preferProfileFilterOnHome: boolean
}

interface ProfileStatusNotice {
	readonly kind: "success" | "error"
	readonly message: string
}

type ProfileSaveHandlerResult = void | Promise<AuthProfileSyncResult | undefined>

function isPromiseLike<T>(
	value: T | PromiseLike<T> | void | undefined
): value is PromiseLike<T> {
	return (
		typeof value === "object" &&
		value !== null &&
		"then" in value &&
		typeof value.then === "function"
	)
}

function formatProfileSyncErrorMessage(
	error: AuthApiError,
	authMessages: I18nMessages["auth"]
): string {
	const codeUpper = error.code.toUpperCase()
	if (
		error.status === 0 ||
		codeUpper === "NETWORK_ERROR" ||
		codeUpper === "FETCH_UNAVAILABLE"
	) {
		return authMessages.errorNetwork
	}
	if (error.status === 401 || codeUpper === "UNAUTHORIZED") {
		return authMessages.errorInvalidCredentials
	}
	const trimmed = error.message.trim()
	if (
		trimmed.length === 0 ||
		trimmed.startsWith("{") ||
		trimmed.startsWith("<")
	) {
		return authMessages.errorGeneric
	}
	return trimmed
}

function formatAvatarPrepareErrorMessage(
	error: AvatarPrepareError,
	settings: I18nMessages["settings"]
): string {
	switch (error.code) {
		case "EMPTY_FILE":
			return settings.avatarErrorEmpty
		case "FILE_TOO_LARGE":
			return settings.avatarErrorTooLarge
		case "UNSUPPORTED_TYPE":
			return settings.avatarErrorUnsupportedType
		case "DECODE_FAILED":
		case "READ_FAILED":
			return settings.avatarErrorDecodeFailed
	}
}

function formatAvatarSyncErrorMessage(
	error: AuthApiError,
	settings: I18nMessages["settings"],
	authMessages: I18nMessages["auth"]
): string {
	const codeUpper = error.code.toUpperCase()
	if (
		error.status === 413 ||
		codeUpper === "AVATAR_TOO_LARGE" ||
		codeUpper === "PAYLOAD_TOO_LARGE"
	) {
		return settings.avatarErrorTooLarge
	}
	if (
		error.status === 415 ||
		codeUpper === "UNSUPPORTED_AVATAR_TYPE" ||
		codeUpper === "UNSUPPORTED_MEDIA_TYPE"
	) {
		return settings.avatarErrorUnsupportedType
	}
	if (
		error.status === 503 ||
		codeUpper === "AVATAR_STORAGE_UNAVAILABLE" ||
		codeUpper === "SERVICE_UNAVAILABLE"
	) {
		return settings.avatarErrorStorageUnavailable
	}
	return formatProfileSyncErrorMessage(error, authMessages)
}

function useLearningPreferencesForm({
	locale,
	profile,
	activeProfileSubjects,
	draftName,
	draftSchool,
	settingsMessages,
	authMessages,
	onSaveLearningPreferences,
	onSaveAcademicProfile,
	setProfileStatusMessage
}: {
	readonly locale: AhademyLocale
	readonly profile: UserAcademicProfile
	readonly activeProfileSubjects: ReadonlyArray<Subject>
	readonly draftName: string
	readonly draftSchool: string
	readonly settingsMessages: I18nMessages["settings"]
	readonly authMessages: I18nMessages["auth"]
	readonly onSaveLearningPreferences:
		| ((patch: LearningPreferencesSavePatch) => ProfileSaveHandlerResult)
		| undefined
	readonly onSaveAcademicProfile: (
		patch: AcademicProfileSavePatch
	) => ProfileSaveHandlerResult
	readonly setProfileStatusMessage: (
		message: ProfileStatusNotice | null
	) => void
}) {
	const form = useForm({
		defaultValues: buildInitialPreferencesValues(
			profile,
			activeProfileSubjects
		),
		onSubmit: async ({ value }) => {
			const cleanSubjects: ReadonlyArray<Subject> =
				value.focusSubjects.length > 0 ? value.focusSubjects : ["math"]
			const maybePromise =
				onSaveLearningPreferences !== undefined
					? onSaveLearningPreferences({
							gradeOrTrack: value.gradeOrTrack,
							focusSubjects: cleanSubjects,
							focusedTopicSlugs: value.focusedTopicSlugs,
							preferredDifficulty: value.preferredDifficulty,
							preferProfileFilterOnHome: value.preferProfileFilterOnHome
						})
					: onSaveAcademicProfile({
							displayName: draftName.trim() || profile.displayName,
							gradeOrTrack: value.gradeOrTrack,
							schoolName: draftSchool.trim(),
							focusSubjects: cleanSubjects,
							focusedTopicSlugs: value.focusedTopicSlugs,
							preferredDifficulty: value.preferredDifficulty,
							preferProfileFilterOnHome: value.preferProfileFilterOnHome
						})
			if (isPromiseLike(maybePromise)) {
				const syncResult = await maybePromise
				if (syncResult !== undefined && !syncResult.ok) {
					setProfileStatusMessage({
						kind: "error",
						message: formatProfileSyncErrorMessage(
							syncResult.error,
							authMessages
						)
					})
					return
				}
			}
			setProfileStatusMessage({
				kind: "success",
				message: settingsMessages.preferencesSavedStatusFormat(
					formatGradeOrTrackLabel(value.gradeOrTrack, locale),
					cleanSubjects.map((s) => formatSubjectLabel(s, locale)).join(", ")
				)
			})
		}
	})

	const preferencesSyncKey = [
		profile.userId,
		profile.gradeOrTrack,
		activeProfileSubjects.join(","),
		(profile.focusedTopicSlugs ?? []).join(","),
		profile.preferredDifficulty ?? "all",
		String(profile.preferProfileFilterOnHome ?? true)
	].join("|")
	const prevSyncKeyRef = useRef(preferencesSyncKey)
	useLayoutEffect(() => {
		if (prevSyncKeyRef.current !== preferencesSyncKey) {
			prevSyncKeyRef.current = preferencesSyncKey
			form.reset(
				buildInitialPreferencesValues(profile, activeProfileSubjects)
			)
		}
	}, [preferencesSyncKey, form, profile, activeProfileSubjects])

	return form
}

type LearningPreferencesFormApi = ReturnType<typeof useLearningPreferencesForm>

function GuestAccountCard({
	settings,
	onOpenLogin
}: {
	readonly settings: I18nMessages["settings"]
	readonly onOpenLogin: (() => void) | undefined
}) {
	return (
		<Card data-slot="guest-account-card">
			<CardHeader className="flex flex-wrap items-center justify-between gap-4">
				<div className="flex items-center gap-4">
					<Avatar className="size-12">
						<Avatar.Fallback className="text-sm font-bold">
							{settings.guestAvatarInitials}
						</Avatar.Fallback>
					</Avatar>
					<div className="space-y-1.5">
						<div className="flex flex-wrap items-center gap-2">
							<CardTitle>{settings.guestCardTitle}</CardTitle>
							<Badge variant="outline" data-slot="settings-guest-badge">
								{settings.guestNoProfileBadge}
							</Badge>
						</div>
						<CardDescription>{settings.guestCardDescription}</CardDescription>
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
						{settings.guestLoginButton}
					</Button>
				) : null}
			</CardHeader>
		</Card>
	)
}

function AuthenticatedAccountHeader({
	profile,
	effectiveAvatarUrl,
	gamification,
	identityBadge,
	settings,
	authMessages,
	onUploadAvatar,
	onRemoveAvatar,
	setProfileStatusMessage,
	onOpenOnboarding,
	onRequestSignOut
}: {
	readonly profile: UserAcademicProfile
	readonly effectiveAvatarUrl: string | undefined
	readonly gamification: ReturnType<typeof computeStudentGamificationState>
	readonly identityBadge: string
	readonly settings: I18nMessages["settings"]
	readonly authMessages: I18nMessages["auth"]
	readonly onUploadAvatar:
		| ((prepared: PreparedAvatarUpload) => Promise<AvatarSyncResult>)
		| undefined
	readonly onRemoveAvatar: (() => Promise<AvatarSyncResult>) | undefined
	readonly setProfileStatusMessage: (
		message: ProfileStatusNotice | null
	) => void
	readonly onOpenOnboarding: (() => void) | undefined
	readonly onRequestSignOut: (() => void) | undefined
}) {
	const fileInputRef = useRef<HTMLInputElement | null>(null)
	const avatarActionStateAtom = useMemo(
		() => Atom.make<"idle" | "uploading" | "removing">("idle"),
		[profile.userId]
	)
	const avatarActionState = useAtomValue(avatarActionStateAtom)
	const setAvatarActionState = useAtomSet(avatarActionStateAtom)
	const isAvatarBusy = avatarActionState !== "idle"
	const hasPersistedAvatar = profile.avatarUrl !== undefined
	const isMountedRef = useRef(true)
	const activeUserIdRef = useRef(profile.userId)
	activeUserIdRef.current = profile.userId
	useEffect(() => {
		isMountedRef.current = true
		return () => {
			isMountedRef.current = false
		}
	}, [])

	const handleAvatarFileSelected = async (file: File) => {
		if (onUploadAvatar === undefined || isAvatarBusy) {
			return
		}
		const startUserId = profile.userId
		setAvatarActionState("uploading")
		try {
			const preparedResult = await Effect.runPromise(
				Effect.result(prepareAvatarUploadEffect(file))
			)
			if (!isMountedRef.current || activeUserIdRef.current !== startUserId) {
				if (Result.isSuccess(preparedResult)) {
					revokeObjectUrlSafe(preparedResult.success.previewObjectUrl)
				}
				return
			}
			if (Result.isFailure(preparedResult)) {
				setProfileStatusMessage({
					kind: "error",
					message: formatAvatarPrepareErrorMessage(
						preparedResult.failure,
						settings
					)
				})
				return
			}
			const syncResult = await onUploadAvatar(preparedResult.success)
			if (!isMountedRef.current || activeUserIdRef.current !== startUserId) {
				return
			}
			if (!syncResult.ok) {
				setProfileStatusMessage({
					kind: "error",
					message: formatAvatarSyncErrorMessage(
						syncResult.error,
						settings,
						authMessages
					)
				})
				return
			}
			setProfileStatusMessage({
				kind: "success",
				message: settings.avatarUploadedStatus
			})
		} finally {
			if (isMountedRef.current) {
				setAvatarActionState("idle")
			}
		}
	}

	const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
		const picked = event.currentTarget.files?.[0]
		event.currentTarget.value = ""
		if (picked === undefined) {
			return
		}
		void handleAvatarFileSelected(picked)
	}

	const handleRemoveAvatar = async () => {
		if (onRemoveAvatar === undefined || isAvatarBusy) {
			return
		}
		setAvatarActionState("removing")
		try {
			const syncResult = await onRemoveAvatar()
			if (!syncResult.ok) {
				setProfileStatusMessage({
					kind: "error",
					message: formatAvatarSyncErrorMessage(
						syncResult.error,
						settings,
						authMessages
					)
				})
				return
			}
			setProfileStatusMessage({
				kind: "success",
				message: settings.avatarRemovedStatus
			})
		} finally {
			setAvatarActionState("idle")
		}
	}

	const isVerifiedTeacher =
		profile.accountRole === "teacher" &&
		profile.teacherVerificationStatus === "verified"
	const emailPrefix = profile.email.length > 0 ? `${profile.email} • ` : ""
	const showAvatarControls =
		onUploadAvatar !== undefined ||
		(hasPersistedAvatar && onRemoveAvatar !== undefined)

	return (
		<CardHeader className="flex flex-wrap items-center justify-between gap-4">
			<div className="flex items-center gap-4">
				<DressedAvatar
					displayName={profile.displayName}
					avatarUrl={effectiveAvatarUrl}
					frameId={gamification.activeFrameId}
					accessoryId={gamification.activeAccessoryId}
					pinnedBadgeId={gamification.activePinnedBadgeId}
					size="md"
				/>
				<div className="space-y-1.5">
					<div className="flex flex-wrap items-center gap-2">
						<CardTitle>{profile.displayName}</CardTitle>
						<Badge
							variant={isVerifiedTeacher ? "default" : "secondary"}
							data-slot="settings-identity-badge"
						>
							{identityBadge}
						</Badge>
						<Badge variant="outline">
							{gamification.totalXp} XP • {gamification.unlockedBadgeCount}/
							{gamification.badges.length} {settings.badgesSuffix}
						</Badge>
					</div>
					<CardDescription>
						{emailPrefix}
						{settings.authenticatedDescription}
					</CardDescription>
					{showAvatarControls ? (
						<div
							data-slot="settings-avatar-actions"
							className="flex flex-wrap items-center gap-2 pt-1"
						>
							{onUploadAvatar !== undefined ? (
								<>
									<input
										ref={fileInputRef}
										type="file"
										accept="image/png,image/jpeg,image/webp"
										aria-label={settings.avatarFileInputAria}
										data-slot="profile-avatar-file-input"
										className="sr-only"
										onChange={handleFileInputChange}
									/>
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="settings-avatar-upload-button"
										disabled={isAvatarBusy}
										onClick={() => fileInputRef.current?.click()}
									>
										{avatarActionState === "uploading" ? (
											<Loader2
												className="size-3.5 animate-spin"
												aria-hidden="true"
											/>
										) : (
											<Camera className="size-3.5" aria-hidden="true" />
										)}
										<span>
											{avatarActionState === "uploading"
												? settings.avatarUploadingButton
												: settings.avatarUploadButton}
										</span>
									</Button>
								</>
							) : null}
							{hasPersistedAvatar && onRemoveAvatar !== undefined ? (
								<Button
									type="button"
									size="xs"
									variant="ghost"
									data-slot="settings-avatar-remove-button"
									disabled={isAvatarBusy}
									onClick={() => {
										void handleRemoveAvatar()
									}}
								>
									{avatarActionState === "removing" ? (
										<Loader2
											className="size-3.5 animate-spin"
											aria-hidden="true"
										/>
									) : (
										<Trash2 className="size-3.5" aria-hidden="true" />
									)}
									<span>
										{avatarActionState === "removing"
											? settings.avatarRemovingButton
											: settings.avatarRemoveButton}
									</span>
								</Button>
							) : null}
						</div>
					) : null}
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
						{settings.reopenOnboardingButton}
					</Button>
				) : null}
				{onRequestSignOut !== undefined ? (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="settings-signout-button"
						onClick={onRequestSignOut}
					>
						{settings.signOutButton}
					</Button>
				) : null}
			</div>
		</CardHeader>
	)
}

function TargetSchoolField({
	locale,
	settings,
	gradeOrTrack,
	draftTargetSchool,
	setDraftTargetSchool
}: {
	readonly locale: AhademyLocale
	readonly settings: I18nMessages["settings"]
	readonly gradeOrTrack: StudentGradeTrack
	readonly draftTargetSchool: string
	readonly setDraftTargetSchool: (value: string) => void
}) {
	const targetPickerMode = resolveTargetSchoolPickerMode(gradeOrTrack)
	return (
		<div className="min-w-0 space-y-2">
			<label
				htmlFor="settings-profile-target-school"
				className="text-xs font-semibold text-foreground"
			>
				{settings.targetSchoolLabel}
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
							? settings.targetSchoolPlaceholderMiddle
							: settings.targetSchoolPlaceholderHigh
					}
				/>
			) : (
				<Input
					id="settings-profile-target-school"
					data-slot="profile-target-school-input"
					value={draftTargetSchool}
					onChange={(e) => setDraftTargetSchool(e.currentTarget.value)}
					placeholder={settings.targetSchoolPlaceholderUniversity}
				/>
			)}
		</div>
	)
}

function AcademicProfileSection({
	locale,
	settings,
	authMessages,
	profile,
	draftName,
	setDraftName,
	draftSchool,
	setDraftSchool,
	draftTargetSchool,
	setDraftTargetSchool,
	activeProfileSubjects,
	onSaveAcademicProfile,
	setProfileStatusMessage
}: {
	readonly locale: AhademyLocale
	readonly settings: I18nMessages["settings"]
	readonly authMessages: I18nMessages["auth"]
	readonly profile: UserAcademicProfile
	readonly draftName: string
	readonly setDraftName: (value: string) => void
	readonly draftSchool: string
	readonly setDraftSchool: (value: string) => void
	readonly draftTargetSchool: string
	readonly setDraftTargetSchool: (value: string) => void
	readonly activeProfileSubjects: ReadonlyArray<Subject>
	readonly onSaveAcademicProfile: (
		patch: AcademicProfileSavePatch
	) => ProfileSaveHandlerResult
	readonly setProfileStatusMessage: (
		message: ProfileStatusNotice | null
	) => void
}) {
	const handleSave = async () => {
		const { cleanName, cleanSchool, patch } = buildAcademicProfilePatch({
			draftName,
			draftSchool,
			draftTargetSchool,
			profile,
			activeProfileSubjects
		})
		const maybePromise = onSaveAcademicProfile(patch)
		if (isPromiseLike(maybePromise)) {
			const syncResult = await maybePromise
			if (syncResult !== undefined && !syncResult.ok) {
				setProfileStatusMessage({
					kind: "error",
					message: formatProfileSyncErrorMessage(
						syncResult.error,
						authMessages
					)
				})
				return
			}
		}
		setProfileStatusMessage({
			kind: "success",
			message: settings.savedAcademicStatusFormat(
				cleanName,
				formatGradeOrTrackLabel(profile.gradeOrTrack, locale),
				cleanSchool
			)
		})
	}

	const handleSaveClick = () => {
		void handleSave()
	}

	return (
		<div className="space-y-5" data-slot="academic-profile-settings-card">
			<div className="grid gap-5 sm:grid-cols-2">
				<div className="space-y-2">
					<label
						htmlFor="settings-profile-name"
						className="text-xs font-semibold text-foreground"
					>
						{settings.displayNameLabel}
					</label>
					<Input
						id="settings-profile-name"
						data-slot="profile-display-name-input"
						value={draftName}
						onChange={(e) => setDraftName(e.currentTarget.value)}
						placeholder={settings.displayNamePlaceholder}
					/>
				</div>

				<div className="space-y-2">
					<label
						htmlFor="settings-profile-school"
						className="text-xs font-semibold text-foreground"
					>
						{settings.schoolLabel}
					</label>
					<VirtualizedSchoolCombobox
						id="settings-profile-school"
						inputDataSlot="profile-school-input"
						value={draftSchool}
						onValueChange={setDraftSchool}
						gradeOrTrack={profile.gradeOrTrack}
						locale={locale}
						placeholder={settings.schoolPlaceholder}
					/>
				</div>
			</div>

			{profile.accountRole !== "teacher" ? (
				<TargetSchoolField
					locale={locale}
					settings={settings}
					gradeOrTrack={profile.gradeOrTrack}
					draftTargetSchool={draftTargetSchool}
					setDraftTargetSchool={setDraftTargetSchool}
				/>
			) : null}

			<div className="flex justify-end">
				<Button
					type="button"
					size="sm"
					variant="default"
					data-slot="save-academic-profile-button"
					onClick={handleSaveClick}
				>
					{settings.saveAcademicButton}
				</Button>
			</div>
		</div>
	)
}

function TeacherVerificationSection({
	profile,
	settings,
	draftName,
	draftSchool,
	draftTeacherEmail,
	setDraftTeacherEmail,
	draftCredentialNote,
	setDraftCredentialNote,
	activeProfileSubjects,
	onSubmitTeacherVerification,
	setProfileStatusMessage
}: {
	readonly profile: UserAcademicProfile
	readonly settings: I18nMessages["settings"]
	readonly draftName: string
	readonly draftSchool: string
	readonly draftTeacherEmail: string
	readonly setDraftTeacherEmail: (value: string) => void
	readonly draftCredentialNote: string
	readonly setDraftCredentialNote: (value: string) => void
	readonly activeProfileSubjects: ReadonlyArray<Subject>
	readonly onSubmitTeacherVerification: (input: {
		readonly displayName: string
		readonly email: string
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly credentialNote: string
	}) => void
	readonly setProfileStatusMessage: (
		message: ProfileStatusNotice | null
	) => void
}) {
	const handleSubmitVerification = () => {
		const cleanName = draftName.trim() || profile.displayName
		const cleanEmail = draftTeacherEmail.trim() || profile.email
		const cleanSchool = draftSchool.trim() || profile.schoolName
		const cleanCredential =
			draftCredentialNote.trim() || settings.teacherDefaultCredentialNote
		onSubmitTeacherVerification({
			displayName: cleanName,
			email: cleanEmail,
			schoolName: cleanSchool,
			focusSubjects: activeProfileSubjects,
			credentialNote: cleanCredential
		})
		setProfileStatusMessage({
			kind: "success",
			message: settings.teacherSubmittedStatusFormat(cleanName)
		})
	}

	return (
		<details
			open={
				profile.accountRole === "teacher" ||
				profile.teacherVerificationStatus !== "none"
			}
			className="rounded border border-border bg-muted/15 p-3.5"
		>
			<summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-xs font-semibold text-foreground select-none">
				<span>{settings.teacherDisclosureSummary}</span>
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
						settings
					)}
				</Badge>
			</summary>
			<div
				className="mt-4 space-y-5"
				data-slot="teacher-verification-settings-card"
			>
				<p className="text-xs leading-relaxed text-muted-foreground">
					{settings.teacherCardDescription}
				</p>
				<div className="grid gap-5 sm:grid-cols-2">
					<div className="space-y-2">
						<label
							htmlFor="settings-teacher-email"
							className="text-xs font-semibold text-foreground"
						>
							{settings.teacherEmailLabel}
						</label>
						<Input
							id="settings-teacher-email"
							data-slot="teacher-email-input"
							value={draftTeacherEmail}
							onChange={(e) => setDraftTeacherEmail(e.currentTarget.value)}
							placeholder={settings.teacherEmailPlaceholder}
						/>
					</div>

					<div className="space-y-2">
						<label
							htmlFor="settings-teacher-credential"
							className="text-xs font-semibold text-foreground"
						>
							{settings.teacherCredentialLabel}
						</label>
						<Input
							id="settings-teacher-credential"
							data-slot="teacher-credential-input"
							value={draftCredentialNote}
							onChange={(e) => setDraftCredentialNote(e.currentTarget.value)}
							placeholder={settings.teacherCredentialPlaceholder}
						/>
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-4 pt-1">
					<span className="text-xs text-muted-foreground">
						{settings.teacherEndorsementHint}
					</span>
					<Button
						type="button"
						size="sm"
						variant="secondary"
						data-slot="submit-teacher-verification-button"
						onClick={handleSubmitVerification}
					>
						{settings.teacherSubmitButton}
					</Button>
				</div>
			</div>
		</details>
	)
}

function PreferencesGradeAndDifficultyFields({
	form,
	locale,
	learnHero
}: {
	readonly form: LearningPreferencesFormApi
	readonly locale: AhademyLocale
	readonly learnHero: I18nMessages["learnHero"]
}) {
	return (
		<div className="grid gap-5 sm:grid-cols-2">
			<form.Field name="gradeOrTrack">
				{(field) => (
					<div className="space-y-2">
						<label
							htmlFor="settings-pref-grade-select"
							className="text-xs font-semibold text-foreground"
						>
							{learnHero.gradeLabel}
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
								aria-label={learnHero.gradeLabel}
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
			</form.Field>

			<form.Field name="preferredDifficulty">
				{(field) => (
					<div className="space-y-2">
						<label
							htmlFor="settings-pref-difficulty-select"
							className="text-xs font-semibold text-foreground"
						>
							{learnHero.difficultyLabel}
						</label>
						<Select.Root
							value={field.state.value}
							onValueChange={(nextDiff) => {
								if (isDifficultyFilter(nextDiff)) {
									field.handleChange(nextDiff)
								}
							}}
						>
							<Select.Trigger
								id="settings-pref-difficulty-select"
								data-slot="preferences-difficulty-select"
								aria-label={learnHero.difficultyLabel}
								className="w-full"
							>
								<Select.Value>
									{resolveDifficultyLabel(field.state.value, learnHero)}
								</Select.Value>
								<Select.Icon />
							</Select.Trigger>
							<Select.Portal>
								<Select.Positioner>
									<Select.Popup>
										<Select.List>
											<Select.Item value="all">
												<Select.ItemText>
													{learnHero.difficultyAll}
												</Select.ItemText>
												<Select.ItemIndicator>✓</Select.ItemIndicator>
											</Select.Item>
											<Select.Item value="basic">
												<Select.ItemText>
													{learnHero.difficultyBasic}
												</Select.ItemText>
												<Select.ItemIndicator>✓</Select.ItemIndicator>
											</Select.Item>
											<Select.Item value="intermediate">
												<Select.ItemText>
													{learnHero.difficultyIntermediate}
												</Select.ItemText>
												<Select.ItemIndicator>✓</Select.ItemIndicator>
											</Select.Item>
											<Select.Item value="advanced">
												<Select.ItemText>
													{learnHero.difficultyAdvanced}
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
			</form.Field>
		</div>
	)
}

function PreferencesSubjectsAndTopicsFields({
	form,
	locale,
	catalogTopics,
	learnHero
}: {
	readonly form: LearningPreferencesFormApi
	readonly locale: AhademyLocale
	readonly catalogTopics: ReadonlyArray<CatalogTopicOption>
	readonly learnHero: I18nMessages["learnHero"]
}) {
	return (
		<>
			<form.Field name="focusSubjects">
				{(field) => (
					<div className="space-y-2.5">
						<span className="text-xs font-semibold text-foreground">
							{learnHero.subjectsLabel}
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
										onClick={() =>
											field.handleChange(
												togglePreferenceSubject(field.state.value, subj)
											)
										}
									>
										<SubjectIcon subject={subj} size="xs" />
										<span>{formatSubjectLabel(subj, locale)}</span>
									</Button>
								)
							})}
						</div>
					</div>
				)}
			</form.Field>

			{catalogTopics.length > 0 ? (
				<form.Field name="focusedTopicSlugs">
					{(field) => (
						<div className="space-y-2.5">
							<span className="text-xs font-semibold text-foreground">
								{learnHero.topicsLabel}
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
											onClick={() =>
												field.handleChange(
													togglePreferenceTopicSlug(
														field.state.value,
														topic.topicSlug
													)
												)
											}
										>
											{topic.title}
										</Button>
									)
								})}
							</div>
						</div>
					)}
				</form.Field>
			) : null}
		</>
	)
}

function LearningPreferencesCard({
	locale,
	t,
	calendarConfig,
	profile,
	catalogTopics,
	form,
	onSaveBirthDate
}: {
	readonly locale: AhademyLocale
	readonly t: I18nMessages
	readonly calendarConfig: ReturnType<typeof createLocalizedCalendarConfig>
	readonly profile: UserAcademicProfile
	readonly catalogTopics: ReadonlyArray<CatalogTopicOption>
	readonly form: LearningPreferencesFormApi
	readonly onSaveBirthDate:
		| ((birthDate: IsoDateString | undefined) => void)
		| undefined
}) {
	const birthDateBounds = resolveCalendarYearRangeBounds("birth_date")
	return (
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
						void form.handleSubmit()
					}}
					className="space-y-6"
				>
					<Separator />
					<PreferencesGradeAndDifficultyFields
						form={form}
						locale={locale}
						learnHero={t.learnHero}
					/>
					<PreferencesSubjectsAndTopicsFields
						form={form}
						locale={locale}
						catalogTopics={catalogTopics}
						learnHero={t.learnHero}
					/>
					<Separator />
					<div className="flex flex-wrap items-center justify-between gap-4">
						<form.Field name="preferProfileFilterOnHome">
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
						</form.Field>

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
							startMonth={birthDateBounds.startMonth}
							endMonth={birthDateBounds.endMonth}
							reverseYears={birthDateBounds.reverseYears}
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
	)
}

function AppearanceAndByokCard({
	locale,
	theme,
	t,
	onSelectTheme,
	onSelectLocale,
	onOpenByokDrawer
}: {
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly t: I18nMessages
	readonly onSelectTheme: (theme: AhademyTheme) => void
	readonly onSelectLocale: (locale: AhademyLocale) => void
	readonly onOpenByokDrawer: () => void
}) {
	return (
		<Card data-slot="appearance-and-byok-settings-card">
			<CardHeader>
				<CardTitle>{t.settings.appearanceCardTitle}</CardTitle>
				<CardDescription>{t.settings.appearanceCardDescription}</CardDescription>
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
	)
}

export function UserSettingsScreen({
	locale,
	theme,
	profile,
	avatarUrl,
	xpCounters,
	availableCatalogPacks = [],
	onSaveAcademicProfile,
	onSaveLearningPreferences,
	onSaveBirthDate,
	onUploadAvatar,
	onRemoveAvatar,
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
	readonly avatarUrl?: string | undefined
	readonly xpCounters?: XpActivityCounterState | undefined
	readonly availableCatalogPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly onSaveAcademicProfile: (
		patch: AcademicProfileSavePatch
	) => ProfileSaveHandlerResult
	readonly onSaveLearningPreferences?:
		| ((patch: LearningPreferencesSavePatch) => ProfileSaveHandlerResult)
		| undefined
	readonly onSaveBirthDate?:
		| ((birthDate: IsoDateString | undefined) => void)
		| undefined
	readonly onUploadAvatar?:
		| ((prepared: PreparedAvatarUpload) => Promise<AvatarSyncResult>)
		| undefined
	readonly onRemoveAvatar?: (() => Promise<AvatarSyncResult>) | undefined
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
	const effectiveAvatarUrl = avatarUrl ?? profile.avatarUrl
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
	const prevCredentialSyncKeyRef = useRef(
		`${profile.userId}|${profile.verificationCredentialNote ?? ""}`
	)
	useLayoutEffect(() => {
		const nextKey = `${profile.userId}|${profile.verificationCredentialNote ?? ""}`
		if (prevCredentialSyncKeyRef.current !== nextKey) {
			prevCredentialSyncKeyRef.current = nextKey
			setDraftCredentialNote(profile.verificationCredentialNote ?? "")
		}
	}, [profile.userId, profile.verificationCredentialNote])
	const [profileStatusMessage, setProfileStatusMessage] =
		useState<ProfileStatusNotice | null>(null)
	const signOutDialogOpenAtom = useMemo(() => Atom.make(false), [])
	const isSignOutDialogOpen = useAtomValue(signOutDialogOpenAtom)
	const setIsSignOutDialogOpen = useAtomSet(signOutDialogOpenAtom)
	const targetSchoolAtom = useMemo(
		() => Atom.make(profile.targetSchoolName ?? ""),
		[profile.userId, profile.targetSchoolName]
	)
	const draftTargetSchool = useAtomValue(targetSchoolAtom)
	const setDraftTargetSchool = useAtomSet(targetSchoolAtom)

	const { gamification, identityBadge } = computeSettingsGamification(
		profile,
		xpCounters,
		locale
	)
	const catalogTopics = extractCatalogTopics(availableCatalogPacks)
	const selectableProfileSubjects = profile.focusSubjects.filter(
		isSelectableStemSubject
	)
	const activeProfileSubjects: ReadonlyArray<Subject> =
		selectableProfileSubjects.length > 0 ? selectableProfileSubjects : ["math"]

	const preferencesForm = useLearningPreferencesForm({
		locale,
		profile,
		activeProfileSubjects,
		draftName,
		draftSchool,
		settingsMessages: t.settings,
		authMessages: t.auth,
		onSaveLearningPreferences,
		onSaveAcademicProfile,
		setProfileStatusMessage
	})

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
					role={profileStatusMessage.kind === "error" ? "alert" : "status"}
					data-slot={
						profileStatusMessage.kind === "error"
							? "academic-profile-error-banner"
							: "academic-profile-saved-banner"
					}
					className={
						profileStatusMessage.kind === "error"
							? "rounded border-2 border-destructive-border/60 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive"
							: "rounded border-2 border-primary-border/50 bg-primary/10 px-4 py-3 text-xs font-semibold text-foreground"
					}
				>
					{profileStatusMessage.message}
				</div>
			) : null}

			{isGuest ? (
				<GuestAccountCard settings={t.settings} onOpenLogin={onOpenLogin} />
			) : (
				<Card data-slot="authenticated-account-card">
					<AuthenticatedAccountHeader
						profile={profile}
						effectiveAvatarUrl={effectiveAvatarUrl}
						gamification={gamification}
						identityBadge={identityBadge}
						settings={t.settings}
						authMessages={t.auth}
						onUploadAvatar={onUploadAvatar}
						onRemoveAvatar={onRemoveAvatar}
						setProfileStatusMessage={setProfileStatusMessage}
						onOpenOnboarding={onOpenOnboarding}
						onRequestSignOut={
							onSignOut !== undefined
								? () => setIsSignOutDialogOpen(true)
								: undefined
						}
					/>
					<CardContent className="space-y-6">
						<Separator />
						<AcademicProfileSection
							locale={locale}
							settings={t.settings}
							authMessages={t.auth}
							profile={profile}
							draftName={draftName}
							setDraftName={setDraftName}
							draftSchool={draftSchool}
							setDraftSchool={setDraftSchool}
							draftTargetSchool={draftTargetSchool}
							setDraftTargetSchool={setDraftTargetSchool}
							activeProfileSubjects={activeProfileSubjects}
							onSaveAcademicProfile={onSaveAcademicProfile}
							setProfileStatusMessage={setProfileStatusMessage}
						/>
						<Separator />
						<TeacherVerificationSection
							profile={profile}
							settings={t.settings}
							draftName={draftName}
							draftSchool={draftSchool}
							draftTeacherEmail={draftTeacherEmail}
							setDraftTeacherEmail={setDraftTeacherEmail}
							draftCredentialNote={draftCredentialNote}
							setDraftCredentialNote={setDraftCredentialNote}
							activeProfileSubjects={activeProfileSubjects}
							onSubmitTeacherVerification={onSubmitTeacherVerification}
							setProfileStatusMessage={setProfileStatusMessage}
						/>
					</CardContent>
				</Card>
			)}

			<LearningPreferencesCard
				locale={locale}
				t={t}
				calendarConfig={calendarConfig}
				profile={profile}
				catalogTopics={catalogTopics}
				form={preferencesForm}
				onSaveBirthDate={onSaveBirthDate}
			/>

			<AppearanceAndByokCard
				locale={locale}
				theme={theme}
				t={t}
				onSelectTheme={onSelectTheme}
				onSelectLocale={onSelectLocale}
				onOpenByokDrawer={onOpenByokDrawer}
			/>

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
