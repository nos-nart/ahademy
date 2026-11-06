import { createDefaultUserAcademicProfile } from "../identity/academic-profile"
import {
	type AchievementBadgeProgress,
	ensureXpCounters,
	type StudentGamificationState,
	type StudentLearningLoopState,
	type WeaknessRepairBrief
} from "./learning-loop-schemas"

const LEVEL_THRESHOLDS = [
	{
		level: 1 as const,
		minXp: 0,
		nextXp: 100,
		viTitle: "Lv.1 • Tân binh STEM",
		enTitle: "Lv.1 • STEM Rookie"
	},
	{
		level: 2 as const,
		minXp: 100,
		nextXp: 250,
		viTitle: "Lv.2 • Thợ săn Công thức",
		enTitle: "Lv.2 • Formula Hunter"
	},
	{
		level: 3 as const,
		minXp: 250,
		nextXp: 500,
		viTitle: "Lv.3 • Bậc thầy Suy luận ngược",
		enTitle: "Lv.3 • Backward-Chaining Adept"
	},
	{
		level: 4 as const,
		minXp: 500,
		nextXp: 1000,
		viTitle: "Lv.4 • Chuyên gia Đa phương pháp",
		enTitle: "Lv.4 • Multi-Method Specialist"
	},
	{
		level: 5 as const,
		minXp: 1000,
		nextXp: null,
		viTitle: "Lv.5 • Học giả Mở đường",
		enTitle: "Lv.5 • Pathfinding Scholar"
	}
] as const

export function computeStudentGamificationState(
	state: StudentLearningLoopState,
	locale: "vi" | "en" = "vi"
): StudentGamificationState {
	const counters = ensureXpCounters(state)
	const profile =
		state.profile ?? createDefaultUserAcademicProfile(state.summary.userId)

	const selfStudyXp =
		counters.completedBackwardTreeConceptIds.length * 15 +
		counters.passedMethodRecognitionConceptIds.length * 10 +
		counters.solvedBasicExerciseIds.length * 15 +
		counters.solvedIntermediateExerciseIds.length * 25 +
		counters.solvedAdvancedExerciseIds.length * 40 +
		counters.passedWhatIfTwistIds.length * 20 +
		counters.repairedMistakeIds.length * 30

	const examCompletionXp = counters.completedMockExamScores.reduce(
		(sum, entry) =>
			sum +
			40 +
			Math.min(60, Math.max(0, Math.round(entry.scoreOutOf10 * 6))),
		0
	)
	const examXp =
		examCompletionXp +
		counters.submittedExamProposalIds.length * 15 +
		counters.examProposalPeerVotes * 10

	const communityXp =
		counters.askedQuestionConceptIds.length * 5 +
		counters.repliedThreadIds.length * 5 +
		counters.backwardHintReplyCount * 15 +
		counters.helpfulVotesReceived * 20 +
		counters.teacherEndorsementsReceived * 50 +
		counters.submittedAnalogyCount * 15 +
		counters.analogyUpvotesReceived * 15 +
		counters.approvedAnalogyCount * 75 +
		counters.approvedContentContributionCount * 100

	const totalXp = selfStudyXp + examXp + communityXp

	const activeLevel =
		[...LEVEL_THRESHOLDS].reverse().find((tier) => totalXp >= tier.minXp) ??
		LEVEL_THRESHOLDS[0]

	const xpProgressPercent =
		activeLevel.nextXp === null
			? 100
			: Math.min(
					100,
					Math.round(
						((totalXp - activeLevel.minXp) /
							(activeLevel.nextXp - activeLevel.minXp)) *
							100
					)
				)

	const totalSolvedExercises =
		counters.solvedBasicExerciseIds.length +
		counters.solvedIntermediateExerciseIds.length +
		counters.solvedAdvancedExerciseIds.length
	const bestMockExamScore = counters.completedMockExamScores.reduce(
		(best, item) => Math.max(best, item.scoreOutOf10),
		0
	)
	const isVerifiedTeacher =
		profile.accountRole === "teacher" &&
		profile.teacherVerificationStatus === "verified"

	const badges: ReadonlyArray<AchievementBadgeProgress> = [
		{
			badgeId: "backward-chain-initiate",
			title:
				locale === "en"
					? "Backward-Chain Initiate"
					: "Thông suốt Suy luận ngược",
			description:
				locale === "en"
					? "Complete a backward-chaining goal tree and solve at least 1 practice exercise."
					: "Hoàn thành ít nhất 1 cây suy luận ngược và giải đúng 1 bài tập thực hành.",
			unlocked:
				counters.completedBackwardTreeConceptIds.length >= 1 &&
				totalSolvedExercises >= 1,
			progressLabel: `${Math.min(1, counters.completedBackwardTreeConceptIds.length) + Math.min(1, totalSolvedExercises)}/2`
		},
		{
			badgeId: "counterfactual-thinker",
			title:
				locale === "en"
					? "Counterfactual What-If Thinker"
					: "Tư duy Phản biện What-If",
			description:
				locale === "en"
					? "Pass 3 counterfactual What-If Twists after solving exercises."
					: "Vượt qua 3 thử thách Đổi giả thiết (What-If) sau khi giải bài tập.",
			unlocked: counters.passedWhatIfTwistIds.length >= 3,
			progressLabel: `${Math.min(3, counters.passedWhatIfTwistIds.length)}/3`
		},
		{
			badgeId: "mistake-repair-champion",
			title:
				locale === "en"
					? "Mistake Repair Champion"
					: "Thợ săn Lỗ hổng Kiến thức",
			description:
				locale === "en"
					? "Repair at least 1 active knowledge gap in your Mistake Repair Queue."
					: "Khắc phục thành công ít nhất 1 lỗi sai trong Hàng đợi Sửa lỗi.",
			unlocked: counters.repairedMistakeIds.length >= 1,
			progressLabel: `${Math.min(1, counters.repairedMistakeIds.length)}/1`
		},
		{
			badgeId: "mock-exam-finisher",
			title:
				locale === "en" ? "Mock Exam Finisher" : "Chiến binh Phòng thi THPT",
			description:
				locale === "en"
					? "Complete a full timed mock exam with a score of 7.0 / 10 or higher."
					: "Hoàn thành đề thi thử THPT với điểm số từ 7,0 / 10 trở lên.",
			unlocked: bestMockExamScore >= 7,
			progressLabel: `${bestMockExamScore.toFixed(1)}/7.0`
		},
		{
			badgeId: "backward-hint-mentor",
			title:
				locale === "en"
					? "Backward-Hint Mentor"
					: "Người dẫn đường Suy luận",
			description:
				locale === "en"
					? "Post a Backward-Chaining Hint in the community that earns Helpful votes."
					: "Đăng gợi ý suy luận ngược trên Cộng đồng và nhận bình chọn Hữu ích.",
			unlocked:
				counters.backwardHintReplyCount >= 1 &&
				counters.helpfulVotesReceived >= 1,
			progressLabel: `${Math.min(1, counters.backwardHintReplyCount) + Math.min(1, counters.helpfulVotesReceived)}/2`
		},
		{
			badgeId: "approved-analogy-author",
			title:
				locale === "en"
					? "Approved Analogy Author"
					: "Kiến trúc sư Trực giác",
			description:
				locale === "en"
					? "Author an approved ELI5 analogy or receive a Verified Teacher endorsement."
					: "Có ẩn dụ ELI5 được duyệt vào bài học hoặc được Giáo viên Xác thực vinh danh.",
			unlocked:
				counters.approvedAnalogyCount >= 1 ||
				counters.teacherEndorsementsReceived >= 1,
			progressLabel: `${Math.min(1, counters.approvedAnalogyCount + counters.teacherEndorsementsReceived)}/1`
		},
		{
			badgeId: "verified-teacher",
			title:
				locale === "en" ? "Verified Educator ✓" : "Giáo viên Xác thực ✓",
			description:
				locale === "en"
					? "Official STEM Educator verified by Ahademy Admin review."
					: "Huy hiệu Giáo viên bộ môn chính thức đã được Quản trị viên xác thực hồ sơ.",
			unlocked: isVerifiedTeacher,
			progressLabel: isVerifiedTeacher
				? locale === "en"
					? "Verified ✓"
					: "Đã xác thực ✓"
				: profile.teacherVerificationStatus === "pending"
					? locale === "en"
						? "Pending Admin"
						: "Chờ Admin duyệt"
					: locale === "en"
						? "Educator Only"
						: "Dành cho Giáo viên"
		}
	]

	return {
		totalXp,
		selfStudyXp,
		examXp,
		communityXp,
		level: activeLevel.level,
		levelTitle: locale === "en" ? activeLevel.enTitle : activeLevel.viTitle,
		currentLevelFloorXp: activeLevel.minXp,
		nextLevelThresholdXp: activeLevel.nextXp,
		xpProgressPercent,
		badges,
		unlockedBadgeCount: badges.filter((b) => b.unlocked).length
	}
}

export function buildWeaknessRepairBrief(
	state: StudentLearningLoopState
): WeaknessRepairBrief {
	const pending = state.mistakeQueue
		.filter((item) => item.status === "needs_repair")
		.sort((a, b) =>
			b.failureCount !== a.failureCount
				? b.failureCount - a.failureCount
				: b.lastFailedAtEpochMs - a.lastFailedAtEpochMs
		)
	const repairedCount = state.mistakeQueue.filter(
		(item) => item.status === "repaired"
	).length
	const top = pending[0]

	return {
		pendingRepairCount: pending.length,
		repairedCount,
		priorityMistakes: pending,
		...(top !== undefined
			? {
					recommendedNextAction: {
						mistakeId: top.mistakeId,
						conceptId: top.conceptId,
						conceptTitle: top.conceptTitle,
						subject: top.subject,
						...(top.problemTypeId !== undefined
							? { problemTypeId: top.problemTypeId }
							: {}),
						...(top.problemTypeTitle !== undefined
							? { problemTypeTitle: top.problemTypeTitle }
							: {}),
						...(top.exerciseId !== undefined
							? { exerciseId: top.exerciseId }
							: {}),
						reasonMarkdown: top.repairHintMarkdown
					}
				}
			: {})
	}
}
