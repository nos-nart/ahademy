// @vitest-environment jsdom
import { existsSync, statSync } from "node:fs"
import { resolve } from "node:path"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { AtomRegistry } from "effect/reactivity"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { AhademyFooter } from "../src/domains/shell/AhademyFooter"
import { AhademyI18nProvider } from "../src/i18n"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"
import { checkAhademySystemHealth } from "../src/shared/rpc-client"

afterEach(() => {
	cleanup()
})

describe("checkAhademySystemHealth and responsive illustrative AhademyFooter", () => {
	it("reports operational with measured latency when /health returns valid JSON ok", async () => {
		const fetchMock = vi.fn(
			async () =>
				new Response(
					JSON.stringify({ status: "ok", service: "@ahademy/server" }),
					{
						status: 200,
						headers: { "content-type": "application/json" }
					}
				)
		)

		const snapshot = await checkAhademySystemHealth({
			fetchImpl: fetchMock,
			isBrowserOnline: true
		})

		expect(snapshot.status).toBe("operational")
		expect(snapshot.apiReachable).toBe(true)
		expect(snapshot.browserOnline).toBe(true)
		expect(snapshot.serviceName).toBe("@ahademy/server")
		expect(snapshot.latencyMs).toBeGreaterThanOrEqual(1)
	})

	it("reports local_only instead of false operational when /health returns SPA HTML or fails", async () => {
		const htmlFetchMock = vi.fn(
			async () =>
				new Response("<!doctype html><html></html>", {
					status: 200,
					headers: { "content-type": "text/html" }
				})
		)
		const htmlSnapshot = await checkAhademySystemHealth({
			fetchImpl: htmlFetchMock,
			isBrowserOnline: true
		})
		expect(htmlSnapshot.status).toBe("local_only")
		expect(htmlSnapshot.apiReachable).toBe(false)

		const offlineSnapshot = await checkAhademySystemHealth({
			fetchImpl: htmlFetchMock,
			isBrowserOnline: false
		})
		expect(offlineSnapshot.status).toBe("offline")
		expect(offlineSnapshot.browserOnline).toBe(false)
	})

	it("renders full-bleed day/night footer illustrations, live system status pill, and interactive recheck popover", async () => {
		let callCount = 0
		const fetchMock = vi.fn(async () => {
			callCount += 1
			return new Response(
				JSON.stringify({ status: "ok", service: "@ahademy/server" }),
				{
					status: 200,
					headers: { "content-type": "application/json" }
				}
			)
		})

		const registry = AtomRegistry.make()
		const { container } = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="vi">
					<AhademyFooter
						activeTab="learn"
						theme="light"
						healthCheckOptions={{
							fetchImpl: fetchMock,
							isBrowserOnline: true
						}}
						onSelectTab={() => {}}
						onSelectTheme={() => {}}
					/>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		const backdrop = container.querySelector(
			'[data-slot="footer-illustration-backdrop"]'
		)
		expect(backdrop).not.toBeNull()
		expect(backdrop?.className ?? "").toContain("absolute inset-0")
		expect(
			container.querySelector('[data-slot="footer-illustration-band"]')
		).toBeNull()

		const dayImg = container.querySelector<HTMLImageElement>(
			'[data-slot="footer-illustration-day"]'
		)
		const nightImg = container.querySelector<HTMLImageElement>(
			'[data-slot="footer-illustration-night"]'
		)
		expect(dayImg?.getAttribute("src")).toBe(
			"/illustrations/footer-stem-funny.webp"
		)
		expect(dayImg?.className ?? "").toContain("w-full object-cover")
		expect(dayImg?.className ?? "").toContain("lg:h-full")
		expect(nightImg?.getAttribute("src")).toBe(
			"/illustrations/footer-stem-funny-dark.webp"
		)
		expect(nightImg?.className ?? "").toContain("w-full object-cover")
		expect(nightImg?.className ?? "").toContain("lg:h-full")

		await waitFor(() => {
			const statusTrigger = container.querySelector(
				'[data-slot="footer-system-status"]'
			)
			expect(statusTrigger?.getAttribute("data-status")).toBe("operational")
			expect(statusTrigger?.textContent ?? "").toContain(
				"Hệ thống hoạt động bình thường"
			)
		})
		expect(callCount).toBe(1)

		const statusTrigger = container.querySelector<HTMLButtonElement>(
			'[data-slot="footer-system-status"]'
		)
		expect(statusTrigger).not.toBeNull()
		fireEvent.click(statusTrigger!)

		await waitFor(() => {
			const recheckBtn = document.querySelector<HTMLButtonElement>(
				'[data-slot="footer-system-status-recheck"]'
			)
			expect(recheckBtn).not.toBeNull()
			fireEvent.click(recheckBtn!)
		})

		await waitFor(() => {
			expect(callCount).toBe(2)
		})

		const publicDir = resolve(import.meta.dirname, "../public/illustrations")
		for (const file of [
			"footer-stem-funny.webp",
			"footer-stem-funny-dark.webp"
		]) {
			const fullPath = resolve(publicDir, file)
			expect(existsSync(fullPath)).toBe(true)
			expect(statSync(fullPath).size).toBeGreaterThan(10_000)
		}
	})
})
