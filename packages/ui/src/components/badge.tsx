"use client";

import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const badgeVariants = tv({
	base: "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none",
	variants: {
		variant: {
			default: "border-primary-border bg-primary text-primary-foreground",
			secondary: "border-border/80 bg-secondary text-secondary-foreground",
			destructive: "border-destructive-border bg-destructive text-destructive-foreground",
			outline: "border-border/80 bg-transparent text-foreground",
			subtle: "border-transparent bg-muted text-muted-foreground",
			info: "border-primary-border/40 bg-primary/12 text-accent-ink",
			success: "border-success-border/40 bg-success/12 text-success-border",
			warning: "border-warning-border/40 bg-warning/15 text-warning-border",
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
