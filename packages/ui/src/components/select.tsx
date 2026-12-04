"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider";
import { cn } from "../lib/utils";

function stopEscapeNativePropagation(
	nextOpen: boolean,
	eventDetails: SelectPrimitive.Root.OpenChangeEventDetails,
): void {
	// Base UI stops synthetic Escape propagation; stop native propagation so parent popovers and dialogs stay open.
	if (
		!nextOpen &&
		eventDetails.reason === "escape-key" &&
		!eventDetails.isCanceled &&
		!eventDetails.isPropagationAllowed
	) {
		eventDetails.event.stopImmediatePropagation();
	}
}

function Root<Value, Multiple extends boolean | undefined = false>({
	onOpenChange,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Root<Value, Multiple>>) {
	const handleOpenChange = React.useCallback(
		(nextOpen: boolean, eventDetails: SelectPrimitive.Root.OpenChangeEventDetails) => {
			onOpenChange?.(nextOpen, eventDetails);
			stopEscapeNativePropagation(nextOpen, eventDetails);
		},
		[onOpenChange],
	);

	return <SelectPrimitive.Root<Value, Multiple> {...props} onOpenChange={handleOpenChange} />;
}

export type SelectTriggerVariant = "default" | "outline";

export interface SelectTriggerProps
	extends React.ComponentProps<typeof SelectPrimitive.Trigger> {
	variant?: SelectTriggerVariant | undefined;
}

const SELECT_TRIGGER_VARIANT_CLASSES = {
	default:
		"rounded border-2 border-border bg-background elevate hover:not-disabled:border-primary-border/70 focus-visible:border-primary-border focus-visible:elevate-primary data-open:border-primary-border data-open:elevate-primary",
	outline:
		"rounded border border-border bg-background hover:not-disabled:border-primary-border/70 hover:not-disabled:bg-accent focus-visible:border-primary-border data-open:border-primary-border",
} as const satisfies Record<SelectTriggerVariant, string>;

function Trigger({ className, variant = "default", ...props }: SelectTriggerProps) {
	return (
		<SelectPrimitive.Trigger
			data-variant={variant}
			className={cn(
				"inline-flex h-10 min-w-0 max-w-full items-center justify-between gap-2 overflow-hidden",
				"px-3 py-2 whitespace-nowrap text-sm font-medium text-foreground",
				"transition-[color,background-color,border-color,box-shadow,translate,scale] duration-150 ease-out",
				"active:not-disabled:translate-y-0.5 active:not-disabled:scale-[0.98]",
				"disabled:pointer-events-none disabled:opacity-50",
				"focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				SELECT_TRIGGER_VARIANT_CLASSES[variant],
				className,
			)}
			{...props}
		/>
	);
}

function Value({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
	return (
		<SelectPrimitive.Value
			className={cn("min-w-0 flex-1 truncate text-left", className)}
			{...props}
		/>
	);
}

function Icon({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Icon>) {
	return (
		<SelectPrimitive.Icon
			className={cn(
				"size-4 shrink-0 text-muted-foreground",
				"transition-transform duration-150 ease-out",
				"data-open:rotate-180",
				className,
			)}
			{...props}
		>
			{children ?? (
				<svg
					viewBox="0 0 256 256"
					fill="currentColor"
					className="size-4"
					aria-hidden="true"
				>
					<path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z" />
				</svg>
			)}
		</SelectPrimitive.Icon>
	);
}

function Portal({
	className,
	container: containerProp,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Portal> & {
	container?: PortalContainer;
}) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	return <SelectPrimitive.Portal container={container} className={cn(className)} {...props} />;
}

function Positioner({
	className,
	sideOffset = 4,
	alignItemWithTrigger = false,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Positioner>) {
	return (
		<SelectPrimitive.Positioner
			className={cn("z-[100]", className)}
			sideOffset={sideOffset}
			alignItemWithTrigger={alignItemWithTrigger}
			{...props}
		/>
	);
}

function Popup({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Popup>) {
	return (
		<SelectPrimitive.Popup
			className={cn(
				"min-w-(--anchor-width) rounded",
				"max-h-[min(var(--available-height,16rem),16rem)] overflow-y-auto overscroll-contain scroll-py-1",
				"border-2 border-border",
				"elevate",
				"bg-popover text-popover-foreground",
				"py-1",
				"focus:outline-none",
				"origin-[var(--transform-origin)]",
				"transition-[scale,opacity] duration-150 ease-out",
				"data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
				className,
			)}
			{...props}
		/>
	);
}

function Arrow({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Arrow>) {
	return <SelectPrimitive.Arrow className={cn("size-2 hidden", className)} {...props} />;
}

function List({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.List>) {
	return <SelectPrimitive.List className={cn(className)} {...props} />;
}

function Item({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
	return (
		<SelectPrimitive.Item
			className={cn(
				"grid grid-cols-[1fr_1rem] gap-2 items-center",
				"px-3 py-1.5 text-sm cursor-pointer select-none",
				"outline-none transition-colors duration-150 ease-out",
				"data-highlighted:bg-accent data-highlighted:text-accent-foreground",
				"data-disabled:pointer-events-none data-disabled:opacity-50",
				className,
			)}
			{...props}
		/>
	);
}

function ItemText({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ItemText>) {
	return <SelectPrimitive.ItemText className={cn(className)} {...props} />;
}

function ItemIndicator({
	className,
	...props
}: React.ComponentProps<typeof SelectPrimitive.ItemIndicator>) {
	return (
		<SelectPrimitive.ItemIndicator
			className={cn("size-4 text-accent-ink", className)}
			{...props}
		/>
	);
}

export const Select = Object.assign(Root, {
	Root,
	Trigger,
	Value,
	Icon,
	Portal,
	Positioner,
	Popup,
	Arrow,
	List,
	Item,
	ItemText,
	ItemIndicator,
});
