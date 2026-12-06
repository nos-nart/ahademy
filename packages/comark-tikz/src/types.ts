export type MathGeometryLabelPos =
	| "auto"
	| "top"
	| "bottom"
	| "left"
	| "right"
	| "top-left"
	| "top-right"
	| "bottom-left"
	| "bottom-right"

export type MathGeometryPointConstraint =
	| {
			readonly _tag: "midpoint"
			readonly aId: string
			readonly bId: string
	  }
	| {
			readonly _tag: "ratio"
			readonly aId: string
			readonly bId: string
			readonly t: number
	  }
	| {
			readonly _tag: "perpendicular_foot"
			readonly pointId: string
			readonly lineAId: string
			readonly lineBId: string
	  }
	| {
			readonly _tag: "on_circle"
			readonly circleId: string
			readonly angleDeg: number
	  }
	| {
			readonly _tag: "intersection_ll"
			readonly a1Id: string
			readonly a2Id: string
			readonly b1Id: string
			readonly b2Id: string
	  }
	| {
			readonly _tag: "parallel_offset"
			readonly baseId: string
			readonly vecFromId: string
			readonly vecToId: string
	  }
	| {
			readonly _tag: "circumcenter"
			readonly aId: string
			readonly bId: string
			readonly cId: string
	  }

export interface MathGeometryPoint {
	readonly id: string
	readonly x: number
	readonly y: number
	readonly label?: string | undefined
	readonly labelPos?: MathGeometryLabelPos | undefined
	readonly showDot?: boolean | undefined
	readonly constraint?: MathGeometryPointConstraint | undefined
}

export interface MathGeometrySegment {
	readonly id: string
	readonly from: string
	readonly to: string
	readonly style: "solid" | "dashed"
	readonly tickCount?: 0 | 1 | 2 | 3 | undefined
	readonly parallelMarks?: 0 | 1 | 2 | undefined
	readonly label?: string | undefined
	readonly arrow?: "none" | "end" | "start" | "both" | undefined
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
}

export interface MathGeometryPolygon {
	readonly id: string
	readonly vertexIds: ReadonlyArray<string>
	readonly fill?: "none" | "primary" | "muted" | "accent" | "warning" | undefined
	readonly fillColor?: string | undefined
	readonly fillOpacity?: number | undefined
}

export interface MathGeometryCircle {
	readonly id: string
	readonly centerId: string
	readonly radius?: number | undefined
	readonly throughPointId?: string | undefined
	readonly style: "solid" | "dashed"
	readonly startAngleDeg?: number | undefined
	readonly endAngleDeg?: number | undefined
	readonly label?: string | undefined
	readonly arrow?: "none" | "end" | "start" | "both" | undefined
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
}

export interface MathGeometryAngle {
	readonly id: string
	readonly vertexId: string
	readonly fromId: string
	readonly toId: string
	readonly kind: "arc" | "double-arc" | "right"
	readonly label?: string | undefined
	readonly strokeColor?: string | undefined
}

export type MathGeometryPresetKind =
	| "right_triangle"
	| "isosceles_triangle"
	| "circle_inscribed"
	| "parallelogram"
	| "trapezoid"
	| "custom"

export interface MathGeometryCoordinateGrid {
	readonly minX: number
	readonly minY: number
	readonly maxX: number
	readonly maxY: number
	readonly stepX: number
	readonly stepY: number
	readonly originX: number
	readonly originY: number
}

export interface MathGeometryBlockSpec {
	readonly _tag: "math-geometry"
	readonly preset: MathGeometryPresetKind
	readonly points: ReadonlyArray<MathGeometryPoint>
	readonly segments: ReadonlyArray<MathGeometrySegment>
	readonly polygons?: ReadonlyArray<MathGeometryPolygon> | undefined
	readonly circles?: ReadonlyArray<MathGeometryCircle> | undefined
	readonly angles?: ReadonlyArray<MathGeometryAngle> | undefined
	readonly showGrid?: boolean | undefined
	readonly coordinateGrid?: MathGeometryCoordinateGrid | undefined
}

export type CircuitDipoleKind =
	| "wire"
	| "open"
	| "resistor"
	| "variable_resistor"
	| "capacitor"
	| "inductor"
	| "battery"
	| "voltage_source"
	| "ac_source"
	| "current_source"
	| "ammeter"
	| "voltmeter"
	| "switch_open"
	| "switch_closed"
	| "lamp"
	| "diode"
	| "led"
	| "fuse"

export interface CircuitDipoleSpec {
	readonly id: string
	readonly kind: CircuitDipoleKind
	readonly fromX: number
	readonly fromY: number
	readonly toX: number
	readonly toY: number
	readonly label?: string | undefined
	readonly labelSide?: "above" | "below" | undefined
	readonly currentLabel?: string | undefined
	readonly currentDir?: "forward" | "backward" | undefined
	readonly currentSide?: "above" | "below" | undefined
	readonly voltageLabel?: string | undefined
	readonly voltageDir?: "forward" | "backward" | undefined
	readonly voltageSide?: "above" | "below" | undefined
	readonly invert?: boolean | undefined
	readonly filled?: boolean | undefined
	readonly strokeWidth?: number | undefined
	readonly meterText?: string | undefined
	readonly meterArrow?: boolean | undefined
	readonly style?: "european" | "american" | undefined
	readonly startPole?: "solid" | "open" | undefined
	readonly endPole?: "solid" | "open" | undefined
}

export type CircuitNodeKind =
	| "ground"
	| "vcc"
	| "junction"
	| "open_terminal"
	| "label"
	| "npn"
	| "pnp"
	| "nmos"
	| "pmos"
	| "op_amp"
	| "muxdemux"

export interface CircuitMuxDemuxPinEntry {
	readonly side: "left" | "right" | "top" | "bottom"
	readonly index: number
	readonly innerLabel?: string | undefined
	readonly outerLabel?: string | undefined
	readonly outerPos?: "above" | "below" | "left" | "right" | undefined
}

export interface CircuitMuxDemuxSpec {
	readonly widthUnits: number
	readonly leftHeightUnits: number
	readonly rightHeightUnits: number
	readonly nl: number
	readonly nr: number
	readonly nt: number
	readonly nb: number
	readonly extPinUnits: number
	readonly fillColor?: string | undefined
	readonly fillOpacity?: number | undefined
	readonly pins: ReadonlyArray<CircuitMuxDemuxPinEntry>
}

export interface CircuitNodeSpec {
	readonly id: string
	readonly kind: CircuitNodeKind
	readonly x: number
	readonly y: number
	readonly label?: string | undefined
	readonly labelPos?: string | undefined
	readonly scale?: number | undefined
	readonly mirrorX?: boolean | undefined
	readonly bold?: boolean | undefined
	readonly muxdemux?: CircuitMuxDemuxSpec | undefined
}

export interface PhysicsDiagramBlockSpec {
	readonly _tag: "physics-diagram"
	readonly diagramKind:
		| "free_body"
		| "circuit"
		| "optics"
		| "wave"
		| "thermodynamics"
		| "nuclear_decay"
	readonly title?: string | undefined
	readonly elements: ReadonlyArray<{
		readonly id: string
		readonly kind: string
		readonly label: string
		readonly x: number
		readonly y: number
		readonly dx?: number | undefined
		readonly dy?: number | undefined
		readonly magnitude?: string | undefined
	}>
	readonly connections?:
		| ReadonlyArray<{
				readonly from: string
				readonly to: string
				readonly label?: string | undefined
		  }>
		| undefined
	readonly notes?: string | undefined
	readonly circuitStyle?: "standard" | "european" | "american" | undefined
	readonly circuitViewBox?:
		| {
				readonly minX: number
				readonly minY: number
				readonly width: number
				readonly height: number
		  }
		| undefined
	readonly circuitDipoles?: ReadonlyArray<CircuitDipoleSpec> | undefined
	readonly circuitNodes?: ReadonlyArray<CircuitNodeSpec> | undefined
}

export interface ResolvedChemStructure {
	readonly inputRaw: string
	readonly resolvedSmiles: string
	readonly displayFormula: string
	readonly inputKind: "smiles" | "formula" | "chemfig"
	readonly inferredName?: string | undefined
}

export interface Chem2DAtomPoint {
	readonly symbol: string
	readonly displayLabel: string
	readonly showLabel: boolean
	readonly implicitH: number
	readonly charge: number
	readonly x: number
	readonly y: number
}

export interface Chem2DBondSegment {
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
	readonly nx: number
	readonly ny: number
	readonly order: 1 | 2 | 3
	readonly inRing: boolean
	readonly bondKind?:
		| "single"
		| "double"
		| "triple"
		| "wedge_in"
		| "wedge_out"
		| "dash_in"
		| "dash_out"
		| undefined
	readonly doubleSide?: "center" | "left" | "right" | undefined
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
}

export interface Chem2DLayout {
	readonly resolved: ResolvedChemStructure
	readonly atoms: ReadonlyArray<Chem2DAtomPoint>
	readonly bonds: ReadonlyArray<Chem2DBondSegment>
	readonly viewBox: string
	readonly ringCircles?:
		| ReadonlyArray<{ readonly cx: number; readonly cy: number; readonly r: number }>
		| undefined
	readonly annotations?:
		| ReadonlyArray<{
				readonly x: number
				readonly y: number
				readonly text: string
				readonly fontSize?: number | undefined
				readonly tone?: "default" | "muted" | undefined
				readonly rotateDeg?: number | undefined
		  }>
		| undefined
	readonly schemeArrows?:
		| ReadonlyArray<{
				readonly x1: number
				readonly x2: number
				readonly y: number
				readonly y2?: number | undefined
				readonly kind: "forward" | "backward" | "equilibrium" | "double"
				readonly above?: string | undefined
				readonly below?: string | undefined
		  }>
		| undefined
	readonly schemePlusSigns?: ReadonlyArray<{ readonly x: number; readonly y: number }> | undefined
	readonly isSkeletal?: boolean | undefined
}

export interface ProjectedTikz3DSegment {
	readonly id: string
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
	readonly depth: number
	readonly drawOrder?: number | undefined
	readonly dashed: boolean
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly arrow?: "none" | "end" | "start" | "both" | undefined
}

export interface ProjectedTikz3DPolygon {
	readonly id: string
	readonly pointsStr: string
	readonly depth: number
	readonly drawOrder?: number | undefined
	readonly fillColor?: string | undefined
	readonly fillOpacity?: number | undefined
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly dashed?: boolean | undefined
}

export interface ProjectedTikz3DArc {
	readonly id: string
	readonly pathD: string
	readonly depth: number
	readonly drawOrder?: number | undefined
	readonly dashed: boolean
	readonly strokeColor?: string | undefined
	readonly strokeWidth?: number | undefined
	readonly arrow?: "none" | "end" | "start" | "both" | undefined
	readonly label?: string | undefined
	readonly labelX?: number | undefined
	readonly labelY?: number | undefined
	readonly labelAnchor?: "start" | "middle" | "end" | undefined
}

export interface ProjectedTikz3DDot {
	readonly id: string
	readonly cx: number
	readonly cy: number
	readonly r: number
	readonly depth: number
	readonly fillColor?: string | undefined
}

export interface ProjectedTikz3DLabel {
	readonly id: string
	readonly x: number
	readonly y: number
	readonly text: string
	readonly rawText?: string | undefined
	readonly anchor: "start" | "middle" | "end"
	readonly color?: string | undefined
	readonly rotateDeg?: number | undefined
	readonly fontSize?: number | undefined
}

export interface ProjectedTikz3DPlot {
	readonly thetaDeg: number
	readonly phiDeg: number
	readonly viewBox: string
	readonly width: number
	readonly height: number
	readonly segments: ReadonlyArray<ProjectedTikz3DSegment>
	readonly polygons: ReadonlyArray<ProjectedTikz3DPolygon>
	readonly arcs: ReadonlyArray<ProjectedTikz3DArc>
	readonly dots: ReadonlyArray<ProjectedTikz3DDot>
	readonly labels: ReadonlyArray<ProjectedTikz3DLabel>
}

export type ComarkTikzKind = "tikz" | "tikz-3dplot" | "circuitikz" | "chemfig"
