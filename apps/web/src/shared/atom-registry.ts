import { RegistryContext } from "@effect/atom-react"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { createElement, type ReactNode, useContext } from "react"

const providedRegistries = new WeakSet<AtomRegistry.AtomRegistry>()

export const appAtomRegistry = AtomRegistry.make()

export function AhademyAtomRegistryProvider({
	registry,
	children
}: {
	readonly registry?: AtomRegistry.AtomRegistry | undefined
	readonly children: ReactNode
}) {
	const parentRegistry = useContext(RegistryContext)
	if (registry !== undefined) {
		providedRegistries.add(registry)
		return createElement(RegistryContext.Provider, { value: registry }, children)
	}
	if (providedRegistries.has(parentRegistry)) {
		return children
	}
	providedRegistries.add(appAtomRegistry)
	return createElement(
		RegistryContext.Provider,
		{ value: appAtomRegistry },
		children
	)
}

export function useAhademyAtomRegistry(): AtomRegistry.AtomRegistry {
	return useContext(RegistryContext)
}

export function isAsyncResultLoading<A, E>(
	result: AsyncResult.AsyncResult<A, E>
): boolean {
	return AsyncResult.isInitial(result) || result.waiting
}
