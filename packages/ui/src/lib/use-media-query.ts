import { useSyncExternalStore } from "react";

function evaluateFallbackMediaQuery(query: string): boolean {
	if (typeof window === "undefined") {
		return false;
	}
	const width = window.innerWidth;
	const maxMatch = /\(\s*max-width:\s*(\d+(?:\.\d+)?)px\s*\)/.exec(query);
	if (maxMatch !== null) {
		return width <= Number(maxMatch[1]);
	}
	const minMatch = /\(\s*min-width:\s*(\d+(?:\.\d+)?)px\s*\)/.exec(query);
	if (minMatch !== null) {
		return width >= Number(minMatch[1]);
	}
	return false;
}

export function useMediaQuery(query: string): boolean {
	return useSyncExternalStore(
		(onStoreChange) => {
			if (typeof window === "undefined") {
				return () => undefined;
			}
			if (typeof window.matchMedia === "function") {
				const mediaQueryList = window.matchMedia(query);
				if (typeof mediaQueryList.addEventListener === "function") {
					mediaQueryList.addEventListener("change", onStoreChange);
					return () =>
						mediaQueryList.removeEventListener("change", onStoreChange);
				}
				mediaQueryList.addListener(onStoreChange);
				return () => mediaQueryList.removeListener(onStoreChange);
			}
			if (typeof window.addEventListener === "function") {
				window.addEventListener("resize", onStoreChange);
				return () => window.removeEventListener("resize", onStoreChange);
			}
			return () => undefined;
		},
		() => {
			if (typeof window === "undefined") {
				return false;
			}
			if (typeof window.matchMedia === "function") {
				return window.matchMedia(query).matches;
			}
			return evaluateFallbackMediaQuery(query);
		},
		() => false,
	);
}
