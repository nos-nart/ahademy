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
		.replace(/\s*[\p{L}%°ΩΩμµ/⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻^]+(?:\d+)?\s*$/u, "")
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

export const scoreExamQuestion = (
	question: ExamQuestion,
	answer: ExamQuestionAnswer | undefined,
	options: { readonly subject: Subject }
): QuestionScoreDetail => {
	const baseConcept =
		question.conceptId !== undefined ? { conceptId: question.conceptId } : {}

	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: (mc) => {
			const maxPoints = 0.25
			const isCorrect =
				answer?._tag === "MultipleChoiceAnswer" &&
				answer.selectedOptionIndex === mc.correctOptionIndex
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
				answer?._tag === "TrueFalseClusterAnswer"
					? scoreTrueFalseCluster(expected, answer.choices)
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
				answer?._tag === "ShortResponseAnswer"
					? normalizeShortResponseNumber(answer.rawText)
					: null
			const isCorrect =
				parsed !== null &&
				Math.abs(parsed - sr.expectedNumericAnswer) <= sr.tolerance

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
