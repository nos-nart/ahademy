import {
	CurriculumIndexRepository,
	type DatabaseClient,
	DrizzleCurriculumIndexRepositoryLive
} from "@ahademy/database"
import { Effect, Layer } from "effect"
import { makeProgressStoreService } from "../progress/in-memory-progress-store"
import { ProgressStore } from "../progress/progress-store"
import {
	makeR2PackStorageLayer,
	type R2BucketLike,
	R2PackStorage
} from "../storage/r2-pack-reader"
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

export const makeDrizzleAndR2ExamAndProgressLayer = (
	r2Bucket: R2BucketLike,
	seed: ExamSeedState = {}
): Layer.Layer<ExamStore | ProgressStore, never, DatabaseClient> =>
	Layer.unwrap(
		Effect.gen(function*() {
			const indexRepo = yield* CurriculumIndexRepository
			const r2Reader = yield* R2PackStorage
			return makeInMemoryExamAndProgressLayer({
				...seed,
				indexRepo,
				r2Reader
			})
		})
	).pipe(
		Layer.provide(
			Layer.merge(
				DrizzleCurriculumIndexRepositoryLive,
				makeR2PackStorageLayer(r2Bucket)
			)
		)
	)
