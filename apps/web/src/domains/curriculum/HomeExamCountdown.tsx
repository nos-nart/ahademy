import {
	type CustomExamCountdown,
	formatGradeOrTrackLabel,
	type IsoDateString,
	type StudentExamCountdown
} from "@ahademy/domain"
import { Button, DatePicker, Dialog, Field, Input } from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { useForm } from "@tanstack/react-form"
import { Atom } from "effect/reactivity"
import { CalendarClock } from "lucide-react"
import { useMemo } from "react"
import { type AhademyLocale, useI18n } from "../../i18n"
import {
	createLocalizedCalendarConfig,
	isoDateToLocalDate,
	localDateToIsoDate,
	resolveCalendarYearRangeBounds
} from "../../shared/calendar-locale"

export interface HomeExamCountdownProps {
	readonly locale: AhademyLocale
	readonly countdown: StudentExamCountdown
	readonly onSaveCustomExam: (
		customExam: CustomExamCountdown | undefined
	) => void
}

export function HomeExamCountdown({
	locale,
	countdown,
	onSaveCustomExam
}: HomeExamCountdownProps) {
	const { t } = useI18n()
	const dialogOpenAtom = useMemo(() => Atom.make(false), [])
	const validationErrorAtom = useMemo(() => Atom.make<string | null>(null), [])
	const [isDialogOpen, setIsDialogOpen] = useAtom(dialogOpenAtom)
	const [validationError, setValidationError] = useAtom(validationErrorAtom)

	const calendarConfig = useMemo(
		() => createLocalizedCalendarConfig(locale, t.schedule),
		[locale, t.schedule]
	)

	const formatDisplayIsoDate = (isoDate: IsoDateString): string =>
		calendarConfig.formatDisplayDate(isoDateToLocalDate(isoDate))

	const initialTitle =
		countdown.kind === "custom_exam"
			? countdown.title
			: countdown.kind === "national_milestone"
				? countdown.title
				: (countdown.suggestedPresets[0]?.title ?? "")
	const initialDate: IsoDateString | undefined =
		countdown.kind === "custom_exam" || countdown.kind === "national_milestone"
			? countdown.examDate
			: countdown.suggestedPresets[0]?.examDate

	const examForm = useForm({
		defaultValues: {
			title: initialTitle,
			examDate: initialDate
		},
		onSubmit: ({ value }) => {
			const trimmedTitle = value.title.trim()
			if (trimmedTitle.length === 0 || value.examDate === undefined) {
				setValidationError(t.homeFeed.countdownValidationError)
				return
			}
			setValidationError(null)
			onSaveCustomExam({
				title: trimmedTitle,
				examDate: value.examDate
			})
			setIsDialogOpen(false)
		}
	})

	const openCountdownDialog = () => {
		setValidationError(null)
		examForm.setFieldValue("title", initialTitle)
		examForm.setFieldValue("examDate", initialDate)
		setIsDialogOpen(true)
	}

	return (
		<div
			data-slot="home-exam-countdown"
			data-countdown-kind={countdown.kind}
			className="rounded border border-border/80 bg-card/90 px-4 py-3.5 backdrop-blur-xs"
		>
			{countdown.kind === "prompt_semester_exam" ? (
				<div className="space-y-3">
					<div className="flex flex-wrap items-start justify-between gap-2">
						<div className="space-y-0.5">
							<p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent-ink">
								<CalendarClock className="size-3.5" aria-hidden="true" />
								<span>{t.homeFeed.countdownEyebrow}</span>
							</p>
							<p className="text-sm font-semibold text-foreground">
								{countdown.isGuestUndecided
									? t.homeFeed.countdownGuestPromptTitle
									: t.homeFeed.countdownPromptTitle}
							</p>
							<p className="text-xs text-muted-foreground">
								{countdown.isGuestUndecided
									? t.homeFeed.countdownGuestPromptSubtitle
									: t.homeFeed.countdownPromptSubtitleFormat(
											formatGradeOrTrackLabel(countdown.gradeOrTrack, locale)
										)}
							</p>
						</div>
						<Button
							type="button"
							size="xs"
							variant="secondary"
							data-slot="home-countdown-custom-trigger"
							onClick={openCountdownDialog}
						>
							{t.homeFeed.countdownCustomButton}
						</Button>
					</div>

					<div className="flex flex-wrap gap-2">
						{countdown.suggestedPresets.map((preset) => (
							<Button
								key={preset.presetId}
								type="button"
								size="xs"
								variant="secondary"
								data-slot="home-countdown-preset-btn"
								data-preset-id={preset.presetId}
								onClick={() =>
									onSaveCustomExam({
										title: preset.title,
										examDate: preset.examDate
									})
								}
							>
								{preset.title} · {formatDisplayIsoDate(preset.examDate)}
							</Button>
						))}
					</div>
				</div>
			) : (
				<div className="flex flex-wrap items-center justify-between gap-4">
					<div className="min-w-0 space-y-0.5">
						<p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent-ink">
							<CalendarClock className="size-3.5" aria-hidden="true" />
							<span>{t.homeFeed.countdownEyebrow}</span>
						</p>
						<p
							data-slot="home-countdown-title"
							className="text-sm font-semibold text-foreground sm:text-base"
						>
							{countdown.title}
						</p>
						<p className="text-xs text-muted-foreground">
							{t.homeFeed.countdownExamDateFormat(
								formatDisplayIsoDate(countdown.examDate)
							)}
						</p>
					</div>

					<div className="flex items-center gap-4">
						<div className="text-right">
							<p
								data-slot="home-countdown-days"
								className="font-sans text-2xl font-bold leading-none tabular-nums text-accent-ink sm:text-3xl"
							>
								{countdown.kind === "custom_exam" && countdown.isPast
									? t.homeFeed.countdownPassed
									: countdown.daysRemaining === 0
										? t.homeFeed.countdownToday
										: t.homeFeed.countdownDaysLeftFormat(
												countdown.daysRemaining
											)}
							</p>
						</div>
						<div className="flex flex-col items-end gap-1">
							<Button
								type="button"
								size="xs"
								variant="secondary"
								data-slot="home-countdown-edit-trigger"
								onClick={openCountdownDialog}
							>
								{t.homeFeed.countdownChangeButton}
							</Button>
							{countdown.kind === "custom_exam" &&
							countdown.hasNationalDefault ? (
								<button
									type="button"
									data-slot="home-countdown-reset-btn"
									onClick={() => onSaveCustomExam(undefined)}
									className="text-[11px] font-medium text-muted-foreground underline-offset-2 hover:text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									{t.homeFeed.countdownResetMilestone}
								</button>
							) : null}
						</div>
					</div>
				</div>
			)}

			<Dialog.Root
				open={isDialogOpen}
				onOpenChange={(nextOpen) => {
					if (!nextOpen) {
						setValidationError(null)
					}
					setIsDialogOpen(nextOpen)
				}}
			>
				<Dialog.Content
					data-slot="home-countdown-dialog"
					className="max-w-md"
				>
					<Dialog.Header>
						<Dialog.Title>{t.homeFeed.countdownDialogTitle}</Dialog.Title>
						<Dialog.Description>
							{t.homeFeed.countdownDialogDescription}
						</Dialog.Description>
					</Dialog.Header>

					<form
						noValidate
						onSubmit={(e) => {
							e.preventDefault()
							e.stopPropagation()
							void examForm.handleSubmit()
						}}
						className="mt-4 space-y-4"
					>
						<examForm.Field name="title">
							{(field) => (
								<Field label={t.homeFeed.countdownNameLabel} required>
									<Input
										id="home-countdown-name-input"
										data-slot="home-countdown-name-input"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => {
											setValidationError(null)
											field.handleChange(e.currentTarget.value)
										}}
										placeholder={t.homeFeed.countdownNamePlaceholder}
									/>
								</Field>
							)}
						</examForm.Field>

						<examForm.Field name="examDate">
							{(field) => (
								<Field label={t.homeFeed.countdownDateLabel} required>
									<DatePicker
										locale={calendarConfig.intlLocale}
										formatDisplayDate={calendarConfig.formatDisplayDate}
										formatters={calendarConfig.formatters}
										labels={calendarConfig.labels}
										weekStartsOn={1}
										fixedWeeks
										captionLayout="dropdown"
										startMonth={resolveCalendarYearRangeBounds("planning").startMonth}
										endMonth={resolveCalendarYearRangeBounds("planning").endMonth}
										value={
											field.state.value !== undefined
												? isoDateToLocalDate(field.state.value)
												: undefined
										}
										placeholder={t.homeFeed.countdownDatePlaceholder}
										onChange={(nextDate) => {
											setValidationError(null)
											field.handleChange(
												nextDate !== undefined
													? localDateToIsoDate(nextDate)
													: undefined
											)
										}}
									/>
								</Field>
							)}
						</examForm.Field>

						{validationError !== null ? (
							<p
								role="alert"
								data-slot="home-countdown-validation-error"
								className="text-xs font-medium text-destructive"
							>
								{validationError}
							</p>
						) : null}

						<Dialog.Footer className="flex flex-wrap items-center justify-between gap-2">
							{countdown.kind === "custom_exam" ? (
								<Button
									type="button"
									size="sm"
									variant="outline"
									data-slot="home-countdown-clear-btn"
									onClick={() => {
										onSaveCustomExam(undefined)
										setIsDialogOpen(false)
									}}
								>
									{t.homeFeed.countdownClearButton}
								</Button>
							) : (
								<span />
							)}

							<div className="flex items-center gap-2">
								<Button
									type="button"
									size="sm"
									variant="secondary"
									onClick={() => setIsDialogOpen(false)}
								>
									{t.homeFeed.countdownCancelButton}
								</Button>
								<Button
									type="submit"
									size="sm"
									variant="default"
									data-slot="home-countdown-save-btn"
								>
									{t.homeFeed.countdownSaveButton}
								</Button>
							</div>
						</Dialog.Footer>
					</form>
				</Dialog.Content>
			</Dialog.Root>
		</div>
	)
}
