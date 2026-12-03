import {
	BYOK_PROVIDER_CATALOG,
	BYOK_PROVIDER_IDS,
	type ByokProviderKind,
	decodePersistedTutorThreadStore,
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
	decodeEnabledByokProviders,
	encodeEnabledByokProviders,
	getByokStorageResetGeneration,
	getProviderBaseUrlStorageKey,
	getProviderCustomModelsStorageKey,
	getProviderKeyStorageKey
} from "./byok-storage"

const isSameResetGeneration = (expectedGeneration: number): boolean =>
	getByokStorageResetGeneration() === expectedGeneration

export const makeProviderConfigServiceLive = (
	sessionStore: ByokSessionStorageAdapter = browserByokSessionStorageAdapter
): Layer.Layer<ProviderConfigService, never, StorageService> =>
	Layer.effect(
		ProviderConfigService,
		Effect.gen(function*() {
			const storage = yield* StorageService

			return ProviderConfigService.of({
				getApiKey: (provider: ByokProviderKind) =>
					Effect.gen(function*() {
						const storageKey = getProviderKeyStorageKey(provider)
						const sessionValue = sessionStore.getItem(storageKey)
						if (sessionValue.trim().length > 0) {
							return sessionValue
						}
						return (yield* storage.getItem(storageKey)) ?? ""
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
							yield* storage.removeItem(storageKey)
							return
						}
						if (remember) {
							sessionStore.setItem(storageKey, trimmed)
							if (isSameResetGeneration(gen)) {
								yield* storage.setItem(storageKey, trimmed)
							}
							return
						}
						sessionStore.setItem(storageKey, trimmed)
						if (isSameResetGeneration(gen)) {
							yield* storage.removeItem(storageKey)
						}
					}),

				clearApiKey: (provider: ByokProviderKind) =>
					Effect.gen(function*() {
						const storageKey = getProviderKeyStorageKey(provider)
						sessionStore.removeItem(storageKey)
						yield* storage.removeItem(storageKey)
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
							(yield* storage.getItem(getProviderKeyStorageKey(provider))) ?? ""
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
									(yield* storage.getItem(storageKey)) ?? ""
								).trim()
								if (!isSameResetGeneration(gen)) {
									return
								}
								if (existingLocal.length > 0) {
									sessionStore.setItem(storageKey, existingLocal)
								}
								yield* storage.removeItem(storageKey)
							} else {
								const existingSession = sessionStore.getItem(storageKey).trim()
								if (existingSession.length > 0 && isSameResetGeneration(gen)) {
									yield* storage.setItem(storageKey, existingSession)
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
					})
			})
		})
	)

export const ProviderConfigServiceLive: Layer.Layer<
	ProviderConfigService,
	never,
	StorageService
> = makeProviderConfigServiceLive()
