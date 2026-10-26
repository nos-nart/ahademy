import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const timelineVariants = tv({
	base: "flex flex-col",
	variants: {
		orientation: {
			vertical: "flex-col space-y-6",
			horizontal: "flex-row items-start space-x-6 space-y-0 overflow-x-auto pb-4",
		},
	},
	defaultVariants: {
		orientation: "vertical",
	},
});

export interface TimelineProps
	extends React.HTMLAttributes<HTMLOListElement>, VariantProps<typeof timelineVariants> {}

export const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(
	({ className, orientation = "vertical", ...props }, ref) => {
		return <ol ref={ref} className={cn(timelineVariants({ orientation }), className)} {...props} />;
	},
);

Timeline.displayName = "Timeline";

export const TimelineItem = React.forwardRef<HTMLLIElement, React.HTMLAttributes<HTMLLIElement>>(
	({ className, ...props }, ref) => {
		return (
			<li ref={ref} className={cn("relative flex gap-4 text-left group", className)} {...props} />
		);
	},
);

TimelineItem.displayName = "TimelineItem";

export const TimelineConnector = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
	return (
		<div
			ref={ref}
			className={cn(
				"absolute left-4 top-8 -bottom-6 w-0.5 -translate-x-1/2 bg-border group-last:hidden",
				className,
			)}
			{...props}
		/>
	);
});

TimelineConnector.displayName = "TimelineConnector";

export const timelineIconVariants = tv({
	base: "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors",
	variants: {
		status: {
			default: "border-border bg-card text-card-foreground",
			primary: "border-primary bg-primary text-primary-foreground",
			completed: "border-emerald-600 bg-emerald-500 text-white dark:border-emerald-400",
			error: "border-destructive bg-destructive text-destructive-foreground",
			muted: "border-muted bg-muted text-muted-foreground",
		},
	},
	defaultVariants: {
		status: "default",
	},
});

export interface TimelineIconProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof timelineIconVariants> {}

export const TimelineIcon = React.forwardRef<HTMLDivElement, TimelineIconProps>(
	({ className, status, children, ...props }, ref) => {
		return (
			<div ref={ref} className={cn(timelineIconVariants({ status }), className)} {...props}>
				{children}
			</div>
		);
	},
);

TimelineIcon.displayName = "TimelineIcon";

export const TimelineHeader = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
	return (
		<div
			ref={ref}
			className={cn(
				"flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1",
				className,
			)}
			{...props}
		/>
	);
});

TimelineHeader.displayName = "TimelineHeader";

export const TimelineTitle = React.forwardRef<
	HTMLHeadingElement,
	React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => {
	return (
		<h4
			ref={ref}
			className={cn("text-sm font-bold text-foreground leading-none", className)}
			{...props}
		/>
	);
});

TimelineTitle.displayName = "TimelineTitle";

export const TimelineTime = React.forwardRef<
	HTMLTimeElement,
	React.TimeHTMLAttributes<HTMLTimeElement>
>(({ className, ...props }, ref) => {
	return (
		<time
			ref={ref}
			className={cn("text-xs font-medium text-muted-foreground", className)}
			{...props}
		/>
	);
});

TimelineTime.displayName = "TimelineTime";

export const TimelineDescription = React.forwardRef<
	HTMLParagraphElement,
	React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
	return (
		<p
			ref={ref}
			className={cn("text-xs text-muted-foreground mt-1 leading-relaxed", className)}
			{...props}
		/>
	);
});

TimelineDescription.displayName = "TimelineDescription";

export const TimelineContent = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
	return <div ref={ref} className={cn("flex-1 pt-0.5", className)} {...props} />;
});

TimelineContent.displayName = "TimelineContent";
