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

export function createLocalizedCalendarConfig(
	locale: AhademyLocale,
	scheduleCopy: Pick<
		I18nMessages["schedule"],
		"weekdaysShort" | "prevMonthAria" | "nextMonthAria"
	>
) {
	const intlLocale = INTL_LOCALE_BY_LOCALE[locale]
	const captionFormatter = new Intl.DateTimeFormat(intlLocale, {
		month: "long",
		year: "numeric"
	})
	const displayDateFormatter = new Intl.DateTimeFormat(intlLocale, {
		day: "2-digit",
		month: "2-digit",
		year: "numeric"
	})

	return {
		intlLocale,
		formatDisplayDate: (date: Date) => displayDateFormatter.format(date),
		formatters: {
			formatCaption: (month: Date) => {
				const raw = captionFormatter.format(month)
				return raw.length > 0 ? `${raw.charAt(0).toUpperCase()}${raw.slice(1)}` : raw
			},
			formatWeekdayName: (date: Date) => {
				const weekday = getIsoWeekdayForDate(localDateToIsoDate(date))
				return scheduleCopy.weekdaysShort[weekday]
			}
		},
		labels: {
			labelPrevious: () => scheduleCopy.prevMonthAria,
			labelNext: () => scheduleCopy.nextMonthAria
		}
	}
}
