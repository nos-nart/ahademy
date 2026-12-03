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
	normalizeOptionalSchoolName,
	ProviderConfigEvents,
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
import { clearByokBrowserStorage } from "../../shared/byok-storage"
import { dispatchAhademyRpc } from "../../shared/rpc-client"
import {
	clearUserScopedStorageManifest,
	runUserSessionResetHooks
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
	EMPTY_PROGRESS_VIEW_DATA,
	studentProgressAtom,
	studioCustomFlashcardsAtom,
	studioQuizAttemptsAtom,
	updateStudentLearningLoopAtom
} from "../progress/atoms"

export const hydratedAdminGuardActorAtom = Atom.make<
	AdminGuardActor | undefined
>(undefined)

export function wipeUserScopedSessionState(
	registry: AtomRegistry.AtomRegistry
): void {
	clearByokBrowserStorage()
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
	registry.set(
		StudentScheduleMachineAtom.send,
		StudentScheduleEvents.DetachSignedInUser()
	)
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
	if (
		prevActiveUserId !== undefined &&
		String(prevActiveUserId) !== "guest" &&
		String(prevActiveUserId) !== String(nextUserId)
	) {
		wipeUserScopedSessionState(registry)
	}
}

export function hydrateAuthenticatedSessionInAtoms(
	registry: AtomRegistry.AtomRegistry,
	user: AuthSessionUser
): StudentLearningLoopState {
	bumpSessionGeneration(registry)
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
			...restBaseProfile
		} = baseProfile
		const nextTargetSchoolName =
			user.targetSchoolName !== undefined && user.targetSchoolName !== null
				? normalizeOptionalSchoolName(user.targetSchoolName)
				: prevTargetSchoolName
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
		return {
			...baseState,
			summary: {
				...baseState.summary,
				userId
			},
			profile: nextProfile
		}
	})
}

export type AuthProfileSyncResult =
	| { readonly ok: true }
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
	const hydrationPromise = Effect.runPromise(
		AuthApiClient.getSession(options).pipe(
			Effect.option,
			Effect.map((outerOpt) => {
				if (hydratedSessionInFlightByRegistry.get(registry) === hydrationPromise) {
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
				if (currentProgress.profile?.authStatus === "authenticated") {
					signOutUserInAtoms(registry)
				}
			})
		)
	)
	hydratedSessionInFlightByRegistry.set(registry, hydrationPromise)
	return hydrationPromise
}

export function signOutSessionWithServer(
	registry: AtomRegistry.AtomRegistry,
	options?: AuthApiClientOptions | undefined
): Promise<StudentLearningLoopState> {
	const signOutGeneration = bumpSessionGeneration(registry)
	hydratedSessionInFlightByRegistry.delete(registry)
	// Keep registry marked hydrated until the server sign-out succeeds so an immediate re-render or failed sign-out cannot re-fetch the stale session cookie.
	hydratedSessionCompletedRegistries.add(registry)
	const nextGuestState = signOutUserInAtoms(registry)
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
		return {
			...baseState,
			summary: {
				...baseState.summary,
				userId
			},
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
