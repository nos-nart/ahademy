import {
	getRecentFormulaIds,
	parseStemMathTemplate,
	Popover,
	recordRecentFormulaId,
	STEM_MATH_CATEGORY_LABELS,
	STEM_MATH_CATEGORY_ORDER,
	STEM_MATH_COMMANDS,
	UiMathPalette,
	type UiMathPaletteItem
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { useId, useMemo } from "react"
import { useI18n } from "../i18n"
import { registerUserSessionResetHook } from "./storage-service-live"

const QUICK_MATH_CATEGORIES = STEM_MATH_CATEGORY_ORDER.filter(
	(category) => category !== "lesson_blocks" && category !== "visual_blocks"
)

interface QuickMathPickerState {
	readonly open: boolean
	readonly activeCategory: string
}

const quickMathPickerInstanceAtomFamily = Atom.family((_instanceId: string) =>
	Atom.make<QuickMathPickerState>({
		open: false,
		activeCategory: "algebra"
	})
)

const quickMathRecentIdsAtom = Atom.make<ReadonlyArray<string>>(
	getRecentFormulaIds()
)

registerUserSessionResetHook((registry) => {
	registry.set(quickMathRecentIdsAtom, [])
})

export interface InlineMathQuickPickerProps {
	readonly onInsertLatex: (snippet: string) => void
	readonly dataSlot?: string | undefined
	readonly side?: "top" | "bottom" | undefined
	readonly buttonLabel?: string | undefined
}

export function InlineMathQuickPicker({
	onInsertLatex,
	dataSlot = "inline-math-quick-picker-trigger",
	side = "top",
	buttonLabel
}: InlineMathQuickPickerProps) {
	const { locale, t } = useI18n()
	const instanceId = useId()
	const [pickerState, setPickerState] = useAtom(
		quickMathPickerInstanceAtomFamily(instanceId)
	)
	const [recentIds, setRecentIds] = useAtom(quickMathRecentIdsAtom)
	const categoryLabels = STEM_MATH_CATEGORY_LABELS[locale]

	const categories = useMemo(
		() =>
			QUICK_MATH_CATEGORIES.map((id) => ({
				id,
				label: categoryLabels[id]
			})),
		[categoryLabels]
	)

	const paletteItems = useMemo<ReadonlyArray<UiMathPaletteItem>>(
		() =>
			STEM_MATH_COMMANDS.filter(
				(cmd) =>
					cmd.excludeFromPalette !== true &&
					cmd.kind !== "block" &&
					cmd.category !== "lesson_blocks" &&
					cmd.category !== "visual_blocks"
			).map((cmd) => ({
				id: cmd.id,
				category: cmd.category,
				label: cmd.label[locale],
				badge: cmd.previewGlyph,
				description: cmd.signature,
				keywords: [
					cmd.id,
					cmd.label.vi,
					cmd.label.en,
					cmd.signature,
					...cmd.triggers,
					...(cmd.keywords ?? [])
				]
			})),
		[locale]
	)

	const handleSelectItem = (item: UiMathPaletteItem) => {
		const cmd = STEM_MATH_COMMANDS.find((entry) => entry.id === item.id)
		if (cmd === undefined) {
			return
		}
		const parsed = parseStemMathTemplate(cmd.rawTemplate).text
		const formatted =
			cmd.kind === "display-math" || cmd.kind === "matrix"
				? `$$${parsed}$$`
				: `$${parsed}$`
		setPickerState((prev) => ({
			...prev,
			open: false
		}))
		setRecentIds(recordRecentFormulaId(cmd.id))
		onInsertLatex(formatted)
	}

	return (
		<Popover.Root
			open={pickerState.open}
			onOpenChange={(nextOpen) =>
				setPickerState((prev) => ({ ...prev, open: nextOpen }))
			}
		>
			<Popover.Trigger
				type="button"
				data-slot={dataSlot}
				aria-label={t.editor.insertMathAria}
				title={t.editor.insertMathAria}
				className="inline-flex h-9 min-w-9 sm:h-8 shrink-0 items-center justify-center gap-1 rounded border-2 border-transparent px-2.5 sm:px-2 font-serif text-xs font-semibold italic text-muted-foreground transition-colors duration-150 ease-out hover:bg-accent hover:text-accent-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-border data-popup-open:border-primary-border data-popup-open:bg-background data-popup-open:text-foreground"
			>
				<span>{buttonLabel ?? "fx"}</span>
			</Popover.Trigger>
			<Popover.Content
				side={side}
				align="start"
				sideOffset={6}
				className="w-[min(360px,calc(100vw-24px))] p-2.5"
			>
				<UiMathPalette
					categories={categories}
					items={paletteItems}
					recentIds={recentIds}
					activeCategory={pickerState.activeCategory}
					onCategoryChange={(nextCategory) =>
						setPickerState((prev) => ({
							...prev,
							activeCategory: nextCategory
						}))
					}
					onSelect={handleSelectItem}
					onClose={() =>
						setPickerState((prev) => ({ ...prev, open: false }))
					}
					searchPlaceholder={t.editor.paletteSearchPlaceholder}
					searchAriaLabel={t.editor.paletteSearchAria}
					categoryAriaLabel={t.editor.paletteCategoryAria}
					recentLabel={t.editor.paletteRecentLabel}
					emptyLabel={t.editor.paletteEmptyLabel}
				/>
			</Popover.Content>
		</Popover.Root>
	)
}
