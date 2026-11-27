import type {
	ConceptId,
	ConceptMasteryRecord,
	ExamAttemptId,
	ExamAttemptRecord,
	ExamId,
	MockExam,
	StudioCustomFlashcard,
	StudioQuizAttemptRecord,
	UserId
} from "@ahademy/domain"
import type { ExamSeedState } from "./exam-store"

export const conceptMasteryKey = (
	userId: UserId,
	conceptId: ConceptId
): string => `${userId}::${conceptId}`

export interface ExamProgressMemoryState {
	readonly examsById: Map<ExamId, MockExam>
	readonly attemptsById: Map<ExamAttemptId, ExamAttemptRecord>
	readonly masteryByKey: Map<string, ConceptMasteryRecord>
	readonly studioFlashcardsByKey: Map<string, StudioCustomFlashcard>
	readonly studioQuizAttemptsById: Map<string, StudioQuizAttemptRecord>
	readonly nextAttemptNumber: () => number
}

export const createExamProgressMemoryState = (
	seed: ExamSeedState = {}
): ExamProgressMemoryState => {
	let attemptCounter = 0
	const examsById =
		seed.sharedExamsMap ??
		new Map<ExamId, MockExam>(
			(seed.exams ?? []).map((exam) => [exam.examId, exam])
		)
	for (const exam of seed.exams ?? []) {
		examsById.set(exam.examId, exam)
	}
	return {
		examsById,
		attemptsById: new Map<ExamAttemptId, ExamAttemptRecord>(),
		masteryByKey: new Map<string, ConceptMasteryRecord>(),
		studioFlashcardsByKey: new Map<string, StudioCustomFlashcard>(),
		studioQuizAttemptsById: new Map<string, StudioQuizAttemptRecord>(),
		nextAttemptNumber: () => {
			attemptCounter += 1
			return attemptCounter
		}
	}
}
