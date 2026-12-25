import { Effect } from "effect"
import { type ExamArchiveFormat, ExamParseError } from "./errors"

export type DeflateStreamFormat = "deflate" | "deflate-raw"
export type DeflateFormatFallbackChain = readonly [
	DeflateStreamFormat,
	...ReadonlyArray<DeflateStreamFormat>
]

export const DEFAULT_MAX_DECOMPRESSED_BYTES = 32 * 1024 * 1024
export const DEFAULT_MAX_CUMULATIVE_DECOMPRESSED_BYTES = 64 * 1024 * 1024

export function uint8ArrayToBase64(bytes: Uint8Array): string {
	if (typeof Buffer !== "undefined") {
		return Buffer.from(bytes).toString("base64")
	}
	let binary = ""
	for (let i = 0; i < bytes.length; i += 1) {
		binary += String.fromCharCode(bytes[i] ?? 0)
	}
	return btoa(binary)
}

const DECOMPRESSION_LIMIT_PREFIX = "Decompressed stream exceeded limit of "

export const isDecompressionLimitError = (error: ExamParseError): boolean =>
	error.reason === "DECOMPRESSION_FAILED" &&
	error.message.includes(DECOMPRESSION_LIMIT_PREFIX)

const readStreamWithByteLimit = async (
	readable: ReadableStream<Uint8Array>,
	maxBytes: number
): Promise<Uint8Array> => {
	if (!Number.isFinite(maxBytes) || maxBytes < 0) {
		await readable.cancel().catch(() => undefined)
		throw new Error(
			`${DECOMPRESSION_LIMIT_PREFIX}${String(maxBytes)} bytes.`
		)
	}
	const reader = readable.getReader()
	const chunks: Array<Uint8Array> = []
	let totalBytes = 0
	try {
		while (true) {
			const { done, value } = await reader.read()
			if (done) {
				break
			}
			if (value === undefined || value.byteLength === 0) {
				continue
			}
			totalBytes += value.byteLength
			if (totalBytes > maxBytes) {
				await reader.cancel().catch(() => undefined)
				throw new Error(
					`Decompressed stream exceeded limit of ${String(maxBytes)} bytes.`
				)
			}
			chunks.push(value)
		}
	} finally {
		reader.releaseLock()
	}
	const result = new Uint8Array(totalBytes)
	let offset = 0
	for (const chunk of chunks) {
		result.set(chunk, offset)
		offset += chunk.byteLength
	}
	return result
}

const inflateWithSingleFormat = (
	compressed: Uint8Array,
	streamFormat: DeflateStreamFormat,
	archiveFormat: ExamArchiveFormat,
	maxBytes: number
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
				let totalLimitAbort = false
				const writePromise = writer
					.write(copy)
					.then(() => writer.close())
					.catch((err) => {
						if (totalLimitAbort) {
							return undefined
						}
						throw err
					})
				const readPromise = readStreamWithByteLimit(
					stream.readable,
					maxBytes
				).catch((err) => {
					totalLimitAbort = true
					void writer.abort(err).catch(() => undefined)
					throw err
				})
				const [, inflated] = await Promise.all([writePromise, readPromise])
				return inflated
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
	formats: DeflateFormatFallbackChain,
	maxBytes: number = DEFAULT_MAX_DECOMPRESSED_BYTES
) {
	const [firstFormat, ...fallbackFormats] = formats
	let attempt = inflateWithSingleFormat(
		compressed,
		firstFormat,
		archiveFormat,
		maxBytes
	)
	for (const nextFormat of fallbackFormats) {
		attempt = attempt.pipe(
			Effect.catch((err) =>
				isDecompressionLimitError(err)
					? Effect.fail(err)
					: inflateWithSingleFormat(
							compressed,
							nextFormat,
							archiveFormat,
							maxBytes
						)
			)
		)
	}
	return yield* attempt
})
