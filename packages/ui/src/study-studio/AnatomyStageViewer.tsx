import {
	type AnatomyScene,
	AnatomyStageEvents,
	AnatomyStageMachine,
	type StudyStudioSurface
} from "@ahademy/domain"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import { ArrowLeft, ArrowRight, Expand, RotateCcw, Shrink } from "lucide-react"
import { useMemo } from "react"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { AnatomyInspectorPanel } from "./AnatomyInspectorPanel"
import { renderPartGeometrySvg } from "./AnatomyPartSvg"
import { ANATOMY_COPY, resolvePartTransform } from "./anatomy-geometry"

export interface AnatomyStageViewerProps {
	readonly resetKey: string
	readonly scene: AnatomyScene
	readonly locale?: "vi" | "en" | undefined
	readonly surface?: StudyStudioSurface | undefined
}

const AnatomyMachineContext = createMachineContext(
	({ input }: { readonly input: AnatomyScene }) =>
		AtomMachine.make(AnatomyStageMachine, input)
)

const CANVAS_DOT_BACKGROUND_STYLE = {
	backgroundImage:
		"radial-gradient(circle, color-mix(in oklab, var(--color-foreground) 14%, transparent) 1px, transparent 1px)",
	backgroundSize: "20px 20px"
} as const

function AnatomyStepControlButtons({
	copy,
	stepIndex,
	stepsCount,
	exploded,
	onPrevStep,
	onNextStep,
	onReset,
	onToggleExplode
}: {
	readonly copy: (typeof ANATOMY_COPY)["vi"] | (typeof ANATOMY_COPY)["en"]
	readonly stepIndex: number
	readonly stepsCount: number
	readonly exploded: boolean
	readonly onPrevStep: () => void
	readonly onNextStep: () => void
	readonly onReset: () => void
	readonly onToggleExplode: () => void
}) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-2">
			<div className="flex items-center gap-1.5">
				<Button
					type="button"
					variant="outline"
					size="xs"
					disabled={stepIndex === 0}
					onClick={onPrevStep}
				>
					<ArrowLeft className="size-3.5" />
				</Button>
				<span className="px-1 font-mono text-xs tabular-nums text-muted-foreground">
					{copy.stepProgress(stepIndex + 1, Math.max(1, stepsCount))}
				</span>
				<Button
					type="button"
					variant="outline"
					size="xs"
					disabled={stepIndex >= stepsCount - 1}
					onClick={onNextStep}
				>
					<ArrowRight className="size-3.5" />
				</Button>
				{stepsCount > 1 ? (
					<Button type="button" variant="ghost" size="xs" onClick={onReset}>
						<RotateCcw className="mr-1 size-3.5" />
						{copy.reset}
					</Button>
				) : null}
			</div>

			<Button
				type="button"
				variant={exploded ? "default" : "outline"}
				size="xs"
				data-slot="anatomy-explode-toggle"
				aria-pressed={exploded}
				onClick={onToggleExplode}
			>
				{exploded ? (
					<>
						<Shrink className="mr-1.5 size-3.5" />
						{copy.assemble}
					</>
				) : (
					<>
						<Expand className="mr-1.5 size-3.5" />
						{copy.explode}
					</>
				)}
			</Button>
		</div>
	)
}

function AnatomyStageViewerBody({
	scene,
	locale,
	surface
}: {
	readonly scene: AnatomyScene
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
}) {
	const copy = ANATOMY_COPY[locale]
	const isCanvas = surface === "canvas"
	const steps = scene.steps
	const machine = AnatomyMachineContext.useMachine()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined

	const stepIndex = rootSnapshot?.stepIndex ?? 0
	const exploded = rootSnapshot?.exploded ?? false
	const hoveredId = rootSnapshot?.hoveredId ?? null
	const selectedId = rootSnapshot?.selectedId ?? null
	const panelTab = rootSnapshot?.panelTab ?? "steps"

	const assemblyMap = useMemo(
		() => new Map(scene.assemblies.map((a) => [a.id, a])),
		[scene.assemblies]
	)
	const currentStep = steps[stepIndex]
	const activePartId = hoveredId ?? selectedId
	const focusedSet = useMemo(() => {
		if (currentStep !== undefined && currentStep.focus.length > 0) {
			return new Set(currentStep.focus)
		}
		return new Set(scene.parts.map((p) => p.id))
	}, [currentStep, scene.parts])

	// Keep isometric projection and depth sorting independent of activePartId so
	// pointer hover/selection updates never recompute part geometry.
	const projectedParts = useMemo(() => {
		const moves = currentStep?.moves ?? []
		return scene.parts
			.map((part) => {
				const transform = resolvePartTransform(
					part,
					assemblyMap,
					moves,
					exploded
				)
				const isHighlighted = focusedSet.has(part.id)
				const rendered = renderPartGeometrySvg(
					part,
					transform,
					scene.camera.azimuth,
					scene.camera.elevation,
					isHighlighted,
					false
				)
				return {
					part,
					depth: rendered.depth,
					element: rendered.element
				}
			})
			.sort((a, b) => a.depth - b.depth)
	}, [
		assemblyMap,
		currentStep?.moves,
		exploded,
		focusedSet,
		scene.camera.azimuth,
		scene.camera.elevation,
		scene.parts
	])

	const svgStage = (
		<svg
			data-slot="anatomy-svg-stage"
			viewBox="-160 -115 320 210"
			className={
				isCanvas
					? "h-full max-h-[34rem] w-full max-w-3xl select-none"
					: "my-2 h-64 w-full select-none"
			}
			aria-label={scene.title}
		>
			{projectedParts.map(({ part, element }) => {
				const isActive = activePartId === part.id
				return (
					<g
						key={part.id}
						data-anatomy-part={part.id}
						data-active={isActive ? "true" : "false"}
						className={
							isActive
								? "cursor-pointer text-primary transition-opacity [&>*]:[stroke-opacity:1] [&>circle]:[fill-opacity:0.34] [&>circle]:[stroke-width:2.2] [&>g]:[stroke-width:2.2] [&>polyline]:[stroke-width:2.6] [&_ellipse]:[fill-opacity:0.24] [&_polygon]:[fill-opacity:0.24] [&_text]:opacity-95"
								: "cursor-pointer transition-opacity"
						}
						onMouseEnter={() =>
							send(AnatomyStageEvents.HoverPart({ partId: part.id }))
						}
						onMouseLeave={() =>
							send(AnatomyStageEvents.HoverPart({ partId: null }))
						}
						onClick={() =>
							send(AnatomyStageEvents.SelectPart({ partId: part.id }))
						}
					>
						{element}
					</g>
				)
			})}
		</svg>
	)

	const stepControls = (
		<AnatomyStepControlButtons
			copy={copy}
			stepIndex={stepIndex}
			stepsCount={steps.length}
			exploded={exploded}
			onPrevStep={() =>
				send(AnatomyStageEvents.SelectStep({ stepIndex: stepIndex - 1 }))
			}
			onNextStep={() =>
				send(AnatomyStageEvents.SelectStep({ stepIndex: stepIndex + 1 }))
			}
			onReset={() => send(AnatomyStageEvents.ResetStage())}
			onToggleExplode={() => send(AnatomyStageEvents.ToggleExplode())}
		/>
	)

	const inspector = (
		<AnatomyInspectorPanel
			copy={copy}
			objectSummaryMarkdown={scene.object}
			steps={steps}
			parts={scene.parts}
			stepIndex={stepIndex}
			selectedId={selectedId}
			panelTab={panelTab}
			surface={surface}
			onSelectTab={(tab) => send(AnatomyStageEvents.SelectTab({ tab }))}
			onGoToStep={(target) =>
				send(AnatomyStageEvents.SelectStep({ stepIndex: target }))
			}
			onToggleSelectPart={(partId) =>
				send(AnatomyStageEvents.SelectPart({ partId }))
			}
			onHoverPart={(partId) => send(AnatomyStageEvents.HoverPart({ partId }))}
		/>
	)

	if (isCanvas) {
		return (
			<div
				data-slot="anatomy-stage-viewer"
				data-surface="canvas"
				data-exploded={exploded ? "true" : "false"}
				className="relative flex h-full w-full flex-col overflow-hidden bg-background xl:block"
				style={CANVAS_DOT_BACKGROUND_STYLE}
			>
				<section className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 pt-16 pb-2 lg:pl-[calc(1.5rem+var(--studio-safe-left,0px))] xl:h-full xl:w-full xl:pb-28 xl:pr-[21.5rem]">
					<div className="mb-2 flex flex-wrap items-center justify-center gap-2 text-xs">
						<span className="font-mono text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
							{copy.figureLabel}
						</span>
						<Badge variant="outline">{scene.title}</Badge>
					</div>
					{svgStage}
				</section>

				<div
					data-slot="anatomy-canvas-dock"
					className="relative z-20 flex shrink-0 justify-center px-4 pb-2 lg:pl-[calc(1rem+var(--studio-safe-left,0px))] xl:pointer-events-none xl:absolute xl:inset-x-0 xl:bottom-4 xl:pb-0 xl:pr-[21.5rem]"
				>
					<div className="pointer-events-auto flex max-w-full flex-col gap-1.5 rounded border-2 border-border bg-background px-3.5 py-2 elevate">
						<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
							<span className="font-medium text-foreground">
								{currentStep?.title}
							</span>
							<span
								data-slot="anatomy-live-readout"
								className="rounded border border-border bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-primary"
							>
								{currentStep?.readout}
							</span>
						</div>
						{stepControls}
					</div>
				</div>

				{inspector}
			</div>
		)
	}

	return (
		<div
			data-slot="anatomy-stage-viewer"
			data-surface="embedded"
			data-exploded={exploded ? "true" : "false"}
			className="grid gap-4 rounded border-2 border-border bg-card p-4 lg:grid-cols-[1.35fr_1fr]"
		>
			<section className="flex flex-col justify-between rounded border border-border bg-muted/20 p-3">
				<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
					<span className="font-mono text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
						{copy.figureLabel}
					</span>
					<Badge variant="outline">{scene.title}</Badge>
				</div>

				{svgStage}

				<div className="space-y-2 border-t border-border pt-2.5">
					<div className="flex items-center justify-between gap-2 text-xs">
						<span className="font-medium text-foreground">
							{currentStep?.title}
						</span>
						<span
							data-slot="anatomy-live-readout"
							className="rounded border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-primary"
						>
							{currentStep?.readout}
						</span>
					</div>

					{stepControls}
				</div>
			</section>

			{inspector}
		</div>
	)
}

export function AnatomyStageViewer({
	resetKey,
	scene,
	locale = "vi",
	surface = "embedded"
}: AnatomyStageViewerProps) {
	return (
		<AnatomyMachineContext.Provider key={resetKey} input={scene}>
			<AnatomyStageViewerBody scene={scene} locale={locale} surface={surface} />
		</AnatomyMachineContext.Provider>
	)
}
