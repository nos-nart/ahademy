import type {
	StudyStudioStorageMode,
	StudyStudioTabSchema
} from "@ahademy/domain"
import type { I18nMessages } from "../../../i18n"

export type StudyStudioTab = StudyStudioTabSchema

type StudioToolLabelKey =
	| "tabFlashcards"
	| "tabQuiz"
	| "tabMindmap"
	| "tabWhiteboard"

export interface StudyStudioToolSpec {
	readonly id: StudyStudioTab
	readonly slot: `studio-tab-${StudyStudioTab}`
	readonly labelKey: StudioToolLabelKey
	readonly storageMode: StudyStudioStorageMode
	readonly isNew: boolean
	readonly iconClassName: string
}

export const STUDY_STUDIO_TOOL_SPECS = [
	{
		id: "flashcards",
		slot: "studio-tab-flashcards",
		labelKey: "tabFlashcards",
		storageMode: "db",
		isNew: false,
		iconClassName: "bg-amber-500/15 text-amber-600 dark:text-amber-400"
	},
	{
		id: "quiz",
		slot: "studio-tab-quiz",
		labelKey: "tabQuiz",
		storageMode: "hybrid",
		isNew: false,
		iconClassName: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
	},
	{
		id: "mindmap",
		slot: "studio-tab-mindmap",
		labelKey: "tabMindmap",
		storageMode: "offline",
		isNew: false,
		iconClassName: "bg-violet-500/15 text-violet-600 dark:text-violet-400"
	},
	{
		id: "whiteboard",
		slot: "studio-tab-whiteboard",
		labelKey: "tabWhiteboard",
		storageMode: "offline",
		isNew: true,
		iconClassName: "bg-sky-500/15 text-sky-600 dark:text-sky-400"
	}
] as const satisfies ReadonlyArray<StudyStudioToolSpec>

export interface StudioToolItem {
	readonly id: StudyStudioTab
	readonly slot: string
	readonly label: string
	readonly storageMode: StudyStudioStorageMode
	readonly countBadge?: string | undefined
	readonly isNew: boolean
	readonly iconClassName: string
}

export interface StudioToolItemCounts {
	readonly flashcardsCount: number
	readonly quizCount: number
}

export function isSpatialStudioTool(tool: StudyStudioTab): boolean {
	return tool === "whiteboard" || tool === "mindmap"
}

export function resolveStudioToolItems(
	studioMessages: I18nMessages["studio"],
	counts: StudioToolItemCounts
): ReadonlyArray<StudioToolItem> {
	return STUDY_STUDIO_TOOL_SPECS.map((spec): StudioToolItem => {
		const countBadge =
			spec.id === "flashcards"
				? String(counts.flashcardsCount)
				: spec.id === "quiz"
					? String(counts.quizCount)
					: undefined
		return {
			id: spec.id,
			slot: spec.slot,
			label: studioMessages[spec.labelKey],
			storageMode: spec.storageMode,
			...(countBadge !== undefined ? { countBadge } : {}),
			isNew: spec.isNew,
			iconClassName: spec.iconClassName
		}
	})
}

export function resolveStudioStorageBadgeLabel(
	tool: StudyStudioTab,
	studioMessages: I18nMessages["studio"]
): string {
	const spec = STUDY_STUDIO_TOOL_SPECS.find((entry) => entry.id === tool)
	const mode: StudyStudioStorageMode = spec?.storageMode ?? "offline"
	switch (mode) {
		case "db":
			return studioMessages.storageDb
		case "hybrid":
			return studioMessages.storageHybrid
		case "offline":
			return studioMessages.storageOffline
	}
}
