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

	const handleClear = (e: React.MouseEvent) => {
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

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<Popover.Trigger
				render={
					<button
						type="button"
						disabled={disabled}
						className={cn(
							"inline-flex h-9 w-full min-w-48 items-center justify-between gap-2 rounded border-2 border-border bg-background px-3 py-1.5 text-sm font-medium",
							"elevate",
							"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
							"focus:outline-none focus:border-primary-border focus:elevate-primary",
							"disabled:pointer-events-none disabled:opacity-50",
							"data-open:border-primary-border data-open:elevate-primary",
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
					>
						<rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
						<line x1="16" x2="16" y1="2" y2="6" />
						<line x1="8" x2="8" y1="2" y2="6" />
						<line x1="3" x2="21" y1="10" y2="10" />
					</svg>
					{formattedDate ?? placeholder}
				</span>
				{clearable && selectedDate && !disabled && (
					<span
						role="button"
						tabIndex={0}
						onClick={handleClear}
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === " ") {
								handleClear(e as unknown as React.MouseEvent);
							}
						}}
						className="size-4 shrink-0 rounded text-muted-foreground hover:text-foreground inline-flex items-center justify-center cursor-pointer"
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
						>
							<line x1="18" y1="6" x2="6" y2="18" />
							<line x1="6" y1="6" x2="18" y2="18" />
						</svg>
					</span>
				)}
			</Popover.Trigger>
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

	const handleClear = (e: React.MouseEvent) => {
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

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<Popover.Trigger
				render={
					<button
						type="button"
						disabled={disabled}
						className={cn(
							"inline-flex h-9 w-full min-w-64 items-center justify-between gap-2 rounded border-2 border-border bg-background px-3 py-1.5 text-sm font-medium",
							"elevate",
							"transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
							"focus:outline-none focus:border-primary-border focus:elevate-primary",
							"disabled:pointer-events-none disabled:opacity-50",
							"data-open:border-primary-border data-open:elevate-primary",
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
					>
						<rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
						<line x1="16" x2="16" y1="2" y2="6" />
						<line x1="8" x2="8" y1="2" y2="6" />
						<line x1="3" x2="21" y1="10" y2="10" />
					</svg>
					{formattedRange ?? placeholder}
				</span>
				{clearable && selectedRange?.from && !disabled && (
					<span
						role="button"
						tabIndex={0}
						onClick={handleClear}
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === " ") {
								handleClear(e as unknown as React.MouseEvent);
							}
						}}
						className="size-4 shrink-0 rounded text-muted-foreground hover:text-foreground inline-flex items-center justify-center cursor-pointer"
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
						>
							<line x1="18" y1="6" x2="6" y2="18" />
							<line x1="6" y1="6" x2="18" y2="18" />
						</svg>
					</span>
				)}
			</Popover.Trigger>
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
