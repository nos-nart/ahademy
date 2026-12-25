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

const DEVELOPMENT_FALLBACK_AUTH_SECRET_VALUE =
	"ahademy-development-secret-at-least-32-characters"

export const NonEmptyTrimmedEnvString = Schema.String.check(
	Schema.makeFilter(
		(value) =>
			value.trim().length > 0 || "Expected a non-empty environment string"
	)
)

const PortSchema = Schema.Int.check(
	Schema.isBetween({ minimum: 0, maximum: 65535 })
)

const SmtpPortSchema = Schema.Int.check(
	Schema.isBetween({ minimum: 1, maximum: 65535 })
)

export const ServerEnvSchema = Schema.Struct({
	APP_ENV: AppEnvSchema,
	NODE_ENV: NodeEnvSchema,
	PORT: PortSchema,
	HOST: NonEmptyTrimmedEnvString,
	DATABASE_URL: NonEmptyTrimmedEnvString,
	BETTER_AUTH_SECRET: Schema.String.check(
		Schema.makeFilter(
			(value) =>
				value.trim().length >= 32 ||
				"BETTER_AUTH_SECRET must contain at least 32 non-whitespace characters"
		)
	),
	BETTER_AUTH_URL: NonEmptyTrimmedEnvString,
	CORS_ORIGIN: NonEmptyTrimmedEnvString,
	R2_BUCKET_NAME: NonEmptyTrimmedEnvString,
	R2_PUBLIC_URL: NonEmptyTrimmedEnvString,
	WEB_ORIGIN: Schema.optional(NonEmptyTrimmedEnvString),
	GOOGLE_CLIENT_ID: Schema.optional(NonEmptyTrimmedEnvString),
	GOOGLE_CLIENT_SECRET: Schema.optional(NonEmptyTrimmedEnvString),
	FACEBOOK_CLIENT_ID: Schema.optional(NonEmptyTrimmedEnvString),
	FACEBOOK_CLIENT_SECRET: Schema.optional(NonEmptyTrimmedEnvString),
	EMAIL_FROM: Schema.optional(NonEmptyTrimmedEnvString),
	SMTP_HOST: Schema.optional(NonEmptyTrimmedEnvString),
	SMTP_PORT: Schema.optional(SmtpPortSchema),
	SMTP_USER: Schema.optional(NonEmptyTrimmedEnvString),
	SMTP_PASS: Schema.optional(NonEmptyTrimmedEnvString),
	SMTP_SECURE: Schema.optional(Schema.Boolean)
}).check(
	Schema.makeFilter(
		(env) =>
			(env.NODE_ENV !== "production" && env.APP_ENV !== "production") ||
			env.BETTER_AUTH_SECRET.trim() !== DEVELOPMENT_FALLBACK_AUTH_SECRET_VALUE ||
			"BETTER_AUTH_SECRET must not use the development fallback secret in production"
	)
)
export type ServerEnvShape = typeof ServerEnvSchema.Type

export class InvalidEnvConfigError extends Schema.TaggedError<InvalidEnvConfigError>()(
	"InvalidEnvConfigError",
	{
		message: Schema.String
	}
) {}

export const normalizeOptionalNonEmptyString = (
	rawValue: string | null | undefined
): string | undefined => {
	if (rawValue === undefined || rawValue === null) {
		return undefined
	}
	const trimmed = rawValue.trim()
	return trimmed.length > 0 ? trimmed : undefined
}

export const parseOptionalEnvInt = (
	rawValue: number | string | null | undefined,
	options?: { readonly min?: number | undefined; readonly max?: number | undefined }
): number | undefined => {
	if (rawValue === undefined || rawValue === null) {
		return undefined
	}
	if (typeof rawValue === "string" && rawValue.trim().length === 0) {
		return undefined
	}
	const parsed = typeof rawValue === "number" ? rawValue : Number(rawValue)
	if (!Number.isSafeInteger(parsed)) {
		return undefined
	}
	if (options?.min !== undefined && parsed < options.min) {
		return undefined
	}
	if (options?.max !== undefined && parsed > options.max) {
		return undefined
	}
	return parsed
}

export const parseOptionalEnvBoolean = (
	rawValue: boolean | string | null | undefined
): boolean | undefined => {
	if (rawValue === undefined || rawValue === null) {
		return undefined
	}
	if (typeof rawValue === "boolean") {
		return rawValue
	}
	const trimmed = rawValue.trim().toLowerCase()
	if (trimmed === "true" || trimmed === "1") {
		return true
	}
	if (trimmed === "false" || trimmed === "0") {
		return false
	}
	return undefined
}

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

const normalizeOptionalEnvString = (rawValue: unknown): unknown => {
	if (rawValue === undefined || rawValue === null) {
		return undefined
	}
	if (typeof rawValue === "string") {
		return normalizeOptionalNonEmptyString(rawValue)
	}
	return rawValue
}

const normalizeOptionalPort = (rawPort: unknown): unknown => {
	const normalized = normalizeOptionalEnvString(rawPort)
	if (normalized === undefined) {
		return undefined
	}
	return normalizePort(normalized)
}

const normalizeOptionalBoolean = (rawValue: unknown): unknown => {
	if (rawValue === undefined || rawValue === null) {
		return undefined
	}
	if (typeof rawValue === "boolean") {
		return rawValue
	}
	if (typeof rawValue === "string") {
		if (rawValue.trim().length === 0) {
			return undefined
		}
		const parsed = parseOptionalEnvBoolean(rawValue)
		if (parsed !== undefined) {
			return parsed
		}
	}
	return rawValue
}

export const decodeServerEnv = (
	raw: Record<string, unknown>
): Effect.Effect<ServerEnvShape, InvalidEnvConfigError> =>
	Schema.decodeUnknownEffect(ServerEnvSchema)({
		...raw,
		PORT: normalizePort(raw.PORT),
		WEB_ORIGIN: normalizeOptionalEnvString(raw.WEB_ORIGIN),
		GOOGLE_CLIENT_ID: normalizeOptionalEnvString(raw.GOOGLE_CLIENT_ID),
		GOOGLE_CLIENT_SECRET: normalizeOptionalEnvString(raw.GOOGLE_CLIENT_SECRET),
		FACEBOOK_CLIENT_ID: normalizeOptionalEnvString(raw.FACEBOOK_CLIENT_ID),
		FACEBOOK_CLIENT_SECRET: normalizeOptionalEnvString(
			raw.FACEBOOK_CLIENT_SECRET
		),
		EMAIL_FROM: normalizeOptionalEnvString(raw.EMAIL_FROM),
		SMTP_HOST: normalizeOptionalEnvString(raw.SMTP_HOST),
		SMTP_PORT: normalizeOptionalPort(raw.SMTP_PORT),
		SMTP_USER: normalizeOptionalEnvString(raw.SMTP_USER),
		SMTP_PASS: normalizeOptionalEnvString(raw.SMTP_PASS),
		SMTP_SECURE: normalizeOptionalBoolean(raw.SMTP_SECURE)
	}).pipe(
		Effect.mapError(
			(error) =>
				new InvalidEnvConfigError({
					message: String(error)
				})
		)
	)

export const readOptionalVarlockKey = (
	record: Record<string, unknown>,
	key: string
): unknown => {
	try {
		return record[key]
	} catch {
		return undefined
	}
}

export const readRawServerEnvFromVarlockProxy = (
	varlockRecord: Record<string, unknown>
): Record<string, unknown> => ({
	APP_ENV: readOptionalVarlockKey(varlockRecord, "APP_ENV"),
	NODE_ENV: readOptionalVarlockKey(varlockRecord, "NODE_ENV"),
	PORT: readOptionalVarlockKey(varlockRecord, "PORT"),
	HOST: readOptionalVarlockKey(varlockRecord, "HOST"),
	DATABASE_URL: readOptionalVarlockKey(varlockRecord, "DATABASE_URL"),
	BETTER_AUTH_SECRET: readOptionalVarlockKey(varlockRecord, "BETTER_AUTH_SECRET"),
	BETTER_AUTH_URL: readOptionalVarlockKey(varlockRecord, "BETTER_AUTH_URL"),
	CORS_ORIGIN: readOptionalVarlockKey(varlockRecord, "CORS_ORIGIN"),
	R2_BUCKET_NAME: readOptionalVarlockKey(varlockRecord, "R2_BUCKET_NAME"),
	R2_PUBLIC_URL: readOptionalVarlockKey(varlockRecord, "R2_PUBLIC_URL"),
	WEB_ORIGIN: readOptionalVarlockKey(varlockRecord, "WEB_ORIGIN"),
	GOOGLE_CLIENT_ID: readOptionalVarlockKey(varlockRecord, "GOOGLE_CLIENT_ID"),
	GOOGLE_CLIENT_SECRET: readOptionalVarlockKey(
		varlockRecord,
		"GOOGLE_CLIENT_SECRET"
	),
	FACEBOOK_CLIENT_ID: readOptionalVarlockKey(varlockRecord, "FACEBOOK_CLIENT_ID"),
	FACEBOOK_CLIENT_SECRET: readOptionalVarlockKey(
		varlockRecord,
		"FACEBOOK_CLIENT_SECRET"
	),
	EMAIL_FROM: readOptionalVarlockKey(varlockRecord, "EMAIL_FROM"),
	SMTP_HOST: readOptionalVarlockKey(varlockRecord, "SMTP_HOST"),
	SMTP_PORT: readOptionalVarlockKey(varlockRecord, "SMTP_PORT"),
	SMTP_USER: readOptionalVarlockKey(varlockRecord, "SMTP_USER"),
	SMTP_PASS: readOptionalVarlockKey(varlockRecord, "SMTP_PASS"),
	SMTP_SECURE: readOptionalVarlockKey(varlockRecord, "SMTP_SECURE")
})

const readRawVarlockServerEnv = (): Record<string, unknown> =>
	readRawServerEnvFromVarlockProxy(ENV as Record<string, unknown>)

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
