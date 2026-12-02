import {
	CommunityAnalogyId,
	CommunityAnalogyRecord,
	type ConceptId,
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
import { Schema } from "effect"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import { callAhademyRpc, dispatchAhademyRpc } from "../../shared/rpc-client"
import {
	registerUserSessionResetHook,
	storageServiceImplementation
} from "../../shared/storage-service-live"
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
	try {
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
	} catch {
		return EMPTY_COMMUNITY_VIEW_DATA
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

export function createCommunityThreadInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly category: ThreadCategory
		readonly conceptId?: ConceptId | undefined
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
	void callAhademyRpc<ThreadWithReplies["thread"]>("CreateThread", {
		authorId,
		category: input.category,
		...(input.conceptId !== undefined ? { conceptId: input.conceptId } : {}),
		title: input.title,
		bodyMarkdown: input.bodyMarkdown,
		createdAtEpochMs
	}).then((created) => {
		if (created === null || created.threadId === tempThreadId) {
			return
		}
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		persistCommunityState(registry, {
			...latest,
			threads: latest.threads.map((item) =>
				item.thread.threadId === tempThreadId
					? {
							thread: { ...item.thread, threadId: created.threadId },
							replies: item.replies.map((reply) => ({
								...reply,
								threadId: created.threadId
							}))
						}
					: item
			)
		})
	})
	const nextState: CommunityViewData = {
		...current,
		threads: [newThread, ...current.threads]
	}
	persistCommunityState(registry, nextState)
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

	void callAhademyRpc<ThreadReply>("ReplyToThread", {
		threadId: input.threadId,
		authorId,
		analogyMarkdown: input.analogyMarkdown,
		backwardHintMarkdown: input.backwardHintMarkdown,
		createdAtEpochMs
	}).then((created) => {
		if (created === null || created.replyId === replyId) {
			return
		}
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
						? { ...reply, replyId: created.replyId }
						: reply
				)
			}))
		})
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
	persistCommunityState(registry, nextState)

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
	void callAhademyRpc<CommunityAnalogyRecord>("SubmitCommunityAnalogy", {
		conceptId: input.conceptId,
		authorId,
		title: cleanTitle,
		bodyMarkdown: cleanBody,
		createdAtEpochMs
	}).then((created) => {
		if (created === null || created.analogyId === record.analogyId) {
			return
		}
		const latest = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		persistCommunityState(registry, {
			...latest,
			communityAnalogies: latest.communityAnalogies.map((analogy) =>
				analogy.analogyId === record.analogyId
					? { ...analogy, analogyId: created.analogyId }
					: analogy
			)
		})
	})
	const nextState: CommunityViewData = {
		...current,
		communityAnalogies: [record, ...current.communityAnalogies]
	}
	persistCommunityState(registry, nextState)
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
			updateStudentLearningLoopAtom(registry, (loopState) =>
				recordCommunityXpActivity(loopState, {
					kind: "helpful_vote_received",
					count: 1
				})
			)
		}
		return
	}

	if (targetType === "concept_lesson") {
		const prevCounts = current.lessonHelpfulCountsById ?? {}
		const nextHelpfulCount = (prevCounts[targetId] ?? 0) + 1
		const prevFeedback = current.lessonFeedbackByConceptId?.[targetId]
		const nextLessonFeedbackByConceptId =
			prevFeedback !== undefined
				? {
						...(current.lessonFeedbackByConceptId ?? {}),
						[targetId]: {
							helpfulCount: Math.max(
								nextHelpfulCount,
								prevFeedback.helpfulCount + 1
							),
							unhelpfulCount:
								prevFeedback.userVote === "unhelpful"
									? Math.max(0, prevFeedback.unhelpfulCount - 1)
									: prevFeedback.unhelpfulCount,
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
		return
	}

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
		updateStudentLearningLoopAtom(registry, (loopState) =>
			recordCommunityXpActivity(loopState, {
				kind: "analogy_upvote_received",
				count: 1
			})
		)
	}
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

export function submitLessonFeedbackInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly conceptId: ConceptId
		readonly isHelpful: boolean
		readonly reason?: LessonFeedbackReason | undefined
		readonly commentMarkdown?: string | undefined
	}
): void {
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const existingVotes = current.votedHelpfulKeys ?? []
	const helpfulVoteKey = `concept_lesson:${input.conceptId}`
	const hadHelpfulVote = existingVotes.includes(helpfulVoteKey)
	if (input.isHelpful && hadHelpfulVote) {
		return
	}
	const prevFeedback = current.lessonFeedbackByConceptId?.[input.conceptId] ?? {
		helpfulCount: current.lessonHelpfulCountsById?.[input.conceptId] ?? 0,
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
	const prevHelpfulCounts = current.lessonHelpfulCountsById ?? {}
	const prevHelpfulForConcept = prevHelpfulCounts[input.conceptId] ?? 0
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
	dispatchAhademyRpc("SubmitLessonFeedback", {
		conceptId: input.conceptId,
		isHelpful: input.isHelpful,
		...(input.reason !== undefined ? { reason: input.reason } : {}),
		...(input.commentMarkdown !== undefined
			? { commentMarkdown: input.commentMarkdown }
			: {})
	})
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
