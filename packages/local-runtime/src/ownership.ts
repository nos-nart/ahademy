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

const startupParentPid = process.ppid

export const awaitLauncherLoss = (
	expectedParentPid: number = startupParentPid,
	pollIntervalMs = 2000
): Effect.Effect<void> => {
	if (process.platform === "win32") {
		return Effect.never
	}
	return Effect.gen(function* () {
		while (true) {
			if (process.ppid !== expectedParentPid) {
				return
			}
			yield* Effect.sleep(Duration.millis(pollIntervalMs))
		}
	})
}
