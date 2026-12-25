import * as NodeChildProcess from "node:child_process"
import * as NodeFS from "node:fs"
import * as NodeOS from "node:os"
import * as NodePath from "node:path"
import {
	DAEMON_EXIT_CODE_LOCKED,
	isTrustedDesktopAppUrl,
	resolveSameOriginProxyUrl
} from "@ahademy/domain/desktop"
import { Effect, Schema } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	evaluateDaemonExitPolicy,
	makeDesktopDaemonManager
} from "../src/daemon-manager"
import {
	ExternalUrlSchema,
	isTrustedDesktopFrameUrl,
	SecretSetInputSchema
} from "../src/ipc"
import { makeDesktopSecretVault, type SecretCipher } from "../src/secret-vault"

describe("desktop shell modules", () => {
	it("encrypts, reads, deletes, and clears secrets with 0600 permissions", async () => {
		const tempDir = NodeFS.mkdtempSync(
			NodePath.join(NodeOS.tmpdir(), "ahademy-vault-test-")
		)
		const filePath = NodePath.join(tempDir, "secrets.bin")
		const xorCipher: SecretCipher = {
			isEncryptionAvailable: () => true,
			encryptString: (text) =>
				Buffer.from(
					Buffer.from(text, "utf8").map((b) => b ^ 0x5a)
				),
			decryptString: (buf) =>
				Buffer.from(buf.map((b) => b ^ 0x5a)).toString("utf8")
		}

		try {
			const vault = makeDesktopSecretVault({ filePath, cipher: xorCipher })
			expect(await Effect.runPromise(vault.get("gemini"))).toBeNull()

			await Effect.runPromise(vault.set("gemini", "sk-gem-123"))
			expect(await Effect.runPromise(vault.get("gemini"))).toBe("sk-gem-123")

			const stat = NodeFS.statSync(filePath)
			expect(stat.mode & 0o777).toBe(0o600)
			expect(NodeFS.readFileSync(filePath, "utf8")).not.toContain("sk-gem-123")

			await Effect.runPromise(vault.delete("gemini"))
			expect(await Effect.runPromise(vault.get("gemini"))).toBeNull()

			await Effect.runPromise(vault.set("openai", "sk-oa-456"))
			await Effect.runPromise(vault.clearAll())
			expect(NodeFS.existsSync(filePath)).toBe(false)

			await Effect.runPromise(
				Effect.all(
					[
						vault.set("k1", "v1"),
						vault.set("k2", "v2"),
						vault.set("k3", "v3")
					],
					{ concurrency: "unbounded" }
				)
			)
			expect(await Effect.runPromise(vault.get("k1"))).toBe("v1")
			expect(await Effect.runPromise(vault.get("k2"))).toBe("v2")
			expect(await Effect.runPromise(vault.get("k3"))).toBe("v3")

			const lockedVault = makeDesktopSecretVault({
				filePath,
				cipher: {
					...xorCipher,
					isEncryptionAvailable: () => false
				}
			})
			const lockedRead = await Effect.runPromise(
				Effect.result(lockedVault.get("k1"))
			)
			expect(lockedRead._tag).toBe("Failure")
		} finally {
			NodeFS.rmSync(tempDir, { recursive: true, force: true })
		}
	})

	it("validates IPC schemas and stops daemon restart loop on exit code 78", () => {
		expect(() =>
			Schema.decodeUnknownSync(ExternalUrlSchema)("javascript:alert(1)")
		).toThrow()
		expect(
			Schema.decodeUnknownSync(ExternalUrlSchema)("https://ahademy.edu.vn")
		).toBe("https://ahademy.edu.vn")
		expect(
			Schema.decodeUnknownSync(SecretSetInputSchema)({
				key: "byok.gemini",
				value: "secret"
			}).key
		).toBe("byok.gemini")

		expect(
			evaluateDaemonExitPolicy({
				stopping: false,
				exitCode: DAEMON_EXIT_CODE_LOCKED,
				consecutiveFailures: 0
			})
		).toEqual({ shouldRestart: false, backoffMs: 0 })

		expect(
			evaluateDaemonExitPolicy({
				stopping: false,
				exitCode: 1,
				consecutiveFailures: 2
			})
		).toEqual({ shouldRestart: true, backoffMs: 2000 })
	})

	it("preload verifier rejects disallowed Node require() calls", () => {
		const res = NodeChildProcess.spawnSync(
			process.execPath,
			[
				"--input-type=module",
				"-e",
				"import { verifyPreloadBundle } from './scripts/verify-preload-bundle.mjs'; verifyPreloadBundle('const fs = require(\"node:fs\"); module.exports = fs;');"
			],
			{ cwd: NodePath.resolve(import.meta.dirname, ".."), encoding: "utf8" }
		)
		expect(res.status).not.toBe(0)
		expect(res.stderr).toMatch(/unsupported sandbox imports/i)
	})

	it("validates trusted desktop frame origins and dev proxy confinement", () => {
		expect(isTrustedDesktopFrameUrl("ahademy://app/")).toBe(true)
		expect(isTrustedDesktopFrameUrl("ahademy-dev://app/lesson")).toBe(true)
		expect(isTrustedDesktopFrameUrl("https://evil.example/")).toBe(false)
		expect(isTrustedDesktopFrameUrl("file:///etc/passwd")).toBe(false)
		expect(isTrustedDesktopFrameUrl("ahademy://other/")).toBe(false)

		expect(isTrustedDesktopAppUrl("ahademy://app/home", false)).toBe(true)
		expect(isTrustedDesktopAppUrl("ahademy-dev://app/home", false)).toBe(false)
		expect(isTrustedDesktopAppUrl("file:///etc/passwd", false)).toBe(false)
		expect(isTrustedDesktopAppUrl("data:text/html,<h1>x</h1>", false)).toBe(false)
		expect(isTrustedDesktopAppUrl("javascript:alert(1)", false)).toBe(false)
		expect(isTrustedDesktopAppUrl("ahademy://evil/home", false)).toBe(false)
		expect(isTrustedDesktopAppUrl("ahademy-dev://app/home", true)).toBe(true)

		expect(
			resolveSameOriginProxyUrl(
				"ahademy-dev://app/index.html?x=1",
				"http://localhost:5173"
			)?.href
		).toBe("http://localhost:5173/index.html?x=1")
		expect(
			resolveSameOriginProxyUrl(
				"ahademy-dev://app//attacker.example/p.html",
				"http://localhost:5173"
			)
		).toBeNull()
		expect(
			resolveSameOriginProxyUrl(
				"ahademy-dev://app/\\attacker.example/p.html",
				"http://localhost:5173"
			)
		).toBeNull()
		expect(
			resolveSameOriginProxyUrl(
				"ahademy-dev://evil/index.html",
				"http://localhost:5173"
			)
		).toBeNull()
	})

	it("refuses background getBootstrap/getAuthToken daemon respawns after stop()", async () => {
		const tempDir = NodeFS.mkdtempSync(
			NodePath.join(NodeOS.tmpdir(), "ahademy-daemon-mgr-test-")
		)
		try {
			const manager = makeDesktopDaemonManager({
				daemonEntryPath: NodePath.join(tempDir, "nonexistent.mjs"),
				stateDir: tempDir
			})
			await Effect.runPromise(manager.stop())
			const bootstrapAfterStop = await Effect.runPromise(
				Effect.result(manager.getBootstrap())
			)
			expect(bootstrapAfterStop._tag).toBe("Failure")
			if (bootstrapAfterStop._tag === "Failure") {
				expect(bootstrapAfterStop.failure.reason).toBe("stopping")
			}
			const tokenAfterStop = await Effect.runPromise(
				Effect.result(manager.getAuthToken())
			)
			expect(tokenAfterStop._tag).toBe("Failure")
			if (tokenAfterStop._tag === "Failure") {
				expect(tokenAfterStop.failure.reason).toBe("stopping")
			}
		} finally {
			NodeFS.rmSync(tempDir, { recursive: true, force: true })
		}
	})
})
