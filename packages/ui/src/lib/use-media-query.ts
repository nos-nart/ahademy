import { useCallback, useSyncExternalStore } from "react"

function evaluateFallbackMediaQuery(query: string): boolean {
	if (typeof window === "undefined") {
		return false
	}
	const width = window.innerWidth
	const maxMatch = /\(\s*max-width:\s*(\d+(?:\.\d+)?)px\s*\)/.exec(query)
	if (maxMatch !== null) {
		return width <= Number(maxMatch[1])
	}
	const minMatch = /\(\s*min-width:\s*(\d+(?:\.\d+)?)px\s*\)/.exec(query)
	if (minMatch !== null) {
		return width >= Number(minMatch[1])
	}
	return false
}

const getServerSnapshot = (): boolean => false

export function useMediaQuery(query: string): boolean {
	const subscribe = useCallback(
		(onStoreChange: () => void) => {
			if (typeof window === "undefined") {
				return () => undefined
			}
			if (typeof window.matchMedia === "function") {
				const mediaQueryList = window.matchMedia(query)
				if (typeof mediaQueryList.addEventListener === "function") {
					mediaQueryList.addEventListener("change", onStoreChange)
					return () =>
						mediaQueryList.removeEventListener("change", onStoreChange)
				}
				if (typeof mediaQueryList.addListener === "function") {
					mediaQueryList.addListener(onStoreChange)
					return () => {
						if (typeof mediaQueryList.removeListener === "function") {
							mediaQueryList.removeListener(onStoreChange)
						}
					}
				}
				return () => undefined
			}
			if (typeof window.addEventListener === "function") {
				window.addEventListener("resize", onStoreChange)
				return () => window.removeEventListener("resize", onStoreChange)
			}
			return () => undefined
		},
		[query]
	)

	const getSnapshot = useCallback(() => {
		if (typeof window === "undefined") {
			return false
		}
		if (typeof window.matchMedia === "function") {
			return window.matchMedia(query).matches
		}
		return evaluateFallbackMediaQuery(query)
	}, [query])

	return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
