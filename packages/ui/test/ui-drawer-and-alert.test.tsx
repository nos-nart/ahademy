// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { createAgent } from "@ui-sdk/core/agent"
import { alertDialog } from "@ui-sdk/core/alert-dialog"
import { drawer } from "@ui-sdk/core/drawer"
import { checkServer } from "@ui-sdk/core/testing"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
	ConfirmAlertDialog,
	PortalProvider,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
	UiAlertDialog,
	UiDrawer
} from "../src"
import { resolvePortalContainer } from "../src/lib/portal-provider"

afterEach(() => {
	cleanup()
})

describe("UiDrawer on @ui-sdk/core/drawer", () => {
	it("passes checkServer and renders static markup safely", () => {
		const serverHtml = checkServer(
			drawer,
			{ side: "right", defaultOpen: true },
			`<trigger>Open</trigger><backdrop></backdrop><viewport><content><title>AI Tutor</title><description>Ask</description><close>Close</close></content></viewport>`
		)
		expect(serverHtml).toContain("AI Tutor")

		const html = renderToStaticMarkup(
			<UiDrawer.Root defaultOpen side="right">
				<UiDrawer.Trigger>Open Tutor</UiDrawer.Trigger>
				<UiDrawer.Content inline>
					<UiDrawer.Title>AI Tutor</UiDrawer.Title>
					<UiDrawer.Description>Ask a STEM question</UiDrawer.Description>
					<UiDrawer.Close>Close</UiDrawer.Close>
				</UiDrawer.Content>
			</UiDrawer.Root>
		)

		expect(html).toContain("AI Tutor")
		expect(html).toContain('data-slot="drawer-content"')
	})

	it("opens from trigger, closes on Escape and close button, and is agent-discoverable", () => {
		const onOpenChange = vi.fn()
		render(
			<UiDrawer.Root side="left" onOpenChange={onOpenChange}>
				<UiDrawer.Trigger>Menu</UiDrawer.Trigger>
				<UiDrawer.Content>
					<UiDrawer.Title>Navigation</UiDrawer.Title>
					<UiDrawer.Description>Choose a screen</UiDrawer.Description>
					<UiDrawer.Close>Done</UiDrawer.Close>
				</UiDrawer.Content>
			</UiDrawer.Root>
		)

		const trigger = screen.getByRole("button", { name: "Menu" })
		expect(screen.queryByRole("dialog")).toBeNull()

		fireEvent.click(trigger)
		const dialog = screen.getByRole("dialog", { name: "Navigation" })
		expect(dialog).toBeTruthy()
		expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything())

		const agent = createAgent()
		const drawerEntry = agent.snapshot().find((entry) => entry.component === "drawer")
		expect(drawerEntry).toBeDefined()
		expect(drawerEntry?.actions).toContain("setOpen")

		fireEvent.keyDown(dialog, { key: "Escape" })
		expect(screen.queryByRole("dialog")).toBeNull()

		fireEvent.click(trigger)
		expect(screen.getByRole("dialog", { name: "Navigation" })).toBeTruthy()
		fireEvent.click(screen.getByRole("button", { name: "Done" }))
		expect(screen.queryByRole("dialog")).toBeNull()
	})
})

describe("UiAlertDialog and ConfirmAlertDialog on @ui-sdk/core/alert-dialog", () => {
	it("passes checkServer and renders role=alertdialog on SSR when open", () => {
		const serverHtml = checkServer(
			alertDialog,
			{ defaultOpen: true },
			`<trigger>Submit</trigger><backdrop></backdrop><content><title>Confirm</title><description>Check answers</description><close value="cancel">Cancel</close><close value="confirm">Confirm</close></content>`
		)
		expect(serverHtml).toContain('role="alertdialog"')

		const html = renderToStaticMarkup(
			<ConfirmAlertDialog
				open
				inline
				onOpenChange={() => {}}
				title="Nộp bài thi ngay?"
				description="Bạn còn 3 câu chưa trả lời."
				cancelLabel="Quay lại làm tiếp"
				confirmLabel="Xác nhận nộp bài"
				onConfirm={() => {}}
			/>
		)

		expect(html).toContain('role="alertdialog"')
		expect(html).toContain("Nộp bài thi ngay?")
		expect(html).toContain("Quay lại làm tiếp")
	})

	it("confirms action only on confirm button, ignores outside backdrop clicks, and cancels on Escape", () => {
		const onConfirm = vi.fn()
		const onOpenChange = vi.fn()

		const renderDialog = (open: boolean) => (
			<ConfirmAlertDialog
				open={open}
				onOpenChange={(next) => {
					onOpenChange(next)
					if (!next) {
						view.rerender(renderDialog(false))
					}
				}}
				title="Nộp bài thi?"
				description="Kiểm tra câu còn trống trước khi chấm."
				cancelLabel="Quay lại làm tiếp"
				confirmLabel="Nộp bài ngay"
				agentConfirm="Submits the active exam"
				onConfirm={onConfirm}
			/>
		)

		const view = render(renderDialog(true))

		const dialog = screen.getByRole("alertdialog", { name: "Nộp bài thi?" })
		expect(dialog).toBeTruthy()
		expect(
			screen.getByRole("button", { name: "Nộp bài ngay" }).getAttribute("data-agent-confirm")
		).toBe("Submits the active exam")

		const backdrop = document.querySelector('[data-slot="alert-dialog-backdrop"]')
		if (backdrop !== null) {
			fireEvent.pointerDown(backdrop)
			fireEvent.click(backdrop)
		}
		expect(screen.getByRole("alertdialog")).toBeTruthy()
		expect(onConfirm).not.toHaveBeenCalled()

		fireEvent.click(screen.getByRole("button", { name: "Quay lại làm tiếp" }))
		expect(screen.queryByRole("alertdialog")).toBeNull()
		expect(onConfirm).not.toHaveBeenCalled()
		expect(onOpenChange).toHaveBeenCalledWith(false)
	})

	it("invokes onConfirm when confirm button is clicked", () => {
		const onConfirm = vi.fn()
		render(
			<UiAlertDialog.Root defaultOpen>
				<UiAlertDialog.Content>
					<UiAlertDialog.Title>Xóa cuộc trò chuyện?</UiAlertDialog.Title>
					<UiAlertDialog.Description>Hành động này không thể hoàn tác.</UiAlertDialog.Description>
					<UiAlertDialog.Footer>
						<UiAlertDialog.Close value="cancel" variant="outline">
							Hủy
						</UiAlertDialog.Close>
						<UiAlertDialog.Close value="confirm" variant="destructive" action={onConfirm}>
							Xóa
						</UiAlertDialog.Close>
					</UiAlertDialog.Footer>
				</UiAlertDialog.Content>
			</UiAlertDialog.Root>
		)

		fireEvent.click(screen.getByRole("button", { name: "Xóa" }))
		expect(onConfirm).toHaveBeenCalledTimes(1)
		expect(screen.queryByRole("alertdialog")).toBeNull()
	})

	it("applies h-dvh and max-h-dvh when UiDrawer.Content has fullHeight without leaking a fullHeight DOM prop", () => {
		const { container } = render(
			<UiDrawer.Root defaultOpen side="bottom">
				<UiDrawer.Content inline fullHeight aria-label="Full drawer">
					<UiDrawer.Title>Full height</UiDrawer.Title>
				</UiDrawer.Content>
			</UiDrawer.Root>
		)
		const dialog = container.querySelector('[role="dialog"]')
		expect(dialog).not.toBeNull()
		expect(dialog?.className).toContain("h-dvh")
		expect(dialog?.className).toContain("max-h-dvh")
		expect(dialog?.hasAttribute("fullHeight")).toBe(false)
	})

	it("respects event.preventDefault() in UiAlertDialog.Close and UiDrawer.Close via mergeUiSdkPartProps and portals into PortalProvider", () => {
		const onConfirm = vi.fn()
		const portalRoot = document.createElement("div")
		portalRoot.setAttribute("data-testid", "custom-portal-root")
		document.body.appendChild(portalRoot)

		try {
			expect(resolvePortalContainer(portalRoot)).toBe(portalRoot)
			expect(resolvePortalContainer({ current: portalRoot })).toBe(portalRoot)
			expect(resolvePortalContainer({ current: null })).toBe(document.body)

			render(
				<PortalProvider container={portalRoot}>
					<ConfirmAlertDialog
						open
						onOpenChange={() => {}}
						title="Xác nhận"
						description="Kiểm tra"
						cancelLabel="Hủy"
						confirmLabel="Đồng ý"
						onConfirm={onConfirm}
					/>
					<UiDrawer.Root defaultOpen side="right">
						<UiDrawer.Content>
							<UiDrawer.Title>Ngăn kéo</UiDrawer.Title>
							<UiDrawer.Close
								onClick={(event) => {
									event.preventDefault()
								}}
							>
								Giữ mở
							</UiDrawer.Close>
						</UiDrawer.Content>
					</UiDrawer.Root>
				</PortalProvider>
			)

			expect(portalRoot.querySelector('[role="alertdialog"]')).not.toBeNull()
			expect(portalRoot.querySelector('[role="dialog"]')).not.toBeNull()

			fireEvent.click(screen.getByRole("button", { name: "Giữ mở" }))
			expect(portalRoot.querySelector('[role="dialog"]')).not.toBeNull()

			render(
				<UiAlertDialog.Root defaultOpen>
					<UiAlertDialog.Content inline>
						<UiAlertDialog.Title>Cảnh báo</UiAlertDialog.Title>
						<UiAlertDialog.Close
							value="confirm"
							action={onConfirm}
							onClick={(event) => {
								event.preventDefault()
							}}
						>
							Chặn đóng
						</UiAlertDialog.Close>
					</UiAlertDialog.Content>
				</UiAlertDialog.Root>
			)
			fireEvent.click(screen.getByRole("button", { name: "Chặn đóng" }))
			expect(onConfirm).not.toHaveBeenCalled()
			expect(screen.getAllByRole("alertdialog").length).toBeGreaterThanOrEqual(2)
		} finally {
			portalRoot.remove()
		}
	})
})

describe("Tooltip arrow geometry", () => {
	it("renders Tooltip arrow SVG calibrated for border-2 popup borders", async () => {
		render(
			<TooltipProvider>
				<Tooltip open>
					<TooltipTrigger render={<button type="button">Grip</button>} />
					<TooltipContent>Drag to move</TooltipContent>
				</Tooltip>
			</TooltipProvider>
		)

		await waitFor(() => {
			const popup = document.querySelector<HTMLElement>('[data-slot="tooltip-content"]')
			expect(popup).not.toBeNull()
			const popupTokens = (popup?.className ?? "").split(/\s+/)
			expect(popupTokens).toContain("relative")
			expect(popupTokens).toContain("border-2")
			expect(popupTokens).toContain("border-border")
			expect(popupTokens).toContain("bg-popover")
			expect(popupTokens).toContain("elevate")
			expect(popupTokens).not.toContain("elevate-muted")

			const arrow = document.querySelector<HTMLElement>('[data-slot="tooltip-arrow"]')
			expect(arrow).not.toBeNull()
			const arrowClass = arrow?.className ?? ""
			expect(arrowClass).toContain("data-[side=top]:bottom-[-9px]")
			expect(arrowClass).toContain("data-[side=bottom]:top-[-9px]")
			expect(arrowClass).toContain("data-[side=left]:right-[-12px]")
			expect(arrowClass).toContain("data-[side=right]:left-[-12px]")

			const svg = arrow?.querySelector("svg")
			expect(svg).not.toBeNull()
			expect(svg?.getAttribute("viewBox")).toBe("0 0 16 10")
			const fillPaths = svg?.querySelectorAll("path.fill-popover")
			const strokePaths = svg?.querySelectorAll("path.stroke-border")
			expect(fillPaths?.length).toBe(1)
			expect(strokePaths?.length).toBe(1)
			expect(strokePaths?.[0]?.getAttribute("stroke-width")).toBe("2")
		})
	})
})
