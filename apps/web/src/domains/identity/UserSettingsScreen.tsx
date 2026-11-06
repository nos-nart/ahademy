import {
	computeStudentGamificationState,
	formatAcademicIdentityBadge,
	GRADE_TRACK_EN_LABELS,
	GRADE_TRACK_VI_LABELS,
	type StudentGradeTrack,
	type Subject,
	SUBJECT_VI_LABELS,
	type UserAcademicProfile,
	type XpActivityCounterState
} from "@ahademy/domain"
import {
	Avatar,
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Input
} from "@ahademy/ui"
import { useState } from "react"
import { type AhademyLocale, useI18n } from "../../i18n"
import { EMPTY_PROGRESS_VIEW_DATA } from "../progress/atoms"

export type AhademyTheme = "light" | "dark" | "system"

const PROFILE_FOCUS_SUBJECTS: ReadonlyArray<Subject> = [
	"math",
	"physics",
	"chemistry"
]

export function UserSettingsScreen({
	locale,
	theme,
	profile,
	xpCounters,
	onSaveAcademicProfile,
	onSubmitTeacherVerification,
	onSelectLocale,
	onSelectTheme,
	onOpenByokDrawer
}: {
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly profile: UserAcademicProfile
	readonly xpCounters?: XpActivityCounterState | undefined
	readonly onSaveAcademicProfile: (patch: {
		readonly displayName: string
		readonly gradeOrTrack: StudentGradeTrack
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
	}) => void
	readonly onSubmitTeacherVerification: (input: {
		readonly displayName: string
		readonly email: string
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly credentialNote: string
	}) => void
	readonly onSelectLocale: (locale: AhademyLocale) => void
	readonly onSelectTheme: (theme: AhademyTheme) => void
	readonly onOpenByokDrawer: () => void
}) {
	const { t } = useI18n()
	const [draftName, setDraftName] = useState(profile.displayName)
	const [draftGrade, setDraftGrade] = useState<StudentGradeTrack>(
		profile.gradeOrTrack
	)
	const [draftSchool, setDraftSchool] = useState(profile.schoolName)
	const [draftSubjects, setDraftSubjects] = useState<ReadonlyArray<Subject>>(
		profile.focusSubjects.length > 0 ? profile.focusSubjects : ["math"]
	)
	const [draftTeacherEmail, setDraftTeacherEmail] = useState(profile.email)
	const [draftCredentialNote, setDraftCredentialNote] = useState(
		profile.verificationCredentialNote ?? ""
	)
	const [profileStatusMessage, setProfileStatusMessage] = useState<
		string | null
	>(null)

	const gamification = computeStudentGamificationState(
		{
			summary: EMPTY_PROGRESS_VIEW_DATA.summary,
			mastery: [],
			leaderboard: [],
			mistakeQueue: [],
			profile,
			...(xpCounters !== undefined ? { xpCounters } : {})
		},
		locale
	)
	const identityBadge = formatAcademicIdentityBadge(
		profile,
		gamification.level,
		locale
	)

	const toggleDraftSubject = (subj: Subject) => {
		setDraftSubjects((prev) => {
			if (prev.includes(subj)) {
				return prev.length > 1 ? prev.filter((item) => item !== subj) : prev
			}
			return [...prev, subj]
		})
	}

	return (
		<section
			aria-label={
				locale === "en" ? "User Settings" : "Cài đặt tài khoản & Giao diện"
			}
			data-slot="user-settings-screen"
			className="w-full space-y-6"
		>
			<header className="space-y-1">
				<h1 className="text-2xl font-bold tracking-tight">
					{locale === "en"
						? "Account & Display Settings"
						: "Cài đặt Tài khoản & Giao diện"}
				</h1>
				<p className="text-sm text-muted-foreground">
					{locale === "en"
						? "Manage your guest profile, color theme, interface language, and browser-local BYOK Gemini AI key."
						: "Quản lý hồ sơ người dùng, chế độ giao diện Sáng / Tối, ngôn ngữ hiển thị và khóa API Gia sư AI (BYOK)."}
				</p>
			</header>

			{profileStatusMessage !== null ? (
				<div
					role="status"
					data-slot="academic-profile-saved-banner"
					className="rounded-md border-2 border-primary/40 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground"
				>
					{profileStatusMessage}
				</div>
			) : null}

			<Card size="sm" className="border-2 border-border">
				<CardHeader className="flex flex-row items-center gap-4">
					<Avatar className="size-12">
						<Avatar.Fallback className="text-sm font-bold">
							{profile.displayName.slice(0, 2).toUpperCase() || "KH"}
						</Avatar.Fallback>
					</Avatar>
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<CardTitle>{profile.displayName}</CardTitle>
							<Badge
								variant={
									profile.accountRole === "teacher" &&
									profile.teacherVerificationStatus === "verified"
										? "default"
										: "secondary"
								}
								data-slot="settings-identity-badge"
							>
								{identityBadge}
							</Badge>
							<Badge variant="outline">
								{gamification.totalXp} XP • {gamification.unlockedBadgeCount}/
								{gamification.badges.length}{" "}
								{locale === "en" ? "Badges" : "Huy hiệu"}
							</Badge>
						</div>
						<CardDescription>
							{locale === "en"
								? "Your exam progress and Gemini API key are saved locally on this browser."
								: "Tiến độ làm đề thi và khóa Gemini API đang được lưu trữ an toàn ngay trên trình duyệt của bạn."}
						</CardDescription>
					</div>
				</CardHeader>
			</Card>

			<Card
				size="sm"
				data-slot="academic-profile-settings-card"
				className="border-2 border-border"
			>
				<CardHeader>
					<CardTitle>
						{locale === "en"
							? "Student & Educator Academic Profile"
							: "Hồ sơ Học tập (Khối lớp, Trường THPT & Tổ hợp môn)"}
					</CardTitle>
					<CardDescription>
						{locale === "en"
							? "Customize your grade track, school name, and target STEM subjects shown on your Progress & Community badges."
							: "Cập nhật họ tên, khối lớp (Lớp 10/11/12/Ôn thi ĐH), trường THPT và môn trọng tâm để cá nhân hóa lộ trình học và huy hiệu Cộng đồng."}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-3 sm:grid-cols-3">
						<div className="space-y-1">
							<label
								htmlFor="settings-profile-name"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en" ? "Display Name" : "Họ và tên hiển thị"}
							</label>
							<Input
								id="settings-profile-name"
								data-slot="profile-display-name-input"
								value={draftName}
								onChange={(e) => setDraftName(e.currentTarget.value)}
								placeholder="Ví dụ: Nguyễn Minh Anh"
							/>
						</div>

						<div className="space-y-1">
							<label
								htmlFor="settings-profile-grade"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en" ? "Grade / Track" : "Khối lớp / Lộ trình"}
							</label>
							<select
								id="settings-profile-grade"
								data-slot="profile-grade-select"
								value={draftGrade}
								onChange={(e) =>
									setDraftGrade(e.target.value as StudentGradeTrack)
								}
								className="h-9 w-full rounded border-2 border-border bg-background px-2.5 text-xs font-semibold text-foreground"
							>
								{(
									[
										"grade_10",
										"grade_11",
										"grade_12",
										"university_prep"
									] as const
								).map((grade) => (
									<option key={grade} value={grade}>
										{locale === "en"
											? GRADE_TRACK_EN_LABELS[grade]
											: GRADE_TRACK_VI_LABELS[grade]}
									</option>
								))}
							</select>
						</div>

						<div className="space-y-1">
							<label
								htmlFor="settings-profile-school"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en" ? "High School" : "Trường THPT"}
							</label>
							<Input
								id="settings-profile-school"
								data-slot="profile-school-input"
								value={draftSchool}
								onChange={(e) => setDraftSchool(e.currentTarget.value)}
								placeholder="Ví dụ: THPT Chuyên Hà Nội - Amsterdam"
							/>
						</div>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="flex flex-wrap items-center gap-2">
							<span className="text-xs font-semibold text-foreground">
								{locale === "en" ? "Focus STEM Subjects:" : "Môn học trọng tâm:"}
							</span>
							{PROFILE_FOCUS_SUBJECTS.map((subj) => {
								const isSelected = draftSubjects.includes(subj)
								return (
									<Button
										key={subj}
										type="button"
										size="xs"
										data-slot="profile-subject-toggle"
										variant={isSelected ? "default" : "secondary"}
										onClick={() => toggleDraftSubject(subj)}
									>
										{locale === "en" ? subj : SUBJECT_VI_LABELS[subj]}
									</Button>
								)
							})}
						</div>

						<Button
							type="button"
							size="sm"
							variant="default"
							data-slot="save-academic-profile-button"
							onClick={() => {
								const cleanName = draftName.trim() || profile.displayName
								const cleanSchool = draftSchool.trim() || profile.schoolName
								onSaveAcademicProfile({
									displayName: cleanName,
									gradeOrTrack: draftGrade,
									schoolName: cleanSchool,
									focusSubjects: draftSubjects
								})
								setProfileStatusMessage(
									locale === "en"
										? `Saved academic profile for "${cleanName}" (${GRADE_TRACK_EN_LABELS[draftGrade]} • ${cleanSchool}).`
										: `Đã lưu hồ sơ học tập cho "${cleanName}" (${GRADE_TRACK_VI_LABELS[draftGrade]} • ${cleanSchool}).`
								)
							}}
						>
							{locale === "en"
								? "Save Academic Profile"
								: "Lưu Hồ sơ Học tập"}
						</Button>
					</div>
				</CardContent>
			</Card>

			<Card
				size="sm"
				data-slot="teacher-verification-settings-card"
				className="border-2 border-border"
			>
				<CardHeader>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<CardTitle>
							{locale === "en"
								? "Teacher Account Verification (Admin Approval Required)"
								: "Đăng ký Xác thực Tài khoản Giáo viên (Cần Admin duyệt)"}
						</CardTitle>
						<Badge
							variant={
								profile.teacherVerificationStatus === "verified"
									? "default"
									: "outline"
							}
							data-slot="teacher-verification-status-badge"
						>
							{profile.teacherVerificationStatus === "verified"
								? locale === "en"
									? "✓ Official Verified Teacher"
									: "✓ Giáo viên Xác thực Chính thức"
								: profile.teacherVerificationStatus === "pending"
									? locale === "en"
										? "Pending Admin Verification"
										: "Đang chờ Quản trị viên duyệt"
									: profile.teacherVerificationStatus === "rejected"
										? locale === "en"
											? "Verification Rejected"
											: "Yêu cầu bị từ chối"
										: locale === "en"
											? "Student Account"
											: "Tài khoản Học sinh"}
						</Badge>
					</div>
					<CardDescription>
						{locale === "en"
							? "To protect students from unverified answer keys, Educator badges (✓) require Admin review of your school affiliation and work credentials."
							: "Để đảm bảo độ tin cậy của lời giải và đáp án đối với học sinh, huy hiệu Giáo viên Xác thực ✓ bắt buộc phải qua bước Quản trị viên kiểm duyệt thông tin trường THPT và email công vụ."}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-3">
					<div className="grid gap-3 sm:grid-cols-2">
						<div className="space-y-1">
							<label
								htmlFor="settings-teacher-email"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en"
									? "School / Work Email (.edu.vn)"
									: "Email công vụ / trường học (.edu.vn)"}
							</label>
							<Input
								id="settings-teacher-email"
								data-slot="teacher-email-input"
								value={draftTeacherEmail}
								onChange={(e) => setDraftTeacherEmail(e.currentTarget.value)}
								placeholder="Ví dụ: giao.vien@thpt-chuyen.edu.vn"
							/>
						</div>

						<div className="space-y-1">
							<label
								htmlFor="settings-teacher-credential"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en"
									? "Teaching Credential / Staff Note"
									: "Minh chứng công tác / Tổ bộ môn"}
							</label>
							<Input
								id="settings-teacher-credential"
								data-slot="teacher-credential-input"
								value={draftCredentialNote}
								onChange={(e) => setDraftCredentialNote(e.currentTarget.value)}
								placeholder="Ví dụ: Giáo viên Tổ Vật lí • Mã GV: VL-208"
							/>
						</div>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-2">
						<span className="text-xs text-muted-foreground">
							{locale === "en"
								? "Once approved in /admin, your replies gain the Verified Teacher ✓ badge and can endorse student solutions (+50 XP)."
								: "Sau khi được Admin duyệt tại /admin, tài khoản sẽ nhận tích xanh Giáo viên Xác thực ✓ và quyền vinh danh lời giải (+50 XP)."}
						</span>
						<Button
							type="button"
							size="sm"
							variant="secondary"
							data-slot="submit-teacher-verification-button"
							onClick={() => {
								const cleanName = draftName.trim() || profile.displayName
								const cleanEmail = draftTeacherEmail.trim() || profile.email
								const cleanSchool = draftSchool.trim() || profile.schoolName
								const cleanCredential =
									draftCredentialNote.trim() ||
									"Giáo viên bộ môn đăng ký xác thực"
								onSubmitTeacherVerification({
									displayName: cleanName,
									email: cleanEmail,
									schoolName: cleanSchool,
									focusSubjects: draftSubjects,
									credentialNote: cleanCredential
								})
								setProfileStatusMessage(
									locale === "en"
										? `Submitted teacher verification request for "${cleanName}" — awaiting Admin approval in /admin.`
										: `Đã gửi hồ sơ xác thực Giáo viên của "${cleanName}" — đang chờ Quản trị viên duyệt tại trang Quản trị (/admin).`
								)
							}}
						>
							{locale === "en"
								? "Submit for Admin Verification"
								: "Gửi hồ sơ Xác thực Giáo viên"}
						</Button>
					</div>
				</CardContent>
			</Card>

			<Card size="sm" className="border-2 border-border">
				<CardHeader>
					<CardTitle>
						{locale === "en"
							? "Appearance & Language"
							: "Giao diện & Ngôn ngữ"}
					</CardTitle>
					<CardDescription>
						{locale === "en"
							? "Choose how Ahademy renders across lessons and mock exams."
							: "Tùy chỉnh chế độ màu sắc và ngôn ngữ cho toàn bộ bài học và phòng thi."}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div>
							<p className="text-sm font-semibold text-foreground">
								{t.nav.themeLabel}
							</p>
							<p className="text-xs text-muted-foreground">
								{locale === "en"
									? "Switch between light paper, dark mode, or system preference."
									: "Chuyển đổi giữa nền giấy sáng, chế độ tối hoặc theo thiết bị."}
							</p>
						</div>
						<ButtonGroup aria-label={t.nav.themeLabel}>
							<Button
								type="button"
								size="xs"
								variant={theme === "light" ? "default" : "secondary"}
								onClick={() => onSelectTheme("light")}
							>
								{t.nav.lightLabel}
							</Button>
							<Button
								type="button"
								size="xs"
								variant={theme === "dark" ? "default" : "secondary"}
								onClick={() => onSelectTheme("dark")}
							>
								{t.nav.darkLabel}
							</Button>
							<Button
								type="button"
								size="xs"
								variant={theme === "system" ? "default" : "secondary"}
								onClick={() => onSelectTheme("system")}
							>
								{t.nav.systemLabel}
							</Button>
						</ButtonGroup>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
						<div>
							<p className="text-sm font-semibold text-foreground">
								{t.nav.languageLabel}
							</p>
							<p className="text-xs text-muted-foreground">
								{locale === "en"
									? "Select Vietnamese or English curriculum interface."
									: "Chọn ngôn ngữ hiển thị cho giao diện và bài học mẫu."}
							</p>
						</div>
						<ButtonGroup aria-label={t.nav.languageLabel}>
							<Button
								type="button"
								size="xs"
								variant={locale === "vi" ? "default" : "secondary"}
								onClick={() => onSelectLocale("vi")}
							>
								VI • {t.nav.viLabel}
							</Button>
							<Button
								type="button"
								size="xs"
								variant={locale === "en" ? "default" : "secondary"}
								onClick={() => onSelectLocale("en")}
							>
								EN • {t.nav.enLabel}
							</Button>
						</ButtonGroup>
					</div>
				</CardContent>
			</Card>

			<Card size="sm" className="border-2 border-border">
				<CardHeader className="flex flex-wrap items-center justify-between gap-3">
					<div className="space-y-1">
						<CardTitle>{t.byok.title}</CardTitle>
						<CardDescription>{t.byok.description}</CardDescription>
					</div>
					<Button
						type="button"
						size="sm"
						variant="secondary"
						onClick={onOpenByokDrawer}
					>
						{t.nav.byok}
					</Button>
				</CardHeader>
			</Card>
		</section>
	)
}
