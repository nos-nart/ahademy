import {
	type ExamId,
	type ExamQuestionAnswer,
	ExamQuestionAnswerProposal,
	MockExam,
	type QuestionId,
	recordCommunityXpActivity
} from "@ahademy/domain"
import { useAtomValue } from "@effect/atom-react"
import { Schema } from "effect"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import { dispatchAhademyRpc } from "../../shared/rpc-client"
import { updateStudentLearningLoopAtom } from "../progress/atoms"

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
			return []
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
		} catch (error) {
			void error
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
			return updated
		}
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
			return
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
