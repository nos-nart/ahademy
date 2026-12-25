import { Effect, Schema } from "effect"
import { isCircuitikzCode, parseCircuitikzToPhysicsDiagram } from "@ahademy/comark-tikz/core"
import { InvalidStemBlockError } from "./errors"
import { parseGeometryDsl } from "./geometry-dsl"

export const STEM_FENCE_LANGUAGES = [
	"math-2d",
	"math-geometry",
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
			(Number.isFinite(domain[0]) && Number.isFinite(domain[1]) && domain[0] < domain[1]) ||
			"Domain bounds must be finite with domain[0] < domain[1]"
	)
)

const Math2DFunctionExpression = Schema.NonEmptyString.check(
	Schema.makeFilter(
		(expr) => expr.trim().length > 0 || "Function expression must be a non-empty trimmed string"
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
				kind: Schema.optional(Schema.Literals(["open", "closed", "extrema", "inflection"]))
			})
		)
	)
})
export type Math2DBlockSpec = typeof Math2DBlockSpec.Type

export const Math3DVertexConstraint = Schema.Union([
	Schema.Struct({
		_tag: Schema.Literal("midpoint"),
		aId: Schema.NonEmptyString,
		bId: Schema.NonEmptyString
	}),
	Schema.Struct({
		_tag: Schema.Literal("ratio"),
		aId: Schema.NonEmptyString,
		bId: Schema.NonEmptyString,
		t: Schema.Finite
	}),
	Schema.Struct({
		_tag: Schema.Literal("centroid"),
		vertexIds: Schema.Array(Schema.NonEmptyString)
	})
]).pipe(Schema.toTaggedUnion("_tag"))
export type Math3DVertexConstraint = typeof Math3DVertexConstraint.Type

export const Math3DVertex = Schema.Struct({
	id: Schema.NonEmptyString,
	position: Schema.Tuple([Schema.Number, Schema.Number, Schema.Number]),
	labelLatex: Schema.NonEmptyString,
	constraint: Schema.optional(Math3DVertexConstraint)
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
	"cube_abcd_a1b1c1d1",
	"rectangular_box",
	"cone",
	"cylinder",
	"sphere",
	"frustum_cone",
	"axes_oxyz",
	"custom"
])
export type Math3DPresetKind = typeof Math3DPresetKind.Type

export const Math3DConeSolid = Schema.Struct({
	_tag: Schema.Literal("cone"),
	center: Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]),
	radius: Schema.Finite,
	height: Schema.Finite
})

export const Math3DCylinderSolid = Schema.Struct({
	_tag: Schema.Literal("cylinder"),
	center: Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]),
	radius: Schema.Finite,
	height: Schema.Finite
})

export const Math3DSphereSolid = Schema.Struct({
	_tag: Schema.Literal("sphere"),
	center: Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]),
	radius: Schema.Finite
})

export const Math3DFrustumConeSolid = Schema.Struct({
	_tag: Schema.Literal("frustum_cone"),
	center: Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]),
	radius: Schema.Finite,
	topRadius: Schema.Finite,
	height: Schema.Finite
})

export const Math3DCurvedSolid = Schema.Union([
	Math3DConeSolid,
	Math3DCylinderSolid,
	Math3DSphereSolid,
	Math3DFrustumConeSolid
]).pipe(Schema.toTaggedUnion("_tag"))
export type Math3DCurvedSolid = typeof Math3DCurvedSolid.Type

export const Math3DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("math-3d"),
	preset: Math3DPresetKind,
	vertices: Schema.Array(Math3DVertex),
	edges: Schema.Array(Math3DEdge),
	cameraAzimuthDeg: Schema.Number,
	cameraElevationDeg: Schema.Number,
	surfaceExpression: Schema.optional(Schema.NonEmptyString),
	curvedSolids: Schema.optional(Schema.Array(Math3DCurvedSolid)),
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

export const MathGeometryLabelPos = Schema.Literals([
	"auto",
	"top",
	"bottom",
	"left",
	"right",
	"top-left",
	"top-right",
	"bottom-left",
	"bottom-right"
])
export type MathGeometryLabelPos = typeof MathGeometryLabelPos.Type

export const MathGeometryPointConstraint = Schema.Union([
	Schema.Struct({
		_tag: Schema.Literal("midpoint"),
		aId: Schema.NonEmptyString,
		bId: Schema.NonEmptyString
	}),
	Schema.Struct({
		_tag: Schema.Literal("ratio"),
		aId: Schema.NonEmptyString,
		bId: Schema.NonEmptyString,
		t: Schema.Finite
	}),
	Schema.Struct({
		_tag: Schema.Literal("perpendicular_foot"),
		pointId: Schema.NonEmptyString,
		lineAId: Schema.NonEmptyString,
		lineBId: Schema.NonEmptyString
	}),
	Schema.Struct({
		_tag: Schema.Literal("on_circle"),
		circleId: Schema.NonEmptyString,
		angleDeg: Schema.Finite
	}),
	Schema.Struct({
		_tag: Schema.Literal("intersection_ll"),
		a1Id: Schema.NonEmptyString,
		a2Id: Schema.NonEmptyString,
		b1Id: Schema.NonEmptyString,
		b2Id: Schema.NonEmptyString
	}),
	Schema.Struct({
		_tag: Schema.Literal("parallel_offset"),
		baseId: Schema.NonEmptyString,
		vecFromId: Schema.NonEmptyString,
		vecToId: Schema.NonEmptyString
	}),
	Schema.Struct({
		_tag: Schema.Literal("circumcenter"),
		aId: Schema.NonEmptyString,
		bId: Schema.NonEmptyString,
		cId: Schema.NonEmptyString
	})
]).pipe(Schema.toTaggedUnion("_tag"))
export type MathGeometryPointConstraint = typeof MathGeometryPointConstraint.Type

export const MathGeometryPoint = Schema.Struct({
	id: Schema.NonEmptyString,
	x: Schema.Finite,
	y: Schema.Finite,
	label: Schema.optional(Schema.String),
	labelPos: Schema.optional(MathGeometryLabelPos),
	showDot: Schema.optional(Schema.Boolean),
	constraint: Schema.optional(MathGeometryPointConstraint)
})
export type MathGeometryPoint = typeof MathGeometryPoint.Type

export const MathGeometrySegment = Schema.Struct({
	id: Schema.NonEmptyString,
	from: Schema.NonEmptyString,
	to: Schema.NonEmptyString,
	style: Schema.Literals(["solid", "dashed"]),
	tickCount: Schema.optional(Schema.Literals([0, 1, 2, 3])),
	parallelMarks: Schema.optional(Schema.Literals([0, 1, 2])),
	label: Schema.optional(Schema.String),
	arrow: Schema.optional(Schema.Literals(["none", "end", "start", "both"])),
	strokeColor: Schema.optional(Schema.String),
	strokeWidth: Schema.optional(Schema.Finite)
})
export type MathGeometrySegment = typeof MathGeometrySegment.Type

export const MathGeometryPolygon = Schema.Struct({
	id: Schema.NonEmptyString,
	vertexIds: Schema.Array(Schema.NonEmptyString),
	fill: Schema.optional(Schema.Literals(["none", "primary", "muted", "accent", "warning"])),
	fillColor: Schema.optional(Schema.String),
	fillOpacity: Schema.optional(Schema.Finite)
})
export type MathGeometryPolygon = typeof MathGeometryPolygon.Type

export const MathGeometryCircle = Schema.Struct({
	id: Schema.NonEmptyString,
	centerId: Schema.NonEmptyString,
	radius: Schema.optional(Schema.Finite),
	throughPointId: Schema.optional(Schema.NonEmptyString),
	style: Schema.Literals(["solid", "dashed"]),
	startAngleDeg: Schema.optional(Schema.Finite),
	endAngleDeg: Schema.optional(Schema.Finite),
	label: Schema.optional(Schema.String),
	arrow: Schema.optional(Schema.Literals(["none", "end", "start", "both"])),
	strokeColor: Schema.optional(Schema.String),
	strokeWidth: Schema.optional(Schema.Finite)
})
export type MathGeometryCircle = typeof MathGeometryCircle.Type

export const MathGeometryAngle = Schema.Struct({
	id: Schema.NonEmptyString,
	vertexId: Schema.NonEmptyString,
	fromId: Schema.NonEmptyString,
	toId: Schema.NonEmptyString,
	kind: Schema.Literals(["arc", "double-arc", "right"]),
	label: Schema.optional(Schema.String),
	strokeColor: Schema.optional(Schema.String)
})
export type MathGeometryAngle = typeof MathGeometryAngle.Type

export const MathGeometryPresetKind = Schema.Literals([
	"right_triangle",
	"isosceles_triangle",
	"circle_inscribed",
	"parallelogram",
	"trapezoid",
	"custom"
])
export type MathGeometryPresetKind = typeof MathGeometryPresetKind.Type

export const MathGeometryBlockSpec = Schema.Struct({
	_tag: Schema.Literal("math-geometry"),
	preset: MathGeometryPresetKind,
	points: Schema.Array(MathGeometryPoint),
	segments: Schema.Array(MathGeometrySegment),
	polygons: Schema.optional(Schema.Array(MathGeometryPolygon)),
	circles: Schema.optional(Schema.Array(MathGeometryCircle)),
	angles: Schema.optional(Schema.Array(MathGeometryAngle)),
	showGrid: Schema.optional(Schema.Boolean),
	coordinateGrid: Schema.optional(
		Schema.Struct({
			minX: Schema.Finite,
			minY: Schema.Finite,
			maxX: Schema.Finite,
			maxY: Schema.Finite,
			stepX: Schema.Finite,
			stepY: Schema.Finite,
			originX: Schema.Finite,
			originY: Schema.Finite
		})
	)
})
export type MathGeometryBlockSpec = typeof MathGeometryBlockSpec.Type

export const GeometryBlockSpec = Schema.Union([MathGeometryBlockSpec, Math3DBlockSpec]).pipe(
	Schema.toTaggedUnion("_tag")
)
export type GeometryBlockSpec = typeof GeometryBlockSpec.Type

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
	diagramKind: Schema.Literals(["pedigree", "dna_strand", "punnett_square", "pathway"]),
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
				kind: Schema.Literals(["marriage", "parent_child", "twin", "regulatory", "catalysis"])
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
		Schema.Literals(["bfs", "dfs", "dijkstra", "mst", "bst", "flow", "state_machine"])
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
			trend: Schema.optional(Schema.Literals(["up", "down", "flat", "asymptote", "none"]))
		})
	),
	asymptotes: Schema.optional(Schema.Array(Schema.String))
})
export type VariationTableBlockSpec = typeof VariationTableBlockSpec.Type

export const LogicTreeBlockSpec = Schema.Struct({
	_tag: Schema.Literal("logic-tree"),
	treeKind: Schema.Literals(["counting", "probability", "venn", "implication", "truth_table"]),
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
	notes: Schema.optional(Schema.String),
	circuitStyle: Schema.optional(Schema.Literals(["standard", "european", "american"])),
	circuitViewBox: Schema.optional(
		Schema.Struct({
			minX: Schema.Finite,
			minY: Schema.Finite,
			width: Schema.Finite,
			height: Schema.Finite
		})
	),
	circuitDipoles: Schema.optional(
		Schema.Array(
			Schema.Struct({
				id: Schema.NonEmptyString,
				kind: Schema.Literals([
					"wire",
					"open",
					"resistor",
					"variable_resistor",
					"capacitor",
					"inductor",
					"battery",
					"voltage_source",
					"ac_source",
					"current_source",
					"ammeter",
					"voltmeter",
					"switch_open",
					"switch_closed",
					"lamp",
					"diode",
					"led",
					"fuse"
				]),
				fromX: Schema.Finite,
				fromY: Schema.Finite,
				toX: Schema.Finite,
				toY: Schema.Finite,
				label: Schema.optional(Schema.String),
				labelSide: Schema.optional(Schema.Literals(["above", "below"])),
				currentLabel: Schema.optional(Schema.String),
				currentDir: Schema.optional(Schema.Literals(["forward", "backward"])),
				currentSide: Schema.optional(Schema.Literals(["above", "below"])),
				voltageLabel: Schema.optional(Schema.String),
				voltageDir: Schema.optional(Schema.Literals(["forward", "backward"])),
				voltageSide: Schema.optional(Schema.Literals(["above", "below"])),
				invert: Schema.optional(Schema.Boolean),
				filled: Schema.optional(Schema.Boolean),
				strokeWidth: Schema.optional(Schema.Finite),
				meterText: Schema.optional(Schema.String),
				meterArrow: Schema.optional(Schema.Boolean),
				style: Schema.optional(Schema.Literals(["european", "american"])),
				startPole: Schema.optional(Schema.Literals(["solid", "open"])),
				endPole: Schema.optional(Schema.Literals(["solid", "open"]))
			})
		)
	),
	circuitNodes: Schema.optional(
		Schema.Array(
			Schema.Struct({
				id: Schema.NonEmptyString,
				kind: Schema.Literals([
					"ground",
					"vcc",
					"junction",
					"open_terminal",
					"label",
					"npn",
					"pnp",
					"nmos",
					"pmos",
					"op_amp",
					"muxdemux"
				]),
				x: Schema.Finite,
				y: Schema.Finite,
				label: Schema.optional(Schema.String),
				labelPos: Schema.optional(Schema.String),
				scale: Schema.optional(Schema.Finite),
				mirrorX: Schema.optional(Schema.Boolean),
				bold: Schema.optional(Schema.Boolean),
				muxdemux: Schema.optional(
					Schema.Struct({
						widthUnits: Schema.Finite,
						leftHeightUnits: Schema.Finite,
						rightHeightUnits: Schema.Finite,
						nl: Schema.Finite,
						nr: Schema.Finite,
						nt: Schema.Finite,
						nb: Schema.Finite,
						extPinUnits: Schema.Finite,
						fillColor: Schema.optional(Schema.String),
						fillOpacity: Schema.optional(Schema.Finite),
						pins: Schema.Array(
							Schema.Struct({
								side: Schema.Literals(["left", "right", "top", "bottom"]),
								index: Schema.Finite,
								innerLabel: Schema.optional(Schema.String),
								outerLabel: Schema.optional(Schema.String),
								outerPos: Schema.optional(Schema.Literals(["above", "below", "left", "right"]))
							})
						)
					})
				)
			})
		)
	)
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
	MathGeometryBlockSpec,
	Math3DBlockSpec,
	Chem2DBlockSpec,
	BioDiagramBlockSpec,
	CsGraphBlockSpec,
	VariationTableBlockSpec,
	LogicTreeBlockSpec,
	DataChartBlockSpec,
	PhysicsDiagramBlockSpec,
	ChemDiagramBlockSpec
]).pipe(Schema.toTaggedUnion("_tag"))
export type StemBlockSpec = typeof StemBlockSpec.Type

export const makeMathGeometryPreset = (
	preset: Exclude<MathGeometryPresetKind, "custom"> | "blank"
): MathGeometryBlockSpec => {
	switch (preset) {
		case "right_triangle":
			return {
				_tag: "math-geometry",
				preset: "right_triangle",
				points: [
					{ id: "A", x: 90, y: 220, label: "A", showDot: true },
					{ id: "B", x: 90, y: 70, label: "B", showDot: true },
					{ id: "C", x: 310, y: 220, label: "C", showDot: true },
					{
						id: "H",
						x: 159.8,
						y: 117.6,
						label: "H",
						labelPos: "top-right",
						showDot: true,
						constraint: {
							_tag: "perpendicular_foot",
							pointId: "A",
							lineAId: "B",
							lineBId: "C"
						}
					}
				],
				segments: [
					{ id: "s_ab", from: "A", to: "B", style: "solid" },
					{ id: "s_ac", from: "A", to: "C", style: "solid" },
					{ id: "s_bc", from: "B", to: "C", style: "solid" },
					{ id: "s_ah", from: "A", to: "H", style: "dashed", label: "h" }
				],
				polygons: [{ id: "p_abc", vertexIds: ["A", "B", "C"], fill: "primary" }],
				angles: [
					{ id: "ang_a", vertexId: "A", fromId: "B", toId: "C", kind: "right" },
					{ id: "ang_h", vertexId: "H", fromId: "A", toId: "C", kind: "right" }
				]
			}
		case "isosceles_triangle":
			return {
				_tag: "math-geometry",
				preset: "isosceles_triangle",
				points: [
					{ id: "A", x: 200, y: 50, label: "A", labelPos: "top", showDot: true },
					{ id: "B", x: 95, y: 225, label: "B", showDot: true },
					{ id: "C", x: 305, y: 225, label: "C", showDot: true },
					{
						id: "M",
						x: 200,
						y: 225,
						label: "M",
						labelPos: "bottom",
						showDot: true,
						constraint: {
							_tag: "midpoint",
							aId: "B",
							bId: "C"
						}
					}
				],
				segments: [
					{ id: "s_ab", from: "A", to: "B", style: "solid", tickCount: 1 },
					{ id: "s_ac", from: "A", to: "C", style: "solid", tickCount: 1 },
					{ id: "s_bm", from: "B", to: "M", style: "solid", tickCount: 2 },
					{ id: "s_mc", from: "M", to: "C", style: "solid", tickCount: 2 },
					{ id: "s_am", from: "A", to: "M", style: "dashed" }
				],
				polygons: [{ id: "p_abc", vertexIds: ["A", "B", "C"], fill: "primary" }],
				angles: [
					{ id: "ang_m", vertexId: "M", fromId: "A", toId: "C", kind: "right" },
					{ id: "ang_b", vertexId: "B", fromId: "A", toId: "C", kind: "arc" },
					{ id: "ang_c", vertexId: "C", fromId: "A", toId: "B", kind: "arc" }
				]
			}
		case "circle_inscribed":
			return {
				_tag: "math-geometry",
				preset: "circle_inscribed",
				points: [
					{
						id: "O",
						x: 200,
						y: 145,
						label: "O",
						labelPos: "bottom",
						showDot: true
					},
					{
						id: "A",
						x: 105,
						y: 145,
						label: "A",
						labelPos: "left",
						showDot: true,
						constraint: { _tag: "on_circle", circleId: "c_o", angleDeg: 180 }
					},
					{
						id: "B",
						x: 295,
						y: 145,
						label: "B",
						labelPos: "right",
						showDot: true,
						constraint: { _tag: "on_circle", circleId: "c_o", angleDeg: 0 }
					},
					{
						id: "C",
						x: 152.5,
						y: 62.7,
						label: "C",
						labelPos: "top-left",
						showDot: true,
						constraint: { _tag: "on_circle", circleId: "c_o", angleDeg: -120 }
					}
				],
				segments: [
					{ id: "s_ab", from: "A", to: "B", style: "solid" },
					{ id: "s_ac", from: "A", to: "C", style: "solid" },
					{ id: "s_bc", from: "B", to: "C", style: "solid" },
					{ id: "s_oc", from: "O", to: "C", style: "dashed", label: "R" }
				],
				circles: [{ id: "c_o", centerId: "O", radius: 95, style: "solid" }],
				angles: [{ id: "ang_c", vertexId: "C", fromId: "A", toId: "B", kind: "right" }]
			}
		case "parallelogram":
			return {
				_tag: "math-geometry",
				preset: "parallelogram",
				points: [
					{ id: "A", x: 130, y: 75, label: "A", showDot: true },
					{ id: "B", x: 310, y: 75, label: "B", showDot: true },
					{ id: "C", x: 265, y: 215, label: "C", showDot: true },
					{
						id: "D",
						x: 85,
						y: 215,
						label: "D",
						showDot: true,
						constraint: {
							_tag: "parallel_offset",
							baseId: "A",
							vecFromId: "B",
							vecToId: "C"
						}
					},
					{
						id: "O",
						x: 197.5,
						y: 145,
						label: "O",
						labelPos: "bottom",
						showDot: true
					}
				],
				segments: [
					{
						id: "s_ab",
						from: "A",
						to: "B",
						style: "solid",
						tickCount: 1,
						parallelMarks: 1
					},
					{
						id: "s_dc",
						from: "D",
						to: "C",
						style: "solid",
						tickCount: 1,
						parallelMarks: 1
					},
					{
						id: "s_ad",
						from: "A",
						to: "D",
						style: "solid",
						tickCount: 2,
						parallelMarks: 2
					},
					{
						id: "s_bc",
						from: "B",
						to: "C",
						style: "solid",
						tickCount: 2,
						parallelMarks: 2
					},
					{ id: "s_ac", from: "A", to: "C", style: "dashed" },
					{ id: "s_bd", from: "B", to: "D", style: "dashed" }
				],
				polygons: [{ id: "p_abcd", vertexIds: ["A", "B", "C", "D"], fill: "muted" }]
			}
		case "trapezoid":
			return {
				_tag: "math-geometry",
				preset: "trapezoid",
				points: [
					{ id: "A", x: 100, y: 75, label: "A", showDot: true },
					{ id: "B", x: 245, y: 75, label: "B", showDot: true },
					{ id: "C", x: 310, y: 215, label: "C", showDot: true },
					{ id: "D", x: 100, y: 215, label: "D", showDot: true },
					{
						id: "H",
						x: 245,
						y: 215,
						label: "H",
						labelPos: "bottom",
						showDot: true
					}
				],
				segments: [
					{ id: "s_ab", from: "A", to: "B", style: "solid", parallelMarks: 1 },
					{ id: "s_bc", from: "B", to: "C", style: "solid" },
					{ id: "s_cd", from: "D", to: "C", style: "solid", parallelMarks: 1 },
					{ id: "s_ad", from: "A", to: "D", style: "solid" },
					{ id: "s_bh", from: "B", to: "H", style: "dashed", label: "h" }
				],
				polygons: [{ id: "p_abcd", vertexIds: ["A", "B", "C", "D"], fill: "primary" }],
				angles: [
					{ id: "ang_a", vertexId: "A", fromId: "B", toId: "D", kind: "right" },
					{ id: "ang_d", vertexId: "D", fromId: "A", toId: "C", kind: "right" },
					{ id: "ang_h", vertexId: "H", fromId: "B", toId: "C", kind: "right" }
				]
			}
		case "blank":
			return {
				_tag: "math-geometry",
				preset: "custom",
				points: [],
				segments: [],
				showGrid: true
			}
	}
}

export const makeMath3DPreset = (preset: Exclude<Math3DPresetKind, "custom">): Math3DBlockSpec => {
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
		case "cube_abcd_a1b1c1d1":
			return {
				_tag: "math-3d",
				preset: "cube_abcd_a1b1c1d1",
				vertices: [
					{ id: "A", position: [-1, -1, 0], labelLatex: "A" },
					{ id: "B", position: [1, -1, 0], labelLatex: "B" },
					{ id: "C", position: [1, 1, 0], labelLatex: "C" },
					{ id: "D", position: [-1, 1, 0], labelLatex: "D" },
					{ id: "A1", position: [-1, -1, 2], labelLatex: "A'" },
					{ id: "B1", position: [1, -1, 2], labelLatex: "B'" },
					{ id: "C1", position: [1, 1, 2], labelLatex: "C'" },
					{ id: "D1", position: [-1, 1, 2], labelLatex: "D'" }
				],
				edges: [
					{ from: "A", to: "B", style: "dashed" },
					{ from: "B", to: "C", style: "solid" },
					{ from: "C", to: "D", style: "solid" },
					{ from: "D", to: "A", style: "dashed" },
					{ from: "A1", to: "B1", style: "solid" },
					{ from: "B1", to: "C1", style: "solid" },
					{ from: "C1", to: "D1", style: "solid" },
					{ from: "D1", to: "A1", style: "solid" },
					{ from: "A", to: "A1", style: "dashed" },
					{ from: "B", to: "B1", style: "solid" },
					{ from: "C", to: "C1", style: "solid" },
					{ from: "D", to: "D1", style: "solid" }
				],
				cameraAzimuthDeg: 35,
				cameraElevationDeg: 24
			}
		case "rectangular_box":
			return {
				_tag: "math-3d",
				preset: "rectangular_box",
				vertices: [
					{ id: "A", position: [-1.3, -0.8, 0], labelLatex: "A" },
					{ id: "B", position: [1.3, -0.8, 0], labelLatex: "B" },
					{ id: "C", position: [1.3, 0.8, 0], labelLatex: "C" },
					{ id: "D", position: [-1.3, 0.8, 0], labelLatex: "D" },
					{ id: "A1", position: [-1.3, -0.8, 2], labelLatex: "A'" },
					{ id: "B1", position: [1.3, -0.8, 2], labelLatex: "B'" },
					{ id: "C1", position: [1.3, 0.8, 2], labelLatex: "C'" },
					{ id: "D1", position: [-1.3, 0.8, 2], labelLatex: "D'" }
				],
				edges: [
					{ from: "A", to: "B", style: "dashed" },
					{ from: "B", to: "C", style: "solid" },
					{ from: "C", to: "D", style: "solid" },
					{ from: "D", to: "A", style: "dashed" },
					{ from: "A1", to: "B1", style: "solid" },
					{ from: "B1", to: "C1", style: "solid" },
					{ from: "C1", to: "D1", style: "solid" },
					{ from: "D1", to: "A1", style: "solid" },
					{ from: "A", to: "A1", style: "dashed" },
					{ from: "B", to: "B1", style: "solid" },
					{ from: "C", to: "C1", style: "solid" },
					{ from: "D", to: "D1", style: "solid" }
				],
				cameraAzimuthDeg: 35,
				cameraElevationDeg: 24
			}
		case "cone":
			return {
				_tag: "math-3d",
				preset: "cone",
				vertices: [
					{ id: "S", position: [0, 0, 2.8], labelLatex: "S" },
					{ id: "O", position: [0, 0, 0], labelLatex: "O" },
					{ id: "M", position: [1.5, 0, 0], labelLatex: "M" }
				],
				edges: [{ from: "O", to: "M", style: "dashed" }],
				curvedSolids: [{ _tag: "cone", center: [0, 0, 0], radius: 1.5, height: 2.8 }],
				heights: [{ apexId: "S", footId: "O", label: "h" }],
				cameraAzimuthDeg: 35,
				cameraElevationDeg: 22
			}
		case "cylinder":
			return {
				_tag: "math-3d",
				preset: "cylinder",
				vertices: [
					{ id: "O", position: [0, 0, 0], labelLatex: "O" },
					{ id: "O1", position: [0, 0, 2.5], labelLatex: "O'" },
					{ id: "M", position: [1.35, 0, 0], labelLatex: "M" }
				],
				edges: [{ from: "O", to: "M", style: "dashed" }],
				curvedSolids: [{ _tag: "cylinder", center: [0, 0, 0], radius: 1.35, height: 2.5 }],
				heights: [{ apexId: "O1", footId: "O", label: "h" }],
				cameraAzimuthDeg: 35,
				cameraElevationDeg: 22
			}
		case "sphere":
			return {
				_tag: "math-3d",
				preset: "sphere",
				vertices: [
					{ id: "O", position: [0, 0, 0], labelLatex: "O" },
					{ id: "M", position: [1.75, 0, 0], labelLatex: "M" }
				],
				edges: [{ from: "O", to: "M", style: "dashed" }],
				curvedSolids: [{ _tag: "sphere", center: [0, 0, 0], radius: 1.75 }],
				cameraAzimuthDeg: 35,
				cameraElevationDeg: 20
			}
		case "frustum_cone":
			return {
				_tag: "math-3d",
				preset: "frustum_cone",
				vertices: [
					{ id: "O", position: [0, 0, 0], labelLatex: "O" },
					{ id: "O1", position: [0, 0, 2.3], labelLatex: "O'" }
				],
				edges: [],
				curvedSolids: [
					{
						_tag: "frustum_cone",
						center: [0, 0, 0],
						radius: 1.6,
						topRadius: 0.9,
						height: 2.3
					}
				],
				heights: [{ apexId: "O1", footId: "O", label: "h" }],
				cameraAzimuthDeg: 35,
				cameraElevationDeg: 22
			}
	}
}

export const makeDefaultStemBlock = (language: StemFenceLanguage): StemBlockSpec => {
	switch (language) {
		case "math-geometry":
			return makeMathGeometryPreset("right_triangle")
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

const isPlainRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
	typeof value === "object" && value !== null && !Array.isArray(value)

const isPresetWithDefaults = (preset: unknown): preset is Exclude<Math3DPresetKind, "custom"> =>
	preset === "pyramid_sabcd" ||
	preset === "tetrahedron_sabc" ||
	preset === "prism_abca1b1c1" ||
	preset === "cube_abcd_a1b1c1d1" ||
	preset === "rectangular_box" ||
	preset === "cone" ||
	preset === "cylinder" ||
	preset === "sphere" ||
	preset === "frustum_cone" ||
	preset === "axes_oxyz"

const isGeometryPresetWithDefaults = (
	preset: unknown
): preset is Exclude<MathGeometryPresetKind, "custom"> =>
	preset === "right_triangle" ||
	preset === "isosceles_triangle" ||
	preset === "circle_inscribed" ||
	preset === "parallelogram" ||
	preset === "trapezoid"

const normalizeStemBlockPayload = (language: string, rawParsed: unknown): unknown => {
	if (!isPlainRecord(rawParsed)) {
		return rawParsed
	}
	const record: Record<string, unknown> = { ...rawParsed }
	if (record._tag === undefined) {
		record._tag = language
	}
	if (record._tag !== language) {
		return record
	}

	switch (language) {
		case "math-geometry": {
			const hasExplicitGeometry =
				Array.isArray(record.points) ||
				Array.isArray(record.segments) ||
				Array.isArray(record.circles) ||
				Array.isArray(record.polygons) ||
				Array.isArray(record.angles)
			if (record.preset === undefined) {
				record.preset = hasExplicitGeometry ? "custom" : "right_triangle"
			}
			if (isGeometryPresetWithDefaults(record.preset)) {
				const defaults = makeMathGeometryPreset(record.preset)
				if (!Array.isArray(record.points) || record.points.length === 0) {
					record.points = defaults.points
				}
				if (!Array.isArray(record.segments) || record.segments.length === 0) {
					record.segments = defaults.segments
				}
				if (record.polygons === undefined && defaults.polygons !== undefined) {
					record.polygons = defaults.polygons
				}
				if (record.circles === undefined && defaults.circles !== undefined) {
					record.circles = defaults.circles
				}
				if (record.angles === undefined && defaults.angles !== undefined) {
					record.angles = defaults.angles
				}
			} else {
				if (!Array.isArray(record.points)) {
					record.points = []
				}
				if (!Array.isArray(record.segments)) {
					record.segments = []
				}
			}
			break
		}
		case "math-2d": {
			const rawRange =
				typeof record.range === "number" && Number.isFinite(record.range) && record.range > 0
					? record.range
					: typeof record.radius === "number" && Number.isFinite(record.radius) && record.radius > 0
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
				record.functions = topExpr.length > 0 ? [{ id: "f1", expression: topExpr }] : []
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
						id: typeof item.id === "string" && item.id.trim().length > 0 ? item.id : `f${idx + 1}`,
						...(resolvedExpression !== undefined ? { expression: resolvedExpression } : {})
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
						id: typeof item.id === "string" && item.id.trim().length > 0 ? item.id : `v${idx + 1}`,
						...(resolvedTail !== undefined ? { tail: resolvedTail } : {}),
						...(resolvedTip !== undefined ? { tip: resolvedTip } : {})
					}
				})
			}
			break
		}
		case "chem-2d": {
			if (
				(typeof record.smiles !== "string" || record.smiles.trim().length === 0) &&
				typeof record.chemfig === "string" &&
				record.chemfig.trim().length > 0
			) {
				record.smiles = record.chemfig.trim()
			}
			if (
				(typeof record.smiles !== "string" || record.smiles.trim().length === 0) &&
				typeof record.formula === "string" &&
				record.formula.trim().length > 0
			) {
				record.smiles = record.formula.trim()
			}
			if (typeof record.caption !== "string" || record.caption.trim().length === 0) {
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
			break
		}
		case "math-3d": {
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
					Array.isArray(record.vertices) || rawSurface.length > 0 ? "custom" : "pyramid_sabcd"
			}
			if (isPresetWithDefaults(record.preset)) {
				const defaults = makeMath3DPreset(record.preset)
				if (!Array.isArray(record.vertices) || record.vertices.length === 0) {
					record.vertices = defaults.vertices
				}
				if (!Array.isArray(record.edges) || record.edges.length === 0) {
					record.edges = defaults.edges
				}
				if (record.curvedSolids === undefined && defaults.curvedSolids !== undefined) {
					record.curvedSolids = defaults.curvedSolids
				}
				if (record.heights === undefined && defaults.heights !== undefined) {
					record.heights = defaults.heights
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
			break
		}
		case "bio-diagram": {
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
					typeof item.id === "string" && item.id.trim().length > 0 ? item.id : fallbackId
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
			break
		}
		case "cs-graph": {
			if (record.directed === undefined) {
				record.directed = false
			}
			const normalizedEdges: Array<unknown> = Array.isArray(record.edges)
				? record.edges.map((edge) => {
						if (Array.isArray(edge) && typeof edge[0] === "string" && typeof edge[1] === "string") {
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

			let rawNodes: Array<unknown> = Array.isArray(record.nodes) ? [...record.nodes] : []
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
				const nodeId = typeof node.id === "string" && node.id.length > 0 ? node.id : `N${idx + 1}`
				return {
					...node,
					id: nodeId,
					label: typeof node.label === "string" && node.label.length > 0 ? node.label : nodeId,
					x: typeof node.x === "number" ? node.x : defaultX,
					y: typeof node.y === "number" ? node.y : defaultY
				}
			})
			break
		}
		case "variation-table": {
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
			break
		}
		case "logic-tree": {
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
			break
		}
		case "data-chart": {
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
			break
		}
		case "physics-diagram": {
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
						typeof el.id === "string" && el.id.trim().length > 0 ? el.id.trim() : `E${idx + 1}`
					return {
						...el,
						id,
						kind:
							typeof el.kind === "string" && el.kind.trim().length > 0 ? el.kind.trim() : "node",
						label: typeof el.label === "string" ? el.label : id,
						x: typeof el.x === "number" ? el.x : 80 + idx * 50,
						y: typeof el.y === "number" ? el.y : 100
					}
				})
			}
			break
		}
		case "chem-diagram": {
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
						typeof sp.id === "string" && sp.id.trim().length > 0 ? sp.id.trim() : `S${idx + 1}`
					return {
						...sp,
						id,
						label: typeof sp.label === "string" ? sp.label : id
					}
				})
			}
			break
		}
	}

	return record
}

const CHEMFIG_TEX_BLOCK_REGEX = /\\(?:chemfig|schemestart|chemname|setchemfig|definesubmol)\b/

export const decodeStemBlockFence = (
	language: string,
	rawJson: string
): Effect.Effect<StemBlockSpec, InvalidStemBlockError> =>
	Effect.gen(function* () {
		const trimmed = rawJson.trim()
		if ((language === "math-geometry" || language === "math-3d") && !trimmed.startsWith("{")) {
			const parsed = parseGeometryDsl(rawJson, language)
			if (!parsed.ok) {
				return yield* new InvalidStemBlockError({
					language,
					reason:
						parsed.error.length > 0 ? parsed.error : `Invalid ${language} DSL in ${language} fence`
				})
			}
			if (parsed.spec._tag !== language) {
				return yield* new InvalidStemBlockError({
					language,
					reason: `Fence language ${language} does not match payload _tag ${parsed.spec._tag}`
				})
			}
			return yield* Schema.decodeUnknownEffect(StemBlockSpec)(parsed.spec).pipe(
				Effect.mapError(
					(error) =>
						new InvalidStemBlockError({
							language,
							reason: `Invalid ${language} geometry block, ${String(error)}`
						})
				)
			)
		}

		if (language === "physics-diagram" && !trimmed.startsWith("{") && isCircuitikzCode(trimmed)) {
			const parsed = parseCircuitikzToPhysicsDiagram(rawJson)
			if (!parsed.ok) {
				return yield* new InvalidStemBlockError({
					language,
					reason: parsed.error
				})
			}
			return yield* Schema.decodeUnknownEffect(StemBlockSpec)(parsed.spec).pipe(
				Effect.mapError(
					(error) =>
						new InvalidStemBlockError({
							language,
							reason: `Invalid ${language} circuit block, ${String(error)}`
						})
				)
			)
		}

		if (language === "chem-2d" && !trimmed.startsWith("{") && CHEMFIG_TEX_BLOCK_REGEX.test(trimmed)) {
			return yield* Schema.decodeUnknownEffect(StemBlockSpec)({
				_tag: "chem-2d",
				smiles: trimmed
			}).pipe(
				Effect.mapError(
					(error) =>
						new InvalidStemBlockError({
							language,
							reason: `Invalid ${language} TeX block, ${String(error)}`
						})
				)
			)
		}

		const rawParsed = yield* Schema.decodeUnknownEffect(UnknownJsonFromString)(trimmed).pipe(
			Effect.mapError(
				(error) =>
					new InvalidStemBlockError({
						language,
						reason: `Invalid JSON in ${language} fence, ${String(error)}`
					})
			)
		)

		const normalized = normalizeStemBlockPayload(language, rawParsed)

		const decoded = yield* Schema.decodeUnknownEffect(StemBlockSpec)(normalized).pipe(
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
	Effect.gen(function* () {
		const fences = extractStemFencesFromMarkdown(markdown)
		const results: Array<StemBlockSpec> = []
		for (const fence of fences) {
			const spec = yield* decodeStemBlockFence(fence.language, fence.code)
			results.push(spec)
		}
		return results
	})
