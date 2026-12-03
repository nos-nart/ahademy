"use client"

import {
	buildMindMapBezierPath,
	collectShiftDragSubtreeNodeIds,
	MIND_MAP_GRID_STEP,
	MIND_MAP_NODE_HEIGHT,
	MIND_MAP_TOGGLE_SIZE,
	type MindMapEdge,
	type MindMapLayout,
	type MindMapNode,
	type MindMapNodeEditDraft,
	type PlacedMindMapNode,
	snapMindMapPosition,
	type StudyStudioSurface,
	validateMindMapCrossLink
} from "@ahademy/domain"
import {
	type ConnectDraft,
	type ConnectMessage,
	connectMessage,
	createChange,
	createConnect,
	createMove,
	createViewport,
	definePrimitive,
	type MoveDraft,
	type MovePoint,
	type Viewport
} from "@ui-sdk/core"
import {
	ChevronLeft,
	ChevronRight,
	LayoutGrid,
	Pencil,
	Plus,
	Scan,
	Trash2,
	ZoomIn,
	ZoomOut
} from "lucide-react"
import * as React from "react"
import { cn, toSvgSafeId } from "../lib/utils"
import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { Input } from "./input"
import {
	mergeUiSdkPartProps,
	type UiSdkExportedPrimitive,
	useIsomorphicLayoutEffect,
	useMergedUiSdkRef,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"

export interface NodeFlowCanvasCopy {
	readonly zoomIn: string
	readonly zoomOut: string
	readonly resetView: string
	readonly fitToScreen: string
	readonly tidyLayout: string
	readonly shortcutHint: string
	readonly nodeRoleDescription: string
	readonly nodeAriaLabel: (title: string, connectionCount: number) => string
	readonly portInAria: (title: string) => string
	readonly portOutAria: (title: string) => string
	readonly crossLinkAria: (
		fromTitle: string,
		toTitle: string,
		label?: string | undefined
	) => string
	readonly connectMessage: (
		message: ConnectMessage,
		label: (portKey: string) => string
	) => string
	readonly expandBranch: string
	readonly collapseBranch: string
	readonly addChild: string
	readonly addChildShortcut: string
	readonly editNode: string
	readonly deleteNode: string
	readonly labelPlaceholder: string
}

export interface NodeFlowCanvasProps {
	readonly root: MindMapNode
	readonly layout: MindMapLayout
	readonly expandedIds: ReadonlySet<string>
	readonly selectedNodeId: string
	readonly selectedCrossLinkId: string | null
	readonly editingDraft: MindMapNodeEditDraft | null
	readonly surface: StudyStudioSurface
	readonly hasManualPositions: boolean
	readonly formattedLabels: ReadonlyMap<string, string>
	readonly copy: NodeFlowCanvasCopy
	readonly topOverlay?: React.ReactNode | undefined
	readonly onSelectNode: (nodeId: string) => void
	readonly onSelectCrossLink: (linkId: string | null) => void
	readonly onToggleBranch: (nodeId: string) => void
	readonly onMoveNodes: (
		moves: ReadonlyArray<{
			readonly nodeId: string
			readonly x: number
			readonly y: number
		}>
	) => void
	readonly onTidyLayout: () => void
	readonly onAddCrossLink: (fromNodeId: string, toNodeId: string) => void
	readonly onStartEditNode: (nodeId: string) => void
	readonly onUpdateEditingDraftLabel: (label: string) => void
	readonly onCommitEditingDraft: () => void
	readonly onCancelEditingDraft: () => void
	readonly onCommitAndAddChild: (parentId: string) => void
	readonly onAddChildBlock: (parentId: string) => void
	readonly onDeleteNode: (nodeId: string) => void
	readonly className?: string | undefined
}

export interface NodeFlowPrimitiveOptions {
	readonly positions?: Record<string, MovePoint> | undefined
	readonly defaultPositions?: Record<string, MovePoint> | undefined
	readonly onPositionsChange?:
		| ((positions: Record<string, MovePoint>) => void)
		| undefined
	readonly canConnectPort: (fromPortKey: string, toPortKey: string) => boolean
	readonly getSubtreeIds: (nodeId: string) => string[]
	readonly labelForNode: (nodeId: string) => string
	readonly labelForPort: (portKey: string) => string
	readonly formatConnectAnnouncement: (
		message: ConnectMessage,
		label: (portKey: string) => string
	) => string
	readonly onMoveNodes: (
		moves: ReadonlyArray<{
			readonly nodeId: string
			readonly x: number
			readonly y: number
		}>
	) => void
	readonly onAddCrossLink: (fromNodeId: string, toNodeId: string) => void
	readonly onSelectNode: (nodeId: string) => void
	readonly isEditingNode: (nodeId: string) => boolean
}

export interface NodeFlowPrimitiveState {
	viewport: Viewport
	positions: Record<string, MovePoint>
	moveDraft: MoveDraft | null
	connectDraft: ConnectDraft | null
	liveAnnouncement: string
}

const DEPTH_BADGE_CLASSES = [
	"border-primary-border bg-primary/15 text-foreground font-bold",
	"border-sky-600/50 bg-sky-500/12 text-foreground font-semibold",
	"border-emerald-600/50 bg-emerald-500/12 text-foreground",
	"border-amber-600/50 bg-amber-500/12 text-foreground"
] as const

const PORT_IN_PREFIX = "in:"
const PORT_OUT_PREFIX = "out:"

function extractPortNodeId(portKey: string, prefix: string): string | null {
	return portKey.startsWith(prefix) ? portKey.slice(prefix.length) : null
}

function buildAllNodePositions(
	root: MindMapNode,
	layout: MindMapLayout
): Record<string, MovePoint> {
	const map: Record<string, MovePoint> = {}
	for (const placed of layout.nodes) {
		map[placed.node.id] = { x: placed.x, y: placed.y }
	}
	const visitHiddenPositioned = (node: MindMapNode): void => {
		if (map[node.id] === undefined && node.position !== undefined) {
			map[node.id] = { x: node.position.x, y: node.position.y }
		}
		for (const child of node.children) {
			visitHiddenPositioned(child)
		}
	}
	visitHiddenPositioned(root)
	return map
}

function countNodeConnections(root: MindMapNode): ReadonlyMap<string, number> {
	const counts = new Map<string, number>()
	const increment = (id: string): void => {
		counts.set(id, (counts.get(id) ?? 0) + 1)
	}
	const visitTree = (node: MindMapNode): void => {
		for (const child of node.children) {
			increment(node.id)
			increment(child.id)
			visitTree(child)
		}
	}
	visitTree(root)
	for (const link of root.crossLinks ?? []) {
		increment(link.fromNodeId)
		increment(link.toNodeId)
	}
	return counts
}

function getPlacedRightPortX(placed: PlacedMindMapNode): number {
	return (
		placed.x +
		placed.width +
		(placed.node.children.length > 0 ? MIND_MAP_TOGGLE_SIZE + 8 : 0)
	)
}

function isInteractiveCanvasTarget(target: EventTarget | null): boolean {
	if (!(target instanceof Element)) {
		return false
	}
	return (
		target.closest(
			'[data-flow-interactive="true"], button, input, textarea, [role="button"], [data-port]'
		) !== null
	)
}

const internalNodeFlowCanvasPrimitive = definePrimitive({
	name: "node-flow-canvas",
	options: {
		positions: "value",
		defaultPositions: "value",
		onPositionsChange: "callback",
		canConnectPort: "callback",
		getSubtreeIds: "callback",
		labelForNode: "callback",
		labelForPort: "callback",
		formatConnectAnnouncement: "callback",
		onMoveNodes: "callback",
		onAddCrossLink: "callback",
		onSelectNode: "callback",
		isEditingNode: "callback"
	},
	controlled: ["positions"],
	state: (options: NodeFlowPrimitiveOptions): NodeFlowPrimitiveState => ({
		viewport: { x: 16, y: 72, zoom: 1 },
		positions: options.positions ?? options.defaultPositions ?? {},
		moveDraft: null,
		connectDraft: null,
		liveAnnouncement: ""
	}),
	sync: (options) => ({
		...(options.positions !== undefined ? { positions: options.positions } : {})
	}),
	api: (context) => {
		const change = createChange(context)
		let surfaceElement: HTMLElement | null = null
		let shiftGroupActive = false
		let activeDraggedNodeId: string | null = null
		let cleanupMoveListeners: (() => void) | null = null

		const clearMoveContext = (): void => {
			activeDraggedNodeId = null
			shiftGroupActive = false
			cleanupMoveListeners?.()
			cleanupMoveListeners = null
		}

		const armMoveContextCleanup = (doc: Document | null): void => {
			cleanupMoveListeners?.()
			cleanupMoveListeners = null
			if (doc === null) {
				return
			}
			const onDone = (): void => {
				clearMoveContext()
			}
			doc.addEventListener("pointerup", onDone)
			doc.addEventListener("pointercancel", onDone)
			cleanupMoveListeners = () => {
				doc.removeEventListener("pointerup", onDone)
				doc.removeEventListener("pointercancel", onDone)
			}
		}

		const resolveGridDelta = (
			prevCoord: number,
			nextCoord: number,
			snappedPrevCoord: number,
			targetCoord: number
		): number => {
			if (nextCoord === prevCoord) {
				return 0
			}
			return targetCoord - snappedPrevCoord
		}

		const viewport = createViewport<NodeFlowPrimitiveState>(context, {
			key: "viewport",
			surface: () => surfaceElement,
			minZoom: () => 0.4,
			maxZoom: () => 2.2,
			set: (nextViewport, details) =>
				change("viewport", nextViewport, {
					reason: details.reason,
					...(details.event !== undefined ? { event: details.event } : {})
				})
		})

		const move = createMove<NodeFlowPrimitiveState>(context, {
			key: "positions",
			draft: "moveDraft",
			step: () => MIND_MAP_GRID_STEP,
			largeStep: () => MIND_MAP_GRID_STEP,
			scale: () => viewport.get().zoom,
			group: (key) =>
				shiftGroupActive ? context.options().getSubtreeIds(key) : [key],
			disabled: (key) => context.options().isEditingNode(key),
			label: (key) => context.options().labelForNode(key),
			set: (nextPositions, details) => {
				const currentDraggedNodeId = activeDraggedNodeId
				const currentShiftGroupActive = shiftGroupActive
				activeDraggedNodeId = null
				shiftGroupActive = false
				const prevPositions = context.store.get().positions
				const movedKeys: Array<string> = []
				for (const [nodeId, nextPt] of Object.entries(nextPositions)) {
					const prevPt = prevPositions[nodeId]
					if (
						prevPt === undefined ||
						prevPt.x !== nextPt.x ||
						prevPt.y !== nextPt.y
					) {
						movedKeys.push(nodeId)
					}
				}
				const primaryId = currentDraggedNodeId ?? movedKeys[0]
				if (primaryId === undefined) {
					return false
				}
				const primaryPrev = prevPositions[primaryId]
				const primaryNext = nextPositions[primaryId]
				if (primaryPrev === undefined || primaryNext === undefined) {
					return false
				}
				const primaryTarget = snapMindMapPosition(primaryNext.x, primaryNext.y)
				if (
					primaryTarget.x === primaryPrev.x &&
					primaryTarget.y === primaryPrev.y
				) {
					return false
				}

				const commitMoves = (
					moves: ReadonlyArray<{
						readonly nodeId: string
						readonly x: number
						readonly y: number
					}>
				): boolean => {
					const updated: Record<string, MovePoint> = { ...prevPositions }
					for (const item of moves) {
						updated[item.nodeId] = { x: item.x, y: item.y }
					}
					const didChange = change("positions", updated, {
						reason: details.reason,
						...(details.event !== undefined ? { event: details.event } : {})
					})
					if (didChange) {
						context.options().onMoveNodes(moves)
					}
					return didChange
				}

				if (!currentShiftGroupActive) {
					return commitMoves([
						{ nodeId: primaryId, x: primaryTarget.x, y: primaryTarget.y }
					])
				}

				const snappedPrimaryPrev = snapMindMapPosition(
					primaryPrev.x,
					primaryPrev.y
				)
				const deltaX = resolveGridDelta(
					primaryPrev.x,
					primaryNext.x,
					snappedPrimaryPrev.x,
					primaryTarget.x
				)
				const deltaY = resolveGridDelta(
					primaryPrev.y,
					primaryNext.y,
					snappedPrimaryPrev.y,
					primaryTarget.y
				)
				if (deltaX === 0 && deltaY === 0) {
					return false
				}
				const groupIds = context.options().getSubtreeIds(primaryId)
				const moves: Array<{
					readonly nodeId: string
					readonly x: number
					readonly y: number
				}> = []
				for (const nodeId of groupIds) {
					const prevPt = prevPositions[nodeId]
					if (prevPt === undefined) {
						continue
					}
					const snappedNodePrev = snapMindMapPosition(prevPt.x, prevPt.y)
					moves.push({
						nodeId,
						x: snappedNodePrev.x + deltaX,
						y: snappedNodePrev.y + deltaY
					})
				}
				return moves.length > 0 ? commitMoves(moves) : false
			}
		})

		const connect = createConnect<NodeFlowPrimitiveState>(context, {
			slot: "port",
			draft: "connectDraft",
			point: (clientX, clientY) => viewport.toCanvas(clientX, clientY),
			radius: () => 30,
			canConnect: (fromPortKey, toPortKey) =>
				context.options().canConnectPort(fromPortKey, toPortKey),
			label: (portKey) => context.options().labelForPort(portKey),
			message: (message, label) => {
				const text = context
					.options()
					.formatConnectAnnouncement(message, label)
				context.store.set({ liveAnnouncement: text })
				return text
			},
			connect: (fromPortKey, toPortKey) => {
				const fromNodeId = extractPortNodeId(fromPortKey, PORT_OUT_PREFIX)
				const toNodeId = extractPortNodeId(toPortKey, PORT_IN_PREFIX)
				if (fromNodeId === null || toNodeId === null) {
					return false
				}
				context.options().onAddCrossLink(fromNodeId, toNodeId)
				return true
			}
		})

		return {
			viewport,
			move,
			connect,
			selectNode: (nodeId: string) => {
				context.options().onSelectNode(nodeId)
			},
			moveNode: (nodeId: string, x: number, y: number) => {
				const snapped = snapMindMapPosition(x, y)
				context
					.options()
					.onMoveNodes([{ nodeId, x: snapped.x, y: snapped.y }])
			},
			connectNodes: (fromNodeId: string, toNodeId: string) => {
				if (
					context
						.options()
						.canConnectPort(
							`${PORT_OUT_PREFIX}${fromNodeId}`,
							`${PORT_IN_PREFIX}${toNodeId}`
						)
				) {
					context.options().onAddCrossLink(fromNodeId, toNodeId)
				}
			},
			setSurface: (el: HTMLElement | null) => {
				surfaceElement = el
			},
			beginMoveContext: (nodeId: string, shiftActive: boolean) => {
				cleanupMoveListeners?.()
				cleanupMoveListeners = null
				activeDraggedNodeId = nodeId
				shiftGroupActive = shiftActive
			},
			armMoveContextCleanup,
			clearMoveContext
		}
	},
	agent: {
		actions: ["selectNode", "moveNode", "connectNodes"]
	},
	slots: (slot) => ({
		surface: slot({
			role: "region",
			attrs: () => ({}),
			bind: (el, { api }) => {
				api.setSurface(el)
				return () => {
					api.clearMoveContext()
					api.setSurface(null)
				}
			},
			on: {
				wheel: (event, { api }) => {
					api.viewport.wheel(event)
				},
				pointerdown: (event, { api }) => {
					if (isInteractiveCanvasTarget(event.target)) {
						return
					}
					api.viewport.pointerdown(event)
				},
				keydown: (event, { api }) => {
					if (api.connect.active()) {
						api.connect.keydown(event)
					}
				}
			}
		}),
		world: slot({
			attrs: (state, { api }) => ({
				style: api.viewport.style(state)
			})
		}),
		node: slot<{ value: string }>({
			role: "button",
			focus: "tab-stop",
			press: {
				none: "Click selects or completes active connect in the canvas adapter while Enter bubbles to MindMapTreeViewer to add a sibling"
			},
			props: { value: "string" },
			attrs: (state, { api, key }) => ({
				tabindex: "0",
				"data-dragging": api.move.dragging(state, key) ? "" : undefined
			}),
			on: {
				pointerdown: (event, { api, el, key }) => {
					if (el === null || el === undefined) {
						return
					}
					if (
						event.target instanceof Element &&
						event.target.closest("[data-port], input, textarea") !== null
					) {
						return
					}
					event.stopPropagation()
					api.beginMoveContext(key, event.shiftKey)
					api.move.pointerdown(event, key, el)
					api.armMoveContextCleanup(el.ownerDocument)
				},
				keydown: (event, { api, key }) => {
					if (api.connect.active()) {
						if (api.connect.keydown(event)) {
							event.stopPropagation()
						}
						return
					}
					if (event.altKey) {
						api.beginMoveContext(key, event.shiftKey)
						const handled = api.move.keydown(event, key)
						api.clearMoveContext()
						if (handled) {
							event.stopPropagation()
						}
						return
					}
					if (
						!event.ctrlKey &&
						!event.metaKey &&
						!event.altKey &&
						event.key.toLowerCase() === "c"
					) {
						event.preventDefault()
						event.stopPropagation()
						api.connect.start(`${PORT_OUT_PREFIX}${key}`)
						return
					}
					if (
						!event.ctrlKey &&
						!event.metaKey &&
						!event.altKey &&
						event.key === " "
					) {
						event.preventDefault()
						event.stopPropagation()
						api.selectNode(key)
					}
				}
			}
		}),
		port: slot<{ value: string }>({
			props: { value: "string" },
			attrs: (state, { api, key }) => ({
				"data-connect-role": api.connect.role(state, key)
			}),
			on: {
				pointerdown: (event, { api, el, key }) => {
					if (
						el === null ||
						el === undefined ||
						!key.startsWith(PORT_OUT_PREFIX)
					) {
						return
					}
					api.connect.pointerdown(event, key, el)
				}
			}
		})
	})
})

export const nodeFlowCanvasPrimitive: UiSdkExportedPrimitive<
	NodeFlowPrimitiveOptions,
	NodeFlowPrimitiveState,
	"surface" | "world" | "node" | "port"
> = internalNodeFlowCanvasPrimitive

type NodeFlowHandle = ReturnType<
	typeof useUiSdkPrimitive<
		NodeFlowPrimitiveOptions,
		NodeFlowPrimitiveState,
		ReturnType<typeof internalNodeFlowCanvasPrimitive>["api"],
		typeof internalNodeFlowCanvasPrimitive.slots
	>
>

function NodeFlowPort({
	handle,
	portKey,
	side,
	nodeId,
	ariaLabel,
	style,
	className
}: {
	readonly handle: NodeFlowHandle
	readonly portKey: string
	readonly side: "in" | "out"
	readonly nodeId: string
	readonly ariaLabel: string
	readonly style?: React.CSSProperties | undefined
	readonly className?: string | undefined
}) {
	const portPart = useUiSdkPart(handle, "port", { value: portKey })
	const role = handle.api.connect.role(handle.state, portKey)

	return (
		<button
			type="button"
			{...mergeUiSdkPartProps(portPart.props, {
				style,
				"data-flow-interactive": "true",
				"data-port": side,
				"data-node-id": nodeId,
				"data-slot": `mind-map-port-${side}-${nodeId}`,
				"data-connect-role": role,
				"aria-label": ariaLabel,
				title: ariaLabel,
				onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
					event.stopPropagation()
					if (side === "in" && handle.api.connect.active()) {
						if (handle.api.connect.target(portKey)) {
							handle.api.connect.commit({
								reason: "connect-key",
								event: event.nativeEvent
							})
						}
						return
					}
					if (side === "out") {
						handle.api.connect.start(portKey)
					}
				},
				className: cn(
					"absolute top-1/2 z-20 size-3 -translate-y-1/2 cursor-crosshair rounded-full border-2 border-border bg-background transition-[transform,background-color,border-color] duration-150 ease-out outline-none hover:scale-125 hover:border-primary-border focus-visible:ring-2 focus-visible:ring-ring",
					role === "source" &&
						"scale-125 border-primary-border bg-primary ring-2 ring-primary/40",
					role === "candidate" &&
						"scale-125 border-primary-border bg-primary/25 ring-2 ring-primary/35",
					role === "target" &&
						"scale-150 border-primary-border bg-primary ring-4 ring-primary/45",
					className
				)
			})}
		/>
	)
}

function NodeFlowInlineEditInput({
	nodeId,
	width,
	draftLabel,
	placeholder,
	onUpdateLabel,
	onCommit,
	onCancel,
	onCommitAndAddChild
}: {
	readonly nodeId: string
	readonly width: number
	readonly draftLabel: string
	readonly placeholder: string
	readonly onUpdateLabel: (label: string) => void
	readonly onCommit: () => void
	readonly onCancel: () => void
	readonly onCommitAndAddChild: (parentId: string) => void
}) {
	return (
		<div
			data-flow-interactive="true"
			style={{
				width: Math.max(width, 190),
				height: MIND_MAP_NODE_HEIGHT
			}}
			className="flex items-center"
			onPointerDown={(event) => event.stopPropagation()}
		>
			<Input
				autoFocus
				data-slot="mind-map-inline-edit-input"
				value={draftLabel}
				placeholder={placeholder}
				className="h-10 border-2 border-primary-border bg-background text-xs font-medium elevate elevate-primary"
				onFocus={(event) => event.currentTarget.select()}
				onBlur={onCommit}
				onChange={(event) => onUpdateLabel(event.target.value)}
				onKeyDown={(event) => {
					event.stopPropagation()
					if (event.key === "Enter") {
						event.preventDefault()
						onCommit()
					} else if (event.key === "Escape") {
						event.preventDefault()
						onCancel()
					} else if (event.key === "Tab") {
						event.preventDefault()
						onCommitAndAddChild(nodeId)
					}
				}}
			/>
		</div>
	)
}

function NodeFlowCardFace({
	handle,
	nodeProps,
	nodeId,
	inPortKey,
	width,
	depth,
	readableLabel,
	connectionCount,
	isSelected,
	isDragging,
	inRole,
	outRole,
	copy,
	onSelectNode,
	onStartEditNode
}: {
	readonly handle: NodeFlowHandle
	readonly nodeProps: Record<string, unknown>
	readonly nodeId: string
	readonly inPortKey: string
	readonly width: number
	readonly depth: number
	readonly readableLabel: string
	readonly connectionCount: number
	readonly isSelected: boolean
	readonly isDragging: boolean
	readonly inRole: string | undefined
	readonly outRole: string | undefined
	readonly copy: NodeFlowCanvasCopy
	readonly onSelectNode: (nodeId: string) => void
	readonly onStartEditNode: (nodeId: string) => void
}) {
	const depthStyle =
		DEPTH_BADGE_CLASSES[depth % DEPTH_BADGE_CLASSES.length] ??
		DEPTH_BADGE_CLASSES[0]

	return (
		<div
			{...mergeUiSdkPartProps(nodeProps, {
				"aria-roledescription": copy.nodeRoleDescription,
				"aria-label": copy.nodeAriaLabel(readableLabel, connectionCount),
				"aria-keyshortcuts": "Alt+ArrowRight C F2 Delete Backspace Tab Enter",
				"aria-pressed": isSelected,
				"data-flow-interactive": "true",
				"data-mind-map-node-card": "true",
				"data-slot": `mind-map-node-${nodeId}`,
				"data-node-id": nodeId,
				"data-dragging": isDragging ? "" : undefined,
				"data-connect-source": outRole === "source" ? "" : undefined,
				"data-connect-target": inRole === "target" ? "" : undefined,
				"data-connect-candidate": inRole === "candidate" ? "" : undefined,
				onClick: (event: React.MouseEvent<HTMLDivElement>) => {
					event.stopPropagation()
					if (handle.api.connect.active()) {
						if (handle.api.connect.target(inPortKey)) {
							handle.api.connect.commit({
								reason: "connect-key",
								event: event.nativeEvent
							})
						}
						return
					}
					onSelectNode(nodeId)
				},
				onDoubleClick: (event: React.MouseEvent<HTMLDivElement>) => {
					event.stopPropagation()
					onStartEditNode(nodeId)
				},
				style: {
					width,
					height: MIND_MAP_NODE_HEIGHT
				},
				className: cn(
					"flex cursor-grab items-center truncate rounded-sm border-2 px-3.5 text-left text-xs select-none transition-[background-color,border-color,color,box-shadow] duration-150 ease-out outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-ring",
					depthStyle,
					isSelected && "border-primary-border elevate elevate-primary",
					isDragging && "z-30 opacity-95 elevate elevate-primary",
					outRole === "source" && "ring-2 ring-primary-border",
					inRole === "candidate" && "border-dashed border-primary-border",
					inRole === "target" &&
						"border-primary-border ring-2 ring-primary-border"
				),
				title: readableLabel
			})}
		>
			<span className="truncate">{readableLabel}</span>
		</div>
	)
}

function NodeFlowBranchToggle({
	nodeId,
	expanded,
	readableLabel,
	expandLabel,
	collapseLabel,
	onToggleBranch
}: {
	readonly nodeId: string
	readonly expanded: boolean
	readonly readableLabel: string
	readonly expandLabel: string
	readonly collapseLabel: string
	readonly onToggleBranch: (nodeId: string) => void
}) {
	return (
		<button
			type="button"
			data-flow-interactive="true"
			aria-expanded={expanded}
			aria-label={`${expanded ? collapseLabel : expandLabel}: ${readableLabel}`}
			data-slot={`mind-map-toggle-${nodeId}`}
			onPointerDown={(event) => event.stopPropagation()}
			onClick={(event) => {
				event.stopPropagation()
				onToggleBranch(nodeId)
			}}
			style={{
				width: MIND_MAP_TOGGLE_SIZE,
				height: MIND_MAP_TOGGLE_SIZE
			}}
			className="flex shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-border bg-background text-foreground hover:border-primary-border hover:bg-accent"
		>
			{expanded ? (
				<ChevronLeft className="size-3.5" aria-hidden="true" />
			) : (
				<ChevronRight className="size-3.5" aria-hidden="true" />
			)}
		</button>
	)
}

function NodeFlowCardActions({
	nodeId,
	isRootNode,
	copy,
	onAddChildBlock,
	onStartEditNode,
	onDeleteNode
}: {
	readonly nodeId: string
	readonly isRootNode: boolean
	readonly copy: NodeFlowCanvasCopy
	readonly onAddChildBlock: (parentId: string) => void
	readonly onStartEditNode: (nodeId: string) => void
	readonly onDeleteNode: (nodeId: string) => void
}) {
	return (
		<div
			data-flow-interactive="true"
			data-slot="mind-map-node-actions"
			className="absolute -top-8 left-0 z-20 flex shrink-0 items-center"
			onPointerDown={(event) => event.stopPropagation()}
		>
			<ButtonGroup>
				<Button
					type="button"
					variant="default"
					size="xs"
					className="h-6 px-1.5"
					data-slot="mind-map-node-add-child"
					aria-label={copy.addChild}
					title={copy.addChildShortcut}
					onClick={(event) => {
						event.stopPropagation()
						onAddChildBlock(nodeId)
					}}
				>
					<Plus className="size-3" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="secondary"
					size="xs"
					className="h-6 px-1.5"
					data-slot="mind-map-node-edit"
					aria-label={copy.editNode}
					title={copy.editNode}
					onClick={(event) => {
						event.stopPropagation()
						onStartEditNode(nodeId)
					}}
				>
					<Pencil className="size-3" aria-hidden="true" />
				</Button>
				{!isRootNode ? (
					<Button
						type="button"
						variant="secondary"
						size="xs"
						className="h-6 px-1.5"
						data-slot="mind-map-node-delete"
						aria-label={copy.deleteNode}
						title={copy.deleteNode}
						onClick={(event) => {
							event.stopPropagation()
							onDeleteNode(nodeId)
						}}
					>
						<Trash2 className="size-3" aria-hidden="true" />
					</Button>
				) : null}
			</ButtonGroup>
		</div>
	)
}

function NodeFlowCardItem({
	handle,
	placed,
	liveX,
	liveY,
	readableLabel,
	connectionCount,
	isSelected,
	editingDraft,
	copy,
	onSelectNode,
	onToggleBranch,
	onStartEditNode,
	onUpdateEditingDraftLabel,
	onCommitEditingDraft,
	onCancelEditingDraft,
	onCommitAndAddChild,
	onAddChildBlock,
	onDeleteNode
}: {
	readonly handle: NodeFlowHandle
	readonly placed: PlacedMindMapNode
	readonly liveX: number
	readonly liveY: number
	readonly readableLabel: string
	readonly connectionCount: number
	readonly isSelected: boolean
	readonly editingDraft: MindMapNodeEditDraft | null
	readonly copy: NodeFlowCanvasCopy
	readonly onSelectNode: (nodeId: string) => void
	readonly onToggleBranch: (nodeId: string) => void
	readonly onStartEditNode: (nodeId: string) => void
	readonly onUpdateEditingDraftLabel: (label: string) => void
	readonly onCommitEditingDraft: () => void
	readonly onCancelEditingDraft: () => void
	readonly onCommitAndAddChild: (parentId: string) => void
	readonly onAddChildBlock: (parentId: string) => void
	readonly onDeleteNode: (nodeId: string) => void
}) {
	const nodeId = placed.node.id
	const nodePart = useUiSdkPart(handle, "node", { value: nodeId })
	const hasChildren = placed.node.children.length > 0
	const isEditingThis =
		editingDraft !== null && editingDraft.nodeId === nodeId
	const isDragging = handle.api.move.dragging(handle.state, nodeId)
	const inPortKey = `${PORT_IN_PREFIX}${nodeId}`
	const outPortKey = `${PORT_OUT_PREFIX}${nodeId}`
	const rightPortLeftPx =
		placed.width + (hasChildren ? MIND_MAP_TOGGLE_SIZE + 8 : 0) - 6

	return (
		<div
			data-slot="mind-map-node-wrapper"
			data-node-id={nodeId}
			style={{
				transform: `translate(${liveX}px, ${liveY}px)`
			}}
			className={cn(
				"absolute top-0 left-0 flex items-center gap-1.5",
				(isSelected || isEditingThis || isDragging) && "z-10"
			)}
		>
			<NodeFlowPort
				handle={handle}
				portKey={inPortKey}
				side="in"
				nodeId={nodeId}
				ariaLabel={copy.portInAria(readableLabel)}
				className="-left-1.5"
			/>

			{isEditingThis ? (
				<NodeFlowInlineEditInput
					nodeId={nodeId}
					width={placed.width}
					draftLabel={editingDraft.label}
					placeholder={copy.labelPlaceholder}
					onUpdateLabel={onUpdateEditingDraftLabel}
					onCommit={onCommitEditingDraft}
					onCancel={onCancelEditingDraft}
					onCommitAndAddChild={onCommitAndAddChild}
				/>
			) : (
				<NodeFlowCardFace
					handle={handle}
					nodeProps={nodePart.props}
					nodeId={nodeId}
					inPortKey={inPortKey}
					width={placed.width}
					depth={placed.depth}
					readableLabel={readableLabel}
					connectionCount={connectionCount}
					isSelected={isSelected}
					isDragging={isDragging}
					inRole={handle.api.connect.role(handle.state, inPortKey)}
					outRole={handle.api.connect.role(handle.state, outPortKey)}
					copy={copy}
					onSelectNode={onSelectNode}
					onStartEditNode={onStartEditNode}
				/>
			)}

			{hasChildren ? (
				<NodeFlowBranchToggle
					nodeId={nodeId}
					expanded={placed.expanded}
					readableLabel={readableLabel}
					expandLabel={copy.expandBranch}
					collapseLabel={copy.collapseBranch}
					onToggleBranch={onToggleBranch}
				/>
			) : null}

			<NodeFlowPort
				handle={handle}
				portKey={outPortKey}
				side="out"
				nodeId={nodeId}
				ariaLabel={copy.portOutAria(readableLabel)}
				style={{ left: `${rightPortLeftPx}px` }}
			/>

			{isSelected && !isEditingThis ? (
				<NodeFlowCardActions
					nodeId={nodeId}
					isRootNode={placed.depth === 0}
					copy={copy}
					onAddChildBlock={onAddChildBlock}
					onStartEditNode={onStartEditNode}
					onDeleteNode={onDeleteNode}
				/>
			) : null}
		</div>
	)
}

interface LivePlacedEntry {
	readonly placed: PlacedMindMapNode
	readonly x: number
	readonly y: number
}

function computeLivePlacedNodesMap(
	moveDraft: MoveDraft | null,
	nodes: ReadonlyArray<PlacedMindMapNode>
): Map<string, LivePlacedEntry> {
	const map = new Map<string, LivePlacedEntry>()
	const draggedSet =
		moveDraft !== null ? new Set(moveDraft.keys) : new Set<string>()
	for (const placed of nodes) {
		const isDragged = draggedSet.has(placed.node.id)
		const x =
			isDragged && moveDraft !== null ? placed.x + moveDraft.dx : placed.x
		const y =
			isDragged && moveDraft !== null ? placed.y + moveDraft.dy : placed.y
		map.set(placed.node.id, { placed, x, y })
	}
	return map
}

function computeLiveMindMapEdges(
	moveDraft: MoveDraft | null,
	edges: ReadonlyArray<MindMapEdge>,
	livePlacedById: ReadonlyMap<string, LivePlacedEntry>
): ReadonlyArray<MindMapEdge> {
	if (moveDraft === null) {
		return edges
	}
	return edges.map((edge) => {
		const fromEntry = livePlacedById.get(edge.fromId)
		const toEntry = livePlacedById.get(edge.toId)
		if (fromEntry === undefined || toEntry === undefined) {
			return edge
		}
		const startX = getPlacedRightPortX({
			...fromEntry.placed,
			x: fromEntry.x,
			y: fromEntry.y
		})
		const startY = fromEntry.y + MIND_MAP_NODE_HEIGHT / 2
		const endX = toEntry.x
		const endY = toEntry.y + MIND_MAP_NODE_HEIGHT / 2
		const bezier = buildMindMapBezierPath(startX, startY, endX, endY)
		return {
			...edge,
			d: bezier.d,
			midX: bezier.midX,
			midY: bezier.midY
		}
	})
}

function computeDraftWirePath(
	connectDraft: ConnectDraft | null,
	livePlacedById: ReadonlyMap<string, LivePlacedEntry>
): string | null {
	if (connectDraft === null) {
		return null
	}
	const fromNodeId = extractPortNodeId(connectDraft.from, PORT_OUT_PREFIX)
	if (fromNodeId === null) {
		return null
	}
	const fromEntry = livePlacedById.get(fromNodeId)
	if (fromEntry === undefined) {
		return null
	}
	const startX = getPlacedRightPortX({
		...fromEntry.placed,
		x: fromEntry.x,
		y: fromEntry.y
	})
	const startY = fromEntry.y + MIND_MAP_NODE_HEIGHT / 2

	let endX = connectDraft.x
	let endY = connectDraft.y
	if (connectDraft.to !== null) {
		const toNodeId = extractPortNodeId(connectDraft.to, PORT_IN_PREFIX)
		const toEntry =
			toNodeId !== null ? livePlacedById.get(toNodeId) : undefined
		if (toEntry !== undefined) {
			endX = toEntry.x
			endY = toEntry.y + MIND_MAP_NODE_HEIGHT / 2
		}
	}
	return buildMindMapBezierPath(startX, startY, endX, endY).d
}

function NodeFlowEdgesSvg({
	width,
	height,
	arrowMarkerId,
	arrowSelectedMarkerId,
	liveEdges,
	selectedCrossLinkId,
	draftWirePath,
	formattedLabels,
	copy,
	onSelectCrossLink
}: {
	readonly width: number
	readonly height: number
	readonly arrowMarkerId: string
	readonly arrowSelectedMarkerId: string
	readonly liveEdges: ReadonlyArray<MindMapEdge>
	readonly selectedCrossLinkId: string | null
	readonly draftWirePath: string | null
	readonly formattedLabels: ReadonlyMap<string, string>
	readonly copy: NodeFlowCanvasCopy
	readonly onSelectCrossLink: (linkId: string | null) => void
}) {
	return (
		<svg
			data-slot="mind-map-edges-svg"
			width={width}
			height={height}
			className="pointer-events-none absolute top-0 left-0 overflow-visible"
		>
			<defs>
				<marker
					id={arrowMarkerId}
					viewBox="0 0 10 10"
					refX="8"
					refY="5"
					markerWidth="6"
					markerHeight="6"
					orient="auto-start-reverse"
				>
					<path
						d="M 1 1.5 L 8.5 5 L 1 8.5 z"
						className="fill-primary-border"
					/>
				</marker>
				<marker
					id={arrowSelectedMarkerId}
					viewBox="0 0 10 10"
					refX="8"
					refY="5"
					markerWidth="7"
					markerHeight="7"
					orient="auto-start-reverse"
				>
					<path d="M 1 1.5 L 8.5 5 L 1 8.5 z" className="fill-primary" />
				</marker>
			</defs>

			{liveEdges.map((edge) => {
				if (edge.kind === "tree") {
					return (
						<path
							key={edge.id}
							aria-hidden="true"
							data-edge-kind="tree"
							data-from-id={edge.fromId}
							data-to-id={edge.toId}
							d={edge.d}
							fill="none"
							stroke="currentColor"
							strokeOpacity={0.35}
							strokeWidth={1.75}
						/>
					)
				}

				const linkId = edge.linkId ?? edge.id
				const isSelectedLink = selectedCrossLinkId === linkId
				const fromTitle = formattedLabels.get(edge.fromId) ?? edge.fromId
				const toTitle = formattedLabels.get(edge.toId) ?? edge.toId
				return (
					<g
						key={edge.id}
						data-edge-kind="cross_link"
						data-link-id={linkId}
						data-selected={isSelectedLink ? "true" : undefined}
					>
						<path
							aria-hidden="true"
							d={edge.d}
							fill="none"
							stroke="var(--color-primary-border)"
							strokeOpacity={isSelectedLink ? 1 : 0.8}
							strokeWidth={isSelectedLink ? 2.5 : 2}
							strokeDasharray="6 4"
							markerEnd={`url(#${isSelectedLink ? arrowSelectedMarkerId : arrowMarkerId})`}
						/>
						<path
							data-flow-interactive="true"
							data-slot="mind-map-cross-link-hit"
							data-link-id={linkId}
							role="button"
							tabIndex={0}
							aria-label={copy.crossLinkAria(fromTitle, toTitle, edge.label)}
							d={edge.d}
							fill="none"
							stroke="transparent"
							strokeWidth={14}
							className="pointer-events-auto cursor-pointer outline-none"
							onPointerDown={(event) => event.stopPropagation()}
							onClick={(event) => {
								event.stopPropagation()
								onSelectCrossLink(linkId)
							}}
							onKeyDown={(event) => {
								if (event.key === "Enter" || event.key === " ") {
									event.preventDefault()
									event.stopPropagation()
									onSelectCrossLink(linkId)
								}
							}}
						/>
					</g>
				)
			})}

			{draftWirePath !== null ? (
				<path
					aria-hidden="true"
					data-slot="mind-map-draft-wire"
					d={draftWirePath}
					fill="none"
					stroke="var(--color-primary-border)"
					strokeWidth={2}
					strokeDasharray="5 4"
					markerEnd={`url(#${arrowSelectedMarkerId})`}
				/>
			) : null}
		</svg>
	)
}

function NodeFlowCrossLinkLabels({
	liveEdges,
	selectedCrossLinkId,
	onSelectCrossLink
}: {
	readonly liveEdges: ReadonlyArray<MindMapEdge>
	readonly selectedCrossLinkId: string | null
	readonly onSelectCrossLink: (linkId: string | null) => void
}) {
	return (
		<>
			{liveEdges.map((edge) => {
				if (
					edge.kind !== "cross_link" ||
					edge.label === undefined ||
					edge.label.trim().length === 0 ||
					edge.midX === undefined ||
					edge.midY === undefined
				) {
					return null
				}
				const linkId = edge.linkId ?? edge.id
				const isSelectedLink = selectedCrossLinkId === linkId
				return (
					<button
						key={`label:${linkId}`}
						type="button"
						data-flow-interactive="true"
						data-slot="mind-map-cross-link-label"
						data-link-id={linkId}
						style={{
							left: `${edge.midX}px`,
							top: `${edge.midY}px`
						}}
						onPointerDown={(event) => event.stopPropagation()}
						onClick={(event) => {
							event.stopPropagation()
							onSelectCrossLink(linkId)
						}}
						className={cn(
							"absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer truncate rounded-sm border px-2 py-0.5 text-[11px] font-medium transition-colors",
							isSelectedLink
								? "border-primary-border bg-primary text-primary-foreground elevate elevate-primary"
								: "border-primary-border/60 bg-background text-foreground hover:border-primary-border"
						)}
					>
						{edge.label}
					</button>
				)
			})}
		</>
	)
}

function NodeFlowViewportControls({
	zoomPercent,
	hasManualPositions,
	copy,
	onZoomOut,
	onResetZoom,
	onZoomIn,
	onFitToScreen,
	onTidyLayout
}: {
	readonly zoomPercent: number
	readonly hasManualPositions: boolean
	readonly copy: NodeFlowCanvasCopy
	readonly onZoomOut: () => void
	readonly onResetZoom: () => void
	readonly onZoomIn: () => void
	readonly onFitToScreen: () => void
	readonly onTidyLayout: () => void
}) {
	return (
		<div
			data-flow-interactive="true"
			data-slot="mind-map-viewport-controls"
			onPointerDown={(event) => event.stopPropagation()}
			className="absolute right-3 bottom-3 z-20 flex items-center"
		>
			<ButtonGroup>
				<Button
					type="button"
					variant="secondary"
					size="xs"
					className="h-8"
					data-slot="mind-map-zoom-out-btn"
					aria-label={copy.zoomOut}
					title={copy.zoomOut}
					onClick={onZoomOut}
				>
					<ZoomOut className="size-3.5" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="secondary"
					size="xs"
					data-slot="mind-map-zoom-percent"
					aria-label={copy.resetView}
					title={copy.resetView}
					onClick={onResetZoom}
					className="h-8 min-w-[3.25rem] font-mono tabular-nums"
				>
					{zoomPercent}%
				</Button>
				<Button
					type="button"
					variant="secondary"
					size="xs"
					className="h-8"
					data-slot="mind-map-zoom-in-btn"
					aria-label={copy.zoomIn}
					title={copy.zoomIn}
					onClick={onZoomIn}
				>
					<ZoomIn className="size-3.5" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="secondary"
					size="xs"
					className="h-8"
					data-slot="mind-map-fit-view-btn"
					aria-label={copy.fitToScreen}
					title={copy.fitToScreen}
					onClick={onFitToScreen}
				>
					<Scan className="size-3.5" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="secondary"
					size="xs"
					className="h-8 gap-1"
					data-slot="mind-map-tidy-layout-btn"
					aria-label={copy.tidyLayout}
					title={copy.tidyLayout}
					disabled={!hasManualPositions}
					onClick={onTidyLayout}
				>
					<LayoutGrid className="size-3.5" aria-hidden="true" />
					<span className="hidden md:inline">{copy.tidyLayout}</span>
				</Button>
			</ButtonGroup>
		</div>
	)
}

function useNodeFlowCanvasHandle({
	root,
	layout,
	expandedIds,
	editingDraft,
	formattedLabels,
	copy,
	onMoveNodes,
	onAddCrossLink,
	onSelectNode
}: Pick<
	NodeFlowCanvasProps,
	| "root"
	| "layout"
	| "expandedIds"
	| "editingDraft"
	| "formattedLabels"
	| "copy"
	| "onMoveNodes"
	| "onAddCrossLink"
	| "onSelectNode"
>): NodeFlowHandle {
	const positions = React.useMemo(
		() => buildAllNodePositions(root, layout),
		[root, layout]
	)

	const callbacksRef = React.useRef({
		root,
		expandedIds,
		editingDraft,
		formattedLabels,
		copy,
		onMoveNodes,
		onAddCrossLink,
		onSelectNode
	})
	useIsomorphicLayoutEffect(() => {
		callbacksRef.current = {
			root,
			expandedIds,
			editingDraft,
			formattedLabels,
			copy,
			onMoveNodes,
			onAddCrossLink,
			onSelectNode
		}
	})

	const canConnectPort = React.useCallback(
		(fromPortKey: string, toPortKey: string): boolean => {
			const fromNodeId = extractPortNodeId(fromPortKey, PORT_OUT_PREFIX)
			const toNodeId = extractPortNodeId(toPortKey, PORT_IN_PREFIX)
			if (fromNodeId === null || toNodeId === null) {
				return false
			}
			return validateMindMapCrossLink(
				callbacksRef.current.root,
				fromNodeId,
				toNodeId
			).valid
		},
		[]
	)

	const getSubtreeIds = React.useCallback((nodeId: string): string[] => {
		return [
			...collectShiftDragSubtreeNodeIds(
				callbacksRef.current.root,
				nodeId,
				callbacksRef.current.expandedIds
			)
		]
	}, [])

	const labelForNode = React.useCallback((nodeId: string): string => {
		return callbacksRef.current.formattedLabels.get(nodeId) ?? nodeId
	}, [])

	const labelForPort = React.useCallback((portKey: string): string => {
		const outId = extractPortNodeId(portKey, PORT_OUT_PREFIX)
		const inId = extractPortNodeId(portKey, PORT_IN_PREFIX)
		const nodeId = outId ?? inId ?? portKey
		return callbacksRef.current.formattedLabels.get(nodeId) ?? nodeId
	}, [])

	const formatConnectAnnouncement = React.useCallback(
		(message: ConnectMessage, label: (portKey: string) => string): string =>
			callbacksRef.current.copy.connectMessage(message, label),
		[]
	)

	const handleMoveNodesCallback = React.useCallback(
		(
			moves: ReadonlyArray<{
				readonly nodeId: string
				readonly x: number
				readonly y: number
			}>
		) => {
			callbacksRef.current.onMoveNodes(moves)
		},
		[]
	)

	const handleAddCrossLinkCallback = React.useCallback(
		(fromNodeId: string, toNodeId: string) => {
			callbacksRef.current.onAddCrossLink(fromNodeId, toNodeId)
		},
		[]
	)

	const handleSelectNodeCallback = React.useCallback((nodeId: string) => {
		callbacksRef.current.onSelectNode(nodeId)
	}, [])

	const isEditingNode = React.useCallback((nodeId: string): boolean => {
		return callbacksRef.current.editingDraft?.nodeId === nodeId
	}, [])

	return useUiSdkPrimitive(internalNodeFlowCanvasPrimitive, {
		positions,
		canConnectPort,
		getSubtreeIds,
		labelForNode,
		labelForPort,
		formatConnectAnnouncement,
		onMoveNodes: handleMoveNodesCallback,
		onAddCrossLink: handleAddCrossLinkCallback,
		onSelectNode: handleSelectNodeCallback,
		isEditingNode
	})
}

function NodeFlowWorldStage({
	handle,
	worldProps,
	worldWidth,
	worldHeight,
	arrowMarkerId,
	arrowSelectedMarkerId,
	layoutNodes,
	livePlacedById,
	liveEdges,
	draftWirePath,
	connectionCounts,
	selectedNodeId,
	selectedCrossLinkId,
	editingDraft,
	formattedLabels,
	copy,
	onSelectNode,
	onSelectCrossLink,
	onToggleBranch,
	onStartEditNode,
	onUpdateEditingDraftLabel,
	onCommitEditingDraft,
	onCancelEditingDraft,
	onCommitAndAddChild,
	onAddChildBlock,
	onDeleteNode
}: {
	readonly handle: NodeFlowHandle
	readonly worldProps: Record<string, unknown>
	readonly worldWidth: number
	readonly worldHeight: number
	readonly arrowMarkerId: string
	readonly arrowSelectedMarkerId: string
	readonly layoutNodes: ReadonlyArray<PlacedMindMapNode>
	readonly livePlacedById: ReadonlyMap<string, LivePlacedEntry>
	readonly liveEdges: ReadonlyArray<MindMapEdge>
	readonly draftWirePath: string | null
	readonly connectionCounts: ReadonlyMap<string, number>
	readonly selectedNodeId: string
	readonly selectedCrossLinkId: string | null
	readonly editingDraft: MindMapNodeEditDraft | null
	readonly formattedLabels: ReadonlyMap<string, string>
	readonly copy: NodeFlowCanvasCopy
	readonly onSelectNode: (nodeId: string) => void
	readonly onSelectCrossLink: (linkId: string | null) => void
	readonly onToggleBranch: (nodeId: string) => void
	readonly onStartEditNode: (nodeId: string) => void
	readonly onUpdateEditingDraftLabel: (label: string) => void
	readonly onCommitEditingDraft: () => void
	readonly onCancelEditingDraft: () => void
	readonly onCommitAndAddChild: (parentId: string) => void
	readonly onAddChildBlock: (parentId: string) => void
	readonly onDeleteNode: (nodeId: string) => void
}) {
	return (
		<div
			{...mergeUiSdkPartProps(worldProps, {
				"data-slot": "mind-map-world",
				className: "relative top-0 left-0 origin-top-left",
				style: {
					width: worldWidth,
					height: worldHeight
				}
			})}
		>
			<NodeFlowEdgesSvg
				width={worldWidth}
				height={worldHeight}
				arrowMarkerId={arrowMarkerId}
				arrowSelectedMarkerId={arrowSelectedMarkerId}
				liveEdges={liveEdges}
				selectedCrossLinkId={selectedCrossLinkId}
				draftWirePath={draftWirePath}
				formattedLabels={formattedLabels}
				copy={copy}
				onSelectCrossLink={onSelectCrossLink}
			/>

			<NodeFlowCrossLinkLabels
				liveEdges={liveEdges}
				selectedCrossLinkId={selectedCrossLinkId}
				onSelectCrossLink={onSelectCrossLink}
			/>

			{layoutNodes.map((placed) => {
				const liveEntry = livePlacedById.get(placed.node.id)
				return (
					<NodeFlowCardItem
						key={placed.node.id}
						handle={handle}
						placed={placed}
						liveX={liveEntry?.x ?? placed.x}
						liveY={liveEntry?.y ?? placed.y}
						readableLabel={
							formattedLabels.get(placed.node.id) ?? placed.node.label
						}
						connectionCount={connectionCounts.get(placed.node.id) ?? 0}
						isSelected={
							selectedCrossLinkId === null &&
							placed.node.id === selectedNodeId
						}
						editingDraft={editingDraft}
						copy={copy}
						onSelectNode={onSelectNode}
						onToggleBranch={onToggleBranch}
						onStartEditNode={onStartEditNode}
						onUpdateEditingDraftLabel={onUpdateEditingDraftLabel}
						onCommitEditingDraft={onCommitEditingDraft}
						onCancelEditingDraft={onCancelEditingDraft}
						onCommitAndAddChild={onCommitAndAddChild}
						onAddChildBlock={onAddChildBlock}
						onDeleteNode={onDeleteNode}
					/>
				)
			})}
		</div>
	)
}

export function NodeFlowCanvas({
	root,
	layout,
	expandedIds,
	selectedNodeId,
	selectedCrossLinkId,
	editingDraft,
	surface,
	hasManualPositions,
	formattedLabels,
	copy,
	topOverlay,
	onSelectNode,
	onSelectCrossLink,
	onToggleBranch,
	onMoveNodes,
	onTidyLayout,
	onAddCrossLink,
	onStartEditNode,
	onUpdateEditingDraftLabel,
	onCommitEditingDraft,
	onCancelEditingDraft,
	onCommitAndAddChild,
	onAddChildBlock,
	onDeleteNode,
	className
}: NodeFlowCanvasProps) {
	const rawMarkerId = React.useId()
	const arrowMarkerId = toSvgSafeId("mindmap-crosslink-arrow", rawMarkerId)
	const arrowSelectedMarkerId = toSvgSafeId(
		"mindmap-crosslink-arrow-selected",
		rawMarkerId
	)

	const connectionCounts = React.useMemo(
		() => countNodeConnections(root),
		[root]
	)

	const handle = useNodeFlowCanvasHandle({
		root,
		layout,
		expandedIds,
		editingDraft,
		formattedLabels,
		copy,
		onMoveNodes,
		onAddCrossLink,
		onSelectNode
	})

	const surfacePart = useUiSdkPart(handle, "surface")
	const worldPart = useUiSdkPart(handle, "world")

	const livePlacedById = React.useMemo(
		() => computeLivePlacedNodesMap(handle.state.moveDraft, layout.nodes),
		[handle.state.moveDraft, layout.nodes]
	)

	const liveEdges = React.useMemo(
		() =>
			computeLiveMindMapEdges(
				handle.state.moveDraft,
				layout.edges,
				livePlacedById
			),
		[handle.state.moveDraft, layout.edges, livePlacedById]
	)

	const draftWirePath = React.useMemo(
		() => computeDraftWirePath(handle.state.connectDraft, livePlacedById),
		[handle.state.connectDraft, livePlacedById]
	)

	const viewport = handle.state.viewport
	const dotStep = Math.max(12, Math.round(20 * viewport.zoom))
	const isCanvas = surface === "canvas"

	const hasAutoFittedRef = React.useRef(false)
	const stageContainerRef = React.useRef<HTMLDivElement | null>(null)
	const layoutBoundsRef = React.useRef({
		left: layout.minX,
		top: layout.minY,
		right: layout.minX + layout.width,
		bottom: layout.minY + layout.height
	})
	useIsomorphicLayoutEffect(() => {
		layoutBoundsRef.current = {
			left: layout.minX,
			top: layout.minY,
			right: layout.minX + layout.width,
			bottom: layout.minY + layout.height
		}
	})

	React.useEffect(() => {
		if (hasAutoFittedRef.current) {
			return
		}
		const el = stageContainerRef.current
		if (el === null) {
			return
		}
		const tryFit = (): boolean => {
			if (hasAutoFittedRef.current) {
				return true
			}
			if (el.clientWidth <= 0 || el.clientHeight <= 0) {
				return false
			}
			hasAutoFittedRef.current = true
			handle.api.viewport.fit(layoutBoundsRef.current, {
				padding: 48,
				maxZoom: 1
			})
			return true
		}
		if (tryFit() || typeof ResizeObserver === "undefined") {
			return
		}
		const observer = new ResizeObserver(() => {
			if (tryFit()) {
				observer.disconnect()
			}
		})
		observer.observe(el)
		return () => {
			observer.disconnect()
		}
	}, [handle.api.viewport, layout.height, layout.minX, layout.minY, layout.width])

	const handleFitToScreen = () => {
		handle.api.viewport.fit(
			{
				left: layout.minX,
				top: layout.minY,
				right: layout.minX + layout.width,
				bottom: layout.minY + layout.height
			},
			{ padding: 48, maxZoom: 1.25 }
		)
	}

	const handleResetZoom = () => {
		handle.api.viewport.setViewport(
			{ x: 16, y: isCanvas ? 72 : 16, zoom: 1 },
			{ reason: "imperative" }
		)
	}

	const handleSurfaceClick = (event: React.MouseEvent<HTMLDivElement>) => {
		if (isInteractiveCanvasTarget(event.target)) {
			return
		}
		if (handle.api.connect.active()) {
			handle.api.connect.cancel()
			return
		}
		if (selectedCrossLinkId !== null) {
			onSelectCrossLink(null)
		}
	}

	const { ref: surfacePartRef, ...surfaceRestProps } = surfacePart.props
	const mergedSurfaceRef = useMergedUiSdkRef(surfacePartRef, stageContainerRef)

	return (
		<div
			{...mergeUiSdkPartProps(surfaceRestProps, {
				role: "region",
				"data-slot": "mind-map-canvas-viewport",
				"aria-label": formattedLabels.get(root.id) ?? root.label,
				"data-connect-active":
					handle.state.connectDraft !== null ? "true" : undefined,
				onClick: handleSurfaceClick,
				style: {
					backgroundImage:
						"radial-gradient(circle, color-mix(in oklab, var(--color-foreground) 14%, transparent) 1px, transparent 1px)",
					backgroundSize: `${dotStep}px ${dotStep}px`,
					backgroundPosition: `${viewport.x}px ${viewport.y}px`
				},
				className: cn(
					"relative w-full touch-none cursor-grab overflow-hidden bg-background active:cursor-grabbing",
					isCanvas
						? "h-full"
						: "min-h-[24rem] rounded-sm border border-border",
					className
				)
			})}
			ref={mergedSurfaceRef}
		>
			{topOverlay}

			<NodeFlowWorldStage
				handle={handle}
				worldProps={worldPart.props}
				worldWidth={Math.max(layout.width, 360)}
				worldHeight={Math.max(layout.height, 200)}
				arrowMarkerId={arrowMarkerId}
				arrowSelectedMarkerId={arrowSelectedMarkerId}
				layoutNodes={layout.nodes}
				livePlacedById={livePlacedById}
				liveEdges={liveEdges}
				draftWirePath={draftWirePath}
				connectionCounts={connectionCounts}
				selectedNodeId={selectedNodeId}
				selectedCrossLinkId={selectedCrossLinkId}
				editingDraft={editingDraft}
				formattedLabels={formattedLabels}
				copy={copy}
				onSelectNode={onSelectNode}
				onSelectCrossLink={onSelectCrossLink}
				onToggleBranch={onToggleBranch}
				onStartEditNode={onStartEditNode}
				onUpdateEditingDraftLabel={onUpdateEditingDraftLabel}
				onCommitEditingDraft={onCommitEditingDraft}
				onCancelEditingDraft={onCancelEditingDraft}
				onCommitAndAddChild={onCommitAndAddChild}
				onAddChildBlock={onAddChildBlock}
				onDeleteNode={onDeleteNode}
			/>

			<div
				data-slot="mind-map-shortcut-hint"
				title={copy.shortcutHint}
				className="pointer-events-none absolute bottom-3 left-3 z-20 hidden max-w-[calc(100%-19rem)] truncate rounded-sm border border-border/80 bg-background/90 px-2 py-1 font-mono text-[11px] text-muted-foreground sm:block"
			>
				{copy.shortcutHint}
			</div>

			<NodeFlowViewportControls
				zoomPercent={Math.round(viewport.zoom * 100)}
				hasManualPositions={hasManualPositions}
				copy={copy}
				onZoomOut={() => handle.api.viewport.zoomBy(1 / 1.2)}
				onResetZoom={handleResetZoom}
				onZoomIn={() => handle.api.viewport.zoomBy(1.2)}
				onFitToScreen={handleFitToScreen}
				onTidyLayout={onTidyLayout}
			/>

			<div
				role="status"
				aria-live="polite"
				data-slot="mind-map-live-region"
				className="sr-only"
			>
				{handle.state.liveAnnouncement}
			</div>
		</div>
	)
}

export { type ConnectMessage, connectMessage }
