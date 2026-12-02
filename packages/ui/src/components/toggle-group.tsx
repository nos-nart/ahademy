"use client";

import * as React from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";
import { toggleButtonVariants } from "./toggle-button";

interface ToggleGroupContextValue {
	variant?: VariantProps<typeof toggleButtonVariants>["variant"];
	size?: VariantProps<typeof toggleButtonVariants>["size"];
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
	variant: "default",
	size: "md",
});

function ToggleGroup({
	className,
	variant,
	size,
	children,
	...props
}: React.ComponentProps<typeof ToggleGroupPrimitive> & VariantProps<typeof toggleButtonVariants>) {
	const contextValue = React.useMemo(() => ({ variant, size }), [variant, size]);

	return (
		<ToggleGroupPrimitive
			data-slot="toggle-group"
			className={cn(
				"inline-flex items-center gap-0.5",
				"data-[orientation=vertical]:flex-col",
				className,
			)}
			{...props}
		>
			<ToggleGroupContext.Provider value={contextValue}>
				{children}
			</ToggleGroupContext.Provider>
		</ToggleGroupPrimitive>
	);
}

function ToggleGroupItem({
	className,
	variant,
	size,
	...props
}: Omit<React.ComponentProps<typeof TogglePrimitive>, "className"> & {
	className?: string;
} & VariantProps<typeof toggleButtonVariants>) {
	const context = React.useContext(ToggleGroupContext);
	const resolvedVariant = variant ?? context.variant ?? "default";
	const resolvedSize = size ?? context.size ?? "md";

	return (
		<TogglePrimitive
			data-slot="toggle-group-item"
			className={cn(
				toggleButtonVariants({ variant: resolvedVariant, size: resolvedSize, className }),
			)}
			{...props}
		/>
	);
}

export { ToggleGroup, ToggleGroupItem };
export type { ToggleGroupProps } from "@base-ui/react/toggle-group";
