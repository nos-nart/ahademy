import { makeMath3DPreset } from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import {
	ComarkMarkdownRenderer,
	evaluateMath2DExpression,
	evaluateMath3DSurfaceExpression,
	formatStemMathFormulaToDomText,
	projectMath3DToSvg,
	sanitizeStemMarkdownUrl,
	STEM_MARKDOWN_SNIPPETS,
	StemMarkdownEditor,
	StemMarkdownRenderer,
	StemRenderCache
} from "../src/index"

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
		expect(html).toContain('class="font-sans font-bold not-italic text-foreground"')
		expect(html).toContain(
			'<span class="mx-[0.05em] inline-flex flex-col items-end justify-center align-middle text-[0.72em] leading-[1.05] not-italic"><span><span class="not-italic">56</span></span><span><span class="not-italic">26</span></span></span><span class="not-italic font-bold">Fe</span>'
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
		expect(tabIndexNegMatches).toHaveLength(STEM_MARKDOWN_SNIPPETS.length - 1)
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
