"use client"

import { progress, type ProgressOptions } from "@ui-sdk/core/progress"
import * as React from "react"
import { cn } from "../lib/utils"
import {
	mergeUiSdkPartProps,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"

export interface UiProgressProps {
	readonly value: number | null
	readonly min?: number | undefined
	readonly max?: number | undefined
	readonly "aria-label"?: string | undefined
	readonly label?: string | undefined
	readonly className?: string | undefined
	readonly trackClassName?: string | undefined
	readonly indicatorClassName?: string | undefined
	readonly dataSlot?: string | undefined
}

export function UiProgress({
	value,
	min = 0,
	max = 100,
	"aria-label": ariaLabel,
	label,
	className,
	trackClassName,
	indicatorClassName,
	dataSlot
}: UiProgressProps) {
	const options: ProgressOptions = {
		value,
		min,
		max
	}
	const handle = useUiSdkPrimitive(progress, options)
	const rootPart = useUiSdkPart(handle, "root")
	const trackPart = useUiSdkPart(handle, "track")
	const indicatorPart = useUiSdkPart(handle, "indicator")
	const labelPart = useUiSdkPart(handle, "label")

	const percent =
		rootPart.state.percent !== null
			? Math.min(100, Math.max(0, rootPart.state.percent))
			: 0
	const scaleRatio = percent / 100

	return (
		<div
			{...mergeUiSdkPartProps(rootPart.props, {
				"aria-label": label === undefined ? ariaLabel : undefined,
				className: cn("w-full space-y-1", className)
			})}
		>
			{label !== undefined ? (
				<span
					{...mergeUiSdkPartProps(labelPart.props, {
						className: "block text-xs font-medium text-foreground"
					})}
				>
					{label}
				</span>
			) : null}
			<div
				{...mergeUiSdkPartProps(trackPart.props, {
					className: cn(
						"relative h-2.5 w-full overflow-hidden rounded-full border border-border bg-muted",
						trackClassName
					)
				})}
			>
				<div
					{...mergeUiSdkPartProps(indicatorPart.props, {
						"data-slot": dataSlot ?? "progress-indicator",
						style: {
							width: "100%",
							transform: `scaleX(${scaleRatio})`,
							transformOrigin: "left center"
						},
						className: cn(
							"h-full bg-primary transition-transform duration-200 ease-out",
							indicatorClassName
						)
					})}
				/>
			</div>
		</div>
	)
}
