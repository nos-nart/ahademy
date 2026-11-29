import {
	type ConceptPack,
	type StudentGradeTrack,
	type Subject
} from "../../curriculum"
import type { ConceptId } from "../../ids"
import type { ThreadWithReplies } from "../../rpc/community-rpcs"
import type { ConceptMasteryRecord } from "../../rpc/progress-rpcs"
import {
	type CustomExamCountdown,
	isGuestAcademicProfile,
	type UserAcademicProfile
} from "../identity/academic-profile"
import { buildWeaknessRepairBrief } from "../progress/gamification-and-repair-brief"
import type { StudentLearningLoopState } from "../progress/learning-loop-schemas"
import { listDueSpacedReviewCards } from "../progress/spaced-repetition"
import {
	diffIsoDatesInDays,
	type IsoDateString,
	parseIsoDateParts
} from "../schedule/schema"

export type NationalExamMilestoneId =
	| "thpt_national_exam"
	| "grade_10_entrance_exam"
	| "grade_6_clc_entrance_exam"

export interface SemesterExamPreset {
	readonly presetId: string
	readonly title: string
	readonly examDate: IsoDateString
	readonly daysRemaining: number
}

export type StudentExamCountdown =
	| {
			readonly kind: "national_milestone"
			readonly milestoneId: NationalExamMilestoneId
			readonly title: string
			readonly subtitle: string
			readonly examDate: IsoDateString
			readonly daysRemaining: number
			readonly gradeOrTrack: StudentGradeTrack
	  }
	| {
			readonly kind: "custom_exam"
			readonly title: string
			readonly examDate: IsoDateString
			readonly daysRemaining: number
			readonly isPast: boolean
			readonly gradeOrTrack: StudentGradeTrack
			readonly hasNationalDefault: boolean
	  }
	| {
			readonly kind: "prompt_semester_exam"
			readonly gradeOrTrack: StudentGradeTrack
			readonly isGuestUndecided: boolean
			readonly suggestedPresets: ReadonlyArray<SemesterExamPreset>
	  }

function formatIsoCalendarDate(
	year: number,
	month: number,
	day: number
): IsoDateString {
	return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

function nextAnnualDateOnOrAfter(
	todayIsoDate: IsoDateString,
	month: number,
	day: number
): IsoDateString {
	const parts = parseIsoDateParts(todayIsoDate) ?? {
		year: 2026,
		month: 1,
		day: 1
	}
	const thisYearCandidate = formatIsoCalendarDate(parts.year, month, day)
	if (diffIsoDatesInDays(todayIsoDate, thisYearCandidate) >= 0) {
		return thisYearCandidate
	}
	return formatIsoCalendarDate(parts.year + 1, month, day)
}

export function getNationalExamMilestoneForGrade(
	gradeOrTrack: StudentGradeTrack
): NationalExamMilestoneId | null {
	if (gradeOrTrack === "grade_12" || gradeOrTrack === "university_prep") {
		return "thpt_national_exam"
	}
	if (gradeOrTrack === "grade_9" || gradeOrTrack === "grade_10_entrance_prep") {
		return "grade_10_entrance_exam"
	}
	if (gradeOrTrack === "grade_6_clc_prep") {
		return "grade_6_clc_entrance_exam"
	}
	return null
}

interface NationalMilestoneSpec {
	readonly month: number
	readonly day: number
	readonly viTitle: string
	readonly enTitle: string
	readonly viSubtitle: string
	readonly enSubtitle: string
}

const NATIONAL_MILESTONE_SPEC = {
	thpt_national_exam: {
		month: 6,
		day: 26,
		viTitle: "Kỳ thi Tốt nghiệp THPT Quốc gia",
		enTitle: "National High School & University Entrance Exam",
		viSubtitle: "Mốc thi dự kiến cuối tháng 6 • Giữ nhịp luyện đề đều mỗi ngày",
		enSubtitle: "Projected late-June sitting • Keep a steady daily drill rhythm"
	},
	grade_10_entrance_exam: {
		month: 6,
		day: 6,
		viTitle: "Kỳ thi Tuyển sinh vào Lớp 10",
		enTitle: "Grade 10 High School Entrance Exam",
		viSubtitle: "Mốc thi dự kiến đầu tháng 6 • Chắc gốc Toán, Lý, Hóa, KHTN",
		enSubtitle: "Projected early-June sitting • Master core STEM foundations"
	},
	grade_6_clc_entrance_exam: {
		month: 6,
		day: 2,
		viTitle: "Kỳ thi vào Lớp 6 Chất lượng cao",
		enTitle: "Selective Grade 6 Entrance Exam",
		viSubtitle: "Mốc thi dự kiến đầu tháng 6 • Luyện tư duy giải toán suy luận ngược",
		enSubtitle: "Projected early-June sitting • Sharpen logical problem solving"
	}
} as const satisfies Record<NationalExamMilestoneId, NationalMilestoneSpec>

export function suggestUpcomingSemesterExamPresets(
	todayIsoDate: IsoDateString,
	locale: "vi" | "en" = "vi"
): ReadonlyArray<SemesterExamPreset> {
	const rawCandidates = [
		{
			presetId: "midterm_1",
			month: 11,
			day: 5,
			viTitle: "Thi Giữa kỳ I",
			enTitle: "Semester 1 Midterm"
		},
		{
			presetId: "final_1",
			month: 12,
			day: 20,
			viTitle: "Thi Cuối kỳ I",
			enTitle: "Semester 1 Final"
		},
		{
			presetId: "midterm_2",
			month: 3,
			day: 15,
			viTitle: "Thi Giữa kỳ II",
			enTitle: "Semester 2 Midterm"
		},
		{
			presetId: "final_2",
			month: 5,
			day: 15,
			viTitle: "Thi Cuối kỳ II",
			enTitle: "Semester 2 Final"
		}
	] as const

	return rawCandidates
		.map((item) => {
			const examDate = nextAnnualDateOnOrAfter(
				todayIsoDate,
				item.month,
				item.day
			)
			return {
				presetId: item.presetId,
				title: locale === "en" ? item.enTitle : item.viTitle,
				examDate,
				daysRemaining: Math.max(0, diffIsoDatesInDays(todayIsoDate, examDate))
			}
		})
		.sort((a, b) => a.daysRemaining - b.daysRemaining)
		.slice(0, 3)
}

export function resolveStudentExamCountdown(
	profile: UserAcademicProfile | undefined,
	todayIsoDate: IsoDateString,
	locale: "vi" | "en" = "vi"
): StudentExamCountdown {
	const gradeOrTrack: StudentGradeTrack = profile?.gradeOrTrack ?? "grade_12"
	const nationalMilestone = getNationalExamMilestoneForGrade(gradeOrTrack)
	const custom: CustomExamCountdown | undefined = profile?.customExamCountdown

	if (custom !== undefined && custom.title.trim().length > 0) {
		const rawDelta = diffIsoDatesInDays(todayIsoDate, custom.examDate)
		return {
			kind: "custom_exam",
			title: custom.title.trim(),
			examDate: custom.examDate,
			daysRemaining: Math.max(0, rawDelta),
			isPast: rawDelta < 0,
			gradeOrTrack,
			hasNationalDefault: nationalMilestone !== null
		}
	}

	const isGuestUndecided =
		profile === undefined ||
		(isGuestAcademicProfile(profile) &&
			profile.preferProfileFilterOnHome !== true)

	if (isGuestUndecided) {
		const thptSpec = NATIONAL_MILESTONE_SPEC.thpt_national_exam
		const thptDate = nextAnnualDateOnOrAfter(
			todayIsoDate,
			thptSpec.month,
			thptSpec.day
		)
		const grade10Spec = NATIONAL_MILESTONE_SPEC.grade_10_entrance_exam
		const grade10Date = nextAnnualDateOnOrAfter(
			todayIsoDate,
			grade10Spec.month,
			grade10Spec.day
		)
		const nextSemester = suggestUpcomingSemesterExamPresets(
			todayIsoDate,
			locale
		)[0]
		const guestPresets: Array<SemesterExamPreset> = [
			{
				presetId: "thpt_national_exam",
				title: locale === "en" ? thptSpec.enTitle : thptSpec.viTitle,
				examDate: thptDate,
				daysRemaining: Math.max(0, diffIsoDatesInDays(todayIsoDate, thptDate))
			},
			{
				presetId: "grade_10_entrance_exam",
				title: locale === "en" ? grade10Spec.enTitle : grade10Spec.viTitle,
				examDate: grade10Date,
				daysRemaining: Math.max(
					0,
					diffIsoDatesInDays(todayIsoDate, grade10Date)
				)
			}
		]
		if (nextSemester !== undefined) {
			guestPresets.push(nextSemester)
		}
		return {
			kind: "prompt_semester_exam",
			gradeOrTrack,
			isGuestUndecided: true,
			suggestedPresets: guestPresets
		}
	}

	if (nationalMilestone !== null) {
		const spec = NATIONAL_MILESTONE_SPEC[nationalMilestone]
		const examDate = nextAnnualDateOnOrAfter(todayIsoDate, spec.month, spec.day)
		return {
			kind: "national_milestone",
			milestoneId: nationalMilestone,
			title: locale === "en" ? spec.enTitle : spec.viTitle,
			subtitle: locale === "en" ? spec.enSubtitle : spec.viSubtitle,
			examDate,
			daysRemaining: Math.max(0, diffIsoDatesInDays(todayIsoDate, examDate)),
			gradeOrTrack
		}
	}

	return {
		kind: "prompt_semester_exam",
		gradeOrTrack,
		isGuestUndecided: false,
		suggestedPresets: suggestUpcomingSemesterExamPresets(todayIsoDate, locale)
	}
}

export type HomeStudyAdvice =
	| {
			readonly kind: "repair_mistake"
			readonly conceptId: ConceptId
			readonly conceptTitle: string
			readonly subject: Subject
			readonly pendingMistakeCount: number
			readonly reasonMarkdown: string
	  }
	| {
			readonly kind: "due_flashcards"
			readonly conceptId: ConceptId
			readonly conceptTitle: string
			readonly dueCardCount: number
	  }
	| {
			readonly kind: "next_focus_concept"
			readonly conceptId: ConceptId
			readonly conceptTitle: string
			readonly subject: Subject
	  }
	| {
			readonly kind: "start_first_lesson"
			readonly conceptId?: ConceptId | undefined
			readonly conceptTitle?: string | undefined
			readonly subject?: Subject | undefined
	  }

export type HomeTrendingItem =
	| {
			readonly kind: "community_thread"
			readonly id: string
			readonly title: string
			readonly replyCount: number
			readonly helpfulVotes: number
			readonly conceptId?: ConceptId | undefined
			readonly subject?: Subject | undefined
	  }
	| {
			readonly kind: "concept_pack"
			readonly id: string
			readonly conceptId: ConceptId
			readonly title: string
			readonly subject: Subject
			readonly gradeOrTrack: string
			readonly exerciseCount: number
			readonly hasInteractiveLab: boolean
	  }

export function countConceptPackExercises(pack: ConceptPack): number {
	return (pack.problemTypes ?? []).reduce(
		(sum, pt) => sum + (pt.practiceExercises?.length ?? 0),
		0
	)
}

function scoreTrendingCandidate(pack: ConceptPack): number {
	return (
		(pack.interactiveLab !== undefined ? 4 : 0) +
		countConceptPackExercises(pack) +
		(pack.realWorldHook.phenomenonQuestion.trim().length > 0 ? 2 : 0)
	)
}

function toTrendingConceptItem(pack: ConceptPack): HomeTrendingItem {
	return {
		kind: "concept_pack",
		id: String(pack.conceptId),
		conceptId: pack.conceptId,
		title: pack.title,
		subject: pack.subject,
		gradeOrTrack: pack.gradeOrTrack,
		exerciseCount: countConceptPackExercises(pack),
		hasInteractiveLab: pack.interactiveLab !== undefined
	}
}

export interface PersonalizedHomeFeed {
	readonly countdown: StudentExamCountdown
	readonly studyAdvice: HomeStudyAdvice
	readonly focusTopics: ReadonlyArray<ConceptPack>
	readonly trendingItems: ReadonlyArray<HomeTrendingItem>
	readonly featuredStories: ReadonlyArray<ConceptPack>
	readonly masteredCount: number
	readonly completedExamCount: number
	readonly pendingMistakesCount: number
	readonly dueReviewCount: number
	readonly dueReviewConceptId?: ConceptId | undefined
}

function scoreFocusPack(
	pack: ConceptPack,
	profile: UserAcademicProfile | undefined,
	masteryByConceptId: ReadonlyMap<ConceptId, ConceptMasteryRecord>,
	pendingRepairConceptIds: ReadonlySet<ConceptId>
): number {
	let score = 0
	const focusedSlugs = new Set(profile?.focusedTopicSlugs ?? [])
	const focusSubjects = new Set(profile?.focusSubjects ?? [])

	if (
		focusedSlugs.has(pack.topicSlug) ||
		focusedSlugs.has(String(pack.conceptId))
	) {
		score += 40
	}
	if (pendingRepairConceptIds.has(pack.conceptId)) {
		score += 28
	}
	if (focusSubjects.has(pack.subject)) {
		score += 18
	}
	if (profile !== undefined && pack.gradeOrTrack === profile.gradeOrTrack) {
		score += 14
	}
	const mastery = masteryByConceptId.get(pack.conceptId)
	if (mastery === undefined) {
		score += 6
	} else if (mastery.attemptsCount > mastery.correctCount) {
		score += 12
	}
	if (pack.interactiveLab !== undefined) {
		score += 3
	}
	return score
}

export function buildPersonalizedHomeFeed(input: {
	readonly packs: ReadonlyArray<ConceptPack>
	readonly profile: UserAcademicProfile | undefined
	readonly progress: StudentLearningLoopState
	readonly communityThreads: ReadonlyArray<ThreadWithReplies>
	readonly todayIsoDate: IsoDateString
	readonly nowEpochMs?: number | undefined
	readonly locale?: "vi" | "en" | undefined
}): PersonalizedHomeFeed {
	const locale = input.locale ?? "vi"
	const countdown = resolveStudentExamCountdown(
		input.profile,
		input.todayIsoDate,
		locale
	)
	const repairBrief = buildWeaknessRepairBrief(input.progress)
	const dueCards = listDueSpacedReviewCards(input.progress, input.nowEpochMs)
	const masteryByConceptId = new Map(
		input.progress.mastery.map((item) => [item.conceptId, item])
	)
	const pendingRepairConceptIds = new Set(
		repairBrief.priorityMistakes.map((item) => item.conceptId)
	)

	const publishedPacks = input.packs.filter(
		(pack) => pack.status === undefined || pack.status === "published"
	)

	const rankedFocusTopics = [...publishedPacks]
		.sort((a, b) => {
			const diff =
				scoreFocusPack(b, input.profile, masteryByConceptId, pendingRepairConceptIds) -
				scoreFocusPack(a, input.profile, masteryByConceptId, pendingRepairConceptIds)
			if (diff !== 0) {
				return diff
			}
			return String(a.conceptId).localeCompare(String(b.conceptId))
		})
		.slice(0, 6)

	let studyAdvice: HomeStudyAdvice
	if (repairBrief.recommendedNextAction !== undefined) {
		const action = repairBrief.recommendedNextAction
		studyAdvice = {
			kind: "repair_mistake",
			conceptId: action.conceptId,
			conceptTitle: action.conceptTitle,
			subject: action.subject,
			pendingMistakeCount: repairBrief.pendingRepairCount,
			reasonMarkdown: action.reasonMarkdown
		}
	} else if (dueCards[0] !== undefined) {
		studyAdvice = {
			kind: "due_flashcards",
			conceptId: dueCards[0].conceptId,
			conceptTitle: dueCards[0].conceptTitle,
			dueCardCount: dueCards.length
		}
	} else if (rankedFocusTopics[0] !== undefined) {
		const nextPack =
			rankedFocusTopics.find((pack) => {
				const rec = masteryByConceptId.get(pack.conceptId)
				return rec === undefined || rec.correctCount === 0
			}) ?? rankedFocusTopics[0]
		studyAdvice = {
			kind:
				input.progress.mastery.length > 0
					? "next_focus_concept"
					: "start_first_lesson",
			conceptId: nextPack.conceptId,
			conceptTitle: nextPack.title,
			subject: nextPack.subject
		}
	} else {
		studyAdvice = { kind: "start_first_lesson" }
	}

	const packById = new Map(publishedPacks.map((pack) => [pack.conceptId, pack]))
	const threadTrending: Array<HomeTrendingItem> = [...input.communityThreads]
		.filter((entry) => !entry.thread.isHidden)
		.map((entry) => {
			const helpfulVotes = entry.replies.reduce(
				(sum, r) => sum + r.helpfulCount,
				0
			)
			const linkedPack =
				entry.thread.conceptId !== undefined
					? packById.get(entry.thread.conceptId)
					: undefined
			return {
				score: entry.thread.replyCount * 3 + helpfulVotes * 2 + 1,
				item: {
					kind: "community_thread" as const,
					id: String(entry.thread.threadId),
					title: entry.thread.title,
					replyCount: entry.thread.replyCount,
					helpfulVotes,
					conceptId: entry.thread.conceptId,
					subject: linkedPack?.subject
				}
			}
		})
		.sort((a, b) => b.score - a.score)
		.slice(0, 2)
		.map((entry) => entry.item)

	const seenSubjects = new Set<Subject>()
	const sortedConceptCandidates = [...publishedPacks].sort((a, b) => {
		const diff = scoreTrendingCandidate(b) - scoreTrendingCandidate(a)
		if (diff !== 0) {
			return diff
		}
		return String(a.conceptId).localeCompare(String(b.conceptId))
	})

	const diverseConceptTrending: Array<HomeTrendingItem> = []
	for (const pack of sortedConceptCandidates) {
		if (diverseConceptTrending.length >= 4 - threadTrending.length) {
			break
		}
		if (!seenSubjects.has(pack.subject)) {
			seenSubjects.add(pack.subject)
			diverseConceptTrending.push(toTrendingConceptItem(pack))
		}
	}
	for (const pack of sortedConceptCandidates) {
		if (diverseConceptTrending.length >= 4 - threadTrending.length) {
			break
		}
		if (
			!diverseConceptTrending.some(
				(item) => item.kind === "concept_pack" && item.conceptId === pack.conceptId
			)
		) {
			diverseConceptTrending.push(toTrendingConceptItem(pack))
		}
	}

	const featuredStories: Array<ConceptPack> = []
	const storySubjects = new Set<Subject>()
	for (const pack of publishedPacks) {
		if (pack.realWorldHook.phenomenonQuestion.trim().length === 0) {
			continue
		}
		if (!storySubjects.has(pack.subject)) {
			storySubjects.add(pack.subject)
			featuredStories.push(pack)
		}
		if (featuredStories.length >= 3) {
			break
		}
	}

	return {
		countdown,
		studyAdvice,
		focusTopics: rankedFocusTopics,
		trendingItems: [...threadTrending, ...diverseConceptTrending],
		featuredStories,
		masteredCount: input.progress.summary.masteredConceptCount,
		completedExamCount: input.progress.summary.completedExamCount,
		pendingMistakesCount: repairBrief.pendingRepairCount,
		dueReviewCount: dueCards.length,
		dueReviewConceptId: dueCards[0]?.conceptId
	}
}
