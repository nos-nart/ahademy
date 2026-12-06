"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const buttonVariants = tv({
	base: [
		"inline-flex items-center justify-center gap-2",
		"rounded whitespace-nowrap font-medium",
		"transition-[color,background-color,border-color,box-shadow,transform,translate,scale] duration-150 ease-out",
		"disabled:pointer-events-none disabled:opacity-50",
		"[&_svg]:pointer-events-none [&_svg]:shrink-0",
		"border-2",
		"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
		"active:not-disabled:translate-y-0.5",
	],
	variants: {
		variant: {
			default: [
				"bg-primary text-primary-foreground",
				"hover:not-disabled:gradient-hover-primary",
				"focus:not-hover:not-disabled:gradient-hover-primary",
				"elevate elevate-primary",
				"border-primary-border",
			],
			secondary: [
				"bg-secondary text-secondary-foreground",
				"hover:not-disabled:border-primary-border hover:not-disabled:elevate-primary",
				"focus:not-hover:not-disabled:border-primary-border focus:not-hover:not-disabled:elevate-primary",
				"elevate",
				"border-border",
			],
			destructive: [
				"bg-destructive-surface text-destructive-surface-foreground",
				"hover:not-disabled:gradient-hover-destructive",
				"focus:not-hover:not-disabled:gradient-hover-destructive",
				"elevate elevate-destructive",
				"border-destructive-border",
			],
			outline: [
				"border border-border bg-background text-foreground",
				"hover:not-disabled:bg-accent hover:not-disabled:text-accent-foreground",
				"focus:not-hover:not-disabled:bg-accent focus:not-hover:not-disabled:text-accent-foreground",
			],
			ghost: [
				"text-foreground",
				"border-none",
				"hover:not-disabled:bg-accent hover:not-disabled:text-accent-foreground",
				"focus:not-hover:not-disabled:bg-accent focus:not-hover:not-disabled:text-accent-foreground",
			],
			link: [
				"text-accent-ink underline-offset-4",
				"hover:not-disabled:underline",
				"focus:not-hover:not-disabled:underline",
				"border-transparent",
			],
		},
		size: {
			xs: "min-h-7 px-2.5 py-1 text-xs",
			sm: "min-h-8 px-3 py-1 text-xs",
			md: "min-h-9 py-1.5 px-4 text-sm",
			lg: "min-h-11 py-2 px-6 text-base",
			icon: "size-9",
		},
	},
	defaultVariants: {
		variant: "default",
		size: "md",
	},
});

type BaseButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: VariantProps<typeof buttonVariants>["variant"] | undefined;
	className?: string | undefined;
};

type StandardButtonProps = BaseButtonProps & {
	size?: "xs" | "sm" | "md" | "lg" | undefined;
};

type IconOnlyAccessibleNameProps =
	| {
			/** Required for icon-only buttons to provide an accessible label for screen readers. */
			"aria-label": string;
			"aria-labelledby"?: string | undefined;
			title?: string | undefined;
	  }
	| {
			"aria-label"?: string | undefined;
			/** References an element that provides the accessible label for screen readers. */
			"aria-labelledby": string;
			title?: string | undefined;
	  }
	| {
			/** Used as a fallback accessible label for icon-only buttons. */
			title: string;
			"aria-label"?: string | undefined;
			"aria-labelledby"?: string | undefined;
	  };

type IconButtonProps = Omit<BaseButtonProps, "title" | "aria-label" | "aria-labelledby"> &
	IconOnlyAccessibleNameProps & {
		size: "icon";
	};

export type ButtonProps = StandardButtonProps | IconButtonProps;

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	({ className, variant, size, ...props }, ref) => {
		return (
			<ButtonPrimitive
				ref={ref}
				data-slot="button"
				data-variant={variant ?? "default"}
				className={cn(buttonVariants({ variant, size, className }))}
				{...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
			/>
		);
	},
);
Button.displayName = "Button";
