import {
	type AccountRole,
	type AdminGuardActor,
	type AvatarAccessoryId,
	type AvatarFrameId,
	type ConceptSearchDifficultyFilter,
	type CustomExamCountdown,
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	isActorCurrentlyBanned,
	type IsoDateString,
	normalizeOptionalAvatarUrl,
	normalizeOptionalSchoolName,
	ProviderConfigEvents,
	type StudentExamAttemptSummary,
	StudentGradeTrack,
	type StudentLearningLoopState,
	StudentScheduleEvents,
	Subject,
	type TeacherVerificationRequestRecord,
	TeacherVerificationStatus,
	type UserAcademicProfile,
	UserId
} from "@ahademy/domain"
import { resetRecentFormulaIds } from "@ahademy/ui"
import { Effect, Option, Result, Schema } from "effect"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import {
	ProviderConfigMachineAtom,
	StudentScheduleMachineAtom
} from "../../shared/atom-runtime"
import {
	AuthApiClient,
	type AuthApiClientOptions,
	type AuthApiError,
	type AuthSessionUser
} from "../../shared/auth-client"
import { getDesktopBridge } from "../../shared/desktop-bridge"
import { clearByokBrowserStorage } from "../../shared/byok-storage"
import {
	type PreparedAvatarUpload,
	revokeObjectUrlSafe
} from "../../shared/file-import"
import { createConfirmedEntityTracker } from "../../shared/optimistic-state"
import { dispatchAhademyRpc } from "../../shared/rpc-client"
import {
	clearUserScopedStorageManifest,
	runUserSessionResetHooks,
	setStoredStorageOwnerUserId
} from "../../shared/storage-service-live"
import {
	communityStateAtom,
	EMPTY_COMMUNITY_VIEW_DATA,
	persistCommunityState
} from "../community/atoms"
import { resetConceptCatalogInAtoms } from "../curriculum/atoms"
import {
	draftAdminExamAtom,
	examAnswerProposalsAtom
} from "../exam/atoms"
import {
	clearBootScrubbedSignedInUserId,
	EMPTY_PROGRESS_VIEW_DATA,
	getBootScrubbedSignedInUserId,
	loadStoredExamAttemptSummariesForUser,
	studentProgressAtom,
	studioCustomFlashcardsAtom,
	studioQuizAttemptsAtom,
	updateStudentLearningLoopAtom
} from "../progress/atoms"

function mergeUserExamAttemptSummaries(
	userId: string,
	inMemorySummaries: ReadonlyArray<StudentExamAttemptSummary> | undefined
): ReadonlyArray<StudentExamAttemptSummary> {
	const persistedSummaries = loadStoredExamAttemptSummariesForUser(userId)
	const mergedSummariesById = new Map<string, StudentExamAttemptSummary>()
	for (const item of [...persistedSummaries, ...(inMemorySummaries ?? [])]) {
		const existing = mergedSummariesById.get(item.examId)
		if (
			existing === undefined ||
			item.attemptCount > existing.attemptCount ||
			(item.attemptCount === existing.attemptCount &&
				item.lastAttemptedAtEpochMs > existing.lastAttemptedAtEpochMs)
		) {
			mergedSummariesById.set(item.examId, item)
		}
	}
	return Array.from(mergedSummariesById.values())
}

export const hydratedAdminGuardActorAtom = Atom.make<
	AdminGuardActor | undefined
>(undefined)

export interface PendingAvatarPreview {
	readonly userId: UserId
	readonly previewUrl: string
}

export const pendingAvatarPreviewAtom =
	Atom.make<PendingAvatarPreview | null>(null).pipe(
		Atom.keepAlive,
		Atom.withLabel("ahademy:pending-avatar-preview")
	)

type ProfileSyncSlice = "academic" | "preferences" | "avatar"

const profileSliceSeqByRegistry = new WeakMap<
	AtomRegistry.AtomRegistry,
	Record<ProfileSyncSlice, number>
>()

interface ConfirmedProfileBaseline {
	userId: UserId
	displayName: string
	gradeOrTrack: StudentGradeTrack
	schoolName: string
	targetSchoolName: string | undefined
	focusSubjects: ReadonlyArray<Subject>
	focusedTopicSlugs: ReadonlyArray<string> | undefined
	preferredDifficulty: UserAcademicProfile["preferredDifficulty"]
	preferProfileFilterOnHome: boolean | undefined
	authStatus: UserAcademicProfile["authStatus"]
	onboardingCompleted: boolean | undefined
	inFlightCount: number
	lastCommittedAcademicSeq: number
	lastCommittedPreferencesSeq: number
	lastCommittedGradeSeq: number
	lastCommittedFocusSubjectsSeq: number
	lastCommittedFocusedTopicsSeq: number
	lastCommittedDifficultySeq: number
	lastCommittedPreferFilterSeq: number
}

const confirmedProfileBaselineByRegistry = new WeakMap<
	AtomRegistry.AtomRegistry,
	ConfirmedProfileBaseline
>()

const profileOverlapSeqByRegistry = new WeakMap<
	AtomRegistry.AtomRegistry,
	number
>()

const bumpProfileOverlapSeq = (registry: AtomRegistry.AtomRegistry): number => {
	const next = (profileOverlapSeqByRegistry.get(registry) ?? 0) + 1
	profileOverlapSeqByRegistry.set(registry, next)
	return next
}

const snapshotConfirmedBaseline = (
	profile: UserAcademicProfile
): ConfirmedProfileBaseline => ({
	userId: profile.userId,
	displayName: profile.displayName,
	gradeOrTrack: profile.gradeOrTrack,
	schoolName: profile.schoolName,
	targetSchoolName: profile.targetSchoolName,
	focusSubjects: [...profile.focusSubjects],
	focusedTopicSlugs:
		profile.focusedTopicSlugs !== undefined
			? [...profile.focusedTopicSlugs]
			: undefined,
	preferredDifficulty: profile.preferredDifficulty,
	preferProfileFilterOnHome: profile.preferProfileFilterOnHome,
	authStatus: profile.authStatus,
	onboardingCompleted: profile.onboardingCompleted,
	inFlightCount: 0,
	lastCommittedAcademicSeq: 0,
	lastCommittedPreferencesSeq: 0,
	lastCommittedGradeSeq: 0,
	lastCommittedFocusSubjectsSeq: 0,
	lastCommittedFocusedTopicsSeq: 0,
	lastCommittedDifficultySeq: 0,
	lastCommittedPreferFilterSeq: 0
})

const acquireConfirmedProfileBaseline = (
	registry: AtomRegistry.AtomRegistry,
	prevProfile: UserAcademicProfile
): ConfirmedProfileBaseline => {
	const existing = confirmedProfileBaselineByRegistry.get(registry)
	const baseline =
		existing !== undefined &&
		existing.inFlightCount > 0 &&
		String(existing.userId) === String(prevProfile.userId)
			? existing
			: snapshotConfirmedBaseline(prevProfile)
	baseline.inFlightCount += 1
	confirmedProfileBaselineByRegistry.set(registry, baseline)
	return baseline
}

const releaseConfirmedProfileBaseline = (
	baseline: ConfirmedProfileBaseline
): void => {
	baseline.inFlightCount = Math.max(0, baseline.inFlightCount - 1)
}

const getProfileSliceSeq = (
	registry: AtomRegistry.AtomRegistry,
	slice: ProfileSyncSlice
): number => profileSliceSeqByRegistry.get(registry)?.[slice] ?? 0

const bumpProfileSliceSeq = (
	registry: AtomRegistry.AtomRegistry,
	slice: ProfileSyncSlice
): number => {
	const existing = profileSliceSeqByRegistry.get(registry) ?? {
		academic: 0,
		preferences: 0,
		avatar: 0
	}
	const nextSeq = existing[slice] + 1
	profileSliceSeqByRegistry.set(registry, {
		...existing,
		[slice]: nextSeq
	})
	return nextSeq
}

const bumpAllProfileSliceSeqs = (registry: AtomRegistry.AtomRegistry): void => {
	const existing = profileSliceSeqByRegistry.get(registry) ?? {
		academic: 0,
		preferences: 0,
		avatar: 0
	}
	profileSliceSeqByRegistry.set(registry, {
		academic: existing.academic + 1,
		preferences: existing.preferences + 1,
		avatar: existing.avatar + 1
	})
}

const clearPendingAvatarPreview = (
	registry: AtomRegistry.AtomRegistry,
	expectedPreviewUrl?: string | undefined
): void => {
	const existing = registry.get(pendingAvatarPreviewAtom)
	if (existing === null) {
		if (expectedPreviewUrl !== undefined) {
			revokeObjectUrlSafe(expectedPreviewUrl)
		}
		return
	}
	if (
		expectedPreviewUrl !== undefined &&
		existing.previewUrl !== expectedPreviewUrl
	) {
		revokeObjectUrlSafe(expectedPreviewUrl)
		return
	}
	registry.set(pendingAvatarPreviewAtom, null)
	revokeObjectUrlSafe(existing.previewUrl)
}

const setPendingAvatarPreview = (
	registry: AtomRegistry.AtomRegistry,
	next: PendingAvatarPreview
): void => {
	const existing = registry.get(pendingAvatarPreviewAtom)
	if (existing !== null && existing.previewUrl !== next.previewUrl) {
		revokeObjectUrlSafe(existing.previewUrl)
	}
	registry.set(pendingAvatarPreviewAtom, next)
}

export function wipeUserScopedSessionState(
	registry: AtomRegistry.AtomRegistry
): void {
	confirmedProfileBaselineByRegistry.delete(registry)
	const wipeGeneration = bumpSessionGeneration(registry)
	hydratedSessionInFlightByRegistry.delete(registry)
	bumpAllProfileSliceSeqs(registry)
	clearPendingAvatarPreview(registry)
	clearByokBrowserStorage()
	const desktopBridge = getDesktopBridge()
	clearUserScopedStorageManifest()
	resetConceptCatalogInAtoms(registry)
	resetRecentFormulaIds()
	runUserSessionResetHooks(registry)
	registry.set(hydratedAdminGuardActorAtom, undefined)
	registry.set(studioCustomFlashcardsAtom, [])
	registry.set(studioQuizAttemptsAtom, [])
	registry.set(
		communityStateAtom,
		AsyncResult.success(EMPTY_COMMUNITY_VIEW_DATA)
	)
	registry.set(examAnswerProposalsAtom, AsyncResult.success([]))
	registry.set(draftAdminExamAtom, AsyncResult.success(null))
	registry.set(
		ProviderConfigMachineAtom.send,
		ProviderConfigEvents.RefreshConfig()
	)
	if (desktopBridge !== undefined) {
		void desktopBridge.secrets.clearAll().finally(() => {
			if ((sessionGenerationByRegistry.get(registry) ?? 0) === wipeGeneration) {
				registry.set(
					ProviderConfigMachineAtom.send,
					ProviderConfigEvents.RefreshConfig()
				)
			}
		})
	}
	registry.set(
		StudentScheduleMachineAtom.send,
		StudentScheduleEvents.DetachSignedInUser()
	)
	// Clear the durable owner marker only after every user-scoped store has been wiped.
	clearBootScrubbedSignedInUserId()
}

type MutableAcademicProfile = {
	-readonly [K in keyof UserAcademicProfile]: UserAcademicProfile[K]
}

export function updateAvatarDressingInAtoms(
	registry: AtomRegistry.AtomRegistry,
	patch: {
		readonly avatarFrameId?: AvatarFrameId | undefined
		readonly avatarAccessoryId?: AvatarAccessoryId | undefined
		readonly pinnedBadgeId?: string | null | undefined
	}
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		const { pinnedBadgeId: prevPinnedBadgeId, ...restProfile } = prevProfile
		const nextPinnedBadgeId =
			patch.pinnedBadgeId === null
				? "none"
				: (patch.pinnedBadgeId ?? prevPinnedBadgeId)
		const nextProfile: MutableAcademicProfile = {
			...restProfile
		}
		if (patch.avatarFrameId !== undefined) {
			nextProfile.avatarFrameId = patch.avatarFrameId
		}
		if (patch.avatarAccessoryId !== undefined) {
			nextProfile.avatarAccessoryId = patch.avatarAccessoryId
		}
		if (nextPinnedBadgeId !== undefined) {
			nextProfile.pinnedBadgeId = nextPinnedBadgeId
		}
		return {
			...current,
			profile: nextProfile
		}
	})
}

interface AcademicProfilePatch {
	readonly displayName?: string | undefined
	readonly email?: string | undefined
	readonly accountRole?: AccountRole | undefined
	readonly gradeOrTrack?: StudentGradeTrack | undefined
	readonly schoolName?: string | undefined
	readonly targetSchoolName?: string | null | undefined
	readonly focusSubjects?: ReadonlyArray<Subject> | undefined
	readonly focusedTopicSlugs?: ReadonlyArray<string> | undefined
	readonly preferredDifficulty?: ConceptSearchDifficultyFilter | undefined
	readonly preferProfileFilterOnHome?: boolean | undefined
	readonly avatarUrl?: string | null | undefined
	readonly avatarFrameId?: AvatarFrameId | undefined
	readonly avatarAccessoryId?: AvatarAccessoryId | undefined
	readonly pinnedBadgeId?: string | undefined
	readonly birthDate?: IsoDateString | null | undefined
	readonly customExamCountdown?: CustomExamCountdown | null | undefined
}

function applyAcademicProfilePatch(
	prevProfile: UserAcademicProfile,
	patch: AcademicProfilePatch,
	overrides?: Partial<
		Pick<
			UserAcademicProfile,
			"authStatus" | "onboardingCompleted" | "preferProfileFilterOnHome"
		>
	>
): UserAcademicProfile {
	const {
		birthDate: prevBirthDate,
		customExamCountdown: prevCustomExamCountdown,
		targetSchoolName: prevTargetSchoolName,
		avatarUrl: prevAvatarUrl,
		...restProfile
	} = prevProfile
	const nextBirthDate =
		patch.birthDate === null
			? undefined
			: patch.birthDate !== undefined
				? patch.birthDate
				: prevBirthDate
	const nextCustomExamCountdown =
		patch.customExamCountdown === null
			? undefined
			: patch.customExamCountdown !== undefined
				? patch.customExamCountdown
				: prevCustomExamCountdown
	const nextTargetSchoolName =
		patch.targetSchoolName === null
			? undefined
			: patch.targetSchoolName !== undefined
				? normalizeOptionalSchoolName(patch.targetSchoolName)
				: prevTargetSchoolName
	const nextAvatarUrl =
		patch.avatarUrl === null
			? undefined
			: patch.avatarUrl !== undefined
				? normalizeOptionalAvatarUrl(patch.avatarUrl)
				: prevAvatarUrl
	const nextProfile: MutableAcademicProfile = {
		...restProfile,
		...overrides
	}
	if (patch.displayName !== undefined) {
		nextProfile.displayName = patch.displayName
	}
	if (patch.email !== undefined) {
		nextProfile.email = patch.email
	}
	if (patch.accountRole !== undefined) {
		nextProfile.accountRole = patch.accountRole
	}
	if (patch.gradeOrTrack !== undefined) {
		nextProfile.gradeOrTrack = patch.gradeOrTrack
	}
	if (patch.schoolName !== undefined) {
		nextProfile.schoolName = patch.schoolName
	}
	if (nextTargetSchoolName !== undefined) {
		nextProfile.targetSchoolName = nextTargetSchoolName
	}
	if (patch.focusSubjects !== undefined) {
		nextProfile.focusSubjects = [...patch.focusSubjects]
	}
	if (patch.focusedTopicSlugs !== undefined) {
		nextProfile.focusedTopicSlugs = [...patch.focusedTopicSlugs]
	}
	if (patch.preferredDifficulty !== undefined) {
		nextProfile.preferredDifficulty = patch.preferredDifficulty
	}
	if (patch.preferProfileFilterOnHome !== undefined) {
		nextProfile.preferProfileFilterOnHome = patch.preferProfileFilterOnHome
	}
	if (nextAvatarUrl !== undefined) {
		nextProfile.avatarUrl = nextAvatarUrl
	}
	if (patch.avatarFrameId !== undefined) {
		nextProfile.avatarFrameId = patch.avatarFrameId
	}
	if (patch.avatarAccessoryId !== undefined) {
		nextProfile.avatarAccessoryId = patch.avatarAccessoryId
	}
	if (patch.pinnedBadgeId !== undefined) {
		nextProfile.pinnedBadgeId = patch.pinnedBadgeId
	}
	if (nextBirthDate !== undefined) {
		nextProfile.birthDate = nextBirthDate
	}
	if (nextCustomExamCountdown !== undefined) {
		nextProfile.customExamCountdown = nextCustomExamCountdown
	}
	return nextProfile
}

export function updateUserCustomExamCountdownInAtoms(
	registry: AtomRegistry.AtomRegistry,
	customExamCountdown: CustomExamCountdown | undefined
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		return {
			...current,
			profile: applyAcademicProfilePatch(prevProfile, {
				customExamCountdown: customExamCountdown ?? null
			})
		}
	})
}

export function updateUserBirthDateInAtoms(
	registry: AtomRegistry.AtomRegistry,
	birthDate: IsoDateString | undefined
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		return {
			...current,
			profile: applyAcademicProfilePatch(prevProfile, {
				birthDate: birthDate ?? null
			})
		}
	})
}

export function updateUserAcademicProfileInAtoms(
	registry: AtomRegistry.AtomRegistry,
	patch: AcademicProfilePatch
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		return {
			...current,
			profile: applyAcademicProfilePatch(prevProfile, patch, {
				authStatus: "authenticated",
				onboardingCompleted: true
			})
		}
	})
}

export function saveLearningPreferencesInAtoms(
	registry: AtomRegistry.AtomRegistry,
	patch: Pick<
		AcademicProfilePatch,
		| "gradeOrTrack"
		| "focusSubjects"
		| "focusedTopicSlugs"
		| "preferredDifficulty"
		| "preferProfileFilterOnHome"
	>
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		return {
			...current,
			profile: applyAcademicProfilePatch(prevProfile, patch, {
				preferProfileFilterOnHome: patch.preferProfileFilterOnHome ?? true
			})
		}
	})
}

const decodeGradeTrackOption = Schema.decodeUnknownOption(StudentGradeTrack)
const decodeTeacherVerificationStatusOption = Schema.decodeUnknownOption(
	TeacherVerificationStatus
)
const decodeSubjectOption = Schema.decodeUnknownOption(Subject)

const resolveHydratedFocusSubjects = (
	rawSubjects: ReadonlyArray<string> | null | undefined,
	fallback: ReadonlyArray<Subject>
): Array<Subject> => {
	if (!globalThis.Array.isArray(rawSubjects) || rawSubjects.length === 0) {
		return [...fallback]
	}
	const decoded: Array<Subject> = []
	for (const candidate of rawSubjects) {
		const opt = decodeSubjectOption(candidate)
		if (Option.isSome(opt) && !decoded.includes(opt.value)) {
			decoded.push(opt.value)
		}
	}
	return decoded.length > 0 ? decoded : [...fallback]
}

const resolveAccountRoleFromSessionUser = (
	user: AuthSessionUser,
	fallbackRole: AccountRole = "student"
): AccountRole => {
	if (user.role === "admin") {
		return "admin"
	}
	if (
		user.teacherVerificationStatus === "verified" ||
		user.teacherVerificationStatus === "pending"
	) {
		return "teacher"
	}
	return fallbackRole === "teacher" ? "teacher" : "student"
}

export function mapAuthSessionUserToGuardActor(
	user: AuthSessionUser
): AdminGuardActor {
	const role = resolveAccountRoleFromSessionUser(user)
	return {
		role,
		banned: isActorCurrentlyBanned({
			banned: user.banned,
			banExpires: user.banExpires
		}),
		banExpires: user.banExpires ?? null,
		banReason: user.banReason ?? undefined
	}
}

const wipeIfSwitchingSignedInUser = (
	registry: AtomRegistry.AtomRegistry,
	nextUserId: UserId
): void => {
	const existingProgress = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const prevActiveUserId = existingProgress.profile?.userId
	const bootUserId = getBootScrubbedSignedInUserId()
	if (
		(prevActiveUserId !== undefined &&
			String(prevActiveUserId) !== "guest" &&
			String(prevActiveUserId) !== String(nextUserId)) ||
		(bootUserId !== null && bootUserId !== String(nextUserId))
	) {
		wipeUserScopedSessionState(registry)
	} else {
		clearBootScrubbedSignedInUserId()
	}
	setStoredStorageOwnerUserId(String(nextUserId))
}

export function hydrateAuthenticatedSessionInAtoms(
	registry: AtomRegistry.AtomRegistry,
	user: AuthSessionUser
): StudentLearningLoopState {
	bumpSessionGeneration(registry)
	userAvatarTracker.reset(registry)
	confirmedProfileBaselineByRegistry.delete(registry)
	const userId = UserId.makeUnsafe(user.id)
	const cleanEmail = user.email.trim().toLowerCase()
	const fallbackName =
		cleanEmail.split("@")[0]?.replace(/[._-]+/g, " ") || "Học sinh Ahademy"
	const displayName =
		user.name !== undefined && user.name !== null && user.name.trim().length > 0
			? user.name.trim()
			: fallbackName
	const decodedGrade = decodeGradeTrackOption(user.gradeOrTrack)
	const decodedTeacherStatus = decodeTeacherVerificationStatusOption(
		user.teacherVerificationStatus
	)
	wipeIfSwitchingSignedInUser(registry, userId)
	registry.set(
		hydratedAdminGuardActorAtom,
		mapAuthSessionUserToGuardActor(user)
	)

	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevUserId = current.profile?.userId
		const isDifferentNonGuestUser =
			prevUserId !== undefined &&
			String(prevUserId) !== "guest" &&
			String(prevUserId) !== String(userId)
		const baseState = isDifferentNonGuestUser
			? createEmptyLearningLoopState(userId)
			: current
		const isSameUser =
			baseState.profile !== undefined &&
			String(baseState.profile.userId) === String(userId)
		const baseProfile = isSameUser
			? baseState.profile
			: createDefaultUserAcademicProfile(userId)

		const nextGradeOrTrack = Option.isSome(decodedGrade)
			? decodedGrade.value
			: baseProfile.gradeOrTrack
		const nextTeacherStatus = Option.isSome(decodedTeacherStatus)
			? decodedTeacherStatus.value
			: baseProfile.teacherVerificationStatus
		const nextSchoolName =
			user.schoolName !== undefined && user.schoolName !== null
				? user.schoolName
				: baseProfile.schoolName
		const {
			targetSchoolName: prevTargetSchoolName,
			avatarUrl: prevAvatarUrl,
			...restBaseProfile
		} = baseProfile
		const nextTargetSchoolName =
			user.targetSchoolName !== undefined && user.targetSchoolName !== null
				? normalizeOptionalSchoolName(user.targetSchoolName)
				: prevTargetSchoolName
		const nextAvatarUrl =
			user.image === null || user.image === ""
				? undefined
				: user.image !== undefined
					? normalizeOptionalAvatarUrl(user.image)
					: prevAvatarUrl
		const nextAccountRole = resolveAccountRoleFromSessionUser(
			user,
			baseProfile.accountRole
		)
		const nextFocusSubjects = resolveHydratedFocusSubjects(
			user.focusSubjectsJson,
			baseProfile.focusSubjects
		)
		const nextProfile: MutableAcademicProfile = {
			...restBaseProfile,
			userId,
			displayName,
			email: cleanEmail,
			accountRole: nextAccountRole,
			gradeOrTrack: nextGradeOrTrack,
			schoolName: nextSchoolName,
			focusSubjects: nextFocusSubjects,
			teacherVerificationStatus: nextTeacherStatus,
			authStatus: "authenticated",
			onboardingCompleted: user.onboardingCompleted === true
		}
		if (nextTargetSchoolName !== undefined) {
			nextProfile.targetSchoolName = nextTargetSchoolName
		}
		if (nextAvatarUrl !== undefined) {
			nextProfile.avatarUrl = nextAvatarUrl
		}
		const mergedExamAttemptSummaries = mergeUserExamAttemptSummaries(
			String(userId),
			baseState.examAttemptSummaries
		)

		return {
			...baseState,
			summary: {
				...baseState.summary,
				userId
			},
			...(mergedExamAttemptSummaries.length > 0
				? { examAttemptSummaries: mergedExamAttemptSummaries }
				: {}),
			profile: nextProfile
		}
	})
}

export type AuthProfileSyncResult =
	| { readonly ok: true }
	| { readonly ok: false; readonly error: AuthApiError }

export type AvatarSyncResult =
	| { readonly ok: true; readonly avatarUrl: string | undefined }
	| { readonly ok: false; readonly error: AuthApiError }

export function syncOnboardingProfileToAuthServer(
	input: {
		readonly name?: string | undefined
		readonly gradeOrTrack?: StudentGradeTrack | undefined
		readonly schoolName?: string | undefined
		readonly targetSchoolName?: string | undefined
		readonly focusSubjectsJson?: ReadonlyArray<string> | undefined
		readonly onboardingCompleted?: boolean | undefined
	},
	options?: AuthApiClientOptions | undefined
): Promise<AuthProfileSyncResult> {
	return Effect.runPromise(
		AuthApiClient.updateUserProfile(input, options).pipe(
			Effect.match({
				onFailure: (error) => ({ ok: false as const, error }),
				onSuccess: () => ({ ok: true as const })
			})
		)
	)
}

export interface SaveAcademicProfileOptimisticPatch {
	readonly displayName: string
	readonly gradeOrTrack: StudentGradeTrack
	readonly schoolName: string
	readonly targetSchoolName?: string | null | undefined
	readonly focusSubjects: ReadonlyArray<Subject>
	readonly focusedTopicSlugs?: ReadonlyArray<string> | undefined
	readonly preferredDifficulty?: ConceptSearchDifficultyFilter | undefined
	readonly preferProfileFilterOnHome?: boolean | undefined
}

export async function saveAcademicProfileOptimistically(
	registry: AtomRegistry.AtomRegistry,
	patch: SaveAcademicProfileOptimisticPatch,
	options?: AuthApiClientOptions | undefined
): Promise<AuthProfileSyncResult> {
	const beforeProgress = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const prevProfile =
		beforeProgress.profile ??
		createDefaultUserAcademicProfile(beforeProgress.summary.userId)
	const userIdAtStart = prevProfile.userId
	const baseline = acquireConfirmedProfileBaseline(registry, prevProfile)
	const sessionGenAtStart = sessionGenerationByRegistry.get(registry) ?? 0
	const academicSeqAtStart = bumpProfileSliceSeq(registry, "academic")
	const preferencesSeqAtStart = getProfileSliceSeq(registry, "preferences")
	const overlapSeqAtStart = bumpProfileOverlapSeq(registry)

	updateUserAcademicProfileInAtoms(registry, patch)

	const syncPayload: {
		name: string
		gradeOrTrack: StudentGradeTrack
		schoolName: string
		targetSchoolName?: string
		focusSubjectsJson: ReadonlyArray<string>
		onboardingCompleted: boolean
	} = {
		name: patch.displayName,
		gradeOrTrack: patch.gradeOrTrack,
		schoolName: patch.schoolName,
		focusSubjectsJson: patch.focusSubjects,
		onboardingCompleted: true
	}
	if (patch.targetSchoolName !== undefined) {
		syncPayload.targetSchoolName = patch.targetSchoolName ?? ""
	}

	const result = await syncOnboardingProfileToAuthServer(syncPayload, options)
	releaseConfirmedProfileBaseline(baseline)
	if (
		result.ok &&
		(sessionGenerationByRegistry.get(registry) ?? 0) === sessionGenAtStart
	) {
		if (academicSeqAtStart >= baseline.lastCommittedAcademicSeq) {
			baseline.lastCommittedAcademicSeq = academicSeqAtStart
			baseline.displayName = patch.displayName
			baseline.schoolName = patch.schoolName
			if (patch.targetSchoolName !== undefined) {
				const trimmedTarget = patch.targetSchoolName?.trim()
				baseline.targetSchoolName =
					trimmedTarget !== undefined && trimmedTarget.length > 0
						? trimmedTarget
						: undefined
			}
			baseline.onboardingCompleted = true
		}
		if (overlapSeqAtStart >= baseline.lastCommittedGradeSeq) {
			baseline.lastCommittedGradeSeq = overlapSeqAtStart
			baseline.gradeOrTrack = patch.gradeOrTrack
		}
		if (overlapSeqAtStart >= baseline.lastCommittedFocusSubjectsSeq) {
			baseline.lastCommittedFocusSubjectsSeq = overlapSeqAtStart
			baseline.focusSubjects = [...patch.focusSubjects]
		}
		if (
			patch.focusedTopicSlugs !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedFocusedTopicsSeq
		) {
			baseline.lastCommittedFocusedTopicsSeq = overlapSeqAtStart
			baseline.focusedTopicSlugs = [...patch.focusedTopicSlugs]
		}
		if (
			patch.preferredDifficulty !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedDifficultySeq
		) {
			baseline.lastCommittedDifficultySeq = overlapSeqAtStart
			baseline.preferredDifficulty = patch.preferredDifficulty
		}
		if (
			patch.preferProfileFilterOnHome !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedPreferFilterSeq
		) {
			baseline.lastCommittedPreferFilterSeq = overlapSeqAtStart
			baseline.preferProfileFilterOnHome = patch.preferProfileFilterOnHome
		}
		if (baseline.inFlightCount === 0) {
			updateStudentLearningLoopAtom(registry, (current) => {
				if (
					current.profile === undefined ||
					String(current.profile.userId) !== String(userIdAtStart)
				) {
					return current
				}
				const {
					targetSchoolName: _prevTargetSchoolName,
					focusedTopicSlugs: _prevFocusedTopics,
					preferredDifficulty: _prevDifficulty,
					preferProfileFilterOnHome: _prevPreferFilter,
					...restCurrent
				} = current.profile
				const reconciled: MutableAcademicProfile = {
					...restCurrent,
					displayName: baseline.displayName,
					schoolName: baseline.schoolName,
					gradeOrTrack: baseline.gradeOrTrack,
					focusSubjects: [...baseline.focusSubjects]
				}
				if (baseline.targetSchoolName !== undefined) {
					reconciled.targetSchoolName = baseline.targetSchoolName
				}
				if (baseline.focusedTopicSlugs !== undefined) {
					reconciled.focusedTopicSlugs = [...baseline.focusedTopicSlugs]
				}
				if (baseline.preferredDifficulty !== undefined) {
					reconciled.preferredDifficulty = baseline.preferredDifficulty
				}
				if (baseline.preferProfileFilterOnHome !== undefined) {
					reconciled.preferProfileFilterOnHome = baseline.preferProfileFilterOnHome
				}
				return {
					...current,
					profile: reconciled
				}
			})
		}
	}
	if (
		!result.ok &&
		(sessionGenerationByRegistry.get(registry) ?? 0) === sessionGenAtStart &&
		getProfileSliceSeq(registry, "academic") === academicSeqAtStart
	) {
		const shouldRestorePreferencesOverlap =
			getProfileSliceSeq(registry, "preferences") === preferencesSeqAtStart
		updateStudentLearningLoopAtom(registry, (current) => {
			if (
				current.profile === undefined ||
				String(current.profile.userId) !== String(userIdAtStart)
			) {
				return current
			}
			const {
				targetSchoolName: _curTargetSchoolName,
				authStatus: _curAuthStatus,
				onboardingCompleted: _curOnboardingCompleted,
				...restCurrent
			} = current.profile
			const restored: MutableAcademicProfile = {
				...restCurrent,
				displayName: baseline.displayName,
				schoolName: baseline.schoolName
			}
			if (baseline.targetSchoolName !== undefined) {
				restored.targetSchoolName = baseline.targetSchoolName
			}
			if (baseline.authStatus !== undefined) {
				restored.authStatus = baseline.authStatus
			}
			if (baseline.onboardingCompleted !== undefined) {
				restored.onboardingCompleted = baseline.onboardingCompleted
			}
			if (shouldRestorePreferencesOverlap) {
				restored.gradeOrTrack = baseline.gradeOrTrack
				restored.focusSubjects = [...baseline.focusSubjects]
				if (baseline.focusedTopicSlugs !== undefined) {
					restored.focusedTopicSlugs = [...baseline.focusedTopicSlugs]
				} else {
					delete restored.focusedTopicSlugs
				}
				if (baseline.preferredDifficulty !== undefined) {
					restored.preferredDifficulty = baseline.preferredDifficulty
				} else {
					delete restored.preferredDifficulty
				}
				if (baseline.preferProfileFilterOnHome !== undefined) {
					restored.preferProfileFilterOnHome = baseline.preferProfileFilterOnHome
				} else {
					delete restored.preferProfileFilterOnHome
				}
			}
			return {
				...current,
				profile: restored
			}
		})
	}
	return result
}

export async function saveLearningPreferencesOptimistically(
	registry: AtomRegistry.AtomRegistry,
	patch: Pick<
		AcademicProfilePatch,
		| "gradeOrTrack"
		| "focusSubjects"
		| "focusedTopicSlugs"
		| "preferredDifficulty"
		| "preferProfileFilterOnHome"
	>,
	options?: AuthApiClientOptions | undefined
): Promise<AuthProfileSyncResult> {
	const beforeProgress = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const prevProfile =
		beforeProgress.profile ??
		createDefaultUserAcademicProfile(beforeProgress.summary.userId)
	const userIdAtStart = prevProfile.userId
	const baseline = acquireConfirmedProfileBaseline(registry, prevProfile)
	const sessionGenAtStart = sessionGenerationByRegistry.get(registry) ?? 0
	const preferencesSeqAtStart = bumpProfileSliceSeq(registry, "preferences")
	const academicSeqAtStart = getProfileSliceSeq(registry, "academic")
	const overlapSeqAtStart = bumpProfileOverlapSeq(registry)

	saveLearningPreferencesInAtoms(registry, patch)

	if (patch.gradeOrTrack === undefined && patch.focusSubjects === undefined) {
		releaseConfirmedProfileBaseline(baseline)
		if (preferencesSeqAtStart >= baseline.lastCommittedPreferencesSeq) {
			baseline.lastCommittedPreferencesSeq = preferencesSeqAtStart
		}
		if (
			patch.focusedTopicSlugs !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedFocusedTopicsSeq
		) {
			baseline.lastCommittedFocusedTopicsSeq = overlapSeqAtStart
			baseline.focusedTopicSlugs = [...patch.focusedTopicSlugs]
		}
		if (
			patch.preferredDifficulty !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedDifficultySeq
		) {
			baseline.lastCommittedDifficultySeq = overlapSeqAtStart
			baseline.preferredDifficulty = patch.preferredDifficulty
		}
		if (
			patch.preferProfileFilterOnHome !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedPreferFilterSeq
		) {
			baseline.lastCommittedPreferFilterSeq = overlapSeqAtStart
			baseline.preferProfileFilterOnHome = patch.preferProfileFilterOnHome
		}
		return { ok: true }
	}

	const syncPayload: {
		gradeOrTrack?: StudentGradeTrack
		focusSubjectsJson?: ReadonlyArray<string>
	} = {}
	if (patch.gradeOrTrack !== undefined) {
		syncPayload.gradeOrTrack = patch.gradeOrTrack
	}
	if (patch.focusSubjects !== undefined) {
		syncPayload.focusSubjectsJson = patch.focusSubjects
	}

	const result = await syncOnboardingProfileToAuthServer(syncPayload, options)
	releaseConfirmedProfileBaseline(baseline)
	if (
		result.ok &&
		(sessionGenerationByRegistry.get(registry) ?? 0) === sessionGenAtStart
	) {
		if (preferencesSeqAtStart >= baseline.lastCommittedPreferencesSeq) {
			baseline.lastCommittedPreferencesSeq = preferencesSeqAtStart
		}
		if (
			patch.focusedTopicSlugs !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedFocusedTopicsSeq
		) {
			baseline.lastCommittedFocusedTopicsSeq = overlapSeqAtStart
			baseline.focusedTopicSlugs = [...patch.focusedTopicSlugs]
		}
		if (
			patch.preferredDifficulty !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedDifficultySeq
		) {
			baseline.lastCommittedDifficultySeq = overlapSeqAtStart
			baseline.preferredDifficulty = patch.preferredDifficulty
		}
		if (
			patch.preferProfileFilterOnHome !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedPreferFilterSeq
		) {
			baseline.lastCommittedPreferFilterSeq = overlapSeqAtStart
			baseline.preferProfileFilterOnHome = patch.preferProfileFilterOnHome
		}
		if (
			patch.gradeOrTrack !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedGradeSeq
		) {
			baseline.lastCommittedGradeSeq = overlapSeqAtStart
			baseline.gradeOrTrack = patch.gradeOrTrack
		}
		if (
			patch.focusSubjects !== undefined &&
			overlapSeqAtStart >= baseline.lastCommittedFocusSubjectsSeq
		) {
			baseline.lastCommittedFocusSubjectsSeq = overlapSeqAtStart
			baseline.focusSubjects = [...patch.focusSubjects]
		}
		if (baseline.inFlightCount === 0) {
			updateStudentLearningLoopAtom(registry, (current) => {
				if (
					current.profile === undefined ||
					String(current.profile.userId) !== String(userIdAtStart)
				) {
					return current
				}
				const {
					focusedTopicSlugs: _prevTopics,
					preferredDifficulty: _prevDiff,
					preferProfileFilterOnHome: _prevFilter,
					...restCurrent
				} = current.profile
				const reconciled: MutableAcademicProfile = {
					...restCurrent,
					gradeOrTrack: baseline.gradeOrTrack,
					focusSubjects: [...baseline.focusSubjects]
				}
				if (baseline.focusedTopicSlugs !== undefined) {
					reconciled.focusedTopicSlugs = [...baseline.focusedTopicSlugs]
				}
				if (baseline.preferredDifficulty !== undefined) {
					reconciled.preferredDifficulty = baseline.preferredDifficulty
				}
				if (baseline.preferProfileFilterOnHome !== undefined) {
					reconciled.preferProfileFilterOnHome = baseline.preferProfileFilterOnHome
				}
				return {
					...current,
					profile: reconciled
				}
			})
		}
	}
	if (
		!result.ok &&
		(sessionGenerationByRegistry.get(registry) ?? 0) === sessionGenAtStart &&
		getProfileSliceSeq(registry, "preferences") === preferencesSeqAtStart
	) {
		const shouldRestoreAcademicOverlap =
			getProfileSliceSeq(registry, "academic") === academicSeqAtStart
		updateStudentLearningLoopAtom(registry, (current) => {
			if (
				current.profile === undefined ||
				String(current.profile.userId) !== String(userIdAtStart)
			) {
				return current
			}
			const {
				focusedTopicSlugs: _curTopics,
				preferredDifficulty: _curDiff,
				preferProfileFilterOnHome: _curPreferHome,
				...restCurrent
			} = current.profile
			const restored: MutableAcademicProfile = {
				...restCurrent,
				...(shouldRestoreAcademicOverlap
					? {
							gradeOrTrack: baseline.gradeOrTrack,
							focusSubjects: [...baseline.focusSubjects]
						}
					: {})
			}
			if (baseline.focusedTopicSlugs !== undefined) {
				restored.focusedTopicSlugs = [...baseline.focusedTopicSlugs]
			}
			if (baseline.preferredDifficulty !== undefined) {
				restored.preferredDifficulty = baseline.preferredDifficulty
			}
			if (baseline.preferProfileFilterOnHome !== undefined) {
				restored.preferProfileFilterOnHome = baseline.preferProfileFilterOnHome
			}
			return {
				...current,
				profile: restored
			}
		})
	}
	return result
}

const userAvatarTracker = createConfirmedEntityTracker<string | undefined>()

export async function uploadUserAvatarOptimistically(
	registry: AtomRegistry.AtomRegistry,
	prepared: PreparedAvatarUpload,
	options?: AuthApiClientOptions | undefined
): Promise<AvatarSyncResult> {
	const beforeProgress = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const prevProfile =
		beforeProgress.profile ??
		createDefaultUserAcademicProfile(beforeProgress.summary.userId)
	const userIdAtStart = prevProfile.userId
	const sessionGenAtStart = sessionGenerationByRegistry.get(registry) ?? 0
	const avatarKey = String(userIdAtStart)
	const ticket = userAvatarTracker.begin(
		registry,
		avatarKey,
		() => prevProfile.avatarUrl
	)

	if (prepared.previewObjectUrl !== undefined) {
		setPendingAvatarPreview(registry, {
			userId: userIdAtStart,
			previewUrl: prepared.previewObjectUrl
		})
	}

	const result = await Effect.runPromise(
		AuthApiClient.uploadUserAvatar(
			{
				bytes: prepared.bytes,
				contentType: prepared.contentType
			},
			options
		).pipe(
			Effect.match({
				onFailure: (error): AvatarSyncResult => ({ ok: false, error }),
				onSuccess: (uploaded): AvatarSyncResult => ({
					ok: true,
					avatarUrl: normalizeOptionalAvatarUrl(uploaded.avatarUrl)
				})
			})
		)
	)

	if (
		result.ok &&
		(sessionGenerationByRegistry.get(registry) ?? 0) === sessionGenAtStart
	) {
		const shouldApply = userAvatarTracker.commit(
			registry,
			avatarKey,
			ticket,
			result.avatarUrl
		)
		if (shouldApply) {
			updateStudentLearningLoopAtom(registry, (current) => {
				if (
					current.profile === undefined ||
					String(current.profile.userId) !== avatarKey
				) {
					return current
				}
				return {
					...current,
					profile: applyAcademicProfilePatch(current.profile, {
						avatarUrl: result.avatarUrl ?? null
					})
				}
			})
		}
	} else {
		const rollback = userAvatarTracker.reject(registry, avatarKey, ticket)
		if (
			!result.ok &&
			rollback.shouldRestore &&
			(sessionGenerationByRegistry.get(registry) ?? 0) === sessionGenAtStart
		) {
			updateStudentLearningLoopAtom(registry, (current) => {
				if (
					current.profile === undefined ||
					String(current.profile.userId) !== avatarKey
				) {
					return current
				}
				return {
					...current,
					profile: applyAcademicProfilePatch(current.profile, {
						avatarUrl: rollback.confirmed ?? null
					})
				}
			})
		}
	}

	if (prepared.previewObjectUrl !== undefined) {
		clearPendingAvatarPreview(registry, prepared.previewObjectUrl)
	}
	return result
}

export async function removeUserAvatarOptimistically(
	registry: AtomRegistry.AtomRegistry,
	options?: AuthApiClientOptions | undefined
): Promise<AvatarSyncResult> {
	const beforeProgress = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const prevProfile =
		beforeProgress.profile ??
		createDefaultUserAcademicProfile(beforeProgress.summary.userId)
	const userIdAtStart = prevProfile.userId
	const sessionGenAtStart = sessionGenerationByRegistry.get(registry) ?? 0
	const avatarKey = String(userIdAtStart)
	const ticket = userAvatarTracker.begin(
		registry,
		avatarKey,
		() => prevProfile.avatarUrl
	)

	clearPendingAvatarPreview(registry)

	updateStudentLearningLoopAtom(registry, (current) => {
		if (
			current.profile === undefined ||
			String(current.profile.userId) !== avatarKey
		) {
			return current
		}
		return {
			...current,
			profile: applyAcademicProfilePatch(current.profile, {
				avatarUrl: null
			})
		}
	})

	const result = await Effect.runPromise(
		AuthApiClient.removeUserAvatar(options).pipe(
			Effect.match({
				onFailure: (error): AvatarSyncResult => ({ ok: false, error }),
				onSuccess: (): AvatarSyncResult => ({
					ok: true,
					avatarUrl: undefined
				})
			})
		)
	)

	if (
		result.ok &&
		(sessionGenerationByRegistry.get(registry) ?? 0) === sessionGenAtStart
	) {
		const shouldApply = userAvatarTracker.commit(
			registry,
			avatarKey,
			ticket,
			undefined
		)
		if (shouldApply) {
			updateStudentLearningLoopAtom(registry, (current) => {
				if (
					current.profile === undefined ||
					String(current.profile.userId) !== avatarKey
				) {
					return current
				}
				return {
					...current,
					profile: applyAcademicProfilePatch(current.profile, {
						avatarUrl: null
					})
				}
			})
		}
	} else {
		const rollback = userAvatarTracker.reject(registry, avatarKey, ticket)
		if (
			!result.ok &&
			rollback.shouldRestore &&
			(sessionGenerationByRegistry.get(registry) ?? 0) === sessionGenAtStart
		) {
			updateStudentLearningLoopAtom(registry, (current) => {
				if (
					current.profile === undefined ||
					String(current.profile.userId) !== avatarKey
				) {
					return current
				}
				return {
					...current,
					profile: applyAcademicProfilePatch(current.profile, {
						avatarUrl: rollback.confirmed ?? null
					})
				}
			})
		}
	}

	return result
}

const hydratedSessionCompletedRegistries = new WeakSet<AtomRegistry.AtomRegistry>()
const hydratedSessionInFlightByRegistry = new WeakMap<
	AtomRegistry.AtomRegistry,
	Promise<void>
>()
const sessionGenerationByRegistry = new WeakMap<
	AtomRegistry.AtomRegistry,
	number
>()

const bumpSessionGeneration = (registry: AtomRegistry.AtomRegistry): number => {
	const next = (sessionGenerationByRegistry.get(registry) ?? 0) + 1
	sessionGenerationByRegistry.set(registry, next)
	return next
}

export function hydrateAuthenticatedSessionOnceFromServer(
	registry: AtomRegistry.AtomRegistry,
	options?: AuthApiClientOptions | undefined
): Promise<void> {
	if (
		globalThis.window === undefined ||
		hydratedSessionCompletedRegistries.has(registry)
	) {
		return Promise.resolve()
	}
	const existingInFlight = hydratedSessionInFlightByRegistry.get(registry)
	if (existingInFlight !== undefined) {
		return existingInFlight
	}
	const generationAtStart = sessionGenerationByRegistry.get(registry) ?? 0
	let settledSynchronously = false
	let hydrationPromise: Promise<void> | undefined
	hydrationPromise = Effect.runPromise(
		AuthApiClient.getSession(options).pipe(
			Effect.option,
			Effect.map((outerOpt) => {
				settledSynchronously = true
				if (
					hydrationPromise !== undefined &&
					hydratedSessionInFlightByRegistry.get(registry) === hydrationPromise
				) {
					hydratedSessionInFlightByRegistry.delete(registry)
				}
				if (
					(sessionGenerationByRegistry.get(registry) ?? 0) !== generationAtStart
				) {
					return
				}
				if (Option.isNone(outerOpt)) {
					return
				}
				hydratedSessionCompletedRegistries.add(registry)
				const sessionOpt = outerOpt.value
				if (Option.isSome(sessionOpt)) {
					hydrateAuthenticatedSessionInAtoms(registry, sessionOpt.value.user)
					return
				}
				const currentProgress = AsyncResult.getOrElse(
					registry.get(studentProgressAtom),
					() => EMPTY_PROGRESS_VIEW_DATA
				)
				const bootUserId = getBootScrubbedSignedInUserId()
				if (
					currentProgress.profile?.authStatus === "authenticated" ||
					bootUserId !== null
				) {
					signOutUserInAtoms(registry)
				}
			})
		)
	)
	if (!settledSynchronously) {
		hydratedSessionInFlightByRegistry.set(registry, hydrationPromise)
	}
	return hydrationPromise
}

export function signOutSessionWithServer(
	registry: AtomRegistry.AtomRegistry,
	options?: AuthApiClientOptions | undefined
): Promise<StudentLearningLoopState> {
	const nextGuestState = signOutUserInAtoms(registry)
	const signOutGeneration = sessionGenerationByRegistry.get(registry) ?? 0
	// Keep registry marked hydrated until the server sign-out succeeds so an immediate re-render or failed sign-out cannot re-fetch the stale session cookie.
	hydratedSessionCompletedRegistries.add(registry)
	return Effect.runPromise(
		AuthApiClient.signOut(options).pipe(
			Effect.result,
			Effect.map((signOutResult) => {
				if (
					(sessionGenerationByRegistry.get(registry) ?? 0) ===
						signOutGeneration &&
					Result.isSuccess(signOutResult)
				) {
					hydratedSessionCompletedRegistries.delete(registry)
				}
				return nextGuestState
			})
		)
	)
}

export function signInUserInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly email: string
		readonly displayName?: string | undefined
		readonly accountRole?: AccountRole | undefined
		readonly isNewUser?: boolean | undefined
	}
): StudentLearningLoopState {
	bumpSessionGeneration(registry)
	const cleanEmail = input.email.trim().toLowerCase()
	const derivedName =
		input.displayName?.trim() ||
		cleanEmail.split("@")[0]?.replace(/[._-]+/g, " ") ||
		"Học sinh Ahademy"
	const userId = UserId.makeUnsafe(
		`user-${cleanEmail.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "student"}`
	)
	wipeIfSwitchingSignedInUser(registry, userId)
	registry.set(
		hydratedAdminGuardActorAtom,
		input.accountRole === "admin" ? { role: "admin" } : { role: "student" }
	)

	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevUserId = current.profile?.userId
		const isDifferentNonGuestUser =
			prevUserId !== undefined &&
			String(prevUserId) !== "guest" &&
			String(prevUserId) !== String(userId)
		const baseState = isDifferentNonGuestUser
			? createEmptyLearningLoopState(userId)
			: current
		const prevProfile = isDifferentNonGuestUser
			? createDefaultUserAcademicProfile(userId)
			: (baseState.profile ?? createDefaultUserAcademicProfile(userId))
		const onboardingCompleted =
			input.isNewUser === true
				? false
				: prevProfile.onboardingCompleted === true
		const nextProfile: UserAcademicProfile = {
			...prevProfile,
			userId,
			displayName: derivedName,
			email: cleanEmail,
			accountRole: input.accountRole ?? "student",
			authStatus: "authenticated",
			onboardingCompleted
		}
		const mergedExamAttemptSummaries = mergeUserExamAttemptSummaries(
			String(userId),
			baseState.examAttemptSummaries
		)

		return {
			...baseState,
			summary: {
				...baseState.summary,
				userId
			},
			...(mergedExamAttemptSummaries.length > 0
				? { examAttemptSummaries: mergedExamAttemptSummaries }
				: {}),
			profile: nextProfile
		}
	})
}

export function dismissUserOnboardingInAtoms(
	registry: AtomRegistry.AtomRegistry
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		return {
			...current,
			profile: applyAcademicProfilePatch(
				prevProfile,
				{},
				{
					onboardingCompleted: true
				}
			)
		}
	})
}

interface MutableTeacherVerificationInput {
	displayName: string
	email: string
	schoolName: string
	focusSubjects: ReadonlyArray<Subject>
	credentialNote: string
	teacherDepartment: string
	teacherPortfolioUrl?: string
}

export function completeUserOnboardingInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input:
		| {
				readonly role: "student"
				readonly displayName: string
				readonly gradeOrTrack: StudentGradeTrack
				readonly schoolName: string
				readonly targetSchoolName?: string | undefined
				readonly focusSubjects: ReadonlyArray<Subject>
		  }
		| {
				readonly role: "teacher"
				readonly displayName: string
				readonly email: string
				readonly schoolName: string
				readonly teacherDepartment: string
				readonly focusSubjects: ReadonlyArray<Subject>
				readonly verificationTrack: "institutional_email" | "portfolio_proof"
				readonly teacherPortfolioUrl?: string | undefined
				readonly credentialNote?: string | undefined
		  }
): StudentLearningLoopState {
	if (input.role === "teacher") {
		const combinedCredentialNote = [
			`Tổ bộ môn: ${input.teacherDepartment}`,
			input.verificationTrack === "institutional_email"
				? `Email trường (.edu.vn): ${input.email}`
				: `Học liệu / Danh sách GV trường: ${input.teacherPortfolioUrl ?? ""}`,
			input.credentialNote?.trim() ?? ""
		]
			.filter((part) => part.length > 0)
			.join(" • ")

		const verificationInput: MutableTeacherVerificationInput = {
			displayName: input.displayName,
			email: input.email,
			schoolName: input.schoolName,
			focusSubjects: input.focusSubjects,
			credentialNote: combinedCredentialNote,
			teacherDepartment: input.teacherDepartment
		}
		if (input.teacherPortfolioUrl !== undefined) {
			verificationInput.teacherPortfolioUrl = input.teacherPortfolioUrl
		}
		requestTeacherVerificationInAtoms(registry, verificationInput)
		const currentProgress = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		return {
			...EMPTY_PROGRESS_VIEW_DATA,
			...currentProgress,
			mistakeQueue: currentProgress.mistakeQueue ?? []
		}
	}

	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		const userId =
			String(prevProfile.userId) === "guest"
				? UserId.makeUnsafe("student-member")
				: prevProfile.userId
		const { targetSchoolName: _prevTargetSchoolName, ...restPrevProfile } =
			prevProfile
		const cleanTargetSchoolName = normalizeOptionalSchoolName(
			input.targetSchoolName
		)
		const nextProfile: MutableAcademicProfile = {
			...restPrevProfile,
			userId,
			displayName: input.displayName.trim() || prevProfile.displayName,
			accountRole: prevProfile.accountRole === "admin" ? "admin" : "student",
			gradeOrTrack: input.gradeOrTrack,
			schoolName: input.schoolName.trim(),
			focusSubjects: [...input.focusSubjects],
			authStatus: "authenticated",
			onboardingCompleted: true
		}
		if (cleanTargetSchoolName !== undefined) {
			nextProfile.targetSchoolName = cleanTargetSchoolName
		}
		return {
			...current,
			summary: {
				...current.summary,
				userId
			},
			profile: nextProfile
		}
	})
}

export function signOutUserInAtoms(
	registry: AtomRegistry.AtomRegistry
): StudentLearningLoopState {
	wipeUserScopedSessionState(registry)
	const guestId = UserId.makeUnsafe("guest")
	return updateStudentLearningLoopAtom(registry, () =>
		createEmptyLearningLoopState(guestId)
	)
}

export function requestTeacherVerificationInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly displayName: string
		readonly email: string
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly credentialNote: string
		readonly teacherDepartment?: string | undefined
		readonly teacherPortfolioUrl?: string | undefined
	}
): TeacherVerificationRequestRecord {
	const submittedAtEpochMs = Date.now()
	const updatedState = updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		const nextProfile: MutableAcademicProfile = {
			...prevProfile,
			displayName: input.displayName,
			email: input.email,
			schoolName: input.schoolName,
			focusSubjects: [...input.focusSubjects],
			accountRole: prevProfile.accountRole === "admin" ? "admin" : "teacher",
			teacherVerificationStatus: "pending",
			authStatus: "authenticated",
			onboardingCompleted: true,
			verificationCredentialNote: input.credentialNote
		}
		if (input.teacherDepartment !== undefined) {
			nextProfile.teacherDepartment = input.teacherDepartment
		}
		if (input.teacherPortfolioUrl !== undefined) {
			nextProfile.teacherPortfolioUrl = input.teacherPortfolioUrl
		}
		return {
			...current,
			profile: nextProfile
		}
	})

	const userId =
		updatedState.profile?.userId ?? UserId.makeUnsafe("guest")
	const requestRecord: TeacherVerificationRequestRecord = {
		userId,
		displayName: input.displayName,
		email: input.email,
		schoolName: input.schoolName,
		focusSubjects: [...input.focusSubjects],
		credentialNote: input.credentialNote,
		status: "pending",
		submittedAtEpochMs
	}

	dispatchAhademyRpc("RequestTeacherVerification", {
		userId,
		displayName: input.displayName,
		email: input.email,
		schoolName: input.schoolName,
		focusSubjects: input.focusSubjects,
		credentialNote: input.credentialNote,
		submittedAtEpochMs
	})

	const currentCommunity = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const existingRequests = currentCommunity.teacherVerificationRequests ?? []
	const nextRequests = [
		requestRecord,
		...existingRequests.filter((item) => item.userId !== userId)
	]
	persistCommunityState(registry, {
		...currentCommunity,
		teacherVerificationRequests: nextRequests
	})

	return requestRecord
}
