import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "../lib/utils";
import {
	PortalProvider,
	usePortalContainer,
	type PortalContainer,
} from "../lib/portal-provider";

const PopoverPortalNodeContext =
	React.createContext<React.RefObject<HTMLDivElement | null> | null>(null);

function assignRef<T>(
	ref: React.Ref<T> | undefined,
	value: T | null,
): (() => void) | undefined {
	if (typeof ref === "function") {
		const cleanup = ref(value);
		return typeof cleanup === "function" ? cleanup : undefined;
	}
	if (ref !== null && ref !== undefined) {
		ref.current = value;
	}
	return undefined;
}

function isEventInsidePopoverPortal(
	portalNode: HTMLDivElement | null,
	eventDetails: BasePopover.Root.ChangeEventDetails,
): boolean {
	if (portalNode === null) {
		return false;
	}
	if (eventDetails.reason === "outside-press") {
		const { event } = eventDetails;
		return (
			(typeof event.composedPath === "function" && event.composedPath().includes(portalNode)) ||
			(event.target instanceof Node && portalNode.contains(event.target))
		);
	}
	if (eventDetails.reason === "focus-out") {
		const { event } = eventDetails;
		return (
			"relatedTarget" in event &&
			event.relatedTarget instanceof Node &&
			portalNode.contains(event.relatedTarget)
		);
	}
	return false;
}

function stopEscapeNativePropagation(
	nextOpen: boolean,
	eventDetails: BasePopover.Root.ChangeEventDetails,
): void {
	// Base UI stops synthetic Escape propagation; stop native propagation so enclosing dialogs stay open.
	if (
		!nextOpen &&
		eventDetails.reason === "escape-key" &&
		!eventDetails.isCanceled &&
		!eventDetails.isPropagationAllowed
	) {
		eventDetails.event.stopImmediatePropagation();
	}
}

function Popover({ onOpenChange, ...props }: BasePopover.Root.Props) {
	const portalNodeRef = React.useRef<HTMLDivElement | null>(null);
	const handleOpenChange = React.useCallback(
		(nextOpen: boolean, eventDetails: BasePopover.Root.ChangeEventDetails) => {
			// @tanstack/redact uses native DOM listeners, so nested portal events do not bubble synthetically into Popover.Popup.
			if (!nextOpen && isEventInsidePopoverPortal(portalNodeRef.current, eventDetails)) {
				eventDetails.cancel();
				return;
			}
			onOpenChange?.(nextOpen, eventDetails);
			stopEscapeNativePropagation(nextOpen, eventDetails);
		},
		[onOpenChange],
	);

	return (
		<PopoverPortalNodeContext.Provider value={portalNodeRef}>
			<BasePopover.Root data-slot="popover" {...props} onOpenChange={handleOpenChange} />
		</PopoverPortalNodeContext.Provider>
	);
}

function PopoverTrigger({ className, ...props }: BasePopover.Trigger.Props) {
	return <BasePopover.Trigger data-slot="popover-trigger" className={cn(className)} {...props} />;
}

function PopoverPortal({
	container: containerProp,
	ref,
	children,
	...props
}: BasePopover.Portal.Props & { container?: PortalContainer }) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	const portalNodeRef = React.useContext(PopoverPortalNodeContext);
	const mergedRef = React.useCallback(
		(node: HTMLDivElement | null) => {
			if (portalNodeRef !== null) {
				portalNodeRef.current = node;
			}
			const cleanup = assignRef(ref, node);
			if (cleanup !== undefined) {
				return () => {
					if (portalNodeRef !== null) {
						portalNodeRef.current = null;
					}
					cleanup();
				};
			}
			return undefined;
		},
		[portalNodeRef, ref],
	);
	const portalChildren =
		portalNodeRef !== null && container !== undefined ? (
			<PortalProvider container={portalNodeRef}>{children}</PortalProvider>
		) : (
			children
		);

	return (
		<BasePopover.Portal
			ref={mergedRef}
			container={container}
			data-slot="popover-portal"
			{...props}
		>
			{portalChildren}
		</BasePopover.Portal>
	);
}

function PopoverPositioner({ className, ...props }: BasePopover.Positioner.Props) {
	return (
		<BasePopover.Positioner
			data-slot="popover-positioner"
			className={cn("isolate z-[100]", className)}
			{...props}
		/>
	);
}

function PopoverPopup({ className, ...props }: BasePopover.Popup.Props) {
	return (
		<BasePopover.Popup
			data-slot="popover-popup"
			className={cn(
				"z-50 w-72 rounded border-2 border-border bg-popover p-4 text-popover-foreground outline-none",
				"elevate",
				"origin-[var(--transform-origin)] transition-[scale,opacity] duration-150 ease-out",
				"data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
				className,
			)}
			{...props}
		/>
	);
}

function PopoverContent({
	className,
	align = "center",
	alignOffset = 0,
	side = "bottom",
	sideOffset = 4,
	container: containerProp,
	...props
}: BasePopover.Popup.Props &
	Pick<BasePopover.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
		container?: PortalContainer;
	}) {
	return (
		<PopoverPortal container={containerProp}>
			<BasePopover.Positioner
				align={align}
				alignOffset={alignOffset}
				side={side}
				sideOffset={sideOffset}
				className="isolate z-50 outline-none"
			>
				<PopoverPopup className={className} {...props} />
			</BasePopover.Positioner>
		</PopoverPortal>
	);
}

function PopoverArrow({ className, ...props }: BasePopover.Arrow.Props) {
	return <BasePopover.Arrow data-slot="popover-arrow" className={cn(className)} {...props} />;
}

function PopoverTitle({ className, ...props }: BasePopover.Title.Props) {
	return (
		<BasePopover.Title
			data-slot="popover-title"
			className={cn("font-medium leading-none tracking-tight", className)}
			{...props}
		/>
	);
}

function PopoverDescription({ className, ...props }: BasePopover.Description.Props) {
	return (
		<BasePopover.Description
			data-slot="popover-description"
			className={cn("text-sm text-muted-foreground", className)}
			{...props}
		/>
	);
}

function PopoverClose({ className, ...props }: BasePopover.Close.Props) {
	return <BasePopover.Close data-slot="popover-close" className={cn(className)} {...props} />;
}

const PopoverRoot = Popover;

const PopoverCompound = Object.assign(Popover, {
	Root: PopoverRoot,
	Trigger: PopoverTrigger,
	Portal: PopoverPortal,
	Positioner: PopoverPositioner,
	Popup: PopoverPopup,
	Content: PopoverContent,
	Arrow: PopoverArrow,
	Title: PopoverTitle,
	Description: PopoverDescription,
	Close: PopoverClose,
});

export {
	PopoverCompound as Popover,
	PopoverRoot,
	PopoverTrigger,
	PopoverPortal,
	PopoverPositioner,
	PopoverPopup,
	PopoverContent,
	PopoverArrow,
	PopoverTitle,
	PopoverDescription,
	PopoverClose,
};
