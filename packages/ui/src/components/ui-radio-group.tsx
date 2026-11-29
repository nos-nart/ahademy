"use client"

import { radioGroup, type RadioGroupOptions } from "@ui-sdk/core/radio"
import * as React from "react"
import { cn } from "../lib/utils"
import {
	mergeUiSdkPartProps,
	type UiSdkPrimitiveHandle,
	useMergedUiSdkRef,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"

type RadioHandle = UiSdkPrimitiveHandle<
	RadioGroupOptions<string>,
	ReturnType<typeof radioGroup>["types"]["state"],
	ReturnType<typeof radioGroup>["types"]["api"],
	ReturnType<typeof radioGroup>["types"]["slots"]
>

const UiRadioGroupContext = React.createContext<RadioHandle | null>(null)

function useUiRadioGroupContext(): RadioHandle {
	const handle = React.useContext(UiRadioGroupContext)
	if (handle === null) {
		throw new Error(
			"UiRadioGroup.Item must be rendered inside UiRadioGroup.Root"
		)
	}
	return handle
}

export interface UiRadioGroupRootProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
	readonly value?: string | null | undefined
	readonly defaultValue?: string | null | undefined
	readonly disabled?: boolean | undefined
	readonly readOnly?: boolean | undefined
	readonly loop?: boolean | undefined
	readonly onValueChange?: ((value: string | null) => void) | undefined
}

const UiRadioGroupRoot = React.forwardRef<
	HTMLDivElement,
	UiRadioGroupRootProps
>(
	(
		{
			value,
			defaultValue,
			disabled = false,
			readOnly = false,
			loop = true,
			onValueChange,
			className,
			children,
			...props
		},
		ref
	) => {
		const options: RadioGroupOptions<string> = {
			disabled,
			readOnly,
			loop,
			...(value !== undefined ? { value } : {}),
			...(defaultValue !== undefined ? { defaultValue } : {}),
			...(onValueChange !== undefined
				? {
						onValueChange: (nextVal) => {
							onValueChange(nextVal)
						}
					}
				: {})
		}
		const handle = useUiSdkPrimitive(radioGroup, options)
		const groupPart = useUiSdkPart(handle, "group")
		const { ref: groupPartRef, ...groupRestProps } = groupPart.props
		const mergedRef = useMergedUiSdkRef(groupPartRef, ref)

		return (
			<UiRadioGroupContext.Provider value={handle}>
				<div
					{...mergeUiSdkPartProps(groupRestProps, {
						...props,
						className: cn("flex flex-col gap-2", className)
					})}
					ref={mergedRef}
				>
					{children}
				</div>
			</UiRadioGroupContext.Provider>
		)
	}
)
UiRadioGroupRoot.displayName = "UiRadioGroup.Root"

export interface UiRadioGroupItemProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	readonly value: string
	readonly disabled?: boolean | undefined
	readonly dataSlot?: string | undefined
}

const UiRadioGroupItem = React.forwardRef<
	HTMLButtonElement,
	UiRadioGroupItemProps
>(({ value, disabled = false, dataSlot, className, children, ...props }, ref) => {
	const handle = useUiRadioGroupContext()
	const rootPart = useUiSdkPart(handle, "root", { value, disabled })
	const { ref: rootPartRef, ...rootRestProps } = rootPart.props
	const mergedRef = useMergedUiSdkRef(rootPartRef, ref)

	return (
		<button
			{...mergeUiSdkPartProps(rootRestProps, {
				...props,
				type: props.type ?? "button",
				"data-slot": dataSlot ?? "radio-item",
				className
			})}
			ref={mergedRef}
		>
			{children}
		</button>
	)
})
UiRadioGroupItem.displayName = "UiRadioGroup.Item"

export const UiRadioGroup = {
	Root: UiRadioGroupRoot,
	Item: UiRadioGroupItem
}
