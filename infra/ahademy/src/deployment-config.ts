import { normalizeOrigin } from "@ahademy/auth"
import * as Alchemy from "alchemy"
import * as Config from "effect/Config"
import * as ConfigProvider from "effect/ConfigProvider"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Redacted from "effect/Redacted"

export type AhademyDatabaseMode = "shared-database" | "stage-branch"

export const AHADEMY_DEFAULT_DATABASE_NAME = "ahademy"
export const AHADEMY_DEFAULT_CLUSTER_SIZE = "PS_5"
export const AHADEMY_DEFAULT_HYPERDRIVE_CONNECTION_LIMIT = 20

export const ahademyStageSlug = (stage: string): string => {
	const slug = stage
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
	return slug.length > 0 ? slug : "dev"
}

export const ahademyDatabaseMode = (stage: string): AhademyDatabaseMode =>
	stage === "prod" ? "shared-database" : "stage-branch"

export const ahademyWorkerName = (stage: string): string =>
	stage === "prod" ? "ahademy" : `ahademy-${ahademyStageSlug(stage)}`

export const ahademyBucketName = (stage: string): string =>
	stage === "prod" ? "ahademy-packs" : `ahademy-packs-${ahademyStageSlug(stage)}`

export const normalizeOptionalDomain = (raw: string | undefined): string | undefined => {
	if (raw === undefined) {
		return undefined
	}
	const trimmed = raw
		.trim()
		.replace(/^https?:\/\//i, "")
		.replace(/\/+$/, "")
		.toLowerCase()
	return trimmed.length > 0 ? trimmed : undefined
}

export const resolveStageDomain = (
	stage: string,
	rawDomain: string | undefined
): string | undefined => (stage === "prod" ? normalizeOptionalDomain(rawDomain) : undefined)

export const parseCommaSeparatedOrigins = (raw: string | undefined): ReadonlyArray<string> => {
	if (raw === undefined) {
		return []
	}
	return raw
		.split(",")
		.map((entry) => normalizeOrigin(entry))
		.filter((entry): entry is string => entry !== undefined)
}

export const readOptionalTrimmedConfig = (name: string) =>
	Config.option(Config.String(name)).pipe(
		Effect.map((opt) =>
			Option.getOrUndefined(
				Option.filter(
					Option.map(opt, (value) => value.trim()),
					(value) => value.length > 0
				)
			)
		)
	)

export const readOptionalRedactedConfig = (name: string) =>
	Config.option(Config.Redacted(name)).pipe(
		Effect.map((opt) =>
			Option.getOrUndefined(Option.filter(opt, (value) => Redacted.value(value).trim().length > 0))
		)
	)

// Secrets.DotEnv preserves empty KEY= lines as "", which causes Config.Int and
// Config.Boolean to fail decoding unless blank strings are filtered first.
export const readOptionalIntConfig = (name: string) =>
	readOptionalTrimmedConfig(name).pipe(
		Effect.flatMap((raw) =>
			raw === undefined
				? Effect.succeed(undefined)
				: Config.Int(name).pipe(
						Effect.provideService(
							ConfigProvider.ConfigProvider,
							ConfigProvider.fromEnv({ env: { [name]: raw } })
						)
					)
		)
	)

export const readOptionalBooleanConfig = (name: string) =>
	readOptionalTrimmedConfig(name).pipe(
		Effect.flatMap((raw) =>
			raw === undefined
				? Effect.succeed(undefined)
				: Config.Boolean(name).pipe(
						Effect.provideService(
							ConfigProvider.ConfigProvider,
							ConfigProvider.fromEnv({ env: { [name]: raw.toLowerCase() } })
						)
					)
		)
	)

export const AhademyDeploymentConfig = Effect.gen(function* () {
	const { stage } = yield* Alchemy.Stack
	const stageSlug = ahademyStageSlug(stage)
	const databaseMode = ahademyDatabaseMode(stage)
	const isProd = stage === "prod"

	const rawDomain = yield* readOptionalTrimmedConfig("AHADEMY_DOMAIN")
	const domain = resolveStageDomain(stage, rawDomain)

	const databaseName =
		(yield* readOptionalTrimmedConfig("AHADEMY_DATABASE_NAME")) ?? AHADEMY_DEFAULT_DATABASE_NAME
	const planetscaleRegion = yield* readOptionalTrimmedConfig("PLANETSCALE_REGION")
	const planetscaleClusterSize =
		(yield* readOptionalTrimmedConfig("PLANETSCALE_CLUSTER_SIZE")) ?? AHADEMY_DEFAULT_CLUSTER_SIZE
	const planetscaleReplicas = yield* readOptionalIntConfig("PLANETSCALE_REPLICAS")

	return {
		stage,
		stageSlug,
		isProd,
		databaseMode,
		workerName: ahademyWorkerName(stage),
		bucketName: ahademyBucketName(stage),
		databaseName,
		planetscaleRegion,
		planetscaleClusterSize,
		planetscaleReplicas,
		domain
	}
})
