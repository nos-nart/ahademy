import { Schema } from "effect"
import type { ByokProviderKind } from "../ai/byok-tutor"
import {
	DESKTOP_ALLOWED_ORIGINS,
	DESKTOP_APP_ORIGIN,
	DESKTOP_DEV_ORIGIN,
	DESKTOP_IPC_CHANNELS,
	DESKTOP_SCHEMES,
	isDesktopCustomSchemeProtocol
} from "./channels"

export {
	DESKTOP_ALLOWED_ORIGINS,
	DESKTOP_APP_ORIGIN,
	DESKTOP_DEV_ORIGIN,
	DESKTOP_IPC_CHANNELS,
	DESKTOP_SCHEMES,
	isDesktopCustomSchemeProtocol
}

export const DAEMON_EXIT_CODE_LOCKED = 78

export const LocalCliProviderIdSchema = Schema.Literals(["opencode"])
export type LocalCliProviderId = typeof LocalCliProviderIdSchema.Type

export const RuntimeProviderIdSchema = Schema.Literals([
	"gemini",
	"openai",
	"anthropic",
	"openrouter",
	"ollama",
	"lmstudio",
	"opencode"
])
export type RuntimeProviderId = typeof RuntimeProviderIdSchema.Type

export const isByokRuntimeProvider = (
	provider: RuntimeProviderId
): provider is ByokProviderKind => provider !== "opencode"

export const isLoopbackHttpUrl = (rawUrl: string): boolean => {
	const trimmed = rawUrl.trim()
	if (trimmed.includes("?") || trimmed.includes("#")) {
		return false
	}
	const parsed = URL.parse(trimmed)
	if (
		parsed === null ||
		(parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
		parsed.username.length > 0 ||
		parsed.password.length > 0 ||
		parsed.search.length > 0 ||
		parsed.hash.length > 0
	) {
		return false
	}
	return (
		parsed.hostname === "127.0.0.1" ||
		parsed.hostname === "localhost" ||
		parsed.hostname === "::1" ||
		parsed.hostname === "[::1]"
	)
}

export const isTrustedDesktopAppUrl = (
	rawUrl: string,
	isDev?: boolean | undefined
): boolean => {
	const parsed = URL.parse(rawUrl)
	if (
		parsed === null ||
		parsed.host !== "app" ||
		parsed.username.length > 0 ||
		parsed.password.length > 0
	) {
		return false
	}
	if (isDev !== undefined) {
		return (
			parsed.protocol ===
			(isDev ? `${DESKTOP_SCHEMES.dev}:` : `${DESKTOP_SCHEMES.prod}:`)
		)
	}
	return isDesktopCustomSchemeProtocol(parsed.protocol)
}

const hasAsciiControlChar = (value: string): boolean => {
	for (let i = 0; i < value.length; i += 1) {
		const code = value.charCodeAt(i)
		if (code <= 0x1f || code === 0x7f) {
			return true
		}
	}
	return false
}

export const resolveSameOriginProxyUrl = (
	requestUrl: string,
	devServerUrl: string
): URL | null => {
	const reqUrl = URL.parse(requestUrl)
	const baseUrl = URL.parse(devServerUrl)
	if (
		reqUrl === null ||
		baseUrl === null ||
		reqUrl.protocol !== `${DESKTOP_SCHEMES.dev}:` ||
		reqUrl.host !== "app" ||
		reqUrl.username.length > 0 ||
		reqUrl.password.length > 0 ||
		(baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:")
	) {
		return null
	}
	if (
		reqUrl.pathname.startsWith("//") ||
		reqUrl.pathname.includes("\\") ||
		hasAsciiControlChar(reqUrl.pathname)
	) {
		return null
	}
	const target = URL.parse(`${reqUrl.pathname}${reqUrl.search}`, baseUrl)
	if (target === null || target.origin !== baseUrl.origin) {
		return null
	}
	return target
}

export interface SseDataLineParser {
	readonly push: (chunk: string) => ReadonlyArray<string>
	readonly flush: () => ReadonlyArray<string>
}

export const createSseDataLineParser = (): SseDataLineParser => {
	let buffer = ""
	const extract = (lines: ReadonlyArray<string>): ReadonlyArray<string> => {
		const out: Array<string> = []
		for (const line of lines) {
			const trimmed = line.trim()
			if (!trimmed.startsWith("data:")) {
				continue
			}
			const data = trimmed.slice(5).trim()
			if (data.length > 0) {
				out.push(data)
			}
		}
		return out
	}
	return {
		push: (chunk: string) => {
			buffer += chunk
			const lines = buffer.split(/\r?\n/)
			buffer = lines.pop() ?? ""
			return extract(lines)
		},
		flush: () => {
			const remaining = buffer
			buffer = ""
			return remaining.trim().length > 0 ? extract([remaining]) : []
		}
	}
}

export const DesktopPlatformSchema = Schema.Literals(["darwin", "win32", "linux"])
export type DesktopPlatform = typeof DesktopPlatformSchema.Type

export const LoopbackHttpUrlSchema = Schema.String.check(
	Schema.isPattern(/^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/)
)
export type LoopbackHttpUrl = typeof LoopbackHttpUrlSchema.Type

export const DesktopDaemonBootstrapSchema = Schema.Struct({
	httpBaseUrl: LoopbackHttpUrlSchema,
	token: Schema.NonEmptyString,
	daemonVersion: Schema.NonEmptyString,
	platform: DesktopPlatformSchema
})
export type DesktopDaemonBootstrap = typeof DesktopDaemonBootstrapSchema.Type

export const RuntimeModelDescriptorSchema = Schema.Struct({
	slug: Schema.NonEmptyString,
	label: Schema.NonEmptyString,
	supportsVision: Schema.Boolean,
	isFree: Schema.optional(Schema.Boolean)
})
export type RuntimeModelDescriptor = typeof RuntimeModelDescriptorSchema.Type

export const RuntimeProviderTransportSchema = Schema.Literals([
	"cloud_byok",
	"local_http",
	"local_cli"
])
export type RuntimeProviderTransport = typeof RuntimeProviderTransportSchema.Type

export const RuntimeProviderStatusSchema = Schema.Literals([
	"ready",
	"unauthenticated",
	"not_installed",
	"unreachable",
	"error"
])
export type RuntimeProviderStatus = typeof RuntimeProviderStatusSchema.Type

export const RuntimeProviderSnapshotSchema = Schema.Struct({
	id: RuntimeProviderIdSchema,
	label: Schema.NonEmptyString,
	transport: RuntimeProviderTransportSchema,
	status: RuntimeProviderStatusSchema,
	version: Schema.optional(Schema.String),
	detail: Schema.optional(Schema.String),
	requiresApiKey: Schema.Boolean,
	models: Schema.Array(RuntimeModelDescriptorSchema)
})
export type RuntimeProviderSnapshot = typeof RuntimeProviderSnapshotSchema.Type

export const RuntimeProvidersResponseSchema = Schema.Struct({
	providers: Schema.Array(RuntimeProviderSnapshotSchema)
})
export type RuntimeProvidersResponse = typeof RuntimeProvidersResponseSchema.Type

export const DaemonHealthResponseSchema = Schema.Struct({
	status: Schema.Literal("ready"),
	version: Schema.NonEmptyString
})
export type DaemonHealthResponse = typeof DaemonHealthResponseSchema.Type

export const DaemonChatMessageSchema = Schema.Struct({
	role: Schema.Literals(["system", "user", "assistant"]),
	content: Schema.String
})
export type DaemonChatMessage = typeof DaemonChatMessageSchema.Type

export const DaemonChatStreamRequestSchema = Schema.Struct({
	provider: RuntimeProviderIdSchema,
	model: Schema.NonEmptyString,
	messages: Schema.Array(DaemonChatMessageSchema),
	baseUrl: Schema.optional(Schema.String)
})
export type DaemonChatStreamRequest = typeof DaemonChatStreamRequestSchema.Type

export const DaemonChatChunkSchema = Schema.Union([
	Schema.Struct({
		_tag: Schema.Literal("TextDelta"),
		delta: Schema.String
	}),
	Schema.Struct({
		_tag: Schema.Literal("Done"),
		finishReason: Schema.String
	}),
	Schema.Struct({
		_tag: Schema.Literal("Error"),
		message: Schema.String
	})
])
export type DaemonChatChunk = typeof DaemonChatChunkSchema.Type

export const DesktopUpdateStatusSchema = Schema.Union([
	Schema.Struct({ _tag: Schema.Literal("Idle") }),
	Schema.Struct({ _tag: Schema.Literal("Disabled") }),
	Schema.Struct({ _tag: Schema.Literal("Checking") }),
	Schema.Struct({
		_tag: Schema.Literal("Available"),
		version: Schema.NonEmptyString
	}),
	Schema.Struct({
		_tag: Schema.Literal("Downloading"),
		version: Schema.NonEmptyString,
		percent: Schema.Number
	}),
	Schema.Struct({
		_tag: Schema.Literal("Ready"),
		version: Schema.NonEmptyString
	}),
	Schema.Struct({
		_tag: Schema.Literal("Error"),
		message: Schema.String
	})
])
export type DesktopUpdateStatus = typeof DesktopUpdateStatusSchema.Type

export interface DesktopSecretVaultBridge {
	readonly get: (key: string) => Promise<string | null>
	readonly set: (key: string, value: string) => Promise<void>
	readonly delete: (key: string) => Promise<void>
	readonly clearAll: () => Promise<void>
}

export interface DesktopUpdatesBridge {
	readonly getStatus: () => Promise<DesktopUpdateStatus>
	readonly checkForUpdates: () => Promise<DesktopUpdateStatus>
	readonly downloadAndInstall: () => Promise<void>
	readonly onStatusChange: (
		handler: (status: DesktopUpdateStatus) => void
	) => () => void
}

export interface DesktopShellBridge {
	readonly openExternal: (url: string) => Promise<void>
}

export interface DesktopBridge {
	readonly appVersion: string
	readonly platform: DesktopPlatform
	readonly getDaemonBootstrap: () => Promise<DesktopDaemonBootstrap>
	readonly getDaemonAuthToken: () => Promise<string>
	readonly secrets: DesktopSecretVaultBridge
	readonly shell: DesktopShellBridge
	readonly updates: DesktopUpdatesBridge
	readonly onDeepLink: (handler: (url: string) => void) => () => void
}
