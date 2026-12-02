import { Schema } from "effect"
import {
	addDaysIsoDate,
	compareIsoDateStrings,
	isLeapYear,
	type IsoDateString,
	parseIsoDateParts
} from "./schema"

export const ALL_SCHEDULE_SPECIAL_DAY_KINDS = [
	"vietnam_holiday",
	"student_milestone",
	"birthday"
] as const

export const ScheduleSpecialDayKind = Schema.Literals(
	ALL_SCHEDULE_SPECIAL_DAY_KINDS
)
export type ScheduleSpecialDayKind = typeof ScheduleSpecialDayKind.Type

export interface ScheduleSpecialDay {
	readonly id: string
	readonly date: IsoDateString
	readonly kind: ScheduleSpecialDayKind
	readonly labelVi: string
	readonly labelEn: string
	readonly isPublicHoliday: boolean
}

export interface VietnamSolarSpecialDayEntry {
	readonly slug: string
	readonly month: number
	readonly day: number
	readonly kind: Exclude<ScheduleSpecialDayKind, "birthday">
	readonly labelVi: string
	readonly labelEn: string
	readonly isPublicHoliday: boolean
}

export interface VietnamLunarSpecialDayEntry {
	readonly slug: string
	readonly date: IsoDateString
	readonly kind: Exclude<ScheduleSpecialDayKind, "birthday">
	readonly labelVi: string
	readonly labelEn: string
	readonly isPublicHoliday: boolean
}

export const VIETNAM_SOLAR_SPECIAL_DAYS: ReadonlyArray<VietnamSolarSpecialDayEntry> =
	[
		{
			slug: "new-year",
			month: 1,
			day: 1,
			kind: "vietnam_holiday",
			labelVi: "Tết Dương lịch",
			labelEn: "New Year's Day",
			isPublicHoliday: true
		},
		{
			slug: "international-womens-day",
			month: 3,
			day: 8,
			kind: "vietnam_holiday",
			labelVi: "Ngày Quốc tế Phụ nữ (8/3)",
			labelEn: "International Women's Day",
			isPublicHoliday: false
		},
		{
			slug: "youth-union-day",
			month: 3,
			day: 26,
			kind: "student_milestone",
			labelVi: "Ngày thành lập Đoàn TNCS HCM (26/3)",
			labelEn: "Ho Chi Minh Communist Youth Union Day",
			isPublicHoliday: false
		},
		{
			slug: "reunification-day",
			month: 4,
			day: 30,
			kind: "vietnam_holiday",
			labelVi: "Ngày Giải phóng miền Nam (30/4)",
			labelEn: "Reunification Day",
			isPublicHoliday: true
		},
		{
			slug: "workers-day",
			month: 5,
			day: 1,
			kind: "vietnam_holiday",
			labelVi: "Ngày Quốc tế Lao động (1/5)",
			labelEn: "International Workers' Day",
			isPublicHoliday: true
		},
		{
			slug: "childrens-day",
			month: 6,
			day: 1,
			kind: "student_milestone",
			labelVi: "Ngày Quốc tế Thiếu nhi (1/6)",
			labelEn: "Children's Day",
			isPublicHoliday: false
		},
		{
			slug: "national-day",
			month: 9,
			day: 2,
			kind: "vietnam_holiday",
			labelVi: "Ngày Quốc khánh (2/9)",
			labelEn: "Vietnam National Day",
			isPublicHoliday: true
		},
		{
			slug: "school-opening-day",
			month: 9,
			day: 5,
			kind: "student_milestone",
			labelVi: "Ngày Khai giảng năm học mới (5/9)",
			labelEn: "New School Year Opening Day",
			isPublicHoliday: false
		},
		{
			slug: "vietnamese-womens-day",
			month: 10,
			day: 20,
			kind: "vietnam_holiday",
			labelVi: "Ngày Phụ nữ Việt Nam (20/10)",
			labelEn: "Vietnamese Women's Day",
			isPublicHoliday: false
		},
		{
			slug: "vietnamese-teachers-day",
			month: 11,
			day: 20,
			kind: "student_milestone",
			labelVi: "Ngày Nhà giáo Việt Nam (20/11)",
			labelEn: "Vietnamese Teachers' Day",
			isPublicHoliday: false
		},
		{
			slug: "peoples-army-day",
			month: 12,
			day: 22,
			kind: "vietnam_holiday",
			labelVi: "Ngày thành lập QĐND Việt Nam (22/12)",
			labelEn: "Vietnam People's Army Day",
			isPublicHoliday: false
		},
		{
			slug: "christmas-day",
			month: 12,
			day: 25,
			kind: "vietnam_holiday",
			labelVi: "Lễ Giáng sinh (25/12)",
			labelEn: "Christmas Day",
			isPublicHoliday: false
		}
	]

function expandLunarSeries(
	slug: string,
	dates: ReadonlyArray<IsoDateString>,
	kind: Exclude<ScheduleSpecialDayKind, "birthday">,
	labelVi: string,
	labelEn: string,
	isPublicHoliday: boolean
): ReadonlyArray<VietnamLunarSpecialDayEntry> {
	return dates.map((date) => ({
		slug,
		date,
		kind,
		labelVi,
		labelEn,
		isPublicHoliday
	}))
}

export const VIETNAM_LUNAR_SPECIAL_DAYS: ReadonlyArray<VietnamLunarSpecialDayEntry> =
	[
		...expandLunarSeries(
			"tet-nguyen-dan",
			[
				"2025-01-29",
				"2026-02-17",
				"2027-02-06",
				"2028-01-26",
				"2029-02-13",
				"2030-02-03",
				"2031-01-23",
				"2032-02-11"
			],
			"vietnam_holiday",
			"Tết Nguyên Đán (Mùng 1 Tết)",
			"Lunar New Year (Tết)",
			true
		),
		...expandLunarSeries(
			"hung-kings-day",
			[
				"2025-04-07",
				"2026-04-26",
				"2027-04-16",
				"2028-04-04",
				"2029-04-23",
				"2030-04-12",
				"2031-04-02",
				"2032-04-20"
			],
			"vietnam_holiday",
			"Giỗ Tổ Hùng Vương (10/3 ÂL)",
			"Hùng Kings' Commemoration Day",
			true
		),
		...expandLunarSeries(
			"mid-autumn-festival",
			[
				"2025-10-06",
				"2026-09-25",
				"2027-09-15",
				"2028-10-03",
				"2029-09-22",
				"2030-09-12",
				"2031-10-01",
				"2032-09-19"
			],
			"student_milestone",
			"Tết Trung Thu (15/8 ÂL)",
			"Mid-Autumn Festival",
			false
		)
	]

const SPECIAL_DAY_KIND_SORT_ORDER = {
	birthday: 0,
	vietnam_holiday: 1,
	student_milestone: 2
} as const satisfies Readonly<Record<ScheduleSpecialDayKind, number>>

function buildIsoDate(year: number, month: number, day: number): IsoDateString {
	return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

function isDateWithinRange(
	candidate: IsoDateString,
	startDate: IsoDateString,
	endDate: IsoDateString
): boolean {
	return (
		compareIsoDateStrings(candidate, startDate) >= 0 &&
		compareIsoDateStrings(candidate, endDate) <= 0
	)
}

export interface ResolveSpecialDaysInRangeInput {
	readonly startDate: IsoDateString
	readonly dayCount: number
	readonly showVietnamHolidays: boolean
	readonly showBirthdays: boolean
	readonly userBirthDate?: IsoDateString | undefined
	readonly userDisplayName?: string | undefined
}

export function resolveSpecialDaysInRange(
	input: ResolveSpecialDaysInRangeInput
): ReadonlyArray<ScheduleSpecialDay> {
	if (!Number.isFinite(input.dayCount)) {
		return []
	}
	const clampedDays = Math.max(0, Math.floor(input.dayCount))
	if (clampedDays === 0) {
		return []
	}
	const startParts = parseIsoDateParts(input.startDate)
	if (startParts === null) {
		return []
	}
	const endDate = addDaysIsoDate(input.startDate, clampedDays - 1)
	const endParts = parseIsoDateParts(endDate)
	if (endParts === null) {
		return []
	}

	const items: Array<ScheduleSpecialDay> = []

	if (input.showVietnamHolidays) {
		for (let year = startParts.year; year <= endParts.year; year += 1) {
			for (const solar of VIETNAM_SOLAR_SPECIAL_DAYS) {
				const date = buildIsoDate(year, solar.month, solar.day)
				if (isDateWithinRange(date, input.startDate, endDate)) {
					items.push({
						id: `vn-solar:${solar.slug}:${year}`,
						date,
						kind: solar.kind,
						labelVi: solar.labelVi,
						labelEn: solar.labelEn,
						isPublicHoliday: solar.isPublicHoliday
					})
				}
			}
		}

		for (const lunar of VIETNAM_LUNAR_SPECIAL_DAYS) {
			if (isDateWithinRange(lunar.date, input.startDate, endDate)) {
				items.push({
					id: `vn-lunar:${lunar.slug}:${lunar.date}`,
					date: lunar.date,
					kind: lunar.kind,
					labelVi: lunar.labelVi,
					labelEn: lunar.labelEn,
					isPublicHoliday: lunar.isPublicHoliday
				})
			}
		}
	}

	if (input.showBirthdays && input.userBirthDate !== undefined) {
		const birthParts = parseIsoDateParts(input.userBirthDate)
		if (birthParts !== null) {
			const trimmedName = input.userDisplayName?.trim()
			const hasName = trimmedName !== undefined && trimmedName.length > 0
			const labelVi = hasName
				? `Sinh nhật của ${trimmedName}`
				: "Sinh nhật của bạn"
			const labelEn = hasName ? `${trimmedName}'s Birthday` : "Your Birthday"

			for (let year = startParts.year; year <= endParts.year; year += 1) {
				// Observe Feb 29 birthdays on Feb 28 in non-leap years.
				const observedDay =
					birthParts.month === 2 && birthParts.day === 29 && !isLeapYear(year)
						? 28
						: birthParts.day
				const date = buildIsoDate(year, birthParts.month, observedDay)
				if (isDateWithinRange(date, input.startDate, endDate)) {
					items.push({
						id: `birthday:self:${year}`,
						date,
						kind: "birthday",
						labelVi,
						labelEn,
						isPublicHoliday: false
					})
				}
			}
		}
	}

	return items.sort(
		(a, b) =>
			compareIsoDateStrings(a.date, b.date) ||
			SPECIAL_DAY_KIND_SORT_ORDER[a.kind] -
				SPECIAL_DAY_KIND_SORT_ORDER[b.kind] ||
			a.id.localeCompare(b.id)
	)
}

export function groupSpecialDaysByDate(
	days: ReadonlyArray<ScheduleSpecialDay>
): ReadonlyMap<IsoDateString, ReadonlyArray<ScheduleSpecialDay>> {
	const grouped = new Map<IsoDateString, Array<ScheduleSpecialDay>>()
	for (const day of days) {
		const bucket = grouped.get(day.date)
		if (bucket === undefined) {
			grouped.set(day.date, [day])
		} else {
			bucket.push(day)
		}
	}
	return grouped
}
