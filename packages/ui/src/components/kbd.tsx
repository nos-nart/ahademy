"use client";

import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

const kbdVariants = tv({
	base: [
		"inline-flex items-center justify-center gap-1 font-mono font-bold leading-none select-none",
		"rounded border-2 border-border bg-muted/40 text-foreground",
		"elevate",
		"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
	],
	variants: {
		variant: {
			default: "border-border bg-muted/40 text-foreground",
			outline: "border-border bg-background text-foreground",
			ghost: "border-transparent bg-muted/30 shadow-none",
			primary:
				"border-primary-border bg-primary/10 text-foreground [--elevate-color:var(--color-primary-border)]",
		},
		size: {
			sm: "h-5 min-w-5 px-1 text-[10px]",
			md: "h-6 min-w-6 px-1.5 text-xs",
			lg: "h-7 min-w-7 px-2 text-sm",
		},
	},
	defaultVariants: {
		variant: "default",
		size: "md",
	},
});

export interface KbdProps
	extends React.HTMLAttributes<HTMLElement>, VariantProps<typeof kbdVariants> {
	/** Shortcut keys array or single key, e.g. ["⌘", "K"] */
	keys?: string[];
}

const Kbd = React.forwardRef<HTMLElement, KbdProps>(
	({ className, variant, size, keys, children, ...props }, ref) => {
		const keyCounts = new Map<string, number>();
		const keyNodes = keys
			? keys.map((k, i) => {
					const seenCount = keyCounts.get(k) ?? 0;
					keyCounts.set(k, seenCount + 1);
					const itemKey = seenCount === 0 ? k : `${k}#${seenCount}`;
					return (
						<React.Fragment key={itemKey}>
							{i > 0 && <span className="text-muted-foreground/60">+</span>}
							<span>{k}</span>
						</React.Fragment>
					);
				})
			: children;

		return (
			<kbd
				ref={ref}
				data-slot="kbd"
				className={cn(kbdVariants({ variant, size, className }))}
				{...props}
			>
				{keyNodes}
			</kbd>
		);
	},
);
Kbd.displayName = "Kbd";

export { Kbd, kbdVariants };
