import {
	BackwardNodeId,
	ConceptId,
	type ConceptPack,
	deriveStudyStudioFromConceptPack
} from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import {
	FlashcardDeckViewer,
	MindMapTreeViewer,
	RapidQuizViewer
} from "../src/index"
import { shouldSkipMindMapShortcut } from "../src/study-studio/MindMapTreeViewer"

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
		expect(canvasHtml).toContain('data-slot="flashcard-canvas-controls"')
		expect(canvasHtml).toContain('data-slot="button-group"')
		expect(canvasHtml).toMatch(
			/data-slot="flashcard-canvas-controls"[^>]*><div[^>]*data-slot="button-group"/
		)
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
		expect(canvasHtml).toContain(
			"relative flex h-full w-full flex-col overflow-hidden outline-none lg:flex-row"
		)
		expect(canvasHtml).toContain('data-slot="mind-map-canvas-pane"')
		expect(canvasHtml).not.toContain(
			"flex flex-col gap-3 rounded border-2 border-border bg-card p-4"
		)
		expect(canvasHtml).toContain(
			"color-mix(in oklab, var(--color-foreground) 14%, transparent)"
		)
		expect(canvasHtml).toContain('data-slot="mind-map-canvas-viewport"')
		expect(canvasHtml).toContain('data-slot="mind-map-canvas-controls"')
		expect(canvasHtml).toContain('data-slot="button-group"')
		expect(canvasHtml).toMatch(
			/data-slot="mind-map-canvas-controls"[^>]*><div[^>]*data-slot="button-group"/
		)
		expect(canvasHtml).not.toContain("--studio-safe-left")
		expect(canvasHtml).toContain('data-slot="mind-map-expand-all"')
		expect(canvasHtml).toContain('data-slot="mind-map-add-child-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-add-sibling-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-edit-node-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-delete-node-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-undo-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-redo-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-node-actions"')
		expect(canvasHtml).toContain('data-slot="mind-map-node-add-child"')
		expect(canvasHtml).toContain('data-slot="mind-map-node-edit"')
		expect(canvasHtml).not.toContain('data-slot="mind-map-inspector-add-child"')
		expect(canvasHtml).not.toContain('data-slot="mind-map-inspector-edit-node"')
		expect(canvasHtml).not.toContain(
			'data-slot="mind-map-inspector-delete-node"'
		)
		expect(canvasHtml).toContain('data-slot="mind-map-zoom-percent"')
		expect(canvasHtml).toContain("100%")
		expect(canvasHtml).toContain('data-slot="mind-map-viewport-controls"')
		expect(canvasHtml).toContain('data-slot="mind-map-fit-view-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-tidy-layout-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-shortcut-hint"')
		expect(canvasHtml).toContain('data-slot="mind-map-live-region"')
		expect(canvasHtml).toContain('data-port="in"')
		expect(canvasHtml).toContain('data-port="out"')
		expect(canvasHtml).toContain('data-edge-kind="tree"')
		expect(canvasHtml).toContain('data-slot="mindmap-export-json-btn"')
		expect(canvasHtml).toContain('data-slot="mindmap-import-json-btn"')
		expect(canvasHtml).toContain('data-slot="mind-map-resizable-layout"')
		expect(canvasHtml).toContain('data-slot="resizable-handle"')
		expect(canvasHtml).toContain('data-slot="mind-map-selected-inspector"')
		expect(canvasHtml).not.toMatch(
			/<aside[^>]*data-slot="mind-map-selected-inspector"[^>]*class="[^"]*elevate[^"]*"/
		)
		expect(canvasHtml).toContain('data-slot="mind-map-inspector-breadcrumb"')
		expect(canvasHtml).toContain('data-slot="mind-map-edit-label-input"')
		expect(canvasHtml).toContain('data-slot="mind-map-inspector-mode-toggle"')
		expect(canvasHtml).toMatch(
			/data-slot="mind-map-inspector-mode-toggle"[^>]*role="radiogroup"[^>]*data-variant="underline"/
		)
		expect(canvasHtml).toContain('data-slot="mind-map-mode-write"')
		expect(canvasHtml).toContain('data-slot="mind-map-mode-preview"')
		expect(canvasHtml).toMatch(
			/data-slot="mind-map-mode-write"[^>]*role="radio"[^>]*aria-checked="true"/
		)
		expect(canvasHtml).toMatch(
			/data-slot="mind-map-mode-preview"[^>]*role="radio"[^>]*aria-checked="false"/
		)
		expect(canvasHtml).not.toContain("transition-all")
		expect(canvasHtml).toContain('data-slot="stem-markdown-editor"')
		expect(canvasHtml).toContain('data-slot="stem-markdown-editor-toolbar"')
		expect(canvasHtml).toContain('data-slot="mind-map-ask-ai"')
		expect(canvasHtml).toContain('data-slot="mind-map-inspector-footer"')
		expect(canvasHtml).toContain('data-slot="custom-branch-footer"')
		expect(canvasHtml).toContain("Thêm nhánh cá nhân")
		expect(canvasHtml).toContain("elevate")
		expect(canvasHtml).not.toContain("rounded-2xl")
		expect(canvasHtml).not.toContain("rounded-xl")
		expect(canvasHtml).not.toContain("backdrop-blur")
	})

	it("skips Mind Map keyboard shortcuts on toolbar/inspector buttons and editable inputs while allowing node buttons", () => {
		const toolbarButton = {
			tagName: "BUTTON",
			dataset: { slot: "mind-map-mode-preview" },
			closest: () => ({ dataset: { slot: "mind-map-mode-preview" } })
		}
		const snippetChipIcon = {
			tagName: "SVG",
			closest: () => ({ dataset: { slot: "stem-snippet-frac" } })
		}
		const nodeButton = {
			tagName: "DIV",
			dataset: { slot: "mind-map-node-0.1", mindMapNodeCard: "true" },
			closest: () => ({
				dataset: { slot: "mind-map-node-0.1", mindMapNodeCard: "true" }
			})
		}
		const floatingAddChildBtn = {
			tagName: "BUTTON",
			dataset: { slot: "mind-map-node-add-child" },
			closest: () => ({ dataset: { slot: "mind-map-node-add-child" } })
		}
		const floatingEditBtn = {
			tagName: "BUTTON",
			dataset: { slot: "mind-map-node-edit" },
			closest: () => ({ dataset: { slot: "mind-map-node-edit" } })
		}
		const crossLinkLabelPill = {
			tagName: "BUTTON",
			dataset: { slot: "mind-map-cross-link-label" },
			closest: () => ({ dataset: { slot: "mind-map-cross-link-label" } })
		}
		const crossLinkHit = {
			tagName: "PATH",
			dataset: { slot: "mind-map-cross-link-hit" },
			closest: () => ({ dataset: { slot: "mind-map-cross-link-hit" } })
		}
		const canvasRoot = {
			tagName: "DIV",
			dataset: { slot: "mind-map-tree-viewer" },
			closest: () => null
		}
		const titleInput = {
			tagName: "INPUT",
			closest: () => null
		}
		const codeMirrorEditable = {
			tagName: "DIV",
			isContentEditable: true,
			closest: () => null
		}

		expect(shouldSkipMindMapShortcut(toolbarButton)).toBe(true)
		expect(shouldSkipMindMapShortcut(snippetChipIcon)).toBe(true)
		expect(shouldSkipMindMapShortcut(floatingAddChildBtn)).toBe(true)
		expect(shouldSkipMindMapShortcut(floatingEditBtn)).toBe(true)
		expect(shouldSkipMindMapShortcut(crossLinkLabelPill, "Enter")).toBe(true)
		expect(shouldSkipMindMapShortcut(crossLinkLabelPill, "Tab")).toBe(true)
		expect(shouldSkipMindMapShortcut(crossLinkLabelPill, "Delete")).toBe(false)
		expect(shouldSkipMindMapShortcut(crossLinkLabelPill, "Backspace")).toBe(false)
		expect(shouldSkipMindMapShortcut(crossLinkHit, "Tab")).toBe(true)
		expect(shouldSkipMindMapShortcut(crossLinkHit, "F2")).toBe(true)
		expect(shouldSkipMindMapShortcut(crossLinkHit, "Delete")).toBe(false)
		expect(shouldSkipMindMapShortcut(titleInput)).toBe(true)
		expect(shouldSkipMindMapShortcut(codeMirrorEditable)).toBe(true)
		expect(shouldSkipMindMapShortcut(nodeButton, "Tab")).toBe(false)
		expect(shouldSkipMindMapShortcut(nodeButton, "Enter")).toBe(false)
		expect(shouldSkipMindMapShortcut(canvasRoot)).toBe(false)
	})
})
