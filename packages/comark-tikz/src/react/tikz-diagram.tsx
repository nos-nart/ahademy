import { isChemfigCode, layoutChemfig } from "../chemfig-parser"
import { isCircuitikzCode, parseCircuitikzToPhysicsDiagram } from "../circuitikz-parser"
import { parseTikz2D } from "../tikz-2d-parser"
import { isTikz3DPlotCode, parseTikz3DPlot } from "../tikz-3dplot-parser"
import type { ComarkTikzKind } from "../types"
import { ChemfigSvgCanvas } from "./chemfig-svg"
import { CircuitSvgCanvas } from "./circuit-svg"
import { Tikz2DSvg } from "./tikz-2d-svg"
import { Tikz3DPlotSvg } from "./tikz-3dplot-svg"

export interface TikzDiagramProps {
	readonly kind?: ComarkTikzKind | string | undefined
	readonly content?: string | undefined
	readonly caption?: string | undefined
	readonly className?: string | undefined
	readonly ariaLabel?: string | undefined
}

const inferKindFromContent = (kind: string | undefined, content: string): ComarkTikzKind => {
	if (kind === "circuitikz" || kind === "chemfig" || kind === "tikz-3dplot" || kind === "tikz") {
		return kind
	}
	if (isCircuitikzCode(content)) return "circuitikz"
	if (isChemfigCode(content)) return "chemfig"
	if (isTikz3DPlotCode(content)) return "tikz-3dplot"
	return "tikz"
}

/**
 * Comark React component mapped to `"tikz-diagram"` in `@comark/react`.
 * Synchronously parses and renders TikZ 2D, `tikz-3dplot`, CircuiTikZ, and Chemfig blocks.
 */
export function TikzDiagram({
	kind,
	content = "",
	caption,
	className,
	ariaLabel
}: TikzDiagramProps) {
	const resolvedKind = inferKindFromContent(kind, content)
	let body: React.ReactNode = null
	let resolvedCaption = caption

	if (resolvedKind === "circuitikz") {
		const parsed = parseCircuitikzToPhysicsDiagram(content)
		if (parsed.ok) {
			body = <CircuitSvgCanvas spec={parsed.spec} ariaLabel={ariaLabel ?? "CircuiTikZ diagram"} />
		}
	} else if (resolvedKind === "chemfig") {
		const layout = layoutChemfig(content)
		resolvedCaption = resolvedCaption ?? layout.resolved.inferredName
		if (
			layout.atoms.length > 0 ||
			(layout.schemeArrows?.length ?? 0) > 0 ||
			(layout.ringCircles?.length ?? 0) > 0
		) {
			body = (
				<ChemfigSvgCanvas
					layout={layout}
					ariaLabel={ariaLabel ?? resolvedCaption ?? "Chemfig diagram"}
				/>
			)
		}
	} else if (resolvedKind === "tikz-3dplot") {
		const parsed = parseTikz3DPlot(content)
		if (parsed.ok) {
			body = <Tikz3DPlotSvg spec={parsed.spec} ariaLabel={ariaLabel ?? "3D TikZ diagram"} />
		}
	} else {
		const parsed = parseTikz2D(content)
		if (parsed.ok) {
			body = <Tikz2DSvg spec={parsed.spec} ariaLabel={ariaLabel ?? "2D TikZ diagram"} />
		}
	}

	if (body === null) {
		return (
			<pre
				data-comark-tikz={resolvedKind}
				data-comark-tikz-fallback="true"
				className={className}
			>
				<code>{content}</code>
			</pre>
		)
	}

	return (
		<figure data-comark-tikz={resolvedKind} className={className}>
			{body}
			{resolvedCaption !== undefined && resolvedCaption.length > 0 ? (
				<figcaption>{resolvedCaption}</figcaption>
			) : null}
		</figure>
	)
}
