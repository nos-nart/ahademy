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
		if (
			epoch === communityMutationEpoch &&
			outcome.value.threadId !== tempThreadId
		) {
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
		return true
	}

	if (outcome.status === "local_only") {
		return true
	}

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
		if (!hadTopicKeyBefore) {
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
	const outcome = await executeCommunityRpc<ThreadReply>("ReplyToThread", {
		threadId: input.threadId,
		authorId,
		analogyMarkdown: input.analogyMarkdown,
		backwardHintMarkdown: input.backwardHintMarkdown,
		createdAtEpochMs
	})

	if (outcome.status === "server_success") {
		if (epoch === communityMutationEpoch && outcome.value.replyId !== replyId) {
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			persistCommunityState(registry, {
				...latest,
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
		return true
	}

	if (outcome.status === "local_only") {
		return true
	}

	if (epoch === communityMutationEpoch) {
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		persistCommunityState(registry, {
			...latest,
			threads: latest.threads.map((item) => {
				if (item.thread.threadId !== input.threadId) {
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
					repliedThreadIds: hadRepliedThreadBefore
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
	void executeCommunityRpc<CommunityAnalogyRecord>("SubmitCommunityAnalogy", {
		conceptId: input.conceptId,
		authorId,
		title: cleanTitle,
		bodyMarkdown: cleanBody,
		createdAtEpochMs
	}).then((outcome) => {
		if (epoch !== communityMutationEpoch) {
			return
		}
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		if (outcome.status === "server_success") {
			if (outcome.value.analogyId === record.analogyId) {
				return
			}
			persistCommunityState(registry, {
				...latest,
				communityAnalogies: latest.communityAnalogies.map((analogy) =>
					analogy.analogyId === record.analogyId
						? { ...analogy, analogyId: outcome.value.analogyId }
						: analogy
				)
			})
			return
		}
		if (outcome.status === "rejected") {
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
	let prevConceptLessonCount: number | undefined
	let prevConceptFeedbackEntry:
		| NonNullable<CommunityViewData["lessonFeedbackByConceptId"]>[string]
		| undefined
	let hadPrevConceptFeedbackEntry = false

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
		const prevCounts = current.lessonHelpfulCountsById ?? {}
		prevConceptLessonCount = prevCounts[targetId]
		const nextHelpfulCount = (prevConceptLessonCount ?? 0) + 1
		prevConceptFeedbackEntry = current.lessonFeedbackByConceptId?.[targetId]
		hadPrevConceptFeedbackEntry = prevConceptFeedbackEntry !== undefined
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

	const outcome = await executeCommunityRpc<HelpfulVoteResult>(
		"CastHelpfulVote",
		{
			voterId,
			targetType,
			targetId
		}
	)

	if (outcome.status !== "rejected") {
		return true
	}

	if (epoch === communityMutationEpoch) {
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		const revertedVotes = (latest.votedHelpfulKeys ?? []).filter(
			(k) => k !== voteKey
		)
		if (targetType === "thread_reply") {
			persistCommunityState(registry, {
				...latest,
				votedHelpfulKeys: revertedVotes,
				threads: latest.threads.map((item) => ({
					...item,
					replies: item.replies.map((reply) =>
						reply.replyId === targetId
							? { ...reply, helpfulCount: Math.max(0, reply.helpfulCount - 1) }
							: reply
					)
				}))
			})
		} else if (targetType === "concept_lesson") {
			const restCounts = { ...(latest.lessonHelpfulCountsById ?? {}) }
			if (prevConceptLessonCount !== undefined) {
				restCounts[targetId] = prevConceptLessonCount
			} else {
				delete restCounts[targetId]
			}
			const restFeedback = { ...(latest.lessonFeedbackByConceptId ?? {}) }
			if (hadPrevConceptFeedbackEntry && prevConceptFeedbackEntry !== undefined) {
				restFeedback[targetId] = prevConceptFeedbackEntry
			} else {
				delete restFeedback[targetId]
			}
			persistCommunityState(registry, {
				...latest,
				votedHelpfulKeys: revertedVotes,
				lessonHelpfulCountsById: restCounts,
				lessonFeedbackByConceptId: restFeedback
			})
		} else {
			persistCommunityState(registry, {
				...latest,
				votedHelpfulKeys: revertedVotes,
				communityAnalogies: latest.communityAnalogies.map((analogy) =>
					analogy.analogyId === targetId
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

const trackedLessonFooterKeys = new Set<string>()

export const lessonFooterUiAtomFamily = Atom.family((resetKey: string) => {
	trackedLessonFooterKeys.add(resetKey)
	return Atom.make(EMPTY_LESSON_FOOTER_UI_STATE)
})

registerUserSessionResetHook((registry) => {
	communityMutationEpoch += 1
	for (const key of trackedLessonFooterKeys) {
		registry.set(lessonFooterUiAtomFamily(key), EMPTY_LESSON_FOOTER_UI_STATE)
	}
	trackedLessonFooterKeys.clear()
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
	const prevSavedFeedback = current.lessonFeedbackByConceptId?.[input.conceptId]
	const prevHelpfulCounts = current.lessonHelpfulCountsById ?? {}
	const prevHelpfulForConcept = prevHelpfulCounts[input.conceptId] ?? 0
	const hadPrevHelpfulKey = input.conceptId in prevHelpfulCounts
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
	persistCommunityState(registry, nextState)

	const epoch = communityMutationEpoch
	const outcome = await executeCommunityRpc("SubmitLessonFeedback", {
		conceptId: input.conceptId,
		isHelpful: input.isHelpful,
		...(input.reason !== undefined ? { reason: input.reason } : {}),
		...(input.commentMarkdown !== undefined
			? { commentMarkdown: input.commentMarkdown }
			: {})
	})

	if (outcome.status === "rejected") {
		if (epoch === communityMutationEpoch) {
			const latest = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			const latestVotes = latest.votedHelpfulKeys ?? []
			const restoredVotes = hadHelpfulVote
				? latestVotes.includes(helpfulVoteKey)
					? latestVotes
					: [...latestVotes, helpfulVoteKey]
				: latestVotes.filter((k) => k !== helpfulVoteKey)
			const restoredCounts = { ...(latest.lessonHelpfulCountsById ?? {}) }
			if (hadPrevHelpfulKey) {
				restoredCounts[input.conceptId] = prevHelpfulForConcept
			} else {
				delete restoredCounts[input.conceptId]
			}
			const restoredFeedback = { ...(latest.lessonFeedbackByConceptId ?? {}) }
			if (prevSavedFeedback !== undefined) {
				restoredFeedback[input.conceptId] = prevSavedFeedback
			} else {
				delete restoredFeedback[input.conceptId]
			}
			persistCommunityState(registry, {
				...latest,
				votedHelpfulKeys: restoredVotes,
				lessonHelpfulCountsById: restoredCounts,
				lessonFeedbackByConceptId: restoredFeedback
			})
		}
		return false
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
