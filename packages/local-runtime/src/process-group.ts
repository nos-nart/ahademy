import * as NodeChildProcess from "node:child_process"
import { Duration, Effect } from "effect"

export const runCaptureCommand = (input: {
	readonly command: string
	readonly args: ReadonlyArray<string>
	readonly env?: Readonly<Record<string, string | undefined>> | undefined
	readonly timeoutMs?: number | undefined
}): Effect.Effect<string | null> =>
	Effect.suspend(() => {
		if (input.command.trim().length === 0) {
			return Effect.succeed(null)
		}
		return Effect.try({
			try: () =>
				NodeChildProcess.spawn(input.command, [...input.args], {
					stdio: ["ignore", "pipe", "ignore"],
					detached: process.platform !== "win32",
					env: input.env ?? process.env
				}),
			catch: () => null
		}).pipe(
			Effect.flatMap((child) =>
				Effect.callback<string | null>((resume) => {
					const timeoutMs = input.timeoutMs ?? 5000
					const killSpawned = () => {
						if (process.platform !== "win32" && child.pid !== undefined) {
							Effect.runSync(
								Effect.result(
									Effect.try(() => {
										process.kill(-child.pid!, "SIGKILL")
									})
								)
							)
						}
						child.kill("SIGKILL")
					}
					const chunks: Array<Buffer> = []
					let settled = false
					const timer = setTimeout(() => {
						if (!settled) {
							settled = true
							killSpawned()
							resume(Effect.succeed(null))
						}
					}, timeoutMs)

					child.stdout.on("data", (chunk: Buffer) => {
						chunks.push(chunk)
					})
					child.once("error", () => {
						if (!settled) {
							settled = true
							clearTimeout(timer)
							resume(Effect.succeed(null))
						}
					})
					child.once("close", (code) => {
						if (!settled) {
							settled = true
							clearTimeout(timer)
							resume(
								Effect.succeed(
									code === 0 ? Buffer.concat(chunks).toString("utf8") : null
								)
							)
						}
					})
					return Effect.sync(() => {
						clearTimeout(timer)
						killSpawned()
					})
				})
			),
			Effect.catch(() => Effect.succeed(null))
		)
	})

const sendGroupSignal = (
	pid: number,
	signal: NodeJS.Signals
): Effect.Effect<boolean> =>
	Effect.try({
		try: () => {
			if (process.platform === "win32") {
				process.kill(pid, signal)
			} else {
				process.kill(-pid, signal)
			}
			return true
		},
		catch: () => false
	}).pipe(Effect.catch(() => Effect.succeed(false)))

export const isPidAlive = (pid: number): Effect.Effect<boolean> => {
	if (!Number.isInteger(pid) || pid <= 0) {
		return Effect.succeed(false)
	}
	return Effect.try({
		try: () => {
			process.kill(pid, 0)
			return true
		},
		catch: (cause) =>
			cause instanceof Error && "code" in cause && cause.code === "EPERM"
	}).pipe(Effect.catch((stillAlive) => Effect.succeed(stillAlive)))
}

const isProcessGroupAlive = (pid: number): Effect.Effect<boolean> =>
	Effect.try({
		try: () => {
			if (process.platform === "win32") {
				process.kill(pid, 0)
			} else {
				process.kill(-pid, 0)
			}
			return true
		},
		catch: (cause) =>
			cause instanceof Error && "code" in cause && cause.code === "EPERM"
	}).pipe(Effect.catch((stillAlive) => Effect.succeed(stillAlive)))

export const terminateProcessGroup = Effect.fn(
	"localRuntime.terminateProcessGroup"
)(function* (pid: number, graceMs = 1000): Effect.fn.Return<void> {
	if (pid <= 0) {
		return
	}
	const signaledTerm = yield* sendGroupSignal(pid, "SIGTERM")
	if (!signaledTerm) {
		return
	}
	const deadlineSteps = Math.max(1, Math.ceil(graceMs / 50))
	for (let step = 0; step < deadlineSteps; step += 1) {
		const alive = yield* isProcessGroupAlive(pid)
		if (!alive) {
			return
		}
		yield* Effect.sleep(Duration.millis(50))
	}
	yield* sendGroupSignal(pid, "SIGKILL")
})
