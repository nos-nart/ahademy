"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cn } from "../lib/utils";

function Root<Value, Multiple extends boolean | undefined = false>(
	props: React.ComponentProps<typeof SelectPrimitive.Root<Value, Multiple>>,
) {
	return <SelectPrimitive.Root<Value, Multiple> {...props} />;
}

function Trigger({
	className,
	variant = "default",
	...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
	readonly variant?: "default" | "ghost" | undefined;
}) {
	return (
		<SelectPrimitive.Trigger
			data-variant={variant}
			className={cn(
				"inline-flex items-center justify-between gap-1.5",
				"rounded whitespace-nowrap text-sm font-medium",
				"transition-[color,background-color,border-color,box-shadow,translate,scale] duration-150 ease-out",
				"disabled:pointer-events-none disabled:opacity-50",
				"focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-border",
				variant === "ghost"
					? "h-7 min-w-0 border border-transparent bg-transparent px-2 py-1 text-muted-foreground hover:bg-muted/70 hover:text-foreground data-open:bg-muted/80 data-open:text-foreground"
					: "h-10 min-w-36 border-2 border-border elevate bg-background px-3 py-2 text-foreground active:not-disabled:translate-y-0.5 active:not-disabled:scale-[0.98] data-open:elevate-primary data-open:border-primary-border",
				className,
			)}
			{...props}
		/>
	);
}

function Value({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
	return <SelectPrimitive.Value className={cn(className)} {...props} />;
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

function Portal({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Portal>) {
	return <SelectPrimitive.Portal className={cn(className)} {...props} />;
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
				"border-2 border-border",
				"elevate-muted",
				"bg-background text-foreground",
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
		<SelectPrimitive.ItemIndicator className={cn("size-4 text-primary", className)} {...props} />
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
