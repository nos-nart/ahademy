"use client";

import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const badgeVariants = tv({
	base: "inline-flex items-center rounded-full border-2 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none",
	variants: {
		variant: {
			default: "border-primary-border bg-primary text-primary-foreground",
			secondary: "border-border bg-secondary text-secondary-foreground",
			destructive: "border-destructive-border bg-destructive text-destructive-foreground",
			outline: "border-border text-foreground",
		},
	},
	defaultVariants: {
		variant: "default",
	},
});

export interface BadgeProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
	return (
		<div
			data-slot="badge"
			data-variant={variant ?? "default"}
			className={cn(badgeVariants({ variant, className }))}
			{...props}
		/>
	);
}
