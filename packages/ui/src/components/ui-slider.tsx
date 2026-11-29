"use client"

import { slider, type SliderOptions } from "@ui-sdk/core/slider"
import * as React from "react"
import { cn } from "../lib/utils"
import {
	mergeUiSdkPartProps,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"

export interface UiSliderProps {
	readonly id?: string | undefined
	readonly value?: number | undefined
	readonly defaultValue?: number | undefined
	readonly min?: number | undefined
	readonly max?: number | undefined
	readonly step?: number | undefined
	readonly disabled?: boolean | undefined
	readonly "aria-label": string
	readonly onValueChange?: ((nextValue: number) => void) | undefined
	readonly className?: string | undefined
	readonly dataSlot?: string | undefined
}

export function UiSlider({
	id,
	value,
	defaultValue,
	min = 0,
	max = 100,
	step = 1,
	disabled = false,
	"aria-label": ariaLabel,
	onValueChange,
	className,
	dataSlot
}: UiSliderProps) {
	const options: SliderOptions<number | number[]> & {
		id?: string | undefined
	} = {
		min,
		max,
		step,
		disabled,
		...(id !== undefined ? { id } : {}),
		...(value !== undefined ? { value } : {}),
		...(defaultValue !== undefined ? { defaultValue } : {}),
		...(onValueChange !== undefined
			? {
					onValueChange: (nextVal) => {
						const resolved = Array.isArray(nextVal) ? nextVal[0] : nextVal
						if (typeof resolved === "number" && Number.isFinite(resolved)) {
							onValueChange(resolved)
						}
					}
				}
			: {})
	}

	const handle = useUiSdkPrimitive(slider, options)
	const rootPart = useUiSdkPart(handle, "root")
	const controlPart = useUiSdkPart(handle, "control")
	const trackPart = useUiSdkPart(handle, "track")
	const indicatorPart = useUiSdkPart(handle, "indicator")
	const thumbPart = useUiSdkPart(handle, "thumb", { index: 0 })
	const thumbInputPart = useUiSdkPart(handle, "thumb-input", { index: 0 })

	return (
		<div
			{...mergeUiSdkPartProps(rootPart.props, {
				"data-testid": dataSlot,
				className: cn(
					"relative flex w-full touch-none items-center py-2 select-none",
					className
				)
			})}
		>
			<div
				{...mergeUiSdkPartProps(controlPart.props, {
					className: "relative flex h-6 w-full items-center"
				})}
			>
				<div
					{...mergeUiSdkPartProps(trackPart.props, {
						className:
							"relative h-2 w-full overflow-hidden rounded-full border border-border bg-muted"
					})}
				>
					<div
						{...mergeUiSdkPartProps(indicatorPart.props, {
							className: "absolute inset-y-0 bg-primary"
						})}
					/>
				</div>
				<div
					{...mergeUiSdkPartProps(thumbPart.props, {
						className: cn(
							"size-5 rounded-full border-2 border-primary-border bg-background elevate",
							"focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
						)
					})}
				>
					<input
						{...mergeUiSdkPartProps(thumbInputPart.props, {
							"data-slot": dataSlot ?? "ui-slider-input",
							"aria-label": ariaLabel
						})}
					/>
				</div>
			</div>
		</div>
	)
}
