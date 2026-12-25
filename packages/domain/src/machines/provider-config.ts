import { Machine } from "@typeonce/effect-machine"
import { Effect, Schema } from "effect"
import {
	BYOK_PROVIDER_CATALOG,
	BYOK_PROVIDER_IDS,
	ByokProviderKind,
	encodePersistedTutorThreadStore,
	validateByokProviderBaseUrl
} from "../ai/byok-tutor"
import { ProviderConfigService } from "../ai/provider-config-service"

export const ProviderStringMapSchema = Schema.Struct({
	gemini: Schema.String,
	openai: Schema.String,
	anthropic: Schema.String,
	openrouter: Schema.String,
	ollama: Schema.String,
	lmstudio: Schema.String
})
export type ProviderStringMap = typeof ProviderStringMapSchema.Type

export const ProviderCustomModelsMapSchema = Schema.Struct({
	gemini: Schema.Array(Schema.String),
	openai: Schema.Array(Schema.String),
	anthropic: Schema.Array(Schema.String),
	openrouter: Schema.Array(Schema.String),
	ollama: Schema.Array(Schema.String),
	lmstudio: Schema.Array(Schema.String)
})
export type ProviderCustomModelsMap = typeof ProviderCustomModelsMapSchema.Type

export const ProviderBooleanMapSchema = Schema.Struct({
	gemini: Schema.Boolean,
	openai: Schema.Boolean,
	anthropic: Schema.Boolean,
	openrouter: Schema.Boolean,
	ollama: Schema.Boolean,
	lmstudio: Schema.Boolean
})
export type ProviderBooleanMap = typeof ProviderBooleanMapSchema.Type

export const ProviderConfigSnapshotSchema = Schema.Struct({
	apiKeys: ProviderStringMapSchema,
	rememberKeyOnDevice: Schema.Boolean,
	customModels: ProviderCustomModelsMapSchema,
	baseUrls: ProviderStringMapSchema,
	enabledProviders: ProviderBooleanMapSchema,
	tutorThreadStoreEncoded: Schema.NullOr(Schema.String)
})
export type ProviderConfigSnapshot = typeof ProviderConfigSnapshotSchema.Type

export const DEFAULT_PROVIDER_CONFIG_SNAPSHOT: ProviderConfigSnapshot = {
	apiKeys: {
		gemini: "",
		openai: "",
		anthropic: "",
		openrouter: "",
		ollama: "",
		lmstudio: ""
	},
	rememberKeyOnDevice: false,
	customModels: {
		gemini: [],
		openai: [],
		anthropic: [],
		openrouter: [],
		ollama: [],
		lmstudio: []
	},
	baseUrls: {
		gemini: BYOK_PROVIDER_CATALOG.gemini.defaultBaseUrl,
		openai: BYOK_PROVIDER_CATALOG.openai.defaultBaseUrl,
		anthropic: BYOK_PROVIDER_CATALOG.anthropic.defaultBaseUrl,
		openrouter: BYOK_PROVIDER_CATALOG.openrouter.defaultBaseUrl,
		ollama: BYOK_PROVIDER_CATALOG.ollama.defaultBaseUrl,
		lmstudio: BYOK_PROVIDER_CATALOG.lmstudio.defaultBaseUrl
	},
	enabledProviders: {
		gemini: true,
		openai: true,
		anthropic: true,
		openrouter: true,
		ollama: true,
		lmstudio: true
	},
	tutorThreadStoreEncoded: null
}

export const ProviderConfigWriteOpSchema = Schema.Union([
	Schema.Struct({
		_tag: Schema.Literal("SetApiKey"),
		provider: ByokProviderKind,
		key: Schema.String,
		remember: Schema.Boolean
	}),
	Schema.Struct({
		_tag: Schema.Literal("ClearApiKey"),
		provider: ByokProviderKind
	}),
	Schema.Struct({
		_tag: Schema.Literal("SetRememberKeyOnDevice"),
		remember: Schema.Boolean
	}),
	Schema.Struct({
		_tag: Schema.Literal("SetCustomModels"),
		provider: ByokProviderKind,
		models: Schema.Array(Schema.String)
	}),
	Schema.Struct({
		_tag: Schema.Literal("SetBaseUrl"),
		provider: ByokProviderKind,
		url: Schema.String
	}),
	Schema.Struct({
		_tag: Schema.Literal("SetEnabledProviders"),
		enabled: ProviderBooleanMapSchema
	}),
	Schema.Struct({
		_tag: Schema.Literal("SetTutorThreadStore"),
		encoded: Schema.String
	}),
	Schema.Struct({
		_tag: Schema.Literal("ClearAllSecrets")
	})
])
export type ProviderConfigWriteOp = typeof ProviderConfigWriteOpSchema.Type

const normalizeBaseUrl = (provider: ByokProviderKind, url: string): string => {
	const trimmed = url.trim()
	if (trimmed.length === 0) {
		return BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl
	}
	const validation = validateByokProviderBaseUrl(provider, trimmed)
	return validation.ok
		? validation.baseUrl
		: BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl
}

const resolveNextBaseUrl = (
	provider: ByokProviderKind,
	url: string,
	previousUrl: string
): string => {
	const trimmed = url.trim()
	if (trimmed.length === 0) {
		return BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl
	}
	const validation = validateByokProviderBaseUrl(provider, trimmed)
	return validation.ok ? validation.baseUrl : previousUrl
}

const normalizeEnabledProviders = (
	candidate: ProviderBooleanMap,
	fallback: ProviderBooleanMap
): ProviderBooleanMap =>
	BYOK_PROVIDER_IDS.some((id) => candidate[id]) ? { ...candidate } : fallback

const normalizeProviderConfigWriteOp = (
	snapshot: ProviderConfigSnapshot,
	op: ProviderConfigWriteOp
): ProviderConfigWriteOp => {
	switch (op._tag) {
		case "SetApiKey": {
			const trimmed = op.key.trim()
			return trimmed.length === 0
				? { _tag: "ClearApiKey", provider: op.provider }
				: {
						_tag: "SetApiKey",
						provider: op.provider,
						key: trimmed,
						remember: op.remember
					}
		}
		case "SetEnabledProviders":
			return {
				_tag: "SetEnabledProviders",
				enabled: normalizeEnabledProviders(
					op.enabled,
					snapshot.enabledProviders
				)
			}
		case "SetBaseUrl":
			return {
				_tag: "SetBaseUrl",
				provider: op.provider,
				url: resolveNextBaseUrl(
					op.provider,
					op.url,
					snapshot.baseUrls[op.provider]
				)
			}
		default:
			return op
	}
}

export const applyProviderConfigWriteOp = (
	snapshot: ProviderConfigSnapshot,
	rawOp: ProviderConfigWriteOp
): ProviderConfigSnapshot => {
	const op = normalizeProviderConfigWriteOp(snapshot, rawOp)
	switch (op._tag) {
		case "SetApiKey":
			return {
				apiKeys: {
					...snapshot.apiKeys,
					[op.provider]: op.key
				},
				rememberKeyOnDevice: op.remember,
				customModels: snapshot.customModels,
				baseUrls: snapshot.baseUrls,
				enabledProviders: snapshot.enabledProviders,
				tutorThreadStoreEncoded: snapshot.tutorThreadStoreEncoded
			}
		case "ClearApiKey":
			return {
				apiKeys: {
					...snapshot.apiKeys,
					[op.provider]: ""
				},
				rememberKeyOnDevice: snapshot.rememberKeyOnDevice,
				customModels: snapshot.customModels,
				baseUrls: snapshot.baseUrls,
				enabledProviders: snapshot.enabledProviders,
				tutorThreadStoreEncoded: snapshot.tutorThreadStoreEncoded
			}
		case "SetRememberKeyOnDevice":
			return {
				apiKeys: snapshot.apiKeys,
				rememberKeyOnDevice: op.remember,
				customModels: snapshot.customModels,
				baseUrls: snapshot.baseUrls,
				enabledProviders: snapshot.enabledProviders,
				tutorThreadStoreEncoded: snapshot.tutorThreadStoreEncoded
			}
		case "SetCustomModels":
			return {
				apiKeys: snapshot.apiKeys,
				rememberKeyOnDevice: snapshot.rememberKeyOnDevice,
				customModels: {
					...snapshot.customModels,
					[op.provider]: [...op.models]
				},
				baseUrls: snapshot.baseUrls,
				enabledProviders: snapshot.enabledProviders,
				tutorThreadStoreEncoded: snapshot.tutorThreadStoreEncoded
			}
		case "SetBaseUrl":
			return {
				apiKeys: snapshot.apiKeys,
				rememberKeyOnDevice: snapshot.rememberKeyOnDevice,
				customModels: snapshot.customModels,
				baseUrls: {
					...snapshot.baseUrls,
					[op.provider]: op.url
				},
				enabledProviders: snapshot.enabledProviders,
				tutorThreadStoreEncoded: snapshot.tutorThreadStoreEncoded
			}
		case "SetEnabledProviders":
			return {
				apiKeys: snapshot.apiKeys,
				rememberKeyOnDevice: snapshot.rememberKeyOnDevice,
				customModels: snapshot.customModels,
				baseUrls: snapshot.baseUrls,
				enabledProviders: op.enabled,
				tutorThreadStoreEncoded: snapshot.tutorThreadStoreEncoded
			}
		case "SetTutorThreadStore":
			return {
				apiKeys: snapshot.apiKeys,
				rememberKeyOnDevice: snapshot.rememberKeyOnDevice,
				customModels: snapshot.customModels,
				baseUrls: snapshot.baseUrls,
				enabledProviders: snapshot.enabledProviders,
				tutorThreadStoreEncoded: op.encoded
			}
		case "ClearAllSecrets":
			return {
				...DEFAULT_PROVIDER_CONFIG_SNAPSHOT
			}
	}
}

export const applyProviderConfigWriteOps = (
	snapshot: ProviderConfigSnapshot,
	ops: ReadonlyArray<ProviderConfigWriteOp>
): ProviderConfigSnapshot => {
	let current = snapshot
	for (const op of ops) {
		current = applyProviderConfigWriteOp(current, op)
	}
	return current
}

export const ProviderConfigRoot = Machine.state({
	fields: {
		apiKeys: ProviderStringMapSchema,
		rememberKeyOnDevice: Schema.Boolean,
		customModels: ProviderCustomModelsMapSchema,
		baseUrls: ProviderStringMapSchema,
		enabledProviders: ProviderBooleanMapSchema,
		tutorThreadStoreEncoded: Schema.NullOr(Schema.String),
		pendingOps: Schema.Array(ProviderConfigWriteOpSchema)
	},
	states: {
		Loading: {},
		Ready: {},
		Persisting: {
			fields: {
				currentOp: ProviderConfigWriteOpSchema
			}
		}
	}
})

export const ProviderConfigEvents = Machine.events({
	SetApiKey: {
		provider: ByokProviderKind,
		key: Schema.String,
		remember: Schema.Boolean
	},
	ClearApiKey: {
		provider: ByokProviderKind
	},
	SetRememberKeyOnDevice: {
		remember: Schema.Boolean
	},
	SetCustomModels: {
		provider: ByokProviderKind,
		models: Schema.Array(Schema.String)
	},
	SetBaseUrl: {
		provider: ByokProviderKind,
		url: Schema.String
	},
	SetEnabledProviders: {
		enabled: ProviderBooleanMapSchema
	},
	SetTutorThreadStore: {
		encoded: Schema.String
	},
	ClearAllSecrets: {},
	RefreshConfig: {}
})

interface ProviderConfigRootData extends ProviderConfigSnapshot {
	readonly pendingOps: ReadonlyArray<ProviderConfigWriteOp>
}

const isRejectedNoOpWriteOp = (op: ProviderConfigWriteOp): boolean => {
	if (op._tag === "SetBaseUrl") {
		const trimmed = op.url.trim()
		return trimmed.length > 0 && !validateByokProviderBaseUrl(op.provider, trimmed).ok
	}
	if (op._tag === "SetEnabledProviders") {
		return !BYOK_PROVIDER_IDS.some((id) => op.enabled[id])
	}
	return false
}

const queueWriteOp = (
	root: ProviderConfigRootData,
	op: ProviderConfigWriteOp
): ProviderConfigRootData => {
	if (isRejectedNoOpWriteOp(op)) {
		return root
	}
	return {
		...applyProviderConfigWriteOp(root, op),
		pendingOps: [...root.pendingOps, op]
	}
}

const startWriteOp = (
	root: ProviderConfigRootData,
	op: ProviderConfigWriteOp
): {
	readonly target: { readonly currentOp: ProviderConfigWriteOp }
	readonly update: ProviderConfigRootData
} => {
	const normalizedOp = normalizeProviderConfigWriteOp(root, op)
	return {
		target: { currentOp: normalizedOp },
		update: {
			...applyProviderConfigWriteOp(root, normalizedOp),
			pendingOps: []
		}
	}
}

const clearPendingOpsForRefresh = (
	_root: ProviderConfigRootData
): {
	readonly target: undefined
	readonly update: ProviderConfigRootData
} => ({
	target: undefined,
	update: {
		...DEFAULT_PROVIDER_CONFIG_SNAPSHOT,
		pendingOps: []
	}
})

// Both registered effects share `ProviderConfigSnapshot | null` so TypeScript 5.9
// preserves contextual typing on nested `invoke.onDone.resolve` branch resolvers.
const loadAllConfigEffect: Effect.Effect<
	ProviderConfigSnapshot | null,
	never,
	ProviderConfigService
> = Effect.gen(function*() {
	const service = yield* ProviderConfigService
	const apiKeys: ProviderStringMap = {
		gemini: yield* service.getApiKey("gemini"),
		openai: yield* service.getApiKey("openai"),
		anthropic: yield* service.getApiKey("anthropic"),
		openrouter: yield* service.getApiKey("openrouter"),
		ollama: yield* service.getApiKey("ollama"),
		lmstudio: yield* service.getApiKey("lmstudio")
	}
	const rememberFlags = [
		yield* service.getRememberKeyOnDevice("gemini"),
		yield* service.getRememberKeyOnDevice("openai"),
		yield* service.getRememberKeyOnDevice("anthropic"),
		yield* service.getRememberKeyOnDevice("openrouter"),
		yield* service.getRememberKeyOnDevice("ollama"),
		yield* service.getRememberKeyOnDevice("lmstudio")
	]
	const rememberKeyOnDevice = rememberFlags.some(Boolean)
	const customModels: ProviderCustomModelsMap = {
		gemini: [...(yield* service.getCustomModels("gemini"))],
		openai: [...(yield* service.getCustomModels("openai"))],
		anthropic: [...(yield* service.getCustomModels("anthropic"))],
		openrouter: [...(yield* service.getCustomModels("openrouter"))],
		ollama: [...(yield* service.getCustomModels("ollama"))],
		lmstudio: [...(yield* service.getCustomModels("lmstudio"))]
	}
	const baseUrls: ProviderStringMap = {
		gemini: normalizeBaseUrl("gemini", yield* service.getBaseUrl("gemini")),
		openai: normalizeBaseUrl("openai", yield* service.getBaseUrl("openai")),
		anthropic: normalizeBaseUrl(
			"anthropic",
			yield* service.getBaseUrl("anthropic")
		),
		openrouter: normalizeBaseUrl(
			"openrouter",
			yield* service.getBaseUrl("openrouter")
		),
		ollama: normalizeBaseUrl("ollama", yield* service.getBaseUrl("ollama")),
		lmstudio: normalizeBaseUrl(
			"lmstudio",
			yield* service.getBaseUrl("lmstudio")
		)
	}
	const enabledProviders = normalizeEnabledProviders(
		yield* service.getEnabledProviders(),
		DEFAULT_PROVIDER_CONFIG_SNAPSHOT.enabledProviders
	)
	const tutorThreadStore = yield* service.getTutorThreadStore()
	return {
		apiKeys,
		rememberKeyOnDevice,
		customModels,
		baseUrls,
		enabledProviders,
		tutorThreadStoreEncoded:
			tutorThreadStore !== null
				? encodePersistedTutorThreadStore(tutorThreadStore)
				: null
	}
})

const persistWriteOpEffect = (
	op: ProviderConfigWriteOp
): Effect.Effect<
	ProviderConfigSnapshot | null,
	never,
	ProviderConfigService
> =>
	Effect.gen(function*() {
		const service = yield* ProviderConfigService
		switch (op._tag) {
			case "SetApiKey":
				yield* service.setApiKey(op.provider, op.key, op.remember)
				return null
			case "ClearApiKey":
				yield* service.clearApiKey(op.provider)
				return null
			case "SetRememberKeyOnDevice":
				yield* service.setRememberKeyOnDevice(op.remember)
				return null
			case "SetCustomModels":
				yield* service.setCustomModels(op.provider, op.models)
				return null
			case "SetBaseUrl":
				yield* service.setBaseUrl(op.provider, op.url)
				return null
			case "SetEnabledProviders":
				yield* service.setEnabledProviders(op.enabled)
				return null
			case "SetTutorThreadStore":
				yield* service.setTutorThreadStore(op.encoded)
				return null
			case "ClearAllSecrets":
				yield* service.clearAllSecrets()
				return null
		}
	})

export const ProviderConfigMachine = Machine.make({
	root: ProviderConfigRoot,
	events: ProviderConfigEvents,
	effects: {
		loadAllConfig: loadAllConfigEffect,
		persistWriteOp: persistWriteOpEffect
	},
	branches: {
		afterLoad: {
			ready: { target: "Ready", update: "root" },
			persistNext: { target: "Persisting", update: "root" }
		},
		afterPersist: {
			ready: { target: "Ready" },
			persistNext: { target: "Persisting", update: "root" }
		}
	}
}).handle({
	root: () => ({
		...DEFAULT_PROVIDER_CONFIG_SNAPSHOT,
		pendingOps: []
	}),
	initial: {
		target: "Loading"
	},
	on: {
		SetApiKey: {
			update: "root",
			data: ({ event, root }) =>
				queueWriteOp(root, {
					_tag: "SetApiKey",
					provider: event.provider,
					key: event.key,
					remember: event.remember
				})
		},
		ClearApiKey: {
			update: "root",
			data: ({ event, root }) =>
				queueWriteOp(root, {
					_tag: "ClearApiKey",
					provider: event.provider
				})
		},
		SetRememberKeyOnDevice: {
			update: "root",
			data: ({ event, root }) =>
				queueWriteOp(root, {
					_tag: "SetRememberKeyOnDevice",
					remember: event.remember
				})
		},
		SetCustomModels: {
			update: "root",
			data: ({ event, root }) =>
				queueWriteOp(root, {
					_tag: "SetCustomModels",
					provider: event.provider,
					models: [...event.models]
				})
		},
		SetBaseUrl: {
			update: "root",
			data: ({ event, root }) =>
				queueWriteOp(root, {
					_tag: "SetBaseUrl",
					provider: event.provider,
					url: event.url
				})
		},
		SetEnabledProviders: {
			update: "root",
			data: ({ event, root }) =>
				queueWriteOp(root, {
					_tag: "SetEnabledProviders",
					enabled: event.enabled
				})
		},
		SetTutorThreadStore: {
			update: "root",
			data: ({ event, root }) =>
				queueWriteOp(root, {
					_tag: "SetTutorThreadStore",
					encoded: event.encoded
				})
		},
		ClearAllSecrets: {
			update: "root",
			data: ({ root }) =>
				queueWriteOp(root, {
					_tag: "ClearAllSecrets"
				})
		}
	},
	states: {
		Loading: {
			on: {
				RefreshConfig: {
					target: "Loading",
					reenter: true,
					update: "root",
					data: ({ root }) => clearPendingOpsForRefresh(root)
				}
			},
			invoke: {
				src: "loadAllConfig",
				onDone: {
					branches: "afterLoad",
					resolve: ({ output, root, select }) => {
						const loaded = output ?? DEFAULT_PROVIDER_CONFIG_SNAPSHOT
						let current = loaded
						const normalizedPendingOps: Array<ProviderConfigWriteOp> = []
						for (const op of root.pendingOps) {
							if (isRejectedNoOpWriteOp(op)) {
								continue
							}
							const normalizedOp = normalizeProviderConfigWriteOp(current, op)
							current = applyProviderConfigWriteOp(current, normalizedOp)
							normalizedPendingOps.push(normalizedOp)
						}
						const [first, ...rest] = normalizedPendingOps
						return first !== undefined
							? select.persistNext({
									data: { currentOp: first },
									update: { data: { ...current, pendingOps: rest } }
								})
							: select.ready({
									update: { data: { ...current, pendingOps: [] } }
								})
					}
				}
			}
		},
		Ready: {
			on: {
				SetApiKey: {
					target: "Persisting",
					update: "root",
					data: ({ event, root }) =>
						startWriteOp(root, {
							_tag: "SetApiKey",
							provider: event.provider,
							key: event.key,
							remember: event.remember
						})
				},
				ClearApiKey: {
					target: "Persisting",
					update: "root",
					data: ({ event, root }) =>
						startWriteOp(root, {
							_tag: "ClearApiKey",
							provider: event.provider
						})
				},
				SetRememberKeyOnDevice: {
					target: "Persisting",
					update: "root",
					data: ({ event, root }) =>
						startWriteOp(root, {
							_tag: "SetRememberKeyOnDevice",
							remember: event.remember
						})
				},
				SetCustomModels: {
					target: "Persisting",
					update: "root",
					data: ({ event, root }) =>
						startWriteOp(root, {
							_tag: "SetCustomModels",
							provider: event.provider,
							models: [...event.models]
						})
				},
				SetBaseUrl: {
					target: "Persisting",
					update: "root",
					data: ({ event, root }) =>
						startWriteOp(root, {
							_tag: "SetBaseUrl",
							provider: event.provider,
							url: event.url
						})
				},
				SetEnabledProviders: {
					target: "Persisting",
					update: "root",
					data: ({ event, root }) =>
						startWriteOp(root, {
							_tag: "SetEnabledProviders",
							enabled: event.enabled
						})
				},
				SetTutorThreadStore: {
					target: "Persisting",
					update: "root",
					data: ({ event, root }) =>
						startWriteOp(root, {
							_tag: "SetTutorThreadStore",
							encoded: event.encoded
						})
				},
				ClearAllSecrets: {
					target: "Persisting",
					update: "root",
					data: ({ root }) =>
						startWriteOp(root, {
							_tag: "ClearAllSecrets"
						})
				},
				RefreshConfig: {
					target: "Loading",
					update: "root",
					data: ({ root }) => clearPendingOpsForRefresh(root)
				}
			}
		},
		Persisting: {
			on: {
				RefreshConfig: {
					target: "Loading",
					update: "root",
					data: ({ root }) => clearPendingOpsForRefresh(root)
				}
			},
			invoke: {
				src: "persistWriteOp",
				input: ({ state }) => state.currentOp,
				onDone: {
					branches: "afterPersist",
					reenter: true,
					resolve: ({ root, select }) => {
						const [first, ...rest] = root.pendingOps
						if (first === undefined) {
							return select.ready()
						}
						const normalizedFirst = normalizeProviderConfigWriteOp(root, first)
						return select.persistNext({
							data: { currentOp: normalizedFirst },
							update: { data: { ...root, pendingOps: rest } }
						})
					}
				}
			}
		}
	}
})
