import { type AuthUserActor, requireAdminActor } from "@ahademy/auth"
import type { ForbiddenAdminError, UserBannedError } from "@ahademy/domain"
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

export const toWebHeadersFromRpcHeaders = (
	rpcHeaders: Readonly<Record<string, string>>
): Headers => {
	const webHeaders = new Headers()
	for (const [key, value] of Object.entries(rpcHeaders)) {
		webHeaders.set(key, value)
	}
	return webHeaders
}

export const requireVerifiedRpcAdminActor = (
	rpcHeaders: Readonly<Record<string, string>>
): Effect.Effect<
	AuthUserActor,
	ForbiddenAdminError | UserBannedError,
	RpcSessionAuth
> =>
	Effect.gen(function*() {
		const sessionAuth = yield* RpcSessionAuth
		const actorOpt = yield* sessionAuth.resolveSessionActor(
			toWebHeadersFromRpcHeaders(rpcHeaders)
		)
		return yield* requireAdminActor(Option.getOrUndefined(actorOpt))
	})
