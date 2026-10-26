"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider";

const sheetVariants = tv({
	base: "fixed z-50 gap-4 bg-background p-6 elevate-muted transition-transform ease-[cubic-bezier(0.32,0.72,0,1)] duration-300 data-starting-style:duration-300 data-ending-style:duration-300",
	variants: {
		side: {
			top: "inset-x-0 top-0 border-b-2 border-border data-ending-style:-translate-y-full data-starting-style:-translate-y-full",
			bottom:
				"inset-x-0 bottom-0 border-t-2 border-border data-ending-style:translate-y-full data-starting-style:translate-y-full",
			left: "inset-y-0 left-0 h-full w-3/4 border-r-2 border-border sm:max-w-sm data-ending-style:-translate-x-full data-starting-style:-translate-x-full",
			right:
				"inset-y-0 right-0 h-full w-3/4 border-l-2 border-border sm:max-w-sm data-ending-style:translate-x-full data-starting-style:translate-x-full",
		},
	},
	defaultVariants: {
		side: "right",
	},
});

function Root(props: React.ComponentProps<typeof DialogPrimitive.Root>) {
	return <DialogPrimitive.Root {...props} />;
}

function Trigger({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
	return <DialogPrimitive.Trigger className={cn(className)} {...props} />;
}

function Portal({
	className,
	container: containerProp,
	children,
	...props
}: React.ComponentProps<typeof DialogPrimitive.Portal> & {
	container?: PortalContainer;
}) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;

	return (
		<DialogPrimitive.Portal container={container} className={cn(className)} {...props}>
			{children}
		</DialogPrimitive.Portal>
	);
}

function Overlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Backdrop>) {
	return (
		<DialogPrimitive.Backdrop
			className={cn(
				"fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0",
				className,
			)}
			{...props}
		/>
	);
}

interface ContentProps
	extends React.ComponentProps<typeof DialogPrimitive.Popup>, VariantProps<typeof sheetVariants> {
	showCloseButton?: boolean;
	container?: PortalContainer;
}

function Content({
	className,
	children,
	side = "right",
	showCloseButton = true,
	container: containerProp,
	...props
}: ContentProps) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;

	return (
		<DialogPrimitive.Portal container={container}>
			<Overlay />
			<DialogPrimitive.Popup className={cn(sheetVariants({ side }), className)} {...props}>
				{children}
				{showCloseButton && (
					<DialogPrimitive.Close
						className={cn(
							"absolute right-4 top-4 size-6 inline-flex items-center justify-center rounded border-2 border-border bg-secondary text-secondary-foreground elevate hover:not-disabled:border-primary-border hover:not-disabled:elevate-primary active:not-disabled:translate-y-0.5 active:not-disabled:scale-[0.98] focus:outline-none transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out",
						)}
					>
						<svg viewBox="0 0 24 24" fill="none" className="size-4">
							<path
								d="M18 6L6 18M6 6l12 12"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
							/>
						</svg>
						<span className="sr-only">Close</span>
					</DialogPrimitive.Close>
				)}
			</DialogPrimitive.Popup>
		</DialogPrimitive.Portal>
	);
}

function Header({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div className={cn("flex flex-col gap-2 text-center sm:text-left", className)} {...props} />
	);
}

function Footer({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn("flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-6", className)}
			{...props}
		/>
	);
}

function Title({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
	return (
		<DialogPrimitive.Title
			className={cn("text-lg font-semibold text-foreground", className)}
			{...props}
		/>
	);
}

function Description({
	className,
	...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
	return (
		<DialogPrimitive.Description
			className={cn("text-sm text-muted-foreground", className)}
			{...props}
		/>
	);
}

function Close({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
	return <DialogPrimitive.Close className={cn(className)} {...props} />;
}

export const Sheet = Object.assign(Root, {
	Root,
	Trigger,
	Portal,
	Overlay,
	Content,
	Header,
	Footer,
	Title,
	Description,
	Close,
});

export {
	Root as SheetRoot,
	Trigger as SheetTrigger,
	Portal as SheetPortal,
	Overlay as SheetOverlay,
	Content as SheetContent,
	Header as SheetHeader,
	Footer as SheetFooter,
	Title as SheetTitle,
	Description as SheetDescription,
	Close as SheetClose,
	sheetVariants,
};
