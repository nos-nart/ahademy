import * as NodeChildProcess from "node:child_process"
import * as NodeFS from "node:fs"
import {
	DAEMON_EXIT_CODE_LOCKED,
	DaemonHealthResponseSchema,
	DESKTOP_ALLOWED_ORIGINS,
	type DesktopDaemonBootstrap,
	type DesktopPlatform
} from "@ahademy/domain/desktop"
import { executeHttpTextWithTotalTimeout } from "@ahademy/domain/http-client"
import { DaemonBootstrapJsonSchema } from "@ahademy/local-runtime/bootstrap-fd"
import {
	deriveDaemonBootstrapToken,
	generateLaunchSecretHex
} from "@ahademy/local-runtime/bootstrap-token"
import { findAvailableLoopbackPort } from "@ahademy/local-runtime/net"
import { terminateProcessGroup } from "@ahademy/local-runtime/process-group"
import { hydrateLoginShellEnv } from "@ahademy/local-runtime/shell-env"
import { Clock, Duration, Effect, Schema, Semaphore } from "effect"
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http"

const HealthJsonSchema = Schema.fromJsonString(DaemonHealthResponseSchema)

export interface DaemonSupervisorDecision {
	readonly shouldRestart: boolean
	readonly backoffMs: number
}

export const evaluateDaemonExitPolicy = (input: {
	readonly stopping: boolean
	readonly exitCode: number | null
	readonly consecutiveFailures: number
}): DaemonSupervisorDecision => {
	if (input.stopping || input.exitCode === DAEMON_EXIT_CODE_LOCKED) {
		return { shouldRestart: false, backoffMs: 0 }
	}
	const backoffMs = Math.min(10_000, 500 * 2 ** Math.max(0, input.consecutiveFailures))
	return { shouldRestart: true, backoffMs }
}

export class DaemonManagerError extends Schema.TaggedError<DaemonManagerError>()(
	"DaemonManagerError",
	{
		reason: Schema.String,
		message: Schema.String
	}
) {}

const resolveDesktopPlatform = (): DesktopPlatform => {
	if (process.platform === "win32" || process.platform === "linux") {
		return process.platform
	}
	return "darwin"
}

export interface DesktopDaemonManager {
	readonly start: () => Effect.Effect<DesktopDaemonBootstrap, DaemonManagerError>
	readonly stop: () => Effect.Effect<void>
	readonly getBootstrap: () => Effect.Effect<DesktopDaemonBootstrap, DaemonManagerError>
	readonly getAuthToken: () => Effect.Effect<string, DaemonManagerError>
}

const pollDaemonHealth = (
	httpBaseUrl: string,
	timeoutMs = 15_000,
	isCancelled: () => boolean = () => false
): Effect.Effect<string, DaemonManagerError> =>
	Effect.gen(function* () {
		const client = yield* HttpClient.HttpClient
		const startMs = yield* Clock.currentTimeMillis
		while (true) {
			if (isCancelled()) {
				return yield* new DaemonManagerError({
					reason: "stopping",
					message: "Desktop daemon health polling cancelled by stop()."
				})
			}
			const res = yield* Effect.result(
				executeHttpTextWithTotalTimeout(
					client,
					HttpClientRequest.get(`${httpBaseUrl}/health`),
					Duration.millis(800)
				).pipe(
					Effect.flatMap((response) =>
						response.status === 200
							? Schema.decodeUnknownEffect(HealthJsonSchema)(response.body)
							: Effect.fail(new Error(`HTTP ${response.status}`))
					)
				)
			)
			if (isCancelled()) {
				return yield* new DaemonManagerError({
					reason: "stopping",
					message: "Desktop daemon health polling cancelled by stop()."
				})
			}
			if (res._tag === "Success") {
				return res.success.version
			}
			const nowMs = yield* Clock.currentTimeMillis
			if (nowMs - startMs >= timeoutMs) {
				return yield* new DaemonManagerError({
					reason: "health_timeout",
					message: `Local daemon did not become ready at ${httpBaseUrl}/health within ${timeoutMs}ms.`
				})
			}
			yield* Effect.sleep(Duration.millis(100))
		}
	}).pipe(Effect.provide(FetchHttpClient.layer))

export const makeDesktopDaemonManager = (input: {
	readonly daemonEntryPath: string
	readonly stateDir: string
	readonly extraAllowedOrigins?: ReadonlyArray<string> | undefined
}): DesktopDaemonManager => {
	const startSemaphore = Semaphore.makeUnsafe(1)
	let activeChild: NodeChildProcess.ChildProcess | null = null
	let secretHex = ""
	let activeBootstrap: DesktopDaemonBootstrap | null = null
	let stopping = false
	let stopEpoch = 0
	let consecutiveFailures = 0
	let restartTimer: NodeJS.Timeout | null = null

	const clearRestartTimer = () => {
		if (restartTimer !== null) {
			clearTimeout(restartTimer)
			restartTimer = null
		}
	}

	const spawnAndWaitReady = (options: {
		readonly allowRestartAfterStop: boolean
	}): Effect.Effect<DesktopDaemonBootstrap, DaemonManagerError> =>
		Effect.suspend(() => {
			if (!options.allowRestartAfterStop && stopping) {
				return Effect.fail(
					new DaemonManagerError({
						reason: "stopping",
						message: "Desktop daemon manager is stopping."
					})
				)
			}
			const requestedAtStopEpoch = stopEpoch
			return startSemaphore.withPermits(1)(
				Effect.gen(function* () {
					if (stopEpoch !== requestedAtStopEpoch) {
						return yield* new DaemonManagerError({
							reason: "stopping",
							message: "Desktop daemon startup cancelled by stop()."
						})
					}
					if (!options.allowRestartAfterStop && stopping) {
						return yield* new DaemonManagerError({
							reason: "stopping",
							message: "Desktop daemon manager is stopping."
						})
					}
					if (activeBootstrap !== null && activeChild !== null) {
						const nowMs = yield* Clock.currentTimeMillis
						return {
							...activeBootstrap,
							token: deriveDaemonBootstrapToken(secretHex, nowMs)
						}
					}
					if (!NodeFS.existsSync(input.daemonEntryPath)) {
						return yield* new DaemonManagerError({
							reason: "missing_entry",
							message: `Local daemon entry not found at ${input.daemonEntryPath}`
						})
					}
					if (options.allowRestartAfterStop) {
						stopping = false
					}
					const runEpoch = stopEpoch
					const isCancelled = () => stopping || stopEpoch !== runEpoch
					clearRestartTimer()

					const envMap = yield* hydrateLoginShellEnv()
					if (isCancelled()) {
						return yield* new DaemonManagerError({
							reason: "stopping",
							message: "Desktop daemon startup cancelled by stop()."
						})
					}
					envMap.set("ELECTRON_RUN_AS_NODE", "1")
					const port = yield* findAvailableLoopbackPort().pipe(
						Effect.mapError(
							(err) =>
								new DaemonManagerError({
									reason: "port_unavailable",
									message: err.message
								})
						)
					)
					if (isCancelled()) {
						return yield* new DaemonManagerError({
							reason: "stopping",
							message: "Desktop daemon startup cancelled by stop()."
						})
					}
					secretHex = generateLaunchSecretHex()
					const allowedOrigins = [
						...DESKTOP_ALLOWED_ORIGINS,
						...(input.extraAllowedOrigins ?? [])
					]
					const payloadJson = yield* Schema.encodeEffect(
						DaemonBootstrapJsonSchema
					)({
						port,
						secretHex,
						stateDir: input.stateDir,
						allowedOrigins,
						launcherPid: process.pid
					}).pipe(
						Effect.mapError(
							(err) =>
								new DaemonManagerError({
									reason: "encode_bootstrap",
									message: String(err)
								})
						)
					)
					if (isCancelled()) {
						return yield* new DaemonManagerError({
							reason: "stopping",
							message: "Desktop daemon startup cancelled by stop()."
						})
					}

					const child = yield* Effect.try({
						try: () =>
							NodeChildProcess.spawn(
								process.execPath,
								[input.daemonEntryPath, "--bootstrap-fd", "3"],
								{
									stdio: ["ignore", "ignore", "ignore", "pipe"],
									detached: process.platform !== "win32",
									env: Object.fromEntries(envMap)
								}
							),
						catch: (err) =>
							new DaemonManagerError({
								reason: "spawn_failed",
								message: String(err)
							})
					})
					child.on("error", () => undefined)
					if (isCancelled()) {
						if (child.pid !== undefined) {
							yield* terminateProcessGroup(child.pid, 2000)
						}
						return yield* new DaemonManagerError({
							reason: "stopping",
							message: "Desktop daemon startup cancelled by stop()."
						})
					}
					activeChild = child

					const fd3Stream = child.stdio[3]
					if (
						fd3Stream !== null &&
						fd3Stream !== undefined &&
						"write" in fd3Stream
					) {
						fd3Stream.on("error", () => undefined)
						fd3Stream.write(`${payloadJson}\n`)
						fd3Stream.end()
					}

					let exitedDuringStartup = false
					let startupExitCode: number | null = null
					const onStartupExit = (code: number | null) => {
						exitedDuringStartup = true
						startupExitCode = code
						if (activeChild === child) {
							activeChild = null
							activeBootstrap = null
						}
					}
					child.once("exit", onStartupExit)

					const scheduleBackgroundRestart = (
						exitCode: number | null,
						epochAtSchedule: number
					) => {
						const decision = evaluateDaemonExitPolicy({
							stopping: stopping || stopEpoch !== epochAtSchedule,
							exitCode,
							consecutiveFailures
						})
						if (!decision.shouldRestart) {
							return
						}
						consecutiveFailures += 1
						clearRestartTimer()
						restartTimer = setTimeout(() => {
							restartTimer = null
							if (stopping || stopEpoch !== epochAtSchedule) {
								return
							}
							void Effect.runPromise(
								Effect.result(
									spawnAndWaitReady({ allowRestartAfterStop: false })
								)
							).then((res) => {
								if (
									res._tag === "Failure" &&
									!stopping &&
									stopEpoch === epochAtSchedule &&
									res.failure.reason !== "stopping"
								) {
									const failedCode =
										res.failure.reason === "lock_held"
											? DAEMON_EXIT_CODE_LOCKED
											: 1
									scheduleBackgroundRestart(failedCode, epochAtSchedule)
								}
							})
						}, decision.backoffMs)
					}

					const onExit = (code: number | null) => {
						if (activeChild !== child) {
							return
						}
						activeChild = null
						activeBootstrap = null
						scheduleBackgroundRestart(code, runEpoch)
					}

					const httpBaseUrl = `http://127.0.0.1:${port}`
					const cleanupSpawnedChild = Effect.gen(function* () {
						child.off("exit", onStartupExit)
						child.off("exit", onExit)
						clearRestartTimer()
						if (activeChild === child) {
							activeChild = null
							activeBootstrap = null
						}
						if (child.pid !== undefined) {
							yield* terminateProcessGroup(child.pid, 2000)
						}
					})
					const healthResult = yield* Effect.result(
						pollDaemonHealth(
							httpBaseUrl,
							15_000,
							() => isCancelled() || activeChild !== child || exitedDuringStartup
						)
					).pipe(Effect.onInterrupt(() => cleanupSpawnedChild))
					if (
						healthResult._tag === "Failure" ||
						isCancelled() ||
						exitedDuringStartup ||
						activeChild !== child
					) {
						yield* cleanupSpawnedChild
						if (exitedDuringStartup && !isCancelled()) {
							return yield* new DaemonManagerError({
								reason:
									startupExitCode === DAEMON_EXIT_CODE_LOCKED
										? "lock_held"
										: "startup_crashed",
								message: `Desktop daemon exited during startup with code ${String(startupExitCode)}.`
							})
						}
						if (healthResult._tag === "Failure") {
							return yield* Effect.fail(healthResult.failure)
						}
						return yield* new DaemonManagerError({
							reason: "stopping",
							message: "Desktop daemon startup cancelled by stop()."
						})
					}

					child.off("exit", onStartupExit)
					child.once("exit", onExit)

					consecutiveFailures = 0
					const nowMs = yield* Clock.currentTimeMillis
					const bootstrap: DesktopDaemonBootstrap = {
						httpBaseUrl,
						token: deriveDaemonBootstrapToken(secretHex, nowMs),
						daemonVersion: healthResult.success,
						platform: resolveDesktopPlatform()
					}
					activeBootstrap = bootstrap
					return bootstrap
				})
			)
		})

	const stop = (): Effect.Effect<void> =>
		Effect.gen(function* () {
			stopping = true
			stopEpoch += 1
			const thisStopEpoch = stopEpoch
			clearRestartTimer()
			yield* startSemaphore.withPermits(1)(
				Effect.gen(function* () {
					if (!stopping || stopEpoch !== thisStopEpoch) {
						return
					}
					clearRestartTimer()
					const lingeringChild = activeChild
					activeChild = null
					activeBootstrap = null
					if (lingeringChild !== null && lingeringChild.pid !== undefined) {
						yield* terminateProcessGroup(lingeringChild.pid, 5000)
					}
				})
			)
		})

	return {
		start: () => spawnAndWaitReady({ allowRestartAfterStop: true }),
		stop,
		getBootstrap: () => spawnAndWaitReady({ allowRestartAfterStop: false }),
		getAuthToken: () =>
			Effect.map(
				spawnAndWaitReady({ allowRestartAfterStop: false }),
				(bootstrap) => bootstrap.token
			)
	}
}
