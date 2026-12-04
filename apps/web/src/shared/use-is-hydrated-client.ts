import { useSyncExternalStore } from "react"

const EMPTY_SUBSCRIBE = () => () => {}

export function useIsHydratedClient(): boolean {
	return useSyncExternalStore(
		EMPTY_SUBSCRIBE,
		() => true,
		() => false
	)
}
