import { createContext, useContext, type ReactNode, type RefObject } from "react";

export type PortalContainer = HTMLElement | RefObject<HTMLElement | null> | null | undefined;

const PortalContainerContext = createContext<PortalContainer>(undefined);

/**
 * Accesses the current portal container from context.
 * Returns `undefined` if no PortalProvider is present (falling back to document.body).
 */
export function usePortalContainer(): PortalContainer {
	return useContext(PortalContainerContext);
}

/**
 * Resolves a PortalContainer (HTMLElement, RefObject, or nullish) into a concrete mount element.
 */
export function resolvePortalContainer(container: PortalContainer): HTMLElement {
	if (typeof HTMLElement !== "undefined" && container instanceof HTMLElement) {
		return container;
	}
	if (container !== null && container !== undefined && "current" in container) {
		return container.current ?? document.body;
	}
	return document.body;
}

/**
 * Provides a default mounting container for all portaled floating components
 * (Dialog, Select, Popover, Tooltip, DropdownMenu, etc.) within this subtree.
 *
 * Useful for Shadow DOM, micro-frontends, modals, or scoped CSS containers.
 *
 * @example
 * ```tsx
 * const shadowRootRef = useRef<HTMLDivElement>(null);
 *
 * <PortalProvider container={shadowRootRef}>
 *   <Dialog.Root>
 *     ...
 *   </Dialog.Root>
 * </PortalProvider>
 * ```
 */
export function PortalProvider({
	container,
	children,
}: {
	container: PortalContainer;
	children: ReactNode;
}) {
	return (
		<PortalContainerContext.Provider value={container}>{children}</PortalContainerContext.Provider>
	);
}
