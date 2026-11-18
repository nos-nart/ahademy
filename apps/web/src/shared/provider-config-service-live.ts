import { Layer, Effect } from "effect"
import { ProviderConfigService } from "@ahademy/domain/ai/provider-config-service"
import {
	ByokProviderKind,
	BYOK_PROVIDER_CATALOG,
	readCustomByokModelEntries,
	TUTOR_THREADS_STORAGE_KEY,
	decodePersistedTutorThreadStore
} from "@ahademy/domain"

import {
	readByokProviderApiKey,
	writeByokProviderApiKey,
	clearByokProviderApiKey,
	readRememberKeyOnDevicePreference,
	writeRememberKeyOnDevicePreference,
	readBrowserLocalString,
	writeBrowserLocalString,
	getProviderCustomModelsStorageKey,
	getProviderBaseUrlStorageKey,
} from "./byok-storage"

export const ProviderConfigServiceLive = Layer.succeed(
    ProviderConfigService,
    ProviderConfigService.of({
        getApiKey: (provider: ByokProviderKind) => Effect.sync(() => readByokProviderApiKey(provider)),
        setApiKey: (provider: ByokProviderKind, key: string, remember: boolean) => Effect.sync(() => writeByokProviderApiKey(provider, key, remember)),
        clearApiKey: (provider: ByokProviderKind) => Effect.sync(() => clearByokProviderApiKey(provider)),
        getRememberKeyOnDevice: (provider: ByokProviderKind) => Effect.sync(() => readRememberKeyOnDevicePreference(provider)),
        setRememberKeyOnDevice: (remember: boolean) => Effect.sync(() => writeRememberKeyOnDevicePreference(remember)),
        getCustomModels: (provider: ByokProviderKind) => Effect.sync(() => {
            const raw = readBrowserLocalString(getProviderCustomModelsStorageKey(provider))
            if (raw.length === 0) return []
            try {
                const parsed: unknown = JSON.parse(raw)
                return readCustomByokModelEntries(parsed, provider).map((entry) => entry.slug)
            } catch {
                return []
            }
        }),
        setCustomModels: (provider: ByokProviderKind, models: ReadonlyArray<string>) => Effect.sync(() => {
            writeBrowserLocalString(getProviderCustomModelsStorageKey(provider), JSON.stringify(models))
        }),
        getBaseUrl: (provider: ByokProviderKind) => Effect.sync(() => readBrowserLocalString(getProviderBaseUrlStorageKey(provider)) || BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl),
        setBaseUrl: (provider: ByokProviderKind, url: string) => Effect.sync(() => writeBrowserLocalString(getProviderBaseUrlStorageKey(provider), url)),
        getTutorThreadStore: () => Effect.sync(() => {
            const raw = readBrowserLocalString(TUTOR_THREADS_STORAGE_KEY)
            if (raw.length === 0) return null
            try {
                return decodePersistedTutorThreadStore(JSON.parse(raw))
            } catch {
                return null
            }
        })
    })
)
