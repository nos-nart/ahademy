import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

function extractBalancedCnCalls(source: string): Array<string> {
	const results: Array<string> = []
	let idx = source.indexOf("cn(")
	while (idx !== -1) {
		const prevChar = idx > 0 ? source[idx - 1] : " "
		if (prevChar !== undefined && /[A-Za-z0-9_$.]/.test(prevChar)) {
			idx = source.indexOf("cn(", idx + 3)
			continue
		}
		let depth = 0
		let inString: string | null = null
		let end = idx + 2
		for (let i = idx + 2; i < source.length; i += 1) {
			const ch = source[i]
			const prev = source[i - 1]
			if (inString !== null) {
				if (ch === inString && prev !== "\\") {
					inString = null
				}
				continue
			}
			if (ch === '"' || ch === "'" || ch === "`") {
				inString = ch
				continue
			}
			if (ch === "(") {
				depth += 1
			} else if (ch === ")") {
				depth -= 1
				if (depth === 0) {
					end = i + 1
					break
				}
			}
		}
		results.push(source.slice(idx, end))
		idx = source.indexOf("cn(", end)
	}
	return results
}

function findScaleAnimatedOverlayViolations(file: string, source: string): ReadonlyArray<string> {
	const violations: Array<string> = []
	const scaleAnimPattern = /(?:data-starting-style:|data-\[starting-style\]:|starting:)scale-/
	const hasContainingBlock = (snippet: string): boolean =>
		/\b(?:relative|fixed|absolute)\b/.test(snippet)

	const popupMatches =
		source.match(
			/<(?:[A-Za-z]+Primitive|BasePopover)\.(?:Popup|Content|Root)\b[\s\S]*?(?:\/>|(?<=["'}\s])>)/g
		) ?? []
	for (const popupSource of popupMatches) {
		if (scaleAnimPattern.test(popupSource) && !hasContainingBlock(popupSource)) {
			violations.push(`${file} scale-animated Popup must set relative or fixed containing block`)
		}
	}

	for (const cnBlock of extractBalancedCnCalls(source)) {
		if (
			/\belevate\b/.test(cnBlock) &&
			scaleAnimPattern.test(cnBlock) &&
			!hasContainingBlock(cnBlock)
		) {
			violations.push(
				`${file} scale-animated overlay cn() block must set relative, fixed, or absolute containing block`
			)
		}
	}

	return violations
}

function listTsxFilesRecursive(dir: string): Array<string> {
	const results: Array<string> = []
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const fullPath = resolve(dir, entry.name)
		if (entry.isDirectory()) {
			results.push(...listTsxFilesRecursive(fullPath))
		} else if (entry.isFile() && entry.name.endsWith(".tsx")) {
			results.push(fullPath)
		}
	}
	return results
}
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
	transformRedactServerEscapeSource,
	transformRedactSvgAttributesSource
} from "@ahademy/config/redact"
import { getMonthGridRange, STEM_FENCE_LANGUAGES } from "@ahademy/domain"
// @ts-expect-error -- @types/jsdom is not installed in workspace devDependencies
import { JSDOM } from "jsdom"
import * as React from "react"
import * as ReactDOM from "react-dom"
import { createRoot } from "react-dom/client"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vite-plus/test"
import {
	AhademyBrandMark,
	type AhademyBrandMarkFrame,
	type AhademyBrandMarkSize,
	type AhademyBrandMarkTone,
	toSvgSafeId,
	AiProviderIcon,
	type AiProviderIconKind,
	Badge,
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Carousel,
	type CarouselApi,
	CarouselContent,
	CarouselItem,
	ClipboardText,
	CopyButton,
	Dialog,
	Empty,
	Field,
	Input,
	Pagination,
	PaginationContent,
	PaginationItem,
	PaginationLink,
	PasswordInput,
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
	resolveTreeKeyCommand,
	ScheduleMonthGrid,
	Select,
	Stack,
	SubjectIcon,
	type SubjectIconKind,
	Text,
	Textarea,
	toggleButtonVariants,
	Tree,
	UiAlertDialog,
	VirtualizedSchoolCombobox
} from "../src/index"
import * as Primitives from "../src/primitives/index"

interface ScopedJsdomInstance {
	readonly window: Window & typeof globalThis
}

const ScopedJsdom: new (html: string, options: { readonly url: string }) => ScopedJsdomInstance =
	JSDOM

async function withJsdom(run: (dom: ScopedJsdomInstance) => Promise<void> | void): Promise<void> {
	const dom = new ScopedJsdom("<!doctype html><html><body></body></html>", {
		url: "http://localhost/"
	})
	dom.window.matchMedia = vi.fn().mockImplementation((query: string) => ({
		matches: false,
		media: query,
		onchange: null,
		addListener: vi.fn(),
		removeListener: vi.fn(),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn()
	}))
	const raf = (cb: FrameRequestCallback): number => Number(setTimeout(() => cb(Date.now()), 0))
	const caf = (id: number): void => {
		clearTimeout(id)
	}
	class StubIntersectionObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
		takeRecords() {
			return []
		}
		readonly root = null
		readonly rootMargin = ""
		readonly thresholds = []
	}
	class StubResizeObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
	}
	dom.window.requestAnimationFrame = raf
	dom.window.cancelAnimationFrame = caf
	Object.assign(dom.window, {
		IntersectionObserver: StubIntersectionObserver,
		ResizeObserver: StubResizeObserver
	})
	vi.stubGlobal("window", dom.window)
	vi.stubGlobal("document", dom.window.document)
	vi.stubGlobal("navigator", dom.window.navigator)
	vi.stubGlobal("HTMLElement", dom.window.HTMLElement)
	vi.stubGlobal("Element", dom.window.Element)
	vi.stubGlobal("Node", dom.window.Node)
	vi.stubGlobal("Event", dom.window.Event)
	vi.stubGlobal("CustomEvent", dom.window.CustomEvent)
	vi.stubGlobal("MouseEvent", dom.window.MouseEvent)
	vi.stubGlobal("KeyboardEvent", dom.window.KeyboardEvent)
	vi.stubGlobal("MutationObserver", dom.window.MutationObserver)
	vi.stubGlobal("getComputedStyle", dom.window.getComputedStyle.bind(dom.window))
	vi.stubGlobal("requestAnimationFrame", raf)
	vi.stubGlobal("cancelAnimationFrame", caf)
	vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
	vi.stubGlobal("IntersectionObserver", StubIntersectionObserver)
	vi.stubGlobal("ResizeObserver", StubResizeObserver)
	try {
		await run(dom)
	} finally {
		vi.unstubAllGlobals()
		dom.window.close()
	}
}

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
		expect(html).toContain("bg-primary text-primary-foreground")
		expect(html).toContain("border-primary-border")
		expect(html).toContain("elevate elevate-primary")
		expect(html).toContain("hover:not-disabled:gradient-hover-primary")
		expect(html).toContain("focus:not-hover:not-disabled:gradient-hover-primary")

		const destructiveButtonHtml = renderToStaticMarkup(
			<Button variant="destructive" size="sm">
				Xoa
			</Button>
		)
		expect(destructiveButtonHtml).toContain(
			"bg-destructive-surface text-destructive-surface-foreground"
		)
		expect(destructiveButtonHtml).toContain("border-destructive-border")
		expect(destructiveButtonHtml).toContain("elevate elevate-destructive")
		expect(destructiveButtonHtml).toContain("hover:not-disabled:gradient-hover-destructive")
		expect(destructiveButtonHtml).toContain(
			"focus:not-hover:not-disabled:gradient-hover-destructive"
		)

		const defaultToggleClasses = toggleButtonVariants({ variant: "default" })
		expect(defaultToggleClasses).not.toContain(" hover:not-disabled:gradient-hover-primary")
		expect(defaultToggleClasses).toContain("data-[pressed]:hover:not-disabled:gradient-hover-primary")
		expect(html).toContain('data-slot="button-group"')
		expect(html).toContain("[&amp;&gt;button]:rounded-none")
		expect(html).toContain("[&amp;&gt;button:first-child]:rounded-l")
		expect(html).toContain("[&amp;&gt;button:last-child]:rounded-r")
		expect(html).toContain('data-slot="input"')
		expect(html).toContain('data-slot="textarea"')
		expect(Primitives.Button).toBeDefined()
		expect(Primitives.Dialog).toBeDefined()

		const dialogHtml = renderToStaticMarkup(
			<Dialog.Root open>
				<Dialog.Content>
					<Dialog.Title>Cài đặt</Dialog.Title>
				</Dialog.Content>
			</Dialog.Root>
		)
		expect(dialogHtml).toContain("rounded border-2 border-border elevate ")
		expect(dialogHtml).not.toContain("elevate-muted")

		const emptyHtml = renderToStaticMarkup(<Empty title="Chưa có ẩn dụ cộng đồng nào" />)
		expect(emptyHtml).toContain('data-slot="empty-icon"')
		expect(emptyHtml).not.toContain("bg-muted/50")
	})

	it("unifies Select.Trigger with tactile Input styling, supports outline Select.Trigger, and keeps Select.Popup, Dialog.Content, and UiAlertDialog.Content on border-2 elevate without elevate-muted", () => {
		const inputHtml = renderToStaticMarkup(<Input aria-label="Email" defaultValue="" />)
		expect(inputHtml).toContain("border-2 border-border")
		expect(inputHtml).toContain("elevate")

		const defaultSelectHtml = renderToStaticMarkup(
			<Select.Root defaultOpen defaultValue="math">
				<Select.Trigger aria-label="Môn học">
					<Select.Value>Toán học</Select.Value>
					<Select.Icon />
				</Select.Trigger>
				<Select.Positioner>
					<Select.Popup data-slot="test-select-popup">
						<Select.List>
							<Select.Item value="math">
								<Select.ItemText>Toán học</Select.ItemText>
							</Select.Item>
						</Select.List>
					</Select.Popup>
				</Select.Positioner>
			</Select.Root>
		)
		const defaultTriggerClass = defaultSelectHtml.match(/<button[^>]*class="([^"]*)"/)?.[1] ?? ""
		expect(defaultSelectHtml).toContain('data-variant="default"')
		expect(defaultTriggerClass).toContain("border-2")
		expect(defaultTriggerClass).toContain("border-border")
		expect(defaultTriggerClass.split(/\s+/)).toContain("elevate")

		const popupTag =
			defaultSelectHtml.match(/<div[^>]*data-slot="test-select-popup"[^>]*>/)?.[0] ?? ""
		expect(popupTag).toContain("border-2")
		expect(popupTag).toContain("border-border")
		expect(popupTag).toContain("bg-popover")
		expect(popupTag).toContain("text-popover-foreground")
		expect(popupTag).toContain("elevate")
		expect(popupTag).not.toContain("elevate-muted")

		const outlineSelectHtml = renderToStaticMarkup(
			<Select.Root defaultValue="math">
				<Select.Trigger variant="outline" aria-label="Bộ lọc">
					<Select.Value>Toán học</Select.Value>
					<Select.Icon />
				</Select.Trigger>
			</Select.Root>
		)
		const outlineTriggerClass = outlineSelectHtml.match(/<button[^>]*class="([^"]*)"/)?.[1] ?? ""
		const outlineTokens = outlineTriggerClass.split(/\s+/)
		expect(outlineSelectHtml).toContain('data-variant="outline"')
		expect(outlineTokens).toContain("border")
		expect(outlineTokens).toContain("border-border")
		expect(outlineTokens).not.toContain("border-2")
		expect(outlineTokens).not.toContain("elevate")
		expect(outlineTriggerClass).not.toContain("elevate-primary")

		const dialogHtml = renderToStaticMarkup(
			<Dialog.Root open>
				<Dialog.Content>
					<Dialog.Title>Xác nhận</Dialog.Title>
				</Dialog.Content>
			</Dialog.Root>
		)
		expect(dialogHtml).toContain("border-2 border-border")
		expect(dialogHtml).toContain("elevate")
		expect(dialogHtml).not.toContain("elevate-muted")

		const alertDialogHtml = renderToStaticMarkup(
			<UiAlertDialog.Root defaultOpen>
				<UiAlertDialog.Content inline>
					<UiAlertDialog.Title>Cảnh báo</UiAlertDialog.Title>
					<UiAlertDialog.Description>Kiểm tra lại trước khi nộp.</UiAlertDialog.Description>
				</UiAlertDialog.Content>
			</UiAlertDialog.Root>
		)
		expect(alertDialogHtml).toContain("border-2 border-border")
		expect(alertDialogHtml).toContain("elevate")
		expect(alertDialogHtml).not.toContain("elevate-muted")

		const componentsDir = resolve(import.meta.dirname, "../src/components")
		const discoveredOverlayFiles: Array<string> = []
		for (const fullPath of listTsxFilesRecursive(componentsDir)) {
			const file = fullPath.slice(componentsDir.length + 1)
			if (file === "calendar.tsx") {
				continue
			}
			const source = readFileSync(fullPath, "utf8")
			const isOverlayComponent =
				/(?:\.Popup\b|bg-popover|DrawerPrimitive\.Popup|DialogPrimitive\.Popup|AlertDialogPrimitive\.Popup|ToastPrimitive\.Root|createPortal)/.test(
					source
				)
			if (!isOverlayComponent) {
				continue
			}
			discoveredOverlayFiles.push(file)
			expect(source, `${file} must use canonical elevate`).toContain("elevate")
			expect(source, `${file} must not regress to elevate-muted`).not.toContain("elevate-muted")
			expect(source, `${file} must not use blurred shadow-lg`).not.toContain("shadow-lg")
			expect(findScaleAnimatedOverlayViolations(file, source)).toEqual([])
		}
		expect(
			findScaleAnimatedOverlayViolations(
				"broken-tooltip.tsx",
				'<TooltipPrimitive.Popup className="z-50 rounded border-2 bg-popover elevate data-starting-style:scale-95">Hi</TooltipPrimitive.Popup>'
			)
		).toHaveLength(1)
		expect(
			findScaleAnimatedOverlayViolations(
				"broken-dialog.tsx",
				'const contentClasses = cn("z-50 rounded border-2 bg-card elevate data-starting-style:scale-95", className)'
			)
		).toHaveLength(1)
		for (const requiredOverlay of [
			"command.tsx",
			"select.tsx",
			"combobox.tsx",
			"date-picker.tsx",
			"dialog.tsx",
			"drawer.tsx",
			"dropdown-menu.tsx",
			"context-menu.tsx",
			"hover-card.tsx",
			"navigation-menu.tsx",
			"menubar.tsx",
			"color-picker.tsx",
			"popover.tsx",
			"sheet.tsx",
			"toast.tsx",
			"tooltip.tsx",
			"ui-alert-dialog.tsx",
			"ui-editor-overlays.tsx",
			"ui-time-picker.tsx",
			"school-combobox.tsx"
		] as const) {
			expect(discoveredOverlayFiles).toContain(requiredOverlay)
		}
	})

	it("renders Field with required red asterisk and PasswordInput with SensitiveInput reveal toggle", () => {
		const html = renderToStaticMarkup(
			<div>
				<Field label="Địa chỉ Email" required={true}>
					<Input type="email" />
				</Field>
				<PasswordInput label="Mật khẩu" required={true} value="secret123" />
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

		expect(
			transformRedactSvgAttributesSource(
				"export const a = /^(clip|fill|stroke)/.test(x)",
				"/node_modules/@tanstack/redact/dist/other/attributes.js"
			)
		).toBeNull()

		expect(() =>
			transformRedactSvgAttributesSource(
				"export const a = /nope/.test(x)",
				"/node_modules/@tanstack/redact/dist/core/attributes.js"
			)
		).toThrow(/Failed to patch @tanstack\/redact SVG attribute module/)

		const patchedAttrSource = transformRedactSvgAttributesSource(
			"const isSvgPresentationAttr = /^(clip|fill|stroke)/.test(name)",
			"/node_modules/@tanstack/redact/dist/core/attributes.js"
		)
		expect(patchedAttrSource).not.toBeNull()
		const regexMatch = patchedAttrSource?.match(/\/(\^\([^/]+\))\//)
		expect(regexMatch?.[1]).toBeDefined()
		const patchedSvgAttrRegex = new RegExp(regexMatch![1]!)

		for (const camelAttr of [
			"markerWidth",
			"markerHeight",
			"markerUnits",
			"clipPathUnits",
			"textLength",
			"glyphRef",
			"viewBox",
			"refX",
			"refY",
			"preserveAspectRatio"
		]) {
			expect(patchedSvgAttrRegex.test(camelAttr)).toBe(false)
		}

		for (const kebabAttr of [
			"markerStart",
			"markerMid",
			"markerEnd",
			"clipPath",
			"clipRule",
			"strokeWidth",
			"fillOpacity",
			"dominantBaseline",
			"textAnchor",
			"fontSize",
			"stopColor"
		]) {
			expect(patchedSvgAttrRegex.test(kebabAttr)).toBe(true)
		}
	})

	it("exports the 35-rule @ahademy/config/oxlint automation plugin, repo-wide rules, and boundary overrides", () => {
		expect(ahademyOxlintPlugin.meta.name).toBe(AHADEMY_OXLINT_PLUGIN_NAME)
		expect(AHADEMY_OXLINT_RULE_CATALOG).toHaveLength(35)
		expect(Object.keys(ahademyOxlintPlugin.rules)).toHaveLength(35)
		for (const entry of AHADEMY_OXLINT_RULE_CATALOG) {
			expect(ahademyOxlintPlugin.rules[entry.name]).toBeDefined()
			expect(ahademyOxlintPlugin.rules[entry.name].create).toBeInstanceOf(Function)
		}
		expect(Object.keys(AHADEMY_OXLINT_RULES)).toHaveLength(31)

		const silentStreamReports: Array<string> = []
		const silentStreamVisitor = ahademyOxlintPlugin.rules[
			"no-silent-stream-timeout"
		].create({
			filename: "/repo/apps/local-daemon/src/drivers/opencode/driver.ts",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				silentStreamReports.push(message)
			}
		})
		silentStreamVisitor.CallExpression?.({
			type: "CallExpression",
			callee: {
				type: "MemberExpression",
				computed: false,
				object: { type: "Identifier", name: "Stream" },
				property: { type: "Identifier", name: "timeout" }
			},
			arguments: []
		})
		expect(silentStreamReports).toHaveLength(1)
		expect(silentStreamReports[0]).toContain("Stream.timeoutOrElse")

		const httpTimeoutReports: Array<string> = []
		const httpTimeoutVisitor = ahademyOxlintPlugin.rules[
			"require-timeout-after-http-body"
		].create({
			filename: "/repo/apps/desktop/src/daemon-manager.ts",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				httpTimeoutReports.push(message)
			}
		})
		httpTimeoutVisitor.CallExpression?.({
			type: "CallExpression",
			callee: {
				type: "MemberExpression",
				computed: false,
				object: { type: "Identifier", name: "httpRes" },
				property: { type: "Identifier", name: "pipe" }
			},
			arguments: [
				{
					type: "CallExpression",
					callee: {
						type: "MemberExpression",
						computed: false,
						object: { type: "Identifier", name: "Effect" },
						property: { type: "Identifier", name: "timeout" }
					},
					arguments: []
				},
				{
					type: "CallExpression",
					callee: {
						type: "MemberExpression",
						computed: false,
						object: { type: "Identifier", name: "Effect" },
						property: { type: "Identifier", name: "flatMap" }
					},
					arguments: [
						{
							type: "ArrowFunctionExpression",
							params: [{ type: "Identifier", name: "res" }],
							body: {
								type: "MemberExpression",
								computed: false,
								object: { type: "Identifier", name: "res" },
								property: { type: "Identifier", name: "text" }
							}
						}
					]
				}
			]
		})
		expect(httpTimeoutReports).toHaveLength(1)

		const customSchemeReports: Array<string> = []
		const customSchemeVisitor = ahademyOxlintPlugin.rules[
			"no-custom-scheme-url-origin"
		].create({
			filename: "/repo/apps/desktop/src/window.ts",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				customSchemeReports.push(message)
			}
		})
		customSchemeVisitor.MemberExpression?.({
			type: "MemberExpression",
			computed: false,
			object: {
				type: "NewExpression",
				callee: { type: "Identifier", name: "URL" },
				arguments: [{ type: "Literal", value: "ahademy://app/" }]
			},
			property: { type: "Identifier", name: "origin" }
		})
		expect(customSchemeReports).toHaveLength(1)

		const headersSetReports: Array<string> = []
		const headersSetVisitor = ahademyOxlintPlugin.rules[
			"no-unguarded-headers-set"
		].create({
			filename: "/repo/apps/server/src/domains/admin/current-auth-actor.ts",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				headersSetReports.push(message)
			}
		})
		headersSetVisitor.VariableDeclarator?.({
			type: "VariableDeclarator",
			id: { type: "Identifier", name: "webHeaders" },
			init: {
				type: "NewExpression",
				callee: { type: "Identifier", name: "Headers" },
				arguments: []
			}
		})
		headersSetVisitor.CallExpression?.({
			type: "CallExpression",
			callee: {
				type: "MemberExpression",
				computed: false,
				object: { type: "Identifier", name: "webHeaders" },
				property: { type: "Identifier", name: "set" }
			},
			arguments: [
				{ type: "Identifier", name: "key" },
				{ type: "Identifier", name: "value" }
			]
		})
		expect(headersSetReports).toHaveLength(1)
		expect(headersSetReports[0]).toContain("isValidHttpHeaderName")

		const boundAtomReports: Array<string> = []
		const boundAtomVisitor = ahademyOxlintPlugin.rules["require-bound-atom-machine"].create({
			filename: "/repo/apps/web/src/UnboundExample.tsx",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				boundAtomReports.push(message)
			}
		})
		boundAtomVisitor.CallExpression?.({
			type: "CallExpression",
			arguments: [],
			callee: {
				type: "MemberExpression",
				computed: false,
				object: { type: "Identifier", name: "AtomMachine" },
				property: { type: "Identifier", name: "make" }
			}
		})
		expect(boundAtomReports).toHaveLength(1)
		expect(AHADEMY_OXLINT_OVERRIDES).toHaveLength(3)
		expect(AHADEMY_OXLINT_OVERRIDES[0]?.files).toContain("apps/server/src/**/*.ts")
		expect(AHADEMY_OXLINT_OVERRIDES[1]?.files).toContain("packages/database/src/**/*.ts")
		expect(AHADEMY_OXLINT_OVERRIDES[2]?.files).toContain("packages/*/src/**/*.ts")

		const uiSdkReports: Array<string> = []
		const disallowedUiSdkVisitor = ahademyOxlintPlugin.rules["no-direct-ui-sdk-imports"].create({
			filename: "/repo/packages/ui/src/study-studio/MindMapInspector.tsx",
			options: [
				{
					allowedPathMarkers: ["/packages/ui/src/components/", "/packages/ui/test/"]
				}
			],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				uiSdkReports.push(message)
			}
		})
		disallowedUiSdkVisitor.ImportDeclaration?.({
			type: "ImportDeclaration",
			source: { type: "Literal", value: "@ui-sdk/core" },
			specifiers: []
		})
		const allowedUiSdkVisitor = ahademyOxlintPlugin.rules["no-direct-ui-sdk-imports"].create({
			filename: "/repo/packages/ui/src/components/node-flow-canvas.tsx",
			options: [
				{
					allowedPathMarkers: ["/packages/ui/src/components/", "/packages/ui/test/"]
				}
			],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				uiSdkReports.push(message)
			}
		})
		allowedUiSdkVisitor.ImportDeclaration?.({
			type: "ImportDeclaration",
			source: { type: "Literal", value: "@ui-sdk/core" },
			specifiers: []
		})
		expect(uiSdkReports).toEqual([
			"Import @ui-sdk/core only inside packages/ui/src/components/ using useUiSdkPrimitive / useUiSdkPart from ./ui-sdk-primitive; consume wrapped components from @ahademy/ui instead."
		])

		const reportedMessages: Array<string> = []
		const primitivesVisitors = ahademyOxlintPlugin.rules["require-approved-ui-primitives"].create({
			filename: "/repo/apps/web/src/Screen.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/", "/packages/ui/src/study-studio/"],
					bannedElements: ["select"],
					bannedClassTokens: ["rounded-xl", "rounded-2xl", "rounded-3xl"],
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
		primitivesVisitors.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "className" },
					value: { type: "Literal", value: "rounded-2xl border-2 bg-card" }
				}
			]
		})
		primitivesVisitors.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "className" },
					value: { type: "Literal", value: "rounded border-2 bg-card" }
				}
			]
		})
		primitivesVisitors.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXMemberExpression" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "className" },
					value: { type: "Literal", value: "rounded-xl border-2" }
				}
			]
		})
		primitivesVisitors.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "Card" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "size" }
				},
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "className" }
				}
			]
		})
		expect(reportedMessages).toEqual([
			"Use an approved design-system component instead of <select>.",
			'Avoid "rounded-2xl" in app UI; use @ahademy/ui tokens (rounded, rounded-sm, rounded-full for dots/avatars, and elevate / elevate-muted / elevate-primary for shadows) to match packages/ui.',
			'Avoid "rounded-xl" in app UI; use @ahademy/ui tokens (rounded, rounded-sm, rounded-full for dots/avatars, and elevate / elevate-muted / elevate-primary for shadows) to match packages/ui.',
			"Do not override <Card> styling via className or style; use the canonical Card component styling."
		])

		const localeReports: Array<string> = []
		const localeVisitors = ahademyOxlintPlugin.rules["no-inline-locale-ternary"].create({
			filename: "/repo/apps/web/src/domains/curriculum/LearnHeroAndSearch.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/"],
					allowedJsxAttributes: ["variant"],
					legacyMaxViolations: {
						"apps/web/src/AhademyAppShell.tsx": 4
					}
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				localeReports.push(message)
			}
		})
		localeVisitors.ConditionalExpression?.({
			type: "ConditionalExpression",
			test: {
				type: "BinaryExpression",
				operator: "===",
				left: { type: "Identifier", name: "locale" },
				right: { type: "Literal", value: "en" }
			},
			consequent: { type: "Literal", value: "All K-12 Stages" },
			alternate: { type: "Literal", value: "Tất cả Cấp học" }
		})
		localeVisitors.ConditionalExpression?.({
			type: "ConditionalExpression",
			parent: {
				type: "JSXExpressionContainer",
				parent: {
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "variant" }
				}
			},
			test: {
				type: "BinaryExpression",
				operator: "===",
				left: { type: "Identifier", name: "locale" },
				right: { type: "Literal", value: "vi" }
			},
			consequent: { type: "Literal", value: "default" },
			alternate: { type: "Literal", value: "secondary" }
		})
		expect(localeReports).toHaveLength(1)
		expect(localeReports[0]).toContain("messages/vi.json and messages/en.json")

		const scheduleLocaleReports: Array<string> = []
		const scheduleLocaleVisitor = ahademyOxlintPlugin.rules["no-inline-locale-ternary"].create({
			filename: "/repo/apps/web/src/domains/schedule/StudentScheduleWorkspace.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/"],
					forbidVietnameseLiteralsInFiles: ["apps/web/src/domains/schedule/"]
				}
			],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				scheduleLocaleReports.push(message)
			}
		})
		scheduleLocaleVisitor.Literal?.({
			type: "Literal",
			value: "Hôm nay"
		})
		expect(scheduleLocaleReports).toHaveLength(1)
		expect(scheduleLocaleReports[0]).toContain("messages/vi.json")

		const legacyReports: Array<string> = []
		const legacyVisitors = ahademyOxlintPlugin.rules["no-inline-locale-ternary"].create({
			filename: "/repo/apps/web/src/AhademyAppShell.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/"],
					allowedJsxAttributes: ["variant"],
					legacyMaxViolations: {
						"apps/web/src/AhademyAppShell.tsx": 4
					}
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				legacyReports.push(message)
			}
		})
		legacyVisitors.ConditionalExpression?.({
			type: "ConditionalExpression",
			test: {
				type: "BinaryExpression",
				operator: "===",
				left: { type: "Identifier", name: "locale" },
				right: { type: "Literal", value: "en" }
			},
			consequent: { type: "Literal", value: "Account & Settings (Guest)" },
			alternate: { type: "Literal", value: "Tài khoản & Cài đặt (Khách)" }
		})
		legacyVisitors.ConditionalExpression?.({
			type: "ConditionalExpression",
			test: {
				type: "BinaryExpression",
				operator: "===",
				left: { type: "Identifier", name: "locale" },
				right: { type: "Literal", value: "en" }
			},
			consequent: { type: "Identifier", name: "subj" },
			alternate: {
				type: "MemberExpression",
				object: { type: "Identifier", name: "SUBJECT_VI_LABELS" },
				property: { type: "Identifier", name: "subj" }
			}
		})
		expect(legacyReports).toHaveLength(1)
		expect(legacyReports[0]).toContain("formatSubjectLabel")

		const hookReports: Array<string> = []
		const hookVisitors = ahademyOxlintPlugin.rules["no-react-state-hooks"].create({
			filename: "/repo/packages/ui/src/study-studio/FlashcardDeckViewer.tsx",
			options: [],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				hookReports.push(message)
			}
		})
		hookVisitors.CallExpression?.({
			type: "CallExpression",
			callee: { type: "Identifier", name: "useState" },
			arguments: []
		})
		expect(hookReports).toEqual([
			"useState is banned. Use @typeonce/effect-machine or effect/reactivity atoms instead."
		])

		const cappedLocaleReports: Array<string> = []
		const cappedLocaleVisitors = ahademyOxlintPlugin.rules["no-inline-locale-ternary"].create({
			filename: "/repo/apps/web/src/ByokHomeworkSolverDrawer.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/", "/packages/ui/src/"],
					allowedJsxAttributes: ["variant"],
					forbidVietnameseLiteralsInFiles: ["apps/web/src/ByokHomeworkSolverDrawer.tsx"],
					legacyMaxViolations: {
						"apps/web/src/ByokHomeworkSolverDrawer.tsx": 1
					}
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				cappedLocaleReports.push(message)
			}
		})
		const sampleTernaryNode = {
			type: "ConditionalExpression",
			test: {
				type: "BinaryExpression",
				operator: "===",
				left: { type: "Identifier", name: "locale" },
				right: { type: "Literal", value: "en" }
			},
			consequent: { type: "Literal", value: "Test" },
			alternate: { type: "Literal", value: "Kiểm tra" }
		} as const
		cappedLocaleVisitors.ConditionalExpression?.(sampleTernaryNode)
		cappedLocaleVisitors.ConditionalExpression?.(sampleTernaryNode)
		cappedLocaleVisitors.Literal?.({
			type: "Literal",
			value: "Đã lưu khóa API"
		})
		cappedLocaleVisitors.JSXText?.({
			type: "JSXText",
			value: "Kiểm tra kết nối"
		})
		expect(cappedLocaleReports).toHaveLength(3)
		expect(cappedLocaleReports[0]).toContain("Exceeded legacy ceiling of 1")
		expect(cappedLocaleReports[1]).toContain(
			"Route all Vietnamese copy through messages/vi.json and messages/en.json"
		)

		const uiPkgLocaleReports: Array<string> = []
		const uiPkgLocaleVisitors = ahademyOxlintPlugin.rules["no-inline-locale-ternary"].create({
			filename: "/repo/packages/ui/src/study-studio/MindMapTreeViewer.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/", "/packages/ui/src/"]
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				uiPkgLocaleReports.push(message)
			}
		})
		uiPkgLocaleVisitors.ConditionalExpression?.(sampleTernaryNode)
		expect(uiPkgLocaleReports).toHaveLength(1)

		const cappedHookReports: Array<string> = []
		const cappedHookVisitors = ahademyOxlintPlugin.rules["no-react-state-hooks"].create({
			filename: "/repo/apps/web/src/ByokHomeworkSolverDrawer.tsx",
			options: [
				{
					legacyMaxViolations: {
						"apps/web/src/ByokHomeworkSolverDrawer.tsx": 1
					}
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				cappedHookReports.push(message)
			}
		})
		cappedHookVisitors.CallExpression?.({
			type: "CallExpression",
			callee: { type: "Identifier", name: "useState" },
			arguments: []
		})
		cappedHookVisitors.CallExpression?.({
			type: "CallExpression",
			callee: { type: "Identifier", name: "useState" },
			arguments: []
		})
		expect(cappedHookReports).toEqual([
			"useState exceeds this file's legacy ceiling (1). Use @typeonce/effect-machine or effect/reactivity atoms instead."
		])

		const fetchReports: Array<string> = []
		const noDirectFetchConfig = AHADEMY_OXLINT_RULES["automation/no-direct-fetch"]
		const noDirectFetchOptions = Array.isArray(noDirectFetchConfig) ? [noDirectFetchConfig[1]] : []
		for (const disallowedPath of [
			"/repo/apps/web/src/ByokHomeworkSolverDrawer.tsx",
			"/repo/packages/domain/src/ai/byok-tutor.ts",
			"/repo/apps/web/src/shared/auth-client.ts",
			"/repo/apps/web/src/shared/rpc-client.ts"
		]) {
			const blockedVisitors = ahademyOxlintPlugin.rules["no-direct-fetch"].create({
				filename: disallowedPath,
				options: noDirectFetchOptions,
				sourceCode: {
					getScope: () => ({ set: new Map(), upper: null })
				},
				report: ({ message }) => {
					fetchReports.push(`${disallowedPath}: ${message}`)
				}
			})
			blockedVisitors.MemberExpression?.({
				type: "MemberExpression",
				object: { type: "Identifier", name: "globalThis" },
				property: { type: "Identifier", name: "fetch" }
			})
		}
		const allowedFetchVisitors = ahademyOxlintPlugin.rules["no-direct-fetch"].create({
			filename: "/repo/packages/domain/src/http-client.ts",
			options: noDirectFetchOptions,
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				fetchReports.push(message)
			}
		})
		allowedFetchVisitors.MemberExpression?.({
			type: "MemberExpression",
			object: { type: "Identifier", name: "globalThis" },
			property: { type: "Identifier", name: "fetch" }
		})
		const expectedNoDirectFetchMessage =
			"Do not call or alias fetch directly. Yield HttpClient.HttpClient from effect/http (provided by BrowserHttpClientLive in packages/domain/src/http-client.ts)."
		expect(fetchReports).toEqual([
			`/repo/apps/web/src/ByokHomeworkSolverDrawer.tsx: ${expectedNoDirectFetchMessage}`,
			`/repo/packages/domain/src/ai/byok-tutor.ts: ${expectedNoDirectFetchMessage}`,
			`/repo/apps/web/src/shared/auth-client.ts: ${expectedNoDirectFetchMessage}`,
			`/repo/apps/web/src/shared/rpc-client.ts: ${expectedNoDirectFetchMessage}`
		])

		const storageReports: Array<string> = []
		const blockedStorageVisitors = ahademyOxlintPlugin.rules["no-direct-browser-storage"].create({
			filename: "/repo/apps/web/src/ByokHomeworkSolverDrawer.tsx",
			options: [
				{
					allowedFiles: ["apps/web/src/shared/byok-storage.ts"]
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				storageReports.push(message)
			}
		})
		blockedStorageVisitors.MemberExpression?.({
			type: "MemberExpression",
			object: { type: "Identifier", name: "window" },
			property: { type: "Identifier", name: "localStorage" }
		})
		const allowedStorageVisitors = ahademyOxlintPlugin.rules["no-direct-browser-storage"].create({
			filename: "/repo/apps/web/src/shared/byok-storage.ts",
			options: [
				{
					allowedFiles: ["apps/web/src/shared/byok-storage.ts"]
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				storageReports.push(message)
			}
		})
		allowedStorageVisitors.MemberExpression?.({
			type: "MemberExpression",
			object: { type: "Identifier", name: "window" },
			property: { type: "Identifier", name: "localStorage" }
		})
		expect(storageReports).toEqual([
			"Do not use localStorage directly. Route app storage through StorageService (apps/web/src/shared/storage-service-live.ts) or BYOK storage through apps/web/src/shared/byok-storage.ts instead."
		])
		const storageOverrideRule =
			AHADEMY_OXLINT_OVERRIDES[2]?.rules["automation/no-direct-browser-storage"]
		expect(Array.isArray(storageOverrideRule)).toBe(true)
		const storageAllowedFiles = Array.isArray(storageOverrideRule)
			? (storageOverrideRule[1]?.allowedFiles ?? [])
			: []
		expect(storageAllowedFiles).not.toContain("apps/web/src/domains/curriculum/atoms.ts")
		expect(storageAllowedFiles).toContain("apps/web/src/shared/storage-service-live.ts")

		const contextReports: Array<string> = []
		const blockedContextVisitors = ahademyOxlintPlugin.rules["no-react-context"].create({
			filename: "/repo/apps/web/src/domains/ai/ProviderConfigContext.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/"],
					allowedFiles: ["apps/web/src/i18n.tsx"]
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				contextReports.push(message)
			}
		})
		blockedContextVisitors.CallExpression?.({
			type: "CallExpression",
			callee: { type: "Identifier", name: "createContext" },
			arguments: []
		})
		blockedContextVisitors.CallExpression?.({
			type: "CallExpression",
			callee: {
				type: "MemberExpression",
				object: { type: "Identifier", name: "React" },
				property: { type: "Identifier", name: "createContext" }
			},
			arguments: []
		})
		const allowedI18nContextVisitors = ahademyOxlintPlugin.rules["no-react-context"].create({
			filename: "/repo/apps/web/src/i18n.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/"],
					allowedFiles: ["apps/web/src/i18n.tsx"]
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				contextReports.push(message)
			}
		})
		allowedI18nContextVisitors.CallExpression?.({
			type: "CallExpression",
			callee: { type: "Identifier", name: "createContext" },
			arguments: []
		})
		const allowedUiComponentContextVisitors = ahademyOxlintPlugin.rules["no-react-context"].create({
			filename: "/repo/packages/ui/src/components/dialog.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/"],
					allowedFiles: ["apps/web/src/i18n.tsx"]
				}
			],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				contextReports.push(message)
			}
		})
		allowedUiComponentContextVisitors.CallExpression?.({
			type: "CallExpression",
			callee: { type: "Identifier", name: "createContext" },
			arguments: []
		})
		expect(contextReports).toEqual([
			"Do not create React context in apps/web/src. Model shared client state with @typeonce/effect-machine and AtomMachine.bind(Atom.runtime(AppLayer)) instead.",
			"Do not create React context in apps/web/src. Model shared client state with @typeonce/effect-machine and AtomMachine.bind(Atom.runtime(AppLayer)) instead."
		])

		const uiPrimitiveRule = AHADEMY_OXLINT_RULES["automation/require-approved-ui-primitives"]
		expect(Array.isArray(uiPrimitiveRule)).toBe(true)
		const uiPrimitiveOpts = Array.isArray(uiPrimitiveRule) ? uiPrimitiveRule[1] : undefined
		expect(uiPrimitiveOpts?.bannedClassTokens).toContain("rounded-md")
		expect(uiPrimitiveOpts?.bannedClassTokens).toContain("rounded-lg")
		expect(uiPrimitiveOpts?.bannedClassTokens).toContain("shadow-xs")
		expect(uiPrimitiveOpts?.bannedClassTokens).toContain("shadow-lg")
		expect(Object.keys(uiPrimitiveOpts?.legacyMaxClassTokenViolations ?? {})).not.toContain(
			"apps/web/src/ByokHomeworkSolverDrawer.tsx"
		)
		const uiPrimitiveReports: Array<string> = []
		const uiPrimitiveVisitors = ahademyOxlintPlugin.rules["require-approved-ui-primitives"].create({
			filename: "/repo/apps/web/src/ByokHomeworkSolverDrawer.tsx",
			options: [uiPrimitiveOpts],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				uiPrimitiveReports.push(message)
			}
		})
		uiPrimitiveVisitors.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "className" },
					value: { type: "Literal", value: "rounded-lg border-2 shadow-lg" }
				}
			]
		})
		expect(uiPrimitiveReports).toHaveLength(2)
		expect(uiPrimitiveReports[0]).toContain('Avoid "rounded-lg"')
		expect(uiPrimitiveReports[1]).toContain('Avoid "shadow-lg"')

		expect(uiPrimitiveOpts?.applicationPathMarkers).toContain("/packages/ui/src/stem/")
		const stemRoleReports: Array<string> = []
		const stemRoleVisitors = ahademyOxlintPlugin.rules["require-approved-ui-primitives"].create({
			filename: "/repo/packages/ui/src/stem/StemMarkdownEditor.tsx",
			options: [uiPrimitiveOpts],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				stemRoleReports.push(message)
			}
		})
		stemRoleVisitors.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "role" },
					value: { type: "Literal", value: "toolbar" }
				},
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "className" },
					value: { type: "Literal", value: "rounded-lg" }
				}
			]
		})
		stemRoleVisitors.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "role" },
					value: { type: "Literal", value: "radiogroup" }
				}
			]
		})
		expect(stemRoleReports).toEqual([
			'Avoid "rounded-lg" in app UI; use @ahademy/ui tokens (rounded, rounded-sm, rounded-full for dots/avatars, and elevate / elevate-muted / elevate-primary for shadows) to match packages/ui.',
			'Avoid hand-rolling role="toolbar" on <div>; use UiToolbar from @ahademy/ui instead.',
			'Avoid hand-rolling role="radiogroup" on <div>; use UiRadioGroup or UiSegmentedControl from @ahademy/ui instead.'
		])
	})

	it("renders VirtualizedSchoolCombobox with province selector, grade-stage filtering, multi-level K-12 schools, and @tanstack/react-virtual windowing", () => {
		const openAllHtml = renderToStaticMarkup(
			<VirtualizedSchoolCombobox
				id="test-school-combobox"
				value=""
				defaultOpen={true}
				onValueChange={() => {}}
			/>
		)
		expect(openAllHtml).toContain('data-slot="school-combobox"')
		expect(openAllHtml).toContain('data-slot="school-province-select"')
		const schoolPopupTag =
			openAllHtml.match(/<div[^>]*data-slot="school-combobox-popup"[^>]*>/)?.[0] ?? ""
		expect(schoolPopupTag).toContain("border-2 border-border")
		expect(schoolPopupTag).toContain("bg-popover")
		expect(schoolPopupTag).toContain("elevate")
		expect(schoolPopupTag).not.toContain("elevate-muted")
		expect(openAllHtml).toContain('data-total-schools="3178"')
		expect(openAllHtml).toContain('data-slot="school-virtual-list"')
		expect(openAllHtml).toContain('data-slot="school-virtual-item"')
		const renderedItemCount = openAllHtml.split('data-slot="school-virtual-item"').length - 1
		expect(renderedItemCount).toBeGreaterThan(0)
		expect(renderedItemCount).toBeLessThan(30)

		const primaryHanoiHtml = renderToStaticMarkup(
			<VirtualizedSchoolCombobox
				id="test-school-combobox-primary-hanoi"
				value=""
				defaultProvince="Hà Nội"
				gradeOrTrack="grade_5"
				defaultOpen={true}
				onValueChange={() => {}}
			/>
		)
		expect(primaryHanoiHtml).toContain('data-province-filter="Hà Nội"')
		expect(primaryHanoiHtml).toContain('data-stage-filter="primary"')
		expect(primaryHanoiHtml).toContain('data-slot="school-stage-filter-badge"')
		expect(primaryHanoiHtml).toContain("Tiểu học + Liên cấp")
		expect(primaryHanoiHtml).toContain("Phổ thông Liên cấp Nguyễn Siêu")
		expect(primaryHanoiHtml).toContain('data-slot="school-multilevel-badge"')
		expect(primaryHanoiHtml).not.toContain("THPT Chu Văn An")

		const filteredHtml = renderToStaticMarkup(
			<VirtualizedSchoolCombobox
				id="test-school-combobox-filtered"
				value="Chuyên Bắc Ninh"
				defaultOpen={true}
				onValueChange={() => {}}
			/>
		)
		expect(filteredHtml).toContain("THPT Chuyên Bắc Ninh")
		expect(filteredHtml).toContain("Bắc Ninh")

		const emptyFilteredHtml = renderToStaticMarkup(
			<VirtualizedSchoolCombobox
				id="test-school-combobox-empty"
				value="KhongTonTaiTruongNao999"
				defaultOpen={true}
				onValueChange={() => {}}
			/>
		)
		expect(emptyFilteredHtml).toContain('data-slot="school-combobox-empty"')
		expect(emptyFilteredHtml).not.toContain("aria-controls=")
	})

	it("renders ResizablePanelGroup, ResizablePanel, and ResizableHandle with data-slot attributes", () => {
		const resizableHtml = renderToStaticMarkup(
			<ResizablePanelGroup orientation="horizontal">
				<ResizablePanel defaultSize="25%">Left</ResizablePanel>
				<ResizableHandle withHandle />
				<ResizablePanel defaultSize="75%">Right</ResizablePanel>
			</ResizablePanelGroup>
		)
		const verifyNumericSizeRejected = (): void => {
			// @ts-expect-error ResizablePanel requires explicit unit strings (%, px, rem)
			void (<ResizablePanel defaultSize={22} />)
		}
		expect(verifyNumericSizeRejected).toBeInstanceOf(Function)
		expect(resizableHtml).toContain('data-slot="resizable-panel-group"')
		expect(resizableHtml).toContain('data-slot="resizable-panel"')
		expect(resizableHtml).toContain('data-slot="resizable-handle"')
		expect(resizableHtml).toContain("w-0.5")
		expect(resizableHtml).not.toContain("w-px")
	})

	it("renders WAI-ARIA Tree with roving tabIndex, rotating ChevronRight SVG, sibling actions, and keyboard navigation", () => {
		const treeHtml = renderToStaticMarkup(
			<Tree.Root aria-label="Môn học" defaultExpandedIds={["chemistry"]} selectedId="thread-1">
				<Tree.Item itemId="chemistry" isBranch>
					<Tree.ItemRow>
						<Tree.ItemTrigger data-slot="custom-branch-trigger">Hóa học</Tree.ItemTrigger>
						<Tree.ItemAction>
							<Button type="button" size="icon" variant="ghost" aria-label="Tạo mới">
								+
							</Button>
						</Tree.ItemAction>
					</Tree.ItemRow>
					<Tree.Group data-slot="custom-tree-group">
						<Tree.Item itemId="thread-1">
							<Tree.ItemRow>
								<Tree.ItemTrigger>Bài toán số mol</Tree.ItemTrigger>
							</Tree.ItemRow>
						</Tree.Item>
					</Tree.Group>
				</Tree.Item>
				<Tree.Item itemId="math" isBranch>
					<Tree.ItemRow>
						<Tree.ItemTrigger>Toán</Tree.ItemTrigger>
					</Tree.ItemRow>
					<Tree.Group />
				</Tree.Item>
			</Tree.Root>
		)

		expect(treeHtml).toContain('role="tree"')
		expect(treeHtml).toContain('aria-label="Môn học"')
		expect(treeHtml).toContain('role="treeitem"')
		expect(treeHtml).toContain('role="group"')
		expect(treeHtml).toContain('aria-expanded="true"')
		expect(treeHtml).toContain('aria-expanded="false"')
		expect(treeHtml).toContain('aria-selected="true"')
		expect(treeHtml).toContain('data-slot="tree-chevron"')
		expect(treeHtml).toContain("rotate-90")
		expect(treeHtml).toContain("border-l-2")
		expect(treeHtml).not.toContain("▾")
		expect(treeHtml).not.toContain("▸")
		expect(treeHtml).toContain('data-tree-trigger=""')
		expect(treeHtml).toContain('data-tree-group=""')
		const rovingZeroMatches = treeHtml.match(
			/tabindex="0"[^>]*data-tree-trigger=""|data-tree-trigger=""[^>]*tabindex="0"/gi
		)
		expect(rovingZeroMatches).toHaveLength(1)

		expect(
			resolveTreeKeyCommand({
				key: "ArrowDown",
				isBranch: true,
				isExpanded: true,
				hasChildren: true,
				currentIndex: 0,
				totalVisible: 3,
				parentIndex: null,
				firstChildIndex: 1
			})
		).toEqual({ type: "focus", index: 1 })
		expect(
			resolveTreeKeyCommand({
				key: "ArrowRight",
				isBranch: true,
				isExpanded: false,
				hasChildren: false,
				currentIndex: 2,
				totalVisible: 3,
				parentIndex: null,
				firstChildIndex: null
			})
		).toEqual({ type: "expand" })
		expect(
			resolveTreeKeyCommand({
				key: "ArrowRight",
				isBranch: true,
				isExpanded: true,
				hasChildren: true,
				currentIndex: 0,
				totalVisible: 3,
				parentIndex: null,
				firstChildIndex: 1
			})
		).toEqual({ type: "focus", index: 1 })
		expect(
			resolveTreeKeyCommand({
				key: "ArrowLeft",
				isBranch: true,
				isExpanded: true,
				hasChildren: true,
				currentIndex: 0,
				totalVisible: 3,
				parentIndex: null,
				firstChildIndex: 1
			})
		).toEqual({ type: "collapse" })
		expect(
			resolveTreeKeyCommand({
				key: "ArrowLeft",
				isBranch: false,
				isExpanded: false,
				hasChildren: false,
				currentIndex: 1,
				totalVisible: 3,
				parentIndex: 0,
				firstChildIndex: null
			})
		).toEqual({ type: "focus", index: 0 })
		expect(
			resolveTreeKeyCommand({
				key: "End",
				isBranch: true,
				isExpanded: true,
				hasChildren: true,
				currentIndex: 0,
				totalVisible: 3,
				parentIndex: null,
				firstChildIndex: 1
			})
		).toEqual({ type: "focus", index: 2 })
	})

	it("renders real brand SVG marks for all 7 AI providers with aria-hidden and unique paths", () => {
		const providers: ReadonlyArray<AiProviderIconKind> = [
			"gemini",
			"openai",
			"anthropic",
			"openrouter",
			"ollama",
			"lmstudio",
			"opencode"
		]
		const renderedPaths = new Set<string>()
		for (const provider of providers) {
			const html = renderToStaticMarkup(<AiProviderIcon provider={provider} />)
			expect(html).toContain('data-slot="ai-provider-icon"')
			expect(html).toContain(`data-provider="${provider}"`)
			expect(html).toContain('aria-hidden="true"')
			expect(html).toContain("<path")
			if (provider === "gemini") {
				expect(html).toMatch(/id="gemini-[a-zA-Z0-9_-]+"/)
				expect(html).toMatch(/fill="url\(#gemini-[a-zA-Z0-9_-]+\)"/)
			}
			renderedPaths.add(html)
		}
		expect(renderedPaths.size).toBe(7)
	})

	it("renders distinct multi-color SVG icons for all 7 STEM subjects plus general with aria-hidden and size presets", () => {
		const subjects: ReadonlyArray<SubjectIconKind> = [
			"math",
			"physics",
			"chemistry",
			"biology",
			"natural_science",
			"informatics",
			"technology",
			"general"
		]
		const renderedSvgs = new Set<string>()
		for (const subject of subjects) {
			const html = renderToStaticMarkup(<SubjectIcon subject={subject} size="md" />)
			expect(html).toContain('data-slot="subject-icon"')
			expect(html).toContain(`data-subject="${subject}"`)
			expect(html).toContain('aria-hidden="true"')
			expect(html).toContain("size-5")
			expect(html).toMatch(/#[0-9A-Fa-f]{6}/)
			renderedSvgs.add(html)
		}
		expect(renderedSvgs.size).toBe(8)
	})

	it("sanitizes React 19 / Redact guillemet useId values via toSvgSafeId across all UI and web SVG url(#...) callers", () => {
		expect(toSvgSafeId("gemini", "«r1»")).toBe("gemini-r1")
		expect(toSvgSafeId("wb", ":r2:")).toBe("wb-r2")
		const scanRoots = [
			resolve(import.meta.dirname, "../src"),
			resolve(import.meta.dirname, "../../../apps/web/src")
		]
		const urlRefFiles: Array<string> = []
		for (const rootDir of scanRoots) {
			for (const fullPath of listTsxFilesRecursive(rootDir)) {
				const source = readFileSync(fullPath, "utf8")
				expect(source, `${fullPath} must not strip colons only`).not.toMatch(
					/useId\(\)\.replace\(\/:\/g/
				)
				if (source.includes("url(#")) {
					urlRefFiles.push(fullPath)
					expect(source, `${fullPath} must sanitize url(#...) via toSvgSafeId`).toContain(
						"toSvgSafeId("
					)
				}
			}
		}
		expect(urlRefFiles.length).toBeGreaterThanOrEqual(6)
	})

	it("renders AhademyBrandMark across all 4 tones, both frames, size presets, and decorative vs labeled accessibility modes", () => {
		const tones: ReadonlyArray<AhademyBrandMarkTone> = ["ink", "sky", "paper", "monochrome"]
		const renderedByTone = new Set<string>()
		for (const tone of tones) {
			const html = renderToStaticMarkup(<AhademyBrandMark tone={tone} />)
			expect(html).toContain('data-slot="ahademy-brand-mark"')
			expect(html).toContain(`data-tone="${tone}"`)
			expect(html).toContain('aria-hidden="true"')
			expect(html).not.toContain('role="img"')
			expect(html).toContain('viewBox="0 0 64 64"')
			renderedByTone.add(html)
		}
		expect(renderedByTone.size).toBe(4)

		const labeledHtml = renderToStaticMarkup(<AhademyBrandMark label="Ahademy" />)
		expect(labeledHtml).toContain('role="img"')
		expect(labeledHtml).toContain('aria-label="Ahademy"')
		expect(labeledHtml).not.toContain('aria-hidden="true"')

		const frames: ReadonlyArray<readonly [AhademyBrandMarkFrame, string]> = [
			["rounded", 'rx="11"'],
			["squircle", 'rx="15"']
		]
		for (const [frame, expectedRx] of frames) {
			const frameHtml = renderToStaticMarkup(<AhademyBrandMark frame={frame} />)
			expect(frameHtml).toContain(`data-frame="${frame}"`)
			expect(frameHtml).toContain(expectedRx)
		}

		const sizes: ReadonlyArray<readonly [AhademyBrandMarkSize, string]> = [
			["sm", "size-6"],
			["md", "size-7"],
			["lg", "size-8"],
			["xl", "size-12"]
		]
		for (const [size, expectedClass] of sizes) {
			const sizeHtml = renderToStaticMarkup(<AhademyBrandMark size={size} />)
			expect(sizeHtml).toContain(`data-size="${size}"`)
			expect(sizeHtml).toContain(expectedClass)
		}
	})

	it("enforces Round 2 Oxlint structural guards for idb-keyval, tagged union match, FileReader/Effect.ignore, Tailwind v4 ! modifiers, raw 24x24 SVGs, and @lezer imports", () => {
		const dummyScope = { getScope: () => ({ set: new Map(), upper: null }) }

		const storageReports: Array<string> = []
		const storageVisitor = ahademyOxlintPlugin.rules["no-direct-browser-storage"].create({
			filename: "/repo/apps/web/src/domains/curriculum/SomeView.tsx",
			options: [{ allowedFiles: ["apps/web/src/shared/storage-service-live.ts"] }],
			sourceCode: dummyScope,
			report: ({ message }) => storageReports.push(message)
		})
		storageVisitor.ImportDeclaration?.({
			type: "ImportDeclaration",
			source: { type: "Literal", value: "idb-keyval" },
			specifiers: []
		})
		expect(storageReports).toHaveLength(1)

		const unionReports: Array<string> = []
		const unionVisitor = ahademyOxlintPlugin.rules["require-tagged-union-match"].create({
			filename: "/repo/apps/web/src/ExamSimulator.tsx",
			options: [],
			sourceCode: dummyScope,
			report: ({ message }) => unionReports.push(message)
		})
		unionVisitor.BinaryExpression?.({
			type: "BinaryExpression",
			operator: "===",
			left: {
				type: "MemberExpression",
				object: { type: "Identifier", name: "question" },
				property: { type: "Identifier", name: "_tag" },
				computed: false
			},
			right: { type: "Literal", value: "MultipleChoiceQuestion" }
		})
		expect(unionReports).toHaveLength(1)

		for (const fenceLang of STEM_FENCE_LANGUAGES) {
			const langReports: Array<string> = []
			const langVisitor = ahademyOxlintPlugin.rules["require-tagged-union-match"].create({
				filename: "/repo/apps/web/src/StemViewer.tsx",
				options: [],
				sourceCode: dummyScope,
				report: ({ message }) => langReports.push(message)
			})
			langVisitor.BinaryExpression?.({
				type: "BinaryExpression",
				operator: "===",
				left: {
					type: "MemberExpression",
					object: { type: "Identifier", name: "spec" },
					property: { type: "Identifier", name: "_tag" },
					computed: false
				},
				right: { type: "Literal", value: fenceLang }
			})
			expect(
				langReports,
				`STEM_FENCE_LANGUAGES tag "${fenceLang}" must stay tracked by require-tagged-union-match`
			).toHaveLength(1)
		}
		const untrackedReports: Array<string> = []
		const untrackedVisitor = ahademyOxlintPlugin.rules["require-tagged-union-match"].create({
			filename: "/repo/apps/web/src/StemViewer.tsx",
			options: [],
			sourceCode: dummyScope,
			report: ({ message }) => untrackedReports.push(message)
		})
		untrackedVisitor.BinaryExpression?.({
			type: "BinaryExpression",
			operator: "===",
			left: {
				type: "MemberExpression",
				object: { type: "Identifier", name: "spec" },
				property: { type: "Identifier", name: "_tag" },
				computed: false
			},
			right: { type: "Literal", value: "untracked-future-tag" }
		})
		expect(untrackedReports).toHaveLength(0)

		const swallowReports: Array<string> = []
		const swallowVisitor = ahademyOxlintPlugin.rules["no-silent-error-swallow"].create({
			filename: "/repo/apps/web/src/ByokHomeworkSolverDrawer.tsx",
			options: [],
			sourceCode: dummyScope,
			report: ({ message }) => swallowReports.push(message)
		})
		swallowVisitor.NewExpression?.({
			type: "NewExpression",
			callee: { type: "Identifier", name: "FileReader" },
			arguments: []
		})
		swallowVisitor.MemberExpression?.({
			type: "MemberExpression",
			object: { type: "Identifier", name: "Effect" },
			property: { type: "Identifier", name: "ignore" },
			computed: false
		})
		expect(swallowReports).toHaveLength(2)

		const primitiveReports: Array<string> = []
		const primitiveVisitor = ahademyOxlintPlugin.rules["require-approved-ui-primitives"].create({
			filename: "/repo/apps/web/src/Sample.tsx",
			options: [
				{
					applicationPathMarkers: ["/apps/web/src/"],
					bannedClassTokens: ["rounded-lg"],
					bannedElements: ["select"]
				}
			],
			sourceCode: dummyScope,
			report: ({ message }) => primitiveReports.push(message)
		})
		primitiveVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "className" },
					value: { type: "Literal", value: "rounded-lg!" }
				}
			]
		})
		primitiveVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "svg" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "viewBox" },
					value: { type: "Literal", value: "0 0 24 24" }
				},
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "stroke" },
					value: { type: "Literal", value: "currentColor" }
				}
			]
		})
		expect(primitiveReports).toHaveLength(2)

		const checkboxReports: Array<string> = []
		const checkboxVisitor = ahademyOxlintPlugin.rules["require-approved-ui-primitives"].create({
			filename: "/repo/apps/web/src/ByokHomeworkSolverDrawer.tsx",
			options: [{ applicationPathMarkers: ["/apps/web/src/"] }],
			sourceCode: dummyScope,
			report: ({ message }) => checkboxReports.push(message)
		})
		checkboxVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "input" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "type" },
					value: { type: "Literal", value: "checkbox" }
				}
			]
		})
		checkboxVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "input" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "type" },
					value: { type: "Literal", value: "text" }
				}
			]
		})
		expect(checkboxReports).toEqual([
			'Use Checkbox from @ahademy/ui instead of native <input type="checkbox"> in app UI.'
		])

		const editorReports: Array<string> = []
		const editorVisitor = ahademyOxlintPlugin.rules["no-static-editor-imports"].create({
			filename: "/repo/apps/web/src/Sample.tsx",
			options: [],
			sourceCode: dummyScope,
			report: ({ message }) => editorReports.push(message)
		})
		editorVisitor.ImportDeclaration?.({
			type: "ImportDeclaration",
			source: { type: "Literal", value: "@lezer/markdown" },
			specifiers: []
		})
		editorVisitor.ImportDeclaration?.({
			type: "ImportDeclaration",
			source: { type: "Literal", value: "./editor" },
			specifiers: []
		})
		expect(editorReports).toHaveLength(2)

		unionVisitor.BinaryExpression?.({
			type: "BinaryExpression",
			operator: "===",
			left: {
				type: "MemberExpression",
				object: { type: "Identifier", name: "block" },
				property: { type: "Identifier", name: "_tag" },
				computed: false
			},
			right: { type: "Literal", value: "math-2d" }
		})
		expect(unionReports).toHaveLength(2)

		swallowVisitor.NewExpression?.({
			type: "NewExpression",
			callee: {
				type: "MemberExpression",
				object: { type: "Identifier", name: "globalThis" },
				property: { type: "Identifier", name: "FileReader" },
				computed: false
			},
			arguments: []
		})
		expect(swallowReports).toHaveLength(3)

		const ceilingReports: Array<string> = []
		const ceilingVisitor = ahademyOxlintPlugin.rules["no-react-state-hooks"].create({
			filename: "/repo/apps/web/src/Sample.tsx",
			options: [
				{
					legacyMaxViolations: {
						"apps/web/src/Sample.tsx": 2
					}
				}
			],
			sourceCode: dummyScope,
			report: ({ message }) => ceilingReports.push(message)
		})
		ceilingVisitor["Program:exit"]?.({ type: "Program", body: [] })
		expect(ceilingReports).toHaveLength(1)
		expect(ceilingReports[0]).toContain("tighten legacyMaxViolations")

		const mergePartReports: Array<string> = []
		const mergePartVisitor = ahademyOxlintPlugin.rules["require-merge-ui-sdk-part-props"].create({
			filename: "/repo/packages/ui/src/components/SampleWidget.tsx",
			options: [],
			sourceCode: dummyScope,
			report: ({ message }) => mergePartReports.push(message)
		})
		mergePartVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXSpreadAttribute",
					argument: {
						type: "MemberExpression",
						computed: false,
						object: { type: "Identifier", name: "rootPart" },
						property: { type: "Identifier", name: "props" }
					}
				},
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "className" },
					value: { type: "Literal", value: "p-2" }
				}
			]
		})
		mergePartVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "button" },
			attributes: [
				{
					type: "JSXSpreadAttribute",
					argument: {
						type: "CallExpression",
						callee: { type: "Identifier", name: "mergeUiSdkPartProps" },
						arguments: []
					}
				},
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "onClick" }
				},
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "ref" }
				}
			]
		})
		mergePartVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "button" },
			attributes: [
				{
					type: "JSXSpreadAttribute",
					argument: {
						type: "CallExpression",
						callee: { type: "Identifier", name: "mergeUiSdkPartProps" },
						arguments: []
					}
				},
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "ref" }
				}
			]
		})
		expect(mergePartReports).toHaveLength(2)
		expect(mergePartReports[0]).toContain("mergeUiSdkPartProps")
		expect(mergePartReports[1]).toContain("sibling JSX attributes")
	})

	it("unregisters both select and reInit listeners on Carousel unmount", async () => {
		await withJsdom(async (dom) => {
			let onSpy: ReturnType<typeof vi.spyOn> | undefined
			let offSpy: ReturnType<typeof vi.spyOn> | undefined
			const setApi = (api: CarouselApi) => {
				if (!api) {
					return
				}
				onSpy = vi.spyOn(api, "on")
				offSpy = vi.spyOn(api, "off")
			}

			const container = dom.window.document.createElement("div")
			dom.window.document.body.appendChild(container)
			const root = createRoot(container)

			await React.act(async () => {
				root.render(
					<Carousel setApi={setApi}>
						<CarouselContent>
							<CarouselItem>Slide 1</CarouselItem>
							<CarouselItem>Slide 2</CarouselItem>
						</CarouselContent>
					</Carousel>
				)
			})

			expect(onSpy).toBeDefined()
			expect(onSpy).toHaveBeenCalledWith("reInit", expect.any(Function))
			expect(onSpy).toHaveBeenCalledWith("select", expect.any(Function))

			await React.act(async () => {
				root.unmount()
			})

			expect(offSpy).toBeDefined()
			expect(offSpy).toHaveBeenCalledWith("select", expect.any(Function))
			expect(offSpy).toHaveBeenCalledWith("reInit", expect.any(Function))
		})
	})

	it("gives ColorPicker input[type=color] an accessible name and keeps BreadcrumbPage and Pagination ARIA semantics clean", async () => {
		await withJsdom(async (dom) => {
			vi.resetModules()
			const FreshReact = await import("react")
			const { createRoot: createFreshRoot } = await import("react-dom/client")
			const { ColorPicker: FreshColorPicker } = await import("../src/components/color-picker")

			const container = dom.window.document.createElement("div")
			dom.window.document.body.appendChild(container)
			const root = createFreshRoot(container)

			await FreshReact.act(async () => {
				root.render(
					FreshReact.createElement(FreshColorPicker, {
						defaultValue: "#3b82f6",
						container
					})
				)
			})

			const trigger = container.querySelector("button")
			expect(trigger).not.toBeNull()
			if (trigger !== null) {
				await FreshReact.act(async () => {
					trigger.click()
					await new Promise((resolve) => setTimeout(resolve, 20))
				})
			}

			const colorInput =
				dom.window.document.body.querySelector<HTMLInputElement>('input[type="color"]')
			expect(colorInput).not.toBeNull()
			expect(colorInput?.getAttribute("aria-label")).toBe("Choose color")
			expect(colorInput?.closest("label")?.textContent).toContain("Choose color")

			await FreshReact.act(async () => {
				root.unmount()
			})
		})

		const navHtml = renderToStaticMarkup(
			<div>
				<Breadcrumb>
					<BreadcrumbList>
						<BreadcrumbItem>
							<BreadcrumbLink href="/">Home</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbItem>
							<BreadcrumbPage>Lesson</BreadcrumbPage>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
				<Pagination>
					<PaginationContent>
						<PaginationItem>
							<PaginationLink href="#1" isActive>
								1
							</PaginationLink>
						</PaginationItem>
					</PaginationContent>
				</Pagination>
			</div>
		)
		expect(navHtml).toContain('aria-current="page"')
		expect(navHtml).not.toContain('role="link"')
		expect(navHtml).not.toContain('aria-disabled="true"')
		expect(navHtml).not.toContain('role="navigation"')
	})

	it("supports focus and Enter/Space keyboard activation on ScheduleMonthGrid gridcells", async () => {
		await withJsdom(async (dom) => {
			const monthRange = getMonthGridRange("2026-11-18", false)
			const onCreateOnDate = vi.fn()
			const onSelectDate = vi.fn()

			const container = dom.window.document.createElement("div")
			dom.window.document.body.appendChild(container)
			const root = createRoot(container)

			await React.act(async () => {
				root.render(
					<ScheduleMonthGrid
						monthYear={monthRange.monthYear}
						monthIndex={monthRange.monthIndex}
						dates={monthRange.dates}
						weekdayHeaders={["T2", "T3", "T4", "T5", "T6", "T7", "CN"]}
						occurrences={[]}
						todayIsoDate="2026-11-20"
						selectedDate="2026-11-18"
						locale="vi"
						copy={{
							gridAriaLabel: "Monthly timetable",
							moreEventsFormat: (count) => `+${count} more`,
							createOnDateAria: (dateLabel) => `Add on ${dateLabel}`,
							openDayAria: (dateLabel) => `Open ${dateLabel}`
						}}
						onSelectDate={onSelectDate}
						onCreateOnDate={onCreateOnDate}
						onSelectOccurrence={vi.fn()}
					/>
				)
			})

			const selectedCell = container.querySelector<HTMLElement>(
				'[data-slot="schedule-month-cell"][data-date="2026-11-18"]'
			)
			const unselectedCell = container.querySelector<HTMLElement>(
				'[data-slot="schedule-month-cell"][data-date="2026-11-20"]'
			)
			expect(selectedCell?.getAttribute("tabindex")).toBe("0")
			expect(unselectedCell?.getAttribute("tabindex")).toBe("-1")

			if (selectedCell !== null) {
				selectedCell.focus()
				expect(dom.window.document.activeElement).toBe(selectedCell)
				await React.act(async () => {
					selectedCell.dispatchEvent(
						new dom.window.KeyboardEvent("keydown", {
							key: "Enter",
							bubbles: true,
							cancelable: true
						})
					)
					selectedCell.dispatchEvent(
						new dom.window.KeyboardEvent("keydown", {
							key: " ",
							bubbles: true,
							cancelable: true
						})
					)
				})
			}
			expect(onCreateOnDate).toHaveBeenCalledTimes(2)
			expect(onCreateOnDate).toHaveBeenNthCalledWith(1, "2026-11-18")
			expect(onCreateOnDate).toHaveBeenNthCalledWith(2, "2026-11-18")

			const dayBtn = selectedCell?.querySelector<HTMLButtonElement>(
				'[data-slot="schedule-month-day-btn"]'
			)
			expect(dayBtn).not.toBeNull()
			if (dayBtn !== null && dayBtn !== undefined) {
				await React.act(async () => {
					dayBtn.dispatchEvent(
						new dom.window.KeyboardEvent("keydown", {
							key: "Enter",
							bubbles: true,
							cancelable: true
						})
					)
				})
			}
			expect(onCreateOnDate).toHaveBeenCalledTimes(2)

			await React.act(async () => {
				root.unmount()
			})
		})
	})

	it("cancels prior copy-reset timeout on rapid re-clicks and clears timers on unmount in CopyButton and Empty", async () => {
		await withJsdom(async (dom) => {
			vi.useFakeTimers()
			const writeText = vi.fn().mockResolvedValue(undefined)
			Object.defineProperty(dom.window.navigator, "clipboard", {
				configurable: true,
				value: { writeText }
			})
			Object.defineProperty(globalThis.navigator, "clipboard", {
				configurable: true,
				value: { writeText }
			})

			const container = dom.window.document.createElement("div")
			dom.window.document.body.appendChild(container)
			const root = createRoot(container)
			const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})

			try {
				await React.act(async () => {
					root.render(
						<div>
							<CopyButton value="alpha" timeout={1000} />
							<ClipboardText value="beta" />
							<Empty title="Empty" commandLine="pnpm lint" />
						</div>
					)
				})

				const copyBtn = container.querySelector<HTMLButtonElement>('[data-slot="copy-button"]')!
				const emptyCopyBtn = container.querySelector<HTMLButtonElement>(
					'[data-slot="empty-copy-button"]'
				)!

				await React.act(async () => {
					copyBtn.click()
					await Promise.resolve()
				})
				expect(copyBtn.getAttribute("aria-label")).toBe("Copied")

				// Advance 700ms (< 1000ms), then re-click rapidly
				vi.advanceTimersByTime(700)
				await React.act(async () => {
					copyBtn.click()
					await Promise.resolve()
				})

				// At +500ms after 2nd click (1200ms after 1st), it MUST still be "Copied"
				await React.act(async () => {
					vi.advanceTimersByTime(500)
				})
				expect(copyBtn.getAttribute("aria-label")).toBe("Copied")

				// At +500ms more (1000ms after 2nd click), it resets
				await React.act(async () => {
					vi.advanceTimersByTime(500)
				})
				expect(copyBtn.getAttribute("aria-label")).toBe("Copy to clipboard")

				// Empty rapid re-clicks & unmount cleanup
				await React.act(async () => {
					emptyCopyBtn.click()
					await Promise.resolve()
				})
				expect(emptyCopyBtn.getAttribute("aria-label")).toBe("Copied")
				vi.advanceTimersByTime(1500)
				await React.act(async () => {
					emptyCopyBtn.click()
					await Promise.resolve()
				})
				await React.act(async () => {
					vi.advanceTimersByTime(1000)
				})
				expect(emptyCopyBtn.getAttribute("aria-label")).toBe("Copied")

				await React.act(async () => {
					root.unmount()
				})
				await React.act(async () => {
					vi.advanceTimersByTime(5000)
				})
				expect(errorSpy).not.toHaveBeenCalled()
			} finally {
				errorSpy.mockRestore()
				vi.useRealTimers()
			}
		})
	})
})
