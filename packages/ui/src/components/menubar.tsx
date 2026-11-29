"use client";

import * as React from "react";
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Check, ChevronRight, Circle } from "lucide-react";

import { usePortalContainer, type PortalContainer } from "../lib/portal-provider";
import { cn } from "../lib/utils";

const MenubarMenu = MenuPrimitive.Root;
const MenubarGroup = MenuPrimitive.Group;
function MenubarPortal({
	container: containerProp,
	...props
}: MenuPrimitive.Portal.Props & { container?: PortalContainer }) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	return <MenuPrimitive.Portal container={container} {...props} />;
}
const MenubarSub = MenuPrimitive.SubmenuRoot;
const MenubarRadioGroup = MenuPrimitive.RadioGroup;

function Menubar({ className, ...props }: MenubarPrimitive.Props) {
	return (
		<MenubarPrimitive
			data-slot="menubar"
			className={cn(
				"flex h-9 items-center space-x-1 rounded border-2 border-border bg-background p-1",
				"elevate",
				className,
			)}
			{...props}
		/>
	);
}

function MenubarTrigger({ className, ...props }: MenuPrimitive.Trigger.Props) {
	return (
		<MenuPrimitive.Trigger
			data-slot="menubar-trigger"
			className={cn(
				"flex cursor-default select-none items-center rounded-sm px-3 py-1 text-sm font-medium outline-none",
				"focus:bg-accent focus:text-accent-foreground data-active:bg-accent data-active:text-accent-foreground",
				className,
			)}
			{...props}
		/>
	);
}

function MenubarSubTrigger({
	className,
	inset,
	children,
	...props
}: MenuPrimitive.SubmenuTrigger.Props & {
	inset?: boolean;
}) {
	return (
		<MenuPrimitive.SubmenuTrigger
			data-slot="menubar-sub-trigger"
			className={cn(
				"flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors duration-150 ease-out",
				"focus:bg-accent focus:text-accent-foreground data-active:bg-accent data-active:text-accent-foreground",
				inset && "pl-8",
				className,
			)}
			{...props}
		>
			{children}
			<ChevronRight className="ml-auto h-4 w-4" />
		</MenuPrimitive.SubmenuTrigger>
	);
}

function MenubarSubContent({
	className,
	container: containerProp,
	...props
}: MenuPrimitive.Popup.Props & { container?: PortalContainer }) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	return (
		<MenuPrimitive.Portal container={container} data-slot="menubar-sub-portal">
			<MenuPrimitive.Positioner sideOffset={2} alignOffset={-4}>
				<MenuPrimitive.Popup
					data-slot="menubar-sub-content"
					className={cn(
						"z-50 min-w-[8rem] overflow-hidden rounded border-2 border-border bg-popover p-1 text-popover-foreground",
						"elevate",
						"origin-[var(--transform-origin)] transition-[scale,opacity] duration-150 ease-out",
						"data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
						className,
					)}
					{...props}
				/>
			</MenuPrimitive.Positioner>
		</MenuPrimitive.Portal>
	);
}

function MenubarContent({
	className,
	sideOffset = 4,
	alignOffset = -4,
	container: containerProp,
	...props
}: MenuPrimitive.Popup.Props & {
	sideOffset?: number;
	alignOffset?: number;
	container?: PortalContainer;
}) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	return (
		<MenuPrimitive.Portal container={container} data-slot="menubar-portal">
			<MenuPrimitive.Positioner sideOffset={sideOffset} alignOffset={alignOffset}>
				<MenuPrimitive.Popup
					data-slot="menubar-content"
					className={cn(
						"z-50 min-w-[12rem] overflow-hidden rounded border-2 border-border bg-popover p-1 text-popover-foreground",
						"elevate",
						"origin-[var(--transform-origin)] transition-[scale,opacity] duration-150 ease-out",
						"data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
						className,
					)}
					{...props}
				/>
			</MenuPrimitive.Positioner>
		</MenuPrimitive.Portal>
	);
}

function MenubarItem({
	className,
	inset,
	...props
}: MenuPrimitive.Item.Props & {
	inset?: boolean;
}) {
	return (
		<MenuPrimitive.Item
			data-slot="menubar-item"
			className={cn(
				"relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors duration-150 ease-out",
				"focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
				inset && "pl-8",
				className,
			)}
			{...props}
		/>
	);
}

function MenubarCheckboxItem({
	className,
	children,
	checked,
	...props
}: MenuPrimitive.CheckboxItem.Props) {
	return (
		<MenuPrimitive.CheckboxItem
			data-slot="menubar-checkbox-item"
			className={cn(
				"relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors duration-150 ease-out",
				"focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
				className,
			)}
			checked={checked}
			{...props}
		>
			<span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
				<MenuPrimitive.CheckboxItemIndicator>
					<Check className="h-4 w-4" />
				</MenuPrimitive.CheckboxItemIndicator>
			</span>
			{children}
		</MenuPrimitive.CheckboxItem>
	);
}

function MenubarRadioItem({ className, children, ...props }: MenuPrimitive.RadioItem.Props) {
	return (
		<MenuPrimitive.RadioItem
			data-slot="menubar-radio-item"
			className={cn(
				"relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors duration-150 ease-out",
				"focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
				className,
			)}
			{...props}
		>
			<span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
				<MenuPrimitive.RadioItemIndicator>
					<Circle className="h-2 w-2 fill-current" />
				</MenuPrimitive.RadioItemIndicator>
			</span>
			{children}
		</MenuPrimitive.RadioItem>
	);
}

function MenubarLabel({
	className,
	inset,
	...props
}: MenuPrimitive.GroupLabel.Props & {
	inset?: boolean;
}) {
	return (
		<MenuPrimitive.GroupLabel
			data-slot="menubar-label"
			className={cn("px-2 py-1.5 text-sm font-semibold", inset && "pl-8", className)}
			{...props}
		/>
	);
}

function MenubarSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
	return (
		<MenuPrimitive.Separator
			data-slot="menubar-separator"
			className={cn("-mx-1 my-1 h-px bg-border", className)}
			{...props}
		/>
	);
}

function MenubarShortcut({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
	return (
		<span
			data-slot="menubar-shortcut"
			className={cn("ml-auto text-xs tracking-widest text-muted-foreground", className)}
			{...props}
		/>
	);
}

export {
	Menubar,
	MenubarMenu,
	MenubarTrigger,
	MenubarContent,
	MenubarItem,
	MenubarSeparator,
	MenubarLabel,
	MenubarCheckboxItem,
	MenubarRadioGroup,
	MenubarRadioItem,
	MenubarPortal,
	MenubarSubContent,
	MenubarSubTrigger,
	MenubarGroup,
	MenubarSub,
	MenubarShortcut,
};
