// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/core/agent"
import { radioGroup } from "@ui-sdk/core/radio"
import { checkServer } from "@ui-sdk/core/testing"
import { toolbar } from "@ui-sdk/core/toolbar"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
	DatePicker,
	FileUpload,
	FileUploadDropzone,
	FileUploadList,
	Loader,
	Tree,
	UiRadioGroup,
	UiSwipeDeckCard,
	UiToolbar
} from "../src"

afterEach(() => {
	cleanup()
})

describe("Wave 4 @ui-sdk/core primitives and craft fixes", () => {
	it("passes checkServer, keyboard navigation, and agent discovery for UiToolbar", () => {
		const serverHtml = checkServer(
			toolbar,
			{ orientation: "horizontal" },
			`<root><button>Select</button><button>Pen</button><button>Eraser</button></root>`
		)
		expect(serverHtml).toContain('role="toolbar"')

		const onPen = vi.fn()
		const onBarKeyDown = vi.fn()
		const onPenKeyDown = vi.fn()
		const view = render(
			<UiToolbar.Root aria-label="Whiteboard tools" onKeyDown={onBarKeyDown}>
				<UiToolbar.Button>Select</UiToolbar.Button>
				<UiToolbar.Button onClick={onPen} onKeyDown={onPenKeyDown}>
					Pen
				</UiToolbar.Button>
				<UiToolbar.Button>Eraser</UiToolbar.Button>
			</UiToolbar.Root>
		)

		const bar = screen.getByRole("toolbar", { name: "Whiteboard tools" })
		expect(bar).toBeTruthy()
		const selectBtn = screen.getByRole("button", { name: "Select" })
		const penBtn = screen.getByRole("button", { name: "Pen" })
		selectBtn.focus()
		fireEvent.keyDown(selectBtn, { key: "ArrowRight" })
		expect(document.activeElement).toBe(penBtn)
		expect(onBarKeyDown).toHaveBeenCalledTimes(1)

		fireEvent.keyDown(penBtn, { key: "ArrowRight" })
		expect(onPenKeyDown).toHaveBeenCalledTimes(1)

		fireEvent.click(penBtn)
		expect(onPen).toHaveBeenCalledTimes(1)
		expect(view.container.querySelector('[role="toolbar"]')).toBeTruthy()
	})

	it("passes checkServer, arrow-key selection, and agent discovery for UiRadioGroup", () => {
		const serverHtml = checkServer(
			radioGroup,
			{ defaultValue: "a" },
			`<group><root value="a"><input value="a"></input></root><root value="b"><input value="b"></input></root></group>`
		)
		expect(serverHtml).toContain('role="radiogroup"')

		const onValueChange = vi.fn()
		const onRootKeyDown = vi.fn()
		const onItemClick = vi.fn()
		const renderGroup = (val: string | null) => (
			<UiRadioGroup.Root
				aria-label="Quiz options"
				value={val}
				onKeyDown={onRootKeyDown}
				onValueChange={(next) => {
					onValueChange(next)
					view.rerender(renderGroup(next))
				}}
			>
				<UiRadioGroup.Item value="0" onClick={onItemClick}>
					Option A
				</UiRadioGroup.Item>
				<UiRadioGroup.Item value="1">Option B</UiRadioGroup.Item>
			</UiRadioGroup.Root>
		)

		const view = render(renderGroup(null))
		const optionA = screen.getByRole("radio", { name: "Option A" })
		fireEvent.click(optionA)
		expect(onValueChange).toHaveBeenCalledWith("0")
		expect(onItemClick).toHaveBeenCalledTimes(1)

		fireEvent.keyDown(optionA, { key: "ArrowDown" })
		expect(onRootKeyDown).toHaveBeenCalledTimes(1)
		expect(onValueChange).toHaveBeenLastCalledWith("1")

		const agent = createAgent()
		const radioEntry = agent
			.snapshot()
			.find((entry) => entry.component === "radio")
		expect(radioEntry).toBeDefined()
	})

	it("handles global Space/1/2 shortcuts in UiSwipeDeckCard while ignoring text inputs", () => {
		const onFlip = vi.fn()
		const onLeft = vi.fn()
		const onRight = vi.fn()
		render(
			<div>
				<input aria-label="Draft card" />
				<UiSwipeDeckCard
					onFlip={onFlip}
					onSwipeLeft={onLeft}
					onSwipeRight={onRight}
				>
					<div>Flashcard Front</div>
				</UiSwipeDeckCard>
			</div>
		)

		fireEvent.keyDown(window, { key: " ", code: "Space" })
		expect(onFlip).toHaveBeenCalledTimes(1)
		fireEvent.keyDown(window, { key: "1" })
		expect(onLeft).toHaveBeenCalledTimes(1)
		fireEvent.keyDown(window, { key: "2" })
		expect(onRight).toHaveBeenCalledTimes(1)

		const input = screen.getByLabelText("Draft card")
		fireEvent.keyDown(input, { key: "1" })
		expect(onLeft).toHaveBeenCalledTimes(1)
	})

	it("removes bounce-easing from Loader.Dots and nested role=button from DatePicker", () => {
		const dotsHtml = renderToStaticMarkup(<Loader.Dots />)
		expect(dotsHtml).not.toContain("animate-bounce")

		const dateHtml = renderToStaticMarkup(
			<DatePicker value={new Date("2026-05-01T00:00:00Z")} />
		)
		expect(dateHtml).not.toContain('role="button"')
		expect(dateHtml).toContain('aria-label="Clear date"')
	})

	it("skips global UiSwipeDeckCard keydown shortcuts inside dialog, alertdialog, slider, radiogroup, and toolbar targets", () => {
		const onFlip = vi.fn()
		const onLeft = vi.fn()
		const onRight = vi.fn()
		const onPrev = vi.fn()
		const onNext = vi.fn()

		const { container } = render(
			<div>
				<div role="dialog" data-slot="probe-dialog">
					<button type="button" data-slot="inside-dialog">
						Dialog Action
					</button>
				</div>
				<div role="alertdialog">
					<button type="button" data-slot="inside-alertdialog">
						Confirm
					</button>
				</div>
				<div role="slider" tabIndex={0} data-slot="inside-slider" />
				<UiRadioGroup.Root aria-label="Choices">
					<UiRadioGroup.Item value="a">Choice A</UiRadioGroup.Item>
				</UiRadioGroup.Root>
				<UiToolbar.Root aria-label="Deck tools">
					<UiToolbar.Button>Tool 1</UiToolbar.Button>
				</UiToolbar.Root>
				<UiSwipeDeckCard
					onFlip={onFlip}
					onSwipeLeft={onLeft}
					onSwipeRight={onRight}
					onPrev={onPrev}
					onNext={onNext}
				>
					<div>Card Surface</div>
				</UiSwipeDeckCard>
			</div>
		)

		const targets = [
			container.querySelector('[data-slot="inside-dialog"]')!,
			container.querySelector('[data-slot="inside-alertdialog"]')!,
			container.querySelector('[data-slot="inside-slider"]')!,
			screen.getByRole("radio", { name: "Choice A" }),
			screen.getByRole("button", { name: "Tool 1" })
		]

		for (const target of targets) {
			fireEvent.keyDown(target, { key: " ", code: "Space" })
			fireEvent.keyDown(target, { key: "1" })
			fireEvent.keyDown(target, { key: "2" })
			fireEvent.keyDown(target, { key: "ArrowLeft" })
			fireEvent.keyDown(target, { key: "ArrowRight" })
		}

		expect(onFlip).not.toHaveBeenCalled()
		expect(onLeft).not.toHaveBeenCalled()
		expect(onRight).not.toHaveBeenCalled()
		expect(onPrev).not.toHaveBeenCalled()
		expect(onNext).not.toHaveBeenCalled()
	})

	it("falls back roving tabIndex={0} in Tree to the first visible trigger when the focused item is deleted or its parent branch collapses", () => {
		function DynamicTreeHarness({
			items,
			expanded
		}: {
			readonly items: ReadonlyArray<string>
			readonly expanded: ReadonlySet<string>
		}) {
			return (
				<Tree.Root
					aria-label="Tutor threads"
					expandedIds={expanded}
					selectedId="thread-b"
				>
					<Tree.Item itemId="folder-chem" isBranch>
						<Tree.ItemRow>
							<Tree.ItemTrigger>Chemistry</Tree.ItemTrigger>
						</Tree.ItemRow>
						<Tree.Group>
							{items.map((id) => (
								<Tree.Item key={id} itemId={id}>
									<Tree.ItemRow>
										<Tree.ItemTrigger>{id}</Tree.ItemTrigger>
									</Tree.ItemRow>
								</Tree.Item>
							))}
						</Tree.Group>
					</Tree.Item>
					<Tree.Item itemId="folder-math" isBranch>
						<Tree.ItemRow>
							<Tree.ItemTrigger>Math</Tree.ItemTrigger>
						</Tree.ItemRow>
						<Tree.Group />
					</Tree.Item>
				</Tree.Root>
			)
		}

		const view = render(
			<DynamicTreeHarness
				items={["thread-a", "thread-b"]}
				expanded={new Set(["folder-chem"])}
			/>
		)

		const threadBBtn = screen.getByRole("button", { name: "thread-b" })
		fireEvent.focus(threadBBtn)
		expect(threadBBtn.tabIndex).toBe(0)

		view.rerender(
			<DynamicTreeHarness
				items={["thread-a"]}
				expanded={new Set(["folder-chem"])}
			/>
		)
		const chemFolderBtn = screen.getByRole("button", { name: "Chemistry" })
		expect(chemFolderBtn.tabIndex).toBe(0)

		const threadABtn = screen.getByRole("button", { name: "thread-a" })
		fireEvent.focus(threadABtn)
		expect(threadABtn.tabIndex).toBe(0)

		view.rerender(
			<DynamicTreeHarness items={["thread-a"]} expanded={new Set()} />
		)
		expect(screen.getByRole("button", { name: "Chemistry" }).tabIndex).toBe(0)
	})

	it("revokes all live blob: URLs on FileUpload unmount and runs createPreview, onFilesAdded, and onError outside setState", () => {
		let blobCounter = 0
		const createdUrls: Array<string> = []
		const revokedUrls: Array<string> = []
		const createSpy = vi
			.spyOn(URL, "createObjectURL")
			.mockImplementation(() => {
				blobCounter += 1
				const url = `blob:ahademy-test-${blobCounter}`
				createdUrls.push(url)
				return url
			})
		const revokeSpy = vi
			.spyOn(URL, "revokeObjectURL")
			.mockImplementation((url) => {
				revokedUrls.push(url)
			})

		const onFilesAdded = vi.fn()
		const onError = vi.fn()

		try {
			const view = render(
				<React.StrictMode>
					<FileUpload
						multiple
						maxSize={1024}
						onFilesAdded={onFilesAdded}
						onError={onError}
					>
						<FileUploadDropzone />
						<FileUploadList />
					</FileUpload>
				</React.StrictMode>
			)

			const fileInput = view.container.querySelector<HTMLInputElement>(
				'input[type="file"]'
			)
			expect(fileInput).not.toBeNull()

			const validImg1 = new File(["img1"], "diagram-1.png", {
				type: "image/png"
			})
			const validImg2 = new File(["img2"], "diagram-2.png", {
				type: "image/png"
			})
			const oversizedImg = new File(
				[new Uint8Array(2048)],
				"oversized.png",
				{ type: "image/png" }
			)

			fireEvent.change(fileInput!, {
				target: { files: [validImg1, validImg2, oversizedImg] }
			})

			expect(createdUrls).toEqual([
				"blob:ahademy-test-1",
				"blob:ahademy-test-2"
			])
			expect(onFilesAdded).toHaveBeenCalledTimes(1)
			expect(onError).toHaveBeenCalledTimes(1)
			expect(revokedUrls).toEqual([])

			view.unmount()
			expect(revokedUrls).toEqual([
				"blob:ahademy-test-1",
				"blob:ahademy-test-2"
			])
		} finally {
			createSpy.mockRestore()
			revokeSpy.mockRestore()
		}
	})
})
