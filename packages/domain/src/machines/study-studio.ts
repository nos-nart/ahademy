import { Machine } from "@typeonce/effect-machine"
import { Schema } from "effect"
import {
	compileMindMapOps,
	compileWhiteboardOps,
	MindMapOpSchema,
	WhiteboardCanvasOpSchema
} from "../ai/studio-canvas-ops"
import {
	applyWhiteboardZoom,
	DEFAULT_WHITEBOARD_STYLE,
	emptyWhiteboardScene,
	FlashcardCategory,
	FlashcardDeck,
	type MindMapNode,
	MindMapNodeCategory,
	MindMapNodeSchema,
	panWhiteboardView,
	pushWhiteboardHistory,
	RapidQuizDeck,
	redoWhiteboardHistory,
	resetWhiteboardView,
	resolveMindMapNodePath,
	setWhiteboardBackground,
	undoWhiteboardHistory,
	WhiteboardBackground,
	WhiteboardColor,
	WhiteboardElement,
	WhiteboardScene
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
		order: Schema.Array(Schema.Number),
		position: Schema.Number,
		flipped: Schema.Boolean,
		knownIndices: Schema.Array(Schema.Number),
		missedIndices: Schema.Array(Schema.Number)
	},
	states: {
		Active: {}
	}
})

export const FlashcardDeckEvents = Machine.events({
	ToggleFlip: {},
	GoToPosition: {
		position: Schema.Number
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
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							deck: root.deck,
							order: root.order,
							position: Math.max(0, Math.min(root.order.length, event.position)),
							flipped: false,
							knownIndices: root.knownIndices,
							missedIndices: root.missedIndices
						}
					})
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
		index: Schema.Number,
		answers: Schema.Array(Schema.NullOr(Schema.Number)),
		showHint: Schema.Boolean
	},
	states: {
		Active: {}
	}
})

export const RapidQuizEvents = Machine.events({
	SelectOption: {
		optionIndex: Schema.Number
	},
	ToggleHint: {},
	GoToQuestion: {
		index: Schema.Number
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
								Math.min(root.quiz.questions.length, event.index)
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
		zoom: Schema.Number,
		panX: Schema.Number,
		panY: Schema.Number,
		past: Schema.Array(MindMapNodeSchema),
		future: Schema.Array(MindMapNodeSchema),
		editingDraft: Schema.NullOr(MindMapNodeEditDraftSchema),
		inspectorViewMode: MindMapInspectorViewModeSchema
	},
	states: {
		Active: {}
	}
})

export const MindMapViewerEvents = Machine.events({
	SelectNode: {
		nodeId: Schema.String
	},
	ToggleBranch: {
		nodeId: Schema.String
	},
	ExpandAll: {
		allBranchIds: Schema.Array(Schema.String)
	},
	CollapseAll: {},
	AdjustZoom: {
		delta: Schema.Number
	},
	ResetView: {},
	PanBy: {
		dx: Schema.Number,
		dy: Schema.Number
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
	root: ({ input }) => ({
		rootNode: input,
		expandedIds: ["0", "0.0", "0.1"],
		selectedNodeId: "0",
		zoom: 1,
		panX: 0,
		panY: 0,
		past: [],
		future: [],
		editingDraft: null,
		inspectorViewMode: "write"
	}),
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
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							rootNode: root.rootNode,
							expandedIds: root.expandedIds,
							selectedNodeId: event.nodeId,
							zoom: root.zoom,
							panX: root.panX,
							panY: root.panY,
							past: root.past,
							future: root.future,
							editingDraft:
								root.editingDraft?.nodeId === event.nodeId
									? root.editingDraft
									: null,
							inspectorViewMode: root.inspectorViewMode
						}
					})
				},
				ToggleBranch: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const next = new Set(root.expandedIds)
						if (next.has(event.nodeId)) {
							for (const openId of root.expandedIds) {
								if (
									openId === event.nodeId ||
									openId.startsWith(`${event.nodeId}.`)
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
								rootNode: root.rootNode,
								expandedIds: [...next],
								selectedNodeId: root.selectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: root.past,
								future: root.future,
								editingDraft: root.editingDraft,
								inspectorViewMode: root.inspectorViewMode
							}
						}
					}
				},
				ExpandAll: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							rootNode: root.rootNode,
							expandedIds: [...event.allBranchIds],
							selectedNodeId: root.selectedNodeId,
							zoom: root.zoom,
							panX: root.panX,
							panY: root.panY,
							past: root.past,
							future: root.future,
							editingDraft: root.editingDraft,
							inspectorViewMode: root.inspectorViewMode
						}
					})
				},
				CollapseAll: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							rootNode: root.rootNode,
							expandedIds: ["0"],
							selectedNodeId: root.selectedNodeId,
							zoom: root.zoom,
							panX: root.panX,
							panY: root.panY,
							past: root.past,
							future: root.future,
							editingDraft: root.editingDraft,
							inspectorViewMode: root.inspectorViewMode
						}
					})
				},
				AdjustZoom: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							rootNode: root.rootNode,
							expandedIds: root.expandedIds,
							selectedNodeId: root.selectedNodeId,
							zoom: Math.max(0.6, Math.min(1.6, root.zoom + event.delta)),
							panX: root.panX,
							panY: root.panY,
							past: root.past,
							future: root.future,
							editingDraft: root.editingDraft,
							inspectorViewMode: root.inspectorViewMode
						}
					})
				},
				ResetView: {
					target: "Active",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							rootNode: root.rootNode,
							expandedIds: root.expandedIds,
							selectedNodeId: root.selectedNodeId,
							zoom: 1,
							panX: 0,
							panY: 0,
							past: root.past,
							future: root.future,
							editingDraft: root.editingDraft,
							inspectorViewMode: root.inspectorViewMode
						}
					})
				},
				PanBy: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							rootNode: root.rootNode,
							expandedIds: root.expandedIds,
							selectedNodeId: root.selectedNodeId,
							zoom: root.zoom,
							panX: root.panX + event.dx,
							panY: root.panY + event.dy,
							past: root.past,
							future: root.future,
							editingDraft: root.editingDraft,
							inspectorViewMode: root.inspectorViewMode
						}
					})
				},
				ApplyTreeOps: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const compiled = compileMindMapOps(root.rootNode, event.ops)
						const nextExpanded = new Set(root.expandedIds)
						for (const id of compiled.expandedIdsToInclude) {
							nextExpanded.add(id)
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
								rootNode: compiled.nextRoot,
								expandedIds: [...nextExpanded],
								selectedNodeId: nextSelectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: compiled.changed
									? [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY)
									: root.past,
								future: compiled.changed ? [] : root.future,
								editingDraft: null,
								inspectorViewMode: root.inspectorViewMode
							}
						}
					}
				},
				ReplaceRootNode: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const nextExpanded = new Set(root.expandedIds)
						nextExpanded.add(event.rootNode.id)
						const nextSelectedNodeId = mindMapContainsNode(
							event.rootNode,
							root.selectedNodeId
						)
							? root.selectedNodeId
							: event.rootNode.id
						return {
							target: undefined,
							update: {
								rootNode: event.rootNode,
								expandedIds: [...nextExpanded],
								selectedNodeId: nextSelectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: [],
								editingDraft: null,
								inspectorViewMode: root.inspectorViewMode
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
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: null,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						const nextSelectedNodeId = mindMapContainsNode(
							previous,
							root.selectedNodeId
						)
							? root.selectedNodeId
							: previous.id
						return {
							target: undefined,
							update: {
								rootNode: previous,
								expandedIds: root.expandedIds,
								selectedNodeId: nextSelectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: root.past.slice(0, -1),
								future: [root.rootNode, ...root.future].slice(
									0,
									MAX_MINDMAP_HISTORY
								),
								editingDraft: null,
								inspectorViewMode: root.inspectorViewMode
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
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: null,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						const nextSelectedNodeId = mindMapContainsNode(
							next,
							root.selectedNodeId
						)
							? root.selectedNodeId
							: next.id
						return {
							target: undefined,
							update: {
								rootNode: next,
								expandedIds: root.expandedIds,
								selectedNodeId: nextSelectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: root.future.slice(1),
								editingDraft: null,
								inspectorViewMode: root.inspectorViewMode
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
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: null,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						return {
							target: undefined,
							update: {
								rootNode: root.rootNode,
								expandedIds: root.expandedIds,
								selectedNodeId: target.id,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: root.past,
								future: root.future,
								editingDraft: {
									nodeId: target.id,
									label: target.label,
									detailMarkdown: target.detailMarkdown ?? "",
									category: target.category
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
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: null,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						return {
							target: undefined,
							update: {
								rootNode: root.rootNode,
								expandedIds: root.expandedIds,
								selectedNodeId: root.selectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: root.past,
								future: root.future,
								editingDraft: {
									nodeId: root.editingDraft.nodeId,
									label: event.label ?? root.editingDraft.label,
									detailMarkdown:
										event.detailMarkdown ?? root.editingDraft.detailMarkdown,
									category: event.category ?? root.editingDraft.category
								},
								inspectorViewMode: root.inspectorViewMode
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
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: null,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						const trimmedLabel = draft.label.trim()
						if (trimmedLabel.length === 0) {
							return {
								target: undefined,
								update: {
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: null,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						const trail = resolveMindMapNodePath(root.rootNode, draft.nodeId)
						const existing = trail[trail.length - 1]
						const trimmedDetail = draft.detailMarkdown.trim()
						const unchanged =
							existing !== undefined &&
							existing.id === draft.nodeId &&
							existing.label === trimmedLabel &&
							(existing.detailMarkdown ?? "") === trimmedDetail &&
							existing.category === draft.category
						if (unchanged) {
							return {
								target: undefined,
								update: {
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: null,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						const compiled = compileMindMapOps(root.rootNode, [
							{
								op: "update_node",
								nodeId: draft.nodeId,
								label: trimmedLabel,
								detailMarkdown: trimmedDetail,
								category: draft.category
							}
						])
						return {
							target: undefined,
							update: {
								rootNode: compiled.nextRoot,
								expandedIds: root.expandedIds,
								selectedNodeId: draft.nodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: compiled.changed
									? [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY)
									: root.past,
								future: compiled.changed ? [] : root.future,
								editingDraft: null,
								inspectorViewMode: root.inspectorViewMode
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
							rootNode: root.rootNode,
							expandedIds: root.expandedIds,
							selectedNodeId: root.selectedNodeId,
							zoom: root.zoom,
							panX: root.panX,
							panY: root.panY,
							past: root.past,
							future: root.future,
							editingDraft: null,
							inspectorViewMode: root.inspectorViewMode
						}
					})
				},
				AddChildBlock: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => {
						const category = event.category ?? "step"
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
								rootNode: compiled.nextRoot,
								expandedIds: [...nextExpanded],
								selectedNodeId:
									newNodeId !== null ? newNodeId : root.selectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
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
						const parentNode =
							trail.length >= 2 ? trail[trail.length - 2] : root.rootNode
						const targetParentId = parentNode?.id ?? root.rootNode.id
						const currentNode = trail[trail.length - 1]
						const inferredCategory =
							event.category ??
							(currentNode !== undefined && currentNode.category !== "root"
								? currentNode.category
								: "step")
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
								rootNode: compiled.nextRoot,
								expandedIds: [...nextExpanded],
								selectedNodeId:
									newNodeId !== null ? newNodeId : root.selectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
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
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: null,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						const nextSelectedNodeId =
							compiled.focusNodeId !== null &&
							mindMapContainsNode(compiled.nextRoot, compiled.focusNodeId)
								? compiled.focusNodeId
								: compiled.nextRoot.id
						return {
							target: undefined,
							update: {
								rootNode: compiled.nextRoot,
								expandedIds: root.expandedIds.filter((id) =>
									mindMapContainsNode(compiled.nextRoot, id)
								),
								selectedNodeId: nextSelectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY),
								future: [],
								editingDraft: null,
								inspectorViewMode: root.inspectorViewMode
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
							rootNode: root.rootNode,
							expandedIds: root.expandedIds,
							selectedNodeId: root.selectedNodeId,
							zoom: root.zoom,
							panX: root.panX,
							panY: root.panY,
							past: root.past,
							future: root.future,
							editingDraft: root.editingDraft,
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
							return {
								target: undefined,
								update: {
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: root.editingDraft,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						const nextLabel =
							event.label !== undefined ? event.label.trim() : existing.label
						if (nextLabel.length === 0) {
							return {
								target: undefined,
								update: {
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: root.editingDraft,
									inspectorViewMode: root.inspectorViewMode
								}
							}
						}
						const nextDetail =
							event.detailMarkdown !== undefined
								? event.detailMarkdown.trim()
								: (existing.detailMarkdown ?? "")
						const nextCategory =
							existing.category === "root"
								? "root"
								: (event.category ?? existing.category)
						const unchanged =
							existing.label === nextLabel &&
							(existing.detailMarkdown ?? "") === nextDetail &&
							existing.category === nextCategory
						if (unchanged) {
							return {
								target: undefined,
								update: {
									rootNode: root.rootNode,
									expandedIds: root.expandedIds,
									selectedNodeId: root.selectedNodeId,
									zoom: root.zoom,
									panX: root.panX,
									panY: root.panY,
									past: root.past,
									future: root.future,
									editingDraft: root.editingDraft,
									inspectorViewMode: root.inspectorViewMode
								}
							}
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
								rootNode: compiled.nextRoot,
								expandedIds: root.expandedIds,
								selectedNodeId: root.selectedNodeId,
								zoom: root.zoom,
								panX: root.panX,
								panY: root.panY,
								past: compiled.changed
									? [...root.past, root.rootNode].slice(-MAX_MINDMAP_HISTORY)
									: root.past,
								future: compiled.changed ? [] : root.future,
								editingDraft: null,
								inspectorViewMode: root.inspectorViewMode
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
		strokeWidth: Schema.Number,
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
		width: Schema.Number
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
		delta: Schema.Number,
		factor: Schema.optional(Schema.Number),
		anchorX: Schema.optional(Schema.Number),
		anchorY: Schema.optional(Schema.Number)
	},
	ResetView: {},
	PanViewport: {
		x: Schema.Number,
		y: Schema.Number
	},
	ApplyCanvasOps: {
		ops: Schema.Array(WhiteboardCanvasOpSchema),
		viewportWidth: Schema.optional(Schema.Number),
		viewportHeight: Schema.optional(Schema.Number),
		fitPadding: Schema.optional(Schema.Number)
	},
	FitView: {
		viewportWidth: Schema.Number,
		viewportHeight: Schema.Number,
		padding: Schema.optional(Schema.Number)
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
							draftElement:
								event.tool === "text" && root.draftElement?.type === "text"
									? root.draftElement
									: null,
							selectedIds: root.selectedIds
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
							draftElement: root.draftElement,
							selectedIds: root.selectedIds
						}
					})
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
								draftElement: root.draftElement,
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
								draftElement: root.draftElement,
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
		customMindMapJson: Schema.NullOr(Schema.String),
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
	SetCustomMindMapJson: {
		json: Schema.NullOr(Schema.String)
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
		customMindMapJson: null,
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
							customMindMapJson: root.customMindMapJson,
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
							customMindMapJson: root.customMindMapJson,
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
							customMindMapJson: root.customMindMapJson,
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
							customMindMapJson: root.customMindMapJson,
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
							customMindMapJson: root.customMindMapJson,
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
							customMindMapJson: root.customMindMapJson,
							importedQuizJson: root.importedQuizJson
						}
					})
				},
				SetCustomMindMapJson: {
					target: "Active",
					update: "root",
					data: ({ event, root }) => ({
						target: undefined,
						update: {
							activeTab: root.activeTab,
							customCardFront: root.customCardFront,
							customCardBack: root.customCardBack,
							customCardCategory: root.customCardCategory,
							customBranchLabel: "",
							customMindMapJson: event.json,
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
							customMindMapJson: root.customMindMapJson,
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
