// @vitest-environment jsdom
import { ahademyOxlintPlugin } from "@ahademy/config/oxlint"
import { fireEvent, render } from "@testing-library/react"
import { describe, expect, it, vi } from "vite-plus/test"
import { formatJsonString, JsonCodeEditor, parseJsonValidation } from "../src/editor"

describe("parseJsonValidation & formatJsonString", () => {
	it("returns Empty for empty or whitespace-only strings", () => {
		expect(parseJsonValidation("")).toEqual({ _tag: "Empty" })
		expect(parseJsonValidation("   \n\t  ")).toEqual({ _tag: "Empty" })
	})

	it("returns Valid with decoded value for valid JSON", () => {
		const result = parseJsonValidation('{"id":"math-1","grade":12,"published":true}')
		expect(result).toEqual({
			_tag: "Valid",
			value: { id: "math-1", grade: 12, published: true }
		})
	})

	it("returns Invalid with message, line, and column for malformed single-line and multi-line JSON", () => {
		const trailingComma = parseJsonValidation('{"a": 1,}')
		expect(trailingComma._tag).toBe("Invalid")
		if (trailingComma._tag === "Invalid") {
			expect(trailingComma.message.length).toBeGreaterThan(0)
			expect(trailingComma.line).toBe(1)
			expect(trailingComma.column).toBe(9)
		}

		const multilineBroken = parseJsonValidation('{\n  "a": 1,\n  "b": \n}')
		expect(multilineBroken._tag).toBe("Invalid")
		if (multilineBroken._tag === "Invalid") {
			expect(multilineBroken.message.length).toBeGreaterThan(0)
			expect(multilineBroken.line).toBe(4)
			expect(multilineBroken.column).toBe(1)
		}
	})

	it("formats minified valid JSON with 2-space indentation and fails cleanly on invalid or empty JSON", () => {
		const formatted = formatJsonString('{"title":"Derivative","steps":[1,2,3]}')
		expect(formatted).toEqual({
			ok: true,
			formatted: '{\n  "title": "Derivative",\n  "steps": [\n    1,\n    2,\n    3\n  ]\n}'
		})

		const invalid = formatJsonString('{"title": }')
		expect(invalid.ok).toBe(false)
		if (!invalid.ok) {
			expect(invalid.message.length).toBeGreaterThan(0)
		}

		const empty = formatJsonString("   ")
		expect(empty.ok).toBe(false)
	})
})

describe("JsonCodeEditor", () => {
	it("mounts CodeMirror with aria-label, shows valid status, and formats minified JSON on button click", () => {
		const onChange = vi.fn()
		const minified = '{"conceptId":"math-12","published":true}'

		const { container, rerender } = render(
			<JsonCodeEditor value={minified} onChange={onChange} ariaLabel="Lesson ConceptPack JSON" />
		)

		const editor = container.querySelector(".cm-editor")
		expect(editor).not.toBeNull()

		const content = container.querySelector(".cm-content")
		expect(content?.getAttribute("aria-label")).toBe("Lesson ConceptPack JSON")
		expect(content?.textContent).toContain('"conceptId"')

		const status = container.querySelector('[data-slot="json-editor-status"]')
		expect(status?.getAttribute("data-status")).toBe("valid")
		expect(status?.textContent).toContain("Valid JSON")

		expect(container.querySelector('[data-slot="json-editor-error"]')).toBeNull()

		const formatButton = container.querySelector(
			'[data-slot="json-editor-format-btn"]'
		) as HTMLButtonElement | null
		expect(formatButton).not.toBeNull()
		expect(formatButton?.disabled).toBe(false)

		fireEvent.click(formatButton!)

		const expectedFormatted = '{\n  "conceptId": "math-12",\n  "published": true\n}'
		expect(onChange).toHaveBeenCalledTimes(1)
		expect(onChange).toHaveBeenCalledWith(expectedFormatted)

		rerender(
			<JsonCodeEditor
				value={expectedFormatted}
				onChange={onChange}
				ariaLabel="Lesson ConceptPack JSON"
			/>
		)
		expect(container.querySelector(".cm-content")?.textContent).toContain('"published": true')
		expect(onChange).toHaveBeenCalledTimes(1)
	})

	it("renders live error bar, disables format button on invalid JSON, and supports custom labels", () => {
		const onChange = vi.fn()
		const { container } = render(
			<JsonCodeEditor
				value='{"a": 1,}'
				onChange={onChange}
				labels={{
					formatButton: "Định dạng JSON",
					validLabel: "JSON hợp lệ",
					invalidLabel: "Lỗi cú pháp JSON",
					emptyLabel: "Trống",
					errorPositionFormat: (line, column) => `Dòng ${line}, cột ${column}`
				}}
			/>
		)

		const root = container.querySelector('[data-slot="json-code-editor"]')
		expect(root?.getAttribute("data-invalid")).toBe("true")

		const status = container.querySelector('[data-slot="json-editor-status"]')
		expect(status?.getAttribute("data-status")).toBe("invalid")
		expect(status?.textContent).toContain("Lỗi cú pháp JSON")
		expect(status?.textContent).toContain("Dòng 1, cột 9")

		const formatButton = container.querySelector(
			'[data-slot="json-editor-format-btn"]'
		) as HTMLButtonElement | null
		expect(formatButton?.disabled).toBe(true)
		expect(formatButton?.textContent).toContain("Định dạng JSON")

		const errorBar = container.querySelector('[data-slot="json-editor-error"]')
		expect(errorBar).not.toBeNull()
		expect(errorBar?.getAttribute("role")).toBe("alert")
		expect(errorBar?.textContent).toContain("Dòng 1, cột 9")
	})

	it("shows empty state, respects readOnly, and syncs external value changes without triggering onChange", () => {
		const onChange = vi.fn()
		const { container, rerender } = render(<JsonCodeEditor value="" onChange={onChange} />)

		const status = container.querySelector('[data-slot="json-editor-status"]')
		expect(status?.getAttribute("data-status")).toBe("empty")
		expect(status?.textContent).toContain("Empty")

		const formatButton = container.querySelector(
			'[data-slot="json-editor-format-btn"]'
		) as HTMLButtonElement | null
		expect(formatButton?.disabled).toBe(true)

		rerender(<JsonCodeEditor value='{"synced": 42}' onChange={onChange} readOnly={true} />)

		expect(onChange).not.toHaveBeenCalled()
		expect(container.querySelector(".cm-content")?.textContent).toContain('"synced": 42')
		expect(
			container.querySelector('[data-slot="json-editor-status"]')?.getAttribute("data-status")
		).toBe("valid")
		expect(
			(container.querySelector('[data-slot="json-editor-format-btn"]') as HTMLButtonElement | null)
				?.disabled
		).toBe(true)
	})

	it("blocks static relative imports of JsonCodeEditor via automation/no-static-editor-imports", () => {
		const reports: Array<string> = []
		const visitor = ahademyOxlintPlugin.rules["no-static-editor-imports"].create({
			filename: "/repo/apps/web/src/AdminLessonBuilder.tsx",
			options: [],
			sourceCode: {
				getScope: () => ({ set: new Map(), upper: null })
			},
			report: ({ message }) => {
				reports.push(message)
			}
		})
		visitor.ImportDeclaration?.({
			type: "ImportDeclaration",
			source: { type: "Literal", value: "./JsonCodeEditor" },
			specifiers: []
		})
		visitor.ImportDeclaration?.({
			type: "ImportDeclaration",
			source: { type: "Literal", value: "../stem/JsonCodeEditor.tsx" },
			specifiers: []
		})
		expect(reports).toHaveLength(2)
	})
})
