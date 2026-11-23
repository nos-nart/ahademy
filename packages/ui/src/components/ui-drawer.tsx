"use client"

import {
	createDrawerController,
	drawer,
	type DrawerController,
	type DrawerOpenChangeReason,
	type DrawerOptions,
	type DrawerSide
} from "@ui-sdk/core/drawer"
import * as React from "react"
import { createPortal } from "react-dom"
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider"
import { cn } from "../lib/utils"
import {
	useMergedUiSdkRef,
	useUiSdkPart,
	useUiSdkPrimitive,
	type UiSdkPrimitiveHandle
} from "./ui-sdk-primitive"

type DrawerHandle = UiSdkPrimitiveHandle<
	DrawerOptions,
	ReturnType<typeof drawer>["types"]["state"],
	ReturnType<typeof drawer>["types"]["api"],
	ReturnType<typeof drawer>["types"]["slots"]
>

interface UiDrawerContextValue {
	readonly handle: DrawerHandle
	readonly side: DrawerSide
	readonly container?: PortalContainer | undefined
}

const UiDrawerContext = React.createContext<UiDrawerContextValue | null>(null)

function useUiDrawerContext(partName: string): UiDrawerContextValue {
	const context = React.useContext(UiDrawerContext)
	if (context === null) {
		throw new Error(`UiDrawer.${partName} must be rendered inside UiDrawer.Root`)
	}
	return context
}

export interface UiDrawerRootProps {
	readonly id?: string | undefined
	readonly open?: boolean | undefined
	readonly defaultOpen?: boolean | undefined
	readonly onOpenChange?: DrawerOptions["onOpenChange"] | undefined
	readonly side?: DrawerSide | undefined
	readonly modal?: boolean | "trap-focus" | undefined
	readonly dismissible?: boolean | undefined
	readonly closeOnOutsidePress?: boolean | undefined
	readonly controller?: DrawerController<unknown, string> | undefined
	readonly container?: PortalContainer | undefined
	readonly children: React.ReactNode
}

function UiDrawerRoot({
	id,
	open,
	defaultOpen,
	onOpenChange,
	side = "right",
	modal = true,
	dismissible = true,
	closeOnOutsidePress = true,
	controller,
	container,
	children
}: UiDrawerRootProps) {
	const options: DrawerOptions & { id?: string | undefined } = {
		side,
		modal,
		dismissible,
		closeOnOutsidePress,
		...(id !== undefined ? { id } : {}),
		...(open !== undefined ? { open } : {}),
		...(defaultOpen !== undefined ? { defaultOpen } : {}),
		...(onOpenChange !== undefined ? { onOpenChange } : {}),
		...(controller !== undefined ? { controller } : {})
	}
	const handle = useUiSdkPrimitive(drawer, options)

	const contextValue = React.useMemo<UiDrawerContextValue>(
		() => ({
			handle,
			side,
			container
		}),
		[handle, side, container]
	)

	return (
		<UiDrawerContext.Provider value={contextValue}>
			{children}
		</UiDrawerContext.Provider>
	)
}

export interface UiDrawerTriggerProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	readonly disabled?: boolean | undefined
}

const UiDrawerTrigger = React.forwardRef<
	HTMLButtonElement,
	UiDrawerTriggerProps
>(function UiDrawerTrigger({ className, disabled, onClick, ...props }, ref) {
	const { handle } = useUiDrawerContext("Trigger")
	const part = useUiSdkPart(handle, "trigger", {
		...(disabled !== undefined ? { disabled } : {})
	})
	const {
		ref: partRef,
		className: partClassName,
		onClick: partOnClick,
		...partRest
	} = part.props
	const mergedRef = useMergedUiSdkRef(partRef, ref)

	return (
		<button
			{...partRest}
			{...props}
			ref={mergedRef}
			type={props.type ?? "button"}
			className={cn(partClassName, className)}
			onClick={(event) => {
				onClick?.(event)
				if (typeof partOnClick === "function") {
					partOnClick(event)
				}
			}}
		/>
	)
})

export interface UiDrawerContentProps
	extends React.HTMLAttributes<HTMLDivElement> {
	readonly container?: PortalContainer | undefined
	readonly backdropClassName?: string | undefined
	readonly fullHeight?: boolean | undefined
	readonly inline?: boolean | undefined
}

const SIDE_LAYOUT_CLASSES: Record<string, string> = {
	left: "inset-y-0 left-0 h-dvh w-[min(22rem,90vw)] border-r-2",
	start: "inset-y-0 left-0 h-dvh w-[min(22rem,90vw)] border-r-2",
	right: "inset-y-0 right-0 h-dvh w-[min(28rem,94vw)] border-l-2",
	end: "inset-y-0 right-0 h-dvh w-[min(28rem,94vw)] border-l-2",
	bottom:
		"inset-x-0 bottom-0 max-h-[90dvh] w-full rounded-none border-t-2",
	top: "inset-x-0 top-0 max-h-[90dvh] w-full rounded-none border-b-2"
}

const UiDrawerContent = React.forwardRef<HTMLDivElement, UiDrawerContentProps>(
	function UiDrawerContent(
		{
			className,
			backdropClassName,
			container: containerProp,
			inline = false,
			children,
			...props
		},
		ref
	) {
		const { handle, side, container: rootContainer } =
			useUiDrawerContext("Content")
		const contextContainer = usePortalContainer()
		const resolvedContainer =
			containerProp ?? rootContainer ?? contextContainer ?? undefined

		const backdropPart = useUiSdkPart(handle, "backdrop")
		const viewportPart = useUiSdkPart(handle, "viewport")
		const contentPart = useUiSdkPart(handle, "content")

		const {
			ref: contentRef,
			className: contentPartClassName,
			...contentRest
		} = contentPart.props
		const mergedContentRef = useMergedUiSdkRef(contentRef, ref)

		if (!contentPart.present) {
			return null
		}

		const {
			ref: backdropRef,
			className: backdropPartClassName,
			...backdropRest
		} = backdropPart.props
		const {
			ref: viewportRef,
			className: viewportPartClassName,
			...viewportRest
		} = viewportPart.props

		const sideClass = SIDE_LAYOUT_CLASSES[side] ?? SIDE_LAYOUT_CLASSES.right

		const rendered = (
			<>
				{backdropPart.present ? (
					<div
						{...backdropRest}
						ref={backdropRef}
						className={cn(
							"fixed inset-0 z-50 bg-black/45 transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
							backdropPartClassName,
							backdropClassName
						)}
					/>
				) : null}
				<div
					{...viewportRest}
					ref={viewportRef}
					className={cn(
						"pointer-events-none fixed inset-0 z-50",
						viewportPartClassName
					)}
				>
					<div
						{...contentRest}
						{...props}
						ref={mergedContentRef}
						className={cn(
							"pointer-events-auto fixed flex flex-col border-border bg-background text-foreground outline-none elevate",
							"focus-visible:ring-2 focus-visible:ring-ring",
							sideClass,
							contentPartClassName,
							className
						)}
					>
						{children}
					</div>
				</div>
			</>
		)

		if (inline || typeof document === "undefined") {
			return rendered
		}
		const portalHost =
			resolvedContainer === undefined
				? document.body
				: "current" in resolvedContainer
					? (resolvedContainer.current ?? document.body)
					: resolvedContainer
		return createPortal(rendered, portalHost)
	}
)

function UiDrawerHeader({
	className,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={cn(
				"flex shrink-0 items-center justify-between gap-2 border-b-2 border-border px-4 py-3",
				className
			)}
			{...props}
		/>
	)
}

function UiDrawerFooter({
	className,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={cn(
				"mt-auto flex shrink-0 items-center justify-end gap-2 border-t-2 border-border px-4 py-3",
				className
			)}
			{...props}
		/>
	)
}

function UiDrawerTitle({
	className,
	...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
	const { handle } = useUiDrawerContext("Title")
	const part = useUiSdkPart(handle, "title")
	const { ref: partRef, className: partClassName, ...partRest } = part.props

	return (
		<h2
			{...partRest}
			{...props}
			ref={partRef}
			className={cn(
				"font-serif text-base font-semibold tracking-tight text-foreground",
				partClassName,
				className
			)}
		/>
	)
}

function UiDrawerDescription({
	className,
	...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
	const { handle } = useUiDrawerContext("Description")
	const part = useUiSdkPart(handle, "description")
	const { ref: partRef, className: partClassName, ...partRest } = part.props

	return (
		<p
			{...partRest}
			{...props}
			ref={partRef}
			className={cn("text-xs text-muted-foreground", partClassName, className)}
		/>
	)
}

export interface UiDrawerCloseProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	readonly value?: string | undefined
	readonly action?: (() => void | Promise<void>) | undefined
}

const UiDrawerClose = React.forwardRef<HTMLButtonElement, UiDrawerCloseProps>(
	function UiDrawerClose({ className, value, action, onClick, ...props }, ref) {
		const { handle } = useUiDrawerContext("Close")
		const part = useUiSdkPart(handle, "close", {
			...(value !== undefined ? { value } : {}),
			...(action !== undefined ? { action } : {})
		})
		const {
			ref: partRef,
			className: partClassName,
			onClick: partOnClick,
			...partRest
		} = part.props
		const mergedRef = useMergedUiSdkRef(partRef, ref)

		return (
			<button
				{...partRest}
				{...props}
				ref={mergedRef}
				type={props.type ?? "button"}
				className={cn(partClassName, className)}
				onClick={(event) => {
					onClick?.(event)
					if (typeof partOnClick === "function") {
						partOnClick(event)
					}
				}}
			/>
		)
	}
)

function UiDrawerHandle({
	className,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	const { handle } = useUiDrawerContext("Handle")
	const part = useUiSdkPart(handle, "handle")
	const { ref: partRef, className: partClassName, ...partRest } = part.props

	return (
		<div
			{...partRest}
			{...props}
			ref={partRef}
			className={cn(
				"mx-auto my-2 h-1.5 w-12 shrink-0 rounded-full bg-border",
				partClassName,
				className
			)}
		/>
	)
}

export const UiDrawer = Object.assign(UiDrawerRoot, {
	Root: UiDrawerRoot,
	Trigger: UiDrawerTrigger,
	Content: UiDrawerContent,
	Header: UiDrawerHeader,
	Footer: UiDrawerFooter,
	Title: UiDrawerTitle,
	Description: UiDrawerDescription,
	Close: UiDrawerClose,
	Handle: UiDrawerHandle
})

export {
	createDrawerController,
	UiDrawerRoot,
	UiDrawerTrigger,
	UiDrawerContent,
	UiDrawerHeader,
	UiDrawerFooter,
	UiDrawerTitle,
	UiDrawerDescription,
	UiDrawerClose,
	UiDrawerHandle,
	type DrawerController,
	type DrawerOpenChangeReason,
	type DrawerSide
}
