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
