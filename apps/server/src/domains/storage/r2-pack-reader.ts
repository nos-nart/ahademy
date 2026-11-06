import { r2KeyForConceptPack, r2KeyForExamPack } from "@ahademy/database"
import {
	type ConceptId,
	ConceptNotFoundError,
	ConceptPack,
	type ExamId,
	ExamNotFoundError,
	MockExam as ExamUpsertInput
} from "@ahademy/domain"
import { Context, Effect, Layer, Schema } from "effect"

export type { ExamUpsertInput }

export interface R2ObjectBodyLike {
	readonly text: () => Promise<string>
}

export interface R2BucketLike {
	readonly get: (key: string) => Promise<R2ObjectBodyLike | null>
	readonly put?: ((key: string, value: string) => Promise<void>) | undefined
	readonly delete?: ((key: string) => Promise<void>) | undefined
}

export interface R2ContentPackReader {
	readonly readConceptPack: (
		conceptId: ConceptId,
		version: number
	) => Effect.Effect<ConceptPack, ConceptNotFoundError>
	readonly writeConceptPack: (pack: ConceptPack) => Effect.Effect<string>
	readonly deleteConceptPack: (
		conceptId: ConceptId,
		version: number
	) => Effect.Effect<void>
	readonly readExamPack: (
		examId: ExamId,
		version: number
	) => Effect.Effect<ExamUpsertInput, ExamNotFoundError>
	readonly writeExamPack: (exam: ExamUpsertInput) => Effect.Effect<string>
}

export class R2PackStorage extends Context.Service<
	R2PackStorage,
	R2ContentPackReader
>()("@ahademy/server/R2PackStorage") {}

const decodeConceptPackJson = Schema.decodeUnknownEffect(
	Schema.fromJsonString(ConceptPack)
)
const encodeConceptPackJson = Schema.encodeSync(
	Schema.fromJsonString(ConceptPack)
)
const decodeExamPackJson = Schema.decodeUnknownEffect(
	Schema.fromJsonString(ExamUpsertInput)
)
const encodeExamPackJson = Schema.encodeSync(
	Schema.fromJsonString(ExamUpsertInput)
)

export const makeInMemoryR2Bucket = (
	initialObjects: Readonly<Record<string, string>> = {}
): R2BucketLike => {
	const objects = new Map<string, string>(Object.entries(initialObjects))
	return {
		get: async (key) => {
			const found = objects.get(key)
			if (found === undefined) {
				return null
			}
			return {
				text: async () => found
			}
		},
		put: async (key, value) => {
			objects.set(key, value)
		},
		delete: async (key) => {
			objects.delete(key)
		}
	}
}

export const makeR2ContentPackReader = (
	bucket: R2BucketLike
): R2ContentPackReader =>
	R2PackStorage.of({
		readConceptPack: Effect.fn("R2PackStorage.readConceptPack")(function*(
			conceptId,
			version
		) {
			const key = r2KeyForConceptPack(conceptId, version)
			const obj = yield* Effect.tryPromise({
				try: () => bucket.get(key),
				catch: () => new ConceptNotFoundError({ conceptId })
			})
			if (obj === null) {
				return yield* new ConceptNotFoundError({ conceptId })
			}
			const rawJson = yield* Effect.tryPromise({
				try: () => obj.text(),
				catch: () => new ConceptNotFoundError({ conceptId })
			})
			return yield* decodeConceptPackJson(rawJson).pipe(
				Effect.mapError(() => new ConceptNotFoundError({ conceptId }))
			)
		}),
		writeConceptPack: Effect.fn("R2PackStorage.writeConceptPack")(function*(
			pack
		) {
			const key = r2KeyForConceptPack(pack.conceptId, pack.version)
			const json = encodeConceptPackJson(pack)
			if (bucket.put !== undefined) {
				const putFn = bucket.put
				yield* Effect.promise(() => putFn(key, json))
			}
			return key
		}),
		deleteConceptPack: Effect.fn("R2PackStorage.deleteConceptPack")(function*(
			conceptId,
			version
		) {
			const key = r2KeyForConceptPack(conceptId, version)
			if (bucket.delete !== undefined) {
				const deleteFn = bucket.delete
				yield* Effect.promise(() => deleteFn(key))
			}
		}),
		readExamPack: Effect.fn("R2PackStorage.readExamPack")(function*(
			examId,
			version
		) {
			const key = r2KeyForExamPack(examId, version)
			const obj = yield* Effect.tryPromise({
				try: () => bucket.get(key),
				catch: () => new ExamNotFoundError({ examId })
			})
			if (obj === null) {
				return yield* new ExamNotFoundError({ examId })
			}
			const rawJson = yield* Effect.tryPromise({
				try: () => obj.text(),
				catch: () => new ExamNotFoundError({ examId })
			})
			return yield* decodeExamPackJson(rawJson).pipe(
				Effect.mapError(() => new ExamNotFoundError({ examId }))
			)
		}),
		writeExamPack: Effect.fn("R2PackStorage.writeExamPack")(function*(exam) {
			const key = r2KeyForExamPack(exam.examId, exam.version)
			const json = encodeExamPackJson(exam)
			if (bucket.put !== undefined) {
				const putFn = bucket.put
				yield* Effect.promise(() => putFn(key, json))
			}
			return key
		})
	})

export const makeR2PackStorageLayer = (
	bucket: R2BucketLike
): Layer.Layer<R2PackStorage> =>
	Layer.sync(R2PackStorage, () => makeR2ContentPackReader(bucket))
