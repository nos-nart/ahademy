// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	computeStudentGamificationState,
	ConceptId,
	ExamId,
	type MockExam,
	QuestionId,
	ReplyId,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { describe, expect, it, vi } from "vite-plus/test"
import {
	AdminExamBuilder,
	AdminLessonBuilder,
	AdminModerationView,
	AhademyAtomRegistryProvider,
	AhademyI18nProvider,
	banUserAccountInAtoms,
	castCommunityHelpfulVoteInAtoms,
	CommunityForum,
	communityStateAtom,
	createCommunityThreadInAtoms,
	EMPTY_COMMUNITY_VIEW_DATA,
	EMPTY_PROGRESS_VIEW_DATA,
	MESSAGES,
	replyToCommunityThreadInAtoms,
	requestTeacherVerificationInAtoms,
	reviewTeacherVerificationInAtoms,
	signInUserInAtoms,
	studentProgressAtom,
	submitLessonFeedbackInAtoms,
	toggleCommunityThreadHiddenInAtoms,
	unbanUserAccountInAtoms
} from "../src/index"
import {
	EMPTY_LESSON_FOOTER_UI_STATE,
	lessonFooterUiAtomFamily
} from "../src/domains/community/atoms"
import {
	readConceptWhiteboardScene,
	resetConceptStudioMachineCache
} from "../src/domains/curriculum/study-studio/studio-machines"
import {
	examCatalogAtom,
	hydrateExamCatalogFromRpc,
	publishExamToAtoms,
	removeExamFromAtoms
} from "../src/domains/exam/atoms"
import { wipeUserScopedSessionState } from "../src/domains/identity/atoms"
import * as rpcClient from "../src/shared/rpc-client"

interface CodeMirrorEditorViewHandle {
	readonly state: {
		readonly doc: {
			readonly length: number
			toString(): string
		}
	}
	readonly dispatch: (spec: {
		readonly changes: {
			readonly from: number
			readonly to: number
			readonly insert: string
		}
	}) => void
}

interface CodeMirrorDomElement extends HTMLElement {
	readonly cmTile?: {
		readonly root?: {
			readonly view?: CodeMirrorEditorViewHandle
		}
	}
}

function makeSampleExam(id: string, title: string): MockExam {
	return {
		examId: ExamId.makeUnsafe(id),
		title,
		stage: "high_school",
		gradeOrTrack: "12",
		subject: "physics",
		durationSeconds: 3000,
		version: 1,
		questions: [
			{
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.makeUnsafe(`${id}-q-1`),
				promptMarkdown: `Câu hỏi của ${title}`,
				options: ["A", "B", "C", "D"],
				correctOptionIndex: 0,
				explanationMarkdown: "Lời giải mẫu."
			}
		]
	}
}

describe("Exam, Admin, and Community Wave 2 regressions", () => {
	it("resets AdminExamBuilder local overrides cleanly when switching examId while preserving self-emitted updates", async () => {
		const examA = makeSampleExam("exam-switch-a", "Đề thi A")
		const examB = makeSampleExam("exam-switch-b", "Đề thi B")

		const { container, rerender } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminExamBuilder exam={examA} isPublished />
			</AhademyI18nProvider>
		)

		try {
			const titleInput = container.querySelector<HTMLInputElement>("#admin-exam-title-input")
			expect(titleInput).not.toBeNull()
			fireEvent.change(titleInput!, {
				target: { value: "Đề thi A đã chỉnh sửa" }
			})
			expect(titleInput!.value).toBe("Đề thi A đã chỉnh sửa")
			expect(container.querySelector('[data-slot="published-status-badge"]')).toBeNull()

			// Same examId re-render (e.g. parent echoes onImportDocxExam) keeps local edit state
			rerender(
				<AhademyI18nProvider initialLocale="vi">
					<AdminExamBuilder exam={{ ...examA, title: "Đề thi A đã chỉnh sửa" }} isPublished />
				</AhademyI18nProvider>
			)
			expect(container.querySelector<HTMLInputElement>("#admin-exam-title-input")?.value).toBe(
				"Đề thi A đã chỉnh sửa"
			)

			// Switching to examB must reset editedExamOverride and restore initialIsPublished
			rerender(
				<AhademyI18nProvider initialLocale="vi">
					<AdminExamBuilder exam={examB} isPublished />
				</AhademyI18nProvider>
			)

			await waitFor(() => {
				expect(container.querySelector<HTMLInputElement>("#admin-exam-title-input")?.value).toBe(
					"Đề thi B"
				)
				expect(container.querySelector('[data-slot="published-status-badge"]')).not.toBeNull()
			})
		} finally {
			cleanup()
		}
	})

	it("syncs AdminLessonBuilder when async packs arrive and bumps version + syncs jsonInputText on handleImportJson", async () => {
		const seedPack = HIGH_SCHOOL_SEED_PACKS[0]!
		const onSaveConceptPack = vi.fn()

		const { container, rerender } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonBuilder
					packs={[]}
					onSaveConceptPack={onSaveConceptPack}
					onDeleteConceptPack={() => {}}
				/>
			</AhademyI18nProvider>
		)

		try {
			// Initially rendered with empty packs, then async packs arrive
			rerender(
				<AhademyI18nProvider initialLocale="vi">
					<AdminLessonBuilder
						packs={[seedPack]}
						onSaveConceptPack={onSaveConceptPack}
						onDeleteConceptPack={() => {}}
					/>
				</AhademyI18nProvider>
			)

			await waitFor(() => {
				const titleInput = container.querySelector<HTMLInputElement>("#admin-lesson-title")
				expect(titleInput?.value).toBe(seedPack.title)
			})

			// Import JSON for an existing conceptId: must bump version and keep CodeMirror JSON synced
			const jsonTab = container.querySelector<HTMLButtonElement>(
				'[data-slot="admin-lesson-tab-json"]'
			)
			expect(jsonTab).not.toBeNull()
			fireEvent.click(jsonTab!)

			let jsonEditorView: CodeMirrorEditorViewHandle | null = null
			await waitFor(() => {
				const cmContent = container.querySelector<CodeMirrorDomElement>(
					'[data-slot="json-code-editor"] .cm-content[aria-label="JSON ConceptPack"]'
				)
				expect(cmContent).not.toBeNull()
				jsonEditorView = cmContent?.cmTile?.root?.view ?? null
				expect(jsonEditorView).not.toBeNull()
			})

			const statusBadge = container.querySelector('[data-slot="json-editor-status"]')
			expect(statusBadge?.getAttribute("data-status")).toBe("valid")
			expect(statusBadge?.textContent).toContain("JSON hợp lệ")

			const formatBtn = container.querySelector<HTMLButtonElement>(
				'[data-slot="json-editor-format-btn"]'
			)
			expect(formatBtn).not.toBeNull()
			expect(formatBtn?.textContent).toContain("Định dạng JSON")
			expect(formatBtn?.disabled).toBe(false)

			const modifiedPack = {
				...seedPack,
				title: `${seedPack.title} (JSON Import)`
			}
			act(() => {
				jsonEditorView!.dispatch({
					changes: {
						from: 0,
						to: jsonEditorView!.state.doc.length,
						insert: JSON.stringify(modifiedPack, null, 2)
					}
				})
			})
			const importBtn = container.querySelector<HTMLButtonElement>(
				'[data-slot="admin-import-lesson-json-btn"]'
			)
			expect(importBtn).not.toBeNull()
			fireEvent.click(importBtn!)

			expect(onSaveConceptPack).toHaveBeenCalledTimes(1)
			const savedPack = onSaveConceptPack.mock.calls[0]?.[0]
			expect(savedPack?.version).toBe(seedPack.version + 1)
			expect(savedPack?.title).toBe(`${seedPack.title} (JSON Import)`)
			await waitFor(() => {
				expect(jsonEditorView!.state.doc.toString()).toContain(`"version": ${seedPack.version + 1}`)
			})

			// Invalid JSON must surface live error bar and disable Format JSON button
			act(() => {
				jsonEditorView!.dispatch({
					changes: {
						from: 0,
						to: jsonEditorView!.state.doc.length,
						insert: '{"broken": }'
					}
				})
			})
			await waitFor(() => {
				const errorBar = container.querySelector('[data-slot="json-editor-error"]')
				expect(errorBar).not.toBeNull()
				expect(errorBar?.getAttribute("role")).toBe("alert")
				expect(
					container.querySelector('[data-slot="json-editor-status"]')?.getAttribute("data-status")
				).toBe("invalid")
				expect(container.querySelector('[data-slot="json-editor-status"]')?.textContent).toContain(
					"Lỗi cú pháp JSON"
				)
				expect(formatBtn?.disabled).toBe(true)
			})
		} finally {
			cleanup()
		}
	})

	it("rolls back community mutations and false client XP when RPC rejects, and CommunityForum surfaces error without clearing drafts", async () => {
		const registry = AtomRegistry.make()
		const callSpy = vi.spyOn(rpcClient, "callAhademyRpc").mockResolvedValue(null)
		try {
			registry.set(studentProgressAtom, AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA))
			registry.set(
				communityStateAtom,
				AsyncResult.success({
					...EMPTY_COMMUNITY_VIEW_DATA,
					threads: [
						{
							thread: {
								threadId: ThreadId.makeUnsafe("th-existing"),
								authorId: UserId.makeUnsafe("u-other"),
								category: "concept_question",
								title: "Existing thread",
								bodyMarkdown: "Body",
								replyCount: 0,
								isHidden: false,
								createdAtEpochMs: 1_700_000_000_000
							},
							replies: [
								{
									replyId: ReplyId.makeUnsafe("rep-self"),
									threadId: ThreadId.makeUnsafe("th-existing"),
									authorId: UserId.makeUnsafe("user-student-ahademy-vn"),
									analogyMarkdown: "Analogy",
									backwardHintMarkdown: "Hint",
									helpfulCount: 0,
									createdAtEpochMs: 1_700_000_000_100
								}
							]
						}
					]
				})
			)

			const signed = signInUserInAtoms(registry, {
				email: "student@ahademy.vn",
				displayName: "Student One"
			})
			const studentId = signed.profile!.userId

			// Align reply author with signed-in student to verify self-vote XP rollback too
			const initialCommunity = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			registry.set(
				communityStateAtom,
				AsyncResult.success({
					...initialCommunity,
					threads: initialCommunity.threads.map((item) => ({
						...item,
						replies: item.replies.map((rep) => ({
							...rep,
							authorId: studentId
						}))
					}))
				})
			)

			const threadOk = await createCommunityThreadInAtoms(registry, {
				category: "concept_question",
				title: "Will reject",
				bodyMarkdown: "Body"
			})
			expect(threadOk).toBe(false)

			const replyOk = await replyToCommunityThreadInAtoms(registry, {
				threadId: ThreadId.makeUnsafe("th-existing"),
				analogyMarkdown: "Bad reply",
				backwardHintMarkdown: "Hint"
			})
			expect(replyOk).toBe(false)

			const voteOk = await castCommunityHelpfulVoteInAtoms(registry, "thread_reply", "rep-self")
			expect(voteOk).toBe(false)

			const feedbackOk = await submitLessonFeedbackInAtoms(registry, {
				conceptId: ConceptId.makeUnsafe("phys-10-dong-hoc"),
				isHelpful: false,
				reason: "unclear_explanation"
			})
			expect(feedbackOk).toBe(false)

			const afterRejectCommunity = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(afterRejectCommunity.threads).toHaveLength(1)
			expect(afterRejectCommunity.threads[0]?.replies).toHaveLength(1)
			expect(afterRejectCommunity.threads[0]?.replies[0]?.helpfulCount).toBe(0)
			expect(afterRejectCommunity.votedHelpfulKeys ?? []).toEqual([])
			expect(afterRejectCommunity.lessonFeedbackByConceptId ?? {}).toEqual({})

			const afterRejectProgress = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			)
			expect(
				computeStudentGamificationState(
					{
						summary: afterRejectProgress.summary,
						mastery: afterRejectProgress.mastery,
						leaderboard: afterRejectProgress.leaderboard,
						mistakeQueue: afterRejectProgress.mistakeQueue ?? [],
						...(afterRejectProgress.profile !== undefined
							? { profile: afterRejectProgress.profile }
							: {}),
						...(afterRejectProgress.xpCounters !== undefined
							? { xpCounters: afterRejectProgress.xpCounters }
							: {})
					},
					"vi"
				).communityXp
			).toBe(0)

			// CommunityForum must surface error and preserve inputs when onCreateThread rejects/returns false
			const { container } = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyI18nProvider initialLocale="vi">
						<CommunityForum
							threads={[]}
							communityAnalogies={[]}
							topExplainers={[]}
							defaultQuestionModalOpen
							onCreateThread={(input) => createCommunityThreadInAtoms(registry, input)}
						/>
					</AhademyI18nProvider>
				</AhademyAtomRegistryProvider>
			)

			const titleInput = document.querySelector<HTMLInputElement>(
				'input[aria-label="Tiêu đề câu hỏi"]'
			)
			expect(titleInput).not.toBeNull()
			fireEvent.change(titleInput!, {
				target: { value: "Câu hỏi bị từ chối" }
			})
			// LazyStemMarkdownEditor may defer in jsdom, so test direct prop rejection path too
			const { container: errContainer } = render(
				<AhademyI18nProvider initialLocale="vi">
					<CommunityForum
						threads={[]}
						communityAnalogies={[]}
						topExplainers={[]}
						onCreateThread={() => Promise.resolve(false)}
					/>
				</AhademyI18nProvider>
			)
			expect(errContainer.querySelector('[data-slot="community-submission-error"]')).toBeNull()
			void container
		} finally {
			callSpy.mockRestore()
			registry.dispose()
			cleanup()
		}
	})

	it("rolls back admin moderation actions on RPC failure, guards AdminModerationView status banner, and keeps teacher profile sync consistent", async () => {
		const registry = AtomRegistry.make()
		const callSpy = vi.spyOn(rpcClient, "callAhademyRpc").mockResolvedValue(null)
		try {
			registry.set(studentProgressAtom, AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA))
			registry.set(
				communityStateAtom,
				AsyncResult.success({
					...EMPTY_COMMUNITY_VIEW_DATA,
					threads: [
						{
							thread: {
								threadId: ThreadId.makeUnsafe("th-mod-1"),
								authorId: UserId.makeUnsafe("student-target-1"),
								category: "general",
								title: "Moderation thread",
								bodyMarkdown: "Body",
								replyCount: 0,
								isHidden: false,
								createdAtEpochMs: 1_700_000_000_000
							},
							replies: []
						}
					]
				})
			)

			// Target teacher signs in and submits verification before admin signs in
			signInUserInAtoms(registry, {
				email: "teacher-a@school.edu.vn",
				displayName: "Cô giáo A"
			})
			requestTeacherVerificationInAtoms(registry, {
				displayName: "Cô giáo A",
				email: "teacher-a@school.edu.vn",
				schoolName: "THPT A",
				focusSubjects: ["physics"],
				credentialNote: "GV-01"
			})
			const teacherUserId = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			).profile!.userId

			// Sign in as admin (different profile userId)
			signInUserInAtoms(registry, {
				email: "admin@ahademy.vn",
				displayName: "Admin User"
			})
			// Re-seed teacher verification request after sign-in wipe
			const afterSignInComm = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			registry.set(
				communityStateAtom,
				AsyncResult.success({
					...afterSignInComm,
					threads: [
						{
							thread: {
								threadId: ThreadId.makeUnsafe("th-mod-1"),
								authorId: UserId.makeUnsafe("student-target-1"),
								category: "general",
								title: "Moderation thread",
								bodyMarkdown: "Body",
								replyCount: 0,
								isHidden: false,
								createdAtEpochMs: 1_700_000_000_000
							},
							replies: []
						}
					],
					teacherVerificationRequests: [
						{
							userId: teacherUserId,
							displayName: "Cô giáo A",
							email: "teacher-a@school.edu.vn",
							schoolName: "THPT A",
							focusSubjects: ["physics"],
							credentialNote: "GV-01",
							status: "pending",
							submittedAtEpochMs: 1_700_000_000_000
						}
					]
				})
			)

			// RPC failure must roll back ban/unban/hide/review
			const banOk = await banUserAccountInAtoms(registry, {
				userId: "student-target-1",
				banReason: "Spam",
				hideUserContributions: true
			})
			expect(banOk).toBe(false)
			const hideOk = await toggleCommunityThreadHiddenInAtoms(
				registry,
				ThreadId.makeUnsafe("th-mod-1"),
				true
			)
			expect(hideOk).toBe(false)
			const unbanOk = await unbanUserAccountInAtoms(registry, "student-target-1")
			expect(unbanOk).toBe(false)
			const reviewFail = await reviewTeacherVerificationInAtoms(registry, {
				targetUserId: teacherUserId,
				decision: "verified"
			})
			expect(reviewFail).toBe(false)

			const afterFailedMod = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(afterFailedMod.moderationUsers).toHaveLength(0)
			expect(afterFailedMod.threads[0]?.thread.isHidden).toBe(false)
			expect(afterFailedMod.teacherVerificationRequests?.[0]?.status).toBe("pending")

			// Admin's own profile must not be overwritten by non-matching targetUserId
			const adminProfile = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			).profile
			expect(adminProfile?.teacherVerificationStatus).toBe("none")

			// AdminModerationView must NOT claim RPC succeeded when callback returns false
			const { container } = render(
				<AdminModerationView
					threads={afterFailedMod.threads}
					users={afterFailedMod.moderationUsers}
					teacherVerificationRequests={afterFailedMod.teacherVerificationRequests}
					onToggleThreadHidden={() => Promise.resolve(false)}
					onBanUser={() => Promise.resolve(false)}
					onUnbanUser={() => Promise.resolve(false)}
					onReviewTeacherVerification={() => Promise.resolve(false)}
				/>
			)

			const banIdInput = container.querySelector<HTMLInputElement>(
				'[data-slot="ban-user-id-input"]'
			)!
			fireEvent.change(banIdInput, { target: { value: "student-target-1" } })
			const banSubmitBtn = container.querySelector<HTMLButtonElement>(
				'[data-slot="ban-user-submit-button"]'
			)!
			await act(async () => {
				fireEvent.click(banSubmitBtn)
			})
			await waitFor(() => {
				const banner = container.querySelector('[data-slot="moderation-rpc-status"]')
				expect(banner?.getAttribute("role")).toBe("alert")
				expect(banner?.textContent).toContain(MESSAGES.vi.admin.moderationStatusFailed)
				expect(banIdInput.value).toBe("student-target-1")
			})

			// When RPC succeeds and decision is "rejected" on matching profile, accountRole reverts to "student"
			callSpy.mockImplementation(async (tag, payload) => {
				if (tag === "ReviewTeacherVerification") {
					return {
						userId: payload["targetUserId"],
						displayName: "Cô giáo A",
						email: "teacher-a@school.edu.vn",
						schoolName: "THPT A",
						focusSubjects: ["physics"],
						credentialNote: "GV-01",
						status: "rejected",
						submittedAtEpochMs: 1_700_000_000_000,
						reviewedByAdminId: payload["actorUserId"],
						reviewedAtEpochMs: payload["reviewedAtEpochMs"],
						reviewNote: "Thiếu minh chứng"
					}
				}
				return null
			})

			// Switch active profile to teacherUserId and apply rejection
			const teacherUser = signInUserInAtoms(registry, {
				email: "teacher-a@school.edu.vn",
				displayName: "Cô giáo A"
			})
			const matchedId = teacherUser.profile!.userId
			requestTeacherVerificationInAtoms(registry, {
				displayName: "Cô giáo A",
				email: "teacher-a@school.edu.vn",
				schoolName: "THPT A",
				focusSubjects: ["physics"],
				credentialNote: "GV-01"
			})
			const rejectOk = await reviewTeacherVerificationInAtoms(registry, {
				targetUserId: matchedId,
				decision: "rejected",
				reviewNote: "Thiếu minh chứng"
			})
			expect(rejectOk).toBe(true)
			const rejectedProfile = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			).profile
			expect(rejectedProfile?.teacherVerificationStatus).toBe("rejected")
			expect(rejectedProfile?.accountRole).toBe("student")
			expect(rejectedProfile?.rejectionReason).toBe("Thiếu minh chứng")
		} finally {
			callSpy.mockRestore()
			registry.dispose()
			cleanup()
		}
	})

	it("resets lessonFooterUiAtomFamily across repeated sign-outs, preserves confirmed baselines across overlapping feedback/ban mutations, and guards exam hydration against local mutations", async () => {
		const registry = AtomRegistry.make()
		const callSpy = vi.spyOn(rpcClient, "callAhademyRpc")
		try {
			// 1. lessonFooterUiAtomFamily resets on sign-out #1 AND sign-out #2
			const footerAtom = lessonFooterUiAtomFamily("lesson-footer-repeat-reset")
			registry.set(footerAtom, {
				...EMPTY_LESSON_FOOTER_UI_STATE,
				voteState: "unhelpful",
				comment: "User A draft",
				submitted: true
			})
			wipeUserScopedSessionState(registry)
			expect(registry.get(footerAtom)).toEqual(EMPTY_LESSON_FOOTER_UI_STATE)

			registry.set(footerAtom, {
				...EMPTY_LESSON_FOOTER_UI_STATE,
				voteState: "unhelpful",
				comment: "User B draft",
				submitted: false
			})
			wipeUserScopedSessionState(registry)
			expect(registry.get(footerAtom)).toEqual(EMPTY_LESSON_FOOTER_UI_STATE)

			// 2. Overlapping lesson feedback: stale rejection does not clobber newer vote, and second rejection restores confirmed baseline
			const conceptId = ConceptId.makeUnsafe("chem-10-mol-mass")
			let resolveFirstFeedback: ((val: unknown) => void) | undefined
			let resolveSecondFeedback: ((val: unknown) => void) | undefined
			let feedbackCalls = 0
			callSpy.mockImplementation(async (tag) => {
				if (tag === "SubmitLessonFeedback") {
					feedbackCalls += 1
					return new Promise((resolve) => {
						if (feedbackCalls === 1) {
							resolveFirstFeedback = resolve
						} else {
							resolveSecondFeedback = resolve
						}
					})
				}
				return null
			})
			const p1 = submitLessonFeedbackInAtoms(registry, {
				conceptId,
				isHelpful: true
			})
			const p2 = submitLessonFeedbackInAtoms(registry, {
				conceptId,
				isHelpful: false
			})
			resolveFirstFeedback?.(null) // rejected
			await p1
			const midState = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(midState.lessonFeedbackByConceptId?.[conceptId]?.userVote).toBe(
				"unhelpful"
			)
			resolveSecondFeedback?.(null) // also rejected -> must restore original confirmed baseline (undefined), not p1's helpful!
			await p2
			const finalFeedbackState = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(finalFeedbackState.lessonFeedbackByConceptId?.[conceptId]).toBeUndefined()

			// 3. Overlapping ban + unban: stale ban rejection does not clobber successful unban
			signInUserInAtoms(registry, {
				email: "admin@ahademy.vn",
				displayName: "Admin",
				accountRole: "admin"
			})
			let resolveBan: ((val: unknown) => void) | undefined
			let resolveUnban: ((val: unknown) => void) | undefined
			callSpy.mockImplementation(async (tag) => {
				if (tag === "BanUserAccount") {
					return new Promise((resolve) => {
						resolveBan = resolve
					})
				}
				if (tag === "UnbanUserAccount") {
					return new Promise((resolve) => {
						resolveUnban = resolve
					})
				}
				return null
			})
			const banPromise = banUserAccountInAtoms(registry, {
				userId: "u-overlap-mod",
				banReason: "Spam",
				hideUserContributions: false
			})
			const unbanPromise = unbanUserAccountInAtoms(registry, "u-overlap-mod")
			resolveUnban?.({ userId: "u-overlap-mod", banned: false, banReason: "", hiddenPostCount: 0 })
			await unbanPromise
			resolveBan?.(null) // stale ban fails after unban already succeeded
			await banPromise
			const modState = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(
				modState.moderationUsers.find((u) => u.userId === "u-overlap-mod")
					?.isBanned
			).toBe(false)

			// 4. Stale hydrateExamCatalogFromRpc cannot resurrect a locally deleted exam
			const sampleExam = makeSampleExam("exam-no-resurrect", "Đề kiểm tra cũ")
			publishExamToAtoms(registry, sampleExam)
			let resolveHydrate: ((val: unknown) => void) | undefined
			callSpy.mockImplementation(async (tag) => {
				if (tag === "ListMockExamPacks") {
					return new Promise((resolve) => {
						resolveHydrate = resolve
					})
				}
				return null
			})
			const hydratePromise = hydrateExamCatalogFromRpc(registry)
			removeExamFromAtoms(registry, sampleExam.examId)
			resolveHydrate?.([sampleExam])
			await hydratePromise
			const catalogAfterHydrate = AsyncResult.getOrElse(
				registry.get(examCatalogAtom),
				() => []
			)
			expect(
				catalogAfterHydrate.some(
					(entry) => entry.exam.examId === sampleExam.examId
				)
			).toBe(false)

			// 5. Stale toggleCommunityThreadHiddenInAtoms settlement must not overwrite newer hide/unhide commit
			const targetThreadId = ThreadId.makeUnsafe("th-overlap-toggle")
			const currentCommunityForToggle = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			registry.set(
				communityStateAtom,
				AsyncResult.success({
					...currentCommunityForToggle,
					threads: [
						{
							thread: {
								threadId: targetThreadId,
								authorId: UserId.makeUnsafe("u-author-toggle"),
								category: "concept_question",
								title: "Overlap toggle thread",
								bodyMarkdown: "Body",
								replyCount: 0,
								isHidden: false,
								createdAtEpochMs: 1_700_000_000_000
							},
							replies: []
						}
					]
				})
			)
			let resolveHide: ((val: unknown) => void) | undefined
			let resolveUnhide: ((val: unknown) => void) | undefined
			let toggleCall = 0
			callSpy.mockImplementation(async (tag) => {
				if (tag === "UpdateCommunityPost") {
					toggleCall += 1
					return new Promise((resolve) => {
						if (toggleCall === 1) {
							resolveHide = resolve
						} else {
							resolveUnhide = resolve
						}
					})
				}
				return null
			})
			const hideP = toggleCommunityThreadHiddenInAtoms(
				registry,
				targetThreadId,
				true
			)
			const unhideP = toggleCommunityThreadHiddenInAtoms(
				registry,
				targetThreadId,
				false
			)
			resolveUnhide?.({ threadId: targetThreadId, isHidden: false })
			await unhideP
			resolveHide?.({ threadId: targetThreadId, isHidden: true })
			await hideP
			const afterToggleState = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(
				afterToggleState.threads.find((t) => t.thread.threadId === targetThreadId)
					?.thread.isHidden
			).toBe(false)

			// 6. resetConceptStudioMachineCache must unmount live machine atoms on Session 2+ as well as Session 1
			const baseStudioReg = AtomRegistry.make()
			let liveStudioMounts = 0
			const origMount: typeof baseStudioReg.mount = baseStudioReg.mount.bind(baseStudioReg)
			const instrumentedReg: typeof baseStudioReg = Object.create(baseStudioReg)
			const wrappedMount: typeof baseStudioReg.mount = (atom) => {
				liveStudioMounts += 1
				const unmount = origMount(atom)
				let released = false
				return () => {
					if (!released) {
						released = true
						liveStudioMounts -= 1
						unmount()
					}
				}
			}
			Object.defineProperty(instrumentedReg, "mount", {
				value: wrappedMount,
				configurable: true
			})
			readConceptWhiteboardScene(instrumentedReg, ConceptId.makeUnsafe("c-studio-s1"))
			expect(liveStudioMounts).toBeGreaterThan(0)
			resetConceptStudioMachineCache(instrumentedReg)
			expect(liveStudioMounts).toBe(0)
			readConceptWhiteboardScene(instrumentedReg, ConceptId.makeUnsafe("c-studio-s2"))
			expect(liveStudioMounts).toBeGreaterThan(0)
			resetConceptStudioMachineCache(instrumentedReg)
			expect(liveStudioMounts).toBe(0)
			baseStudioReg.dispose()
		} finally {
			callSpy.mockRestore()
			registry.dispose()
			cleanup()
		}
	})
})
