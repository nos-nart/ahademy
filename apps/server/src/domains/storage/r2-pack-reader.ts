import { r2KeyForConceptPack, r2KeyForExamPack } from "@ahademy/database"
import {
	type ConceptId,
	ConceptNotFoundError,
	ConceptPack,
	type ExamId,
	ExamNotFoundError,
	MockExam as ExamUpsertInput
} from "@ahademy/domain"
import { Context, Effect, Layer, Option, Schema } from "effect"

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
	readonly deleteExamPack: (
		examId: ExamId,
		version: number
	) => Effect.Effect<void>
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

const readAndDecodePack = <A, E, NotFoundError>(
	bucket: R2BucketLike,
	key: string,
	decode: (rawJson: string) => Effect.Effect<A, E>,
	onMissing: () => NotFoundError
): Effect.Effect<A, NotFoundError> =>
	Effect.gen(function*() {
		const obj = yield* Effect.tryPromise({
			try: () => bucket.get(key),
			catch: (cause) => cause
		}).pipe(
			Effect.tapError((cause) =>
				Effect.logWarning(`R2 bucket.get failed for key ${key}: ${String(cause)}`)
			),
			Effect.mapError(onMissing)
		)
		if (obj === null) {
			return yield* Effect.fail(onMissing())
		}
		const rawJson = yield* Effect.tryPromise({
			try: () => obj.text(),
			catch: (cause) => cause
		}).pipe(
			Effect.tapError((cause) =>
				Effect.logWarning(`R2 obj.text() failed for key ${key}: ${String(cause)}`)
			),
			Effect.mapError(onMissing)
		)
		return yield* decode(rawJson).pipe(
			Effect.tapError((cause) =>
				Effect.logWarning(`R2 JSON decode failed for key ${key}: ${String(cause)}`)
			),
			Effect.mapError(onMissing)
		)
	})

const SAFE_PACK_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/
const SAFE_CONCEPT_KEY_PATTERN =
	/^concepts\/[A-Za-z0-9][A-Za-z0-9_-]{0,127}\/v[1-9]\d*\.json$/
const SAFE_EXAM_KEY_PATTERN =
	/^exams\/[A-Za-z0-9][A-Za-z0-9_-]{0,127}\/v[1-9]\d*\.json$/

const isValidPackIdAndVersion = (id: string, version: number): boolean =>
	SAFE_PACK_ID_PATTERN.test(id) &&
	Number.isSafeInteger(version) &&
	version >= 1

const isSafePackKey = (kind: "concepts" | "exams", key: string): boolean => {
	if (key.includes("..") || key.includes("\\") || key.includes("\0")) {
		return false
	}
	return kind === "concepts"
		? SAFE_CONCEPT_KEY_PATTERN.test(key)
		: SAFE_EXAM_KEY_PATTERN.test(key)
}

const resolveSafeConceptPackKey = (
	conceptId: ConceptId,
	version: number
): Option.Option<string> => {
	if (!isValidPackIdAndVersion(conceptId, version)) {
		return Option.none()
	}
	const key = r2KeyForConceptPack(conceptId, version)
	return isSafePackKey("concepts", key) ? Option.some(key) : Option.none()
}

const resolveSafeExamPackKey = (
	examId: ExamId,
	version: number
): Option.Option<string> => {
	if (!isValidPackIdAndVersion(examId, version)) {
		return Option.none()
	}
	const key = r2KeyForExamPack(examId, version)
	return isSafePackKey("exams", key) ? Option.some(key) : Option.none()
}

export const makeR2ContentPackReader = (
	bucket: R2BucketLike
): R2ContentPackReader =>
	R2PackStorage.of({
		readConceptPack: Effect.fn("R2PackStorage.readConceptPack")(function*(
			conceptId,
			version
		) {
			if (!SAFE_PACK_ID_PATTERN.test(conceptId)) {
				return yield* Effect.die(
					new Error(`Rejected unsafe R2 conceptId=${conceptId}`)
				)
			}
			const keyOpt = resolveSafeConceptPackKey(conceptId, version)
			if (Option.isNone(keyOpt)) {
				yield* Effect.logWarning(
					`Rejected unsafe R2 concept key request for id=${conceptId} version=${String(version)}`
				)
				return yield* new ConceptNotFoundError({ conceptId })
			}
			return yield* readAndDecodePack(
				bucket,
				keyOpt.value,
				decodeConceptPackJson,
				() => new ConceptNotFoundError({ conceptId })
			)
		}),
		writeConceptPack: Effect.fn("R2PackStorage.writeConceptPack")(function*(
			pack
		) {
			const keyOpt = resolveSafeConceptPackKey(pack.conceptId, pack.version)
			if (Option.isNone(keyOpt)) {
				return yield* Effect.die(
					new Error(
						`Invalid R2 concept pack key for id=${pack.conceptId} version=${String(pack.version)}`
					)
				)
			}
			const key = keyOpt.value
			const json = encodeConceptPackJson(pack)
			const put = bucket.put
			if (put === undefined) {
				return yield* Effect.die(
					new Error(`R2 bucket does not support put() for key ${key}`)
				)
			}
			yield* Effect.promise(() => put.call(bucket, key, json))
			return key
		}),
		deleteConceptPack: Effect.fn("R2PackStorage.deleteConceptPack")(function*(
			conceptId,
			version
		) {
			const keyOpt = resolveSafeConceptPackKey(conceptId, version)
			if (Option.isNone(keyOpt)) {
				return yield* Effect.die(
					new Error(
						`Invalid R2 concept pack key for id=${conceptId} version=${String(version)}`
					)
				)
			}
			const key = keyOpt.value
			const del = bucket.delete
			if (del === undefined) {
				return yield* Effect.die(
					new Error(`R2 bucket does not support delete() for key ${key}`)
				)
			}
			yield* Effect.promise(() => del.call(bucket, key))
		}),
		readExamPack: Effect.fn("R2PackStorage.readExamPack")(function*(
			examId,
			version
		) {
			if (!SAFE_PACK_ID_PATTERN.test(examId)) {
				return yield* Effect.die(
					new Error(`Rejected unsafe R2 examId=${examId}`)
				)
			}
			const keyOpt = resolveSafeExamPackKey(examId, version)
			if (Option.isNone(keyOpt)) {
				yield* Effect.logWarning(
					`Rejected unsafe R2 exam key request for id=${examId} version=${String(version)}`
				)
				return yield* new ExamNotFoundError({ examId })
			}
			return yield* readAndDecodePack(
				bucket,
				keyOpt.value,
				decodeExamPackJson,
				() => new ExamNotFoundError({ examId })
			)
		}),
		writeExamPack: Effect.fn("R2PackStorage.writeExamPack")(function*(exam) {
			const keyOpt = resolveSafeExamPackKey(exam.examId, exam.version)
			if (Option.isNone(keyOpt)) {
				return yield* Effect.die(
					new Error(
						`Invalid R2 exam pack key for id=${exam.examId} version=${String(exam.version)}`
					)
				)
			}
			const key = keyOpt.value
			const json = encodeExamPackJson(exam)
			const put = bucket.put
			if (put === undefined) {
				return yield* Effect.die(
					new Error(`R2 bucket does not support put() for key ${key}`)
				)
			}
			yield* Effect.promise(() => put.call(bucket, key, json))
			return key
		}),
		deleteExamPack: Effect.fn("R2PackStorage.deleteExamPack")(function*(
			examId,
			version
		) {
			const keyOpt = resolveSafeExamPackKey(examId, version)
			if (Option.isNone(keyOpt)) {
				return yield* Effect.die(
					new Error(
						`Invalid R2 exam pack key for id=${examId} version=${String(version)}`
					)
				)
			}
			const key = keyOpt.value
			const del = bucket.delete
			if (del === undefined) {
				return yield* Effect.die(
					new Error(`R2 bucket does not support delete() for key ${key}`)
				)
			}
			yield* Effect.promise(() => del.call(bucket, key))
		})
	})

export const makeR2PackStorageLayer = (
	bucket: R2BucketLike
): Layer.Layer<R2PackStorage> =>
	Layer.sync(R2PackStorage, () => makeR2ContentPackReader(bucket))
