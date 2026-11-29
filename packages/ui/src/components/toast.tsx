"use client";

import * as React from "react";
import {
	Toast as ToastPrimitive,
	type ToastManagerAddOptions,
	type ToastObject,
} from "@base-ui/react/toast";
import { tv, type VariantProps } from "tailwind-variants";
import { CheckCircle2, AlertTriangle, AlertOctagon, Info as InfoIcon, X } from "lucide-react";
import { cn } from "../lib/utils";
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider";

const toastVariants = tv({
	base: [
		"relative flex w-full flex-col gap-1 rounded border-2 p-4 text-sm text-foreground",
		"elevate",
		"bg-background border-border",
		"transition-[translate,scale,opacity] duration-200 ease-out",
	],
	variants: {
		variant: {
			default: "bg-background border-border",
			success:
				"bg-success/10 border-success-border text-foreground [--elevate-color:var(--color-success-elevate)]",
			destructive:
				"bg-destructive/10 border-destructive-border text-foreground [--elevate-color:var(--color-destructive-elevate)]",
			warning:
				"bg-warning/10 border-warning-border text-foreground [--elevate-color:var(--color-warning-elevate)]",
			info: "bg-primary/10 border-primary-border text-foreground [--elevate-color:var(--color-primary-elevate)]",
		},
	},
	defaultVariants: {
		variant: "default",
	},
});

export type ToastVariant = VariantProps<typeof toastVariants>["variant"];

export interface ToastCustomOptions {
	variant?: ToastVariant;
	content?: React.ReactNode;
	actions?: React.ReactNode;
	bump?: boolean;
}

export type ToastOptions<Data extends object = object> = ToastObject<Data> & ToastCustomOptions;

export type ToastManagerOptions<Data extends object = object> = ToastManagerAddOptions<Data> &
	ToastCustomOptions;

function wrapManagerMethods<
	T extends {
		add: (options: ToastManagerOptions<object>) => string;
		update: (id: string, options: Partial<ToastManagerOptions<object>>) => void;
		promise: <TData>(
			promise: Promise<TData>,
			options: {
				loading: ToastManagerOptions<object>;
				success: ToastManagerOptions<object> | ((data: TData) => ToastManagerOptions<object>);
				error: ToastManagerOptions<object> | ((error: Error) => ToastManagerOptions<object>);
			},
		) => Promise<TData>;
	}
>(manager: T) {
	return {
		...manager,
		add: (options: ToastManagerOptions<object>) => {
			return manager.add(options);
		},
		update: (id: string, options: Partial<ToastManagerOptions<object>>) => {
			return manager.update(id, options);
		},
		promise: <TData,>(
			promise: Promise<TData>,
			options: {
				loading: ToastManagerOptions<object>;
				success: ToastManagerOptions<object> | ((data: TData) => ToastManagerOptions<object>);
				error: ToastManagerOptions<object> | ((error: Error) => ToastManagerOptions<object>);
			},
		) => {
			return manager.promise(promise, options);
		},
	};
}

export const useToastManager = () => {
	const manager = ToastPrimitive.useToastManager();
	return {
		...wrapManagerMethods(manager),
		toasts: manager.toasts as Array<ToastOptions<object>>,
	};
};

export const createToastManager = () => {
	return wrapManagerMethods(ToastPrimitive.createToastManager());
};

export interface ToasterProps {
	children?: React.ReactNode;
	container?: PortalContainer;
	toastManager?: ReturnType<typeof createToastManager>;
}

function ToastIcon({ variant }: { variant?: ToastVariant }) {
	switch (variant) {
		case "success":
			return <CheckCircle2 className="size-4 shrink-0 text-success" />;
		case "destructive":
			return <AlertOctagon className="size-4 shrink-0 text-destructive" />;
		case "warning":
			return <AlertTriangle className="size-4 shrink-0 text-warning" />;
		case "info":
			return <InfoIcon className="size-4 shrink-0 text-primary-border" />;
		default:
			return null;
	}
}

function ToastList() {
	const { toasts } = useToastManager();

	return toasts.map((toast) => (
		<ToastPrimitive.Root
			key={toast.id}
			toast={toast}
			data-slot="toast-root"
			className={cn(
				"relative w-full max-w-sm select-none",
				toastVariants({ variant: toast.variant }),
				"data-ending-style:opacity-0 data-ending-style:translate-y-4 data-ending-style:scale-95",
				"data-starting-style:opacity-0 data-starting-style:translate-y-4 data-starting-style:scale-95",
			)}
		>
			<ToastPrimitive.Content className="flex flex-col gap-1.5">
				{toast.content ?? (
					<div className="flex items-start gap-2.5">
						<ToastIcon variant={toast.variant} />
						<div className="flex flex-1 flex-col gap-1 overflow-hidden">
							<ToastPrimitive.Title
								data-slot="toast-title"
								className="text-sm font-bold leading-tight text-foreground"
							/>
							<ToastPrimitive.Description
								data-slot="toast-description"
								className="text-xs text-muted-foreground leading-normal"
							/>
							{toast.actions && <div className="mt-2 flex items-center gap-2">{toast.actions}</div>}
						</div>
					</div>
				)}
				<ToastPrimitive.Close
					data-slot="toast-close"
					aria-label="Close"
					className={cn(
						"absolute top-2 right-2 inline-flex size-5 items-center justify-center rounded",
						"text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
						"focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-border",
					)}
				>
					<X className="size-3.5" />
				</ToastPrimitive.Close>
			</ToastPrimitive.Content>
		</ToastPrimitive.Root>
	));
}

export function Toaster({ children, container: containerProp, toastManager }: ToasterProps) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;

	return (
		<ToastPrimitive.Provider toastManager={toastManager}>
			{children}
			<ToastPrimitive.Portal container={container}>
				<ToastPrimitive.Viewport
					data-slot="toast-viewport"
					className="fixed right-4 bottom-4 z-50 flex flex-col gap-2.5 max-w-[calc(100vw-2rem)] w-96 sm:right-6 sm:bottom-6"
				>
					<ToastList />
				</ToastPrimitive.Viewport>
			</ToastPrimitive.Portal>
		</ToastPrimitive.Provider>
	);
}

function ToastRoot(props: React.ComponentProps<typeof ToastPrimitive.Root>) {
	return <ToastPrimitive.Root {...props} />;
}

function ToastContent(props: React.ComponentProps<typeof ToastPrimitive.Content>) {
	return <ToastPrimitive.Content {...props} />;
}

function ToastTitle(props: React.ComponentProps<typeof ToastPrimitive.Title>) {
	return <ToastPrimitive.Title {...props} />;
}

function ToastDescription(props: React.ComponentProps<typeof ToastPrimitive.Description>) {
	return <ToastPrimitive.Description {...props} />;
}

function ToastAction(props: React.ComponentProps<typeof ToastPrimitive.Action>) {
	return <ToastPrimitive.Action {...props} />;
}

function ToastClose(props: React.ComponentProps<typeof ToastPrimitive.Close>) {
	return <ToastPrimitive.Close {...props} />;
}

function ToastViewport(props: React.ComponentProps<typeof ToastPrimitive.Viewport>) {
	return <ToastPrimitive.Viewport {...props} />;
}

function ToastPortal({
	container: containerProp,
	...props
}: React.ComponentProps<typeof ToastPrimitive.Portal> & {
	container?: PortalContainer;
}) {
	const contextContainer = usePortalContainer();
	const container = containerProp ?? contextContainer ?? undefined;
	return <ToastPrimitive.Portal container={container} {...props} />;
}

export const Toast = Object.assign(ToastRoot, {
	Root: ToastRoot,
	Content: ToastContent,
	Title: ToastTitle,
	Description: ToastDescription,
	Action: ToastAction,
	Close: ToastClose,
	Viewport: ToastViewport,
	Portal: ToastPortal,
	Provider: Toaster,
});

export {
	ToastRoot,
	ToastContent,
	ToastTitle,
	ToastDescription,
	ToastAction,
	ToastClose,
	ToastViewport,
	ToastPortal,
	toastVariants,
};
