import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { makeAhademyWorkerHandler } from "../src/worker"

describe("Cloudflare Worker HTTP entrypoint", () => {
	it.effect("responds to GET /health with service status", () =>
		Effect.gen(function*() {
			const worker = makeAhademyWorkerHandler()
			const response = yield* Effect.promise(() =>
				worker.fetch(new Request("http://localhost:3000/health"))
			)
			expect(response.status).toBe(200)
			const body = (yield* Effect.promise(() => response.json())) as {
				readonly status: string
				readonly service: string
			}
			expect(body).toEqual({
				status: "ok",
				service: "@ahademy/server"
			})
			yield* Effect.promise(() => worker.dispose())
		})
	)

	it.effect("routes /api/auth/ok to Better Auth handler", () =>
		Effect.gen(function*() {
			const worker = makeAhademyWorkerHandler()
			const response = yield* Effect.promise(() =>
				worker.fetch(new Request("http://localhost:3000/api/auth/ok"))
			)
			expect(response.status).toBe(200)
			yield* Effect.promise(() => worker.dispose())
		})
	)
})
