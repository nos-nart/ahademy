import {
	applyWhiteboardZoom,
	cycleWhiteboardBackground,
	DEFAULT_WHITEBOARD_STYLE,
	decodeWhiteboardImportPayload,
	emptyWhiteboardScene,
	encodeWhiteboardExportPayload,
	panWhiteboardView,
	redoWhiteboardHistory,
	renderWhiteboardSceneToSvgMarkup,
	resetWhiteboardView,
	resolveWhiteboardTextOverlayPosition,
	setWhiteboardBackground,
	StemWhiteboardEvents,
	StemWhiteboardMachine,
	type StudyStudioSurface,
	undoWhiteboardHistory,
	WHITEBOARD_ZOOM_STEP,
	type WhiteboardScene
} from "@ahademy/domain"
import { Button, Input } from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import { X } from "lucide-react"
import { useRef } from "react"
import { WhiteboardCanvas } from "./WhiteboardCanvas"
import { WhiteboardToolbar } from "./WhiteboardToolbar"
import { WHITEBOARD_COPY } from "./whiteboard-paths"

export interface StemWhiteboardProps {
	readonly resetKey: string
	readonly initialScene?: WhiteboardScene | undefined
	readonly onSceneChange?: ((scene: WhiteboardScene) => void) | undefined
	readonly locale?: "vi" | "en" | undefined
	readonly surface?: StudyStudioSurface | undefined
}

const WhiteboardMachineContext = createMachineContext(
	({ input }: { readonly input: WhiteboardScene }) =>
		AtomMachine.make(StemWhiteboardMachine, input)
)

const toLocalPoint = (
	event: React.PointerEvent<SVGSVGElement>
): { readonly x: number; readonly y: number } => {
	const rect = event.currentTarget.getBoundingClientRect()
	return {
		x: Math.round(event.clientX - rect.left),
		y: Math.round(event.clientY - rect.top)
	}
}

function StemWhiteboardBody({
	resetKey,
	initialScene,
	onSceneChange,
	locale,
	surface
}: {
	readonly resetKey: string
	readonly initialScene: WhiteboardScene
	readonly onSceneChange?: ((scene: WhiteboardScene) => void) | undefined
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
}) {
	const copy = WHITEBOARD_COPY[locale]
	const isCanvas = surface === "canvas"
	const machine = WhiteboardMachineContext.useMachine()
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
	const draftElement = rootSnapshot?.draftElement ?? null

	const nextSeqRef = useRef(1)
	const importFileInputRef = useRef<HTMLInputElement | null>(null)
	const canvasContainerRef = useRef<HTMLDivElement | null>(null)
	const dragOriginRef = useRef<{ readonly x: number; readonly y: number } | null>(
		null
	)
	const viewportGroupRef = useRef<SVGGElement | null>(null)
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

	const activeView = present.view ?? { x: 0, y: 0, zoom: 1 }

	const toScenePoint = (
		event: React.PointerEvent<SVGSVGElement>
	): { readonly x: number; readonly y: number } => {
		const local = toLocalPoint(event)
		const zoom = activeView.zoom || 1
		return {
			x: Math.round((local.x - activeView.x) / zoom),
			y: Math.round((local.y - activeView.y) / zoom)
		}
	}

	const commitScene = (nextScene: WhiteboardScene) => {
		send(StemWhiteboardEvents.PushScene({ scene: nextScene }))
		onSceneChange?.(nextScene)
	}

	const handleCycleBackground = () => {
		const nextBackground = cycleWhiteboardBackground(present.background)
		const nextScene = setWhiteboardBackground(present, nextBackground)
		send(StemWhiteboardEvents.SetBackground({ background: nextBackground }))
		onSceneChange?.(nextScene)
	}

	const handleAdjustZoom = (
		delta: number,
		anchor?: { readonly x: number; readonly y: number }
	) => {
		const nextScene = applyWhiteboardZoom(present, {
			delta,
			...(anchor !== undefined ? { anchorX: anchor.x, anchorY: anchor.y } : {})
		})
		send(
			StemWhiteboardEvents.AdjustZoom({
				delta,
				...(anchor !== undefined
					? { anchorX: anchor.x, anchorY: anchor.y }
					: {})
			})
		)
		onSceneChange?.(nextScene)
	}

	const handleResetView = () => {
		const nextScene = resetWhiteboardView(present)
		send(StemWhiteboardEvents.ResetView())
		onSceneChange?.(nextScene)
	}

	const handleCanvasWheel = (event: React.WheelEvent<HTMLDivElement>) => {
		if (!isCanvas || (!event.ctrlKey && !event.metaKey)) {
			return
		}
		event.preventDefault()
		const rect = event.currentTarget.getBoundingClientRect()
		handleAdjustZoom(
			event.deltaY < 0 ? WHITEBOARD_ZOOM_STEP : -WHITEBOARD_ZOOM_STEP,
			{
				x: Math.round(event.clientX - rect.left),
				y: Math.round(event.clientY - rect.top)
			}
		)
	}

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

	const handleUndo = () => {
		const next = undoWhiteboardHistory({ past, present, future })
		send(StemWhiteboardEvents.UndoScene())
		onSceneChange?.(next.present)
	}

	const handleRedo = () => {
		const next = redoWhiteboardHistory({ past, present, future })
		send(StemWhiteboardEvents.RedoScene())
		onSceneChange?.(next.present)
	}

	const handleClear = () => {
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
		void file.text().then((rawText) => {
			const decoded = decodeWhiteboardImportPayload(rawText)
			if (decoded.ok) {
				commitScene(decoded.scene)
			}
		})
	}

	const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
		if (activeTool === "hand") {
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
		const seq = nextSeqRef.current
		nextSeqRef.current = seq + 1
		const id = `wb-${resetKey}-${seq}`

		if (activeTool === "select") {
			const hit = [...present.elements].reverse().find((el) => {
				const insideX = pt.x >= el.x - 12 && pt.x <= el.x + el.width + 12
				const insideY = pt.y >= el.y - 12 && pt.y <= el.y + el.height + 12
				return insideX && insideY
			})
			if (hit !== undefined) {
				moveTargetRef.current = {
					elementId: hit.id,
					startSceneX: pt.x,
					startSceneY: pt.y,
					origX: hit.x,
					origY: hit.y
				}
				send(StemWhiteboardEvents.UpdateDraft({ draft: hit }))
			}
			return
		}

		if (activeTool === "eraser") {
			const remaining = present.elements.filter((el) => {
				const insideX = pt.x >= el.x - 12 && pt.x <= el.x + el.width + 12
				const insideY = pt.y >= el.y - 12 && pt.y <= el.y + el.height + 12
				return !(insideX && insideY)
			})
			if (remaining.length !== present.elements.length) {
				commitScene({ ...present, elements: remaining })
			}
			return
		}

		if (activeTool === "text") {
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
						strokeStyle: "solid",
						roughness: 1,
						edges: "round",
						opacity: 100,
						seed: seq,
						points: [[0, 0, event.pressure || 0.5]],
						simulatePressure: true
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
				strokeStyle: "solid" as const,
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
			viewportGroupRef.current?.setAttribute(
				"transform",
				`translate(${nextViewX} ${nextViewY}) scale(${activeView.zoom || 1})`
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
						x: moveTarget.origX + (pt.x - moveTarget.startSceneX),
						y: moveTarget.origY + (pt.y - moveTarget.startSceneY)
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
			const dx = pt.x - draftElement.x
			const dy = pt.y - draftElement.y
			send(
				StemWhiteboardEvents.UpdateDraft({
					draft: {
						...draftElement,
						width: Math.max(draftElement.width, Math.abs(dx)),
						height: Math.max(draftElement.height, Math.abs(dy)),
						points: [
							...draftElement.points,
							[dx, dy, event.pressure || 0.5] as const
						]
					}
				})
			)
			return
		}

		if (draftElement.type === "line" || draftElement.type === "arrow") {
			const dx = pt.x - dragOrigin.x
			const dy = pt.y - dragOrigin.y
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

	const handlePointerUp = () => {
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

		const moveTarget = moveTargetRef.current
		if (moveTarget !== null && draftElement !== null) {
			moveTargetRef.current = null
			commitScene({
				...present,
				elements: present.elements.map((el) =>
					el.id === moveTarget.elementId ? draftElement : el
				)
			})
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
	const isComposingNewText =
		draftElement !== null &&
		draftElement.type === "text" &&
		moveTargetRef.current === null

	const textComposerControls = isComposingNewText ? (
		<>
			<Input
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
		</>
	) : null

	const canvasTextComposerOverlay =
		isCanvas && isComposingNewText
			? (() => {
					const rect = canvasContainerRef.current?.getBoundingClientRect()
					const pos = resolveWhiteboardTextOverlayPosition(
						draftElement,
						present.view,
						{
							width: rect?.width ?? 960,
							height: rect?.height ?? 640
						}
					)
					return (
						<div
							data-slot="whiteboard-text-composer"
							style={{ left: `${pos.left}px`, top: `${pos.top}px` }}
							className="absolute z-30 flex w-[19rem] items-center gap-1.5 rounded-xl border border-border/90 bg-card/95 p-1.5 shadow-xl backdrop-blur-md"
						>
							{textComposerControls}
						</div>
					)
				})()
			: undefined

	const toolbar = (
		<WhiteboardToolbar
			copy={copy}
			surface={surface}
			activeTool={activeTool}
			strokeColor={strokeColor}
			strokeWidth={strokeWidth}
			background={present.background}
			zoom={activeView.zoom}
			canUndo={past.length > 0}
			canRedo={future.length > 0}
			onSelectTool={(tool) => {
				moveTargetRef.current = null
				send(StemWhiteboardEvents.SelectTool({ tool }))
			}}
			onSelectColor={(color) =>
				send(StemWhiteboardEvents.SelectColor({ color }))
			}
			onSelectStrokeWidth={(width) =>
				send(StemWhiteboardEvents.SelectStrokeWidth({ width }))
			}
			onCycleBackground={handleCycleBackground}
			onZoomIn={() => handleAdjustZoom(WHITEBOARD_ZOOM_STEP)}
			onZoomOut={() => handleAdjustZoom(-WHITEBOARD_ZOOM_STEP)}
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
				data-slot="stem-whiteboard"
				data-surface="canvas"
				className="relative h-full w-full overflow-hidden"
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
					viewportGroupRef={viewportGroupRef}
					canvasContainerRef={canvasContainerRef}
					textComposerOverlay={canvasTextComposerOverlay}
					onPointerDown={handlePointerDown}
					onPointerMove={handlePointerMove}
					onPointerUp={handlePointerUp}
					onWheel={handleCanvasWheel}
				/>
				{toolbar}
			</div>
		)
	}

	return (
		<div
			data-slot="stem-whiteboard"
			data-surface="embedded"
			className="flex flex-col gap-2.5 rounded border-2 border-border bg-card p-3"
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

			{isComposingNewText ? (
				<div
					data-slot="whiteboard-text-composer"
					className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 p-2"
				>
					{textComposerControls}
				</div>
			) : null}

			<WhiteboardCanvas
				surface="embedded"
				background={present.background}
				elements={allElements}
				view={present.view}
				viewportGroupRef={viewportGroupRef}
				canvasContainerRef={canvasContainerRef}
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={handlePointerUp}
			/>
		</div>
	)
}

export function StemWhiteboard({
	resetKey,
	initialScene,
	onSceneChange,
	locale = "vi",
	surface = "embedded"
}: StemWhiteboardProps) {
	const resolvedInitial = initialScene ?? emptyWhiteboardScene()
	return (
		<WhiteboardMachineContext.Provider key={resetKey} input={resolvedInitial}>
			<StemWhiteboardBody
				resetKey={resetKey}
				initialScene={resolvedInitial}
				onSceneChange={onSceneChange}
				locale={locale}
				surface={surface}
			/>
		</WhiteboardMachineContext.Provider>
	)
}
