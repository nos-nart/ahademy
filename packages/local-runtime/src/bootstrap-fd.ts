import * as NodeFS from "node:fs"
import * as NodeNet from "node:net"
import * as NodeReadline from "node:readline"
import type * as NodeStream from "node:stream"
import { Duration, Effect, Option, Schema } from "effect"

export const DaemonBootstrapPayloadSchema = Schema.Struct({
	port: Schema.Int.check(Schema.isBetween({ minimum: 1024, maximum: 65535 })),
	secretHex: Schema.String.check(
		Schema.isPattern(/^(?:[0-9a-fA-F]{2}){16,}$/)
	),
	stateDir: Schema.String.check(Schema.isMinLength(1)),
	allowedOrigins: Schema.Array(Schema.String),
	launcherPid: Schema.optional(Schema.Int.check(Schema.isGreaterThan(0)))
})
export type DaemonBootstrapPayload = typeof DaemonBootstrapPayloadSchema.Type

export const DaemonBootstrapJsonSchema = Schema.fromJsonString(DaemonBootstrapPayloadSchema)

export class BootstrapFdError extends Schema.TaggedError<BootstrapFdError>()(
	"BootstrapFdError",
	{
		fd: Schema.Number,
		reason: Schema.String,
		message: Schema.String
	}
) {}

const resolveFdPath = (fd: number, platform: NodeJS.Platform): string | undefined => {
	if (platform === "linux") {
		return `/proc/self/fd/${fd}`
	}
	if (platform === "win32") {
		return undefined
	}
	return `/dev/fd/${fd}`
}

const isFdDuplicationFallbackError = (error: Error): boolean => {
	if (!("code" in error)) {
		return false
	}
	const code = error.code
	return (
		code === "ENXIO" ||
		code === "EINVAL" ||
		code === "EPERM" ||
		code === "EACCES"
	)
}

interface OpenedBootstrapStream {
	readonly stream: NodeStream.Readable
	readonly duplicatedOriginalFd: boolean
}

const closeFdQuietly = (fd: number): Effect.Effect<void> =>
	Effect.result(
		Effect.try(() => {
			NodeFS.closeSync(fd)
		})
	).pipe(Effect.map(() => undefined))

const openDirectBootstrapStream = (
	fd: number
): Effect.Effect<OpenedBootstrapStream, BootstrapFdError> =>
	Effect.try({
		try: () => ({
			stream: NodeFS.createReadStream("", {
				fd,
				encoding: "utf8",
				autoClose: true
			}),
			duplicatedOriginalFd: false
		}),
		catch: (cause) =>
			cause instanceof Error ? cause : new Error(String(cause))
	}).pipe(
		Effect.catch(() =>
			Effect.try({
				try: () => ({
					stream: new NodeNet.Socket({
						fd,
						readable: true,
						writable: false
					}).setEncoding("utf8"),
					duplicatedOriginalFd: false
				}),
				catch: (socketCause) =>
					new BootstrapFdError({
						fd,
						reason: "open_failed",
						message: `Failed to open direct bootstrap FD ${fd}: ${String(socketCause)}`
					})
			})
		)
	)

const openBootstrapStream = (
	fd: number
): Effect.Effect<OpenedBootstrapStream, BootstrapFdError> => {
	const fdPath = resolveFdPath(fd, process.platform)
	if (fdPath === undefined) {
		return openDirectBootstrapStream(fd)
	}
	return Effect.gen(function* () {
		const streamFd = yield* Effect.try({
			try: () => NodeFS.openSync(fdPath, "r"),
			catch: (cause) =>
				cause instanceof Error ? cause : new Error(String(cause))
		})
		const stream = yield* Effect.try({
			try: () =>
				NodeFS.createReadStream("", {
					fd: streamFd,
					encoding: "utf8",
					autoClose: true
				}),
			catch: (cause) =>
				cause instanceof Error ? cause : new Error(String(cause))
		}).pipe(Effect.tapError(() => closeFdQuietly(streamFd)))
		return {
			stream,
			duplicatedOriginalFd: true
		}
	}).pipe(
		Effect.catch((error) =>
			isFdDuplicationFallbackError(error)
				? openDirectBootstrapStream(fd)
				: Effect.fail(
						new BootstrapFdError({
							fd,
							reason: "open_failed",
							message: `Failed to open bootstrap FD ${fd}: ${error.message}`
						})
					)
		)
	)
}

export const readBootstrapPayloadFromFd = Effect.fn(
	"localRuntime.readBootstrapPayloadFromFd"
)(function* (
	fd: number,
	timeoutMs = 1500
): Effect.fn.Return<DaemonBootstrapPayload, BootstrapFdError> {
	const isStatReady = yield* Effect.try({
		try: () => {
			NodeFS.fstatSync(fd)
			return true
		},
		catch: () => false
	}).pipe(Effect.catch(() => Effect.succeed(false)))

	if (!isStatReady) {
		return yield* new BootstrapFdError({
			fd,
			reason: "fd_unavailable",
			message: `Bootstrap file descriptor ${fd} is not open.`
		})
	}

	const opened = yield* openBootstrapStream(fd)
	const stream = opened.stream
	const maybeLine = yield* Effect.callback<Option.Option<string>, BootstrapFdError>(
		(resume) => {
			const reader = NodeReadline.createInterface({
				input: stream,
				crlfDelay: Infinity
			})
			let settled = false
			const cleanup = () => {
				stream.removeListener("error", onError)
				reader.removeListener("line", onLine)
				reader.removeListener("close", onClose)
				reader.close()
				stream.destroy()
			}
			const onError = (err: Error) => {
				if (settled) {
					return
				}
				settled = true
				cleanup()
				resume(
					Effect.fail(
						new BootstrapFdError({
							fd,
							reason: "read_error",
							message: `Failed reading bootstrap FD ${fd}: ${err.message}`
						})
					)
				)
			}
			const onLine = (line: string) => {
				if (settled) {
					return
				}
				settled = true
				cleanup()
				resume(Effect.succeed(Option.some(line)))
			}
			const onClose = () => {
				if (settled) {
					return
				}
				settled = true
				cleanup()
				resume(Effect.succeed(Option.none()))
			}
			stream.once("error", onError)
			reader.once("line", onLine)
			reader.once("close", onClose)
			return Effect.sync(cleanup)
		}
	).pipe(
		Effect.timeoutOption(Duration.millis(timeoutMs)),
		Effect.map(Option.flatten),
		Effect.ensuring(
			opened.duplicatedOriginalFd ? closeFdQuietly(fd) : Effect.void
		)
	)

	if (Option.isNone(maybeLine)) {
		return yield* new BootstrapFdError({
			fd,
			reason: "empty_or_timeout",
			message: `Timed out or received empty payload from bootstrap FD ${fd}.`
		})
	}

	return yield* Schema.decodeUnknownEffect(DaemonBootstrapJsonSchema)(
		maybeLine.value
	).pipe(
		Effect.mapError(
			(err) =>
				new BootstrapFdError({
					fd,
					reason: "decode_error",
					message: `Invalid bootstrap JSON payload on FD ${fd}: ${String(err)}`
				})
		)
	)
})
