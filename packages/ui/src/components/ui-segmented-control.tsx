"use client"

import {
	segmentedControl,
	type SegmentedControlOptions,
	type SegmentedControlOrientation
} from "@ui-sdk/core/segmented-control"
import * as React from "react"
import { cn } from "../lib/utils"
import {
	mergeUiSdkPartProps,
	type UiSdkPrimitiveHandle,
	useMergedUiSdkRef,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"

type SegmentedControlHandle = UiSdkPrimitiveHandle<
	SegmentedControlOptions<string>,
	ReturnType<typeof segmentedControl>["types"]["state"],
	ReturnType<typeof segmentedControl>["types"]["api"],
	ReturnType<typeof segmentedControl>["types"]["slots"]
>

const UiSegmentedControlContext =
	React.createContext<SegmentedControlHandle | null>(null)

function useUiSegmentedControlContext(): SegmentedControlHandle {
	const handle = React.useContext(UiSegmentedControlContext)
	if (handle === null) {
		throw new Error(
			"UiSegmentedControl.Item must be rendered inside UiSegmentedControl.Root"
		)
	}
	return handle
}

export interface UiSegmentedControlRootProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
	readonly value?: string | null | undefined
	readonly defaultValue?: string | null | undefined
	readonly onValueChange?: ((value: string | null) => void) | undefined
	readonly disabled?: boolean | undefined
	readonly readOnly?: boolean | undefined
	readonly loop?: boolean | undefined
	readonly orientation?: SegmentedControlOrientation | undefined
	readonly dataControlId?: string | undefined
}

export const UiSegmentedControlRoot = React.forwardRef<
	HTMLDivElement,
	UiSegmentedControlRootProps
>(
	(
		{
			value,
			defaultValue,
			onValueChange,
			disabled = false,
			readOnly = false,
			loop = true,
			orientation = "horizontal",
			dataControlId,
			className,
			children,
			...props
		},
		ref
	) => {
		const options: SegmentedControlOptions<string> & {
			id?: string | undefined
		} = {
			disabled,
			readOnly,
			loop,
			orientation
		}
		if (props.id !== undefined) {
			options.id = props.id
		}
		if (value !== undefined) {
			options.value = value
		}
		if (defaultValue !== undefined) {
			options.defaultValue = defaultValue
		}
		if (onValueChange !== undefined) {
			options.onValueChange = (nextValue) => {
				onValueChange(nextValue)
			}
		}
		const handle = useUiSdkPrimitive(segmentedControl, options)
		const rootPart = useUiSdkPart(handle, "root")
		const { ref: rootPartRef, ...rootRestProps } = rootPart.props
		const mergedRef = useMergedUiSdkRef(rootPartRef, ref)

		return (
			<UiSegmentedControlContext.Provider value={handle}>
				<div
					{...mergeUiSdkPartProps(rootRestProps, {
						...props,
						...(dataControlId !== undefined
							? { "data-control-id": dataControlId }
							: {}),
						className: cn(
							"inline-flex items-center rounded border-2 border-border bg-secondary p-0.5 elevate data-[orientation=vertical]:flex-col",
							className
						)
					})}
					ref={mergedRef}
				>
					{children}
				</div>
			</UiSegmentedControlContext.Provider>
		)
	}
)
UiSegmentedControlRoot.displayName = "UiSegmentedControl.Root"

export interface UiSegmentedControlItemProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	readonly value: string
	readonly disabled?: boolean | undefined
	readonly dataItemId?: string | undefined
}

export const UiSegmentedControlItem = React.forwardRef<
	HTMLButtonElement,
	UiSegmentedControlItemProps
>(
	(
		{
			value,
			disabled = false,
			dataItemId,
			className,
			onClick,
			onKeyDown,
			children,
			...props
		},
		ref
	) => {
		const handle = useUiSegmentedControlContext()
		const itemPart = useUiSdkPart(handle, "item", { value, disabled })
		const { ref: itemPartRef, ...itemRestProps } = itemPart.props
		const mergedRef = useMergedUiSdkRef(itemPartRef, ref)

		return (
			<button
				{...mergeUiSdkPartProps(itemRestProps, {
					...props,
					type: props.type ?? "button",
					...(dataItemId !== undefined ? { "data-item-id": dataItemId } : {}),
					onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
						if (itemPart.state.disabled) {
							event.preventDefault()
							return
						}
						onClick?.(event)
					},
					onKeyDown,
					className: cn(
						"inline-flex items-center justify-center gap-1 rounded-sm px-2 py-1 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-[checked]:bg-primary data-[checked]:text-primary-foreground data-[checked]:hover:bg-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
						className
					)
				})}
				ref={mergedRef}
			>
				{children}
			</button>
		)
	}
)
UiSegmentedControlItem.displayName = "UiSegmentedControl.Item"

export const UiSegmentedControl = {
	Root: UiSegmentedControlRoot,
	Item: UiSegmentedControlItem
}
