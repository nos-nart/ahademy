import {
	type CommunityAnalogyRecord,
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
}

export const EMPTY_COMMUNITY_VIEW_DATA: CommunityViewData = {
	threads: [],
	communityAnalogies: [],
	topExplainers: [],
	moderationUsers: [],
	teacherVerificationRequests: [],
	endorsedReplyIds: []
}

export const communityStateAtom = Atom.make<
	AsyncResult.AsyncResult<CommunityViewData>
>(AsyncResult.success(EMPTY_COMMUNITY_VIEW_DATA)).pipe(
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
	const createdAtEpochMs = Date.now()
	const newThread: ThreadWithReplies = {
		thread: {
			threadId: ThreadId.makeUnsafe(`thread-${createdAtEpochMs}`),
			authorId: UserId.makeUnsafe("guest-student"),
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
		authorId: "guest-student",
		category: input.category,
		title: input.title,
		bodyMarkdown: input.bodyMarkdown,
		createdAtEpochMs
	})
	registry.set(
		communityStateAtom,
		AsyncResult.success({
			...current,
			threads: [newThread, ...current.threads]
		})
	)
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

	registry.set(
		communityStateAtom,
		AsyncResult.success({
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
		})
	)

	updateStudentLearningLoopAtom(registry, (loopState) =>
		recordCommunityXpActivity(loopState, {
			kind: "reply_posted",
			threadId: input.threadId,
			isBackwardChainHint: input.backwardHintMarkdown.trim().length > 0
		})
	)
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
	dispatchAhademyRpc("CastHelpfulVote", {
		voterId: "guest-student",
		targetType,
		targetId
	})

	if (targetType === "thread_reply") {
		registry.set(
			communityStateAtom,
			AsyncResult.success({
				...current,
				threads: current.threads.map((item) => ({
					...item,
					replies: item.replies.map((reply) =>
						reply.replyId === targetId
							? { ...reply, helpfulCount: reply.helpfulCount + 1 }
							: reply
					)
				}))
			})
		)
		updateStudentLearningLoopAtom(registry, (loopState) =>
			recordCommunityXpActivity(loopState, {
				kind: "helpful_vote_received",
				count: 1
			})
		)
		return
	}

	registry.set(
		communityStateAtom,
		AsyncResult.success({
			...current,
			communityAnalogies: current.communityAnalogies.map((analogy) =>
				analogy.analogyId === targetId
					? { ...analogy, helpfulCount: analogy.helpfulCount + 1 }
					: analogy
			)
		})
	)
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
	registry.set(
		communityStateAtom,
		AsyncResult.success({
			...current,
			endorsedReplyIds: [...existingEndorsed, replyId]
		})
	)
	updateStudentLearningLoopAtom(registry, (loopState) =>
		recordCommunityXpActivity(loopState, {
			kind: "teacher_endorsement_received",
			count: 1
		})
	)
}
