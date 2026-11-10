import {
	type AnatomyScene,
	AnatomyStageEvents,
	AnatomyStageMachine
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
}

const AnatomyMachineContext = createMachineContext(
	({ input }: { readonly input: AnatomyScene }) =>
		AtomMachine.make(AnatomyStageMachine, input)
)

function AnatomyStageViewerBody({
	scene,
	locale
}: {
	readonly scene: AnatomyScene
	readonly locale: "vi" | "en"
}) {
	const copy = ANATOMY_COPY[locale]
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

	const renderedParts = useMemo(() => {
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
				const isActive = activePartId === part.id
				const rendered = renderPartGeometrySvg(
					part,
					transform,
					scene.camera.azimuth,
					scene.camera.elevation,
					isHighlighted,
					isActive
				)
				return {
					part,
					depth: rendered.depth,
					element: rendered.element
				}
			})
			.sort((a, b) => a.depth - b.depth)
	}, [
		activePartId,
		assemblyMap,
		currentStep?.moves,
		exploded,
		focusedSet,
		scene.camera.azimuth,
		scene.camera.elevation,
		scene.parts
	])

	return (
		<div
			data-slot="anatomy-stage-viewer"
			data-exploded={exploded ? "true" : "false"}
			className="grid gap-4 rounded-xl border-2 border-border bg-card p-4 lg:grid-cols-[1.35fr_1fr]"
		>
			<section className="flex flex-col justify-between rounded-xl border border-border bg-muted/20 p-3">
				<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
					<span className="font-mono text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
						{copy.figureLabel}
					</span>
					<Badge variant="outline">{scene.title}</Badge>
				</div>

				<svg
					data-slot="anatomy-svg-stage"
					viewBox="-160 -115 320 210"
					className="my-2 h-64 w-full select-none"
					aria-label={scene.title}
				>
					{renderedParts.map(({ part, element }) => (
						<g
							key={part.id}
							data-anatomy-part={part.id}
							className="cursor-pointer transition-opacity"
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
					))}
				</svg>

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

					<div className="flex flex-wrap items-center justify-between gap-2">
						<div className="flex items-center gap-1.5">
							<Button
								type="button"
								variant="outline"
								size="xs"
								disabled={stepIndex === 0}
								onClick={() =>
									send(
										AnatomyStageEvents.SelectStep({
											stepIndex: stepIndex - 1
										})
									)
								}
							>
								<ArrowLeft className="size-3.5" />
							</Button>
							<span className="px-1 font-mono text-xs tabular-nums text-muted-foreground">
								{copy.stepProgress(stepIndex + 1, Math.max(1, steps.length))}
							</span>
							<Button
								type="button"
								variant="outline"
								size="xs"
								disabled={stepIndex >= steps.length - 1}
								onClick={() =>
									send(
										AnatomyStageEvents.SelectStep({
											stepIndex: stepIndex + 1
										})
									)
								}
							>
								<ArrowRight className="size-3.5" />
							</Button>
							{steps.length > 1 ? (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									onClick={() => send(AnatomyStageEvents.ResetStage())}
								>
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
							onClick={() => send(AnatomyStageEvents.ToggleExplode())}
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
				</div>
			</section>

			<AnatomyInspectorPanel
				copy={copy}
				objectSummaryMarkdown={scene.object}
				steps={steps}
				parts={scene.parts}
				stepIndex={stepIndex}
				selectedId={selectedId}
				panelTab={panelTab}
				onSelectTab={(tab) => send(AnatomyStageEvents.SelectTab({ tab }))}
				onGoToStep={(target) =>
					send(AnatomyStageEvents.SelectStep({ stepIndex: target }))
				}
				onToggleSelectPart={(partId) =>
					send(AnatomyStageEvents.SelectPart({ partId }))
				}
				onHoverPart={(partId) =>
					send(AnatomyStageEvents.HoverPart({ partId }))
				}
			/>
		</div>
	)
}

export function AnatomyStageViewer({
	resetKey,
	scene,
	locale = "vi"
}: AnatomyStageViewerProps) {
	return (
		<AnatomyMachineContext.Provider key={resetKey} input={scene}>
			<AnatomyStageViewerBody scene={scene} locale={locale} />
		</AnatomyMachineContext.Provider>
	)
}
