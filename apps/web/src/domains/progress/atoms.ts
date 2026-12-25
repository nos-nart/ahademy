import {
	type ConceptId,
	type ConceptMasteryRecord,
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	decodeMindMapImportPayload,
	decodeWhiteboardScene,
	emptyWhiteboardScene,
	encodeMindMapExportPayload,
	encodeWhiteboardScene,
	type ExamQuestionAnswer,
	isGuestAcademicProfile,
	type LeaderboardEntry,
	type LearningAttemptEvent,
	type MindMapNode,
	type MockExam,
	markMistakeRepaired,
	recordConceptAttemptOutcome,
	recordFlashcardReviewOutcome,
	recordMockExamAttemptOutcome,
	recordWhatIfTwistOutcome,
	reopenRepairedMistake,
	type SpacedReviewCardState,
	StudentExamAttemptSummary,
	StudentLearningLoopState,
	type StudentMistakeItem,
	type StudentProgressSummary,
	StudioCustomFlashcard,
	StudioQuizAttemptRecord,
	type Subject,
	type UserAcademicProfile,
	UserId,
	type WhiteboardScene,
	type XpActivityCounterState
} from "@ahademy/domain"
import { useAtomValue } from "@effect/atom-react"
import { Schema } from "effect"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import { dispatchAhademyRpc } from "../../shared/rpc-client"
import {
	clearStoredStorageOwnerUserId,
	getStoredStorageOwnerUserId,
	registerUserSessionResetHook,
	setStoredStorageOwnerUserId,
	storageServiceImplementation
} from "../../shared/storage-service-live"
import {
	conceptCatalogAtom,
	loadConceptCatalogFromStorage
} from "../curriculum/atoms"

export const STUDENT_PROGRESS_STORAGE_KEY = "ahademy:student-progress:v1"
export const EXAM_ATTEMPT_SUMMARIES_STORAGE_KEY =
	"ahademy:exam-attempt-summaries:v1"

export interface StudentProgressViewData {
	readonly summary: StudentProgressSummary
	readonly mastery: ReadonlyArray<ConceptMasteryRecord>
	readonly leaderboard: ReadonlyArray<LeaderboardEntry>
	readonly mistakeQueue?: ReadonlyArray<StudentMistakeItem> | undefined
	readonly spacedReviews?: ReadonlyArray<SpacedReviewCardState> | undefined
	readonly examAttemptSummaries?: ReadonlyArray<StudentExamAttemptSummary> | undefined
	readonly profile?: UserAcademicProfile | undefined
	readonly xpCounters?: XpActivityCounterState | undefined
}

const ScopedExamAttemptSummariesSchema = Schema.Struct({
	userId: Schema.String,
	summaries: Schema.Array(StudentExamAttemptSummary)
})
const decodeScopedExamAttemptSummariesJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(ScopedExamAttemptSummariesSchema)
)
const encodeScopedExamAttemptSummariesJson = Schema.encodeSync(
	Schema.fromJsonString(ScopedExamAttemptSummariesSchema)
)

export function loadStoredExamAttemptSummariesForUser(
	userId: string
): ReadonlyArray<StudentExamAttemptSummary> {
	try {
		const raw = storageServiceImplementation.getItem(
			EXAM_ATTEMPT_SUMMARIES_STORAGE_KEY
		)
		if (raw === null || raw.trim() === "") {
			return []
		}
		const decoded = decodeScopedExamAttemptSummariesJson(raw)
		if (decoded._tag === "None" || decoded.value.userId !== userId) {
			return []
		}
		return decoded.value.summaries
	} catch {
		return []
	}
}

export function saveStoredExamAttemptSummariesForUser(
	userId: string,
	summaries: ReadonlyArray<StudentExamAttemptSummary>
): void {
	try {
		setStoredStorageOwnerUserId(userId)
		storageServiceImplementation.setItem(
			EXAM_ATTEMPT_SUMMARIES_STORAGE_KEY,
			encodeScopedExamAttemptSummariesJson({
				userId,
				summaries
			})
		)
	} catch {
		return
	}
}

export const EMPTY_PROGRESS_VIEW_DATA: StudentLearningLoopState =
	createEmptyLearningLoopState(UserId.makeUnsafe("guest"))

let bootScrubbedSignedInUserId: string | null = null

export function getBootScrubbedSignedInUserId(): string | null {
	return bootScrubbedSignedInUserId ?? getStoredStorageOwnerUserId()
}

export function clearBootScrubbedSignedInUserId(): void {
	bootScrubbedSignedInUserId = null
	clearStoredStorageOwnerUserId()
}

const decodeStudentLearningLoopJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(StudentLearningLoopState)
)
const encodeStudentLearningLoopJson = Schema.encodeSync(
	Schema.fromJsonString(StudentLearningLoopState)
)

export function loadStudentProgressFromStorage(): StudentLearningLoopState {
	try {
		const raw = storageServiceImplementation.getItem(STUDENT_PROGRESS_STORAGE_KEY)
		if (raw === null || raw.trim() === "") {
			return EMPTY_PROGRESS_VIEW_DATA
		}
		const decoded = decodeStudentLearningLoopJson(raw)
		if (decoded._tag === "None") {
			return EMPTY_PROGRESS_VIEW_DATA
		}
		const stored = decoded.value
		if (String(stored.summary.userId) !== "guest") {
			bootScrubbedSignedInUserId = String(stored.summary.userId)
			setStoredStorageOwnerUserId(bootScrubbedSignedInUserId)
			storageServiceImplementation.removeItem(STUDENT_PROGRESS_STORAGE_KEY)
			return EMPTY_PROGRESS_VIEW_DATA
		}
		if (stored.profile === undefined) {
			return {
				...stored,
				profile: createDefaultUserAcademicProfile(UserId.makeUnsafe("guest"))
			}
		}
		if (String(stored.profile.userId) !== "guest") {
			bootScrubbedSignedInUserId = String(stored.profile.userId)
			setStoredStorageOwnerUserId(bootScrubbedSignedInUserId)
			storageServiceImplementation.removeItem(STUDENT_PROGRESS_STORAGE_KEY)
			return EMPTY_PROGRESS_VIEW_DATA
		}
		const cleanGuestBase = createDefaultUserAcademicProfile(
			UserId.makeUnsafe("guest")
		)
		return {
			...stored,
			summary: {
				...stored.summary,
				userId: UserId.makeUnsafe("guest")
			},
			profile: {
				...cleanGuestBase,
				gradeOrTrack: stored.profile.gradeOrTrack,
				focusSubjects: [...stored.profile.focusSubjects],
				...(stored.profile.focusedTopicSlugs !== undefined
					? { focusedTopicSlugs: [...stored.profile.focusedTopicSlugs] }
					: {}),
				...(stored.profile.preferredDifficulty !== undefined
					? { preferredDifficulty: stored.profile.preferredDifficulty }
					: {}),
				...(stored.profile.preferProfileFilterOnHome !== undefined
					? {
							preferProfileFilterOnHome:
								stored.profile.preferProfileFilterOnHome
						}
					: {}),
				...(stored.profile.customExamCountdown !== undefined
					? { customExamCountdown: stored.profile.customExamCountdown }
					: {}),
				...(stored.profile.birthDate !== undefined
					? { birthDate: stored.profile.birthDate }
					: {}),
				...(stored.profile.avatarFrameId !== undefined
					? { avatarFrameId: stored.profile.avatarFrameId }
					: {}),
				...(stored.profile.avatarAccessoryId !== undefined
					? { avatarAccessoryId: stored.profile.avatarAccessoryId }
					: {}),
				...(stored.profile.pinnedBadgeId !== undefined
					? { pinnedBadgeId: stored.profile.pinnedBadgeId }
					: {})
			}
		}
	} catch {
		return EMPTY_PROGRESS_VIEW_DATA
	}
}

function saveStudentProgressToStorage(state: StudentLearningLoopState): void {
	try {
		const candidateOwner =
			String(state.summary.userId) !== "guest"
				? String(state.summary.userId)
				: state.profile !== undefined && String(state.profile.userId) !== "guest"
					? String(state.profile.userId)
					: null
		if (candidateOwner !== null) {
			setStoredStorageOwnerUserId(candidateOwner)
		}
		storageServiceImplementation.setItem(
			STUDENT_PROGRESS_STORAGE_KEY,
			encodeStudentLearningLoopJson(state)
		)
	} catch {
		return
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
		...(viewData.spacedReviews !== undefined
			? { spacedReviews: viewData.spacedReviews }
			: {}),
		...(viewData.examAttemptSummaries !== undefined
			? { examAttemptSummaries: viewData.examAttemptSummaries }
			: {}),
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

export function useStudentProgressResult(): AsyncResult.AsyncResult<StudentProgressViewData> {
	return useAtomValue(studentProgressAtom)
}

export function updateStudentLearningLoopAtom(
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
	const nextState = updateStudentLearningLoopAtom(registry, (current) =>
		recordMockExamAttemptOutcome(current, exam, answers, catalog)
	)
	saveStoredExamAttemptSummariesForUser(
		String(nextState.summary.userId),
		nextState.examAttemptSummaries ?? []
	)
	return nextState
}

export function markMistakeRepairedInAtoms(
	registry: AtomRegistry.AtomRegistry,
	mistakeId: string
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) =>
		markMistakeRepaired(current, mistakeId)
	)
}

export function reopenMistakeInAtoms(
	registry: AtomRegistry.AtomRegistry,
	mistakeId: string
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) =>
		reopenRepairedMistake(current, mistakeId)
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

export function recordFlashcardReviewInAtoms(
	registry: AtomRegistry.AtomRegistry,
	input: {
		readonly cardId: string
		readonly conceptId: ConceptId
		readonly conceptTitle: string
		readonly subject: Subject
		readonly knewIt: boolean
		readonly reviewedAtEpochMs?: number | undefined
	}
): StudentLearningLoopState {
	return updateStudentLearningLoopAtom(registry, (current) =>
		recordFlashcardReviewOutcome(current, input)
	)
}

export const STUDIO_CUSTOM_FLASHCARDS_STORAGE_KEY =
	"ahademy:studio-flashcards:v1"
export const STUDIO_QUIZ_ATTEMPTS_STORAGE_KEY =
	"ahademy:studio-quiz-attempts:v1"

const decodeStudioFlashcardsJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(Schema.Array(StudioCustomFlashcard))
)
const encodeStudioFlashcardsJson = Schema.encodeSync(
	Schema.fromJsonString(Schema.Array(StudioCustomFlashcard))
)

const decodeStudioQuizAttemptsJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(Schema.Array(StudioQuizAttemptRecord))
)
const encodeStudioQuizAttemptsJson = Schema.encodeSync(
	Schema.fromJsonString(Schema.Array(StudioQuizAttemptRecord))
)

export function loadStudioCustomFlashcardsFromStorage(): ReadonlyArray<StudioCustomFlashcard> {
	try {
		const raw = storageServiceImplementation.getItem(
			STUDIO_CUSTOM_FLASHCARDS_STORAGE_KEY
		)
		if (raw === null || raw.trim() === "") {
			return []
		}
		const decoded = decodeStudioFlashcardsJson(raw)
		return decoded._tag === "Some" ? decoded.value : []
	} catch {
		return []
	}
}

function saveStudioCustomFlashcardsToStorage(
	cards: ReadonlyArray<StudioCustomFlashcard>
): void {
	try {
		storageServiceImplementation.setItem(
			STUDIO_CUSTOM_FLASHCARDS_STORAGE_KEY,
			encodeStudioFlashcardsJson(cards)
		)
	} catch {
		return
	}
}

export const studioCustomFlashcardsAtom = Atom.make<
	ReadonlyArray<StudioCustomFlashcard>
>(loadStudioCustomFlashcardsFromStorage()).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:studio-custom-flashcards")
)

export function useStudioCustomFlashcards(): ReadonlyArray<StudioCustomFlashcard> {
	return useAtomValue(studioCustomFlashcardsAtom)
}

function isSignedInProgressUserId(
	registry: AtomRegistry.AtomRegistry,
	userId: UserId
): boolean {
	const rawId = String(userId).trim()
	if (rawId.length === 0 || rawId === "guest") {
		return false
	}
	const currentView = AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	if (
		currentView.profile === undefined ||
		isGuestAcademicProfile(currentView.profile)
	) {
		return false
	}
	return String(currentView.profile.userId) === rawId
}

export function upsertStudioCustomFlashcardInAtoms(
	registry: AtomRegistry.AtomRegistry,
	card: StudioCustomFlashcard
): ReadonlyArray<StudioCustomFlashcard> {
	const current = registry.get(studioCustomFlashcardsAtom)
	const next = [card, ...current.filter((item) => item.cardId !== card.cardId)]
	saveStudioCustomFlashcardsToStorage(next)
	registry.set(studioCustomFlashcardsAtom, next)
	if (isSignedInProgressUserId(registry, card.userId)) {
		dispatchAhademyRpc("UpsertStudioCustomFlashcard", {
			cardId: card.cardId,
			userId: card.userId,
			conceptId: card.conceptId,
			category: card.category,
			frontMarkdown: card.frontMarkdown,
			backMarkdown: card.backMarkdown,
			...(card.hintText !== undefined ? { hintText: card.hintText } : {}),
			createdAtEpochMs: card.createdAtEpochMs
		})
	}
	return next
}

export function deleteStudioCustomFlashcardInAtoms(
	registry: AtomRegistry.AtomRegistry,
	userId: UserId,
	cardId: string
): ReadonlyArray<StudioCustomFlashcard> {
	const current = registry.get(studioCustomFlashcardsAtom)
	const next = current.filter((item) => item.cardId !== cardId)
	saveStudioCustomFlashcardsToStorage(next)
	registry.set(studioCustomFlashcardsAtom, next)
	if (isSignedInProgressUserId(registry, userId)) {
		dispatchAhademyRpc("DeleteStudioCustomFlashcard", {
			userId,
			cardId
		})
	}
	return next
}

export function loadStudioQuizAttemptsFromStorage(): ReadonlyArray<StudioQuizAttemptRecord> {
	try {
		const raw = storageServiceImplementation.getItem(STUDIO_QUIZ_ATTEMPTS_STORAGE_KEY)
		if (raw === null || raw.trim() === "") {
			return []
		}
		const decoded = decodeStudioQuizAttemptsJson(raw)
		return decoded._tag === "Some" ? decoded.value : []
	} catch {
		return []
	}
}

function saveStudioQuizAttemptsToStorage(
	records: ReadonlyArray<StudioQuizAttemptRecord>
): void {
	try {
		storageServiceImplementation.setItem(
			STUDIO_QUIZ_ATTEMPTS_STORAGE_KEY,
			encodeStudioQuizAttemptsJson(records)
		)
	} catch {
		return
	}
}

export const studioQuizAttemptsAtom = Atom.make<
	ReadonlyArray<StudioQuizAttemptRecord>
>(loadStudioQuizAttemptsFromStorage()).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:studio-quiz-attempts")
)

export function useStudioQuizAttempts(): ReadonlyArray<StudioQuizAttemptRecord> {
	return useAtomValue(studioQuizAttemptsAtom)
}

export function recordStudioQuizAttemptInAtoms(
	registry: AtomRegistry.AtomRegistry,
	record: StudioQuizAttemptRecord
): ReadonlyArray<StudioQuizAttemptRecord> {
	const current = registry.get(studioQuizAttemptsAtom)
	const next = [
		record,
		...current.filter((item) => item.attemptId !== record.attemptId)
	].slice(0, 50)
	saveStudioQuizAttemptsToStorage(next)
	registry.set(studioQuizAttemptsAtom, next)
	if (isSignedInProgressUserId(registry, record.userId)) {
		dispatchAhademyRpc("RecordStudioQuizAttempt", {
			attemptId: record.attemptId,
			userId: record.userId,
			conceptId: record.conceptId,
			score: record.score,
			totalQuestions: record.totalQuestions,
			completedAtEpochMs: record.completedAtEpochMs
		})
	}
	return next
}

export function getMindMapStorageKey(conceptId: string): string {
	return `ahademy:mindmap:concept:${conceptId}`
}

export function loadStoredMindMapForConcept(
	conceptId: string
): MindMapNode | null {
	try {
		const raw = storageServiceImplementation.getItem(getMindMapStorageKey(conceptId))
		const decoded = decodeMindMapImportPayload(raw)
		return decoded.ok ? decoded.root : null
	} catch {
		return null
	}
}

export function saveStoredMindMapForConcept(
	conceptId: ConceptId,
	root: MindMapNode,
	title?: string | undefined
): void {
	try {
		storageServiceImplementation.setItem(
			getMindMapStorageKey(conceptId),
			encodeMindMapExportPayload({
				root,
				conceptId,
				...(title !== undefined ? { title } : {})
			})
		)
	} catch {
		return
	}
}

export function clearStoredMindMapForConcept(conceptId: string): void {
	try {
		storageServiceImplementation.removeItem(getMindMapStorageKey(conceptId))
	} catch {
		return
	}
}

export function getWhiteboardStorageKey(conceptId: string): string {
	return `ahademy:whiteboard:concept:${conceptId}`
}

export function loadStoredWhiteboardForConcept(
	conceptId: ConceptId
): WhiteboardScene {
	try {
		return decodeWhiteboardScene(
			storageServiceImplementation.getItem(getWhiteboardStorageKey(conceptId))
		)
	} catch {
		return emptyWhiteboardScene()
	}
}

export function saveStoredWhiteboardForConcept(
	conceptId: ConceptId,
	scene: WhiteboardScene
): void {
	try {
		storageServiceImplementation.setItem(
			getWhiteboardStorageKey(conceptId),
			encodeWhiteboardScene(scene)
		)
	} catch {
		return
	}
}

registerUserSessionResetHook((registry) => {
	storageServiceImplementation.removeItem(STUDENT_PROGRESS_STORAGE_KEY)
	storageServiceImplementation.removeItem(EXAM_ATTEMPT_SUMMARIES_STORAGE_KEY)
	storageServiceImplementation.removeItem(STUDIO_CUSTOM_FLASHCARDS_STORAGE_KEY)
	storageServiceImplementation.removeItem(STUDIO_QUIZ_ATTEMPTS_STORAGE_KEY)
	registry.set(
		studentProgressAtom,
		AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
	)
	registry.set(studioCustomFlashcardsAtom, [])
	registry.set(studioQuizAttemptsAtom, [])
})
