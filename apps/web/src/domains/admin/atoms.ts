import {
	type AhademyRpcTag,
	createDefaultUserAcademicProfile,
	type TeacherVerificationDecision,
	type TeacherVerificationRequestRecord,
	type ThreadId,
	UserId
} from "@ahademy/domain"
import { Effect, Exit } from "effect"
import { AsyncResult, type AtomRegistry } from "effect/reactivity"
import { callAhademyRpc } from "../../shared/rpc-client"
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
import { registerUserSessionResetHook } from "../../shared/storage-service-live"

let adminMutationEpoch = 0
registerUserSessionResetHook(() => {
	adminMutationEpoch += 1
})

function resolveActiveAdminActorId(
	registry: AtomRegistry.AtomRegistry
): UserId | null {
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
	return null
}

type AdminRpcOutcome<R> =
	| { readonly status: "server_success"; readonly value: R }
	| { readonly status: "local_only" }
	| { readonly status: "rejected" }

async function executeAdminRpc<R>(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>
): Promise<AdminRpcOutcome<R>> {
	const exit = await Effect.runPromiseExit(
		Effect.tryPromise(() => callAhademyRpc<R>(tag, payload))
	)
	if (Exit.isFailure(exit)) {
		return { status: "rejected" }
	}
	if (exit.value === null) {
		return globalThis.window === undefined
			? { status: "local_only" }
			: { status: "rejected" }
	}
	return { status: "server_success", value: exit.value }
}

export async function toggleCommunityThreadHiddenInAtoms(
	registry: AtomRegistry.AtomRegistry,
	threadId: ThreadId,
	nextHidden: boolean
): Promise<boolean> {
	const actorUserId = resolveActiveAdminActorId(registry)
	if (actorUserId === null && globalThis.window !== undefined) {
		return false
	}
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const existingThread = current.threads.find(
		(item) => item.thread.threadId === threadId
	)?.thread
	const previousHidden = existingThread?.isHidden

	persistCommunityState(registry, {
		...current,
		threads: current.threads.map((item) =>
			item.thread.threadId === threadId
				? { ...item, thread: { ...item.thread, isHidden: nextHidden } }
				: item
		)
	})

	if (actorUserId === null) {
		return true
	}

	const epoch = adminMutationEpoch
	const outcome = await executeAdminRpc("UpdateCommunityPost", {
		actorUserId,
		threadId,
		title: existingThread?.title ?? "Chủ đề thảo luận",
		bodyMarkdown: existingThread?.bodyMarkdown ?? "Nội dung thảo luận.",
		isHidden: nextHidden
	})

	if (outcome.status === "rejected") {
		if (epoch === adminMutationEpoch && previousHidden !== undefined) {
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			persistCommunityState(registry, {
				...latest,
				threads: latest.threads.map((item) =>
					item.thread.threadId === threadId
						? { ...item, thread: { ...item.thread, isHidden: previousHidden } }
						: item
				)
			})
		}
		return false
	}
	return true
}

export async function banUserAccountInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly userId: string
		readonly banReason: string
		readonly hideUserContributions: boolean
	}
): Promise<boolean> {
	const actorUserId = resolveActiveAdminActorId(registry)
	if (actorUserId === null && globalThis.window !== undefined) {
		return false
	}
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const prevUserEntry = current.moderationUsers.find(
		(u) => u.userId === input.userId
	)
	const prevThreadHiddenById = new Map<string, boolean>()
	for (const item of current.threads) {
		if (item.thread.authorId === input.userId) {
			prevThreadHiddenById.set(item.thread.threadId, item.thread.isHidden)
		}
	}
	const prevAnalogyStatusById = new Map<string, "pending" | "approved" | "hidden">()
	for (const analogy of current.communityAnalogies) {
		if (analogy.authorId === input.userId) {
			prevAnalogyStatusById.set(analogy.analogyId, analogy.status)
		}
	}

	const exists = prevUserEntry !== undefined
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

	if (actorUserId === null) {
		return true
	}

	const epoch = adminMutationEpoch
	const outcome = await executeAdminRpc("BanUserAccount", {
		actorUserId,
		targetUserId: input.userId,
		banReason: input.banReason,
		hideUserContributions: input.hideUserContributions
	})

	if (outcome.status === "rejected") {
		if (epoch === adminMutationEpoch) {
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			const restoredUsers =
				prevUserEntry !== undefined
					? latest.moderationUsers.map((u) =>
							u.userId === input.userId ? prevUserEntry : u
						)
					: latest.moderationUsers.filter((u) => u.userId !== input.userId)
			const restoredThreads = input.hideUserContributions
				? latest.threads.map((item) => {
						const prevHidden = prevThreadHiddenById.get(item.thread.threadId)
						return prevHidden !== undefined
							? { ...item, thread: { ...item.thread, isHidden: prevHidden } }
							: item
					})
				: latest.threads
			const restoredAnalogies = input.hideUserContributions
				? latest.communityAnalogies.map((analogy) => {
						const prevStatus = prevAnalogyStatusById.get(analogy.analogyId)
						return prevStatus !== undefined
							? { ...analogy, status: prevStatus }
							: analogy
					})
				: latest.communityAnalogies
			persistCommunityState(registry, {
				...latest,
				threads: restoredThreads,
				communityAnalogies: restoredAnalogies,
				moderationUsers: restoredUsers
			})
		}
		return false
	}
	return true
}

export async function unbanUserAccountInAtoms(
	registry: AtomRegistry.AtomRegistry,
	userId: string
): Promise<boolean> {
	const actorUserId = resolveActiveAdminActorId(registry)
	if (actorUserId === null && globalThis.window !== undefined) {
		return false
	}
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const prevUserEntry = current.moderationUsers.find((u) => u.userId === userId)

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

	if (actorUserId === null) {
		return true
	}

	const epoch = adminMutationEpoch
	const outcome = await executeAdminRpc("UnbanUserAccount", {
		actorUserId,
		targetUserId: userId
	})

	if (outcome.status === "rejected") {
		if (epoch === adminMutationEpoch && prevUserEntry !== undefined) {
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			persistCommunityState(registry, {
				...latest,
				moderationUsers: latest.moderationUsers.map((u) =>
					u.userId === userId ? prevUserEntry : u
				)
			})
		}
		return false
	}
	return true
}

function applyTeacherVerificationDecisionToProfile(
	current: ReturnType<typeof studentProgressAtom.read> extends never ? never : Parameters<Parameters<typeof updateStudentLearningLoopAtom>[1]>[0],
	input: {
		readonly targetUserId: UserId
		readonly decision: TeacherVerificationDecision
		readonly reviewerId: UserId
		readonly reviewedAtEpochMs: number
		readonly reviewNote?: string | undefined
	}
) {
	const prevProfile =
		current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
	if (String(prevProfile.userId) !== String(input.targetUserId)) {
		return current
	}
	const {
		rejectionReason: _prevRejectionReason,
		verifiedByAdminId: _prevVerifiedBy,
		verifiedAtEpochMs: _prevVerifiedAt,
		...restProfile
	} = prevProfile
	const nextAccountRole =
		prevProfile.accountRole === "admin"
			? ("admin" as const)
			: input.decision === "verified"
				? ("teacher" as const)
				: input.decision === "rejected"
					? ("student" as const)
					: prevProfile.accountRole
	return {
		...current,
		profile: {
			...restProfile,
			accountRole: nextAccountRole,
			teacherVerificationStatus: input.decision,
			...(input.decision === "verified"
				? {
						verifiedByAdminId: input.reviewerId,
						verifiedAtEpochMs: input.reviewedAtEpochMs
					}
				: {}),
			...(input.decision === "rejected" && input.reviewNote !== undefined
				? { rejectionReason: input.reviewNote }
				: {})
		}
	}
}

export async function reviewTeacherVerificationInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly targetUserId: UserId
		readonly decision: TeacherVerificationDecision
		readonly reviewNote?: string | undefined
	}
): Promise<boolean> {
	const reviewedAtEpochMs = Date.now()
	const actorUserId = resolveActiveAdminActorId(registry)
	if (actorUserId === null && globalThis.window !== undefined) {
		return false
	}
	const reviewerId = actorUserId ?? UserId.makeUnsafe("local-admin")

	const currentCommunity = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const existingRequests = currentCommunity.teacherVerificationRequests ?? []
	const prevRequest = existingRequests.find(
		(item) => String(item.userId) === String(input.targetUserId)
	)
	const nextRequests = existingRequests.map((item) => {
		if (String(item.userId) !== String(input.targetUserId)) {
			return item
		}
		const { reviewNote: _prevReviewNote, ...restItem } = item
		return {
			...restItem,
			status: input.decision,
			reviewedByAdminId: reviewerId,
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

	let prevMatchedProfileSnapshot:
		| ReturnType<typeof createDefaultUserAcademicProfile>
		| undefined
	let hadMatchingProfile = false

	updateStudentLearningLoopAtom(registry, (current) => {
		const candidateUserId = current.profile?.userId ?? current.summary.userId
		if (String(candidateUserId) !== String(input.targetUserId)) {
			return current
		}
		hadMatchingProfile = true
		prevMatchedProfileSnapshot = current.profile
		return applyTeacherVerificationDecisionToProfile(current, {
			targetUserId: input.targetUserId,
			decision: input.decision,
			reviewerId,
			reviewedAtEpochMs,
			reviewNote: input.reviewNote
		})
	})

	if (actorUserId === null) {
		return true
	}

	const epoch = adminMutationEpoch
	const outcome = await executeAdminRpc<TeacherVerificationRequestRecord>(
		"ReviewTeacherVerification",
		{
			actorUserId,
			targetUserId: input.targetUserId,
			decision: input.decision,
			...(input.reviewNote !== undefined ? { reviewNote: input.reviewNote } : {}),
			reviewedAtEpochMs
		}
	)

	if (outcome.status === "rejected") {
		if (epoch === adminMutationEpoch) {
			const latestCommunity = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			const latestRequests = latestCommunity.teacherVerificationRequests ?? []
			persistCommunityState(registry, {
				...latestCommunity,
				teacherVerificationRequests:
					prevRequest !== undefined
						? latestRequests.map((item) =>
								String(item.userId) === String(input.targetUserId)
									? prevRequest
									: item
							)
						: latestRequests
			})
			if (hadMatchingProfile) {
				updateStudentLearningLoopAtom(registry, (current) => {
					const activeUserId = current.profile?.userId ?? current.summary.userId
					if (String(activeUserId) !== String(input.targetUserId)) {
						return current
					}
					if (prevMatchedProfileSnapshot !== undefined) {
						return { ...current, profile: prevMatchedProfileSnapshot }
					}
					const { profile: _removed, ...restCurrent } = current
					return restCurrent
				})
			}
		}
		return false
	}

	if (outcome.status === "server_success" && epoch === adminMutationEpoch) {
		const record = outcome.value
		const latestCommunity = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		const latestRequests = latestCommunity.teacherVerificationRequests ?? []
		const hasEntry = latestRequests.some(
			(item) => String(item.userId) === String(record.userId)
		)
		persistCommunityState(registry, {
			...latestCommunity,
			teacherVerificationRequests: hasEntry
				? latestRequests.map((item) =>
						String(item.userId) === String(record.userId) ? record : item
					)
				: [record, ...latestRequests]
		})
		updateStudentLearningLoopAtom(registry, (current) => {
			const activeUserId = current.profile?.userId ?? current.summary.userId
			if (String(activeUserId) !== String(record.userId)) {
				return current
			}
			return applyTeacherVerificationDecisionToProfile(current, {
				targetUserId: record.userId,
				decision:
					record.status === "verified" || record.status === "rejected"
						? record.status
						: input.decision,
				reviewerId: record.reviewedByAdminId ?? reviewerId,
				reviewedAtEpochMs: record.reviewedAtEpochMs ?? reviewedAtEpochMs,
				reviewNote: record.reviewNote ?? input.reviewNote
			})
		})
	}

	return true
}
