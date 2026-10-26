"use client";

import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const flexVariants = tv({
	base: "flex",
	variants: {
		direction: {
			row: "flex-row",
			col: "flex-col",
			"row-reverse": "flex-row-reverse",
			"col-reverse": "flex-col-reverse",
		},
		wrap: {
			nowrap: "flex-nowrap",
			wrap: "flex-wrap",
			"wrap-reverse": "flex-wrap-reverse",
		},
		align: {
			start: "items-start",
			center: "items-center",
			end: "items-end",
			baseline: "items-baseline",
			stretch: "items-stretch",
		},
		justify: {
			start: "justify-start",
			center: "justify-center",
			end: "justify-end",
			between: "justify-between",
			around: "justify-around",
			evenly: "justify-evenly",
		},
		gap: {
			none: "gap-0",
			xs: "gap-1",
			sm: "gap-2",
			base: "gap-4",
			md: "gap-6",
			lg: "gap-8",
			xl: "gap-12",
		},
		inline: {
			true: "inline-flex",
			false: "flex",
		},
	},
	defaultVariants: {
		direction: "row",
		align: "stretch",
		justify: "start",
		wrap: "nowrap",
		gap: "none",
		inline: false,
	},
});

export interface FlexProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof flexVariants> {
	as?: React.ElementType;
}

export const Flex = React.forwardRef<HTMLDivElement, FlexProps>(
	(
		{ as: Comp = "div", className, direction, wrap, align, justify, gap, inline, ...props },
		ref,
	) => {
		return (
			<Comp
				ref={ref}
				data-slot="flex"
				className={cn(flexVariants({ direction, wrap, align, justify, gap, inline }), className)}
				{...props}
			/>
		);
	},
);

Flex.displayName = "Flex";
