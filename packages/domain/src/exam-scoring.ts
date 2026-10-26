import { Schema } from "effect"
import { ConceptId, QuestionId } from "./ids"
import type {
	ExamQuestion,
	MockExam,
	MultipleChoiceQuestion,
	ShortResponseQuestion,
	TrueFalseClusterQuestion
} from "./rpc/admin-rpcs"

export interface ExamQuestionMatcher<R> {
	readonly MultipleChoiceQuestion: (question: MultipleChoiceQuestion) => R
	readonly TrueFalseClusterQuestion: (question: TrueFalseClusterQuestion) => R
	readonly ShortResponseQuestion: (question: ShortResponseQuestion) => R
}

export const matchExamQuestion = <R>(
	question: ExamQuestion,
	matcher: ExamQuestionMatcher<R>
): R => {
	switch (question._tag) {
		case "MultipleChoiceQuestion":
			return matcher.MultipleChoiceQuestion(question)
		case "TrueFalseClusterQuestion":
			return matcher.TrueFalseClusterQuestion(question)
		case "ShortResponseQuestion":
			return matcher.ShortResponseQuestion(question)
	}
}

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
])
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

export const normalizeShortResponseNumber = (raw: string): number | null => {
	const trimmed = raw.trim().replaceAll(",", ".")
	if (trimmed.length === 0) {
		return null
	}
	const parsed = Number(trimmed)
	return Number.isFinite(parsed) ? parsed : null
}

export const scoreExamQuestion = (
	question: ExamQuestion,
	answer: ExamQuestionAnswer | undefined
): QuestionScoreDetail => {
	const baseConcept =
		question.conceptId !== undefined ? { conceptId: question.conceptId } : {}

	return matchExamQuestion(question, {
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
			const maxPoints = 0.5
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
			answersById.get(question.questionId)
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
