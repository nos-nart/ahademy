import { Schema } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	createSseDataLineParser,
	DAEMON_EXIT_CODE_LOCKED,
	DaemonChatChunkSchema,
	DaemonChatStreamRequestSchema,
	DesktopDaemonBootstrapSchema,
	DesktopUpdateStatusSchema,
	isByokRuntimeProvider,
	isLoopbackHttpUrl,
	LoopbackHttpUrlSchema,
	ProviderRuntimeError,
	RuntimeProviderSnapshotSchema
} from "../src/index"

describe("desktop contracts", () => {
	it("decodes valid loopback bootstrap payloads and rejects remote URLs", () => {
		const valid = Schema.decodeUnknownSync(DesktopDaemonBootstrapSchema)({
			httpBaseUrl: "http://127.0.0.1:17410",
			token: "v1.1234.abcdef",
			daemonVersion: "0.1.0",
			platform: "darwin"
		})
		expect(valid.httpBaseUrl).toBe("http://127.0.0.1:17410")
		expect(DAEMON_EXIT_CODE_LOCKED).toBe(78)

		expect(() =>
			Schema.decodeUnknownSync(LoopbackHttpUrlSchema)("https://example.com:443")
		).toThrow()
		expect(() =>
			Schema.decodeUnknownSync(LoopbackHttpUrlSchema)("http://0.0.0.0:17410")
		).toThrow()
	})

	it("round-trips RuntimeProviderSnapshot, DaemonChatChunk, and DesktopUpdateStatus", () => {
		const snapshot = Schema.decodeUnknownSync(RuntimeProviderSnapshotSchema)({
			id: "opencode",
			label: "OpenCode CLI",
			transport: "local_cli",
			status: "ready",
			version: "2.0.1",
			requiresApiKey: false,
			models: [
				{
					slug: "opencode/zen-free",
					label: "Zen Free",
					supportsVision: false,
					isFree: true
				}
			]
		})
		expect(snapshot.id).toBe("opencode")
		expect(isByokRuntimeProvider(snapshot.id)).toBe(false)

		const req = Schema.decodeUnknownSync(DaemonChatStreamRequestSchema)({
			provider: "opencode",
			model: "opencode/zen-free",
			messages: [{ role: "user", content: "Explain Newton's second law" }]
		})
		expect(req.messages).toHaveLength(1)

		const chunk = Schema.decodeUnknownSync(DaemonChatChunkSchema)({
			_tag: "TextDelta",
			delta: "F = ma"
		})
		expect(chunk._tag).toBe("TextDelta")

		const update = Schema.decodeUnknownSync(DesktopUpdateStatusSchema)({
			_tag: "Downloading",
			version: "0.2.0",
			percent: 42
		})
		expect(update._tag).toBe("Downloading")
	})

	it("constructs tagged ProviderRuntimeError", () => {
		const err = new ProviderRuntimeError({
			provider: "opencode",
			reason: "not_installed",
			message: "OpenCode CLI is not installed"
		})
		expect(err._tag).toBe("ProviderRuntimeError")
		expect(err.provider).toBe("opencode")
	})

	it("validates IPv4/IPv6 loopback URLs and parses incremental SSE data lines", () => {
		expect(isLoopbackHttpUrl("http://127.0.0.1:11434")).toBe(true)
		expect(isLoopbackHttpUrl("http://localhost:1234")).toBe(true)
		expect(isLoopbackHttpUrl("http://[::1]:11434")).toBe(true)
		expect(isLoopbackHttpUrl("http://user:pass@127.0.0.1:11434")).toBe(false)
		expect(isLoopbackHttpUrl("https://evil.example")).toBe(false)

		const parser = createSseDataLineParser()
		expect(parser.push('data: {"a":1}\n\ndata: {"b":')).toEqual(['{"a":1}'])
		expect(parser.push('2}\n\n')).toEqual(['{"b":2}'])
		expect(parser.flush()).toEqual([])
	})
})
