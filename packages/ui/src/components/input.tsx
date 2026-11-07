"use client";

import * as React from "react";
import { cn } from "../lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
	({ className, type, ...props }, ref) => {
		return (
			<input
				type={type}
				data-slot="input"
				className={cn(
					"flex h-10 w-full rounded border-2 border-border bg-background px-3 py-2 text-sm text-foreground",
					"elevate",
					"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
					"placeholder:text-muted-foreground",
					"focus:outline-none focus:border-primary-border focus:elevate-primary",
					"aria-invalid:border-destructive-border aria-invalid:focus:border-destructive-border aria-invalid:focus:elevate-destructive",
					"data-[invalid]:border-destructive-border data-[invalid]:focus:border-destructive-border data-[invalid]:focus:elevate-destructive",
					"disabled:cursor-not-allowed disabled:opacity-50",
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
