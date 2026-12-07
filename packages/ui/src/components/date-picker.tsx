"use client";

import * as React from "react";
import type { DateRange } from "react-day-picker";
import { Popover } from "./popover";
import { Calendar } from "./calendar";
import { type PortalContainer, usePortalContainer } from "../lib/portal-provider";
import { cn } from "../lib/utils";

type CalendarComponentProps = React.ComponentProps<typeof Calendar>;
type CalendarSingleOptionalProps = Pick<
	CalendarComponentProps,
	| "fixedWeeks"
	| "weekStartsOn"
	| "formatters"
	| "labels"
	| "defaultMonth"
	| "captionLayout"
	| "startMonth"
	| "endMonth"
	| "reverseYears"
	| "className"
	| "classNames"
>;

type CalendarCaptionBounds = Pick<
	CalendarComponentProps,
	"captionLayout" | "startMonth" | "endMonth"
>;

function buildCalendarCaptionBounds(
	captionLayout: CalendarComponentProps["captionLayout"] | undefined,
	startMonth: CalendarComponentProps["startMonth"] | undefined,
	endMonth: CalendarComponentProps["endMonth"] | undefined,
): CalendarCaptionBounds {
	const resolvedLayout = captionLayout ?? "dropdown";
	const bounds: CalendarCaptionBounds = {
		captionLayout: resolvedLayout,
	};
	if (resolvedLayout !== "label") {
		bounds.startMonth = startMonth ?? new Date(1950, 0);
		bounds.endMonth = endMonth ?? new Date(new Date().getFullYear() + 10, 11);
		return bounds;
	}
	if (startMonth !== undefined) {
		bounds.startMonth = startMonth;
	}
	if (endMonth !== undefined) {
		bounds.endMonth = endMonth;
	}
	return bounds;
}

interface TriggerDataSlotProps {
	"data-slot"?: string;
}

interface TriggerButtonExtraProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	"data-slot"?: string;
}

function buildDatePickerPortalProps(
	portalContainer: PortalContainer,
): React.ComponentProps<typeof Popover.Portal> {
	if (portalContainer === undefined) {
		return {};
	}
	return { container: portalContainer };
}

function formatSingleDateDisplay(
	selectedDate: Date | undefined,
	formatDisplayDate: ((date: Date) => string) | undefined,
	locale: string | undefined,
): string | null {
	if (!selectedDate) {
		return null;
	}
	if (formatDisplayDate !== undefined) {
		return formatDisplayDate(selectedDate);
	}
	return selectedDate.toLocaleDateString(locale ?? "en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
}

function buildDatePickerCalendarProps(
	props: DatePickerProps,
	resolvedDefaultMonth: Date | undefined,
): CalendarSingleOptionalProps {
	const result: CalendarSingleOptionalProps = {
		...buildCalendarCaptionBounds(props.captionLayout ?? "dropdown", props.startMonth, props.endMonth),
	};
	if (props.reverseYears !== undefined) {
		result.reverseYears = props.reverseYears;
	}
	if (props.fixedWeeks !== undefined) {
		result.fixedWeeks = props.fixedWeeks;
	}
	if (props.weekStartsOn !== undefined) {
		result.weekStartsOn = props.weekStartsOn;
	}
	if (props.formatters !== undefined) {
		result.formatters = props.formatters;
	}
	if (props.labels !== undefined) {
		result.labels = props.labels;
	}
	if (resolvedDefaultMonth !== undefined) {
		result.defaultMonth = resolvedDefaultMonth;
	}
	if (props.calendarClassName !== undefined) {
		result.className = props.calendarClassName;
	}
	if (props.calendarClassNames !== undefined) {
		result.classNames = props.calendarClassNames;
	}
	return result;
}

function buildDatePickerTriggerAttrs(
	dataSlot: string | undefined,
	ariaLabel: string | undefined,
): {
	readonly triggerProps: TriggerButtonExtraProps;
	readonly triggerSlotProps: TriggerDataSlotProps;
} {
	const triggerProps: TriggerButtonExtraProps = {};
	const triggerSlotProps: TriggerDataSlotProps = {};
	if (dataSlot !== undefined) {
		triggerProps["data-slot"] = dataSlot;
		triggerSlotProps["data-slot"] = dataSlot;
	}
	if (ariaLabel !== undefined) {
		triggerProps["aria-label"] = ariaLabel;
	}
	return { triggerProps, triggerSlotProps };
}

function DatePickerClearButton({
	onClick,
	ariaLabel,
}: {
	readonly onClick: (e: React.SyntheticEvent) => void;
	readonly ariaLabel: string;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			className="absolute right-2 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			aria-label={ariaLabel}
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
	);
}

function DatePickerPopoverCalendar({
	portalProps,
	selectedDate,
	onSelect,
	calendarOptionalProps,
}: {
	readonly portalProps: React.ComponentProps<typeof Popover.Portal>;
	readonly selectedDate: Date | undefined;
	readonly onSelect: (date: Date | undefined) => void;
	readonly calendarOptionalProps: CalendarSingleOptionalProps;
}) {
	return (
		<Popover.Portal {...portalProps}>
			<Popover.Positioner sideOffset={6} collisionPadding={12} className="z-[60]">
				<Popover.Popup className="w-fit rounded border-2 border-border bg-popover p-0 text-popover-foreground elevate">
					<Calendar
						mode="single"
						selected={selectedDate}
						onSelect={onSelect}
						autoFocus
						{...calendarOptionalProps}
					/>
				</Popover.Popup>
			</Popover.Positioner>
		</Popover.Portal>
	);
}

function DatePickerTriggerLabel({ text }: { readonly text: string }) {
	return (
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
			{text}
		</span>
	);
}

export interface DatePickerProps {
	value?: Date | undefined;
	defaultValue?: Date | undefined;
	onChange?: ((date: Date | undefined) => void) | undefined;
	placeholder?: string | undefined;
	className?: string | undefined;
	disabled?: boolean | undefined;
	clearable?: boolean | undefined;
	locale?: string | undefined;
	formatDisplayDate?: ((date: Date) => string) | undefined;
	weekStartsOn?: CalendarComponentProps["weekStartsOn"] | undefined;
	fixedWeeks?: boolean | undefined;
	formatters?: CalendarComponentProps["formatters"] | undefined;
	labels?: CalendarComponentProps["labels"] | undefined;
	captionLayout?: CalendarComponentProps["captionLayout"] | undefined;
	startMonth?: CalendarComponentProps["startMonth"] | undefined;
	endMonth?: CalendarComponentProps["endMonth"] | undefined;
	reverseYears?: CalendarComponentProps["reverseYears"] | undefined;
	ariaLabel?: string | undefined;
	clearLabel?: string | undefined;
	dataSlot?: string | undefined;
	calendarClassName?: string | undefined;
	calendarClassNames?: CalendarComponentProps["classNames"] | undefined;
	defaultMonth?: Date | undefined;
}

export function DatePicker(props: DatePickerProps) {
	const {
		value: controlledValue,
		defaultValue,
		onChange,
		placeholder = "Pick a date",
		className,
		disabled = false,
		clearable = true,
		locale,
		formatDisplayDate,
		ariaLabel,
		clearLabel = "Clear date",
		dataSlot,
		defaultMonth,
	} = props;

	const [uncontrolledValue, setUncontrolledValue] = React.useState<Date | undefined>(defaultValue);
	const [open, setOpen] = React.useState(false);
	const portalContainer = usePortalContainer();

	const isControlled = "value" in props;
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

	const formattedDate = formatSingleDateDisplay(selectedDate, formatDisplayDate, locale);
	const showClearButton = Boolean(clearable && selectedDate && !disabled);
	const calendarOptionalProps = buildDatePickerCalendarProps(props, selectedDate ?? defaultMonth);
	const { triggerProps, triggerSlotProps } = buildDatePickerTriggerAttrs(dataSlot, ariaLabel);
	const portalProps = buildDatePickerPortalProps(portalContainer);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<div className="relative inline-flex w-full min-w-0 items-center">
				<Popover.Trigger
					{...triggerSlotProps}
					render={
						<button
							type="button"
							disabled={disabled}
							{...triggerProps}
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
					<DatePickerTriggerLabel text={formattedDate ?? placeholder} />
				</Popover.Trigger>
				{showClearButton && (
					<DatePickerClearButton onClick={handleClear} ariaLabel={clearLabel} />
				)}
			</div>
			<DatePickerPopoverCalendar
				portalProps={portalProps}
				selectedDate={selectedDate}
				onSelect={handleSelect}
				calendarOptionalProps={calendarOptionalProps}
			/>
		</Popover>
	);
}

export interface DateRangePickerProps {
	value?: DateRange | undefined;
	defaultValue?: DateRange | undefined;
	onChange?: ((range: DateRange | undefined) => void) | undefined;
	placeholder?: string | undefined;
	className?: string | undefined;
	disabled?: boolean | undefined;
	numberOfMonths?: number | undefined;
	clearable?: boolean | undefined;
	captionLayout?: CalendarComponentProps["captionLayout"] | undefined;
	startMonth?: CalendarComponentProps["startMonth"] | undefined;
	endMonth?: CalendarComponentProps["endMonth"] | undefined;
}

export function DateRangePicker(props: DateRangePickerProps) {
	const {
		value: controlledValue,
		defaultValue,
		onChange,
		placeholder = "Pick a date range",
		className,
		disabled = false,
		numberOfMonths = 2,
		clearable = true,
		captionLayout = "dropdown",
		startMonth,
		endMonth,
	} = props;
	const [uncontrolledValue, setUncontrolledValue] = React.useState<DateRange | undefined>(
		defaultValue,
	);
	const [open, setOpen] = React.useState(false);
	const portalContainer = usePortalContainer();

	const isControlled = "value" in props;
	const selectedRange = isControlled ? controlledValue : uncontrolledValue;
	const portalProps = buildDatePickerPortalProps(portalContainer);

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
					<DatePickerTriggerLabel text={formattedRange ?? placeholder} />
				</Popover.Trigger>
				{showRangeClearButton && (
					<DatePickerClearButton onClick={handleClear} ariaLabel="Clear date range" />
				)}
			</div>
			<Popover.Portal {...portalProps}>
				<Popover.Positioner sideOffset={4} className="z-[60]">
					<Popover.Popup className="w-fit rounded border-2 border-border bg-popover p-0 text-popover-foreground elevate">
						<Calendar
							mode="range"
							selected={selectedRange}
							onSelect={handleSelect}
							numberOfMonths={numberOfMonths}
							{...(selectedRange?.from !== undefined
								? { defaultMonth: selectedRange.from }
								: {})}
							{...buildCalendarCaptionBounds(captionLayout, startMonth, endMonth)}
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
