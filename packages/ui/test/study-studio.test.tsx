import {
	BackwardNodeId,
	ConceptId,
	type ConceptPack,
	deriveStudyStudioFromConceptPack
} from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import {
	AnatomyStageViewer,
	FlashcardDeckViewer,
	MindMapTreeViewer,
	RapidQuizViewer,
	StemMarkdownRenderer
} from "../src/index"

const TEST_PACK: ConceptPack = {
	conceptId: ConceptId.makeUnsafe("phys-12-harmonic-spring"),
	version: 1,
	stage: "high_school",
	gradeOrTrack: "Lớp 12",
	subject: "physics",
	topicSlug: "dao-dong-lo-xo",
	title: "Con lắc lò xo điều hòa",
	eli5Block: {
		summaryQuestion: "Vì sao con lắc lò xo dao động điều hòa?",
		bodyMarkdown: "Do lực đàn hồi $F = -kx$ luôn hướng về vị trí cân bằng."
	},
	realWorldHook: {
		phenomenonQuestion: "Giảm xóc xe máy hoạt động ra sao?",
		explanationMarkdown: "Lò xo co giãn hấp thụ xung lực mặt đường."
	},
	analogyBlock: {
		title: "Xích đu nhịp nhàng",
		bodyMarkdown: "Đổi chiều liên tục giữa biên âm và biên dương."
	},
	backwardTree: {
		goalNodeId: BackwardNodeId.makeUnsafe("g-1"),
		nodes: [
			{
				_tag: "GoalNode",
				nodeId: BackwardNodeId.makeUnsafe("g-1"),
				targetSymbol: "\\omega",
				promptQuestion: "Tính tần số góc \\omega",
				correctRuleNodeId: BackwardNodeId.makeUnsafe("r-1"),
				distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("r-2")]
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: BackwardNodeId.makeUnsafe("r-1"),
				formulaLatex: "\\omega = \\sqrt{\\frac{k}{m}}",
				explanation: "Tần số góc con lắc lò xo.",
				requiredNodeIds: []
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: BackwardNodeId.makeUnsafe("r-2"),
				formulaLatex: "\\omega = \\sqrt{\\frac{m}{k}}",
				explanation: "Nhầm vị trí k và m.",
				requiredNodeIds: [],
				distractorHint: "k phải ở tử số."
			}
		]
	},
	forwardExecution: {
		steps: [
			{
				stepNumber: 1,
				description: "Thay k và m vào công thức",
				latexExpression: "\\omega = 20\\text{ rad/s}"
			}
		],
		finalAnswerText: "20 rad/s"
	}
}

describe("Study Studio UI Viewers and StemWhiteboard", () => {
	const studio = deriveStudyStudioFromConceptPack(TEST_PACK, "vi")

	it("renders FlashcardDeckViewer with 3D flip card, progress counter, and knew/missed actions", () => {
		const html = renderToStaticMarkup(
			<FlashcardDeckViewer
				resetKey="test-flashcards-1"
				deck={studio.flashcards}
				locale="vi"
			/>
		)

		expect(html).toContain('data-slot="flashcard-deck-viewer"')
		expect(html).toContain('data-slot="flashcard-flip-surface"')
		expect(html).toContain('data-slot="flashcard-knew-button"')
		expect(html).toContain('data-slot="flashcard-missed-button"')
		expect(html).toContain("Vì sao con lắc lò xo dao động điều hòa?")
	})

	it("renders RapidQuizViewer with 4 options, collapsible hint trigger, and AI coaching button", () => {
		const html = renderToStaticMarkup(
			<RapidQuizViewer
				resetKey="test-quiz-1"
				quiz={studio.quiz}
				locale="vi"
				onAskAi={() => {}}
			/>
		)

		expect(html).toContain('data-slot="rapid-quiz-viewer"')
		expect(html).toContain('data-slot="rapid-quiz-option-0"')
		expect(html).toContain('data-slot="rapid-quiz-hint-trigger"')
		expect(html).toContain('data-slot="rapid-quiz-ask-ai"')
	})

	it("renders MindMapTreeViewer with SVG Bezier edges, depth-tinted nodes, and pan/zoom controls", () => {
		const html = renderToStaticMarkup(
			<MindMapTreeViewer
				resetKey="test-mindmap-1"
				root={studio.mindMap}
				locale="vi"
				onSelectNodeForAi={() => {}}
			/>
		)

		expect(html).toContain('data-slot="mind-map-tree-viewer"')
		expect(html).toContain('data-slot="mind-map-canvas-viewport"')
		expect(html).toContain('data-slot="mind-map-node-0"')
		expect(html).toContain('data-slot="mind-map-expand-all"')
		expect(html).toContain("Con lắc lò xo điều hòa")
		expect(html).toContain("ω = √((k)/(m))")
		expect(html).not.toContain("\\sqrt")
	})

	it("renders AnatomyStageViewer with isometric 2.5D SVG parts, explode toggle, step player, and parts tab", () => {
		const html = renderToStaticMarkup(
			<AnatomyStageViewer
				resetKey="test-anatomy-1"
				scene={studio.anatomy}
				locale="vi"
			/>
		)

		expect(html).toContain('data-slot="anatomy-stage-viewer"')
		expect(html).toContain('data-slot="anatomy-explode-toggle"')
		expect(html).toContain('data-slot="anatomy-svg-stage"')
		expect(html).toContain("Con lắc lò xo điều hòa")
	})

	it("renders anatomy-3d fenced blocks inside StemMarkdownRenderer", () => {
		const md = [
			"Mô hình giải phẫu cơ học:",
			"```anatomy-3d",
			JSON.stringify({
				title: "Con lắc lò xo 2.5D",
				object: "Hệ dao động điều hòa."
			}),
			"```"
		].join("\n")

		const html = renderToStaticMarkup(<StemMarkdownRenderer markdown={md} />)
		expect(html).toContain('data-stem-block="anatomy-3d"')
		expect(html).toContain('data-slot="anatomy-stage-viewer"')
	})

	it("renders FlashcardDeckViewer in canvas surface with generous flip card and default embedded parity", () => {
		const embeddedHtml = renderToStaticMarkup(
			<FlashcardDeckViewer
				resetKey="test-flashcards-embedded"
				deck={studio.flashcards}
				locale="vi"
			/>
		)
		const canvasHtml = renderToStaticMarkup(
			<FlashcardDeckViewer
				resetKey="test-flashcards-canvas"
				deck={studio.flashcards}
				locale="vi"
				surface="canvas"
			/>
		)

		expect(embeddedHtml).toContain('data-surface="embedded"')
		expect(embeddedHtml).toContain("min-h-[15rem]")

		expect(canvasHtml).toContain('data-slot="flashcard-deck-viewer"')
		expect(canvasHtml).toContain('data-surface="canvas"')
		expect(canvasHtml).toContain("min-h-[19rem]")
		expect(canvasHtml).toContain("rounded border-2 border-border")
		expect(canvasHtml).toContain("elevate elevate-muted")
		expect(canvasHtml).not.toContain("rounded-2xl")
		expect(canvasHtml).not.toContain("rounded-xl")
		expect(canvasHtml).not.toContain("backdrop-blur")
		expect(canvasHtml).toContain('data-slot="flashcard-flip-surface"')
		expect(canvasHtml).toContain('data-slot="flashcard-knew-button"')
		expect(canvasHtml).toContain('data-slot="flashcard-missed-button"')
		expect(canvasHtml).toContain('data-slot="flashcard-shuffle-button"')
		expect(canvasHtml).toContain('data-slot="flashcard-restart-button"')
	})

	it("renders RapidQuizViewer in canvas surface with elevated panel and intact controls", () => {
		const embeddedHtml = renderToStaticMarkup(
			<RapidQuizViewer
				resetKey="test-quiz-embedded"
				quiz={studio.quiz}
				locale="vi"
			/>
		)
		const canvasHtml = renderToStaticMarkup(
			<RapidQuizViewer
				resetKey="test-quiz-canvas"
				quiz={studio.quiz}
				locale="vi"
				surface="canvas"
				onAskAi={() => {}}
			/>
		)

		expect(embeddedHtml).toContain('data-surface="embedded"')
		expect(embeddedHtml).toContain("rounded border-2 border-border bg-card p-5")

		expect(canvasHtml).toContain('data-slot="rapid-quiz-viewer"')
		expect(canvasHtml).toContain('data-surface="canvas"')
		expect(canvasHtml).toContain("rounded border-2 border-border")
		expect(canvasHtml).toContain("elevate elevate-muted")
		expect(canvasHtml).not.toContain("rounded-2xl")
		expect(canvasHtml).not.toContain("rounded-xl")
		expect(canvasHtml).not.toContain("backdrop-blur")
		expect(canvasHtml).toContain('data-slot="rapid-quiz-option-0"')
		expect(canvasHtml).toContain('data-slot="rapid-quiz-hint-trigger"')
		expect(canvasHtml).toContain('data-slot="rapid-quiz-ask-ai"')
		expect(canvasHtml).toContain('data-slot="rapid-quiz-next"')
	})

	it("renders MindMapTreeViewer in canvas surface without boxed frame, mounts inspectorFooter, and preserves all controls", () => {
		const embeddedHtml = renderToStaticMarkup(
			<MindMapTreeViewer
				resetKey="test-mindmap-embedded"
				root={studio.mindMap}
				locale="vi"
			/>
		)
		const canvasHtml = renderToStaticMarkup(
			<MindMapTreeViewer
				resetKey="test-mindmap-canvas"
				root={studio.mindMap}
				locale="vi"
				surface="canvas"
				onSelectNodeForAi={() => {}}
				onImportJsonText={() => {}}
				inspectorFooter={
					<form data-slot="custom-branch-footer">
						<span>Thêm nhánh cá nhân</span>
					</form>
				}
			/>
		)

		expect(embeddedHtml).toContain('data-surface="embedded"')
		expect(embeddedHtml).toContain(
			"flex flex-col gap-3 rounded border-2 border-border bg-card p-4"
		)

		expect(canvasHtml).toContain('data-slot="mind-map-tree-viewer"')
		expect(canvasHtml).toContain('data-surface="canvas"')
		expect(canvasHtml).toContain("relative h-full w-full overflow-hidden")
		expect(canvasHtml).not.toContain(
			"flex flex-col gap-3 rounded border-2 border-border bg-card p-4"
		)
		expect(canvasHtml).toContain(
			"color-mix(in oklab, var(--color-foreground) 14%, transparent)"
		)
		expect(canvasHtml).toContain('data-slot="mind-map-canvas-viewport"')
		expect(canvasHtml).toContain('data-slot="mind-map-canvas-controls"')
		expect(canvasHtml).toContain('data-slot="mind-map-expand-all"')
		expect(canvasHtml).toContain('data-slot="mind-map-zoom-percent"')
		expect(canvasHtml).toContain("100%")
		expect(canvasHtml).toContain('data-slot="mindmap-export-json-btn"')
		expect(canvasHtml).toContain('data-slot="mindmap-import-json-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-selected-inspector"')
		expect(canvasHtml).toContain('data-slot="mind-map-ask-ai"')
		expect(canvasHtml).toContain('data-slot="mind-map-inspector-footer"')
		expect(canvasHtml).toContain('data-slot="custom-branch-footer"')
		expect(canvasHtml).toContain("Thêm nhánh cá nhân")
		expect(canvasHtml).toContain("rounded border-2 border-border")
		expect(canvasHtml).toContain("elevate")
		expect(canvasHtml).not.toContain("rounded-2xl")
		expect(canvasHtml).not.toContain("rounded-xl")
		expect(canvasHtml).not.toContain("backdrop-blur")
	})

	it("renders AnatomyStageViewer and AnatomyInspectorPanel in canvas surface with scalable SVG, floating dock, and right inspector", () => {
		const embeddedHtml = renderToStaticMarkup(
			<AnatomyStageViewer
				resetKey="test-anatomy-embedded"
				scene={studio.anatomy}
				locale="vi"
			/>
		)
		const canvasHtml = renderToStaticMarkup(
			<AnatomyStageViewer
				resetKey="test-anatomy-canvas"
				scene={studio.anatomy}
				locale="vi"
				surface="canvas"
			/>
		)

		expect(embeddedHtml).toContain('data-surface="embedded"')
		expect(embeddedHtml).toContain("rounded border-2 border-border bg-card p-4")
		expect(embeddedHtml).toContain("h-64")

		expect(canvasHtml).toContain('data-slot="anatomy-stage-viewer"')
		expect(canvasHtml).toContain('data-surface="canvas"')
		expect(canvasHtml).not.toContain(
			"rounded border-2 border-border bg-card p-4"
		)
		expect(canvasHtml).not.toContain("my-2 h-64 w-full")
		expect(canvasHtml).toContain("max-h-[34rem]")
		expect(canvasHtml).toContain(
			"color-mix(in oklab, var(--color-foreground) 14%, transparent)"
		)
		expect(canvasHtml).toContain('data-slot="anatomy-svg-stage"')
		expect(canvasHtml).toContain('data-slot="anatomy-canvas-dock"')
		expect(canvasHtml).toContain('data-slot="anatomy-live-readout"')
		expect(canvasHtml).toContain('data-slot="anatomy-explode-toggle"')
		expect(canvasHtml).toContain('data-slot="anatomy-inspector-panel"')
		expect(canvasHtml).toContain('data-slot="anatomy-tab-steps"')
		expect(canvasHtml).toContain('data-slot="anatomy-tab-parts"')
		expect(canvasHtml).toContain("xl:w-[19.5rem]")
		expect(canvasHtml).toContain("rounded border-2 border-border")
		expect(canvasHtml).toContain("elevate elevate-muted")
		expect(canvasHtml).not.toContain("rounded-2xl")
		expect(canvasHtml).not.toContain("rounded-xl")
		expect(canvasHtml).not.toContain("backdrop-blur")
	})
})
