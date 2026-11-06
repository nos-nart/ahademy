import { RegistryContext } from "@effect/atom-react"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { createElement, type ReactNode, useContext } from "react"

export const appAtomRegistry = AtomRegistry.make()

export function AhademyAtomRegistryProvider({
	registry = appAtomRegistry,
	children
}: {
	readonly registry?: AtomRegistry.AtomRegistry | undefined
	readonly children: ReactNode
}) {
	return createElement(RegistryContext.Provider, { value: registry }, children)
}

export function useAhademyAtomRegistry(): AtomRegistry.AtomRegistry {
	return useContext(RegistryContext)
}

export function isAsyncResultLoading<A, E>(
	result: AsyncResult.AsyncResult<A, E>
): boolean {
	return AsyncResult.isInitial(result) || result.waiting
}
