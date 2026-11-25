"use client"

import {
	alertDialog,
	createAlertDialogController,
	type AlertDialogController,
	type AlertDialogOpenChangeReason,
	type AlertDialogOptions
} from "@ui-sdk/core/alert-dialog"
import * as React from "react"
import { createPortal } from "react-dom"
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider"
import { cn } from "../lib/utils"
import { buttonVariants } from "./button"
import {
	useMergedUiSdkRef,
	useUiSdkPart,
	useUiSdkPrimitive,
	type UiSdkPrimitiveHandle
} from "./ui-sdk-primitive"

type AlertDialogHandle = UiSdkPrimitiveHandle<
	AlertDialogOptions,
	ReturnType<typeof alertDialog>["types"]["state"],
	ReturnType<typeof alertDialog>["types"]["api"],
	ReturnType<typeof alertDialog>["types"]["slots"]
>

interface UiAlertDialogContextValue {
	readonly handle: AlertDialogHandle
	readonly container?: PortalContainer | undefined
}

interface AlertDialogTriggerPartProps {
	disabled?: boolean
}

interface AlertDialogClosePartProps {
	value?: string
	action?: () => void | Promise<void>
}

const UiAlertDialogContext =
	React.createContext<UiAlertDialogContextValue | null>(null)

function useUiAlertDialogContext(partName: string): UiAlertDialogContextValue {
	const context = React.useContext(UiAlertDialogContext)
	if (context === null) {
		throw new Error(
			`UiAlertDialog.${partName} must be rendered inside UiAlertDialog.Root`
		)
	}
	return context
}

export interface UiAlertDialogRootProps {
	readonly id?: string | undefined
	readonly open?: boolean | undefined
	readonly defaultOpen?: boolean | undefined
	readonly onOpenChange?: AlertDialogOptions["onOpenChange"] | undefined
	readonly dismissible?: boolean | undefined
	readonly controller?: AlertDialogController<unknown, string> | undefined
	readonly container?: PortalContainer | undefined
	readonly children: React.ReactNode
}

function UiAlertDialogRoot({
	id,
	open,
	defaultOpen,
	onOpenChange,
	dismissible = true,
	controller,
	container,
	children
}: UiAlertDialogRootProps) {
	const options: AlertDialogOptions & { id?: string | undefined } = {
		dismissible
	}
	if (id !== undefined) {
		options.id = id
	}
	if (open !== undefined) {
		options.open = open
	}
	if (defaultOpen !== undefined) {
		options.defaultOpen = defaultOpen
	}
	if (onOpenChange !== undefined) {
		options.onOpenChange = onOpenChange
	}
	if (controller !== undefined) {
		options.controller = controller
	}
	const handle = useUiSdkPrimitive(alertDialog, options)

	const contextValue = React.useMemo<UiAlertDialogContextValue>(
		() => ({
			handle,
			container
		}),
		[handle, container]
	)

	return (
		<UiAlertDialogContext.Provider value={contextValue}>
			{children}
		</UiAlertDialogContext.Provider>
	)
}

export interface UiAlertDialogTriggerProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	readonly disabled?: boolean | undefined
}

const UiAlertDialogTrigger = React.forwardRef<
	HTMLButtonElement,
	UiAlertDialogTriggerProps
>(function UiAlertDialogTrigger(
	{ className, disabled, onClick, ...props },
	ref
) {
	const { handle } = useUiAlertDialogContext("Trigger")
	const triggerPartProps: AlertDialogTriggerPartProps = {}
	if (disabled !== undefined) {
		triggerPartProps.disabled = disabled
	}
	const part = useUiSdkPart(handle, "trigger", triggerPartProps)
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
				partOnClick?.(event)
			}}
		/>
	)
})

export interface UiAlertDialogContentProps
	extends React.HTMLAttributes<HTMLDivElement> {
	readonly container?: PortalContainer | undefined
	readonly inline?: boolean | undefined
}

const UiAlertDialogContent = React.forwardRef<
	HTMLDivElement,
	UiAlertDialogContentProps
>(function UiAlertDialogContent(
	{ className, container: containerProp, inline = false, children, ...props },
	ref
) {
	const { handle, container: rootContainer } =
		useUiAlertDialogContext("Content")
	const contextContainer = usePortalContainer()
	const resolvedContainer =
		containerProp ?? rootContainer ?? contextContainer ?? undefined

	const backdropPart = useUiSdkPart(handle, "backdrop")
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

	const rendered = (
		<>
			{backdropPart.present ? (
				<div
					{...backdropRest}
					ref={backdropRef}
					className={cn(
						"fixed inset-0 z-50 bg-black/45 transition-opacity duration-150 ease-[var(--ease-out)] data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
						backdropPartClassName
					)}
				/>
			) : null}
			<div
				{...contentRest}
				{...props}
				ref={mergedContentRef}
				className={cn(
					"fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto",
					"rounded border-2 border-border bg-card p-6 text-card-foreground outline-none elevate",
					"transition-[scale,opacity] duration-[180ms] ease-[var(--ease-out)]",
					"data-[starting-style]:scale-[0.96] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.96] data-[ending-style]:opacity-0",
					"motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100",
					"focus-visible:ring-2 focus-visible:ring-ring",
					contentPartClassName,
					className
				)}
			>
				{children}
			</div>
		</>
	)

	if (inline || globalThis.document === undefined) {
		return rendered
	}
	const portalHost =
		resolvedContainer === undefined
			? document.body
			: "current" in resolvedContainer
				? (resolvedContainer.current ?? document.body)
				: resolvedContainer
	return createPortal(rendered, portalHost)
})

function UiAlertDialogHeader({
	className,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div className={cn("flex flex-col gap-1.5", className)} {...props} />
	)
}

function UiAlertDialogFooter({
	className,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={cn(
				"mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
				className
			)}
			{...props}
		/>
	)
}

function UiAlertDialogTitle({
	className,
	...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
	const { handle } = useUiAlertDialogContext("Title")
	const part = useUiSdkPart(handle, "title")
	const { ref: partRef, className: partClassName, ...partRest } = part.props

	return (
		<h2
			{...partRest}
			{...props}
			ref={partRef}
			className={cn(
				"font-serif text-lg font-semibold leading-snug text-foreground",
				partClassName,
				className
			)}
		/>
	)
}

function UiAlertDialogDescription({
	className,
	...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
	const { handle } = useUiAlertDialogContext("Description")
	const part = useUiSdkPart(handle, "description")
	const { ref: partRef, className: partClassName, ...partRest } = part.props

	return (
		<p
			{...partRest}
			{...props}
			ref={partRef}
			className={cn(
				"text-sm leading-relaxed text-muted-foreground",
				partClassName,
				className
			)}
		/>
	)
}

export interface UiAlertDialogCloseProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	readonly value?: string | undefined
	readonly action?: (() => void | Promise<void>) | undefined
	readonly variant?:
		| "default"
		| "secondary"
		| "destructive"
		| "outline"
		| "ghost"
		| undefined
	readonly size?: "xs" | "sm" | "md" | "lg" | undefined
	readonly agentConfirm?: string | undefined
	readonly "data-agent-confirm"?: string | undefined
}

const UiAlertDialogClose = React.forwardRef<
	HTMLButtonElement,
	UiAlertDialogCloseProps
>(function UiAlertDialogClose(
	{
		className,
		value,
		action,
		variant,
		size = "sm",
		agentConfirm,
		"data-agent-confirm": dataAgentConfirm,
		onClick,
		...props
	},
	ref
) {
	const { handle } = useUiAlertDialogContext("Close")
	const closePartProps: AlertDialogClosePartProps = {}
	if (value !== undefined) {
		closePartProps.value = value
	}
	if (action !== undefined) {
		closePartProps.action = action
	}
	const part = useUiSdkPart(handle, "close", closePartProps)
	const {
		ref: partRef,
		className: partClassName,
		onClick: partOnClick,
		...partRest
	} = part.props
	const mergedRef = useMergedUiSdkRef(partRef, ref)

	const resolvedAgentConfirm = agentConfirm ?? dataAgentConfirm

	return (
		<button
			{...partRest}
			{...props}
			ref={mergedRef}
			type={props.type ?? "button"}
			data-agent-confirm={resolvedAgentConfirm}
			className={cn(
				variant !== undefined ? buttonVariants({ variant, size }) : undefined,
				partClassName,
				className
			)}
			onClick={(event) => {
				onClick?.(event)
				partOnClick?.(event)
			}}
		/>
	)
})

export interface ConfirmAlertDialogProps {
	readonly open: boolean
	readonly onOpenChange: (open: boolean) => void
	readonly title: React.ReactNode
	readonly description: React.ReactNode
	readonly cancelLabel: React.ReactNode
	readonly confirmLabel: React.ReactNode
	readonly confirmVariant?: "default" | "destructive" | undefined
	readonly onConfirm: () => void | Promise<void>
	readonly agentConfirm?: string | undefined
	readonly children?: React.ReactNode | undefined
	readonly testSlot?: string | undefined
	readonly inline?: boolean | undefined
}

export function ConfirmAlertDialog({
	open,
	onOpenChange,
	title,
	description,
	cancelLabel,
	confirmLabel,
	confirmVariant = "destructive",
	onConfirm,
	agentConfirm,
	children,
	testSlot,
	inline = false
}: ConfirmAlertDialogProps) {
	return (
		<UiAlertDialogRoot
			open={open}
			onOpenChange={(nextOpen) => {
				onOpenChange(nextOpen)
			}}
		>
			<UiAlertDialogContent data-confirm-slot={testSlot} inline={inline}>
				<UiAlertDialogHeader>
					<UiAlertDialogTitle>{title}</UiAlertDialogTitle>
					<UiAlertDialogDescription>{description}</UiAlertDialogDescription>
				</UiAlertDialogHeader>
				{children !== undefined ? (
					<div className="mt-4">{children}</div>
				) : null}
				<UiAlertDialogFooter>
					<UiAlertDialogClose value="cancel" variant="outline">
						{cancelLabel}
					</UiAlertDialogClose>
					<UiAlertDialogClose
						value="confirm"
						variant={confirmVariant}
						action={onConfirm}
						agentConfirm={agentConfirm}
					>
						{confirmLabel}
					</UiAlertDialogClose>
				</UiAlertDialogFooter>
			</UiAlertDialogContent>
		</UiAlertDialogRoot>
	)
}

export const UiAlertDialog = Object.assign(UiAlertDialogRoot, {
	Root: UiAlertDialogRoot,
	Trigger: UiAlertDialogTrigger,
	Content: UiAlertDialogContent,
	Header: UiAlertDialogHeader,
	Footer: UiAlertDialogFooter,
	Title: UiAlertDialogTitle,
	Description: UiAlertDialogDescription,
	Close: UiAlertDialogClose
})

export {
	createAlertDialogController,
	UiAlertDialogRoot,
	UiAlertDialogTrigger,
	UiAlertDialogContent,
	UiAlertDialogHeader,
	UiAlertDialogFooter,
	UiAlertDialogTitle,
	UiAlertDialogDescription,
	UiAlertDialogClose,
	type AlertDialogController,
	type AlertDialogOpenChangeReason
}
