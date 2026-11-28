import { Effect } from "effect"
import { type ExamArchiveFormat, ExamParseError } from "./errors"

export type DeflateStreamFormat = "deflate" | "deflate-raw"
export type DeflateFormatFallbackChain = readonly [
	DeflateStreamFormat,
	...ReadonlyArray<DeflateStreamFormat>
]

const inflateWithSingleFormat = (
	compressed: Uint8Array,
	streamFormat: DeflateStreamFormat,
	archiveFormat: ExamArchiveFormat
): Effect.Effect<Uint8Array, ExamParseError> =>
	Effect.tryPromise({
		try: async (signal) => {
			if (typeof DecompressionStream === "undefined") {
				throw new Error("DecompressionStream is not available in this runtime.")
			}
			const stream = new DecompressionStream(streamFormat)
			const writer = stream.writable.getWriter()
			const onAbort = () => {
				void writer.abort(signal.reason).catch(() => undefined)
				void stream.readable.cancel(signal.reason).catch(() => undefined)
			}
			if (signal.aborted) {
				onAbort()
				throw new DOMException("Aborted", "AbortError")
			}
			signal.addEventListener("abort", onAbort, { once: true })
			try {
				const copy = new Uint8Array(compressed.byteLength)
				copy.set(compressed)
				const [, buffer] = await Promise.all([
					writer.write(copy).then(() => writer.close()),
					new Response(stream.readable).arrayBuffer()
				])
				return new Uint8Array(buffer)
			} finally {
				signal.removeEventListener("abort", onAbort)
			}
		},
		catch: (cause) =>
			new ExamParseError({
				format: archiveFormat,
				reason: "DECOMPRESSION_FAILED",
				message: `Failed to inflate ${streamFormat} stream in .${archiveFormat} archive: ${cause instanceof Error ? cause.message : String(cause)}`
			})
	})

export const inflateCompressedBytes = Effect.fn(
	"ExamParser.inflateCompressedBytes"
)(function* (
	compressed: Uint8Array,
	archiveFormat: ExamArchiveFormat,
	formats: DeflateFormatFallbackChain
) {
	const [firstFormat, ...fallbackFormats] = formats
	let attempt = inflateWithSingleFormat(compressed, firstFormat, archiveFormat)
	for (const nextFormat of fallbackFormats) {
		attempt = attempt.pipe(
			Effect.catch(() =>
				inflateWithSingleFormat(compressed, nextFormat, archiveFormat)
			)
		)
	}
	return yield* attempt
})
