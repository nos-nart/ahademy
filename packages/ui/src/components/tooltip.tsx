"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { cn } from "../lib/utils"
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider"

function TooltipProvider({
	delay = 0,
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
	return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />
}

function Tooltip({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
	return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
	return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

/**
 * Arrow SVG calibrated for 2px bordered popups across light and dark modes.
 * Stroke centerline sits at y=8 (covering y=7..9 to match `border-2`), while
 * the fill covers x=1.2..14.8 down to y=10 (1px inside the padding box) to
 * prevent subpixel seams without painting white under the horizontal border wings.
 */
function TooltipArrowSvg(props: React.ComponentProps<"svg">) {
	return (
		<svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true" {...props}>
			<path
				d="M1.2 10V8Q2.2 8 2.91 7.29L7.29 2.91Q8 2.2 8.71 2.91L13.09 7.29Q13.8 8 14.8 8V10H1.2Z"
				className="fill-popover"
			/>
			<path
				d="M0 8H1.2Q2.2 8 2.91 7.29L7.29 2.91Q8 2.2 8.71 2.91L13.09 7.29Q13.8 8 14.8 8H16"
				className="stroke-border"
				strokeWidth="2"
				strokeLinecap="butt"
				strokeLinejoin="round"
			/>
		</svg>
	)
}

function TooltipContent({
	className,
	side = "top",
	sideOffset = 8,
	align = "center",
	alignOffset = 0,
	arrowPadding = 8,
	container: containerProp,
	children,
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Popup> &
	Pick<
		React.ComponentProps<typeof TooltipPrimitive.Positioner>,
		"align" | "alignOffset" | "arrowPadding" | "side" | "sideOffset"
	> & {
		container?: PortalContainer
	}) {
	const contextContainer = usePortalContainer()
	const container = containerProp ?? contextContainer ?? undefined

	return (
		<TooltipPrimitive.Portal container={container}>
			<TooltipPrimitive.Positioner
				align={align}
				alignOffset={alignOffset}
				arrowPadding={arrowPadding}
				side={side}
				sideOffset={sideOffset}
				className="isolate z-50"
			>
				<TooltipPrimitive.Popup
					data-slot="tooltip-content"
					className={cn(
						"relative z-50 inline-flex w-fit max-w-xs items-center gap-1.5 rounded border-2 border-border bg-popover px-3 py-1.5 text-sm text-popover-foreground elevate",
						"origin-[var(--transform-origin)] transition-[scale,opacity] duration-125 ease-out",
						"data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
						"data-[instant]:duration-0",
						className
					)}
					{...props}
				>
					<TooltipPrimitive.Arrow
						data-slot="tooltip-arrow"
						className={cn(
							"flex",
							"data-[side=bottom]:top-[-9px]",
							"data-[side=left]:right-[-12px] data-[side=left]:rotate-90",
							"data-[side=right]:left-[-12px] data-[side=right]:-rotate-90",
							"data-[side=top]:bottom-[-9px] data-[side=top]:rotate-180"
						)}
					>
						<TooltipArrowSvg />
					</TooltipPrimitive.Arrow>
					{children}
				</TooltipPrimitive.Popup>
			</TooltipPrimitive.Positioner>
		</TooltipPrimitive.Portal>
	)
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
