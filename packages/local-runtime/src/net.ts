import * as NodeNet from "node:net"
import { Effect, Schema } from "effect"

export class LoopbackPortError extends Schema.TaggedError<LoopbackPortError>()(
	"LoopbackPortError",
	{
		startPort: Schema.Number,
		message: Schema.String
	}
) {}

export const isAddressInfo = (
	addr: string | NodeNet.AddressInfo | null
): addr is NodeNet.AddressInfo => addr !== null && typeof addr === "object"

const tryBindLoopbackPort = (port: number): Effect.Effect<number, Error> =>
	Effect.callback<number, Error>((resume) => {
		const server = NodeNet.createServer()
		server.unref()
		server.once("error", (err) => {
			server.close(() => {
				resume(Effect.fail(err))
			})
		})
		server.listen(port, "127.0.0.1", () => {
			const address = server.address()
			const boundPort = isAddressInfo(address) ? address.port : port
			server.close(() => {
				resume(Effect.succeed(boundPort))
			})
		})
		return Effect.sync(() => {
			server.close()
		})
	})

export const findAvailableLoopbackPort = Effect.fn(
	"localRuntime.findAvailableLoopbackPort"
)(function* (
	startPort = 0,
	maxAttempts = 50
): Effect.fn.Return<number, LoopbackPortError> {
	if (startPort <= 0) {
		const bound = yield* Effect.result(tryBindLoopbackPort(0))
		if (bound._tag === "Success") {
			return bound.success
		}
		return yield* new LoopbackPortError({
			startPort: 0,
			message: `Failed to bind ephemeral loopback port: ${bound.failure.message}`
		})
	}
	for (let offset = 0; offset < maxAttempts; offset += 1) {
		const candidate = startPort + offset
		const bound = yield* Effect.result(tryBindLoopbackPort(candidate))
		if (bound._tag === "Success") {
			return bound.success
		}
	}
	return yield* new LoopbackPortError({
		startPort,
		message: `No available loopback port found starting at ${startPort} after ${maxAttempts} attempts.`
	})
})
