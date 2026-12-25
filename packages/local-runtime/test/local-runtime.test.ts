import * as NodeChildProcess from "node:child_process"
import * as NodeFS from "node:fs"
import * as NodeOS from "node:os"
import * as NodePath from "node:path"
import { DAEMON_EXIT_CODE_LOCKED } from "@ahademy/domain/desktop"
import { Effect, Exit, Scope } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	DAEMON_BOOTSTRAP_WINDOW_MS,
	deriveDaemonBootstrapToken,
	generateLaunchSecretHex,
	verifyDaemonBootstrapToken
} from "../src/bootstrap-token"
import { findAvailableLoopbackPort } from "../src/net"
import { acquireDaemonOwnership } from "../src/ownership"
import { runCaptureCommand } from "../src/process-group"
import { hydrateLoginShellEnv, mergeUniquePathEntries } from "../src/shell-env"

describe("local-runtime", () => {
	it("derives and verifies rotating 12h HMAC-SHA256 bootstrap tokens", () => {
		const secretHex = generateLaunchSecretHex()
		expect(secretHex).toHaveLength(64)

		const nowMs = 1_700_000_000_000
		const currentToken = deriveDaemonBootstrapToken(secretHex, nowMs)
		const prevBucketToken = deriveDaemonBootstrapToken(
			secretHex,
			nowMs - DAEMON_BOOTSTRAP_WINDOW_MS
		)
		const nextBucketToken = deriveDaemonBootstrapToken(
			secretHex,
			nowMs + DAEMON_BOOTSTRAP_WINDOW_MS
		)
		const expiredToken = deriveDaemonBootstrapToken(
			secretHex,
			nowMs - 2 * DAEMON_BOOTSTRAP_WINDOW_MS
		)

		expect(verifyDaemonBootstrapToken(secretHex, currentToken, nowMs)).toBe(true)
		expect(verifyDaemonBootstrapToken(secretHex, prevBucketToken, nowMs)).toBe(true)
		expect(verifyDaemonBootstrapToken(secretHex, nextBucketToken, nowMs)).toBe(true)
		expect(verifyDaemonBootstrapToken(secretHex, expiredToken, nowMs)).toBe(false)
		expect(verifyDaemonBootstrapToken(secretHex, expiredToken, Number.NaN)).toBe(
			false
		)
		expect(verifyDaemonBootstrapToken(secretHex, `${currentToken}tamper`, nowMs)).toBe(false)
		expect(verifyDaemonBootstrapToken(secretHex, "", nowMs)).toBe(false)
	})

	it("acquires exclusive SQLite ownership lock, fails with code 78 across processes, and releases on scope close", async () => {
		const tempDir = NodeFS.mkdtempSync(
			NodePath.join(NodeOS.tmpdir(), "ahademy-lock-test-")
		)
		const scope = Effect.runSync(Scope.make())
		try {
			await Effect.runPromise(
				acquireDaemonOwnership(tempDir).pipe(Scope.provide(scope))
			)

			const dbPath = NodePath.join(tempDir, "daemon-owner.sqlite")
			const probeScript = [
				"import { DatabaseSync } from 'node:sqlite';",
				`const db = new DatabaseSync(${JSON.stringify(dbPath)});`,
				"try { db.exec('PRAGMA busy_timeout = 0; BEGIN EXCLUSIVE;'); process.exit(0); }",
				`catch (err) { process.exit(err && (err.errcode === 5 || err.code === 'SQLITE_BUSY') ? ${DAEMON_EXIT_CODE_LOCKED} : 1); }`
			].join(" ")

			const contended = NodeChildProcess.spawnSync(
				process.execPath,
				["--input-type=module", "-e", probeScript],
				{ encoding: "utf8" }
			)
			expect(contended.status).toBe(DAEMON_EXIT_CODE_LOCKED)

			await Effect.runPromise(Scope.close(scope, Exit.void))

			const released = NodeChildProcess.spawnSync(
				process.execPath,
				["--input-type=module", "-e", probeScript],
				{ encoding: "utf8" }
			)
			expect(released.status).toBe(0)
		} finally {
			await Effect.runPromise(Scope.close(scope, Exit.void))
			NodeFS.rmSync(tempDir, { recursive: true, force: true })
		}
	})

	it("finds an available loopback port and merges unique PATH entries", async () => {
		const port = await Effect.runPromise(findAvailableLoopbackPort(19410, 20))
		expect(port).toBeGreaterThanOrEqual(19410)
		expect(port).toBeLessThan(19430)

		expect(
			mergeUniquePathEntries(["/opt/homebrew/bin:/usr/bin", "/usr/bin:/usr/local/bin"], ":")
		).toBe("/opt/homebrew/bin:/usr/bin:/usr/local/bin")

		const envMap = await Effect.runPromise(hydrateLoginShellEnv())
		expect((envMap.get("PATH") ?? "").length).toBeGreaterThan(0)
	})

	it("returns typed errors for out-of-range ports and empty capture commands without dying", async () => {
		const portResult = await Effect.runPromise(
			Effect.result(findAvailableLoopbackPort(65536, 2))
		)
		expect(portResult._tag).toBe("Failure")
		if (portResult._tag === "Failure") {
			expect(portResult.failure._tag).toBe("LoopbackPortError")
		}

		const captureEmpty = await Effect.runPromise(
			runCaptureCommand({ command: "", args: ["-lc", "env"], timeoutMs: 200 })
		)
		expect(captureEmpty).toBeNull()
	})

	it("rejects non-hex bootstrap secrets instead of degrading HMAC-SHA256 to an empty key", () => {
		expect(() => deriveDaemonBootstrapToken("", 1000)).toThrow(RangeError)
		expect(() =>
			deriveDaemonBootstrapToken("not-a-hex-secret-at-least-32-chars!", 1000)
		).toThrow(RangeError)
		expect(
			verifyDaemonBootstrapToken(
				"not-a-hex-secret-at-least-32-chars!",
				"v1.0.deadbeef",
				1000
			)
		).toBe(false)
	})
})
