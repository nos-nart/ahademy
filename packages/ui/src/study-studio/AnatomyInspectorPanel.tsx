import type { AnatomyPart, AnatomyStep } from "@ahademy/domain"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { cn } from "../lib/utils"
import { StemMarkdownRenderer } from "../stem/StemMarkdownRenderer"
import type { AnatomyCopy } from "./anatomy-geometry"

export interface AnatomyInspectorPanelProps {
	readonly copy: AnatomyCopy
	readonly objectSummaryMarkdown: string
	readonly steps: ReadonlyArray<AnatomyStep>
	readonly parts: ReadonlyArray<AnatomyPart>
	readonly stepIndex: number
	readonly selectedId: string | null
	readonly panelTab: "steps" | "parts"
	readonly onSelectTab: (tab: "steps" | "parts") => void
	readonly onGoToStep: (idx: number) => void
	readonly onToggleSelectPart: (partId: string) => void
	readonly onHoverPart: (partId: string | null) => void
}

export function AnatomyInspectorPanel({
	copy,
	objectSummaryMarkdown,
	steps,
	parts,
	stepIndex,
	selectedId,
	panelTab,
	onSelectTab,
	onGoToStep,
	onToggleSelectPart,
	onHoverPart
}: AnatomyInspectorPanelProps) {
	return (
		<aside className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3.5">
			<div className="flex gap-1.5 border-b border-border pb-2">
				<Button
					type="button"
					size="xs"
					variant={panelTab === "steps" ? "default" : "ghost"}
					data-slot="anatomy-tab-steps"
					onClick={() => onSelectTab("steps")}
				>
					{copy.howItWorks}
				</Button>
				<Button
					type="button"
					size="xs"
					variant={panelTab === "parts" ? "default" : "ghost"}
					data-slot="anatomy-tab-parts"
					onClick={() => onSelectTab("parts")}
				>
					{copy.partsTab} ({parts.length})
				</Button>
			</div>

			{panelTab === "steps" ? (
				<div className="space-y-3 overflow-y-auto text-sm">
					<div className="text-xs text-muted-foreground">
						<StemMarkdownRenderer markdown={objectSummaryMarkdown} />
					</div>
					<ol className="space-y-2">
						{steps.map((item, idx) => {
							const isCurrent = idx === stepIndex
							return (
								<li key={item.title}>
									<button
										type="button"
										onClick={() => onGoToStep(idx)}
										className={cn(
											"flex w-full cursor-pointer flex-col gap-1 rounded-lg border px-3 py-2 text-left text-xs transition-colors",
											isCurrent
												? "border-primary bg-primary/10 text-foreground"
												: "border-border bg-card text-muted-foreground hover:text-foreground"
										)}
									>
										<span className="font-bold">{item.title}</span>
										{isCurrent ? (
											<div className="mt-1 text-foreground">
												<StemMarkdownRenderer markdown={item.explanation} />
											</div>
										) : null}
									</button>
								</li>
							)
						})}
					</ol>
				</div>
			) : (
				<div className="space-y-2 overflow-y-auto">
					{parts.map((part) => {
						const isSelected = selectedId === part.id
						return (
							<div
								key={part.id}
								className={cn(
									"rounded-lg border px-3 py-2 text-xs transition-colors",
									isSelected
										? "border-primary bg-primary/10"
										: "border-border bg-card"
								)}
							>
								<button
									type="button"
									onClick={() => onToggleSelectPart(part.id)}
									onMouseEnter={() => onHoverPart(part.id)}
									onMouseLeave={() => onHoverPart(null)}
									className="flex w-full cursor-pointer items-center justify-between gap-2 text-left font-semibold text-foreground"
								>
									<span>{part.name}</span>
									<Badge variant="outline">{copy.roles[part.role]}</Badge>
								</button>
								{isSelected ? (
									<div className="mt-1.5 text-muted-foreground">
										<StemMarkdownRenderer markdown={part.explanation} />
									</div>
								) : null}
							</div>
						)
					})}
				</div>
			)}
		</aside>
	)
}
