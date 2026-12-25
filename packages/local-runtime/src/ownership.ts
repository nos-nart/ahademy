import * as NodeFS from "node:fs"
import * as NodePath from "node:path"
import * as NodeSqlite from "node:sqlite"
import { DAEMON_EXIT_CODE_LOCKED } from "@ahademy/domain/desktop"
import { Duration, Effect, Schema, type Scope } from "effect"

export class DaemonLockBusyError extends Schema.TaggedError<DaemonLockBusyError>()(
	"DaemonLockBusyError",
	{
		stateDir: Schema.String,
		exitCode: Schema.Number
	}
) {}

export class DaemonOwnershipError extends Schema.TaggedError<DaemonOwnershipError>()(
	"DaemonOwnershipError",
	{
		stateDir: Schema.String,
		message: Schema.String
	}
) {}

const isSqliteBusyError = (cause: unknown): boolean =>
	cause instanceof Error &&
	(("errcode" in cause && cause.errcode === 5) ||
		("code" in cause && cause.code === "SQLITE_BUSY"))

const openExclusiveLockDb = (
	stateDir: string
): Effect.Effect<NodeSqlite.DatabaseSync, DaemonLockBusyError | DaemonOwnershipError> =>
	Effect.gen(function* () {
		const db = yield* Effect.try({
			try: () => {
				NodeFS.mkdirSync(stateDir, { recursive: true })
				const dbPath = NodePath.join(stateDir, "daemon-owner.sqlite")
				return new NodeSqlite.DatabaseSync(dbPath)
			},
			catch: (cause) =>
				new DaemonOwnershipError({
					stateDir,
					message: `Failed to open daemon ownership lock in ${stateDir}: ${String(cause)}`
				})
		})
		yield* Effect.try({
			try: () => {
				db.exec("PRAGMA busy_timeout = 0; BEGIN EXCLUSIVE;")
			},
			catch: (cause) =>
				isSqliteBusyError(cause)
					? new DaemonLockBusyError({
							stateDir,
							exitCode: DAEMON_EXIT_CODE_LOCKED
						})
					: new DaemonOwnershipError({
							stateDir,
							message: `Failed to acquire daemon ownership lock in ${stateDir}: ${String(cause)}`
						})
		}).pipe(
			Effect.tapError(() =>
				Effect.sync(() => {
					db.close()
				})
			)
		)
		return db
	})

export const acquireDaemonOwnership = (
	stateDir: string
): Effect.Effect<
	void,
	DaemonLockBusyError | DaemonOwnershipError,
	Scope.Scope
> =>
	Effect.gen(function* () {
		yield* Effect.acquireRelease(openExclusiveLockDb(stateDir), (db) =>
			Effect.gen(function* () {
				yield* Effect.try({
					try: () => {
						db.exec("ROLLBACK;")
					},
					catch: () => undefined
				}).pipe(Effect.ignore)
				yield* Effect.sync(() => {
					db.close()
				})
			})
		)
	})

const isEpermError = (cause: unknown): boolean =>
	cause instanceof Error && "code" in cause && cause.code === "EPERM"

const isProcessAlive = (pid: number): Effect.Effect<boolean> => {
	if (!Number.isSafeInteger(pid) || pid <= 0) {
		return Effect.succeed(false)
	}
	return Effect.try({
		try: () => {
			process.kill(pid, 0)
			return true
		},
		catch: (cause) => cause
	}).pipe(Effect.catch((cause) => Effect.succeed(isEpermError(cause))))
}

export const awaitLauncherLoss = (
	expectedParentPid?: number,
	pollIntervalMs = 2000
): Effect.Effect<void> => {
	const targetPid = expectedParentPid ?? process.ppid
	if (process.platform === "win32") {
		return Effect.gen(function* () {
			if (!Number.isSafeInteger(targetPid) || targetPid <= 0) {
				return
			}
			while (true) {
				const alive = yield* isProcessAlive(targetPid)
				if (!alive) {
					return
				}
				yield* Effect.sleep(Duration.millis(pollIntervalMs))
			}
		})
	}
	return Effect.gen(function* () {
		if (!Number.isSafeInteger(targetPid) || targetPid <= 1) {
			return
		}
		while (true) {
			if (process.ppid !== targetPid) {
				return
			}
			const alive = yield* isProcessAlive(targetPid)
			if (!alive) {
				return
			}
			yield* Effect.sleep(Duration.millis(pollIntervalMs))
		}
	})
}
