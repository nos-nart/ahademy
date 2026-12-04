import {
	addDaysIsoDate,
	ALL_ISO_WEEKDAYS,
	ALL_SCHEDULE_BLOCK_CATEGORIES,
	computeCategoryWeeklyMinutes,
	DEFAULT_SCHEDULE_ANCHOR_DATE,
	formatScheduleMinute,
	getIsoWeekdayForDate,
	getMondayOfWeekIsoDate,
	getMonthGridRange,
	groupSpecialDaysByDate,
	type IsoDateString,
	parseIsoDateParts,
	type PendingRecurringScopeAction,
	projectScheduleRange,
	resolveSpecialDaysInRange,
	SCHEDULE_CATEGORY_STYLE_TABLE,
	type ScheduleBlockCategory,
	type ScheduleEditorDialogState,
	type ScheduleEntry,
	type ScheduleOverride,
	type ScheduleRecurringScopeChoice,
	type ScheduleSyncStatus,
	type ScheduleViewMode,
	selectUpcomingOccurrences,
	StudentScheduleEvents,
	UserId
} from "@ahademy/domain"
import {
	Badge,
	Button,
	ButtonGroup,
	Calendar,
	Checkbox,
	DatePicker,
	ScheduleGrid,
	type ScheduleGridCopy,
	type ScheduleGridDayColumn,
	ScheduleMonthGrid,
	type ScheduleMonthGridCopy,
	UiDrawer
} from "@ahademy/ui"
import { useAtom, useAtomMount, useAtomSet, useAtomValue } from "@effect/atom-react"
import { useMachineResult } from "@typeonce/effect-machine-react"
import { AsyncResult, Atom } from "effect/reactivity"
import {
	ChevronLeft,
	ChevronRight,
	Home,
	PanelLeftOpen,
	Plus,
	Redo2,
	RefreshCw,
	Undo2
} from "lucide-react"
import { useMemo } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import {
	StudentScheduleMachineAtom,
	type StudentScheduleMachineBridge
} from "../../shared/atom-runtime"
import {
	createLocalizedCalendarConfig,
	INTL_LOCALE_BY_LOCALE,
	isoDateToLocalDate,
	localDateToIsoDate,
	resolveCalendarYearRangeBounds
} from "../../shared/calendar-locale"
import { RecurringScopeDialog } from "./RecurringScopeDialog"
import {
	ScheduleEntryDialog,
	type ScheduleEntryFormSubmission
} from "./ScheduleEntryDialog"

export interface StudentScheduleWorkspaceProps {
	readonly signedInUserId?: UserId | null | undefined
	readonly userBirthDate?: IsoDateString | undefined
	readonly userDisplayName?: string | undefined
	readonly onUpdateBirthDate?:
		| ((birthDate: IsoDateString | undefined) => void)
		| undefined
	readonly onBackToLearn: () => void
	readonly machineAtom?: StudentScheduleMachineBridge | undefined
	readonly todayIsoDate?: IsoDateString | undefined
	readonly currentMinute?: number | undefined
	readonly initialAnchorDate?: IsoDateString | undefined
}

const initializedAnchorMachines = new WeakSet<object>()
const EMPTY_SCHEDULE_ENTRIES: ReadonlyArray<ScheduleEntry> = []
const EMPTY_SCHEDULE_OVERRIDES: ReadonlyArray<ScheduleOverride> = []

const createPeriodHeadingFormatters = (intlLocale: string) => ({
	monthYear: new Intl.DateTimeFormat(intlLocale, {
		month: "long",
		year: "numeric"
	}),
	dayFull: new Intl.DateTimeFormat(intlLocale, {
		weekday: "long",
		day: "numeric",
		month: "long",
		year: "numeric"
	}),
	weekStart: new Intl.DateTimeFormat(intlLocale, {
		day: "numeric",
		month: "short"
	}),
	weekEnd: new Intl.DateTimeFormat(intlLocale, {
		day: "numeric",
		month: "short",
		year: "numeric"
	})
})

const PERIOD_HEADING_FORMATTERS_BY_LOCALE = {
	vi: createPeriodHeadingFormatters(INTL_LOCALE_BY_LOCALE.vi),
	en: createPeriodHeadingFormatters(INTL_LOCALE_BY_LOCALE.en)
} as const satisfies Readonly<
	Record<AhademyLocale, ReturnType<typeof createPeriodHeadingFormatters>>
>

interface LiveLocalClock {
	readonly today: IsoDateString
	readonly currentMinute: number
}

function readLiveLocalClock(): LiveLocalClock {
	const now = new Date()
	return {
		today: localDateToIsoDate(now),
		currentMinute: now.getHours() * 60 + now.getMinutes()
	}
}

function formatCategoryHours(
	totalMinutes: number,
	hoursFormat: (hours: string) => string
): string {
	const rawHours = totalMinutes / 60
	const rounded = Math.round(rawHours * 10) / 10
	const formatted = Number.isInteger(rounded)
		? String(rounded)
		: rounded.toFixed(1)
	return hoursFormat(formatted)
}

function capitalizeFirstLetter(text: string, intlLocale: string): string {
	if (text.length === 0) {
		return text
	}
	return text.charAt(0).toLocaleUpperCase(intlLocale) + text.slice(1)
}

function formatPeriodHeading(
	viewMode: ScheduleViewMode,
	anchorDate: IsoDateString,
	weekSpan: 6 | 7,
	locale: AhademyLocale
): string {
	const intlLocale = INTL_LOCALE_BY_LOCALE[locale]
	const formatters = PERIOD_HEADING_FORMATTERS_BY_LOCALE[locale]
	if (viewMode === "month") {
		const dateObj = isoDateToLocalDate(anchorDate)
		const formatted = formatters.monthYear.format(dateObj)
		return capitalizeFirstLetter(formatted, intlLocale)
	}
	if (viewMode === "day") {
		const dateObj = isoDateToLocalDate(anchorDate)
		return formatters.dayFull.format(dateObj)
	}
	const monday = getMondayOfWeekIsoDate(anchorDate)
	const endDate = addDaysIsoDate(monday, weekSpan - 1)
	const startObj = isoDateToLocalDate(monday)
	const endObj = isoDateToLocalDate(endDate)
	const startFmt = formatters.weekStart.format(startObj)
	const endFmt = formatters.weekEnd.format(endObj)
	return `${startFmt} – ${endFmt}`
}

function formatSyncStatusLabel(
	status: ScheduleSyncStatus,
	copy: ReturnType<typeof useI18n>["t"]["schedule"]
): string {
	switch (status) {
		case "guest_local":
			return copy.syncGuestLocal
		case "syncing":
			return copy.syncSyncing
		case "synced":
			return copy.syncSynced
		case "sync_error":
			return copy.syncError
	}
}

function isEditableElementFocused(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) {
		return false
	}
	const tagName = target.tagName
	return (
		tagName === "INPUT" ||
		tagName === "TEXTAREA" ||
		tagName === "SELECT" ||
		target.isContentEditable ||
		target.closest('[role="combobox"], [role="listbox"], [role="option"]') !==
			null
	)
}

type ScheduleCopy = I18nMessages["schedule"]
type ProjectedOccurrence = ReturnType<typeof projectScheduleRange>[number]
type SpecialDaysMap = ReturnType<typeof groupSpecialDaysByDate>
type ScheduleEventPayload =
	StudentScheduleMachineBridge["send"] extends Atom.Writable<infer _R, infer W>
		? W
		: never
type ScheduleMachineResult =
	StudentScheduleMachineBridge["result"] extends Atom.Atom<infer A> ? A : never
type ScheduleMachineRootValue =
	ScheduleMachineResult extends AsyncResult.AsyncResult<infer S, infer _E>
		? S extends { readonly value: infer V }
			? V
			: never
		: never
type SendScheduleEvent = (event: ScheduleEventPayload) => void

function resolveWorkspaceRootState(
	machineResult: ScheduleMachineResult,
	initialAnchorDate: IsoDateString | undefined
) {
	const root: ScheduleMachineRootValue | undefined = AsyncResult.isSuccess(
		machineResult
	)
		? machineResult.value.value
		: undefined
	return {
		entries: root?.entries ?? EMPTY_SCHEDULE_ENTRIES,
		overrides: root?.overrides ?? EMPTY_SCHEDULE_OVERRIDES,
		viewMode: root?.viewMode ?? "week",
		weekSpan: root?.weekSpan ?? 6,
		anchorDate:
			root?.anchorDate ?? initialAnchorDate ?? DEFAULT_SCHEDULE_ANCHOR_DATE,
		visibleCategories:
			root?.visibleCategories ?? ALL_SCHEDULE_BLOCK_CATEGORIES,
		showVietnamHolidays: root?.showVietnamHolidays ?? true,
		showBirthdays: root?.showBirthdays ?? true,
		editorDialog: root?.editorDialog ?? { _tag: "Closed" as const },
		pendingRecurringScope: root?.pendingRecurringScope ?? null,
		canUndo: (root?.undoStack.length ?? 0) > 0,
		canRedo: (root?.redoStack.length ?? 0) > 0,
		syncStatus: root?.syncStatus ?? "guest_local"
	}
}

function buildVisibleScheduleDays(input: {
	readonly viewMode: ScheduleViewMode
	readonly weekMonday: IsoDateString
	readonly anchorDate: IsoDateString
	readonly weekSpan: 6 | 7
	readonly resolvedToday: IsoDateString
	readonly scheduleCopy: ScheduleCopy
}): ReadonlyArray<ScheduleGridDayColumn> {
	if (input.viewMode === "month") {
		return []
	}
	const startDate =
		input.viewMode === "week" ? input.weekMonday : input.anchorDate
	const count = input.viewMode === "week" ? input.weekSpan : 1
	const columns: Array<ScheduleGridDayColumn> = []
	for (let offset = 0; offset < count; offset += 1) {
		const date = addDaysIsoDate(startDate, offset)
		const weekday = getIsoWeekdayForDate(date)
		const parts = parseIsoDateParts(date)
		columns.push({
			date,
			weekdayShort: input.scheduleCopy.weekdaysShort[weekday],
			dayNumber: String(parts?.day ?? ""),
			accessibleLabel: `${input.scheduleCopy.weekdaysFull[weekday]} ${date}`,
			isToday: date === input.resolvedToday
		})
	}
	return columns
}

function resolveSpecialDaysRange(
	viewMode: ScheduleViewMode,
	monthGrid: { readonly startDate: IsoDateString; readonly dayCount: number },
	weekMonday: IsoDateString,
	weekSpan: 6 | 7,
	anchorDate: IsoDateString
): { readonly startDate: IsoDateString; readonly dayCount: number } {
	if (viewMode === "month") {
		return { startDate: monthGrid.startDate, dayCount: monthGrid.dayCount }
	}
	if (viewMode === "week") {
		return { startDate: weekMonday, dayCount: weekSpan }
	}
	return { startDate: anchorDate, dayCount: 1 }
}

function resolveSyncBadgeVariant(
	syncStatus: ScheduleSyncStatus
): "destructive" | "default" | "secondary" {
	if (syncStatus === "sync_error") {
		return "destructive"
	}
	return syncStatus === "synced" ? "default" : "secondary"
}

function buildScheduleGridCopy(scheduleCopy: ScheduleCopy): ScheduleGridCopy {
	return {
		gridAriaLabel: scheduleCopy.gridAria,
		eventRoleDescription: scheduleCopy.gridEventRoleDescription,
		resizeStartLabel: scheduleCopy.gridResizeStartLabel,
		resizeEndLabel: scheduleCopy.gridResizeEndLabel,
		draftBlockLabel: scheduleCopy.gridDraftBlockLabel,
		recurringBadge: scheduleCopy.gridRecurringBadge,
		overrideBadge: scheduleCopy.gridOverrideBadge
	}
}

function buildScheduleMonthGridCopy(
	scheduleCopy: ScheduleCopy
): ScheduleMonthGridCopy {
	return {
		gridAriaLabel: scheduleCopy.monthGridAria,
		moreEventsFormat: scheduleCopy.monthMoreEventsFormat,
		createOnDateAria: scheduleCopy.monthCreateOnDateAriaFormat,
		openDayAria: scheduleCopy.monthOpenDayAriaFormat
	}
}

function resolveEditOccurrencePayload(occurrence: ProjectedOccurrence) {
	return {
		sourceEntryId: occurrence.sourceEntryId,
		occurrenceDate: occurrence.occurrenceDate,
		...(occurrence.sourceOverrideId !== undefined
			? { sourceOverrideId: occurrence.sourceOverrideId }
			: {})
	}
}

function shouldExpandWeekSpanForSubmission(
	submission: ScheduleEntryFormSubmission,
	editorDialog: ScheduleEditorDialogState,
	weekSpan: 6 | 7
): boolean {
	if (weekSpan !== 6) {
		return false
	}
	const opensRecurringPrompt =
		submission.mode === "edit" &&
		editorDialog._tag === "EditingOccurrence" &&
		editorDialog.isRecurring
	if (opensRecurringPrompt) {
		return false
	}
	if (submission.recurrenceKind === "OneOffEntry") {
		return getIsoWeekdayForDate(submission.date) === 7
	}
	return submission.daysOfWeek !== undefined && submission.daysOfWeek.includes(7)
}

function shouldExpandWeekSpanForRecurringChoice(
	choice: ScheduleRecurringScopeChoice,
	weekSpan: 6 | 7,
	pendingRecurringScope: PendingRecurringScopeAction | null
): boolean {
	if (
		choice === "cancel" ||
		weekSpan !== 6 ||
		pendingRecurringScope === null
	) {
		return false
	}
	switch (pendingRecurringScope._tag) {
		case "DeleteOccurrence":
		case "ResizeOccurrence":
			return false
		case "MoveOccurrence":
			return getIsoWeekdayForDate(pendingRecurringScope.targetDate) === 7
		case "EditOccurrence":
			if (
				choice === "only_this_date" ||
				pendingRecurringScope.recurrenceKind === "OneOffEntry"
			) {
				return getIsoWeekdayForDate(pendingRecurringScope.date) === 7
			}
			return (
				pendingRecurringScope.daysOfWeek !== undefined &&
				pendingRecurringScope.daysOfWeek.includes(7)
			)
	}
}

function scheduleAnchorInitMicrotask(input: {
	readonly isDisposed: () => boolean
	readonly sendEvent: SendScheduleEvent
	readonly machineAtom: StudentScheduleMachineBridge
	readonly currentAnchorDate: IsoDateString
	readonly currentWeekSpan: 6 | 7
	readonly initialAnchorDate: IsoDateString | undefined
	readonly resolvedToday: IsoDateString
}): void {
	if (initializedAnchorMachines.has(input.machineAtom)) {
		return
	}
	const targetAnchor = input.initialAnchorDate ?? input.resolvedToday
	const shouldShowSunday =
		input.initialAnchorDate === undefined &&
		getIsoWeekdayForDate(targetAnchor) === 7 &&
		input.currentWeekSpan === 6
	if (input.currentAnchorDate === targetAnchor && !shouldShowSunday) {
		initializedAnchorMachines.add(input.machineAtom)
		return
	}
	queueMicrotask(() => {
		if (input.isDisposed()) {
			return
		}
		initializedAnchorMachines.add(input.machineAtom)
		if (input.currentAnchorDate !== targetAnchor) {
			input.sendEvent(
				StudentScheduleEvents.SetAnchorDate({ anchorDate: targetAnchor })
			)
		}
		if (shouldShowSunday) {
			input.sendEvent(StudentScheduleEvents.SetWeekSpan({ weekSpan: 7 }))
		}
	})
}

function scheduleUserAttachmentMicrotask(input: {
	readonly isDisposed: () => boolean
	readonly sendEvent: SendScheduleEvent
	readonly signedInUserId: UserId | null
	readonly activeUserId: UserId | null
}): void {
	const normalized =
		input.signedInUserId !== null ? input.signedInUserId.trim() : ""
	if (normalized.length > 0 && normalized !== "guest") {
		const resolvedId = UserId.makeUnsafe(normalized)
		if (input.activeUserId !== resolvedId) {
			queueMicrotask(() => {
				if (!input.isDisposed()) {
					input.sendEvent(
						StudentScheduleEvents.AttachSignedInUser({ userId: resolvedId })
					)
				}
			})
		}
		return
	}
	if (input.activeUserId !== null) {
		queueMicrotask(() => {
			if (!input.isDisposed()) {
				input.sendEvent(StudentScheduleEvents.DetachSignedInUser())
			}
		})
	}
}

function handleScheduleUndoRedoKeyDown(
	event: KeyboardEvent,
	readResult: () => ScheduleMachineResult,
	sendEvent: SendScheduleEvent
): void {
	if (
		!(event.metaKey || event.ctrlKey) ||
		event.key.toLowerCase() !== "z" ||
		isEditableElementFocused(event.target)
	) {
		return
	}
	const latest = readResult()
	if (!AsyncResult.isSuccess(latest)) {
		return
	}
	const state = latest.value.value
	if (
		state.editorDialog._tag !== "Closed" ||
		state.pendingRecurringScope !== null
	) {
		return
	}
	event.preventDefault()
	sendEvent(
		event.shiftKey
			? StudentScheduleEvents.Redo()
			: StudentScheduleEvents.Undo()
	)
}

function useScheduleWorkspaceMounts({
	machineAtom,
	initialAnchorDate,
	resolvedToday,
	signedInUserId
}: {
	readonly machineAtom: StudentScheduleMachineBridge
	readonly initialAnchorDate: IsoDateString | undefined
	readonly resolvedToday: IsoDateString
	readonly signedInUserId: UserId | null
}): void {
	const workspaceSyncAtom = useMemo(
		() =>
			Atom.make((get) => {
				const result = get(machineAtom.result)
				if (!AsyncResult.isSuccess(result)) {
					return
				}
				let disposed = false
				get.addFinalizer(() => {
					disposed = true
				})
				const current = result.value.value
				const isDisposed = () => disposed
				const sendEvent: SendScheduleEvent = (event) => {
					get.set(machineAtom.send, event)
				}
				scheduleAnchorInitMicrotask({
					isDisposed,
					sendEvent,
					machineAtom,
					currentAnchorDate: current.anchorDate,
					currentWeekSpan: current.weekSpan,
					initialAnchorDate,
					resolvedToday
				})
				scheduleUserAttachmentMicrotask({
					isDisposed,
					sendEvent,
					signedInUserId,
					activeUserId: current.activeUserId
				})
			}),
		[initialAnchorDate, machineAtom, resolvedToday, signedInUserId]
	)

	const keyboardShortcutAtom = useMemo(
		() =>
			Atom.make((get) => {
				if (typeof window === "undefined") {
					return
				}
				const handleKeyDown = (event: KeyboardEvent) => {
					handleScheduleUndoRedoKeyDown(
						event,
						() => get.once(machineAtom.result),
						(action) => get.set(machineAtom.send, action)
					)
				}
				window.addEventListener("keydown", handleKeyDown)
				get.addFinalizer(() => {
					window.removeEventListener("keydown", handleKeyDown)
				})
			}),
		[machineAtom]
	)

	useAtomMount(workspaceSyncAtom)
	useAtomMount(keyboardShortcutAtom)
}

function useScheduleProjections({
	entries,
	overrides,
	viewMode,
	weekSpan,
	anchorDate,
	visibleCategories,
	showVietnamHolidays,
	showBirthdays,
	userBirthDate,
	userDisplayName,
	resolvedToday,
	resolvedCurrentMinute,
	scheduleCopy
}: {
	readonly entries: ReadonlyArray<ScheduleEntry>
	readonly overrides: ReadonlyArray<ScheduleOverride>
	readonly viewMode: ScheduleViewMode
	readonly weekSpan: 6 | 7
	readonly anchorDate: IsoDateString
	readonly visibleCategories: ReadonlyArray<ScheduleBlockCategory>
	readonly showVietnamHolidays: boolean
	readonly showBirthdays: boolean
	readonly userBirthDate: IsoDateString | undefined
	readonly userDisplayName: string | undefined
	readonly resolvedToday: IsoDateString
	readonly resolvedCurrentMinute: number
	readonly scheduleCopy: ScheduleCopy
}) {
	const weekMonday = useMemo(
		() => getMondayOfWeekIsoDate(anchorDate),
		[anchorDate]
	)
	const monthGrid = useMemo(
		() => getMonthGridRange(anchorDate, true),
		[anchorDate]
	)
	const visibleDays = useMemo(
		() =>
			buildVisibleScheduleDays({
				viewMode,
				weekMonday,
				anchorDate,
				weekSpan,
				resolvedToday,
				scheduleCopy
			}),
		[anchorDate, resolvedToday, scheduleCopy, viewMode, weekMonday, weekSpan]
	)
	const projectedWeekAll = useMemo(
		() => projectScheduleRange(entries, overrides, weekMonday, weekSpan),
		[entries, overrides, weekMonday, weekSpan]
	)
	const weeklyMinutesByCategory = useMemo(
		() => computeCategoryWeeklyMinutes(projectedWeekAll),
		[projectedWeekAll]
	)
	const visibleCategorySet = useMemo(
		() => new Set(visibleCategories),
		[visibleCategories]
	)
	const projectedGridOccurrences = useMemo(() => {
		if (viewMode === "month") {
			return []
		}
		const source =
			viewMode === "week"
				? projectedWeekAll
				: projectScheduleRange(entries, overrides, anchorDate, 1)
		return source.filter((item) => visibleCategorySet.has(item.category))
	}, [
		anchorDate,
		entries,
		overrides,
		projectedWeekAll,
		viewMode,
		visibleCategorySet
	])
	const monthOccurrences = useMemo(() => {
		if (viewMode !== "month") {
			return []
		}
		return projectScheduleRange(
			entries,
			overrides,
			monthGrid.startDate,
			monthGrid.dayCount
		).filter((item) => visibleCategorySet.has(item.category))
	}, [
		entries,
		monthGrid.dayCount,
		monthGrid.startDate,
		overrides,
		viewMode,
		visibleCategorySet
	])
	const specialDaysByDate = useMemo(() => {
		const range = resolveSpecialDaysRange(
			viewMode,
			monthGrid,
			weekMonday,
			weekSpan,
			anchorDate
		)
		return groupSpecialDaysByDate(
			resolveSpecialDaysInRange({
				startDate: range.startDate,
				dayCount: range.dayCount,
				showVietnamHolidays,
				showBirthdays,
				userBirthDate,
				userDisplayName
			})
		)
	}, [
		anchorDate,
		monthGrid,
		showBirthdays,
		showVietnamHolidays,
		userBirthDate,
		userDisplayName,
		viewMode,
		weekMonday,
		weekSpan
	])
	const upcomingOccurrences = useMemo(() => {
		const upcomingWindow = projectScheduleRange(
			entries,
			overrides,
			resolvedToday,
			7
		).filter((item) => visibleCategorySet.has(item.category))
		return selectUpcomingOccurrences(
			upcomingWindow,
			resolvedToday,
			resolvedCurrentMinute,
			3
		)
	}, [
		entries,
		overrides,
		resolvedCurrentMinute,
		resolvedToday,
		visibleCategorySet
	])
	const scheduledMonthDates = useMemo(() => {
		const monthProjected =
			viewMode === "month"
				? monthOccurrences
				: projectScheduleRange(
						entries,
						overrides,
						monthGrid.startDate,
						monthGrid.dayCount
					).filter((item) => visibleCategorySet.has(item.category))
		const uniqueDates = new Set<IsoDateString>()
		for (const item of monthProjected) {
			uniqueDates.add(item.date)
		}
		return [...uniqueDates].map((iso) => isoDateToLocalDate(iso))
	}, [
		entries,
		monthGrid.dayCount,
		monthGrid.startDate,
		monthOccurrences,
		overrides,
		viewMode,
		visibleCategorySet
	])

	return {
		monthGrid,
		visibleDays,
		weeklyMinutesByCategory,
		visibleCategorySet,
		projectedGridOccurrences,
		monthOccurrences,
		specialDaysByDate,
		upcomingOccurrences,
		scheduledMonthDates
	}
}

function ScheduleMiniCalendar({
	anchorDateObject,
	scheduledMonthDates,
	calendarConfig,
	scheduleCopy,
	send,
	onMaybeExpandWeekSpan
}: {
	readonly anchorDateObject: Date
	readonly scheduledMonthDates: ReadonlyArray<Date>
	readonly calendarConfig: ReturnType<typeof createLocalizedCalendarConfig>
	readonly scheduleCopy: ScheduleCopy
	readonly send: SendScheduleEvent
	readonly onMaybeExpandWeekSpan: (date: IsoDateString) => void
}) {
	const planningBounds = useMemo(
		() => resolveCalendarYearRangeBounds("planning"),
		[]
	)
	const browsedMonthAtom = useMemo(
		() =>
			Atom.make<{
				readonly syncedAnchor: Date
				readonly month: Date
			}>({
				syncedAnchor: anchorDateObject,
				month: anchorDateObject
			}),
		[]
	)
	const [browsedMonthState, setBrowsedMonthState] = useAtom(browsedMonthAtom)
	const displayMonth =
		browsedMonthState.syncedAnchor === anchorDateObject
			? browsedMonthState.month
			: anchorDateObject

	return (
		<div
			data-slot="schedule-mini-calendar"
			aria-label={scheduleCopy.miniCalendarAria}
			className="w-full"
		>
			<Calendar
				mode="single"
				weekStartsOn={1}
				fixedWeeks
				captionLayout="dropdown"
				startMonth={planningBounds.startMonth}
				endMonth={planningBounds.endMonth}
				selected={anchorDateObject}
				month={displayMonth}
				formatters={calendarConfig.compactFormatters}
				labels={calendarConfig.labels}
				onMonthChange={(nextMonth) => {
					setBrowsedMonthState({
						syncedAnchor: anchorDateObject,
						month: nextMonth
					})
				}}
				onSelect={(selectedDate) => {
					if (selectedDate !== undefined) {
						const nextDate = localDateToIsoDate(selectedDate)
						setBrowsedMonthState({
							syncedAnchor: anchorDateObject,
							month: selectedDate
						})
						send(StudentScheduleEvents.SetAnchorDate({ anchorDate: nextDate }))
						onMaybeExpandWeekSpan(nextDate)
					}
				}}
				modifiers={{ scheduled: [...scheduledMonthDates] }}
				modifiersClassNames={{
					scheduled:
						"font-bold underline decoration-primary-border decoration-2 underline-offset-4"
				}}
				className="w-full bg-transparent p-0 [--cell-size:--spacing(7)]"
				classNames={{
					root: "w-full",
					months: "w-full",
					month: "w-full gap-2",
					weekdays: "flex w-full",
					week: "flex w-full mt-1"
				}}
			/>
		</div>
	)
}

function ScheduleCategoryFilters({
	visibleCategorySet,
	weeklyMinutesByCategory,
	scheduleCopy,
	send
}: {
	readonly visibleCategorySet: ReadonlySet<ScheduleBlockCategory>
	readonly weeklyMinutesByCategory: Readonly<Record<ScheduleBlockCategory, number>>
	readonly scheduleCopy: ScheduleCopy
	readonly send: SendScheduleEvent
}) {
	return (
		<div data-slot="schedule-category-filters" className="space-y-2">
			<h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
				{scheduleCopy.categoriesHeading}
			</h2>
			<ul className="space-y-1.5">
				{ALL_SCHEDULE_BLOCK_CATEGORIES.map((category) => {
					const isChecked = visibleCategorySet.has(category)
					const styleSpec = SCHEDULE_CATEGORY_STYLE_TABLE[category]
					const minutes = weeklyMinutesByCategory[category]
					return (
						<li
							key={category}
							data-slot={`schedule-category-row-${category}`}
							className="flex items-center justify-between gap-2 rounded-sm px-1.5 py-1 hover:bg-muted/50"
						>
							<label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
								<Checkbox
									checked={isChecked}
									aria-label={scheduleCopy.categoryLabels[category]}
									data-slot={`schedule-category-checkbox-${category}`}
									onCheckedChange={() =>
										send(
											StudentScheduleEvents.ToggleCategoryVisibility({
												category
											})
										)
									}
								/>
								<span
									aria-hidden="true"
									className={`size-2 shrink-0 rounded-full ${styleSpec.dotClass}`}
								/>
								<span className="truncate">
									{scheduleCopy.categoryLabels[category]}
								</span>
							</label>
							<span
								data-slot={`schedule-category-hours-${category}`}
								className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground"
							>
								{formatCategoryHours(minutes, scheduleCopy.hoursFormat)}
							</span>
						</li>
					)
				})}
			</ul>
		</div>
	)
}

function ScheduleOtherCalendars({
	showVietnamHolidays,
	showBirthdays,
	userBirthDate,
	calendarConfig,
	scheduleCopy,
	send,
	onUpdateBirthDate
}: {
	readonly showVietnamHolidays: boolean
	readonly showBirthdays: boolean
	readonly userBirthDate: IsoDateString | undefined
	readonly calendarConfig: ReturnType<typeof createLocalizedCalendarConfig>
	readonly scheduleCopy: ScheduleCopy
	readonly send: SendScheduleEvent
	readonly onUpdateBirthDate:
		| ((birthDate: IsoDateString | undefined) => void)
		| undefined
}) {
	const birthDateBounds = useMemo(
		() => resolveCalendarYearRangeBounds("birth_date"),
		[]
	)
	return (
		<div data-slot="schedule-other-calendars" className="space-y-2">
			<h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
				{scheduleCopy.otherCalendarsHeading}
			</h2>
			<ul className="space-y-1.5">
				<li className="flex items-center justify-between gap-2 rounded-sm px-1.5 py-1 hover:bg-muted/50">
					<label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
						<Checkbox
							checked={showVietnamHolidays}
							aria-label={scheduleCopy.vietnamHolidaysLabel}
							data-slot="schedule-toggle-holidays-checkbox"
							onCheckedChange={() =>
								send(StudentScheduleEvents.ToggleVietnamHolidays())
							}
						/>
						<span
							aria-hidden="true"
							className="size-2 shrink-0 rounded-full bg-success"
						/>
						<span className="truncate">
							{scheduleCopy.vietnamHolidaysLabel}
						</span>
					</label>
				</li>
				<li className="space-y-1.5 rounded-sm px-1.5 py-1 hover:bg-muted/50">
					<label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
						<Checkbox
							checked={showBirthdays}
							aria-label={scheduleCopy.birthdaysCalendarLabel}
							data-slot="schedule-toggle-birthdays-checkbox"
							onCheckedChange={() =>
								send(StudentScheduleEvents.ToggleBirthdays())
							}
						/>
						<span
							aria-hidden="true"
							className="size-2 shrink-0 rounded-full bg-warning"
						/>
						<span className="truncate">
							{scheduleCopy.birthdaysCalendarLabel}
						</span>
					</label>
					{onUpdateBirthDate !== undefined ? (
						<div className="pl-6">
							<DatePicker
								dataSlot="schedule-sidebar-birthday-picker"
								ariaLabel={scheduleCopy.birthdaysCalendarLabel}
								placeholder={scheduleCopy.birthdayFieldPlaceholder}
								clearLabel={scheduleCopy.birthdayClearAria}
								locale={calendarConfig.intlLocale}
								formatDisplayDate={calendarConfig.formatDisplayDate}
								weekStartsOn={1}
								fixedWeeks
								captionLayout="dropdown"
								startMonth={birthDateBounds.startMonth}
								endMonth={birthDateBounds.endMonth}
								reverseYears={birthDateBounds.reverseYears}
								formatters={calendarConfig.formatters}
								labels={calendarConfig.labels}
								className="h-8 text-xs"
								value={
									userBirthDate !== undefined
										? isoDateToLocalDate(userBirthDate)
										: undefined
								}
								onChange={(nextDate) =>
									onUpdateBirthDate(
										nextDate !== undefined
											? localDateToIsoDate(nextDate)
											: undefined
									)
								}
							/>
						</div>
					) : null}
				</li>
			</ul>
		</div>
	)
}

function ScheduleNextUpList({
	upcomingOccurrences,
	scheduleCopy,
	send
}: {
	readonly upcomingOccurrences: ReadonlyArray<ProjectedOccurrence>
	readonly scheduleCopy: ScheduleCopy
	readonly send: SendScheduleEvent
}) {
	return (
		<div data-slot="schedule-next-up" className="space-y-2">
			<h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
				{scheduleCopy.nextUpHeading}
			</h2>
			{upcomingOccurrences.length === 0 ? (
				<p className="rounded-sm border border-dashed border-border px-2.5 py-3 text-xs text-muted-foreground">
					{scheduleCopy.nextUpEmpty}
				</p>
			) : (
				<ul className="space-y-1.5">
					{upcomingOccurrences.map((occurrence) => {
						const styleSpec =
							SCHEDULE_CATEGORY_STYLE_TABLE[occurrence.category]
						const weekday = getIsoWeekdayForDate(occurrence.date)
						return (
							<li key={occurrence.occurrenceKey}>
								<button
									type="button"
									data-slot="schedule-next-up-item"
									onClick={() =>
										send(
											StudentScheduleEvents.OpenEditOccurrenceDialog(
												resolveEditOccurrencePayload(occurrence)
											)
										)
									}
									className={`flex w-full flex-col gap-0.5 rounded-sm border border-l-4 px-2.5 py-1.5 text-left transition-colors hover:bg-muted/50 ${styleSpec.tintSurfaceClass} ${styleSpec.accentBorderClass}`}
								>
									<span className="truncate text-xs font-semibold text-foreground">
										{occurrence.title}
									</span>
									<span className="font-mono text-[11px] tabular-nums text-foreground/75">
										{scheduleCopy.weekdaysShort[weekday]}{" "}
										{formatScheduleMinute(occurrence.startMinute)}–
										{formatScheduleMinute(occurrence.endMinute)}
									</span>
								</button>
							</li>
						)
					})}
				</ul>
			)}
		</div>
	)
}

function ScheduleSidebarContent({
	anchorDate,
	anchorDateObject,
	scheduledMonthDates,
	calendarConfig,
	visibleCategorySet,
	weeklyMinutesByCategory,
	showVietnamHolidays,
	showBirthdays,
	userBirthDate,
	upcomingOccurrences,
	syncStatus,
	scheduleCopy,
	send,
	onBackToLearn,
	onUpdateBirthDate,
	onMaybeExpandWeekSpan
}: {
	readonly anchorDate: IsoDateString
	readonly anchorDateObject: Date
	readonly scheduledMonthDates: ReadonlyArray<Date>
	readonly calendarConfig: ReturnType<typeof createLocalizedCalendarConfig>
	readonly visibleCategorySet: ReadonlySet<ScheduleBlockCategory>
	readonly weeklyMinutesByCategory: Readonly<Record<ScheduleBlockCategory, number>>
	readonly showVietnamHolidays: boolean
	readonly showBirthdays: boolean
	readonly userBirthDate: IsoDateString | undefined
	readonly upcomingOccurrences: ReadonlyArray<ProjectedOccurrence>
	readonly syncStatus: ScheduleSyncStatus
	readonly scheduleCopy: ScheduleCopy
	readonly send: SendScheduleEvent
	readonly onBackToLearn: () => void
	readonly onUpdateBirthDate:
		| ((birthDate: IsoDateString | undefined) => void)
		| undefined
	readonly onMaybeExpandWeekSpan: (date: IsoDateString) => void
}) {
	const syncBadgeVariant = resolveSyncBadgeVariant(syncStatus)
	return (
		<>
			<div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b-2 border-border px-3">
				<h1 className="truncate font-serif text-base font-bold tracking-tight text-foreground">
					{scheduleCopy.workspaceTitle}
				</h1>
				<Button
					type="button"
					size="icon"
					variant="default"
					data-slot="schedule-new-block-btn"
					aria-label={scheduleCopy.newBlockAria}
					className="size-8"
					onClick={() =>
						send(
							StudentScheduleEvents.OpenCreateDialog({
								date: anchorDate,
								startMinute: 480,
								endMinute: 540,
								defaultCategory: "study_block"
							})
						)
					}
				>
					<Plus className="size-4" aria-hidden="true" />
				</Button>
			</div>

			<div className="flex-1 space-y-5 overflow-y-auto p-3">
				<ScheduleMiniCalendar
					anchorDateObject={anchorDateObject}
					scheduledMonthDates={scheduledMonthDates}
					calendarConfig={calendarConfig}
					scheduleCopy={scheduleCopy}
					send={send}
					onMaybeExpandWeekSpan={onMaybeExpandWeekSpan}
				/>
				<ScheduleCategoryFilters
					visibleCategorySet={visibleCategorySet}
					weeklyMinutesByCategory={weeklyMinutesByCategory}
					scheduleCopy={scheduleCopy}
					send={send}
				/>
				<ScheduleOtherCalendars
					showVietnamHolidays={showVietnamHolidays}
					showBirthdays={showBirthdays}
					userBirthDate={userBirthDate}
					calendarConfig={calendarConfig}
					scheduleCopy={scheduleCopy}
					send={send}
					onUpdateBirthDate={onUpdateBirthDate}
				/>
				<ScheduleNextUpList
					upcomingOccurrences={upcomingOccurrences}
					scheduleCopy={scheduleCopy}
					send={send}
				/>
			</div>

			<div
				data-slot="schedule-sidebar-footer"
				className="flex shrink-0 items-center justify-between gap-2 border-t-2 border-border px-3 py-2.5"
			>
				<Button
					type="button"
					size="icon"
					variant="secondary"
					data-slot="schedule-back-home-button"
					aria-label={scheduleCopy.homeAria}
					className="size-8 shrink-0"
					onClick={onBackToLearn}
				>
					<Home className="size-4" aria-hidden="true" />
				</Button>

				<div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
					<Badge
						variant={syncBadgeVariant}
						data-slot="schedule-sync-status"
						data-sync-status={syncStatus}
						className="max-w-full truncate text-[11px]"
					>
						{formatSyncStatusLabel(syncStatus, scheduleCopy)}
					</Badge>
					{syncStatus === "sync_error" ? (
						<Button
							type="button"
							size="xs"
							variant="destructive"
							data-slot="schedule-retry-sync-btn"
							onClick={() => send(StudentScheduleEvents.RetrySync())}
						>
							<RefreshCw className="size-3" aria-hidden="true" />
							<span>{scheduleCopy.syncRetryButton}</span>
						</Button>
					) : null}
				</div>
			</div>
		</>
	)
}

function ScheduleWorkspaceToolbar({
	anchorDate,
	resolvedToday,
	activePeriodHeading,
	viewMode,
	weekSpan,
	canUndo,
	canRedo,
	scheduleCopy,
	send,
	onMaybeExpandWeekSpan,
	mobileSidebarContent
}: {
	readonly anchorDate: IsoDateString
	readonly resolvedToday: IsoDateString
	readonly activePeriodHeading: string
	readonly viewMode: ScheduleViewMode
	readonly weekSpan: 6 | 7
	readonly canUndo: boolean
	readonly canRedo: boolean
	readonly scheduleCopy: ScheduleCopy
	readonly send: SendScheduleEvent
	readonly onMaybeExpandWeekSpan: (date: IsoDateString) => void
	readonly mobileSidebarContent: React.ReactNode
}) {
	return (
		<header
			data-slot="schedule-toolbar"
			className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-card px-3 py-1.5 sm:px-4"
		>
			<div className="flex min-w-0 items-center gap-2">
				<UiDrawer.Root side="left">
					<UiDrawer.Trigger
						data-slot="schedule-mobile-sidebar-trigger"
						aria-label={scheduleCopy.openSidebarAria}
						className="inline-flex size-8 shrink-0 items-center justify-center rounded border-2 border-border bg-secondary text-secondary-foreground transition-colors hover:border-primary-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
					>
						<PanelLeftOpen className="size-4" aria-hidden="true" />
					</UiDrawer.Trigger>
					<UiDrawer.Content className="w-[min(20rem,90vw)] bg-card">
						<UiDrawer.Title className="sr-only">
							{scheduleCopy.workspaceTitle}
						</UiDrawer.Title>
						<UiDrawer.Description className="sr-only">
							{scheduleCopy.miniCalendarAria}
						</UiDrawer.Description>
						{mobileSidebarContent}
					</UiDrawer.Content>
				</UiDrawer.Root>
				<Button
					type="button"
					size="icon"
					variant="default"
					aria-label={scheduleCopy.newBlockAria}
					className="size-8 shrink-0 md:hidden"
					onClick={() =>
						send(
							StudentScheduleEvents.OpenCreateDialog({
								date: anchorDate,
								startMinute: 480,
								endMinute: 540,
								defaultCategory: "study_block"
							})
						)
					}
				>
					<Plus className="size-4" aria-hidden="true" />
				</Button>
				<Button
					type="button"
					size="xs"
					variant="secondary"
					data-slot="schedule-today-btn"
					onClick={() => {
						send(
							StudentScheduleEvents.SetAnchorDate({
								anchorDate: resolvedToday
							})
						)
						onMaybeExpandWeekSpan(resolvedToday)
					}}
				>
					{scheduleCopy.todayButton}
				</Button>
				<ButtonGroup>
					<Button
						type="button"
						size="icon"
						variant="secondary"
						data-slot="schedule-prev-btn"
						aria-label={scheduleCopy.prevPeriodAria}
						className="size-7"
						onClick={() =>
							send(StudentScheduleEvents.StepAnchorDate({ direction: -1 }))
						}
					>
						<ChevronLeft className="size-4" aria-hidden="true" />
					</Button>
					<Button
						type="button"
						size="icon"
						variant="secondary"
						data-slot="schedule-next-btn"
						aria-label={scheduleCopy.nextPeriodAria}
						className="size-7"
						onClick={() =>
							send(StudentScheduleEvents.StepAnchorDate({ direction: 1 }))
						}
					>
						<ChevronRight className="size-4" aria-hidden="true" />
					</Button>
				</ButtonGroup>
				<h2
					data-slot="schedule-active-range-heading"
					className="truncate font-serif text-sm font-bold tracking-tight text-foreground sm:text-base"
				>
					{activePeriodHeading}
				</h2>
			</div>

			<div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
				<ButtonGroup aria-label={scheduleCopy.viewModeAria}>
					<Button
						type="button"
						size="xs"
						variant={viewMode === "day" ? "default" : "secondary"}
						data-slot="schedule-view-day-btn"
						onClick={() =>
							send(StudentScheduleEvents.SetViewMode({ viewMode: "day" }))
						}
					>
						{scheduleCopy.viewDay}
					</Button>
					<Button
						type="button"
						size="xs"
						variant={viewMode === "week" ? "default" : "secondary"}
						data-slot="schedule-view-week-btn"
						onClick={() =>
							send(StudentScheduleEvents.SetViewMode({ viewMode: "week" }))
						}
					>
						{scheduleCopy.viewWeek}
					</Button>
					<Button
						type="button"
						size="xs"
						variant={viewMode === "month" ? "default" : "secondary"}
						data-slot="schedule-view-month-btn"
						onClick={() =>
							send(StudentScheduleEvents.SetViewMode({ viewMode: "month" }))
						}
					>
						{scheduleCopy.viewMonth}
					</Button>
				</ButtonGroup>

				{viewMode === "week" ? (
					<ButtonGroup aria-label={scheduleCopy.weekSpanAria}>
						<Button
							type="button"
							size="xs"
							variant={weekSpan === 6 ? "default" : "secondary"}
							data-slot="schedule-span-6-btn"
							onClick={() =>
								send(StudentScheduleEvents.SetWeekSpan({ weekSpan: 6 }))
							}
						>
							{scheduleCopy.span6Days}
						</Button>
						<Button
							type="button"
							size="xs"
							variant={weekSpan === 7 ? "default" : "secondary"}
							data-slot="schedule-span-7-btn"
							onClick={() =>
								send(StudentScheduleEvents.SetWeekSpan({ weekSpan: 7 }))
							}
						>
							{scheduleCopy.span7Days}
						</Button>
					</ButtonGroup>
				) : null}

				<ButtonGroup>
					<Button
						type="button"
						size="icon"
						variant="secondary"
						data-slot="schedule-undo-btn"
						aria-label={scheduleCopy.undoAria}
						disabled={!canUndo}
						className="size-7"
						onClick={() => send(StudentScheduleEvents.Undo())}
					>
						<Undo2 className="size-3.5" aria-hidden="true" />
					</Button>
					<Button
						type="button"
						size="icon"
						variant="secondary"
						data-slot="schedule-redo-btn"
						aria-label={scheduleCopy.redoAria}
						disabled={!canRedo}
						className="size-7"
						onClick={() => send(StudentScheduleEvents.Redo())}
					>
						<Redo2 className="size-3.5" aria-hidden="true" />
					</Button>
				</ButtonGroup>
			</div>
		</header>
	)
}

function ScheduleMainCalendarView({
	viewMode,
	monthGrid,
	monthWeekdayHeaders,
	monthOccurrences,
	specialDaysByDate,
	resolvedToday,
	resolvedCurrentMinute,
	anchorDate,
	locale,
	monthGridCopy,
	visibleDays,
	projectedGridOccurrences,
	gridCopy,
	send,
	onMaybeExpandWeekSpan
}: {
	readonly viewMode: ScheduleViewMode
	readonly monthGrid: ReturnType<typeof getMonthGridRange>
	readonly monthWeekdayHeaders: ReadonlyArray<string>
	readonly monthOccurrences: ReadonlyArray<ProjectedOccurrence>
	readonly specialDaysByDate: SpecialDaysMap
	readonly resolvedToday: IsoDateString
	readonly resolvedCurrentMinute: number
	readonly anchorDate: IsoDateString
	readonly locale: AhademyLocale
	readonly monthGridCopy: ScheduleMonthGridCopy
	readonly visibleDays: ReadonlyArray<ScheduleGridDayColumn>
	readonly projectedGridOccurrences: ReadonlyArray<ProjectedOccurrence>
	readonly gridCopy: ScheduleGridCopy
	readonly send: SendScheduleEvent
	readonly onMaybeExpandWeekSpan: (date: IsoDateString) => void
}) {
	if (viewMode === "month") {
		return (
			<ScheduleMonthGrid
				monthYear={monthGrid.monthYear}
				monthIndex={monthGrid.monthIndex}
				dates={monthGrid.dates}
				weekdayHeaders={monthWeekdayHeaders}
				occurrences={monthOccurrences}
				specialDaysByDate={specialDaysByDate}
				todayIsoDate={resolvedToday}
				selectedDate={anchorDate}
				locale={locale}
				copy={monthGridCopy}
				onSelectDate={(date) => {
					send(StudentScheduleEvents.SetAnchorDate({ anchorDate: date }))
					send(StudentScheduleEvents.SetViewMode({ viewMode: "day" }))
					onMaybeExpandWeekSpan(date)
				}}
				onCreateOnDate={(date) =>
					send(
						StudentScheduleEvents.OpenCreateDialog({
							date,
							startMinute: 480,
							endMinute: 540,
							defaultCategory: "study_block"
						})
					)
				}
				onSelectOccurrence={(occurrence) =>
					send(
						StudentScheduleEvents.OpenEditOccurrenceDialog(
							resolveEditOccurrencePayload(occurrence)
						)
					)
				}
			/>
		)
	}

	return (
		<ScheduleGrid
			days={visibleDays}
			occurrences={projectedGridOccurrences}
			specialDaysByDate={specialDaysByDate}
			locale={locale}
			viewMode={viewMode}
			currentDate={resolvedToday}
			currentMinute={resolvedCurrentMinute}
			copy={gridCopy}
			onCreateRange={({ date, startMinute, endMinute }) =>
				send(
					StudentScheduleEvents.OpenCreateDialog({
						date,
						startMinute,
						endMinute,
						defaultCategory: "study_block"
					})
				)
			}
			onMoveOccurrence={({
				occurrence,
				targetDate,
				targetStartMinute,
				targetEndMinute
			}) =>
				send(
					StudentScheduleEvents.MoveOccurrence({
						...resolveEditOccurrencePayload(occurrence),
						targetDate,
						targetStartMinute,
						targetEndMinute,
						updatedAtEpochMs: Date.now()
					})
				)
			}
			onResizeOccurrence={({
				occurrence,
				targetStartMinute,
				targetEndMinute
			}) =>
				send(
					StudentScheduleEvents.ResizeOccurrence({
						...resolveEditOccurrencePayload(occurrence),
						targetStartMinute,
						targetEndMinute,
						updatedAtEpochMs: Date.now()
					})
				)
			}
			onDeleteOccurrence={(occurrence) =>
				send(
					StudentScheduleEvents.DeleteOccurrence({
						...resolveEditOccurrencePayload(occurrence),
						updatedAtEpochMs: Date.now()
					})
				)
			}
			onSelectOccurrence={(occurrence) =>
				send(
					StudentScheduleEvents.OpenEditOccurrenceDialog(
						resolveEditOccurrencePayload(occurrence)
					)
				)
			}
		/>
	)
}

export function StudentScheduleWorkspace({
	signedInUserId = null,
	userBirthDate,
	userDisplayName,
	onUpdateBirthDate,
	onBackToLearn,
	machineAtom = StudentScheduleMachineAtom,
	todayIsoDate,
	currentMinute,
	initialAnchorDate
}: StudentScheduleWorkspaceProps) {
	const { locale, t } = useI18n()
	const send = useAtomSet(machineAtom.send)
	const machineResult = useMachineResult(machineAtom.result)

	const liveClockAtom = useMemo(
		() => Atom.make<LiveLocalClock>(readLiveLocalClock()),
		[]
	)
	const liveClockTimerAtom = useMemo(
		() =>
			Atom.make((get) => {
				if (todayIsoDate !== undefined && currentMinute !== undefined) {
					return
				}
				const syncClock = () => {
					const next = readLiveLocalClock()
					const prev = get.once(liveClockAtom)
					if (
						prev.today !== next.today ||
						prev.currentMinute !== next.currentMinute
					) {
						get.set(liveClockAtom, next)
					}
				}
				syncClock()
				const timerId = globalThis.setInterval(syncClock, 60_000)
				get.addFinalizer(() => {
					globalThis.clearInterval(timerId)
				})
			}),
		[currentMinute, liveClockAtom, todayIsoDate]
	)
	useAtomMount(liveClockTimerAtom)
	const liveClock = useAtomValue(liveClockAtom)

	const resolvedToday = todayIsoDate ?? liveClock.today
	const resolvedCurrentMinute = currentMinute ?? liveClock.currentMinute

	useScheduleWorkspaceMounts({
		machineAtom,
		initialAnchorDate,
		resolvedToday,
		signedInUserId
	})

	const {
		entries,
		overrides,
		viewMode,
		weekSpan,
		anchorDate,
		visibleCategories,
		showVietnamHolidays,
		showBirthdays,
		editorDialog,
		pendingRecurringScope,
		canUndo,
		canRedo,
		syncStatus
	} = resolveWorkspaceRootState(machineResult, initialAnchorDate)

	const maybeExpandWeekSpanForDate = (date: IsoDateString): void => {
		if (weekSpan === 6 && getIsoWeekdayForDate(date) === 7) {
			send(StudentScheduleEvents.SetWeekSpan({ weekSpan: 7 }))
		}
	}

	const projections = useScheduleProjections({
		entries,
		overrides,
		viewMode,
		weekSpan,
		anchorDate,
		visibleCategories,
		showVietnamHolidays,
		showBirthdays,
		userBirthDate,
		userDisplayName,
		resolvedToday,
		resolvedCurrentMinute,
		scheduleCopy: t.schedule
	})

	const calendarConfig = useMemo(
		() => createLocalizedCalendarConfig(locale, t.schedule),
		[locale, t.schedule]
	)
	const monthWeekdayHeaders = useMemo(
		() => ALL_ISO_WEEKDAYS.map((day) => t.schedule.weekdaysShort[day]),
		[t.schedule.weekdaysShort]
	)
	const monthGridCopy = useMemo(
		() => buildScheduleMonthGridCopy(t.schedule),
		[t.schedule]
	)
	const anchorDateObject = useMemo(
		() => isoDateToLocalDate(anchorDate),
		[anchorDate]
	)
	const gridCopy = useMemo(
		() => buildScheduleGridCopy(t.schedule),
		[t.schedule]
	)
	const activePeriodHeading = useMemo(
		() => formatPeriodHeading(viewMode, anchorDate, weekSpan, locale),
		[anchorDate, locale, viewMode, weekSpan]
	)

	const sidebarElement = (
		<ScheduleSidebarContent
			anchorDate={anchorDate}
			anchorDateObject={anchorDateObject}
			scheduledMonthDates={projections.scheduledMonthDates}
			calendarConfig={calendarConfig}
			visibleCategorySet={projections.visibleCategorySet}
			weeklyMinutesByCategory={projections.weeklyMinutesByCategory}
			showVietnamHolidays={showVietnamHolidays}
			showBirthdays={showBirthdays}
			userBirthDate={userBirthDate}
			upcomingOccurrences={projections.upcomingOccurrences}
			syncStatus={syncStatus}
			scheduleCopy={t.schedule}
			send={send}
			onBackToLearn={onBackToLearn}
			onUpdateBirthDate={onUpdateBirthDate}
			onMaybeExpandWeekSpan={maybeExpandWeekSpanForDate}
		/>
	)

	return (
		<section
			aria-label={t.schedule.workspaceAria}
			data-slot="student-schedule-workspace"
			className="flex h-full min-h-0 w-full flex-1 overflow-hidden bg-background text-foreground"
		>
			<div
				data-slot="schedule-two-pane-layout"
				className="flex h-full min-h-0 w-full flex-1 overflow-hidden"
			>
				<aside
					data-slot="schedule-left-sidebar"
					className="hidden h-full min-h-0 w-[280px] shrink-0 flex-col border-r-2 border-border bg-card md:flex"
				>
					{sidebarElement}
				</aside>

				<div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
					<div
						data-slot="schedule-main-canvas"
						className="flex h-full min-h-0 flex-1 flex-col overflow-hidden"
					>
						<ScheduleWorkspaceToolbar
							anchorDate={anchorDate}
							resolvedToday={resolvedToday}
							activePeriodHeading={activePeriodHeading}
							viewMode={viewMode}
							weekSpan={weekSpan}
							canUndo={canUndo}
							canRedo={canRedo}
							scheduleCopy={t.schedule}
							send={send}
							onMaybeExpandWeekSpan={maybeExpandWeekSpanForDate}
							mobileSidebarContent={sidebarElement}
						/>

						<ScheduleMainCalendarView
							viewMode={viewMode}
							monthGrid={projections.monthGrid}
							monthWeekdayHeaders={monthWeekdayHeaders}
							monthOccurrences={projections.monthOccurrences}
							specialDaysByDate={projections.specialDaysByDate}
							resolvedToday={resolvedToday}
							resolvedCurrentMinute={resolvedCurrentMinute}
							anchorDate={anchorDate}
							locale={locale}
							monthGridCopy={monthGridCopy}
							visibleDays={projections.visibleDays}
							projectedGridOccurrences={projections.projectedGridOccurrences}
							gridCopy={gridCopy}
							send={send}
							onMaybeExpandWeekSpan={maybeExpandWeekSpanForDate}
						/>
					</div>
				</div>
			</div>

			<ScheduleEntryDialog
				editorDialog={editorDialog}
				entries={entries}
				overrides={overrides}
				onClose={() => send(StudentScheduleEvents.CloseEditorDialog())}
				onSubmit={(submission) => {
					const shouldExpand = shouldExpandWeekSpanForSubmission(
						submission,
						editorDialog,
						weekSpan
					)
					send(
						StudentScheduleEvents.SubmitEditorDialog({
							...submission,
							updatedAtEpochMs: Date.now()
						})
					)
					if (shouldExpand) {
						send(StudentScheduleEvents.SetWeekSpan({ weekSpan: 7 }))
					}
				}}
				onDelete={({ sourceEntryId, occurrenceDate, sourceOverrideId }) => {
					send(StudentScheduleEvents.CloseEditorDialog())
					send(
						StudentScheduleEvents.DeleteOccurrence({
							sourceEntryId,
							occurrenceDate,
							...(sourceOverrideId !== undefined ? { sourceOverrideId } : {}),
							updatedAtEpochMs: Date.now()
						})
					)
				}}
			/>

			<RecurringScopeDialog
				pendingAction={pendingRecurringScope}
				onResolve={(choice) => {
					const shouldExpandForSunday = shouldExpandWeekSpanForRecurringChoice(
						choice,
						weekSpan,
						pendingRecurringScope
					)
					send(
						StudentScheduleEvents.ResolveRecurringScope({
							choice,
							updatedAtEpochMs: Date.now()
						})
					)
					if (shouldExpandForSunday) {
						send(StudentScheduleEvents.SetWeekSpan({ weekSpan: 7 }))
					}
				}}
			/>
		</section>
	)
}
