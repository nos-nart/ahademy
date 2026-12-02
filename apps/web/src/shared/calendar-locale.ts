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

export function resolveCalendarYearRangeBounds(
	kind: CalendarYearRangeKind,
	now: Date = new Date()
): CalendarYearRangeBounds {
	const currentYear = now.getFullYear()
	if (kind === "birth_date") {
		return {
			startMonth: new Date(1950, 0),
			endMonth: new Date(currentYear, 11),
			reverseYears: true
		}
	}
	return {
		startMonth: new Date(currentYear - 1, 0),
		endMonth: new Date(currentYear + 5, 11),
		reverseYears: false
	}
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

const createCalendarFormatters = (locale: AhademyLocale) => {
	const intlLocale = INTL_LOCALE_BY_LOCALE[locale]
	return {
		captionFormatter: new Intl.DateTimeFormat(intlLocale, {
			month: "long",
			year: "numeric"
		}),
		monthDropdownFormatter: new Intl.DateTimeFormat(intlLocale, {
			month: MONTH_DROPDOWN_STYLE_BY_LOCALE[locale]
		}),
		compactMonthDropdownFormatter: new Intl.DateTimeFormat(intlLocale, {
			month: "short"
		}),
		displayDateFormatter: new Intl.DateTimeFormat(intlLocale, {
			day: "2-digit",
			month: "2-digit",
			year: "numeric"
		})
	}
}

const CALENDAR_FORMATTERS_BY_LOCALE = {
	vi: createCalendarFormatters("vi"),
	en: createCalendarFormatters("en")
} as const satisfies Readonly<
	Record<AhademyLocale, ReturnType<typeof createCalendarFormatters>>
>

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
