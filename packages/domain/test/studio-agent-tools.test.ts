import { EventType } from "@tanstack/ai"
import { Effect, Stream } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	buildStudentCanvasAgentPrompt,
	compileMindMapOps,
	compileWhiteboardOps,
	createStudioCanvasServerTools,
	emptyWhiteboardScene,
	extractFencedCanvasOpsBlocks,
	makeByokTanStackAdapter,
	makeFetchHttpClient,
	type MindMapNode,
	sanitizeJsonSchemaForGemini,
	STUDENT_CANVAS_AGENT_PROMPT_EN,
	STUDENT_CANVAS_AGENT_PROMPT_VI,
	type StudioCanvasAgentController,
	streamByokFollowUpWithTanStackAi,
	toCompactMindMapOutline,
	toFocusedWhiteboardShapes,
	type WhiteboardScene
} from "../src/index"

function createSseResponse(events: ReadonlyArray<string>): Response {
	const encoder = new TextEncoder()
	const payload = events.map((data) => `data: ${data}\n\n`).join("")
	const stream = new ReadableStream<Uint8Array>({
		start(controller) {
			controller.enqueue(encoder.encode(payload))
			controller.close()
		}
	})
	return new Response(stream, {
		status: 200,
		headers: { "Content-Type": "text/event-stream" }
	})
}

function createInMemoryCanvasHarness() {
	let scene: WhiteboardScene = emptyWhiteboardScene()
	let mindMapRoot: MindMapNode = {
		id: "0",
		label: "Định luật Ôm toàn mạch",
		category: "root",
		children: [
			{
				id: "0.0",
				label: "Công thức cốt lõi",
				category: "formula",
				children: []
			}
		]
	}
	let activeTool: "flashcards" | "quiz" | "mindmap" | "whiteboard" =
		"flashcards"
	let selectedNodeId = "0"
	const toolLog: Array<string> = []

	const controller: StudioCanvasAgentController = {
		readCanvas: () => {
			toolLog.push("read_studio_canvas")
			const shapes = toFocusedWhiteboardShapes(scene)
			return {
				activeTool,
				viewport: scene.view ?? { x: 0, y: 0, zoom: 1 },
				shapeCount: shapes.length,
				shapes,
				mindmapOutline: toCompactMindMapOutline(mindMapRoot),
				selectedNodeId
			}
		},
		applyWhiteboardOps: ({ ops }) => {
			toolLog.push(`whiteboard_apply_ops:${ops.length}`)
			const compiled = compileWhiteboardOps(scene, ops)
			scene = compiled.nextScene
			return {
				ok: compiled.results.every((r) => r.ok),
				appliedCount: compiled.results.filter((r) => r.ok).length,
				createdIds: compiled.createdIds,
				removedIds: compiled.removedIds,
				shapes: toFocusedWhiteboardShapes(scene),
				adjusted: compiled.adjusted,
				lints: compiled.lints,
				didFitView: compiled.didFitView
			}
		},
		applyMindMapOps: ({ ops }) => {
			toolLog.push(`mindmap_apply_ops:${ops.length}`)
			const compiled = compileMindMapOps(mindMapRoot, ops)
			mindMapRoot = compiled.nextRoot
			if (compiled.focusNodeId !== null) {
				selectedNodeId = compiled.focusNodeId
			}
			return {
				ok: compiled.results.every((r) => r.ok),
				changed: compiled.changed,
				focusNodeId: compiled.focusNodeId,
				outline: compiled.outline
			}
		},
		focusTool: (tool) => {
			toolLog.push(`studio_focus_tool:${tool}`)
			activeTool = tool
			return { ok: true, activeTool: tool }
		}
	}

	return {
		controller,
		getScene: () => scene,
		getMindMapRoot: () => mindMapRoot,
		getActiveTool: () => activeTool,
		toolLog
	}
}

function containsKeyRecursively(value: unknown, forbiddenKey: string): boolean {
	if (Array.isArray(value)) {
		return value.some((item) => containsKeyRecursively(item, forbiddenKey))
	}
	if (value === null || typeof value !== "object") {
		return false
	}
	for (const [key, nested] of Object.entries(value)) {
		if (key === forbiddenKey || containsKeyRecursively(nested, forbiddenKey)) {
			return true
		}
	}
	return false
}

describe("Studio Canvas Agent Prompt, Tools & Fenced Fallback", () => {
	it("builds bilingual diagramming prompts with all 5 rules and optional fenced fallback", () => {
		const viPrompt = buildStudentCanvasAgentPrompt("vi")
		const enPrompt = buildStudentCanvasAgentPrompt("en")

		expect(viPrompt).toBe(STUDENT_CANVAS_AGENT_PROMPT_VI)
		expect(enPrompt).toBe(STUDENT_CANVAS_AGENT_PROMPT_EN)

		// Vietnamese diacritics and all 5 core diagramming rules
		expect(viPrompt).toContain("Phòng Học Tương Tác")
		expect(viPrompt).toContain("mindmap_apply_ops")
		expect(viPrompt).toContain("whiteboard_apply_ops")
		expect(viPrompt).toContain("read_studio_canvas")
		expect(viPrompt).toContain("gap: 36")
		expect(viPrompt).toContain("fromId")
		expect(viPrompt).toContain("toId")
		expect(viPrompt).toContain("(dy, -dx)")
		expect(viPrompt).toContain("(-dy, dx)")
		expect(viPrompt).toContain("elbow")
		expect(viPrompt).toContain("blue")
		expect(viPrompt).toContain("violet")
		expect(viPrompt).toContain("adjusted")
		expect(viPrompt).toContain("lints")
		expect(viPrompt).toContain("fit_view")
		expect(viPrompt).toContain("studio_focus_tool")
		expect(viPrompt).not.toContain("```canvas-ops")

		expect(enPrompt).toContain("mindmap_apply_ops")
		expect(enPrompt).toContain("whiteboard_apply_ops")
		expect(enPrompt).toContain("read_studio_canvas")
		expect(enPrompt).toContain("gap: 36")
		expect(enPrompt).toContain("(dy, -dx)")
		expect(enPrompt).toContain("studio_focus_tool")
		expect(enPrompt).not.toContain("```canvas-ops")

		const viWithFallback = buildStudentCanvasAgentPrompt("vi", {
			allowFencedFallback: true
		})
		const enWithFallback = buildStudentCanvasAgentPrompt("en", {
			allowFencedFallback: true
		})

		expect(viWithFallback).toContain("```canvas-ops")
		expect(viWithFallback).toContain('"target": "whiteboard"')
		expect(enWithFallback).toContain("```canvas-ops")
		expect(enWithFallback).toContain('"target": "mindmap"')
	})

	it("extracts valid fenced canvas-ops blocks and safely ignores malformed JSON or invalid payloads", () => {
		const markdown = [
			"Dưới đây là sơ đồ mạch điện:",
			"```canvas-ops",
			JSON.stringify({
				target: "whiteboard",
				ops: [
					{
						op: "add",
						id: "src",
						kind: "rectangle",
						text: "Nguồn điện (E, r)",
						color: "blue"
					},
					{ op: "fit_view" }
				]
			}),
			"```",
			"Khối lỗi JSON cần bỏ qua:",
			"```canvas-ops",
			"{ invalid json here",
			"```",
			"Khối sai schema cần bỏ qua:",
			"```canvas-ops",
			JSON.stringify({ target: "unknown_surface", ops: [] }),
			"```",
			"Và cập nhật sơ đồ tư duy:",
			"```canvas-ops",
			JSON.stringify({
				target: "mindmap",
				ops: [
					{
						op: "add_branch",
						parentId: "0",
						label: "Định luật Bảo toàn năng lượng"
					}
				]
			}),
			"```"
		].join("\n")

		const extracted = extractFencedCanvasOpsBlocks(markdown)
		expect(extracted).toHaveLength(2)
		expect(extracted[0]?.target).toBe("whiteboard")
		expect(extracted[0]?.ops).toHaveLength(2)
		expect(extracted[1]?.target).toBe("mindmap")
		expect(extracted[1]?.ops).toHaveLength(1)
	})

	it("recursively strips $schema and additionalProperties for Gemini function declarations", () => {
		const strictSchema = {
			$schema: "http://json-schema.org/draft-07/schema#",
			type: "object",
			additionalProperties: false,
			properties: {
				ops: {
					type: "array",
					items: {
						anyOf: [
							{
								type: "object",
								additionalProperties: false,
								properties: {
									op: { const: "add" }
								},
								required: ["op"]
							}
						]
					}
				}
			},
			required: ["ops"]
		}

		const sanitized = sanitizeJsonSchemaForGemini(strictSchema)
		expect(containsKeyRecursively(sanitized, "$schema")).toBe(false)
		expect(containsKeyRecursively(sanitized, "additionalProperties")).toBe(
			false
		)
		expect(containsKeyRecursively(sanitized, "properties")).toBe(true)
	})

	it("runs multi-iteration native tool loop on OpenAI-compatible wire format", async () => {
		const harness = createInMemoryCanvasHarness()
		const tools = createStudioCanvasServerTools(harness.controller)
		const recordedBodies: Array<Record<string, unknown>> = []

		const mockFetch: typeof globalThis.fetch = async (_input, init) => {
			const parsedBody = JSON.parse(String(init?.body ?? "{}")) as Record<
				string,
				unknown
			>
			recordedBodies.push(parsedBody)

			if (recordedBodies.length === 1) {
				const argsPayload = JSON.stringify({
					ops: [
						{
							op: "add",
							id: "src",
							kind: "rectangle",
							text: "Nguồn điện (E, r)",
							color: "blue",
							fill: "blue"
						},
						{
							op: "add",
							id: "res",
							kind: "rectangle",
							text: "Điện trở R",
							target: "src",
							relation: "right_of",
							gap: 64,
							color: "green"
						},
						{
							op: "connect",
							id: "wire",
							fromId: "src",
							toId: "res",
							kind: "elbow",
							text: "I"
						},
						{ op: "fit_view" }
					]
				})
				const half = Math.floor(argsPayload.length / 2)
				return createSseResponse([
					JSON.stringify({
						choices: [
							{
								delta: {
									tool_calls: [
										{
											index: 0,
											id: "call_wb_1",
											type: "function",
											function: {
												name: "whiteboard_apply_ops",
												arguments: argsPayload.slice(0, half)
											}
										}
									]
								},
								finish_reason: null
							}
						]
					}),
					JSON.stringify({
						choices: [
							{
								delta: {
									tool_calls: [
										{
											index: 0,
											function: {
												arguments: argsPayload.slice(half)
											}
										}
									]
								},
								finish_reason: null
							}
						]
					}),
					JSON.stringify({
						choices: [{ delta: {}, finish_reason: "tool_calls" }]
					}),
					"[DONE]"
				])
			}

			return createSseResponse([
				JSON.stringify({
					choices: [
						{
							delta: { content: "Thầy đã vẽ xong sơ đồ mạch điện " },
							finish_reason: null
						}
					]
				}),
				JSON.stringify({
					choices: [
						{
							delta: { content: "lên Bảng nháp cho em rồi nhé!" },
							finish_reason: "stop"
						}
					]
				}),
				"[DONE]"
			])
		}

		const adapter = makeByokTanStackAdapter({
			provider: "openai",
			apiKey: "sk-test-openai-canvas-123",
			model: "gpt-4.1-mini",
			httpClient: makeFetchHttpClient(mockFetch)
		})

		const chunks = await Effect.runPromise(
			Stream.runCollect(
				streamByokFollowUpWithTanStackAi({
					adapter,
					studentQuestion: "Vẽ giúp em mạch điện gồm nguồn và điện trở R",
					tools,
					extraSystemPrompts: [buildStudentCanvasAgentPrompt("vi")]
				})
			)
		)

		expect(recordedBodies).toHaveLength(2)

		// Round 1 sent strict OpenAI function tools + canvas system prompt
		const round1Tools = recordedBodies[0]?.tools as ReadonlyArray<{
			readonly type: string
			readonly function: { readonly name: string }
		}>
		expect(round1Tools).toHaveLength(4)
		expect(round1Tools[0]?.type).toBe("function")
		expect(round1Tools.map((t) => t.function.name)).toEqual([
			"read_studio_canvas",
			"whiteboard_apply_ops",
			"mindmap_apply_ops",
			"studio_focus_tool"
		])
		const round1Messages = recordedBodies[0]?.messages as ReadonlyArray<{
			readonly role: string
			readonly content: string
		}>
		expect(round1Messages[0]?.role).toBe("system")
		expect(round1Messages[0]?.content).toContain("whiteboard_apply_ops")

		// Round 2 sent assistant tool_calls + role: "tool" response containing shapes and lints
		const round2Messages = recordedBodies[1]?.messages as ReadonlyArray<{
			readonly role: string
			readonly tool_call_id?: string
			readonly tool_calls?: ReadonlyArray<{ readonly id: string }>
			readonly content?: string | null
		}>
		const assistantToolMsg = round2Messages.find(
			(m) => m.role === "assistant" && Array.isArray(m.tool_calls)
		)
		expect(assistantToolMsg?.tool_calls?.[0]?.id).toBe("call_wb_1")
		const toolResultMsg = round2Messages.find((m) => m.role === "tool")
		expect(toolResultMsg?.tool_call_id).toBe("call_wb_1")
		const parsedToolOutput = JSON.parse(toolResultMsg?.content ?? "{}") as {
			readonly ok: boolean
			readonly shapes: ReadonlyArray<{ readonly id: string }>
			readonly lints: ReadonlyArray<unknown>
		}
		expect(parsedToolOutput.ok).toBe(true)
		expect(parsedToolOutput.shapes.map((s) => s.id)).toEqual([
			"src",
			"res",
			"wire"
		])
		expect(parsedToolOutput.lints).toEqual([])

		// Live scene mutated and final text streamed cleanly
		expect(harness.getScene().elements).toHaveLength(3)
		expect(harness.toolLog).toEqual(["whiteboard_apply_ops:4"])

		const chunkArray = [...chunks]
		expect(
			chunkArray.some(
				(c) =>
					c.type === EventType.TOOL_CALL_START &&
					c.toolCallName === "whiteboard_apply_ops"
			)
		).toBe(true)
		expect(
			chunkArray.some((c) => c.type === EventType.TOOL_CALL_RESULT)
		).toBe(true)
		const finalText = chunkArray
			.filter((c) => c.type === EventType.TEXT_MESSAGE_CONTENT)
			.map((c) => c.delta)
			.join("")
		expect(finalText).toBe(
			"Thầy đã vẽ xong sơ đồ mạch điện lên Bảng nháp cho em rồi nhé!"
		)
	})

	it("runs multi-iteration native tool loop on Anthropic wire format", async () => {
		const harness = createInMemoryCanvasHarness()
		const tools = createStudioCanvasServerTools(harness.controller)
		const recordedBodies: Array<Record<string, unknown>> = []

		const mockFetch: typeof globalThis.fetch = async (_input, init) => {
			const parsedBody = JSON.parse(String(init?.body ?? "{}")) as Record<
				string,
				unknown
			>
			recordedBodies.push(parsedBody)

			if (recordedBodies.length === 1) {
				const argsPayload = JSON.stringify({
					ops: [
						{
							op: "add_branch",
							parentId: "0.0",
							label: "Trường hợp đoản mạch ($R_N = 0$)",
							category: "formula"
						}
					]
				})
				const cut = Math.floor(argsPayload.length / 2)
				return createSseResponse([
					JSON.stringify({
						type: "content_block_start",
						index: 0,
						content_block: {
							type: "tool_use",
							id: "toolu_mm_1",
							name: "mindmap_apply_ops",
							input: {}
						}
					}),
					JSON.stringify({
						type: "content_block_delta",
						index: 0,
						delta: {
							type: "input_json_delta",
							partial_json: argsPayload.slice(0, cut)
						}
					}),
					JSON.stringify({
						type: "content_block_delta",
						index: 0,
						delta: {
							type: "input_json_delta",
							partial_json: argsPayload.slice(cut)
						}
					}),
					JSON.stringify({
						type: "content_block_stop",
						index: 0
					})
				])
			}

			return createSseResponse([
				JSON.stringify({
					type: "content_block_delta",
					index: 0,
					delta: {
						type: "text_delta",
						text: "Đã bổ sung nhánh đoản mạch vào Sơ đồ tư duy!"
					}
				})
			])
		}

		const adapter = makeByokTanStackAdapter({
			provider: "anthropic",
			apiKey: "sk-ant-test-canvas-456",
			model: "claude-sonnet-4-5",
			httpClient: makeFetchHttpClient(mockFetch)
		})

		const chunks = await Effect.runPromise(
			Stream.runCollect(
				streamByokFollowUpWithTanStackAi({
					adapter,
					studentQuestion: "Thêm nhánh đoản mạch vào sơ đồ tư duy giúp em",
					tools,
					extraSystemPrompts: [buildStudentCanvasAgentPrompt("vi")]
				})
			)
		)

		expect(recordedBodies).toHaveLength(2)

		// Round 1 sent Anthropic tools with input_schema
		const round1Tools = recordedBodies[0]?.tools as ReadonlyArray<{
			readonly name: string
			readonly input_schema: Record<string, unknown>
		}>
		expect(round1Tools).toHaveLength(4)
		expect(round1Tools[2]?.name).toBe("mindmap_apply_ops")
		expect(round1Tools[2]?.input_schema.type).toBe("object")

		// Round 2 sent assistant tool_use block + user tool_result block
		const round2Messages = recordedBodies[1]?.messages as ReadonlyArray<{
			readonly role: string
			readonly content:
				| string
				| ReadonlyArray<{
						readonly type: string
						readonly id?: string
						readonly tool_use_id?: string
						readonly content?: string
				  }>
		}>
		const assistantBlockMsg = round2Messages.find(
			(m) =>
				m.role === "assistant" &&
				Array.isArray(m.content) &&
				m.content.some((b) => b.type === "tool_use")
		)
		expect(assistantBlockMsg).toBeDefined()
		const toolResultTurn = round2Messages.find(
			(m) =>
				m.role === "user" &&
				Array.isArray(m.content) &&
				m.content.some((b) => b.type === "tool_result")
		)
		expect(toolResultTurn).toBeDefined()
		const toolResultBlock = Array.isArray(toolResultTurn?.content)
			? toolResultTurn.content[0]
			: undefined
		expect(toolResultBlock?.tool_use_id).toBe("toolu_mm_1")
		expect(toolResultBlock?.content).toContain("Trường hợp đoản mạch")

		// Mind map tree updated & final text streamed
		expect(harness.getMindMapRoot().children[0]?.children).toHaveLength(1)
		expect(harness.toolLog).toEqual(["mindmap_apply_ops:1"])

		const finalText = [...chunks]
			.filter((c) => c.type === EventType.TEXT_MESSAGE_CONTENT)
			.map((c) => c.delta)
			.join("")
		expect(finalText).toBe("Đã bổ sung nhánh đoản mạch vào Sơ đồ tư duy!")
	})

	it("runs multi-iteration native tool loop on Gemini wire format with multiple functionCalls", async () => {
		const harness = createInMemoryCanvasHarness()
		const tools = createStudioCanvasServerTools(harness.controller)
		const recordedBodies: Array<Record<string, unknown>> = []

		const mockFetch: typeof globalThis.fetch = async (_input, init) => {
			const parsedBody = JSON.parse(String(init?.body ?? "{}")) as Record<
				string,
				unknown
			>
			recordedBodies.push(parsedBody)

			if (recordedBodies.length === 1) {
				return createSseResponse([
					JSON.stringify({
						candidates: [
							{
								content: {
									role: "model",
									parts: [
										{
											functionCall: {
												name: "read_studio_canvas",
												args: {}
											}
										},
										{
											functionCall: {
												name: "whiteboard_apply_ops",
												args: {
													ops: [
														{
															op: "add",
															id: "goal",
															kind: "ellipse",
															text: "Đích: Tính I",
															color: "violet"
														},
														{ op: "fit_view" }
													]
												}
											}
										}
									]
								}
							}
						]
					})
				])
			}

			return createSseResponse([
				JSON.stringify({
					candidates: [
						{
							content: {
								role: "model",
								parts: [
									{
										text: "Đã kiểm tra bảng hiện tại và đánh dấu đích cần tìm trên Whiteboard!"
									}
								]
							}
						}
					]
				})
			])
		}

		const adapter = makeByokTanStackAdapter({
			provider: "gemini",
			apiKey: "AIza-test-gemini-canvas-789",
			model: "gemini-2.5-flash",
			httpClient: makeFetchHttpClient(mockFetch)
		})

		const chunks = await Effect.runPromise(
			Stream.runCollect(
				streamByokFollowUpWithTanStackAi({
					adapter,
					studentQuestion: "Kiểm tra bảng rồi vẽ khối Đích tính I giúp em",
					tools,
					extraSystemPrompts: [buildStudentCanvasAgentPrompt("vi")]
				})
			)
		)

		expect(recordedBodies).toHaveLength(2)

		// Round 1 sent Gemini functionDeclarations sanitized of $schema and additionalProperties
		const round1Tools = recordedBodies[0]?.tools as ReadonlyArray<{
			readonly functionDeclarations: ReadonlyArray<{
				readonly name: string
				readonly parameters: unknown
			}>
		}>
		expect(round1Tools).toHaveLength(1)
		expect(round1Tools[0]?.functionDeclarations).toHaveLength(4)
		expect(containsKeyRecursively(round1Tools, "$schema")).toBe(false)
		expect(containsKeyRecursively(round1Tools, "additionalProperties")).toBe(
			false
		)
		expect(containsKeyRecursively(round1Tools, "anyOf")).toBe(false)
		expect(containsKeyRecursively(round1Tools, "oneOf")).toBe(false)
		expect(containsKeyRecursively(round1Tools, "const")).toBe(false)

		// Round 2 sent model turn with 2 functionCalls + single user turn with 2 functionResponses
		const round2Contents = recordedBodies[1]?.contents as ReadonlyArray<{
			readonly role: string
			readonly parts: ReadonlyArray<{
				readonly functionCall?: { readonly name: string }
				readonly functionResponse?: {
					readonly name: string
					readonly response: { readonly result: unknown }
				}
			}>
		}>
		const modelCallTurn = round2Contents.find(
			(turn) =>
				turn.role === "model" &&
				turn.parts.some((p) => p.functionCall !== undefined)
		)
		expect(modelCallTurn?.parts.map((p) => p.functionCall?.name)).toEqual([
			"read_studio_canvas",
			"whiteboard_apply_ops"
		])
		const userResponseTurn = round2Contents.find(
			(turn) =>
				turn.role === "user" &&
				turn.parts.some((p) => p.functionResponse !== undefined)
		)
		expect(
			userResponseTurn?.parts.map((p) => p.functionResponse?.name)
		).toEqual(["read_studio_canvas", "whiteboard_apply_ops"])

		expect(harness.toolLog).toEqual([
			"read_studio_canvas",
			"whiteboard_apply_ops:2"
		])
		expect(harness.getScene().elements).toHaveLength(1)
		expect(harness.getScene().elements[0]?.id).toBe("goal")

		const finalText = [...chunks]
			.filter((c) => c.type === EventType.TEXT_MESSAGE_CONTENT)
			.map((c) => c.delta)
			.join("")
		expect(finalText).toBe(
			"Đã kiểm tra bảng hiện tại và đánh dấu đích cần tìm trên Whiteboard!"
		)
	})
})
