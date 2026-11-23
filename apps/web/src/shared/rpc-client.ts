import { Option, Schema } from "effect"

export type AhademyRpcTag =
	| "ListConcepts"
	| "ListConceptPacks"
	| "GetConceptPack"
	| "SearchConcepts"
	| "UpsertConceptPack"
	| "DeleteConceptPack"
	| "UpsertMockExam"
	| "UpdateCommunityPost"
	| "BanUserAccount"
	| "UnbanUserAccount"
	| "RequestTeacherVerification"
	| "ReviewTeacherVerification"
	| "ListTeacherVerificationRequests"
	| "CreateThread"
	| "ReplyToThread"
	| "SubmitCommunityAnalogy"
	| "CastHelpfulVote"
	| "ListThreads"
	| "ListStudioCustomFlashcards"
	| "UpsertStudioCustomFlashcard"
	| "DeleteStudioCustomFlashcard"
	| "RecordStudioQuizAttempt"
	| "ListStudioQuizAttempts"
	| "GetStudentSchedule"
	| "UpsertScheduleEntry"
	| "DeleteScheduleEntry"
	| "UpsertScheduleOverride"
	| "DeleteScheduleOverride"
	| "SyncGuestSchedule"
	| "ReplaceStudentSchedule"

export interface AhademyRpcCallOptions {
	readonly endpoint?: string | undefined
	readonly fetchImpl?: typeof fetch | undefined
}

let rpcRequestCounter = 0

export async function callAhademyRpc<R = unknown>(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>,
	options?: AhademyRpcCallOptions | undefined
): Promise<R | null> {
	const fetchFn =
		options?.fetchImpl ?? (typeof fetch !== "undefined" ? fetch : undefined)
	if (fetchFn === undefined) {
		return null
	}
	const endpoint = options?.endpoint ?? "/rpc"
	const requestId = String(++rpcRequestCounter)
	const body = `${JSON.stringify({
		_tag: "Request",
		id: requestId,
		tag,
		payload,
		headers: []
	})}\n`
	try {
		const response = await fetchFn(endpoint, {
			method: "POST",
			credentials: "include",
			headers: {
				"content-type": "application/ndjson"
			},
			body
		})
		if (!response.ok) {
			return null
		}
		const text = await response.text()
		for (const rawLine of text.split("\n")) {
			const trimmed = rawLine.trim()
			if (trimmed.length === 0) {
				continue
			}
			const parsed = JSON.parse(trimmed) as {
				readonly _tag?: string
				readonly exit?: {
					readonly _tag?: string
					readonly value?: R
				}
			}
			if (parsed._tag === "Exit" && parsed.exit?._tag === "Success") {
				return (parsed.exit.value ?? null) as R | null
			}
		}
		return null
	} catch {
		return null
	}
}

export function dispatchAhademyRpc(
	tag: AhademyRpcTag,
	payload: Record<string, unknown>,
	options?: AhademyRpcCallOptions | undefined
): void {
	void callAhademyRpc(tag, payload, options)
}

export type AhademySystemStatusKind =
	| "checking"
	| "operational"
	| "local_only"
	| "offline"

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
	const browserOnline =
		options?.isBrowserOnline ??
		(globalThis.navigator?.onLine !== false)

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

	const fetchFn = options?.fetchImpl ?? globalThis.fetch
	if (fetchFn === undefined) {
		return {
			status: "local_only",
			apiReachable: false,
			browserOnline: true,
			serviceName: null,
			latencyMs: null,
			checkedAtIso
		}
	}

	const endpoint = options?.endpoint ?? "/health"
	const timeoutMs = options?.timeoutMs ?? 3500
	const controller = new AbortController()
	const timerId = globalThis.setTimeout(() => controller.abort(), timeoutMs)
	const startedAt = Date.now()

	try {
		const response = await fetchFn(endpoint, {
			method: "GET",
			headers: {
				accept: "application/json"
			},
			signal: controller.signal
		})
		const latencyMs = Math.max(1, Date.now() - startedAt)
		const contentType = response.headers.get("content-type") ?? ""
		if (!response.ok || !contentType.toLowerCase().includes("json")) {
			return {
				status: "local_only",
				apiReachable: false,
				browserOnline: true,
				serviceName: null,
				latencyMs: null,
				checkedAtIso
			}
		}

		const rawText = await response.text()
		const decoded = decodeHealthPayloadJson(rawText)
		if (Option.isNone(decoded)) {
			return {
				status: "local_only",
				apiReachable: false,
				browserOnline: true,
				serviceName: null,
				latencyMs: null,
				checkedAtIso
			}
		}

		return {
			status: "operational",
			apiReachable: true,
			browserOnline: true,
			serviceName: decoded.value.service ?? "@ahademy/server",
			latencyMs,
			checkedAtIso
		}
	} catch {
		return {
			status: "local_only",
			apiReachable: false,
			browserOnline: true,
			serviceName: null,
			latencyMs: null,
			checkedAtIso
		}
	} finally {
		globalThis.clearTimeout(timerId)
	}
}
