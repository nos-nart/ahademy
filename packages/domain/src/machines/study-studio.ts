import { Machine } from "@typeonce/effect-machine"
import { Schema } from "effect"
import {
	compileMindMapOps,
	compileWhiteboardOps,
	MindMapOpSchema,
	WhiteboardCanvasOpSchema
} from "../ai/studio-canvas-ops"
import {
	applyWhiteboardStrokeStyleToElements,
	applyWhiteboardZoom,
	clearAllMindMapPositions,
	DEFAULT_WHITEBOARD_STYLE,
	emptyWhiteboardScene,
	FlashcardCategory,
	FlashcardDeck,
	type MindMapCrossLink,
	type MindMapNode,
	MindMapNodeCategory,
	MindMapNodeSchema,
	panWhiteboardView,
	pruneOrphanMindMapCrossLinks,
	pushWhiteboardHistory,
	RapidQuizDeck,
	redoWhiteboardHistory,
	resetWhiteboardView,
	resolveMindMapNodePath,
	setWhiteboardBackground,
	snapMindMapPosition,
	undoWhiteboardHistory,
	validateMindMapCrossLink,
	WhiteboardBackground,
	WhiteboardColor,
	WhiteboardElement,
	WhiteboardScene,
	WhiteboardStrokeStyle
} from "../study-studio"
import { computeWhiteboardFitView } from "../whiteboard-geometry"

const MAX_MINDMAP_HISTORY = 40

const mindMapContainsNode = (root: MindMapNode, targetId: string): boolean => {
	if (root.id === targetId) {
		return true
	}
	for (const child of root.children) {
		if (mindMapContainsNode(child, targetId)) {
			return true
		}
	}
	return false
}

const collectMindMapSubtreeIds = (
	root: MindMapNode,
	targetId: string
): ReadonlySet<string> => {
	const collected = new Set<string>([targetId])
	const collectAll = (node: MindMapNode): void => {
		collected.add(node.id)
		for (const child of node.children) {
			collectAll(child)
		}
	}
	const findTarget = (node: MindMapNode): boolean => {
		if (node.id === targetId) {
			collectAll(node)
			return true
		}
		for (const child of node.children) {
			if (findTarget(child)) {
				return true
			}
		}
		return false
	}
	findTarget(root)
	return collected
}

const mindMapContainsCrossLink = (
	root: MindMapNode,
	linkId: string
): boolean => (root.crossLinks ?? []).some((link) => link.id === linkId)

const resolveSurvivingCrossLinkId = (
	root: MindMapNode,
	selectedCrossLinkId: string | null
): string | null =>
	selectedCrossLinkId !== null &&
	mindMapContainsCrossLink(root, selectedCrossLinkId)
		? selectedCrossLinkId
		: null

export const applyMindMapNodeMoves = (
	root: MindMapNode,
	moves: ReadonlyArray<{
		readonly nodeId: string
		readonly x: number
		readonly y: number
	}>
): { readonly nextRoot: MindMapNode; readonly changed: boolean } => {
	if (moves.length === 0) {
		return { nextRoot: root, changed: false }
	}
	const moveById = new Map<string, { readonly x: number; readonly y: number }>()
	for (const move of moves) {
		moveById.set(move.nodeId, snapMindMapPosition(move.x, move.y))
	}
	let changed = false
	const visit = (node: MindMapNode): MindMapNode => {
		const nextPos = moveById.get(node.id)
		const nextChildren =
			node.children.length > 0 ? node.children.map(visit) : node.children
		const childrenChanged = nextChildren.some(
			(child, idx) => child !== node.children[idx]
		)
		const posChanged =
			nextPos !== undefined &&
			(node.position?.x !== nextPos.x || node.position?.y !== nextPos.y)
		if (!posChanged && !childrenChanged) {
			return node
		}
		if (posChanged) {
			changed = true
		}
		return {
			...node,
			...(posChanged && nextPos !== undefined ? { position: nextPos } : {}),
			children: childrenChanged ? nextChildren : node.children
		}
	}
	const nextRoot = visit(root)
	return { nextRoot, changed }
}

const pruneWhiteboardSelectedIds = (
	scene: WhiteboardScene,
	selectedIds: ReadonlyArray<string>
): ReadonlyArray<string> => {
	if (selectedIds.length === 0) {
		return selectedIds
	}
	const surviving = new Set(scene.elements.map((el) => el.id))
	return selectedIds.filter((id) => surviving.has(id))
}

const makeRange = (n: number): ReadonlyArray<number> =>
	globalThis.Array.from({ length: n }, (_, idx) => idx)

const rotateDeckOrder = (
	indices: ReadonlyArray<number>
): ReadonlyArray<number> => {
	if (indices.length <= 1) {
		return [...indices]
	}
	const evens = indices.filter((_, idx) => idx % 2 === 0)
	const odds = indices.filter((_, idx) => idx % 2 === 1).reverse()
	return [...odds, ...evens]
}

export const FlashcardDeckRoot = Machine.state({
	fields: {
		deck: FlashcardDeck,
		order: Schema.Array(Schema.Finite),
		position: Schema.Finite,
		flipped: Schema.Boolean,
		knownIndices: Schema.Array(Schema.Finite),
		missedIndices: Schema.Array(Schema.Finite)
	},
	states: {
		Active: {}
	}
})

export const FlashcardDeckEvents = Machine.events({
	ToggleFlip: {},
	GoToPosition: {
		position: Schema.Finite
	},
	MarkCard: {
		knewIt: Schema.Boolean
	},
	ShuffleDeck: {},
	RestartAll: {},
	PracticeMissed: {}
})

export const FlashcardDeckMachine = Machine.make({
	root: FlashcardDeckRoot,
	input: FlashcardDeck,
	events: FlashcardDeckEvents
}).handle({
	root: ({ input }) => ({
		deck: input,
		order: makeRange(input.cards.length),
		position: 0,
		flipped: false,
		knownIndices: [],
		missedIndices: []
	}),
	initial: {
		target: "Active"
	},
	on: {},
	states: {
		Active: {
			on: {
				ToggleFlip: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							deck: root.deck,
							order: root.order,
							position: root.position,
							flipped: !root.flipped,
							knownIndices: root.knownIndices,
							missedIndices: root.missedIndices
						}
					})
				},
				GoToPosition: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const maxPosition = Math.max(0, root.order.length - 1)
						const clampedPosition = Number.isFinite(event.position)
							? Math.max(0, Math.min(maxPosition, Math.trunc(event.position)))
							: root.position
						return {
							target: undefined,
							update: {
								deck: root.deck,
								order: root.order,
								position: clampedPosition,
								flipped:
									clampedPosition === root.position ? root.flipped : false,
								knownIndices: root.knownIndices,
								missedIndices: root.missedIndices
							}
						}
					}
				},
				MarkCard: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const idx = root.order[root.position]
						if (idx === undefined) {
							return {
								target: undefined,
								update: {
									deck: root.deck,
									order: root.order,
									position: root.position,
									flipped: root.flipped,
									knownIndices: root.knownIndices,
									missedIndices: root.missedIndices
								}
							}
						}
						const nextKnown = new Set(root.knownIndices)
						const nextMissed = new Set(root.missedIndices)
						if (event.knewIt) {
							nextKnown.add(idx)
							nextMissed.delete(idx)
						} else {
							nextKnown.delete(idx)
							nextMissed.add(idx)
						}
						return {
							target: undefined,
							update: {
								deck: root.deck,
								order: root.order,
								position: Math.max(
									0,
									Math.min(root.order.length, root.position + 1)
								),
								flipped: false,
								knownIndices: [...nextKnown],
								missedIndices: [...nextMissed]
							}
						}
					}
				},
				ShuffleDeck: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							deck: root.deck,
							order: rotateDeckOrder(root.order),
							position: 0,
							flipped: false,
							knownIndices: root.knownIndices,
							missedIndices: root.missedIndices
						}
					})
				},
				RestartAll: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							deck: root.deck,
							order: makeRange(root.deck.cards.length),
							position: 0,
							flipped: false,
							knownIndices: [],
							missedIndices: []
						}
					})
				},
				PracticeMissed: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							deck: root.deck,
							order:
								root.missedIndices.length > 0
									? [...root.missedIndices]
									: makeRange(root.deck.cards.length),
							position: 0,
							flipped: false,
							knownIndices: [],
							missedIndices: []
						}
					})
				}
			}
		}
	}
})

export const RapidQuizRoot = Machine.state({
	fields: {
		quiz: RapidQuizDeck,
		index: Schema.Finite,
		answers: Schema.Array(Schema.NullOr(Schema.Finite)),
		showHint: Schema.Boolean
	},
	states: {
		Active: {}
	}
})

export const RapidQuizEvents = Machine.events({
	SelectOption: {
		optionIndex: Schema.Finite
	},
	ToggleHint: {},
	GoToQuestion: {
		index: Schema.Finite
	},
	RestartQuiz: {}
})

export const RapidQuizMachine = Machine.make({
	root: RapidQuizRoot,
	input: RapidQuizDeck,
	events: RapidQuizEvents
}).handle({
	root: ({ input }) => ({
		quiz: input,
		index: 0,
		answers: input.questions.map(() => null),
		showHint: false
	}),
	initial: {
		target: "Active"
	},
	on: {},
	states: {
		Active: {
			on: {
				SelectOption: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const activeQuestion = root.quiz.questions[root.index]
						if (
							activeQuestion === undefined ||
							!Number.isInteger(event.optionIndex) ||
							event.optionIndex < 0 ||
							event.optionIndex >= activeQuestion.options.length
						) {
							return {
								target: undefined,
								update: root
							}
						}
						const currentAnswer = root.answers[root.index] ?? null
						if (currentAnswer !== null) {
							return {
								target: undefined,
								update: {
									quiz: root.quiz,
									index: root.index,
									answers: root.answers,
									showHint: root.showHint
								}
							}
						}
						const nextAnswers = [...root.answers]
						nextAnswers[root.index] = event.optionIndex
						return {
							target: undefined,
							update: {
								quiz: root.quiz,
								index: root.index,
								answers: nextAnswers,
								showHint: root.showHint
							}
						}
					}
				},
				ToggleHint: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							quiz: root.quiz,
							index: root.index,
							answers: root.answers,
							showHint: !root.showHint
						}
					})
				},
				GoToQuestion: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							quiz: root.quiz,
							index: Math.max(
								0,
								Math.min(
									root.quiz.questions.length,
									Number.isFinite(event.index)
										? Math.trunc(event.index)
										: root.index
								)
							),
							answers: root.answers,
							showHint: false
						}
					})
				},
				RestartQuiz: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							quiz: root.quiz,
							index: 0,
							answers: root.quiz.questions.map(() => null),
							showHint: false
						}
					})
				}
			}
		}
	}
})

export const MindMapInspectorViewModeSchema = Schema.Literals([
	"write",
	"preview"
])
export type MindMapInspectorViewMode =
	typeof MindMapInspectorViewModeSchema.Type

export const MindMapNodeEditDraftSchema = Schema.Struct({
	nodeId: Schema.String,
	label: Schema.String,
	detailMarkdown: Schema.String,
	category: MindMapNodeCategory
})
export type MindMapNodeEditDraft = typeof MindMapNodeEditDraftSchema.Type

export const MindMapViewerRoot = Machine.state({
	fields: {
		rootNode: MindMapNodeSchema,
		expandedIds: Schema.Array(Schema.String),
		selectedNodeId: Schema.String,
		selectedCrossLinkId: Schema.NullOr(Schema.String),
		past: Schema.Array(MindMapNodeSchema),
		future: Schema.Array(MindMapNodeSchema),
		editingDraft: Schema.NullOr(MindMapNodeEditDraftSchema),
		inspectorViewMode: MindMapInspectorViewModeSchema
	},
	states: {
		Active: {}
	}
})

export const MindMapNodeMoveSchema = Schema.Struct({
	nodeId: Schema.String,
	x: Schema.Finite,
	y: Schema.Finite
})
export type MindMapNodeMove = typeof MindMapNodeMoveSchema.Type

export const MindMapViewerEvents = Machine.events({
	SelectNode: {
		nodeId: Schema.String
	},
	SelectCrossLink: {
		linkId: Schema.NullOr(Schema.String)
	},
	ToggleBranch: {
		nodeId: Schema.String
	},
	ExpandAll: {
		allBranchIds: Schema.Array(Schema.String)
	},
	CollapseAll: {},
	MoveNodes: {
		moves: Schema.Array(MindMapNodeMoveSchema)
	},
	TidyLayout: {},
	AddCrossLink: {
		fromNodeId: Schema.String,
		toNodeId: Schema.String,
		label: Schema.optional(Schema.String)
	},
	UpdateCrossLinkLabel: {
		linkId: Schema.String,
		label: Schema.String
	},
	DeleteCrossLink: {
		linkId: Schema.String
	},
	ApplyTreeOps: {
		ops: Schema.Array(MindMapOpSchema)
	},
	ReplaceRootNode: {
		rootNode: MindMapNodeSchema
	},
	UndoTree: {},
	RedoTree: {},
	StartEditingNode: {
		nodeId: Schema.String
	},
	UpdateEditingDraft: {
		label: Schema.optional(Schema.String),
		detailMarkdown: Schema.optional(Schema.String),
		category: Schema.optional(MindMapNodeCategory)
	},
	CommitEditingDraft: {},
	CancelEditingDraft: {},
	AddChildBlock: {
		parentId: Schema.String,
		defaultLabel: Schema.String,
		category: Schema.optional(MindMapNodeCategory),
		startEditing: Schema.optional(Schema.Boolean)
	},
	AddSiblingBlock: {
		nodeId: Schema.String,
		defaultLabel: Schema.String,
		category: Schema.optional(MindMapNodeCategory),
		startEditing: Schema.optional(Schema.Boolean)
	},
	DeleteSelectedBlock: {
		nodeId: Schema.optional(Schema.String)
	},
	SetInspectorViewMode: {
		mode: MindMapInspectorViewModeSchema
	},
	PatchNodeContent: {
		nodeId: Schema.String,
		label: Schema.optional(Schema.String),
		detailMarkdown: Schema.optional(Schema.String),
		category: Schema.optional(MindMapNodeCategory)
	}
})

type MindMapViewerStateSchemas = {
	readonly "": typeof MindMapViewerRoot extends Machine.State<infer Node>
		? Node
		: never
}

export type MindMapViewerMachineType = Machine.Machine<
	MindMapViewerStateSchemas,
	Machine.Machine.EventProtocolSchemas<typeof MindMapViewerEvents>,
	typeof MindMapNodeSchema,
	never
>

export const MindMapViewerMachine: MindMapViewerMachineType = Machine.make({
	root: MindMapViewerRoot,
	input: MindMapNodeSchema,
	events: MindMapViewerEvents
}).handle({
	root: ({ input }) => {
		const pruned = pruneOrphanMindMapCrossLinks(input)
		const initialExpanded = [
			pruned.id,
			...pruned.children.slice(0, 2).map((child) => child.id)
		]
		return {
			rootNode: pruned,
			expandedIds: initialExpanded,
			selectedNodeId: pruned.id,
			selectedCrossLinkId: null,
			past: [],
			future: [],
			editingDraft: null,
			inspectorViewMode: "write"
		}
	},
	initial: {
		target: "Active"
	},
	on: {},
	states: {
		Active: {
			on: {
				SelectNode: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						if (!mindMapContainsNode(root.rootNode, event.nodeId)) {
							return {
								target: undefined,
								update: root
							}
						}
						return {
							target: undefined,
							update: {
								...root,
								selectedNodeId: event.nodeId,
								selectedCrossLinkId: null,
								editingDraft:
									root.editingDraft?.nodeId === event.nodeId
										? root.editingDraft
										: null
							}
						}
					}
				},
				SelectCrossLink: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							...root,
							selectedCrossLinkId: resolveSurvivingCrossLinkId(
								root.rootNode,
								event.linkId
							),
							editingDraft: null
						}
					})
				},
				ToggleBranch: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						if (
							event.nodeId === root.rootNode.id ||
							!mindMapContainsNode(root.rootNode, event.nodeId)
						) {
							return {
								target: undefined,
								update: root
							}
						}
						const next = new Set(root.expandedIds)
						next.add(root.rootNode.id)
						if (next.has(event.nodeId)) {
							const subtreeIds = collectMindMapSubtreeIds(
								root.rootNode,
								event.nodeId
							)
							for (const openId of root.expandedIds) {
								if (
									openId !== root.rootNode.id &&
									(subtreeIds.has(openId) || openId === event.nodeId)
								) {
									next.delete(openId)
								}
							}
						} else {
							next.add(event.nodeId)
						}
						return {
							target: undefined,
							update: {
								...root,
								expandedIds: [...next]
							}
						}
					}
				},
				ExpandAll: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const next = new Set<string>([root.rootNode.id])
						for (const id of event.allBranchIds) {
							if (mindMapContainsNode(root.rootNode, id)) {
								next.add(id)
							}
						}
						return {
							target: undefined,
							update: {
								...root,
								expandedIds: [...next]
							}
						}
					}
				},
				CollapseAll: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							...root,
							expandedIds: [root.rootNode.id]
						}
					})
				},
				MoveNodes: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const moved = applyMindMapNodeMoves(root.rootNode, event.moves)
						if (!moved.changed) {
							return { target: undefined, update: root }
						}
						return {
							target: undefined,
							update: {
								...root,
								rootNode: moved.nextRoot,
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: []
							}
						}
					}
				},
				TidyLayout: {
					target: "Active",
					update: "root",
					data: ({ root }) => {
						const tidied = clearAllMindMapPositions(root.rootNode)
						if (tidied === root.rootNode) {
							return { target: undefined, update: root }
						}
						return {
							target: undefined,
							update: {
								...root,
								rootNode: tidied,
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: []
							}
						}
					}
				},
				AddCrossLink: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const validation = validateMindMapCrossLink(
							root.rootNode,
							event.fromNodeId,
							event.toNodeId
						)
						if (!validation.valid) {
							return { target: undefined, update: root }
						}
						const trimmedLabel = event.label?.trim()
						const nextLink: MindMapCrossLink = {
							id: validation.linkId,
							fromNodeId: event.fromNodeId,
							toNodeId: event.toNodeId,
							...(trimmedLabel !== undefined && trimmedLabel.length > 0
								? { label: trimmedLabel }
								: {})
						}
						const nextRoot: MindMapNode = {
							...root.rootNode,
							crossLinks: [...(root.rootNode.crossLinks ?? []), nextLink]
						}
						return {
							target: undefined,
							update: {
								...root,
								rootNode: nextRoot,
								selectedCrossLinkId: nextLink.id,
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: [],
								editingDraft: null
							}
						}
					}
				},
				UpdateCrossLinkLabel: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const existingLinks = root.rootNode.crossLinks ?? []
						const idx = existingLinks.findIndex(
							(link) => link.id === event.linkId
						)
						const targetLink = idx >= 0 ? existingLinks[idx] : undefined
						if (targetLink === undefined) {
							return { target: undefined, update: root }
						}
						const trimmed = event.label.trim()
						if ((targetLink.label ?? "") === trimmed) {
							return { target: undefined, update: root }
						}
						const updatedLink: MindMapCrossLink = {
							id: targetLink.id,
							fromNodeId: targetLink.fromNodeId,
							toNodeId: targetLink.toNodeId,
							...(trimmed.length > 0 ? { label: trimmed } : {})
						}
						const nextLinks = existingLinks.map((link) =>
							link.id === event.linkId ? updatedLink : link
						)
						return {
							target: undefined,
							update: {
								...root,
								rootNode: {
									...root.rootNode,
									crossLinks: nextLinks
								},
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: []
							}
						}
					}
				},
				DeleteCrossLink: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const existingLinks = root.rootNode.crossLinks ?? []
						const nextLinks = existingLinks.filter(
							(link) => link.id !== event.linkId
						)
						if (nextLinks.length === existingLinks.length) {
							return { target: undefined, update: root }
						}
						const { crossLinks: _prev, ...rootRest } = root.rootNode
						const nextRoot: MindMapNode = {
							...rootRest,
							...(nextLinks.length > 0 ? { crossLinks: nextLinks } : {})
						}
						return {
							target: undefined,
							update: {
								...root,
								rootNode: nextRoot,
								selectedCrossLinkId:
									root.selectedCrossLinkId === event.linkId
										? null
										: resolveSurvivingCrossLinkId(
												nextRoot,
												root.selectedCrossLinkId
											),
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: []
							}
						}
					}
				},
				ApplyTreeOps: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const compiled = compileMindMapOps(root.rootNode, event.ops)
						const nextExpanded = new Set(
							root.expandedIds.filter((id) =>
								mindMapContainsNode(compiled.nextRoot, id)
							)
						)
						for (const id of compiled.expandedIdsToInclude) {
							if (mindMapContainsNode(compiled.nextRoot, id)) {
								nextExpanded.add(id)
							}
						}
						const nextSelectedNodeId =
							compiled.focusNodeId !== null &&
							mindMapContainsNode(compiled.nextRoot, compiled.focusNodeId)
								? compiled.focusNodeId
								: mindMapContainsNode(compiled.nextRoot, root.selectedNodeId)
									? root.selectedNodeId
									: compiled.nextRoot.id
						return {
							target: undefined,
							update: {
								...root,
								rootNode: compiled.nextRoot,
								expandedIds: [...nextExpanded],
								selectedNodeId: nextSelectedNodeId,
								selectedCrossLinkId: resolveSurvivingCrossLinkId(
									compiled.nextRoot,
									root.selectedCrossLinkId
								),
								past: compiled.changed
									? [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY)
									: root.past,
								future: compiled.changed ? [] : root.future,
								editingDraft: null
							}
						}
					}
				},
				ReplaceRootNode: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const sanitizedRoot = pruneOrphanMindMapCrossLinks(event.rootNode)
						const nextExpanded = new Set(
							root.expandedIds.filter((id) =>
								mindMapContainsNode(sanitizedRoot, id)
							)
						)
						nextExpanded.add(sanitizedRoot.id)
						const nextSelectedNodeId = mindMapContainsNode(
							sanitizedRoot,
							root.selectedNodeId
						)
							? root.selectedNodeId
							: sanitizedRoot.id
						return {
							target: undefined,
							update: {
								...root,
								rootNode: sanitizedRoot,
								expandedIds: [...nextExpanded],
								selectedNodeId: nextSelectedNodeId,
								selectedCrossLinkId: resolveSurvivingCrossLinkId(
									sanitizedRoot,
									root.selectedCrossLinkId
								),
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: [],
								editingDraft: null
							}
						}
					}
				},
				UndoTree: {
					target: "Active",
					update: "root",
					data: ({ root }) => {
						const previous = root.past[root.past.length - 1]
						if (previous === undefined) {
							return {
								target: undefined,
								update: {
									...root,
									editingDraft: null
								}
							}
						}
						const nextSelectedNodeId = mindMapContainsNode(
							previous,
							root.selectedNodeId
						)
							? root.selectedNodeId
							: previous.id
						const survivingExpanded = root.expandedIds.filter((id) =>
							mindMapContainsNode(previous, id)
						)
						const nextExpandedIds = survivingExpanded.includes(previous.id)
							? survivingExpanded
							: [previous.id, ...survivingExpanded]
						return {
							target: undefined,
							update: {
								...root,
								rootNode: previous,
								expandedIds: nextExpandedIds,
								selectedNodeId: nextSelectedNodeId,
								selectedCrossLinkId: resolveSurvivingCrossLinkId(
									previous,
									root.selectedCrossLinkId
								),
								past: root.past.slice(0, -1),
								future: [root.rootNode, ...root.future].slice(
									0,
									MAX_MINDMAP_HISTORY
								),
								editingDraft: null
							}
						}
					}
				},
				RedoTree: {
					target: "Active",
					update: "root",
					data: ({ root }) => {
						const next = root.future[0]
						if (next === undefined) {
							return {
								target: undefined,
								update: {
									...root,
									editingDraft: null
								}
							}
						}
						const nextSelectedNodeId = mindMapContainsNode(
							next,
							root.selectedNodeId
						)
							? root.selectedNodeId
							: next.id
						const survivingExpanded = root.expandedIds.filter((id) =>
							mindMapContainsNode(next, id)
						)
						const nextExpandedIds = survivingExpanded.includes(next.id)
							? survivingExpanded
							: [next.id, ...survivingExpanded]
						return {
							target: undefined,
							update: {
								...root,
								rootNode: next,
								expandedIds: nextExpandedIds,
								selectedNodeId: nextSelectedNodeId,
								selectedCrossLinkId: resolveSurvivingCrossLinkId(
									next,
									root.selectedCrossLinkId
								),
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: root.future.slice(1),
								editingDraft: null
							}
						}
					}
				},
				StartEditingNode: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const trail = resolveMindMapNodePath(root.rootNode, event.nodeId)
						const target = trail[trail.length - 1]
						if (target === undefined || target.id !== event.nodeId) {
							return {
								target: undefined,
								update: {
									...root,
									editingDraft: null
								}
							}
						}
						return {
							target: undefined,
							update: {
								...root,
								selectedNodeId: target.id,
								selectedCrossLinkId: null,
								editingDraft: {
									nodeId: target.id,
									label: target.label,
									detailMarkdown: target.detailMarkdown ?? "",
									category:
										target.id === root.rootNode.id ? "root" : target.category
								},
								inspectorViewMode: "write"
							}
						}
					}
				},
				UpdateEditingDraft: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						if (root.editingDraft === null) {
							return {
								target: undefined,
								update: {
									...root,
									editingDraft: null
								}
							}
						}
						const nextCategory =
							root.editingDraft.nodeId === root.rootNode.id
								? "root"
								: (event.category ?? root.editingDraft.category)
						return {
							target: undefined,
							update: {
								...root,
								editingDraft: {
									nodeId: root.editingDraft.nodeId,
									label: event.label ?? root.editingDraft.label,
									detailMarkdown:
										event.detailMarkdown ?? root.editingDraft.detailMarkdown,
									category: nextCategory
								}
							}
						}
					}
				},
				CommitEditingDraft: {
					target: "Active",
					update: "root",
					data: ({ root }) => {
						const draft = root.editingDraft
						if (draft === null) {
							return {
								target: undefined,
								update: {
									...root,
									editingDraft: null
								}
							}
						}
						const trimmedLabel = draft.label.trim()
						if (trimmedLabel.length === 0) {
							return {
								target: undefined,
								update: {
									...root,
									editingDraft: null
								}
							}
						}
						const trail = resolveMindMapNodePath(root.rootNode, draft.nodeId)
						const existing = trail[trail.length - 1]
						const trimmedDetail = draft.detailMarkdown.trim()
						const nextCategory =
							draft.nodeId === root.rootNode.id || existing?.category === "root"
								? "root"
								: draft.category
						const unchanged =
							existing !== undefined &&
							existing.id === draft.nodeId &&
							existing.label === trimmedLabel &&
							(existing.detailMarkdown ?? "") === trimmedDetail &&
							existing.category === nextCategory
						if (unchanged) {
							return {
								target: undefined,
								update: {
									...root,
									editingDraft: null
								}
							}
						}
						const compiled = compileMindMapOps(root.rootNode, [
							{
								op: "update_node",
								nodeId: draft.nodeId,
								label: trimmedLabel,
								detailMarkdown: trimmedDetail,
								category: nextCategory
							}
						])
						return {
							target: undefined,
							update: {
								...root,
								rootNode: compiled.nextRoot,
								selectedNodeId: draft.nodeId,
								past: compiled.changed
									? [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY)
									: root.past,
								future: compiled.changed ? [] : root.future,
								editingDraft: null
							}
						}
					}
				},
				CancelEditingDraft: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							...root,
							editingDraft: null
						}
					})
				},
				AddChildBlock: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const category =
							event.category !== undefined && event.category !== "root"
								? event.category
								: "step"
						const compiled = compileMindMapOps(root.rootNode, [
							{
								op: "add_branch",
								parentId: event.parentId,
								label: event.defaultLabel,
								category
							}
						])
						const newNodeId = compiled.focusNodeId
						const nextExpanded = new Set(root.expandedIds)
						for (const id of compiled.expandedIdsToInclude) {
							nextExpanded.add(id)
						}
						const shouldEdit =
							event.startEditing !== false &&
							compiled.changed &&
							newNodeId !== null
						return {
							target: undefined,
							update: {
								...root,
								rootNode: compiled.nextRoot,
								expandedIds: [...nextExpanded],
								selectedNodeId:
									newNodeId !== null ? newNodeId : root.selectedNodeId,
								selectedCrossLinkId: null,
								past: compiled.changed
									? [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY)
									: root.past,
								future: compiled.changed ? [] : root.future,
								editingDraft: shouldEdit
									? {
											nodeId: newNodeId,
											label: event.defaultLabel,
											detailMarkdown: "",
											category
										}
									: null,
								inspectorViewMode: shouldEdit
									? "write"
									: root.inspectorViewMode
							}
						}
					}
				},
				AddSiblingBlock: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const trail = resolveMindMapNodePath(root.rootNode, event.nodeId)
						const currentNode = trail[trail.length - 1]
						if (currentNode === undefined || currentNode.id !== event.nodeId) {
							return {
								target: undefined,
								update: root
							}
						}
						const parentNode =
							trail.length >= 2 ? trail[trail.length - 2] : root.rootNode
						const targetParentId = parentNode?.id ?? root.rootNode.id
						const inferredCategory =
							event.category !== undefined && event.category !== "root"
								? event.category
								: currentNode !== undefined && currentNode.category !== "root"
									? currentNode.category
									: "step"
						const compiled = compileMindMapOps(root.rootNode, [
							{
								op: "add_branch",
								parentId: targetParentId,
								label: event.defaultLabel,
								category: inferredCategory
							}
						])
						const newNodeId = compiled.focusNodeId
						const nextExpanded = new Set(root.expandedIds)
						for (const id of compiled.expandedIdsToInclude) {
							nextExpanded.add(id)
						}
						const shouldEdit =
							event.startEditing !== false &&
							compiled.changed &&
							newNodeId !== null
						return {
							target: undefined,
							update: {
								...root,
								rootNode: compiled.nextRoot,
								expandedIds: [...nextExpanded],
								selectedNodeId:
									newNodeId !== null ? newNodeId : root.selectedNodeId,
								selectedCrossLinkId: null,
								past: compiled.changed
									? [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY)
									: root.past,
								future: compiled.changed ? [] : root.future,
								editingDraft: shouldEdit
									? {
											nodeId: newNodeId,
											label: event.defaultLabel,
											detailMarkdown: "",
											category: inferredCategory
										}
									: null,
								inspectorViewMode: shouldEdit
									? "write"
									: root.inspectorViewMode
							}
						}
					}
				},
				DeleteSelectedBlock: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const targetId = event.nodeId ?? root.selectedNodeId
						const compiled = compileMindMapOps(root.rootNode, [
							{ op: "delete_node", nodeId: targetId }
						])
						if (!compiled.changed) {
							return {
								target: undefined,
								update: {
									...root,
									editingDraft: null
								}
							}
						}
						const prunedRoot = pruneOrphanMindMapCrossLinks(compiled.nextRoot)
						const nextSelectedNodeId =
							compiled.focusNodeId !== null &&
							mindMapContainsNode(prunedRoot, compiled.focusNodeId)
								? compiled.focusNodeId
								: prunedRoot.id
						return {
							target: undefined,
							update: {
								...root,
								rootNode: prunedRoot,
								expandedIds: root.expandedIds.filter((id) =>
									mindMapContainsNode(prunedRoot, id)
								),
								selectedNodeId: nextSelectedNodeId,
								selectedCrossLinkId: resolveSurvivingCrossLinkId(
									prunedRoot,
									root.selectedCrossLinkId
								),
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: [],
								editingDraft: null
							}
						}
					}
				},
				SetInspectorViewMode: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							...root,
							inspectorViewMode: event.mode
						}
					})
				},
				PatchNodeContent: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const trail = resolveMindMapNodePath(root.rootNode, event.nodeId)
						const existing = trail[trail.length - 1]
						if (existing === undefined || existing.id !== event.nodeId) {
							return { target: undefined, update: root }
						}
						const nextLabel =
							event.label !== undefined ? event.label.trim() : existing.label
						if (nextLabel.length === 0) {
							return { target: undefined, update: root }
						}
						const nextDetail =
							event.detailMarkdown !== undefined
								? event.detailMarkdown.trim()
								: (existing.detailMarkdown ?? "")
						const nextCategory =
							existing.id === root.rootNode.id || existing.category === "root"
								? "root"
								: (event.category ?? existing.category)
						const unchanged =
							existing.label === nextLabel &&
							(existing.detailMarkdown ?? "") === nextDetail &&
							existing.category === nextCategory
						if (unchanged) {
							return { target: undefined, update: root }
						}
						const compiled = compileMindMapOps(root.rootNode, [
							{
								op: "update_node",
								nodeId: event.nodeId,
								label: nextLabel,
								detailMarkdown: nextDetail,
								category: nextCategory
							}
						])
						return {
							target: undefined,
							update: {
								...root,
								rootNode: compiled.nextRoot,
								past: compiled.changed
									? [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY)
									: root.past,
								future: compiled.changed ? [] : root.future,
								editingDraft: null
							}
						}
					}
				}
			}
		}
	}
})

export const WhiteboardToolKindSchema = Schema.Literals([
	"select",
	"hand",
	"freedraw",
	"rectangle",
	"diamond",
	"ellipse",
	"arrow",
	"line",
	"text",
	"eraser"
])
export type WhiteboardToolKindSchema = typeof WhiteboardToolKindSchema.Type

export const StemWhiteboardRoot = Machine.state({
	fields: {
		past: Schema.Array(WhiteboardScene),
		present: WhiteboardScene,
		future: Schema.Array(WhiteboardScene),
		activeTool: WhiteboardToolKindSchema,
		strokeColor: WhiteboardColor,
		strokeWidth: Schema.Finite,
		strokeStyle: WhiteboardStrokeStyle,
		draftElement: Schema.NullOr(WhiteboardElement),
		selectedIds: Schema.Array(Schema.String)
	},
	states: {
		Active: {}
	}
})

export const StemWhiteboardEvents = Machine.events({
	SelectTool: {
		tool: WhiteboardToolKindSchema
	},
	SelectColor: {
		color: WhiteboardColor
	},
	SelectStrokeWidth: {
		width: Schema.Finite
	},
	SelectStrokeStyle: {
		strokeStyle: WhiteboardStrokeStyle
	},
	UpdateDraft: {
		draft: Schema.NullOr(WhiteboardElement)
	},
	PushScene: {
		scene: WhiteboardScene
	},
	UndoScene: {},
	RedoScene: {},
	ClearScene: {},
	SetBackground: {
		background: WhiteboardBackground
	},
	AdjustZoom: {
		delta: Schema.Finite,
		factor: Schema.optional(Schema.Finite),
		anchorX: Schema.optional(Schema.Finite),
		anchorY: Schema.optional(Schema.Finite)
	},
	ResetView: {},
	PanViewport: {
		x: Schema.Finite,
		y: Schema.Finite
	},
	ApplyCanvasOps: {
		ops: Schema.Array(WhiteboardCanvasOpSchema),
		viewportWidth: Schema.optional(Schema.Finite),
		viewportHeight: Schema.optional(Schema.Finite),
		fitPadding: Schema.optional(Schema.Finite)
	},
	FitView: {
		viewportWidth: Schema.Finite,
		viewportHeight: Schema.Finite,
		padding: Schema.optional(Schema.Finite)
	},
	SelectElements: {
		ids: Schema.Array(Schema.String)
	}
})

type StemWhiteboardStateSchemas = {
	readonly "": typeof StemWhiteboardRoot extends Machine.State<infer Node>
		? Node
		: never
}

export type StemWhiteboardMachineType = Machine.Machine<
	StemWhiteboardStateSchemas,
	Machine.Machine.EventProtocolSchemas<typeof StemWhiteboardEvents>,
	typeof WhiteboardScene,
	never
>

export const StemWhiteboardMachine: StemWhiteboardMachineType = Machine.make({
	root: StemWhiteboardRoot,
	input: WhiteboardScene,
	events: StemWhiteboardEvents
}).handle({
	root: ({ input }) => ({
		past: [],
		present: input,
		future: [],
		activeTool: "freedraw",
		strokeColor: DEFAULT_WHITEBOARD_STYLE.stroke,
		strokeWidth: DEFAULT_WHITEBOARD_STYLE.strokeWidth,
		strokeStyle: DEFAULT_WHITEBOARD_STYLE.strokeStyle,
		draftElement: null,
		selectedIds: []
	}),
	initial: {
		target: "Active"
	},
	on: {},
	states: {
		Active: {
			on: {
				SelectTool: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							past: root.past,
							present: root.present,
							future: root.future,
							activeTool: event.tool,
							strokeColor: root.strokeColor,
							strokeWidth: root.strokeWidth,
							strokeStyle: root.strokeStyle,
							draftElement:
								event.tool === "text" && root.draftElement?.type === "text"
									? root.draftElement
									: null,
							selectedIds: event.tool === "select" ? root.selectedIds : []
						}
					})
				},
				SelectColor: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							past: root.past,
							present: root.present,
							future: root.future,
							activeTool: root.activeTool,
							strokeColor: event.color,
							strokeWidth: root.strokeWidth,
							strokeStyle: root.strokeStyle,
							draftElement: root.draftElement,
							selectedIds: root.selectedIds
						}
					})
				},
				SelectStrokeWidth: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							past: root.past,
							present: root.present,
							future: root.future,
							activeTool: root.activeTool,
							strokeColor: root.strokeColor,
							strokeWidth: event.width,
							strokeStyle: root.strokeStyle,
							draftElement: root.draftElement,
							selectedIds: root.selectedIds
						}
					})
				},
				SelectStrokeStyle: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						if (root.selectedIds.length > 0) {
							const applied = applyWhiteboardStrokeStyleToElements(
								root.present,
								root.selectedIds,
								event.strokeStyle
							)
							if (applied.changed) {
								const nextHistory = pushWhiteboardHistory(
									{
										past: root.past,
										present: root.present,
										future: root.future
									},
									applied.scene
								)
								return {
									target: undefined,
									update: {
										past: nextHistory.past,
										present: nextHistory.present,
										future: nextHistory.future,
										activeTool: root.activeTool,
										strokeColor: root.strokeColor,
										strokeWidth: root.strokeWidth,
										strokeStyle: event.strokeStyle,
										draftElement: root.draftElement,
										selectedIds: root.selectedIds
									}
								}
							}
						}
						return {
							target: undefined,
							update: {
								past: root.past,
								present: root.present,
								future: root.future,
								activeTool: root.activeTool,
								strokeColor: root.strokeColor,
								strokeWidth: root.strokeWidth,
								strokeStyle: event.strokeStyle,
								draftElement: root.draftElement,
								selectedIds: root.selectedIds
							}
						}
					}
				},
				UpdateDraft: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							past: root.past,
							present: root.present,
							future: root.future,
							activeTool: root.activeTool,
							strokeColor: root.strokeColor,
							strokeWidth: root.strokeWidth,
							strokeStyle: root.strokeStyle,
							draftElement: event.draft,
							selectedIds: root.selectedIds
						}
					})
				},
				PushScene: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const nextHistory = pushWhiteboardHistory(
							{
								past: root.past,
								present: root.present,
								future: root.future
							},
							event.scene
						)
						return {
							target: undefined,
							update: {
								past: nextHistory.past,
								present: nextHistory.present,
								future: nextHistory.future,
								activeTool: root.activeTool,
								strokeColor: root.strokeColor,
								strokeWidth: root.strokeWidth,
								strokeStyle: root.strokeStyle,
								draftElement: null,
								selectedIds: pruneWhiteboardSelectedIds(
									nextHistory.present,
									root.selectedIds
								)
							}
						}
					}
				},
				UndoScene: {
					target: "Active",
					update: "root",
					data: ({ root }) => {
						const nextHistory = undoWhiteboardHistory({
							past: root.past,
							present: root.present,
							future: root.future
						})
						return {
							target: undefined,
							update: {
								past: nextHistory.past,
								present: nextHistory.present,
								future: nextHistory.future,
								activeTool: root.activeTool,
								strokeColor: root.strokeColor,
								strokeWidth: root.strokeWidth,
								strokeStyle: root.strokeStyle,
								draftElement: null,
								selectedIds: pruneWhiteboardSelectedIds(
									nextHistory.present,
									root.selectedIds
								)
							}
						}
					}
				},
				RedoScene: {
					target: "Active",
					update: "root",
					data: ({ root }) => {
						const nextHistory = redoWhiteboardHistory({
							past: root.past,
							present: root.present,
							future: root.future
						})
						return {
							target: undefined,
							update: {
								past: nextHistory.past,
								present: nextHistory.present,
								future: nextHistory.future,
								activeTool: root.activeTool,
								strokeColor: root.strokeColor,
								strokeWidth: root.strokeWidth,
								strokeStyle: root.strokeStyle,
								draftElement: null,
								selectedIds: pruneWhiteboardSelectedIds(
									nextHistory.present,
									root.selectedIds
								)
							}
						}
					}
				},
				ClearScene: {
					target: "Active",
					update: "root",
					data: ({ root }) => {
						if (root.present.elements.length === 0) {
							return {
								target: undefined,
								update: {
									...root,
									draftElement: null,
									selectedIds: []
								}
							}
						}
						const nextHistory = pushWhiteboardHistory(
							{
								past: root.past,
								present: root.present,
								future: root.future
							},
							{
								...emptyWhiteboardScene(),
								background: root.present.background,
								view: root.present.view
							}
						)
						return {
							target: undefined,
							update: {
								past: nextHistory.past,
								present: nextHistory.present,
								future: nextHistory.future,
								activeTool: root.activeTool,
								strokeColor: root.strokeColor,
								strokeWidth: root.strokeWidth,
								strokeStyle: root.strokeStyle,
								draftElement: null,
								selectedIds: []
							}
						}
					}
				},
				SetBackground: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							past: root.past,
							present: setWhiteboardBackground(root.present, event.background),
							future: root.future,
							activeTool: root.activeTool,
							strokeColor: root.strokeColor,
							strokeWidth: root.strokeWidth,
							strokeStyle: root.strokeStyle,
							draftElement: root.draftElement,
							selectedIds: root.selectedIds
						}
					})
				},
				AdjustZoom: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							past: root.past,
							present: applyWhiteboardZoom(root.present, {
								delta: event.delta,
								factor: event.factor,
								anchorX: event.anchorX,
								anchorY: event.anchorY
							}),
							future: root.future,
							activeTool: root.activeTool,
							strokeColor: root.strokeColor,
							strokeWidth: root.strokeWidth,
							strokeStyle: root.strokeStyle,
							draftElement: root.draftElement,
							selectedIds: root.selectedIds
						}
					})
				},
				ResetView: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							past: root.past,
							present: resetWhiteboardView(root.present),
							future: root.future,
							activeTool: root.activeTool,
							strokeColor: root.strokeColor,
							strokeWidth: root.strokeWidth,
							strokeStyle: root.strokeStyle,
							draftElement: root.draftElement,
							selectedIds: root.selectedIds
						}
					})
				},
				PanViewport: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							past: root.past,
							present: panWhiteboardView(root.present, event.x, event.y),
							future: root.future,
							activeTool: root.activeTool,
							strokeColor: root.strokeColor,
							strokeWidth: root.strokeWidth,
							strokeStyle: root.strokeStyle,
							draftElement: root.draftElement,
							selectedIds: root.selectedIds
						}
					})
				},
				ApplyCanvasOps: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const compiled = compileWhiteboardOps(root.present, event.ops, {
							...(event.viewportWidth !== undefined
								? { viewportWidth: event.viewportWidth }
								: {}),
							...(event.viewportHeight !== undefined
								? { viewportHeight: event.viewportHeight }
								: {}),
							...(event.fitPadding !== undefined
								? { fitPadding: event.fitPadding }
								: {})
						})
						const nextSelectedIds = pruneWhiteboardSelectedIds(
							compiled.nextScene,
							root.selectedIds
						)
						if (compiled.elementsChanged) {
							const sceneToCommit: WhiteboardScene = compiled.didFitView
								? compiled.nextScene
								: {
										...compiled.nextScene,
										view: root.present.view
									}
							const nextHistory = pushWhiteboardHistory(
								{
									past: root.past,
									present: root.present,
									future: root.future
								},
								sceneToCommit
							)
							return {
								target: undefined,
								update: {
									past: nextHistory.past,
									present: nextHistory.present,
									future: nextHistory.future,
									activeTool: root.activeTool,
									strokeColor: root.strokeColor,
									strokeWidth: root.strokeWidth,
									strokeStyle: root.strokeStyle,
									draftElement: null,
									selectedIds: nextSelectedIds
								}
							}
						}
						return {
							target: undefined,
							update: {
								past: root.past,
								present: compiled.nextScene,
								future: root.future,
								activeTool: root.activeTool,
								strokeColor: root.strokeColor,
								strokeWidth: root.strokeWidth,
								strokeStyle: root.strokeStyle,
								draftElement: root.draftElement,
								selectedIds: nextSelectedIds
							}
						}
					}
				},
				FitView: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							past: root.past,
							present: {
								...root.present,
								view: computeWhiteboardFitView(
									root.present.elements,
									event.viewportWidth,
									event.viewportHeight,
									event.padding
								)
							},
							future: root.future,
							activeTool: root.activeTool,
							strokeColor: root.strokeColor,
							strokeWidth: root.strokeWidth,
							strokeStyle: root.strokeStyle,
							draftElement: root.draftElement,
							selectedIds: root.selectedIds
						}
					})
				},
				SelectElements: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const validIds = new Set(root.present.elements.map((el) => el.id))
						const uniqueSelected = [
							...new Set(event.ids.filter((id) => validIds.has(id)))
						]
						return {
							target: undefined,
							update: {
								past: root.past,
								present: root.present,
								future: root.future,
								activeTool: root.activeTool,
								strokeColor: root.strokeColor,
								strokeWidth: root.strokeWidth,
								strokeStyle: root.strokeStyle,
								draftElement: root.draftElement,
								selectedIds: uniqueSelected
							}
						}
					}
				}
			}
		}
	}
})

export const StudyStudioTabSchema = Schema.Literals([
	"flashcards",
	"quiz",
	"mindmap",
	"whiteboard"
])
export type StudyStudioTabSchema = typeof StudyStudioTabSchema.Type

export const ConceptStudyStudioRoot = Machine.state({
	fields: {
		activeTab: StudyStudioTabSchema,
		customCardFront: Schema.String,
		customCardBack: Schema.String,
		customCardCategory: FlashcardCategory,
		customBranchLabel: Schema.String,
		importedQuizJson: Schema.NullOr(Schema.String)
	},
	states: {
		Active: {}
	}
})

export const ConceptStudyStudioEvents = Machine.events({
	SelectTab: {
		tab: StudyStudioTabSchema
	},
	UpdateCustomCardFront: {
		value: Schema.String
	},
	UpdateCustomCardBack: {
		value: Schema.String
	},
	UpdateCustomCardCategory: {
		category: FlashcardCategory
	},
	ClearCustomCardDraft: {},
	UpdateCustomBranchLabel: {
		value: Schema.String
	},
	SetImportedQuizJson: {
		json: Schema.NullOr(Schema.String)
	}
})

export const ConceptStudyStudioMachine = Machine.make({
	root: ConceptStudyStudioRoot,
	input: StudyStudioTabSchema,
	events: ConceptStudyStudioEvents
}).handle({
	root: ({ input }) => ({
		activeTab: input,
		customCardFront: "",
		customCardBack: "",
		customCardCategory: "concept",
		customBranchLabel: "",
		importedQuizJson: null
	}),
	initial: {
		target: "Active"
	},
	on: {},
	states: {
		Active: {
			on: {
				SelectTab: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							activeTab: event.tab,
							customCardFront: root.customCardFront,
							customCardBack: root.customCardBack,
							customCardCategory: root.customCardCategory,
							customBranchLabel: root.customBranchLabel,
							importedQuizJson: root.importedQuizJson
						}
					})
				},
				UpdateCustomCardFront: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							activeTab: root.activeTab,
							customCardFront: event.value,
							customCardBack: root.customCardBack,
							customCardCategory: root.customCardCategory,
							customBranchLabel: root.customBranchLabel,
							importedQuizJson: root.importedQuizJson
						}
					})
				},
				UpdateCustomCardBack: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							activeTab: root.activeTab,
							customCardFront: root.customCardFront,
							customCardBack: event.value,
							customCardCategory: root.customCardCategory,
							customBranchLabel: root.customBranchLabel,
							importedQuizJson: root.importedQuizJson
						}
					})
				},
				UpdateCustomCardCategory: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							activeTab: root.activeTab,
							customCardFront: root.customCardFront,
							customCardBack: root.customCardBack,
							customCardCategory: event.category,
							customBranchLabel: root.customBranchLabel,
							importedQuizJson: root.importedQuizJson
						}
					})
				},
				ClearCustomCardDraft: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							activeTab: root.activeTab,
							customCardFront: "",
							customCardBack: "",
							customCardCategory: root.customCardCategory,
							customBranchLabel: root.customBranchLabel,
							importedQuizJson: root.importedQuizJson
						}
					})
				},
				UpdateCustomBranchLabel: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							activeTab: root.activeTab,
							customCardFront: root.customCardFront,
							customCardBack: root.customCardBack,
							customCardCategory: root.customCardCategory,
							customBranchLabel: event.value,
							importedQuizJson: root.importedQuizJson
						}
					})
				},
				SetImportedQuizJson: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							activeTab: root.activeTab,
							customCardFront: root.customCardFront,
							customCardBack: root.customCardBack,
							customCardCategory: root.customCardCategory,
							customBranchLabel: root.customBranchLabel,
							importedQuizJson: event.json
						}
					})
				}
			}
		}
	}
})

export const StudyStudioChromeInput = Schema.Struct({
	initialTool: StudyStudioTabSchema,
	initialPanelFolded: Schema.optional(Schema.Boolean)
})
export type StudyStudioChromeInput = typeof StudyStudioChromeInput.Type

export const StudyStudioChromeRoot = Machine.state({
	fields: {
		activeTool: StudyStudioTabSchema,
		panelFolded: Schema.Boolean
	},
	states: {
		Active: {}
	}
})

export const StudyStudioChromeEvents = Machine.events({
	SelectTool: {
		tool: StudyStudioTabSchema
	},
	TogglePanelFold: {},
	SetPanelFolded: {
		folded: Schema.Boolean
	}
})

export const StudyStudioChromeMachine = Machine.make({
	root: StudyStudioChromeRoot,
	input: StudyStudioChromeInput,
	events: StudyStudioChromeEvents
}).handle({
	root: ({ input }) => ({
		activeTool: input.initialTool,
		panelFolded: input.initialPanelFolded ?? false
	}),
	initial: {
		target: "Active"
	},
	on: {},
	states: {
		Active: {
			on: {
				SelectTool: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							activeTool: event.tool,
							panelFolded: root.panelFolded
						}
					})
				},
				TogglePanelFold: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							activeTool: root.activeTool,
							panelFolded: !root.panelFolded
						}
					})
				},
				SetPanelFolded: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							activeTool: root.activeTool,
							panelFolded: event.folded
						}
					})
				}
			}
		}
	}
})
