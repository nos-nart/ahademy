import { Context, Data, Effect } from "effect"

export class StorageError extends Data.TaggedError("StorageError")<{
    readonly reason: string
    readonly message: string
}> {}

export interface StorageService {
    readonly getItem: (key: string) => Effect.Effect<string | null>
    readonly setItem: (key: string, value: string) => Effect.Effect<void>
    readonly removeItem: (key: string) => Effect.Effect<void>
}

export const StorageService = Context.Service<StorageService>("@ahademy/domain/StorageService")

