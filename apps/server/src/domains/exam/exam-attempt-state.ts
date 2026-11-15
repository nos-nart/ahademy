import type {
	ConceptMasteryRecord,
	ExamAttemptId,
	ExamAttemptRecord,
	ExamId,
	MockExam,
	StudioCustomFlashcard,
	StudioQuizAttemptRecord
} from "@ahademy/domain"
import type { ExamSeedState } from "./exam-store"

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
	return {
		examsById: new Map<ExamId, MockExam>(
			(seed.exams ?? []).map((exam) => [exam.examId, exam])
		),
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
