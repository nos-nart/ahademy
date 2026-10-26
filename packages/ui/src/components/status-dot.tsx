import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const statusDotVariants = tv({
	base: "relative inline-flex shrink-0 items-center justify-center",
	variants: {
		size: {
			sm: "size-2",
			md: "size-2.5",
			lg: "size-3.5",
		},
	},
	defaultVariants: {
		size: "md",
	},
});

export const statusColorVariants = tv({
	variants: {
		status: {
			online: "bg-emerald-500",
			offline: "bg-zinc-400 dark:bg-zinc-600",
			away: "bg-amber-500",
			busy: "bg-rose-500",
			pending: "bg-blue-500",
		},
	},
	defaultVariants: {
		status: "online",
	},
});

export interface StatusDotProps
	extends
		React.HTMLAttributes<HTMLSpanElement>,
		VariantProps<typeof statusDotVariants>,
		VariantProps<typeof statusColorVariants> {
	ping?: boolean;
	label?: string;
}

export const StatusDot = React.forwardRef<HTMLSpanElement, StatusDotProps>(
	({ className, status = "online", size = "md", ping = false, label, ...props }, ref) => {
		const dotElement = (
			<span
				ref={!label ? ref : undefined}
				className={cn(statusDotVariants({ size }), className)}
				{...(!label ? props : {})}
			>
				{ping && (
					<span
						className={cn(
							"absolute inset-0 size-full animate-ping rounded-full opacity-75",
							statusColorVariants({ status }),
						)}
					/>
				)}
				<span
					className={cn(
						"relative size-full rounded-full border border-background",
						statusColorVariants({ status }),
					)}
				/>
			</span>
		);

		if (!label) {
			return dotElement;
		}

		return (
			<span
				ref={ref}
				className="inline-flex items-center gap-2 text-xs font-medium text-foreground"
				{...props}
			>
				{dotElement}
				<span>{label}</span>
			</span>
		);
	},
);

StatusDot.displayName = "StatusDot";
