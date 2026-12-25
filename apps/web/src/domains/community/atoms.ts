import {
	type AhademyRpcTag,
	CommunityAnalogyId,
	CommunityAnalogyRecord,
	type ConceptId,
	type HelpfulVoteResult,
	type HelpfulVoteTargetType,
	type LessonFeedbackReason,
	ReplyId,
	recordCommunityXpActivity,
	TeacherVerificationRequestRecord,
	type ThreadCategory,
	ThreadId,
	type ThreadReply,
	ThreadWithReplies,
	TopExplainerEntry,
	UserId
} from "@ahademy/domain"
import { useAtomValue } from "@effect/atom-react"
import { Effect, Exit, Schema } from "effect"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import { createConfirmedEntityTracker } from "../../shared/optimistic-state"
import { callAhademyRpc } from "../../shared/rpc-client"
import {
	registerUserSessionResetHook,
	storageServiceImplementation
} from "../../shared/storage-service-live"
import {
	EMPTY_PROGRESS_VIEW_DATA,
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
	readonly lessonHelpfulCountsById?:
		| Readonly<Record<string, number>>
		| undefined
	readonly lessonFeedbackByConceptId?:
		| Readonly<
				Record<
					string,
					{
						readonly helpfulCount: number
						readonly unhelpfulCount: number
						readonly userVote?: "helpful" | "unhelpful" | undefined
					}
				>
		  >
		| undefined
}

export const COMMUNITY_STATE_STORAGE_KEY = "ahademy:community-state:v1"

export const EMPTY_COMMUNITY_VIEW_DATA: CommunityViewData = {
	threads: [],
	communityAnalogies: [],
	topExplainers: [],
	moderationUsers: [],
	teacherVerificationRequests: [],
	endorsedReplyIds: [],
	votedHelpfulKeys: [],
	lessonHelpfulCountsById: {},
	lessonFeedbackByConceptId: {}
}

const ModerationUserAccountEntrySchema = Schema.Struct({
	userId: Schema.String,
	displayName: Schema.String,
	email: Schema.String,
	isBanned: Schema.Boolean,
	banReason: Schema.optional(Schema.String),
	bannedAtIso: Schema.optional(Schema.String)
})

const LessonFeedbackEntrySchema = Schema.Struct({
	helpfulCount: Schema.Number,
	unhelpfulCount: Schema.Number,
	userVote: Schema.optional(Schema.Literals(["helpful", "unhelpful"]))
})

const CommunityViewDataSchema = Schema.Struct({
	threads: Schema.Array(ThreadWithReplies),
	communityAnalogies: Schema.Array(CommunityAnalogyRecord),
	topExplainers: Schema.Array(TopExplainerEntry),
	moderationUsers: Schema.Array(ModerationUserAccountEntrySchema),
	teacherVerificationRequests: Schema.optional(
		Schema.Array(TeacherVerificationRequestRecord)
	),
	endorsedReplyIds: Schema.optional(Schema.Array(Schema.String)),
	votedHelpfulKeys: Schema.optional(Schema.Array(Schema.String)),
	lessonHelpfulCountsById: Schema.optional(
		Schema.Record(Schema.String, Schema.Number)
	),
	lessonFeedbackByConceptId: Schema.optional(
		Schema.Record(Schema.String, LessonFeedbackEntrySchema)
	)
})

const decodeCommunityStateJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(CommunityViewDataSchema)
)
const encodeCommunityStateJson = Schema.encodeSync(
	Schema.fromJsonString(CommunityViewDataSchema)
)

export function loadCommunityStateFromStorage(): CommunityViewData {
	const raw = storageServiceImplementation.getItem(COMMUNITY_STATE_STORAGE_KEY)
	if (raw === null || raw.trim() === "") {
		return EMPTY_COMMUNITY_VIEW_DATA
	}
	const decoded = decodeCommunityStateJson(raw)
	if (decoded._tag === "None") {
		return EMPTY_COMMUNITY_VIEW_DATA
	}
	const parsed = decoded.value
	return {
		threads: parsed.threads,
		communityAnalogies: parsed.communityAnalogies,
		topExplainers: parsed.topExplainers,
		moderationUsers: parsed.moderationUsers,
		teacherVerificationRequests: parsed.teacherVerificationRequests ?? [],
		endorsedReplyIds: parsed.endorsedReplyIds ?? [],
		votedHelpfulKeys: parsed.votedHelpfulKeys ?? [],
		lessonHelpfulCountsById: parsed.lessonHelpfulCountsById ?? {},
		lessonFeedbackByConceptId: parsed.lessonFeedbackByConceptId ?? {}
	}
}

export function saveCommunityStateToStorage(state: CommunityViewData): void {
	storageServiceImplementation.setItem(
		COMMUNITY_STATE_STORAGE_KEY,
		encodeCommunityStateJson(state)
	)
}

export const communityStateAtom = Atom.make<
	AsyncResult.AsyncResult<CommunityViewData>
>(AsyncResult.success(loadCommunityStateFromStorage())).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:community-state")
)

export function useCommunityStateResult(): AsyncResult.AsyncResult<CommunityViewData> {
	return useAtomValue(communityStateAtom)
}

let nextOptimisticCommunitySeq = 0
let communityMutationEpoch = 0

const tempThreadIdToServerId = new Map<string, ThreadId>()
const tempReplyIdToServerId = new Map<string, ReplyId>()
const tempAnalogyIdToServerId = new Map<string, CommunityAnalogyId>()
const pendingThreadCreationByTempId = new Map<string, Promise<ThreadId | null>>()
const pendingReplyCreationByTempId = new Map<string, Promise<ReplyId | null>>()
const pendingAnalogyCreationByTempId = new Map<
	string,
	Promise<CommunityAnalogyId | null>
>()
const committedAskedTopicKeys = new Set<string>()
const committedRepliedThreadKeys = new Set<string>()

interface ConfirmedLessonFeedbackSnapshot {
	readonly hadHelpfulVote: boolean
	readonly hasHelpfulCountKey: boolean
	readonly helpfulCountValue: number | undefined
	readonly feedbackEntry:
		| NonNullable<CommunityViewData["lessonFeedbackByConceptId"]>[string]
		| undefined
}

const lessonFeedbackTracker =
	createConfirmedEntityTracker<ConfirmedLessonFeedbackSnapshot>()

function readLessonFeedbackSnapshot(
	data: CommunityViewData,
	conceptId: string
): ConfirmedLessonFeedbackSnapshot {
	const helpfulVoteKey = `concept_lesson:${conceptId}`
	const counts = data.lessonHelpfulCountsById ?? {}
	return {
		hadHelpfulVote: (data.votedHelpfulKeys ?? []).includes(helpfulVoteKey),
		hasHelpfulCountKey: conceptId in counts,
		helpfulCountValue: counts[conceptId],
		feedbackEntry: data.lessonFeedbackByConceptId?.[conceptId]
	}
}

function restoreLessonFeedbackSnapshot(
	latest: CommunityViewData,
	conceptId: string,
	snapshot: ConfirmedLessonFeedbackSnapshot
): CommunityViewData {
	const helpfulVoteKey = `concept_lesson:${conceptId}`
	const latestVotes = latest.votedHelpfulKeys ?? []
	const restoredVotes = snapshot.hadHelpfulVote
		? latestVotes.includes(helpfulVoteKey)
			? latestVotes
			: [...latestVotes, helpfulVoteKey]
		: latestVotes.filter((k) => k !== helpfulVoteKey)
	const restoredCounts = { ...(latest.lessonHelpfulCountsById ?? {}) }
	if (
		snapshot.hasHelpfulCountKey &&
		snapshot.helpfulCountValue !== undefined
	) {
		restoredCounts[conceptId] = snapshot.helpfulCountValue
	} else {
		delete restoredCounts[conceptId]
	}
	const restoredFeedback = { ...(latest.lessonFeedbackByConceptId ?? {}) }
	if (snapshot.feedbackEntry !== undefined) {
		restoredFeedback[conceptId] = snapshot.feedbackEntry
	} else {
		delete restoredFeedback[conceptId]
	}
	return {
		...latest,
		votedHelpfulKeys: restoredVotes,
		lessonHelpfulCountsById: restoredCounts,
		lessonFeedbackByConceptId: restoredFeedback
	}
}

function rewriteVotedKey(
	votes: ReadonlyArray<string> | undefined,
	oldKey: string,
	newKey: string
): ReadonlyArray<string> | undefined {
	if (votes === undefined || oldKey === newKey || !votes.includes(oldKey)) {
		return votes
	}
	const rewritten = votes.map((k) => (k === oldKey ? newKey : k))
	return Array.from(new Set(rewritten))
}

type CommunityRpcOutcome<R> =
	| { readonly status: "server_success"; readonly value: R }
	| { readonly status: "local_only" }
	| { readonly status: "rejected" }

async function executeCommunityRpc<R>(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>
): Promise<CommunityRpcOutcome<R>> {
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

export async function createCommunityThreadInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly category: ThreadCategory
		readonly conceptId?: ConceptId | undefined
		readonly title: string
		readonly bodyMarkdown: string
	}
): Promise<boolean> {
	const currentResult = registry.get(communityStateAtom)
	const current = AsyncResult.getOrElse(
		currentResult,
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const progressView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const resolvedProgress =
		progressView.profile !== undefined
			? progressView
			: loadStudentProgressFromStorage()
	const authorId =
		resolvedProgress.profile?.userId ?? UserId.makeUnsafe("guest-student")
	const topicKey = `${input.category}:${input.title.trim().toLowerCase()}`
	const hadTopicKeyBefore =
		resolvedProgress.xpCounters?.askedQuestionConceptIds.includes(topicKey) ??
		false
	const createdAtEpochMs = Date.now()
	const tempThreadId = ThreadId.makeUnsafe(
		`thread-${createdAtEpochMs}-${++nextOptimisticCommunitySeq}`
	)
	const newThread: ThreadWithReplies = {
		thread: {
			threadId: tempThreadId,
			authorId,
			category: input.category,
			...(input.conceptId !== undefined ? { conceptId: input.conceptId } : {}),
			title: input.title,
			bodyMarkdown: input.bodyMarkdown,
			replyCount: 0,
			isHidden: true,
			createdAtEpochMs
		},
		replies: []
	}
	const nextState: CommunityViewData = {
		...current,
		threads: [newThread, ...current.threads]
	}
	persistCommunityState(registry, nextState)
	updateStudentLearningLoopAtom(registry, (loopState) =>
		recordCommunityXpActivity(loopState, {
			kind: "question_posted",
			conceptIdOrTopicKey: topicKey
		})
	)

	const epoch = communityMutationEpoch
	let resolvePendingThread!: (resolvedId: ThreadId | null) => void
	const pendingCreationPromise = new Promise<ThreadId | null>((resolve) => {
		resolvePendingThread = resolve
	})
	pendingThreadCreationByTempId.set(tempThreadId, pendingCreationPromise)

	const outcome = await executeCommunityRpc<ThreadWithReplies["thread"]>(
		"CreateThread",
		{
			authorId,
			category: input.category,
			...(input.conceptId !== undefined ? { conceptId: input.conceptId } : {}),
			title: input.title,
			bodyMarkdown: input.bodyMarkdown,
			createdAtEpochMs
		}
	)

	if (outcome.status === "server_success") {
		pendingThreadCreationByTempId.delete(tempThreadId)
		if (epoch !== communityMutationEpoch) {
			resolvePendingThread(null)
			return false
		}
		committedAskedTopicKeys.add(`${authorId}:${topicKey}`)
		// Re-ensure topicKey is present in xpCounters in case an earlier concurrent create failed and stripped it.
		updateStudentLearningLoopAtom(registry, (loopState) => {
			const activeId = loopState.profile?.userId ?? loopState.summary.userId
			if (String(activeId) !== String(authorId)) {
				return loopState
			}
			return recordCommunityXpActivity(loopState, {
				kind: "question_posted",
				conceptIdOrTopicKey: topicKey
			})
		})
		if (outcome.value.threadId !== tempThreadId) {
			tempThreadIdToServerId.set(tempThreadId, outcome.value.threadId)
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			persistCommunityState(registry, {
				...latest,
				threads: latest.threads.map((item) =>
					item.thread.threadId === tempThreadId
						? {
								thread: { ...item.thread, threadId: outcome.value.threadId },
								replies: item.replies.map((reply) => ({
									...reply,
									threadId: outcome.value.threadId
								}))
							}
						: item
				)
			})
		}
		resolvePendingThread(outcome.value.threadId)
		return true
	}

	if (outcome.status === "local_only") {
		pendingThreadCreationByTempId.delete(tempThreadId)
		if (epoch !== communityMutationEpoch) {
			resolvePendingThread(null)
			return false
		}
		committedAskedTopicKeys.add(`${authorId}:${topicKey}`)
		resolvePendingThread(tempThreadId)
		return true
	}

	pendingThreadCreationByTempId.delete(tempThreadId)
	resolvePendingThread(null)

	if (epoch === communityMutationEpoch) {
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		persistCommunityState(registry, {
			...latest,
			threads: latest.threads.filter(
				(item) => item.thread.threadId !== tempThreadId
			)
		})
		if (!hadTopicKeyBefore && !committedAskedTopicKeys.has(`${authorId}:${topicKey}`)) {
			updateStudentLearningLoopAtom(registry, (loopState) => {
				const activeId = loopState.profile?.userId ?? loopState.summary.userId
				if (String(activeId) !== String(authorId) || loopState.xpCounters === undefined) {
					return loopState
				}
				return {
					...loopState,
					xpCounters: {
						...loopState.xpCounters,
						askedQuestionConceptIds:
							loopState.xpCounters.askedQuestionConceptIds.filter(
								(key) => key !== topicKey
							)
					}
				}
			})
		}
	}
	return false
}

export async function replyToCommunityThreadInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly threadId: ThreadId
		readonly analogyMarkdown: string
		readonly backwardHintMarkdown: string
	}
): Promise<boolean> {
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const progressView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const resolvedProgress =
		progressView.profile !== undefined
			? progressView
			: loadStudentProgressFromStorage()
	const authorId =
		resolvedProgress.profile?.userId ?? UserId.makeUnsafe("guest-student")
	const isBackwardHint = input.backwardHintMarkdown.trim().length > 0
	const hadRepliedThreadBefore =
		resolvedProgress.xpCounters?.repliedThreadIds.includes(input.threadId) ??
		false
	const createdAtEpochMs = Date.now()
	const replyId = ReplyId.makeUnsafe(
		`reply-${createdAtEpochMs}-${++nextOptimisticCommunitySeq}`
	)
	const newReply: ThreadReply = {
		replyId,
		threadId: input.threadId,
		authorId,
		analogyMarkdown: input.analogyMarkdown,
		backwardHintMarkdown: input.backwardHintMarkdown,
		helpfulCount: 0,
		createdAtEpochMs
	}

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
	persistCommunityState(registry, nextState)

	updateStudentLearningLoopAtom(registry, (loopState) =>
		recordCommunityXpActivity(loopState, {
			kind: "reply_posted",
			threadId: input.threadId,
			isBackwardChainHint: isBackwardHint
		})
	)

	const epoch = communityMutationEpoch
	let resolvePendingReply!: (resolvedId: ReplyId | null) => void
	const pendingReplyPromise = new Promise<ReplyId | null>((resolve) => {
		resolvePendingReply = resolve
	})
	pendingReplyCreationByTempId.set(replyId, pendingReplyPromise)

	let effectiveThreadId =
		tempThreadIdToServerId.get(input.threadId) ?? input.threadId
	const pendingParentCreation = pendingThreadCreationByTempId.get(input.threadId)
	if (pendingParentCreation !== undefined) {
		const resolvedParentId = await pendingParentCreation
		if (epoch !== communityMutationEpoch || resolvedParentId === null) {
			pendingReplyCreationByTempId.delete(replyId)
			resolvePendingReply(null)
			if (epoch === communityMutationEpoch) {
				const latest = AsyncResult.getOrElse(
					registry.get(communityStateAtom),
					() => EMPTY_COMMUNITY_VIEW_DATA
				)
				persistCommunityState(registry, {
					...latest,
					threads: latest.threads.map((item) =>
						item.thread.threadId === input.threadId
							? {
									thread: {
										...item.thread,
										replyCount: Math.max(0, item.thread.replyCount - 1)
									},
									replies: item.replies.filter((reply) => reply.replyId !== replyId)
								}
							: item
					)
				})
				updateStudentLearningLoopAtom(registry, (loopState) => {
					const activeId = loopState.profile?.userId ?? loopState.summary.userId
					if (String(activeId) !== String(authorId) || loopState.xpCounters === undefined) {
						return loopState
					}
					const keepRepliedThread =
						hadRepliedThreadBefore ||
						committedRepliedThreadKeys.has(`${authorId}:${input.threadId}`)
					return {
						...loopState,
						xpCounters: {
							...loopState.xpCounters,
							repliedThreadIds: keepRepliedThread
								? loopState.xpCounters.repliedThreadIds
								: loopState.xpCounters.repliedThreadIds.filter(
										(id) => id !== input.threadId
									),
							backwardHintReplyCount: isBackwardHint
								? Math.max(0, loopState.xpCounters.backwardHintReplyCount - 1)
								: loopState.xpCounters.backwardHintReplyCount
						}
					}
				})
			}
			return false
		}
		effectiveThreadId = resolvedParentId
	}
	if (epoch !== communityMutationEpoch) {
		pendingReplyCreationByTempId.delete(replyId)
		resolvePendingReply(null)
		return false
	}
	const outcome = await executeCommunityRpc<ThreadReply>("ReplyToThread", {
		threadId: effectiveThreadId,
		authorId,
		analogyMarkdown: input.analogyMarkdown,
		backwardHintMarkdown: input.backwardHintMarkdown,
		createdAtEpochMs
	})

	if (outcome.status === "server_success") {
		pendingReplyCreationByTempId.delete(replyId)
		if (epoch !== communityMutationEpoch) {
			resolvePendingReply(null)
			return false
		}
		committedRepliedThreadKeys.add(`${authorId}:${input.threadId}`)
		committedRepliedThreadKeys.add(`${authorId}:${effectiveThreadId}`)
		// Canonicalize tempThreadId -> effectiveThreadId and restore repliedThreadIds if an earlier concurrent reply failed and stripped it.
		updateStudentLearningLoopAtom(registry, (loopState) => {
			const activeId = loopState.profile?.userId ?? loopState.summary.userId
			if (String(activeId) !== String(authorId)) {
				return loopState
			}
			const existingIds = loopState.xpCounters?.repliedThreadIds ?? []
			const rewritten = existingIds.map((id) =>
				id === input.threadId ? effectiveThreadId : id
			)
			if (!rewritten.includes(effectiveThreadId)) {
				rewritten.push(effectiveThreadId)
			}
			const deduped = Array.from(new Set(rewritten))
			if (loopState.xpCounters === undefined) {
				return recordCommunityXpActivity(loopState, {
					kind: "reply_posted",
					threadId: effectiveThreadId,
					isBackwardChainHint: false
				})
			}
			return {
				...loopState,
				xpCounters: {
					...loopState.xpCounters,
					repliedThreadIds: deduped
				}
			}
		})
		if (outcome.value.replyId !== replyId) {
			tempReplyIdToServerId.set(replyId, outcome.value.replyId)
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			const nextVotedKeys = rewriteVotedKey(
				latest.votedHelpfulKeys,
				`thread_reply:${replyId}`,
				`thread_reply:${outcome.value.replyId}`
			)
			persistCommunityState(registry, {
				...latest,
				...(nextVotedKeys !== undefined
					? { votedHelpfulKeys: nextVotedKeys }
					: {}),
				threads: latest.threads.map((item) => ({
					...item,
					replies: item.replies.map((reply) =>
						reply.replyId === replyId
							? { ...reply, replyId: outcome.value.replyId }
							: reply
					)
				}))
			})
		}
		resolvePendingReply(outcome.value.replyId)
		return true
	}

	if (outcome.status === "local_only") {
		pendingReplyCreationByTempId.delete(replyId)
		if (epoch !== communityMutationEpoch) {
			resolvePendingReply(null)
			return false
		}
		committedRepliedThreadKeys.add(`${authorId}:${input.threadId}`)
		committedRepliedThreadKeys.add(`${authorId}:${effectiveThreadId}`)
		resolvePendingReply(replyId)
		return true
	}

	pendingReplyCreationByTempId.delete(replyId)
	resolvePendingReply(null)

	if (epoch === communityMutationEpoch) {
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		const resolvedThreadId =
			tempThreadIdToServerId.get(input.threadId) ?? input.threadId
		persistCommunityState(registry, {
			...latest,
			threads: latest.threads.map((item) => {
				if (
					item.thread.threadId !== input.threadId &&
					item.thread.threadId !== resolvedThreadId
				) {
					return item
				}
				const hadOptimisticReply = item.replies.some(
					(reply) => reply.replyId === replyId
				)
				if (!hadOptimisticReply) {
					return item
				}
				return {
					thread: {
						...item.thread,
						replyCount: Math.max(0, item.thread.replyCount - 1)
					},
					replies: item.replies.filter((reply) => reply.replyId !== replyId)
				}
			})
		})
		updateStudentLearningLoopAtom(registry, (loopState) => {
			const activeId = loopState.profile?.userId ?? loopState.summary.userId
			if (String(activeId) !== String(authorId) || loopState.xpCounters === undefined) {
				return loopState
			}
			return {
				...loopState,
				xpCounters: {
					...loopState.xpCounters,
					repliedThreadIds:
						hadRepliedThreadBefore ||
						committedRepliedThreadKeys.has(`${authorId}:${input.threadId}`) ||
						committedRepliedThreadKeys.has(`${authorId}:${effectiveThreadId}`)
							? loopState.xpCounters.repliedThreadIds
							: loopState.xpCounters.repliedThreadIds.filter(
									(id) => id !== input.threadId
								),
					backwardHintReplyCount: isBackwardHint
						? Math.max(0, loopState.xpCounters.backwardHintReplyCount - 1)
						: loopState.xpCounters.backwardHintReplyCount
				}
			}
		})
	}
	return false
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
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const resolvedProgress =
		progressView.profile !== undefined
			? progressView
			: loadStudentProgressFromStorage()
	const authorId =
		resolvedProgress.profile?.userId ?? UserId.makeUnsafe("guest-student")
	const createdAtEpochMs = Date.now()
	const record: CommunityAnalogyRecord = {
		analogyId: CommunityAnalogyId.makeUnsafe(
			`analogy-${createdAtEpochMs}-${++nextOptimisticCommunitySeq}`
		),
		conceptId: input.conceptId,
		authorId,
		title: cleanTitle,
		bodyMarkdown: cleanBody,
		helpfulCount: 0,
		status: "approved",
		createdAtEpochMs
	}
	const epoch = communityMutationEpoch
	let resolvePendingAnalogy!: (resolvedId: CommunityAnalogyId | null) => void
	const pendingAnalogyPromise = new Promise<CommunityAnalogyId | null>(
		(resolve) => {
			resolvePendingAnalogy = resolve
		}
	)
	pendingAnalogyCreationByTempId.set(record.analogyId, pendingAnalogyPromise)
	void executeCommunityRpc<CommunityAnalogyRecord>("SubmitCommunityAnalogy", {
		conceptId: input.conceptId,
		authorId,
		title: cleanTitle,
		bodyMarkdown: cleanBody,
		createdAtEpochMs
	}).then((outcome) => {
		pendingAnalogyCreationByTempId.delete(record.analogyId)
		if (epoch !== communityMutationEpoch) {
			resolvePendingAnalogy(null)
			return
		}
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		if (outcome.status === "server_success") {
			if (outcome.value.analogyId !== record.analogyId) {
				tempAnalogyIdToServerId.set(record.analogyId, outcome.value.analogyId)
				const nextVotedKeys = rewriteVotedKey(
					latest.votedHelpfulKeys,
					`community_analogy:${record.analogyId}`,
					`community_analogy:${outcome.value.analogyId}`
				)
				persistCommunityState(registry, {
					...latest,
					...(nextVotedKeys !== undefined
						? { votedHelpfulKeys: nextVotedKeys }
						: {}),
					communityAnalogies: latest.communityAnalogies.map((analogy) =>
						analogy.analogyId === record.analogyId
							? { ...analogy, analogyId: outcome.value.analogyId }
							: analogy
					)
				})
			}
			resolvePendingAnalogy(outcome.value.analogyId)
			return
		}
		if (outcome.status === "local_only") {
			resolvePendingAnalogy(record.analogyId)
			return
		}
		if (outcome.status === "rejected") {
			resolvePendingAnalogy(null)
			persistCommunityState(registry, {
				...latest,
				communityAnalogies: latest.communityAnalogies.filter(
					(analogy) => analogy.analogyId !== record.analogyId
				)
			})
		}
	})
	const nextState: CommunityViewData = {
		...current,
		communityAnalogies: [record, ...current.communityAnalogies]
	}
	persistCommunityState(registry, nextState)
	return record
}

export async function castCommunityHelpfulVoteInAtoms(
	registry: AtomRegistry.AtomRegistry,
	targetType: HelpfulVoteTargetType,
	targetId: string
): Promise<boolean> {
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const voteKey = `${targetType}:${targetId}`
	const existingVotes = current.votedHelpfulKeys ?? []
	if (existingVotes.includes(voteKey)) {
		return true
	}
	const progressView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const resolvedProgress =
		progressView.profile !== undefined
			? progressView
			: loadStudentProgressFromStorage()
	const voterId =
		resolvedProgress.profile?.userId ?? UserId.makeUnsafe("guest-student")
	const epoch = communityMutationEpoch
	let grantedSelfXpKind:
		| "helpful_vote_received"
		| "analogy_upvote_received"
		| null = null
	let conceptLessonTicket:
		| ReturnType<typeof lessonFeedbackTracker.begin>
		| undefined
	let optimisticLessonConfirmedSnapshot:
		| ConfirmedLessonFeedbackSnapshot
		| undefined

	if (targetType === "thread_reply") {
		let targetReplyAuthorId: UserId | undefined
		const nextState: CommunityViewData = {
			...current,
			votedHelpfulKeys: [...existingVotes, voteKey],
			threads: current.threads.map((item) => ({
				...item,
				replies: item.replies.map((reply) => {
					if (reply.replyId === targetId) {
						targetReplyAuthorId = reply.authorId
						return { ...reply, helpfulCount: reply.helpfulCount + 1 }
					}
					return reply
				})
			}))
		}
		persistCommunityState(registry, nextState)
		if (
			targetReplyAuthorId !== undefined &&
			String(targetReplyAuthorId) === String(voterId)
		) {
			grantedSelfXpKind = "helpful_vote_received"
			updateStudentLearningLoopAtom(registry, (loopState) =>
				recordCommunityXpActivity(loopState, {
					kind: "helpful_vote_received",
					count: 1
				})
			)
		}
	} else if (targetType === "concept_lesson") {
		conceptLessonTicket = lessonFeedbackTracker.begin(registry, targetId, () =>
			readLessonFeedbackSnapshot(current, targetId)
		)
		const prevCounts = current.lessonHelpfulCountsById ?? {}
		const prevConceptLessonCount = prevCounts[targetId]
		const nextHelpfulCount = (prevConceptLessonCount ?? 0) + 1
		const prevConceptFeedbackEntry =
			current.lessonFeedbackByConceptId?.[targetId]
		const nextLessonFeedbackByConceptId =
			prevConceptFeedbackEntry !== undefined
				? {
						...(current.lessonFeedbackByConceptId ?? {}),
						[targetId]: {
							helpfulCount: Math.max(
								nextHelpfulCount,
								prevConceptFeedbackEntry.helpfulCount + 1
							),
							unhelpfulCount:
								prevConceptFeedbackEntry.userVote === "unhelpful"
									? Math.max(0, prevConceptFeedbackEntry.unhelpfulCount - 1)
									: prevConceptFeedbackEntry.unhelpfulCount,
							userVote: "helpful" as const
						}
					}
				: current.lessonFeedbackByConceptId
		const nextState: CommunityViewData = {
			...current,
			votedHelpfulKeys: [...existingVotes, voteKey],
			lessonHelpfulCountsById: {
				...prevCounts,
				[targetId]: nextHelpfulCount
			},
			...(nextLessonFeedbackByConceptId !== undefined
				? { lessonFeedbackByConceptId: nextLessonFeedbackByConceptId }
				: {})
		}
		optimisticLessonConfirmedSnapshot = readLessonFeedbackSnapshot(
			nextState,
			targetId
		)
		persistCommunityState(registry, nextState)
	} else {
		let targetAnalogyAuthorId: UserId | undefined
		const nextState: CommunityViewData = {
			...current,
			votedHelpfulKeys: [...existingVotes, voteKey],
			communityAnalogies: current.communityAnalogies.map((analogy) => {
				if (analogy.analogyId === targetId) {
					targetAnalogyAuthorId = analogy.authorId
					return { ...analogy, helpfulCount: analogy.helpfulCount + 1 }
				}
				return analogy
			})
		}
		persistCommunityState(registry, nextState)
		if (
			targetAnalogyAuthorId !== undefined &&
			String(targetAnalogyAuthorId) === String(voterId)
		) {
			grantedSelfXpKind = "analogy_upvote_received"
			updateStudentLearningLoopAtom(registry, (loopState) =>
				recordCommunityXpActivity(loopState, {
					kind: "analogy_upvote_received",
					count: 1
				})
			)
		}
	}

	let rpcTargetId =
		targetType === "thread_reply"
			? (tempReplyIdToServerId.get(targetId) ?? targetId)
			: targetType === "community_analogy"
				? (tempAnalogyIdToServerId.get(targetId) ?? targetId)
				: targetId
	if (targetType === "thread_reply") {
		const pendingReply = pendingReplyCreationByTempId.get(targetId)
		if (pendingReply !== undefined) {
			const resolvedReplyId = await pendingReply
			if (epoch !== communityMutationEpoch || resolvedReplyId === null) {
				return false
			}
			rpcTargetId = resolvedReplyId
		}
	} else if (targetType === "community_analogy") {
		const pendingAnalogy = pendingAnalogyCreationByTempId.get(targetId)
		if (pendingAnalogy !== undefined) {
			const resolvedAnalogyId = await pendingAnalogy
			if (epoch !== communityMutationEpoch || resolvedAnalogyId === null) {
				return false
			}
			rpcTargetId = resolvedAnalogyId
		}
	}
	if (epoch !== communityMutationEpoch) {
		return false
	}
	const outcome = await executeCommunityRpc<HelpfulVoteResult>(
		"CastHelpfulVote",
		{
			voterId,
			targetType,
			targetId: rpcTargetId
		}
	)

	if (outcome.status !== "rejected") {
		if (
			conceptLessonTicket !== undefined &&
			optimisticLessonConfirmedSnapshot !== undefined
		) {
			const shouldApply = lessonFeedbackTracker.commit(
				registry,
				targetId,
				conceptLessonTicket,
				optimisticLessonConfirmedSnapshot
			)
			if (shouldApply && epoch === communityMutationEpoch) {
				const latest = AsyncResult.getOrElse(
					registry.get(communityStateAtom),
					() => EMPTY_COMMUNITY_VIEW_DATA
				)
				persistCommunityState(
					registry,
					restoreLessonFeedbackSnapshot(
						latest,
						targetId,
						optimisticLessonConfirmedSnapshot
					)
				)
			}
		}
		return true
	}

	if (epoch === communityMutationEpoch) {
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		const resolvedTargetId =
			targetType === "thread_reply"
				? (tempReplyIdToServerId.get(targetId) ?? targetId)
				: targetType === "community_analogy"
					? (tempAnalogyIdToServerId.get(targetId) ?? targetId)
					: targetId
		const resolvedVoteKey = `${targetType}:${resolvedTargetId}`
		const revertedVotes = (latest.votedHelpfulKeys ?? []).filter(
			(k) => k !== voteKey && k !== resolvedVoteKey
		)
		if (targetType === "thread_reply") {
			persistCommunityState(registry, {
				...latest,
				votedHelpfulKeys: revertedVotes,
				threads: latest.threads.map((item) => ({
					...item,
					replies: item.replies.map((reply) =>
						reply.replyId === targetId || reply.replyId === resolvedTargetId
							? { ...reply, helpfulCount: Math.max(0, reply.helpfulCount - 1) }
							: reply
					)
				}))
			})
		} else if (
			targetType === "concept_lesson" &&
			conceptLessonTicket !== undefined
		) {
			const rejectResult = lessonFeedbackTracker.reject(
				registry,
				targetId,
				conceptLessonTicket
			)
			if (rejectResult.shouldRestore) {
				persistCommunityState(
					registry,
					restoreLessonFeedbackSnapshot(
						latest,
						targetId,
						rejectResult.confirmed
					)
				)
			}
		} else {
			persistCommunityState(registry, {
				...latest,
				votedHelpfulKeys: revertedVotes,
				communityAnalogies: latest.communityAnalogies.map((analogy) =>
					analogy.analogyId === targetId ||
					analogy.analogyId === resolvedTargetId
						? {
								...analogy,
								helpfulCount: Math.max(0, analogy.helpfulCount - 1)
							}
						: analogy
				)
			})
		}

		if (grantedSelfXpKind !== null) {
			updateStudentLearningLoopAtom(registry, (loopState) => {
				const activeId = loopState.profile?.userId ?? loopState.summary.userId
				if (String(activeId) !== String(voterId) || loopState.xpCounters === undefined) {
					return loopState
				}
				return {
					...loopState,
					xpCounters: {
						...loopState.xpCounters,
						...(grantedSelfXpKind === "helpful_vote_received"
							? {
									helpfulVotesReceived: Math.max(
										0,
										loopState.xpCounters.helpfulVotesReceived - 1
									)
								}
							: {
									analogyUpvotesReceived: Math.max(
										0,
										loopState.xpCounters.analogyUpvotesReceived - 1
									)
								})
					}
				}
			})
		}
	}

	return false
}

export function getLessonHelpfulCountFromCommunity(
	data: CommunityViewData,
	conceptId: string
): number {
	return (
		data.lessonHelpfulCountsById?.[conceptId] ??
		data.lessonFeedbackByConceptId?.[conceptId]?.helpfulCount ??
		0
	)
}

export const EMPTY_LESSON_FOOTER_UI_STATE = {
	voteState: "idle" as "idle" | "helpful" | "unhelpful",
	selectedReason: "unclear_explanation" as LessonFeedbackReason,
	comment: "",
	submitted: false
}

const trackedLessonFooterAtoms = new Map<
	string,
	WeakRef<Atom.Writable<typeof EMPTY_LESSON_FOOTER_UI_STATE>>
>()

export const lessonFooterUiAtomFamily = Atom.family((resetKey: string) => {
	const atom = Atom.make(EMPTY_LESSON_FOOTER_UI_STATE)
	trackedLessonFooterAtoms.set(resetKey, new WeakRef(atom))
	return atom
})

registerUserSessionResetHook((registry) => {
	communityMutationEpoch += 1
	tempThreadIdToServerId.clear()
	tempReplyIdToServerId.clear()
	tempAnalogyIdToServerId.clear()
	pendingThreadCreationByTempId.clear()
	pendingReplyCreationByTempId.clear()
	pendingAnalogyCreationByTempId.clear()
	committedAskedTopicKeys.clear()
	committedRepliedThreadKeys.clear()
	for (const [key, ref] of trackedLessonFooterAtoms.entries()) {
		const atom = ref.deref()
		if (atom === undefined) {
			trackedLessonFooterAtoms.delete(key)
		} else {
			registry.set(atom, EMPTY_LESSON_FOOTER_UI_STATE)
		}
	}
})

export function persistCommunityState(
	registry: AtomRegistry.AtomRegistry,
	nextState: CommunityViewData
): void {
	saveCommunityStateToStorage(nextState)
	registry.set(communityStateAtom, AsyncResult.success(nextState))
}

export async function submitLessonFeedbackInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly conceptId: ConceptId
		readonly isHelpful: boolean
		readonly reason?: LessonFeedbackReason | undefined
		readonly commentMarkdown?: string | undefined
	}
): Promise<boolean> {
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const existingVotes = current.votedHelpfulKeys ?? []
	const helpfulVoteKey = `concept_lesson:${input.conceptId}`
	const hadHelpfulVote = existingVotes.includes(helpfulVoteKey)
	if (input.isHelpful && hadHelpfulVote) {
		return true
	}
	const ticket = lessonFeedbackTracker.begin(registry, input.conceptId, () =>
		readLessonFeedbackSnapshot(current, input.conceptId)
	)
	const prevSavedFeedback = current.lessonFeedbackByConceptId?.[input.conceptId]
	const prevHelpfulCounts = current.lessonHelpfulCountsById ?? {}
	const prevHelpfulForConcept = prevHelpfulCounts[input.conceptId] ?? 0
	const prevFeedback = prevSavedFeedback ?? {
		helpfulCount: prevHelpfulForConcept,
		unhelpfulCount: 0,
		userVote: undefined
	}
	const toggledFromHelpfulFeedback =
		!input.isHelpful &&
		(prevFeedback.userVote === "helpful" || hadHelpfulVote)
	const toggledFromUnhelpfulFeedback =
		input.isHelpful && prevFeedback.userVote === "unhelpful"
	const repeatedUnhelpfulFeedback =
		!input.isHelpful && prevFeedback.userVote === "unhelpful"
	const nextHelpfulCount = input.isHelpful
		? prevFeedback.helpfulCount + 1
		: toggledFromHelpfulFeedback
			? Math.max(0, prevFeedback.helpfulCount - 1)
			: prevFeedback.helpfulCount
	const nextUnhelpfulCount = input.isHelpful
		? toggledFromUnhelpfulFeedback
			? Math.max(0, prevFeedback.unhelpfulCount - 1)
			: prevFeedback.unhelpfulCount
		: repeatedUnhelpfulFeedback
			? prevFeedback.unhelpfulCount
			: prevFeedback.unhelpfulCount + 1
	const nextVotedHelpfulKeys = input.isHelpful
		? [...existingVotes, helpfulVoteKey]
		: toggledFromHelpfulFeedback
			? existingVotes.filter((k) => k !== helpfulVoteKey)
			: existingVotes
	const nextLessonHelpfulCountsById = input.isHelpful
		? {
				...prevHelpfulCounts,
				[input.conceptId]: prevHelpfulForConcept + 1
			}
		: toggledFromHelpfulFeedback
			? {
					...prevHelpfulCounts,
					[input.conceptId]: Math.max(0, prevHelpfulForConcept - 1)
				}
			: prevHelpfulCounts

	const nextState: CommunityViewData = {
		...current,
		votedHelpfulKeys: nextVotedHelpfulKeys,
		lessonHelpfulCountsById: nextLessonHelpfulCountsById,
		lessonFeedbackByConceptId: {
			...(current.lessonFeedbackByConceptId ?? {}),
			[input.conceptId]: {
				helpfulCount: nextHelpfulCount,
				unhelpfulCount: nextUnhelpfulCount,
				userVote: input.isHelpful ? "helpful" : "unhelpful"
			}
		}
	}
	const optimisticSnapshot = readLessonFeedbackSnapshot(
		nextState,
		input.conceptId
	)
	persistCommunityState(registry, nextState)

	const outcome = await executeCommunityRpc("SubmitLessonFeedback", {
		conceptId: input.conceptId,
		isHelpful: input.isHelpful,
		...(input.reason !== undefined ? { reason: input.reason } : {}),
		...(input.commentMarkdown !== undefined
			? { commentMarkdown: input.commentMarkdown }
			: {})
	})

	if (outcome.status === "rejected") {
		const rejectResult = lessonFeedbackTracker.reject(
			registry,
			input.conceptId,
			ticket
		)
		if (rejectResult.shouldRestore) {
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			persistCommunityState(
				registry,
				restoreLessonFeedbackSnapshot(
					latest,
					input.conceptId,
					rejectResult.confirmed
				)
			)
		}
		return false
	}

	const shouldApply = lessonFeedbackTracker.commit(
		registry,
		input.conceptId,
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
			restoreLessonFeedbackSnapshot(
				latest,
				input.conceptId,
				optimisticSnapshot
			)
		)
	}
	return true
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
	persistCommunityState(registry, nextState)
	const progressView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => loadStudentProgressFromStorage()
	)
	const activeUserId = progressView.profile?.userId
	const targetReply = current.threads
		.flatMap((item) => item.replies)
		.find((reply) => reply.replyId === replyId)
	if (
		targetReply !== undefined &&
		activeUserId !== undefined &&
		String(targetReply.authorId) === String(activeUserId)
	) {
		updateStudentLearningLoopAtom(registry, (loopState) =>
			recordCommunityXpActivity(loopState, {
				kind: "teacher_endorsement_received",
				count: 1
			})
		)
	}
}
