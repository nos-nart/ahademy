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
import { type AhademyLocale, useI18n } from "../../i18n"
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

	const form = useForm({
		defaultValues: initial.values,
		validators: {
			onSubmit: ({ value }) => {
				if (value.title.trim().length === 0) {
					return t.schedule.dialogTitleRequiredError
				}
				if (
					value.recurrenceKind === "RecurringWeeklyEntry" &&
					value.daysOfWeek.length === 0
				) {
					return t.schedule.dialogWeekdaysRequiredError
				}
				if (getScheduleTimeRangeError(value.startMinute, value.endMinute) !== null) {
					return t.schedule.dialogTimeRangeError
				}
				if (!isValidIsoDateString(value.date)) {
					return t.schedule.dialogDateLabel
				}
				return undefined
			}
		},
		onSubmit: ({ value }) => {
			const trimmedTitle = value.title.trim()
			if (trimmedTitle.length === 0) {
				return
			}
			if (
				getScheduleTimeRangeError(value.startMinute, value.endMinute) !== null
			) {
				return
			}
			if (!isValidIsoDateString(value.date)) {
				return
			}
			const nonEmptyDays = toNonEmptyWeekdays(value.daysOfWeek)
			if (
				value.recurrenceKind === "RecurringWeeklyEntry" &&
				nonEmptyDays === undefined
			) {
				return
			}
			const resolvedSubject =
				value.subjectValue === NO_SUBJECT_SENTINEL
					? undefined
					: SUBJECT_BY_STRING.get(value.subjectValue)

			onSubmit({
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
			})
		}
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
			<form.Field name="recurrenceKind">
				{(field) => (
					<Field.Root>
						<Field.Label>{t.schedule.dialogRecurrenceLabel}</Field.Label>
						<ButtonGroup
							aria-label={t.schedule.dialogRecurrenceLabel}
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
								{t.schedule.dialogRecurrenceWeekly}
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
								{t.schedule.dialogRecurrenceOneOff}
							</Button>
						</ButtonGroup>
					</Field.Root>
				)}
			</form.Field>

			<form.Field
				name="title"
				validators={{
					onChange: ({ value }) =>
						value.trim().length === 0
							? t.schedule.dialogTitleRequiredError
							: undefined
				}}
			>
				{(field) => (
					<Field.Root>
						<Field.Label required>{t.schedule.dialogTitleLabel}</Field.Label>
						<Input
							data-slot="schedule-form-title-input"
							value={field.state.value}
							placeholder={t.schedule.dialogTitlePlaceholder}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
						/>
						{field.state.meta.errors[0] !== undefined ? (
							<p className="text-xs font-medium text-destructive">
								{String(field.state.meta.errors[0])}
							</p>
						) : null}
					</Field.Root>
				)}
			</form.Field>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<form.Field name="category">
					{(field) => (
						<Field.Root>
							<Field.Label>{t.schedule.dialogCategoryLabel}</Field.Label>
							<Select.Root
								value={field.state.value}
								onValueChange={(nextValue) => {
									if (typeof nextValue !== "string") {
										return
									}
									const resolved = CATEGORY_BY_STRING.get(nextValue)
									if (resolved !== undefined) {
										field.handleChange(resolved)
									}
								}}
							>
								<Select.Trigger
									data-slot="schedule-form-category-select"
									aria-label={t.schedule.dialogCategoryLabel}
									className="w-full"
								>
									<Select.Value>
										{t.schedule.categoryLabels[field.state.value]}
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
															{t.schedule.categoryLabels[category]}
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
								: t.schedule.dialogSubjectNone
						return (
							<Field.Root>
								<Field.Label>{t.schedule.dialogSubjectLabel}</Field.Label>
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
										aria-label={t.schedule.dialogSubjectLabel}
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
															{t.schedule.dialogSubjectNone}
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

			<form.Subscribe selector={(state) => state.values.recurrenceKind}>
				{(recurrenceKind) =>
					recurrenceKind === "RecurringWeeklyEntry" ? (
						<form.Field name="daysOfWeek">
							{(field) => (
								<Field.Root>
									<Field.Label required>
										{t.schedule.dialogWeekdaysLabel}
									</Field.Label>
									<ToggleGroup
										multiple
										size="sm"
										aria-label={t.schedule.dialogWeekdaysLabel}
										data-slot="schedule-form-weekdays-group"
										value={field.state.value.map((day) => String(day))}
										onValueChange={(nextValues) => {
											const parsed: Array<IsoWeekday> = []
											for (const item of nextValues) {
												const day = WEEKDAY_BY_STRING.get(String(item))
												if (day !== undefined) {
													parsed.push(day)
												}
											}
											field.handleChange(
												ALL_ISO_WEEKDAYS.filter((day) => parsed.includes(day))
											)
										}}
										className="flex flex-wrap gap-1"
									>
										{ALL_ISO_WEEKDAYS.map((day) => (
											<ToggleGroupItem
												key={day}
												value={String(day)}
												aria-label={t.schedule.weekdaysFull[day]}
												data-slot={`schedule-weekday-chip-${day}`}
												className="min-w-9 px-2 font-mono text-xs"
											>
												{t.schedule.weekdaysChip[day]}
											</ToggleGroupItem>
										))}
									</ToggleGroup>
									{field.state.value.length === 0 ? (
										<p className="text-xs font-medium text-destructive">
											{t.schedule.dialogWeekdaysRequiredError}
										</p>
									) : null}
								</Field.Root>
							)}
						</form.Field>
					) : (
						<form.Field name="date">
							{(field) => (
								<Field.Root>
									<Field.Label required>{t.schedule.dialogDateLabel}</Field.Label>
									<DatePicker
										dataSlot="schedule-form-date-input"
										ariaLabel={t.schedule.dialogDateLabel}
										placeholder={t.schedule.dialogDatePlaceholder}
										locale={calendarConfig.intlLocale}
										formatDisplayDate={calendarConfig.formatDisplayDate}
										clearable={false}
										weekStartsOn={1}
										fixedWeeks
										captionLayout="dropdown"
										startMonth={resolveCalendarYearRangeBounds("planning").startMonth}
										endMonth={resolveCalendarYearRangeBounds("planning").endMonth}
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
					const endMinTime =
						startMinute + SCHEDULE_MINUTE_STEP >= SCHEDULE_MAX_MINUTE
							? "23:59"
							: formatScheduleMinute(startMinute + SCHEDULE_MINUTE_STEP)

					const formatEndOptionMeta = (time: string): string | undefined => {
						const optionMinutes = parseTimeStringToMinutes(time)
						if (optionMinutes === null || optionMinutes <= startMinute) {
							return undefined
						}
						const diffMinutes = optionMinutes - startMinute
						const hours = Math.floor(diffMinutes / 60)
						const remainingMinutes = diffMinutes % 60
						if (hours === 0) {
							return t.schedule.dialogDurationMinutesFormat(remainingMinutes)
						}
						if (remainingMinutes === 0) {
							return t.schedule.dialogDurationHoursFormat(hours)
						}
						return t.schedule.dialogDurationHoursMinutesFormat(
							hours,
							remainingMinutes
						)
					}

					return (
						<div className="grid grid-cols-2 gap-3">
							<form.Field name="startMinute">
								{(field) => (
									<Field.Root>
										<Field.Label required>
											{t.schedule.dialogStartTimeLabel}
										</Field.Label>
										<TimePicker
											dataSlot="schedule-form-start-select"
											ariaLabel={t.schedule.dialogStartTimeLabel}
											quickPickLabel={t.schedule.dialogTimeQuickPickAriaFormat(
												t.schedule.dialogStartTimeLabel
											)}
											locale={timeLocale}
											step={SCHEDULE_MINUTE_STEP}
											snapToStep
											min="00:00"
											max="23:45"
											required
											value={formatScheduleTimePickerValue(field.state.value)}
											onValueChange={(nextValue) => {
												if (nextValue === null) {
													return
												}
												const resolvedStart = resolveScheduleMinuteFromTimeString(
													nextValue,
													"start"
												)
												if (resolvedStart === null) {
													return
												}
												const prevStart = field.state.value
												const prevEnd = form.getFieldValue("endMinute")
												field.handleChange(resolvedStart)
												if (resolvedStart >= prevEnd) {
													const previousDuration =
														prevEnd > prevStart ? prevEnd - prevStart : 60
													const nextEnd = Math.min(
														SCHEDULE_MAX_MINUTE,
														Math.max(
															resolvedStart + SCHEDULE_MINUTE_STEP,
															resolvedStart + previousDuration
														)
													)
													form.setFieldValue("endMinute", nextEnd)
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
											{t.schedule.dialogEndTimeLabel}
										</Field.Label>
										<TimePicker
											dataSlot="schedule-form-end-select"
											ariaLabel={t.schedule.dialogEndTimeLabel}
											quickPickLabel={t.schedule.dialogTimeQuickPickAriaFormat(
												t.schedule.dialogEndTimeLabel
											)}
											locale={timeLocale}
											step={SCHEDULE_MINUTE_STEP}
											snapToStep
											min={endMinTime}
											max={
												field.state.value >= SCHEDULE_MAX_MINUTE
													? "23:59"
													: "23:45"
											}
											required
											hasError={hasTimeRangeError}
											formatOptionMeta={formatEndOptionMeta}
											value={formatScheduleTimePickerValue(field.state.value)}
											onValueChange={(nextValue) => {
												if (nextValue === null) {
													return
												}
												const resolvedEnd = resolveScheduleMinuteFromTimeString(
													nextValue,
													"end"
												)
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
							? t.schedule.dialogTimeRangeError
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

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<form.Field name="teacherOrHost">
					{(field) => (
						<Field.Root>
							<Field.Label>{t.schedule.dialogTeacherLabel}</Field.Label>
							<Input
								data-slot="schedule-form-teacher-input"
								value={field.state.value}
								placeholder={t.schedule.dialogTeacherPlaceholder}
								onChange={(event) => field.handleChange(event.target.value)}
							/>
						</Field.Root>
					)}
				</form.Field>

				<form.Field name="locationOrLink">
					{(field) => (
						<Field.Root>
							<Field.Label>{t.schedule.dialogLocationLabel}</Field.Label>
							<Input
								data-slot="schedule-form-location-input"
								value={field.state.value}
								placeholder={t.schedule.dialogLocationPlaceholder}
								onChange={(event) => field.handleChange(event.target.value)}
							/>
						</Field.Root>
					)}
				</form.Field>
			</div>

			<form.Field name="notes">
				{(field) => (
					<Field.Root>
						<Field.Label>{t.schedule.dialogNotesLabel}</Field.Label>
						<Textarea
							rows={2}
							data-slot="schedule-form-notes-input"
							value={field.state.value}
							placeholder={t.schedule.dialogNotesPlaceholder}
							onChange={(event) => field.handleChange(event.target.value)}
						/>
					</Field.Root>
				)}
			</form.Field>

			<Dialog.Footer className="mt-5 flex items-center justify-between gap-2 sm:justify-between">
				<div>
					{initial.mode === "edit" &&
					initial.sourceEntryId !== undefined &&
					initial.occurrenceDate !== undefined ? (
						<Button
							type="button"
							variant="destructive"
							size="sm"
							data-slot="schedule-form-delete-btn"
							onClick={() => {
								const sourceEntryId = initial.sourceEntryId
								const occurrenceDate = initial.occurrenceDate
								if (sourceEntryId === undefined || occurrenceDate === undefined) {
									return
								}
								onDelete({
									sourceEntryId,
									occurrenceDate,
									...(initial.sourceOverrideId !== undefined
										? { sourceOverrideId: initial.sourceOverrideId }
										: {})
								})
							}}
						>
							<Trash2 className="size-3.5" aria-hidden="true" />
							<span>{t.schedule.dialogDeleteButton}</span>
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
						{t.schedule.dialogCancelButton}
					</Button>
					<Button
						type="submit"
						variant="default"
						size="sm"
						data-slot="schedule-form-save-btn"
					>
						{t.schedule.dialogSaveButton}
					</Button>
				</div>
			</Dialog.Footer>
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
