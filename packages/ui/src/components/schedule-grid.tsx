"use client"

import {
	formatScheduleMinute,
	type IsoDateString,
	type ProjectedScheduleOccurrence,
	SCHEDULE_CATEGORY_STYLE_TABLE,
	SCHEDULE_MAX_MINUTE,
	SCHEDULE_MIN_MINUTE,
	SCHEDULE_MINUTE_STEP,
	type ScheduleMinute,
	type ScheduleSpecialDay,
	type ScheduleSpecialDayKind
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
import {
	type UiSdkExportedPrimitive,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"

export const SCHEDULE_DEFAULT_START_MINUTE = 360
export const SCHEDULE_DEFAULT_END_MINUTE = 1320
export const SCHEDULE_HOUR_HEIGHT_PX = 52
export const SCHEDULE_SHORT_SPAN_THRESHOLD_MINUTES = 45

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
	readonly specialDaysByDate?:
		| ReadonlyMap<IsoDateString, ReadonlyArray<ScheduleSpecialDay>>
		| undefined
	readonly locale?: "vi" | "en" | undefined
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

export interface InternalScheduleSpan extends Span {
	readonly isDraftCreate?: boolean | undefined
	readonly isRecurring?: boolean | undefined
}

export interface ScheduleGridPrimitiveOptions {
	readonly spans?: InternalScheduleSpan[] | undefined
	readonly defaultSpans?: InternalScheduleSpan[] | undefined
	readonly tracks: string[]
	readonly minMinute: number
	readonly maxMinute: number
	readonly labelForSpan: (span: InternalScheduleSpan) => string
	readonly eventRoleDescription: string
	readonly onDrawCommit: (span: InternalScheduleSpan) => void
	readonly onMoveCommit: (span: InternalScheduleSpan) => void
	readonly onResizeCommit: (span: InternalScheduleSpan) => void
	readonly onDeleteCommit: (spanId: string) => void
	readonly onSelectSpan?: ((spanId: string) => void) | undefined
}

export interface ScheduleGridPrimitiveState {
	spans: InternalScheduleSpan[]
	draft: SpansDraft<InternalScheduleSpan> | null
	minMinute: number
	maxMinute: number
	eventRoleDescription: string
}

const DRAFT_CREATE_SPAN_PREFIX = "__schedule_draft__:"

const SPECIAL_DAY_LABEL_FIELD = {
	vi: "labelVi",
	en: "labelEn"
} as const satisfies Readonly<Record<"vi" | "en", "labelVi" | "labelEn">>

const SPECIAL_DAY_PILL_CLASSES = {
	vietnam_holiday: "bg-success text-success-foreground",
	student_milestone: "bg-success text-success-foreground",
	birthday: "bg-warning text-warning-foreground"
} as const satisfies Readonly<Record<ScheduleSpecialDayKind, string>>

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

const internalScheduleGridPrimitive = definePrimitive({
	name: "schedule-grid",
	options: {
		spans: "value",
		defaultSpans: "value",
		tracks: "list",
		minMinute: "number",
		maxMinute: "number",
		labelForSpan: "callback",
		eventRoleDescription: "string",
		onDrawCommit: "callback",
		onMoveCommit: "callback",
		onResizeCommit: "callback",
		onDeleteCommit: "callback",
		onSelectSpan: "callback"
	},
	controlled: ["spans"],
	state: (options: ScheduleGridPrimitiveOptions): ScheduleGridPrimitiveState => ({
		spans: options.spans ?? options.defaultSpans ?? [],
		draft: null,
		minMinute: options.minMinute,
		maxMinute: options.maxMinute,
		eventRoleDescription: options.eventRoleDescription
	}),
	sync: (options) => ({
		...(options.spans !== undefined ? { spans: options.spans } : {}),
		minMinute: options.minMinute,
		maxMinute: options.maxMinute,
		eventRoleDescription: options.eventRoleDescription
	}),
	api: (context) => {
		const change = createChange(context)
		const spans = createSpans<ScheduleGridPrimitiveState, InternalScheduleSpan>(
			context,
			{
				key: "spans",
				draft: "draft",
				axis: "y",
				overlap: true,
				min: () => context.store.get().minMinute,
				max: () => context.store.get().maxMinute,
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
					const prevSpan = context.store
						.get()
						.spans.find((item) => item.id === details.id)
					const commitChange = () =>
						change("spans", nextSpans, {
							reason: details.reason,
							...(details.event !== undefined ? { event: details.event } : {})
						})
					if (details.action === "draw") {
						const drawn = nextSpans.find((item) => item.id === details.id)
						if (drawn !== undefined) {
							opts.onDrawCommit(drawn)
						}
						return false
					}
					if (details.action === "delete") {
						opts.onDeleteCommit(details.id)
						if (opts.spans === undefined) {
							return commitChange()
						}
						if (prevSpan?.isRecurring === true) {
							return false
						}
						return details.reason === "move-key" ||
							details.reason === "remove-press"
							? commitChange()
							: false
					}
					const changed = nextSpans.find((item) => item.id === details.id)
					if (changed === undefined) {
						return false
					}
					if (details.action === "move") {
						opts.onMoveCommit(changed)
						if (opts.spans === undefined) {
							return commitChange()
						}
						if (prevSpan?.isRecurring === true) {
							return false
						}
						return details.reason === "move-key" ? commitChange() : false
					}
					if (details.action === "resize") {
						opts.onResizeCommit(changed)
						if (opts.spans === undefined) {
							return commitChange()
						}
						if (prevSpan?.isRecurring === true) {
							return false
						}
						return details.reason === "move-key" ? commitChange() : false
					}
					return false
				}
			}
		)

		return {
			spans,
			selectSpan: (spanId: string) => {
				context.options().onSelectSpan?.(spanId)
			}
		}
	},
	agent: {
		actions: ["selectSpan"]
	},
	slots: (slot) => ({
		root: slot({
			attrs: () => ({})
		}),
		track: slot<{ value: string }>({
			role: "group",
			props: { value: "string" },
			attrs: (_state, { key }) => ({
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
			role: (state, { api, key }) => {
				const current = api.spans.spans(state).find((item) => item.id === key)
				return current?.isDraftCreate === true ? undefined : "button"
			},
			roles: ["button"],
			focus: (state, { api, key }) => {
				const current = api.spans.spans(state).find((item) => item.id === key)
				return current?.isDraftCreate === true
					? { none: "Draft preview while pointer draws a new schedule block" }
					: "tab-stop"
			},
			props: { value: "string" },
			press: ({ api, key, store }, event) => {
				const current = api.spans
					.spans(store.get())
					.find((item) => item.id === key)
				if (current === undefined || current.isDraftCreate === true) {
					return
				}
				if (
					event?.target instanceof Element &&
					event.target.closest("[data-span-edge]") !== null
				) {
					return
				}
				event?.stopPropagation()
				api.selectSpan(key)
			},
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
				if (current.isDraftCreate === true) {
					return {
						...api.spans.spanAttrs(state, key),
						"aria-hidden": "true",
						style
					}
				}
				return {
					...api.spans.spanAttrs(state, key),
					tabindex: "0",
					"aria-roledescription": state.eventRoleDescription,
					style
				}
			},
			bind: (el, { api, key }) => api.spans.bindSpan(el, key),
			on: {
				pointerdown: (event, { api, key }) => {
					api.spans.spanPointerdown(event, key)
				},
				keydown: (event, { api, key, store }) => {
					if (api.spans.keydown(event, key)) {
						return
					}
					if (event.key === "Enter" || event.key === " ") {
						const current = api.spans
							.spans(store.get())
							.find((item) => item.id === key)
						if (current === undefined || current.isDraftCreate === true) {
							return
						}
						event.preventDefault()
						event.stopPropagation()
						api.selectSpan(key)
					}
				}
			}
		})
	})
})

export const scheduleGridPrimitive: UiSdkExportedPrimitive<
	ScheduleGridPrimitiveOptions,
	ScheduleGridPrimitiveState,
	"root" | "track" | "span"
> = internalScheduleGridPrimitive

type ScheduleGridHandle = ReturnType<
	typeof useUiSdkPrimitive<
		ScheduleGridPrimitiveOptions,
		ScheduleGridPrimitiveState,
		ReturnType<typeof internalScheduleGridPrimitive>["api"],
		typeof internalScheduleGridPrimitive.slots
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
	copy
}: {
	readonly handle: ScheduleGridHandle
	readonly span: InternalScheduleSpan
	readonly lane: { readonly lane: number; readonly lanes: number } | undefined
	readonly occurrence: ProjectedScheduleOccurrence | undefined
	readonly day: ScheduleGridDayColumn
	readonly viewMode: "week" | "day"
	readonly isSelected: boolean
	readonly copy: ScheduleGridCopy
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
				className="pointer-events-none absolute inset-x-0.5 z-20 flex flex-col justify-between overflow-hidden rounded-sm border-2 border-dashed border-primary-border bg-primary/15 px-2 py-1 text-xs font-medium text-foreground"
			>
				<span className="truncate font-semibold">{copy.draftBlockLabel}</span>
				<span className="font-mono text-[11px] tabular-nums text-muted-foreground">
					{timeRangeLabel}
				</span>
			</div>
		)
	}

	const styleSpec = SCHEDULE_CATEGORY_STYLE_TABLE[occurrence.category]
	const laneCount = lane?.lanes ?? 1
	const isShort =
		durationMinutes <= SCHEDULE_SHORT_SPAN_THRESHOLD_MINUTES ||
		(viewMode === "week" && laneCount > 1)
	const accessibleLabel = `${occurrence.title}, ${day.accessibleLabel} ${formatScheduleMinute(span.start)}–${formatScheduleMinute(span.end)}`
	const metaLine = [occurrence.teacherOrHost, occurrence.locationOrLink]
		.filter((part): part is string => part !== undefined && part.trim().length > 0)
		.join(" · ")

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
			aria-label={accessibleLabel}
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
				title={copy.resizeStartLabel}
				className="absolute inset-x-0 top-0 flex h-2.5 cursor-ns-resize items-start justify-center opacity-50 transition-opacity group-hover/span:bg-primary-border/25 group-hover/span:opacity-100 group-focus-visible/span:opacity-100 sm:opacity-0"
			>
				<span
					aria-hidden="true"
					className="mt-0.5 h-0.5 w-6 rounded-full bg-primary-border/60"
				/>
			</div>

			{isShort ? (
				<div className="flex min-w-0 items-baseline justify-between gap-1.5 leading-tight">
					<span className="truncate text-xs font-semibold">{occurrence.title}</span>
					<span className="shrink-0 font-mono text-[10px] tabular-nums text-foreground/75">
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
								className="shrink-0 rounded-sm border border-border bg-background/85 px-1 text-[10px] font-medium text-foreground/80 dark:bg-background/90"
							>
								{copy.overrideBadge}
							</span>
						) : null}
					</div>
					<span className="font-mono text-[11px] tabular-nums text-foreground/75">
						{timeRangeLabel}
					</span>
					{metaLine.length > 0 ? (
						<span className="mt-0.5 truncate text-[11px] text-foreground/75">
							{metaLine}
						</span>
					) : null}
					{viewMode === "day" &&
					occurrence.notes !== undefined &&
					occurrence.notes.trim().length > 0 ? (
						<p className="mt-1 line-clamp-2 text-[11px] leading-snug text-foreground/75">
							{occurrence.notes}
						</p>
					) : null}
				</>
			)}

			<div
				data-span-edge="end"
				title={copy.resizeEndLabel}
				className="absolute inset-x-0 bottom-0 flex h-2.5 cursor-ns-resize items-end justify-center opacity-50 transition-opacity group-hover/span:bg-primary-border/25 group-hover/span:opacity-100 group-focus-visible/span:opacity-100 sm:opacity-0"
			>
				<span
					aria-hidden="true"
					className="mb-0.5 h-0.5 w-6 rounded-full bg-primary-border/60"
				/>
			</div>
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
	copy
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
				height: `max(100%, ${totalHeightPx}px)`
			}}
			className={cn(
				"relative min-w-0 flex-1 touch-none border-l border-border bg-background select-none",
				day.isToday && "bg-primary/[0.04] dark:bg-primary/[0.08]"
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
						className="pointer-events-none absolute inset-x-0 border-t border-border/55 dark:border-border/70"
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
				/>
			))}
		</div>
	)
}

export function ScheduleGrid({
	days,
	occurrences,
	specialDaysByDate,
	locale = "vi",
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
				end: occurrence.endMinute,
				isRecurring: occurrence.isRecurring
			})),
		[occurrences]
	)

	const trackIds = React.useMemo(() => days.map((day) => day.date), [days])

	const callbacksRef = React.useRef({
		onCreateRange,
		onMoveOccurrence,
		onResizeOccurrence,
		onDeleteOccurrence,
		onSelectOccurrence,
		occurrencesByKey,
		dayByDate,
		copy
	})
	callbacksRef.current = {
		onCreateRange,
		onMoveOccurrence,
		onResizeOccurrence,
		onDeleteOccurrence,
		onSelectOccurrence,
		occurrencesByKey,
		dayByDate,
		copy
	}

	const labelForSpan = React.useCallback((span: InternalScheduleSpan): string => {
		const current = callbacksRef.current
		const occ = current.occurrencesByKey.get(span.id)
		const dayLabel = current.dayByDate.get(span.track)?.accessibleLabel ?? span.track
		const title = occ?.title ?? current.copy.draftBlockLabel
		return `${title}, ${dayLabel} ${formatScheduleMinute(span.start)}–${formatScheduleMinute(span.end)}`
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

	const handleSelectSpan = React.useCallback((spanId: string) => {
		const occ = callbacksRef.current.occurrencesByKey.get(spanId)
		if (occ === undefined) {
			return
		}
		callbacksRef.current.onSelectOccurrence(occ)
	}, [])

	const handle = useUiSdkPrimitive(internalScheduleGridPrimitive, {
		spans: primitiveSpans,
		tracks: trackIds,
		minMinute: windowBounds.minMinute,
		maxMinute: windowBounds.maxMinute,
		labelForSpan,
		eventRoleDescription: copy.eventRoleDescription,
		onDrawCommit: handleDrawCommit,
		onMoveCommit: handleMoveCommit,
		onResizeCommit: handleResizeCommit,
		onDeleteCommit: handleDeleteCommit,
		onSelectSpan: handleSelectSpan
	})

	const rootPart = useUiSdkPart(handle, "root")
	const hourCount = Math.max(
		1,
		(windowBounds.maxMinute - windowBounds.minMinute) / 60
	)
	const totalHeightPx = hourCount * SCHEDULE_HOUR_HEIGHT_PX
	const trackHeightCss = `max(100%, ${totalHeightPx}px)`
	const specialDayLabelField = SPECIAL_DAY_LABEL_FIELD[locale]
	const hasVisibleSpecialDays = React.useMemo(() => {
		if (specialDaysByDate === undefined || specialDaysByDate.size === 0) {
			return false
		}
		for (const day of days) {
			const daySpecials = specialDaysByDate.get(day.date)
			if (daySpecials !== undefined && daySpecials.length > 0) {
				return true
			}
		}
		return false
	}, [days, specialDaysByDate])

	return (
		<div
			{...rootPart.props}
			data-slot="schedule-grid"
			data-view-mode={viewMode}
			aria-label={copy.gridAriaLabel}
			className={cn(
				"flex min-h-0 flex-1 flex-col overflow-x-auto overflow-y-hidden bg-background",
				className
			)}
		>
			<div
				className={cn(
					"flex min-h-0 flex-1 flex-col",
					viewMode === "week" ? "min-w-[600px]" : "min-w-0"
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

				{hasVisibleSpecialDays ? (
					<div
						data-slot="schedule-all-day-row"
						className="flex shrink-0 border-b border-border bg-background"
					>
						<div className="w-[52px] shrink-0 bg-muted/15" aria-hidden="true" />
						<div className="flex min-w-0 flex-1">
							{days.map((day) => {
								const daySpecials = specialDaysByDate?.get(day.date) ?? []
								return (
									<div
										key={day.date}
										data-date={day.date}
										className={cn(
											"flex min-w-0 flex-1 flex-col gap-1 border-l border-border px-1.5 py-1",
											day.isToday && "bg-primary/[0.04] dark:bg-primary/[0.08]"
										)}
									>
										{daySpecials.map((specialDay) => {
											const label = specialDay[specialDayLabelField]
											return (
												<span
													key={specialDay.id}
													data-slot="schedule-special-day-pill"
													data-special-day-kind={specialDay.kind}
													title={label}
													className={cn(
														"block truncate rounded-sm px-1.5 py-0.5 text-[11px] leading-tight font-medium",
														SPECIAL_DAY_PILL_CLASSES[specialDay.kind]
													)}
												>
													{label}
												</span>
											)
										})}
									</div>
								)
							})}
						</div>
					</div>
				) : null}

				<div
					data-slot="schedule-grid-scroll"
					className="flex min-h-0 flex-1 overflow-y-auto"
				>
					<div
						data-slot="schedule-hour-gutter"
						style={{ height: trackHeightCss }}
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

					<div
						className="flex min-h-full min-w-0 flex-1"
						style={{ height: trackHeightCss }}
					>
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
							/>
						))}
					</div>
				</div>
			</div>
		</div>
	)
}
