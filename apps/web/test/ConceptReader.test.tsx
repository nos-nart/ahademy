import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { describe, expect, it } from "@effect/vitest"
import { renderToString } from "react-dom/server"
import { ConceptReader } from "../src/index"

describe("ConceptReader SSR and multi-method problem-solving rendering", () => {
	it("renders problem-solving workspace with multiple problem types, solution methods, BackwardStepperDrill, and contribution modal", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const html = renderToString(
			<ConceptReader pack={pack} defaultContributeModalOpen />
		)

		expect(html).toContain(pack.title)
		expect(html).toContain('data-slot="subject-methodology-banner"')
		expect(html).toContain('data-slot="problem-solving-workspace"')
		expect(html).toContain('data-slot="problem-type-selector"')
		expect(html).toContain('data-slot="solution-method-tabs"')
		expect(html).toContain('data-slot="open-contribute-lesson-modal"')
		expect(html).toContain('data-slot="contribute-lesson-dialog"')
		expect(html).toContain(pack.realWorldHook.phenomenonQuestion)
		expect(html).toContain(pack.analogyBlock.title)
		expect(html).toContain("Bắt đầu suy luận ngược")
		expect(html).toContain('data-slot="card"')
		expect(html).toContain('data-slot="button"')
	})
})
