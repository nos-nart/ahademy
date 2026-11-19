import { describe, expect, it } from "@effect/vitest"
import { MachineTest } from "@typeonce/effect-machine/testing"
import { Effect, Schema } from "effect"
import {
	addCustomChildToMindMap,
	applyWhiteboardZoom,
	BackwardNodeId,
	ConceptId,
	type ConceptPack,
	createWhiteboardHistoryState,
	cycleWhiteboardBackground,
	decodeMindMapImportPayload,
	decodeQuizImportPayload,
	decodeWhiteboardImportPayload,
	decodeWhiteboardScene,
	deriveAnatomySceneFromConceptPack,
	deriveFlashcardDeckFromConceptPack,
	deriveMindMapFromConceptPack,
	deriveRapidQuizFromConceptPack,
	deriveStudyStudioFromConceptPack,
	emptyWhiteboardScene,
	encodeMindMapExportPayload,
	encodeQuizExportPayload,
	encodeWhiteboardExportPayload,
	encodeWhiteboardScene,
	layoutMindMapTree,
	mergeFlashcardDeckWithCustomCards,
	panWhiteboardView,
	pushWhiteboardHistory,
	QuestionId,
	redoWhiteboardHistory,
	renderWhiteboardSceneToSvgMarkup,
	resetWhiteboardView,
	resolveWhiteboardTextOverlayPosition,
	setWhiteboardBackground,
	StemWhiteboardMachine,
	StudioCustomFlashcard,
	StudyStudioChromeMachine,
	StudyStudioStorageModeSchema,
	StudyStudioSurfaceSchema,
	undoWhiteboardHistory,
	UserId,
	validateAnatomyScene,
	WHITEBOARD_ZOOM_MAX,
	WHITEBOARD_ZOOM_MIN,
	WHITEBOARD_ZOOM_STEP,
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

describe("Study Studio deterministic derivations and Whiteboard / Anatomy schemas", () => {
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

	it("derives and validates an isometric 2.5D Anatomy scene with assemblies, parts, and animated steps", () => {
		const scene = deriveAnatomySceneFromConceptPack(SAMPLE_STUDIO_PACK, "vi")
		const validated = validateAnatomyScene(scene)

		expect(validated.title).toContain("Dao động điều hòa")
		expect(validated.assemblies.length).toBeGreaterThanOrEqual(2)
		expect(validated.parts.length).toBeGreaterThanOrEqual(4)
		expect(validated.steps.length).toBeGreaterThanOrEqual(2)
		expect(
			validated.parts.some((part) => part.geometry.kind === "spring")
		).toBe(true)
	})

	it("bundles all Study Studio artifacts via deriveStudyStudioFromConceptPack", () => {
		const studio = deriveStudyStudioFromConceptPack(SAMPLE_STUDIO_PACK, "en")

		expect(studio.flashcards.cards.length).toBeGreaterThanOrEqual(4)
		expect(studio.quiz.questions.length).toBeGreaterThanOrEqual(3)
		expect(studio.mindMap.children.length).toBeGreaterThanOrEqual(3)
		expect(studio.anatomy.parts.length).toBeGreaterThanOrEqual(4)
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

	it("generates distinct subject-authentic 2.5D Anatomy stages and clean RHS formula distractors", () => {
		const subjects = [
			"chemistry",
			"math",
			"biology",
			"informatics",
			"natural_science"
		] as const
		const firstPartIds = new Set<string>()
		for (const subject of subjects) {
			const scene = deriveAnatomySceneFromConceptPack(
				{
					...SAMPLE_STUDIO_PACK,
					subject
				},
				"vi"
			)
			expect(scene.assemblies.length).toBeGreaterThanOrEqual(2)
			expect(scene.parts.length).toBeGreaterThanOrEqual(5)
			expect(scene.steps.length).toBeGreaterThanOrEqual(2)
			firstPartIds.add(scene.parts[0]!.id)
		}
		expect(firstPartIds.size).toBe(subjects.length)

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

		for (const mode of ["db", "hybrid", "offline", "interactive"] as const) {
			expect(Schema.decodeUnknownSync(StudyStudioStorageModeSchema)(mode)).toBe(
				mode
			)
		}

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
						input: { initialTool: "anatomy", initialPanelFolded: true },
						events: [{ _tag: "TogglePanelFold" }]
					}
				)
				yield* MachineTest.verify(StudyStudioChromeMachine, foldedInitialTrace)
				expect(foldedInitialTrace.initial.startingState.value).toMatchObject({
					activeTool: "anatomy",
					panelFolded: true
				})
				expect(foldedInitialTrace.steps[0]?.after.value).toMatchObject({
					activeTool: "anatomy",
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
})
