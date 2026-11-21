import { Context, Data, Effect } from "effect"
import type {
	ByokProviderKind,
	PersistedTutorThreadStoreState
} from "./byok-tutor"

export class ProviderConfigError extends Data.TaggedError("ProviderConfigError")<{
	readonly reason: string
	readonly message: string
}> {}

export interface ProviderConfigService {
	readonly getApiKey: (provider: ByokProviderKind) => Effect.Effect<string>
	readonly setApiKey: (
		provider: ByokProviderKind,
		key: string,
		remember: boolean
	) => Effect.Effect<void>
	readonly clearApiKey: (provider: ByokProviderKind) => Effect.Effect<void>
	readonly getRememberKeyOnDevice: (
		provider: ByokProviderKind
	) => Effect.Effect<boolean>
	readonly setRememberKeyOnDevice: (remember: boolean) => Effect.Effect<void>
	readonly getCustomModels: (
		provider: ByokProviderKind
	) => Effect.Effect<ReadonlyArray<string>>
	readonly setCustomModels: (
		provider: ByokProviderKind,
		models: ReadonlyArray<string>
	) => Effect.Effect<void>
	readonly getBaseUrl: (provider: ByokProviderKind) => Effect.Effect<string>
	readonly setBaseUrl: (
		provider: ByokProviderKind,
		url: string
	) => Effect.Effect<void>
	readonly getTutorThreadStore: () => Effect.Effect<PersistedTutorThreadStoreState | null>
	readonly setTutorThreadStore: (encoded: string) => Effect.Effect<void>
	readonly getEnabledProviders: () => Effect.Effect<
		Readonly<Record<ByokProviderKind, boolean>>
	>
	readonly setEnabledProviders: (
		enabled: Readonly<Record<ByokProviderKind, boolean>>
	) => Effect.Effect<void>
}

export const ProviderConfigService = Context.Service<ProviderConfigService>(
	"@ahademy/domain/ProviderConfigService"
)
