"use client";

import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { X, Info, AlertTriangle, AlertOctagon, CheckCircle2 } from "lucide-react";
import { cn } from "../lib/utils";

const bannerVariants = tv({
	base: [
		"relative flex w-full items-center justify-between gap-3 rounded border-2 p-4 text-sm font-medium",
		"elevate",
		"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
	],
	variants: {
		variant: {
			default:
				"bg-primary/10 border-primary-border text-foreground [--elevate-color:var(--color-primary-border)]",
			alert:
				"bg-warning/10 border-warning-border text-foreground [--elevate-color:var(--color-warning-elevate)]",
			destructive:
				"bg-destructive/10 border-destructive-border text-foreground [--elevate-color:var(--color-destructive-elevate)]",
			success:
				"bg-success/10 border-success-border text-foreground [--elevate-color:var(--color-success-elevate)]",
			secondary: "bg-muted/50 border-border text-foreground [--elevate-color:var(--color-muted)]",
		},
	},
	defaultVariants: {
		variant: "default",
	},
});

export type BannerVariant = VariantProps<typeof bannerVariants>["variant"];

const BannerContext = React.createContext<{ variant?: BannerVariant }>({
	variant: "default",
});

export interface BannerProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">, VariantProps<typeof bannerVariants> {
	icon?: React.ReactNode;
	title?: React.ReactNode;
	description?: React.ReactNode;
	action?: React.ReactNode;
	onClose?: () => void;
}

const BannerRoot = React.forwardRef<HTMLDivElement, BannerProps>(
	(
		{
			className,
			variant = "default",
			icon,
			title,
			description,
			action,
			onClose,
			children,
			...props
		},
		ref,
	) => {
		const defaultIcon = React.useMemo(() => {
			if (icon !== undefined) return icon;
			switch (variant) {
				case "alert":
					return <AlertTriangle className="size-4 shrink-0 text-warning" />;
				case "destructive":
					return <AlertOctagon className="size-4 shrink-0 text-destructive" />;
				case "success":
					return <CheckCircle2 className="size-4 shrink-0 text-success" />;
				case "default":
					return <Info className="size-4 shrink-0 text-primary-border" />;
				default:
					return null;
			}
		}, [icon, variant]);

		const contextValue = React.useMemo(() => ({ variant }), [variant]);

		return (
			<BannerContext.Provider value={contextValue}>
				<div
					ref={ref}
					data-slot="banner"
					role="region"
					className={cn(bannerVariants({ variant, className }))}
					{...props}
				>
					{children ? (
						children
					) : (
						<>
							<div className="flex items-center gap-2.5">
								{defaultIcon}
								<div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
									{title && <span className="font-bold text-foreground">{title}</span>}
									{description && <span className="text-muted-foreground">{description}</span>}
								</div>
							</div>

							<div className="flex items-center gap-2">
								{action}
								{onClose && (
									<button
										type="button"
										data-slot="banner-close"
										onClick={onClose}
										aria-label="Dismiss banner"
										className={cn(
											"inline-flex size-6 items-center justify-center rounded",
											"text-muted-foreground transition-colors hover:bg-black/5 dark:hover:bg-white/10 hover:text-foreground",
											"focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-border",
										)}
									>
										<X className="size-3.5" />
									</button>
								)}
							</div>
						</>
					)}
				</div>
			</BannerContext.Provider>
		);
	},
);
BannerRoot.displayName = "Banner";

export interface BannerActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

const BannerAction = React.forwardRef<HTMLButtonElement, BannerActionProps>(
	({ className, ...props }, ref) => {
		return (
			<button
				ref={ref}
				type="button"
				data-slot="banner-action"
				className={cn(
					"inline-flex items-center justify-center rounded border-2 border-border bg-background px-2.5 py-1 text-xs font-bold text-foreground",
					"elevate",
					"transition-[translate,color,background-color,border-color,box-shadow] duration-150 ease-out",
					"hover:not-disabled:border-primary-border hover:not-disabled:elevate-primary",
					"active:not-disabled:translate-x-0.5 active:not-disabled:translate-y-0.5 active:not-disabled:shadow-none",
					"focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-border",
					"disabled:cursor-not-allowed disabled:opacity-50",
					className,
				)}
				{...props}
			/>
		);
	},
);
BannerAction.displayName = "Banner.Action";

export const Banner = Object.assign(BannerRoot, {
	Root: BannerRoot,
	Action: BannerAction,
});

export { BannerRoot, BannerAction, bannerVariants };
