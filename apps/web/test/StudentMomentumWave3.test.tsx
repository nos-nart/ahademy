// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	ConceptId,
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	ExamId,
	isGuestAcademicProfile,
	StudioCustomFlashcard,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { ByokHomeworkSolverDrawer } from "../src/ByokHomeworkSolverDrawer"
import { CommunityForum } from "../src/CommunityForum"
import { UserSettingsScreen } from "../src/domains/identity/UserSettingsScreen"
import {
	EMPTY_PROGRESS_VIEW_DATA,
	loadStudentProgressFromStorage,
	STUDENT_PROGRESS_STORAGE_KEY,
	studentProgressAtom,
	studioCustomFlashcardsAtom,
	upsertStudioCustomFlashcardInAtoms
} from "../src/domains/progress/atoms"
import * as rpcClient from "../src/shared/rpc-client"
import {
	runUserSessionResetHooks,
	storageServiceImplementation
} from "../src/shared/storage-service-live"
import { StudentProgressDashboard } from "../src/StudentProgressDashboard"

afterEach(() => {
	cleanup()
})

describe("Wave 3 Connected Student Momentum, Plain Copy, and Friendly Tutor", () => {
	it("orders /progress repair-first with UiProgress bars, human durations, and collapsed avatar studio", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const onOpenStudio = vi.fn()
		const view = render(
			<StudentProgressDashboard
				summary={{
					userId: UserId.makeUnsafe("user-minh-an"),
					completedExamCount: 2,
					averageScore: 8.5,
					masteredConceptCount: 1,
					needsReviewConceptIds: [pack.conceptId]
				}}
				mastery={[
					{
						userId: UserId.makeUnsafe("user-minh-an"),
						conceptId: pack.conceptId,
						attemptsCount: 4,
						correctCount: 3,
						lastFailedNodeId: undefined,
						updatedAtEpochMs: Date.now()
					}
				]}
				leaderboard={[
					{
						examId: ExamId.makeUnsafe("exam-1"),
						userId: UserId.makeUnsafe("user-minh-an"),
						rank: 1,
						bestScore: 9.2,
						durationSecondsUsed: 2430
					}
				]}
				spacedReviews={[
					{
						cardId: "card-1",
						conceptId: pack.conceptId,
						conceptTitle: pack.title,
						subject: pack.subject,
						intervalDays: 1,
						repetitions: 1,
						lapses: 0,
						easeFactor: 2.5,
						dueAtEpochMs: Date.now() - 10_000,
						lastReviewedAtEpochMs: Date.now() - 86_400_000
					}
				]}
				conceptCatalog={[pack]}
				onOpenSpacedReviewStudio={onOpenStudio}
			/>
		)

		const html = view.container.innerHTML
		expect(html.indexOf('data-slot="mistake-repair-brief-card"')).toBeLessThan(
			html.indexOf('data-slot="avatar-dressing-studio"')
		)
		expect(html).toContain("40 phút 30 giây")
		expect(html).not.toContain("2430s")
		expect(
			view.container.querySelectorAll('[role="progressbar"]').length
		).toBeGreaterThanOrEqual(2)

		const disclosure = view.container.querySelector(
			'[data-slot="avatar-dressing-disclosure"]'
		)
		expect(disclosure?.hasAttribute("open")).toBe(false)

		const dueBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="open-due-spaced-review-btn"]'
		)
		expect(dueBtn).toBeTruthy()
		if (dueBtn !== null) {
			fireEvent.click(dueBtn)
			expect(onOpenStudio).toHaveBeenCalledWith(pack.conceptId)
		}
	})

	it("enforces read-only guest mode in CommunityForum and localizes thread category", () => {
		const onRequireLogin = vi.fn()
		const view = render(
			<CommunityForum
				isGuest={true}
				onRequireLogin={onRequireLogin}
				onReplyToThread={vi.fn()}
				communityAnalogies={[]}
				topExplainers={[]}
				threads={[
					{
						thread: {
							threadId: ThreadId.makeUnsafe("thread-1"),
							authorId: UserId.makeUnsafe("user-hoc-sinh"),
							category: "concept_question",
							title: "Làm sao nhớ định luật bảo toàn mol?",
							bodyMarkdown: "Em hay nhầm hệ số cân bằng.",
							replyCount: 0,
							isHidden: false,
							createdAtEpochMs: Date.now()
						},
						replies: []
					}
				]}
			/>
		)

		expect(view.container.textContent).toContain("Câu hỏi bài học")
		expect(view.container.textContent).not.toContain("concept_question")
		expect(view.container.querySelectorAll("textarea").length).toBe(0)
		expect(
			view.container.querySelector('[data-slot="community-guest-reply-gate"]')
		).toBeTruthy()
	})

	it("requires ConfirmAlertDialog before signing out in UserSettingsScreen and removes duplicate grade fields", () => {
		const profile = {
			...createDefaultUserAcademicProfile(UserId.makeUnsafe("user-student-1")),
			displayName: "Nguyễn Minh An",
			email: "an@school.edu.vn",
			onboardingCompleted: true
		}
		const onSignOut = vi.fn()
		const view = render(
			<UserSettingsScreen
				locale="vi"
				theme="light"
				profile={profile}
				onSaveAcademicProfile={vi.fn()}
				onSubmitTeacherVerification={vi.fn()}
				onSelectLocale={vi.fn()}
				onSelectTheme={vi.fn()}
				onOpenByokDrawer={vi.fn()}
				onSignOut={onSignOut}
			/>
		)

		expect(
			view.container.querySelector('[data-slot="profile-grade-select"]')
		).toBeNull()
		expect(
			view.container.querySelector('[data-slot="preferences-grade-select"]')
		).toBeTruthy()

		fireEvent.click(
			view.container.querySelector<HTMLButtonElement>(
				'[data-slot="settings-signout-button"]'
			)!
		)
		expect(onSignOut).not.toHaveBeenCalled()
		const confirmDialog = screen.getByRole("alertdialog")
		expect(confirmDialog).toBeTruthy()
		fireEvent.click(
			screen.getByRole("button", { name: "Xác nhận đăng xuất" })
		)
		expect(onSignOut).toHaveBeenCalledTimes(1)
	})

	it("shows inline 30s Gemini guide and clickable starter prompt chips in ByokHomeworkSolverDrawer", () => {
		const view = render(
			<ByokHomeworkSolverDrawer
				mode="page"
				conceptId={ConceptId.makeUnsafe("chem-10-mol-mass")}
			/>
		)

		expect(
			view.container.querySelector('[data-slot="tutor-free-gemini-guide"]')
		).toBeTruthy()
		const chips = view.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="tutor-starter-prompt-chip"]'
		)
		expect(chips.length).toBe(3)
		fireEvent.click(chips[0]!)
		const input = view.container.querySelector<HTMLTextAreaElement>(
			'[data-slot="byok-followup-input"]'
		)
		expect(input?.value.length ?? 0).toBeGreaterThan(0)
	})

	it("opens Avatar Dressing and XP Rules through Accordion, previews locked frames live without equipping, and renders all 8 progressive rank SVG frames", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const onUpdateAvatarDressing = vi.fn()
		const view = render(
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
				mistakeQueue={[]}
				conceptCatalog={[pack]}
				onUpdateAvatarDressing={onUpdateAvatarDressing}
			/>
		)

		const dressingTrigger = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="toggle-avatar-dressing-btn"]'
		)
		const xpTrigger = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="toggle-xp-rules-btn"]'
		)
		expect(dressingTrigger?.getAttribute("aria-expanded")).toBe("false")
		expect(xpTrigger?.getAttribute("aria-expanded")).toBe("false")

		fireEvent.click(dressingTrigger!)
		expect(dressingTrigger?.getAttribute("aria-expanded")).toBe("true")

		const frameButtons = view.container.querySelectorAll<HTMLButtonElement>(
			'[data-slot="avatar-frame-option"]'
		)
		expect(frameButtons.length).toBe(8)
		const frameSvgs = view.container.querySelectorAll(
			'[data-slot="avatar-dressing-studio"] [data-slot="avatar-frame-svg"]'
		)
		expect(frameSvgs.length).toBeGreaterThanOrEqual(9)

		const wreathFrameIds = [
			"rank-bronze",
			"rank-silver",
			"rank-gold",
			"rank-platinum",
			"rank-diamond",
			"rank-master",
			"verified-educator-seal"
		] as const
		for (const frameId of wreathFrameIds) {
			const svg = view.container.querySelector(
				`[data-slot="avatar-frame-option"][data-frame-id="${frameId}"] [data-slot="avatar-frame-svg"]`
			)
			expect(svg).not.toBeNull()
			const layers = svg!.querySelectorAll(
				'[data-slot="wreath-layer"], [data-slot="wreath-outer"], [data-slot="wreath-inner"]'
			)
			expect(layers.length).toBeGreaterThanOrEqual(1)
			for (const layer of layers) {
				const leaves = Array.from(
					layer.querySelectorAll('[data-slot="wreath-leaf-pair"]')
				).map((el) => ({
					angle: Number(el.getAttribute("data-angle")),
					length: Number(el.getAttribute("data-length")),
					width: Number(el.getAttribute("data-width"))
				}))
				expect(leaves.length).toBeGreaterThanOrEqual(3)
				leaves.sort((a, b) => a.angle - b.angle)
				for (let i = 1; i < leaves.length; i++) {
					expect(leaves[i]!.length).toBeLessThan(leaves[i - 1]!.length)
					expect(leaves[i]!.width).toBeLessThan(leaves[i - 1]!.width)
				}
			}
		}

		const platinumMarkup =
			view.container.querySelector(
				'[data-slot="avatar-frame-option"][data-frame-id="rank-platinum"] [data-slot="avatar-frame-svg"]'
			)?.innerHTML ?? ""
		expect(platinumMarkup).not.toMatch(/2DD4BF|0F766E|042F2E|CCFBF1|14B8A6/i)

		const diamondMarkup =
			view.container.querySelector(
				'[data-slot="avatar-frame-option"][data-frame-id="rank-diamond"] [data-slot="avatar-frame-svg"]'
			)?.innerHTML ?? ""
		expect(diamondMarkup).not.toMatch(/0F172A|1E3A8A/i)

		const ironMarkup =
			view.container.querySelector(
				'[data-slot="avatar-frame-option"][data-frame-id="rank-iron"] [data-slot="avatar-frame-svg"]'
			)?.innerHTML ?? ""
		expect(ironMarkup).not.toMatch(/E2E8F0/i)

		// Click locked Gold Rank frame -> live stage previews it without equipping
		const lockedGoldBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="avatar-frame-option"][data-frame-id="rank-gold"]'
		)
		expect(lockedGoldBtn?.getAttribute("data-unlocked")).toBe("false")
		expect(lockedGoldBtn?.getAttribute("data-rank-tier")).toBe("IV")
		fireEvent.click(lockedGoldBtn!)
		expect(onUpdateAvatarDressing).not.toHaveBeenCalled()
		expect(
			view.container.querySelector('[data-slot="avatar-preview-lock-notice"]')
		).toBeTruthy()
		expect(
			view.container
				.querySelector(
					'[data-slot="avatar-dressing-live-stage"] [data-slot="dressed-avatar"]'
				)
				?.getAttribute("data-frame-id")
		).toBe("rank-gold")

		// Reset preview returns live stage to equipped Iron Rank frame
		const resetBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="avatar-reset-preview-btn"]'
		)
		fireEvent.click(resetBtn!)
		expect(
			view.container.querySelector('[data-slot="avatar-preview-lock-notice"]')
		).toBeNull()
		expect(
			view.container
				.querySelector(
					'[data-slot="avatar-dressing-live-stage"] [data-slot="dressed-avatar"]'
				)
				?.getAttribute("data-frame-id")
		).toBe("rank-iron")

		// Clicking an unlocked accessory equips immediately
		const noneAccessoryBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="avatar-accessory-option"][data-accessory-id="none"]'
		)
		fireEvent.click(noneAccessoryBtn!)
		expect(onUpdateAvatarDressing).toHaveBeenCalledWith({
			avatarAccessoryId: "none"
		})

		// Opening XP Rules accordion expands independently
		fireEvent.click(xpTrigger!)
		expect(xpTrigger?.getAttribute("aria-expanded")).toBe("true")
		expect(dressingTrigger?.getAttribute("aria-expanded")).toBe("true")
	})

	it("renders mark-mistake-repaired-btn only when onMarkMistakeRepaired callback is provided", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const commonProps = {
			summary: {
				userId: UserId.makeUnsafe("user-repair-vis"),
				completedExamCount: 0,
				averageScore: 0,
				masteredConceptCount: 0,
				needsReviewConceptIds: [pack.conceptId]
			},
			mastery: [],
			leaderboard: [],
			mistakeQueue: [
				{
					mistakeId: "m-vis-1",
					conceptId: pack.conceptId,
					conceptTitle: pack.title,
					subject: pack.subject,
					source: "practice_exercise" as const,
					promptSummary: "Cân bằng",
					repairHintMarkdown: "Gợi ý",
					failureCount: 1,
					status: "needs_repair" as const,
					lastFailedAtEpochMs: 1_700_000_000_000
				}
			],
			spacedReviews: [],
			conceptCatalog: HIGH_SCHOOL_SEED_PACKS
		}

		const withoutCallback = render(<StudentProgressDashboard {...commonProps} />)
		expect(
			withoutCallback.container.querySelector('[data-slot="mark-mistake-repaired-btn"]')
		).toBeNull()
		cleanup()

		const onMark = vi.fn()
		const withCallback = render(
			<StudentProgressDashboard
				{...commonProps}
				onMarkMistakeRepaired={onMark}
			/>
		)
		const btn = withCallback.container.querySelector<HTMLButtonElement>(
			'[data-slot="mark-mistake-repaired-btn"]'
		)
		expect(btn).not.toBeNull()
		fireEvent.click(btn!)
		expect(onMark).toHaveBeenCalledWith("m-vis-1")
	})

	it("isolates guest progress storage from tampered elevation, blocks mismatched Studio RPC dispatch, and resets progress atoms on session reset hook", () => {
		const tamperedGuest = {
			...createEmptyLearningLoopState(UserId.makeUnsafe("guest")),
			profile: {
				...createDefaultUserAcademicProfile(UserId.makeUnsafe("guest")),
				authStatus: "authenticated" as const,
				accountRole: "admin" as const,
				teacherVerificationStatus: "verified" as const
			}
		}
		const getItemSpy = vi
			.spyOn(storageServiceImplementation, "getItem")
			.mockImplementation((key) =>
				key === STUDENT_PROGRESS_STORAGE_KEY ? JSON.stringify(tamperedGuest) : null
			)
		const removeItemSpy = vi
			.spyOn(storageServiceImplementation, "removeItem")
			.mockImplementation(() => {})
		const dispatchSpy = vi
			.spyOn(rpcClient, "dispatchAhademyRpc")
			.mockImplementation(() => {})
		try {
			const loaded = loadStudentProgressFromStorage()
			expect(isGuestAcademicProfile(loaded.profile)).toBe(true)
			expect(loaded.profile?.accountRole).toBe("student")
			expect(loaded.profile?.teacherVerificationStatus).toBe("none")
			expect(loaded.profile?.authStatus).toBe("guest")

			const registry = AtomRegistry.make()
			registry.set(studentProgressAtom, AsyncResult.success({
				...EMPTY_PROGRESS_VIEW_DATA,
				profile: undefined
			}))
			upsertStudioCustomFlashcardInAtoms(
				registry,
				StudioCustomFlashcard.make({
					cardId: "card-spoof-1",
					userId: UserId.makeUnsafe("spoofed-signed-user"),
					conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
					category: "formula",
					frontMarkdown: "$n = m/M$",
					backMarkdown: "Mol mass",
					createdAtEpochMs: 1_700_000_000_000
				})
			)
			expect(dispatchSpy).not.toHaveBeenCalled()
			expect(registry.get(studioCustomFlashcardsAtom)).toHaveLength(1)

			// Mismatched userId must also block RPC dispatch
			registry.set(studentProgressAtom, AsyncResult.success({
				...EMPTY_PROGRESS_VIEW_DATA,
				profile: {
					...createDefaultUserAcademicProfile(UserId.makeUnsafe("user-alice")),
					authStatus: "authenticated"
				}
			}))
			upsertStudioCustomFlashcardInAtoms(
				registry,
				StudioCustomFlashcard.make({
					cardId: "card-spoof-2",
					userId: UserId.makeUnsafe("user-bob"),
					conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
					category: "formula",
					frontMarkdown: "$PV = nRT$",
					backMarkdown: "Ideal gas",
					createdAtEpochMs: 1_700_000_000_001
				})
			)
			expect(dispatchSpy).not.toHaveBeenCalled()

			runUserSessionResetHooks(registry)
			expect(registry.get(studioCustomFlashcardsAtom)).toEqual([])
			expect(removeItemSpy).toHaveBeenCalledWith(STUDENT_PROGRESS_STORAGE_KEY)
		} finally {
			getItemSpy.mockRestore()
			removeItemSpy.mockRestore()
			dispatchSpy.mockRestore()
		}
	})
})
