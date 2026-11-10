import {
	DEFAULT_WHITEBOARD_STYLE,
	emptyWhiteboardScene,
	redoWhiteboardHistory,
	StemWhiteboardEvents,
	StemWhiteboardMachine,
	undoWhiteboardHistory,
	type WhiteboardElement,
	type WhiteboardScene
} from "@ahademy/domain"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import { useRef } from "react"
import { WhiteboardCanvas } from "./WhiteboardCanvas"
import { WhiteboardToolbar } from "./WhiteboardToolbar"
import { WHITEBOARD_COPY } from "./whiteboard-paths"

export interface StemWhiteboardProps {
	readonly resetKey: string
	readonly initialScene?: WhiteboardScene | undefined
	readonly onSceneChange?: ((scene: WhiteboardScene) => void) | undefined
	readonly locale?: "vi" | "en" | undefined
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
	locale
}: {
	readonly resetKey: string
	readonly initialScene: WhiteboardScene
	readonly onSceneChange?: ((scene: WhiteboardScene) => void) | undefined
	readonly locale: "vi" | "en"
}) {
	const copy = WHITEBOARD_COPY[locale]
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
	const dragOriginRef = useRef<{ readonly x: number; readonly y: number } | null>(
		null
	)

	const commitScene = (nextScene: WhiteboardScene) => {
		send(StemWhiteboardEvents.PushScene({ scene: nextScene }))
		onSceneChange?.(nextScene)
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
		const cleared = emptyWhiteboardScene()
		send(StemWhiteboardEvents.ClearScene())
		onSceneChange?.(cleared)
	}

	const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
		const pt = toLocalPoint(event)
		const seq = nextSeqRef.current
		nextSeqRef.current = seq + 1
		const id = `wb-${resetKey}-${seq}`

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
			const textEl: WhiteboardElement = {
				id,
				type: "text",
				x: pt.x,
				y: pt.y,
				width: 120,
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
				text: "F = ma",
				fontSize: 18
			}
			commitScene({
				...present,
				elements: [...present.elements, textEl]
			})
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
		const dragOrigin = dragOriginRef.current
		if (draftElement === null || dragOrigin === null) {
			return
		}
		const pt = toLocalPoint(event)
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
		if (draftElement !== null) {
			commitScene({
				...present,
				elements: [...present.elements, draftElement]
			})
			dragOriginRef.current = null
		}
	}

	const allElements =
		draftElement !== null
			? [...present.elements, draftElement]
			: present.elements

	return (
		<div
			data-slot="stem-whiteboard"
			className="flex flex-col gap-2.5 rounded-xl border-2 border-border bg-card p-3"
		>
			<WhiteboardToolbar
				copy={copy}
				activeTool={activeTool}
				strokeColor={strokeColor}
				strokeWidth={strokeWidth}
				canUndo={past.length > 0}
				canRedo={future.length > 0}
				onSelectTool={(tool) => send(StemWhiteboardEvents.SelectTool({ tool }))}
				onSelectColor={(color) =>
					send(StemWhiteboardEvents.SelectColor({ color }))
				}
				onSelectStrokeWidth={(width) =>
					send(StemWhiteboardEvents.SelectStrokeWidth({ width }))
				}
				onUndo={handleUndo}
				onRedo={handleRedo}
				onClear={handleClear}
			/>

			<WhiteboardCanvas
				background={present.background}
				elements={allElements}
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
	locale = "vi"
}: StemWhiteboardProps) {
	const resolvedInitial = initialScene ?? emptyWhiteboardScene()
	return (
		<WhiteboardMachineContext.Provider key={resetKey} input={resolvedInitial}>
			<StemWhiteboardBody
				resetKey={resetKey}
				initialScene={resolvedInitial}
				onSceneChange={onSceneChange}
				locale={locale}
			/>
		</WhiteboardMachineContext.Provider>
	)
}
