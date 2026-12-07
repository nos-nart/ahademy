import * as NodeFS from "node:fs"
import * as NodePath from "node:path"
import { atomicWriteFileSync } from "@ahademy/local-runtime/fs"
import {
	isPidAlive,
	runCaptureCommand,
	terminateProcessGroup
} from "@ahademy/local-runtime/process-group"
import { Effect, Schema } from "effect"

export const OpenCodeLedgerEntrySchema = Schema.Struct({
	pid: Schema.Int,
	pgid: Schema.Int,
	port: Schema.Int,
	startTimeMs: Schema.Number,
	command: Schema.NonEmptyString
})
export type OpenCodeLedgerEntry = typeof OpenCodeLedgerEntrySchema.Type

const OpenCodeLedgerJsonSchema = Schema.fromJsonString(OpenCodeLedgerEntrySchema)

const getLedgerDir = (stateDir: string): string =>
	NodePath.join(stateDir, "opencode-servers")

const getLedgerFilePath = (stateDir: string, pid: number): string =>
	NodePath.join(getLedgerDir(stateDir), `${pid}.json`)

export const writeOpenCodeLedgerEntry = (
	stateDir: string,
	entry: OpenCodeLedgerEntry
): Effect.Effect<void> =>
	Effect.gen(function* () {
		const encoded = yield* Schema.encodeEffect(OpenCodeLedgerJsonSchema)(entry).pipe(
			Effect.catch(() => Effect.succeed(""))
		)
		if (encoded.length === 0) {
			return
		}
		yield* Effect.result(
			Effect.try({
				try: () => {
					atomicWriteFileSync(getLedgerFilePath(stateDir, entry.pid), encoded, 0o600)
				},
				catch: () => undefined
			})
		)
	})

export const removeOpenCodeLedgerEntry = (
	stateDir: string,
	pid: number
): Effect.Effect<void> =>
	Effect.gen(function* () {
		yield* Effect.result(
			Effect.try({
				try: () => {
					NodeFS.rmSync(getLedgerFilePath(stateDir, pid), { force: true })
				},
				catch: () => undefined
			})
		)
	})

const matchesExpectedProcessIdentity = (
	entry: OpenCodeLedgerEntry
): Effect.Effect<boolean> =>
	Effect.gen(function* () {
		const alive = yield* isPidAlive(entry.pid)
		if (!alive) {
			return false
		}
		if (process.platform === "win32") {
			const winCmd = yield* runCaptureCommand({
				command: "powershell.exe",
				args: [
					"-NoProfile",
					"-NonInteractive",
					"-Command",
					`(Get-CimInstance Win32_Process -Filter "ProcessId=${entry.pid}").CommandLine`
				],
				timeoutMs: 2000
			})
			return winCmd !== null && winCmd.toLowerCase().includes("opencode")
		}
		const commandLine = yield* runCaptureCommand({
			command: "ps",
			args: ["-p", String(entry.pid), "-o", "command="],
			timeoutMs: 2000
		})
		return commandLine !== null && commandLine.toLowerCase().includes("opencode")
	})

export const reapOrphanOpenCodeServers = Effect.fn(
	"opencode.reapOrphanOpenCodeServers"
)(function* (stateDir: string): Effect.fn.Return<number> {
	const dir = getLedgerDir(stateDir)
	const emptyNames: ReadonlyArray<string> = []
	const filenames = yield* Effect.try<ReadonlyArray<string>, Error>({
		try: () => NodeFS.readdirSync(dir),
		catch: (cause) =>
			cause instanceof Error ? cause : new Error(String(cause))
	}).pipe(Effect.catch(() => Effect.succeed(emptyNames)))

	let reapedCount = 0
	for (const filename of filenames) {
		if (!filename.endsWith(".json")) {
			continue
		}
		const fullPath = NodePath.join(dir, filename)
		const raw = yield* Effect.try({
			try: () => NodeFS.readFileSync(fullPath, "utf8"),
			catch: () => ""
		}).pipe(Effect.catch(() => Effect.succeed("")))

		if (raw.length === 0) {
			continue
		}
		const decoded = yield* Effect.result(
			Schema.decodeUnknownEffect(OpenCodeLedgerJsonSchema)(raw)
		)
		if (decoded._tag === "Success") {
			const shouldKill = yield* matchesExpectedProcessIdentity(decoded.success)
			if (shouldKill) {
				yield* terminateProcessGroup(decoded.success.pid, 1000)
				reapedCount += 1
			}
		}
		yield* Effect.result(
			Effect.try({
				try: () => {
					NodeFS.rmSync(fullPath, { force: true })
				},
				catch: () => undefined
			})
		)
	}
	return reapedCount
})
