import { Data, Effect } from "effect"
import type { AvatarImageContentType } from "./auth-client"

export const CLIENT_AVATAR_MAX_BYTES = 2 * 1024 * 1024
export const CLIENT_AVATAR_MAX_RAW_INPUT_BYTES = 20 * 1024 * 1024
export const CLIENT_AVATAR_MAX_DIMENSION_PX = 512

export type AvatarPrepareErrorCode =
	| "EMPTY_FILE"
	| "FILE_TOO_LARGE"
	| "UNSUPPORTED_TYPE"
	| "DECODE_FAILED"
	| "READ_FAILED"

export class AvatarPrepareError extends Data.TaggedError("AvatarPrepareError")<{
	readonly code: AvatarPrepareErrorCode
	readonly message: string
	readonly cause?: unknown
}> {}

export interface PreparedAvatarUpload {
	readonly bytes: Uint8Array
	readonly contentType: AvatarImageContentType
	readonly byteLength: number
	readonly previewObjectUrl: string | undefined
}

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

export const readFileDataUrlEffect = (
	file: File
): Effect.Effect<string, BrowserFileReadError> =>
	Effect.tryPromise({
		try: (signal) =>
			new Promise<string>((resolve, reject) => {
				if (signal.aborted) {
					reject(new DOMException("Aborted", "AbortError"))
					return
				}
				const reader = new FileReader()
				const onAbort = () => {
					reader.abort()
					reject(new DOMException("Aborted", "AbortError"))
				}
				signal.addEventListener("abort", onAbort, { once: true })
				reader.onload = () => {
					signal.removeEventListener("abort", onAbort)
					resolve(typeof reader.result === "string" ? reader.result : "")
				}
				reader.onerror = () => {
					signal.removeEventListener("abort", onAbort)
					reject(reader.error ?? new Error("Failed to read file as data URL."))
				}
				reader.onabort = () => {
					signal.removeEventListener("abort", onAbort)
					reject(new DOMException("Aborted", "AbortError"))
				}
				reader.readAsDataURL(file)
			}),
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

const ALLOWED_AVATAR_MIME_TYPES = new Set<string>([
	"image/png",
	"image/jpeg",
	"image/webp"
])

const detectAvatarMagicContentType = (
	bytes: Uint8Array
): AvatarImageContentType | undefined => {
	if (
		bytes.length >= 8 &&
		bytes[0] === 0x89 &&
		bytes[1] === 0x50 &&
		bytes[2] === 0x4e &&
		bytes[3] === 0x47 &&
		bytes[4] === 0x0d &&
		bytes[5] === 0x0a &&
		bytes[6] === 0x1a &&
		bytes[7] === 0x0a
	) {
		return "image/png"
	}
	if (
		bytes.length >= 3 &&
		bytes[0] === 0xff &&
		bytes[1] === 0xd8 &&
		bytes[2] === 0xff
	) {
		return "image/jpeg"
	}
	if (
		bytes.length >= 12 &&
		bytes[0] === 0x52 &&
		bytes[1] === 0x49 &&
		bytes[2] === 0x46 &&
		bytes[3] === 0x46 &&
		bytes[8] === 0x57 &&
		bytes[9] === 0x45 &&
		bytes[10] === 0x42 &&
		bytes[11] === 0x50
	) {
		return "image/webp"
	}
	return undefined
}

export const revokeObjectUrlSafe = (url: string | undefined): void => {
	if (
		url !== undefined &&
		url.startsWith("blob:") &&
		typeof globalThis.URL !== "undefined" &&
		typeof globalThis.URL.revokeObjectURL === "function"
	) {
		globalThis.URL.revokeObjectURL(url)
	}
}

const encodeHtmlCanvasToBlob = (
	canvas: HTMLCanvasElement,
	mimeType: AvatarImageContentType,
	quality: number
): Promise<Blob | null> =>
	new Promise<Blob | null>((resolve) => {
		if (typeof canvas.toBlob !== "function") {
			resolve(null)
			return
		}
		canvas.toBlob((blob) => resolve(blob), mimeType, quality)
	})

const encodeCanvasSourceToAvatar = async (
	source: CanvasImageSource,
	sourceWidth: number,
	sourceHeight: number
): Promise<{
	readonly bytes: Uint8Array
	readonly contentType: AvatarImageContentType
} | null> => {
	const maxEdge = Math.max(sourceWidth, sourceHeight)
	if (maxEdge <= 0) {
		return null
	}
	const scale =
		maxEdge > CLIENT_AVATAR_MAX_DIMENSION_PX
			? CLIENT_AVATAR_MAX_DIMENSION_PX / maxEdge
			: 1
	const targetWidth = Math.max(1, Math.round(sourceWidth * scale))
	const targetHeight = Math.max(1, Math.round(sourceHeight * scale))

	let encodedBlob: Blob | null = null
	let chosenType: AvatarImageContentType = "image/webp"

	if (typeof globalThis.OffscreenCanvas === "function") {
		const offscreen = new globalThis.OffscreenCanvas(targetWidth, targetHeight)
		const ctx = offscreen.getContext("2d")
		if (ctx === null) {
			return null
		}
		ctx.drawImage(source, 0, 0, targetWidth, targetHeight)
		const tryEncodeOffscreen = async (
			mime: AvatarImageContentType,
			quality: number
		): Promise<Blob | null> => {
			try {
				const blob = await offscreen.convertToBlob({ type: mime, quality })
				return blob.type === mime ? blob : null
			} catch {
				return null
			}
		}
		encodedBlob = await tryEncodeOffscreen("image/webp", 0.86)
		if (encodedBlob === null) {
			chosenType = "image/jpeg"
			encodedBlob = await tryEncodeOffscreen("image/jpeg", 0.86)
		}
		if (encodedBlob !== null && encodedBlob.size > CLIENT_AVATAR_MAX_BYTES) {
			const smaller = await tryEncodeOffscreen(chosenType, 0.72)
			if (smaller !== null) {
				encodedBlob = smaller
			}
		}
	} else if (typeof globalThis.document !== "undefined") {
		const canvas = globalThis.document.createElement("canvas")
		canvas.width = targetWidth
		canvas.height = targetHeight
		const ctx = canvas.getContext("2d")
		if (ctx === null) {
			return null
		}
		ctx.drawImage(source, 0, 0, targetWidth, targetHeight)
		const tryEncodeHtml = async (
			mime: AvatarImageContentType,
			quality: number
		): Promise<Blob | null> => {
			const blob = await encodeHtmlCanvasToBlob(canvas, mime, quality)
			return blob !== null && blob.type === mime ? blob : null
		}
		encodedBlob = await tryEncodeHtml("image/webp", 0.86)
		if (encodedBlob === null) {
			chosenType = "image/jpeg"
			encodedBlob = await tryEncodeHtml("image/jpeg", 0.86)
		}
		if (encodedBlob !== null && encodedBlob.size > CLIENT_AVATAR_MAX_BYTES) {
			const smaller = await tryEncodeHtml(chosenType, 0.72)
			if (smaller !== null) {
				encodedBlob = smaller
			}
		}
	} else {
		return null
	}

	if (encodedBlob === null) {
		return null
	}
	return {
		bytes: new Uint8Array(await encodedBlob.arrayBuffer()),
		contentType: chosenType
	}
}

const decodeAndDownscaleAvatarInBrowser = async (
	rawBytes: Uint8Array,
	rawContentType: AvatarImageContentType
): Promise<
	| {
			readonly bytes: Uint8Array
			readonly contentType: AvatarImageContentType
	  }
	| undefined
> => {
	const sourceBlob = new Blob([rawBytes.slice()], { type: rawContentType })
	if (typeof globalThis.createImageBitmap === "function") {
		const bitmap = await globalThis.createImageBitmap(sourceBlob)
		try {
			const encoded = await encodeCanvasSourceToAvatar(
				bitmap,
				bitmap.width,
				bitmap.height
			)
			return encoded ?? undefined
		} finally {
			bitmap.close()
		}
	}
	const userAgent = globalThis.navigator?.userAgent ?? ""
	if (
		!/jsdom/i.test(userAgent) &&
		typeof globalThis.Image === "function" &&
		typeof globalThis.document !== "undefined" &&
		typeof globalThis.URL !== "undefined" &&
		typeof globalThis.URL.createObjectURL === "function"
	) {
		const tempUrl = globalThis.URL.createObjectURL(sourceBlob)
		try {
			const image = await new Promise<HTMLImageElement>((resolve, reject) => {
				const img = new globalThis.Image()
				img.onload = () => resolve(img)
				img.onerror = () =>
					reject(new Error("Browser failed to decode avatar image."))
				img.src = tempUrl
			})
			const encoded = await encodeCanvasSourceToAvatar(
				image,
				image.naturalWidth || image.width,
				image.naturalHeight || image.height
			)
			return encoded ?? undefined
		} finally {
			revokeObjectUrlSafe(tempUrl)
		}
	}
	return undefined
}

export const prepareAvatarUploadEffect = (
	file: File
): Effect.Effect<PreparedAvatarUpload, AvatarPrepareError> =>
	Effect.gen(function* () {
		if (file.size === 0) {
			return yield* new AvatarPrepareError({
				code: "EMPTY_FILE",
				message: "Selected avatar file is empty."
			})
		}
		if (file.size > CLIENT_AVATAR_MAX_RAW_INPUT_BYTES) {
			return yield* new AvatarPrepareError({
				code: "FILE_TOO_LARGE",
				message: "Selected avatar file exceeds the 20 MB input limit."
			})
		}
		const declaredMime = file.type.trim().toLowerCase()
		if (declaredMime.length > 0 && !ALLOWED_AVATAR_MIME_TYPES.has(declaredMime)) {
			return yield* new AvatarPrepareError({
				code: "UNSUPPORTED_TYPE",
				message: "Only PNG, JPEG, and WebP images are supported."
			})
		}

		const rawBytes = yield* readFileBytesEffect(file).pipe(
			Effect.mapError(
				(cause) =>
					new AvatarPrepareError({
						code: "READ_FAILED",
						message: "Failed to read the selected avatar file.",
						cause
					})
			)
		)
		if (rawBytes.byteLength === 0) {
			return yield* new AvatarPrepareError({
				code: "EMPTY_FILE",
				message: "Selected avatar file is empty."
			})
		}
		if (rawBytes.byteLength > CLIENT_AVATAR_MAX_RAW_INPUT_BYTES) {
			return yield* new AvatarPrepareError({
				code: "FILE_TOO_LARGE",
				message: "Selected avatar file exceeds the 20 MB input limit."
			})
		}
		const detectedRawType = detectAvatarMagicContentType(rawBytes)
		if (detectedRawType === undefined) {
			return yield* new AvatarPrepareError({
				code: "UNSUPPORTED_TYPE",
				message: "Only PNG, JPEG, and WebP images are supported."
			})
		}

		const resized = yield* Effect.tryPromise({
			try: () => decodeAndDownscaleAvatarInBrowser(rawBytes, detectedRawType),
			catch: (cause) =>
				new AvatarPrepareError({
					code: "DECODE_FAILED",
					message: "Could not decode the selected avatar image.",
					cause
				})
		})

		const finalBytes = resized?.bytes ?? rawBytes
		const verifiedContentType = detectAvatarMagicContentType(finalBytes)
		if (verifiedContentType === undefined) {
			return yield* new AvatarPrepareError({
				code: "UNSUPPORTED_TYPE",
				message: "Only PNG, JPEG, and WebP images are supported."
			})
		}
		if (finalBytes.byteLength === 0) {
			return yield* new AvatarPrepareError({
				code: "EMPTY_FILE",
				message: "Prepared avatar image is empty."
			})
		}
		if (finalBytes.byteLength > CLIENT_AVATAR_MAX_BYTES) {
			return yield* new AvatarPrepareError({
				code: "FILE_TOO_LARGE",
				message: "Prepared avatar image exceeds the 2 MB upload limit."
			})
		}

		const previewObjectUrl =
			typeof globalThis.URL !== "undefined" &&
			typeof globalThis.URL.createObjectURL === "function"
				? globalThis.URL.createObjectURL(
						new Blob([finalBytes.slice()], { type: verifiedContentType })
					)
				: undefined

		return {
			bytes: finalBytes,
			contentType: verifiedContentType,
			byteLength: finalBytes.byteLength,
			previewObjectUrl
		}
	})
