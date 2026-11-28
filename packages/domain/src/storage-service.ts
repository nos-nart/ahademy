import { Context, Effect } from "effect"

export interface StorageService {
    readonly getItem: (key: string) => Effect.Effect<string | null>
    readonly setItem: (key: string, value: string) => Effect.Effect<void>
    readonly removeItem: (key: string) => Effect.Effect<void>
}

export const StorageService = Context.Service<StorageService>("@ahademy/domain/StorageService")

