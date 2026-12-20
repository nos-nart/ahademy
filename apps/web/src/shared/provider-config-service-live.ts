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
import { Effect, Layer } from "effect"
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
						if (!isSameResetGeneration(gen)) {
							sessionStore.removeItem(storageKey)
							return
						}
						yield* storage.setItem(
							BYOK_REMEMBER_KEY_STORAGE_KEY,
							remember ? "1" : "0"
						)
						if (!isSameResetGeneration(gen)) {
							sessionStore.removeItem(storageKey)
							yield* storage.removeItem(BYOK_REMEMBER_KEY_STORAGE_KEY)
							return
						}
						if (remember) {
							yield* secretStore.setItem(storageKey, trimmed)
							if (!isSameResetGeneration(gen)) {
								sessionStore.removeItem(storageKey)
								yield* secretStore.removeItem(storageKey)
								yield* storage.removeItem(BYOK_REMEMBER_KEY_STORAGE_KEY)
							}
							return
						}
						yield* secretStore.removeItem(storageKey)
					}),

				clearApiKey: (provider: ByokProviderKind) =>
					Effect.gen(function*() {
						const storageKey = getProviderKeyStorageKey(provider)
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
						if (!isSameResetGeneration(gen)) {
							return
						}
						yield* storage.setItem(
							BYOK_REMEMBER_KEY_STORAGE_KEY,
							remember ? "1" : "0"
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
								yield* secretStore.removeItem(storageKey)
							} else {
								const existingSession = sessionStore.getItem(storageKey).trim()
								if (existingSession.length > 0 && isSameResetGeneration(gen)) {
									yield* secretStore.setItem(storageKey, existingSession)
									if (!isSameResetGeneration(gen)) {
										sessionStore.removeItem(storageKey)
										yield* secretStore.removeItem(storageKey)
										return
									}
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
						if (!isSameResetGeneration(gen)) {
							return
						}
						yield* storage.setItem(
							getProviderCustomModelsStorageKey(provider),
							JSON.stringify(models)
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
						if (!isSameResetGeneration(gen)) {
							return
						}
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
						yield* storage.setItem(storageKey, validation.baseUrl)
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
						if (!isSameResetGeneration(gen)) {
							return
						}
						if (encoded.trim().length === 0) {
							yield* storage.removeItem(TUTOR_THREADS_STORAGE_KEY)
							return
						}
						yield* storage.setItem(TUTOR_THREADS_STORAGE_KEY, encoded)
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
						if (!isSameResetGeneration(gen)) {
							return
						}
						const encoded = encodeEnabledByokProviders(enabled)
						if (encoded.length === 0) {
							yield* storage.removeItem(BYOK_ENABLED_PROVIDERS_STORAGE_KEY)
							return
						}
						yield* storage.setItem(BYOK_ENABLED_PROVIDERS_STORAGE_KEY, encoded)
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
