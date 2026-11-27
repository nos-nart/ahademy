"use client"

import { command, type CommandOptions } from "@ui-sdk/core/command"
import { fuzzyScore } from "@ui-sdk/core/text-match"
import { Search } from "lucide-react"
import * as React from "react"
import { createPortal } from "react-dom"
import {
	type PortalContainer,
	usePortalContainer
} from "../lib/portal-provider"
import { cn } from "../lib/utils"
import { Kbd } from "./kbd"
import {
	announceStatus,
	type UiSdkPrimitiveHandle,
	useMergedUiSdkRef,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"
import { UiSegmentedControl } from "./ui-segmented-control"

function resolveOverlayPortalTarget(
	container: PortalContainer | null | undefined
): HTMLElement {
	if (container instanceof HTMLElement) {
		return container
	}
	return container?.current ?? document.body
}

function toStableGroupId(label: string): string {
	const slug = label
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
	return `group-${slug || "default"}`
}

export function fuzzyMatchEditorText(text: string, query: string): number {
	const trimmed = query.trim()
	if (trimmed.length === 0) {
		return 1
	}
	return fuzzyScore(text, trimmed)
}

export interface EditorSearchCandidate {
	readonly label: string
	readonly keywords?: ReadonlyArray<string> | undefined
}

export function scoreEditorSearchCandidate(
	candidate: EditorSearchCandidate,
	query: string
): number {
	const trimmed = query.trim()
	if (trimmed.length === 0) {
		return 1
	}
	let best = fuzzyScore(candidate.label, trimmed)
	if (candidate.keywords) {
		for (const keyword of candidate.keywords) {
			const keywordScore = fuzzyScore(keyword, trimmed) * 0.92
			if (keywordScore > best) {
				best = keywordScore
			}
		}
	}
	return best
}

export interface EditorOverlayPosition {
	readonly top: number
	readonly left: number
}

function clampOverlayPosition(
	position: EditorOverlayPosition,
	width: number,
	estimatedHeight: number
): EditorOverlayPosition {
	if (typeof window === "undefined") {
		return position
	}
	const margin = 8
	const maxLeft = Math.max(margin, window.innerWidth - width - margin)
	const left = Math.max(margin, Math.min(position.left, maxLeft))
	const fitsBelow = position.top + estimatedHeight <= window.innerHeight - margin
	const top = fitsBelow
		? Math.max(margin, position.top)
		: Math.max(margin, position.top - estimatedHeight - 28)
	return { top, left }
}

type CommandHandle = UiSdkPrimitiveHandle<
	CommandOptions,
	ReturnType<typeof command>["types"]["state"],
	ReturnType<typeof command>["types"]["api"],
	ReturnType<typeof command>["types"]["slots"]
>

const UiEditorCommandContext = React.createContext<CommandHandle | null>(null)

function useUiEditorCommandContext(): CommandHandle {
	const handle = React.useContext(UiEditorCommandContext)
	if (handle === null) {
		throw new Error(
			"UiEditorCommandMenu items must be rendered inside UiEditorCommandMenu"
		)
	}
	return handle
}

export interface UiEditorCommandItem {
	readonly id: string
	readonly label: string
	readonly description?: string | undefined
	readonly group?: string | undefined
	readonly keywords?: ReadonlyArray<string> | undefined
	readonly shortcut?: string | undefined
	readonly badge?: string | undefined
	readonly disabled?: boolean | undefined
}

export interface UiEditorCommandMenuProps {
	readonly open: boolean
	readonly items: ReadonlyArray<UiEditorCommandItem>
	readonly onAction: (id: string) => void
	readonly onClose?: (() => void) | undefined
	readonly ariaLabel: string
	readonly searchPlaceholder: string
	readonly emptyLabel: string
	readonly position?: EditorOverlayPosition | undefined
	readonly inline?: boolean | undefined
	readonly widthPx?: number | undefined
	readonly className?: string | undefined
	readonly resultsAnnouncement?: ((count: number) => string) | undefined
	readonly dataTestId?: string | undefined
}

function UiEditorCommandMenuItemRow({
	item,
	groupId
}: {
	readonly item: UiEditorCommandItem
	readonly groupId?: string | undefined
}) {
	const handle = useUiEditorCommandContext()
	const partProps: {
		value: string
		label: string
		keywords?: string[]
		disabled?: boolean
		group?: string
	} = {
		value: item.id,
		label: item.label
	}
	if (item.keywords && item.keywords.length > 0) {
		partProps.keywords = [...item.keywords]
	}
	if (item.disabled !== undefined) {
		partProps.disabled = item.disabled
	}
	if (groupId !== undefined) {
		partProps.group = groupId
	}
	const itemPart = useUiSdkPart(handle, "item", partProps)
	if (!itemPart.present) {
		return null
	}

	return (
		<div
			{...itemPart.props}
			onMouseDown={(event) => {
				event.preventDefault()
			}}
			onClick={(event) => {
				if (itemPart.state.disabled) {
					event.preventDefault()
					return
				}
				itemPart.props.onClick?.(event)
			}}
			className="flex cursor-pointer select-none items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-xs text-popover-foreground transition-colors hover:bg-muted/70 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
		>
			<div className="flex min-w-0 items-center gap-2">
				{item.badge ? (
					<span className="inline-flex min-w-[26px] shrink-0 items-center justify-center rounded-sm border border-border bg-secondary px-1 py-0.5 font-serif text-xs font-semibold text-secondary-foreground">
						{item.badge}
					</span>
				) : null}
				<div className="min-w-0">
					<div className="truncate font-semibold">{item.label}</div>
					{item.description ? (
						<div className="truncate text-[11px] text-muted-foreground">
							{item.description}
						</div>
					) : null}
				</div>
			</div>
			{item.shortcut ? (
				<Kbd className="shrink-0 text-[10px]">{item.shortcut}</Kbd>
			) : null}
		</div>
	)
}

function UiEditorCommandMenuGroup({
	groupId,
	label,
	items
}: {
	readonly groupId: string
	readonly label: string
	readonly items: ReadonlyArray<UiEditorCommandItem>
}) {
	const handle = useUiEditorCommandContext()
	const groupPart = useUiSdkPart(handle, "group", { id: groupId })
	const labelPart = useUiSdkPart(handle, "group-label", {
		id: groupId,
		group: groupId
	})

	if (!groupPart.present) {
		return null
	}

	return (
		<div {...groupPart.props} className="space-y-0.5 py-1">
			{label ? (
				<div
					{...labelPart.props}
					className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
				>
					{label}
				</div>
			) : null}
			{items.map((item) => (
				<UiEditorCommandMenuItemRow
					key={item.id}
					item={item}
					groupId={groupId}
				/>
			))}
		</div>
	)
}

function UiEditorCommandMenuSurface({
	items,
	onAction,
	onClose,
	ariaLabel,
	searchPlaceholder,
	emptyLabel,
	position,
	inline = false,
	widthPx = 300,
	className,
	resultsAnnouncement,
	dataTestId
}: Omit<UiEditorCommandMenuProps, "open">) {
	const containerRef = React.useRef<HTMLDivElement | null>(null)
	const inputElementRef = React.useRef<HTMLInputElement | null>(null)
	const portalContainer = usePortalContainer()
	const [query, setQuery] = React.useState("")

	const handleSelectAction = React.useCallback(
		(id: string) => {
			onAction(id)
			onClose?.()
		},
		[onAction, onClose]
	)

	const filteredItems = React.useMemo(() => {
		const trimmed = query.trim()
		if (trimmed.length === 0) {
			return items
		}
		const scored: Array<{ item: UiEditorCommandItem; score: number }> = []
		for (const item of items) {
			const score = scoreEditorSearchCandidate(
				{
					label: item.label,
					keywords: [
						...(item.description ? [item.description] : []),
						...(item.keywords ?? [])
					]
				},
				trimmed
			)
			if (score > 0) {
				scored.push({ item, score })
			}
		}
		scored.sort((a, b) => b.score - a.score)
		return scored.map((entry) => entry.item)
	}, [items, query])

	const options: CommandOptions = {
		query,
		onQueryChange: (nextQuery) => {
			setQuery(nextQuery)
		},
		filter: false,
		autoHighlight: true,
		loop: true,
		onAction: (value) => {
			handleSelectAction(value)
		},
		...(resultsAnnouncement
			? {
					announcement: () => resultsAnnouncement(filteredItems.length)
				}
			: {})
	}

	const handle = useUiSdkPrimitive(command, options)
	const rootPart = useUiSdkPart(handle, "root")
	const inputPart = useUiSdkPart(handle, "input")
	const listPart = useUiSdkPart(handle, "list")
	const emptyPart = useUiSdkPart(handle, "empty")

	const mergedRootRef = useMergedUiSdkRef(rootPart.props.ref, containerRef)
	const mergedInputRef = useMergedUiSdkRef(inputPart.props.ref, inputElementRef)

	React.useEffect(() => {
		const frameId = requestAnimationFrame(() => {
			inputElementRef.current?.focus()
		})
		return () => cancelAnimationFrame(frameId)
	}, [])

	React.useEffect(() => {
		if (inline || !onClose) {
			return
		}
		const handlePointerDown = (event: PointerEvent) => {
			const target = event.target
			if (
				containerRef.current &&
				target instanceof Node &&
				!containerRef.current.contains(target)
			) {
				onClose()
			}
		}
		document.addEventListener("pointerdown", handlePointerDown)
		return () => {
			document.removeEventListener("pointerdown", handlePointerDown)
		}
	}, [inline, onClose])

	const groupedItems = React.useMemo(() => {
		const groups = new Map<string, UiEditorCommandItem[]>()
		for (const item of filteredItems) {
			const groupKey = item.group ?? ""
			const bucket = groups.get(groupKey)
			if (bucket) {
				bucket.push(item)
			} else {
				groups.set(groupKey, [item])
			}
		}
		return Array.from(groups.entries())
	}, [filteredItems])

	const clamped = position
		? clampOverlayPosition(position, widthPx, 280)
		: undefined

	const content = (
		<UiEditorCommandContext.Provider value={handle}>
			<div
				{...rootPart.props}
				ref={mergedRootRef}
				aria-label={ariaLabel}
				data-open="true"
				data-testid={dataTestId}
				style={
					!inline && clamped
						? {
								position: "fixed",
								top: clamped.top,
								left: clamped.left,
								width: widthPx,
								zIndex: 80
							}
						: undefined
				}
				onKeyDown={(event) => {
					if (event.key === "Escape") {
						event.preventDefault()
						event.stopPropagation()
						onClose?.()
						return
					}
					rootPart.props.onKeyDown?.(event)
				}}
				className={cn(
					"flex flex-col overflow-hidden rounded border-2 border-border bg-popover text-popover-foreground elevate",
					className
				)}
			>
				<div className="flex items-center gap-2 border-b-2 border-border px-2.5 py-1.5">
					<Search
						aria-hidden="true"
						className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
					/>
					<input
						{...inputPart.props}
						ref={mergedInputRef}
						type="text"
						value={query}
						onChange={(event) => {
							setQuery(event.target.value)
							inputPart.props.onInput?.(event)
						}}
						placeholder={searchPlaceholder}
						aria-label={searchPlaceholder}
						onKeyDown={(event) => {
							if (event.key === "Escape") {
								event.preventDefault()
								event.stopPropagation()
								onClose?.()
								return
							}
							inputPart.props.onKeyDown?.(event)
						}}
						className="w-full bg-transparent text-xs text-popover-foreground placeholder:text-muted-foreground focus:outline-none"
					/>
				</div>
				<div
					{...listPart.props}
					className="max-h-60 overflow-y-auto p-1"
				>
					{groupedItems.map(([groupLabel, groupEntries]) =>
						groupLabel ? (
							<UiEditorCommandMenuGroup
								key={groupLabel}
								groupId={toStableGroupId(groupLabel)}
								label={groupLabel}
								items={groupEntries}
							/>
						) : (
							<div key="__ungrouped" className="space-y-0.5">
								{groupEntries.map((item) => (
									<UiEditorCommandMenuItemRow key={item.id} item={item} />
								))}
							</div>
						)
					)}
					{filteredItems.length === 0 ? (
						<div
							{...emptyPart.props}
							className="px-3 py-4 text-center text-xs text-muted-foreground"
						>
							{emptyLabel}
						</div>
					) : null}
				</div>
			</div>
		</UiEditorCommandContext.Provider>
	)

	if (inline || typeof document === "undefined") {
		return content
	}
	return createPortal(content, resolveOverlayPortalTarget(portalContainer))
}

export function UiEditorCommandMenu(props: UiEditorCommandMenuProps) {
	if (!props.open) {
		return null
	}
	return <UiEditorCommandMenuSurface {...props} />
}

export interface UiEditorTriggerListboxProps<T> {
	readonly open: boolean
	readonly position?: EditorOverlayPosition | undefined
	readonly inline?: boolean | undefined
	readonly items: ReadonlyArray<T>
	readonly activeIndex: number
	readonly ariaLabel: string
	readonly id?: string | undefined
	readonly optionIdPrefix?: string | undefined
	readonly dataSlot?: string | undefined
	readonly itemDataSlot?: string | undefined
	readonly getItemKey: (item: T) => string
	readonly getItemAttributes?:
		| ((item: T) => Record<string, string | undefined>)
		| undefined
	readonly onActiveIndexChange: (index: number) => void
	readonly onSelect: (item: T) => void
	readonly renderItem: (item: T, isActive: boolean) => React.ReactNode
	readonly header?: React.ReactNode | undefined
	readonly footer?: React.ReactNode | undefined
	readonly widthPx?: number | undefined
	readonly className?: string | undefined
	readonly announcementText?: string | undefined
	readonly dataTestId?: string | undefined
}

export function UiEditorTriggerListbox<T>({
	open,
	position,
	inline = false,
	items,
	activeIndex,
	ariaLabel,
	id,
	optionIdPrefix,
	dataSlot = "editor-trigger-listbox",
	itemDataSlot = "editor-trigger-option",
	getItemKey,
	getItemAttributes,
	onActiveIndexChange,
	onSelect,
	renderItem,
	header,
	footer,
	widthPx = 312,
	className,
	announcementText,
	dataTestId
}: UiEditorTriggerListboxProps<T>) {
	const portalContainer = usePortalContainer()
	const listRef = React.useRef<HTMLDivElement | null>(null)
	const activeOptionRef = React.useRef<HTMLDivElement | null>(null)
	const selectedOnMouseDownRef = React.useRef(false)

	React.useEffect(() => {
		if (!open) {
			return
		}
		activeOptionRef.current?.scrollIntoView?.({ block: "nearest" })
	}, [open, activeIndex, items.length])

	React.useEffect(() => {
		if (!open || !announcementText) {
			return
		}
		announceStatus(announcementText, "polite")
	}, [open, announcementText])

	if (!open || items.length === 0) {
		return null
	}

	const clamped = position
		? clampOverlayPosition(position, widthPx, 240)
		: undefined
	const isDirectListbox = header === undefined && footer === undefined
	const surface = (
		<div
			id={isDirectListbox ? id : undefined}
			role={isDirectListbox ? "listbox" : undefined}
			aria-label={isDirectListbox ? ariaLabel : undefined}
			data-slot={dataSlot}
			data-open="true"
			data-testid={dataTestId}
			style={
				!inline && clamped
					? {
							position: "fixed",
							top: clamped.top,
							left: clamped.left,
							width: widthPx,
							zIndex: 130
						}
					: undefined
			}
			className={cn(
				"overflow-hidden rounded border-2 border-border bg-popover text-popover-foreground elevate",
				isDirectListbox && "max-h-72 overflow-y-auto p-1",
				className
			)}
			onMouseDown={(event) => {
				event.preventDefault()
			}}
		>
			{header ? (
				<div className="border-b border-border bg-muted/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
					{header}
				</div>
			) : null}
			<div
				ref={listRef}
				id={isDirectListbox ? undefined : id}
				role={isDirectListbox ? undefined : "listbox"}
				aria-label={isDirectListbox ? undefined : ariaLabel}
				className={isDirectListbox ? "space-y-0.5" : "max-h-56 overflow-y-auto p-1"}
			>
				{items.map((item, index) => {
					const itemKey = getItemKey(item)
					const isActive = index === activeIndex
					const extraAttrs = getItemAttributes?.(item)
					return (
						<div
							key={itemKey}
							id={optionIdPrefix ? `${optionIdPrefix}-${itemKey}` : undefined}
							ref={isActive ? activeOptionRef : undefined}
							role="option"
							tabIndex={-1}
							aria-selected={isActive}
							data-slot={itemDataSlot}
							data-highlighted={isActive ? "" : undefined}
							{...extraAttrs}
							onMouseDown={(event) => {
								event.preventDefault()
								selectedOnMouseDownRef.current = true
								onSelect(item)
							}}
							onClick={() => {
								if (selectedOnMouseDownRef.current) {
									selectedOnMouseDownRef.current = false
									return
								}
								onSelect(item)
							}}
							onMouseEnter={() => onActiveIndexChange(index)}
							className={cn(
								"flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-xs transition-colors",
								isActive
									? "bg-accent text-accent-foreground"
									: "text-popover-foreground hover:bg-muted/70"
							)}
						>
							{renderItem(item, isActive)}
						</div>
					)
				})}
			</div>
			{footer ? (
				<div className="border-t border-border bg-muted/30 px-2.5 py-1 text-[10px] text-muted-foreground">
					{footer}
				</div>
			) : null}
		</div>
	)

	if (inline || typeof document === "undefined") {
		return surface
	}
	return createPortal(surface, resolveOverlayPortalTarget(portalContainer))
}

export interface UiMathPaletteCategory {
	readonly id: string
	readonly label: string
	readonly accentClassName?: string | undefined
}

export interface UiMathPaletteItem {
	readonly id: string
	readonly category: string
	readonly label: string
	readonly badge: string
	readonly description?: string | undefined
	readonly keywords?: ReadonlyArray<string> | undefined
	readonly shortcut?: string | undefined
}

export interface UiMathPaletteProps {
	readonly categories: ReadonlyArray<UiMathPaletteCategory>
	readonly items: ReadonlyArray<UiMathPaletteItem>
	readonly recentIds?: ReadonlyArray<string> | undefined
	readonly activeCategory: string
	readonly onCategoryChange: (categoryId: string) => void
	readonly onSelect: (item: UiMathPaletteItem) => void
	readonly onClose?: (() => void) | undefined
	readonly searchPlaceholder: string
	readonly searchAriaLabel: string
	readonly categoryAriaLabel: string
	readonly recentLabel: string
	readonly emptyLabel: string
	readonly resultsAnnouncement?: ((count: number) => string) | undefined
	readonly columns?: number | undefined
	readonly autoFocusSearch?: boolean | undefined
	readonly searchDataSlot?: string | undefined
	readonly itemDataSlot?: string | undefined
	readonly categoryControlId?: string | undefined
	readonly getCategoryDataItemId?: ((categoryId: string) => string) | undefined
	readonly getItemDataSlot?: ((item: UiMathPaletteItem) => string) | undefined
	readonly renderItemContent?:
		| ((item: UiMathPaletteItem, isHighlighted: boolean) => React.ReactNode)
		| undefined
	readonly pinnedHeader?: React.ReactNode | undefined
	readonly className?: string | undefined
}

export function UiMathPalette({
	categories,
	items,
	recentIds = [],
	activeCategory,
	onCategoryChange,
	onSelect,
	onClose,
	searchPlaceholder,
	searchAriaLabel,
	categoryAriaLabel,
	recentLabel,
	emptyLabel,
	resultsAnnouncement,
	columns = 3,
	autoFocusSearch = true,
	searchDataSlot,
	itemDataSlot = "math-palette-item",
	categoryControlId,
	getCategoryDataItemId,
	getItemDataSlot,
	renderItemContent,
	pinnedHeader,
	className
}: UiMathPaletteProps) {
	const [query, setQuery] = React.useState("")
	const [activeIndex, setActiveIndex] = React.useState(0)
	const searchInputRef = React.useRef<HTMLInputElement | null>(null)
	const tileRefs = React.useRef<Array<HTMLButtonElement | null>>([])

	React.useEffect(() => {
		if (!autoFocusSearch) {
			return
		}
		const frameId = requestAnimationFrame(() => {
			searchInputRef.current?.focus()
		})
		return () => cancelAnimationFrame(frameId)
	}, [autoFocusSearch])

	const recentItems = React.useMemo(() => {
		if (recentIds.length === 0 || query.trim().length > 0) {
			return []
		}
		const byId = new Map(items.map((item) => [item.id, item]))
		const resolved: UiMathPaletteItem[] = []
		for (const id of recentIds) {
			const found = byId.get(id)
			if (found) {
				resolved.push(found)
			}
		}
		return resolved
	}, [items, recentIds, query])

	const visibleItems = React.useMemo(() => {
		const trimmed = query.trim()
		if (trimmed.length === 0) {
			return items.filter((item) => item.category === activeCategory)
		}
		const scored: Array<{ item: UiMathPaletteItem; score: number }> = []
		for (const item of items) {
			const score = scoreEditorSearchCandidate(
				{
					label: item.label,
					keywords: [
						item.badge,
						...(item.description ? [item.description] : []),
						...(item.keywords ?? [])
					]
				},
				trimmed
			)
			if (score > 0) {
				scored.push({ item, score })
			}
		}
		scored.sort((a, b) => b.score - a.score)
		return scored.map((entry) => entry.item)
	}, [items, activeCategory, query])

	React.useEffect(() => {
		setActiveIndex(0)
	}, [query, activeCategory])

	React.useEffect(() => {
		if (query.trim().length > 0 && resultsAnnouncement) {
			announceStatus(resultsAnnouncement(visibleItems.length), "polite")
		}
	}, [query, visibleItems.length, resultsAnnouncement])

	const moveHighlight = (nextIndex: number, focusTile: boolean) => {
		if (visibleItems.length === 0) {
			return
		}
		const bounded =
			((nextIndex % visibleItems.length) + visibleItems.length) %
			visibleItems.length
		setActiveIndex(bounded)
		if (focusTile) {
			tileRefs.current[bounded]?.focus()
		}
	}

	const handleGridKeyDown = (
		event: React.KeyboardEvent<HTMLElement>,
		fromSearchInput: boolean
	) => {
		if (event.key === "Escape") {
			event.preventDefault()
			if (query.trim().length > 0) {
				setQuery("")
				searchInputRef.current?.focus()
			} else {
				onClose?.()
			}
			return
		}
		if (visibleItems.length === 0) {
			return
		}
		if (event.key === "ArrowDown") {
			event.preventDefault()
			if (fromSearchInput) {
				moveHighlight(0, true)
			} else {
				moveHighlight(activeIndex + columns, true)
			}
			return
		}
		if (event.key === "ArrowUp") {
			event.preventDefault()
			if (!fromSearchInput) {
				if (activeIndex < columns) {
					searchInputRef.current?.focus()
				} else {
					moveHighlight(activeIndex - columns, true)
				}
			}
			return
		}
		if (!fromSearchInput && event.key === "ArrowRight") {
			event.preventDefault()
			moveHighlight(activeIndex + 1, true)
			return
		}
		if (!fromSearchInput && event.key === "ArrowLeft") {
			event.preventDefault()
			moveHighlight(activeIndex - 1, true)
			return
		}
		if (!fromSearchInput && event.key === "Home") {
			event.preventDefault()
			moveHighlight(0, true)
			return
		}
		if (!fromSearchInput && event.key === "End") {
			event.preventDefault()
			moveHighlight(visibleItems.length - 1, true)
			return
		}
		if (event.key === "Enter" && fromSearchInput) {
			event.preventDefault()
			const target = visibleItems[activeIndex] ?? visibleItems[0]
			if (target) {
				onSelect(target)
			}
		}
	}

	return (
		<div
			data-slot="math-palette"
			className={cn("flex w-full flex-col gap-2.5", className)}
		>
			<div className="flex items-center gap-2 rounded-sm border-2 border-border bg-background px-2 py-1">
				<Search
					aria-hidden="true"
					className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
				/>
				<input
					ref={searchInputRef}
					type="search"
					role="searchbox"
					data-slot={searchDataSlot}
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					onKeyDown={(event) => handleGridKeyDown(event, true)}
					placeholder={searchPlaceholder}
					aria-label={searchAriaLabel}
					className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
				/>
			</div>

			{recentItems.length > 0 ? (
				<div className="space-y-1">
					<div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
						{recentLabel}
					</div>
					<div className="flex flex-wrap gap-1">
						{recentItems.map((item) => (
							<button
								key={`recent-${item.id}`}
								type="button"
								onMouseDown={(event) => event.preventDefault()}
								onClick={() => onSelect(item)}
								title={item.label}
								className="inline-flex items-center gap-1 rounded-sm border border-border bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
							>
								<span className="font-serif font-semibold">{item.badge}</span>
								<span className="max-w-[96px] truncate">{item.label}</span>
							</button>
						))}
					</div>
				</div>
			) : null}

			{query.trim().length === 0 ? (
				<div className="overflow-x-auto pb-0.5">
					<UiSegmentedControl.Root
						aria-label={categoryAriaLabel}
						dataControlId={categoryControlId}
						value={activeCategory}
						onValueChange={(next) => {
							if (next) {
								onCategoryChange(next)
							}
						}}
						className="flex w-full flex-wrap gap-1"
					>
						{categories.map((category) => (
							<UiSegmentedControl.Item
								key={category.id}
								value={category.id}
								dataItemId={getCategoryDataItemId?.(category.id)}
							>
								{category.accentClassName ? (
									<span
										aria-hidden="true"
										className={cn(
											"mr-1 inline-block size-1.5 rounded-full",
											category.accentClassName
										)}
									/>
								) : null}
								{category.label}
							</UiSegmentedControl.Item>
						))}
					</UiSegmentedControl.Root>
				</div>
			) : null}

			{query.trim().length === 0 && pinnedHeader ? (
				<div>{pinnedHeader}</div>
			) : null}

			{visibleItems.length === 0 ? (
				<div className="rounded-sm border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
					{emptyLabel}
				</div>
			) : (
				<div
					role="listbox"
					aria-label={categoryAriaLabel}
					style={{
						gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`
					}}
					className="grid max-h-56 gap-1.5 overflow-y-auto pr-0.5"
				>
					{visibleItems.map((item, index) => {
						const isHighlighted = index === activeIndex
						return (
							<button
								key={item.id}
								ref={(element) => {
									tileRefs.current[index] = element
								}}
								type="button"
								role="option"
								aria-selected={isHighlighted}
								data-slot={getItemDataSlot?.(item) ?? itemDataSlot}
								data-highlighted={isHighlighted ? "" : undefined}
								onMouseDown={(event) => event.preventDefault()}
								onFocus={() => setActiveIndex(index)}
								onKeyDown={(event) => handleGridKeyDown(event, false)}
								onClick={() => onSelect(item)}
								className={cn(
									"flex min-w-0 items-start gap-1.5 rounded-sm border border-border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
									renderItemContent ? "items-center" : "flex-col gap-0.5",
									isHighlighted
										? "bg-accent text-accent-foreground"
										: "bg-background text-foreground hover:bg-muted/70"
								)}
							>
								{renderItemContent ? (
									renderItemContent(item, isHighlighted)
								) : (
									<>
										<div className="flex w-full items-center justify-between gap-1">
											<span className="truncate font-serif text-sm font-semibold">
												{item.badge}
											</span>
											{item.shortcut ? (
												<Kbd className="text-[9px]">{item.shortcut}</Kbd>
											) : null}
										</div>
										<span className="line-clamp-1 text-[10px] font-medium opacity-85">
											{item.label}
										</span>
									</>
								)}
							</button>
						)
					})}
				</div>
			)}
		</div>
	)
}
