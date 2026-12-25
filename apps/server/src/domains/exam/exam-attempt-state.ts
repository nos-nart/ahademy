import type { AuthUserActor } from "@ahademy/auth"
import type { CurriculumIndexRepositoryService } from "@ahademy/database"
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
import type { R2ContentPackReader } from "../storage/r2-pack-reader"
import type { ExamSeedState } from "./exam-store"

export const conceptMasteryKey = (
	userId: UserId,
	conceptId: ConceptId
): string => `${userId}::${conceptId}`

export interface ExamProgressMemoryState {
	readonly examsById: Map<ExamId, MockExam>
	readonly sharedExamUpdatedAtById?: Map<ExamId, number> | undefined
	readonly sharedUsersMap?: Map<UserId, AuthUserActor> | undefined
	readonly indexRepo?: CurriculumIndexRepositoryService | undefined
	readonly r2Reader?: R2ContentPackReader | undefined
	readonly attemptsById: Map<ExamAttemptId, ExamAttemptRecord>
	readonly attemptExamsById: Map<ExamAttemptId, MockExam>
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
		sharedExamUpdatedAtById: seed.sharedExamUpdatedAtById,
		sharedUsersMap: seed.sharedUsersMap,
		indexRepo: seed.indexRepo,
		r2Reader: seed.r2Reader,
		attemptsById: new Map<ExamAttemptId, ExamAttemptRecord>(),
		attemptExamsById: new Map<ExamAttemptId, MockExam>(),
		masteryByKey: new Map<string, ConceptMasteryRecord>(),
		studioFlashcardsByKey: new Map<string, StudioCustomFlashcard>(),
		studioQuizAttemptsById: new Map<string, StudioQuizAttemptRecord>(),
		nextAttemptNumber: () => {
			attemptCounter += 1
			return attemptCounter
		}
	}
}
