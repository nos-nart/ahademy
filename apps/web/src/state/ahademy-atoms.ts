import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	type AccountRole,
	type CommunityAnalogyRecord,
	type ConceptMasteryRecord,
	ConceptPack,
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	type ExamId,
	type ExamQuestionAnswer,
	ExamQuestionAnswerProposal,
	type HelpfulVoteTargetType,
	type LeaderboardEntry,
	type LearningAttemptEvent,
	MockExam,
	markMistakeRepaired,
	type QuestionId,
	ReplyId,
	recordCommunityXpActivity,
	recordConceptAttemptOutcome,
	recordMockExamAttemptOutcome,
	recordWhatIfTwistOutcome,
	type StudentGradeTrack,
	StudentLearningLoopState,
	type StudentMistakeItem,
	type StudentProgressSummary,
	type Subject,
	type TeacherVerificationDecision,
	type TeacherVerificationRequestRecord,
	type ThreadCategory,
	ThreadId,
	type ThreadReply,
	type ThreadWithReplies,
	type TopExplainerEntry,
	type UserAcademicProfile,
	UserId,
	type XpActivityCounterState
} from "@ahademy/domain"
import { RegistryContext, useAtomValue } from "@effect/atom-react"
import { Schema } from "effect"
import { AsyncResult, Atom, AtomRegistry } from "effect/reactivity"
import { createElement, type ReactNode, useContext } from "react"

export const PUBLISHED_EXAM_STORAGE_KEY = "ahademy:published-exam:v1"
export const PUBLISHED_EXAM_CATALOG_STORAGE_KEY =
	"ahademy:published-exam-catalog:v1"
export const PUBLISHED_CONCEPTS_STORAGE_KEY = "ahademy:published-concepts:v1"
export const STUDENT_PROGRESS_STORAGE_KEY = "ahademy:student-progress:v1"

export interface StoredExamCatalogEntry {
	readonly exam: MockExam
	readonly r2Key: string
	readonly publishedAtIso: string
	readonly compressedImageBytes: number
}

export interface ModerationUserAccountEntry {
	readonly userId: string
	readonly displayName: string
	readonly email: string
	readonly isBanned: boolean
	readonly banReason?: string | undefined
	readonly bannedAtIso?: string | undefined
}

export interface StudentProgressViewData {
	readonly summary: StudentProgressSummary
	readonly mastery: ReadonlyArray<ConceptMasteryRecord>
	readonly leaderboard: ReadonlyArray<LeaderboardEntry>
	readonly mistakeQueue?: ReadonlyArray<StudentMistakeItem> | undefined
	readonly profile?: UserAcademicProfile | undefined
	readonly xpCounters?: XpActivityCounterState | undefined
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

export const EMPTY_PROGRESS_VIEW_DATA: StudentLearningLoopState =
	createEmptyLearningLoopState(UserId.makeUnsafe("guest"))

export const EMPTY_COMMUNITY_VIEW_DATA: CommunityViewData = {
	threads: [],
	communityAnalogies: [],
	topExplainers: [],
	moderationUsers: [],
	teacherVerificationRequests: [],
	endorsedReplyIds: []
}

const StoredExamCatalogEntrySchema = Schema.Struct({
	exam: MockExam,
	r2Key: Schema.String,
	publishedAtIso: Schema.String,
	compressedImageBytes: Schema.Number
})

const decodeMockExamJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(MockExam)
)
const encodeMockExamJson = Schema.encodeSync(Schema.fromJsonString(MockExam))

const decodeCatalogJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(Schema.Array(StoredExamCatalogEntrySchema))
)
const encodeCatalogJson = Schema.encodeSync(
	Schema.fromJsonString(Schema.Array(StoredExamCatalogEntrySchema))
)

const decodeConceptPackListJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(Schema.Array(ConceptPack))
)
const encodeConceptPackListJson = Schema.encodeSync(
	Schema.fromJsonString(Schema.Array(ConceptPack))
)

export function loadStoredCustomConceptPacks(): ReadonlyArray<ConceptPack> {
	if (
		typeof window === "undefined" ||
		typeof window.localStorage === "undefined"
	) {
		return []
	}
	try {
		const raw = window.localStorage.getItem(PUBLISHED_CONCEPTS_STORAGE_KEY)
		if (raw === null || raw.length === 0) {
			return []
		}
		const decoded = decodeConceptPackListJson(raw)
		return decoded._tag === "Some" ? decoded.value : []
	} catch {
		return []
	}
}

export function mergeConceptCatalogWithSeeds(
	customPacks: ReadonlyArray<ConceptPack>,
	seedPacks: ReadonlyArray<ConceptPack> = HIGH_SCHOOL_SEED_PACKS
): ReadonlyArray<ConceptPack> {
	const customById = new Map<string, ConceptPack>(
		customPacks.map((pack) => [pack.conceptId, pack])
	)
	const merged: Array<ConceptPack> = seedPacks.map(
		(seed) => customById.get(seed.conceptId) ?? seed
	)
	const seedIds = new Set<string>(seedPacks.map((s) => s.conceptId))
	for (const custom of customPacks) {
		if (!seedIds.has(custom.conceptId)) {
			merged.push(custom)
		}
	}
	return merged
}

export function loadConceptCatalogFromStorage(
	seedPacks: ReadonlyArray<ConceptPack> = HIGH_SCHOOL_SEED_PACKS
): ReadonlyArray<ConceptPack> {
	return mergeConceptCatalogWithSeeds(loadStoredCustomConceptPacks(), seedPacks)
}

function saveCustomConceptPacksToStorage(
	packs: ReadonlyArray<ConceptPack>
): void {
	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			window.localStorage.setItem(
				PUBLISHED_CONCEPTS_STORAGE_KEY,
				encodeConceptPackListJson(packs)
			)
		} catch {
			// Ignore quota errors
		}
	}
}

export function loadPublishedExamFromStorage(): MockExam | null {
	if (
		typeof window === "undefined" ||
		typeof window.localStorage === "undefined"
	) {
		return null
	}
	try {
		const raw = window.localStorage.getItem(PUBLISHED_EXAM_STORAGE_KEY)
		if (raw === null || raw.length === 0) {
			return null
		}
		const decoded = decodeMockExamJson(raw)
		return decoded._tag === "Some" ? decoded.value : null
	} catch {
		return null
	}
}

export function loadPublishedExamCatalogFromStorage(
	seedExam?: MockExam
): ReadonlyArray<StoredExamCatalogEntry> {
	const entries: Array<StoredExamCatalogEntry> = []
	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			const raw = window.localStorage.getItem(
				PUBLISHED_EXAM_CATALOG_STORAGE_KEY
			)
			if (raw !== null && raw.length > 0) {
				const decoded = decodeCatalogJson(raw)
				if (decoded._tag === "Some") {
					entries.push(...decoded.value)
				}
			}
		} catch {
			// Ignore malformed storage entries
		}
	}

	const activeStored = loadPublishedExamFromStorage()
	if (
		activeStored !== null &&
		!entries.some((item) => item.exam.examId === activeStored.examId)
	) {
		entries.unshift({
			exam: activeStored,
			r2Key: `packs/exams/${activeStored.examId}/v${activeStored.version}.json`,
			publishedAtIso: "2026-10-27T08:00:00.000Z",
			compressedImageBytes: 0
		})
	}

	if (
		seedExam !== undefined &&
		!entries.some((item) => item.exam.examId === seedExam.examId)
	) {
		entries.push({
			exam: seedExam,
			r2Key: `packs/exams/${seedExam.examId}/v${seedExam.version}.json`,
			publishedAtIso: "2026-10-26T00:00:00.000Z",
			compressedImageBytes: 0
		})
	}

	return entries
}

export function savePublishedExamToStorage(
	exam: MockExam,
	compressedImageBytes = 0
): StoredExamCatalogEntry {
	const r2Key = `packs/exams/${exam.examId}/v${exam.version}.json`
	const entry: StoredExamCatalogEntry = {
		exam,
		r2Key,
		publishedAtIso: new Date().toISOString(),
		compressedImageBytes
	}

	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			window.localStorage.setItem(
				PUBLISHED_EXAM_STORAGE_KEY,
				encodeMockExamJson(exam)
			)
			const currentCatalog = loadPublishedExamCatalogFromStorage()
			const filtered = currentCatalog.filter(
				(item) => item.exam.examId !== exam.examId
			)
			const updated = [entry, ...filtered]
			window.localStorage.setItem(
				PUBLISHED_EXAM_CATALOG_STORAGE_KEY,
				encodeCatalogJson(updated)
			)
		} catch {
			// Ignore quota errors in restricted storage environments
		}
	}

	dispatchAhademyRpc("UpsertMockExam", {
		actorUserId: "user-admin-1",
		exam
	})

	return entry
}

export function deletePublishedExamFromCatalog(
	examId: string
): ReadonlyArray<StoredExamCatalogEntry> {
	const current = loadPublishedExamCatalogFromStorage()
	const updated = current.filter((item) => item.exam.examId !== examId)
	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			window.localStorage.setItem(
				PUBLISHED_EXAM_CATALOG_STORAGE_KEY,
				encodeCatalogJson(updated)
			)
			const active = loadPublishedExamFromStorage()
			if (active?.examId === examId) {
				window.localStorage.removeItem(PUBLISHED_EXAM_STORAGE_KEY)
			}
		} catch {
			// Ignore storage errors
		}
	}
	return updated
}

export type AhademyRpcTag =
	| "ListConcepts"
	| "ListConceptPacks"
	| "GetConceptPack"
	| "SearchConcepts"
	| "UpsertConceptPack"
	| "DeleteConceptPack"
	| "UpsertMockExam"
	| "UpdateCommunityPost"
	| "BanUserAccount"
	| "UnbanUserAccount"
	| "RequestTeacherVerification"
	| "ReviewTeacherVerification"
	| "ListTeacherVerificationRequests"
	| "CreateThread"
	| "ReplyToThread"
	| "CastHelpfulVote"
	| "ListThreads"

export interface AhademyRpcCallOptions {
	readonly endpoint?: string | undefined
	readonly fetchImpl?: typeof fetch | undefined
}

let rpcRequestCounter = 0

export async function callAhademyRpc<R = unknown>(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>,
	options?: AhademyRpcCallOptions | undefined
): Promise<R | null> {
	const fetchFn =
		options?.fetchImpl ?? (typeof fetch !== "undefined" ? fetch : undefined)
	if (fetchFn === undefined) {
		return null
	}
	const endpoint = options?.endpoint ?? "/rpc"
	const requestId = String(++rpcRequestCounter)
	const body = `${JSON.stringify({
		_tag: "Request",
		id: requestId,
		tag,
		payload,
		headers: []
	})}\n`
	try {
		const response = await fetchFn(endpoint, {
			method: "POST",
			headers: {
				"content-type": "application/ndjson"
			},
			body
		})
		if (!response.ok) {
			return null
		}
		const text = await response.text()
		for (const rawLine of text.split("\n")) {
			const trimmed = rawLine.trim()
			if (trimmed.length === 0) {
				continue
			}
			const parsed = JSON.parse(trimmed) as {
				readonly _tag?: string
				readonly exit?: {
					readonly _tag?: string
					readonly value?: R
				}
			}
			if (parsed._tag === "Exit" && parsed.exit?._tag === "Success") {
				return (parsed.exit.value ?? null) as R | null
			}
		}
		return null
	} catch {
		return null
	}
}

export function dispatchAhademyRpc(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>,
	options?: AhademyRpcCallOptions | undefined
): void {
	void callAhademyRpc(tag, payload, options)
}

export const publishedExamAtom = Atom.make<
	AsyncResult.AsyncResult<MockExam | null>
>(AsyncResult.success(loadPublishedExamFromStorage())).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:published-exam")
)

export const draftAdminExamAtom = Atom.make<
	AsyncResult.AsyncResult<MockExam | null>
>(AsyncResult.success(loadPublishedExamFromStorage())).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:draft-admin-exam")
)

export const examCatalogAtom = Atom.make<
	AsyncResult.AsyncResult<ReadonlyArray<StoredExamCatalogEntry>>
>(AsyncResult.success(loadPublishedExamCatalogFromStorage())).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:exam-catalog")
)

export const conceptCatalogAtom = Atom.make<
	AsyncResult.AsyncResult<ReadonlyArray<ConceptPack>>
>(AsyncResult.success(loadConceptCatalogFromStorage())).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:concept-catalog")
)

const decodeStudentLearningLoopJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(StudentLearningLoopState)
)
const encodeStudentLearningLoopJson = Schema.encodeSync(
	Schema.fromJsonString(StudentLearningLoopState)
)

export function loadStudentProgressFromStorage(): StudentLearningLoopState {
	if (
		typeof window === "undefined" ||
		typeof window.localStorage === "undefined"
	) {
		return EMPTY_PROGRESS_VIEW_DATA
	}
	try {
		const raw = window.localStorage.getItem(STUDENT_PROGRESS_STORAGE_KEY)
		if (raw === null || raw.trim() === "") {
			return EMPTY_PROGRESS_VIEW_DATA
		}
		const decoded = decodeStudentLearningLoopJson(raw)
		return decoded._tag === "Some" ? decoded.value : EMPTY_PROGRESS_VIEW_DATA
	} catch {
		return EMPTY_PROGRESS_VIEW_DATA
	}
}

function saveStudentProgressToStorage(state: StudentLearningLoopState): void {
	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			window.localStorage.setItem(
				STUDENT_PROGRESS_STORAGE_KEY,
				encodeStudentLearningLoopJson(state)
			)
		} catch {
			// Ignore quota errors
		}
	}
}

function toLearningLoopState(
	viewData: StudentProgressViewData
): StudentLearningLoopState {
	return {
		summary: viewData.summary,
		mastery: viewData.mastery,
		leaderboard: viewData.leaderboard,
		mistakeQueue: viewData.mistakeQueue ?? [],
		...(viewData.profile !== undefined ? { profile: viewData.profile } : {}),
		...(viewData.xpCounters !== undefined
			? { xpCounters: viewData.xpCounters }
			: {})
	}
}

export const studentProgressAtom = Atom.make<
	AsyncResult.AsyncResult<StudentProgressViewData>
>(AsyncResult.success(loadStudentProgressFromStorage())).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:student-progress")
)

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

export const appAtomRegistry = AtomRegistry.make()

export function AhademyAtomRegistryProvider({
	registry = appAtomRegistry,
	children
}: {
	readonly registry?: AtomRegistry.AtomRegistry | undefined
	readonly children: ReactNode
}) {
	return createElement(RegistryContext.Provider, { value: registry }, children)
}

export function useAhademyAtomRegistry(): AtomRegistry.AtomRegistry {
	return useContext(RegistryContext)
}

export function isAsyncResultLoading<A, E>(
	result: AsyncResult.AsyncResult<A, E>
): boolean {
	return AsyncResult.isInitial(result) || result.waiting
}

export function usePublishedExamResult(): AsyncResult.AsyncResult<MockExam | null> {
	return useAtomValue(publishedExamAtom)
}

export function useDraftAdminExamResult(): AsyncResult.AsyncResult<MockExam | null> {
	return useAtomValue(draftAdminExamAtom)
}

export function useExamCatalogResult(): AsyncResult.AsyncResult<
	ReadonlyArray<StoredExamCatalogEntry>
> {
	return useAtomValue(examCatalogAtom)
}

export function useConceptCatalogResult(): AsyncResult.AsyncResult<
	ReadonlyArray<ConceptPack>
> {
	return useAtomValue(conceptCatalogAtom)
}

const decodeConceptPackArray = Schema.decodeUnknownOption(
	Schema.Array(ConceptPack)
)

export async function hydrateConceptCatalogFromRpc(
	registry: AtomRegistry.AtomRegistry,
	options?: AhademyRpcCallOptions | undefined
): Promise<ReadonlyArray<ConceptPack>> {
	const remoteRaw = await callAhademyRpc<ReadonlyArray<unknown>>(
		"ListConceptPacks",
		{},
		options
	)
	if (remoteRaw !== null) {
		const decoded = decodeConceptPackArray(remoteRaw)
		if (decoded._tag === "Some" && decoded.value.length > 0) {
			const merged = mergeConceptCatalogWithSeeds(
				loadStoredCustomConceptPacks(),
				decoded.value
			)
			registry.set(conceptCatalogAtom, AsyncResult.success(merged))
			return merged
		}
	}
	return AsyncResult.getOrElse(registry.get(conceptCatalogAtom), () =>
		loadConceptCatalogFromStorage()
	)
}

export function upsertConceptPackInAtoms(
	registry: AtomRegistry.AtomRegistry,
	pack: ConceptPack,
	options?: AhademyRpcCallOptions | undefined
): void {
	const currentStored = loadStoredCustomConceptPacks()
	const nextStored = [
		pack,
		...currentStored.filter((item) => item.conceptId !== pack.conceptId)
	]
	saveCustomConceptPacksToStorage(nextStored)

	const currentCatalog = AsyncResult.getOrElse(
		registry.get(conceptCatalogAtom),
		() => loadConceptCatalogFromStorage()
	)
	const exists = currentCatalog.some(
		(item) => item.conceptId === pack.conceptId
	)
	const nextCatalog = exists
		? currentCatalog.map((item) =>
				item.conceptId === pack.conceptId ? pack : item
			)
		: [...currentCatalog, pack]

	registry.set(conceptCatalogAtom, AsyncResult.success(nextCatalog))
	dispatchAhademyRpc(
		"UpsertConceptPack",
		{
			actorUserId: "user-admin-1",
			pack
		},
		options
	)
}

export function deleteConceptPackFromAtoms(
	registry: AtomRegistry.AtomRegistry,
	conceptId: string,
	options?: AhademyRpcCallOptions | undefined
): void {
	const currentStored = loadStoredCustomConceptPacks()
	const nextStored = currentStored.filter(
		(item) => item.conceptId !== conceptId
	)
	saveCustomConceptPacksToStorage(nextStored)

	const seedMatch = HIGH_SCHOOL_SEED_PACKS.find(
		(seed) => seed.conceptId === conceptId
	)
	const currentCatalog = AsyncResult.getOrElse(
		registry.get(conceptCatalogAtom),
		() => loadConceptCatalogFromStorage()
	)
	const nextCatalog =
		seedMatch !== undefined
			? currentCatalog.map((item) =>
					item.conceptId === conceptId ? seedMatch : item
				)
			: currentCatalog.filter((item) => item.conceptId !== conceptId)

	registry.set(conceptCatalogAtom, AsyncResult.success(nextCatalog))
	dispatchAhademyRpc(
		"DeleteConceptPack",
		{
			actorUserId: "user-admin-1",
			conceptId
		},
		options
	)
}

export function useStudentProgressResult(): AsyncResult.AsyncResult<StudentProgressViewData> {
	return useAtomValue(studentProgressAtom)
}

export function useCommunityStateResult(): AsyncResult.AsyncResult<CommunityViewData> {
	return useAtomValue(communityStateAtom)
}

export function publishExamToAtoms(
	registry: AtomRegistry.AtomRegistry,
	exam: MockExam,
	compressedImageBytes = 0
): void {
	const entry = savePublishedExamToStorage(exam, compressedImageBytes)
	const currentCatalog = AsyncResult.getOrElse(
		registry.get(examCatalogAtom),
		() => loadPublishedExamCatalogFromStorage()
	)
	const nextCatalog = [
		entry,
		...currentCatalog.filter((item) => item.exam.examId !== exam.examId)
	]
	registry.set(publishedExamAtom, AsyncResult.success(exam))
	registry.set(draftAdminExamAtom, AsyncResult.success(exam))
	registry.set(examCatalogAtom, AsyncResult.success(nextCatalog))
}

export function removeExamFromAtoms(
	registry: AtomRegistry.AtomRegistry,
	examId: string
): void {
	deletePublishedExamFromCatalog(examId)
	const currentCatalog = AsyncResult.getOrElse(
		registry.get(examCatalogAtom),
		() => loadPublishedExamCatalogFromStorage()
	)
	const nextCatalog = currentCatalog.filter(
		(item) => item.exam.examId !== examId
	)
	registry.set(examCatalogAtom, AsyncResult.success(nextCatalog))
	const currentPublished = AsyncResult.getOrElse(
		registry.get(publishedExamAtom),
		() => loadPublishedExamFromStorage()
	)
	if (currentPublished?.examId === examId) {
		registry.set(publishedExamAtom, AsyncResult.success(null))
	}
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

export function toggleCommunityThreadHiddenInAtoms(
	registry: AtomRegistry.AtomRegistry,
	threadId: ThreadId,
	nextHidden: boolean
): void {
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const existingThread = current.threads.find(
		(item) => item.thread.threadId === threadId
	)?.thread
	dispatchAhademyRpc("UpdateCommunityPost", {
		actorUserId: "user-admin-1",
		threadId,
		title: existingThread?.title ?? "Chủ đề thảo luận",
		bodyMarkdown: existingThread?.bodyMarkdown ?? "Nội dung thảo luận.",
		isHidden: nextHidden
	})
	registry.set(
		communityStateAtom,
		AsyncResult.success({
			...current,
			threads: current.threads.map((item) =>
				item.thread.threadId === threadId
					? { ...item, thread: { ...item.thread, isHidden: nextHidden } }
					: item
			)
		})
	)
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
		actorUserId: "user-admin-1",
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

	registry.set(
		communityStateAtom,
		AsyncResult.success({
			...current,
			threads: nextThreads,
			moderationUsers: nextUsers
		})
	)
}

export function unbanUserAccountInAtoms(
	registry: AtomRegistry.AtomRegistry,
	userId: string
): void {
	dispatchAhademyRpc("UnbanUserAccount", {
		actorUserId: "user-admin-1",
		targetUserId: userId
	})
	const current = AsyncResult.getOrElse(
		registry.get(communityStateAtom),
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	registry.set(
		communityStateAtom,
		AsyncResult.success({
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
	)
}

export const EXAM_ANSWER_PROPOSALS_STORAGE_KEY =
	"ahademy:exam-answer-proposals:v1"

const AnswerProposalListSchema = Schema.Array(ExamQuestionAnswerProposal)
const decodeAnswerProposalsJson = Schema.decodeUnknownSync(
	Schema.fromJsonString(AnswerProposalListSchema)
)
const encodeAnswerProposalsJson = Schema.encodeSync(
	Schema.fromJsonString(AnswerProposalListSchema)
)

export function loadAnswerProposalsFromStorage(): ReadonlyArray<ExamQuestionAnswerProposal> {
	if (
		typeof window === "undefined" ||
		typeof window.localStorage === "undefined"
	) {
		return []
	}
	try {
		const raw = window.localStorage.getItem(EXAM_ANSWER_PROPOSALS_STORAGE_KEY)
		if (raw === null || raw.trim() === "") {
			return []
		}
		return decodeAnswerProposalsJson(raw)
	} catch {
		return []
	}
}

function saveAnswerProposalsToStorage(
	proposals: ReadonlyArray<ExamQuestionAnswerProposal>
): void {
	if (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	) {
		try {
			window.localStorage.setItem(
				EXAM_ANSWER_PROPOSALS_STORAGE_KEY,
				encodeAnswerProposalsJson(proposals)
			)
		} catch {
			// Ignore quota errors
		}
	}
}

export const examAnswerProposalsAtom = Atom.make<
	AsyncResult.AsyncResult<ReadonlyArray<ExamQuestionAnswerProposal>>
>(AsyncResult.success(loadAnswerProposalsFromStorage())).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:exam-answer-proposals")
)

export function useExamAnswerProposalsResult(): AsyncResult.AsyncResult<
	ReadonlyArray<ExamQuestionAnswerProposal>
> {
	return useAtomValue(examAnswerProposalsAtom)
}

export function submitCommunityAnswerProposalInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly examId: ExamId
		readonly questionId: QuestionId
		readonly answerLabel: string
		readonly explanationMarkdown: string
		readonly authorDisplayName?: string | undefined
	}
): void {
	const normalizedLabel = input.answerLabel.trim()
	if (normalizedLabel.length === 0) {
		return
	}
	const current = AsyncResult.getOrElse(
		registry.get(examAnswerProposalsAtom),
		() => loadAnswerProposalsFromStorage()
	)
	const existing = current.find(
		(item) =>
			item.examId === input.examId &&
			item.questionId === input.questionId &&
			item.answerLabel.toLowerCase() === normalizedLabel.toLowerCase()
	)

	let next: ReadonlyArray<ExamQuestionAnswerProposal>
	if (existing !== undefined) {
		next = current.map((item) =>
			item.proposalId === existing.proposalId
				? {
						...item,
						voteCount: item.hasVoted ? item.voteCount : item.voteCount + 1,
						hasVoted: true,
						explanationMarkdown:
							input.explanationMarkdown.trim().length > 0
								? input.explanationMarkdown.trim()
								: item.explanationMarkdown
					}
				: item
		)
	} else {
		const newProposal: ExamQuestionAnswerProposal = {
			proposalId: `prop-${input.examId}-${input.questionId}-${String(Date.now())}-${String(current.length + 1)}`,
			examId: input.examId,
			questionId: input.questionId,
			authorDisplayName: input.authorDisplayName ?? "Học sinh THPT",
			answerLabel: normalizedLabel,
			explanationMarkdown: input.explanationMarkdown.trim(),
			voteCount: 1,
			hasVoted: true,
			createdAtEpochMs: Date.now()
		}
		next = [newProposal, ...current]
	}

	saveAnswerProposalsToStorage(next)
	registry.set(examAnswerProposalsAtom, AsyncResult.success(next))
	if (input.explanationMarkdown.trim().length > 0) {
		updateStudentLearningLoopAtom(registry, (loopState) =>
			recordCommunityXpActivity(loopState, {
				kind: "exam_proposal_submitted",
				proposalKey: `${input.examId}:${input.questionId}`,
				hasExplanation: true
			})
		)
	}
}

export function upvoteCommunityAnswerProposalInAtoms(
	registry: AtomRegistry.AtomRegistry,
	proposalId: string
): void {
	const current = AsyncResult.getOrElse(
		registry.get(examAnswerProposalsAtom),
		() => loadAnswerProposalsFromStorage()
	)
	let awardedPeerVote = false
	const next = current.map((item) => {
		if (item.proposalId !== proposalId) {
			return item
		}
		const nextVoted = !item.hasVoted
		if (nextVoted) {
			awardedPeerVote = true
		}
		const nextCount = nextVoted
			? item.voteCount + 1
			: Math.max(0, item.voteCount - 1)
		return {
			...item,
			hasVoted: nextVoted,
			voteCount: nextCount
		}
	})
	saveAnswerProposalsToStorage(next)
	registry.set(examAnswerProposalsAtom, AsyncResult.success(next))
	if (awardedPeerVote) {
		updateStudentLearningLoopAtom(registry, (loopState) =>
			recordCommunityXpActivity(loopState, {
				kind: "exam_proposal_peer_vote",
				count: 1
			})
		)
	}
}

export function formatSubmittedAnswerLabel(
	answer: ExamQuestionAnswer
): string {
	switch (answer._tag) {
		case "MultipleChoiceAnswer": {
			const letters = ["A", "B", "C", "D"] as const
			return letters[answer.selectedOptionIndex] ?? "A"
		}
		case "TrueFalseClusterAnswer": {
			const labels = ["a", "b", "c", "d"] as const
			return answer.choices
				.map(
					(val, idx) =>
						`${labels[idx] ?? "a"}:${val === true ? "Đúng" : val === false ? "Sai" : "?"}`
				)
				.join(", ")
		}
		case "ShortResponseAnswer":
			return answer.rawText.trim()
	}
}

export function recordSubmittedExamAsCommunityVotesInAtoms(
	registry: AtomRegistry.AtomRegistry,
	exam: MockExam,
	answers: ReadonlyArray<ExamQuestionAnswer>
): void {
	for (const ans of answers) {
		submitCommunityAnswerProposalInAtoms(registry, {
			examId: exam.examId,
			questionId: ans.questionId,
			answerLabel: formatSubmittedAnswerLabel(ans),
			explanationMarkdown: ""
		})
	}
}

function updateStudentLearningLoopAtom(
	registry: AtomRegistry.AtomRegistry,
	updater: (current: StudentLearningLoopState) => StudentLearningLoopState
): StudentLearningLoopState {
	const currentView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => loadStudentProgressFromStorage()
	)
	const nextState = updater(toLearningLoopState(currentView))
	saveStudentProgressToStorage(nextState)
	registry.set(studentProgressAtom, AsyncResult.success(nextState))
	return nextState
}

export function recordLearningAttemptInAtoms(
	registry: AtomRegistry.AtomRegistry,
	event: LearningAttemptEvent
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) =>
		recordConceptAttemptOutcome(current, event)
	)
}

export function recordSubmittedExamInProgressAtoms(
	registry: AtomRegistry.AtomRegistry,
	exam: MockExam,
	answers: ReadonlyArray<ExamQuestionAnswer>
): StudentLearningLoopState {
	const catalog = AsyncResult.getOrElse(
		registry.get(conceptCatalogAtom),
		() => loadConceptCatalogFromStorage()
	)
	return updateStudentLearningLoopAtom(registry, (current) =>
		recordMockExamAttemptOutcome(current, exam, answers, catalog)
	)
}

export function markMistakeRepairedInAtoms(
	registry: AtomRegistry.AtomRegistry,
	mistakeId: string
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) =>
		markMistakeRepaired(current, mistakeId)
	)
}

export function recordWhatIfTwistInAtoms(
	registry: AtomRegistry.AtomRegistry,
	exerciseId: string,
	isCorrect: boolean
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) =>
		recordWhatIfTwistOutcome(current, exerciseId, isCorrect)
	)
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

export function reviewTeacherVerificationInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly targetUserId: UserId
		readonly decision: TeacherVerificationDecision
		readonly reviewNote?: string | undefined
	}
): void {
	const reviewedAtEpochMs = Date.now()
	const actorUserId = UserId.makeUnsafe("user-admin-1")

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
	const nextRequests = existingRequests.map((item) =>
		item.userId === input.targetUserId
			? {
					...item,
					status: input.decision,
					reviewedByAdminId: actorUserId,
					reviewedAtEpochMs,
					...(input.reviewNote !== undefined
						? { reviewNote: input.reviewNote }
						: {})
				}
			: item
	)
	registry.set(
		communityStateAtom,
		AsyncResult.success({
			...currentCommunity,
			teacherVerificationRequests: nextRequests
		})
	)

	updateStudentLearningLoopAtom(registry, (current) => {
		const prevProfile =
			current.profile ?? createDefaultUserAcademicProfile(current.summary.userId)
		if (prevProfile.userId !== input.targetUserId) {
			return current
		}
		return {
			...current,
			profile: {
				...prevProfile,
				accountRole: "teacher",
				teacherVerificationStatus: input.decision,
				verifiedByAdminId: actorUserId,
				verifiedAtEpochMs: reviewedAtEpochMs,
				...(input.decision === "rejected" && input.reviewNote !== undefined
					? { rejectionReason: input.reviewNote }
					: {})
			}
		}
	})
}
