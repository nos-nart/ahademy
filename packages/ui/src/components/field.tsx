"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "../lib/utils";

export interface FieldRootProps extends React.ComponentProps<typeof FieldPrimitive.Root> {}

function FieldRoot({ className, ...props }: FieldRootProps) {
	return (
		<FieldPrimitive.Root
			data-slot="field"
			className={cn("flex flex-col gap-1.5", className)}
			{...props}
		/>
	);
}

export interface FieldLabelProps extends React.ComponentProps<typeof FieldPrimitive.Label> {
	readonly required?: boolean | undefined;
}

function FieldLabel({ className, required, children, ...props }: FieldLabelProps) {
	return (
		<FieldPrimitive.Label
			data-slot="field-label"
			className={cn("text-sm font-semibold text-foreground leading-none select-none", className)}
			{...props}
		>
			{children}
			{required === true && (
				<span
					aria-hidden="true"
					data-slot="field-required-asterisk"
					className="ml-1 font-bold text-destructive"
				>
					*
				</span>
			)}
		</FieldPrimitive.Label>
	);
}

export interface FieldControlProps extends React.ComponentProps<typeof FieldPrimitive.Control> {}

function FieldControl({ className, ...props }: FieldControlProps) {
	return <FieldPrimitive.Control data-slot="field-control" className={className} {...props} />;
}

export interface FieldDescriptionProps extends React.ComponentProps<
	typeof FieldPrimitive.Description
> {}

function FieldDescription({ className, ...props }: FieldDescriptionProps) {
	return (
		<FieldPrimitive.Description
			data-slot="field-description"
			className={cn("text-xs text-muted-foreground leading-normal", className)}
			{...props}
		/>
	);
}

export type FieldErrorMatch =
	| boolean
	| "badInput"
	| "customError"
	| "patternMismatch"
	| "rangeOverflow"
	| "rangeUnderflow"
	| "stepMismatch"
	| "tooLong"
	| "tooShort"
	| "typeMismatch"
	| "valid"
	| "valueMissing";

export interface FieldErrorProps extends React.ComponentProps<typeof FieldPrimitive.Error> {}

function FieldError({ className, match = true, ...props }: FieldErrorProps) {
	return (
		<FieldPrimitive.Error
			data-slot="field-error"
			match={match}
			className={cn(
				"text-xs font-semibold text-destructive-foreground dark:text-destructive leading-normal",
				className,
			)}
			{...props}
		/>
	);
}

export interface FieldValidityProps extends React.ComponentProps<typeof FieldPrimitive.Validity> {}

function FieldValidity(props: FieldValidityProps) {
	return <FieldPrimitive.Validity data-slot="field-validity" {...props} />;
}

export type FieldErrorType =
	| React.ReactNode
	| {
			message: React.ReactNode;
			match?: FieldErrorMatch;
	  };

export function normalizeFieldError(
	error: FieldErrorType | undefined,
): { message: React.ReactNode; match: FieldErrorMatch } | undefined {
	if (!error) return undefined;
	if (typeof error === "object" && error !== null && "message" in error) {
		return {
			message: (error as { message: React.ReactNode }).message,
			match: (error as { match?: FieldErrorMatch }).match ?? true,
		};
	}
	return { message: error as React.ReactNode, match: true };
}

export interface SimpleFieldProps extends React.ComponentProps<typeof FieldPrimitive.Root> {
	/** Label text or node displayed above the control */
	label?: React.ReactNode | undefined;
	/** Optional helper description displayed below the control */
	description?: React.ReactNode | undefined;
	/** Error message or node displayed when invalid */
	error?: FieldErrorType | undefined;
	/** When explicitly false, appends '(optional)' to label */
	required?: boolean | undefined;
}

function FieldComponent({
	label,
	description,
	error,
	required,
	className,
	children,
	invalid,
	...props
}: SimpleFieldProps) {
	const normalizedError = normalizeFieldError(error);
	const isInvalid = invalid ?? Boolean(normalizedError);

	if (!label && !description && !normalizedError) {
		return (
			<FieldRoot invalid={isInvalid} className={className} {...props}>
				{children}
			</FieldRoot>
		);
	}

	return (
		<FieldRoot invalid={isInvalid} className={className} {...props}>
			{label && (
				<FieldLabel required={required}>
					{label}
					{required === false && (
						<span className="ml-1 text-xs font-normal text-muted-foreground">(optional)</span>
					)}
				</FieldLabel>
			)}
			{children}
			{normalizedError ? (
				<FieldError match={normalizedError.match}>{normalizedError.message}</FieldError>
			) : description ? (
				<FieldDescription>{description}</FieldDescription>
			) : null}
		</FieldRoot>
	);
}

export const Field = Object.assign(FieldComponent, {
	Root: FieldRoot,
	Label: FieldLabel,
	Control: FieldControl,
	Description: FieldDescription,
	Error: FieldError,
	Validity: FieldValidity,
});

export { FieldRoot, FieldLabel, FieldControl, FieldDescription, FieldError, FieldValidity };
