import { Effect, Option, Schema } from "effect"
import { Subject } from "../../curriculum"
import { InvalidScheduleTimeRangeError } from "../../errors"
import {
	ConceptId,
	ExamId,
	ScheduleEntryId,
	ScheduleOverrideId,
	UserId
} from "../../ids"

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const DAYS_IN_MONTH_COMMON = [
	31,
	28,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
] as const

export function isLeapYear(year: number): boolean {
	return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function daysInMonth(year: number, month: number): number {
	if (month === 2) {
		return isLeapYear(year) ? 29 : 28
	}
	return DAYS_IN_MONTH_COMMON[month - 1] ?? 0
}

export function parseIsoDateParts(value: string): {
	readonly year: number
	readonly month: number
	readonly day: number
} | null {
	const match = ISO_DATE_PATTERN.exec(value)
	if (match === null) {
		return null
	}
	const year = Number(match[1])
	const month = Number(match[2])
	const day = Number(match[3])
	if (
		!Number.isInteger(year) ||
		!Number.isInteger(month) ||
		!Number.isInteger(day) ||
		year < 1 ||
		month < 1 ||
		month > 12
	) {
		return null
	}
	const maxDay = daysInMonth(year, month)
	if (day < 1 || day > maxDay) {
		return null
	}
	return { year, month, day }
}

export function isValidIsoDateString(value: string): boolean {
	return parseIsoDateParts(value) !== null
}

export const IsoDateString = Schema.String.check(
	Schema.makeFilter(
		(value) =>
			isValidIsoDateString(value) ||
			"Invalid ISO calendar date (expected YYYY-MM-DD)"
	)
)
export type IsoDateString = typeof IsoDateString.Type

export const ALL_ISO_WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const
export const IsoWeekday = Schema.Literals(ALL_ISO_WEEKDAYS)
export type IsoWeekday = typeof IsoWeekday.Type

const ISO_WEEKDAY_BY_UTC_DAY: readonly [
	IsoWeekday,
	IsoWeekday,
	IsoWeekday,
	IsoWeekday,
	IsoWeekday,
	IsoWeekday,
	IsoWeekday
] = [7, 1, 2, 3, 4, 5, 6]

export function addDaysIsoDate(
	date: IsoDateString,
	days: number
): IsoDateString {
	const parts = parseIsoDateParts(date)
	if (parts === null || !Number.isFinite(days)) {
		return date
	}
	const dt = new Date(0)
	dt.setUTCFullYear(parts.year, parts.month - 1, parts.day + Math.trunc(days))
	const utcYear = dt.getUTCFullYear()
	if (!Number.isFinite(utcYear)) {
		return days >= 0 ? "9999-12-31" : "0001-01-01"
	}
	if (utcYear < 1) {
		return "0001-01-01"
	}
	if (utcYear > 9999) {
		return "9999-12-31"
	}
	const year = String(utcYear).padStart(4, "0")
	const month = String(dt.getUTCMonth() + 1).padStart(2, "0")
	const day = String(dt.getUTCDate()).padStart(2, "0")
	return `${year}-${month}-${day}`
}

export function getIsoWeekdayForDate(date: IsoDateString): IsoWeekday {
	const parts = parseIsoDateParts(date)
	if (parts === null) {
		return 1
	}
	const dt = new Date(0)
	dt.setUTCFullYear(parts.year, parts.month - 1, parts.day)
	const utcDay = dt.getUTCDay()
	return ISO_WEEKDAY_BY_UTC_DAY[utcDay] ?? 1
}

export function getMondayOfWeekIsoDate(date: IsoDateString): IsoDateString {
	const weekday = getIsoWeekdayForDate(date)
	return addDaysIsoDate(date, -(weekday - 1))
}

function formatIsoDateParts(
	year: number,
	month: number,
	day: number
): IsoDateString {
	const y = String(year).padStart(4, "0")
	const m = String(month).padStart(2, "0")
	const d = String(day).padStart(2, "0")
	return `${y}-${m}-${d}`
}

export function shiftIsoDateByMonths(
	date: IsoDateString,
	monthDelta: number
): IsoDateString {
	const parts = parseIsoDateParts(date)
	if (parts === null || !Number.isFinite(monthDelta)) {
		return date
	}
	const totalMonths =
		parts.year * 12 + (parts.month - 1) + Math.trunc(monthDelta)
	const targetYear = Math.floor(totalMonths / 12)
	if (targetYear < 1) {
		return formatIsoDateParts(1, 1, Math.min(parts.day, daysInMonth(1, 1)))
	}
	if (targetYear > 9999) {
		return formatIsoDateParts(9999, 12, Math.min(parts.day, daysInMonth(9999, 12)))
	}
	const targetMonth = totalMonths - targetYear * 12 + 1
	const clampedDay = Math.min(parts.day, daysInMonth(targetYear, targetMonth))
	return formatIsoDateParts(targetYear, targetMonth, clampedDay)
}

export interface MonthGridRange {
	readonly monthYear: number
	readonly monthIndex: number
	readonly startDate: IsoDateString
	readonly dayCount: number
	readonly dates: ReadonlyArray<IsoDateString>
}

export function getMonthGridRange(
	anchorDate: IsoDateString,
	fixedSixWeeks = true
): MonthGridRange {
	const parts = parseIsoDateParts(anchorDate) ?? {
		year: 2026,
		month: 1,
		day: 1
	}
	const firstOfMonth = formatIsoDateParts(parts.year, parts.month, 1)
	const leadingDays = getIsoWeekdayForDate(firstOfMonth) - 1
	const startDate = addDaysIsoDate(firstOfMonth, -leadingDays)
	const monthDays = daysInMonth(parts.year, parts.month)
	const dayCount = fixedSixWeeks
		? 42
		: Math.ceil((leadingDays + monthDays) / 7) * 7
	const dates: Array<IsoDateString> = []
	for (let offset = 0; offset < dayCount; offset += 1) {
		dates.push(addDaysIsoDate(startDate, offset))
	}
	return {
		monthYear: parts.year,
		monthIndex: parts.month - 1,
		startDate,
		dayCount,
		dates
	}
}

export function compareIsoDateStrings(
	a: IsoDateString,
	b: IsoDateString
): number {
	return a < b ? -1 : a > b ? 1 : 0
}

const MS_PER_UTC_DAY = 86_400_000

const toExactUtcDateEpochMs = (year: number, month: number, day: number): number => {
	const dt = new Date(0)
	dt.setUTCFullYear(year, month - 1, day)
	return dt.getTime()
}

export function diffIsoDatesInDays(
	fromDate: IsoDateString,
	toDate: IsoDateString
): number {
	const fromParts = parseIsoDateParts(fromDate)
	const toParts = parseIsoDateParts(toDate)
	if (fromParts === null || toParts === null) {
		return 0
	}
	const fromUtcMs = toExactUtcDateEpochMs(
		fromParts.year,
		fromParts.month,
		fromParts.day
	)
	const toUtcMs = toExactUtcDateEpochMs(
		toParts.year,
		toParts.month,
		toParts.day
	)
	return Math.round((toUtcMs - fromUtcMs) / MS_PER_UTC_DAY)
}

export const SCHEDULE_MIN_MINUTE = 0
export const SCHEDULE_MAX_MINUTE = 1440
export const SCHEDULE_MINUTE_STEP = 15
export const SCHEDULE_MIN_DURATION_MINUTES = 15

export const ScheduleMinute = Schema.Int.check(
	Schema.isBetween({
		minimum: SCHEDULE_MIN_MINUTE,
		maximum: SCHEDULE_MAX_MINUTE
	}),
	Schema.isMultipleOf(SCHEDULE_MINUTE_STEP)
)
export type ScheduleMinute = typeof ScheduleMinute.Type

export function formatScheduleMinute(minute: number): string {
	if (!Number.isFinite(minute)) {
		return "00:00"
	}
	const clamped = Math.max(
		SCHEDULE_MIN_MINUTE,
		Math.min(SCHEDULE_MAX_MINUTE, Math.floor(minute))
	)
	const hours = Math.floor(clamped / 60)
	const mins = clamped % 60
	return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`
}

export function getScheduleTimeRangeError(
	startMinute: number,
	endMinute: number
): InvalidScheduleTimeRangeError | null {
	if (!Number.isInteger(startMinute) || !Number.isInteger(endMinute)) {
		return new InvalidScheduleTimeRangeError({
			startMinute: Number.isFinite(startMinute) ? Math.trunc(startMinute) : 0,
			endMinute: Number.isFinite(endMinute) ? Math.trunc(endMinute) : 0,
			reason: "Start and end minutes must be integers."
		})
	}
	if (
		startMinute < SCHEDULE_MIN_MINUTE ||
		startMinute > SCHEDULE_MAX_MINUTE ||
		endMinute < SCHEDULE_MIN_MINUTE ||
		endMinute > SCHEDULE_MAX_MINUTE
	) {
		return new InvalidScheduleTimeRangeError({
			startMinute,
			endMinute,
			reason: "Minutes must be within 0 through 1440."
		})
	}
	if (
		startMinute % SCHEDULE_MINUTE_STEP !== 0 ||
		endMinute % SCHEDULE_MINUTE_STEP !== 0
	) {
		return new InvalidScheduleTimeRangeError({
			startMinute,
			endMinute,
			reason: "Start and end minutes must align to 15-minute increments."
		})
	}
	if (startMinute >= endMinute) {
		return new InvalidScheduleTimeRangeError({
			startMinute,
			endMinute,
			reason: "Start minute must be strictly before end minute."
		})
	}
	if (endMinute - startMinute < SCHEDULE_MIN_DURATION_MINUTES) {
		return new InvalidScheduleTimeRangeError({
			startMinute,
			endMinute,
			reason: "Duration must be at least 15 minutes."
		})
	}
	return null
}

export function validateScheduleTimeRange(
	startMinute: number,
	endMinute: number
): Effect.Effect<
	{
		readonly startMinute: ScheduleMinute
		readonly endMinute: ScheduleMinute
	},
	InvalidScheduleTimeRangeError
> {
	const error = getScheduleTimeRangeError(startMinute, endMinute)
	if (error !== null) {
		return Effect.fail(error)
	}
	return Effect.succeed({
		startMinute,
		endMinute
	})
}

export const ALL_SCHEDULE_BLOCK_CATEGORIES = [
	"school_class",
	"extra_class",
	"meeting",
	"study_block",
	"exam_deadline"
] as const

export const ScheduleBlockCategory = Schema.Literals(
	ALL_SCHEDULE_BLOCK_CATEGORIES
)
export type ScheduleBlockCategory = typeof ScheduleBlockCategory.Type

export interface ScheduleCategoryStyleSpec {
	readonly category: ScheduleBlockCategory
	readonly hueToken: string
	readonly accentBorderClass: string
	readonly tintSurfaceClass: string
	readonly dotClass: string
	readonly badgeClass: string
	readonly inkClass: string
}

export const SCHEDULE_CATEGORY_STYLE_TABLE: Readonly<
	Record<ScheduleBlockCategory, ScheduleCategoryStyleSpec>
> = {
	school_class: {
		category: "school_class",
		hueToken: "primary",
		accentBorderClass: "border-l-primary-border",
		tintSurfaceClass:
			"bg-primary/12 border-primary-border/60 dark:bg-primary/20 dark:border-primary-border/75",
		dotClass: "bg-primary",
		badgeClass:
			"bg-primary/15 text-accent-ink border-primary-border/50 dark:bg-primary/22 dark:border-primary-border/70",
		inkClass: "text-foreground"
	},
	extra_class: {
		category: "extra_class",
		hueToken: "warning",
		accentBorderClass: "border-l-warning-border",
		tintSurfaceClass:
			"bg-warning/15 border-warning-border/60 dark:bg-warning/20 dark:border-warning-border/75",
		dotClass: "bg-warning",
		badgeClass:
			"bg-warning/15 text-warning-border border-warning-border/50 dark:bg-warning/22 dark:border-warning-border/70",
		inkClass: "text-foreground"
	},
	meeting: {
		category: "meeting",
		hueToken: "violet",
		accentBorderClass: "border-l-violet-600 dark:border-l-violet-400",
		tintSurfaceClass:
			"bg-violet-500/12 border-violet-600/50 dark:bg-violet-500/22 dark:border-violet-400/65",
		dotClass: "bg-violet-600 dark:bg-violet-400",
		badgeClass:
			"bg-violet-500/15 text-violet-700 dark:bg-violet-500/22 dark:text-violet-300 border-violet-600/40 dark:border-violet-400/60",
		inkClass: "text-foreground"
	},
	study_block: {
		category: "study_block",
		hueToken: "success",
		accentBorderClass: "border-l-success-border",
		tintSurfaceClass:
			"bg-success/12 border-success-border/60 dark:bg-success/20 dark:border-success-border/75",
		dotClass: "bg-success",
		badgeClass:
			"bg-success/15 text-success-border border-success-border/50 dark:bg-success/22 dark:border-success-border/70",
		inkClass: "text-foreground"
	},
	exam_deadline: {
		category: "exam_deadline",
		hueToken: "destructive",
		accentBorderClass: "border-l-destructive-border",
		tintSurfaceClass:
			"bg-destructive/15 border-destructive-border/60 dark:bg-destructive/22 dark:border-destructive-border/75",
		dotClass: "bg-destructive-border dark:bg-destructive",
		badgeClass:
			"bg-destructive/15 text-destructive-border border-destructive-border/50 dark:bg-destructive/22 dark:border-destructive-border/70",
		inkClass: "text-foreground"
	}
}

export const SCHEDULE_MIN_UPDATED_AT_EPOCH_MS = 0
export const SCHEDULE_MAX_UPDATED_AT_EPOCH_MS = 253_402_300_799_999

export const ScheduleTimestampEpochMs = Schema.Int.check(
	Schema.isBetween({
		minimum: SCHEDULE_MIN_UPDATED_AT_EPOCH_MS,
		maximum: SCHEDULE_MAX_UPDATED_AT_EPOCH_MS
	})
)
export type ScheduleTimestampEpochMs = typeof ScheduleTimestampEpochMs.Type

export const ScheduleNonEmptyTrimmedString = Schema.NonEmptyString.check(
	Schema.makeFilter(
		(value) =>
			value.trim().length > 0 || "Value must not be empty or whitespace-only"
	)
)
export type ScheduleNonEmptyTrimmedString =
	typeof ScheduleNonEmptyTrimmedString.Type

export const ScheduleNonEmptyUserId = UserId.check(
	Schema.makeFilter(
		(value) => value.trim().length > 0 || "UserId must not be empty"
	)
)
export type ScheduleNonEmptyUserId = typeof ScheduleNonEmptyUserId.Type

export const ScheduleNonEmptyEntryId = ScheduleEntryId.check(
	Schema.makeFilter(
		(value) => value.trim().length > 0 || "ScheduleEntryId must not be empty"
	)
)
export type ScheduleNonEmptyEntryId = typeof ScheduleNonEmptyEntryId.Type

export const ScheduleNonEmptyOverrideId = ScheduleOverrideId.check(
	Schema.makeFilter(
		(value) =>
			value.trim().length > 0 || "ScheduleOverrideId must not be empty"
	)
)
export type ScheduleNonEmptyOverrideId = typeof ScheduleNonEmptyOverrideId.Type

const SHARED_SCHEDULE_ENTRY_FIELDS = {
	entryId: ScheduleNonEmptyEntryId,
	title: ScheduleNonEmptyTrimmedString,
	category: ScheduleBlockCategory,
	subject: Schema.optional(Subject),
	teacherOrHost: Schema.optional(Schema.String),
	locationOrLink: Schema.optional(Schema.String),
	notes: Schema.optional(Schema.String),
	startMinute: ScheduleMinute,
	endMinute: ScheduleMinute,
	linkedConceptId: Schema.optional(ConceptId),
	linkedExamId: Schema.optional(ExamId),
	updatedAtEpochMs: ScheduleTimestampEpochMs
}

export const RecurringWeeklyEntry = Schema.Struct({
	_tag: Schema.Literal("RecurringWeeklyEntry"),
	...SHARED_SCHEDULE_ENTRY_FIELDS,
	daysOfWeek: Schema.NonEmptyArray(IsoWeekday),
	effectiveFrom: Schema.optional(IsoDateString),
	effectiveUntil: Schema.optional(IsoDateString)
}).check(
	Schema.makeFilter(
		(entry) =>
			entry.startMinute < entry.endMinute ||
			"startMinute must be strictly before endMinute"
	),
	Schema.makeFilter(
		(entry) =>
			entry.effectiveFrom === undefined ||
			entry.effectiveUntil === undefined ||
			compareIsoDateStrings(entry.effectiveFrom, entry.effectiveUntil) <= 0 ||
			"effectiveFrom must be on or before effectiveUntil"
	)
)
export type RecurringWeeklyEntry = typeof RecurringWeeklyEntry.Type

export const OneOffEntry = Schema.Struct({
	_tag: Schema.Literal("OneOffEntry"),
	...SHARED_SCHEDULE_ENTRY_FIELDS,
	date: IsoDateString
}).check(
	Schema.makeFilter(
		(entry) =>
			entry.startMinute < entry.endMinute ||
			"startMinute must be strictly before endMinute"
	)
)
export type OneOffEntry = typeof OneOffEntry.Type

export const ScheduleEntry = Schema.Union([RecurringWeeklyEntry, OneOffEntry])
export type ScheduleEntry = typeof ScheduleEntry.Type

export const CancelledOccurrence = Schema.Struct({
	_tag: Schema.Literal("CancelledOccurrence"),
	overrideId: ScheduleNonEmptyOverrideId,
	entryId: ScheduleNonEmptyEntryId,
	occurrenceDate: IsoDateString,
	updatedAtEpochMs: ScheduleTimestampEpochMs
})
export type CancelledOccurrence = typeof CancelledOccurrence.Type

export const RescheduledOccurrence = Schema.Struct({
	_tag: Schema.Literal("RescheduledOccurrence"),
	overrideId: ScheduleNonEmptyOverrideId,
	entryId: ScheduleNonEmptyEntryId,
	occurrenceDate: IsoDateString,
	replacementDate: IsoDateString,
	replacementStartMinute: ScheduleMinute,
	replacementEndMinute: ScheduleMinute,
	patchedTitle: Schema.optional(ScheduleNonEmptyTrimmedString),
	patchedLocationOrLink: Schema.optional(Schema.String),
	patchedNotes: Schema.optional(Schema.String),
	updatedAtEpochMs: ScheduleTimestampEpochMs
}).check(
	Schema.makeFilter(
		(override) =>
			override.replacementStartMinute < override.replacementEndMinute ||
			"replacementStartMinute must be strictly before replacementEndMinute"
	)
)
export type RescheduledOccurrence = typeof RescheduledOccurrence.Type

export const ScheduleOverride = Schema.Union([
	CancelledOccurrence,
	RescheduledOccurrence
])
export type ScheduleOverride = typeof ScheduleOverride.Type

export const StudentScheduleSnapshot = Schema.Struct({
	entries: Schema.Array(ScheduleEntry),
	overrides: Schema.Array(ScheduleOverride)
})
export type StudentScheduleSnapshot = typeof StudentScheduleSnapshot.Type

export const EMPTY_STUDENT_SCHEDULE_SNAPSHOT: StudentScheduleSnapshot = {
	entries: [],
	overrides: []
}

export const StudentScheduleSnapshotJson = Schema.fromJsonString(
	StudentScheduleSnapshot
)

export function encodeStudentScheduleSnapshotJson(
	snapshot: StudentScheduleSnapshot
): string {
	return Schema.encodeSync(StudentScheduleSnapshotJson)(snapshot)
}

export function decodeStudentScheduleSnapshotJson(
	raw: string | null | undefined
): StudentScheduleSnapshot {
	if (raw === null || raw === undefined || raw.trim().length === 0) {
		return EMPTY_STUDENT_SCHEDULE_SNAPSHOT
	}
	return Option.getOrElse(
		Schema.decodeUnknownOption(StudentScheduleSnapshotJson)(raw),
		() => EMPTY_STUDENT_SCHEDULE_SNAPSHOT
	)
}

export const ScheduleViewMode = Schema.Literals(["day", "week", "month"])
export type ScheduleViewMode = typeof ScheduleViewMode.Type

export const ScheduleWeekSpan = Schema.Literals([6, 7])
export type ScheduleWeekSpan = typeof ScheduleWeekSpan.Type

export const ScheduleSyncStatus = Schema.Literals([
	"guest_local",
	"syncing",
	"synced",
	"sync_error"
])
export type ScheduleSyncStatus = typeof ScheduleSyncStatus.Type

export const ScheduleRecurringScopeChoice = Schema.Literals([
	"only_this_date",
	"every_week",
	"cancel"
])
export type ScheduleRecurringScopeChoice =
	typeof ScheduleRecurringScopeChoice.Type

export const ScheduleEditorDialogState = Schema.Union([
	Schema.Struct({
		_tag: Schema.Literal("Closed")
	}),
	Schema.Struct({
		_tag: Schema.Literal("Creating"),
		date: IsoDateString,
		startMinute: ScheduleMinute,
		endMinute: ScheduleMinute,
		defaultCategory: ScheduleBlockCategory
	}),
	Schema.Struct({
		_tag: Schema.Literal("EditingOccurrence"),
		sourceEntryId: ScheduleNonEmptyEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId),
		isRecurring: Schema.Boolean
	})
])
export type ScheduleEditorDialogState = typeof ScheduleEditorDialogState.Type

export const PendingRecurringScopeAction = Schema.Union([
	Schema.Struct({
		_tag: Schema.Literal("MoveOccurrence"),
		entryId: ScheduleNonEmptyEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId),
		targetDate: IsoDateString,
		targetStartMinute: ScheduleMinute,
		targetEndMinute: ScheduleMinute
	}).check(
		Schema.makeFilter(
			(action) =>
				action.targetStartMinute < action.targetEndMinute ||
				"targetStartMinute must be strictly before targetEndMinute"
		)
	),
	Schema.Struct({
		_tag: Schema.Literal("ResizeOccurrence"),
		entryId: ScheduleNonEmptyEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId),
		targetStartMinute: ScheduleMinute,
		targetEndMinute: ScheduleMinute
	}).check(
		Schema.makeFilter(
			(action) =>
				action.targetStartMinute < action.targetEndMinute ||
				"targetStartMinute must be strictly before targetEndMinute"
		)
	),
	Schema.Struct({
		_tag: Schema.Literal("DeleteOccurrence"),
		entryId: ScheduleNonEmptyEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId)
	}),
	Schema.Struct({
		_tag: Schema.Literal("EditOccurrence"),
		entryId: ScheduleNonEmptyEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId),
		recurrenceKind: Schema.Literals(["RecurringWeeklyEntry", "OneOffEntry"]),
		title: ScheduleNonEmptyTrimmedString,
		category: ScheduleBlockCategory,
		subject: Schema.optional(Subject),
		teacherOrHost: Schema.optional(Schema.String),
		locationOrLink: Schema.optional(Schema.String),
		notes: Schema.optional(Schema.String),
		date: IsoDateString,
		daysOfWeek: Schema.optional(Schema.NonEmptyArray(IsoWeekday)),
		effectiveFrom: Schema.optional(IsoDateString),
		effectiveUntil: Schema.optional(IsoDateString),
		startMinute: ScheduleMinute,
		endMinute: ScheduleMinute,
		linkedConceptId: Schema.optional(ConceptId),
		linkedExamId: Schema.optional(ExamId)
	}).check(
		Schema.makeFilter(
			(action) =>
				action.startMinute < action.endMinute ||
				"startMinute must be strictly before endMinute"
		),
		Schema.makeFilter(
			(action) =>
				action.recurrenceKind !== "RecurringWeeklyEntry" ||
				action.effectiveFrom === undefined ||
				action.effectiveUntil === undefined ||
				compareIsoDateStrings(action.effectiveFrom, action.effectiveUntil) <=
					0 ||
				"effectiveFrom must be on or before effectiveUntil"
		)
	)
])
export type PendingRecurringScopeAction =
	typeof PendingRecurringScopeAction.Type

export function compactOptionalScheduleString(
	value: string | undefined
): string | undefined {
	if (value === undefined) {
		return undefined
	}
	const trimmed = value.trim()
	return trimmed.length > 0 ? trimmed : undefined
}
