import { SEED_THPT_MOCK_EXAMS } from "@ahademy/content-cli/exams"
import {
	type ExamId,
	ExamQuestionAnswer,
	ExamQuestionAnswerProposal,
	MockExam,
	type QuestionId,
	r2KeyForExamPack,
	recordCommunityXpActivity
} from "@ahademy/domain"
import { useAtomValue } from "@effect/atom-react"
import { Schema } from "effect"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import { type AhademyRpcCallOptions, callAhademyRpc } from "../../shared/rpc-client"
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

const AWARDED_PROPOSAL_VOTE_XP_IDS_STORAGE_KEY =
	"ahademy:awarded-proposal-vote-xp-ids:v1"

const AwardedProposalVoteXpIdsSchema = Schema.fromJsonString(
	Schema.Array(Schema.String)
)
const decodeAwardedProposalVoteXpIds = Schema.decodeUnknownOption(
	AwardedProposalVoteXpIdsSchema
)
const encodeAwardedProposalVoteXpIds = Schema.encodeSync(
	AwardedProposalVoteXpIdsSchema
)

function loadAwardedProposalVoteXpIds(): Set<string> {
	const raw = storageServiceImplementation.getItem(
		AWARDED_PROPOSAL_VOTE_XP_IDS_STORAGE_KEY
	)
	if (raw === null || raw.trim().length === 0) {
		return new Set()
	}
	const decoded = decodeAwardedProposalVoteXpIds(raw)
	return decoded._tag === "Some" ? new Set(decoded.value) : new Set()
}

function saveAwardedProposalVoteXpIds(ids: ReadonlySet<string>): void {
	storageServiceImplementation.setItem(
		AWARDED_PROPOSAL_VOTE_XP_IDS_STORAGE_KEY,
		encodeAwardedProposalVoteXpIds(Array.from(ids))
	)
}

const awardedProposalVoteXpIds = loadAwardedProposalVoteXpIds()
registerUserSessionResetHook(() => {
	awardedProposalVoteXpIds.clear()
	storageServiceImplementation.removeItem(
		AWARDED_PROPOSAL_VOTE_XP_IDS_STORAGE_KEY
	)
})

export const PUBLISHED_EXAM_STORAGE_KEY = "ahademy:published-exam:v1"
export const PUBLISHED_EXAM_CATALOG_STORAGE_KEY =
	"ahademy:published-exam-catalog:v1"
export const EXAM_ANSWER_PROPOSALS_STORAGE_KEY =
	"ahademy:exam-answer-proposals:v1"

export interface StoredExamCatalogEntry {
	readonly exam: MockExam
	readonly r2Key: string
	readonly publishedAtIso: string
	readonly compressedImageBytes: number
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

export function loadPublishedExamFromStorage(): MockExam | null {
	const raw = storageServiceImplementation.getItem(PUBLISHED_EXAM_STORAGE_KEY)
	if (raw === null || raw.length === 0) {
		return null
	}
	const decoded = decodeMockExamJson(raw)
	return decoded._tag === "Some" ? decoded.value : null
}

export function loadPublishedExamCatalogFromStorage(
	seedExam?: MockExam
): ReadonlyArray<StoredExamCatalogEntry> {
	const entries: Array<StoredExamCatalogEntry> = []
	const raw = storageServiceImplementation.getItem(
		PUBLISHED_EXAM_CATALOG_STORAGE_KEY
	)
	if (raw !== null && raw.length > 0) {
		const decoded = decodeCatalogJson(raw)
		if (decoded._tag === "Some") {
			entries.push(...decoded.value)
		}
	}

	const activeStored = loadPublishedExamFromStorage()
	if (
		activeStored !== null &&
		!entries.some((item) => item.exam.examId === activeStored.examId)
	) {
		entries.unshift({
			exam: activeStored,
			r2Key: r2KeyForExamPack(activeStored.examId, activeStored.version),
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
			r2Key: r2KeyForExamPack(seedExam.examId, seedExam.version),
			publishedAtIso: "2026-10-26T00:00:00.000Z",
			compressedImageBytes: 0
		})
	}

	return entries
}

export function normalizePublishedExamTitle(title: string): string {
	const trimmed = title.trim()
	return trimmed.length > 0 ? trimmed : "THPT Mock Exam"
}

export function savePublishedExamToStorage(
	exam: MockExam,
	compressedImageBytes = 0,
	options?: {
		readonly syncRemote?: boolean | undefined
		readonly actorUserId?: string | undefined
	}
): StoredExamCatalogEntry {
	const safeExam: MockExam = {
		...exam,
		title: normalizePublishedExamTitle(exam.title)
	}
	const r2Key = r2KeyForExamPack(safeExam.examId, safeExam.version)
	const entry: StoredExamCatalogEntry = {
		exam: safeExam,
		r2Key,
		publishedAtIso: new Date().toISOString(),
		compressedImageBytes
	}

	storageServiceImplementation.setItem(
		PUBLISHED_EXAM_STORAGE_KEY,
		encodeMockExamJson(safeExam)
	)
	const currentCatalog = loadPublishedExamCatalogFromStorage()
	const filtered = currentCatalog.filter(
		(item) => item.exam.examId !== safeExam.examId
	)
	const updated = [entry, ...filtered]
	storageServiceImplementation.setItem(
		PUBLISHED_EXAM_CATALOG_STORAGE_KEY,
		encodeCatalogJson(updated)
	)

	if (options?.syncRemote === true) {
		const fallbackProfile = loadStudentProgressFromStorage().profile
		const rawActorId = options.actorUserId ?? fallbackProfile?.userId
		const actorUserId =
			rawActorId !== undefined &&
			String(rawActorId).trim().length > 0 &&
			String(rawActorId) !== "guest"
				? String(rawActorId)
				: undefined
		if (actorUserId !== undefined) {
			void callAhademyRpc("UpsertMockExam", {
				actorUserId,
				exam: safeExam
			}).catch(() => null)
		}
	}

	return entry
}

export function deletePublishedExamFromCatalog(
	examId: string
): ReadonlyArray<StoredExamCatalogEntry> {
	const current = loadPublishedExamCatalogFromStorage()
	const updated = current.filter((item) => item.exam.examId !== examId)
	storageServiceImplementation.setItem(
		PUBLISHED_EXAM_CATALOG_STORAGE_KEY,
		encodeCatalogJson(updated)
	)
	const active = loadPublishedExamFromStorage()
	if (active?.examId === examId) {
		storageServiceImplementation.removeItem(PUBLISHED_EXAM_STORAGE_KEY)
	}
	return updated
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

export const selectedSimulatorExamIdAtom = Atom.make<string | null>(null).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:selected-simulator-exam-id")
)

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

const decodeMockExamArray = Schema.decodeUnknownOption(Schema.Array(MockExam))

export function mergePublishedExamsWithSeeds(
	catalogEntries: ReadonlyArray<StoredExamCatalogEntry>,
	seedExams: ReadonlyArray<MockExam> = SEED_THPT_MOCK_EXAMS
): ReadonlyArray<MockExam> {
	const byId = new Map<string, MockExam>()
	for (const entry of catalogEntries) {
		const existing = byId.get(entry.exam.examId)
		if (existing === undefined || entry.exam.version > existing.version) {
			byId.set(entry.exam.examId, entry.exam)
		}
	}
	for (const seed of seedExams) {
		const existing = byId.get(seed.examId)
		if (existing === undefined || seed.version > existing.version) {
			byId.set(seed.examId, seed)
		}
	}
	return Array.from(byId.values())
}

const examCatalogHydrationSeqByRegistry = new WeakMap<
	AtomRegistry.AtomRegistry,
	number
>()

const bumpExamCatalogHydrationSeq = (
	registry: AtomRegistry.AtomRegistry
): number => {
	const nextSeq = (examCatalogHydrationSeqByRegistry.get(registry) ?? 0) + 1
	examCatalogHydrationSeqByRegistry.set(registry, nextSeq)
	return nextSeq
}

function readExamCatalogSafe(
	registry: AtomRegistry.AtomRegistry
): ReadonlyArray<StoredExamCatalogEntry> {
	try {
		return AsyncResult.getOrElse(registry.get(examCatalogAtom), () =>
			loadPublishedExamCatalogFromStorage()
		)
	} catch {
		return loadPublishedExamCatalogFromStorage()
	}
}

export async function hydrateExamCatalogFromRpc(
	registry: AtomRegistry.AtomRegistry,
	options?: AhademyRpcCallOptions | undefined
): Promise<ReadonlyArray<StoredExamCatalogEntry>> {
	const requestSeq = bumpExamCatalogHydrationSeq(registry)
	const remoteRaw = await callAhademyRpc<ReadonlyArray<unknown>>(
		"ListMockExamPacks",
		{},
		options
	)
	const existingCatalog = readExamCatalogSafe(registry)
	if (examCatalogHydrationSeqByRegistry.get(registry) !== requestSeq) {
		return existingCatalog
	}
	if (remoteRaw === null) {
		return existingCatalog
	}
	const decoded = decodeMockExamArray(remoteRaw)
	if (decoded._tag === "None" || decoded.value.length === 0) {
		return existingCatalog
	}

	const existingById = new Map<string, StoredExamCatalogEntry>(
		existingCatalog.map((item) => [item.exam.examId, item])
	)
	const mergedById = new Map<string, StoredExamCatalogEntry>()
	const nowIso = new Date().toISOString()

	for (const remoteExam of decoded.value) {
		const normalizedExam: MockExam = {
			...remoteExam,
			title: normalizePublishedExamTitle(remoteExam.title)
		}
		const prev = existingById.get(normalizedExam.examId)
		if (prev !== undefined && prev.exam.version > normalizedExam.version) {
			mergedById.set(normalizedExam.examId, prev)
			continue
		}
		mergedById.set(normalizedExam.examId, {
			exam: normalizedExam,
			r2Key: r2KeyForExamPack(normalizedExam.examId, normalizedExam.version),
			publishedAtIso: prev?.publishedAtIso ?? nowIso,
			compressedImageBytes: prev?.compressedImageBytes ?? 0
		})
	}
	for (const localEntry of existingCatalog) {
		if (!mergedById.has(localEntry.exam.examId)) {
			mergedById.set(localEntry.exam.examId, localEntry)
		}
	}

	const mergedCatalog = Array.from(mergedById.values())
	storageServiceImplementation.setItem(
		PUBLISHED_EXAM_CATALOG_STORAGE_KEY,
		encodeCatalogJson(mergedCatalog)
	)
	try {
		registry.set(examCatalogAtom, AsyncResult.success(mergedCatalog))
	} catch {
		return mergedCatalog
	}
	return mergedCatalog
}

export function selectActiveExamInAtoms(
	registry: AtomRegistry.AtomRegistry,
	exam: MockExam
): void {
	const currentCatalog = AsyncResult.getOrElse(
		registry.get(examCatalogAtom),
		() => loadPublishedExamCatalogFromStorage()
	)
	const existingEntry =
		currentCatalog.find((item) => item.exam.examId === exam.examId) ??
		loadPublishedExamCatalogFromStorage().find(
			(item) => item.exam.examId === exam.examId
		)
	const entry = savePublishedExamToStorage(
		exam,
		existingEntry?.compressedImageBytes ?? 0
	)
	const nextCatalog = [
		entry,
		...currentCatalog.filter((item) => item.exam.examId !== entry.exam.examId)
	]
	registry.set(publishedExamAtom, AsyncResult.success(entry.exam))
	registry.set(examCatalogAtom, AsyncResult.success(nextCatalog))
}

export function publishExamToAtoms(
	registry: AtomRegistry.AtomRegistry,
	exam: MockExam,
	compressedImageBytes = 0
): void {
	const progressView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const actorUserId = progressView.profile?.userId
	const entry = savePublishedExamToStorage(exam, compressedImageBytes, {
		syncRemote: true,
		...(actorUserId !== undefined ? { actorUserId: String(actorUserId) } : {})
	})
	const currentCatalog = AsyncResult.getOrElse(
		registry.get(examCatalogAtom),
		() => loadPublishedExamCatalogFromStorage()
	)
	const nextCatalog = [
		entry,
		...currentCatalog.filter((item) => item.exam.examId !== entry.exam.examId)
	]
	registry.set(publishedExamAtom, AsyncResult.success(entry.exam))
	registry.set(draftAdminExamAtom, AsyncResult.success(entry.exam))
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
	const currentDraft = AsyncResult.getOrElse(
		registry.get(draftAdminExamAtom),
		() => null
	)
	if (currentDraft?.examId === examId) {
		registry.set(draftAdminExamAtom, AsyncResult.success(null))
	}
	if (registry.get(selectedSimulatorExamIdAtom) === examId) {
		registry.set(selectedSimulatorExamIdAtom, null)
	}
}

registerUserSessionResetHook((registry) => {
	storageServiceImplementation.removeItem(PUBLISHED_EXAM_STORAGE_KEY)
	storageServiceImplementation.removeItem(PUBLISHED_EXAM_CATALOG_STORAGE_KEY)
	storageServiceImplementation.removeItem(EXAM_ANSWER_PROPOSALS_STORAGE_KEY)
	registry.set(publishedExamAtom, AsyncResult.success(null))
	registry.set(draftAdminExamAtom, AsyncResult.success(null))
	registry.set(examCatalogAtom, AsyncResult.success([]))
	registry.set(selectedSimulatorExamIdAtom, null)
	registry.set(examAnswerProposalsAtom, AsyncResult.success([]))
})

const AnswerProposalListSchema = Schema.Array(ExamQuestionAnswerProposal)
const decodeAnswerProposalsJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(AnswerProposalListSchema)
)
const encodeAnswerProposalsJson = Schema.encodeSync(
	Schema.fromJsonString(AnswerProposalListSchema)
)

export function loadAnswerProposalsFromStorage(): ReadonlyArray<ExamQuestionAnswerProposal> {
	const raw = storageServiceImplementation.getItem(EXAM_ANSWER_PROPOSALS_STORAGE_KEY)
	if (raw === null || raw.trim() === "") {
		return []
	}
	const decoded = decodeAnswerProposalsJson(raw)
	return decoded._tag === "Some" ? decoded.value : []
}

function saveAnswerProposalsToStorage(
	proposals: ReadonlyArray<ExamQuestionAnswerProposal>
): void {
	storageServiceImplementation.setItem(
		EXAM_ANSWER_PROPOSALS_STORAGE_KEY,
		encodeAnswerProposalsJson(proposals)
	)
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
		if (!awardedProposalVoteXpIds.has(existing.proposalId)) {
			awardedProposalVoteXpIds.add(existing.proposalId)
			saveAwardedProposalVoteXpIds(awardedProposalVoteXpIds)
		}
		next = current.map((item) =>
			item.proposalId === existing.proposalId
				? {
						...item,
						voteCount: item.hasVoted ? item.voteCount : item.voteCount + 1,
						hasVoted: true,
						explanationMarkdown:
							item.explanationMarkdown.trim().length > 0
								? item.explanationMarkdown
								: input.explanationMarkdown.trim()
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
		if (!awardedProposalVoteXpIds.has(newProposal.proposalId)) {
			awardedProposalVoteXpIds.add(newProposal.proposalId)
			saveAwardedProposalVoteXpIds(awardedProposalVoteXpIds)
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
		if (nextVoted && !awardedProposalVoteXpIds.has(proposalId)) {
			awardedProposalVoteXpIds.add(proposalId)
			saveAwardedProposalVoteXpIds(awardedProposalVoteXpIds)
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
	return ExamQuestionAnswer.match(answer, {
		MultipleChoiceAnswer: (mcq) => {
			const letters = ["A", "B", "C", "D"] as const
			return letters[mcq.selectedOptionIndex] ?? "A"
		},
		TrueFalseClusterAnswer: (tf) => {
			const labels = ["a", "b", "c", "d"] as const
			return tf.choices
				.map(
					(val, idx) =>
						`${labels[idx] ?? "a"}:${val === true ? "Đúng" : val === false ? "Sai" : "?"}`
				)
				.join(", ")
		},
		ShortResponseAnswer: (shortAns) => shortAns.rawText.trim()
	})
}

export function recordSubmittedExamAsCommunityVotesInAtoms(
	registry: AtomRegistry.AtomRegistry,
	exam: MockExam,
	answers: ReadonlyArray<ExamQuestionAnswer>
): void {
	if (exam.hasOfficialAnswerKey !== false) {
		return
	}
	for (const ans of answers) {
		submitCommunityAnswerProposalInAtoms(registry, {
			examId: exam.examId,
			questionId: ans.questionId,
			answerLabel: formatSubmittedAnswerLabel(ans),
			explanationMarkdown: ""
		})
	}
}
