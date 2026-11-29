"use client";

import * as React from "react";
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { ChevronDownIcon } from "lucide-react";
import { tv } from "tailwind-variants";

import { usePortalContainer, type PortalContainer } from "../lib/portal-provider";
import { cn } from "../lib/utils";

const navigationMenuTriggerStyle = tv({
	base: [
		"group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center rounded px-2.5 py-1.5 text-sm font-medium transition-colors duration-150 ease-out outline-none",
		"text-foreground hover:bg-muted focus:bg-muted",
		"focus-visible:ring-2 focus-visible:ring-primary-border focus-visible:outline-none",
		"disabled:pointer-events-none disabled:opacity-50",
		"data-popup-open:bg-muted/60 data-popup-open:hover:bg-muted data-open:bg-muted/60 data-open:hover:bg-muted data-open:focus:bg-muted",
		"data-active:bg-muted data-active:font-semibold data-active:text-foreground",
	],
});

function NavigationMenu({
	align = "start",
	className,
	children,
	...props
}: NavigationMenuPrimitive.Root.Props &
	Pick<NavigationMenuPrimitive.Positioner.Props, "align">) {
	return (
		<NavigationMenuPrimitive.Root
			data-slot="navigation-menu"
			className={cn(
				"group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
				className,
			)}
			{...props}
		>
			{children}
			<NavigationMenuPositioner align={align} />
		</NavigationMenuPrimitive.Root>
	);
}

function NavigationMenuList({
	className,
	...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.List>) {
	return (
		<NavigationMenuPrimitive.List
			data-slot="navigation-menu-list"
			className={cn(
				"group flex flex-1 list-none items-center justify-center gap-0.5",
				className,
			)}
			{...props}
		/>
	);
}

function NavigationMenuItem({
	className,
	...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Item>) {
	return (
		<NavigationMenuPrimitive.Item
			data-slot="navigation-menu-item"
			className={cn("relative", className)}
			{...props}
		/>
	);
}

function NavigationMenuTrigger({
	className,
	children,
	...props
}: NavigationMenuPrimitive.Trigger.Props) {
	return (
		<NavigationMenuPrimitive.Trigger
			data-slot="navigation-menu-trigger"
			className={cn(navigationMenuTriggerStyle(), "group", className)}
			{...props}
		>
			{children}{" "}
			<ChevronDownIcon
				className="relative top-px ml-1 size-3 transition duration-300 group-data-popup-open/navigation-menu-trigger:rotate-180 group-data-open/navigation-menu-trigger:rotate-180"
				aria-hidden="true"
			/>
		</NavigationMenuPrimitive.Trigger>
	);
}

function NavigationMenuContent({
	className,
	...props
}: NavigationMenuPrimitive.Content.Props) {
	return (
		<NavigationMenuPrimitive.Content
			data-slot="navigation-menu-content"
			className={cn(
				"data-ending-style:data-activation-direction=left:translate-x-[50%] data-ending-style:data-activation-direction=right:translate-x-[-50%] data-starting-style:data-activation-direction=left:translate-x-[-50%] data-starting-style:data-activation-direction=right:translate-x-[50%] h-full w-auto p-1.5 transition-[opacity,transform,translate] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)]",
				"group-data-[viewport=false]/navigation-menu:rounded group-data-[viewport=false]/navigation-menu:border-2 group-data-[viewport=false]/navigation-menu:border-border group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-popover-foreground group-data-[viewport=false]/navigation-menu:elevate group-data-[viewport=false]/navigation-menu:duration-300",
				"data-ending-style:opacity-0 data-starting-style:opacity-0",
				"**:data-[slot=navigation-menu-link]:focus-visible:outline-none **:data-[slot=navigation-menu-link]:focus-visible:ring-2 **:data-[slot=navigation-menu-link]:focus-visible:ring-ring",
				className,
			)}
			{...props}
		/>
	);
}

function NavigationMenuPositioner({
	className,
	side = "bottom",
	sideOffset = 8,
	align = "start",
	alignOffset = 0,
	container: containerProp,
	...props
}: NavigationMenuPrimitive.Positioner.Props & {
	container?: PortalContainer;
}) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	return (
		<NavigationMenuPrimitive.Portal container={container} data-slot="navigation-menu-portal">
			<NavigationMenuPrimitive.Positioner
				data-slot="navigation-menu-positioner"
				side={side}
				sideOffset={sideOffset}
				align={align}
				alignOffset={alignOffset}
				className={cn(
					"isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none data-[side=bottom]:before:top-[-10px] data-[side=bottom]:before:right-0 data-[side=bottom]:before:left-0",
					className,
				)}
				{...props}
			>
				<NavigationMenuPrimitive.Popup
					data-slot="navigation-menu-popup"
					className="data-[ending-style]:easing-[ease] xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded border-2 border-border bg-popover text-popover-foreground elevate transition-[opacity,transform,width,height,scale,translate] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-90 data-starting-style:opacity-0"
				>
					<NavigationMenuPrimitive.Viewport
						data-slot="navigation-menu-viewport"
						className="relative size-full overflow-hidden"
					/>
				</NavigationMenuPrimitive.Popup>
			</NavigationMenuPrimitive.Positioner>
		</NavigationMenuPrimitive.Portal>
	);
}

function NavigationMenuLink({
	className,
	...props
}: NavigationMenuPrimitive.Link.Props) {
	return (
		<NavigationMenuPrimitive.Link
			data-slot="navigation-menu-link"
			className={cn(
				"flex items-center gap-2 rounded px-2.5 py-1.5 text-sm font-medium transition-colors duration-150 ease-out outline-none no-underline",
				"text-foreground hover:bg-muted focus:bg-muted",
				"focus-visible:ring-2 focus-visible:ring-primary-border focus-visible:outline-none",
				"in-data-[slot=navigation-menu-content]:rounded-sm",
				"data-active:bg-muted data-active:font-semibold data-active:text-foreground data-active:hover:bg-muted data-active:focus:bg-muted",
				"[&_svg:not([class*='size-'])]:size-4",
				className,
			)}
			{...props}
		/>
	);
}

function NavigationMenuIndicator({
	className,
	...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Icon>) {
	return (
		<NavigationMenuPrimitive.Icon
			data-slot="navigation-menu-indicator"
			className={cn(
				"top-full z-1 flex h-1.5 items-end justify-center overflow-hidden",
				className,
			)}
			{...props}
		>
			<div className="relative top-[60%] h-2 w-2 rotate-45 border-t-2 border-l-2 border-border bg-popover" />
		</NavigationMenuPrimitive.Icon>
	);
}

const NavigationMenuViewport = NavigationMenuPositioner;

export {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuIndicator,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuPositioner,
	NavigationMenuViewport,
	navigationMenuTriggerStyle,
};
