import {
	decodeStemBlockFence,
	formatGeometrySpecToDsl,
	GeometryBlockSpec,
	type LinkPreviewMetadata,
	validatePublicLinkPreviewUrl
} from "@ahademy/domain"
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands"
import { markdown, markdownLanguage } from "@codemirror/lang-markdown"
import { bracketMatching } from "@codemirror/language"
import { EditorSelection, EditorState, Prec } from "@codemirror/state"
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
import { Effect, Exit, Option, Schema } from "effect"
import {
	AlertTriangle,
	ArrowLeftRight,
	ChevronDown,
	Columns2,
	Eye,
	Minus,
	PenLine,
	Plus,
	Shapes,
	Sparkles
} from "lucide-react"
import {
	lazy,
	memo,
	type ReactNode,
	type RefObject,
	Suspense,
	useCallback,
	useDeferredValue,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState
} from "react"
import {
	DEFAULT_GEOMETRY_BUILDER_COPY,
	type GeometryBuilderCopy
} from "../lib/geometry-builder-copy"
import { ErrorBoundary } from "../components/error-boundary"
import { Kbd } from "../components/kbd"
import { Popover, PopoverPopup, PopoverPortal, PopoverPositioner } from "../components/popover"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../components/resizable"
import {
	type EditorOverlayPosition,
	UiEditorCommandMenu,
	type UiEditorCommandItem,
	UiEditorTriggerListbox,
	UiMathPalette,
	type UiMathPaletteItem
} from "../components/ui-editor-overlays"
import { UiSegmentedControl } from "../components/ui-segmented-control"
import { UiToolbar } from "../components/ui-toolbar"
import { scoreEditorSearchCandidate } from "../lib/editor-search"
import { usePortalContainer } from "../lib/portal-provider"
import {
	getRecentFormulaIds,
	recordRecentFormulaId,
	resetRecentFormulaIds
} from "../lib/recent-formulas"
import { cn } from "../lib/utils"
import { ComarkMarkdownRenderer } from "./ComarkMarkdownRenderer"
import {
	type BlockActionMenuRequest,
	computeBlockMenuRequestAtCursor,
	duplicateActiveMarkdownBlock,
	type LinkPreviewPopoverRequest,
	moveActiveMarkdownBlock,
	type PastedLinkOffer,
	resolveSlashBlockLabel,
	resolveStemEditorBlockCopy,
	StemBlockActionMenu,
	StemEditorBlockGutter,
	type StemEditorBlockCopy,
	StemLinkPreviewInsertPopover,
	StemPasteLinkBanner,
	toSimpleScreenRect
} from "./StemEditorBlockLayer"
import { renderFormattedLatexNodes, StemMarkdownRenderer } from "./StemMarkdownRenderer"
import { extractStandaloneHttpsUrl, findBlockAtPos } from "./stem-block-model"
import {
	StemContextActionGlyph,
	StemMathPreviewGlyph,
	StemRadicalSvg
} from "./stem-math-preview-glyph"
import { stemEditorTheme, stemHighlightStyle } from "./stem-editor-theme"
import { isCursorInsideMultilineStemBlock } from "./stem-block-cursor"
import {
	applyMatrixTransform,
	applyStemContextTransform,
	createCorcaMathInputHandler,
	getCachedDocAnalysis,
	getCachedMarkdownBlocks,
	handleEnterInInlineMathTabstop,
	insertStemMathCommand,
	insertStemSnippet,
	PRIMARY_STEM_MARKDOWN_SNIPPETS,
	type StemMarkdownSnippet,
	stemLivePreview,
	stemMarkdownKeymap
} from "./stem-live-preview"
import {
	filterStemMathCommands,
	getStemMathCommandById,
	type MathCompletionMatch,
	STEM_EDITOR_CONTEXT_ACTIONS,
	STEM_MATH_CATEGORY_ACCENT,
	STEM_MATH_CATEGORY_LABELS,
	STEM_MATH_CATEGORY_ORDER,
	STEM_MATH_COMMANDS,
	type StemEditorContextActionId,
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
	type StemEditorDiagnostic,
	transposeMatrix
} from "./stem-math-context"

export type StemEditorVariant = "inline" | "composer" | "document"

const loadGeometryBuilderDialog = () =>
	import("../components/ui-geometry-builder").then((mod) => ({
		default: mod.GeometryBuilderDialog
	}))

const LazyGeometryBuilderDialog = lazy(loadGeometryBuilderDialog)

const preloadGeometryBuilderDialog = () => {
	void loadGeometryBuilderDialog()
}

export interface StemEditorMentionItem {
	readonly id: string
	readonly label: string
	readonly insertText: string
	readonly description?: string | undefined
	readonly badge?: string | undefined
	readonly keywords?: ReadonlyArray<string> | undefined
}

export interface StemMarkdownEditorProps {
	readonly docId: string
	readonly value: string
	readonly onChange: (nextValue: string) => void
	readonly onBlur?: (() => void) | undefined
	readonly onSubmit?: (() => void) | undefined
	readonly submitOnEnter?: boolean | undefined
	readonly placeholder?: string | undefined
	readonly locale?: StemLocale | undefined
	readonly readOnly?: boolean | undefined
	readonly variant?: StemEditorVariant | undefined
	readonly embedded?: boolean | undefined
	readonly enableSlashBlocks?: boolean | undefined
	readonly enableSplitPreview?: boolean | undefined
	readonly defaultSplitPreview?: boolean | undefined
	readonly previewMode?: "stem" | "comark" | undefined
	readonly mentionItems?: ReadonlyArray<StemEditorMentionItem> | undefined
	readonly onMentionSelect?: ((item: StemEditorMentionItem) => void) | undefined
	readonly footerExtra?: ReactNode | undefined
	readonly autoFocus?: boolean | undefined
	readonly className?: string | undefined
	readonly surfaceClassName?: string | undefined
	readonly ariaLabel?: string | undefined
	readonly paletteClearSearchAriaLabel?: string | undefined
	readonly blockCopy?: Partial<StemEditorBlockCopy> | undefined
	readonly geometryCopy?: GeometryBuilderCopy | undefined
	readonly onGenerateGeometryFromPrompt?:
		| ((prompt: string, currentSpec: GeometryBlockSpec) => Promise<GeometryBlockSpec>)
		| undefined
	readonly onUnfurlLinkPreview?: ((url: string) => Promise<LinkPreviewMetadata | null>) | undefined
}

export type { StemEditorBlockCopy }

interface EditorLocaleCopy {
	readonly defaultPlaceholder: string
	readonly inlinePlaceholder: string
	readonly composerPlaceholder: string
	readonly editorAriaLabel: string
	readonly toolbarAriaLabel: string
	readonly formulasButton: string
	readonly formulasAriaLabel: string
	readonly paletteSearchPlaceholder: string
	readonly paletteSearchAriaLabel: string
	readonly paletteRecentLabel: string
	readonly paletteEmptyLabel: string
	readonly contextMenuAriaLabel: string
	readonly contextMenuPlaceholder: string
	readonly contextMenuEmpty: string
	readonly contextMenuButtonTitle: string
	readonly autocompleteAriaLabel: string
	readonly mentionAriaLabel: string
	readonly shortcutHint: string
	readonly livePreviewLabel: string
	readonly writeTab: string
	readonly previewTab: string
	readonly splitPreviewLabel: string
	readonly previewEmptyLabel: string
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
			"Viết ghi chú Markdown, gõ / chèn khối STEM, tên hàm (sin, int, frac...) hoặc \\...",
		inlinePlaceholder: "Nhập biểu thức hoặc công thức $...$ (nhấn fx để chọn nhanh)",
		composerPlaceholder: "Viết nội dung, gõ $x^2$, \\frac, / để chèn khối STEM...",
		editorAriaLabel: "Trình soạn thảo ghi chú Markdown và công thức STEM",
		toolbarAriaLabel: "Chèn nhanh công thức toán và STEM",
		formulasButton: "Công thức",
		formulasAriaLabel: "Mở bảng chọn công thức STEM theo chuyên đề",
		paletteSearchPlaceholder: "Tìm nhanh công thức (VD: phân số, tích phân, bảng biến thiên)...",
		paletteSearchAriaLabel: "Tìm công thức toán và khối STEM",
		paletteRecentLabel: "Dùng gần đây",
		paletteEmptyLabel: "Không tìm thấy công thức phù hợp",
		contextMenuAriaLabel: "Lệnh biến đổi công thức và khối",
		contextMenuPlaceholder: "Tìm lệnh biến đổi (đóng khung, rút gọn, lưu ý)...",
		contextMenuEmpty: "Không có lệnh phù hợp",
		contextMenuButtonTitle: "Biến đổi vùng chọn (Ctrl+Space)",
		autocompleteAriaLabel: "Gợi ý lệnh công thức toán học",
		mentionAriaLabel: "Gợi ý gắn thẻ",
		shortcutHint: "Gõ \\ công thức · / khối STEM · Ctrl+Space biến đổi · Alt+V √ · Tab chuyển ô",
		livePreviewLabel: "Xem trước công thức",
		writeTab: "Soạn thảo",
		previewTab: "Xem trước",
		splitPreviewLabel: "Chia đôi xem trước",
		previewEmptyLabel: "Chưa có nội dung để xem trước.",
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
			"Write Markdown notes, type / for STEM blocks, math words (sin, int, frac...), or \\...",
		inlinePlaceholder: "Enter expression or $...$ math (click fx to browse)",
		composerPlaceholder: "Write with $x^2$, \\frac, or / to insert STEM blocks...",
		editorAriaLabel: "STEM Markdown and math formula editor",
		toolbarAriaLabel: "Quick insert math and STEM snippets",
		formulasButton: "Formulas",
		formulasAriaLabel: "Open categorized STEM formula palette",
		paletteSearchPlaceholder: "Search formulas or blocks (e.g. fraction, integral, table)...",
		paletteSearchAriaLabel: "Search STEM formulas and blocks",
		paletteRecentLabel: "Recent",
		paletteEmptyLabel: "No matching formulas found",
		contextMenuAriaLabel: "Formula and block transform commands",
		contextMenuPlaceholder: "Search transform (boxed, cancel, trap alert)...",
		contextMenuEmpty: "No matching commands",
		contextMenuButtonTitle: "Transform selection (Ctrl+Space)",
		autocompleteAriaLabel: "Math command suggestions",
		mentionAriaLabel: "Mention suggestions",
		shortcutHint:
			"Type \\ formulas · / STEM blocks · Ctrl+Space transforms · Alt+V √ · Tab next slot",
		livePreviewLabel: "Formula preview",
		writeTab: "Write",
		previewTab: "Preview",
		splitPreviewLabel: "Split preview",
		previewEmptyLabel: "Nothing to preview yet.",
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
	readonly mentionItems: ReadonlyArray<StemEditorMentionItem>
	readonly activeIndex: number
	readonly position: AutocompletePosition
}

export { resetRecentFormulaIds }

function isContextActionId(value: string): value is StemEditorContextActionId {
	return STEM_EDITOR_CONTEXT_ACTIONS.some((action) => action.id === value)
}

type PendingInputGuardKind = "newline" | "space" | "shortcut-char"

interface PendingInputGuard {
	readonly kind: PendingInputGuardKind
	readonly expiresAt: number
}

interface AutocompleteKeyController {
	readonly isOpen: () => boolean
	readonly isMentionOpen: () => boolean
	readonly move: (delta: number) => void
	readonly acceptActive: (guardKind?: PendingInputGuardKind) => boolean
	readonly acceptAt: (index: number, guardKind?: PendingInputGuardKind) => boolean
	readonly dismiss: () => void
}

function matchesBeforeInputGuard(guard: PendingInputGuard, event: InputEvent): boolean {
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

function matchesLeakedTextGuard(guard: PendingInputGuard, text: string): boolean {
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

function getSnippetTitle(snippet: StemMarkdownSnippet, locale: StemLocale): string {
	return snippet.title[locale]
}

const DISPLAY_MATH_COMMAND = getStemMathCommandById("display-math")
const PRIMARY_MATH_SNIPPETS = PRIMARY_STEM_MARKDOWN_SNIPPETS.filter(
	(snippet) => snippet.toolbarGroup === "math"
)
const PRIMARY_CALCULUS_SNIPPETS = PRIMARY_STEM_MARKDOWN_SNIPPETS.filter(
	(snippet) => snippet.toolbarGroup !== "math"
)

function getTriggerKey(match: MathCompletionMatch): string {
	return `${match.kind}:${match.replaceFrom}:${match.replaceTo}:${match.query}:${match.operator ?? ""}`
}

function computePopupPosition(
	view: EditorView,
	headPos: number,
	_itemCount: number
): AutocompletePosition {
	const viewportWidth =
		globalThis.window !== undefined && globalThis.window.innerWidth > 0
			? globalThis.window.innerWidth
			: 1024
	const width = Math.min(420, Math.max(340, viewportWidth - 16))
	const coords = view.coordsAtPos(headPos)
	const fallbackRect = view.dom.getBoundingClientRect()
	const left = coords?.left ?? fallbackRect.left + 12
	const top = (coords?.bottom ?? fallbackRect.top + 36) + 6

	return { left, top, width }
}

function renderToolbarSnippetLabel(snippet: StemMarkdownSnippet) {
	if (snippet.id === "inline-math") {
		return (
			<span className="inline-flex items-baseline gap-px font-mono text-[10.5px] leading-none">
				<span className="text-muted-foreground/75">$</span>
				<span className="font-serif text-[13px] italic font-medium text-math-var">x</span>
				<span className="text-muted-foreground/75">$</span>
			</span>
		)
	}
	if (snippet.id === "frac") {
		return (
			<span className="inline-flex flex-col items-center font-serif text-[9px] italic leading-[0.92]">
				<span className="border-b border-current px-0.5 pb-px">a</span>
				<span className="px-0.5 pt-px">b</span>
			</span>
		)
	}
	if (snippet.id === "sqrt") {
		return (
			<span className="inline-flex items-stretch align-middle font-serif text-[13px] leading-[1.15] not-italic">
				<StemRadicalSvg className="min-w-[8px]" />
				<span className="inline-flex items-baseline border-t-[1.4px] border-math-command pt-[1px] pr-[3px] pl-[2px] italic leading-[1.1]">
					x
				</span>
			</span>
		)
	}
	if (snippet.id === "power") {
		return (
			<span className="inline-flex items-baseline font-serif text-[13px] leading-none">
				<span className="italic">x</span>
				<sup className="ml-px font-sans text-[8.5px] font-semibold">2</sup>
			</span>
		)
	}
	if (snippet.id === "integral") {
		return <span className="font-serif text-[14px] leading-none">∫</span>
	}
	if (snippet.id === "derivative") {
		return (
			<span className="inline-flex flex-col items-center font-serif text-[8.5px] leading-[0.92]">
				<span className="border-b border-current px-0.5 pb-px">d</span>
				<span className="px-0.5 pt-px italic">dx</span>
			</span>
		)
	}
	if (snippet.id === "matrix") {
		return (
			<span className="inline-flex items-center gap-0.5 font-mono text-[11px] leading-none">
				<span>[</span>
				<span className="inline-grid grid-cols-2 gap-0.5">
					<span className="size-1 rounded-full bg-current/70" />
					<span className="size-1 rounded-full bg-current/70" />
					<span className="size-1 rounded-full bg-current/70" />
					<span className="size-1 rounded-full bg-current/70" />
				</span>
				<span>]</span>
			</span>
		)
	}
	return <span className="font-mono text-[11px] font-medium leading-none">{snippet.label}</span>
}

function buildAutocompleteKeymap(controllerRef: {
	current: AutocompleteKeyController
}): ReadonlyArray<KeyBinding> {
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
			run: () => {
				if (controllerRef.current.isMentionOpen()) {
					return false
				}
				return controllerRef.current.acceptActive()
			}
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
			run: () =>
				controllerRef.current.isMentionOpen()
					? false
					: controllerRef.current.acceptAt(idx, "shortcut-char")
		})
		bindings.push({
			key: `Mod-${slotNum}`,
			run: () =>
				controllerRef.current.isMentionOpen() ? false : controllerRef.current.acceptAt(idx)
		})
	}

	return bindings
}

function resolveEditorPlaceholder(
	placeholder: string | undefined,
	variant: StemEditorVariant,
	copy: EditorLocaleCopy
): string {
	if (placeholder !== undefined) {
		return placeholder
	}
	if (variant === "inline") {
		return copy.inlinePlaceholder
	}
	if (variant === "composer") {
		return copy.composerPlaceholder
	}
	return copy.defaultPlaceholder
}

function filterMentionItems(
	pool: ReadonlyArray<StemEditorMentionItem>,
	query: string
): ReadonlyArray<StemEditorMentionItem> {
	const q = query.trim()
	if (q.length === 0) {
		return pool.slice(0, 8)
	}
	return pool
		.map((item) => ({
			item,
			score: scoreEditorSearchCandidate(
				{
					label: item.label,
					keywords: [
						item.id,
						item.insertText,
						...(item.description ? [item.description] : []),
						...(item.keywords ?? [])
					]
				},
				q
			)
		}))
		.filter((entry) => entry.score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, 8)
		.map((entry) => entry.item)
}

function resolveAutocompleteState(
	prev: AutocompletePopupState | null,
	view: EditorView,
	headPos: number,
	match: MathCompletionMatch,
	triggerKey: string,
	mentionPool: ReadonlyArray<StemEditorMentionItem>
): AutocompletePopupState | null {
	if (match.kind === "mention") {
		const filteredMentions = filterMentionItems(mentionPool, match.query)
		if (filteredMentions.length === 0) {
			return null
		}
		const position = computePopupPosition(view, headPos, filteredMentions.length)
		const preserveIndex = prev !== null && prev.triggerKey === triggerKey
		const nextIndex = preserveIndex ? Math.min(prev.activeIndex, filteredMentions.length - 1) : 0
		if (
			prev !== null &&
			prev.triggerKey === triggerKey &&
			prev.activeIndex === nextIndex &&
			prev.position.left === position.left &&
			prev.position.top === position.top &&
			prev.mentionItems.length === filteredMentions.length
		) {
			return prev
		}
		return {
			triggerKey,
			match,
			items: [],
			mentionItems: filteredMentions,
			activeIndex: nextIndex,
			position
		}
	}

	const items = filterStemMathCommands(match, 8)
	if (items.length === 0) {
		return null
	}
	const position = computePopupPosition(view, headPos, items.length)
	const preserveIndex = prev !== null && prev.triggerKey === triggerKey
	const nextIndex = preserveIndex ? Math.min(prev.activeIndex, items.length - 1) : 0
	if (
		prev !== null &&
		prev.triggerKey === triggerKey &&
		prev.activeIndex === nextIndex &&
		prev.position.left === position.left &&
		prev.position.top === position.top &&
		prev.items.length === items.length
	) {
		return prev
	}
	return {
		triggerKey,
		match,
		items,
		mentionItems: [],
		activeIndex: nextIndex,
		position
	}
}

function createAutocompleteKeyController(params: {
	readonly autocompleteStateRef: RefObject<AutocompletePopupState | null>
	readonly dismissedTriggerKeyRef: { current: string | null }
	readonly setAutocomplete: (
		updater:
			| AutocompletePopupState
			| null
			| ((prev: AutocompletePopupState | null) => AutocompletePopupState | null)
	) => void
	readonly onAcceptMention: (
		item: StemEditorMentionItem,
		match: MathCompletionMatch,
		guardKind?: PendingInputGuardKind
	) => void
	readonly onAcceptCommand: (
		command: StemMathCommand,
		match: MathCompletionMatch,
		guardKind?: PendingInputGuardKind
	) => void
}): AutocompleteKeyController {
	const acceptByIndex = (index: number | null, guardKind?: PendingInputGuardKind): boolean => {
		const current = params.autocompleteStateRef.current
		if (current === null) {
			return false
		}
		const targetIndex = index ?? current.activeIndex
		if (current.match.kind === "mention") {
			const pickedMention = current.mentionItems[targetIndex]
			if (pickedMention === undefined) {
				return false
			}
			params.onAcceptMention(pickedMention, current.match, guardKind)
			return true
		}
		const picked = current.items[targetIndex]
		if (picked === undefined) {
			return false
		}
		params.onAcceptCommand(picked, current.match, guardKind)
		return true
	}

	return {
		isOpen: () => params.autocompleteStateRef.current !== null,
		isMentionOpen: () => params.autocompleteStateRef.current?.match.kind === "mention",
		move: (delta) => {
			params.setAutocomplete((prev) => {
				if (prev === null) {
					return prev
				}
				const count = prev.match.kind === "mention" ? prev.mentionItems.length : prev.items.length
				if (count === 0) {
					return prev
				}
				const nextIndex = (((prev.activeIndex + delta) % count) + count) % count
				return { ...prev, activeIndex: nextIndex }
			})
		},
		acceptActive: (guardKind) => acceptByIndex(null, guardKind),
		acceptAt: (index, guardKind) => acceptByIndex(index, guardKind),
		dismiss: () => {
			const current = params.autocompleteStateRef.current
			if (current !== null) {
				params.dismissedTriggerKeyRef.current = current.triggerKey
			}
			params.setAutocomplete(null)
		}
	}
}

function buildGuardedStemKeymap(params: {
	readonly openContextMenuRef: RefObject<
		(view: EditorView, explicitPosition?: EditorOverlayPosition) => boolean
	>
	readonly openBlockMenuAtCursorRef: RefObject<(view: EditorView) => boolean>
	readonly onSubmitRef: RefObject<(() => void) | undefined>
	readonly autocompleteKeyControllerRef: RefObject<AutocompleteKeyController>
	readonly submitOnEnterRef: RefObject<boolean>
	readonly variantRef: RefObject<StemEditorVariant>
	readonly armInputGuard: (kind: PendingInputGuardKind) => void
}): ReadonlyArray<KeyBinding> {
	const extraBindings: Array<KeyBinding> = [
		{
			key: "Ctrl-Space",
			run: (target) => (target.state.readOnly ? false : params.openContextMenuRef.current(target))
		},
		{
			key: "Alt-Space",
			run: (target) => (target.state.readOnly ? false : params.openContextMenuRef.current(target))
		},
		{
			key: "Mod-/",
			run: (target) =>
				target.state.readOnly || params.variantRef.current === "inline"
					? false
					: params.openBlockMenuAtCursorRef.current(target)
		},
		{
			key: "Mod-d",
			run: (target) => {
				if (
					target.state.readOnly ||
					params.variantRef.current === "inline" ||
					params.autocompleteKeyControllerRef.current.isOpen()
				) {
					return false
				}
				return duplicateActiveMarkdownBlock(target)
			}
		},
		{
			key: "Alt-ArrowUp",
			run: (target) => {
				if (
					target.state.readOnly ||
					params.variantRef.current === "inline" ||
					params.autocompleteKeyControllerRef.current.isOpen()
				) {
					return false
				}
				return moveActiveMarkdownBlock(target, "up")
			}
		},
		{
			key: "Alt-ArrowDown",
			run: (target) => {
				if (
					target.state.readOnly ||
					params.variantRef.current === "inline" ||
					params.autocompleteKeyControllerRef.current.isOpen()
				) {
					return false
				}
				return moveActiveMarkdownBlock(target, "down")
			}
		},
		{
			key: "Mod-Enter",
			run: (target) => {
				if (target.state.readOnly || params.onSubmitRef.current === undefined) {
					return false
				}
				params.onSubmitRef.current()
				return true
			}
		},
		{
			key: "Enter",
			run: (target) => {
				if (target.state.readOnly || params.autocompleteKeyControllerRef.current.isOpen()) {
					return false
				}
				if (handleEnterInInlineMathTabstop(target)) {
					params.armInputGuard("newline")
					return true
				}
				if (params.submitOnEnterRef.current) {
					const docText = target.state.doc.toString()
					const cursorOffset = target.state.selection.main.head
					if (isCursorInsideMultilineStemBlock(docText, cursorOffset)) {
						return false
					}
					params.onSubmitRef.current?.()
					return true
				}
				return params.variantRef.current === "inline"
			}
		}
	]
	const guarded = stemMarkdownKeymap().map((binding) => {
		if (
			(binding.key === "Shift-Enter" ||
				binding.key === "Shift-Space" ||
				binding.key === "Alt-v" ||
				binding.key === "Alt-w" ||
				binding.key === "Alt-b") &&
			binding.run !== undefined
		) {
			const originalRun = binding.run
			const guardKind: PendingInputGuardKind =
				binding.key === "Shift-Enter"
					? "newline"
					: binding.key === "Shift-Space"
						? "space"
						: "shortcut-char"
			return {
				...binding,
				run: (target: EditorView) => {
					const handled = originalRun(target)
					if (handled) {
						params.armInputGuard(guardKind)
					}
					return handled
				}
			}
		}
		return binding
	})
	return [...extraBindings, ...guarded]
}

function readPastedUrlCandidate(clipboardData: DataTransfer | null): string | null {
	if (clipboardData === null) {
		return null
	}
	const plain = clipboardData.getData("text/plain")
	if (plain.trim().length > 0) {
		return extractStandaloneHttpsUrl(plain)
	}
	const uriList = clipboardData.getData("text/uri-list")
	if (uriList.trim().length > 0) {
		return extractStandaloneHttpsUrl(uriList)
	}
	return null
}

function createStemEditorState(params: {
	readonly doc: string
	readonly resolvedPlaceholder: string
	readonly resolvedAriaLabel: string
	readonly readOnly: boolean
	readonly variant: StemEditorVariant
	readonly embedded: boolean
	readonly autocompleteKeyControllerRef: RefObject<AutocompleteKeyController>
	readonly pendingInputGuardRef: { current: PendingInputGuard | null }
	readonly suppressChangeRef: RefObject<boolean>
	readonly lastEmittedRef: { current: string }
	readonly onChangeRef: RefObject<(nextValue: string) => void>
	readonly onBlurRef: RefObject<(() => void) | undefined>
	readonly openContextMenuRef: RefObject<
		(view: EditorView, explicitPosition?: EditorOverlayPosition) => boolean
	>
	readonly onPastedLinkCandidateRef: RefObject<(offer: PastedLinkOffer) => void>
	readonly syncEditorContextRef: RefObject<(view: EditorView) => void>
	readonly clearAutocomplete: () => void
	readonly guardedStemKeymap: ReadonlyArray<KeyBinding>
}): EditorState {
	const consumePendingGuard = (): PendingInputGuard | null => {
		const guard = params.pendingInputGuardRef.current
		if (guard === null) {
			return null
		}
		if (Date.now() > guard.expiresAt) {
			params.pendingInputGuardRef.current = null
			return null
		}
		return guard
	}

	return EditorState.create({
		doc: params.doc,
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
			cmPlaceholder(params.resolvedPlaceholder),
			Prec.highest(keymap.of(buildAutocompleteKeymap(params.autocompleteKeyControllerRef))),
			Prec.high(keymap.of(params.guardedStemKeymap)),
			keymap.of([...defaultKeymap, ...historyKeymap]),
			Prec.highest(
				EditorView.domEventHandlers({
					beforeinput: (event) => {
						const guard = consumePendingGuard()
						if (guard === null) {
							return false
						}
						params.pendingInputGuardRef.current = null
						if (matchesBeforeInputGuard(guard, event)) {
							event.preventDefault()
							return true
						}
						return false
					}
				})
			),
			EditorView.inputHandler.of((_view, _from, _to, text) => {
				const guard = consumePendingGuard()
				if (guard === null) {
					return false
				}
				params.pendingInputGuardRef.current = null
				return matchesLeakedTextGuard(guard, text)
			}),
			createCorcaMathInputHandler(),
			EditorView.editable.of(!params.readOnly),
			EditorState.readOnly.of(params.readOnly),
			EditorState.changeFilter.of(
				(tr) => !params.readOnly || !tr.docChanged || params.suppressChangeRef.current
			),
			EditorView.editorAttributes.of({
				class:
					params.variant === "inline"
						? "cm-stem-inline-variant"
						: params.variant === "composer"
							? params.readOnly || params.embedded
								? "cm-stem-composer-variant"
								: "cm-stem-composer-variant cm-stem-block-gutter-enabled"
							: params.readOnly
								? "cm-stem-document-variant"
								: "cm-stem-document-variant cm-stem-block-gutter-enabled"
			}),
			EditorView.contentAttributes.of({
				"aria-label": params.resolvedAriaLabel,
				spellcheck: "false"
			}),
			EditorView.updateListener.of((update) => {
				if (update.docChanged && !params.suppressChangeRef.current) {
					const next = getCachedDocAnalysis(update.state.doc).text
					params.lastEmittedRef.current = next
					params.onChangeRef.current(next)
				}
				if (update.docChanged || update.selectionSet) {
					params.syncEditorContextRef.current(update.view)
				}
			}),
			EditorView.domEventHandlers({
				contextmenu: (event, view) => {
					if (params.readOnly) {
						return false
					}
					event.preventDefault()
					params.openContextMenuRef.current(view, {
						left: event.clientX,
						top: event.clientY
					})
					return true
				},
				paste: (event, view) => {
					if (params.readOnly || params.variant === "inline") {
						return false
					}
					const candidate = readPastedUrlCandidate(event.clipboardData)
					if (candidate === null) {
						return false
					}
					const validated = validatePublicLinkPreviewUrl(candidate)
					if (!validated.ok) {
						return false
					}
					const mainRange = view.state.selection.main
					const cached = getCachedDocAnalysis(view.state.doc)
					const insideFenceOrDisplayMath =
						cached.scan.codeRanges.some(
							(range) => range.isFence && mainRange.from >= range.from && mainRange.from <= range.to
						) ||
						cached.displaySpans.some(
							(span) => mainRange.from >= span.from && mainRange.from <= span.to
						)
					if (insideFenceOrDisplayMath) {
						return false
					}
					const startLine = view.state.doc.lineAt(mainRange.from)
					const endLine = view.state.doc.lineAt(mainRange.to)
					const beforeOnLine = startLine.text.slice(0, mainRange.from - startLine.from)
					const afterOnLine = endLine.text.slice(mainRange.to - endLine.from)
					if (beforeOnLine.trim().length > 0 || afterOnLine.trim().length > 0) {
						return false
					}
					params.onPastedLinkCandidateRef.current({
						url: candidate,
						canonicalUrl: validated.url,
						hostname: validated.hostname,
						lineNumber: startLine.number
					})
					return false
				},
				blur: () => {
					params.clearAutocomplete()
					params.onBlurRef.current?.()
					return false
				}
			})
		]
	})
}

function syncContentDomAriaAttributes(
	contentDom: HTMLElement | undefined,
	autocomplete: AutocompletePopupState | null,
	autocompleteBaseId: string,
	listboxId: string
): void {
	if (contentDom === undefined) {
		return
	}
	if (autocomplete === null) {
		contentDom.removeAttribute("aria-controls")
		contentDom.removeAttribute("aria-activedescendant")
		contentDom.removeAttribute("aria-expanded")
		return
	}
	const activeId =
		autocomplete.match.kind === "mention"
			? autocomplete.mentionItems[autocomplete.activeIndex]?.id
			: autocomplete.items[autocomplete.activeIndex]?.id
	contentDom.setAttribute("aria-controls", listboxId)
	contentDom.setAttribute("aria-expanded", "true")
	if (activeId !== undefined) {
		contentDom.setAttribute("aria-activedescendant", `${autocompleteBaseId}-opt-${activeId}`)
	} else {
		contentDom.removeAttribute("aria-activedescendant")
	}
}

function resolveOverlayPositionFromRect(rect: DOMRect | undefined): EditorOverlayPosition | null {
	if (rect === undefined || (rect.width === 0 && rect.height === 0)) {
		return null
	}
	return {
		left: rect.left,
		top: rect.bottom + 6,
		anchorTop: rect.top
	}
}

function useStemEditorController({
	docId,
	value,
	onChange,
	onBlur,
	onSubmit,
	resolvedSubmitOnEnter,
	resolvedPlaceholder,
	resolvedAriaLabel,
	readOnly,
	variant,
	embedded,
	resolvedEnableSlashBlocks,
	mentionItems,
	onMentionSelect,
	autoFocus,
	composerTab,
	isSplitPreviewOpen,
	autocompleteBaseId,
	listboxId,
	contextMenuTriggerRef,
	setRecentFormulaIds,
	setIsFormulaPaletteOpen
}: {
	readonly docId: string
	readonly value: string
	readonly onChange: (nextValue: string) => void
	readonly onBlur?: (() => void) | undefined
	readonly onSubmit?: (() => void) | undefined
	readonly resolvedSubmitOnEnter: boolean
	readonly resolvedPlaceholder: string
	readonly resolvedAriaLabel: string
	readonly readOnly: boolean
	readonly variant: StemEditorVariant
	readonly embedded: boolean
	readonly resolvedEnableSlashBlocks: boolean
	readonly mentionItems?: ReadonlyArray<StemEditorMentionItem> | undefined
	readonly onMentionSelect?: ((item: StemEditorMentionItem) => void) | undefined
	readonly autoFocus: boolean
	readonly composerTab: "write" | "preview"
	readonly isSplitPreviewOpen: boolean
	readonly autocompleteBaseId: string
	readonly listboxId: string
	readonly contextMenuTriggerRef: RefObject<HTMLButtonElement | null>
	readonly setRecentFormulaIds: (ids: ReadonlyArray<string>) => void
	readonly setIsFormulaPaletteOpen: (open: boolean) => void
}) {
	const [isEditorMounted, setIsEditorMounted] = useState(false)
	const [activeMatrix, setActiveMatrix] = useState<ActiveMatrixContext | null>(null)
	const [activeFormula, setActiveFormula] = useState<string | null>(null)
	const [activeDiagnostic, setActiveDiagnostic] = useState<StemEditorDiagnostic | null>(null)
	const [autocomplete, setAutocomplete] = useState<AutocompletePopupState | null>(null)
	const [contextMenuPosition, setContextMenuPosition] = useState<EditorOverlayPosition | null>(null)
	const [cursorBlockIndex, setCursorBlockIndex] = useState(0)
	const [blockMenuRequest, setBlockMenuRequest] = useState<BlockActionMenuRequest | null>(null)
	const [linkPreviewPopoverRequest, setLinkPreviewPopoverRequest] =
		useState<LinkPreviewPopoverRequest | null>(null)
	const [pastedLinkOffer, setPastedLinkOffer] = useState<PastedLinkOffer | null>(null)

	const mountRef = useRef<HTMLDivElement | null>(null)
	const viewRef = useRef<EditorView | null>(null)
	const onChangeRef = useRef(onChange)
	const onBlurRef = useRef(onBlur)
	const onSubmitRef = useRef(onSubmit)
	const onMentionSelectRef = useRef(onMentionSelect)
	const mentionItemsRef = useRef(mentionItems)
	const enableSlashBlocksRef = useRef(resolvedEnableSlashBlocks)
	const submitOnEnterRef = useRef(resolvedSubmitOnEnter)
	const variantRef = useRef(variant)
	const initialValueRef = useRef(value)
	const autoFocusRef = useRef(autoFocus)
	const lastEmittedRef = useRef(value)
	const suppressChangeRef = useRef(false)
	const mountedDocIdRef = useRef<string | null>(null)
	const dismissedTriggerKeyRef = useRef<string | null>(null)
	const suppressImmediateRetriggerRef = useRef(false)
	const autocompleteStateRef = useRef<AutocompletePopupState | null>(null)
	const pendingInputGuardRef = useRef<PendingInputGuard | null>(null)
	const lastSyncedDocRef = useRef<EditorState["doc"] | null>(null)
	const pastedLinkOfferRef = useRef<PastedLinkOffer | null>(null)
	const blockLayoutSyncRef = useRef<(() => void) | null>(null)

	const openContextMenuAtCursor = (
		view: EditorView,
		explicitPosition?: EditorOverlayPosition
	): boolean => {
		if (readOnly) {
			return false
		}
		setBlockMenuRequest(null)
		if (explicitPosition) {
			setContextMenuPosition(explicitPosition)
			return true
		}
		const coords = view.coordsAtPos(view.state.selection.main.head)
		const hasVisibleCoords =
			coords !== null && (coords.left !== 0 || coords.top !== 0 || coords.bottom !== 0)
		if (hasVisibleCoords) {
			setContextMenuPosition({
				left: coords.left,
				top: coords.bottom + 6,
				anchorTop: coords.top
			})
			return true
		}
		const editorRect = view.dom.getBoundingClientRect()
		const hasVisibleEditorRect = editorRect.width > 0 || editorRect.height > 0
		if (hasVisibleEditorRect) {
			setContextMenuPosition({
				left: editorRect.left + 16,
				top: editorRect.top + 42,
				anchorTop: editorRect.top + 12
			})
			return true
		}
		const triggerPosition = resolveOverlayPositionFromRect(
			contextMenuTriggerRef.current?.getBoundingClientRect()
		)
		setContextMenuPosition(
			triggerPosition ?? {
				left: editorRect.left + 16,
				top: editorRect.top + 42
			}
		)
		return true
	}
	const openContextMenuRef = useRef(openContextMenuAtCursor)

	const openBlockMenuAtCursor = (view: EditorView): boolean => {
		if (readOnly || variantRef.current === "inline") {
			return false
		}
		const request = computeBlockMenuRequestAtCursor(view)
		if (request === null) {
			return false
		}
		setContextMenuPosition(null)
		setAutocomplete(null)
		setBlockMenuRequest(request)
		return true
	}
	const openBlockMenuAtCursorRef = useRef(openBlockMenuAtCursor)

	const onPastedLinkCandidateRef = useRef<(offer: PastedLinkOffer) => void>((offer) => {
		setPastedLinkOffer(offer)
	})

	const armInputGuard = (kind: PendingInputGuardKind) => {
		pendingInputGuardRef.current = { kind, expiresAt: Date.now() + 120 }
	}

	const syncEditorContext = (view: EditorView) => {
		if (readOnly) {
			lastSyncedDocRef.current = view.state.doc
			pastedLinkOfferRef.current = null
			setActiveMatrix(null)
			setActiveFormula(null)
			setActiveDiagnostic(null)
			setAutocomplete(null)
			setIsFormulaPaletteOpen(false)
			setContextMenuPosition(null)
			setBlockMenuRequest(null)
			setLinkPreviewPopoverRequest(null)
			setPastedLinkOffer(null)
			return
		}
		const docChanged = lastSyncedDocRef.current !== view.state.doc
		lastSyncedDocRef.current = view.state.doc
		const cachedDoc = getCachedDocAnalysis(view.state.doc)
		const mainRange = view.state.selection.main
		if (variantRef.current !== "inline") {
			const blocks = getCachedMarkdownBlocks(view.state.doc)
			const activeBlock = findBlockAtPos(blocks, mainRange.head)
			if (activeBlock !== null) {
				setCursorBlockIndex((prev) => (prev === activeBlock.index ? prev : activeBlock.index))
			}
			if (docChanged) {
				blockLayoutSyncRef.current?.()
			}
		}
		const activeOffer = pastedLinkOfferRef.current
		if (docChanged && activeOffer !== null) {
			const offerLine =
				activeOffer.lineNumber >= 1 && activeOffer.lineNumber <= view.state.doc.lines
					? view.state.doc.line(activeOffer.lineNumber).text
					: null
			const extracted = offerLine !== null ? extractStandaloneHttpsUrl(offerLine) : null
			const validated = extracted !== null ? validatePublicLinkPreviewUrl(extracted) : null
			const stillMatches = validated?.ok === true && validated.url === activeOffer.canonicalUrl
			if (!stillMatches) {
				pastedLinkOfferRef.current = null
				setPastedLinkOffer(null)
			}
		}
		const mentionPool = mentionItemsRef.current ?? []
		const analysis = analyzeEditorCursorContext(
			cachedDoc.text,
			mainRange.head,
			!mainRange.empty,
			{
				enableSlashBlocks: enableSlashBlocksRef.current,
				enableMentions: mentionPool.length > 0
			},
			cachedDoc.scan
		)
		setActiveMatrix((prev) =>
			isSameMatrixContext(prev, analysis.activeMatrix) ? prev : analysis.activeMatrix
		)
		setActiveFormula((prev) => (prev === analysis.activeFormula ? prev : analysis.activeFormula))
		setActiveDiagnostic((prev) =>
			prev?.code === analysis.activeDiagnostic?.code &&
			prev?.from === analysis.activeDiagnostic?.from &&
			prev?.to === analysis.activeDiagnostic?.to
				? prev
				: analysis.activeDiagnostic
		)
		if (analysis.completionMatch === null) {
			suppressImmediateRetriggerRef.current = false
			dismissedTriggerKeyRef.current = null
			setAutocomplete((prev) => (prev === null ? prev : null))
			return
		}
		const triggerKey = getTriggerKey(analysis.completionMatch)
		if (suppressImmediateRetriggerRef.current) {
			suppressImmediateRetriggerRef.current = false
			dismissedTriggerKeyRef.current = triggerKey
			setAutocomplete((prev) => (prev === null ? prev : null))
			return
		}
		if (triggerKey === dismissedTriggerKeyRef.current) {
			setAutocomplete((prev) => (prev === null ? prev : null))
			return
		}
		dismissedTriggerKeyRef.current = null
		const match = analysis.completionMatch
		setAutocomplete((prev) =>
			resolveAutocompleteState(prev, view, mainRange.head, match, triggerKey, mentionPool)
		)
	}

	const acceptAutocompleteMention = (
		item: StemEditorMentionItem,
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
		suppressImmediateRetriggerRef.current = true
		try {
			const insertText = item.insertText.endsWith(" ") ? item.insertText : `${item.insertText} `
			view.dispatch({
				changes: { from: match.replaceFrom, to: match.replaceTo, insert: insertText },
				selection: { anchor: match.replaceFrom + insertText.length },
				scrollIntoView: true,
				userEvent: "input"
			})
			view.focus()
			onMentionSelectRef.current?.(item)
		} finally {
			suppressImmediateRetriggerRef.current = false
		}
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
		setRecentFormulaIds(recordRecentFormulaId(command.id))
		if (command.id === "block-link-preview" && variantRef.current !== "inline") {
			const coords = view.coordsAtPos(match.replaceFrom)
			const anchorRect = toSimpleScreenRect(
				coords !== null
					? {
							left: coords.left,
							top: coords.top,
							right: coords.right,
							bottom: coords.bottom,
							width: Math.max(1, coords.right - coords.left),
							height: Math.max(1, coords.bottom - coords.top)
						}
					: view.dom.getBoundingClientRect()
			)
			suppressImmediateRetriggerRef.current = true
			try {
				view.dispatch({
					changes: { from: match.replaceFrom, to: match.replaceTo, insert: "" },
					selection: EditorSelection.cursor(match.replaceFrom),
					scrollIntoView: true,
					userEvent: "input"
				})
			} finally {
				suppressImmediateRetriggerRef.current = false
			}
			setBlockMenuRequest(null)
			setContextMenuPosition(null)
			setLinkPreviewPopoverRequest({
				mode: "insert-at",
				from: match.replaceFrom,
				to: match.replaceFrom,
				anchorRect
			})
			return
		}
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
		isMentionOpen: () => false,
		move: () => {},
		acceptActive: () => false,
		acceptAt: () => false,
		dismiss: () => {}
	})
	const syncEditorContextRef = useRef(syncEditorContext)

	const buildState = (doc: string): EditorState =>
		createStemEditorState({
			doc,
			resolvedPlaceholder,
			resolvedAriaLabel,
			readOnly,
			variant,
			embedded,
			autocompleteKeyControllerRef,
			pendingInputGuardRef,
			suppressChangeRef,
			lastEmittedRef,
			onChangeRef,
			onBlurRef,
			openContextMenuRef,
			onPastedLinkCandidateRef,
			syncEditorContextRef,
			clearAutocomplete: () => setAutocomplete(null),
			guardedStemKeymap: buildGuardedStemKeymap({
				openContextMenuRef,
				openBlockMenuAtCursorRef,
				onSubmitRef,
				autocompleteKeyControllerRef,
				submitOnEnterRef,
				variantRef,
				armInputGuard
			})
		})
	const buildStateRef = useRef(buildState)

	useLayoutEffect(() => {
		onChangeRef.current = onChange
		onBlurRef.current = onBlur
		onSubmitRef.current = onSubmit
		onMentionSelectRef.current = onMentionSelect
		mentionItemsRef.current = mentionItems
		enableSlashBlocksRef.current = resolvedEnableSlashBlocks
		submitOnEnterRef.current = resolvedSubmitOnEnter
		variantRef.current = variant
		initialValueRef.current = value
		autoFocusRef.current = autoFocus
		autocompleteStateRef.current = autocomplete
		openContextMenuRef.current = openContextMenuAtCursor
		openBlockMenuAtCursorRef.current = openBlockMenuAtCursor
		pastedLinkOfferRef.current = pastedLinkOffer
		onPastedLinkCandidateRef.current = (offer) => {
			pastedLinkOfferRef.current = offer
			setPastedLinkOffer(offer)
		}
		syncEditorContextRef.current = syncEditorContext
		buildStateRef.current = buildState
		autocompleteKeyControllerRef.current = createAutocompleteKeyController({
			autocompleteStateRef,
			dismissedTriggerKeyRef,
			setAutocomplete,
			onAcceptMention: acceptAutocompleteMention,
			onAcceptCommand: acceptAutocompleteCommand
		})
	})

	useEffect(() => {
		const container = mountRef.current
		if (container === null) {
			return
		}
		const initialValue = initialValueRef.current
		lastEmittedRef.current = initialValue
		mountedDocIdRef.current = docId
		dismissedTriggerKeyRef.current = null
		const view = new EditorView({
			state: buildStateRef.current(initialValue),
			parent: container
		})
		viewRef.current = view
		setIsEditorMounted(true)
		syncEditorContextRef.current(view)
		if (autoFocusRef.current && !readOnly) {
			view.focus()
		}

		return () => {
			view.destroy()
			viewRef.current = null
			mountedDocIdRef.current = null
			setIsEditorMounted(false)
			setActiveMatrix(null)
			setActiveFormula(null)
			setActiveDiagnostic(null)
			setAutocomplete(null)
			setIsFormulaPaletteOpen(false)
			setContextMenuPosition(null)
			setBlockMenuRequest(null)
			setLinkPreviewPopoverRequest(null)
			pastedLinkOfferRef.current = null
			lastSyncedDocRef.current = null
			setPastedLinkOffer(null)
			setCursorBlockIndex(0)
		}
	}, [docId, readOnly, variant, embedded, setIsFormulaPaletteOpen])

	useLayoutEffect(() => {
		const view = viewRef.current
		const container = mountRef.current
		if (view === null || container === null) {
			return
		}
		if (view.dom.parentNode !== container) {
			container.appendChild(view.dom)
		}
	}, [isSplitPreviewOpen, composerTab, variant])

	useEffect(() => {
		const view = viewRef.current
		if (view === null || mountedDocIdRef.current !== docId) {
			return
		}
		if (value === lastEmittedRef.current) {
			return
		}
		const currentDoc = getCachedDocAnalysis(view.state.doc).text
		if (value === currentDoc) {
			return
		}
		suppressChangeRef.current = true
		try {
			view.dispatch({
				changes: { from: 0, to: currentDoc.length, insert: value }
			})
			lastEmittedRef.current = value
		} finally {
			suppressChangeRef.current = false
		}
	}, [docId, value])

	useLayoutEffect(() => {
		syncContentDomAriaAttributes(
			viewRef.current?.contentDOM,
			autocomplete,
			autocompleteBaseId,
			listboxId
		)
	}, [autocomplete, autocompleteBaseId, listboxId])

	return {
		mountRef,
		viewRef,
		isEditorMounted,
		activeMatrix,
		activeFormula,
		activeDiagnostic,
		autocomplete,
		setAutocomplete,
		contextMenuPosition,
		setContextMenuPosition,
		cursorBlockIndex,
		blockLayoutSyncRef,
		blockMenuRequest,
		setBlockMenuRequest,
		linkPreviewPopoverRequest,
		setLinkPreviewPopoverRequest,
		pastedLinkOffer,
		setPastedLinkOffer,
		openContextMenuAtCursor,
		openContextMenuRef,
		acceptAutocompleteMention,
		acceptAutocompleteCommand
	}
}

const StemEditorPreviewPane = memo(function StemEditorPreviewPane({
	deferredPreviewValue,
	previewMode,
	locale,
	embedded,
	copy
}: {
	readonly deferredPreviewValue: string
	readonly previewMode: "stem" | "comark"
	readonly locale: StemLocale
	readonly embedded: boolean
	readonly copy: EditorLocaleCopy
}) {
	return (
		<div
			data-slot="stem-editor-live-preview"
			className={cn(
				"min-h-0 flex-1 overflow-auto text-sm",
				embedded ? "max-h-72 bg-transparent px-3.5 py-2.5" : "bg-background px-4 py-3"
			)}
		>
			{deferredPreviewValue.trim().length === 0 ? (
				<p className="text-xs text-muted-foreground">{copy.previewEmptyLabel}</p>
			) : previewMode === "comark" ? (
				<ComarkMarkdownRenderer markdown={deferredPreviewValue} locale={locale} />
			) : (
				<StemMarkdownRenderer markdown={deferredPreviewValue} locale={locale} />
			)}
		</div>
	)
})

function StemFormulaPaletteCommandRow({
	command,
	locale,
	glyphBoxClassName
}: {
	readonly command: StemMathCommand
	readonly locale: StemLocale
	readonly glyphBoxClassName: string
}) {
	return (
		<>
			<span data-slot="stem-palette-glyph-box" className={glyphBoxClassName}>
				<StemMathPreviewGlyph command={command} />
			</span>
			<span className="min-w-0 flex-1">
				<span className="block truncate text-[13px] font-semibold leading-snug text-foreground">
					{command.label[locale]}
				</span>
				<span className="block truncate font-mono text-xs text-muted-foreground">
					{command.signature}
				</span>
			</span>
		</>
	)
}

function StemFormulaPalettePopover({
	open,
	anchorEl,
	portalContainer,
	paletteCategories,
	paletteItems,
	recentFormulaIds,
	paletteCategory,
	locale,
	copy,
	paletteClearSearchAriaLabel,
	onOpenChange,
	onCategoryChange,
	onSelectCommand
}: {
	readonly open: boolean
	readonly anchorEl: HTMLButtonElement | null
	readonly portalContainer: ReturnType<typeof usePortalContainer>
	readonly paletteCategories: ReadonlyArray<{
		readonly id: StemMathCategory
		readonly label: string
		readonly accentClassName: string
	}>
	readonly paletteItems: ReadonlyArray<UiMathPaletteItem>
	readonly recentFormulaIds: ReadonlyArray<string>
	readonly paletteCategory: StemMathCategory
	readonly locale: StemLocale
	readonly copy: EditorLocaleCopy
	readonly paletteClearSearchAriaLabel?: string | undefined
	readonly onOpenChange: (nextOpen: boolean) => void
	readonly onCategoryChange: (nextCategory: StemMathCategory) => void
	readonly onSelectCommand: (command: StemMathCommand) => void
}) {
	if (!open) {
		return null
	}

	return (
		<Popover open={open} onOpenChange={onOpenChange}>
			<PopoverPortal container={portalContainer ?? undefined}>
				<PopoverPositioner anchor={anchorEl} align="end" side="bottom" sideOffset={6}>
					<PopoverPopup
						data-slot="stem-formula-palette-popover"
						className="w-[min(480px,calc(100vw-20px))] overflow-hidden p-2.5"
					>
						<UiMathPalette
							categories={paletteCategories}
							items={paletteItems}
							recentIds={recentFormulaIds}
							activeCategory={paletteCategory}
							onCategoryChange={(nextCategory) => {
								if (isStemMathCategory(nextCategory)) {
									onCategoryChange(nextCategory)
								}
							}}
							onSelect={(item) => {
								const cmd = getStemMathCommandById(item.id)
								if (cmd !== undefined) {
									onSelectCommand(cmd)
								}
							}}
							onClose={() => onOpenChange(false)}
							searchPlaceholder={copy.paletteSearchPlaceholder}
							searchAriaLabel={copy.paletteSearchAriaLabel}
							clearSearchAriaLabel={paletteClearSearchAriaLabel}
							categoryAriaLabel={copy.formulasButton}
							recentLabel={copy.paletteRecentLabel}
							emptyLabel={copy.paletteEmptyLabel}
							columns={2}
							searchDataSlot="stem-math-palette-search"
							categoryControlId="stem-palette-categories"
							getCategoryDataItemId={(categoryId) => `stem-palette-category-${categoryId}`}
							getItemDataSlot={(item) => `stem-palette-cmd-${item.id}`}
							pinnedHeader={
								DISPLAY_MATH_COMMAND !== undefined ? (
									<button
										type="button"
										data-slot="stem-palette-cmd-display-math"
										onMouseDown={(event) => {
											event.preventDefault()
										}}
										onClick={() => onSelectCommand(DISPLAY_MATH_COMMAND)}
										className="flex w-full min-w-0 items-center gap-2 rounded-sm border border-border/75 bg-background px-2 py-1.5 text-left transition-colors hover:border-primary-border/70 hover:bg-primary/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
									>
										<StemFormulaPaletteCommandRow
											command={DISPLAY_MATH_COMMAND}
											locale={locale}
											glyphBoxClassName="flex h-9 w-[4.75rem] shrink-0 items-center justify-center overflow-hidden rounded-sm border border-border/60 bg-muted/35 px-1.5 text-foreground"
										/>
									</button>
								) : undefined
							}
							renderItemContent={(item) => {
								const cmd = getStemMathCommandById(item.id)
								if (cmd === undefined) {
									return <span>{item.label}</span>
								}
								return (
									<StemFormulaPaletteCommandRow
										command={cmd}
										locale={locale}
										glyphBoxClassName="flex h-9 w-[4.75rem] shrink-0 items-center justify-center overflow-hidden rounded-sm border border-border/60 bg-muted/35 px-1.5 text-foreground"
									/>
								)
							}}
						/>
					</PopoverPopup>
				</PopoverPositioner>
			</PopoverPortal>
		</Popover>
	)
}

const StemLiveFormulaBar = memo(function StemLiveFormulaBar({
	readOnly,
	variant,
	composerTab,
	locale,
	copy,
	activeDiagnostic,
	renderedActiveFormula
}: {
	readonly readOnly: boolean
	readonly variant: StemEditorVariant
	readonly composerTab: "write" | "preview"
	readonly locale: StemLocale
	readonly copy: EditorLocaleCopy
	readonly activeDiagnostic: StemEditorDiagnostic | null
	readonly renderedActiveFormula: ReadonlyArray<ReactNode> | null
}) {
	if (
		readOnly ||
		(activeDiagnostic === null && renderedActiveFormula === null) ||
		(variant === "composer" && composerTab === "preview" && activeDiagnostic === null)
	) {
		return null
	}

	const isDockedComposer = variant === "composer"

	return (
		<div
			data-slot="stem-live-formula-bar"
			className={cn(
				isDockedComposer
					? "flex shrink-0 flex-wrap items-center gap-2 border-t px-3 py-1.5 text-xs"
					: "pointer-events-none absolute z-20 flex flex-wrap items-center gap-2 rounded border-2 px-2.5 py-1 text-xs elevate",
				variant === "document" && "right-3 bottom-8 max-w-[min(92%,36rem)]",
				variant === "inline" && "top-full right-0 left-0 mt-1",
				isDockedComposer
					? activeDiagnostic !== null
						? "border-destructive/40 bg-destructive/8 text-destructive"
						: "border-primary-border/35 bg-primary/5 text-foreground"
					: activeDiagnostic !== null
						? "border-destructive bg-popover text-destructive"
						: "border-primary-border bg-popover text-popover-foreground"
			)}
		>
			{activeDiagnostic !== null ? (
				<span className="inline-flex items-center gap-1.5 font-medium">
					<AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
					<span>{activeDiagnostic.message[locale]}</span>
				</span>
			) : (
				<span className="inline-flex min-w-0 items-center gap-2">
					<span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
						{copy.livePreviewLabel}
					</span>
					<span className="overflow-x-auto pr-1 font-sans text-sm font-semibold tabular-nums">
						{renderedActiveFormula}
					</span>
				</span>
			)}
		</div>
	)
})

const StemEditorToolbar = memo(function StemEditorToolbar({
	variant,
	embedded,
	locale,
	copy,
	geometryButtonLabel,
	geometryButtonAria,
	composerTab,
	enableSplitPreview,
	isSplitPreviewOpen,
	isFormulaPaletteOpen,
	isContextMenuOpen,
	isGeometryBuilderOpen,
	paletteTriggerRef,
	contextMenuTriggerRef,
	geometryTriggerRef,
	onSnippetClick,
	onOpenContextMenu,
	onOpenGeometryBuilder,
	onComposerTabChange,
	onToggleSplitPreview,
	onTogglePalette
}: {
	readonly variant: StemEditorVariant
	readonly embedded: boolean
	readonly locale: StemLocale
	readonly copy: EditorLocaleCopy
	readonly geometryButtonLabel: string
	readonly geometryButtonAria: string
	readonly composerTab: "write" | "preview"
	readonly enableSplitPreview: boolean
	readonly isSplitPreviewOpen: boolean
	readonly isFormulaPaletteOpen: boolean
	readonly isContextMenuOpen: boolean
	readonly isGeometryBuilderOpen: boolean
	readonly paletteTriggerRef: RefObject<HTMLButtonElement | null>
	readonly contextMenuTriggerRef: RefObject<HTMLButtonElement | null>
	readonly geometryTriggerRef: RefObject<HTMLButtonElement | null>
	readonly onSnippetClick: (snippet: StemMarkdownSnippet) => void
	readonly onOpenContextMenu: () => void
	readonly onOpenGeometryBuilder: () => void
	readonly onComposerTabChange: (tab: "write" | "preview") => void
	readonly onToggleSplitPreview: () => void
	readonly onTogglePalette: () => void
}) {
	return (
		<div
			data-slot="stem-markdown-editor-toolbar"
			className={cn(
				"flex shrink-0 items-stretch",
				embedded
					? "min-h-9 rounded-t-sm border-b border-border/60 bg-muted/20 px-3 py-0"
					: cn(
							"min-h-10 border-border/70 bg-muted/25 px-2 py-0",
							variant === "document" ? "border-y" : "border-b"
						)
			)}
		>
			<UiToolbar.Root
				orientation="horizontal"
				aria-label={copy.toolbarAriaLabel}
				dataSlot="stem-markdown-editor-toolbar"
				className="flex min-h-10 w-full flex-wrap items-center gap-0.5 sm:gap-1"
			>
				{PRIMARY_MATH_SNIPPETS.map((snippet) => {
					const snippetTitle = getSnippetTitle(snippet, locale)
					return (
						<UiToolbar.Button
							key={snippet.id}
							dataSlot={`stem-snippet-${snippet.id}`}
							title={snippetTitle}
							aria-label={snippetTitle}
							onMouseDown={(event) => event.preventDefault()}
							onClick={() => onSnippetClick(snippet)}
							className="inline-flex h-9 w-9 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-sm border border-transparent px-0 text-muted-foreground transition-colors hover:border-border/80 hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border active:bg-muted/70"
						>
							{renderToolbarSnippetLabel(snippet)}
						</UiToolbar.Button>
					)
				})}

				{variant === "document" ? (
					<>
						<UiToolbar.Separator className="mx-0.5 h-3.5 w-px bg-border/80" />
						{PRIMARY_CALCULUS_SNIPPETS.map((snippet) => {
							const snippetTitle = getSnippetTitle(snippet, locale)
							return (
								<UiToolbar.Button
									key={snippet.id}
									dataSlot={`stem-snippet-${snippet.id}`}
									title={snippetTitle}
									aria-label={snippetTitle}
									onMouseDown={(event) => event.preventDefault()}
									onClick={() => onSnippetClick(snippet)}
									className="inline-flex h-9 w-9 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-sm border border-transparent px-0 text-muted-foreground transition-colors hover:border-border/80 hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border active:bg-muted/70"
								>
									{renderToolbarSnippetLabel(snippet)}
								</UiToolbar.Button>
							)
						})}
					</>
				) : null}

				<UiToolbar.Button
					ref={contextMenuTriggerRef}
					dataSlot="stem-context-menu-trigger"
					data-open={isContextMenuOpen ? "true" : "false"}
					title={copy.contextMenuButtonTitle}
					aria-label={copy.contextMenuButtonTitle}
					aria-expanded={isContextMenuOpen}
					aria-haspopup="dialog"
					onMouseDown={(event) => event.preventDefault()}
					onClick={onOpenContextMenu}
					className={cn(
						"inline-flex h-9 w-9 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-sm border px-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border",
						isContextMenuOpen
							? "border-primary-border bg-primary/12 text-foreground"
							: "border-transparent text-muted-foreground hover:border-border/80 hover:bg-background hover:text-foreground"
					)}
				>
					<Sparkles className="size-3.5" aria-hidden="true" />
				</UiToolbar.Button>

				<UiToolbar.Button
					ref={geometryTriggerRef}
					dataSlot="stem-toolbar-geometry"
					data-open={isGeometryBuilderOpen ? "true" : "false"}
					title={geometryButtonAria}
					aria-label={geometryButtonAria}
					aria-expanded={isGeometryBuilderOpen}
					aria-haspopup="dialog"
					onMouseDown={(event) => event.preventDefault()}
					onPointerEnter={preloadGeometryBuilderDialog}
					onFocus={preloadGeometryBuilderDialog}
					onClick={onOpenGeometryBuilder}
					className={cn(
						"inline-flex h-9 sm:h-7 shrink-0 items-center gap-1 rounded-sm border px-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border",
						isGeometryBuilderOpen
							? "border-primary-border/70 bg-primary/10 font-semibold text-foreground"
							: "border-transparent font-medium text-muted-foreground hover:border-border/80 hover:bg-background hover:text-foreground"
					)}
				>
					<Shapes className="size-3.5 shrink-0" aria-hidden="true" />
					<span className="hidden sm:inline">{geometryButtonLabel}</span>
				</UiToolbar.Button>

				<div className="ml-auto flex self-stretch items-center gap-1.5">
					{variant === "composer" ? (
						<>
							<UiSegmentedControl.Root
								variant="underline"
								aria-label={copy.previewTab}
								value={composerTab}
								onValueChange={(next) => {
									if (next === "write" || next === "preview") {
										onComposerTabChange(next)
									}
								}}
								className="h-9 sm:h-9 min-h-full"
							>
								<UiSegmentedControl.Item value="write" className="h-full whitespace-nowrap">
									<PenLine className="size-3.5 shrink-0" aria-hidden="true" />
									<span>{copy.writeTab}</span>
								</UiSegmentedControl.Item>
								<UiSegmentedControl.Item value="preview" className="h-full whitespace-nowrap">
									<Eye className="size-3.5 shrink-0" aria-hidden="true" />
									<span>{copy.previewTab}</span>
								</UiSegmentedControl.Item>
							</UiSegmentedControl.Root>
							<span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border/80" />
						</>
					) : null}

					{variant === "document" && enableSplitPreview ? (
						<>
							<UiToolbar.Button
								dataSlot="stem-split-preview-toggle"
								aria-pressed={isSplitPreviewOpen}
								title={copy.splitPreviewLabel}
								aria-label={copy.splitPreviewLabel}
								onMouseDown={(event) => event.preventDefault()}
								onClick={onToggleSplitPreview}
								className={cn(
									"inline-flex h-9 sm:h-7 shrink-0 items-center gap-1.5 rounded-sm border px-2.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border",
									isSplitPreviewOpen
										? "border-primary-border/70 bg-primary/10 font-semibold text-foreground"
										: "border-transparent font-medium text-muted-foreground hover:border-border/80 hover:bg-background hover:text-foreground"
								)}
							>
								<Columns2 className="size-3.5" aria-hidden="true" />
								<span>{copy.previewTab}</span>
							</UiToolbar.Button>
							<span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border/80" />
						</>
					) : null}

					<UiToolbar.Button
						ref={paletteTriggerRef}
						dataSlot="stem-formula-palette-trigger"
						data-open={isFormulaPaletteOpen ? "true" : "false"}
						aria-label={copy.formulasAriaLabel}
						aria-expanded={isFormulaPaletteOpen}
						aria-haspopup="dialog"
						onMouseDown={(event) => event.preventDefault()}
						onClick={onTogglePalette}
						className={cn(
							"inline-flex h-9 sm:h-7 shrink-0 items-center gap-1.5 rounded-sm border px-2.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border",
							isFormulaPaletteOpen
								? "border-primary-border/70 bg-primary/10 font-semibold text-foreground"
								: "border-transparent font-medium text-muted-foreground hover:border-border/80 hover:bg-background hover:text-foreground"
						)}
					>
						<Plus className="size-3.5 text-primary-border" aria-hidden="true" />
						<span>{copy.formulasButton}</span>
						<ChevronDown
							aria-hidden="true"
							className={cn(
								"size-3 text-muted-foreground transition-transform duration-150",
								isFormulaPaletteOpen && "rotate-180 text-foreground"
							)}
						/>
					</UiToolbar.Button>
				</div>
			</UiToolbar.Root>
		</div>
	)
})

function StemMatrixControlsBar({
	activeMatrix,
	copy,
	onRunMatrixAction
}: {
	readonly activeMatrix: ActiveMatrixContext
	readonly copy: EditorLocaleCopy
	readonly onRunMatrixAction: (
		transform: (ctx: ActiveMatrixContext) => ReturnType<typeof insertMatrixRowBelow>,
		focusEditor?: boolean
	) => void
}) {
	return (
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
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => onRunMatrixAction(removeMatrixLastRow)}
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
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => onRunMatrixAction(insertMatrixRowBelow)}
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
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => onRunMatrixAction(removeMatrixLastColumn)}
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
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => onRunMatrixAction(insertMatrixColumnRight)}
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
					onMouseDown={(event) => event.preventDefault()}
					onClick={() => onRunMatrixAction(transposeMatrix)}
					className="flex h-5 items-center gap-1 rounded-sm border border-border bg-background px-1.5 font-mono text-[10px] font-medium text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
				>
					<ArrowLeftRight className="size-2.5" />
					<span>Aᵀ</span>
				</button>

				<UiSegmentedControl.Root
					variant="subtle"
					aria-label={copy.matrixBracketPrefix}
					dataControlId="stem-matrix-brackets"
					value={activeMatrix.env}
					onValueChange={(nextEnv) => {
						if (nextEnv !== null && isMatrixBracketEnv(nextEnv)) {
							onRunMatrixAction((ctx) => setMatrixBracketStyle(ctx, nextEnv), false)
						}
					}}
					className="h-7 sm:h-6"
				>
					{MATRIX_BRACKET_OPTIONS.map((option) => (
						<UiSegmentedControl.Item
							key={option.env}
							value={option.env}
							dataItemId={`matrix-bracket-${option.env}`}
							aria-label={`${copy.matrixBracketPrefix} ${option.label}`}
							onMouseDown={(event) => event.preventDefault()}
							className="h-full px-2 py-0 font-mono text-[11px] sm:text-[10px]"
						>
							{option.label}
						</UiSegmentedControl.Item>
					))}
				</UiSegmentedControl.Root>
			</div>
		</div>
	)
}

function getSsrFallbackPaddingClass(variant: StemEditorVariant): string {
	if (variant === "inline") {
		return "min-h-[36px] px-2.5 py-2"
	}
	if (variant === "composer") {
		return "min-h-[96px] px-3.5 py-2.5"
	}
	return "px-5 py-4"
}

function getEditorSurfaceVariantClass(variant: StemEditorVariant): string | false {
	if (variant === "inline") {
		return "cm-stem-inline-variant min-h-[36px] pr-9"
	}
	if (variant === "composer") {
		return "cm-stem-composer-variant min-h-[96px]"
	}
	return false
}

function InlineFormulaPaletteButton({
	paletteTriggerRef,
	isFormulaPaletteOpen,
	ariaLabel,
	onTogglePalette
}: {
	readonly paletteTriggerRef: RefObject<HTMLButtonElement | null>
	readonly isFormulaPaletteOpen: boolean
	readonly ariaLabel: string
	readonly onTogglePalette: () => void
}) {
	return (
		<button
			ref={paletteTriggerRef}
			type="button"
			data-slot="stem-formula-palette-trigger"
			data-open={isFormulaPaletteOpen ? "true" : "false"}
			aria-label={ariaLabel}
			aria-expanded={isFormulaPaletteOpen}
			aria-haspopup="dialog"
			onMouseDown={(event) => event.preventDefault()}
			onClick={onTogglePalette}
			className={cn(
				"absolute top-1 right-1 inline-flex h-8 min-w-8 sm:h-7 items-center justify-center rounded-sm border px-2 font-serif text-xs font-semibold italic transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border",
				isFormulaPaletteOpen
					? "border-primary-border bg-primary/15 text-foreground"
					: "border-border bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
			)}
		>
			fx
		</button>
	)
}

function StemEditorSurfaceArea({
	surfaceContainerRef,
	mountRef,
	paletteTriggerRef,
	isEditorMounted,
	resolvedAriaLabel,
	resolvedPlaceholder,
	variant,
	value,
	surfaceClassName,
	readOnly,
	isFormulaPaletteOpen,
	copy,
	blockGutterOverlay,
	onTogglePalette
}: {
	readonly surfaceContainerRef: RefObject<HTMLDivElement | null>
	readonly mountRef: RefObject<HTMLDivElement | null>
	readonly paletteTriggerRef: RefObject<HTMLButtonElement | null>
	readonly isEditorMounted: boolean
	readonly resolvedAriaLabel: string
	readonly resolvedPlaceholder: string
	readonly variant: StemEditorVariant
	readonly value: string
	readonly surfaceClassName?: string | undefined
	readonly readOnly: boolean
	readonly isFormulaPaletteOpen: boolean
	readonly copy: EditorLocaleCopy
	readonly blockGutterOverlay?: ReactNode | undefined
	readonly onTogglePalette: () => void
}) {
	const hasValue = value.length > 0

	return (
		<div
			ref={surfaceContainerRef}
			className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
		>
			{!isEditorMounted ? (
				<pre
					data-slot="stem-markdown-editor-ssr-fallback"
					aria-label={resolvedAriaLabel}
					className={cn(
						"m-0 flex-1 overflow-auto font-sans text-sm leading-relaxed whitespace-pre-wrap",
						getSsrFallbackPaddingClass(variant),
						hasValue ? "text-foreground" : "text-muted-foreground"
					)}
				>
					{hasValue ? value : resolvedPlaceholder}
				</pre>
			) : null}

			<div
				ref={mountRef}
				data-slot="stem-markdown-editor-surface"
				data-variant={variant}
				data-has-value={hasValue ? "true" : "false"}
				className={cn(
					"min-h-0 flex-1 overflow-hidden",
					getEditorSurfaceVariantClass(variant),
					!isEditorMounted && "hidden",
					surfaceClassName
				)}
			/>

			{blockGutterOverlay}

			{variant === "inline" && !readOnly ? (
				<InlineFormulaPaletteButton
					paletteTriggerRef={paletteTriggerRef}
					isFormulaPaletteOpen={isFormulaPaletteOpen}
					ariaLabel={copy.formulasAriaLabel}
					onTogglePalette={onTogglePalette}
				/>
			) : null}
		</div>
	)
}

function StemEditorBodyLayout({
	variant,
	composerTab,
	isSplitPreviewOpen,
	editorMountElement,
	previewPaneElement
}: {
	readonly variant: StemEditorVariant
	readonly composerTab: "write" | "preview"
	readonly isSplitPreviewOpen: boolean
	readonly editorMountElement: ReactNode
	readonly previewPaneElement: ReactNode
}) {
	if (variant === "composer") {
		return (
			<>
				<div className={cn("flex min-h-0 flex-1 flex-col", composerTab === "preview" && "hidden")}>
					{editorMountElement}
				</div>
				{composerTab === "preview" ? previewPaneElement : null}
			</>
		)
	}

	if (variant === "document" && isSplitPreviewOpen) {
		return (
			<ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
				<ResizablePanel defaultSize="52%" minSize="30%" className="flex min-h-0 flex-col">
					{editorMountElement}
				</ResizablePanel>
				<ResizableHandle withHandle />
				<ResizablePanel defaultSize="48%" minSize="28%" className="flex min-h-0 flex-col">
					{previewPaneElement}
				</ResizablePanel>
			</ResizablePanelGroup>
		)
	}

	return editorMountElement
}

function StemEditorAutocompletePopup({
	autocomplete,
	isEditorMounted,
	listboxId,
	autocompleteBaseId,
	locale,
	copy,
	blockCopy,
	categoryLabels,
	onActiveIndexChange,
	onAcceptMention,
	onAcceptCommand
}: {
	readonly autocomplete: AutocompletePopupState | null
	readonly isEditorMounted: boolean
	readonly listboxId: string
	readonly autocompleteBaseId: string
	readonly locale: StemLocale
	readonly copy: EditorLocaleCopy
	readonly blockCopy: StemEditorBlockCopy
	readonly categoryLabels: Readonly<Record<StemMathCategory, string>>
	readonly onActiveIndexChange: (index: number) => void
	readonly onAcceptMention: (mention: StemEditorMentionItem, match: MathCompletionMatch) => void
	readonly onAcceptCommand: (cmd: StemMathCommand, match: MathCompletionMatch) => void
}) {
	if (autocomplete === null || !isEditorMounted) {
		return null
	}

	if (autocomplete.match.kind === "mention") {
		return (
			<UiEditorTriggerListbox
				open
				id={listboxId}
				optionIdPrefix={`${autocompleteBaseId}-opt`}
				dataSlot="stem-math-autocomplete-popup"
				itemDataSlot="stem-math-autocomplete-item"
				position={{
					top: autocomplete.position.top,
					left: autocomplete.position.left
				}}
				widthPx={autocomplete.position.width}
				ariaLabel={copy.mentionAriaLabel}
				items={autocomplete.mentionItems}
				activeIndex={autocomplete.activeIndex}
				getItemKey={(mention) => mention.id}
				getItemAttributes={(mention) => ({
					"data-mention-id": mention.id
				})}
				onActiveIndexChange={onActiveIndexChange}
				onSelect={(mention) => onAcceptMention(mention, autocomplete.match)}
				renderItem={(mention) => (
					<>
						<div className="min-w-0">
							<div className="truncate font-semibold text-foreground">{mention.label}</div>
							{mention.description ? (
								<div className="truncate text-[10px] text-muted-foreground">
									{mention.description}
								</div>
							) : null}
						</div>
						{mention.badge ? (
							<span className="shrink-0 rounded-sm border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-semibold text-secondary-foreground">
								{mention.badge}
							</span>
						) : null}
					</>
				)}
			/>
		)
	}

	return (
		<UiEditorTriggerListbox
			open
			id={listboxId}
			optionIdPrefix={`${autocompleteBaseId}-opt`}
			dataSlot="stem-math-autocomplete-popup"
			itemDataSlot="stem-math-autocomplete-item"
			position={{
				top: autocomplete.position.top,
				left: autocomplete.position.left
			}}
			widthPx={autocomplete.position.width}
			className="min-w-[340px] max-w-[calc(100vw-16px)]"
			ariaLabel={copy.autocompleteAriaLabel}
			items={autocomplete.items}
			activeIndex={autocomplete.activeIndex}
			getItemKey={(cmd) => cmd.id}
			getItemAttributes={(cmd) => ({
				"data-command-id": cmd.id
			})}
			onActiveIndexChange={onActiveIndexChange}
			onSelect={(cmd) => onAcceptCommand(cmd, autocomplete.match)}
			renderItem={(cmd, isActive) => {
				const itemIndex = autocomplete.items.indexOf(cmd)
				const shortcutLabel = isActive
					? "Enter"
					: itemIndex >= 1 && itemIndex <= 5
						? `Alt+${itemIndex + 1}`
						: null
				return (
					<>
						<span
							data-slot="stem-autocomplete-glyph-box"
							className="flex h-9 w-[5.25rem] shrink-0 items-center justify-center overflow-hidden rounded-sm border border-border/70 bg-muted/35 px-1.5 text-foreground"
						>
							<StemMathPreviewGlyph command={cmd} />
						</span>
						<span className="min-w-0 flex-1">
							<span className="flex min-w-0 items-center gap-1.5 leading-snug">
								<span
									aria-hidden="true"
									className={cn(
										"inline-block size-1.5 shrink-0 rounded-full",
										STEM_MATH_CATEGORY_ACCENT[cmd.category]
									)}
								/>
								<span className="truncate text-sm font-semibold text-foreground">
									{resolveSlashBlockLabel(cmd.id, blockCopy) ?? cmd.label[locale]}
								</span>
								<span className="shrink-0 text-xs text-muted-foreground">
									· {categoryLabels[cmd.category]}
								</span>
							</span>
							<span
								data-slot="stem-math-autocomplete-signature"
								className="mt-0.5 block truncate font-mono text-xs text-muted-foreground"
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
					</>
				)
			}}
		/>
	)
}

const CONTEXT_ACTION_CODE_HINTS: Partial<Record<StemEditorContextActionId, string>> = {
	"wrap-boxed": "\\boxed",
	"wrap-cancel": "\\cancel",
	"wrap-overline": "\\overline",
	"wrap-widehat": "\\widehat",
	"wrap-vec": "\\vec",
	"wrap-sqrt": "\\sqrt",
	"wrap-underbrace": "\\underbrace",
	"wrap-inline-math": "$...$",
	"wrap-display-math": "$$...$$",
	"convert-aligned": "aligned",
	"convert-cases": "cases",
	"wrap-trap-alert": "::trap-alert",
	"wrap-spoiler": "::spoiler",
	"wrap-step-walkthrough": "::step-walkthrough"
}

function buildContextMenuItems(locale: StemLocale): ReadonlyArray<UiEditorCommandItem> {
	return STEM_EDITOR_CONTEXT_ACTIONS.map((action) => {
		const rawLabel = action.label[locale]
		const codeHint = CONTEXT_ACTION_CODE_HINTS[action.id]
		const suffix = codeHint !== undefined ? ` (${codeHint})` : undefined
		const cleanLabel =
			suffix !== undefined && rawLabel.endsWith(suffix)
				? rawLabel.slice(0, -suffix.length)
				: rawLabel
		return {
			id: action.id,
			group: action.group[locale],
			label: cleanLabel,
			codeHint,
			description: action.description[locale],
			badge: action.badge,
			shortcut: action.shortcut,
			keywords: [rawLabel, ...(codeHint !== undefined ? [codeHint] : []), ...action.keywords]
		}
	})
}

function buildPaletteCategories(categoryLabels: Readonly<Record<StemMathCategory, string>>) {
	return STEM_MATH_CATEGORY_ORDER.map((category) => ({
		id: category,
		label: categoryLabels[category],
		accentClassName: STEM_MATH_CATEGORY_ACCENT[category]
	}))
}

function buildPaletteItems(locale: StemLocale): ReadonlyArray<UiMathPaletteItem> {
	return STEM_MATH_COMMANDS.filter((cmd) => cmd.excludeFromPalette !== true).map((cmd) => ({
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
			cmd.previewGlyph,
			...cmd.triggers,
			...(cmd.keywords ?? [])
		]
	}))
}

const StemMarkdownEditorFooter = memo(function StemMarkdownEditorFooter({
	footerExtra,
	readOnly,
	variant,
	shortcutHint
}: {
	readonly footerExtra?: ReactNode | undefined
	readonly readOnly: boolean
	readonly variant: StemEditorVariant
	readonly shortcutHint: string
}) {
	return (
		<>
			{footerExtra ? (
				<div
					data-slot="stem-editor-footer-extra"
					className="shrink-0 border-t border-border/60 bg-muted/15 px-2.5 py-1.5"
				>
					{footerExtra}
				</div>
			) : null}

			{!readOnly && variant === "document" ? (
				<div
					data-slot="stem-editor-shortcut-hint"
					className="min-w-0 shrink-0 truncate border-t border-border/60 bg-muted/20 px-4 py-1 text-[11px] text-muted-foreground"
				>
					{shortcutHint}
				</div>
			) : null}
		</>
	)
})

interface GeometryDialogState {
	readonly mode: "insert" | "edit"
	readonly docId?: string | undefined
	readonly initialSpec?: GeometryBlockSpec | undefined
	readonly replaceFrom?: number | undefined
	readonly replaceTo?: number | undefined
}

function tryDecodeGeometryBlock(blockText: string): GeometryBlockSpec | null {
	const lines = blockText.split("\n")
	const firstLine = lines[0]?.trim() ?? ""
	const match = /^```(math-geometry|math-3d)\b/.exec(firstLine)
	if (match === null) {
		return null
	}
	const language = match[1]
	if (language === undefined) {
		return null
	}
	const lastLine = lines[lines.length - 1]?.trim() ?? ""
	const bodyLines = lastLine.startsWith("```") ? lines.slice(1, -1) : lines.slice(1)
	const decodedExit = Effect.runSyncExit(decodeStemBlockFence(language, bodyLines.join("\n")))
	if (!Exit.isSuccess(decodedExit)) {
		return null
	}
	const geomOption = Schema.decodeUnknownOption(GeometryBlockSpec)(decodedExit.value)
	return Option.isSome(geomOption) ? geomOption.value : null
}

export function StemMarkdownEditor({
	docId,
	value,
	onChange,
	onBlur,
	onSubmit,
	submitOnEnter,
	placeholder,
	locale = "vi",
	readOnly = false,
	variant = "document",
	embedded = false,
	enableSlashBlocks,
	enableSplitPreview = false,
	defaultSplitPreview = false,
	previewMode = "stem",
	mentionItems,
	onMentionSelect,
	footerExtra,
	autoFocus = false,
	className,
	surfaceClassName,
	ariaLabel,
	paletteClearSearchAriaLabel,
	blockCopy,
	geometryCopy,
	onGenerateGeometryFromPrompt,
	onUnfurlLinkPreview
}: StemMarkdownEditorProps) {
	const copy = EDITOR_COPY[locale]
	const resolvedGeometryCopy = geometryCopy ?? DEFAULT_GEOMETRY_BUILDER_COPY
	const resolvedBlockCopy = useMemo(() => resolveStemEditorBlockCopy(blockCopy), [blockCopy])
	const isBlockGutterEnabled = !readOnly && !embedded && (variant === "document" || variant === "composer")
	const categoryLabels = STEM_MATH_CATEGORY_LABELS[locale]
	const resolvedPlaceholder = resolveEditorPlaceholder(placeholder, variant, copy)
	const resolvedAriaLabel = ariaLabel ?? copy.editorAriaLabel
	const resolvedEnableSlashBlocks = enableSlashBlocks ?? variant !== "inline"
	const resolvedSubmitOnEnter = submitOnEnter ?? variant === "inline"
	const portalContainer = usePortalContainer()
	const autocompleteBaseId = useId()
	const listboxId = `${autocompleteBaseId}-listbox`

	const [isFormulaPaletteOpen, setIsFormulaPaletteOpen] = useState(false)
	const [paletteCategory, setPaletteCategory] = useState<StemMathCategory>("calculus")
	const [recentFormulaIds, setRecentFormulaIds] = useState<ReadonlyArray<string>>(() =>
		getRecentFormulaIds()
	)
	const [composerTab, setComposerTab] = useState<"write" | "preview">("write")
	const [isSplitPreviewOpen, setIsSplitPreviewOpen] = useState(
		enableSplitPreview && defaultSplitPreview
	)
	const [geometryDialogState, setGeometryDialogState] = useState<GeometryDialogState | null>(null)
	useEffect(() => {
		setGeometryDialogState(null)
	}, [docId])
	const paletteTriggerRef = useRef<HTMLButtonElement | null>(null)
	const contextMenuTriggerRef = useRef<HTMLButtonElement | null>(null)
	const geometryTriggerRef = useRef<HTMLButtonElement | null>(null)
	const surfaceContainerRef = useRef<HTMLDivElement | null>(null)
	const dragHandleRef = useRef<HTMLButtonElement | null>(null)

	const editor = useStemEditorController({
		docId,
		value,
		onChange,
		onBlur,
		onSubmit,
		resolvedSubmitOnEnter,
		resolvedPlaceholder,
		resolvedAriaLabel,
		readOnly,
		variant,
		embedded,
		resolvedEnableSlashBlocks,
		mentionItems,
		onMentionSelect,
		autoFocus,
		composerTab,
		isSplitPreviewOpen,
		autocompleteBaseId,
		listboxId,
		contextMenuTriggerRef,
		setRecentFormulaIds,
		setIsFormulaPaletteOpen
	})

	const contextMenuOpenRef = useRef(false)
	contextMenuOpenRef.current = editor.contextMenuPosition !== null

	const handleSnippetClick = useCallback(
		(snippet: StemMarkdownSnippet) => {
			const view = editor.viewRef.current
			if (view === null || readOnly) {
				return
			}
			if (snippet.commandId !== undefined) {
				setRecentFormulaIds(recordRecentFormulaId(snippet.commandId))
			}
			insertStemSnippet(view, snippet)
		},
		[editor.viewRef, readOnly]
	)

	const handleToggleSplitPreview = useCallback(() => {
		setIsSplitPreviewOpen((open) => !open)
	}, [])

	const handleTogglePalette = useCallback(() => {
		setIsFormulaPaletteOpen((open) => !open)
	}, [])

	const handleOpenContextMenuToolbar = useCallback(() => {
		if (contextMenuOpenRef.current) {
			editor.setContextMenuPosition(null)
			return
		}
		if (editor.viewRef.current) {
			const triggerPosition = resolveOverlayPositionFromRect(
				contextMenuTriggerRef.current?.getBoundingClientRect()
			)
			editor.openContextMenuRef.current(editor.viewRef.current, triggerPosition ?? undefined)
		}
	}, [editor.openContextMenuRef, editor.setContextMenuPosition, editor.viewRef])

	const handleOpenGeometryToolbar = useCallback(() => {
		openGeometryBuilder()
	}, [readOnly])

	const handlePaletteInsert = (command: StemMathCommand) => {
		const view = editor.viewRef.current
		if (view === null || readOnly) {
			return
		}
		setIsFormulaPaletteOpen(false)
		setRecentFormulaIds(recordRecentFormulaId(command.id))
		insertStemMathCommand(view, command)
	}

	const runMatrixAction = (
		transform: (ctx: ActiveMatrixContext) => ReturnType<typeof insertMatrixRowBelow>,
		focusEditor = true
	) => {
		const view = editor.viewRef.current
		if (view === null || readOnly) {
			return
		}
		const liveCtx = parseMatrixAtCursor(
			getCachedDocAnalysis(view.state.doc).text,
			view.state.selection.main.head
		)
		if (liveCtx !== null) {
			applyMatrixTransform(view, transform(liveCtx), focusEditor)
		}
	}

	const handleContextMenuAction = (actionId: string) => {
		const view = editor.viewRef.current
		if (view === null || readOnly || !isContextActionId(actionId)) {
			return
		}
		applyStemContextTransform(view, actionId, locale)
	}

	const openGeometryBuilder = (blockIndex?: number) => {
		if (readOnly) {
			return
		}
		const view = editor.viewRef.current
		if (view === null) {
			setGeometryDialogState({ mode: "insert", docId })
			return
		}
		const blocks = getCachedMarkdownBlocks(view.state.doc)
		const targetBlock =
			blockIndex !== undefined
				? blocks[blockIndex]
				: (findBlockAtPos(blocks, view.state.selection.main.head) ?? undefined)
		if (targetBlock !== undefined && targetBlock.kind === "fenced_code") {
			const decoded = tryDecodeGeometryBlock(targetBlock.text)
			if (decoded !== null) {
				setGeometryDialogState({
					mode: "edit",
					docId,
					initialSpec: decoded,
					replaceFrom: targetBlock.from,
					replaceTo: targetBlock.to
				})
				return
			}
		}
		setGeometryDialogState({ mode: "insert", docId })
	}

	const dispatchFenceInsertOrReplace = (formattedFence: string) => {
		const view = editor.viewRef.current
		if (view === null || readOnly) {
			setGeometryDialogState(null)
			return
		}
		if (
			geometryDialogState !== null &&
			geometryDialogState.docId !== docId
		) {
			setGeometryDialogState(null)
			return
		}
		if (
			geometryDialogState?.replaceFrom !== undefined &&
			geometryDialogState.replaceTo !== undefined
		) {
			const { replaceFrom, replaceTo } = geometryDialogState
			const safeFrom = Math.max(0, Math.min(replaceFrom, view.state.doc.length))
			const safeTo = Math.max(safeFrom, Math.min(replaceTo, view.state.doc.length))
			view.dispatch({
				changes: {
					from: safeFrom,
					to: safeTo,
					insert: formattedFence
				},
				selection: EditorSelection.cursor(safeFrom + formattedFence.length),
				scrollIntoView: true,
				userEvent: "input.geometry"
			})
		} else {
			const sel = view.state.selection.main
			const docLen = view.state.doc.length
			const before =
				sel.from > 0 ? view.state.doc.sliceString(Math.max(0, sel.from - 2), sel.from) : "\n\n"
			const after =
				sel.to < docLen ? view.state.doc.sliceString(sel.to, Math.min(docLen, sel.to + 2)) : "\n\n"
			const prefix =
				sel.from === 0 || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n"
			const suffix =
				sel.to === docLen || after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n"
			const insertText = `${prefix}${formattedFence}${suffix}`
			view.dispatch({
				changes: { from: sel.from, to: sel.to, insert: insertText },
				selection: EditorSelection.cursor(sel.from + insertText.length),
				scrollIntoView: true,
				userEvent: "input.geometry"
			})
		}
		setGeometryDialogState(null)
		view.focus()
	}

	const handleApplyGeometrySpec = (spec: GeometryBlockSpec) => {
		const fenceLang = GeometryBlockSpec.match(spec, {
			"math-geometry": () => "math-geometry",
			"math-3d": () => "math-3d"
		})
		dispatchFenceInsertOrReplace(`\`\`\`${fenceLang}\n${formatGeometrySpecToDsl(spec)}\n\`\`\``)
	}

	const handleApplyRawStemFence = (
		fenceLanguage: "physics-diagram" | "chem-2d" | "tikz-3dplot",
		rawCode: string
	) => {
		dispatchFenceInsertOrReplace(`\`\`\`${fenceLanguage}\n${rawCode}\n\`\`\``)
	}

	const contextMenuItems = useMemo(() => buildContextMenuItems(locale), [locale])
	const paletteCategories = useMemo(() => buildPaletteCategories(categoryLabels), [categoryLabels])
	const paletteItems = useMemo(() => buildPaletteItems(locale), [locale])
	const deferredPreviewValue = useDeferredValue(value)
	const renderedActiveFormula = useMemo(
		() =>
			editor.activeFormula !== null && editor.activeFormula.length > 0
				? renderFormattedLatexNodes(editor.activeFormula, "live-bar")
				: null,
		[editor.activeFormula]
	)

	return (
		<div
			data-slot="stem-markdown-editor"
			data-doc-id={docId}
			data-variant={variant}
			data-embedded={embedded ? "true" : undefined}
			className={cn(
				"relative flex min-h-0 flex-1 flex-col",
				embedded ? "bg-transparent" : "bg-background",
				variant !== "document" && !embedded && "rounded border border-border",
				className
			)}
		>
			{!readOnly && variant !== "inline" ? (
				<StemEditorToolbar
					variant={variant}
					embedded={embedded}
					locale={locale}
					copy={copy}
					geometryButtonLabel={resolvedGeometryCopy.toolbarButtonLabel}
					geometryButtonAria={resolvedGeometryCopy.toolbarButtonAria}
					composerTab={composerTab}
					enableSplitPreview={enableSplitPreview}
					isSplitPreviewOpen={isSplitPreviewOpen}
					isFormulaPaletteOpen={isFormulaPaletteOpen}
					isContextMenuOpen={editor.contextMenuPosition !== null}
					isGeometryBuilderOpen={geometryDialogState !== null}
					paletteTriggerRef={paletteTriggerRef}
					contextMenuTriggerRef={contextMenuTriggerRef}
					geometryTriggerRef={geometryTriggerRef}
					onSnippetClick={handleSnippetClick}
					onOpenContextMenu={handleOpenContextMenuToolbar}
					onOpenGeometryBuilder={handleOpenGeometryToolbar}
					onComposerTabChange={setComposerTab}
					onToggleSplitPreview={handleToggleSplitPreview}
					onTogglePalette={handleTogglePalette}
				/>
			) : null}

			{!readOnly && isFormulaPaletteOpen ? (
				<StemFormulaPalettePopover
					open
					anchorEl={paletteTriggerRef.current}
					portalContainer={portalContainer}
					paletteCategories={paletteCategories}
					paletteItems={paletteItems}
					recentFormulaIds={recentFormulaIds}
					paletteCategory={paletteCategory}
					locale={locale}
					copy={copy}
					paletteClearSearchAriaLabel={paletteClearSearchAriaLabel}
					onOpenChange={setIsFormulaPaletteOpen}
					onCategoryChange={setPaletteCategory}
					onSelectCommand={handlePaletteInsert}
				/>
			) : null}

			{!readOnly && editor.activeMatrix !== null ? (
				<StemMatrixControlsBar
					activeMatrix={editor.activeMatrix}
					copy={copy}
					onRunMatrixAction={runMatrixAction}
				/>
			) : null}

			<StemEditorBodyLayout
				variant={variant}
				composerTab={composerTab}
				isSplitPreviewOpen={isSplitPreviewOpen}
				editorMountElement={
					<StemEditorSurfaceArea
						surfaceContainerRef={surfaceContainerRef}
						mountRef={editor.mountRef}
						paletteTriggerRef={paletteTriggerRef}
						isEditorMounted={editor.isEditorMounted}
						resolvedAriaLabel={resolvedAriaLabel}
						resolvedPlaceholder={resolvedPlaceholder}
						variant={variant}
						value={value}
						surfaceClassName={surfaceClassName}
						readOnly={readOnly}
						isFormulaPaletteOpen={isFormulaPaletteOpen}
						copy={copy}
						blockGutterOverlay={
							isBlockGutterEnabled ? (
								<StemEditorBlockGutter
									enabled={isBlockGutterEnabled}
									isEditorMounted={editor.isEditorMounted}
									variant={variant}
									viewRef={editor.viewRef}
									surfaceContainerRef={surfaceContainerRef}
									dragHandleRef={dragHandleRef}
									cursorBlockIndex={editor.cursorBlockIndex}
									layoutSyncRef={editor.blockLayoutSyncRef}
									blockMenuRequest={editor.blockMenuRequest}
									copy={resolvedBlockCopy}
									onOpenBlockMenu={(request) => {
										editor.setContextMenuPosition(null)
										editor.setAutocomplete(null)
										editor.setBlockMenuRequest(request)
									}}
									onCloseBlockMenu={() => {
										editor.setBlockMenuRequest(null)
									}}
								/>
							) : null
						}
						onTogglePalette={handleTogglePalette}
					/>
				}
				previewPaneElement={
					<StemEditorPreviewPane
						deferredPreviewValue={deferredPreviewValue}
						previewMode={previewMode}
						locale={locale}
						embedded={embedded}
						copy={copy}
					/>
				}
			/>

			<StemLiveFormulaBar
				readOnly={readOnly}
				variant={variant}
				composerTab={composerTab}
				locale={locale}
				copy={copy}
				activeDiagnostic={editor.activeDiagnostic}
				renderedActiveFormula={renderedActiveFormula}
			/>

			{isBlockGutterEnabled &&
			editor.pastedLinkOffer !== null &&
			!(variant === "composer" && composerTab === "preview") ? (
				<StemPasteLinkBanner
					offer={editor.pastedLinkOffer}
					viewRef={editor.viewRef}
					copy={resolvedBlockCopy}
					onUnfurlLinkPreview={onUnfurlLinkPreview}
					onDismiss={(options) => {
						editor.setPastedLinkOffer(null)
						if (options?.restoreFocus !== false) {
							editor.viewRef.current?.focus()
						}
					}}
				/>
			) : null}

			<StemMarkdownEditorFooter
				footerExtra={footerExtra}
				readOnly={readOnly}
				variant={variant}
				shortcutHint={copy.shortcutHint}
			/>

			{editor.contextMenuPosition !== null ? (
				<UiEditorCommandMenu
					open
					position={editor.contextMenuPosition}
					triggerRef={contextMenuTriggerRef}
					items={contextMenuItems}
					ariaLabel={copy.contextMenuAriaLabel}
					searchPlaceholder={copy.contextMenuPlaceholder}
					clearSearchAriaLabel={paletteClearSearchAriaLabel}
					emptyLabel={copy.contextMenuEmpty}
					renderBadge={(item) =>
						isContextActionId(item.id) ? <StemContextActionGlyph actionId={item.id} /> : item.badge
					}
					onAction={handleContextMenuAction}
					onClose={() => {
						editor.setContextMenuPosition(null)
						if (variant === "composer" && composerTab === "preview") {
							contextMenuTriggerRef.current?.focus()
						} else {
							editor.viewRef.current?.focus()
						}
					}}
					dataTestId="stem-editor-context-menu"
				/>
			) : null}

			{isBlockGutterEnabled && editor.blockMenuRequest !== null ? (
				<StemBlockActionMenu
					request={editor.blockMenuRequest}
					viewRef={editor.viewRef}
					dragHandleRef={dragHandleRef}
					copy={resolvedBlockCopy}
					clearSearchAriaLabel={paletteClearSearchAriaLabel}
					onUnfurlLinkPreview={onUnfurlLinkPreview}
					onOpenLinkPreviewPopover={(popoverRequest) => {
						editor.setBlockMenuRequest(null)
						editor.setLinkPreviewPopoverRequest(popoverRequest)
					}}
					onEditGeometryBlock={(blockIndex) => {
						editor.setBlockMenuRequest(null)
						openGeometryBuilder(blockIndex)
					}}
					onClose={(options) => {
						editor.setBlockMenuRequest(null)
						if (options?.restoreFocus !== false) {
							editor.viewRef.current?.focus()
						}
					}}
				/>
			) : null}

			{isBlockGutterEnabled && editor.linkPreviewPopoverRequest !== null ? (
				<StemLinkPreviewInsertPopover
					request={editor.linkPreviewPopoverRequest}
					viewRef={editor.viewRef}
					fallbackAnchorRef={surfaceContainerRef}
					copy={resolvedBlockCopy}
					onUnfurlLinkPreview={onUnfurlLinkPreview}
					onClose={(options) => {
						editor.setLinkPreviewPopoverRequest(null)
						if (options?.restoreFocus !== false) {
							editor.viewRef.current?.focus()
						}
					}}
				/>
			) : null}

			<StemEditorAutocompletePopup
				autocomplete={editor.autocomplete}
				isEditorMounted={editor.isEditorMounted}
				listboxId={listboxId}
				autocompleteBaseId={autocompleteBaseId}
				locale={locale}
				copy={copy}
				blockCopy={resolvedBlockCopy}
				categoryLabels={categoryLabels}
				onActiveIndexChange={(index) =>
					editor.setAutocomplete((prev) =>
						prev !== null && prev.activeIndex !== index ? { ...prev, activeIndex: index } : prev
					)
				}
				onAcceptMention={editor.acceptAutocompleteMention}
				onAcceptCommand={editor.acceptAutocompleteCommand}
			/>

			{!readOnly && geometryDialogState !== null ? (
				<ErrorBoundary
					fallback={null}
					resetKey={`${geometryDialogState.mode}:${geometryDialogState.replaceFrom ?? "new"}`}
				>
					<Suspense fallback={null}>
						<LazyGeometryBuilderDialog
							open
							onOpenChange={(open) => {
								if (!open) {
									setGeometryDialogState(null)
									editor.viewRef.current?.focus()
								}
							}}
							mode={geometryDialogState.mode}
							initialSpec={geometryDialogState.initialSpec}
							copy={resolvedGeometryCopy}
							container={portalContainer}
							onGenerateFromPrompt={onGenerateGeometryFromPrompt}
							onApply={handleApplyGeometrySpec}
							onApplyRawFence={handleApplyRawStemFence}
						/>
					</Suspense>
				</ErrorBoundary>
			) : null}
		</div>
	)
}
