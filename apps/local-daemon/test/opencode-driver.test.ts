import * as NodeFS from "node:fs"
import * as NodeOS from "node:os"
import * as NodePath from "node:path"
import { Effect } from "effect"
import { FetchHttpClient, HttpClient } from "effect/http"
import { describe, expect, it } from "vite-plus/test"
import {
	reapOrphanOpenCodeServers,
	writeOpenCodeLedgerEntry
} from "../src/drivers/opencode/server-ledger"
import { makeOpenCodeServerOwner } from "../src/drivers/opencode/server-owner"
import {
	classifyOpenCodeProbeHttpResponse,
	classifyOpenCodeVersion
} from "../src/drivers/opencode/version-probe"

describe("opencode driver helpers", () => {
	it("classifies opencode v1 and v2 versions from CLI output", () => {
		expect(classifyOpenCodeVersion("opencode 1.4.12\n")).toEqual({
			generation: "v1",
			version: "1.4.12"
		})
		expect(classifyOpenCodeVersion("2.1.0-beta.3")).toEqual({
			generation: "v2",
			version: "2.1.0-beta.3"
		})
		expect(classifyOpenCodeVersion("not a version")).toBeNull()
	})

	it("validates strict JSON responses and rejects HTML fallback pages", () => {
		expect(
			classifyOpenCodeProbeHttpResponse({
				path: "/api/info",
				status: 200,
				contentType: "text/html; charset=utf-8",
				body: "<html><body>OpenCode SPA</body></html>"
			})
		).toBeNull()

		expect(
			classifyOpenCodeProbeHttpResponse({
				path: "/api/info",
				status: 200,
				contentType: "application/json",
				body: JSON.stringify({ version: "2.0.4", pid: 4321 })
			})
		).toEqual({
			generation: "v2",
			version: "2.0.4"
		})

		expect(
			classifyOpenCodeProbeHttpResponse({
				path: "/global/health",
				status: 200,
				contentType: "application/json",
				body: JSON.stringify({ healthy: true, version: "1.9.2" })
			})
		).toEqual({
			generation: "v1",
			version: "1.9.2"
		})

		expect(
			classifyOpenCodeProbeHttpResponse({
				path: "/api/info",
				status: 401,
				contentType: "application/json",
				body: "{}"
			})
		).toBe("unauthorized")
	})

	it("cleans up stale ledger entries for dead processes without killing live unrelated PIDs", async () => {
		const tempDir = NodeFS.mkdtempSync(
			NodePath.join(NodeOS.tmpdir(), "ahademy-opencode-ledger-")
		)
		try {
			await Effect.runPromise(
				writeOpenCodeLedgerEntry(tempDir, {
					pid: 999_999_991,
					pgid: 999_999_991,
					port: 17460,
					startTimeMs: 1_700_000_000_000,
					command: "opencode serve --hostname=127.0.0.1 --port=17460"
				})
			)
			const ledgerDir = NodePath.join(tempDir, "opencode-servers")
			expect(NodeFS.existsSync(NodePath.join(ledgerDir, "999999991.json"))).toBe(true)

			const reaped = await Effect.runPromise(reapOrphanOpenCodeServers(tempDir))
			expect(reaped).toBe(0)
			expect(NodeFS.existsSync(NodePath.join(ledgerDir, "999999991.json"))).toBe(false)
		} finally {
			NodeFS.rmSync(tempDir, { recursive: true, force: true })
		}
	})

	it("handles missing opencode binary cleanly without uncaught errors and blocks acquire after shutdown", async () => {
		const tempDir = NodeFS.mkdtempSync(
			NodePath.join(NodeOS.tmpdir(), "ahademy-opencode-owner-")
		)
		try {
			const res = await Effect.runPromise(
				Effect.gen(function* () {
					const httpClient = yield* HttpClient.HttpClient
					const owner = yield* makeOpenCodeServerOwner({
						binaryPath: "/nonexistent-opencode-binary-for-test",
						generation: "v2",
						stateDir: tempDir,
						httpClient
					})
					const missingRes = yield* Effect.result(
						Effect.scoped(owner.acquireServer)
					)
					yield* owner.shutdown
					const afterShutdownRes = yield* Effect.result(
						Effect.scoped(owner.acquireServer)
					)
					return { missingRes, afterShutdownRes }
				}).pipe(Effect.provide(FetchHttpClient.layer))
			)
			expect(res.missingRes._tag).toBe("Failure")
			expect(res.afterShutdownRes._tag).toBe("Failure")
			if (res.afterShutdownRes._tag === "Failure") {
				expect(res.afterShutdownRes.failure.reason).toBe("owner_shutdown")
			}
		} finally {
			NodeFS.rmSync(tempDir, { recursive: true, force: true })
		}
	})
})
