import * as React from "react";
import { Star } from "lucide-react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const ratingVariants = tv({
	base: "inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded",
	variants: {
		size: {
			sm: "[&_svg]:size-4 gap-0.5",
			md: "[&_svg]:size-5 gap-1",
			lg: "[&_svg]:size-6 gap-1.5",
		},
		variant: {
			default: "text-amber-500",
			primary: "text-primary",
			yellow: "text-yellow-400",
		},
	},
	defaultVariants: {
		size: "md",
		variant: "default",
	},
});

export interface RatingProps
	extends
		Omit<React.HTMLAttributes<HTMLDivElement>, "onChange">,
		VariantProps<typeof ratingVariants> {
	value?: number;
	defaultValue?: number;
	max?: number;
	allowHalf?: boolean;
	readOnly?: boolean;
	disabled?: boolean;
	onChange?: (value: number) => void;
	icon?: React.ReactNode;
	itemClassName?: string;
}

export const Rating = React.forwardRef<HTMLDivElement, RatingProps>(
	(
		{
			className,
			size,
			variant,
			value: controlledValue,
			defaultValue = 0,
			max = 5,
			allowHalf = false,
			readOnly = false,
			disabled = false,
			onChange,
			icon,
			itemClassName,
			...props
		},
		ref,
	) => {
		const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
		const [hoverValue, setHoverValue] = React.useState<number | null>(null);

		const isControlled = controlledValue !== undefined;
		const currentValue = isControlled ? controlledValue : uncontrolledValue;
		const displayValue = hoverValue !== null ? hoverValue : currentValue;

		const handleValueChange = (val: number) => {
			if (readOnly || disabled) return;
			if (!isControlled) {
				setUncontrolledValue(val);
			}
			onChange?.(val);
		};

		const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
			if (readOnly || disabled) return;
			const step = allowHalf ? 0.5 : 1;
			if (e.key === "ArrowRight" || e.key === "ArrowUp") {
				e.preventDefault();
				const next = Math.min(max, currentValue + step);
				handleValueChange(next);
			} else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
				e.preventDefault();
				const next = Math.max(0, currentValue - step);
				handleValueChange(next);
			} else if (e.key === "Home") {
				e.preventDefault();
				handleValueChange(0);
			} else if (e.key === "End") {
				e.preventDefault();
				handleValueChange(max);
			}
		};

		return (
			<div
				ref={ref}
				role="radiogroup"
				aria-label="Rating"
				aria-valuenow={currentValue}
				aria-valuemin={0}
				aria-valuemax={max}
				tabIndex={readOnly || disabled ? -1 : 0}
				onKeyDown={handleKeyDown}
				onMouseLeave={() => !readOnly && !disabled && setHoverValue(null)}
				className={cn(
					ratingVariants({ size, variant }),
					disabled && "opacity-50 cursor-not-allowed",
					!readOnly && !disabled && "cursor-pointer",
					className,
				)}
				{...props}
			>
				{Array.from({ length: max }, (_, index) => {
					const starIndex = index + 1;
					const isFull = displayValue >= starIndex;
					const isHalf = allowHalf && displayValue >= starIndex - 0.5 && displayValue < starIndex;

					return (
						<button
							key={index}
							type="button"
							tabIndex={-1}
							disabled={disabled || readOnly}
							aria-label={`${starIndex} of ${max} stars`}
							className={cn(
								"relative inline-flex items-center justify-center p-0.5 transition-transform hover:scale-110 focus:outline-none disabled:pointer-events-none disabled:hover:scale-100",
								itemClassName,
							)}
							onClick={() => handleValueChange(starIndex)}
							onMouseEnter={() => !readOnly && !disabled && setHoverValue(starIndex)}
						>
							{icon ? (
								<div className={cn("transition-colors", isFull ? "opacity-100" : "opacity-30")}>
									{icon}
								</div>
							) : (
								<div className="relative">
									<Star
										className={cn(
											"transition-colors",
											isFull ? "fill-current" : "fill-transparent stroke-muted-foreground/50",
										)}
									/>
									{isHalf && (
										<div className="absolute inset-0 overflow-hidden w-1/2">
											<Star className="fill-current" />
										</div>
									)}
								</div>
							)}
						</button>
					);
				})}
			</div>
		);
	},
);

Rating.displayName = "Rating";
