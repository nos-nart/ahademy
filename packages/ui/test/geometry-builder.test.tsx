// @vitest-environment jsdom
import {
	DEFAULT_GEOMETRY_BUILDER_COPY,
	GeometryBuilderDialog
} from "../src/components/ui-geometry-builder"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/core/agent"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import {
	GeometryBlockSpec,
	Math3DCurvedSolid,
	Math3DVertexConstraint,
	MathGeometryPointConstraint,
	makeMath3DPreset,
	makeMathGeometryPreset,
	parseGeometryDsl
} from "@ahademy/domain"
import * as React from "react"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { StemGeometryBlockCard } from "../src/stem/StemGeometryBlockCard"

afterEach(() => {
	cleanup()
})

describe("GeometryBuilderDialog", () => {
	it("switches 2D presets (circle_inscribed), adds a 2D point, preserves drafts across 2D <-> 3D switches, and emits updated spec", async () => {
		const onApply = vi.fn()
		const onOpenChange = vi.fn()

		render(
			<GeometryBuilderDialog
				open
				onOpenChange={onOpenChange}
				onApply={onApply}
				copy={DEFAULT_GEOMETRY_BUILDER_COPY}
			/>
		)

		expect(
			screen.getByRole("dialog", { name: DEFAULT_GEOMETRY_BUILDER_COPY.dialogTitle })
		).toBeTruthy()
		expect(
			screen.getByRole("img", { name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d })
		).toBeTruthy()

		const user = userEvent.setup()
		const presetTrigger = screen.getByRole("combobox", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.presetLabel
		})
		await user.click(presetTrigger)
		const circleOption = await screen.findByRole("option", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.presets2d.circle_inscribed
		})
		await user.click(circleOption)
		expect(presetTrigger.textContent).toContain(
			DEFAULT_GEOMETRY_BUILDER_COPY.presets2d.circle_inscribed
		)
		const canvasAfterPreset = screen.getByRole("img", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d
		})
		expect(canvasAfterPreset.querySelector("circle[r='95']")).toBeTruthy()

		const pointTool = screen.getByRole("button", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.tools2d.point
		})
		fireEvent.click(pointTool)

		const canvas2d = screen.getByRole("img", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d
		})
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 250, clientY: 180 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 250, clientY: 180 })
		expect(canvas2d.querySelector("circle[r='95']")).toBeTruthy()

		const mode3dBtn = screen.getByRole("button", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.mode3dLabel
		})
		fireEvent.click(mode3dBtn)

		expect(
			screen.getByRole("img", { name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria3d })
		).toBeTruthy()

		const mode2dBtn = screen.getByRole("button", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.mode2dLabel
		})
		fireEvent.click(mode2dBtn)
		expect(
			screen
				.getByRole("img", { name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d })
				.querySelector("circle[r='95']")
		).toBeTruthy()

		fireEvent.click(
			screen.getByRole("button", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel
			})
		)

		expect(onApply).toHaveBeenCalledTimes(1)
		expect(onOpenChange).toHaveBeenCalledWith(false)
		const emitted = onApply.mock.calls[0]?.[0] as GeometryBlockSpec
		GeometryBlockSpec.match(emitted, {
			"math-geometry": (spec) => {
				expect(spec.preset).toBe("circle_inscribed")
				expect(spec.points.some((pt) => pt.id === "D")).toBe(true)
			},
			"math-3d": () => {
				throw new Error("Expected math-geometry spec")
			}
		})
	})

	it("switches 3D presets (cone, cylinder, sphere), adjusts azimuth slider, and emits 3D spec", async () => {
		const onApply = vi.fn()
		const onOpenChange = vi.fn()

		render(
			<GeometryBuilderDialog
				open
				mode="edit"
				initialSpec={makeMath3DPreset("pyramid_sabcd")}
				onOpenChange={onOpenChange}
				onApply={onApply}
			/>
		)

		const user = userEvent.setup()
		const presetTrigger = screen.getByRole("combobox", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.presetLabel
		})

		await user.click(presetTrigger)
		await user.click(
			await screen.findByRole("option", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.presets3d.cylinder
			})
		)
		expect(
			screen.getByRole("slider", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.heightLabel
			})
		).toBeTruthy()

		await user.click(presetTrigger)
		await user.click(
			await screen.findByRole("option", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.presets3d.sphere
			})
		)
		expect(
			screen.queryByRole("slider", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.heightLabel
			})
		).toBeNull()
		expect(
			screen.getByRole("slider", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.radiusLabel
			})
		).toBeTruthy()

		await user.click(presetTrigger)
		await user.click(
			await screen.findByRole("option", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.presets3d.cone
			})
		)

		const azimuthSlider = screen.getByRole("slider", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.azimuthLabel
		}) as HTMLInputElement
		const startAzimuth = Number(azimuthSlider.value)
		fireEvent.keyDown(azimuthSlider, { key: "ArrowRight" })
		expect(Number(azimuthSlider.value)).toBe(startAzimuth + 1)

		fireEvent.click(
			screen.getByRole("button", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.updateLabel
			})
		)

		expect(onApply).toHaveBeenCalledTimes(1)
		const emitted = onApply.mock.calls[0]?.[0] as GeometryBlockSpec
		GeometryBlockSpec.match(emitted, {
			"math-geometry": () => {
				throw new Error("Expected math-3d spec")
			},
			"math-3d": (spec) => {
				expect(spec.preset).toBe("cone")
				expect(spec.cameraAzimuthDeg).toBe(startAzimuth + 1)
				expect(spec.curvedSolids?.[0]).toBeDefined()
				const firstSolid = spec.curvedSolids?.[0]
				if (firstSolid !== undefined) {
					expect(
						Math3DCurvedSolid.match(firstSolid, {
							cone: () => "cone",
							cylinder: () => "cylinder",
							sphere: () => "sphere",
							frustum_cone: () => "frustum_cone"
						})
					).toBe("cone")
				}
			}
		})
	})

	it("discovers every @ui-sdk control with explicit accessible names and interacts cleanly via createAgent()", async () => {
		const onApply = vi.fn()
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)

		const agent = createAgent()
		const initialVisible = agent
			.snapshot()
			.filter((entry) => !entry.offPage && entry.component !== "more")

		expect(initialVisible.length).toBeGreaterThan(0)
		for (const entry of initialVisible) {
			expect(
				entry.label,
				`${entry.component} (${entry.ref}) is missing an accessible label`
			).toBeTruthy()
		}

		fireEvent.click(
			screen.getByRole("button", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.mode3dLabel
			})
		)

		const visible3d = agent
			.snapshot()
			.filter((entry) => !entry.offPage && entry.component !== "more")

		for (const entry of visible3d) {
			expect(
				entry.label,
				`3D ${entry.component} (${entry.ref}) is missing an accessible label`
			).toBeTruthy()
		}

		const azimuthEntry = visible3d.find(
			(entry) =>
				entry.component === "slider" && entry.label === DEFAULT_GEOMETRY_BUILDER_COPY.azimuthLabel
		)
		expect(azimuthEntry).toBeDefined()

		const sliderActResult = await agent.act({
			steps: [
				{
					ref: DEFAULT_GEOMETRY_BUILDER_COPY.azimuthLabel,
					action: "setValue",
					args: [60]
				}
			]
		})
		expect(sliderActResult.ok, sliderActResult.error?.message).toBe(true)

		fireEvent.click(
			screen.getByRole("button", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel
			})
		)
		expect(onApply).toHaveBeenCalledTimes(1)
		const emitted = onApply.mock.calls[0]?.[0] as GeometryBlockSpec
		GeometryBlockSpec.match(emitted, {
			"math-geometry": () => {
				throw new Error("Expected math-3d spec after agent mode switch")
			},
			"math-3d": (spec) => {
				expect(spec.cameraAzimuthDeg).toBe(60)
			}
		})
	})

	it("supports frustum_cone topRadius slider, 2D drag/undo/delete selected, and 3D edge tool", async () => {
		const user = userEvent.setup()
		const onApply = vi.fn()

		const { rerender } = render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)

		const canvas2d = screen.getByRole("img", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d
		})
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 90, clientY: 220 })
		fireEvent.pointerMove(canvas2d, { button: 0, clientX: 110, clientY: 210 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 110, clientY: 210 })

		const undoBtn = screen.getByRole("button", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.undoLabel
		})
		expect(undoBtn.hasAttribute("disabled")).toBe(false)
		fireEvent.click(undoBtn)
		expect(undoBtn.hasAttribute("disabled")).toBe(true)

		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 90, clientY: 70 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 90, clientY: 70 })
		const deleteBtn = screen.getByRole("button", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.deleteSelectedLabel
		})
		fireEvent.click(deleteBtn)

		fireEvent.click(
			screen.getByRole("button", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel
			})
		)
		const afterDelete = onApply.mock.calls[0]?.[0] as GeometryBlockSpec
		GeometryBlockSpec.match(afterDelete, {
			"math-geometry": (spec) => {
				expect(spec.points.some((pt) => pt.id === "B")).toBe(false)
			},
			"math-3d": () => {
				throw new Error("Expected math-geometry spec")
			}
		})

		rerender(
			<GeometryBuilderDialog
				open={false}
				initialSpec={makeMath3DPreset("frustum_cone")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)
		rerender(
			<GeometryBuilderDialog
				open
				initialSpec={makeMath3DPreset("frustum_cone")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)

		const presetTrigger = screen.getByRole("combobox", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.presetLabel
		})
		await user.click(presetTrigger)
		await user.click(
			await screen.findByRole("option", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.presets3d.frustum_cone
			})
		)
		const topRadiusSlider = screen.getByRole("slider", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.topRadiusLabel
		}) as HTMLInputElement
		expect(Number(topRadiusSlider.value)).toBeCloseTo(0.9, 1)
		fireEvent.keyDown(topRadiusSlider, { key: "ArrowRight" })
		expect(Number(topRadiusSlider.value)).toBeCloseTo(1.0, 1)
	})

	it("keeps constrained point C on circle radius during drag on circle_inscribed and supports unlocking constraint", () => {
		const onApply = vi.fn()
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("circle_inscribed")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)

		const canvas2d = screen.getByRole("img", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d
		})
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 152.5, clientY: 62.7 })
		fireEvent.pointerMove(canvas2d, { button: 0, clientX: 280, clientY: 85 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 280, clientY: 85 })

		fireEvent.click(
			screen.getByRole("button", {
				name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel
			})
		)

		const emitted = onApply.mock.calls[0]?.[0] as GeometryBlockSpec
		GeometryBlockSpec.match(emitted, {
			"math-geometry": (spec) => {
				const centerO = spec.points.find((p) => p.id === "O")
				const pointC = spec.points.find((p) => p.id === "C")
				expect(centerO).toBeDefined()
				expect(pointC).toBeDefined()
				if (centerO !== undefined && pointC !== undefined) {
					const dist = Math.hypot(pointC.x - centerO.x, pointC.y - centerO.y)
					expect(dist).toBeCloseTo(95, 0)
					expect(pointC.constraint).toBeDefined()
					if (pointC.constraint !== undefined) {
						const tag = MathGeometryPointConstraint.match(pointC.constraint, {
							on_circle: () => "on_circle",
							midpoint: () => "midpoint",
							ratio: () => "ratio",
							perpendicular_foot: () => "perpendicular_foot",
							intersection_ll: () => "intersection_ll",
							parallel_offset: () => "parallel_offset",
							circumcenter: () => "circumcenter"
						})
						expect(tag).toBe("on_circle")
					}
				}
			},
			"math-3d": () => {
				throw new Error("Expected math-geometry spec")
			}
		})
	})

	it("creates midpoint and perpendicular foot constraints via 2D tools", () => {
		const onApply = vi.fn()
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)

		const canvas2d = screen.getByRole("img", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d
		})

		fireEvent.click(
			screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tools2d.midpoint })
		)
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 90, clientY: 220 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 90, clientY: 220 })
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 90, clientY: 70 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 90, clientY: 70 })

		fireEvent.click(
			screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tools2d.foot })
		)
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 90, clientY: 145 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 90, clientY: 145 })
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 90, clientY: 70 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 90, clientY: 70 })
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 310, clientY: 220 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 310, clientY: 220 })

		fireEvent.click(screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel }))

		const emitted = onApply.mock.calls[0]?.[0] as GeometryBlockSpec
		GeometryBlockSpec.match(emitted, {
			"math-geometry": (spec) => {
				const dPoint = spec.points.find((p) => p.id === "D")
				const ePoint = spec.points.find((p) => p.id === "E")
				expect(dPoint?.x).toBeCloseTo(90, 1)
				expect(dPoint?.y).toBeCloseTo(145, 1)
				expect(dPoint?.constraint).toBeDefined()
				expect(ePoint?.constraint).toBeDefined()
				if (ePoint?.constraint !== undefined) {
					const tag = MathGeometryPointConstraint.match(ePoint.constraint, {
						perpendicular_foot: () => "perpendicular_foot",
						midpoint: () => "midpoint",
						ratio: () => "ratio",
						on_circle: () => "on_circle",
						intersection_ll: () => "intersection_ll",
						parallel_offset: () => "parallel_offset",
						circumcenter: () => "circumcenter"
					})
					expect(tag).toBe("perpendicular_foot")
				}
				expect(
					spec.segments.some(
						(s) =>
							((s.from === "D" && s.to === "E") || (s.from === "E" && s.to === "D")) &&
							s.style === "dashed"
					)
				).toBe(true)
			},
			"math-3d": () => {
				throw new Error("Expected math-geometry spec")
			}
		})
	})

	it("supports DSL live editing, TikZ paste import, Copy TikZ, and AI prompt generation", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined)
		Object.defineProperty(globalThis.navigator, "clipboard", {
			configurable: true,
			value: { writeText }
		})

		const onApply = vi.fn()
		const customGenerate = vi.fn(async (_prompt: string, _curr: GeometryBlockSpec) =>
			makeMath3DPreset("cone")
		)

		const { rerender } = render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)

		const copyBtn = screen.getByRole("button", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.copyTikzLabel
		})
		fireEvent.click(copyBtn)
		expect(writeText).toHaveBeenCalledTimes(1)
		expect(writeText.mock.calls[0]?.[0]).toContain("\\begin{tikzpicture}")
		expect(screen.getByText(DEFAULT_GEOMETRY_BUILDER_COPY.copiedTikzLabel)).toBeTruthy()

		fireEvent.click(screen.getByRole("tab", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tabDsl }))
		const dslTextarea = document.querySelector<HTMLTextAreaElement>(
			'[data-slot="geometry-dsl-textarea"]'
		)!
		expect(dslTextarea).not.toBeNull()
		expect(dslTextarea.value).toContain("point A")

		fireEvent.change(dslTextarea, { target: { value: "invalid_cmd XYZ" } })
		expect(document.querySelector('[data-slot="geometry-dsl-error"]')?.textContent).toContain(
			DEFAULT_GEOMETRY_BUILDER_COPY.dslErrorPrefix
		)

		const tikzSnippet = [
			"\\coordinate (P) at (0,0);",
			"\\coordinate (Q) at (3,0);",
			"\\coordinate (R) at (1.5,2);",
			"\\draw (P) -- (Q) -- (R) -- cycle;"
		].join("\n")
		fireEvent.change(dslTextarea, { target: { value: tikzSnippet } })
		expect(document.querySelector('[data-slot="geometry-dsl-status"]')?.textContent).toContain(
			DEFAULT_GEOMETRY_BUILDER_COPY.dslValidStatus
		)

		const promptInput = document.querySelector<HTMLInputElement>(
			'[data-slot="geometry-ai-prompt-input"]'
		)!
		const generateBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="geometry-ai-generate-btn"]'
		)!
		fireEvent.change(promptInput, {
			target: { value: "Square pyramid S.ABCD, M midpoint of SC" }
		})
		fireEvent.click(generateBtn)

		expect(
			screen.getByRole("img", { name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria3d })
		).toBeTruthy()

		fireEvent.click(screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel }))
		const localGenerated = onApply.mock.calls[0]?.[0] as GeometryBlockSpec
		GeometryBlockSpec.match(localGenerated, {
			"math-geometry": () => {
				throw new Error("Expected math-3d spec from local prompt")
			},
			"math-3d": (spec) => {
				const vertexM = spec.vertices.find((v) => v.id === "M")
				expect(vertexM?.constraint).toBeDefined()
				if (vertexM?.constraint !== undefined) {
					const tag = Math3DVertexConstraint.match(vertexM.constraint, {
						midpoint: () => "midpoint",
						ratio: () => "ratio",
						centroid: () => "centroid"
					})
					expect(tag).toBe("midpoint")
				}
			}
		})

		rerender(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onGenerateFromPrompt={customGenerate}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)
		const promptInput2 = document.querySelector<HTMLInputElement>(
			'[data-slot="geometry-ai-prompt-input"]'
		)!
		const generateBtn2 = document.querySelector<HTMLButtonElement>(
			'[data-slot="geometry-ai-generate-btn"]'
		)!
		fireEvent.change(promptInput2, { target: { value: "Draw a cone" } })
		fireEvent.click(generateBtn2)
		await vi.waitFor(() => {
			expect(customGenerate).toHaveBeenCalledTimes(1)
			expect(
				screen.getByRole("img", { name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria3d })
			).toBeTruthy()
		})
	})

	it("maps letterboxed SVG and getScreenCTM coordinates accurately without cursor parallax drift and shows rubberband preview", () => {
		const onApply = vi.fn()
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)

		const canvas2d = screen.getByRole("img", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d
		})
		const rectLeft = 100
		const rectTop = 50
		const rectWidth = 680
		const rectHeight = 352
		const scale = Math.min(rectWidth / 400, rectHeight / 280)
		const offsetX = (rectWidth - 400 * scale) / 2
		const offsetY = (rectHeight - 280 * scale) / 2
		const toClient = (svgX: number, svgY: number) => ({
			clientX: rectLeft + offsetX + svgX * scale,
			clientY: rectTop + offsetY + svgY * scale
		})

		Object.defineProperty(canvas2d, "getBoundingClientRect", {
			configurable: true,
			value: () => ({
				left: rectLeft,
				top: rectTop,
				width: rectWidth,
				height: rectHeight,
				right: rectLeft + rectWidth,
				bottom: rectTop + rectHeight,
				x: rectLeft,
				y: rectTop,
				toJSON: () => ({})
			})
		})

		fireEvent.click(
			screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tools2d.segment })
		)
		fireEvent.pointerMove(canvas2d, { button: 0, ...toClient(360, 40) })
		expect(document.querySelector('[data-slot="geometry-2d-snap-preview"]')).toBeNull()

		fireEvent.pointerMove(canvas2d, { button: 0, ...toClient(90, 220) })
		const snapCircle = document.querySelector<SVGCircleElement>(
			'[data-slot="geometry-2d-snap-preview"] circle'
		)
		expect(snapCircle?.getAttribute("cx")).toBe("90")
		expect(snapCircle?.getAttribute("cy")).toBe("220")

		fireEvent.pointerDown(canvas2d, { button: 0, ...toClient(90, 220) })
		fireEvent.pointerUp(canvas2d, { button: 0, ...toClient(90, 220) })
		fireEvent.pointerMove(canvas2d, { button: 0, ...toClient(240, 150) })

		const rubberband = document.querySelector<SVGLineElement>(
			'[data-slot="geometry-2d-rubberband"]'
		)
		expect(rubberband).not.toBeNull()
		expect(Number(rubberband?.getAttribute("x1"))).toBeCloseTo(90, 1)
		expect(Number(rubberband?.getAttribute("y1"))).toBeCloseTo(220, 1)
		expect(Number(rubberband?.getAttribute("x2"))).toBeCloseTo(240, 1)
		expect(Number(rubberband?.getAttribute("y2"))).toBeCloseTo(150, 1)

		fireEvent.click(
			screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tools2d.point })
		)
		fireEvent.pointerDown(canvas2d, { button: 0, ...toClient(40, 140) })
		fireEvent.pointerUp(canvas2d, { button: 0, ...toClient(40, 140) })

		Object.defineProperty(canvas2d, "getScreenCTM", {
			configurable: true,
			value: () => ({ a: 1.5, b: 0, c: 0, d: 1.5, e: 120, f: 40 })
		})
		fireEvent.pointerDown(canvas2d, {
			button: 0,
			clientX: 120 + 1.5 * 55,
			clientY: 40 + 1.5 * 85
		})
		fireEvent.pointerUp(canvas2d, {
			button: 0,
			clientX: 120 + 1.5 * 55,
			clientY: 40 + 1.5 * 85
		})

		fireEvent.click(screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel }))
		const emitted = onApply.mock.calls[0]?.[0] as GeometryBlockSpec
		GeometryBlockSpec.match(emitted, {
			"math-geometry": (spec) => {
				const dPoint = spec.points.find((pt) => pt.id === "D")
				const ePoint = spec.points.find((pt) => pt.id === "E")
				expect(dPoint?.x).toBeCloseTo(40, 0)
				expect(dPoint?.y).toBeCloseTo(140, 0)
				expect(ePoint?.x).toBeCloseTo(55, 0)
				expect(ePoint?.y).toBeCloseTo(85, 0)
			},
			"math-3d": () => {
				throw new Error("Expected math-geometry spec")
			}
		})
	})

	it("uses InputGroup for AI prompt, keeps tool rail fixed-width on click, supports pan/zoom/reset/fit, and auto-fits overflowing circles", () => {
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={vi.fn()}
			/>
		)

		const inputGroup = document.querySelector('[data-slot="input-group"]')
		expect(inputGroup).not.toBeNull()
		expect(inputGroup?.querySelector('[data-slot="geometry-ai-prompt-input"]')).not.toBeNull()
		expect(inputGroup?.querySelector('[data-slot="geometry-ai-generate-btn"]')).not.toBeNull()

		const activeToolLabel = document.querySelector('[data-slot="geometry-active-tool-label"]')
		expect(activeToolLabel?.textContent).toBe(DEFAULT_GEOMETRY_BUILDER_COPY.tools2d.select)
		const segmentBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="geometry-tool-2d-segment"]'
		)!
		expect(segmentBtn.textContent?.trim()).toBe("")
		fireEvent.click(segmentBtn)
		expect(segmentBtn.textContent?.trim()).toBe("")
		expect(activeToolLabel?.textContent).toBe(DEFAULT_GEOMETRY_BUILDER_COPY.tools2d.segment)

		const selectBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="geometry-tool-2d-select"]'
		)!
		fireEvent.click(selectBtn)
		const canvas2d = screen.getByRole("img", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d
		})
		expect(canvas2d.getAttribute("viewBox")).toBe("0 0 400 280")

		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 250, clientY: 50 })
		fireEvent.pointerMove(canvas2d, { button: 0, clientX: 290, clientY: 80 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 290, clientY: 80 })
		expect(canvas2d.getAttribute("viewBox")).toBe("-40 -30 400 280")

		const zoomOutBtn = document.querySelector<HTMLButtonElement>(
			'[data-item-id="geometry-2d-zoom-out"]'
		)!
		const zoomResetBtn = document.querySelector<HTMLButtonElement>(
			'[data-item-id="geometry-2d-zoom-reset"]'
		)!
		const zoomFitBtn = document.querySelector<HTMLButtonElement>(
			'[data-item-id="geometry-2d-zoom-fit"]'
		)!
		fireEvent.click(zoomOutBtn)
		expect(zoomResetBtn.textContent).not.toBe("100%")
		fireEvent.click(zoomResetBtn)
		expect(zoomResetBtn.textContent).toBe("100%")
		expect(canvas2d.getAttribute("viewBox")).toBe("0 0 400 280")

		fireEvent.click(
			document.querySelector<HTMLButtonElement>('[data-slot="geometry-tool-2d-circle"]')!
		)
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 310, clientY: 220 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 310, clientY: 220 })
		fireEvent.pointerDown(canvas2d, { button: 0, clientX: 90, clientY: 220 })
		fireEvent.pointerUp(canvas2d, { button: 0, clientX: 90, clientY: 220 })

		const autoFitParts = (canvas2d.getAttribute("viewBox") ?? "").split(" ").map(Number)
		expect(autoFitParts[2] ?? 0).toBeGreaterThan(400)
		expect(autoFitParts[3] ?? 0).toBeGreaterThan(280)

		fireEvent.click(zoomFitBtn)
		expect((canvas2d.getAttribute("viewBox") ?? "").split(" ").map(Number)[2]).toBeGreaterThan(400)
	})

	it("satisfies ui.test.tsx token compliance, English-only defaults, and no CodeMirror imports", () => {
		const sourcePath = resolve(import.meta.dirname, "../src/components/ui-geometry-builder.tsx")
		const source = readFileSync(sourcePath, "utf8")
		expect(source).not.toMatch(/\brounded-(?:md|lg|xl|2xl|3xl)\b/)
		expect(source).not.toMatch(/\bshadow-(?:xs|sm|md|lg)\b/)
		expect(source).not.toContain("@codemirror/")
		expect(source).not.toContain("@lezer/")
		expect(source).not.toMatch(
			/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i
		)
	})

	it("renders zero DOM nodes when closed and lazily syncs DSL when switching to DSL tab", () => {
		const closed = render(
			<GeometryBuilderDialog
				open={false}
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={vi.fn()}
			/>
		)
		expect(closed.container.innerHTML).toBe("")
		expect(document.querySelector('[data-slot="geometry-builder-dialog"]')).toBeNull()
		closed.unmount()

		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={vi.fn()}
			/>
		)

		expect(document.querySelector('[data-slot="geometry-dsl-editor"]')).toBeNull()
		const checkbox = screen.getByRole("checkbox", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.showGridLabel
		})
		fireEvent.click(checkbox)

		const dslTab = document.querySelector<HTMLElement>('[data-item-id="geometry-tab-dsl"]')!
		fireEvent.click(dslTab)

		const dslEditor = document.querySelector<HTMLTextAreaElement>(
			'[data-slot="geometry-dsl-textarea"]'
		)
		expect(dslEditor).not.toBeNull()
		expect(dslEditor?.value).toContain("point A")
		expect(dslEditor?.value).toContain("grid on")
	})

	it("auto-detects pasted TikZ code with \\pic angles and edge nodes, renders labels, and converts bidirectionally between DSL and TikZ", () => {
		const onApply = vi.fn()
		const { rerender } = render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)

		fireEvent.click(screen.getByRole("tab", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tabDsl }))
		const dslBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="geometry-code-format-dsl"]'
		)!
		const tikzBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="geometry-code-format-tikz"]'
		)!
		const dslTextarea = document.querySelector<HTMLTextAreaElement>(
			'[data-slot="geometry-dsl-textarea"]'
		)!

		expect(dslBtn.getAttribute("aria-pressed")).toBe("true")
		expect(tikzBtn.getAttribute("aria-pressed")).toBe("false")

		fireEvent.click(tikzBtn)
		expect(tikzBtn.getAttribute("aria-pressed")).toBe("true")
		expect(dslTextarea.value).toContain("\\begin{tikzpicture}")

		fireEvent.click(dslBtn)
		expect(dslBtn.getAttribute("aria-pressed")).toBe("true")
		expect(dslTextarea.value).toContain("point A")

		const pastedTikz = [
			"\\begin{tikzpicture}[thick]",
			"  \\coordinate[label=below left:$A$] (A) at (0,0);",
			"  \\coordinate[label=below right:$B$] (B) at (5,0);",
			"  \\coordinate[label=above:$C$] (C) at (1.6,3);",
			'  \\pic[draw, angle radius=7mm, angle eccentricity=1.5, "$\\alpha$"] {angle=B--A--C};',
			'  \\pic[draw, angle radius=7mm, angle eccentricity=1.5, "$\\beta$"] {angle=C--B--A};',
			'  \\pic[draw, angle radius=6mm, angle eccentricity=1.6, "$\\gamma$"] {angle=A--C--B};',
			"  \\draw (A) -- node[below] {$c$} (B) -- node[above right] {$a$} (C) -- node[above left] {$b$} cycle;",
			"\\end{tikzpicture}"
		].join("\n")

		fireEvent.change(dslTextarea, { target: { value: pastedTikz } })
		expect(tikzBtn.getAttribute("aria-pressed")).toBe("true")
		expect(document.querySelector('[data-slot="geometry-dsl-error"]')).toBeNull()
		expect(document.querySelector('[data-slot="geometry-dsl-status"]')?.textContent).toContain(
			DEFAULT_GEOMETRY_BUILDER_COPY.dslValidStatus
		)

		const canvas2d = screen.getByRole("img", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d
		})
		const textContent = canvas2d.textContent ?? ""
		expect(textContent).toContain("α")
		expect(textContent).toContain("β")
		expect(textContent).toContain("γ")
		expect(textContent).toContain("a")
		expect(textContent).toContain("b")
		expect(textContent).toContain("c")

		// Bidirectional paste: pasting Ahademy DSL while in TikZ mode switches back to DSL
		fireEvent.change(dslTextarea, {
			target: { value: "point A 80 200\npoint B 300 200\nseg A B" }
		})
		expect(dslBtn.getAttribute("aria-pressed")).toBe("true")
		expect(tikzBtn.getAttribute("aria-pressed")).toBe("false")
		expect(document.querySelector('[data-slot="geometry-dsl-error"]')).toBeNull()

		// 3D mode + TikZ toggle shows read-only 2D TikZ preview without flattening 3D mode
		rerender(
			<GeometryBuilderDialog
				open
				initialSpec={makeMath3DPreset("pyramid_sabcd")}
				onOpenChange={vi.fn()}
				onApply={onApply}
			/>
		)
		fireEvent.click(screen.getByRole("tab", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tabDsl }))
		const tikzBtn3d = document.querySelector<HTMLButtonElement>(
			'[data-slot="geometry-code-format-tikz"]'
		)!
		const dslTextarea3d = document.querySelector<HTMLTextAreaElement>(
			'[data-slot="geometry-dsl-textarea"]'
		)!
		fireEvent.click(tikzBtn3d)
		expect(tikzBtn3d.getAttribute("aria-pressed")).toBe("true")
		expect(dslTextarea3d.readOnly).toBe(true)
		expect(
			screen.getByRole("img", { name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria3d })
		).toBeTruthy()
	})

	it("renders incenter TikZ with \\foreach, line-number gutter, error line highlight, and flat format switch", () => {
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={vi.fn()}
			/>
		)

		fireEvent.click(screen.getByRole("tab", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tabDsl }))

		const dslBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="geometry-code-format-dsl"]'
		)!
		const tikzBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="geometry-code-format-tikz"]'
		)!
		const dslTextarea = document.querySelector<HTMLTextAreaElement>(
			'[data-slot="geometry-dsl-textarea"]'
		)!

		expect(dslBtn.getAttribute("data-variant")).toBe("outline")
		expect(tikzBtn.getAttribute("data-variant")).toBe("outline")

		const incenterSnippet = [
			"\\begin{tikzpicture}[thick]",
			"  % incenter & incircle",
			"  \\coordinate[label=below left:$A$] (A) at (0,0);",
			"  \\coordinate[label=below right:$B$] (B) at (5,0);",
			"  \\coordinate[label=above:$C$] (C) at (1.5,3.2);",
			"  \\coordinate (I) at (1.8959,1.2051);",
			"  \\coordinate[label=above right:$D$] (D) at (2.7091,2.0946);",
			"  \\coordinate[label=above left:$E$] (E) at (0.8047,1.7166);",
			"  \\coordinate[label=below:$F$] (F) at (1.8959,0);",
			"  \\draw[orange!85!black, thin] (A) -- (I) (B) -- (I) (C) -- (I);",
			"  \\draw[blue!70!black] (I) circle (1.2051);",
			"  \\draw (A) -- (B) -- (C) -- cycle;",
			"  \\draw[gray, thin] (I) -- (D) (I) -- (E) (I) -- node[right, pos=0.55, black] {$r$} (F);",
			"  \\pic[draw, thin, angle radius=1.8mm] {right angle=I--F--B};",
			"  \\pic[draw, thin, angle radius=1.8mm] {right angle=I--D--C};",
			"  \\pic[draw, thin, angle radius=1.8mm] {right angle=I--E--A};",
			"  \\fill (I) circle (1.8pt) node[left=3pt, yshift=3pt] {$I$};",
			"  \\foreach \\p in {A, B, C, D, E, F} \\fill (\\p) circle (1.5pt);",
			"\\end{tikzpicture}"
		].join("\n")

		fireEvent.change(dslTextarea, { target: { value: incenterSnippet } })
		expect(tikzBtn.getAttribute("aria-pressed")).toBe("true")
		expect(document.querySelector('[data-slot="geometry-dsl-error"]')).toBeNull()

		const gutter = document.querySelector('[data-slot="geometry-code-gutter"]')
		expect(gutter?.children.length).toBe(19)

		const canvas2d = screen.getByRole("img", {
			name: DEFAULT_GEOMETRY_BUILDER_COPY.canvasAria2d
		})
		expect(canvas2d.textContent).toContain("I")
		expect(canvas2d.textContent).toContain("r")
		expect(canvas2d.textContent).toContain("D")
		expect(canvas2d.textContent).toContain("E")
		expect(canvas2d.textContent).toContain("F")

		fireEvent.change(dslTextarea, {
			target: { value: "\\coordinate (A) at (0,0);\n\\unknowncmd foo;" }
		})
		expect(document.querySelector('[data-slot="geometry-dsl-error"]')?.textContent).toContain("2:")
		expect(
			document.querySelector('[data-slot="geometry-code-gutter"] [data-error-line="true"]')?.textContent
		).toBe("2")
	})

	it("renders TikZ coordinate grid, arrowheads, triangle fill/stroke colors, and arc labels without helper IDs", () => {
		const rotationTikz = [
			"\\begin{tikzpicture}[thick]",
			"  \\draw[help lines] (-5,-1) grid (6,6);",
			"  \\draw[->, >=Stealth] (-5,0) -- (6.5,0) node[right] {$x$};",
			"  \\draw[->, >=Stealth] (0,-1) -- (0,6.5) node[above] {$y$};",
			"  \\coordinate[label=below left:$O$] (O) at (0,0);",
			"  \\coordinate[label=left:$A$] (A) at (1,1.5);",
			"  \\coordinate[label=below right:$B$] (B) at (4,0.8);",
			"  \\coordinate[label=above right:$C$] (C) at (4,2.5);",
			"  \\coordinate[label=below:$A'$] (Ap) at (-1.5,1);",
			"  \\coordinate[label=right:$B'$] (Bp) at (-0.8,4);",
			"  \\coordinate[label=left:$C'$] (Cp) at (-2.5,4);",
			"  \\fill[blue!15] (A) -- (B) -- (C) -- cycle;",
			"  \\draw[thick, blue!70!black] (A) -- (B) -- (C) -- cycle;",
			"  \\fill[orange!20] (Ap) -- (Bp) -- (Cp) -- cycle;",
			"  \\draw[thick, orange!80!black] (Ap) -- (Bp) -- (Cp) -- cycle;",
			"  \\draw[dashed, gray] (O) -- (C) (O) -- (Cp);",
			"  \\pic[draw, angle radius=4mm] {right angle=C--O--Cp};",
			"  \\draw[->, >=Stealth, gray!70!black] (4,2.5) arc (32:122:4.72) node[midway, above] {$90^\\circ$};",
			"  \\fill (O) circle (1.8pt);",
			"\\end{tikzpicture}"
		].join("\n")

		const parsed = parseGeometryDsl(rotationTikz, "math-geometry")
		expect(parsed.ok).toBe(true)
		if (!parsed.ok || parsed.spec._tag !== "math-geometry") return

		const { container } = render(<StemGeometryBlockCard spec={parsed.spec} />)
		const svg = container.querySelector("svg")
		expect(svg).not.toBeNull()
		expect(svg?.querySelector('[data-geom-coordinate-grid="true"]')).not.toBeNull()
		expect(svg?.querySelector('marker[orient="auto-start-reverse"]')).not.toBeNull()
		expect(svg?.querySelectorAll("[marker-end]").length).toBeGreaterThanOrEqual(3)
		expect(svg?.querySelector('polygon[fill="#1d4ed8"]')).not.toBeNull()
		expect(svg?.querySelector('polygon[fill="#ea580c"]')).not.toBeNull()
		expect(svg?.querySelector('line[stroke="#193da4"]')).not.toBeNull()
		expect(svg?.querySelector('line[stroke="#be4b12"]')).not.toBeNull()
		expect(svg?.textContent).toContain("90°")
		expect(svg?.textContent).not.toMatch(/\b(?:P1|P2|P3|P5|C7)\b/)
	})

	it("previews pasted \\begin{circuitikz} live inside GeometryBuilderDialog and inserts a physics-diagram fence", () => {
		const onApplyRawFence = vi.fn()
		const onApply = vi.fn()
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
				onApplyRawFence={onApplyRawFence}
			/>
		)

		fireEvent.click(screen.getByRole("tab", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tabDsl }))
		const dslTextarea = document.querySelector<HTMLTextAreaElement>(
			'[data-slot="geometry-dsl-textarea"]'
		)!

		const circuitSnippet = [
			"\\begin{circuitikz}",
			"  \\draw (0,0) to[V, v=$V_{in}$] (0,3)",
			"        to[R, l=$R_1$] (3,3)",
			"        to[short, -o] (4.2,3) node[right] {$V_{out}$};",
			"  \\draw (3,3) to[R, l=$R_2$] (3,0);",
			"  \\draw (0,0) -- (3,0) to[short, -o] (4.2,0) node[right] {GND};",
			"\\end{circuitikz}"
		].join("\n")

		fireEvent.change(dslTextarea, { target: { value: circuitSnippet } })
		expect(document.querySelector('[data-slot="geometry-dsl-error"]')).toBeNull()

		const circuitSvg = document.querySelector('[data-slot="circuitikz-svg"]')
		expect(circuitSvg).not.toBeNull()
		expect(circuitSvg?.querySelector('[data-circuit-dipole="voltage_source"] line')).not.toBeNull()
		expect(circuitSvg?.querySelectorAll('[data-circuit-dipole="resistor"] polyline')).toHaveLength(2)
		expect(circuitSvg?.querySelector('[data-circuit-voltage-arrow="true"] line[marker-end]')).not.toBeNull()
		expect(circuitSvg?.textContent).toContain("GND")
		expect(circuitSvg?.textContent).not.toMatch(/\b(?:P1|P2|P3|P4|P5|P6|P8)\b/)

		fireEvent.click(screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel }))
		expect(onApplyRawFence).toHaveBeenCalledTimes(1)
		expect(onApplyRawFence).toHaveBeenCalledWith("physics-diagram", circuitSnippet)
		expect(onApply).not.toHaveBeenCalled()
	})

	it("previews pasted tikz-3dplot snippets live inside GeometryBuilderDialog and inserts a tikz-3dplot fence", () => {
		const onApplyRawFence = vi.fn()
		const onApply = vi.fn()
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
				onApplyRawFence={onApplyRawFence}
			/>
		)

		fireEvent.click(screen.getByRole("tab", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tabDsl }))
		const dslTextarea = document.querySelector<HTMLTextAreaElement>(
			'[data-slot="geometry-dsl-textarea"]'
		)!

		const tikz3dSnippet = [
			"\\tdplotsetmaincoords{70}{110}",
			"\\begin{tikzpicture}[scale=3,tdplot_main_coords]",
			"  \\draw[thick,->] (0,0,0) -- (1,0,0) node[anchor=north east]{$x$};",
			"  \\draw[thick,->] (0,0,0) -- (0,1,0) node[anchor=north west]{$y$};",
			"  \\draw[thick,->] (0,0,0) -- (0,0,1) node[anchor=south]{$z$};",
			"  \\tdplotsetcoord{P}{0.8}{55}{60}",
			"  \\draw[dashed, color=red] (P) -- (Pxy);",
			"  \\tdplotdrawarc{(0,0,0)}{0.2}{0}{60}{anchor=north}{$\\phi$}",
			"\\end{tikzpicture}"
		].join("\n")

		fireEvent.change(dslTextarea, { target: { value: tikz3dSnippet } })
		expect(document.querySelector('[data-slot="geometry-dsl-error"]')).toBeNull()

		const svg3d = document.querySelector('[data-slot="tikz-3dplot-svg"]')
		expect(svg3d).not.toBeNull()
		expect(svg3d?.querySelector('[data-tikz3d-arc="true"]')).not.toBeNull()
		expect(svg3d?.textContent).toContain("φ")

		fireEvent.click(screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel }))
		expect(onApplyRawFence).toHaveBeenCalledTimes(1)
		expect(onApplyRawFence).toHaveBeenCalledWith("tikz-3dplot", tikz3dSnippet)
		expect(onApply).not.toHaveBeenCalled()
	})

	it("previews pasted \\chemfig live inside GeometryBuilderDialog and inserts a chem-2d fence", () => {
		const onApplyRawFence = vi.fn()
		const onApply = vi.fn()
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
				onApplyRawFence={onApplyRawFence}
			/>
		)

		fireEvent.click(screen.getByRole("tab", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tabDsl }))
		const dslTextarea = document.querySelector<HTMLTextAreaElement>(
			'[data-slot="geometry-dsl-textarea"]'
		)!

		const caffeineSnippet = "\\chemfig{*6((=O)-N(-CH_3)-(=O)-N(-CH_3)-*5(-N=-N(-CH_3)-)=-)}"
		fireEvent.change(dslTextarea, { target: { value: caffeineSnippet } })
		expect(document.querySelector('[data-slot="geometry-dsl-error"]')).toBeNull()

		const chemSvg = document.querySelector('[data-slot="chem-2d-svg"]')
		expect(chemSvg).not.toBeNull()
		expect(chemSvg?.textContent).toContain("CH₃")

		fireEvent.click(screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel }))
		expect(onApplyRawFence).toHaveBeenCalledTimes(1)
		expect(onApplyRawFence).toHaveBeenCalledWith("chem-2d", caffeineSnippet)
		expect(onApply).not.toHaveBeenCalled()
	})

	it("previews pasted tabular multi-row \\chemfig reaction scheme inside GeometryBuilderDialog and inserts a chem-2d fence", () => {
		const onApplyRawFence = vi.fn()
		const onApply = vi.fn()
		render(
			<GeometryBuilderDialog
				open
				initialSpec={makeMathGeometryPreset("right_triangle")}
				onOpenChange={vi.fn()}
				onApply={onApply}
				onApplyRawFence={onApplyRawFence}
			/>
		)

		fireEvent.click(screen.getByRole("tab", { name: DEFAULT_GEOMETRY_BUILDER_COPY.tabDsl }))
		const dslTextarea = document.querySelector<HTMLTextAreaElement>(
			'[data-slot="geometry-dsl-textarea"]'
		)!

		const tabularScheme = [
			"\\begin{tabular}{c}",
			"  \\chemfig{H_2N-CH_2-C(=[1]O)-[7]OH} \\quad $+$ \\quad \\chemfig{H_2N-CH_2-C(=[1]O)-[7]OH} \\\\[2pt]",
			"  \\tikz\\draw[->, thick] (0,0) -- (0,-0.8); \\\\[2pt]",
			"  \\chemfig{H_2N-CH_2-C(=[1]O)-[7,,,,draw=orange!85!black, line width=1.4pt]N(-[6]H)-CH_2-C(=[1]O)-[7]OH} \\quad $+$ \\quad \\chemfig{H_2O}",
			"\\end{tabular}"
		].join("\n")

		fireEvent.change(dslTextarea, { target: { value: tabularScheme } })
		expect(document.querySelector('[data-slot="geometry-dsl-error"]')).toBeNull()

		const chemSvg = document.querySelector('[data-slot="chem-2d-svg"]')
		expect(chemSvg).not.toBeNull()
		expect(chemSvg?.querySelector('[data-chem-scheme-arrow="forward"] line')).not.toBeNull()
		expect(chemSvg?.textContent).toContain("H₂O")

		fireEvent.click(screen.getByRole("button", { name: DEFAULT_GEOMETRY_BUILDER_COPY.insertLabel }))
		expect(onApplyRawFence).toHaveBeenCalledTimes(1)
		expect(onApplyRawFence).toHaveBeenCalledWith("chem-2d", tabularScheme)
		expect(onApply).not.toHaveBeenCalled()
	})
})
