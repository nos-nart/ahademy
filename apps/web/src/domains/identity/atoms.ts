import {
	type AccountRole,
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
import { updateStudentLearningLoopAtom } from "../progress/atoms"

export function updateUserAcademicProfileInAtoms(
	registry: AtomRegistry.AtomRegistry,
	patch: {
		readonly displayName?: string | undefined
		readonly email?: string | undefined
		readonly accountRole?: AccountRole | undefined
		readonly gradeOrTrack?: StudentGradeTrack | undefined
		readonly schoolName?: string | undefined
		readonly focusSubjects?: ReadonlyArray<Subject> | undefined
	}
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		const nextProfile: UserAcademicProfile = {
			...prevProfile,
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
				: {})
		}
		return {
			...current,
			profile: nextProfile
		}
	})
}

export function requestTeacherVerificationInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly displayName: string
		readonly email: string
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly credentialNote: string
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
			verificationCredentialNote: input.credentialNote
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
