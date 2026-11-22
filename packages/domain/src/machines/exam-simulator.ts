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
		Submitting: {
			fields: {
				activeQuestionId: QuestionId
			}
		},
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
	CancelSubmission: {},
	FinalizeSubmission: {},
	InspectQuestion: {
		questionId: QuestionId
	},
	BackToSummary: {},
	RetakeExam: {}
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
					target: "Submitting",
					data: ({ state }) => ({
						activeQuestionId: state.activeQuestionId
					})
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
				CancelSubmission: {
					target: "InProgress",
					data: ({ state }) => ({
						activeQuestionId: state.activeQuestionId
					})
				},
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
				},
				RetakeExam: {
					target: "Lobby",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							exam: root.exam,
							remainingSeconds: root.exam.durationSeconds,
							answers: [],
							flaggedQuestionIds: [],
							scoreSummary: undefined
						}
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
				},
				RetakeExam: {
					target: "Lobby",
					update: "root",
					data: ({ root }) => ({
						target: undefined,
						update: {
							exam: root.exam,
							remainingSeconds: root.exam.durationSeconds,
							answers: [],
							flaggedQuestionIds: [],
							scoreSummary: undefined
						}
					})
				}
			}
		}
	}
})
