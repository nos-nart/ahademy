// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	createDefaultUserAcademicProfile,
	ExamId,
	UserId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { AtomRegistry } from "effect/reactivity"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
	AhademyAppShell,
	HomeExamCountdown,
	RealWorldApplicationsView,
	saveLearningPreferencesInAtoms,
	StudentProgressDashboard
} from "../src/index"
import { AhademyI18nProvider } from "../src/i18n"

afterEach(() => {
	cleanup()
})

describe("Premium 4-screen redesign behavior (Home, Applications, Article Reader, Progress)", () => {
	it("shows guest exam prompt by default and grade-aware countdowns + focus heading (not search results) once configured", () => {
		const guestRegistry = AtomRegistry.make()
		const guestView = render(
			<AhademyAppShell initialTab="learn" atomRegistry={guestRegistry} />
		)
		expect(
			guestView.container
				.querySelector('[data-slot="home-exam-countdown"]')
				?.getAttribute("data-countdown-kind")
		).toBe("prompt_semester_exam")
		expect(guestView.container.textContent).toContain(
			"Bạn đang ôn cho kỳ thi nào tiếp theo?"
		)
		cleanup()

		const grade12Registry = AtomRegistry.make()
		saveLearningPreferencesInAtoms(grade12Registry, {
			gradeOrTrack: "grade_12",
			focusSubjects: ["math", "physics"],
			focusedTopicSlugs: [],
			preferredDifficulty: "all",
			preferProfileFilterOnHome: true
		})
		const g12View = render(
			<AhademyAppShell initialTab="learn" atomRegistry={grade12Registry} />
		)
		expect(g12View.container.querySelectorAll("h1")).toHaveLength(1)
		expect(
			g12View.container.querySelector('[data-slot="home-exam-countdown"]')
				?.getAttribute("data-countdown-kind")
		).toBe("national_milestone")
		expect(g12View.container.textContent).toContain("THPT Quốc gia")
		expect(
			g12View.container.querySelector('[data-slot="home-focus-topics-section"]')
				?.textContent
		).toContain("Chủ đề trọng tâm của bạn")
		expect(
			g12View.container.querySelector('[data-slot="home-focus-topics-section"]')
				?.textContent
		).not.toContain("Kết quả tìm kiếm")
		expect(
			g12View.container.querySelector('[data-slot="learn-hero-illustration-img"]')
				?.getAttribute("src")
		).toBe("/illustrations/home-stem-hero.webp")
		expect(
			g12View.container.querySelector('[data-slot="home-personalized-feed"]')
		).toBeTruthy()
		expect(
			g12View.container.querySelector('[data-slot="home-trending-list"]')
		).toBeTruthy()
		expect(
			g12View.container.querySelector('[data-slot="concept-eli5-card"]')
		).toBeNull()

		const firstFeaturedStoryBtn = g12View.container.querySelector<HTMLButtonElement>(
			'[data-slot="home-featured-stories"] button'
		)
		expect(firstFeaturedStoryBtn).toBeTruthy()
		if (firstFeaturedStoryBtn !== null) {
			fireEvent.click(firstFeaturedStoryBtn)
		}
		expect(
			g12View.container.querySelector(
				'[data-slot="application-full-page-article"]'
			)
		).toBeTruthy()
		cleanup()

		const grade9Registry = AtomRegistry.make()
		saveLearningPreferencesInAtoms(grade9Registry, {
			gradeOrTrack: "grade_9",
			focusSubjects: ["math", "physics"],
			focusedTopicSlugs: [],
			preferredDifficulty: "all",
			preferProfileFilterOnHome: true
		})
		const g9View = render(
			<AhademyAppShell initialTab="learn" atomRegistry={grade9Registry} />
		)
		expect(g9View.container.textContent).toContain("Tuyển sinh vào Lớp 10")
		cleanup()

		const grade10Registry = AtomRegistry.make()
		saveLearningPreferencesInAtoms(grade10Registry, {
			gradeOrTrack: "grade_10",
			focusSubjects: ["chemistry"],
			focusedTopicSlugs: [],
			preferredDifficulty: "all",
			preferProfileFilterOnHome: true
		})
		const g10View = render(
			<AhademyAppShell initialTab="learn" atomRegistry={grade10Registry} />
		)
		expect(
			g10View.container.querySelector('[data-slot="home-exam-countdown"]')
				?.getAttribute("data-countdown-kind")
		).toBe("prompt_semester_exam")
		expect(g10View.container.textContent).toContain(
			"Kỳ thi học kỳ tiếp theo của bạn là khi nào?"
		)
		const firstPresetBtn = g10View.container.querySelector<HTMLButtonElement>(
			'[data-slot="home-countdown-preset-btn"]'
		)
		expect(firstPresetBtn).toBeTruthy()
		if (firstPresetBtn !== null) {
			fireEvent.click(firstPresetBtn)
		}
		expect(
			g10View.container.querySelector('[data-slot="home-exam-countdown"]')
				?.getAttribute("data-countdown-kind")
		).toBe("custom_exam")
	})

	it("omits removed subjects, renders empty state when filtering an empty subject on /applications, and opens distraction-free article reader with wrapping reactions", () => {
		const view = render(
			<RealWorldApplicationsView
				packs={HIGH_SCHOOL_SEED_PACKS.filter(
					(pack) => pack.subject !== "informatics"
				)}
				locale="vi"
				onOpenConceptLesson={vi.fn()}
			/>
		)

		expect(
			view.container.querySelector(
				'[data-slot="applications-subject-tab"][data-subject="natural_science"]'
			)
		).toBeNull()
		expect(
			view.container.querySelector(
				'[data-slot="applications-subject-tab"][data-subject="technology"]'
			)
		).toBeNull()

		const informaticsTab = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="applications-subject-tab"][data-subject="informatics"]'
		)
		expect(informaticsTab).toBeTruthy()
		if (informaticsTab !== null) {
			fireEvent.click(informaticsTab)
		}
		expect(
			view.container.querySelector('[data-slot="applications-empty-state"]')
		).toBeTruthy()

		const resetBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="applications-empty-reset-btn"]'
		)
		expect(resetBtn).toBeTruthy()
		if (resetBtn !== null) {
			fireEvent.click(resetBtn)
		}
		expect(
			view.container.querySelector('[data-slot="applications-empty-state"]')
		).toBeNull()

		const openArticleBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="open-application-article-btn"]'
		)
		expect(openArticleBtn).toBeTruthy()
		if (openArticleBtn !== null) {
			fireEvent.click(openArticleBtn)
		}
		expect(
			view.container.querySelector('[data-slot="application-full-page-article"]')
		).toBeTruthy()
		expect(
			view.container.querySelector('[data-slot="applications-index-header"]')
		).toBeNull()
		expect(view.container.querySelectorAll("h1")).toHaveLength(1)

		const firstReactionBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="application-reaction-btn"]'
		)
		expect(firstReactionBtn).toBeTruthy()
		expect(
			firstReactionBtn?.querySelector('[data-slot="application-reaction-count"]')
		).toBeNull()
		if (firstReactionBtn !== null) {
			fireEvent.click(firstReactionBtn)
		}
		expect(
			firstReactionBtn?.querySelector('[data-slot="application-reaction-count"]')
				?.textContent
		).toBe("1")
		const thanksNode = view.container.querySelector(
			'[data-slot="application-reaction-thanks"]'
		)
		expect(thanksNode).toBeTruthy()
		expect(thanksNode?.closest('[aria-live="polite"]')).toBeTruthy()
		const handoffBand = view.container.querySelector(
			'[data-slot="application-practice-handoff"]'
		)
		expect(handoffBand).toBeTruthy()
		expect(
			handoffBand?.querySelector('[data-slot="application-to-lesson-btn"]')
		).toBeTruthy()
	})

	it("supports Undo when marking a mistake repaired and offers actionable empty CTAs + focus rings on /progress", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const onMarkRepaired = vi.fn()
		const onReopenMistake = vi.fn()
		const onExploreLessons = vi.fn()
		const onOpenExam = vi.fn()

		const view = render(
			<StudentProgressDashboard
				summary={{
					userId: UserId.makeUnsafe("user-minh"),
					completedExamCount: 0,
					averageScore: 0,
					masteredConceptCount: 0,
					needsReviewConceptIds: [pack.conceptId]
				}}
				mastery={[]}
				leaderboard={[]}
				mistakeQueue={[
					{
						mistakeId: "mistake-1",
						conceptId: pack.conceptId,
						conceptTitle: pack.title,
						subject: pack.subject,
						source: "practice_exercise",
						promptSummary: "Tính khối lượng Fe từ số mol",
						repairHintMarkdown: "Nhớ nhân số mol với nguyên tử khối M.",
						failureCount: 2,
						status: "needs_repair",
						lastFailedAtEpochMs: 1_700_000_000_000
					}
				]}
				conceptCatalog={[pack]}
				profile={createDefaultUserAcademicProfile(
					UserId.makeUnsafe("user-minh")
				)}
				onMarkMistakeRepaired={onMarkRepaired}
				onReopenMistake={onReopenMistake}
				onExploreLessons={onExploreLessons}
				onOpenExam={onOpenExam}
			/>
		)

		expect(view.container.querySelectorAll("h1")).toHaveLength(1)
		expect(
			view.container.querySelector('[data-slot="xp-rules-disclosure"]')
				?.hasAttribute("open")
		).toBe(false)

		const frameOption = view.container.querySelector(
			'[data-slot="avatar-frame-option"]'
		)
		expect(frameOption?.className).toContain("focus-visible:ring-2")

		const exploreBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="progress-empty-explore-btn"]'
		)
		expect(exploreBtn).toBeTruthy()
		if (exploreBtn !== null) {
			fireEvent.click(exploreBtn)
		}
		expect(onExploreLessons).toHaveBeenCalledTimes(1)

		const examBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="leaderboard-empty-exam-btn"]'
		)
		expect(examBtn).toBeTruthy()
		if (examBtn !== null) {
			fireEvent.click(examBtn)
		}
		expect(onOpenExam).toHaveBeenCalledTimes(1)

		const markDoneBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="mark-mistake-repaired-btn"]'
		)
		expect(markDoneBtn).toBeTruthy()
		if (markDoneBtn !== null) {
			fireEvent.click(markDoneBtn)
		}
		expect(onMarkRepaired).toHaveBeenCalledWith("mistake-1")

		view.rerender(
			<StudentProgressDashboard
				summary={{
					userId: UserId.makeUnsafe("user-minh"),
					completedExamCount: 0,
					averageScore: 0,
					masteredConceptCount: 0,
					needsReviewConceptIds: []
				}}
				mastery={[]}
				leaderboard={[]}
				mistakeQueue={[
					{
						mistakeId: "mistake-1",
						conceptId: pack.conceptId,
						conceptTitle: pack.title,
						subject: pack.subject,
						source: "practice_exercise",
						promptSummary: "Tính khối lượng Fe từ số mol",
						repairHintMarkdown: "Nhớ nhân số mol với nguyên tử khối M.",
						failureCount: 2,
						status: "repaired",
						lastFailedAtEpochMs: 1_700_000_000_000,
						repairedAtEpochMs: 1_700_000_050_000
					}
				]}
				conceptCatalog={[pack]}
				profile={createDefaultUserAcademicProfile(
					UserId.makeUnsafe("user-minh")
				)}
				onMarkMistakeRepaired={onMarkRepaired}
				onReopenMistake={onReopenMistake}
				onExploreLessons={onExploreLessons}
				onOpenExam={onOpenExam}
			/>
		)

		const undoBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="undo-mistake-repaired-btn"]'
		)
		expect(undoBtn).toBeTruthy()
		if (undoBtn !== null) {
			fireEvent.click(undoBtn)
		}
		expect(onReopenMistake).toHaveBeenCalledWith("mistake-1")

		// Remounting a new instance must never leak stale Undo banner state.
		cleanup()
		const freshMount = render(
			<StudentProgressDashboard
				summary={{
					userId: UserId.makeUnsafe("user-other"),
					completedExamCount: 0,
					averageScore: 0,
					masteredConceptCount: 0,
					needsReviewConceptIds: []
				}}
				mastery={[]}
				leaderboard={[]}
				mistakeQueue={[]}
				onReopenMistake={onReopenMistake}
			/>
		)
		expect(
			freshMount.container.querySelector(
				'[data-slot="mistake-repair-undo-banner"]'
			)
		).toBeNull()
	})

	it("renders passed state for past custom exams and shows inline validation error when submitting empty exam title", async () => {
		const onSaveCustomExam = vi.fn()
		const view = render(
			<AhademyI18nProvider initialLocale="vi">
				<HomeExamCountdown
					locale="vi"
					countdown={{
						kind: "custom_exam",
						title: "Thi Giữa kỳ I",
						examDate: "2026-10-01",
						daysRemaining: 0,
						isPast: true,
						gradeOrTrack: "grade_10",
						hasNationalDefault: false
					}}
					onSaveCustomExam={onSaveCustomExam}
				/>
			</AhademyI18nProvider>
		)

		expect(
			view.container.querySelector('[data-slot="home-countdown-days"]')
				?.textContent
		).toContain("Đã diễn ra")

		const editTrigger = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="home-countdown-edit-trigger"]'
		)
		expect(editTrigger).toBeTruthy()
		if (editTrigger !== null) {
			fireEvent.click(editTrigger)
		}
		const nameInput = document.querySelector<HTMLInputElement>(
			'[data-slot="home-countdown-name-input"]'
		)
		expect(nameInput).toBeTruthy()
		if (nameInput !== null) {
			fireEvent.change(nameInput, { target: { value: "   " } })
		}
		const saveBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="home-countdown-save-btn"]'
		)
		expect(saveBtn).toBeTruthy()
		if (saveBtn !== null) {
			fireEvent.click(saveBtn)
		}
		expect(onSaveCustomExam).not.toHaveBeenCalled()
		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="home-countdown-validation-error"]')
			).toBeTruthy()
		})
	})

	it("renders leaderboard table without nested Card wrappers when exam scores exist", () => {
		const view = render(
			<StudentProgressDashboard
				summary={{
					userId: UserId.makeUnsafe("u-1"),
					completedExamCount: 1,
					averageScore: 8.8,
					masteredConceptCount: 2,
					needsReviewConceptIds: []
				}}
				mastery={[]}
				leaderboard={[
					{
						examId: ExamId.makeUnsafe("exam-1"),
						userId: UserId.makeUnsafe("u-1"),
						rank: 1,
						bestScore: 8.8,
						durationSecondsUsed: 1500
					}
				]}
			/>
		)
		expect(view.container.querySelector('[data-slot="table"]')).toBeTruthy()
		expect(view.container.querySelector('[data-slot="card"]')).toBeNull()
	})
})
