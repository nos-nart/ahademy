# Phase 2 Timed Mock Exam Engine and Progress History Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox `- [ ]` syntax for tracking.

**Goal:** Build the THPT Quoc Gia three-part exam scoring engine, `ExamSimulatorMachine` statechart, `ExamRpcs` and `ProgressRpcs` contracts, in-memory server stores with 30-second grace-window validation and `ConceptMastery` tracking, and the `ExamSimulator` and `StudentProgressDashboard` React components using `nos-ui`.

**Architecture:** `packages/domain` defines pure scoring functions for Multiple Choice, True/False 4-statement clusters, and Short Response numerical tolerances in `exam-scoring.ts`, the deterministic `ExamSimulatorMachine` statechart in `machines/exam-simulator.ts`, and `ExamRpcs` plus `ProgressRpcs` in `rpc/`. `apps/server` implements `ExamStore` and `ProgressStore`, validating submission timestamps within `durationSeconds + 30`, scoring attempts, recording missed `ConceptId` entries in `ConceptMastery`, and computing leaderboards. `apps/web` renders `<ExamSimulator>` with inline `BackwardStepperMachine` review for missed questions and `<StudentProgressDashboard>` using `nos-ui` components.

**Tech Stack:** TypeScript, Effect v4 `effect@4.0.5` and `effect/rpc`, `@typeonce/effect-machine`, `@typeonce/effect-machine-react`, `@effect/atom-react`, React 19, `@ahademy/ui` `nos-ui`, and `@effect/vitest`.

## Global Constraints

- Effect version is `4.0.5` across all packages, using `Schema.TaggedError<Self>()("Tag", { ... })` for domain errors and `"effect/rpc"` for RPC definitions.
- Relative imports across all TypeScript files omit `.js` extensions to satisfy `oxlint` `import/extensions: ["error", "never"]`.
- `TrueFalseClusterQuestion` scoring awards `0.1` for 1 matching statement, `0.25` for 2 matching statements, `0.5` for 3 matching statements, and `1.0` for 4 matching statements.
- `ShortResponseQuestion` scoring trims whitespace, normalizes `,` and `.` decimal separators, and awards `0.5` points when `Math.abs(parsed - expectedNumericAnswer) <= tolerance`.
- `MultipleChoiceQuestion` scoring awards `0.25` points when `selectedOptionIndex === correctOptionIndex`.
- Server exam submission rejects attempts arriving past `startedAtEpochMs + (durationSeconds + 30) * 1000` with `ExamTimeExpiredError`.

---

### Task 1: THPT Quoc Gia Exam Answer Schemas, Pure Scoring Engine, and Domain Errors (`packages/domain`)

**Files:**
- Modify: `packages/domain/src/errors.ts`
- Modify: `packages/domain/src/rpc/admin-rpcs.ts`
- Create: `packages/domain/src/exam-scoring.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `packages/domain/package.json`
- Test: `packages/domain/test/exam-scoring.test.ts`

**Interfaces:**
- Consumes: `BackwardTree` from `packages/domain/src/curriculum.ts`; `ConceptId`, `ExamAttemptId`, `ExamId`, `QuestionId` from `packages/domain/src/ids.ts`; `ExamQuestion`, `MockExam` from `packages/domain/src/rpc/admin-rpcs.ts`
- Produces:
  - `ExamNotFoundError`, `ExamAttemptNotFoundError`, `ExamTimeExpiredError` in `packages/domain/src/errors.ts`
  - Optional `conceptId` and `backwardTree` fields on `MultipleChoiceQuestion`, `TrueFalseClusterQuestion`, and `ShortResponseQuestion` in `packages/domain/src/rpc/admin-rpcs.ts`
  - `MultipleChoiceAnswer`, `TrueFalseClusterAnswer`, `ShortResponseAnswer`, `ExamQuestionAnswer`, `QuestionScoreDetail`, `ExamScoreSummary`, `normalizeShortResponseNumber`, `scoreTrueFalseCluster`, `scoreExamQuestion`, `scoreMockExam` in `packages/domain/src/exam-scoring.ts`

- [ ] **Step 1: Write the failing test in `packages/domain/test/exam-scoring.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	ConceptId,
	ExamId,
	type MockExam,
	normalizeShortResponseNumber,
	QuestionId,
	scoreMockExam,
	scoreTrueFalseCluster
} from "../src/index"

describe("THPT Quoc Gia three-part exam scoring engine", () => {
	it("scores True/False 4-statement clusters according to 0.1, 0.25, 0.5, 1.0 rule", () => {
		const expected = [true, false, true, false] as const
		expect(scoreTrueFalseCluster(expected, [false, true, false, true])).toBe(0)
		expect(scoreTrueFalseCluster(expected, [true, true, false, true])).toBe(0.1)
		expect(scoreTrueFalseCluster(expected, [true, false, false, true])).toBe(0.25)
		expect(scoreTrueFalseCluster(expected, [true, false, true, true])).toBe(0.5)
		expect(scoreTrueFalseCluster(expected, [true, false, true, false])).toBe(1.0)
	})

	it("normalizes Vietnamese comma and period decimal inputs for ShortResponseQuestion", () => {
		expect(normalizeShortResponseNumber("  12,5 ")).toBe(12.5)
		expect(normalizeShortResponseNumber("-0.75")).toBe(-0.75)
		expect(normalizeShortResponseNumber("abc")).toBeNull()
	})

	it.effect("scores a full three-part MockExam and collects missed ConceptIds", () =>
		Effect.sync(() => {
			const exam: MockExam = {
				examId: ExamId.makeUnsafe("exam-phys-12"),
				title: "De thi thu Vat ly 12",
				stage: "high_school",
				gradeOrTrack: "12",
				subject: "physics",
				durationSeconds: 3000,
				version: 1,
				questions: [
					{
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.makeUnsafe("q-mc-1"),
						promptMarkdown: "Chu ky dao dong con lac don la:",
						options: [
							"$T = 2\\pi\\sqrt{l/g}$",
							"$T = 2\\pi\\sqrt{g/l}$",
							"$T = \\sqrt{l/g}$",
							"$T = 2\\pi l/g$"
						],
						correctOptionIndex: 0,
						explanationMarkdown: "Cong thuc chu ky con lac don.",
						conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
					},
					{
						_tag: "TrueFalseClusterQuestion",
						questionId: QuestionId.makeUnsafe("q-tf-1"),
						promptMarkdown: "Xet song co lan truyen:",
						statements: [
							{ textMarkdown: "Song doc truyen trong chat ran", isTrue: true },
							{ textMarkdown: "Song ngang truyen trong chat khi", isTrue: false },
							{ textMarkdown: "Buoc song la quang duong trong 1 chu ky", isTrue: true },
							{ textMarkdown: "Tan so thay doi khi qua moi truong khac", isTrue: false }
						],
						explanationMarkdown: "Tinh chat song co.",
						conceptId: ConceptId.makeUnsafe("phys-12-wave")
					},
					{
						_tag: "ShortResponseQuestion",
						questionId: QuestionId.makeUnsafe("q-sr-1"),
						promptMarkdown: "Tinh gia toc roi tu do g theo m/s^2:",
						expectedNumericAnswer: 9.8,
						tolerance: 0.05,
						explanationMarkdown: "g = 9.8 m/s^2",
						conceptId: ConceptId.makeUnsafe("phys-10-free-fall")
					}
				]
			}

			const summary = scoreMockExam(exam, [
				{
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-mc-1"),
					selectedOptionIndex: 0
				},
				{
					_tag: "TrueFalseClusterAnswer",
					questionId: QuestionId.makeUnsafe("q-tf-1"),
					choices: [true, false, true, true]
				},
				{
					_tag: "ShortResponseAnswer",
					questionId: QuestionId.makeUnsafe("q-sr-1"),
					rawText: "9,82"
				}
			])

			expect(summary.totalScore).toBeCloseTo(0.25 + 0.5 + 0.5, 5)
			expect(summary.maxScore).toBeCloseTo(0.25 + 1.0 + 0.5, 5)
			expect(summary.correctQuestionCount).toBe(2)
			expect(summary.missedQuestionIds).toEqual([QuestionId.makeUnsafe("q-tf-1")])
			expect(summary.missedConceptIds).toEqual([ConceptId.makeUnsafe("phys-12-wave")])
		})
	)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain test test/exam-scoring.test.ts`
Expected: FAIL with missing exports `normalizeShortResponseNumber`, `scoreMockExam`, `scoreTrueFalseCluster`.

- [ ] **Step 3: Implement `errors.ts` additions, `admin-rpcs.ts` optional question concept fields, and `exam-scoring.ts`**

Add to `packages/domain/src/errors.ts`:

```ts
import { ConceptId, ExamAttemptId, ExamId, UserId } from "./ids"

export class ExamNotFoundError extends Schema.TaggedError<ExamNotFoundError>()(
	"ExamNotFoundError",
	{
		examId: ExamId
	}
) {}

export class ExamAttemptNotFoundError extends Schema.TaggedError<ExamAttemptNotFoundError>()(
	"ExamAttemptNotFoundError",
	{
		attemptId: ExamAttemptId
	}
) {}

export class ExamTimeExpiredError extends Schema.TaggedError<ExamTimeExpiredError>()(
	"ExamTimeExpiredError",
	{
		attemptId: ExamAttemptId,
		allowedSecondsWithGrace: Schema.Number,
		elapsedSeconds: Schema.Number
	}
) {}
```

Update `MultipleChoiceQuestion`, `TrueFalseClusterQuestion`, and `ShortResponseQuestion` in `packages/domain/src/rpc/admin-rpcs.ts` to include optional `conceptId` and `backwardTree`:

```ts
import {
	BackwardTree,
	ConceptPack,
	ConceptSummary,
	EducationStage,
	Subject
} from "../curriculum"
import { ConceptId, ExamId, QuestionId, ThreadId, UserId } from "../ids"

export const MultipleChoiceQuestion = Schema.Struct({
	_tag: Schema.Literal("MultipleChoiceQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	options: Schema.Tuple([
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString
	]),
	correctOptionIndex: Schema.Literals([0, 1, 2, 3]),
	explanationMarkdown: Schema.NonEmptyString,
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree)
})

export const TrueFalseClusterQuestion = Schema.Struct({
	_tag: Schema.Literal("TrueFalseClusterQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	statements: Schema.Tuple([
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean }),
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean }),
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean }),
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean })
	]),
	explanationMarkdown: Schema.NonEmptyString,
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree)
})

export const ShortResponseQuestion = Schema.Struct({
	_tag: Schema.Literal("ShortResponseQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	expectedNumericAnswer: Schema.Number,
	tolerance: Schema.Number,
	explanationMarkdown: Schema.NonEmptyString,
	conceptId: Schema.optional(ConceptId),
	backwardTree: Schema.optional(BackwardTree)
})
```

Create `packages/domain/src/exam-scoring.ts`:

```ts
import { Schema } from "effect"
import { ConceptId, QuestionId } from "./ids"
import type { ExamQuestion, MockExam } from "./rpc/admin-rpcs"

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
		if (choices[idx] !== null && choices[idx] === expected[idx]) {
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

	if (question._tag === "MultipleChoiceQuestion") {
		const maxPoints = 0.25
		const isCorrect =
			answer?._tag === "MultipleChoiceAnswer" &&
			answer.selectedOptionIndex === question.correctOptionIndex
		return {
			questionId: question.questionId,
			pointsEarned: isCorrect ? maxPoints : 0,
			maxPoints,
			isFullyCorrect: isCorrect,
			...baseConcept
		}
	}

	if (question._tag === "TrueFalseClusterQuestion") {
		const maxPoints = 1.0
		const expected: readonly [boolean, boolean, boolean, boolean] = [
			question.statements[0].isTrue,
			question.statements[1].isTrue,
			question.statements[2].isTrue,
			question.statements[3].isTrue
		]
		const pointsEarned =
			answer?._tag === "TrueFalseClusterAnswer"
				? scoreTrueFalseCluster(expected, answer.choices)
				: 0
		return {
			questionId: question.questionId,
			pointsEarned,
			maxPoints,
			isFullyCorrect: pointsEarned === maxPoints,
			...baseConcept
		}
	}

	const maxPoints = 0.5
	const parsed =
		answer?._tag === "ShortResponseAnswer"
			? normalizeShortResponseNumber(answer.rawText)
			: null
	const isCorrect =
		parsed !== null &&
		Math.abs(parsed - question.expectedNumericAnswer) <= question.tolerance

	return {
		questionId: question.questionId,
		pointsEarned: isCorrect ? maxPoints : 0,
		maxPoints,
		isFullyCorrect: isCorrect,
		...baseConcept
	}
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
```

Export `./exam-scoring` from `packages/domain/src/index.ts` and add `"./exam-scoring"` to `packages/domain/package.json`.

- [ ] **Step 4: Run tests, typecheck, and lint to verify they pass**

Run: `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/domain typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/domain
git commit -m "Add THPT Quoc Gia three-part exam answer schemas and pure scoring engine"
```

---

### Task 2: `ExamSimulatorMachine` Statechart (`packages/domain/src/machines/exam-simulator.ts`)

**Files:**
- Create: `packages/domain/src/machines/exam-simulator.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `packages/domain/package.json`
- Test: `packages/domain/test/exam-simulator.test.ts`

**Interfaces:**
- Consumes: `ExamQuestionAnswer`, `ExamScoreSummary`, `scoreMockExam` from `packages/domain/src/exam-scoring.ts`; `QuestionId` from `packages/domain/src/ids.ts`; `MockExam` from `packages/domain/src/rpc/admin-rpcs.ts`; `Machine` from `@typeonce/effect-machine`
- Produces: `ExamSimulatorRoot`, `ExamSimulatorEvents`, `ExamSimulatorMachine` in `packages/domain/src/machines/exam-simulator.ts`

- [ ] **Step 1: Write the failing statechart test in `packages/domain/test/exam-simulator.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { MachineTest } from "@typeonce/effect-machine/testing"
import { Effect } from "effect"
import {
	ConceptId,
	ExamId,
	ExamSimulatorMachine,
	type MockExam,
	QuestionId
} from "../src/index"

const sampleExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-math-01"),
	title: "De thi thu Toan 12",
	stage: "high_school",
	gradeOrTrack: "12",
	subject: "math",
	durationSeconds: 600,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Dao ham cua $x^2$ la:",
			options: ["$2x$", "$x$", "$2$", "$x^3$"],
			correctOptionIndex: 0,
			explanationMarkdown: "$(x^2)' = 2x$",
			conceptId: ConceptId.makeUnsafe("math-12-derivative")
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("q-2"),
			promptMarkdown: "Gia tri cua $2 + 3$ la:",
			expectedNumericAnswer: 5,
			tolerance: 0,
			explanationMarkdown: "2 + 3 = 5",
			conceptId: ConceptId.makeUnsafe("math-1-addition")
		}
	]
}

describe("ExamSimulatorMachine", () => {
	it.effect("transitions through Lobby, InProgress, SyncingCheckpoint, Submitting, Completed, and ReviewingWrongAnswers", () =>
		Effect.gen(function*() {
			const trace = yield* MachineTest.run(ExamSimulatorMachine, {
				input: sampleExam,
				events: [
					{ _tag: "StartExam" },
					{
						_tag: "AnswerQuestion",
						answer: {
							_tag: "MultipleChoiceAnswer",
							questionId: QuestionId.makeUnsafe("q-1"),
							selectedOptionIndex: 0
						}
					},
					{
						_tag: "FlagQuestion",
						questionId: QuestionId.makeUnsafe("q-2")
					},
					{ _tag: "TickTimer", elapsedSeconds: 30 },
					{ _tag: "RequestCheckpointSync" },
					{ _tag: "CheckpointSynced" },
					{ _tag: "SubmitExam" },
					{ _tag: "FinalizeSubmission" },
					{
						_tag: "InspectQuestion",
						questionId: QuestionId.makeUnsafe("q-2")
					}
				]
			})

			yield* MachineTest.verify(ExamSimulatorMachine, trace)
			const finalStep = trace.steps[trace.steps.length - 1]
			expect(finalStep?.snapshot.configuration).toContain("ReviewingWrongAnswers")
			expect(finalStep?.snapshot.root.remainingSeconds).toBe(570)
			expect(finalStep?.snapshot.root.scoreSummary?.totalScore).toBe(0.25)
			expect(finalStep?.snapshot.root.scoreSummary?.missedQuestionIds).toEqual([
				QuestionId.makeUnsafe("q-2")
			])
		})
	)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain test test/exam-simulator.test.ts`
Expected: FAIL with missing `ExamSimulatorMachine`.

- [ ] **Step 3: Implement `packages/domain/src/machines/exam-simulator.ts` and export it**

Create `packages/domain/src/machines/exam-simulator.ts`:

```ts
import { Machine } from "@typeonce/effect-machine"
import { Schema } from "effect"
import {
	ExamQuestionAnswer,
	ExamScoreSummary,
	scoreMockExam
} from "../exam-scoring"
import { QuestionId } from "../ids"
import { MockExam } from "../rpc/admin-rpcs"

export const ExamSimulatorRoot = Machine.state({
	fields: {
		exam: MockExam,
		remainingSeconds: Schema.Int,
		answers: Schema.Array(ExamQuestionAnswer),
		flaggedQuestionIds: Schema.Array(QuestionId),
		scoreSummary: Schema.UndefinedOr(ExamScoreSummary)
	},
	states: {
		Lobby: {},
		InProgress: {
			fields: {
				activeQuestionId: QuestionId
			}
		},
		SyncingCheckpoint: {
			fields: {
				activeQuestionId: QuestionId
			}
		},
		Submitting: {},
		Completed: {
			fields: {
				scoreSummary: ExamScoreSummary
			}
		},
		ReviewingWrongAnswers: {
			fields: {
				inspectedQuestionId: QuestionId
			}
		}
	}
})

export const ExamSimulatorEvents = Machine.events({
	StartExam: {},
	SelectQuestion: {
		questionId: QuestionId
	},
	AnswerQuestion: {
		answer: ExamQuestionAnswer
	},
	FlagQuestion: {
		questionId: QuestionId
	},
	TickTimer: {
		elapsedSeconds: Schema.Int
	},
	RequestCheckpointSync: {},
	CheckpointSynced: {},
	SubmitExam: {},
	FinalizeSubmission: {},
	InspectQuestion: {
		questionId: QuestionId
	},
	BackToSummary: {}
})

const upsertAnswer = (
	existing: ReadonlyArray<ExamQuestionAnswer>,
	next: ExamQuestionAnswer
): ReadonlyArray<ExamQuestionAnswer> => {
	const filtered = existing.filter((item) => item.questionId !== next.questionId)
	return [...filtered, next]
}

const toggleFlagged = (
	existing: ReadonlyArray<QuestionId>,
	questionId: QuestionId
): ReadonlyArray<QuestionId> =>
	existing.includes(questionId)
		? existing.filter((id) => id !== questionId)
		: [...existing, questionId]

export const ExamSimulatorMachine = Machine.make({
	root: ExamSimulatorRoot,
	input: MockExam,
	events: ExamSimulatorEvents,
	branches: {
		tickOutcome: {
			running: {
				target: "InProgress",
				update: "root",
				title: "Timer continues in progress"
			},
			expired: {
				target: "Completed",
				update: "root",
				title: "Timer reached zero and auto-submitted"
			}
		}
	}
}).handle({
	root: ({ input }) => ({
		exam: input,
		remainingSeconds: input.durationSeconds,
		answers: [],
		flaggedQuestionIds: [],
		scoreSummary: undefined
	}),
	initial: {
		target: "Lobby"
	},
	on: {},
	states: {
		Lobby: {
			on: {
				StartExam: {
					target: "InProgress",
					data: ({ root }) => ({
						activeQuestionId:
							root.exam.questions[0]?.questionId ??
							QuestionId.makeUnsafe("q-default")
					})
				}
			}
		},
		InProgress: {
			on: {
				SelectQuestion: {
					target: "InProgress",
					data: ({ event }) => ({
						activeQuestionId: event.questionId
					})
				},
				AnswerQuestion: {
					target: "InProgress",
					update: "root",
					data: ({ event, root, state }) => ({
						target: {
							activeQuestionId: state.activeQuestionId
						},
						update: {
							exam: root.exam,
							remainingSeconds: root.remainingSeconds,
							answers: upsertAnswer(root.answers, event.answer),
							flaggedQuestionIds: root.flaggedQuestionIds,
							scoreSummary: root.scoreSummary
						}
					})
				},
				FlagQuestion: {
					target: "InProgress",
					update: "root",
					data: ({ event, root, state }) => ({
						target: {
							activeQuestionId: state.activeQuestionId
						},
						update: {
							exam: root.exam,
							remainingSeconds: root.remainingSeconds,
							answers: root.answers,
							flaggedQuestionIds: toggleFlagged(
								root.flaggedQuestionIds,
								event.questionId
							),
							scoreSummary: root.scoreSummary
						}
					})
				},
				TickTimer: {
					branches: "tickOutcome",
					resolve: ({ event, root, select, state }) => {
						const nextRemaining = Math.max(
							0,
							root.remainingSeconds - Math.max(0, event.elapsedSeconds)
						)
						if (nextRemaining === 0) {
							const summary = scoreMockExam(root.exam, root.answers)
							return select.expired({
								data: {
									scoreSummary: summary
								},
								update: {
									data: {
										exam: root.exam,
										remainingSeconds: 0,
										answers: root.answers,
										flaggedQuestionIds: root.flaggedQuestionIds,
										scoreSummary: summary
									}
								}
							})
						}
						return select.running({
							data: {
								activeQuestionId: state.activeQuestionId
							},
							update: {
								data: {
									exam: root.exam,
									remainingSeconds: nextRemaining,
									answers: root.answers,
									flaggedQuestionIds: root.flaggedQuestionIds,
									scoreSummary: root.scoreSummary
								}
							}
						})
					}
				},
				RequestCheckpointSync: {
					target: "SyncingCheckpoint",
					data: ({ state }) => ({
						activeQuestionId: state.activeQuestionId
					})
				},
				SubmitExam: {
					target: "Submitting"
				}
			}
		},
		SyncingCheckpoint: {
			on: {
				CheckpointSynced: {
					target: "InProgress",
					data: ({ state }) => ({
						activeQuestionId: state.activeQuestionId
					})
				}
			}
		},
		Submitting: {
			on: {
				FinalizeSubmission: {
					target: "Completed",
					update: "root",
					data: ({ root }) => {
						const summary = scoreMockExam(root.exam, root.answers)
						return {
							target: {
								scoreSummary: summary
							},
							update: {
								exam: root.exam,
								remainingSeconds: root.remainingSeconds,
								answers: root.answers,
								flaggedQuestionIds: root.flaggedQuestionIds,
								scoreSummary: summary
							}
						}
					}
				}
			}
		},
		Completed: {
			on: {
				InspectQuestion: {
					target: "ReviewingWrongAnswers",
					data: ({ event }) => ({
						inspectedQuestionId: event.questionId
					})
				}
			}
		},
		ReviewingWrongAnswers: {
			on: {
				InspectQuestion: {
					target: "ReviewingWrongAnswers",
					data: ({ event }) => ({
						inspectedQuestionId: event.questionId
					})
				},
				BackToSummary: {
					target: "Completed",
					data: ({ root }) => ({
						scoreSummary:
							root.scoreSummary ?? scoreMockExam(root.exam, root.answers)
					})
				}
			}
		}
	}
})
```

Export `./machines/exam-simulator` from `packages/domain/src/index.ts` and add `"./machines/exam-simulator"` to `packages/domain/package.json`.

- [ ] **Step 4: Run test, typecheck, and lint to verify they pass**

Run: `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/domain typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/domain
git commit -m "Add ExamSimulatorMachine statechart and verification test"
```

---

### Task 3: `ExamRpcs` and `ProgressRpcs` Contracts (`packages/domain/src/rpc/`)

**Files:**
- Create: `packages/domain/src/rpc/exam-rpcs.ts`
- Create: `packages/domain/src/rpc/progress-rpcs.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `packages/domain/package.json`
- Test: `packages/domain/test/exam-and-progress-rpcs.test.ts`

**Interfaces:**
- Consumes: `EducationStage`, `Subject` from `packages/domain/src/curriculum.ts`; `ExamAttemptNotFoundError`, `ExamNotFoundError`, `ExamTimeExpiredError` from `packages/domain/src/errors.ts`; `ExamQuestionAnswer`, `ExamScoreSummary` from `packages/domain/src/exam-scoring.ts`; `BackwardNodeId`, `ConceptId`, `ExamAttemptId`, `ExamId`, `UserId` from `packages/domain/src/ids.ts`; `MockExam`, `MockExamSummary` from `packages/domain/src/rpc/admin-rpcs.ts`
- Produces:
  - `ExamAttemptRecord`, `ExamAttemptReview`, `ExamRpcs` in `packages/domain/src/rpc/exam-rpcs.ts`
  - `ConceptMasteryRecord`, `StudentProgressSummary`, `LeaderboardEntry`, `ProgressRpcs` in `packages/domain/src/rpc/progress-rpcs.ts`

- [ ] **Step 1: Write the failing test in `packages/domain/test/exam-and-progress-rpcs.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	ExamRpcs,
	ProgressRpcs
} from "../src/index"

describe("ExamRpcs and ProgressRpcs contracts", () => {
	it.effect("registers all Phase 2 exam and progress RPC procedures", () =>
		Effect.sync(() => {
			expect(ExamRpcs.requests.has("ListMockExams")).toBe(true)
			expect(ExamRpcs.requests.has("StartExamAttempt")).toBe(true)
			expect(ExamRpcs.requests.has("SaveExamCheckpoint")).toBe(true)
			expect(ExamRpcs.requests.has("SubmitExamAttempt")).toBe(true)
			expect(ExamRpcs.requests.has("GetExamAttemptReview")).toBe(true)

			expect(ProgressRpcs.requests.has("GetStudentProgressSummary")).toBe(true)
			expect(ProgressRpcs.requests.has("ListConceptMastery")).toBe(true)
			expect(ProgressRpcs.requests.has("GetLeaderboard")).toBe(true)
		})
	)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain test test/exam-and-progress-rpcs.test.ts`
Expected: FAIL with missing `ExamRpcs` and `ProgressRpcs`.

- [ ] **Step 3: Implement `exam-rpcs.ts` and `progress-rpcs.ts` and export them**

Create `packages/domain/src/rpc/exam-rpcs.ts`:

```ts
import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import { EducationStage, Subject } from "../curriculum"
import {
	ExamAttemptNotFoundError,
	ExamNotFoundError,
	ExamTimeExpiredError
} from "../errors"
import { ExamQuestionAnswer, ExamScoreSummary } from "../exam-scoring"
import { ExamAttemptId, ExamId, UserId } from "../ids"
import { MockExam, MockExamSummary } from "./admin-rpcs"

export const ExamAttemptRecord = Schema.Struct({
	attemptId: ExamAttemptId,
	userId: UserId,
	examId: ExamId,
	startedAtEpochMs: Schema.Int,
	submittedAtEpochMs: Schema.UndefinedOr(Schema.Int),
	answers: Schema.Array(ExamQuestionAnswer),
	scoreSummary: Schema.UndefinedOr(ExamScoreSummary)
})
export type ExamAttemptRecord = typeof ExamAttemptRecord.Type

export const ExamAttemptReview = Schema.Struct({
	attempt: ExamAttemptRecord,
	exam: MockExam,
	scoreSummary: ExamScoreSummary
})
export type ExamAttemptReview = typeof ExamAttemptReview.Type

export const ListMockExamsRpc = Rpc.make("ListMockExams", {
	payload: {
		stage: Schema.UndefinedOr(EducationStage),
		gradeOrTrack: Schema.UndefinedOr(Schema.String),
		subject: Schema.UndefinedOr(Subject)
	},
	success: Schema.Array(MockExamSummary)
})

export const StartExamAttemptRpc = Rpc.make("StartExamAttempt", {
	payload: {
		userId: UserId,
		examId: ExamId,
		startedAtEpochMs: Schema.Int
	},
	success: Schema.Struct({
		attempt: ExamAttemptRecord,
		exam: MockExam
	}),
	error: ExamNotFoundError
})

export const SaveExamCheckpointRpc = Rpc.make("SaveExamCheckpoint", {
	payload: {
		attemptId: ExamAttemptId,
		answers: Schema.Array(ExamQuestionAnswer)
	},
	success: ExamAttemptRecord,
	error: ExamAttemptNotFoundError
})

export const SubmitExamAttemptRpc = Rpc.make("SubmitExamAttempt", {
	payload: {
		attemptId: ExamAttemptId,
		submittedAtEpochMs: Schema.Int,
		answers: Schema.Array(ExamQuestionAnswer)
	},
	success: ExamAttemptReview,
	error: Schema.Union([
		ExamAttemptNotFoundError,
		ExamNotFoundError,
		ExamTimeExpiredError
	])
})

export const GetExamAttemptReviewRpc = Rpc.make("GetExamAttemptReview", {
	payload: {
		attemptId: ExamAttemptId
	},
	success: ExamAttemptReview,
	error: Schema.Union([ExamAttemptNotFoundError, ExamNotFoundError])
})

export const ExamRpcs = RpcGroup.make(
	ListMockExamsRpc,
	StartExamAttemptRpc,
	SaveExamCheckpointRpc,
	SubmitExamAttemptRpc,
	GetExamAttemptReviewRpc
)
export type ExamRpcs = typeof ExamRpcs
```

Create `packages/domain/src/rpc/progress-rpcs.ts`:

```ts
import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import { BackwardNodeId, ConceptId, ExamId, UserId } from "../ids"

export const ConceptMasteryRecord = Schema.Struct({
	userId: UserId,
	conceptId: ConceptId,
	attemptsCount: Schema.Int,
	correctCount: Schema.Int,
	lastFailedNodeId: Schema.UndefinedOr(BackwardNodeId),
	updatedAtEpochMs: Schema.Int
})
export type ConceptMasteryRecord = typeof ConceptMasteryRecord.Type

export const StudentProgressSummary = Schema.Struct({
	userId: UserId,
	completedExamCount: Schema.Int,
	averageScore: Schema.Number,
	masteredConceptCount: Schema.Int,
	needsReviewConceptIds: Schema.Array(ConceptId)
})
export type StudentProgressSummary = typeof StudentProgressSummary.Type

export const LeaderboardEntry = Schema.Struct({
	rank: Schema.Int,
	userId: UserId,
	examId: ExamId,
	bestScore: Schema.Number,
	durationSecondsUsed: Schema.Int
})
export type LeaderboardEntry = typeof LeaderboardEntry.Type

export const GetStudentProgressSummaryRpc = Rpc.make(
	"GetStudentProgressSummary",
	{
		payload: {
			userId: UserId
		},
		success: StudentProgressSummary
	}
)

export const ListConceptMasteryRpc = Rpc.make("ListConceptMastery", {
	payload: {
		userId: UserId
	},
	success: Schema.Array(ConceptMasteryRecord)
})

export const GetLeaderboardRpc = Rpc.make("GetLeaderboard", {
	payload: {
		examId: ExamId
	},
	success: Schema.Array(LeaderboardEntry)
})

export const ProgressRpcs = RpcGroup.make(
	GetStudentProgressSummaryRpc,
	ListConceptMasteryRpc,
	GetLeaderboardRpc
)
export type ProgressRpcs = typeof ProgressRpcs
```

Export `./rpc/exam-rpcs` and `./rpc/progress-rpcs` from `packages/domain/src/index.ts` and add `"./rpc/exam-rpcs"` and `"./rpc/progress-rpcs"` to `packages/domain/package.json`.

- [ ] **Step 4: Run tests, typecheck, and lint to verify they pass**

Run: `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/domain typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/domain
git commit -m "Add ExamRpcs and ProgressRpcs contracts in @ahademy/domain"
```

---

### Task 4: `ExamStore`, `ProgressStore`, and RPC Handlers in `@ahademy/server` (`apps/server`)

**Files:**
- Create: `apps/server/src/exam-service.ts`
- Modify: `apps/server/src/index.ts`
- Test: `apps/server/test/exam-service.test.ts`

**Interfaces:**
- Consumes: `ExamRpcs`, `ProgressRpcs`, `scoreMockExam`, `ExamNotFoundError`, `ExamAttemptNotFoundError`, `ExamTimeExpiredError` from `@ahademy/domain`
- Produces: `ExamStore`, `ProgressStore`, `makeInMemoryExamAndProgressLayer`, `ExamRpcHandlersLive`, `ProgressRpcHandlersLive` in `apps/server/src/exam-service.ts`

- [ ] **Step 1: Write the failing server test in `apps/server/test/exam-service.test.ts`**

```ts
import {
	ConceptId,
	ExamId,
	type MockExam,
	QuestionId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	ExamStore,
	makeInMemoryExamAndProgressLayer,
	ProgressStore
} from "../src/index"

const seedExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-chem-10"),
	title: "De kiem tra Hoa 10",
	stage: "high_school",
	gradeOrTrack: "10",
	subject: "chemistry",
	durationSeconds: 600,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Khoi luong mol cua Fe2O3 la:",
			options: ["160 g/mol", "100 g/mol", "56 g/mol", "80 g/mol"],
			correctOptionIndex: 0,
			explanationMarkdown: "2*56 + 3*16 = 160",
			conceptId: ConceptId.makeUnsafe("chem-10-mol-mass")
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("q-2"),
			promptMarkdown: "So mol cua 32g Fe2O3 la:",
			expectedNumericAnswer: 0.2,
			tolerance: 0.01,
			explanationMarkdown: "n = 32 / 160 = 0.2",
			conceptId: ConceptId.makeUnsafe("chem-10-stoichiometry")
		}
	]
}

describe("ExamStore and ProgressStore", () => {
	const studentId = UserId.makeUnsafe("student-1")

	it.effect("scores valid exam submissions within grace window, records ConceptMastery, and computes leaderboard", () =>
		Effect.gen(function*() {
			const examStore = yield* ExamStore
			const progressStore = yield* ProgressStore

			const started = yield* examStore.startExamAttempt({
				userId: studentId,
				examId: seedExam.examId,
				startedAtEpochMs: 1_000_000
			})

			const review = yield* examStore.submitExamAttempt({
				attemptId: started.attempt.attemptId,
				submittedAtEpochMs: 1_000_000 + 620 * 1000,
				answers: [
					{
						_tag: "MultipleChoiceAnswer",
						questionId: QuestionId.makeUnsafe("q-1"),
						selectedOptionIndex: 0
					},
					{
						_tag: "ShortResponseAnswer",
						questionId: QuestionId.makeUnsafe("q-2"),
						rawText: "0,5"
					}
				]
			})

			expect(review.scoreSummary.totalScore).toBe(0.25)
			expect(review.scoreSummary.missedConceptIds).toEqual([
				ConceptId.makeUnsafe("chem-10-stoichiometry")
			])

			const mastery = yield* progressStore.listConceptMastery(studentId)
			expect(mastery).toHaveLength(2)

			const summary = yield* progressStore.getStudentProgressSummary(studentId)
			expect(summary.completedExamCount).toBe(1)
			expect(summary.masteredConceptCount).toBe(1)
			expect(summary.needsReviewConceptIds).toEqual([
				ConceptId.makeUnsafe("chem-10-stoichiometry")
			])

			const leaderboard = yield* progressStore.getLeaderboard(seedExam.examId)
			expect(leaderboard).toHaveLength(1)
			expect(leaderboard[0]?.bestScore).toBe(0.25)
		}).pipe(
			Effect.provide(makeInMemoryExamAndProgressLayer({ exams: [seedExam] }))
		)
	)

	it.effect("rejects submissions past durationSeconds + 30s grace window with ExamTimeExpiredError", () =>
		Effect.gen(function*() {
			const examStore = yield* ExamStore
			const started = yield* examStore.startExamAttempt({
				userId: studentId,
				examId: seedExam.examId,
				startedAtEpochMs: 1_000_000
			})

			const error = yield* Effect.flip(
				examStore.submitExamAttempt({
					attemptId: started.attempt.attemptId,
					submittedAtEpochMs: 1_000_000 + 631 * 1000,
					answers: []
				})
			)

			expect(error._tag).toBe("ExamTimeExpiredError")
		}).pipe(
			Effect.provide(makeInMemoryExamAndProgressLayer({ exams: [seedExam] }))
		)
	)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/server test test/exam-service.test.ts`
Expected: FAIL with missing `ExamStore`, `ProgressStore`, and `makeInMemoryExamAndProgressLayer`.

- [ ] **Step 3: Implement `apps/server/src/exam-service.ts` and export it from `apps/server/src/index.ts`**

Create `apps/server/src/exam-service.ts`:

```ts
import {
	type ConceptId,
	type ConceptMasteryRecord,
	type EducationStage,
	ExamAttemptId,
	ExamAttemptNotFoundError,
	type ExamAttemptRecord,
	type ExamAttemptReview,
	type ExamId,
	ExamNotFoundError,
	type ExamQuestionAnswer,
	ExamRpcs,
	ExamTimeExpiredError,
	type LeaderboardEntry,
	type MockExam,
	type MockExamSummary,
	ProgressRpcs,
	scoreExamQuestion,
	scoreMockExam,
	type StudentProgressSummary,
	type Subject,
	type UserId
} from "@ahademy/domain"
import { Context, Effect, Layer } from "effect"

const NETWORK_GRACE_SECONDS = 30

export interface ExamFilter {
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
}

export class ExamStore extends Context.Service<
	ExamStore,
	{
		readonly listMockExams: (
			filter: ExamFilter
		) => Effect.Effect<ReadonlyArray<MockExamSummary>>
		readonly startExamAttempt: (input: {
			readonly userId: UserId
			readonly examId: ExamId
			readonly startedAtEpochMs: number
		}) => Effect.Effect<
			{ readonly attempt: ExamAttemptRecord; readonly exam: MockExam },
			ExamNotFoundError
		>
		readonly saveExamCheckpoint: (input: {
			readonly attemptId: ExamAttemptId
			readonly answers: ReadonlyArray<ExamQuestionAnswer>
		}) => Effect.Effect<ExamAttemptRecord, ExamAttemptNotFoundError>
		readonly submitExamAttempt: (input: {
			readonly attemptId: ExamAttemptId
			readonly submittedAtEpochMs: number
			readonly answers: ReadonlyArray<ExamQuestionAnswer>
		}) => Effect.Effect<
			ExamAttemptReview,
			ExamAttemptNotFoundError | ExamNotFoundError | ExamTimeExpiredError
		>
		readonly getExamAttemptReview: (
			attemptId: ExamAttemptId
		) => Effect.Effect<
			ExamAttemptReview,
			ExamAttemptNotFoundError | ExamNotFoundError
		>
	}
>()("@ahademy/server/ExamStore") {}

export class ProgressStore extends Context.Service<
	ProgressStore,
	{
		readonly getStudentProgressSummary: (
			userId: UserId
		) => Effect.Effect<StudentProgressSummary>
		readonly listConceptMastery: (
			userId: UserId
		) => Effect.Effect<ReadonlyArray<ConceptMasteryRecord>>
		readonly getLeaderboard: (
			examId: ExamId
		) => Effect.Effect<ReadonlyArray<LeaderboardEntry>>
	}
>()("@ahademy/server/ProgressStore") {}

export interface ExamSeedState {
	readonly exams?: ReadonlyArray<MockExam> | undefined
}

const toExamSummary = (exam: MockExam): MockExamSummary => ({
	examId: exam.examId,
	title: exam.title,
	stage: exam.stage,
	gradeOrTrack: exam.gradeOrTrack,
	subject: exam.subject,
	durationSeconds: exam.durationSeconds,
	questionCount: exam.questions.length,
	version: exam.version
})

export const makeInMemoryExamAndProgressLayer = (
	seed: ExamSeedState = {}
): Layer.Layer<ExamStore | ProgressStore> => {
	const examsById = new Map<ExamId, MockExam>(
		(seed.exams ?? []).map((exam) => [exam.examId, exam])
	)
	const attemptsById = new Map<ExamAttemptId, ExamAttemptRecord>()
	const masteryByKey = new Map<string, ConceptMasteryRecord>()
	let attemptCounter = 0

	const examStoreService = ExamStore.of({
		listMockExams: (filter) =>
			Effect.sync(() =>
				Array.from(examsById.values())
					.filter((exam) => {
						if (filter.stage !== undefined && exam.stage !== filter.stage) {
							return false
						}
						if (
							filter.gradeOrTrack !== undefined &&
							exam.gradeOrTrack !== filter.gradeOrTrack
						) {
							return false
						}
						if (filter.subject !== undefined && exam.subject !== filter.subject) {
							return false
						}
						return true
					})
					.map(toExamSummary)
			),
		startExamAttempt: ({ examId, startedAtEpochMs, userId }) =>
			Effect.gen(function*() {
				const exam = examsById.get(examId)
				if (!exam) {
					return yield* new ExamNotFoundError({ examId })
				}
				attemptCounter += 1
				const attemptId = ExamAttemptId.makeUnsafe(
					`attempt-${examId}-${attemptCounter}`
				)
				const attempt: ExamAttemptRecord = {
					attemptId,
					userId,
					examId,
					startedAtEpochMs,
					submittedAtEpochMs: undefined,
					answers: [],
					scoreSummary: undefined
				}
				attemptsById.set(attemptId, attempt)
				return { attempt, exam }
			}),
		saveExamCheckpoint: ({ answers, attemptId }) =>
			Effect.gen(function*() {
				const existing = attemptsById.get(attemptId)
				if (!existing) {
					return yield* new ExamAttemptNotFoundError({ attemptId })
				}
				const updated: ExamAttemptRecord = {
					...existing,
					answers: [...answers]
				}
				attemptsById.set(attemptId, updated)
				return updated
			}),
		submitExamAttempt: ({ answers, attemptId, submittedAtEpochMs }) =>
			Effect.gen(function*() {
				const existing = attemptsById.get(attemptId)
				if (!existing) {
					return yield* new ExamAttemptNotFoundError({ attemptId })
				}
				const exam = examsById.get(existing.examId)
				if (!exam) {
					return yield* new ExamNotFoundError({ examId: existing.examId })
				}

				const elapsedSeconds = Math.max(
					0,
					(submittedAtEpochMs - existing.startedAtEpochMs) / 1000
				)
				const allowedSecondsWithGrace =
					exam.durationSeconds + NETWORK_GRACE_SECONDS
				if (elapsedSeconds > allowedSecondsWithGrace) {
					return yield* new ExamTimeExpiredError({
						attemptId,
						allowedSecondsWithGrace,
						elapsedSeconds
					})
				}

				const scoreSummary = scoreMockExam(exam, answers)
				const updatedAttempt: ExamAttemptRecord = {
					...existing,
					submittedAtEpochMs,
					answers: [...answers],
					scoreSummary
				}
				attemptsById.set(attemptId, updatedAttempt)

				const answersById = new Map(answers.map((a) => [a.questionId, a]))
				for (const question of exam.questions) {
					if (question.conceptId === undefined) {
						continue
					}
					const detail = scoreExamQuestion(
						question,
						answersById.get(question.questionId)
					)
					const key = `${existing.userId}:${question.conceptId}`
					const prev = masteryByKey.get(key)
					const failedNodeId = !detail.isFullyCorrect
						? question.backwardTree?.goalNodeId
						: prev?.lastFailedNodeId
					masteryByKey.set(key, {
						userId: existing.userId,
						conceptId: question.conceptId,
						attemptsCount: (prev?.attemptsCount ?? 0) + 1,
						correctCount:
							(prev?.correctCount ?? 0) + (detail.isFullyCorrect ? 1 : 0),
						lastFailedNodeId: failedNodeId,
						updatedAtEpochMs: submittedAtEpochMs
					})
				}

				return {
					attempt: updatedAttempt,
					exam,
					scoreSummary
				}
			}),
		getExamAttemptReview: (attemptId) =>
			Effect.gen(function*() {
				const attempt = attemptsById.get(attemptId)
				if (!attempt) {
					return yield* new ExamAttemptNotFoundError({ attemptId })
				}
				const exam = examsById.get(attempt.examId)
				if (!exam) {
					return yield* new ExamNotFoundError({ examId: attempt.examId })
				}
				const scoreSummary =
					attempt.scoreSummary ?? scoreMockExam(exam, attempt.answers)
				return {
					attempt,
					exam,
					scoreSummary
				}
			})
	})

	const progressStoreService = ProgressStore.of({
		listConceptMastery: (userId) =>
			Effect.sync(() =>
				Array.from(masteryByKey.values()).filter(
					(record) => record.userId === userId
				)
			),
		getStudentProgressSummary: (userId) =>
			Effect.sync(() => {
				const userAttempts = Array.from(attemptsById.values()).filter(
					(attempt) =>
						attempt.userId === userId && attempt.scoreSummary !== undefined
				)
				const completedExamCount = userAttempts.length
				const totalScoreSum = userAttempts.reduce(
					(acc, item) => acc + (item.scoreSummary?.totalScore ?? 0),
					0
				)
				const averageScore =
					completedExamCount > 0
						? Number((totalScoreSum / completedExamCount).toFixed(2))
						: 0

				const masteryRecords = Array.from(masteryByKey.values()).filter(
					(record) => record.userId === userId
				)
				let masteredConceptCount = 0
				const needsReviewConceptIds: Array<ConceptId> = []

				for (const record of masteryRecords) {
					if (record.correctCount > 0 && record.correctCount === record.attemptsCount) {
						masteredConceptCount += 1
					} else {
						needsReviewConceptIds.push(record.conceptId)
					}
				}

				return {
					userId,
					completedExamCount,
					averageScore,
					masteredConceptCount,
					needsReviewConceptIds
				}
			}),
		getLeaderboard: (examId) =>
			Effect.sync(() => {
				const bestByUser = new Map<
					UserId,
					{ readonly bestScore: number; readonly durationSecondsUsed: number }
				>()

				for (const attempt of attemptsById.values()) {
					if (
						attempt.examId !== examId ||
						attempt.submittedAtEpochMs === undefined ||
						attempt.scoreSummary === undefined
					) {
						continue
					}
					const durationSecondsUsed = Math.max(
						0,
						Math.round(
							(attempt.submittedAtEpochMs - attempt.startedAtEpochMs) / 1000
						)
					)
					const score = attempt.scoreSummary.totalScore
					const existing = bestByUser.get(attempt.userId)
					if (
						!existing ||
						score > existing.bestScore ||
						(score === existing.bestScore &&
							durationSecondsUsed < existing.durationSecondsUsed)
					) {
						bestByUser.set(attempt.userId, {
							bestScore: score,
							durationSecondsUsed
						})
					}
				}

				return Array.from(bestByUser.entries())
					.sort(([, a], [, b]) =>
						b.bestScore !== a.bestScore
							? b.bestScore - a.bestScore
							: a.durationSecondsUsed - b.durationSecondsUsed
					)
					.map(([userId, stats], idx) => ({
						rank: idx + 1,
						userId,
						examId,
						bestScore: stats.bestScore,
						durationSecondsUsed: stats.durationSecondsUsed
					}))
			})
	})

	return Layer.mergeAll(
		Layer.succeed(ExamStore, examStoreService),
		Layer.succeed(ProgressStore, progressStoreService)
	)
}

export const ExamRpcHandlersLive = ExamRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* ExamStore
		return {
			ListMockExams: (filter) => store.listMockExams(filter),
			StartExamAttempt: (payload) => store.startExamAttempt(payload),
			SaveExamCheckpoint: (payload) => store.saveExamCheckpoint(payload),
			SubmitExamAttempt: (payload) => store.submitExamAttempt(payload),
			GetExamAttemptReview: ({ attemptId }) =>
				store.getExamAttemptReview(attemptId)
		}
	})
)

export const ProgressRpcHandlersLive = ProgressRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* ProgressStore
		return {
			GetStudentProgressSummary: ({ userId }) =>
				store.getStudentProgressSummary(userId),
			ListConceptMastery: ({ userId }) => store.listConceptMastery(userId),
			GetLeaderboard: ({ examId }) => store.getLeaderboard(examId)
		}
	})
)
```

Export `./exam-service` from `apps/server/src/index.ts`.

- [ ] **Step 4: Run tests, typecheck, and lint to verify they pass**

Run: `pnpm --filter @ahademy/server test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/server
git commit -m "Add ExamStore, ProgressStore, and Phase 2 RPC handlers in @ahademy/server"
```

---

### Task 5: Timed Mock Exam Simulator and Progress Dashboard in `@ahademy/web` (`apps/web`)

**Files:**
- Create: `apps/web/src/ExamSimulator.tsx`
- Create: `apps/web/src/StudentProgressDashboard.tsx`
- Modify: `apps/web/src/index.ts`
- Test: `apps/web/test/ExamSimulator.test.tsx`

**Interfaces:**
- Consumes: `ExamSimulatorMachine`, `ExamSimulatorEvents`, `BackwardStepperMachine`, `MockExam`, `StudentProgressSummary`, `ConceptMasteryRecord`, `LeaderboardEntry` from `@ahademy/domain`; `Badge`, `Button`, `Card`, `CardContent`, `CardHeader`, `CardTitle`, `Input`, `StemMarkdownRenderer`, `Table`, `TableBody`, `TableCell`, `TableHead`, `TableHeader`, `TableRow` from `@ahademy/ui`
- Produces: `ExamSimulator` and `StudentProgressDashboard` in `apps/web/src/`

- [ ] **Step 1: Write the failing UI test in `apps/web/test/ExamSimulator.test.tsx`**

```tsx
import {
	ConceptId,
	ExamId,
	type MockExam,
	QuestionId,
	UserId
} from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ExamSimulator, StudentProgressDashboard } from "../src/index"

const sampleExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-thpt-2026"),
	title: "De thi thu THPT Quoc Gia Mon Vat Ly",
	stage: "high_school",
	gradeOrTrack: "12",
	subject: "physics",
	durationSeconds: 3000,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Cong thuc tinh chu ky con lac don:",
			options: [
				"$T = 2\\pi\\sqrt{l/g}$",
				"$T = 2\\pi\\sqrt{g/l}$",
				"$T = \\sqrt{l/g}$",
				"$T = 2\\pi l/g$"
			],
			correctOptionIndex: 0,
			explanationMarkdown: "Chu ky con lac don phu thuoc chieu dai l va gia toc g.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		}
	]
}

describe("ExamSimulator and StudentProgressDashboard SSR", () => {
	it("renders ExamSimulator Lobby state with nos-ui Card, Badge, and Button slots", () => {
		const html = renderToStaticMarkup(<ExamSimulator exam={sampleExam} />)

		expect(html).toContain(sampleExam.title)
		expect(html).toContain("Bat dau lam bai")
		expect(html).toContain('data-slot="card"')
		expect(html).toContain('data-slot="button"')
	})

	it("renders StudentProgressDashboard summary, concept mastery, and leaderboard table", () => {
		const html = renderToStaticMarkup(
			<StudentProgressDashboard
				summary={{
					userId: UserId.makeUnsafe("u-1"),
					completedExamCount: 3,
					averageScore: 8.5,
					masteredConceptCount: 5,
					needsReviewConceptIds: [ConceptId.makeUnsafe("phys-12-wave")]
				}}
				mastery={[
					{
						userId: UserId.makeUnsafe("u-1"),
						conceptId: ConceptId.makeUnsafe("phys-12-wave"),
						attemptsCount: 2,
						correctCount: 1,
						lastFailedNodeId: undefined,
						updatedAtEpochMs: 1_700_000_000_000
					}
				]}
				leaderboard={[
					{
						rank: 1,
						userId: UserId.makeUnsafe("u-1"),
						examId: sampleExam.examId,
						bestScore: 9.25,
						durationSecondsUsed: 2400
					}
				]}
			/>
		)

		expect(html).toContain("8.5")
		expect(html).toContain("phys-12-wave")
		expect(html).toContain("9.25")
		expect(html).toContain('data-slot="table"')
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/web test test/ExamSimulator.test.tsx`
Expected: FAIL with missing `ExamSimulator` and `StudentProgressDashboard`.

- [ ] **Step 3: Implement `ExamSimulator.tsx`, `StudentProgressDashboard.tsx`, and export them from `apps/web/src/index.ts`**

Create `apps/web/src/ExamSimulator.tsx`:

```tsx
import {
	BackwardStepperEvents,
	BackwardStepperMachine,
	type BackwardTree,
	ExamSimulatorEvents,
	ExamSimulatorMachine,
	type FormulaOrRuleNode,
	type MockExam
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	Input,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	MachineState
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"

const ExamMachineContext = createMachineContext(
	({ input }: { readonly input: MockExam }) =>
		AtomMachine.make(ExamSimulatorMachine, input)
)

const ReviewStepperContext = createMachineContext(
	({ input }: { readonly input: BackwardTree }) =>
		AtomMachine.make(BackwardStepperMachine, input)
)

function MissedQuestionBackwardReview({
	tree
}: {
	readonly tree: BackwardTree
}) {
	const machine = ReviewStepperContext.useMachine()
	const send = useAtomSet(machine.send)
	const ruleNodes = tree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)

	return (
		<Card size="sm">
			<CardHeader>
				<CardTitle>On tap suy luan nguoc cho cau sai</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				<MachineState machine={machine} path="ViewingGoal" inactive={null}>
					{() => (
						<div className="space-y-2">
							<p>Muc tieu can tim: {tree.goalNodeId}</p>
							<Button
								type="button"
								size="sm"
								onClick={() => send(BackwardStepperEvents.StartStepping())}
							>
								Bat dau suy luan nguoc
							</Button>
						</div>
					)}
				</MachineState>
				<MachineState
					machine={machine}
					path="SelectingPrerequisite"
					inactive={null}
				>
					{({ value }) => (
						<div className="space-y-2">
							<p>Chon cong thuc cho: {value.activeTargetId}</p>
							<div className="flex flex-wrap gap-2">
								{ruleNodes.map((rule) => (
									<Button
										key={rule.nodeId}
										type="button"
										variant="secondary"
										size="sm"
										onClick={() =>
											send(
												BackwardStepperEvents.SelectCandidateRule({
													ruleNodeId: rule.nodeId
												})
											)
										}
									>
										{rule.formulaLatex}
									</Button>
								))}
							</div>
						</div>
					)}
				</MachineState>
				<MachineState machine={machine} path="RevealingHint" inactive={null}>
					{({ value }) => (
						<div role="alert" className="space-y-2">
							<p>{value.hintMessage}</p>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => send(BackwardStepperEvents.DismissHint())}
							>
								Chon lai cong thuc
							</Button>
						</div>
					)}
				</MachineState>
				<MachineState machine={machine} path="BackwardComplete" inactive={null}>
					{() => <p>Da hoan thanh cay suy luan nguoc cho cau hoi nay.</p>}
				</MachineState>
			</CardContent>
		</Card>
	)
}

function ExamSimulatorInteractive({ exam }: { readonly exam: MockExam }) {
	const machine = ExamMachineContext.useMachine()
	const send = useAtomSet(machine.send)

	return (
		<section aria-label="Phong thi thu THPT Quoc Gia" className="space-y-4">
			<MachineState machine={machine} path="Lobby" inactive={null}>
				{() => (
					<Card>
						<CardHeader>
							<div className="flex items-center gap-2">
								<Badge variant="secondary">{exam.subject}</Badge>
								<Badge variant="outline">
									{Math.round(exam.durationSeconds / 60)} phut
								</Badge>
							</div>
							<CardTitle>{exam.title}</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<p>So luong cau hoi: {exam.questions.length} cau</p>
							<Button
								type="button"
								onClick={() => send(ExamSimulatorEvents.StartExam())}
							>
								Bat dau lam bai
							</Button>
						</CardContent>
					</Card>
				)}
			</MachineState>

			<MachineState machine={machine} path="InProgress" inactive={null}>
				{({ value }) => {
					const activeQuestion =
						exam.questions.find(
							(q) => q.questionId === value.activeQuestionId
						) ?? exam.questions[0]

					if (!activeQuestion) {
						return null
					}

					return (
						<Card>
							<CardHeader className="flex flex-row items-center justify-between">
								<CardTitle>Cau hoi {activeQuestion.questionId}</CardTitle>
								<div className="flex gap-2">
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() =>
											send(
												ExamSimulatorEvents.FlagQuestion({
													questionId: activeQuestion.questionId
												})
											)
										}
									>
										Danh dau xem lai
									</Button>
									<Button
										type="button"
										variant="default"
										size="sm"
										onClick={() => send(ExamSimulatorEvents.SubmitExam())}
									>
										Nop bai
									</Button>
								</div>
							</CardHeader>
							<CardContent className="space-y-4">
								<StemMarkdownRenderer markdown={activeQuestion.promptMarkdown} />
								{activeQuestion._tag === "MultipleChoiceQuestion" ? (
									<div className="grid gap-2">
										{activeQuestion.options.map((optionText, idx) => (
											<Button
												key={`${activeQuestion.questionId}-opt-${idx}`}
												type="button"
												variant="secondary"
												size="sm"
												onClick={() =>
													send(
														ExamSimulatorEvents.AnswerQuestion({
															answer: {
																_tag: "MultipleChoiceAnswer",
																questionId: activeQuestion.questionId,
																selectedOptionIndex: idx as 0 | 1 | 2 | 3
															}
														})
													)
												}
											>
												<StemMarkdownRenderer markdown={optionText} />
											</Button>
										))}
									</div>
								) : null}
								{activeQuestion._tag === "ShortResponseQuestion" ? (
									<Input
										aria-label="Dap an tra loi ngan"
										placeholder="Nhap so thap phan"
										onBlur={(event) =>
											send(
												ExamSimulatorEvents.AnswerQuestion({
													answer: {
														_tag: "ShortResponseAnswer",
														questionId: activeQuestion.questionId,
														rawText: event.currentTarget.value
													}
												})
											)
										}
									/>
								) : null}
							</CardContent>
						</Card>
					)
				}}
			</MachineState>

			<MachineState machine={machine} path="Completed" inactive={null}>
				{({ value }) => (
					<Card>
						<CardHeader>
							<CardTitle>
								Ket qua: {value.scoreSummary.totalScore} /{" "}
								{value.scoreSummary.maxScore} diem
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<p>
								So cau dung hoan toan: {value.scoreSummary.correctQuestionCount}
							</p>
							<div className="flex flex-wrap gap-2">
								{value.scoreSummary.missedQuestionIds.map((questionId) => (
									<Button
										key={questionId}
										type="button"
										variant="outline"
										size="sm"
										onClick={() =>
											send(
												ExamSimulatorEvents.InspectQuestion({
													questionId
												})
											)
										}
									>
										Xem lai {questionId}
									</Button>
								))}
							</div>
						</CardContent>
					</Card>
				)}
			</MachineState>

			<MachineState
				machine={machine}
				path="ReviewingWrongAnswers"
				inactive={null}
			>
				{({ value }) => {
					const inspected = exam.questions.find(
						(q) => q.questionId === value.inspectedQuestionId
					)
					if (!inspected) {
						return null
					}
					return (
						<Card>
							<CardHeader className="flex flex-row items-center justify-between">
								<CardTitle>Chua chi tiet cau {inspected.questionId}</CardTitle>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => send(ExamSimulatorEvents.BackToSummary())}
								>
									Quay lai bang diem
								</Button>
							</CardHeader>
							<CardContent className="space-y-4">
								<StemMarkdownRenderer markdown={inspected.explanationMarkdown} />
								{inspected.backwardTree ? (
									<ReviewStepperContext.Provider input={inspected.backwardTree}>
										<MissedQuestionBackwardReview tree={inspected.backwardTree} />
									</ReviewStepperContext.Provider>
								) : null}
							</CardContent>
						</Card>
					)
				}}
			</MachineState>
		</section>
	)
}

export function ExamSimulator({ exam }: { readonly exam: MockExam }) {
	return (
		<ExamMachineContext.Provider input={exam}>
			<ExamSimulatorInteractive exam={exam} />
		</ExamMachineContext.Provider>
	)
}
```

Create `apps/web/src/StudentProgressDashboard.tsx`:

```tsx
import type {
	ConceptMasteryRecord,
	LeaderboardEntry,
	StudentProgressSummary
} from "@ahademy/domain"
import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from "@ahademy/ui"

export function StudentProgressDashboard({
	summary,
	mastery,
	leaderboard
}: {
	readonly summary: StudentProgressSummary
	readonly mastery: ReadonlyArray<ConceptMasteryRecord>
	readonly leaderboard: ReadonlyArray<LeaderboardEntry>
}) {
	return (
		<section aria-label="Tien do hoc tap va Bang xep hang" className="space-y-6">
			<div className="grid gap-4 md:grid-cols-3">
				<Card size="sm">
					<CardHeader>
						<CardTitle>De thi da hoan thanh</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold">{summary.completedExamCount}</p>
					</CardContent>
				</Card>
				<Card size="sm">
					<CardHeader>
						<CardTitle>Diem trung binh</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold">{summary.averageScore}</p>
					</CardContent>
				</Card>
				<Card size="sm">
					<CardHeader>
						<CardTitle>Chuyen de da vung</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold">
							{summary.masteredConceptCount}
						</p>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Chuyen de can on tap suy luan nguoc</CardTitle>
				</CardHeader>
				<CardContent className="space-y-2">
					{mastery.map((record) => (
						<div
							key={record.conceptId}
							className="flex items-center justify-between rounded border-2 border-border p-3"
						>
							<span className="font-medium">{record.conceptId}</span>
							<Badge variant="secondary">
								Dung {record.correctCount} / {record.attemptsCount} lan
							</Badge>
						</div>
					))}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Bang xep hang phong thi</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Hang</TableHead>
								<TableHead>Hoc sinh</TableHead>
								<TableHead>Diem cao nhat</TableHead>
								<TableHead>Thoi gian</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{leaderboard.map((entry) => (
								<TableRow key={`${entry.examId}-${entry.userId}`}>
									<TableCell>{entry.rank}</TableCell>
									<TableCell>{entry.userId}</TableCell>
									<TableCell>{entry.bestScore}</TableCell>
									<TableCell>{entry.durationSecondsUsed}s</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</section>
	)
}
```

Export `./ExamSimulator` and `./StudentProgressDashboard` from `apps/web/src/index.ts`.

- [ ] **Step 4: Run full workspace tests, typecheck, and lint**

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web
git commit -m "Add ExamSimulator with backward review and StudentProgressDashboard in @ahademy/web"
```
