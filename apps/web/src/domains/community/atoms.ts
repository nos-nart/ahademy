import {
	CommunityAnalogyId,
	type CommunityAnalogyRecord,
	type ConceptId,
	type HelpfulVoteTargetType,
	ReplyId,
	recordCommunityXpActivity,
	type TeacherVerificationRequestRecord,
	type ThreadCategory,
	ThreadId,
	type ThreadReply,
	type ThreadWithReplies,
	type TopExplainerEntry,
	UserId
} from "@ahademy/domain"
import { useAtomValue } from "@effect/atom-react"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import { dispatchAhademyRpc } from "../../shared/rpc-client"
import {
	loadStudentProgressFromStorage,
	studentProgressAtom,
	updateStudentLearningLoopAtom
} from "../progress/atoms"

export interface ModerationUserAccountEntry {
	readonly userId: string
	readonly displayName: string
	readonly email: string
	readonly isBanned: boolean
	readonly banReason?: string | undefined
	readonly bannedAtIso?: string | undefined
}

export interface CommunityViewData {
	readonly threads: ReadonlyArray<ThreadWithReplies>
	readonly communityAnalogies: ReadonlyArray<CommunityAnalogyRecord>
	readonly topExplainers: ReadonlyArray<TopExplainerEntry>
	readonly moderationUsers: ReadonlyArray<ModerationUserAccountEntry>
	readonly teacherVerificationRequests?:
		| ReadonlyArray<TeacherVerificationRequestRecord>
		| undefined
	readonly endorsedReplyIds?: ReadonlyArray<string> | undefined
	readonly votedHelpfulKeys?: ReadonlyArray<string> | undefined
}

export const COMMUNITY_STATE_STORAGE_KEY = "ahademy:community-state:v1"

export const EMPTY_COMMUNITY_VIEW_DATA: CommunityViewData = {
	threads: [],
	communityAnalogies: [],
	topExplainers: [],
	moderationUsers: [],
	teacherVerificationRequests: [],
	endorsedReplyIds: [],
	votedHelpfulKeys: []
}

export function loadCommunityStateFromStorage(): CommunityViewData {
	if (
		typeof window === "undefined" ||
		typeof window.localStorage === "undefined"
	) {
		return EMPTY_COMMUNITY_VIEW_DATA
	}
	try {
		const raw = window.localStorage.getItem(COMMUNITY_STATE_STORAGE_KEY)
		if (raw === null || raw.trim() === "") {
			return EMPTY_COMMUNITY_VIEW_DATA
		}
		const parsed = JSON.parse(raw) as Partial<CommunityViewData>
		if (
			typeof parsed !== "object" ||
			parsed === null ||
			!Array.isArray(parsed.threads)
		) {
			return EMPTY_COMMUNITY_VIEW_DATA
		}
		return {
			threads: parsed.threads,
			communityAnalogies: Array.isArray(parsed.communityAnalogies)
				? parsed.communityAnalogies
				: [],
			topExplainers: Array.isArray(parsed.topExplainers)
				? parsed.topExplainers
				: [],
			moderationUsers: Array.isArray(parsed.moderationUsers)
				? parsed.moderationUsers
				: [],
			teacherVerificationRequests: Array.isArray(
				parsed.teacherVerificationRequests
			)
				? parsed.teacherVerificationRequests
				: [],
			endorsedReplyIds: Array.isArray(parsed.endorsedReplyIds)
				? parsed.endorsedReplyIds
				: [],
			votedHelpfulKeys: Array.isArray(parsed.votedHelpfulKeys)
				? parsed.votedHelpfulKeys
				: []
		}
	} catch {
		return EMPTY_COMMUNITY_VIEW_DATA
	}
}

export function saveCommunityStateToStorage(state: CommunityViewData): void {
	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			window.localStorage.setItem(
				COMMUNITY_STATE_STORAGE_KEY,
				JSON.stringify(state)
			)
		} catch {
			return
		}
	}
}

export const communityStateAtom = Atom.make<
	AsyncResult.AsyncResult<CommunityViewData>
>(AsyncResult.success(loadCommunityStateFromStorage())).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:community-state")
)

export const visibleCommunityThreadsAtom = Atom.make(
	(get): AsyncResult.AsyncResult<ReadonlyArray<ThreadWithReplies>> =>
		AsyncResult.map(get(communityStateAtom), (state) =>
			state.threads.filter((item) => !item.thread.isHidden)
		)
).pipe(Atom.keepAlive, Atom.withLabel("ahademy:visible-community-threads"))

export function useCommunityStateResult(): AsyncResult.AsyncResult<CommunityViewData> {
	return useAtomValue(communityStateAtom)
}

export function createCommunityThreadInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly category: ThreadCategory
		readonly title: string
		readonly bodyMarkdown: string
	}
): void {
	const currentResult = registry.get(communityStateAtom)
	const current = AsyncResult.getOrElse(
		currentResult,
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const progressView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => loadStudentProgressFromStorage()
	)
	const authorId =
		progressView.profile?.userId ?? UserId.makeUnsafe("guest-student")
	const createdAtEpochMs = Date.now()
	const newThread: ThreadWithReplies = {
		thread: {
			threadId: ThreadId.makeUnsafe(`thread-${createdAtEpochMs}`),
			authorId,
			category: input.category,
			title: input.title,
			bodyMarkdown: input.bodyMarkdown,
			replyCount: 0,
			isHidden: true,
			createdAtEpochMs
		},
		replies: []
	}
	dispatchAhademyRpc("CreateThread", {
		authorId,
		category: input.category,
		title: input.title,
		bodyMarkdown: input.bodyMarkdown,
		createdAtEpochMs
	})
	const nextState: CommunityViewData = {
		...current,
		threads: [newThread, ...current.threads]
	}
	saveCommunityStateToStorage(nextState)
	registry.set(communityStateAtom, AsyncResult.success(nextState))
	updateStudentLearningLoopAtom(registry, (loopState) =>
		recordCommunityXpActivity(loopState, {
			kind: "question_posted",
			conceptIdOrTopicKey: `${input.category}:${input.title.trim().toLowerCase()}`
		})
	)
}

export function replyToCommunityThreadInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly threadId: ThreadId
		readonly analogyMarkdown: string
		readonly backwardHintMarkdown: string
	}
): void {
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const progressView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => loadStudentProgressFromStorage()
	)
	const authorId =
		progressView.profile?.userId ?? UserId.makeUnsafe("guest-student")
	const createdAtEpochMs = Date.now()
	const replyId = ReplyId.makeUnsafe(`reply-${createdAtEpochMs}`)
	const newReply: ThreadReply = {
		replyId,
		threadId: input.threadId,
		authorId,
		analogyMarkdown: input.analogyMarkdown,
		backwardHintMarkdown: input.backwardHintMarkdown,
		helpfulCount: 0,
		createdAtEpochMs
	}

	dispatchAhademyRpc("ReplyToThread", {
		threadId: input.threadId,
		authorId,
		analogyMarkdown: input.analogyMarkdown,
		backwardHintMarkdown: input.backwardHintMarkdown,
		createdAtEpochMs
	})

	const nextState: CommunityViewData = {
		...current,
		threads: current.threads.map((item) =>
			item.thread.threadId === input.threadId
				? {
						thread: {
							...item.thread,
							replyCount: item.thread.replyCount + 1
						},
						replies: [...item.replies, newReply]
					}
				: item
		)
	}
	saveCommunityStateToStorage(nextState)
	registry.set(communityStateAtom, AsyncResult.success(nextState))

	updateStudentLearningLoopAtom(registry, (loopState) =>
		recordCommunityXpActivity(loopState, {
			kind: "reply_posted",
			threadId: input.threadId,
			isBackwardChainHint: input.backwardHintMarkdown.trim().length > 0
		})
	)
}

export function submitCommunityAnalogyInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly conceptId: ConceptId
		readonly title: string
		readonly bodyMarkdown: string
	}
): CommunityAnalogyRecord | null {
	const cleanTitle = input.title.trim()
	const cleanBody = input.bodyMarkdown.trim()
	if (cleanTitle.length === 0 || cleanBody.length === 0) {
		return null
	}
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const progressView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => loadStudentProgressFromStorage()
	)
	const authorId =
		progressView.profile?.userId ?? UserId.makeUnsafe("guest-student")
	const createdAtEpochMs = Date.now()
	const record: CommunityAnalogyRecord = {
		analogyId: CommunityAnalogyId.makeUnsafe(`analogy-${createdAtEpochMs}`),
		conceptId: input.conceptId,
		authorId,
		title: cleanTitle,
		bodyMarkdown: cleanBody,
		helpfulCount: 0,
		status: "approved",
		createdAtEpochMs
	}
	dispatchAhademyRpc("SubmitCommunityAnalogy", {
		conceptId: input.conceptId,
		authorId,
		title: cleanTitle,
		bodyMarkdown: cleanBody,
		createdAtEpochMs
	})
	const nextState: CommunityViewData = {
		...current,
		communityAnalogies: [record, ...current.communityAnalogies]
	}
	saveCommunityStateToStorage(nextState)
	registry.set(communityStateAtom, AsyncResult.success(nextState))
	return record
}

export function castCommunityHelpfulVoteInAtoms(
	registry: AtomRegistry.AtomRegistry,
	targetType: HelpfulVoteTargetType,
	targetId: string
): void {
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const voteKey = `${targetType}:${targetId}`
	const existingVotes = current.votedHelpfulKeys ?? []
	if (existingVotes.includes(voteKey)) {
		return
	}
	const progressView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => loadStudentProgressFromStorage()
	)
	const voterId =
		progressView.profile?.userId ?? UserId.makeUnsafe("guest-student")
	dispatchAhademyRpc("CastHelpfulVote", {
		voterId,
		targetType,
		targetId
	})

	if (targetType === "thread_reply") {
		const nextState: CommunityViewData = {
			...current,
			votedHelpfulKeys: [...existingVotes, voteKey],
			threads: current.threads.map((item) => ({
				...item,
				replies: item.replies.map((reply) =>
					reply.replyId === targetId
						? { ...reply, helpfulCount: reply.helpfulCount + 1 }
						: reply
				)
			}))
		}
		saveCommunityStateToStorage(nextState)
		registry.set(communityStateAtom, AsyncResult.success(nextState))
		updateStudentLearningLoopAtom(registry, (loopState) =>
			recordCommunityXpActivity(loopState, {
				kind: "helpful_vote_received",
				count: 1
			})
		)
		return
	}

	const nextState: CommunityViewData = {
		...current,
		votedHelpfulKeys: [...existingVotes, voteKey],
		communityAnalogies: current.communityAnalogies.map((analogy) =>
			analogy.analogyId === targetId
				? { ...analogy, helpfulCount: analogy.helpfulCount + 1 }
				: analogy
		)
	}
	saveCommunityStateToStorage(nextState)
	registry.set(communityStateAtom, AsyncResult.success(nextState))
	updateStudentLearningLoopAtom(registry, (loopState) =>
		recordCommunityXpActivity(loopState, {
			kind: "analogy_upvote_received",
			count: 1
		})
	)
}

export function endorseCommunityReplyAsTeacherInAtoms(
	registry: AtomRegistry.AtomRegistry,
	replyId: string
): void {
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const existingEndorsed = current.endorsedReplyIds ?? []
	if (existingEndorsed.includes(replyId)) {
		return
	}
	const nextState: CommunityViewData = {
		...current,
		endorsedReplyIds: [...existingEndorsed, replyId]
	}
	saveCommunityStateToStorage(nextState)
	registry.set(communityStateAtom, AsyncResult.success(nextState))
	updateStudentLearningLoopAtom(registry, (loopState) =>
		recordCommunityXpActivity(loopState, {
			kind: "teacher_endorsement_received",
			count: 1
		})
	)
}
