import { Effect, Schema } from "effect"
import { InvalidStemBlockError } from "./errors"

export const STEM_FENCE_LANGUAGES = [
	"math-2d",
	"math-3d",
	"chem-2d",
	"bio-diagram",
	"cs-graph",
	"variation-table",
	"logic-tree",
	"data-chart",
	"physics-diagram",
	"chem-diagram"
] as const

export type StemFenceLanguage = (typeof STEM_FENCE_LANGUAGES)[number]

const Math2DDomainTuple = Schema.Tuple([Schema.Finite, Schema.Finite]).check(
	Schema.makeFilter(
		(domain) =>
			(Number.isFinite(domain[0]) &&
				Number.isFinite(domain[1]) &&
				domain[0] < domain[1]) ||
			"Domain bounds must be finite with domain[0] < domain[1]"
	)
)

const Math2DFunctionExpression = Schema.NonEmptyString.check(
	Schema.makeFilter(
		(expr) =>
			expr.trim().length > 0 ||
			"Function expression must be a non-empty trimmed string"
	)
)

export const Math2DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("math-2d"),
	xDomain: Math2DDomainTuple,
	yDomain: Math2DDomainTuple,
	functions: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			expression: Math2DFunctionExpression,
			labelLatex: Schema.optional(Schema.String)
		})
	),
	vectors: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			tail: Schema.Tuple([Schema.Finite, Schema.Finite]),
			tip: Schema.Tuple([Schema.Finite, Schema.Finite]),
			labelLatex: Schema.optional(Schema.String)
		})
	),
	asymptotes: Schema.optional(
		Schema.Array(
			Schema.Struct({
				axis: Schema.Literals(["x", "y", "oblique"]),
				value: Schema.optional(Schema.Finite),
				slope: Schema.optional(Schema.Finite),
				intercept: Schema.optional(Schema.Finite),
				label: Schema.optional(Schema.String)
			})
		)
	),
	shadedRegions: Schema.optional(
		Schema.Array(
			Schema.Struct({
				lowerFnId: Schema.optional(Schema.String),
				upperFnId: Schema.optional(Schema.String),
				fromX: Schema.Finite,
				toX: Schema.Finite,
				label: Schema.optional(Schema.String)
			})
		)
	),
	points: Schema.optional(
		Schema.Array(
			Schema.Struct({
				x: Schema.Finite,
				y: Schema.Finite,
				label: Schema.optional(Schema.String),
				kind: Schema.optional(
					Schema.Literals(["open", "closed", "extrema", "inflection"])
				)
			})
		)
	)
})
export type Math2DBlockSpec = typeof Math2DBlockSpec.Type

export const Math3DVertex = Schema.Struct({
	id: Schema.NonEmptyString,
	position: Schema.Tuple([Schema.Number, Schema.Number, Schema.Number]),
	labelLatex: Schema.NonEmptyString
})
export type Math3DVertex = typeof Math3DVertex.Type

export const Math3DEdge = Schema.Struct({
	from: Schema.NonEmptyString,
	to: Schema.NonEmptyString,
	style: Schema.Literals(["solid", "dashed", "auto"])
})
export type Math3DEdge = typeof Math3DEdge.Type

export const Math3DPresetKind = Schema.Literals([
	"pyramid_sabcd",
	"tetrahedron_sabc",
	"prism_abca1b1c1",
	"axes_oxyz",
	"custom"
])
export type Math3DPresetKind = typeof Math3DPresetKind.Type

export const Math3DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("math-3d"),
	preset: Math3DPresetKind,
	vertices: Schema.Array(Math3DVertex),
	edges: Schema.Array(Math3DEdge),
	cameraAzimuthDeg: Schema.Number,
	cameraElevationDeg: Schema.Number,
	surfaceExpression: Schema.optional(Schema.NonEmptyString),
	angles: Schema.optional(
		Schema.Array(
			Schema.Struct({
				vertexId: Schema.NonEmptyString,
				fromId: Schema.NonEmptyString,
				toId: Schema.NonEmptyString,
				label: Schema.optional(Schema.String)
			})
		)
	),
	heights: Schema.optional(
		Schema.Array(
			Schema.Struct({
				apexId: Schema.NonEmptyString,
				footId: Schema.NonEmptyString,
				label: Schema.optional(Schema.String)
			})
		)
	),
	crossSection: Schema.optional(Schema.Array(Schema.NonEmptyString)),
	interactiveRotation: Schema.optional(Schema.Boolean)
})
export type Math3DBlockSpec = typeof Math3DBlockSpec.Type

export const Chem2DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("chem-2d"),
	smiles: Schema.NonEmptyString,
	caption: Schema.optional(Schema.String),
	highlightGroup: Schema.optional(Schema.String),
	oxidationStates: Schema.optional(
		Schema.Array(
			Schema.Struct({
				atom: Schema.NonEmptyString,
				state: Schema.String
			})
		)
	),
	iupacName: Schema.optional(Schema.String)
})
export type Chem2DBlockSpec = typeof Chem2DBlockSpec.Type

export const BioDiagramBlockSpec = Schema.Struct({
	_tag: Schema.Literal("bio-diagram"),
	diagramKind: Schema.Literals([
		"pedigree",
		"dna_strand",
		"punnett_square",
		"pathway"
	]),
	nodes: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			generation: Schema.Int,
			sex: Schema.Literals(["male", "female"]),
			phenotype: Schema.Literals(["unaffected", "affected", "carrier"]),
			label: Schema.String
		})
	),
	sequenceTemplate: Schema.optional(Schema.String),
	mrnaSequence: Schema.optional(Schema.String),
	edges: Schema.optional(
		Schema.Array(
			Schema.Struct({
				from: Schema.NonEmptyString,
				to: Schema.NonEmptyString,
				kind: Schema.Literals([
					"marriage",
					"parent_child",
					"twin",
					"regulatory",
					"catalysis"
				])
			})
		)
	),
	punnett: Schema.optional(
		Schema.Struct({
			parentA: Schema.NonEmptyString,
			parentB: Schema.NonEmptyString,
			traitLabel: Schema.optional(Schema.String)
		})
	)
})
export type BioDiagramBlockSpec = typeof BioDiagramBlockSpec.Type

export const CsGraphBlockSpec = Schema.Struct({
	_tag: Schema.Literal("cs-graph"),
	directed: Schema.Boolean,
	nodes: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			label: Schema.NonEmptyString,
			x: Schema.Number,
			y: Schema.Number
		})
	),
	edges: Schema.Array(
		Schema.Struct({
			from: Schema.NonEmptyString,
			to: Schema.NonEmptyString,
			weight: Schema.optional(Schema.Number)
		})
	),
	algorithmKind: Schema.optional(
		Schema.Literals([
			"bfs",
			"dfs",
			"dijkstra",
			"mst",
			"bst",
			"flow",
			"state_machine"
		])
	),
	highlightedPath: Schema.optional(Schema.Array(Schema.NonEmptyString)),
	visitedOrder: Schema.optional(Schema.Array(Schema.NonEmptyString)),
	edgeLabels: Schema.optional(
		Schema.Array(
			Schema.Struct({
				from: Schema.NonEmptyString,
				to: Schema.NonEmptyString,
				label: Schema.String
			})
		)
	)
})
export type CsGraphBlockSpec = typeof CsGraphBlockSpec.Type

export const VariationTableBlockSpec = Schema.Struct({
	_tag: Schema.Literal("variation-table"),
	title: Schema.optional(Schema.String),
	variableName: Schema.NonEmptyString,
	derivativeLabel: Schema.optional(Schema.String),
	functionLabel: Schema.optional(Schema.String),
	xValues: Schema.Array(Schema.NonEmptyString),
	derivativeRow: Schema.Array(Schema.String),
	functionRow: Schema.Array(
		Schema.Struct({
			text: Schema.String,
			trend: Schema.optional(
				Schema.Literals(["up", "down", "flat", "asymptote", "none"])
			)
		})
	),
	asymptotes: Schema.optional(Schema.Array(Schema.String))
})
export type VariationTableBlockSpec = typeof VariationTableBlockSpec.Type

export const LogicTreeBlockSpec = Schema.Struct({
	_tag: Schema.Literal("logic-tree"),
	treeKind: Schema.Literals([
		"counting",
		"probability",
		"venn",
		"implication",
		"truth_table"
	]),
	title: Schema.optional(Schema.String),
	rootLabel: Schema.optional(Schema.String),
	branches: Schema.optional(
		Schema.Array(
			Schema.Struct({
				id: Schema.NonEmptyString,
				parentId: Schema.optional(Schema.String),
				label: Schema.NonEmptyString,
				weight: Schema.optional(Schema.String),
				leafOutcome: Schema.optional(Schema.String)
			})
		)
	),
	sets: Schema.optional(
		Schema.Array(
			Schema.Struct({
				label: Schema.NonEmptyString,
				count: Schema.optional(Schema.Number),
				items: Schema.optional(Schema.Array(Schema.String))
			})
		)
	),
	columns: Schema.optional(Schema.Array(Schema.String)),
	rows: Schema.optional(Schema.Array(Schema.Array(Schema.String)))
})
export type LogicTreeBlockSpec = typeof LogicTreeBlockSpec.Type

export const DataChartBlockSpec = Schema.Struct({
	_tag: Schema.Literal("data-chart"),
	chartKind: Schema.Literals([
		"bar",
		"grouped_bar",
		"line",
		"scatter",
		"box_plot",
		"histogram",
		"pie"
	]),
	title: Schema.optional(Schema.String),
	xLabel: Schema.optional(Schema.String),
	yLabel: Schema.optional(Schema.String),
	categories: Schema.Array(Schema.String),
	series: Schema.Array(
		Schema.Struct({
			name: Schema.String,
			values: Schema.Array(Schema.Finite),
			unit: Schema.optional(Schema.String)
		})
	),
	annotations: Schema.optional(Schema.Array(Schema.String))
})
export type DataChartBlockSpec = typeof DataChartBlockSpec.Type

export const PhysicsDiagramBlockSpec = Schema.Struct({
	_tag: Schema.Literal("physics-diagram"),
	diagramKind: Schema.Literals([
		"free_body",
		"circuit",
		"optics",
		"wave",
		"thermodynamics",
		"nuclear_decay"
	]),
	title: Schema.optional(Schema.String),
	elements: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			kind: Schema.NonEmptyString,
			label: Schema.String,
			x: Schema.Finite,
			y: Schema.Finite,
			dx: Schema.optional(Schema.Finite),
			dy: Schema.optional(Schema.Finite),
			magnitude: Schema.optional(Schema.String)
		})
	),
	connections: Schema.optional(
		Schema.Array(
			Schema.Struct({
				from: Schema.NonEmptyString,
				to: Schema.NonEmptyString,
				label: Schema.optional(Schema.String)
			})
		)
	),
	notes: Schema.optional(Schema.String)
})
export type PhysicsDiagramBlockSpec = typeof PhysicsDiagramBlockSpec.Type

export const ChemDiagramBlockSpec = Schema.Struct({
	_tag: Schema.Literal("chem-diagram"),
	diagramKind: Schema.Literals([
		"galvanic_cell",
		"titration_curve",
		"energy_profile",
		"reaction_scheme",
		"phase_diagram"
	]),
	title: Schema.optional(Schema.String),
	species: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			label: Schema.String,
			role: Schema.optional(Schema.String),
			value: Schema.optional(Schema.Finite),
			x: Schema.optional(Schema.Finite),
			y: Schema.optional(Schema.Finite)
		})
	),
	steps: Schema.optional(
		Schema.Array(
			Schema.Struct({
				from: Schema.optional(Schema.String),
				to: Schema.optional(Schema.String),
				condition: Schema.optional(Schema.String),
				label: Schema.String
			})
		)
	),
	points: Schema.optional(
		Schema.Array(
			Schema.Struct({
				x: Schema.Finite,
				y: Schema.Finite,
				label: Schema.optional(Schema.String)
			})
		)
	)
})
export type ChemDiagramBlockSpec = typeof ChemDiagramBlockSpec.Type

export const StemBlockSpec = Schema.Union([
	Math2DBlockSpec,
	Math3DBlockSpec,
	Chem2DBlockSpec,
	BioDiagramBlockSpec,
	CsGraphBlockSpec,
	VariationTableBlockSpec,
	LogicTreeBlockSpec,
	DataChartBlockSpec,
	PhysicsDiagramBlockSpec,
	ChemDiagramBlockSpec
])
export type StemBlockSpec = typeof StemBlockSpec.Type

export const makeMath3DPreset = (
	preset: Exclude<Math3DPresetKind, "custom">
): Math3DBlockSpec => {
	switch (preset) {
		case "pyramid_sabcd":
			return {
				_tag: "math-3d",
				preset: "pyramid_sabcd",
				vertices: [
					{ id: "S", position: [0, 0, 3], labelLatex: "S" },
					{ id: "A", position: [-1.5, -1.2, 0], labelLatex: "A" },
					{ id: "B", position: [1.5, -1.2, 0], labelLatex: "B" },
					{ id: "C", position: [1.2, 1.2, 0], labelLatex: "C" },
					{ id: "D", position: [-1.8, 1.2, 0], labelLatex: "D" }
				],
				edges: [
					{ from: "S", to: "A", style: "dashed" },
					{ from: "S", to: "B", style: "solid" },
					{ from: "S", to: "C", style: "solid" },
					{ from: "S", to: "D", style: "solid" },
					{ from: "A", to: "B", style: "dashed" },
					{ from: "B", to: "C", style: "solid" },
					{ from: "C", to: "D", style: "solid" },
					{ from: "D", to: "A", style: "dashed" }
				],
				cameraAzimuthDeg: 35,
				cameraElevationDeg: 25
			}
		case "tetrahedron_sabc":
			return {
				_tag: "math-3d",
				preset: "tetrahedron_sabc",
				vertices: [
					{ id: "S", position: [0, 0, 2.8], labelLatex: "S" },
					{ id: "A", position: [-1.6, -1, 0], labelLatex: "A" },
					{ id: "B", position: [1.6, -0.8, 0], labelLatex: "B" },
					{ id: "C", position: [0.1, 1.5, 0], labelLatex: "C" }
				],
				edges: [
					{ from: "S", to: "A", style: "solid" },
					{ from: "S", to: "B", style: "solid" },
					{ from: "S", to: "C", style: "solid" },
					{ from: "A", to: "B", style: "dashed" },
					{ from: "B", to: "C", style: "solid" },
					{ from: "C", to: "A", style: "solid" }
				],
				cameraAzimuthDeg: 30,
				cameraElevationDeg: 22
			}
		case "prism_abca1b1c1":
			return {
				_tag: "math-3d",
				preset: "prism_abca1b1c1",
				vertices: [
					{ id: "A", position: [-1.4, -0.9, 0], labelLatex: "A" },
					{ id: "B", position: [1.4, -0.9, 0], labelLatex: "B" },
					{ id: "C", position: [0.2, 1.3, 0], labelLatex: "C" },
					{ id: "A1", position: [-1.4, -0.9, 2.6], labelLatex: "A'" },
					{ id: "B1", position: [1.4, -0.9, 2.6], labelLatex: "B'" },
					{ id: "C1", position: [0.2, 1.3, 2.6], labelLatex: "C'" }
				],
				edges: [
					{ from: "A", to: "B", style: "dashed" },
					{ from: "B", to: "C", style: "solid" },
					{ from: "C", to: "A", style: "solid" },
					{ from: "A1", to: "B1", style: "solid" },
					{ from: "B1", to: "C1", style: "solid" },
					{ from: "C1", to: "A1", style: "solid" },
					{ from: "A", to: "A1", style: "solid" },
					{ from: "B", to: "B1", style: "solid" },
					{ from: "C", to: "C1", style: "solid" }
				],
				cameraAzimuthDeg: 32,
				cameraElevationDeg: 24
			}
		case "axes_oxyz":
			return {
				_tag: "math-3d",
				preset: "axes_oxyz",
				vertices: [
					{ id: "O", position: [0, 0, 0], labelLatex: "O" },
					{ id: "X", position: [2.5, 0, 0], labelLatex: "x" },
					{ id: "Y", position: [0, 2.5, 0], labelLatex: "y" },
					{ id: "Z", position: [0, 0, 2.5], labelLatex: "z" }
				],
				edges: [
					{ from: "O", to: "X", style: "solid" },
					{ from: "O", to: "Y", style: "solid" },
					{ from: "O", to: "Z", style: "solid" }
				],
				cameraAzimuthDeg: 40,
				cameraElevationDeg: 25
			}
	}
}

export const makeDefaultStemBlock = (
	language: StemFenceLanguage
): StemBlockSpec => {
	switch (language) {
		case "math-2d":
			return {
				_tag: "math-2d",
				xDomain: [-5, 5],
				yDomain: [-5, 5],
				functions: [
					{
						id: "f1",
						expression: "x^3 - 3*x",
						labelLatex: "y = x^3 - 3x"
					}
				],
				vectors: [
					{
						id: "v1",
						tail: [0, 0],
						tip: [2, 3],
						labelLatex: "\\vec{u}"
					}
				]
			}
		case "math-3d":
			return makeMath3DPreset("pyramid_sabcd")
		case "chem-2d":
			return {
				_tag: "chem-2d",
				smiles: "CC(=O)OC1=CC=CC=C1C(=O)O",
				caption: "Acetylsalicylic acid (Aspirin)"
			}
		case "bio-diagram":
			return {
				_tag: "bio-diagram",
				diagramKind: "pedigree",
				nodes: [
					{
						id: "I-1",
						generation: 1,
						sex: "male",
						phenotype: "affected",
						label: "I.1"
					},
					{
						id: "I-2",
						generation: 1,
						sex: "female",
						phenotype: "carrier",
						label: "I.2"
					},
					{
						id: "II-1",
						generation: 2,
						sex: "male",
						phenotype: "unaffected",
						label: "II.1"
					}
				],
				sequenceTemplate: "5'-ATG CGA TAC TAA-3'"
			}
		case "cs-graph":
			return {
				_tag: "cs-graph",
				directed: true,
				nodes: [
					{ id: "A", label: "A", x: 60, y: 60 },
					{ id: "B", label: "B", x: 160, y: 40 },
					{ id: "C", label: "C", x: 240, y: 100 }
				],
				edges: [
					{ from: "A", to: "B", weight: 4 },
					{ from: "B", to: "C", weight: 2 },
					{ from: "A", to: "C", weight: 7 }
				]
			}
		case "variation-table":
			return {
				_tag: "variation-table",
				title: "Bảng biến thiên hàm số bậc ba",
				variableName: "x",
				derivativeLabel: "y'",
				functionLabel: "y",
				xValues: ["-\\infty", "-1", "1", "+\\infty"],
				derivativeRow: ["+", "0", "-", "0", "+"],
				functionRow: [
					{ text: "-\\infty", trend: "up" },
					{ text: "2", trend: "down" },
					{ text: "-2", trend: "up" },
					{ text: "+\\infty", trend: "none" }
				]
			}
		case "logic-tree":
			return {
				_tag: "logic-tree",
				treeKind: "probability",
				title: "Sơ đồ cây xác suất",
				rootLabel: "Ω",
				branches: [
					{ id: "A", label: "A", weight: "0.6" },
					{
						id: "AB",
						parentId: "A",
						label: "B|A",
						weight: "0.5",
						leafOutcome: "P(AB) = 0.3"
					},
					{ id: "nA", label: "\\bar{A}", weight: "0.4" }
				]
			}
		case "data-chart":
			return {
				_tag: "data-chart",
				chartKind: "bar",
				title: "Mẫu số liệu thống kê",
				xLabel: "Nhóm giá trị",
				yLabel: "Tần số",
				categories: ["[10;20)", "[20;30)", "[30;40)", "[40;50)"],
				series: [{ name: "Tần số", values: [4, 9, 11, 6] }]
			}
		case "physics-diagram":
			return {
				_tag: "physics-diagram",
				diagramKind: "free_body",
				title: "Phân tích lực tác dụng lên vật",
				elements: [
					{ id: "body", kind: "block", label: "m", x: 160, y: 110 },
					{
						id: "P",
						kind: "force",
						label: "\\vec{P}",
						x: 160,
						y: 110,
						dx: 0,
						dy: 55
					},
					{
						id: "N",
						kind: "force",
						label: "\\vec{N}",
						x: 160,
						y: 110,
						dx: 0,
						dy: -55
					}
				]
			}
		case "chem-diagram":
			return {
				_tag: "chem-diagram",
				diagramKind: "energy_profile",
				title: "Giản đồ năng lượng phản ứng tỏa nhiệt",
				species: [
					{ id: "R", label: "Chất đầu", role: "reactant", y: 65 },
					{ id: "TS", label: "Trạng thái chuyển tiếp", role: "transition", y: 100 },
					{ id: "P", label: "Sản phẩm", role: "product", y: 30 }
				]
			}
	}
}

const UnknownJsonFromString = Schema.fromJsonString(Schema.Unknown)

const isPlainRecord = (
	value: unknown
): value is Readonly<Record<string, unknown>> =>
	typeof value === "object" && value !== null && !Array.isArray(value)

const isPresetWithDefaults = (
	preset: unknown
): preset is Exclude<Math3DPresetKind, "custom"> =>
	preset === "pyramid_sabcd" ||
	preset === "tetrahedron_sabc" ||
	preset === "prism_abca1b1c1" ||
	preset === "axes_oxyz"

const normalizeStemBlockPayload = (
	language: string,
	rawParsed: unknown
): unknown => {
	if (!isPlainRecord(rawParsed)) {
		return rawParsed
	}
	const record: Record<string, unknown> = { ...rawParsed }
	if (record._tag === undefined) {
		record._tag = language
	}

	if (language === "math-2d" && record._tag === "math-2d") {
		const rawRange =
			typeof record.range === "number" &&
			Number.isFinite(record.range) &&
			record.range > 0
				? record.range
				: typeof record.radius === "number" &&
						Number.isFinite(record.radius) &&
						record.radius > 0
					? record.radius
					: undefined
		if (record.xDomain === undefined) {
			if (
				Array.isArray(record.domain) &&
				record.domain.length === 2 &&
				typeof record.domain[0] === "number" &&
				typeof record.domain[1] === "number"
			) {
				record.xDomain = [record.domain[0], record.domain[1]]
			} else if (rawRange !== undefined) {
				record.xDomain = [-rawRange, rawRange]
			} else {
				record.xDomain = [-5, 5]
			}
		}
		if (record.yDomain === undefined) {
			record.yDomain = rawRange !== undefined ? [-rawRange, rawRange] : [-5, 5]
		}
		if (record.functions === undefined) {
			const topExpr =
				typeof record.expression === "string"
					? record.expression.trim()
					: typeof record.fn === "string"
						? record.fn.trim()
						: ""
			record.functions =
				topExpr.length > 0 ? [{ id: "f1", expression: topExpr }] : []
		} else if (Array.isArray(record.functions)) {
			record.functions = record.functions.map((item, idx) => {
				if (typeof item === "string") {
					return { id: `f${idx + 1}`, expression: item.trim() }
				}
				if (!isPlainRecord(item)) {
					return item
				}
				const resolvedExpression =
					typeof item.expression === "string"
						? item.expression
						: typeof item.fn === "string"
							? item.fn
							: typeof item.expr === "string"
								? item.expr
								: typeof item.formula === "string"
									? item.formula
									: undefined
				return {
					...item,
					id:
						typeof item.id === "string" && item.id.trim().length > 0
							? item.id
							: `f${idx + 1}`,
					...(resolvedExpression !== undefined
						? { expression: resolvedExpression }
						: {})
				}
			})
		}
		if (record.vectors === undefined) {
			record.vectors = []
		} else if (Array.isArray(record.vectors)) {
			record.vectors = record.vectors.map((item, idx) => {
				if (!isPlainRecord(item)) {
					return item
				}
				const resolvedTail = item.tail ?? item.from
				const resolvedTip = item.tip ?? item.to
				return {
					...item,
					id:
						typeof item.id === "string" && item.id.trim().length > 0
							? item.id
							: `v${idx + 1}`,
					...(resolvedTail !== undefined ? { tail: resolvedTail } : {}),
					...(resolvedTip !== undefined ? { tip: resolvedTip } : {})
				}
			})
		}
	} else if (language === "chem-2d" && record._tag === "chem-2d") {
		if (
			(typeof record.smiles !== "string" || record.smiles.trim().length === 0) &&
			typeof record.formula === "string" &&
			record.formula.trim().length > 0
		) {
			record.smiles = record.formula.trim()
		}
		if (
			typeof record.caption !== "string" ||
			record.caption.trim().length === 0
		) {
			const fallbackCaption =
				typeof record.label === "string" && record.label.trim().length > 0
					? record.label.trim()
					: typeof record.name === "string" && record.name.trim().length > 0
						? record.name.trim()
						: typeof record.title === "string" && record.title.trim().length > 0
							? record.title.trim()
							: undefined
			if (fallbackCaption !== undefined) {
				record.caption = fallbackCaption
			}
		}
	} else if (language === "math-3d" && record._tag === "math-3d") {
		const rawSurface =
			typeof record.surfaceExpression === "string"
				? record.surfaceExpression.trim()
				: typeof record.expression === "string"
					? record.expression.trim()
					: typeof record.fn === "string"
						? record.fn.trim()
						: ""
		if (rawSurface.length > 0) {
			record.surfaceExpression = rawSurface
		}
		if (record.preset === undefined) {
			record.preset =
				Array.isArray(record.vertices) || rawSurface.length > 0
					? "custom"
					: "pyramid_sabcd"
		}
		if (isPresetWithDefaults(record.preset)) {
			const defaults = makeMath3DPreset(record.preset)
			if (!Array.isArray(record.vertices) || record.vertices.length === 0) {
				record.vertices = defaults.vertices
			}
			if (!Array.isArray(record.edges) || record.edges.length === 0) {
				record.edges = defaults.edges
			}
			if (typeof record.cameraAzimuthDeg !== "number") {
				record.cameraAzimuthDeg = defaults.cameraAzimuthDeg
			}
			if (typeof record.cameraElevationDeg !== "number") {
				record.cameraElevationDeg = defaults.cameraElevationDeg
			}
		} else if (record.preset === "custom") {
			const axesDefaults = makeMath3DPreset("axes_oxyz")
			if (!Array.isArray(record.vertices)) {
				record.vertices = rawSurface.length > 0 ? axesDefaults.vertices : []
			}
			if (!Array.isArray(record.edges)) {
				record.edges = rawSurface.length > 0 ? axesDefaults.edges : []
			}
			if (typeof record.cameraAzimuthDeg !== "number") {
				record.cameraAzimuthDeg = 35
			}
			if (typeof record.cameraElevationDeg !== "number") {
				record.cameraElevationDeg = 25
			}
		}
	} else if (language === "bio-diagram" && record._tag === "bio-diagram") {
		const hasStepsArray = Array.isArray(record.steps) && record.steps.length > 0
		if (
			record.diagramKind !== "pedigree" &&
			record.diagramKind !== "dna_strand" &&
			record.diagramKind !== "punnett_square" &&
			record.diagramKind !== "pathway"
		) {
			record.diagramKind = hasStepsArray ? "pathway" : "pedigree"
		}
		const rawNodesSource =
			Array.isArray(record.nodes) && record.nodes.length > 0
				? record.nodes
				: hasStepsArray
					? (record.steps as ReadonlyArray<unknown>)
					: []
		record.nodes = rawNodesSource.map((item, idx) => {
			if (typeof item === "string") {
				const trimmedLabel = item.trim()
				return {
					id: `S${idx + 1}`,
					generation: 1,
					sex: "male",
					phenotype: "unaffected",
					label: trimmedLabel.length > 0 ? trimmedLabel : `S${idx + 1}`
				}
			}
			if (!isPlainRecord(item)) {
				return item
			}
			const fallbackId = `B${idx + 1}`
			const nodeId =
				typeof item.id === "string" && item.id.trim().length > 0
					? item.id
					: fallbackId
			const label =
				typeof item.label === "string"
					? item.label
					: typeof item.name === "string"
						? item.name
						: typeof item.step === "string"
							? item.step
							: nodeId
			return {
				...item,
				id: nodeId,
				generation:
					typeof item.generation === "number" && Number.isInteger(item.generation)
						? item.generation
						: 1,
				sex: item.sex === "female" ? "female" : "male",
				phenotype:
					item.phenotype === "affected" || item.phenotype === "carrier"
						? item.phenotype
						: "unaffected",
				label
			}
		})
	} else if (language === "cs-graph" && record._tag === "cs-graph") {
		if (record.directed === undefined) {
			record.directed = false
		}
		const normalizedEdges: Array<unknown> = Array.isArray(record.edges)
			? record.edges.map((edge) => {
					if (
						Array.isArray(edge) &&
						typeof edge[0] === "string" &&
						typeof edge[1] === "string"
					) {
						return {
							from: edge[0],
							to: edge[1],
							...(typeof edge[2] === "number" ? { weight: edge[2] } : {})
						}
					}
					if (!isPlainRecord(edge)) {
						return edge
					}
					const from =
						typeof edge.from === "string"
							? edge.from
							: typeof edge.source === "string"
								? edge.source
								: typeof edge.u === "string"
									? edge.u
									: undefined
					const to =
						typeof edge.to === "string"
							? edge.to
							: typeof edge.target === "string"
								? edge.target
								: typeof edge.v === "string"
									? edge.v
									: undefined
					return {
						...edge,
						...(from !== undefined ? { from } : {}),
						...(to !== undefined ? { to } : {})
					}
				})
			: []
		record.edges = normalizedEdges

		let rawNodes: Array<unknown> = Array.isArray(record.nodes)
			? [...record.nodes]
			: []
		if (rawNodes.length === 0 && normalizedEdges.length > 0) {
			const seenIds = new Set<string>()
			for (const edge of normalizedEdges) {
				if (isPlainRecord(edge)) {
					if (typeof edge.from === "string" && edge.from.length > 0) {
						seenIds.add(edge.from)
					}
					if (typeof edge.to === "string" && edge.to.length > 0) {
						seenIds.add(edge.to)
					}
				}
			}
			rawNodes = Array.from(seenIds, (id) => ({ id, label: id }))
		}
		const total = Math.max(1, rawNodes.length)
		record.nodes = rawNodes.map((node, idx) => {
			const angle = (2 * Math.PI * idx) / total - Math.PI / 2
			const defaultX = Math.round(160 + 75 * Math.cos(angle))
			const defaultY = Math.round(80 + 50 * Math.sin(angle))
			if (typeof node === "string") {
				const trimmedId = node.trim() || `N${idx + 1}`
				return {
					id: trimmedId,
					label: trimmedId,
					x: defaultX,
					y: defaultY
				}
			}
			if (!isPlainRecord(node)) {
				return node
			}
			const nodeId =
				typeof node.id === "string" && node.id.length > 0
					? node.id
					: `N${idx + 1}`
			return {
				...node,
				id: nodeId,
				label:
					typeof node.label === "string" && node.label.length > 0
						? node.label
						: nodeId,
				x: typeof node.x === "number" ? node.x : defaultX,
				y: typeof node.y === "number" ? node.y : defaultY
			}
		})
	} else if (language === "variation-table" && record._tag === "variation-table") {
		if (typeof record.variableName !== "string" || record.variableName.trim().length === 0) {
			record.variableName = "x"
		}
		if (!Array.isArray(record.xValues)) {
			record.xValues = Array.isArray(record.x)
				? record.x.map((item) => String(item))
				: ["-\\infty", "+\\infty"]
		} else {
			record.xValues = record.xValues.map((item) => String(item))
		}
		if (!Array.isArray(record.derivativeRow)) {
			const altDeriv = Array.isArray(record.derivative)
				? record.derivative
				: Array.isArray(record.signs)
					? record.signs
					: []
			record.derivativeRow = altDeriv.map((item) => String(item))
		} else {
			record.derivativeRow = record.derivativeRow.map((item) => String(item))
		}
		const rawFunctionRow = Array.isArray(record.functionRow)
			? record.functionRow
			: Array.isArray(record.y)
				? record.y
				: []
		record.functionRow = rawFunctionRow.map((item) => {
			if (typeof item === "string" || typeof item === "number") {
				return { text: String(item), trend: "none" }
			}
			if (!isPlainRecord(item)) {
				return { text: "", trend: "none" }
			}
			return {
				...item,
				text: typeof item.text === "string" ? item.text : String(item.value ?? ""),
				trend:
					item.trend === "up" ||
					item.trend === "down" ||
					item.trend === "flat" ||
					item.trend === "asymptote" ||
					item.trend === "none"
						? item.trend
						: "none"
			}
		})
	} else if (language === "logic-tree" && record._tag === "logic-tree") {
		if (
			record.treeKind !== "counting" &&
			record.treeKind !== "probability" &&
			record.treeKind !== "venn" &&
			record.treeKind !== "implication" &&
			record.treeKind !== "truth_table"
		) {
			record.treeKind = Array.isArray(record.sets)
				? "venn"
				: Array.isArray(record.columns)
					? "truth_table"
					: "counting"
		}
		if (Array.isArray(record.branches)) {
			record.branches = record.branches.map((branch, idx) => {
				if (typeof branch === "string") {
					return { id: `B${idx + 1}`, label: branch }
				}
				if (!isPlainRecord(branch)) {
					return branch
				}
				const id =
					typeof branch.id === "string" && branch.id.trim().length > 0
						? branch.id.trim()
						: `B${idx + 1}`
				const label =
					typeof branch.label === "string" && branch.label.trim().length > 0
						? branch.label.trim()
						: id
				return { ...branch, id, label }
			})
		}
	} else if (language === "data-chart" && record._tag === "data-chart") {
		if (
			record.chartKind !== "bar" &&
			record.chartKind !== "grouped_bar" &&
			record.chartKind !== "line" &&
			record.chartKind !== "scatter" &&
			record.chartKind !== "box_plot" &&
			record.chartKind !== "histogram" &&
			record.chartKind !== "pie"
		) {
			record.chartKind = "bar"
		}
		if (!Array.isArray(record.categories)) {
			record.categories = []
		} else {
			record.categories = record.categories.map((c) => String(c))
		}
		if (!Array.isArray(record.series)) {
			record.series = []
		}
	} else if (language === "physics-diagram" && record._tag === "physics-diagram") {
		if (
			record.diagramKind !== "free_body" &&
			record.diagramKind !== "circuit" &&
			record.diagramKind !== "optics" &&
			record.diagramKind !== "wave" &&
			record.diagramKind !== "thermodynamics" &&
			record.diagramKind !== "nuclear_decay"
		) {
			record.diagramKind = "free_body"
		}
		if (!Array.isArray(record.elements)) {
			record.elements = []
		} else {
			record.elements = record.elements.map((el, idx) => {
				if (!isPlainRecord(el)) {
					return el
				}
				const id =
					typeof el.id === "string" && el.id.trim().length > 0
						? el.id.trim()
						: `E${idx + 1}`
				return {
					...el,
					id,
					kind:
						typeof el.kind === "string" && el.kind.trim().length > 0
							? el.kind.trim()
							: "node",
					label: typeof el.label === "string" ? el.label : id,
					x: typeof el.x === "number" ? el.x : 80 + idx * 50,
					y: typeof el.y === "number" ? el.y : 100
				}
			})
		}
	} else if (language === "chem-diagram" && record._tag === "chem-diagram") {
		if (
			record.diagramKind !== "galvanic_cell" &&
			record.diagramKind !== "titration_curve" &&
			record.diagramKind !== "energy_profile" &&
			record.diagramKind !== "reaction_scheme" &&
			record.diagramKind !== "phase_diagram"
		) {
			record.diagramKind = "energy_profile"
		}
		if (!Array.isArray(record.species)) {
			record.species = []
		} else {
			record.species = record.species.map((sp, idx) => {
				if (typeof sp === "string") {
					return { id: `S${idx + 1}`, label: sp }
				}
				if (!isPlainRecord(sp)) {
					return sp
				}
				const id =
					typeof sp.id === "string" && sp.id.trim().length > 0
						? sp.id.trim()
						: `S${idx + 1}`
				return {
					...sp,
					id,
					label: typeof sp.label === "string" ? sp.label : id
				}
			})
		}
	}

	return record
}

export const decodeStemBlockFence = (
	language: string,
	rawJson: string
): Effect.Effect<StemBlockSpec, InvalidStemBlockError> =>
	Effect.gen(function*() {
		const rawParsed = yield* Schema.decodeUnknownEffect(UnknownJsonFromString)(
			rawJson.trim()
		).pipe(
			Effect.mapError(
				(error) =>
					new InvalidStemBlockError({
						language,
						reason: `Invalid JSON in ${language} fence, ${String(error)}`
					})
			)
		)

		const normalized = normalizeStemBlockPayload(language, rawParsed)

		const decoded = yield* Schema.decodeUnknownEffect(StemBlockSpec)(
			normalized
		).pipe(
			Effect.mapError(
				(error) =>
					new InvalidStemBlockError({
						language,
						reason: `Invalid JSON in ${language} fence, ${String(error)}`
					})
			)
		)

		if (decoded._tag !== language) {
			return yield* new InvalidStemBlockError({
				language,
				reason: `Fence language ${language} does not match payload _tag ${decoded._tag}`
			})
		}

		return decoded
	})

const FENCE_REGEX = new RegExp(
	`\`\`\`(${STEM_FENCE_LANGUAGES.join("|")})\\s*\\n([\\s\\S]*?)\`\`\``,
	"g"
)

export const extractStemFencesFromMarkdown = (
	markdown: string
): ReadonlyArray<{
	readonly language: StemFenceLanguage
	readonly code: string
}> => {
	const matches: Array<{
		readonly language: StemFenceLanguage
		readonly code: string
	}> = []
	for (const match of markdown.matchAll(FENCE_REGEX)) {
		const language = match[1] as StemFenceLanguage | undefined
		const code = match[2]
		if (language !== undefined && code !== undefined) {
			matches.push({ language, code: code.trim() })
		}
	}
	return matches
}

export const validateMarkdownStemBlocks = (
	markdown: string
): Effect.Effect<ReadonlyArray<StemBlockSpec>, InvalidStemBlockError> =>
	Effect.gen(function*() {
		const fences = extractStemFencesFromMarkdown(markdown)
		const results: Array<StemBlockSpec> = []
		for (const fence of fences) {
			const spec = yield* decodeStemBlockFence(fence.language, fence.code)
			results.push(spec)
		}
		return results
	})

export interface StemBlockSpecMatcher<R> {
	readonly "math-2d": (spec: Math2DBlockSpec) => R
	readonly "math-3d": (spec: Math3DBlockSpec) => R
	readonly "chem-2d": (spec: Chem2DBlockSpec) => R
	readonly "bio-diagram": (spec: BioDiagramBlockSpec) => R
	readonly "cs-graph": (spec: CsGraphBlockSpec) => R
	readonly "variation-table": (spec: VariationTableBlockSpec) => R
	readonly "logic-tree": (spec: LogicTreeBlockSpec) => R
	readonly "data-chart": (spec: DataChartBlockSpec) => R
	readonly "physics-diagram": (spec: PhysicsDiagramBlockSpec) => R
	readonly "chem-diagram": (spec: ChemDiagramBlockSpec) => R
}

export const matchStemBlockSpec = <R>(
	spec: StemBlockSpec,
	matcher: StemBlockSpecMatcher<R>
): R => {
	switch (spec._tag) {
		case "math-2d":
			return matcher["math-2d"](spec)
		case "math-3d":
			return matcher["math-3d"](spec)
		case "chem-2d":
			return matcher["chem-2d"](spec)
		case "bio-diagram":
			return matcher["bio-diagram"](spec)
		case "cs-graph":
			return matcher["cs-graph"](spec)
		case "variation-table":
			return matcher["variation-table"](spec)
		case "logic-tree":
			return matcher["logic-tree"](spec)
		case "data-chart":
			return matcher["data-chart"](spec)
		case "physics-diagram":
			return matcher["physics-diagram"](spec)
		case "chem-diagram":
			return matcher["chem-diagram"](spec)
	}
}
