import {
	ALL_STEM_SUBJECTS,
	ALL_STUDENT_GRADE_TRACKS,
	type ConceptPack,
	type ConceptSearchDifficultyFilter,
	computeStudentGamificationState,
	formatAcademicIdentityBadge,
	GRADE_TRACK_EN_LABELS,
	GRADE_TRACK_VI_LABELS,
	isGuestAcademicProfile,
	type StudentGradeTrack,
	type Subject,
	SUBJECT_EN_LABELS,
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
	Input,
	Select,
	Switch
} from "@ahademy/ui"
import { useForm } from "@tanstack/react-form"
import { useState } from "react"
import { type AhademyLocale, useI18n } from "../../i18n"
import { DressedAvatar } from "../progress/AvatarDressingAndBadges"
import { EMPTY_PROGRESS_VIEW_DATA } from "../progress/atoms"

export type AhademyTheme = "light" | "dark" | "system"

const PROFILE_FOCUS_SUBJECTS: ReadonlyArray<Subject> = ALL_STEM_SUBJECTS

export function UserSettingsScreen({
	locale,
	theme,
	profile,
	xpCounters,
	availableCatalogPacks = [],
	onSaveAcademicProfile,
	onSaveLearningPreferences,
	onSubmitTeacherVerification,
	onSelectLocale,
	onSelectTheme,
	onOpenByokDrawer,
	onOpenLogin,
	onOpenOnboarding,
	onSignOut
}: {
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly profile: UserAcademicProfile
	readonly xpCounters?: XpActivityCounterState | undefined
	readonly availableCatalogPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly onSaveAcademicProfile: (patch: {
		readonly displayName: string
		readonly gradeOrTrack: StudentGradeTrack
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly focusedTopicSlugs?: ReadonlyArray<string> | undefined
		readonly preferredDifficulty?: ConceptSearchDifficultyFilter | undefined
		readonly preferProfileFilterOnHome?: boolean | undefined
	}) => void
	readonly onSaveLearningPreferences?:
		| ((patch: {
				readonly gradeOrTrack: StudentGradeTrack
				readonly focusSubjects: ReadonlyArray<Subject>
				readonly focusedTopicSlugs: ReadonlyArray<string>
				readonly preferredDifficulty: ConceptSearchDifficultyFilter
				readonly preferProfileFilterOnHome: boolean
		  }) => void)
		| undefined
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
	readonly onOpenLogin?: (() => void) | undefined
	readonly onOpenOnboarding?: (() => void) | undefined
	readonly onSignOut?: (() => void) | undefined
}) {
	const { t } = useI18n()
	const isGuest = isGuestAcademicProfile(profile)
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

	const catalogTopics = Array.from(
		new Map(
			availableCatalogPacks.map((pack) => [
				pack.topicSlug,
				{
					topicSlug: pack.topicSlug,
					title: pack.title,
					subject: pack.subject
				}
			])
		).values()
	)

	const preferencesForm = useForm({
		defaultValues: {
			gradeOrTrack: profile.gradeOrTrack,
			focusSubjects: (profile.focusSubjects.length > 0
				? [...profile.focusSubjects]
				: ["math"]) as Array<Subject>,
			focusedTopicSlugs: [...(profile.focusedTopicSlugs ?? [])] as Array<string>,
			preferredDifficulty: (profile.preferredDifficulty ??
				"all") as ConceptSearchDifficultyFilter,
			preferProfileFilterOnHome: profile.preferProfileFilterOnHome ?? true
		},
		onSubmit: ({ value }) => {
			const cleanSubjects: ReadonlyArray<Subject> =
				value.focusSubjects.length > 0 ? value.focusSubjects : ["math"]
			setDraftGrade(value.gradeOrTrack)
			setDraftSubjects(cleanSubjects)
			if (onSaveLearningPreferences !== undefined) {
				onSaveLearningPreferences({
					gradeOrTrack: value.gradeOrTrack,
					focusSubjects: cleanSubjects,
					focusedTopicSlugs: value.focusedTopicSlugs,
					preferredDifficulty: value.preferredDifficulty,
					preferProfileFilterOnHome: value.preferProfileFilterOnHome
				})
			} else {
				onSaveAcademicProfile({
					displayName: draftName.trim() || profile.displayName,
					gradeOrTrack: value.gradeOrTrack,
					schoolName: draftSchool.trim() || profile.schoolName,
					focusSubjects: cleanSubjects,
					focusedTopicSlugs: value.focusedTopicSlugs,
					preferredDifficulty: value.preferredDifficulty,
					preferProfileFilterOnHome: value.preferProfileFilterOnHome
				})
			}
			setProfileStatusMessage(
				locale === "en"
					? `Saved learning preferences (${GRADE_TRACK_EN_LABELS[value.gradeOrTrack]} • ${cleanSubjects.map((s) => SUBJECT_EN_LABELS[s]).join(", ")}).`
					: `Đã lưu ưu tiên học tập cho trang chủ (${GRADE_TRACK_VI_LABELS[value.gradeOrTrack]} • ${cleanSubjects.map((s) => SUBJECT_VI_LABELS[s]).join(", ")}).`
			)
		}
	})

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

			{isGuest ? (
				<Card
					size="sm"
					data-slot="guest-account-card"
					className="border-2 border-border"
				>
					<CardHeader className="flex flex-wrap items-center justify-between gap-4">
						<div className="flex items-center gap-4">
							<Avatar className="size-12">
								<Avatar.Fallback className="text-sm font-bold">
									KH
								</Avatar.Fallback>
							</Avatar>
							<div className="space-y-1">
								<div className="flex flex-wrap items-center gap-2">
									<CardTitle>
										{locale === "en"
											? "Guest Account (Not signed in)"
											: "Tài khoản Khách (Chưa đăng nhập)"}
									</CardTitle>
									<Badge variant="outline" data-slot="settings-guest-badge">
										{locale === "en" ? "No profile data" : "Chưa có hồ sơ cá nhân"}
									</Badge>
								</div>
								<CardDescription>
									{locale === "en"
										? "Sign in or create an account to take timed THPT University Entrance Mock Exams, save your school/grade profile, sync XP across devices, and verify Teacher credentials."
										: "Bạn đang duyệt ở chế độ Khách (chưa có thông tin trường lớp hay tài khoản). Đăng nhập để tham gia Thi thử Tốt nghiệp THPT, lưu hồ sơ trường/lớp, đồng bộ XP và xác thực Giáo viên."}
								</CardDescription>
							</div>
						</div>

						{onOpenLogin !== undefined ? (
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="settings-login-cta-button"
								onClick={onOpenLogin}
							>
								{locale === "en"
									? "Sign In / Create Account"
									: "Đăng nhập / Tạo tài khoản"}
							</Button>
						) : null}
					</CardHeader>
				</Card>
			) : (
				<>
					<Card
						size="sm"
						data-slot="authenticated-account-card"
						className="border-2 border-border"
					>
						<CardHeader className="flex flex-wrap items-center justify-between gap-4">
							<div className="flex items-center gap-4">
								<DressedAvatar
									displayName={profile.displayName}
									frameId={gamification.activeFrameId}
									accessoryId={gamification.activeAccessoryId}
									pinnedBadgeId={gamification.activePinnedBadgeId}
									size="md"
								/>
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
											{gamification.totalXp} XP •{" "}
											{gamification.unlockedBadgeCount}/
											{gamification.badges.length}{" "}
											{locale === "en" ? "Badges" : "Huy hiệu"}
										</Badge>
									</div>
									<CardDescription>
										{profile.email.length > 0
											? `${profile.email} • `
											: ""}
										{locale === "en"
											? "Your academic profile, exam attempts, and XP are linked to your account."
											: "Hồ sơ học tập, lịch sử thi thử và điểm kinh nghiệm (XP) đã liên kết với tài khoản của bạn."}
									</CardDescription>
								</div>
							</div>

							<div className="flex flex-wrap items-center gap-2">
								{onOpenOnboarding !== undefined ? (
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="settings-reopen-onboarding-button"
										onClick={onOpenOnboarding}
									>
										{locale === "en"
											? "Run Onboarding Wizard"
											: "Thiết lập lại Vai trò / Cấp học"}
									</Button>
								) : null}
								{onSignOut !== undefined ? (
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="settings-signout-button"
										onClick={onSignOut}
									>
										{locale === "en" ? "Sign Out" : "Đăng xuất"}
									</Button>
								) : null}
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
									: "Hồ sơ Học tập (Khối lớp, Trường học & Tổ hợp môn)"}
							</CardTitle>
							<CardDescription>
								{locale === "en"
									? "Customize your K-12 grade track, school name, and target STEM subjects shown on your Progress & Community badges."
									: "Cập nhật họ tên, khối lớp (Tiểu học, THCS, THPT & Ôn thi ĐH), trường học và môn trọng tâm để cá nhân hóa lộ trình học và huy hiệu Cộng đồng."}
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
									<Select.Root
										value={draftGrade}
										onValueChange={(nextGrade) => {
											if (nextGrade !== null) {
												setDraftGrade(nextGrade)
											}
										}}
									>
										<Select.Trigger
											id="settings-profile-grade"
											data-slot="profile-grade-select"
											aria-label={
												locale === "en"
													? "Grade / Track"
													: "Khối lớp / Lộ trình"
											}
											className="w-full"
										>
											<Select.Value>
												{locale === "en"
													? GRADE_TRACK_EN_LABELS[draftGrade]
													: GRADE_TRACK_VI_LABELS[draftGrade]}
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
																	{locale === "en"
																		? GRADE_TRACK_EN_LABELS[grade]
																		: GRADE_TRACK_VI_LABELS[grade]}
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

								<div className="space-y-1">
									<label
										htmlFor="settings-profile-school"
										className="text-xs font-semibold text-foreground"
									>
										{locale === "en" ? "School" : "Trường học"}
									</label>
									<Input
										id="settings-profile-school"
										data-slot="profile-school-input"
										value={draftSchool}
										onChange={(e) => setDraftSchool(e.currentTarget.value)}
										placeholder="Ví dụ: THPT Chuyên Bắc Ninh"
									/>
								</div>
							</div>

							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="flex flex-wrap items-center gap-2">
									<span className="text-xs font-semibold text-foreground">
										{locale === "en"
											? "Focus STEM Subjects:"
											: "Môn học trọng tâm:"}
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
										? "Teacher Account Verification (Zero-ID-Card Policy)"
										: "Đăng ký Xác thực Tài khoản Giáo viên (Không yêu cầu CCCD)"}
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
									? "Verify via institutional (.edu.vn) email or public school faculty directory / teaching portfolio link. Ahademy never asks for government ID cards."
									: "Xác thực qua email trường học (.edu.vn) hoặc liên kết danh sách giáo viên trường / trang học liệu công khai. Ahademy tuyệt đối không yêu cầu chụp CCCD/CMND."}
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
											? "School Email (.edu.vn) or Contact Email"
											: "Email công vụ (.edu.vn) hoặc Email liên hệ"}
									</label>
									<Input
										id="settings-teacher-email"
										data-slot="teacher-email-input"
										value={draftTeacherEmail}
										onChange={(e) =>
											setDraftTeacherEmail(e.currentTarget.value)
										}
										placeholder="Ví dụ: giao.vien@thpt-chuyen.edu.vn"
									/>
								</div>

								<div className="space-y-1">
									<label
										htmlFor="settings-teacher-credential"
										className="text-xs font-semibold text-foreground"
									>
										{locale === "en"
											? "Subject Dept & Public Faculty / Portfolio Link"
											: "Tổ bộ môn & Liên kết Danh sách GV / Học liệu công khai"}
									</label>
									<Input
										id="settings-teacher-credential"
										data-slot="teacher-credential-input"
										value={draftCredentialNote}
										onChange={(e) =>
											setDraftCredentialNote(e.currentTarget.value)
										}
										placeholder="Ví dụ: Tổ Vật lí • https://thptchuyenbacninh.edu.vn/to-vat-li"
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
				</>
			)}

			<Card
				size="sm"
				data-slot="learning-preferences-settings-card"
				className="border-2 border-border"
			>
				<CardHeader>
					<CardTitle>
						{locale === "en"
							? "Home Feed & Learning Preferences (TanStack Form)"
							: "Ưu tiên Lộ trình & Trang chủ Bài học"}
					</CardTitle>
					<CardDescription>
						{locale === "en"
							? "Choose your target grade, focused STEM subjects, and focused topics so the Home screen automatically fetches matching lessons."
							: "Chọn khối lớp, môn học STEM trọng tâm và các chủ đề ưu tiên để trang chủ tự động tải và sắp xếp bài học phù hợp."}
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form
						data-slot="learning-preferences-tanstack-form"
						noValidate
						onSubmit={(e) => {
							e.preventDefault()
							e.stopPropagation()
							void preferencesForm.handleSubmit()
						}}
						className="space-y-4"
					>
						<div className="grid gap-3 sm:grid-cols-2">
							<preferencesForm.Field name="gradeOrTrack">
								{(field) => (
									<div className="space-y-1">
										<label
											htmlFor="settings-pref-grade-select"
											className="text-xs font-semibold text-foreground"
										>
											{t.learnHero.gradeLabel}
										</label>
										<Select.Root
											value={field.state.value}
											onValueChange={(nextGrade) => {
												if (nextGrade !== null) {
													field.handleChange(nextGrade)
												}
											}}
										>
											<Select.Trigger
												id="settings-pref-grade-select"
												data-slot="preferences-grade-select"
												aria-label={t.learnHero.gradeLabel}
												className="w-full"
											>
												<Select.Value>
													{locale === "en"
														? GRADE_TRACK_EN_LABELS[field.state.value]
														: GRADE_TRACK_VI_LABELS[field.state.value]}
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
																		{locale === "en"
																			? GRADE_TRACK_EN_LABELS[grade]
																			: GRADE_TRACK_VI_LABELS[grade]}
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
								)}
							</preferencesForm.Field>

							<preferencesForm.Field name="preferredDifficulty">
								{(field) => (
									<div className="space-y-1">
										<label
											htmlFor="settings-pref-difficulty-select"
											className="text-xs font-semibold text-foreground"
										>
											{t.learnHero.difficultyLabel}
										</label>
										<Select.Root
											value={field.state.value}
											onValueChange={(nextDiff) => {
												if (nextDiff !== null) {
													field.handleChange(
														nextDiff as ConceptSearchDifficultyFilter
													)
												}
											}}
										>
											<Select.Trigger
												id="settings-pref-difficulty-select"
												data-slot="preferences-difficulty-select"
												aria-label={t.learnHero.difficultyLabel}
												className="w-full"
											>
												<Select.Value>
													{field.state.value === "all"
														? t.learnHero.difficultyAll
														: field.state.value === "basic"
															? t.learnHero.difficultyBasic
															: field.state.value === "intermediate"
																? t.learnHero.difficultyIntermediate
																: t.learnHero.difficultyAdvanced}
												</Select.Value>
												<Select.Icon />
											</Select.Trigger>
											<Select.Portal>
												<Select.Positioner>
													<Select.Popup>
														<Select.List>
															<Select.Item value="all">
																<Select.ItemText>
																	{t.learnHero.difficultyAll}
																</Select.ItemText>
																<Select.ItemIndicator>✓</Select.ItemIndicator>
															</Select.Item>
															<Select.Item value="basic">
																<Select.ItemText>
																	{t.learnHero.difficultyBasic}
																</Select.ItemText>
																<Select.ItemIndicator>✓</Select.ItemIndicator>
															</Select.Item>
															<Select.Item value="intermediate">
																<Select.ItemText>
																	{t.learnHero.difficultyIntermediate}
																</Select.ItemText>
																<Select.ItemIndicator>✓</Select.ItemIndicator>
															</Select.Item>
															<Select.Item value="advanced">
																<Select.ItemText>
																	{t.learnHero.difficultyAdvanced}
																</Select.ItemText>
																<Select.ItemIndicator>✓</Select.ItemIndicator>
															</Select.Item>
														</Select.List>
													</Select.Popup>
												</Select.Positioner>
											</Select.Portal>
										</Select.Root>
									</div>
								)}
							</preferencesForm.Field>
						</div>

						<preferencesForm.Field name="focusSubjects">
							{(field) => (
								<div className="space-y-1.5">
									<span className="text-xs font-semibold text-foreground">
										{t.learnHero.subjectsLabel}
									</span>
									<div className="flex flex-wrap gap-1.5">
										{PROFILE_FOCUS_SUBJECTS.map((subj) => {
											const isSelected = field.state.value.includes(subj)
											return (
												<Button
													key={subj}
													type="button"
													size="xs"
													data-slot="preferences-subject-toggle"
													variant={isSelected ? "default" : "secondary"}
													onClick={() => {
														const next = isSelected
															? field.state.value.length > 1
																? field.state.value.filter(
																		(item) => item !== subj
																	)
																: field.state.value
															: [...field.state.value, subj]
														field.handleChange(next)
													}}
												>
													{locale === "en"
														? SUBJECT_EN_LABELS[subj]
														: SUBJECT_VI_LABELS[subj]}
												</Button>
											)
										})}
									</div>
								</div>
							)}
						</preferencesForm.Field>

						{catalogTopics.length > 0 ? (
							<preferencesForm.Field name="focusedTopicSlugs">
								{(field) => (
									<div className="space-y-1.5">
										<span className="text-xs font-semibold text-foreground">
											{t.learnHero.topicsLabel}
										</span>
										<div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded border border-border/80 bg-muted/20 p-2">
											{catalogTopics.map((topic) => {
												const isSelected = field.state.value.includes(
													topic.topicSlug
												)
												return (
													<Button
														key={topic.topicSlug}
														type="button"
														size="xs"
														data-slot="preferences-topic-toggle"
														variant={isSelected ? "default" : "secondary"}
														onClick={() => {
															const next = isSelected
																? field.state.value.filter(
																		(item) => item !== topic.topicSlug
																	)
																: [...field.state.value, topic.topicSlug]
															field.handleChange(next)
														}}
													>
														{topic.title}
													</Button>
												)
											})}
										</div>
									</div>
								)}
							</preferencesForm.Field>
						) : null}

						<div className="flex flex-wrap items-center justify-between gap-3 pt-1">
							<preferencesForm.Field name="preferProfileFilterOnHome">
								{(field) => (
									<label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-foreground">
										<Switch
											data-slot="preferences-home-default-switch"
											checked={field.state.value}
											onCheckedChange={(checked) =>
												field.handleChange(Boolean(checked))
											}
										/>
										<span>
											{locale === "en"
												? "Automatically apply my grade & topic preferences on the Home screen"
												: "Tự động lọc trang chủ theo khối lớp & chủ đề ưu tiên của tôi"}
										</span>
									</label>
								)}
							</preferencesForm.Field>

							<Button
								type="submit"
								size="sm"
								variant="default"
								data-slot="save-learning-preferences-button"
							>
								{locale === "en"
									? "Save Learning Preferences"
									: "Lưu Ưu tiên Học tập"}
							</Button>
						</div>
					</form>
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
