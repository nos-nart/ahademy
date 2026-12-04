import { AlertTriangle, EyeOff, ListOrdered } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "../lib/utils"
import type { StemEditorContextActionId, StemMathCommand } from "./stem-math-catalog"
import { STEM_RADICAL_SVG_PATH, STEM_RADICAL_SVG_VIEWBOX } from "./stem-math-tokens"

const STEM_RADICAL_SVG_BASE_CLASS =
	"-mr-[0.5px] h-auto w-[0.7em] min-w-[9px] shrink-0 overflow-visible text-math-command"

export function StemRadicalSvg({ className }: { readonly className?: string | undefined }) {
	return (
		<svg
			data-slot="stem-sqrt-radical"
			aria-hidden="true"
			viewBox={STEM_RADICAL_SVG_VIEWBOX}
			preserveAspectRatio="none"
			className={
				className === undefined
					? STEM_RADICAL_SVG_BASE_CLASS
					: cn(STEM_RADICAL_SVG_BASE_CLASS, className)
			}
		>
			<path
				d={STEM_RADICAL_SVG_PATH}
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				vectorEffect="non-scaling-stroke"
			/>
		</svg>
	)
}

function DashedSlot({ tiny = false }: { readonly tiny?: boolean }) {
	return (
		<span
			aria-hidden="true"
			className={
				tiny
					? "inline-block h-2 w-2 rounded-[1px] border border-dashed border-muted-foreground/80 align-middle"
					: "inline-block h-2.5 w-2.5 rounded-[2px] border border-dashed border-muted-foreground/80 align-middle"
			}
		/>
	)
}

function FractionOverPreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	if (command.id === "diff" || command.id === "ddx" || command.id === "partial") {
		const parts = command.previewGlyph.split("/")
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex max-w-full flex-col items-center whitespace-nowrap text-[11px] font-medium leading-[1.05] text-math-command"
			>
				<span className="border-b border-math-delim px-0.5 pb-px">{parts[0] ?? "d"}</span>
				<span className="px-0.5 pt-px">{parts[1] ?? "dx"}</span>
			</span>
		)
	}
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full flex-col items-center gap-0.5 leading-none"
		>
			<DashedSlot tiny={true} />
			<span className="block h-px w-4 bg-math-delim" />
			<DashedSlot tiny={true} />
		</span>
	)
}

function SuperscriptPreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	const isGeneric = command.id === "exponent"
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-baseline gap-0.5 whitespace-nowrap font-serif text-sm leading-none"
		>
			<DashedSlot />
			<sup className="text-[10px] font-semibold leading-none text-math-num">
				{isGeneric ? <DashedSlot tiny={true} /> : command.previewGlyph}
			</sup>
		</span>
	)
}

function SubscriptPreviewGlyph() {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-baseline gap-0.5 whitespace-nowrap leading-none"
		>
			<DashedSlot />
			<sub className="leading-none">
				<DashedSlot tiny={true} />
			</sub>
		</span>
	)
}

function BigOpLimitsPreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-center gap-0.5 whitespace-nowrap leading-none"
		>
			<span className="inline-flex flex-col items-center leading-none">
				<DashedSlot tiny={true} />
				<span
					className={
						command.id === "lim"
							? "font-sans text-[11px] font-semibold leading-[1.05] text-math-command"
							: "font-serif text-sm leading-none text-math-command"
					}
				>
					{command.previewGlyph}
				</span>
				<DashedSlot tiny={true} />
			</span>
			<DashedSlot tiny={true} />
		</span>
	)
}

function BigOpSimplePreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-center gap-0.5 whitespace-nowrap font-serif text-sm leading-none"
		>
			<span className="text-math-command">{command.previewGlyph}</span>
			<DashedSlot tiny={true} />
		</span>
	)
}

function RootPreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-stretch align-middle whitespace-nowrap text-sm leading-[1.18] not-italic"
		>
			{command.previewKind === "nthroot" ? (
				<sup className="-mr-[0.28em] self-start -translate-y-[0.08em] text-[10px] leading-none text-math-var">
					n
				</sup>
			) : null}
			<StemRadicalSvg />
			<span className="inline-flex items-center border-t-[1.4px] border-math-command pt-[2px] pr-1 pl-[3px] leading-none">
				<DashedSlot tiny={true} />
			</span>
		</span>
	)
}

function MatrixPreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	const isSquare = command.previewKind === "bmatrix-2x2"
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-center gap-0.5 whitespace-nowrap text-sm leading-none"
		>
			<span className="text-math-delim">{isSquare ? "[" : "("}</span>
			<span className="inline-grid grid-cols-2 gap-0.5">
				<DashedSlot tiny={true} />
				<DashedSlot tiny={true} />
				<DashedSlot tiny={true} />
				<DashedSlot tiny={true} />
			</span>
			<span className="text-math-delim">{isSquare ? "]" : ")"}</span>
		</span>
	)
}

function VectorTuplePreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-center gap-0.5 whitespace-nowrap text-sm leading-none"
		>
			<span className="text-math-delim">(</span>
			<span
				className={
					command.previewKind === "vec-row"
						? "inline-flex items-center gap-0.5"
						: "inline-flex flex-col items-center gap-0.5"
				}
			>
				<DashedSlot tiny={true} />
				<DashedSlot tiny={true} />
			</span>
			<span className="text-math-delim">)</span>
		</span>
	)
}

function CasesPreviewGlyph() {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-center gap-0.5 whitespace-nowrap text-sm leading-none"
		>
			<span className="text-math-delim">{"{"}</span>
			<span className="inline-flex flex-col gap-0.5">
				<DashedSlot tiny={true} />
				<DashedSlot tiny={true} />
			</span>
		</span>
	)
}

function BinomialPreviewGlyph() {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-center gap-0.5 whitespace-nowrap text-sm leading-none"
		>
			<span className="text-math-delim">(</span>
			<span className="inline-flex flex-col gap-0.5">
				<DashedSlot tiny={true} />
				<DashedSlot tiny={true} />
			</span>
			<span className="text-math-delim">)</span>
		</span>
	)
}

function VecArrowPreviewGlyph() {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full flex-col items-center whitespace-nowrap leading-none"
		>
			<span className="text-[11px] leading-none text-math-command">→</span>
			<DashedSlot tiny={true} />
		</span>
	)
}

function AbsPreviewGlyph() {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="inline-flex max-w-full items-center gap-0.5 whitespace-nowrap text-sm leading-none"
		>
			<span className="text-math-delim">|</span>
			<DashedSlot tiny={true} />
			<span className="text-math-delim">|</span>
		</span>
	)
}

function FnArgPreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	const glyphLen = command.previewGlyph.length
	const sizeClass =
		glyphLen >= 6
			? "text-xs tracking-[-0.02em]"
			: glyphLen >= 4
				? "text-[13px] tracking-[-0.01em]"
				: "text-sm"
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className={cn(
				"inline-flex max-w-full items-center whitespace-nowrap font-sans font-semibold leading-none",
				sizeClass
			)}
		>
			<span className="text-math-fn">{command.previewGlyph}</span>
			<span className="text-math-delim">(</span>
			<DashedSlot tiny={true} />
			<span className="text-math-delim">)</span>
		</span>
	)
}

function DefaultTextPreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	return (
		<span
			data-slot="stem-math-preview-glyph"
			className={cn(
				"max-w-full whitespace-nowrap font-mono font-semibold leading-none",
				command.previewGlyph.length >= 4 ? "text-xs" : "text-sm"
			)}
		>
			{command.previewGlyph}
		</span>
	)
}

type PreviewGlyphComponent = (props: { readonly command: StemMathCommand }) => ReactNode

const STEM_PREVIEW_GLYPH_MAP: Partial<
	Record<StemMathCommand["previewKind"], PreviewGlyphComponent>
> = {
	"fraction-over": FractionOverPreviewGlyph,
	superscript: SuperscriptPreviewGlyph,
	subscript: SubscriptPreviewGlyph,
	"big-op-limits": BigOpLimitsPreviewGlyph,
	"big-op-simple": BigOpSimplePreviewGlyph,
	sqrt: RootPreviewGlyph,
	nthroot: RootPreviewGlyph,
	"matrix-2x2": MatrixPreviewGlyph,
	"bmatrix-2x2": MatrixPreviewGlyph,
	"vec-row": VectorTuplePreviewGlyph,
	"vec-col": VectorTuplePreviewGlyph,
	cases: CasesPreviewGlyph,
	binomial: BinomialPreviewGlyph,
	vec: VecArrowPreviewGlyph,
	abs: AbsPreviewGlyph,
	"fn-arg": FnArgPreviewGlyph
}

export function StemMathPreviewGlyph({ command }: { readonly command: StemMathCommand }) {
	const GlyphComponent = STEM_PREVIEW_GLYPH_MAP[command.previewKind] ?? DefaultTextPreviewGlyph
	return <GlyphComponent command={command} />
}

const CONTEXT_ACTION_GLYPH_MAP: Record<StemEditorContextActionId, () => ReactNode> = {
	"wrap-boxed": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-center justify-center rounded-[2px] border border-math-command px-1.5 py-0.5 font-serif text-[11px] italic leading-none text-math-var"
		>
			x
		</span>
	),
	"wrap-cancel": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="relative inline-flex items-center justify-center font-serif text-xs italic leading-none text-math-var"
		>
			<span>x</span>
			<span
				aria-hidden="true"
				className="pointer-events-none absolute h-[1.5px] w-3.5 -rotate-25 rounded-full bg-destructive/85"
			/>
		</span>
	),
	"wrap-overline": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex border-t-[1.5px] border-math-command px-0.5 pt-px font-serif text-xs italic leading-none text-math-var"
		>
			z
		</span>
	),
	"wrap-widehat": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex flex-col items-center leading-none"
		>
			<span className="text-[10px] font-bold leading-[0.75] text-math-command">^</span>
			<span className="font-serif text-[10px] font-semibold leading-none tracking-tight text-math-var">
				ABC
			</span>
		</span>
	),
	"wrap-vec": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex flex-col items-center leading-none"
		>
			<span className="text-[9px] font-semibold leading-[0.8] text-math-command">→</span>
			<span className="font-serif text-xs italic leading-none text-math-var">v</span>
		</span>
	),
	"wrap-sqrt": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-stretch align-middle text-sm leading-[1.18] not-italic"
		>
			<StemRadicalSvg />
			<span className="inline-flex items-baseline border-t-[1.4px] border-math-command pt-[1px] pr-1 pl-[3px] font-serif text-xs italic leading-[1.15] text-math-var">
				x
			</span>
		</span>
	),
	"wrap-underbrace": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex flex-col items-center leading-none"
		>
			<span className="font-serif text-[10px] italic leading-none text-math-var">a+b</span>
			<span
				aria-hidden="true"
				className="mt-0.5 block h-1 w-5 rounded-b-[2px] border-x border-b border-math-delim"
			/>
		</span>
	),
	"wrap-inline-math": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-baseline font-serif text-[11px] leading-none"
		>
			<span className="text-math-delim">$</span>
			<span className="font-semibold italic text-math-var">x</span>
			<span className="text-math-delim">$</span>
		</span>
	),
	"wrap-display-math": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-center font-mono text-[11px] font-semibold leading-none text-math-command"
		>
			$$
		</span>
	),
	"convert-aligned": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex flex-col items-center gap-0.5 leading-none"
		>
			<span className="inline-flex items-center gap-0.5">
				<DashedSlot tiny={true} />
				<span className="font-mono text-[9px] font-semibold text-math-command">=</span>
				<DashedSlot tiny={true} />
			</span>
			<span className="inline-flex items-center gap-0.5">
				<DashedSlot tiny={true} />
				<span className="font-mono text-[9px] font-semibold text-math-command">=</span>
				<DashedSlot tiny={true} />
			</span>
		</span>
	),
	"convert-cases": () => (
		<span data-slot="stem-context-action-glyph" className="inline-flex items-center">
			<CasesPreviewGlyph />
		</span>
	),
	"wrap-parens": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-center gap-0.5 text-xs leading-none"
		>
			<span className="font-serif text-math-delim">(</span>
			<DashedSlot tiny={true} />
			<span className="font-serif text-math-delim">)</span>
		</span>
	),
	"wrap-brackets": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-center gap-0.5 text-xs leading-none"
		>
			<span className="font-serif text-math-delim">[</span>
			<DashedSlot tiny={true} />
			<span className="font-serif text-math-delim">]</span>
		</span>
	),
	"wrap-braces": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-center gap-0.5 text-xs leading-none"
		>
			<span className="font-serif text-math-delim">{"{"}</span>
			<DashedSlot tiny={true} />
			<span className="font-serif text-math-delim">{"}"}</span>
		</span>
	),
	"wrap-trap-alert": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-center justify-center text-amber-600 dark:text-amber-400"
		>
			<AlertTriangle className="size-3.5" aria-hidden="true" />
		</span>
	),
	"wrap-spoiler": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-center justify-center text-primary-border"
		>
			<EyeOff className="size-3.5" aria-hidden="true" />
		</span>
	),
	"wrap-step-walkthrough": () => (
		<span
			data-slot="stem-context-action-glyph"
			className="inline-flex items-center justify-center text-math-command"
		>
			<ListOrdered className="size-3.5" aria-hidden="true" />
		</span>
	)
}

export function StemContextActionGlyph({
	actionId
}: {
	readonly actionId: StemEditorContextActionId
}) {
	const RenderGlyph = CONTEXT_ACTION_GLYPH_MAP[actionId]
	return <RenderGlyph />
}
