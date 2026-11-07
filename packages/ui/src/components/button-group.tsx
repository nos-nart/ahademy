"use client";

import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

const buttonGroupVariants = tv({
	base: [
		"flex w-fit items-stretch",
		"[&>button]:rounded-none [&>[data-slot=button]]:rounded-none",
		"[&>button]:relative [&>[data-slot=button]]:relative",
		"[&>button:hover]:z-10 [&>[data-slot=button]:hover]:z-10",
		"[&>button:focus-visible]:z-20 [&>[data-slot=button]:focus-visible]:z-20",
	],
	variants: {
		orientation: {
			horizontal: [
				"[&>button:not(:last-child)]:border-r [&>[data-slot=button]:not(:last-child)]:border-r",
				"[&>button:not(:first-child)]:border-l [&>[data-slot=button]:not(:first-child)]:border-l",
				"[&>button:first-child]:rounded-l [&>[data-slot=button]:first-child]:rounded-l",
				"[&>button:last-child]:rounded-r [&>[data-slot=button]:last-child]:rounded-r",
				"[&>[data-variant=outline]:not(:first-child)]:border-l-0",
			],
			vertical: [
				"flex-col",
				"[&>button:not(:last-child)]:border-b [&>[data-slot=button]:not(:last-child)]:border-b",
				"[&>button:not(:first-child)]:border-t [&>[data-slot=button]:not(:first-child)]:border-t",
				"[&>button:first-child]:rounded-t [&>[data-slot=button]:first-child]:rounded-t",
				"[&>button:last-child]:rounded-b [&>[data-slot=button]:last-child]:rounded-b",
				"[&>[data-variant=outline]:not(:first-child)]:border-t-0",
			],
		},
	},
	defaultVariants: {
		orientation: "horizontal",
	},
});

export interface ButtonGroupProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof buttonGroupVariants> {}

function ButtonGroup({ className, orientation, ...props }: ButtonGroupProps) {
	return (
		<div
			role="group"
			data-slot="button-group"
			data-orientation={orientation}
			className={cn(buttonGroupVariants({ orientation }), className)}
			{...props}
		/>
	);
}

function ButtonGroupSeparator({
	className,
	orientation = "vertical",
	...props
}: React.HTMLAttributes<HTMLDivElement> & {
	orientation?: "horizontal" | "vertical";
}) {
	return (
		<div
			role="separator"
			data-slot="button-group-separator"
			data-orientation={orientation}
			aria-orientation={orientation}
			className={cn(
				"bg-border self-stretch",
				orientation === "vertical" ? "w-auto" : "h-auto",
				className,
			)}
			{...props}
		/>
	);
}

export { ButtonGroup, ButtonGroupSeparator, buttonGroupVariants };
