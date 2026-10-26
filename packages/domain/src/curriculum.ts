import { Effect, Schema } from "effect"
import { InvalidBackwardGraphError } from "./errors"
import { BackwardNodeId, ConceptId } from "./ids"

export const EducationStage = Schema.Literals([
	"primary",
	"middle",
	"high_school",
	"university"
])
export type EducationStage = typeof EducationStage.Type

export const Subject = Schema.Literals([
	"math",
	"physics",
	"chemistry",
	"biology",
	"natural_science",
	"informatics",
	"technology"
])
export type Subject = typeof Subject.Type

export const RealWorldHook = Schema.Struct({
	phenomenonQuestion: Schema.String,
	explanationMarkdown: Schema.String
})
export type RealWorldHook = typeof RealWorldHook.Type

export const AnalogyBlock = Schema.Struct({
	title: Schema.String,
	bodyMarkdown: Schema.String
})
export type AnalogyBlock = typeof AnalogyBlock.Type

export const GoalNode = Schema.Struct({
	_tag: Schema.Literal("GoalNode"),
	nodeId: BackwardNodeId,
	targetSymbol: Schema.String,
	promptQuestion: Schema.String,
	correctRuleNodeId: BackwardNodeId,
	distractorRuleNodeIds: Schema.Array(BackwardNodeId)
})
export type GoalNode = typeof GoalNode.Type

export const FormulaOrRuleNode = Schema.Struct({
	_tag: Schema.Literal("FormulaOrRuleNode"),
	nodeId: BackwardNodeId,
	formulaLatex: Schema.String,
	explanation: Schema.String,
	requiredNodeIds: Schema.Array(BackwardNodeId),
	distractorHint: Schema.optional(Schema.String)
})
export type FormulaOrRuleNode = typeof FormulaOrRuleNode.Type

export const GivenFactNode = Schema.Struct({
	_tag: Schema.Literal("GivenFactNode"),
	nodeId: BackwardNodeId,
	factLabel: Schema.String,
	valueText: Schema.optional(Schema.String),
	valueOrExpression: Schema.optional(Schema.String)
})
export type GivenFactNode = typeof GivenFactNode.Type

export const BackwardNode = Schema.Union([
	GoalNode,
	FormulaOrRuleNode,
	GivenFactNode
])
export type BackwardNode = typeof BackwardNode.Type

export const BackwardTree = Schema.Struct({
	goalNodeId: BackwardNodeId,
	nodes: Schema.Array(BackwardNode)
})
export type BackwardTree = typeof BackwardTree.Type

export const ForwardStep = Schema.Struct({
	stepNumber: Schema.Number,
	description: Schema.String,
	latexExpression: Schema.String
})
export type ForwardStep = typeof ForwardStep.Type

export const ForwardExecution = Schema.Struct({
	steps: Schema.Array(ForwardStep),
	finalAnswerText: Schema.String
})
export type ForwardExecution = typeof ForwardExecution.Type

export const ConceptSummary = Schema.Struct({
	conceptId: ConceptId,
	stage: EducationStage,
	gradeOrTrack: Schema.String,
	subject: Subject,
	topicSlug: Schema.String,
	title: Schema.String,
	version: Schema.Number
})
export type ConceptSummary = typeof ConceptSummary.Type

export const ConceptPack = Schema.Struct({
	conceptId: ConceptId,
	version: Schema.Number,
	stage: EducationStage,
	gradeOrTrack: Schema.String,
	subject: Subject,
	topicSlug: Schema.String,
	title: Schema.String,
	realWorldHook: RealWorldHook,
	analogyBlock: AnalogyBlock,
	backwardTree: BackwardTree,
	forwardExecution: ForwardExecution
})
export type ConceptPack = typeof ConceptPack.Type

export const validateBackwardTree = (
	tree: BackwardTree
): Effect.Effect<BackwardTree, InvalidBackwardGraphError> =>
	Effect.gen(function*() {
		const byId = new Map<BackwardNodeId, BackwardNode>()
		for (const node of tree.nodes) {
			if (byId.has(node.nodeId)) {
				return yield* new InvalidBackwardGraphError({
					reason: `Duplicate nodeId ${node.nodeId}`
				})
			}
			byId.set(node.nodeId, node)
		}

		const goal = byId.get(tree.goalNodeId)
		if (!goal || goal._tag !== "GoalNode") {
			return yield* new InvalidBackwardGraphError({
				reason: `Missing GoalNode for goalNodeId ${tree.goalNodeId}`
			})
		}

		const visiting = new Set<BackwardNodeId>()
		const visited = new Set<BackwardNodeId>()

		const walkActiveChain = (
			nodeId: BackwardNodeId
		): Effect.Effect<void, InvalidBackwardGraphError> =>
			Effect.gen(function*() {
				if (visiting.has(nodeId)) {
					return yield* new InvalidBackwardGraphError({
						reason: `Cycle detected at ${nodeId}`
					})
				}
				if (visited.has(nodeId)) {
					return
				}
				const node = byId.get(nodeId)
				if (!node) {
					return yield* new InvalidBackwardGraphError({
						reason: `Referenced node ${nodeId} does not exist`
					})
				}

				visiting.add(nodeId)
				if (node._tag === "GoalNode") {
					const correctRule = byId.get(node.correctRuleNodeId)
					if (!correctRule || correctRule._tag !== "FormulaOrRuleNode") {
						return yield* new InvalidBackwardGraphError({
							reason: `GoalNode ${node.nodeId} correctRuleNodeId ${node.correctRuleNodeId} must reference a FormulaOrRuleNode`
						})
					}
					for (const distractorId of node.distractorRuleNodeIds) {
						const distractor = byId.get(distractorId)
						if (!distractor || distractor._tag !== "FormulaOrRuleNode") {
							return yield* new InvalidBackwardGraphError({
								reason: `Invalid distractor node ${distractorId}`
							})
						}
					}
					yield* walkActiveChain(node.correctRuleNodeId)
				} else if (node._tag === "FormulaOrRuleNode") {
					if (node.requiredNodeIds.length === 0) {
						return yield* new InvalidBackwardGraphError({
							reason: `Active FormulaOrRuleNode ${node.nodeId} must require at least one child node`
						})
					}
					for (const childId of node.requiredNodeIds) {
						const childNode = byId.get(childId)
						if (
							!childNode ||
							(childNode._tag !== "GoalNode" &&
								childNode._tag !== "GivenFactNode")
						) {
							return yield* new InvalidBackwardGraphError({
								reason: `FormulaOrRuleNode ${node.nodeId} requiredNodeId ${childId} must reference a GoalNode or GivenFactNode`
							})
						}
						yield* walkActiveChain(childId)
					}
				}
				visiting.delete(nodeId)
				visited.add(nodeId)
			})

		yield* walkActiveChain(tree.goalNodeId)
		return tree
	})
