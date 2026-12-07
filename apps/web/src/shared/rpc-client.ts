import {
	type AhademyRpcTag,
	isBrowserFetchAvailable,
	isDesktopCustomSchemeProtocol,
	isLoopbackHostname,
	makeFetchHttpClient
} from "@ahademy/domain"
import { Duration, Effect, Option, Schema } from "effect"
import { FetchHttpClient, HttpBody, HttpClientRequest } from "effect/http"

export interface AhademyRpcCallOptions {
	readonly endpoint?: string | undefined
	readonly fetchImpl?: typeof fetch | undefined
}

export type AhademyRpcCallExit<R = unknown> =
	| {
			readonly _tag: "Success"
			readonly value: R | null
	  }
	| {
			readonly _tag: "RpcRejection"
			readonly errorTag: string | undefined
			readonly message: string | undefined
			readonly cause: unknown
	  }
	| {
			readonly _tag: "HttpError"
			readonly status: number
			readonly message: string
	  }
	| {
			readonly _tag: "TransportError"
			readonly reason: "fetch_unavailable" | "network" | "invalid_response"
			readonly message: string
	  }

const RpcRequestEnvelopeSchema = Schema.Struct({
	_tag: Schema.Literal("Request"),
	id: Schema.String,
	tag: Schema.String,
	payload: Schema.Record(Schema.String, Schema.Unknown),
	headers: Schema.Array(Schema.Unknown)
})

const RpcSuccessExitSchema = Schema.Struct({
	_tag: Schema.Literal("Success"),
	value: Schema.optional(Schema.Unknown)
})

const RpcFailureExitSchema = Schema.Struct({
	_tag: Schema.Literal("Failure"),
	cause: Schema.optional(Schema.Unknown)
})

const RpcExitEnvelopeSchema = Schema.Struct({
	_tag: Schema.Literal("Exit"),
	requestId: Schema.optional(Schema.Union([Schema.String, Schema.Number])),
	exit: Schema.Union([RpcSuccessExitSchema, RpcFailureExitSchema])
})

const RpcExitResponseSchema = Schema.Union([
	RpcExitEnvelopeSchema,
	Schema.Array(RpcExitEnvelopeSchema)
])

const RpcFailureReasonSchema = Schema.Struct({
	_tag: Schema.String,
	error: Schema.optional(Schema.Unknown),
	defect: Schema.optional(Schema.Unknown)
})

const RpcFailureCauseObjectSchema = Schema.Struct({
	reasons: Schema.optional(Schema.Array(RpcFailureReasonSchema)),
	error: Schema.optional(Schema.Unknown),
	_tag: Schema.optional(Schema.String)
})

const RpcErrorDetailSchema = Schema.Struct({
	_tag: Schema.optional(Schema.String),
	tag: Schema.optional(Schema.String),
	message: Schema.optional(Schema.String),
	reason: Schema.optional(Schema.String)
})

const encodeRpcRequestJson = Schema.encodeSync(
	Schema.fromJsonString(RpcRequestEnvelopeSchema)
)
const decodeRpcExitResponseJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(RpcExitResponseSchema)
)
const decodeRpcFailureReasons = Schema.decodeUnknownOption(
	Schema.Array(RpcFailureReasonSchema)
)
const decodeRpcFailureCauseObject = Schema.decodeUnknownOption(
	RpcFailureCauseObjectSchema
)
const decodeRpcErrorDetail = Schema.decodeUnknownOption(RpcErrorDetailSchema)

const extractErrorInfoFromCandidate = (
	candidate: unknown
): { readonly errorTag: string | undefined; readonly message: string | undefined } => {
	const detailOpt = decodeRpcErrorDetail(candidate)
	if (Option.isSome(detailOpt)) {
		const detail = detailOpt.value
		return {
			errorTag: detail._tag ?? detail.tag,
			message: detail.message ?? detail.reason
		}
	}
	if (typeof candidate === "string" && candidate.trim().length > 0) {
		return { errorTag: undefined, message: candidate.trim() }
	}
	return { errorTag: undefined, message: undefined }
}

const extractRpcRejectionInfo = (
	cause: unknown
): { readonly errorTag: string | undefined; readonly message: string | undefined } => {
	const directReasonsOpt = decodeRpcFailureReasons(cause)
	if (Option.isSome(directReasonsOpt)) {
		const failReason =
			directReasonsOpt.value.find((r) => r._tag === "Fail") ??
			directReasonsOpt.value[0]
		if (failReason !== undefined) {
			return extractErrorInfoFromCandidate(
				failReason.error ?? failReason.defect
			)
		}
	}
	const causeObjOpt = decodeRpcFailureCauseObject(cause)
	if (Option.isSome(causeObjOpt)) {
		const causeObj = causeObjOpt.value
		if (causeObj.reasons !== undefined && causeObj.reasons.length > 0) {
			const failReason =
				causeObj.reasons.find((r) => r._tag === "Fail") ?? causeObj.reasons[0]
			if (failReason !== undefined) {
				return extractErrorInfoFromCandidate(
					failReason.error ?? failReason.defect
				)
			}
		}
		if (causeObj.error !== undefined) {
			return extractErrorInfoFromCandidate(causeObj.error)
		}
	}
	return extractErrorInfoFromCandidate(cause)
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

const getBrowserProtocol = (): string | undefined => {
	const protocol = globalThis.window?.location?.protocol
	return typeof protocol === "string" && protocol.trim().length > 0 ? protocol : undefined
}

const normalizeBaseUrlForHost = (
	rawUrl: string,
	currentHostname?: string | undefined,
	currentProtocol?: string | undefined
): string => {
	const trimmed = rawUrl.trim().replace(/\/+$/, "")
	if (trimmed.length === 0) {
		return ""
	}
	if (isDesktopCustomSchemeProtocol(currentProtocol)) {
		return trimmed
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
	currentHostname?: string | undefined,
	currentProtocol?: string | undefined
): string => {
	const resolvedProtocol = currentProtocol ?? getBrowserProtocol()
	if (envServerUrl !== undefined) {
		return normalizeBaseUrlForHost(envServerUrl, currentHostname, resolvedProtocol)
	}
	const isVitest =
		Boolean((import.meta as { readonly env?: Record<string, unknown> }).env?.["VITEST"]) ||
		(typeof globalThis.process !== "undefined" && Boolean(globalThis.process.env?.["VITEST"]))
	if (isVitest) {
		const runtimeOverride = globalThis.process?.env?.[RUNTIME_SERVER_URL_KEY]
		return typeof runtimeOverride === "string"
			? normalizeBaseUrlForHost(runtimeOverride, currentHostname, resolvedProtocol)
			: ""
	}
	const raw = import.meta.env?.VITE_SERVER_URL
	return typeof raw === "string"
		? normalizeBaseUrlForHost(raw, currentHostname ?? getBrowserHostname(), resolvedProtocol)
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

export async function callAhademyRpcExit<R = unknown>(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>,
	options?: AhademyRpcCallOptions | undefined
): Promise<AhademyRpcCallExit<R>> {
	const customFetch = options?.fetchImpl
	if (customFetch === undefined && !isBrowserFetchAvailable()) {
		return {
			_tag: "TransportError",
			reason: "fetch_unavailable",
			message: "Browser fetch API is unavailable."
		}
	}
	const endpoint = resolveAhademyServerPath("/rpc", options?.endpoint)
	const requestId = String(++rpcRequestCounter)
	const body = `${encodeRpcRequestJson({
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
			const text = yield* response.text
			if (response.status < 200 || response.status >= 300) {
				return {
					_tag: "HttpError",
					status: response.status,
					message:
						text.trim().length > 0
							? text.trim()
							: `RPC request failed with status ${String(response.status)}`
				} satisfies AhademyRpcCallExit<R>
			}
			for (const rawLine of text.split("\n")) {
				const trimmed = rawLine.trim()
				if (trimmed.length === 0) {
					continue
				}
				const decodedOpt = decodeRpcExitResponseJson(trimmed)
				if (Option.isNone(decodedOpt)) {
					continue
				}
				const envelopes = globalThis.Array.isArray(decodedOpt.value)
					? decodedOpt.value
					: [decodedOpt.value]
				for (const envelope of envelopes) {
					if (envelope.exit._tag === "Success") {
						return {
							_tag: "Success",
							value: (envelope.exit.value ?? null) as R | null
						} satisfies AhademyRpcCallExit<R>
					}
					const rejectionInfo = extractRpcRejectionInfo(envelope.exit.cause)
					return {
						_tag: "RpcRejection",
						errorTag: rejectionInfo.errorTag,
						message: rejectionInfo.message,
						cause: envelope.exit.cause
					} satisfies AhademyRpcCallExit<R>
				}
			}
			return {
				_tag: "TransportError",
				reason: "invalid_response",
				message: "No RPC Exit envelope returned by server."
			} satisfies AhademyRpcCallExit<R>
		}).pipe(
			Effect.catch((cause) =>
				Effect.succeed({
					_tag: "TransportError",
					reason: "network",
					message: `Unable to reach RPC server: ${String(cause)}`
				} satisfies AhademyRpcCallExit<R>)
			)
		)
	)
}

export async function callAhademyRpc<R = unknown>(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>,
	options?: AhademyRpcCallOptions | undefined
): Promise<R | null> {
	const exit = await callAhademyRpcExit<R>(tag, payload, options)
	return exit._tag === "Success" ? exit.value : null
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
