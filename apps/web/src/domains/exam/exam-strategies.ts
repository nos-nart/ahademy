import type { I18nMessages } from "../../i18n"

export type ExamStrategyPhase = "first_pass" | "second_pass" | "final_review"

export interface ExamStrategyItem {
	readonly id: string
	readonly icon: "layers" | "bookmark" | "pencil" | "refresh" | "sparkles" | "shield"
	readonly title: string
	readonly summary: string
	readonly evidence: string
	readonly citation: string
}

export interface ExamPhaseSpotlight {
	readonly phase: ExamStrategyPhase
	readonly label: string
	readonly body: string
}

export function resolveExamStrategyPhase(params: {
	readonly remainingSeconds: number
	readonly durationSeconds: number
	readonly answeredCount: number
	readonly totalQuestions: number
	readonly flaggedCount: number
}): ExamStrategyPhase {
	const { remainingSeconds, durationSeconds, answeredCount, totalQuestions, flaggedCount } = params
	if (
		remainingSeconds <= 900 ||
		remainingSeconds <= durationSeconds * 0.2 ||
		(totalQuestions > 0 && answeredCount >= totalQuestions)
	) {
		return "final_review"
	}
	if (
		(totalQuestions > 0 && answeredCount >= Math.ceil(totalQuestions * 0.5)) ||
		flaggedCount > 0 ||
		remainingSeconds <= durationSeconds * 0.6
	) {
		return "second_pass"
	}
	return "first_pass"
}

export function getExamPhaseSpotlight(
	phase: ExamStrategyPhase,
	examCopy: I18nMessages["exam"]
): ExamPhaseSpotlight {
	switch (phase) {
		case "first_pass":
			return {
				phase,
				label: examCopy.strategyPhaseFirstLabel,
				body: examCopy.strategyPhaseFirstBody
			}
		case "second_pass":
			return {
				phase,
				label: examCopy.strategyPhaseSecondLabel,
				body: examCopy.strategyPhaseSecondBody
			}
		case "final_review":
			return {
				phase,
				label: examCopy.strategyPhaseFinalLabel,
				body: examCopy.strategyPhaseFinalBody
			}
	}
}

export function getExamStrategyItems(
	examCopy: I18nMessages["exam"],
	includeThptScoring: boolean
): ReadonlyArray<ExamStrategyItem> {
	const baseItems: ReadonlyArray<ExamStrategyItem> = [
		{
			id: "twoPass",
			icon: "layers",
			title: examCopy.strategyTwoPassTitle,
			summary: examCopy.strategyTwoPassSummary,
			evidence: examCopy.strategyTwoPassEvidence,
			citation: examCopy.strategyTwoPassCitation
		},
		{
			id: "incubation",
			icon: "bookmark",
			title: examCopy.strategyIncubationTitle,
			summary: examCopy.strategyIncubationSummary,
			evidence: examCopy.strategyIncubationEvidence,
			citation: examCopy.strategyIncubationCitation
		},
		{
			id: "offload",
			icon: "pencil",
			title: examCopy.strategyOffloadTitle,
			summary: examCopy.strategyOffloadSummary,
			evidence: examCopy.strategyOffloadEvidence,
			citation: examCopy.strategyOffloadCitation
		},
		{
			id: "revision",
			icon: "refresh",
			title: examCopy.strategyRevisionTitle,
			summary: examCopy.strategyRevisionSummary,
			evidence: examCopy.strategyRevisionEvidence,
			citation: examCopy.strategyRevisionCitation
		},
		{
			id: "reappraisal",
			icon: "sparkles",
			title: examCopy.strategyReappraisalTitle,
			summary: examCopy.strategyReappraisalSummary,
			evidence: examCopy.strategyReappraisalEvidence,
			citation: examCopy.strategyReappraisalCitation
		}
	]
	if (!includeThptScoring) {
		return baseItems
	}
	return [
		...baseItems,
		{
			id: "thptScoring",
			icon: "shield",
			title: examCopy.strategyThptScoringTitle,
			summary: examCopy.strategyThptScoringSummary,
			evidence: examCopy.strategyThptScoringEvidence,
			citation: examCopy.strategyThptScoringCitation
		}
	]
}
