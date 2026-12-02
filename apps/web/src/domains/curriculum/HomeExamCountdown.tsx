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
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import {
	createLocalizedCalendarConfig,
	isoDateToLocalDate,
	localDateToIsoDate,
	resolveCalendarYearRangeBounds
} from "../../shared/calendar-locale"

type LocalizedCalendarConfig = ReturnType<typeof createLocalizedCalendarConfig>
type ActiveCountdown = Exclude<
	StudentExamCountdown,
	{ readonly kind: "prompt_semester_exam" }
>
type PromptCountdown = Extract<
	StudentExamCountdown,
	{ readonly kind: "prompt_semester_exam" }
>

function resolveInitialCountdownValues(countdown: StudentExamCountdown): {
	readonly title: string
	readonly examDate: IsoDateString | undefined
} {
	if (
		countdown.kind === "custom_exam" ||
		countdown.kind === "national_milestone"
	) {
		return {
			title: countdown.title,
			examDate: countdown.examDate
		}
	}
	return {
		title: countdown.suggestedPresets[0]?.title ?? "",
		examDate: countdown.suggestedPresets[0]?.examDate
	}
}

function resolveCountdownDaysText(
	countdown: ActiveCountdown,
	homeFeed: I18nMessages["homeFeed"]
): string {
	if (countdown.kind === "custom_exam" && countdown.isPast) {
		return homeFeed.countdownPassed
	}
	if (countdown.daysRemaining === 0) {
		return homeFeed.countdownToday
	}
	return homeFeed.countdownDaysLeftFormat(countdown.daysRemaining)
}

function useCountdownExamForm(input: {
	readonly initialTitle: string
	readonly initialDate: IsoDateString | undefined
	readonly validationErrorMessage: string
	readonly onSetValidationError: (error: string | null) => void
	readonly onSaveCustomExam: (
		customExam: CustomExamCountdown | undefined
	) => void
	readonly onCloseDialog: () => void
}) {
	return useForm({
		defaultValues: {
			title: input.initialTitle,
			examDate: input.initialDate
		},
		onSubmit: ({ value }) => {
			const trimmedTitle = value.title.trim()
			if (trimmedTitle.length === 0 || value.examDate === undefined) {
				input.onSetValidationError(input.validationErrorMessage)
				return
			}
			input.onSetValidationError(null)
			input.onSaveCustomExam({
				title: trimmedTitle,
				examDate: value.examDate
			})
			input.onCloseDialog()
		}
	})
}

type CountdownExamForm = ReturnType<typeof useCountdownExamForm>

function PromptSemesterExamBanner({
	locale,
	countdown,
	formatDisplayIsoDate,
	onOpenDialog,
	onSaveCustomExam
}: {
	readonly locale: AhademyLocale
	readonly countdown: PromptCountdown
	readonly formatDisplayIsoDate: (isoDate: IsoDateString) => string
	readonly onOpenDialog: () => void
	readonly onSaveCustomExam: (
		customExam: CustomExamCountdown | undefined
	) => void
}) {
	const { t } = useI18n()
	const promptTitle = countdown.isGuestUndecided
		? t.homeFeed.countdownGuestPromptTitle
		: t.homeFeed.countdownPromptTitle
	const promptSubtitle = countdown.isGuestUndecided
		? t.homeFeed.countdownGuestPromptSubtitle
		: t.homeFeed.countdownPromptSubtitleFormat(
				formatGradeOrTrackLabel(countdown.gradeOrTrack, locale)
			)

	return (
		<div className="space-y-3">
			<div className="flex flex-wrap items-start justify-between gap-2">
				<div className="space-y-0.5">
					<p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent-ink">
						<CalendarClock className="size-3.5" aria-hidden="true" />
						<span>{t.homeFeed.countdownEyebrow}</span>
					</p>
					<p className="text-sm font-semibold text-foreground">{promptTitle}</p>
					<p className="text-xs text-muted-foreground">{promptSubtitle}</p>
				</div>
				<Button
					type="button"
					size="xs"
					variant="secondary"
					data-slot="home-countdown-custom-trigger"
					onClick={onOpenDialog}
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
	)
}

function ActiveExamCountdownBanner({
	countdown,
	formatDisplayIsoDate,
	onOpenDialog,
	onSaveCustomExam
}: {
	readonly countdown: ActiveCountdown
	readonly formatDisplayIsoDate: (isoDate: IsoDateString) => string
	readonly onOpenDialog: () => void
	readonly onSaveCustomExam: (
		customExam: CustomExamCountdown | undefined
	) => void
}) {
	const { t } = useI18n()
	const showResetButton =
		countdown.kind === "custom_exam" && countdown.hasNationalDefault

	return (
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
						{resolveCountdownDaysText(countdown, t.homeFeed)}
					</p>
				</div>
				<div className="flex flex-col items-end gap-1">
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="home-countdown-edit-trigger"
						onClick={onOpenDialog}
					>
						{t.homeFeed.countdownChangeButton}
					</Button>
					{showResetButton ? (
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
	)
}

function CustomExamCountdownDialog({
	isDialogOpen,
	onOpenChange,
	isCustomExam,
	calendarConfig,
	validationError,
	onClearValidationError,
	examForm,
	onClearCustomExam,
	onCloseDialog
}: {
	readonly isDialogOpen: boolean
	readonly onOpenChange: (nextOpen: boolean) => void
	readonly isCustomExam: boolean
	readonly calendarConfig: LocalizedCalendarConfig
	readonly validationError: string | null
	readonly onClearValidationError: () => void
	readonly examForm: CountdownExamForm
	readonly onClearCustomExam: () => void
	readonly onCloseDialog: () => void
}) {
	const { t } = useI18n()
	const yearRangeBounds = resolveCalendarYearRangeBounds("planning")

	return (
		<Dialog.Root open={isDialogOpen} onOpenChange={onOpenChange}>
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
										onClearValidationError()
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
									startMonth={yearRangeBounds.startMonth}
									endMonth={yearRangeBounds.endMonth}
									value={
										field.state.value !== undefined
											? isoDateToLocalDate(field.state.value)
											: undefined
									}
									placeholder={t.homeFeed.countdownDatePlaceholder}
									onChange={(nextDate) => {
										onClearValidationError()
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
						{isCustomExam ? (
							<Button
								type="button"
								size="sm"
								variant="outline"
								data-slot="home-countdown-clear-btn"
								onClick={onClearCustomExam}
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
								onClick={onCloseDialog}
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
	)
}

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

	const { title: initialTitle, examDate: initialDate } =
		resolveInitialCountdownValues(countdown)

	const examForm = useCountdownExamForm({
		initialTitle,
		initialDate,
		validationErrorMessage: t.homeFeed.countdownValidationError,
		onSetValidationError: setValidationError,
		onSaveCustomExam,
		onCloseDialog: () => setIsDialogOpen(false)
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
				<PromptSemesterExamBanner
					locale={locale}
					countdown={countdown}
					formatDisplayIsoDate={formatDisplayIsoDate}
					onOpenDialog={openCountdownDialog}
					onSaveCustomExam={onSaveCustomExam}
				/>
			) : (
				<ActiveExamCountdownBanner
					countdown={countdown}
					formatDisplayIsoDate={formatDisplayIsoDate}
					onOpenDialog={openCountdownDialog}
					onSaveCustomExam={onSaveCustomExam}
				/>
			)}

			<CustomExamCountdownDialog
				isDialogOpen={isDialogOpen}
				onOpenChange={(nextOpen) => {
					if (!nextOpen) {
						setValidationError(null)
					}
					setIsDialogOpen(nextOpen)
				}}
				isCustomExam={countdown.kind === "custom_exam"}
				calendarConfig={calendarConfig}
				validationError={validationError}
				onClearValidationError={() => setValidationError(null)}
				examForm={examForm}
				onClearCustomExam={() => {
					onSaveCustomExam(undefined)
					setIsDialogOpen(false)
				}}
				onCloseDialog={() => setIsDialogOpen(false)}
			/>
		</div>
	)
}
