import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckIcon } from "lucide-react";

import { cn } from "../lib/utils";

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
	return (
		<CheckboxPrimitive.Root
			data-slot="checkbox"
			className={cn(
				"peer size-4 shrink-0 rounded border-2 border-border bg-background",
				"transition-[color,background-color,border-color,scale] duration-150 ease-out active:scale-95",
				"hover:not-disabled:border-primary-border",
				"focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
				"disabled:cursor-not-allowed disabled:opacity-50",
				"data-checked:bg-primary data-checked:border-primary-border data-checked:text-primary-foreground",
				className,
			)}
			{...props}
		>
			<CheckboxPrimitive.Indicator
				data-slot="checkbox-indicator"
				className={cn(
					"flex items-center justify-center text-current transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-90 data-starting-style:opacity-0",
				)}
			>
				<CheckIcon className="size-3.5" strokeWidth={3} />
			</CheckboxPrimitive.Indicator>
		</CheckboxPrimitive.Root>
	);
}

export { Checkbox };
