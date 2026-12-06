import { Badge, UiProgress } from "@ahademy/ui"
import { TrendingDown, TrendingUp } from "lucide-react"
import type { I18nMessages } from "../../i18n"

export function formatDecimalScore(value: number): string {
	return Number(value.toFixed(2)).toString()
}

export function resolveScoreBarColorClass(scoreOutOf10: number): string {
	if (scoreOutOf10 >= 8) {
		return "bg-emerald-600 dark:bg-emerald-500"
	}
	if (scoreOutOf10 >= 5) {
		return "bg-primary"
	}
	return "bg-amber-600 dark:bg-amber-500"
}

export function ExamScoreDeltaBadge({
	scoreDelta,
	examCopy,
	dataSlot
}: {
	readonly scoreDelta: number
	readonly examCopy: Pick<
		I18nMessages["exam"],
		"libraryDeltaUpFormat" | "libraryDeltaDownFormat" | "libraryDeltaSame"
	>
	readonly dataSlot?: string | undefined
}) {
	if (scoreDelta >= 0.05) {
		return (
			<Badge variant="success" data-slot={dataSlot} className="gap-1 tabular-nums">
				<TrendingUp className="size-3" aria-hidden="true" />
				<span>{examCopy.libraryDeltaUpFormat(formatDecimalScore(scoreDelta))}</span>
			</Badge>
		)
	}
	if (scoreDelta <= -0.05) {
		return (
			<Badge
				variant="secondary"
				data-slot={dataSlot}
				className="gap-1 tabular-nums text-amber-800 dark:text-amber-200"
			>
				<TrendingDown className="size-3" aria-hidden="true" />
				<span>{examCopy.libraryDeltaDownFormat(formatDecimalScore(Math.abs(scoreDelta)))}</span>
			</Badge>
		)
	}
	return (
		<Badge variant="subtle" data-slot={dataSlot}>
			{examCopy.libraryDeltaSame}
		</Badge>
	)
}

export function ExamScoreProgressBar({
	scoreOutOf10,
	ariaLabel,
	trackClassName
}: {
	readonly scoreOutOf10: number
	readonly ariaLabel: string
	readonly trackClassName?: string | undefined
}) {
	const percent = Math.min(100, Math.max(0, (scoreOutOf10 / 10) * 100))
	return (
		<UiProgress
			value={percent}
			max={100}
			aria-label={ariaLabel}
			trackClassName={trackClassName ?? "h-1.5 border-0 bg-muted/70"}
			indicatorClassName={resolveScoreBarColorClass(scoreOutOf10)}
		/>
	)
}
