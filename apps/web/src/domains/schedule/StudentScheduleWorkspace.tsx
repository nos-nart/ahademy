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
	projectScheduleRange,
	resolveSpecialDaysInRange,
	SCHEDULE_CATEGORY_STYLE_TABLE,
	type ScheduleEntry,
	type ScheduleOverride,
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
import { useAtomMount, useAtomSet } from "@effect/atom-react"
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
import { type AhademyLocale, useI18n } from "../../i18n"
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
import { ScheduleEntryDialog } from "./ScheduleEntryDialog"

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

function getLocalTodayIsoDate(): IsoDateString {
	return localDateToIsoDate(new Date())
}

function getLocalCurrentMinute(): number {
	const now = new Date()
	return now.getHours() * 60 + now.getMinutes()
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
		target.isContentEditable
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

	const resolvedToday = todayIsoDate ?? getLocalTodayIsoDate()
	const resolvedCurrentMinute = currentMinute ?? getLocalCurrentMinute()

	const root = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined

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
				if (!initializedAnchorMachines.has(machineAtom)) {
					const targetAnchor = initialAnchorDate ?? resolvedToday
					const shouldShowSunday =
						initialAnchorDate === undefined &&
						getIsoWeekdayForDate(targetAnchor) === 7 &&
						current.weekSpan === 6
					if (current.anchorDate !== targetAnchor || shouldShowSunday) {
						queueMicrotask(() => {
							if (!disposed) {
								initializedAnchorMachines.add(machineAtom)
								if (current.anchorDate !== targetAnchor) {
									get.set(
										machineAtom.send,
										StudentScheduleEvents.SetAnchorDate({
											anchorDate: targetAnchor
										})
									)
								}
								if (shouldShowSunday) {
									get.set(
										machineAtom.send,
										StudentScheduleEvents.SetWeekSpan({
											weekSpan: 7
										})
									)
								}
							}
						})
					} else {
						initializedAnchorMachines.add(machineAtom)
					}
				}
				const normalizedSignedInUserId =
					signedInUserId !== null ? signedInUserId.trim() : ""
				if (
					normalizedSignedInUserId.length > 0 &&
					normalizedSignedInUserId !== "guest"
				) {
					const resolvedSignedInUserId = UserId.makeUnsafe(
						normalizedSignedInUserId
					)
					if (current.activeUserId !== resolvedSignedInUserId) {
						queueMicrotask(() => {
							if (!disposed) {
								get.set(
									machineAtom.send,
									StudentScheduleEvents.AttachSignedInUser({
										userId: resolvedSignedInUserId
									})
								)
							}
						})
					}
				} else if (current.activeUserId !== null) {
					queueMicrotask(() => {
						if (!disposed) {
							get.set(
								machineAtom.send,
								StudentScheduleEvents.DetachSignedInUser()
							)
						}
					})
				}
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
					if (
						!(event.metaKey || event.ctrlKey) ||
						event.key.toLowerCase() !== "z" ||
						isEditableElementFocused(event.target)
					) {
						return
					}
					const latest = get.once(machineAtom.result)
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
					if (event.shiftKey) {
						get.set(machineAtom.send, StudentScheduleEvents.Redo())
					} else {
						get.set(machineAtom.send, StudentScheduleEvents.Undo())
					}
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

	const entries = root?.entries ?? EMPTY_SCHEDULE_ENTRIES
	const overrides = root?.overrides ?? EMPTY_SCHEDULE_OVERRIDES
	const viewMode = root?.viewMode ?? "week"
	const weekSpan = root?.weekSpan ?? 6
	const anchorDate = root?.anchorDate ?? initialAnchorDate ?? DEFAULT_SCHEDULE_ANCHOR_DATE
	const visibleCategories =
		root?.visibleCategories ?? ALL_SCHEDULE_BLOCK_CATEGORIES
	const showVietnamHolidays = root?.showVietnamHolidays ?? true
	const showBirthdays = root?.showBirthdays ?? true
	const editorDialog = root?.editorDialog ?? { _tag: "Closed" as const }
	const pendingRecurringScope = root?.pendingRecurringScope ?? null
	const canUndo = (root?.undoStack.length ?? 0) > 0
	const canRedo = (root?.redoStack.length ?? 0) > 0
	const syncStatus = root?.syncStatus ?? "guest_local"

	const maybeExpandWeekSpanForDate = (date: IsoDateString): void => {
		if (weekSpan === 6 && getIsoWeekdayForDate(date) === 7) {
			send(StudentScheduleEvents.SetWeekSpan({ weekSpan: 7 }))
		}
	}

	const weekMonday = useMemo(
		() => getMondayOfWeekIsoDate(anchorDate),
		[anchorDate]
	)

	const monthGrid = useMemo(
		() => getMonthGridRange(anchorDate, true),
		[anchorDate]
	)

	const visibleDays = useMemo<ReadonlyArray<ScheduleGridDayColumn>>(() => {
		if (viewMode === "month") {
			return []
		}
		const startDate = viewMode === "week" ? weekMonday : anchorDate
		const count = viewMode === "week" ? weekSpan : 1
		const columns: Array<ScheduleGridDayColumn> = []
		for (let offset = 0; offset < count; offset += 1) {
			const date = addDaysIsoDate(startDate, offset)
			const weekday = getIsoWeekdayForDate(date)
			const parts = parseIsoDateParts(date)
			columns.push({
				date,
				weekdayShort: t.schedule.weekdaysShort[weekday],
				dayNumber: String(parts?.day ?? ""),
				accessibleLabel: `${t.schedule.weekdaysFull[weekday]} ${date}`,
				isToday: date === resolvedToday
			})
		}
		return columns
	}, [
		anchorDate,
		resolvedToday,
		t.schedule.weekdaysFull,
		t.schedule.weekdaysShort,
		viewMode,
		weekMonday,
		weekSpan
	])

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
		const range =
			viewMode === "month"
				? { startDate: monthGrid.startDate, dayCount: monthGrid.dayCount }
				: viewMode === "week"
					? { startDate: weekMonday, dayCount: weekSpan }
					: { startDate: anchorDate, dayCount: 1 }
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
		monthGrid.dayCount,
		monthGrid.startDate,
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

	const calendarConfig = useMemo(
		() => createLocalizedCalendarConfig(locale, t.schedule),
		[locale, t.schedule]
	)

	const monthWeekdayHeaders = useMemo(
		() => ALL_ISO_WEEKDAYS.map((day) => t.schedule.weekdaysShort[day]),
		[t.schedule.weekdaysShort]
	)

	const monthGridCopy = useMemo<ScheduleMonthGridCopy>(
		() => ({
			gridAriaLabel: t.schedule.monthGridAria,
			moreEventsFormat: t.schedule.monthMoreEventsFormat,
			createOnDateAria: t.schedule.monthCreateOnDateAriaFormat,
			openDayAria: t.schedule.monthOpenDayAriaFormat
		}),
		[t.schedule]
	)

	const anchorDateObject = useMemo(
		() => isoDateToLocalDate(anchorDate),
		[anchorDate]
	)

	const gridCopy = useMemo<ScheduleGridCopy>(
		() => ({
			gridAriaLabel: t.schedule.gridAria,
			eventRoleDescription: t.schedule.gridEventRoleDescription,
			resizeStartLabel: t.schedule.gridResizeStartLabel,
			resizeEndLabel: t.schedule.gridResizeEndLabel,
			draftBlockLabel: t.schedule.gridDraftBlockLabel,
			recurringBadge: t.schedule.gridRecurringBadge,
			overrideBadge: t.schedule.gridOverrideBadge
		}),
		[t.schedule]
	)

	const activePeriodHeading = useMemo(
		() => formatPeriodHeading(viewMode, anchorDate, weekSpan, locale),
		[anchorDate, locale, viewMode, weekSpan]
	)

	const syncBadgeVariant =
		syncStatus === "sync_error"
			? "destructive"
			: syncStatus === "synced"
				? "default"
				: "secondary"

	const renderSidebarInner = () => (
		<>
			<div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b-2 border-border px-3">
				<h1 className="truncate font-serif text-base font-bold tracking-tight text-foreground">
					{t.schedule.workspaceTitle}
				</h1>
				<Button
					type="button"
					size="icon"
					variant="default"
					data-slot="schedule-new-block-btn"
					aria-label={t.schedule.newBlockAria}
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
				<div
					data-slot="schedule-mini-calendar"
					aria-label={t.schedule.miniCalendarAria}
					className="w-full"
				>
					<Calendar
						mode="single"
						weekStartsOn={1}
						fixedWeeks
						captionLayout="dropdown"
						startMonth={resolveCalendarYearRangeBounds("planning").startMonth}
						endMonth={resolveCalendarYearRangeBounds("planning").endMonth}
						selected={anchorDateObject}
						month={anchorDateObject}
						formatters={calendarConfig.compactFormatters}
						labels={calendarConfig.labels}
						onMonthChange={(nextMonth) => {
							send(
								StudentScheduleEvents.SetAnchorDate({
									anchorDate: localDateToIsoDate(nextMonth)
								})
							)
						}}
						onSelect={(selectedDate) => {
							if (selectedDate !== undefined) {
								const nextDate = localDateToIsoDate(selectedDate)
								send(
									StudentScheduleEvents.SetAnchorDate({
										anchorDate: nextDate
									})
								)
								maybeExpandWeekSpanForDate(nextDate)
							}
						}}
						modifiers={{ scheduled: scheduledMonthDates }}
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

				<div data-slot="schedule-category-filters" className="space-y-2">
					<h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						{t.schedule.categoriesHeading}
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
											aria-label={t.schedule.categoryLabels[category]}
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
											{t.schedule.categoryLabels[category]}
										</span>
									</label>
									<span
										data-slot={`schedule-category-hours-${category}`}
										className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground"
									>
										{formatCategoryHours(minutes, t.schedule.hoursFormat)}
									</span>
								</li>
							)
						})}
					</ul>
				</div>

				<div data-slot="schedule-other-calendars" className="space-y-2">
					<h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						{t.schedule.otherCalendarsHeading}
					</h2>
					<ul className="space-y-1.5">
						<li className="flex items-center justify-between gap-2 rounded-sm px-1.5 py-1 hover:bg-muted/50">
							<label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
								<Checkbox
									checked={showVietnamHolidays}
									aria-label={t.schedule.vietnamHolidaysLabel}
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
									{t.schedule.vietnamHolidaysLabel}
								</span>
							</label>
						</li>
						<li className="space-y-1.5 rounded-sm px-1.5 py-1 hover:bg-muted/50">
							<label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
								<Checkbox
									checked={showBirthdays}
									aria-label={t.schedule.birthdaysCalendarLabel}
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
									{t.schedule.birthdaysCalendarLabel}
								</span>
							</label>
							{onUpdateBirthDate !== undefined ? (
								<div className="pl-6">
									<DatePicker
										dataSlot="schedule-sidebar-birthday-picker"
										ariaLabel={t.schedule.birthdaysCalendarLabel}
										placeholder={t.schedule.birthdayFieldPlaceholder}
										clearLabel={t.schedule.birthdayClearAria}
										locale={calendarConfig.intlLocale}
										formatDisplayDate={calendarConfig.formatDisplayDate}
										weekStartsOn={1}
										fixedWeeks
										captionLayout="dropdown"
										startMonth={resolveCalendarYearRangeBounds("birth_date").startMonth}
										endMonth={resolveCalendarYearRangeBounds("birth_date").endMonth}
										reverseYears={resolveCalendarYearRangeBounds("birth_date").reverseYears}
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

				<div data-slot="schedule-next-up" className="space-y-2">
					<h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						{t.schedule.nextUpHeading}
					</h2>
					{upcomingOccurrences.length === 0 ? (
						<p className="rounded-sm border border-dashed border-border px-2.5 py-3 text-xs text-muted-foreground">
							{t.schedule.nextUpEmpty}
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
													StudentScheduleEvents.OpenEditOccurrenceDialog({
														sourceEntryId: occurrence.sourceEntryId,
														occurrenceDate: occurrence.occurrenceDate,
														...(occurrence.sourceOverrideId !== undefined
															? {
																	sourceOverrideId:
																		occurrence.sourceOverrideId
																}
															: {})
													})
												)
											}
											className={`flex w-full flex-col gap-0.5 rounded-sm border border-l-4 px-2.5 py-1.5 text-left transition-colors hover:bg-muted/50 ${styleSpec.tintSurfaceClass} ${styleSpec.accentBorderClass}`}
										>
											<span className="truncate text-xs font-semibold text-foreground">
												{occurrence.title}
											</span>
											<span className="font-mono text-[11px] tabular-nums text-foreground/75">
												{t.schedule.weekdaysShort[weekday]}{" "}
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
					aria-label={t.schedule.homeAria}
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
						{formatSyncStatusLabel(syncStatus, t.schedule)}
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
							<span>{t.schedule.syncRetryButton}</span>
						</Button>
					) : null}
				</div>
			</div>
		</>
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
					{renderSidebarInner()}
				</aside>

				<div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
					<div
						data-slot="schedule-main-canvas"
						className="flex h-full min-h-0 flex-1 flex-col overflow-hidden"
					>
						<header
							data-slot="schedule-toolbar"
							className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-card px-3 py-1.5 sm:px-4"
						>
							<div className="flex min-w-0 items-center gap-2">
								<UiDrawer.Root side="left">
									<UiDrawer.Trigger
										data-slot="schedule-mobile-sidebar-trigger"
										aria-label={t.schedule.openSidebarAria}
										className="inline-flex size-8 shrink-0 items-center justify-center rounded border-2 border-border bg-secondary text-secondary-foreground transition-colors hover:border-primary-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
									>
										<PanelLeftOpen className="size-4" aria-hidden="true" />
									</UiDrawer.Trigger>
									<UiDrawer.Content className="w-[min(20rem,90vw)] bg-card">
										<UiDrawer.Title className="sr-only">
											{t.schedule.workspaceTitle}
										</UiDrawer.Title>
										<UiDrawer.Description className="sr-only">
											{t.schedule.miniCalendarAria}
										</UiDrawer.Description>
										{renderSidebarInner()}
									</UiDrawer.Content>
								</UiDrawer.Root>
								<Button
									type="button"
									size="icon"
									variant="default"
									aria-label={t.schedule.newBlockAria}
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
										maybeExpandWeekSpanForDate(resolvedToday)
									}}
								>
									{t.schedule.todayButton}
								</Button>
								<ButtonGroup>
									<Button
										type="button"
										size="icon"
										variant="secondary"
										data-slot="schedule-prev-btn"
										aria-label={t.schedule.prevPeriodAria}
										className="size-7"
										onClick={() =>
											send(
												StudentScheduleEvents.StepAnchorDate({ direction: -1 })
											)
										}
									>
										<ChevronLeft className="size-4" aria-hidden="true" />
									</Button>
									<Button
										type="button"
										size="icon"
										variant="secondary"
										data-slot="schedule-next-btn"
										aria-label={t.schedule.nextPeriodAria}
										className="size-7"
										onClick={() =>
											send(
												StudentScheduleEvents.StepAnchorDate({ direction: 1 })
											)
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
								<ButtonGroup aria-label={t.schedule.viewModeAria}>
									<Button
										type="button"
										size="xs"
										variant={viewMode === "day" ? "default" : "secondary"}
										data-slot="schedule-view-day-btn"
										onClick={() =>
											send(
												StudentScheduleEvents.SetViewMode({ viewMode: "day" })
											)
										}
									>
										{t.schedule.viewDay}
									</Button>
									<Button
										type="button"
										size="xs"
										variant={viewMode === "week" ? "default" : "secondary"}
										data-slot="schedule-view-week-btn"
										onClick={() =>
											send(
												StudentScheduleEvents.SetViewMode({ viewMode: "week" })
											)
										}
									>
										{t.schedule.viewWeek}
									</Button>
									<Button
										type="button"
										size="xs"
										variant={viewMode === "month" ? "default" : "secondary"}
										data-slot="schedule-view-month-btn"
										onClick={() =>
											send(
												StudentScheduleEvents.SetViewMode({ viewMode: "month" })
											)
										}
									>
										{t.schedule.viewMonth}
									</Button>
								</ButtonGroup>

								{viewMode === "week" ? (
									<ButtonGroup aria-label={t.schedule.weekSpanAria}>
										<Button
											type="button"
											size="xs"
											variant={weekSpan === 6 ? "default" : "secondary"}
											data-slot="schedule-span-6-btn"
											onClick={() =>
												send(StudentScheduleEvents.SetWeekSpan({ weekSpan: 6 }))
											}
										>
											{t.schedule.span6Days}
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
											{t.schedule.span7Days}
										</Button>
									</ButtonGroup>
								) : null}

								<ButtonGroup>
									<Button
										type="button"
										size="icon"
										variant="secondary"
										data-slot="schedule-undo-btn"
										aria-label={t.schedule.undoAria}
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
										aria-label={t.schedule.redoAria}
										disabled={!canRedo}
										className="size-7"
										onClick={() => send(StudentScheduleEvents.Redo())}
									>
										<Redo2 className="size-3.5" aria-hidden="true" />
									</Button>
								</ButtonGroup>
							</div>
						</header>

						{viewMode === "month" ? (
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
									maybeExpandWeekSpanForDate(date)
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
										StudentScheduleEvents.OpenEditOccurrenceDialog({
											sourceEntryId: occurrence.sourceEntryId,
											occurrenceDate: occurrence.occurrenceDate,
											...(occurrence.sourceOverrideId !== undefined
												? { sourceOverrideId: occurrence.sourceOverrideId }
												: {})
										})
									)
								}
							/>
						) : (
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
											sourceEntryId: occurrence.sourceEntryId,
											occurrenceDate: occurrence.occurrenceDate,
											...(occurrence.sourceOverrideId !== undefined
												? { sourceOverrideId: occurrence.sourceOverrideId }
												: {}),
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
											sourceEntryId: occurrence.sourceEntryId,
											occurrenceDate: occurrence.occurrenceDate,
											...(occurrence.sourceOverrideId !== undefined
												? { sourceOverrideId: occurrence.sourceOverrideId }
												: {}),
											targetStartMinute,
											targetEndMinute,
											updatedAtEpochMs: Date.now()
										})
									)
								}
								onDeleteOccurrence={(occurrence) =>
									send(
										StudentScheduleEvents.DeleteOccurrence({
											sourceEntryId: occurrence.sourceEntryId,
											occurrenceDate: occurrence.occurrenceDate,
											...(occurrence.sourceOverrideId !== undefined
												? { sourceOverrideId: occurrence.sourceOverrideId }
												: {}),
											updatedAtEpochMs: Date.now()
										})
									)
								}
								onSelectOccurrence={(occurrence) =>
									send(
										StudentScheduleEvents.OpenEditOccurrenceDialog({
											sourceEntryId: occurrence.sourceEntryId,
											occurrenceDate: occurrence.occurrenceDate,
											...(occurrence.sourceOverrideId !== undefined
												? { sourceOverrideId: occurrence.sourceOverrideId }
												: {})
										})
									)
								}
							/>
						)}
					</div>
				</div>
			</div>

			<ScheduleEntryDialog
				editorDialog={editorDialog}
				entries={entries}
				overrides={overrides}
				onClose={() => send(StudentScheduleEvents.CloseEditorDialog())}
				onSubmit={(submission) => {
					const includesSunday =
						submission.recurrenceKind === "OneOffEntry"
							? getIsoWeekdayForDate(submission.date) === 7
							: submission.daysOfWeek !== undefined &&
								submission.daysOfWeek.includes(7)
					const opensRecurringPrompt =
						submission.mode === "edit" &&
						editorDialog._tag === "EditingOccurrence" &&
						editorDialog.isRecurring
					send(
						StudentScheduleEvents.SubmitEditorDialog({
							...submission,
							updatedAtEpochMs: Date.now()
						})
					)
					if (!opensRecurringPrompt && includesSunday && weekSpan === 6) {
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
					const shouldExpandForSunday = (() => {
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
					})()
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
