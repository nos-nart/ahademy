import { adopt } from "alchemy/AdoptPolicy"
import * as Cloudflare from "alchemy/Cloudflare"
import * as RemovalPolicy from "alchemy/RemovalPolicy"
import * as Effect from "effect/Effect"
import { AhademyDeploymentConfig } from "./deployment-config"

export const ContentPacksBucket = Effect.gen(function* () {
	const { bucketName, isProd } = yield* AhademyDeploymentConfig
	return yield* Cloudflare.R2.Bucket("ContentPacksBucket", {
		name: bucketName,
		...(isProd ? {} : { forceDestroy: true })
	}).pipe(adopt(true), RemovalPolicy.retain(isProd))
})
