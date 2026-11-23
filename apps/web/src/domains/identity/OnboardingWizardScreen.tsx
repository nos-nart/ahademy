import {
	ALL_STUDENT_GRADE_TRACKS,
	formatGradeOrTrackLabel,
	formatSubjectLabel,
	type StudentGradeTrack,
	type Subject,
	type UserAcademicProfile
} from "@ahademy/domain"
import {
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Input,
	Select,
	SubjectIcon,
	VirtualizedSchoolCombobox
} from "@ahademy/ui"
import { useState } from "react"
import { type AhademyLocale, useI18n } from "../../i18n"

const ONBOARDING_STEM_SUBJECTS: ReadonlyArray<Subject> = [
	"math",
	"physics",
	"chemistry",
	"biology",
	"natural_science",
	"informatics",
	"technology"
]

export function OnboardingWizardScreen({
	locale,
	profile,
	onCompleteStudentOnboarding,
	onCompleteTeacherOnboarding,
	onSkipOnboarding
}: {
	readonly locale: AhademyLocale
	readonly profile: UserAcademicProfile
	readonly onCompleteStudentOnboarding: (input: {
		readonly displayName: string
		readonly gradeOrTrack: StudentGradeTrack
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
	}) => void
	readonly onCompleteTeacherOnboarding: (input: {
		readonly displayName: string
		readonly email: string
		readonly schoolName: string
		readonly teacherDepartment: string
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly verificationTrack: "institutional_email" | "portfolio_proof"
		readonly teacherPortfolioUrl?: string | undefined
		readonly credentialNote?: string | undefined
	}) => void
	readonly onSkipOnboarding?: (() => void) | undefined
}) {
	const { t } = useI18n()
	const [selectedRole, setSelectedRole] = useState<"student" | "teacher">(
		profile.accountRole === "teacher" ? "teacher" : "student"
	)
	const [displayName, setDisplayName] = useState(
		profile.displayName === "Khách (Chưa đăng nhập)" ? "" : profile.displayName
	)
	const [gradeOrTrack, setGradeOrTrack] = useState<StudentGradeTrack>(
		profile.gradeOrTrack
	)
	const [schoolName, setSchoolName] = useState(profile.schoolName)
	const [focusSubjects, setFocusSubjects] = useState<ReadonlyArray<Subject>>(
		profile.focusSubjects.length > 0 ? profile.focusSubjects : ["math"]
	)
	const [verificationTrack, setVerificationTrack] = useState<
		"institutional_email" | "portfolio_proof"
	>(profile.email.endsWith(".edu.vn") ? "institutional_email" : "portfolio_proof")
	const [teacherEmail, setTeacherEmail] = useState(profile.email)
	const [teacherDepartment, setTeacherDepartment] = useState(
		profile.teacherDepartment ?? "Tổ Toán - Tin"
	)
	const [teacherPortfolioUrl, setTeacherPortfolioUrl] = useState(
		profile.teacherPortfolioUrl ?? ""
	)
	const [credentialNote, setCredentialNote] = useState("")
	const [validationError, setValidationError] = useState<string | null>(null)

	const toggleSubject = (subject: Subject) => {
		setFocusSubjects((prev) => {
			if (prev.includes(subject)) {
				return prev.length > 1 ? prev.filter((item) => item !== subject) : prev
			}
			return [...prev, subject]
		})
	}

	const handleSubmit = () => {
		const cleanName =
			displayName.trim() ||
			profile.displayName ||
			(selectedRole === "teacher" ? "Giáo viên STEM" : "Học sinh Ahademy")
		const cleanSchool = schoolName.trim()

		if (selectedRole === "student") {
			setValidationError(null)
			onCompleteStudentOnboarding({
				displayName: cleanName,
				gradeOrTrack,
				schoolName: cleanSchool,
				focusSubjects
			})
			return
		}

		if (cleanSchool.length < 2) {
			setValidationError(
				locale === "en"
					? "Please enter your school or institution name."
					: "Vui lòng nhập tên trường học hoặc đơn vị công tác."
			)
			return
		}

		const cleanEmail = teacherEmail.trim().toLowerCase() || profile.email
		if (
			verificationTrack === "institutional_email" &&
			!cleanEmail.endsWith(".edu.vn")
		) {
			setValidationError(
				locale === "en"
					? "Institutional verification requires a school email ending in .edu.vn, or switch to Public Faculty / Portfolio Link."
					: "Xác thực qua email trường cần đuôi .edu.vn, hoặc chọn phương thức Liên kết danh sách GV / Học liệu công khai."
			)
			return
		}

		if (
			verificationTrack === "portfolio_proof" &&
			teacherPortfolioUrl.trim().length < 4 &&
			credentialNote.trim().length < 4
		) {
			setValidationError(
				locale === "en"
					? "Please provide a public school directory link, teaching portfolio link, or department introduction."
					: "Vui lòng nhập liên kết danh sách giáo viên trường, trang học liệu công khai hoặc giới thiệu Tổ bộ môn."
			)
			return
		}

		setValidationError(null)
		onCompleteTeacherOnboarding({
			displayName: cleanName,
			email: cleanEmail,
			schoolName: cleanSchool,
			teacherDepartment: teacherDepartment.trim() || "Tổ STEM",
			focusSubjects,
			verificationTrack,
			...(teacherPortfolioUrl.trim().length > 0
				? { teacherPortfolioUrl: teacherPortfolioUrl.trim() }
				: {}),
			...(credentialNote.trim().length > 0
				? { credentialNote: credentialNote.trim() }
				: {})
		})
	}

	return (
		<section
			aria-label={
				locale === "en"
					? "Academic Role & School Onboarding"
					: "Thiết lập Vai trò & Hồ sơ Học tập"
			}
			data-slot="onboarding-wizard-screen"
			className="mx-auto w-full max-w-2xl space-y-6"
		>
			<Card size="sm">
				<CardHeader className="space-y-2">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<Badge variant="secondary">
							{locale === "en"
								? "Academic Profile Setup"
								: "Thiết lập Hồ sơ Học tập"}
						</Badge>
						<Badge variant="outline">
							{selectedRole === "teacher"
								? locale === "en"
									? "Educator Track"
									: "Lộ trình Giáo viên / Gia sư"
								: locale === "en"
									? "K-12 Student Track"
									: "Lộ trình Học sinh Phổ thông"}
						</Badge>
					</div>
					<CardTitle className="text-xl font-bold">
						{locale === "en"
							? "How are you using Ahademy?"
							: "Bạn tham gia Ahademy với vai trò nào?"}
					</CardTitle>
					<CardDescription>
						{locale === "en"
							? "Choose Student to personalize your K-12 stage (Primary, Secondary, or High School) or Teacher to contribute verified STEM solutions."
							: "Chọn Học sinh để cá nhân hóa lộ trình theo cấp học (Tiểu học, THCS, THPT) hoặc Giáo viên để đóng góp lời giải chuẩn và nhận tích xanh xác thực."}
					</CardDescription>
				</CardHeader>

				<CardContent className="space-y-5">
					<div
						data-slot="onboarding-role-step"
						className="grid gap-3 sm:grid-cols-2"
					>
						<button
							type="button"
							data-slot="onboarding-role-student-btn"
							onClick={() => {
								setSelectedRole("student")
								setValidationError(null)
							}}
							className={`rounded border-2 p-4 text-left transition-colors ${
								selectedRole === "student"
									? "border-primary bg-primary/10"
									: "border-border bg-background hover:bg-muted/30"
							}`}
						>
							<div className="flex items-center justify-between gap-2">
								<span className="text-sm font-bold text-foreground">
									{locale === "en" ? "Student (K-12)" : "Học sinh (Lớp 4 - 12)"}
								</span>
								{selectedRole === "student" ? (
									<Badge variant="default">✓</Badge>
								) : null}
							</div>
							<p className="mt-1 text-xs text-muted-foreground">
								{locale === "en"
									? "Interactive labs for Primary & Secondary, plus timed THPT University Entrance Mock Exams."
									: "Khám phá Mô hình tương tác (Tiểu học & THCS), Suy luận ngược và Phòng thi thử Tốt nghiệp THPT."}
							</p>
						</button>

						<button
							type="button"
							data-slot="onboarding-role-teacher-btn"
							onClick={() => {
								setSelectedRole("teacher")
								setValidationError(null)
							}}
							className={`rounded border-2 p-4 text-left transition-colors ${
								selectedRole === "teacher"
									? "border-primary bg-primary/10"
									: "border-border bg-background hover:bg-muted/30"
							}`}
						>
							<div className="flex items-center justify-between gap-2">
								<span className="text-sm font-bold text-foreground">
									{locale === "en"
										? "Teacher / Educator"
										: "Giáo viên / Gia sư STEM"}
								</span>
								{selectedRole === "teacher" ? (
									<Badge variant="default">✓</Badge>
								) : null}
							</div>
							<p className="mt-1 text-xs text-muted-foreground">
								{locale === "en"
									? "Verify via school email (.edu.vn) or public teaching portfolio. Never asks for ID cards."
									: "Xác thực qua email trường (.edu.vn) hoặc hồ sơ học liệu công khai (tuyệt đối không thu thập CCCD)."}
							</p>
						</button>
					</div>

					<div className="space-y-4">
						<div className="space-y-1">
							<label
								htmlFor="onboarding-display-name"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en" ? "Display Name" : "Họ và tên hiển thị"}
							</label>
							<Input
								id="onboarding-display-name"
								data-slot="onboarding-name-input"
								value={displayName}
								onChange={(e) => setDisplayName(e.currentTarget.value)}
								placeholder={
									selectedRole === "teacher"
										? "Ví dụ: Thầy Đỗ Quang Minh"
										: "Ví dụ: Nguyễn Minh Anh"
								}
							/>
						</div>

						<div className="min-w-0 space-y-1">
							<label
								htmlFor="onboarding-school-name"
								className="text-xs font-semibold text-foreground"
							>
								{selectedRole === "teacher"
									? locale === "en"
										? "School / Teaching Institution"
										: "Trường công tác / Đơn vị giảng dạy"
									: locale === "en"
										? "School Name (Optional)"
										: "Trường học (Không bắt buộc)"}
							</label>
							<VirtualizedSchoolCombobox
								id="onboarding-school-name"
								inputDataSlot="onboarding-school-input"
								value={schoolName}
								onValueChange={setSchoolName}
								gradeOrTrack={
									selectedRole === "student" ? gradeOrTrack : undefined
								}
								locale={locale}
								placeholder="Ví dụ: THPT Chuyên Bắc Ninh / THCS Cầu Giấy"
							/>
						</div>
					</div>

					{selectedRole === "student" ? (
						<div data-slot="onboarding-student-step" className="space-y-3">
							<div className="space-y-1">
								<label
									htmlFor="onboarding-grade-select"
									className="text-xs font-semibold text-foreground"
								>
									{locale === "en"
										? "Current Grade / Exam Prep Track"
										: "Khối lớp / Lộ trình học tập hiện tại"}
								</label>
								<Select.Root
									value={gradeOrTrack}
									onValueChange={(nextGrade) => {
										if (nextGrade !== null) {
											setGradeOrTrack(nextGrade)
										}
									}}
								>
									<Select.Trigger
										id="onboarding-grade-select"
										data-slot="onboarding-grade-select"
										aria-label={
											locale === "en"
												? "Current Grade / Exam Prep Track"
												: "Khối lớp / Lộ trình học tập hiện tại"
										}
										className="w-full"
									>
										<Select.Value>
											{formatGradeOrTrackLabel(gradeOrTrack, locale)}
										</Select.Value>
										<Select.Icon />
									</Select.Trigger>
									<Select.Portal>
										<Select.Positioner>
											<Select.Popup>
												<Select.List>
													{ALL_STUDENT_GRADE_TRACKS.map((grade) => (
														<Select.Item key={grade} value={grade}>
															<Select.ItemText>
																{formatGradeOrTrackLabel(grade, locale)}
															</Select.ItemText>
															<Select.ItemIndicator>✓</Select.ItemIndicator>
														</Select.Item>
													))}
												</Select.List>
											</Select.Popup>
										</Select.Positioner>
									</Select.Portal>
								</Select.Root>
							</div>
						</div>
					) : (
						<div data-slot="onboarding-teacher-step" className="space-y-4">
							<div
								data-slot="teacher-zero-id-notice"
								className="rounded border border-primary-border/40 bg-primary/10 px-3.5 py-2.5 text-xs text-foreground"
							>
								<p className="font-bold">
									{locale === "en"
										? "Privacy First • No Government ID Card Required"
										: "Bảo mật thông tin cá nhân • Không yêu cầu chụp CCCD/CMND"}
								</p>
								<p className="mt-0.5 text-muted-foreground">
									{locale === "en"
										? "We verify educators via institutional (.edu.vn) email or a public school directory / teaching portfolio link reviewed by Admin."
										: "Ahademy tuyệt đối không thu thập ảnh chụp CCCD hay giấy tờ định danh cá nhân. Hệ thống xác thực qua email trường (.edu.vn) hoặc liên kết danh sách giáo viên / trang học liệu công khai."}
								</p>
							</div>

							<div className="space-y-1.5">
								<span className="text-xs font-semibold text-foreground">
									{locale === "en"
										? "Verification Method:"
										: "Chọn phương thức xác thực Giáo viên:"}
								</span>
								<ButtonGroup
									aria-label={
										locale === "en"
											? "Teacher verification track"
											: "Phương thức xác thực giáo viên"
									}
								>
									<Button
										type="button"
										size="xs"
										data-slot="teacher-track-edu-btn"
										variant={
											verificationTrack === "institutional_email"
												? "default"
												: "secondary"
										}
										onClick={() => {
											setVerificationTrack("institutional_email")
											setValidationError(null)
										}}
									>
										{locale === "en"
											? "1. School Email (.edu.vn)"
											: "1. Có Email trường học (.edu.vn)"}
									</Button>
									<Button
										type="button"
										size="xs"
										data-slot="teacher-track-portfolio-btn"
										variant={
											verificationTrack === "portfolio_proof"
												? "default"
												: "secondary"
										}
										onClick={() => {
											setVerificationTrack("portfolio_proof")
											setValidationError(null)
										}}
									>
										{locale === "en"
											? "2. Personal Email + Public Faculty/Portfolio Link"
											: "2. Dùng Gmail cá nhân + Liên kết học liệu / Danh sách GV"}
									</Button>
								</ButtonGroup>
							</div>

							<div className="grid gap-3 sm:grid-cols-2">
								<div className="space-y-1">
									<label
										htmlFor="onboarding-teacher-dept"
										className="text-xs font-semibold text-foreground"
									>
										{locale === "en"
											? "Subject Department (Tổ bộ môn)"
											: "Tổ bộ môn phụ trách"}
									</label>
									<Input
										id="onboarding-teacher-dept"
										data-slot="onboarding-teacher-dept-input"
										value={teacherDepartment}
										onChange={(e) =>
											setTeacherDepartment(e.currentTarget.value)
										}
										placeholder="Ví dụ: Tổ Vật lí - Công nghệ / Tổ Toán"
									/>
								</div>

								<div className="space-y-1">
									<label
										htmlFor="onboarding-teacher-email"
										className="text-xs font-semibold text-foreground"
									>
										{verificationTrack === "institutional_email"
											? locale === "en"
												? "Institutional Email (.edu.vn)"
												: "Email công vụ của trường (.edu.vn)"
											: locale === "en"
												? "Contact Email"
												: "Email liên hệ"}
									</label>
									<Input
										id="onboarding-teacher-email"
										data-slot="onboarding-teacher-email-input"
										value={teacherEmail}
										onChange={(e) => setTeacherEmail(e.currentTarget.value)}
										placeholder={
											verificationTrack === "institutional_email"
												? "minh.dq@chuyenbacninh.edu.vn"
												: "minh.teacher@gmail.com"
										}
									/>
								</div>
							</div>

							{verificationTrack === "portfolio_proof" ? (
								<div className="space-y-1">
									<label
										htmlFor="onboarding-teacher-portfolio"
										className="text-xs font-semibold text-foreground"
									>
										{locale === "en"
											? "Public School Faculty Directory or Teaching Portfolio Link"
											: "Liên kết danh sách Giáo viên trên web trường / Trang học liệu công khai"}
									</label>
									<Input
										id="onboarding-teacher-portfolio"
										data-slot="onboarding-teacher-portfolio-input"
										value={teacherPortfolioUrl}
										onChange={(e) =>
											setTeacherPortfolioUrl(e.currentTarget.value)
										}
										placeholder="Ví dụ: https://thptchuyenbacninh.edu.vn/co-cau-to-chuc/to-vat-li"
									/>
								</div>
							) : null}

							<div className="space-y-1">
								<label
									htmlFor="onboarding-teacher-note"
									className="text-xs font-semibold text-foreground"
								>
									{locale === "en"
										? "Brief Professional Introduction (Optional)"
										: "Ghi chú giới thiệu chuyên môn cho Admin (Tùy chọn)"}
								</label>
								<Input
									id="onboarding-teacher-note"
									data-slot="onboarding-teacher-note-input"
									value={credentialNote}
									onChange={(e) => setCredentialNote(e.currentTarget.value)}
									placeholder="Ví dụ: Giáo viên ôn thi HSG & Tốt nghiệp THPT môn Vật lí"
								/>
							</div>
						</div>
					)}

					<div className="space-y-1.5">
						<span className="text-xs font-semibold text-foreground">
							{selectedRole === "teacher"
								? locale === "en"
									? "Subjects you teach:"
									: "Môn học giảng dạy:"
								: locale === "en"
									? "Focus STEM Subjects:"
									: "Môn học trọng tâm:"}
						</span>
						<div className="flex flex-wrap items-center gap-1.5">
							{ONBOARDING_STEM_SUBJECTS.map((subj) => {
								const isSelected = focusSubjects.includes(subj)
								return (
									<Button
										key={subj}
										type="button"
										size="xs"
										data-slot="onboarding-subject-pill"
										variant={isSelected ? "default" : "secondary"}
										className="gap-1.5"
										onClick={() => toggleSubject(subj)}
									>
										<span
											className={
												isSelected
													? "inline-flex items-center justify-center rounded-sm bg-background/90 p-0.5"
													: "inline-flex items-center justify-center"
											}
										>
											<SubjectIcon subject={subj} size="xs" />
										</span>
										<span>{formatSubjectLabel(subj, locale)}</span>
									</Button>
								)
							})}
						</div>
					</div>

					{validationError !== null ? (
						<div
							role="alert"
							data-slot="onboarding-validation-error"
							className="rounded border border-destructive-border/60 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive"
						>
							{validationError}
						</div>
					) : null}

					<div className="flex flex-wrap items-center justify-between gap-2 pt-2">
						{onSkipOnboarding !== undefined ? (
							<Button
								type="button"
								size="sm"
								variant="ghost"
								data-slot="onboarding-skip-btn"
								className="-ml-3"
								onClick={onSkipOnboarding}
							>
								{t.nav.onboardingSkipButton}
							</Button>
						) : (
							<span />
						)}
						<Button
							type="button"
							size="sm"
							variant="default"
							data-slot="onboarding-submit-btn"
							onClick={handleSubmit}
						>
							{selectedRole === "teacher"
								? locale === "en"
									? "Complete Setup & Request Teacher Badge"
									: "Hoàn tất & Gửi xác thực Giáo viên"
								: locale === "en"
									? "Complete Student Setup"
									: "Hoàn tất thiết lập Học sinh"}
						</Button>
					</div>
				</CardContent>
			</Card>
		</section>
	)
}
