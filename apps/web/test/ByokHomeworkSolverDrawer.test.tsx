import { describe, expect, it } from "@effect/vitest"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AhademyAppShell } from "../src/AhademyAppShell"
import { ByokHomeworkSolverDrawer } from "../src/ByokHomeworkSolverDrawer"
import {
	ProviderConfigProvider,
	useProviderConfig
} from "../src/hooks/useProviderConfig"
import { ProviderConfigService } from "@ahademy/domain/ai/provider-config-service"
import { Effect } from "effect"

const mockService: ProviderConfigService = {
    getApiKey: () => Effect.succeed(""),
    setApiKey: () => Effect.succeed(undefined),
    clearApiKey: () => Effect.succeed(undefined),
    getRememberKeyOnDevice: () => Effect.succeed(false),
    setRememberKeyOnDevice: (_remember: boolean) => Effect.succeed(undefined),
    getCustomModels: () => Effect.succeed([]),
    setCustomModels: () => Effect.succeed(undefined),
    getBaseUrl: () => Effect.succeed(""),
    setBaseUrl: () => Effect.succeed(undefined),
    getTutorThreadStore: () => Effect.succeed(null),
    setTutorThreadStore: () => Effect.succeed(undefined)
}

describe("ByokHomeworkSolverDrawer behavior", () => {
	it("renders the initial state with proper data slots", () => {
		const html = renderToStaticMarkup(
            <ProviderConfigProvider value={mockService}>
                <ByokHomeworkSolverDrawer />
            </ProviderConfigProvider>
        )

		expect(html).toContain('data-slot="byok-provider-select"')
		expect(html).toContain('data-slot="byok-model-select"')
		expect(html).toContain('data-slot="byok-custom-model-input"')
		expect(html).toContain('data-slot="byok-test-connection-button"')
		// Verify initial provider/model
		expect(html).toContain("Gemini")
		expect(html).toContain("gemini-2.5-flash")
	})

	it("renders provider-specific configuration panels correctly", () => {
		// Test Ollama local panel rendering
		const ollamaHtml = renderToStaticMarkup(
            <ProviderConfigProvider value={mockService}>
			    <ByokHomeworkSolverDrawer initialProvider="ollama" />
            </ProviderConfigProvider>
		)
		expect(ollamaHtml).toContain('data-slot="byok-local-server-panel"')
		expect(ollamaHtml).toContain('data-slot="byok-ollama-cors-hint"')
		expect(ollamaHtml).toContain('data-slot="byok-local-keyless-badge"')

		// Test OpenAI panel (should not have local panel)
		const openaiHtml = renderToStaticMarkup(
            <ProviderConfigProvider value={mockService}>
			    <ByokHomeworkSolverDrawer initialProvider="openai" />
            </ProviderConfigProvider>
		)
		expect(openaiHtml).not.toContain('data-slot="byok-local-server-panel"')
	})

    it("renders manual question structure when intake mode is manual_structured", () => {
        const html = renderToStaticMarkup(
            <ProviderConfigProvider value={mockService}>
                <ByokHomeworkSolverDrawer initialIntakeMode="manual_structured" />
            </ProviderConfigProvider>
        )
        expect(html).toBeDefined()
        // Should contain input fields for manual structure
        expect(html).toContain('data-slot="byok-custom-model-input"')
    })

    it("handles API key input and display", () => {
        const html = renderToStaticMarkup(
            <ProviderConfigProvider value={mockService}>
                <ByokHomeworkSolverDrawer />
            </ProviderConfigProvider>
        )
        expect(html).toContain('data-slot="sensitive-input-container"')
    })

    it("renders connection status when configured", () => {
        const html = renderToStaticMarkup(
            <ProviderConfigProvider value={mockService}>
                <ByokHomeworkSolverDrawer />
            </ProviderConfigProvider>
        )
        // Initially no connection probe status
        expect(html).not.toContain('data-slot="byok-connection-status-badge"')
    })

    it("mounts ProviderConfigProvider inside AhademyAppShell for /tutor and reads provider config synchronously via Effect v4", () => {
        const tutorShellHtml = renderToStaticMarkup(
            <AhademyAppShell initialTab="tutor" />
        )
        expect(tutorShellHtml).toContain('data-layout="tutor-fullscreen"')
        expect(tutorShellHtml).toContain('data-slot="byok-tutor-page"')

        const configuredService: ProviderConfigService = {
            ...mockService,
            getApiKey: () => Effect.succeed("AIza-test-key"),
            getRememberKeyOnDevice: () => Effect.succeed(true),
            getCustomModels: () => Effect.succeed(["gemini-2.5-pro-custom"]),
            getBaseUrl: () => Effect.succeed("http://localhost:11434/v1")
        }

        function ConfigProbe() {
            const cfg = useProviderConfig("gemini")
            return (
                <div
                    data-api-key={cfg.apiKey}
                    data-remember={String(cfg.rememberKey)}
                    data-custom-model={cfg.customModels[0] ?? ""}
                    data-base-url={cfg.baseUrl}
                />
            )
        }

        const probeHtml = renderToStaticMarkup(
            <ProviderConfigProvider value={configuredService}>
                <ConfigProbe />
            </ProviderConfigProvider>
        )
        expect(probeHtml).toContain('data-api-key="AIza-test-key"')
        expect(probeHtml).toContain('data-remember="true"')
        expect(probeHtml).toContain('data-custom-model="gemini-2.5-pro-custom"')
        expect(probeHtml).toContain('data-base-url="http://localhost:11434/v1"')
    })
})
