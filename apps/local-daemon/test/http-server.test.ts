import * as NodeHttp from "node:http"
import { DESKTOP_APP_ORIGIN } from "@ahademy/domain/desktop"
import {
	deriveDaemonBootstrapToken,
	generateLaunchSecretHex
} from "@ahademy/local-runtime/bootstrap-token"
import { findAvailableLoopbackPort } from "@ahademy/local-runtime/net"
import { Clock, Effect, Exit, Scope } from "effect"
import { FetchHttpClient, HttpBody, HttpClient, HttpClientRequest } from "effect/http"
import { describe, expect, it } from "vite-plus/test"
import { makeLocalOpenAiDriver } from "../src/drivers/local-openai-driver"
import { startDaemonHttpServer } from "../src/http-server"
import { makeProviderRegistryService } from "../src/registry"

const startMockOpenAiServer = (port: number) =>
	new Promise<NodeHttp.Server>((resolve, reject) => {
		const server = NodeHttp.createServer((req, res) => {
			if (req.method === "GET" && req.url === "/v1/models") {
				res.writeHead(200, { "content-type": "application/json" })
				res.end(JSON.stringify({ data: [{ id: "qwen2.5:7b" }] }))
				return
			}
			if (req.method === "POST" && req.url === "/v1/chat/completions") {
				res.writeHead(200, { "content-type": "text/event-stream" })
				res.write('data: {"choices":[{"delta":{"content":"F = "}}]}\n\n')
				res.write('data: {"choices":[{"delta":{"content":"ma"},"finish_reason":"stop"}]}\n\n')
				res.write('data: {"choices":[{"delta":{"content":"trailing-after-done"}}]}\n\n')
				res.write("data: [DONE]\n\n")
				res.end()
				return
			}
			res.writeHead(404)
			res.end()
		})
		server.once("error", reject)
		server.listen(port, "127.0.0.1", () => resolve(server))
	})

describe("local-daemon HTTP/SSE server", () => {
	it("enforces Origin allowlist, rotating Bearer auth, provider probing, and SSE chat streaming", async () => {
		const mockModelPort = await Effect.runPromise(
			findAvailableLoopbackPort(19510, 30)
		)
		const daemonPort = await Effect.runPromise(
			findAvailableLoopbackPort(19610, 30)
		)
		const mockServer = await startMockOpenAiServer(mockModelPort)
		const scope = Effect.runSync(Scope.make())

		try {
			const secretHex = generateLaunchSecretHex()
			const nowMs = await Effect.runPromise(Clock.currentTimeMillis)
			const validToken = deriveDaemonBootstrapToken(secretHex, nowMs)

			await Effect.runPromise(
				Effect.gen(function* () {
					const httpClient = yield* HttpClient.HttpClient
					const ollama = makeLocalOpenAiDriver({
						id: "ollama",
						label: "Ollama",
						defaultBaseUrl: `http://127.0.0.1:${mockModelPort}`,
						httpClient
					})
					const registry = yield* makeProviderRegistryService([ollama])
					yield* startDaemonHttpServer({
						port: daemonPort,
						secretHex,
						allowedOrigins: [DESKTOP_APP_ORIGIN],
						daemonVersion: "0.1.0",
						registry
					})
				}).pipe(
					Effect.provide(FetchHttpClient.layer),
					Scope.provide(scope)
				)
			)

			await Effect.runPromise(
				Effect.gen(function* () {
					const client = yield* HttpClient.HttpClient
					const baseUrl = `http://127.0.0.1:${daemonPort}`

					const healthRes = yield* client.execute(
						HttpClientRequest.get(`${baseUrl}/health`)
					)
					expect(healthRes.status).toBe(200)
					const healthBody = yield* healthRes.text
					expect(healthBody).toContain('"status":"ready"')

					const forbiddenOrigin = yield* client.execute(
						HttpClientRequest.get(`${baseUrl}/v1/providers`, {
							headers: {
								origin: "https://evil.example",
								authorization: `Bearer ${validToken}`
							}
						})
					)
					expect(forbiddenOrigin.status).toBe(403)

					const missingAuth = yield* client.execute(
						HttpClientRequest.get(`${baseUrl}/v1/providers`, {
							headers: { origin: DESKTOP_APP_ORIGIN }
						})
					)
					expect(missingAuth.status).toBe(401)

					const providersRes = yield* client.execute(
						HttpClientRequest.get(`${baseUrl}/v1/providers?provider=ollama`, {
							headers: {
								origin: DESKTOP_APP_ORIGIN,
								authorization: `Bearer ${validToken}`
							}
						})
					)
					expect(providersRes.status).toBe(200)
					const providersJson = yield* providersRes.text
					expect(providersJson).toContain("qwen2.5:7b")

					const emptyFilterRes = yield* client.execute(
						HttpClientRequest.get(`${baseUrl}/v1/providers?provider=lmstudio`, {
							headers: {
								origin: DESKTOP_APP_ORIGIN,
								authorization: `Bearer ${validToken}`
							}
						})
					)
					expect(emptyFilterRes.status).toBe(200)
					expect(yield* emptyFilterRes.text).toBe('{"providers":[]}')

					const sseRes = yield* client.execute(
						HttpClientRequest.post(`${baseUrl}/v1/chat/stream`, {
							headers: {
								origin: DESKTOP_APP_ORIGIN,
								authorization: `Bearer ${validToken}`,
								"content-type": "application/json"
							},
							body: HttpBody.raw(
								JSON.stringify({
									provider: "ollama",
									model: "qwen2.5:7b",
									messages: [{ role: "user", content: "hi" }]
								}),
								{ contentType: "application/json" }
							)
						})
					)
					expect(sseRes.status).toBe(200)
					const sseText = yield* sseRes.text
					expect(sseText).toContain('"delta":"F = "')
					expect(sseText).toContain('"delta":"ma"')
					expect(sseText).toContain('"_tag":"Done"')
					expect(sseText).not.toContain("trailing-after-done")
				}).pipe(Effect.provide(FetchHttpClient.layer))
			)
		} finally {
			await Effect.runPromise(Scope.close(scope, Exit.void))
			await new Promise<void>((resolve) => {
				mockServer.close(() => resolve())
			})
		}
	})
})
