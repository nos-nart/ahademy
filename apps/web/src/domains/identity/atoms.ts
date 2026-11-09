import {
	type AccountRole,
	type AvatarAccessoryId,
	type AvatarFrameId,
	type ConceptSearchDifficultyFilter,
	createDefaultUserAcademicProfile,
	type StudentGradeTrack,
	type StudentLearningLoopState,
	type Subject,
	type TeacherVerificationRequestRecord,
	type UserAcademicProfile,
	UserId
} from "@ahademy/domain"
import { AsyncResult, type AtomRegistry } from "effect/reactivity"
import { dispatchAhademyRpc } from "../../shared/rpc-client"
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

export function updateUserAcademicProfileInAtoms(
	registry: AtomRegistry.AtomRegistry,
	patch: {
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
	}
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		const nextProfile: UserAcademicProfile = {
			...prevProfile,
			authStatus: "authenticated",
			onboardingCompleted: true,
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
			...(patch.schoolName !== undefined
				? { schoolName: patch.schoolName }
				: {}),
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
				: {})
		}
		return {
			...current,
			profile: nextProfile
		}
	})
}

export function saveLearningPreferencesInAtoms(
	registry: AtomRegistry.AtomRegistry,
	patch: {
		readonly gradeOrTrack?: StudentGradeTrack | undefined
		readonly focusSubjects?: ReadonlyArray<Subject> | undefined
		readonly focusedTopicSlugs?: ReadonlyArray<string> | undefined
		readonly preferredDifficulty?: ConceptSearchDifficultyFilter | undefined
		readonly preferProfileFilterOnHome?: boolean | undefined
	}
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		const nextProfile: UserAcademicProfile = {
			...prevProfile,
			...(patch.gradeOrTrack !== undefined
				? { gradeOrTrack: patch.gradeOrTrack }
				: {}),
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
				: { preferProfileFilterOnHome: true })
		}
		return {
			...current,
			profile: nextProfile
		}
	})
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
				: prevProfile.authStatus === "authenticated" &&
					prevProfile.onboardingCompleted === true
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
	const guestId = UserId.makeUnsafe("guest")
	return updateStudentLearningLoopAtom(registry, (current) => ({
		...current,
		summary: {
			...current.summary,
			userId: guestId
		},
		profile: createDefaultUserAcademicProfile(guestId)
	}))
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
