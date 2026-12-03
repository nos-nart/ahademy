import {
	ALL_ISO_WEEKDAYS,
	ALL_SCHEDULE_BLOCK_CATEGORIES,
	ALL_STEM_SUBJECTS,
	formatScheduleMinute,
	formatSubjectLabel,
	getIsoWeekdayForDate,
	getScheduleTimeRangeError,
	type IsoDateString,
	type IsoWeekday,
	isValidIsoDateString,
	SCHEDULE_MAX_MINUTE,
	SCHEDULE_MIN_MINUTE,
	SCHEDULE_MINUTE_STEP,
	type ScheduleBlockCategory,
	type ScheduleEditorDialogState,
	type ScheduleEntry,
	type ScheduleEntryId,
	type ScheduleMinute,
	type ScheduleOverride,
	type ScheduleOverrideId,
	SELECTABLE_STEM_SUBJECTS,
	type Subject
} from "@ahademy/domain"
import {
	Button,
	ButtonGroup,
	DatePicker,
	Dialog,
	Field,
	Input,
	parseTimeStringToMinutes,
	Select,
	Textarea,
	TimePicker,
	ToggleGroup,
	ToggleGroupItem
} from "@ahademy/ui"
import { useForm } from "@tanstack/react-form"
import { Trash2 } from "lucide-react"
import { useMemo } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import {
	createLocalizedCalendarConfig,
	isoDateToLocalDate,
	localDateToIsoDate,
	resolveCalendarYearRangeBounds
} from "../../shared/calendar-locale"

const NO_SUBJECT_SENTINEL = "__none__"
const TIME_LOCALE_TAG = {
	vi: "vi-VN",
	en: "en-US"
} as const satisfies Record<AhademyLocale, string>

function formatScheduleTimePickerValue(minute: ScheduleMinute): string {
	if (minute >= SCHEDULE_MAX_MINUTE) {
		return "23:59"
	}
	return formatScheduleMinute(minute)
}

function resolveScheduleMinuteFromTimeString(
	time: string,
	mode: "start" | "end"
): ScheduleMinute | null {
	if (mode === "end" && time === "23:59") {
		return SCHEDULE_MAX_MINUTE
	}
	const parsed = parseTimeStringToMinutes(time)
	if (parsed === null) {
		return null
	}
	const snapped = Math.round(parsed / SCHEDULE_MINUTE_STEP) * SCHEDULE_MINUTE_STEP
	const upperBound =
		mode === "start"
			? SCHEDULE_MAX_MINUTE - SCHEDULE_MINUTE_STEP
			: SCHEDULE_MAX_MINUTE
	return Math.max(SCHEDULE_MIN_MINUTE, Math.min(upperBound, snapped))
}

const CATEGORY_BY_STRING = new Map<string, ScheduleBlockCategory>(
	ALL_SCHEDULE_BLOCK_CATEGORIES.map((category) => [category, category])
)

const SUBJECT_BY_STRING = new Map<string, Subject>(
	ALL_STEM_SUBJECTS.map((subject) => [subject, subject])
)

const WEEKDAY_BY_STRING = new Map<string, IsoWeekday>(
	ALL_ISO_WEEKDAYS.map((day) => [String(day), day])
)

export interface ScheduleEntryFormSubmission {
	readonly mode: "create" | "edit"
	readonly entryId?: ScheduleEntryId | undefined
	readonly occurrenceDate?: IsoDateString | undefined
	readonly sourceOverrideId?: ScheduleOverrideId | undefined
	readonly recurrenceKind: "RecurringWeeklyEntry" | "OneOffEntry"
	readonly title: string
	readonly category: ScheduleBlockCategory
	readonly subject?: Subject | undefined
	readonly teacherOrHost?: string | undefined
	readonly locationOrLink?: string | undefined
	readonly notes?: string | undefined
	readonly date: IsoDateString
	readonly daysOfWeek?: readonly [IsoWeekday, ...Array<IsoWeekday>] | undefined
	readonly startMinute: ScheduleMinute
	readonly endMinute: ScheduleMinute
}

export interface ScheduleEntryDialogProps {
	readonly editorDialog: ScheduleEditorDialogState
	readonly entries: ReadonlyArray<ScheduleEntry>
	readonly overrides: ReadonlyArray<ScheduleOverride>
	readonly onClose: () => void
	readonly onSubmit: (submission: ScheduleEntryFormSubmission) => void
	readonly onDelete: (payload: {
		readonly sourceEntryId: ScheduleEntryId
		readonly occurrenceDate: IsoDateString
		readonly sourceOverrideId?: ScheduleOverrideId | undefined
	}) => void
}

interface FormValues {
	readonly recurrenceKind: "RecurringWeeklyEntry" | "OneOffEntry"
	readonly title: string
	readonly category: ScheduleBlockCategory
	readonly subjectValue: string
	readonly date: IsoDateString
	readonly daysOfWeek: ReadonlyArray<IsoWeekday>
	readonly startMinute: ScheduleMinute
	readonly endMinute: ScheduleMinute
	readonly teacherOrHost: string
	readonly locationOrLink: string
	readonly notes: string
}

function buildInitialFormValues(
	editorDialog: Exclude<ScheduleEditorDialogState, { readonly _tag: "Closed" }>,
	entries: ReadonlyArray<ScheduleEntry>,
	overrides: ReadonlyArray<ScheduleOverride>
): {
	readonly mode: "create" | "edit"
	readonly sourceEntryId?: ScheduleEntryId | undefined
	readonly occurrenceDate?: IsoDateString | undefined
	readonly sourceOverrideId?: ScheduleOverrideId | undefined
	readonly values: FormValues
} {
	if (editorDialog._tag === "Creating") {
		const weekday = getIsoWeekdayForDate(editorDialog.date)
		return {
			mode: "create",
			values: {
				recurrenceKind: "OneOffEntry",
				title: "",
				category: editorDialog.defaultCategory,
				subjectValue: NO_SUBJECT_SENTINEL,
				date: editorDialog.date,
				daysOfWeek: [weekday],
				startMinute: editorDialog.startMinute,
				endMinute: editorDialog.endMinute,
				teacherOrHost: "",
				locationOrLink: "",
				notes: ""
			}
		}
	}

	const entry = entries.find(
		(item) => item.entryId === editorDialog.sourceEntryId
	)
	const override = overrides.find(
		(item) =>
			item.entryId === editorDialog.sourceEntryId &&
			item.occurrenceDate === editorDialog.occurrenceDate &&
			item._tag === "RescheduledOccurrence"
	)
	const rescheduledOverride =
		override?._tag === "RescheduledOccurrence" ? override : undefined

	const resolvedDate =
		rescheduledOverride?.replacementDate ??
		(entry?._tag === "OneOffEntry" ? entry.date : editorDialog.occurrenceDate)
	const resolvedStart =
		rescheduledOverride?.replacementStartMinute ?? entry?.startMinute ?? 480
	const resolvedEnd =
		rescheduledOverride?.replacementEndMinute ?? entry?.endMinute ?? 540
	const resolvedDays =
		entry?._tag === "RecurringWeeklyEntry"
			? [...entry.daysOfWeek]
			: [getIsoWeekdayForDate(resolvedDate)]

	return {
		mode: "edit",
		sourceEntryId: editorDialog.sourceEntryId,
		occurrenceDate: editorDialog.occurrenceDate,
		...(editorDialog.sourceOverrideId !== undefined
			? { sourceOverrideId: editorDialog.sourceOverrideId }
			: {}),
		values: {
			recurrenceKind: entry?._tag ?? "OneOffEntry",
			title: rescheduledOverride?.patchedTitle ?? entry?.title ?? "",
			category: entry?.category ?? "study_block",
			subjectValue: entry?.subject ?? NO_SUBJECT_SENTINEL,
			date: resolvedDate,
			daysOfWeek: resolvedDays,
			startMinute: resolvedStart,
			endMinute: resolvedEnd,
			teacherOrHost: entry?.teacherOrHost ?? "",
			locationOrLink:
				rescheduledOverride?.patchedLocationOrLink ??
				entry?.locationOrLink ??
				"",
			notes: rescheduledOverride?.patchedNotes ?? entry?.notes ?? ""
		}
	}
}

function toNonEmptyWeekdays(
	days: ReadonlyArray<IsoWeekday>
): readonly [IsoWeekday, ...Array<IsoWeekday>] | undefined {
	const sorted = ALL_ISO_WEEKDAYS.filter((day) => days.includes(day))
	const [first, ...rest] = sorted
	return first !== undefined ? [first, ...rest] : undefined
}

interface InitialScheduleFormContext {
	readonly mode: "create" | "edit"
	readonly sourceEntryId?: ScheduleEntryId | undefined
	readonly occurrenceDate?: IsoDateString | undefined
	readonly sourceOverrideId?: ScheduleOverrideId | undefined
	readonly values: FormValues
}

function validateScheduleFormOnSubmit(
	value: FormValues,
	scheduleMessages: I18nMessages["schedule"]
): string | undefined {
	if (
		value.recurrenceKind === "RecurringWeeklyEntry" &&
		value.daysOfWeek.length === 0
	) {
		return scheduleMessages.dialogWeekdaysRequiredError
	}
	if (getScheduleTimeRangeError(value.startMinute, value.endMinute) !== null) {
		return scheduleMessages.dialogTimeRangeError
	}
	if (!isValidIsoDateString(value.date)) {
		return scheduleMessages.dialogDateLabel
	}
	return undefined
}

function buildScheduleEntrySubmission(
	initial: InitialScheduleFormContext,
	value: FormValues
): ScheduleEntryFormSubmission | null {
	const trimmedTitle = value.title.trim()
	if (
		trimmedTitle.length === 0 ||
		getScheduleTimeRangeError(value.startMinute, value.endMinute) !== null ||
		!isValidIsoDateString(value.date)
	) {
		return null
	}
	const nonEmptyDays = toNonEmptyWeekdays(value.daysOfWeek)
	if (
		value.recurrenceKind === "RecurringWeeklyEntry" &&
		nonEmptyDays === undefined
	) {
		return null
	}
	const resolvedSubject =
		value.subjectValue === NO_SUBJECT_SENTINEL
			? undefined
			: SUBJECT_BY_STRING.get(value.subjectValue)

	return {
		mode: initial.mode,
		...(initial.sourceEntryId !== undefined
			? { entryId: initial.sourceEntryId }
			: {}),
		...(initial.occurrenceDate !== undefined
			? { occurrenceDate: initial.occurrenceDate }
			: {}),
		...(initial.sourceOverrideId !== undefined
			? { sourceOverrideId: initial.sourceOverrideId }
			: {}),
		recurrenceKind: value.recurrenceKind,
		title: trimmedTitle,
		category: value.category,
		...(resolvedSubject !== undefined ? { subject: resolvedSubject } : {}),
		...(value.teacherOrHost.trim().length > 0
			? { teacherOrHost: value.teacherOrHost.trim() }
			: {}),
		locationOrLink: value.locationOrLink.trim(),
		notes: value.notes.trim(),
		date: value.date,
		...(value.recurrenceKind === "RecurringWeeklyEntry" &&
		nonEmptyDays !== undefined
			? { daysOfWeek: nonEmptyDays }
			: {}),
		startMinute: value.startMinute,
		endMinute: value.endMinute
	}
}

function parseSelectedWeekdays(
	nextValues: ReadonlyArray<string>
): Array<IsoWeekday> {
	const parsed: Array<IsoWeekday> = []
	for (const item of nextValues) {
		const day = WEEKDAY_BY_STRING.get(String(item))
		if (day !== undefined) {
			parsed.push(day)
		}
	}
	return ALL_ISO_WEEKDAYS.filter((day) => parsed.includes(day))
}

function resolveScheduleEndMinTime(startMinute: ScheduleMinute): string {
	return startMinute + SCHEDULE_MINUTE_STEP >= SCHEDULE_MAX_MINUTE
		? "23:59"
		: formatScheduleMinute(startMinute + SCHEDULE_MINUTE_STEP)
}

function formatEndTimeOptionMeta(
	time: string,
	startMinute: ScheduleMinute,
	scheduleMessages: I18nMessages["schedule"]
): string | undefined {
	const optionMinutes = resolveScheduleMinuteFromTimeString(time, "end")
	if (optionMinutes === null || optionMinutes <= startMinute) {
		return undefined
	}
	const diffMinutes = optionMinutes - startMinute
	const hours = Math.floor(diffMinutes / 60)
	const remainingMinutes = diffMinutes % 60
	if (hours === 0) {
		return scheduleMessages.dialogDurationMinutesFormat(remainingMinutes)
	}
	if (remainingMinutes === 0) {
		return scheduleMessages.dialogDurationHoursFormat(hours)
	}
	return scheduleMessages.dialogDurationHoursMinutesFormat(
		hours,
		remainingMinutes
	)
}

function computeAutoAdjustedEndMinute(
	prevStart: ScheduleMinute,
	prevEnd: ScheduleMinute,
	resolvedStart: ScheduleMinute
): ScheduleMinute {
	const previousDuration = prevEnd > prevStart ? prevEnd - prevStart : 60
	return Math.min(
		SCHEDULE_MAX_MINUTE,
		Math.max(
			resolvedStart + SCHEDULE_MINUTE_STEP,
			resolvedStart + previousDuration
		)
	)
}

function useScheduleEntryForm({
	initial,
	scheduleMessages,
	onSubmit
}: {
	readonly initial: InitialScheduleFormContext
	readonly scheduleMessages: I18nMessages["schedule"]
	readonly onSubmit: (submission: ScheduleEntryFormSubmission) => void
}) {
	return useForm({
		defaultValues: initial.values,
		validators: {
			onSubmit: ({ value }) =>
				validateScheduleFormOnSubmit(value, scheduleMessages)
		},
		onSubmit: ({ value }) => {
			const submission = buildScheduleEntrySubmission(initial, value)
			if (submission !== null) {
				onSubmit(submission)
			}
		}
	})
}

type ScheduleEntryFormApi = ReturnType<typeof useScheduleEntryForm>

function ScheduleRecurrenceField({
	form,
	scheduleMessages
}: {
	readonly form: ScheduleEntryFormApi
	readonly scheduleMessages: I18nMessages["schedule"]
}) {
	return (
		<form.Field name="recurrenceKind">
			{(field) => (
				<Field.Root>
					<Field.Label>{scheduleMessages.dialogRecurrenceLabel}</Field.Label>
					<ButtonGroup
						aria-label={scheduleMessages.dialogRecurrenceLabel}
						className="w-full"
					>
						<Button
							type="button"
							size="sm"
							variant={
								field.state.value === "RecurringWeeklyEntry"
									? "default"
									: "secondary"
							}
							data-slot="schedule-form-recurrence-weekly"
							className="flex-1"
							onClick={() => field.handleChange("RecurringWeeklyEntry")}
						>
							{scheduleMessages.dialogRecurrenceWeekly}
						</Button>
						<Button
							type="button"
							size="sm"
							variant={
								field.state.value === "OneOffEntry" ? "default" : "secondary"
							}
							data-slot="schedule-form-recurrence-oneoff"
							className="flex-1"
							onClick={() => field.handleChange("OneOffEntry")}
						>
							{scheduleMessages.dialogRecurrenceOneOff}
						</Button>
					</ButtonGroup>
				</Field.Root>
			)}
		</form.Field>
	)
}

function ScheduleTitleField({
	form,
	scheduleMessages
}: {
	readonly form: ScheduleEntryFormApi
	readonly scheduleMessages: I18nMessages["schedule"]
}) {
	const validateTitle = ({ value }: { readonly value: string }) =>
		value.trim().length === 0
			? scheduleMessages.dialogTitleRequiredError
			: undefined
	return (
		<form.Field
			name="title"
			validators={{
				onChange: validateTitle,
				onSubmit: validateTitle
			}}
		>
			{(field) => (
				<Field.Root>
					<Field.Label required>{scheduleMessages.dialogTitleLabel}</Field.Label>
					<Input
						data-slot="schedule-form-title-input"
						value={field.state.value}
						placeholder={scheduleMessages.dialogTitlePlaceholder}
						onBlur={field.handleBlur}
						onChange={(event) => field.handleChange(event.target.value)}
					/>
					{field.state.meta.errors[0] !== undefined ? (
						<p
							data-slot="schedule-form-title-error"
							role="alert"
							className="text-xs font-medium text-destructive"
						>
							{String(field.state.meta.errors[0])}
						</p>
					) : null}
				</Field.Root>
			)}
		</form.Field>
	)
}

function ScheduleCategoryAndSubjectFields({
	form,
	locale,
	scheduleMessages
}: {
	readonly form: ScheduleEntryFormApi
	readonly locale: AhademyLocale
	readonly scheduleMessages: I18nMessages["schedule"]
}) {
	return (
		<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
			<form.Field name="category">
				{(field) => (
					<Field.Root>
						<Field.Label>{scheduleMessages.dialogCategoryLabel}</Field.Label>
						<Select.Root
							value={field.state.value}
							onValueChange={(nextValue) => {
								const resolved =
									typeof nextValue === "string"
										? CATEGORY_BY_STRING.get(nextValue)
										: undefined
								if (resolved !== undefined) {
									field.handleChange(resolved)
								}
							}}
						>
							<Select.Trigger
								data-slot="schedule-form-category-select"
								aria-label={scheduleMessages.dialogCategoryLabel}
								className="w-full"
							>
								<Select.Value>
									{scheduleMessages.categoryLabels[field.state.value]}
								</Select.Value>
								<Select.Icon />
							</Select.Trigger>
							<Select.Portal>
								<Select.Positioner>
									<Select.Popup>
										<Select.List>
											{ALL_SCHEDULE_BLOCK_CATEGORIES.map((category) => (
												<Select.Item key={category} value={category}>
													<Select.ItemText>
														{scheduleMessages.categoryLabels[category]}
													</Select.ItemText>
												</Select.Item>
											))}
										</Select.List>
									</Select.Popup>
								</Select.Positioner>
							</Select.Portal>
						</Select.Root>
					</Field.Root>
				)}
			</form.Field>

			<form.Field name="subjectValue">
				{(field) => {
					const currentSubject = SUBJECT_BY_STRING.get(field.state.value)
					const displayLabel =
						currentSubject !== undefined
							? formatSubjectLabel(currentSubject, locale)
							: scheduleMessages.dialogSubjectNone
					return (
						<Field.Root>
							<Field.Label>{scheduleMessages.dialogSubjectLabel}</Field.Label>
							<Select.Root
								value={field.state.value}
								onValueChange={(nextValue) => {
									if (typeof nextValue === "string") {
										field.handleChange(nextValue)
									}
								}}
							>
								<Select.Trigger
									data-slot="schedule-form-subject-select"
									aria-label={scheduleMessages.dialogSubjectLabel}
									className="w-full"
								>
									<Select.Value>{displayLabel}</Select.Value>
									<Select.Icon />
								</Select.Trigger>
								<Select.Portal>
									<Select.Positioner>
										<Select.Popup>
											<Select.List>
												<Select.Item value={NO_SUBJECT_SENTINEL}>
													<Select.ItemText>
														{scheduleMessages.dialogSubjectNone}
													</Select.ItemText>
												</Select.Item>
												{SELECTABLE_STEM_SUBJECTS.map((subject) => (
													<Select.Item key={subject} value={subject}>
														<Select.ItemText>
															{formatSubjectLabel(subject, locale)}
														</Select.ItemText>
													</Select.Item>
												))}
											</Select.List>
										</Select.Popup>
									</Select.Positioner>
								</Select.Portal>
							</Select.Root>
						</Field.Root>
					)
				}}
			</form.Field>
		</div>
	)
}

function ScheduleWhenFields({
	form,
	calendarConfig,
	scheduleMessages
}: {
	readonly form: ScheduleEntryFormApi
	readonly calendarConfig: ReturnType<typeof createLocalizedCalendarConfig>
	readonly scheduleMessages: I18nMessages["schedule"]
}) {
	const planningBounds = useMemo(
		() => resolveCalendarYearRangeBounds("planning"),
		[]
	)
	return (
		<form.Subscribe selector={(state) => state.values.recurrenceKind}>
			{(recurrenceKind) =>
				recurrenceKind === "RecurringWeeklyEntry" ? (
					<form.Field name="daysOfWeek">
						{(field) => (
							<Field.Root>
								<Field.Label required>
									{scheduleMessages.dialogWeekdaysLabel}
								</Field.Label>
								<ToggleGroup
									multiple
									size="sm"
									aria-label={scheduleMessages.dialogWeekdaysLabel}
									data-slot="schedule-form-weekdays-group"
									value={field.state.value.map((day) => String(day))}
									onValueChange={(nextValues) => {
										field.handleChange(parseSelectedWeekdays(nextValues))
									}}
									className="flex flex-wrap gap-1"
								>
									{ALL_ISO_WEEKDAYS.map((day) => (
										<ToggleGroupItem
											key={day}
											value={String(day)}
											aria-label={scheduleMessages.weekdaysFull[day]}
											data-slot={`schedule-weekday-chip-${day}`}
											className="min-w-9 px-2 font-mono text-xs"
										>
											{scheduleMessages.weekdaysChip[day]}
										</ToggleGroupItem>
									))}
								</ToggleGroup>
								{field.state.value.length === 0 ? (
									<p className="text-xs font-medium text-destructive">
										{scheduleMessages.dialogWeekdaysRequiredError}
									</p>
								) : null}
							</Field.Root>
						)}
					</form.Field>
				) : (
					<form.Field name="date">
						{(field) => (
							<Field.Root>
								<Field.Label required>
									{scheduleMessages.dialogDateLabel}
								</Field.Label>
								<DatePicker
									dataSlot="schedule-form-date-input"
									ariaLabel={scheduleMessages.dialogDateLabel}
									placeholder={scheduleMessages.dialogDatePlaceholder}
									locale={calendarConfig.intlLocale}
									formatDisplayDate={calendarConfig.formatDisplayDate}
									clearable={false}
									weekStartsOn={1}
									fixedWeeks
									captionLayout="dropdown"
									startMonth={planningBounds.startMonth}
									endMonth={planningBounds.endMonth}
									formatters={calendarConfig.formatters}
									labels={calendarConfig.labels}
									value={isoDateToLocalDate(field.state.value)}
									onChange={(nextDate) => {
										if (nextDate !== undefined) {
											field.handleChange(localDateToIsoDate(nextDate))
										}
									}}
								/>
							</Field.Root>
						)}
					</form.Field>
				)
			}
		</form.Subscribe>
	)
}

function ScheduleTimeRangeFields({
	form,
	locale,
	scheduleMessages
}: {
	readonly form: ScheduleEntryFormApi
	readonly locale: AhademyLocale
	readonly scheduleMessages: I18nMessages["schedule"]
}) {
	return (
		<>
			<form.Subscribe
				selector={(state) => ({
					startMinute: state.values.startMinute,
					endMinute: state.values.endMinute
				})}
			>
				{({ startMinute, endMinute }) => {
					const timeLocale = TIME_LOCALE_TAG[locale]
					const hasTimeRangeError =
						getScheduleTimeRangeError(startMinute, endMinute) !== null
					const endMinTime = resolveScheduleEndMinTime(startMinute)
					return (
						<div className="grid grid-cols-2 gap-3">
							<form.Field name="startMinute">
								{(field) => (
									<Field.Root>
										<Field.Label required>
											{scheduleMessages.dialogStartTimeLabel}
										</Field.Label>
										<TimePicker
											dataSlot="schedule-form-start-select"
											ariaLabel={scheduleMessages.dialogStartTimeLabel}
											quickPickLabel={scheduleMessages.dialogTimeQuickPickAriaFormat(
												scheduleMessages.dialogStartTimeLabel
											)}
											locale={timeLocale}
											step={SCHEDULE_MINUTE_STEP}
											snapToStep
											min="00:00"
											max="23:45"
											required
											value={formatScheduleTimePickerValue(field.state.value)}
											onValueChange={(nextValue) => {
												const resolvedStart =
													nextValue !== null
														? resolveScheduleMinuteFromTimeString(
																nextValue,
																"start"
															)
														: null
												if (resolvedStart === null) {
													return
												}
												const prevStart = field.state.value
												const prevEnd = form.getFieldValue("endMinute")
												field.handleChange(resolvedStart)
												if (resolvedStart >= prevEnd) {
													form.setFieldValue(
														"endMinute",
														computeAutoAdjustedEndMinute(
															prevStart,
															prevEnd,
															resolvedStart
														)
													)
												}
											}}
										/>
									</Field.Root>
								)}
							</form.Field>

							<form.Field name="endMinute">
								{(field) => (
									<Field.Root>
										<Field.Label required>
											{scheduleMessages.dialogEndTimeLabel}
										</Field.Label>
										<TimePicker
											dataSlot="schedule-form-end-select"
											ariaLabel={scheduleMessages.dialogEndTimeLabel}
											quickPickLabel={scheduleMessages.dialogTimeQuickPickAriaFormat(
												scheduleMessages.dialogEndTimeLabel
											)}
											locale={timeLocale}
											step={SCHEDULE_MINUTE_STEP}
											snapToStep
											min={endMinTime}
											max="23:59"
											includeMax
											required
											hasError={hasTimeRangeError}
											formatOptionMeta={(time) =>
												formatEndTimeOptionMeta(
													time,
													startMinute,
													scheduleMessages
												)
											}
											value={formatScheduleTimePickerValue(field.state.value)}
											onValueChange={(nextValue) => {
												const resolvedEnd =
													nextValue !== null
														? resolveScheduleMinuteFromTimeString(
																nextValue,
																"end"
															)
														: null
												if (resolvedEnd !== null) {
													field.handleChange(resolvedEnd)
												}
											}}
										/>
									</Field.Root>
								)}
							</form.Field>
						</div>
					)
				}}
			</form.Subscribe>

			<form.Subscribe
				selector={(state) => ({
					startMinute: state.values.startMinute,
					endMinute: state.values.endMinute,
					submitError: state.errors[0]
				})}
			>
				{({ startMinute, endMinute, submitError }) => {
					const timeError =
						getScheduleTimeRangeError(startMinute, endMinute) !== null
							? scheduleMessages.dialogTimeRangeError
							: undefined
					const visibleError =
						timeError ??
						(submitError !== undefined ? String(submitError) : undefined)
					return visibleError !== undefined ? (
						<p
							data-slot="schedule-form-error"
							role="alert"
							className="text-xs font-medium text-destructive"
						>
							{visibleError}
						</p>
					) : null
				}}
			</form.Subscribe>
		</>
	)
}

function ScheduleMetadataFields({
	form,
	scheduleMessages
}: {
	readonly form: ScheduleEntryFormApi
	readonly scheduleMessages: I18nMessages["schedule"]
}) {
	return (
		<>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<form.Field name="teacherOrHost">
					{(field) => (
						<Field.Root>
							<Field.Label>{scheduleMessages.dialogTeacherLabel}</Field.Label>
							<Input
								data-slot="schedule-form-teacher-input"
								value={field.state.value}
								placeholder={scheduleMessages.dialogTeacherPlaceholder}
								onChange={(event) => field.handleChange(event.target.value)}
							/>
						</Field.Root>
					)}
				</form.Field>

				<form.Field name="locationOrLink">
					{(field) => (
						<Field.Root>
							<Field.Label>{scheduleMessages.dialogLocationLabel}</Field.Label>
							<Input
								data-slot="schedule-form-location-input"
								value={field.state.value}
								placeholder={scheduleMessages.dialogLocationPlaceholder}
								onChange={(event) => field.handleChange(event.target.value)}
							/>
						</Field.Root>
					)}
				</form.Field>
			</div>

			<form.Field name="notes">
				{(field) => (
					<Field.Root>
						<Field.Label>{scheduleMessages.dialogNotesLabel}</Field.Label>
						<Textarea
							rows={2}
							data-slot="schedule-form-notes-input"
							value={field.state.value}
							placeholder={scheduleMessages.dialogNotesPlaceholder}
							onChange={(event) => field.handleChange(event.target.value)}
						/>
					</Field.Root>
				)}
			</form.Field>
		</>
	)
}

function ScheduleEntryFormFooter({
	initial,
	scheduleMessages,
	onClose,
	onDelete
}: {
	readonly initial: InitialScheduleFormContext
	readonly scheduleMessages: I18nMessages["schedule"]
	readonly onClose: () => void
	readonly onDelete: ScheduleEntryDialogProps["onDelete"]
}) {
	const canDelete =
		initial.mode === "edit" &&
		initial.sourceEntryId !== undefined &&
		initial.occurrenceDate !== undefined
	return (
		<Dialog.Footer className="mt-5 flex items-center justify-between gap-2 sm:justify-between">
			<div>
				{canDelete ? (
					<Button
						type="button"
						variant="destructive"
						size="sm"
						data-slot="schedule-form-delete-btn"
						onClick={() => {
							if (
								initial.sourceEntryId === undefined ||
								initial.occurrenceDate === undefined
							) {
								return
							}
							onDelete({
								sourceEntryId: initial.sourceEntryId,
								occurrenceDate: initial.occurrenceDate,
								...(initial.sourceOverrideId !== undefined
									? { sourceOverrideId: initial.sourceOverrideId }
									: {})
							})
						}}
					>
						<Trash2 className="size-3.5" aria-hidden="true" />
						<span>{scheduleMessages.dialogDeleteButton}</span>
					</Button>
				) : null}
			</div>

			<div className="flex items-center gap-2">
				<Button
					type="button"
					variant="secondary"
					size="sm"
					data-slot="schedule-form-cancel-btn"
					onClick={onClose}
				>
					{scheduleMessages.dialogCancelButton}
				</Button>
				<Button
					type="submit"
					variant="default"
					size="sm"
					data-slot="schedule-form-save-btn"
				>
					{scheduleMessages.dialogSaveButton}
				</Button>
			</div>
		</Dialog.Footer>
	)
}

function ScheduleEntryForm({
	editorDialog,
	entries,
	overrides,
	onClose,
	onSubmit,
	onDelete
}: {
	readonly editorDialog: Exclude<
		ScheduleEditorDialogState,
		{ readonly _tag: "Closed" }
	>
	readonly entries: ReadonlyArray<ScheduleEntry>
	readonly overrides: ReadonlyArray<ScheduleOverride>
	readonly onClose: () => void
	readonly onSubmit: (submission: ScheduleEntryFormSubmission) => void
	readonly onDelete: ScheduleEntryDialogProps["onDelete"]
}) {
	const { locale, t } = useI18n()
	const initial = buildInitialFormValues(editorDialog, entries, overrides)
	const calendarConfig = useMemo(
		() => createLocalizedCalendarConfig(locale, t.schedule),
		[locale, t.schedule]
	)
	const form = useScheduleEntryForm({
		initial,
		scheduleMessages: t.schedule,
		onSubmit
	})

	return (
		<form
			data-slot="schedule-entry-form"
			className="mt-4 space-y-4"
			onSubmit={(event) => {
				event.preventDefault()
				event.stopPropagation()
				void form.handleSubmit()
			}}
		>
			<ScheduleRecurrenceField form={form} scheduleMessages={t.schedule} />
			<ScheduleTitleField form={form} scheduleMessages={t.schedule} />
			<ScheduleCategoryAndSubjectFields
				form={form}
				locale={locale}
				scheduleMessages={t.schedule}
			/>
			<ScheduleWhenFields
				form={form}
				calendarConfig={calendarConfig}
				scheduleMessages={t.schedule}
			/>
			<ScheduleTimeRangeFields
				form={form}
				locale={locale}
				scheduleMessages={t.schedule}
			/>
			<ScheduleMetadataFields form={form} scheduleMessages={t.schedule} />
			<ScheduleEntryFormFooter
				initial={initial}
				scheduleMessages={t.schedule}
				onClose={onClose}
				onDelete={onDelete}
			/>
		</form>
	)
}

export function ScheduleEntryDialog({
	editorDialog,
	entries,
	overrides,
	onClose,
	onSubmit,
	onDelete
}: ScheduleEntryDialogProps) {
	const { t } = useI18n()
	const isOpen = editorDialog._tag !== "Closed"
	const formKey =
		editorDialog._tag === "Creating"
			? `create:${editorDialog.date}:${editorDialog.startMinute}:${editorDialog.endMinute}:${editorDialog.defaultCategory}`
			: editorDialog._tag === "EditingOccurrence"
				? `edit:${editorDialog.sourceEntryId}:${editorDialog.occurrenceDate}:${editorDialog.sourceOverrideId ?? "base"}`
				: "closed"

	return (
		<Dialog.Root
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) {
					onClose()
				}
			}}
		>
			<Dialog.Content
				data-slot="schedule-entry-dialog"
				className="max-h-[90dvh] max-w-xl overflow-y-auto"
			>
				<Dialog.Header>
					<Dialog.Title>
						{editorDialog._tag === "EditingOccurrence"
							? t.schedule.dialogEditTitle
							: t.schedule.dialogCreateTitle}
					</Dialog.Title>
					<Dialog.Description>
						{t.schedule.dialogDescription}
					</Dialog.Description>
				</Dialog.Header>

				{editorDialog._tag !== "Closed" ? (
					<ScheduleEntryForm
						key={formKey}
						editorDialog={editorDialog}
						entries={entries}
						overrides={overrides}
						onClose={onClose}
						onSubmit={onSubmit}
						onDelete={onDelete}
					/>
				) : null}
			</Dialog.Content>
		</Dialog.Root>
	)
}
