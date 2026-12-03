"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../lib/utils";

export interface CopyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	value: string;
	onCopy?: (() => void) | undefined;
	timeout?: number | undefined;
}

export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
	({ value, onCopy, timeout = 2000, className, children, onClick, ...props }, ref) => {
		const [copied, setCopied] = React.useState(false);
		const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
		const isMountedRef = React.useRef(true);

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

		const handleCopy = React.useCallback(
			async (e: React.MouseEvent<HTMLButtonElement>) => {
				onClick?.(e);
				if (!value) return;
				try {
					if (navigator?.clipboard?.writeText) {
						await navigator.clipboard.writeText(value);
						if (!isMountedRef.current) return;
						setCopied(true);
						onCopy?.();
						if (resetTimerRef.current !== null) {
							clearTimeout(resetTimerRef.current);
						}
						resetTimerRef.current = setTimeout(() => {
							resetTimerRef.current = null;
							setCopied(false);
						}, timeout);
					}
				} catch {
					// clipboard fallback
				}
			},
			[value, onCopy, timeout, onClick],
		);

		return (
			<button
				ref={ref}
				type="button"
				data-slot="copy-button"
				onClick={handleCopy}
				aria-label={copied ? "Copied" : "Copy to clipboard"}
				className={cn(
					"inline-flex shrink-0 items-center justify-center gap-1.5 rounded border-2 border-border bg-background px-2.5 py-1 text-xs font-bold text-foreground",
					"elevate",
					"transition-[color,background-color,border-color,opacity] duration-150 ease-out",
					"hover:not-disabled:border-primary-border hover:not-disabled:elevate-primary",
					"active:not-disabled:translate-x-0.5 active:not-disabled:translate-y-0.5 active:not-disabled:shadow-none",
					"focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-border",
					"disabled:cursor-not-allowed disabled:opacity-50",
					className,
				)}
				{...props}
			>
				{copied ? (
					<>
						<Check className="size-3.5 text-success" />
						{children ?? <span>Copied</span>}
					</>
				) : (
					<>
						<Copy className="size-3.5" />
						{children ?? <span>Copy</span>}
					</>
				)}
			</button>
		);
	},
);
CopyButton.displayName = "CopyButton";

export interface ClipboardTextProps extends React.HTMLAttributes<HTMLDivElement> {
	value?: string;
	text?: string;
	onCopy?: () => void;
	truncate?: boolean;
}

export const ClipboardText = React.forwardRef<HTMLDivElement, ClipboardTextProps>(
	({ value, text, onCopy, truncate = true, className, ...props }, ref) => {
		const content = value ?? text ?? "";
		return (
			<div
				ref={ref}
				data-slot="clipboard-text"
				className={cn(
					"flex items-center justify-between gap-3 rounded border-2 border-border bg-muted/40 px-3 py-1.5 text-xs font-mono text-foreground",
					"elevate",
					className,
				)}
				{...props}
			>
				<span className={cn("grow min-w-0 select-all", truncate && "truncate")}>{content}</span>
				<CopyButton value={content} onCopy={onCopy} className="shrink-0" />
			</div>
		);
	},
);
ClipboardText.displayName = "ClipboardText";
