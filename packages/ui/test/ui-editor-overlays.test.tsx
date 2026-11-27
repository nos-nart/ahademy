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
				onAction={() => {}}
			/>
		)
		const visible = agent
			.snapshot()
			.filter((entry) => !entry.offPage && entry.component !== "more")
		expect(visible.some((entry) => entry.component === "command")).toBe(true)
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

	it("filters UiEditorCommandMenu items via search and triggers onAction + onClose", () => {
		const onAction = vi.fn()
		const onClose = vi.fn()

		render(
			<UiEditorCommandMenu
				open
				inline
				ariaLabel="Lệnh chuyển đổi toán học"
				searchPlaceholder="Tìm lệnh..."
				emptyLabel="Không tìm thấy lệnh"
				items={[
					{
						id: "box",
						label: "Đóng khung kết quả",
						group: "Nhấn mạnh",
						keywords: ["boxed", "khung"],
						badge: "□"
					},
					{
						id: "cancel",
						label: "Gạch rút gọn",
						group: "Nhấn mạnh",
						keywords: ["cancel", "rut gon"],
						badge: "̸x"
					}
				]}
				onAction={onAction}
				onClose={onClose}
			/>
		)

		const input = screen.getByPlaceholderText("Tìm lệnh...")
		expect(screen.queryByText("Không tìm thấy lệnh")).toBeNull()
		fireEvent.change(input, { target: { value: "rut gon" } })

		expect(screen.getByText("Gạch rút gọn")).toBeTruthy()
		expect(screen.queryByText("Đóng khung kết quả")).toBeNull()
		expect(screen.queryByText("Không tìm thấy lệnh")).toBeNull()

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

	it("renders UiEditorTriggerListbox with role=listbox/option and mouseDown selection without stealing focus", () => {
		const onSelect = vi.fn()
		const onActiveIndexChange = vi.fn()

		render(
			<UiEditorTriggerListbox
				open
				position={{ top: 120, left: 80 }}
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

		fireEvent.mouseEnter(options[0]!)
		expect(onActiveIndexChange).toHaveBeenCalledWith(0)

		fireEvent.mouseDown(options[0]!)
		expect(onSelect).toHaveBeenCalledWith({ id: "frac", label: "\\frac" })
	})

	it("supports fuzzy search, recent row, category switching, and 2D keyboard navigation in UiMathPalette", () => {
		const onSelect = vi.fn()
		const onCategoryChange = vi.fn()
		const onClose = vi.fn()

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

		expect(screen.getByText("Gần đây")).toBeTruthy()
		expect(screen.getByText("Phân số")).toBeTruthy()

		const searchbox = screen.getByRole("searchbox", {
			name: "Tìm công thức toán học"
		})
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
})
