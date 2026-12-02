import {
	applyWhiteboardStrokeStyleToElements,
	applyWhiteboardZoom,
	createWhiteboardElementsMap,
	cycleWhiteboardBackground,
	DEFAULT_WHITEBOARD_STYLE,
	decodeWhiteboardImportPayload,
	emptyWhiteboardScene,
	encodeWhiteboardExportPayload,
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
	type WhiteboardScene,
	type WhiteboardStrokeStyle
} from "@ahademy/domain"
import { Button, hasRenderableMath, Input, StemMarkdownRenderer } from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import type { Machine } from "@typeonce/effect-machine"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import type { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import { X } from "lucide-react"
import { useCallback, useLayoutEffect, useRef } from "react"
import { MESSAGES } from "../../../i18n"
import { useAhademyAtomRegistry } from "../../../shared/atom-registry"
import { MachineAtoms } from "../../../shared/atom-runtime"
import {
	readFileTextEffect,
	runAbortableImportEffect
} from "../../../shared/file-import"
import { InlineMathQuickPicker } from "../../../shared/InlineMathQuickPicker"
import { insertSnippetAtInputCursor } from "../../../shared/input-cursor"
import { WhiteboardCanvas } from "./WhiteboardCanvas"
import { resolveFiniteWhiteboardView } from "./whiteboard-paths"
import { WhiteboardToolbar } from "./WhiteboardToolbar"

export type StemWhiteboardMachineAtom = AtomMachine.MachineAtom<
	Machine.Machine.Snapshot<
		Machine.Machine.States<typeof StemWhiteboardMachine>
	>,
	Machine.Machine.EventInput<
		Machine.Machine.InputEvent<typeof StemWhiteboardMachine>
	>,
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

const createStemWhiteboardMachineAtom = (
	input: WhiteboardScene
): StemWhiteboardMachineAtom => MachineAtoms.make(StemWhiteboardMachine, input)

export interface StemWhiteboardProps {
	readonly resetKey: string
	readonly initialScene?: WhiteboardScene | undefined
	readonly machineAtom?: StemWhiteboardMachineAtom | undefined
	readonly onSceneChange?: ((scene: WhiteboardScene) => void) | undefined
	readonly locale?: "vi" | "en" | undefined
	readonly surface?: StudyStudioSurface | undefined
}

const WhiteboardMachineContext = createMachineContext(
	({ input }: { readonly input: WhiteboardScene }) =>
		createStemWhiteboardMachineAtom(input)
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
	return (
		tag === "INPUT" ||
		tag === "TEXTAREA" ||
		tag === "SELECT" ||
		target.isContentEditable
	)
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

const formatEraserTrailD = (
	points: ReadonlyArray<readonly [number, number]>
): string => {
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

const capturePointerSafely = (
	target: SVGSVGElement,
	pointerId: number
): void => {
	if (typeof target.setPointerCapture !== "function") {
		return
	}
	try {
		target.setPointerCapture(pointerId)
	} catch {
		// Synthetic pointer events in tests do not register active pointer IDs.
	}
}

const releasePointerSafely = (
	target: SVGSVGElement,
	pointerId: number
): void => {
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

interface StemWhiteboardInnerProps {
	readonly resetKey: string
	readonly initialScene: WhiteboardScene
	readonly onSceneChange?: ((scene: WhiteboardScene) => void) | undefined
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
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
	const isCanvas = surface === "canvas"
	const registry = useAhademyAtomRegistry()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined

	const past = rootSnapshot?.past ?? []
	const present = rootSnapshot?.present ?? initialScene
	const future = rootSnapshot?.future ?? []
	const activeTool = rootSnapshot?.activeTool ?? "freedraw"
	const strokeColor = rootSnapshot?.strokeColor ?? DEFAULT_WHITEBOARD_STYLE.stroke
	const strokeWidth =
		rootSnapshot?.strokeWidth ?? DEFAULT_WHITEBOARD_STYLE.strokeWidth
	const strokeStyle =
		rootSnapshot?.strokeStyle ?? DEFAULT_WHITEBOARD_STYLE.strokeStyle
	const selectedIds = rootSnapshot?.selectedIds ?? []
	const draftElement = rootSnapshot?.draftElement ?? null
	const selectedSingleElement =
		selectedIds.length === 1
			? present.elements.find((el) => el.id === selectedIds[0])
			: undefined
	const displayedStrokeStyle: WhiteboardStrokeStyle =
		selectedSingleElement !== undefined && selectedSingleElement.type !== "text"
			? selectedSingleElement.strokeStyle
			: strokeStyle

	const nextSeqRef = useRef(1)
	const importAbortRef = useRef<AbortController | null>(null)
	const whiteboardRootRef = useRef<HTMLDivElement | null>(null)
	const importFileInputRef = useRef<HTMLInputElement | null>(null)
	const textInputRef = useRef<HTMLInputElement | null>(null)
	const canvasContainerRef = useRef<HTMLDivElement | null>(null)
	const canvasViewportSizeRef = useRef<{ width: number; height: number }>({
		width: 960,
		height: 640
	})
	const wheelCleanupRef = useRef<(() => void) | null>(null)
	const latestWheelHandlerRef = useRef<((event: WheelEvent) => void) | null>(
		null
	)
	const wheelPanRemainderRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
	const activePointerIdRef = useRef<number | null>(null)
	const isSpacePressedRef = useRef(false)
	const dragOriginRef = useRef<{ readonly x: number; readonly y: number } | null>(
		null
	)
	const viewportGroupRef = useRef<SVGGElement | null>(null)
	const mathOverlayLayerRef = useRef<HTMLDivElement | null>(null)
	const mathCaretRafRef = useRef<number | null>(null)
	const eraserTrailPathRef = useRef<SVGPathElement | null>(null)
	const panGestureRef = useRef<{
		readonly startClientX: number
		readonly startClientY: number
		readonly startViewX: number
		readonly startViewY: number
		readonly latestViewX: number
		readonly latestViewY: number
	} | null>(null)
	const moveTargetRef = useRef<{
		readonly elementId: string
		readonly startSceneX: number
		readonly startSceneY: number
		readonly origX: number
		readonly origY: number
	} | null>(null)
	const eraseGestureRef = useRef<{
		lastSceneX: number
		lastSceneY: number
		readonly hitIds: Set<string>
		readonly trailPoints: Array<readonly [number, number]>
	} | null>(null)

	const activeView = resolveFiniteWhiteboardView(present.view)

	const toScenePoint = (
		event: React.PointerEvent<SVGSVGElement>
	): { readonly x: number; readonly y: number } => {
		const local = toLocalPoint(event)
		const zoom = activeView.zoom || 1
		return {
			x: Math.round(((local.x - activeView.x) / zoom) * 100) / 100,
			y: Math.round(((local.y - activeView.y) / zoom) * 100) / 100
		}
	}

	const syncViewportTransform = (x: number, y: number, zoom: number) => {
		viewportGroupRef.current?.setAttribute(
			"transform",
			`translate(${x} ${y}) scale(${zoom})`
		)
		if (mathOverlayLayerRef.current !== null) {
			mathOverlayLayerRef.current.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`
		}
		syncGridPatternsOffset(viewportGroupRef.current, x, y)
	}

	const setElementDimmed = (elementId: string, dimmed: boolean) => {
		const group = viewportGroupRef.current
		if (group !== null) {
			for (const child of group.children) {
				if (child.getAttribute("data-whiteboard-element") === elementId) {
					if (child instanceof SVGElement) {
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
		}
		const overlayLayer = mathOverlayLayerRef.current
		if (overlayLayer !== null) {
			for (const child of overlayLayer.children) {
				if (child.getAttribute("data-whiteboard-element") === elementId) {
					if (child instanceof HTMLElement) {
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
		}
	}

	const clearEraseVisuals = (hitIds: ReadonlySet<string>) => {
		for (const id of hitIds) {
			setElementDimmed(id, false)
		}
		eraserTrailPathRef.current?.setAttribute("d", "")
	}

	const commitScene = (nextScene: WhiteboardScene) => {
		send(StemWhiteboardEvents.PushScene({ scene: nextScene }))
		onSceneChange?.(nextScene)
	}

	const handleSelectStrokeStyle = (nextStyle: WhiteboardStrokeStyle) => {
		const applied = applyWhiteboardStrokeStyleToElements(
			present,
			selectedIds,
			nextStyle
		)
		send(StemWhiteboardEvents.SelectStrokeStyle({ strokeStyle: nextStyle }))
		if (applied.changed) {
			onSceneChange?.(applied.scene)
		}
	}

	const handleCycleBackground = () => {
		const nextBackground = cycleWhiteboardBackground(present.background)
		const nextScene = setWhiteboardBackground(present, nextBackground)
		send(StemWhiteboardEvents.SetBackground({ background: nextBackground }))
		onSceneChange?.(nextScene)
	}

	const readLiveSnapshot = () => {
		const res = registry.get(machine.result)
		return AsyncResult.isSuccess(res) ? res.value.value : rootSnapshot
	}

	const getViewportCenterAnchor = ():
		| { readonly x: number; readonly y: number }
		| undefined => {
		const rect = canvasContainerRef.current?.getBoundingClientRect()
		if (rect === undefined || rect.width <= 0 || rect.height <= 0) {
			return undefined
		}
		return {
			x: rect.width / 2,
			y: rect.height / 2
		}
	}

	const handleAdjustZoom = (input: {
		readonly delta: number
		readonly factor?: number | undefined
		readonly anchor?: { readonly x: number; readonly y: number } | undefined
	}) => {
		const livePresent = readLiveSnapshot()?.present ?? present
		const liveView = livePresent.view ?? { x: 0, y: 0, zoom: 1 }
		const nextScene = applyWhiteboardZoom(livePresent, {
			delta: input.delta,
			...(input.factor !== undefined ? { factor: input.factor } : {}),
			...(input.anchor !== undefined
				? { anchorX: input.anchor.x, anchorY: input.anchor.y }
				: {})
		})
		if (
			nextScene.view?.zoom === liveView.zoom &&
			nextScene.view?.x === liveView.x &&
			nextScene.view?.y === liveView.y
		) {
			return
		}
		send(
			StemWhiteboardEvents.AdjustZoom({
				delta: input.delta,
				...(input.factor !== undefined ? { factor: input.factor } : {}),
				...(input.anchor !== undefined
					? { anchorX: input.anchor.x, anchorY: input.anchor.y }
					: {})
			})
		)
		const post = readLiveSnapshot()?.present ?? nextScene
		onSceneChange?.(post)
	}

	const handleResetView = () => {
		send(StemWhiteboardEvents.ResetView())
		const post = readLiveSnapshot()?.present ?? resetWhiteboardView(present)
		onSceneChange?.(post)
	}

	useLayoutEffect(() => {
		latestWheelHandlerRef.current = (event: WheelEvent) => {
			const container = canvasContainerRef.current
			if (container === null) {
				return
			}
			if (event.ctrlKey || event.metaKey) {
				event.preventDefault()
				const normalizedDeltaY = normalizeWheelDelta(
					event.deltaY,
					event.deltaMode
				)
				if (normalizedDeltaY === 0) {
					return
				}
				const clampedDeltaY = Math.max(-100, Math.min(100, normalizedDeltaY))
				const factor = Math.exp(-clampedDeltaY * 0.008)
				const rect = container.getBoundingClientRect()
				handleAdjustZoom({
					delta: 0,
					factor,
					anchor: {
						x: event.clientX - rect.left,
						y: event.clientY - rect.top
					}
				})
				return
			}

			if (!isCanvas) {
				return
			}
			event.preventDefault()
			const rawDeltaX = normalizeWheelDelta(event.deltaX, event.deltaMode)
			const rawDeltaY = normalizeWheelDelta(event.deltaY, event.deltaMode)
			const panDeltaX =
				event.shiftKey && rawDeltaX === 0 ? -rawDeltaY : -rawDeltaX
			const panDeltaY = event.shiftKey && rawDeltaX === 0 ? 0 : -rawDeltaY

			const accX = wheelPanRemainderRef.current.x + panDeltaX
			const accY = wheelPanRemainderRef.current.y + panDeltaY
			const stepX = Math.trunc(accX)
			const stepY = Math.trunc(accY)
			wheelPanRemainderRef.current = {
				x: accX - stepX,
				y: accY - stepY
			}
			if (stepX === 0 && stepY === 0) {
				return
			}
			const livePresent = readLiveSnapshot()?.present ?? present
			const liveView = livePresent.view ?? { x: 0, y: 0, zoom: 1 }
			const nextViewX = liveView.x + stepX
			const nextViewY = liveView.y + stepY
			send(StemWhiteboardEvents.PanViewport({ x: nextViewX, y: nextViewY }))
			const post =
				readLiveSnapshot()?.present ??
				panWhiteboardView(livePresent, nextViewX, nextViewY)
			onSceneChange?.(post)
		}
	})

	const attachCanvasContainer = useCallback((node: HTMLDivElement | null) => {
		wheelCleanupRef.current?.()
		wheelCleanupRef.current = null
		if (mathCaretRafRef.current !== null) {
			cancelAnimationFrame(mathCaretRafRef.current)
			mathCaretRafRef.current = null
		}
		canvasContainerRef.current = node
		if (node === null) {
			importAbortRef.current?.abort()
			importAbortRef.current = null
			return
		}
		const updateSize = () => {
			const rect = node.getBoundingClientRect()
			if (rect.width > 0 && rect.height > 0) {
				canvasViewportSizeRef.current = {
					width: rect.width,
					height: rect.height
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
			latestWheelHandlerRef.current?.(event)
		}
		node.addEventListener("wheel", onNativeWheel, { passive: false })
		wheelCleanupRef.current = () => {
			node.removeEventListener("wheel", onNativeWheel)
			resizeObserver?.disconnect()
		}
	}, [])

	const commitTextDraft = () => {
		if (draftElement !== null && draftElement.type === "text") {
			const trimmed = draftElement.text.trim()
			if (trimmed.length > 0) {
				commitScene({
					...present,
					elements: [
						...present.elements,
						{
							...draftElement,
							text: trimmed,
							width: Math.max(80, trimmed.length * 10)
						}
					]
				})
			} else {
				send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
			}
		}
	}

	const clearActiveGestureState = () => {
		activePointerIdRef.current = null
		moveTargetRef.current = null
		dragOriginRef.current = null
		if (eraseGestureRef.current !== null) {
			clearEraseVisuals(eraseGestureRef.current.hitIds)
			eraseGestureRef.current = null
		}
	}

	const allocateWhiteboardElementId = (): {
		readonly id: string
		readonly seq: number
	} => {
		const idPrefix = `wb-${resetKey}-`
		let maxExistingSeq = 0
		for (const el of present.elements) {
			if (el.id.startsWith(idPrefix)) {
				const parsedSeq = Number.parseInt(el.id.slice(idPrefix.length), 10)
				if (Number.isFinite(parsedSeq) && parsedSeq > maxExistingSeq) {
					maxExistingSeq = parsedSeq
				}
			} else {
				const legacyMatch = el.id.match(/^wb-(\d+)$/)
				if (legacyMatch !== null) {
					const parsedSeq = Number.parseInt(legacyMatch[1] ?? "0", 10)
					if (Number.isFinite(parsedSeq) && parsedSeq > maxExistingSeq) {
						maxExistingSeq = parsedSeq
					}
				}
			}
		}
		const seq = Math.max(nextSeqRef.current, maxExistingSeq + 1)
		nextSeqRef.current = seq + 1
		return { id: `${idPrefix}${seq}`, seq }
	}

	const handleUndo = () => {
		clearActiveGestureState()
		const currentSnapshot = readLiveSnapshot()
		const currentPast = currentSnapshot?.past ?? past
		const previous = currentPast[currentPast.length - 1]
		if (previous === undefined) {
			return
		}
		send(StemWhiteboardEvents.UndoScene())
		const postSnapshot = readLiveSnapshot()
		onSceneChange?.(
			postSnapshot !== undefined
				? postSnapshot.present
				: {
						...previous,
						view: present.view
					}
		)
	}

	const handleRedo = () => {
		clearActiveGestureState()
		const currentSnapshot = readLiveSnapshot()
		const currentFuture = currentSnapshot?.future ?? future
		const next = currentFuture[0]
		if (next === undefined) {
			return
		}
		send(StemWhiteboardEvents.RedoScene())
		const postSnapshot = readLiveSnapshot()
		onSceneChange?.(
			postSnapshot !== undefined
				? postSnapshot.present
				: {
						...next,
						view: present.view
					}
		)
	}

	const handleClear = () => {
		clearActiveGestureState()
		const cleared: WhiteboardScene = {
			...emptyWhiteboardScene(),
			background: present.background,
			view: present.view
		}
		send(StemWhiteboardEvents.ClearScene())
		onSceneChange?.(cleared)
	}

	const triggerFileDownload = (
		filename: string,
		content: string,
		mimeType: string
	) => {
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

	const handleExportJson = () => {
		const jsonPayload = encodeWhiteboardExportPayload({ scene: present })
		triggerFileDownload(
			"whiteboard-drawing.ahademy.json",
			jsonPayload,
			"application/json"
		)
	}

	const handleExportSvg = () => {
		const svgMarkup = renderWhiteboardSceneToSvgMarkup(present)
		triggerFileDownload("whiteboard-drawing.svg", svgMarkup, "image/svg+xml")
	}

	const handleImportFileChange = (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		const file = event.target.files?.[0]
		event.target.value = ""
		if (file === undefined) {
			return
		}
		importAbortRef.current?.abort()
		const controller = new AbortController()
		importAbortRef.current = controller
		runAbortableImportEffect(readFileTextEffect(file), controller.signal, {
			onSuccess: (rawText) => {
				const decoded = decodeWhiteboardImportPayload(rawText)
				if (decoded.ok) {
					commitScene(decoded.scene)
				}
			},
			onFailure: () => undefined,
			onDefect: () => undefined
		})
	}

	const isComposingNewText =
		draftElement !== null &&
		draftElement.type === "text" &&
		moveTargetRef.current === null

	const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (isEditableEventTarget(event.target)) {
			return
		}
		if (
			!event.metaKey &&
			!event.ctrlKey &&
			!event.altKey &&
			event.key.toLowerCase() === "d" &&
			!isComposingNewText
		) {
			event.preventDefault()
			handleSelectStrokeStyle(
				displayedStrokeStyle === "dashed" ? "solid" : "dashed"
			)
			return
		}
		if (event.code === "Space" || event.key === " ") {
			event.preventDefault()
			isSpacePressedRef.current = true
			canvasContainerRef.current?.setAttribute("data-space-pan", "true")
			return
		}
		if (event.key === "Escape") {
			if (eraseGestureRef.current !== null) {
				event.preventDefault()
				clearEraseVisuals(eraseGestureRef.current.hitIds)
				eraseGestureRef.current = null
				return
			}
			if (panGestureRef.current !== null) {
				event.preventDefault()
				const orig = panGestureRef.current
				panGestureRef.current = null
				syncViewportTransform(
					orig.startViewX,
					orig.startViewY,
					activeView.zoom || 1
				)
				return
			}
			if (draftElement !== null) {
				event.preventDefault()
				dragOriginRef.current = null
				moveTargetRef.current = null
				send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
			}
			return
		}
		if (event.metaKey || event.ctrlKey) {
			const lower = event.key.toLowerCase()
			if (lower === "z") {
				event.preventDefault()
				if (event.shiftKey) {
					handleRedo()
				} else {
					handleUndo()
				}
			} else if (lower === "y") {
				event.preventDefault()
				handleRedo()
			}
		}
	}

	const handleKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.code === "Space" || event.key === " ") {
			isSpacePressedRef.current = false
			canvasContainerRef.current?.removeAttribute("data-space-pan")
		}
	}

	const handleBlur = () => {
		isSpacePressedRef.current = false
		canvasContainerRef.current?.removeAttribute("data-space-pan")
	}

	const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
		if (
			activePointerIdRef.current !== null &&
			activePointerIdRef.current !== event.pointerId
		) {
			return
		}
		if (!isEditableEventTarget(event.target)) {
			whiteboardRootRef.current?.focus({ preventScroll: true })
		}
		activePointerIdRef.current = event.pointerId
		capturePointerSafely(event.currentTarget, event.pointerId)

		if (
			activeTool === "hand" ||
			isSpacePressedRef.current ||
			event.button === 1
		) {
			panGestureRef.current = {
				startClientX: event.clientX,
				startClientY: event.clientY,
				startViewX: activeView.x,
				startViewY: activeView.y,
				latestViewX: activeView.x,
				latestViewY: activeView.y
			}
			return
		}

		const pt = toScenePoint(event)
		const { id, seq } = allocateWhiteboardElementId()
		const elementsById = createWhiteboardElementsMap(present.elements)
		const hitMargin = 12 / (activeView.zoom || 1)

		if (activeTool === "select") {
			const hit = [...present.elements]
				.reverse()
				.find((el) =>
					hitTestWhiteboardElement(el, pt.x, pt.y, hitMargin, elementsById)
				)
			if (hit !== undefined) {
				let initialDragElement = hit
				if (
					hit.type === "arrow" &&
					(hit.startBinding != null || hit.endBinding != null)
				) {
					const geo = resolveWhiteboardArrowGeometry(hit, elementsById)
					const bakedDx =
						Math.round((geo.endPoint.x - geo.startPoint.x) * 100) / 100
					const bakedDy =
						Math.round((geo.endPoint.y - geo.startPoint.y) * 100) / 100
					initialDragElement = {
						...hit,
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
				moveTargetRef.current = {
					elementId: hit.id,
					startSceneX: pt.x,
					startSceneY: pt.y,
					origX: initialDragElement.x,
					origY: initialDragElement.y
				}
				send(StemWhiteboardEvents.UpdateDraft({ draft: initialDragElement }))
			} else if (selectedIds.length > 0) {
				send(StemWhiteboardEvents.SelectElements({ ids: [] }))
			}
			return
		}

		if (activeTool === "eraser") {
			const hitIds = new Set<string>()
			for (const el of present.elements) {
				if (hitTestWhiteboardElement(el, pt.x, pt.y, hitMargin, elementsById)) {
					hitIds.add(el.id)
					setElementDimmed(el.id, true)
				}
			}
			eraseGestureRef.current = {
				lastSceneX: pt.x,
				lastSceneY: pt.y,
				hitIds,
				trailPoints: [[pt.x, pt.y]]
			}
			eraserTrailPathRef.current?.setAttribute("d", "")
			return
		}

		if (activeTool === "text") {
			if (draftElement !== null && draftElement.type === "text") {
				commitTextDraft()
			}
			activePointerIdRef.current = null
			dragOriginRef.current = null
			moveTargetRef.current = null
			send(
				StemWhiteboardEvents.UpdateDraft({
					draft: {
						id,
						type: "text",
						x: pt.x,
						y: pt.y,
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
						seed: seq,
						text: "",
						fontSize: 18
					}
				})
			)
			return
		}

		if (activeTool === "freedraw") {
			const isRealStylus =
				(event.pointerType === "pen" && event.pressure > 0) ||
				(event.pressure > 0 && event.pressure !== 0.5 && event.pressure < 1)
			const initialPressure = isRealStylus ? event.pressure : 0.5
			dragOriginRef.current = pt
			send(
				StemWhiteboardEvents.UpdateDraft({
					draft: {
						id,
						type: "freedraw",
						x: pt.x,
						y: pt.y,
						width: 4,
						height: 4,
						angle: 0,
						stroke: strokeColor,
						fill: "none",
						fillStyle: "solid",
						strokeWidth,
						strokeStyle,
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

		if (
			activeTool === "rectangle" ||
			activeTool === "diamond" ||
			activeTool === "ellipse" ||
			activeTool === "line" ||
			activeTool === "arrow"
		) {
			dragOriginRef.current = pt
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
				send(
					StemWhiteboardEvents.UpdateDraft({
						draft: {
							...baseProps,
							type: activeTool,
							points: [
								[0, 0],
								[1, 1]
							],
							startArrowhead: null,
							endArrowhead: activeTool === "arrow" ? "arrow" : null
						}
					})
				)
			} else {
				send(
					StemWhiteboardEvents.UpdateDraft({
						draft: {
							...baseProps,
							type: activeTool
						}
					})
				)
			}
		}
	}

	const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
		if (
			activePointerIdRef.current !== null &&
			activePointerIdRef.current !== event.pointerId
		) {
			return
		}
		const panGesture = panGestureRef.current
		if (panGesture !== null) {
			const nextViewX = Math.round(
				panGesture.startViewX + (event.clientX - panGesture.startClientX)
			)
			const nextViewY = Math.round(
				panGesture.startViewY + (event.clientY - panGesture.startClientY)
			)
			panGestureRef.current = {
				...panGesture,
				latestViewX: nextViewX,
				latestViewY: nextViewY
			}
			syncViewportTransform(nextViewX, nextViewY, activeView.zoom || 1)
			return
		}

		const eraseGesture = eraseGestureRef.current
		if (eraseGesture !== null) {
			const pt = toScenePoint(event)
			const elementsById = createWhiteboardElementsMap(present.elements)
			const hitMargin = 12 / (activeView.zoom || 1)
			for (const el of present.elements) {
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
					setElementDimmed(el.id, true)
				}
			}
			eraseGesture.lastSceneX = pt.x
			eraseGesture.lastSceneY = pt.y
			eraseGesture.trailPoints.push([pt.x, pt.y])
			if (eraseGesture.trailPoints.length > MAX_ERASER_TRAIL_POINTS) {
				eraseGesture.trailPoints.shift()
			}
			eraserTrailPathRef.current?.setAttribute(
				"d",
				formatEraserTrailD(eraseGesture.trailPoints)
			)
			return
		}

		const moveTarget = moveTargetRef.current
		if (moveTarget !== null && draftElement !== null) {
			const pt = toScenePoint(event)
			send(
				StemWhiteboardEvents.UpdateDraft({
					draft: {
						...draftElement,
						x:
							Math.round(
								(moveTarget.origX + (pt.x - moveTarget.startSceneX)) * 100
							) / 100,
						y:
							Math.round(
								(moveTarget.origY + (pt.y - moveTarget.startSceneY)) * 100
							) / 100
					}
				})
			)
			return
		}

		const dragOrigin = dragOriginRef.current
		if (draftElement === null || dragOrigin === null) {
			return
		}
		const pt = toScenePoint(event)
		if (draftElement.type === "freedraw") {
			const dx = Math.round((pt.x - draftElement.x) * 100) / 100
			const dy = Math.round((pt.y - draftElement.y) * 100) / 100
			const nextPressure = draftElement.simulatePressure
				? 0.5
				: event.pressure || 0.5
			const nextPoints = [
				...draftElement.points,
				[dx, dy, nextPressure] as const
			]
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
			send(
				StemWhiteboardEvents.UpdateDraft({
					draft: {
						...draftElement,
						width: Math.max(4, Math.round((maxX - minX) * 100) / 100),
						height: Math.max(4, Math.round((maxY - minY) * 100) / 100),
						points: nextPoints
					}
				})
			)
			return
		}

		if (draftElement.type === "line" || draftElement.type === "arrow") {
			const dx = Math.round((pt.x - dragOrigin.x) * 100) / 100
			const dy = Math.round((pt.y - dragOrigin.y) * 100) / 100
			send(
				StemWhiteboardEvents.UpdateDraft({
					draft: {
						...draftElement,
						width: Math.max(2, Math.abs(dx)),
						height: Math.max(2, Math.abs(dy)),
						points: [
							[0, 0],
							[dx, dy]
						]
					}
				})
			)
			return
		}

		if (
			draftElement.type === "rectangle" ||
			draftElement.type === "diamond" ||
			draftElement.type === "ellipse"
		) {
			send(
				StemWhiteboardEvents.UpdateDraft({
					draft: {
						...draftElement,
						x: Math.min(dragOrigin.x, pt.x),
						y: Math.min(dragOrigin.y, pt.y),
						width: Math.max(4, Math.abs(pt.x - dragOrigin.x)),
						height: Math.max(4, Math.abs(pt.y - dragOrigin.y))
					}
				})
			)
		}
	}

	const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
		if (
			activePointerIdRef.current !== null &&
			activePointerIdRef.current !== event.pointerId
		) {
			return
		}
		activePointerIdRef.current = null
		releasePointerSafely(event.currentTarget, event.pointerId)

		const panGesture = panGestureRef.current
		if (panGesture !== null) {
			panGestureRef.current = null
			if (
				panGesture.latestViewX !== panGesture.startViewX ||
				panGesture.latestViewY !== panGesture.startViewY
			) {
				const nextScene = panWhiteboardView(
					present,
					panGesture.latestViewX,
					panGesture.latestViewY
				)
				send(
					StemWhiteboardEvents.PanViewport({
						x: panGesture.latestViewX,
						y: panGesture.latestViewY
					})
				)
				onSceneChange?.(nextScene)
			}
			return
		}

		const eraseGesture = eraseGestureRef.current
		if (eraseGesture !== null) {
			eraseGestureRef.current = null
			clearEraseVisuals(eraseGesture.hitIds)
			if (eraseGesture.hitIds.size > 0) {
				const { elements: remaining } = removeWhiteboardElementsWithBindingBake(
					present.elements,
					eraseGesture.hitIds
				)
				commitScene({ ...present, elements: remaining })
			}
			return
		}

		const moveTarget = moveTargetRef.current
		if (moveTarget !== null && draftElement !== null) {
			moveTargetRef.current = null
			send(StemWhiteboardEvents.SelectElements({ ids: [moveTarget.elementId] }))
			if (
				draftElement.x !== moveTarget.origX ||
				draftElement.y !== moveTarget.origY
			) {
				let committedElement = draftElement
				if (
					draftElement.type === "arrow" &&
					(draftElement.startBinding != null || draftElement.endBinding != null)
				) {
					const dragDx = draftElement.x - moveTarget.origX
					const dragDy = draftElement.y - moveTarget.origY
					const geo = resolveWhiteboardArrowGeometry(
						{
							...draftElement,
							x: moveTarget.origX,
							y: moveTarget.origY
						},
						createWhiteboardElementsMap(present.elements)
					)
					const bakedX = Math.round((geo.startPoint.x + dragDx) * 100) / 100
					const bakedY = Math.round((geo.startPoint.y + dragDy) * 100) / 100
					const bakedDx =
						Math.round((geo.endPoint.x - geo.startPoint.x) * 100) / 100
					const bakedDy =
						Math.round((geo.endPoint.y - geo.startPoint.y) * 100) / 100
					committedElement = {
						...draftElement,
						x: bakedX,
						y: bakedY,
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
				commitScene({
					...present,
					elements: present.elements.map((el) =>
						el.id === moveTarget.elementId ? committedElement : el
					)
				})
			} else {
				send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
			}
			return
		}

		if (draftElement !== null && draftElement.type === "text") {
			return
		}

		if (draftElement !== null) {
			commitScene({
				...present,
				elements: [...present.elements, draftElement]
			})
			dragOriginRef.current = null
		}
	}

	const handlePointerCancel = (event: React.PointerEvent<SVGSVGElement>) => {
		if (
			activePointerIdRef.current !== null &&
			activePointerIdRef.current !== event.pointerId
		) {
			return
		}
		activePointerIdRef.current = null
		releasePointerSafely(event.currentTarget, event.pointerId)

		if (panGestureRef.current !== null) {
			const orig = panGestureRef.current
			panGestureRef.current = null
			syncViewportTransform(
				orig.startViewX,
				orig.startViewY,
				activeView.zoom || 1
			)
		}

		if (eraseGestureRef.current !== null) {
			clearEraseVisuals(eraseGestureRef.current.hitIds)
			eraseGestureRef.current = null
		}

		if (moveTargetRef.current !== null || dragOriginRef.current !== null) {
			moveTargetRef.current = null
			dragOriginRef.current = null
			send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
		}
	}

	const movingElementId =
		moveTargetRef.current !== null && draftElement !== null
			? moveTargetRef.current.elementId
			: null
	const visiblePresentElements =
		movingElementId !== null
			? present.elements.filter((el) => el.id !== movingElementId)
			: present.elements
	const allElements =
		draftElement !== null
			? [...visiblePresentElements, draftElement]
			: visiblePresentElements
	const activeDraftId =
		draftElement !== null && moveTargetRef.current === null
			? draftElement.id
			: null

	const textComposerControls = isComposingNewText ? (
		<div className="flex min-w-0 flex-1 flex-col gap-1.5">
			<div className="flex items-center gap-1.5">
				<Input
					ref={textInputRef}
					data-slot="whiteboard-text-input"
					autoFocus
					className="min-w-0 flex-1"
					value={draftElement.text}
					placeholder={copy.textPlaceholder}
					onChange={(event) =>
						send(
							StemWhiteboardEvents.UpdateDraft({
								draft: {
									...draftElement,
									text: event.target.value
								}
							})
						)
					}
					onKeyDown={(event) => {
						if (event.key === "Enter") {
							event.preventDefault()
							commitTextDraft()
						} else if (event.key === "Escape") {
							event.preventDefault()
							send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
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
							(nextText) => {
								send(
									StemWhiteboardEvents.UpdateDraft({
										draft: {
											...draftElement,
											text: nextText
										}
									})
								)
							}
						)
					}}
				/>
				<Button
					type="button"
					size="xs"
					variant="default"
					className="shrink-0"
					data-slot="whiteboard-text-commit"
					onClick={commitTextDraft}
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
					onClick={() =>
						send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
					}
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
	) : null

	const canvasTextComposerOverlay =
		isCanvas && isComposingNewText
			? (() => {
					const pos = resolveWhiteboardTextOverlayPosition(
						draftElement,
						present.view,
						canvasViewportSizeRef.current
					)
					return (
						<div
							data-slot="whiteboard-text-composer"
							style={{ left: `${pos.left}px`, top: `${pos.top}px` }}
							className="absolute z-30 flex w-[19rem] items-center gap-1.5 rounded border-2 border-border bg-popover p-1.5 text-popover-foreground elevate"
						>
							{textComposerControls}
						</div>
					)
				})()
			: undefined

	const handleInsertMathLabel = () => {
		const center = getViewportCenterAnchor() ?? { x: 240, y: 160 }
		const zoom = activeView.zoom || 1
		const sceneX = Math.round(((center.x - activeView.x) / zoom) * 100) / 100
		const sceneY = Math.round(((center.y - activeView.y) / zoom) * 100) / 100
		moveTargetRef.current = null
		const { id: allocatedId, seq: allocatedSeq } = allocateWhiteboardElementId()
		send(StemWhiteboardEvents.SelectTool({ tool: "text" }))
		send(
			StemWhiteboardEvents.UpdateDraft({
				draft: {
					id: allocatedId,
					type: "text",
					x: sceneX,
					y: sceneY,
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
					seed: allocatedSeq * 17,
					text: "$x^2$",
					fontSize: 18
				}
			})
		)
		if (mathCaretRafRef.current !== null) {
			cancelAnimationFrame(mathCaretRafRef.current)
		}
		mathCaretRafRef.current = requestAnimationFrame(() => {
			mathCaretRafRef.current = null
			const target = textInputRef.current
			if (target !== null) {
				target.focus()
				target.setSelectionRange(1, 4)
			}
		})
	}

	const toolbar = (
		<WhiteboardToolbar
			copy={copy}
			surface={surface}
			activeTool={activeTool}
			strokeColor={strokeColor}
			strokeWidth={strokeWidth}
			strokeStyle={displayedStrokeStyle}
			background={present.background}
			zoom={activeView.zoom}
			canUndo={past.length > 0}
			canRedo={future.length > 0}
			onSelectTool={(tool) => {
				if (draftElement !== null && draftElement.type === "text") {
					commitTextDraft()
				} else if (draftElement !== null) {
					send(StemWhiteboardEvents.UpdateDraft({ draft: null }))
				}
				clearActiveGestureState()
				send(StemWhiteboardEvents.SelectTool({ tool }))
			}}
			onInsertMath={handleInsertMathLabel}
			onSelectColor={(color) =>
				send(StemWhiteboardEvents.SelectColor({ color }))
			}
			onSelectStrokeWidth={(width) =>
				send(StemWhiteboardEvents.SelectStrokeWidth({ width }))
			}
			onSelectStrokeStyle={handleSelectStrokeStyle}
			onCycleBackground={handleCycleBackground}
			onZoomIn={() =>
				handleAdjustZoom({
					delta: WHITEBOARD_ZOOM_STEP,
					anchor: getViewportCenterAnchor()
				})
			}
			onZoomOut={() =>
				handleAdjustZoom({
					delta: -WHITEBOARD_ZOOM_STEP,
					anchor: getViewportCenterAnchor()
				})
			}
			onResetView={handleResetView}
			onUndo={handleUndo}
			onRedo={handleRedo}
			onClear={handleClear}
			onExportJson={handleExportJson}
			onExportSvg={handleExportSvg}
			onTriggerImport={() => importFileInputRef.current?.click()}
		/>
	)

	if (isCanvas) {
		return (
			<div
				ref={whiteboardRootRef}
				role="region"
				aria-label={studioCopy.tabWhiteboard}
				tabIndex={-1}
				data-slot="stem-whiteboard"
				data-surface="canvas"
				className="relative h-full w-full overflow-hidden outline-none"
				onKeyDown={handleKeyDown}
				onKeyUp={handleKeyUp}
				onBlur={handleBlur}
			>
				<input
					ref={importFileInputRef}
					type="file"
					accept=".json,application/json"
					data-slot="whiteboard-import-file-input"
					className="hidden"
					onChange={handleImportFileChange}
				/>
				<WhiteboardCanvas
					surface="canvas"
					background={present.background}
					elements={allElements}
					view={present.view}
					draftElementId={activeDraftId}
					selectedIds={selectedIds}
					eraserTrailPathRef={eraserTrailPathRef}
					viewportGroupRef={viewportGroupRef}
					mathOverlayLayerRef={mathOverlayLayerRef}
					containerRef={attachCanvasContainer}
					textComposerOverlay={canvasTextComposerOverlay}
					onPointerDown={handlePointerDown}
					onPointerMove={handlePointerMove}
					onPointerUp={handlePointerUp}
					onPointerCancel={handlePointerCancel}
				/>
				{toolbar}
			</div>
		)
	}

	return (
		<div
			ref={whiteboardRootRef}
			role="region"
			aria-label={studioCopy.tabWhiteboard}
			tabIndex={-1}
			data-slot="stem-whiteboard"
			data-surface="embedded"
			className="flex flex-col gap-2.5 rounded border-2 border-border bg-card p-3 outline-none"
			onKeyDown={handleKeyDown}
			onKeyUp={handleKeyUp}
			onBlur={handleBlur}
		>
			<input
				ref={importFileInputRef}
				type="file"
				accept=".json,application/json"
				data-slot="whiteboard-import-file-input"
				className="hidden"
				onChange={handleImportFileChange}
			/>
			{toolbar}

			<div className="relative">
				{isComposingNewText ? (
					<div
						data-slot="whiteboard-text-composer"
						className="absolute top-2 right-2 left-2 z-30 flex items-center gap-2 rounded border-2 border-border bg-popover p-2 text-popover-foreground elevate"
					>
						{textComposerControls}
					</div>
				) : null}

				<WhiteboardCanvas
					surface="embedded"
					background={present.background}
					elements={allElements}
					view={present.view}
					draftElementId={activeDraftId}
					selectedIds={selectedIds}
					eraserTrailPathRef={eraserTrailPathRef}
					viewportGroupRef={viewportGroupRef}
					mathOverlayLayerRef={mathOverlayLayerRef}
					containerRef={attachCanvasContainer}
					onPointerDown={handlePointerDown}
					onPointerMove={handlePointerMove}
					onPointerUp={handlePointerUp}
					onPointerCancel={handlePointerCancel}
				/>
			</div>
		</div>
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
