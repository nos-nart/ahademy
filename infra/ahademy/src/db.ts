import * as Cloudflare from "alchemy/Cloudflare"
import * as Planetscale from "alchemy/Planetscale"
import * as RemovalPolicy from "alchemy/RemovalPolicy"
import * as Effect from "effect/Effect"
import {
	AHADEMY_DEFAULT_HYPERDRIVE_CONNECTION_LIMIT,
	AhademyDeploymentConfig
} from "./deployment-config"

// Point PlanetScale directly at checked-in Drizzle SQL migrations because
// alchemy@2.0.0-beta.80's Drizzle.Schema cannot diff drizzle-kit rc.5 v9 diff snapshots.
const AHADEMY_POSTGRES_MIGRATIONS = {
	dir: "../../packages/database/migrations",
	table: "ahademy_migrations"
} as const

export const AhademyPostgresDatabase = Effect.gen(function* () {
	const config = yield* AhademyDeploymentConfig

	const database =
		config.databaseMode === "shared-database"
			? yield* Planetscale.PostgresDatabase("AhademyPostgresDatabase", {
					name: config.databaseName,
					...(config.planetscaleRegion !== undefined
						? { region: { slug: config.planetscaleRegion } }
						: {}),
					clusterSize: config.planetscaleClusterSize,
					...(config.planetscaleReplicas !== undefined
						? { replicas: config.planetscaleReplicas }
						: {}),
					migrations: AHADEMY_POSTGRES_MIGRATIONS
				}).pipe(RemovalPolicy.retain())
			: yield* Planetscale.PostgresDatabase.ref("AhademyPostgresDatabase", {
					stage: "prod"
				})

	const branch =
		config.databaseMode === "stage-branch"
			? yield* Planetscale.PostgresBranch("AhademyPostgresBranch", {
					database,
					migrations: AHADEMY_POSTGRES_MIGRATIONS
				})
			: undefined

	const runtimeRole = yield* Planetscale.PostgresRole("AhademyPostgresRuntimeRole", {
		database,
		...(branch !== undefined ? { branch } : {}),
		inheritedRoles: ["pg_read_all_data", "pg_write_all_data"]
	})

	return {
		branch,
		database,
		runtimeRole
	}
})

export const AhademyHyperdrive = Effect.gen(function* () {
	const { runtimeRole } = yield* AhademyPostgresDatabase
	return yield* Cloudflare.Hyperdrive.Connection("AhademyHyperdrive", {
		origin: runtimeRole.origin,
		caching: {
			disabled: true
		},
		originConnectionLimit: AHADEMY_DEFAULT_HYPERDRIVE_CONNECTION_LIMIT
	})
})
