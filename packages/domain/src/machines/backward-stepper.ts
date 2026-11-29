import { Machine } from "@typeonce/effect-machine"
import { Schema } from "effect"
import { BackwardTree } from "../curriculum"
import { BackwardNodeId } from "../ids"

export const BackwardStepperRoot = Machine.state({
	fields: {
		tree: BackwardTree,
		resolvedNodeIds: Schema.Array(BackwardNodeId),
		pendingTargetIds: Schema.Array(BackwardNodeId)
	},
	states: {
		ViewingGoal: {},
		SelectingPrerequisite: {
			fields: {
				activeTargetId: BackwardNodeId
			}
		},
		RevealingHint: {
			fields: {
				activeTargetId: BackwardNodeId,
				hintMessage: Schema.String
			}
		},
		BackwardComplete: {},
		ForwardCalculation: {}
	}
})

export const BackwardStepperEvents = Machine.events({
	StartStepping: {},
	SelectCandidateRule: {
		ruleNodeId: BackwardNodeId,
		locale: Schema.optional(Schema.Literals(["vi", "en"]))
	},
	DismissHint: {},
	FlipToForward: {},
	ResetTree: {}
})

export const stepRuleSelection = (
	tree: BackwardTree,
	resolvedNodeIds: ReadonlyArray<BackwardNodeId>,
	pendingTargetIds: ReadonlyArray<BackwardNodeId>,
	activeTargetId: BackwardNodeId,
	ruleNodeId: BackwardNodeId,
	locale: "vi" | "en" = "vi"
) => {
	const byId = new Map(tree.nodes.map((node) => [node.nodeId, node]))
	const targetNode = byId.get(activeTargetId)
	const selectedRule = byId.get(ruleNodeId)

	if (
		!targetNode ||
		targetNode._tag !== "GoalNode" ||
		!selectedRule ||
		selectedRule._tag !== "FormulaOrRuleNode" ||
		targetNode.correctRuleNodeId !== ruleNodeId
	) {
		const hintMessage =
			selectedRule && selectedRule._tag === "FormulaOrRuleNode" && selectedRule.distractorHint
				? selectedRule.distractorHint
				: locale === "en"
					? "This formula does not directly solve the active target quantity."
					: "Công thức này không dẫn trực tiếp tới đại lượng cần tìm."
		return {
			kind: "wrong" as const,
			hintMessage
		}
	}

	const nextResolved = new Set<BackwardNodeId>(resolvedNodeIds)
	nextResolved.add(activeTargetId)
	nextResolved.add(ruleNodeId)

	const nextPending = pendingTargetIds.filter((id) => id !== activeTargetId)
	for (const reqId of selectedRule.requiredNodeIds) {
		const reqNode = byId.get(reqId)
		if (reqNode?._tag === "GivenFactNode") {
			nextResolved.add(reqId)
		} else if (
			reqNode &&
			!nextResolved.has(reqId) &&
			!nextPending.includes(reqId)
		) {
			nextPending.push(reqId)
		}
	}

	return {
		kind: "correct" as const,
		resolvedNodeIds: Array.from(nextResolved),
		pendingTargetIds: nextPending
	}
}

export const BackwardStepperMachine = Machine.make({
	root: BackwardStepperRoot,
	input: BackwardTree,
	events: BackwardStepperEvents,
	branches: {
		evaluateRule: {
			wrong: {
				target: "RevealingHint",
				title: "Distractor formula selected"
			},
			nextTarget: {
				target: "SelectingPrerequisite",
				update: "root",
				title: "Advance to next unresolved prerequisite"
			},
			complete: {
				target: "BackwardComplete",
				update: "root",
				title: "All branches connected to GivenFactNodes"
			}
		}
	}
}).handle({
	root: ({ input }) => ({
		tree: input,
		resolvedNodeIds: [],
		pendingTargetIds: [input.goalNodeId]
	}),
	initial: {
		target: "ViewingGoal"
	},
	on: {
		ResetTree: {
			initialize: ({ root }) => root.tree
		}
	},
	states: {
		ViewingGoal: {
			on: {
				StartStepping: {
					target: "SelectingPrerequisite",
					data: ({ root }) => ({
						activeTargetId: root.tree.goalNodeId
					})
				}
			}
		},
		SelectingPrerequisite: {
			on: {
				SelectCandidateRule: {
					branches: "evaluateRule",
					resolve: ({ event, root, select, state }) => {
						const outcome = stepRuleSelection(
							root.tree,
							root.resolvedNodeIds,
							root.pendingTargetIds,
							state.activeTargetId,
							event.ruleNodeId,
							event.locale
						)
						if (outcome.kind === "wrong") {
							return select.wrong({
								data: {
									activeTargetId: state.activeTargetId,
									hintMessage: outcome.hintMessage
								}
							})
						}
						const nextTargetId = outcome.pendingTargetIds[0]
						if (nextTargetId !== undefined) {
							return select.nextTarget({
								data: {
									activeTargetId: nextTargetId
								},
								update: {
									data: {
										tree: root.tree,
										resolvedNodeIds: outcome.resolvedNodeIds,
										pendingTargetIds: outcome.pendingTargetIds
									}
								}
							})
						}
						return select.complete({
							update: {
								data: {
									tree: root.tree,
									resolvedNodeIds: outcome.resolvedNodeIds,
									pendingTargetIds: []
								}
							}
						})
					}
				}
			}
		},
		RevealingHint: {
			on: {
				DismissHint: {
					target: "SelectingPrerequisite",
					data: ({ state }) => ({
						activeTargetId: state.activeTargetId
					})
				}
			}
		},
		BackwardComplete: {
			on: {
				FlipToForward: {
					target: "ForwardCalculation"
				}
			}
		},
		ForwardCalculation: {}
	}
})
