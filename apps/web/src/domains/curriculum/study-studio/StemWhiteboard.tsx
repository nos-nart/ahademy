import {
	applyWhiteboardStrokeStyleToElements,
	applyWhiteboardZoom,
	createWhiteboardElementsMap,
	cycleWhiteboardBackground,
	DEFAULT_WHITEBOARD_STYLE,
	decodeWhiteboardImportPayload,
	emptyWhiteboardScene,
	encodeWhiteboardExportPayload,
	GeometryBlockSpec,
	hitTestWhiteboardElement,
	panWhiteboardView,
	removeWhiteboardElementsWithBindingBake,
	renderWhiteboardSceneToSvgMarkup,
	resetWhiteboardView,
	resolveWhiteboardArrowGeometry,
	resolveWhiteboardTextOverlayPosition,
	segmentIntersectsWhiteboardElement,
	setWhiteboardBackground,
	StemWhiteboardEvents,
	StemWhiteboardMachine,
	type StudyStudioSurface,
	WHITEBOARD_ZOOM_STEP,
	type WhiteboardColor,
	type WhiteboardElement,
	type WhiteboardGeometryElement,
	type WhiteboardScene,
	type WhiteboardStrokeStyle
} from "@ahademy/domain"
import {
	Button,
	ErrorBoundary,
	type GeometryBuilderCopy,
	hasRenderableMath,
	Input,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useAtomSet, useAtomValue } from "@effect/atom-react"
import type { Machine } from "@typeonce/effect-machine"
import { createMachineContext, useMachineResult } from "@typeonce/effect-machine-react"
import type { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import { X } from "lucide-react"
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef } from "react"
import { MESSAGES } from "../../../i18n"
import { useAhademyAtomRegistry } from "../../../shared/atom-registry"
import { MachineAtoms } from "../../../shared/atom-runtime"
import { readFileTextEffect, runAbortableImportEffect } from "../../../shared/file-import"
import { generateGeometryFromPrompt } from "../../../shared/geometry-ai"
import { InlineMathQuickPicker } from "../../../shared/InlineMathQuickPicker"
import { insertSnippetAtInputCursor } from "../../../shared/input-cursor"
import { lazyWithRetry } from "../../../shared/lazy-with-retry"
import { WhiteboardCanvas } from "./WhiteboardCanvas"
import {
	resolveFiniteWhiteboardView,
	type WhiteboardCopy,
	type WhiteboardToolKind
} from "./whiteboard-paths"
import { WhiteboardToolbar } from "./WhiteboardToolbar"

const loadWhiteboardGeometryBuilderDialog = () =>
	import("@ahademy/ui/components/ui-geometry-builder").then((mod) => ({
		default: mod.GeometryBuilderDialog
	}))

const LazyWhiteboardGeometryBuilderDialog = lazyWithRetry(
	"GeometryBuilderDialog",
	loadWhiteboardGeometryBuilderDialog
)

export type StemWhiteboardMachineAtom = AtomMachine.MachineAtom<
	Machine.Machine.Snapshot<Machine.Machine.States<typeof StemWhiteboardMachine>>,
	Machine.Machine.EventInput<Machine.Machine.InputEvent<typeof StemWhiteboardMachine>>,
	| Machine.ActionError<never>
	| Machine.InfiniteTransitionError
	| Machine.MachineSchemaDecodeError
	| Machine.StoppedError,
	never,
	| Machine.ActionError<never>
	| Machine.InfiniteTransitionError
	| Machine.MachineSchemaDecodeError
	| Machine.StartupError
	| Machine.StoppedError,
	never
>

const createStemWhiteboardMachineAtom = (input: WhiteboardScene): StemWhiteboardMachineAtom =>
	MachineAtoms.make(StemWhiteboardMachine, input)

export interface StemWhiteboardProps {
	readonly resetKey: string
	readonly initialScene?: WhiteboardScene | undefined
	readonly machineAtom?: StemWhiteboardMachineAtom | undefined
	readonly onSceneChange?: ((scene: WhiteboardScene) => void) | undefined
	readonly locale?: "vi" | "en" | undefined
	readonly surface?: StudyStudioSurface | undefined
}

const WhiteboardMachineContext = createMachineContext(
	({ input }: { readonly input: WhiteboardScene }) => createStemWhiteboardMachineAtom(input)
)

const MAX_ERASER_TRAIL_POINTS = 28

const toLocalPoint = (
	event: React.PointerEvent<SVGSVGElement>
): { readonly x: number; readonly y: number } => {
	const rect = event.currentTarget.getBoundingClientRect()
	return {
		x: event.clientX - rect.left,
		y: event.clientY - rect.top
	}
}

const isEditableEventTarget = (target: EventTarget | null): boolean => {
	if (!(target instanceof HTMLElement)) {
		return false
	}
	const tag = target.tagName
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable
}

const normalizeWheelDelta = (value: number, deltaMode: number): number => {
	if (deltaMode === 1) {
		return value * 16
	}
	if (deltaMode === 2) {
		return value * 240
	}
	return value
}

const positiveModulo = (value: number, modulus: number): number => {
	if (modulus <= 0 || !Number.isFinite(modulus)) {
		return 0
	}
	return ((value % modulus) + modulus) % modulus
}

const syncGridPatternsOffset = (
	viewportGroup: SVGGElement | null,
	viewX: number,
	viewY: number
): void => {
	const svg = viewportGroup?.ownerSVGElement
	if (svg === null || svg === undefined) {
		return
	}
	const patterns = svg.querySelectorAll("pattern[data-whiteboard-grid-step]")
	for (const pattern of patterns) {
		const step = Number(pattern.getAttribute("data-whiteboard-grid-step"))
		const pad = Number(pattern.getAttribute("data-whiteboard-grid-pad") ?? "0")
		if (Number.isFinite(step) && step > 0) {
			pattern.setAttribute("x", String(positiveModulo(viewX - pad, step)))
			pattern.setAttribute("y", String(positiveModulo(viewY - pad, step)))
		}
	}
}

const formatEraserTrailD = (points: ReadonlyArray<readonly [number, number]>): string => {
	if (points.length < 2) {
		return ""
	}
	return points
		.map(
			(pt, idx) =>
				`${idx === 0 ? "M" : "L"} ${Math.round(pt[0] * 100) / 100} ${Math.round(pt[1] * 100) / 100}`
		)
		.join(" ")
}

const capturePointerSafely = (target: SVGSVGElement, pointerId: number): void => {
	if (typeof target.setPointerCapture !== "function") {
		return
	}
	try {
		target.setPointerCapture(pointerId)
	} catch {
		// Synthetic pointer events in tests do not register active pointer IDs.
	}
}

const releasePointerSafely = (target: SVGSVGElement, pointerId: number): void => {
	if (
		typeof target.hasPointerCapture !== "function" ||
		typeof target.releasePointerCapture !== "function"
	) {
		return
	}
	try {
		if (target.hasPointerCapture(pointerId)) {
			target.releasePointerCapture(pointerId)
		}
	} catch {
		// Ignore if pointer capture was already released by the browser.
	}
}

type WhiteboardMachineSnapshotValue = Machine.Machine.Snapshot<
	Machine.Machine.States<typeof StemWhiteboardMachine>
>["value"]

type WhiteboardMachineSend = (
	event: Machine.Machine.EventInput<Machine.Machine.InputEvent<typeof StemWhiteboardMachine>>
) => void

interface PanGestureState {
	readonly startClientX: number
	readonly startClientY: number
	readonly startViewX: number
	readonly startViewY: number
	readonly latestViewX: number
	readonly latestViewY: number
}

interface MoveTargetState {
	readonly elementId: string
	readonly startSceneX: number
	readonly startSceneY: number
	readonly origX: number
	readonly origY: number
}

interface EraseGestureState {
	lastSceneX: number
	lastSceneY: number
	readonly hitIds: Set<string>
	readonly trailPoints: Array<readonly [number, number]>
}

interface WhiteboardViewModel {
	readonly past: ReadonlyArray<WhiteboardScene>
	readonly present: WhiteboardScene
	readonly future: ReadonlyArray<WhiteboardScene>
	readonly activeTool: WhiteboardToolKind
	readonly strokeColor: WhiteboardColor
	readonly strokeWidth: number
	readonly strokeStyle: WhiteboardStrokeStyle
	readonly selectedIds: ReadonlyArray<string>
	readonly draftElement: WhiteboardElement | null
	readonly displayedStrokeStyle: WhiteboardStrokeStyle
	readonly activeView: {
		readonly x: number
		readonly y: number
		readonly zoom: number
	}
}

const createCanvasViewportSizeAtom = () =>
	Atom.make<{ readonly width: number; readonly height: number }>({
		width: 960,
		height: 640
	})

interface WhiteboardContainerAttachRefs {
	readonly wheelCleanupRef: React.MutableRefObject<(() => void) | null>
	readonly mathCaretRafRef: React.MutableRefObject<number | null>
	readonly canvasContainerRef: React.MutableRefObject<HTMLDivElement | null>
	readonly importAbortRef: React.MutableRefObject<AbortController | null>
	readonly registry: AtomRegistry.AtomRegistry
	readonly canvasViewportSizeAtom: ReturnType<typeof createCanvasViewportSizeAtom>
	readonly latestWheelHandlerRef: React.MutableRefObject<((event: WheelEvent) => void) | null>
}

interface WhiteboardController {
	readonly resetKey: string
	readonly isCanvas: boolean
	readonly vm: WhiteboardViewModel
	readonly nextSeqRef: React.MutableRefObject<number>
	readonly importAbortRef: React.MutableRefObject<AbortController | null>
	readonly whiteboardRootRef: React.RefObject<HTMLDivElement | null>
	readonly textInputRef: React.RefObject<HTMLInputElement | null>
	readonly canvasContainerRef: React.RefObject<HTMLDivElement | null>
	readonly wheelPanRemainderRef: React.MutableRefObject<{ x: number; y: number }>
	readonly activePointerIdRef: React.MutableRefObject<number | null>
	readonly isSpacePressedRef: React.MutableRefObject<boolean>
	readonly dragOriginRef: React.MutableRefObject<{
		readonly x: number
		readonly y: number
	} | null>
	readonly viewportGroupRef: React.RefObject<SVGGElement | null>
	readonly mathOverlayLayerRef: React.RefObject<HTMLDivElement | null>
	readonly mathCaretRafRef: React.MutableRefObject<number | null>
	readonly eraserTrailPathRef: React.RefObject<SVGPathElement | null>
	readonly panGestureRef: React.MutableRefObject<PanGestureState | null>
	readonly moveTargetRef: React.MutableRefObject<MoveTargetState | null>
	readonly eraseGestureRef: React.MutableRefObject<EraseGestureState | null>
	readonly readLiveSnapshot: () => WhiteboardMachineSnapshotValue | undefined
	readonly readLiveVm: () => WhiteboardViewModel
	readonly send: WhiteboardMachineSend
	readonly onSceneChange?: ((scene: WhiteboardScene) => void) | undefined
}

const isMovingExistingDraftElement = (vm: WhiteboardViewModel): boolean =>
	vm.draftElement !== null && vm.present.elements.some((el) => el.id === vm.draftElement?.id)

const isComposingNewTextDraft = (vm: WhiteboardViewModel): boolean =>
	vm.draftElement !== null && vm.draftElement.type === "text" && !isMovingExistingDraftElement(vm)

const deriveWhiteboardViewModel = (
	rootSnapshot: WhiteboardMachineSnapshotValue | undefined,
	initialScene: WhiteboardScene
): WhiteboardViewModel => {
	const past = rootSnapshot?.past ?? []
	const present = rootSnapshot?.present ?? initialScene
	const future = rootSnapshot?.future ?? []
	const activeTool = rootSnapshot?.activeTool ?? "freedraw"
	const strokeColor = rootSnapshot?.strokeColor ?? DEFAULT_WHITEBOARD_STYLE.stroke
	const strokeWidth = rootSnapshot?.strokeWidth ?? DEFAULT_WHITEBOARD_STYLE.strokeWidth
	const strokeStyle = rootSnapshot?.strokeStyle ?? DEFAULT_WHITEBOARD_STYLE.strokeStyle
	const selectedIds = rootSnapshot?.selectedIds ?? []
	const draftElement = rootSnapshot?.draftElement ?? null
	const selectedSingleElement =
		selectedIds.length === 1 ? present.elements.find((el) => el.id === selectedIds[0]) : undefined
	const displayedStrokeStyle: WhiteboardStrokeStyle =
		selectedSingleElement !== undefined && selectedSingleElement.type !== "text"
			? selectedSingleElement.strokeStyle
			: strokeStyle
	return {
		past,
		present,
		future,
		activeTool,
		strokeColor,
		strokeWidth,
		strokeStyle,
		selectedIds,
		draftElement,
		displayedStrokeStyle,
		activeView: resolveFiniteWhiteboardView(present.view)
	}
}

const resolveVisibleWhiteboardElements = (
	present: WhiteboardScene,
	draftElement: WhiteboardElement | null,
	movingElementId: string | null
): {
	readonly allElements: ReadonlyArray<WhiteboardElement>
	readonly activeDraftId: string | null
} => {
	const visiblePresentElements =
		movingElementId !== null
			? present.elements.filter((el) => el.id !== movingElementId)
			: present.elements
	const allElements =
		draftElement !== null ? [...visiblePresentElements, draftElement] : visiblePresentElements
	const activeDraftId = draftElement !== null && movingElementId === null ? draftElement.id : null
	return { allElements, activeDraftId }
}

const toScenePoint = (
	event: React.PointerEvent<SVGSVGElement>,
	activeView: { readonly x: number; readonly y: number; readonly zoom: number }
): { readonly x: number; readonly y: number } => {
	const local = toLocalPoint(event)
	const zoom = activeView.zoom || 1
	return {
		x: Math.round(((local.x - activeView.x) / zoom) * 100) / 100,
		y: Math.round(((local.y - activeView.y) / zoom) * 100) / 100
	}
}

const syncViewportTransform = (
	viewportGroup: SVGGElement | null,
	mathOverlayLayer: HTMLDivElement | null,
	x: number,
	y: number,
	zoom: number
): void => {
	viewportGroup?.setAttribute("transform", `translate(${x} ${y}) scale(${zoom})`)
	if (mathOverlayLayer !== null) {
		mathOverlayLayer.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`
	}
	syncGridPatternsOffset(viewportGroup, x, y)
}

const setLayerElementDimmed = (layer: Element | null, elementId: string, dimmed: boolean): void => {
	if (layer === null) {
		return
	}
	for (const child of layer.children) {
		if (child.getAttribute("data-whiteboard-element") !== elementId) {
			continue
		}
		if (child instanceof SVGElement || child instanceof HTMLElement) {
			if (dimmed) {
				child.setAttribute("data-erasing", "true")
				child.style.opacity = "0.32"
			} else {
				child.removeAttribute("data-erasing")
				child.style.opacity = ""
			}
		}
		break
	}
}

const setElementDimmed = (
	viewportGroup: SVGGElement | null,
	mathOverlayLayer: HTMLDivElement | null,
	elementId: string,
	dimmed: boolean
): void => {
	setLayerElementDimmed(viewportGroup, elementId, dimmed)
	setLayerElementDimmed(mathOverlayLayer, elementId, dimmed)
}

const clearEraseVisuals = (
	viewportGroup: SVGGElement | null,
	mathOverlayLayer: HTMLDivElement | null,
	eraserTrailPath: SVGPathElement | null,
	hitIds: ReadonlySet<string>
): void => {
	for (const id of hitIds) {
		setElementDimmed(viewportGroup, mathOverlayLayer, id, false)
	}
	eraserTrailPath?.setAttribute("d", "")
}

const allocateWhiteboardElementId = (
	elements: ReadonlyArray<WhiteboardElement>,
	resetKey: string,
	nextSeqRef: React.MutableRefObject<number>
): { readonly id: string; readonly seq: number } => {
	const idPrefix = `wb-${resetKey}-`
	let maxExistingSeq = 0
	for (const el of elements) {
		if (el.id.startsWith(idPrefix)) {
			const parsedSeq = Number.parseInt(el.id.slice(idPrefix.length), 10)
			if (Number.isFinite(parsedSeq) && parsedSeq > maxExistingSeq) {
				maxExistingSeq = parsedSeq
			}
			continue
		}
		const legacyMatch = el.id.match(/^wb-(\d+)$/)
		if (legacyMatch !== null) {
			const parsedSeq = Number.parseInt(legacyMatch[1] ?? "0", 10)
			if (Number.isFinite(parsedSeq) && parsedSeq > maxExistingSeq) {
				maxExistingSeq = parsedSeq
			}
		}
	}
	const seq = Math.max(nextSeqRef.current, maxExistingSeq + 1)
	nextSeqRef.current = seq + 1
	return { id: `${idPrefix}${seq}`, seq }
}

const triggerWhiteboardFileDownload = (
	filename: string,
	content: string,
	mimeType: string
): void => {
	if (typeof document === "undefined" || typeof URL === "undefined") {
		return
	}
	const blob = new Blob([content], { type: mimeType })
	const url = URL.createObjectURL(blob)
	const anchor = document.createElement("a")
	anchor.href = url
	anchor.download = filename
	anchor.click()
	URL.revokeObjectURL(url)
}

const bakeBoundArrowElement = (
	arrow: Extract<WhiteboardElement, { readonly type: "arrow" }>,
	elementsById: ReadonlyMap<string, WhiteboardElement>
): Extract<WhiteboardElement, { readonly type: "arrow" }> => {
	const geo = resolveWhiteboardArrowGeometry(arrow, elementsById)
	const bakedDx = Math.round((geo.endPoint.x - geo.startPoint.x) * 100) / 100
	const bakedDy = Math.round((geo.endPoint.y - geo.startPoint.y) * 100) / 100
	return {
		...arrow,
		x: Math.round(geo.startPoint.x * 100) / 100,
		y: Math.round(geo.startPoint.y * 100) / 100,
		width: Math.max(1, Math.round(Math.abs(bakedDx) * 100) / 100),
		height: Math.max(1, Math.round(Math.abs(bakedDy) * 100) / 100),
		points: [
			[0, 0],
			[bakedDx, bakedDy]
		],
		startBinding: null,
		endBinding: null
	}
}

const createWhiteboardTextDraft = ({
	id,
	seed,
	x,
	y,
	strokeColor,
	strokeWidth,
	text
}: {
	readonly id: string
	readonly seed: number
	readonly x: number
	readonly y: number
	readonly strokeColor: WhiteboardColor
	readonly strokeWidth: number
	readonly text: string
}): Extract<WhiteboardElement, { readonly type: "text" }> => ({
	id,
	type: "text",
	x,
	y,
	width: 140,
	height: 28,
	angle: 0,
	stroke: strokeColor,
	fill: "none",
	fillStyle: "solid",
	strokeWidth,
	strokeStyle: "solid",
	roughness: 0,
	edges: "round",
	opacity: 100,
	seed,
	text,
	fontSize: 18
})

const createShapeOrLineDraft = ({
	activeTool,
	id,
	seq,
	pt,
	strokeColor,
	strokeWidth,
	strokeStyle
}: {
	readonly activeTool: "rectangle" | "diamond" | "ellipse" | "line" | "arrow"
	readonly id: string
	readonly seq: number
	readonly pt: { readonly x: number; readonly y: number }
	readonly strokeColor: WhiteboardColor
	readonly strokeWidth: number
	readonly strokeStyle: WhiteboardStrokeStyle
}): WhiteboardElement => {
	const baseProps = {
		id,
		x: pt.x,
		y: pt.y,
		width: 1,
		height: 1,
		angle: 0,
		stroke: strokeColor,
		fill: "none" as const,
		fillStyle: "hachure" as const,
		strokeWidth,
		strokeStyle,
		roughness: 1,
		edges: "round" as const,
		opacity: 100,
		seed: seq
	}
	if (activeTool === "line" || activeTool === "arrow") {
		return {
			...baseProps,
			type: activeTool,
			points: [
				[0, 0],
				[1, 1]
			],
			startArrowhead: null,
			endArrowhead: activeTool === "arrow" ? "arrow" : null
		}
	}
	return {
		...baseProps,
		type: activeTool
	}
}

const computeFreedrawMoveDraft = (
	draftElement: Extract<WhiteboardElement, { readonly type: "freedraw" }>,
	pt: { readonly x: number; readonly y: number },
	eventPressure: number
): WhiteboardElement => {
	const dx = Math.round((pt.x - draftElement.x) * 100) / 100
	const dy = Math.round((pt.y - draftElement.y) * 100) / 100
	const nextPressure = draftElement.simulatePressure ? 0.5 : eventPressure || 0.5
	const nextPoints = [...draftElement.points, [dx, dy, nextPressure] as const]
	let minX = 0
	let maxX = 0
	let minY = 0
	let maxY = 0
	for (const p of nextPoints) {
		if (p[0] < minX) minX = p[0]
		if (p[0] > maxX) maxX = p[0]
		if (p[1] < minY) minY = p[1]
		if (p[1] > maxY) maxY = p[1]
	}
	return {
		...draftElement,
		width: Math.max(4, Math.round((maxX - minX) * 100) / 100),
		height: Math.max(4, Math.round((maxY - minY) * 100) / 100),
		points: nextPoints
	}
}

const computeDragMoveDraft = (
	draftElement: WhiteboardElement,
	dragOrigin: { readonly x: number; readonly y: number },
	pt: { readonly x: number; readonly y: number },
	eventPressure: number
): WhiteboardElement | null => {
	if (draftElement.type === "freedraw") {
		return computeFreedrawMoveDraft(draftElement, pt, eventPressure)
	}
	if (draftElement.type === "line" || draftElement.type === "arrow") {
		const dx = Math.round((pt.x - dragOrigin.x) * 100) / 100
		const dy = Math.round((pt.y - dragOrigin.y) * 100) / 100
		return {
			...draftElement,
			width: Math.max(2, Math.abs(dx)),
			height: Math.max(2, Math.abs(dy)),
			points: [
				[0, 0],
				[dx, dy]
			]
		}
	}
	if (
		draftElement.type === "rectangle" ||
		draftElement.type === "diamond" ||
		draftElement.type === "ellipse"
	) {
		return {
			...draftElement,
			x: Math.min(dragOrigin.x, pt.x),
			y: Math.min(dragOrigin.y, pt.y),
			width: Math.max(4, Math.abs(pt.x - dragOrigin.x)),
			height: Math.max(4, Math.abs(pt.y - dragOrigin.y))
		}
	}
	return null
}

const commitWhiteboardScene = (ctrl: WhiteboardController, nextScene: WhiteboardScene): void => {
	ctrl.send(StemWhiteboardEvents.PushScene({ scene: nextScene }))
	ctrl.onSceneChange?.(ctrl.readLiveSnapshot()?.present ?? nextScene)
}

const selectWhiteboardStrokeStyle = (
	ctrl: WhiteboardController,
	nextStyle: WhiteboardStrokeStyle
): void => {
	const liveVm = ctrl.readLiveVm()
	const applied = applyWhiteboardStrokeStyleToElements(
		liveVm.present,
		liveVm.selectedIds,
		nextStyle
	)
	ctrl.send(StemWhiteboardEvents.SelectStrokeStyle({ strokeStyle: nextStyle }))
	if (applied.changed) {
		ctrl.onSceneChange?.(ctrl.readLiveSnapshot()?.present ?? applied.scene)
	}
}

const cycleWhiteboardSceneBackground = (ctrl: WhiteboardController): void => {
	const livePresent = ctrl.readLiveVm().present
	const nextBackground = cycleWhiteboardBackground(livePresent.background)
	const nextScene = setWhiteboardBackground(livePresent, nextBackground)
	ctrl.send(StemWhiteboardEvents.SetBackground({ background: nextBackground }))
	ctrl.onSceneChange?.(ctrl.readLiveSnapshot()?.present ?? nextScene)
}

const getContainerCenterAnchor = (
	canvasContainerRef: React.RefObject<HTMLDivElement | null>
): { readonly x: number; readonly y: number } | undefined => {
	const rect = canvasContainerRef.current?.getBoundingClientRect()
	if (rect === undefined || rect.width <= 0 || rect.height <= 0) {
		return undefined
	}
	return { x: rect.width / 2, y: rect.height / 2 }
}

const adjustWhiteboardZoom = (
	ctrl: WhiteboardController,
	input: {
		readonly delta: number
		readonly factor?: number | undefined
		readonly anchor?: { readonly x: number; readonly y: number } | undefined
	}
): void => {
	const livePresent = ctrl.readLiveSnapshot()?.present ?? ctrl.vm.present
	const liveView = livePresent.view ?? { x: 0, y: 0, zoom: 1 }
	const nextScene = applyWhiteboardZoom(livePresent, {
		delta: input.delta,
		...(input.factor !== undefined ? { factor: input.factor } : {}),
		...(input.anchor !== undefined ? { anchorX: input.anchor.x, anchorY: input.anchor.y } : {})
	})
	if (
		nextScene.view?.zoom === liveView.zoom &&
		nextScene.view?.x === liveView.x &&
		nextScene.view?.y === liveView.y
	) {
		return
	}
	ctrl.send(
		StemWhiteboardEvents.AdjustZoom({
			delta: input.delta,
			...(input.factor !== undefined ? { factor: input.factor } : {}),
			...(input.anchor !== undefined ? { anchorX: input.anchor.x, anchorY: input.anchor.y } : {})
		})
	)
	const post = ctrl.readLiveSnapshot()?.present ?? nextScene
	ctrl.onSceneChange?.(post)
}

const resetWhiteboardCamera = (ctrl: WhiteboardController): void => {
	ctrl.send(StemWhiteboardEvents.ResetView())
	const post = ctrl.readLiveSnapshot()?.present ?? resetWhiteboardView(ctrl.vm.present)
	ctrl.onSceneChange?.(post)
}

const commitWhiteboardTextDraft = (ctrl: WhiteboardController): void => {
	const liveVm = ctrl.readLiveVm()
	const draft = liveVm.draftElement
	if (draft === null || draft.type !== "text") {
		return
	}
	const trimmed = draft.text.trim()
	if (trimmed.length > 0) {
		commitWhiteboardScene(ctrl, {
			...liveVm.present,
			elements: [
				...liveVm.present.elements,
				{
					...draft,
					text: trimmed,
					width: Math.max(80, trimmed.length * 10)
				}
			]
		})
	} else {
		ctrl.send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
	}
}

const clearWhiteboardGestureState = (ctrl: WhiteboardController): void => {
	ctrl.activePointerIdRef.current = null
	ctrl.moveTargetRef.current = null
	ctrl.dragOriginRef.current = null
	if (ctrl.panGestureRef.current !== null) {
		const orig = ctrl.panGestureRef.current
		ctrl.panGestureRef.current = null
		syncViewportTransform(
			ctrl.viewportGroupRef.current,
			ctrl.mathOverlayLayerRef.current,
			orig.startViewX,
			orig.startViewY,
			ctrl.readLiveVm().activeView.zoom || 1
		)
	}
	if (ctrl.eraseGestureRef.current !== null) {
		clearEraseVisuals(
			ctrl.viewportGroupRef.current,
			ctrl.mathOverlayLayerRef.current,
			ctrl.eraserTrailPathRef.current,
			ctrl.eraseGestureRef.current.hitIds
		)
		ctrl.eraseGestureRef.current = null
	}
}

const stepWhiteboardHistory = (ctrl: WhiteboardController, direction: "undo" | "redo"): void => {
	clearWhiteboardGestureState(ctrl)
	const currentSnapshot = ctrl.readLiveSnapshot()
	if (direction === "undo") {
		const currentPast = currentSnapshot?.past ?? ctrl.vm.past
		const previous = currentPast[currentPast.length - 1]
		if (previous === undefined) {
			return
		}
		ctrl.send(StemWhiteboardEvents.UndoScene())
		const postSnapshot = ctrl.readLiveSnapshot()
		ctrl.onSceneChange?.(
			postSnapshot !== undefined
				? postSnapshot.present
				: { ...previous, view: ctrl.vm.present.view }
		)
		return
	}
	const currentFuture = currentSnapshot?.future ?? ctrl.vm.future
	const next = currentFuture[0]
	if (next === undefined) {
		return
	}
	ctrl.send(StemWhiteboardEvents.RedoScene())
	const postSnapshot = ctrl.readLiveSnapshot()
	ctrl.onSceneChange?.(
		postSnapshot !== undefined ? postSnapshot.present : { ...next, view: ctrl.vm.present.view }
	)
}

const clearWhiteboardCanvas = (ctrl: WhiteboardController): void => {
	clearWhiteboardGestureState(ctrl)
	const livePresent = ctrl.readLiveVm().present
	const cleared: WhiteboardScene = {
		...emptyWhiteboardScene(),
		background: livePresent.background,
		view: livePresent.view
	}
	ctrl.send(StemWhiteboardEvents.ClearScene())
	ctrl.onSceneChange?.(ctrl.readLiveSnapshot()?.present ?? cleared)
}

const importWhiteboardFile = (
	ctrl: WhiteboardController,
	event: React.ChangeEvent<HTMLInputElement>
): void => {
	const file = event.target.files?.[0]
	event.target.value = ""
	if (file === undefined) {
		return
	}
	ctrl.importAbortRef.current?.abort()
	const controller = new AbortController()
	ctrl.importAbortRef.current = controller
	runAbortableImportEffect(readFileTextEffect(file), controller.signal, {
		onSuccess: (rawText) => {
			const decoded = decodeWhiteboardImportPayload(rawText)
			if (decoded.ok) {
				commitWhiteboardScene(ctrl, decoded.scene)
			}
		},
		onFailure: () => undefined,
		onDefect: () => undefined
	})
}

const insertWhiteboardMathLabel = (ctrl: WhiteboardController): void => {
	const liveVm = ctrl.readLiveVm()
	const center = getContainerCenterAnchor(ctrl.canvasContainerRef) ?? {
		x: 240,
		y: 160
	}
	const zoom = liveVm.activeView.zoom || 1
	const sceneX = Math.round(((center.x - liveVm.activeView.x) / zoom) * 100) / 100
	const sceneY = Math.round(((center.y - liveVm.activeView.y) / zoom) * 100) / 100
	ctrl.moveTargetRef.current = null
	const { id: allocatedId, seq: allocatedSeq } = allocateWhiteboardElementId(
		liveVm.present.elements,
		ctrl.resetKey,
		ctrl.nextSeqRef
	)
	ctrl.send(StemWhiteboardEvents.SelectTool({ tool: "text" }))
	ctrl.send(
		StemWhiteboardEvents.UpdateDraft({
			draft: createWhiteboardTextDraft({
				id: allocatedId,
				seed: allocatedSeq * 17,
				x: sceneX,
				y: sceneY,
				strokeColor: liveVm.strokeColor,
				strokeWidth: liveVm.strokeWidth,
				text: "$x^2$"
			})
		})
	)
	if (ctrl.mathCaretRafRef.current !== null) {
		cancelAnimationFrame(ctrl.mathCaretRafRef.current)
	}
	ctrl.mathCaretRafRef.current = requestAnimationFrame(() => {
		ctrl.mathCaretRafRef.current = null
		const target = ctrl.textInputRef.current
		if (target !== null) {
			target.focus()
			target.setSelectionRange(1, 4)
		}
	})
}

const selectWhiteboardTool = (ctrl: WhiteboardController, tool: WhiteboardToolKind): void => {
	const liveDraft = ctrl.readLiveVm().draftElement
	if (liveDraft !== null && liveDraft.type === "text") {
		commitWhiteboardTextDraft(ctrl)
	} else if (liveDraft !== null) {
		ctrl.send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
	}
	clearWhiteboardGestureState(ctrl)
	ctrl.send(StemWhiteboardEvents.SelectTool({ tool }))
}

const attachWhiteboardCanvasNode = (
	refs: WhiteboardContainerAttachRefs,
	node: HTMLDivElement | null
): void => {
	refs.wheelCleanupRef.current?.()
	refs.wheelCleanupRef.current = null
	if (refs.mathCaretRafRef.current !== null) {
		cancelAnimationFrame(refs.mathCaretRafRef.current)
		refs.mathCaretRafRef.current = null
	}
	refs.canvasContainerRef.current = node
	if (node === null) {
		refs.importAbortRef.current?.abort()
		refs.importAbortRef.current = null
		return
	}
	const updateSize = () => {
		const rect = node.getBoundingClientRect()
		if (rect.width > 0 && rect.height > 0) {
			const current = refs.registry.get(refs.canvasViewportSizeAtom)
			if (current.width !== rect.width || current.height !== rect.height) {
				refs.registry.set(refs.canvasViewportSizeAtom, {
					width: rect.width,
					height: rect.height
				})
			}
		}
	}
	updateSize()
	let resizeObserver: ResizeObserver | null = null
	if (typeof ResizeObserver !== "undefined") {
		resizeObserver = new ResizeObserver(updateSize)
		resizeObserver.observe(node)
	}
	const onNativeWheel = (event: WheelEvent) => {
		refs.latestWheelHandlerRef.current?.(event)
	}
	node.addEventListener("wheel", onNativeWheel, { passive: false })
	refs.wheelCleanupRef.current = () => {
		node.removeEventListener("wheel", onNativeWheel)
		resizeObserver?.disconnect()
	}
}

const handleWhiteboardWheelEvent = (ctrl: WhiteboardController, event: WheelEvent): void => {
	const container = ctrl.canvasContainerRef.current
	if (container === null) {
		return
	}
	if (event.ctrlKey || event.metaKey) {
		event.preventDefault()
		const normalizedDeltaY = normalizeWheelDelta(event.deltaY, event.deltaMode)
		if (normalizedDeltaY === 0) {
			return
		}
		const clampedDeltaY = Math.max(-100, Math.min(100, normalizedDeltaY))
		const factor = Math.exp(-clampedDeltaY * 0.008)
		const rect = container.getBoundingClientRect()
		adjustWhiteboardZoom(ctrl, {
			delta: 0,
			factor,
			anchor: {
				x: event.clientX - rect.left,
				y: event.clientY - rect.top
			}
		})
		return
	}

	if (!ctrl.isCanvas) {
		return
	}
	event.preventDefault()
	const rawDeltaX = normalizeWheelDelta(event.deltaX, event.deltaMode)
	const rawDeltaY = normalizeWheelDelta(event.deltaY, event.deltaMode)
	const panDeltaX = event.shiftKey && rawDeltaX === 0 ? -rawDeltaY : -rawDeltaX
	const panDeltaY = event.shiftKey && rawDeltaX === 0 ? 0 : -rawDeltaY

	const accX = ctrl.wheelPanRemainderRef.current.x + panDeltaX
	const accY = ctrl.wheelPanRemainderRef.current.y + panDeltaY
	const stepX = Math.trunc(accX)
	const stepY = Math.trunc(accY)
	ctrl.wheelPanRemainderRef.current = {
		x: accX - stepX,
		y: accY - stepY
	}
	if (stepX === 0 && stepY === 0) {
		return
	}
	const livePresent = ctrl.readLiveSnapshot()?.present ?? ctrl.vm.present
	const liveView = livePresent.view ?? { x: 0, y: 0, zoom: 1 }
	const nextViewX = liveView.x + stepX
	const nextViewY = liveView.y + stepY
	ctrl.send(StemWhiteboardEvents.PanViewport({ x: nextViewX, y: nextViewY }))
	const post =
		ctrl.readLiveSnapshot()?.present ?? panWhiteboardView(livePresent, nextViewX, nextViewY)
	ctrl.onSceneChange?.(post)
}

const handleWhiteboardEscapeKey = (
	ctrl: WhiteboardController,
	event: React.KeyboardEvent<HTMLDivElement>
): void => {
	const liveVm = ctrl.readLiveVm()
	if (ctrl.eraseGestureRef.current !== null) {
		event.preventDefault()
		ctrl.activePointerIdRef.current = null
		clearEraseVisuals(
			ctrl.viewportGroupRef.current,
			ctrl.mathOverlayLayerRef.current,
			ctrl.eraserTrailPathRef.current,
			ctrl.eraseGestureRef.current.hitIds
		)
		ctrl.eraseGestureRef.current = null
		return
	}
	if (ctrl.panGestureRef.current !== null) {
		event.preventDefault()
		ctrl.activePointerIdRef.current = null
		const orig = ctrl.panGestureRef.current
		ctrl.panGestureRef.current = null
		syncViewportTransform(
			ctrl.viewportGroupRef.current,
			ctrl.mathOverlayLayerRef.current,
			orig.startViewX,
			orig.startViewY,
			liveVm.activeView.zoom || 1
		)
		return
	}
	if (liveVm.draftElement !== null) {
		event.preventDefault()
		ctrl.activePointerIdRef.current = null
		ctrl.dragOriginRef.current = null
		ctrl.moveTargetRef.current = null
		ctrl.send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
	}
}

const handleWhiteboardKeyDownEvent = (
	ctrl: WhiteboardController,
	event: React.KeyboardEvent<HTMLDivElement>
): void => {
	if (isEditableEventTarget(event.target)) {
		return
	}
	const liveVm = ctrl.readLiveVm()
	if (
		!event.metaKey &&
		!event.ctrlKey &&
		!event.altKey &&
		event.key.toLowerCase() === "d" &&
		!isComposingNewTextDraft(liveVm)
	) {
		event.preventDefault()
		selectWhiteboardStrokeStyle(ctrl, liveVm.displayedStrokeStyle === "dashed" ? "solid" : "dashed")
		return
	}
	if (event.code === "Space" || event.key === " ") {
		event.preventDefault()
		ctrl.isSpacePressedRef.current = true
		ctrl.canvasContainerRef.current?.setAttribute("data-space-pan", "true")
		return
	}
	if (event.key === "Escape") {
		handleWhiteboardEscapeKey(ctrl, event)
		return
	}
	if (event.metaKey || event.ctrlKey) {
		const lower = event.key.toLowerCase()
		if (lower === "z") {
			event.preventDefault()
			stepWhiteboardHistory(ctrl, event.shiftKey ? "redo" : "undo")
		} else if (lower === "y") {
			event.preventDefault()
			stepWhiteboardHistory(ctrl, "redo")
		}
	}
}

const handleWhiteboardSelectPointerDown = (
	ctrl: WhiteboardController,
	liveVm: WhiteboardViewModel,
	pt: { readonly x: number; readonly y: number },
	hitMargin: number,
	elementsById: ReadonlyMap<string, WhiteboardElement>
): void => {
	const hit = [...liveVm.present.elements]
		.reverse()
		.find((el) => hitTestWhiteboardElement(el, pt.x, pt.y, hitMargin, elementsById))
	if (hit === undefined) {
		if (liveVm.selectedIds.length > 0) {
			ctrl.send(StemWhiteboardEvents.SelectElements({ ids: [] }))
		}
		return
	}
	const initialDragElement =
		hit.type === "arrow" && (hit.startBinding != null || hit.endBinding != null)
			? bakeBoundArrowElement(hit, elementsById)
			: hit
	ctrl.moveTargetRef.current = {
		elementId: hit.id,
		startSceneX: pt.x,
		startSceneY: pt.y,
		origX: initialDragElement.x,
		origY: initialDragElement.y
	}
	ctrl.send(StemWhiteboardEvents.UpdateDraft({ draft: initialDragElement }))
}

const handleWhiteboardPointerDownEvent = (
	ctrl: WhiteboardController,
	event: React.PointerEvent<SVGSVGElement>
): void => {
	if (
		ctrl.activePointerIdRef.current !== null &&
		ctrl.activePointerIdRef.current !== event.pointerId
	) {
		return
	}
	if (!isEditableEventTarget(event.target)) {
		ctrl.whiteboardRootRef.current?.focus({ preventScroll: true })
	}
	ctrl.activePointerIdRef.current = event.pointerId
	capturePointerSafely(event.currentTarget, event.pointerId)

	const liveVm = ctrl.readLiveVm()

	if (liveVm.activeTool === "hand" || ctrl.isSpacePressedRef.current || event.button === 1) {
		ctrl.panGestureRef.current = {
			startClientX: event.clientX,
			startClientY: event.clientY,
			startViewX: liveVm.activeView.x,
			startViewY: liveVm.activeView.y,
			latestViewX: liveVm.activeView.x,
			latestViewY: liveVm.activeView.y
		}
		return
	}

	const pt = toScenePoint(event, liveVm.activeView)
	const { id, seq } = allocateWhiteboardElementId(
		liveVm.present.elements,
		ctrl.resetKey,
		ctrl.nextSeqRef
	)
	const elementsById = createWhiteboardElementsMap(liveVm.present.elements)
	const hitMargin = 12 / (liveVm.activeView.zoom || 1)

	if (liveVm.activeTool === "select") {
		handleWhiteboardSelectPointerDown(ctrl, liveVm, pt, hitMargin, elementsById)
		return
	}

	if (liveVm.activeTool === "eraser") {
		const hitIds = new Set<string>()
		for (const el of liveVm.present.elements) {
			if (hitTestWhiteboardElement(el, pt.x, pt.y, hitMargin, elementsById)) {
				hitIds.add(el.id)
				setElementDimmed(
					ctrl.viewportGroupRef.current,
					ctrl.mathOverlayLayerRef.current,
					el.id,
					true
				)
			}
		}
		ctrl.eraseGestureRef.current = {
			lastSceneX: pt.x,
			lastSceneY: pt.y,
			hitIds,
			trailPoints: [[pt.x, pt.y]]
		}
		ctrl.eraserTrailPathRef.current?.setAttribute("d", "")
		return
	}

	if (liveVm.activeTool === "text") {
		if (liveVm.draftElement !== null && liveVm.draftElement.type === "text") {
			commitWhiteboardTextDraft(ctrl)
		}
		ctrl.activePointerIdRef.current = null
		ctrl.dragOriginRef.current = null
		ctrl.moveTargetRef.current = null
		ctrl.send(
			StemWhiteboardEvents.UpdateDraft({
				draft: createWhiteboardTextDraft({
					id,
					seed: seq,
					x: pt.x,
					y: pt.y,
					strokeColor: liveVm.strokeColor,
					strokeWidth: liveVm.strokeWidth,
					text: ""
				})
			})
		)
		return
	}

	if (liveVm.activeTool === "freedraw") {
		const isRealStylus =
			(event.pointerType === "pen" && event.pressure > 0) ||
			(event.pressure > 0 && event.pressure !== 0.5 && event.pressure < 1)
		const initialPressure = isRealStylus ? event.pressure : 0.5
		ctrl.dragOriginRef.current = pt
		ctrl.send(
			StemWhiteboardEvents.UpdateDraft({
				draft: {
					id,
					type: "freedraw",
					x: pt.x,
					y: pt.y,
					width: 4,
					height: 4,
					angle: 0,
					stroke: liveVm.strokeColor,
					fill: "none",
					fillStyle: "solid",
					strokeWidth: liveVm.strokeWidth,
					strokeStyle: liveVm.strokeStyle,
					roughness: 1,
					edges: "round",
					opacity: 100,
					seed: seq,
					points: [[0, 0, initialPressure]],
					simulatePressure: !isRealStylus
				}
			})
		)
		return
	}

	ctrl.dragOriginRef.current = pt
	ctrl.send(
		StemWhiteboardEvents.UpdateDraft({
			draft: createShapeOrLineDraft({
				activeTool: liveVm.activeTool,
				id,
				seq,
				pt,
				strokeColor: liveVm.strokeColor,
				strokeWidth: liveVm.strokeWidth,
				strokeStyle: liveVm.strokeStyle
			})
		})
	)
}

const handleWhiteboardEraseMove = (
	ctrl: WhiteboardController,
	liveVm: WhiteboardViewModel,
	eraseGesture: EraseGestureState,
	pt: { readonly x: number; readonly y: number }
): void => {
	const elementsById = createWhiteboardElementsMap(liveVm.present.elements)
	const hitMargin = 12 / (liveVm.activeView.zoom || 1)
	for (const el of liveVm.present.elements) {
		if (eraseGesture.hitIds.has(el.id)) {
			continue
		}
		if (
			segmentIntersectsWhiteboardElement(
				el,
				eraseGesture.lastSceneX,
				eraseGesture.lastSceneY,
				pt.x,
				pt.y,
				hitMargin,
				elementsById
			)
		) {
			eraseGesture.hitIds.add(el.id)
			setElementDimmed(ctrl.viewportGroupRef.current, ctrl.mathOverlayLayerRef.current, el.id, true)
		}
	}
	eraseGesture.lastSceneX = pt.x
	eraseGesture.lastSceneY = pt.y
	eraseGesture.trailPoints.push([pt.x, pt.y])
	if (eraseGesture.trailPoints.length > MAX_ERASER_TRAIL_POINTS) {
		eraseGesture.trailPoints.shift()
	}
	ctrl.eraserTrailPathRef.current?.setAttribute("d", formatEraserTrailD(eraseGesture.trailPoints))
}

const handleWhiteboardPointerMoveEvent = (
	ctrl: WhiteboardController,
	event: React.PointerEvent<SVGSVGElement>
): void => {
	if (
		ctrl.activePointerIdRef.current !== null &&
		ctrl.activePointerIdRef.current !== event.pointerId
	) {
		return
	}
	const liveVm = ctrl.readLiveVm()
	const panGesture = ctrl.panGestureRef.current
	if (panGesture !== null) {
		const nextViewX = Math.round(panGesture.startViewX + (event.clientX - panGesture.startClientX))
		const nextViewY = Math.round(panGesture.startViewY + (event.clientY - panGesture.startClientY))
		ctrl.panGestureRef.current = {
			...panGesture,
			latestViewX: nextViewX,
			latestViewY: nextViewY
		}
		syncViewportTransform(
			ctrl.viewportGroupRef.current,
			ctrl.mathOverlayLayerRef.current,
			nextViewX,
			nextViewY,
			liveVm.activeView.zoom || 1
		)
		return
	}

	const eraseGesture = ctrl.eraseGestureRef.current
	if (eraseGesture !== null) {
		handleWhiteboardEraseMove(ctrl, liveVm, eraseGesture, toScenePoint(event, liveVm.activeView))
		return
	}

	const moveTarget = ctrl.moveTargetRef.current
	if (moveTarget !== null && liveVm.draftElement !== null) {
		const pt = toScenePoint(event, liveVm.activeView)
		ctrl.send(
			StemWhiteboardEvents.UpdateDraft({
				draft: {
					...liveVm.draftElement,
					x: Math.round((moveTarget.origX + (pt.x - moveTarget.startSceneX)) * 100) / 100,
					y: Math.round((moveTarget.origY + (pt.y - moveTarget.startSceneY)) * 100) / 100
				}
			})
		)
		return
	}

	const dragOrigin = ctrl.dragOriginRef.current
	if (liveVm.draftElement === null || dragOrigin === null) {
		return
	}
	const updatedDraft = computeDragMoveDraft(
		liveVm.draftElement,
		dragOrigin,
		toScenePoint(event, liveVm.activeView),
		event.pressure
	)
	if (updatedDraft !== null) {
		ctrl.send(StemWhiteboardEvents.UpdateDraft({ draft: updatedDraft }))
	}
}

const handleWhiteboardPointerUpEvent = (
	ctrl: WhiteboardController,
	event: React.PointerEvent<SVGSVGElement>
): void => {
	if (
		ctrl.activePointerIdRef.current !== null &&
		ctrl.activePointerIdRef.current !== event.pointerId
	) {
		return
	}
	ctrl.activePointerIdRef.current = null
	releasePointerSafely(event.currentTarget, event.pointerId)

	const liveVm = ctrl.readLiveVm()
	const panGesture = ctrl.panGestureRef.current
	if (panGesture !== null) {
		ctrl.panGestureRef.current = null
		if (
			panGesture.latestViewX !== panGesture.startViewX ||
			panGesture.latestViewY !== panGesture.startViewY
		) {
			const nextScene = panWhiteboardView(
				liveVm.present,
				panGesture.latestViewX,
				panGesture.latestViewY
			)
			ctrl.send(
				StemWhiteboardEvents.PanViewport({
					x: panGesture.latestViewX,
					y: panGesture.latestViewY
				})
			)
			ctrl.onSceneChange?.(ctrl.readLiveSnapshot()?.present ?? nextScene)
		}
		return
	}

	const eraseGesture = ctrl.eraseGestureRef.current
	if (eraseGesture !== null) {
		ctrl.eraseGestureRef.current = null
		clearEraseVisuals(
			ctrl.viewportGroupRef.current,
			ctrl.mathOverlayLayerRef.current,
			ctrl.eraserTrailPathRef.current,
			eraseGesture.hitIds
		)
		if (eraseGesture.hitIds.size > 0) {
			const { elements: remaining } = removeWhiteboardElementsWithBindingBake(
				liveVm.present.elements,
				eraseGesture.hitIds
			)
			commitWhiteboardScene(ctrl, { ...liveVm.present, elements: remaining })
		}
		return
	}

	const moveTarget = ctrl.moveTargetRef.current
	const liveDraft = liveVm.draftElement
	if (moveTarget !== null && liveDraft !== null) {
		ctrl.moveTargetRef.current = null
		ctrl.send(StemWhiteboardEvents.SelectElements({ ids: [moveTarget.elementId] }))
		if (liveDraft.x !== moveTarget.origX || liveDraft.y !== moveTarget.origY) {
			commitWhiteboardScene(ctrl, {
				...liveVm.present,
				elements: liveVm.present.elements.map((el) =>
					el.id === moveTarget.elementId ? liveDraft : el
				)
			})
		} else {
			ctrl.send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
		}
		return
	}

	if (liveDraft !== null && liveDraft.type === "text") {
		return
	}

	if (liveDraft !== null) {
		commitWhiteboardScene(ctrl, {
			...liveVm.present,
			elements: [...liveVm.present.elements, liveDraft]
		})
		ctrl.dragOriginRef.current = null
	}
}

const handleWhiteboardPointerCancelEvent = (
	ctrl: WhiteboardController,
	event: React.PointerEvent<SVGSVGElement>
): void => {
	if (
		ctrl.activePointerIdRef.current !== null &&
		ctrl.activePointerIdRef.current !== event.pointerId
	) {
		return
	}
	ctrl.activePointerIdRef.current = null
	releasePointerSafely(event.currentTarget, event.pointerId)

	if (ctrl.panGestureRef.current !== null) {
		const orig = ctrl.panGestureRef.current
		ctrl.panGestureRef.current = null
		syncViewportTransform(
			ctrl.viewportGroupRef.current,
			ctrl.mathOverlayLayerRef.current,
			orig.startViewX,
			orig.startViewY,
			ctrl.readLiveVm().activeView.zoom || 1
		)
	}

	if (ctrl.eraseGestureRef.current !== null) {
		clearEraseVisuals(
			ctrl.viewportGroupRef.current,
			ctrl.mathOverlayLayerRef.current,
			ctrl.eraserTrailPathRef.current,
			ctrl.eraseGestureRef.current.hitIds
		)
		ctrl.eraseGestureRef.current = null
	}

	if (ctrl.moveTargetRef.current !== null || ctrl.dragOriginRef.current !== null) {
		ctrl.moveTargetRef.current = null
		ctrl.dragOriginRef.current = null
		ctrl.send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
	}
}

function WhiteboardTextComposer({
	draftElement,
	copy,
	isCanvas,
	overlayPosition,
	textInputRef,
	mathCaretRafRef,
	onUpdateDraftText,
	onCommitTextDraft,
	onCancelTextDraft
}: {
	readonly draftElement: Extract<WhiteboardElement, { readonly type: "text" }>
	readonly copy: WhiteboardCopy
	readonly isCanvas: boolean
	readonly overlayPosition?: { readonly left: number; readonly top: number } | undefined
	readonly textInputRef: React.RefObject<HTMLInputElement | null>
	readonly mathCaretRafRef: React.MutableRefObject<number | null>
	readonly onUpdateDraftText: (nextText: string) => void
	readonly onCommitTextDraft: () => void
	readonly onCancelTextDraft: () => void
}) {
	return (
		<div
			data-slot="whiteboard-text-composer"
			style={
				isCanvas && overlayPosition !== undefined
					? { left: `${overlayPosition.left}px`, top: `${overlayPosition.top}px` }
					: undefined
			}
			className={
				isCanvas
					? "absolute z-30 flex w-[19rem] items-center gap-1.5 rounded border-2 border-border bg-popover p-1.5 text-popover-foreground elevate"
					: "absolute top-2 right-2 left-2 z-30 flex items-center gap-2 rounded border-2 border-border bg-popover p-2 text-popover-foreground elevate"
			}
		>
			<div className="flex min-w-0 flex-1 flex-col gap-1.5">
				<div className="flex items-center gap-1.5">
					<Input
						ref={textInputRef}
						data-slot="whiteboard-text-input"
						autoFocus
						className="min-w-0 flex-1"
						value={draftElement.text}
						placeholder={copy.textPlaceholder}
						onChange={(event) => onUpdateDraftText(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === "Enter") {
								event.preventDefault()
								onCommitTextDraft()
							} else if (event.key === "Escape") {
								event.preventDefault()
								onCancelTextDraft()
							}
						}}
					/>
					<InlineMathQuickPicker
						dataSlot="whiteboard-text-math-picker"
						side="bottom"
						onInsertLatex={(snippet) => {
							insertSnippetAtInputCursor(
								textInputRef,
								mathCaretRafRef,
								draftElement.text,
								snippet,
								onUpdateDraftText
							)
						}}
					/>
					<Button
						type="button"
						size="xs"
						variant="default"
						className="shrink-0"
						data-slot="whiteboard-text-commit"
						onClick={onCommitTextDraft}
					>
						{copy.textCommit}
					</Button>
					<Button
						type="button"
						size="xs"
						variant="ghost"
						className="shrink-0"
						data-slot="whiteboard-text-cancel"
						aria-label={copy.textCancel}
						title={`${copy.textCancel} (Esc)`}
						onClick={onCancelTextDraft}
					>
						<X className="size-3.5" />
					</Button>
				</div>
				{hasRenderableMath(draftElement.text) ? (
					<div
						data-slot="whiteboard-text-math-preview"
						className="rounded-sm border border-border/70 bg-muted/30 px-2 py-1 text-xs text-foreground"
					>
						<StemMarkdownRenderer markdown={draftElement.text} />
					</div>
				) : null}
			</div>
		</div>
	)
}

interface StemWhiteboardInnerProps {
	readonly resetKey: string
	readonly initialScene: WhiteboardScene
	readonly onSceneChange?: ((scene: WhiteboardScene) => void) | undefined
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
}

interface WhiteboardGeometryDialogState {
	readonly mode: "insert" | "edit"
	readonly elementId?: string | undefined
	readonly initialSpec?: GeometryBlockSpec | undefined
}

function StemWhiteboardSurface({
	surface,
	studioAriaLabel,
	copy,
	geometryCopy,
	ctrl,
	allElements,
	activeDraftId,
	importFileInputRef,
	attachCanvasContainer,
	canvasViewportSize,
	canEditSelectedGeometry,
	geometryDialog,
	onOpenGeometryBuilder,
	onCloseGeometryBuilder,
	onApplyGeometry
}: {
	readonly surface: StudyStudioSurface
	readonly studioAriaLabel: string
	readonly copy: WhiteboardCopy
	readonly geometryCopy: GeometryBuilderCopy
	readonly ctrl: WhiteboardController
	readonly allElements: ReadonlyArray<WhiteboardElement>
	readonly activeDraftId: string | null
	readonly importFileInputRef: React.RefObject<HTMLInputElement | null>
	readonly attachCanvasContainer: (node: HTMLDivElement | null) => void
	readonly canvasViewportSize: {
		readonly width: number
		readonly height: number
	}
	readonly canEditSelectedGeometry: boolean
	readonly geometryDialog: WhiteboardGeometryDialogState | null
	readonly onOpenGeometryBuilder: (explicitElementId?: string) => void
	readonly onCloseGeometryBuilder: () => void
	readonly onApplyGeometry: (spec: GeometryBlockSpec) => void
}) {
	const isCanvas = surface === "canvas"
	const { vm } = ctrl
	const textComposerElement =
		isComposingNewTextDraft(vm) && vm.draftElement !== null && vm.draftElement.type === "text" ? (
			<WhiteboardTextComposer
				draftElement={vm.draftElement}
				copy={copy}
				isCanvas={isCanvas}
				overlayPosition={
					isCanvas
						? resolveWhiteboardTextOverlayPosition(
								vm.draftElement,
								vm.present.view,
								canvasViewportSize
							)
						: undefined
				}
				textInputRef={ctrl.textInputRef}
				mathCaretRafRef={ctrl.mathCaretRafRef}
				onUpdateDraftText={(nextText) => {
					const liveDraft = ctrl.readLiveVm().draftElement
					if (liveDraft !== null && liveDraft.type === "text") {
						ctrl.send(
							StemWhiteboardEvents.UpdateDraft({
								draft: { ...liveDraft, text: nextText }
							})
						)
					}
				}}
				onCommitTextDraft={() => commitWhiteboardTextDraft(ctrl)}
				onCancelTextDraft={() => ctrl.send(StemWhiteboardEvents.UpdateDraft({ draft: null }))}
			/>
		) : null

	const toolbarElement = (
		<WhiteboardToolbar
			copy={copy}
			surface={surface}
			activeTool={vm.activeTool}
			strokeColor={vm.strokeColor}
			strokeWidth={vm.strokeWidth}
			strokeStyle={vm.displayedStrokeStyle}
			background={vm.present.background}
			zoom={vm.activeView.zoom}
			canUndo={vm.past.length > 0}
			canRedo={vm.future.length > 0}
			onSelectTool={(tool) => selectWhiteboardTool(ctrl, tool)}
			onInsertMath={() => insertWhiteboardMathLabel(ctrl)}
			canEditSelectedGeometry={canEditSelectedGeometry}
			onOpenGeometryBuilder={() => onOpenGeometryBuilder()}
			onSelectColor={(color) => ctrl.send(StemWhiteboardEvents.SelectColor({ color }))}
			onSelectStrokeWidth={(width) => ctrl.send(StemWhiteboardEvents.SelectStrokeWidth({ width }))}
			onSelectStrokeStyle={(nextStyle) => selectWhiteboardStrokeStyle(ctrl, nextStyle)}
			onCycleBackground={() => cycleWhiteboardSceneBackground(ctrl)}
			onZoomIn={() =>
				adjustWhiteboardZoom(ctrl, {
					delta: WHITEBOARD_ZOOM_STEP,
					anchor: getContainerCenterAnchor(ctrl.canvasContainerRef)
				})
			}
			onZoomOut={() =>
				adjustWhiteboardZoom(ctrl, {
					delta: -WHITEBOARD_ZOOM_STEP,
					anchor: getContainerCenterAnchor(ctrl.canvasContainerRef)
				})
			}
			onResetView={() => resetWhiteboardCamera(ctrl)}
			onUndo={() => stepWhiteboardHistory(ctrl, "undo")}
			onRedo={() => stepWhiteboardHistory(ctrl, "redo")}
			onClear={() => clearWhiteboardCanvas(ctrl)}
			onExportJson={() =>
				triggerWhiteboardFileDownload(
					"whiteboard-drawing.ahademy.json",
					encodeWhiteboardExportPayload({ scene: ctrl.readLiveVm().present }),
					"application/json"
				)
			}
			onExportSvg={() =>
				triggerWhiteboardFileDownload(
					"whiteboard-drawing.svg",
					renderWhiteboardSceneToSvgMarkup(ctrl.readLiveVm().present),
					"image/svg+xml"
				)
			}
			onTriggerImport={() => importFileInputRef.current?.click()}
		/>
	)

	const canvasElement = (
		<WhiteboardCanvas
			surface={surface}
			background={vm.present.background}
			elements={allElements}
			view={vm.present.view}
			draftElementId={activeDraftId}
			selectedIds={vm.selectedIds}
			eraserTrailPathRef={ctrl.eraserTrailPathRef}
			viewportGroupRef={ctrl.viewportGroupRef}
			mathOverlayLayerRef={ctrl.mathOverlayLayerRef}
			containerRef={attachCanvasContainer}
			textComposerOverlay={isCanvas ? (textComposerElement ?? undefined) : undefined}
			onEditGeometryElement={(elementId) => onOpenGeometryBuilder(elementId)}
			onPointerDown={(event) => handleWhiteboardPointerDownEvent(ctrl, event)}
			onPointerMove={(event) => handleWhiteboardPointerMoveEvent(ctrl, event)}
			onPointerUp={(event) => handleWhiteboardPointerUpEvent(ctrl, event)}
			onPointerCancel={(event) => handleWhiteboardPointerCancelEvent(ctrl, event)}
		/>
	)

	const clearSpacePan = () => {
		ctrl.isSpacePressedRef.current = false
		ctrl.canvasContainerRef.current?.removeAttribute("data-space-pan")
	}

	return (
		<div
			ref={ctrl.whiteboardRootRef}
			role="region"
			aria-label={studioAriaLabel}
			tabIndex={-1}
			data-slot="stem-whiteboard"
			data-surface={surface}
			className={
				isCanvas
					? "relative h-full w-full overflow-hidden outline-none"
					: "flex flex-col gap-2.5 rounded border-2 border-border bg-card p-3 outline-none"
			}
			onKeyDown={(event) => handleWhiteboardKeyDownEvent(ctrl, event)}
			onKeyUp={(event) => {
				if (event.code === "Space" || event.key === " ") {
					clearSpacePan()
				}
			}}
			onBlur={clearSpacePan}
		>
			<input
				ref={importFileInputRef}
				type="file"
				accept=".json,application/json"
				data-slot="whiteboard-import-file-input"
				className="hidden"
				onChange={(event) => importWhiteboardFile(ctrl, event)}
			/>
			{isCanvas ? (
				<>
					{canvasElement}
					{toolbarElement}
				</>
			) : (
				<>
					{toolbarElement}
					<div className="relative">
						{textComposerElement}
						{canvasElement}
					</div>
				</>
			)}
			{geometryDialog !== null ? (
				<ErrorBoundary
					fallback={null}
					resetKey={`${geometryDialog.mode}:${geometryDialog.elementId ?? "new"}`}
				>
					<Suspense fallback={null}>
						<LazyWhiteboardGeometryBuilderDialog
							open
							onOpenChange={(open) => {
								if (!open) {
									onCloseGeometryBuilder()
								}
							}}
							mode={geometryDialog.mode}
							initialSpec={geometryDialog.initialSpec}
							copy={geometryCopy}
							onGenerateFromPrompt={generateGeometryFromPrompt}
							onApply={onApplyGeometry}
						/>
					</Suspense>
				</ErrorBoundary>
			) : null}
		</div>
	)
}

function StemWhiteboardBody({
	machine,
	resetKey,
	initialScene,
	onSceneChange,
	locale,
	surface
}: StemWhiteboardInnerProps & {
	readonly machine: StemWhiteboardMachineAtom
}) {
	const copy = MESSAGES[locale].whiteboard
	const studioCopy = MESSAGES[locale].studio
	const geometryCopy = MESSAGES[locale].geometryBuilder
	const isCanvas = surface === "canvas"
	const registry = useAhademyAtomRegistry()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult) ? machineResult.value.value : undefined
	const vm = deriveWhiteboardViewModel(rootSnapshot, initialScene)

	const nextSeqRef = useRef(1)
	const importAbortRef = useRef<AbortController | null>(null)
	const whiteboardRootRef = useRef<HTMLDivElement | null>(null)
	const importFileInputRef = useRef<HTMLInputElement | null>(null)
	const textInputRef = useRef<HTMLInputElement | null>(null)
	const canvasContainerRef = useRef<HTMLDivElement | null>(null)
	const canvasViewportSizeAtom = useMemo(() => createCanvasViewportSizeAtom(), [])
	const canvasViewportSize = useAtomValue(canvasViewportSizeAtom)
	const wheelCleanupRef = useRef<(() => void) | null>(null)
	const latestWheelHandlerRef = useRef<((event: WheelEvent) => void) | null>(null)
	const wheelPanRemainderRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
	const activePointerIdRef = useRef<number | null>(null)
	const isSpacePressedRef = useRef(false)
	const dragOriginRef = useRef<{ readonly x: number; readonly y: number } | null>(null)
	const viewportGroupRef = useRef<SVGGElement | null>(null)
	const mathOverlayLayerRef = useRef<HTMLDivElement | null>(null)
	const mathCaretRafRef = useRef<number | null>(null)
	const eraserTrailPathRef = useRef<SVGPathElement | null>(null)
	const panGestureRef = useRef<PanGestureState | null>(null)
	const moveTargetRef = useRef<MoveTargetState | null>(null)
	const eraseGestureRef = useRef<EraseGestureState | null>(null)

	const readLiveSnapshot = (): WhiteboardMachineSnapshotValue | undefined => {
		const res = registry.get(machine.result)
		return AsyncResult.isSuccess(res) ? res.value.value : rootSnapshot
	}

	const readLiveVm = (): WhiteboardViewModel =>
		deriveWhiteboardViewModel(readLiveSnapshot(), initialScene)

	const ctrl: WhiteboardController = {
		resetKey,
		isCanvas,
		vm,
		nextSeqRef,
		importAbortRef,
		whiteboardRootRef,
		textInputRef,
		canvasContainerRef,
		wheelPanRemainderRef,
		activePointerIdRef,
		isSpacePressedRef,
		dragOriginRef,
		viewportGroupRef,
		mathOverlayLayerRef,
		mathCaretRafRef,
		eraserTrailPathRef,
		panGestureRef,
		moveTargetRef,
		eraseGestureRef,
		readLiveSnapshot,
		readLiveVm,
		send,
		onSceneChange
	}

	useLayoutEffect(() => {
		latestWheelHandlerRef.current = (event: WheelEvent) => handleWhiteboardWheelEvent(ctrl, event)
	})

	const attachCanvasContainer = useCallback(
		(node: HTMLDivElement | null) =>
			attachWhiteboardCanvasNode(
				{
					wheelCleanupRef,
					mathCaretRafRef,
					canvasContainerRef,
					importAbortRef,
					registry,
					canvasViewportSizeAtom,
					latestWheelHandlerRef
				},
				node
			),
		[registry, canvasViewportSizeAtom]
	)

	const movingElementId =
		isMovingExistingDraftElement(vm) && vm.draftElement !== null ? vm.draftElement.id : null
	const { allElements, activeDraftId } = resolveVisibleWhiteboardElements(
		vm.present,
		vm.draftElement,
		movingElementId
	)

	const geometryDialogAtom = useMemo(
		() => Atom.make<WhiteboardGeometryDialogState | null>(null),
		[]
	)
	const geometryDialog = useAtomValue(geometryDialogAtom)
	const setGeometryDialog = useAtomSet(geometryDialogAtom)

	const selectedGeometryElement =
		vm.selectedIds.length === 1
			? (vm.present.elements.find(
					(el): el is WhiteboardGeometryElement =>
						el.id === vm.selectedIds[0] && el.type === "geometry"
				) ?? null)
			: null

	const openGeometryBuilder = (explicitElementId?: string) => {
		const liveVm = readLiveVm()
		const targetId =
			explicitElementId ?? (liveVm.selectedIds.length === 1 ? liveVm.selectedIds[0] : undefined)
		const target =
			targetId !== undefined
				? liveVm.present.elements.find(
						(el): el is WhiteboardGeometryElement => el.id === targetId && el.type === "geometry"
					)
				: undefined
		if (target !== undefined) {
			setGeometryDialog({
				mode: "edit",
				elementId: target.id,
				initialSpec: target.spec
			})
			return
		}
		setGeometryDialog({ mode: "insert" })
	}

	const handleApplyGeometry = (spec: GeometryBlockSpec) => {
		const liveVm = readLiveVm()
		if (geometryDialog?.elementId !== undefined) {
			const nextElements = liveVm.present.elements.map((el) =>
				el.id === geometryDialog.elementId && el.type === "geometry" ? { ...el, spec } : el
			)
			commitWhiteboardScene(ctrl, {
				...liveVm.present,
				elements: nextElements
			})
			send(StemWhiteboardEvents.SelectElements({ ids: [geometryDialog.elementId] }))
			setGeometryDialog(null)
			return
		}
		const center = getContainerCenterAnchor(canvasContainerRef) ?? {
			x: 240,
			y: 160
		}
		const zoom = liveVm.activeView.zoom || 1
		const sceneX = Math.round(((center.x - liveVm.activeView.x) / zoom) * 100) / 100
		const sceneY = Math.round(((center.y - liveVm.activeView.y) / zoom) * 100) / 100
		const dims = GeometryBlockSpec.match(spec, {
			"math-geometry": () => ({ width: 340, height: 238 }),
			"math-3d": () => ({ width: 320, height: 240 })
		})
		const { id: allocatedId, seq: allocatedSeq } = allocateWhiteboardElementId(
			liveVm.present.elements,
			resetKey,
			nextSeqRef
		)
		const nextElement: WhiteboardGeometryElement = {
			id: allocatedId,
			type: "geometry",
			x: Math.round((sceneX - dims.width / 2) * 100) / 100,
			y: Math.round((sceneY - dims.height / 2) * 100) / 100,
			width: dims.width,
			height: dims.height,
			angle: 0,
			stroke: liveVm.strokeColor,
			fill: "none",
			fillStyle: "hachure",
			strokeWidth: liveVm.strokeWidth,
			strokeStyle: "solid",
			roughness: 0,
			edges: "sharp",
			opacity: 100,
			seed: allocatedSeq * 17,
			spec
		}
		commitWhiteboardScene(ctrl, {
			...liveVm.present,
			elements: [...liveVm.present.elements, nextElement]
		})
		send(StemWhiteboardEvents.SelectTool({ tool: "select" }))
		send(StemWhiteboardEvents.SelectElements({ ids: [allocatedId] }))
		setGeometryDialog(null)
	}

	return (
		<StemWhiteboardSurface
			surface={surface}
			studioAriaLabel={studioCopy.tabWhiteboard}
			copy={copy}
			geometryCopy={geometryCopy}
			ctrl={ctrl}
			allElements={allElements}
			activeDraftId={activeDraftId}
			importFileInputRef={importFileInputRef}
			attachCanvasContainer={attachCanvasContainer}
			canvasViewportSize={canvasViewportSize}
			canEditSelectedGeometry={selectedGeometryElement !== null}
			geometryDialog={geometryDialog}
			onOpenGeometryBuilder={openGeometryBuilder}
			onCloseGeometryBuilder={() => setGeometryDialog(null)}
			onApplyGeometry={handleApplyGeometry}
		/>
	)
}

function StemWhiteboardContextBridge(props: StemWhiteboardInnerProps) {
	const machine = WhiteboardMachineContext.useMachine()
	return <StemWhiteboardBody {...props} machine={machine} />
}

export function StemWhiteboard({
	resetKey,
	initialScene,
	machineAtom,
	onSceneChange,
	locale = "vi",
	surface = "embedded"
}: StemWhiteboardProps) {
	const resolvedInitial = initialScene ?? emptyWhiteboardScene()
	if (machineAtom !== undefined) {
		return (
			<StemWhiteboardBody
				key={resetKey}
				machine={machineAtom}
				resetKey={resetKey}
				initialScene={resolvedInitial}
				onSceneChange={onSceneChange}
				locale={locale}
				surface={surface}
			/>
		)
	}
	return (
		<WhiteboardMachineContext.Provider key={resetKey} input={resolvedInitial}>
			<StemWhiteboardContextBridge
				resetKey={resetKey}
				initialScene={resolvedInitial}
				onSceneChange={onSceneChange}
				locale={locale}
				surface={surface}
			/>
		</WhiteboardMachineContext.Provider>
	)
}
