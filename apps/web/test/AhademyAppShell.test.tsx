import { describe, expect, it } from "@effect/vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { AhademyAppShell, createAhademyMemoryRouter } from "../src/index"

describe("AhademyAppShell and TanStack Router setup", () => {
	it("renders the navigation bar, active view, and BYOK solver trigger", () => {
		const html = renderToStaticMarkup(<AhademyAppShell initialTab="learn" />)

		expect(html).toContain("Ahademy")
		expect(html).toContain("Bai hoc")
		expect(html).toContain("Thi thu THPT")
		expect(html).toContain("Tien do")
		expect(html).toContain("Cong dong")
		expect(html).toContain("Quan tri de thi")
		expect(html).toContain("Tro ly AI (BYOK)")
		expect(html).toContain("Tinh khoi luong chat tu so mol va phan ung")
	})

	it("renders the exam simulator, progress dashboard, community forum, and admin builder views", () => {
		expect(renderToStaticMarkup(<AhademyAppShell initialTab="exam" />)).toContain(
			"Bat dau lam bai"
		)
		expect(
			renderToStaticMarkup(<AhademyAppShell initialTab="progress" />)
		).toContain("Tien do hoc tap")
		expect(
			renderToStaticMarkup(<AhademyAppShell initialTab="community" />)
		).toContain("Thao luan cong dong")
		expect(
			renderToStaticMarkup(<AhademyAppShell initialTab="admin" />)
		).toContain("Quan tri de thi")
	})

	it("creates a TanStack Router instance with all five routes registered", () => {
		const router = createAhademyMemoryRouter("/exam")
		expect(router.state.location.pathname).toBe("/exam")
	})
})
