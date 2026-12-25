import {
	buildFallbackLinkPreviewMetadata,
	formatLinkPreviewComarkBlock,
	type LinkPreviewMetadata,
	parseLinkPreviewComarkBlock,
	validatePublicLinkPreviewUrl
} from "@ahademy/domain"
import { EditorSelection } from "@codemirror/state"
import type { EditorView } from "@codemirror/view"
import {
	AlertTriangle,
	ArrowDown,
	ArrowUp,
	Clipboard,
	Code2,
	Copy,
	GripVertical,
	Heading1,
	Heading2,
	Heading3,
	Link2,
	List,
	ListOrdered,
	ListTodo,
	Loader2,
	Pilcrow,
	Plus,
	Quote,
	Shapes,
	Sigma,
	Trash2,
	X
} from "lucide-react"
import {
	type FormEvent,
	type PointerEvent as ReactPointerEvent,
	type ReactNode,
	type RefObject,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState
} from "react"
import { createPortal } from "react-dom"
import { Button } from "../components/button"
import { Input } from "../components/input"
import { Popover, PopoverPopup, PopoverPortal, PopoverPositioner } from "../components/popover"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../components/tooltip"
import {
	type EditorOverlayPosition,
	UiEditorCommandMenu,
	type UiEditorCommandItem
} from "../components/ui-editor-overlays"
import { resolvePortalContainer, usePortalContainer } from "../lib/portal-provider"
import { cn } from "../lib/utils"
import {
	deleteMarkdownBlock,
	duplicateMarkdownBlock,
	extractStandaloneHttpsUrl,
	findBlockAtLine,
	findBlockAtPos,
	insertEmptyBlockBelow,
	type MarkdownBlock,
	type MarkdownBlockEditResult,
	type MarkdownBlockKind,
	type MarkdownBlockTurnTarget,
	moveMarkdownBlock,
	turnMarkdownBlockInto
} from "./stem-block-model"
import { getCachedMarkdownBlocks, setHighlightedBlockRangeEffect } from "./stem-live-preview"

export interface StemEditorBlockCopy {
	readonly addTooltip: string
	readonly addAria: string
	readonly dragTooltip: string
	readonly dragAria: string
	readonly menuAria: string
	readonly menuSearchPlaceholder: string
	readonly menuEmpty: string
	readonly groupActions: string
	readonly groupTurnInto: string
	readonly actionDuplicate: string
	readonly actionMoveUp: string
	readonly actionMoveDown: string
	readonly actionCopy: string
	readonly actionDelete: string
	readonly turnParagraph: string
	readonly turnH1: string
	readonly turnH2: string
	readonly turnH3: string
	readonly turnBullet: string
	readonly turnNumbered: string
	readonly turnTodo: string
	readonly turnQuote: string
	readonly turnCode: string
	readonly turnDivider: string
	readonly turnMath: string
	readonly turnTrap: string
	readonly turnLinkPreview: string
	readonly defaultTrapTitle: string
	readonly linkPreviewPopoverTitle: string
	readonly linkPreviewUrlPlaceholder: string
	readonly linkPreviewInsertBtn: string
	readonly linkPreviewFetching: string
	readonly linkPreviewInvalidUrl: string
	readonly linkPreviewCancelBtn: string
	readonly linkPreviewPastePrompt: string
	readonly linkPreviewPasteCreateBtn: string
	readonly linkPreviewPasteDismissBtn: string
	readonly editGeometry?: string | undefined
}

export const DEFAULT_STEM_EDITOR_BLOCK_COPY: StemEditorBlockCopy = {
	addTooltip: "Click to add a block below",
	addAria: "Add block below",
	dragTooltip: "Drag to move · Click or ⌘/ to open menu",
	dragAria: "Drag to reorder or open block menu",
	menuAria: "Block actions menu",
	menuSearchPlaceholder: "Search actions...",
	menuEmpty: "No matching actions",
	groupActions: "Block actions",
	groupTurnInto: "Turn into",
	actionDuplicate: "Duplicate",
	actionMoveUp: "Move up",
	actionMoveDown: "Move down",
	actionCopy: "Copy block Markdown",
	actionDelete: "Delete",
	turnParagraph: "Text",
	turnH1: "Heading 1",
	turnH2: "Heading 2",
	turnH3: "Heading 3",
	turnBullet: "Bullet list",
	turnNumbered: "Numbered list",
	turnTodo: "To-do list",
	turnQuote: "Quote",
	turnCode: "Code block",
	turnDivider: "Divider",
	turnMath: "Display math",
	turnTrap: "Callout / Trap alert",
	turnLinkPreview: "Link preview card",
	defaultTrapTitle: "Note",
	linkPreviewPopoverTitle: "Insert link preview card",
	linkPreviewUrlPlaceholder: "Paste an https:// URL...",
	linkPreviewInsertBtn: "Create card",
	linkPreviewFetching: "Fetching page preview...",
	linkPreviewInvalidUrl: "Only valid public https:// links are supported.",
	linkPreviewCancelBtn: "Cancel",
	linkPreviewPastePrompt: "Turn pasted URL into a link preview card?",
	linkPreviewPasteCreateBtn: "Create preview card",
	linkPreviewPasteDismissBtn: "Keep plain link",
	editGeometry: "Edit geometry"
}

export function resolveStemEditorBlockCopy(
	override?: Partial<StemEditorBlockCopy> | undefined
): StemEditorBlockCopy {
	if (override === undefined) {
		return DEFAULT_STEM_EDITOR_BLOCK_COPY
	}
	return {
		addTooltip: override.addTooltip ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.addTooltip,
		addAria: override.addAria ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.addAria,
		dragTooltip: override.dragTooltip ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.dragTooltip,
		dragAria: override.dragAria ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.dragAria,
		menuAria: override.menuAria ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.menuAria,
		menuSearchPlaceholder:
			override.menuSearchPlaceholder ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.menuSearchPlaceholder,
		menuEmpty: override.menuEmpty ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.menuEmpty,
		groupActions: override.groupActions ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.groupActions,
		groupTurnInto: override.groupTurnInto ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.groupTurnInto,
		actionDuplicate: override.actionDuplicate ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.actionDuplicate,
		actionMoveUp: override.actionMoveUp ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.actionMoveUp,
		actionMoveDown: override.actionMoveDown ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.actionMoveDown,
		actionCopy: override.actionCopy ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.actionCopy,
		actionDelete: override.actionDelete ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.actionDelete,
		turnParagraph: override.turnParagraph ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnParagraph,
		turnH1: override.turnH1 ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnH1,
		turnH2: override.turnH2 ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnH2,
		turnH3: override.turnH3 ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnH3,
		turnBullet: override.turnBullet ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnBullet,
		turnNumbered: override.turnNumbered ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnNumbered,
		turnTodo: override.turnTodo ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnTodo,
		turnQuote: override.turnQuote ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnQuote,
		turnCode: override.turnCode ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnCode,
		turnDivider: override.turnDivider ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnDivider,
		turnMath: override.turnMath ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnMath,
		turnTrap: override.turnTrap ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnTrap,
		turnLinkPreview: override.turnLinkPreview ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.turnLinkPreview,
		defaultTrapTitle: override.defaultTrapTitle ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.defaultTrapTitle,
		linkPreviewPopoverTitle:
			override.linkPreviewPopoverTitle ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.linkPreviewPopoverTitle,
		linkPreviewUrlPlaceholder:
			override.linkPreviewUrlPlaceholder ??
			DEFAULT_STEM_EDITOR_BLOCK_COPY.linkPreviewUrlPlaceholder,
		linkPreviewInsertBtn:
			override.linkPreviewInsertBtn ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.linkPreviewInsertBtn,
		linkPreviewFetching:
			override.linkPreviewFetching ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.linkPreviewFetching,
		linkPreviewInvalidUrl:
			override.linkPreviewInvalidUrl ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.linkPreviewInvalidUrl,
		linkPreviewCancelBtn:
			override.linkPreviewCancelBtn ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.linkPreviewCancelBtn,
		linkPreviewPastePrompt:
			override.linkPreviewPastePrompt ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.linkPreviewPastePrompt,
		linkPreviewPasteCreateBtn:
			override.linkPreviewPasteCreateBtn ??
			DEFAULT_STEM_EDITOR_BLOCK_COPY.linkPreviewPasteCreateBtn,
		linkPreviewPasteDismissBtn:
			override.linkPreviewPasteDismissBtn ??
			DEFAULT_STEM_EDITOR_BLOCK_COPY.linkPreviewPasteDismissBtn,
		editGeometry: override.editGeometry ?? DEFAULT_STEM_EDITOR_BLOCK_COPY.editGeometry
	}
}

export interface SimpleScreenRect {
	readonly left: number
	readonly top: number
	readonly right: number
	readonly bottom: number
	readonly width: number
	readonly height: number
}

export interface BlockActionMenuRequest {
	readonly blockIndex: number
	readonly position: EditorOverlayPosition
}

export type LinkPreviewPopoverRequest =
	| {
			readonly mode: "insert-at"
			readonly from: number
			readonly to: number
			readonly anchorRect: SimpleScreenRect | null
	  }
	| {
			readonly mode: "replace-block"
			readonly blockIndex: number
			readonly from: number
			readonly to: number
			readonly originalText: string
			readonly anchorRect: SimpleScreenRect | null
	  }

export interface PastedLinkOffer {
	readonly url: string
	readonly canonicalUrl: string
	readonly hostname: string
	readonly lineNumber: number
}

const SLASH_BLOCK_COPY_RESOLVERS: Readonly<Record<string, (copy: StemEditorBlockCopy) => string>> =
	{
		"block-h1": (copy) => copy.turnH1,
		"block-h2": (copy) => copy.turnH2,
		"block-h3": (copy) => copy.turnH3,
		"block-bullet": (copy) => copy.turnBullet,
		"block-numbered": (copy) => copy.turnNumbered,
		"block-todo": (copy) => copy.turnTodo,
		"block-quote": (copy) => copy.turnQuote,
		"block-code": (copy) => copy.turnCode,
		"block-divider": (copy) => copy.turnDivider,
		"block-link-preview": (copy) => copy.turnLinkPreview
	}

export function resolveSlashBlockLabel(
	commandId: string,
	copy: StemEditorBlockCopy
): string | null {
	const resolver = SLASH_BLOCK_COPY_RESOLVERS[commandId]
	return resolver !== undefined ? resolver(copy) : null
}

interface BlockDragState {
	readonly blockIndex: number
	readonly blockKind: MarkdownBlockKind
	readonly blockHeadingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined
	readonly blockText: string
	readonly grabStartX: number
	readonly grabStartY: number
	readonly originLeft: number
	readonly originTop: number
	readonly blockWidth: number
	readonly pointerX: number
	readonly pointerY: number
	readonly dropGapIndex: number
	readonly dropIndicatorTopPx: number
}

interface BlockVerticalBounds {
	readonly top: number
	readonly bottom: number
	readonly height: number
	readonly firstLineHeight: number
}

const DRAG_DISTANCE_THRESHOLD_PX = 4

const TURN_ACTION_TARGET_MAP: Readonly<Record<string, MarkdownBlockTurnTarget>> = {
	"turn-paragraph": "paragraph",
	"turn-heading1": "heading1",
	"turn-heading2": "heading2",
	"turn-heading3": "heading3",
	"turn-bullet": "bullet_list_item",
	"turn-numbered": "numbered_list_item",
	"turn-todo": "todo_list_item",
	"turn-quote": "blockquote",
	"turn-code": "fenced_code",
	"turn-math": "display_math",
	"turn-trap": "trap_alert"
}

export function applyBlockEditResult(
	view: EditorView,
	result: MarkdownBlockEditResult,
	userEvent: string
): void {
	const currentDoc = view.state.doc.toString()
	const nextDoc = result.nextDoc
	let prefixLen = 0
	const minLen = Math.min(currentDoc.length, nextDoc.length)
	while (prefixLen < minLen && currentDoc.charCodeAt(prefixLen) === nextDoc.charCodeAt(prefixLen)) {
		prefixLen += 1
	}
	let suffixLen = 0
	while (
		suffixLen < minLen - prefixLen &&
		currentDoc.charCodeAt(currentDoc.length - 1 - suffixLen) ===
			nextDoc.charCodeAt(nextDoc.length - 1 - suffixLen)
	) {
		suffixLen += 1
	}
	const from = prefixLen
	const to = currentDoc.length - suffixLen
	const insert = nextDoc.slice(prefixLen, nextDoc.length - suffixLen)
	const clampedAnchor = Math.max(0, Math.min(nextDoc.length, result.selectionAnchor))
	const clampedHead =
		result.selectionHead !== undefined
			? Math.max(0, Math.min(nextDoc.length, result.selectionHead))
			: clampedAnchor

	view.dispatch({
		...(from === to && insert.length === 0 ? {} : { changes: { from, to, insert } }),
		selection: EditorSelection.range(clampedAnchor, clampedHead),
		effects: setHighlightedBlockRangeEffect.of(null),
		scrollIntoView: true,
		userEvent
	})
	view.focus()
}

export function duplicateActiveMarkdownBlock(view: EditorView): boolean {
	const doc = view.state.doc.toString()
	const blocks = getCachedMarkdownBlocks(view.state.doc)
	const activeBlock = findBlockAtPos(blocks, view.state.selection.main.head)
	if (activeBlock === null) {
		return false
	}
	const result = duplicateMarkdownBlock(doc, activeBlock.index)
	if (result === null) {
		return false
	}
	applyBlockEditResult(view, result, "input")
	return true
}

export function moveActiveMarkdownBlock(view: EditorView, direction: "up" | "down"): boolean {
	const doc = view.state.doc.toString()
	const blocks = getCachedMarkdownBlocks(view.state.doc)
	const activeBlock = findBlockAtPos(blocks, view.state.selection.main.head)
	if (activeBlock === null) {
		return false
	}
	const targetGap = direction === "up" ? activeBlock.index - 1 : activeBlock.index + 2
	const result = moveMarkdownBlock(doc, activeBlock.index, targetGap)
	if (result !== null) {
		applyBlockEditResult(view, result, "move")
	}
	return true
}

export function computeBlockMenuRequestAtCursor(view: EditorView): BlockActionMenuRequest | null {
	const blocks = getCachedMarkdownBlocks(view.state.doc)
	const head = view.state.selection.main.head
	const activeBlock = findBlockAtPos(blocks, head)
	if (activeBlock === null) {
		return null
	}
	const coords = view.coordsAtPos(head)
	const hasVisibleCoords =
		coords !== null && (coords.left !== 0 || coords.top !== 0 || coords.bottom !== 0)
	if (hasVisibleCoords) {
		return {
			blockIndex: activeBlock.index,
			position: {
				left: coords.left,
				top: coords.bottom + 6,
				anchorTop: coords.top
			}
		}
	}
	const editorRect = view.dom.getBoundingClientRect()
	return {
		blockIndex: activeBlock.index,
		position: {
			left: editorRect.left + 16,
			top: editorRect.top + 42,
			anchorTop: editorRect.top + 12
		}
	}
}

export function toSimpleScreenRect(
	rect: {
		readonly left: number
		readonly top: number
		readonly right: number
		readonly bottom: number
		readonly width: number
		readonly height: number
	} | null
): SimpleScreenRect | null {
	if (rect === null) {
		return null
	}
	if (
		rect.left === 0 &&
		rect.top === 0 &&
		rect.right === 0 &&
		rect.bottom === 0 &&
		rect.width === 0 &&
		rect.height === 0
	) {
		return null
	}
	return {
		left: rect.left,
		top: rect.top,
		right: rect.right,
		bottom: rect.bottom,
		width: rect.width,
		height: rect.height
	}
}

async function resolveLinkPreviewComarkBlock(
	rawUrl: string,
	onUnfurlLinkPreview?: ((url: string) => Promise<LinkPreviewMetadata | null>) | undefined
): Promise<string | null> {
	const validated = validatePublicLinkPreviewUrl(rawUrl)
	if (!validated.ok) {
		return null
	}
	let unfurled: LinkPreviewMetadata | null = null
	if (onUnfurlLinkPreview !== undefined) {
		unfurled = await Promise.resolve()
			.then(() => onUnfurlLinkPreview(validated.url))
			.catch(() => null)
	}
	const metadata = unfurled ?? buildFallbackLinkPreviewMetadata(validated.url)
	if (metadata === null) {
		return null
	}
	const comark = formatLinkPreviewComarkBlock(metadata)
	return comark.length > 0 ? comark : null
}

function computeBlockVerticalBounds(
	view: EditorView,
	surfaceEl: HTMLElement | null,
	block: MarkdownBlock,
	rects?: { readonly surfaceRect: DOMRect | undefined; readonly scrollRect: DOMRect }
): BlockVerticalBounds {
	const docLen = view.state.doc.length
	const safeFrom = Math.max(0, Math.min(docLen, block.from))
	const safeTo = Math.max(safeFrom, Math.min(docLen, block.to))
	const startLineBlock = view.lineBlockAt(safeFrom)
	const endLineBlock = view.lineBlockAt(safeTo)
	const surfaceRect = rects !== undefined ? rects.surfaceRect : surfaceEl?.getBoundingClientRect()
	const scrollRect = rects !== undefined ? rects.scrollRect : view.scrollDOM.getBoundingClientRect()
	const hasRealLayout =
		surfaceRect !== undefined &&
		(surfaceRect.height > 0 || surfaceRect.width > 0 || scrollRect.height > 0)

	if (!hasRealLayout) {
		const fallbackTop = startLineBlock.top > 0 ? startLineBlock.top + 12 : 12
		const fallbackFirstLineHeight = startLineBlock.height > 0 ? startLineBlock.height : 24
		const fallbackHeight = Math.max(
			fallbackFirstLineHeight,
			endLineBlock.bottom - startLineBlock.top
		)
		return {
			top: fallbackTop,
			bottom: fallbackTop + fallbackHeight,
			height: fallbackHeight,
			firstLineHeight: fallbackFirstLineHeight
		}
	}

	const paddingTop = view.documentPadding.top > 0 ? view.documentPadding.top : 12
	const offsetToSurfaceTop = scrollRect.top - surfaceRect.top + paddingTop
	const top = startLineBlock.top - view.scrollDOM.scrollTop + offsetToSurfaceTop
	const bottom = endLineBlock.bottom - view.scrollDOM.scrollTop + offsetToSurfaceTop
	const firstLineHeight = startLineBlock.height > 0 ? startLineBlock.height : 24
	const height = Math.max(firstLineHeight, bottom - top)
	return {
		top,
		bottom: top + height,
		height,
		firstLineHeight
	}
}

function computeGutterTopPx(bounds: BlockVerticalBounds): number {
	if (bounds.firstLineHeight > 44) {
		return Math.max(4, Math.round(bounds.top + 6))
	}
	return Math.max(4, Math.round(bounds.top + Math.max(0, (bounds.firstLineHeight - 24) / 2)))
}

function findBlockIndexFromPointerY(
	view: EditorView,
	surfaceEl: HTMLElement | null,
	clientY: number
): number | null {
	const blocks = getCachedMarkdownBlocks(view.state.doc)
	if (blocks.length === 0) {
		return null
	}
	const contentRect = view.contentDOM.getBoundingClientRect()
	const primaryPos = view.posAtCoords({ x: contentRect.left + 20, y: clientY })
	const resolvedPos =
		primaryPos ??
		(contentRect.width > 80 ? view.posAtCoords({ x: contentRect.left + 64, y: clientY }) : null)
	if (resolvedPos !== null) {
		const lineNumber = view.state.doc.lineAt(resolvedPos).number
		const matched = findBlockAtLine(blocks, lineNumber)
		if (matched !== null) {
			return matched.index
		}
	}

	const surfaceRect = surfaceEl?.getBoundingClientRect()
	if (surfaceRect === undefined || surfaceRect.height === 0) {
		return null
	}
	const scrollRect = view.scrollDOM.getBoundingClientRect()
	const measuredRects = { surfaceRect, scrollRect }
	const relativeY = clientY - surfaceRect.top
	let bestBlock = blocks[0]
	let bestDist = Number.POSITIVE_INFINITY
	for (const block of blocks) {
		const bounds = computeBlockVerticalBounds(view, surfaceEl, block, measuredRects)
		if (relativeY >= bounds.top && relativeY <= bounds.bottom) {
			return block.index
		}
		const dist = relativeY < bounds.top ? bounds.top - relativeY : relativeY - bounds.bottom
		if (dist < bestDist) {
			bestDist = dist
			bestBlock = block
		}
	}
	return bestBlock?.index ?? null
}

function computeDropTargetFromPointerY(
	view: EditorView,
	surfaceEl: HTMLElement | null,
	blocks: ReadonlyArray<MarkdownBlock>,
	clientY: number
): { readonly gapIndex: number; readonly indicatorTopPx: number } {
	if (blocks.length === 0) {
		return { gapIndex: 0, indicatorTopPx: 12 }
	}
	const surfaceRect = surfaceEl?.getBoundingClientRect()
	const scrollRect = view.scrollDOM.getBoundingClientRect()
	const measuredRects = { surfaceRect, scrollRect }
	const surfaceTop = surfaceRect?.top ?? 0
	const relativeY = clientY - surfaceTop
	const allBounds = blocks.map((block) =>
		computeBlockVerticalBounds(view, surfaceEl, block, measuredRects)
	)

	let gapIndex = blocks.length
	for (let i = 0; i < allBounds.length; i += 1) {
		const bounds = allBounds[i]
		if (bounds === undefined) {
			continue
		}
		const midpoint = bounds.top + bounds.height / 2
		if (relativeY < midpoint) {
			gapIndex = i
			break
		}
	}

	let indicatorTopPx = 12
	if (gapIndex === 0) {
		const first = allBounds[0]
		indicatorTopPx = first !== undefined ? Math.max(2, Math.round(first.top - 3)) : 2
	} else if (gapIndex >= allBounds.length) {
		const last = allBounds[allBounds.length - 1]
		indicatorTopPx = last !== undefined ? Math.round(last.bottom + 3) : 12
	} else {
		const prev = allBounds[gapIndex - 1]
		const next = allBounds[gapIndex]
		if (prev !== undefined && next !== undefined) {
			indicatorTopPx = Math.round((prev.bottom + next.top) / 2)
		}
	}

	return { gapIndex, indicatorTopPx }
}

function renderBlockMenuActionIcon(item: UiEditorCommandItem): ReactNode {
	switch (item.id) {
		case "block-edit-geometry":
			return <Shapes className="size-3.5" aria-hidden="true" />
		case "block-duplicate":
			return <Copy className="size-3.5" aria-hidden="true" />
		case "block-move-up":
			return <ArrowUp className="size-3.5" aria-hidden="true" />
		case "block-move-down":
			return <ArrowDown className="size-3.5" aria-hidden="true" />
		case "block-copy":
			return <Clipboard className="size-3.5" aria-hidden="true" />
		case "block-delete":
			return <Trash2 className="size-3.5 text-destructive" aria-hidden="true" />
		case "turn-paragraph":
			return <Pilcrow className="size-3.5" aria-hidden="true" />
		case "turn-heading1":
			return <Heading1 className="size-3.5" aria-hidden="true" />
		case "turn-heading2":
			return <Heading2 className="size-3.5" aria-hidden="true" />
		case "turn-heading3":
			return <Heading3 className="size-3.5" aria-hidden="true" />
		case "turn-bullet":
			return <List className="size-3.5" aria-hidden="true" />
		case "turn-numbered":
			return <ListOrdered className="size-3.5" aria-hidden="true" />
		case "turn-todo":
			return <ListTodo className="size-3.5" aria-hidden="true" />
		case "turn-quote":
			return <Quote className="size-3.5" aria-hidden="true" />
		case "turn-code":
			return <Code2 className="size-3.5" aria-hidden="true" />
		case "turn-math":
			return <Sigma className="size-3.5" aria-hidden="true" />
		case "turn-trap":
			return <AlertTriangle className="size-3.5" aria-hidden="true" />
		case "turn-link-preview":
			return <Link2 className="size-3.5" aria-hidden="true" />
		default:
			return item.badge ?? null
	}
}

function renderDragGhostContent(
	kind: MarkdownBlockKind,
	text: string,
	headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined
): ReactNode {
	if (kind === "divider") {
		return <hr className="my-2 border-t border-border" />
	}
	if (kind === "heading") {
		const sizeClass =
			headingLevel === 1
				? "text-[1.45em] leading-[1.3]"
				: headingLevel === 2
					? "text-[1.25em] leading-[1.35]"
					: headingLevel === 3
						? "text-[1.1em] leading-[1.4]"
						: "text-[1em] leading-[1.5]"
		return (
			<div
				className={cn(
					"max-h-[55vh] overflow-hidden font-display font-bold tracking-[-0.01em] whitespace-pre-wrap",
					sizeClass
				)}
			>
				{text}
			</div>
		)
	}
	if (kind === "link_preview") {
		const meta = parseLinkPreviewComarkBlock(text)
		if (meta !== null) {
			const hostname = URL.canParse(meta.url) ? new URL(meta.url).hostname : meta.url
			return (
				<div className="min-w-0 space-y-0.5 rounded border border-border/60 bg-background/80 px-3 py-2">
					<div className="truncate text-sm font-semibold text-foreground">
						{meta.title || hostname}
					</div>
					<div className="truncate font-mono text-[11px] text-muted-foreground">{hostname}</div>
				</div>
			)
		}
	}
	if (kind === "fenced_code" || kind === "display_math") {
		return (
			<pre className="m-0 max-h-[55vh] overflow-hidden rounded bg-muted/80 px-3 py-2 font-mono text-[0.86em] leading-[1.7] whitespace-pre-wrap">
				{text}
			</pre>
		)
	}
	if (kind === "blockquote") {
		return (
			<div className="max-h-[55vh] overflow-hidden border-l-[3px] border-border pl-3 font-sans text-sm leading-[1.7] text-muted-foreground whitespace-pre-wrap">
				{text}
			</div>
		)
	}
	return (
		<div className="max-h-[55vh] overflow-hidden font-sans text-sm leading-[1.7] whitespace-pre-wrap">
			{text}
		</div>
	)
}

export function StemEditorBlockGutter({
	enabled,
	isEditorMounted,
	variant,
	viewRef,
	surfaceContainerRef,
	dragHandleRef,
	cursorBlockIndex,
	layoutSyncRef,
	blockMenuRequest,
	copy,
	onOpenBlockMenu,
	onCloseBlockMenu
}: {
	readonly enabled: boolean
	readonly isEditorMounted: boolean
	readonly variant: "composer" | "document"
	readonly viewRef: RefObject<EditorView | null>
	readonly surfaceContainerRef: RefObject<HTMLDivElement | null>
	readonly dragHandleRef: RefObject<HTMLButtonElement | null>
	readonly cursorBlockIndex: number
	readonly layoutSyncRef?: RefObject<(() => void) | null> | undefined
	readonly blockMenuRequest: BlockActionMenuRequest | null
	readonly copy: StemEditorBlockCopy
	readonly onOpenBlockMenu: (request: BlockActionMenuRequest) => void
	readonly onCloseBlockMenu: () => void
}) {
	const portalContainer = usePortalContainer()
	const [hoveredBlockIndex, setHoveredBlockIndex] = useState<number | null>(null)
	const [isSurfaceHovered, setIsSurfaceHovered] = useState(false)
	const [dragState, setDragState] = useState<BlockDragState | null>(null)
	const [gutterTopPx, setGutterTopPx] = useState(12)
	const [isOutOfViewport, setIsOutOfViewport] = useState(false)

	const gutterRef = useRef<HTMLDivElement | null>(null)
	const dragCleanupRef = useRef<(() => void) | null>(null)
	const suppressNextClickRef = useRef(false)
	const hoveredBlockIndexRef = useRef<number | null>(null)
	const isSurfaceHoveredRef = useRef(false)
	const gutterTopPxRef = useRef(12)
	const isOutOfViewportRef = useRef(false)
	const pendingHoverYRef = useRef<number | null>(null)
	const hoverRafRef = useRef<number | null>(null)
	const recomputeRafRef = useRef<number | null>(null)
	const dragStateRef = useRef<BlockDragState | null>(null)
	const menuRequestRef = useRef<BlockActionMenuRequest | null>(null)
	const onOpenBlockMenuRef = useRef(onOpenBlockMenu)
	const onCloseBlockMenuRef = useRef(onCloseBlockMenu)

	useLayoutEffect(() => {
		hoveredBlockIndexRef.current = hoveredBlockIndex
		isSurfaceHoveredRef.current = isSurfaceHovered
		gutterTopPxRef.current = gutterTopPx
		isOutOfViewportRef.current = isOutOfViewport
		dragStateRef.current = dragState
		menuRequestRef.current = blockMenuRequest
		onOpenBlockMenuRef.current = onOpenBlockMenu
		onCloseBlockMenuRef.current = onCloseBlockMenu
	})

	const activeBlockIndex =
		dragState?.blockIndex ?? blockMenuRequest?.blockIndex ?? hoveredBlockIndex ?? cursorBlockIndex

	const recomputeGutterPosition = () => {
		const view = viewRef.current
		const surfaceEl = surfaceContainerRef.current
		if (view === null || !enabled) {
			return
		}
		const blocks = getCachedMarkdownBlocks(view.state.doc)
		const clampedIndex = Math.max(0, Math.min(blocks.length - 1, activeBlockIndex))
		const targetBlock = blocks[clampedIndex]
		if (targetBlock === undefined) {
			return
		}
		const surfaceRect = surfaceEl?.getBoundingClientRect()
		const scrollRect = view.scrollDOM.getBoundingClientRect()
		const bounds = computeBlockVerticalBounds(view, surfaceEl, targetBlock, {
			surfaceRect,
			scrollRect
		})
		const nextTop = computeGutterTopPx(bounds)
		if (nextTop !== gutterTopPxRef.current) {
			gutterTopPxRef.current = nextTop
			setGutterTopPx(nextTop)
		}

		let nextOffscreen = false
		if (surfaceRect !== undefined && surfaceRect.height > 0) {
			const offscreen = bounds.bottom < 0 || bounds.top > surfaceRect.height
			nextOffscreen = offscreen && dragStateRef.current === null && menuRequestRef.current === null
		}
		if (nextOffscreen !== isOutOfViewportRef.current) {
			isOutOfViewportRef.current = nextOffscreen
			setIsOutOfViewport(nextOffscreen)
		}
	}

	const recomputeGutterPositionRef = useRef(recomputeGutterPosition)
	const scheduleRecomputeGutterPositionRef = useRef<() => void>(() => {})

	useLayoutEffect(() => {
		recomputeGutterPositionRef.current = recomputeGutterPosition
	})

	useLayoutEffect(() => {
		const schedule = () => {
			if (typeof requestAnimationFrame !== "function") {
				recomputeGutterPositionRef.current()
				return
			}
			if (recomputeRafRef.current !== null) {
				return
			}
			recomputeRafRef.current = requestAnimationFrame(() => {
				recomputeRafRef.current = null
				recomputeGutterPositionRef.current()
			})
		}
		scheduleRecomputeGutterPositionRef.current = schedule
		if (layoutSyncRef !== undefined) {
			layoutSyncRef.current = schedule
		}
		return () => {
			if (layoutSyncRef !== undefined) {
				layoutSyncRef.current = null
			}
			if (recomputeRafRef.current !== null && typeof cancelAnimationFrame === "function") {
				cancelAnimationFrame(recomputeRafRef.current)
				recomputeRafRef.current = null
			}
		}
	}, [layoutSyncRef])

	useLayoutEffect(() => {
		if (!enabled || !isEditorMounted) {
			return
		}
		recomputeGutterPositionRef.current()
	}, [enabled, isEditorMounted, activeBlockIndex])

	useEffect(() => {
		if (!enabled || !isEditorMounted) {
			return
		}
		const view = viewRef.current
		const surfaceEl = surfaceContainerRef.current
		if (view === null || surfaceEl === null) {
			return
		}

		const flushPendingHover = () => {
			hoverRafRef.current = null
			const clientY = pendingHoverYRef.current
			pendingHoverYRef.current = null
			if (clientY === null || dragStateRef.current !== null || menuRequestRef.current !== null) {
				return
			}
			const nextIndex = findBlockIndexFromPointerY(view, surfaceEl, clientY)
			if (nextIndex !== null && nextIndex !== hoveredBlockIndexRef.current) {
				hoveredBlockIndexRef.current = nextIndex
				setHoveredBlockIndex(nextIndex)
			}
		}

		const handlePointerMove = (event: PointerEvent) => {
			if (!isSurfaceHoveredRef.current) {
				isSurfaceHoveredRef.current = true
				setIsSurfaceHovered(true)
			}
			if (dragStateRef.current !== null || menuRequestRef.current !== null) {
				return
			}
			if (
				gutterRef.current !== null &&
				event.target instanceof Node &&
				gutterRef.current.contains(event.target)
			) {
				return
			}
			pendingHoverYRef.current = event.clientY
			if (typeof requestAnimationFrame !== "function") {
				flushPendingHover()
				return
			}
			if (hoverRafRef.current === null) {
				hoverRafRef.current = requestAnimationFrame(flushPendingHover)
			}
		}

		const handlePointerLeave = () => {
			pendingHoverYRef.current = null
			if (hoverRafRef.current !== null && typeof cancelAnimationFrame === "function") {
				cancelAnimationFrame(hoverRafRef.current)
				hoverRafRef.current = null
			}
			if (isSurfaceHoveredRef.current) {
				isSurfaceHoveredRef.current = false
				setIsSurfaceHovered(false)
			}
			if (
				dragStateRef.current === null &&
				menuRequestRef.current === null &&
				hoveredBlockIndexRef.current !== null
			) {
				hoveredBlockIndexRef.current = null
				setHoveredBlockIndex(null)
			}
		}

		const handleScrollOrResize = () => {
			scheduleRecomputeGutterPositionRef.current()
		}

		let resizeObserver: ResizeObserver | null = null
		if (typeof ResizeObserver !== "undefined") {
			resizeObserver = new ResizeObserver(handleScrollOrResize)
			resizeObserver.observe(surfaceEl)
		}

		surfaceEl.addEventListener("pointermove", handlePointerMove)
		surfaceEl.addEventListener("pointerleave", handlePointerLeave)
		view.scrollDOM.addEventListener("scroll", handleScrollOrResize, { passive: true })
		window.addEventListener("resize", handleScrollOrResize)

		return () => {
			pendingHoverYRef.current = null
			if (hoverRafRef.current !== null && typeof cancelAnimationFrame === "function") {
				cancelAnimationFrame(hoverRafRef.current)
				hoverRafRef.current = null
			}
			resizeObserver?.disconnect()
			surfaceEl.removeEventListener("pointermove", handlePointerMove)
			surfaceEl.removeEventListener("pointerleave", handlePointerLeave)
			view.scrollDOM.removeEventListener("scroll", handleScrollOrResize)
			window.removeEventListener("resize", handleScrollOrResize)
		}
	}, [enabled, isEditorMounted, surfaceContainerRef, viewRef])

	useEffect(() => {
		if (!enabled || !isEditorMounted) {
			dragCleanupRef.current?.()
			dragCleanupRef.current = null
		}
	}, [enabled, isEditorMounted])

	useEffect(() => {
		return () => {
			dragCleanupRef.current?.()
			dragCleanupRef.current = null
		}
	}, [])

	if (!enabled || !isEditorMounted) {
		return null
	}

	const resolveCurrentTargetBlock = (): MarkdownBlock | null => {
		const view = viewRef.current
		if (view === null) {
			return null
		}
		const blocks = getCachedMarkdownBlocks(view.state.doc)
		const pinnedIndex =
			dragStateRef.current?.blockIndex ??
			menuRequestRef.current?.blockIndex ??
			hoveredBlockIndexRef.current
		if (pinnedIndex !== null && pinnedIndex !== undefined) {
			const clampedIndex = Math.max(0, Math.min(blocks.length - 1, pinnedIndex))
			return blocks[clampedIndex] ?? null
		}
		return findBlockAtPos(blocks, view.state.selection.main.head) ?? blocks[0] ?? null
	}

	const handleAddBlockClick = () => {
		const view = viewRef.current
		const block = resolveCurrentTargetBlock()
		if (view === null || block === null) {
			return
		}
		onCloseBlockMenu()
		const result = insertEmptyBlockBelow(view.state.doc.toString(), block.index, "/")
		if (result === null) {
			return
		}
		applyBlockEditResult(view, result, "input")
	}

	const toggleMenuAtHandle = (blockIndex: number, handleEl: HTMLButtonElement) => {
		const currentMenu = menuRequestRef.current
		if (currentMenu !== null && currentMenu.blockIndex === blockIndex) {
			onCloseBlockMenuRef.current()
			return
		}
		const rect = handleEl.getBoundingClientRect()
		onOpenBlockMenuRef.current({
			blockIndex,
			position: {
				left: rect.left,
				top: rect.bottom + 6,
				anchorTop: rect.top
			}
		})
	}

	const handleDragHandlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
		if (event.button !== 0) {
			return
		}
		const view = viewRef.current
		const block = resolveCurrentTargetBlock()
		if (view === null || block === null) {
			return
		}
		event.preventDefault()
		event.stopPropagation()
		suppressNextClickRef.current = false
		dragCleanupRef.current?.()

		const handleEl = event.currentTarget
		const pointerId = event.pointerId
		if (typeof handleEl.setPointerCapture === "function") {
			try {
				handleEl.setPointerCapture(pointerId)
			} catch {
				// Synthetic jsdom pointer events may not have an active pointerId.
			}
		}

		const startX = event.clientX
		const startY = event.clientY
		const dragBlockIndex = block.index
		const dragBlockKind = block.kind
		const dragBlockHeadingLevel = block.headingLevel
		const dragBlockText = block.text
		const startLine = block.startLine
		const endLine = block.endLine
		const snapshotBlocks = getCachedMarkdownBlocks(view.state.doc)
		const gutterOffset = variant === "document" ? 50 : 46
		const blockBounds = computeBlockVerticalBounds(view, surfaceContainerRef.current, block)
		const surfaceRect = surfaceContainerRef.current?.getBoundingClientRect()
		const contentRect = view.contentDOM.getBoundingClientRect()
		const firstLineFrom = view.state.doc.line(startLine).from
		const firstLineCoords =
			typeof view.coordsAtPos === "function" ? view.coordsAtPos(firstLineFrom) : null
		const originLeft =
			firstLineCoords !== null && firstLineCoords.left > 0
				? firstLineCoords.left
				: surfaceRect !== undefined && surfaceRect.width > 0
					? surfaceRect.left + gutterOffset
					: startX
		const originTop =
			surfaceRect !== undefined && surfaceRect.height > 0
				? surfaceRect.top + blockBounds.top
				: startY - 12
		const trailingPadding = variant === "document" ? 20 : 14
		const blockWidth =
			contentRect.width > gutterOffset + trailingPadding + 40
				? Math.round(contentRect.width - gutterOffset - trailingPadding)
				: 380
		let hasDragged = false
		let latestGapIndex = dragBlockIndex
		let didLockBodySelection = false
		let prevBodyUserSelect = ""
		let prevBodyCursor = ""

		const restoreBodySelection = () => {
			if (!didLockBodySelection || typeof document === "undefined") {
				return
			}
			document.body.style.userSelect = prevBodyUserSelect
			document.body.style.cursor = prevBodyCursor
			didLockBodySelection = false
		}

		const detachListeners = () => {
			window.removeEventListener("pointermove", handleWindowPointerMove)
			window.removeEventListener("pointerup", handleWindowPointerUp)
			window.removeEventListener("pointercancel", handleWindowCancel)
			window.removeEventListener("keydown", handleWindowKeyDown)
			if (
				typeof handleEl.hasPointerCapture === "function" &&
				typeof handleEl.releasePointerCapture === "function"
			) {
				try {
					if (handleEl.hasPointerCapture(pointerId)) {
						handleEl.releasePointerCapture(pointerId)
					}
				} catch {
					// Ignore release errors if element already unmounted.
				}
			}
			restoreBodySelection()
			dragCleanupRef.current = null
		}

		const cancelDrag = () => {
			detachListeners()
			setDragState(null)
			if (hasDragged && viewRef.current === view) {
				view.dispatch({ effects: setHighlightedBlockRangeEffect.of(null) })
			}
		}

		const handleWindowPointerMove = (moveEvent: PointerEvent) => {
			const distance = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY)
			if (!hasDragged && distance > DRAG_DISTANCE_THRESHOLD_PX) {
				hasDragged = true
				if (typeof document !== "undefined") {
					prevBodyUserSelect = document.body.style.userSelect
					prevBodyCursor = document.body.style.cursor
					document.body.style.userSelect = "none"
					document.body.style.cursor = "grabbing"
					didLockBodySelection = true
					window.getSelection()?.removeAllRanges()
				}
				onCloseBlockMenuRef.current()
				view.dispatch({
					effects: setHighlightedBlockRangeEffect.of({
						fromLine: startLine,
						toLine: endLine,
						mode: "dragging"
					})
				})
			}
			if (!hasDragged) {
				return
			}
			moveEvent.preventDefault()
			const dropTarget = computeDropTargetFromPointerY(
				view,
				surfaceContainerRef.current,
				snapshotBlocks,
				moveEvent.clientY
			)
			latestGapIndex = dropTarget.gapIndex
			setDragState({
				blockIndex: dragBlockIndex,
				blockKind: dragBlockKind,
				blockHeadingLevel: dragBlockHeadingLevel,
				blockText: dragBlockText,
				grabStartX: startX,
				grabStartY: startY,
				originLeft,
				originTop,
				blockWidth,
				pointerX: moveEvent.clientX,
				pointerY: moveEvent.clientY,
				dropGapIndex: dropTarget.gapIndex,
				dropIndicatorTopPx: dropTarget.indicatorTopPx
			})
		}

		const handleWindowPointerUp = () => {
			detachListeners()
			if (!hasDragged) {
				return
			}
			suppressNextClickRef.current = true
			window.setTimeout(() => {
				suppressNextClickRef.current = false
			}, 0)
			setDragState(null)
			if (viewRef.current !== view) {
				return
			}
			view.dispatch({ effects: setHighlightedBlockRangeEffect.of(null) })
			const moveResult = moveMarkdownBlock(
				view.state.doc.toString(),
				dragBlockIndex,
				latestGapIndex
			)
			if (moveResult !== null) {
				applyBlockEditResult(view, moveResult, "move")
				setHoveredBlockIndex(null)
			}
		}

		const handleWindowCancel = () => {
			cancelDrag()
		}

		const handleWindowKeyDown = (keyEvent: KeyboardEvent) => {
			if (keyEvent.key === "Escape") {
				keyEvent.preventDefault()
				cancelDrag()
			}
		}

		window.addEventListener("pointermove", handleWindowPointerMove)
		window.addEventListener("pointerup", handleWindowPointerUp)
		window.addEventListener("pointercancel", handleWindowCancel)
		window.addEventListener("keydown", handleWindowKeyDown)
		dragCleanupRef.current = cancelDrag
	}

	const handleDragHandleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
		if (suppressNextClickRef.current) {
			suppressNextClickRef.current = false
			return
		}
		const block = resolveCurrentTargetBlock()
		if (block === null) {
			return
		}
		toggleMenuAtHandle(block.index, event.currentTarget)
	}

	const handleDragHandleContextMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
		event.preventDefault()
		event.stopPropagation()
		const block = resolveCurrentTargetBlock()
		if (block === null) {
			return
		}
		onOpenBlockMenu({
			blockIndex: block.index,
			position: {
				left: event.clientX,
				top: event.clientY,
				anchorTop: event.clientY
			}
		})
	}

	const isGutterEmphasized =
		isSurfaceHovered ||
		hoveredBlockIndex !== null ||
		blockMenuRequest !== null ||
		dragState !== null

	const showDropIndicator =
		dragState !== null &&
		dragState.dropGapIndex !== dragState.blockIndex &&
		dragState.dropGapIndex !== dragState.blockIndex + 1

	return (
		<>
			<TooltipProvider delay={300}>
				<div
					ref={gutterRef}
					data-slot="stem-block-gutter"
					data-active-block-index={String(activeBlockIndex)}
					style={{ top: gutterTopPx }}
					className={cn(
						"absolute left-1.5 z-20 flex items-center gap-0 transition-opacity duration-150",
						isOutOfViewport
							? "pointer-events-none opacity-0"
							: isGutterEmphasized
								? "opacity-100"
								: "opacity-55 hover:opacity-100 focus-within:opacity-100"
					)}
				>
					<Tooltip>
						<TooltipTrigger
							render={
								<button
									type="button"
									data-slot="stem-block-add-btn"
									aria-label={copy.addAria}
									onMouseDown={(event) => event.preventDefault()}
									onClick={handleAddBlockClick}
									className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground/80 transition-colors hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
								>
									<Plus className="size-3.5" aria-hidden="true" />
								</button>
							}
						/>
						<TooltipContent side="top" align="start" sideOffset={6} className="text-xs">
							{copy.addTooltip}
						</TooltipContent>
					</Tooltip>

					<Tooltip>
						<TooltipTrigger
							render={
								<button
									ref={dragHandleRef}
									type="button"
									draggable={false}
									data-slot="stem-block-drag-handle"
									data-open={blockMenuRequest !== null ? "true" : "false"}
									aria-label={copy.dragAria}
									aria-haspopup="dialog"
									aria-expanded={blockMenuRequest !== null}
									onMouseDown={(event) => {
										if (event.button === 0) {
											event.preventDefault()
											event.stopPropagation()
										}
									}}
									onPointerDown={handleDragHandlePointerDown}
									onClick={handleDragHandleClick}
									onContextMenu={handleDragHandleContextMenu}
									className={cn(
										"inline-flex size-5 shrink-0 cursor-grab select-none items-center justify-center rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border active:cursor-grabbing",
										blockMenuRequest !== null
											? "bg-primary/12 text-foreground"
											: "text-muted-foreground/80 hover:bg-muted/80 hover:text-foreground"
									)}
								>
									<GripVertical className="size-3.5" aria-hidden="true" />
								</button>
							}
						/>
						<TooltipContent side="top" align="start" sideOffset={6} className="text-xs">
							{copy.dragTooltip}
						</TooltipContent>
					</Tooltip>
				</div>
			</TooltipProvider>

			{showDropIndicator ? (
				<div
					data-slot="stem-block-drop-indicator"
					aria-hidden="true"
					style={{ top: dragState.dropIndicatorTopPx }}
					className={cn(
						"pointer-events-none absolute right-4 z-30 flex items-center",
						variant === "document" ? "left-[52px]" : "left-[48px]"
					)}
				>
					<span className="-ml-[3px] size-1.5 shrink-0 rounded-full bg-primary" />
					<span className="h-[2px] flex-1 bg-primary" />
				</div>
			) : null}

			{dragState !== null && typeof document !== "undefined"
				? createPortal(
						<div
							data-slot="stem-block-drag-ghost"
							aria-hidden="true"
							style={{
								transform: `translate3d(${String(Math.round(dragState.originLeft + (dragState.pointerX - dragState.grabStartX)))}px, ${String(Math.round(dragState.originTop + (dragState.pointerY - dragState.grabStartY)))}px, 0)`,
								width: `${String(dragState.blockWidth)}px`
							}}
							className="pointer-events-none fixed top-0 left-0 z-50 select-none text-sm leading-[1.7] text-foreground opacity-75"
						>
							{renderDragGhostContent(
								dragState.blockKind,
								dragState.blockText,
								dragState.blockHeadingLevel
							)}
						</div>,
						resolvePortalContainer(portalContainer)
					)
				: null}
		</>
	)
}

export function StemBlockActionMenu({
	request,
	viewRef,
	dragHandleRef,
	copy,
	clearSearchAriaLabel,
	onUnfurlLinkPreview,
	onOpenLinkPreviewPopover,
	onEditGeometryBlock,
	onClose
}: {
	readonly request: BlockActionMenuRequest | null
	readonly viewRef: RefObject<EditorView | null>
	readonly dragHandleRef: RefObject<HTMLButtonElement | null>
	readonly copy: StemEditorBlockCopy
	readonly clearSearchAriaLabel?: string | undefined
	readonly onUnfurlLinkPreview?: ((url: string) => Promise<LinkPreviewMetadata | null>) | undefined
	readonly onOpenLinkPreviewPopover: (popoverRequest: LinkPreviewPopoverRequest) => void
	readonly onEditGeometryBlock?: ((blockIndex: number) => void) | undefined
	readonly onClose: (options?: { readonly restoreFocus?: boolean }) => void
}) {
	const skipFocusRestoreRef = useRef(false)

	const blocks = useMemo(() => {
		if (request === null) {
			return []
		}
		const view = viewRef.current
		if (view === null) {
			return []
		}
		return getCachedMarkdownBlocks(view.state.doc)
	}, [request, viewRef])

	const targetBlock =
		request !== null ? (blocks[request.blockIndex] ?? blocks[blocks.length - 1] ?? null) : null

	useEffect(() => {
		const view = viewRef.current
		if (view === null) {
			return
		}
		if (request === null || targetBlock === null) {
			return
		}
		view.dispatch({
			effects: setHighlightedBlockRangeEffect.of({
				fromLine: targetBlock.startLine,
				toLine: targetBlock.endLine,
				mode: "menu"
			})
		})
		return () => {
			if (viewRef.current === view) {
				view.dispatch({ effects: setHighlightedBlockRangeEffect.of(null) })
			}
		}
	}, [request, targetBlock, viewRef])

	const items = useMemo<ReadonlyArray<UiEditorCommandItem>>(() => {
		if (targetBlock === null) {
			return []
		}
		const firstLine = targetBlock.text.split("\n")[0]?.trim() ?? ""
		const isGeometryFence =
			targetBlock.kind === "fenced_code" && /^```(?:math-geometry|math-3d)\b/.test(firstLine)
		const editGeometryItem: ReadonlyArray<UiEditorCommandItem> =
			isGeometryFence && onEditGeometryBlock !== undefined
				? [
						{
							id: "block-edit-geometry",
							group: copy.groupActions,
							label: copy.editGeometry ?? "Edit geometry",
							keywords: ["geometry", "2d", "3d", "edit", "shape", "block-edit-geometry"]
						}
					]
				: []
		return [
			...editGeometryItem,
			{
				id: "block-duplicate",
				group: copy.groupActions,
				label: copy.actionDuplicate,
				shortcut: "⌘D",
				keywords: ["duplicate", "clone", "copy", "block-duplicate"]
			},
			{
				id: "block-move-up",
				group: copy.groupActions,
				label: copy.actionMoveUp,
				shortcut: "Alt+↑",
				disabled: targetBlock.index === 0,
				keywords: ["move up", "up", "reorder", "block-move-up"]
			},
			{
				id: "block-move-down",
				group: copy.groupActions,
				label: copy.actionMoveDown,
				shortcut: "Alt+↓",
				disabled: targetBlock.index >= blocks.length - 1,
				keywords: ["move down", "down", "reorder", "block-move-down"]
			},
			{
				id: "block-copy",
				group: copy.groupActions,
				label: copy.actionCopy,
				keywords: ["copy", "markdown", "clipboard", "block-copy"]
			},
			{
				id: "block-delete",
				group: copy.groupActions,
				label: copy.actionDelete,
				keywords: ["delete", "remove", "trash", "block-delete"]
			},
			{
				id: "turn-paragraph",
				group: copy.groupTurnInto,
				label: copy.turnParagraph,
				keywords: ["text", "paragraph", "plain", "turn-paragraph"]
			},
			{
				id: "turn-heading1",
				group: copy.groupTurnInto,
				label: copy.turnH1,
				codeHint: "#",
				keywords: ["h1", "heading 1", "title", "#", "turn-heading1"]
			},
			{
				id: "turn-heading2",
				group: copy.groupTurnInto,
				label: copy.turnH2,
				codeHint: "##",
				keywords: ["h2", "heading 2", "subtitle", "##", "turn-heading2"]
			},
			{
				id: "turn-heading3",
				group: copy.groupTurnInto,
				label: copy.turnH3,
				codeHint: "###",
				keywords: ["h3", "heading 3", "###", "turn-heading3"]
			},
			{
				id: "turn-bullet",
				group: copy.groupTurnInto,
				label: copy.turnBullet,
				codeHint: "-",
				keywords: ["bullet", "list", "unordered", "-", "turn-bullet"]
			},
			{
				id: "turn-numbered",
				group: copy.groupTurnInto,
				label: copy.turnNumbered,
				codeHint: "1.",
				keywords: ["numbered", "ordered", "list", "1.", "turn-numbered"]
			},
			{
				id: "turn-todo",
				group: copy.groupTurnInto,
				label: copy.turnTodo,
				codeHint: "- [ ]",
				keywords: ["todo", "task", "checkbox", "checklist", "turn-todo"]
			},
			{
				id: "turn-quote",
				group: copy.groupTurnInto,
				label: copy.turnQuote,
				codeHint: ">",
				keywords: ["quote", "blockquote", ">", "turn-quote"]
			},
			{
				id: "turn-code",
				group: copy.groupTurnInto,
				label: copy.turnCode,
				codeHint: "```",
				keywords: ["code", "fence", "snippet", "turn-code"]
			},
			{
				id: "turn-math",
				group: copy.groupTurnInto,
				label: copy.turnMath,
				codeHint: "$$",
				keywords: ["math", "latex", "formula", "equation", "$$", "turn-math"]
			},
			{
				id: "turn-trap",
				group: copy.groupTurnInto,
				label: copy.turnTrap,
				codeHint: "::trap-alert",
				keywords: ["trap", "callout", "alert", "warning", "note", "turn-trap"]
			},
			{
				id: "turn-link-preview",
				group: copy.groupTurnInto,
				label: copy.turnLinkPreview,
				codeHint: "::link-preview",
				keywords: ["link", "preview", "bookmark", "card", "url", "embed", "turn-link-preview"]
			}
		]
	}, [blocks.length, copy, targetBlock])

	const handleAction = (actionId: string) => {
		const view = viewRef.current
		if (view === null || request === null) {
			return
		}
		const doc = view.state.doc.toString()
		const currentBlocks = getCachedMarkdownBlocks(view.state.doc)
		const block = currentBlocks[request.blockIndex]
		if (block === undefined) {
			return
		}

		if (actionId === "block-edit-geometry" && onEditGeometryBlock !== undefined) {
			skipFocusRestoreRef.current = true
			onClose({ restoreFocus: false })
			onEditGeometryBlock(block.index)
			return
		}

		if (actionId === "block-duplicate") {
			const result = duplicateMarkdownBlock(doc, block.index)
			if (result !== null) {
				applyBlockEditResult(view, result, "input")
			}
			return
		}

		if (actionId === "block-move-up") {
			const result = moveMarkdownBlock(doc, block.index, block.index - 1)
			if (result !== null) {
				applyBlockEditResult(view, result, "move")
			}
			return
		}

		if (actionId === "block-move-down") {
			const result = moveMarkdownBlock(doc, block.index, block.index + 2)
			if (result !== null) {
				applyBlockEditResult(view, result, "move")
			}
			return
		}

		if (actionId === "block-copy") {
			const clipboard = globalThis.navigator?.clipboard
			if (clipboard !== undefined && typeof clipboard.writeText === "function") {
				void clipboard.writeText(block.text).catch(() => undefined)
			}
			return
		}

		if (actionId === "block-delete") {
			const result = deleteMarkdownBlock(doc, block.index)
			if (result !== null) {
				applyBlockEditResult(view, result, "delete")
			}
			return
		}

		if (actionId === "turn-link-preview") {
			const standaloneUrl = extractStandaloneHttpsUrl(block.text)
			if (standaloneUrl !== null && validatePublicLinkPreviewUrl(standaloneUrl).ok) {
				const capturedFrom = block.from
				const capturedTo = block.to
				const capturedText = block.text
				void resolveLinkPreviewComarkBlock(standaloneUrl, onUnfurlLinkPreview).then(
					(comarkBlock) => {
						if (comarkBlock === null || viewRef.current !== view) {
							return
						}
						const latestDoc = view.state.doc.toString()
						let replaceFrom = -1
						let replaceTo = -1
						if (
							capturedTo <= latestDoc.length &&
							latestDoc.slice(capturedFrom, capturedTo) === capturedText
						) {
							replaceFrom = capturedFrom
							replaceTo = capturedTo
						} else {
							const latestBlocks = getCachedMarkdownBlocks(view.state.doc)
							const matchingBlock = latestBlocks.find(
								(candidate) => candidate.text === capturedText
							)
							if (matchingBlock !== undefined) {
								replaceFrom = matchingBlock.from
								replaceTo = matchingBlock.to
							}
						}
						if (replaceFrom === -1 || replaceTo === -1) {
							return
						}
						view.dispatch({
							changes: { from: replaceFrom, to: replaceTo, insert: comarkBlock },
							selection: EditorSelection.cursor(replaceFrom + comarkBlock.length),
							effects: setHighlightedBlockRangeEffect.of(null),
							scrollIntoView: true,
							userEvent: "input"
						})
						view.focus()
					}
				)
				return
			}

			skipFocusRestoreRef.current = true
			const anchorRect = toSimpleScreenRect({
				left: request.position.left,
				top: request.position.top,
				right: request.position.left + 8,
				bottom: request.position.top + 24,
				width: 8,
				height: 24
			})
			onOpenLinkPreviewPopover({
				mode: "replace-block",
				blockIndex: block.index,
				from: block.from,
				to: block.to,
				originalText: block.text,
				anchorRect
			})
			return
		}

		const turnTarget = TURN_ACTION_TARGET_MAP[actionId]
		if (turnTarget !== undefined) {
			const result = turnMarkdownBlockInto(
				doc,
				block.index,
				turnTarget,
				turnTarget === "trap_alert" ? copy.defaultTrapTitle : undefined
			)
			if (result !== null) {
				applyBlockEditResult(view, result, "input")
			}
		}
	}

	const handleClose = () => {
		const shouldRestoreFocus = !skipFocusRestoreRef.current
		skipFocusRestoreRef.current = false
		onClose({ restoreFocus: shouldRestoreFocus })
	}

	return (
		<UiEditorCommandMenu
			open={request !== null && targetBlock !== null}
			position={request?.position}
			triggerRef={dragHandleRef}
			items={items}
			ariaLabel={copy.menuAria}
			searchPlaceholder={copy.menuSearchPlaceholder}
			clearSearchAriaLabel={clearSearchAriaLabel}
			emptyLabel={copy.menuEmpty}
			widthPx={312}
			renderBadge={(item) => renderBlockMenuActionIcon(item)}
			onAction={handleAction}
			onClose={handleClose}
			dataTestId="stem-block-action-menu"
		/>
	)
}

export function StemLinkPreviewInsertPopover({
	request,
	viewRef,
	fallbackAnchorRef,
	copy,
	onUnfurlLinkPreview,
	onClose
}: {
	readonly request: LinkPreviewPopoverRequest | null
	readonly viewRef: RefObject<EditorView | null>
	readonly fallbackAnchorRef: RefObject<HTMLElement | null>
	readonly copy: StemEditorBlockCopy
	readonly onUnfurlLinkPreview?: ((url: string) => Promise<LinkPreviewMetadata | null>) | undefined
	readonly onClose: (options?: { readonly restoreFocus?: boolean }) => void
}) {
	const portalContainer = usePortalContainer()
	const [urlInput, setUrlInput] = useState("")
	const [errorMessage, setErrorMessage] = useState<string | null>(null)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const inputRef = useRef<HTMLInputElement | null>(null)
	const submitSeqRef = useRef(0)

	useEffect(() => {
		if (request === null) {
			setUrlInput("")
			setErrorMessage(null)
			setIsSubmitting(false)
			return () => {
				submitSeqRef.current += 1
			}
		}
		setUrlInput("")
		setErrorMessage(null)
		setIsSubmitting(false)
		const frameId = requestAnimationFrame(() => {
			inputRef.current?.focus()
		})
		return () => {
			cancelAnimationFrame(frameId)
			submitSeqRef.current += 1
		}
	}, [request])

	const anchor = useMemo(() => {
		if (request?.anchorRect !== null && request?.anchorRect !== undefined) {
			const rect = request.anchorRect
			const domRect: DOMRect = {
				x: rect.left,
				y: rect.top,
				left: rect.left,
				top: rect.top,
				right: rect.right,
				bottom: rect.bottom,
				width: rect.width,
				height: rect.height,
				toJSON: () => ({
					x: rect.left,
					y: rect.top,
					left: rect.left,
					top: rect.top,
					right: rect.right,
					bottom: rect.bottom,
					width: rect.width,
					height: rect.height
				})
			}
			return {
				getBoundingClientRect: () => domRect
			}
		}
		return {
			getBoundingClientRect: () =>
				fallbackAnchorRef.current?.getBoundingClientRect() ??
				({
					x: 0,
					y: 0,
					left: 0,
					top: 0,
					right: 0,
					bottom: 0,
					width: 0,
					height: 0,
					toJSON: () => ({
						x: 0,
						y: 0,
						left: 0,
						top: 0,
						right: 0,
						bottom: 0,
						width: 0,
						height: 0
					})
				} satisfies DOMRect)
		}
	}, [request, fallbackAnchorRef])

	if (request === null) {
		return null
	}

	const handleCancel = () => {
		submitSeqRef.current += 1
		setIsSubmitting(false)
		onClose({ restoreFocus: true })
	}

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (isSubmitting) {
			return
		}
		const validated = validatePublicLinkPreviewUrl(urlInput)
		if (!validated.ok) {
			setErrorMessage(copy.linkPreviewInvalidUrl)
			return
		}
		const view = viewRef.current
		if (view === null) {
			onClose({ restoreFocus: false })
			return
		}
		setErrorMessage(null)
		setIsSubmitting(true)
		const seq = submitSeqRef.current + 1
		submitSeqRef.current = seq

		void resolveLinkPreviewComarkBlock(validated.url, onUnfurlLinkPreview).then((comarkBlock) => {
			if (submitSeqRef.current !== seq || viewRef.current !== view) {
				return
			}
			setIsSubmitting(false)
			if (comarkBlock === null) {
				setErrorMessage(copy.linkPreviewInvalidUrl)
				return
			}

			const latestDoc = view.state.doc.toString()
			if (request.mode === "replace-block") {
				let replaceFrom = Math.max(0, Math.min(latestDoc.length, request.from))
				let replaceTo = Math.max(replaceFrom, Math.min(latestDoc.length, request.to))
				if (latestDoc.slice(replaceFrom, replaceTo) !== request.originalText) {
					const latestBlocks = getCachedMarkdownBlocks(view.state.doc)
					const matched = latestBlocks.find(
						(candidate) => candidate.text === request.originalText
					)
					if (matched === undefined) {
						onClose({ restoreFocus: true })
						return
					}
					replaceFrom = matched.from
					replaceTo = matched.to
				}
				view.dispatch({
					changes: { from: replaceFrom, to: replaceTo, insert: comarkBlock },
					selection: EditorSelection.cursor(replaceFrom + comarkBlock.length),
					effects: setHighlightedBlockRangeEffect.of(null),
					scrollIntoView: true,
					userEvent: "input"
				})
			} else {
				if (
					request.from < 0 ||
					request.to < request.from ||
					request.to > latestDoc.length
				) {
					onClose({ restoreFocus: true })
					return
				}
				const insertFrom = request.from
				const insertTo = request.to
				const line = view.state.doc.lineAt(insertFrom)
				const beforeOnLine = latestDoc.slice(line.from, insertFrom)
				const afterOnLine = latestDoc.slice(insertTo, line.to)
				const leading = beforeOnLine.trim().length > 0 ? "\n" : ""
				const trailing = afterOnLine.trim().length > 0 ? "\n" : ""
				const insertText = `${leading}${comarkBlock}${trailing}`
				view.dispatch({
					changes: { from: insertFrom, to: insertTo, insert: insertText },
					selection: EditorSelection.cursor(insertFrom + leading.length + comarkBlock.length),
					effects: setHighlightedBlockRangeEffect.of(null),
					scrollIntoView: true,
					userEvent: "input"
				})
			}

			onClose({ restoreFocus: true })
		})
	}

	return (
		<Popover
			open
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					handleCancel()
				}
			}}
		>
			<PopoverPortal container={portalContainer ?? undefined}>
				<PopoverPositioner anchor={anchor} align="start" side="bottom" sideOffset={6}>
					<PopoverPopup
						data-slot="stem-link-preview-popover"
						className="w-[min(360px,calc(100vw-24px))] p-3"
					>
						<div className="mb-2 flex items-center justify-between gap-2">
							<div className="flex min-w-0 items-center gap-1.5">
								<Link2 className="size-3.5 shrink-0 text-primary-border" aria-hidden="true" />
								<span className="truncate text-xs font-semibold text-foreground">
									{copy.linkPreviewPopoverTitle}
								</span>
							</div>
							<button
								type="button"
								aria-label={copy.linkPreviewCancelBtn}
								onClick={handleCancel}
								className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
							>
								<X className="size-3.5" aria-hidden="true" />
							</button>
						</div>

						<form noValidate onSubmit={handleSubmit} className="space-y-2">
							<Input
								ref={inputRef}
								variant="outline"
								type="url"
								data-slot="stem-link-preview-url-input"
								value={urlInput}
								onChange={(event) => {
									setUrlInput(event.target.value)
									if (errorMessage !== null) {
										setErrorMessage(null)
									}
								}}
								placeholder={copy.linkPreviewUrlPlaceholder}
								aria-label={copy.linkPreviewUrlPlaceholder}
								aria-invalid={errorMessage !== null}
								disabled={isSubmitting}
								className="h-8 text-xs"
							/>

							{errorMessage !== null ? (
								<p
									data-slot="stem-link-preview-error"
									role="alert"
									className="text-[11px] font-medium text-destructive"
								>
									{errorMessage}
								</p>
							) : null}

							<div className="flex items-center justify-end gap-1.5 pt-0.5">
								<Button
									type="button"
									variant="ghost"
									size="xs"
									data-slot="stem-link-preview-cancel-btn"
									disabled={isSubmitting}
									onClick={handleCancel}
								>
									{copy.linkPreviewCancelBtn}
								</Button>
								<Button
									type="submit"
									variant="default"
									size="xs"
									data-slot="stem-link-preview-submit-btn"
									disabled={isSubmitting}
								>
									{isSubmitting ? (
										<>
											<Loader2 className="size-3 animate-spin" aria-hidden="true" />
											<span>{copy.linkPreviewFetching}</span>
										</>
									) : (
										copy.linkPreviewInsertBtn
									)}
								</Button>
							</div>
						</form>
					</PopoverPopup>
				</PopoverPositioner>
			</PopoverPortal>
		</Popover>
	)
}

export function StemPasteLinkBanner({
	offer,
	viewRef,
	copy,
	onUnfurlLinkPreview,
	onDismiss
}: {
	readonly offer: PastedLinkOffer | null
	readonly viewRef: RefObject<EditorView | null>
	readonly copy: StemEditorBlockCopy
	readonly onUnfurlLinkPreview?: ((url: string) => Promise<LinkPreviewMetadata | null>) | undefined
	readonly onDismiss: (options?: { readonly restoreFocus?: boolean }) => void
}) {
	const [isCreating, setIsCreating] = useState(false)
	const createSeqRef = useRef(0)

	useEffect(() => {
		setIsCreating(false)
		return () => {
			createSeqRef.current += 1
		}
	}, [offer])

	if (offer === null) {
		return null
	}

	const handleCreate = () => {
		if (isCreating) {
			return
		}
		const view = viewRef.current
		if (view === null) {
			onDismiss({ restoreFocus: false })
			return
		}
		setIsCreating(true)
		const seq = createSeqRef.current + 1
		createSeqRef.current = seq

		void resolveLinkPreviewComarkBlock(offer.canonicalUrl, onUnfurlLinkPreview).then(
			(comarkBlock) => {
				if (createSeqRef.current !== seq || viewRef.current !== view) {
					return
				}
				setIsCreating(false)
				if (comarkBlock === null) {
					onDismiss({ restoreFocus: true })
					return
				}

				const matchesOfferLine = (lineText: string): boolean => {
					const extracted = extractStandaloneHttpsUrl(lineText)
					if (extracted === null) {
						return false
					}
					if (extracted === offer.url || extracted === offer.canonicalUrl) {
						return true
					}
					const validated = validatePublicLinkPreviewUrl(extracted)
					return validated.ok && validated.url === offer.canonicalUrl
				}

				let targetLine =
					offer.lineNumber >= 1 && offer.lineNumber <= view.state.doc.lines
						? view.state.doc.line(offer.lineNumber)
						: null
				if (targetLine !== null && !matchesOfferLine(targetLine.text)) {
					targetLine = null
				}
				if (targetLine === null) {
					for (let lineNo = 1; lineNo <= view.state.doc.lines; lineNo += 1) {
						const candidateLine = view.state.doc.line(lineNo)
						if (matchesOfferLine(candidateLine.text)) {
							targetLine = candidateLine
							break
						}
					}
				}

				if (targetLine !== null) {
					view.dispatch({
						changes: { from: targetLine.from, to: targetLine.to, insert: comarkBlock },
						selection: EditorSelection.cursor(targetLine.from + comarkBlock.length),
						effects: setHighlightedBlockRangeEffect.of(null),
						scrollIntoView: true,
						userEvent: "input"
					})
				}

				onDismiss({ restoreFocus: true })
			}
		)
	}

	return (
		<div
			data-slot="stem-paste-link-banner"
			className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/30 px-3 py-1.5 text-xs"
		>
			<div className="flex min-w-0 items-center gap-2">
				<Link2 className="size-3.5 shrink-0 text-primary-border" aria-hidden="true" />
				<span className="font-medium text-foreground">{copy.linkPreviewPastePrompt}</span>
				<span
					data-slot="stem-paste-link-hostname"
					className="max-w-[14rem] truncate rounded-sm border border-border/70 bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground"
				>
					{offer.hostname}
				</span>
			</div>

			<div className="flex shrink-0 items-center gap-1.5">
				<Button
					type="button"
					variant="default"
					size="xs"
					data-slot="stem-paste-link-create-btn"
					disabled={isCreating}
					onMouseDown={(event) => event.preventDefault()}
					onClick={handleCreate}
				>
					{isCreating ? (
						<>
							<Loader2 className="size-3 animate-spin" aria-hidden="true" />
							<span>{copy.linkPreviewFetching}</span>
						</>
					) : (
						copy.linkPreviewPasteCreateBtn
					)}
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="xs"
					data-slot="stem-paste-link-dismiss-btn"
					disabled={isCreating}
					onMouseDown={(event) => event.preventDefault()}
					onClick={() => {
						createSeqRef.current += 1
						onDismiss({ restoreFocus: true })
					}}
				>
					{copy.linkPreviewPasteDismissBtn}
				</Button>
			</div>
		</div>
	)
}
