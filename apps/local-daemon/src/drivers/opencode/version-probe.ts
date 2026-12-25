import { executeHttpTextWithTotalTimeout } from "@ahademy/domain/http-client"
import { runCaptureCommand } from "@ahademy/local-runtime/process-group"
import { Duration, Effect, Option, Schema } from "effect"
import { HttpClient, HttpClientRequest } from "effect/http"

export type OpenCodeGeneration = "v1" | "v2"

export interface ProbedOpenCodeVersion {
	readonly generation: OpenCodeGeneration
	readonly version: string
}

const ApiInfoSchema = Schema.Struct({
	version: Schema.NonEmptyString,
	pid: Schema.Int
})

const GlobalHealthSchema = Schema.Struct({
	healthy: Schema.Literal(true),
	version: Schema.NonEmptyString
})

const decodeApiInfo = Schema.decodeUnknownOption(Schema.fromJsonString(ApiInfoSchema))
const decodeGlobalHealth = Schema.decodeUnknownOption(
	Schema.fromJsonString(GlobalHealthSchema)
)

export const classifyOpenCodeVersion = (
	rawOutput: string
): ProbedOpenCodeVersion | null => {
	const match = rawOutput.match(/(\d+)\.(\d+)\.(\d+(?:[-+][A-Za-z0-9.-]+)?)/)
	if (match === null) {
		return null
	}
	const major = Number(match[1])
	if (!Number.isSafeInteger(major)) {
		return null
	}
	return {
		generation: major >= 2 ? "v2" : "v1",
		version: match[0]
	}
}

export const classifyOpenCodeProbeHttpResponse = (input: {
	readonly path: "/api/info" | "/global/health"
	readonly status: number
	readonly contentType: string | undefined
	readonly body: string
}): ProbedOpenCodeVersion | "unauthorized" | null => {
	if (input.status === 401) {
		return "unauthorized"
	}
	const mediaType = input.contentType?.split(";")[0]?.trim().toLowerCase()
	if (input.status !== 200 || mediaType !== "application/json") {
		return null
	}
	const maybeVersion =
		input.path === "/api/info"
			? Option.map(decodeApiInfo(input.body), (info) => info.version)
			: Option.map(decodeGlobalHealth(input.body), (health) => health.version)
	if (Option.isNone(maybeVersion)) {
		return null
	}
	return classifyOpenCodeVersion(maybeVersion.value)
}

export const probeOpenCodeBinaryVersion = (input: {
	readonly binaryPath?: string | undefined
	readonly env?: Readonly<Record<string, string | undefined>> | undefined
	readonly timeoutMs?: number | undefined
}): Effect.Effect<ProbedOpenCodeVersion | null> =>
	runCaptureCommand({
		command: input.binaryPath ?? "opencode",
		args: ["--version"],
		env: input.env,
		timeoutMs: input.timeoutMs ?? 10_000
	}).pipe(
		Effect.map((stdout) =>
			stdout === null ? null : classifyOpenCodeVersion(stdout)
		)
	)

export const makeOpenCodeBasicAuthHeader = (password: string): string =>
	`Basic ${Buffer.from(`opencode:${password}`, "utf8").toString("base64")}`

export const probeOpenCodeServerEndpoint = Effect.fn(
	"opencode.probeOpenCodeServerEndpoint"
)(function* (input: {
	readonly serverUrl: string
	readonly authorization?: string | undefined
	readonly httpClient: HttpClient.HttpClient
}): Effect.fn.Return<ProbedOpenCodeVersion | "unauthorized" | null> {
	const parsedBase = URL.parse(input.serverUrl.trim())
	if (
		parsedBase === null ||
		(parsedBase.protocol !== "http:" && parsedBase.protocol !== "https:")
	) {
		return null
	}

	const paths: ReadonlyArray<"/api/info" | "/global/health"> = [
		"/api/info",
		"/global/health"
	]
	for (const path of paths) {
		const target = new URL(parsedBase)
		target.pathname = `${target.pathname.replace(/\/+$/, "")}${path}`
		const baseReq = HttpClientRequest.get(target.href)
		const req =
			input.authorization !== undefined && input.authorization.length > 0
				? HttpClientRequest.setHeader(baseReq, "authorization", input.authorization)
				: baseReq

		const outcome = yield* Effect.result(
			executeHttpTextWithTotalTimeout(
				input.httpClient,
				req,
				Duration.seconds(5)
			).pipe(
				Effect.map((res) =>
					classifyOpenCodeProbeHttpResponse({
						path,
						status: res.status,
						contentType: res.headers["content-type"],
						body: res.body
					})
				)
			)
		)
		if (outcome._tag === "Success" && outcome.success !== null) {
			return outcome.success
		}
	}
	return null
})
