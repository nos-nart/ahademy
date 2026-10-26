"use client";

import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const gridVariants = tv({
	base: "grid",
	variants: {
		variant: {
			"2up": "grid-cols-1 md:grid-cols-2",
			"side-by-side": "grid-cols-2",
			"2-1": "grid-cols-1 md:grid-cols-[2fr_1fr]",
			"1-2": "grid-cols-1 md:grid-cols-[1fr_2fr]",
			"3up": "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
			"4up": "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
			"6up": "grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
			"1-2-4up": "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
			"auto-fit": "grid-cols-[repeat(auto-fit,minmax(240px,1fr))]",
			"auto-fill": "grid-cols-[repeat(auto-fill,minmax(240px,1fr))]",
		},
		cols: {
			1: "grid-cols-1",
			2: "grid-cols-2",
			3: "grid-cols-3",
			4: "grid-cols-4",
			5: "grid-cols-5",
			6: "grid-cols-6",
			7: "grid-cols-7",
			8: "grid-cols-8",
			9: "grid-cols-9",
			10: "grid-cols-10",
			11: "grid-cols-11",
			12: "grid-cols-12",
			none: "grid-cols-none",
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
		flow: {
			row: "grid-flow-row",
			col: "grid-flow-col",
			dense: "grid-flow-dense",
			"row-dense": "grid-flow-row-dense",
			"col-dense": "grid-flow-col-dense",
		},
		align: {
			start: "items-start",
			center: "items-center",
			end: "items-end",
			stretch: "items-stretch",
			baseline: "items-baseline",
		},
		justify: {
			start: "justify-start",
			center: "justify-center",
			end: "justify-end",
			between: "justify-between",
			around: "justify-around",
			evenly: "justify-evenly",
		},
	},
	defaultVariants: {
		gap: "base",
	},
});

export const gridItemVariants = tv({
	variants: {
		colSpan: {
			1: "col-span-1",
			2: "col-span-2",
			3: "col-span-3",
			4: "col-span-4",
			5: "col-span-5",
			6: "col-span-6",
			7: "col-span-7",
			8: "col-span-8",
			9: "col-span-9",
			10: "col-span-10",
			11: "col-span-11",
			12: "col-span-12",
			full: "col-span-full",
		},
		rowSpan: {
			1: "row-span-1",
			2: "row-span-2",
			3: "row-span-3",
			4: "row-span-4",
			5: "row-span-5",
			6: "row-span-6",
			full: "row-span-full",
		},
		colStart: {
			1: "col-start-1",
			2: "col-start-2",
			3: "col-start-3",
			4: "col-start-4",
			5: "col-start-5",
			6: "col-start-6",
			7: "col-start-7",
			8: "col-start-8",
			9: "col-start-9",
			10: "col-start-10",
			11: "col-start-11",
			12: "col-start-12",
			13: "col-start-13",
			auto: "col-start-auto",
		},
		rowStart: {
			1: "row-start-1",
			2: "row-start-2",
			3: "row-start-3",
			4: "row-start-4",
			5: "row-start-5",
			6: "row-start-6",
			7: "row-start-7",
			auto: "row-start-auto",
		},
	},
});

export interface GridProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof gridVariants> {
	as?: React.ElementType;
}

const GridRoot = React.forwardRef<HTMLDivElement, GridProps>(
	({ as: Comp = "div", className, variant, cols, gap, flow, align, justify, ...props }, ref) => {
		return (
			<Comp
				ref={ref}
				data-slot="grid"
				className={cn(gridVariants({ variant, cols, gap, flow, align, justify }), className)}
				{...props}
			/>
		);
	},
);
GridRoot.displayName = "Grid";

export interface GridItemProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof gridItemVariants> {
	as?: React.ElementType;
}

const GridItem = React.forwardRef<HTMLDivElement, GridItemProps>(
	({ as: Comp = "div", className, colSpan, rowSpan, colStart, rowStart, ...props }, ref) => {
		return (
			<Comp
				ref={ref}
				data-slot="grid-item"
				className={cn(gridItemVariants({ colSpan, rowSpan, colStart, rowStart }), className)}
				{...props}
			/>
		);
	},
);
GridItem.displayName = "GridItem";

export const Grid = Object.assign(GridRoot, {
	Item: GridItem,
});

export { GridItem };
