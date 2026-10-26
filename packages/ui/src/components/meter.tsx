"use client";

import * as React from "react";
import { Meter as MeterPrimitive } from "@base-ui/react/meter";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

const meterIndicatorVariants = tv({
	base: "h-full rounded-full transition-[width] duration-300 ease-out",
	variants: {
		variant: {
			default: "bg-primary",
			success: "bg-success",
			warning: "bg-warning",
			destructive: "bg-destructive",
		},
	},
	defaultVariants: {
		variant: "default",
	},
});

export type MeterVariant = VariantProps<typeof meterIndicatorVariants>["variant"];

export interface MeterRootProps extends React.ComponentProps<typeof MeterPrimitive.Root> {}

function MeterRoot({ className, ...props }: MeterRootProps) {
	return (
		<MeterPrimitive.Root
			data-slot="meter"
			className={cn("flex w-full flex-col gap-1.5", className)}
			{...props}
		/>
	);
}

export interface MeterTrackProps extends React.ComponentProps<typeof MeterPrimitive.Track> {}

function MeterTrack({ className, ...props }: MeterTrackProps) {
	return (
		<MeterPrimitive.Track
			data-slot="meter-track"
			className={cn(
				"relative h-2 w-full overflow-hidden rounded-full bg-muted",
				className,
			)}
			{...props}
		/>
	);
}

export interface MeterIndicatorProps
	extends
		React.ComponentProps<typeof MeterPrimitive.Indicator>,
		VariantProps<typeof meterIndicatorVariants> {}

function MeterIndicator({ className, variant, ...props }: MeterIndicatorProps) {
	return (
		<MeterPrimitive.Indicator
			data-slot="meter-indicator"
			className={(state) =>
				cn(
					meterIndicatorVariants({ variant }),
					typeof className === "function" ? className(state) : className,
				)
			}
			{...props}
		/>
	);
}

export interface MeterLabelProps extends React.ComponentProps<typeof MeterPrimitive.Label> {}

function MeterLabel({ className, ...props }: MeterLabelProps) {
	return (
		<MeterPrimitive.Label
			data-slot="meter-label"
			className={cn("text-xs font-semibold text-foreground", className)}
			{...props}
		/>
	);
}

export interface MeterValueProps extends React.ComponentProps<typeof MeterPrimitive.Value> {}

function MeterValue({ className, ...props }: MeterValueProps) {
	return (
		<MeterPrimitive.Value
			data-slot="meter-value"
			className={cn("text-xs font-mono font-medium text-muted-foreground tabular-nums", className)}
			{...props}
		/>
	);
}

export interface SimpleMeterProps
	extends
		React.ComponentProps<typeof MeterPrimitive.Root>,
		VariantProps<typeof meterIndicatorVariants> {
	/** Label text displayed above the track */
	label?: React.ReactNode;
	/** Custom formatted value text displayed instead of percentage */
	customValue?: React.ReactNode;
	/** Whether to display the value text */
	showValue?: boolean;
	/** Track className */
	trackClassName?: string;
	/** Indicator className */
	indicatorClassName?: string;
}

function MeterComponent({
	label,
	customValue,
	showValue = true,
	variant = "default",
	trackClassName,
	indicatorClassName,
	className,
	children,
	...props
}: SimpleMeterProps) {
	if (children) {
		return (
			<MeterRoot className={className} {...props}>
				{children}
			</MeterRoot>
		);
	}

	return (
		<MeterRoot className={className} {...props}>
			{(label || showValue || customValue) && (
				<div className="flex items-center justify-between gap-2">
					{label && <MeterLabel>{label}</MeterLabel>}
					{customValue ? (
						<span className="text-xs font-mono font-medium text-muted-foreground tabular-nums">
							{customValue}
						</span>
					) : (
						showValue && <MeterValue />
					)}
				</div>
			)}
			<MeterTrack className={trackClassName}>
				<MeterIndicator variant={variant} className={indicatorClassName} />
			</MeterTrack>
		</MeterRoot>
	);
}

export const Meter = Object.assign(MeterComponent, {
	Root: MeterRoot,
	Track: MeterTrack,
	Indicator: MeterIndicator,
	Label: MeterLabel,
	Value: MeterValue,
});

export { MeterRoot, MeterTrack, MeterIndicator, MeterLabel, MeterValue, meterIndicatorVariants };
