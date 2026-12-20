import { Schema } from "effect"
import { ExamQuestion, type Subject } from "./curriculum"
import { ConceptId, QuestionId } from "./ids"
import type { MockExam, ShortResponseQuestion } from "./rpc/admin-rpcs"

export const MultipleChoiceAnswer = Schema.Struct({
	_tag: Schema.Literal("MultipleChoiceAnswer"),
	questionId: QuestionId,
	selectedOptionIndex: Schema.Literals([0, 1, 2, 3])
})
export type MultipleChoiceAnswer = typeof MultipleChoiceAnswer.Type

export const TrueFalseChoice = Schema.NullOr(Schema.Boolean)

export const TrueFalseClusterAnswer = Schema.Struct({
	_tag: Schema.Literal("TrueFalseClusterAnswer"),
	questionId: QuestionId,
	choices: Schema.Tuple([
		TrueFalseChoice,
		TrueFalseChoice,
		TrueFalseChoice,
		TrueFalseChoice
	])
})
export type TrueFalseClusterAnswer = typeof TrueFalseClusterAnswer.Type

export const ShortResponseAnswer = Schema.Struct({
	_tag: Schema.Literal("ShortResponseAnswer"),
	questionId: QuestionId,
	rawText: Schema.String
})
export type ShortResponseAnswer = typeof ShortResponseAnswer.Type

export const ExamQuestionAnswer = Schema.Union([
	MultipleChoiceAnswer,
	TrueFalseClusterAnswer,
	ShortResponseAnswer
]).pipe(Schema.toTaggedUnion("_tag"))
export type ExamQuestionAnswer = typeof ExamQuestionAnswer.Type

export const QuestionScoreDetail = Schema.Struct({
	questionId: QuestionId,
	pointsEarned: Schema.Number,
	maxPoints: Schema.Number,
	isFullyCorrect: Schema.Boolean,
	conceptId: Schema.optional(ConceptId)
})
export type QuestionScoreDetail = typeof QuestionScoreDetail.Type

export const ExamScoreSummary = Schema.Struct({
	totalScore: Schema.Number,
	maxScore: Schema.Number,
	correctQuestionCount: Schema.Int,
	details: Schema.Array(QuestionScoreDetail),
	missedQuestionIds: Schema.Array(QuestionId),
	missedConceptIds: Schema.Array(ConceptId)
})
export type ExamScoreSummary = typeof ExamScoreSummary.Type

const TRUE_FALSE_POINTS_BY_CORRECT_COUNT: readonly [
	number,
	number,
	number,
	number,
	number
] = [0, 0.1, 0.25, 0.5, 1.0]

export const scoreTrueFalseCluster = (
	expected: readonly [boolean, boolean, boolean, boolean],
	choices: readonly [
		boolean | null,
		boolean | null,
		boolean | null,
		boolean | null
	]
): number => {
	let correctCount = 0
	for (let idx = 0; idx < 4; idx += 1) {
		const choice = choices[idx]
		const exp = expected[idx]
		if (choice !== undefined && choice !== null && choice === exp) {
			correctCount += 1
		}
	}
	return TRUE_FALSE_POINTS_BY_CORRECT_COUNT[correctCount] ?? 0
}

const STRICT_DECIMAL_NUMBER_REGEX = /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/

export const normalizeShortResponseNumber = (raw: string): number | null => {
	const normalizedMinus = raw.replace(/[\u2212\u2013\u2014]/g, "-").trim()
	if (
		normalizedMinus.length === 0 ||
		/^[+-]?0[xbo]/i.test(normalizedMinus) ||
		/\d[eE][+-]?\d+$/.test(normalizedMinus)
	) {
		return null
	}
	const withoutTrailingUnit = normalizedMinus
		.replace(/\s*[\p{L}%°ΩΩμµ][\p{L}%°ΩΩμµ/⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻^]*(?:\d+)?\s*$/u, "")
		.trim()
	if (!STRICT_DECIMAL_NUMBER_REGEX.test(withoutTrailingUnit)) {
		return null
	}
	const parsed = Number(withoutTrailingUnit.replaceAll(",", "."))
	if (!Number.isFinite(parsed)) {
		return null
	}
	return Object.is(parsed, -0) ? 0 : parsed
}

export const resolveShortResponseMaxPoints = (
	subject: Subject,
	question?: Pick<ShortResponseQuestion, "maxPoints"> | undefined
): number => {
	if (
		question?.maxPoints !== undefined &&
		Number.isFinite(question.maxPoints) &&
		question.maxPoints > 0
	) {
		return question.maxPoints
	}
	if (
		subject === "physics" ||
		subject === "chemistry" ||
		subject === "biology"
	) {
		return 0.25
	}
	return 0.5
}

export interface ThptPart3GridValidation {
	readonly isValid: boolean
	readonly normalizedText: string
	readonly reason?: "empty" | "exceeds_4_chars" | "invalid_format"
}

export const validateThptPart3GridInput = (
	rawText: string
): ThptPart3GridValidation => {
	const trimmed = rawText.trim().replace(/,/g, ".")
	if (trimmed.length === 0) {
		return { isValid: false, normalizedText: "", reason: "empty" }
	}
	if (trimmed.length > 4) {
		return {
			isValid: false,
			normalizedText: trimmed,
			reason: "exceeds_4_chars"
		}
	}
	if (!/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
		return {
			isValid: false,
			normalizedText: trimmed,
			reason: "invalid_format"
		}
	}
	return { isValid: true, normalizedText: trimmed }
}

export function getExamPaperSectionHeading(question: ExamQuestion): string {
	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: () =>
			"PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn",
		TrueFalseClusterQuestion: () => "PHẦN II. Câu trắc nghiệm đúng sai",
		ShortResponseQuestion: () => "PHẦN III. Câu trắc nghiệm trả lời ngắn"
	})
}

export function getExamQuestionPartKind(
	question: ExamQuestion
): "part1" | "part2" | "part3" {
	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: () => "part1" as const,
		TrueFalseClusterQuestion: () => "part2" as const,
		ShortResponseQuestion: () => "part3" as const
	})
}

export function partitionExamQuestionsByPart(
	questions: ReadonlyArray<ExamQuestion>
): {
	readonly part1: ReadonlyArray<
		Extract<ExamQuestion, { readonly _tag: "MultipleChoiceQuestion" }>
	>
	readonly part2: ReadonlyArray<
		Extract<ExamQuestion, { readonly _tag: "TrueFalseClusterQuestion" }>
	>
	readonly part3: ReadonlyArray<
		Extract<ExamQuestion, { readonly _tag: "ShortResponseQuestion" }>
	>
} {
	const part1: Array<
		Extract<ExamQuestion, { readonly _tag: "MultipleChoiceQuestion" }>
	> = []
	const part2: Array<
		Extract<ExamQuestion, { readonly _tag: "TrueFalseClusterQuestion" }>
	> = []
	const part3: Array<
		Extract<ExamQuestion, { readonly _tag: "ShortResponseQuestion" }>
	> = []
	for (const question of questions) {
		ExamQuestion.match(question, {
			MultipleChoiceQuestion: (mc) => {
				part1.push(mc)
			},
			TrueFalseClusterQuestion: (tf) => {
				part2.push(tf)
			},
			ShortResponseQuestion: (sr) => {
				part3.push(sr)
			}
		})
	}
	return { part1, part2, part3 }
}

export function getExamQuestionSectionNumber(
	questions: ReadonlyArray<ExamQuestion>,
	index: number
): number {
	const current = questions[index]
	if (current === undefined) {
		return index + 1
	}
	const targetKind = getExamQuestionPartKind(current)
	let count = 0
	for (let i = 0; i <= index; i += 1) {
		const item = questions[i]
		if (item !== undefined && getExamQuestionPartKind(item) === targetKind) {
			count += 1
		}
	}
	return count
}

const PLACEHOLDER_EXPLANATION_REGEX =
	/^(?:Đáp án đúng:\s*(?:[ABCD]|a\)\s*(?:Đúng|Sai),\s*b\)\s*(?:Đúng|Sai),\s*c\)\s*(?:Đúng|Sai),\s*d\)\s*(?:Đúng|Sai)|[+-]?\d+(?:[.,]\d+)?)\.?|Đáp số đúng:\s*[+-]?\d+(?:[.,]\d+)?\.?|Đáp án:\s*(?:a\)\s*[ĐS],\s*b\)\s*[ĐS],\s*c\)\s*[ĐS],\s*d\)\s*[ĐS]|[+-]?\d+(?:[.,]\d+)?)\.?)$/u

export function syncPlaceholderAnswerExplanation(
	question: ExamQuestion
): ExamQuestion {
	const trimmed = question.explanationMarkdown.trim()
	if (trimmed.length > 0 && !PLACEHOLDER_EXPLANATION_REGEX.test(trimmed)) {
		return question
	}
	const letters = ["A", "B", "C", "D"] as const
	const keys = ["a", "b", "c", "d"] as const
	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: (mc): ExamQuestion => ({
			...mc,
			explanationMarkdown: `Đáp án đúng: ${letters[mc.correctOptionIndex] ?? "A"}.`
		}),
		TrueFalseClusterQuestion: (tf): ExamQuestion => ({
			...tf,
			explanationMarkdown: `Đáp án đúng: ${tf.statements
				.map((s, idx) => `${keys[idx] ?? "a"}) ${s.isTrue ? "Đúng" : "Sai"}`)
				.join(", ")}.`
		}),
		ShortResponseQuestion: (sr): ExamQuestion => ({
			...sr,
			explanationMarkdown: `Đáp án đúng: ${String(sr.expectedNumericAnswer)}.`
		})
	})
}

export const scoreExamQuestion = (
	question: ExamQuestion,
	answer: ExamQuestionAnswer | undefined,
	options: { readonly subject: Subject }
): QuestionScoreDetail => {
	const baseConcept =
		question.conceptId !== undefined ? { conceptId: question.conceptId } : {}
	const matchedAnswer =
		answer !== undefined && answer.questionId === question.questionId
			? answer
			: undefined

	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: (mc) => {
			const maxPoints = 0.25
			const isCorrect =
				matchedAnswer !== undefined &&
				ExamQuestionAnswer.match(matchedAnswer, {
					MultipleChoiceAnswer: (a) =>
						a.selectedOptionIndex === mc.correctOptionIndex,
					TrueFalseClusterAnswer: () => false,
					ShortResponseAnswer: () => false
				})
			return {
				questionId: mc.questionId,
				pointsEarned: isCorrect ? maxPoints : 0,
				maxPoints,
				isFullyCorrect: isCorrect,
				...baseConcept
			}
		},
		TrueFalseClusterQuestion: (tf) => {
			const maxPoints = 1.0
			const expected: readonly [boolean, boolean, boolean, boolean] = [
				tf.statements[0].isTrue,
				tf.statements[1].isTrue,
				tf.statements[2].isTrue,
				tf.statements[3].isTrue
			]
			const pointsEarned =
				matchedAnswer !== undefined
					? ExamQuestionAnswer.match(matchedAnswer, {
							TrueFalseClusterAnswer: (a) =>
								scoreTrueFalseCluster(expected, a.choices),
							MultipleChoiceAnswer: () => 0,
							ShortResponseAnswer: () => 0
						})
					: 0
			return {
				questionId: tf.questionId,
				pointsEarned,
				maxPoints,
				isFullyCorrect: pointsEarned === maxPoints,
				...baseConcept
			}
		},
		ShortResponseQuestion: (sr) => {
			const maxPoints = resolveShortResponseMaxPoints(options.subject, sr)
			const parsed =
				matchedAnswer !== undefined
					? ExamQuestionAnswer.match(matchedAnswer, {
							ShortResponseAnswer: (a) =>
								normalizeShortResponseNumber(a.rawText),
							MultipleChoiceAnswer: () => null,
							TrueFalseClusterAnswer: () => null
						})
					: null
			const safeTolerance =
				Number.isFinite(sr.tolerance) && sr.tolerance >= 0 ? sr.tolerance : 0
			const isCorrect =
				parsed !== null &&
				Number.isFinite(sr.expectedNumericAnswer) &&
				Math.abs(parsed - sr.expectedNumericAnswer) <= safeTolerance + 1e-9

			return {
				questionId: sr.questionId,
				pointsEarned: isCorrect ? maxPoints : 0,
				maxPoints,
				isFullyCorrect: isCorrect,
				...baseConcept
			}
		}
	})
}

export const scoreMockExam = (
	exam: MockExam,
	answers: ReadonlyArray<ExamQuestionAnswer>
): ExamScoreSummary => {
	const answersById = new Map<QuestionId, ExamQuestionAnswer>(
		answers.map((answer) => [answer.questionId, answer])
	)

	const details: Array<QuestionScoreDetail> = []
	const missedQuestionIds: Array<QuestionId> = []
	const missedConceptSet = new Set<ConceptId>()
	let totalScore = 0
	let maxScore = 0
	let correctQuestionCount = 0

	for (const question of exam.questions) {
		const detail = scoreExamQuestion(
			question,
			answersById.get(question.questionId),
			{ subject: exam.subject }
		)
		details.push(detail)
		totalScore = Number((totalScore + detail.pointsEarned).toFixed(4))
		maxScore = Number((maxScore + detail.maxPoints).toFixed(4))

		if (detail.isFullyCorrect) {
			correctQuestionCount += 1
		} else {
			missedQuestionIds.push(question.questionId)
			if (question.conceptId !== undefined) {
				missedConceptSet.add(question.conceptId)
			}
		}
	}

	return {
		totalScore,
		maxScore,
		correctQuestionCount,
		details,
		missedQuestionIds,
		missedConceptIds: Array.from(missedConceptSet)
	}
}
