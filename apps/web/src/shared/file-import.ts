import { Data, Effect } from "effect"

export class BrowserFileReadError extends Data.TaggedError(
	"BrowserFileReadError"
)<{
	readonly cause: unknown
}> {}

export const readFileBytesEffect = (
	file: File
): Effect.Effect<Uint8Array, BrowserFileReadError> =>
	Effect.tryPromise({
		try: async () => new Uint8Array(await file.arrayBuffer()),
		catch: (cause) => new BrowserFileReadError({ cause })
	})

export const readFileTextEffect = (
	file: File
): Effect.Effect<string, BrowserFileReadError> =>
	Effect.tryPromise({
		try: () => file.text(),
		catch: (cause) => new BrowserFileReadError({ cause })
	})

export const runAbortableImportEffect = <A, E>(
	effect: Effect.Effect<A, E>,
	signal: AbortSignal,
	handlers: {
		readonly onSuccess: (value: A) => void
		readonly onFailure: (error: E) => void
		readonly onDefect: () => void
	}
): void => {
	void Effect.runPromiseExit(Effect.result(effect), { signal }).then((exit) => {
		if (signal.aborted) {
			return
		}
		if (exit._tag === "Failure") {
			handlers.onDefect()
			return
		}
		if (exit.value._tag === "Success") {
			handlers.onSuccess(exit.value.success)
			return
		}
		handlers.onFailure(exit.value.failure)
	})
}
