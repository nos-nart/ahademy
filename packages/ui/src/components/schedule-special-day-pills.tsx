import type {
	ScheduleSpecialDay,
	ScheduleSpecialDayKind
} from "@ahademy/domain"
import { cn } from "../lib/utils"

const SPECIAL_DAY_LABEL_FIELD = {
	vi: "labelVi",
	en: "labelEn"
} as const satisfies Readonly<Record<"vi" | "en", "labelVi" | "labelEn">>

const SPECIAL_DAY_PILL_CLASSES = {
	vietnam_holiday: "bg-success text-success-foreground",
	student_milestone: "bg-success text-success-foreground",
	birthday: "bg-warning text-warning-foreground"
} as const satisfies Readonly<Record<ScheduleSpecialDayKind, string>>

/**
 * Shared special-day pill list used across schedule week/day and month grids.
 */
export function ScheduleSpecialDayPills({
	specialDays,
	locale
}: {
	readonly specialDays: ReadonlyArray<ScheduleSpecialDay>
	readonly locale: "vi" | "en"
}) {
	const labelField = SPECIAL_DAY_LABEL_FIELD[locale]
	return (
		<>
			{specialDays.map((specialDay) => {
				const label = specialDay[labelField]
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
		</>
	)
}
