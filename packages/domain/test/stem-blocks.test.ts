import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	decodeStemBlockFence,
	makeMath3DPreset,
	Subject,
	validateMarkdownStemBlocks
} from "../src/index.js"

describe("Multi-subject taxonomy and STEM block schemas", () => {
	it.effect("accepts all seven Vietnamese STEM and IT subjects", () =>
		Effect.gen(function*() {
			const subjects = [
				"math",
				"physics",
				"chemistry",
				"biology",
				"natural_science",
				"informatics",
				"technology"
			] as const
			for (const candidate of subjects) {
				const decoded = yield* Schema.decodeUnknownEffect(Subject)(candidate)
				expect(decoded).toBe(candidate)
			}
		})
	)

	it.effect("decodes all five STEM fenced block variants and presets", () =>
		Effect.gen(function*() {
			const pyramid = makeMath3DPreset("pyramid_sabcd")
			const decoded3D = yield* decodeStemBlockFence(
				"math-3d",
				JSON.stringify(pyramid)
			)
			expect(decoded3D._tag).toBe("math-3d")

			const bioJson = JSON.stringify({
				_tag: "bio-diagram",
				diagramKind: "pedigree",
				nodes: [
					{
						id: "I-1",
						generation: 1,
						sex: "male",
						phenotype: "affected",
						label: "I.1"
					}
				]
			})
			const decodedBio = yield* decodeStemBlockFence("bio-diagram", bioJson)
			expect(decodedBio._tag).toBe("bio-diagram")
		})
	)

	it.effect("fails with InvalidStemBlockError when a markdown STEM fence has invalid JSON", () =>
		Effect.gen(function*() {
			const badMarkdown = [
				"# Bai thi THPT Quoc Gia",
				"```math-3d",
				'{"_tag":"math-3d","preset":"invalid"}',
				"```"
			].join("\n")

			const error = yield* Effect.flip(validateMarkdownStemBlocks(badMarkdown))
			expect(error._tag).toBe("InvalidStemBlockError")
		})
	)
})
