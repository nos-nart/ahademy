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
