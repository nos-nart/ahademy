import {
	type AuthUserActor,
	isActorCurrentlyBanned,
	requireAdminActor
} from "@ahademy/auth"
import {
	type ForbiddenAdminError,
	UnauthorizedError,
	UserBannedError
} from "@ahademy/domain"
import { Context, Effect, Layer, Option } from "effect"

export type CurrentAuthActorState =
	| {
			readonly _tag: "DirectStoreCall"
	  }
	| {
			readonly _tag: "VerifiedSession"
			readonly actor: Option.Option<AuthUserActor>
	  }

export const CurrentAuthActor = Context.Reference<CurrentAuthActorState>(
	"@ahademy/server/CurrentAuthActor",
	{
		defaultValue: () => ({ _tag: "DirectStoreCall" })
	}
)

export interface RpcSessionAuthenticator {
	readonly resolveSessionActor: (
		headers: Headers
	) => Effect.Effect<Option.Option<AuthUserActor>>
}

export class RpcSessionAuth extends Context.Service<
	RpcSessionAuth,
	RpcSessionAuthenticator
>()("@ahademy/server/RpcSessionAuth") {}

export const makeRpcSessionAuthLayer = (
	resolveSessionActor: (
		headers: Headers
	) => Effect.Effect<Option.Option<AuthUserActor>>
): Layer.Layer<RpcSessionAuth> =>
	Layer.sync(RpcSessionAuth, () =>
		RpcSessionAuth.of({
			resolveSessionActor
		})
	)

const RFC7230_HEADER_NAME_REGEX = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/

export const isValidHttpHeaderName = (name: string): boolean =>
	RFC7230_HEADER_NAME_REGEX.test(name)

const isValidHttpHeaderValue = (value: string): boolean =>
	!/[\r\n\0]/.test(value)

export const toWebHeadersFromRpcHeaders = (
	rpcHeaders: Readonly<Record<string, string>>
): Headers => {
	const webHeaders = new Headers()
	for (const [key, value] of Object.entries(rpcHeaders)) {
		if (isValidHttpHeaderName(key) && isValidHttpHeaderValue(value)) {
			webHeaders.set(key, value)
		}
	}
	return webHeaders
}

export const requireVerifiedRpcAdminActor = (
	sessionAuth: RpcSessionAuthenticator,
	rpcHeaders: Readonly<Record<string, string>>
): Effect.Effect<AuthUserActor, ForbiddenAdminError | UserBannedError> =>
	Effect.gen(function*() {
		const actorOpt = yield* sessionAuth.resolveSessionActor(
			toWebHeadersFromRpcHeaders(rpcHeaders)
		)
		return yield* requireAdminActor(Option.getOrUndefined(actorOpt))
	})

export const requireVerifiedRpcUserActor = (
	sessionAuth: RpcSessionAuthenticator,
	rpcHeaders: Readonly<Record<string, string>>
): Effect.Effect<AuthUserActor, UnauthorizedError | UserBannedError> =>
	Effect.gen(function*() {
		const actorOpt = yield* sessionAuth.resolveSessionActor(
			toWebHeadersFromRpcHeaders(rpcHeaders)
		)
		if (Option.isNone(actorOpt)) {
			return yield* new UnauthorizedError({
				message: "Authentication required"
			})
		}
		const actor = actorOpt.value
		if (isActorCurrentlyBanned(actor)) {
			return yield* new UserBannedError({
				userId: actor.id,
				banReason: actor.banReason ?? "Account is banned"
			})
		}
		return actor
	})
