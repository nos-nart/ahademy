import {
	getIsoWeekdayForDate,
	type IsoDateString,
	parseIsoDateParts
} from "@ahademy/domain"
import type { AhademyLocale, I18nMessages } from "../i18n"

export const INTL_LOCALE_BY_LOCALE = {
	vi: "vi-VN",
	en: "en-US"
} as const satisfies Readonly<Record<AhademyLocale, string>>

const CALENDAR_DROPDOWN_LABELS = {
	vi: {
		month: "Chọn tháng",
		year: "Chọn năm"
	},
	en: {
		month: "Choose month",
		year: "Choose year"
	}
} as const satisfies Readonly<
	Record<AhademyLocale, { readonly month: string; readonly year: string }>
>

export type CalendarYearRangeKind = "birth_date" | "planning"

export interface CalendarYearRangeBounds {
	readonly startMonth: Date
	readonly endMonth: Date
	readonly reverseYears: boolean
}

const CALENDAR_YEAR_RANGE_BOUNDS_CACHE = new Map<
	string,
	CalendarYearRangeBounds
>()

export function resolveCalendarYearRangeBounds(
	kind: CalendarYearRangeKind,
	now?: Date | undefined
): CalendarYearRangeBounds {
	const currentYear = (now ?? new Date()).getFullYear()
	const cacheKey = `${kind}:${currentYear}`
	const cached = CALENDAR_YEAR_RANGE_BOUNDS_CACHE.get(cacheKey)
	if (cached !== undefined) {
		return cached
	}
	const bounds: CalendarYearRangeBounds =
		kind === "birth_date"
			? {
					startMonth: new Date(1950, 0),
					endMonth: new Date(currentYear, 11),
					reverseYears: true
				}
			: {
					startMonth: new Date(currentYear - 1, 0),
					endMonth: new Date(currentYear + 5, 11),
					reverseYears: false
				}
	CALENDAR_YEAR_RANGE_BOUNDS_CACHE.set(cacheKey, bounds)
	return bounds
}

const MONTH_DROPDOWN_STYLE_BY_LOCALE = {
	vi: "long",
	en: "short"
} as const satisfies Readonly<Record<AhademyLocale, "long" | "short">>

function capitalizeLabel(raw: string): string {
	return raw.length > 0 ? `${raw.charAt(0).toUpperCase()}${raw.slice(1)}` : raw
}

export function isoDateToLocalDate(isoDate: IsoDateString): Date {
	const parts = parseIsoDateParts(isoDate)
	if (parts === null) {
		return new Date()
	}
	return new Date(parts.year, parts.month - 1, parts.day)
}

export function localDateToIsoDate(date: Date): IsoDateString {
	const year = String(date.getFullYear()).padStart(4, "0")
	const month = String(date.getMonth() + 1).padStart(2, "0")
	const day = String(date.getDate()).padStart(2, "0")
	return `${year}-${month}-${day}`
}

export function getTodayLocalIsoDate(now: Date = new Date()): IsoDateString {
	return localDateToIsoDate(now)
}

interface CalendarLocaleFormatters {
	readonly captionFormatter: Intl.DateTimeFormat
	readonly monthDropdownFormatter: Intl.DateTimeFormat
	readonly compactMonthDropdownFormatter: Intl.DateTimeFormat
	readonly displayDateFormatter: Intl.DateTimeFormat
}

const CALENDAR_FORMATTERS_BY_LOCALE = {
	vi: {
		captionFormatter: new Intl.DateTimeFormat(INTL_LOCALE_BY_LOCALE.vi, {
			month: "long",
			year: "numeric"
		}),
		monthDropdownFormatter: new Intl.DateTimeFormat(INTL_LOCALE_BY_LOCALE.vi, {
			month: MONTH_DROPDOWN_STYLE_BY_LOCALE.vi
		}),
		compactMonthDropdownFormatter: new Intl.DateTimeFormat(
			INTL_LOCALE_BY_LOCALE.vi,
			{
				month: "short"
			}
		),
		displayDateFormatter: new Intl.DateTimeFormat(INTL_LOCALE_BY_LOCALE.vi, {
			day: "2-digit",
			month: "2-digit",
			year: "numeric"
		})
	},
	en: {
		captionFormatter: new Intl.DateTimeFormat(INTL_LOCALE_BY_LOCALE.en, {
			month: "long",
			year: "numeric"
		}),
		monthDropdownFormatter: new Intl.DateTimeFormat(INTL_LOCALE_BY_LOCALE.en, {
			month: MONTH_DROPDOWN_STYLE_BY_LOCALE.en
		}),
		compactMonthDropdownFormatter: new Intl.DateTimeFormat(
			INTL_LOCALE_BY_LOCALE.en,
			{
				month: "short"
			}
		),
		displayDateFormatter: new Intl.DateTimeFormat(INTL_LOCALE_BY_LOCALE.en, {
			day: "2-digit",
			month: "2-digit",
			year: "numeric"
		})
	}
} as const satisfies Readonly<Record<AhademyLocale, CalendarLocaleFormatters>>

export function createLocalizedCalendarConfig(
	locale: AhademyLocale,
	scheduleCopy: Pick<
		I18nMessages["schedule"],
		"weekdaysShort" | "prevMonthAria" | "nextMonthAria"
	>
) {
	const intlLocale = INTL_LOCALE_BY_LOCALE[locale]
	const dropdownLabels = CALENDAR_DROPDOWN_LABELS[locale]
	const {
		captionFormatter,
		monthDropdownFormatter,
		compactMonthDropdownFormatter,
		displayDateFormatter
	} = CALENDAR_FORMATTERS_BY_LOCALE[locale]

	return {
		intlLocale,
		formatDisplayDate: (date: Date) => displayDateFormatter.format(date),
		formatters: {
			formatCaption: (month: Date) =>
				capitalizeLabel(captionFormatter.format(month)),
			formatMonthDropdown: (month: Date) =>
				capitalizeLabel(monthDropdownFormatter.format(month)),
			formatWeekdayName: (date: Date) => {
				const weekday = getIsoWeekdayForDate(localDateToIsoDate(date))
				return scheduleCopy.weekdaysShort[weekday]
			}
		},
		compactFormatters: {
			formatCaption: (month: Date) =>
				capitalizeLabel(captionFormatter.format(month)),
			formatMonthDropdown: (month: Date) =>
				capitalizeLabel(compactMonthDropdownFormatter.format(month)),
			formatWeekdayName: (date: Date) => {
				const weekday = getIsoWeekdayForDate(localDateToIsoDate(date))
				return scheduleCopy.weekdaysShort[weekday]
			}
		},
		labels: {
			labelPrevious: () => scheduleCopy.prevMonthAria,
			labelNext: () => scheduleCopy.nextMonthAria,
			labelMonthDropdown: () => dropdownLabels.month,
			labelYearDropdown: () => dropdownLabels.year
		}
	}
}
