import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import workerDefault, { makeAhademyWorkerHandler } from "../src/worker"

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

	it.effect("serves POST /rpc for AhademyRpcs over NDJSON HTTP protocol", () =>
		Effect.gen(function*() {
			const worker = makeAhademyWorkerHandler()
			const rpcPayload = `${JSON.stringify({
				_tag: "Request",
				id: "1",
				tag: "SearchConcepts",
				payload: { query: "" },
				headers: []
			})}\n`
			const response = yield* Effect.promise(() =>
				worker.fetch(
					new Request("http://localhost:3000/rpc", {
						method: "POST",
						headers: {
							"content-type": "application/ndjson"
						},
						body: rpcPayload
					})
				)
			)
			expect(response.status).toBe(200)
			const text = yield* Effect.promise(() => response.text())
			expect(text).toContain("chem-10-mol-mass")
			expect(text).toContain("chem-11-chemical-equilibrium")

			const listPacksPayload = `${JSON.stringify({
				_tag: "Request",
				id: "2",
				tag: "ListConceptPacks",
				payload: {
					stage: undefined,
					gradeOrTrack: undefined,
					subject: "chemistry"
				},
				headers: []
			})}\n`
			const listPacksResp = yield* Effect.promise(() =>
				worker.fetch(
					new Request("http://localhost:3000/rpc", {
						method: "POST",
						headers: {
							"content-type": "application/ndjson"
						},
						body: listPacksPayload
					})
				)
			)
			expect(listPacksResp.status).toBe(200)
			const listPacksText = yield* Effect.promise(() => listPacksResp.text())
			expect(listPacksText).toContain("chem-11-chemical-equilibrium")
			expect(listPacksText).toContain("eli5Block")
			yield* Effect.promise(() => worker.dispose())
		})
	)

	it.effect("runs default worker fetch through paraglideMiddleware", () =>
		Effect.gen(function*() {
			const response = yield* Effect.promise(() =>
				workerDefault.fetch(new Request("http://localhost:3000/health"))
			)
			expect(response.status).toBe(200)
		})
	)
})
