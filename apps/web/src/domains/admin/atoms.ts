import {
	createDefaultUserAcademicProfile,
	type TeacherVerificationDecision,
	type ThreadId,
	UserId
} from "@ahademy/domain"
import { AsyncResult, type AtomRegistry } from "effect/reactivity"
import { dispatchAhademyRpc } from "../../shared/rpc-client"
import {
	communityStateAtom,
	EMPTY_COMMUNITY_VIEW_DATA,
	type ModerationUserAccountEntry,
	persistCommunityState
} from "../community/atoms"
import {
	EMPTY_PROGRESS_VIEW_DATA,
	studentProgressAtom,
	updateStudentLearningLoopAtom
} from "../progress/atoms"

function resolveActiveAdminActorId(registry: AtomRegistry.AtomRegistry): UserId {
	const currentProgress = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const userId = currentProgress.profile?.userId
	if (
		userId !== undefined &&
		String(userId).trim().length > 0 &&
		String(userId) !== "guest"
	) {
		return userId
	}
	return UserId.makeUnsafe("user-admin-1")
}

export function toggleCommunityThreadHiddenInAtoms(
	registry: AtomRegistry.AtomRegistry,
	threadId: ThreadId,
	nextHidden: boolean
): void {
	const actorUserId = resolveActiveAdminActorId(registry)
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const existingThread = current.threads.find(
		(item) => item.thread.threadId === threadId
	)?.thread
	dispatchAhademyRpc("UpdateCommunityPost", {
		actorUserId,
		threadId,
		title: existingThread?.title ?? "Chủ đề thảo luận",
		bodyMarkdown: existingThread?.bodyMarkdown ?? "Nội dung thảo luận.",
		isHidden: nextHidden
	})
	persistCommunityState(registry, {
		...current,
		threads: current.threads.map((item) =>
			item.thread.threadId === threadId
				? { ...item, thread: { ...item.thread, isHidden: nextHidden } }
				: item
		)
	})
}

export function banUserAccountInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly userId: string
		readonly banReason: string
		readonly hideUserContributions: boolean
	}
): void {
	dispatchAhademyRpc("BanUserAccount", {
		actorUserId: resolveActiveAdminActorId(registry),
		targetUserId: input.userId,
		banReason: input.banReason,
		hideUserContributions: input.hideUserContributions
	})
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const exists = current.moderationUsers.some((u) => u.userId === input.userId)
	const nextUsers: ReadonlyArray<ModerationUserAccountEntry> = exists
		? current.moderationUsers.map((u) =>
				u.userId === input.userId
					? {
							...u,
							isBanned: true,
							banReason: input.banReason,
							bannedAtIso: new Date().toISOString()
						}
					: u
			)
		: [
				{
					userId: input.userId,
					displayName: input.userId,
					email: `${input.userId}@student.ahademy.vn`,
					isBanned: true,
					banReason: input.banReason,
					bannedAtIso: new Date().toISOString()
				},
				...current.moderationUsers
			]

	const nextThreads = input.hideUserContributions
		? current.threads.map((item) =>
				item.thread.authorId === input.userId
					? { ...item, thread: { ...item.thread, isHidden: true } }
					: item
			)
		: current.threads
	const nextAnalogies = input.hideUserContributions
		? current.communityAnalogies.map((analogy) =>
				analogy.authorId === input.userId
					? { ...analogy, status: "hidden" as const }
					: analogy
			)
		: current.communityAnalogies

	persistCommunityState(registry, {
		...current,
		threads: nextThreads,
		communityAnalogies: nextAnalogies,
		moderationUsers: nextUsers
	})
}

export function unbanUserAccountInAtoms(
	registry: AtomRegistry.AtomRegistry,
	userId: string
): void {
	dispatchAhademyRpc("UnbanUserAccount", {
		actorUserId: resolveActiveAdminActorId(registry),
		targetUserId: userId
	})
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	persistCommunityState(registry, {
		...current,
		moderationUsers: current.moderationUsers.map((u) =>
			u.userId === userId
				? {
						userId: u.userId,
						displayName: u.displayName,
						email: u.email,
						isBanned: false
					}
				: u
		)
	})
}

export function reviewTeacherVerificationInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly targetUserId: UserId
		readonly decision: TeacherVerificationDecision
		readonly reviewNote?: string | undefined
	}
): void {
	const reviewedAtEpochMs = Date.now()
	const actorUserId = resolveActiveAdminActorId(registry)

	dispatchAhademyRpc("ReviewTeacherVerification", {
		actorUserId,
		targetUserId: input.targetUserId,
		decision: input.decision,
		...(input.reviewNote !== undefined ? { reviewNote: input.reviewNote } : {}),
		reviewedAtEpochMs
	})

	const currentCommunity = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const existingRequests = currentCommunity.teacherVerificationRequests ?? []
	const nextRequests = existingRequests.map((item) => {
		if (item.userId !== input.targetUserId) {
			return item
		}
		const { reviewNote: _prevReviewNote, ...restItem } = item
		return {
			...restItem,
			status: input.decision,
			reviewedByAdminId: actorUserId,
			reviewedAtEpochMs,
			...(input.reviewNote !== undefined
				? { reviewNote: input.reviewNote }
				: {})
		}
	})
	persistCommunityState(registry, {
		...currentCommunity,
		teacherVerificationRequests: nextRequests
	})

	updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		if (prevProfile.userId !== input.targetUserId) {
			return current
		}
		const {
			rejectionReason: _prevRejectionReason,
			verifiedByAdminId: _prevVerifiedBy,
			verifiedAtEpochMs: _prevVerifiedAt,
			...restProfile
		} = prevProfile
		const nextAccountRole =
			input.decision === "verified" && prevProfile.accountRole !== "admin"
				? ("teacher" as const)
				: prevProfile.accountRole
		return {
			...current,
			profile: {
				...restProfile,
				accountRole: nextAccountRole,
				teacherVerificationStatus: input.decision,
				...(input.decision === "verified"
					? {
							verifiedByAdminId: actorUserId,
							verifiedAtEpochMs: reviewedAtEpochMs
						}
					: {}),
				...(input.decision === "rejected" && input.reviewNote !== undefined
					? { rejectionReason: input.reviewNote }
					: {})
			}
		}
	})
}
