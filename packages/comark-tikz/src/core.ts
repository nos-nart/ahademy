export * from "./types"
export * from "./svg-utils"
export {
	consumeBracketOptions,
	evaluateTikzScalarExpr,
	extractBalancedBlock,
	isDashedStyleOption,
	isTikzBoilerplateStatement,
	isTikzGeometryCode,
	LABEL_POS_TO_TIKZ_POS,
	POLYGON_FILL_TO_TIKZ_FILL,
	parseTikzDrawOptions,
	parseTikzLabelOption,
	parseTikzPicLabel,
	parseTikzPosFromOptions,
	type PolygonFillKind,
	round1,
	round2,
	skipWhitespace,
	splitGeometryInputStatements,
	splitTopLevelByChar,
	splitTopLevelCsv,
	stripLineComment,
	stripOuterMathDelimiters,
	type TikzParserError,
	type TikzStatement
} from "./tikz-lexer"
export {
	computeSvgBoundsBoxTransform,
	expandCircleOrArcBounds,
	formatSvgLatexLabel,
	type Geometry2DSnapCandidate,
	projectMathGeometry2DToSvg,
	resolveGeometry2DPointDrag,
	snapGeometry2DCandidate,
	solveMathGeometry2DPoints,
	type MathGeometry2DProjectionResult,
	type ProjectedGeometry2DAngle,
	type ProjectedGeometry2DCircle,
	type ProjectedGeometry2DPoint,
	type ProjectedGeometry2DPolygon,
	type ProjectedGeometry2DSegment,
	type ProjectedGeometry2DSegmentLine,
	type SvgBoundsBoxTransform
} from "./tikz-2d-projector"
export {
	expandForeachStatements,
	finalizeParsedGeometry2DSpec,
	parseTikz2D,
	parseTikzStatement,
	type Tikz2DGridBounds,
	type Tikz2DParseContext
} from "./tikz-2d-parser"
export { isCircuitikzCode, parseCircuitikzToPhysicsDiagram } from "./circuitikz-parser"
export { isChemfigCode, layoutChemfig } from "./chemfig-parser"
export { isTikz3DPlotCode, parseTikz3DPlot } from "./tikz-3dplot-parser"
export {
	detectTikzFenceKind,
	promoteStandaloneTexBlocks,
	type StandaloneTexPromotionFences
} from "./standalone-tex"
