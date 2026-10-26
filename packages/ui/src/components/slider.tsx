"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";

import { cn } from "../lib/utils";

const Slider = React.forwardRef<
	React.ElementRef<typeof SliderPrimitive.Root>,
	React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
	<SliderPrimitive.Root
		ref={ref}
		className={cn(
			"relative flex w-full touch-none select-none items-center",
			"data-orientation-horizontal:h-2",
			"data-orientation-vertical:h-full data-orientation-vertical:w-2",
			className,
		)}
		{...props}
	>
		<SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-secondary">
			<SliderPrimitive.Indicator className="absolute h-full bg-primary" />
		</SliderPrimitive.Track>
		<SliderPrimitive.Thumb
			className={cn(
				"block size-5 rounded-full border-2 border-primary bg-background",
				"transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out active:scale-110",
				"focus:outline-none focus:border-primary",
				"disabled:pointer-events-none disabled:opacity-50",
			)}
		/>
	</SliderPrimitive.Root>
));
Slider.displayName = "Slider";

export { Slider };
