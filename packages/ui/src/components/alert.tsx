"use client";

import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";
import { X } from "lucide-react";

const alertVariants = tv({
	base: [
		"relative flex items-start gap-3 rounded border-2 p-4 text-sm",
		"[&_svg]:pointer-events-none [&_svg]:shrink-0",
		"elevate",
	],
	variants: {
		variant: {
			default: [
				"bg-background text-foreground border-border",
				"[--elevate-color:var(--color-muted)]",
			],
			destructive: [
				"bg-destructive text-destructive-foreground border-destructive-border",
				"[--elevate-color:var(--color-destructive-elevate)]",
			],
			success: [
				"bg-success text-success-foreground border-success-border",
				"[--elevate-color:var(--color-success-elevate)]",
			],
			warning: [
				"bg-warning text-warning-foreground border-warning-border",
				"[--elevate-color:var(--color-warning-elevate)]",
			],
		},
	},
	defaultVariants: {
		variant: "default",
	},
});

export interface AlertProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {}

function AlertRoot({ className, variant, ...props }: AlertProps) {
	return (
		<div
			data-slot="alert"
			role="alert"
			className={cn(alertVariants({ variant, className }))}
			{...props}
		/>
	);
}

function AlertTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
	return (
		<h5 data-slot="alert-title" className={cn("font-semibold leading-5", className)} {...props} />
	);
}

function AlertDescription({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="alert-description"
			className={cn("text-sm [&_p]:leading-relaxed", className)}
			{...props}
		/>
	);
}

function AlertIcon({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
	return <div data-slot="alert-icon" className={cn("mt-0.5", className)} {...props} />;
}

function AlertClose({
	className,
	onClick,
	...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
	return (
		<button
			data-slot="alert-close"
			type="button"
			onClick={onClick}
			className={cn(
				"ml-auto inline-flex size-5 shrink-0 items-center justify-center rounded",
				"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
				"hover:not-disabled:opacity-80",
				"focus:outline-none",
				className,
			)}
			aria-label="Close"
			{...props}
		>
			<X className="size-3.5" />
		</button>
	);
}

export const Alert = Object.assign(AlertRoot, {
	Root: AlertRoot,
	Title: AlertTitle,
	Description: AlertDescription,
	Icon: AlertIcon,
	Close: AlertClose,
});

export { alertVariants };
