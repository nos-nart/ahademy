import {
	type AvatarAccessoryId,
	type AvatarFrameId,
	createDefaultUserAcademicProfile,
	normalizeAvatarFrameId
} from "../identity/academic-profile"
import {
	type AchievementBadgeId,
	type AchievementBadgeProgress,
	type AvatarAccessoryOption,
	type AvatarFrameOption,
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
		viTitle: "Lv.1 • Hạng Sắt · Tân binh STEM",
		enTitle: "Lv.1 • Iron · STEM Rookie"
	},
	{
		level: 2 as const,
		minXp: 100,
		nextXp: 250,
		viTitle: "Lv.2 • Hạng Đồng · Thợ săn Công thức",
		enTitle: "Lv.2 • Bronze · Formula Hunter"
	},
	{
		level: 3 as const,
		minXp: 250,
		nextXp: 500,
		viTitle: "Lv.3 • Hạng Bạc · Bậc thầy Suy luận ngược",
		enTitle: "Lv.3 • Silver · Backward-Chaining Adept"
	},
	{
		level: 4 as const,
		minXp: 500,
		nextXp: 900,
		viTitle: "Lv.4 • Hạng Vàng · Chuyên gia Đa phương pháp",
		enTitle: "Lv.4 • Gold · Multi-Method Specialist"
	},
	{
		level: 5 as const,
		minXp: 900,
		nextXp: 1500,
		viTitle: "Lv.5 • Hạng Bạch kim · Học giả Mở đường",
		enTitle: "Lv.5 • Platinum · Pathfinding Scholar"
	},
	{
		level: 6 as const,
		minXp: 1500,
		nextXp: 2400,
		viTitle: "Lv.6 • Hạng Kim cương · Kiến trúc sư STEM",
		enTitle: "Lv.6 • Diamond · STEM Architect"
	},
	{
		level: 7 as const,
		minXp: 2400,
		nextXp: null,
		viTitle: "Lv.7 • Hạng Cao thủ · Huyền thoại Ahademy",
		enTitle: "Lv.7 • Master · Ahademy Legend"
	}
] as const

function safeNonNegativeCount(value: number): number {
	if (!Number.isFinite(value)) {
		return 0
	}
	return Math.max(0, Math.trunc(value))
}

function safeScoreOutOf10(value: number): number {
	if (!Number.isFinite(value)) {
		return 0
	}
	return Math.min(10, Math.max(0, value))
}

export function computeStudentGamificationState(
	state: StudentLearningLoopState,
	locale: "vi" | "en" = "vi"
): StudentGamificationState {
	const counters = ensureXpCounters(state)
	const profile =
		state.profile ?? createDefaultUserAcademicProfile(state.summary.userId)

	const examProposalPeerVotes = safeNonNegativeCount(
		counters.examProposalPeerVotes
	)
	const backwardHintReplyCount = safeNonNegativeCount(
		counters.backwardHintReplyCount
	)
	const helpfulVotesReceived = safeNonNegativeCount(
		counters.helpfulVotesReceived
	)
	const teacherEndorsementsReceived = safeNonNegativeCount(
		counters.teacherEndorsementsReceived
	)
	const submittedAnalogyCount = safeNonNegativeCount(
		counters.submittedAnalogyCount
	)
	const analogyUpvotesReceived = safeNonNegativeCount(
		counters.analogyUpvotesReceived
	)
	const approvedAnalogyCount = safeNonNegativeCount(
		counters.approvedAnalogyCount
	)
	const approvedContentContributionCount = safeNonNegativeCount(
		counters.approvedContentContributionCount
	)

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
			Math.min(
				60,
				Math.max(0, Math.round(safeScoreOutOf10(entry.scoreOutOf10) * 6))
			),
		0
	)
	const examXp =
		examCompletionXp +
		counters.submittedExamProposalIds.length * 15 +
		examProposalPeerVotes * 10

	const communityXp =
		counters.askedQuestionConceptIds.length * 5 +
		counters.repliedThreadIds.length * 5 +
		backwardHintReplyCount * 15 +
		helpfulVotesReceived * 20 +
		teacherEndorsementsReceived * 50 +
		submittedAnalogyCount * 15 +
		analogyUpvotesReceived * 15 +
		approvedAnalogyCount * 75 +
		approvedContentContributionCount * 100

	const totalXp = selfStudyXp + examXp + communityXp

	const activeLevel =
		[...LEVEL_THRESHOLDS].reverse().find((tier) => totalXp >= tier.minXp) ??
		LEVEL_THRESHOLDS[0]

	const xpProgressPercent =
		activeLevel.nextXp === null
			? 100
			: Math.min(
					100,
					Math.max(
						0,
						Math.round(
							((totalXp - activeLevel.minXp) /
								(activeLevel.nextXp - activeLevel.minXp)) *
								100
						)
					)
				)

	const totalSolvedExercises =
		counters.solvedBasicExerciseIds.length +
		counters.solvedIntermediateExerciseIds.length +
		counters.solvedAdvancedExerciseIds.length
	const bestMockExamScore = counters.completedMockExamScores.reduce(
		(best, item) => Math.max(best, safeScoreOutOf10(item.scoreOutOf10)),
		0
	)
	const isVerifiedTeacher =
		profile.accountRole === "teacher" &&
		profile.teacherVerificationStatus === "verified"

	const backwardChainCurrent =
		Math.min(1, counters.completedBackwardTreeConceptIds.length) +
		Math.min(1, totalSolvedExercises)
	const counterfactualCurrent = Math.min(
		3,
		counters.passedWhatIfTwistIds.length
	)
	const mistakeRepairCurrent = Math.min(1, counters.repairedMistakeIds.length)
	const mockExamUnlocked = bestMockExamScore >= 7
	const mockExamCurrent = mockExamUnlocked
		? 7
		: Math.min(6.9, Math.floor(bestMockExamScore * 10) / 10)
	const mockExamDisplayScore = mockExamUnlocked
		? bestMockExamScore
		: mockExamCurrent
	const hintMentorCurrent =
		Math.min(1, backwardHintReplyCount) + Math.min(1, helpfulVotesReceived)
	const analogyAuthorCurrent = Math.min(
		1,
		approvedAnalogyCount + teacherEndorsementsReceived
	)

	const badges: ReadonlyArray<AchievementBadgeProgress> = [
		{
			badgeId: "backward-chain-initiate",
			title:
				locale === "en"
					? "Backward Reasoning Starter"
					: "Làm chủ Suy luận ngược",
			description:
				locale === "en"
					? "Complete a backward reasoning tree and solve at least 1 practice exercise."
					: "Hoàn thành ít nhất 1 cây suy luận ngược và giải đúng 1 bài tập thực hành.",
			unlocked:
				counters.completedBackwardTreeConceptIds.length >= 1 &&
				totalSolvedExercises >= 1,
			progressLabel:
				locale === "en"
					? `${backwardChainCurrent}/2 steps`
					: `${backwardChainCurrent}/2 bước`,
			category: "reasoning",
			tier: "bronze",
			currentValue: backwardChainCurrent,
			targetValue: 2,
			progressPercent: Math.round((backwardChainCurrent / 2) * 100)
		},
		{
			badgeId: "counterfactual-thinker",
			title:
				locale === "en"
					? "What-If Explorer"
					: "Thử thách Đổi giả thiết",
			description:
				locale === "en"
					? "Pass 3 What-If challenges after solving exercises."
					: "Vượt qua 3 thử thách Đổi giả thiết (What-If) sau khi giải bài tập.",
			unlocked: counters.passedWhatIfTwistIds.length >= 3,
			progressLabel:
				locale === "en"
					? `${counterfactualCurrent}/3 What-Ifs`
					: `${counterfactualCurrent}/3 câu What-If`,
			category: "reasoning",
			tier: "silver",
			currentValue: counterfactualCurrent,
			targetValue: 3,
			progressPercent: Math.round((counterfactualCurrent / 3) * 100)
		},
		{
			badgeId: "mistake-repair-champion",
			title:
				locale === "en"
					? "Mistake Fixer"
					: "Khắc phục Lỗi sai",
			description:
				locale === "en"
					? "Fix at least 1 mistake in your review queue."
					: "Khắc phục thành công ít nhất 1 lỗi sai trong danh sách cần ôn tập.",
			unlocked: counters.repairedMistakeIds.length >= 1,
			progressLabel:
				locale === "en"
					? `${mistakeRepairCurrent}/1 fixed`
					: `${mistakeRepairCurrent}/1 lỗi đã sửa`,
			category: "reasoning",
			tier: "silver",
			currentValue: mistakeRepairCurrent,
			targetValue: 1,
			progressPercent: mistakeRepairCurrent * 100
		},
		{
			badgeId: "mock-exam-finisher",
			title:
				locale === "en" ? "Exam Finisher" : "Vượt vũ môn Phòng thi",
			description:
				locale === "en"
					? "Finish a full mock exam with a score of 7.0 / 10 or higher."
					: "Hoàn thành đề thi thử THPT với điểm số từ 7,0 / 10 trở lên.",
			unlocked: mockExamUnlocked,
			progressLabel:
				locale === "en"
					? `${mockExamDisplayScore.toFixed(1)}/7.0 pts`
					: `${mockExamDisplayScore.toFixed(1)}/7.0 điểm`,
			category: "exam",
			tier: "gold",
			currentValue: mockExamCurrent,
			targetValue: 7,
			progressPercent: mockExamUnlocked
				? 100
				: Math.min(99, Math.floor((bestMockExamScore / 7) * 100))
		},
		{
			badgeId: "backward-hint-mentor",
			title:
				locale === "en"
					? "Helpful Explainer"
					: "Người hỗ trợ Cộng đồng",
			description:
				locale === "en"
					? "Share a helpful hint in the community that gets upvoted."
					: "Chia sẻ gợi ý giải bài trên Cộng đồng và nhận bình chọn Hữu ích.",
			unlocked: backwardHintReplyCount >= 1 && helpfulVotesReceived >= 1,
			progressLabel:
				locale === "en"
					? `${hintMentorCurrent}/2 actions`
					: `${hintMentorCurrent}/2 đóng góp`,
			category: "community",
			tier: "silver",
			currentValue: hintMentorCurrent,
			targetValue: 2,
			progressPercent: Math.round((hintMentorCurrent / 2) * 100)
		},
		{
			badgeId: "approved-analogy-author",
			title:
				locale === "en"
					? "Analogy Creator"
					: "Tác giả Ví dụ hay",
			description:
				locale === "en"
					? "Contribute an everyday analogy or get endorsed by a verified teacher."
					: "Có ví dụ dễ hiểu được duyệt vào bài học hoặc được Giáo viên Xác thực khen ngợi.",
			unlocked: approvedAnalogyCount >= 1 || teacherEndorsementsReceived >= 1,
			progressLabel:
				locale === "en"
					? `${analogyAuthorCurrent}/1 approved`
					: `${analogyAuthorCurrent}/1 bài duyệt`,
			category: "community",
			tier: "gold",
			currentValue: analogyAuthorCurrent,
			targetValue: 1,
			progressPercent: analogyAuthorCurrent * 100
		},
		{
			badgeId: "verified-teacher",
			title:
				locale === "en" ? "Verified Educator ✓" : "Giáo viên Xác thực ✓",
			description:
				locale === "en"
					? "Official teacher account verified by Ahademy."
					: "Huy hiệu Giáo viên bộ môn chính thức đã được xác thực hồ sơ.",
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
						: "Dành cho Giáo viên",
			category: "educator",
			tier: "diamond",
			currentValue: isVerifiedTeacher ? 1 : 0,
			targetValue: 1,
			progressPercent: isVerifiedTeacher ? 100 : 0
		}
	]

	const unlockedBadgeCount = badges.filter((b) => b.unlocked).length
	const isBadgeUnlocked = (id: AchievementBadgeId) =>
		badges.some((b) => b.badgeId === id && b.unlocked)

	const avatarFrames: ReadonlyArray<AvatarFrameOption> = [
		{
			frameId: "rank-iron",
			rankTier: "I",
			title: locale === "en" ? "Iron" : "Hạng Sắt",
			unlockRequirementLabel: locale === "en" ? "Default · Lv.1" : "Mặc định · Lv.1",
			unlocked: true
		},
		{
			frameId: "rank-bronze",
			rankTier: "II",
			title: locale === "en" ? "Bronze" : "Hạng Đồng",
			unlockRequirementLabel:
				locale === "en" ? "Lv.2 or 1 badge" : "Đạt Lv.2 hoặc 1 huy hiệu",
			unlocked: activeLevel.level >= 2 || unlockedBadgeCount >= 1
		},
		{
			frameId: "rank-silver",
			rankTier: "III",
			title: locale === "en" ? "Silver" : "Hạng Bạc",
			unlockRequirementLabel:
				locale === "en"
					? "Lv.3 or Backward Starter"
					: "Đạt Lv.3 hoặc Làm chủ Suy luận ngược",
			unlocked:
				activeLevel.level >= 3 || isBadgeUnlocked("backward-chain-initiate")
		},
		{
			frameId: "rank-gold",
			rankTier: "IV",
			title: locale === "en" ? "Gold" : "Hạng Vàng",
			unlockRequirementLabel:
				locale === "en"
					? "Lv.4 or Exam Finisher"
					: "Đạt Lv.4 hoặc Vượt vũ môn Phòng thi",
			unlocked: activeLevel.level >= 4 || isBadgeUnlocked("mock-exam-finisher")
		},
		{
			frameId: "rank-platinum",
			rankTier: "V",
			title: locale === "en" ? "Platinum" : "Hạng Bạch kim",
			unlockRequirementLabel:
				locale === "en" ? "Lv.5 or 3 badges" : "Đạt Lv.5 hoặc 3 huy hiệu",
			unlocked: activeLevel.level >= 5 || unlockedBadgeCount >= 3
		},
		{
			frameId: "rank-diamond",
			rankTier: "VI",
			title: locale === "en" ? "Diamond" : "Hạng Kim cương",
			unlockRequirementLabel:
				locale === "en" ? "Lv.6 or 4 badges" : "Đạt Lv.6 hoặc 4 huy hiệu",
			unlocked: activeLevel.level >= 6 || unlockedBadgeCount >= 4
		},
		{
			frameId: "rank-master",
			rankTier: "VII",
			title: locale === "en" ? "Master" : "Hạng Cao thủ",
			unlockRequirementLabel:
				locale === "en" ? "Lv.7 or 5 badges" : "Đạt Lv.7 hoặc 5 huy hiệu",
			unlocked: activeLevel.level >= 7 || unlockedBadgeCount >= 5
		},
		{
			frameId: "verified-educator-seal",
			rankTier: "educator",
			title: locale === "en" ? "Educator Seal ✓" : "Khung Giáo viên ✓",
			unlockRequirementLabel:
				locale === "en" ? "Verified Teacher ✓" : "Giáo viên Xác thực ✓",
			unlocked: isVerifiedTeacher
		}
	]

	const avatarAccessories: ReadonlyArray<AvatarAccessoryOption> = [
		{
			accessoryId: "none",
			title: locale === "en" ? "None" : "Không dùng",
			unlockRequirementLabel: locale === "en" ? "Default" : "Mặc định",
			unlocked: true
		},
		{
			accessoryId: "stem-sprout",
			title: locale === "en" ? "Sprout" : "Mầm cây nhỏ",
			unlockRequirementLabel:
				locale === "en" ? "Lv.1" : "Mở sẵn ở Lv.1",
			unlocked: true
		},
		{
			accessoryId: "logic-goggles",
			title:
				locale === "en"
					? "Lab Goggles"
					: "Kính thí nghiệm",
			unlockRequirementLabel:
				locale === "en"
					? "Lv.2 or Mistake Fixer"
					: "Đạt Lv.2 hoặc Khắc phục Lỗi sai",
			unlocked:
				activeLevel.level >= 2 || isBadgeUnlocked("mistake-repair-champion")
		},
		{
			accessoryId: "newton-prism",
			title:
				locale === "en" ? "Light Prism" : "Lăng kính ánh sáng",
			unlockRequirementLabel:
				locale === "en"
					? "Lv.3 or What-If Explorer"
					: "Đạt Lv.3 hoặc Thử thách Đổi giả thiết",
			unlocked:
				activeLevel.level >= 3 || isBadgeUnlocked("counterfactual-thinker")
		},
		{
			accessoryId: "victory-crown",
			title: locale === "en" ? "Crown" : "Vương miện",
			unlockRequirementLabel:
				locale === "en"
					? "Lv.4 or Exam Finisher"
					: "Đạt Lv.4 hoặc Vượt vũ môn Phòng thi",
			unlocked:
				activeLevel.level >= 4 || isBadgeUnlocked("mock-exam-finisher")
		},
		{
			accessoryId: "scholar-mortarboard",
			title:
				locale === "en" ? "Graduation Cap" : "Mũ tốt nghiệp",
			unlockRequirementLabel:
				locale === "en"
					? "Lv.5, Analogy Creator, or Teacher"
					: "Đạt Lv.5, Tác giả Ví dụ hay hoặc Giáo viên",
			unlocked:
				activeLevel.level >= 5 ||
				isBadgeUnlocked("approved-analogy-author") ||
				isVerifiedTeacher
		}
	]

	const defaultFrameId: AvatarFrameId = isVerifiedTeacher
		? "verified-educator-seal"
		: activeLevel.level >= 7
			? "rank-master"
			: activeLevel.level >= 6
				? "rank-diamond"
				: activeLevel.level >= 5
					? "rank-platinum"
					: activeLevel.level >= 4
						? "rank-gold"
						: activeLevel.level >= 3
							? "rank-silver"
							: activeLevel.level >= 2
								? "rank-bronze"
								: "rank-iron"

	const normalizedRequestedFrameId =
		profile.avatarFrameId !== undefined
			? normalizeAvatarFrameId(profile.avatarFrameId)
			: undefined

	const activeFrameId: AvatarFrameId =
		normalizedRequestedFrameId !== undefined &&
		avatarFrames.some(
			(f) => f.frameId === normalizedRequestedFrameId && f.unlocked
		)
			? normalizedRequestedFrameId
			: defaultFrameId

	const defaultAccessoryId: AvatarAccessoryId = isVerifiedTeacher
		? "scholar-mortarboard"
		: "stem-sprout"

	const activeAccessoryId: AvatarAccessoryId =
		profile.avatarAccessoryId !== undefined &&
		avatarAccessories.some(
			(a) => a.accessoryId === profile.avatarAccessoryId && a.unlocked
		)
			? profile.avatarAccessoryId
			: defaultAccessoryId

	const firstUnlockedBadge = badges.find((b) => b.unlocked)
	const matchedPinnedBadge =
		profile.pinnedBadgeId !== undefined && profile.pinnedBadgeId !== "none"
			? badges.find(
					(b) => b.badgeId === profile.pinnedBadgeId && b.unlocked
				)
			: undefined
	const activePinnedBadgeId: AchievementBadgeId | undefined =
		profile.pinnedBadgeId === "none"
			? undefined
			: (matchedPinnedBadge?.badgeId ?? firstUnlockedBadge?.badgeId)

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
		unlockedBadgeCount,
		avatarFrames,
		avatarAccessories,
		activeFrameId,
		activeAccessoryId,
		...(activePinnedBadgeId !== undefined ? { activePinnedBadgeId } : {})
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
