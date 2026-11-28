import {
	type AhademyRpcs,
	isBrowserFetchAvailable,
	isLoopbackHostname,
	makeFetchHttpClient
} from "@ahademy/domain"
import { Duration, Effect, Option, Schema } from "effect"
import { FetchHttpClient, HttpBody, HttpClientRequest } from "effect/http"
import type { Rpc, RpcGroup } from "effect/rpc"

export type AhademyRpcTag = Rpc.Tag<RpcGroup.Rpcs<typeof AhademyRpcs>>

export interface AhademyRpcCallOptions {
	readonly endpoint?: string | undefined
	readonly fetchImpl?: typeof fetch | undefined
}

let rpcRequestCounter = 0

const RUNTIME_SERVER_URL_KEY = ["VITE", "SERVER", "URL"].join("_")

const isLoopbackServerUrl = (rawUrl: string): boolean => {
	try {
		return isLoopbackHostname(new URL(rawUrl).hostname)
	} catch {
		return false
	}
}

const getBrowserHostname = (): string | undefined => {
	const hostname = globalThis.window?.location?.hostname
	return typeof hostname === "string" && hostname.trim().length > 0 ? hostname : undefined
}

const normalizeBaseUrlForHost = (rawUrl: string, currentHostname?: string | undefined): string => {
	const trimmed = rawUrl.trim().replace(/\/+$/, "")
	if (trimmed.length === 0) {
		return ""
	}
	// When the SPA is hosted on a non-local domain (for example, a single
	// Cloudflare Worker serving both static assets and API routes), ignore any
	// baked-in localhost dev default so requests stay same-origin.
	if (
		currentHostname !== undefined &&
		currentHostname.trim().length > 0 &&
		!isLoopbackHostname(currentHostname) &&
		isLoopbackServerUrl(trimmed)
	) {
		return ""
	}
	return trimmed
}

export const getDefaultRpcServerBaseUrl = (
	envServerUrl?: string | undefined,
	currentHostname?: string | undefined
): string => {
	if (envServerUrl !== undefined) {
		return normalizeBaseUrlForHost(envServerUrl, currentHostname)
	}
	const isVitest =
		Boolean((import.meta as { readonly env?: Record<string, unknown> }).env?.["VITEST"]) ||
		(typeof globalThis.process !== "undefined" && Boolean(globalThis.process.env?.["VITEST"]))
	if (isVitest) {
		const runtimeOverride = globalThis.process?.env?.[RUNTIME_SERVER_URL_KEY]
		return typeof runtimeOverride === "string"
			? normalizeBaseUrlForHost(runtimeOverride, currentHostname)
			: ""
	}
	const raw = import.meta.env?.VITE_SERVER_URL
	return typeof raw === "string"
		? normalizeBaseUrlForHost(raw, currentHostname ?? getBrowserHostname())
		: ""
}

export const resolveAhademyServerPath = (
	path: string,
	overrideEndpoint?: string | undefined,
	envServerUrl?: string | undefined
): string => {
	if (overrideEndpoint !== undefined) {
		return overrideEndpoint
	}
	const base = getDefaultRpcServerBaseUrl(envServerUrl)
	return base.length > 0 ? `${base}${path}` : path
}

export async function callAhademyRpc<R = unknown>(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>,
	options?: AhademyRpcCallOptions | undefined
): Promise<R | null> {
	const customFetch = options?.fetchImpl
	if (customFetch === undefined && !isBrowserFetchAvailable()) {
		return null
	}
	const endpoint = resolveAhademyServerPath("/rpc", options?.endpoint)
	const requestId = String(++rpcRequestCounter)
	const body = `${JSON.stringify({
		_tag: "Request",
		id: requestId,
		tag,
		payload,
		headers: []
	})}\n`
	const httpClient = makeFetchHttpClient(customFetch)
	const request = HttpClientRequest.post(endpoint, {
		headers: {
			"content-type": "application/ndjson"
		},
		body: HttpBody.raw(body, { contentType: "application/ndjson" })
	})

	return Effect.runPromise(
		Effect.gen(function* () {
			const response = yield* httpClient.execute(request).pipe(
				Effect.provideService(FetchHttpClient.RequestInit, {
					credentials: "include"
				})
			)
			if (response.status < 200 || response.status >= 300) {
				return null
			}
			const text = yield* response.text
			for (const rawLine of text.split("\n")) {
				const trimmed = rawLine.trim()
				if (trimmed.length === 0) {
					continue
				}
				const parsed = yield* Effect.try(
					() =>
						JSON.parse(trimmed) as {
							readonly _tag?: string
							readonly exit?: {
								readonly _tag?: string
								readonly value?: R
							}
						}
				)
				if (parsed._tag === "Exit" && parsed.exit?._tag === "Success") {
					return (parsed.exit.value ?? null) as R | null
				}
			}
			return null
		}).pipe(Effect.catch(() => Effect.succeed(null)))
	)
}

export function dispatchAhademyRpc(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>,
	options?: AhademyRpcCallOptions | undefined
): void {
	void callAhademyRpc(tag, payload, options)
}

export type AhademySystemStatusKind = "checking" | "operational" | "local_only" | "offline"

export interface AhademySystemHealthSnapshot {
	readonly status: AhademySystemStatusKind
	readonly apiReachable: boolean
	readonly browserOnline: boolean
	readonly serviceName: string | null
	readonly latencyMs: number | null
	readonly checkedAtIso: string | null
}

export interface AhademySystemHealthOptions {
	readonly endpoint?: string | undefined
	readonly fetchImpl?: typeof fetch | undefined
	readonly timeoutMs?: number | undefined
	readonly isBrowserOnline?: boolean | undefined
}

const HealthPayloadSchema = Schema.Struct({
	status: Schema.Literal("ok"),
	service: Schema.optional(Schema.String)
})

const decodeHealthPayloadJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(HealthPayloadSchema)
)

export async function checkAhademySystemHealth(
	options?: AhademySystemHealthOptions | undefined
): Promise<AhademySystemHealthSnapshot> {
	const checkedAtIso = new Date().toISOString()
	const browserOnline = options?.isBrowserOnline ?? globalThis.navigator?.onLine !== false

	if (!browserOnline) {
		return {
			status: "offline",
			apiReachable: false,
			browserOnline: false,
			serviceName: null,
			latencyMs: null,
			checkedAtIso
		}
	}

	const customFetch = options?.fetchImpl
	if (customFetch === undefined && !isBrowserFetchAvailable()) {
		return {
			status: "local_only",
			apiReachable: false,
			browserOnline: true,
			serviceName: null,
			latencyMs: null,
			checkedAtIso
		}
	}

	const endpoint = resolveAhademyServerPath("/health", options?.endpoint)
	const timeoutMs = options?.timeoutMs ?? 3500
	const startedAt = Date.now()
	const httpClient = makeFetchHttpClient(customFetch)
	const localOnlySnapshot: AhademySystemHealthSnapshot = {
		status: "local_only",
		apiReachable: false,
		browserOnline: true,
		serviceName: null,
		latencyMs: null,
		checkedAtIso
	}

	return Effect.runPromise(
		Effect.gen(function* () {
			const response = yield* httpClient.execute(
				HttpClientRequest.get(endpoint, {
					headers: {
						accept: "application/json"
					}
				})
			)
			const latencyMs = Math.max(1, Date.now() - startedAt)
			const contentType = response.headers["content-type"] ?? ""
			if (
				response.status < 200 ||
				response.status >= 300 ||
				!contentType.toLowerCase().includes("json")
			) {
				return localOnlySnapshot
			}

			const rawText = yield* response.text
			const decoded = decodeHealthPayloadJson(rawText)
			if (Option.isNone(decoded)) {
				return localOnlySnapshot
			}

			return {
				status: "operational",
				apiReachable: true,
				browserOnline: true,
				serviceName: decoded.value.service ?? "@ahademy/server",
				latencyMs,
				checkedAtIso
			} satisfies AhademySystemHealthSnapshot
		}).pipe(
			Effect.timeout(Duration.millis(timeoutMs)),
			Effect.catch(() => Effect.succeed(localOnlySnapshot))
		)
	)
}
