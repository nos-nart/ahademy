"use client";

import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const stackVariants = tv({
	base: "flex",
	variants: {
		direction: {
			vertical: "flex-col",
			horizontal: "flex-row",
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
		wrap: {
			nowrap: "flex-nowrap",
			wrap: "flex-wrap",
			"wrap-reverse": "flex-wrap-reverse",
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
	},
	defaultVariants: {
		direction: "vertical",
		align: "stretch",
		justify: "start",
		wrap: "nowrap",
		gap: "base",
	},
});

export interface StackProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof stackVariants> {
	as?: React.ElementType;
	divider?: React.ReactNode;
}

const StackRoot = React.forwardRef<HTMLDivElement, StackProps>(
	(
		{
			as: Comp = "div",
			className,
			direction = "vertical",
			align,
			justify,
			wrap,
			gap,
			divider,
			children,
			...props
		},
		ref,
	) => {
		const validChildren = React.Children.toArray(children).filter(React.isValidElement);

		let content = children;
		if (divider && validChildren.length > 1) {
			const fallbackCounts = new Map<string, number>();
			content = validChildren.map((child, index) => {
				const isLast = index === validChildren.length - 1;
				const seenCount = fallbackCounts.get("stack") ?? 0;
				fallbackCounts.set("stack", seenCount + 1);
				const resolvedKey =
					child.key ?? (seenCount === 0 ? "stack" : `stack#${seenCount}`);
				return (
					<React.Fragment key={resolvedKey}>
						{child}
						{!isLast && divider}
					</React.Fragment>
				);
			});
		}

		return (
			<Comp
				ref={ref}
				data-slot="stack"
				data-direction={direction}
				className={cn(stackVariants({ direction, align, justify, wrap, gap }), className)}
				{...props}
			>
				{content}
			</Comp>
		);
	},
);

StackRoot.displayName = "Stack";

export const HStack = React.forwardRef<HTMLDivElement, Omit<StackProps, "direction">>(
	({ align = "center", gap = "base", ...props }, ref) => {
		return <StackRoot ref={ref} direction="horizontal" align={align} gap={gap} {...props} />;
	},
);
HStack.displayName = "HStack";

export const VStack = React.forwardRef<HTMLDivElement, Omit<StackProps, "direction">>(
	({ align = "stretch", gap = "base", ...props }, ref) => {
		return <StackRoot ref={ref} direction="vertical" align={align} gap={gap} {...props} />;
	},
);
VStack.displayName = "VStack";

export const Stack = Object.assign(StackRoot, {
	Horizontal: HStack,
	Vertical: VStack,
});
