import type { ConceptPack } from "@ahademy/domain"
import { Badge } from "@ahademy/ui"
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
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<rect x="3" y="5" width="14" height="14" rx="2" />
					<path d="M7 3h12a2 2 0 0 1 2 2v12" />
				</svg>
			)
		case "quiz":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<circle cx="12" cy="12" r="9" />
					<path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
					<path d="M12 17h.01" />
				</svg>
			)
		case "mindmap":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<circle cx="12" cy="5" r="2.5" />
					<circle cx="6" cy="18" r="2.5" />
					<circle cx="18" cy="18" r="2.5" />
					<path d="M12 7.5v4.5M12 12L6 15.5M12 12l6 3.5" />
				</svg>
			)
		case "anatomy":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
					<path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
				</svg>
			)
		case "whiteboard":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
					aria-hidden="true"
				>
					<path d="M12 19l7-7 3 3-7 7-3-3z" />
					<path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
					<path d="m2 2 7.586 7.586" />
				</svg>
			)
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
								<span className="rounded-md bg-background/85 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-muted-foreground">
									{item.countBadge}
								</span>
							) : null}
							{item.isNew ? (
								<span className="rounded-md bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
									{t.studio.newBadge}
								</span>
							) : null}
						</span>
					)

					if (item.fullWidthTile) {
						return (
							<button
								key={item.id}
								type="button"
								data-slot={item.slot}
								aria-pressed={isActive}
								onClick={() => onSelectTool(item.id)}
								className={`col-span-2 flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
									isActive
										? "border-primary bg-primary/10 text-foreground shadow-xs ring-1 ring-primary/20"
										: "border-border/70 bg-muted/50 text-foreground hover:border-border hover:bg-muted"
								}`}
							>
								<span className="flex min-w-0 items-center gap-2.5">
									<span
										className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${item.iconClassName}`}
									>
										{renderStudioToolIcon(item.id)}
									</span>
									<span className="whitespace-normal text-left text-[13px] font-medium leading-snug text-foreground">
										{item.label}
									</span>
								</span>
								{tileBadges}
							</button>
						)
					}

					return (
						<button
							key={item.id}
							type="button"
							data-slot={item.slot}
							aria-pressed={isActive}
							onClick={() => onSelectTool(item.id)}
							className={`flex cursor-pointer flex-col items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
								isActive
									? "border-primary bg-primary/10 text-foreground shadow-xs ring-1 ring-primary/20"
									: "border-border/70 bg-muted/50 text-foreground hover:border-border hover:bg-muted"
							}`}
						>
							<span className="flex w-full items-center justify-between gap-1.5">
								<span
									className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${item.iconClassName}`}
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
				className="space-y-2 border-t border-border/80 pt-3.5"
			>
				<p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
					{t.studio.createdHeading}
				</p>
				<div className="space-y-2 rounded-xl border border-border/80 bg-muted/30 p-3 text-xs">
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
