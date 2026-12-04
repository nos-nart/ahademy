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

type UiSegmentedControlVariant = "default" | "subtle" | "underline"

interface UiSegmentedControlContextValue {
	readonly handle: SegmentedControlHandle
	readonly variant: UiSegmentedControlVariant
}

const UiSegmentedControlContext =
	React.createContext<UiSegmentedControlContextValue | null>(null)

function useUiSegmentedControlContext(): UiSegmentedControlContextValue {
	const context = React.useContext(UiSegmentedControlContext)
	if (context === null) {
		throw new Error(
			"UiSegmentedControl.Item must be rendered inside UiSegmentedControl.Root"
		)
	}
	return context
}

const SEGMENTED_ROOT_VARIANT_CLASSES = {
	default:
		"inline-flex items-center rounded border-2 border-border bg-secondary p-0.5 elevate data-[orientation=vertical]:flex-col",
	subtle:
		"inline-flex items-center gap-0.5 rounded-sm border border-border/80 bg-muted/75 p-0.5 data-[orientation=vertical]:flex-col",
	underline: "inline-flex items-stretch gap-1 bg-transparent p-0"
} as const satisfies Record<UiSegmentedControlVariant, string>

const SEGMENTED_ITEM_VARIANT_CLASSES = {
	default:
		"inline-flex items-center justify-center gap-1 rounded-sm px-2 py-1 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-[checked]:bg-primary data-[checked]:text-primary-foreground data-[checked]:hover:bg-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
	subtle:
		"inline-flex items-center justify-center gap-1.5 rounded-sm px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-[color,background-color,box-shadow] duration-150 ease-out hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-[checked]:bg-background data-[checked]:font-semibold data-[checked]:text-foreground data-[checked]:ring-1 data-[checked]:ring-inset data-[checked]:ring-border/85 data-[checked]:[&_svg]:text-accent-ink data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
	underline:
		"relative inline-flex items-center justify-center gap-1.5 px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background after:pointer-events-none after:absolute after:inset-x-1 after:bottom-0 after:h-[2px] after:rounded-full after:bg-transparent after:transition-colors after:duration-150 data-[checked]:font-semibold data-[checked]:text-foreground data-[checked]:after:bg-primary data-[checked]:[&_svg]:text-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
} as const satisfies Record<UiSegmentedControlVariant, string>

export interface UiSegmentedControlRootProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
	readonly value?: string | null | undefined
	readonly defaultValue?: string | null | undefined
	readonly onValueChange?: ((value: string | null) => void) | undefined
	readonly disabled?: boolean | undefined
	readonly readOnly?: boolean | undefined
	readonly loop?: boolean | undefined
	readonly orientation?: SegmentedControlOrientation | undefined
	readonly variant?: UiSegmentedControlVariant | undefined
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
			variant = "default",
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
		const contextValue = React.useMemo(
			() => ({ handle, variant }),
			[handle, variant]
		)

		return (
			<UiSegmentedControlContext.Provider value={contextValue}>
				<div
					{...mergeUiSdkPartProps(rootRestProps, {
						...props,
						"data-variant": variant,
						...(dataControlId !== undefined
							? { "data-control-id": dataControlId }
							: {}),
						className: cn(SEGMENTED_ROOT_VARIANT_CLASSES[variant], className)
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
		const { handle, variant } = useUiSegmentedControlContext()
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
					className: cn(SEGMENTED_ITEM_VARIANT_CLASSES[variant], className)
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
