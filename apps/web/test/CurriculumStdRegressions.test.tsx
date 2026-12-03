// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { HIGH_SCHOOL_SEED_PACKS_EN } from "@ahademy/content-cli/en"
import {
	BackwardNodeId,
	type BackwardTree,
	ConceptId,
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	emptyWhiteboardScene,
	UserId,
	type WhiteboardScene
} from "@ahademy/domain"
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from "@testing-library/react"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import {
	BackwardStepperDrill,
	type BackwardRuleSelectionOutcome
} from "../src/BackwardStepperDrill"
import { ConceptReader } from "../src/ConceptReader"
import {
	deleteConceptPackFromAtoms,
	mergeConceptCatalogWithSeeds,
	upsertConceptPackInAtoms
} from "../src/domains/curriculum/atoms"
import { RealWorldApplicationsView } from "../src/domains/curriculum/RealWorldApplicationsView"
import { StemWhiteboard } from "../src/domains/curriculum/study-studio"
import {
	studentProgressAtom,
	studioQuizAttemptsAtom
} from "../src/domains/progress/atoms"
import { InteractiveLabDrill } from "../src/InteractiveLabDrill"
import { AhademyI18nProvider } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"

function createMemoryStorage(): Storage {
	const store = new Map<string, string>()
	return {
		get length() {
			return store.size
		},
		clear() {
			store.clear()
		},
		getItem(key: string) {
			return store.get(key) ?? null
		},
		key(index: number) {
			return [...store.keys()][index] ?? null
		},
		removeItem(key: string) {
			store.delete(key)
		},
		setItem(key: string, value: string) {
			store.set(key, value)
		}
	}
}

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

describe("Curriculum & Study Studio Wave 2 regressions", () => {
	beforeEach(() => {
		vi.stubGlobal("localStorage", createMemoryStorage())
	})

	afterEach(() => {
		cleanup()
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it("BackwardStepperDrill filters candidate rules per active hop and passes rule.nodeId (not activeGoal.nodeId) to onSelectRuleOutcome", () => {
		const multiHopWithDistractors: BackwardTree = {
			goalNodeId: BackwardNodeId.makeUnsafe("g-top"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("g-top"),
					targetSymbol: "E",
					promptQuestion: "Find E",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("r-top-ok"),
					distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("r-top-bad")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("r-top-ok"),
					formulaLatex: "E = mc^2",
					explanation: "Top correct formula",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("g-sub")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("r-top-bad"),
					formulaLatex: "E = mv",
					explanation: "Top distractor formula",
					requiredNodeIds: [],
					distractorHint: "Wrong formula for E"
				},
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("g-sub"),
					targetSymbol: "m",
					promptQuestion: "Find m",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("r-sub-ok"),
					distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("r-sub-bad")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("r-sub-ok"),
					formulaLatex: "m = \\rho V",
					explanation: "Sub correct formula",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("f-rho")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("r-sub-bad"),
					formulaLatex: "m = \\rho / V",
					explanation: "Sub distractor formula",
					requiredNodeIds: [],
					distractorHint: "Wrong formula for m"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("f-rho"),
					factLabel: "rho = 1",
					valueText: "1"
				}
			]
		}
		const outcomes: Array<BackwardRuleSelectionOutcome> = []
		const view = render(
			<BackwardStepperDrill
				resetKey="hop-filter-test"
				tree={multiHopWithDistractors}
				onSelectRuleOutcome={(o) => outcomes.push(o)}
			/>
		)

		fireEvent.click(
			screen.getByRole("button", { name: "Bắt đầu suy luận ngược" })
		)

		const hop1Btns = view.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="backward-candidate-rule-btn"]'
		)
		expect(hop1Btns).toHaveLength(2)
		expect(hop1Btns[0]?.textContent).toContain("Top correct formula")
		expect(hop1Btns[1]?.textContent).toContain("Top distractor formula")

		fireEvent.click(hop1Btns[1]!)
		expect(outcomes).toHaveLength(1)
		expect(outcomes[0]).toMatchObject({
			ruleNodeId: "r-top-bad",
			isCorrect: false,
			isTreeComplete: false
		})

		fireEvent.click(
			screen.getByRole("button", { name: "Thử chọn lại công thức khác" })
		)

		const hop1RetryBtns = view.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="backward-candidate-rule-btn"]'
		)
		expect(hop1RetryBtns).toHaveLength(2)
		fireEvent.click(hop1RetryBtns[0]!)
		expect(outcomes).toHaveLength(2)
		expect(outcomes[1]).toMatchObject({
			ruleNodeId: "r-top-ok",
			isCorrect: true,
			isTreeComplete: false
		})

		const hop2Btns = view.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="backward-candidate-rule-btn"]'
		)
		expect(hop2Btns).toHaveLength(2)
		expect(hop2Btns[0]?.textContent).toContain("Sub correct formula")
		expect(hop2Btns[1]?.textContent).toContain("Sub distractor formula")

		fireEvent.click(hop2Btns[0]!)
		expect(outcomes).toHaveLength(3)
		expect(outcomes[2]).toMatchObject({
			ruleNodeId: "r-sub-ok",
			isCorrect: true,
			isTreeComplete: true
		})
	})

	it("InteractiveLabDrill renders duplicate prediction options without duplicate React key warnings", () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
		const view = render(
			<InteractiveLabDrill
				resetKey="duplicate-predict-keys"
				lab={{
					_tag: "BalanceScaleManipulative",
					title: "Duplicate Options Check",
					instructionMarkdown: "Test duplicate prediction options",
					leftPanLabel: "Left",
					rightPanLabel: "Right",
					unitLabel: "g",
					initialRightWeight: 0,
					targetRightWeight: 10,
					stepWeight: 5,
					deductionTakeawayMarkdown: "10g balances",
					prediction: {
						questionMarkdown: "Predict?",
						options: ["Same label", "Same label", "Distinct label"],
						correctOptionIndex: 0,
						explanationMarkdown: "Explanation"
					}
				}}
			/>
		)

		const btns = view.container.querySelectorAll(
			'[data-slot="interactive-lab-predict-option"]'
		)
		expect(btns).toHaveLength(3)
		const keyWarnings = errorSpy.mock.calls.filter((args) =>
			args.some((arg) => String(arg).includes("same key"))
		)
		expect(keyWarnings).toHaveLength(0)
	})

	it(
		"ConceptReader passes active userId to ConceptStudyStudioSection and guards helpful/unhelpful feedback against double-submit",
		async () => {
		const registry = AtomRegistry.make()
		const signedInUserId = UserId.makeUnsafe("user-bob-77")
		const baseLoop = createEmptyLearningLoopState(signedInUserId)
		registry.set(
			studentProgressAtom,
			AsyncResult.success({
				...baseLoop,
				profile: {
					...createDefaultUserAcademicProfile(signedInUserId),
					authStatus: "authenticated"
				}
			})
		)

		const submittedPayloads: Array<{
			readonly tag: string
			readonly payload: Record<string, unknown>
		}> = []
		vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) => {
			const parsed = JSON.parse(String(init?.body ?? "").trim()) as {
				readonly id: string
				readonly tag: string
				readonly payload: Record<string, unknown>
			}
			submittedPayloads.push({ tag: parsed.tag, payload: parsed.payload })
			return new Response(
				`${JSON.stringify({
					_tag: "Exit",
					requestId: parsed.id,
					exit: { _tag: "Success", value: { ok: true } }
				})}\n`,
				{ status: 200, headers: { "content-type": "application/ndjson" } }
			)
		})

		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const view1 = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<ConceptReader
					resetKey={`${pack.conceptId}:feedback-1`}
					pack={pack}
					defaultStudioTab="quiz"
				/>
			</AhademyAtomRegistryProvider>
		)

		// Complete the quiz inside the embedded ConceptStudyStudioSection to verify userId attribution
		for (let i = 0; i < 10; i++) {
			const opt0 = view1.container.querySelector<HTMLButtonElement>(
				'[data-slot="rapid-quiz-option-0"]'
			)
			if (opt0 === null) {
				break
			}
			fireEvent.click(opt0)
			const nextBtn = view1.container.querySelector<HTMLButtonElement>(
				'[data-slot="rapid-quiz-next"]'
			)
			if (nextBtn === null) {
				break
			}
			fireEvent.click(nextBtn)
		}

		await waitFor(() => {
			expect(registry.get(studioQuizAttemptsAtom).length).toBeGreaterThan(0)
		})
		expect(registry.get(studioQuizAttemptsAtom)[0]?.userId).toBe(
			signedInUserId
		)

		const yesBtn = view1.container.querySelector<HTMLButtonElement>(
			'[data-slot="lesson-helpful-yes-btn"]'
		)!
		fireEvent.click(yesBtn)
		fireEvent.click(yesBtn)

		await waitFor(() => {
			const helpfulSubmissions = submittedPayloads.filter(
				(r) => r.tag === "SubmitLessonFeedback"
			)
			expect(helpfulSubmissions).toHaveLength(1)
		})
		expect(
			submittedPayloads.filter((r) => r.tag === "SubmitLessonFeedback")[0]
				?.payload["isHelpful"]
		).toBe(true)

		view1.unmount()
		submittedPayloads.length = 0

		const pack2 = HIGH_SCHOOL_SEED_PACKS[1]!
		const view2 = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<ConceptReader
					resetKey={`${pack2.conceptId}:feedback-2`}
					pack={pack2}
				/>
			</AhademyAtomRegistryProvider>
		)

		const noBtn = view2.container.querySelector<HTMLButtonElement>(
			'[data-slot="lesson-helpful-no-btn"]'
		)!
		fireEvent.click(noBtn)

		const submitFeedbackBtn = view2.container.querySelector<HTMLButtonElement>(
			'[data-slot="lesson-feedback-submit-btn"]'
		)!
		fireEvent.click(submitFeedbackBtn)
		fireEvent.click(submitFeedbackBtn)
		// Clicking "No" again after already submitting unhelpful feedback must not reopen or allow double submit
		fireEvent.click(noBtn)
		expect(
			view2.container.querySelector('[data-slot="lesson-feedback-reason-panel"]')
		).toBeNull()
		expect(
			view2.container.querySelector('[data-slot="lesson-feedback-thanks"]')
		).not.toBeNull()

		await waitFor(() => {
			const unhelpfulSubmissions = submittedPayloads.filter(
				(r) => r.tag === "SubmitLessonFeedback"
			)
			expect(unhelpfulSubmissions).toHaveLength(1)
		})
		expect(
			submittedPayloads.filter((r) => r.tag === "SubmitLessonFeedback")[0]
				?.payload["isHelpful"]
		).toBe(false)
		registry.dispose()
	}, 15_000)

	it("never overwrites EN concept packs with VI server/custom packs and stops hardcoding actorUserId user-admin-1", async () => {
		const enPack = HIGH_SCHOOL_SEED_PACKS_EN[0]!
		const viHigherVersionPack = {
			...HIGH_SCHOOL_SEED_PACKS[0]!,
			version: enPack.version + 10,
			title: "VI_SERVER_OVERWRITE_SHOULD_NEVER_WIN",
			realWorldHook: {
				...HIGH_SCHOOL_SEED_PACKS[0]!.realWorldHook,
				articleMarkdown: "## VI Server Overwrite Content"
			}
		}

		// mergeConceptCatalogWithSeeds protects EN seed packs from VI custom packs
		const merged = mergeConceptCatalogWithSeeds(
			[viHigherVersionPack],
			HIGH_SCHOOL_SEED_PACKS_EN
		)
		expect(merged[0]?.locale).toBe("en")
		expect(merged[0]?.title).toBe(enPack.title)

		// RealWorldApplicationsView protects EN pack even when GetConceptPack returns higher-version VI pack
		vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) => {
			const parsed = JSON.parse(String(init?.body ?? "").trim()) as {
				readonly id: string
				readonly tag: string
			}
			const value =
				parsed.tag === "GetConceptPack" ? viHigherVersionPack : null
			return new Response(
				`${JSON.stringify({
					_tag: "Exit",
					requestId: parsed.id,
					exit: { _tag: "Success", value }
				})}\n`,
				{ status: 200, headers: { "content-type": "application/ndjson" } }
			)
		})

		const appView = render(
			<AhademyI18nProvider initialLocale="en">
				<RealWorldApplicationsView
					packs={HIGH_SCHOOL_SEED_PACKS_EN}
					locale="en"
					initialSelectedConceptId={enPack.conceptId}
					onOpenConceptLesson={() => undefined}
				/>
			</AhademyI18nProvider>
		)

		await waitFor(() => {
			expect(appView.container.textContent).toContain(enPack.title)
		})
		await Promise.resolve()
		expect(appView.container.textContent).not.toContain(
			"VI_SERVER_OVERWRITE_SHOULD_NEVER_WIN"
		)
		expect(appView.container.textContent).not.toContain(
			"VI Server Overwrite Content"
		)

		// upsertConceptPackInAtoms / deleteConceptPackFromAtoms must not spoof "user-admin-1"
		const capturedRpcPayloads: Array<{
			readonly tag: string
			readonly payload: Record<string, unknown>
		}> = []
		const mockFetch: typeof fetch = async (_input, init) => {
			const parsed = JSON.parse(String(init?.body ?? "").trim()) as {
				readonly id: string
				readonly tag: string
				readonly payload: Record<string, unknown>
			}
			capturedRpcPayloads.push({ tag: parsed.tag, payload: parsed.payload })
			return new Response(
				`${JSON.stringify({
					_tag: "Exit",
					requestId: parsed.id,
					exit: { _tag: "Success", value: { deleted: true } }
				})}\n`,
				{ status: 200, headers: { "content-type": "application/ndjson" } }
			)
		}

		const registry = AtomRegistry.make()
		const customPack = {
			...enPack,
			conceptId: ConceptId.makeUnsafe("custom-no-spoof-pack")
		}
		upsertConceptPackInAtoms(registry, customPack, {
			endpoint: "http://localhost:3000/rpc",
			fetchImpl: mockFetch
		})
		deleteConceptPackFromAtoms(registry, customPack.conceptId, {
			endpoint: "http://localhost:3000/rpc",
			fetchImpl: mockFetch
		})

		await waitFor(() => {
			expect(capturedRpcPayloads).toHaveLength(2)
		})
		expect(capturedRpcPayloads[0]?.payload["actorUserId"]).toBeUndefined()
		expect(capturedRpcPayloads[1]?.payload["actorUserId"]).toBeUndefined()

		// When an authenticated session profile exists in storage, use its real userId
		window.localStorage.setItem(
			"ahademy:student-progress:v1",
			JSON.stringify({
				profile: {
					userId: "user-real-admin-99",
					authStatus: "authenticated"
				}
			})
		)
		upsertConceptPackInAtoms(registry, customPack, {
			endpoint: "http://localhost:3000/rpc",
			fetchImpl: mockFetch
		})
		await waitFor(() => {
			expect(capturedRpcPayloads).toHaveLength(3)
		})
		expect(capturedRpcPayloads[2]?.payload["actorUserId"]).toBe(
			"user-real-admin-99"
		)
		registry.dispose()
	})

	it("StemWhiteboard reads live machine snapshot across rapid pointer/toolbar events and moves existing text without render-time ref reads", async () => {
		const initialScene: WhiteboardScene = {
			...emptyWhiteboardScene(),
			elements: [
				{
					id: "text-1",
					type: "text",
					x: 50,
					y: 60,
					width: 120,
					height: 28,
					angle: 0,
					stroke: "ink",
					fill: "none",
					fillStyle: "solid",
					strokeWidth: 2,
					strokeStyle: "solid",
					roughness: 0,
					edges: "round",
					opacity: 100,
					seed: 1,
					text: "F = ma",
					fontSize: 18
				}
			]
		}
		const scenes: Array<WhiteboardScene> = []
		const { container } = render(
			<StemWhiteboard
				resetKey="live-snapshot-wb"
				initialScene={initialScene}
				surface="canvas"
				onSceneChange={(scene) => scenes.push(scene)}
			/>
		)

		const svg = container.querySelector<SVGSVGElement>(
			'svg[data-slot="whiteboard-svg-canvas"]'
		)!
		const selectBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="whiteboard-tool-select"]'
		)!
		fireEvent.click(selectBtn)

		// Drag existing text element synchronously in one burst
		fireEvent(svg, makePointerEvent("pointerdown", { clientX: 70, clientY: 70 }))
		expect(
			container.querySelector('[data-slot="whiteboard-text-composer"]')
		).toBeNull()
		fireEvent(
			svg,
			makePointerEvent("pointermove", { clientX: 170, clientY: 160 })
		)
		fireEvent(
			svg,
			makePointerEvent("pointerup", { clientX: 170, clientY: 160, buttons: 0 })
		)

		const movedScene = scenes[scenes.length - 1]
		expect(movedScene?.elements[0]?.x).toBe(150)
		expect(movedScene?.elements[0]?.y).toBe(150)

		// Rapid toolbar actions (cycle background twice + clear) use live snapshot rather than stale render closure
		const bgBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="whiteboard-background-cycle"]'
		)!
		fireEvent.click(bgBtn)
		const bg1 = scenes[scenes.length - 1]?.background
		fireEvent.click(bgBtn)
		const bg2 = scenes[scenes.length - 1]?.background
		expect(bg1).toBeDefined()
		expect(bg2).toBeDefined()
		expect(bg2).not.toBe(bg1)

		const clearTrigger = container.querySelector<HTMLButtonElement>(
			'[data-slot="whiteboard-clear"]'
		)!
		fireEvent.click(clearTrigger)
		const confirmClearBtn = await waitFor(() => {
			const btn = document.querySelector<HTMLButtonElement>(
				'[data-agent-confirm="Clears all shapes from the whiteboard"]'
			)
			expect(btn).not.toBeNull()
			return btn!
		})
		fireEvent.click(confirmClearBtn)
		const clearedScene = scenes[scenes.length - 1]
		expect(clearedScene?.elements).toHaveLength(0)
		expect(clearedScene?.background).toBe(bg2)
	})
})
