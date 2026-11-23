"use client";

import * as React from "react";
import { DayPicker, getDefaultClassNames, type DayButton } from "react-day-picker";

import { ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon } from "lucide-react";
import { Button, buttonVariants } from "./button";
import { cn } from "../lib/utils";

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
					"flex items-center justify-center h-(--cell-size) w-full px-(--cell-size)",
					defaultClassNames.month_caption,
					classNames?.month_caption,
				),
				dropdowns: cn(
					"relative z-10 w-full flex items-center text-sm font-medium justify-center h-(--cell-size) gap-1.5",
					defaultClassNames.dropdowns,
					classNames?.dropdowns,
				),
				dropdown_root: cn(
					"relative rounded-(--cell-radius) border border-border bg-background transition-colors hover:bg-muted/60 has-focus:border-primary-border has-focus:ring-2 has-focus:ring-ring",
					defaultClassNames.dropdown_root,
					classNames?.dropdown_root,
				),
				dropdown: cn(
					"absolute inset-0 cursor-pointer bg-popover opacity-0",
					defaultClassNames.dropdown,
					classNames?.dropdown,
				),
				caption_label: cn(
					"select-none font-medium",
					captionLayout === "label"
						? "text-sm"
						: "flex h-(--cell-size) items-center gap-1 rounded-(--cell-radius) pr-1.5 pl-2 text-xs font-semibold text-foreground [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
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
				Root: ({ className, rootRef, ...props }) => {
					return <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />;
				},
				Chevron: ({ className, orientation, ...props }) => {
					if (orientation === "left") {
						return <ChevronLeftIcon className={cn("size-4", className)} {...props} />;
					}

					if (orientation === "right") {
						return <ChevronRightIcon className={cn("size-4", className)} {...props} />;
					}

					return <ChevronDownIcon className={cn("size-4", className)} {...props} />;
				},
				DayButton: CalendarDayButton,
				WeekNumber: ({ children, ...props }) => {
					return (
						<td {...props}>
							<div className="flex size-(--cell-size) items-center justify-center text-center">
								{children}
							</div>
						</td>
					);
				},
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
