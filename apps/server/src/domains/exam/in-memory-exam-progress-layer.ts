import { Effect, Layer } from "effect"
import { makeProgressStoreService } from "../progress/in-memory-progress-store"
import { ProgressStore } from "../progress/progress-store"
import { createExamProgressMemoryState } from "./exam-attempt-state"
import { type ExamSeedState, ExamStore } from "./exam-store"
import { makeExamStoreService } from "./in-memory-exam-store"

export const makeInMemoryExamAndProgressLayer = (
	seed: ExamSeedState = {}
): Layer.Layer<ExamStore | ProgressStore> =>
	Layer.unwrap(
		Effect.sync(() => {
			const state = createExamProgressMemoryState(seed)
			return Layer.mergeAll(
				Layer.succeed(ExamStore, makeExamStoreService(state)),
				Layer.succeed(ProgressStore, makeProgressStoreService(state))
			)
		})
	)
