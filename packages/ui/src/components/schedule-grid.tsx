"use client"

import {
	formatScheduleMinute,
	type IsoDateString,
	type ProjectedScheduleOccurrence,
	SCHEDULE_MAX_MINUTE,
	SCHEDULE_MIN_MINUTE,
	SCHEDULE_MINUTE_STEP,
	type ScheduleBlockCategory,
	type ScheduleCategoryStyleSpec,
	type ScheduleMinute
} from "@ahademy/domain"
import {
	createChange,
	createSpans,
	definePrimitive,
	type Span,
	type SpansDraft,
	stackSpans
} from "@ui-sdk/core"
import * as React from "react"
import { cn } from "../lib/utils"
import { useUiSdkPart, useUiSdkPrimitive } from "./ui-sdk-primitive"

export const SCHEDULE_DEFAULT_START_MINUTE = 360
export const SCHEDULE_DEFAULT_END_MINUTE = 1320
export const SCHEDULE_HOUR_HEIGHT_PX = 52
export const SCHEDULE_SHORT_SPAN_THRESHOLD_MINUTES = 45

/**
 * Concrete Tailwind utility classes for schedule categories kept inside
 * `packages/ui/src` so Tailwind v4 (`@source "../../ui/src"`) always emits
 * every dot, border, surface tint, and badge class into the stylesheet.
 */
export const SCHEDULE_CATEGORY_STYLE_CLASSES: Readonly<
	Record<ScheduleBlockCategory, ScheduleCategoryStyleSpec>
> = {
	school_class: {
		category: "school_class",
		hueToken: "primary",
		accentBorderClass: "border-l-primary-border",
		tintSurfaceClass: "bg-primary/12 border-primary-border/60",
		dotClass: "bg-primary",
		badgeClass: "bg-primary/15 text-primary-border border-primary-border/50",
		inkClass: "text-foreground"
	},
	extra_class: {
		category: "extra_class",
		hueToken: "warning",
		accentBorderClass: "border-l-warning-border",
		tintSurfaceClass: "bg-warning/15 border-warning-border/60",
		dotClass: "bg-warning",
		badgeClass:
			"bg-warning/15 text-warning-foreground border-warning-border/50",
		inkClass: "text-foreground"
	},
	meeting: {
		category: "meeting",
		hueToken: "violet",
		accentBorderClass: "border-l-violet-600",
		tintSurfaceClass: "bg-violet-500/12 border-violet-600/50",
		dotClass: "bg-violet-600",
		badgeClass: "bg-violet-500/15 text-violet-700 border-violet-600/40",
		inkClass: "text-foreground"
	},
	study_block: {
		category: "study_block",
		hueToken: "success",
		accentBorderClass: "border-l-success-border",
		tintSurfaceClass: "bg-success/12 border-success-border/60",
		dotClass: "bg-success",
		badgeClass:
			"bg-success/15 text-success-foreground border-success-border/50",
		inkClass: "text-foreground"
	},
	exam_deadline: {
		category: "exam_deadline",
		hueToken: "destructive",
		accentBorderClass: "border-l-destructive-border",
		tintSurfaceClass: "bg-destructive/15 border-destructive-border/60",
		dotClass: "bg-destructive-border",
		badgeClass:
			"bg-destructive/15 text-destructive-foreground border-destructive-border/50",
		inkClass: "text-foreground"
	}
}

export interface ScheduleGridDayColumn {
	readonly date: IsoDateString
	readonly weekdayShort: string
	readonly dayNumber: string
	readonly accessibleLabel: string
	readonly isToday?: boolean | undefined
}

export interface ScheduleGridCopy {
	readonly gridAriaLabel: string
	readonly eventRoleDescription: string
	readonly resizeStartLabel: string
	readonly resizeEndLabel: string
	readonly draftBlockLabel: string
	readonly recurringBadge: string
	readonly overrideBadge: string
}

export interface ScheduleGridProps {
	readonly days: ReadonlyArray<ScheduleGridDayColumn>
	readonly occurrences: ReadonlyArray<ProjectedScheduleOccurrence>
	readonly viewMode: "week" | "day"
	readonly currentDate?: IsoDateString | undefined
	readonly currentMinute?: number | undefined
	readonly selectedOccurrenceKey?: string | null | undefined
	readonly copy: ScheduleGridCopy
	readonly onCreateRange: (payload: {
		readonly date: IsoDateString
		readonly startMinute: ScheduleMinute
		readonly endMinute: ScheduleMinute
	}) => void
	readonly onMoveOccurrence: (payload: {
		readonly occurrence: ProjectedScheduleOccurrence
		readonly targetDate: IsoDateString
		readonly targetStartMinute: ScheduleMinute
		readonly targetEndMinute: ScheduleMinute
	}) => void
	readonly onResizeOccurrence: (payload: {
		readonly occurrence: ProjectedScheduleOccurrence
		readonly targetStartMinute: ScheduleMinute
		readonly targetEndMinute: ScheduleMinute
	}) => void
	readonly onDeleteOccurrence?:
		| ((occurrence: ProjectedScheduleOccurrence) => void)
		| undefined
	readonly onSelectOccurrence: (occurrence: ProjectedScheduleOccurrence) => void
	readonly className?: string | undefined
}

interface InternalScheduleSpan extends Span {
	readonly isDraftCreate?: boolean | undefined
}

interface ScheduleGridPrimitiveOptions {
	readonly spans: InternalScheduleSpan[]
	readonly tracks: string[]
	readonly minMinute: number
	readonly maxMinute: number
	readonly labelForSpan: (span: InternalScheduleSpan) => string
	readonly eventRoleDescription: string
	readonly onDrawCommit: (span: InternalScheduleSpan) => void
	readonly onMoveCommit: (span: InternalScheduleSpan) => void
	readonly onResizeCommit: (span: InternalScheduleSpan) => void
	readonly onDeleteCommit: (spanId: string) => void
}

interface ScheduleGridPrimitiveState {
	spans: InternalScheduleSpan[]
	draft: SpansDraft<InternalScheduleSpan> | null
	selectedSpanId: string | null
}

const DRAFT_CREATE_SPAN_PREFIX = "__schedule_draft__:"

export function computeScheduleGridWindow(
	occurrences: ReadonlyArray<
		Pick<ProjectedScheduleOccurrence, "startMinute" | "endMinute">
	>,
	defaultStartMinute = SCHEDULE_DEFAULT_START_MINUTE,
	defaultEndMinute = SCHEDULE_DEFAULT_END_MINUTE
): {
	readonly minMinute: number
	readonly maxMinute: number
	readonly hours: ReadonlyArray<number>
} {
	let minMinute = defaultStartMinute
	let maxMinute = defaultEndMinute

	for (const occurrence of occurrences) {
		if (occurrence.startMinute < minMinute) {
			minMinute = Math.max(
				SCHEDULE_MIN_MINUTE,
				Math.floor(occurrence.startMinute / 60) * 60
			)
		}
		if (occurrence.endMinute > maxMinute) {
			maxMinute = Math.min(
				SCHEDULE_MAX_MINUTE,
				Math.ceil(occurrence.endMinute / 60) * 60
			)
		}
	}

	const hours: Array<number> = []
	for (let minute = minMinute; minute <= maxMinute; minute += 60) {
		hours.push(minute)
	}

	return {
		minMinute,
		maxMinute,
		hours
	}
}

const clampScheduleMinute = (value: number): ScheduleMinute => {
	const snapped = Math.round(value / SCHEDULE_MINUTE_STEP) * SCHEDULE_MINUTE_STEP
	return Math.max(SCHEDULE_MIN_MINUTE, Math.min(SCHEDULE_MAX_MINUTE, snapped))
}

let draftSpanSequence = 0

const scheduleGridPrimitive = definePrimitive({
	name: "schedule-grid",
	options: {
		spans: "value",
		tracks: "list",
		minMinute: "number",
		maxMinute: "number",
		labelForSpan: "callback",
		eventRoleDescription: "string",
		onDrawCommit: "callback",
		onMoveCommit: "callback",
		onResizeCommit: "callback",
		onDeleteCommit: "callback"
	},
	controlled: ["spans"],
	state: (options: ScheduleGridPrimitiveOptions): ScheduleGridPrimitiveState => ({
		spans: options.spans,
		draft: null,
		selectedSpanId: null
	}),
	sync: (options) => ({ spans: options.spans }),
	api: (context) => {
		const change = createChange(context)
		const spans = createSpans<ScheduleGridPrimitiveState, InternalScheduleSpan>(
			context,
			{
				key: "spans",
				draft: "draft",
				axis: "y",
				overlap: true,
				min: () => context.options().minMinute,
				max: () => context.options().maxMinute,
				step: () => SCHEDULE_MINUTE_STEP,
				minSize: () => SCHEDULE_MINUTE_STEP,
				tracks: () => context.options().tracks,
				create: (span) => {
					draftSpanSequence += 1
					return {
						...span,
						id: `${DRAFT_CREATE_SPAN_PREFIX}${draftSpanSequence}`,
						isDraftCreate: true
					}
				},
				label: (span) => context.options().labelForSpan(span),
				set: (nextSpans, details) => {
					const opts = context.options()
					if (details.action === "draw") {
						const drawn = nextSpans.find((item) => item.id === details.id)
						if (drawn !== undefined) {
							opts.onDrawCommit(drawn)
						}
						return false
					}
					if (details.action === "delete") {
						opts.onDeleteCommit(details.id)
						return false
					}
					const changed = nextSpans.find((item) => item.id === details.id)
					if (changed === undefined) {
						return false
					}
					if (details.action === "move") {
						opts.onMoveCommit(changed)
					} else if (details.action === "resize") {
						opts.onResizeCommit(changed)
					}
					return false
				}
			}
		)

		return {
			spans,
			selectSpan: (spanId: string | null, event?: Event) =>
				change("selectedSpanId", spanId, {
					reason: "span-select",
					...(event !== undefined ? { event } : {})
				})
		}
	},
	slots: (slot) => ({
		root: slot({
			attrs: () => ({})
		}),
		track: slot<{ value: string }>({
			props: { value: "string" },
			attrs: (_state, { key }) => ({
				role: "group",
				"data-track-date": key
			}),
			bind: (el, { api, key }) => api.spans.bindTrack(el, key),
			on: {
				pointerdown: (event, { api, key }) => {
					api.spans.trackPointerdown(event, key)
				}
			}
		}),
		span: slot<{ value: string }>({
			props: { value: "string" },
			attrs: (state, { api, key }) => {
				const allSpans = api.spans.spans(state)
				const current = allSpans.find((item) => item.id === key)
				if (current === undefined) {
					return api.spans.spanAttrs(state, key)
				}
				const trackSpans = api.spans.spansOn(state, current.track)
				const lanes = stackSpans(trackSpans)
				const lane = lanes.get(current.id)
				const style = api.spans.spanStyle(current, lane)
				return {
					...api.spans.spanAttrs(state, key),
					role: "button",
					tabindex: "0",
					"aria-roledescription": "event",
					style
				}
			},
			bind: (el, { api, key }) => api.spans.bindSpan(el, key),
			on: {
				pointerdown: (event, { api, key }) => {
					api.spans.spanPointerdown(event, key)
				},
				keydown: (event, { api, key }) => {
					api.spans.keydown(event, key)
				}
			}
		})
	})
})

type ScheduleGridHandle = ReturnType<
	typeof useUiSdkPrimitive<
		ScheduleGridPrimitiveOptions,
		ScheduleGridPrimitiveState,
		ReturnType<typeof scheduleGridPrimitive>["api"],
		typeof scheduleGridPrimitive.slots
	>
>

function ScheduleGridSpanItem({
	handle,
	span,
	lane,
	occurrence,
	day,
	viewMode,
	isSelected,
	copy,
	onSelectOccurrence
}: {
	readonly handle: ScheduleGridHandle
	readonly span: InternalScheduleSpan
	readonly lane: { readonly lane: number; readonly lanes: number } | undefined
	readonly occurrence: ProjectedScheduleOccurrence | undefined
	readonly day: ScheduleGridDayColumn
	readonly viewMode: "week" | "day"
	readonly isSelected: boolean
	readonly copy: ScheduleGridCopy
	readonly onSelectOccurrence: (occurrence: ProjectedScheduleOccurrence) => void
}) {
	const spanPart = useUiSdkPart(handle, "span", { value: span.id })
	const durationMinutes = span.end - span.start
	const timeRangeLabel = `${formatScheduleMinute(span.start)}–${formatScheduleMinute(span.end)}`
	const isDraft = span.isDraftCreate === true || occurrence === undefined

	if (isDraft) {
		return (
			<div
				{...spanPart.props}
				data-slot="schedule-draft-block"
				aria-label={`${copy.draftBlockLabel}, ${day.accessibleLabel} ${timeRangeLabel}`}
				className="pointer-events-none absolute inset-x-0.5 z-20 flex flex-col justify-between overflow-hidden rounded-sm border-2 border-dashed border-primary-border bg-primary/15 px-2 py-1 text-xs font-medium text-foreground"
			>
				<span className="truncate font-semibold">{copy.draftBlockLabel}</span>
				<span className="font-mono text-[11px] tabular-nums text-muted-foreground">
					{timeRangeLabel}
				</span>
			</div>
		)
	}

	const styleSpec = SCHEDULE_CATEGORY_STYLE_CLASSES[occurrence.category]
	const laneCount = lane?.lanes ?? 1
	const isShort =
		durationMinutes <= SCHEDULE_SHORT_SPAN_THRESHOLD_MINUTES ||
		(viewMode === "week" && laneCount > 1)
	const accessibleLabel = `${occurrence.title}, ${day.accessibleLabel} ${formatScheduleMinute(span.start)} to ${formatScheduleMinute(span.end)}`
	const metaLine = [occurrence.teacherOrHost, occurrence.locationOrLink]
		.filter((part): part is string => part !== undefined && part.trim().length > 0)
		.join(" · ")

	const coreKeyDown =
		typeof spanPart.props.onKeyDown === "function"
			? spanPart.props.onKeyDown
			: undefined

	return (
		<div
			{...spanPart.props}
			data-slot="schedule-span"
			data-occurrence-key={occurrence.occurrenceKey}
			data-category={occurrence.category}
			data-recurring={occurrence.isRecurring ? "true" : "false"}
			data-override={occurrence.isOverride ? "true" : "false"}
			data-lane={String(lane?.lane ?? 0)}
			data-lanes={String(laneCount)}
			data-short={isShort ? "" : undefined}
			data-selected={isSelected ? "true" : undefined}
			aria-roledescription={copy.eventRoleDescription}
			aria-label={accessibleLabel}
			onClick={(event) => {
				event.stopPropagation()
				const target = event.target
				if (
					target instanceof HTMLElement &&
					target.closest("[data-span-edge]") !== null
				) {
					return
				}
				handle.api.selectSpan(occurrence.occurrenceKey, event.nativeEvent)
				onSelectOccurrence(occurrence)
			}}
			onKeyDown={(event) => {
				coreKeyDown?.(event)
				if (event.defaultPrevented) {
					return
				}
				if (event.key === "Enter" || event.key === " ") {
					event.preventDefault()
					handle.api.selectSpan(occurrence.occurrenceKey, event.nativeEvent)
					onSelectOccurrence(occurrence)
				}
			}}
			className={cn(
				"group/span absolute z-10 flex cursor-grab flex-col overflow-hidden rounded-sm border border-l-4 px-2 py-1 text-left transition-colors select-none outline-none active:cursor-grabbing",
				"focus-visible:z-30 focus-visible:ring-2 focus-visible:ring-primary-border",
				"data-[dragging]:z-30 data-[dragging]:opacity-90 data-[dragging]:elevate",
				"data-[resizing]:z-30 data-[resizing]:ring-2 data-[resizing]:ring-primary-border",
				styleSpec.tintSurfaceClass,
				styleSpec.accentBorderClass,
				styleSpec.inkClass,
				isSelected && "z-20 ring-2 ring-primary-border"
			)}
		>
			<div
				data-span-edge="start"
				aria-label={copy.resizeStartLabel}
				className="absolute inset-x-0 top-0 h-1.5 cursor-ns-resize opacity-0 transition-opacity group-hover/span:bg-primary-border/35 group-hover/span:opacity-100"
			/>

			{isShort ? (
				<div className="flex min-w-0 items-baseline justify-between gap-1.5 leading-tight">
					<span className="truncate text-xs font-semibold">{occurrence.title}</span>
					<span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground">
						{formatScheduleMinute(span.start)}
					</span>
				</div>
			) : (
				<>
					<div className="flex min-w-0 items-start justify-between gap-1 leading-snug">
						<span className="truncate text-xs font-semibold">
							{occurrence.title}
						</span>
						{occurrence.isOverride ? (
							<span
								data-slot="schedule-override-indicator"
								className="shrink-0 rounded-sm border border-border bg-background/80 px-1 text-[10px] font-medium text-muted-foreground"
							>
								{copy.overrideBadge}
							</span>
						) : null}
					</div>
					<span className="font-mono text-[11px] tabular-nums text-muted-foreground">
						{timeRangeLabel}
					</span>
					{metaLine.length > 0 ? (
						<span className="mt-0.5 truncate text-[11px] text-muted-foreground">
							{metaLine}
						</span>
					) : null}
					{viewMode === "day" &&
					occurrence.notes !== undefined &&
					occurrence.notes.trim().length > 0 ? (
						<p className="mt-1 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
							{occurrence.notes}
						</p>
					) : null}
				</>
			)}

			<div
				data-span-edge="end"
				aria-label={copy.resizeEndLabel}
				className="absolute inset-x-0 bottom-0 h-1.5 cursor-ns-resize opacity-0 transition-opacity group-hover/span:bg-primary-border/35 group-hover/span:opacity-100"
			/>
		</div>
	)
}

function ScheduleGridDayTrack({
	handle,
	day,
	hours,
	minMinute,
	maxMinute,
	totalHeightPx,
	occurrencesByKey,
	viewMode,
	currentDate,
	currentMinute,
	selectedOccurrenceKey,
	copy,
	onSelectOccurrence
}: {
	readonly handle: ScheduleGridHandle
	readonly day: ScheduleGridDayColumn
	readonly hours: ReadonlyArray<number>
	readonly minMinute: number
	readonly maxMinute: number
	readonly totalHeightPx: number
	readonly occurrencesByKey: ReadonlyMap<string, ProjectedScheduleOccurrence>
	readonly viewMode: "week" | "day"
	readonly currentDate?: IsoDateString | undefined
	readonly currentMinute?: number | undefined
	readonly selectedOccurrenceKey?: string | null | undefined
	readonly copy: ScheduleGridCopy
	readonly onSelectOccurrence: (occurrence: ProjectedScheduleOccurrence) => void
}) {
	const trackPart = useUiSdkPart(handle, "track", { value: day.date })
	const trackSpans = handle.api.spans.spansOn(handle.state, day.date)
	const lanes = React.useMemo(() => stackSpans(trackSpans), [trackSpans])

	const showCurrentTime =
		currentDate === day.date &&
		currentMinute !== undefined &&
		currentMinute >= minMinute &&
		currentMinute <= maxMinute
	const currentTimePercent = showCurrentTime
		? ((currentMinute - minMinute) / Math.max(1, maxMinute - minMinute)) * 100
		: 0

	return (
		<div
			{...trackPart.props}
			data-slot="schedule-day-track"
			data-date={day.date}
			aria-label={day.accessibleLabel}
			style={{
				...(trackPart.props.style ?? {}),
				height: `${totalHeightPx}px`
			}}
			className={cn(
				"relative min-w-0 flex-1 touch-none border-l border-border bg-background select-none",
				day.isToday && "bg-primary/[0.03]"
			)}
		>
			{hours.slice(0, -1).map((hourMinute) => {
				const topPercent =
					((hourMinute - minMinute) / Math.max(1, maxMinute - minMinute)) * 100
				return (
					<div
						key={hourMinute}
						aria-hidden="true"
						style={{ top: `${topPercent}%` }}
						className="pointer-events-none absolute inset-x-0 border-t border-border/60"
					/>
				)
			})}

			{showCurrentTime ? (
				<div
					data-slot="schedule-current-time-line"
					aria-hidden="true"
					style={{ top: `${currentTimePercent}%` }}
					className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
				>
					<span className="-ml-1 size-2 rounded-full bg-destructive" />
					<span className="h-[2px] flex-1 bg-destructive" />
				</div>
			) : null}

			{trackSpans.map((span) => (
				<ScheduleGridSpanItem
					key={span.id}
					handle={handle}
					span={span}
					lane={lanes.get(span.id)}
					occurrence={occurrencesByKey.get(span.id)}
					day={day}
					viewMode={viewMode}
					isSelected={selectedOccurrenceKey === span.id}
					copy={copy}
					onSelectOccurrence={onSelectOccurrence}
				/>
			))}
		</div>
	)
}

export function ScheduleGrid({
	days,
	occurrences,
	viewMode,
	currentDate,
	currentMinute,
	selectedOccurrenceKey,
	copy,
	onCreateRange,
	onMoveOccurrence,
	onResizeOccurrence,
	onDeleteOccurrence,
	onSelectOccurrence,
	className
}: ScheduleGridProps) {
	const windowBounds = React.useMemo(
		() => computeScheduleGridWindow(occurrences),
		[occurrences]
	)
	const occurrencesByKey = React.useMemo(() => {
		const map = new Map<string, ProjectedScheduleOccurrence>()
		for (const occurrence of occurrences) {
			map.set(occurrence.occurrenceKey, occurrence)
		}
		return map
	}, [occurrences])

	const dayByDate = React.useMemo(() => {
		const map = new Map<string, ScheduleGridDayColumn>()
		for (const day of days) {
			map.set(day.date, day)
		}
		return map
	}, [days])

	const primitiveSpans = React.useMemo<InternalScheduleSpan[]>(
		() =>
			occurrences.map((occurrence) => ({
				id: occurrence.occurrenceKey,
				track: occurrence.date,
				start: occurrence.startMinute,
				end: occurrence.endMinute
			})),
		[occurrences]
	)

	const trackIds = React.useMemo(() => days.map((day) => day.date), [days])

	const callbacksRef = React.useRef({
		onCreateRange,
		onMoveOccurrence,
		onResizeOccurrence,
		onDeleteOccurrence,
		occurrencesByKey,
		dayByDate,
		copy
	})
	callbacksRef.current = {
		onCreateRange,
		onMoveOccurrence,
		onResizeOccurrence,
		onDeleteOccurrence,
		occurrencesByKey,
		dayByDate,
		copy
	}

	const labelForSpan = React.useCallback((span: InternalScheduleSpan): string => {
		const current = callbacksRef.current
		const occ = current.occurrencesByKey.get(span.id)
		const dayLabel = current.dayByDate.get(span.track)?.accessibleLabel ?? span.track
		const title = occ?.title ?? current.copy.draftBlockLabel
		return `${title}, ${dayLabel} ${formatScheduleMinute(span.start)} to ${formatScheduleMinute(span.end)}`
	}, [])

	const handleDrawCommit = React.useCallback((span: InternalScheduleSpan) => {
		const targetDay = callbacksRef.current.dayByDate.get(span.track)
		if (targetDay === undefined) {
			return
		}
		const startMinute = clampScheduleMinute(span.start)
		const endMinute = clampScheduleMinute(
			Math.max(span.end, startMinute + SCHEDULE_MINUTE_STEP)
		)
		if (endMinute <= startMinute) {
			return
		}
		callbacksRef.current.onCreateRange({
			date: targetDay.date,
			startMinute,
			endMinute
		})
	}, [])

	const handleMoveCommit = React.useCallback((span: InternalScheduleSpan) => {
		const occ = callbacksRef.current.occurrencesByKey.get(span.id)
		const targetDay = callbacksRef.current.dayByDate.get(span.track)
		if (occ === undefined || targetDay === undefined) {
			return
		}
		const targetStartMinute = clampScheduleMinute(span.start)
		const targetEndMinute = clampScheduleMinute(
			Math.max(span.end, targetStartMinute + SCHEDULE_MINUTE_STEP)
		)
		if (targetEndMinute <= targetStartMinute) {
			return
		}
		callbacksRef.current.onMoveOccurrence({
			occurrence: occ,
			targetDate: targetDay.date,
			targetStartMinute,
			targetEndMinute
		})
	}, [])

	const handleResizeCommit = React.useCallback((span: InternalScheduleSpan) => {
		const occ = callbacksRef.current.occurrencesByKey.get(span.id)
		if (occ === undefined) {
			return
		}
		const targetStartMinute = clampScheduleMinute(span.start)
		const targetEndMinute = clampScheduleMinute(
			Math.max(span.end, targetStartMinute + SCHEDULE_MINUTE_STEP)
		)
		if (targetEndMinute <= targetStartMinute) {
			return
		}
		callbacksRef.current.onResizeOccurrence({
			occurrence: occ,
			targetStartMinute,
			targetEndMinute
		})
	}, [])

	const handleDeleteCommit = React.useCallback((spanId: string) => {
		const occ = callbacksRef.current.occurrencesByKey.get(spanId)
		if (occ === undefined) {
			return
		}
		callbacksRef.current.onDeleteOccurrence?.(occ)
	}, [])

	const handle = useUiSdkPrimitive(scheduleGridPrimitive, {
		spans: primitiveSpans,
		tracks: trackIds,
		minMinute: windowBounds.minMinute,
		maxMinute: windowBounds.maxMinute,
		labelForSpan,
		eventRoleDescription: copy.eventRoleDescription,
		onDrawCommit: handleDrawCommit,
		onMoveCommit: handleMoveCommit,
		onResizeCommit: handleResizeCommit,
		onDeleteCommit: handleDeleteCommit
	})

	const rootPart = useUiSdkPart(handle, "root")
	const hourCount = Math.max(
		1,
		(windowBounds.maxMinute - windowBounds.minMinute) / 60
	)
	const totalHeightPx = hourCount * SCHEDULE_HOUR_HEIGHT_PX

	return (
		<div
			{...rootPart.props}
			data-slot="schedule-grid"
			data-view-mode={viewMode}
			aria-label={copy.gridAriaLabel}
			className={cn(
				"flex min-h-0 flex-1 flex-col overflow-hidden bg-background",
				className
			)}
		>
			<div
				data-slot="schedule-grid-header"
				className="flex shrink-0 border-b-2 border-border bg-muted/30"
			>
				<div className="w-[52px] shrink-0" aria-hidden="true" />
				<div className="flex min-w-0 flex-1">
					{days.map((day) => (
						<div
							key={day.date}
							data-slot="schedule-day-header"
							data-date={day.date}
							data-today={day.isToday ? "true" : undefined}
							className={cn(
								"flex min-w-0 flex-1 items-center justify-center gap-1.5 border-l border-border px-2 py-2.5 text-xs font-medium",
								day.isToday
									? "bg-primary/10 text-foreground"
									: "text-muted-foreground"
							)}
						>
							<span className="uppercase tracking-wider">{day.weekdayShort}</span>
							<span
								className={cn(
									"inline-flex min-w-6 items-center justify-center rounded-sm px-1.5 py-0.5 font-mono text-xs tabular-nums",
									day.isToday
										? "bg-primary font-bold text-primary-foreground"
										: "font-semibold text-foreground"
								)}
							>
								{day.dayNumber}
							</span>
						</div>
					))}
				</div>
			</div>

			<div
				data-slot="schedule-grid-scroll"
				className="flex min-h-0 flex-1 overflow-y-auto"
			>
				<div
					data-slot="schedule-hour-gutter"
					style={{ height: `${totalHeightPx}px` }}
					className="relative w-[52px] shrink-0 bg-muted/15"
					aria-hidden="true"
				>
					{windowBounds.hours.slice(0, -1).map((hourMinute) => {
						const topPercent =
							((hourMinute - windowBounds.minMinute) /
								Math.max(1, windowBounds.maxMinute - windowBounds.minMinute)) *
							100
						return (
							<span
								key={hourMinute}
								style={{ top: `${topPercent}%` }}
								className="absolute right-2 -translate-y-1/2 font-mono text-[11px] tabular-nums text-muted-foreground first:translate-y-0.5"
							>
								{formatScheduleMinute(hourMinute)}
							</span>
						)
					})}
				</div>

				<div className="flex min-w-0 flex-1">
					{days.map((day) => (
						<ScheduleGridDayTrack
							key={day.date}
							handle={handle}
							day={day}
							hours={windowBounds.hours}
							minMinute={windowBounds.minMinute}
							maxMinute={windowBounds.maxMinute}
							totalHeightPx={totalHeightPx}
							occurrencesByKey={occurrencesByKey}
							viewMode={viewMode}
							currentDate={currentDate}
							currentMinute={currentMinute}
							selectedOccurrenceKey={selectedOccurrenceKey}
							copy={copy}
							onSelectOccurrence={onSelectOccurrence}
						/>
					))}
				</div>
			</div>
		</div>
	)
}
