export interface GeometryBuilderCopy {
	readonly toolbarButtonLabel: string
	readonly toolbarButtonAria: string
	readonly dialogTitle: string
	readonly dialogDescription: string
	readonly mode2dLabel: string
	readonly mode3dLabel: string
	readonly modeToggleAria: string
	readonly presetLabel: string
	readonly presets2d: {
		readonly right_triangle: string
		readonly isosceles_triangle: string
		readonly circle_inscribed: string
		readonly parallelogram: string
		readonly trapezoid: string
		readonly blank: string
	}
	readonly presets3d: {
		readonly pyramid_sabcd: string
		readonly tetrahedron_sabc: string
		readonly prism_abca1b1c1: string
		readonly cube_abcd_a1b1c1d1: string
		readonly rectangular_box: string
		readonly cone: string
		readonly cylinder: string
		readonly sphere: string
		readonly frustum_cone: string
		readonly axes_oxyz: string
	}
	readonly tools2dAria: string
	readonly tools2d: {
		readonly select: string
		readonly point: string
		readonly midpoint: string
		readonly foot: string
		readonly intersection: string
		readonly segment: string
		readonly circle: string
		readonly right_angle: string
		readonly angle_arc: string
		readonly polygon: string
	}
	readonly tools3dAria: string
	readonly tools3d: {
		readonly orbit: string
		readonly edge: string
		readonly height: string
		readonly ratio_point: string
		readonly cross_section: string
	}
	readonly undoLabel: string
	readonly resetPresetLabel: string
	readonly deleteSelectedLabel: string
	readonly showGridLabel: string
	readonly interactiveRotationLabel: string
	readonly azimuthLabel: string
	readonly elevationLabel: string
	readonly radiusLabel: string
	readonly heightLabel: string
	readonly topRadiusLabel: string
	readonly styleSolidLabel: string
	readonly styleDashedLabel: string
	readonly styleAutoLabel: string
	readonly tickMarksLabel: string
	readonly parallelMarksLabel: string
	readonly angleKindLabel: string
	readonly angleKindArc: string
	readonly angleKindDoubleArc: string
	readonly angleKindRight: string
	readonly labelFieldLabel: string
	readonly resetAngleLabel: string
	readonly hint2dSelect: string
	readonly hint2dMidpoint: string
	readonly hint2dFoot: string
	readonly hint2dIntersection: string
	readonly hint2dSegment: string
	readonly hint2dCircle: string
	readonly hint2dAngle: string
	readonly hint2dPolygon: string
	readonly hint3dOrbit: string
	readonly hint3dEdge: string
	readonly hint3dHeight: string
	readonly hint3dRatioPoint: string
	readonly hint3dCrossSection: string
	readonly tabObjects: string
	readonly tabDsl: string
	readonly copyTikzLabel: string
	readonly copiedTikzLabel: string
	readonly dslPlaceholder: string
	readonly dslValidStatus: string
	readonly dslErrorPrefix: string
	readonly aiPromptPlaceholder: string
	readonly aiGenerateLabel: string
	readonly aiGeneratingLabel: string
	readonly aiErrorFallback: string
	readonly constraintLabels: {
		readonly free: string
		readonly midpoint: string
		readonly ratio: string
		readonly perpendicular_foot: string
		readonly on_circle: string
		readonly intersection_ll: string
		readonly parallel_offset: string
		readonly circumcenter: string
		readonly centroid: string
	}
	readonly unlockConstraintLabel: string
	readonly objectsEmptyLabel: string
	readonly ratioSliderLabel: string
	readonly sectionPointsLabel: string
	readonly sectionShapesLabel: string
	readonly sectionAnglesLabel: string
	readonly closeLabel: string
	readonly cancelLabel: string
	readonly insertLabel: string
	readonly updateLabel: string
	readonly canvasAria2d: string
	readonly canvasAria3d: string
	readonly zoomInLabel: string
	readonly zoomOutLabel: string
	readonly zoomResetLabel: string
	readonly zoomFitLabel: string
}

export const DEFAULT_GEOMETRY_BUILDER_COPY: GeometryBuilderCopy = {
	toolbarButtonLabel: "Geometry",
	toolbarButtonAria: "Draw or insert 2D and 3D geometry",
	dialogTitle: "2D & 3D Geometry Builder",
	dialogDescription: "Pick a preset or visually construct 2D Euclidean figures and 3D solids.",
	mode2dLabel: "2D Geometry",
	mode3dLabel: "3D Solid",
	modeToggleAria: "Choose 2D or 3D mode",
	presetLabel: "Geometry preset",
	presets2d: {
		right_triangle: "Right triangle & altitude",
		isosceles_triangle: "Isosceles triangle & median",
		circle_inscribed: "Circle & inscribed right angle",
		parallelogram: "Parallelogram",
		trapezoid: "Right trapezoid",
		blank: "Blank canvas"
	},
	presets3d: {
		pyramid_sabcd: "Square pyramid S.ABCD",
		tetrahedron_sabc: "Tetrahedron S.ABC",
		prism_abca1b1c1: "Triangular prism ABC.A'B'C'",
		cube_abcd_a1b1c1d1: "Cube ABCD.A'B'C'D'",
		rectangular_box: "Rectangular prism",
		cone: "Cone",
		cylinder: "Cylinder",
		sphere: "Sphere",
		frustum_cone: "Frustum of a cone",
		axes_oxyz: "3D axes Oxyz"
	},
	tools2dAria: "2D geometry drawing tools",
	tools2d: {
		select: "Select & drag",
		point: "Point",
		midpoint: "Midpoint",
		foot: "Perp. foot",
		intersection: "Intersection",
		segment: "Segment",
		circle: "Circle",
		right_angle: "Right angle",
		angle_arc: "Angle arc",
		polygon: "Polygon"
	},
	tools3dAria: "3D solid editing tools",
	tools3d: {
		orbit: "Orbit view",
		edge: "Connect edge",
		height: "Altitude height",
		ratio_point: "Point on edge",
		cross_section: "Cross-section"
	},
	undoLabel: "Undo",
	resetPresetLabel: "Reset preset",
	deleteSelectedLabel: "Delete selected",
	showGridLabel: "Show alignment grid",
	interactiveRotationLabel: "Allow 3D rotation in preview",
	azimuthLabel: "Horizontal azimuth",
	elevationLabel: "Vertical elevation",
	radiusLabel: "Radius",
	heightLabel: "Height",
	topRadiusLabel: "Top radius",
	styleSolidLabel: "Solid",
	styleDashedLabel: "Dashed",
	styleAutoLabel: "Auto",
	tickMarksLabel: "Congruence ticks",
	parallelMarksLabel: "Parallel marks",
	angleKindLabel: "Angle mark style",
	angleKindArc: "Single arc",
	angleKindDoubleArc: "Double arc",
	angleKindRight: "Right angle",
	labelFieldLabel: "Label",
	resetAngleLabel: "Reset camera",
	hint2dSelect: "Drag vertices to reshape or click an element to inspect.",
	hint2dMidpoint: "Click a segment or two points in order to construct a midpoint.",
	hint2dFoot: "Click a point, then click a segment to drop a perpendicular foot.",
	hint2dIntersection: "Click two intersecting segments to construct their intersection.",
	hint2dSegment: "Click two points in order to connect a segment.",
	hint2dCircle: "Click the center point, then a point on the circle.",
	hint2dAngle: "Click 3 points: first ray, vertex, second ray.",
	hint2dPolygon: "Click vertices in order, then click the first vertex to close.",
	hint3dOrbit: "Drag canvas to orbit camera or click a vertex to rename it.",
	hint3dEdge: "Click two vertices to add or cycle an edge.",
	hint3dHeight: "Click apex vertex, then foot vertex to add altitude.",
	hint3dRatioPoint: "Click an edge or two vertices to place a ratio point.",
	hint3dCrossSection: "Click 3 or more vertices to construct a cross-section plane.",
	tabObjects: "Objects",
	tabDsl: "DSL / TikZ",
	copyTikzLabel: "Copy TikZ",
	copiedTikzLabel: "Copied TikZ",
	dslPlaceholder: "Write geometry DSL or paste TikZ snippet (\\coordinate, \\draw...)",
	dslValidStatus: "Valid code • Live synced",
	dslErrorPrefix: "Line error",
	aiPromptPlaceholder: "Describe figure (e.g. Square pyramid S.ABCD, M midpoint of SC)",
	aiGenerateLabel: "Generate",
	aiGeneratingLabel: "Generating...",
	aiErrorFallback: "Could not parse description; kept current figure.",
	constraintLabels: {
		free: "Free",
		midpoint: "Midpoint",
		ratio: "Ratio point",
		perpendicular_foot: "Perpendicular foot",
		on_circle: "On circle",
		intersection_ll: "Intersection",
		parallel_offset: "Parallel offset",
		circumcenter: "Circumcenter",
		centroid: "Centroid"
	},
	unlockConstraintLabel: "Detach constraint",
	objectsEmptyLabel: "No elements yet",
	ratioSliderLabel: "Position ratio t",
	sectionPointsLabel: "Points & Vertices",
	sectionShapesLabel: "Edges, Shapes & Solids",
	sectionAnglesLabel: "Angles & Altitudes",
	closeLabel: "Close",
	cancelLabel: "Cancel",
	insertLabel: "Insert geometry",
	updateLabel: "Update geometry",
	canvasAria2d: "Interactive 2D Euclidean geometry canvas",
	canvasAria3d: "Interactive 3D solid geometry canvas",
	zoomInLabel: "Zoom in",
	zoomOutLabel: "Zoom out",
	zoomResetLabel: "Reset view (100%)",
	zoomFitLabel: "Fit to view"
}
