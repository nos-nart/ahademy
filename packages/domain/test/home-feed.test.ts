import { describe, expect, it } from "@effect/vitest"
import {
	BackwardNodeId,
	buildPersonalizedHomeFeed,
	ConceptId,
	type ConceptPack,
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	diffIsoDatesInDays,
	markMistakeRepaired,
	recordConceptAttemptOutcome,
	reopenRepairedMistake,
	resolveStudentExamCountdown,
	suggestUpcomingSemesterExamPresets,
	ThreadId,
	UserId,
	ReplyId
} from "../src/index"

function makeSamplePack(
	conceptId: string,
	subject: ConceptPack["subject"],
	gradeOrTrack: ConceptPack["gradeOrTrack"],
	title: string
): ConceptPack {
	return {
		conceptId: ConceptId.makeUnsafe(conceptId),
		version: 1,
		stage: "high_school",
		gradeOrTrack,
		subject,
		topicSlug: conceptId,
		title,
		realWorldHook: {
			phenomenonQuestion: `Vì sao ${title} quan trọng trong thực tế?`,
			explanationMarkdown: `Ứng dụng thực tế của ${title}`
		},
		analogyBlock: {
			title: `Ví dụ cho ${title}`,
			bodyMarkdown: `Cách hình dung ${title}`
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
			nodes: []
		},
		forwardExecution: {
			steps: [],
			finalAnswerText: "OK"
		}
	}
}

describe("Exam countdown, personalized Home feed, and mistake undo", () => {
	it("computes calendar day deltas accurately across leap years and month boundaries", () => {
		expect(diffIsoDatesInDays("2026-06-26", "2026-06-26")).toBe(0)
		expect(diffIsoDatesInDays("2026-06-20", "2026-06-26")).toBe(6)
		expect(diffIsoDatesInDays("2026-11-22", "2027-06-26")).toBe(216)
		expect(diffIsoDatesInDays("2028-02-28", "2028-03-01")).toBe(2)
	})

	it("resolves grade-aware Vietnamese exam countdowns for undecided guests, Grade 12, Grade 9, Grade 6 CLC, semester prompts, and past custom dates", () => {
		const guestProfile = createDefaultUserAcademicProfile()
		const undecidedGuestCountdown = resolveStudentExamCountdown(
			guestProfile,
			"2026-11-22",
			"vi"
		)
		expect(undecidedGuestCountdown.kind).toBe("prompt_semester_exam")
		if (undecidedGuestCountdown.kind === "prompt_semester_exam") {
			expect(undecidedGuestCountdown.isGuestUndecided).toBe(true)
			expect(
				undecidedGuestCountdown.suggestedPresets.map((p) => p.presetId)
			).toContain("thpt_national_exam")
			expect(
				undecidedGuestCountdown.suggestedPresets.map((p) => p.presetId)
			).toContain("grade_10_entrance_exam")
		}

		const baseProfile = {
			...createDefaultUserAcademicProfile(UserId.makeUnsafe("user-student-1")),
			onboardingCompleted: true
		}

		const grade12Countdown = resolveStudentExamCountdown(
			{ ...baseProfile, gradeOrTrack: "grade_12" },
			"2026-11-22",
			"vi"
		)
		expect(grade12Countdown.kind).toBe("national_milestone")
		if (grade12Countdown.kind === "national_milestone") {
			expect(grade12Countdown.milestoneId).toBe("thpt_national_exam")
			expect(grade12Countdown.examDate).toBe("2027-06-26")
			expect(grade12Countdown.daysRemaining).toBe(216)
		}

		const uniPrepCountdown = resolveStudentExamCountdown(
			{ ...baseProfile, gradeOrTrack: "university_prep" },
			"2026-05-01",
			"vi"
		)
		expect(uniPrepCountdown.kind).toBe("national_milestone")
		if (uniPrepCountdown.kind === "national_milestone") {
			expect(uniPrepCountdown.milestoneId).toBe("thpt_national_exam")
			expect(uniPrepCountdown.examDate).toBe("2026-06-26")
			expect(uniPrepCountdown.daysRemaining).toBe(56)
		}

		const grade9Countdown = resolveStudentExamCountdown(
			{ ...baseProfile, gradeOrTrack: "grade_9" },
			"2026-11-22",
			"vi"
		)
		expect(grade9Countdown.kind).toBe("national_milestone")
		if (grade9Countdown.kind === "national_milestone") {
			expect(grade9Countdown.milestoneId).toBe("grade_10_entrance_exam")
			expect(grade9Countdown.examDate).toBe("2027-06-06")
			expect(grade9Countdown.title).toContain("Lớp 10")
		}

		const grade6ClcCountdown = resolveStudentExamCountdown(
			{ ...baseProfile, gradeOrTrack: "grade_6_clc_prep" },
			"2026-04-02",
			"vi"
		)
		expect(grade6ClcCountdown.kind).toBe("national_milestone")
		if (grade6ClcCountdown.kind === "national_milestone") {
			expect(grade6ClcCountdown.milestoneId).toBe("grade_6_clc_entrance_exam")
			expect(grade6ClcCountdown.examDate).toBe("2026-06-02")
		}

		for (const otherGrade of [
			"grade_4",
			"grade_5",
			"grade_8",
			"grade_10",
			"grade_11"
		] as const) {
			const promptCountdown = resolveStudentExamCountdown(
				{ ...baseProfile, gradeOrTrack: otherGrade },
				"2026-11-22",
				"vi"
			)
			expect(promptCountdown.kind).toBe("prompt_semester_exam")
			if (promptCountdown.kind === "prompt_semester_exam") {
				expect(promptCountdown.suggestedPresets).toHaveLength(3)
				expect(promptCountdown.suggestedPresets[0]?.examDate).toBe("2026-12-20")
			}
		}

		const customCountdown = resolveStudentExamCountdown(
			{
				...baseProfile,
				gradeOrTrack: "grade_10",
				customExamCountdown: {
					title: "Thi Cuối kỳ I môn Hóa",
					examDate: "2026-12-18"
				}
			},
			"2026-11-22",
			"vi"
		)
		expect(customCountdown.kind).toBe("custom_exam")
		if (customCountdown.kind === "custom_exam") {
			expect(customCountdown.daysRemaining).toBe(26)
			expect(customCountdown.isPast).toBe(false)
			expect(customCountdown.hasNationalDefault).toBe(false)
		}

		const pastCustomCountdown = resolveStudentExamCountdown(
			{
				...baseProfile,
				gradeOrTrack: "grade_10",
				customExamCountdown: {
					title: "Thi Giữa kỳ I",
					examDate: "2026-11-01"
				}
			},
			"2026-11-22",
			"vi"
		)
		expect(pastCustomCountdown.kind).toBe("custom_exam")
		if (pastCustomCountdown.kind === "custom_exam") {
			expect(pastCustomCountdown.daysRemaining).toBe(0)
			expect(pastCustomCountdown.isPast).toBe(true)
		}

		const presetsEn = suggestUpcomingSemesterExamPresets("2026-02-10", "en")
		expect(presetsEn[0]?.title).toBe("Semester 2 Midterm")
	})

	it("prioritizes mistake repair, then due flashcards, then focus concepts in buildPersonalizedHomeFeed", () => {
		const userId = UserId.makeUnsafe("user-minh")
		const profile = {
			...createDefaultUserAcademicProfile(userId),
			gradeOrTrack: "grade_12" as const,
			focusSubjects: ["physics" as const, "chemistry" as const],
			focusedTopicSlugs: ["phys-12-wave"]
		}
		const packs = [
			makeSamplePack("chem-10-mol", "chemistry", "grade_10", "Tính khối lượng mol"),
			makeSamplePack("phys-12-wave", "physics", "grade_12", "Sóng cơ học"),
			makeSamplePack("math-12-deriv", "math", "grade_12", "Đạo hàm và cực trị")
		]
		const emptyProgress = createEmptyLearningLoopState(userId)

		const freshFeed = buildPersonalizedHomeFeed({
			packs,
			profile,
			progress: emptyProgress,
			communityThreads: [
				{
					thread: {
						threadId: ThreadId.makeUnsafe("t-1"),
						authorId: userId,
						category: "concept_question",
						conceptId: ConceptId.makeUnsafe("phys-12-wave"),
						title: "Mẹo xác định độ lệch pha sóng cơ",
						bodyMarkdown: "Làm sao nhớ nhanh?",
						replyCount: 4,
						isHidden: false,
						createdAtEpochMs: 1_700_000_000_000
					},
					replies: [
						{
							replyId: ReplyId.makeUnsafe("r-1"),
							threadId: ThreadId.makeUnsafe("t-1"),
							authorId: userId,
							analogyMarkdown: "Như hai chiếc phao nhấp nhô.",
							backwardHintMarkdown: "Tìm bước sóng trước.",
							helpfulCount: 3,
							createdAtEpochMs: 1_700_000_010_000
						}
					]
				}
			],
			todayIsoDate: "2026-11-22",
			nowEpochMs: 1_700_000_100_000,
			locale: "vi"
		})
		expect(freshFeed.focusTopics[0]?.conceptId).toBe("phys-12-wave")
		expect(freshFeed.studyAdvice.kind).toBe("start_first_lesson")
		expect(freshFeed.trendingItems[0]?.kind).toBe("community_thread")
		expect(freshFeed.featuredStories.length).toBe(3)

		const failedProgress = recordConceptAttemptOutcome(emptyProgress, {
			conceptId: ConceptId.makeUnsafe("chem-10-mol"),
			conceptTitle: "Tính khối lượng mol",
			subject: "chemistry",
			exerciseId: "ex-1",
			failedNodeId: BackwardNodeId.makeUnsafe("node-molar-mass"),
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Tính khối lượng Fe",
			repairHintMarkdown: "Nhớ chia đúng nguyên tử khối M.",
			timestampEpochMs: 1_700_000_000_000
		})
		const repairFeed = buildPersonalizedHomeFeed({
			packs,
			profile,
			progress: failedProgress,
			communityThreads: [],
			todayIsoDate: "2026-11-22",
			nowEpochMs: 1_700_000_100_000,
			locale: "vi"
		})
		expect(repairFeed.studyAdvice.kind).toBe("repair_mistake")
		expect(repairFeed.pendingMistakesCount).toBe(1)

		const mistakeId = failedProgress.mistakeQueue[0]!.mistakeId
		const repaired = markMistakeRepaired(
			failedProgress,
			mistakeId,
			1_700_000_050_000
		)
		expect(
			repaired.mistakeQueue.filter((m) => m.status === "needs_repair")
		).toHaveLength(0)

		const reopened = reopenRepairedMistake(repaired, mistakeId)
		expect(
			reopened.mistakeQueue.filter((m) => m.status === "needs_repair")
		).toHaveLength(1)
		expect(reopened.xpCounters?.repairedMistakeIds).not.toContain(mistakeId)
		expect(
			reopened.mastery.find((m) => m.conceptId === "chem-10-mol")
				?.lastFailedNodeId
		).toBe("node-molar-mass")
	})
})
