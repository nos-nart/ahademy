import { Schema } from "effect"

export const NodeRepresentationMode = Schema.Literals([
	"concrete_visual",
	"pictorial_bar",
	"symbolic_formula"
])
export type NodeRepresentationMode = typeof NodeRepresentationMode.Type

export const InteractivePredictionPrompt = Schema.Struct({
	questionMarkdown: Schema.String,
	options: Schema.Tuple([Schema.String, Schema.String, Schema.String]),
	correctOptionIndex: Schema.Literals([0, 1, 2]),
	explanationMarkdown: Schema.String
})
export type InteractivePredictionPrompt =
	typeof InteractivePredictionPrompt.Type

export const BarModelSegment = Schema.Struct({
	segmentId: Schema.String,
	label: Schema.String,
	initialPartsCount: Schema.Number,
	targetPartsCount: Schema.Number
})
export type BarModelSegment = typeof BarModelSegment.Type

export const BarModelManipulative = Schema.Struct({
	_tag: Schema.Literal("BarModelManipulative"),
	title: Schema.String,
	instructionMarkdown: Schema.String,
	prediction: InteractivePredictionPrompt,
	totalLabel: Schema.String,
	totalValue: Schema.Number,
	unitNoun: Schema.String,
	segments: Schema.Array(BarModelSegment),
	deductionTakeawayMarkdown: Schema.String
})
export type BarModelManipulative = typeof BarModelManipulative.Type

export const BalanceScaleManipulative = Schema.Struct({
	_tag: Schema.Literal("BalanceScaleManipulative"),
	title: Schema.String,
	instructionMarkdown: Schema.String,
	prediction: InteractivePredictionPrompt,
	leftPanLabel: Schema.String,
	rightPanLabel: Schema.String,
	initialRightWeight: Schema.Number,
	targetRightWeight: Schema.Number,
	stepWeight: Schema.Number,
	unitLabel: Schema.String,
	deductionTakeawayMarkdown: Schema.String
})
export type BalanceScaleManipulative = typeof BalanceScaleManipulative.Type

export const ParameterSandboxManipulative = Schema.Struct({
	_tag: Schema.Literal("ParameterSandboxManipulative"),
	title: Schema.String,
	instructionMarkdown: Schema.String,
	prediction: InteractivePredictionPrompt,
	parameterSymbol: Schema.String,
	parameterLabel: Schema.String,
	parameterUnit: Schema.String,
	minValue: Schema.Number,
	maxValue: Schema.Number,
	stepValue: Schema.Number,
	initialValue: Schema.Number,
	targetValue: Schema.Number,
	outputLabel: Schema.String,
	outputUnit: Schema.String,
	multiplier: Schema.Number,
	deductionTakeawayMarkdown: Schema.String
})
export type ParameterSandboxManipulative =
	typeof ParameterSandboxManipulative.Type

export const LogicTileBucket = Schema.Struct({
	bucketId: Schema.String,
	label: Schema.String
})
export type LogicTileBucket = typeof LogicTileBucket.Type

export const LogicTileItem = Schema.Struct({
	tileId: Schema.String,
	label: Schema.String,
	correctBucketId: Schema.String
})
export type LogicTileItem = typeof LogicTileItem.Type

export const LogicTileSorterManipulative = Schema.Struct({
	_tag: Schema.Literal("LogicTileSorterManipulative"),
	title: Schema.String,
	instructionMarkdown: Schema.String,
	prediction: InteractivePredictionPrompt,
	buckets: Schema.Array(LogicTileBucket),
	tiles: Schema.Array(LogicTileItem),
	deductionTakeawayMarkdown: Schema.String
})
export type LogicTileSorterManipulative =
	typeof LogicTileSorterManipulative.Type

export const InteractiveLabBlock = Schema.Union([
	BarModelManipulative,
	BalanceScaleManipulative,
	ParameterSandboxManipulative,
	LogicTileSorterManipulative
])
export type InteractiveLabBlock = typeof InteractiveLabBlock.Type

export interface InteractiveLabMatcher<R> {
	readonly BarModelManipulative: (lab: BarModelManipulative) => R
	readonly BalanceScaleManipulative: (lab: BalanceScaleManipulative) => R
	readonly ParameterSandboxManipulative: (
		lab: ParameterSandboxManipulative
	) => R
	readonly LogicTileSorterManipulative: (lab: LogicTileSorterManipulative) => R
}

export function matchInteractiveLab<R>(
	lab: InteractiveLabBlock,
	matcher: InteractiveLabMatcher<R>
): R {
	switch (lab._tag) {
		case "BarModelManipulative":
			return matcher.BarModelManipulative(lab)
		case "BalanceScaleManipulative":
			return matcher.BalanceScaleManipulative(lab)
		case "ParameterSandboxManipulative":
			return matcher.ParameterSandboxManipulative(lab)
		case "LogicTileSorterManipulative":
			return matcher.LogicTileSorterManipulative(lab)
	}
}
