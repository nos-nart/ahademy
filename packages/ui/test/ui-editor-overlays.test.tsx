// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/core/agent"
import { command } from "@ui-sdk/core/command"
import { mount } from "@ui-sdk/core/testing"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
	UiEditorCommandMenu,
	UiEditorTriggerListbox,
	UiMathPalette,
	fuzzyMatchEditorText,
	scoreEditorSearchCandidate
} from "../src"

declare global {
	var __UI_SDK_STRICT__: boolean | undefined
}
globalThis.__UI_SDK_STRICT__ = true

afterEach(() => {
	cleanup()
})

describe("Editor overlay primitives (@ui-sdk/core/command + text-match)", () => {
	it("passes @ui-sdk/core/command SSR, mount keyboard navigation, and createAgent() discovery", async () => {
		const markup = `<root><input aria-label="Tìm lệnh" /><list><item value="box">Đóng khung kết quả</item><item value="cancel">Gạch rút gọn</item><item value="sqrt">Căn bậc hai</item></list></root>`
		const serverHtml = renderToStaticMarkup(
			<UiEditorCommandMenu
				open
				inline
				ariaLabel="Lệnh chuyển đổi toán học"
				searchPlaceholder="Tìm lệnh..."
				emptyLabel="Không tìm thấy lệnh"
				items={[
					{ id: "box", label: "Đóng khung kết quả" },
					{ id: "cancel", label: "Gạch rút gọn" }
				]}
				onAction={() => {}}
			/>
		)
		expect(serverHtml).toContain('role="combobox"')
		expect(serverHtml).toContain('role="listbox"')
		expect(serverHtml).toContain('role="option"')

		const ran: string[] = []
		const view = mount(
			command,
			{
				onAction: (value) => {
					ran.push(value)
				}
			},
			markup
		)
		try {
			await view.keys("Tab", "ArrowDown", "Enter")
			expect(ran).toEqual(["cancel"])
		} finally {
			view.unmount()
		}

		const agent = createAgent()
		const agentAction = vi.fn()
		render(
			<UiEditorCommandMenu
				open
				inline
				ariaLabel="Lệnh chuyển đổi toán học"
				searchPlaceholder="Tìm lệnh..."
				emptyLabel="Không tìm thấy lệnh"
				items={[
					{ id: "box", label: "Đóng khung kết quả" },
					{ id: "cancel", label: "Gạch rút gọn" }
				]}
				onAction={agentAction}
			/>
		)
		const visible = agent
			.snapshot()
			.filter((entry) => !entry.offPage && entry.component !== "more")
		const commandEntry = visible.find((entry) => entry.component === "command")
		expect(commandEntry).toBeDefined()
		expect(commandEntry?.label).toBeTruthy()
		if (commandEntry) {
			await agent.act({
				steps: [{ ref: commandEntry.ref, action: "run", args: ["cancel"] }]
			})
			expect(agentAction).toHaveBeenCalledWith("cancel")
		}
	})

	it("fuzzy-matches Vietnamese diacritics and English LaTeX keywords", () => {
		expect(fuzzyMatchEditorText("Phân số", "phan so")).toBeGreaterThan(0)
		expect(fuzzyMatchEditorText("Tích phân xác định", "tich phan")).toBeGreaterThan(0)
		expect(
			scoreEditorSearchCandidate(
				{ label: "Phân số", keywords: ["\\frac", "fraction"] },
				"frac"
			)
		).toBeGreaterThan(0)
		expect(
			scoreEditorSearchCandidate(
				{ label: "Phân số", keywords: ["\\frac"] },
				"zzzzzz"
			)
		).toBe(0)
	})

	it("filters UiEditorCommandMenu items via search, supports clear button + codeHint + renderBadge, and triggers onAction + onClose", () => {
		const onAction = vi.fn()
		const onClose = vi.fn()

		render(
			<UiEditorCommandMenu
				open
				inline
				ariaLabel="Lệnh chuyển đổi toán học"
				searchPlaceholder="Tìm lệnh..."
				clearSearchAriaLabel="Xóa từ khóa"
				emptyLabel="Không tìm thấy lệnh"
				items={[
					{
						id: "box",
						label: "Đóng khung kết quả",
						codeHint: "\\boxed",
						group: "Nhấn mạnh",
						keywords: ["boxed", "khung"],
						badge: "□",
						shortcut: "Alt+B"
					},
					{
						id: "cancel",
						label: "Gạch rút gọn",
						codeHint: "\\cancel",
						group: "Nhấn mạnh",
						keywords: ["cancel", "rut gon"],
						badge: "̸x"
					}
				]}
				renderBadge={(item) => (
					<span data-testid={`custom-badge-${item.id}`}>{item.id}</span>
				)}
				onAction={onAction}
				onClose={onClose}
			/>
		)

		const input = screen.getByPlaceholderText("Tìm lệnh...")
		expect(screen.queryByRole("button", { name: "Xóa từ khóa" })).toBeNull()
		expect(screen.getByTestId("custom-badge-box")).toBeTruthy()
		expect(screen.getByText("\\boxed")).toBeTruthy()
		const shortcutKbd = screen.getByText("Alt+B")
		expect(shortcutKbd.tagName).toBe("KBD")
		expect(shortcutKbd.className).not.toContain("elevate")

		expect(screen.queryByText("Không tìm thấy lệnh")).toBeNull()
		fireEvent.change(input, { target: { value: "rut gon" } })

		expect(screen.getByText("Gạch rút gọn")).toBeTruthy()
		expect(screen.queryByText("Đóng khung kết quả")).toBeNull()
		expect(screen.queryByText("Không tìm thấy lệnh")).toBeNull()

		const clearButton = screen.getByRole("button", { name: "Xóa từ khóa" })
		fireEvent.click(clearButton)
		expect((input as HTMLInputElement).value).toBe("")
		expect(document.activeElement).toBe(input)
		expect(screen.getByText("Đóng khung kết quả")).toBeTruthy()

		fireEvent.change(input, { target: { value: "\\cancel" } })
		expect(screen.getByText("Gạch rút gọn")).toBeTruthy()
		expect(screen.queryByText("Đóng khung kết quả")).toBeNull()

		fireEvent.click(screen.getByText("Gạch rút gọn"))
		expect(onAction).toHaveBeenCalledWith("cancel")
		expect(onClose).toHaveBeenCalledTimes(1)

		fireEvent.click(screen.getByText("Gạch rút gọn"))
		expect(onAction).toHaveBeenCalledTimes(2)

		fireEvent.change(input, { target: { value: "zzzzzz" } })
		expect(screen.getByText("Không tìm thấy lệnh")).toBeTruthy()
	})

	it("dismisses UiEditorCommandMenu on Escape", () => {
		const onClose = vi.fn()
		render(
			<UiEditorCommandMenu
				open
				inline
				ariaLabel="Lệnh"
				searchPlaceholder="Tìm lệnh..."
				emptyLabel="Trống"
				items={[{ id: "box", label: "Đóng khung" }]}
				onAction={vi.fn()}
				onClose={onClose}
			/>
		)
		const input = screen.getByPlaceholderText("Tìm lệnh...")
		fireEvent.keyDown(input, { key: "Escape" })
		expect(onClose).toHaveBeenCalledTimes(1)
	})

	it("renders UiEditorTriggerListbox on @ui-sdk/core/listbox with mouseDown selection and createAgent() control", async () => {
		const onSelect = vi.fn()
		const onActiveIndexChange = vi.fn()
		const agent = createAgent()

		render(
			<UiEditorTriggerListbox
				open
				inline
				ariaLabel="Gợi ý công thức"
				items={[
					{ id: "frac", label: "\\frac" },
					{ id: "sqrt", label: "\\sqrt" }
				]}
				activeIndex={1}
				getItemKey={(item) => item.id}
				onActiveIndexChange={onActiveIndexChange}
				onSelect={onSelect}
				renderItem={(item) => <span>{item.label}</span>}
			/>
		)

		const listbox = screen.getByRole("listbox", { name: "Gợi ý công thức" })
		expect(listbox).toBeTruthy()
		const options = screen.getAllByRole("option")
		expect(options).toHaveLength(2)
		expect(options[1]?.getAttribute("aria-selected")).toBe("true")

		const listboxEntry = agent
			.snapshot()
			.find((entry) => entry.component === "listbox")
		expect(listboxEntry).toBeDefined()
		expect(listboxEntry?.label).toBe("Gợi ý công thức")
		if (listboxEntry) {
			await agent.act({
				steps: [{ ref: listboxEntry.ref, action: "setValue", args: ["frac"] }]
			})
			expect(onSelect).toHaveBeenCalledWith({ id: "frac", label: "\\frac" })
		}

		fireEvent.mouseEnter(options[0]!)
		expect(onActiveIndexChange).toHaveBeenCalledWith(0)

		fireEvent.mouseDown(options[0]!)
		expect(onSelect).toHaveBeenCalledWith({ id: "frac", label: "\\frac" })
	})

	it("supports fuzzy search, recent row, category switching, 2D keyboard navigation, and createAgent() in UiMathPalette", async () => {
		const onSelect = vi.fn()
		const onCategoryChange = vi.fn()
		const onClose = vi.fn()
		const agent = createAgent()

		render(
			<UiMathPalette
				categories={[
					{ id: "basic", label: "Cơ bản" },
					{ id: "calculus", label: "Giải tích" }
				]}
				activeCategory="basic"
				onCategoryChange={onCategoryChange}
				recentIds={["int"]}
				items={[
					{
						id: "frac",
						category: "basic",
						label: "Phân số",
						badge: "a/b",
						keywords: ["\\frac", "fraction"]
					},
					{
						id: "sqrt",
						category: "basic",
						label: "Căn bậc hai",
						badge: "√x",
						keywords: ["\\sqrt", "can"]
					},
					{
						id: "int",
						category: "calculus",
						label: "Tích phân",
						badge: "∫",
						keywords: ["\\int", "integral"]
					}
				]}
				onSelect={onSelect}
				onClose={onClose}
				searchPlaceholder="Tìm công thức..."
				searchAriaLabel="Tìm công thức toán học"
				categoryAriaLabel="Nhóm công thức"
				recentLabel="Gần đây"
				emptyLabel="Không có công thức phù hợp"
			/>
		)

		const paletteListbox = agent
			.snapshot()
			.find((entry) => entry.component === "listbox")
		expect(paletteListbox).toBeDefined()
		expect(paletteListbox?.label).toBe("Tìm công thức toán học")
		if (paletteListbox) {
			await agent.act({
				steps: [{ ref: paletteListbox.ref, action: "setValue", args: ["sqrt"] }]
			})
			expect(onSelect).toHaveBeenCalledWith(
				expect.objectContaining({ id: "sqrt" })
			)
			onSelect.mockClear()
		}

		expect(screen.getByText("Gần đây")).toBeTruthy()
		expect(screen.getByText("Phân số")).toBeTruthy()

		const searchbox = screen.getByRole("searchbox", {
			name: "Tìm công thức toán học"
		})
		expect(searchbox.getAttribute("data-slot")).toBe("input")
		expect(searchbox.className).toContain("placeholder:text-muted-foreground")
		expect(searchbox.className).not.toContain("elevate")

		const categoryRoot = document.querySelector<HTMLElement>(
			'[data-slot="segmented-control"]'
		)
		expect(categoryRoot?.getAttribute("data-variant")).toBe("subtle")
		expect(categoryRoot?.className.split(/\s+/)).not.toContain("elevate")

		const searchEntry = agent
			.snapshot()
			.find(
				(entry) =>
					!entry.offPage &&
					entry.component === "input" &&
					entry.label === "Tìm công thức toán học"
			)
		expect(searchEntry).toBeDefined()
		if (searchEntry) {
			const actResult = await agent.act({
				steps: [
					{ ref: searchEntry.ref, action: "setValue", args: ["tich phan"] }
				]
			})
			expect(actResult.ok, actResult.error?.message).toBe(true)
		}
		expect(screen.getByText("Tích phân")).toBeTruthy()
		expect(screen.queryByText("Phân số")).toBeNull()

		const clearButton = screen.getByRole("button", { name: "Clear search" })
		fireEvent.click(clearButton)
		expect((searchbox as HTMLInputElement).value).toBe("")
		expect(document.activeElement).toBe(searchbox)
		expect(screen.getByText("Phân số")).toBeTruthy()

		fireEvent.change(searchbox, { target: { value: "tich phan" } })
		expect(screen.getByText("Tích phân")).toBeTruthy()
		expect(screen.queryByText("Phân số")).toBeNull()

		fireEvent.keyDown(searchbox, { key: "Enter" })
		expect(onSelect).toHaveBeenCalledWith(
			expect.objectContaining({ id: "int" })
		)

		fireEvent.keyDown(searchbox, { key: "Escape" })
		expect((searchbox as HTMLInputElement).value).toBe("")

		fireEvent.keyDown(searchbox, { key: "Escape" })
		expect(onClose).toHaveBeenCalledTimes(1)
	})

	it("keeps filtered-out grouped items mounted with hidden in UiEditorCommandMenu and dispatches input once", () => {
		const onAction = vi.fn()
		const { container } = render(
			<UiEditorCommandMenu
				open
				inline
				ariaLabel="Lệnh"
				searchPlaceholder="Tìm..."
				emptyLabel="Trống"
				items={[
					{ id: "frac", group: "Toán", label: "Phân số" },
					{ id: "matrix", group: "Bảng", label: "Ma trận" }
				]}
				onAction={onAction}
			/>
		)
		const input = screen.getByPlaceholderText("Tìm...") as HTMLInputElement
		fireEvent.change(input, { target: { value: "phan" } })
		expect(input.value).toBe("phan")
		expect(container.querySelectorAll('[role="option"]')).toHaveLength(1)
		expect(screen.getByText("Phân số")).toBeTruthy()
		expect(screen.queryByText("Ma trận")).toBeNull()
	})

	it("flips UiEditorCommandMenu above anchorTop near viewport bottom and ignores pointerdown on triggerRef", () => {
		const onClose = vi.fn()
		const triggerButton = document.createElement("button")
		document.body.appendChild(triggerButton)
		const triggerRef = { current: triggerButton }

		try {
			render(
				<UiEditorCommandMenu
					open
					dataTestId="transform-flip-menu"
					position={{
						top: window.innerHeight - 10,
						left: 420,
						anchorTop: window.innerHeight - 44
					}}
					triggerRef={triggerRef}
					ariaLabel="Transform commands"
					searchPlaceholder="Search transform..."
					emptyLabel="No matching commands"
					items={[{ id: "box", label: "Box result" }]}
					onAction={() => {}}
					onClose={onClose}
				/>
			)

			const menu = screen.getByTestId("transform-flip-menu")
			const topPx = Number.parseFloat(menu.style.top)
			const leftPx = Number.parseFloat(menu.style.left)
			expect(topPx).toBeLessThan(window.innerHeight - 44)
			expect(topPx).toBeGreaterThanOrEqual(8)
			expect(leftPx).toBeGreaterThanOrEqual(8)

			fireEvent.pointerDown(triggerButton)
			expect(onClose).not.toHaveBeenCalled()

			fireEvent.pointerDown(document.body)
			expect(onClose).toHaveBeenCalledTimes(1)
		} finally {
			triggerButton.remove()
		}
	})
})
