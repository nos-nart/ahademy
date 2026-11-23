// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { cleanup, render, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { StudyStudioWorkspace } from "../src/domains/curriculum/study-studio"
import { AhademyI18nProvider } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"

const SAMPLE_PACK = HIGH_SCHOOL_SEED_PACKS[0]!

function setViewportWidth(width: number): void {
	Object.defineProperty(window, "innerWidth", {
		configurable: true,
		writable: true,
		value: width
	})
}

afterEach(() => {
	cleanup()
	setViewportWidth(1024)
})

describe("StudyStudioWorkspace mobile drawer auto-close", () => {
	it("auto-closes the overlay drawer after selecting a tool on mobile viewports", async () => {
		setViewportWidth(390)
		const user = userEvent.setup()
		const onSelectTool = vi.fn()

		const { container } = render(
			<AhademyAtomRegistryProvider>
				<AhademyI18nProvider initialLocale="vi">
					<StudyStudioWorkspace
						pack={SAMPLE_PACK}
						initialTool="flashcards"
						onSelectTool={onSelectTool}
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		const root = container.querySelector('[data-slot="dedicated-studio-screen"]')
		expect(root?.getAttribute("data-panel-state")).toBe("folded")

		const unfoldButton = container.querySelector(
			'[data-slot="studio-panel-unfold-trigger"]'
		)
		expect(unfoldButton).not.toBeNull()
		await user.click(unfoldButton!)

		await waitFor(() => {
			expect(root?.getAttribute("data-panel-state")).toBe("expanded")
		})

		const quizButton = container.querySelector('[data-slot="studio-tab-quiz"]')
		expect(quizButton).not.toBeNull()
		await user.click(quizButton!)

		await waitFor(() => {
			expect(root?.getAttribute("data-panel-state")).toBe("folded")
		})
		expect(onSelectTool).toHaveBeenCalledWith("quiz")
		expect(
			container.querySelector('[data-slot="studio-tools-panel"]')
		).toBeNull()
	})

	it("keeps the static sidebar open after selecting a tool on desktop viewports", async () => {
		setViewportWidth(1280)
		const user = userEvent.setup()
		const onSelectTool = vi.fn()

		const { container } = render(
			<AhademyAtomRegistryProvider>
				<AhademyI18nProvider initialLocale="vi">
					<StudyStudioWorkspace
						pack={SAMPLE_PACK}
						initialTool="flashcards"
						onSelectTool={onSelectTool}
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		const root = container.querySelector('[data-slot="dedicated-studio-screen"]')
		expect(root?.getAttribute("data-panel-state")).toBe("expanded")

		const quizButton = container.querySelector('[data-slot="studio-tab-quiz"]')
		expect(quizButton).not.toBeNull()
		await user.click(quizButton!)

		expect(onSelectTool).toHaveBeenCalledWith("quiz")
		expect(root?.getAttribute("data-panel-state")).toBe("expanded")
		expect(
			container.querySelector('[data-slot="studio-tools-panel"]')
		).not.toBeNull()
	})
})
