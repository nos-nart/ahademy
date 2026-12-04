// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/core/agent"
import { segmentedControl } from "@ui-sdk/core/segmented-control"
import { checkDirection, checkServer, mount } from "@ui-sdk/core/testing"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
	UiSegmentedControl,
	UiSegmentedControlItem,
	UiSegmentedControlRoot
} from "../src"

declare global {
	var __UI_SDK_STRICT__: boolean | undefined
}
globalThis.__UI_SDK_STRICT__ = true

const agent = createAgent()

afterEach(() => {
	cleanup()
})

function StrokeStyleControl({
	value,
	defaultValue,
	onValueChange,
	onItemClick
}: {
	readonly value?: string | null | undefined
	readonly defaultValue?: string | null | undefined
	readonly onValueChange?: ((next: string | null) => void) | undefined
	readonly onItemClick?: ((value: string) => void) | undefined
}) {
	return (
		<UiSegmentedControl.Root
			aria-label="Stroke style"
			dataControlId="whiteboard-stroke-style"
			{...(value !== undefined ? { value } : {})}
			{...(defaultValue !== undefined ? { defaultValue } : {})}
			{...(onValueChange !== undefined ? { onValueChange } : {})}
		>
			<UiSegmentedControl.Item
				value="solid"
				dataItemId="stroke-solid"
				onClick={onItemClick ? () => onItemClick("solid") : undefined}
			>
				<svg aria-hidden="true" viewBox="0 0 20 8" className="h-2 w-5">
					<line x1="1" y1="4" x2="19" y2="4" stroke="currentColor" strokeWidth="2" />
				</svg>
				<span className="sr-only">Solid</span>
			</UiSegmentedControl.Item>
			<UiSegmentedControl.Item
				value="dashed"
				dataItemId="stroke-dashed"
				onClick={onItemClick ? () => onItemClick("dashed") : undefined}
			>
				<svg aria-hidden="true" viewBox="0 0 20 8" className="h-2 w-5">
					<line
						x1="1"
						y1="4"
						x2="19"
						y2="4"
						stroke="currentColor"
						strokeWidth="2"
						strokeDasharray="4 3"
					/>
				</svg>
				<span className="sr-only">Dashed</span>
			</UiSegmentedControl.Item>
			<UiSegmentedControl.Item
				value="dotted"
				dataItemId="stroke-dotted"
				onClick={onItemClick ? () => onItemClick("dotted") : undefined}
			>
				<svg aria-hidden="true" viewBox="0 0 20 8" className="h-2 w-5">
					<line
						x1="1"
						y1="4"
						x2="19"
						y2="4"
						stroke="currentColor"
						strokeWidth="2"
						strokeDasharray="1 3"
						strokeLinecap="round"
					/>
				</svg>
				<span className="sr-only">Dotted</span>
			</UiSegmentedControl.Item>
		</UiSegmentedControl.Root>
	)
}

describe("UiSegmentedControl (@ui-sdk/core/segmented-control)", () => {
	it("passes checkServer, checkDirection, and mount ArrowRight/ArrowLeft keyboard navigation", async () => {
		const markup = `<root><item value="solid">Solid</item><item value="dashed">Dashed</item><item value="dotted">Dotted</item></root>`
		const serverHtml = checkServer(
			segmentedControl,
			{ defaultValue: "solid", orientation: "horizontal" },
			markup
		)
		expect(serverHtml).toContain('role="radiogroup"')
		expect(serverHtml).toContain('data-slot="segmented-control"')
		expect(serverHtml).toContain('data-slot="segmented-control-item"')
		expect(serverHtml).toContain("data-checked")

		await checkDirection(
			segmentedControl,
			{ defaultValue: "solid", orientation: "horizontal" },
			markup
		)

		const view = mount(
			segmentedControl,
			{ defaultValue: "solid", orientation: "horizontal" },
			markup
		)
		try {
			await view.keys("Tab", "ArrowRight")
			expect(view.state.value).toBe("dashed")
			expect(view.changes.at(-1)).toMatchObject({
				key: "value",
				source: "keyboard"
			})

			await view.keys("ArrowRight")
			expect(view.state.value).toBe("dotted")

			await view.keys("ArrowLeft")
			expect(view.state.value).toBe("dashed")
		} finally {
			view.unmount()
		}
	})

	it("renders Stroke style segmented control with icon-only SVGs, sr-only labels, click and ArrowRight/ArrowLeft selection", () => {
		const onValueChange = vi.fn()
		const onItemClick = vi.fn()

		const renderControl = (currentStyle: string | null) => (
			<StrokeStyleControl
				value={currentStyle}
				onValueChange={(next) => {
					onValueChange(next)
					view.rerender(renderControl(next))
				}}
				onItemClick={onItemClick}
			/>
		)

		const view = render(renderControl("solid"))

		const group = screen.getByRole("radiogroup", { name: "Stroke style" })
		expect(group.getAttribute("data-slot")).toBe("segmented-control")
		expect(group.getAttribute("data-control-id")).toBe(
			"whiteboard-stroke-style"
		)
		expect(group.getAttribute("data-orientation")).toBe("horizontal")

		const solidBtn = screen.getByRole("radio", { name: "Solid" })
		const dashedBtn = screen.getByRole("radio", { name: "Dashed" })
		const dottedBtn = screen.getByRole("radio", { name: "Dotted" })

		expect(solidBtn.getAttribute("data-slot")).toBe("segmented-control-item")
		expect(solidBtn.getAttribute("data-item-id")).toBe("stroke-solid")
		expect(solidBtn.getAttribute("aria-checked")).toBe("true")
		expect(solidBtn.hasAttribute("data-checked")).toBe(true)
		expect(solidBtn.hasAttribute("aria-disabled")).toBe(false)
		expect(solidBtn.hasAttribute("data-disabled")).toBe(false)
		expect(dashedBtn.getAttribute("aria-checked")).toBe("false")
		expect(dashedBtn.hasAttribute("data-unchecked")).toBe(true)
		expect(dashedBtn.hasAttribute("aria-disabled")).toBe(false)
		expect(dottedBtn.getAttribute("aria-checked")).toBe("false")

		const tabbableRadios = [solidBtn, dashedBtn, dottedBtn].filter(
			(el) => el.tabIndex === 0
		)
		expect(tabbableRadios).toHaveLength(1)
		expect(tabbableRadios[0]).toBe(solidBtn)

		fireEvent.click(dashedBtn)
		expect(onItemClick).toHaveBeenCalledWith("dashed")
		expect(onValueChange).toHaveBeenCalledWith("dashed")
		expect(dashedBtn.getAttribute("aria-checked")).toBe("true")
		expect(dashedBtn.hasAttribute("data-checked")).toBe(true)
		expect(solidBtn.getAttribute("aria-checked")).toBe("false")
		expect(solidBtn.hasAttribute("data-checked")).toBe(false)

		dashedBtn.focus()
		fireEvent.keyDown(dashedBtn, { key: "ArrowRight" })
		expect(onValueChange).toHaveBeenLastCalledWith("dotted")
		expect(dottedBtn.getAttribute("aria-checked")).toBe("true")
		expect(document.activeElement).toBe(dottedBtn)

		fireEvent.keyDown(dottedBtn, { key: "ArrowLeft" })
		expect(onValueChange).toHaveBeenLastCalledWith("dashed")
		expect(dashedBtn.getAttribute("aria-checked")).toBe("true")
		expect(document.activeElement).toBe(dashedBtn)
	})

	it("supports named Root/Item exports and skips disabled items", () => {
		const onValueChange = vi.fn()
		render(
			<UiSegmentedControlRoot
				aria-label="Line cap"
				defaultValue="butt"
				onValueChange={onValueChange}
			>
				<UiSegmentedControlItem value="butt">Butt</UiSegmentedControlItem>
				<UiSegmentedControlItem value="round" disabled>
					Round
				</UiSegmentedControlItem>
				<UiSegmentedControlItem value="square">Square</UiSegmentedControlItem>
			</UiSegmentedControlRoot>
		)

		const buttBtn = screen.getByRole("radio", { name: "Butt" })
		const roundBtn = screen.getByRole("radio", { name: "Round" })
		const squareBtn = screen.getByRole("radio", { name: "Square" })

		expect(roundBtn.getAttribute("aria-disabled")).toBe("true")
		expect(roundBtn.hasAttribute("data-disabled")).toBe(true)
		expect(buttBtn.hasAttribute("aria-disabled")).toBe(false)
		fireEvent.click(roundBtn)
		expect(onValueChange).not.toHaveBeenCalled()

		buttBtn.focus()
		fireEvent.keyDown(buttBtn, { key: "ArrowRight" })
		expect(onValueChange).toHaveBeenCalledWith("square")
		expect(squareBtn.getAttribute("aria-checked")).toBe("true")
	})

	it("prevents value changes when readOnly is true", () => {
		const onValueChange = vi.fn()
		render(
			<UiSegmentedControl.Root
				aria-label="Stroke join"
				defaultValue="miter"
				readOnly
				onValueChange={onValueChange}
			>
				<UiSegmentedControl.Item value="miter">Miter</UiSegmentedControl.Item>
				<UiSegmentedControl.Item value="round">Round</UiSegmentedControl.Item>
			</UiSegmentedControl.Root>
		)

		const miterBtn = screen.getByRole("radio", { name: "Miter" })
		const roundBtn = screen.getByRole("radio", { name: "Round" })
		fireEvent.click(roundBtn)
		expect(onValueChange).not.toHaveBeenCalled()
		expect(miterBtn.getAttribute("aria-checked")).toBe("true")
		expect(roundBtn.getAttribute("aria-checked")).toBe("false")
	})

	it("is discoverable and controllable via @ui-sdk/core/agent createAgent()", async () => {
		const onValueChange = vi.fn()

		const renderControl = (currentStyle: string | null) => (
			<StrokeStyleControl
				value={currentStyle}
				onValueChange={(next) => {
					onValueChange(next)
					view.rerender(renderControl(next))
				}}
			/>
		)

		const view = render(renderControl("solid"))

		const visible = agent
			.snapshot()
			.filter((entry) => !entry.offPage && entry.component !== "more")

		for (const entry of visible) {
			expect(
				entry.label,
				`${entry.component} ${entry.ref} has no name`
			).toBeTruthy()
		}

		const strokeEntry = visible.find((entry) => entry.label === "Stroke style")
		expect(strokeEntry).toBeDefined()
		expect(strokeEntry?.component).toBe("segmented-control")
		expect(strokeEntry?.value).toBe("solid")
		expect(strokeEntry?.actions).toContain("setValue")
		const itemLabels = (strokeEntry?.items ?? []).map((item) => item.label)
		expect(itemLabels).toEqual(["Solid", "Dashed", "Dotted"])

		const dashedChoice = strokeEntry?.items?.find(
			(item) => item.label === "Dashed"
		)
		expect(dashedChoice).toBeDefined()

		const result = await agent.act({
			steps: [
				{
					ref: "Stroke style",
					action: "setValue",
					args: [dashedChoice?.label]
				}
			]
		})
		expect(result.ok, result.error?.message).toBe(true)
		expect(onValueChange).toHaveBeenCalledWith("dashed")
		expect(
			screen.getByRole("radio", { name: "Dashed" }).getAttribute("aria-checked")
		).toBe("true")
		expect(
			screen.getByRole("radio", { name: "Solid" }).getAttribute("aria-checked")
		).toBe("false")

		const updatedEntry = agent
			.snapshot()
			.find((entry) => !entry.offPage && entry.label === "Stroke style")
		expect(updatedEntry?.value).toBe("dashed")
	})

	it("supports subtle variant without elevate while preserving default elevated variant", () => {
		const view = render(
			<>
				<UiSegmentedControl.Root
					aria-label="Default mode"
					defaultValue="a"
					dataControlId="default-seg"
				>
					<UiSegmentedControl.Item value="a">A</UiSegmentedControl.Item>
					<UiSegmentedControl.Item value="b">B</UiSegmentedControl.Item>
				</UiSegmentedControl.Root>
				<UiSegmentedControl.Root
					variant="subtle"
					aria-label="Subtle mode"
					defaultValue="write"
					dataControlId="subtle-seg"
				>
					<UiSegmentedControl.Item value="write">Write</UiSegmentedControl.Item>
					<UiSegmentedControl.Item value="preview">
						Preview
					</UiSegmentedControl.Item>
				</UiSegmentedControl.Root>
			</>
		)

		const defaultRoot = view.container.querySelector<HTMLElement>(
			'[data-control-id="default-seg"]'
		)
		const subtleRoot = view.container.querySelector<HTMLElement>(
			'[data-control-id="subtle-seg"]'
		)
		expect(defaultRoot?.getAttribute("data-variant")).toBe("default")
		expect(defaultRoot?.className.split(/\s+/)).toContain("elevate")

		expect(subtleRoot?.getAttribute("data-variant")).toBe("subtle")
		expect(subtleRoot?.className.split(/\s+/)).not.toContain("elevate")
	})

	it("supports underline variant with flat tab styling and radio selection", () => {
		const onValueChange = vi.fn()
		const view = render(
			<UiSegmentedControl.Root
				variant="underline"
				aria-label="Editor view"
				defaultValue="write"
				dataControlId="underline-seg"
				onValueChange={onValueChange}
			>
				<UiSegmentedControl.Item value="write">Write</UiSegmentedControl.Item>
				<UiSegmentedControl.Item value="preview">
					Preview
				</UiSegmentedControl.Item>
			</UiSegmentedControl.Root>
		)

		const root = view.container.querySelector<HTMLElement>(
			'[data-control-id="underline-seg"]'
		)
		expect(root?.getAttribute("data-variant")).toBe("underline")
		expect(root?.getAttribute("role")).toBe("radiogroup")
		expect(root?.className.split(/\s+/)).toContain("bg-transparent")
		expect(root?.className.split(/\s+/)).not.toContain("elevate")

		const writeBtn = screen.getByRole("radio", { name: "Write" })
		const previewBtn = screen.getByRole("radio", { name: "Preview" })
		expect(writeBtn.getAttribute("aria-checked")).toBe("true")
		expect(writeBtn.className).toContain("data-[checked]:after:bg-primary")
		expect(previewBtn.getAttribute("aria-checked")).toBe("false")

		fireEvent.click(previewBtn)
		expect(onValueChange).toHaveBeenCalledWith("preview")
		expect(previewBtn.getAttribute("aria-checked")).toBe("true")
		expect(writeBtn.getAttribute("aria-checked")).toBe("false")
	})
})
