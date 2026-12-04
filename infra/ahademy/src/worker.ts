import { assertProductionAuthSecret } from "@ahademy/auth"
import {
	createAhademyEdgeFetchEffect,
	type R2BucketLike,
	toDefinedR2HttpMetadata
} from "@ahademy/server"
import * as Alchemy from "alchemy"
import * as Cloudflare from "alchemy/Cloudflare"
import * as Drizzle from "alchemy/Drizzle/Postgres"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import * as Redacted from "effect/Redacted"
import * as AhademyDb from "./db"
import {
	AhademyDeploymentConfig,
	parseCommaSeparatedOrigins,
	readOptionalBooleanConfig,
	readOptionalIntConfig,
	readOptionalRedactedConfig,
	readOptionalTrimmedConfig
} from "./deployment-config"
import * as AhademyStorage from "./storage"

const GeneratedAuthSecret = Alchemy.makeRandom("AhademyBetterAuthSecret", {
	bytes: 32
})

const adaptAlchemyR2Bucket = (
	r2: Cloudflare.R2.ReadWriteBucketClient,
	runtimeContext: Alchemy.BaseRuntimeContext
): R2BucketLike => {
	const readRaw = r2.raw.pipe(Effect.provideService(Alchemy.RuntimeContext, runtimeContext))
	return {
		get: async (key) => {
			const rawBucket = await Effect.runPromise(readRaw)
			return rawBucket.get(key)
		},
		put: async (key, value, options) => {
			const rawBucket = await Effect.runPromise(readRaw)
			if (options?.httpMetadata !== undefined) {
				await rawBucket.put(key, value, {
					httpMetadata: toDefinedR2HttpMetadata(options.httpMetadata)
				})
				return
			}
			await rawBucket.put(key, value)
		},
		delete: async (key) => {
			const rawBucket = await Effect.runPromise(readRaw)
			await rawBucket.delete(key)
		}
	}
}

export class AhademyWorker extends Cloudflare.Worker<AhademyWorker, {}>()("AhademyWorker") {}

export const layer = AhademyWorker.make(
	AhademyDeploymentConfig.pipe(
		Effect.map(({ workerName, domain }) => ({
			name: workerName,
			main: import.meta.filename,
			compatibility: {
				date: "2026-04-01",
				flags: ["nodejs_compat"]
			},
			assets: {
				directory: "../../apps/web/dist",
				notFoundHandling: "single-page-application" as const,
				runWorkerFirst: ["/api/*", "/rpc", "/health"]
			},
			...(domain !== undefined ? { domain, workersDev: false } : {})
		})),
		Effect.orDie
	),
	Effect.gen(function* () {
		const workerUrlAccessor = yield* Cloudflare.Worker.URL
		const hyperdrive = yield* Cloudflare.Hyperdrive.Connect(yield* AhademyDb.AhademyHyperdrive)
		// Named statements collide behind Hyperdrive transaction pooling
		// (Effect-TS/effect#8320); use unnamed statements.
		const databaseClient = yield* Drizzle.Postgres(hyperdrive.connectionString, undefined, {
			prepare: false
		})
		const r2Client = yield* Cloudflare.R2.ReadWriteBucket(yield* AhademyStorage.ContentPacksBucket)

		const extraCorsOrigins = parseCommaSeparatedOrigins(
			yield* readOptionalTrimmedConfig("AHADEMY_EXTRA_CORS_ORIGINS")
		)
		const configuredAuthSecret = yield* readOptionalRedactedConfig("BETTER_AUTH_SECRET")
		const alchemyRuntimeContext: Alchemy.BaseRuntimeContext = yield* Cloudflare.Worker

		let getBetterAuthSecret: Effect.Effect<string>
		if (configuredAuthSecret !== undefined) {
			const trimmedSecret = Redacted.value(configuredAuthSecret).trim()
			assertProductionAuthSecret("production", trimmedSecret)
			getBetterAuthSecret = Effect.succeed(trimmedSecret)
		} else {
			const generatedAuthSecretOutput = yield* GeneratedAuthSecret
			const generatedAuthSecretAccessor = yield* generatedAuthSecretOutput
			getBetterAuthSecret = generatedAuthSecretAccessor.pipe(
				Effect.map((secret) => Redacted.value(secret)),
				Effect.provideService(Alchemy.RuntimeContext, alchemyRuntimeContext)
			)
		}

		const googleClientId = yield* readOptionalTrimmedConfig("GOOGLE_CLIENT_ID")
		const googleClientSecret = yield* readOptionalRedactedConfig("GOOGLE_CLIENT_SECRET")
		const facebookClientId = yield* readOptionalTrimmedConfig("FACEBOOK_CLIENT_ID")
		const facebookClientSecret = yield* readOptionalRedactedConfig("FACEBOOK_CLIENT_SECRET")
		const emailFrom = yield* readOptionalTrimmedConfig("EMAIL_FROM")
		const smtpHost = yield* readOptionalTrimmedConfig("SMTP_HOST")
		const smtpPort = yield* readOptionalIntConfig("SMTP_PORT")
		const smtpUser = yield* readOptionalTrimmedConfig("SMTP_USER")
		const smtpPass = yield* readOptionalRedactedConfig("SMTP_PASS")
		const smtpSecure = yield* readOptionalBooleanConfig("SMTP_SECURE")

		const getPublicUrl = workerUrlAccessor.pipe(
			Effect.provideService(Alchemy.RuntimeContext, alchemyRuntimeContext)
		)
		const getDatabaseUrl = hyperdrive.connectionString.pipe(
			Effect.map((url) => Redacted.value(url)),
			Effect.provideService(Alchemy.RuntimeContext, alchemyRuntimeContext)
		)

		const fetch = yield* createAhademyEdgeFetchEffect({
			databaseClient,
			r2Bucket: adaptAlchemyR2Bucket(r2Client, alchemyRuntimeContext),
			getPublicUrl,
			getDatabaseUrl,
			getBetterAuthSecret,
			extraCorsOrigins,
			mailConfig: {
				NODE_ENV: "production",
				EMAIL_FROM: emailFrom,
				SMTP_HOST: smtpHost,
				SMTP_PORT: smtpPort,
				SMTP_USER: smtpUser,
				SMTP_PASS: smtpPass !== undefined ? Redacted.value(smtpPass) : undefined,
				SMTP_SECURE: smtpSecure
			},
			socialCredentials: {
				GOOGLE_CLIENT_ID: googleClientId,
				GOOGLE_CLIENT_SECRET:
					googleClientSecret !== undefined ? Redacted.value(googleClientSecret) : undefined,
				FACEBOOK_CLIENT_ID: facebookClientId,
				FACEBOOK_CLIENT_SECRET:
					facebookClientSecret !== undefined ? Redacted.value(facebookClientSecret) : undefined
			}
		})

		return { fetch }
	}).pipe(
		Effect.provide(
			Layer.mergeAll(Cloudflare.Hyperdrive.ConnectBinding, Cloudflare.R2.ReadWriteBucketBinding)
		)
	)
)

export default layer
