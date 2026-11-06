import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	ConceptId,
	ExamId,
	type MockExam,
	QuestionId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { renderToStaticMarkup } from "react-dom/server"
import {
	AhademyAppShell,
	banUserAccountInAtoms,
	communityStateAtom,
	conceptCatalogAtom,
	createAhademyMemoryRouter,
	createCommunityThreadInAtoms,
	deLocalizeUrl,
	draftAdminExamAtom,
	examCatalogAtom,
	localizeUrl,
	MESSAGES,
	m,
	publishedExamAtom,
	publishExamToAtoms,
	recordLearningAttemptInAtoms,
	requestTeacherVerificationInAtoms,
	reviewTeacherVerificationInAtoms,
	SHELL_CONTAINER_CLASS,
	studentProgressAtom,
	updateUserAcademicProfileInAtoms,
	upsertConceptPackInAtoms
} from "../src/index"

const UNACCENTED_VI_PHRASES = [
	"Tu duy nguoc STEM",
	"Bai hoc",
	"Thi thu THPT",
	"Tien do",
	"Cong dong",
	"Quan tri de thi",
	"Tro ly AI (BYOK)",
	"Hoc cai nay de lam gi",
	"Bat dau suy luan nguoc",
	"Tinh khoi luong chat"
] as const

describe("AhademyAppShell, i18n, Menubar navigation, dot-grid background, and Footer", () => {
	it("renders accented Vietnamese navigation in Menubar, bg-dot-grid shell, top-right guest avatar, and footer by default", () => {
		const html = renderToStaticMarkup(<AhademyAppShell initialTab="learn" />)

		expect(html).toContain("Ahademy")
		expect(html).toContain("Tư duy ngược STEM")
		expect(html).toContain("Bài học")
		expect(html).toContain("Thi thử THPT")
		expect(html).toContain("Tiến độ")
		expect(html).toContain("Cộng đồng")
		expect(html).toContain("Quản trị đề thi")
		expect(html).toContain("Trợ lý AI (BYOK)")
		expect(html).toContain("Tính khối lượng chất từ số mol và phản ứng")
		expect(html).toContain('data-slot="navigation-menu"')
		expect(html).toContain('data-slot="navigation-menu-trigger"')
		expect(html).toContain('data-slot="navigation-menu-link"')
		expect(html).toContain('data-slot="user-avatar-trigger"')
		expect(html).toContain('data-slot="guest-avatar-fallback"')
		expect(html).toContain('data-slot="button-group"')
		expect(html).toContain('data-slot="button" data-variant="secondary"')
		expect(html).not.toContain('data-slot="button" data-variant="outline"')
		expect(html).toContain('data-slot="app-footer"')
		expect(html).toContain('data-slot="route-transition-stage"')
		expect(html).toContain('data-route-tab="learn"')
		expect(html).toContain("bg-grid-pattern")
		expect(html).toContain("Sáng")
		expect(html).toContain("Tối")
		expect(html).toContain("Hệ thống")
		expect(html.match(/data-slot="app-container"/g)?.length).toBe(3)
		expect(html).toContain(SHELL_CONTAINER_CLASS)

		const headerMatch = html.match(
			/<header data-slot="app-header"[\s\S]*?<\/header>/
		)
		expect(headerMatch?.[0]).toBeDefined()
		expect(headerMatch?.[0]).toContain('data-slot="user-avatar-trigger"')
		expect(headerMatch?.[0]).not.toContain('data-slot="button-group"')

		for (const unaccented of UNACCENTED_VI_PHRASES) {
			expect(html).not.toContain(unaccented)
		}
	})

	it("renders English (en) locale and dark theme across NavigationMenu, ConceptReader, and footer", () => {
		const html = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialLocale="en"
				initialTheme="dark"
			/>
		)

		expect(html).toContain("Backward STEM Thinking")
		expect(html).toContain("Lessons")
		expect(html).toContain("Mock Exam")
		expect(html).toContain("Progress")
		expect(html).toContain("Community")
		expect(html).toContain("Exam Admin")
		expect(html).toContain("AI Tutor (BYOK)")
		expect(html).toContain("Light")
		expect(html).toContain("Dark")
		expect(html).toContain("System")
		expect(html).toContain('data-theme="dark"')
		expect(html).toContain(
			"Calculating Substance Mass from Moles and Stoichiometry"
		)
		expect(html).toContain("1. Why does this matter in the real world?")
		expect(html).toContain("4-Step Methodology")
	})

	it("renders Empty states when no data exists and Skeleton states when AsyncResult atoms are waiting", () => {
		const emptyExamHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="exam" />
		)
		expect(emptyExamHtml).toContain('data-slot="public-exam-empty"')
		expect(emptyExamHtml).not.toContain("Đề thi thử Hóa học 10 THPT Quốc gia")

		const emptyProgressHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="progress" />
		)
		expect(emptyProgressHtml).toContain("Tiến độ học tập")
		expect(emptyProgressHtml).toContain(
			'<h3 class="text-lg font-medium">Chuyên đề cần ôn tập suy luận ngược</h3>'
		)
		expect(emptyProgressHtml).toContain(
			'<h3 class="text-lg font-medium">Bảng xếp hạng phòng thi</h3>'
		)
		expect(emptyProgressHtml).toContain('data-slot="progress-empty"')
		expect(emptyProgressHtml).toContain('data-slot="leaderboard-empty"')
		expect(emptyProgressHtml.match(/data-slot="card"/g)?.length).toBe(3)

		const emptyCommunityHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="community" />
		)
		expect(emptyCommunityHtml).toContain("Thảo luận cộng đồng")
		expect(emptyCommunityHtml).toContain('data-slot="community-threads-empty"')
		expect(emptyCommunityHtml).toContain(
			'data-slot="community-analogies-empty"'
		)

		const emptyAdminHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="admin" initialTheme="system" />
		)
		expect(emptyAdminHtml).toContain('data-slot="admin-layout"')
		expect(emptyAdminHtml).toContain('data-theme="system"')
		expect(emptyAdminHtml).toContain('data-slot="admin-sidebar"')
		expect(emptyAdminHtml).toContain('data-slot="docx-exam-dropzone"')
		expect(emptyAdminHtml).toContain('data-slot="admin-exam-empty"')
		expect(emptyAdminHtml).not.toContain("Đề thi thử Hóa học 10 THPT Quốc gia")

		const emptyStorageHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="storage"
				initialTheme="light"
			/>
		)
		expect(emptyStorageHtml).toContain('data-slot="admin-storage-view"')
		expect(emptyStorageHtml).toContain('data-slot="admin-storage-empty"')

		const emptyModerationHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="moderation"
				initialTheme="light"
			/>
		)
		expect(emptyModerationHtml).toContain('data-slot="admin-moderation-view"')
		expect(emptyModerationHtml).toContain(
			'data-slot="admin-moderation-threads-empty"'
		)
		expect(emptyModerationHtml).toContain(
			'data-slot="admin-moderation-users-empty"'
		)
		expect(emptyModerationHtml).toContain('data-slot="ban-user-submit-button"')

		// Verify Skeleton states when atoms are in waiting / initial state
		const waitingRegistry = AtomRegistry.make()
		waitingRegistry.set(publishedExamAtom, AsyncResult.initial(true))
		waitingRegistry.set(draftAdminExamAtom, AsyncResult.initial(true))
		waitingRegistry.set(examCatalogAtom, AsyncResult.initial(true))
		waitingRegistry.set(studentProgressAtom, AsyncResult.initial(true))
		waitingRegistry.set(communityStateAtom, AsyncResult.initial(true))

		expect(
			renderToStaticMarkup(
				<AhademyAppShell initialTab="exam" atomRegistry={waitingRegistry} />
			)
		).toContain('data-slot="exam-loading-skeleton"')
		expect(
			renderToStaticMarkup(
				<AhademyAppShell initialTab="progress" atomRegistry={waitingRegistry} />
			)
		).toContain('data-slot="progress-loading-skeleton"')
		expect(
			renderToStaticMarkup(
				<AhademyAppShell
					initialTab="community"
					atomRegistry={waitingRegistry}
				/>
			)
		).toContain('data-slot="community-loading-skeleton"')
		expect(
			renderToStaticMarkup(
				<AhademyAppShell initialTab="admin" atomRegistry={waitingRegistry} />
			)
		).toContain('data-slot="admin-exam-loading-skeleton"')
		expect(
			renderToStaticMarkup(
				<AhademyAppShell
					initialTab="admin"
					initialAdminSection="storage"
					atomRegistry={waitingRegistry}
				/>
			)
		).toContain('data-slot="admin-storage-loading-skeleton"')
		expect(
			renderToStaticMarkup(
				<AhademyAppShell
					initialTab="admin"
					initialAdminSection="moderation"
					atomRegistry={waitingRegistry}
				/>
			)
		).toContain('data-slot="admin-moderation-loading-skeleton"')
	})

	it("reactively renders published exams, R2 storage catalog, moderation rows, and settings screen from AtomRegistry", () => {
		const registry = AtomRegistry.make()
		const samplePublishedExam: MockExam = {
			examId: ExamId.makeUnsafe("exam-math-9a4f12c0"),
			version: 1,
			stage: "high_school",
			gradeOrTrack: "12",
			subject: "math",
			title: "Đề thi thử Tốt nghiệp THPT 2026 — Môn Toán",
			durationSeconds: 5400,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("p1-cau-1"),
					promptMarkdown: "Cho hàm số $f(x)=2x^{3}-18x^{2}+48x+3$.",
					options: ["$x=2$", "$x=4$", "$x=1$", "$x=3$"],
					correctOptionIndex: 1,
					explanationMarkdown: "Đáp án đúng: B."
				}
			]
		}

		publishExamToAtoms(registry, samplePublishedExam, 12800)
		createCommunityThreadInAtoms(registry, {
			category: "concept_question",
			title: "Cách tìm cực trị hàm bậc 3",
			bodyMarkdown: "Đạo hàm $f'(x) = 0$ tại hai điểm phân biệt."
		})
		banUserAccountInAtoms(registry, {
			userId: "student-spam-01",
			banReason: "Đăng quảng cáo",
			hideUserContributions: true
		})

		const adminHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialTheme="system"
				atomRegistry={registry}
			/>
		)
		expect(adminHtml).toContain('data-slot="admin-answer-key-panel"')
		expect(adminHtml).toContain('data-slot="deterministic-exam-id"')
		expect(adminHtml).toContain('data-slot="exam-paper-sheet"')
		expect(adminHtml).toContain('data-slot="paper-question-item"')
		expect(adminHtml).toContain('data-slot="paper-mcq-option"')
		expect(adminHtml).toContain("MÔN: TOÁN")
		expect(adminHtml).not.toContain("MÔN MATH")
		expect(adminHtml).not.toContain(
			"rounded-full bg-primary text-xs font-bold text-primary-foreground"
		)
		expect(adminHtml).toContain('data-slot="publish-exam-button"')

		const publicExamHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="exam" atomRegistry={registry} />
		)
		expect(publicExamHtml).toContain("Bắt đầu làm bài")
		expect(publicExamHtml).toContain(
			"Đề thi thử Tốt nghiệp THPT 2026 — Môn Toán"
		)
		expect(publicExamHtml).toContain("Toán")

		const storageAdminHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="storage"
				atomRegistry={registry}
			/>
		)
		expect(storageAdminHtml).toContain('data-slot="admin-storage-view"')
		expect(storageAdminHtml).toContain('data-slot="storage-catalog-row"')
		expect(storageAdminHtml).toContain("packs/exams/exam-math-9a4f12c0/v1.json")

		const moderationAdminHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="moderation"
				atomRegistry={registry}
			/>
		)
		expect(moderationAdminHtml).toContain('data-slot="admin-moderation-view"')
		expect(moderationAdminHtml).toContain('data-slot="moderation-thread-row"')
		expect(moderationAdminHtml).toContain('data-slot="thread-hidden-badge"')
		expect(moderationAdminHtml).toContain("Duyệt hiển thị công khai")
		expect(moderationAdminHtml).toContain('data-slot="moderation-user-row"')
		expect(moderationAdminHtml).toContain('data-slot="moderate-toggle-post"')

		const publicCommunityBeforeApproveHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="community" atomRegistry={registry} />
		)
		expect(publicCommunityBeforeApproveHtml).not.toContain(
			"Cách tìm cực trị hàm bậc 3"
		)

		const settingsHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="settings" initialTheme="light" />
		)
		expect(settingsHtml).toContain('data-slot="user-settings-screen"')
		expect(settingsHtml).not.toContain("max-w-3xl")
		expect(settingsHtml).toContain("Học sinh (Chế độ Khách)")
		expect(settingsHtml).toContain("Giao diện &amp; Ngôn ngữ")

		const applicationsHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="applications" initialTheme="light" />
		)
		expect(applicationsHtml).toContain(
			'data-slot="real-world-applications-screen"'
		)
		expect(applicationsHtml).toContain('data-slot="applications-subject-filter"')
		expect(applicationsHtml).toContain('data-slot="real-world-application-card"')
		expect(applicationsHtml).toContain('data-slot="application-to-lesson-btn"')

		const collapsedAdminHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialTheme="light"
				defaultSidebarOpen={false}
				atomRegistry={registry}
			/>
		)
		expect(collapsedAdminHtml).toContain('data-state="collapsed"')
		expect(collapsedAdminHtml).toContain('data-collapsible="icon"')
		expect(collapsedAdminHtml).not.toContain(">Ahademy Admin<")
	})

	it("creates a TanStack Router instance with locale URL rewrite support and view transitions enabled", () => {
		const router = createAhademyMemoryRouter("/exam")
		expect(router.state.location.pathname).toBe("/exam")
		expect(router.options.defaultViewTransition).toBe(true)

		const applicationsRouter = createAhademyMemoryRouter("/applications")
		expect(applicationsRouter.state.location.pathname).toBe("/applications")
		expect(applicationsRouter.options.defaultViewTransition).toBe(true)

		const settingsRouter = createAhademyMemoryRouter("/settings")
		expect(settingsRouter.state.location.pathname).toBe("/settings")

		const enRouter = createAhademyMemoryRouter("/en/admin")
		expect(enRouter.state.location.pathname).toBe("/admin")

		expect(
			deLocalizeUrl(new URL("http://localhost:3001/en/exam")).pathname
		).toBe("/exam")
		expect(
			localizeUrl(new URL("http://localhost:3001/admin"), "en").pathname
		).toBe("/en/admin")
		expect(
			localizeUrl(new URL("http://localhost:3001/admin"), "vi").pathname
		).toBe("/admin")
		expect(MESSAGES.vi.nav.learn).toBe("Bài học")
		expect(MESSAGES.en.nav.learn).toBe("Lessons")
		expect(m.nav_learn({}, { locale: "vi" })).toBe("Bài học")
		expect(m.nav_learn({}, { locale: "en" })).toBe("Lessons")
	})

	it("renders Subject dropdown, Topic explorer with Cân bằng hóa học, and AdminLessonBuilder CMS synced via conceptCatalogAtom", () => {
		const registry = AtomRegistry.make()

		const chemEqHomeHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialSelectedSubject="chemistry"
				initialSelectedConceptId="chem-11-chemical-equilibrium"
				atomRegistry={registry}
			/>
		)

		expect(chemEqHomeHtml).toContain('data-slot="learn-subject-select"')
		expect(chemEqHomeHtml).toContain('value="natural_science"')
		expect(chemEqHomeHtml).toContain('value="technology"')
		expect(chemEqHomeHtml).toContain('data-slot="learn-topic-selector"')
		expect(chemEqHomeHtml).toContain('data-slot="student-lesson-flow-bar"')
		expect(chemEqHomeHtml).toContain('data-slot="practice-progress-badge"')
		expect(chemEqHomeHtml).toContain(
			"Cân bằng hóa học và Nguyên lý chuyển dịch Le Chatelier"
		)
		expect(chemEqHomeHtml).toContain('data-slot="concept-eli5-card"')
		expect(chemEqHomeHtml).toContain('data-slot="practice-ladder-section"')
		expect(chemEqHomeHtml).toContain('data-slot="check-practice-answer-btn"')
		expect(chemEqHomeHtml).not.toContain(
			'data-slot="button" data-variant="outline"'
		)

		const adminLessonsHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="lessons"
				atomRegistry={registry}
			/>
		)
		expect(adminLessonsHtml).toContain('data-slot="admin-nav-lessons"')
		expect(adminLessonsHtml).toContain('data-slot="admin-lesson-builder"')
		expect(adminLessonsHtml).toContain('data-slot="admin-lesson-catalog-list"')
		expect(adminLessonsHtml).toContain('data-slot="admin-create-lesson-btn"')
		expect(adminLessonsHtml).toContain('data-slot="admin-save-lesson-btn"')
		expect(adminLessonsHtml).toContain(
			'data-slot="admin-lesson-realworld-question-input"'
		)
		expect(adminLessonsHtml).toContain(
			'data-slot="admin-exercise-question-type-select"'
		)
		expect(adminLessonsHtml).toContain('data-slot="admin-lesson-json-panel"')

		// Simulate Admin publishing a new topic via upsertConceptPackInAtoms
		const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
		upsertConceptPackInAtoms(registry, {
			...basePack,
			conceptId: ConceptId.makeUnsafe("chem-11-rate-of-reaction"),
			gradeOrTrack: "grade_11",
			subject: "chemistry",
			topicSlug: "toc-do-phan-ung",
			title: "Tốc độ phản ứng và Hệ số nhiệt độ Van't Hoff"
		})

		const updatedHomeHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialSelectedSubject="chemistry"
				initialSelectedConceptId="chem-11-rate-of-reaction"
				atomRegistry={registry}
			/>
		)
		expect(updatedHomeHtml).toContain(
			"Tốc độ phản ứng và Hệ số nhiệt độ Van&#x27;t Hoff"
		)

		const waitingRegistry = AtomRegistry.make()
		waitingRegistry.set(conceptCatalogAtom, AsyncResult.initial(true))
		expect(
			renderToStaticMarkup(
				<AhademyAppShell
					initialTab="admin"
					initialAdminSection="lessons"
					atomRegistry={waitingRegistry}
				/>
			)
		).toContain('data-slot="admin-lessons-loading-skeleton"')
	})

	it("surfaces the unified Mistake Repair Brief across /learn and /progress when a student misses a step", () => {
		const registry = AtomRegistry.make()
		recordLearningAttemptInAtoms(registry, {
			conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium"),
			conceptTitle: "Cân bằng hóa học và Nguyên lý chuyển dịch Le Chatelier",
			subject: "chemistry",
			problemTypeId: "chem-eq-type-1",
			problemTypeTitle: "Dạng 1: Xác định chiều chuyển dịch cân bằng",
			exerciseId: "chem-eq-ex-basic",
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Bài 1 (Cơ bản): Nhận diện trạng thái cân bằng động",
			repairHintMarkdown:
				"Lưu ý: Chất rắn nguyên chất không làm chuyển dịch cân bằng và không có mặt trong biểu thức K_c."
		})

		const learnHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialSelectedSubject="chemistry"
				initialSelectedConceptId="chem-11-chemical-equilibrium"
				atomRegistry={registry}
			/>
		)
		expect(learnHtml).toContain('data-slot="topic-mistake-repair-banner"')
		expect(learnHtml).toContain(
			"Lưu ý: Chất rắn nguyên chất không làm chuyển dịch cân bằng"
		)

		const progressHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="progress" atomRegistry={registry} />
		)
		expect(progressHtml).toContain('data-slot="mistake-repair-brief-card"')
		expect(progressHtml).toContain('data-slot="recommended-next-repair-action"')
		expect(progressHtml).toContain('data-slot="mistake-repair-item"')
		expect(progressHtml).toContain('data-slot="mistake-source-badge"')
		expect(progressHtml).toContain('data-slot="open-mistake-repair-lesson-btn"')
		expect(progressHtml).toContain('data-slot="mark-mistake-repaired-btn"')
	})

	it("renders student academic profile, XP levels, 7 achievement badges, and the Admin-gated teacher verification workflow", () => {
		const registry = AtomRegistry.make()

		updateUserAcademicProfileInAtoms(registry, {
			displayName: "Lê Hoàng Nam",
			gradeOrTrack: "grade_11",
			schoolName: "THPT Chuyên Bắc Ninh",
			focusSubjects: ["physics", "math"]
		})

		const settingsHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="settings" atomRegistry={registry} />
		)
		expect(settingsHtml).toContain('data-slot="academic-profile-settings-card"')
		expect(settingsHtml).toContain(
			'data-slot="teacher-verification-settings-card"'
		)
		expect(settingsHtml).toContain("Lê Hoàng Nam")
		expect(settingsHtml).toContain("Lớp 11 • THPT Chuyên Bắc Ninh • Lv.1")

		const progressHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="progress" atomRegistry={registry} />
		)
		expect(progressHtml).toContain('data-slot="student-gamification-card"')
		expect(progressHtml).toContain('data-slot="student-level-rank-badge"')
		expect(progressHtml).toContain('data-slot="achievement-badges-grid"')
		expect(progressHtml).toContain(
			'data-badge-id="verified-teacher" data-unlocked="false"'
		)

		// Submit a Teacher Verification request -> appears in /admin moderation queue as pending
		requestTeacherVerificationInAtoms(registry, {
			displayName: "Thầy Đỗ Quang Minh",
			email: "minh.dq@chuyenbacninh.edu.vn",
			schoolName: "THPT Chuyên Bắc Ninh",
			focusSubjects: ["physics"],
			credentialNote: "Tổ trưởng Vật lí • Mã GV: CBN-108"
		})

		const adminModerationHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="moderation"
				atomRegistry={registry}
			/>
		)
		expect(adminModerationHtml).toContain(
			'data-slot="admin-teacher-verification-card"'
		)
		expect(adminModerationHtml).toContain('data-slot="teacher-verification-row"')
		expect(adminModerationHtml).toContain("Thầy Đỗ Quang Minh")
		expect(adminModerationHtml).toContain("minh.dq@chuyenbacninh.edu.vn")
		expect(adminModerationHtml).toContain("Chờ Admin duyệt")

		// Admin approves -> unlocks verified-teacher badge and renders ✓ Giáo viên Vật lí Xác thực
		reviewTeacherVerificationInAtoms(registry, {
			targetUserId: UserId.makeUnsafe("guest"),
			decision: "verified",
			reviewNote: "Đã xác minh danh sách giáo viên THPT Chuyên Bắc Ninh."
		})

		const verifiedProgressHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="progress" atomRegistry={registry} />
		)
		expect(verifiedProgressHtml).toContain(
			'data-badge-id="verified-teacher" data-unlocked="true"'
		)
		expect(verifiedProgressHtml).toContain("✓ Giáo viên Vật lí Xác thực")
	})

	it("enforces the admin route guard for non-admin or banned actors and resolves nested /admin/* routes", async () => {
		const deniedStudentHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				adminGuardActor={{ role: "student" }}
			/>
		)
		expect(deniedStudentHtml).toContain('data-slot="admin-guard-denied"')
		expect(deniedStudentHtml).not.toContain('data-slot="admin-layout"')

		const deniedBannedAdminHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				adminGuardActor={{ role: "admin", banned: true }}
			/>
		)
		expect(deniedBannedAdminHtml).toContain('data-slot="admin-guard-denied"')
		expect(deniedBannedAdminHtml).toContain("Tài khoản bị khóa")

		const allowedAdminHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="storage"
				adminGuardActor={{ role: "admin" }}
			/>
		)
		expect(allowedAdminHtml).toContain('data-slot="admin-layout"')
		expect(allowedAdminHtml).toContain('data-slot="admin-storage-view"')

		const storageRouter = createAhademyMemoryRouter("/admin/storage", "vi", {
			auth: { role: "admin" }
		})
		await storageRouter.load()
		expect(storageRouter.state.location.pathname).toBe("/admin/storage")

		const moderationRouter = createAhademyMemoryRouter(
			"/admin/moderation",
			"vi",
			{
				auth: { role: "admin" }
			}
		)
		await moderationRouter.load()
		expect(moderationRouter.state.location.pathname).toBe("/admin/moderation")

		const forbiddenStudentRouter = createAhademyMemoryRouter(
			"/admin/storage",
			"vi",
			{
				auth: { role: "student" }
			}
		)
		await forbiddenStudentRouter.load()
		expect(forbiddenStudentRouter.state.location.pathname).toBe("/")
		expect(forbiddenStudentRouter.state.location.search).toEqual({
			adminDenied: "forbidden_role",
			redirect: "/admin/storage"
		})

		const bannedAdminRouter = createAhademyMemoryRouter(
			"/admin/moderation",
			"vi",
			{
				auth: { role: "admin", banned: true }
			}
		)
		await bannedAdminRouter.load()
		expect(bannedAdminRouter.state.location.pathname).toBe("/")
		expect(bannedAdminRouter.state.location.search).toEqual({
			adminDenied: "banned",
			redirect: "/admin/moderation"
		})
	})

	it("adapts the Learn workspace across Primary (Tiểu học), Secondary (THCS), and High School (THPT) stages with interactive labs", () => {
		const primaryHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="learn" initialSelectedStage="primary" />
		)
		expect(primaryHtml).toContain('data-slot="learn-stage-filter"')
		expect(primaryHtml).toContain('data-slot="primary-quest-banner"')
		expect(primaryHtml).toContain("Nhiệm vụ Khám phá 15 phút")
		expect(primaryHtml).toContain('data-slot="interactive-lab-drill"')
		expect(primaryHtml).toContain(
			"Bài toán Tổng - Tỉ bằng Sơ đồ đoạn thẳng (Ôn thi Lớp 6 CLC)"
		)

		const middleHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="learn" initialSelectedStage="middle" />
		)
		expect(middleHtml).toContain("THCS")
		expect(middleHtml).not.toContain('data-slot="primary-quest-banner"')
		expect(middleHtml).toContain(
			"Khối lượng riêng và Lực đẩy Archimedes (Khoa học tự nhiên Lớp 8)"
		)
		expect(middleHtml).toContain(
			"Thí nghiệm KHTN 8: Điều chỉnh Thể tích phần chìm V để nâng khối hàng 20 N"
		)

		const primaryEnHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialSelectedStage="primary"
				initialLocale="en"
			/>
		)
		expect(primaryEnHtml).toContain("Primary School")
		expect(primaryEnHtml).toContain("15-Min Discovery Quest")
		expect(primaryEnHtml).toContain(
			"Sum-Ratio Word Problems with Visual Bar Models (Grade 6 Magnet Prep)"
		)
	})
})
