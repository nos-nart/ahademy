"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { cn } from "../lib/utils";
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider";

type DialogRole = "dialog" | "alertdialog";

const DialogRoleContext = React.createContext<DialogRole>("dialog");
const DialogOpenContext = React.createContext<boolean>(false);

function useDialogRole() {
	return React.useContext(DialogRoleContext);
}

function useDialogOpen() {
	return React.useContext(DialogOpenContext);
}

type StandardDialogRootProps = React.ComponentProps<typeof DialogPrimitive.Root> & {
	/**
	 * The ARIA role for the dialog.
	 * - `"dialog"` — Standard dialog for general-purpose modals (dismissible via outside click).
	 * - `"alertdialog"` — Alert dialog for destructive/confirmation flows (not dismissible via outside click).
	 * @default "dialog"
	 */
	role?: "dialog";
};

type AlertDialogRootProps = React.ComponentProps<typeof AlertDialogPrimitive.Root> & {
	role: "alertdialog";
};

export type DialogRootProps = StandardDialogRootProps | AlertDialogRootProps;

function Root(props: DialogRootProps) {
	const role = props.role ?? "dialog";
	const isOpen = Boolean(props.open ?? props.defaultOpen);

	if (role === "alertdialog") {
		const { role: _, children, ...rest } = props as AlertDialogRootProps;
		return (
			<DialogRoleContext.Provider value="alertdialog">
				<DialogOpenContext.Provider value={isOpen}>
					<AlertDialogPrimitive.Root {...rest}>{children}</AlertDialogPrimitive.Root>
				</DialogOpenContext.Provider>
			</DialogRoleContext.Provider>
		);
	}

	const { role: _, children, ...rest } = props as StandardDialogRootProps;
	return (
		<DialogRoleContext.Provider value="dialog">
			<DialogOpenContext.Provider value={isOpen}>
				<DialogPrimitive.Root {...rest}>{children}</DialogPrimitive.Root>
			</DialogOpenContext.Provider>
		</DialogRoleContext.Provider>
	);
}

function Trigger({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
	const role = useDialogRole();
	if (role === "alertdialog") {
		return (
			<AlertDialogPrimitive.Trigger
				className={cn(className)}
				{...(props as React.ComponentProps<typeof AlertDialogPrimitive.Trigger>)}
			/>
		);
	}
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
	const role = useDialogRole();
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;

	if (role === "alertdialog") {
		return (
			<AlertDialogPrimitive.Portal
				container={container}
				className={cn(className)}
				{...(props as React.ComponentProps<typeof AlertDialogPrimitive.Portal>)}
			>
				{children}
			</AlertDialogPrimitive.Portal>
		);
	}

	return (
		<DialogPrimitive.Portal container={container} className={cn(className)} {...props}>
			{children}
		</DialogPrimitive.Portal>
	);
}

function Overlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Backdrop>) {
	const role = useDialogRole();
	const baseClasses = cn(
		"fixed inset-0 isolate z-50 bg-black/40",
		"transition-opacity duration-150 ease-out",
		"data-ending-style:opacity-0 data-starting-style:opacity-0",
		className,
	);

	if (role === "alertdialog") {
		return (
			<AlertDialogPrimitive.Backdrop
				className={baseClasses}
				{...(props as React.ComponentProps<typeof AlertDialogPrimitive.Backdrop>)}
			/>
		);
	}

	return <DialogPrimitive.Backdrop className={baseClasses} {...props} />;
}

function Content({
	className,
	children,
	showCloseButton = true,
	container: containerProp,
	...props
}: React.ComponentProps<typeof DialogPrimitive.Popup> & {
	showCloseButton?: boolean;
	container?: PortalContainer;
}) {
	const role = useDialogRole();
	const isOpen = useDialogOpen();
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;

	const contentClasses = cn(
		"fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
		"w-[calc(100vw-2rem)] max-w-lg max-h-[90dvh] overflow-y-auto",
		"rounded border-2 border-border",
		"elevate",
		"bg-card text-card-foreground",
		"p-6",
		"focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
		"transition-[scale,opacity] duration-[180ms] ease-[var(--ease-out)]",
		"data-ending-style:opacity-0 data-ending-style:scale-95",
		"data-starting-style:opacity-0 data-starting-style:scale-95",
		"motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
		className,
	);

	const closeButton = showCloseButton && (
		<Close
			className={cn(
				"absolute top-3.5 right-3.5 size-8 inline-flex items-center justify-center",
				"rounded border border-border/80",
				"bg-background text-muted-foreground",
				"hover:not-disabled:border-primary-border hover:not-disabled:bg-accent hover:not-disabled:text-foreground",
				"active:not-disabled:scale-[0.96]",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
				"transition-[color,background-color,border-color,transform] duration-150 ease-out",
			)}
		>
			<svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden="true">
				<path
					d="M18 6L6 18M6 6l12 12"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
				/>
			</svg>
			<span className="sr-only">Close</span>
		</Close>
	);

	if (typeof document === "undefined") {
		if (!isOpen) {
			return null;
		}
		return (
			<div
				role={role}
				className={contentClasses}
				{...(props as React.ComponentProps<"div">)}
			>
				{children}
				{closeButton}
			</div>
		);
	}

	if (role === "alertdialog") {
		return (
			<AlertDialogPrimitive.Portal container={container}>
				<Overlay />
				<AlertDialogPrimitive.Popup
					className={contentClasses}
					{...(props as React.ComponentProps<typeof AlertDialogPrimitive.Popup>)}
				>
					{children}
					{closeButton}
				</AlertDialogPrimitive.Popup>
			</AlertDialogPrimitive.Portal>
		);
	}

	return (
		<DialogPrimitive.Portal container={container}>
			<Overlay />
			<DialogPrimitive.Popup className={contentClasses} {...props}>
				{children}
				{closeButton}
			</DialogPrimitive.Popup>
		</DialogPrimitive.Portal>
	);
}

function Header({ className, ...props }: React.ComponentProps<"div">) {
	return <div className={cn("flex flex-col gap-1.5 pr-10", className)} {...props} />;
}

function Footer({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"mt-6 flex flex-col-reverse gap-2 border-t border-border/70 pt-4 sm:flex-row sm:justify-end",
				className,
			)}
			{...props}
		/>
	);
}

function Title({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
	const role = useDialogRole();
	if (role === "alertdialog") {
		return (
			<AlertDialogPrimitive.Title
				className={cn("font-serif text-xl font-bold tracking-tight text-foreground", className)}
				{...(props as React.ComponentProps<typeof AlertDialogPrimitive.Title>)}
			/>
		);
	}
	return (
		<DialogPrimitive.Title
			className={cn("font-serif text-xl font-bold tracking-tight text-foreground", className)}
			{...props}
		/>
	);
}

function Description({
	className,
	...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
	const role = useDialogRole();
	if (role === "alertdialog") {
		return (
			<AlertDialogPrimitive.Description
				className={cn("text-sm text-muted-foreground", className)}
				{...(props as React.ComponentProps<typeof AlertDialogPrimitive.Description>)}
			/>
		);
	}
	return (
		<DialogPrimitive.Description
			className={cn("text-sm text-muted-foreground", className)}
			{...props}
		/>
	);
}

function Close({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
	const role = useDialogRole();
	if (role === "alertdialog") {
		return (
			<AlertDialogPrimitive.Close
				className={cn(className)}
				{...(props as React.ComponentProps<typeof AlertDialogPrimitive.Close>)}
			/>
		);
	}
	return <DialogPrimitive.Close className={cn(className)} {...props} />;
}

function Viewport({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Viewport>) {
	return (
		<DialogPrimitive.Viewport className={cn("max-h-[60vh] overflow-auto", className)} {...props} />
	);
}

export const Dialog = Object.assign(Root, {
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
	Viewport,
});

export {
	Root as DialogRoot,
	Trigger as DialogTrigger,
	Portal as DialogPortal,
	Overlay as DialogOverlay,
	Content as DialogContent,
	Header as DialogHeader,
	Footer as DialogFooter,
	Title as DialogTitle,
	Description as DialogDescription,
	Close as DialogClose,
	Viewport as DialogViewport,
};
