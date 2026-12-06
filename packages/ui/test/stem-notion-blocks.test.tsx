// @vitest-environment jsdom
import type { LinkPreviewMetadata } from "@ahademy/domain"
import { undo } from "@codemirror/commands"
import { EditorSelection } from "@codemirror/state"
import { EditorView } from "@codemirror/view"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { afterEach, beforeAll, describe, expect, it, vi } from "vite-plus/test"
import { StemMarkdownEditor } from "../src/editor"
import {
	resolveSlashBlockLabel,
	resolveStemEditorBlockCopy
} from "../src/stem/StemEditorBlockLayer"
import { STEM_MATH_COMMANDS } from "../src/stem/stem-math-catalog"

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

function getEditorView(container: HTMLElement): EditorView {
	const cmRoot = container.querySelector(".cm-editor")
	expect(cmRoot).not.toBeNull()
	const view = cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
	if (view === null) {
		throw new Error("Expected mounted CodeMirror EditorView")
	}
	return view
}

function findBlockMenuOption(label: string): HTMLElement {
	const menu = document.querySelector<HTMLElement>('[data-testid="stem-block-action-menu"]')
	if (menu === null) {
		throw new Error("Expected [data-testid='stem-block-action-menu'] to be open")
	}
	const options = Array.from(menu.querySelectorAll<HTMLElement>('[role="option"]'))
	const matched = options.find((option) => {
		const primarySpan = option.querySelector("span.truncate")
		if (primarySpan !== null && primarySpan.textContent === label) {
			return true
		}
		return option.textContent?.includes(label) ?? false
	})
	if (matched === undefined) {
		throw new Error(
			`Could not find option "${label}" in block action menu. Available: ${options.map((o) => o.textContent).join(", ")}`
		)
	}
	return matched
}

function dispatchPasteEvent(target: HTMLElement, plainText: string): void {
	const pasteEvent = new Event("paste", { bubbles: true, cancelable: true })
	Object.defineProperty(pasteEvent, "clipboardData", {
		value: {
			getData: (type: string) => (type === "text/plain" ? plainText : "")
		}
	})
	target.dispatchEvent(pasteEvent)
}

describe("StemMarkdownEditor Notion-style block gutter, actions, drag reorder, and link previews", () => {
	it("renders block gutter buttons and gutter class for document and composer variants, and hides them for inline and readOnly", () => {
		const docRender = render(
			<StemMarkdownEditor
				docId="gutter-doc"
				variant="document"
				value="First paragraph"
				onChange={() => {}}
			/>
		)
		expect(docRender.container.querySelector('[data-slot="stem-block-add-btn"]')).not.toBeNull()
		expect(docRender.container.querySelector('[data-slot="stem-block-drag-handle"]')).not.toBeNull()
		expect(
			docRender.container
				.querySelector(".cm-editor")
				?.classList.contains("cm-stem-block-gutter-enabled")
		).toBe(true)
		docRender.unmount()

		const composerRender = render(
			<StemMarkdownEditor
				docId="gutter-composer"
				variant="composer"
				value="Composer paragraph"
				onChange={() => {}}
			/>
		)
		expect(
			composerRender.container.querySelector('[data-slot="stem-block-add-btn"]')
		).not.toBeNull()
		expect(
			composerRender.container.querySelector('[data-slot="stem-block-drag-handle"]')
		).not.toBeNull()
		expect(
			composerRender.container
				.querySelector(".cm-editor")
				?.classList.contains("cm-stem-block-gutter-enabled")
		).toBe(true)
		composerRender.unmount()

		const inlineRender = render(
			<StemMarkdownEditor
				docId="gutter-inline"
				variant="inline"
				value="Inline formula"
				onChange={() => {}}
			/>
		)
		expect(inlineRender.container.querySelector('[data-slot="stem-block-add-btn"]')).toBeNull()
		expect(inlineRender.container.querySelector('[data-slot="stem-block-drag-handle"]')).toBeNull()
		expect(
			inlineRender.container
				.querySelector(".cm-editor")
				?.classList.contains("cm-stem-block-gutter-enabled")
		).toBe(false)
		inlineRender.unmount()

		const readOnlyRender = render(
			<StemMarkdownEditor
				docId="gutter-readonly"
				variant="document"
				readOnly
				value="Read only paragraph"
				onChange={() => {}}
			/>
		)
		expect(readOnlyRender.container.querySelector('[data-slot="stem-block-add-btn"]')).toBeNull()
		expect(
			readOnlyRender.container.querySelector('[data-slot="stem-block-drag-handle"]')
		).toBeNull()
		expect(
			readOnlyRender.container
				.querySelector(".cm-editor")
				?.classList.contains("cm-stem-block-gutter-enabled")
		).toBe(false)
	})

	it("inserts an empty block below with '/' when clicking + and opens the slash block autocomplete", async () => {
		let latestValue = "Alpha block\n\nBeta block"
		const rendered = render(
			<StemMarkdownEditor
				docId="gutter-add"
				variant="document"
				value={latestValue}
				onChange={(next) => {
					latestValue = next
				}}
			/>
		)
		const view = getEditorView(rendered.container)
		view.dispatch({ selection: EditorSelection.cursor(2) })

		const addBtn = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-block-add-btn"]'
		)
		expect(addBtn).not.toBeNull()
		if (addBtn !== null) {
			fireEvent.click(addBtn)
		}

		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("Alpha block\n\n/\n\nBeta block")
		})
		expect(latestValue).toBe("Alpha block\n\n/\n\nBeta block")

		await waitFor(() => {
			expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).not.toBeNull()
		})
	})

	it("opens Block Action Menu with .cm-block-highlight on both click and right-click of the drag handle, while right-clicking prose still opens the math context menu", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="gutter-menu-triggers"
				variant="document"
				value={"First block\n\nSecond block"}
				onChange={() => {}}
			/>
		)
		const view = getEditorView(rendered.container)
		view.dispatch({ selection: EditorSelection.cursor(0) })

		const dragHandle = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-block-drag-handle"]'
		)
		expect(dragHandle).not.toBeNull()
		if (dragHandle === null) {
			return
		}

		// Full browser left-click sequence (pointerdown -> pointerup -> microtask -> click) keeps menu open
		fireEvent.pointerDown(dragHandle, { button: 0, clientX: 30, clientY: 30 })
		fireEvent.pointerUp(window, { button: 0, clientX: 30, clientY: 30 })
		await Promise.resolve()
		fireEvent.click(dragHandle)
		await waitFor(() => {
			expect(document.querySelector('[data-testid="stem-block-action-menu"]')).not.toBeNull()
			expect(view.dom.querySelectorAll(".cm-block-highlight")).toHaveLength(1)
		})

		// Second full left-click toggles menu closed and clears highlight
		fireEvent.pointerDown(dragHandle, { button: 0, clientX: 30, clientY: 30 })
		fireEvent.pointerUp(window, { button: 0, clientX: 30, clientY: 30 })
		await Promise.resolve()
		fireEvent.click(dragHandle)
		await waitFor(() => {
			expect(document.querySelector('[data-testid="stem-block-action-menu"]')).toBeNull()
			expect(view.dom.querySelectorAll(".cm-block-highlight")).toHaveLength(0)
		})

		// Right-clicking drag handle opens Block Action Menu (NOT math context menu)
		fireEvent.contextMenu(dragHandle, { clientX: 60, clientY: 80 })
		await waitFor(() => {
			expect(document.querySelector('[data-testid="stem-block-action-menu"]')).not.toBeNull()
			expect(document.querySelector('[data-testid="stem-editor-context-menu"]')).toBeNull()
			expect(view.dom.querySelectorAll(".cm-block-highlight")).toHaveLength(1)
		})

		// Right-clicking inside prose STILL opens existing math context menu
		fireEvent.contextMenu(view.contentDOM, { clientX: 180, clientY: 90 })
		await waitFor(() => {
			expect(document.querySelector('[data-testid="stem-editor-context-menu"]')).not.toBeNull()
			expect(document.querySelector('[data-testid="stem-block-action-menu"]')).toBeNull()
		})
	})

	it("executes Duplicate, Move down, Move up, Turn into Heading 2, and Delete as single undoable transactions", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="gutter-actions"
				variant="document"
				value={"First block\n\nSecond block"}
				onChange={() => {}}
			/>
		)
		const view = getEditorView(rendered.container)
		const dragHandle = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-block-drag-handle"]'
		)
		expect(dragHandle).not.toBeNull()
		if (dragHandle === null) {
			return
		}

		const openMenuOnBlockAtPos = async (pos: number) => {
			view.dispatch({ selection: EditorSelection.cursor(pos) })
			fireEvent.click(dragHandle)
			await waitFor(() => {
				expect(document.querySelector('[data-testid="stem-block-action-menu"]')).not.toBeNull()
			})
		}

		// 1. Duplicate first block -> single undo restores
		await openMenuOnBlockAtPos(0)
		fireEvent.click(findBlockMenuOption("Duplicate"))
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("First block\n\nFirst block\n\nSecond block")
		})
		undo(view)
		expect(view.state.doc.toString()).toBe("First block\n\nSecond block")

		// 2. Move down first block -> single undo restores
		await openMenuOnBlockAtPos(0)
		fireEvent.click(findBlockMenuOption("Move down"))
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("Second block\n\nFirst block")
		})
		undo(view)
		expect(view.state.doc.toString()).toBe("First block\n\nSecond block")

		// 3. Move up second block -> single undo restores
		await openMenuOnBlockAtPos("First block\n\n".length + 2)
		fireEvent.click(findBlockMenuOption("Move up"))
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("Second block\n\nFirst block")
		})
		undo(view)
		expect(view.state.doc.toString()).toBe("First block\n\nSecond block")

		// 4. Turn into Heading 2 -> single undo restores
		await openMenuOnBlockAtPos(0)
		fireEvent.click(findBlockMenuOption("Heading 2"))
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("## First block\n\nSecond block")
		})
		undo(view)
		expect(view.state.doc.toString()).toBe("First block\n\nSecond block")

		// 5. Delete first block -> single undo restores
		await openMenuOnBlockAtPos(0)
		fireEvent.click(findBlockMenuOption("Delete"))
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("Second block")
		})
		undo(view)
		expect(view.state.doc.toString()).toBe("First block\n\nSecond block")
	})

	it("supports pointer drag-to-reorder with floating Notion drag ghost card, drop indicator, selection lock, and Escape cancellation", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="gutter-drag"
				variant="document"
				value={"Block A\n\nBlock B\n\nBlock C"}
				onChange={() => {}}
			/>
		)
		const view = getEditorView(rendered.container)
		view.dispatch({ selection: EditorSelection.cursor(0) })

		const dragHandle = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-block-drag-handle"]'
		)
		expect(dragHandle).not.toBeNull()
		if (dragHandle === null) {
			return
		}
		expect(dragHandle.getAttribute("draggable")).toBe("false")

		// Primary mousedown on drag handle is prevented so text selection never starts
		const mouseDownAllowed = fireEvent.mouseDown(dragHandle, {
			button: 0,
			clientX: 20,
			clientY: 16
		})
		expect(mouseDownAllowed).toBe(false)

		// Start drag and cancel via Escape -> ghost + drop indicator appear, selection locked, then clean cancel
		fireEvent.pointerDown(dragHandle, { button: 0, clientX: 20, clientY: 16 })
		fireEvent.pointerMove(window, { clientX: 30, clientY: 220 })
		await waitFor(() => {
			expect(view.dom.querySelectorAll(".cm-block-dragging").length).toBeGreaterThan(0)
			expect(
				rendered.container.querySelector('[data-slot="stem-block-drop-indicator"]')
			).not.toBeNull()
			const ghost = document.querySelector<HTMLElement>('[data-slot="stem-block-drag-ghost"]')
			expect(ghost).not.toBeNull()
			expect(ghost?.textContent).toContain("Block A")
			expect(ghost?.style.transform).toContain("translate3d(")
			expect(ghost?.className).toContain("opacity-75")
			expect(ghost?.className).not.toContain("blur")
			expect(ghost?.className).not.toContain("border-primary-border")
			expect(ghost?.className).not.toContain("elevate")
			expect(ghost?.querySelector("svg")).toBeNull()
			expect(document.body.style.userSelect).toBe("none")
		})
		fireEvent.keyDown(window, { key: "Escape" })
		await waitFor(() => {
			expect(view.dom.querySelectorAll(".cm-block-dragging")).toHaveLength(0)
			expect(rendered.container.querySelector('[data-slot="stem-block-drop-indicator"]')).toBeNull()
			expect(document.querySelector('[data-slot="stem-block-drag-ghost"]')).toBeNull()
			expect(document.body.style.userSelect).toBe("")
		})
		expect(view.state.doc.toString()).toBe("Block A\n\nBlock B\n\nBlock C")

		// Drag Block A past Block C and drop -> single undoable reorder
		fireEvent.pointerDown(dragHandle, { button: 0, clientX: 20, clientY: 16 })
		fireEvent.pointerMove(window, { clientX: 24, clientY: 260 })
		await waitFor(() => {
			expect(
				rendered.container.querySelector('[data-slot="stem-block-drop-indicator"]')
			).not.toBeNull()
			expect(document.querySelector('[data-slot="stem-block-drag-ghost"]')).not.toBeNull()
		})
		fireEvent.pointerUp(window, { clientX: 24, clientY: 260 })

		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("Block B\n\nBlock C\n\nBlock A")
			expect(view.dom.querySelectorAll(".cm-block-dragging")).toHaveLength(0)
			expect(rendered.container.querySelector('[data-slot="stem-block-drop-indicator"]')).toBeNull()
			expect(document.querySelector('[data-slot="stem-block-drag-ghost"]')).toBeNull()
			expect(document.body.style.userSelect).toBe("")
		})

		undo(view)
		expect(view.state.doc.toString()).toBe("Block A\n\nBlock B\n\nBlock C")
	})

	it("renders a full translucent mono pre ghost without line-clamp-6 when dragging a fenced code block", async () => {
		const codeBlock = [
			"```js",
			"const a = 1",
			"const b = 2",
			"const c = 3",
			"const d = 4",
			"const e = 5",
			"const f = 6",
			"const g = 7",
			"```"
		].join("\n")
		const rendered = render(
			<StemMarkdownEditor
				docId="gutter-drag-code"
				variant="document"
				value={`${codeBlock}\n\nFollowing paragraph`}
				onChange={() => {}}
			/>
		)
		const view = getEditorView(rendered.container)
		view.dispatch({ selection: EditorSelection.cursor(0) })

		const dragHandle = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-block-drag-handle"]'
		)
		expect(dragHandle).not.toBeNull()
		if (dragHandle === null) {
			return
		}

		fireEvent.pointerDown(dragHandle, { button: 0, clientX: 20, clientY: 16 })
		fireEvent.pointerMove(window, { clientX: 30, clientY: 140 })
		await waitFor(() => {
			const ghost = document.querySelector<HTMLElement>('[data-slot="stem-block-drag-ghost"]')
			expect(ghost).not.toBeNull()
			expect(ghost?.className).toContain("opacity-75")
			const pre = ghost?.querySelector("pre")
			expect(pre).not.toBeNull()
			expect(pre?.className).toContain("font-mono")
			expect(pre?.className).toContain("bg-muted/80")
			expect(pre?.className).not.toContain("line-clamp-6")
			expect(pre?.textContent).toContain("const g = 7")
		})
		fireEvent.keyDown(window, { key: "Escape" })
		await waitFor(() => {
			expect(document.querySelector('[data-slot="stem-block-drag-ghost"]')).toBeNull()
		})
	})

	it("supports Mod-/, Mod-d, Alt-ArrowUp, and Alt-ArrowDown keyboard shortcuts", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="gutter-shortcuts"
				variant="document"
				value={"Block One\n\nBlock Two"}
				onChange={() => {}}
			/>
		)
		const view = getEditorView(rendered.container)
		view.dispatch({ selection: EditorSelection.cursor(0) })

		const modModifier = /Mac/i.test(navigator.platform) ? { metaKey: true } : { ctrlKey: true }

		// Mod-/ opens Block Action Menu
		fireEvent.keyDown(view.contentDOM, { key: "/", ...modModifier })
		await waitFor(() => {
			expect(document.querySelector('[data-testid="stem-block-action-menu"]')).not.toBeNull()
		})
		const searchInput = document.querySelector<HTMLInputElement>(
			'[data-testid="stem-block-action-menu"] input'
		)
		if (searchInput !== null) {
			fireEvent.keyDown(searchInput, { key: "Escape" })
		}
		await waitFor(() => {
			expect(document.querySelector('[data-testid="stem-block-action-menu"]')).toBeNull()
		})

		// Mod-d duplicates active block
		fireEvent.keyDown(view.contentDOM, { key: "d", ...modModifier })
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("Block One\n\nBlock One\n\nBlock Two")
		})
		undo(view)
		expect(view.state.doc.toString()).toBe("Block One\n\nBlock Two")

		// Alt-ArrowDown moves active block down
		fireEvent.keyDown(view.contentDOM, { key: "ArrowDown", altKey: true })
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("Block Two\n\nBlock One")
		})

		// Alt-ArrowUp moves active block back up
		fireEvent.keyDown(view.contentDOM, { key: "ArrowUp", altKey: true })
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("Block One\n\nBlock Two")
		})
	})

	it("turns a standalone HTTPS URL block into ::link-preview via onUnfurlLinkPreview without replacing Write mode, and renders LinkPreviewCard in Preview", async () => {
		const onUnfurlLinkPreview = vi.fn(async (url: string): Promise<LinkPreviewMetadata | null> => ({
			url,
			title: "Differential Calculus Notes",
			description: "Visual intuition for derivatives and tangent slopes.",
			siteName: "Example Academy",
			imageUrl: "https://cdn.example.com/calculus-og.png",
			faviconUrl: "https://example.com/favicon.ico"
		}))

		const initialDoc = "Intro paragraph\n\nhttps://example.com/article"
		const renderControlled = (val: string) => (
			<StemMarkdownEditor
				docId="turn-link-url"
				variant="composer"
				locale="en"
				value={val}
				onChange={(next) => {
					rendered.rerender(renderControlled(next))
				}}
				onUnfurlLinkPreview={onUnfurlLinkPreview}
			/>
		)
		const rendered = render(renderControlled(initialDoc))
		const view = getEditorView(rendered.container)
		view.dispatch({
			selection: EditorSelection.cursor(initialDoc.indexOf("https://example.com/article") + 4)
		})

		const dragHandle = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-block-drag-handle"]'
		)
		expect(dragHandle).not.toBeNull()
		if (dragHandle !== null) {
			fireEvent.click(dragHandle)
		}

		await waitFor(() => {
			expect(document.querySelector('[data-testid="stem-block-action-menu"]')).not.toBeNull()
		})
		fireEvent.click(findBlockMenuOption("Link preview card"))

		await waitFor(() => {
			expect(onUnfurlLinkPreview).toHaveBeenCalledWith("https://example.com/article")
			expect(view.state.doc.toString()).toContain(
				'::link-preview{url="https://example.com/article" title="Differential Calculus Notes" description="Visual intuition for derivatives and tangent slopes." site="Example Academy" image="https://cdn.example.com/calculus-og.png" favicon="https://example.com/favicon.ico"}\n::'
			)
		})

		// Write mode stays layout-stable even after moving cursor away (zero card widget replacement)
		view.dispatch({ selection: EditorSelection.cursor(0) })
		expect(view.dom.querySelector(".cm-link-preview-card")).toBeNull()

		// Switching to Preview renders the rich LinkPreviewCard
		const previewTab = Array.from(
			rendered.container.querySelectorAll<HTMLButtonElement>('[role="tab"], [role="radio"], button')
		).find((btn) => btn.textContent?.includes("Preview") === true)
		expect(previewTab).toBeDefined()
		if (previewTab !== undefined) {
			fireEvent.click(previewTab)
		}
		await waitFor(() => {
			const card = rendered.container.querySelector('[data-slot="link-preview-card"]')
			expect(card).not.toBeNull()
			expect(card?.textContent).toContain("Differential Calculus Notes")
		})
	})

	it("opens Link Preview popover for non-URL blocks, rejects http://127.0.0.1, and creates a ::link-preview card for valid HTTPS URLs", async () => {
		const onUnfurlLinkPreview = vi.fn(async (url: string): Promise<LinkPreviewMetadata | null> => ({
			url,
			title: "Physics Reference",
			description: "Mechanics and electromagnetism handbook.",
			siteName: "Physics Org"
		}))

		const rendered = render(
			<StemMarkdownEditor
				docId="turn-link-popover"
				variant="document"
				value={"Intro\n\nReplace this text"}
				onChange={() => {}}
				onUnfurlLinkPreview={onUnfurlLinkPreview}
			/>
		)
		const view = getEditorView(rendered.container)
		view.dispatch({ selection: EditorSelection.cursor("Intro\n\n".length + 2) })

		const dragHandle = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-block-drag-handle"]'
		)
		expect(dragHandle).not.toBeNull()
		if (dragHandle !== null) {
			fireEvent.click(dragHandle)
		}

		await waitFor(() => {
			expect(document.querySelector('[data-testid="stem-block-action-menu"]')).not.toBeNull()
		})
		fireEvent.click(findBlockMenuOption("Link preview card"))

		await waitFor(() => {
			expect(document.querySelector('[data-slot="stem-link-preview-popover"]')).not.toBeNull()
		})

		const urlInput = document.querySelector<HTMLInputElement>(
			'[data-slot="stem-link-preview-url-input"]'
		)
		const submitBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="stem-link-preview-submit-btn"]'
		)
		expect(urlInput).not.toBeNull()
		expect(submitBtn).not.toBeNull()
		if (urlInput === null || submitBtn === null) {
			return
		}

		// Reject loopback/private HTTP URL
		fireEvent.change(urlInput, { target: { value: "http://127.0.0.1/admin" } })
		fireEvent.click(submitBtn)

		await waitFor(() => {
			const errorEl = document.querySelector('[data-slot="stem-link-preview-error"]')
			expect(errorEl).not.toBeNull()
			expect(errorEl?.textContent).toContain("https://")
		})
		expect(onUnfurlLinkPreview).not.toHaveBeenCalled()

		// Accept valid public HTTPS URL
		fireEvent.change(urlInput, { target: { value: "https://physics.example.org/mechanics" } })
		fireEvent.click(submitBtn)

		await waitFor(() => {
			expect(onUnfurlLinkPreview).toHaveBeenCalledWith("https://physics.example.org/mechanics")
			expect(document.querySelector('[data-slot="stem-link-preview-popover"]')).toBeNull()
			expect(view.state.doc.toString()).toContain(
				'::link-preview{url="https://physics.example.org/mechanics" title="Physics Reference" description="Mechanics and electromagnetism handbook." site="Physics Org"}\n::'
			)
		})
	})

	it("opens Link Preview popover when accepting /link from the slash command menu", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="slash-link-popover"
				variant="document"
				value=""
				onChange={() => {}}
			/>
		)
		const view = getEditorView(rendered.container)

		view.dispatch({
			changes: { from: 0, to: 0, insert: "/link" },
			selection: EditorSelection.cursor(5)
		})

		await waitFor(() => {
			expect(document.querySelector('[data-command-id="block-link-preview"]')).not.toBeNull()
		})

		fireEvent.keyDown(view.contentDOM, { key: "Enter" })

		await waitFor(() => {
			expect(document.querySelector('[data-slot="stem-link-preview-popover"]')).not.toBeNull()
			expect(view.state.doc.toString()).toBe("")
		})

		const urlInput = document.querySelector<HTMLInputElement>(
			'[data-slot="stem-link-preview-url-input"]'
		)
		const submitBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="stem-link-preview-submit-btn"]'
		)
		expect(urlInput).not.toBeNull()
		expect(submitBtn).not.toBeNull()
		if (urlInput !== null && submitBtn !== null) {
			fireEvent.change(urlInput, { target: { value: "https://example.com/study-guide" } })
			fireEvent.click(submitBtn)
		}

		await waitFor(() => {
			expect(view.state.doc.toString()).toContain(
				'::link-preview{url="https://example.com/study-guide" title="study guide" site="example.com" favicon="https://example.com/favicon.ico"}\n::'
			)
		})
	})

	it("shows the paste-URL upgrade banner when pasting a standalone HTTPS URL onto an empty line and converts it into a ::link-preview card", async () => {
		const onUnfurlLinkPreview = vi.fn(async (url: string): Promise<LinkPreviewMetadata | null> => ({
			url,
			title: "Linear Algebra Notes",
			description: "Eigenvalues, eigenvectors, and spectral decomposition.",
			siteName: "Example Notes"
		}))

		const rendered = render(
			<StemMarkdownEditor
				docId="paste-link-banner"
				variant="document"
				value={"Intro line\n\n"}
				onChange={() => {}}
				onUnfurlLinkPreview={onUnfurlLinkPreview}
			/>
		)
		const view = getEditorView(rendered.container)

		// Mid-sentence paste must NOT trigger banner
		view.dispatch({ selection: EditorSelection.cursor("Intro line".length) })
		dispatchPasteEvent(view.contentDOM, "https://example.com/inline")
		expect(rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')).toBeNull()

		// Move to empty line 3 and paste standalone public HTTPS URL -> banner appears
		const emptyLineStart = view.state.doc.line(3).from
		view.dispatch({ selection: EditorSelection.cursor(emptyLineStart) })
		dispatchPasteEvent(view.contentDOM, "https://example.com/notes")

		await waitFor(() => {
			expect(
				rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')
			).not.toBeNull()
			expect(view.state.doc.line(3).text).toBe("https://example.com/notes")
		})

		const createBtn = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-paste-link-create-btn"]'
		)
		expect(createBtn).not.toBeNull()
		if (createBtn !== null) {
			fireEvent.click(createBtn)
		}

		await waitFor(() => {
			expect(onUnfurlLinkPreview).toHaveBeenCalledWith("https://example.com/notes")
			expect(rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')).toBeNull()
			expect(view.state.doc.toString()).toContain(
				'::link-preview{url="https://example.com/notes" title="Linear Algebra Notes" description="Eigenvalues, eigenvectors, and spectral decomposition." site="Example Notes"}\n::'
			)
		})

		// Single undo restores the pasted plain URL
		undo(view)
		expect(view.state.doc.line(3).text).toBe("https://example.com/notes")
	})

	it("dismisses the paste-URL banner when clicking Keep plain link and ignores private/non-HTTPS pastes", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="paste-link-dismiss"
				variant="document"
				value=""
				onChange={() => {}}
			/>
		)
		const view = getEditorView(rendered.container)

		// Private URL must not trigger banner
		dispatchPasteEvent(view.contentDOM, "https://127.0.0.1/secret")
		expect(rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')).toBeNull()

		// Clear line and paste valid public URL
		view.dispatch({
			changes: { from: 0, to: view.state.doc.length, insert: "" },
			selection: EditorSelection.cursor(0)
		})
		dispatchPasteEvent(view.contentDOM, "https://example.com/keep-plain")

		await waitFor(() => {
			expect(
				rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')
			).not.toBeNull()
		})

		const dismissBtn = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-paste-link-dismiss-btn"]'
		)
		expect(dismissBtn).not.toBeNull()
		if (dismissBtn !== null) {
			fireEvent.click(dismissBtn)
		}

		await waitFor(() => {
			expect(rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')).toBeNull()
			expect(view.state.doc.toString()).toBe("https://example.com/keep-plain")
		})
	})

	it("places cursor inside the first template slot for /h1 and /code slash commands and localizes block slash labels", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="slash-slot-cursor"
				variant="document"
				locale="vi"
				blockCopy={{
					turnH1: "Tiêu đề lớn (H1)",
					turnCode: "Khối mã nguồn",
					turnDivider: "Đường phân cách"
				}}
				value=""
				onChange={() => {}}
			/>
		)
		const view = getEditorView(rendered.container)

		view.dispatch({
			changes: { from: 0, to: 0, insert: "/h1" },
			selection: EditorSelection.cursor(3)
		})

		await waitFor(() => {
			const h1Item = document.querySelector('[data-command-id="block-h1"]')
			expect(h1Item).not.toBeNull()
			expect(h1Item?.textContent).toContain("Tiêu đề lớn (H1)")
		})

		fireEvent.keyDown(view.contentDOM, { key: "Enter" })
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("# ")
			expect(view.state.selection.main.head).toBe(2)
		})

		view.dispatch({
			changes: { from: 0, to: view.state.doc.length, insert: "/code" },
			selection: EditorSelection.cursor(5)
		})

		await waitFor(() => {
			const codeItem = document.querySelector('[data-command-id="block-code"]')
			expect(codeItem).not.toBeNull()
			expect(codeItem?.textContent).toContain("Khối mã nguồn")
		})

		fireEvent.keyDown(view.contentDOM, { key: "Enter" })
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("```\n\n```")
			expect(view.state.selection.main.head).toBe(4)
		})
	})

	it("enforces Vietnamese localization coverage across structural slash commands and mdc templates", () => {
		const viCopy = resolveStemEditorBlockCopy({
			turnH1: "Tiêu đề lớn (H1)",
			turnH2: "Tiêu đề mục (H2)",
			turnH3: "Tiêu đề nhỏ (H3)",
			turnBullet: "Danh sách gạch đầu dòng",
			turnNumbered: "Danh sách đánh số",
			turnTodo: "Danh sách công việc",
			turnQuote: "Trích dẫn",
			turnCode: "Khối mã nguồn",
			turnDivider: "Đường phân cách",
			turnLinkPreview: "Thẻ xem trước liên kết"
		})
		const diacriticRegex = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i

		for (const cmd of STEM_MATH_COMMANDS) {
			if (cmd.id.startsWith("block-")) {
				const resolved = resolveSlashBlockLabel(cmd.id, viCopy)
				expect(resolved, `Missing blockCopy resolver for ${cmd.id}`).not.toBeNull()
				expect(diacriticRegex.test(resolved ?? ""), `Expected Vietnamese copy for ${cmd.id}`).toBe(
					true
				)
			} else if (cmd.id.startsWith("mdc-")) {
				expect(cmd.label.vi, `Expected distinct vi label for ${cmd.id}`).not.toBe(cmd.label.en)
				expect(
					diacriticRegex.test(cmd.label.vi),
					`Expected Vietnamese diacritics for ${cmd.id}`
				).toBe(true)
			}
		}
	})

	it("handles text/uri-list pastes, suppresses paste banner inside fences and composer Preview, and auto-dismisses when edited away", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="paste-edge-cases"
				variant="composer"
				locale="en"
				value={["```", "", "```", "", ""].join("\n")}
				onChange={() => {}}
			/>
		)
		const view = getEditorView(rendered.container)

		// Paste inside fenced code block must NOT trigger banner
		const insideFencePos = view.state.doc.line(2).from
		view.dispatch({ selection: EditorSelection.cursor(insideFencePos) })
		dispatchPasteEvent(view.contentDOM, "https://example.com/inside-code-fence")
		expect(rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')).toBeNull()

		// Paste via text/uri-list on empty line outside fence triggers banner
		const outsidePos = view.state.doc.line(5).from
		view.dispatch({ selection: EditorSelection.cursor(outsidePos) })
		const uriPaste = new Event("paste", { bubbles: true, cancelable: true })
		Object.defineProperty(uriPaste, "clipboardData", {
			value: {
				getData: (type: string) =>
					type === "text/uri-list" ? "https://example.com/uri-list-item" : ""
			}
		})
		view.contentDOM.dispatchEvent(uriPaste)

		await waitFor(() => {
			expect(
				rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')
			).not.toBeNull()
		})

		// Switching composer to Preview hides the paste banner
		const previewTab = Array.from(
			rendered.container.querySelectorAll<HTMLButtonElement>('[role="tab"], [role="radio"], button')
		).find((btn) => btn.textContent?.includes("Preview") === true)
		expect(previewTab).toBeDefined()
		if (previewTab !== undefined) {
			fireEvent.click(previewTab)
		}
		await waitFor(() => {
			expect(rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')).toBeNull()
		})

		// Switch back to Write, then edit the pasted URL line -> banner auto-dismisses
		const writeTab = Array.from(
			rendered.container.querySelectorAll<HTMLButtonElement>('[role="tab"], [role="radio"], button')
		).find((btn) => btn.textContent?.includes("Write") === true)
		if (writeTab !== undefined) {
			fireEvent.click(writeTab)
		}
		await waitFor(() => {
			expect(
				rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')
			).not.toBeNull()
		})
		const lineEnd = view.state.doc.line(5).to
		view.dispatch({
			changes: { from: lineEnd, to: lineEnd, insert: " extra prose" }
		})
		await waitFor(() => {
			expect(rendered.container.querySelector('[data-slot="stem-paste-link-banner"]')).toBeNull()
		})
	})

	it("inserts math-geometry via toolbar Geometry button and edits existing math-geometry/math-3d blocks from the block menu", async () => {
		const onChange = vi.fn()
		let currentValue = "Intro paragraph"
		const rendered = render(
			<StemMarkdownEditor
				docId="geometry-editor-doc"
				variant="document"
				locale="en"
				value={currentValue}
				onChange={(next) => {
					currentValue = next
					onChange(next)
				}}
			/>
		)

		const geomBtn = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-toolbar-geometry"]'
		)
		expect(geomBtn).not.toBeNull()
		if (geomBtn !== null) {
			fireEvent.click(geomBtn)
		}

		const applyBtn = await waitFor(
			() => {
				const btn = document.querySelector<HTMLButtonElement>('[data-slot="geometry-apply-button"]')
				expect(btn).not.toBeNull()
				return btn!
			},
			{ timeout: 5000 }
		)
		fireEvent.click(applyBtn)

		await waitFor(() => {
			expect(currentValue).toContain("```math-geometry")
			expect(currentValue).toContain("point A 90 220")
			expect(currentValue).toContain("right A B C")
			expect(currentValue).not.toContain('"preset": "right_triangle"')
		})

		rendered.rerender(
			<StemMarkdownEditor
				docId="geometry-editor-doc"
				variant="document"
				locale="en"
				value={currentValue}
				onChange={(next) => {
					currentValue = next
					onChange(next)
				}}
			/>
		)

		const view = getEditorView(rendered.container)
		const geomBlockStart = currentValue.indexOf("```math-geometry")
		expect(geomBlockStart).toBeGreaterThanOrEqual(0)
		view.dispatch({ selection: EditorSelection.cursor(geomBlockStart + 5) })

		const dragHandle = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-block-drag-handle"]'
		)
		expect(dragHandle).not.toBeNull()
		if (dragHandle !== null) {
			fireEvent.click(dragHandle)
		}

		const editGeomOption = await waitFor(() => findBlockMenuOption("Edit geometry"))
		fireEvent.click(editGeomOption)

		const mode3dBtn = await waitFor(() => {
			const buttons = Array.from(document.querySelectorAll<HTMLElement>('[role="radio"], button'))
			const found = buttons.find((el) => el.textContent?.includes("3D Solid") === true)
			expect(found).toBeDefined()
			return found!
		})
		fireEvent.click(mode3dBtn)

		const updateBtn = await waitFor(() => {
			const btn = document.querySelector<HTMLButtonElement>('[data-slot="geometry-apply-button"]')
			expect(btn).not.toBeNull()
			return btn!
		})
		fireEvent.click(updateBtn)

		await waitFor(() => {
			expect(currentValue).toContain("```math-3d")
			expect(currentValue).not.toContain("```math-geometry")
		})
	})

	it("keeps GeometryBuilderDialog lazily split from StemMarkdownEditor and renders zero closed overlay DOM", () => {
		const editorSource = readFileSync(
			resolve(import.meta.dirname, "../src/stem/StemMarkdownEditor.tsx"),
			"utf8"
		)
		expect(editorSource).not.toMatch(/from\s+["']\.\.\/components\/ui-geometry-builder["']/)
		expect(editorSource).toContain('import("../components/ui-geometry-builder")')

		const rendered = render(
			<StemMarkdownEditor
				docId="lazy-overlays-guard"
				variant="document"
				locale="en"
				value="Plain paragraph"
				onChange={vi.fn()}
			/>
		)

		expect(document.querySelector('[data-slot="geometry-builder-dialog"]')).toBeNull()
		expect(document.querySelector('[data-slot="stem-formula-palette-popover"]')).toBeNull()
		expect(document.querySelector('[data-testid="stem-editor-context-menu"]')).toBeNull()
		expect(document.querySelector('[data-testid="stem-block-action-menu"]')).toBeNull()
		expect(document.querySelector('[data-slot="stem-link-preview-popover"]')).toBeNull()
		expect(rendered.container.querySelector('[data-slot="stem-markdown-editor"]')).not.toBeNull()
	})
})
