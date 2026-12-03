"use client"

import {
	formatScheduleMinute,
	type IsoDateString,
	parseIsoDateParts,
	type ProjectedScheduleOccurrence,
	SCHEDULE_CATEGORY_STYLE_TABLE,
	type ScheduleSpecialDay
} from "@ahademy/domain"
import { Plus } from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils"
import { ScheduleSpecialDayPills } from "./schedule-special-day-pills"

export interface ScheduleMonthGridCopy {
	readonly gridAriaLabel: string
	readonly moreEventsFormat: (count: number) => string
	readonly createOnDateAria: (dateLabel: string) => string
	readonly openDayAria: (dateLabel: string) => string
}

export interface ScheduleMonthGridProps {
	readonly monthYear: number
	readonly monthIndex: number
	readonly dates: ReadonlyArray<IsoDateString>
	readonly weekdayHeaders: ReadonlyArray<string>
	readonly occurrences: ReadonlyArray<ProjectedScheduleOccurrence>
	readonly specialDaysByDate?:
		| ReadonlyMap<IsoDateString, ReadonlyArray<ScheduleSpecialDay>>
		| undefined
	readonly todayIsoDate: IsoDateString
	readonly selectedDate: IsoDateString
	readonly locale: "vi" | "en"
	readonly copy: ScheduleMonthGridCopy
	readonly onSelectDate: (date: IsoDateString) => void
	readonly onCreateOnDate: (date: IsoDateString) => void
	readonly onSelectOccurrence: (occurrence: ProjectedScheduleOccurrence) => void
	readonly className?: string | undefined
}

const INTL_LOCALE_TAG = {
	vi: "vi-VN",
	en: "en-US"
} as const satisfies Readonly<Record<"vi" | "en", string>>

function resolveGridRowsClass(dateCount: number): string {
	if (dateCount > 35) {
		return "grid-rows-6"
	}
	if (dateCount > 28) {
		return "grid-rows-5"
	}
	return "grid-rows-4"
}

export function ScheduleMonthGrid({
	monthYear,
	monthIndex,
	dates,
	weekdayHeaders,
	occurrences,
	specialDaysByDate,
	todayIsoDate,
	selectedDate,
	locale,
	copy,
	onSelectDate,
	onCreateOnDate,
	onSelectOccurrence,
	className
}: ScheduleMonthGridProps) {
	const occurrencesByDate = React.useMemo(() => {
		const grouped = new Map<IsoDateString, Array<ProjectedScheduleOccurrence>>()
		for (const occurrence of occurrences) {
			const bucket = grouped.get(occurrence.date)
			if (bucket === undefined) {
				grouped.set(occurrence.date, [occurrence])
			} else {
				bucket.push(occurrence)
			}
		}
		for (const bucket of grouped.values()) {
			bucket.sort(
				(a, b) =>
					a.startMinute - b.startMinute ||
					a.endMinute - b.endMinute ||
					a.title.localeCompare(b.title)
			)
		}
		return grouped
	}, [occurrences])

	const formatters = React.useMemo(() => {
		const tag = INTL_LOCALE_TAG[locale]
		return {
			firstOfMonth: new Intl.DateTimeFormat(tag, {
				day: "numeric",
				month: "short",
				timeZone: "UTC"
			}),
			fullDate: new Intl.DateTimeFormat(tag, {
				day: "numeric",
				month: "long",
				year: "numeric",
				timeZone: "UTC"
			})
		}
	}, [locale])

	const weekRows = React.useMemo(() => {
		const rows: Array<ReadonlyArray<IsoDateString>> = []
		for (let start = 0; start < dates.length; start += 7) {
			rows.push(dates.slice(start, start + 7))
		}
		return rows
	}, [dates])

	const rowsClass = resolveGridRowsClass(dates.length)
	const rowCount = weekRows.length
	const hasSelectedInGrid = dates.includes(selectedDate)
	const cellRefs = React.useRef<Map<IsoDateString, HTMLDivElement>>(new Map())
	const [rovingDate, setRovingDate] = React.useState<IsoDateString | null>(null)

	React.useEffect(() => {
		setRovingDate(null)
	}, [selectedDate])

	const activeRovingDate: IsoDateString | null =
		rovingDate !== null && dates.includes(rovingDate)
			? rovingDate
			: hasSelectedInGrid
				? selectedDate
				: (dates[0] ?? null)

	return (
		<div
			data-slot="schedule-month-grid"
			role="grid"
			aria-label={copy.gridAriaLabel}
			className={cn(
				"flex min-h-0 flex-1 flex-col overflow-hidden bg-background",
				className
			)}
		>
			<div
				role="row"
				data-slot="schedule-month-header"
				className="grid grid-cols-7 shrink-0 border-b border-border bg-muted/20"
			>
				{weekdayHeaders.map((header, index) => (
					<div
						key={`${header}-${index}`}
						role="columnheader"
						className={cn(
							"px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
							index > 0 && "border-l border-border"
						)}
					>
						{header}
					</div>
				))}
			</div>

			<div
				data-slot="schedule-month-body"
				className={cn("grid min-h-0 flex-1 grid-cols-7", rowsClass)}
			>
				{weekRows.map((week, rowIndex) => (
					<div key={week[0] ?? rowIndex} role="row" className="contents">
						{week.map((date, colIndex) => {
							const parts = parseIsoDateParts(date)
							const isOutside =
								parts !== null &&
								(parts.year !== monthYear || parts.month - 1 !== monthIndex)
							const isToday = date === todayIsoDate
							const isSelected = date === selectedDate
							const utcDate =
								parts !== null
									? new Date(Date.UTC(parts.year, parts.month - 1, parts.day))
									: null
							const dayLabel =
								parts !== null && utcDate !== null
									? parts.day === 1
										? formatters.firstOfMonth.format(utcDate)
										: String(parts.day)
									: date
							const fullDateLabel =
								utcDate !== null ? formatters.fullDate.format(utcDate) : date

							const daySpecials = specialDaysByDate?.get(date) ?? []
							const dayOccurrences = occurrencesByDate.get(date) ?? []
							const maxVisibleEvents = daySpecials.length > 0 ? 2 : 3
							const visibleEvents = dayOccurrences.slice(0, maxVisibleEvents)
							const hiddenCount = Math.max(
								0,
								dayOccurrences.length - visibleEvents.length
							)

							return (
								<div
									key={date}
									ref={(node) => {
										if (node !== null) {
											cellRefs.current.set(date, node)
										} else {
											cellRefs.current.delete(date)
										}
									}}
									role="gridcell"
									tabIndex={date === activeRovingDate ? 0 : -1}
									aria-selected={isSelected ? true : undefined}
									data-slot="schedule-month-cell"
									data-date={date}
									data-outside-month={isOutside ? "true" : undefined}
									data-today={isToday ? "true" : undefined}
									data-selected={isSelected ? "true" : undefined}
									onFocus={(event) => {
										if (event.target === event.currentTarget) {
											setRovingDate(date)
										}
									}}
									onClick={() => onCreateOnDate(date)}
									onKeyDown={(event) => {
										if (event.target !== event.currentTarget) {
											return
										}
										if (event.key === "Enter" || event.key === " ") {
											event.preventDefault()
											onCreateOnDate(date)
											return
										}
										const flatIndex = rowIndex * 7 + colIndex
										let targetIndex: number | null = null
										if (event.key === "ArrowRight") {
											targetIndex = Math.min(dates.length - 1, flatIndex + 1)
										} else if (event.key === "ArrowLeft") {
											targetIndex = Math.max(0, flatIndex - 1)
										} else if (event.key === "ArrowDown") {
											targetIndex =
												flatIndex + 7 < dates.length ? flatIndex + 7 : flatIndex
										} else if (event.key === "ArrowUp") {
											targetIndex = flatIndex - 7 >= 0 ? flatIndex - 7 : flatIndex
										} else if (event.key === "Home") {
											targetIndex =
												event.ctrlKey || event.metaKey ? 0 : rowIndex * 7
										} else if (event.key === "End") {
											targetIndex =
												event.ctrlKey || event.metaKey
													? dates.length - 1
													: Math.min(dates.length - 1, rowIndex * 7 + 6)
										}
										if (targetIndex !== null) {
											event.preventDefault()
											const nextDate = dates[targetIndex]
											if (nextDate !== undefined && nextDate !== date) {
												setRovingDate(nextDate)
												cellRefs.current.get(nextDate)?.focus()
											}
										}
									}}
									className={cn(
										"group/cell relative flex min-h-0 min-w-0 cursor-pointer flex-col gap-1 overflow-hidden p-1.5 text-left transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
										colIndex > 0 && "border-l border-border",
										rowIndex < rowCount - 1 && "border-b border-border",
										isOutside
											? "bg-muted/25 text-muted-foreground/75 dark:bg-muted/20"
											: "bg-background text-foreground",
										isToday && "bg-primary/[0.05] dark:bg-primary/[0.09]",
										isSelected && "ring-1 ring-inset ring-primary-border/60"
									)}
								>
									<div className="flex shrink-0 items-center justify-between gap-1">
										<button
											type="button"
											data-slot="schedule-month-day-btn"
											aria-label={copy.openDayAria(fullDateLabel)}
											onClick={(event) => {
												event.stopPropagation()
												onSelectDate(date)
											}}
											className={cn(
												"inline-flex h-6 min-w-6 max-w-full items-center justify-center whitespace-nowrap rounded-sm px-1 font-mono text-xs tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-1.5",
												isToday
													? "bg-primary font-bold text-primary-foreground hover:bg-primary-hover"
													: isOutside
														? "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
														: "font-semibold text-foreground hover:bg-muted"
											)}
										>
											{parts !== null && parts.day === 1 ? (
												<>
													<span className="sm:hidden">
														{`${parts.day}/${parts.month}`}
													</span>
													<span className="hidden sm:inline">{dayLabel}</span>
												</>
											) : (
												dayLabel
											)}
										</button>

										<button
											type="button"
											data-slot="schedule-month-create-btn"
											aria-label={copy.createOnDateAria(fullDateLabel)}
											onClick={(event) => {
												event.stopPropagation()
												onCreateOnDate(date)
											}}
											className="hidden size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-hover/cell:opacity-100 sm:inline-flex"
										>
											<Plus className="size-3" aria-hidden="true" />
										</button>
									</div>

									{daySpecials.length > 0 ? (
										<div className="flex shrink-0 flex-col gap-0.5">
											<ScheduleSpecialDayPills
												specialDays={daySpecials}
												locale={locale}
											/>
										</div>
									) : null}

									{visibleEvents.length > 0 || hiddenCount > 0 ? (
										<div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden">
											{visibleEvents.map((occurrence) => {
												const styleSpec =
													SCHEDULE_CATEGORY_STYLE_TABLE[occurrence.category]
												return (
													<button
														key={occurrence.occurrenceKey}
														type="button"
														data-slot="schedule-month-event-btn"
														data-occurrence-key={occurrence.occurrenceKey}
														data-category={occurrence.category}
														title={`${formatScheduleMinute(occurrence.startMinute)} ${occurrence.title}`}
														onClick={(event) => {
															event.stopPropagation()
															onSelectOccurrence(occurrence)
														}}
														className={cn(
															"flex w-full min-w-0 items-center gap-1 rounded-sm border px-1.5 py-0.5 text-left text-[11px] leading-tight transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
															styleSpec.tintSurfaceClass,
															styleSpec.inkClass
														)}
													>
														<span
															aria-hidden="true"
															className={cn(
																"size-1.5 shrink-0 rounded-full",
																styleSpec.dotClass
															)}
														/>
														<span className="shrink-0 font-mono text-[10px] tabular-nums text-foreground/75">
															{formatScheduleMinute(occurrence.startMinute)}
														</span>
														<span className="min-w-0 flex-1 truncate font-medium">
															{occurrence.title}
														</span>
													</button>
												)
											})}

											{hiddenCount > 0 ? (
												<button
													type="button"
													data-slot="schedule-month-more-btn"
													onClick={(event) => {
														event.stopPropagation()
														onSelectDate(date)
													}}
													className="w-fit rounded-sm px-1.5 py-0.5 text-[11px] leading-tight font-semibold text-accent-ink transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
												>
													{copy.moreEventsFormat(hiddenCount)}
												</button>
											) : null}
										</div>
									) : null}
								</div>
							)
						})}
					</div>
				))}
			</div>
		</div>
	)
}
