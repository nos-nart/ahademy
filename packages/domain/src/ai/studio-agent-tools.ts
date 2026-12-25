import { toolDefinition } from "@tanstack/ai"
import {
	type EffectServerTool,
	serverTool,
	toolSchema
} from "@tanstack/ai-effect"
import { Effect, Option, Schema } from "effect"
import { StudyStudioTabSchema } from "../machines/study-studio"
import {
	type MindMapApplyOpsInput,
	MindMapApplyOpsInputSchema,
	MindMapOpSchema,
	StudioFocusedShapeSchema,
	type WhiteboardApplyOpsInput,
	WhiteboardApplyOpsInputSchema,
	WhiteboardCanvasOpSchema,
	WhiteboardLintIssueSchema
} from "./studio-canvas-ops"

export const StudioCanvasToolTargetSchema = Schema.Literals([
	"whiteboard",
	"mindmap"
])
export type StudioCanvasToolTarget = typeof StudioCanvasToolTargetSchema.Type

export const ReadStudioCanvasInputSchema = Schema.Struct({})
export type ReadStudioCanvasInput = typeof ReadStudioCanvasInputSchema.Type

export const ReadStudioCanvasOutputSchema = Schema.Struct({
	activeTool: StudyStudioTabSchema,
	viewport: Schema.Struct({
		x: Schema.Number,
		y: Schema.Number,
		zoom: Schema.Number
	}),
	shapeCount: Schema.Number,
	shapes: Schema.Array(StudioFocusedShapeSchema),
	mindmapOutline: Schema.String,
	selectedNodeId: Schema.String
})
export type ReadStudioCanvasOutput = typeof ReadStudioCanvasOutputSchema.Type

export const WhiteboardApplyOpsOutputSchema = Schema.Struct({
	ok: Schema.Boolean,
	appliedCount: Schema.Number,
	createdIds: Schema.Array(Schema.String),
	removedIds: Schema.Array(Schema.String),
	shapes: Schema.Array(StudioFocusedShapeSchema),
	adjusted: Schema.Array(Schema.String),
	lints: Schema.Array(WhiteboardLintIssueSchema),
	didFitView: Schema.Boolean
})
export type WhiteboardApplyOpsOutput =
	typeof WhiteboardApplyOpsOutputSchema.Type

export const MindMapApplyOpsOutputSchema = Schema.Struct({
	ok: Schema.Boolean,
	changed: Schema.Boolean,
	focusNodeId: Schema.NullOr(Schema.String),
	outline: Schema.String
})
export type MindMapApplyOpsOutput = typeof MindMapApplyOpsOutputSchema.Type

export const StudioFocusToolInputSchema = Schema.Struct({
	tool: StudioCanvasToolTargetSchema
})
export type StudioFocusToolInput = typeof StudioFocusToolInputSchema.Type

export const StudioFocusToolOutputSchema = Schema.Struct({
	ok: Schema.Literal(true),
	activeTool: StudioCanvasToolTargetSchema
})
export type StudioFocusToolOutput = typeof StudioFocusToolOutputSchema.Type

export const readStudioCanvasToolDef = toolDefinition({
	name: "read_studio_canvas",
	description:
		"Read the current Study Studio whiteboard shapes (focused semantic summary) and compact mind map outline before modifying an existing canvas.",
	inputSchema: toolSchema(ReadStudioCanvasInputSchema),
	outputSchema: toolSchema(ReadStudioCanvasOutputSchema)
})

export const whiteboardApplyOpsToolDef = toolDefinition({
	name: "whiteboard_apply_ops",
	description:
		"Apply semantic drawing, relative placement, bound connector, layout alignment, untangle, and fit_view operations to the student's live Study Studio whiteboard. Returns focused shapes, automatic layout adjustments, and lint issues.",
	inputSchema: toolSchema(WhiteboardApplyOpsInputSchema),
	outputSchema: toolSchema(WhiteboardApplyOpsOutputSchema)
})

export const mindmapApplyOpsToolDef = toolDefinition({
	name: "mindmap_apply_ops",
	description:
		"Apply hierarchical and spatial operations (replace_tree, add_branch, update_node, delete_node, focus_node, connect_nodes, disconnect_nodes, move_node, tidy_layout) to the student's live Study Studio mind map and return the updated compact outline.",
	inputSchema: toolSchema(MindMapApplyOpsInputSchema),
	outputSchema: toolSchema(MindMapApplyOpsOutputSchema)
})

export const studioFocusToolDef = toolDefinition({
	name: "studio_focus_tool",
	description:
		"Switch the visible Study Studio canvas tab to either whiteboard or mindmap so the student immediately sees the updated diagram.",
	inputSchema: toolSchema(StudioFocusToolInputSchema),
	outputSchema: toolSchema(StudioFocusToolOutputSchema)
})

export const STUDIO_CANVAS_TOOL_NAMES = [
	"read_studio_canvas",
	"whiteboard_apply_ops",
	"mindmap_apply_ops",
	"studio_focus_tool"
] as const

export type StudioCanvasToolName = (typeof STUDIO_CANVAS_TOOL_NAMES)[number]

const STUDIO_CANVAS_TOOL_NAME_SET: ReadonlySet<string> = new Set(
	STUDIO_CANVAS_TOOL_NAMES
)

export function isStudioCanvasToolName(
	name: string
): name is StudioCanvasToolName {
	return STUDIO_CANVAS_TOOL_NAME_SET.has(name)
}

export interface StudioCanvasAgentController {
	readonly readCanvas: () =>
		| ReadStudioCanvasOutput
		| Effect.Effect<ReadStudioCanvasOutput, unknown, never>
	readonly applyWhiteboardOps: (
		input: WhiteboardApplyOpsInput
	) =>
		| WhiteboardApplyOpsOutput
		| Effect.Effect<WhiteboardApplyOpsOutput, unknown, never>
	readonly applyMindMapOps: (
		input: MindMapApplyOpsInput
	) =>
		| MindMapApplyOpsOutput
		| Effect.Effect<MindMapApplyOpsOutput, unknown, never>
	readonly focusTool: (
		tool: StudioCanvasToolTarget
	) =>
		| StudioFocusToolOutput
		| Effect.Effect<StudioFocusToolOutput, unknown, never>
}

export type StudioCanvasServerTools = readonly [
	EffectServerTool<typeof readStudioCanvasToolDef, never>,
	EffectServerTool<typeof whiteboardApplyOpsToolDef, never>,
	EffectServerTool<typeof mindmapApplyOpsToolDef, never>,
	EffectServerTool<typeof studioFocusToolDef, never>
]

const toControllerEffect = <A>(
	run: () => A | Effect.Effect<A, unknown, never>
): Effect.Effect<A, unknown, never> =>
	Effect.suspend(() => {
		try {
			const outcome = run()
			return Effect.isEffect(outcome) ? outcome : Effect.succeed(outcome)
		} catch (cause) {
			return Effect.fail(cause)
		}
	})

export function createStudioCanvasServerTools(
	controller: StudioCanvasAgentController
): StudioCanvasServerTools {
	const readCanvasTool = serverTool(readStudioCanvasToolDef, () =>
		toControllerEffect(() => controller.readCanvas())
	)
	const applyWhiteboardOpsTool = serverTool(
		whiteboardApplyOpsToolDef,
		(input) => toControllerEffect(() => controller.applyWhiteboardOps(input))
	)
	const applyMindMapOpsTool = serverTool(mindmapApplyOpsToolDef, (input) =>
		toControllerEffect(() => controller.applyMindMapOps(input))
	)
	const focusTool = serverTool(studioFocusToolDef, (input) =>
		toControllerEffect(() => controller.focusTool(input.tool))
	)
	return [
		readCanvasTool,
		applyWhiteboardOpsTool,
		applyMindMapOpsTool,
		focusTool
	] as const
}

export const FencedCanvasOpsPayloadSchema = Schema.Union([
	Schema.Struct({
		target: Schema.Literal("whiteboard"),
		ops: Schema.Array(WhiteboardCanvasOpSchema)
	}),
	Schema.Struct({
		target: Schema.Literal("mindmap"),
		ops: Schema.Array(MindMapOpSchema)
	})
])
export type FencedCanvasOpsPayload = typeof FencedCanvasOpsPayloadSchema.Type

const decodeFencedCanvasOpsOption = Schema.decodeUnknownOption(
	FencedCanvasOpsPayloadSchema
)

const OPEN_FENCE_REGEX = /^ {0,3}(`{3,}|~{3,})([^\r\n]*)$/

export function extractFencedCanvasOpsBlocks(
	markdown: string
): ReadonlyArray<FencedCanvasOpsPayload> {
	if (markdown.length === 0) {
		return []
	}
	const results: Array<FencedCanvasOpsPayload> = []
	const lines = markdown.split(/\r?\n/)
	let activeFence:
		| {
				readonly char: "`" | "~"
				readonly len: number
				readonly isCanvasOps: boolean
				readonly bodyLines: Array<string>
		  }
		| null = null

	for (const line of lines) {
		if (activeFence === null) {
			const openMatch = OPEN_FENCE_REGEX.exec(line)
			if (openMatch === null) {
				continue
			}
			const marker = openMatch[1] ?? ""
			const char = marker[0] as "`" | "~"
			const info = (openMatch[2] ?? "").trim()
			if (char === "`" && info.includes("`")) {
				continue
			}
			const lang = info.split(/\s+/)[0]?.toLowerCase() ?? ""
			activeFence = {
				char,
				len: marker.length,
				isCanvasOps: lang === "canvas-ops",
				bodyLines: []
			}
			continue
		}

		const closeMatch = OPEN_FENCE_REGEX.exec(line)
		if (
			closeMatch !== null &&
			closeMatch[1]?.[0] === activeFence.char &&
			closeMatch[1].length >= activeFence.len &&
			(closeMatch[2] ?? "").trim().length === 0
		) {
			if (activeFence.isCanvasOps) {
				const rawBody = activeFence.bodyLines.join("\n").trim()
				if (rawBody.length > 0) {
					let parsed: unknown
					try {
						parsed = JSON.parse(rawBody)
					} catch {
						parsed = undefined
					}
					if (parsed !== undefined) {
						const decoded = decodeFencedCanvasOpsOption(parsed)
						if (Option.isSome(decoded)) {
							results.push(decoded.value)
						}
					}
				}
			}
			activeFence = null
			continue
		}

		if (activeFence.isCanvasOps) {
			activeFence.bodyLines.push(line)
		}
	}

	return results
}
