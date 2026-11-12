import {
	type ConceptId,
	type ConceptMasteryRecord,
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	type ExamQuestionAnswer,
	isGuestAcademicProfile,
	type LeaderboardEntry,
	type LearningAttemptEvent,
	type MockExam,
	markMistakeRepaired,
	recordConceptAttemptOutcome,
	recordFlashcardReviewOutcome,
	recordMockExamAttemptOutcome,
	recordWhatIfTwistOutcome,
	type SpacedReviewCardState,
	StudentLearningLoopState,
	type StudentMistakeItem,
	type StudentProgressSummary,
	type Subject,
	type UserAcademicProfile,
	UserId,
	type XpActivityCounterState
} from "@ahademy/domain"
import { useAtomValue } from "@effect/atom-react"
import { Schema } from "effect"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import {
	conceptCatalogAtom,
	loadConceptCatalogFromStorage
} from "../curriculum/atoms"

export const STUDENT_PROGRESS_STORAGE_KEY = "ahademy:student-progress:v1"

export interface StudentProgressViewData {
	readonly summary: StudentProgressSummary
	readonly mastery: ReadonlyArray<ConceptMasteryRecord>
	readonly leaderboard: ReadonlyArray<LeaderboardEntry>
	readonly mistakeQueue?: ReadonlyArray<StudentMistakeItem> | undefined
	readonly spacedReviews?: ReadonlyArray<SpacedReviewCardState> | undefined
	readonly profile?: UserAcademicProfile | undefined
	readonly xpCounters?: XpActivityCounterState | undefined
}

export const EMPTY_PROGRESS_VIEW_DATA: StudentLearningLoopState =
	createEmptyLearningLoopState(UserId.makeUnsafe("guest"))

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
		if (decoded._tag === "None") {
			return EMPTY_PROGRESS_VIEW_DATA
		}
		const stored = decoded.value
		if (stored.profile === undefined) {
			return {
				...stored,
				profile: createDefaultUserAcademicProfile(UserId.makeUnsafe("guest"))
			}
		}
		if (
			String(stored.profile.userId) === "guest" &&
			isGuestAcademicProfile(stored.profile)
		) {
			const cleanGuestBase = createDefaultUserAcademicProfile(
				UserId.makeUnsafe("guest")
			)
			return {
				...stored,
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
						: {})
				}
			}
		}
		return stored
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
			return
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
		...(viewData.spacedReviews !== undefined
			? { spacedReviews: viewData.spacedReviews }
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
