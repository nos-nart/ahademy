"use client";

import * as React from "react";
import { Pipette, Check } from "lucide-react";
import { Popover } from "./popover";
import { InputGroup } from "./input-group";
import { usePortalContainer, type PortalContainer } from "../lib/portal-provider";
import { cn } from "../lib/utils";

export const DEFAULT_COLOR_PRESETS = [
	"#ef4444", // Red
	"#f97316", // Orange
	"#f59e0b", // Amber
	"#10b981", // Emerald
	"#06b6d4", // Cyan
	"#3b82f6", // Blue
	"#6366f1", // Indigo
	"#8b5cf6", // Violet
	"#ec4899", // Pink
	"#18181b", // Zinc 900
	"#71717a", // Zinc 500
	"#ffffff", // White
];

export interface ColorSwatchProps extends React.HTMLAttributes<HTMLDivElement> {
	color: string;
	size?: "sm" | "md" | "lg";
	selected?: boolean;
}

export const ColorSwatch = React.forwardRef<HTMLDivElement, ColorSwatchProps>(
	({ color, size = "md", selected = false, className, style, ...props }, ref) => {
		const sizeClasses = {
			sm: "size-6 rounded",
			md: "size-8 rounded",
			lg: "size-10 rounded",
		}[size];

		return (
			<div
				ref={ref}
				style={{ backgroundColor: color, ...style }}
				className={cn(
					"relative shrink-0 border-2 border-border elevate cursor-pointer transition-transform hover:scale-105 active:scale-95 flex items-center justify-center",
					sizeClasses,
					className,
				)}
				{...props}
			>
				{selected && (
					<Check
						className={cn(
							"size-3.5 drop-shadow-sm",
							color.toLowerCase() === "#ffffff" || color.toLowerCase() === "white"
								? "text-black"
								: "text-white",
						)}
					/>
				)}
			</div>
		);
	},
);

ColorSwatch.displayName = "ColorSwatch";

export interface ColorPickerProps {
	value?: string;
	defaultValue?: string;
	onChange?: (color: string) => void;
	presets?: string[];
	disabled?: boolean;
	className?: string;
	showEyeDropper?: boolean;
	container?: PortalContainer;
}

export const ColorPicker = React.forwardRef<HTMLDivElement, ColorPickerProps>(
	(
		{
			value: controlledValue,
			defaultValue = "#3b82f6",
			onChange,
			presets = DEFAULT_COLOR_PRESETS,
			disabled = false,
			className,
			showEyeDropper = true,
			container: containerProp,
		},
		ref,
	) => {
		const contextContainer = usePortalContainer();
		const portalContainer = containerProp ?? contextContainer ?? undefined;
		const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
		const [isOpen, setIsOpen] = React.useState(false);

		const isControlled = controlledValue !== undefined;
		const currentColor = isControlled ? controlledValue : uncontrolledValue;

		const handleColorChange = (newColor: string) => {
			if (disabled) return;
			if (!isControlled) {
				setUncontrolledValue(newColor);
			}
			onChange?.(newColor);
		};

		const handleEyeDropper = async () => {
			if (typeof window !== "undefined" && "EyeDropper" in window) {
				try {
					// @ts-expect-error - EyeDropper is supported in Chromium browsers
					const eyeDropper = new window.EyeDropper();
					const result = await eyeDropper.open();
					if (result?.sRGBHex) {
						handleColorChange(result.sRGBHex);
					}
				} catch {
					// User cancelled eye dropper
				}
			}
		};

		const hasEyeDropper = showEyeDropper && typeof window !== "undefined" && "EyeDropper" in window;

		return (
			<div ref={ref} className={cn("inline-flex items-center gap-2", className)}>
				<Popover.Root open={isOpen} onOpenChange={setIsOpen}>
					<Popover.Trigger
						disabled={disabled}
						className="inline-flex items-center gap-2.5 rounded border-2 border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground elevate transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out hover:border-primary-border hover:elevate-primary active:scale-95 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<div
							className="size-5 rounded border border-border shrink-0"
							style={{ backgroundColor: currentColor }}
						/>
						<span className="font-mono text-xs uppercase">{currentColor}</span>
					</Popover.Trigger>

					<Popover.Portal container={portalContainer}>
						<Popover.Positioner sideOffset={8} side="bottom" align="start">
							<Popover.Popup className="z-50 w-72 rounded border-2 border-border bg-popover p-3 text-popover-foreground elevate focus:outline-none">
								<div className="space-y-3">
									{/* Unified InputGroup for Swatch, Hex text, and Eyedropper */}
									<InputGroup disabled={disabled} className="h-9">
										<label className="relative flex w-9 shrink-0 cursor-pointer items-center justify-center border-r border-border overflow-hidden select-none hover:bg-muted transition-colors duration-150 ease-out">
											<span className="sr-only">Choose color</span>
											<input
												type="color"
												aria-label="Choose color"
												value={currentColor}
												disabled={disabled}
												onChange={(e) => handleColorChange(e.target.value)}
												className="absolute -inset-2 size-14 cursor-pointer opacity-0"
											/>
											<div className="size-full" style={{ backgroundColor: currentColor }} />
										</label>

										<InputGroup.Input
											type="text"
											value={currentColor}
											disabled={disabled}
											onChange={(e) => handleColorChange(e.target.value)}
											className="font-mono text-xs uppercase px-2.5"
											placeholder="#000000"
										/>

										{hasEyeDropper && (
											<InputGroup.Button
												type="button"
												onClick={handleEyeDropper}
												aria-label="Pick color from screen"
												title="Pick color from screen"
												className="px-2.5"
											>
												<Pipette className="size-3.5" aria-hidden="true" />
											</InputGroup.Button>
										)}
									</InputGroup>

									{/* Presets Grid */}
									{presets.length > 0 && (
										<div className="border-t border-border pt-2.5">
											<p className="text-[11px] font-semibold text-muted-foreground mb-2">
												Presets
											</p>
											<div className="grid grid-cols-6 gap-2">
												{presets.map((preset) => (
													<button
														key={preset}
														type="button"
														onClick={() => handleColorChange(preset)}
														title={preset}
														style={{ backgroundColor: preset }}
														className={cn(
															"size-8 rounded border-2 border-border transition-transform duration-150 ease-out hover:scale-105 active:scale-95 flex items-center justify-center elevate",
															currentColor.toLowerCase() === preset.toLowerCase() &&
																"ring-2 ring-primary ring-offset-2",
														)}
													>
														{currentColor.toLowerCase() === preset.toLowerCase() && (
															<Check
																className={cn(
																	"size-3.5",
																	preset.toLowerCase() === "#ffffff" ||
																		preset.toLowerCase() === "white"
																		? "text-black"
																		: "text-white",
																)}
															/>
														)}
													</button>
												))}
											</div>
										</div>
									)}
								</div>
							</Popover.Popup>
						</Popover.Positioner>
					</Popover.Portal>
				</Popover.Root>
			</div>
		);
	},
);

ColorPicker.displayName = "ColorPicker";
