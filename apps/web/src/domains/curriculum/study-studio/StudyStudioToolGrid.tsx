import type { ConceptPack } from "@ahademy/domain"
import { Badge } from "@ahademy/ui"
import { CircleHelp, GitFork, Layers, PenTool } from "lucide-react"
import type { ReactNode } from "react"
import { useI18n } from "../../../i18n"
import type { StudioToolItem, StudyStudioTab } from "./studio-tool-catalog"

export interface StudyStudioToolGridProps {
	readonly pack: ConceptPack
	readonly items: ReadonlyArray<StudioToolItem>
	readonly activeTool: StudyStudioTab
	readonly storageBadgeLabel: string
	readonly showStorageBadge?: boolean | undefined
	readonly customFlashcardsCount?: number | undefined
	readonly quizAttemptsCount?: number | undefined
	readonly onSelectTool: (tool: StudyStudioTab) => void
}

function renderStudioToolIcon(tool: StudyStudioTab): ReactNode {
	switch (tool) {
		case "flashcards":
			return <Layers className="size-4" aria-hidden="true" />
		case "quiz":
			return <CircleHelp className="size-4" aria-hidden="true" />
		case "mindmap":
			return <GitFork className="size-4" aria-hidden="true" />
		case "whiteboard":
			return <PenTool className="size-4" aria-hidden="true" />
	}
}

export function StudyStudioToolGrid({
	pack,
	items,
	activeTool,
	storageBadgeLabel,
	showStorageBadge = false,
	customFlashcardsCount = 0,
	quizAttemptsCount = 0,
	onSelectTool
}: StudyStudioToolGridProps) {
	const { t } = useI18n()
	const activeItem = items.find((item) => item.id === activeTool)

	return (
		<div className="space-y-4">
			<div
				data-slot="concept-study-studio-tabs"
				className="grid grid-cols-2 gap-2"
			>
				{items.map((item) => {
					const isActive = activeTool === item.id
					const tileBadges = (
						<span className="flex shrink-0 items-center gap-1">
							{item.countBadge !== undefined ? (
								<span className="rounded-sm bg-muted px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-muted-foreground">
									{item.countBadge}
								</span>
							) : null}
							{item.isNew ? (
								<span className="rounded-sm bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-accent-ink">
									{t.studio.newBadge}
								</span>
							) : null}
						</span>
					)

					return (
						<button
							key={item.id}
							type="button"
							data-slot={item.slot}
							aria-pressed={isActive}
							onClick={() => onSelectTool(item.id)}
							className={`flex cursor-pointer flex-col items-start gap-2.5 rounded border-2 p-3 text-left transition-all ${
								isActive
									? "border-primary-border bg-primary/10 text-foreground elevate elevate-primary"
									: "border-border bg-background text-foreground hover:border-primary-border hover:bg-accent"
							}`}
						>
							<span className="flex w-full items-center justify-between gap-1.5">
								<span
									className={`flex size-7 shrink-0 items-center justify-center rounded ${item.iconClassName}`}
								>
									{renderStudioToolIcon(item.id)}
								</span>
								{tileBadges}
							</span>
							<span className="w-full whitespace-normal text-left text-[13px] font-medium leading-snug text-foreground">
								{item.label}
							</span>
						</button>
					)
				})}
			</div>

			<div
				data-slot="studio-created-section"
				className="space-y-2 border-t-2 border-border pt-3.5"
			>
				<p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
					{t.studio.createdHeading}
				</p>
				<div className="space-y-2 rounded border-2 border-border bg-muted/30 p-3 text-xs">
					<div className="flex items-start justify-between gap-2">
						<span className="line-clamp-2 font-semibold text-foreground">
							{pack.title}
						</span>
						{activeItem !== undefined ? (
							<Badge variant="secondary" className="shrink-0">
								{activeItem.label}
							</Badge>
						) : null}
					</div>
					{showStorageBadge ? (
						<div>
							<Badge variant="outline" data-slot="studio-storage-mode-badge">
								{storageBadgeLabel}
							</Badge>
						</div>
					) : null}
					<p className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
						{pack.realWorldHook.phenomenonQuestion}
					</p>
					{customFlashcardsCount > 0 || quizAttemptsCount > 0 ? (
						<div className="flex flex-wrap items-center gap-1.5 pt-0.5">
							{customFlashcardsCount > 0 ? (
								<Badge variant="outline">
									{t.studio.tabFlashcards}: +{customFlashcardsCount}
								</Badge>
							) : null}
							{quizAttemptsCount > 0 ? (
								<Badge variant="outline">
									{t.studio.tabQuiz}: {quizAttemptsCount}
								</Badge>
							) : null}
						</div>
					) : null}
				</div>
			</div>
		</div>
	)
}
