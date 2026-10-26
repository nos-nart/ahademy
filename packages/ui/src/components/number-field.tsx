"use client";

import * as React from "react";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import { cn } from "../lib/utils";

function NumberField({
	className,
	...props
}: React.ComponentProps<typeof NumberFieldPrimitive.Root>) {
	return <NumberFieldPrimitive.Root className={cn("grid gap-1.5", className)} {...props} />;
}

function NumberFieldGroup({
	className,
	...props
}: React.ComponentProps<typeof NumberFieldPrimitive.Group>) {
	return (
		<NumberFieldPrimitive.Group
			className={cn(
				"flex w-full items-center overflow-hidden rounded border-2 border-border bg-background elevate transition-[color,background-color,border-color,box-shadow] duration-150 ease-out focus-within:border-primary-border focus-within:elevate-primary",
				className,
			)}
			{...props}
		/>
	);
}

function NumberFieldInput({
	className,
	...props
}: React.ComponentProps<typeof NumberFieldPrimitive.Input>) {
	return (
		<NumberFieldPrimitive.Input
			className={cn(
				"flex-1 bg-transparent px-3 py-1 text-sm font-medium text-foreground shadow-none outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
				className,
			)}
			{...props}
		/>
	);
}

function NumberFieldIncrement({
	className,
	...props
}: React.ComponentProps<typeof NumberFieldPrimitive.Increment>) {
	return (
		<NumberFieldPrimitive.Increment
			className={cn(
				"flex h-full aspect-square items-center justify-center border-l border-border bg-muted hover:bg-accent hover:text-accent-foreground active:bg-accent/80 disabled:cursor-not-allowed disabled:opacity-50",
				className,
			)}
			{...props}
		/>
	);
}

function NumberFieldDecrement({
	className,
	...props
}: React.ComponentProps<typeof NumberFieldPrimitive.Decrement>) {
	return (
		<NumberFieldPrimitive.Decrement
			className={cn(
				"flex h-full aspect-square items-center justify-center border-r border-border bg-muted hover:bg-accent hover:text-accent-foreground active:bg-accent/80 disabled:cursor-not-allowed disabled:opacity-50",
				className,
			)}
			{...props}
		/>
	);
}

function NumberFieldScrubArea({
	className,
	...props
}: React.ComponentProps<typeof NumberFieldPrimitive.ScrubArea>) {
	return (
		<NumberFieldPrimitive.ScrubArea className={cn("cursor-ew-resize", className)} {...props} />
	);
}

function NumberFieldScrubAreaCursor({
	className,
	...props
}: React.ComponentProps<typeof NumberFieldPrimitive.ScrubAreaCursor>) {
	return (
		<NumberFieldPrimitive.ScrubAreaCursor
			className={cn("cursor-ew-resize", className)}
			{...props}
		/>
	);
}

export {
	NumberField,
	NumberFieldGroup,
	NumberFieldInput,
	NumberFieldIncrement,
	NumberFieldDecrement,
	NumberFieldScrubArea,
	NumberFieldScrubAreaCursor,
};
