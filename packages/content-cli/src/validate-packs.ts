import {
	ConceptPack,
	InvalidBackwardGraphError,
	validateBackwardTree
} from "@ahademy/domain"
import { Effect, Schema } from "effect"

export const validateAllConceptPacks = (
	packs: ReadonlyArray<unknown>
): Effect.Effect<ReadonlyArray<ConceptPack>, InvalidBackwardGraphError> =>
	Effect.gen(function*() {
		const decodePack = Schema.decodeUnknownEffect(ConceptPack)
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
			yield* validateBackwardTree(decoded.backwardTree)
			for (const problemType of decoded.problemTypes ?? []) {
				for (const method of problemType.methods) {
					yield* validateBackwardTree(method.backwardTree)
				}
			}
			results.push(decoded)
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
			const viPack = vi[i]!
			const enPack = en[i]!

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
		}

		return { vi, en }
	})
