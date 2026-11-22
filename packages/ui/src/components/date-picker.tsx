"use client";

import * as React from "react";
import type { DateRange } from "react-day-picker";
import { Popover } from "./popover";
import { Calendar } from "./calendar";
import { cn } from "../lib/utils";

export interface DatePickerProps {
	value?: Date;
	defaultValue?: Date;
	onChange?: (date: Date | undefined) => void;
	placeholder?: string;
	className?: string;
	disabled?: boolean;
	clearable?: boolean;
}

export function DatePicker({
	value: controlledValue,
	defaultValue,
	onChange,
	placeholder = "Pick a date",
	className,
	disabled = false,
	clearable = true,
}: DatePickerProps) {
	const [uncontrolledValue, setUncontrolledValue] = React.useState<Date | undefined>(defaultValue);
	const [open, setOpen] = React.useState(false);

	const isControlled = controlledValue !== undefined;
	const selectedDate = isControlled ? controlledValue : uncontrolledValue;

	const handleSelect = (date: Date | undefined) => {
		if (!isControlled) {
			setUncontrolledValue(date);
		}
		onChange?.(date);
		if (date) {
			setOpen(false);
		}
	};

	const handleClear = (e: React.SyntheticEvent) => {
		e.stopPropagation();
		if (!isControlled) {
			setUncontrolledValue(undefined);
		}
		onChange?.(undefined);
	};

	const formattedDate = selectedDate
		? selectedDate.toLocaleDateString("en-US", {
				month: "short",
				day: "numeric",
				year: "numeric",
			})
		: null;

	const showClearButton = Boolean(clearable && selectedDate && !disabled);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<div className="relative inline-flex w-full min-w-48 items-center">
				<Popover.Trigger
					render={
						<button
							type="button"
							disabled={disabled}
							className={cn(
								"inline-flex h-9 w-full items-center justify-between gap-2 rounded border-2 border-border bg-background px-3 py-1.5 text-sm font-medium",
								"elevate",
								"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
								"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary-border focus-visible:elevate-primary",
								"disabled:pointer-events-none disabled:opacity-50",
								"data-open:border-primary-border data-open:elevate-primary",
								showClearButton && "pr-8",
								!selectedDate && "text-muted-foreground",
								className,
							)}
						/>
					}
				>
					<span className="flex items-center gap-2 truncate">
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							className="size-4 shrink-0 text-muted-foreground"
							aria-hidden="true"
						>
							<rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
							<line x1="16" x2="16" y1="2" y2="6" />
							<line x1="8" x2="8" y1="2" y2="6" />
							<line x1="3" x2="21" y1="10" y2="10" />
						</svg>
						{formattedDate ?? placeholder}
					</span>
				</Popover.Trigger>
				{showClearButton && (
					<button
						type="button"
						onClick={handleClear}
						className="absolute right-2 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						aria-label="Clear date"
					>
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							className="size-3.5"
							aria-hidden="true"
						>
							<line x1="18" y1="6" x2="6" y2="18" />
							<line x1="6" y1="6" x2="18" y2="18" />
						</svg>
					</button>
				)}
			</div>
			<Popover.Portal>
				<Popover.Positioner sideOffset={4}>
					<Popover.Popup className="w-fit rounded border-2 border-border bg-background elevate-muted">
						<Calendar mode="single" selected={selectedDate} onSelect={handleSelect} autoFocus />
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover>
	);
}

export interface DateRangePickerProps {
	value?: DateRange;
	defaultValue?: DateRange;
	onChange?: (range: DateRange | undefined) => void;
	placeholder?: string;
	className?: string;
	disabled?: boolean;
	numberOfMonths?: number;
	clearable?: boolean;
}

export function DateRangePicker({
	value: controlledValue,
	defaultValue,
	onChange,
	placeholder = "Pick a date range",
	className,
	disabled = false,
	numberOfMonths = 2,
	clearable = true,
}: DateRangePickerProps) {
	const [uncontrolledValue, setUncontrolledValue] = React.useState<DateRange | undefined>(
		defaultValue,
	);
	const [open, setOpen] = React.useState(false);

	const isControlled = controlledValue !== undefined;
	const selectedRange = isControlled ? controlledValue : uncontrolledValue;

	const handleSelect = (range: DateRange | undefined) => {
		if (!isControlled) {
			setUncontrolledValue(range);
		}
		onChange?.(range);
	};

	const handleClear = (e: React.SyntheticEvent) => {
		e.stopPropagation();
		if (!isControlled) {
			setUncontrolledValue(undefined);
		}
		onChange?.(undefined);
	};

	const formatDate = (date: Date) =>
		date.toLocaleDateString("en-US", {
			month: "short",
			day: "numeric",
			year: "numeric",
		});

	const formattedRange =
		selectedRange?.from && selectedRange?.to
			? `${formatDate(selectedRange.from)} - ${formatDate(selectedRange.to)}`
			: selectedRange?.from
				? `${formatDate(selectedRange.from)} - ...`
				: null;

	const showRangeClearButton = Boolean(clearable && selectedRange?.from && !disabled);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<div className="relative inline-flex w-full min-w-64 items-center">
				<Popover.Trigger
					render={
						<button
							type="button"
							disabled={disabled}
							className={cn(
								"inline-flex h-9 w-full items-center justify-between gap-2 rounded border-2 border-border bg-background px-3 py-1.5 text-sm font-medium",
								"elevate",
								"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
								"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary-border focus-visible:elevate-primary",
								"disabled:pointer-events-none disabled:opacity-50",
								"data-open:border-primary-border data-open:elevate-primary",
								showRangeClearButton && "pr-8",
								!selectedRange?.from && "text-muted-foreground",
								className,
							)}
						/>
					}
				>
					<span className="flex items-center gap-2 truncate">
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							className="size-4 shrink-0 text-muted-foreground"
							aria-hidden="true"
						>
							<rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
							<line x1="16" x2="16" y1="2" y2="6" />
							<line x1="8" x2="8" y1="2" y2="6" />
							<line x1="3" x2="21" y1="10" y2="10" />
						</svg>
						{formattedRange ?? placeholder}
					</span>
				</Popover.Trigger>
				{showRangeClearButton && (
					<button
						type="button"
						onClick={handleClear}
						className="absolute right-2 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						aria-label="Clear date range"
					>
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							className="size-3.5"
							aria-hidden="true"
						>
							<line x1="18" y1="6" x2="6" y2="18" />
							<line x1="6" y1="6" x2="18" y2="18" />
						</svg>
					</button>
				)}
			</div>
			<Popover.Portal>
				<Popover.Positioner sideOffset={4}>
					<Popover.Popup className="w-fit rounded border-2 border-border bg-background elevate-muted">
						<Calendar
							mode="range"
							selected={selectedRange}
							onSelect={handleSelect}
							numberOfMonths={numberOfMonths}
							autoFocus
						/>
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover>
	);
}

export const DatePickerComponent = Object.assign(DatePicker, {
	Single: DatePicker,
	Range: DateRangePicker,
});
