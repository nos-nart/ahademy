import { Context, Effect, Layer, Schema } from "effect"
import { ENV } from "varlock/env"

export const AppEnvSchema = Schema.Literals([
	"development",
	"staging",
	"preview",
	"production",
	"test"
])
export type AppEnv = typeof AppEnvSchema.Type

export const NodeEnvSchema = Schema.Literals([
	"development",
	"production",
	"test"
])
export type NodeEnv = typeof NodeEnvSchema.Type

export const ServerEnvSchema = Schema.Struct({
	APP_ENV: AppEnvSchema,
	NODE_ENV: NodeEnvSchema,
	PORT: Schema.Number,
	HOST: Schema.NonEmptyString,
	DATABASE_URL: Schema.NonEmptyString,
	BETTER_AUTH_SECRET: Schema.String.check(Schema.isMinLength(32)),
	BETTER_AUTH_URL: Schema.NonEmptyString,
	CORS_ORIGIN: Schema.NonEmptyString,
	R2_BUCKET_NAME: Schema.NonEmptyString,
	R2_PUBLIC_URL: Schema.NonEmptyString
})
export type ServerEnvShape = typeof ServerEnvSchema.Type

export class InvalidEnvConfigError extends Schema.TaggedError<InvalidEnvConfigError>()(
	"InvalidEnvConfigError",
	{
		message: Schema.String
	}
) {}

const normalizePort = (rawPort: unknown): unknown => {
	if (typeof rawPort === "number") {
		return rawPort
	}
	if (typeof rawPort === "string" && rawPort.trim().length > 0) {
		const parsed = Number(rawPort)
		if (Number.isFinite(parsed)) {
			return parsed
		}
	}
	return rawPort
}

export const decodeServerEnv = (
	raw: Record<string, unknown>
): Effect.Effect<ServerEnvShape, InvalidEnvConfigError> =>
	Schema.decodeUnknownEffect(ServerEnvSchema)({
		...raw,
		PORT: normalizePort(raw.PORT)
	}).pipe(
		Effect.mapError(
			(error) =>
				new InvalidEnvConfigError({
					message: String(error)
				})
		)
	)

const readRawVarlockServerEnv = (): Record<string, unknown> => {
	const varlockRecord = ENV as Record<string, unknown>
	return {
		APP_ENV: varlockRecord.APP_ENV,
		NODE_ENV: varlockRecord.NODE_ENV,
		PORT: varlockRecord.PORT,
		HOST: varlockRecord.HOST,
		DATABASE_URL: varlockRecord.DATABASE_URL,
		BETTER_AUTH_SECRET: varlockRecord.BETTER_AUTH_SECRET,
		BETTER_AUTH_URL: varlockRecord.BETTER_AUTH_URL,
		CORS_ORIGIN: varlockRecord.CORS_ORIGIN,
		R2_BUCKET_NAME: varlockRecord.R2_BUCKET_NAME,
		R2_PUBLIC_URL: varlockRecord.R2_PUBLIC_URL
	}
}

export class ServerEnv extends Context.Service<ServerEnv, ServerEnvShape>()(
	"@ahademy/env/ServerEnv"
) {}

export const makeServerEnvLayer = (
	raw: Record<string, unknown>
): Layer.Layer<ServerEnv, InvalidEnvConfigError> =>
	Layer.effect(ServerEnv, decodeServerEnv(raw))

export const ServerEnvLive: Layer.Layer<ServerEnv, InvalidEnvConfigError> =
	Layer.effect(
		ServerEnv,
		Effect.suspend(() => decodeServerEnv(readRawVarlockServerEnv()))
	)
