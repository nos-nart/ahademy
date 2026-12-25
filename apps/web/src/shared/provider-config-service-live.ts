import {
	BYOK_PROVIDER_CATALOG,
	BYOK_PROVIDER_IDS,
	type ByokProviderKind,
	decodePersistedTutorThreadStore,
	type DesktopBridge,
	ProviderConfigService,
	readCustomByokModelEntries,
	StorageService,
	TUTOR_THREADS_STORAGE_KEY,
	validateByokProviderBaseUrl
} from "@ahademy/domain"
import { Effect, Fiber, Layer, Semaphore } from "effect"
import {
	browserByokSessionStorageAdapter,
	BYOK_ENABLED_PROVIDERS_STORAGE_KEY,
	BYOK_REMEMBER_KEY_STORAGE_KEY,
	type ByokSessionStorageAdapter,
	clearByokBrowserStorage,
	decodeEnabledByokProviders,
	encodeEnabledByokProviders,
	getByokStorageResetGeneration,
	getProviderBaseUrlStorageKey,
	getProviderCustomModelsStorageKey,
	getProviderKeyStorageKey
} from "./byok-storage"

export interface PersistedByokSecretStore {
	readonly getItem: (key: string) => Effect.Effect<string | null>
	readonly setItem: (key: string, value: string) => Effect.Effect<void>
	readonly removeItem: (key: string) => Effect.Effect<void>
	readonly clearAll?: () => Effect.Effect<void>
}

export const makeDesktopPersistedSecretStore = (
	bridge: DesktopBridge
): PersistedByokSecretStore => ({
	getItem: (key) =>
		Effect.tryPromise(() => bridge.secrets.get(key)).pipe(
			Effect.match({
				onFailure: () => null,
				onSuccess: (value) => value
			})
		),
	setItem: (key, value) =>
		Effect.tryPromise(() => bridge.secrets.set(key, value)).pipe(
			Effect.match({
				onFailure: () => undefined,
				onSuccess: () => undefined
			})
		),
	removeItem: (key) =>
		Effect.tryPromise(() => bridge.secrets.delete(key)).pipe(
			Effect.match({
				onFailure: () => undefined,
				onSuccess: () => undefined
			})
		),
	clearAll: () =>
		Effect.tryPromise(() => bridge.secrets.clearAll()).pipe(
			Effect.match({
				onFailure: () => undefined,
				onSuccess: () => undefined
			})
		)
})

const isSameResetGeneration = (expectedGeneration: number): boolean =>
	getByokStorageResetGeneration() === expectedGeneration

export const makeProviderConfigServiceLive = (
	sessionStore: ByokSessionStorageAdapter = browserByokSessionStorageAdapter,
	persistedSecrets?: PersistedByokSecretStore
): Layer.Layer<ProviderConfigService, never, StorageService> =>
	Layer.effect(
		ProviderConfigService,
		Effect.gen(function*() {
			const storage = yield* StorageService
			const secretStore: PersistedByokSecretStore = persistedSecrets ?? storage
			const persistSemaphore = Semaphore.makeUnsafe(1)
			const writeVersionByKey = new Map<string, number>()

			const stampWriteKeys = (
				keys: ReadonlyArray<string>
			): ReadonlyMap<string, number> => {
				const stamped = new Map<string, number>()
				for (const key of keys) {
					const next = (writeVersionByKey.get(key) ?? 0) + 1
					writeVersionByKey.set(key, next)
					stamped.set(key, next)
				}
				return stamped
			}

			const isStillLatestWrite = (
				stamped: ReadonlyMap<string, number>
			): boolean => {
				for (const [key, version] of stamped.entries()) {
					if (writeVersionByKey.get(key) !== version) {
						return false
					}
				}
				return true
			}

			// Serialize and detach non-cancellable secret/storage writes so if sign-out
			// interrupts a caller mid-IPC, a newer session's write queues behind it and wins,
			// while an unreplaced stale write immediately rolls itself back.
			const runGuardedPersist = (
				gen: number,
				keys: ReadonlyArray<string>,
				writeEffect: Effect.Effect<void>,
				rollbackEffect: Effect.Effect<void>
			): Effect.Effect<void> =>
				Effect.gen(function* () {
					if (!isSameResetGeneration(gen)) {
						return
					}
					const stamped = stampWriteKeys(keys)
					const writeFiber = yield* Effect.forkDetach(
						persistSemaphore.withPermits(1)(
							Effect.gen(function* () {
								if (!isSameResetGeneration(gen)) {
									return
								}
								yield* writeEffect
								if (!isSameResetGeneration(gen) && isStillLatestWrite(stamped)) {
									yield* rollbackEffect
								}
							})
						),
						{ startImmediately: true }
					)
					yield* Fiber.await(writeFiber)
				})

			return ProviderConfigService.of({
				getApiKey: (provider: ByokProviderKind) =>
					Effect.gen(function*() {
						const storageKey = getProviderKeyStorageKey(provider)
						const sessionValue = sessionStore.getItem(storageKey)
						if (sessionValue.trim().length > 0) {
							return sessionValue
						}
						return (yield* secretStore.getItem(storageKey)) ?? ""
					}),

				setApiKey: (
					provider: ByokProviderKind,
					rawKey: string,
					remember: boolean
				) =>
					Effect.gen(function*() {
						const gen = getByokStorageResetGeneration()
						const trimmed = rawKey.trim()
						const storageKey = getProviderKeyStorageKey(provider)
						if (!isSameResetGeneration(gen)) {
							return
						}
						if (trimmed.length === 0) {
							sessionStore.removeItem(storageKey)
							yield* secretStore.removeItem(storageKey)
							return
						}
						sessionStore.setItem(storageKey, trimmed)
						const rollbackApiKey = Effect.gen(function* () {
							sessionStore.removeItem(storageKey)
							yield* secretStore.removeItem(storageKey)
							yield* storage.removeItem(BYOK_REMEMBER_KEY_STORAGE_KEY)
						})
						yield* runGuardedPersist(
							gen,
							[storageKey, BYOK_REMEMBER_KEY_STORAGE_KEY],
							storage.setItem(
								BYOK_REMEMBER_KEY_STORAGE_KEY,
								remember ? "1" : "0"
							),
							rollbackApiKey
						)
						if (!isSameResetGeneration(gen)) {
							return
						}
						if (remember) {
							yield* runGuardedPersist(
								gen,
								[storageKey, BYOK_REMEMBER_KEY_STORAGE_KEY],
								secretStore.setItem(storageKey, trimmed),
								rollbackApiKey
							)
							return
						}
						stampWriteKeys([storageKey])
						yield* secretStore.removeItem(storageKey)
					}),

				clearApiKey: (provider: ByokProviderKind) =>
					Effect.gen(function*() {
						const storageKey = getProviderKeyStorageKey(provider)
						stampWriteKeys([storageKey])
						sessionStore.removeItem(storageKey)
						yield* secretStore.removeItem(storageKey)
					}),

				getRememberKeyOnDevice: (provider: ByokProviderKind) =>
					Effect.gen(function*() {
						const explicitFlag =
							(yield* storage.getItem(BYOK_REMEMBER_KEY_STORAGE_KEY)) ?? ""
						if (explicitFlag === "1") {
							return true
						}
						if (explicitFlag === "0") {
							return false
						}
						const persistedKey =
							(yield* secretStore.getItem(
								getProviderKeyStorageKey(provider)
							)) ?? ""
						return persistedKey.trim().length > 0
					}),

				setRememberKeyOnDevice: (remember: boolean) =>
					Effect.gen(function*() {
						const gen = getByokStorageResetGeneration()
						yield* runGuardedPersist(
							gen,
							[BYOK_REMEMBER_KEY_STORAGE_KEY],
							storage.setItem(
								BYOK_REMEMBER_KEY_STORAGE_KEY,
								remember ? "1" : "0"
							),
							storage.removeItem(BYOK_REMEMBER_KEY_STORAGE_KEY)
						)
						for (const provider of BYOK_PROVIDER_IDS) {
							if (!isSameResetGeneration(gen)) {
								return
							}
							const storageKey = getProviderKeyStorageKey(provider)
							if (!remember) {
								const existingLocal = (
									(yield* secretStore.getItem(storageKey)) ?? ""
								).trim()
								if (!isSameResetGeneration(gen)) {
									return
								}
								if (existingLocal.length > 0) {
									sessionStore.setItem(storageKey, existingLocal)
								}
								stampWriteKeys([storageKey])
								yield* secretStore.removeItem(storageKey)
							} else {
								const existingSession = sessionStore.getItem(storageKey).trim()
								if (existingSession.length > 0 && isSameResetGeneration(gen)) {
									yield* runGuardedPersist(
										gen,
										[storageKey],
										secretStore.setItem(storageKey, existingSession),
										Effect.gen(function* () {
											sessionStore.removeItem(storageKey)
											yield* secretStore.removeItem(storageKey)
										})
									)
								}
							}
						}
					}),

				getCustomModels: (provider: ByokProviderKind) =>
					Effect.gen(function*() {
						const raw =
							(yield* storage.getItem(
								getProviderCustomModelsStorageKey(provider)
							)) ?? ""
						if (raw.length === 0) {
							return []
						}
						try {
							const parsed: unknown = JSON.parse(raw)
							return readCustomByokModelEntries(parsed, provider).map(
								(entry) => entry.slug
							)
						} catch {
							return []
						}
					}),

				setCustomModels: (
					provider: ByokProviderKind,
					models: ReadonlyArray<string>
				) =>
					Effect.gen(function*() {
						const gen = getByokStorageResetGeneration()
						const storageKey = getProviderCustomModelsStorageKey(provider)
						yield* runGuardedPersist(
							gen,
							[storageKey],
							storage.setItem(storageKey, JSON.stringify(models)),
							storage.removeItem(storageKey)
						)
					}),

				getBaseUrl: (provider: ByokProviderKind) =>
					Effect.gen(function*() {
						const stored = (
							(yield* storage.getItem(getProviderBaseUrlStorageKey(provider))) ??
							""
						).trim()
						if (stored.length === 0) {
							return BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl
						}
						const validation = validateByokProviderBaseUrl(provider, stored)
						return validation.ok
							? validation.baseUrl
							: BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl
					}),

				setBaseUrl: (provider: ByokProviderKind, url: string) =>
					Effect.gen(function*() {
						const gen = getByokStorageResetGeneration()
						const storageKey = getProviderBaseUrlStorageKey(provider)
						const trimmed = url.trim()
						if (trimmed.length === 0) {
							yield* storage.removeItem(storageKey)
							return
						}
						const validation = validateByokProviderBaseUrl(provider, trimmed)
						if (!validation.ok) {
							return
						}
						yield* runGuardedPersist(
							gen,
							[storageKey],
							storage.setItem(storageKey, validation.baseUrl),
							storage.removeItem(storageKey)
						)
					}),

				getTutorThreadStore: () =>
					Effect.gen(function*() {
						const raw = (yield* storage.getItem(TUTOR_THREADS_STORAGE_KEY)) ?? ""
						if (raw.length === 0) {
							return null
						}
						return decodePersistedTutorThreadStore(raw)
					}),

				setTutorThreadStore: (encoded: string) =>
					Effect.gen(function*() {
						const gen = getByokStorageResetGeneration()
						if (encoded.trim().length === 0) {
							yield* storage.removeItem(TUTOR_THREADS_STORAGE_KEY)
							return
						}
						yield* runGuardedPersist(
							gen,
							[TUTOR_THREADS_STORAGE_KEY],
							storage.setItem(TUTOR_THREADS_STORAGE_KEY, encoded),
							storage.removeItem(TUTOR_THREADS_STORAGE_KEY)
						)
					}),

				getEnabledProviders: () =>
					Effect.gen(function*() {
						const raw = yield* storage.getItem(BYOK_ENABLED_PROVIDERS_STORAGE_KEY)
						return decodeEnabledByokProviders(raw)
					}),

				setEnabledProviders: (
					enabled: Readonly<Record<ByokProviderKind, boolean>>
				) =>
					Effect.gen(function*() {
						const gen = getByokStorageResetGeneration()
						const encoded = encodeEnabledByokProviders(enabled)
						if (encoded.length === 0) {
							yield* storage.removeItem(BYOK_ENABLED_PROVIDERS_STORAGE_KEY)
							return
						}
						yield* runGuardedPersist(
							gen,
							[BYOK_ENABLED_PROVIDERS_STORAGE_KEY],
							storage.setItem(BYOK_ENABLED_PROVIDERS_STORAGE_KEY, encoded),
							storage.removeItem(BYOK_ENABLED_PROVIDERS_STORAGE_KEY)
						)
					}),

				clearAllSecrets: () =>
					Effect.gen(function* () {
						clearByokBrowserStorage()
						for (const provider of BYOK_PROVIDER_IDS) {
							sessionStore.removeItem(getProviderKeyStorageKey(provider))
						}
						if (secretStore.clearAll !== undefined) {
							yield* secretStore.clearAll()
						} else {
							yield* Effect.forEach(BYOK_PROVIDER_IDS, (provider) =>
								secretStore.removeItem(getProviderKeyStorageKey(provider))
							)
						}
						if (persistedSecrets !== undefined) {
							yield* Effect.forEach(BYOK_PROVIDER_IDS, (provider) =>
								storage.removeItem(getProviderKeyStorageKey(provider))
							)
						}
						yield* Effect.forEach(BYOK_PROVIDER_IDS, (provider) =>
							Effect.gen(function* () {
								yield* storage.removeItem(getProviderBaseUrlStorageKey(provider))
								yield* storage.removeItem(
									getProviderCustomModelsStorageKey(provider)
								)
							})
						)
						yield* storage.removeItem(BYOK_ENABLED_PROVIDERS_STORAGE_KEY)
						yield* storage.removeItem(BYOK_REMEMBER_KEY_STORAGE_KEY)
						yield* storage.removeItem(TUTOR_THREADS_STORAGE_KEY)
					})
			})
		})
	)

export const ProviderConfigServiceLive: Layer.Layer<
	ProviderConfigService,
	never,
	StorageService
> = makeProviderConfigServiceLive()
