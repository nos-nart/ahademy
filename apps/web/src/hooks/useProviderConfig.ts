import { useState, useCallback, useEffect, createContext, useContext } from "react"
import { ByokProviderKind } from "@ahademy/domain"
import { ProviderConfigService } from "@ahademy/domain/ai/provider-config-service"
import { Effect } from "effect"

export const ProviderConfigContext = createContext<ProviderConfigService | null>(null)
export const ProviderConfigProvider = ProviderConfigContext.Provider

export const useProviderConfig = (provider: ByokProviderKind) => {
    const service = useContext(ProviderConfigContext)
    if (!service) throw new Error("useProviderConfig must be used within a ProviderConfigProvider")

    const [apiKey, setApiKey] = useState("")
    const [rememberKey, setRememberKey] = useState(false)
    const [customModels, setCustomModels] = useState<ReadonlyArray<string>>([])
    const [baseUrl, setBaseUrl] = useState("")

    const loadConfig = useCallback(() => {
        const config = Effect.runSync(
            Effect.gen(function* (this: any, _: any) {
                const apiKey = yield* _(service.getApiKey(provider))
                const rememberKey = yield* _(service.getRememberKeyOnDevice(provider))
                const customModels = yield* _(service.getCustomModels(provider))
                const baseUrl = yield* _(service.getBaseUrl(provider))
                return { apiKey, rememberKey, customModels, baseUrl }
            }) as Effect.Effect<{ apiKey: string, rememberKey: boolean, customModels: ReadonlyArray<string>, baseUrl: string }, never, never>
        )
        setApiKey(config.apiKey)
        setRememberKey(config.rememberKey)
        setCustomModels(config.customModels)
        setBaseUrl(config.baseUrl)
    }, [provider, service])

    useEffect(() => {
        loadConfig()
    }, [loadConfig])

    const updateApiKey = useCallback((key: string, remember: boolean) => {
        Effect.runSync(service.setApiKey(provider, key, remember))
        setApiKey(key)
        setRememberKey(remember)
    }, [provider, service])

    const updateCustomModels = useCallback((models: ReadonlyArray<string>) => {
        Effect.runSync(service.setCustomModels(provider, models))
        setCustomModels(models)
    }, [provider, service])

    return { apiKey, rememberKey, customModels, baseUrl, updateApiKey, updateCustomModels }
}
