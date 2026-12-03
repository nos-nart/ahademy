import {
	BYOK_PROVIDER_IDS,
	type ByokProviderKind,
	isByokProviderKind,
	TUTOR_THREADS_STORAGE_KEY
} from "@ahademy/domain"

export const BYOK_GEMINI_KEY_STORAGE_KEY = "ahademy.byok.geminiApiKey"
export const BYOK_REMEMBER_KEY_STORAGE_KEY = "ahademy.byok.rememberKeyOnDevice"
export const BYOK_ENABLED_PROVIDERS_STORAGE_KEY = "ahademy.byok.enabledProviders"

export const DEFAULT_ENABLED_BYOK_PROVIDERS: Readonly<
	Record<ByokProviderKind, boolean>
> = {
	gemini: true,
	openai: true,
	anthropic: true,
	openrouter: true,
	ollama: true,
	lmstudio: true
}

export const getProviderKeyStorageKey = (provider: ByokProviderKind): string =>
	provider === "gemini"
		? BYOK_GEMINI_KEY_STORAGE_KEY
		: `ahademy.byok.apiKey.${provider}`

export const getProviderCustomModelsStorageKey = (
	provider: ByokProviderKind
): string => `ahademy.byok.customModels.${provider}`

export const getProviderBaseUrlStorageKey = (
	provider: ByokProviderKind
): string => `ahademy.byok.baseUrl.${provider}`

const getSafeLocalStorage = (): Storage | null => {
	if (typeof window === "undefined" || !("localStorage" in window)) {
		return null
	}
	try {
		return window.localStorage
	} catch {
		return null
	}
}

const getSafeSessionStorage = (): Storage | null => {
	if (typeof window === "undefined" || !("sessionStorage" in window)) {
		return null
	}
	try {
		return window.sessionStorage
	} catch {
		return null
	}
}

const readBrowserSessionString = (key: string): string => {
	const store = getSafeSessionStorage()
	if (store === null) {
		return ""
	}
	try {
		return store.getItem(key) ?? ""
	} catch {
		return ""
	}
}

const writeBrowserSessionString = (
	key: string,
	value: string
): boolean => {
	const store = getSafeSessionStorage()
	if (store === null) {
		return false
	}
	try {
		const trimmed = value.trim()
		if (trimmed.length === 0) {
			store.removeItem(key)
		} else {
			store.setItem(key, trimmed)
		}
		return true
	} catch {
		return false
	}
}

const removeBrowserSessionKey = (key: string): void => {
	const store = getSafeSessionStorage()
	if (store === null) {
		return
	}
	try {
		store.removeItem(key)
	} catch {
		// Ignore storage access errors
	}
}

export interface ByokSessionStorageAdapter {
	readonly getItem: (key: string) => string
	readonly setItem: (key: string, value: string) => boolean
	readonly removeItem: (key: string) => void
}

export const browserByokSessionStorageAdapter: ByokSessionStorageAdapter = {
	getItem: readBrowserSessionString,
	setItem: writeBrowserSessionString,
	removeItem: removeBrowserSessionKey
}

export const createInMemoryByokSessionStorageAdapter =
	(): ByokSessionStorageAdapter => {
		const store = new Map<string, string>()
		return {
			getItem: (key) => store.get(key) ?? "",
			setItem: (key, value) => {
				const trimmed = value.trim()
				if (trimmed.length === 0) {
					store.delete(key)
				} else {
					store.set(key, trimmed)
				}
				return true
			},
			removeItem: (key) => {
				store.delete(key)
			}
		}
	}

const byokStorageClearedListeners = new Set<() => void>()
let byokStorageResetGeneration = 0

export const getByokStorageResetGeneration = (): number =>
	byokStorageResetGeneration

export const subscribeByokStorageCleared = (
	listener: () => void
): (() => void) => {
	byokStorageClearedListeners.add(listener)
	return () => {
		byokStorageClearedListeners.delete(listener)
	}
}

export const decodeEnabledByokProviders = (
	rawValue: string | null | undefined
): Readonly<Record<ByokProviderKind, boolean>> => {
	const raw = (rawValue ?? "").trim()
	if (raw.length === 0) {
		return DEFAULT_ENABLED_BYOK_PROVIDERS
	}
	const payload = raw.startsWith("disabled=") ? raw.slice("disabled=".length) : raw
	const disabledSet = new Set<ByokProviderKind>()
	for (const token of payload.split(",")) {
		const trimmed = token.trim()
		if (isByokProviderKind(trimmed)) {
			disabledSet.add(trimmed)
		}
	}
	const next: Record<ByokProviderKind, boolean> = {
		gemini: !disabledSet.has("gemini"),
		openai: !disabledSet.has("openai"),
		anthropic: !disabledSet.has("anthropic"),
		openrouter: !disabledSet.has("openrouter"),
		ollama: !disabledSet.has("ollama"),
		lmstudio: !disabledSet.has("lmstudio")
	}
	const enabledCount = BYOK_PROVIDER_IDS.filter((id) => next[id]).length
	return enabledCount > 0 ? next : DEFAULT_ENABLED_BYOK_PROVIDERS
}

export const encodeEnabledByokProviders = (
	next: Readonly<Record<ByokProviderKind, boolean>>
): string => {
	const enabledCount = BYOK_PROVIDER_IDS.filter((id) => next[id]).length
	if (enabledCount === 0) {
		return ""
	}
	const disabledIds = BYOK_PROVIDER_IDS.filter((id) => !next[id])
	return disabledIds.length === 0 ? "" : `disabled=${disabledIds.join(",")}`
}

export const clearByokBrowserStorage = (): void => {
	byokStorageResetGeneration += 1
	const local = getSafeLocalStorage()
	const session = getSafeSessionStorage()
	const keysToClear = [
		BYOK_REMEMBER_KEY_STORAGE_KEY,
		BYOK_ENABLED_PROVIDERS_STORAGE_KEY,
		TUTOR_THREADS_STORAGE_KEY,
		...BYOK_PROVIDER_IDS.map(getProviderKeyStorageKey),
		...BYOK_PROVIDER_IDS.map(getProviderCustomModelsStorageKey),
		...BYOK_PROVIDER_IDS.map(getProviderBaseUrlStorageKey)
	]
	for (const key of keysToClear) {
		try {
			session?.removeItem(key)
		} catch {
			// Ignore storage access errors
		}
		try {
			local?.removeItem(key)
		} catch {
			// Ignore storage access errors
		}
	}
	for (const listener of [...byokStorageClearedListeners]) {
		listener()
	}
}
