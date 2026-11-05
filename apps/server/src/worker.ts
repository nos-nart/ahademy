import { type AuthConfig, makeAuth } from "@ahademy/auth"
import { AhademyRpcs } from "@ahademy/domain"
import { Layer } from "effect"
import { HttpRouter, HttpServer } from "effect/http"
import { RpcSerialization, RpcServer } from "effect/rpc"
import {
	AdminRpcHandlersLive,
	makeSharedCurriculumAndAdminStoreLayers
} from "./admin-service"
import {
	CommunityRpcHandlersLive,
	makeInMemoryCommunityStoreLayer
} from "./community-service"
import { CurriculumRpcHandlersLive } from "./curriculum-service"
import {
	ExamRpcHandlersLive,
	makeInMemoryExamAndProgressLayer,
	ProgressRpcHandlersLive
} from "./exam-service"
import { paraglideMiddleware } from "./paraglide/server"

export interface AhademyWorkerOptions {
	readonly authConfig?: AuthConfig | undefined
}

const DEFAULT_WORKER_AUTH_CONFIG: AuthConfig = {
	BETTER_AUTH_URL: "http://localhost:3000",
	BETTER_AUTH_SECRET: "ahademy-development-secret-at-least-32-characters",
	CORS_ORIGIN: "http://localhost:3001,http://localhost:5173",
	NODE_ENV: "development"
}

export const makeDefaultRpcHandlersLayer = () => {
	const sharedCurriculumAdminStoreLayer =
		makeSharedCurriculumAndAdminStoreLayers()
	const curriculumLayer = CurriculumRpcHandlersLive.pipe(
		Layer.provide(sharedCurriculumAdminStoreLayer)
	)
	const examAndProgressStoreLayer = makeInMemoryExamAndProgressLayer()
	const examLayer = ExamRpcHandlersLive.pipe(
		Layer.provide(examAndProgressStoreLayer)
	)
	const progressLayer = ProgressRpcHandlersLive.pipe(
		Layer.provide(examAndProgressStoreLayer)
	)
	const communityLayer = CommunityRpcHandlersLive.pipe(
		Layer.provide(makeInMemoryCommunityStoreLayer())
	)
	const adminLayer = AdminRpcHandlersLive.pipe(
		Layer.provide(sharedCurriculumAdminStoreLayer)
	)

	return Layer.mergeAll(
		curriculumLayer,
		examLayer,
		progressLayer,
		communityLayer,
		adminLayer
	)
}

export const makeAhademyRpcRouterLayer = (
	handlersLayer = makeDefaultRpcHandlersLayer()
) =>
	RpcServer.layerHttp({
		group: AhademyRpcs,
		path: "/rpc",
		protocol: "http"
	}).pipe(
		Layer.provide(handlersLayer),
		Layer.provide(RpcSerialization.layerNdjson),
		Layer.provide(HttpServer.layerServices)
	)

export interface AhademyWorkerHandler {
	readonly fetch: (request: Request) => Promise<Response>
	readonly dispose: () => Promise<void>
}

export const makeAhademyWorkerHandler = (
	options: AhademyWorkerOptions = {}
): AhademyWorkerHandler => {
	const auth = makeAuth(options.authConfig ?? DEFAULT_WORKER_AUTH_CONFIG)
	const rpcWebHandler = HttpRouter.toWebHandler(makeAhademyRpcRouterLayer(), {
		disableLogger: true
	})

	return {
		fetch: async (request: Request): Promise<Response> => {
			const url = new URL(request.url)
			if (request.method === "GET" && url.pathname === "/health") {
				return new Response(
					JSON.stringify({
						status: "ok",
						service: "@ahademy/server"
					}),
					{
						status: 200,
						headers: {
							"content-type": "application/json"
						}
					}
				)
			}

			if (url.pathname.startsWith("/api/auth")) {
				return auth.handler(request)
			}

			return rpcWebHandler.handler(request)
		},
		dispose: () => rpcWebHandler.dispose()
	}
}

let defaultWorkerHandler: AhademyWorkerHandler | undefined

export default {
	fetch(req: Request): Promise<Response> {
		const handler = (defaultWorkerHandler ??= makeAhademyWorkerHandler())
		return paraglideMiddleware(req, () => handler.fetch(req))
	}
}
