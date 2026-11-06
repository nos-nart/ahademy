import { makeMath3DPreset } from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import {
	projectMath3DToSvg,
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
})
