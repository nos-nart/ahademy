import type { ConceptPack, Subject } from "../../curriculum"
import type { ConceptId } from "../../ids"
import { permuteThreeOptions } from "../curriculum/active-intuition"
import {
	SpacedReviewCardState,
	type StudentLearningLoopState,
	type StudentMistakeItem
} from "./learning-loop-schemas"

export { SpacedReviewCardState }

export const RELEARNING_DELAY_MS = 10 * 60 * 1000
export const EARLY_REVIEW_COMPACT_GUARD_MS = 12 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

const matchesReviewCard = (
	r: SpacedReviewCardState,
	conceptId: ConceptId,
	cardId: string
): boolean => r.cardId === cardId && (r.conceptId === conceptId || !r.conceptId)

export function scheduleSpacedReviewCard(
	prev: SpacedReviewCardState | undefined,
	input: {
		readonly cardId: string
		readonly conceptId: ConceptId
		readonly conceptTitle: string
		readonly subject: Subject
		readonly knewIt: boolean
		readonly reviewedAtEpochMs: number
	}
): SpacedReviewCardState {
	const now = Number.isFinite(input.reviewedAtEpochMs)
		? Math.trunc(input.reviewedAtEpochMs)
		: Date.now()
	const prevEase = prev?.easeFactor ?? 2.3
	const prevReps = prev?.repetitions ?? 0
	const prevLapses = prev?.lapses ?? 0
	const prevInterval = prev?.intervalDays ?? 0

	if (!input.knewIt) {
		const nextEase = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)))
		return {
			cardId: input.cardId,
			conceptId: input.conceptId,
			conceptTitle: input.conceptTitle,
			subject: input.subject,
			intervalDays: 0,
			easeFactor: nextEase,
			repetitions: 0,
			lapses: prevLapses + 1,
			lastReviewedAtEpochMs: now,
			dueAtEpochMs: now + RELEARNING_DELAY_MS
		}
	}

	if (
		prev !== undefined &&
		prev.repetitions >= 1 &&
		prev.dueAtEpochMs - now > EARLY_REVIEW_COMPACT_GUARD_MS
	) {
		return {
			cardId: input.cardId,
			conceptId: input.conceptId,
			conceptTitle: input.conceptTitle,
			subject: input.subject,
			intervalDays: Math.max(1, prevInterval),
			easeFactor: prevEase,
			repetitions: prevReps,
			lapses: prevLapses,
			lastReviewedAtEpochMs: now,
			dueAtEpochMs: prev.dueAtEpochMs
		}
	}

	const nextReps = prevReps + 1
	const nextEase = Math.min(2.8, Number((prevEase + 0.1).toFixed(2)))
	const nextIntervalDays =
		nextReps === 1
			? 1
			: nextReps === 2
				? 3
				: Math.min(90, Math.max(4, Math.round(prevInterval * nextEase)))

	return {
		cardId: input.cardId,
		conceptId: input.conceptId,
		conceptTitle: input.conceptTitle,
		subject: input.subject,
		intervalDays: nextIntervalDays,
		easeFactor: nextEase,
		repetitions: nextReps,
		lapses: prevLapses,
		lastReviewedAtEpochMs: now,
		dueAtEpochMs: now + nextIntervalDays * DAY_MS
	}
}

export function recordFlashcardReviewOutcome(
	state: StudentLearningLoopState,
	input: {
		readonly cardId: string
		readonly conceptId: ConceptId
		readonly conceptTitle: string
		readonly subject: Subject
		readonly knewIt: boolean
		readonly reviewedAtEpochMs?: number | undefined
	}
): StudentLearningLoopState {
	const reviewedAtEpochMs = input.reviewedAtEpochMs ?? Date.now()
	const existingList = state.spacedReviews ?? []
	const prev =
		existingList.find(
			(r) => r.cardId === input.cardId && r.conceptId === input.conceptId
		) ??
		existingList.find((r) =>
			matchesReviewCard(r, input.conceptId, input.cardId)
		)
	const updated = scheduleSpacedReviewCard(prev, {
		cardId: input.cardId,
		conceptId: input.conceptId,
		conceptTitle: input.conceptTitle,
		subject: input.subject,
		knewIt: input.knewIt,
		reviewedAtEpochMs
	})
	const nextReviews =
		prev !== undefined
			? [
					...existingList.filter(
						(r) => !matchesReviewCard(r, input.conceptId, input.cardId)
					),
					updated
				]
			: [...existingList, updated]
	return {
		...state,
		spacedReviews: nextReviews
	}
}

export function listDueSpacedReviewCards(
	state: StudentLearningLoopState,
	nowEpochMs = Date.now()
): ReadonlyArray<SpacedReviewCardState> {
	const safeNow = Number.isFinite(nowEpochMs) ? nowEpochMs : Date.now()
	return [...(state.spacedReviews ?? [])]
		.filter((card) => card.dueAtEpochMs <= safeNow)
		.sort((a, b) => a.dueAtEpochMs - b.dueAtEpochMs)
}

export interface MistakeTransferCheck {
	readonly mistakeId: string
	readonly promptMarkdown: string
	readonly options: readonly [string, string, string]
	readonly correctOptionIndex: 0 | 1 | 2
	readonly explanationMarkdown: string
}

export function deriveMistakeTransferCheck(
	mistake: StudentMistakeItem,
	pack: ConceptPack | undefined,
	locale: "vi" | "en" = "vi"
): MistakeTransferCheck {
	const matchingType =
		pack?.problemTypes?.find((pt) => pt.typeId === mistake.problemTypeId) ??
		pack?.problemTypes?.[0]
	const goalNode = pack?.backwardTree.nodes.find((n) => n._tag === "GoalNode")
	const primaryRule =
		(goalNode?._tag === "GoalNode"
			? pack?.backwardTree.nodes.find(
					(n) =>
						n._tag === "FormulaOrRuleNode" &&
						n.nodeId === goalNode.correctRuleNodeId
				)
			: undefined) ??
		pack?.backwardTree.nodes.find((n) => n._tag === "FormulaOrRuleNode")
	const coreSignal =
		matchingType?.recognitionSignals ??
		(primaryRule?._tag === "FormulaOrRuleNode"
			? `$${primaryRule.formulaLatex}$ — ${primaryRule.explanation}`
			: mistake.repairHintMarkdown)

	const rawOptions: readonly [string, string, string] =
		locale === "en"
			? [
					coreSignal,
					"Substitute initial numbers directly without checking conservation or domain constraints",
					"Ignore units and stoichiometric or sign relationships between variables"
				]
			: [
					coreSignal,
					"Thay thẳng các con số đầu bài mà không kiểm tra điều kiện bảo toàn / tập xác định",
					"Bỏ qua dấu đại số, hệ số tỉ lượng hoặc đơn vị chuẩn trước khi biến đổi"
				]

	const permuted = permuteThreeOptions(
		rawOptions,
		0,
		`transfer:${mistake.mistakeId}:${locale}`
	)

	return {
		mistakeId: mistake.mistakeId,
		promptMarkdown:
			locale === "en"
				? `**Quick Transfer Check:** Before clearing "${mistake.promptSummary}", which core principle or recognition condition must hold?`
				: `**Kiểm tra hiểu bản chất (1 câu):** Trước khi đóng điểm hổng "${mistake.promptSummary}", nguyên tắc hoặc dấu hiệu cốt lõi nào bắt buộc phải kiểm tra?`,
		options: permuted.options,
		correctOptionIndex: permuted.correctOptionIndex,
		explanationMarkdown: mistake.repairHintMarkdown
	}
}
