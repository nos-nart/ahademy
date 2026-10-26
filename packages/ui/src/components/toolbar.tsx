"use client";

import * as React from "react";
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar";
import { cn } from "../lib/utils";

export interface ToolbarRootProps extends React.ComponentProps<typeof ToolbarPrimitive.Root> {}

const ToolbarRoot = React.forwardRef<
	React.ComponentRef<typeof ToolbarPrimitive.Root>,
	ToolbarRootProps
>(({ className, ...props }, ref) => {
	return (
		<ToolbarPrimitive.Root
			ref={ref}
			data-slot="toolbar"
			className={cn(
				"inline-flex items-center gap-1 rounded border-2 border-border bg-background p-1 text-foreground",
				"elevate",
				className,
			)}
			{...props}
		/>
	);
});
ToolbarRoot.displayName = "Toolbar";

export interface ToolbarButtonProps extends React.ComponentProps<typeof ToolbarPrimitive.Button> {}

const ToolbarButton = React.forwardRef<
	React.ComponentRef<typeof ToolbarPrimitive.Button>,
	ToolbarButtonProps
>(({ className, ...props }, ref) => {
	return (
		<ToolbarPrimitive.Button
			ref={ref}
			data-slot="toolbar-button"
			className={cn(
				"inline-flex items-center justify-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-bold text-foreground",
				"transition-colors duration-150 ease-out",
				"hover:not-disabled:bg-muted active:not-disabled:bg-muted/80",
				"focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-border",
				"disabled:cursor-not-allowed disabled:opacity-50",
				"[&_svg]:size-3.5 [&_svg]:shrink-0",
				className,
			)}
			{...props}
		/>
	);
});
ToolbarButton.displayName = "Toolbar.Button";

export interface ToolbarSeparatorProps extends React.ComponentProps<
	typeof ToolbarPrimitive.Separator
> {}

const ToolbarSeparator = React.forwardRef<
	React.ComponentRef<typeof ToolbarPrimitive.Separator>,
	ToolbarSeparatorProps
>(({ className, ...props }, ref) => {
	return (
		<ToolbarPrimitive.Separator
			ref={ref}
			data-slot="toolbar-separator"
			className={cn(
				"shrink-0 bg-border mx-1",
				"data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
				"data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px",
				className,
			)}
			{...props}
		/>
	);
});
ToolbarSeparator.displayName = "Toolbar.Separator";

export interface ToolbarGroupProps extends React.ComponentProps<typeof ToolbarPrimitive.Group> {}

const ToolbarGroup = React.forwardRef<
	React.ComponentRef<typeof ToolbarPrimitive.Group>,
	ToolbarGroupProps
>(({ className, ...props }, ref) => {
	return (
		<ToolbarPrimitive.Group
			ref={ref}
			data-slot="toolbar-group"
			className={cn("inline-flex items-center gap-1", className)}
			{...props}
		/>
	);
});
ToolbarGroup.displayName = "Toolbar.Group";

export const Toolbar = Object.assign(ToolbarRoot, {
	Root: ToolbarRoot,
	Button: ToolbarButton,
	Separator: ToolbarSeparator,
	Group: ToolbarGroup,
});

export { ToolbarRoot, ToolbarButton, ToolbarSeparator, ToolbarGroup };
