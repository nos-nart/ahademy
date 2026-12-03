import { describe, expect, it } from "@effect/vitest"
import { MachineTest } from "@typeonce/effect-machine/testing"
import { Effect, Schema } from "effect"
import {
	addCustomChildToMindMap,
	applyWhiteboardStrokeStyleToElements,
	applyWhiteboardZoom,
	BackwardNodeId,
	clearAllMindMapPositions,
	collectShiftDragSubtreeNodeIds,
	compileMindMapOps,
	compileWhiteboardOps,
	ConceptId,
	type ConceptPack,
	createWhiteboardHistoryState,
	cycleWhiteboardBackground,
	decodeMindMapImportPayload,
	decodeQuizImportPayload,
	decodeWhiteboardImportPayload,
	decodeWhiteboardScene,
	deriveFlashcardDeckFromConceptPack,
	deriveMindMapFromConceptPack,
	deriveRapidQuizFromConceptPack,
	deriveStudyStudioFromConceptPack,
	emptyWhiteboardScene,
	encodeMindMapExportPayload,
	encodeQuizExportPayload,
	encodeWhiteboardExportPayload,
	encodeWhiteboardScene,
	FlashcardDeckMachine,
	hasAnyManualMindMapPosition,
	layoutMindMapTree,
	makeMindMapCrossLinkId,
	MIND_MAP_H_GAP,
	MIND_MAP_TOGGLE_SIZE,
	type MindMapNode,
	MindMapViewerMachine,
	mergeFlashcardDeckWithCustomCards,
	panWhiteboardView,
	pruneOrphanMindMapCrossLinks,
	pushWhiteboardHistory,
	QuestionId,
	RapidQuizMachine,
	redoWhiteboardHistory,
	renderWhiteboardSceneToSvgMarkup,
	resetWhiteboardView,
	resolveWhiteboardTextOverlayPosition,
	setWhiteboardBackground,
	snapMindMapPosition,
	StemWhiteboardMachine,
	StudioCustomFlashcard,
	StudyStudioChromeMachine,
	StudyStudioStorageModeSchema,
	StudyStudioSurfaceSchema,
	StudyStudioTabSchema,
	undoWhiteboardHistory,
	UserId,
	validateMindMapCrossLink,
	WHITEBOARD_ZOOM_MAX,
	WHITEBOARD_ZOOM_MIN,
	WHITEBOARD_ZOOM_STEP,
	WhiteboardAddOpSchema,
	type WhiteboardElement,
	type WhiteboardScene
} from "../src/index"

const SAMPLE_STUDIO_PACK: ConceptPack = {
	conceptId: ConceptId.makeUnsafe("phys-12-con-lac-lo-xo"),
	version: 1,
	stage: "high_school",
	gradeOrTrack: "Lớp 12",
	subject: "physics",
	topicSlug: "dao-dong-dieu-hoa",
	title: "Dao động điều hòa của con lắc lò xo",
	eli5Block: {
		summaryQuestion: "Vì sao con lắc lò xo dao động qua lại mãi quanh vị trí cân bằng?",
		bodyMarkdown: "Lực đàn hồi luôn kéo vật về vị trí cân bằng còn quán tính giữ vật tiếp tục chuyển động."
	},
	realWorldHook: {
		phenomenonQuestion: "Hệ thống giảm xóc ô tô hoạt động thế nào?",
		explanationMarkdown: "Lò xo hấp thụ dao động và giảm chấn dập tắt biên độ nhanh chóng."
	},
	analogyBlock: {
		title: "Chiếc xích đu trong công viên",
		bodyMarkdown: "Đẩy nhẹ một lần, xích đu cứ nhịp nhàng đổi chiều giữa thế năng và động năng."
	},
	backwardTree: {
		goalNodeId: BackwardNodeId.makeUnsafe("goal-omega"),
		nodes: [
			{
				_tag: "GoalNode",
				nodeId: BackwardNodeId.makeUnsafe("goal-omega"),
				targetSymbol: "\\omega",
				promptQuestion: "Tìm tần số góc \\omega của con lắc lò xo",
				correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-omega"),
				distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-omega-trap")]
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: BackwardNodeId.makeUnsafe("rule-omega"),
				formulaLatex: "\\omega = \\sqrt{\\frac{k}{m}}",
				explanation: "Tần số góc tỉ lệ thuận với căn bậc hai độ cứng k và tỉ lệ nghịch với căn bậc hai khối lượng m.",
				requiredNodeIds: [BackwardNodeId.makeUnsafe("fact-km")]
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: BackwardNodeId.makeUnsafe("rule-omega-trap"),
				formulaLatex: "\\omega = \\sqrt{\\frac{m}{k}}",
				explanation: "Đảo ngược tử số và mẫu số giữa khối lượng m và độ cứng k.",
				requiredNodeIds: [],
				distractorHint: "Cẩn thận: k càng lớn lò xo càng cứng nên dao động càng nhanh, do đó k phải ở tử số."
			},
			{
				_tag: "GivenFactNode",
				nodeId: BackwardNodeId.makeUnsafe("fact-km"),
				factLabel: "Độ cứng k và khối lượng vật nặng m",
				valueText: "k = 100 N/m, m = 0,25 kg"
			}
		]
	},
	forwardExecution: {
		steps: [
			{
				stepNumber: 1,
				description: "Thay k = 100 N/m và m = 0,25 kg vào công thức tần số góc",
				latexExpression: "\\omega = \\sqrt{\\frac{100}{0,25}} = 20\\text{ rad/s}"
			},
			{
				stepNumber: 2,
				description: "Tính chu kỳ dao động riêng của con lắc",
				latexExpression: "T = \\frac{2\\pi}{\\omega} = \\frac{\\pi}{10}\\text{ s}"
			}
		],
		finalAnswerText: "\\omega = 20 rad/s"
	},
	problemTypes: [
		{
			typeId: "type-1",
			title: "Tính chu kỳ, tần số và năng lượng con lắc lò xo",
			recognitionSignals: "Đề bài cho độ cứng k, khối lượng m, biên độ A",
			problemStatementMarkdown: "Cho con lắc lò xo có $k = 100\\text{ N/m}$, $m = 0,25\\text{ kg}$.",
			methods: [
				{
					methodId: "m-1",
					label: "Bảo toàn cơ năng & Hệ thức độc lập",
					whenToUse: "Khi đề bài hỏi vận tốc tại li độ x mà không cho thời gian t",
					comparisonNote: "Nhanh hơn viết phương trình lượng giác theo t",
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("goal-omega"),
						nodes: []
					},
					forwardExecution: {
						steps: [
							{
								stepNumber: 1,
								description: "Áp dụng hệ thức độc lập thời gian",
								latexExpression: "A^2 = x^2 + \\frac{v^2}{\\omega^2}"
							}
						],
						finalAnswerText: "v = \\omega\\sqrt{A^2 - x^2}"
					}
				}
			],
			practiceExercises: [
				{
					exerciseId: "ex-1",
					difficulty: "basic",
					title: "Tính tần số góc con lắc lò xo",
					question: {
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.makeUnsafe("q-omega-1"),
						promptMarkdown: "Một con lắc lò xo có $k = 100\\text{ N/m}$ và $m = 0,25\\text{ kg}$. Tần số góc $\\omega$ bằng bao nhiêu?",
						options: ["20 rad/s", "10 rad/s", "0,05 rad/s", "400 rad/s"],
						correctOptionIndex: 0,
						explanationMarkdown: "Ta có $\\omega = \\sqrt{k/m} = \\sqrt{100/0,25} = 20\\text{ rad/s}$."
					},
					solutionMethods: []
				}
			]
		}
	]
}

describe("Study Studio deterministic derivations and Whiteboard schemas", () => {
	it("derives flashcards covering ELI5, formulas, trap rules, and solution methods", () => {
		const deck = deriveFlashcardDeckFromConceptPack(SAMPLE_STUDIO_PACK, "vi")

		expect(deck.conceptId).toBe(SAMPLE_STUDIO_PACK.conceptId)
		expect(deck.cards.length).toBeGreaterThanOrEqual(4)
		const categories = new Set(deck.cards.map((c) => c.category))
		expect(categories.has("concept")).toBe(true)
		expect(categories.has("formula")).toBe(true)
		expect(categories.has("trap")).toBe(true)
		expect(categories.has("method")).toBe(true)
	})

	it("derives a rapid quiz with 4-option multiple choice questions, hints, and explanations", () => {
		const quiz = deriveRapidQuizFromConceptPack(SAMPLE_STUDIO_PACK, "vi")

		expect(quiz.conceptId).toBe(SAMPLE_STUDIO_PACK.conceptId)
		expect(quiz.questions.length).toBeGreaterThanOrEqual(3)
		for (const q of quiz.questions) {
			expect(q.options).toHaveLength(4)
			expect([0, 1, 2, 3]).toContain(q.correctIndex)
			expect(q.hintMarkdown.trim().length).toBeGreaterThan(0)
			expect(q.explanationMarkdown.trim().length).toBeGreaterThan(0)
		}
	})

	it("derives a hierarchical mind map and computes deterministic node coordinates and Bezier edges", () => {
		const root = deriveMindMapFromConceptPack(SAMPLE_STUDIO_PACK, "vi")

		expect(root.id).toBe("0")
		expect(root.label).toContain("Dao động điều hòa")
		expect(root.children.length).toBeGreaterThanOrEqual(3)

		const collapsedLayout = layoutMindMapTree(root, new Set(["0"]))
		const expandedIds = new Set(["0", ...root.children.map((c) => c.id)])
		const expandedLayout = layoutMindMapTree(root, expandedIds)

		expect(expandedLayout.nodes.length).toBeGreaterThan(collapsedLayout.nodes.length)
		expect(expandedLayout.edges.length).toBe(expandedLayout.nodes.length - 1)
		expect(expandedLayout.width).toBeGreaterThan(100)
		expect(expandedLayout.height).toBeGreaterThan(60)
		expect(expandedLayout.edges[0]?.d).toContain("C")
	})

	it("bundles all Study Studio artifacts via deriveStudyStudioFromConceptPack", () => {
		const studio = deriveStudyStudioFromConceptPack(SAMPLE_STUDIO_PACK, "en")

		expect(studio.flashcards.cards.length).toBeGreaterThanOrEqual(4)
		expect(studio.quiz.questions.length).toBeGreaterThanOrEqual(3)
		expect(studio.mindMap.children.length).toBeGreaterThanOrEqual(3)
	})

	it("encodes, decodes, and manages undo/redo history for Whiteboard scenes while dropping malformed elements", () => {
		const rectElement: WhiteboardElement = {
			id: "el-1",
			type: "rectangle",
			x: 20,
			y: 30,
			width: 120,
			height: 80,
			angle: 0,
			stroke: "blue",
			fill: "none",
			fillStyle: "hachure",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 1,
			edges: "round",
			opacity: 100,
			seed: 42
		}

		const freehandElement: WhiteboardElement = {
			id: "el-2",
			type: "freedraw",
			x: 10,
			y: 15,
			width: 50,
			height: 40,
			angle: 0,
			stroke: "ink",
			fill: "none",
			fillStyle: "solid",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 0,
			edges: "round",
			opacity: 100,
			seed: 7,
			points: [
				[0, 0, 0.5],
				[25, 20, 0.7],
				[50, 40, 0.4]
			],
			simulatePressure: true
		}

		let history = createWhiteboardHistoryState(emptyWhiteboardScene())
		history = pushWhiteboardHistory(history, {
			...history.present,
			elements: [rectElement]
		})
		history = pushWhiteboardHistory(history, {
			...history.present,
			elements: [rectElement, freehandElement]
		})

		expect(history.present.elements).toHaveLength(2)

		const afterUndo = undoWhiteboardHistory(history)
		expect(afterUndo.present.elements).toHaveLength(1)
		expect(afterUndo.present.elements[0]?.id).toBe("el-1")

		const afterRedo = redoWhiteboardHistory(afterUndo)
		expect(afterRedo.present.elements).toHaveLength(2)

		const encoded = encodeWhiteboardScene(afterRedo.present)
		const decoded = decodeWhiteboardScene(encoded)
		expect(decoded.elements).toHaveLength(2)
		expect(decoded.elements[1]?.type).toBe("freedraw")

		const corruptedJson = JSON.stringify({
			version: 1,
			background: "grid",
			elements: [rectElement, { id: "bad", type: "unknown_shape" }]
		})
		const recovered = decodeWhiteboardScene(corruptedJson)
		expect(recovered.background).toBe("grid")
		expect(recovered.elements).toHaveLength(1)
		expect(recovered.elements[0]?.id).toBe("el-1")
	})

	it("generates clean RHS formula distractors", () => {
		const quiz = deriveRapidQuizFromConceptPack(SAMPLE_STUDIO_PACK, "vi")
		const ruleItem = quiz.questions.find((q) => q.id.endsWith(":quiz:rule"))
		expect(ruleItem).toBeDefined()
		for (const opt of ruleItem?.options ?? []) {
			expect(opt).not.toContain("2 \\cdot (\\omega =")
		}
	})

	it("exports and imports Whiteboard drawings (JSON + SVG), Mind Map trees, Quiz decks, and merges DB-backed custom flashcards", () => {
		const studio = deriveStudyStudioFromConceptPack(SAMPLE_STUDIO_PACK, "vi")

		// 1. Custom flashcards DB merge
		const customCard = StudioCustomFlashcard.make({
			cardId: "custom-phys-12-1",
			userId: UserId.make("student-local"),
			conceptId: SAMPLE_STUDIO_PACK.conceptId,
			category: "formula",
			frontMarkdown: "Công thức lực kéo về cực đại của con lắc lò xo là gì?",
			backMarkdown: "$F_{max} = k \\cdot A$",
			createdAtEpochMs: 1_710_000_000_001
		})
		const mergedDeck = mergeFlashcardDeckWithCustomCards(studio.flashcards, [
			customCard
		])
		expect(mergedDeck.cards).toHaveLength(studio.flashcards.cards.length + 1)
		expect(mergedDeck.cards[0]?.id).toBe("custom-phys-12-1")

		// 2. Whiteboard JSON export/import and SVG rendering
		const sampleScene = {
			...emptyWhiteboardScene(),
			elements: [
				{
					id: "wb-1",
					type: "rectangle" as const,
					x: 10,
					y: 20,
					width: 100,
					height: 60,
					angle: 0,
					stroke: "blue" as const,
					fill: "blue" as const,
					fillStyle: "solid" as const,
					strokeWidth: 2,
					strokeStyle: "solid" as const,
					roughness: 1,
					edges: "round" as const,
					opacity: 100,
					seed: 42
				}
			]
		}
		const wbJson = encodeWhiteboardExportPayload({
			scene: sampleScene,
			title: SAMPLE_STUDIO_PACK.title
		})
		const wbImported = decodeWhiteboardImportPayload(wbJson)
		expect(wbImported.ok).toBe(true)
		if (wbImported.ok) {
			expect(wbImported.scene.elements).toHaveLength(1)
			expect(wbImported.scene.elements[0]?.id).toBe("wb-1")
		}
		const svgMarkup = renderWhiteboardSceneToSvgMarkup(sampleScene)
		expect(svgMarkup).toContain("<svg")
		expect(svgMarkup).toContain("<rect")

		// 3. Mind Map custom branch addition and JSON export/import
		const extendedMindMap = addCustomChildToMindMap(
			studio.mindMap,
			studio.mindMap.id,
			{
				id: "0.custom-1",
				label: "Ghi chú riêng: Đổi cm sang m trước khi nhân k",
				category: "step"
			}
		)
		expect(extendedMindMap.children.some((c) => c.id === "0.custom-1")).toBe(
			true
		)
		const mindMapJson = encodeMindMapExportPayload({
			root: extendedMindMap,
			conceptId: SAMPLE_STUDIO_PACK.conceptId,
			title: SAMPLE_STUDIO_PACK.title
		})
		const mindMapImported = decodeMindMapImportPayload(mindMapJson)
		expect(mindMapImported.ok).toBe(true)
		if (mindMapImported.ok) {
			expect(
				mindMapImported.root.children.some((c) => c.id === "0.custom-1")
			).toBe(true)
		}

		const quizJson = encodeQuizExportPayload(studio.quiz)
		const quizImported = decodeQuizImportPayload(quizJson)
		expect(quizImported.ok).toBe(true)
		if (quizImported.ok) {
			expect(quizImported.deck.questions).toHaveLength(
				studio.quiz.questions.length
			)
		}
	})

	it("validates StudyStudioSurfaceSchema and StudyStudioStorageModeSchema and executes pure whiteboard camera, background, and text overlay helpers", () => {
		expect(Schema.decodeUnknownSync(StudyStudioSurfaceSchema)("embedded")).toBe(
			"embedded"
		)
		expect(Schema.decodeUnknownSync(StudyStudioSurfaceSchema)("canvas")).toBe(
			"canvas"
		)
		expect(
			Schema.decodeUnknownOption(StudyStudioSurfaceSchema)("floating")._tag
		).toBe("None")

		for (const mode of ["db", "hybrid", "offline"] as const) {
			expect(Schema.decodeUnknownSync(StudyStudioStorageModeSchema)(mode)).toBe(
				mode
			)
		}
		expect(
			Schema.decodeUnknownOption(StudyStudioStorageModeSchema)("interactive")
				._tag
		).toBe("None")

		for (const tab of ["flashcards", "quiz", "mindmap", "whiteboard"] as const) {
			expect(Schema.decodeUnknownSync(StudyStudioTabSchema)(tab)).toBe(tab)
		}
		expect(
			Schema.decodeUnknownOption(StudyStudioTabSchema)("anatomy")._tag
		).toBe("None")

		const sampleRect: WhiteboardElement = {
			id: "cam-rect-1",
			type: "rectangle",
			x: 40,
			y: 50,
			width: 100,
			height: 60,
			angle: 0,
			stroke: "blue",
			fill: "none",
			fillStyle: "solid",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 1,
			edges: "round",
			opacity: 100,
			seed: 1
		}
		const baseScene: WhiteboardScene = {
			...emptyWhiteboardScene(),
			elements: [sampleRect]
		}

		const zoomedIn = applyWhiteboardZoom(baseScene, {
			delta: WHITEBOARD_ZOOM_STEP
		})
		expect(zoomedIn.view).toEqual({ x: 0, y: 0, zoom: 1.15 })
		expect(zoomedIn.elements).toBe(baseScene.elements)

		const clampedHigh = applyWhiteboardZoom(zoomedIn, { delta: 20 })
		expect(clampedHigh.view?.zoom).toBe(WHITEBOARD_ZOOM_MAX)

		const clampedLow = applyWhiteboardZoom(clampedHigh, { delta: -20 })
		expect(clampedLow.view?.zoom).toBe(WHITEBOARD_ZOOM_MIN)

		const anchoredStart: WhiteboardScene = {
			...baseScene,
			view: { x: 40, y: -20, zoom: 1.2 }
		}
		const anchorX = 280
		const anchorY = 160
		const scenePointBefore = {
			x: (anchorX - anchoredStart.view!.x) / anchoredStart.view!.zoom,
			y: (anchorY - anchoredStart.view!.y) / anchoredStart.view!.zoom
		}
		const anchoredZoomed = applyWhiteboardZoom(anchoredStart, {
			delta: 0.3,
			anchorX,
			anchorY
		})
		expect(anchoredZoomed.view?.zoom).toBe(1.5)
		expect(anchoredZoomed.elements).toBe(anchoredStart.elements)
		const scenePointAfter = {
			x: (anchorX - anchoredZoomed.view!.x) / anchoredZoomed.view!.zoom,
			y: (anchorY - anchoredZoomed.view!.y) / anchoredZoomed.view!.zoom
		}
		expect(scenePointAfter.x).toBeCloseTo(scenePointBefore.x, 2)
		expect(scenePointAfter.y).toBeCloseTo(scenePointBefore.y, 2)

		const panned = panWhiteboardView(anchoredZoomed, 123.6, -45.2)
		expect(panned.view).toEqual({ x: 124, y: -45, zoom: 1.5 })
		expect(panned.elements).toBe(anchoredZoomed.elements)

		const reset = resetWhiteboardView(panned)
		expect(reset.view).toEqual({ x: 0, y: 0, zoom: 1 })
		expect(resetWhiteboardView(reset)).toBe(reset)

		expect(setWhiteboardBackground(baseScene, "dots")).toBe(baseScene)
		const gridScene = setWhiteboardBackground(baseScene, "grid")
		expect(gridScene.background).toBe("grid")
		expect(setWhiteboardBackground(gridScene, "grid")).toBe(gridScene)

		expect(cycleWhiteboardBackground("dots")).toBe("grid")
		expect(cycleWhiteboardBackground("grid")).toBe("none")
		expect(cycleWhiteboardBackground("none")).toBe("dots")

		const insidePos = resolveWhiteboardTextOverlayPosition(
			{ x: 120, y: 80 },
			{ x: 30, y: -10, zoom: 1.5 },
			{ width: 1000, height: 600 }
		)
		expect(insidePos).toEqual({ left: 210, top: 110 })

		const clampedNegativePos = resolveWhiteboardTextOverlayPosition(
			{ x: -500, y: -400 },
			null,
			{ width: 1000, height: 600 }
		)
		expect(clampedNegativePos.left).toBeGreaterThanOrEqual(12)
		expect(clampedNegativePos.top).toBeGreaterThanOrEqual(12)

		const clampedOverflowPos = resolveWhiteboardTextOverlayPosition(
			{ x: 2500, y: 1800 },
			{ x: 0, y: 0, zoom: 2 },
			{ width: 1000, height: 600 }
		)
		expect(clampedOverflowPos.left).toBeLessThan(1000 - 200)
		expect(clampedOverflowPos.top).toBeLessThan(600 - 40)

		expect(
			resolveWhiteboardTextOverlayPosition(
				{ x: 50, y: 50 },
				null,
				{ width: 0, height: 0 }
			)
		).toEqual({ left: 0, top: 0 })
	})

	it.effect(
		"StudyStudioChromeMachine manages panel fold state, idempotent SetPanelFolded, and tool selection",
		() =>
			Effect.gen(function*() {
				const trace = yield* MachineTest.run(StudyStudioChromeMachine, {
					input: { initialTool: "flashcards" },
					events: [
						{ _tag: "TogglePanelFold" },
						{ _tag: "SetPanelFolded", folded: true },
						{ _tag: "SelectTool", tool: "whiteboard" },
						{ _tag: "SetPanelFolded", folded: false },
						{ _tag: "SetPanelFolded", folded: false },
						{ _tag: "TogglePanelFold" }
					]
				})

				yield* MachineTest.verify(StudyStudioChromeMachine, trace)
				expect(trace.initial.startingState.value).toMatchObject({
					activeTool: "flashcards",
					panelFolded: false
				})
				expect(trace.steps[0]?.after.value).toMatchObject({
					activeTool: "flashcards",
					panelFolded: true
				})
				expect(trace.steps[1]?.after.value).toMatchObject({
					activeTool: "flashcards",
					panelFolded: true
				})
				expect(trace.steps[2]?.after.value).toMatchObject({
					activeTool: "whiteboard",
					panelFolded: true
				})
				expect(trace.steps[3]?.after.value).toMatchObject({
					activeTool: "whiteboard",
					panelFolded: false
				})
				expect(trace.steps[4]?.after.value).toMatchObject({
					activeTool: "whiteboard",
					panelFolded: false
				})
				expect(trace.steps[5]?.after.value).toMatchObject({
					activeTool: "whiteboard",
					panelFolded: true
				})

				const foldedInitialTrace = yield* MachineTest.run(
					StudyStudioChromeMachine,
					{
						input: { initialTool: "mindmap", initialPanelFolded: true },
						events: [{ _tag: "TogglePanelFold" }]
					}
				)
				yield* MachineTest.verify(StudyStudioChromeMachine, foldedInitialTrace)
				expect(foldedInitialTrace.initial.startingState.value).toMatchObject({
					activeTool: "mindmap",
					panelFolded: true
				})
				expect(foldedInitialTrace.steps[0]?.after.value).toMatchObject({
					activeTool: "mindmap",
					panelFolded: false
				})
			})
	)

	it.effect(
		"StemWhiteboardMachine updates zoom, pan, and background in place without touching undo/redo history and preserves camera & background on ClearScene",
		() =>
			Effect.gen(function*() {
				const elementOne: WhiteboardElement = {
					id: "m-el-1",
					type: "rectangle",
					x: 10,
					y: 20,
					width: 80,
					height: 50,
					angle: 0,
					stroke: "ink",
					fill: "none",
					fillStyle: "solid",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: 10
				}
				const elementTwo: WhiteboardElement = {
					...elementOne,
					id: "m-el-2",
					x: 140
				}
				const scene1: WhiteboardScene = {
					...emptyWhiteboardScene(),
					elements: [elementOne]
				}
				const scene2: WhiteboardScene = {
					...scene1,
					elements: [elementOne, elementTwo]
				}

				const trace = yield* MachineTest.run(StemWhiteboardMachine, {
					input: emptyWhiteboardScene(),
					events: [
						{ _tag: "PushScene", scene: scene1 },
						{ _tag: "PushScene", scene: scene2 },
						{ _tag: "UndoScene" },
						{ _tag: "SetBackground", background: "grid" },
						{ _tag: "AdjustZoom", delta: 0.5, anchorX: 200, anchorY: 100 },
						{ _tag: "PanViewport", x: 64.4, y: -28.6 },
						{ _tag: "ResetView" },
						{ _tag: "AdjustZoom", delta: 0.25 },
						{ _tag: "PanViewport", x: 50, y: 30 },
						{ _tag: "ClearScene" }
					]
				})

				yield* MachineTest.verify(StemWhiteboardMachine, trace)

				const afterSetBg = trace.steps[3]?.after.value
				expect(afterSetBg?.present.background).toBe("grid")
				expect(afterSetBg?.past).toHaveLength(1)
				expect(afterSetBg?.future).toHaveLength(1)

				const afterZoom = trace.steps[4]?.after.value
				expect(afterZoom?.present.view).toEqual({ x: -100, y: -50, zoom: 1.5 })
				expect(afterZoom?.past).toHaveLength(1)
				expect(afterZoom?.future).toHaveLength(1)

				const afterPan = trace.steps[5]?.after.value
				expect(afterPan?.present.view).toEqual({ x: 64, y: -29, zoom: 1.5 })
				expect(afterPan?.past).toHaveLength(1)
				expect(afterPan?.future).toHaveLength(1)

				const afterReset = trace.steps[6]?.after.value
				expect(afterReset?.present.view).toEqual({ x: 0, y: 0, zoom: 1 })
				expect(afterReset?.past).toHaveLength(1)
				expect(afterReset?.future).toHaveLength(1)

				const afterClear = trace.steps[9]?.after.value
				expect(afterClear?.present.elements).toEqual([])
				expect(afterClear?.present.background).toBe("grid")
				expect(afterClear?.present.view).toEqual({ x: 50, y: 30, zoom: 1.25 })
				expect(afterClear?.past).toHaveLength(2)
				expect(afterClear?.future).toHaveLength(0)
			})
	)

	it("applyWhiteboardStrokeStyleToElements updates selected non-text elements without touching view, background, or unchanged scenes", () => {
		const lineElement: WhiteboardElement = {
			id: "edge-1",
			type: "line",
			x: 10,
			y: 20,
			width: 100,
			height: 40,
			angle: 0,
			stroke: "ink",
			fill: "none",
			fillStyle: "solid",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 1,
			edges: "round",
			opacity: 100,
			seed: 11,
			points: [
				[0, 0],
				[100, 40]
			],
			startArrowhead: null,
			endArrowhead: null
		}
		const rectElement: WhiteboardElement = {
			id: "face-1",
			type: "rectangle",
			x: 10,
			y: 20,
			width: 100,
			height: 80,
			angle: 0,
			stroke: "blue",
			fill: "none",
			fillStyle: "solid",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 1,
			edges: "round",
			opacity: 100,
			seed: 12
		}
		const textElement: WhiteboardElement = {
			id: "label-1",
			type: "text",
			x: 120,
			y: 20,
			width: 40,
			height: 24,
			angle: 0,
			stroke: "ink",
			fill: "none",
			fillStyle: "solid",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 0,
			edges: "round",
			opacity: 100,
			seed: 13,
			text: "S'",
			fontSize: 18
		}
		const scene: WhiteboardScene = {
			version: 1,
			elements: [lineElement, rectElement, textElement],
			background: "grid",
			view: { x: 25, y: -15, zoom: 1.25 }
		}

		const noSelection = applyWhiteboardStrokeStyleToElements(
			scene,
			[],
			"dashed"
		)
		expect(noSelection.changed).toBe(false)
		expect(noSelection.scene).toBe(scene)

		const textOnly = applyWhiteboardStrokeStyleToElements(
			scene,
			["label-1"],
			"dashed"
		)
		expect(textOnly.changed).toBe(false)
		expect(textOnly.scene).toBe(scene)

		const sameStyle = applyWhiteboardStrokeStyleToElements(
			scene,
			["edge-1"],
			"solid"
		)
		expect(sameStyle.changed).toBe(false)
		expect(sameStyle.scene).toBe(scene)

		const updated = applyWhiteboardStrokeStyleToElements(
			scene,
			["edge-1", "label-1"],
			"dotted"
		)
		expect(updated.changed).toBe(true)
		expect(updated.scene.view).toEqual({ x: 25, y: -15, zoom: 1.25 })
		expect(updated.scene.background).toBe("grid")
		expect(updated.scene.elements[0]?.strokeStyle).toBe("dotted")
		expect(updated.scene.elements[1]).toBe(rectElement)
		expect(updated.scene.elements[2]).toBe(textElement)
	})

	it.effect(
		"StemWhiteboardMachine defaults strokeStyle to solid, switches strokeStyle without history when unselected, and atomically updates selected non-text elements with undo/redo",
		() =>
			Effect.gen(function*() {
				const lineElement: WhiteboardElement = {
					id: "edge-back",
					type: "line",
					x: 20,
					y: 40,
					width: 120,
					height: 0,
					angle: 0,
					stroke: "ink",
					fill: "none",
					fillStyle: "solid",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: 21,
					points: [
						[0, 0],
						[120, 0]
					],
					startArrowhead: null,
					endArrowhead: null
				}
				const frontFaceElement: WhiteboardElement = {
					id: "face-front",
					type: "rectangle",
					x: 0,
					y: 0,
					width: 120,
					height: 120,
					angle: 0,
					stroke: "blue",
					fill: "none",
					fillStyle: "solid",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: 22
				}
				const curveElement: WhiteboardElement = {
					id: "arc-back",
					type: "freedraw",
					x: 10,
					y: 80,
					width: 100,
					height: 20,
					angle: 0,
					stroke: "ink",
					fill: "none",
					fillStyle: "solid",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 0,
					edges: "round",
					opacity: 100,
					seed: 23,
					points: [
						[0, 10, 0.5],
						[50, 0, 0.5],
						[100, 10, 0.5]
					],
					simulatePressure: true
				}
				const textElement: WhiteboardElement = {
					id: "label-a",
					type: "text",
					x: 130,
					y: 10,
					width: 30,
					height: 24,
					angle: 0,
					stroke: "ink",
					fill: "none",
					fillStyle: "solid",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 0,
					edges: "round",
					opacity: 100,
					seed: 24,
					text: "A",
					fontSize: 18
				}
				const initialScene: WhiteboardScene = {
					version: 1,
					elements: [lineElement, frontFaceElement, curveElement, textElement],
					background: "grid",
					view: { x: 40, y: -20, zoom: 1.5 }
				}

				const trace = yield* MachineTest.run(StemWhiteboardMachine, {
					input: initialScene,
					events: [
						{ _tag: "SelectStrokeStyle", strokeStyle: "dashed" },
						{ _tag: "SelectStrokeStyle", strokeStyle: "solid" },
						{
							_tag: "SelectElements",
							ids: ["edge-back", "arc-back", "label-a"]
						},
						{ _tag: "SelectStrokeStyle", strokeStyle: "dashed" },
						{ _tag: "SelectStrokeStyle", strokeStyle: "dashed" },
						{ _tag: "SelectElements", ids: ["label-a"] },
						{ _tag: "SelectStrokeStyle", strokeStyle: "dotted" },
						{ _tag: "UndoScene" },
						{ _tag: "SelectStrokeStyle", strokeStyle: "dashed" },
						{ _tag: "RedoScene" }
					]
				})

				yield* MachineTest.verify(StemWhiteboardMachine, trace)

				expect(trace.initial.startingState.value.strokeStyle).toBe("solid")
				expect(trace.initial.startingState.value.past).toHaveLength(0)

				const afterUnselectedDashed = trace.steps[0]?.after.value
				expect(afterUnselectedDashed?.strokeStyle).toBe("dashed")
				expect(afterUnselectedDashed?.past).toHaveLength(0)
				expect(afterUnselectedDashed?.present.elements[0]?.strokeStyle).toBe(
					"solid"
				)

				const afterSelectedDashed = trace.steps[3]?.after.value
				expect(afterSelectedDashed?.strokeStyle).toBe("dashed")
				expect(afterSelectedDashed?.past).toHaveLength(1)
				expect(afterSelectedDashed?.future).toHaveLength(0)
				expect(afterSelectedDashed?.present.view).toEqual({
					x: 40,
					y: -20,
					zoom: 1.5
				})
				expect(afterSelectedDashed?.selectedIds).toEqual([
					"edge-back",
					"arc-back",
					"label-a"
				])
				expect(
					afterSelectedDashed?.present.elements.find(
						(el) => el.id === "edge-back"
					)?.strokeStyle
				).toBe("dashed")
				expect(
					afterSelectedDashed?.present.elements.find(
						(el) => el.id === "arc-back"
					)?.strokeStyle
				).toBe("dashed")
				expect(
					afterSelectedDashed?.present.elements.find(
						(el) => el.id === "face-front"
					)?.strokeStyle
				).toBe("solid")
				expect(
					afterSelectedDashed?.present.elements.find(
						(el) => el.id === "label-a"
					)?.strokeStyle
				).toBe("solid")

				const afterRedundantDashed = trace.steps[4]?.after.value
				expect(afterRedundantDashed?.past).toHaveLength(1)
				expect(
					afterRedundantDashed?.present.elements.find(
						(el) => el.id === "label-a"
					)?.strokeStyle
				).toBe("solid")

				const afterTextOnlyDotted = trace.steps[6]?.after.value
				expect(afterTextOnlyDotted?.strokeStyle).toBe("dotted")
				expect(afterTextOnlyDotted?.past).toHaveLength(1)
				expect(
					afterTextOnlyDotted?.present.elements.find(
						(el) => el.id === "label-a"
					)?.strokeStyle
				).toBe("solid")

				const afterUndo = trace.steps[7]?.after.value
				expect(afterUndo?.past).toHaveLength(0)
				expect(afterUndo?.future).toHaveLength(1)
				expect(afterUndo?.present.view).toEqual({ x: 40, y: -20, zoom: 1.5 })
				expect(
					afterUndo?.present.elements.find((el) => el.id === "edge-back")
						?.strokeStyle
				).toBe("solid")
				expect(
					afterUndo?.present.elements.find((el) => el.id === "arc-back")
						?.strokeStyle
				).toBe("solid")

				const afterNoopWithFuture = trace.steps[8]?.after.value
				expect(afterNoopWithFuture?.strokeStyle).toBe("dashed")
				expect(afterNoopWithFuture?.past).toHaveLength(0)
				expect(afterNoopWithFuture?.future).toHaveLength(1)

				const afterRedo = trace.steps[9]?.after.value
				expect(afterRedo?.past).toHaveLength(1)
				expect(afterRedo?.future).toHaveLength(0)
				expect(
					afterRedo?.present.elements.find((el) => el.id === "edge-back")
						?.strokeStyle
				).toBe("dashed")
				expect(
					afterRedo?.present.elements.find((el) => el.id === "arc-back")
						?.strokeStyle
				).toBe("dashed")
			})
	)

	it("renderWhiteboardSceneToSvgMarkup emits stroke-dasharray on dashed and dotted freedraw strokes and omits it on solid freedraw strokes", () => {
		const makeFreedraw = (
			id: string,
			strokeStyle: "solid" | "dashed" | "dotted"
		): WhiteboardElement => ({
			id,
			type: "freedraw",
			x: 10,
			y: 20,
			width: 80,
			height: 30,
			angle: 0,
			stroke: "ink",
			fill: "none",
			fillStyle: "solid",
			strokeWidth: 2,
			strokeStyle,
			roughness: 0,
			edges: "round",
			opacity: 100,
			seed: 31,
			points: [
				[0, 15, 0.5],
				[40, 0, 0.6],
				[80, 15, 0.5]
			],
			simulatePressure: true
		})

		const solidSvg = renderWhiteboardSceneToSvgMarkup({
			...emptyWhiteboardScene(),
			elements: [makeFreedraw("fd-solid", "solid")]
		})
		expect(solidSvg).toContain("<path")
		expect(solidSvg).not.toContain("stroke-dasharray")

		const dashedSvg = renderWhiteboardSceneToSvgMarkup({
			...emptyWhiteboardScene(),
			elements: [makeFreedraw("fd-dashed", "dashed")]
		})
		expect(dashedSvg).toContain('stroke-dasharray="8 10"')

		const dottedSvg = renderWhiteboardSceneToSvgMarkup({
			...emptyWhiteboardScene(),
			elements: [makeFreedraw("fd-dotted", "dotted")]
		})
		expect(dottedSvg).toContain('stroke-dasharray="1 8"')
	})

	it("snaps spatial MindMap positions, merges hybrid manual/anchored layout with negative bounds, and routes cross-links cleanly", () => {
		expect(snapMindMapPosition(13, -19)).toEqual({ x: 16, y: -16 })
		expect(Object.is(snapMindMapPosition(-2, 0).x, -0)).toBe(false)

		const root: MindMapNode = {
			id: "0",
			label: "Con lắc lò xo",
			category: "root",
			crossLinks: [
				{
					id: makeMindMapCrossLinkId("0.1", "0.0"),
					fromNodeId: "0.1",
					toNodeId: "0.0",
					label: "Giải thích trực quan"
				},
				{
					id: makeMindMapCrossLinkId("0.0.0", "0.1"),
					fromNodeId: "0.0.0",
					toNodeId: "0.1",
					label: "Ẩn khi thu gọn"
				}
			],
			children: [
				{
					id: "0.0",
					label: "Trực giác",
					category: "eli5",
					position: { x: -160, y: -96 },
					children: [
						{
							id: "0.0.0",
							label: "Giảm xóc xe",
							category: "eli5",
							children: []
						},
						{
							id: "0.0.1",
							label: "Xích đu",
							category: "eli5",
							position: { x: 40, y: 200 },
							children: []
						}
					]
				},
				{
					id: "0.1",
					label: "Công thức",
					category: "formula",
					position: { x: 480, y: 120 },
					children: []
				}
			]
		}

		expect(hasAnyManualMindMapPosition(root)).toBe(true)
		expect(hasAnyManualMindMapPosition(clearAllMindMapPositions(root))).toBe(
			false
		)

		// Collapsed branch 0.0: 0.0.0 is hidden, so 0.0.0 -> 0.1 cross-link is hidden, while 0.1 -> 0.0 is visible
		const collapsedLayout = layoutMindMapTree(root, new Set(["0"]))
		expect(collapsedLayout.minX).toBeLessThan(0)
		expect(collapsedLayout.minY).toBeLessThan(0)
		const collapsedCrossLinks = collapsedLayout.edges.filter(
			(edge) => edge.kind === "cross_link"
		)
		expect(collapsedCrossLinks).toHaveLength(1)
		expect(collapsedCrossLinks[0]?.linkId).toBe("cross-link:0.1->0.0")
		expect(collapsedCrossLinks[0]?.label).toBe("Giải thích trực quan")
		expect(collapsedCrossLinks[0]?.d).toContain("C")

		// Shift subtree drag includes 0.0 and collapsed manually positioned descendant 0.0.1, but skips unpositioned collapsed 0.0.0
		expect(
			collectShiftDragSubtreeNodeIds(root, "0.0", new Set(["0"]))
		).toEqual(["0.0", "0.0.1"])
		expect(
			collectShiftDragSubtreeNodeIds(root, "0.0", new Set(["0", "0.0"]))
		).toEqual(["0.0", "0.0.0", "0.0.1"])

		// Expanded branch 0.0: unpositioned child 0.0.0 anchors to 0.0's right edge while positioned 0.0.1 keeps (40, 200)
		const expandedLayout = layoutMindMapTree(root, new Set(["0", "0.0"]))
		const placed00 = expandedLayout.nodes.find((n) => n.node.id === "0.0")!
		const placed000 = expandedLayout.nodes.find((n) => n.node.id === "0.0.0")!
		const placed001 = expandedLayout.nodes.find((n) => n.node.id === "0.0.1")!
		expect(placed000.x).toBe(
			placed00.x + placed00.width + MIND_MAP_TOGGLE_SIZE + MIND_MAP_H_GAP
		)
		expect(placed001.x).toBe(40)
		expect(placed001.y).toBe(200)
		expect(
			expandedLayout.edges.filter((edge) => edge.kind === "cross_link")
		).toHaveLength(2)
	})

	it("validates cross-links, prunes orphans, and round-trips legacy + spatial v1 JSON payloads safely", () => {
		const tree: MindMapNode = {
			id: "0",
			label: "Root",
			category: "root",
			crossLinks: [
				{
					id: "cross-link:0.0->0.1",
					fromNodeId: "0.0",
					toNodeId: "0.1",
					label: "Related"
				}
			],
			children: [
				{ id: "0.0", label: "Branch A", category: "eli5", children: [] },
				{ id: "0.1", label: "Branch B", category: "formula", children: [] }
			]
		}

		expect(validateMindMapCrossLink(tree, "0.0", "0.0")).toEqual({
			valid: false,
			reason: "self_link"
		})
		expect(validateMindMapCrossLink(tree, "0.9", "0.1")).toEqual({
			valid: false,
			reason: "missing_source"
		})
		expect(validateMindMapCrossLink(tree, "0.0", "0.9")).toEqual({
			valid: false,
			reason: "missing_target"
		})
		expect(validateMindMapCrossLink(tree, "0", "0.0")).toEqual({
			valid: false,
			reason: "direct_tree_edge"
		})
		expect(validateMindMapCrossLink(tree, "0.0", "0.1")).toEqual({
			valid: false,
			reason: "duplicate_link"
		})
		expect(validateMindMapCrossLink(tree, "0.1", "0.0")).toEqual({
			valid: true,
			linkId: "cross-link:0.1->0.0"
		})

		// Hand-edited JSON import strips self-links, duplicates, direct tree edges, and dangling targets
		const dirtyPayload = JSON.stringify({
			format: "ahademy.mindmap.v1",
			root: {
				id: "0",
				label: "Root",
				category: "root",
				position: { x: 32, y: 40 },
				crossLinks: [
					{ id: "bad-self", fromNodeId: "0.0", toNodeId: "0.0" },
					{ id: "bad-tree", fromNodeId: "0", toNodeId: "0.0" },
					{ id: "bad-dangling", fromNodeId: "0.0", toNodeId: "missing" },
					{
						id: "custom-id",
						fromNodeId: "0.0",
						toNodeId: "0.1",
						label: "  Valid link  "
					},
					{ id: "dup", fromNodeId: "0.0", toNodeId: "0.1" }
				],
				children: [
					{
						id: "0.0",
						label: "A",
						category: "eli5",
						position: { x: 160, y: 80 },
						children: []
					},
					{ id: "0.1", label: "B", category: "formula", children: [] }
				]
			}
		})

		const decodedSpatial = decodeMindMapImportPayload(dirtyPayload)
		expect(decodedSpatial.ok).toBe(true)
		if (decodedSpatial.ok) {
			expect(decodedSpatial.root.position).toEqual({ x: 32, y: 40 })
			expect(decodedSpatial.root.children[0]?.position).toEqual({
				x: 160,
				y: 80
			})
			expect(decodedSpatial.root.crossLinks).toEqual([
				{
					id: "cross-link:0.0->0.1",
					fromNodeId: "0.0",
					toNodeId: "0.1",
					label: "Valid link"
				}
			])
		}

		// Legacy JSON without position or crossLinks decodes cleanly
		const legacyPayload = JSON.stringify({
			format: "ahademy.mindmap.v1",
			root: {
				id: "0",
				label: "Legacy Root",
				category: "root",
				children: [
					{ id: "0.0", label: "Legacy Child", category: "step", children: [] }
				]
			}
		})
		const decodedLegacy = decodeMindMapImportPayload(legacyPayload)
		expect(decodedLegacy.ok).toBe(true)
		if (decodedLegacy.ok) {
			expect(decodedLegacy.root.position).toBeUndefined()
			expect(decodedLegacy.root.crossLinks).toBeUndefined()
		}

		// pruneOrphanMindMapCrossLinks removes links after node removal
		const withoutB: MindMapNode = {
			...tree,
			children: tree.children.filter((c) => c.id !== "0.1")
		}
		expect(pruneOrphanMindMapCrossLinks(withoutB).crossLinks).toBeUndefined()
	})

	it.effect(
		"executes MoveNodes, TidyLayout, AddCrossLink, UpdateCrossLinkLabel, DeleteCrossLink, and orphan pruning on MindMapViewerMachine with full undo/redo",
		() =>
			Effect.gen(function*() {
				const initialRoot: MindMapNode = {
					id: "0",
					label: "Root",
					category: "root",
					children: [
						{ id: "0.0", label: "Branch A", category: "eli5", children: [] },
						{ id: "0.1", label: "Branch B", category: "formula", children: [] }
					]
				}

				const trace = yield* MachineTest.run(MindMapViewerMachine, {
					input: initialRoot,
					events: [
						{
							_tag: "MoveNodes",
							moves: [
								{ nodeId: "0.0", x: 103, y: 59 },
								{ nodeId: "0.1", x: 301, y: 141 }
							]
						},
						{
							_tag: "AddCrossLink",
							fromNodeId: "0.0",
							toNodeId: "0.1",
							label: "Links to"
						},
						{
							_tag: "UpdateCrossLinkLabel",
							linkId: "cross-link:0.0->0.1",
							label: "Updated link"
						},
						{ _tag: "TidyLayout" },
						{ _tag: "UndoTree" },
						{ _tag: "DeleteSelectedBlock", nodeId: "0.1" },
						{ _tag: "UndoTree" },
						{ _tag: "SelectNode", nodeId: "0.0" },
						{ _tag: "SelectCrossLink", linkId: "cross-link:0.0->0.1" },
						{ _tag: "DeleteCrossLink", linkId: "cross-link:0.0->0.1" }
					]
				})

				yield* MachineTest.verify(MindMapViewerMachine, trace)

				const afterMove = trace.steps[0]?.after.value
				expect(afterMove?.rootNode.children[0]?.position).toEqual({
					x: 104,
					y: 56
				})
				expect(afterMove?.rootNode.children[1]?.position).toEqual({
					x: 304,
					y: 144
				})
				expect(afterMove?.past).toHaveLength(1)

				const afterAddLink = trace.steps[1]?.after.value
				expect(afterAddLink?.selectedCrossLinkId).toBe("cross-link:0.0->0.1")
				expect(afterAddLink?.rootNode.crossLinks).toHaveLength(1)

				const afterRenameLink = trace.steps[2]?.after.value
				expect(afterRenameLink?.rootNode.crossLinks?.[0]?.label).toBe(
					"Updated link"
				)

				const afterTidy = trace.steps[3]?.after.value
				expect(afterTidy?.rootNode.children[0]?.position).toBeUndefined()
				expect(afterTidy?.rootNode.crossLinks).toHaveLength(1)

				const afterUndoTidy = trace.steps[4]?.after.value
				expect(afterUndoTidy?.rootNode.children[0]?.position).toEqual({
					x: 104,
					y: 56
				})

				const afterDeleteNode = trace.steps[5]?.after.value
				expect(afterDeleteNode?.rootNode.crossLinks).toBeUndefined()
				expect(afterDeleteNode?.selectedCrossLinkId).toBeNull()

				const afterSelectNode = trace.steps[7]?.after.value
				expect(afterSelectNode?.selectedCrossLinkId).toBeNull()

				const afterSelectLink = trace.steps[8]?.after.value
				expect(afterSelectLink?.selectedCrossLinkId).toBe("cross-link:0.0->0.1")

				const afterDeleteLink = trace.steps[9]?.after.value
				expect(afterDeleteLink?.rootNode.crossLinks).toBeUndefined()
				expect(afterDeleteLink?.selectedCrossLinkId).toBeNull()
			})
	)

	it.effect(
		"classifies multi-hop sub-goal rules as formula cards (not trap cards), deduplicates ShortResponseQuestion quiz options, and clamps RapidQuizMachine GoToQuestion",
		() =>
			Effect.gen(function*() {
				const multiHopAndNumericPack: ConceptPack = {
					...SAMPLE_STUDIO_PACK,
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
						nodes: [
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
								targetSymbol: "m",
								promptQuestion: "Tính khối lượng m",
								correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass"),
								distractorRuleNodeIds: [
									BackwardNodeId.makeUnsafe("rule-volume-trap")
								]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-mass"),
								formulaLatex: "m = n \\times M",
								explanation: "Khối lượng bằng số mol nhân khối lượng mol.",
								requiredNodeIds: [
									BackwardNodeId.makeUnsafe("fact-mol"),
									BackwardNodeId.makeUnsafe("subgoal-molar-mass")
								]
							},
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("subgoal-molar-mass"),
								targetSymbol: "M",
								promptQuestion: "Tính khối lượng mol M",
								correctRuleNodeId: BackwardNodeId.makeUnsafe(
									"rule-molar-mass-sum"
								),
								distractorRuleNodeIds: []
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-molar-mass-sum"),
								formulaLatex: "M = 2 \\times 56 + 3 \\times 16",
								explanation: "Tổng khối lượng mol nguyên tử.",
								requiredNodeIds: [BackwardNodeId.makeUnsafe("fact-atoms")]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-volume-trap"),
								formulaLatex: "n = V / 24,79",
								explanation: "Bẫy thể tích chất khí.",
								requiredNodeIds: [],
								distractorHint: "Đề không cho chất khí."
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("fact-mol"),
								factLabel: "n",
								valueText: "0,2 mol"
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("fact-atoms"),
								factLabel: "Fe, O",
								valueText: "Fe=56, O=16"
							}
						]
					},
					problemTypes: [
						{
							...SAMPLE_STUDIO_PACK.problemTypes![0]!,
							practiceExercises: ([-1, 4, -11] as const).map((ans, idx) => ({
								exerciseId: `ex-sr-${idx}`,
								difficulty: "basic" as const,
								title: `Bài số ${idx + 1}`,
								question: {
									_tag: "ShortResponseQuestion" as const,
									questionId: QuestionId.makeUnsafe(`q-sr-dedup-${idx}`),
									promptMarkdown: `Tìm giá trị x = ${ans}`,
									expectedNumericAnswer: ans,
									tolerance: 0,
									explanationMarkdown: `Đáp án đúng là ${ans}.`
								},
								solutionMethods: []
							}))
						}
					]
				}

				const deck = deriveFlashcardDeckFromConceptPack(
					multiHopAndNumericPack,
					"vi"
				)
				const subGoalCard = deck.cards.find((c) =>
					c.id.includes("rule-molar-mass-sum")
				)
				expect(subGoalCard?.category).toBe("formula")
				const trapCards = deck.cards.filter((c) => c.category === "trap")
				expect(
					trapCards.some((c) => c.id.includes("rule-molar-mass-sum"))
				).toBe(false)
				expect(
					trapCards.some((c) => c.id.includes("rule-volume-trap"))
				).toBe(true)

				const quiz = deriveRapidQuizFromConceptPack(
					multiHopAndNumericPack,
					"vi"
				)
				for (const q of quiz.questions) {
					expect(q.options).toHaveLength(4)
					expect(new Set(q.options).size).toBe(4)
				}

				const quizTrace = yield* MachineTest.run(RapidQuizMachine, {
					input: quiz,
					events: [
						{ _tag: "GoToQuestion", index: 999 },
						{ _tag: "SelectOption", optionIndex: 0 },
						{ _tag: "GoToQuestion", index: -5 },
						{ _tag: "GoToQuestion", index: 1.9 }
					]
				})
				yield* MachineTest.verify(RapidQuizMachine, quizTrace)
				expect(quizTrace.steps[0]?.after.value.index).toBe(
					quiz.questions.length
				)
				expect(quizTrace.steps[1]?.after.value.answers).toHaveLength(
					quiz.questions.length
				)
				expect(quizTrace.steps[2]?.after.value.index).toBe(0)
				expect(quizTrace.steps[3]?.after.value.index).toBe(1)

				// Huge scientific numbers (Avogadro's constant) terminate with 4 distinct options
				const avogadroPack: ConceptPack = {
					...multiHopAndNumericPack,
					problemTypes: [
						{
							...multiHopAndNumericPack.problemTypes![0]!,
							practiceExercises: [
								{
									exerciseId: "ex-avogadro",
									difficulty: "basic",
									title: "Avogadro",
									question: {
										_tag: "ShortResponseQuestion",
										questionId: QuestionId.makeUnsafe("q-avogadro"),
										promptMarkdown: "Số phân tử trong 1 mol",
										expectedNumericAnswer: 6.022e23,
										tolerance: 0,
										explanationMarkdown: "6.022e23"
									},
									solutionMethods: []
								}
							]
						}
					]
				}
				const avogadroQuiz = deriveRapidQuizFromConceptPack(avogadroPack, "vi")
				const avogadroItem = avogadroQuiz.questions.find((q) =>
					q.id.includes("ex-avogadro")
				)
				expect(avogadroItem?.options).toHaveLength(4)
				expect(new Set(avogadroItem?.options).size).toBe(4)

				// Whiteboard import rejects zoom <= 0 and clamps huge zoom to [0.25, 4]
				const zeroZoomImport = decodeWhiteboardImportPayload(
					JSON.stringify({
						format: "ahademy.whiteboard.v1",
						scene: {
							version: 1,
							background: "dots",
							elements: [],
							view: { x: 10, y: 20, zoom: 0 }
						}
					})
				)
				expect(zeroZoomImport.ok).toBe(true)
				if (zeroZoomImport.ok) {
					expect(zeroZoomImport.scene.view).toBeNull()
				}
				const hugeZoomImport = decodeWhiteboardImportPayload(
					JSON.stringify({
						format: "ahademy.whiteboard.v1",
						scene: {
							version: 1,
							background: "dots",
							elements: [],
							view: { x: 10, y: 20, zoom: 99 }
						}
					})
				)
				expect(hugeZoomImport.ok).toBe(true)
				if (hugeZoomImport.ok) {
					expect(hugeZoomImport.scene.view?.zoom).toBe(4)
				}

				// R5-5 compiler invariants & Schema.Finite / bounds guards
				expect(
					Schema.decodeUnknownOption(WhiteboardAddOpSchema)({
						op: "add",
						kind: "rectangle",
						x: Number.NaN
					})._tag
				).toBe("None")

				const opsCompiled = compileWhiteboardOps(emptyWhiteboardScene(), [
					{ op: "add", id: "box-1", kind: "rectangle", x: 100, y: 100, w: 120, h: 60, fontSize: 500 },
					{ op: "add", id: "box-2", kind: "rectangle", x: 350, y: 100, w: 120, h: 60 },
					{ op: "connect", id: "self-conn", fromId: "box-1", toId: "box-1" },
					{ op: "place", id: "box-1", target: "box-1", relation: "right_of" },
					{ op: "add", id: "line-1", kind: "line", x: 10, y: 10, x2: 110, y2: 60 },
					{ op: "update", id: "line-1", w: 200, h: 100 },
					{ op: "connect", id: "arr-1", fromId: "box-1", toId: "box-2" },
					{ op: "update", id: "arr-1", x: 40, y: 40 }
				])
				expect(opsCompiled.results.find((r) => r.elementId === "self-conn")?.ok).toBe(false)
				expect(opsCompiled.results.find((r) => r.op === "place")?.ok).toBe(false)
				const box1 = opsCompiled.nextScene.elements.find((e) => e.id === "box-1")
				expect(box1 && "fontSize" in box1 ? box1.fontSize : undefined).toBe(96)
				const line1 = opsCompiled.nextScene.elements.find((e) => e.id === "line-1")
				if (line1?.type === "line") {
					expect(line1.points[1]).toEqual([200, 100])
				}
				const arr1 = opsCompiled.nextScene.elements.find((e) => e.id === "arr-1")
				if (arr1?.type === "arrow") {
					expect(arr1.startBinding).toBeNull()
					expect(arr1.endBinding).toBeNull()
				}

				// MindMap depth cap check
				const baseTree = deriveMindMapFromConceptPack(SAMPLE_STUDIO_PACK, "vi")
				let deepOps = compileMindMapOps(baseTree, [
					{ op: "replace_tree", title: "Root", branches: [{ label: "L2", children: [{ label: "L3", children: [{ label: "L4" }] }] }] }
				])
				deepOps = compileMindMapOps(deepOps.nextRoot, [
					{ op: "add_branch", parentId: "0.0.0.0", label: "L5" },
					{ op: "add_branch", parentId: "0.0.0.0.0", label: "L6" },
					{ op: "add_branch", parentId: "0.0.0.0.0.0", label: "TooDeep" }
				])
				expect(deepOps.results[0]?.ok).toBe(true)
				expect(deepOps.results[1]?.ok).toBe(true)
				expect(deepOps.results[2]?.ok).toBe(false)

				// Flashcard GoToPosition bounds & RapidQuiz SelectOption out-of-range guard
				const r5Deck = deriveFlashcardDeckFromConceptPack(SAMPLE_STUDIO_PACK, "vi")
				const fcTrace = yield* MachineTest.run(FlashcardDeckMachine, {
					input: r5Deck,
					events: [
						{ _tag: "GoToPosition", position: r5Deck.cards.length + 5 },
						{ _tag: "GoToPosition", position: -3 }
					]
				})
				expect(fcTrace.steps[0]?.after.value.position).toBe(
					Math.max(0, r5Deck.cards.length - 1)
				)
				expect(fcTrace.steps[1]?.after.value.position).toBe(0)

				const r5Quiz = deriveRapidQuizFromConceptPack(SAMPLE_STUDIO_PACK, "vi")
				const r5QuizTrace = yield* MachineTest.run(RapidQuizMachine, {
					input: r5Quiz,
					events: [{ _tag: "SelectOption", optionIndex: 99 }]
				})
				expect(r5QuizTrace.steps[0]?.after.value.answers[0]).toBeNull()

				// Zoom and SVG safety for tiny/non-finite inputs
				const tinyZoomScene: WhiteboardScene = {
					...emptyWhiteboardScene(),
					view: { x: 0, y: 0, zoom: 1e-308 }
				}
				const zoomedFromTiny = applyWhiteboardZoom(tinyZoomScene, {
					delta: 0,
					factor: 1.5,
					anchorX: 400,
					anchorY: 300
				})
				expect(Number.isFinite(zoomedFromTiny.view?.x)).toBe(true)
				expect(Number.isFinite(zoomedFromTiny.view?.y)).toBe(true)
				expect(zoomedFromTiny.view?.zoom).toBeGreaterThanOrEqual(
					WHITEBOARD_ZOOM_MIN
				)

				const svgSafeDims = renderWhiteboardSceneToSvgMarkup(
					emptyWhiteboardScene(),
					{ width: Number.NaN, height: -50 }
				)
				expect(svgSafeDims).not.toContain('width="NaN"')
				expect(svgSafeDims).toContain('width="960"')
				expect(svgSafeDims).toContain('height="540"')
			})
	)

	it.effect("enforces whiteboard/mindmap decoder bounds, duplicate ID rejection, tree-based ToggleBranch, line relative placement, and bound arrow rebaking", () =>
		Effect.gen(function*() {
			const baseRect = {
				id: "r1",
				type: "rectangle" as const,
				x: 10,
				y: 20,
				width: 100,
				height: 50,
				angle: 0,
				stroke: "ink" as const,
				fill: "none" as const,
				fillStyle: "solid" as const,
				strokeWidth: 2,
				strokeStyle: "solid" as const,
				roughness: 1,
				edges: "round" as const,
				opacity: 100,
				seed: 1
			}

			// Invalid strokeWidth / fontSize / width / height rejected by decoders
			for (const badPatch of [
				{ strokeWidth: 0 },
				{ strokeWidth: -2 },
				{ fontSize: 0 },
				{ fontSize: -8 },
				{ width: -10 },
				{ height: -5 }
			]) {
				const badImport = decodeWhiteboardImportPayload(
					JSON.stringify({
						format: "ahademy.whiteboard.v1",
						scene: {
							version: 1,
							background: "dots",
							view: null,
							elements: [{ ...baseRect, ...badPatch }]
						}
					})
				)
				expect(badImport.ok).toBe(false)
			}

			// Duplicate element IDs rejected on import & deduplicated in decodeWhiteboardScene
			const dupSceneObj = {
				version: 1,
				background: "dots",
				view: null,
				elements: [baseRect, { ...baseRect, x: 200 }]
			}
			const dupWbJson = JSON.stringify({
				format: "ahademy.whiteboard.v1",
				scene: dupSceneObj
			})
			expect(decodeWhiteboardImportPayload(dupWbJson)).toEqual({
				ok: false,
				reason: "invalid_scene"
			})
			const dedupedScene = decodeWhiteboardScene(JSON.stringify(dupSceneObj))
			expect(dedupedScene.elements).toHaveLength(1)
			expect(dedupedScene.elements[0]?.x).toBe(10)

			// SVG renderer clamps unsafe numeric fields on direct scene input
			const clampedSvg = renderWhiteboardSceneToSvgMarkup({
				...emptyWhiteboardScene(),
				elements: [
					{
						...baseRect,
						width: -20,
						height: -10,
						strokeWidth: -3,
						fontSize: -4,
						label: "Safe"
					}
				]
			})
			expect(clampedSvg).toContain('stroke-width="1"')
			expect(clampedSvg).toContain('font-size="14"')

			// Duplicate mindmap node IDs rejected & empty label ignored
			const studio = deriveStudyStudioFromConceptPack(SAMPLE_STUDIO_PACK, "vi")
			const emptyLabelRoot = addCustomChildToMindMap(
				studio.mindMap,
				studio.mindMap.id,
				{ id: "empty-child", label: "   " }
			)
			expect(emptyLabelRoot).toBe(studio.mindMap)

			const dupMindMap = decodeMindMapImportPayload(
				JSON.stringify({
					format: "ahademy.mindmap.v1",
					root: {
						id: "root",
						label: "Root",
						category: "root",
						children: [
							{ id: "dup", label: "A", category: "step", children: [] },
							{ id: "dup", label: "B", category: "step", children: [] }
						]
					}
				})
			)
			expect(dupMindMap).toEqual({ ok: false, reason: "invalid_mindmap" })

			// ToggleBranch collapses only actual tree descendants, not prefix-matching IDs
			const prefixCollisionTree = {
				id: "0",
				label: "Root",
				category: "root" as const,
				children: [
					{
						id: "branch",
						label: "Branch",
						category: "formula" as const,
						children: [
							{ id: "child-a", label: "Child A", category: "step" as const, children: [] }
						]
					},
					{
						id: "branch.unrelated",
						label: "Unrelated",
						category: "formula" as const,
						children: [
							{ id: "child-b", label: "Child B", category: "step" as const, children: [] }
						]
					}
				]
			}
			const toggleTrace = yield* MachineTest.run(MindMapViewerMachine, {
				input: prefixCollisionTree,
				events: [
					{
						_tag: "ExpandAll",
						allBranchIds: ["0", "branch", "child-a", "branch.unrelated", "child-b"]
					},
					{ _tag: "ToggleBranch", nodeId: "branch" }
				]
			})
			const expandedAfterToggle = toggleTrace.steps[1]?.after.value.expandedIds ?? []
			expect(expandedAfterToggle).not.toContain("branch")
			expect(expandedAfterToggle).not.toContain("child-a")
			expect(expandedAfterToggle).toContain("branch.unrelated")
			expect(expandedAfterToggle).toContain("child-b")

			// compileWhiteboardOps line placement & bound arrow rebake on update x/y
			const lineAndArrowCompiled = compileWhiteboardOps(emptyWhiteboardScene(), [
				{ op: "add", id: "b1", kind: "rectangle", x: 100, y: 100, w: 120, h: 60 },
				{ op: "add", id: "b2", kind: "rectangle", x: 350, y: 100, w: 120, h: 60 },
				{ op: "add", id: "line-rel", kind: "line", target: "b1", relation: "below", gap: 20, w: 80, h: 0 },
				{ op: "add", id: "line-missing", kind: "line", target: "nope", relation: "below" },
				{ op: "connect", id: "arr-bound", fromId: "b1", toId: "b2" },
				{ op: "update", id: "b2", x: 500, y: 260 },
				{ op: "update", id: "arr-bound", x: 50, y: 50 }
			])
			expect(
				lineAndArrowCompiled.results.find((r) => r.elementId === "line-missing")?.ok
			).toBe(false)
			const lineRel = lineAndArrowCompiled.nextScene.elements.find(
				(e) => e.id === "line-rel"
			)
			expect(lineRel?.y).toBe(180)
			const arrRebaked = lineAndArrowCompiled.nextScene.elements.find(
				(e) => e.id === "arr-bound"
			)
			if (arrRebaked?.type === "arrow") {
				expect(arrRebaked.startBinding).toBeNull()
				expect(arrRebaked.endBinding).toBeNull()
				// Rebaked vector reflects b2's moved position (500, 260), not stale (350, 100)
				expect(arrRebaked.points[1]?.[0]).toBeGreaterThan(200)
				expect(arrRebaked.points[1]?.[1]).toBeGreaterThan(100)
			} else {
				expect.unreachable("arr-bound should exist as an arrow")
			}
		})
	)
})
