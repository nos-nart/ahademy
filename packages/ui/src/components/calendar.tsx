"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import {
	DayPicker,
	getDefaultClassNames,
	useDayPicker,
	type CustomComponents,
	type DayButton,
	type DropdownOption,
	type DropdownProps,
} from "react-day-picker";

import { CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button, buttonVariants } from "./button";
import { Select } from "./select";
import { cn } from "../lib/utils";

interface CalendarDropdownItem {
	readonly value: string;
	readonly label: string;
	readonly disabled: boolean;
}

function normalizeCalendarDropdownOptions(
	options: ReadonlyArray<DropdownOption> | undefined,
): ReadonlyArray<CalendarDropdownItem> {
	if (options === undefined) {
		return [];
	}
	return options.map((option) => ({
		value: String(option.value),
		label: option.label,
		disabled: option.disabled,
	}));
}

function normalizeCalendarDropdownValue(value: DropdownProps["value"]): string | null {
	if (typeof value === "number") {
		return String(value);
	}
	if (typeof value === "string") {
		return value;
	}
	if (Array.isArray(value)) {
		const firstValue: unknown = value[0];
		return typeof firstValue === "string" ? firstValue : null;
	}
	return null;
}

function createSelectChangeEvent(nextValue: string): React.ChangeEvent<HTMLSelectElement> {
	const selectElement = document.createElement("select");
	const optionElement = document.createElement("option");
	// A detached <select> ignores `.value` assignment unless a matching <option> is attached first.
	optionElement.value = nextValue;
	selectElement.append(optionElement);
	selectElement.value = nextValue;
	const nativeEvent = new Event("change", { bubbles: true });
	let propagationStopped = false;

	return {
		nativeEvent,
		currentTarget: selectElement,
		target: selectElement,
		bubbles: nativeEvent.bubbles,
		cancelable: nativeEvent.cancelable,
		defaultPrevented: nativeEvent.defaultPrevented,
		eventPhase: nativeEvent.eventPhase,
		isTrusted: nativeEvent.isTrusted,
		preventDefault: () => {
			nativeEvent.preventDefault();
		},
		isDefaultPrevented: () => nativeEvent.defaultPrevented,
		stopPropagation: () => {
			propagationStopped = true;
			nativeEvent.stopPropagation();
		},
		isPropagationStopped: () => propagationStopped,
		persist: () => {},
		timeStamp: nativeEvent.timeStamp,
		type: nativeEvent.type,
	};
}

function CalendarDropdown(props: DropdownProps) {
	const { classNames } = useDayPicker();
	const {
		options,
		className,
		value,
		onChange,
		disabled,
		id,
		title,
		style,
		"aria-label": ariaLabel,
		"aria-labelledby": ariaLabelledBy,
		"aria-describedby": ariaDescribedBy,
	} = props;
	const items = React.useMemo(() => normalizeCalendarDropdownOptions(options), [options]);
	const selectedValue = normalizeCalendarDropdownValue(value);
	const selectedItem = items.find((item) => item.value === selectedValue);
	const isDisabled = Boolean(disabled) || items.length === 0;

	const handleValueChange = (nextValue: string | null) => {
		if (
			nextValue === null ||
			nextValue === selectedValue ||
			onChange === undefined ||
			typeof document === "undefined"
		) {
			return;
		}
		const targetItem = items.find((item) => item.value === nextValue);
		if (targetItem === undefined || targetItem.disabled) {
			return;
		}
		onChange(createSelectChangeEvent(nextValue));
	};

	return (
		// Isolate from any enclosing Field.Root so outer form labels do not override dropdown aria-label.
		<FieldPrimitive.Root
			disabled={isDisabled}
			render={<span data-slot="calendar-dropdown" className={cn(classNames?.dropdown_root)} />}
		>
			<Select.Root<string>
				value={selectedValue}
				items={items}
				disabled={isDisabled}
				modal={false}
				onValueChange={handleValueChange}
			>
				<Select.Trigger
					variant="outline"
					data-slot="calendar-dropdown-trigger"
					id={id}
					title={title}
					style={style}
					aria-label={ariaLabel}
					aria-labelledby={ariaLabelledBy}
					aria-describedby={ariaDescribedBy}
					className={cn(
						"h-(--cell-size) min-w-0 shrink gap-1 rounded-(--cell-radius) py-0 pl-2 pr-1.5 text-xs font-semibold tabular-nums",
						classNames?.dropdown,
						className,
					)}
				>
					<Select.Value>
						{selectedItem !== undefined ? selectedItem.label : (selectedValue ?? "")}
					</Select.Value>
					<Select.Icon className="size-3.5">
						<ChevronDownIcon className="size-3.5" aria-hidden="true" />
					</Select.Icon>
				</Select.Trigger>
				<Select.Portal>
					<Select.Positioner collisionPadding={8}>
						<Select.Popup
							data-slot="calendar-dropdown-popup"
							className="w-max min-w-(--anchor-width)"
						>
							<Select.List>
								{items.map((item) => (
									<Select.Item
										key={item.value}
										value={item.value}
										disabled={item.disabled}
										className="gap-1.5 px-2.5 py-1.5 text-xs tabular-nums whitespace-nowrap"
									>
										<Select.ItemText>{item.label}</Select.ItemText>
										<Select.ItemIndicator className="size-3.5">
											<CheckIcon className="size-3.5" aria-hidden="true" />
										</Select.ItemIndicator>
									</Select.Item>
								))}
							</Select.List>
						</Select.Popup>
					</Select.Positioner>
				</Select.Portal>
			</Select.Root>
		</FieldPrimitive.Root>
	);
}

function CalendarRoot({
	className,
	rootRef,
	...props
}: React.ComponentProps<CustomComponents["Root"]>) {
	return <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />;
}

function CalendarChevron({
	className,
	orientation,
	...props
}: React.ComponentProps<CustomComponents["Chevron"]>) {
	if (orientation === "left") {
		return <ChevronLeftIcon className={cn("size-4", className)} {...props} />;
	}

	if (orientation === "right") {
		return <ChevronRightIcon className={cn("size-4", className)} {...props} />;
	}

	return <ChevronDownIcon className={cn("size-4", className)} {...props} />;
}

function CalendarWeekNumber({
	children,
	...props
}: React.ComponentProps<CustomComponents["WeekNumber"]>) {
	return (
		<td {...props}>
			<div className="flex size-(--cell-size) items-center justify-center text-center">
				{children}
			</div>
		</td>
	);
}

function Calendar({
	className,
	classNames,
	showOutsideDays = true,
	captionLayout = "label",
	buttonVariant = "ghost",
	formatters,
	components,
	...props
}: React.ComponentProps<typeof DayPicker> & {
	buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}) {
	const defaultClassNames = getDefaultClassNames();

	return (
		<DayPicker
			showOutsideDays={showOutsideDays}
			className={cn(
				"p-3 [--cell-radius:var(--radius-sm)] [--cell-size:--spacing(8)] bg-background group/calendar in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent in-data-[slot=popover-popup]:bg-transparent",
				String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
				String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
				className,
			)}
			captionLayout={captionLayout}
			formatters={{
				formatMonthDropdown: (date) => date.toLocaleString("default", { month: "short" }),
				...formatters,
			}}
			classNames={{
				...classNames,
				root: cn("w-fit", defaultClassNames.root, classNames?.root),
				months: cn("flex w-full gap-4 flex-col md:flex-row relative", defaultClassNames.months, classNames?.months),
				month: cn("flex flex-col w-full gap-4", defaultClassNames.month, classNames?.month),
				nav: cn(
					"pointer-events-none flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between",
					defaultClassNames.nav,
					classNames?.nav,
				),
				button_previous: cn(
					buttonVariants({ variant: buttonVariant }),
					"pointer-events-auto size-(--cell-size) aria-disabled:opacity-50 p-0 select-none",
					defaultClassNames.button_previous,
					classNames?.button_previous,
				),
				button_next: cn(
					buttonVariants({ variant: buttonVariant }),
					"pointer-events-auto size-(--cell-size) aria-disabled:opacity-50 p-0 select-none",
					defaultClassNames.button_next,
					classNames?.button_next,
				),
				month_caption: cn(
					"flex items-center justify-center h-(--cell-size) w-full px-[calc(var(--cell-size)+0.25rem)]",
					defaultClassNames.month_caption,
					classNames?.month_caption,
				),
				dropdowns: cn(
					"relative z-10 w-full min-w-0 flex items-center text-sm font-medium justify-center h-(--cell-size) gap-1.5",
					defaultClassNames.dropdowns,
					classNames?.dropdowns,
				),
				dropdown_root: cn(
					"relative inline-flex min-w-0",
					defaultClassNames.dropdown_root,
					classNames?.dropdown_root,
				),
				dropdown: cn(defaultClassNames.dropdown, classNames?.dropdown),
				months_dropdown: cn("min-w-0", defaultClassNames.months_dropdown, classNames?.months_dropdown),
				years_dropdown: cn("shrink-0", defaultClassNames.years_dropdown, classNames?.years_dropdown),
				caption_label: cn(
					"select-none font-medium text-sm",
					defaultClassNames.caption_label,
					classNames?.caption_label,
				),
				month_grid: cn("w-full border-collapse", defaultClassNames.month_grid, classNames?.month_grid),
				weekdays: cn("flex w-full", defaultClassNames.weekdays, classNames?.weekdays),
				weekday: cn(
					"text-muted-foreground rounded flex-1 min-w-0 text-center font-normal text-[0.8rem] select-none",
					defaultClassNames.weekday,
					classNames?.weekday,
				),
				weeks: cn("w-full", defaultClassNames.weeks, classNames?.weeks),
				week: cn("flex w-full mt-2", defaultClassNames.week, classNames?.week),
				week_number_header: cn(
					"select-none w-(--cell-size)",
					defaultClassNames.week_number_header,
					classNames?.week_number_header,
				),
				week_number: cn(
					"text-[0.8rem] select-none text-muted-foreground",
					defaultClassNames.week_number,
					classNames?.week_number,
				),
				day: cn(
					"relative flex-1 min-w-0 w-full rounded-(--cell-radius) h-full p-0 text-center [&:last-child[data-selected=true]_button]:rounded-r-(--cell-radius) group/day aspect-square select-none",
					props.showWeekNumber
						? "[&:nth-child(2)[data-selected=true]_button]:rounded-l-(--cell-radius)"
						: "[&:first-child[data-selected=true]_button]:rounded-l-(--cell-radius)",
					defaultClassNames.day,
					classNames?.day,
				),
				range_start: cn(
					"rounded-l-(--cell-radius) bg-muted relative after:bg-muted after:absolute after:inset-y-0 after:w-4 after:right-0 -z-0 isolate",
					defaultClassNames.range_start,
					classNames?.range_start,
				),
				range_middle: cn("rounded-none", defaultClassNames.range_middle, classNames?.range_middle),
				range_end: cn(
					"rounded-r-(--cell-radius) bg-muted relative after:bg-muted after:absolute after:inset-y-0 after:w-4 after:left-0 -z-0 isolate",
					defaultClassNames.range_end,
					classNames?.range_end,
				),
				today: cn(
					"bg-muted text-foreground rounded-(--cell-radius) data-[selected=true]:rounded-none",
					defaultClassNames.today,
					classNames?.today,
				),
				outside: cn(
					"text-muted-foreground aria-selected:text-muted-foreground",
					defaultClassNames.outside,
					classNames?.outside,
				),
				disabled: cn(
					"text-muted-foreground opacity-50",
					defaultClassNames.disabled,
					classNames?.disabled,
				),
				hidden: cn("invisible", defaultClassNames.hidden, classNames?.hidden),
			}}
			components={{
				Root: CalendarRoot,
				Chevron: CalendarChevron,
				DayButton: CalendarDayButton,
				Dropdown: CalendarDropdown,
				WeekNumber: CalendarWeekNumber,
				...components,
			}}
			{...props}
		/>
	);
}

function CalendarDayButton({
	className,
	day,
	modifiers,
	...props
}: React.ComponentProps<typeof DayButton>) {
	const defaultClassNames = getDefaultClassNames();

	const ref = React.useRef<HTMLButtonElement>(null);
	React.useEffect(() => {
		if (modifiers.focused) ref.current?.focus();
	}, [modifiers.focused]);

	return (
		<Button
			variant="ghost"
			size="icon"
			data-day={day.date.toLocaleDateString()}
			data-outside={modifiers.outside ? "true" : undefined}
			data-selected-single={
				modifiers.selected &&
				!modifiers.range_start &&
				!modifiers.range_end &&
				!modifiers.range_middle
			}
			data-range-start={modifiers.range_start}
			data-range-end={modifiers.range_end}
			data-range-middle={modifiers.range_middle}
			className={cn(
				"data-[outside=true]:text-muted-foreground/45 data-[outside=true]:hover:text-muted-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:hover:bg-primary-hover data-[selected-single=true]:hover:text-primary-foreground data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground dark:hover:text-foreground relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) group-[.w-full]/calendar:min-w-0 flex-col gap-1 border-0 leading-none font-normal tabular-nums group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-r-(--cell-radius) data-[range-middle=true]:rounded-none data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-l-(--cell-radius) [&>span]:text-xs [&>span]:opacity-70",
				defaultClassNames.day,
				className,
			)}
			{...props}
			aria-label={props["aria-label"] ?? day.date.toLocaleDateString()}
		/>
	);
}

export { Calendar, CalendarDayButton };
