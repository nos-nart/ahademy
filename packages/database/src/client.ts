import {
	r2KeyForAsset,
	r2KeyForConceptPack,
	r2KeyForExamPack
} from "@ahademy/domain"
import { ServerEnv } from "@ahademy/env/server"
import * as PgClient from "@effect/sql-pg/PgClient"
import * as PgDrizzle from "drizzle-orm/effect-postgres"
import { Context, Effect, Layer, Redacted } from "effect"
import type { SqlError as SqlErrorNamespace } from "effect/sql"

export type SqlError = SqlErrorNamespace.SqlError

export type AhademyDrizzleDatabase = PgDrizzle.EffectPgDatabase & {
	readonly $client: PgClient.PgClient
}

export class DatabaseClient extends Context.Service<
	DatabaseClient,
	AhademyDrizzleDatabase
>()("@ahademy/database/DatabaseClient") {}

export interface DatabaseClientPoolOptions {
	/**
	 * Disable named prepared statements behind Cloudflare Hyperdrive / PgBouncer
	 * transaction pooling (Effect-TS/effect#8320). Defaults to `false`.
	 */
	readonly prepare?: boolean | undefined
	readonly maxConnections?: number | undefined
}

export const makePgClientLayerFromUrl = (
	databaseUrl: string,
	options?: DatabaseClientPoolOptions | undefined
): Layer.Layer<PgClient.PgClient, SqlError> =>
	PgClient.layer({
		url: Redacted.make(databaseUrl),
		prepare: options?.prepare ?? false,
		...(options?.maxConnections !== undefined
			? { maxConnections: options.maxConnections }
			: {})
	})

export const DatabaseClientFromPgLive: Layer.Layer<
	DatabaseClient,
	never,
	PgClient.PgClient
> = Layer.effect(DatabaseClient, PgDrizzle.makeWithDefaults())

export const makeDatabaseClientLayer = (
	databaseUrl: string,
	options?: DatabaseClientPoolOptions | undefined
): Layer.Layer<DatabaseClient, SqlError> =>
	DatabaseClientFromPgLive.pipe(
		Layer.provide(makePgClientLayerFromUrl(databaseUrl, options))
	)

export const DatabaseClientLive: Layer.Layer<
	DatabaseClient,
	SqlError,
	ServerEnv
> = Layer.unwrap(
	Effect.gen(function*() {
		const env = yield* ServerEnv
		return makeDatabaseClientLayer(env.DATABASE_URL)
	})
)

export { r2KeyForAsset, r2KeyForConceptPack, r2KeyForExamPack }
