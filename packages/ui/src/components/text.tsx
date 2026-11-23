"use client";

import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const textVariants = tv({
	base: "",
	variants: {
		variant: {
			heading1: "text-3xl font-bold tracking-tight text-foreground",
			heading2: "text-2xl font-bold tracking-tight text-foreground",
			heading3: "text-xl font-semibold tracking-tight text-foreground",
			heading4: "text-lg font-semibold text-foreground",
			body: "text-base text-foreground",
			muted: "text-sm text-muted-foreground",
			accent: "text-sm font-medium text-accent-ink",
			destructive: "text-sm font-medium text-destructive",
			mono: "font-mono text-sm text-foreground",
			lead: "text-lg text-muted-foreground",
			large: "text-lg font-semibold text-foreground",
			small: "text-xs font-medium text-muted-foreground",
		},
		size: {
			xs: "text-xs",
			sm: "text-sm",
			base: "text-base",
			lg: "text-lg",
			xl: "text-xl",
			"2xl": "text-2xl",
			"3xl": "text-3xl",
			"4xl": "text-4xl",
		},
		weight: {
			light: "font-light",
			normal: "font-normal",
			medium: "font-medium",
			semibold: "font-semibold",
			bold: "font-bold",
			extrabold: "font-extrabold",
		},
		align: {
			left: "text-left",
			center: "text-center",
			right: "text-right",
			justify: "text-justify",
		},
		truncate: {
			true: "truncate min-w-0",
		},
		italic: {
			true: "italic",
		},
		underline: {
			true: "underline underline-offset-4",
		},
	},
	defaultVariants: {
		variant: "body",
	},
});

export type TextElement =
	| "p"
	| "span"
	| "div"
	| "h1"
	| "h2"
	| "h3"
	| "h4"
	| "h5"
	| "h6"
	| "label"
	| "code"
	| "kbd"
	| "small"
	| "strong"
	| "em"
	| "time"
	| "blockquote";

export interface TextProps
	extends React.HTMLAttributes<HTMLElement>, VariantProps<typeof textVariants> {
	as?: TextElement | React.ElementType;
}

const defaultElementMap: Record<string, TextElement> = {
	heading1: "h1",
	heading2: "h2",
	heading3: "h3",
	heading4: "h4",
	body: "p",
	muted: "p",
	accent: "span",
	destructive: "span",
	mono: "code",
	lead: "p",
	large: "p",
	small: "small",
};

export const Text = React.forwardRef<HTMLElement, TextProps>(
	(
		{
			as,
			variant = "body",
			size,
			weight,
			align,
			truncate,
			italic,
			underline,
			className,
			children,
			...props
		},
		ref,
	) => {
		const Comp = (as ?? (variant ? defaultElementMap[variant] : "p") ?? "p") as React.ElementType;

		return (
			<Comp
				ref={ref}
				data-slot="text"
				data-variant={variant}
				className={cn(
					textVariants({
						variant,
						size,
						weight,
						align,
						truncate,
						italic,
						underline,
					}),
					className,
				)}
				{...props}
			>
				{children}
			</Comp>
		);
	},
);

Text.displayName = "Text";
