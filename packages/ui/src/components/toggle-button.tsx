"use client";

import * as React from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const toggleButtonVariants = tv({
	base: [
		"inline-flex items-center justify-center gap-2",
		"rounded whitespace-nowrap font-medium",
		"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
		"disabled:pointer-events-none disabled:opacity-50",
		"[&_svg]:pointer-events-none [&_svg]:shrink-0",
		"border-2",
		"focus:outline-none",
		"active:not-disabled:translate-y-0.5 active:not-disabled:scale-[0.98]",
	],
	variants: {
		variant: {
			default: [
				"bg-background text-foreground",
				"elevate",
				"border-border",
				"hover:not-disabled:bg-accent hover:not-disabled:text-accent-foreground hover:not-disabled:border-primary-border hover:not-disabled:elevate-primary",
				"focus:not-hover:not-disabled:bg-accent focus:not-hover:not-disabled:text-accent-foreground",
				"data-pressed:bg-primary data-pressed:text-primary-foreground data-pressed:border-primary-border data-pressed:elevate-primary",
				"data-[pressed]:hover:not-disabled:bg-primary data-[pressed]:hover:not-disabled:text-primary-foreground data-[pressed]:hover:not-disabled:border-primary-border data-[pressed]:hover:not-disabled:elevate-primary data-[pressed]:hover:not-disabled:gradient-hover-primary",
			],
			outline: [
				"bg-background text-foreground",
				"border border-border",
				"hover:not-disabled:bg-accent hover:not-disabled:text-accent-foreground",
				"focus:not-hover:not-disabled:bg-accent focus:not-hover:not-disabled:text-accent-foreground",
				"data-pressed:bg-primary data-pressed:text-primary-foreground",
				"data-[pressed]:hover:not-disabled:bg-primary data-[pressed]:hover:not-disabled:text-primary-foreground data-[pressed]:hover:not-disabled:gradient-hover-primary",
			],
		},
		size: {
			sm: "px-3 text-xs",
			md: "py-1 px-4 text-sm",
			lg: "py-2 px-6 text-base",
			icon: "size-9",
		},
	},
	defaultVariants: {
		variant: "default",
		size: "md",
	},
});

type BaseToggleButtonProps = Omit<
	React.ComponentProps<typeof TogglePrimitive>,
	"className" | "size"
> & {
	variant?: VariantProps<typeof toggleButtonVariants>["variant"];
	className?: string;
};

type StandardToggleButtonProps = BaseToggleButtonProps & {
	size?: "sm" | "md" | "lg";
};

type IconOnlyAccessibleNameProps =
	| {
			/** Required for icon-only buttons to provide an accessible label for screen readers. */
			"aria-label": string;
			"aria-labelledby"?: string;
			title?: string;
	  }
	| {
			"aria-label"?: string;
			/** References an element that provides the accessible label for screen readers. */
			"aria-labelledby": string;
			title?: string;
	  }
	| {
			/** Used as a fallback accessible label for icon-only buttons. */
			title: string;
			"aria-label"?: string;
			"aria-labelledby"?: string;
	  };

type IconToggleButtonProps = Omit<
	BaseToggleButtonProps,
	"title" | "aria-label" | "aria-labelledby"
> &
	IconOnlyAccessibleNameProps & {
		size: "icon";
	};

export type ToggleButtonProps = StandardToggleButtonProps | IconToggleButtonProps;

export function ToggleButton({ className, variant, size, ...props }: ToggleButtonProps) {
	return (
		<TogglePrimitive
			data-slot="toggle-button"
			className={cn(toggleButtonVariants({ variant, size, className }))}
			{...(props as React.ComponentProps<typeof TogglePrimitive>)}
		/>
	);
}
