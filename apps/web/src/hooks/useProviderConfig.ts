import type { ByokProviderKind } from "@ahademy/domain"
import type { ProviderConfigService } from "@ahademy/domain/ai/provider-config-service"
import { useAtomSet, useAtomValue } from "@effect/atom-react"
import { Effect } from "effect"
import { Atom } from "effect/reactivity"
import { createContext, useCallback, useContext, useMemo } from "react"

export const ProviderConfigContext = createContext<ProviderConfigService | null>(
	null
)
export const ProviderConfigProvider = ProviderConfigContext.Provider

const providerConfigRevisionAtom = Atom.make(0)

export const useProviderConfig = (provider: ByokProviderKind) => {
	const service = useContext(ProviderConfigContext)
	if (!service) {
		throw new Error(
			"useProviderConfig must be used within a ProviderConfigProvider"
		)
	}

	const revision = useAtomValue(providerConfigRevisionAtom)
	const setRevision = useAtomSet(providerConfigRevisionAtom)

	const { apiKey, rememberKey, customModels, baseUrl } = useMemo(() => {
		// Include revision in the synchronous read so mutators invalidate the cached snapshot.
		void revision
		return Effect.runSync(
			Effect.gen(function* () {
				const nextApiKey = yield* service.getApiKey(provider)
				const nextRememberKey = yield* service.getRememberKeyOnDevice(provider)
				const nextCustomModels = yield* service.getCustomModels(provider)
				const nextBaseUrl = yield* service.getBaseUrl(provider)
				return {
					apiKey: nextApiKey,
					rememberKey: nextRememberKey,
					customModels: nextCustomModels,
					baseUrl: nextBaseUrl
				}
			})
		)
	}, [provider, service, revision])

	const updateApiKey = useCallback(
		(key: string, remember: boolean) => {
			Effect.runSync(service.setApiKey(provider, key, remember))
			setRevision((prev) => prev + 1)
		},
		[provider, service, setRevision]
	)

	const clearApiKey = useCallback(() => {
		Effect.runSync(service.clearApiKey(provider))
		setRevision((prev) => prev + 1)
	}, [provider, service, setRevision])

	const updateRememberKey = useCallback(
		(remember: boolean) => {
			Effect.runSync(service.setRememberKeyOnDevice(remember))
			setRevision((prev) => prev + 1)
		},
		[service, setRevision]
	)

	const updateCustomModels = useCallback(
		(models: ReadonlyArray<string>) => {
			Effect.runSync(service.setCustomModels(provider, models))
			setRevision((prev) => prev + 1)
		},
		[provider, service, setRevision]
	)

	const updateBaseUrl = useCallback(
		(url: string) => {
			Effect.runSync(service.setBaseUrl(provider, url))
			setRevision((prev) => prev + 1)
		},
		[provider, service, setRevision]
	)

	const refreshConfig = useCallback(() => {
		setRevision((prev) => prev + 1)
	}, [setRevision])

	return {
		apiKey,
		rememberKey,
		customModels,
		baseUrl,
		updateApiKey,
		clearApiKey,
		updateRememberKey,
		updateCustomModels,
		updateBaseUrl,
		refreshConfig
	}
}
