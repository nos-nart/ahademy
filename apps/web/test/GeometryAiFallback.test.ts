// @vitest-environment jsdom
import {
	ByokProviderServiceLive,
	makeMath3DPreset,
	makeMathGeometryPreset,
	projectMathGeometry2DToSvg,
	StorageService
} from "@ahademy/domain"
import { fakeText } from "@tanstack/ai/testing"
import { render } from "@testing-library/react"
import { Effect, Layer } from "effect"
import { HttpClient, HttpClientResponse } from "effect/http"
import { createElement } from "react"
import { describe, expect, it } from "vite-plus/test"
import { WhiteboardCanvas } from "../src/domains/curriculum/study-studio/WhiteboardCanvas"
import {
	createInMemoryByokSessionStorageAdapter,
	getProviderBaseUrlStorageKey,
	getProviderKeyStorageKey
} from "../src/shared/byok-storage"
import { generateGeometryFromPrompt } from "../src/shared/geometry-ai"
import { makeProviderConfigServiceLive } from "../src/shared/provider-config-service-live"

function makeInMemoryStorageLayer(initialEntries: ReadonlyArray<readonly [string, string]>) {
	const store = new Map<string, string>(initialEntries)
	return Layer.sync(StorageService, () =>
		StorageService.of({
			getItem: (key) => Effect.sync(() => store.get(key) ?? null),
			setItem: (key, value) =>
				Effect.sync(() => {
					store.set(key, value)
				}),
			removeItem: (key) =>
				Effect.sync(() => {
					store.delete(key)
				})
		})
	)
}

function makeHttpRuntimeLayer(input: {
	readonly storageEntries: ReadonlyArray<readonly [string, string]>
	readonly onRequest: (request: Parameters<Parameters<typeof HttpClient.make>[0]>[0]) => Response
}) {
	const storageLayer = makeInMemoryStorageLayer(input.storageEntries)
	const sessionAdapter = createInMemoryByokSessionStorageAdapter()
	const providerConfigLayer = makeProviderConfigServiceLive(sessionAdapter).pipe(
		Layer.provide(storageLayer)
	)
	const httpClientLayer = Layer.succeed(
		HttpClient.HttpClient,
		HttpClient.make((request) =>
			Effect.succeed(HttpClientResponse.fromWeb(request, input.onRequest(request)))
		)
	)
	const byokServiceLayer = ByokProviderServiceLive.pipe(Layer.provide(httpClientLayer))
	return Layer.mergeAll(storageLayer, providerConfigLayer, byokServiceLayer)
}

function makeFakeAdapterForText(responseText: string) {
	const adapter = fakeText({ model: "fake-geometry-model" })
	adapter.setResponses([{ text: responseText }])
	return adapter
}

describe("generateGeometryFromPrompt", () => {
	it("returns currentSpec unchanged when prompt is empty or whitespace", async () => {
		const initial2D = makeMathGeometryPreset("right_triangle")
		expect(await generateGeometryFromPrompt("", initial2D)).toBe(initial2D)
		expect(await generateGeometryFromPrompt("   \n\t  ", initial2D)).toBe(initial2D)

		const initial3D = makeMath3DPreset("pyramid_sabcd")
		expect(await generateGeometryFromPrompt("  ", initial3D)).toBe(initial3D)
	})

	it("uses generateLocalGeometryFromPrompt offline for circle_inscribed, cone, and pyramid_sabcd with midpoint M", async () => {
		const base2D = makeMathGeometryPreset("right_triangle")
		const circleResult = await generateGeometryFromPrompt(
			"Draw an inscribed angle on a circle",
			base2D
		)
		expect(circleResult._tag).toBe("math-geometry")
		if (circleResult._tag === "math-geometry") {
			expect(circleResult.preset).toBe("circle_inscribed")
			expect((circleResult.circles ?? []).length).toBeGreaterThan(0)
		}

		const coneResult = await generateGeometryFromPrompt("Hình nón có đường cao SO", base2D)
		expect(coneResult._tag).toBe("math-3d")
		if (coneResult._tag === "math-3d") {
			expect(coneResult.preset).toBe("cone")
			expect(coneResult.heights?.length ?? 0).toBeGreaterThan(0)
		}

		const pyramidResult = await generateGeometryFromPrompt(
			"Hình chóp S.ABCD, SA vuông góc đáy, M trung điểm SC",
			base2D
		)
		expect(pyramidResult._tag).toBe("math-3d")
		if (pyramidResult._tag === "math-3d") {
			expect(pyramidResult.preset).toBe("pyramid_sabcd")
			const vertexM = pyramidResult.vertices.find((v) => v.id === "M")
			expect(vertexM).toBeDefined()
			expect(vertexM?.constraint).toEqual({
				_tag: "midpoint",
				aId: "S",
				bId: "C"
			})
			expect(pyramidResult.heights).toContainEqual({
				apexId: "S",
				footId: "A",
				label: "h"
			})
		}
	})

	it("does not treat unconfigured local providers as active when no key or custom endpoint is saved", async () => {
		const base = makeMathGeometryPreset("right_triangle")
		let httpCalled = false
		const runtimeLayer = makeHttpRuntimeLayer({
			storageEntries: [],
			onRequest: () => {
				httpCalled = true
				return new Response("unexpected call", { status: 500 })
			}
		})

		const result = await generateGeometryFromPrompt("Hình nón có đường cao SO", base, {
			runtimeLayer
		})
		expect(httpCalled).toBe(false)
		expect(result._tag).toBe("math-3d")
		if (result._tag === "math-3d") {
			expect(result.preset).toBe("cone")
		}
	})

	it("extracts and applies fenced DSL and TikZ returned by a @tanstack/ai fakeText adapter", async () => {
		const base2D = makeMathGeometryPreset("right_triangle")

		const dslResponse = [
			"Here is the triangle:",
			"```math-geometry",
			"point P 90 220 pos=bottom-left",
			"point Q 310 220 pos=bottom-right",
			"point R 200 70 pos=top",
			"seg P Q label=a",
			"seg Q R",
			"seg R P",
			'angle Q P R arc label="60^\\circ"',
			"```"
		].join("\n")

		const dslResult = await generateGeometryFromPrompt(
			"Draw triangle PQR with 60 degree angle",
			base2D,
			{ adapter: makeFakeAdapterForText(dslResponse) }
		)
		expect(dslResult._tag).toBe("math-geometry")
		if (dslResult._tag === "math-geometry") {
			expect(dslResult.points.map((pt) => pt.id)).toEqual(["P", "Q", "R"])
			expect(dslResult.angles?.[0]?.label).toBe("60^\\circ")
		}

		const tikzResponse = [
			"```math-geometry",
			"\\begin{tikzpicture}",
			"\\coordinate (A) at (0,0);",
			"\\coordinate (B) at (4,0);",
			"\\coordinate (C) at (2,3);",
			"\\tkzDefMidPoint(B,C)\\tkzGetPoint{M}",
			"\\draw (A) -- (B) -- (C) -- cycle;",
			"\\draw[dashed] (A) -- (M);",
			"\\end{tikzpicture}",
			"```"
		].join("\n")

		const tikzResult = await generateGeometryFromPrompt("Triangle ABC with median AM", base2D, {
			adapter: makeFakeAdapterForText(tikzResponse)
		})
		expect(tikzResult._tag).toBe("math-geometry")
		if (tikzResult._tag === "math-geometry") {
			expect(tikzResult.points.map((pt) => pt.id)).toEqual(["A", "B", "C", "M"])
			expect(tikzResult.points.find((pt) => pt.id === "M")?.constraint).toEqual({
				_tag: "midpoint",
				aId: "B",
				bId: "C"
			})
		}
	})

	it("routes active BYOK providers through ByokProviderServiceLive + HttpClient and falls back on error or unparseable reply", async () => {
		const base2D = makeMathGeometryPreset("right_triangle")

		const okLayer = makeHttpRuntimeLayer({
			storageEntries: [[getProviderKeyStorageKey("openai"), "sk-test-http-client-key"]],
			onRequest: () =>
				new Response(
					JSON.stringify({
						choices: [
							{
								message: {
									content: [
										"```math-3d",
										"3d azimuth=35 elevation=24",
										"vertex S 0 0 3",
										"vertex A -1 -1 0",
										"vertex B 1 -1 0",
										"vertex C 0 1 0",
										"edge S A solid",
										"edge S B solid",
										"edge S C solid",
										"```"
									].join("\n")
								}
							}
						]
					}),
					{
						status: 200,
						headers: { "Content-Type": "application/json" }
					}
				)
		})

		const httpResult = await generateGeometryFromPrompt("Draw tetrahedron SABC", base2D, {
			runtimeLayer: okLayer
		})
		expect(httpResult._tag).toBe("math-3d")
		if (httpResult._tag === "math-3d") {
			expect(httpResult.vertices.map((v) => v.id)).toEqual(["S", "A", "B", "C"])
		}

		const ollamaLayer = makeHttpRuntimeLayer({
			storageEntries: [[getProviderBaseUrlStorageKey("ollama"), "http://localhost:11434/v1"]],
			onRequest: () =>
				new Response(
					JSON.stringify({
						choices: [
							{
								message: {
									content: [
										"```math-geometry",
										"point X 80 210",
										"point Y 300 210",
										"seg X Y",
										"```"
									].join("\n")
								}
							}
						]
					}),
					{
						status: 200,
						headers: { "Content-Type": "application/json" }
					}
				)
		})
		const ollamaResult = await generateGeometryFromPrompt("Draw segment XY", base2D, {
			runtimeLayer: ollamaLayer
		})
		expect(ollamaResult._tag).toBe("math-geometry")
		if (ollamaResult._tag === "math-geometry") {
			expect(ollamaResult.points.map((pt) => pt.id)).toEqual(["X", "Y"])
		}

		const fallbackAfterUnparseable = await generateGeometryFromPrompt(
			"Hình nón có đường cao SO",
			base2D,
			{ adapter: makeFakeAdapterForText("Sorry, I cannot draw that right now.") }
		)
		expect(fallbackAfterUnparseable._tag).toBe("math-3d")
		if (fallbackAfterUnparseable._tag === "math-3d") {
			expect(fallbackAfterUnparseable.preset).toBe("cone")
		}

		const failingLayer = makeHttpRuntimeLayer({
			storageEntries: [[getProviderKeyStorageKey("openai"), "sk-test-failing-key"]],
			onRequest: () => new Response("Upstream failure", { status: 503 })
		})
		const fallbackAfterError = await generateGeometryFromPrompt(
			"Draw an inscribed angle on a circle",
			base2D,
			{ runtimeLayer: failingLayer }
		)
		expect(fallbackAfterError._tag).toBe("math-geometry")
		if (fallbackAfterError._tag === "math-geometry") {
			expect(fallbackAfterError.preset).toBe("circle_inscribed")
		}
	})
})

describe("WhiteboardCanvas geometry label formatting", () => {
	it("formats 2D and 3D point, circle, segment, angle, vertex, and height LaTeX labels cleanly", () => {
		const noop = () => {}
		const { container } = render(
			createElement(WhiteboardCanvas, {
				background: "none",
				surface: "canvas",
				onPointerDown: noop,
				onPointerMove: noop,
				onPointerUp: noop,
				elements: [
					{
						id: "geom-2d-labels",
						type: "geometry",
						x: 20,
						y: 20,
						width: 400,
						height: 280,
						angle: 0,
						stroke: "ink",
						fill: "none",
						fillStyle: "solid",
						strokeWidth: 2,
						strokeStyle: "solid",
						roughness: 0,
						edges: "sharp",
						opacity: 100,
						seed: 1,
						spec: {
							_tag: "math-geometry",
							preset: "custom",
							points: [
								{ id: "A1", x: 90, y: 220, label: "A_1", showDot: true },
								{ id: "B", x: 300, y: 220, label: "B", showDot: true },
								{ id: "C", x: 180, y: 80, label: "C", showDot: true }
							],
							segments: [
								{
									id: "s_ab",
									from: "A1",
									to: "B",
									style: "solid",
									label: "a\\sqrt{3}"
								}
							],
							circles: [
								{
									id: "c_1",
									centerId: "A1",
									radius: 40,
									style: "solid",
									label: "(C_1)"
								}
							],
							angles: [
								{
									id: "ang_1",
									vertexId: "A1",
									fromId: "B",
									toId: "C",
									kind: "arc",
									label: "60^\\circ"
								}
							]
						}
					},
					{
						id: "geom-3d-labels",
						type: "geometry",
						x: 450,
						y: 20,
						width: 320,
						height: 240,
						angle: 0,
						stroke: "ink",
						fill: "none",
						fillStyle: "solid",
						strokeWidth: 2,
						strokeStyle: "solid",
						roughness: 0,
						edges: "sharp",
						opacity: 100,
						seed: 2,
						spec: {
							_tag: "math-3d",
							preset: "custom",
							cameraAzimuthDeg: 35,
							cameraElevationDeg: 24,
							vertices: [
								{ id: "S", position: [0, 0, 2], labelLatex: "S" },
								{ id: "A1", position: [0, 0, 0], labelLatex: "A_1" },
								{ id: "B1", position: [1, 0, 0], labelLatex: "B_1" }
							],
							edges: [
								{ from: "S", to: "A1", style: "dashed" },
								{ from: "S", to: "B1", style: "solid" },
								{ from: "A1", to: "B1", style: "solid" }
							],
							heights: [
								{
									apexId: "S",
									footId: "A1",
									label: "a\\sqrt{3}"
								}
							],
							angles: [
								{
									vertexId: "B1",
									fromId: "S",
									toId: "A1",
									label: "45^\\circ"
								}
							]
						}
					}
				]
			})
		)

		const textContents = Array.from(container.querySelectorAll("svg text")).map(
			(node) => node.textContent ?? ""
		)
		expect(textContents).toContain("A₁")
		expect(textContents).toContain("a√3")
		expect(textContents).toContain("60°")
		expect(textContents).toContain("(C₁)")
		expect(textContents).toContain("B₁")
		expect(textContents).toContain("45°")
		expect(textContents.some((text) => text.includes("\\sqrt") || text.includes("\\circ"))).toBe(
			false
		)
	})

	it("fits overflowing 2D geometry bounds including negative minX/minY inside WhiteboardCanvas", () => {
		const baseRt = makeMathGeometryPreset("right_triangle")
		const overflowingSpec = {
			...baseRt,
			circles: [{ id: "c_ac", centerId: "A", throughPointId: "C", style: "solid" as const }]
		}
		const proj = projectMathGeometry2DToSvg(overflowingSpec)
		const noop = () => {}
		const { container } = render(
			createElement(WhiteboardCanvas, {
				background: "none",
				surface: "canvas",
				onPointerDown: noop,
				onPointerMove: noop,
				onPointerUp: noop,
				elements: [
					{
						id: "geom-overflow",
						type: "geometry",
						x: 50,
						y: 60,
						width: 300,
						height: 210,
						angle: 0,
						stroke: "blue",
						fill: "none",
						fillStyle: "solid",
						strokeWidth: 2,
						strokeStyle: "solid",
						roughness: 0,
						edges: "sharp",
						opacity: 100,
						seed: 3,
						spec: overflowingSpec
					}
				]
			})
		)
		const group = container.querySelector<SVGGElement>('[data-whiteboard-geometry="math-geometry"]')
		expect(group).not.toBeNull()
		expect(group?.getAttribute("transform")).toContain(
			`translate(${-proj.bounds.minX} ${-proj.bounds.minY})`
		)
		const hitRect = group?.querySelector("rect")
		expect(hitRect?.getAttribute("x")).toBe(String(proj.bounds.minX))
		expect(hitRect?.getAttribute("y")).toBe(String(proj.bounds.minY))
		expect(hitRect?.getAttribute("width")).toBe(String(proj.bounds.width))
		expect(hitRect?.getAttribute("height")).toBe(String(proj.bounds.height))
	})
})
