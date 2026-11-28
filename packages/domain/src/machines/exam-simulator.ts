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

const isEmptyExamAnswer = (answer: ExamQuestionAnswer): boolean =>
	ExamQuestionAnswer.match(answer, {
		MultipleChoiceAnswer: () => false,
		ShortResponseAnswer: (sr) => sr.rawText.trim().length === 0,
		TrueFalseClusterAnswer: (tf) => tf.choices.every((choice) => choice === null)
	})

const upsertAnswer = (
	existing: ReadonlyArray<ExamQuestionAnswer>,
	next: ExamQuestionAnswer
): ReadonlyArray<ExamQuestionAnswer> => {
	const filtered = existing.filter((item) => item.questionId !== next.questionId)
	return isEmptyExamAnswer(next) ? filtered : [...filtered, next]
}

const toggleFlagged = (
	existing: ReadonlyArray<QuestionId>,
	questionId: QuestionId
): ReadonlyArray<QuestionId> =>
	existing.includes(questionId)
		? existing.filter((id) => id !== questionId)
		: [...existing, questionId]

const resolveExamTickTimer = <RRunning, RExpired>(args: {
	readonly elapsedSeconds: number
	readonly root: {
		readonly exam: typeof MockExam.Type
		readonly remainingSeconds: number
		readonly answers: ReadonlyArray<typeof ExamQuestionAnswer.Type>
		readonly flaggedQuestionIds: ReadonlyArray<typeof QuestionId.Type>
		readonly scoreSummary: typeof ExamScoreSummary.Type | undefined
	}
	readonly activeQuestionId: typeof QuestionId.Type
	readonly select: {
		readonly running: (payload: {
			readonly data: { readonly activeQuestionId: typeof QuestionId.Type }
			readonly update: {
				readonly data: {
					readonly exam: typeof MockExam.Type
					readonly remainingSeconds: number
					readonly answers: ReadonlyArray<typeof ExamQuestionAnswer.Type>
					readonly flaggedQuestionIds: ReadonlyArray<typeof QuestionId.Type>
					readonly scoreSummary: typeof ExamScoreSummary.Type | undefined
				}
			}
		}) => RRunning
		readonly expired: (payload: {
			readonly data: { readonly scoreSummary: typeof ExamScoreSummary.Type }
			readonly update: {
				readonly data: {
					readonly exam: typeof MockExam.Type
					readonly remainingSeconds: number
					readonly answers: ReadonlyArray<typeof ExamQuestionAnswer.Type>
					readonly flaggedQuestionIds: ReadonlyArray<typeof QuestionId.Type>
					readonly scoreSummary: typeof ExamScoreSummary.Type | undefined
				}
			}
		}) => RExpired
	}
}): RRunning | RExpired => {
	const nextRemaining = Math.max(
		0,
		args.root.remainingSeconds - Math.max(0, args.elapsedSeconds)
	)
	if (nextRemaining === 0) {
		const summary = scoreMockExam(args.root.exam, args.root.answers)
		return args.select.expired({
			data: {
				scoreSummary: summary
			},
			update: {
				data: {
					exam: args.root.exam,
					remainingSeconds: 0,
					answers: args.root.answers,
					flaggedQuestionIds: args.root.flaggedQuestionIds,
					scoreSummary: summary
				}
			}
		})
	}
	return args.select.running({
		data: {
			activeQuestionId: args.activeQuestionId
		},
		update: {
			data: {
				exam: args.root.exam,
				remainingSeconds: nextRemaining,
				answers: args.root.answers,
				flaggedQuestionIds: args.root.flaggedQuestionIds,
				scoreSummary: args.root.scoreSummary
			}
		}
	})
}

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
		},
		syncingTickOutcome: {
			running: {
				target: "SyncingCheckpoint",
				update: "root",
				title: "Timer continues while syncing checkpoint"
			},
			expired: {
				target: "Completed",
				update: "root",
				title: "Timer reached zero during checkpoint sync and auto-submitted"
			}
		},
		submittingTickOutcome: {
			running: {
				target: "Submitting",
				update: "root",
				title: "Timer continues while submit confirmation dialog is open"
			},
			expired: {
				target: "Completed",
				update: "root",
				title: "Timer reached zero during submission confirmation and auto-submitted"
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
					resolve: ({ event, root, select, state }) =>
						resolveExamTickTimer({
							elapsedSeconds: event.elapsedSeconds,
							root,
							activeQuestionId: state.activeQuestionId,
							select
						})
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
				},
				TickTimer: {
					branches: "syncingTickOutcome",
					resolve: ({ event, root, select, state }) =>
						resolveExamTickTimer({
							elapsedSeconds: event.elapsedSeconds,
							root,
							activeQuestionId: state.activeQuestionId,
							select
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
				TickTimer: {
					branches: "submittingTickOutcome",
					resolve: ({ event, root, select, state }) =>
						resolveExamTickTimer({
							elapsedSeconds: event.elapsedSeconds,
							root,
							activeQuestionId: state.activeQuestionId,
							select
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
