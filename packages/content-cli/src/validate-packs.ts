import {
	ConceptPack,
	ExamQuestion,
	InvalidBackwardGraphError,
	validateConceptPackDeep
} from "@ahademy/domain"
import { Effect, Schema } from "effect"

export const validateAllConceptPacks = (
	packs: ReadonlyArray<unknown>
): Effect.Effect<ReadonlyArray<ConceptPack>, InvalidBackwardGraphError> =>
	Effect.gen(function*() {
		const decodePack = Schema.decodeUnknownEffect(ConceptPack)
		const seenConceptIds = new Set<string>()
		const results: Array<ConceptPack> = []

		for (const raw of packs) {
			const decoded = yield* decodePack(raw).pipe(
				Effect.mapError(
					(err) =>
						new InvalidBackwardGraphError({
							reason: String(err)
						})
				)
			)
			if (seenConceptIds.has(decoded.conceptId)) {
				return yield* new InvalidBackwardGraphError({
					reason: `Duplicate conceptId ${decoded.conceptId} found in concept packs.`
				})
			}
			seenConceptIds.add(decoded.conceptId)

			const validated = yield* validateConceptPackDeep(decoded).pipe(
				Effect.mapError((err) =>
					err._tag === "InvalidBackwardGraphError"
						? err
						: new InvalidBackwardGraphError({
								reason: `Invalid STEM block in ${decoded.conceptId}: ${err.message}`
							})
				)
			)

			results.push(validated)
		}

		return results
	})

export const validateBilingualSeedPacks = (
	viRawPacks: ReadonlyArray<unknown>,
	enRawPacks: ReadonlyArray<unknown>
): Effect.Effect<
	{
		readonly vi: ReadonlyArray<ConceptPack>
		readonly en: ReadonlyArray<ConceptPack>
	},
	InvalidBackwardGraphError
> =>
	Effect.gen(function*() {
		const vi = yield* validateAllConceptPacks(viRawPacks)
		const en = yield* validateAllConceptPacks(enRawPacks)

		if (vi.length !== en.length) {
			return yield* new InvalidBackwardGraphError({
				reason: `HIGH_SCHOOL_SEED_PACKS (${vi.length}) and HIGH_SCHOOL_SEED_PACKS_EN (${en.length}) must have identical length.`
			})
		}

		for (let i = 0; i < vi.length; i++) {
			const viPack = vi[i]
			const enPack = en[i]
			if (viPack === undefined || enPack === undefined) {
				continue
			}

			if (
				viPack.conceptId !== enPack.conceptId ||
				viPack.subject !== enPack.subject ||
				viPack.stage !== enPack.stage ||
				viPack.interactiveLab?._tag !== enPack.interactiveLab?._tag
			) {
				return yield* new InvalidBackwardGraphError({
					reason: `Seed pack mismatch at index ${i}: VI (${viPack.conceptId}, ${viPack.stage}, ${viPack.subject}, lab=${viPack.interactiveLab?._tag ?? "none"}) vs EN (${enPack.conceptId}, ${enPack.stage}, ${enPack.subject}, lab=${enPack.interactiveLab?._tag ?? "none"}).`
				})
			}

			for (const [localeLabel, pack] of [
				["VI", viPack],
				["EN", enPack]
			] as const) {
				if (pack.eli5Block === undefined) {
					return yield* new InvalidBackwardGraphError({
						reason: `Seed pack ${pack.conceptId} (${localeLabel}) is missing required eli5Block.`
					})
				}
				const problemTypes = pack.problemTypes ?? []
				if (problemTypes.length === 0) {
					return yield* new InvalidBackwardGraphError({
						reason: `Seed pack ${pack.conceptId} (${localeLabel}) must define at least 1 problemType.`
					})
				}
				for (const pt of problemTypes) {
					const exercises = pt.practiceExercises ?? []
					const tiers = exercises.map((e) => e.difficulty)
					if (
						!tiers.includes("basic") ||
						!tiers.includes("intermediate") ||
						!tiers.includes("advanced")
					) {
						return yield* new InvalidBackwardGraphError({
							reason: `ProblemType ${pt.typeId} in ${pack.conceptId} (${localeLabel}) must include basic, intermediate, and advanced practiceExercises (found: [${tiers.join(", ")}]).`
						})
					}
				}
			}

			const viTypes = viPack.problemTypes ?? []
			const enTypes = enPack.problemTypes ?? []
			if (viTypes.length !== enTypes.length) {
				return yield* new InvalidBackwardGraphError({
					reason: `Seed pack ${viPack.conceptId} problemTypes count mismatch: VI (${viTypes.length}) vs EN (${enTypes.length}).`
				})
			}

			for (let j = 0; j < viTypes.length; j++) {
				const viPt = viTypes[j]
				const enPt = enTypes[j]
				if (viPt === undefined || enPt === undefined) {
					continue
				}
				if (viPt.typeId !== enPt.typeId) {
					return yield* new InvalidBackwardGraphError({
						reason: `Seed pack ${viPack.conceptId} problemType[${j}] typeId mismatch: VI (${viPt.typeId}) vs EN (${enPt.typeId}).`
					})
				}
				if (viPt.methods.length !== enPt.methods.length) {
					return yield* new InvalidBackwardGraphError({
						reason: `Seed pack ${viPack.conceptId} problemType ${viPt.typeId} methods.length mismatch: VI (${viPt.methods.length}) vs EN (${enPt.methods.length}).`
					})
				}
				for (let m = 0; m < viPt.methods.length; m++) {
					const viMethod = viPt.methods[m]
					const enMethod = enPt.methods[m]
					if (
						viMethod !== undefined &&
						enMethod !== undefined &&
						viMethod.methodId !== enMethod.methodId
					) {
						return yield* new InvalidBackwardGraphError({
							reason: `Seed pack ${viPack.conceptId} problemType ${viPt.typeId} method[${m}] methodId mismatch: VI (${viMethod.methodId}) vs EN (${enMethod.methodId}).`
						})
					}
				}

				const viExercises = viPt.practiceExercises ?? []
				const enExercises = enPt.practiceExercises ?? []
				if (viExercises.length !== enExercises.length) {
					return yield* new InvalidBackwardGraphError({
						reason: `Seed pack ${viPack.conceptId} problemType ${viPt.typeId} practiceExercises.length mismatch: VI (${viExercises.length}) vs EN (${enExercises.length}).`
					})
				}
				for (let k = 0; k < viExercises.length; k++) {
					const viEx = viExercises[k]
					const enEx = enExercises[k]
					if (viEx === undefined || enEx === undefined) {
						continue
					}
					if (
						viEx.exerciseId !== enEx.exerciseId ||
						viEx.difficulty !== enEx.difficulty ||
						viEx.question._tag !== enEx.question._tag ||
						viEx.question.questionId !== enEx.question.questionId
					) {
						return yield* new InvalidBackwardGraphError({
							reason: `Seed pack ${viPack.conceptId} problemType ${viPt.typeId} practiceExercises[${k}] parity mismatch: VI (${viEx.exerciseId}, ${viEx.difficulty}, ${viEx.question._tag}, ${viEx.question.questionId}) vs EN (${enEx.exerciseId}, ${enEx.difficulty}, ${enEx.question._tag}, ${enEx.question.questionId}).`
						})
					}
					const viCheckpoints = viEx.checkpointSteps ?? []
					const enCheckpoints = enEx.checkpointSteps ?? []
					if (viCheckpoints.length !== enCheckpoints.length) {
						return yield* new InvalidBackwardGraphError({
							reason: `Seed pack ${viPack.conceptId} problemType ${viPt.typeId} exercise ${viEx.exerciseId} checkpointSteps.length mismatch: VI (${viCheckpoints.length}) vs EN (${enCheckpoints.length}).`
						})
					}
					for (let c = 0; c < viCheckpoints.length; c++) {
						const viStep = viCheckpoints[c]
						const enStep = enCheckpoints[c]
						if (
							viStep !== undefined &&
							enStep !== undefined &&
							(viStep.stepId !== enStep.stepId ||
								viStep.correctOptionIndex !== enStep.correctOptionIndex)
						) {
							return yield* new InvalidBackwardGraphError({
								reason: `Seed pack ${viPack.conceptId} exercise ${viEx.exerciseId} checkpointSteps[${c}] parity mismatch.`
							})
						}
					}
					const parityFailure = ExamQuestion.match(viEx.question, {
						MultipleChoiceQuestion: (viMcq) =>
							ExamQuestion.match(enEx.question, {
								MultipleChoiceQuestion: (enMcq) =>
									viMcq.correctOptionIndex !== enMcq.correctOptionIndex
										? `Seed pack ${viPack.conceptId} exercise ${viEx.exerciseId} MCQ correctOptionIndex mismatch.`
										: undefined,
								TrueFalseClusterQuestion: () => undefined,
								ShortResponseQuestion: () => undefined
							}),
						ShortResponseQuestion: (viShort) =>
							ExamQuestion.match(enEx.question, {
								ShortResponseQuestion: (enShort) =>
									viShort.expectedNumericAnswer !==
									enShort.expectedNumericAnswer
										? `Seed pack ${viPack.conceptId} exercise ${viEx.exerciseId} ShortResponse expectedNumericAnswer mismatch.`
										: undefined,
								MultipleChoiceQuestion: () => undefined,
								TrueFalseClusterQuestion: () => undefined
							}),
						TrueFalseClusterQuestion: (viTf) =>
							ExamQuestion.match(enEx.question, {
								TrueFalseClusterQuestion: (enTf) =>
									viTf.statements.some(
										(stmt, sIdx) => stmt.isTrue !== enTf.statements[sIdx]?.isTrue
									)
										? `Seed pack ${viPack.conceptId} exercise ${viEx.exerciseId} TrueFalseCluster answer parity mismatch.`
										: undefined,
								MultipleChoiceQuestion: () => undefined,
								ShortResponseQuestion: () => undefined
							})
					})
					if (parityFailure !== undefined) {
						return yield* new InvalidBackwardGraphError({
							reason: parityFailure
						})
					}
				}
			}
		}

		return { vi, en }
	})
