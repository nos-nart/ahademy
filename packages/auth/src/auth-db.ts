import { ServerEnv } from "@ahademy/env/server"
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Context, Effect, Layer } from "effect"
import { Pool } from "pg"

export type AuthNodePgDatabase = NodePgDatabase & {
	readonly $client: Pool
}

export class AuthPgDatabase extends Context.Service<AuthPgDatabase, AuthNodePgDatabase>()(
	"@ahademy/auth/AuthPgDatabase"
) {}

export interface AuthPgDatabaseOptions {
	readonly max?: number | undefined
}

export const makeAuthPgDatabaseLayer = (
	databaseUrl: string,
	options?: AuthPgDatabaseOptions | undefined
): Layer.Layer<AuthPgDatabase> =>
	Layer.effect(
		AuthPgDatabase,
		Effect.gen(function* () {
			const pool = yield* Effect.acquireRelease(
				Effect.sync(() => {
					const nextPool = new Pool({
						connectionString: databaseUrl,
						...(options?.max !== undefined ? { max: options.max } : {})
					})
					nextPool.on("error", () => undefined)
					return nextPool
				}),
				(activePool) =>
					Effect.tryPromise(() => activePool.end()).pipe(Effect.ignore)
			)
			return drizzle({ client: pool })
		})
	)

export const AuthPgDatabaseLive: Layer.Layer<AuthPgDatabase, never, ServerEnv> = Layer.unwrap(
	Effect.gen(function* () {
		const env = yield* ServerEnv
		return makeAuthPgDatabaseLayer(env.DATABASE_URL)
	})
)
