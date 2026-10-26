"use client";

import * as React from "react";
import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field";
import { cn } from "../lib/utils";

function OTPField({ className, ...props }: React.ComponentProps<typeof OTPFieldPrimitive.Root>) {
	return <OTPFieldPrimitive.Root className={cn("flex items-center gap-2", className)} {...props} />;
}

function OTPFieldGroup({ className, ...props }: React.ComponentProps<"div">) {
	return <div className={cn("flex items-center gap-1", className)} {...props} />;
}

function OTPFieldInput({
	className,
	...props
}: React.ComponentProps<typeof OTPFieldPrimitive.Input>) {
	return (
		<OTPFieldPrimitive.Input
			className={cn(
				"relative flex h-10 w-10 items-center justify-center rounded border-2 border-border bg-background text-sm text-center font-medium elevate transition-[color,background-color,border-color,box-shadow] duration-150 ease-out focus:z-10 focus:outline-none focus:border-primary-border focus:elevate-primary disabled:cursor-not-allowed disabled:opacity-50",
				className,
			)}
			{...props}
		/>
	);
}

function OTPFieldSeparator({
	className,
	...props
}: React.ComponentProps<typeof OTPFieldPrimitive.Separator>) {
	return (
		<OTPFieldPrimitive.Separator className={cn("text-muted-foreground", className)} {...props}>
			<span className="flex h-1 w-2 rounded-full bg-border" />
		</OTPFieldPrimitive.Separator>
	);
}

export { OTPField, OTPFieldGroup, OTPFieldInput, OTPFieldSeparator };
