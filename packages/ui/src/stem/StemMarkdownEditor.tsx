import { defaultKeymap, history, historyKeymap } from "@codemirror/commands"
import { markdown, markdownLanguage } from "@codemirror/lang-markdown"
import { bracketMatching } from "@codemirror/language"
import { EditorState, Prec } from "@codemirror/state"
import {
	placeholder as cmPlaceholder,
	drawSelection,
	dropCursor,
	EditorView,
	highlightActiveLine,
	type KeyBinding,
	keymap
} from "@codemirror/view"
import { GFM } from "@lezer/markdown"
import {
	ArrowLeftRight,
	ChevronLeft,
	ChevronRight,
	Minus,
	Plus
} from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { buttonVariants } from "../components/button"
import { ButtonGroup } from "../components/button-group"
import { Kbd } from "../components/kbd"
import {
	Popover,
	PopoverPopup,
	PopoverPortal,
	PopoverPositioner
} from "../components/popover"
import { UiSegmentedControl } from "../components/ui-segmented-control"
import { UiToolbar } from "../components/ui-toolbar"
import {
	type PortalContainer,
	usePortalContainer
} from "../lib/portal-provider"
import { cn } from "../lib/utils"
import { stemEditorTheme, stemHighlightStyle } from "./stem-editor-theme"
import {
	applyMatrixTransform,
	insertStemMathCommand,
	insertStemSnippet,
	STEM_MARKDOWN_SNIPPETS,
	type StemMarkdownSnippet,
	stemLivePreview,
	stemMarkdownKeymap
} from "./stem-live-preview"
import {
	filterStemMathCommands,
	type MathCompletionMatch,
	STEM_MATH_CATEGORY_ACCENT,
	STEM_MATH_CATEGORY_LABELS,
	STEM_MATH_CATEGORY_ORDER,
	STEM_MATH_COMMANDS,
	type StemLocale,
	type StemMathCategory,
	type StemMathCommand
} from "./stem-math-catalog"
import {
	type ActiveMatrixContext,
	analyzeEditorCursorContext,
	insertMatrixColumnRight,
	insertMatrixRowBelow,
	isMatrixBracketEnv,
	type MatrixBracketEnv,
	parseMatrixAtCursor,
	removeMatrixLastColumn,
	removeMatrixLastRow,
	setMatrixBracketStyle,
	transposeMatrix
} from "./stem-math-context"

export interface StemMarkdownEditorProps {
	readonly docId: string
	readonly value: string
	readonly onChange: (nextValue: string) => void
	readonly onBlur?: (() => void) | undefined
	readonly placeholder?: string | undefined
	readonly locale?: StemLocale | undefined
	readonly readOnly?: boolean | undefined
	readonly className?: string | undefined
	readonly ariaLabel?: string | undefined
}

interface EditorLocaleCopy {
	readonly defaultPlaceholder: string
	readonly editorAriaLabel: string
	readonly toolbarAriaLabel: string
	readonly toolbarScrollLeft: string
	readonly toolbarScrollRight: string
	readonly formulasButton: string
	readonly formulasAriaLabel: string
	readonly autocompleteAriaLabel: string
	readonly shortcutHint: string
	readonly matrixRows: string
	readonly matrixCols: string
	readonly matrixAddRowTitle: string
	readonly matrixRemoveRowTitle: string
	readonly matrixAddColTitle: string
	readonly matrixRemoveColTitle: string
	readonly matrixTranspose: string
	readonly matrixBracketPrefix: string
}

const EDITOR_COPY = {
	vi: {
		defaultPlaceholder:
			"Viết ghi chú Markdown, gõ tên hàm (sin, int, frac...) hoặc \\ để chèn nhanh...",
		editorAriaLabel: "Trình soạn thảo ghi chú Markdown và công thức STEM",
		toolbarAriaLabel: "Chèn nhanh công thức toán và STEM",
		toolbarScrollLeft: "Cuộn thanh công thức sang trái",
		toolbarScrollRight: "Cuộn thanh công thức sang phải",
		formulasButton: "Công thức",
		formulasAriaLabel: "Mở bảng chọn công thức STEM theo chuyên đề",
		autocompleteAriaLabel: "Gợi ý lệnh công thức toán học",
		shortcutHint:
			"Gõ tên hàm (sin, int, frac...), \\ hoặc / ^ trong công thức · Tab chuyển ô",
		matrixRows: "Hàng",
		matrixCols: "Cột",
		matrixAddRowTitle: "Thêm hàng dưới (Shift+Enter)",
		matrixRemoveRowTitle: "Xóa hàng cuối",
		matrixAddColTitle: "Thêm cột phải (Shift+Space)",
		matrixRemoveColTitle: "Xóa cột cuối",
		matrixTranspose: "Chuyển vị ma trận",
		matrixBracketPrefix: "Dấu ngoặc ma trận"
	},
	en: {
		defaultPlaceholder:
			"Write Markdown notes, type math words (sin, int, frac...), or \\ to insert...",
		editorAriaLabel: "STEM Markdown and math formula editor",
		toolbarAriaLabel: "Quick insert math and STEM snippets",
		toolbarScrollLeft: "Scroll formula toolbar left",
		toolbarScrollRight: "Scroll formula toolbar right",
		formulasButton: "Formulas",
		formulasAriaLabel: "Open categorized STEM formula palette",
		autocompleteAriaLabel: "Math command suggestions",
		shortcutHint:
			"Type math words (sin, int, frac...), \\ or / ^ in math · Tab next slot",
		matrixRows: "Rows",
		matrixCols: "Cols",
		matrixAddRowTitle: "Add row below (Shift+Enter)",
		matrixRemoveRowTitle: "Remove last row",
		matrixAddColTitle: "Add column right (Shift+Space)",
		matrixRemoveColTitle: "Remove last column",
		matrixTranspose: "Transpose matrix",
		matrixBracketPrefix: "Matrix brackets"
	}
} as const satisfies Record<StemLocale, EditorLocaleCopy>

interface MatrixBracketOption {
	readonly env: MatrixBracketEnv
	readonly label: string
}

const MATRIX_BRACKET_OPTIONS: ReadonlyArray<MatrixBracketOption> = [
	{ env: "pmatrix", label: "( )" },
	{ env: "bmatrix", label: "[ ]" },
	{ env: "Bmatrix", label: "{ }" },
	{ env: "vmatrix", label: "| |" }
]

interface AutocompletePosition {
	readonly left: number
	readonly top: number
	readonly width: number
}

interface AutocompletePopupState {
	readonly triggerKey: string
	readonly match: MathCompletionMatch
	readonly items: ReadonlyArray<StemMathCommand>
	readonly activeIndex: number
	readonly position: AutocompletePosition
}

type PendingInputGuardKind = "newline" | "space" | "shortcut-char"

interface PendingInputGuard {
	readonly kind: PendingInputGuardKind
	readonly expiresAt: number
}

interface AutocompleteKeyController {
	readonly isOpen: () => boolean
	readonly move: (delta: number) => void
	readonly acceptActive: (guardKind?: PendingInputGuardKind) => boolean
	readonly acceptAt: (
		index: number,
		guardKind?: PendingInputGuardKind
	) => boolean
	readonly dismiss: () => void
}

function matchesBeforeInputGuard(
	guard: PendingInputGuard,
	event: InputEvent
): boolean {
	if (guard.kind === "newline") {
		return (
			event.inputType === "insertParagraph" ||
			event.inputType === "insertLineBreak" ||
			(event.inputType === "insertText" &&
				(event.data === "\n" || event.data === "\r" || event.data === ""))
		)
	}
	if (guard.kind === "space") {
		return event.inputType === "insertText" && event.data === " "
	}
	return (
		event.inputType === "insertText" &&
		event.data !== null &&
		event.data.length > 0 &&
		event.data.length <= 2 &&
		!/^[a-zA-Z0-9]$/.test(event.data)
	)
}

function matchesLeakedTextGuard(
	guard: PendingInputGuard,
	text: string
): boolean {
	if (guard.kind === "newline") {
		return text === "\n" || text === "\r" || text === "\r\n"
	}
	if (guard.kind === "space") {
		return text === " "
	}
	return text.length > 0 && text.length <= 2 && !/^[a-zA-Z0-9]$/.test(text)
}

function isSameMatrixContext(
	a: ActiveMatrixContext | null,
	b: ActiveMatrixContext | null
): boolean {
	if (a === b) {
		return true
	}
	if (a === null || b === null) {
		return false
	}
	return (
		a.env === b.env &&
		a.from === b.from &&
		a.to === b.to &&
		a.rowCount === b.rowCount &&
		a.colCount === b.colCount &&
		a.cursorRow === b.cursorRow &&
		a.cursorCol === b.cursorCol
	)
}

function isStemMathCategory(value: string): value is StemMathCategory {
	return STEM_MATH_CATEGORY_ORDER.some((category) => category === value)
}

function getSnippetTitle(
	snippet: StemMarkdownSnippet,
	locale: StemLocale
): string {
	return snippet.title[locale]
}

function resolvePortalElement(
	container: PortalContainer | undefined
): HTMLElement | null {
	if (container === null || container === undefined) {
		return null
	}
	if (container instanceof HTMLElement) {
		return container
	}
	return container.current
}

function getTriggerKey(match: MathCompletionMatch): string {
	return `${match.kind}:${match.replaceFrom}:${match.replaceTo}:${match.query}:${match.operator ?? ""}`
}

function computePopupPosition(
	view: EditorView,
	headPos: number,
	itemCount: number
): AutocompletePosition {
	const viewportWidth =
		globalThis.window !== undefined && globalThis.window.innerWidth > 0
			? globalThis.window.innerWidth
			: 1024
	const viewportHeight =
		globalThis.window !== undefined && globalThis.window.innerHeight > 0
			? globalThis.window.innerHeight
			: 768
	const width = Math.min(340, Math.max(220, viewportWidth - 16))
	const estimatedHeight = Math.min(itemCount, 8) * 46 + 12

	const coords = view.coordsAtPos(headPos)
	const fallbackRect = view.dom.getBoundingClientRect()
	const anchorLeft = coords?.left ?? fallbackRect.left + 12
	const anchorBottom = coords?.bottom ?? fallbackRect.top + 36
	const anchorTop = coords?.top ?? fallbackRect.top + 12

	const left = Math.max(8, Math.min(anchorLeft, viewportWidth - width - 8))
	const spaceBelow = viewportHeight - anchorBottom
	const shouldFlipAbove =
		spaceBelow < estimatedHeight + 12 && anchorTop > estimatedHeight + 12
	const rawTop = shouldFlipAbove
		? anchorTop - estimatedHeight - 6
		: anchorBottom + 6
	const top = Math.max(
		8,
		Math.min(rawTop, Math.max(8, viewportHeight - estimatedHeight - 8))
	)

	return { left, top, width }
}

function DashedSlot({ tiny = false }: { readonly tiny?: boolean }) {
	return (
		<span
			aria-hidden="true"
			className={
				tiny
					? "inline-block h-1.5 w-1.5 rounded-[1px] border border-dashed border-muted-foreground/80 align-middle"
					: "inline-block h-2.5 w-2.5 rounded-[2px] border border-dashed border-muted-foreground/80 align-middle"
			}
		/>
	)
}

function StemMathPreviewGlyph({
	command
}: {
	readonly command: StemMathCommand
}) {
	if (command.previewKind === "fraction-over") {
		if (
			command.id === "diff" ||
			command.id === "ddx" ||
			command.id === "partial"
		) {
			const parts = command.previewGlyph.split("/")
			return (
				<span
					data-slot="stem-math-preview-glyph"
					className="inline-flex flex-col items-center leading-none text-[10px] font-medium"
				>
					<span className="border-b border-current px-0.5 pb-px">
						{parts[0] ?? "d"}
					</span>
					<span className="px-0.5 pt-px">{parts[1] ?? "dx"}</span>
				</span>
			)
		}
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex flex-col items-center gap-0.5 leading-none"
			>
				<DashedSlot tiny={true} />
				<span className="block h-px w-4 bg-foreground/80" />
				<DashedSlot tiny={true} />
			</span>
		)
	}

	if (command.previewKind === "superscript") {
		const isGeneric = command.id === "exponent"
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-baseline gap-0.5 font-serif text-xs leading-none"
			>
				<DashedSlot />
				<sup className="text-[9px] font-semibold leading-none">
					{isGeneric ? <DashedSlot tiny={true} /> : command.previewGlyph}
				</sup>
			</span>
		)
	}

	if (command.previewKind === "subscript") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-baseline gap-0.5 leading-none"
			>
				<DashedSlot />
				<sub className="leading-none">
					<DashedSlot tiny={true} />
				</sub>
			</span>
		)
	}

	if (command.previewKind === "big-op-limits") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-center gap-0.5 leading-none"
			>
				<span className="inline-flex flex-col items-center leading-none">
					<DashedSlot tiny={true} />
					<span
						className={
							command.id === "lim"
								? "font-sans text-[10px] font-semibold leading-tight"
								: "font-serif text-sm leading-none"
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

	if (command.previewKind === "big-op-simple") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-center gap-0.5 font-serif text-sm leading-none"
			>
				<span>{command.previewGlyph}</span>
				<DashedSlot tiny={true} />
			</span>
		)
	}

	if (command.previewKind === "sqrt" || command.previewKind === "nthroot") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-baseline leading-none text-xs"
			>
				{command.previewKind === "nthroot" ? (
					<sup className="-mr-0.5 text-[8px] leading-none">n</sup>
				) : null}
				<span>√</span>
				<span className="border-t border-current px-0.5 pt-px">
					<DashedSlot tiny={true} />
				</span>
			</span>
		)
	}

	if (
		command.previewKind === "matrix-2x2" ||
		command.previewKind === "bmatrix-2x2"
	) {
		const isSquare = command.previewKind === "bmatrix-2x2"
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-center gap-0.5 leading-none text-xs"
			>
				<span>{isSquare ? "[" : "("}</span>
				<span className="inline-grid grid-cols-2 gap-0.5">
					<DashedSlot tiny={true} />
					<DashedSlot tiny={true} />
					<DashedSlot tiny={true} />
					<DashedSlot tiny={true} />
				</span>
				<span>{isSquare ? "]" : ")"}</span>
			</span>
		)
	}

	if (command.previewKind === "vec-row" || command.previewKind === "vec-col") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-center gap-0.5 leading-none text-xs"
			>
				<span>(</span>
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
				<span>)</span>
			</span>
		)
	}

	if (command.previewKind === "cases") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-center gap-0.5 leading-none text-xs"
			>
				<span>{"{"}</span>
				<span className="inline-flex flex-col gap-0.5">
					<DashedSlot tiny={true} />
					<DashedSlot tiny={true} />
				</span>
			</span>
		)
	}

	if (command.previewKind === "binomial") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-center gap-0.5 leading-none text-xs"
			>
				<span>(</span>
				<span className="inline-flex flex-col gap-0.5">
					<DashedSlot tiny={true} />
					<DashedSlot tiny={true} />
				</span>
				<span>)</span>
			</span>
		)
	}

	if (command.previewKind === "vec") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex flex-col items-center leading-none"
			>
				<span className="text-[9px] leading-none">→</span>
				<DashedSlot tiny={true} />
			</span>
		)
	}

	if (command.previewKind === "abs") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-center gap-0.5 text-xs leading-none"
			>
				<span>|</span>
				<DashedSlot tiny={true} />
				<span>|</span>
			</span>
		)
	}

	if (command.previewKind === "fn-arg") {
		return (
			<span
				data-slot="stem-math-preview-glyph"
				className="inline-flex items-center gap-0.5 font-sans text-[11px] font-medium leading-none"
			>
				<span>{command.previewGlyph}(</span>
				<DashedSlot tiny={true} />
				<span>)</span>
			</span>
		)
	}

	return (
		<span
			data-slot="stem-math-preview-glyph"
			className="font-mono text-xs font-semibold leading-none"
		>
			{command.previewGlyph}
		</span>
	)
}

function buildAutocompleteKeymap(
	controllerRef: { current: AutocompleteKeyController }
): ReadonlyArray<KeyBinding> {
	const bindings: Array<KeyBinding> = [
		{
			key: "ArrowDown",
			run: () => {
				if (!controllerRef.current.isOpen()) {
					return false
				}
				controllerRef.current.move(1)
				return true
			}
		},
		{
			key: "ArrowUp",
			run: () => {
				if (!controllerRef.current.isOpen()) {
					return false
				}
				controllerRef.current.move(-1)
				return true
			}
		},
		{
			key: "Enter",
			run: () => controllerRef.current.acceptActive("newline")
		},
		{
			key: "Tab",
			run: () => controllerRef.current.acceptActive()
		},
		{
			key: "Escape",
			run: () => {
				if (!controllerRef.current.isOpen()) {
					return false
				}
				controllerRef.current.dismiss()
				return true
			}
		}
	]

	for (let slotNum = 2; slotNum <= 6; slotNum += 1) {
		const idx = slotNum - 1
		bindings.push({
			key: `Alt-${slotNum}`,
			run: () => controllerRef.current.acceptAt(idx, "shortcut-char")
		})
		bindings.push({
			key: `Mod-${slotNum}`,
			run: () => controllerRef.current.acceptAt(idx)
		})
	}

	return bindings
}

export function StemMarkdownEditor({
	docId,
	value,
	onChange,
	onBlur,
	placeholder,
	locale = "vi",
	readOnly = false,
	className,
	ariaLabel
}: StemMarkdownEditorProps) {
	const copy = EDITOR_COPY[locale]
	const categoryLabels = STEM_MATH_CATEGORY_LABELS[locale]
	const resolvedPlaceholder = placeholder ?? copy.defaultPlaceholder
	const resolvedAriaLabel = ariaLabel ?? copy.editorAriaLabel
	const portalContainer = usePortalContainer()
	const autocompleteBaseId = useId()
	const listboxId = `${autocompleteBaseId}-listbox`

	const [isEditorMounted, setIsEditorMounted] = useState(false)
	const [isFormulaPaletteOpen, setIsFormulaPaletteOpen] = useState(false)
	const [paletteCategory, setPaletteCategory] =
		useState<StemMathCategory>("calculus")
	const [activeMatrix, setActiveMatrix] = useState<ActiveMatrixContext | null>(
		null
	)
	const [autocomplete, setAutocomplete] =
		useState<AutocompletePopupState | null>(null)
	const [toolbarScrollState, setToolbarScrollState] = useState<{
		readonly canScrollLeft: boolean
		readonly canScrollRight: boolean
	}>({ canScrollLeft: false, canScrollRight: false })

	const mountRef = useRef<HTMLDivElement | null>(null)
	const toolbarScrollRef = useRef<HTMLDivElement | null>(null)
	const paletteTriggerRef = useRef<HTMLButtonElement | null>(null)
	const viewRef = useRef<EditorView | null>(null)
	const onChangeRef = useRef(onChange)
	const onBlurRef = useRef(onBlur)
	const lastEmittedRef = useRef(value)
	const suppressChangeRef = useRef(false)
	const mountedDocIdRef = useRef<string | null>(null)
	const dismissedTriggerKeyRef = useRef<string | null>(null)
	const suppressImmediateRetriggerRef = useRef(false)
	const autocompleteStateRef = useRef<AutocompletePopupState | null>(null)
	const pendingInputGuardRef = useRef<PendingInputGuard | null>(null)

	onChangeRef.current = onChange
	onBlurRef.current = onBlur
	autocompleteStateRef.current = autocomplete

	const armInputGuard = (kind: PendingInputGuardKind) => {
		pendingInputGuardRef.current = {
			kind,
			expiresAt: Date.now() + 120
		}
	}

	const syncEditorContext = (view: EditorView) => {
		if (readOnly) {
			setActiveMatrix(null)
			setAutocomplete(null)
			return
		}
		const doc = view.state.doc.toString()
		const mainRange = view.state.selection.main
		const { activeMatrix: nextMatrix, completionMatch: match } =
			analyzeEditorCursorContext(doc, mainRange.head, !mainRange.empty)
		setActiveMatrix((prev) =>
			isSameMatrixContext(prev, nextMatrix) ? prev : nextMatrix
		)

		if (match === null) {
			suppressImmediateRetriggerRef.current = false
			dismissedTriggerKeyRef.current = null
			setAutocomplete(null)
			return
		}
		const triggerKey = getTriggerKey(match)
		if (suppressImmediateRetriggerRef.current) {
			suppressImmediateRetriggerRef.current = false
			dismissedTriggerKeyRef.current = triggerKey
			setAutocomplete(null)
			return
		}
		if (triggerKey === dismissedTriggerKeyRef.current) {
			setAutocomplete(null)
			return
		}
		dismissedTriggerKeyRef.current = null
		const items = filterStemMathCommands(match, 8)
		if (items.length === 0) {
			setAutocomplete(null)
			return
		}
		const position = computePopupPosition(view, mainRange.head, items.length)
		setAutocomplete((prev) => {
			// Reset to the top-ranked match whenever the typed trigger or query changes.
			const preserveIndex = prev !== null && prev.triggerKey === triggerKey
			const nextIndex = preserveIndex
				? Math.min(prev.activeIndex, items.length - 1)
				: 0
			return {
				triggerKey,
				match,
				items,
				activeIndex: nextIndex,
				position
			}
		})
	}

	const acceptAutocompleteCommand = (
		command: StemMathCommand,
		match: MathCompletionMatch,
		guardKind?: PendingInputGuardKind
	) => {
		const view = viewRef.current
		if (view === null || readOnly) {
			return
		}
		if (guardKind !== undefined) {
			armInputGuard(guardKind)
		}
		dismissedTriggerKeyRef.current = null
		setAutocomplete(null)
		// Prevent a just-accepted 0-slot command (e.g. \infty) from re-opening its own popup.
		suppressImmediateRetriggerRef.current = true
		try {
			insertStemMathCommand(view, command, match)
		} finally {
			suppressImmediateRetriggerRef.current = false
		}
	}

	const autocompleteKeyControllerRef = useRef<AutocompleteKeyController>({
		isOpen: () => false,
		move: () => {},
		acceptActive: () => false,
		acceptAt: () => false,
		dismiss: () => {}
	})

	autocompleteKeyControllerRef.current = {
		isOpen: () => autocompleteStateRef.current !== null,
		move: (delta) => {
			setAutocomplete((prev) => {
				if (prev === null || prev.items.length === 0) {
					return prev
				}
				const count = prev.items.length
				const nextIndex = (((prev.activeIndex + delta) % count) + count) % count
				return { ...prev, activeIndex: nextIndex }
			})
		},
		acceptActive: (guardKind) => {
			const current = autocompleteStateRef.current
			if (current === null) {
				return false
			}
			const picked = current.items[current.activeIndex]
			if (picked === undefined) {
				return false
			}
			acceptAutocompleteCommand(picked, current.match, guardKind)
			return true
		},
		acceptAt: (index, guardKind) => {
			const current = autocompleteStateRef.current
			if (current === null) {
				return false
			}
			const picked = current.items[index]
			if (picked === undefined) {
				return false
			}
			acceptAutocompleteCommand(picked, current.match, guardKind)
			return true
		},
		dismiss: () => {
			const current = autocompleteStateRef.current
			if (current !== null) {
				dismissedTriggerKeyRef.current = current.triggerKey
			}
			setAutocomplete(null)
		}
	}

	const buildGuardedStemKeymap = (): ReadonlyArray<KeyBinding> =>
		stemMarkdownKeymap().map((binding) => {
			if (
				(binding.key === "Shift-Enter" || binding.key === "Shift-Space") &&
				binding.run !== undefined
			) {
				const originalRun = binding.run
				const guardKind: PendingInputGuardKind =
					binding.key === "Shift-Enter" ? "newline" : "space"
				return {
					...binding,
					run: (target) => {
						const handled = originalRun(target)
						if (handled) {
							armInputGuard(guardKind)
						}
						return handled
					}
				}
			}
			return binding
		})

	const buildState = (doc: string): EditorState =>
		EditorState.create({
			doc,
			extensions: [
				history(),
				drawSelection(),
				dropCursor(),
				highlightActiveLine(),
				bracketMatching(),
				EditorView.lineWrapping,
				markdown({
					base: markdownLanguage,
					extensions: GFM
				}),
				stemEditorTheme,
				stemHighlightStyle,
				stemLivePreview(),
				cmPlaceholder(resolvedPlaceholder),
				Prec.highest(
					keymap.of(buildAutocompleteKeymap(autocompleteKeyControllerRef))
				),
				Prec.high(keymap.of(buildGuardedStemKeymap())),
				keymap.of([...defaultKeymap, ...historyKeymap]),
				// Webviews and macOS Option+digit can still emit trailing beforeinput/DOM edits
				// after handled Enter/Shift+Enter/Shift+Space keydown; swallow that single edit.
				Prec.highest(
					EditorView.domEventHandlers({
						beforeinput: (event) => {
							const guard = pendingInputGuardRef.current
							if (guard === null) {
								return false
							}
							if (Date.now() > guard.expiresAt) {
								pendingInputGuardRef.current = null
								return false
							}
							if (matchesBeforeInputGuard(guard, event)) {
								pendingInputGuardRef.current = null
								event.preventDefault()
								return true
							}
							pendingInputGuardRef.current = null
							return false
						}
					})
				),
				EditorView.inputHandler.of((_view, _from, _to, text) => {
					const guard = pendingInputGuardRef.current
					if (guard === null) {
						return false
					}
					if (Date.now() > guard.expiresAt) {
						pendingInputGuardRef.current = null
						return false
					}
					if (matchesLeakedTextGuard(guard, text)) {
						pendingInputGuardRef.current = null
						return true
					}
					pendingInputGuardRef.current = null
					return false
				}),
				EditorView.editable.of(!readOnly),
				EditorState.readOnly.of(readOnly),
				EditorView.contentAttributes.of({
					"aria-label": resolvedAriaLabel,
					spellcheck: "false"
				}),
				EditorView.updateListener.of((update) => {
					if (update.docChanged && !suppressChangeRef.current) {
						const next = update.state.doc.toString()
						lastEmittedRef.current = next
						onChangeRef.current(next)
					}
					if (update.docChanged || update.selectionSet) {
						syncEditorContext(update.view)
					}
				}),
				EditorView.domEventHandlers({
					blur: () => {
						setAutocomplete(null)
						onBlurRef.current?.()
						return false
					}
				})
			]
		})

	useEffect(() => {
		const container = mountRef.current
		if (container === null) {
			return
		}
		lastEmittedRef.current = value
		mountedDocIdRef.current = docId
		dismissedTriggerKeyRef.current = null
		const view = new EditorView({
			state: buildState(value),
			parent: container
		})
		viewRef.current = view
		setIsEditorMounted(true)
		syncEditorContext(view)

		return () => {
			view.destroy()
			viewRef.current = null
			mountedDocIdRef.current = null
			setIsEditorMounted(false)
			setActiveMatrix(null)
			setAutocomplete(null)
		}
	}, [docId, readOnly, resolvedPlaceholder, resolvedAriaLabel])

	useEffect(() => {
		const view = viewRef.current
		if (view === null || mountedDocIdRef.current !== docId) {
			return
		}
		const currentDoc = view.state.doc.toString()
		if (
			value === currentDoc ||
			value === lastEmittedRef.current ||
			value.trim() === lastEmittedRef.current.trim()
		) {
			return
		}
		suppressChangeRef.current = true
		try {
			view.dispatch({
				changes: {
					from: 0,
					to: currentDoc.length,
					insert: value
				}
			})
			lastEmittedRef.current = value
		} finally {
			suppressChangeRef.current = false
		}
	}, [docId, value])

	useEffect(() => {
		const contentDom = viewRef.current?.contentDOM
		if (contentDom === undefined) {
			return
		}
		if (autocomplete === null) {
			contentDom.removeAttribute("aria-controls")
			contentDom.removeAttribute("aria-activedescendant")
			contentDom.removeAttribute("aria-expanded")
			return
		}
		const activeCmd = autocomplete.items[autocomplete.activeIndex]
		contentDom.setAttribute("aria-controls", listboxId)
		contentDom.setAttribute("aria-expanded", "true")
		if (activeCmd !== undefined) {
			contentDom.setAttribute(
				"aria-activedescendant",
				`${autocompleteBaseId}-opt-${activeCmd.id}`
			)
		} else {
			contentDom.removeAttribute("aria-activedescendant")
		}
	}, [autocomplete, autocompleteBaseId, listboxId])

	useEffect(() => {
		if (readOnly) {
			return
		}
		const track = toolbarScrollRef.current
		if (track === null) {
			return
		}
		const updateScrollAffordance = () => {
			const canScrollLeft = track.scrollLeft > 2
			const canScrollRight =
				track.scrollLeft + track.clientWidth < track.scrollWidth - 2
			setToolbarScrollState((prev) =>
				prev.canScrollLeft === canScrollLeft &&
				prev.canScrollRight === canScrollRight
					? prev
					: { canScrollLeft, canScrollRight }
			)
		}
		const handleFocusIn = (event: FocusEvent) => {
			if (event.target instanceof HTMLElement) {
				event.target.scrollIntoView?.({ block: "nearest", inline: "nearest" })
			}
		}
		updateScrollAffordance()
		track.addEventListener("scroll", updateScrollAffordance, { passive: true })
		track.addEventListener("focusin", handleFocusIn)
		let observer: ResizeObserver | null = null
		if (globalThis.ResizeObserver !== undefined) {
			observer = new globalThis.ResizeObserver(updateScrollAffordance)
			observer.observe(track)
		}
		globalThis.window?.addEventListener("resize", updateScrollAffordance)
		return () => {
			track.removeEventListener("scroll", updateScrollAffordance)
			track.removeEventListener("focusin", handleFocusIn)
			observer?.disconnect()
			globalThis.window?.removeEventListener("resize", updateScrollAffordance)
		}
	}, [readOnly, isEditorMounted])

	const handleSnippetClick = (snippet: StemMarkdownSnippet) => {
		const view = viewRef.current
		if (view === null || readOnly) {
			return
		}
		insertStemSnippet(view, snippet)
	}

	const handlePaletteInsert = (command: StemMathCommand) => {
		const view = viewRef.current
		if (view === null || readOnly) {
			return
		}
		setIsFormulaPaletteOpen(false)
		insertStemMathCommand(view, command)
	}

	const runMatrixAction = (
		transform: (
			ctx: ActiveMatrixContext
		) => ReturnType<typeof insertMatrixRowBelow>,
		focusEditor = true
	) => {
		const view = viewRef.current
		if (view === null || readOnly) {
			return
		}
		const liveCtx = parseMatrixAtCursor(
			view.state.doc.toString(),
			view.state.selection.main.head
		)
		if (liveCtx === null) {
			return
		}
		applyMatrixTransform(view, transform(liveCtx), focusEditor)
	}

	const paletteCommands = STEM_MATH_COMMANDS.filter(
		(cmd) =>
			cmd.category === paletteCategory && cmd.excludeFromPalette !== true
	)

	const autocompletePortalTarget = isEditorMounted
		? (resolvePortalElement(portalContainer) ??
			globalThis.document?.body ??
			null)
		: null

	return (
		<div
			data-slot="stem-markdown-editor"
			data-doc-id={docId}
			className={cn(
				"flex min-h-0 flex-1 flex-col overflow-hidden bg-background",
				className
			)}
		>
			{!readOnly ? (
				<div
					data-slot="stem-markdown-editor-toolbar"
					className="flex shrink-0 items-center gap-1.5 border-b border-border/80 bg-background px-4 pb-2 pt-1"
				>
					<UiToolbar.Root
						orientation="horizontal"
						aria-label={copy.toolbarAriaLabel}
						dataSlot="stem-markdown-editor-toolbar"
						className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5"
					>
						{toolbarScrollState.canScrollLeft ? (
							<button
								type="button"
								tabIndex={-1}
								data-slot="stem-toolbar-scroll-left"
								aria-label={copy.toolbarScrollLeft}
								onMouseDown={(event) => {
									event.preventDefault()
								}}
								onClick={() => {
									toolbarScrollRef.current?.scrollBy({
										left: -140,
										behavior: "smooth"
									})
								}}
								className="flex h-7 w-5 shrink-0 items-center justify-center rounded-sm border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
							>
								<ChevronLeft className="size-3.5" />
							</button>
						) : null}

						<div
							ref={toolbarScrollRef}
							className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
						>
							<ButtonGroup className="shrink-0">
								{STEM_MARKDOWN_SNIPPETS.map((snippet) => (
									<UiToolbar.Button
										key={snippet.id}
										dataSlot={`stem-snippet-${snippet.id}`}
										data-variant="outline"
										title={getSnippetTitle(snippet, locale)}
										onMouseDown={(event) => {
											event.preventDefault()
										}}
										onClick={() => handleSnippetClick(snippet)}
										className={cn(
											buttonVariants({ variant: "outline", size: "xs" }),
											"h-7 shrink-0 px-2 font-mono text-[11px] font-medium text-muted-foreground hover:not-disabled:bg-accent hover:not-disabled:text-foreground focus-visible:border-primary-border active:not-disabled:translate-y-0"
										)}
									>
										{snippet.label}
									</UiToolbar.Button>
								))}
							</ButtonGroup>
						</div>

						{toolbarScrollState.canScrollRight ? (
							<button
								type="button"
								tabIndex={-1}
								data-slot="stem-toolbar-scroll-right"
								aria-label={copy.toolbarScrollRight}
								onMouseDown={(event) => {
									event.preventDefault()
								}}
								onClick={() => {
									toolbarScrollRef.current?.scrollBy({
										left: 140,
										behavior: "smooth"
									})
								}}
								className="flex h-7 w-5 shrink-0 items-center justify-center rounded-sm border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
							>
								<ChevronRight className="size-3.5" />
							</button>
						) : null}

						<UiToolbar.Button
							ref={paletteTriggerRef}
							dataSlot="stem-formula-palette-trigger"
							data-variant="outline"
							aria-label={copy.formulasAriaLabel}
							aria-expanded={isFormulaPaletteOpen}
							aria-haspopup="dialog"
							onMouseDown={(event) => {
								event.preventDefault()
							}}
							onClick={() => setIsFormulaPaletteOpen((open) => !open)}
							className={cn(
								buttonVariants({ variant: "outline", size: "xs" }),
								"h-7 shrink-0 gap-1 border-primary-border/60 bg-primary/10 px-2 text-[11px] font-semibold text-foreground hover:not-disabled:bg-primary/15 active:not-disabled:translate-y-0"
							)}
						>
							<Plus className="size-3" />
							<span>{copy.formulasButton}</span>
						</UiToolbar.Button>
					</UiToolbar.Root>

					{isFormulaPaletteOpen ? (
						<Popover
							open={isFormulaPaletteOpen}
							onOpenChange={setIsFormulaPaletteOpen}
						>
							<PopoverPortal container={portalContainer ?? undefined}>
								<PopoverPositioner
									anchor={paletteTriggerRef.current}
									align="end"
									side="bottom"
									sideOffset={6}
								>
									<PopoverPopup
										data-slot="stem-formula-palette-popover"
										className="w-[min(340px,calc(100vw-16px))] p-0"
									>
										<UiSegmentedControl.Root
											aria-label={copy.formulasButton}
											dataControlId="stem-palette-categories"
											value={paletteCategory}
											onValueChange={(nextCategory) => {
												if (
													nextCategory !== null &&
													isStemMathCategory(nextCategory)
												) {
													setPaletteCategory(nextCategory)
												}
											}}
											className="flex flex-wrap gap-1 rounded-none border-0 border-b border-border bg-muted/30 p-2 shadow-none"
										>
											{STEM_MATH_CATEGORY_ORDER.map((category) => (
												<UiSegmentedControl.Item
													key={category}
													value={category}
													dataItemId={`stem-palette-category-${category}`}
													onMouseDown={(event) => {
														event.preventDefault()
													}}
													className="inline-flex items-center gap-1 rounded-sm border border-transparent px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-border hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border focus-visible:ring-offset-0 data-[checked]:border-primary-border data-[checked]:bg-primary/15 data-[checked]:font-semibold data-[checked]:text-foreground data-[checked]:hover:bg-primary/20"
												>
													<span
														aria-hidden="true"
														className={cn(
															"inline-block size-1.5 rounded-full",
															STEM_MATH_CATEGORY_ACCENT[category]
														)}
													/>
													<span>{categoryLabels[category]}</span>
												</UiSegmentedControl.Item>
											))}
										</UiSegmentedControl.Root>
										<div className="grid max-h-64 grid-cols-2 gap-1.5 overflow-y-auto p-2.5">
											{paletteCommands.map((cmd) => (
												<button
													key={cmd.id}
													type="button"
													data-slot={`stem-palette-cmd-${cmd.id}`}
													onMouseDown={(event) => {
														event.preventDefault()
													}}
													onClick={() => handlePaletteInsert(cmd)}
													className="flex min-w-0 items-center gap-2 rounded-sm border border-border/80 bg-background px-2 py-1.5 text-left transition-colors hover:border-primary-border hover:bg-primary/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
												>
													<span className="flex h-7 w-9 shrink-0 items-center justify-center rounded-sm bg-muted/50 text-foreground">
														<StemMathPreviewGlyph command={cmd} />
													</span>
													<span className="min-w-0 flex-1">
														<span className="block truncate text-[11px] font-medium text-foreground">
															{cmd.label[locale]}
														</span>
														<span className="block truncate font-mono text-[10px] text-muted-foreground">
															{cmd.signature}
														</span>
													</span>
												</button>
											))}
										</div>
									</PopoverPopup>
								</PopoverPositioner>
							</PopoverPortal>
						</Popover>
					) : null}
				</div>
			) : null}

			{!readOnly && activeMatrix !== null ? (
				<div
					data-slot="stem-matrix-controls"
					className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-muted/25 px-4 py-1.5 text-[11px]"
				>
					<div className="flex flex-wrap items-center gap-2">
						<div className="flex items-center gap-1">
							<span className="text-muted-foreground">{copy.matrixRows}</span>
							<button
								type="button"
								data-slot="matrix-remove-row"
								title={copy.matrixRemoveRowTitle}
								aria-label={copy.matrixRemoveRowTitle}
								disabled={activeMatrix.rowCount <= 1}
								onMouseDown={(event) => {
									event.preventDefault()
								}}
								onClick={() => runMatrixAction(removeMatrixLastRow)}
								className="flex size-5 items-center justify-center rounded-sm border border-border bg-background text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border disabled:opacity-40"
							>
								<Minus className="size-3" />
							</button>
							<span className="min-w-4 text-center font-mono font-semibold tabular-nums text-foreground">
								{activeMatrix.rowCount}
							</span>
							<button
								type="button"
								data-slot="matrix-add-row"
								title={copy.matrixAddRowTitle}
								aria-label={copy.matrixAddRowTitle}
								onMouseDown={(event) => {
									event.preventDefault()
								}}
								onClick={() => runMatrixAction(insertMatrixRowBelow)}
								className="flex size-5 items-center justify-center rounded-sm border border-border bg-background text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
							>
								<Plus className="size-3" />
							</button>
						</div>

						<div className="flex items-center gap-1">
							<span className="text-muted-foreground">{copy.matrixCols}</span>
							<button
								type="button"
								data-slot="matrix-remove-col"
								title={copy.matrixRemoveColTitle}
								aria-label={copy.matrixRemoveColTitle}
								disabled={activeMatrix.colCount <= 1}
								onMouseDown={(event) => {
									event.preventDefault()
								}}
								onClick={() => runMatrixAction(removeMatrixLastColumn)}
								className="flex size-5 items-center justify-center rounded-sm border border-border bg-background text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border disabled:opacity-40"
							>
								<Minus className="size-3" />
							</button>
							<span className="min-w-4 text-center font-mono font-semibold tabular-nums text-foreground">
								{activeMatrix.colCount}
							</span>
							<button
								type="button"
								data-slot="matrix-add-col"
								title={copy.matrixAddColTitle}
								aria-label={copy.matrixAddColTitle}
								onMouseDown={(event) => {
									event.preventDefault()
								}}
								onClick={() => runMatrixAction(insertMatrixColumnRight)}
								className="flex size-5 items-center justify-center rounded-sm border border-border bg-background text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
							>
								<Plus className="size-3" />
							</button>
						</div>
					</div>

					<div className="flex flex-wrap items-center gap-1.5">
						<button
							type="button"
							data-slot="matrix-transpose"
							title={copy.matrixTranspose}
							aria-label={copy.matrixTranspose}
							onMouseDown={(event) => {
								event.preventDefault()
							}}
							onClick={() => runMatrixAction(transposeMatrix)}
							className="flex h-5 items-center gap-1 rounded-sm border border-border bg-background px-1.5 font-mono text-[10px] font-medium text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
						>
							<ArrowLeftRight className="size-2.5" />
							<span>Aᵀ</span>
						</button>

						<UiSegmentedControl.Root
							aria-label={copy.matrixBracketPrefix}
							dataControlId="stem-matrix-brackets"
							value={activeMatrix.env}
							onValueChange={(nextEnv) => {
								if (nextEnv !== null && isMatrixBracketEnv(nextEnv)) {
									runMatrixAction(
										(ctx) => setMatrixBracketStyle(ctx, nextEnv),
										false
									)
								}
							}}
							className="border border-border bg-background p-0.5 shadow-none"
						>
							{MATRIX_BRACKET_OPTIONS.map((option) => (
								<UiSegmentedControl.Item
									key={option.env}
									value={option.env}
									dataItemId={`matrix-bracket-${option.env}`}
									aria-label={`${copy.matrixBracketPrefix} ${option.label}`}
									onMouseDown={(event) => {
										event.preventDefault()
									}}
									className="h-5 px-1.5 py-0 font-mono text-[10px] font-medium text-muted-foreground hover:text-foreground data-[checked]:bg-primary/15 data-[checked]:font-semibold data-[checked]:text-foreground data-[checked]:hover:bg-primary/20"
								>
									{option.label}
								</UiSegmentedControl.Item>
							))}
						</UiSegmentedControl.Root>
					</div>
				</div>
			) : null}

			{!isEditorMounted ? (
				<pre
					data-slot="stem-markdown-editor-ssr-fallback"
					aria-label={resolvedAriaLabel}
					className={cn(
						"m-0 flex-1 overflow-auto px-5 py-4 font-sans text-sm leading-relaxed whitespace-pre-wrap",
						value.length > 0 ? "text-foreground" : "text-muted-foreground"
					)}
				>
					{value.length > 0 ? value : resolvedPlaceholder}
				</pre>
			) : null}

			<div
				ref={mountRef}
				data-slot="stem-markdown-editor-surface"
				data-has-value={value.length > 0 ? "true" : "false"}
				className={cn(
					"min-h-0 flex-1 overflow-hidden",
					!isEditorMounted && "hidden"
				)}
			/>

			{!readOnly ? (
				<div
					data-slot="stem-editor-shortcut-hint"
					className="min-w-0 shrink-0 truncate border-t border-border/60 bg-muted/20 px-4 py-1 text-[11px] text-muted-foreground"
				>
					{copy.shortcutHint}
				</div>
			) : null}

			{autocomplete !== null && autocompletePortalTarget !== null
				? createPortal(
						<div
							id={listboxId}
							data-slot="stem-math-autocomplete-popup"
							role="listbox"
							aria-label={copy.autocompleteAriaLabel}
							style={{
								position: "fixed",
								left: `${autocomplete.position.left}px`,
								top: `${autocomplete.position.top}px`,
								width: `${autocomplete.position.width}px`
							}}
							className="z-[130] max-h-72 overflow-y-auto rounded border-2 border-border bg-popover p-1 text-popover-foreground elevate"
						>
							{autocomplete.items.map((cmd, index) => {
								const isActive = index === autocomplete.activeIndex
								const shortcutLabel = isActive
									? "Enter"
									: index >= 1 && index <= 5
										? `Alt+${index + 1}`
										: null
								return (
									<div
										key={cmd.id}
										id={`${autocompleteBaseId}-opt-${cmd.id}`}
										role="option"
										tabIndex={-1}
										aria-selected={isActive}
										data-slot="stem-math-autocomplete-item"
										data-command-id={cmd.id}
										onMouseMove={() => {
											setAutocomplete((prev) =>
												prev !== null && prev.activeIndex !== index
													? { ...prev, activeIndex: index }
													: prev
											)
										}}
										onMouseDown={(event) => {
											event.preventDefault()
										}}
										onClick={() =>
											acceptAutocompleteCommand(cmd, autocomplete.match)
										}
										className={cn(
											"flex w-full min-w-0 cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-left transition-colors",
											isActive
												? "bg-primary/15 text-foreground"
												: "text-popover-foreground hover:bg-muted/60"
										)}
									>
										<span className="flex h-7 w-11 shrink-0 items-center justify-center rounded-sm border border-border/60 bg-background text-foreground">
											<StemMathPreviewGlyph command={cmd} />
										</span>
										<span className="min-w-0 flex-1">
											<span className="flex min-w-0 items-center gap-1.5 text-xs leading-tight">
												<span
													aria-hidden="true"
													className={cn(
														"inline-block size-1.5 shrink-0 rounded-full",
														STEM_MATH_CATEGORY_ACCENT[cmd.category]
													)}
												/>
												<span className="truncate font-medium text-foreground">
													{cmd.label[locale]}
												</span>
												<span className="shrink-0 text-[10px] text-muted-foreground">
													· {categoryLabels[cmd.category]}
												</span>
											</span>
											<span
												data-slot="stem-math-autocomplete-signature"
												className="mt-0.5 block truncate font-mono text-[10px] text-muted-foreground"
											>
												{cmd.signature}
											</span>
										</span>
										{shortcutLabel !== null ? (
											<Kbd
												variant="outline"
												size="sm"
												className={cn(
													"h-5 shrink-0 border px-1.5 font-mono text-[10px] shadow-none",
													isActive
														? "border-primary-border/70 bg-background font-semibold text-foreground"
														: "border-border bg-muted/40 font-medium text-muted-foreground"
												)}
											>
												{shortcutLabel}
											</Kbd>
										) : null}
									</div>
								)
							})}
						</div>,
						autocompletePortalTarget
					)
				: null}
		</div>
	)
}
