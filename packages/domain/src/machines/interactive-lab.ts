import { Machine } from "@typeonce/effect-machine"
import { Schema } from "effect"
import { InteractiveLabBlock } from "../interactive-lab"

export const InteractiveLabRoot = Machine.state({
	fields: {
		lab: InteractiveLabBlock,
		predictionCorrect: Schema.Boolean,
		manipulationAttempts: Schema.Number
	},
	states: {
		Predicting: {},
		PredictionReviewed: {
			fields: {
				selectedOptionIndex: Schema.Literals([0, 1, 2]),
				isCorrect: Schema.Boolean
			}
		},
		Manipulating: {
			fields: {
				lastAttemptFeedback: Schema.optional(Schema.String)
			}
		},
		Synthesizing: {}
	}
})

export const InteractiveLabEvents = Machine.events({
	SubmitPrediction: {
		optionIndex: Schema.Literals([0, 1, 2])
	},
	StartManipulation: {},
	EvaluateManipulation: {
		isGoalReached: Schema.Boolean,
		feedbackMessage: Schema.optional(Schema.String)
	},
	ResetLab: {}
})

export const InteractiveLabMachine = Machine.make({
	root: InteractiveLabRoot,
	input: InteractiveLabBlock,
	events: InteractiveLabEvents,
	branches: {
		evaluateGoal: {
			keepManipulating: {
				target: "Manipulating",
				update: "root",
				title: "Goal not yet reached, keep manipulating"
			},
			goalReached: {
				target: "Synthesizing",
				update: "root",
				title: "Target manipulation state reached"
			}
		}
	}
}).handle({
	root: ({ input }) => ({
		lab: input,
		predictionCorrect: false,
		manipulationAttempts: 0
	}),
	initial: {
		target: "Predicting"
	},
	on: {
		ResetLab: {
			initialize: ({ root }) => root.lab
		}
	},
	states: {
		Predicting: {
			on: {
				SubmitPrediction: {
					target: "PredictionReviewed",
					update: "root",
					data: ({ event, root }) => {
						const isCorrect =
							event.optionIndex === root.lab.prediction.correctOptionIndex
						return {
							target: {
								selectedOptionIndex: event.optionIndex,
								isCorrect
							},
							update: {
								lab: root.lab,
								predictionCorrect: isCorrect,
								manipulationAttempts: root.manipulationAttempts
							}
						}
					}
				}
			}
		},
		PredictionReviewed: {
			on: {
				StartManipulation: {
					target: "Manipulating",
					data: () => ({
						lastAttemptFeedback: undefined
					})
				}
			}
		},
		Manipulating: {
			on: {
				EvaluateManipulation: {
					branches: "evaluateGoal",
					resolve: ({ event, root, select }) => {
						const nextAttempts = root.manipulationAttempts + 1
						if (event.isGoalReached) {
							return select.goalReached({
								update: {
									data: {
										lab: root.lab,
										predictionCorrect: root.predictionCorrect,
										manipulationAttempts: nextAttempts
									}
								}
							})
						}
						return select.keepManipulating({
							data: {
								lastAttemptFeedback: event.feedbackMessage
							},
							update: {
								data: {
									lab: root.lab,
									predictionCorrect: root.predictionCorrect,
									manipulationAttempts: nextAttempts
								}
							}
						})
					}
				}
			}
		},
		Synthesizing: {}
	}
})
