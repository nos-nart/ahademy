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
import { createConfirmedEntityTracker } from "../../shared/optimistic-state"
import { callAhademyRpc } from "../../shared/rpc-client"
import {
	communityStateAtom,
	type CommunityViewData,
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

const threadHiddenTracker = createConfirmedEntityTracker<boolean | undefined>()

interface ConfirmedUserModerationSnapshot {
	readonly userEntry: ModerationUserAccountEntry | undefined
	readonly threadHiddenById: ReadonlyMap<string, boolean>
	readonly analogyStatusById: ReadonlyMap<
		string,
		"pending" | "approved" | "hidden"
	>
}

const userModerationTracker =
	createConfirmedEntityTracker<ConfirmedUserModerationSnapshot>()

interface ConfirmedTeacherVerificationSnapshot {
	readonly request: TeacherVerificationRequestRecord | undefined
	readonly hadMatchingProfile: boolean
	readonly profileSnapshot:
		| ReturnType<typeof createDefaultUserAcademicProfile>
		| undefined
}

const teacherVerificationTracker =
	createConfirmedEntityTracker<ConfirmedTeacherVerificationSnapshot>()

function readUserModerationSnapshot(
	data: CommunityViewData,
	userId: string
): ConfirmedUserModerationSnapshot {
	const threadHiddenById = new Map<string, boolean>()
	for (const item of data.threads) {
		if (item.thread.authorId === userId) {
			threadHiddenById.set(item.thread.threadId, item.thread.isHidden)
		}
	}
	const analogyStatusById = new Map<
		string,
		"pending" | "approved" | "hidden"
	>()
	for (const analogy of data.communityAnalogies) {
		if (analogy.authorId === userId) {
			analogyStatusById.set(analogy.analogyId, analogy.status)
		}
	}
	return {
		userEntry: data.moderationUsers.find((u) => u.userId === userId),
		threadHiddenById,
		analogyStatusById
	}
}

function restoreUserModerationSnapshot(
	latest: CommunityViewData,
	userId: string,
	snapshot: ConfirmedUserModerationSnapshot
): CommunityViewData {
	const hasEntryInLatest = latest.moderationUsers.some(
		(u) => u.userId === userId
	)
	const restoredUsers =
		snapshot.userEntry !== undefined
			? hasEntryInLatest
				? latest.moderationUsers.map((u) =>
						u.userId === userId ? snapshot.userEntry! : u
					)
				: [snapshot.userEntry, ...latest.moderationUsers]
			: latest.moderationUsers.filter((u) => u.userId !== userId)
	const restoredThreads = latest.threads.map((item) => {
		const prevHidden = snapshot.threadHiddenById.get(item.thread.threadId)
		return prevHidden !== undefined
			? { ...item, thread: { ...item.thread, isHidden: prevHidden } }
			: item
	})
	const restoredAnalogies = latest.communityAnalogies.map((analogy) => {
		const prevStatus = snapshot.analogyStatusById.get(analogy.analogyId)
		return prevStatus !== undefined
			? { ...analogy, status: prevStatus }
			: analogy
	})
	return {
		...latest,
		threads: restoredThreads,
		communityAnalogies: restoredAnalogies,
		moderationUsers: restoredUsers
	}
}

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
	const ticket = threadHiddenTracker.begin(
		registry,
		threadId,
		() => existingThread?.isHidden
	)

	persistCommunityState(registry, {
		...current,
		threads: current.threads.map((item) =>
			item.thread.threadId === threadId
				? { ...item, thread: { ...item.thread, isHidden: nextHidden } }
				: item
		)
	})

	if (actorUserId === null) {
		threadHiddenTracker.commit(registry, threadId, ticket, nextHidden)
		return true
	}

	const outcome = await executeAdminRpc("UpdateCommunityPost", {
		actorUserId,
		threadId,
		title: existingThread?.title ?? "Chủ đề thảo luận",
		bodyMarkdown: existingThread?.bodyMarkdown ?? "Nội dung thảo luận.",
		isHidden: nextHidden
	})

	if (outcome.status === "rejected") {
		const rejectResult = threadHiddenTracker.reject(registry, threadId, ticket)
		if (rejectResult.shouldRestore && rejectResult.confirmed !== undefined) {
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			persistCommunityState(registry, {
				...latest,
				threads: latest.threads.map((item) =>
					item.thread.threadId === threadId
						? {
								...item,
								thread: { ...item.thread, isHidden: rejectResult.confirmed! }
							}
						: item
				)
			})
		}
		return false
	}
	const shouldApply = threadHiddenTracker.commit(
		registry,
		threadId,
		ticket,
		nextHidden
	)
	if (shouldApply) {
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		persistCommunityState(registry, {
			...latest,
			threads: latest.threads.map((item) =>
				item.thread.threadId === threadId
					? { ...item, thread: { ...item.thread, isHidden: nextHidden } }
					: item
			)
		})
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
	const ticket = userModerationTracker.begin(registry, input.userId, () =>
		readUserModerationSnapshot(current, input.userId)
	)
	const prevUserEntry = current.moderationUsers.find(
		(u) => u.userId === input.userId
	)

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

	const nextCommunityState: CommunityViewData = {
		...current,
		threads: nextThreads,
		communityAnalogies: nextAnalogies,
		moderationUsers: nextUsers
	}
	const optimisticSnapshot = readUserModerationSnapshot(
		nextCommunityState,
		input.userId
	)
	persistCommunityState(registry, nextCommunityState)

	if (actorUserId === null) {
		userModerationTracker.commit(
			registry,
			input.userId,
			ticket,
			optimisticSnapshot
		)
		return true
	}

	const outcome = await executeAdminRpc("BanUserAccount", {
		actorUserId,
		targetUserId: input.userId,
		banReason: input.banReason,
		hideUserContributions: input.hideUserContributions
	})

	if (outcome.status === "rejected") {
		const rejectResult = userModerationTracker.reject(
			registry,
			input.userId,
			ticket
		)
		if (rejectResult.shouldRestore) {
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			persistCommunityState(
				registry,
				restoreUserModerationSnapshot(
					latest,
					input.userId,
					rejectResult.confirmed
				)
			)
		}
		return false
	}
	const shouldApply = userModerationTracker.commit(
		registry,
		input.userId,
		ticket,
		optimisticSnapshot
	)
	if (shouldApply) {
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		persistCommunityState(
			registry,
			restoreUserModerationSnapshot(latest, input.userId, optimisticSnapshot)
		)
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
	const ticket = userModerationTracker.begin(registry, userId, () =>
		readUserModerationSnapshot(current, userId)
	)

	const nextCommunityState: CommunityViewData = {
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
	}
	const optimisticSnapshot = readUserModerationSnapshot(
		nextCommunityState,
		userId
	)
	persistCommunityState(registry, nextCommunityState)

	if (actorUserId === null) {
		userModerationTracker.commit(registry, userId, ticket, optimisticSnapshot)
		return true
	}

	const outcome = await executeAdminRpc("UnbanUserAccount", {
		actorUserId,
		targetUserId: userId
	})

	if (outcome.status === "rejected") {
		const rejectResult = userModerationTracker.reject(registry, userId, ticket)
		if (rejectResult.shouldRestore) {
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			persistCommunityState(
				registry,
				restoreUserModerationSnapshot(latest, userId, rejectResult.confirmed)
			)
		}
		return false
	}
	const shouldApply = userModerationTracker.commit(
		registry,
		userId,
		ticket,
		optimisticSnapshot
	)
	if (shouldApply) {
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		persistCommunityState(
			registry,
			restoreUserModerationSnapshot(latest, userId, optimisticSnapshot)
		)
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
	const currentProgress = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const targetKey = String(input.targetUserId)
	const ticket = teacherVerificationTracker.begin(registry, targetKey, () => {
		const candidateUserId =
			currentProgress.profile?.userId ?? currentProgress.summary.userId
		return {
			request: existingRequests.find(
				(item) => String(item.userId) === targetKey
			),
			hadMatchingProfile: String(candidateUserId) === targetKey,
			profileSnapshot:
				String(candidateUserId) === targetKey
					? currentProgress.profile
					: undefined
		}
	})
	let optimisticRequest: TeacherVerificationRequestRecord | undefined
	const nextRequests = existingRequests.map((item) => {
		if (String(item.userId) !== targetKey) {
			return item
		}
		const { reviewNote: _prevReviewNote, ...restItem } = item
		optimisticRequest = {
			...restItem,
			status: input.decision,
			reviewedByAdminId: reviewerId,
			reviewedAtEpochMs,
			...(input.reviewNote !== undefined
				? { reviewNote: input.reviewNote }
				: {})
		}
		return optimisticRequest
	})
	persistCommunityState(registry, {
		...currentCommunity,
		teacherVerificationRequests: nextRequests
	})

	let optimisticProfileSnapshot:
		| ReturnType<typeof createDefaultUserAcademicProfile>
		| undefined
	let updatedMatchingProfile = false

	updateStudentLearningLoopAtom(registry, (current) => {
		const candidateUserId = current.profile?.userId ?? current.summary.userId
		if (String(candidateUserId) !== targetKey) {
			return current
		}
		updatedMatchingProfile = true
		const updatedLoop = applyTeacherVerificationDecisionToProfile(current, {
			targetUserId: input.targetUserId,
			decision: input.decision,
			reviewerId,
			reviewedAtEpochMs,
			reviewNote: input.reviewNote
		})
		optimisticProfileSnapshot = updatedLoop.profile
		return updatedLoop
	})

	if (actorUserId === null) {
		teacherVerificationTracker.commit(registry, targetKey, ticket, {
			request: optimisticRequest,
			hadMatchingProfile: updatedMatchingProfile,
			profileSnapshot: optimisticProfileSnapshot
		})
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
		const rejectResult = teacherVerificationTracker.reject(
			registry,
			targetKey,
			ticket
		)
		if (rejectResult.shouldRestore) {
			const confirmed = rejectResult.confirmed
			const latestCommunity = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			const latestRequests = latestCommunity.teacherVerificationRequests ?? []
			persistCommunityState(registry, {
				...latestCommunity,
				teacherVerificationRequests:
					confirmed.request !== undefined
						? latestRequests.map((item) =>
								String(item.userId) === targetKey ? confirmed.request! : item
							)
						: latestRequests
			})
			if (confirmed.hadMatchingProfile) {
				updateStudentLearningLoopAtom(registry, (current) => {
					const activeUserId = current.profile?.userId ?? current.summary.userId
					if (String(activeUserId) !== targetKey) {
						return current
					}
					if (confirmed.profileSnapshot !== undefined) {
						return { ...current, profile: confirmed.profileSnapshot }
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
		let committedProfile:
			| ReturnType<typeof createDefaultUserAcademicProfile>
			| undefined
		const isLatest = teacherVerificationTracker.commit(
			registry,
			targetKey,
			ticket,
			{
				request: record,
				hadMatchingProfile: updatedMatchingProfile,
				profileSnapshot: optimisticProfileSnapshot
			}
		)
		if (isLatest) {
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
				const nextLoop = applyTeacherVerificationDecisionToProfile(current, {
					targetUserId: record.userId,
					decision:
						record.status === "verified" || record.status === "rejected"
							? record.status
							: input.decision,
					reviewerId: record.reviewedByAdminId ?? reviewerId,
					reviewedAtEpochMs: record.reviewedAtEpochMs ?? reviewedAtEpochMs,
					reviewNote: record.reviewNote ?? input.reviewNote
				})
				committedProfile = nextLoop.profile
				return nextLoop
			})
			void committedProfile
		}
	} else {
		teacherVerificationTracker.commit(registry, targetKey, ticket, {
			request: optimisticRequest,
			hadMatchingProfile: updatedMatchingProfile,
			profileSnapshot: optimisticProfileSnapshot
		})
	}

	return true
}
