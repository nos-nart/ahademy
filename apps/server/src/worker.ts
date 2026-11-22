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
import { makeInMemoryScheduleStoreLayer } from "./domains/schedule/in-memory-schedule-store"
import { ScheduleRpcHandlersLive } from "./domains/schedule/schedule-store"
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
	const scheduleLayer = ScheduleRpcHandlersLive.pipe(
		Layer.provide(makeInMemoryScheduleStoreLayer())
	)

	return Layer.mergeAll(
		curriculumLayer,
		examLayer,
		progressLayer,
		communityLayer,
		adminLayer,
		scheduleLayer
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
		}).pipe(Layer.provide([handlersLayer, RpcSerialization.layerNdjson]))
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

export interface AhademyWorkerEnv {
	readonly BETTER_AUTH_URL?: string | undefined
	readonly BETTER_AUTH_SECRET?: string | undefined
	readonly CORS_ORIGIN?: string | undefined
	readonly NODE_ENV?: "development" | "production" | "test" | undefined
}

const resolveWorkerAuthConfig = (
	env?: AhademyWorkerEnv | undefined
): AuthConfig => ({
	BETTER_AUTH_URL:
		env?.BETTER_AUTH_URL !== undefined && env.BETTER_AUTH_URL.trim().length > 0
			? env.BETTER_AUTH_URL
			: DEFAULT_WORKER_AUTH_CONFIG.BETTER_AUTH_URL,
	BETTER_AUTH_SECRET:
		env?.BETTER_AUTH_SECRET !== undefined &&
		env.BETTER_AUTH_SECRET.trim().length >= 32
			? env.BETTER_AUTH_SECRET
			: DEFAULT_WORKER_AUTH_CONFIG.BETTER_AUTH_SECRET,
	CORS_ORIGIN:
		env?.CORS_ORIGIN !== undefined && env.CORS_ORIGIN.trim().length > 0
			? env.CORS_ORIGIN
			: DEFAULT_WORKER_AUTH_CONFIG.CORS_ORIGIN,
	NODE_ENV: env?.NODE_ENV ?? DEFAULT_WORKER_AUTH_CONFIG.NODE_ENV
})

let defaultWorkerHandler: AhademyWorkerHandler | undefined
let defaultWorkerConfigKey: string | undefined

export default {
	fetch(req: Request, env?: AhademyWorkerEnv): Promise<Response> {
		const resolvedConfig = resolveWorkerAuthConfig(env)
		const configKey = `${resolvedConfig.BETTER_AUTH_URL}|${resolvedConfig.CORS_ORIGIN}|${resolvedConfig.NODE_ENV}|${resolvedConfig.BETTER_AUTH_SECRET}`
		if (
			defaultWorkerHandler === undefined ||
			defaultWorkerConfigKey !== configKey
		) {
			defaultWorkerHandler = makeAhademyWorkerHandler({
				authConfig: resolvedConfig
			})
			defaultWorkerConfigKey = configKey
		}
		const activeHandler = defaultWorkerHandler
		return paraglideMiddleware(req, () => activeHandler.fetch(req))
	}
}
