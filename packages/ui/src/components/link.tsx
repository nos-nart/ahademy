"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";
import { useLinkComponent, type LinkComponentProps } from "../lib/link-provider";

export const linkVariants = tv({
	base: "inline-flex items-center gap-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 rounded-sm",
	variants: {
		variant: {
			default:
				"text-primary-border underline underline-offset-4 decoration-2 decoration-primary-border/40 hover:decoration-primary-border",
			subtle: "text-foreground/80 hover:text-foreground underline-offset-4 hover:underline",
			elevated:
				"px-2.5 py-1 rounded border-2 border-border bg-card elevate text-foreground hover:bg-accent text-sm no-underline active:translate-x-[1px] active:translate-y-[1px]",
			muted: "text-muted-foreground hover:text-foreground underline-offset-4 hover:underline",
			plain: "text-foreground hover:text-primary-border no-underline",
		},
	},
	defaultVariants: {
		variant: "default",
	},
});

const LinkExternalIcon = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		width="1em"
		height="1em"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		className="inline-block shrink-0 ml-0.5 size-3.5"
		{...props}
	>
		<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
		<polyline points="15 3 21 3 21 9" />
		<line x1="10" y1="14" x2="21" y2="3" />
	</svg>
);
LinkExternalIcon.displayName = "Link.ExternalIcon";

export interface LinkProps
	extends useRender.ComponentProps<"a">, LinkComponentProps, VariantProps<typeof linkVariants> {
	/** Indicates whether the link opens in an external destination. Adds rel="noopener noreferrer" automatically. */
	external?: boolean;
}

const LinkBase = React.forwardRef<HTMLAnchorElement, LinkProps>(function Link(
	{ className, variant = "default", render, external, target, rel, ...props },
	ref,
) {
	const LinkComponent = useLinkComponent();

	const resolvedTarget = external ? (target ?? "_blank") : target;
	const resolvedRel =
		external || resolvedTarget === "_blank" ? (rel ?? "noopener noreferrer") : rel;

	const defaultProps = {
		className: cn(linkVariants({ variant, className })),
		target: resolvedTarget,
		rel: resolvedRel,
	} as useRender.ElementProps<"a">;

	const element = useRender({
		render: render ?? <LinkComponent />,
		ref,
		props: mergeProps<"a">(defaultProps, props, { className }),
	});

	return <React.Fragment>{element}</React.Fragment>;
});
LinkBase.displayName = "Link";

export const Link = Object.assign(LinkBase, {
	ExternalIcon: LinkExternalIcon,
});
