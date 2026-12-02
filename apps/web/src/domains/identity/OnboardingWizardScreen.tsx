import {
	ALL_STUDENT_GRADE_TRACKS,
	formatGradeOrTrackLabel,
	formatStageLabel,
	formatSubjectLabel,
	resolveEducationStageForGradeTrack,
	resolveTargetSchoolPickerMode,
	SELECTABLE_STEM_SUBJECTS,
	type SelectableStemSubject,
	type UserAcademicProfile
} from "@ahademy/domain"
import {
	Button,
	ButtonGroup,
	Dialog,
	Input,
	Select,
	Stepper,
	SubjectIcon,
	VirtualizedSchoolCombobox
} from "@ahademy/ui"
import { useAtomSet, useAtomValue } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { Check, GraduationCap, School, ShieldCheck } from "lucide-react"
import { useMemo } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import {
	advanceOnboardingStep,
	buildOnboardingSubmission,
	createInitialOnboardingDraft,
	DEFAULT_ONBOARDING_SUBJECTS_BY_STAGE,
	goBackOnboardingStep,
	navigateOnboardingStep,
	ONBOARDING_STEM_SUBJECTS,
	type OnboardingValidationIssue,
	type StudentOnboardingPayload,
	selectOnboardingGradeTrack,
	selectOnboardingRole,
	type TeacherOnboardingPayload,
	toggleOnboardingSubject
} from "./onboarding-model"

export interface OnboardingStepperDialogProps {
	readonly open: boolean
	readonly locale: AhademyLocale
	readonly profile: UserAcademicProfile
	readonly onCompleteStudentOnboarding: (
		input: StudentOnboardingPayload
	) => void
	readonly onCompleteTeacherOnboarding: (
		input: TeacherOnboardingPayload
	) => void
	readonly onSkipOnboarding?: (() => void) | undefined
}

function resolveValidationMessage(
	issue: OnboardingValidationIssue | null,
	copy: I18nMessages["onboarding"]
): string | null {
	if (issue === null) {
		return null
	}
	switch (issue) {
		case "teacher_school_required":
			return copy.errorTeacherSchoolRequired
		case "teacher_edu_email_required":
			return copy.errorTeacherEduEmailRequired
		case "teacher_portfolio_required":
			return copy.errorTeacherPortfolioRequired
	}
}

export function OnboardingStepperDialog({
	open,
	locale,
	profile,
	onCompleteStudentOnboarding,
	onCompleteTeacherOnboarding,
	onSkipOnboarding
}: OnboardingStepperDialogProps) {
	const { t } = useI18n()
	const copy = t.onboarding
	const {
		userId,
		accountRole,
		displayName,
		email,
		gradeOrTrack,
		schoolName,
		targetSchoolName,
		focusSubjects,
		teacherVerificationStatus,
		teacherDepartment,
		teacherPortfolioUrl
	} = profile
	const focusSubjectsKey = focusSubjects.join(",")
	const stableFocusSubjects = useMemo(() => {
		const byName = new Map<string, SelectableStemSubject>(
			SELECTABLE_STEM_SUBJECTS.map((subject) => [subject, subject])
		)
		return focusSubjectsKey.split(",").flatMap((token) => {
			const matched = byName.get(token)
			return matched !== undefined ? [matched] : []
		})
	}, [focusSubjectsKey])
	const draftAtom = useMemo(
		() =>
			Atom.make(
				createInitialOnboardingDraft({
					userId,
					accountRole,
					displayName,
					email,
					gradeOrTrack,
					schoolName,
					targetSchoolName,
					focusSubjects: stableFocusSubjects,
					teacherVerificationStatus,
					teacherDepartment,
					teacherPortfolioUrl
				})
			),
		[
			open,
			userId,
			accountRole,
			displayName,
			email,
			gradeOrTrack,
			schoolName,
			targetSchoolName,
			stableFocusSubjects,
			teacherVerificationStatus,
			teacherDepartment,
			teacherPortfolioUrl
		]
	)
	const draft = useAtomValue(draftAtom)
	const setDraft = useAtomSet(draftAtom)

	const activeStage = resolveEducationStageForGradeTrack(draft.gradeOrTrack)
	const targetPickerMode = resolveTargetSchoolPickerMode(draft.gradeOrTrack)
	const stageLabel = formatStageLabel(activeStage, locale)
	const stageDefaultSubjectList = DEFAULT_ONBOARDING_SUBJECTS_BY_STAGE[
		activeStage
	]
		.map((subject) => formatSubjectLabel(subject, locale))
		.join(", ")
	const validationMessage = resolveValidationMessage(
		draft.validationIssue,
		copy
	)

	const handleStepperChange = (nextStep: number) => {
		if (nextStep === 1 || nextStep === 2 || nextStep === 3) {
			setDraft((prev) => navigateOnboardingStep(prev, nextStep))
		}
	}

	const handleNext = () => {
		setDraft((prev) => advanceOnboardingStep(prev))
	}

	const handleBack = () => {
		setDraft((prev) => goBackOnboardingStep(prev))
	}

	const handleSubmit = () => {
		const result = buildOnboardingSubmission(draft, profile)
		if (!result.ok) {
			setDraft((prev) => ({
				...prev,
				step: result.step,
				validationIssue: result.issue
			}))
			return
		}
		setDraft((prev) => ({
			...prev,
			validationIssue: null
		}))
		if (result.role === "student") {
			onCompleteStudentOnboarding(result.payload)
			return
		}
		onCompleteTeacherOnboarding(result.payload)
	}

	return (
		<Dialog.Root
			open={open}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					onSkipOnboarding?.()
				}
			}}
		>
			<Dialog.Content
				aria-label={copy.dialogAria}
				data-slot="onboarding-wizard-screen"
				className="flex max-h-[88dvh] max-w-xl flex-col overflow-hidden p-0"
			>
				<Stepper
					value={draft.step}
					onValueChange={handleStepperChange}
					className="flex min-h-0 flex-1 flex-col"
				>
					<div className="shrink-0 space-y-4 border-b border-border/70 px-6 pt-6 pb-4">
						<Dialog.Header>
							<Dialog.Title>{copy.dialogTitle}</Dialog.Title>
							<Dialog.Description>{copy.dialogDescription}</Dialog.Description>
						</Dialog.Header>

						<Stepper.Nav aria-label={copy.dialogAria}>
							<Stepper.Item step={1}>
								<Stepper.Trigger className="gap-2 px-1 py-0.5">
									<Stepper.Indicator className="size-7 text-xs">
										1
									</Stepper.Indicator>
									<Stepper.Title className="text-xs sm:text-sm">
										{copy.stepRole}
									</Stepper.Title>
								</Stepper.Trigger>
								<Stepper.Separator className="min-w-3 sm:min-w-6" />
							</Stepper.Item>

							<Stepper.Item step={2}>
								<Stepper.Trigger className="gap-2 px-1 py-0.5">
									<Stepper.Indicator className="size-7 text-xs">
										2
									</Stepper.Indicator>
									<Stepper.Title className="text-xs sm:text-sm">
										{draft.role === "teacher"
											? copy.stepTeacherVerify
											: copy.stepStudentSchool}
									</Stepper.Title>
								</Stepper.Trigger>
								<Stepper.Separator className="min-w-3 sm:min-w-6" />
							</Stepper.Item>

							<Stepper.Item step={3}>
								<Stepper.Trigger className="gap-2 px-1 py-0.5">
									<Stepper.Indicator className="size-7 text-xs">
										3
									</Stepper.Indicator>
									<Stepper.Title className="text-xs sm:text-sm">
										{copy.stepSubjects}
									</Stepper.Title>
								</Stepper.Trigger>
							</Stepper.Item>
						</Stepper.Nav>
					</div>

					<div className="h-[390px] max-h-[58dvh] overflow-y-auto px-6 py-5">
						<Stepper.Panel className="pt-0">
							<Stepper.Content value={1} className="space-y-5">
								<div
									data-slot="onboarding-role-step"
									className="grid gap-3 sm:grid-cols-2"
								>
									<button
										type="button"
										data-slot="onboarding-role-student-btn"
										aria-pressed={draft.role === "student"}
										onClick={() => {
											setDraft((prev) => selectOnboardingRole(prev, "student"))
										}}
										className={`rounded border-2 p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
											draft.role === "student"
												? "border-primary-border bg-primary/10 elevate-primary"
												: "border-border bg-background hover:bg-muted/30"
										}`}
									>
										<div className="flex items-start justify-between gap-2">
											<span className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
												<GraduationCap
													className="size-4 shrink-0 text-accent-ink"
													aria-hidden="true"
												/>
												<span>{copy.roleStudentTitle}</span>
											</span>
											{draft.role === "student" ? (
												<span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
													<Check
														className="size-3 stroke-[3]"
														aria-hidden="true"
													/>
												</span>
											) : null}
										</div>
										<p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
											{copy.roleStudentDesc}
										</p>
									</button>

									<button
										type="button"
										data-slot="onboarding-role-teacher-btn"
										aria-pressed={draft.role === "teacher"}
										onClick={() => {
											setDraft((prev) => selectOnboardingRole(prev, "teacher"))
										}}
										className={`rounded border-2 p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
											draft.role === "teacher"
												? "border-primary-border bg-primary/10 elevate-primary"
												: "border-border bg-background hover:bg-muted/30"
										}`}
									>
										<div className="flex items-start justify-between gap-2">
											<span className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
												<School
													className="size-4 shrink-0 text-accent-ink"
													aria-hidden="true"
												/>
												<span>{copy.roleTeacherTitle}</span>
											</span>
											{draft.role === "teacher" ? (
												<span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
													<Check
														className="size-3 stroke-[3]"
														aria-hidden="true"
													/>
												</span>
											) : null}
										</div>
										<p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
											{copy.roleTeacherDesc}
										</p>
									</button>
								</div>

								<div className="space-y-1.5">
									<label
										htmlFor="onboarding-display-name"
										className="text-xs font-semibold text-foreground"
									>
										{copy.displayNameLabel}
									</label>
									<Input
										id="onboarding-display-name"
										data-slot="onboarding-name-input"
										value={draft.displayName}
										onChange={(e) => {
											const nextValue = e.currentTarget.value
											setDraft((prev) => ({
												...prev,
												displayName: nextValue,
												validationIssue: null
											}))
										}}
										placeholder={
											draft.role === "teacher"
												? copy.displayNamePlaceholderTeacher
												: copy.displayNamePlaceholderStudent
										}
									/>
								</div>
							</Stepper.Content>

							<Stepper.Content value={2} className="space-y-4">
								{draft.role === "student" ? (
									<div
										data-slot="onboarding-student-step"
										className="space-y-4"
									>
										<div className="space-y-1.5">
											<label
												htmlFor="onboarding-grade-select"
												className="text-xs font-semibold text-foreground"
											>
												{copy.gradeLabel}
											</label>
											<Select.Root
												value={draft.gradeOrTrack}
												onValueChange={(nextGrade) => {
													if (nextGrade !== null) {
														setDraft((prev) =>
															selectOnboardingGradeTrack(prev, nextGrade)
														)
													}
												}}
											>
												<Select.Trigger
													id="onboarding-grade-select"
													data-slot="onboarding-grade-select"
													aria-label={copy.gradeLabel}
													className="w-full"
												>
													<Select.Value>
														{formatGradeOrTrackLabel(
															draft.gradeOrTrack,
															locale
														)}
													</Select.Value>
													<Select.Icon />
												</Select.Trigger>
												<Select.Portal>
													<Select.Positioner className="z-[100]">
														<Select.Popup>
															<Select.List>
																{ALL_STUDENT_GRADE_TRACKS.map((grade) => (
																	<Select.Item key={grade} value={grade}>
																		<Select.ItemText>
																			{formatGradeOrTrackLabel(grade, locale)}
																		</Select.ItemText>
																		<Select.ItemIndicator>
																			✓
																		</Select.ItemIndicator>
																	</Select.Item>
																))}
															</Select.List>
														</Select.Popup>
													</Select.Positioner>
												</Select.Portal>
											</Select.Root>
											<p
												data-slot="onboarding-stage-preview"
												className="rounded border border-border/70 bg-muted/30 px-3 py-2 text-xs text-muted-foreground"
											>
												{copy.stagePreviewHintFormat(
													stageLabel,
													stageDefaultSubjectList
												)}
											</p>
										</div>

										<div className="min-w-0 space-y-1.5">
											<label
												htmlFor="onboarding-school-name"
												className="text-xs font-semibold text-foreground"
											>
												{copy.studentSchoolLabel}
											</label>
											<VirtualizedSchoolCombobox
												id="onboarding-school-name"
												inputDataSlot="onboarding-school-input"
												value={draft.schoolName}
												onValueChange={(nextSchool) => {
													setDraft((prev) => ({
														...prev,
														schoolName: nextSchool,
														validationIssue: null
													}))
												}}
												gradeOrTrack={draft.gradeOrTrack}
												locale={locale}
												placeholder={copy.schoolPlaceholder}
											/>
										</div>

										<div className="min-w-0 space-y-1.5">
											<label
												htmlFor="onboarding-target-school-name"
												className="text-xs font-semibold text-foreground"
											>
												{copy.studentTargetSchoolLabel}
											</label>
											{targetPickerMode.kind === "k12_catalog" ? (
												<VirtualizedSchoolCombobox
													id="onboarding-target-school-name"
													inputDataSlot="onboarding-target-school-input"
													value={draft.targetSchoolName}
													onValueChange={(nextTargetSchool) => {
														setDraft((prev) => ({
															...prev,
															targetSchoolName: nextTargetSchool,
															validationIssue: null
														}))
													}}
													stageFilter={targetPickerMode.targetStage}
													locale={locale}
													placeholder={
														targetPickerMode.targetStage === "middle"
															? copy.targetSchoolPlaceholderMiddle
															: copy.targetSchoolPlaceholderHigh
													}
												/>
											) : (
												<Input
													id="onboarding-target-school-name"
													data-slot="onboarding-target-school-input"
													value={draft.targetSchoolName}
													onChange={(e) => {
														const nextTargetSchool = e.currentTarget.value
														setDraft((prev) => ({
															...prev,
															targetSchoolName: nextTargetSchool,
															validationIssue: null
														}))
													}}
													placeholder={copy.targetSchoolPlaceholderUniversity}
												/>
											)}
											<p className="text-[11px] text-muted-foreground">
												{copy.studentTargetSchoolHint}
											</p>
										</div>
									</div>
								) : (
									<div
										data-slot="onboarding-teacher-step"
										className="space-y-4"
									>
										<div
											data-slot="teacher-zero-id-notice"
											className="flex items-start gap-2.5 rounded border border-primary-border/40 bg-primary/10 px-3.5 py-2.5 text-xs text-foreground"
										>
											<ShieldCheck
												className="mt-0.5 size-4 shrink-0 text-accent-ink"
												aria-hidden="true"
											/>
											<div className="space-y-0.5">
												<p className="font-bold">{copy.teacherPrivacyTitle}</p>
												<p className="text-muted-foreground">
													{copy.teacherPrivacyBody}
												</p>
											</div>
										</div>

										<div className="min-w-0 space-y-1.5">
											<label
												htmlFor="onboarding-school-name"
												className="text-xs font-semibold text-foreground"
											>
												{copy.teacherSchoolLabel}
											</label>
											<VirtualizedSchoolCombobox
												id="onboarding-school-name"
												inputDataSlot="onboarding-school-input"
												value={draft.schoolName}
												onValueChange={(nextSchool) => {
													setDraft((prev) => ({
														...prev,
														schoolName: nextSchool,
														validationIssue: null
													}))
												}}
												locale={locale}
												placeholder={copy.schoolPlaceholder}
											/>
										</div>

										<div className="space-y-1.5">
											<span className="text-xs font-semibold text-foreground">
												{copy.teacherTrackLabel}
											</span>
											<ButtonGroup aria-label={copy.teacherTrackAria}>
												<Button
													type="button"
													size="xs"
													data-slot="teacher-track-edu-btn"
													variant={
														draft.verificationTrack === "institutional_email"
															? "default"
															: "secondary"
													}
													onClick={() => {
														setDraft((prev) => ({
															...prev,
															verificationTrack: "institutional_email",
															validationIssue: null
														}))
													}}
												>
													{copy.teacherTrackEdu}
												</Button>
												<Button
													type="button"
													size="xs"
													data-slot="teacher-track-portfolio-btn"
													variant={
														draft.verificationTrack === "portfolio_proof"
															? "default"
															: "secondary"
													}
													onClick={() => {
														setDraft((prev) => ({
															...prev,
															verificationTrack: "portfolio_proof",
															validationIssue: null
														}))
													}}
												>
													{copy.teacherTrackPortfolio}
												</Button>
											</ButtonGroup>
										</div>

										<div className="grid gap-3 sm:grid-cols-2">
											<div className="space-y-1.5">
												<label
													htmlFor="onboarding-teacher-dept"
													className="text-xs font-semibold text-foreground"
												>
													{copy.teacherDeptLabel}
												</label>
												<Input
													id="onboarding-teacher-dept"
													data-slot="onboarding-teacher-dept-input"
													value={draft.teacherDepartment}
													onChange={(e) => {
														const nextDept = e.currentTarget.value
														setDraft((prev) => ({
															...prev,
															teacherDepartment: nextDept,
															validationIssue: null
														}))
													}}
													placeholder={copy.teacherDeptPlaceholder}
												/>
											</div>

											<div className="space-y-1.5">
												<label
													htmlFor="onboarding-teacher-email"
													className="text-xs font-semibold text-foreground"
												>
													{draft.verificationTrack === "institutional_email"
														? copy.teacherEmailEduLabel
														: copy.teacherEmailContactLabel}
												</label>
												<Input
													id="onboarding-teacher-email"
													data-slot="onboarding-teacher-email-input"
													value={draft.teacherEmail}
													onChange={(e) => {
														const nextEmail = e.currentTarget.value
														setDraft((prev) => ({
															...prev,
															teacherEmail: nextEmail,
															validationIssue: null
														}))
													}}
													placeholder={
														draft.verificationTrack === "institutional_email"
															? copy.teacherEmailEduPlaceholder
															: copy.teacherEmailContactPlaceholder
													}
												/>
											</div>
										</div>

										{draft.verificationTrack === "portfolio_proof" ? (
											<div className="space-y-1.5">
												<label
													htmlFor="onboarding-teacher-portfolio"
													className="text-xs font-semibold text-foreground"
												>
													{copy.teacherPortfolioLabel}
												</label>
												<Input
													id="onboarding-teacher-portfolio"
													data-slot="onboarding-teacher-portfolio-input"
													value={draft.teacherPortfolioUrl}
													onChange={(e) => {
														const nextUrl = e.currentTarget.value
														setDraft((prev) => ({
															...prev,
															teacherPortfolioUrl: nextUrl,
															validationIssue: null
														}))
													}}
													placeholder={copy.teacherPortfolioPlaceholder}
												/>
											</div>
										) : null}

										<div className="space-y-1.5">
											<label
												htmlFor="onboarding-teacher-note"
												className="text-xs font-semibold text-foreground"
											>
												{copy.teacherNoteLabel}
											</label>
											<Input
												id="onboarding-teacher-note"
												data-slot="onboarding-teacher-note-input"
												value={draft.credentialNote}
												onChange={(e) => {
													const nextNote = e.currentTarget.value
													setDraft((prev) => ({
														...prev,
														credentialNote: nextNote,
														validationIssue: null
													}))
												}}
												placeholder={copy.teacherNotePlaceholder}
											/>
										</div>
									</div>
								)}
							</Stepper.Content>

							<Stepper.Content value={3} className="space-y-4">
								<div
									data-slot="onboarding-subjects-step"
									className="space-y-4"
								>
									<div className="space-y-1">
										<p className="text-sm font-semibold text-foreground">
											{draft.role === "teacher"
												? copy.subjectsHeadingTeacher
												: copy.subjectsHeadingStudent}
										</p>
										<p className="text-xs text-muted-foreground">
											{copy.subjectsHelper}
										</p>
									</div>

									<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
										{ONBOARDING_STEM_SUBJECTS.map((subject) => {
											const isSelected = draft.focusSubjects.includes(subject)
											return (
												<button
													key={subject}
													type="button"
													data-slot="onboarding-subject-pill"
													data-subject={subject}
													aria-pressed={isSelected}
													onClick={() => {
														setDraft((prev) =>
															toggleOnboardingSubject(prev, subject)
														)
													}}
													className={`flex items-center justify-between gap-2 rounded border-2 px-3 py-2.5 text-left text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
														isSelected
															? "border-primary-border bg-primary/10 text-foreground elevate-primary"
															: "border-border bg-background text-foreground hover:bg-muted/30"
													}`}
												>
													<span className="flex min-w-0 items-center gap-2">
														<SubjectIcon subject={subject} size="sm" />
														<span className="truncate">
															{formatSubjectLabel(subject, locale)}
														</span>
													</span>
													{isSelected ? (
														<Check
															className="size-3.5 shrink-0 text-accent-ink stroke-[2.5]"
															aria-hidden="true"
														/>
													) : null}
												</button>
											)
										})}
									</div>

									<p
										data-slot="onboarding-setup-summary"
										className="rounded border border-border/70 bg-muted/30 px-3 py-2 text-xs font-medium text-muted-foreground"
									>
										{draft.role === "teacher"
											? copy.summaryTeacherFormat(
													draft.schoolName.trim() || copy.roleTeacherTitle,
													draft.focusSubjects.length
												)
											: draft.targetSchoolName.trim().length > 0
												? copy.summaryStudentWithTargetFormat(
														formatGradeOrTrackLabel(draft.gradeOrTrack, locale),
														draft.focusSubjects.length,
														draft.targetSchoolName.trim()
													)
												: copy.summaryStudentFormat(
														formatGradeOrTrackLabel(draft.gradeOrTrack, locale),
														draft.focusSubjects.length
													)}
									</p>
								</div>
							</Stepper.Content>
						</Stepper.Panel>

						{validationMessage !== null ? (
							<div
								role="alert"
								data-slot="onboarding-validation-error"
								className="mt-4 rounded border border-destructive-border/60 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive"
							>
								{validationMessage}
							</div>
						) : null}
					</div>

					<Dialog.Footer className="mt-0 flex shrink-0 flex-row items-center justify-between gap-2 border-t border-border/70 bg-muted/20 px-6 py-3.5 sm:flex-row sm:justify-between">
						<div className="flex items-center gap-2">
							{draft.step > 1 ? (
								<Button
									type="button"
									size="sm"
									variant="secondary"
									data-slot="onboarding-back-btn"
									onClick={handleBack}
								>
									{copy.backButton}
								</Button>
							) : null}
							{onSkipOnboarding !== undefined ? (
								<Button
									type="button"
									size="sm"
									variant="ghost"
									data-slot="onboarding-skip-btn"
									onClick={onSkipOnboarding}
								>
									{copy.skipButton}
								</Button>
							) : null}
						</div>

						{draft.step < 3 ? (
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="onboarding-next-btn"
								onClick={handleNext}
							>
								{copy.nextButton}
							</Button>
						) : (
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="onboarding-submit-btn"
								onClick={handleSubmit}
							>
								{draft.role === "teacher"
									? copy.submitTeacherButton
									: copy.submitStudentButton}
							</Button>
						)}
					</Dialog.Footer>
				</Stepper>
			</Dialog.Content>
		</Dialog.Root>
	)
}
