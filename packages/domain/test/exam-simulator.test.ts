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
	it.effect(
		"transitions through Lobby, InProgress, SyncingCheckpoint, Submitting, Completed, and ReviewingWrongAnswers",
		() =>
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
				expect(finalStep?.afterConfiguration).toContain("ReviewingWrongAnswers")
				expect(finalStep?.after.value.remainingSeconds).toBe(570)
				expect(finalStep?.after.value.scoreSummary?.totalScore).toBe(0.25)
				expect(finalStep?.after.value.scoreSummary?.missedQuestionIds).toEqual([
					QuestionId.makeUnsafe("q-2")
				])
			})
	)

	it.effect("auto-submits to Completed when timer expires via TickTimer branch", () =>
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
					{ _tag: "TickTimer", elapsedSeconds: 600 }
				]
			})

			yield* MachineTest.verify(ExamSimulatorMachine, trace)
			const finalStep = trace.steps[trace.steps.length - 1]
			expect(finalStep?.afterConfiguration).toContain("Completed")
			expect(finalStep?.after.value.remainingSeconds).toBe(0)
			expect(finalStep?.after.value.scoreSummary?.totalScore).toBe(0.25)
		})
	)

	it.effect("navigates between ReviewingWrongAnswers and Completed via BackToSummary", () =>
		Effect.gen(function*() {
			const trace = yield* MachineTest.run(ExamSimulatorMachine, {
				input: sampleExam,
				events: [
					{ _tag: "StartExam" },
					{ _tag: "SubmitExam" },
					{ _tag: "FinalizeSubmission" },
					{
						_tag: "InspectQuestion",
						questionId: QuestionId.makeUnsafe("q-1")
					},
					{ _tag: "BackToSummary" }
				]
			})

			yield* MachineTest.verify(ExamSimulatorMachine, trace)
			const inspectStep = trace.steps[3]
			expect(inspectStep?.afterConfiguration).toContain("ReviewingWrongAnswers")

			const backStep = trace.steps[4]
			expect(backStep?.afterConfiguration).toContain("Completed")
			expect(backStep?.after.value.scoreSummary?.totalScore).toBe(0)
		})
	)

	it.effect("supports SelectQuestion and toggling FlagQuestion", () =>
		Effect.gen(function*() {
			const trace = yield* MachineTest.run(ExamSimulatorMachine, {
				input: sampleExam,
				events: [
					{ _tag: "StartExam" },
					{
						_tag: "SelectQuestion",
						questionId: QuestionId.makeUnsafe("q-2")
					},
					{
						_tag: "FlagQuestion",
						questionId: QuestionId.makeUnsafe("q-2")
					},
					{
						_tag: "FlagQuestion",
						questionId: QuestionId.makeUnsafe("q-2")
					}
				]
			})

			yield* MachineTest.verify(ExamSimulatorMachine, trace)
			const flaggedStep = trace.steps[2]
			expect(flaggedStep?.after.value.flaggedQuestionIds).toEqual([
				QuestionId.makeUnsafe("q-2")
			])

			const unflaggedStep = trace.steps[3]
			expect(unflaggedStep?.after.value.flaggedQuestionIds).toEqual([])
		})
	)

	it.effect("allows canceling submission back to InProgress and retaking after completion", () =>
		Effect.gen(function*() {
			const trace = yield* MachineTest.run(ExamSimulatorMachine, {
				input: sampleExam,
				events: [
					{ _tag: "StartExam" },
					{
						_tag: "SelectQuestion",
						questionId: QuestionId.makeUnsafe("q-2")
					},
					{ _tag: "SubmitExam" },
					{ _tag: "CancelSubmission" },
					{ _tag: "SubmitExam" },
					{ _tag: "FinalizeSubmission" },
					{ _tag: "RetakeExam" }
				]
			})

			yield* MachineTest.verify(ExamSimulatorMachine, trace)
			expect(trace.steps[2]?.afterConfiguration).toContain("Submitting")
			expect(trace.steps[3]?.afterConfiguration).toContain("InProgress")
			expect(trace.steps[5]?.afterConfiguration).toContain("Completed")
			expect(trace.steps[6]?.afterConfiguration).toContain("Lobby")
			expect(trace.steps[6]?.after.value.answers).toEqual([])
			expect(trace.steps[6]?.after.value.remainingSeconds).toBe(
				sampleExam.durationSeconds
			)
		})
	)

	it.effect("continues counting down TickTimer during SyncingCheckpoint and Submitting and auto-submits at zero", () =>
		Effect.gen(function*() {
			const trace = yield* MachineTest.run(ExamSimulatorMachine, {
				input: sampleExam,
				events: [
					{ _tag: "StartExam" },
					{ _tag: "RequestCheckpointSync" },
					{ _tag: "TickTimer", elapsedSeconds: 20 },
					{ _tag: "CheckpointSynced" },
					{ _tag: "SubmitExam" },
					{ _tag: "TickTimer", elapsedSeconds: 30 },
					{ _tag: "TickTimer", elapsedSeconds: 550 }
				]
			})

			yield* MachineTest.verify(ExamSimulatorMachine, trace)
			expect(trace.steps[2]?.afterConfiguration).toContain("SyncingCheckpoint")
			expect(trace.steps[2]?.after.value.remainingSeconds).toBe(580)
			expect(trace.steps[5]?.afterConfiguration).toContain("Submitting")
			expect(trace.steps[5]?.after.value.remainingSeconds).toBe(550)
			expect(trace.steps[6]?.afterConfiguration).toContain("Completed")
			expect(trace.steps[6]?.after.value.remainingSeconds).toBe(0)
		})
	)
})
