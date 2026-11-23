import {
	type AccountRole,
	type AdminGuardActor,
	type AvatarAccessoryId,
	type AvatarFrameId,
	type ConceptSearchDifficultyFilter,
	type CustomExamCountdown,
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	type IsoDateString,
	StudentGradeTrack,
	type StudentLearningLoopState,
	STUDENT_SCHEDULE_STORAGE_KEY,
	StudentScheduleEvents,
	type Subject,
	type TeacherVerificationRequestRecord,
	TeacherVerificationStatus,
	type UserAcademicProfile,
	UserId
} from "@ahademy/domain"
import { Effect, Option, Schema } from "effect"
import { AsyncResult, type AtomRegistry } from "effect/reactivity"
import { StudentScheduleMachineAtom } from "../../shared/atom-runtime"
import {
	AuthApiClient,
	type AuthApiClientOptions,
	type AuthSessionUser
} from "../../shared/auth-client"
import { clearByokBrowserStorage } from "../../shared/byok-storage"
import { dispatchAhademyRpc } from "../../shared/rpc-client"
import { storageServiceImplementation } from "../../shared/storage-service-live"
import {
	communityStateAtom,
	EMPTY_COMMUNITY_VIEW_DATA
} from "../community/atoms"
import {
	EMPTY_PROGRESS_VIEW_DATA,
	studentProgressAtom,
	updateStudentLearningLoopAtom
} from "../progress/atoms"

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
				? undefined
				: (patch.pinnedBadgeId ?? prevPinnedBadgeId)
		const nextProfile: UserAcademicProfile = {
			...restProfile,
			...(patch.avatarFrameId !== undefined
				? { avatarFrameId: patch.avatarFrameId }
				: {}),
			...(patch.avatarAccessoryId !== undefined
				? { avatarAccessoryId: patch.avatarAccessoryId }
				: {}),
			...(nextPinnedBadgeId !== undefined
				? { pinnedBadgeId: nextPinnedBadgeId }
				: {})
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
	return {
		...restProfile,
		...overrides,
		...(patch.displayName !== undefined
			? { displayName: patch.displayName }
			: {}),
		...(patch.email !== undefined ? { email: patch.email } : {}),
		...(patch.accountRole !== undefined
			? { accountRole: patch.accountRole }
			: {}),
		...(patch.gradeOrTrack !== undefined
			? { gradeOrTrack: patch.gradeOrTrack }
			: {}),
		...(patch.schoolName !== undefined ? { schoolName: patch.schoolName } : {}),
		...(patch.focusSubjects !== undefined
			? { focusSubjects: [...patch.focusSubjects] }
			: {}),
		...(patch.focusedTopicSlugs !== undefined
			? { focusedTopicSlugs: [...patch.focusedTopicSlugs] }
			: {}),
		...(patch.preferredDifficulty !== undefined
			? { preferredDifficulty: patch.preferredDifficulty }
			: {}),
		...(patch.preferProfileFilterOnHome !== undefined
			? { preferProfileFilterOnHome: patch.preferProfileFilterOnHome }
			: {}),
		...(patch.avatarFrameId !== undefined
			? { avatarFrameId: patch.avatarFrameId }
			: {}),
		...(patch.avatarAccessoryId !== undefined
			? { avatarAccessoryId: patch.avatarAccessoryId }
			: {}),
		...(patch.pinnedBadgeId !== undefined
			? { pinnedBadgeId: patch.pinnedBadgeId }
			: {}),
		...(nextBirthDate !== undefined ? { birthDate: nextBirthDate } : {}),
		...(nextCustomExamCountdown !== undefined
			? { customExamCountdown: nextCustomExamCountdown }
			: {})
	}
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
		banned: user.banned === true,
		banReason: user.banReason ?? undefined
	}
}

export function hydrateAuthenticatedSessionInAtoms(
	registry: AtomRegistry.AtomRegistry,
	user: AuthSessionUser
): StudentLearningLoopState {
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

	return updateStudentLearningLoopAtom(registry, (current) => {
		const isSameUser =
			current.profile !== undefined &&
			String(current.profile.userId) === String(userId)
		const baseProfile = isSameUser
			? current.profile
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
		const nextAccountRole = resolveAccountRoleFromSessionUser(
			user,
			baseProfile.accountRole
		)
		const nextProfile: UserAcademicProfile = {
			...baseProfile,
			userId,
			displayName,
			email: cleanEmail,
			accountRole: nextAccountRole,
			gradeOrTrack: nextGradeOrTrack,
			schoolName: nextSchoolName,
			teacherVerificationStatus: nextTeacherStatus,
			authStatus: "authenticated",
			onboardingCompleted: user.onboardingCompleted === true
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

export function syncOnboardingProfileToAuthServer(
	input: {
		readonly name?: string | undefined
		readonly gradeOrTrack?: StudentGradeTrack | undefined
		readonly schoolName?: string | undefined
		readonly onboardingCompleted?: boolean | undefined
	},
	options?: AuthApiClientOptions | undefined
): Promise<void> {
	return Effect.runPromise(
		AuthApiClient.updateUserProfile(input, options).pipe(Effect.ignore)
	)
}

const hydratedSessionRegistries = new WeakSet<AtomRegistry.AtomRegistry>()

export function hydrateAuthenticatedSessionOnceFromServer(
	registry: AtomRegistry.AtomRegistry,
	options?: AuthApiClientOptions | undefined
): Promise<void> {
	if (
		globalThis.window === undefined ||
		hydratedSessionRegistries.has(registry)
	) {
		return Promise.resolve()
	}
	hydratedSessionRegistries.add(registry)
	return Effect.runPromise(
		AuthApiClient.getSession(options).pipe(
			Effect.option,
			Effect.map((outerOpt) => {
				const sessionOpt = Option.flatten(outerOpt)
				if (Option.isSome(sessionOpt)) {
					hydrateAuthenticatedSessionInAtoms(registry, sessionOpt.value.user)
				}
			})
		)
	)
}

export function signOutSessionWithServer(
	registry: AtomRegistry.AtomRegistry,
	options?: AuthApiClientOptions | undefined
): Promise<StudentLearningLoopState> {
	hydratedSessionRegistries.delete(registry)
	const nextGuestState = signOutUserInAtoms(registry)
	return Effect.runPromise(
		AuthApiClient.signOut(options).pipe(
			Effect.ignore,
			Effect.as(nextGuestState)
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
	const cleanEmail = input.email.trim().toLowerCase()
	const derivedName =
		input.displayName?.trim() ||
		cleanEmail.split("@")[0]?.replace(/[._-]+/g, " ") ||
		"Học sinh Ahademy"
	const userId = UserId.makeUnsafe(
		`user-${cleanEmail.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "student"}`
	)

	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(userId)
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
			...current,
			summary: {
				...current.summary,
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

export function completeUserOnboardingInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input:
		| {
				readonly role: "student"
				readonly displayName: string
				readonly gradeOrTrack: StudentGradeTrack
				readonly schoolName: string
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

		requestTeacherVerificationInAtoms(registry, {
			displayName: input.displayName,
			email: input.email,
			schoolName: input.schoolName,
			focusSubjects: input.focusSubjects,
			credentialNote: combinedCredentialNote,
			teacherDepartment: input.teacherDepartment,
			...(input.teacherPortfolioUrl !== undefined
				? { teacherPortfolioUrl: input.teacherPortfolioUrl }
				: {})
		})
		return AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		) as StudentLearningLoopState
	}

	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		const userId =
			String(prevProfile.userId) === "guest"
				? UserId.makeUnsafe("student-member")
				: prevProfile.userId
		const nextProfile: UserAcademicProfile = {
			...prevProfile,
			userId,
			displayName: input.displayName.trim() || prevProfile.displayName,
			accountRole: "student",
			gradeOrTrack: input.gradeOrTrack,
			schoolName: input.schoolName.trim(),
			focusSubjects: [...input.focusSubjects],
			authStatus: "authenticated",
			onboardingCompleted: true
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
	clearByokBrowserStorage()
	storageServiceImplementation.removeItem(STUDENT_SCHEDULE_STORAGE_KEY)
	if (AsyncResult.isSuccess(registry.get(StudentScheduleMachineAtom.ref))) {
		registry.set(
			StudentScheduleMachineAtom.send,
			StudentScheduleEvents.DetachSignedInUser()
		)
	}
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
		const nextProfile: UserAcademicProfile = {
			...prevProfile,
			displayName: input.displayName,
			email: input.email,
			schoolName: input.schoolName,
			focusSubjects: [...input.focusSubjects],
			accountRole: "teacher",
			teacherVerificationStatus: "pending",
			authStatus: "authenticated",
			onboardingCompleted: true,
			verificationCredentialNote: input.credentialNote,
			...(input.teacherDepartment !== undefined
				? { teacherDepartment: input.teacherDepartment }
				: {}),
			...(input.teacherPortfolioUrl !== undefined
				? { teacherPortfolioUrl: input.teacherPortfolioUrl }
				: {})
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
	registry.set(
		communityStateAtom,
		AsyncResult.success({
			...currentCommunity,
			teacherVerificationRequests: nextRequests
		})
	)

	return requestRecord
}
