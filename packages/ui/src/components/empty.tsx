"use client";

import * as React from "react";
import { Check, Copy, Inbox } from "lucide-react";
import { cn } from "../lib/utils";

export interface EmptyProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
	variant?: "card" | "plain" | undefined;
	icon?: React.ReactNode;
	title: React.ReactNode;
	description?: React.ReactNode;
	commandLine?: string;
	actions?: React.ReactNode;
}

export const Empty = React.forwardRef<HTMLDivElement, EmptyProps>(
	(
		{
			className,
			variant = "card",
			icon,
			title,
			description,
			commandLine,
			actions,
			children,
			...props
		},
		ref,
	) => {
		const [copied, setCopied] = React.useState(false);
		const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
		const isMountedRef = React.useRef(true);
		const resolvedIcon = icon === undefined ? <Inbox aria-hidden="true" /> : icon;

		React.useEffect(() => {
			isMountedRef.current = true;
			return () => {
				isMountedRef.current = false;
				if (resetTimerRef.current !== null) {
					clearTimeout(resetTimerRef.current);
					resetTimerRef.current = null;
				}
			};
		}, []);

		const handleCopy = React.useCallback(async () => {
			if (!commandLine) return;
			try {
				if (navigator?.clipboard?.writeText) {
					await navigator.clipboard.writeText(commandLine);
					if (!isMountedRef.current) return;
					setCopied(true);
					if (resetTimerRef.current !== null) {
						clearTimeout(resetTimerRef.current);
					}
					resetTimerRef.current = setTimeout(() => {
						resetTimerRef.current = null;
						setCopied(false);
					}, 2000);
				}
			} catch {
				// clipboard fallback
			}
		}, [commandLine]);

		return (
			<div
				ref={ref}
				data-slot="empty"
				data-variant={variant}
				className={cn(
					variant === "plain"
						? "flex w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center"
						: "flex w-full flex-col items-center justify-center gap-4 rounded border-2 border-border bg-background p-8 text-center elevate",
					className,
				)}
				{...props}
			>
				{resolvedIcon && (
					<div
						data-slot="empty-icon"
						className="flex items-center justify-center text-muted-foreground [&_svg]:size-8"
					>
						{resolvedIcon}
					</div>
				)}

				<div className="flex flex-col gap-1">
					<h3
						data-slot="empty-title"
						className={cn(
							"text-foreground",
							variant === "plain" ? "text-base font-semibold" : "text-lg font-bold",
						)}
					>
						{title}
					</h3>
					{description && (
						<p data-slot="empty-description" className="max-w-md text-sm text-muted-foreground">
							{description}
						</p>
					)}
				</div>

				{commandLine && (
					<div
						data-slot="empty-command"
						className={cn(
							"group relative inline-flex items-center gap-2 rounded border-2 border-border bg-muted/50 px-3 py-1.5 font-mono text-xs text-foreground",
							"elevate",
						)}
					>
						<span className="text-muted-foreground select-none">$</span>
						<span className="font-semibold">{commandLine}</span>
						<button
							type="button"
							data-slot="empty-copy-button"
							onClick={handleCopy}
							aria-label={copied ? "Copied" : "Copy command"}
							className={cn(
								"ml-1 inline-flex size-5 items-center justify-center rounded text-muted-foreground",
								"transition-colors hover:bg-background hover:text-foreground",
								"focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-border",
							)}
						>
							{copied ? <Check className="size-3 text-success" /> : <Copy className="size-3" />}
						</button>
					</div>
				)}

				{actions && (
					<div data-slot="empty-actions" className="flex items-center gap-2">
						{actions}
					</div>
				)}

				{children}
			</div>
		);
	},
);

Empty.displayName = "Empty";
