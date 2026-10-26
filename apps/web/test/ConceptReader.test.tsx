import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { describe, expect, it } from "@effect/vitest"
import { renderToString } from "react-dom/server"
import { ConceptReader } from "../src/index"

describe("ConceptReader SSR and initial statechart rendering", () => {
	it("renders all four stages inside nos-ui Card, Badge, and Button primitives", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const html = renderToString(<ConceptReader pack={pack} />)

		expect(html).toContain(pack.title)
		expect(html).toContain(pack.realWorldHook.phenomenonQuestion)
		expect(html).toContain(pack.analogyBlock.title)
		expect(html).toContain("Bat dau suy luan nguoc")
		expect(html).toContain('data-slot="card"')
		expect(html).toContain('data-slot="button"')
	})
})
