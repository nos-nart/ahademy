"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { cn } from "../lib/utils";
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider";

function Root<Value = unknown, Multiple extends boolean | undefined = false>(
	props: React.ComponentProps<typeof ComboboxPrimitive.Root<Value, Multiple>>,
) {
	return <ComboboxPrimitive.Root<Value, Multiple> {...props} />;
}

function Input({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Input>) {
	return (
		<ComboboxPrimitive.Input
			className={cn(
				"flex h-9 w-full rounded border-2 border-border bg-background px-3 py-1.5 text-sm",
				"elevate",
				"placeholder:text-muted-foreground",
				"focus:outline-none focus:border-primary-border focus:elevate-primary",
				"disabled:cursor-not-allowed disabled:opacity-50",
				"aria-invalid:border-destructive-border aria-invalid:elevate-destructive data-[invalid]:border-destructive-border data-[invalid]:elevate-destructive",
				"transition-[border-color,box-shadow] duration-150 ease-out",
				className,
			)}
			{...props}
		/>
	);
}

function Trigger({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Trigger>) {
	return (
		<ComboboxPrimitive.Trigger
			className={cn(
				"inline-flex items-center justify-between gap-2",
				"h-9 rounded px-3 text-sm font-medium",
				"border-2 border-border bg-background text-foreground",
				"elevate",
				"transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out active:scale-[0.98]",
				"focus:outline-none focus:border-primary-border focus:elevate-primary",
				"disabled:pointer-events-none disabled:opacity-50",
				"data-open:border-primary-border data-open:elevate-primary",
				className,
			)}
			{...props}
		/>
	);
}

function Icon({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Icon>) {
	return (
		<ComboboxPrimitive.Icon
			className={cn(
				"size-4 shrink-0 text-muted-foreground transition-transform duration-150 ease-out data-open:rotate-180",
				className,
			)}
			{...props}
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className="size-4"
			>
				<path d="M6 9l6 6 6-6" />
			</svg>
		</ComboboxPrimitive.Icon>
	);
}

function Clear({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Clear>) {
	return (
		<ComboboxPrimitive.Clear
			className={cn(
				"inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground focus:outline-none transition-colors duration-150 ease-out",
				className,
			)}
			{...props}
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className="size-3.5"
			>
				<line x1="18" y1="6" x2="6" y2="18" />
				<line x1="6" y1="6" x2="18" y2="18" />
			</svg>
		</ComboboxPrimitive.Clear>
	);
}

function Portal({
	container: containerProp,
	...props
}: React.ComponentProps<typeof ComboboxPrimitive.Portal> & {
	container?: PortalContainer;
}) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	return <ComboboxPrimitive.Portal container={container} {...props} />;
}

function Positioner({
	className,
	sideOffset = 4,
	...props
}: React.ComponentProps<typeof ComboboxPrimitive.Positioner>) {
	return (
		<ComboboxPrimitive.Positioner
			sideOffset={sideOffset}
			className={cn("z-50", className)}
			{...props}
		/>
	);
}

function Popup({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Popup>) {
	return (
		<ComboboxPrimitive.Popup
			className={cn(
				"min-w-(--anchor-width) max-h-60 overflow-auto rounded",
				"border-2 border-border bg-background text-foreground",
				"elevate-muted py-1",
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

function List({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.List>) {
	return <ComboboxPrimitive.List className={cn("p-1", className)} {...props} />;
}

function Item({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Item>) {
	return (
		<ComboboxPrimitive.Item
			className={cn(
				"relative flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-sm px-2.5 py-1.5 text-sm outline-none",
				"data-highlighted:bg-accent data-highlighted:text-accent-foreground",
				"data-disabled:pointer-events-none data-disabled:opacity-50",
				"transition-colors duration-150 ease-out",
				className,
			)}
			{...props}
		/>
	);
}

function Value(props: React.ComponentProps<typeof ComboboxPrimitive.Value>) {
	return <ComboboxPrimitive.Value {...props} />;
}

function ItemText({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
	return (
		<span className={cn("truncate font-medium", className)} {...props}>
			{children}
		</span>
	);
}

function ItemIndicator({
	className,
	children,
	...props
}: React.ComponentProps<typeof ComboboxPrimitive.ItemIndicator>) {
	return (
		<ComboboxPrimitive.ItemIndicator
			className={cn("flex size-4 shrink-0 items-center justify-center text-primary", className)}
			{...props}
		>
			{children ?? (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-3.5"
				>
					<polyline points="20 6 9 17 4 12" />
				</svg>
			)}
		</ComboboxPrimitive.ItemIndicator>
	);
}

function Empty({
	className,
	children = "No options found",
	...props
}: React.ComponentProps<typeof ComboboxPrimitive.Empty>) {
	return (
		<ComboboxPrimitive.Empty
			className={cn("px-3 py-4 text-center text-sm text-muted-foreground", className)}
			{...props}
		>
			{children}
		</ComboboxPrimitive.Empty>
	);
}

function Group({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Group>) {
	return <ComboboxPrimitive.Group className={cn("py-1", className)} {...props} />;
}

function GroupLabel({
	className,
	...props
}: React.ComponentProps<typeof ComboboxPrimitive.GroupLabel>) {
	return (
		<ComboboxPrimitive.GroupLabel
			className={cn(
				"px-2.5 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider",
				className,
			)}
			{...props}
		/>
	);
}

function Chips({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Chips>) {
	return (
		<ComboboxPrimitive.Chips
			className={cn(
				"flex flex-wrap items-center gap-1.5 p-1 rounded border-2 border-border bg-background elevate min-h-9",
				className,
			)}
			{...props}
		/>
	);
}

function Chip({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Chip>) {
	return (
		<ComboboxPrimitive.Chip
			className={cn(
				"inline-flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5 text-xs font-medium text-foreground border border-border",
				className,
			)}
			{...props}
		/>
	);
}

function ChipRemove({
	className,
	...props
}: React.ComponentProps<typeof ComboboxPrimitive.ChipRemove>) {
	return (
		<ComboboxPrimitive.ChipRemove
			className={cn(
				"inline-flex size-3.5 items-center justify-center rounded text-muted-foreground hover:text-foreground focus:outline-none transition-colors duration-150 ease-out",
				className,
			)}
			{...props}
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className="size-3"
			>
				<line x1="18" y1="6" x2="6" y2="18" />
				<line x1="6" y1="6" x2="18" y2="18" />
			</svg>
		</ComboboxPrimitive.ChipRemove>
	);
}

export const Combobox = Object.assign(Root, {
	Root,
	Input,
	Trigger,
	Value,
	Icon,
	Clear,
	Portal,
	Positioner,
	Popup,
	List,
	Item,
	ItemText,
	ItemIndicator,
	Empty,
	Group,
	GroupLabel,
	Chips,
	Chip,
	ChipRemove,
});
