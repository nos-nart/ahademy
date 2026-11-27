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

export const readBrowserLocalString = (key: string): string => {
	const store = getSafeLocalStorage()
	if (store === null) {
		return ""
	}
	try {
		return store.getItem(key) ?? ""
	} catch {
		return ""
	}
}

export const writeBrowserLocalString = (key: string, value: string): void => {
	const store = getSafeLocalStorage()
	if (store === null) {
		return
	}
	try {
		if (value.trim().length === 0) {
			store.removeItem(key)
		} else {
			store.setItem(key, value.trim())
		}
	} catch {
		// Ignore quota or sandboxed storage errors
	}
}

export const readBrowserSessionString = (key: string): string => {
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

export const writeBrowserSessionString = (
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

export const removeBrowserSessionKey = (key: string): void => {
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

export const readRememberKeyOnDevicePreference = (
	initialProvider: ByokProviderKind
): boolean => {
	const explicitFlag = readBrowserLocalString(BYOK_REMEMBER_KEY_STORAGE_KEY)
	if (explicitFlag === "1") {
		return true
	}
	if (explicitFlag === "0") {
		return false
	}
	return (
		readBrowserLocalString(getProviderKeyStorageKey(initialProvider)).trim()
			.length > 0
	)
}

export const writeRememberKeyOnDevicePreference = (remember: boolean): void => {
	writeBrowserLocalString(BYOK_REMEMBER_KEY_STORAGE_KEY, remember ? "1" : "0")
	if (!remember) {
		const local = getSafeLocalStorage()
		const session = getSafeSessionStorage()
		for (const provider of BYOK_PROVIDER_IDS) {
			const storageKey = getProviderKeyStorageKey(provider)
			try {
				const existingLocal = local?.getItem(storageKey)?.trim() ?? ""
				if (existingLocal.length > 0 && session !== null) {
					session.setItem(storageKey, existingLocal)
				}
				local?.removeItem(storageKey)
			} catch {
				// Ignore storage access errors
			}
		}
		return
	}
	const local = getSafeLocalStorage()
	const session = getSafeSessionStorage()
	for (const provider of BYOK_PROVIDER_IDS) {
		const storageKey = getProviderKeyStorageKey(provider)
		try {
			const existingSession = session?.getItem(storageKey)?.trim() ?? ""
			if (existingSession.length > 0 && local !== null) {
				local.setItem(storageKey, existingSession)
			}
		} catch {
			// Ignore storage access errors
		}
	}
}

export const readByokProviderApiKey = (provider: ByokProviderKind): string => {
	const storageKey = getProviderKeyStorageKey(provider)
	const session = getSafeSessionStorage()
	try {
		const sessionValue = session?.getItem(storageKey) ?? ""
		if (sessionValue.trim().length > 0) {
			return sessionValue
		}
	} catch {
		// Fall through to localStorage
	}
	return readBrowserLocalString(storageKey)
}

export const writeByokProviderApiKey = (
	provider: ByokProviderKind,
	rawValue: string,
	rememberOnDevice: boolean
): void => {
	const storageKey = getProviderKeyStorageKey(provider)
	const trimmed = rawValue.trim()
	const session = getSafeSessionStorage()
	const local = getSafeLocalStorage()
	if (trimmed.length === 0) {
		try {
			session?.removeItem(storageKey)
		} catch {
			// Ignore storage access errors
		}
		try {
			local?.removeItem(storageKey)
		} catch {
			// Ignore storage access errors
		}
		return
	}
	if (rememberOnDevice) {
		try {
			local?.setItem(storageKey, trimmed)
		} catch {
			// Ignore storage access errors
		}
		try {
			session?.setItem(storageKey, trimmed)
		} catch {
			// Ignore storage access errors
		}
		return
	}
	try {
		if (session !== null) {
			session.setItem(storageKey, trimmed)
			local?.removeItem(storageKey)
		}
	} catch {
		// Ignore storage access errors
	}
}

export const clearByokProviderApiKey = (provider: ByokProviderKind): void => {
	writeByokProviderApiKey(provider, "", false)
}

const byokStorageClearedListeners = new Set<() => void>()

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

export const readEnabledByokProviders = (): Readonly<
	Record<ByokProviderKind, boolean>
> => decodeEnabledByokProviders(readBrowserLocalString(BYOK_ENABLED_PROVIDERS_STORAGE_KEY))

export const writeEnabledByokProviders = (
	next: Readonly<Record<ByokProviderKind, boolean>>
): void => {
	writeBrowserLocalString(
		BYOK_ENABLED_PROVIDERS_STORAGE_KEY,
		encodeEnabledByokProviders(next)
	)
}

export const clearByokBrowserStorage = (): void => {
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
