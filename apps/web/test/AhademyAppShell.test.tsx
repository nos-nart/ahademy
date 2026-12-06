import { existsSync, readFileSync, statSync } from "node:fs"
import { resolve } from "node:path"
import { isRedactRuntimeActive } from "@ahademy/config/redact"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	ConceptId,
	emptyWhiteboardScene,
	ExamId,
	type MockExam,
	QuestionId,
	UserId,
	type WhiteboardElement
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { AsyncResult, Atom, AtomRegistry } from "effect/reactivity"
// @ts-expect-error -- @types/jsdom is not installed in workspace devDependencies
import { JSDOM } from "jsdom"
import * as React from "react"
import { createRoot } from "react-dom/client"
import { renderToStaticMarkup } from "react-dom/server"
import { vi } from "vite-plus/test"
import {
	type AdminRouteTarget,
	AhademyAppShell,
	ByokHomeworkSolverDrawer,
	banUserAccountInAtoms,
	communityStateAtom,
	completeUserOnboardingInAtoms,
	ConceptReader,
	conceptCatalogAtom,
	createAhademyMemoryRouter,
	createCommunityThreadInAtoms,
	deLocalizeUrl,
	describeWhiteboardElementPaths,
	draftAdminExamAtom,
	ExamSimulator,
	examCatalogAtom,
	hydrateConceptCatalogFromRpc,
	localizeUrl,
	loadStoredWhiteboardForConcept,
	MESSAGES,
	m,
	normalizeStudioToolRouteParam,
	publishedExamAtom,
	publishExamToAtoms,
	RealWorldApplicationsView,
	loadApplicationsViewModePreference,
	saveApplicationsViewModePreference,
	recordLearningAttemptInAtoms,
	requestTeacherVerificationInAtoms,
	reviewTeacherVerificationInAtoms,
	saveLearningPreferencesInAtoms,
	saveStoredWhiteboardForConcept,
	selectedSimulatorExamIdAtom,
	SHELL_CONTAINER_CLASS,
	signInUserInAtoms,
	signOutUserInAtoms,
	StemWhiteboard,
	StudyStudioWorkspace,
	studentProgressAtom,
	updateAvatarDressingInAtoms,
	updateUserAcademicProfileInAtoms,
	upsertConceptPackInAtoms
} from "../src/index"
import { ConceptStudyStudioSection } from "../src/domains/curriculum/study-studio/ConceptStudyStudioSection"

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

		expect(isRedactRuntimeActive(React)).toBe(true)
		expect(html).toContain("Ahademy")
		expect(html).toContain("Tư duy ngược STEM")
		expect(html).toContain("Bài học")
		expect(html).toContain("Thi thử THPT")
		expect(html).toContain("Tiến độ")
		expect(html).toContain("Cộng đồng")
		expect(html).not.toContain("Quản trị đề thi")
		expect(html).not.toContain('data-slot="open-admin-lesson-builder-btn"')
		expect(html).toContain('data-slot="header-login-button"')
		expect(html).toContain("Đăng nhập")
		expect(html).toContain("Gia sư AI")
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
		expect(html).toContain("bg-background")
		expect(html).not.toContain("bg-grid-pattern")
		expect(html).toContain("/illustrations/home-stem-hero.webp")
		expect(html).toContain('data-slot="home-exam-countdown"')
		expect(html).toContain('data-slot="home-personalized-feed"')
		expect(html).toContain("Sáng")
		expect(html).toContain("Tối")
		expect(html).toContain("Hệ thống")
		expect(html.match(/data-slot="app-container"/g)?.length).toBe(3)
		expect(html).toContain(SHELL_CONTAINER_CLASS)

		const headerMatch = html.match(
			/<header data-slot="app-header"[\s\S]*?<\/header>/
		)
		expect(headerMatch?.[0]).toBeDefined()
		expect(headerMatch?.[0]).toContain("Gia sư AI")
		expect(headerMatch?.[0]).not.toContain("Trợ lý AI (BYOK)")
		expect(headerMatch?.[0]).toContain('data-slot="user-avatar-trigger"')
		expect(headerMatch?.[0]).not.toContain("Quản trị đề thi")
		expect(headerMatch?.[0]).not.toContain('data-slot="button-group"')

		const adminHeaderHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				adminGuardActor={{ role: "admin" }}
			/>
		)
		expect(adminHeaderHtml).toContain("Quản trị đề thi")
		expect(adminHeaderHtml).toContain(
			'data-slot="open-admin-lesson-builder-btn"'
		)

		for (const unaccented of UNACCENTED_VI_PHRASES) {
			expect(html).not.toContain(unaccented)
		}
	})

	it("renders English (en) locale and dark theme across NavigationMenu, ConceptReader, and footer", () => {
		const html = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialSelectedConceptId={HIGH_SCHOOL_SEED_PACKS[0]!.conceptId}
				initialLocale="en"
				initialTheme="dark"
			/>
		)

		expect(html).toContain("Backward STEM Thinking")
		expect(html).toContain("Lessons")
		expect(html).toContain("Mock Exam")
		expect(html).toContain("Progress")
		expect(html).toContain("Community")
		expect(html).not.toContain("Exam Admin")
		expect(html).toContain("Sign In")
		expect(html).toContain("AI Tutor")
		expect(html).toContain("Light")
		expect(html).toContain("Dark")
		expect(html).toContain("System")
		expect(html).toContain('data-theme="dark"')
		expect(html).toContain('data-slot="lesson-back-to-home-btn"')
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
		expect(emptyProgressHtml).toContain("<h1")
		expect(emptyProgressHtml).toContain("Tiến độ học tập")
		expect(emptyProgressHtml).toContain("Chuyên đề cần ôn tập suy luận ngược")
		expect(emptyProgressHtml).toContain("Bảng xếp hạng phòng thi")
		expect(emptyProgressHtml).toContain('data-slot="progress-summary-rail"')
		expect(emptyProgressHtml).toContain('data-slot="progress-empty"')
		expect(emptyProgressHtml).toContain('data-slot="progress-empty-explore-btn"')
		expect(emptyProgressHtml).toContain('data-slot="leaderboard-empty"')
		expect(emptyProgressHtml).toContain('data-slot="leaderboard-empty-exam-btn"')
		expect(emptyProgressHtml).not.toContain('data-slot="card"')

		const emptyCommunityHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="community" />
		)
		expect(emptyCommunityHtml).toContain("Thảo luận cộng đồng")
		expect(emptyCommunityHtml).toContain('data-slot="community-threads-empty"')
		expect(emptyCommunityHtml).toContain(
			'data-slot="community-analogies-empty"'
		)

		const emptyAdminHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialTheme="system"
				adminGuardActor={{ role: "admin" }}
			/>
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
				adminGuardActor={{ role: "admin" }}
			/>
		)
		expect(emptyStorageHtml).toContain('data-slot="admin-storage-view"')
		expect(emptyStorageHtml).toContain('data-slot="admin-storage-empty"')

		const emptyModerationHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="moderation"
				initialTheme="light"
				adminGuardActor={{ role: "admin" }}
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
				<AhademyAppShell
					initialTab="admin"
					adminGuardActor={{ role: "admin" }}
					atomRegistry={waitingRegistry}
				/>
			)
		).toContain('data-slot="admin-exam-loading-skeleton"')
		expect(
			renderToStaticMarkup(
				<AhademyAppShell
					initialTab="admin"
					initialAdminSection="storage"
					adminGuardActor={{ role: "admin" }}
					atomRegistry={waitingRegistry}
				/>
			)
		).toContain('data-slot="admin-storage-loading-skeleton"')
		expect(
			renderToStaticMarkup(
				<AhademyAppShell
					initialTab="admin"
					initialAdminSection="moderation"
					adminGuardActor={{ role: "admin" }}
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
				adminGuardActor={{ role: "admin" }}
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
		expect(publicExamHtml).toContain('data-slot="exam-library-row"')
		expect(publicExamHtml).toContain(
			"Đề thi thử Tốt nghiệp THPT 2026 — Môn Toán"
		)
		expect(publicExamHtml).toContain(
			"Đề chuẩn cấu trúc THPT 2025 — Toán 12 (Khảo sát hàm số &amp; Cực trị)"
		)
		expect(publicExamHtml).toContain("Toán")

		registry.set(selectedSimulatorExamIdAtom, samplePublishedExam.examId)
		const selectedExamLobbyHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="exam" atomRegistry={registry} />
		)
		expect(selectedExamLobbyHtml).toContain("Bắt đầu làm bài")
		expect(selectedExamLobbyHtml).toContain('data-slot="exam-login-required-gate"')
		expect(selectedExamLobbyHtml).toContain('data-slot="exam-login-cta-button"')
		registry.set(selectedSimulatorExamIdAtom, null)

		const storageAdminHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="storage"
				adminGuardActor={{ role: "admin" }}
				atomRegistry={registry}
			/>
		)
		expect(storageAdminHtml).toContain('data-slot="admin-storage-view"')
		expect(storageAdminHtml).toContain('data-slot="storage-catalog-row"')
		expect(storageAdminHtml).toContain("exam-math-9a4f12c0")
		expect(storageAdminHtml).toContain("Đề thi thử Tốt nghiệp THPT 2026")
		expect(storageAdminHtml).not.toContain("R2 / RustFS")

		const moderationAdminHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				initialAdminSection="moderation"
				adminGuardActor={{ role: "admin" }}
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
		expect(publicCommunityBeforeApproveHtml).toContain(
			'data-slot="community-guest-login-banner"'
		)

		const settingsHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="settings" initialTheme="light" />
		)
		expect(settingsHtml).toContain('data-slot="user-settings-screen"')
		expect(settingsHtml).not.toContain("max-w-3xl")
		expect(settingsHtml).toContain('data-slot="guest-account-card"')
		expect(settingsHtml).toContain('data-slot="settings-login-cta-button"')
		expect(settingsHtml).toContain("Tài khoản Khách (Chưa đăng nhập)")
		expect(settingsHtml).not.toContain("THPT Chuyên Hà Nội - Amsterdam")
		expect(settingsHtml).not.toContain("Giáo viên Toán (Chờ xác thực)")
		expect(settingsHtml).not.toContain("guest@student.ahademy.vn")
		expect(settingsHtml).not.toContain(
			'data-slot="academic-profile-settings-card"'
		)
		expect(settingsHtml).not.toContain(
			'data-slot="teacher-verification-settings-card"'
		)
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
				adminGuardActor={{ role: "admin" }}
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

		const applicationArticleRouter = createAhademyMemoryRouter(
			"/applications/chem-10-mole-mass-calculation"
		)
		expect(applicationArticleRouter.state.location.pathname).toBe(
			"/applications/chem-10-mole-mass-calculation"
		)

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

	it("skips ViewTransition when document is hidden and suppresses InvalidStateError aborts on ready/finished", async () => {
		const router = createAhademyMemoryRouter("/learn/math-12-cubic-extrema")
		const originalDocument = globalThis.document
		let startTransitionCalls = 0
		let updateRan = false

		const hiddenDoc = {
			visibilityState: "hidden",
			hidden: true,
			startViewTransition: () => {
				startTransitionCalls += 1
				throw new Error("should not call startViewTransition while hidden")
			}
		}
		Object.defineProperty(globalThis, "document", {
			configurable: true,
			value: hiddenDoc
		})
		try {
			await router.startViewTransition(async () => {
				updateRan = true
			})
			expect(startTransitionCalls).toBe(0)
			expect(updateRan).toBe(true)

			let visibleUpdateRan = false
			const abortedErr = new DOMException(
				"Transition was aborted because of invalid state. Document hidden",
				"InvalidStateError"
			)
			interface MockVisibleDocument {
				readonly visibilityState: "visible"
				readonly hidden: false
				startViewTransition: (
					this: MockVisibleDocument,
					cb: () => Promise<void>
				) => {
					readonly updateCallbackDone: Promise<void>
					readonly ready: Promise<void>
					readonly finished: Promise<void>
				}
			}
			const visibleDoc: MockVisibleDocument = {
				visibilityState: "visible",
				hidden: false,
				startViewTransition(
					this: MockVisibleDocument,
					cb: () => Promise<void>
				) {
					if (this !== visibleDoc) {
						throw new TypeError("Illegal invocation on Document")
					}
					startTransitionCalls += 1
					return {
						updateCallbackDone: Promise.resolve().then(cb),
						ready: Promise.reject(abortedErr),
						finished: Promise.reject(abortedErr)
					}
				}
			}
			Object.defineProperty(globalThis, "document", {
				configurable: true,
				value: visibleDoc
			})
			await router.startViewTransition(async () => {
				visibleUpdateRan = true
			})
			await new Promise((resolve) => setTimeout(resolve, 0))
			expect(startTransitionCalls).toBe(1)
			expect(visibleUpdateRan).toBe(true)
		} finally {
			Object.defineProperty(globalThis, "document", {
				configurable: true,
				value: originalDocument
			})
		}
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

		expect(chemEqHomeHtml).not.toContain("<select")
		expect(chemEqHomeHtml).toContain('data-slot="lesson-back-to-home-btn"')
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
				adminGuardActor={{ role: "admin" }}
				atomRegistry={registry}
			/>
		)
		expect(adminLessonsHtml).toContain('data-slot="admin-nav-lessons"')
		expect(adminLessonsHtml).toContain('data-slot="admin-lessons-catalog-view"')
		expect(adminLessonsHtml).toContain('data-slot="admin-lesson-catalog-list"')
		expect(adminLessonsHtml).toContain('data-slot="admin-create-lesson-btn"')
		expect(adminLessonsHtml).toContain('data-slot="admin-edit-lesson-btn"')
		expect(adminLessonsHtml).not.toContain('data-slot="admin-save-lesson-btn"')

		const adminLessonEditHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="admin"
				adminRouteAtom={Atom.make<AdminRouteTarget>({
					section: "lessons",
					mode: "edit",
					conceptId: "chem-11-chemical-equilibrium"
				})}
				adminGuardActor={{ role: "admin" }}
				atomRegistry={registry}
			/>
		)
		expect(adminLessonEditHtml).toContain('data-slot="admin-lesson-editor-view"')
		expect(adminLessonEditHtml).toContain('data-slot="admin-save-lesson-btn"')
		expect(adminLessonEditHtml).toContain(
			'data-slot="admin-lesson-realworld-question-input"'
		)
		expect(adminLessonEditHtml).toContain('data-slot="admin-lesson-tab-practice"')
		expect(adminLessonEditHtml).toContain('data-slot="admin-lesson-tab-json"')
		expect(adminLessonEditHtml).not.toContain('data-slot="admin-lesson-json-panel"')
		expect(adminLessonEditHtml).not.toContain('data-slot="concept-pack-json-preview"')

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
					adminGuardActor={{ role: "admin" }}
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
		expect(settingsHtml).toContain('data-slot="preferences-grade-select"')
		expect(settingsHtml).not.toContain("<select")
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
				adminGuardActor={{ role: "admin" }}
				atomRegistry={registry}
			/>
		)
		expect(adminModerationHtml).toContain(
			'data-slot="admin-teacher-verification-card"'
		)
		expect(adminModerationHtml).toContain('data-slot="teacher-verification-row"')
		expect(adminModerationHtml).toContain("Thầy Đỗ Quang Minh")
		expect(adminModerationHtml).toContain("minh.dq@chuyenbacninh.edu.vn")
		expect(adminModerationHtml).toContain(
			MESSAGES.vi.admin.moderationTeacherPending
		)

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

	it("enforces the admin route guard fail-closed for guests, non-admin, or banned actors and resolves nested /admin/* routes", async () => {
		const deniedGuestHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="admin" />
		)
		expect(deniedGuestHtml).toContain('data-slot="admin-guard-denied"')
		expect(deniedGuestHtml).toContain("Cần đăng nhập Quản trị")
		expect(deniedGuestHtml).not.toContain('data-slot="admin-layout"')

		const deniedGuestRouter = createAhademyMemoryRouter("/admin/lessons", "vi")
		await deniedGuestRouter.load()
		expect(deniedGuestRouter.state.location.pathname).toBe("/")
		expect(deniedGuestRouter.state.location.search).toEqual({
			adminDenied: "unauthenticated",
			redirect: "/admin/lessons"
		})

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

	it("renders admin-denied redirect message as a floating dismissible toast outside <main> without pushing the Hero down", async () => {
		const ssrHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="learn" adminDeniedReason="forbidden_role" />
		)
		const mainMatch = ssrHtml.match(/<main[\s\S]*?<\/main>/)
		expect(mainMatch?.[0]).toBeDefined()
		expect(mainMatch?.[0]).not.toContain(
			'data-slot="admin-denied-redirect-banner"'
		)
		expect(ssrHtml).toContain('data-slot="admin-denied-redirect-banner"')

		interface ScopedJsdomInstance {
			readonly window: Window & typeof globalThis
		}
		const ScopedJsdom: new (
			html: string,
			options: { readonly url: string }
		) => ScopedJsdomInstance = JSDOM
		const dom = new ScopedJsdom("<!doctype html><html><body></body></html>", {
			url: "http://localhost/"
		})
		dom.window.HTMLElement.prototype.showPopover = () => {}
		dom.window.HTMLElement.prototype.hidePopover = () => {}
		dom.window.Element.prototype.getAnimations = () => []
		dom.window.Element.prototype.scrollIntoView = () => {}
		dom.window.Element.prototype.checkVisibility = () => true
		class StubResizeObserver {
			observe() {}
			unobserve() {}
			disconnect() {}
		}
		vi.stubGlobal("window", dom.window)
		vi.stubGlobal("document", dom.window.document)
		vi.stubGlobal("navigator", dom.window.navigator)
		vi.stubGlobal("HTMLElement", dom.window.HTMLElement)
		vi.stubGlobal("Element", dom.window.Element)
		vi.stubGlobal("Node", dom.window.Node)
		vi.stubGlobal("Event", dom.window.Event)
		vi.stubGlobal("MouseEvent", dom.window.MouseEvent)
		vi.stubGlobal("MutationObserver", dom.window.MutationObserver)
		vi.stubGlobal("ResizeObserver", StubResizeObserver)
		vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)

		const container = dom.window.document.createElement("div")
		dom.window.document.body.appendChild(container)
		const root = createRoot(container)
		const onDismissAdminDenied = vi.fn()
		const registry = AtomRegistry.make()

		try {
			await React.act(async () => {
				root.render(
					<AhademyAppShell
						initialTab="learn"
						adminDeniedReason="forbidden_role"
						onDismissAdminDenied={onDismissAdminDenied}
						atomRegistry={registry}
					/>
				)
			})

			const main = container.querySelector("main")
			expect(main).not.toBeNull()
			expect(
				main?.querySelector('[data-slot="admin-denied-redirect-banner"]')
			).toBeNull()

			const toast = container.querySelector<HTMLElement>(
				'[data-slot="admin-denied-redirect-banner"]'
			)
			expect(toast).not.toBeNull()
			expect(toast?.getAttribute("role")).toBe("alert")
			expect(toast?.className).toContain("fixed")
			expect(main?.contains(toast)).toBe(false)

			const closeButton = toast?.querySelector<HTMLButtonElement>(
				'[data-slot="admin-denied-toast-close"]'
			)
			expect(closeButton).not.toBeNull()

			await React.act(async () => {
				closeButton!.click()
			})

			expect(
				container.querySelector('[data-slot="admin-denied-redirect-banner"]')
			).toBeNull()
			expect(onDismissAdminDenied).toHaveBeenCalledTimes(1)
		} finally {
			await React.act(async () => {
				root.unmount()
			})
			vi.unstubAllGlobals()
			dom.window.close()
		}
	})

	it("adapts the Learn workspace across Primary (Tiểu học), Secondary (THCS), and High School (THPT) stages with interactive labs", () => {
		const primaryPack = HIGH_SCHOOL_SEED_PACKS.find(
			(pack) => pack.stage === "primary"
		)!
		const middlePack = HIGH_SCHOOL_SEED_PACKS.find(
			(pack) => pack.stage === "middle"
		)!

		const primaryHomeHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="learn" initialSelectedStage="primary" />
		)
		expect(primaryHomeHtml).toContain(
			"Bài toán Tổng - Tỉ bằng Sơ đồ đoạn thẳng (Ôn thi Lớp 6 CLC)"
		)

		const primaryHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialSelectedStage="primary"
				initialSelectedConceptId={primaryPack.conceptId}
			/>
		)
		expect(primaryHtml).toContain('data-slot="primary-quest-banner"')
		expect(primaryHtml).toContain("Nhiệm vụ Khám phá 15 phút")
		expect(primaryHtml).toContain('data-slot="interactive-lab-drill"')
		expect(primaryHtml).toContain(
			"Bài toán Tổng - Tỉ bằng Sơ đồ đoạn thẳng (Ôn thi Lớp 6 CLC)"
		)

		const middleHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialSelectedStage="middle"
				initialSelectedConceptId={middlePack.conceptId}
			/>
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
				initialSelectedConceptId={primaryPack.conceptId}
				initialLocale="en"
			/>
		)
		expect(primaryEnHtml).toContain("Primary School")
		expect(primaryEnHtml).toContain("15-Min Discovery Quest")
		expect(primaryEnHtml).toContain(
			"Sum-Ratio Word Problems with Visual Bar Models (Grade 6 Magnet Prep)"
		)
	})

	it("renders /login and 2-step /onboarding (Student K-12 & Zero-ID-Card Teacher Verification) and transitions guest <-> authenticated state", () => {
		const registry = AtomRegistry.make()

		const loginHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="login" atomRegistry={registry} />
		)
		expect(loginHtml).toContain('data-layout="auth-fullscreen"')
		expect(loginHtml).toContain('data-slot="auth-login-screen"')
		expect(loginHtml).toContain('data-layout="split-fullscreen"')
		expect(loginHtml).toContain('data-slot="auth-login-illustration-panel"')
		expect(loginHtml).toContain('data-slot="auth-login-illustration-img"')
		expect(loginHtml).toContain('data-slot="auth-login-illustration-dark-img"')
		expect(loginHtml).toContain('data-slot="auth-login-form-panel"')
		expect(loginHtml).toContain('data-slot="auth-tanstack-form"')
		expect(loginHtml).toContain('data-slot="sensitive-input-container"')
		expect(loginHtml).toContain('data-slot="sensitive-input-toggle"')
		expect(loginHtml).toContain('data-slot="auth-oauth-google-btn"')
		expect(loginHtml).toContain('data-slot="auth-magic-link-quick-btn"')
		expect(loginHtml).toContain('data-slot="auth-bottom-mode-switch"')
		expect(loginHtml).toContain('data-slot="auth-mode-signup-btn"')
		expect(loginHtml).toContain('data-slot="auth-email-input"')
		expect(loginHtml).toContain('data-slot="auth-password-input"')
		expect(loginHtml).toContain('data-slot="auth-submit-btn"')
		expect(loginHtml).not.toContain('data-slot="app-header"')
		expect(loginHtml.toLowerCase()).not.toContain("better auth")
		expect(loginHtml.toLowerCase()).not.toContain("better-auth")

		signInUserInAtoms(registry, {
			email: "minh.an@amsterdam.edu.vn",
			displayName: "Nguyễn Minh An",
			isNewUser: true
		})

		const onboardingHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="onboarding" atomRegistry={registry} />
		)
		expect(onboardingHtml).toContain('data-slot="learn-hero-section"')
		expect(onboardingHtml).toContain('data-slot="onboarding-wizard-screen"')
		expect(onboardingHtml).toContain('data-slot="onboarding-role-student-btn"')
		expect(onboardingHtml).toContain('data-slot="onboarding-role-teacher-btn"')
		expect(onboardingHtml).toContain('data-slot="onboarding-next-btn"')
		expect(onboardingHtml).toContain('data-slot="onboarding-skip-btn"')

		completeUserOnboardingInAtoms(registry, {
			role: "student",
			displayName: "Nguyễn Minh An",
			gradeOrTrack: "grade_6_clc_prep",
			schoolName: "Tiểu học Đoàn Thị Điểm",
			focusSubjects: ["math", "natural_science"]
		})

		const authedSettingsHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="settings" atomRegistry={registry} />
		)
		expect(authedSettingsHtml).toContain('data-slot="authenticated-account-card"')
		expect(authedSettingsHtml).toContain('data-slot="settings-signout-button"')
		expect(authedSettingsHtml).toContain("Nguyễn Minh An")
		expect(authedSettingsHtml).toContain(
			"Tiểu học • Ôn thi vào Lớp 6 CLC • Tiểu học Đoàn Thị Điểm • Lv.1"
		)

		signOutUserInAtoms(registry)
		const signedOutSettingsHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="settings" atomRegistry={registry} />
		)
		expect(signedOutSettingsHtml).toContain('data-slot="guest-account-card"')
		expect(signedOutSettingsHtml).not.toContain("Tiểu học Đoàn Thị Điểm")

		const loginRouter = createAhademyMemoryRouter("/login")
		expect(loginRouter.state.location.pathname).toBe("/login")
		const onboardingRouter = createAhademyMemoryRouter("/onboarding")
		expect(onboardingRouter.state.location.pathname).toBe("/onboarding")
	})

	it("renders /applications with top-right icon-only ButtonGroup view switcher, Title+Text summary cards, Full-Page Comark article with TOC/Reading Time/Reactions, and Admin Add/Edit Markdown post persistence", async () => {
		const guestRegistry = AtomRegistry.make()
		await saveApplicationsViewModePreference("grid")
		const guestAppsHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="applications" atomRegistry={guestRegistry} />
		)

		expect(guestAppsHtml).toContain('data-slot="applications-view-mode-switcher"')
		expect(guestAppsHtml).toContain('data-slot="view-mode-grid-btn"')
		expect(guestAppsHtml).toContain('data-slot="view-mode-grid-icon"')
		expect(guestAppsHtml).toContain('data-slot="view-mode-stack-btn"')
		expect(guestAppsHtml).toContain('data-slot="view-mode-stack-icon"')
		expect(guestAppsHtml).toContain('data-slot="applications-posts-container"')
		expect(guestAppsHtml).toContain('data-view-mode="grid"')
		expect(guestAppsHtml).toContain('data-slot="application-card-title-btn"')
		expect(guestAppsHtml).toContain('data-slot="application-card-summary"')
		expect(guestAppsHtml).toContain('data-slot="comark-reading-time"')
		expect(guestAppsHtml).toContain('data-slot="applications-subject-tab"')
		expect(guestAppsHtml).toContain('data-featured="true"')
		expect(guestAppsHtml).not.toContain('data-slot="application-reaction-btn"')
		expect(guestAppsHtml).toContain('data-slot="open-application-article-btn"')
		expect(guestAppsHtml).not.toContain('data-slot="admin-add-application-post-btn"')
		expect(guestAppsHtml).not.toContain('data-slot="admin-edit-application-post-btn"')

		await saveApplicationsViewModePreference("stack")
		expect(await loadApplicationsViewModePreference()).toBe("stack")

		const remountedAfterPreferenceHtml = renderToStaticMarkup(
			<RealWorldApplicationsView
				packs={HIGH_SCHOOL_SEED_PACKS}
				locale="vi"
				onOpenConceptLesson={() => {}}
			/>
		)
		expect(remountedAfterPreferenceHtml).toContain('data-view-mode="stack"')
		await saveApplicationsViewModePreference("grid")

		const stackHtml = renderToStaticMarkup(
			<RealWorldApplicationsView
				packs={HIGH_SCHOOL_SEED_PACKS}
				locale="vi"
				initialViewMode="stack"
				isAdmin={true}
				initialEditingConceptId={HIGH_SCHOOL_SEED_PACKS[0]?.conceptId}
				onOpenConceptLesson={() => {}}
			/>
		)

		expect(stackHtml).toContain('data-view-mode="stack"')
		expect(stackHtml).toContain("flex flex-col gap-4")
		expect(stackHtml).toContain('data-slot="admin-add-application-post-btn"')
		expect(stackHtml).toContain('data-slot="admin-edit-application-post-btn"')
		expect(stackHtml).toContain('data-slot="admin-application-post-editor"')
		expect(stackHtml).toContain('data-slot="app-post-article-markdown-textarea"')
		expect(stackHtml).toContain('data-slot="app-post-comark-preview"')
		expect(stackHtml).toContain('data-slot="app-post-save-btn"')
		expect(stackHtml).not.toContain("<select")

		const adminRegistry = AtomRegistry.make()
		const basePack = HIGH_SCHOOL_SEED_PACKS[0]!
		upsertConceptPackInAtoms(adminRegistry, {
			...basePack,
			version: basePack.version + 1,
			realWorldHook: {
				...basePack.realWorldHook,
				articleMarkdown: [
					"### 1. Phân tích định lượng túi khí NaN3 bằng Comark",
					"- Phương trình phân hủy nhiệt: $2NaN_3 \\rightarrow 2Na + 3N_2$",
					"- Hằng số Avogadro: $6.022 \\times 10^{23}$",
					"",
					"> [!TIP]",
					"> **Kiểm định an toàn**: Sai số khối lượng thuốc phóng phải nhỏ hơn $0.1\\%$."
				].join("\n")
			}
		})

		const updatedFullArticleHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="applications"
				initialSelectedConceptId={basePack.conceptId}
				adminGuardActor={{
					role: "admin",
					banned: false
				}}
				atomRegistry={adminRegistry}
			/>
		)
		expect(updatedFullArticleHtml).toContain(
			'data-slot="application-full-page-article"'
		)
		expect(updatedFullArticleHtml).not.toContain(
			'data-slot="applications-view-mode-switcher"'
		)
		expect(updatedFullArticleHtml).not.toContain('data-slot="card"')
		expect(updatedFullArticleHtml).not.toContain(">grade_10<")
		expect(updatedFullArticleHtml).toContain("Lớp 10")
		expect(updatedFullArticleHtml).toContain(
			'data-slot="real-world-enriched-article"'
		)
		expect(updatedFullArticleHtml).toContain('data-slot="comark-markdown"')
		expect(updatedFullArticleHtml).toContain('data-slot="comark-reading-time"')
		expect(updatedFullArticleHtml).toContain('data-slot="comark-toc"')
		expect(updatedFullArticleHtml).toContain('data-slot="comark-toc-link"')
		expect(updatedFullArticleHtml).toContain(
			'data-slot="application-reactions-bar"'
		)
		expect(updatedFullArticleHtml).toContain(
			'data-slot="application-reaction-btn"'
		)
		expect(updatedFullArticleHtml).not.toContain(
			'data-slot="applications-index-header"'
		)
		expect(updatedFullArticleHtml).toContain(
			"1. Phân tích định lượng túi khí NaN3 bằng Comark"
		)
		expect(updatedFullArticleHtml).toContain("Kiểm định an toàn")
		expect(updatedFullArticleHtml).toContain('data-comark-alert="tip"')
		expect(updatedFullArticleHtml).toContain("rounded-none border-l-2")
		expect(updatedFullArticleHtml).toContain(
			'data-math-inline="6.022 \\times 10^{23}"'
		)
	})

	it("renders /progress with bespoke SVG STEM achievement badge emblems and interactive Avatar Dressing Studio", () => {
		const registry = AtomRegistry.make()
		recordLearningAttemptInAtoms(registry, {
			conceptId: ConceptId.make("chem-10-mole-mass-calculation"),
			conceptTitle: "Tính khối lượng chất từ số mol và phản ứng",
			subject: "chemistry",
			source: "backward_stepper",
			promptSummary: "Hoàn thành suy luận ngược số mol",
			repairHintMarkdown: "Ôn lại công thức n = m/M",
			isCorrect: true
		})
		recordLearningAttemptInAtoms(registry, {
			conceptId: ConceptId.make("chem-10-mole-mass-calculation"),
			conceptTitle: "Tính khối lượng chất từ số mol và phản ứng",
			subject: "chemistry",
			source: "practice_exercise",
			exerciseId: "ex-chem-1",
			exerciseDifficulty: "advanced",
			promptSummary: "Giải đúng bài tập thực hành",
			repairHintMarkdown: "Ôn lại bảo toàn khối lượng",
			isCorrect: true
		})
		updateAvatarDressingInAtoms(registry, {
			avatarFrameId: "copper-circuit",
			avatarAccessoryId: "stem-sprout",
			pinnedBadgeId: "backward-chain-initiate"
		})

		const progressHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="progress" atomRegistry={registry} />
		)

		expect(progressHtml).toContain('data-slot="dressed-avatar"')
		expect(progressHtml).toContain('data-frame-id="rank-bronze"')
		expect(progressHtml).toContain('data-accessory-id="stem-sprout"')
		expect(progressHtml).toContain(
			'data-pinned-badge-id="backward-chain-initiate"'
		)
		expect(progressHtml).toContain('data-slot="avatar-pinned-badge"')
		expect(progressHtml).toContain('data-slot="avatar-dressing-studio"')
		expect(progressHtml).toContain('data-slot="avatar-frame-option"')
		expect(progressHtml).toContain('data-slot="avatar-accessory-option"')
		expect(progressHtml).toContain('data-slot="achievement-badge-emblem"')
		expect(progressHtml).toContain(
			'data-slot="achievement-badge-progress-bar"'
		)
		expect(progressHtml).toContain('data-slot="pin-badge-to-avatar-btn"')
	})

	it("renders /tutor standalone BYOK Homework Tutor Studio route, /tutor memory router navigation, and enforces messages/vi.json <-> messages/en.json parity without inline BYOK locale string ternaries", async () => {
		const tutorHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="tutor" />
		)
		expect(tutorHtml).toContain('data-slot="byok-tutor-page"')
		expect(tutorHtml).toContain('data-slot="tutor-two-pane-layout"')
		expect(tutorHtml).toContain('data-slot="tutor-empty-threads"')
		expect(tutorHtml).toContain('data-slot="tutor-provider-settings-trigger"')
		expect(tutorHtml).toContain('data-slot="composer-attach-trigger"')
		expect(tutorHtml).toContain('data-slot="byok-question-queue"')
		expect(tutorHtml).toContain("Gia sư AI")

		const tutorEnHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="tutor" initialLocale="en" />
		)
		expect(tutorEnHtml).toContain("AI Tutor Studio")

		const router = createAhademyMemoryRouter("/tutor")
		await router.load()
		expect(router.state.location.pathname).toBe("/tutor")

		const repoRoot = resolve(import.meta.dirname, "../../..")
		const viJson = JSON.parse(
			readFileSync(resolve(repoRoot, "messages/vi.json"), "utf8")
		) as Record<string, string>
		const enJson = JSON.parse(
			readFileSync(resolve(repoRoot, "messages/en.json"), "utf8")
		) as Record<string, string>

		const viKeys = Object.keys(viJson)
			.filter((k) => k !== "$schema")
			.sort()
		const enKeys = Object.keys(enJson)
			.filter((k) => k !== "$schema")
			.sort()
		expect(
			viKeys,
			"messages/vi.json and messages/en.json must have 1:1 key parity"
		).toEqual(enKeys)

		const i18nSource = readFileSync(
			resolve(repoRoot, "apps/web/src/i18n.tsx"),
			"utf8"
		)
		const byokDrawerSource = readFileSync(
			resolve(repoRoot, "apps/web/src/ByokHomeworkSolverDrawer.tsx"),
			"utf8"
		)
		const inlineLocaleTernaryRegex = /locale\s*===\s*["'](?:en|vi)["']\s*\?/
		const vietnameseDiacriticRegex =
			/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/iu
		expect(
			inlineLocaleTernaryRegex.test(i18nSource),
			"Define paired keys in messages/vi.json and messages/en.json instead of inline locale === 'en' ? ... ternaries in apps/web/src/i18n.tsx"
		).toBe(false)
		expect(
			inlineLocaleTernaryRegex.test(byokDrawerSource),
			"Use t.byok.* from useI18n() (backed by messages/vi.json and messages/en.json) instead of inline locale === 'en' ? ... ternaries in apps/web/src/ByokHomeworkSolverDrawer.tsx"
		).toBe(false)
		expect(
			vietnameseDiacriticRegex.test(byokDrawerSource),
			"Route all Vietnamese copy in apps/web/src/ByokHomeworkSolverDrawer.tsx through messages/vi.json and messages/en.json (t.byok.*)"
		).toBe(false)

		const learnHeroSource = readFileSync(
			resolve(repoRoot, "apps/web/src/domains/curriculum/LearnHeroAndSearch.tsx"),
			"utf8"
		)
		const userSettingsSource = readFileSync(
			resolve(repoRoot, "apps/web/src/domains/identity/UserSettingsScreen.tsx"),
			"utf8"
		).replaceAll(/variant=\{locale\s*===\s*["'](?:en|vi)["'][^}]+\}/g, "")
		expect(inlineLocaleTernaryRegex.test(learnHeroSource)).toBe(false)
		expect(inlineLocaleTernaryRegex.test(userSettingsSource)).toBe(false)
	})

	it("renders Home Hero section with left-side search + @tanstack/react-form Advanced Search Dialog, right-side STEM illustration, and auto-filters by User Profile Learning Preferences from /settings", async () => {
		const heroDialogHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="learn" initialAdvancedSearchOpen />
		)

		expect(heroDialogHtml).toContain('data-slot="learn-hero-section"')
		expect(heroDialogHtml).toContain('data-slot="learn-hero-search-panel"')
		expect(heroDialogHtml).toContain('data-slot="learn-scope-all-btn"')
		expect(heroDialogHtml).toContain('data-slot="learn-scope-prefs-btn"')
		expect(heroDialogHtml).toContain('data-slot="input-group"')
		expect(heroDialogHtml).toContain('data-slot="learn-hero-search-input"')
		expect(heroDialogHtml).toContain(
			'data-slot="learn-advanced-search-trigger"'
		)
		expect(heroDialogHtml).toContain(
			'data-slot="learn-hero-illustration-panel"'
		)
		expect(heroDialogHtml).toContain('data-slot="learn-hero-illustration-img"')
		expect(heroDialogHtml).toContain("/illustrations/home-stem-hero.webp")
		expect(heroDialogHtml).toContain(
			'data-slot="learn-advanced-search-dialog"'
		)
		expect(heroDialogHtml).toContain(
			'data-slot="learn-advanced-tanstack-form"'
		)
		expect(heroDialogHtml).toContain(
			'data-slot="advanced-search-query-input"'
		)
		expect(heroDialogHtml).toContain(
			'data-slot="advanced-search-stage-select"'
		)
		expect(heroDialogHtml).toContain(
			'data-slot="advanced-search-grade-select"'
		)
		expect(heroDialogHtml).toContain(
			'data-slot="advanced-search-subject-pill"'
		)
		expect(heroDialogHtml).toContain('data-slot="advanced-search-topic-pill"')
		expect(heroDialogHtml).toContain(
			'data-slot="advanced-search-difficulty-select"'
		)
		expect(heroDialogHtml).toContain('data-slot="advanced-search-lab-switch"')
		expect(heroDialogHtml).toContain(
			'data-slot="advanced-search-save-prefs-checkbox"'
		)
		expect(heroDialogHtml).toContain('data-slot="advanced-search-apply-btn"')
		expect(heroDialogHtml).not.toContain("<select")

		const prefRegistry = AtomRegistry.make()
		saveLearningPreferencesInAtoms(prefRegistry, {
			gradeOrTrack: "grade_11",
			focusSubjects: ["chemistry"],
			focusedTopicSlugs: ["can-bang-hoa-hoc"],
			preferredDifficulty: "intermediate",
			preferProfileFilterOnHome: true
		})

		const settingsHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="settings" atomRegistry={prefRegistry} />
		)
		expect(settingsHtml).toContain('data-slot="guest-account-card"')
		expect(settingsHtml).toContain(
			'data-slot="learning-preferences-settings-card"'
		)
		expect(settingsHtml).toContain(
			'data-slot="learning-preferences-tanstack-form"'
		)
		expect(settingsHtml).toContain('data-slot="preferences-grade-select"')
		expect(settingsHtml).toContain('data-slot="preferences-subject-toggle"')
		expect(settingsHtml).not.toContain('data-subject="natural_science"')
		expect(settingsHtml).not.toContain('data-subject="technology"')
		expect(settingsHtml).not.toContain("Công nghệ")
		expect(settingsHtml).not.toContain("bg-background/90")
		expect(settingsHtml).toContain('data-slot="preferences-topic-toggle"')
		expect(settingsHtml).toContain(
			'data-slot="preferences-difficulty-select"'
		)
		expect(settingsHtml).toContain(
			'data-slot="preferences-home-default-switch"'
		)
		expect(settingsHtml).toContain(
			'data-slot="save-learning-preferences-button"'
		)

		const personalizedHomeHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="learn" atomRegistry={prefRegistry} />
		)
		expect(personalizedHomeHtml).toContain('data-slot="learn-active-filter-chip"')
		expect(personalizedHomeHtml).toContain(
			"Cân bằng hóa học và Nguyên lý chuyển dịch Le Chatelier"
		)

		saveLearningPreferencesInAtoms(prefRegistry, {
			gradeOrTrack: "grade_4",
			focusSubjects: ["math"],
			focusedTopicSlugs: [],
			preferredDifficulty: "all",
			preferProfileFilterOnHome: true
		})
		const stageFallbackHomeHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="learn" atomRegistry={prefRegistry} />
		)
		expect(stageFallbackHomeHtml).toContain(
			'data-slot="learn-fallback-tier-badge"'
		)
		expect(stageFallbackHomeHtml).toContain(
			"Bài toán Tổng - Tỉ bằng Sơ đồ đoạn thẳng (Ôn thi Lớp 6 CLC)"
		)

		saveLearningPreferencesInAtoms(prefRegistry, {
			gradeOrTrack: "grade_8",
			focusSubjects: ["natural_science"],
			focusedTopicSlugs: [],
			preferredDifficulty: "all",
			preferProfileFilterOnHome: true
		})
		const englishHomeHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialLocale="en"
				atomRegistry={prefRegistry}
			/>
		)
		expect(englishHomeHtml).toContain("Natural Science")
		expect(englishHomeHtml).not.toContain(">natural_science<")

		const authRegistry = AtomRegistry.make()
		signInUserInAtoms(authRegistry, {
			email: "student@ahademy.vn",
			displayName: "Minh Anh"
		})
		completeUserOnboardingInAtoms(authRegistry, {
			role: "student",
			displayName: "Minh Anh",
			gradeOrTrack: "grade_8",
			schoolName: "THCS Cầu Giấy",
			focusSubjects: ["chemistry"]
		})
		const englishSettingsHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="settings"
				initialLocale="en"
				atomRegistry={authRegistry}
			/>
		)
		expect(englishSettingsHtml).toContain("Chemistry")
		expect(englishSettingsHtml).not.toContain('data-subject="natural_science"')
		expect(englishSettingsHtml).not.toContain('data-subject="technology"')
		expect(englishSettingsHtml).not.toContain("Technology")
		expect(englishSettingsHtml).not.toContain(">natural_science<")
		expect(englishSettingsHtml).not.toContain("bg-background/90")
		expect(englishSettingsHtml).not.toContain("(TanStack Form)")
		expect(englishSettingsHtml).toContain('data-slot="school-combobox"')
		expect(englishSettingsHtml).toContain('data-slot="profile-school-input"')
		expect(englishSettingsHtml).toContain(
			'data-slot="appearance-and-byok-settings-card"'
		)
		expect(englishSettingsHtml).toContain('data-slot="separator"')

		let capturedRpcBody = ""
		await hydrateConceptCatalogFromRpc(
			prefRegistry,
			{
				endpoint: "http://ahademy.local/rpc",
				fetchImpl: async (_input, init) => {
					capturedRpcBody = String(init?.body ?? "")
					return new Response(JSON.stringify(HIGH_SCHOOL_SEED_PACKS), {
						status: 200,
						headers: { "Content-Type": "application/json" }
					})
				}
			},
			{
				stage: "high_school",
				gradeOrTrack: "grade_11",
				subject: "chemistry",
				query: "  le chatelier  "
			}
		)
		expect(capturedRpcBody).toContain('"query":"le chatelier"')
	})

	it("renders Study Studio (Flashcards, Rapid Quiz, Mind Map, Whiteboard), keeps ExamSimulator free of inline Whiteboard, and opens Chat panel in ByokHomeworkSolverDrawer", async () => {
		const samplePack = HIGH_SCHOOL_SEED_PACKS[0]
		expect(samplePack).toBeDefined()
		if (!samplePack) {
			return
		}

		const flashcardsHtml = renderToStaticMarkup(
			<ConceptReader
				resetKey="test-flashcards"
				pack={samplePack}
				defaultStudioTab="flashcards"
			/>
		)
		expect(flashcardsHtml).toContain('data-slot="concept-study-studio"')
		expect(flashcardsHtml).toContain('data-slot="studio-tools-panel"')
		expect(flashcardsHtml).toContain('data-slot="studio-created-section"')
		expect(flashcardsHtml).toContain('data-slot="studio-active-stage"')
		expect(flashcardsHtml).toContain('data-slot="studio-tab-flashcards"')
		expect(flashcardsHtml).toContain('data-slot="studio-tab-quiz"')
		expect(flashcardsHtml).toContain('data-slot="studio-tab-mindmap"')
		expect(flashcardsHtml).not.toContain('data-slot="studio-tab-anatomy"')
		expect(flashcardsHtml).toContain('data-slot="studio-tab-whiteboard"')
		expect(flashcardsHtml).toContain('data-slot="flashcard-deck-viewer"')

		const quizHtml = renderToStaticMarkup(
			<ConceptReader
				resetKey="test-quiz"
				pack={samplePack}
				defaultStudioTab="quiz"
			/>
		)
		expect(quizHtml).toContain('data-slot="rapid-quiz-viewer"')

		const mindMapHtml = renderToStaticMarkup(
			<ConceptReader
				resetKey="test-mindmap"
				pack={samplePack}
				defaultStudioTab="mindmap"
			/>
		)
		expect(mindMapHtml).toContain('data-slot="mind-map-tree-viewer"')

		const whiteboardHtml = renderToStaticMarkup(
			<ConceptReader
				resetKey="test-whiteboard"
				pack={samplePack}
				defaultStudioTab="whiteboard"
			/>
		)
		expect(whiteboardHtml).toContain('data-slot="stem-whiteboard"')

		const sampleExam: MockExam = {
			examId: ExamId.make("exam-studio-test"),
			title: "Đề thi thử tích hợp Bảng nháp",
			stage: "high_school",
			gradeOrTrack: "12",
			subject: "physics",
			durationSeconds: 3000,
			version: 1,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.make("q-studio-1"),
					promptMarkdown: "Tính vận tốc chạm đất $v = \\sqrt{2gh}$.",
					options: ["10 m/s", "20 m/s", "30 m/s", "40 m/s"],
					correctOptionIndex: 1,
					explanationMarkdown: "Thay $g=10, h=20$ được $v=20\\text{ m/s}$."
				}
			]
		}

		const examHtml = renderToStaticMarkup(
			<ExamSimulator
				exam={sampleExam}
				initialState="InProgress"
			/>
		)
		expect(examHtml).not.toContain('data-slot="exam-whiteboard-toggle"')
		expect(examHtml).not.toContain('data-slot="exam-whiteboard-panel"')
		expect(examHtml).toContain('data-slot="question-ai-actions"')
		expect(examHtml).toContain('data-slot="ask-ai-eli5"')

		const tutorWorkspaceHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="tutor" />
		)
		expect(tutorWorkspaceHtml).toContain('data-layout="tutor-fullscreen"')
		expect(tutorWorkspaceHtml).not.toContain('data-slot="app-header"')
		expect(tutorWorkspaceHtml).not.toContain('data-slot="app-footer"')
		expect(tutorWorkspaceHtml).not.toContain("bg-grid-pattern")
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-two-pane-layout"')
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="tutor-three-pane-layout"'
		)
		expect(tutorWorkspaceHtml).toContain('data-slot="resizable-panel"')
		expect(tutorWorkspaceHtml).toContain('data-slot="resizable-handle"')
		expect(tutorWorkspaceHtml).toContain("w-0.5")
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-left-sidebar"')
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-sidebar-header"')
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-conversation-tree"')
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-subject-tree"')
		expect(tutorWorkspaceHtml).toContain('role="tree"')
		expect(tutorWorkspaceHtml).toContain('data-slot="tree-chevron"')
		expect(tutorWorkspaceHtml).toContain(
			'data-slot="tutor-subject-new-chat-btn"'
		)
		expect(tutorWorkspaceHtml).toContain('data-subject="math"')
		expect(tutorWorkspaceHtml).toContain('data-subject="chemistry"')
		expect(tutorWorkspaceHtml).toContain('data-subject="general"')
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="studio-workspace-header"'
		)
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="studio-source-concept-select"'
		)
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="tutor-tree-other-folders"'
		)
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="byok-add-queue-question-btn"'
		)
		expect(tutorWorkspaceHtml).not.toContain("▾")
		expect(tutorWorkspaceHtml).not.toContain("▸")
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-back-home-button"')
		expect(tutorWorkspaceHtml).toMatch(
			/data-slot="tutor-sidebar-footer"[\s\S]*data-slot="tutor-back-home-button"[\s\S]*data-slot="tutor-provider-settings-trigger"/
		)
		expect(tutorWorkspaceHtml).toContain(
			'data-slot="tutor-active-subject-badge"'
		)
		expect(tutorWorkspaceHtml).toContain(
			'data-slot="tutor-attach-lesson-trigger"'
		)
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="tutor-open-studio-button"'
		)
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="tutor-provider-setup-toggle"'
		)
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-empty-threads"')
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="byok-queue-item-button"'
		)
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-sidebar-footer"')
		expect(tutorWorkspaceHtml).toContain(
			'data-slot="tutor-provider-settings-trigger"'
		)
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-center-chat-canvas"')
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-chat-scroll-viewport"')
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-chat-composer-dock"')
		expect(tutorWorkspaceHtml).not.toContain('data-slot="tutor-right-inspector"')
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="tutor-right-panel-tabs"'
		)
		expect(tutorWorkspaceHtml).toContain('data-slot="ai-provider-icon"')
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-chat-composer"')
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-composer-surface"')
		expect(tutorWorkspaceHtml).toContain('data-slot="tutor-chat-empty-state"')
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="byok-followup-suggestions"'
		)
		expect(tutorWorkspaceHtml).toContain("<textarea")
		expect(tutorWorkspaceHtml).toContain('data-slot="composer-attach-trigger"')
		expect(tutorWorkspaceHtml).toContain(
			'data-slot="composer-provider-model-picker"'
		)
		expect(tutorWorkspaceHtml).toContain(
			'data-slot="composer-model-picker-trigger"'
		)
		expect(tutorWorkspaceHtml).toContain(
			'data-slot="composer-provider-settings-btn"'
		)
		expect(tutorWorkspaceHtml).not.toContain(
			'data-slot="composer-skill-trigger-button"'
		)
		expect(tutorWorkspaceHtml).toContain('data-slot="byok-tutor-page"')
		expect(tutorWorkspaceHtml).toContain('data-slot="byok-followup-chat"')
		expect(tutorWorkspaceHtml).not.toContain("rounded-lg")
		expect(tutorWorkspaceHtml).not.toContain("rounded-md")
		expect(tutorWorkspaceHtml).not.toContain("shadow-lg")
		expect(tutorWorkspaceHtml).not.toContain("shadow-xs")
		expect(tutorWorkspaceHtml).toContain('data-variant="secondary"')
		expect(tutorWorkspaceHtml).toContain('data-variant="ghost"')

		const studioSectionHtml = renderToStaticMarkup(
			<ConceptStudyStudioSection
				resetKey="studio-test-1"
				pack={HIGH_SCHOOL_SEED_PACKS[0]!}
				layout="stacked"
			/>
		)
		expect(studioSectionHtml).toContain('data-slot="concept-study-studio"')
		expect(studioSectionHtml).toContain(
			'data-slot="studio-custom-flashcard-form"'
		)
		expect(studioSectionHtml).toContain('data-slot="studio-add-flashcard-btn"')

		const dedicatedStudioPageHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="studio" initialStudioTool="whiteboard" />
		)
		expect(dedicatedStudioPageHtml).toContain('data-layout="studio-fullscreen"')
		expect(dedicatedStudioPageHtml).not.toContain('data-slot="app-header"')
		expect(dedicatedStudioPageHtml).not.toContain('data-slot="app-footer"')
		expect(dedicatedStudioPageHtml).not.toContain("bg-grid-pattern")
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="dedicated-studio-screen"'
		)
		expect(dedicatedStudioPageHtml).toContain('data-studio-surface="canvas"')
		expect(dedicatedStudioPageHtml).toContain('data-panel-state="expanded"')
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-floating-chrome"'
		)
		expect(dedicatedStudioPageHtml).toContain('data-slot="studio-tools-panel"')
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-panel-fold-trigger"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-back-to-learn-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-storage-mode-badge"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-page-concept-select"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-open-tutor-drawer-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-open-tutor-page-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-export-json-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-export-svg-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-import-json-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-viewport-controls"'
		)

		const dedicatedMindMapPageHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="studio" initialStudioTool="mindmap" />
		)
		expect(dedicatedMindMapPageHtml).toContain(
			'data-slot="mindmap-export-json-btn"'
		)
		expect(dedicatedMindMapPageHtml).toContain(
			'data-slot="mindmap-import-json-btn"'
		)
		expect(dedicatedMindMapPageHtml).toContain(
			'data-slot="studio-add-mindmap-branch-form"'
		)

		const dedicatedQuizPageHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="studio" initialStudioTool="quiz" />
		)
		expect(dedicatedQuizPageHtml).toContain(
			'data-slot="studio-quiz-attempts-history"'
		)
		expect(dedicatedQuizPageHtml).toContain('data-slot="quiz-export-json-btn"')
		expect(dedicatedQuizPageHtml).toContain('data-slot="quiz-import-json-btn"')

		const dedicatedFlashcardsPageHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="studio" initialStudioTool="flashcards" />
		)
		expect(dedicatedFlashcardsPageHtml).toContain(
			'data-slot="studio-custom-flashcard-form"'
		)
		expect(dedicatedFlashcardsPageHtml).toContain(
			'data-slot="flashcard-deck-viewer"'
		)

		const foldedStudioHtml = renderToStaticMarkup(
			<StudyStudioWorkspace
				pack={samplePack}
				initialPanelFolded
				onBackToLearn={() => {}}
			/>
		)
		expect(foldedStudioHtml).toContain('data-panel-state="folded"')
		expect(foldedStudioHtml).toContain(
			'data-slot="studio-panel-unfold-trigger"'
		)
		expect(foldedStudioHtml).toContain('data-slot="studio-storage-mode-badge"')
		expect(foldedStudioHtml).not.toContain('data-slot="studio-tools-panel"')

		const studioRouter = createAhademyMemoryRouter("/studio/whiteboard")
		await studioRouter.load()
		expect(studioRouter.state.location.pathname).toBe("/studio/whiteboard")

		const studioIndexRouter = createAhademyMemoryRouter("/studio")
		await studioIndexRouter.load()
		expect(studioIndexRouter.state.location.pathname).toBe("/studio")

		const drawerChatHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="drawer"
				examQuestion={sampleExam.questions[0]}
				coachingStyle="eli5"
				initialQuestion="Hãy giải thích dễ hiểu (ELI5) cho câu q-studio-1"
				onCloseDrawer={() => {}}
			/>
		)
		expect(drawerChatHtml).toContain('data-slot="byok-tutor-drawer"')
		expect(drawerChatHtml).not.toContain('data-slot="byok-drawer-tabs"')
		expect(drawerChatHtml).not.toContain('data-slot="byok-drawer-tab-chat"')
		expect(drawerChatHtml).not.toContain('data-slot="byok-drawer-tab-problem"')
		expect(drawerChatHtml).not.toContain(
			'data-slot="byok-drawer-problem-panel"'
		)
		expect(drawerChatHtml).not.toContain('data-slot="byok-drawer-tab-settings"')
		expect(drawerChatHtml).not.toContain('data-slot="byok-config-readiness-bar"')
		expect(drawerChatHtml).toContain('data-slot="tutor-provider-settings-trigger"')
		expect(drawerChatHtml).toContain('data-slot="tutor-provider-setup-prompt"')
		expect(drawerChatHtml).toContain('data-prompt-kind="missing_api_key"')
		expect(drawerChatHtml).toContain('data-slot="tutor-prompt-open-settings-btn"')
		expect(drawerChatHtml).toContain('data-slot="ai-provider-icon"')
		expect(drawerChatHtml).toContain('data-provider="gemini"')
		expect(drawerChatHtml).toContain('data-slot="byok-followup-chat"')
		expect(drawerChatHtml).toContain('data-slot="tutor-chat-scroll-viewport"')
		expect(drawerChatHtml).toContain('data-slot="tutor-chat-empty-state"')
		expect(drawerChatHtml).not.toContain(
			'data-slot="byok-followup-suggestions"'
		)
		expect(drawerChatHtml).toContain('data-slot="tutor-chat-composer-dock"')
		expect(drawerChatHtml).toContain('data-slot="tutor-composer-surface"')
		expect(drawerChatHtml).toContain("<textarea")
		expect(drawerChatHtml).toContain('data-slot="composer-model-picker-trigger"')
		expect(drawerChatHtml).toContain('data-slot="byok-close-drawer-button"')
		expect(drawerChatHtml).not.toContain(
			'data-slot="composer-skill-trigger-button"'
		)
		expect(drawerChatHtml).not.toContain('data-slot="card"')
		expect(drawerChatHtml).not.toContain("rounded-lg")
		expect(drawerChatHtml).not.toContain("rounded-md")
		expect(drawerChatHtml).not.toContain("shadow-lg")
		expect(drawerChatHtml).not.toContain("shadow-xs")
		expect(drawerChatHtml).toMatch(
			/data-slot="tutor-composer-surface"[^>]*class="[^"]*\brounded\b[^"]*\belevate\b/
		)
		expect(drawerChatHtml).toMatch(
			/data-slot="byok-followup-send-button"[^>]*data-variant="outline"/
		)
		expect(drawerChatHtml).not.toMatch(
			/data-slot="composer-model-picker-trigger"[^>]*\belevate\b/
		)
		expect(drawerChatHtml).toMatch(
			/data-slot="composer-provider-settings-btn"[^>]*data-variant="ghost"/
		)

		const drawerDialogHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="drawer"
				defaultProviderSettingsOpen
				onCloseDrawer={() => {}}
			/>
		)
		expect(drawerDialogHtml).toContain(
			'data-slot="tutor-provider-settings-dialog"'
		)

		const freedrawEl: WhiteboardElement = {
			id: "fd-1",
			type: "freedraw",
			x: 10,
			y: 10,
			width: 60,
			height: 40,
			angle: 0,
			stroke: "ink",
			fill: "none",
			fillStyle: "solid",
			strokeWidth: 2,
			strokeStyle: "solid",
			roughness: 1,
			edges: "round",
			opacity: 100,
			seed: 11,
			points: [
				[0, 0, 0.5],
				[20, 15, 0.7],
				[60, 40, 0.6]
			],
			simulatePressure: true
		}

		const freedrawDesc = describeWhiteboardElementPaths(freedrawEl)
		expect(freedrawDesc.paths.length).toBeGreaterThan(0)
		expect(freedrawDesc.paths[0]?.role).toBe("ink")

		const populatedWbHtml = renderToStaticMarkup(
			<StemWhiteboard
				resetKey="test-wb-populated"
				initialScene={{
					...emptyWhiteboardScene(),
					elements: [freedrawEl]
				}}
			/>
		)
		expect(populatedWbHtml).toContain('data-whiteboard-element="fd-1"')
		expect(populatedWbHtml).toContain('data-slot="whiteboard-viewport-layer"')
	})

	it("renders full-screen /studio canvas workspace without header/footer, foldable left Studio panel, tldraw whiteboard controls, all 4 tools, and persistent /studio/$tool router", async () => {
		const samplePack = HIGH_SCHOOL_SEED_PACKS[0]
		expect(samplePack).toBeDefined()
		if (!samplePack) {
			return
		}

		for (const [tab, expectedSlot] of [
			["flashcards", "flashcard-deck-viewer"],
			["quiz", "rapid-quiz-viewer"],
			["mindmap", "mind-map-tree-viewer"],
			["whiteboard", "stem-whiteboard"]
		] as const) {
			const embeddedHtml = renderToStaticMarkup(
				<ConceptReader
					resetKey={`embedded-studio-${tab}`}
					pack={samplePack}
					defaultStudioTab={tab}
				/>
			)
			expect(embeddedHtml).toContain('data-slot="concept-study-studio"')
			expect(embeddedHtml).toContain(`data-slot="${expectedSlot}"`)
			expect(embeddedHtml).toContain('data-surface="embedded"')
		}

		const studioSectionHtml = renderToStaticMarkup(
			<ConceptStudyStudioSection
				resetKey="studio-embedded-stacked"
				pack={samplePack}
				layout="stacked"
			/>
		)
		expect(studioSectionHtml).toContain('data-slot="concept-study-studio"')
		expect(studioSectionHtml).toContain(
			'data-slot="studio-custom-flashcard-form"'
		)
		expect(studioSectionHtml).toContain('data-slot="studio-add-flashcard-btn"')

		const dedicatedStudioPageHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="studio" initialStudioTool="whiteboard" />
		)
		expect(dedicatedStudioPageHtml).toContain('data-layout="studio-fullscreen"')
		expect(dedicatedStudioPageHtml).not.toContain('data-slot="app-header"')
		expect(dedicatedStudioPageHtml).not.toContain('data-slot="app-footer"')
		expect(dedicatedStudioPageHtml).not.toContain("bg-grid-pattern")
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="dedicated-studio-screen"'
		)
		expect(dedicatedStudioPageHtml).toContain('data-studio-surface="canvas"')
		expect(dedicatedStudioPageHtml).toContain('data-panel-state="expanded"')
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-floating-chrome"'
		)
		expect(dedicatedStudioPageHtml).toContain('data-slot="studio-tools-panel"')
		expect(dedicatedStudioPageHtml).toMatch(
			/<aside[^>]*data-slot="studio-tools-panel"[^>]*class="[^"]*border-r-2[^"]*"/
		)
		expect(dedicatedStudioPageHtml).not.toMatch(
			/<aside[^>]*data-slot="studio-tools-panel"[^>]*class="[^"]*elevate[^"]*"/
		)
		expect(dedicatedStudioPageHtml).not.toContain(
			'data-slot="studio-chrome-panel-toggle"'
		)
		expect(dedicatedStudioPageHtml).not.toContain("--studio-safe-left")
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-panel-fold-trigger"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-back-to-learn-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-storage-mode-badge"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-page-concept-select"'
		)
		expect(dedicatedStudioPageHtml).toMatch(
			/data-slot="studio-top-right-island"[^>]*><div[^>]*data-slot="button-group"/
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-open-tutor-drawer-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="studio-open-tutor-page-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-export-json-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-export-svg-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-import-json-btn"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-bottom-dock"'
		)
		expect(dedicatedStudioPageHtml).not.toContain("2xl:bottom-4")
		expect(dedicatedStudioPageHtml).toMatch(
			/data-slot="whiteboard-toolbar"[^>]*><div[^>]*data-slot="button-group"/
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-viewport-controls"'
		)
		expect(dedicatedStudioPageHtml).toMatch(
			/data-slot="whiteboard-viewport-controls"[^>]*><div[^>]*data-slot="button-group"/
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-background-cycle"'
		)
		expect(dedicatedStudioPageHtml).toContain(
			'data-slot="whiteboard-zoom-reset"'
		)

		const dedicatedMindMapPageHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="studio" initialStudioTool="mindmap" />
		)
		expect(dedicatedMindMapPageHtml).toContain(
			'data-slot="mindmap-export-json-btn"'
		)
		expect(dedicatedMindMapPageHtml).toContain(
			'data-slot="mindmap-import-json-btn"'
		)
		expect(dedicatedMindMapPageHtml).toContain(
			'data-slot="studio-add-mindmap-branch-form"'
		)
		expect(dedicatedMindMapPageHtml).toContain('data-slot="input-group"')
		expect(dedicatedMindMapPageHtml).toContain(
			'data-slot="stem-markdown-editor"'
		)
		expect(dedicatedMindMapPageHtml).not.toContain(
			'data-slot="mind-map-inspector-add-child"'
		)
		expect(dedicatedMindMapPageHtml).not.toContain(
			'data-slot="mind-map-inspector-edit-node"'
		)
		expect(dedicatedMindMapPageHtml).not.toContain(
			'data-slot="mind-map-inspector-delete-node"'
		)
		expect(dedicatedMindMapPageHtml).toContain(
			'data-slot="mind-map-resizable-layout"'
		)
		expect(dedicatedMindMapPageHtml).toContain('data-slot="resizable-handle"')
		expect(dedicatedMindMapPageHtml).toMatch(
			/data-slot="mind-map-canvas-pane"[\s\S]*data-slot="studio-floating-chrome"/
		)
		expect(dedicatedMindMapPageHtml).not.toContain("lg:pr-[24.75rem]")
		expect(dedicatedMindMapPageHtml).toContain('data-surface="canvas"')
		expect(dedicatedMindMapPageHtml).toMatch(
			/data-slot="mind-map-canvas-controls"[^>]*><div[^>]*data-slot="button-group"/
		)
		expect(dedicatedMindMapPageHtml).not.toContain("--studio-safe-left")

		const dedicatedQuizPageHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="studio" initialStudioTool="quiz" />
		)
		expect(dedicatedQuizPageHtml).toContain(
			'data-slot="studio-quiz-attempts-history"'
		)
		expect(dedicatedQuizPageHtml).toContain('data-slot="quiz-export-json-btn"')
		expect(dedicatedQuizPageHtml).toContain('data-slot="quiz-import-json-btn"')

		const dedicatedFlashcardsPageHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="studio" initialStudioTool="flashcards" />
		)
		expect(dedicatedFlashcardsPageHtml).toContain(
			'data-slot="studio-custom-flashcard-form"'
		)
		expect(dedicatedFlashcardsPageHtml).toContain(
			'data-slot="flashcard-deck-viewer"'
		)
		expect(dedicatedFlashcardsPageHtml).toContain('data-surface="canvas"')
		expect(dedicatedFlashcardsPageHtml).toMatch(
			/data-slot="flashcard-canvas-controls"[^>]*><div[^>]*data-slot="button-group"/
		)

		const foldedStudioHtml = renderToStaticMarkup(
			<StudyStudioWorkspace
				pack={samplePack}
				initialPanelFolded
				onBackToLearn={() => {}}
			/>
		)
		expect(foldedStudioHtml).toContain('data-panel-state="folded"')
		expect(foldedStudioHtml).toContain(
			'data-slot="studio-panel-unfold-trigger"'
		)
		expect(foldedStudioHtml).toContain('data-slot="button-group"')
		expect(foldedStudioHtml).toContain('data-slot="studio-storage-mode-badge"')
		expect(foldedStudioHtml).not.toContain('data-slot="studio-tools-panel"')
		expect(foldedStudioHtml).not.toContain(
			'data-slot="studio-chrome-panel-toggle"'
		)
		expect(foldedStudioHtml).not.toContain("--studio-safe-left")

		const canvasWbHtml = renderToStaticMarkup(
			<StemWhiteboard
				resetKey="test-wb-canvas"
				surface="canvas"
				initialScene={emptyWhiteboardScene()}
			/>
		)
		expect(canvasWbHtml).toContain('data-surface="canvas"')
		expect(canvasWbHtml).toContain('data-slot="whiteboard-viewport-controls"')
		expect(canvasWbHtml).toContain('data-slot="whiteboard-toolbar"')
		expect(canvasWbHtml).toMatch(
			/data-slot="whiteboard-toolbar"[^>]*><div[^>]*data-slot="button-group"/
		)
		expect(canvasWbHtml).toMatch(
			/data-slot="whiteboard-viewport-controls"[^>]*><div[^>]*data-slot="button-group"/
		)
		expect(canvasWbHtml).not.toContain("--studio-safe-left")

		const savedScene = {
			...emptyWhiteboardScene(),
			background: "grid" as const
		}
		saveStoredWhiteboardForConcept(samplePack.conceptId, savedScene)
		const reloadedScene = loadStoredWhiteboardForConcept(samplePack.conceptId)
		expect(reloadedScene.background).toBeDefined()

		expect(normalizeStudioToolRouteParam("whiteboard")).toBe("whiteboard")
		expect(normalizeStudioToolRouteParam("anatomy")).toBe("flashcards")
		expect(normalizeStudioToolRouteParam("unknown-tool")).toBe("flashcards")
		expect(normalizeStudioToolRouteParam(undefined)).toBe("flashcards")

		const studioRouter = createAhademyMemoryRouter("/studio/whiteboard")
		await studioRouter.load()
		expect(studioRouter.state.location.pathname).toBe("/studio/whiteboard")

		const studioIndexRouter = createAhademyMemoryRouter("/studio")
		await studioIndexRouter.load()
		expect(studioIndexRouter.state.location.pathname).toBe("/studio")
	})

	it("renders deep-linked /learn/$conceptId lessons, starter THPT 2025 mock exams, Gemini free key guide toggle, and due spaced-review badges", () => {
		const deepLinkRouter = createAhademyMemoryRouter(
			"/learn/phys-10-free-fall"
		)
		expect(deepLinkRouter.state.location.pathname).toBe(
			"/learn/phys-10-free-fall"
		)

		const selectedLessonHtml = renderToStaticMarkup(
			<AhademyAppShell
				initialTab="learn"
				initialSelectedConceptId="phys-10-free-fall"
			/>
		)
		expect(selectedLessonHtml).toContain("Sự rơi tự do")
		expect(selectedLessonHtml).toContain('data-slot="lesson-flow-step-btn"')

		const examStarterHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="exam" />
		)
		expect(examStarterHtml).toContain('data-slot="starter-exam-picker"')
		expect(examStarterHtml).toContain('data-slot="load-starter-exam-btn"')
		expect(examStarterHtml).toContain(
			"Đề chuẩn cấu trúc THPT 2025 — Toán 12 (Khảo sát hàm số &amp; Cực trị)"
		)

		const tutorHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="tutor" />
		)
		expect(tutorHtml).toContain('data-slot="tutor-provider-settings-trigger"')

		const tutorSettingsDialogHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="page"
				initialProvider="gemini"
				defaultProviderSettingsOpen
			/>
		)
		expect(tutorSettingsDialogHtml).toContain(
			'data-slot="byok-free-key-guide-toggle"'
		)

		const progressHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="progress" />
		)
		expect(progressHtml).toContain('data-slot="due-spaced-reviews-badge"')
	})

	it("renders Schedule nav link and fullscreen /schedule workspace without an auth gate", async () => {
		const learnHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="learn" />
		)
		expect(learnHtml).toContain("Lịch học")
		expect(learnHtml).toContain('href="/schedule"')

		const scheduleHtml = renderToStaticMarkup(
			<AhademyAppShell initialTab="schedule" />
		)
		expect(scheduleHtml).toContain('data-layout="schedule-fullscreen"')
		expect(scheduleHtml).toContain('data-slot="student-schedule-workspace"')
		expect(scheduleHtml).toContain('data-slot="schedule-two-pane-layout"')
		expect(scheduleHtml).toContain('data-slot="schedule-left-sidebar"')
		expect(scheduleHtml).toContain('data-slot="schedule-main-canvas"')
		expect(scheduleHtml).toContain('data-slot="schedule-grid"')
		expect(scheduleHtml).toContain('data-slot="schedule-back-home-button"')
		expect(scheduleHtml).not.toContain('data-slot="app-header"')
		expect(scheduleHtml).not.toContain('data-slot="app-footer"')

		const scheduleRouter = createAhademyMemoryRouter("/schedule")
		await scheduleRouter.load()
		expect(scheduleRouter.state.location.pathname).toBe("/schedule")
	})

	it("renders AhademyBrandMark in navbar, footer, and login lockups and ships linked browser/PWA icon assets", () => {
		const shellHtml = renderToStaticMarkup(<AhademyAppShell initialTab="learn" />)
		const headerMatch = shellHtml.match(
			/<header data-slot="app-header"[\s\S]*?<\/header>/
		)
		const footerMatch = shellHtml.match(
			/<footer[\s\S]*?data-slot="app-footer"[\s\S]*?<\/footer>/
		)
		expect(headerMatch?.[0]).toContain('data-slot="ahademy-brand-mark"')
		expect(footerMatch?.[0]).toContain('data-slot="ahademy-brand-mark"')

		const loginHtml = renderToStaticMarkup(<AhademyAppShell initialTab="login" />)
		const loginMarks = loginHtml.match(/data-slot="ahademy-brand-mark"/g) ?? []
		expect(loginMarks.length).toBe(2)

		const webRoot = resolve(import.meta.dirname, "..")
		const indexHtml = readFileSync(resolve(webRoot, "index.html"), "utf8")
		expect(indexHtml).toContain(
			'<link rel="icon" type="image/svg+xml" href="/favicon.svg" />'
		)
		expect(indexHtml).toContain(
			'<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />'
		)
		expect(indexHtml).toContain(
			'<link rel="manifest" href="/site.webmanifest" />'
		)
		expect(indexHtml).toContain('<meta name="theme-color" content="#0F1A2B" />')

		const publicDir = resolve(webRoot, "public")
		const faviconPath = resolve(publicDir, "favicon.svg")
		const appleTouchPath = resolve(publicDir, "apple-touch-icon.png")
		const manifestPath = resolve(publicDir, "site.webmanifest")
		expect(existsSync(faviconPath)).toBe(true)
		expect(existsSync(appleTouchPath)).toBe(true)
		expect(existsSync(manifestPath)).toBe(true)
		expect(readFileSync(faviconPath, "utf8")).toContain('viewBox="0 0 64 64"')
		expect(statSync(appleTouchPath).size).toBeGreaterThan(0)

		const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
			readonly icons?: ReadonlyArray<{
				readonly src: string
				readonly sizes: string
				readonly type: string
			}>
		}
		const manifestSrcs = (manifest.icons ?? []).map((icon) => icon.src)
		expect(manifestSrcs).toContain("/icon-192.png")
		expect(manifestSrcs).toContain("/icon-512.png")
		for (const src of manifestSrcs) {
			const iconFilePath = resolve(publicDir, src.replace(/^\//, ""))
			expect(existsSync(iconFilePath)).toBe(true)
			expect(statSync(iconFilePath).size).toBeGreaterThan(0)
		}
	})
})
