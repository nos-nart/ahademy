import { describe, expect, it } from "vite-plus/test"
import {
	getRecentFormulaIds,
	recordRecentFormulaId,
	resetRecentFormulaIds
} from "../src/lib/recent-formulas"
import { isCursorInsideMultilineStemBlock } from "../src/stem/stem-block-cursor"
import {
	deleteMarkdownBlock,
	duplicateMarkdownBlock,
	extractStandaloneHttpsUrl,
	findBlockAtLine,
	findBlockAtPos,
	insertEmptyBlockBelow,
	type MarkdownBlockTurnTarget,
	moveMarkdownBlock,
	parseMarkdownBlocks,
	turnMarkdownBlockInto
} from "../src/stem/stem-block-model"
import { highlightCodeTokens } from "../src/stem/code-highlight"
import {
	filterStemMathCommands,
	getStemMathCommandById,
	parseStemMathTemplate,
	STEM_MATH_COMMANDS
} from "../src/stem/stem-math-catalog"
import { StemRenderCache } from "../src/stem/stem-lru-cache"
import {
	analyzeMathSpanAt,
	parseAlignedOrCasesAtCursor,
	parseMatrixAtCursor,
	setMatrixBracketStyle
} from "../src/stem/stem-math-context"

describe("stem-block-model: pure semantic Markdown block parser", () => {
	it("returns a single empty paragraph block for empty or whitespace-only documents", () => {
		expect(parseMarkdownBlocks("")).toEqual([
			{
				index: 0,
				kind: "paragraph",
				startLine: 1,
				endLine: 1,
				from: 0,
				to: 0,
				text: ""
			}
		])

		expect(parseMarkdownBlocks("   \n\t\n  ")).toEqual([
			{
				index: 0,
				kind: "paragraph",
				startLine: 1,
				endLine: 1,
				from: 0,
				to: 0,
				text: ""
			}
		])
	})

	it("parses all 11 semantic block kinds with exact 1-based line numbers and 0-based offsets", () => {
		const doc = [
			"# Tiêu đề chính",
			"",
			"Đoạn văn thứ nhất",
			"dòng tiếp theo cùng đoạn.",
			"",
			"## Mục con",
			"",
			"- Ý một",
			"- Ý hai",
			"",
			"1. Bước một",
			"2) Bước hai",
			"",
			"- [ ] Nhiệm vụ mở",
			"  chi tiết bổ sung",
			"- [x] Nhiệm vụ xong",
			"",
			"> [!TIP]",
			"> Trích dẫn hai dòng",
			"",
			"```math-2d",
			'{"_tag":"math-2d","functions":[{"id":"f1","expression":"x^2"}]}',
			"```",
			"",
			"$$E = mc^2$$",
			"",
			"$$",
			"\\int_0^1 x^2\\,dx = \\frac{1}{3}",
			"$$",
			"",
			'::link-preview{url="https://ahademy.edu.vn/docs" title="Docs"}',
			"::",
			"",
			'::trap-alert{title="Lưu ý"}',
			"Nhớ kiểm tra điều kiện xác định.",
			"::",
			"",
			"---"
		].join("\n")

		const blocks = parseMarkdownBlocks(doc)
		for (let i = 0; i < blocks.length; i += 1) {
			const block = blocks[i]!
			expect(block.index).toBe(i)
			expect(doc.slice(block.from, block.to)).toBe(block.text)
		}

		expect(blocks.map((b) => b.kind)).toEqual([
			"heading",
			"paragraph",
			"heading",
			"bullet_list_item",
			"bullet_list_item",
			"numbered_list_item",
			"numbered_list_item",
			"todo_list_item",
			"todo_list_item",
			"blockquote",
			"fenced_code",
			"display_math",
			"display_math",
			"link_preview",
			"comark_container",
			"divider"
		])

		expect(blocks[0]?.headingLevel).toBe(1)
		expect(blocks[0]?.startLine).toBe(1)
		expect(blocks[0]?.endLine).toBe(1)
		expect(blocks[1]?.startLine).toBe(3)
		expect(blocks[1]?.endLine).toBe(4)
		expect(blocks[2]?.headingLevel).toBe(2)
		expect(blocks[7]?.text).toBe("- [ ] Nhiệm vụ mở\n  chi tiết bổ sung")
		expect(blocks[7]?.startLine).toBe(14)
		expect(blocks[7]?.endLine).toBe(15)
		expect(blocks[9]?.text).toBe("> [!TIP]\n> Trích dẫn hai dòng")
		expect(blocks[10]?.startLine).toBe(21)
		expect(blocks[10]?.endLine).toBe(23)
		expect(blocks[11]?.text).toBe("$$E = mc^2$$")
		expect(blocks[12]?.text).toBe("$$\n\\int_0^1 x^2\\,dx = \\frac{1}{3}\n$$")
		expect(blocks[13]?.text).toBe(
			'::link-preview{url="https://ahademy.edu.vn/docs" title="Docs"}\n::'
		)
		expect(blocks[14]?.text).toBe(
			'::trap-alert{title="Lưu ý"}\nNhớ kiểm tra điều kiện xác định.\n::'
		)
		expect(blocks[15]?.text).toBe("---")
	})

	it("keeps deeply nested Comark containers and inner code fences containing :: as one indivisible block", () => {
		const nestedDoc = [
			"# Bài học",
			"",
			":::::problem-type-tabs",
			'::::problem-type-tab{title="Dạng 1"}',
			"Nội dung dạng 1.",
			"",
			":::step-walkthrough",
			'::step{number="1" title="Bước 1"}',
			"```cpp",
			"std::cout << 1;",
			"::",
			"```",
			"::",
			":::",
			"::::",
			"",
			'::::problem-type-tab{title="Dạng 2"}',
			'::link-preview{url="https://ahademy.edu.vn/example"}',
			"Nội dung dạng 2.",
			"::::",
			":::::",
			"",
			"Đoạn kết."
		].join("\n")

		const blocks = parseMarkdownBlocks(nestedDoc)
		expect(blocks.map((b) => b.kind)).toEqual(["heading", "comark_container", "paragraph"])
		expect(blocks[1]?.startLine).toBe(3)
		expect(blocks[1]?.endLine).toBe(21)
		expect(blocks[1]?.text.startsWith(":::::problem-type-tabs")).toBe(true)
		expect(blocks[1]?.text.endsWith(":::::")).toBe(true)
		expect(blocks[2]?.text).toBe("Đoạn kết.")
	})

	it("handles single-line link-preview without swallowing subsequent blocks, plus CRLF, fences, dividers, and headings", () => {
		const singleLinkDoc = [
			'::link-preview{url="https://ahademy.edu.vn" title="Ahademy"}',
			"Following paragraph should remain separate."
		].join("\n")
		const singleLinkBlocks = parseMarkdownBlocks(singleLinkDoc)
		expect(singleLinkBlocks.map((b) => b.kind)).toEqual(["link_preview", "paragraph"])
		expect(singleLinkBlocks[0]?.text).toBe(
			'::link-preview{url="https://ahademy.edu.vn" title="Ahademy"}'
		)
		expect(singleLinkBlocks[1]?.text).toBe("Following paragraph should remain separate.")

		const crlfDoc = "### Heading 3\r\n\r\n***\r\n\r\n~~~ts\r\nconst x = 1\r\n~~~\r\n\r\n###### H6"
		const crlfBlocks = parseMarkdownBlocks(crlfDoc)
		expect(crlfBlocks.map((b) => b.kind)).toEqual(["heading", "divider", "fenced_code", "heading"])
		expect(crlfBlocks[0]?.headingLevel).toBe(3)
		expect(crlfBlocks[3]?.headingLevel).toBe(6)
		for (const block of crlfBlocks) {
			expect(crlfDoc.slice(block.from, block.to)).toBe(block.text)
		}

		const quadFenceDoc = [
			"````markdown",
			"```",
			"still inside quad fence",
			"```",
			"````",
			"",
			"Outside"
		].join("\n")
		const quadFenceBlocks = parseMarkdownBlocks(quadFenceDoc)
		expect(quadFenceBlocks.map((b) => b.kind)).toEqual(["fenced_code", "paragraph"])
		expect(quadFenceBlocks[0]?.endLine).toBe(5)

		const inlineBacktickDoc = "```code``` is inline\nsecond line\n####### not a heading"
		const inlineBacktickBlocks = parseMarkdownBlocks(inlineBacktickDoc)
		expect(inlineBacktickBlocks).toHaveLength(1)
		expect(inlineBacktickBlocks[0]?.kind).toBe("paragraph")
	})

	it("handles unclosed fences, unclosed display math, and nested same-colon Comark containers cleanly", () => {
		const unclosedFence = parseMarkdownBlocks("Intro\n\n```python\nprint(1)\nprint(2)")
		expect(unclosedFence.map((b) => b.kind)).toEqual(["paragraph", "fenced_code"])
		expect(unclosedFence[1]?.endLine).toBe(5)

		const unclosedMath = parseMarkdownBlocks("$$\na + b\n\nc + d")
		expect(unclosedMath).toHaveLength(1)
		expect(unclosedMath[0]?.kind).toBe("display_math")
		expect(unclosedMath[0]?.endLine).toBe(4)

		const sameColonComark = [
			"::step-walkthrough",
			'::step{number="1"}',
			"Body",
			"::",
			"::",
			"",
			"After"
		].join("\n")
		const sameColonBlocks = parseMarkdownBlocks(sameColonComark)
		expect(sameColonBlocks.map((b) => b.kind)).toEqual(["comark_container", "paragraph"])
		expect(sameColonBlocks[0]?.endLine).toBe(5)
		expect(sameColonBlocks[1]?.text).toBe("After")
	})
})

describe("stem-block-model: lookup helpers", () => {
	it("finds blocks by 1-based line number and 0-based position including blank gaps", () => {
		const doc = "# Title\n\n\n\nParagraph\n\nFooter"
		const blocks = parseMarkdownBlocks(doc)
		expect(blocks).toHaveLength(3)

		expect(findBlockAtLine([], 1)).toBeNull()
		expect(findBlockAtPos([], 0)).toBeNull()

		expect(findBlockAtLine(blocks, 0)?.index).toBe(0)
		expect(findBlockAtLine(blocks, 1)?.index).toBe(0)
		expect(findBlockAtLine(blocks, 2)?.index).toBe(0)
		expect(findBlockAtLine(blocks, 3)?.index).toBe(0)
		expect(findBlockAtLine(blocks, 4)?.index).toBe(1)
		expect(findBlockAtLine(blocks, 5)?.index).toBe(1)
		expect(findBlockAtLine(blocks, 6)?.index).toBe(1)
		expect(findBlockAtLine(blocks, 7)?.index).toBe(2)
		expect(findBlockAtLine(blocks, 99)?.index).toBe(2)

		expect(findBlockAtPos(blocks, 0)?.index).toBe(0)
		expect(findBlockAtPos(blocks, blocks[0]!.to)?.index).toBe(0)
		expect(findBlockAtPos(blocks, blocks[1]!.from)?.index).toBe(1)
		expect(findBlockAtPos(blocks, blocks[1]!.from + 3)?.index).toBe(1)
		expect(findBlockAtPos(blocks, blocks[2]!.from - 1)?.index).toBe(1)
		expect(findBlockAtPos(blocks, doc.length + 10)?.index).toBe(2)
	})
})

describe("stem-block-model: pure block transforms", () => {
	it("reorders blocks via moveMarkdownBlock, keeps tight list spacing, and returns null on no-ops", () => {
		const doc = "# A\n\nParagraph B\n\nParagraph C"
		expect(moveMarkdownBlock(doc, 0, 0)).toBeNull()
		expect(moveMarkdownBlock(doc, 0, 1)).toBeNull()
		expect(moveMarkdownBlock(doc, 1, 1)).toBeNull()
		expect(moveMarkdownBlock(doc, 1, 2)).toBeNull()
		expect(moveMarkdownBlock(doc, -1, 0)).toBeNull()
		expect(moveMarkdownBlock(doc, 0, 99)).toBeNull()

		const movedDown = moveMarkdownBlock(doc, 0, 3)
		expect(movedDown).not.toBeNull()
		expect(movedDown?.nextDoc).toBe("Paragraph B\n\nParagraph C\n\n# A")
		expect(movedDown?.nextDoc.slice(movedDown.selectionAnchor, movedDown.selectionAnchor + 3)).toBe(
			"# A"
		)

		const movedUp = moveMarkdownBlock(doc, 2, 0)
		expect(movedUp).not.toBeNull()
		expect(movedUp?.nextDoc).toBe("Paragraph C\n\n# A\n\nParagraph B")
		expect(movedUp?.selectionAnchor).toBe(0)

		const listDoc = "- One\n- Two\n- Three"
		const movedList = moveMarkdownBlock(listDoc, 2, 0)
		expect(movedList?.nextDoc).toBe("- Three\n- One\n- Two")
		expect(movedList?.selectionAnchor).toBe(0)

		const mixedListDoc = "- One\n- Two\n\nParagraph"
		const movedIntoList = moveMarkdownBlock(mixedListDoc, 2, 1)
		expect(movedIntoList?.nextDoc).toBe("- One\n\nParagraph\n\n- Two")
		expect(
			movedIntoList?.nextDoc.slice(movedIntoList.selectionAnchor, movedIntoList.selectionAnchor + 9)
		).toBe("Paragraph")

		const comarkDoc = [
			"# Heading",
			"",
			":::::problem-type-tabs",
			'::::problem-type-tab{title="Tab 1"}',
			"Content",
			"::::",
			":::::"
		].join("\n")
		const movedComark = moveMarkdownBlock(comarkDoc, 1, 0)
		expect(movedComark?.nextDoc.startsWith(":::::problem-type-tabs")).toBe(true)
		expect(movedComark?.nextDoc.endsWith("\n\n# Heading")).toBe(true)
		expect(movedComark?.selectionAnchor).toBe(0)
	})

	it("duplicates blocks cleanly with tight list spacing and places selection at the duplicate", () => {
		expect(duplicateMarkdownBlock("# A", 5)).toBeNull()

		const doc = "# Title\n\n- First\n- Second"
		const dupHeading = duplicateMarkdownBlock(doc, 0)
		expect(dupHeading?.nextDoc).toBe("# Title\n\n# Title\n\n- First\n- Second")
		expect(
			dupHeading?.nextDoc.slice(dupHeading.selectionAnchor, dupHeading.selectionAnchor + 7)
		).toBe("# Title")

		const dupItem = duplicateMarkdownBlock(doc, 1)
		expect(dupItem?.nextDoc).toBe("# Title\n\n- First\n- First\n- Second")
		expect(dupItem?.nextDoc.slice(dupItem.selectionAnchor, dupItem.selectionAnchor + 7)).toBe(
			"- First"
		)
	})

	it("deletes first, middle, last, and sole blocks without leaving stray blank lines", () => {
		expect(deleteMarkdownBlock("Only block", 1)).toBeNull()
		expect(deleteMarkdownBlock("Only block", 0)).toEqual({
			nextDoc: "",
			selectionAnchor: 0
		})

		const doc = "# A\n\nMiddle\n\nLast"
		expect(deleteMarkdownBlock(doc, 0)).toEqual({
			nextDoc: "Middle\n\nLast",
			selectionAnchor: 0
		})
		expect(deleteMarkdownBlock(doc, 1)).toEqual({
			nextDoc: "# A\n\nLast",
			selectionAnchor: 5
		})
		expect(deleteMarkdownBlock(doc, 2)).toEqual({
			nextDoc: "# A\n\nMiddle",
			selectionAnchor: 11
		})

		const listWithMidPara = "- One\n\nBreak\n\n- Two"
		expect(deleteMarkdownBlock(listWithMidPara, 1)).toEqual({
			nextDoc: "- One\n- Two",
			selectionAnchor: 6
		})
	})

	it("inserts empty or prefilled blocks below cleanly in empty, middle, and tail positions", () => {
		expect(insertEmptyBlockBelow("", 2)).toBeNull()
		expect(insertEmptyBlockBelow("", 0)).toEqual({
			nextDoc: "\n",
			selectionAnchor: 1
		})
		expect(insertEmptyBlockBelow("", 0, "/")).toEqual({
			nextDoc: "\n/",
			selectionAnchor: 2
		})

		const singleDoc = "# Title"
		expect(insertEmptyBlockBelow(singleDoc, 0, "/")).toEqual({
			nextDoc: "# Title\n\n/",
			selectionAnchor: 10
		})

		const twoBlocks = "# Title\n\nParagraph"
		const insertedMid = insertEmptyBlockBelow(twoBlocks, 0, "/")
		expect(insertedMid).toEqual({
			nextDoc: "# Title\n\n/\n\nParagraph",
			selectionAnchor: 10
		})
	})

	it("converts blocks losslessly across all MarkdownBlockTurnTarget variants", () => {
		expect(turnMarkdownBlockInto("Hello", 3, "heading1")).toBeNull()

		const roundTripTargets: ReadonlyArray<{
			readonly target: MarkdownBlockTurnTarget
			readonly expectedDoc: string
			readonly expectedInnerAfterCursorPrefix: string
			readonly trapTitle?: string
		}> = [
			{
				target: "heading1",
				expectedDoc: "# Hello world",
				expectedInnerAfterCursorPrefix: "# Hello world"
			},
			{
				target: "heading2",
				expectedDoc: "## Hello world",
				expectedInnerAfterCursorPrefix: "## Hello world"
			},
			{
				target: "heading3",
				expectedDoc: "### Hello world",
				expectedInnerAfterCursorPrefix: "### Hello world"
			},
			{
				target: "bullet_list_item",
				expectedDoc: "- Hello world",
				expectedInnerAfterCursorPrefix: "- Hello world"
			},
			{
				target: "numbered_list_item",
				expectedDoc: "1. Hello world",
				expectedInnerAfterCursorPrefix: "1. Hello world"
			},
			{
				target: "todo_list_item",
				expectedDoc: "- [ ] Hello world",
				expectedInnerAfterCursorPrefix: "- [ ] Hello world"
			},
			{
				target: "blockquote",
				expectedDoc: "> Hello world",
				expectedInnerAfterCursorPrefix: "> Hello world"
			},
			{
				target: "fenced_code",
				expectedDoc: "```\nHello world\n```",
				expectedInnerAfterCursorPrefix: "```\nHello world"
			},
			{
				target: "display_math",
				expectedDoc: "$$\nHello world\n$$",
				expectedInnerAfterCursorPrefix: "$$\nHello world"
			},
			{
				target: "trap_alert",
				expectedDoc: '::trap-alert{title="Lưu ý"}\nHello world\n::',
				expectedInnerAfterCursorPrefix: '::trap-alert{title="Lưu ý"}\nHello world',
				trapTitle: "Lưu ý"
			},
			{
				target: "paragraph",
				expectedDoc: "Hello world",
				expectedInnerAfterCursorPrefix: "Hello world"
			}
		]

		let currentDoc = "Hello world"
		for (const step of roundTripTargets) {
			const result = turnMarkdownBlockInto(currentDoc, 0, step.target, step.trapTitle)
			expect(result).not.toBeNull()
			expect(result?.nextDoc).toBe(step.expectedDoc)
			expect(result?.nextDoc.slice(0, result.selectionAnchor)).toBe(
				step.expectedInnerAfterCursorPrefix
			)
			currentDoc = result!.nextDoc
		}

		const defaultTrap = turnMarkdownBlockInto("Check domain", 0, "trap_alert")
		expect(defaultTrap?.nextDoc).toBe('::trap-alert{title="Note"}\nCheck domain\n::')
		expect(defaultTrap?.selectionAnchor).toBe('::trap-alert{title="Note"}\nCheck domain'.length)

		const multiQuote = turnMarkdownBlockInto("Line 1\nLine 2", 0, "blockquote")
		expect(multiQuote?.nextDoc).toBe("> Line 1\n> Line 2")

		const singleMathToPara = turnMarkdownBlockInto("$$x^2 + 1$$", 0, "paragraph")
		expect(singleMathToPara?.nextDoc).toBe("x^2 + 1")

		const emptyMathToPara = turnMarkdownBlockInto("$$\n$$", 0, "paragraph")
		expect(emptyMathToPara?.nextDoc).toBe("")

		const linkToPara = turnMarkdownBlockInto(
			'::link-preview{url="https://ahademy.edu.vn/calc" title="Calc"}\n::',
			0,
			"paragraph"
		)
		expect(linkToPara?.nextDoc).toBe("https://ahademy.edu.vn/calc")

		const dividerToH1 = turnMarkdownBlockInto("---", 0, "heading1")
		expect(dividerToH1?.nextDoc).toBe("# ")
		expect(dividerToH1?.selectionAnchor).toBe(2)

		const blankToH1 = turnMarkdownBlockInto("   ", 0, "heading1")
		expect(blankToH1).toEqual({
			nextDoc: "# ",
			selectionAnchor: 2
		})
	})

	it("extracts standalone https URLs and rejects invalid, relative, non-https, or mismatched links", () => {
		expect(extractStandaloneHttpsUrl("https://ahademy.edu.vn/lessons?id=1#top")).toBe(
			"https://ahademy.edu.vn/lessons?id=1#top"
		)
		expect(extractStandaloneHttpsUrl("  <https://example.com/docs>  ")).toBe(
			"https://example.com/docs"
		)
		expect(
			extractStandaloneHttpsUrl(
				"[https://en.wikipedia.org/wiki/Function_(mathematics)](https://en.wikipedia.org/wiki/Function_(mathematics))"
			)
		).toBe("https://en.wikipedia.org/wiki/Function_(mathematics)")

		expect(extractStandaloneHttpsUrl("[Ahademy](https://ahademy.edu.vn)")).toBeNull()
		expect(extractStandaloneHttpsUrl("http://ahademy.edu.vn")).toBeNull()
		expect(extractStandaloneHttpsUrl("javascript:alert(1)")).toBeNull()
		expect(extractStandaloneHttpsUrl("https://example.com extra text")).toBeNull()
		expect(extractStandaloneHttpsUrl("https://example.com\nhttps://other.com")).toBeNull()
		expect(extractStandaloneHttpsUrl("https://")).toBeNull()
		expect(extractStandaloneHttpsUrl("   ")).toBeNull()
	})
})

describe("stem-math-catalog: structural Notion slash-block commands", () => {
	const STRUCTURAL_IDS = [
		"block-h1",
		"block-h2",
		"block-h3",
		"block-bullet",
		"block-numbered",
		"block-todo",
		"block-quote",
		"block-code",
		"block-divider",
		"block-link-preview"
	] as const

	it("registers all 10 structural slash-block commands outside the formula palette with crisp glyphs and valid templates", () => {
		for (const id of STRUCTURAL_IDS) {
			const cmd = getStemMathCommandById(id)
			expect(cmd, `Missing command ${id}`).toBeDefined()
			expect(cmd?.kind).toBe("block")
			expect(cmd?.slashBlockOnly).toBe(true)
			expect(cmd?.excludeFromPalette).toBe(true)
			expect(cmd?.previewGlyph.length).toBeGreaterThan(0)
			expect(cmd?.previewGlyph.length).toBeLessThanOrEqual(3)

			const parsed = parseStemMathTemplate(cmd!.rawTemplate)
			expect(parsed.text).not.toContain("$0")
			expect(parsed.text).not.toContain("${")
			expect(parsed.slots).toHaveLength(1)
		}

		expect(parseStemMathTemplate("# $0")).toEqual({
			text: "# ",
			slots: [{ from: 2, to: 2 }]
		})

		const paletteCommands = STEM_MATH_COMMANDS.filter((cmd) => cmd.excludeFromPalette !== true)
		for (const id of STRUCTURAL_IDS) {
			expect(paletteCommands.some((cmd) => cmd.id === id)).toBe(false)
		}
	})

	it("ranks structural blocks, STEM visual blocks, and Comark blocks #1 on exact slash queries", () => {
		const slashQuery = (query: string, limit = 8) =>
			filterStemMathCommands(
				{
					kind: "slash-block",
					query,
					replaceFrom: 0,
					replaceTo: query.length + 1,
					insideMath: false
				},
				limit
			)

		const defaultSlash = slashQuery("", 8).map((cmd) => cmd.id)
		expect(defaultSlash).toEqual(
			expect.arrayContaining([
				"block-h1",
				"block-todo",
				"display-math",
				"math-2d",
				"mdc-trap-alert"
			])
		)

		const exactRankingCases: ReadonlyArray<readonly [string, string]> = [
			["h1", "block-h1"],
			["h2", "block-h2"],
			["h3", "block-h3"],
			["bullet", "block-bullet"],
			["numbered", "block-numbered"],
			["todo", "block-todo"],
			["quote", "block-quote"],
			["code", "block-code"],
			["divider", "block-divider"],
			["link", "block-link-preview"],
			["bookmark", "block-link-preview"],
			["math2d", "math-2d"],
			["math-2d", "math-2d"],
			["trap", "mdc-trap-alert"],
			["bbt", "variation-table"]
		]

		for (const [query, expectedTopId] of exactRankingCases) {
			const results = slashQuery(query, 8)
			expect(results[0]?.id, `Query /${query}`).toBe(expectedTopId)
		}

		const backslashDiv = filterStemMathCommands({
			kind: "backslash",
			query: "div",
			replaceFrom: 0,
			replaceTo: 4,
			insideMath: false
		})
		expect(backslashDiv.some((cmd) => cmd.id === "block-divider")).toBe(false)

		const backslashSub = filterStemMathCommands({
			kind: "backslash",
			query: "sub",
			replaceFrom: 0,
			replaceTo: 4,
			insideMath: false
		})
		expect(backslashSub.some((cmd) => cmd.id === "block-h2")).toBe(false)
	})

	it("parses :::link-preview blocks and keeps nested ::link-preview with blank lines inside Comark containers intact", () => {
		const doc = [
			':::link-preview{url="https://example.org/handbook" title="Handbook"}',
			"",
			":::",
			"",
			'::trap-alert{title="Note"}',
			"Inner intro.",
			'::link-preview{url="https://example.com/inside" title="Inside"}',
			"",
			"::",
			"Trailing inner line.",
			"::",
			"",
			"Outer trailing paragraph"
		].join("\n")

		const blocks = parseMarkdownBlocks(doc)
		expect(blocks.map((b) => b.kind)).toEqual(["link_preview", "comark_container", "paragraph"])
		expect(blocks[1]?.text).toContain("Trailing inner line.")
		expect(blocks[2]?.text).toBe("Outer trailing paragraph")
	})

	it("rejects non-integer block indices in deleteMarkdownBlock", () => {
		expect(deleteMarkdownBlock("hello", Number.NaN)).toBeNull()
		expect(deleteMarkdownBlock("hello", 0.5)).toBeNull()
		expect(deleteMarkdownBlock("hello", 0)).toEqual({
			nextDoc: "",
			selectionAnchor: 0
		})
	})

	it("keeps cursor outside multiline blocks after inline triple-backtick spans and tildes in display math", () => {
		const inlineCode = "```a```\nhello"
		expect(isCursorInsideMultilineStemBlock(inlineCode, inlineCode.length)).toBe(
			false
		)
		const mathWithTildes = "$$\n~~~x\n$$\nhello"
		expect(
			isCursorInsideMultilineStemBlock(mathWithTildes, mathWithTildes.length)
		).toBe(false)
	})

	it("enforces StemRenderCache capacity bounds and caches undefined values without evicting live keys", () => {
		const zeroCache = new StemRenderCache<number>(0)
		expect(zeroCache.getOrCompute("a", () => 1)).toBe(1)
		expect(zeroCache.size()).toBe(0)

		const nanCache = new StemRenderCache<number>(Number.NaN)
		expect(nanCache.getOrCompute("a", () => 1)).toBe(1)
		expect(nanCache.size()).toBe(0)

		const cache = new StemRenderCache<number | undefined>(2)
		let undefComputes = 0
		let liveComputes = 0
		cache.getOrCompute("live", () => {
			liveComputes += 1
			return 42
		})
		cache.getOrCompute("undef", () => {
			undefComputes += 1
			return undefined
		})
		expect(
			cache.getOrCompute("undef", () => {
				undefComputes += 1
				return undefined
			})
		).toBeUndefined()
		expect(undefComputes).toBe(1)
		expect(
			cache.getOrCompute("live", () => {
				liveComputes += 1
				return 99
			})
		).toBe(42)
		expect(liveComputes).toBe(1)
	})

	it("ignores blank IDs in recordRecentFormulaId", () => {
		resetRecentFormulaIds()
		recordRecentFormulaId("f1")
		recordRecentFormulaId("")
		recordRecentFormulaId("   ")
		expect(getRecentFormulaIds()).toEqual(["f1"])
		resetRecentFormulaIds()
	})

	it("preserves nested matrix pairing, aligned tag bounds, and tilde or four-backtick fence boundaries", () => {
		const nestedDoc =
			"$\\begin{pmatrix} 1 & \\begin{pmatrix} 2 & 3 \\end{pmatrix} \\\\ 4 & 5 \\end{pmatrix}$"
		const innerCtx = parseMatrixAtCursor(nestedDoc, nestedDoc.indexOf("2"))
		expect(innerCtx).not.toBeNull()
		const changed = innerCtx ? setMatrixBracketStyle(innerCtx, "bmatrix") : null
		expect(changed).not.toBeNull()
		const mutated = changed
			? nestedDoc.slice(0, changed.from) + changed.insert + nestedDoc.slice(changed.to)
			: ""
		expect(mutated).toBe(
			"$\\begin{pmatrix} 1 & \\begin{bmatrix} 2 & 3 \\end{bmatrix} \\\\ 4 & 5 \\end{pmatrix}$"
		)

		const outerCtx = parseMatrixAtCursor(nestedDoc, nestedDoc.indexOf("4"))
		expect(outerCtx).not.toBeNull()
		expect(outerCtx?.from).toBe(1)

		const alignedDoc = "$$\\begin{aligned}x &= 1\\end{aligned}$$"
		expect(parseAlignedOrCasesAtCursor(alignedDoc, 5)).toBeNull()
		expect(parseAlignedOrCasesAtCursor(alignedDoc, alignedDoc.indexOf("x"))).not.toBeNull()
		expect(parseAlignedOrCasesAtCursor(alignedDoc, alignedDoc.length - 3)).toBeNull()

		expect(analyzeMathSpanAt("~~~\ncode\n~~~", 12).kind).toBe("prose")
		expect(analyzeMathSpanAt("````\n```", 8).kind).toBe("code")
	})

	it("keeps nested ::link-preview inside parent containers, handles inline-delimited $$ blocks, and highlights Vietnamese pseudocode keywords", () => {
		const nestedMd =
			':::trap-alert{title="Watch"}\n::link-preview{url="https://example.com"}\n:::\n\nNext paragraph'
		expect(parseMarkdownBlocks(nestedMd)).toHaveLength(2)

		expect(isCursorInsideMultilineStemBlock("$$ a + b\n+ c", "$$ a + b\n+ c".length)).toBe(true)
		expect(
			isCursorInsideMultilineStemBlock(
				"$$\na + b $$\nHello world",
				"$$\na + b $$\nHello world".length
			)
		).toBe(false)

		const kws = highlightCodeTokens("pseudocode", "Nếu x > 0 Thì Đọc y Trả về x")
			.filter((t) => t.kind === "kw")
			.map((t) => t.text)
		expect(kws).toEqual(["Nếu", "Thì", "Đọc", "Trả", "về"])
	})
})
