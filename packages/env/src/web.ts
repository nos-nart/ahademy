import { Context, Effect, Layer, Schema } from "effect"
import { ENV } from "varlock/env"
import {
	AppEnvSchema,
	InvalidEnvConfigError,
	NodeEnvSchema,
	NonEmptyTrimmedEnvString,
	readOptionalVarlockKey
} from "./server"

export const WebEnvSchema = Schema.Struct({
	APP_ENV: AppEnvSchema,
	NODE_ENV: NodeEnvSchema,
	VITE_SERVER_URL: NonEmptyTrimmedEnvString,
	VITE_WEB_URL: NonEmptyTrimmedEnvString
})
export type WebEnvShape = typeof WebEnvSchema.Type

export const decodeWebEnv = (
	raw: Record<string, unknown>
): Effect.Effect<WebEnvShape, InvalidEnvConfigError> =>
	Schema.decodeUnknownEffect(WebEnvSchema)(raw).pipe(
		Effect.mapError(
			(error) =>
				new InvalidEnvConfigError({
					message: String(error)
				})
		)
	)

const readRawVarlockWebEnv = (): Record<string, unknown> => {
	const varlockRecord = ENV as Record<string, unknown>
	return {
		APP_ENV: readOptionalVarlockKey(varlockRecord, "APP_ENV"),
		NODE_ENV: readOptionalVarlockKey(varlockRecord, "NODE_ENV"),
		VITE_SERVER_URL: readOptionalVarlockKey(varlockRecord, "VITE_SERVER_URL"),
		VITE_WEB_URL: readOptionalVarlockKey(varlockRecord, "VITE_WEB_URL")
	}
}

export class WebEnv extends Context.Service<WebEnv, WebEnvShape>()(
	"@ahademy/env/WebEnv"
) {}

export const makeWebEnvLayer = (
	raw: Record<string, unknown>
): Layer.Layer<WebEnv, InvalidEnvConfigError> =>
	Layer.effect(WebEnv, decodeWebEnv(raw))

export const WebEnvLive: Layer.Layer<WebEnv, InvalidEnvConfigError> =
	Layer.effect(
		WebEnv,
		Effect.suspend(() => decodeWebEnv(readRawVarlockWebEnv()))
	)
