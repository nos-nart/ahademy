import * as NodeChildProcess from "node:child_process"
import * as NodeCrypto from "node:crypto"
import { ProviderRuntimeError } from "@ahademy/domain/errors"
import { findAvailableLoopbackPort } from "@ahademy/local-runtime/net"
import { terminateProcessGroup } from "@ahademy/local-runtime/process-group"
import {
	Clock,
	Duration,
	Effect,
	Exit,
	Fiber,
	Redacted,
	Scope,
	Semaphore
} from "effect"
import { HttpClient } from "effect/http"
import {
	removeOpenCodeLedgerEntry,
	writeOpenCodeLedgerEntry
} from "./server-ledger"
import {
	makeOpenCodeBasicAuthHeader,
	type OpenCodeGeneration,
	probeOpenCodeServerEndpoint
} from "./version-probe"

const OPENCODE_SERVER_IDLE_TTL_MS = 30_000
const MAX_DIAGNOSTIC_BUFFER_BYTES = 64 * 1024

export interface ManagedOpenCodeServer {
	readonly url: string
	readonly pid: number
	readonly generation: OpenCodeGeneration
	readonly authorization: string | undefined
	readonly isRunning: () => boolean
}

export interface OpenCodeServerOwner {
	readonly acquireServer: Effect.Effect<
		ManagedOpenCodeServer,
		ProviderRuntimeError,
		Scope.Scope
	>
	readonly withServer: <A, E, R>(
		use: (server: ManagedOpenCodeServer) => Effect.Effect<A, E, R>
	) => Effect.Effect<A, E | ProviderRuntimeError, R>
	readonly shutdown: Effect.Effect<void>
}

interface OwnerState {
	closed: boolean
	server: ManagedOpenCodeServer | null
	serverScope: Scope.Closeable | null
	borrowers: number
	idleFiber: Fiber.Fiber<void, never> | null
}

const appendBoundedRing = (current: string, chunk: string): string => {
	const combined = `${current}${chunk}`
	if (Buffer.byteLength(combined, "utf8") <= MAX_DIAGNOSTIC_BUFFER_BYTES) {
		return combined
	}
	return combined.slice(combined.length - MAX_DIAGNOSTIC_BUFFER_BYTES)
}

const parseListeningUrl = (output: string): string | null => {
	const match = output.match(/server listening on (https?:\/\/[^\s]+)\s/i)
	if (match === null || match[1] === undefined) {
		return null
	}
	return match[1].replace(/\/+$/, "")
}

export const makeOpenCodeServerOwner = (input: {
	readonly binaryPath?: string | undefined
	readonly generation: OpenCodeGeneration
	readonly stateDir: string
	readonly httpClient: HttpClient.HttpClient
	readonly env?: Readonly<Record<string, string | undefined>> | undefined
	readonly idleTtlMs?: number | undefined
}): Effect.Effect<OpenCodeServerOwner> =>
	Effect.gen(function* () {
		const mutex = yield* Semaphore.make(1)
		const idleTtlMs = input.idleTtlMs ?? OPENCODE_SERVER_IDLE_TTL_MS
		const binaryPath = input.binaryPath ?? "opencode"
		const state: OwnerState = {
			closed: false,
			server: null,
			serverScope: null,
			borrowers: 0,
			idleFiber: null
		}

		const cancelIdleClose = Effect.gen(function* () {
			const fiber = state.idleFiber
			state.idleFiber = null
			if (fiber !== null) {
				yield* Effect.result(Fiber.interrupt(fiber))
			}
		})

		const closeServer = (expected?: ManagedOpenCodeServer): Effect.Effect<void> =>
			Effect.gen(function* () {
				if (expected !== undefined && state.server !== expected) {
					return
				}
				const scope = state.serverScope
				state.server = null
				state.serverScope = null
				state.borrowers = 0
				if (scope !== null) {
					yield* Scope.close(scope, Exit.void)
				}
			})

		const startServerInScope = (
			serverScope: Scope.Closeable
		): Effect.Effect<ManagedOpenCodeServer, ProviderRuntimeError> =>
			Effect.gen(function* () {
				const port = yield* findAvailableLoopbackPort(0).pipe(
					Effect.mapError(
						(err) =>
							new ProviderRuntimeError({
								provider: "opencode",
								reason: "port_unavailable",
								message: err.message
							})
					)
				)
				const password = Redacted.make(NodeCrypto.randomBytes(32).toString("hex"))
				const authorization =
					input.generation === "v2"
						? makeOpenCodeBasicAuthHeader(Redacted.value(password))
						: undefined

				const childEnv = new Map<string, string>()
				const baseEnv = input.env ?? process.env
				for (const [k, v] of Object.entries(baseEnv)) {
					if (v !== undefined && k !== "OPENCODE_SERVER_PASSWORD") {
						childEnv.set(k, v)
					}
				}
				if (input.generation === "v2") {
					childEnv.set("OPENCODE_PASSWORD", Redacted.value(password))
				}

				const startTimeMs = yield* Clock.currentTimeMillis
				const spawnResult = yield* Effect.try({
					try: () =>
						NodeChildProcess.spawn(
							binaryPath,
							["serve", "--hostname=127.0.0.1", `--port=${port}`],
							{
								stdio: ["ignore", "pipe", "pipe"],
								detached: process.platform !== "win32",
								env: Object.fromEntries(childEnv)
							}
						),
					catch: (cause) =>
						new ProviderRuntimeError({
							provider: "opencode",
							reason: "spawn_failed",
							message: `Failed to start opencode serve: ${String(cause)}`
						})
				})

				let exited = false
				let earlyExitCode: number | null = null
				let earlySpawnError: Error | null = null
				let diagnosticRing = ""
				spawnResult.once("exit", (code) => {
					exited = true
					earlyExitCode = code
				})
				const captureEarlyError = (err: Error) => {
					earlySpawnError = err
				}
				// Attach before checking spawnResult.pid so ENOENT/EACCES never crashes the process.
				spawnResult.once("error", captureEarlyError)

				const childPid = spawnResult.pid
				if (childPid === undefined || childPid <= 0) {
					return yield* new ProviderRuntimeError({
						provider: "opencode",
						reason: "spawn_failed",
						message: "opencode serve started without a valid process ID."
					})
				}

				yield* writeOpenCodeLedgerEntry(input.stateDir, {
					pid: childPid,
					pgid: childPid,
					port,
					startTimeMs,
					command: `${binaryPath} serve --hostname=127.0.0.1 --port=${port}`
				})

				yield* Scope.addFinalizer(
					serverScope,
					Effect.gen(function* () {
						if (!exited) {
							yield* terminateProcessGroup(childPid, 1000)
						}
						yield* removeOpenCodeLedgerEntry(input.stateDir, childPid)
					})
				)

				const detectedUrl = yield* Effect.callback<string, ProviderRuntimeError>(
					(resume) => {
						let settled = false
						const onData = (chunk: Buffer) => {
							diagnosticRing = appendBoundedRing(
								diagnosticRing,
								chunk.toString("utf8")
							)
							const foundUrl = parseListeningUrl(diagnosticRing)
							if (foundUrl !== null && !settled) {
								settled = true
								cleanup()
								resume(Effect.succeed(foundUrl))
							}
						}
						const onExit = (code: number | null) => {
							if (!settled) {
								settled = true
								cleanup()
								resume(
									Effect.fail(
										new ProviderRuntimeError({
											provider: "opencode",
											reason: "server_exited",
											message: `opencode serve exited early (${code ?? "signal"}): ${diagnosticRing.slice(-400)}`
										})
									)
								)
							}
						}
						const onError = (err: Error) => {
							if (!settled) {
								settled = true
								cleanup()
								resume(
									Effect.fail(
										new ProviderRuntimeError({
											provider: "opencode",
											reason: "spawn_error",
											message: err.message
										})
									)
								)
							}
						}
						const cleanup = () => {
							spawnResult.stdout.off("data", onData)
							spawnResult.stderr.off("data", onData)
							spawnResult.off("exit", onExit)
							spawnResult.off("error", onError)
						}
						spawnResult.off("error", captureEarlyError)
						spawnResult.stdout.on("data", onData)
						spawnResult.stderr.on("data", onData)
						spawnResult.once("exit", onExit)
						spawnResult.once("error", onError)
						if (earlySpawnError !== null) {
							onError(earlySpawnError)
						} else if (exited) {
							onExit(earlyExitCode)
						}
						return Effect.sync(cleanup)
					}
				).pipe(
					Effect.timeoutOrElse({
						duration: Duration.seconds(12),
						orElse: () =>
							Effect.fail(
								new ProviderRuntimeError({
									provider: "opencode",
									reason: "startup_timeout",
									message: `opencode serve did not report listening URL within 12s. Output: ${diagnosticRing.slice(-400)}`
								})
							)
					})
				)

				const drainStdout = () => {
					diagnosticRing = ""
				}
				spawnResult.stdout.on("data", drainStdout)
				spawnResult.stderr.on("data", drainStdout)

				const probeResult = yield* probeOpenCodeServerEndpoint({
					serverUrl: detectedUrl,
					authorization,
					httpClient: input.httpClient
				})
				if (probeResult === "unauthorized") {
					return yield* new ProviderRuntimeError({
						provider: "opencode",
						reason: "unauthorized",
						message: "opencode serve rejected generated Basic authorization."
					})
				}
				if (exited || probeResult === null) {
					return yield* new ProviderRuntimeError({
						provider: "opencode",
						reason: "server_unready",
						message: exited
							? `opencode serve exited during startup probe (${earlyExitCode ?? "signal"}).`
							: "opencode serve failed startup health verification."
					})
				}

				const managed: ManagedOpenCodeServer = {
					url: detectedUrl,
					pid: childPid,
					generation: input.generation,
					authorization,
					isRunning: () => !exited
				}

				spawnResult.once("exit", () => {
					Effect.runFork(mutex.withPermit(closeServer(managed)))
				})

				return managed
			}).pipe(Effect.provideService(Scope.Scope, serverScope))

		const acquire = mutex.withPermit(
			Effect.gen(function* () {
				if (state.closed) {
					return yield* new ProviderRuntimeError({
						provider: "opencode",
						reason: "owner_shutdown",
						message: "OpenCode server owner has already shut down."
					})
				}
				yield* cancelIdleClose
				if (state.server !== null && state.server.isRunning()) {
					state.borrowers += 1
					return state.server
				}
				yield* closeServer()
				const serverScope = yield* Scope.make()
				const started = yield* Effect.exit(startServerInScope(serverScope))
				if (Exit.isFailure(started)) {
					yield* Scope.close(serverScope, Exit.void)
					return yield* Effect.failCause(started.cause)
				}
				if (state.closed) {
					yield* Scope.close(serverScope, Exit.void)
					return yield* new ProviderRuntimeError({
						provider: "opencode",
						reason: "owner_shutdown",
						message: "OpenCode server owner shut down during startup."
					})
				}
				state.server = started.value
				state.serverScope = serverScope
				state.borrowers = 1
				return started.value
			})
		)

		const release = (server: ManagedOpenCodeServer): Effect.Effect<void> =>
			mutex.withPermit(
				Effect.gen(function* () {
					if (state.server !== server) {
						return
					}
					if (state.borrowers > 0) {
						state.borrowers -= 1
					}
					if (state.borrowers === 0) {
						const scheduledFiber = yield* Effect.sleep(Duration.millis(idleTtlMs)).pipe(
							Effect.andThen(
								mutex.withPermit(
									Effect.gen(function* () {
										if (state.borrowers === 0 && state.server === server) {
											yield* closeServer(server)
										}
									})
								)
							),
							Effect.forkDetach
						)
						state.idleFiber = scheduledFiber
					}
				})
			)

		const acquireServer: OpenCodeServerOwner["acquireServer"] =
			Effect.acquireRelease(acquire, release)

		const withServer: OpenCodeServerOwner["withServer"] = (use) =>
			Effect.acquireUseRelease(acquire, use, release)

		const shutdown = mutex.withPermit(
			Effect.gen(function* () {
				state.closed = true
				yield* cancelIdleClose
				state.borrowers = 0
				yield* closeServer()
			})
		)

		return {
			acquireServer,
			withServer,
			shutdown
		} satisfies OpenCodeServerOwner
	})
