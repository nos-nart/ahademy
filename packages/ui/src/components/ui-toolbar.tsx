"use client"

import {
	toolbar,
	type ToolbarOptions,
	type ToolbarOrientation
} from "@ui-sdk/core/toolbar"
import * as React from "react"
import { cn } from "../lib/utils"
import {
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

const UiToolbarRoot = React.forwardRef<HTMLDivElement, UiToolbarRootProps>(
	(
		{
			orientation = "horizontal",
			loop = true,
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
		const options: ToolbarOptions = {
			orientation,
			loop,
			disabled
		}
		const handle = useUiSdkPrimitive(toolbar, options)
		const rootPart = useUiSdkPart(handle, "root")
		const mergedRef = useMergedUiSdkRef(rootPart.props.ref, ref)

		return (
			<UiToolbarContext.Provider value={handle}>
				<div
					{...props}
					{...rootPart.props}
					ref={mergedRef}
					onClick={callPartAndUserHandler(rootPart.props.onClick, onClick)}
					onKeyDown={callPartAndUserHandler(
						rootPart.props.onKeyDown,
						onKeyDown
					)}
					onKeyUp={callPartAndUserHandler(rootPart.props.onKeyUp, onKeyUp)}
					onFocus={callPartAndUserHandler(rootPart.props.onFocus, onFocus)}
					onBlur={callPartAndUserHandler(rootPart.props.onBlur, onBlur)}
					data-toolbar-id={dataSlot}
					className={cn("flex flex-wrap items-center gap-1.5", className)}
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
			onKeyDown,
			onKeyUp,
			onFocus,
			onBlur,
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
		const mergedRef = useMergedUiSdkRef(part.props.ref, ref)

		return (
			<button
				{...props}
				{...part.props}
				type="button"
				ref={mergedRef}
				{...(dataSlot !== undefined ? { "data-slot": dataSlot } : {})}
				onClick={(event) => {
					if (part.state.disabled) {
						event.preventDefault()
						return
					}
					const partClick = part.props.onClick
					if (typeof partClick === "function") {
						partClick(event)
					}
					onClick?.(event)
				}}
				onKeyDown={callPartAndUserHandler(part.props.onKeyDown, onKeyDown)}
				onKeyUp={callPartAndUserHandler(part.props.onKeyUp, onKeyUp)}
				onFocus={callPartAndUserHandler(part.props.onFocus, onFocus)}
				onBlur={callPartAndUserHandler(part.props.onBlur, onBlur)}
				className={className}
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
	onClick,
	onKeyDown,
	onKeyUp,
	onFocus,
	onBlur,
	...props
}: UiToolbarSeparatorProps) {
	const handle = useUiToolbarContext()
	const part = useUiSdkPart(handle, "separator")
	return (
		<div
			{...part.props}
			{...props}
			onClick={callPartAndUserHandler(part.props.onClick, onClick)}
			onKeyDown={callPartAndUserHandler(part.props.onKeyDown, onKeyDown)}
			onKeyUp={callPartAndUserHandler(part.props.onKeyUp, onKeyUp)}
			onFocus={callPartAndUserHandler(part.props.onFocus, onFocus)}
			onBlur={callPartAndUserHandler(part.props.onBlur, onBlur)}
			className={cn("mx-1 h-4 w-px bg-border", className)}
		/>
	)
}

export const UiToolbar = {
	Root: UiToolbarRoot,
	Button: UiToolbarButton,
	Separator: UiToolbarSeparator
}
