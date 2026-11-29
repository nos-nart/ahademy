"use client"

import { radioGroup, type RadioGroupOptions } from "@ui-sdk/core/radio"
import * as React from "react"
import { cn } from "../lib/utils"
import {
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

const callPartAndUserHandler = <E,>(
	partHandler: unknown,
	userHandler: ((event: E) => void) | undefined
) => {
	return (event: E) => {
		if (typeof partHandler === "function") {
			;(partHandler as (ev: E) => void)(event)
		}
		userHandler?.(event)
	}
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
			onClick,
			onKeyDown,
			onKeyUp,
			onFocus,
			onBlur,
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
		const mergedRef = useMergedUiSdkRef(groupPart.props.ref, ref)

		return (
			<UiRadioGroupContext.Provider value={handle}>
				<div
					{...groupPart.props}
					{...props}
					ref={mergedRef}
					onClick={callPartAndUserHandler(groupPart.props.onClick, onClick)}
					onKeyDown={callPartAndUserHandler(
						groupPart.props.onKeyDown,
						onKeyDown
					)}
					onKeyUp={callPartAndUserHandler(groupPart.props.onKeyUp, onKeyUp)}
					onFocus={callPartAndUserHandler(groupPart.props.onFocus, onFocus)}
					onBlur={callPartAndUserHandler(groupPart.props.onBlur, onBlur)}
					className={cn("flex flex-col gap-2", className)}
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
>(
	(
		{
			value,
			disabled = false,
			dataSlot,
			className,
			onClick,
			onKeyDown,
			onKeyUp,
			onFocus,
			onBlur,
			children,
			...props
		},
		ref
	) => {
		const handle = useUiRadioGroupContext()
		const rootPart = useUiSdkPart(handle, "root", { value, disabled })
		const mergedRef = useMergedUiSdkRef(rootPart.props.ref, ref)

		return (
			<button
				{...rootPart.props}
				{...props}
				type="button"
				ref={mergedRef}
				onClick={callPartAndUserHandler(rootPart.props.onClick, onClick)}
				onKeyDown={callPartAndUserHandler(rootPart.props.onKeyDown, onKeyDown)}
				onKeyUp={callPartAndUserHandler(rootPart.props.onKeyUp, onKeyUp)}
				onFocus={callPartAndUserHandler(rootPart.props.onFocus, onFocus)}
				onBlur={callPartAndUserHandler(rootPart.props.onBlur, onBlur)}
				data-slot={dataSlot ?? "radio-item"}
				className={className}
			>
				{children}
			</button>
		)
	}
)
UiRadioGroupItem.displayName = "UiRadioGroup.Item"

export const UiRadioGroup = {
	Root: UiRadioGroupRoot,
	Item: UiRadioGroupItem
}
