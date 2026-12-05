// @vitest-environment jsdom
import { markdown as markdownLang } from "@codemirror/lang-markdown"
import { EditorSelection, EditorState } from "@codemirror/state"
import { EditorView } from "@codemirror/view"
import { cleanup, fireEvent, render } from "@testing-library/react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeAll, describe, expect, it } from "vite-plus/test"
import { ComarkMarkdownRenderer } from "../src/stem/ComarkMarkdownRenderer"
import { LinkPreviewCard } from "../src/stem/LinkPreviewCard"
import { StemMarkdownRenderer } from "../src/stem/StemMarkdownRenderer"
import { setHighlightedBlockRangeEffect, stemLivePreview } from "../src/stem/stem-live-preview"

beforeAll(() => {
	if (
		globalThis.Range !== undefined &&
		globalThis.Range.prototype.getBoundingClientRect === undefined
	) {
		globalThis.Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 0, 16)
	}
})

afterEach(() => {
	cleanup()
	document.body.innerHTML = ""
})

describe("LinkPreviewCard", () => {
	it("renders a valid HTTPS bookmark card with title, description, site, hostname, image, favicon, and safe link attributes", () => {
		const { container } = render(
			<LinkPreviewCard
				metadata={{
					url: "https://docs.example.com/calculus/derivatives",
					title: "Derivatives Reference",
					description: "Clear visual explanations of limits and derivatives.",
					siteName: "Example Docs",
					imageUrl: "https://cdn.example.com/og-derivatives.png",
					faviconUrl: "https://docs.example.com/favicon.ico"
				}}
			/>
		)

		const card = container.querySelector('[data-slot="link-preview-card"]')
		expect(card).not.toBeNull()
		expect(card?.tagName).toBe("A")
		expect(card?.getAttribute("href")).toBe("https://docs.example.com/calculus/derivatives")
		expect(card?.getAttribute("target")).toBe("_blank")
		expect(card?.getAttribute("rel")).toBe("noopener noreferrer")
		expect(card?.textContent).toContain("Derivatives Reference")
		expect(card?.textContent).toContain("Clear visual explanations of limits and derivatives.")
		expect(card?.textContent).toContain("Example Docs")
		expect(card?.textContent).toContain("docs.example.com/calculus/derivatives")

		const imgs = Array.from(container.querySelectorAll("img"))
		expect(imgs).toHaveLength(2)
		expect(imgs[0]?.getAttribute("src")).toBe("https://docs.example.com/favicon.ico")
		expect(imgs[1]?.getAttribute("src")).toBe("https://cdn.example.com/og-derivatives.png")
	})

	it("returns null for javascript:, http://, and loopback/private URLs", () => {
		for (const badUrl of [
			"javascript:alert(1)",
			"http://example.com/insecure",
			"http://127.0.0.1/secret",
			"https://127.0.0.1/secret",
			"https://localhost/admin"
		]) {
			const html = renderToStaticMarkup(
				<LinkPreviewCard
					metadata={{
						url: badUrl,
						title: "Blocked"
					}}
				/>
			)
			expect(html).toBe("")
		}
	})

	it("strips private or non-HTTPS imageUrl and faviconUrl while still rendering the valid card", () => {
		const { container } = render(
			<LinkPreviewCard
				metadata={{
					url: "https://example.com/physics",
					title: "",
					imageUrl: "https://127.0.0.1/internal.png",
					faviconUrl: "http://example.com/favicon.ico"
				}}
			/>
		)

		const card = container.querySelector('[data-slot="link-preview-card"]')
		expect(card).not.toBeNull()
		expect(card?.textContent).toContain("example.com")
		expect(container.querySelectorAll("img")).toHaveLength(0)
	})

	it("recovers favicon and image rendering when URL props change after an image error", () => {
		const { container, rerender } = render(
			<LinkPreviewCard
				metadata={{
					url: "https://example.com/post-1",
					title: "First Post",
					imageUrl: "https://cdn.example.com/broken-1.png",
					faviconUrl: "https://example.com/broken-favicon-1.ico"
				}}
			/>
		)

		const initialImgs = Array.from(container.querySelectorAll("img"))
		expect(initialImgs).toHaveLength(2)
		for (const img of initialImgs) {
			fireEvent.error(img)
		}
		expect(container.querySelectorAll("img")).toHaveLength(0)

		rerender(
			<LinkPreviewCard
				metadata={{
					url: "https://example.com/post-2",
					title: "Second Post",
					imageUrl: "https://cdn.example.com/valid-2.png",
					faviconUrl: "https://example.com/valid-favicon-2.ico"
				}}
			/>
		)

		const recoveredImgs = Array.from(container.querySelectorAll("img"))
		expect(recoveredImgs).toHaveLength(2)
		expect(recoveredImgs[0]?.getAttribute("src")).toBe("https://example.com/valid-favicon-2.ico")
		expect(recoveredImgs[1]?.getAttribute("src")).toBe("https://cdn.example.com/valid-2.png")
	})
})

describe("ComarkMarkdownRenderer link previews and inline code", () => {
	it("renders ::link-preview directives as LinkPreviewCard and strips malicious or private URLs", () => {
		const markdown = [
			'::link-preview{url="https://example.com/guide" title="Study Guide" description="Key equations" site="Example" image="https://example.com/cover.png" favicon="https://example.com/favicon.ico"}',
			"::",
			"",
			'::link-preview{url="javascript:alert(1)" title="XSS"}',
			"::",
			"",
			'::link-preview{url="https://example.com/safe" title="Safe Card" image="https://127.0.0.1/x.png" favicon="https://127.0.0.1/f.ico"}',
			"::"
		].join("\n")

		const { container } = render(<ComarkMarkdownRenderer markdown={markdown} />)
		const cards = Array.from(container.querySelectorAll('[data-slot="link-preview-card"]'))
		expect(cards).toHaveLength(2)

		expect(cards[0]?.getAttribute("href")).toBe("https://example.com/guide")
		expect(cards[0]?.textContent).toContain("Study Guide")
		expect(cards[0]?.textContent).toContain("Key equations")
		expect(cards[0]?.querySelectorAll("img")).toHaveLength(2)

		expect(cards[1]?.getAttribute("href")).toBe("https://example.com/safe")
		expect(cards[1]?.textContent).toContain("Safe Card")
		expect(cards[1]?.querySelectorAll("img")).toHaveLength(0)
		expect(container.innerHTML).not.toContain("javascript:")
		expect(container.innerHTML).not.toContain("127.0.0.1")

		// Supports siteName/imageUrl/faviconUrl aliases and tabular-nums on math displays
		const aliasMd = [
			'::link-preview{url="https://example.org/alias" title="Alias Card" siteName="Org Alias" imageUrl="https://example.org/og.png" faviconUrl="https://example.org/fav.ico"}',
			"::",
			"",
			"Equation $x^2 + 1 = 0$."
		].join("\n")
		const aliasRendered = render(<ComarkMarkdownRenderer markdown={aliasMd} />)
		const aliasCard = aliasRendered.container.querySelector('[data-slot="link-preview-card"]')
		expect(aliasCard?.textContent).toContain("Org Alias")
		expect(aliasCard?.querySelectorAll("img")).toHaveLength(2)
		const comarkMath = aliasRendered.container.querySelector('[data-comark-math="inline"]')
		expect(comarkMath?.className).toContain("tabular-nums")

		// Streaming mode in StemMarkdownRenderer must not unfurl ::link-preview inside code fences
		const streamingMd = [
			"```markdown",
			'::link-preview{url="https://example.com/inside-fence" title="Inside Fence"}',
			"::",
			"```"
		].join("\n")
		const streamRendered = render(
			<StemMarkdownRenderer markdown={streamingMd} isStreaming={true} />
		)
		expect(streamRendered.container.querySelector('[data-slot="link-preview-card"]')).toBeNull()
		expect(streamRendered.container.textContent).toContain("example.com/inside-fence")
	})

	it("renders inline backticks with font-mono and resets code pill styles inside pre blocks", () => {
		const markdown = [
			"Use `const x = 1` and **`foo`** inline.",
			"",
			"```",
			"plain block code",
			"```"
		].join("\n")

		const { container } = render(<ComarkMarkdownRenderer markdown={markdown} />)
		const codes = Array.from(container.querySelectorAll("code"))
		expect(codes.length).toBeGreaterThanOrEqual(2)
		const inlineCode = codes.find((el) => el.textContent === "const x = 1")
		expect(inlineCode).toBeDefined()
		expect(inlineCode?.className).toContain("font-mono")
		expect(inlineCode?.className).toContain("[pre_&]:bg-transparent")

		const boldCode = container.querySelector("strong code")
		expect(boldCode?.textContent).toBe("foo")
		expect(boldCode?.className).toContain("font-mono")
	})
})

describe("StemMarkdownRenderer link previews and monospace backticks", () => {
	it("renders single-backtick, double-backtick, and backticks nested inside bold/italic in font-mono", () => {
		const html = renderToStaticMarkup(
			<StemMarkdownRenderer markdown="Try `foo`, ``a`b``, **`bar`**, and *see `baz`*." />
		)

		const host = document.createElement("div")
		host.innerHTML = html
		const codes = Array.from(host.querySelectorAll("code"))
		expect(codes.map((el) => el.textContent)).toEqual(["foo", "a`b", "bar", "baz"])
		for (const codeEl of codes) {
			expect(codeEl.className).toContain("font-mono")
		}
		expect(host.querySelector("strong code")?.textContent).toBe("bar")
		expect(host.querySelector("em code")?.textContent).toBe("baz")
	})

	it("renders ::link-preview blocks in both default mode and streaming prose segmentation mode", () => {
		const markdown = [
			"Reference:",
			'::link-preview{url="https://example.com/guide" title="Guide" description="Walkthrough"}',
			"::",
			"Inline `code` stays intact."
		].join("\n")

		const defaultHtml = renderToStaticMarkup(<StemMarkdownRenderer markdown={markdown} />)
		expect(defaultHtml).toContain('data-slot="link-preview-card"')
		expect(defaultHtml).toContain("https://example.com/guide")
		expect(defaultHtml).toContain("Guide")

		const streamingHtml = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={markdown} isStreaming={true} />
		)
		expect(streamingHtml).toContain('data-slot="link-preview-card"')
		expect(streamingHtml).toContain("https://example.com/guide")
		expect(streamingHtml).toContain("Guide")
		expect(streamingHtml).toContain("font-mono")

		const singleLineStreamingHtml = renderToStaticMarkup(
			<StemMarkdownRenderer
				markdown={'::link-preview{url="https://example.com/single" title="Single Line"}'}
				isStreaming={true}
			/>
		)
		expect(singleLineStreamingHtml).toContain('data-slot="link-preview-card"')
		expect(singleLineStreamingHtml).toContain("Single Line")
	})
})

describe("CodeMirror stemLivePreview: layout-stable Write mode, monospace code blocks, and block highlights", () => {
	function mountEditor(
		doc: string,
		options?: {
			readonly cursor?: number
			readonly withMarkdownLang?: boolean
		}
	): EditorView {
		const parent = document.createElement("div")
		document.body.appendChild(parent)
		const extensions =
			options?.withMarkdownLang === true ? [markdownLang(), stemLivePreview()] : [stemLivePreview()]
		const state = EditorState.create({
			doc,
			selection: EditorSelection.cursor(options?.cursor ?? 0),
			extensions
		})
		return new EditorView({ state, parent })
	}

	it("synchronously decorates inline backticks with .cm-inline-code while keeping layout identical across active and inactive lines", () => {
		const doc = [
			"Run `const x = 1` now",
			"Bold **`x`** here",
			"# Title `code`",
			"Double ``a`b`` span",
			"```ts",
			"const insideFence = `ignored`",
			"```"
		].join("\n")

		const view = mountEditor(doc)
		try {
			const codeSpans = Array.from(view.dom.querySelectorAll(".cm-inline-code"))
			expect(codeSpans.map((el) => el.textContent)).toEqual([
				"`const x = 1`",
				"`x`",
				"`code`",
				"``a`b``"
			])

			view.focus()
			view.contentDOM.dispatchEvent(new FocusEvent("focus"))
			view.dispatch({ selection: EditorSelection.cursor(5) })

			const activeLineSpans = Array.from(view.dom.querySelectorAll(".cm-inline-code"))
			expect(activeLineSpans.map((el) => el.textContent)).toEqual([
				"`const x = 1`",
				"`x`",
				"`code`",
				"``a`b``"
			])
		} finally {
			view.destroy()
		}
	})

	it("synchronously decorates fenced code blocks with .cm-code-line and does not duplicate .cm-inline-code with @codemirror/lang-markdown", () => {
		const plainView = mountEditor(["Intro", "```", "12345", "```"].join("\n"))
		try {
			const codeLines = Array.from(plainView.dom.querySelectorAll(".cm-code-line"))
			expect(codeLines.map((el) => el.textContent)).toEqual(["```", "12345", "```"])
		} finally {
			plainView.destroy()
		}

		const mdView = mountEditor("Hello `alpha` and **`beta`**", {
			withMarkdownLang: true
		})
		try {
			const codeSpans = Array.from(mdView.dom.querySelectorAll(".cm-inline-code"))
			expect(codeSpans.map((el) => el.textContent)).toEqual(["`alpha`", "`beta`"])
		} finally {
			mdView.destroy()
		}
	})

	it("keeps inline math, display math, and ::link-preview layout-stable in Write mode with zero replace-widget jumps", () => {
		const doc = [
			"Avogadro $6.022 \\times 10^{23}$ and **1 mol**",
			"$$",
			"x^2 + 1",
			"$$",
			'::link-preview{url="https://example.com/guide" title="Guide" description="Step by step" site="Example"}',
			"::",
			"Trailing line"
		].join("\n")

		const view = mountEditor(doc, { cursor: 0 })
		try {
			expect(view.dom.querySelector(".cm-stem-math-inline")).toBeNull()
			expect(view.dom.querySelector(".cm-stem-math-block")).toBeNull()
			expect(view.dom.querySelector(".cm-link-preview-card")).toBeNull()

			const mathSources = Array.from(view.dom.querySelectorAll(".cm-stem-math-source"))
			expect(mathSources.length).toBeGreaterThanOrEqual(2)
			expect(mathSources.map((el) => el.textContent).join("\n")).toContain(
				"$6.022 \\times 10^{23}$"
			)

			const codeLines = Array.from(view.dom.querySelectorAll(".cm-code-line"))
			expect(codeLines.map((el) => el.textContent)).toEqual([
				'::link-preview{url="https://example.com/guide" title="Guide" description="Step by step" site="Example"}',
				"::"
			])

			// Clicking or moving cursor into math leaves doc text & layout untouched
			view.dispatch({ selection: EditorSelection.cursor(14) })
			expect(view.dom.querySelector(".cm-stem-math-inline")).toBeNull()
			expect(view.dom.textContent).toContain("$6.022 \\times 10^{23}$")
		} finally {
			view.destroy()
		}
	})

	it("applies .cm-block-highlight and .cm-block-dragging via setHighlightedBlockRangeEffect and clears on doc change", () => {
		const doc = ["Line 1", "Line 2", "Line 3", "Line 4"].join("\n")
		const view = mountEditor(doc)
		try {
			view.dispatch({
				effects: setHighlightedBlockRangeEffect.of({
					fromLine: 2,
					toLine: 3,
					mode: "menu"
				})
			})
			expect(view.dom.querySelectorAll(".cm-block-highlight")).toHaveLength(2)
			expect(view.dom.querySelectorAll(".cm-block-dragging")).toHaveLength(0)

			view.dispatch({
				effects: setHighlightedBlockRangeEffect.of({
					fromLine: 1,
					toLine: 99,
					mode: "dragging"
				})
			})
			expect(view.dom.querySelectorAll(".cm-block-highlight")).toHaveLength(0)
			expect(view.dom.querySelectorAll(".cm-block-dragging")).toHaveLength(4)

			// Document change clears highlight automatically when no new effect is present
			view.dispatch({
				changes: { from: 0, to: 0, insert: "X" }
			})
			expect(view.dom.querySelectorAll(".cm-block-dragging")).toHaveLength(0)
			expect(view.dom.querySelectorAll(".cm-block-highlight")).toHaveLength(0)
		} finally {
			view.destroy()
		}
	})

	it("treats single-line ```code``` as inline code rather than full-line fenced blocks and supports ~~~ fences", () => {
		const inlineFenceView = mountEditor("Run ```npm test``` locally")
		try {
			expect(inlineFenceView.dom.querySelectorAll(".cm-code-line")).toHaveLength(0)
			expect(inlineFenceView.dom.querySelectorAll(".cm-inline-code").length).toBeGreaterThanOrEqual(
				1
			)
		} finally {
			inlineFenceView.destroy()
		}

		const tildeView = mountEditor(["Intro", "~~~ts", "const a = 1", "~~~", "Outro"].join("\n"))
		try {
			const codeLines = Array.from(tildeView.dom.querySelectorAll(".cm-code-line"))
			expect(codeLines.map((el) => el.textContent)).toEqual(["~~~ts", "const a = 1", "~~~"])
		} finally {
			tildeView.destroy()
		}
	})
})
