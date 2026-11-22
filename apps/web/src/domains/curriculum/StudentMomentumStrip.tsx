import {
	type ConceptId,
	type ConceptPack,
	formatScheduleMinute,
	IsoDateString,
	projectScheduleRange,
	selectUpcomingOccurrences
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle
} from "@ahademy/ui"
import { useMachineResult } from "@typeonce/effect-machine-react"
import { AsyncResult } from "effect/reactivity"
import { BookOpen, CalendarClock, Flame } from "lucide-react"
import { useI18n } from "../../i18n"
import { StudentScheduleMachineAtom } from "../../shared/atom-runtime"

function getLocalTodayIsoDate(): IsoDateString {
	const now = new Date()
	const y = String(now.getFullYear()).padStart(4, "0")
	const m = String(now.getMonth() + 1).padStart(2, "0")
	const d = String(now.getDate()).padStart(2, "0")
	return IsoDateString.makeUnsafe(`${y}-${m}-${d}`)
}

function getLocalCurrentMinute(): number {
	const now = new Date()
	return now.getHours() * 60 + now.getMinutes()
}

export interface StudentMomentumStripProps {
	readonly activeConcept: ConceptPack | undefined
	readonly pendingMistakesCount: number
	readonly dueReviewCount: number
	readonly dueReviewConceptId?: ConceptId | undefined
	readonly onJumpToLesson: () => void
	readonly onOpenProgress: () => void
	readonly onOpenFlashcards: (conceptId?: ConceptId) => void
	readonly onOpenSchedule: () => void
}

export function StudentMomentumStrip({
	activeConcept,
	pendingMistakesCount,
	dueReviewCount,
	dueReviewConceptId,
	onJumpToLesson,
	onOpenProgress,
	onOpenFlashcards,
	onOpenSchedule
}: StudentMomentumStripProps) {
	const { t } = useI18n()
	const scheduleResult = useMachineResult(StudentScheduleMachineAtom.result)
	const scheduleRoot = AsyncResult.isSuccess(scheduleResult)
		? scheduleResult.value.value
		: undefined

	const todayIso = getLocalTodayIsoDate()
	const currentMinute = getLocalCurrentMinute()
	const upcomingBlock =
		scheduleRoot !== undefined
			? selectUpcomingOccurrences(
					projectScheduleRange(
						scheduleRoot.entries,
						scheduleRoot.overrides,
						todayIso,
						4
					),
					todayIso,
					currentMinute,
					1
				)[0]
			: undefined

	return (
		<section
			aria-label={t.momentum.sectionAria}
			data-slot="student-today-momentum-strip"
			className="grid gap-3 md:grid-cols-3"
		>
			<Card size="sm">
				<CardHeader className="pb-1.5">
					<div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
						<BookOpen className="size-3.5 text-primary-border" aria-hidden="true" />
						<CardTitle className="text-xs font-bold uppercase tracking-wide">
							{t.momentum.resumeTitle}
						</CardTitle>
					</div>
				</CardHeader>
				<CardContent className="space-y-2.5 text-xs">
					<p className="line-clamp-2 font-semibold text-foreground">
						{activeConcept?.title ?? t.learnHero.selectTopicPrompt}
					</p>
					{activeConcept !== undefined ? (
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="momentum-resume-lesson-btn"
							onClick={onJumpToLesson}
						>
							{t.momentum.resumeAction}
						</Button>
					) : null}
				</CardContent>
			</Card>

			<Card size="sm">
				<CardHeader className="pb-1.5">
					<div className="flex items-center justify-between gap-2">
						<div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
							<Flame className="size-3.5 text-warning" aria-hidden="true" />
							<CardTitle className="text-xs font-bold uppercase tracking-wide">
								{t.momentum.repairTitle}
							</CardTitle>
						</div>
						{pendingMistakesCount + dueReviewCount > 0 ? (
							<Badge variant="default" className="tabular-nums">
								{pendingMistakesCount + dueReviewCount}
							</Badge>
						) : null}
					</div>
				</CardHeader>
				<CardContent className="space-y-2.5 text-xs">
					<p className="text-muted-foreground">
						{pendingMistakesCount > 0 || dueReviewCount > 0
							? t.momentum.repairSummaryFormat(
									pendingMistakesCount,
									dueReviewCount
								)
							: t.momentum.repairClean}
					</p>
					<div className="flex flex-wrap items-center gap-1.5">
						{dueReviewCount > 0 ? (
							<Button
								type="button"
								size="xs"
								variant="default"
								data-slot="momentum-open-flashcards-btn"
								onClick={() => onOpenFlashcards(dueReviewConceptId)}
							>
								{t.momentum.reviewsAction}
							</Button>
						) : null}
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="momentum-open-progress-btn"
							onClick={onOpenProgress}
						>
							{t.momentum.repairAction}
						</Button>
					</div>
				</CardContent>
			</Card>

			<Card size="sm">
				<CardHeader className="pb-1.5">
					<div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
						<CalendarClock
							className="size-3.5 text-primary-border"
							aria-hidden="true"
						/>
						<CardTitle className="text-xs font-bold uppercase tracking-wide">
							{t.momentum.scheduleTitle}
						</CardTitle>
					</div>
				</CardHeader>
				<CardContent className="space-y-2.5 text-xs">
					{upcomingBlock !== undefined ? (
						<p className="font-semibold text-foreground">
							<span className="tabular-nums text-primary-border">
								{formatScheduleMinute(upcomingBlock.startMinute)}–
								{formatScheduleMinute(upcomingBlock.endMinute)}
							</span>{" "}
							· {upcomingBlock.title}
						</p>
					) : (
						<p className="text-muted-foreground">{t.momentum.scheduleEmpty}</p>
					)}
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="momentum-open-schedule-btn"
						onClick={onOpenSchedule}
					>
						{t.momentum.scheduleAction}
					</Button>
				</CardContent>
			</Card>
		</section>
	)
}
