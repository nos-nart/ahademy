import {
	BackwardNodeId,
	computeStudentGamificationState,
	ConceptId,
	ExamId,
	type MockExam,
	MultipleChoiceAnswer,
	QuestionId,
	ReplyId,
	StudioCustomFlashcard,
	StudioQuizAttemptRecord,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { beforeEach, describe, expect, it, vi } from "vite-plus/test"
import {
	deleteStudioCustomFlashcardInAtoms,
	recordStudioQuizAttemptInAtoms,
	upsertStudioCustomFlashcardInAtoms
} from "../src/domains/progress/atoms"
import { banUserAccountInAtoms } from "../src/domains/admin/atoms"
import {
	COMMUNITY_STATE_STORAGE_KEY,
	loadCommunityStateFromStorage,
	submitLessonFeedbackInAtoms
} from "../src/domains/community/atoms"
import * as rpcClient from "../src/shared/rpc-client"
import { storageServiceImplementation } from "../src/shared/storage-service-live"

vi.mock("../src/shared/rpc-client", { spy: true })
import {
	castCommunityHelpfulVoteInAtoms,
	communityStateAtom,
	completeUserOnboardingInAtoms,
	createCommunityThreadInAtoms,
	EMPTY_COMMUNITY_VIEW_DATA,
	EMPTY_PROGRESS_VIEW_DATA,
	endorseCommunityReplyAsTeacherInAtoms,
	examAnswerProposalsAtom,
	hydrateAuthenticatedSessionInAtoms,
	loadStudentProgressFromStorage,
	markMistakeRepairedInAtoms,
	recordFlashcardReviewInAtoms,
	recordLearningAttemptInAtoms,
	recordSubmittedExamAsCommunityVotesInAtoms,
	recordSubmittedExamInProgressAtoms,
	recordWhatIfTwistInAtoms,
	replyToCommunityThreadInAtoms,
	requestTeacherVerificationInAtoms,
	reviewTeacherVerificationInAtoms,
	signInUserInAtoms,
	signOutUserInAtoms,
	STUDENT_PROGRESS_STORAGE_KEY,
	studentProgressAtom,
	submitCommunityAnalogyInAtoms,
	updateAvatarDressingInAtoms,
	updateUserAcademicProfileInAtoms,
	updateUserBirthDateInAtoms
} from "../src/state/ahademy-atoms"

type MutableGamificationTestInput = {
	-readonly [K in keyof Parameters<
		typeof computeStudentGamificationState
	>[0]]: Parameters<typeof computeStudentGamificationState>[0][K]
}

describe("Student Learning Loop Atoms & Persistence", () => {
	beforeEach(() => {
		if (
			globalThis.window !== undefined &&
			globalThis.window.localStorage !== undefined
		) {
			globalThis.window.localStorage.removeItem(STUDENT_PROGRESS_STORAGE_KEY)
		}
	})

	it("records practice and trap mistakes into studentProgressAtom and marks repaired", () => {
		const registry = AtomRegistry.make()
		registry.set(
			studentProgressAtom,
			AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
		)

		recordLearningAttemptInAtoms(registry, {
			conceptId: ConceptId.makeUnsafe("chem-11-can-bang-hoa-hoc"),
			conceptTitle: "Cân bằng hóa học & Nguyên lý Le Chatelier",
			subject: "chemistry",
			problemTypeId: "type-kc-ice",
			problemTypeTitle: "Dạng 1: Tính K_c",
			exerciseId: "ex-chem-1",
			failedNodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Bài 1: Nhận diện chất trong biểu thức K_c",
			repairHintMarkdown: "Chất rắn C(s) không có mặt trong biểu thức K_c."
		})

		const afterFail = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(afterFail.mistakeQueue).toHaveLength(1)
		expect(afterFail.mistakeQueue?.[0]?.status).toBe("needs_repair")
		expect(afterFail.summary.needsReviewConceptIds).toContain(
			"chem-11-can-bang-hoa-hoc"
		)

		const loadedFromStorage = loadStudentProgressFromStorage()
		expect(loadedFromStorage.summary.userId).toBe("guest")

		const mistakeId = afterFail.mistakeQueue?.[0]?.mistakeId ?? ""
		markMistakeRepairedInAtoms(registry, mistakeId)

		const afterRepair = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(afterRepair.mistakeQueue?.[0]?.status).toBe("repaired")
		expect(afterRepair.summary.needsReviewConceptIds).toHaveLength(0)
	})

	it("records submitted mock exams into studentProgressAtom", () => {
		const registry = AtomRegistry.make()
		registry.set(
			studentProgressAtom,
			AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
		)

		const exam: MockExam = {
			examId: ExamId.makeUnsafe("exam-phys-1"),
			version: 1,
			title: "Đề thi thử Vật lí 12",
			stage: "high_school",
			gradeOrTrack: "Lớp 12",
			subject: "physics",
			durationSeconds: 900,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-phys-1"),
					promptMarkdown: "Câu hỏi dao động điều hòa",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 1,
					explanationMarkdown: "Biên độ A luôn dương.",
					conceptId: ConceptId.makeUnsafe("phys-12-dao-dong-dieu-hoa")
				}
			]
		}

		recordSubmittedExamInProgressAtoms(registry, exam, [
			MultipleChoiceAnswer.makeUnsafe({
				_tag: "MultipleChoiceAnswer",
				questionId: QuestionId.makeUnsafe("q-phys-1"),
				selectedOptionIndex: 0
			})
		])

		const afterExam = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(afterExam.summary.completedExamCount).toBe(1)
		expect(afterExam.mistakeQueue).toHaveLength(1)
		expect(afterExam.mistakeQueue?.[0]?.source).toBe("mock_exam")
	})

	it("updates academic profile, queues teacher verification for admin approval, and awards XP across What-If twists and community replies", () => {
		const registry = AtomRegistry.make()
		registry.set(
			studentProgressAtom,
			AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
		)
		registry.set(
			communityStateAtom,
			AsyncResult.success(EMPTY_COMMUNITY_VIEW_DATA)
		)

		// 1. Update student academic profile
		updateUserAcademicProfileInAtoms(registry, {
			displayName: "Nguyễn Minh Anh",
			gradeOrTrack: "grade_11",
			schoolName: "THPT Chu Văn An",
			focusSubjects: ["chemistry", "physics"]
		})

		const afterProfile = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(afterProfile.profile?.displayName).toBe("Nguyễn Minh Anh")
		expect(afterProfile.profile?.gradeOrTrack).toBe("grade_11")
		expect(afterProfile.profile?.schoolName).toBe("THPT Chu Văn An")

		// 2. Pass What-If Twist and community reply/vote/endorsement
		recordWhatIfTwistInAtoms(registry, "ex-chem-1", true)
		createCommunityThreadInAtoms(registry, {
			category: "concept_question",
			title: "Làm sao nhớ nhanh biểu thức K_c?",
			bodyMarkdown: "Em hay quên bỏ chất rắn khỏi K_c."
		})
		const createdThreadId =
			AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			).threads[0]?.thread.threadId ?? ThreadId.makeUnsafe("thread-1")

		replyToCommunityThreadInAtoms(registry, {
			threadId: createdThreadId,
			analogyMarkdown: "Chất rắn như đá tảng đứng yên dưới đáy sông.",
			backwardHintMarkdown: "Muốn viết K_c, hãy lọc các chất ở trạng thái (g) hoặc (aq) trước."
		})
		const createdReplyId =
			AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			).threads[0]?.replies[0]?.replyId ?? "reply-1"

		castCommunityHelpfulVoteInAtoms(registry, "thread_reply", createdReplyId)
		endorseCommunityReplyAsTeacherInAtoms(registry, createdReplyId)

		const afterCommunityXp = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		const gamificationInput: MutableGamificationTestInput = {
			summary: afterCommunityXp.summary,
			mastery: afterCommunityXp.mastery,
			leaderboard: afterCommunityXp.leaderboard,
			mistakeQueue: afterCommunityXp.mistakeQueue ?? []
		}
		if (afterCommunityXp.profile !== undefined) {
			gamificationInput.profile = afterCommunityXp.profile
		}
		if (afterCommunityXp.xpCounters !== undefined) {
			gamificationInput.xpCounters = afterCommunityXp.xpCounters
		}
		const gamification = computeStudentGamificationState(gamificationInput, "vi")
		expect(gamification.selfStudyXp).toBe(20)
		// Question (+5) + First reply (+5) + Backward hint (+15) + Helpful vote (+20) + Teacher endorsement (+50) = 95 XP
		expect(gamification.communityXp).toBe(95)

		// 3. Apply for Teacher Verification -> starts as pending, then Admin approves -> becomes verified
		requestTeacherVerificationInAtoms(registry, {
			displayName: "Cô Trần Thu Hà",
			email: "ha.tt@cva.edu.vn",
			schoolName: "THPT Chu Văn An",
			focusSubjects: ["chemistry"],
			credentialNote: "Giáo viên Hóa học • Mã GV: CVA-204"
		})

		const pendingState = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(pendingState.profile?.accountRole).toBe("teacher")
		expect(pendingState.profile?.teacherVerificationStatus).toBe("pending")

		const communityPending = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		expect(communityPending.teacherVerificationRequests).toHaveLength(1)
		expect(communityPending.teacherVerificationRequests?.[0]?.status).toBe(
			"pending"
		)

		reviewTeacherVerificationInAtoms(registry, {
			targetUserId: pendingState.profile?.userId ?? UserId.makeUnsafe("guest"),
			decision: "verified",
			reviewNote: "Đã xác minh hồ sơ Giáo viên THPT Chu Văn An."
		})

		const verifiedState = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(verifiedState.profile?.teacherVerificationStatus).toBe("verified")
	})

	it("persists spaced flashcard reviews, deduplicates helpful votes, shares community analogies, ignores official-key community votes, and wipes progress on sign-out", () => {
		const registry = AtomRegistry.make()
		registry.set(
			studentProgressAtom,
			AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
		)
		registry.set(
			communityStateAtom,
			AsyncResult.success(EMPTY_COMMUNITY_VIEW_DATA)
		)
		registry.set(examAnswerProposalsAtom, AsyncResult.success([]))

		signInUserInAtoms(registry, {
			email: "lan.anh@cva.edu.vn",
			displayName: "Phạm Lan Anh",
			isNewUser: true
		})

		recordFlashcardReviewInAtoms(registry, {
			cardId: "fc-chem-1",
			conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium"),
			conceptTitle: "Cân bằng hóa học & Nguyên lý Le Chatelier",
			subject: "chemistry",
			knewIt: false,
			reviewedAtEpochMs: 1_700_000_000_000
		})

		const sharedAnalogy = submitCommunityAnalogyInAtoms(registry, {
			conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium"),
			title: "Thang cuốn ngược chiều",
			bodyMarkdown: "Đi lên đúng bằng tốc độ thang trôi xuống là cân bằng động."
		})
		expect(sharedAnalogy?.title).toBe("Thang cuốn ngược chiều")

		const analogyId = sharedAnalogy?.analogyId ?? "analogy-1"
		castCommunityHelpfulVoteInAtoms(registry, "community_analogy", analogyId)
		castCommunityHelpfulVoteInAtoms(registry, "community_analogy", analogyId)

		const afterDuplicateVote = AsyncResult.getOrElse(
			registry.get(communityStateAtom),
			() => EMPTY_COMMUNITY_VIEW_DATA
		)
		expect(afterDuplicateVote.communityAnalogies[0]?.helpfulCount).toBe(1)

		const officialExam: MockExam = {
			examId: ExamId.makeUnsafe("exam-official-1"),
			version: 1,
			title: "Đề có đáp án chuẩn",
			stage: "high_school",
			gradeOrTrack: "grade_12",
			subject: "math",
			durationSeconds: 1800,
			hasOfficialAnswerKey: true,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-off-1"),
					promptMarkdown: "Câu 1",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 0,
					explanationMarkdown: "Giải thích."
				}
			]
		}
		recordSubmittedExamAsCommunityVotesInAtoms(registry, officialExam, [
			MultipleChoiceAnswer.makeUnsafe({
				_tag: "MultipleChoiceAnswer",
				questionId: QuestionId.makeUnsafe("q-off-1"),
				selectedOptionIndex: 0
			})
		])
		const proposals = AsyncResult.getOrElse(
			registry.get(examAnswerProposalsAtom),
			() => []
		)
		expect(proposals).toHaveLength(0)

		const beforeSignOut = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(beforeSignOut.spacedReviews).toHaveLength(1)
		expect((beforeSignOut.xpCounters?.analogyUpvotesReceived ?? 0)).toBe(1)

		const afterSignOut = signOutUserInAtoms(registry)
		expect(String(afterSignOut.summary.userId)).toBe("guest")
		expect(afterSignOut.spacedReviews ?? []).toHaveLength(0)
		expect(afterSignOut.mistakeQueue).toHaveLength(0)
		expect(afterSignOut.xpCounters?.analogyUpvotesReceived ?? 0).toBe(0)
		expect(computeStudentGamificationState(afterSignOut, "vi").totalXp).toBe(0)
	})

	it("saves, updates, clears, and hydrates targetSchoolName across profile patches, onboarding, and auth session hydration", () => {
		const registry = AtomRegistry.make()
		registry.set(
			studentProgressAtom,
			AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
		)

		const afterOnboard = completeUserOnboardingInAtoms(registry, {
			role: "student",
			displayName: "Nguyễn Minh Khôi",
			gradeOrTrack: "grade_9",
			schoolName: "THCS Cầu Giấy",
			targetSchoolName: "  THPT Chuyên Hà Nội - Amsterdam  ",
			focusSubjects: ["math", "physics"]
		})
		expect(afterOnboard.profile?.targetSchoolName).toBe(
			"THPT Chuyên Hà Nội - Amsterdam"
		)

		const afterUpdateUnrelated = updateUserAcademicProfileInAtoms(registry, {
			displayName: "Nguyễn Minh Khôi (9A)"
		})
		expect(afterUpdateUnrelated.profile?.targetSchoolName).toBe(
			"THPT Chuyên Hà Nội - Amsterdam"
		)

		const afterUpdateTarget = updateUserAcademicProfileInAtoms(registry, {
			targetSchoolName: "  THPT Chuyên Khoa học Tự nhiên  "
		})
		expect(afterUpdateTarget.profile?.targetSchoolName).toBe(
			"THPT Chuyên Khoa học Tự nhiên"
		)

		const afterClearBlank = updateUserAcademicProfileInAtoms(registry, {
			targetSchoolName: "   "
		})
		expect(afterClearBlank.profile?.targetSchoolName).toBeUndefined()
		expect("targetSchoolName" in (afterClearBlank.profile ?? {})).toBe(false)

		updateUserAcademicProfileInAtoms(registry, {
			targetSchoolName: "Đại học Bách khoa Hà Nội"
		})
		const afterClearNull = updateUserAcademicProfileInAtoms(registry, {
			targetSchoolName: null
		})
		expect(afterClearNull.profile?.targetSchoolName).toBeUndefined()

		const hydratedWithTarget = hydrateAuthenticatedSessionInAtoms(registry, {
			id: "user-dream-1",
			email: "khoi@ahademy.vn",
			name: "Nguyễn Minh Khôi",
			gradeOrTrack: "grade_12",
			schoolName: "THPT Chu Văn An",
			targetSchoolName: "  Đại học Y Hà Nội ",
			onboardingCompleted: true
		})
		expect(hydratedWithTarget.profile?.targetSchoolName).toBe(
			"Đại học Y Hà Nội"
		)

		const hydratedPreserve = hydrateAuthenticatedSessionInAtoms(registry, {
			id: "user-dream-1",
			email: "khoi@ahademy.vn",
			name: "Nguyễn Minh Khôi",
			gradeOrTrack: "grade_12",
			schoolName: "THPT Chu Văn An",
			targetSchoolName: null,
			onboardingCompleted: true
		})
		expect(hydratedPreserve.profile?.targetSchoolName).toBe("Đại học Y Hà Nội")

		const hydratedClear = hydrateAuthenticatedSessionInAtoms(registry, {
			id: "user-dream-1",
			email: "khoi@ahademy.vn",
			name: "Nguyễn Minh Khôi",
			gradeOrTrack: "grade_12",
			schoolName: "THPT Chu Văn An",
			targetSchoolName: "",
			onboardingCompleted: true
		})
		expect(hydratedClear.profile?.targetSchoolName).toBeUndefined()
		expect("targetSchoolName" in (hydratedClear.profile ?? {})).toBe(false)

		const afterOnboardBlank = completeUserOnboardingInAtoms(registry, {
			role: "student",
			displayName: "Nguyễn Minh Khôi",
			gradeOrTrack: "grade_12",
			schoolName: "THPT Chu Văn An",
			targetSchoolName: "   ",
			focusSubjects: ["math"]
		})
		expect(afterOnboardBlank.profile?.targetSchoolName).toBeUndefined()
	})

	it("preserves guest birthDate, avatar customization, and pinnedBadgeId on localStorage reload", () => {
		const memStorage = new Map<string, string>()
		const getSpy = vi
			.spyOn(storageServiceImplementation, "getItem")
			.mockImplementation((key) => memStorage.get(key) ?? null)
		const setSpy = vi
			.spyOn(storageServiceImplementation, "setItem")
			.mockImplementation((key, value) => {
				memStorage.set(key, value)
			})
		try {
			const registry = AtomRegistry.make()
			registry.set(
				studentProgressAtom,
				AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
			)

			updateUserBirthDateInAtoms(registry, "2008-05-19")
			updateAvatarDressingInAtoms(registry, {
				avatarFrameId: "rank-gold",
				avatarAccessoryId: "logic-goggles",
				pinnedBadgeId: "badge-streak-7"
			})

			const reloaded = loadStudentProgressFromStorage()
			expect(reloaded.profile?.authStatus).toBe("guest")
			expect(reloaded.profile?.birthDate).toBe("2008-05-19")
			expect(reloaded.profile?.avatarFrameId).toBe("rank-gold")
			expect(reloaded.profile?.avatarAccessoryId).toBe("logic-goggles")
			expect(reloaded.profile?.pinnedBadgeId).toBe("badge-streak-7")
		} finally {
			getSpy.mockRestore()
			setSpy.mockRestore()
		}
	})

	it("skips studio flashcard and quiz RPC dispatch for guest profiles while syncing signed-in users", () => {
		const dispatchSpy = vi
			.spyOn(rpcClient, "dispatchAhademyRpc")
			.mockImplementation(() => {})
		try {
			const registry = AtomRegistry.make()
			registry.set(
				studentProgressAtom,
				AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
			)
			const guestId = UserId.makeUnsafe("guest")
			const conceptId = ConceptId.makeUnsafe("chem-11-can-bang-hoa-hoc")

			const guestCard = StudioCustomFlashcard.make({
				cardId: "card-guest-1",
				userId: guestId,
				conceptId,
				category: "formula",
				frontMarkdown: "$K_c$",
				backMarkdown: "Hằng số cân bằng",
				createdAtEpochMs: 1_700_000_000_000
			})
			upsertStudioCustomFlashcardInAtoms(registry, guestCard)
			deleteStudioCustomFlashcardInAtoms(registry, guestId, "card-guest-1")
			recordStudioQuizAttemptInAtoms(
				registry,
				StudioQuizAttemptRecord.make({
					attemptId: "quiz-guest-1",
					userId: guestId,
					conceptId,
					score: 3,
					totalQuestions: 4,
					completedAtEpochMs: 1_700_000_010_000
				})
			)
			expect(dispatchSpy).not.toHaveBeenCalled()

			const signedProfile = signInUserInAtoms(registry, {
				email: "signed@ahademy.vn",
				displayName: "Signed Student"
			})
			const signedId = signedProfile.profile?.userId ?? guestId
			upsertStudioCustomFlashcardInAtoms(
				registry,
				StudioCustomFlashcard.make({
					...guestCard,
					cardId: "card-signed-1",
					userId: signedId
				})
			)
			expect(dispatchSpy).toHaveBeenCalledTimes(1)
			expect(dispatchSpy).toHaveBeenCalledWith(
				"UpsertStudioCustomFlashcard",
				expect.objectContaining({ userId: signedId, cardId: "card-signed-1" })
			)
		} finally {
			dispatchSpy.mockRestore()
		}
	})

	it("validates community storage with Schema, blocks peer vote self-XP inflation, syncs unhelpful feedback, and uses signed-in admin actor", () => {
		const memStorage = new Map<string, string>([
			[COMMUNITY_STATE_STORAGE_KEY, '{"threads":"corrupt"}']
		])
		const getSpy = vi
			.spyOn(storageServiceImplementation, "getItem")
			.mockImplementation((key) => memStorage.get(key) ?? null)
		const setSpy = vi
			.spyOn(storageServiceImplementation, "setItem")
			.mockImplementation((key, value) => {
				memStorage.set(key, value)
			})
		const dispatchSpy = vi
			.spyOn(rpcClient, "dispatchAhademyRpc")
			.mockImplementation(() => {})
		const callSpy = vi
			.spyOn(rpcClient, "callAhademyRpc")
			.mockResolvedValue(null)
		try {
			expect(loadCommunityStateFromStorage()).toEqual(EMPTY_COMMUNITY_VIEW_DATA)

			const registry = AtomRegistry.make()
			registry.set(
				studentProgressAtom,
				AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
			)
			signInUserInAtoms(registry, {
				email: "admin-real@ahademy.vn",
				displayName: "Admin Real"
			})
			registry.set(
				communityStateAtom,
				AsyncResult.success({
					...EMPTY_COMMUNITY_VIEW_DATA,
					threads: [
						{
							thread: {
								threadId: ThreadId.makeUnsafe("t-peer-1"),
								authorId: UserId.makeUnsafe("peer-author-1"),
								category: "general",
								title: "Peer Question",
								bodyMarkdown: "Body",
								replyCount: 1,
								isHidden: false,
								createdAtEpochMs: 1_700_000_000_000
							},
							replies: [
								{
									replyId: ReplyId.makeUnsafe("r-peer-1"),
									threadId: ThreadId.makeUnsafe("t-peer-1"),
									authorId: UserId.makeUnsafe("peer-author-2"),
									analogyMarkdown: "Peer reply",
									backwardHintMarkdown: "Hint",
									helpfulCount: 0,
									createdAtEpochMs: 1_700_000_000_100
								}
							]
						}
					]
				})
			)

			// Voting and endorsing a peer's reply must not inflate active voter's XP
			castCommunityHelpfulVoteInAtoms(registry, "thread_reply", "r-peer-1")
			endorseCommunityReplyAsTeacherInAtoms(registry, "r-peer-1")
			const progressAfterPeerVote = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			)
			expect(progressAfterPeerVote.xpCounters?.helpfulVotesReceived ?? 0).toBe(0)
			expect(
				progressAfterPeerVote.xpCounters?.teacherEndorsementsReceived ?? 0
			).toBe(0)

			// Cast helpful vote on concept_lesson, then toggle to unhelpful
			const conceptId = ConceptId.makeUnsafe("chem-11-can-bang-hoa-hoc")
			castCommunityHelpfulVoteInAtoms(registry, "concept_lesson", conceptId)
			submitLessonFeedbackInAtoms(registry, {
				conceptId,
				isHelpful: false,
				reason: "unclear_explanation"
			})
			const afterToggle = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(afterToggle.lessonHelpfulCountsById?.[conceptId]).toBe(0)
			expect(
				afterToggle.lessonFeedbackByConceptId?.[conceptId]?.unhelpfulCount
			).toBe(1)

			// Admin moderation action passes active signed-in admin actorUserId
			void banUserAccountInAtoms(registry, {
				userId: "peer-author-2",
				banReason: "Spam",
				hideUserContributions: true
			})
			expect(callSpy).toHaveBeenCalledWith(
				"BanUserAccount",
				expect.objectContaining({
					actorUserId: UserId.makeUnsafe("user-admin-real-ahademy-vn"),
					targetUserId: "peer-author-2"
				})
			)
		} finally {
			callSpy.mockRestore()
			dispatchSpy.mockRestore()
			getSpy.mockRestore()
			setSpy.mockRestore()
		}
	})

	it("reconciles concept_lesson helpful votes after prior unhelpful feedback and avoids same-millisecond optimistic thread ID collisions", () => {
		const dateNowSpy = vi.spyOn(Date, "now").mockReturnValue(1_700_000_000_000)
		const dispatchSpy = vi
			.spyOn(rpcClient, "dispatchAhademyRpc")
			.mockImplementation(() => {})
		const callSpy = vi
			.spyOn(rpcClient, "callAhademyRpc")
			.mockResolvedValue(null)
		try {
			const registry = AtomRegistry.make()
			registry.set(
				studentProgressAtom,
				AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
			)
			registry.set(
				communityStateAtom,
				AsyncResult.success(EMPTY_COMMUNITY_VIEW_DATA)
			)

			const conceptId = ConceptId.makeUnsafe("phys-10-dong-hoc")
			submitLessonFeedbackInAtoms(registry, {
				conceptId,
				isHelpful: false,
				reason: "unclear_explanation"
			})
			castCommunityHelpfulVoteInAtoms(registry, "concept_lesson", conceptId)

			const reconciled = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(reconciled.lessonHelpfulCountsById?.[conceptId]).toBe(1)
			expect(
				reconciled.lessonFeedbackByConceptId?.[conceptId]?.helpfulCount
			).toBe(1)
			expect(
				reconciled.lessonFeedbackByConceptId?.[conceptId]?.unhelpfulCount
			).toBe(0)
			expect(
				reconciled.lessonFeedbackByConceptId?.[conceptId]?.userVote
			).toBe("helpful")

			createCommunityThreadInAtoms(registry, {
				category: "concept_question",
				title: "Câu hỏi 1 cùng mili-giây",
				bodyMarkdown: "Nội dung 1"
			})
			createCommunityThreadInAtoms(registry, {
				category: "concept_question",
				title: "Câu hỏi 2 cùng mili-giây",
				bodyMarkdown: "Nội dung 2"
			})

			const afterSameMsThreads = AsyncResult.getOrElse(
				registry.get(communityStateAtom),
				() => EMPTY_COMMUNITY_VIEW_DATA
			)
			expect(afterSameMsThreads.threads).toHaveLength(2)
			expect(afterSameMsThreads.threads[0]?.thread.threadId).not.toBe(
				afterSameMsThreads.threads[1]?.thread.threadId
			)
		} finally {
			callSpy.mockRestore()
			dispatchSpy.mockRestore()
			dateNowSpy.mockRestore()
		}
	})

	it("scrubs stale non-guest persisted progress on loadStudentProgressFromStorage across uncleaned tab closes", () => {
		const memStorage = new Map<string, string>()
		const getSpy = vi
			.spyOn(storageServiceImplementation, "getItem")
			.mockImplementation((key) => memStorage.get(key) ?? null)
		const setSpy = vi
			.spyOn(storageServiceImplementation, "setItem")
			.mockImplementation((key, value) => {
				memStorage.set(key, value)
			})
		const removeSpy = vi
			.spyOn(storageServiceImplementation, "removeItem")
			.mockImplementation((key) => {
				memStorage.delete(key)
			})
		try {
			const registry = AtomRegistry.make()
			registry.set(
				studentProgressAtom,
				AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
			)

			// Simulate a signed-in user building mistakeQueue, mastery, and XP then closing tab without signing out
			signInUserInAtoms(registry, {
				email: "alice.uncleaned@ahademy.vn",
				displayName: "Alice"
			})
			recordLearningAttemptInAtoms(registry, {
				conceptId: ConceptId.makeUnsafe("chem-11-can-bang-hoa-hoc"),
				conceptTitle: "Cân bằng hóa học",
				subject: "chemistry",
				problemTypeId: "type-kc-ice",
				problemTypeTitle: "Dạng 1: Tính K_c",
				exerciseId: "ex-uncleaned-1",
				failedNodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
				source: "practice_exercise",
				isCorrect: false,
				promptSummary: "Câu hỏi bí mật của Alice",
				repairHintMarkdown: "Gợi ý"
			})
			recordWhatIfTwistInAtoms(registry, "ex-uncleaned-1", true)

			const persistedRaw = memStorage.get(STUDENT_PROGRESS_STORAGE_KEY)
			expect(persistedRaw).toBeDefined()
			expect(persistedRaw).toContain("user-alice-uncleaned-ahademy-vn")

			// On fresh boot with no active authenticated session, loadStudentProgressFromStorage must scrub it
			const loadedAfterClose = loadStudentProgressFromStorage()
			expect(loadedAfterClose).toEqual(EMPTY_PROGRESS_VIEW_DATA)
			expect(loadedAfterClose.mistakeQueue).toEqual([])
			expect(loadedAfterClose.mastery).toEqual([])
			expect(loadedAfterClose.xpCounters?.passedWhatIfTwistIds).toEqual([])
			expect(String(loadedAfterClose.profile?.userId)).toBe("guest")
			expect(removeSpy).toHaveBeenCalledWith(STUDENT_PROGRESS_STORAGE_KEY)
			expect(memStorage.has(STUDENT_PROGRESS_STORAGE_KEY)).toBe(false)

			// Also scrub stale non-guest summary when profile is missing
			const parsed = JSON.parse(persistedRaw!) as Record<string, unknown>
			delete parsed.profile
			memStorage.set(STUDENT_PROGRESS_STORAGE_KEY, JSON.stringify(parsed))
			const loadedWithoutProfile = loadStudentProgressFromStorage()
			expect(loadedWithoutProfile).toEqual(EMPTY_PROGRESS_VIEW_DATA)
			expect(memStorage.has(STUDENT_PROGRESS_STORAGE_KEY)).toBe(false)
		} finally {
			getSpy.mockRestore()
			setSpy.mockRestore()
			removeSpy.mockRestore()
		}
	})
})
