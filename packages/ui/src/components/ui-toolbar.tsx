"use client"

import {
	toolbar,
	type ToolbarOptions,
	type ToolbarOrientation
} from "@ui-sdk/core/toolbar"
import * as React from "react"
import { cn } from "../lib/utils"
import {
	mergeUiSdkPartProps,
	type UiSdkPrimitiveHandle,
	useMergedUiSdkRef,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"

type ToolbarHandle = UiSdkPrimitiveHandle<
	ToolbarOptions,
	ReturnType<typeof toolbar>["types"]["state"],
	ReturnType<typeof toolbar>["types"]["api"],
	ReturnType<typeof toolbar>["types"]["slots"]
>

const UiToolbarContext = React.createContext<ToolbarHandle | null>(null)

function useUiToolbarContext(): ToolbarHandle {
	const handle = React.useContext(UiToolbarContext)
	if (handle === null) {
		throw new Error("UiToolbar parts must be rendered inside UiToolbar.Root")
	}
	return handle
}

export interface UiToolbarRootProps
	extends React.HTMLAttributes<HTMLDivElement> {
	readonly orientation?: ToolbarOrientation | undefined
	readonly loop?: boolean | undefined
	readonly disabled?: boolean | undefined
	readonly dataSlot?: string | undefined
}

const UiToolbarRoot = React.forwardRef<HTMLDivElement, UiToolbarRootProps>(
	(
		{
			orientation = "horizontal",
			loop = true,
			disabled = false,
			dataSlot,
			className,
			children,
			...props
		},
		ref
	) => {
		const options: ToolbarOptions = {
			orientation,
			loop,
			disabled
		}
		const handle = useUiSdkPrimitive(toolbar, options)
		const rootPart = useUiSdkPart(handle, "root")
		const { ref: partRef, ...rootRestProps } = rootPart.props
		const mergedRef = useMergedUiSdkRef(partRef, ref)

		return (
			<UiToolbarContext.Provider value={handle}>
				<div
					{...mergeUiSdkPartProps(rootRestProps, {
						...props,
						...(dataSlot !== undefined ? { "data-toolbar-id": dataSlot } : {}),
						className: cn("flex flex-wrap items-center gap-1.5", className)
					})}
					ref={mergedRef}
				>
					{children}
				</div>
			</UiToolbarContext.Provider>
		)
	}
)
UiToolbarRoot.displayName = "UiToolbar.Root"

export interface UiToolbarButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	readonly focusableWhenDisabled?: boolean | undefined
	readonly dataSlot?: string | undefined
}

const UiToolbarButton = React.forwardRef<
	HTMLButtonElement,
	UiToolbarButtonProps
>(
	(
		{
			disabled = false,
			focusableWhenDisabled = true,
			dataSlot,
			className,
			onClick,
			children,
			...props
		},
		ref
	) => {
		const handle = useUiToolbarContext()
		const generatedButtonId = React.useId()
		const part = useUiSdkPart(handle, "button", {
			id: props.id ?? generatedButtonId,
			disabled,
			focusableWhenDisabled
		})
		const { ref: partRef, ...partRestProps } = part.props
		const mergedRef = useMergedUiSdkRef(partRef, ref)

		return (
			<button
				{...mergeUiSdkPartProps(partRestProps, {
					...props,
					type: props.type ?? "button",
					...(dataSlot !== undefined ? { "data-slot": dataSlot } : {}),
					className,
					onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
						if (part.state.disabled) {
							event.preventDefault()
							return
						}
						onClick?.(event)
					}
				})}
				ref={mergedRef}
			>
				{children}
			</button>
		)
	}
)
UiToolbarButton.displayName = "UiToolbar.Button"

export interface UiToolbarSeparatorProps
	extends React.HTMLAttributes<HTMLDivElement> {}

function UiToolbarSeparator({
	className,
	...props
}: UiToolbarSeparatorProps) {
	const handle = useUiToolbarContext()
	const part = useUiSdkPart(handle, "separator")
	return (
		<div
			{...mergeUiSdkPartProps(part.props, {
				...props,
				className: cn("mx-1 h-4 w-px bg-border", className)
			})}
		/>
	)
}

export const UiToolbar = {
	Root: UiToolbarRoot,
	Button: UiToolbarButton,
	Separator: UiToolbarSeparator
}
