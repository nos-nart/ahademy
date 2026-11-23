import { ServerEnv } from "@ahademy/env/server"
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Context, Effect, Layer } from "effect"
import { Pool } from "pg"

export type AuthNodePgDatabase = NodePgDatabase & {
	readonly $client: Pool
}

export class AuthPgDatabase extends Context.Service<
	AuthPgDatabase,
	AuthNodePgDatabase
>()("@ahademy/auth/AuthPgDatabase") {}

export const makeAuthPgDatabaseLayer = (
	databaseUrl: string
): Layer.Layer<AuthPgDatabase> =>
	Layer.effect(
		AuthPgDatabase,
		Effect.gen(function*() {
			const pool = yield* Effect.acquireRelease(
				Effect.sync(() => new Pool({ connectionString: databaseUrl })),
				(activePool) =>
					Effect.promise(() => activePool.end()).pipe(Effect.ignore)
			)
			return drizzle({ client: pool })
		})
	)

export const AuthPgDatabaseLive: Layer.Layer<AuthPgDatabase, never, ServerEnv> =
	Layer.unwrap(
		Effect.gen(function*() {
			const env = yield* ServerEnv
			return makeAuthPgDatabaseLayer(env.DATABASE_URL)
		})
	)
