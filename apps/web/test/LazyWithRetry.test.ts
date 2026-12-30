import { describe, expect, it, vi } from "vite-plus/test"
import {
	isDynamicImportFetchError,
	loadWithDynamicImportRetry
} from "../src/shared/lazy-with-retry"

describe("lazy-with-retry", () => {
	it("resolves immediately on success and clears any prior reload guard", async () => {
		const clearReloadGuard = vi.fn()
		const reload = vi.fn()
		const consumeReloadGuard = vi.fn(() => true)
		const importer = vi.fn(async () => ({ default: "ExamSimulator" }))

		const result = await loadWithDynamicImportRetry(importer, {
			key: "ExamSimulator",
			retryDelayMs: 0,
			reload,
			consumeReloadGuard,
			clearReloadGuard
		})

		expect(result).toEqual({ default: "ExamSimulator" })
		expect(importer).toHaveBeenCalledTimes(1)
		expect(clearReloadGuard).toHaveBeenCalledWith("ExamSimulator")
		expect(consumeReloadGuard).not.toHaveBeenCalled()
		expect(reload).not.toHaveBeenCalled()
	})

	it("retries once on transient dynamic import fetch errors and recovers without reloading", async () => {
		const clearReloadGuard = vi.fn()
		const reload = vi.fn()
		const consumeReloadGuard = vi.fn(() => true)
		let attempts = 0
		const importer = vi.fn(async () => {
			attempts += 1
			if (attempts === 1) {
				throw new TypeError(
					"Failed to fetch dynamically imported module: http://localhost:3001/src/ExamSimulator.tsx"
				)
			}
			return { default: "ExamSimulator" }
		})

		const result = await loadWithDynamicImportRetry(importer, {
			key: "ExamSimulator",
			retryDelayMs: 0,
			reload,
			consumeReloadGuard,
			clearReloadGuard
		})

		expect(result).toEqual({ default: "ExamSimulator" })
		expect(importer).toHaveBeenCalledTimes(2)
		expect(clearReloadGuard).toHaveBeenCalledWith("ExamSimulator")
		expect(consumeReloadGuard).not.toHaveBeenCalled()
		expect(reload).not.toHaveBeenCalled()
	})

	it("triggers a single guarded page reload when the retry still fails to fetch", async () => {
		const clearReloadGuard = vi.fn()
		const reload = vi.fn()
		const consumeReloadGuard = vi.fn(() => true)
		const importer = vi.fn(async () => {
			throw new TypeError(
				"Failed to fetch dynamically imported module: http://localhost:3001/src/ExamSimulator.tsx"
			)
		})

		let settled = false
		void loadWithDynamicImportRetry(importer, {
			key: "ExamSimulator",
			retryDelayMs: 0,
			reload,
			consumeReloadGuard,
			clearReloadGuard
		}).then(
			() => {
				settled = true
			},
			() => {
				settled = true
			}
		)

		await new Promise<void>((resolve) => {
			globalThis.setTimeout(resolve, 20)
		})

		expect(importer).toHaveBeenCalledTimes(2)
		expect(consumeReloadGuard).toHaveBeenCalledWith("ExamSimulator")
		expect(reload).toHaveBeenCalledTimes(1)
		expect(clearReloadGuard).not.toHaveBeenCalled()
		expect(settled).toBe(false)
	})

	it("rejects without looping when the reload guard has already been consumed", async () => {
		const clearReloadGuard = vi.fn()
		const reload = vi.fn()
		const consumeReloadGuard = vi.fn(() => false)
		const importer = vi.fn(async () => {
			throw new TypeError(
				"Failed to fetch dynamically imported module: http://localhost:3001/src/ExamSimulator.tsx"
			)
		})

		await expect(
			loadWithDynamicImportRetry(importer, {
				key: "ExamSimulator",
				retryDelayMs: 0,
				reload,
				consumeReloadGuard,
				clearReloadGuard
			})
		).rejects.toThrow("Failed to fetch dynamically imported module")

		expect(importer).toHaveBeenCalledTimes(2)
		expect(consumeReloadGuard).toHaveBeenCalledWith("ExamSimulator")
		expect(reload).not.toHaveBeenCalled()
	})

	it("rejects immediately without retrying for non-fetch runtime errors", async () => {
		const reload = vi.fn()
		const consumeReloadGuard = vi.fn(() => true)
		const importer = vi.fn(async () => {
			throw new Error("Syntax boom")
		})

		await expect(
			loadWithDynamicImportRetry(importer, {
				key: "ExamSimulator",
				retryDelayMs: 0,
				reload,
				consumeReloadGuard
			})
		).rejects.toThrow("Syntax boom")

		expect(importer).toHaveBeenCalledTimes(1)
		expect(consumeReloadGuard).not.toHaveBeenCalled()
		expect(reload).not.toHaveBeenCalled()
	})

	it("detects Chromium, Firefox, Safari, and Vite CSS preload dynamic import error messages", () => {
		expect(
			isDynamicImportFetchError(
				new TypeError(
					"Failed to fetch dynamically imported module: http://localhost:3001/src/ExamSimulator.tsx"
				)
			)
		).toBe(true)
		expect(
			isDynamicImportFetchError(new Error("error loading dynamically imported module"))
		).toBe(true)
		expect(
			isDynamicImportFetchError(new Error("Importing a module script failed."))
		).toBe(true)
		expect(
			isDynamicImportFetchError(new Error("Unable to preload CSS for /assets/ExamSimulator.css"))
		).toBe(true)
		expect(isDynamicImportFetchError(new Error("Network timeout"))).toBe(false)
		expect(isDynamicImportFetchError({ reason: "Failed to fetch" })).toBe(false)
	})

	it("rejects after reloadFallbackTimeoutMs when page reload is blocked or cancelled", async () => {
		const clearReloadGuard = vi.fn()
		const reload = vi.fn()
		const consumeReloadGuard = vi.fn(() => true)
		const importer = vi.fn(async () => {
			throw new TypeError(
				"Failed to fetch dynamically imported module: http://localhost:3001/src/ExamSimulator.tsx"
			)
		})

		await expect(
			loadWithDynamicImportRetry(importer, {
				key: "ExamSimulator",
				retryDelayMs: 0,
				reloadFallbackTimeoutMs: 15,
				reload,
				consumeReloadGuard,
				clearReloadGuard
			})
		).rejects.toThrow("Failed to fetch dynamically imported module")

		expect(importer).toHaveBeenCalledTimes(2)
		expect(consumeReloadGuard).toHaveBeenCalledWith("ExamSimulator")
		expect(reload).toHaveBeenCalledTimes(1)
		expect(clearReloadGuard).not.toHaveBeenCalled()
	})
})
