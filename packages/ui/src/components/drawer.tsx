"use client";

import * as React from "react";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider";
import { cn } from "../lib/utils";

function Drawer({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Root>) {
	return <DrawerPrimitive.Root {...props} />;
}

function DrawerTrigger({
	className,
	...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
	return <DrawerPrimitive.Trigger className={cn(className)} {...props} />;
}

function DrawerPortal({
	className,
	container: containerProp,
	...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal> & {
	container?: PortalContainer;
}) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	return <DrawerPrimitive.Portal container={container} className={cn(className)} {...props} />;
}

function DrawerOverlay({
	className,
	...props
}: React.ComponentProps<typeof DrawerPrimitive.Backdrop>) {
	return (
		<DrawerPrimitive.Backdrop
			className={cn(
				"fixed inset-0 isolate z-50 bg-black/40 backdrop-blur-sm",
				"transition-opacity duration-300 ease-out",
				"data-ending-style:opacity-0 data-starting-style:opacity-0",
				className,
			)}
			{...props}
		/>
	);
}

const DrawerContent = React.forwardRef<
	React.ElementRef<typeof DrawerPrimitive.Popup>,
	React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Popup> & {
		side?: "top" | "bottom" | "left" | "right";
		container?: PortalContainer;
	}
>(({ className, side = "bottom", container: containerProp, children, ...props }, ref) => {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	return (
		<DrawerPrimitive.Portal container={container}>
			<DrawerOverlay />
			<DrawerPrimitive.Popup
				ref={ref}
				className={cn(
					"fixed z-50 flex flex-col bg-background outline-none border-2 border-border elevate",
					"transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
					side === "bottom" &&
						"inset-x-0 bottom-0 mt-24 h-auto max-h-[96%] rounded-t data-ending-style:translate-y-full data-starting-style:translate-y-full border-b-0",
					side === "top" &&
						"inset-x-0 top-0 mb-24 h-auto max-h-[96%] rounded-b data-ending-style:-translate-y-full data-starting-style:-translate-y-full border-t-0",
					side === "left" &&
						"inset-y-0 left-0 w-3/4 max-w-sm rounded-r data-ending-style:-translate-x-full data-starting-style:-translate-x-full border-l-0",
					side === "right" &&
						"inset-y-0 right-0 w-3/4 max-w-sm rounded-l data-ending-style:translate-x-full data-starting-style:translate-x-full border-r-0",
					className,
				)}
				{...props}
			>
				{(side === "bottom" || side === "top") && (
					<div
						className={cn(
							"mx-auto mt-4 h-1.5 w-[100px] rounded-full bg-muted",
							side === "top" && "mb-4 mt-auto",
						)}
					/>
				)}
				{children}
			</DrawerPrimitive.Popup>
		</DrawerPrimitive.Portal>
	);
});
DrawerContent.displayName = "DrawerContent";

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
	return <div className={cn("grid gap-1.5 p-4 text-center sm:text-left", className)} {...props} />;
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
	return <div className={cn("mt-auto flex flex-col gap-2 p-4", className)} {...props} />;
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
	return (
		<DrawerPrimitive.Title
			className={cn("text-lg font-semibold leading-none tracking-tight", className)}
			{...props}
		/>
	);
}

function DrawerDescription({
	className,
	...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
	return (
		<DrawerPrimitive.Description
			className={cn("text-sm text-muted-foreground", className)}
			{...props}
		/>
	);
}

function DrawerClose({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Close>) {
	return <DrawerPrimitive.Close className={cn(className)} {...props} />;
}

export {
	Drawer,
	DrawerTrigger,
	DrawerPortal,
	DrawerOverlay,
	DrawerContent,
	DrawerHeader,
	DrawerFooter,
	DrawerTitle,
	DrawerDescription,
	DrawerClose,
};
