import { type AuthConfig, makeAuth } from "@ahademy/auth"
import { AhademyRpcs } from "@ahademy/domain"
import { Layer } from "effect"
import { HttpRouter, HttpServer, HttpServerResponse } from "effect/http"
import { RpcSerialization, RpcServer } from "effect/rpc"
import { AdminRpcHandlersLive } from "./domains/admin/admin-store"
import { makeSharedCurriculumAndAdminStoreLayers } from "./domains/admin/curriculum-admin-layers"
import { CommunityRpcHandlersLive } from "./domains/community/community-store"
import { makeInMemoryCommunityStoreLayer } from "./domains/community/in-memory-community-store"
import { CurriculumRpcHandlersLive } from "./domains/curriculum/curriculum-store"
import { ExamRpcHandlersLive } from "./domains/exam/exam-store"
import { makeInMemoryExamAndProgressLayer } from "./domains/exam/in-memory-exam-progress-layer"
import { ProgressRpcHandlersLive } from "./domains/progress/progress-store"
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

export const HealthHttpRouteLayer = HttpRouter.add(
	"GET",
	"/health",
	HttpServerResponse.json({
		status: "ok",
		service: "@ahademy/server"
	})
)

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
	Layer.mergeAll(
		HealthHttpRouteLayer,
		RpcServer.layerHttp({
			group: AhademyRpcs,
			path: "/rpc",
			protocol: "http"
		}).pipe(
			Layer.provide(handlersLayer),
			Layer.provide(RpcSerialization.layerNdjson)
		)
	).pipe(Layer.provide(HttpServer.layerServices))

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
