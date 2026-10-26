"use client";

import * as React from "react";
import { cn } from "../lib/utils";

export interface InputGroupProps extends React.HTMLAttributes<HTMLDivElement> {
	disabled?: boolean;
}

const InputGroupRoot = React.forwardRef<HTMLDivElement, InputGroupProps>(
	({ className, disabled, children, ...props }, ref) => {
		return (
			<div
				ref={ref}
				data-slot="input-group"
				data-disabled={disabled ? "" : undefined}
				className={cn(
					"relative flex w-full items-stretch rounded border-2 border-border bg-background text-sm text-foreground",
					"elevate",
					"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
					"focus-within:border-primary-border focus-within:elevate-primary",
					disabled && "pointer-events-none opacity-50",
					className,
				)}
				{...props}
			>
				{children}
			</div>
		);
	},
);
InputGroupRoot.displayName = "InputGroup";

export interface InputGroupInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const InputGroupInput = React.forwardRef<HTMLInputElement, InputGroupInputProps>(
	({ className, type, ...props }, ref) => {
		return (
			<input
				ref={ref}
				type={type}
				data-slot="input-group-input"
				className={cn(
					"min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-foreground",
					"placeholder:text-muted-foreground",
					"focus:outline-none",
					"disabled:cursor-not-allowed",
					className,
				)}
				{...props}
			/>
		);
	},
);
InputGroupInput.displayName = "InputGroup.Input";

export interface InputGroupAddonProps extends React.HTMLAttributes<HTMLDivElement> {
	align?: "start" | "end";
}

const InputGroupAddon = React.forwardRef<HTMLDivElement, InputGroupAddonProps>(
	({ className, align = "start", ...props }, ref) => {
		return (
			<div
				ref={ref}
				data-slot="input-group-addon"
				data-align={align}
				className={cn(
					"flex shrink-0 items-center px-3 text-xs font-semibold text-muted-foreground select-none",
					align === "start"
						? "border-r border-border bg-muted/50"
						: "border-l border-border bg-muted/50",
					"[&_svg]:size-4 [&_svg]:shrink-0",
					className,
				)}
				{...props}
			/>
		);
	},
);
InputGroupAddon.displayName = "InputGroup.Addon";

export interface InputGroupButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

const InputGroupButton = React.forwardRef<HTMLButtonElement, InputGroupButtonProps>(
	({ className, type = "button", ...props }, ref) => {
		return (
			<button
				ref={ref}
				type={type}
				data-slot="input-group-button"
				className={cn(
					"inline-flex shrink-0 items-center justify-center gap-1.5 px-3 text-xs font-bold text-foreground",
					"transition-colors duration-150 ease-out",
					"hover:not-disabled:bg-muted active:not-disabled:bg-muted/80",
					"focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-border",
					"disabled:cursor-not-allowed disabled:opacity-50",
					"first:border-r first:border-border last:border-l last:border-border",
					"[&_svg]:size-3.5 [&_svg]:shrink-0",
					className,
				)}
				{...props}
			/>
		);
	},
);
InputGroupButton.displayName = "InputGroup.Button";

export interface InputGroupSuffixProps extends React.HTMLAttributes<HTMLSpanElement> {}

const InputGroupSuffix = React.forwardRef<HTMLSpanElement, InputGroupSuffixProps>(
	({ className, ...props }, ref) => {
		return (
			<span
				ref={ref}
				data-slot="input-group-suffix"
				className={cn(
					"flex shrink-0 items-center pr-3 text-xs font-medium text-muted-foreground select-none",
					className,
				)}
				{...props}
			/>
		);
	},
);
InputGroupSuffix.displayName = "InputGroup.Suffix";

export const InputGroup = Object.assign(InputGroupRoot, {
	Root: InputGroupRoot,
	Input: InputGroupInput,
	Addon: InputGroupAddon,
	Button: InputGroupButton,
	Suffix: InputGroupSuffix,
});

export { InputGroupRoot, InputGroupInput, InputGroupAddon, InputGroupButton, InputGroupSuffix };
