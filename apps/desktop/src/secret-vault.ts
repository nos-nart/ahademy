import * as NodeFS from "node:fs"
import { atomicWriteFileSync } from "@ahademy/local-runtime/fs"
import { Effect, Schema, Semaphore } from "effect"

const SecretMapSchema = Schema.Record(Schema.String, Schema.String)
const SecretMapJsonSchema = Schema.fromJsonString(SecretMapSchema)

export interface SecretCipher {
	readonly isEncryptionAvailable: () => boolean
	readonly encryptString: (plainText: string) => Buffer
	readonly decryptString: (encrypted: Buffer) => string
}

export class SecretVaultError extends Schema.TaggedError<SecretVaultError>()(
	"SecretVaultError",
	{
		operation: Schema.String,
		message: Schema.String
	}
) {}

export interface DesktopSecretVault {
	readonly get: (key: string) => Effect.Effect<string | null, SecretVaultError>
	readonly set: (
		key: string,
		value: string
	) => Effect.Effect<void, SecretVaultError>
	readonly delete: (key: string) => Effect.Effect<void, SecretVaultError>
	readonly clearAll: () => Effect.Effect<void, SecretVaultError>
}

export const makeDesktopSecretVault = (input: {
	readonly filePath: string
	readonly cipher: SecretCipher
}): DesktopSecretVault => {
	const semaphore = Semaphore.makeUnsafe(1)
	let cachedMap: Map<string, string> | null = null

	const ensureLoaded = (): Effect.Effect<
		Map<string, string>,
		SecretVaultError
	> =>
		Effect.gen(function* () {
			if (cachedMap !== null) {
				return cachedMap
			}
			const exists = yield* Effect.try({
				try: () => NodeFS.existsSync(input.filePath),
				catch: (cause) =>
					new SecretVaultError({
						operation: "exists",
						message: String(cause)
					})
			})
			if (!exists) {
				cachedMap = new Map<string, string>()
				return cachedMap
			}
			const rawBytes = yield* Effect.try({
				try: () => NodeFS.readFileSync(input.filePath),
				catch: (cause) =>
					new SecretVaultError({
						operation: "read",
						message: String(cause)
					})
			})
			if (rawBytes.byteLength === 0) {
				cachedMap = new Map<string, string>()
				return cachedMap
			}
			if (!input.cipher.isEncryptionAvailable()) {
				return yield* new SecretVaultError({
					operation: "decrypt",
					message:
						"OS secret encryption (Electron safeStorage) is unavailable."
				})
			}
			const jsonString = yield* Effect.try({
				try: () => input.cipher.decryptString(rawBytes),
				catch: (cause) =>
					new SecretVaultError({
						operation: "decrypt",
						message: String(cause)
					})
			})
			const decoded = yield* Schema.decodeUnknownEffect(SecretMapJsonSchema)(
				jsonString
			).pipe(
				Effect.mapError(
					(cause) =>
						new SecretVaultError({
							operation: "decode",
							message: String(cause)
						})
				)
			)
			cachedMap = new Map<string, string>(Object.entries(decoded))
			return cachedMap
		})

	const persistMap = (
		map: ReadonlyMap<string, string>
	): Effect.Effect<void, SecretVaultError> =>
		Effect.gen(function* () {
			if (!input.cipher.isEncryptionAvailable()) {
				return yield* new SecretVaultError({
					operation: "encrypt",
					message:
						"OS secret encryption (Electron safeStorage) is unavailable."
				})
			}
			const encodedJson = yield* Schema.encodeEffect(SecretMapJsonSchema)(
				Object.fromEntries(map)
			).pipe(
				Effect.mapError(
					(cause) =>
						new SecretVaultError({
							operation: "encode",
							message: String(cause)
						})
				)
			)
			const encrypted = yield* Effect.try({
				try: () => input.cipher.encryptString(encodedJson),
				catch: (cause) =>
					new SecretVaultError({
						operation: "encrypt",
						message: String(cause)
					})
			})
			yield* Effect.try({
				try: () => {
					atomicWriteFileSync(input.filePath, encrypted, 0o600)
				},
				catch: (cause) =>
					new SecretVaultError({
						operation: "write",
						message: String(cause)
					})
			})
		})

	return {
		get: (key) =>
			semaphore.withPermits(1)(
				ensureLoaded().pipe(Effect.map((map) => map.get(key) ?? null))
			),
		set: (key, value) =>
			semaphore.withPermits(1)(
				Effect.uninterruptible(
					Effect.gen(function* () {
						const map = yield* ensureLoaded()
						const nextMap = new Map(map)
						nextMap.set(key, value)
						yield* persistMap(nextMap)
						cachedMap = nextMap
					})
				)
			),
		delete: (key) =>
			semaphore.withPermits(1)(
				Effect.uninterruptible(
					Effect.gen(function* () {
						const map = yield* ensureLoaded()
						const nextMap = new Map(map)
						if (nextMap.delete(key)) {
							yield* persistMap(nextMap)
							cachedMap = nextMap
						}
					})
				)
			),
		clearAll: () =>
			semaphore.withPermits(1)(
				Effect.try({
					try: () => {
						NodeFS.rmSync(input.filePath, { force: true })
						cachedMap = new Map<string, string>()
					},
					catch: (cause) =>
						new SecretVaultError({
							operation: "clearAll",
							message: String(cause)
						})
				})
			)
	}
}
