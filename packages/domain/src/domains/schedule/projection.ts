import type { Subject } from "../../curriculum"
import type {
	ConceptId,
	ExamId,
	ScheduleEntryId,
	ScheduleOverrideId
} from "../../ids"
import {
	addDaysIsoDate,
	compareIsoDateStrings,
	getIsoWeekdayForDate,
	type IsoDateString,
	type IsoWeekday,
	type ScheduleBlockCategory,
	type ScheduleEntry,
	type ScheduleMinute,
	type ScheduleOverride
} from "./schema"

export interface ProjectedScheduleOccurrence {
	readonly occurrenceKey: string
	readonly sourceEntryId: ScheduleEntryId
	readonly sourceOverrideId?: ScheduleOverrideId
	readonly isRecurring: boolean
	readonly isOverride: boolean
	readonly occurrenceDate: IsoDateString
	readonly date: IsoDateString
	readonly dayOfWeek: IsoWeekday
	readonly startMinute: ScheduleMinute
	readonly endMinute: ScheduleMinute
	readonly category: ScheduleBlockCategory
	readonly title: string
	readonly subject?: Subject
	readonly teacherOrHost?: string
	readonly locationOrLink?: string
	readonly notes?: string
	readonly linkedConceptId?: ConceptId
	readonly linkedExamId?: ExamId
}

const makeOverrideKey = (
	entryId: ScheduleEntryId,
	occurrenceDate: IsoDateString
): string => `${entryId}::${occurrenceDate}`

const buildOptionalOccurrenceMetadata = (fields: {
	readonly subject?: Subject | undefined
	readonly teacherOrHost?: string | undefined
	readonly locationOrLink?: string | undefined
	readonly notes?: string | undefined
	readonly linkedConceptId?: ConceptId | undefined
	readonly linkedExamId?: ExamId | undefined
}) => ({
	...(fields.subject !== undefined ? { subject: fields.subject } : {}),
	...(fields.teacherOrHost !== undefined
		? { teacherOrHost: fields.teacherOrHost }
		: {}),
	...(fields.locationOrLink !== undefined &&
	fields.locationOrLink.trim().length > 0
		? { locationOrLink: fields.locationOrLink }
		: {}),
	...(fields.notes !== undefined && fields.notes.trim().length > 0
		? { notes: fields.notes }
		: {}),
	...(fields.linkedConceptId !== undefined
		? { linkedConceptId: fields.linkedConceptId }
		: {}),
	...(fields.linkedExamId !== undefined
		? { linkedExamId: fields.linkedExamId }
		: {})
})

export function projectScheduleRange(
	entries: ReadonlyArray<ScheduleEntry>,
	overrides: ReadonlyArray<ScheduleOverride>,
	startDate: IsoDateString,
	dayCount: number
): ReadonlyArray<ProjectedScheduleOccurrence> {
	if (!Number.isFinite(dayCount)) {
		return []
	}
	const clampedDays = Math.max(0, Math.floor(dayCount))
	if (clampedDays === 0) {
		return []
	}

	const windowDates: Array<IsoDateString> = []
	for (let offset = 0; offset < clampedDays; offset += 1) {
		const nextDate = addDaysIsoDate(startDate, offset)
		if (windowDates.length === 0 || windowDates[windowDates.length - 1] !== nextDate) {
			windowDates.push(nextDate)
		}
	}
	const endDate = windowDates[windowDates.length - 1]
	if (endDate === undefined) {
		return []
	}

	const entryById = new Map<ScheduleEntryId, ScheduleEntry>()
	for (const entry of entries) {
		entryById.set(entry.entryId, entry)
	}

	const overrideByKey = new Map<string, ScheduleOverride>()
	for (const override of overrides) {
		const key = makeOverrideKey(override.entryId, override.occurrenceDate)
		const existing = overrideByKey.get(key)
		if (
			existing === undefined ||
			existing.updatedAtEpochMs <= override.updatedAtEpochMs
		) {
			overrideByKey.set(key, override)
		}
	}

	const projected: Array<ProjectedScheduleOccurrence> = []

	for (const date of windowDates) {
		const dayOfWeek = getIsoWeekdayForDate(date)
		for (const entry of entries) {
			if (entry._tag === "OneOffEntry") {
				if (entry.date !== date) {
					continue
				}
				projected.push({
					occurrenceKey: `oneoff:${entry.entryId}`,
					sourceEntryId: entry.entryId,
					isRecurring: false,
					isOverride: false,
					occurrenceDate: date,
					date,
					dayOfWeek,
					startMinute: entry.startMinute,
					endMinute: entry.endMinute,
					category: entry.category,
					title: entry.title,
					...buildOptionalOccurrenceMetadata({
						subject: entry.subject,
						teacherOrHost: entry.teacherOrHost,
						locationOrLink: entry.locationOrLink,
						notes: entry.notes,
						linkedConceptId: entry.linkedConceptId,
						linkedExamId: entry.linkedExamId
					})
				})
				continue
			}

			if (
				entry.effectiveFrom !== undefined &&
				compareIsoDateStrings(date, entry.effectiveFrom) < 0
			) {
				continue
			}
			if (
				entry.effectiveUntil !== undefined &&
				compareIsoDateStrings(date, entry.effectiveUntil) > 0
			) {
				continue
			}
			if (!entry.daysOfWeek.includes(dayOfWeek)) {
				continue
			}

			const override = overrideByKey.get(makeOverrideKey(entry.entryId, date))
			if (override !== undefined) {
				continue
			}

			projected.push({
				occurrenceKey: `recurring:${entry.entryId}:${date}`,
				sourceEntryId: entry.entryId,
				isRecurring: true,
				isOverride: false,
				occurrenceDate: date,
				date,
				dayOfWeek,
				startMinute: entry.startMinute,
				endMinute: entry.endMinute,
				category: entry.category,
				title: entry.title,
				...buildOptionalOccurrenceMetadata({
					subject: entry.subject,
					teacherOrHost: entry.teacherOrHost,
					locationOrLink: entry.locationOrLink,
					notes: entry.notes,
					linkedConceptId: entry.linkedConceptId,
					linkedExamId: entry.linkedExamId
				})
			})
		}
	}

	for (const override of overrideByKey.values()) {
		if (override._tag !== "RescheduledOccurrence") {
			continue
		}
		if (
			compareIsoDateStrings(override.replacementDate, startDate) < 0 ||
			compareIsoDateStrings(override.replacementDate, endDate) > 0
		) {
			continue
		}
		const parent = entryById.get(override.entryId)
		if (parent === undefined || parent._tag !== "RecurringWeeklyEntry") {
			continue
		}
		if (
			parent.effectiveFrom !== undefined &&
			compareIsoDateStrings(override.occurrenceDate, parent.effectiveFrom) < 0
		) {
			continue
		}
		if (
			parent.effectiveUntil !== undefined &&
			compareIsoDateStrings(override.occurrenceDate, parent.effectiveUntil) > 0
		) {
			continue
		}
		if (
			!parent.daysOfWeek.includes(getIsoWeekdayForDate(override.occurrenceDate))
		) {
			continue
		}

		projected.push({
			occurrenceKey: `override:${override.overrideId}:${override.occurrenceDate}`,
			sourceEntryId: parent.entryId,
			sourceOverrideId: override.overrideId,
			isRecurring: true,
			isOverride: true,
			occurrenceDate: override.occurrenceDate,
			date: override.replacementDate,
			dayOfWeek: getIsoWeekdayForDate(override.replacementDate),
			startMinute: override.replacementStartMinute,
			endMinute: override.replacementEndMinute,
			category: parent.category,
			title: override.patchedTitle ?? parent.title,
			...buildOptionalOccurrenceMetadata({
				subject: parent.subject,
				teacherOrHost: parent.teacherOrHost,
				locationOrLink:
					override.patchedLocationOrLink ?? parent.locationOrLink,
				notes: override.patchedNotes ?? parent.notes,
				linkedConceptId: parent.linkedConceptId,
				linkedExamId: parent.linkedExamId
			})
		})
	}

	return projected.sort(
		(a, b) =>
			compareIsoDateStrings(a.date, b.date) ||
			a.startMinute - b.startMinute ||
			a.endMinute - b.endMinute ||
			a.title.localeCompare(b.title) ||
			a.occurrenceKey.localeCompare(b.occurrenceKey)
	)
}

export function computeCategoryWeeklyMinutes(
	occurrences: ReadonlyArray<ProjectedScheduleOccurrence>
): Readonly<Record<ScheduleBlockCategory, number>> {
	const totals: Record<ScheduleBlockCategory, number> = {
		school_class: 0,
		extra_class: 0,
		meeting: 0,
		study_block: 0,
		exam_deadline: 0
	}
	for (const occurrence of occurrences) {
		totals[occurrence.category] += Math.max(
			0,
			occurrence.endMinute - occurrence.startMinute
		)
	}
	return totals
}

export function selectUpcomingOccurrences(
	occurrences: ReadonlyArray<ProjectedScheduleOccurrence>,
	todayIsoDate: IsoDateString,
	currentMinute: number,
	limit: number
): ReadonlyArray<ProjectedScheduleOccurrence> {
	if (!Number.isFinite(limit)) {
		return []
	}
	const clampedLimit = Math.max(0, Math.floor(limit))
	if (clampedLimit === 0) {
		return []
	}
	return occurrences
		.filter((occ) => {
			const dateCmp = compareIsoDateStrings(occ.date, todayIsoDate)
			if (dateCmp > 0) {
				return true
			}
			if (dateCmp === 0) {
				return occ.endMinute > currentMinute
			}
			return false
		})
		.sort(
			(a, b) =>
				compareIsoDateStrings(a.date, b.date) ||
				a.startMinute - b.startMinute ||
				a.endMinute - b.endMinute ||
				a.occurrenceKey.localeCompare(b.occurrenceKey)
		)
		.slice(0, clampedLimit)
}
