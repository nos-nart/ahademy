"use client";

import * as React from "react";
import { Eye, EyeOff, Copy, Check } from "lucide-react";
import { cn } from "../lib/utils";
import { Field } from "./field";

export interface SensitiveInputProps extends Omit<
	React.InputHTMLAttributes<HTMLInputElement>,
	"type" | "value" | "defaultValue"
> {
	/** Controlled value */
	value?: string;
	/** Default uncontrolled value */
	defaultValue?: string;
	/** Callback receiving the new value */
	onValueChange?: (value: string) => void;
	/** Callback fired when value is copied */
	onCopy?: () => void;
	/** Optional field label */
	label?: React.ReactNode;
	/** Optional helper description */
	description?: React.ReactNode;
	/** Error message */
	error?: React.ReactNode;
	/** Show optional indicator when required=false or red asterisk when required=true */
	required?: boolean;
	/** Show the copy-to-clipboard button next to the reveal toggle (defaults to true for SensitiveInput, false for PasswordInput) */
	showCopyButton?: boolean | undefined;
}

export const SensitiveInput = React.forwardRef<HTMLInputElement, SensitiveInputProps>(
	(
		{
			value: controlledValue,
			defaultValue = "",
			onChange,
			onValueChange,
			onCopy,
			disabled = false,
			readOnly = false,
			id,
			autoComplete = "off",
			className,
			label,
			description,
			error,
			required,
			showCopyButton = true,
			...inputProps
		},
		ref,
	) => {
		const isControlled = controlledValue !== undefined;
		const [internalValue, setInternalValue] = React.useState(defaultValue);
		const value = isControlled ? controlledValue : internalValue;
		const [revealed, setRevealed] = React.useState(false);
		const [copied, setCopied] = React.useState(false);

		const generatedId = React.useId();
		const inputId = id ?? generatedId;

		React.useEffect(() => {
			if (copied) {
				const timeoutId = setTimeout(() => setCopied(false), 2000);
				return () => clearTimeout(timeoutId);
			}
		}, [copied]);

		const handleCopy = React.useCallback(
			async (e: React.MouseEvent<HTMLButtonElement>) => {
				e.stopPropagation();
				if (!value) return;
				try {
					if (navigator?.clipboard?.writeText) {
						await navigator.clipboard.writeText(value);
						setCopied(true);
						onCopy?.();
					}
				} catch {
					// clipboard fallback
				}
			},
			[value, onCopy],
		);

		const handleChange = React.useCallback(
			(e: React.ChangeEvent<HTMLInputElement>) => {
				const newValue = e.target.value;
				if (!isControlled) {
					setInternalValue(newValue);
				}
				onChange?.(e);
				onValueChange?.(newValue);
			},
			[isControlled, onChange, onValueChange],
		);

		const toggleRevealed = React.useCallback((e: React.MouseEvent) => {
			e.stopPropagation();
			setRevealed((prev) => !prev);
		}, []);

		const inputContent = (
			<div
				data-slot="sensitive-input-container"
				className={cn(
					"group/sensitive relative flex h-10 w-full items-center rounded border-2 border-border bg-background text-foreground",
					"elevate",
					"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
					"focus-within:border-primary-border focus-within:elevate-primary",
					Boolean(error) &&
						"border-destructive-border focus-within:border-destructive-border focus-within:elevate-destructive",
					disabled && "cursor-not-allowed opacity-50",
					className,
				)}
			>
				<input
					ref={ref}
					id={inputId}
					type={revealed ? "text" : "password"}
					value={value}
					onChange={handleChange}
					disabled={disabled}
					readOnly={readOnly}
					autoComplete={autoComplete}
					required={required}
					aria-invalid={Boolean(error) || inputProps["aria-invalid"]}
					data-slot="sensitive-input"
					className={cn(
						"h-full w-full bg-transparent px-3 py-2 text-sm text-foreground",
						showCopyButton ? "pr-16" : "pr-10",
						"placeholder:text-muted-foreground",
						"focus:outline-none",
						"disabled:cursor-not-allowed",
					)}
					{...inputProps}
				/>

				<div className="absolute right-2 flex items-center gap-1">
					{showCopyButton && value && !disabled && (
						<button
							type="button"
							data-slot="sensitive-input-copy"
							onClick={handleCopy}
							aria-label={copied ? "Copied" : "Copy to clipboard"}
							className={cn(
								"inline-flex size-6 items-center justify-center rounded text-muted-foreground",
								"transition-colors hover:bg-muted hover:text-foreground",
								"focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-border",
							)}
						>
							{copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
						</button>
					)}

					{!disabled && (
						<button
							type="button"
							data-slot="sensitive-input-toggle"
							onClick={toggleRevealed}
							aria-label={revealed ? "Hide value" : "Reveal value"}
							className={cn(
								"inline-flex size-6 items-center justify-center rounded text-muted-foreground",
								"transition-colors hover:bg-muted hover:text-foreground",
								"focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-border",
							)}
						>
							{revealed ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
						</button>
					)}
				</div>
			</div>
		);

		if (label || description || error) {
			return (
				<Field label={label} description={description} error={error} required={required}>
					{inputContent}
				</Field>
			);
		}

		return inputContent;
	},
);

SensitiveInput.displayName = "SensitiveInput";

export type PasswordInputProps = SensitiveInputProps;

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
	({ showCopyButton = false, autoComplete = "current-password", ...props }, ref) => (
		<SensitiveInput
			ref={ref}
			showCopyButton={showCopyButton}
			autoComplete={autoComplete}
			{...props}
		/>
	),
);

PasswordInput.displayName = "PasswordInput";
