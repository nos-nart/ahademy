"use client";

import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const loaderVariants = tv({
	base: "inline-flex items-center justify-center animate-spin text-current",
	variants: {
		size: {
			sm: "size-4",
			md: "size-6",
			lg: "size-8",
			xl: "size-12",
		},
		variant: {
			default: "text-foreground",
			primary: "text-primary",
			destructive: "text-destructive",
			muted: "text-muted-foreground",
		},
	},
	defaultVariants: {
		size: "md",
		variant: "default",
	},
});

export interface LoaderProps
	extends React.SVGAttributes<SVGSVGElement>, VariantProps<typeof loaderVariants> {
	/** Accessible label for screen readers */
	label?: string;
}

const LoaderSpinner = React.forwardRef<SVGSVGElement, LoaderProps>(
	({ className, size, variant, label = "Loading...", ...props }, ref) => {
		return (
			<svg
				ref={ref}
				viewBox="0 0 24 24"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
				className={cn(loaderVariants({ size, variant, className }))}
				role="status"
				aria-label={label}
				{...props}
			>
				<circle
					cx="12"
					cy="12"
					r="9.5"
					stroke="currentColor"
					strokeWidth="2.5"
					strokeLinecap="round"
					className="opacity-25"
				/>
				<circle
					cx="12"
					cy="12"
					r="9.5"
					stroke="currentColor"
					strokeWidth="2.5"
					strokeLinecap="round"
					strokeDasharray="40 100"
				/>
			</svg>
		);
	},
);
LoaderSpinner.displayName = "LoaderSpinner";

export interface LoaderTextProps extends React.HTMLAttributes<HTMLSpanElement> {
	/** Show animated dots after the text */
	dots?: boolean;
}

const LoaderText = React.forwardRef<HTMLSpanElement, LoaderTextProps>(
	({ className, dots = true, children = "Loading", ...props }, ref) => {
		return (
			<span
				ref={ref}
				className={cn(
					"inline-flex items-center text-sm font-medium text-muted-foreground",
					className,
				)}
				{...props}
			>
				{children}
				{dots && <span className="inline-flex overflow-hidden animate-pulse">...</span>}
			</span>
		);
	},
);
LoaderText.displayName = "LoaderText";

export interface LoaderDotsProps extends React.HTMLAttributes<HTMLDivElement> {
	size?: "sm" | "md" | "lg";
}

const LoaderDots = React.forwardRef<HTMLDivElement, LoaderDotsProps>(
	({ className, size = "md", ...props }, ref) => {
		const dotSize = size === "sm" ? "size-1.5" : size === "lg" ? "size-3" : "size-2";
		return (
			<div
				ref={ref}
				className={cn("inline-flex items-center gap-1.5", className)}
				role="status"
				aria-label="Loading..."
				{...props}
			>
				<span
					className={cn("rounded-full bg-current animate-bounce [animation-delay:-0.3s]", dotSize)}
				/>
				<span
					className={cn("rounded-full bg-current animate-bounce [animation-delay:-0.15s]", dotSize)}
				/>
				<span className={cn("rounded-full bg-current animate-bounce", dotSize)} />
			</div>
		);
	},
);
LoaderDots.displayName = "LoaderDots";

export const Spinner = LoaderSpinner;

export const Loader = Object.assign(LoaderSpinner, {
	Spinner: LoaderSpinner,
	Text: LoaderText,
	Dots: LoaderDots,
});
