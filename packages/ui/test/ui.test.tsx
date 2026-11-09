import {
	AHADEMY_OXLINT_OVERRIDES,
	AHADEMY_OXLINT_PLUGIN_NAME,
	AHADEMY_OXLINT_RULE_CATALOG,
	AHADEMY_OXLINT_RULES,
	ahademyOxlintPlugin
} from "@ahademy/config/oxlint"
import {
	AHADEMY_REDACT_FEATURE_MATRIX,
	AHADEMY_REDACT_OPTIONS,
	isRedactRuntimeActive,
	resolveAhademyRedactOptions,
	transformRedactServerEscapeSource
} from "@ahademy/config/redact"
import * as React from "react"
import * as ReactDOM from "react-dom"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import {
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Field,
	Input,
	PasswordInput,
	Stack,
	Text,
	Textarea
} from "../src/index"
import * as Primitives from "../src/primitives/index"

describe("@ahademy/ui nos-ui components and primitives", () => {
	it("renders Card, Badge, Button, ButtonGroup, Input, Textarea, Stack, and Text with nos-ui elevate and 2px border classes", () => {
		const html = renderToStaticMarkup(
			<Card>
				<CardHeader>
					<Badge variant="secondary">Vat ly 10</Badge>
					<CardTitle>Suy luan nguoc</CardTitle>
					<CardDescription>Phuong phap di tu ket qua ve gia thiet</CardDescription>
				</CardHeader>
				<CardContent>
					<Stack gap="md">
						<Text as="p">Nhap dap an</Text>
						<Input defaultValue="9.8" aria-label="Gia toc" />
						<Textarea defaultValue="Ghi chu" aria-label="Ghi chu" />
						<ButtonGroup>
							<Button variant="default" size="sm">
								Bat dau
							</Button>
							<Button variant="outline" size="xs">
								Thu lai
							</Button>
						</ButtonGroup>
					</Stack>
				</CardContent>
			</Card>
		)

		expect(html).toContain('data-slot="card"')
		expect(html).toContain("elevate elevate-muted")
		expect(html).toContain('data-slot="badge"')
		expect(html).toContain('data-slot="button"')
		expect(html).toContain("elevate elevate-primary")
		expect(html).toContain('data-slot="button-group"')
		expect(html).toContain("[&amp;&gt;button]:rounded-none")
		expect(html).toContain("[&amp;&gt;button:first-child]:rounded-l")
		expect(html).toContain("[&amp;&gt;button:last-child]:rounded-r")
		expect(html).toContain('data-slot="input"')
		expect(html).toContain('data-slot="textarea"')
		expect(Primitives.Button).toBeDefined()
		expect(Primitives.Dialog).toBeDefined()
	})

	it("renders Field with required red asterisk and PasswordInput with SensitiveInput reveal toggle", () => {
		const html = renderToStaticMarkup(
			<div>
				<Field label="Địa chỉ Email" required={true}>
					<Input type="email" />
				</Field>
				<PasswordInput
					label="Mật khẩu"
					required={true}
					value="secret123"
				/>
			</div>
		)

		expect(html).toContain('data-slot="field-required-asterisk"')
		expect(html).toContain('data-slot="sensitive-input-container"')
		expect(html).toContain('data-slot="sensitive-input-toggle"')
		expect(html).not.toContain('data-slot="sensitive-input-copy"')
	})

	it("aliases react and react-dom to @tanstack/redact with the Ahademy SPA feature matrix", () => {
		expect(isRedactRuntimeActive(React)).toBe(true)
		expect(React.version).toBe("19.2.3")
		expect(ReactDOM.version).toBe("19.2.3")
		expect(AHADEMY_REDACT_OPTIONS.preset).toBe("full")
		expect(AHADEMY_REDACT_FEATURE_MATRIX.hydration).toBe(false)
		expect(AHADEMY_REDACT_FEATURE_MATRIX.activity).toBe(false)
		expect(AHADEMY_REDACT_FEATURE_MATRIX.fragmentRefs).toBe(false)
		expect(AHADEMY_REDACT_FEATURE_MATRIX.viewTransitions).toBe(false)
		expect(AHADEMY_REDACT_FEATURE_MATRIX.portal).toBe(true)

		const nanoOptions = resolveAhademyRedactOptions({
			preset: "nano",
			features: { context: true }
		})
		expect(nanoOptions.preset).toBe("nano")
		expect(nanoOptions.features).toEqual({ context: true })

		expect(() =>
			transformRedactServerEscapeSource(
				"export function escapeText(v) { return v }",
				"/node_modules/@tanstack/redact/dist/server/escape.js"
			)
		).toThrow(/Failed to patch @tanstack\/redact server escape module/)
	})

	it("exports the 22-rule @ahademy/config/oxlint automation plugin, repo-wide rules, and boundary overrides", () => {
		expect(ahademyOxlintPlugin.meta.name).toBe(AHADEMY_OXLINT_PLUGIN_NAME)
		expect(AHADEMY_OXLINT_RULE_CATALOG).toHaveLength(22)
		expect(Object.keys(ahademyOxlintPlugin.rules)).toHaveLength(22)
		for (const entry of AHADEMY_OXLINT_RULE_CATALOG) {
			expect(ahademyOxlintPlugin.rules[entry.name]).toBeDefined()
			expect(typeof ahademyOxlintPlugin.rules[entry.name].create).toBe("function")
		}
		expect(Object.keys(AHADEMY_OXLINT_RULES)).toHaveLength(18)
		expect(AHADEMY_OXLINT_OVERRIDES).toHaveLength(2)
		expect(AHADEMY_OXLINT_OVERRIDES[0]?.files).toContain("apps/server/src/**/*.ts")
		expect(AHADEMY_OXLINT_OVERRIDES[1]?.files).toContain("packages/*/src/**/*.ts")

		const reportedMessages: Array<string> = []
		const primitivesVisitors = ahademyOxlintPlugin.rules[
			"require-approved-ui-primitives"
		].create({
			filename: "/repo/apps/web/src/Screen.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/"],
					bannedElements: ["select"],
					linkModule: "@tanstack/react-router"
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				reportedMessages.push(message)
			}
		})
		primitivesVisitors.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "select" }
		})
		primitivesVisitors.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "button" }
		})
		expect(reportedMessages).toEqual([
			"Use an approved design-system component instead of <select>."
		])
	})
})
