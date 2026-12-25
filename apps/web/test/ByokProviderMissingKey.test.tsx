// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { AtomRegistry } from "effect/reactivity"
import { afterEach, describe, expect, it } from "vite-plus/test"
import { ByokHomeworkSolverDrawer } from "../src/ByokHomeworkSolverDrawer"
import {
	formatByokProviderFailureMessage,
	resolveActiveProviderSetupPrompt
} from "../src/domains/curriculum/byok-provider-status"
import { AhademyI18nProvider, MESSAGES } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"

afterEach(() => {
	cleanup()
	window.localStorage.clear()
	window.sessionStorage.clear()
})

describe("BYOK provider-specific missing API key errors and setup guides", () => {
	it("shows an OpenRouter missing-key error and OpenRouter guide (never Gemini) when submitting with OpenRouter", async () => {
		const registry = AtomRegistry.make()
		const { container } = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="vi">
					<ByokHomeworkSolverDrawer
						mode="page"
						initialProvider="openrouter"
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		const setupPrompt = container.querySelector(
			'[data-slot="tutor-provider-setup-prompt"]'
		)
		expect(setupPrompt).not.toBeNull()
		expect(setupPrompt?.textContent ?? "").toContain("OpenRouter")
		expect(setupPrompt?.textContent ?? "").toContain("openrouter.ai/keys")
		expect(setupPrompt?.textContent ?? "").not.toMatch(
			/aistudio\.google\.com|khóa Gemini|Google AI Studio/i
		)
		expect(
			container.querySelector('[data-slot="tutor-free-gemini-guide"]')
		).toBeNull()
		expect(
			container.querySelector('[data-slot="tutor-openrouter-free-guide"]')
		).not.toBeNull()
		const portalLink = container.querySelector<HTMLAnchorElement>(
			'[data-slot="tutor-quick-guide-portal-link"]'
		)
		expect(portalLink?.getAttribute("href")).toBe("https://openrouter.ai/keys")

		const input = container.querySelector<HTMLTextAreaElement>(
			'[data-slot="byok-followup-input"]'
		)
		expect(input).not.toBeNull()
		fireEvent.change(input!, { target: { value: "test" } })

		const sendButton = container.querySelector<HTMLButtonElement>(
			'[data-slot="byok-followup-send-button"]'
		)
		expect(sendButton).not.toBeNull()
		fireEvent.click(sendButton!)

		await waitFor(() => {
			const alertBanner = container.querySelector(
				'[data-slot="byok-page-error-banner"]'
			)
			expect(alertBanner).not.toBeNull()
			const errorText = alertBanner?.textContent ?? ""
			expect(errorText).toContain("OpenRouter")
			expect(errorText).not.toMatch(/Gemini|Google AI Studio/i)
		})
	})

	it("names the active cloud provider without leaking Gemini for OpenAI and Anthropic, while keeping the Gemini guide for Gemini", async () => {
		for (const scenario of [
			{
				provider: "openai",
				expectedLabel: "OpenAI",
				expectGeminiGuide: false
			},
			{
				provider: "anthropic",
				expectedLabel: "Anthropic",
				expectGeminiGuide: false
			},
			{
				provider: "gemini",
				expectedLabel: "Google Gemini",
				expectGeminiGuide: true
			}
		] as const) {
			cleanup()
			const registry = AtomRegistry.make()
			const { container } = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<ByokHomeworkSolverDrawer
							mode="page"
							initialProvider={scenario.provider}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			const setupPrompt = container.querySelector(
				'[data-slot="tutor-provider-setup-prompt"]'
			)
			expect(setupPrompt?.textContent ?? "").toContain(scenario.expectedLabel)
			if (scenario.expectGeminiGuide) {
				expect(
					container.querySelector('[data-slot="tutor-free-gemini-guide"]')
				).not.toBeNull()
				expect(
					container
						.querySelector<HTMLAnchorElement>(
							'[data-slot="tutor-quick-guide-portal-link"]'
						)
						?.getAttribute("href")
				).toBe("https://aistudio.google.com/apikey")
			} else {
				expect(
					container.querySelector('[data-slot="tutor-free-gemini-guide"]')
				).toBeNull()
				expect(
					container.querySelector('[data-slot="tutor-quick-guide-portal-link"]')
				).toBeNull()
				expect(setupPrompt?.textContent ?? "").not.toMatch(
					/Gemini|aistudio\.google\.com/i
				)
			}

			const input = container.querySelector<HTMLTextAreaElement>(
				'[data-slot="byok-followup-input"]'
			)
			expect(input).not.toBeNull()
			fireEvent.change(input!, { target: { value: "test" } })

			const sendButton = container.querySelector<HTMLButtonElement>(
				'[data-slot="byok-followup-send-button"]'
			)
			expect(sendButton).not.toBeNull()
			fireEvent.click(sendButton!)

			await waitFor(() => {
				const alertBanner = container.querySelector(
					'[data-slot="byok-page-error-banner"]'
				)
				expect(alertBanner).not.toBeNull()
				const errorText = alertBanner?.textContent ?? ""
				expect(errorText).toContain(scenario.expectedLabel)
				if (!scenario.expectGeminiGuide) {
					expect(errorText).not.toMatch(/Gemini|Google AI Studio/i)
				}
			})
		}
	})

	it("formats missing_api_key failures and openrouter/free setup prompts accurately in Vietnamese and English", () => {
		const failure = {
			class: "missing_api_key",
			message: "Missing key",
			statusCode: null,
			retryable: false
		} as const

		for (const locale of ["vi", "en"] as const) {
			const messages = MESSAGES[locale]
			for (const entry of [
				{
					provider: "openrouter",
					model: "openrouter/free",
					label: "OpenRouter",
					expectedGuideSlot: "tutor-openrouter-free-guide"
				},
				{
					provider: "openai",
					model: "gpt-5.2",
					label: "OpenAI",
					expectedGuideSlot: undefined
				},
				{
					provider: "anthropic",
					model: "claude-sonnet-4-5",
					label: "Anthropic",
					expectedGuideSlot: undefined
				},
				{
					provider: "gemini",
					model: "gemini-2.5-flash",
					label: "Google Gemini",
					expectedGuideSlot: "tutor-free-gemini-guide"
				}
			] as const) {
				const formatted = formatByokProviderFailureMessage(
					failure,
					entry.provider,
					entry.model,
					messages.byok
				)
				expect(formatted).toContain(entry.label)
				if (entry.provider !== "gemini") {
					expect(formatted).not.toMatch(/Gemini|Google AI Studio/i)
				}

				const prompt = resolveActiveProviderSetupPrompt({
					provider: entry.provider,
					selectedModel: entry.model,
					hasKey: false,
					probe: undefined,
					byokMessages: messages.byok,
					workspaceCopy: messages.tutorWorkspace
				})
				expect(prompt?.kind).toBe("missing_api_key")
				expect(prompt?.description).toContain(entry.label)
				expect(prompt?.description).toContain(entry.model)
				expect(prompt?.quickGuide?.slot).toBe(entry.expectedGuideSlot)
			}
		}

		// Cleared API key takes precedence over a stale failed connection probe
		const clearedKeyPrompt = resolveActiveProviderSetupPrompt({
			provider: "gemini",
			selectedModel: "gemini-2.5-flash",
			hasKey: false,
			probe: {
				provider: "gemini",
				status: "error",
				authStatus: "unknown",
				endpoint: "https://generativelanguage.googleapis.com",
				discoveredModels: [],
				selectedModelAvailable: null,
				latencyMs: 50,
				failure: {
					class: "provider_error",
					statusCode: 500,
					retryable: true,
					message: "Stale error"
				}
			},
			byokMessages: MESSAGES.en.byok,
			workspaceCopy: MESSAGES.en.tutorWorkspace
		})
		expect(clearedKeyPrompt?.kind).toBe("missing_api_key")
		expect(clearedKeyPrompt?.canTestInline).toBe(false)
	})
})
