// @vitest-environment jsdom
import { EditorSelection, EditorState } from "@codemirror/state"
import { EditorView, keymap } from "@codemirror/view"
import {
	decodeStemBlockFence,
	makeMath3DPreset,
	makeMathGeometryPreset,
	STEM_FENCE_LANGUAGES
} from "@ahademy/domain"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { Effect } from "effect"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeAll, describe, expect, it, vi } from "vite-plus/test"
import { isCursorInsideMultilineStemBlock } from "../src/stem/stem-block-cursor"
import {
	analyzeEditorCursorContext,
	analyzeMathSpanAt,
	appendFormattedMathNodes,
	applyStemContextTransform,
	createCorcaMathInputHandler,
	detectMathCompletionTrigger,
	formatStemMathFormulaToDomText,
	handleMatrixAddCol,
	handleMatrixAddRow,
	handleSmartMathBackspace,
	insertMatrixColumnRight,
	insertMatrixRowBelow,
	insertStemMathCommand,
	insertStemSnippet,
	jumpNextMathTabstop,
	jumpPrevMathTabstop,
	mathTabstopField,
	normalizeUnicodeToLatexMath,
	parseMatrixAtCursor,
	PRIMARY_STEM_MARKDOWN_SNIPPETS,
	removeMatrixLastColumn,
	removeMatrixLastRow,
	setMatrixBracketStyle,
	STEM_MARKDOWN_SNIPPETS,
	StemMarkdownEditor,
	stemLivePreview,
	stemMarkdownKeymap,
	transposeMatrix,
	validateStemEditorDiagnostics,
	validateStemMathFormula
} from "../src/editor"
import {
	ComarkMarkdownRenderer,
	computeAutoFitMath2DViewport,
	computeCartesianAxisTicks,
	computeInitialMath2DViewport,
	evaluateMath2DExpression,
	evaluateMath3DSurfaceExpression,
	filterStemMathCommands,
	getStemMathCommandById,
	hasRenderableMath,
	highlightCodeTokens,
	isLikelyCurrencyDollar,
	layoutChem2D,
	parseStemMathTemplate,
	projectMath3DToSvg,
	resolveChemInput,
	sanitizeStemMarkdownUrl,
	STEM_EDITOR_CONTEXT_ACTIONS,
	STEM_MATH_COMMANDS,
	StemMarkdownRenderer,
	StemMathPreviewGlyph,
	StemRenderCache,
	tokenizeLatexSource,
	tokenizePlainMathRun
} from "../src/index"
import {
	ComarkReadingTimeBadge,
	parseComarkMarkdownSync,
	sanitizeComarkDocumentSync
} from "../src/stem/ComarkMarkdownRenderer"

beforeAll(() => {
	if (
		globalThis.Range !== undefined &&
		globalThis.Range.prototype.getBoundingClientRect === undefined
	) {
		globalThis.Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 0, 16)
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
		const dashedEdges = projection.edges2D.filter((edge) => edge.strokeDasharray !== undefined)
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

		const html = renderToStaticMarkup(<StemMarkdownRenderer markdown={markdown} cache={cache} />)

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

		const html = renderToStaticMarkup(<StemMarkdownRenderer markdown={markdown} />)

		expect(html).toContain('<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=="')
		expect(html).toContain('alt="Hình minh họa (image9.png)"')
		expect(html).not.toContain("![Hình minh họa")
		expect(html).toContain("Φ")
		expect(html).toContain(
			'class="inline font-sans font-bold not-italic tabular-nums text-foreground"'
		)
		expect(html).not.toContain('data-math-inline="\\Phi" class="inline-flex')
		expect(html).toContain(
			'<span class="mx-[0.05em] inline-flex flex-col items-end justify-center align-middle text-[0.72em] leading-[1.05] not-italic"><span><span class="not-italic tabular-nums text-math-num">56</span></span><span><span class="not-italic tabular-nums text-math-num">26</span></span></span><span class="not-italic font-bold text-foreground">Fe</span>'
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
			<ComarkMarkdownRenderer markdown={markdown} showReadingTime={true} showToc={true} />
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
				functions: [{ id: "parabola", expression: "x^2 - 2", labelLatex: "y = x^2 - 2" }],
				vectors: [{ id: "v0", tail: [0, 0], tip: [2, 3], labelLatex: "\\vec{v}_0" }]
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
		expect(sanitizeStemMarkdownUrl("&#x6a;avascript:alert(1)", "link")).toBeNull()
		expect(
			sanitizeStemMarkdownUrl(
				"data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+",
				"image"
			)
		).toBeNull()
		expect(sanitizeStemMarkdownUrl("http://169.254.169.254/latest/meta-data", "image")).toBeNull()
		expect(sanitizeStemMarkdownUrl("https://ahademy.edu.vn/diagram.png", "image")).toBe(
			"https://ahademy.edu.vn/diagram.png"
		)

		const xssComarkHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer
				markdown={[
					"Safe intro $F = ma$.",
					"<script>window.__xss = 1</script>",
					'<iframe src="https://evil.example/frame"></iframe>',
					'<img src="x" onerror="alert(1)" />',
					'<a href="javascript:alert(1)" onclick="alert(2)">Raw link</a>',
					'<div as="script">Morphed</div>',
					'<div class="[position:fixed] md:[position:_sticky]! text-sm">Arbitrary</div>',
					'::trap-alert{title="Safe" .title="hidden" ^class="fixed"}\nBody\n::',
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
		expect(xssComarkHtml).not.toContain("[position:fixed]")
		expect(xssComarkHtml).not.toContain("[position:_sticky]")
		expect(xssComarkHtml).not.toContain(".title")
		expect(xssComarkHtml).not.toContain("^class")
		expect(xssComarkHtml).toContain('class="text-sm"')
		expect(xssComarkHtml).toContain("Safe")
		expect(xssComarkHtml).toContain('rel="noopener noreferrer"')
		expect(xssComarkHtml).toContain('href="https://ahademy.edu.vn/docs"')

		const sanitizedAst = sanitizeComarkDocumentSync({
			nodes: [
				[
					"div",
					{
						class: "[position:fixed] md:[position:_sticky]! text-sm",
						".title": "hidden",
						"^class": "fixed",
						"@click": "alert(1)",
						"v-on:click": "alert(2)"
					},
					"Arbitrary"
				]
			],
			frontmatter: {},
			meta: {}
		})
		expect(sanitizedAst.nodes).toEqual([["div", { class: "text-sm" }, "Arbitrary"]])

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
		expect(formatStemMathFormulaToDomText("n = \\frac{m}{M}")).toBe("n = (m)/(M)")
		expect(formatStemMathFormulaToDomText("\\sqrt{x^2 + 1}")).toBe("√(x² + 1)")
		expect(
			formatStemMathFormulaToDomText(
				"\\mathrm{Fe_2O_3} + 3\\mathrm{CO} \\rightarrow 2\\mathrm{Fe} + 3\\mathrm{CO_2}"
			)
		).toBe("Fe₂O₃ + 3CO → 2Fe + 3CO₂")
		expect(formatStemMathFormulaToDomText("\\alpha + \\beta = 90^\\circ")).toBe("α + β = 90°")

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
		expect(editorHtml).toContain('role="separator"')
		expect(editorHtml).not.toContain('data-slot="stem-toolbar-scroll-left"')
		expect(editorHtml).not.toContain('data-slot="stem-toolbar-scroll-right"')
		expect(editorHtml).not.toContain("elevate")
		expect(editorHtml).toContain('data-slot="stem-markdown-editor-surface"')
		expect(editorHtml).toContain('data-slot="stem-markdown-editor-ssr-fallback"')
		expect(editorHtml).toContain("Tính số mol $n = \\frac{m}{M}$")
		expect(editorHtml).toContain('data-has-value="true"')
		const tabIndexZeroMatches = editorHtml.match(/tabIndex="0"|tabindex="0"/g)
		expect(tabIndexZeroMatches).toHaveLength(1)
		const tabIndexNegMatches = editorHtml.match(/tabIndex="-1"|tabindex="-1"/g)
		expect(tabIndexNegMatches).toHaveLength(PRIMARY_STEM_MARKDOWN_SNIPPETS.length + 2)
		expect(editorHtml).toContain('data-slot="stem-context-menu-trigger"')
		expect(editorHtml).toContain('data-slot="stem-toolbar-geometry"')
		for (const snippet of PRIMARY_STEM_MARKDOWN_SNIPPETS) {
			expect(editorHtml).toContain(`data-slot="stem-snippet-${snippet.id}"`)
		}
		expect(editorHtml).not.toContain("rounded-xl")
		expect(editorHtml).not.toContain("rounded-2xl")

		const readOnlyHtml = renderToStaticMarkup(
			<StemMarkdownEditor docId="node-ro" value="" onChange={() => {}} readOnly={true} />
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
		const integral = parseStemMathTemplate("\\int_{${1:a}}^{${2:b}} ${3:f(x)}\\,d${4:x}")
		expect(integral.text).toBe("\\int_{a}^{b} f(x)\\,dx")
		expect(integral.slots).toHaveLength(4)
		expect(integral.slots.map((slot) => integral.text.slice(slot.from, slot.to))).toEqual([
			"a",
			"b",
			"f(x)",
			"x"
		])

		const reordered = parseStemMathTemplate("${2:x^{2}} + ${1:y}")
		expect(reordered.text).toBe("x^{2} + y")
		expect(reordered.slots.map((slot) => reordered.text.slice(slot.from, slot.to))).toEqual([
			"y",
			"x^{2}"
		])
	})

	it("replaces selected placeholder cleanly on repeated sqrt clicks and heals unclosed $ before chem-2d fences", () => {
		const sqrtSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "sqrt")
		const arrowSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "arrow")
		const chem2dSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "chem-2d")
		expect(sqrtSnippet).toBeDefined()
		expect(arrowSnippet).toBeDefined()
		expect(chem2dSnippet).toBeDefined()
		if (sqrtSnippet === undefined || arrowSnippet === undefined || chem2dSnippet === undefined) {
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
			expect(reactionView.state.doc.toString()).toBe("$\\mathrm{H_2O} \\rightarrow$")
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
			expect(results.map((c) => c.id)).toEqual(["divide", "frac", "slash", "div-symbol"])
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
						expect(fracDivView.state.doc.toString()).toBe("$\\frac{\\frac{1}{2}}{b}$")
					} finally {
						fracDivView.destroy()
					}
				}

				const nthRootDivMatch = detectMathCompletionTrigger("$\\sqrt[3]{x}/$", 13)
				expect(nthRootDivMatch?.kind).toBe("operator")
				expect(nthRootDivMatch?.operator).toBe("/")
				expect(nthRootDivMatch?.baseToken).toBe("\\sqrt[3]{x}")
				if (nthRootDivMatch !== null) {
					const nthRootDivView = createHeadlessStemView("$\\sqrt[3]{x}/$", 13)
					try {
						insertStemMathCommand(nthRootDivView, divideCmd, nthRootDivMatch)
						expect(nthRootDivView.state.doc.toString()).toBe("$\\frac{\\sqrt[3]{x}}{b}$")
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
			expect(ids).toEqual(["sin", "sinh", "sin2", "asin"])
		}

		const mathMatrixMatch = detectMathCompletionTrigger("$matrix$", 7)
		expect(mathMatrixMatch).not.toBeNull()
		if (mathMatrixMatch !== null) {
			const ids = filterStemMathCommands(mathMatrixMatch).map((c) => c.id)
			expect(ids[0]).toBe("matrix")
			expect(ids).toEqual(
				expect.arrayContaining(["matrix", "vec-row", "vec-col", "det", "trace", "rank"])
			)
		}

		const proseMatrixMatch = detectMathCompletionTrigger("\\matrix", 7)
		expect(proseMatrixMatch?.insideMath).toBe(false)
		if (proseMatrixMatch !== null) {
			const ids = filterStemMathCommands(proseMatrixMatch).map((c) => c.id)
			expect(ids[0]).toBe("matrix")
			expect(ids).toEqual(expect.arrayContaining(["vec-row", "vec-col", "det", "trace", "rank"]))
		}

		const fenceDoc = '```chem-2d\n{"smiles":"sum"}\n```'
		const insideFencePos = fenceDoc.indexOf("sum") + 3
		expect(detectMathCompletionTrigger(fenceDoc, insideFencePos)).toBeNull()

		const unclosedFenceDoc = '```chem-2d\n{"smiles":"\\int'
		expect(detectMathCompletionTrigger(unclosedFenceDoc, unclosedFenceDoc.length)).toBeNull()

		const matrixBreakDoc = "$\\begin{pmatrix} 1 & 0 \\\\$"
		expect(detectMathCompletionTrigger(matrixBreakDoc, matrixBreakDoc.length - 1)).toBeNull()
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
				view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to)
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
				view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to)
			).toBe("b")

			expect(jumpNextMathTabstop(view)).toBe(true)
			expect(
				view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to)
			).toBe("f(x)")

			expect(jumpPrevMathTabstop(view)).toBe(true)
			expect(
				view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to)
			).toBe("b")

			expect(jumpNextMathTabstop(view)).toBe(true)
			expect(jumpNextMathTabstop(view)).toBe(true)
			expect(
				view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to)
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
		expect(removeMatrixLastRow(ctx).insert).toBe("\\begin{pmatrix} 1 & 2 & 3 \\end{pmatrix}")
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

		const html = renderToStaticMarkup(<StemMarkdownRenderer markdown={richMarkdown} />)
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

		expect(formatStemMathFormulaToDomText("\\int_{0}^{\\infty} f(x)\\,dx")).toBe("∫₀^(∞) f(x) dx")
		expect(formatStemMathFormulaToDomText("\\lim_{x \\to 0} \\frac{\\sin(x)}{x}")).toBe(
			"lim_(x → 0) (sin(x))/(x)"
		)
		expect(formatStemMathFormulaToDomText("\\sum_{i=1}^{n} a_i")).toBe("∑_(i=1)ⁿ a_i")
		expect(formatStemMathFormulaToDomText("\\sqrt[3]{x}")).toBe("³√(x)")
		expect(formatStemMathFormulaToDomText("\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}")).toBe(
			"((1, 0), (0, 1))"
		)
		expect(formatStemMathFormulaToDomText("\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}")).toBe(
			"[[a, b], [c, d]]"
		)
		expect(
			formatStemMathFormulaToDomText("\\begin{cases} x & x \\ge 0 \\\\ -x & x < 0 \\end{cases}")
		).toBe("{ x, x ≥ 0; -x, x < 0 }")
		expect(() => formatStemMathFormulaToDomText("\\frac{a}{")).not.toThrow()
		expect(() => formatStemMathFormulaToDomText("\\begin{pmatrix} 1 & 2")).not.toThrow()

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
		expect(matrixDom?.querySelectorAll(".cm-stem-matrix-cell")).toHaveLength(4)

		const malformedHost = document.createElement("div")
		expect(() =>
			appendFormattedMathNodes(malformedHost, "\\frac{a}{ + \\begin{pmatrix} 1 & 2")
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
		const view = cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
		expect(view).not.toBeNull()
		if (view === null) {
			return
		}

		view.dispatch({
			changes: { from: 0, to: 0, insert: "\\sum" },
			selection: EditorSelection.cursor(4)
		})

		await waitFor(() => {
			expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).not.toBeNull()
		})
		const popup = document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
		expect(popup?.textContent).toContain("Tổng sigma")
		expect(popup?.querySelector('[data-slot="stem-math-preview-glyph"]')).not.toBeNull()

		fireEvent.keyDown(view.contentDOM, { key: "Enter" })
		await waitFor(() => {
			expect(view.state.doc.toString()).toBe("$\\sum_{i=1}^{n} a_i$")
		})
		expect(latestValue).toBe("$\\sum_{i=1}^{n} a_i$")
		expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).toBeNull()

		const matrixText = "$$\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}$$"
		view.dispatch({
			changes: { from: 0, to: view.state.doc.length, insert: matrixText },
			selection: EditorSelection.cursor(matrixText.indexOf("1"))
		})

		await waitFor(() => {
			expect(rendered.container.querySelector('[data-slot="stem-matrix-controls"]')).not.toBeNull()
		})

		const addRowBtn = rendered.container.querySelector('[data-slot="matrix-add-row"]')
		expect(addRowBtn).not.toBeNull()
		if (addRowBtn !== null) {
			fireEvent.click(addRowBtn)
		}
		await waitFor(() => {
			expect(view.state.doc.toString()).toContain("1 & 0 \\\\ 0 & 0 \\\\ 0 & 1")
		})

		const bmatrixBtn = rendered.container.querySelector('[data-item-id="matrix-bracket-bmatrix"]')
		expect(bmatrixBtn).not.toBeNull()
		if (bmatrixBtn !== null) {
			fireEvent.click(bmatrixBtn)
		}
		await waitFor(() => {
			expect(view.state.doc.toString()).toContain("\\begin{bmatrix}")
			expect(view.state.doc.toString()).toContain("\\end{bmatrix}")
		})

		const transposeBtn = rendered.container.querySelector('[data-slot="matrix-transpose"]')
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
			expect(document.querySelector('[data-slot="stem-formula-palette-popover"]')).not.toBeNull()
		})
		const trigTab = document.querySelector('[data-item-id="stem-palette-category-trigonometry"]')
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
			expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).not.toBeNull()
		})
		fireEvent.keyDown(view.contentDOM, { key: "ArrowDown" })
		await waitFor(() => {
			const options = document.querySelectorAll('[data-slot="stem-math-autocomplete-item"]')
			expect(options[1]?.getAttribute("aria-selected")).toBe("true")
		})
		fireEvent.keyDown(view.contentDOM, { key: "Escape" })
		await waitFor(() => {
			expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).toBeNull()
		})

		// Refining the query resets active selection to index 0 (e.g., \s -> ArrowDown -> \sin selects sin, not arcsin)
		// and a trailing leaked beforeinput insertParagraph after Enter is prevented without wiping slot 1.
		view.dispatch({
			changes: { from: 0, to: view.state.doc.length, insert: "\\s" },
			selection: EditorSelection.cursor(2)
		})
		await waitFor(() => {
			expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).not.toBeNull()
		})
		fireEvent.keyDown(view.contentDOM, { key: "ArrowDown" })
		fireEvent.keyDown(view.contentDOM, { key: "ArrowDown" })
		await waitFor(() => {
			const options = document.querySelectorAll('[data-slot="stem-math-autocomplete-item"]')
			expect(options[2]?.getAttribute("aria-selected")).toBe("true")
		})
		view.dispatch({
			changes: { from: 2, to: 2, insert: "in" },
			selection: EditorSelection.cursor(4)
		})
		await waitFor(() => {
			const options = document.querySelectorAll('[data-slot="stem-math-autocomplete-item"]')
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
		expect(view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to)).toBe(
			"x"
		)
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
			expect(filterStemMathCommands(bareSin).map((c) => c.id)).toEqual(["sin", "sinh", "asin"])
		}

		const bareInt = detectMathCompletionTrigger("int", 3)
		expect(bareInt).not.toBeNull()
		if (bareInt !== null) {
			expect(filterStemMathCommands(bareInt).map((c) => c.id)).toEqual(["int", "indef-int"])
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
			expect(filterStemMathCommands(bareThet).map((c) => c.id)).toEqual(["theta"])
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
			<StemMarkdownEditor docId="bare-word-lsp" value="" locale="vi" onChange={() => {}} />
		)
		try {
			const cmRoot = rendered.container.querySelector(".cm-editor")
			const view = cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
			expect(view).not.toBeNull()
			if (view === null) {
				return
			}

			view.dispatch({
				changes: { from: 0, to: 0, insert: "Tính sin" },
				selection: EditorSelection.cursor(8)
			})
			await waitFor(() => {
				expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).not.toBeNull()
			})
			const popup = document.querySelector('[data-slot="stem-math-autocomplete-popup"]')
			expect(
				popup?.querySelector('[data-slot="stem-math-autocomplete-signature"]')?.textContent
			).toBe("\\sin(x)")
			expect(popup?.querySelector('[data-slot="kbd"]')?.textContent).toBe("Enter")
			expect(view.contentDOM.getAttribute("aria-controls")).toBe(popup?.getAttribute("id"))
			expect(view.contentDOM.getAttribute("aria-activedescendant")).toContain("-opt-sin")

			fireEvent.keyDown(view.contentDOM, { key: "Enter" })
			await waitFor(() => {
				expect(view.state.doc.toString()).toBe("Tính $\\sin(x)$")
			})
			expect(
				view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to)
			).toBe("x")

			// Bare `matrix` in prose wraps cleanly into display math $$...$$.
			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: "matrix" },
				selection: EditorSelection.cursor(6)
			})
			await waitFor(() => {
				const firstOpt = document.querySelector('[data-slot="stem-math-autocomplete-item"]')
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
			<StemMarkdownEditor docId="derivative-regression" value="" locale="vi" onChange={() => {}} />
		)
		try {
			const cmRoot = rendered.container.querySelector(".cm-editor")
			const view = cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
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
				view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to)
			).toBe("y")
			expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).toBeNull()

			fireEvent.keyDown(view.contentDOM, { key: "Tab" })
			await waitFor(() => {
				expect(
					view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to)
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
		const inlineMathSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "inline-math")
		const displayMathSnippet = STEM_MARKDOWN_SNIPPETS.find((s) => s.id === "display-math")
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
			expect(chemView.state.doc.toString()).toBe("$\\mathrm{H_2O} \\rightarrow$")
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
			expect(inlineView.state.doc.toString()).toBe("$x + y$\n$$\nn = \\frac{m}{M}\n$$")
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
			expect(intView.state.doc.toString()).toBe("$\\int_{a}^{\\infty} f(x)\\,dx$")
			expect(jumpNextMathTabstop(intView)).toBe(true)
			expect(
				intView.state.sliceDoc(intView.state.selection.main.from, intView.state.selection.main.to)
			).toBe("f(x)")
			expect(jumpNextMathTabstop(intView)).toBe(true)
			expect(
				intView.state.sliceDoc(intView.state.selection.main.from, intView.state.selection.main.to)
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
		const tokens = tokenizeLatexSource("$\\int_{0}^{\\infty} \\sin(x) + 2\\alpha = \\pi$")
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
		expect(previewHtml).toContain("font-sans")
		expect(previewHtml).toContain("tabular-nums")
		expect(previewHtml).toContain("text-math-command")
		expect(previewHtml).toContain("text-math-fn")
		expect(previewHtml).toContain("text-math-var")
		expect(previewHtml).toContain("text-math-num")
		expect(previewHtml).toContain("text-math-op")
		expect(previewHtml).toContain("text-math-delim")

		const widgetHost = document.createElement("div")
		appendFormattedMathNodes(widgetHost, "\\int_{0}^{\\infty} \\sin(x) + \\mathrm{H_2O}")
		expect(widgetHost.querySelector(".cm-math-cmd")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-fn")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-var")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-num")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-op")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-math-delim")).not.toBeNull()
		expect(widgetHost.querySelector(".cm-stem-upright-text")).not.toBeNull()

		const activeSourceView = createHeadlessStemView("$$\\int_{0}^{\\infty} \\sin(x) + 1$$", 5)
		try {
			activeSourceView.contentDOM.focus()
			fireEvent.focus(activeSourceView.contentDOM)
			expect(activeSourceView.dom.querySelector(".cm-stem-math-source")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-cmd")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-fn")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-var")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-num")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-op")).not.toBeNull()
			expect(activeSourceView.dom.querySelector(".cm-math-delim")).not.toBeNull()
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
			const view = cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
			expect(view).not.toBeNull()
			if (view === null) {
				return
			}

			const firstSnippet = rendered.container.querySelector<HTMLButtonElement>(
				`[data-slot="stem-snippet-${PRIMARY_STEM_MARKDOWN_SNIPPETS[0]?.id}"]`
			)
			const secondSnippet = rendered.container.querySelector<HTMLButtonElement>(
				`[data-slot="stem-snippet-${PRIMARY_STEM_MARKDOWN_SNIPPETS[1]?.id}"]`
			)
			const paletteTrigger = rendered.container.querySelector<HTMLButtonElement>(
				'[data-slot="stem-formula-palette-trigger"]'
			)
			expect(firstSnippet).not.toBeNull()
			expect(secondSnippet).not.toBeNull()
			expect(paletteTrigger).not.toBeNull()
			if (firstSnippet !== null && secondSnippet !== null && paletteTrigger !== null) {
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
			<StemMarkdownEditor docId="nested-infty-tabstop" value="" locale="vi" onChange={() => {}} />
		)
		try {
			const cmRoot = rendered.container.querySelector(".cm-editor")
			const view = cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
			expect(view).not.toBeNull()
			if (view === null) {
				return
			}

			view.dispatch({
				changes: { from: 0, to: 0, insert: "int" },
				selection: EditorSelection.cursor(3)
			})
			await waitFor(() => {
				expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).not.toBeNull()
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
				expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).not.toBeNull()
			})
			fireEvent.keyDown(view.contentDOM, { key: "Enter" })
			await waitFor(() => {
				expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).toBeNull()
			})

			fireEvent.keyDown(view.contentDOM, { key: "Tab" })
			const slot3 = view.state.selection.main
			expect(view.state.sliceDoc(slot3.from, slot3.to)).toBe("f(x)")
		} finally {
			rendered.unmount()
		}
	})

	it("renders numeric Cartesian coordinates (0, 1, 2, 3...) and clipped unclamped curves on math-2d charts", () => {
		const defaultTicks = computeCartesianAxisTicks(-5, 5, 10)
		expect(defaultTicks.step).toBe(1)
		expect(defaultTicks.ticks).toEqual([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5])

		const wideTicks = computeCartesianAxisTicks(-10, 10, 10)
		expect(wideTicks.step).toBe(2)
		expect(wideTicks.ticks).toEqual([-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10])

		const html = renderToStaticMarkup(
			<StemMarkdownRenderer
				markdown={
					'```math-2d\n{"_tag":"math-2d","functions":[{"id":"f1","expression":"x^2 - 2*x"}]}\n```'
				}
			/>
		)
		expect(html).toContain('data-math2d-grid="true"')
		expect(html).toContain('data-math2d-ticks="true"')
		expect(html).toContain('data-math2d-origin="0"')
		for (const n of ["-4", "-3", "-2", "-1", "1", "2", "3", "4"]) {
			expect(html).toContain(`data-math2d-x-tick="${n}"`)
			expect(html).toContain(`data-math2d-y-tick="${n}"`)
		}
		expect(html).toContain("paint-order:stroke fill")
		expect(html).toContain("text-anchor:middle")
		expect(html).toContain("text-anchor:end")
		expect(html).toContain("<clipPath")
		expect(html).toContain("clip-path=")

		const curveMatch = html.match(/data-math2d-curve="f1"[^>]*points="([^"]+)"/)
		expect(curveMatch).not.toBeNull()
		const yCoords = (curveMatch?.[1] ?? "").split(" ").map((pair) => Number(pair.split(",")[1]))
		const clampedAtTop = yCoords.filter((y) => Math.abs(y - 18) < 0.01)
		expect(clampedAtTop.length).toBeLessThanOrEqual(2)
		expect(yCoords.some((y) => y < 18)).toBe(true)
	})

	it("keeps long function glyphs contained in autocomplete and palette boxes and switches palette categories cleanly", async () => {
		const rendered = render(
			<StemMarkdownEditor docId="glyph-box-containment" value="" locale="vi" onChange={() => {}} />
		)
		try {
			const cmRoot = rendered.container.querySelector(".cm-editor")
			const view = cmRoot instanceof HTMLElement ? EditorView.findFromDOM(cmRoot) : null
			expect(view).not.toBeNull()
			if (view === null) {
				return
			}

			view.dispatch({
				changes: { from: 0, to: 0, insert: "sin" },
				selection: EditorSelection.cursor(3)
			})
			await waitFor(() => {
				expect(document.querySelector('[data-slot="stem-math-autocomplete-popup"]')).not.toBeNull()
			})

			const arcsinItem = document.querySelector<HTMLElement>(
				'[data-slot="stem-math-autocomplete-item"][data-command-id="asin"]'
			)
			expect(arcsinItem).not.toBeNull()
			const autoGlyphBox = arcsinItem?.querySelector<HTMLElement>(
				'[data-slot="stem-autocomplete-glyph-box"]'
			)
			expect(autoGlyphBox?.className).toContain("overflow-hidden")
			expect(autoGlyphBox?.className).toContain("w-[5.25rem]")
			expect(autoGlyphBox?.className).toContain("h-9")
			const autoGlyph = autoGlyphBox?.querySelector<HTMLElement>(
				'[data-slot="stem-math-preview-glyph"]'
			)
			expect(autoGlyph?.className).toContain("text-xs")
			expect(autoGlyph?.className).toContain("whitespace-nowrap")
			const autoName = arcsinItem?.querySelector<HTMLElement>(".text-sm.font-semibold")
			expect(autoName?.textContent).toBeTruthy()
			const autoSig = arcsinItem?.querySelector<HTMLElement>(
				'[data-slot="stem-math-autocomplete-signature"]'
			)
			expect(autoSig?.className).toContain("text-xs")

			const paletteTrigger = rendered.container.querySelector<HTMLButtonElement>(
				'[data-slot="stem-formula-palette-trigger"]'
			)
			expect(paletteTrigger).not.toBeNull()
			if (paletteTrigger !== null) {
				fireEvent.click(paletteTrigger)
			}
			await waitFor(() => {
				expect(document.querySelector('[data-slot="stem-formula-palette-popover"]')).not.toBeNull()
			})

			const trigTab = document.querySelector<HTMLButtonElement>(
				'[data-item-id="stem-palette-category-trigonometry"]'
			)
			const calcTab = document.querySelector<HTMLButtonElement>(
				'[data-item-id="stem-palette-category-calculus"]'
			)
			expect(trigTab).not.toBeNull()
			expect(calcTab).not.toBeNull()
			if (trigTab !== null) {
				fireEvent.click(trigTab)
			}
			await waitFor(() => {
				expect(trigTab?.getAttribute("data-checked")).toBe("")
				expect(calcTab?.getAttribute("data-checked")).toBeNull()
			})

			const paletteArcsin = document.querySelector<HTMLButtonElement>(
				'[data-slot="stem-palette-cmd-asin"]'
			)
			const paletteGlyphBox = paletteArcsin?.querySelector<HTMLElement>(
				'[data-slot="stem-palette-glyph-box"]'
			)
			expect(paletteGlyphBox?.className).toContain("overflow-hidden")
			expect(paletteGlyphBox?.className).toContain("w-[4.75rem]")
			expect(paletteArcsin?.querySelector(".text-\\[13px\\].font-semibold")).not.toBeNull()
		} finally {
			rendered.unmount()
		}
	})

	it("auto-fits out-of-range math-2d expressions (10, 20, -30) and supports interactive zoom and reset controls", () => {
		const highParabola = computeInitialMath2DViewport({
			functions: [{ id: "f1", expression: "x^2 + 20" }],
			vectors: [],
			baseXDomain: [-5, 5],
			baseYDomain: [-5, 5]
		})
		expect(highParabola.yMax).toBeGreaterThanOrEqual(25)

		const shiftedLine = computeInitialMath2DViewport({
			functions: [{ id: "f1", expression: "2*x - 30" }],
			vectors: [],
			baseXDomain: [-5, 5],
			baseYDomain: [-5, 5]
		})
		expect(shiftedLine.xMax).toBeGreaterThanOrEqual(15)
		expect(shiftedLine.yMin).toBeLessThanOrEqual(-30)

		const bigVector = computeAutoFitMath2DViewport({
			functions: [],
			vectors: [{ id: "v1", tail: [0, 0], tip: [20, -30] }],
			baseXDomain: [-5, 5],
			baseYDomain: [-5, 5]
		})
		expect(bigVector.xMax).toBeGreaterThanOrEqual(20)
		expect(bigVector.yMin).toBeLessThanOrEqual(-30)

		const rendered = render(
			<StemMarkdownRenderer
				markdown={
					'```math-2d\n{"_tag":"math-2d","functions":[{"id":"f1","expression":"x^2 - 2*x"}]}\n```'
				}
			/>
		)
		try {
			const figure = rendered.container.querySelector<HTMLElement>('[data-stem-block="math-2d"]')
			expect(figure?.getAttribute("data-math2d-x-domain")).toBe("-5,5")

			const zoomOutBtn = rendered.container.querySelector<HTMLButtonElement>(
				'[data-slot="math2d-zoom-out"]'
			)
			const zoomInBtn = rendered.container.querySelector<HTMLButtonElement>(
				'[data-slot="math2d-zoom-in"]'
			)
			const resetBtn = rendered.container.querySelector<HTMLButtonElement>(
				'[data-slot="math2d-reset"]'
			)
			expect(zoomOutBtn).not.toBeNull()
			expect(resetBtn?.getAttribute("aria-disabled")).toBe("true")

			if (zoomOutBtn !== null) {
				fireEvent.click(zoomOutBtn)
				fireEvent.click(zoomOutBtn)
			}
			expect(figure?.getAttribute("data-math2d-x-domain")).toBe("-20,20")
			expect(resetBtn?.getAttribute("aria-disabled")).not.toBe("true")
			expect(rendered.container.querySelector('[data-math2d-x-tick="10"]')).not.toBeNull()
			expect(rendered.container.querySelector('[data-math2d-x-tick="-10"]')).not.toBeNull()

			if (zoomInBtn !== null) {
				fireEvent.click(zoomInBtn)
			}
			expect(figure?.getAttribute("data-math2d-x-domain")).toBe("-10,10")

			if (resetBtn !== null) {
				fireEvent.click(resetBtn)
			}
			expect(figure?.getAttribute("data-math2d-x-domain")).toBe("-5,5")
		} finally {
			rendered.unmount()
		}
	})

	it("resolves LaTeX and condensed chemical formulas (C_2H_5OH, C6H6, C2H2, H2O) into accurate 2D molecular structures with centered labels and captions", () => {
		const ethanolLatex = resolveChemInput("C_2H_5OH")
		expect(ethanolLatex.resolvedSmiles).toBe("CCO")
		expect(ethanolLatex.displayFormula).toBe("C₂H₅OH")

		const ethanolPlain = resolveChemInput("C2H5OH")
		expect(ethanolPlain.resolvedSmiles).toBe("CCO")

		const pentanol = resolveChemInput("C_5H_{11}OH")
		expect(pentanol.resolvedSmiles).toBe("CCCCCO")
		expect(pentanol.displayFormula).toBe("C₅H₁₁OH")

		const ethanolLayout = layoutChem2D("C_2H_5OH")
		expect(ethanolLayout.atoms.map((a) => a.symbol)).toEqual(["C", "C", "O"])
		expect(ethanolLayout.atoms.map((a) => a.displayLabel)).toEqual(["H₃C", "CH₂", "OH"])
		expect(ethanolLayout.bonds).toHaveLength(2)

		const benzeneLayout = layoutChem2D("C_6H_6")
		expect(benzeneLayout.resolved.resolvedSmiles).toBe("c1ccccc1")
		expect(benzeneLayout.atoms).toHaveLength(6)
		expect(benzeneLayout.bonds.filter((b) => b.order === 2)).toHaveLength(3)
		expect(benzeneLayout.bonds.filter((b) => b.inRing)).toHaveLength(6)

		const ethyneLayout = layoutChem2D("C_2H_2")
		expect(ethyneLayout.bonds).toHaveLength(1)
		expect(ethyneLayout.bonds[0]?.order).toBe(3)

		const waterLayout = layoutChem2D("H_2O")
		expect(waterLayout.atoms.map((a) => a.symbol)).toEqual(["O", "H", "H"])
		expect(waterLayout.bonds).toHaveLength(2)

		const html = renderToStaticMarkup(
			<StemMarkdownRenderer
				markdown={'```chem-2d\n{"_tag":"chem-2d","smiles":"C_2H_5OH","label":"Ethanol"}\n```'}
			/>
		)
		expect(html).toContain('data-chem-resolved-smiles="CCO"')
		expect(html).toContain("C₂H₅OH")
		expect(html).toContain('data-slot="chem-2d-caption"')
		expect(html).toContain("Ethanol")
		expect(html).toContain('data-chem-label="H₃C"')
		expect(html).toContain('data-chem-label="CH₂"')
		expect(html).toContain('data-chem-label="OH"')
		expect(html).toContain("text-anchor:middle")
		expect(html).toContain("dominant-baseline:central")
	})

	it("hardens ComarkMarkdownRenderer against :prop dynamic bindings, blocked tags, ping/children, and fixed/sticky viewport hijacking while keeping <pre> mounted across re-renders", () => {
		const hostileMarkdown = [
			'<div class="fixed fixed! inset-0 z-50 sm:sticky sm:sticky! !fixed table-fixed text-foreground" :href="javascript:alert(1)" :is="script" ping="https://evil.example/ping" children="injected" data-evil="nope">Nội dung an toàn</div>',
			'<a href="https://example.com/safe" ping="https://tracker.example/ping" :to="javascript:alert(1)" background="javascript:alert(2)">Liên kết</a>',
			"<dialog open>Giả mạo hộp thoại</dialog>",
			'<portal src="https://evil.example"></portal>',
			'<fencedframe src="https://evil.example"></fencedframe>',
			'<area href="javascript:alert(1)" />',
			"<marquee>Cuộn chữ lạ</marquee>",
			"<canvas>Khung vẽ lạ</canvas>",
			"<custom-widget>Khối chưa khai báo</custom-widget>",
			"Giá đúng $2\\\\$ và $5\\\\$ trong công thức.",
			"```ts",
			"const answer = 42",
			"```"
		].join("\n\n")

		const html = renderToStaticMarkup(<ComarkMarkdownRenderer markdown={hostileMarkdown} />)
		expect(html).toContain("Nội dung an toàn")
		expect(html).toContain("table-fixed")
		expect(html).not.toMatch(/(?<![\w-])fixed!?(?![\w-])/)
		expect(html).not.toContain("sticky")
		expect(html).not.toContain("ping=")
		expect(html).not.toContain(":href")
		expect(html).not.toContain(":is")
		expect(html).not.toContain(":to")
		expect(html).not.toContain("data-evil")
		expect(html).not.toContain("background=")
		expect(html).not.toContain("injected")
		expect(html).not.toContain("<dialog")
		expect(html).not.toContain("<portal")
		expect(html).not.toContain("<fencedframe")
		expect(html).not.toContain("<area")
		expect(html).not.toContain("<marquee")
		expect(html).not.toContain("<canvas")
		expect(html).not.toContain("<custom-widget")
		expect(html).toContain('data-comark-math="inline"')

		const sharedCache = new StemRenderCache(16)
		const codeDoc = "```ts\nconst stable = true\n```"
		const mounted = render(
			<ComarkMarkdownRenderer markdown={codeDoc} cache={sharedCache} locale="vi" />
		)
		try {
			const preBefore = mounted.container.querySelector('[data-slot="comark-code-block"]')
			expect(preBefore).not.toBeNull()
			mounted.rerender(
				<ComarkMarkdownRenderer markdown={codeDoc} cache={sharedCache} locale="en" />
			)
			const preAfter = mounted.container.querySelector('[data-slot="comark-code-block"]')
			expect(preAfter).toBe(preBefore)
		} finally {
			mounted.unmount()
		}
	})

	it("blocks trailing-dot, 127.0.0.0/8, fc00::/7, and IPv4-mapped IPv6 image hosts, caps deep LaTeX recursion, auto-fits Y on explicit math-2d X domains, and inserts $$ from Formula Palette", async () => {
		const blockedImageUrls = [
			"https://localhost./probe.png",
			"https://sub.localhost/probe.png",
			"https://127.0.0.1./probe.png",
			"https://127.0.0.2/probe.png",
			"https://127.255.255.254/probe.png",
			"https://metadata.google.internal./probe.png",
			"https://[fc00::1]/probe.png",
			"https://[fd12:3456:789a::1]/probe.png",
			"https://[::ffff:127.0.0.1]/probe.png",
			"https://[::ffff:7f00:1]/probe.png",
			"https://[::ffff:a9fe:a9fe]/probe.png",
			"https://[::ffff:a00:1]/probe.png",
			"https://[::ffff:c0a8:1]/probe.png",
			"https://[::ffff:ac10:1]/probe.png",
			"https://[::ffff:0:0]/probe.png"
		]
		for (const url of blockedImageUrls) {
			expect(sanitizeStemMarkdownUrl(url, "image"), url).toBeNull()
		}
		expect(sanitizeStemMarkdownUrl("https://cdn.ahademy.vn/fig-1.png", "image")).toBe(
			"https://cdn.ahademy.vn/fig-1.png"
		)

		const deepBraces = `${"{".repeat(80)}x + 1${"}".repeat(80)}`
		const deepFracs = Array.from({ length: 35 }).reduce<string>((acc) => `\\frac{${acc}}{2}`, "x")
		const deepHtml = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={`$${deepBraces}$ và $$${deepFracs}$$`} />
		)
		expect(deepHtml).toContain("x + 1")

		const explicitDomainViewport = computeInitialMath2DViewport({
			functions: [{ id: "f1", expression: "x^2 + 10" }],
			vectors: [],
			baseXDomain: [0, 20],
			baseYDomain: [-5, 5]
		})
		expect(explicitDomainViewport.xMin).toBe(0)
		expect(explicitDomainViewport.xMax).toBe(20)
		expect(explicitDomainViewport.yMin).toBeLessThanOrEqual(10)
		expect(explicitDomainViewport.yMax).toBeGreaterThanOrEqual(410)

		const changes: Array<string> = []
		const rendered = render(
			<StemMarkdownEditor
				docId="palette-display-math-test"
				value=""
				locale="vi"
				onChange={(next) => {
					changes.push(next)
				}}
			/>
		)
		try {
			const paletteTrigger = rendered.container.querySelector<HTMLButtonElement>(
				'[data-slot="stem-formula-palette-trigger"]'
			)
			expect(paletteTrigger).not.toBeNull()
			fireEvent.click(paletteTrigger!)

			const displayMathBtn = await waitFor(() => {
				const el = document.querySelector<HTMLButtonElement>(
					'[data-slot="stem-palette-cmd-display-math"]'
				)
				expect(el).not.toBeNull()
				return el!
			})
			fireEvent.click(displayMathBtn)

			await waitFor(() => {
				expect(changes.at(-1)).toContain("$$")
			})
			expect(changes.at(-1)).toBe("$$\nn = \\frac{m}{M}\n$$")
		} finally {
			rendered.unmount()
		}
	})

	it("renders \\circ vs degree, \\ce equations, \\xrightarrow, \\cancel, \\boxed, \\underbrace, aligned/orcases, odd roots, code highlighting, MDC blocks, and all 5 P0 STEM fences", () => {
		expect(evaluateMath2DExpression("x^(1/3)", -8)).toBeCloseTo(-2, 5)
		expect(evaluateMath2DExpression("cbrt(x)", -27)).toBeCloseTo(-3, 5)

		const formulaHtml = renderToStaticMarkup(
			<StemMarkdownRenderer
				markdown={[
					"Hàm hợp $(f \\circ g)(x)$ và góc $90^\\circ$.",
					"Phương trình hóa học: $\\ce{2H2 + O2 -> 2H2O}$ và $\\xrightarrow[t^\\circ]{\\text{xt}} \\cancel{x} + \\boxed{y} + \\underbrace{a + b}_{n}$",
					"$$\\begin{aligned}x &= 1 \\\\ y &= 2\\end{aligned}$$"
				].join("\n\n")}
			/>
		)
		expect(formulaHtml).toContain("∘")
		expect(formulaHtml.replace(/<[^>]+>/g, "")).toContain("90°")
		expect(formulaHtml).toContain('data-math-ce="2H2 + O2 -&gt; 2H2O"')
		expect(formulaHtml).toContain('data-math-matrix="aligned"')
		expect(formulaHtml).toContain("line-through")

		const richMd = [
			"```python",
			"def solve(n):\n  return n * 2 # double",
			"```",
			"",
			'::spoiler{title="Gợi ý giải nhanh"}',
			"Dùng bất đẳng thức Cauchy.",
			"::",
			"",
			'::trap-alert{title="Sai dấu"}',
			"Nhớ đổi chiều bất đẳng thức khi nhân số âm.",
			"::",
			"",
			"```variation-table",
			JSON.stringify({
				xValues: ["-\\infty", "0", "+\\infty"],
				derivativeRow: ["-", "0", "+"],
				functionRow: [
					{ text: "+\\infty", trend: "down" },
					{ text: "-1", trend: "up" },
					{ text: "+\\infty", trend: "none" }
				]
			}),
			"```",
			"```logic-tree",
			JSON.stringify({
				treeKind: "probability",
				branches: [{ id: "A", label: "A", weight: "0.5" }]
			}),
			"```",
			"```data-chart",
			JSON.stringify({
				categories: ["A", "B"],
				series: [{ name: "S", values: [3, 7] }]
			}),
			"```",
			"```physics-diagram",
			JSON.stringify({
				diagramKind: "free_body",
				elements: [{ id: "m", kind: "block", label: "m", x: 100, y: 100 }]
			}),
			"```",
			"```chem-diagram",
			JSON.stringify({
				diagramKind: "energy_profile",
				species: [
					{ id: "R", label: "R", y: 60 },
					{ id: "P", label: "P", y: 20 }
				]
			}),
			"```"
		].join("\n")

		const comarkHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer markdown={richMd} variant="compact" />
		)
		expect(comarkHtml).toContain('data-comark-variant="compact"')
		expect(comarkHtml).toContain('data-language="python"')
		expect(comarkHtml).toContain('data-comark-mdc="spoiler"')
		expect(comarkHtml).toContain('data-comark-mdc="trap-alert"')
		expect(comarkHtml).toContain('data-stem-block="variation-table"')
		expect(comarkHtml).toContain('data-stem-block="logic-tree"')
		expect(comarkHtml).toContain('data-stem-block="data-chart"')
		expect(comarkHtml).toContain('data-stem-block="physics-diagram"')
		expect(comarkHtml).toContain('data-stem-block="chem-diagram"')
	})

	it("aligns mismatched VariationTable rows with asymptotes caption, localizes Comark MDC blocks with prop aliases, formats math-2d legend LaTeX, and renders dihybrid Punnett squares", () => {
		const vtAndPunnettMd = [
			"```variation-table",
			JSON.stringify({
				xValues: ["-\\infty", "0", "2", "+\\infty"],
				derivativeRow: ["+", "0", "-", "0", "+"],
				functionRow: [
					{ text: "-\\infty", trend: "up" },
					{ text: "4", trend: "down" },
					{ text: "0", trend: "up" },
					{ text: "+\\infty", trend: "none" }
				],
				asymptotes: ["TCĐ: x = 1"]
			}),
			"```",
			"```math-2d",
			JSON.stringify({
				xDomain: [-2, 2],
				yDomain: [-1, 5],
				functions: [{ id: "f1", expression: "x^2", labelLatex: "y = x^2" }],
				vectors: []
			}),
			"```",
			"```bio-diagram",
			JSON.stringify({
				diagramKind: "punnett_square",
				nodes: [],
				punnett: { parentA: "AaBb", parentB: "AaBb" }
			}),
			"```"
		].join("\n")

		const stemHtml = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={vtAndPunnettMd} locale="en" />
		)
		expect(stemHtml).toContain("Variation Table")
		expect(stemHtml).toContain('data-slot="variation-table-asymptotes"')
		expect(stemHtml).toContain("TCĐ: x = 1")
		expect(stemHtml).toContain("colspan=")
		expect(stemHtml).toContain("<sup")
		expect(stemHtml).not.toContain("y = x^2")
		expect(stemHtml).toContain('data-bio-punnett="true"')
		expect(stemHtml).toContain("AABB")
		expect(stemHtml).toContain("AaBb")
		expect(stemHtml).toContain("aabb")

		const mdcAliasesMd = [
			'::spoiler{label="Expand walkthrough"}',
			"Hidden answer",
			"::",
			"",
			"::step-walkthrough",
			'::step{n="2" label="Simplify"}',
			"Cancel terms.",
			"::",
			"::",
			"",
			'::trap-alert{when="Denominator zero"}',
			"Check domain first.",
			"::"
		].join("\n")

		const comarkEnHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer markdown={mdcAliasesMd} locale="en" />
		)
		expect(comarkEnHtml).toContain("Expand walkthrough")
		expect(comarkEnHtml).toContain("Step 2")
		expect(comarkEnHtml).toContain("Simplify")
		expect(comarkEnHtml).toContain("Denominator zero")
	})

	it("renders interactive problem-type-tabs and standalone problem-type-tab MDC blocks", () => {
		const tabsMd = [
			":::::problem-type-tabs",
			'::::problem-type-tab{title="Dạng 1: Khởi động" badge="3 ví dụ"}',
			"Giải thích gốc rễ cho dạng 1.",
			"",
			":::step-walkthrough",
			'::step{number="1" title="Bắt đầu từ ví dụ"}',
			"Nội dung bước 1 của dạng 1.",
			"::",
			":::",
			"",
			'::spoiler{title="Kiểm tra nhanh"}',
			"Đáp án nhanh dạng 1.",
			"::",
			"::::",
			"",
			'::::problem-type-tab{title="Dạng 2: Nâng cao" badge="3 ví dụ"}',
			"Nội dung chuyên sâu dạng 2.",
			"",
			":::method-compare",
			'::method-tab{title="Góc nhìn 1"}',
			"Cách nhìn thứ nhất.",
			"::",
			'::method-tab{title="Góc nhìn 2"}',
			"Cách nhìn thứ hai.",
			"::",
			":::",
			"::::",
			":::::"
		].join("\n")

		const ssrHtml = renderToStaticMarkup(<ComarkMarkdownRenderer markdown={tabsMd} locale="vi" />)
		expect(ssrHtml).toContain('data-comark-mdc="problem-type-tabs"')
		expect(ssrHtml).toContain("Dạng 1: Khởi động")
		expect(ssrHtml).toContain("Dạng 2: Nâng cao")
		expect(ssrHtml).toContain("3 ví dụ")
		expect(ssrHtml).toContain("Nội dung bước 1 của dạng 1.")

		const { getByRole, queryByText } = render(
			<ComarkMarkdownRenderer markdown={tabsMd} locale="vi" />
		)
		expect(queryByText("Nội dung bước 1 của dạng 1.")).not.toBeNull()

		const tab2Trigger = getByRole("tab", { name: /Dạng 2: Nâng cao/ })
		fireEvent.click(tab2Trigger)
		expect(queryByText("Cách nhìn thứ nhất.")).not.toBeNull()
		expect(queryByText("Cách nhìn thứ hai.")).not.toBeNull()

		const standaloneMd = [
			'::problem-type-tab{title="Dạng riêng" badge="Mở rộng"}',
			"Nội dung độc lập.",
			"::"
		].join("\n")
		const standaloneHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer markdown={standaloneMd} locale="vi" />
		)
		expect(standaloneHtml).toContain('data-comark-mdc="problem-type-tab"')
		expect(standaloneHtml).toContain("Dạng riêng")
		expect(standaloneHtml).toContain("Nội dung độc lập.")

		const fallbackAndStrayMd = [
			":::::problem-type-tabs",
			"Stray note inside wrapper.",
			"",
			"::::problem-type-tab",
			"English untitled tab 1 body.",
			"::::",
			"",
			"::::problem-type-tab",
			"English untitled tab 2 body.",
			"::::",
			":::::"
		].join("\n")
		cleanup()
		const enRendered = render(<ComarkMarkdownRenderer markdown={fallbackAndStrayMd} locale="en" />)
		const enTabButtons = enRendered.getAllByRole("tab")
		expect(enTabButtons).toHaveLength(2)
		expect(enTabButtons[0]?.textContent).toBe("Type 1")
		expect(enTabButtons[1]?.textContent).toBe("Type 2")
		expect(enRendered.queryByText("Stray note inside wrapper.")).not.toBeNull()

		const inlineTitleMd = [
			":::::problem-type-tabs",
			'::::problem-type-tab{title="Dạng 1: Bảng $2 \\times 2$ và vòng `for`" badge="$n \\ge 1$"}',
			"Nội dung tab 1.",
			"::::",
			'::::problem-type-tab{title="Dạng 2: Mở rộng"}',
			"Nội dung tab 2.",
			"::::",
			'::::problem-type-tab{title="Dạng 3: Thử thách"}',
			"Nội dung tab 3.",
			"::::",
			":::::",
			"",
			'::trap-alert{title="Vướng vòng `while` với $x^2$"}',
			"Giải thích cảnh báo.",
			"::"
		].join("\n")
		cleanup()
		const inlineRendered = render(<ComarkMarkdownRenderer markdown={inlineTitleMd} locale="vi" />)
		expect(
			inlineRendered.container.querySelectorAll('[data-comark-math="inline"]').length
		).toBeGreaterThanOrEqual(3)
		expect(
			inlineRendered.container.querySelectorAll("button code, div code").length
		).toBeGreaterThanOrEqual(2)
		fireEvent.click(inlineRendered.getByRole("tab", { name: /Dạng 3/ }))
		expect(inlineRendered.queryByText("Nội dung tab 3.")).not.toBeNull()

		const twoTabNextMd = [
			":::::problem-type-tabs",
			'::::problem-type-tab{title="Bài mới A"}',
			"Nội dung bài mới A.",
			"::::",
			'::::problem-type-tab{title="Bài mới B"}',
			"Nội dung bài mới B.",
			"::::",
			":::::"
		].join("\n")
		inlineRendered.rerender(<ComarkMarkdownRenderer markdown={twoTabNextMd} locale="vi" />)
		expect(inlineRendered.queryByText("Nội dung bài mới A.")).not.toBeNull()

		const emptyTabsHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer
				markdown={[":::problem-type-tabs", "Empty wrapper.", ":::"].join("\n")}
				locale="vi"
			/>
		)
		expect(emptyTabsHtml).toContain('data-comark-mdc="problem-type-tabs"')
		expect(emptyTabsHtml).toContain("Empty wrapper.")
	})

	it("matches renderer parity in live preview widgets for \\ce, \\xrightarrow, \\cancel, \\boxed, \\overline, \\widehat, \\underbrace, orcases, aligned, and stacked scripts", () => {
		const host = document.createElement("div")
		appendFormattedMathNodes(
			host,
			"\\ce{2H2 + O2 -> 2H2O} + \\xrightarrow[t^\\circ]{xt} + \\cancel{x} + \\boxed{2} + \\overline{z} + \\widehat{ABC} + \\underbrace{a+b}_{t} + X_{1}^{2} + \\begin{orcases} x=1 \\\\ x=-1 \\end{orcases}"
		)
		expect(host.querySelector("[data-math-ce]")).not.toBeNull()
		expect(host.querySelector("[data-math-xarrow]")).not.toBeNull()
		expect(host.querySelector("[data-math-cancel]")).not.toBeNull()
		expect(host.querySelector("[data-math-boxed]")).not.toBeNull()
		expect(host.querySelector("[data-math-overline]")).not.toBeNull()
		expect(host.querySelector("[data-math-hat]")).not.toBeNull()
		expect(host.querySelector("[data-math-brace]")).not.toBeNull()
		expect(host.querySelector("[data-math-stacked-scripts]")).not.toBeNull()
		expect(host.querySelector('[data-math-matrix="orcases"]')).not.toBeNull()
		expect(formatStemMathFormulaToDomText("\\ce{H2O} + \\boxed{42}")).toContain("42")
	})

	it("guards currency dollars, reports syntax diagnostics, and validates all 10 STEM slash block templates against schema", () => {
		expect(isLikelyCurrencyDollar("Giá $123 mỗi cuốn", 4, 0)).toBe(true)
		expect(analyzeMathSpanAt("Giá $123 mỗi cuốn", 10).insideMath).toBe(false)
		expect(analyzeMathSpanAt("Giá $10 và $20 hôm nay", 10).insideMath).toBe(false)
		expect(analyzeMathSpanAt("Ta có $x + 1 = 2$", 10).insideMath).toBe(true)

		expect(validateStemMathFormula("\\frac{1}", 0, 10)?.code).toBe("incomplete-frac")
		expect(validateStemMathFormula("x^{2 + 1", 0, 10)?.code).toBe("unbalanced-braces")
		expect(validateStemMathFormula("\\begin{cases} x \\\\ y", 0, 20)?.code).toBe(
			"unclosed-environment"
		)

		const docDiags = validateStemEditorDiagnostics(
			"Thiếu đóng $x + 1\n\n```math-2d\n{broken json}\n```"
		)
		expect(docDiags.some((d) => d.code === "unclosed-inline-math")).toBe(true)
		expect(docDiags.some((d) => d.code === "invalid-stem-block")).toBe(true)

		for (const lang of STEM_FENCE_LANGUAGES) {
			const cmd = STEM_MATH_COMMANDS.find((entry) => entry.id === lang)
			expect(cmd, `Missing slash block command for ${lang}`).toBeDefined()
			const raw = parseStemMathTemplate(cmd!.rawTemplate).text
			const bodyMatch = raw.match(/^```[a-z0-9-]+\n([\s\S]*?)\n```$/)
			expect(bodyMatch, `Malformed fence for ${lang}`).not.toBeNull()
			const valid = Effect.runSync(
				decodeStemBlockFence(lang, bodyMatch![1]!).pipe(
					Effect.match({ onFailure: () => false, onSuccess: () => true })
				)
			)
			expect(valid, `Template for ${lang} failed StemBlockSpec schema`).toBe(true)
		}
	})

	it("detects / slash blocks, @ mentions, normalizes Unicode math, handles smart backspace, aligned Shift+Enter, and context transforms", () => {
		const slashMatch = detectMathCompletionTrigger("/bbt", 4, false, {
			enableSlashBlocks: true
		})
		expect(slashMatch?.kind).toBe("slash-block")
		const slashItems = slashMatch ? filterStemMathCommands(slashMatch, 8) : []
		expect(slashItems.some((c) => c.id === "variation-table")).toBe(true)

		const mentionMatch = detectMathCompletionTrigger("Xem @ham-so", 11, false, {
			enableMentions: true
		})
		expect(mentionMatch?.kind).toBe("mention")
		expect(mentionMatch?.query).toBe("ham-so")
		expect(
			detectMathCompletionTrigger("user@ahademy.vn", 15, false, {
				enableMentions: true
			})
		).toBeNull()

		expect(normalizeUnicodeToLatexMath("x² + α ≤ ∞")).toBe("x^{2} + \\alpha  \\le  \\infty ")

		const view = createHeadlessStemView("$\\alpha + \\frac{1}{2}$", 7)
		try {
			expect(handleSmartMathBackspace(view)).toBe(true)
			expect(view.state.doc.toString()).toBe("$ + \\frac{1}{2}$")

			view.dispatch({
				changes: {
					from: 0,
					to: view.state.doc.length,
					insert: "$\\begin{aligned} x &= 1 \\end{aligned}$"
				},
				selection: EditorSelection.cursor(23)
			})
			expect(handleMatrixAddRow(view)).toBe(true)
			expect(view.state.doc.toString()).toContain("\\\\ &= ")

			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: "$x = 2$" },
				selection: EditorSelection.range(1, 6)
			})
			applyStemContextTransform(view, "wrap-boxed")
			expect(view.state.doc.toString()).toBe("$\\boxed{x = 2}$")
		} finally {
			view.destroy()
		}
	})

	it("renders inline, composer (write/preview), and document (split preview + live formula bar + searchable palette) variants", async () => {
		cleanup()
		const onSubmit = vi.fn()
		const inlineView = render(
			<StemMarkdownEditor
				docId="inline-test"
				variant="inline"
				value="$x^2 + 1$"
				onChange={() => {}}
				onSubmit={onSubmit}
			/>
		)
		expect(inlineView.container.querySelector('[data-variant="inline"]')).not.toBeNull()
		expect(inlineView.container.querySelector('[data-slot="stem-editor-shortcut-hint"]')).toBeNull()
		inlineView.unmount()

		const composerView = render(
			<StemMarkdownEditor
				docId="composer-test"
				variant="composer"
				value="Kết quả $\\boxed{42}$"
				onChange={() => {}}
			/>
		)
		expect(
			composerView.container.querySelector(".cm-editor.cm-stem-composer-variant")
		).not.toBeNull()
		fireEvent.click(composerView.getByRole("radio", { name: "Xem trước" }))
		expect(
			composerView.container.querySelector('[data-slot="stem-editor-live-preview"]')
		).not.toBeNull()
		fireEvent.click(composerView.getByRole("radio", { name: "Soạn thảo" }))
		expect(
			composerView.container.querySelector('[data-slot="stem-markdown-editor-surface"] .cm-editor')
		).not.toBeNull()
		composerView.unmount()

		const docView = render(
			<StemMarkdownEditor
				docId="doc-split-test"
				variant="document"
				enableSplitPreview
				defaultSplitPreview
				previewMode="comark"
				value="$\\frac{a}{b}$"
				onChange={() => {}}
			/>
		)
		expect(docView.container.querySelector('[data-slot="stem-editor-live-preview"]')).not.toBeNull()
		const splitToggle = docView.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-split-preview-toggle"]'
		)
		expect(splitToggle).not.toBeNull()
		fireEvent.click(splitToggle!)
		expect(
			docView.container.querySelector('[data-slot="stem-markdown-editor-surface"] .cm-editor')
		).not.toBeNull()
		fireEvent.click(splitToggle!)
		expect(
			docView.container.querySelector('[data-slot="stem-markdown-editor-surface"] .cm-editor')
		).not.toBeNull()

		const paletteTrigger = docView.container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-formula-palette-trigger"]'
		)
		expect(paletteTrigger).not.toBeNull()
		fireEvent.click(paletteTrigger!)
		await waitFor(() => {
			expect(document.querySelector('[data-slot="stem-formula-palette-popover"]')).not.toBeNull()
		})
		const searchBox = document.querySelector<HTMLInputElement>('input[role="searchbox"]')
		expect(searchBox).not.toBeNull()
		fireEvent.change(searchBox!, { target: { value: "bảng biến thiên" } })
		expect(document.querySelector('[data-slot="stem-palette-cmd-variation-table"]')).not.toBeNull()
		docView.unmount()
	})

	it("handles <=> interactive typing, smart backspace on \\frac{1}{2}, currency alongside math, and Comark MDC templates", () => {
		expect(hasRenderableMath("Giá $10 và $20 không phải toán")).toBe(false)
		expect(hasRenderableMath("Giá $50 và $x^2 + 1$")).toBe(true)
		expect(hasRenderableMath("$$\nx^2 + 1\n$$")).toBe(true)
		expect(formatStemMathFormulaToDomText("{}_{26}^{56}\\mathrm{Fe}")).not.toContain("{}")

		const parent = document.createElement("div")
		document.body.appendChild(parent)
		const view = new EditorView({
			state: EditorState.create({
				doc: "$\\frac{1}{2}$",
				selection: EditorSelection.cursor(12),
				extensions: [
					stemLivePreview(),
					createCorcaMathInputHandler(),
					keymap.of([...stemMarkdownKeymap()])
				]
			}),
			parent
		})
		try {
			expect(handleSmartMathBackspace(view)).toBe(true)
			expect(view.state.doc.toString()).toBe("$$")

			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: "$a <=$" },
				selection: EditorSelection.cursor(5)
			})
			const inputHandlers = view.state.facet(EditorView.inputHandler)
			const docBefore = "$a \\le $"
			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: docBefore },
				selection: EditorSelection.cursor(7)
			})
			let handled = false
			for (const handler of inputHandlers) {
				if (handler(view, 7, 7, ">", () => view.state.update({}))) {
					handled = true
					break
				}
			}
			expect(handled).toBe(true)
			expect(view.state.doc.toString()).toBe("$a \\Leftrightarrow $")

			view.dispatch({
				changes: {
					from: 0,
					to: view.state.doc.length,
					insert: "Giá $50 và $x^2$"
				},
				selection: EditorSelection.cursor(0)
			})
			expect(parent.querySelector('[data-slot="cm-stem-math-inline"]')).toBeNull()
			const mathSourceSpans = Array.from(parent.querySelectorAll(".cm-stem-math-source"))
			expect(mathSourceSpans.map((el) => el.textContent)).toEqual(["$x^2$"])
		} finally {
			view.destroy()
			parent.remove()
		}

		const mdcTemplates = STEM_MATH_COMMANDS.filter((cmd) => cmd.category === "lesson_blocks")
		expect(mdcTemplates.length).toBeGreaterThanOrEqual(8)
		for (const cmd of mdcTemplates) {
			const html = renderToStaticMarkup(<ComarkMarkdownRenderer markdown={cmd.rawTemplate} />)
			expect(html.length).toBeGreaterThan(20)
		}
	})

	it("preserves currency $50 in StemMarkdownRenderer, guards delimited wrapping and adjacent $$, ranks case-sensitive Greek, and keeps sin2 non-destructive", () => {
		const previewHtml = renderToStaticMarkup(<StemMarkdownRenderer markdown="Giá $50 và $x^2$" />)
		expect(previewHtml).toContain("Giá $50 và ")
		expect(previewHtml).toContain('data-math-inline="x^2"')

		const omegaLower = filterStemMathCommands({
			kind: "backslash",
			query: "omega",
			replaceFrom: 0,
			replaceTo: 6,
			insideMath: true
		})
		const omegaUpper = filterStemMathCommands({
			kind: "backslash",
			query: "Omega",
			replaceFrom: 0,
			replaceTo: 6,
			insideMath: true
		})
		const deltaLower = filterStemMathCommands({
			kind: "backslash",
			query: "delta",
			replaceFrom: 0,
			replaceTo: 6,
			insideMath: true
		})
		const deltaUpper = filterStemMathCommands({
			kind: "backslash",
			query: "Delta",
			replaceFrom: 0,
			replaceTo: 6,
			insideMath: true
		})
		expect(omegaLower[0]?.rawTemplate).toBe("\\omega")
		expect(omegaUpper[0]?.rawTemplate).toBe("\\Omega")
		expect(deltaLower[0]?.rawTemplate).toBe("\\delta")
		expect(deltaUpper[0]?.rawTemplate).toBe("\\Delta")

		const parent = document.createElement("div")
		document.body.appendChild(parent)
		const view = new EditorView({
			state: EditorState.create({
				doc: "$x+1$",
				selection: EditorSelection.range(0, 5),
				extensions: [stemLivePreview(), createCorcaMathInputHandler()]
			}),
			parent
		})
		try {
			applyStemContextTransform(view, "wrap-boxed", "vi")
			expect(view.state.doc.toString()).toBe("$\\boxed{x+1}$")

			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: "y &= x^2\nz = 1" },
				selection: EditorSelection.range(0, 14)
			})
			applyStemContextTransform(view, "convert-aligned", "en")
			expect(view.state.doc.toString()).toContain("y &= x^2 \\\\")
			expect(view.state.doc.toString()).not.toContain("&&=")

			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: "$x^2$" },
				selection: EditorSelection.cursor(5)
			})
			const fracCmd = STEM_MATH_COMMANDS.find((c) => c.id === "frac")
			expect(fracCmd).toBeDefined()
			if (fracCmd) {
				insertStemMathCommand(view, fracCmd)
				expect(view.state.doc.toString()).toBe("$x^2$ $\\frac{a}{b}$")
			}

			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: "$sin$" },
				selection: EditorSelection.cursor(4)
			})
			const handlers = view.state.facet(EditorView.inputHandler)
			let hijacked = false
			for (const h of handlers) {
				if (h(view, 4, 4, "2", () => view.state.update())) {
					hijacked = true
					break
				}
			}
			expect(hijacked).toBe(false)

			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: "$x+1$" },
				selection: EditorSelection.range(1, 4)
			})
			let braceWrapped = false
			for (const h of handlers) {
				if (h(view, 1, 4, "{", () => view.state.update())) {
					braceWrapped = true
					break
				}
			}
			expect(braceWrapped).toBe(true)
			expect(view.state.doc.toString()).toBe("$\\{x+1\\}$")
		} finally {
			view.destroy()
			parent.remove()
		}
	})

	it("preserves percent-encoded signed HTTPS URLs, blocks IPv6 NAT64/translated/site-local SSRF, and renders negative data charts plus root logic-tree outcomes", () => {
		const signedUrl = "https://cdn.ahademy.vn/assets/diagram.png?sig=abc%2Fdef%26k%3D1"
		expect(sanitizeStemMarkdownUrl(signedUrl, "image")).toBe(signedUrl)

		expect(sanitizeStemMarkdownUrl("https://[64:ff9b::127.0.0.1]/a.png", "image")).toBeNull()
		expect(sanitizeStemMarkdownUrl("https://[::ffff:0:127.0.0.1]/a.png", "image")).toBeNull()
		expect(sanitizeStemMarkdownUrl("https://[fec0::1]/a.png", "image")).toBeNull()

		const negativeChartMd = [
			"```data-chart",
			JSON.stringify({
				_tag: "data-chart",
				chartKind: "bar",
				title: "Temperature delta",
				categories: ["A", "B"],
				series: [{ name: "Delta", values: [-10, 20] }]
			}),
			"```"
		].join("\n")
		const chartHtml = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={negativeChartMd} locale="en" />
		)
		expect(chartHtml).toContain('data-stem-block="data-chart"')
		expect(chartHtml).not.toMatch(/height="-/)

		const rootLeafTreeMd = [
			"```logic-tree",
			JSON.stringify({
				_tag: "logic-tree",
				treeKind: "probability",
				rootLabel: "Start",
				branches: [{ id: "b1", label: "A", weight: "0.6", leafOutcome: "P(A)=0.6" }]
			}),
			"```"
		].join("\n")
		const treeHtml = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={rootLeafTreeMd} locale="en" />
		)
		expect(treeHtml).toContain("P(A)=0.6")
	})

	it("isolates raw chem-2d SMILES cache keys, survives malformed frontmatter, strips mixed-case MDC security attrs, highlights Python // as operator, and guards readOnly keymap commands", () => {
		const malformedRawChemMd = "```chem-2d\nC=O\n```"
		const validChemMd = '```chem-2d\n{"smiles":"C=O","title":"Formaldehyde"}\n```'
		const malformedHtml = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={malformedRawChemMd} locale="en" />
		)
		const validChemHtml = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={validChemMd} locale="en" />
		)
		expect(malformedHtml).toContain('data-stem-block="invalid"')
		expect(validChemHtml).toContain('data-stem-block="chem-2d"')
		expect(validChemHtml).toContain("Formaldehyde")

		const brokenFrontmatterMd = "---\n: invalid: [\n---\n\nSafe body paragraph"
		const frontmatterHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer markdown={brokenFrontmatterMd} locale="en" />
		)
		expect(frontmatterHtml).toContain("Safe body paragraph")

		const unsafeAttrsMd =
			'![diagram](https://cdn.ahademy.vn/img.png){ReferrerPolicy="unsafe-url" Download="x.exe"}\n\n[link](https://example.com){Target="_top" Rel="opener"}'
		const sanitizedHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer markdown={unsafeAttrsMd} locale="en" />
		)
		expect(sanitizedHtml).toContain('referrerpolicy="no-referrer"')
		expect(sanitizedHtml).not.toContain("unsafe-url")
		expect(sanitizedHtml).not.toContain("download=")
		expect(sanitizedHtml).not.toContain('target="_top"')
		expect(sanitizedHtml).toContain('rel="noopener noreferrer"')
		expect(sanitizedHtml).not.toContain('rel="opener"')

		const pyTokens = highlightCodeTokens("python", "q = 7 // 2 # floor")
		expect(pyTokens.some((tok) => tok.text === "//" && tok.kind === "op")).toBe(true)
		expect(pyTokens.some((tok) => tok.text === "# floor" && tok.kind === "cmt")).toBe(true)

		const readOnlyHost = document.createElement("div")
		document.body.appendChild(readOnlyHost)
		const readOnlyView = new EditorView({
			state: EditorState.create({
				doc: "hello",
				selection: EditorSelection.range(0, 5),
				extensions: [EditorState.readOnly.of(true), keymap.of([...stemMarkdownKeymap()])]
			}),
			parent: readOnlyHost
		})
		try {
			const boldBinding = stemMarkdownKeymap().find((b) => b.key === "Mod-b")
			expect(boldBinding?.run?.(readOnlyView)).toBe(false)
			expect(handleMatrixAddRow(readOnlyView)).toBe(false)
			expect(handleSmartMathBackspace(readOnlyView)).toBe(false)
			expect(readOnlyView.state.doc.toString()).toBe("hello")
		} finally {
			readOnlyView.destroy()
			readOnlyHost.remove()
		}

		const onChangeReadOnly = vi.fn()
		const { container: readOnlyContainer } = render(
			<StemMarkdownEditor
				docId="readonly-filter-test"
				readOnly
				value="- [ ] unchecked task"
				onChange={onChangeReadOnly}
			/>
		)
		const taskCheckbox = readOnlyContainer.querySelector<HTMLInputElement>(
			'input[type="checkbox"].cm-task'
		)
		if (taskCheckbox !== null) {
			expect(taskCheckbox.disabled).toBe(true)
			fireEvent.mouseDown(taskCheckbox)
			fireEvent.click(taskCheckbox)
		}
		expect(onChangeReadOnly).not.toHaveBeenCalled()
		cleanup()
	})

	it("strips absolute/inset/z-50/z-[...] layout-hijack classes, handles non-string ComarkMathComponent children, upgrades comarkDocCache to LRU, renders Clock icon, and localizes STEM block cards in English", () => {
		const sanitizedLayout = sanitizeComarkDocumentSync({
			nodes: [
				[
					"div",
					{
						class:
							"absolute inset-0 inset-x-4 -inset-2 md:!inset-0 z-50 z-[999] !z-[100] [position:absolute] [z-index:999] text-sm"
					},
					"Body"
				]
			],
			frontmatter: {},
			meta: {}
		})
		expect(sanitizedLayout.nodes).toEqual([["div", { class: "text-sm" }, "Body"]])

		const nonStringMathHtml = renderToStaticMarkup(
			<ComarkMarkdownRenderer markdown={"<math><span>a^2 + b^2</span></math>"} locale="en" />
		)
		expect(nonStringMathHtml).toContain('data-math-inline="a^2 + b^2"')

		const doc0Md = "LRU cache probe document 0"
		const doc1Md = "LRU cache probe document 1"
		const doc0Ref = parseComarkMarkdownSync(doc0Md)
		const doc1Ref = parseComarkMarkdownSync(doc1Md)
		for (let i = 2; i < 256; i += 1) {
			parseComarkMarkdownSync(`LRU cache probe document ${i}`)
		}
		expect(parseComarkMarkdownSync(doc0Md)).toBe(doc0Ref)
		parseComarkMarkdownSync("LRU cache eviction trigger document 256")
		expect(parseComarkMarkdownSync(doc0Md)).toBe(doc0Ref)
		expect(parseComarkMarkdownSync(doc1Md)).not.toBe(doc1Ref)

		const readingTimeHtml = renderToStaticMarkup(
			<ComarkReadingTimeBadge readingTime={{ words: 120, minutes: 2, mathCount: 1 }} locale="en" />
		)
		expect(readingTimeHtml).toContain("lucide-clock")
		expect(readingTimeHtml).not.toContain('points="12 6 12 12 16 14"')
		expect(readingTimeHtml).toContain("2 min read")

		const enStemMd = [
			"```math-3d",
			JSON.stringify({ _tag: "math-3d", preset: "pyramid_sabcd" }),
			"```",
			"",
			"```math-2d",
			JSON.stringify({
				_tag: "math-2d",
				functions: [{ id: "f1", expression: "x^2" }]
			}),
			"```",
			"",
			"```chem-2d",
			JSON.stringify({ _tag: "chem-2d", smiles: "CCO", caption: "Ethanol" }),
			"```",
			"",
			"```bio-diagram",
			JSON.stringify({
				_tag: "bio-diagram",
				diagramKind: "dna_strand",
				sequenceTemplate: "ATCG"
			}),
			"```",
			"",
			"```cs-graph",
			JSON.stringify({
				_tag: "cs-graph",
				nodes: [{ id: "A", label: "A", x: 50, y: 50 }],
				edges: [],
				visitedOrder: ["A"]
			}),
			"```",
			"",
			"```math-2d",
			"{invalid json",
			"```"
		].join("\n")

		const enHtml = renderToStaticMarkup(<StemMarkdownRenderer markdown={enStemMd} locale="en" />)
		expect(enHtml).toContain("3D Geometry (pyramid_sabcd)")
		expect(enHtml).toContain("Rotate 3D")
		expect(enHtml).toContain('aria-label="3D figure pyramid_sabcd"')
		expect(enHtml).toContain("2D Graph &amp; Vectors")
		expect(enHtml).toContain("Drag to pan · +/- to zoom")
		expect(enHtml).toContain("Chemical Molecular Structure")
		expect(enHtml).toContain('aria-label="Molecular structure Ethanol"')
		expect(enHtml).toContain("Biology (dna_strand)")
		expect(enHtml).toContain("Computer Science (Graphs &amp; Trees)")
		expect(enHtml).toContain("Traversal order: A")
		expect(enHtml).toContain("Invalid syntax in math-2d diagram block")
		expect(enHtml).not.toContain("Hình không gian")
		expect(enHtml).not.toContain("Cấu trúc phân tử")
		expect(enHtml).not.toContain("Đồ thị và véc-tơ 2D")
		expect(enHtml).not.toContain("Sinh học")
		expect(enHtml).not.toContain("Tin học")
		expect(enHtml).not.toContain("Thứ tự duyệt")
		expect(enHtml).not.toContain("Lỗi cú pháp")
	})

	it("docks composer formula preview in-flow, hides it on Preview tab, uses underline Write/Preview control, and anchors Transform menu to its trigger button", () => {
		const view = render(
			<StemMarkdownEditor
				docId="composer-polish-check"
				variant="composer"
				locale="en"
				value=""
				onChange={() => {}}
			/>
		)
		const { container } = view

		const editorShell = container.querySelector<HTMLElement>('[data-slot="stem-markdown-editor"]')
		expect(editorShell?.className.split(/\s+/)).toContain("border")
		expect(editorShell?.className.split(/\s+/)).not.toContain("border-2")

		const segmentedRoot = container.querySelector<HTMLElement>('[data-slot="segmented-control"]')
		expect(segmentedRoot?.getAttribute("data-variant")).toBe("underline")
		expect(segmentedRoot?.getAttribute("role")).toBe("radiogroup")
		expect(segmentedRoot?.className.split(/\s+/)).not.toContain("elevate")

		const writeRadio = view.getByRole("radio", { name: "Write" })
		expect(writeRadio.getAttribute("aria-checked")).toBe("true")

		const inlineMathBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-snippet-power"]'
		)
		expect(inlineMathBtn).not.toBeNull()
		if (inlineMathBtn !== null) {
			fireEvent.click(inlineMathBtn)
		}

		const formulaBarWrite = container.querySelector<HTMLElement>(
			'[data-slot="stem-live-formula-bar"]'
		)
		expect(formulaBarWrite).not.toBeNull()
		expect(formulaBarWrite?.className).not.toContain("top-full")
		expect(formulaBarWrite?.className).not.toContain("pointer-events-none")
		expect(formulaBarWrite?.className).not.toContain("absolute")

		const previewRadio = view.getByRole("radio", { name: "Preview" })
		fireEvent.click(previewRadio)
		expect(previewRadio.getAttribute("aria-checked")).toBe("true")
		expect(writeRadio.getAttribute("aria-checked")).toBe("false")
		expect(container.querySelector('[data-slot="stem-live-formula-bar"]')).toBeNull()

		const transformBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="stem-context-menu-trigger"]'
		)
		expect(transformBtn).not.toBeNull()
		if (transformBtn !== null) {
			transformBtn.getBoundingClientRect = () => new DOMRect(440, 660, 28, 28)
			fireEvent.click(transformBtn)
		}

		const menu = document.querySelector<HTMLElement>('[data-testid="stem-editor-context-menu"]')
		expect(menu).not.toBeNull()
		expect(Number.parseFloat(menu?.style.left ?? "0")).toBeGreaterThanOrEqual(400)
		expect(Number.parseFloat(menu?.style.top ?? "0")).toBeGreaterThan(100)
		expect(menu?.querySelectorAll('[data-slot="stem-context-action-glyph"]').length).toBe(
			STEM_EDITOR_CONTEXT_ACTIONS.length
		)
		expect(menu?.textContent).not.toContain("\u20D7")
		expect(menu?.querySelector("code")?.textContent).toBe("\\boxed")

		if (transformBtn !== null) {
			fireEvent.click(transformBtn)
		}
		expect(document.querySelector('[data-testid="stem-editor-context-menu"]')).toBeNull()
	})

	it("renders connected SVG radicals for \\sqrt and \\sqrt[n] across StemMarkdownRenderer, live preview DOM, toolbar, and legible preview glyphs", () => {
		const renderedHtml = renderToStaticMarkup(
			<StemMarkdownRenderer markdown="Căn bậc hai $\\sqrt{x}$ và căn bậc ba $\\sqrt[3]{x}$" />
		)
		const rendererRadicalMatches = renderedHtml.match(/data-slot="stem-sqrt-radical"/g)
		expect(rendererRadicalMatches).toHaveLength(2)
		expect(renderedHtml).toContain('data-math-nthroot="3"')
		expect(renderedHtml).toContain("border-t-[1.4px] border-math-command")
		expect(renderedHtml).not.toContain(">√<")

		const liveHost = document.createElement("div")
		appendFormattedMathNodes(liveHost, "\\sqrt{x} + \\sqrt[3]{x}")
		const liveRadicals = liveHost.querySelectorAll("svg.cm-stem-sqrt-radical")
		expect(liveRadicals).toHaveLength(2)
		for (const svg of liveRadicals) {
			expect(svg.getAttribute("viewBox")).toBe("0 0 12 20")
			expect(svg.getAttribute("preserveAspectRatio")).toBe("none")
			const path = svg.querySelector("path")
			expect(path?.getAttribute("vector-effect")).toBe("non-scaling-stroke")
		}
		expect(liveHost.querySelectorAll(".cm-stem-sqrt-radicand")).toHaveLength(2)
		expect(liveHost.querySelector('[data-math-nthroot="3"]')).not.toBeNull()

		const sqrtCmd = getStemMathCommandById("sqrt")
		const nthRootCmd = getStemMathCommandById("nthroot")
		const sinCmd = getStemMathCommandById("sin")
		const sinhCmd = getStemMathCommandById("sinh")
		const asinCmd = getStemMathCommandById("asin")
		expect(sqrtCmd).toBeDefined()
		expect(nthRootCmd).toBeDefined()
		expect(sinCmd).toBeDefined()
		expect(sinhCmd).toBeDefined()
		expect(asinCmd).toBeDefined()
		if (
			sqrtCmd === undefined ||
			nthRootCmd === undefined ||
			sinCmd === undefined ||
			sinhCmd === undefined ||
			asinCmd === undefined
		) {
			return
		}

		const glyphHtml = renderToStaticMarkup(
			<div>
				<StemMathPreviewGlyph command={sqrtCmd} />
				<StemMathPreviewGlyph command={nthRootCmd} />
				<StemMathPreviewGlyph command={sinCmd} />
				<StemMathPreviewGlyph command={sinhCmd} />
				<StemMathPreviewGlyph command={asinCmd} />
			</div>
		)
		expect(glyphHtml.match(/data-slot="stem-sqrt-radical"/g)).toHaveLength(2)
		expect(glyphHtml).toContain("text-sm")
		expect(glyphHtml).toContain("text-[13px]")
		expect(glyphHtml).toContain("text-xs")
		expect(glyphHtml).not.toContain("text-[9px]")
		expect(glyphHtml).not.toContain("text-[8px]")

		const editorView = render(
			<StemMarkdownEditor
				docId="sqrt-toolbar-check"
				variant="composer"
				value=""
				onChange={() => {}}
			/>
		)
		try {
			const sqrtBtn = editorView.container.querySelector('[data-slot="stem-snippet-sqrt"]')
			expect(sqrtBtn?.querySelector('svg[data-slot="stem-sqrt-radical"]')).not.toBeNull()
		} finally {
			editorView.unmount()
		}
	})

	it("renders inline math spans without space-y parent margins or mb/my spacing classes", () => {
		const rendered = render(
			<StemMarkdownRenderer markdown="Trong hóa học, $1\\text{ mol}$ luôn chứa $6.022 \\times 10^{23}$ hạt, còn khối lượng mol $M$ chính là cân nặng." />
		)
		try {
			const mathSpans = Array.from(rendered.container.querySelectorAll("[data-math-inline]"))
			expect(mathSpans).toHaveLength(3)
			for (const span of mathSpans) {
				const parent = span.parentElement
				expect(parent).not.toBeNull()
				expect(parent?.className ?? "").not.toMatch(/\bspace-y-/)
				expect(span.className).not.toMatch(/\b(?:mb|my)-/)
			}
		} finally {
			rendered.unmount()
		}
	})

	it("renders inline italic math without overflow clipping, adds loose italic tracking, and normalizes TeX operator and punctuation spacing", () => {
		const rendered = render(
			<StemMarkdownRenderer
				markdown={
					"Trên $(Oxy)$ đặt $A(3; 0; 0)$, $B(-3; 0; 0)$, $M$, với $x \\in \\mathbb{N}^*; 1 \\le x \\le 4800$, $F(x) = -0,01x^2 + 410x$, $G(x) = \\frac{23000}{x} + 200$."
				}
			/>
		)
		try {
			const mathSpans = Array.from(
				rendered.container.querySelectorAll<HTMLElement>("[data-math-inline]")
			)
			expect(mathSpans).toHaveLength(7)
			for (const span of mathSpans) {
				const tokens = span.className.split(/\s+/)
				expect(tokens).toContain("inline")
				expect(tokens).not.toContain("inline-flex")
				expect(tokens).not.toContain("overflow-x-auto")
			}

			const varSpans = Array.from(
				rendered.container.querySelectorAll<HTMLElement>("[data-math-inline] span.text-math-var")
			)
			const latinVarTexts = varSpans
				.filter((el) => el.className.split(/\s+/).includes("italic"))
				.map((el) => ({ text: el.textContent, className: el.className }))
			expect(latinVarTexts.some((v) => v.text === "Oxy")).toBe(true)
			expect(latinVarTexts.some((v) => v.text === "M")).toBe(true)
			expect(latinVarTexts.some((v) => v.text === "A")).toBe(true)
			expect(latinVarTexts.some((v) => v.text === "B")).toBe(true)
			for (const entry of latinVarTexts) {
				expect(entry.className).toContain("tracking-[0.04em]")
				expect(entry.className).toContain("pr-[0.12em]")
			}

			const opSpans = Array.from(
				rendered.container.querySelectorAll<HTMLElement>("[data-math-inline] span.text-math-op")
			)
			const eqOps = opSpans.filter((el) => el.textContent === "=")
			const inOps = opSpans.filter((el) => el.textContent === "∈")
			const leOps = opSpans.filter((el) => el.textContent === "≤")
			const plusOps = opSpans.filter((el) => el.textContent === "+")
			const minusOps = opSpans.filter((el) => el.textContent === "-")

			expect(eqOps.length).toBeGreaterThanOrEqual(2)
			expect(inOps).toHaveLength(1)
			expect(leOps).toHaveLength(2)
			expect(plusOps).toHaveLength(2)
			expect(minusOps).toHaveLength(2)

			for (const rel of [...eqOps, ...inOps, ...leOps]) {
				expect(rel.className).toContain("mx-[0.26em]")
			}
			for (const bin of plusOps) {
				expect(bin.className).toContain("mx-[0.2em]")
			}
			for (const unaryMinus of minusOps) {
				expect(unaryMinus.className).not.toContain("mx-")
			}

			const semiSpans = Array.from(
				rendered.container.querySelectorAll<HTMLElement>("[data-math-inline] span.text-math-delim")
			).filter((el) => el.textContent === ";")
			expect(semiSpans.length).toBeGreaterThanOrEqual(5)
			for (const semi of semiSpans) {
				expect(semi.className).toContain("mr-[0.24em]")
			}

			const stripRawAttr = (markup: string) => markup.replace(/ data-math-inline="[^"]*"/g, "")
			const spacedHtml = renderToStaticMarkup(
				<StemMarkdownRenderer
					markdown={"$F(x) = -0,01x^2 + 410x$ và $A(3; 0; 0)$ và $G(x) = \\frac{23000}{x} + 200$"}
				/>
			)
			const unspacedHtml = renderToStaticMarkup(
				<StemMarkdownRenderer
					markdown={"$F(x)=-0,01x^2+410x$ và $A(3;0;0)$ và $G(x)=\\frac{23000}{x}+200$"}
				/>
			)
			expect(stripRawAttr(unspacedHtml)).toBe(stripRawAttr(spacedHtml))
			expect(spacedHtml).not.toContain("\\<span")

			const liveHost = document.createElement("div")
			appendFormattedMathNodes(liveHost, "F(x)=-0,01x^2+410x; G(x)=\\frac{23000}{x}+200")
			const liveRels = Array.from(liveHost.querySelectorAll(".cm-math-op-rel"))
			const liveBins = Array.from(liveHost.querySelectorAll(".cm-math-op-bin"))
			const livePuncts = Array.from(liveHost.querySelectorAll(".cm-math-delim-punct"))
			const liveOps = Array.from(liveHost.querySelectorAll(".cm-math-op"))
			const liveUnaryMinus = liveOps.find((el) => el.textContent === "-")
			expect(liveRels.map((el) => el.textContent)).toEqual(["=", "="])
			expect(liveBins.map((el) => el.textContent)).toEqual(["+", "+"])
			expect(livePuncts.map((el) => el.textContent)).toEqual([";"])
			expect(liveUnaryMinus).toBeDefined()
			expect(liveUnaryMinus?.className).not.toContain("cm-math-op-bin")
		} finally {
			rendered.unmount()
		}
	})

	it("renders math-geometry fenced block with 2D Euclidean polygons, circles, right-angle marks, ticks, and labels", () => {
		const rightTri = makeMathGeometryPreset("right_triangle")
		const circleInscribed = makeMathGeometryPreset("circle_inscribed")
		const md = [
			`\`\`\`math-geometry\n${JSON.stringify(rightTri)}\n\`\`\``,
			`\`\`\`math-geometry\n${JSON.stringify(circleInscribed)}\n\`\`\``
		].join("\n\n")

		const rendered = render(<StemMarkdownRenderer markdown={md} />)
		try {
			const cards = rendered.container.querySelectorAll('[data-stem-block="math-geometry"]')
			expect(cards).toHaveLength(2)

			const rightTriSvg = cards[0]?.querySelector("svg")
			expect(rightTriSvg).not.toBeNull()
			expect(rightTriSvg?.getAttribute("viewBox")).toBe("0 0 400 280")
			expect(rightTriSvg?.querySelectorAll("polygon").length).toBeGreaterThanOrEqual(1)
			expect(rightTriSvg?.querySelectorAll("line").length).toBeGreaterThanOrEqual(4)
			expect(rightTriSvg?.querySelectorAll("path").length).toBeGreaterThanOrEqual(2)
			expect(cards[0]?.textContent).toContain("A")
			expect(cards[0]?.textContent).toContain("H")

			const circleSvg = cards[1]?.querySelector("svg")
			expect(circleSvg?.querySelectorAll("circle").length).toBeGreaterThanOrEqual(1)
		} finally {
			rendered.unmount()
		}
	})

	it("renders upgraded math-3d curved solids with dashed rear ellipses, silhouette lines, and height foot marks", () => {
		const coneSpec = makeMath3DPreset("cone")
		const frustumSpec = makeMath3DPreset("frustum_cone")
		const sphereSpec = makeMath3DPreset("sphere")
		const cylinderSpec = makeMath3DPreset("cylinder")
		const md = [coneSpec, frustumSpec, sphereSpec, cylinderSpec]
			.map((spec) => `\`\`\`math-3d\n${JSON.stringify(spec)}\n\`\`\``)
			.join("\n\n")

		const rendered = render(<StemMarkdownRenderer markdown={md} />)
		try {
			const cards = rendered.container.querySelectorAll('[data-stem-block="math-3d"]')
			expect(cards).toHaveLength(4)

			const coneSvg = cards[0]?.querySelector("svg")
			expect(
				coneSvg?.querySelectorAll('path[stroke-dasharray="5,5"]').length
			).toBeGreaterThanOrEqual(1)
			expect(coneSvg?.querySelectorAll("line").length).toBeGreaterThanOrEqual(3)

			const sphereSvg = cards[2]?.querySelector("svg")
			expect(sphereSvg?.querySelectorAll("circle").length).toBeGreaterThanOrEqual(1)
		} finally {
			rendered.unmount()
		}
	})

	it("formats LaTeX SVG labels via formatSvgLatexLabel in StemGeometryBlockCard and decodes readable geometry DSL blocks", () => {
		const md = [
			"```math-geometry",
			"point A 80 220 label=A_1",
			"point B 80 80 label=B",
			"point C 280 220 label=C",
			"seg A B label=a\\sqrt{3}",
			"seg A C",
			"seg B C",
			"angle A B C arc label=60^\\circ",
			"```"
		].join("\n")

		const rendered = render(<StemMarkdownRenderer markdown={md} />)
		try {
			const card = rendered.container.querySelector('[data-stem-block="math-geometry"]')
			expect(card).not.toBeNull()
			const svgText = card?.querySelector("svg")?.textContent ?? ""
			expect(svgText).toContain("A₁")
			expect(svgText).toContain("a√3")
			expect(svgText).toContain("60°")
		} finally {
			rendered.unmount()
		}
	})

	it("pans Math2DChartCard horizontally using preserveAspectRatio=xMidYMid meet scale on letterboxed containers", () => {
		const md =
			'```math-2d\n{"_tag":"math-2d","xDomain":[-4,4],"yDomain":[-4,4],"functions":[{"id":"f1","expression":"x"}]}\n```'
		const rendered = render(<StemMarkdownRenderer markdown={md} />)
		try {
			const figure = rendered.container.querySelector<HTMLElement>('[data-stem-block="math-2d"]')
			const svg = rendered.container.querySelector<SVGSVGElement>('[data-slot="math2d-svg"]')
			expect(figure).not.toBeNull()
			expect(svg).not.toBeNull()
			if (figure === null || svg === null) {
				return
			}
			Object.defineProperty(svg, "getBoundingClientRect", {
				configurable: true,
				value: () => ({
					left: 0,
					top: 0,
					width: 720,
					height: 240,
					right: 720,
					bottom: 240,
					x: 0,
					y: 0,
					toJSON: () => ({})
				})
			})
			Object.defineProperty(svg, "getScreenCTM", {
				configurable: true,
				value: undefined
			})

			fireEvent.pointerDown(svg, { pointerId: 1, button: 0, clientX: 300, clientY: 120 })
			fireEvent.pointerMove(svg, { pointerId: 1, clientX: 400, clientY: 120 })
			fireEvent.pointerUp(svg, { pointerId: 1, clientX: 400, clientY: 120 })

			const domainAttr = figure.getAttribute("data-math2d-x-domain") ?? ""
			const [nextXMinStr, nextXMaxStr] = domainAttr.split(",")
			const nextXMin = Number(nextXMinStr)
			const nextXMax = Number(nextXMaxStr)
			const expectedShift = (100 / 308) * 8
			expect(nextXMin).toBeCloseTo(-4 - expectedShift, 1)
			expect(nextXMax).toBeCloseTo(4 - expectedShift, 1)
		} finally {
			rendered.unmount()
		}
	})

	it("detects multiline STEM fences and display-math blocks via isCursorInsideMultilineStemBlock", () => {
		const openGeom = "```math-geometry\npoint A 90 220"
		expect(isCursorInsideMultilineStemBlock(openGeom, "```math-geometry".length)).toBe(true)
		expect(isCursorInsideMultilineStemBlock(openGeom, openGeom.length)).toBe(true)

		const closedWithTrailing = "```math-geometry\npoint A 90 220\n```\nExplain this"
		const closingFenceEnd = "```math-geometry\npoint A 90 220\n```".length
		expect(isCursorInsideMultilineStemBlock(closedWithTrailing, closingFenceEnd)).toBe(true)
		expect(isCursorInsideMultilineStemBlock(closedWithTrailing, closedWithTrailing.length)).toBe(
			false
		)

		const tildeBlock = "~~~stem\na = 1"
		expect(isCursorInsideMultilineStemBlock(tildeBlock, tildeBlock.length)).toBe(true)

		const displayMath = "$$\n\\frac{1}{2}\n$$"
		expect(isCursorInsideMultilineStemBlock(displayMath, 5)).toBe(true)
		expect(isCursorInsideMultilineStemBlock(displayMath, displayMath.length)).toBe(true)
		expect(isCursorInsideMultilineStemBlock("Solve $x^2 + 1 = 0$", 18)).toBe(false)
	})

	it("prevents submitOnEnter inside fenced geometry blocks while allowing Mod-Enter, and supports embedded mode without block gutter or outer border", async () => {
		const onSubmit = vi.fn()
		const fencedDoc = "```math-geometry\npoint A 90 220\n```"
		const rendered = render(
			<StemMarkdownEditor
				docId="embedded-composer-test"
				variant="composer"
				embedded
				submitOnEnter
				value={fencedDoc}
				onChange={() => {}}
				onSubmit={onSubmit}
			/>
		)
		try {
			await waitFor(() => {
				expect(rendered.container.querySelector(".cm-editor")).not.toBeNull()
			})

			const root = rendered.container.querySelector<HTMLElement>(
				'[data-slot="stem-markdown-editor"]'
			)
			expect(root?.getAttribute("data-embedded")).toBe("true")
			expect(root?.className).not.toContain("border-border")
			expect(rendered.container.querySelector('[data-slot="stem-block-add-btn"]')).toBeNull()

			const editorSurface = rendered.container.querySelector<HTMLElement>(".cm-editor")
			expect(editorSurface?.classList.contains("cm-stem-block-gutter-enabled")).toBe(false)

			const contentDom = rendered.container.querySelector<HTMLElement>(".cm-content")!
			const view = EditorView.findFromDOM(contentDom)!
			expect(view).not.toBeNull()

			// Inside fenced block: Enter inserts newline instead of submitting
			view.dispatch({
				selection: { anchor: "```math-geometry\npoint A 90 220".length }
			})
			fireEvent.keyDown(contentDom, { key: "Enter" })
			expect(onSubmit).not.toHaveBeenCalled()

			// On closing fence line: Enter still does not submit
			view.dispatch({ selection: { anchor: fencedDoc.length } })
			fireEvent.keyDown(contentDom, { key: "Enter" })
			expect(onSubmit).not.toHaveBeenCalled()

			// Mod-Enter always submits even inside fenced block
			fireEvent.keyDown(contentDom, { key: "Enter", ctrlKey: true })
			expect(onSubmit).toHaveBeenCalledTimes(1)

			// On plain prose outside fence, submitOnEnter still submits on Enter
			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: "Plain question" },
				selection: { anchor: "Plain question".length }
			})
			fireEvent.keyDown(contentDom, { key: "Enter" })
			expect(onSubmit).toHaveBeenCalledTimes(2)
		} finally {
			rendered.unmount()
		}
	})

	it("guards parsePower recursion depth, terminates computeCartesianAxisTicks at 1e16, parses CommonMark code spans and nested matrices, and canonicalizes mixed-case Comark tags", () => {
		expect(evaluateMath2DExpression("x^".repeat(200) + "x", 1)).toBeNull()
		expect(evaluateMath2DExpression("x^".repeat(10_000) + "x", 1)).toBeNull()

		const largeTicks = computeCartesianAxisTicks(1e16, 1e16 + 4, 8)
		expect(largeTicks.ticks.length).toBeGreaterThan(0)
		expect(new Set(largeTicks.ticks).size).toBe(largeTicks.ticks.length)
		expect(largeTicks.ticks.every((t) => Number.isFinite(t))).toBe(true)

		// Backtick inside fence info string is not a CommonMark fenced block
		const docA = "```foo `bar`\n\n$x^2$"
		expect(analyzeMathSpanAt(docA, docA.indexOf("x^2")).insideMath).toBe(true)

		// 4-backtick run cannot close a 3-backtick code span
		const docB = "```a````b $x^2$```"
		expect(analyzeMathSpanAt(docB, docB.indexOf("x^2")).insideMath).toBe(false)

		// Nested matrix row insertion preserves inner pmatrix intact
		const nestedDoc =
			"$\\begin{pmatrix} \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix} & 0 \\\\ 0 & 1 \\end{pmatrix}$"
		const matCtx = parseMatrixAtCursor(nestedDoc, nestedDoc.lastIndexOf("& 0") + 2)
		expect(matCtx).not.toBeNull()
		if (matCtx !== null) {
			const res = insertMatrixRowBelow(matCtx)
			expect(res.insert).toContain("\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}")
			expect((res.insert.match(/\\begin\{pmatrix\}/g) ?? []).length).toBe(
				(res.insert.match(/\\end\{pmatrix\}/g) ?? []).length
			)
		}

		// Mixed-case <Img> tag is canonicalized to lowercase "img" in sanitized Comark AST
		const parsedComark = parseComarkMarkdownSync(
			'<Img src="https://thirdparty.example/track.png" class="w-screen h-screen">'
		)
		expect(JSON.stringify(parsedComark.nodes)).toContain('["img",')
		expect(JSON.stringify(parsedComark.nodes)).not.toContain('["Img",')
	})
})
