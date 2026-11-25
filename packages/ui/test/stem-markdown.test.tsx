// @vitest-environment jsdom
import { EditorSelection, EditorState } from "@codemirror/state"
import { EditorView, keymap } from "@codemirror/view"
import { makeMath3DPreset } from "@ahademy/domain"
import { fireEvent, render, waitFor } from "@testing-library/react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeAll, describe, expect, it } from "vite-plus/test"
import {
	analyzeEditorCursorContext,
	analyzeMathSpanAt,
	appendFormattedMathNodes,
	ComarkMarkdownRenderer,
	detectMathCompletionTrigger,
	evaluateMath2DExpression,
	evaluateMath3DSurfaceExpression,
	filterStemMathCommands,
	formatStemMathFormulaToDomText,
	getStemMathCommandById,
	handleMatrixAddCol,
	handleMatrixAddRow,
	insertMatrixColumnRight,
	insertMatrixRowBelow,
	insertStemMathCommand,
	insertStemSnippet,
	jumpNextMathTabstop,
	jumpPrevMathTabstop,
	mathTabstopField,
	parseMatrixAtCursor,
	parseStemMathTemplate,
	projectMath3DToSvg,
	removeMatrixLastColumn,
	removeMatrixLastRow,
	sanitizeStemMarkdownUrl,
	setMatrixBracketStyle,
	STEM_MARKDOWN_SNIPPETS,
	StemMarkdownEditor,
	StemMarkdownRenderer,
	StemRenderCache,
	stemLivePreview,
	stemMarkdownKeymap,
	tokenizeLatexSource,
	tokenizePlainMathRun,
	transposeMatrix
} from "../src/index"

beforeAll(() => {
	if (
		globalThis.Range !== undefined &&
		globalThis.Range.prototype.getBoundingClientRect === undefined
	) {
		globalThis.Range.prototype.getBoundingClientRect = () =>
			new DOMRect(0, 0, 0, 16)
	}
})

describe("3D-to-2D axonometric projector, LRU cache, and StemMarkdownRenderer", () => {
	it("projects pyramid_sabcd to 2D SVG with dashed hidden edges in under 5ms", () => {
		const spec = makeMath3DPreset("pyramid_sabcd")
		const start = performance.now()
		const projection = projectMath3DToSvg(spec)
		const elapsedMs = performance.now() - start

		expect(elapsedMs).toBeLessThan(5)
		expect(projection.vertices2D).toHaveLength(5)
		const dashedEdges = projection.edges2D.filter(
			(edge) => edge.strokeDasharray !== undefined
		)
		expect(dashedEdges.length).toBeGreaterThanOrEqual(3)
	})

	it("renders math-3d, bio-diagram, and cs-graph fenced blocks and caches results", () => {
		const cache = new StemRenderCache(64)
		const pyramid = makeMath3DPreset("pyramid_sabcd")
		const markdown = [
			"Cho khoi chop $S.ABCD$:",
			"```math-3d",
			JSON.stringify(pyramid),
			"```",
			"So do pha he di truyen:",
			"```bio-diagram",
			JSON.stringify({
				_tag: "bio-diagram",
				diagramKind: "pedigree",
				nodes: [
					{
						id: "I-1",
						generation: 1,
						sex: "male",
						phenotype: "affected",
						label: "I.1"
					},
					{
						id: "I-2",
						generation: 1,
						sex: "female",
						phenotype: "carrier",
						label: "I.2"
					}
				]
			}),
			"```",
			"Do thi mang luoi may tinh:",
			"```cs-graph",
			JSON.stringify({
				_tag: "cs-graph",
				directed: true,
				nodes: [
					{ id: "A", label: "Router-A", x: 40, y: 50 },
					{ id: "B", label: "Router-B", x: 120, y: 50 }
				],
				edges: [{ from: "A", to: "B", weight: 1 }]
			}),
			"```"
		].join("\n")

		const html = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={markdown} cache={cache} />
		)

		expect(html).toContain('data-stem-block="math-3d"')
		expect(html).toContain('stroke-dasharray="5,5"')
		expect(html).toContain("Xoay 3D")
		expect(html).toContain('data-stem-block="bio-diagram"')
		expect(html).toContain('data-stem-block="cs-graph"')
		expect(html).toContain('data-math-inline="S.ABCD"')
		expect(cache.size()).toBeGreaterThan(0)
	})

	it("renders Markdown images as <img> tags instead of raw base64 strings and formats LaTeX symbols, nuclides, and fractions", () => {
		const markdown = [
			"Đồ thị từ thông $\\Phi$ của hạt nhân ${}_{26}^{56}\\mathrm{Fe}$ với $U_1 = \\dfrac{U_{0}}{\\sqrt{2}}$:",
			"",
			"![Hình minh họa (image9.png)](data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==)"
		].join("\n")

		const html = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={markdown} />
		)

		expect(html).toContain('<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=="')
		expect(html).toContain('alt="Hình minh họa (image9.png)"')
		expect(html).not.toContain("![Hình minh họa")
		expect(html).toContain("Φ")
		expect(html).toContain(
			'class="inline-flex max-w-full items-center overflow-x-auto align-middle font-sans font-bold not-italic text-foreground"'
		)
		expect(html).toContain(
			'<span class="mx-[0.05em] inline-flex flex-col items-end justify-center align-middle text-[0.72em] leading-[1.05] not-italic"><span><span class="not-italic text-math-num">56</span></span><span><span class="not-italic text-math-num">26</span></span></span><span class="not-italic font-bold text-foreground">Fe</span>'
		)
	})

	it("renders \\overrightarrow{...} and \\widehat{...} with inline SVG overlays instead of missing-glyph combining characters", () => {
		const html = renderToStaticMarkup(
			<StemMarkdownRenderer markdown="Phát biểu $\\overrightarrow{AC} + \\overrightarrow{C'B'} = \\overrightarrow{C'C}$ với góc $\\widehat{BAD} = 120^\\circ$ trên tập $S = \\{\\pi + k2\\pi \\mid k \\in \\mathbb{Z}\\}$." />
		)

		expect(html).toContain('data-math-vec="AC"')
		expect(html).toContain('data-math-vec="C&#x27;B&#x27;"')
		expect(html).toContain('data-math-hat="BAD"')
		expect(html).not.toContain("\u20D7")
		expect(html).toContain("ℤ")
		expect(html).toContain("∈")
	})

	it("renders inline bold, italic, code, equilibrium arrows, and subscripted \\Delta_r without raw Markdown or LaTeX leaks", () => {
		const html = renderToStaticMarkup(
			<StemMarkdownRenderer
				markdown={
					"Xét **cân bằng động** *thuận nghịch* với mã `Kc`: $N_2 + 3H_2 \\rightleftharpoons 2NH_3$ có $\\Delta_r H^\\circ_{298} = -92\\text{ kJ}$ và hiệu suất $85\\%$."
				}
			/>
		)

		const visibleText = html.replace(/<[^>]+>/g, "")
		expect(html).toContain(">cân bằng động</strong>")
		expect(html).toContain(">thuận nghịch</em>")
		expect(html).toContain("<code")
		expect(visibleText).toContain("Kc")
		expect(visibleText).toContain("⇌")
		expect(visibleText).toContain("Δ")
		expect(visibleText).toContain("°")
		expect(visibleText).toContain("85%")
		expect(visibleText).not.toContain("**")
		expect(visibleText).not.toContain("\\rightleftharpoons")
		expect(visibleText).not.toContain("\\Delta")
		expect(visibleText).not.toContain("\\%")
	})

	it("renders enriched Markdown articles with headings, bullet lists, digit-leading LaTeX math, TOC, reading time, and rectangular GitHub alerts via ComarkMarkdownRenderer", () => {
		const markdown = [
			"### 1. Cơ chế Khoa học & Nguyên lý Kỹ thuật",
			"- **Quy luật cốt lõi**: $m = n \\times M$ — bảo toàn khối lượng theo số mol.",
			"- **Thông số đầu vào**: $n = 0.25\\text{ mol}$ và $M = 160\\text{ g/mol}$.",
			"",
			"### 2. Phân tích Định lượng",
			"- Hằng số Avogadro là $6.022 \\times 10^{23}$ hạt mỗi mol.",
			"",
			"> [!TIP]",
			"> **Điểm cốt lõi cần nhớ**: Các nhà hóa học gom đúng $6.022 \\times 10^{23}$ hạt vào 1 mol."
		].join("\n")

		const html = renderToStaticMarkup(
			<ComarkMarkdownRenderer
				markdown={markdown}
				showReadingTime={true}
				showToc={true}
			/>
		)

		expect(html).toContain('data-slot="comark-markdown"')
		expect(html).toContain('data-slot="comark-reading-time"')
		expect(html).toContain("phút đọc")
		expect(html).toContain('data-slot="comark-toc"')
		expect(html).toContain('data-slot="comark-toc-link"')
		expect(html).toContain("<h3")
		expect(html).toContain("1. Cơ chế Khoa học &amp; Nguyên lý Kỹ thuật")
		expect(html).toContain("<ul")
		expect(html).toContain('data-comark-math="inline"')
		expect(html).toContain('data-math-inline="6.022 \\times 10^{23}"')
		expect(html).not.toContain("$6.022 \\times 10^{23}$")
		expect(html).toContain('data-comark-alert="tip"')
		expect(html).toContain("rounded-none border-l-2")
		expect(html).not.toContain("border-l-4")
		expect(html).not.toContain("bg-muted/35")
		expect(html).toContain("Điểm cốt lõi cần nhớ")

		const quadAndQuoteHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer
				markdown={[
					"Cho $g = 9.8\\text{ m/s}^2, \\quad t = 3\\text{ s}$.",
					"",
					"> Trong chân không, mọi vật rơi cùng gia tốc $g \\approx 9.8\\text{ m/s}^2$."
				].join("\n")}
			/>
		)
		const quadVisibleText = quadAndQuoteHtml.replace(/<[^>]+>/g, "")
		expect(quadVisibleText).not.toContain("quad")
		expect(quadVisibleText).toContain("9.8 m/s2,")
		expect(quadAndQuoteHtml).toContain("<blockquote")
		expect(quadAndQuoteHtml).toContain("rounded-none border-l-2")
		expect(quadAndQuoteHtml).not.toContain("bg-muted/30")

		const airbagHookHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer
				markdown={
					"Khi va chạm, $NaN_3$ phân hủy tạo khí $N_2$ làm phồng túi khí trong $0.03\\text{ s}$. Kỹ sư dùng số mol để quy đổi về khối lượng bột hóa chất."
				}
			/>
		)
		expect(airbagHookHtml).toContain('data-math-inline="0.03\\text{ s}"')
		expect(airbagHookHtml).not.toContain("bột hóa chất.$")
	})

	it("renders all 5 STEM fenced blocks (math-2d curves & vectors, math-3d shorthand, chem-2d molecular bonds, bio-diagram carrier, cs-graph directed weighted edges)", () => {
		expect(evaluateMath2DExpression("x^2 - 2*x + 1", 3)).toBe(4)
		expect(evaluateMath2DExpression("2sin(0) + cos(0)", 0)).toBe(1)

		const markdown = [
			"```math-2d",
			JSON.stringify({
				xDomain: [-4, 4],
				yDomain: [-4, 6],
				functions: [
					{ id: "parabola", expression: "x^2 - 2", labelLatex: "y = x^2 - 2" }
				],
				vectors: [
					{ id: "v0", tail: [0, 0], tip: [2, 3], labelLatex: "\\vec{v}_0" }
				]
			}),
			"```",
			"```math-3d",
			JSON.stringify({ preset: "tetrahedron_sabc" }),
			"```",
			"```chem-2d",
			JSON.stringify({ smiles: "CC(=O)O", caption: "Axit axetic" }),
			"```",
			"```bio-diagram",
			JSON.stringify({
				diagramKind: "dna_strand",
				nodes: [
					{
						id: "I-1",
						generation: 1,
						sex: "female",
						phenotype: "carrier",
						label: "I.1"
					}
				],
				sequenceTemplate: "5'-ATG CGA TAA-3'"
			}),
			"```",
			"```cs-graph",
			JSON.stringify({
				directed: true,
				nodes: [
					{ id: "S", label: "S", x: 50, y: 80 },
					{ id: "T", label: "T", x: 230, y: 80 }
				],
				edges: [{ from: "S", to: "T", weight: 12 }]
			}),
			"```"
		].join("\n")

		const html = renderToStaticMarkup(<StemMarkdownRenderer markdown={markdown} />)
		expect(html).toContain('data-stem-block="math-2d"')
		expect(html).toContain('data-math2d-curve="parabola"')
		expect(html).toContain('data-math2d-vector="v0"')
		expect(html).toContain('data-stem-block="math-3d"')
		expect(html).toContain('data-stem-block="chem-2d"')
		expect(html).toContain('data-slot="chem-2d-svg"')
		expect(html).toContain('data-chem-bond="2"')
		expect(html).toContain('data-stem-block="bio-diagram"')
		expect(html).toContain('data-slot="bio-sequence-template"')
		expect(html).toContain('data-stem-block="cs-graph"')
		expect(html).toContain('data-cs-edge="S-&gt;T"')
		expect(html).toContain('data-cs-arrow="S-&gt;T"')
		expect(html).toContain('data-cs-edge-weight="12"')

		expect(evaluateMath3DSurfaceExpression("x^2 - y^2", 3, 2)).toBe(5)
		const variationMarkdown = [
			"```math-2d",
			JSON.stringify({ functions: [{ fn: "x^2" }] }),
			"```",
			"```math-3d",
			JSON.stringify({ surfaceExpression: "x^2 - y^2" }),
			"```",
			"```bio-diagram",
			JSON.stringify({ steps: ["ADN", "mARN", "Protein"] }),
			"```",
			"```cs-graph",
			JSON.stringify({ directed: true, edges: [["A", "B", 7]] }),
			"```"
		].join("\n")
		const variationHtml = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={variationMarkdown} />
		)
		expect(variationHtml).not.toContain('data-slot="stem-block-error"')
		expect(variationHtml).toContain('data-math2d-curve="f1"')
		expect(variationHtml).toContain("data-math3d-surface-wire=")
		expect(variationHtml).toContain('data-math3d-surface-legend="x^2 - y^2"')
		expect(variationHtml).toContain('data-bio-step="S1"')
		expect(variationHtml).toContain('data-cs-edge="A-&gt;B"')
	})

	it("sanitizes synchronous XSS tags, event attributes, unsafe schemes, SVG data URLs, and streaming STEM fences", () => {
		expect(sanitizeStemMarkdownUrl("javascript:alert(1)", "link")).toBeNull()
		expect(
			sanitizeStemMarkdownUrl("&#x6a;avascript:alert(1)", "link")
		).toBeNull()
		expect(
			sanitizeStemMarkdownUrl(
				"data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+",
				"image"
			)
		).toBeNull()
		expect(
			sanitizeStemMarkdownUrl(
				"http://169.254.169.254/latest/meta-data",
				"image"
			)
		).toBeNull()
		expect(
			sanitizeStemMarkdownUrl("https://ahademy.edu.vn/diagram.png", "image")
		).toBe("https://ahademy.edu.vn/diagram.png")

		const xssComarkHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer
				markdown={[
					"Safe intro $F = ma$.",
					"<script>window.__xss = 1</script>",
					'<iframe src="https://evil.example/frame"></iframe>',
					'<img src="x" onerror="alert(1)" />',
					'<a href="javascript:alert(1)" onclick="alert(2)">Raw link</a>',
					'<div as="script">Morphed</div>',
					"[Click me](javascript:alert(1))",
					"[External docs](https://ahademy.edu.vn/docs)"
				].join("\n\n")}
			/>
		)
		expect(xssComarkHtml).not.toContain("<script")
		expect(xssComarkHtml).not.toContain("window.__xss")
		expect(xssComarkHtml).not.toContain("<iframe")
		expect(xssComarkHtml).not.toContain("onerror")
		expect(xssComarkHtml).not.toContain("onclick")
		expect(xssComarkHtml).not.toContain('href="javascript:')
		expect(xssComarkHtml).toContain('rel="noopener noreferrer"')
		expect(xssComarkHtml).toContain('href="https://ahademy.edu.vn/docs"')

		const unsafeStemImgHtml = renderToStaticMarkup(
			<StemMarkdownRenderer
				markdown={[
					"![xss](javascript:alert(1))",
					"![svg-xss](data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+)",
					"![ssrf](http://127.0.0.1:11434/api/tags)"
				].join("\n")}
			/>
		)
		expect(unsafeStemImgHtml).not.toContain("<img")

		const streamingHtml = renderToStaticMarkup(
			<StemMarkdownRenderer
				markdown={'Đồ thị đang vẽ:\n```math-2d\n{"_tag":"math-2d","functions":['}
				isStreaming={true}
			/>
		)
		expect(streamingHtml).toContain('data-slot="stem-streaming-fence-preview"')
		expect(streamingHtml).not.toContain('data-slot="stem-block-error"')
	})

	it("formats STEM LaTeX formulas without KaTeX CSS and renders StemMarkdownEditor with quick-insert math snippets", () => {
		expect(formatStemMathFormulaToDomText("n = \\frac{m}{M}")).toBe(
			"n = (m)/(M)"
		)
		expect(formatStemMathFormulaToDomText("\\sqrt{x^2 + 1}")).toBe("√(x² + 1)")
		expect(
			formatStemMathFormulaToDomText(
				"\\mathrm{Fe_2O_3} + 3\\mathrm{CO} \\rightarrow 2\\mathrm{Fe} + 3\\mathrm{CO_2}"
			)
		).toBe("Fe₂O₃ + 3CO → 2Fe + 3CO₂")
		expect(formatStemMathFormulaToDomText("\\alpha + \\beta = 90^\\circ")).toBe(
			"α + β = 90°"
		)

		const editorHtml = renderToStaticMarkup(
			<StemMarkdownEditor
				docId="node-0.1"
				value="Tính số mol $n = \frac{m}{M}$"
				onChange={() => {}}
				locale="vi"
			/>
		)
		expect(editorHtml).toContain('data-slot="stem-markdown-editor"')
		expect(editorHtml).toContain('data-doc-id="node-0.1"')
		expect(editorHtml).toContain('data-slot="stem-markdown-editor-toolbar"')
		expect(editorHtml).toContain('role="toolbar"')
		expect(editorHtml).toContain('data-slot="button-group"')
		expect(editorHtml).toContain('data-variant="outline"')
		expect(editorHtml).not.toContain("elevate")
		expect(editorHtml).toContain('data-slot="stem-markdown-editor-surface"')
		expect(editorHtml).toContain('data-slot="stem-markdown-editor-ssr-fallback"')
		expect(editorHtml).toContain("Tính số mol $n = \\frac{m}{M}$")
		expect(editorHtml).toContain('data-has-value="true"')
		const tabIndexZeroMatches = editorHtml.match(/tabIndex="0"|tabindex="0"/g)
		expect(tabIndexZeroMatches).toHaveLength(1)
		const tabIndexNegMatches = editorHtml.match(/tabIndex="-1"|tabindex="-1"/g)
		// Remaining snippet buttons plus the formula palette button participate in UiToolbar roving focus.
		expect(tabIndexNegMatches).toHaveLength(STEM_MARKDOWN_SNIPPETS.length)
		for (const snippet of STEM_MARKDOWN_SNIPPETS) {
			expect(editorHtml).toContain(`data-slot="stem-snippet-${snippet.id}"`)
		}
		expect(editorHtml).not.toContain("rounded-xl")
		expect(editorHtml).not.toContain("rounded-2xl")

		const readOnlyHtml = renderToStaticMarkup(
			<StemMarkdownEditor
				docId="node-ro"
				value=""
				onChange={() => {}}
				readOnly={true}
			/>
		)
		expect(readOnlyHtml).not.toContain('data-slot="stem-markdown-editor-toolbar"')
		expect(readOnlyHtml).toContain('data-slot="stem-markdown-editor-ssr-fallback"')
		expect(readOnlyHtml).toContain('data-has-value="false"')
	})
})

function createHeadlessStemView(initialDoc: string, cursorPos?: number): EditorView {
	const host = document.createElement("div")
	document.body.appendChild(host)
	const selection =
		cursorPos !== undefined
			? EditorSelection.cursor(cursorPos)
			: EditorSelection.cursor(initialDoc.length)
	const state = EditorState.create({
		doc: initialDoc,
		selection,
		extensions: [stemLivePreview(), keymap.of([...stemMarkdownKeymap()])]
	})
	return new EditorView({ state, parent: host })
}

describe("STEM Math Authoring: catalog, context, tabstops, matrices, rich rendering, and interactive editor", () => {
	it("parses template slot markers in numeric index order including nested braces", () => {
		const integral = parseStemMathTemplate(
			"\\int_{${1:a}}^{${2:b}} ${3:f(x)}\\,d${4:x}"
		)
		expect(integral.text).toBe("\\int_{a}^{b} f(x)\\,dx")
		expect(integral.slots).toHaveLength(4)
		expect(
			integral.slots.map((slot) => integral.text.slice(slot.from, slot.to))
		).toEqual(["a", "b", "f(x)", "x"])

		const reordered = parseStemMathTemplate("${2:x^{2}} + ${1:y}")
		expect(reordered.text).toBe("x^{2} + y")
		expect(
			reordered.slots.map((slot) => reordered.text.slice(slot.from, slot.to))
		).toEqual(["y", "x^{2}"])
	})

	it("replaces selected placeholder cleanly on repeated sqrt clicks and heals unclosed $ before chem-2d fences", () => {
		const sqrtSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "sqrt")
		const arrowSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "arrow")
		const chem2dSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "chem-2d")
		expect(sqrtSnippet).toBeDefined()
		expect(arrowSnippet).toBeDefined()
		expect(chem2dSnippet).toBeDefined()
		if (
			sqrtSnippet === undefined ||
			arrowSnippet === undefined ||
			chem2dSnippet === undefined
		) {
			return
		}

		const sqrtView = createHeadlessStemView("")
		try {
			insertStemSnippet(sqrtView, sqrtSnippet)
			expect(sqrtView.state.doc.toString()).toBe("$\\sqrt{x}$")
			const firstSel = sqrtView.state.selection.main
			expect(sqrtView.state.sliceDoc(firstSel.from, firstSel.to)).toBe("x")

			insertStemSnippet(sqrtView, sqrtSnippet)
			expect(sqrtView.state.doc.toString()).toBe("$\\sqrt{\\sqrt{x}}$")
			const secondSel = sqrtView.state.selection.main
			expect(sqrtView.state.sliceDoc(secondSel.from, secondSel.to)).toBe("x")
		} finally {
			sqrtView.destroy()
		}

		const unclosedLineDoc = "$\\mathrm{H_2O}"
		expect(analyzeMathSpanAt(unclosedLineDoc, unclosedLineDoc.length).kind).toBe(
			"unclosed-inline-math"
		)
		const nextLineDoc = "$\\mathrm{H_2O}\nnext line"
		expect(analyzeMathSpanAt(nextLineDoc, nextLineDoc.length).kind).toBe("prose")

		const reactionView = createHeadlessStemView(unclosedLineDoc)
		try {
			insertStemSnippet(reactionView, arrowSnippet)
			expect(reactionView.state.doc.toString()).toBe(
				"$\\mathrm{H_2O} \\rightarrow$"
			)
			insertStemSnippet(reactionView, chem2dSnippet)
			const finalDoc = reactionView.state.doc.toString()
			expect(finalDoc).toContain("$\\mathrm{H_2O} \\rightarrow$\n```chem-2d\n")
			expect(finalDoc).toContain('"smiles":"CCO"')
			expect(finalDoc.trimEnd().endsWith("```")).toBe(true)
		} finally {
			reactionView.destroy()
		}
	})

	it("detects completion triggers for keywords, operators, prose backslashes, and suppresses triggers inside code fences", () => {
		const sumMatch = detectMathCompletionTrigger("$sum$", 4)
		expect(sumMatch).not.toBeNull()
		if (sumMatch !== null) {
			const results = filterStemMathCommands(sumMatch)
			expect(results[0]?.id).toBe("sum")
		}

		const divMatch = detectMathCompletionTrigger("$2/$", 3)
		expect(divMatch?.kind).toBe("operator")
		expect(divMatch?.operator).toBe("/")
		expect(divMatch?.baseToken).toBe("2")
		if (divMatch !== null) {
			const results = filterStemMathCommands(divMatch)
			expect(results.map((c) => c.id)).toEqual([
				"divide",
				"frac",
				"slash",
				"div-symbol"
			])
			const divideCmd = results[0]
			expect(divideCmd).toBeDefined()
			if (divideCmd !== undefined) {
				const divView = createHeadlessStemView("$2/$", 3)
				try {
					insertStemMathCommand(divView, divideCmd, divMatch)
					expect(divView.state.doc.toString()).toBe("$\\frac{2}{b}$")
					const sel = divView.state.selection.main
					expect(divView.state.sliceDoc(sel.from, sel.to)).toBe("b")
				} finally {
					divView.destroy()
				}

				const fracDivMatch = detectMathCompletionTrigger("$\\frac{1}{2}/$", 13)
				expect(fracDivMatch?.kind).toBe("operator")
				expect(fracDivMatch?.operator).toBe("/")
				expect(fracDivMatch?.baseToken).toBe("\\frac{1}{2}")
				if (fracDivMatch !== null) {
					const fracDivView = createHeadlessStemView("$\\frac{1}{2}/$", 13)
					try {
						insertStemMathCommand(fracDivView, divideCmd, fracDivMatch)
						expect(fracDivView.state.doc.toString()).toBe(
							"$\\frac{\\frac{1}{2}}{b}$"
						)
					} finally {
						fracDivView.destroy()
					}
				}

				const nthRootDivMatch = detectMathCompletionTrigger(
					"$\\sqrt[3]{x}/$",
					13
				)
				expect(nthRootDivMatch?.kind).toBe("operator")
				expect(nthRootDivMatch?.operator).toBe("/")
				expect(nthRootDivMatch?.baseToken).toBe("\\sqrt[3]{x}")
				if (nthRootDivMatch !== null) {
					const nthRootDivView = createHeadlessStemView("$\\sqrt[3]{x}/$", 13)
					try {
						insertStemMathCommand(nthRootDivView, divideCmd, nthRootDivMatch)
						expect(nthRootDivView.state.doc.toString()).toBe(
							"$\\frac{\\sqrt[3]{x}}{b}$"
						)
					} finally {
						nthRootDivView.destroy()
					}
				}
			}
		}

		const powMatch = detectMathCompletionTrigger("$x^$", 3)
		expect(powMatch?.operator).toBe("^")
		if (powMatch !== null) {
			const results = filterStemMathCommands(powMatch)
			expect(results.map((c) => c.id)).toEqual([
				"exponent",
				"square",
				"cube",
				"power-half",
				"power-third",
				"inverse",
				"transpose"
			])
		}

		const sinMatch = detectMathCompletionTrigger("$sin$", 4)
		expect(sinMatch).not.toBeNull()
		if (sinMatch !== null) {
			const ids = filterStemMathCommands(sinMatch).map((c) => c.id)
			expect(ids).toEqual(["sin", "sinh", "asin"])
		}

		const mathMatrixMatch = detectMathCompletionTrigger("$matrix$", 7)
		expect(mathMatrixMatch).not.toBeNull()
		if (mathMatrixMatch !== null) {
			const ids = filterStemMathCommands(mathMatrixMatch).map((c) => c.id)
			expect(ids[0]).toBe("matrix")
			expect(ids).toEqual(
				expect.arrayContaining([
					"matrix",
					"vec-row",
					"vec-col",
					"det",
					"trace",
					"rank"
				])
			)
		}

		const proseMatrixMatch = detectMathCompletionTrigger("\\matrix", 7)
		expect(proseMatrixMatch?.insideMath).toBe(false)
		if (proseMatrixMatch !== null) {
			const ids = filterStemMathCommands(proseMatrixMatch).map((c) => c.id)
			expect(ids[0]).toBe("matrix")
			expect(ids).toEqual(
				expect.arrayContaining(["vec-row", "vec-col", "det", "trace", "rank"])
			)
		}

		const fenceDoc = '```chem-2d\n{"smiles":"sum"}\n```'
		const insideFencePos = fenceDoc.indexOf("sum") + 3
		expect(detectMathCompletionTrigger(fenceDoc, insideFencePos)).toBeNull()

		const unclosedFenceDoc = '```chem-2d\n{"smiles":"\\int'
		expect(
			detectMathCompletionTrigger(unclosedFenceDoc, unclosedFenceDoc.length)
		).toBeNull()

		const matrixBreakDoc = "$\\begin{pmatrix} 1 & 0 \\\\$"
		expect(
			detectMathCompletionTrigger(matrixBreakDoc, matrixBreakDoc.length - 1)
		).toBeNull()
	})

	it("navigates template placeholder slots with Tab and Shift+Tab and exits past closing $", () => {
		const intCmd = getStemMathCommandById("int")
		expect(intCmd).toBeDefined()
		if (intCmd === undefined) {
			return
		}
		const view = createHeadlessStemView("")
		try {
			insertStemMathCommand(view, intCmd)
			expect(view.state.doc.toString()).toBe("$\\int_{a}^{b} f(x)\\,dx$")
			expect(
				view.state.sliceDoc(
					view.state.selection.main.from,
					view.state.selection.main.to
				)
			).toBe("a")

			view.dispatch({
				changes: {
					from: view.state.selection.main.from,
					to: view.state.selection.main.to,
					insert: "0"
				},
				selection: EditorSelection.cursor(view.state.selection.main.from + 1)
			})

			expect(jumpNextMathTabstop(view)).toBe(true)
			expect(
				view.state.sliceDoc(
					view.state.selection.main.from,
					view.state.selection.main.to
				)
			).toBe("b")

			expect(jumpNextMathTabstop(view)).toBe(true)
			expect(
				view.state.sliceDoc(
					view.state.selection.main.from,
					view.state.selection.main.to
				)
			).toBe("f(x)")

			expect(jumpPrevMathTabstop(view)).toBe(true)
			expect(
				view.state.sliceDoc(
					view.state.selection.main.from,
					view.state.selection.main.to
				)
			).toBe("b")

			expect(jumpNextMathTabstop(view)).toBe(true)
			expect(jumpNextMathTabstop(view)).toBe(true)
			expect(
				view.state.sliceDoc(
					view.state.selection.main.from,
					view.state.selection.main.to
				)
			).toBe("x")

			expect(jumpNextMathTabstop(view)).toBe(true)
			expect(view.state.selection.main.head).toBe(view.state.doc.length)
			expect(view.state.field(mathTabstopField)).toBeNull()
			expect(jumpNextMathTabstop(view)).toBe(false)
		} finally {
			view.destroy()
		}
	})

	it("parses and transforms matrices (add/remove row & col, transpose, bracket style, and Shift+Enter / Shift+Space)", () => {
		const doc = "$$\\begin{pmatrix} 1 & 2 & 3 \\\\ 4 & 5 & 6 \\end{pmatrix}$$"
		const posOnTwo = doc.indexOf("2")
		const ctx = parseMatrixAtCursor(doc, posOnTwo)
		expect(ctx).not.toBeNull()
		if (ctx === null) {
			return
		}
		expect(ctx.env).toBe("pmatrix")
		expect(ctx.rowCount).toBe(2)
		expect(ctx.colCount).toBe(3)
		expect(ctx.cursorRow).toBe(0)
		expect(ctx.cursorCol).toBe(1)

		expect(insertMatrixRowBelow(ctx).insert).toBe(
			"\\begin{pmatrix} 1 & 2 & 3 \\\\ 0 & 0 & 0 \\\\ 4 & 5 & 6 \\end{pmatrix}"
		)
		expect(removeMatrixLastRow(ctx).insert).toBe(
			"\\begin{pmatrix} 1 & 2 & 3 \\end{pmatrix}"
		)
		expect(insertMatrixColumnRight(ctx).insert).toBe(
			"\\begin{pmatrix} 1 & 2 & 0 & 3 \\\\ 4 & 5 & 0 & 6 \\end{pmatrix}"
		)
		expect(removeMatrixLastColumn(ctx).insert).toBe(
			"\\begin{pmatrix} 1 & 2 \\\\ 4 & 5 \\end{pmatrix}"
		)
		expect(transposeMatrix(ctx).insert).toBe(
			"\\begin{pmatrix} 1 & 4 \\\\ 2 & 5 \\\\ 3 & 6 \\end{pmatrix}"
		)
		expect(setMatrixBracketStyle(ctx, "bmatrix").insert).toBe(
			"\\begin{bmatrix} 1 & 2 & 3 \\\\ 4 & 5 & 6 \\end{bmatrix}"
		)

		const matrixDoc = "$$\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}$$"
		const view = createHeadlessStemView(matrixDoc, matrixDoc.indexOf("1"))
		try {
			expect(handleMatrixAddRow(view)).toBe(true)
			expect(view.state.doc.toString()).toContain("1 & 0 \\\\ 0 & 0 \\\\ 0 & 1")
			expect(handleMatrixAddCol(view)).toBe(true)
			expect(view.state.doc.toString()).toContain("1 & 0 & 0")
		} finally {
			view.destroy()
		}

		const proseView = createHeadlessStemView("plain text", 5)
		try {
			expect(handleMatrixAddRow(proseView)).toBe(false)
			expect(handleMatrixAddCol(proseView)).toBe(false)
		} finally {
			proseView.destroy()
		}
	})

	it("renders integrals, limits, summations, nth roots, binomials, matrices, cases, and malformed partial LaTeX safely in both StemMarkdownRenderer and live preview DOM", () => {
		const richMarkdown = [
			"Tích phân $$\\int_{0}^{\\infty} f(x)\\,dx$$",
			"Giới hạn $\\lim_{x \\to 0} \\frac{\\sin(x)}{x} = 1$",
			"Tổng $\\sum_{i=1}^{n} a_i$, căn $\\sqrt[3]{x}$, tổ hợp $\\binom{n}{k}$",
			"Ma trận $$\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix} + \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$$",
			"Nhánh $$\\begin{cases} x & x \\ge 0 \\\\ -x & x < 0 \\end{cases}$$",
			"Đang gõ dở $\\frac{a}{$ và $\\begin{pmatrix} 1 & 2$"
		].join("\n\n")

		const html = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={richMarkdown} />
		)
		expect(html).toContain('data-math-bigop="int"')
		expect(html).toContain("∫")
		expect(html).toContain("∞")
		expect(html).toContain('data-math-bigop="lim"')
		expect(html).toContain('data-math-fn="sin"')
		expect(html).toContain('data-math-bigop="sum"')
		expect(html).toContain("∑")
		expect(html).toContain('data-math-nthroot="3"')
		expect(html).toContain('data-math-binom="true"')
		expect(html).toContain('data-math-matrix="pmatrix"')
		expect(html).toContain('data-math-matrix="bmatrix"')
		expect(html).toContain('data-math-matrix="cases"')
		expect(html).toContain("max-w-full overflow-x-auto")

		expect(formatStemMathFormulaToDomText("\\int_{0}^{\\infty} f(x)\\,dx")).toBe(
			"∫₀^(∞) f(x) dx"
		)
		expect(
			formatStemMathFormulaToDomText("\\lim_{x \\to 0} \\frac{\\sin(x)}{x}")
		).toBe("lim_(x → 0) (sin(x))/(x)")
		expect(formatStemMathFormulaToDomText("\\sum_{i=1}^{n} a_i")).toBe(
			"∑_(i=1)ⁿ a_i"
		)
		expect(formatStemMathFormulaToDomText("\\sqrt[3]{x}")).toBe("³√(x)")
		expect(
			formatStemMathFormulaToDomText(
				"\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}"
			)
		).toBe("((1, 0), (0, 1))")
		expect(
			formatStemMathFormulaToDomText(
				"\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}"
			)
		).toBe("[[a, b], [c, d]]")
		expect(
			formatStemMathFormulaToDomText(
				"\\begin{cases} x & x \\ge 0 \\\\ -x & x < 0 \\end{cases}"
			)
		).toBe("{ x, x ≥ 0; -x, x < 0 }")
		expect(() => formatStemMathFormulaToDomText("\\frac{a}{")).not.toThrow()
		expect(() =>
			formatStemMathFormulaToDomText("\\begin{pmatrix} 1 & 2")
		).not.toThrow()

		const domHost = document.createElement("div")
		appendFormattedMathNodes(
			domHost,
			"\\int_{0}^{\\infty} \\frac{\\sin(x)}{\\sqrt[3]{x}} + \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}"
		)
		expect(domHost.querySelector('[data-math-bigop="int"]')).not.toBeNull()
		expect(domHost.querySelector('[data-math-fn="sin"]')).not.toBeNull()
		expect(domHost.querySelector('[data-math-nthroot="3"]')).not.toBeNull()
		const matrixDom = domHost.querySelector('[data-math-matrix="pmatrix"]')
		expect(matrixDom).not.toBeNull()
		expect(
			matrixDom?.querySelectorAll(".cm-stem-matrix-cell")
		).toHaveLength(4)

		const malformedHost = document.createElement("div")
		expect(() =>
			appendFormattedMathNodes(
				malformedHost,
				"\\frac{a}{ + \\begin{pmatrix} 1 & 2"
			)
		).not.toThrow()
	})

	it("opens Corca-style suggestion popup on \\sum, inserts on Enter, shows matrix controls inside pmatrix, and opens categorized formula palette", async () => {
		let latestValue = ""
		const rendered = render(
			<StemMarkdownEditor
				docId="interactive-1"
				value=""
				locale="vi"
				onChange={(next) => {
					latestValue = next
				}}
			/>
		)

		const cmRoot = rendered.container.querySelector(".cm-editor")
		expect(cmRoot).not.toBeNull()
		const view =
			cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
		expect(view).not.toBeNull()
		if (view === null) {
			return
		}

		view.dispatch({
			changes: { from: 0, to: 0, insert: "\\sum" },
			selection: EditorSelection.cursor(4)
		})

		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
			).not.toBeNull()
		})
		const popup = document.querySelector(
			'[data-slot="stem-math-autocomplete-popup"]'
		)
		expect(popup?.textContent).toContain("Tổng sigma")
		expect(
			popup?.querySelector('[data-slot="stem-math-preview-glyph"]')
		).not.toBeNull()

		fireEvent.keyDown(view.contentDOM, { key: "Enter" })
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("$\\sum_{i=1}^{n} a_i$")
		})
		expect(latestValue).toBe("$\\sum_{i=1}^{n} a_i$")
		expect(
			document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
		).toBeNull()

		const matrixText = "$$\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}$$"
		view.dispatch({
			changes: { from: 0, to: view.state.doc.length, insert: matrixText },
			selection: EditorSelection.cursor(matrixText.indexOf("1"))
		})

		await waitFor(() => {
			expect(
				rendered.container.querySelector('[data-slot="stem-matrix-controls"]')
			).not.toBeNull()
		})

		const addRowBtn = rendered.container.querySelector(
			'[data-slot="matrix-add-row"]'
		)
		expect(addRowBtn).not.toBeNull()
		if (addRowBtn !== null) {
			fireEvent.click(addRowBtn)
		}
		await waitFor(() => {
			expect(view.state.doc.toString()).toContain("1 & 0 \\\\ 0 & 0 \\\\ 0 & 1")
		})

		const bmatrixBtn = rendered.container.querySelector(
			'[data-item-id="matrix-bracket-bmatrix"]'
		)
		expect(bmatrixBtn).not.toBeNull()
		if (bmatrixBtn !== null) {
			fireEvent.click(bmatrixBtn)
		}
		await waitFor(() => {
			expect(view.state.doc.toString()).toContain("\\begin{bmatrix}")
			expect(view.state.doc.toString()).toContain("\\end{bmatrix}")
		})

		const transposeBtn = rendered.container.querySelector(
			'[data-slot="matrix-transpose"]'
		)
		expect(transposeBtn).not.toBeNull()
		if (transposeBtn !== null) {
			fireEvent.click(transposeBtn)
		}
		await waitFor(() => {
			expect(view.state.doc.toString()).toContain(
				"\\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}"
			)
		})

		const paletteTrigger = rendered.container.querySelector(
			'[data-slot="stem-formula-palette-trigger"]'
		)
		expect(paletteTrigger).not.toBeNull()
		if (paletteTrigger !== null) {
			fireEvent.click(paletteTrigger)
		}
		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="stem-formula-palette-popover"]')
			).not.toBeNull()
		})
		const trigTab = document.querySelector(
			'[data-item-id="stem-palette-category-trigonometry"]'
		)
		expect(trigTab).not.toBeNull()
		expect(trigTab?.getAttribute("role")).toBe("radio")
		if (trigTab !== null) {
			fireEvent.click(trigTab)
		}
		const sinItem = document.querySelector('[data-slot="stem-palette-cmd-sin"]')
		expect(sinItem).not.toBeNull()
		if (sinItem !== null) {
			fireEvent.click(sinItem)
		}
		await waitFor(() => {
			expect(view.state.doc.toString()).toContain("\\sin(x)")
		})

		// Dismissing popup with Escape stays dismissed for the same trigger until cursor/text changes.
		view.dispatch({
			changes: { from: 0, to: view.state.doc.length, insert: "\\int" },
			selection: EditorSelection.cursor(4)
		})
		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
			).not.toBeNull()
		})
		fireEvent.keyDown(view.contentDOM, { key: "ArrowDown" })
		await waitFor(() => {
			const options = document.querySelectorAll(
				'[data-slot="stem-math-autocomplete-item"]'
			)
			expect(options[1]?.getAttribute("aria-selected")).toBe("true")
		})
		fireEvent.keyDown(view.contentDOM, { key: "Escape" })
		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
			).toBeNull()
		})

		// Refining the query resets active selection to index 0 (e.g., \s -> ArrowDown -> \sin selects sin, not arcsin)
		// and a trailing leaked beforeinput insertParagraph after Enter is prevented without wiping slot 1.
		view.dispatch({
			changes: { from: 0, to: view.state.doc.length, insert: "\\s" },
			selection: EditorSelection.cursor(2)
		})
		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
			).not.toBeNull()
		})
		fireEvent.keyDown(view.contentDOM, { key: "ArrowDown" })
		fireEvent.keyDown(view.contentDOM, { key: "ArrowDown" })
		await waitFor(() => {
			const options = document.querySelectorAll(
				'[data-slot="stem-math-autocomplete-item"]'
			)
			expect(options[2]?.getAttribute("aria-selected")).toBe("true")
		})
		view.dispatch({
			changes: { from: 2, to: 2, insert: "in" },
			selection: EditorSelection.cursor(4)
		})
		await waitFor(() => {
			const options = document.querySelectorAll(
				'[data-slot="stem-math-autocomplete-item"]'
			)
			expect(options[0]?.tagName).toBe("DIV")
			expect(options[0]?.getAttribute("role")).toBe("option")
			expect(options[0]?.getAttribute("data-command-id")).toBe("sin")
			expect(options[0]?.getAttribute("aria-selected")).toBe("true")
		})
		fireEvent.keyDown(view.contentDOM, { key: "Enter" })
		const leakedBeforeInput = new InputEvent("beforeinput", {
			inputType: "insertParagraph",
			cancelable: true
		})
		view.contentDOM.dispatchEvent(leakedBeforeInput)
		expect(leakedBeforeInput.defaultPrevented).toBe(true)

		// Guard is strictly one-shot: fast follow-up keystrokes after swallowing the leaked event are never prevented.
		const followUpParagraph = new InputEvent("beforeinput", {
			inputType: "insertParagraph",
			cancelable: true
		})
		view.contentDOM.dispatchEvent(followUpParagraph)
		expect(followUpParagraph.defaultPrevented).toBe(false)

		const followUpText = new InputEvent("beforeinput", {
			inputType: "insertText",
			data: "a",
			cancelable: true
		})
		view.contentDOM.dispatchEvent(followUpText)
		expect(followUpText.defaultPrevented).toBe(false)
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("$\\sin(x)$")
		})
		expect(
			view.state.sliceDoc(
				view.state.selection.main.from,
				view.state.selection.main.to
			)
		).toBe("x")
		rendered.unmount()
	})

	it("triggers bare-word LSP prose autocomplete for math keywords while never hijacking Vietnamese prose words", async () => {
		for (const word of ["sin", "int", "sum", "matrix", "pi", "ln"]) {
			const match = detectMathCompletionTrigger(`Tính ${word}`, 5 + word.length)
			expect(match, `expected prose-keyword match for ${word}`).not.toBeNull()
			expect(match?.kind).toBe("prose-keyword")
			expect(match?.insideMath).toBe(false)
			if (match !== null) {
				const cmds = filterStemMathCommands(match)
				expect(cmds.length).toBeGreaterThan(0)
				expect(cmds[0]?.id).toBe(word)
			}
		}

		const bareSin = detectMathCompletionTrigger("sin", 3)
		expect(bareSin).not.toBeNull()
		if (bareSin !== null) {
			expect(filterStemMathCommands(bareSin).map((c) => c.id)).toEqual([
				"sin",
				"sinh",
				"asin"
			])
		}

		const bareInt = detectMathCompletionTrigger("int", 3)
		expect(bareInt).not.toBeNull()
		if (bareInt !== null) {
			expect(filterStemMathCommands(bareInt).map((c) => c.id)).toEqual([
				"int",
				"indef-int"
			])
		}

		const bareMatrix = detectMathCompletionTrigger("matrix", 6)
		expect(bareMatrix).not.toBeNull()
		if (bareMatrix !== null) {
			expect(filterStemMathCommands(bareMatrix).map((c) => c.id)).toEqual([
				"matrix",
				"bmatrix",
				"vec-row",
				"vec-col",
				"det",
				"trace",
				"rank"
			])
		}

		const bareMatr = detectMathCompletionTrigger("matr", 4)
		expect(bareMatr?.kind).toBe("prose-keyword")
		if (bareMatr !== null) {
			expect(filterStemMathCommands(bareMatr)[0]?.id).toBe("matrix")
		}

		const bareThet = detectMathCompletionTrigger("thet", 4)
		expect(bareThet?.kind).toBe("prose-keyword")
		if (bareThet !== null) {
			expect(filterStemMathCommands(bareThet).map((c) => c.id)).toEqual([
				"theta"
			])
		}

		for (const vietnamesePhrase of [
			"học sinh",
			"sinh",
			"cho",
			"con",
			"tra",
			"the",
			"sub",
			"pow",
			"square",
			"inv",
			"transpose",
			"slash",
			"tính",
			"chính",
			"bình",
			"trong",
			"to",
			"co",
			"la",
			"ma",
			"in",
			"tr",
			"mat",
			"https://ahademy.edu.vn/sin",
			"console.log"
		]) {
			expect(
				detectMathCompletionTrigger(vietnamesePhrase, vietnamesePhrase.length),
				`unexpected prose-keyword trigger for "${vietnamesePhrase}"`
			).toBeNull()
		}

		// Cursor in the middle of an existing word must not trigger bare-word suggestions.
		expect(detectMathCompletionTrigger("học sinh", 7)).toBeNull()

		// Non-empty selection suppresses autocomplete triggers cleanly.
		const ctxWithSelection = analyzeEditorCursorContext("$\\frac{dy}{dx}$", 9, true)
		expect(ctxWithSelection.completionMatch).toBeNull()

		const rendered = render(
			<StemMarkdownEditor
				docId="bare-word-lsp"
				value=""
				locale="vi"
				onChange={() => {}}
			/>
		)
		try {
			const cmRoot = rendered.container.querySelector(".cm-editor")
			const view =
				cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
			expect(view).not.toBeNull()
			if (view === null) {
				return
			}

			view.dispatch({
				changes: { from: 0, to: 0, insert: "Tính sin" },
				selection: EditorSelection.cursor(8)
			})
			await waitFor(() => {
				expect(
					document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
				).not.toBeNull()
			})
			const popup = document.querySelector(
				'[data-slot="stem-math-autocomplete-popup"]'
			)
			expect(
				popup?.querySelector('[data-slot="stem-math-autocomplete-signature"]')
					?.textContent
			).toBe("\\sin(x)")
			expect(popup?.querySelector('[data-slot="kbd"]')?.textContent).toBe(
				"Enter"
			)
			expect(view.contentDOM.getAttribute("aria-controls")).toBe(
				popup?.getAttribute("id")
			)
			expect(view.contentDOM.getAttribute("aria-activedescendant")).toContain(
				"-opt-sin"
			)

			fireEvent.keyDown(view.contentDOM, { key: "Enter" })
			await waitFor(() => {
				expect(view.state.doc.toString()).toBe("Tính $\\sin(x)$")
			})
			expect(
				view.state.sliceDoc(
					view.state.selection.main.from,
					view.state.selection.main.to
				)
			).toBe("x")

			// Bare `matrix` in prose wraps cleanly into display math $$...$$.
			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: "matrix" },
				selection: EditorSelection.cursor(6)
			})
			await waitFor(() => {
				const firstOpt = document.querySelector(
					'[data-slot="stem-math-autocomplete-item"]'
				)
				expect(firstOpt?.getAttribute("data-command-id")).toBe("matrix")
			})
			fireEvent.keyDown(view.contentDOM, { key: "Tab" })
			await waitFor(() => {
				expect(view.state.doc.toString()).toBe(
					"$$\n\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}\n$$"
				)
			})
		} finally {
			rendered.unmount()
		}
	})

	it("keeps d/dx derivative insertion free of self-retriggering autocomplete and advances Tab slots cleanly", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="derivative-regression"
				value=""
				locale="vi"
				onChange={() => {}}
			/>
		)
		try {
			const cmRoot = rendered.container.querySelector(".cm-editor")
			const view =
				cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
			expect(view).not.toBeNull()
			if (view === null) {
				return
			}

			const derivativeBtn = rendered.container.querySelector(
				'[data-slot="stem-snippet-derivative"]'
			)
			expect(derivativeBtn).not.toBeNull()
			if (derivativeBtn !== null) {
				fireEvent.click(derivativeBtn)
			}

			await waitFor(() => {
				expect(view.state.doc.toString()).toBe("$\\frac{dy}{dx}$")
			})
			expect(
				view.state.sliceDoc(
					view.state.selection.main.from,
					view.state.selection.main.to
				)
			).toBe("y")
			expect(
				document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
			).toBeNull()

			fireEvent.keyDown(view.contentDOM, { key: "Tab" })
			await waitFor(() => {
				expect(
					view.state.sliceDoc(
						view.state.selection.main.from,
						view.state.selection.main.to
					)
				).toBe("x")
			})
			expect(view.state.doc.toString()).toBe("$\\frac{dy}{dx}$")

			fireEvent.keyDown(view.contentDOM, { key: "Tab" })
			await waitFor(() => {
				expect(view.state.selection.main.head).toBe(view.state.doc.length)
			})
			expect(view.state.doc.toString()).toBe("$\\frac{dy}{dx}$")
		} finally {
			rendered.unmount()
		}
	})

	it("fixes H2O + arrow overwrite, nested $x$/$$ inside math, outer tabstop preservation on inner \\infty, and unclosed $$ before chem-2d", () => {
		const chemSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "chem")
		const arrowSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "arrow")
		const inlineMathSnippet = STEM_MARKDOWN_SNIPPETS.find(
			(s) => s.id === "inline-math"
		)
		const displayMathSnippet = STEM_MARKDOWN_SNIPPETS.find(
			(s) => s.id === "display-math"
		)
		const chem2dSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "chem-2d")
		const intCmd = getStemMathCommandById("int")
		const inftyCmd = getStemMathCommandById("infty")

		expect(chemSnippet).toBeDefined()
		expect(arrowSnippet).toBeDefined()
		expect(inlineMathSnippet).toBeDefined()
		expect(displayMathSnippet).toBeDefined()
		expect(chem2dSnippet).toBeDefined()
		expect(intCmd).toBeDefined()
		expect(inftyCmd).toBeDefined()
		if (
			chemSnippet === undefined ||
			arrowSnippet === undefined ||
			inlineMathSnippet === undefined ||
			displayMathSnippet === undefined ||
			chem2dSnippet === undefined ||
			intCmd === undefined ||
			inftyCmd === undefined
		) {
			return
		}

		// 1. Clicking H2O then immediately clicking -> appends reaction arrow instead of overwriting H_2O.
		const chemView = createHeadlessStemView("")
		try {
			insertStemSnippet(chemView, chemSnippet)
			expect(chemView.state.doc.toString()).toBe("$\\mathrm{H_2O}$")
			insertStemSnippet(chemView, arrowSnippet)
			expect(chemView.state.doc.toString()).toBe(
				"$\\mathrm{H_2O} \\rightarrow$"
			)
		} finally {
			chemView.destroy()
		}

		// 2. Clicking $x$ inside math exits cleanly without nesting $, and clicking $$ inside inline math escapes onto a new display block.
		const inlineView = createHeadlessStemView("$x + y$", 3)
		try {
			insertStemSnippet(inlineView, inlineMathSnippet)
			expect(inlineView.state.doc.toString()).toBe("$x + y$")
			expect(inlineView.state.selection.main.head).toBe(7)

			inlineView.dispatch({ selection: EditorSelection.cursor(3) })
			insertStemSnippet(inlineView, displayMathSnippet)
			expect(inlineView.state.doc.toString()).toBe(
				"$x + y$\n$$\nn = \\frac{m}{M}\n$$"
			)
		} finally {
			inlineView.destroy()
		}

		// 3. Accepting 0-slot \infty inside slot 2 of \int preserves outer tabstop slots f(x) and x.
		const intView = createHeadlessStemView("")
		try {
			insertStemMathCommand(intView, intCmd)
			expect(jumpNextMathTabstop(intView)).toBe(true)
			const bSlot = intView.state.selection.main
			expect(intView.state.sliceDoc(bSlot.from, bSlot.to)).toBe("b")

			intView.dispatch({
				changes: { from: bSlot.from, to: bSlot.to, insert: "\\inf" },
				selection: EditorSelection.cursor(bSlot.from + 4)
			})
			const inftyMatch = detectMathCompletionTrigger(
				intView.state.doc.toString(),
				intView.state.selection.main.head
			)
			expect(inftyMatch).not.toBeNull()
			if (inftyMatch !== null) {
				insertStemMathCommand(intView, inftyCmd, inftyMatch)
			}
			expect(intView.state.doc.toString()).toBe(
				"$\\int_{a}^{\\infty} f(x)\\,dx$"
			)
			expect(jumpNextMathTabstop(intView)).toBe(true)
			expect(
				intView.state.sliceDoc(
					intView.state.selection.main.from,
					intView.state.selection.main.to
				)
			).toBe("f(x)")
			expect(jumpNextMathTabstop(intView)).toBe(true)
			expect(
				intView.state.sliceDoc(
					intView.state.selection.main.from,
					intView.state.selection.main.to
				)
			).toBe("x")
		} finally {
			intView.destroy()
		}

		// 4. Inserting chem-2d inside unclosed $$ closes the display math block before the fence.
		const unclosedDisplayView = createHeadlessStemView("$$\nx^2 + 1")
		try {
			insertStemSnippet(unclosedDisplayView, chem2dSnippet)
			const out = unclosedDisplayView.state.doc.toString()
			expect(out).toContain("$$\nx^2 + 1\n$$\n```chem-2d\n")
		} finally {
			unclosedDisplayView.destroy()
		}
	})

	it("colorizes active LaTeX source, Write Live Preview widgets, and Preview Mode with semantic math tokens", () => {
		const tokens = tokenizeLatexSource(
			"$\\int_{0}^{\\infty} \\sin(x) + 2\\alpha = \\pi$"
		)
		const kindByText = tokens.map((t) => [
			"$\\int_{0}^{\\infty} \\sin(x) + 2\\alpha = \\pi$".slice(t.from, t.to),
			t.kind
		])
		expect(kindByText).toContainEqual(["$", "delim"])
		expect(kindByText).toContainEqual(["\\int", "cmd"])
		expect(kindByText).toContainEqual(["0", "num"])
		expect(kindByText).toContainEqual(["\\infty", "num"])
		expect(kindByText).toContainEqual(["\\sin", "fn"])
		expect(kindByText).toContainEqual(["x", "var"])
		expect(kindByText).toContainEqual(["+", "op"])
		expect(kindByText).toContainEqual(["2", "num"])
		expect(kindByText).toContainEqual(["\\alpha", "var"])
		expect(kindByText).toContainEqual(["=", "op"])
		expect(kindByText).toContainEqual(["\\pi", "num"])

		const limTokens = tokenizeLatexSource("\\lim_{x \\to 0}")
		expect(limTokens[0]).toEqual({ from: 0, to: 4, kind: "cmd" })

		const plainTokens = tokenizePlainMathRun("2x + α = ∞")
		expect(plainTokens.map((t) => [t.text, t.kind])).toEqual([
			["2", "num"],
			["x", "var"],
			[" ", "plain"],
			["+", "op"],
			[" ", "plain"],
			["α", "var"],
			[" ", "plain"],
			["=", "op"],
			[" ", "plain"],
			["∞", "num"]
		])

		const previewHtml = renderToStaticMarkup(
			<StemMarkdownRenderer
				markdown={"$$\\int_{0}^{\\infty} \\sin(x) + 2\\alpha\\,dx$$\n\nInline $\\cos(\\theta) = 1$"}
			/>
		)
		expect(previewHtml).toContain("font-serif")
		expect(previewHtml).toContain("text-math-command")
		expect(previewHtml).toContain("text-math-fn")
		expect(previewHtml).toContain("text-math-var")
		expect(previewHtml).toContain("text-math-num")
		expect(previewHtml).toContain("text-math-op")
		expect(previewHtml).toContain("text-math-delim")

		const widgetHost = document.createElement("div")
		appendFormattedMathNodes(
			widgetHost,
			"\\int_{0}^{\\infty} \\sin(x) + \\mathrm{H_2O}"
		)
		expect(widgetHost.querySelector(".cm-math-cmd")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-fn")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-var")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-num")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-op")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-delim")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-stem-upright-text")).not.toBeNull()

		const activeSourceView = createHeadlessStemView(
			"$$\\int_{0}^{\\infty} \\sin(x) + 1$$",
			5
		)
		try {
			activeSourceView.contentDOM.focus()
			fireEvent.focus(activeSourceView.contentDOM)
			expect(
				activeSourceView.dom.querySelector(".cm-stem-math-source")
			).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-cmd")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-fn")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-var")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-num")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-op")).not.toBeNull()
			expect(
				activeSourceView.dom.querySelector(".cm-math-delim")
			).not.toBeNull()
		} finally {
			activeSourceView.destroy()
		}
	})

	it("supports UiToolbar roving keyboard focus across snippets and + Formulas, and UiSegmentedControl keyboard switching for matrix brackets", async () => {
		const matrixDoc = "$$\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}$$"
		const rendered = render(
			<StemMarkdownEditor
				docId="ui-sdk-keyboard"
				value={matrixDoc}
				locale="vi"
				onChange={() => {}}
			/>
		)
		try {
			const cmRoot = rendered.container.querySelector(".cm-editor")
			const view =
				cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
			expect(view).not.toBeNull()
			if (view === null) {
				return
			}

			const firstSnippet = rendered.container.querySelector<HTMLButtonElement>(
				`[data-slot="stem-snippet-${STEM_MARKDOWN_SNIPPETS[0]?.id}"]`
			)
			const secondSnippet = rendered.container.querySelector<HTMLButtonElement>(
				`[data-slot="stem-snippet-${STEM_MARKDOWN_SNIPPETS[1]?.id}"]`
			)
			const paletteTrigger = rendered.container.querySelector<HTMLButtonElement>(
				'[data-slot="stem-formula-palette-trigger"]'
			)
			expect(firstSnippet).not.toBeNull()
			expect(secondSnippet).not.toBeNull()
			expect(paletteTrigger).not.toBeNull()
			if (
				firstSnippet !== null &&
				secondSnippet !== null &&
				paletteTrigger !== null
			) {
				firstSnippet.focus()
				fireEvent.keyDown(firstSnippet, { key: "ArrowRight" })
				expect(document.activeElement).toBe(secondSnippet)
				fireEvent.keyDown(secondSnippet, { key: "End" })
				expect(document.activeElement).toBe(paletteTrigger)
			}

			view.dispatch({
				selection: EditorSelection.cursor(matrixDoc.indexOf("1"))
			})
			await waitFor(() => {
				expect(
					rendered.container.querySelector('[data-slot="stem-matrix-controls"]')
				).not.toBeNull()
			})

			const pmatrixRadio = rendered.container.querySelector<HTMLButtonElement>(
				'[data-item-id="matrix-bracket-pmatrix"]'
			)
			const bmatrixRadio = rendered.container.querySelector<HTMLButtonElement>(
				'[data-item-id="matrix-bracket-bmatrix"]'
			)
			expect(pmatrixRadio).not.toBeNull()
			expect(bmatrixRadio).not.toBeNull()
			if (pmatrixRadio !== null && bmatrixRadio !== null) {
				expect(pmatrixRadio.getAttribute("role")).toBe("radio")
				pmatrixRadio.focus()
				fireEvent.keyDown(pmatrixRadio, { key: "ArrowRight" })
				await waitFor(() => {
					expect(view.state.doc.toString()).toContain("\\begin{bmatrix}")
				})
				expect(document.activeElement).toBe(bmatrixRadio)
			}
		} finally {
			rendered.unmount()
		}
	})

	it("keeps autocomplete closed after accepting 0-slot \\infty inside \\int so Tab jumps to f(x)", async () => {
		const rendered = render(
			<StemMarkdownEditor
				docId="nested-infty-tabstop"
				value=""
				locale="vi"
				onChange={() => {}}
			/>
		)
		try {
			const cmRoot = rendered.container.querySelector(".cm-editor")
			const view =
				cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
			expect(view).not.toBeNull()
			if (view === null) {
				return
			}

			view.dispatch({
				changes: { from: 0, to: 0, insert: "int" },
				selection: EditorSelection.cursor(3)
			})
			await waitFor(() => {
				expect(
					document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
				).not.toBeNull()
			})
			fireEvent.keyDown(view.contentDOM, { key: "Enter" })
			await waitFor(() => {
				expect(view.state.doc.toString()).toBe("$\\int_{a}^{b} f(x)\\,dx$")
			})

			const slot1 = view.state.selection.main
			view.dispatch({
				changes: { from: slot1.from, to: slot1.to, insert: "0" },
				selection: EditorSelection.cursor(slot1.from + 1)
			})
			fireEvent.keyDown(view.contentDOM, { key: "Tab" })
			const slot2 = view.state.selection.main
			expect(view.state.sliceDoc(slot2.from, slot2.to)).toBe("b")

			view.dispatch({
				changes: { from: slot2.from, to: slot2.to, insert: "\\infty" },
				selection: EditorSelection.cursor(slot2.from + 6)
			})
			await waitFor(() => {
				expect(
					document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
				).not.toBeNull()
			})
			fireEvent.keyDown(view.contentDOM, { key: "Enter" })
			await waitFor(() => {
				expect(
					document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
				).toBeNull()
			})

			fireEvent.keyDown(view.contentDOM, { key: "Tab" })
			const slot3 = view.state.selection.main
			expect(view.state.sliceDoc(slot3.from, slot3.to)).toBe("f(x)")
		} finally {
			rendered.unmount()
		}
	})
})
