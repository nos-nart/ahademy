import { lazy } from "react"
import {
	clearDynamicImportReloadGuard,
	consumeDynamicImportReloadGuard
} from "./storage-service-live"

const DYNAMIC_IMPORT_FETCH_ERROR_SNIPPETS = [
	"failed to fetch dynamically imported module",
	"error loading dynamically imported module",
	"importing a module script failed",
	"unable to preload css"
] as const

export function isDynamicImportFetchError(error: unknown): boolean {
	const message =
		error instanceof Error ? error.message : typeof error === "string" ? error : ""
	const normalized = message.toLowerCase()
	return DYNAMIC_IMPORT_FETCH_ERROR_SNIPPETS.some((snippet) => normalized.includes(snippet))
}

export interface DynamicImportRetryOptions {
	readonly key: string
	readonly retryDelayMs?: number | undefined
	readonly reloadFallbackTimeoutMs?: number | undefined
	readonly reload?: (() => void) | undefined
	readonly consumeReloadGuard?: ((key: string) => boolean) | undefined
	readonly clearReloadGuard?: ((key: string) => void) | undefined
}

const DEFAULT_RELOAD_FALLBACK_TIMEOUT_MS = 4_000

const defaultReloadPage = (): void => {
	if (typeof window !== "undefined") {
		window.location.reload()
	}
}

export function loadWithDynamicImportRetry<T>(
	importer: () => Promise<T>,
	options: DynamicImportRetryOptions
): Promise<T> {
	const retryDelayMs = options.retryDelayMs ?? 150
	const reloadFallbackTimeoutMs =
		options.reloadFallbackTimeoutMs ?? DEFAULT_RELOAD_FALLBACK_TIMEOUT_MS
	const reload = options.reload ?? defaultReloadPage
	const consumeReloadGuard = options.consumeReloadGuard ?? consumeDynamicImportReloadGuard
	const clearReloadGuard = options.clearReloadGuard ?? clearDynamicImportReloadGuard

	const waitBeforeRetry = (): Promise<void> =>
		retryDelayMs > 0
			? new Promise<void>((resolve) => {
					globalThis.setTimeout(resolve, retryDelayMs)
				})
			: Promise.resolve()

	return importer().then(
		(mod) => {
			clearReloadGuard(options.key)
			return mod
		},
		(firstError: unknown) => {
			if (!isDynamicImportFetchError(firstError)) {
				return Promise.reject(firstError)
			}
			return waitBeforeRetry().then(() =>
				importer().then(
					(mod) => {
						clearReloadGuard(options.key)
						return mod
					},
					(secondError: unknown) => {
						if (isDynamicImportFetchError(secondError) && consumeReloadGuard(options.key)) {
							return new Promise<T>((_resolve, reject) => {
								reload()
								const timer = globalThis.setTimeout(() => {
									reject(secondError)
								}, Math.max(0, reloadFallbackTimeoutMs))
								if (
									typeof timer === "object" &&
									timer !== null &&
									"unref" in timer &&
									typeof timer.unref === "function"
								) {
									timer.unref()
								}
							})
						}
						return Promise.reject(secondError)
					}
				)
			)
		}
	)
}

export function lazyWithRetry<TImporter extends Parameters<typeof lazy>[0]>(
	key: string,
	importer: TImporter
): ReturnType<typeof lazy<Awaited<ReturnType<TImporter>>["default"]>> {
	return lazy(() => loadWithDynamicImportRetry(importer, { key }))
}

let vitePreloadErrorHandlerInstalled = false

export function installVitePreloadErrorHandler(): void {
	if (typeof window === "undefined" || vitePreloadErrorHandlerInstalled) {
		return
	}
	vitePreloadErrorHandlerInstalled = true
	if (
		typeof document !== "undefined" &&
		document.readyState === "complete"
	) {
		clearDynamicImportReloadGuard("vite:preloadError")
	} else {
		window.addEventListener(
			"load",
			() => {
				clearDynamicImportReloadGuard("vite:preloadError")
			},
			{ once: true }
		)
	}
	window.addEventListener("vite:preloadError", (event) => {
		if (consumeDynamicImportReloadGuard("vite:preloadError")) {
			event.preventDefault()
			window.location.reload()
		}
	})
}
