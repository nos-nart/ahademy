import type { ConceptId, ExamId } from "@ahademy/domain"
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

export const makePgClientLayerFromUrl = (
	databaseUrl: string
): Layer.Layer<PgClient.PgClient, SqlError> =>
	PgClient.layer({
		url: Redacted.make(databaseUrl)
	})

export const DatabaseClientFromPgLive: Layer.Layer<
	DatabaseClient,
	never,
	PgClient.PgClient
> = Layer.effect(DatabaseClient, PgDrizzle.makeWithDefaults())

export const makeDatabaseClientLayer = (
	databaseUrl: string
): Layer.Layer<DatabaseClient, SqlError> =>
	DatabaseClientFromPgLive.pipe(
		Layer.provide(makePgClientLayerFromUrl(databaseUrl))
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

export const r2KeyForConceptPack = (
	conceptId: ConceptId,
	version: number
): string => `concepts/${conceptId}/v${version}.json`

export const r2KeyForExamPack = (examId: ExamId, version: number): string =>
	`exams/${examId}/v${version}.json`

export const r2KeyForAsset = (hash: string, extension: string): string =>
	`assets/${hash}.${extension.replace(/^\./, "")}`
