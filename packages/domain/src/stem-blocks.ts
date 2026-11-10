import { Effect, Schema } from "effect"
import { InvalidStemBlockError } from "./errors"
import { AnatomyScene, validateAnatomyScene } from "./study-studio"

export const STEM_FENCE_LANGUAGES = [
	"math-2d",
	"math-3d",
	"chem-2d",
	"bio-diagram",
	"cs-graph",
	"anatomy-3d"
] as const

export type StemFenceLanguage = (typeof STEM_FENCE_LANGUAGES)[number]

export const Math2DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("math-2d"),
	xDomain: Schema.Tuple([Schema.Number, Schema.Number]),
	yDomain: Schema.Tuple([Schema.Number, Schema.Number]),
	functions: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			expression: Schema.NonEmptyString,
			labelLatex: Schema.optional(Schema.String)
		})
	),
	vectors: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			tail: Schema.Tuple([Schema.Number, Schema.Number]),
			tip: Schema.Tuple([Schema.Number, Schema.Number]),
			labelLatex: Schema.optional(Schema.String)
		})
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
	surfaceExpression: Schema.optional(Schema.NonEmptyString)
})
export type Math3DBlockSpec = typeof Math3DBlockSpec.Type

export const Chem2DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("chem-2d"),
	smiles: Schema.NonEmptyString,
	caption: Schema.optional(Schema.String)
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
	sequenceTemplate: Schema.optional(Schema.String)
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
	)
})
export type CsGraphBlockSpec = typeof CsGraphBlockSpec.Type

export const Anatomy3DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("anatomy-3d"),
	scene: AnatomyScene
})
export type Anatomy3DBlockSpec = typeof Anatomy3DBlockSpec.Type

export const StemBlockSpec = Schema.Union([
	Math2DBlockSpec,
	Math3DBlockSpec,
	Chem2DBlockSpec,
	BioDiagramBlockSpec,
	CsGraphBlockSpec,
	Anatomy3DBlockSpec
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
				caption: "Axit axetylsalixylic (Aspirin)"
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
		case "anatomy-3d":
			return {
				_tag: "anatomy-3d",
				scene: validateAnatomyScene({
					title: "Con lắc lò xo điều hòa",
					object: "Cơ hệ gồm đế chuẩn, lò xo đàn hồi và vật nặng dao động.",
					caption: "Mô hình giải phẫu cơ học 2.5D",
					camera: { azimuth: 42, elevation: 28 },
					assemblies: [
						{
							id: "frame",
							name: "Khung đế chuẩn",
							explode: { x: 0, y: 0, z: -24 }
						},
						{
							id: "oscillator",
							name: "Hệ lò xo & vật nặng",
							explode: { x: 18, y: 0, z: 24 }
						}
					],
					parts: [
						{
							id: "base",
							name: "Bàn đế chuẩn",
							role: "base",
							assembly: "frame",
							explanation: "Hệ quy chiếu đứng yên.",
							geometry: {
								kind: "box",
								x: -80,
								y: -45,
								z: 0,
								w: 160,
								d: 90,
								h: 12,
								corner: 6,
								details: ["grid", "ruler"]
							}
						},
						{
							id: "spring",
							name: "Lò xo đàn hồi",
							role: "mechanism",
							assembly: "oscillator",
							explanation: "Sinh lực đàn hồi F = -kx.",
							geometry: {
								kind: "spring",
								axis: "x",
								x: -55,
								y: 0,
								z: 32,
								length: 64,
								radius: 11,
								turns: 7
							}
						},
						{
							id: "mass",
							name: "Vật nặng m",
							role: "subject",
							assembly: "oscillator",
							explanation: "Khối lượng m dao động quanh vị trí cân bằng.",
							geometry: {
								kind: "box",
								x: 10,
								y: -20,
								z: 14,
								w: 40,
								d: 40,
								h: 36,
								corner: 5,
								details: ["label"]
							}
						}
					],
					steps: [
						{
							title: "1. Vị trí cân bằng",
							explanation: "Lò xo không biến dạng, hợp lực bằng 0.",
							readout: "x = 0",
							focus: ["base", "spring", "mass"],
							moves: []
						},
						{
							title: "2. Biên dương x = +A",
							explanation: "Lò xo giãn cực đại, lực kéo về hướng về vị trí cân bằng.",
							readout: "x = +A",
							focus: ["spring", "mass"],
							moves: [
								{
									target: "spring",
									offset: { x: 0, y: 0, z: 0 },
									turn: 0,
									stretch: 20
								},
								{
									target: "mass",
									offset: { x: 20, y: 0, z: 0 },
									turn: 0,
									stretch: 0
								}
							]
						}
					]
				})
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
		if (record.xDomain === undefined) {
			record.xDomain = [-5, 5]
		}
		if (record.yDomain === undefined) {
			record.yDomain = [-5, 5]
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
	} else if (language === "anatomy-3d" && record._tag === "anatomy-3d") {
		const fallback = makeDefaultStemBlock("anatomy-3d")
		const defaultScene = fallback._tag === "anatomy-3d" ? fallback.scene : null
		const rawScene = isPlainRecord(record.scene) ? record.scene : record
		if (defaultScene !== null) {
			record.scene = {
				title:
					typeof rawScene.title === "string" && rawScene.title.trim().length > 0
						? rawScene.title
						: defaultScene.title,
				object:
					typeof rawScene.object === "string" && rawScene.object.trim().length > 0
						? rawScene.object
						: defaultScene.object,
				caption:
					typeof rawScene.caption === "string"
						? rawScene.caption
						: defaultScene.caption,
				camera: isPlainRecord(rawScene.camera)
					? {
							azimuth:
								typeof rawScene.camera.azimuth === "number"
									? rawScene.camera.azimuth
									: defaultScene.camera.azimuth,
							elevation:
								typeof rawScene.camera.elevation === "number"
									? rawScene.camera.elevation
									: defaultScene.camera.elevation
						}
					: defaultScene.camera,
				assemblies:
					Array.isArray(rawScene.assemblies) && rawScene.assemblies.length > 0
						? rawScene.assemblies
						: defaultScene.assemblies,
				parts:
					Array.isArray(rawScene.parts) && rawScene.parts.length > 0
						? rawScene.parts
						: defaultScene.parts,
				steps:
					Array.isArray(rawScene.steps) && rawScene.steps.length > 0
						? rawScene.steps
						: defaultScene.steps
			}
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

const FENCE_REGEX = /```(math-2d|math-3d|chem-2d|bio-diagram|cs-graph|anatomy-3d)\s*\n([\s\S]*?)```/g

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
