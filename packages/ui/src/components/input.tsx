"use client";

import * as React from "react";
import { cn } from "../lib/utils";

type InputVariant = "default" | "outline";

const INPUT_VARIANT_CLASSES = {
	default:
		"border-2 border-border bg-background elevate focus:border-primary-border focus:elevate-primary aria-invalid:focus:elevate-destructive data-[invalid]:focus:elevate-destructive",
	outline:
		"border border-border bg-background hover:not-disabled:border-primary-border/70 focus:border-primary-border focus-visible:ring-2 focus-visible:ring-ring",
} as const satisfies Record<InputVariant, string>;

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	variant?: InputVariant | undefined;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
	({ className, type, variant = "default", ...props }, ref) => {
		return (
			<input
				type={type}
				data-slot="input"
				data-variant={variant}
				className={cn(
					"flex h-10 w-full rounded px-3 py-2 text-sm text-foreground",
					"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
					"placeholder:text-muted-foreground",
					"focus:outline-none",
					"aria-invalid:border-destructive-border aria-invalid:focus:border-destructive-border",
					"data-[invalid]:border-destructive-border data-[invalid]:focus:border-destructive-border",
					"disabled:cursor-not-allowed disabled:opacity-50",
					INPUT_VARIANT_CLASSES[variant],
					className,
				)}
				ref={ref}
				{...props}
			/>
		);
	},
);
Input.displayName = "Input";

export { Input };
