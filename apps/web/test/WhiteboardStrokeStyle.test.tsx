// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	compileWhiteboardOps,
	ConceptId,
	deriveStudyStudioFromConceptPack,
	emptyWhiteboardScene,
	encodeQuizExportPayload,
	type MindMapNode,
	type RapidQuizDeck,
	UserId,
	type WhiteboardScene
} from "@ahademy/domain"
import { MindMapTreeViewer, RapidQuizViewer } from "@ahademy/ui"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { StemWhiteboard, StudyStudioStage } from "../src/domains/curriculum/study-studio"
import { AhademyI18nProvider } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"

function makePointerEvent(
	type: "pointerdown" | "pointermove" | "pointerup",
	init: {
		readonly clientX: number
		readonly clientY: number
		readonly pointerId?: number
		readonly button?: number
		readonly buttons?: number
	}
): Event {
	const event = new MouseEvent(type, {
		bubbles: true,
		cancelable: true,
		clientX: init.clientX,
		clientY: init.clientY,
		button: init.button ?? 0,
		buttons: init.buttons ?? (type === "pointerup" ? 0 : 1)
	})
	Object.defineProperty(event, "pointerId", {
		configurable: true,
		value: init.pointerId ?? 1
	})
	Object.defineProperty(event, "pointerType", {
		configurable: true,
		value: "mouse"
	})
	Object.defineProperty(event, "pressure", {
		configurable: true,
		value: 0.5
	})
	return event
}

function drawPoints(svg: SVGSVGElement, points: ReadonlyArray<readonly [number, number]>): void {
	const first = points[0]
	const last = points[points.length - 1]
	if (first === undefined || last === undefined) {
		return
	}
	fireEvent(svg, makePointerEvent("pointerdown", { clientX: first[0], clientY: first[1] }))
	for (let i = 1; i < points.length; i++) {
		const pt = points[i]
		if (pt !== undefined) {
			fireEvent(svg, makePointerEvent("pointermove", { clientX: pt[0], clientY: pt[1] }))
		}
	}
	fireEvent(
		svg,
		makePointerEvent("pointerup", {
			clientX: last[0],
			clientY: last[1],
			buttons: 0
		})
	)
}

function getCanvasSvg(container: HTMLElement): SVGSVGElement {
	const svg = container.querySelector<SVGSVGElement>('svg[data-slot="whiteboard-svg-canvas"]')
	if (svg === null) {
		throw new Error("Expected whiteboard SVG canvas to be mounted")
	}
	return svg
}

function getRequiredElement<T extends Element>(container: HTMLElement, selector: string): T {
	const el = container.querySelector<T>(selector)
	if (el === null) {
		throw new Error(`Expected element matching ${selector}`)
	}
	return el
}

describe("StemWhiteboard stroke styles (solid, dashed, dotted)", () => {
	it("draws a dashed line when Nét đứt is selected and a solid line without stroke-dasharray", () => {
		const { container } = render(
			<StemWhiteboard
				resetKey="stroke-line-test"
				initialScene={emptyWhiteboardScene()}
				surface="canvas"
			/>
		)

		const svg = getCanvasSvg(container)
		const solidRadio = screen.getByRole("radio", { name: "Nét liền" })
		const dashedRadio = screen.getByRole("radio", { name: "Nét đứt" })
		expect(solidRadio.getAttribute("aria-checked")).toBe("true")
		expect(dashedRadio.getAttribute("aria-checked")).toBe("false")

		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-tool-line"]'))

		drawPoints(svg, [
			[20, 30],
			[160, 30]
		])

		const afterSolid = container.querySelectorAll("[data-whiteboard-element]")
		expect(afterSolid).toHaveLength(1)
		const solidPaths = afterSolid[0]?.querySelectorAll("path") ?? []
		expect(solidPaths.length).toBeGreaterThan(0)
		for (const path of solidPaths) {
			expect(path.getAttribute("stroke-dasharray")).toBeNull()
		}

		fireEvent.click(dashedRadio)
		expect(dashedRadio.getAttribute("aria-checked")).toBe("true")
		expect(solidRadio.getAttribute("aria-checked")).toBe("false")

		drawPoints(svg, [
			[20, 90],
			[160, 90]
		])

		const afterDashed = container.querySelectorAll("[data-whiteboard-element]")
		expect(afterDashed).toHaveLength(2)
		const dashedPaths = afterDashed[1]?.querySelectorAll("path") ?? []
		expect(dashedPaths.length).toBeGreaterThan(0)
		expect(
			Array.from(dashedPaths).some((path) => {
				const attr = path.getAttribute("stroke-dasharray")
				return attr !== null && attr.trim().length > 0
			})
		).toBe(true)
	})

	it("renders a dashed multi-point freedraw curve as a stroked centerline path with fill=none and stroke-dasharray", () => {
		const { container } = render(
			<StemWhiteboard
				resetKey="stroke-freedraw-test"
				initialScene={emptyWhiteboardScene()}
				surface="embedded"
			/>
		)

		const svg = getCanvasSvg(container)
		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-tool-freedraw"]'))
		fireEvent.click(screen.getByRole("radio", { name: "Nét đứt" }))

		drawPoints(svg, [
			[20, 60],
			[60, 30],
			[110, 60],
			[160, 90]
		])

		const elements = container.querySelectorAll("[data-whiteboard-element]")
		expect(elements).toHaveLength(1)
		const dashedPath = elements[0]?.querySelector("path")
		expect(dashedPath).not.toBeNull()
		expect(dashedPath?.getAttribute("fill")).toBe("none")
		expect(dashedPath?.getAttribute("stroke")).not.toBe("none")
		const dashAttr = dashedPath?.getAttribute("stroke-dasharray")
		expect(dashAttr).toBeTruthy()
		const pathD = dashedPath?.getAttribute("d") ?? ""
		expect(pathD.startsWith("M ")).toBe(true)
		expect(pathD).toContain("Q ")
		expect(pathD).toContain("L ")
		expect(pathD.endsWith("Z")).toBe(false)

		fireEvent.click(screen.getByRole("radio", { name: "Nét liền" }))
		drawPoints(svg, [
			[20, 140],
			[60, 120],
			[110, 140]
		])

		const afterSolid = container.querySelectorAll("[data-whiteboard-element]")
		expect(afterSolid).toHaveLength(2)
		const solidPath = afterSolid[1]?.querySelector("path")
		expect(solidPath?.getAttribute("fill")).not.toBe("none")
		expect(solidPath?.getAttribute("stroke")).toBe("none")
		expect(solidPath?.getAttribute("stroke-dasharray")).toBeNull()
	})

	it("toggles between Nét liền and Nét đứt with D, and ignores D while composing text", () => {
		const { container } = render(
			<StemWhiteboard
				resetKey="stroke-shortcut-test"
				initialScene={emptyWhiteboardScene()}
				surface="canvas"
			/>
		)

		const root = getRequiredElement<HTMLDivElement>(container, '[data-slot="stem-whiteboard"]')
		const svg = getCanvasSvg(container)
		const solidRadio = screen.getByRole("radio", { name: "Nét liền" })
		const dashedRadio = screen.getByRole("radio", { name: "Nét đứt" })

		expect(solidRadio.getAttribute("aria-checked")).toBe("true")
		fireEvent.keyDown(root, { key: "d" })
		expect(dashedRadio.getAttribute("aria-checked")).toBe("true")
		expect(solidRadio.getAttribute("aria-checked")).toBe("false")

		fireEvent.keyDown(root, { key: "D" })
		expect(solidRadio.getAttribute("aria-checked")).toBe("true")
		expect(dashedRadio.getAttribute("aria-checked")).toBe("false")

		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-tool-text"]'))
		fireEvent(svg, makePointerEvent("pointerdown", { clientX: 80, clientY: 80 }))
		fireEvent(svg, makePointerEvent("pointerup", { clientX: 80, clientY: 80, buttons: 0 }))

		const textInput = getRequiredElement<HTMLInputElement>(
			container,
			'[data-slot="whiteboard-text-input"]'
		)
		fireEvent.keyDown(textInput, { key: "d" })
		expect(solidRadio.getAttribute("aria-checked")).toBe("true")
		expect(dashedRadio.getAttribute("aria-checked")).toBe("false")

		fireEvent.keyDown(root, { key: "d" })
		expect(solidRadio.getAttribute("aria-checked")).toBe("true")
		expect(dashedRadio.getAttribute("aria-checked")).toBe("false")
	})

	it("shows a selection box on a selected solid line, flips it to dashed via toolbar and D with onSceneChange, restores solid on Undo, and clears selection on empty canvas click", () => {
		const initialScene: WhiteboardScene = {
			...emptyWhiteboardScene(),
			elements: [
				{
					id: "line-edge-1",
					type: "line",
					x: 40,
					y: 100,
					width: 160,
					height: 2,
					angle: 0,
					stroke: "ink",
					fill: "none",
					fillStyle: "hachure",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: 1,
					points: [
						[0, 0],
						[160, 0]
					],
					startArrowhead: null,
					endArrowhead: null
				}
			]
		}
		const onSceneChange = vi.fn<(scene: WhiteboardScene) => void>()

		const { container } = render(
			<StemWhiteboard
				resetKey="stroke-select-test"
				initialScene={initialScene}
				onSceneChange={onSceneChange}
				surface="canvas"
			/>
		)

		const root = getRequiredElement<HTMLDivElement>(container, '[data-slot="stem-whiteboard"]')
		const svg = getCanvasSvg(container)
		const solidRadio = screen.getByRole("radio", { name: "Nét liền" })
		const dashedRadio = screen.getByRole("radio", { name: "Nét đứt" })

		expect(container.querySelector('[data-slot="whiteboard-selection-box"]')).toBeNull()

		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-tool-select"]'))
		fireEvent(svg, makePointerEvent("pointerdown", { clientX: 120, clientY: 100 }))
		fireEvent(svg, makePointerEvent("pointerup", { clientX: 120, clientY: 100, buttons: 0 }))

		const selectionBox = container.querySelector(
			'[data-slot="whiteboard-selection-box"][data-selected-element="line-edge-1"]'
		)
		expect(selectionBox).not.toBeNull()

		fireEvent.click(dashedRadio)
		expect(onSceneChange).toHaveBeenCalledTimes(1)
		const afterClickScene = onSceneChange.mock.calls[0]?.[0]
		expect(afterClickScene?.elements[0]?.strokeStyle).toBe("dashed")
		const dashedLinePaths = container.querySelectorAll(
			'[data-whiteboard-element="line-edge-1"] path'
		)
		expect(
			Array.from(dashedLinePaths).some((path) => path.getAttribute("stroke-dasharray") !== null)
		).toBe(true)

		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-undo"]'))
		expect(solidRadio.getAttribute("aria-checked")).toBe("true")
		const restoredLinePaths = container.querySelectorAll(
			'[data-whiteboard-element="line-edge-1"] path'
		)
		expect(restoredLinePaths.length).toBeGreaterThan(0)
		for (const path of restoredLinePaths) {
			expect(path.getAttribute("stroke-dasharray")).toBeNull()
		}

		fireEvent.keyDown(root, { key: "d" })
		expect(dashedRadio.getAttribute("aria-checked")).toBe("true")
		const latestScene = onSceneChange.mock.calls.at(-1)?.[0]
		expect(latestScene?.elements[0]?.strokeStyle).toBe("dashed")

		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-undo"]'))
		expect(solidRadio.getAttribute("aria-checked")).toBe("true")

		fireEvent(svg, makePointerEvent("pointerdown", { clientX: 400, clientY: 400 }))
		fireEvent(svg, makePointerEvent("pointerup", { clientX: 400, clientY: 400, buttons: 0 }))
		expect(container.querySelector('[data-slot="whiteboard-selection-box"]')).toBeNull()

		const radioGroup = screen.getByRole("radiogroup", { name: "Kiểu nét vẽ" })
		expect(radioGroup.closest('[role="toolbar"]')).toBeNull()
		solidRadio.focus()
		fireEvent.keyDown(solidRadio, { key: "ArrowRight" })
		expect(dashedRadio.getAttribute("aria-checked")).toBe("true")
		expect(document.activeElement).toBe(dashedRadio)

		fireEvent(svg, makePointerEvent("pointerdown", { clientX: 120, clientY: 100 }))
		fireEvent(svg, makePointerEvent("pointerup", { clientX: 120, clientY: 100, buttons: 0 }))
		expect(
			container.querySelector(
				'[data-slot="whiteboard-selection-box"][data-selected-element="line-edge-1"]'
			)
		).not.toBeNull()

		const callsBeforeToolSwitch = onSceneChange.mock.calls.length
		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-tool-line"]'))
		expect(container.querySelector('[data-slot="whiteboard-selection-box"]')).toBeNull()
		fireEvent.keyDown(root, { key: "d" })
		expect(onSceneChange).toHaveBeenCalledTimes(callsBeforeToolSwitch)
		for (const path of container.querySelectorAll('[data-whiteboard-element="line-edge-1"] path')) {
			expect(path.getAttribute("stroke-dasharray")).toBeNull()
		}
	})

	it("ignores secondary multi-touch pointers during drag, commits non-empty text drafts on tool switch, and emits post-send Undo/Redo scenes", () => {
		const onSceneChange = vi.fn<(scene: WhiteboardScene) => void>()
		const { container } = render(
			<StemWhiteboard
				resetKey="r5-5-interactions"
				initialScene={emptyWhiteboardScene()}
				surface="canvas"
				onSceneChange={onSceneChange}
			/>
		)

		const svg = getCanvasSvg(container)
		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-tool-line"]'))

		// Pointer 1 starts drag, pointer 2 is ignored multi-touch
		fireEvent(
			svg,
			makePointerEvent("pointerdown", {
				pointerId: 1,
				clientX: 20,
				clientY: 20
			})
		)
		fireEvent(
			svg,
			makePointerEvent("pointerdown", {
				pointerId: 2,
				clientX: 300,
				clientY: 300
			})
		)
		fireEvent(
			svg,
			makePointerEvent("pointermove", {
				pointerId: 2,
				clientX: 400,
				clientY: 400
			})
		)
		fireEvent(
			svg,
			makePointerEvent("pointermove", {
				pointerId: 1,
				clientX: 120,
				clientY: 40
			})
		)
		fireEvent(
			svg,
			makePointerEvent("pointerup", {
				pointerId: 1,
				clientX: 120,
				clientY: 40,
				buttons: 0
			})
		)
		expect(container.querySelectorAll("[data-whiteboard-element]")).toHaveLength(1)

		// Non-empty text draft commits when switching tools
		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-tool-text"]'))
		fireEvent(svg, makePointerEvent("pointerdown", { pointerId: 1, clientX: 50, clientY: 60 }))
		const textInput = getRequiredElement<HTMLInputElement>(
			container,
			'[data-slot="whiteboard-text-input"]'
		)
		fireEvent.change(textInput, { target: { value: "E = mc^2" } })
		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-tool-select"]'))
		expect(container.querySelectorAll("[data-whiteboard-element]")).toHaveLength(2)

		// Undo & Redo emit exact post-send scene
		onSceneChange.mockClear()
		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-undo"]'))
		expect(onSceneChange).toHaveBeenCalledTimes(1)
		expect(onSceneChange.mock.calls[0]?.[0].elements).toHaveLength(1)

		fireEvent.click(getRequiredElement(container, '[data-slot="whiteboard-redo"]'))
		expect(onSceneChange).toHaveBeenCalledTimes(2)
		expect(onSceneChange.mock.calls[1]?.[0].elements).toHaveLength(2)
	})
})

describe("Study Studio viewer and whiteboard hardening regressions", () => {
	afterEach(() => {
		cleanup()
	})

	it("sanitizes non-finite whiteboard camera view and strokeWidth in rendered SVG", () => {
		const base = compileWhiteboardOps(emptyWhiteboardScene(), [
			{
				op: "add",
				id: "rect-1",
				kind: "rectangle",
				x: 20,
				y: 30,
				w: 100,
				h: 60
			}
		]).nextScene
		const first = base.elements[0]
		if (first === undefined) {
			throw new Error("Missing seeded whiteboard element")
		}
		const poisonedScene: WhiteboardScene = {
			...base,
			view: {
				x: Number.NaN,
				y: Number.POSITIVE_INFINITY,
				zoom: 0
			},
			elements: [{ ...first, strokeWidth: Number.NaN }]
		}

		const { container } = render(
			<StemWhiteboard resetKey="wb-poison" initialScene={poisonedScene} />
		)

		const worldGroup = getRequiredElement(container, '[data-slot="whiteboard-viewport-layer"]')
		expect(worldGroup.getAttribute("transform")).toBe("translate(0 0) scale(1)")
		const strokedPaths = container.querySelectorAll("[stroke-width]")
		expect(strokedPaths.length).toBeGreaterThan(0)
		for (const node of strokedPaths) {
			const val = Number(node.getAttribute("stroke-width"))
			expect(Number.isFinite(val)).toBe(true)
			expect(val).toBeGreaterThanOrEqual(0.5)
		}
	})

	it("fires RapidQuizViewer onCompleteQuiz once on Finish double-click and resets on retry", async () => {
		const quiz: RapidQuizDeck = {
			conceptId: ConceptId.makeUnsafe("concept-test-1"),
			title: "Quick Check",
			questions: [
				{
					id: "q-1",
					promptMarkdown: "What is $1 + 1$?",
					options: ["2", "3", "4", "5"],
					correctIndex: 0,
					explanationMarkdown: "One plus one equals two.",
					hintMarkdown: "Count on fingers."
				}
			]
		}
		const onCompleteQuiz = vi.fn()
		const { container } = render(
			<RapidQuizViewer
				resetKey="quiz-double-finish"
				quiz={quiz}
				locale="en"
				onCompleteQuiz={onCompleteQuiz}
			/>
		)

		const opt0 = getRequiredElement(container, '[data-slot="rapid-quiz-option-0"]')
		fireEvent.click(opt0)
		const finishBtn = getRequiredElement(container, '[data-slot="rapid-quiz-next"]')
		await waitFor(() => {
			expect(finishBtn.hasAttribute("disabled")).toBe(false)
		})
		fireEvent.click(finishBtn)
		fireEvent.click(finishBtn)
		expect(onCompleteQuiz).toHaveBeenCalledTimes(1)
		expect(onCompleteQuiz).toHaveBeenLastCalledWith({ score: 1, total: 1 })

		const retryBtn = await waitFor(() =>
			getRequiredElement(container, '[data-slot="rapid-quiz-retry"]')
		)
		fireEvent.click(retryBtn)
		const opt0Again = await waitFor(() =>
			getRequiredElement(container, '[data-slot="rapid-quiz-option-0"]')
		)
		fireEvent.click(opt0Again)
		const finishBtnAgain = getRequiredElement(container, '[data-slot="rapid-quiz-next"]')
		await waitFor(() => {
			expect(finishBtnAgain.hasAttribute("disabled")).toBe(false)
		})
		fireEvent.click(finishBtnAgain)
		expect(onCompleteQuiz).toHaveBeenCalledTimes(2)
	})

	it("cancels pending MindMapTreeViewer autosave patches when JSON import succeeds", async () => {
		const root: MindMapNode = {
			id: "root",
			label: "Root Topic",
			category: "root",
			children: [
				{
					id: "child-1",
					label: "Child One",
					category: "formula",
					children: []
				}
			]
		}
		const onRootChange = vi.fn()
		const onImportJsonText = vi.fn()

		const { container, unmount } = render(
			<MindMapTreeViewer
				resetKey="mm-import-flush"
				root={root}
				locale="en"
				onRootChange={onRootChange}
				onImportJsonText={onImportJsonText}
			/>
		)

		fireEvent.click(getRequiredElement(container, '[data-slot="mind-map-edit-node-btn"]'))
		const labelInput = getRequiredElement(container, '[data-slot="mind-map-edit-label-input"]')
		fireEvent.change(labelInput, { target: { value: "Stale Pending Edit" } })

		const importedPayload = JSON.stringify({
			id: "root",
			label: "Imported Root",
			category: "root",
			children: []
		})
		const file = new File([importedPayload], "mindmap.json", {
			type: "application/json"
		})
		Object.defineProperty(file, "text", {
			configurable: true,
			value: () => Promise.resolve(importedPayload)
		})
		const fileInput = getRequiredElement(container, '[data-slot="mindmap-import-file-input"]')
		fireEvent.change(fileInput, { target: { files: [file] } })

		for (let i = 0; i < 30 && onImportJsonText.mock.calls.length === 0; i++) {
			await Promise.resolve()
		}
		expect(onImportJsonText).toHaveBeenCalledWith(importedPayload)

		unmount()
		expect(onRootChange).not.toHaveBeenCalled()
	})

	it("preserves in-flight quiz file import across re-renders but aborts on resetKey change or unmount", async () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const studyStudio = deriveStudyStudioFromConceptPack(pack, "vi")
		const onSetImportedQuizJson = vi.fn()
		const makeProps = (resetKey: string, customCardFront: string) => ({
			resetKey,
			pack,
			surface: "embedded" as const,
			userId: UserId.makeUnsafe("user-test-1"),
			activeStudioTab: "quiz" as const,
			studyStudio,
			customCardFront,
			customCardBack: "",
			customCardCategory: "formula" as const,
			customBranchLabel: "",
			importedQuizDeck: null,
			onUpdateCustomCardFront: vi.fn(),
			onUpdateCustomCardBack: vi.fn(),
			onUpdateCustomCardCategory: vi.fn(),
			onClearCustomCardDraft: vi.fn(),
			onUpdateCustomBranchLabel: vi.fn(),
			onSetImportedQuizJson
		})

		const validQuizPayload = encodeQuizExportPayload(studyStudio.quiz)

		let resolveFirst!: (value: string) => void
		const firstFile = new File(["{}"], "quiz1.json", {
			type: "application/json"
		})
		Object.defineProperty(firstFile, "text", {
			configurable: true,
			value: () =>
				new Promise<string>((resolve) => {
					resolveFirst = resolve
				})
		})

		const { container, rerender, unmount } = render(
			<AhademyAtomRegistryProvider>
				<AhademyI18nProvider initialLocale="vi">
					<StudyStudioStage {...makeProps("stage-1", "")} />
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		const input1 = getRequiredElement(container, '[data-slot="quiz-import-file-input"]')
		fireEvent.change(input1, { target: { files: [firstFile] } })

		// Re-render on the same resetKey/concept must not abort in-flight import.
		rerender(
			<AhademyAtomRegistryProvider>
				<AhademyI18nProvider initialLocale="vi">
					<StudyStudioStage {...makeProps("stage-1", "draft-edit")} />
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)
		resolveFirst(validQuizPayload)
		await waitFor(() => {
			expect(onSetImportedQuizJson).toHaveBeenCalledTimes(1)
		})

		// Switching resetKey must abort any in-flight import started before the switch.
		let resolveSecond!: (value: string) => void
		const secondFile = new File(["{}"], "quiz2.json", {
			type: "application/json"
		})
		Object.defineProperty(secondFile, "text", {
			configurable: true,
			value: () =>
				new Promise<string>((resolve) => {
					resolveSecond = resolve
				})
		})
		const input2 = getRequiredElement(container, '[data-slot="quiz-import-file-input"]')
		fireEvent.change(input2, { target: { files: [secondFile] } })

		rerender(
			<AhademyAtomRegistryProvider>
				<AhademyI18nProvider initialLocale="vi">
					<StudyStudioStage {...makeProps("stage-2", "")} />
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)
		resolveSecond(validQuizPayload)
		await Promise.resolve()
		await Promise.resolve()
		expect(onSetImportedQuizJson).toHaveBeenCalledTimes(1)

		// Unmounting must also abort an in-flight import.
		let resolveThird!: (value: string) => void
		const thirdFile = new File(["{}"], "quiz3.json", {
			type: "application/json"
		})
		Object.defineProperty(thirdFile, "text", {
			configurable: true,
			value: () =>
				new Promise<string>((resolve) => {
					resolveThird = resolve
				})
		})
		const input3 = getRequiredElement(container, '[data-slot="quiz-import-file-input"]')
		fireEvent.change(input3, { target: { files: [thirdFile] } })
		unmount()
		resolveThird(validQuizPayload)
		await Promise.resolve()
		await Promise.resolve()
		expect(onSetImportedQuizJson).toHaveBeenCalledTimes(1)
	})

	it("inserts 2D geometry from WhiteboardToolbar Geometry button, renders on canvas, and supports editing via toolbar", async () => {
		let latestScene: WhiteboardScene | undefined
		const { container, unmount } = render(
			<AhademyAtomRegistryProvider>
				<AhademyI18nProvider initialLocale="en">
					<StemWhiteboard
						resetKey="wb-geometry-test"
						initialScene={emptyWhiteboardScene()}
						locale="en"
						surface="canvas"
						onSceneChange={(scene) => {
							latestScene = scene
						}}
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		try {
			const geomBtn = container.querySelector<HTMLButtonElement>(
				'[data-slot="whiteboard-tool-geometry"]'
			)
			expect(geomBtn).not.toBeNull()
			if (geomBtn !== null) {
				fireEvent.click(geomBtn)
			}

			const applyBtn = await waitFor(() => {
				const btn = document.querySelector<HTMLButtonElement>('[data-slot="geometry-apply-button"]')
				expect(btn).not.toBeNull()
				return btn!
			})
			fireEvent.click(applyBtn)

			await waitFor(() => {
				const renderedGeom = container.querySelector('[data-whiteboard-geometry="math-geometry"]')
				expect(renderedGeom).not.toBeNull()
			})

			expect(latestScene?.elements).toHaveLength(1)
			expect(latestScene?.elements[0]?.type).toBe("geometry")

			const activeGeomBtn = container.querySelector<HTMLButtonElement>(
				'[data-slot="whiteboard-tool-geometry"]'
			)
			expect(activeGeomBtn?.getAttribute("aria-pressed")).toBe("true")
			if (activeGeomBtn !== null) {
				fireEvent.click(activeGeomBtn)
			}

			const mode3dBtn = await waitFor(() => {
				const buttons = Array.from(document.querySelectorAll<HTMLElement>('[role="radio"], button'))
				const found = buttons.find((el) => el.textContent?.includes("3D Solid") === true)
				expect(found).toBeDefined()
				return found!
			})
			fireEvent.click(mode3dBtn)

			const updateBtn = await waitFor(() => {
				const btn = document.querySelector<HTMLButtonElement>('[data-slot="geometry-apply-button"]')
				expect(btn).not.toBeNull()
				return btn!
			})
			fireEvent.click(updateBtn)

			await waitFor(() => {
				expect(container.querySelector('[data-whiteboard-geometry="math-3d"]')).not.toBeNull()
			})
		} finally {
			unmount()
		}
	})
})
