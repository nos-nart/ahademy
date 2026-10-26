"use client";

import * as React from "react";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import { cn } from "../lib/utils";

export interface FieldsetRootProps extends React.ComponentProps<typeof FieldsetPrimitive.Root> {}

function FieldsetRoot({ className, ...props }: FieldsetRootProps) {
	return (
		<FieldsetPrimitive.Root
			data-slot="fieldset"
			className={cn(
				"flex flex-col gap-4 rounded border-2 border-border p-4 bg-background",
				"elevate",
				className,
			)}
			{...props}
		/>
	);
}

export interface FieldsetLegendProps extends React.ComponentProps<
	typeof FieldsetPrimitive.Legend
> {}

function FieldsetLegend({ className, ...props }: FieldsetLegendProps) {
	return (
		<FieldsetPrimitive.Legend
			data-slot="fieldset-legend"
			className={cn("px-1 text-sm font-bold text-foreground", className)}
			{...props}
		/>
	);
}

export const Fieldset = Object.assign(FieldsetRoot, {
	Root: FieldsetRoot,
	Legend: FieldsetLegend,
});

export { FieldsetRoot, FieldsetLegend };
