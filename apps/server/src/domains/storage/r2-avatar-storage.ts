import { Clock, Effect, Option, Random, Result, Schema } from "effect"
import type { R2BucketLike } from "./r2-pack-reader"

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024
export const AVATAR_IMMUTABLE_CACHE_CONTROL =
	"public, max-age=31536000, immutable"
export const SAFE_AVATAR_USER_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/
export const SAFE_AVATAR_FILE_NAME_PATTERN =
	/^[a-z0-9][a-z0-9_-]{7,63}\.(?:png|jpg|webp)$/

const AVATAR_PUBLIC_PATH_PREFIX = "/api/avatars/"
const PNG_MAX_DIMENSION = 8192

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const
const PNG_IHDR_TAG = [0x49, 0x48, 0x44, 0x52] as const
const RIFF_TAG = [0x52, 0x49, 0x46, 0x46] as const
const WEBP_TAG = [0x57, 0x45, 0x42, 0x50] as const
const WEBP_VP8_PREFIX = [0x56, 0x50, 0x38] as const

export const AvatarValidationErrorCode = Schema.Literals([
	"EMPTY_PAYLOAD",
	"PAYLOAD_TOO_LARGE",
	"UNSUPPORTED_MEDIA_TYPE",
	"CORRUPT_IMAGE_HEADER",
	"INVALID_AVATAR_LOCATION"
])
export type AvatarValidationErrorCode = typeof AvatarValidationErrorCode.Type

export class AvatarValidationError extends Schema.TaggedError<AvatarValidationError>()(
	"AvatarValidationError",
	{
		code: AvatarValidationErrorCode,
		message: Schema.String
	}
) {}

export class AvatarNotFoundError extends Schema.TaggedError<AvatarNotFoundError>()(
	"AvatarNotFoundError",
	{
		r2Key: Schema.String
	}
) {}

export class AvatarStorageError extends Schema.TaggedError<AvatarStorageError>()(
	"AvatarStorageError",
	{
		operation: Schema.Literals(["upload", "read", "delete"]),
		message: Schema.String
	}
) {}

export type AllowedAvatarContentType =
	| "image/png"
	| "image/jpeg"
	| "image/webp"

export type AllowedAvatarExtension = "png" | "jpg" | "webp"

export interface SniffedAvatarImage {
	readonly contentType: AllowedAvatarContentType
	readonly extension: AllowedAvatarExtension
	readonly byteLength: number
}

export interface ParsedAvatarLocation {
	readonly userId: string
	readonly fileName: string
	readonly r2Key: string
	readonly publicPath: string
}

export interface UploadedAvatarObject {
	readonly userId: string
	readonly fileName: string
	readonly r2Key: string
	readonly publicPath: string
	readonly contentType: AllowedAvatarContentType
	readonly byteLength: number
}

export interface StoredAvatarObject {
	readonly bytes: Uint8Array
	readonly contentType: AllowedAvatarContentType
	readonly byteLength: number
	readonly etag: string
}

export interface R2AvatarStorageApi {
	readonly uploadAvatar: (
		userId: string,
		bytes: Uint8Array
	) => Effect.Effect<
		UploadedAvatarObject,
		AvatarValidationError | AvatarStorageError
	>
	readonly readAvatar: (
		userId: string,
		fileName: string
	) => Effect.Effect<StoredAvatarObject, AvatarNotFoundError | AvatarStorageError>
	readonly deleteAvatar: (
		userId: string,
		fileName: string
	) => Effect.Effect<void, AvatarValidationError | AvatarStorageError>
}

const matchesBytesAt = (
	bytes: Uint8Array,
	offset: number,
	expected: ReadonlyArray<number>
): boolean => {
	if (bytes.byteLength < offset + expected.length) {
		return false
	}
	for (let index = 0; index < expected.length; index += 1) {
		if (bytes[offset + index] !== expected[index]) {
			return false
		}
	}
	return true
}

const readUint32BE = (bytes: Uint8Array, offset: number): number =>
	(((bytes[offset] ?? 0) << 24) |
		((bytes[offset + 1] ?? 0) << 16) |
		((bytes[offset + 2] ?? 0) << 8) |
		(bytes[offset + 3] ?? 0)) >>>
	0

const hasUnsafeSegmentChars = (value: string): boolean =>
	value.includes("..") ||
	value.includes("/") ||
	value.includes("\\") ||
	value.includes("\0") ||
	value.includes("?") ||
	value.includes("#")

const computeFallbackEtag = (bytes: Uint8Array): string => {
	let hash = 0xcbf29ce484222325n
	const prime = 0x100000001b3n
	const mask = 0xffffffffffffffffn
	for (const byte of bytes) {
		hash ^= BigInt(byte)
		hash = (hash * prime) & mask
	}
	return `"${hash.toString(16).padStart(16, "0")}"`
}

const sanitizeOpaqueEtagToken = (raw: string): string =>
	raw.replace(/["\r\n]/g, "").trim()

const formatNormalizedEtagCandidate = (raw: string | undefined): string | null => {
	const trimmed = raw?.trim()
	if (trimmed === undefined || trimmed.length === 0) {
		return null
	}
	const isWeak = trimmed.startsWith("W/")
	const withoutWeak = isWeak ? trimmed.slice(2).trim() : trimmed
	const unquoted =
		withoutWeak.length >= 2 &&
		withoutWeak.startsWith('"') &&
		withoutWeak.endsWith('"')
			? withoutWeak.slice(1, -1)
			: withoutWeak
	const clean = sanitizeOpaqueEtagToken(unquoted)
	if (clean.length === 0) {
		return null
	}
	return isWeak ? `W/"${clean}"` : `"${clean}"`
}

const normalizeHttpEtag = (
	httpEtag: string | undefined,
	etag: string | undefined,
	bytes: Uint8Array
): string =>
	formatNormalizedEtagCandidate(httpEtag) ??
	formatNormalizedEtagCandidate(etag) ??
	computeFallbackEtag(bytes)

export const sniffAllowedAvatarImage = (
	bytes: Uint8Array
): Result.Result<SniffedAvatarImage, AvatarValidationError> => {
	if (bytes.byteLength === 0) {
		return Result.fail(
			new AvatarValidationError({
				code: "EMPTY_PAYLOAD",
				message: "Avatar image payload must not be empty."
			})
		)
	}

	if (bytes.byteLength > AVATAR_MAX_BYTES) {
		return Result.fail(
			new AvatarValidationError({
				code: "PAYLOAD_TOO_LARGE",
				message: "Avatar image payload exceeds the 2 MiB limit."
			})
		)
	}

	if (matchesBytesAt(bytes, 0, PNG_SIGNATURE)) {
		if (bytes.byteLength < 24 || !matchesBytesAt(bytes, 12, PNG_IHDR_TAG)) {
			return Result.fail(
				new AvatarValidationError({
					code: "CORRUPT_IMAGE_HEADER",
					message: "PNG image header is truncated or missing IHDR."
				})
			)
		}
		const width = readUint32BE(bytes, 16)
		const height = readUint32BE(bytes, 20)
		if (
			width < 1 ||
			width > PNG_MAX_DIMENSION ||
			height < 1 ||
			height > PNG_MAX_DIMENSION
		) {
			return Result.fail(
				new AvatarValidationError({
					code: "CORRUPT_IMAGE_HEADER",
					message: "PNG image dimensions are out of allowed bounds."
				})
			)
		}
		return Result.succeed({
			contentType: "image/png",
			extension: "png",
			byteLength: bytes.byteLength
		})
	}

	if (
		bytes.byteLength >= 3 &&
		bytes[0] === 0xff &&
		bytes[1] === 0xd8 &&
		bytes[2] === 0xff
	) {
		let markerIdx = 2
		while (markerIdx < bytes.byteLength && bytes[markerIdx] === 0xff) {
			markerIdx += 1
		}
		const marker = bytes[markerIdx]
		if (
			bytes.byteLength < 12 ||
			marker === undefined ||
			marker < 0xc0 ||
			marker > 0xfe
		) {
			return Result.fail(
				new AvatarValidationError({
					code: "CORRUPT_IMAGE_HEADER",
					message: "JPEG image header is truncated or contains an invalid marker."
				})
			)
		}
		return Result.succeed({
			contentType: "image/jpeg",
			extension: "jpg",
			byteLength: bytes.byteLength
		})
	}

	if (
		matchesBytesAt(bytes, 0, RIFF_TAG) &&
		matchesBytesAt(bytes, 8, WEBP_TAG)
	) {
		const fourthChar = bytes[15]
		const hasValidVp8FourCc =
			bytes.byteLength >= 16 &&
			matchesBytesAt(bytes, 12, WEBP_VP8_PREFIX) &&
			(fourthChar === 0x20 || fourthChar === 0x4c || fourthChar === 0x58)
		if (!hasValidVp8FourCc) {
			return Result.fail(
				new AvatarValidationError({
					code: "CORRUPT_IMAGE_HEADER",
					message: "WebP image header is truncated or has an unsupported chunk."
				})
			)
		}
		return Result.succeed({
			contentType: "image/webp",
			extension: "webp",
			byteLength: bytes.byteLength
		})
	}

	return Result.fail(
		new AvatarValidationError({
			code: "UNSUPPORTED_MEDIA_TYPE",
			message: "Only PNG, JPEG, and WebP profile images are supported."
		})
	)
}

export const parseAvatarLocationParts = (
	userId: string,
	fileName: string
): Option.Option<ParsedAvatarLocation> => {
	if (
		hasUnsafeSegmentChars(userId) ||
		hasUnsafeSegmentChars(fileName) ||
		!SAFE_AVATAR_USER_ID_PATTERN.test(userId) ||
		!SAFE_AVATAR_FILE_NAME_PATTERN.test(fileName)
	) {
		return Option.none()
	}
	return Option.some({
		userId,
		fileName,
		r2Key: `avatars/${userId}/${fileName}`,
		publicPath: `${AVATAR_PUBLIC_PATH_PREFIX}${userId}/${fileName}`
	})
}

export const parseAvatarPublicPath = (
	rawPath: string | null | undefined
): Option.Option<ParsedAvatarLocation> => {
	if (
		rawPath === null ||
		rawPath === undefined ||
		!rawPath.startsWith(AVATAR_PUBLIC_PATH_PREFIX) ||
		rawPath.includes("..") ||
		rawPath.includes("\\") ||
		rawPath.includes("\0") ||
		rawPath.includes("?") ||
		rawPath.includes("#")
	) {
		return Option.none()
	}
	const remainder = rawPath.slice(AVATAR_PUBLIC_PATH_PREFIX.length)
	const segments = remainder.split("/")
	if (segments.length !== 2) {
		return Option.none()
	}
	const userId = segments[0]
	const fileName = segments[1]
	if (userId === undefined || fileName === undefined) {
		return Option.none()
	}
	return parseAvatarLocationParts(userId, fileName)
}

export const generateAvatarVersionToken: Effect.Effect<string> = Effect.gen(
	function* () {
		const nowMs = yield* Clock.currentTimeMillis
		const chunk0 = yield* Random.nextIntBetween(0, 0x100000000, {
			halfOpen: true
		})
		const chunk1 = yield* Random.nextIntBetween(0, 0x100000000, {
			halfOpen: true
		})
		const chunk2 = yield* Random.nextIntBetween(0, 0x100000000, {
			halfOpen: true
		})
		const chunk3 = yield* Random.nextIntBetween(0, 0x100000000, {
			halfOpen: true
		})
		const ts = Math.max(0, Math.floor(nowMs)).toString(36)
		const hex = [chunk0, chunk1, chunk2, chunk3]
			.map((chunk) => chunk.toString(16).padStart(8, "0"))
			.join("")
		return `v${ts}-${hex}`
	}
)

export const makeR2AvatarStorage = (
	bucket: R2BucketLike
): R2AvatarStorageApi => ({
	uploadAvatar: Effect.fn("R2AvatarStorage.uploadAvatar")(function* (
		userId,
		bytes
	) {
		if (
			hasUnsafeSegmentChars(userId) ||
			!SAFE_AVATAR_USER_ID_PATTERN.test(userId)
		) {
			return yield* new AvatarValidationError({
				code: "INVALID_AVATAR_LOCATION",
				message: "Invalid user identifier for avatar storage."
			})
		}

		const sniffedResult = sniffAllowedAvatarImage(bytes)
		if (Result.isFailure(sniffedResult)) {
			return yield* sniffedResult.failure
		}
		const sniffed = sniffedResult.success

		const versionToken = yield* generateAvatarVersionToken
		const fileName = `${versionToken}.${sniffed.extension}`
		const locationOpt = parseAvatarLocationParts(userId, fileName)
		if (Option.isNone(locationOpt)) {
			return yield* new AvatarValidationError({
				code: "INVALID_AVATAR_LOCATION",
				message: "Generated avatar key failed safety validation."
			})
		}
		const location = locationOpt.value

		const put = bucket.put
		if (put === undefined) {
			return yield* new AvatarStorageError({
				operation: "upload",
				message: "R2 bucket binding does not support put()."
			})
		}

		yield* Effect.tryPromise({
			try: () =>
				put.call(bucket, location.r2Key, bytes.slice(), {
					httpMetadata: {
						contentType: sniffed.contentType,
						cacheControl: AVATAR_IMMUTABLE_CACHE_CONTROL,
						contentDisposition: "inline"
					}
				}),
			catch: (cause) =>
				new AvatarStorageError({
					operation: "upload",
					message: `Failed to store avatar in R2: ${String(cause)}`
				})
		})

		return {
			userId: location.userId,
			fileName: location.fileName,
			r2Key: location.r2Key,
			publicPath: location.publicPath,
			contentType: sniffed.contentType,
			byteLength: sniffed.byteLength
		}
	}),
	readAvatar: Effect.fn("R2AvatarStorage.readAvatar")(function* (
		userId,
		fileName
	) {
		const locationOpt = parseAvatarLocationParts(userId, fileName)
		if (Option.isNone(locationOpt)) {
			return yield* new AvatarNotFoundError({ r2Key: "" })
		}
		const location = locationOpt.value

		const obj = yield* Effect.tryPromise({
			try: () => bucket.get(location.r2Key),
			catch: (cause) =>
				new AvatarStorageError({
					operation: "read",
					message: `Failed to fetch avatar from R2: ${String(cause)}`
				})
		})
		if (obj === null) {
			return yield* new AvatarNotFoundError({ r2Key: location.r2Key })
		}

		if (obj.size !== undefined && obj.size > AVATAR_MAX_BYTES) {
			return yield* new AvatarStorageError({
				operation: "read",
				message: `Stored avatar exceeds maximum allowed size (${obj.size} bytes).`
			})
		}

		const readArrayBuffer = obj.arrayBuffer
		if (readArrayBuffer === undefined) {
			return yield* new AvatarStorageError({
				operation: "read",
				message: "R2 object body does not support arrayBuffer()."
			})
		}

		const rawBuffer = yield* Effect.tryPromise({
			try: () => readArrayBuffer.call(obj),
			catch: (cause) =>
				new AvatarStorageError({
					operation: "read",
					message: `Failed to read avatar bytes from R2: ${String(cause)}`
				})
		})
		const bytes = new Uint8Array(rawBuffer)

		const verifiedResult = sniffAllowedAvatarImage(bytes)
		if (Result.isFailure(verifiedResult)) {
			yield* Effect.logWarning(
				`Rejected stored avatar at ${location.r2Key}: ${verifiedResult.failure.code}`
			)
			return yield* new AvatarStorageError({
				operation: "read",
				message: "Stored avatar failed content-type verification."
			})
		}

		return {
			bytes,
			contentType: verifiedResult.success.contentType,
			byteLength: bytes.byteLength,
			etag: normalizeHttpEtag(obj.httpEtag, obj.etag, bytes)
		}
	}),
	deleteAvatar: Effect.fn("R2AvatarStorage.deleteAvatar")(function* (
		userId,
		fileName
	) {
		const locationOpt = parseAvatarLocationParts(userId, fileName)
		if (Option.isNone(locationOpt)) {
			return yield* new AvatarValidationError({
				code: "INVALID_AVATAR_LOCATION",
				message: "Invalid avatar location for deletion."
			})
		}
		const location = locationOpt.value

		const del = bucket.delete
		if (del === undefined) {
			return yield* new AvatarStorageError({
				operation: "delete",
				message: "R2 bucket binding does not support delete()."
			})
		}

		yield* Effect.tryPromise({
			try: () => del.call(bucket, location.r2Key),
			catch: (cause) =>
				new AvatarStorageError({
					operation: "delete",
					message: `Failed to delete avatar from R2: ${String(cause)}`
				})
		})
	})
})
